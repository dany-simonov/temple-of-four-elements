import {
  TILE,
  COLS,
  ROWS,
  WIDTH,
  HEIGHT,
  GRAVITY,
  MAX_FALL,
  GLIDE_FALL,
  COYOTE_TIME,
  JUMP_BUFFER,
  PLAYER_W,
  PLAYER_H,
  BOX_SIZE,
  ELEMENT_META,
  ENEMY_TYPES,
  PORTAL_COLORS,
  BUMPER_COLORS,
  ABILITY_REACH,
  STUN_DURATION,
} from './constants.js?v=21';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function cellToPoolType(ch) {
  if (ch === 'L') return 'lava';
  if (ch === 'W') return 'water';
  if (ch === 'M') return 'mud';
  if (ch === 'A') return 'acid';
  return null;
}

export function createGameState(level) {
  const grid = level.grid.map((row) => row.split(''));
  const rows = grid.length;
  const cols = grid[0]?.length || COLS;
  const worldW = cols * TILE;
  const worldH = rows * TILE;
  const elements = level.elements || ['fire', 'water'];

  const players = {};
  for (const el of elements) {
    const sp = level.spawns[el];
    if (!sp) continue;
    const x = sp.col * TILE + (TILE - PLAYER_W) / 2;
    const y = (sp.row + 1) * TILE - PLAYER_H;
    players[el] = {
      id: el,
      x,
      y,
      w: PLAYER_W,
      h: PLAYER_H,
      vx: 0,
      vy: 0,
      facing: sp.facing ?? (ELEMENT_META[el].player === 1 ? 1 : -1),
      onGround: false,
      coyote: 0,
      jumpBuf: 0,
      jumpsLeft: ELEMENT_META[el].maxJumps,
      dead: false,
      atDoor: false,
      scaleX: 1,
      scaleY: 1,
      animTime: 0,
      abilityCooldown: 0,
      abilityFlash: 0,
      dashTimer: 0,
      gliding: false,
      inWind: false,
      ridingPlatform: null,
      prevJumpHeld: false,
      prevAbilityHeld: false,
      trailTimer: 0,
      portalCooldown: 0,
      lastPortalExitId: null,
      springAirTimer: 0,
    };
  }

  const p1Pool = elements.filter((e) => ELEMENT_META[e].player === 1);
  const p2Pool = elements.filter((e) => ELEMENT_META[e].player === 2);

  const doors = (level.doors || []).map((d) => ({
    element: d.element,
    col: d.col,
    row: d.row,
    x: d.col * TILE + 2,
    y: (d.row - 1) * TILE + 8,
    w: TILE - 4,
    h: TILE * 2 - 8,
    openProgress: 0,
  }));

  const gems = (level.gems || []).map((g, idx) => ({
    id: idx,
    element: g.element,
    col: g.col,
    row: g.row,
    x: g.col * TILE + TILE / 2,
    y: g.row * TILE + TILE / 2,
    collected: false,
    bobOffset: (idx * 0.7) % (Math.PI * 2),
  }));

  const gates = (level.gates || []).map((g, idx) => {
    const wCells = g.w ?? 1;
    const hCells = g.h ?? 2;
    const dir = g.dir || 'up'; // 'up' | 'down' | 'left' | 'right'
    const baseX = g.col * TILE;
    const baseY = g.row * TILE;
    const w = wCells * TILE;
    const h = hCells * TILE;
    const travel = (g.travel ?? (dir === 'left' || dir === 'right' ? wCells : hCells)) * TILE;
    return {
      id: idx,
      group: g.group || 'amber',
      x: baseX,
      y: baseY,
      prevX: baseX,
      prevY: baseY,
      baseX,
      baseY,
      w,
      h,
      dir,
      travel,
      invert: Boolean(g.invert),
      progress: 0, // 0 = closed, 1 = open
      active: false,
    };
  });

  const platforms = (level.platforms || []).map((p, idx) => {
    const wCells = p.w ?? 3;
    const hPx = p.hPx ?? 16;
    const startX = p.col * TILE;
    const startY = p.row * TILE;
    const endX = (p.toCol ?? p.col) * TILE;
    const endY = (p.toRow ?? p.row) * TILE;
    return {
      id: idx,
      group: p.group || null, // null = always moving
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      startX,
      startY,
      endX,
      endY,
      w: wCells * TILE,
      h: hPx,
      speed: p.speed ?? 1.0, // cycles/sec factor
      progress: p.initialProgress ?? 0,
      dir: 1,
      mode: p.group ? (p.mode || 'hold') : 'loop', // 'hold' moves to end when active; 'loop' bounces
      active: false,
    };
  });

  const hasRollingBalls = (level.boxes || []).some((b) => b.rolling);
  const hasHeavyRollingBall = (level.boxes || []).some((b) => b.rolling && b.heavy);
  const plates = (level.plates || []).map((p, idx) => {
    const heavy = Boolean(p.heavy);
    const autoSocket = p.socket !== undefined
      ? Boolean(p.socket)
      : (hasRollingBalls && (!heavy || hasHeavyRollingBall));
    return {
      id: idx,
      group: p.group || 'amber',
      col: p.col,
      row: p.row,
      x: p.col * TILE + 4,
      y: (p.row + 1) * TILE - 10,
      w: (p.w ?? 1) * TILE - 8,
      h: 10,
      heavy, // requires earth or heavy box
      hasSocket: autoSocket,
      ballSeated: false,
      socketGlow: 0,
      pressed: false,
      pressAnim: 0,
    };
  });

  const levers = (level.levers || []).map((l, idx) => ({
    id: idx,
    group: l.group || 'amber',
    col: l.col,
    row: l.row,
    x: l.col * TILE + 6,
    y: (l.row + 1) * TILE - 28,
    w: TILE - 12,
    h: 28,
    on: Boolean(l.on),
    anim: l.on ? 1 : 0,
    cooldown: 0,
  }));

  const braziers = (level.braziers || []).map((b, idx) => ({
    id: idx,
    group: b.group || 'coral',
    col: b.col,
    row: b.row,
    x: b.col * TILE + 4,
    y: (b.row + 1) * TILE - 28,
    w: TILE - 8,
    h: 28,
    lit: Boolean(b.lit),
  }));

  const basins = (level.basins || []).map((b, idx) => ({
    id: idx,
    group: b.group || 'teal',
    col: b.col,
    row: b.row,
    x: b.col * TILE + 2,
    y: (b.row + 1) * TILE - 22,
    w: TILE - 4,
    h: 22,
    filled: Boolean(b.filled),
    fillAnim: b.filled ? 1 : 0,
  }));

  const windSwitches = (level.windSwitches || []).map((w, idx) => ({
    id: idx,
    group: w.group || 'sky',
    col: w.col,
    row: w.row,
    x: w.col * TILE + 2,
    y: w.row * TILE + 2,
    w: TILE - 4,
    h: TILE - 4,
    on: Boolean(w.on),
    spinAngle: 0,
    spinSpeed: w.on ? 8 : 0.4,
  }));

  const earthBlocks = (level.earthBlocks || []).map((eb, idx) => {
    const wCells = eb.w ?? 2;
    const hCells = eb.h ?? 2;
    const riseTiles = eb.rise ?? 2;
    const baseY = eb.row * TILE;
    return {
      id: idx,
      group: eb.group || null,
      col: eb.col,
      row: eb.row,
      x: eb.col * TILE,
      y: baseY,
      baseY,
      w: wCells * TILE,
      h: hCells * TILE,
      risePx: riseTiles * TILE,
      raised: Boolean(eb.raised),
      progress: eb.raised ? 1 : 0,
      prevY: baseY,
    };
  });

  const iceBlocks = (level.iceBlocks || []).map((ic, idx) => ({
    id: idx,
    col: ic.col,
    row: ic.row,
    x: ic.col * TILE,
    y: ic.row * TILE,
    w: (ic.w ?? 1) * TILE,
    h: (ic.h ?? 1) * TILE,
    melted: false,
    meltProgress: 0,
  }));

  const fireWalls = (level.fireWalls || []).map((fw, idx) => ({
    id: idx,
    col: fw.col,
    row: fw.row,
    x: fw.col * TILE + 4,
    y: fw.row * TILE,
    w: (fw.w ?? 1) * TILE - 8,
    h: (fw.h ?? 2) * TILE,
    extinguished: false,
  }));

  const windZones = (level.windZones || []).map((wz) => ({
    col: wz.col,
    row: wz.row,
    x: wz.col * TILE,
    y: wz.row * TILE,
    w: (wz.w ?? 2) * TILE,
    h: (wz.h ?? 5) * TILE,
    power: wz.power ?? 1.0,
    dir: wz.dir || 'up', // 'up' | 'left' | 'right'
  }));

  const boxes = (level.boxes || []).map((b, idx) => {
    const size = b.rolling ? (b.size ?? 34) : BOX_SIZE;
    const x = b.col * TILE + (TILE - size) / 2;
    const y = (b.row + 1) * TILE - size;
    return {
      id: idx,
      heavy: Boolean(b.heavy),
      rolling: Boolean(b.rolling),
      spawnX: x,
      spawnY: y,
      x,
      y,
      w: size,
      h: size,
      vx: 0,
      vy: 0,
      angle: 0,
      onGround: false,
      ridingPlatform: null,
      portalCooldown: 0,
      lastPortalExitId: null,
      springAirTimer: 0,
      pushedTimer: 0,
      inSocket: false,
      socketId: null,
      socketDip: 0,
      socketEscapeTimer: 0,
    };
  });

  const portals = (level.portals || []).map((pt, idx) => ({
    id: idx,
    pair: pt.pair || 'a',
    color: pt.color || 'cyan',
    col: pt.col,
    row: pt.row,
    x: pt.col * TILE + TILE / 2,
    y: pt.row * TILE + TILE / 2,
    w: TILE - 6,
    h: TILE + 6,
    flash: 0,
  }));

  const springs = (level.springs || []).map((sp, idx) => ({
    id: idx,
    col: sp.col,
    row: sp.row,
    dir: sp.dir || 'up', // 'up' | 'left' | 'right'
    power: sp.power ?? 1.0,
    x: sp.col * TILE + 4,
    y: (sp.row + 1) * TILE - 14,
    w: TILE - 8,
    h: 14,
    anim: 0,
    cooldown: 0,
  }));

  const crumblePlatforms = (level.crumblePlatforms || []).map((cp, idx) => ({
    id: idx,
    col: cp.col,
    row: cp.row,
    x: cp.col * TILE,
    y: cp.row * TILE,
    w: (cp.w ?? 2) * TILE,
    h: 16,
    delay: cp.delay ?? 0.55,
    respawn: cp.respawn ?? 2.8,
    phase: 'idle', // 'idle' | 'shaking' | 'gone'
    timer: 0,
  }));

  const timedSpikes = (level.timedSpikes || []).map((ts, idx) => ({
    id: idx,
    col: ts.col,
    row: ts.row,
    x: ts.col * TILE,
    y: ts.row * TILE,
    w: (ts.w ?? 1) * TILE,
    h: TILE,
    period: ts.period ?? 3.2,
    activeDur: ts.activeDur ?? 1.15,
    warnDur: ts.warnDur ?? 0.65,
    offset: ts.offset ?? 0,
    phase: 'idle', // 'idle' | 'warn' | 'active'
    extend: 0,
  }));

  const bumpers = (level.bumpers || []).map((bp, idx) => ({
    id: idx,
    col: bp.col,
    row: bp.row,
    x: bp.col * TILE + TILE / 2,
    y: bp.row * TILE + TILE / 2,
    r: bp.r ?? 16,
    power: bp.power ?? 1.0,
    color: bp.color || 'emerald',
    anim: 0,
    cooldown: 0,
  }));

  const iceFloors = (level.iceFloors || []).map((icf, idx) => ({
    id: idx,
    col: icf.col,
    row: icf.row,
    x: icf.col * TILE,
    y: (icf.row + 1) * TILE - 7,
    w: (icf.w ?? 3) * TILE,
    h: 7,
  }));

  const phaseBlocks = (level.phaseBlocks || []).map((pb, idx) => ({
    id: idx,
    col: pb.col,
    row: pb.row,
    x: pb.col * TILE,
    y: pb.row * TILE,
    w: (pb.w ?? 2) * TILE,
    h: (pb.h ?? 1) * TILE,
    activeSlot: pb.phase ?? 0,
    period: pb.period ?? 2.6,
    offset: pb.offset ?? 0,
    color: pb.color || 'violet',
    solid: (pb.phase ?? 0) === 0,
    blink: 0,
    ignoreEntities: new Set(),
  }));

  const gravityZones = (level.gravityZones || []).map((gz, idx) => ({
    id: idx,
    col: gz.col,
    row: gz.row,
    x: gz.col * TILE,
    y: gz.row * TILE,
    w: (gz.w ?? 3) * TILE,
    h: (gz.h ?? 5) * TILE,
    scale: gz.scale ?? 0.36,
  }));

  const keys = (level.keys || []).map((ky, idx) => ({
    id: idx,
    col: ky.col,
    row: ky.row,
    x: ky.col * TILE + TILE / 2,
    y: ky.row * TILE + TILE / 2,
    group: ky.group || 'amber',
    element: ky.element || null,
    collected: false,
  }));

  const conveyors = (level.conveyors || []).map((cv, idx) => ({
    id: idx,
    col: cv.col,
    row: cv.row,
    x: cv.col * TILE,
    y: (cv.row + 1) * TILE - 7,
    w: (cv.w ?? 3) * TILE,
    h: 7,
    dir: cv.dir === 'left' ? -1 : 1,
    speed: cv.speed ?? 115,
  }));

  const enemies = (level.enemies || []).map((en, idx) => {
    const meta = ENEMY_TYPES[en.type] || ENEMY_TYPES.beetle;
    const x = en.col * TILE + (TILE - meta.w) / 2;
    const y = en.type === 'bat'
      ? en.row * TILE + (TILE - meta.h) / 2
      : (en.row + 1) * TILE - meta.h;
    const minCol = en.minCol ?? Math.max(1, en.col - 3);
    const maxCol = en.maxCol ?? Math.min(cols - 2, en.col + 3);
    const minRow = en.minRow ?? en.row;
    const maxRow = en.maxRow ?? en.row;
    return {
      id: idx,
      type: en.type || 'beetle',
      x,
      y,
      baseY: y,
      w: meta.w,
      h: meta.h,
      vx: en.type === 'totem' || en.vertical ? 0 : (en.dir ?? 1) * (en.speed ?? meta.speed),
      vy: en.type === 'bat' && en.vertical ? (en.dir ?? 1) * (en.speed ?? meta.speed) : 0,
      speed: en.speed ?? meta.speed,
      facing: en.dir ?? (en.fireDir === 'right' ? 1 : -1),
      minX: minCol * TILE + 2,
      maxX: (maxCol + 1) * TILE - meta.w - 2,
      minY: minRow * TILE + 2,
      maxY: (maxRow + 1) * TILE - meta.h - 2,
      vertical: Boolean(en.vertical),
      fireDir: en.fireDir || 'left',
      fireRate: en.fireRate ?? 2.4,
      fireTimer: en.initialDelay ?? 1.2,
      alive: true,
      hp: meta.hp ?? 1,
      maxHp: meta.hp ?? 1,
      hitInvuln: 0,
      stunTimer: 0,
      boulderHitCooldown: 0,
      hitFlash: 0,
      animTime: idx * 0.7,
    };
  });

  const torches = level.torches || [];
  const hints = level.hints || [];

  const activeP1Init = p1Pool[0] || null;
  const activeP2Init = p2Pool[0] || null;
  const initActives = [activeP1Init, activeP2Init].map((el) => players[el]).filter(Boolean);
  let camXInit = 0;
  let camYInit = 0;
  if (worldW > WIDTH) {
    const avgX = initActives.length > 0 ? initActives.reduce((a, pl) => a + pl.x + pl.w / 2, 0) / initActives.length : worldW / 2;
    camXInit = clamp(avgX - WIDTH / 2, 0, worldW - WIDTH);
  }
  if (worldH > HEIGHT) {
    const avgY = initActives.length > 0 ? initActives.reduce((a, pl) => a + pl.y + pl.h / 2, 0) / initActives.length : worldH - HEIGHT / 2;
    camYInit = clamp(avgY - HEIGHT / 2, 0, worldH - HEIGHT);
  }

  const boss = level.boss ? {
    name: level.boss.name || 'Страж Храма',
    col: level.boss.col,
    row: level.boss.row,
    x: level.boss.col * TILE + TILE / 2,
    y: level.boss.row * TILE + TILE / 2,
    baseY: level.boss.row * TILE + TILE / 2,
    r: level.boss.r ?? 34,
    hp: level.boss.hp ?? 10,
    maxHp: level.boss.hp ?? 10,
    group: level.boss.group || 'coral',
    maxAlive: level.boss.maxAlive ?? 5,
    spawnInterval: level.boss.spawnInterval ?? 3.6,
    spawnTimer: level.boss.initialDelay ?? 3.4,
    spawnerIdx: 0,
    spawners: level.boss.spawners || [],
    alive: true,
    hitInvuln: 0,
    hitFlash: 0,
    phase: 0,
  } : null;

  return {
    level,
    grid,
    cols,
    rows,
    worldW,
    worldH,
    camX: camXInit,
    camY: camYInit,
    boss,
    elements,
    players,
    activeP1: p1Pool[0] || null,
    activeP2: p2Pool[0] || null,
    p1Pool,
    p2Pool,
    doors,
    gems,
    gates,
    platforms,
    plates,
    levers,
    braziers,
    basins,
    windSwitches,
    earthBlocks,
    iceBlocks,
    fireWalls,
    windZones,
    boxes,
    portals,
    springs,
    crumblePlatforms,
    timedSpikes,
    bumpers,
    iceFloors,
    phaseBlocks,
    gravityZones,
    keys,
    conveyors,
    enemies,
    projectiles: [],
    torches,
    hints,
    particles: [],
    floatingTexts: [],
    time: 0,
    status: 'playing', // 'playing' | 'won' | 'dead'
    deadReason: '',
    deadTimer: 0,
    winTimer: 0,
    shake: 0,
    events: [], // consumed by audio/UI
    prevSwitchP1: false,
    prevSwitchP2: false,
    groups: {},
    gemsCollected: 0,
    gemsTotal: gems.length,
  };
}

export function switchPlayerElement(state, playerNum) {
  if (state.status !== 'playing') return false;
  const pool = playerNum === 1 ? state.p1Pool : state.p2Pool;
  if (pool.length <= 1) return false;
  const key = playerNum === 1 ? 'activeP1' : 'activeP2';
  const curIdx = pool.indexOf(state[key]);
  const next = pool[(curIdx + 1) % pool.length];
  state[key] = next;
  const p = state.players[next];
  if (p) {
    p.scaleX = 0.85;
    p.scaleY = 1.18;
    spawnBurst(state, p.x + p.w / 2, p.y + p.h / 2, ELEMENT_META[next].light, 10, 90);
    state.events.push({ type: 'switch', element: next });
  }
  return true;
}

export function spawnBurst(state, x, y, color, count = 8, speed = 110, life = 0.45, gravityScale = 0.5) {
  if (!state.particles) return;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const sp = speed * (0.45 + Math.random() * 0.7);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 20,
      size: 2.5 + Math.random() * 3.5,
      color,
      life,
      maxLife: life,
      gravity: GRAVITY * gravityScale,
    });
  }
}

export function spawnRingParticle(state, x, y, color, vx = 0, vy = 0, maxSize = 26, life = 0.35) {
  state.particles.push({
    x,
    y,
    vx,
    vy,
    size: 8,
    maxSize,
    color,
    life,
    maxLife: life,
    gravity: 0,
    isRing: true,
  });
}

export function spawnFloatingText(state, x, y, text, color = '#ffe27a', life = 0.85) {
  if (!state.floatingTexts) return;
  state.floatingTexts.push({
    x,
    y,
    vy: -42,
    text,
    color,
    life,
    maxLife: life,
  });
}

function getConveyorPush(state, ent) {
  if (!ent.onGround || !state.conveyors || state.conveyors.length === 0) return 0;
  const foot = { x: ent.x + 2, y: ent.y + ent.h - 2, w: ent.w - 4, h: 6 };
  for (const cv of state.conveyors) {
    if (rectsOverlap(foot, cv)) return cv.dir * cv.speed;
  }
  return 0;
}

function getGravityScale(state, ent) {
  if (!state.gravityZones || state.gravityZones.length === 0) return 1;
  for (const gz of state.gravityZones) {
    if (rectsOverlap(ent, gz)) return gz.scale;
  }
  return 1;
}

function isOnIceFloor(state, ent) {
  if (!ent.onGround || !state.iceFloors || state.iceFloors.length === 0) return false;
  const foot = { x: ent.x + 2, y: ent.y + ent.h - 2, w: ent.w - 4, h: 6 };
  for (const icf of state.iceFloors) {
    if (rectsOverlap(foot, icf)) return true;
  }
  return false;
}

function getSolidRects(state, ignoreEntity = null, ignorePlatform = null, forEntity = null) {
  const solids = [];
  for (const g of state.gates) {
    if (g.progress < 0.82) {
      solids.push({ x: g.x, y: g.y, w: g.w, h: g.h, kind: 'gate', ref: g });
    }
  }
  for (const eb of state.earthBlocks) {
    if (eb === ignorePlatform) continue;
    solids.push({ x: eb.x, y: eb.y, w: eb.w, h: eb.h, kind: 'earthBlock', ref: eb });
  }
  for (const ic of state.iceBlocks) {
    if (!ic.melted) {
      solids.push({ x: ic.x, y: ic.y, w: ic.w, h: ic.h, kind: 'ice', ref: ic });
    }
  }
  for (const p of state.platforms) {
    if (p === ignorePlatform) continue;
    solids.push({ x: p.x, y: p.y, w: p.w, h: p.h, kind: 'platform', ref: p });
  }
  for (const cp of state.crumblePlatforms) {
    if (cp.phase !== 'gone' && cp !== ignorePlatform) {
      solids.push({ x: cp.x, y: cp.y, w: cp.w, h: cp.h, kind: 'crumble', ref: cp });
    }
  }
  for (const pb of state.phaseBlocks) {
    if (pb.solid && (!forEntity || !pb.ignoreEntities.has(forEntity))) {
      solids.push({ x: pb.x, y: pb.y, w: pb.w, h: pb.h, kind: 'phase', ref: pb });
    }
  }
  for (const b of state.boxes) {
    if (b !== ignoreEntity) {
      solids.push({ x: b.x, y: b.y, w: b.w, h: b.h, kind: 'box', ref: b });
    }
  }
  return solids;
}

function isTileSolid(grid, col, row) {
  const rows = grid.length;
  const cols = grid[0]?.length || COLS;
  if (col < 0 || col >= cols || row < 0 || row >= rows) return true;
  return grid[row][col] === '#';
}

function hasLineOfSight(grid, x1, y1, x2, y2) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const c = Math.floor((x1 + (x2 - x1) * t) / TILE);
    const r = Math.floor((y1 + (y2 - y1) * t) / TILE);
    if (isTileSolid(grid, c, r)) return false;
  }
  return true;
}

function isAreaSolid(state, x, y, w, h, ignoreEntity = null, includeDynamic = true) {
  const minC = Math.floor((x + 0.5) / TILE);
  const maxC = Math.floor((x + w - 0.5) / TILE);
  const minR = Math.floor((y + 0.5) / TILE);
  const maxR = Math.floor((y + h - 0.5) / TILE);
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      if (isTileSolid(state.grid, c, r)) return true;
    }
  }
  if (!includeDynamic) return false;
  const box = { x, y, w, h };
  for (const s of getSolidRects(state, ignoreEntity, null, ignoreEntity)) {
    if (s.kind === 'platform' || s.kind === 'crumble') continue;
    if (rectsOverlap(box, s)) return true;
  }
  return false;
}

function clampAgainstSolidTilesX(state, ent) {
  const minC = Math.floor(ent.x / TILE);
  const maxC = Math.floor((ent.x + ent.w - 0.01) / TILE);
  const minR = Math.floor((ent.y + 1.5) / TILE);
  const maxR = Math.floor((ent.y + ent.h - 1.5) / TILE);
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      if (!isTileSolid(state.grid, c, r)) continue;
      const overlapLeft = (c + 1) * TILE - ent.x;
      const overlapRight = ent.x + ent.w - c * TILE;
      if (overlapLeft < overlapRight) ent.x = (c + 1) * TILE;
      else ent.x = c * TILE - ent.w;
    }
  }
  ent.x = clamp(ent.x, 0, state.worldW - ent.w);
}

function placeEntitySafely(state, ent, centerX, bottomY) {
  const baseX = clamp(centerX - ent.w / 2, 0, state.worldW - ent.w);
  const baseY = clamp(bottomY - ent.h, 0, state.worldH - ent.h);
  // First try exact floor-aligned spot, then small offsets preferring UP and clear of stone & dynamic blocks
  const offsets = [
    [0, 0], [0, -4], [0, 4], [0, 8], [0, 12], [0, -10],
    [-6, 0], [6, 0], [-12, 0], [12, 0], [-18, 0], [18, 0],
    [-6, 10], [6, 10], [0, 16], [0, -18],
  ];
  for (const [ox, oy] of offsets) {
    const tx = clamp(baseX + ox, 0, state.worldW - ent.w);
    const ty = clamp(baseY + oy, 0, state.worldH - ent.h);
    if (!isAreaSolid(state, tx, ty, ent.w, ent.h, ent, true)) {
      ent.x = tx;
      ent.y = ty;
      return true;
    }
  }
  for (const [ox, oy] of offsets) {
    const tx = clamp(baseX + ox, 0, state.worldW - ent.w);
    const ty = clamp(baseY + oy, 0, state.worldH - ent.h);
    if (!isAreaSolid(state, tx, ty, ent.w, ent.h, ent, false)) {
      ent.x = tx;
      ent.y = ty;
      return true;
    }
  }
  ent.x = baseX;
  ent.y = baseY;
  clampAgainstSolidTilesX(state, ent);
  return false;
}

function rescueEntityFromSolids(state, ent) {
  if (!isAreaSolid(state, ent.x + 1, ent.y + 1, ent.w - 2, ent.h - 2, ent, false)) {
    return false;
  }
  // Prefer popping UP onto floors or sideways into open corridor — never downward under textures!
  const step = 4;
  for (let rad = step; rad <= 56; rad += step) {
    const candidates = [
      [0, -rad],
      [-rad, 0],
      [rad, 0],
      [-rad, -rad],
      [rad, -rad],
      [-rad * 0.5, -rad],
      [rad * 0.5, -rad],
      [0, rad],
      [-rad, rad],
      [rad, rad],
    ];
    for (const [ox, oy] of candidates) {
      const tx = clamp(ent.x + ox, 0, state.worldW - ent.w);
      const ty = clamp(ent.y + oy, 0, state.worldH - ent.h);
      if (!isAreaSolid(state, tx, ty, ent.w, ent.h, ent, false)) {
        ent.x = tx;
        ent.y = ty;
        if (oy < 0) ent.vy = Math.min(0, ent.vy);
        return true;
      }
    }
  }
  return false;
}

function resolveEntityXSingle(state, ent, dx, isBox = false, pusherElement = null, ignorePlatform = null, depth = 0) {
  if (dx === 0) return;
  const origX = ent.x;
  ent.x += dx;

  // 1. Solid tile collisions
  const minCol = Math.floor(ent.x / TILE);
  const maxCol = Math.floor((ent.x + ent.w - 0.01) / TILE);
  const minRow = Math.floor((ent.y + 1.5) / TILE);
  const maxRow = Math.floor((ent.y + ent.h - 1.5) / TILE);
  let hitTile = false;

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      if (isTileSolid(state.grid, c, r)) {
        if (dx > 0) ent.x = Math.min(ent.x, c * TILE - ent.w);
        else if (dx < 0) ent.x = Math.max(ent.x, (c + 1) * TILE);
        ent.vx = ent.rolling ? -ent.vx * 0.25 : 0;
        hitTile = true;
      }
    }
  }

  // 2. Dynamic solids
  for (const s of getSolidRects(state, ent, ignorePlatform, ent)) {
    if (s.kind === 'platform' || s.kind === 'crumble') continue;
    if (!rectsOverlap(ent, s)) continue;

    // Crucial anti-teleport fix: ignore thin vertical graze when feet are near/above the top of a rising block/box!
    const overlapY = Math.min(ent.y + ent.h, s.y + s.h) - Math.max(ent.y, s.y);
    if (overlapY <= 4 && ent.y + ent.h <= s.y + 12) {
      continue;
    }

    // Allow pushing boxes & rolling boulders (with strict wall re-check so player is NEVER forced into stone!)
    if (!isBox && s.kind === 'box' && depth < 4) {
      const box = s.ref;
      const canPush = !box.heavy || pusherElement === 'earth';
      if (canPush) {
        const pushFactor = box.rolling ? (box.heavy ? 0.84 : 0.96) : (box.heavy ? 0.65 : 0.72);
        const pushDx = dx * pushFactor;
        const prevBoxX = box.x;
        resolveEntityXSingle(state, box, pushDx, true, null, null, depth + 1);
        const moved = box.x - prevBoxX;
        box.pushedTimer = 0.26;
        if (Math.abs(moved) > 0.2) {
          box.vx = moved / (1 / 60);
          if (box.rolling) {
            box.angle += moved / Math.max(8, box.w * 0.5);
          }
          if (box.inSocket && Math.abs(dx) > 0.35) {
            box.socketEscapeTimer = Math.max(box.socketEscapeTimer, 0.35);
            box.inSocket = false;
            box.socketId = null;
          }
        }
        // Only position player against box if doing so won't shove player into a wall!
        const targetX = dx > 0 ? box.x - ent.w : box.x + box.w;
        if (!isAreaSolid(state, targetX, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
          ent.x = targetX;
        } else {
          // Player is pinned against a wall — keep player outside the wall and push box forward cleanly if possible!
          ent.x = origX;
          clampAgainstSolidTilesX(state, ent);
          if (!hitTile) {
            const sep = dx > 0 ? (ent.x + ent.w - box.x) : (ent.x - (box.x + box.w));
            if ((dx > 0 && sep > 0) || (dx < 0 && sep < 0)) {
              resolveEntityXSingle(state, box, sep, true, null, null, depth + 1);
            }
          }
        }
        continue;
      }
    }

    // Rolling boulder transfers momentum when hitting another box/boulder (billiards effect!)
    if (isBox && ent.rolling && s.kind === 'box' && depth < 4 && Math.abs(ent.vx) > 25) {
      const other = s.ref;
      const transfer = ent.vx * 0.88;
      other.vx = transfer;
      other.socketEscapeTimer = Math.max(other.socketEscapeTimer || 0, 0.45);
      other.inSocket = false;
      other.socketId = null;
      ent.vx *= 0.18;
      const pushSep = dx > 0 ? (ent.x + ent.w - other.x) : (ent.x - (other.x + other.w));
      if (Math.abs(pushSep) > 0.1) {
        resolveEntityXSingle(state, other, pushSep, true, null, null, depth + 1);
      }
      const targetX = dx > 0 ? other.x - ent.w : other.x + other.w;
      if (!isAreaSolid(state, targetX, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
        ent.x = targetX;
      } else {
        ent.x = origX;
        clampAgainstSolidTilesX(state, ent);
      }
      continue;
    }

    // Never shove player sideways inside a solid wall when separating from a dynamic rect!
    const targetX = dx > 0 ? s.x - ent.w : s.x + s.w;
    if (!isAreaSolid(state, targetX, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
      ent.x = targetX;
    } else {
      ent.x = origX;
      clampAgainstSolidTilesX(state, ent);
    }
    ent.vx = ent.rolling ? -ent.vx * 0.2 : 0;
  }

  ent.x = clamp(ent.x, 0, state.worldW - ent.w);
  // Final safety check against stone walls (never leave an entity overlapping a side wall!)
  if (isAreaSolid(state, ent.x, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
    ent.x = origX;
    clampAgainstSolidTilesX(state, ent);
  }
}

function resolveEntityX(state, ent, dx, isBox = false, pusherElement = null, ignorePlatform = null, depth = 0) {
  if (dx === 0) return;
  const maxStep = 6;
  const steps = Math.max(1, Math.ceil(Math.abs(dx) / maxStep));
  const stepDx = dx / steps;
  for (let i = 0; i < steps; i++) {
    resolveEntityXSingle(state, ent, stepDx, isBox, pusherElement, ignorePlatform, depth);
  }
}

function hasHardSolidAt(state, x, y, w, h) {
  if (isAreaSolid(state, x, y, w, h, null, false)) return true;
  const r = { x, y, w, h };
  for (const eb of state.earthBlocks) if (rectsOverlap(r, eb)) return true;
  for (const g of state.gates) if (g.progress < 0.82 && rectsOverlap(r, g)) return true;
  for (const ic of state.iceBlocks) if (!ic.melted && rectsOverlap(r, ic)) return true;
  return false;
}

function resolveEntityYSingle(state, ent, dy, isBox = false, ignorePlatform = null, keepCarrier = false) {
  const prevBottom = ent.y + ent.h;
  const prevTop = ent.y;
  ent.y += dy;
  if (!keepCarrier) {
    ent.onGround = false;
    ent.ridingPlatform = null;
  }

  // 1. Solid tile collisions (only horizontal interior to avoid corner false-hits)
  const minCol = Math.floor((ent.x + 1.5) / TILE);
  const maxCol = Math.floor((ent.x + ent.w - 1.5) / TILE);
  const minRow = Math.floor(ent.y / TILE);
  const maxRow = Math.floor((ent.y + ent.h - 0.01) / TILE);

  let hitFloor = false;
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      if (!isTileSolid(state.grid, c, r)) continue;
      if (dy >= 0 && prevBottom <= r * TILE + Math.max(12, Math.abs(dy) + 6)) {
        ent.y = Math.min(ent.y, r * TILE - ent.h);
        ent.vy = 0;
        ent.onGround = true;
        hitFloor = true;
      } else if (dy < 0 && prevTop >= (r + 1) * TILE - Math.max(12, Math.abs(dy) + 6)) {
        ent.y = Math.max(ent.y, (r + 1) * TILE);
        ent.vy = 0;
      }
    }
  }

  // 2. Dynamic solids (platforms, crumble, earthBlocks, gates, ice, phase, boxes)
  for (const s of getSolidRects(state, ent, ignorePlatform, ent)) {
    if (!rectsOverlap(ent, s)) continue;
    const isOneWay = s.kind === 'platform' || s.kind === 'crumble';
    const landTol = Math.max(isOneWay ? 18 : 14, Math.abs(dy) + 10);
    if (dy >= 0 && prevBottom <= s.y + landTol) {
      const targetY = s.y - ent.h;
      // If a one-way platform sits too close underneath a ceiling/earthBlock/gate, let the entity pass under it instead of clipping upward!
      if (isOneWay && hasHardSolidAt(state, ent.x + 1.5, targetY, ent.w - 3, ent.h)) {
        continue;
      }
      ent.y = targetY;
      ent.vy = 0;
      ent.onGround = true;
      if (s.kind === 'platform' || s.kind === 'earthBlock' || s.kind === 'crumble' || (!isBox && s.kind === 'box')) {
        ent.ridingPlatform = s.ref;
      }
      if (s.kind === 'crumble' && s.ref.phase === 'idle') {
        s.ref.phase = 'shaking';
        s.ref.timer = 0;
      }
    } else if (dy < 0) {
      if (isOneWay) continue;
      const targetY = s.y + s.h;
      // Do NOT shove an entity downward into a solid floor!
      if (!isAreaSolid(state, ent.x + 1.5, targetY, ent.w - 3, ent.h, ent, false)) {
        ent.y = targetY;
        ent.vy = 0;
      }
    } else if (!isBox && s.kind === 'earthBlock' && prevBottom <= s.ref.y + 20) {
      const targetY = s.ref.y - ent.h;
      if (!isAreaSolid(state, ent.x + 1.5, targetY, ent.w - 3, ent.h, ent, false)) {
        ent.y = targetY;
        ent.onGround = true;
        ent.ridingPlatform = s.ref;
      }
    }
  }

  // 3. Safe ceiling check: only push down from true overhead ceilings (NEVER push down into solid floors!)
  if (!hitFloor && dy < 0) {
    const cMin = Math.floor((ent.x + 2) / TILE);
    const cMax = Math.floor((ent.x + ent.w - 2) / TILE);
    const rTop = Math.floor(ent.y / TILE);
    if (rTop >= 0 && rTop < state.rows) {
      for (let c = cMin; c <= cMax; c++) {
        if (!isTileSolid(state.grid, c, rTop)) continue;
        // Skip side-wall columns whose tile right below is also solid wall!
        if (rTop + 1 < state.rows && isTileSolid(state.grid, c, rTop + 1)) continue;
        const targetY = (rTop + 1) * TILE;
        if (!isAreaSolid(state, ent.x + 1.5, targetY, ent.w - 3, ent.h, ent, false)) {
          ent.y = targetY;
          ent.vy = Math.max(0, ent.vy);
        }
        break;
      }
    }
  }

  ent.y = clamp(ent.y, 0, state.worldH - ent.h);
}

function resolveEntityY(state, ent, dy, isBox = false, ignorePlatform = null, keepCarrier = false) {
  const maxStep = 6;
  const steps = Math.max(1, Math.ceil(Math.abs(dy) / maxStep));
  const stepDy = dy / steps;
  for (let i = 0; i < steps; i++) {
    resolveEntityYSingle(state, ent, stepDy, isBox, ignorePlatform, keepCarrier && i === 0 ? true : i > 0 ? ent.onGround : false);
  }
}

function killEnemy(state, en, element) {
  if (!en.alive || en.hitInvuln > 0) return;
  const cx = en.x + en.w / 2;
  const cy = en.y + en.h / 2;
  en.hp = (en.hp ?? 1) - 1;
  if (en.hp > 0) {
    en.hitInvuln = 0.52;
    en.hitFlash = 0.36;
    en.stunTimer = Math.max(en.stunTimer, 1.3);
    state.shake = Math.max(state.shake, 0.22);
    spawnBurst(state, cx, cy, '#d6c29e', 14, 130, 0.45, 0.55);
    spawnRingParticle(state, cx, cy, '#ffb84d', 0, 0, 34, 0.28);
    spawnFloatingText(state, cx, en.y - 10, `ТРЕЩИНА! (${en.maxHp - en.hp}/${en.maxHp})`, '#ffd266', 0.9);
    state.events.push({ type: 'golemHit', element, enemyType: en.type });
    return;
  }
  en.alive = false;
  const color = element === 'fire' ? '#ff7a2b' : '#4ad6ff';
  spawnBurst(state, cx, cy, color, 20, 150, 0.55, 0.25);
  spawnRingParticle(state, cx, cy, element === 'fire' ? '#ffe070' : '#c8f6ff', 0, 0, 40, 0.32);
  spawnFloatingText(state, cx, en.y - 6, 'ПОВЕРЖЕН!', element === 'fire' ? '#ffd166' : '#9beeff', 0.85);
  state.events.push({ type: 'enemyKill', element, enemyType: en.type });

  // Every defeated mob damages the arena boss!
  if (state.boss && state.boss.alive) {
    damageBoss(state, 1, element, cx, cy);
  }
}

function damageBoss(state, amount, element, fromX = null, fromY = null) {
  const b = state.boss;
  if (!b || !b.alive) return;
  b.hp = Math.max(0, b.hp - amount);
  b.hitFlash = 0.38;
  state.shake = Math.max(state.shake, 0.28);
  if (fromX !== null && fromY !== null) {
    spawnRingParticle(state, fromX, fromY, '#ffcf66', (b.x - fromX) * 2.2, (b.y - fromY) * 2.2, 24, 0.36);
  }
  spawnBurst(state, b.x, b.y, element === 'fire' ? '#ff8b33' : '#55d8ff', 14, 150, 0.48, 0.1);
  if (b.hp <= 0) {
    b.alive = false;
    spawnBurst(state, b.x, b.y, '#ffe878', 36, 220, 0.85, 0.15);
    spawnRingParticle(state, b.x, b.y, '#ffd24d', 0, 0, 95, 0.55);
    spawnFloatingText(state, b.x, b.y - 36, 'БОСС ПОВЕРЖЕН!', '#ffe878', 1.6);
    for (const en of state.enemies) {
      if (en.alive) {
        en.alive = false;
        spawnBurst(state, en.x + en.w / 2, en.y + en.h / 2, '#ffcf70', 10, 100, 0.45, 0.2);
      }
    }
    state.projectiles.length = 0;
    state.events.push({ type: 'bossDie' });
  } else {
    spawnFloatingText(state, b.x, b.y - 38, `-${amount}`, '#ffe070', 0.85);
    state.events.push({ type: 'bossHit', element });
  }
}

function makeEnemyRuntime(en, idx, cols) {
  const meta = ENEMY_TYPES[en.type] || ENEMY_TYPES.beetle;
  const x = en.col * TILE + (TILE - meta.w) / 2;
  const y = en.type === 'bat'
    ? en.row * TILE + (TILE - meta.h) / 2
    : (en.row + 1) * TILE - meta.h;
  const minCol = en.minCol ?? Math.max(1, en.col - 3);
  const maxCol = en.maxCol ?? Math.min(cols - 2, en.col + 3);
  const minRow = en.minRow ?? en.row;
  const maxRow = en.maxRow ?? en.row;
  return {
    id: idx,
    type: en.type || 'beetle',
    x,
    y,
    baseY: y,
    w: meta.w,
    h: meta.h,
    vx: en.type === 'totem' || en.vertical ? 0 : (en.dir ?? 1) * (en.speed ?? meta.speed),
    vy: en.type === 'bat' && en.vertical ? (en.dir ?? 1) * (en.speed ?? meta.speed) : 0,
    speed: en.speed ?? meta.speed,
    facing: en.dir ?? (en.fireDir === 'right' ? 1 : -1),
    minX: minCol * TILE + 2,
    maxX: (maxCol + 1) * TILE - meta.w - 2,
    minY: minRow * TILE + 2,
    maxY: (maxRow + 1) * TILE - meta.h - 2,
    vertical: Boolean(en.vertical),
    fireDir: en.fireDir || 'left',
    fireRate: en.fireRate ?? 2.4,
    fireTimer: en.initialDelay ?? 1.2,
    alive: true,
    hp: meta.hp ?? 1,
    maxHp: meta.hp ?? 1,
    hitInvuln: 0,
    stunTimer: 0,
    boulderHitCooldown: 0,
    hitFlash: 0,
    animTime: idx * 0.7,
  };
}

function stunEnemy(state, en, element, duration, knockVx = 0) {
  if (!en.alive) return;
  const cx = en.x + en.w / 2;
  const cy = en.y + en.h / 2;
  en.stunTimer = Math.max(en.stunTimer, duration);
  en.hitFlash = 0.28;
  if (en.type !== 'totem' && knockVx !== 0) {
    en.x = clamp(en.x + knockVx * 0.04, en.minX, en.maxX);
  }
  const color = element === 'earth' ? '#f0c66c' : element === 'air' ? '#e6f5ff' : '#d8b482';
  spawnBurst(state, cx, cy, color, 12, 110, 0.42, 0.3);
  spawnFloatingText(state, cx, en.y - 8, 'СТАН!', color, 0.85);
  state.events.push({ type: 'enemyStun', element, enemyType: en.type });
}

function clearProjectilesNear(state, cx, cy, reach, color) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (Math.hypot(pr.x - cx, pr.y - cy) <= reach) {
      spawnBurst(state, pr.x, pr.y, color, 6, 80, 0.28, 0.1);
      state.projectiles.splice(i, 1);
    }
  }
}

function triggerAbility(state, p) {
  if (p.abilityCooldown > 0 || p.dead) return;
  const el = p.id;
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const reach = ABILITY_REACH[el] || 90;

  p.abilityCooldown = 0.42;
  p.abilityFlash = 0.4;
  p.scaleX = 1.24;
  p.scaleY = 0.82;

  if (el === 'fire') {
    p.dashTimer = 0.14;
    p.vx = p.facing * 430;
    spawnBurst(state, cx, cy, '#ffaa22', 14, 140, 0.38, -0.15);
    spawnRingParticle(state, cx, cy, '#ff5d28', p.facing * 80, 0, 32, 0.25);
    state.events.push({ type: 'ability', element: 'fire' });

    // Light nearby braziers
    for (const b of state.braziers) {
      if (b.lit) continue;
      const dist = Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy);
      if (dist <= reach) {
        b.lit = true;
        spawnBurst(state, b.x + b.w / 2, b.y + 8, '#ffd166', 18, 120, 0.55, -0.3);
        state.events.push({ type: 'activate', kind: 'brazier' });
      }
    }
    // Melt nearby ice blocks
    for (const ic of state.iceBlocks) {
      if (ic.melted) continue;
      const rx = clamp(cx, ic.x, ic.x + ic.w);
      const ry = clamp(cy, ic.y, ic.y + ic.h);
      const dist = Math.hypot(rx - cx, ry - cy);
      if (dist <= reach - 4) {
        ic.melted = true;
        spawnBurst(state, ic.x + ic.w / 2, ic.y + ic.h / 2, '#9beeff', 16, 130, 0.55, 0.4);
        state.events.push({ type: 'melt' });
      }
    }
    // Kill enemies in flame reach!
    for (const en of state.enemies) {
      if (!en.alive) continue;
      const rx = clamp(cx, en.x, en.x + en.w);
      const ry = clamp(cy, en.y, en.y + en.h);
      if (Math.hypot(rx - cx, ry - cy) <= reach) {
        killEnemy(state, en, 'fire');
      }
    }
    clearProjectilesNear(state, cx, cy, reach, '#ffaa44');
    // Direct Fire hit on boss!
    if (state.boss && state.boss.alive && state.boss.hitInvuln <= 0 && Math.hypot(state.boss.x - cx, state.boss.y - cy) <= reach + state.boss.r) {
      state.boss.hitInvuln = 0.7;
      damageBoss(state, 2, 'fire', cx, cy);
    }
  } else if (el === 'water') {
    spawnBurst(state, cx + p.facing * 18, cy, '#6dd5ff', 14, 130, 0.42, 0.35);
    spawnRingParticle(state, cx + p.facing * 12, cy, '#9beeff', p.facing * 60, 0, 38, 0.3);
    state.events.push({ type: 'ability', element: 'water' });

    // Fill nearby basins
    for (const b of state.basins) {
      if (b.filled) continue;
      const dist = Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy);
      if (dist <= reach) {
        b.filled = true;
        spawnBurst(state, b.x + b.w / 2, b.y + 6, '#9beeff', 16, 110, 0.5, 0.35);
        state.events.push({ type: 'activate', kind: 'basin' });
      }
    }
    // Extinguish nearby fire walls
    for (const fw of state.fireWalls) {
      if (fw.extinguished) continue;
      const rx = clamp(cx, fw.x, fw.x + fw.w);
      const ry = clamp(cy, fw.y, fw.y + fw.h);
      const dist = Math.hypot(rx - cx, ry - cy);
      if (dist <= reach) {
        fw.extinguished = true;
        spawnBurst(state, fw.x + fw.w / 2, fw.y + fw.h / 2, '#dceeff', 18, 120, 0.6, -0.25);
        state.events.push({ type: 'activate', kind: 'extinguish' });
      }
    }
    // Kill enemies in water wave reach!
    for (const en of state.enemies) {
      if (!en.alive) continue;
      const rx = clamp(cx, en.x, en.x + en.w);
      const ry = clamp(cy, en.y, en.y + en.h);
      if (Math.hypot(rx - cx, ry - cy) <= reach + 10) {
        killEnemy(state, en, 'water');
      }
    }
    clearProjectilesNear(state, cx, cy, reach + 12, '#8ce6ff');
    // Direct Water hit on boss!
    if (state.boss && state.boss.alive && state.boss.hitInvuln <= 0 && Math.hypot(state.boss.x - cx, state.boss.y - cy) <= reach + state.boss.r + 8) {
      state.boss.hitInvuln = 0.7;
      damageBoss(state, 2, 'water', cx, cy);
    }
  } else if (el === 'earth') {
    state.shake = Math.max(state.shake, 0.22);
    spawnBurst(state, cx, p.y + p.h, '#c98842', 16, 140, 0.45, 0.8);
    spawnRingParticle(state, cx, p.y + p.h - 4, '#f0c66c', 0, 0, 56, 0.32);
    state.events.push({ type: 'ability', element: 'earth' });

    for (const eb of state.earthBlocks) {
      if (eb.group) continue; // group-driven blocks controlled by switches
      const rx = clamp(cx, eb.x, eb.x + eb.w);
      const ry = clamp(cy, eb.y, eb.y + eb.h);
      const dist = Math.hypot(rx - cx, ry - cy);
      if (dist <= reach) {
        eb.raised = !eb.raised;
        spawnBurst(state, eb.x + eb.w / 2, eb.baseY + eb.h, '#b8945e', 14, 110, 0.5, 0.6);
        state.events.push({ type: 'activate', kind: 'earthBlock' });
      }
    }
    // Stun nearby enemies with tremor shockwave!
    for (const en of state.enemies) {
      if (!en.alive) continue;
      const ex = en.x + en.w / 2;
      const ey = en.y + en.h / 2;
      if (Math.hypot(ex - cx, ey - cy) <= reach + 14) {
        stunEnemy(state, en, 'earth', STUN_DURATION.earth, Math.sign(ex - cx || p.facing) * 260);
      }
    }
    // Kick nearby rolling boulders!
    for (const b of state.boxes) {
      if (!b.rolling) continue;
      const bx = b.x + b.w / 2;
      const by = b.y + b.h / 2;
      if (Math.hypot(bx - cx, by - cy) <= reach * 0.85) {
        const dir = Math.sign(bx - cx || p.facing);
        b.vx = dir * (b.heavy ? 240 : 300);
        b.socketEscapeTimer = Math.max(b.socketEscapeTimer || 0, 0.45);
        b.inSocket = false;
        b.socketId = null;
        spawnBurst(state, bx, by + b.h * 0.3, '#d6b078', 8, 80, 0.3, 0.5);
      }
    }
    clearProjectilesNear(state, cx, cy, reach, '#f0c66c');
  } else if (el === 'air') {
    spawnRingParticle(state, cx + p.facing * 20, cy, '#eef7ff', p.facing * 240, 0, 34, 0.38);
    for (let i = 0; i < 10; i++) {
      state.particles.push({
        x: cx + p.facing * (12 + Math.random() * 14),
        y: cy + (Math.random() - 0.5) * 24,
        vx: p.facing * (240 + Math.random() * 160),
        vy: (Math.random() - 0.5) * 50,
        size: 2.5 + Math.random() * 2.5,
        color: '#f2f9ff',
        life: 0.35 + Math.random() * 0.15,
        maxLife: 0.5,
        gravity: 0,
      });
    }
    state.events.push({ type: 'ability', element: 'air' });

    // Spin wind switches in front or nearby
    for (const ws of state.windSwitches) {
      const wx = ws.x + ws.w / 2;
      const wy = ws.y + ws.h / 2;
      const dx = wx - cx;
      const dy = wy - cy;
      const inFront = Math.sign(dx || p.facing) === p.facing && Math.abs(dx) <= reach && Math.abs(dy) <= 72;
      const veryClose = Math.hypot(dx, dy) <= 68;
      if ((inFront || veryClose) && hasLineOfSight(state.grid, cx, cy, wx, wy)) {
        ws.on = true;
        ws.spinSpeed = 14;
        spawnBurst(state, wx, wy, '#d9ecff', 14, 120, 0.45, -0.1);
        state.events.push({ type: 'activate', kind: 'windSwitch' });
      }
    }

    // Stun enemies with gust of wind!
    for (const en of state.enemies) {
      if (!en.alive) continue;
      const ex = en.x + en.w / 2;
      const ey = en.y + en.h / 2;
      const dx = ex - cx;
      const dy = ey - cy;
      const inFront = Math.sign(dx || p.facing) === p.facing && Math.abs(dx) <= reach && Math.abs(dy) <= 78;
      const veryClose = Math.hypot(dx, dy) <= 76;
      if ((inFront || veryClose) && hasLineOfSight(state.grid, cx, cy, ex, ey)) {
        stunEnemy(state, en, 'air', STUN_DURATION.air, p.facing * 420);
      }
    }

    // Also push nearby light boxes / rolling boulders horizontally!
    for (const b of state.boxes) {
      if (b.heavy) continue;
      const bx = b.x + b.w / 2;
      const by = b.y + b.h / 2;
      const dx = bx - cx;
      const dy = by - cy;
      if (Math.sign(dx || p.facing) === p.facing && Math.abs(dx) <= 155 && Math.abs(dy) <= 56) {
        b.vx = p.facing * (b.rolling ? 330 : 260);
        if (b.rolling) {
          b.socketEscapeTimer = Math.max(b.socketEscapeTimer || 0, 0.5);
          b.inSocket = false;
          b.socketId = null;
        }
        spawnBurst(state, bx, by, '#e8f4ff', 8, 90, 0.3, 0.1);
      }
    }
    clearProjectilesNear(state, cx + p.facing * 48, cy, 110, '#eef7ff');
  }
}

export function stepGame(state, input, dt) {
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 1.4);

  // Update particles & floating texts always (so death/win bursts animate cleanly)
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += (pt.gravity || 0) * dt;
    if (pt.isRing) {
      const t = 1 - pt.life / pt.maxLife;
      pt.size = 6 + (pt.maxSize - 6) * t;
    }
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy * dt;
    ft.vy *= Math.pow(0.25, dt);
  }
  for (const pt of state.portals) pt.flash = Math.max(0, pt.flash - dt * 2.5);
  for (const sp of state.springs) {
    sp.anim = Math.max(0, sp.anim - dt * 4.5);
    sp.cooldown = Math.max(0, sp.cooldown - dt);
  }
  for (const bp of state.bumpers) {
    bp.anim = Math.max(0, bp.anim - dt * 4.2);
    bp.cooldown = Math.max(0, bp.cooldown - dt);
  }
  // Update timed crystal spikes
  for (const ts of state.timedSpikes) {
    const cyc = ((state.time + ts.offset) % ts.period + ts.period) % ts.period;
    const activeStart = ts.period - ts.activeDur;
    const warnStart = Math.max(0, activeStart - ts.warnDur);
    if (cyc >= activeStart) {
      ts.phase = 'active';
      ts.extend += (1 - ts.extend) * Math.min(1, dt * 18);
    } else if (cyc >= warnStart) {
      ts.phase = 'warn';
      ts.extend += (0.28 - ts.extend) * Math.min(1, dt * 12);
    } else {
      ts.phase = 'idle';
      ts.extend += (0 - ts.extend) * Math.min(1, dt * 14);
    }
  }
  // Update alternating phase blocks (never crush entities already inside!)
  for (const pb of state.phaseBlocks) {
    const pos = ((state.time + pb.offset) % (pb.period * 2) + pb.period * 2) % (pb.period * 2);
    const slot = pos < pb.period ? 0 : 1;
    const timeLeft = pb.period - (pos % pb.period);
    pb.blink = timeLeft < 0.65 ? Math.sin(state.time * 28) * 0.5 + 0.5 : 0;
    const wasSolid = pb.solid;
    pb.solid = slot === pb.activeSlot;
    if (pb.solid && !wasSolid) {
      for (const el of state.elements) {
        const p = state.players[el];
        if (p && !p.dead && rectsOverlap(p, pb)) pb.ignoreEntities.add(p);
      }
      for (const b of state.boxes) {
        if (rectsOverlap(b, pb)) pb.ignoreEntities.add(b);
      }
    }
    if (!pb.solid) {
      pb.ignoreEntities.clear();
    } else {
      for (const ent of Array.from(pb.ignoreEntities)) {
        if (!rectsOverlap(ent, pb)) pb.ignoreEntities.delete(ent);
      }
    }
  }

  if (state.status === 'won') {
    state.winTimer += dt;
    return;
  }
  if (state.status === 'dead') {
    state.deadTimer += dt;
    return;
  }

  // Handle element switching edge-triggers
  if (input.p1?.switch && !state.prevSwitchP1) {
    switchPlayerElement(state, 1);
  }
  if (input.p2?.switch && !state.prevSwitchP2) {
    switchPlayerElement(state, 2);
  }
  state.prevSwitchP1 = Boolean(input.p1?.switch);
  state.prevSwitchP2 = Boolean(input.p2?.switch);

  // 1. Update platforms, gates & earth blocks prev positions
  for (const plat of state.platforms) {
    plat.prevX = plat.x;
    plat.prevY = plat.y;
  }
  for (const eb of state.earthBlocks) {
    eb.prevY = eb.y;
  }
  for (const g of state.gates) {
    g.prevX = g.x;
    g.prevY = g.y;
  }
  for (const b of state.boxes) {
    b.prevX = b.x;
    b.prevY = b.y;
  }

  // 2. Evaluate plates
  for (const pl of state.plates) {
    let pressed = false;
    const sensor = { x: pl.x, y: pl.y - 6, w: pl.w, h: pl.h + 8 };
    for (const el of state.elements) {
      const p = state.players[el];
      if (!p || p.dead) continue;
      if (pl.heavy && el !== 'earth') continue;
      if (rectsOverlap(p, sensor)) {
        pressed = true;
        break;
      }
    }
    if (!pressed) {
      for (const b of state.boxes) {
        if (pl.heavy && !b.heavy) continue;
        if (rectsOverlap(b, sensor)) {
          pressed = true;
          break;
        }
      }
    }
    if (pressed && !pl.pressed) {
      state.events.push({ type: 'plate', down: true });
    }
    pl.pressed = pressed;
    pl.pressAnim += ((pressed ? 1 : 0) - pl.pressAnim) * Math.min(1, dt * 14);
    pl.socketGlow += ((pl.ballSeated ? 1 : 0) - pl.socketGlow) * Math.min(1, dt * 10);
  }

  // 3. Evaluate levers (players toggle when walking into them or pressing ability near them)
  for (const lv of state.levers) {
    lv.cooldown = Math.max(0, lv.cooldown - dt);
    if (lv.cooldown <= 0) {
      for (const el of [state.activeP1, state.activeP2]) {
        const p = state.players[el];
        if (!p || p.dead) continue;
        if (Math.abs(p.vx) > 20 && rectsOverlap(p, lv)) {
          const movingRight = p.vx > 0;
          if ((movingRight && !lv.on) || (!movingRight && lv.on)) {
            lv.on = movingRight;
            lv.cooldown = 0.5;
            state.events.push({ type: 'lever' });
            break;
          }
        }
      }
    }
    lv.anim += ((lv.on ? 1 : 0) - lv.anim) * Math.min(1, dt * 10);
  }

  // 4. Aggregate group signals (OR across activators in same group)
  const groups = {};
  const markGroup = (g, val) => {
    if (!g) return;
    groups[g] = Boolean(groups[g] || val);
  };
  for (const pl of state.plates) markGroup(pl.group, pl.pressed);
  for (const lv of state.levers) markGroup(lv.group, lv.on);
  for (const b of state.braziers) markGroup(b.group, b.lit);
  for (const b of state.basins) {
    markGroup(b.group, b.filled);
    b.fillAnim += ((b.filled ? 1 : 0) - b.fillAnim) * Math.min(1, dt * 6);
  }
  for (const ws of state.windSwitches) {
    markGroup(ws.group, ws.on);
    const targetSpeed = ws.on ? 9.5 : 0.45;
    ws.spinSpeed += (targetSpeed - ws.spinSpeed) * Math.min(1, dt * 4);
    ws.spinAngle += ws.spinSpeed * dt;
  }
  for (const ky of state.keys) {
    markGroup(ky.group, ky.collected);
  }
  if (state.boss) {
    markGroup(state.boss.group, !state.boss.alive);
  }
  state.groups = groups;

  // 5. Move gates, platforms, earth blocks (with safe anti-crush push-out!)
  for (const g of state.gates) {
    const raw = Boolean(groups[g.group]);
    g.active = g.invert ? !raw : raw;
    const prevProg = g.progress;
    const prevX = g.x;
    const prevY = g.y;
    const target = g.active ? 1 : 0;
    const spd = dt * 2.2;
    if (g.progress < target) g.progress = Math.min(target, g.progress + spd);
    else if (g.progress > target) g.progress = Math.max(target, g.progress - spd);
    if (g.dir === 'up') g.y = g.baseY - g.travel * g.progress;
    else if (g.dir === 'down') g.y = g.baseY + g.travel * g.progress;
    else if (g.dir === 'left') g.x = g.baseX - g.travel * g.progress;
    else if (g.dir === 'right') g.x = g.baseX + g.travel * g.progress;

    // Prevent closing gates from swallowing or pushing players/boxes under floors or inside walls!
    if (g.progress < 0.82 && (g.x !== prevX || g.y !== prevY)) {
      const ents = [
        ...state.elements.map((el) => state.players[el]).filter((pl) => pl && !pl.dead),
        ...state.boxes,
      ];
      for (const ent of ents) {
        if (!rectsOverlap(ent, g)) continue;
        // Try pushing horizontally away from the gate center cleanly
        const pushDir = (ent.x + ent.w / 2) < (g.x + g.w / 2) ? -1 : 1;
        const targetX = pushDir < 0 ? g.x - ent.w : g.x + g.w;
        if (!isAreaSolid(state, targetX, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
          ent.x = targetX;
        } else {
          const altX = pushDir < 0 ? g.x + g.w : g.x - ent.w;
          if (!isAreaSolid(state, altX, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
            ent.x = altX;
          } else {
            // Both sides blocked: pause the gate so it never crushes anyone through stone!
            g.progress = prevProg;
            g.x = prevX;
            g.y = prevY;
            break;
          }
        }
      }
    }
  }

  for (const plat of state.platforms) {
    if (plat.mode === 'loop') {
      plat.progress += plat.dir * plat.speed * dt * 0.45;
      if (plat.progress >= 1) {
        plat.progress = 1;
        plat.dir = -1;
      } else if (plat.progress <= 0) {
        plat.progress = 0;
        plat.dir = 1;
      }
    } else {
      plat.active = Boolean(groups[plat.group]);
      const target = plat.active ? 1 : 0;
      const spd = plat.speed * dt * 0.85;
      if (plat.progress < target) plat.progress = Math.min(target, plat.progress + spd);
      else if (plat.progress > target) plat.progress = Math.max(target, plat.progress - spd);
    }
    const eased = plat.progress * plat.progress * (3 - 2 * plat.progress);
    plat.x = plat.startX + (plat.endX - plat.startX) * eased;
    plat.y = plat.startY + (plat.endY - plat.startY) * eased;
  }

  for (const eb of state.earthBlocks) {
    if (eb.group) {
      eb.raised = Boolean(groups[eb.group]);
    }
    const prevProg = eb.progress;
    const prevY = eb.y;
    const target = eb.raised ? 1 : 0;
    const spd = dt * 2.1;
    if (eb.progress < target) eb.progress = Math.min(target, eb.progress + spd);
    else if (eb.progress > target) eb.progress = Math.max(target, eb.progress - spd);
    const eased = eb.progress * eb.progress * (3 - 2 * eb.progress);
    eb.y = eb.baseY - eb.risePx * eased;

    const ents = [
      ...state.elements.map((el) => ({ ent: state.players[el], isBox: false, el })).filter((o) => o.ent && !o.ent.dead),
      ...state.boxes.map((b) => ({ ent: b, isBox: true, el: null })),
    ];

    if (eb.y < prevY) {
      // Rising earthBlock: lift every player AND box resting on or grazing its top, pause if ceiling blocks them!
      for (const { ent } of ents) {
        const horizOverlap = ent.x + ent.w > eb.x + 1 && ent.x < eb.x + eb.w - 1;
        if (!horizOverlap) continue;
        const feet = ent.y + ent.h;
        const wasOnTop = ent.ridingPlatform === eb || (feet >= prevY - 4 && feet <= prevY + 14);
        const nowInside = feet > eb.y && ent.y < eb.y + eb.h && feet <= prevY + 18;
        if (wasOnTop || nowInside) {
          const targetY = eb.y - ent.h;
          if (!hasHardSolidAt(state, ent.x + 1.5, targetY, ent.w - 3, ent.h)) {
            ent.y = targetY;
            ent.onGround = true;
            ent.ridingPlatform = eb;
            ent.vy = Math.min(0, ent.vy);
          } else {
            // Ceiling / wall above entity: pause block safely so entity is NEVER crushed into textures!
            eb.y = prevY;
            eb.progress = prevProg;
            break;
          }
        }
      }
    } else if (eb.y > prevY) {
      // Lowering earthBlock: safely nudge overlapping players & boxes aside or pause above their heads!
      for (const { ent, isBox, el } of ents) {
        if (ent.ridingPlatform === eb) continue;
        if (!rectsOverlap(ent, eb)) continue;
        const pushLeft = eb.x - ent.w;
        const pushRight = eb.x + eb.w;
        const distLeft = Math.abs(ent.x - pushLeft);
        const distRight = Math.abs(ent.x - pushRight);
        const order = distLeft <= distRight ? [pushLeft, pushRight] : [pushRight, pushLeft];
        let pushed = false;
        for (const tx of order) {
          if (!isAreaSolid(state, tx, ent.y + 1.5, ent.w, ent.h - 3, ent, false)) {
            resolveEntityX(state, ent, tx - ent.x, isBox, el, eb);
            if (!rectsOverlap(ent, eb)) {
              pushed = true;
              break;
            }
          }
        }
        if (!pushed && rectsOverlap(ent, eb)) {
          eb.y = ent.y - eb.h;
          eb.progress = Math.max(0, Math.min(1, (eb.baseY - eb.y) / Math.max(1, eb.risePx)));
        }
      }
    }
  }

  // Update crumbling platforms
  for (const cp of state.crumblePlatforms) {
    if (cp.phase === 'shaking') {
      cp.timer += dt;
      if (cp.timer >= cp.delay) {
        cp.phase = 'gone';
        cp.timer = 0;
        spawnBurst(state, cp.x + cp.w / 2, cp.y + cp.h / 2, '#b89e74', 10, 95, 0.45, 0.9);
        state.events.push({ type: 'crumble' });
      }
    } else if (cp.phase === 'gone') {
      cp.timer += dt;
      if (cp.timer >= cp.respawn) {
        cp.phase = 'idle';
        cp.timer = 0;
      }
    }
  }

  // Carry entities riding moving platforms / earth blocks / boxes WITH collision checks (no wall/ceiling clipping!)
  for (const el of state.elements) {
    const p = state.players[el];
    if (!p || p.dead || !p.ridingPlatform) continue;
    const rp = p.ridingPlatform;
    if (rp.phase === 'gone') {
      p.ridingPlatform = null;
      continue;
    }
    const isMovingCarrier = state.platforms.includes(rp) || state.earthBlocks.includes(rp) || state.crumblePlatforms.includes(rp);
    if (!isMovingCarrier) continue;
    const dx = rp.prevX !== undefined ? rp.x - rp.prevX : 0;
    const dy = rp.prevY !== undefined ? rp.y - rp.prevY : 0;
    if (dx !== 0) resolveEntityX(state, p, dx, false, el, rp);
    // Rising earthBlocks already lifted their riders above
    if (dy !== 0 && !(state.earthBlocks.includes(rp) && dy < 0)) {
      if (dy < 0 && state.platforms.includes(rp) && hasHardSolidAt(state, p.x + 1.5, rp.y - p.h, p.w - 3, p.h)) {
        // Rising one-way platform reached an overhead earthBlock/ceiling/gate — release rider cleanly below!
        p.ridingPlatform = null;
        p.onGround = false;
      } else {
        resolveEntityY(state, p, dy, false, rp, true);
      }
    }
  }
  for (const b of state.boxes) {
    if (!b.ridingPlatform) continue;
    const rp = b.ridingPlatform;
    if (rp.phase === 'gone') {
      b.ridingPlatform = null;
      continue;
    }
    const dx = rp.prevX !== undefined ? rp.x - rp.prevX : 0;
    const dy = rp.prevY !== undefined ? rp.y - rp.prevY : 0;
    if (dx !== 0) resolveEntityX(state, b, dx, true, null, rp);
    if (dy !== 0 && !(state.earthBlocks.includes(rp) && dy < 0)) {
      if (dy < 0 && state.platforms.includes(rp) && hasHardSolidAt(state, b.x + 1.5, rp.y - b.h, b.w - 3, b.h)) {
        b.ridingPlatform = null;
        b.onGround = false;
      } else {
        resolveEntityY(state, b, dy, true, rp, true);
      }
    }
  }

  // 6. Update players
  for (const el of state.elements) {
    const p = state.players[el];
    if (!p || p.dead) continue;
    const meta = ELEMENT_META[el];
    const isActive = state.activeP1 === el || state.activeP2 === el;
    const pNum = meta.player;
    const ctl = isActive ? (pNum === 1 ? input.p1 : input.p2) || {} : {};

    p.abilityCooldown = Math.max(0, p.abilityCooldown - dt);
    p.abilityFlash = Math.max(0, p.abilityFlash - dt);
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.portalCooldown = Math.max(0, p.portalCooldown - dt);
    p.springAirTimer = Math.max(0, p.springAirTimer - dt);
    p.animTime += dt;

    // Input movement
    const left = Boolean(ctl.left);
    const right = Boolean(ctl.right);
    const jumpHeld = Boolean(ctl.jump);
    const jumpPressed = jumpHeld && !p.prevJumpHeld;
    const abilityHeld = Boolean(ctl.ability);
    const abilityPressed = abilityHeld && !p.prevAbilityHeld;
    p.prevJumpHeld = jumpHeld;
    p.prevAbilityHeld = abilityHeld;

    if (jumpPressed) {
      p.jumpBuf = JUMP_BUFFER;
    } else {
      p.jumpBuf = Math.max(0, p.jumpBuf - dt);
    }

    if (abilityPressed) {
      triggerAbility(state, p);
    }

    if (p.dashTimer <= 0) {
      let targetVx = 0;
      if (left && !right) {
        targetVx = -meta.speed;
        p.facing = -1;
      } else if (right && !left) {
        targetVx = meta.speed;
        p.facing = 1;
      }
      if (p.springAirTimer > 0 && !p.onGround) {
        // Preserve diagonal spring launch momentum cleanly!
        if (targetVx !== 0 && Math.sign(targetVx) !== Math.sign(p.vx)) {
          p.vx += (targetVx - p.vx) * Math.min(1, dt * 6);
        } else {
          p.vx *= Math.pow(0.72, dt);
        }
      } else {
        const onIce = isOnIceFloor(state, p);
        const accel = p.onGround ? (onIce ? 2.8 : 18) : 11;
        p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
        if (Math.abs(p.vx) < 2 && targetVx === 0) p.vx = 0;
      }
    }

    // Coyote time & jump reset
    if (p.onGround) {
      p.coyote = COYOTE_TIME;
      p.jumpsLeft = meta.maxJumps;
      p.gliding = false;
    } else {
      p.coyote = Math.max(0, p.coyote - dt);
    }

    // Jump / double jump
    if (p.jumpBuf > 0) {
      if (p.coyote > 0) {
        p.vy = meta.jumpVy;
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.jumpsLeft = meta.maxJumps - 1;
        p.scaleX = 0.78;
        p.scaleY = 1.26;
        spawnBurst(state, p.x + p.w / 2, p.y + p.h, meta.light, 5, 65, 0.28, 0.2);
        state.events.push({ type: 'jump', element: el, double: false });
      } else if (p.jumpsLeft > 0 && meta.doubleJumpVy < 0) {
        p.vy = meta.doubleJumpVy;
        p.jumpsLeft -= 1;
        p.jumpBuf = 0;
        p.scaleX = 0.75;
        p.scaleY = 1.28;
        spawnRingParticle(state, p.x + p.w / 2, p.y + p.h - 4, '#eef7ff', 0, 30, 30, 0.28);
        state.events.push({ type: 'jump', element: el, double: true });
      }
    }

    // Wind zones (taper smoothly near the top so Air hovers in doorways instead of gluing to ceilings!)
    p.inWind = false;
    let windAx = 0;
    let windAy = 0;
    for (const wz of state.windZones) {
      if (rectsOverlap(p, wz)) {
        p.inWind = true;
        const mult = el === 'air' ? 1.55 : el === 'earth' ? 0.5 : 0.95;
        if (wz.dir === 'up') {
          let lift = 1750 * wz.power * mult;
          // Dampen lift near the top of the wind column when player isn't holding jump
          const distFromTop = (p.y + p.h / 2) - wz.y;
          if (distFromTop < TILE * 1.35) {
            const factor = clamp(distFromTop / (TILE * 1.35), 0.25, 1);
            lift *= jumpHeld ? Math.max(factor, 0.72) : factor;
            if (!jumpHeld && p.vy < -120) p.vy *= 0.85;
          }
          windAy -= lift;
          // Keep Air responsive sideways inside updrafts (don't kill active spring launches!)
          if (p.vy < -320 && p.springAirTimer <= 0) p.vy = -320;
          if (el === 'air') p.jumpsLeft = Math.max(p.jumpsLeft, 1);
        } else if (wz.dir === 'left') {
          windAx -= 620 * wz.power * mult;
        } else if (wz.dir === 'right') {
          windAx += 620 * wz.power * mult;
        }
      }
    }

    // Gravity (with low-gravity zones!) + Air glide
    const gravScale = getGravityScale(state, p);
    p.vx += windAx * dt;
    p.vy += (GRAVITY * gravScale + windAy) * dt;
    if (el === 'air' && jumpHeld && p.vy > 0 && !p.onGround) {
      p.gliding = true;
      p.vy = Math.min(p.vy, GLIDE_FALL);
    } else {
      p.gliding = false;
    }
    const maxFall = gravScale < 1 ? MAX_FALL * Math.max(0.45, gravScale + 0.15) : MAX_FALL;
    p.vy = clamp(p.vy, -920, maxFall);

    const wasOnGround = p.onGround;
    const convPush = getConveyorPush(state, p);
    resolveEntityX(state, p, (p.vx + convPush) * dt, false, el);
    resolveEntityY(state, p, p.vy * dt, false);

    if (!wasOnGround && p.onGround) {
      p.scaleX = 1.22;
      p.scaleY = 0.78;
      if (el === 'earth') {
        spawnBurst(state, p.x + p.w / 2, p.y + p.h, '#9c784a', 5, 65, 0.28, 0.6);
      }
    }

    // Smooth squash/stretch back to 1
    p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 13);
    p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 13);

    // Ambient trail particles
    p.trailTimer -= dt;
    if (p.trailTimer <= 0 && (Math.abs(p.vx) > 35 || Math.abs(p.vy) > 40 || el === 'fire')) {
      p.trailTimer = el === 'fire' ? 0.08 : 0.14;
      state.particles.push({
        x: p.x + p.w / 2 + (Math.random() - 0.5) * 10,
        y: el === 'fire' ? p.y + 4 : p.y + p.h - 4,
        vx: -p.vx * 0.1 + (Math.random() - 0.5) * 14,
        vy: el === 'fire' ? -25 - Math.random() * 25 : (Math.random() - 0.5) * 14,
        size: el === 'fire' ? 3 : 2.2,
        color: meta.light,
        life: 0.28,
        maxLife: 0.28,
        gravity: el === 'fire' ? -40 : 10,
      });
    }

    // Hazard checks: pools
    const footY = p.y + p.h - 4;
    const minC = Math.floor((p.x + 4) / TILE);
    const maxC = Math.floor((p.x + p.w - 4) / TILE);
    const r = Math.floor(footY / TILE);
    if (r >= 0 && r < state.rows) {
      for (let c = minC; c <= maxC; c++) {
        if (c < 0 || c >= state.cols) continue;
        const pool = cellToPoolType(state.grid[r][c]);
        if (!pool) continue;
        if (meta.safePool !== pool) {
          // Slightly forgiving edge: player must dip into the pool area
          const poolTop = r * TILE + 12;
          if (p.y + p.h > poolTop) {
            killPlayer(state, p, pool);
            break;
          }
        }
      }
    }

    // Hazard checks: fire walls (kill everyone except fire)
    if (!p.dead && el !== 'fire') {
      for (const fw of state.fireWalls) {
        if (fw.extinguished) continue;
        if (rectsOverlap(p, fw)) {
          killPlayer(state, p, 'fireWall');
          break;
        }
      }
    }

    // Check springs (bounce pads)
    for (const sp of state.springs) {
      if (rectsOverlap(p, { x: sp.x - 2, y: sp.y - 6, w: sp.w + 4, h: sp.h + 6 }) && sp.cooldown <= 0) {
        sp.cooldown = 0.2;
        sp.anim = 1;
        if (sp.dir === 'up') {
          p.vy = -700 * sp.power;
          p.springAirTimer = 0.42;
        } else if (sp.dir === 'left') {
          p.vx = -470 * sp.power;
          p.vy = -510 * sp.power;
          p.springAirTimer = 0.65;
        } else {
          p.vx = 470 * sp.power;
          p.vy = -510 * sp.power;
          p.springAirTimer = 0.65;
        }
        p.onGround = false;
        p.ridingPlatform = null;
        p.jumpsLeft = meta.maxJumps;
        p.scaleX = 0.74;
        p.scaleY = 1.3;
        spawnBurst(state, sp.x + sp.w / 2, sp.y, '#ffe070', 10, 120, 0.35, 0.3);
        state.events.push({ type: 'spring' });
        break;
      }
    }

    // Check portals (paired teleportation — wait until leaving destination box before re-entering!)
    if (p.lastPortalExitId !== null) {
      const ex = state.portals.find((o) => o.id === p.lastPortalExitId);
      if (!ex || !rectsOverlap(p, { x: ex.x - ex.w / 2 - 4, y: ex.y - ex.h / 2 - 4, w: ex.w + 8, h: ex.h + 8 })) {
        p.lastPortalExitId = null;
      }
    }
    if (p.portalCooldown <= 0 && p.lastPortalExitId === null) {
      for (const pt of state.portals) {
        const px = pt.x - pt.w / 2;
        const py = pt.y - pt.h / 2;
        if (!rectsOverlap(p, { x: px, y: py, w: pt.w, h: pt.h })) continue;
        const dest = state.portals.find((o) => o.pair === pt.pair && o.id !== pt.id);
        if (!dest) continue;
        const pcol = PORTAL_COLORS[pt.color] || PORTAL_COLORS.cyan;
        spawnBurst(state, p.x + p.w / 2, p.y + p.h / 2, pcol.light, 12, 110, 0.4, 0);
        placeEntitySafely(state, p, dest.x, (dest.row + 1) * TILE);
        p.ridingPlatform = null;
        p.onGround = false;
        p.portalCooldown = 0.45;
        p.lastPortalExitId = dest.id;
        pt.flash = 1;
        dest.flash = 1;
        spawnBurst(state, p.x + p.w / 2, p.y + p.h / 2, pcol.main, 14, 120, 0.45, 0);
        spawnFloatingText(state, dest.x, dest.y - 26, 'ПОРТАЛ', pcol.light, 0.6);
        state.events.push({ type: 'portal' });
        break;
      }
    }

    // Check timed crystal spikes
    if (!p.dead) {
      for (const ts of state.timedSpikes) {
        if (ts.phase !== 'active' || ts.extend < 0.55) continue;
        const hitbox = { x: ts.x + 5, y: ts.y + ts.h - 22, w: ts.w - 10, h: 20 };
        if (rectsOverlap(p, hitbox)) {
          killPlayer(state, p, 'spike', `${ELEMENT_META[el].name} пронзён импульсными шипами!`);
          state.events.push({ type: 'spikeKill' });
          break;
        }
      }
    }

    // Check energy bumpers (pinball radial bounce!)
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    if (!p.dead) {
      for (const bp of state.bumpers) {
        if (bp.cooldown > 0) continue;
        const dx = pcx - bp.x;
        const dy = pcy - bp.y;
        const dist = Math.hypot(dx, dy);
        const minDist = bp.r + Math.max(p.w, p.h) * 0.44;
        if (dist < minDist) {
          const nx = dist > 0.1 ? dx / dist : 0;
          const ny = dist > 0.1 ? dy / dist : -1;
          bp.cooldown = 0.16;
          bp.anim = 1;
          p.vx = nx * 460 * bp.power;
          p.vy = ny > 0.35 ? ny * 360 * bp.power : Math.min(-360 * bp.power, ny * 540 * bp.power);
          p.onGround = false;
          p.ridingPlatform = null;
          p.springAirTimer = 0.52;
          p.jumpsLeft = meta.maxJumps;
          p.scaleX = 1.24;
          p.scaleY = 0.78;
          const bcol = BUMPER_COLORS[bp.color] || BUMPER_COLORS.emerald;
          spawnBurst(state, bp.x + nx * bp.r, bp.y + ny * bp.r, bcol.light, 12, 130, 0.35, 0.15);
          spawnRingParticle(state, bp.x, bp.y, bcol.main, 0, 0, bp.r + 22, 0.28);
          state.events.push({ type: 'bumper' });
          break;
        }
      }
    }

    // Collect temple keys (permanently unlock matching group!)
    for (const ky of state.keys) {
      if (ky.collected) continue;
      if (ky.element && ky.element !== el) continue;
      if (Math.hypot(pcx - ky.x, pcy - ky.y) < 26) {
        ky.collected = true;
        spawnBurst(state, ky.x, ky.y, '#ffe878', 16, 130, 0.55, -0.1);
        spawnRingParticle(state, ky.x, ky.y, '#ffd24d', 0, 0, 38, 0.35);
        spawnFloatingText(state, ky.x, ky.y - 12, 'КЛЮЧ!', '#ffe878', 0.9);
        state.events.push({ type: 'key' });
      }
    }

    // Collect gems
    for (const g of state.gems) {
      if (g.collected || g.element !== el) continue;
      if (Math.hypot(pcx - g.x, pcy - g.y) < 22) {
        g.collected = true;
        state.gemsCollected += 1;
        spawnBurst(state, g.x, g.y, ELEMENT_META[el].gemHighlight, 12, 110, 0.45, -0.1);
        state.events.push({ type: 'gem', element: el });
      }
    }

    // Final anti-embed invariant guard for players (never get stuck inside stone/under textures!)
    if (!p.dead) {
      rescueEntityFromSolids(state, p);
    }
  }

  // 7. Update boxes, rolling boulders & ball socket cradles ("углубления для шаров")
  for (const pl of state.plates) pl.ballSeated = false;

  for (const b of state.boxes) {
    b.portalCooldown = Math.max(0, b.portalCooldown - dt);
    b.springAirTimer = Math.max(0, b.springAirTimer - dt);
    b.pushedTimer = Math.max(0, (b.pushedTimer || 0) - dt);
    b.socketEscapeTimer = Math.max(0, (b.socketEscapeTimer || 0) - dt);
    const prevX = b.x;
    const wasInSocket = Boolean(b.inSocket);
    b.inSocket = false;
    b.socketId = null;

    const onIce = isOnIceFloor(state, b);
    const gravScaleB = getGravityScale(state, b);
    const convPushB = getConveyorPush(state, b);
    const drag = b.springAirTimer > 0 && !b.onGround ? 0.72 : (onIce ? 0.88 : (b.rolling ? 0.62 : 0.08));
    b.vx *= Math.pow(drag, dt);
    if (Math.abs(b.vx) < 2) b.vx = 0;

    // Curved stone ball socket / cradle ("углубление"): smoothly catches, centers, and locks rolling balls on plates!
    if (b.rolling && b.onGround && b.socketEscapeTimer <= 0 && b.pushedTimer <= 0) {
      const bcx = b.x + b.w / 2;
      const bBot = b.y + b.h;
      let bestPlate = null;
      let bestDist = Infinity;
      for (const pl of state.plates) {
        if (!pl.hasSocket) continue;
        if (pl.heavy && !b.heavy) continue;
        const plBot = pl.y + pl.h;
        if (Math.abs(bBot - plBot) > 14) continue;
        const plCx = pl.x + pl.w / 2;
        const dist = Math.abs(bcx - plCx);
        const captureRad = pl.w / 2 + 16;
        if (dist <= captureRad && dist < bestDist) {
          bestDist = dist;
          bestPlate = pl;
        }
      }
      if (bestPlate) {
        const plCx = bestPlate.x + bestPlate.w / 2;
        const offset = bcx - plCx;
        // Brake fast rolling balls entering the bowl so they catch reliably instead of flying past
        if (Math.abs(b.vx) < 340) {
          b.vx *= Math.pow(0.06, dt);
          b.vx += -offset * 22 * dt;
          if (Math.abs(offset) < 4.5 && Math.abs(b.vx) < 42) {
            b.x = plCx - b.w / 2;
            b.vx = 0;
            b.inSocket = true;
            b.socketId = bestPlate.id;
            bestPlate.ballSeated = true;
            if (!wasInSocket) {
              spawnBurst(state, plCx, bestPlate.y + bestPlate.h - 2, '#f0d48a', 8, 70, 0.35, 0.4);
              spawnRingParticle(state, plCx, bestPlate.y + bestPlate.h - 4, '#ffe28a', 0, 0, 26, 0.28);
              state.events.push({ type: 'socket', heavy: b.heavy });
            }
          }
        }
      }
    }

    b.vy = clamp(b.vy + GRAVITY * gravScaleB * dt, -900, MAX_FALL);
    resolveEntityX(state, b, (b.vx + convPushB) * dt, true, null);
    resolveEntityY(state, b, b.vy * dt, true);
    if (b.rolling) {
      b.angle += (b.x - prevX) / Math.max(8, b.w * 0.5);
      // Smoothly animate dip into the stone recess (visual only — collision stays flush on floor!)
      const targetDip = b.inSocket ? 5.5 : 0;
      b.socketDip = (b.socketDip || 0) + (targetDip - (b.socketDip || 0)) * Math.min(1, dt * 15);
    }

    // Carry players standing on top of a rolling ball/moving box horizontally
    const bDx = b.x - prevX;
    if (Math.abs(bDx) > 0.01) {
      for (const el of state.elements) {
        const p = state.players[el];
        if (p && !p.dead && p.ridingPlatform === b) {
          resolveEntityX(state, p, bDx, false, el, b);
        }
      }
    }

    // Springs bounce boxes & boulders too!
    for (const sp of state.springs) {
      if (rectsOverlap(b, { x: sp.x - 2, y: sp.y - 6, w: sp.w + 4, h: sp.h + 6 }) && sp.cooldown <= 0) {
        sp.cooldown = 0.22;
        sp.anim = 1;
        if (sp.dir === 'up') b.vy = -660 * sp.power;
        else if (sp.dir === 'left') { b.vx = -420 * sp.power; b.vy = -490 * sp.power; b.springAirTimer = 0.7; }
        else { b.vx = 420 * sp.power; b.vy = -490 * sp.power; b.springAirTimer = 0.7; }
        b.onGround = false;
        b.ridingPlatform = null;
        b.inSocket = false;
        b.socketId = null;
        b.socketEscapeTimer = 0.45;
        spawnBurst(state, sp.x + sp.w / 2, sp.y, '#ffe070', 8, 95, 0.3, 0.4);
        state.events.push({ type: 'spring' });
        break;
      }
    }

    // Energy bumpers bounce boxes & rolling boulders!
    for (const bp of state.bumpers) {
      if (bp.cooldown > 0) continue;
      const bcx = b.x + b.w / 2;
      const bcy = b.y + b.h / 2;
      const dx = bcx - bp.x;
      const dy = bcy - bp.y;
      const dist = Math.hypot(dx, dy);
      const minDist = bp.r + b.w * 0.5;
      if (dist < minDist) {
        const nx = dist > 0.1 ? dx / dist : 0;
        const ny = dist > 0.1 ? dy / dist : -1;
        bp.cooldown = 0.18;
        bp.anim = 1;
        b.vx = nx * 430 * bp.power;
        b.vy = ny > 0.35 ? ny * 320 * bp.power : Math.min(-300 * bp.power, ny * 470 * bp.power);
        b.onGround = false;
        b.ridingPlatform = null;
        b.springAirTimer = 0.55;
        b.inSocket = false;
        b.socketId = null;
        b.socketEscapeTimer = 0.45;
        const bcol = BUMPER_COLORS[bp.color] || BUMPER_COLORS.emerald;
        spawnBurst(state, bp.x + nx * bp.r, bp.y + ny * bp.r, bcol.light, 10, 110, 0.32, 0.2);
        spawnRingParticle(state, bp.x, bp.y, bcol.main, 0, 0, bp.r + 20, 0.26);
        state.events.push({ type: 'bumper' });
        break;
      }
    }

    // Portals teleport boxes & rolling boulders (no infinite ping-pong, safe placement!)
    if (b.lastPortalExitId !== null) {
      const ex = state.portals.find((o) => o.id === b.lastPortalExitId);
      if (!ex || !rectsOverlap(b, { x: ex.x - ex.w / 2 - 4, y: ex.y - ex.h / 2 - 4, w: ex.w + 8, h: ex.h + 8 })) {
        b.lastPortalExitId = null;
      }
    }
    if (b.portalCooldown <= 0 && b.lastPortalExitId === null) {
      for (const pt of state.portals) {
        const px = pt.x - pt.w / 2;
        const py = pt.y - pt.h / 2;
        if (!rectsOverlap(b, { x: px, y: py, w: pt.w, h: pt.h })) continue;
        const dest = state.portals.find((o) => o.pair === pt.pair && o.id !== pt.id);
        if (!dest) continue;
        const pcol = PORTAL_COLORS[pt.color] || PORTAL_COLORS.cyan;
        spawnBurst(state, b.x + b.w / 2, b.y + b.h / 2, pcol.light, 10, 90, 0.38, 0);
        placeEntitySafely(state, b, dest.x, (dest.row + 1) * TILE);
        b.ridingPlatform = null;
        b.onGround = false;
        b.inSocket = false;
        b.socketId = null;
        b.portalCooldown = 0.5;
        b.lastPortalExitId = dest.id;
        pt.flash = 1;
        dest.flash = 1;
        spawnBurst(state, b.x + b.w / 2, b.y + b.h / 2, pcol.main, 12, 100, 0.4, 0);
        state.events.push({ type: 'portal' });
        break;
      }
    }

    // Anti-softlock: respawn box/boulder if it falls into ANY hazard pool (A, L, W, M)
    const bc = Math.floor((b.x + b.w / 2) / TILE);
    const br = Math.floor((b.y + b.h - 4) / TILE);
    const cellCh = br >= 0 && br < state.rows && bc >= 0 && bc < state.cols ? state.grid[br][bc] : '.';
    if (cellCh === 'A' || cellCh === 'L' || cellCh === 'W' || cellCh === 'M') {
      const fx = cellCh === 'A' ? '#99ff55' : cellCh === 'L' ? '#ff7733' : cellCh === 'W' ? '#55ccff' : '#9c7853';
      spawnBurst(state, b.x + b.w / 2, b.y + b.h / 2, fx, 10, 90, 0.35, 0.2);
      b.x = b.spawnX;
      b.y = b.spawnY;
      b.vx = 0;
      b.vy = 0;
      b.angle = 0;
      b.ridingPlatform = null;
      b.springAirTimer = 0;
      b.portalCooldown = 0;
      b.lastPortalExitId = null;
      b.inSocket = false;
      b.socketId = null;
      b.socketDip = 0;
      b.socketEscapeTimer = 0;
      b.pushedTimer = 0;
      spawnBurst(state, b.x + b.w / 2, b.y + b.h / 2, '#f0c66c', 10, 90, 0.4, 0.2);
    }

    // Final anti-embed invariant guard for boxes/boulders
    rescueEntityFromSolids(state, b);

    // Rolling boulder plows through and stuns enemies it smashes into (with cooldown so no stun-spam!)
    if (b.rolling && (Math.abs(b.vx) > 45 || Math.abs(b.vy) > 90)) {
      for (const en of state.enemies) {
        if (!en.alive || en.boulderHitCooldown > 0 || !rectsOverlap(b, en)) continue;
        en.boulderHitCooldown = 0.85;
        stunEnemy(state, en, 'boulder', STUN_DURATION.boulder, Math.sign(b.vx || 1) * 200);
        b.vx *= 0.85;
      }
    }
  }

  // 7b. Update enemies & projectiles
  for (const en of state.enemies) {
    if (!en.alive) continue;
    en.animTime += dt;
    en.hitFlash = Math.max(0, en.hitFlash - dt);
    en.hitInvuln = Math.max(0, en.hitInvuln - dt);
    en.boulderHitCooldown = Math.max(0, en.boulderHitCooldown - dt);

    if (en.stunTimer > 0) {
      en.stunTimer = Math.max(0, en.stunTimer - dt);
      continue;
    }

    if (en.type === 'totem') {
      en.fireTimer -= dt;
      if (en.fireTimer <= 0) {
        en.fireTimer = en.fireRate;
        const speed = 155;
        const vx = en.fireDir === 'left' ? -speed : en.fireDir === 'right' ? speed : 0;
        const vy = en.fireDir === 'up' ? -speed : en.fireDir === 'down' ? speed : 0;
        state.projectiles.push({
          x: en.x + en.w / 2 + Math.sign(vx) * 14,
          y: en.y + en.h / 2 - 4 + Math.sign(vy) * 12,
          vx,
          vy,
          r: 6,
          life: 4.5,
        });
        state.events.push({ type: 'shoot' });
      }
    } else if (en.type === 'bat') {
      if (en.vertical) {
        en.y += (en.vy || en.speed) * dt;
        if (en.y <= en.minY) { en.y = en.minY; en.vy = Math.abs(en.speed); }
        else if (en.y >= en.maxY) { en.y = en.maxY; en.vy = -Math.abs(en.speed); }
      } else {
        en.x += en.vx * dt;
        if (en.x <= en.minX) { en.x = en.minX; en.vx = Math.abs(en.speed); en.facing = 1; }
        else if (en.x >= en.maxX) { en.x = en.maxX; en.vx = -Math.abs(en.speed); en.facing = -1; }
        en.y = en.baseY + Math.sin(en.animTime * 4.2) * 8;
      }
    } else {
      // Ground patrollers: beetle & golem
      en.x += en.vx * dt;
      let flip = false;
      if (en.x <= en.minX) { en.x = en.minX; flip = true; }
      else if (en.x >= en.maxX) { en.x = en.maxX; flip = true; }

      // Turn at walls, elemental barriers, or ledges
      const aheadX = en.vx > 0 ? en.x + en.w + 2 : en.x - 2;
      const aheadCol = Math.floor(aheadX / TILE);
      const midRow = Math.floor((en.y + en.h * 0.5) / TILE);
      const floorRow = Math.floor((en.y + en.h + 4) / TILE);
      if (isTileSolid(state.grid, aheadCol, midRow)) flip = true;
      else if (floorRow < state.rows && !isTileSolid(state.grid, aheadCol, floorRow)) flip = true;
      if (!flip) {
        const probe = { x: aheadX - 1, y: en.y + 4, w: 2, h: en.h - 8 };
        for (const ib of state.iceBlocks) {
          if (!ib.melted && rectsOverlap(probe, ib)) { flip = true; break; }
        }
        if (!flip) {
          for (const fw of state.fireWalls) {
            if (!fw.extinguished && rectsOverlap(probe, fw)) { flip = true; break; }
          }
        }
      }

      if (flip) {
        en.vx = -en.vx;
        en.facing = en.vx >= 0 ? 1 : -1;
      }
    }

    // Contact check with players (Fire dashing kills the enemy instead!)
    const hitbox = { x: en.x + 3, y: en.y + 3, w: en.w - 6, h: en.h - 4 };
    for (const el of state.elements) {
      const p = state.players[el];
      if (!p || p.dead) continue;
      if (!rectsOverlap(p, hitbox)) continue;
      if (el === 'fire' && p.dashTimer > 0) {
        killEnemy(state, en, 'fire');
        break;
      }
      const meta = ENEMY_TYPES[en.type] || ENEMY_TYPES.beetle;
      killPlayer(state, p, 'enemy', `${ELEMENT_META[el].name} побеждён: ${meta.name}!`);
    }
  }

  // Update enemy projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    pr.life -= dt;
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    const c = Math.floor(pr.x / TILE);
    const r = Math.floor(pr.y / TILE);
    let hitWall = pr.life <= 0 || isTileSolid(state.grid, c, r);
    if (!hitWall) {
      const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      for (const s of getSolidRects(state, null)) {
        if (s.kind !== 'platform' && s.kind !== 'crumble' && rectsOverlap(prBox, s)) {
          hitWall = true;
          break;
        }
      }
      if (!hitWall) {
        for (const el of state.elements) {
          const p = state.players[el];
          if (!p || p.dead) continue;
          if (rectsOverlap(prBox, p)) {
            if (el === 'fire' && p.dashTimer > 0) {
              hitWall = true;
              break;
            }
            killPlayer(state, p, 'projectile', `${ELEMENT_META[el].name} поражён снарядом тотема!`);
            hitWall = true;
            break;
          }
        }
      }
    }
    if (hitWall) {
      spawnBurst(state, pr.x, pr.y, '#ff7847', 6, 75, 0.25, 0.1);
      state.projectiles.splice(i, 1);
    }
  }

  // 7b2. Update boss core & mob wave spawners!
  if (state.boss && state.boss.alive) {
    const b = state.boss;
    b.phase += dt;
    b.hitInvuln = Math.max(0, b.hitInvuln - dt);
    b.hitFlash = Math.max(0, b.hitFlash - dt);
    b.y = b.baseY + Math.sin(b.phase * 2.1) * 10;

    if (b.spawners.length > 0) {
      b.spawnTimer -= dt;
      if (b.spawnTimer <= 0) {
        const aliveCount = state.enemies.filter((e) => e.alive).length;
        if (aliveCount < b.maxAlive) {
          const sp = b.spawners[b.spawnerIdx % b.spawners.length];
          b.spawnerIdx += 1;
          const nextId = state.enemies.length + 1;
          const spawned = makeEnemyRuntime(sp, nextId, state.cols);
          state.enemies.push(spawned);
          spawnBurst(state, spawned.x + spawned.w / 2, spawned.y + spawned.h / 2, '#d888ff', 14, 110, 0.45, 0.1);
          spawnRingParticle(state, spawned.x + spawned.w / 2, spawned.y + spawned.h / 2, '#ffe078', 0, 0, 34, 0.3);
          state.events.push({ type: 'bossSpawn', enemyType: sp.type });
        }
        b.spawnTimer = b.spawnInterval;
      }
    }
  }

  // 7c. Smooth horizontal & vertical camera follow for wide / tall scrolling levels
  const actives = [state.activeP1, state.activeP2]
    .map((el) => state.players[el])
    .filter((pl) => pl && !pl.dead);
  if (state.worldW > WIDTH && actives.length > 0) {
    const avgX = actives.reduce((acc, pl) => acc + pl.x + pl.w / 2, 0) / actives.length;
    const targetCamX = clamp(avgX - WIDTH / 2, 0, state.worldW - WIDTH);
    state.camX += (targetCamX - state.camX) * Math.min(1, dt * 6.5);
  } else {
    state.camX = 0;
  }
  if (state.worldH > HEIGHT && actives.length > 0) {
    const avgY = actives.reduce((acc, pl) => acc + pl.y + pl.h / 2, 0) / actives.length;
    const targetCamY = clamp(avgY - HEIGHT / 2, 0, state.worldH - HEIGHT);
    state.camY += (targetCamY - state.camY) * Math.min(1, dt * 6.5);
  } else {
    state.camY = 0;
  }

  // 8. Check doors & victory
  let allAtDoors = state.elements.length > 0;
  for (const door of state.doors) {
    const p = state.players[door.element];
    const inside = p && !p.dead && rectsOverlap(p, { x: door.x + 6, y: door.y + 8, w: door.w - 12, h: door.h - 8 });
    if (p) p.atDoor = Boolean(inside);
    const target = inside ? 1 : 0;
    door.openProgress += (target - door.openProgress) * Math.min(1, dt * 7);
    if (!inside) allAtDoors = false;
  }

  if (allAtDoors && state.status === 'playing') {
    state.status = 'won';
    state.winTimer = 0;
    state.events.push({ type: 'win' });
    for (const door of state.doors) {
      spawnBurst(
        state,
        door.x + door.w / 2,
        door.y + door.h / 2,
        ELEMENT_META[door.element].light,
        18,
        140,
        0.75,
        -0.15
      );
    }
  }
}

function killPlayer(state, p, pool, customReason = null) {
  if (p.dead) return;
  p.dead = true;
  state.status = 'dead';
  state.deadTimer = 0;
  state.shake = 0.35;
  const elName = ELEMENT_META[p.id].name;
  const reasonMap = {
    lava: `${elName} попал в лаву!`,
    water: `${elName} попал в воду!`,
    mud: `${elName} увяз в трясине!`,
    acid: `${elName} попал в кислоту!`,
    fireWall: `${elName} коснулся пламени!`,
  };
  state.deadReason = customReason || reasonMap[pool] || `${elName} погиб!`;
  spawnBurst(state, p.x + p.w / 2, p.y + p.h / 2, ELEMENT_META[p.id].color, 20, 150, 0.65, 0.35);
  state.events.push({ type: 'dead', element: p.id, pool });
}
