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
  ABILITY_REACH,
} from './constants.js';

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

  const plates = (level.plates || []).map((p, idx) => ({
    id: idx,
    group: p.group || 'amber',
    col: p.col,
    row: p.row,
    x: p.col * TILE + 4,
    y: (p.row + 1) * TILE - 10,
    w: (p.w ?? 1) * TILE - 8,
    h: 10,
    heavy: Boolean(p.heavy), // requires earth or heavy box
    pressed: false,
    pressAnim: 0,
  }));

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

  const boxes = (level.boxes || []).map((b, idx) => ({
    id: idx,
    heavy: Boolean(b.heavy),
    x: b.col * TILE + (TILE - BOX_SIZE) / 2,
    y: (b.row + 1) * TILE - BOX_SIZE,
    w: BOX_SIZE,
    h: BOX_SIZE,
    vx: 0,
    vy: 0,
    onGround: false,
    ridingPlatform: null,
  }));

  const torches = level.torches || [];
  const hints = level.hints || [];

  return {
    level,
    grid,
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

function getSolidRects(state, ignoreEntity = null) {
  const solids = [];
  for (const g of state.gates) {
    if (g.progress < 0.82) {
      solids.push({ x: g.x, y: g.y, w: g.w, h: g.h, kind: 'gate', ref: g });
    }
  }
  for (const eb of state.earthBlocks) {
    solids.push({ x: eb.x, y: eb.y, w: eb.w, h: eb.h, kind: 'earthBlock', ref: eb });
  }
  for (const ic of state.iceBlocks) {
    if (!ic.melted) {
      solids.push({ x: ic.x, y: ic.y, w: ic.w, h: ic.h, kind: 'ice', ref: ic });
    }
  }
  for (const p of state.platforms) {
    solids.push({ x: p.x, y: p.y, w: p.w, h: p.h, kind: 'platform', ref: p });
  }
  for (const b of state.boxes) {
    if (b !== ignoreEntity) {
      solids.push({ x: b.x, y: b.y, w: b.w, h: b.h, kind: 'box', ref: b });
    }
  }
  return solids;
}

function isTileSolid(grid, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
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

function resolveEntityX(state, ent, dx, isBox = false, pusherElement = null) {
  ent.x += dx;
  const minCol = Math.floor(ent.x / TILE);
  const maxCol = Math.floor((ent.x + ent.w - 0.01) / TILE);
  const minRow = Math.floor((ent.y + 1) / TILE);
  const maxRow = Math.floor((ent.y + ent.h - 1) / TILE);

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      if (isTileSolid(state.grid, c, r)) {
        if (dx > 0) ent.x = c * TILE - ent.w;
        else if (dx < 0) ent.x = (c + 1) * TILE;
        ent.vx = 0;
      }
    }
  }

  // Dynamic solids
  for (const s of getSolidRects(state, ent)) {
    if (!rectsOverlap(ent, s)) continue;
    // Allow pushing boxes
    if (!isBox && s.kind === 'box') {
      const box = s.ref;
      const canPush = !box.heavy || pusherElement === 'earth';
      if (canPush) {
        const pushFactor = box.heavy ? 0.65 : 0.72;
        const pushDx = dx * pushFactor;
        const prevBoxX = box.x;
        resolveEntityX(state, box, pushDx, true, null);
        const moved = box.x - prevBoxX;
        if (dx > 0) {
          ent.x = box.x - ent.w;
        } else if (dx < 0) {
          ent.x = box.x + box.w;
        }
        if (Math.abs(moved) > 0.2) {
          box.vx = moved / (1 / 60);
        }
        continue;
      }
    }
    if (dx > 0) ent.x = s.x - ent.w;
    else if (dx < 0) ent.x = s.x + s.w;
    ent.vx = 0;
  }

  ent.x = clamp(ent.x, 0, WIDTH - ent.w);
}

function resolveEntityY(state, ent, dy, isBox = false) {
  const prevBottom = ent.y + ent.h;
  ent.y += dy;
  ent.onGround = false;
  ent.ridingPlatform = null;

  const minCol = Math.floor((ent.x + 1) / TILE);
  const maxCol = Math.floor((ent.x + ent.w - 1) / TILE);
  const minRow = Math.floor(ent.y / TILE);
  const maxRow = Math.floor((ent.y + ent.h - 0.01) / TILE);

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      if (isTileSolid(state.grid, c, r)) {
        if (dy > 0) {
          ent.y = r * TILE - ent.h;
          ent.vy = 0;
          ent.onGround = true;
        } else if (dy < 0) {
          ent.y = (r + 1) * TILE;
          ent.vy = 0;
        }
      }
    }
  }

  for (const s of getSolidRects(state, ent)) {
    if (!rectsOverlap(ent, s)) continue;
    const landTol = s.kind === 'platform' ? 18 : 12;
    if (dy >= 0 && prevBottom <= s.y + landTol) {
      ent.y = s.y - ent.h;
      ent.vy = 0;
      ent.onGround = true;
      if (s.kind === 'platform' || s.kind === 'earthBlock') {
        ent.ridingPlatform = s.ref;
      }
    } else if (dy < 0) {
      // One-way feel only for thin moving platforms from below? No, solid bottom for blocks/gates/ice
      if (s.kind === 'platform') {
        if (ent.y < s.y + s.h && ent.y + ent.h > s.y + s.h && prevBottom > s.y + s.h) {
          // Allow jumping gently through thin moving platforms from underneath so players don't get stuck
          continue;
        }
      }
      ent.y = s.y + s.h;
      ent.vy = 0;
    } else if (!isBox && s.kind === 'earthBlock') {
      // If an earthBlock rises while player is slightly overlapping, gently carry them up!
      if (s.ref.y < ent.y + ent.h && ent.y < s.ref.y + 26) {
        ent.y = s.ref.y - ent.h;
        ent.onGround = true;
        ent.ridingPlatform = s.ref;
      }
    }
  }

  ent.y = clamp(ent.y, 0, HEIGHT - ent.h);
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
  } else if (el === 'earth') {
    state.shake = Math.max(state.shake, 0.22);
    spawnBurst(state, cx, p.y + p.h, '#c98842', 16, 140, 0.45, 0.8);
    spawnRingParticle(state, cx, p.y + p.h - 4, '#f0c66c', 0, 0, 48, 0.32);
    state.events.push({ type: 'ability', element: 'earth' });

    let toggledAny = false;
    for (const eb of state.earthBlocks) {
      if (eb.group) continue; // group-driven blocks controlled by switches
      const rx = clamp(cx, eb.x, eb.x + eb.w);
      const ry = clamp(cy, eb.y, eb.y + eb.h);
      const dist = Math.hypot(rx - cx, ry - cy);
      if (dist <= reach) {
        eb.raised = !eb.raised;
        toggledAny = true;
        spawnBurst(state, eb.x + eb.w / 2, eb.baseY + eb.h, '#b8945e', 14, 110, 0.5, 0.6);
        state.events.push({ type: 'activate', kind: 'earthBlock' });
      }
    }
    if (!toggledAny) {
      // Gentle feedback shake only
    }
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

    // Also push nearby light boxes horizontally!
    for (const b of state.boxes) {
      if (b.heavy) continue;
      const bx = b.x + b.w / 2;
      const by = b.y + b.h / 2;
      const dx = bx - cx;
      const dy = by - cy;
      if (Math.sign(dx || p.facing) === p.facing && Math.abs(dx) <= 135 && Math.abs(dy) <= 50) {
        b.vx = p.facing * 260;
        spawnBurst(state, bx, by, '#e8f4ff', 8, 90, 0.3, 0.1);
      }
    }
  }
}

export function stepGame(state, input, dt) {
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 1.4);

  // Update particles always (so death/win bursts animate cleanly)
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

  // 1. Update platforms prev positions & carry riders
  for (const plat of state.platforms) {
    plat.prevX = plat.x;
    plat.prevY = plat.y;
  }
  for (const eb of state.earthBlocks) {
    eb.prevY = eb.y;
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
  state.groups = groups;

  // 5. Move gates, platforms, earth blocks
  for (const g of state.gates) {
    const raw = Boolean(groups[g.group]);
    g.active = g.invert ? !raw : raw;
    const target = g.active ? 1 : 0;
    const spd = dt * 2.2;
    if (g.progress < target) g.progress = Math.min(target, g.progress + spd);
    else if (g.progress > target) g.progress = Math.max(target, g.progress - spd);
    if (g.dir === 'up') g.y = g.baseY - g.travel * g.progress;
    else if (g.dir === 'down') g.y = g.baseY + g.travel * g.progress;
    else if (g.dir === 'left') g.x = g.baseX - g.travel * g.progress;
    else if (g.dir === 'right') g.x = g.baseX + g.travel * g.progress;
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
    const target = eb.raised ? 1 : 0;
    const spd = dt * 2.1;
    if (eb.progress < target) eb.progress = Math.min(target, eb.progress + spd);
    else if (eb.progress > target) eb.progress = Math.max(target, eb.progress - spd);
    const eased = eb.progress * eb.progress * (3 - 2 * eb.progress);
    eb.y = eb.baseY - eb.risePx * eased;
  }

  // Carry entities riding moving platforms / earth blocks
  for (const el of state.elements) {
    const p = state.players[el];
    if (!p || p.dead || !p.ridingPlatform) continue;
    const rp = p.ridingPlatform;
    const dx = rp.prevX !== undefined ? rp.x - rp.prevX : 0;
    const dy = rp.prevY !== undefined ? rp.y - rp.prevY : 0;
    p.x = clamp(p.x + dx, 0, WIDTH - p.w);
    p.y = clamp(p.y + dy, 0, HEIGHT - p.h);
  }
  for (const b of state.boxes) {
    if (!b.ridingPlatform) continue;
    const rp = b.ridingPlatform;
    const dx = rp.prevX !== undefined ? rp.x - rp.prevX : 0;
    const dy = rp.prevY !== undefined ? rp.y - rp.prevY : 0;
    b.x = clamp(b.x + dx, 0, WIDTH - b.w);
    b.y = clamp(b.y + dy, 0, HEIGHT - b.h);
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
      const accel = p.onGround ? 18 : 11;
      p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
      if (Math.abs(p.vx) < 2 && targetVx === 0) p.vx = 0;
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
          // Keep Air responsive sideways inside updrafts
          if (p.vy < -320) p.vy = -320;
          if (el === 'air') p.jumpsLeft = Math.max(p.jumpsLeft, 1);
        } else if (wz.dir === 'left') {
          windAx -= 620 * wz.power * mult;
        } else if (wz.dir === 'right') {
          windAx += 620 * wz.power * mult;
        }
      }
    }

    // Gravity + Air glide
    p.vx += windAx * dt;
    p.vy += (GRAVITY + windAy) * dt;
    if (el === 'air' && jumpHeld && p.vy > 0 && !p.onGround) {
      p.gliding = true;
      p.vy = Math.min(p.vy, GLIDE_FALL);
    } else {
      p.gliding = false;
    }
    p.vy = clamp(p.vy, -620, MAX_FALL);

    const wasOnGround = p.onGround;
    resolveEntityX(state, p, p.vx * dt, false, el);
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
    if (r >= 0 && r < ROWS) {
      for (let c = minC; c <= maxC; c++) {
        if (c < 0 || c >= COLS) continue;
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

    // Collect gems
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    for (const g of state.gems) {
      if (g.collected || g.element !== el) continue;
      if (Math.hypot(pcx - g.x, pcy - g.y) < 22) {
        g.collected = true;
        state.gemsCollected += 1;
        spawnBurst(state, g.x, g.y, ELEMENT_META[el].gemHighlight, 12, 110, 0.45, -0.1);
        state.events.push({ type: 'gem', element: el });
      }
    }
  }

  // 7. Update boxes physics
  for (const b of state.boxes) {
    b.vx *= Math.pow(0.08, dt);
    if (Math.abs(b.vx) < 2) b.vx = 0;
    b.vy = clamp(b.vy + GRAVITY * dt, -400, MAX_FALL);
    resolveEntityX(state, b, b.vx * dt, true, null);
    resolveEntityY(state, b, b.vy * dt, true);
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

function killPlayer(state, p, pool) {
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
  state.deadReason = reasonMap[pool] || `${elName} погиб!`;
  spawnBurst(state, p.x + p.w / 2, p.y + p.h / 2, ELEMENT_META[p.id].color, 20, 150, 0.65, 0.35);
  state.events.push({ type: 'dead', element: p.id, pool });
}
