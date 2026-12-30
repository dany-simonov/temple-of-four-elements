import { COLS, ROWS, DT, ELEMENT_META, TILE, ABILITY_REACH, ENEMY_TYPES, BUMPER_COLORS, PHASE_COLORS } from '../src/constants.js?v=19';
import { createGameState, stepGame } from '../src/engine.js?v=19';
import { LEVELS } from '../src/levels/index.js?v=19';

const VALID_CHARS = new Set(['#', '.', 'L', 'W', 'M', 'A']);

function cellKey(c, r) {
  return `${c},${r}`;
}

function parseKey(k) {
  const [c, r] = k.split(',').map(Number);
  return { c, r };
}

function buildSolidMap(level, unlocked) {
  const rows = level.grid.length;
  const cols = level.grid[0]?.length || COLS;
  const solid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => level.grid[r][c] === '#')
  );

  // Closed gates block movement
  for (const g of level.gates || []) {
    const open = g.invert ? !unlocked.groups.has(g.group) : unlocked.groups.has(g.group);
    if (!open) {
      for (let dr = 0; dr < (g.h ?? 2); dr++) {
        for (let dc = 0; dc < (g.w ?? 1); dc++) {
          const r = g.row + dr;
          const c = g.col + dc;
          if (r >= 0 && r < rows && c >= 0 && c < cols) solid[r][c] = true;
        }
      }
    }
  }

  // Unmelted ice blocks block movement
  for (const ic of level.iceBlocks || []) {
    const key = `${ic.col},${ic.row}`;
    if (!unlocked.ice.has(key)) {
      for (let dr = 0; dr < (ic.h ?? 1); dr++) {
        for (let dc = 0; dc < (ic.w ?? 1); dc++) {
          const r = ic.row + dr;
          const c = ic.col + dc;
          if (r >= 0 && r < rows && c >= 0 && c < cols) solid[r][c] = true;
        }
      }
    }
  }

  // Earth blocks: ungrouped ones can be toggled between lowered and raised,
  // so track raised positions in solid when active AND allow standing on lowered/raised tops in support!
  for (const eb of level.earthBlocks || []) {
    const key = `${eb.col},${eb.row}`;
    const w = eb.w ?? 2;
    const h = eb.h ?? 2;
    const rise = eb.rise ?? 2;
    const isRaised = eb.group ? unlocked.groups.has(eb.group) : unlocked.earthBlocks.has(key);
    const curRow = isRaised ? eb.row - rise : eb.row;
    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        const r = curRow + dr;
        const c = eb.col + dc;
        if (r >= 0 && r < rows && c >= 0 && c < cols) solid[r][c] = true;
      }
    }
  }

  return solid;
}

function buildPlatformSupport(level, unlocked) {
  const cols = level.grid[0]?.length || COLS;
  // Returns a Set of "c,r" standing cells where a player can stand ON a platform or raised earthBlock
  const support = new Set();
  for (const p of level.platforms || []) {
    const active = !p.group || unlocked.groups.has(p.group);
    const w = p.w ?? 3;
    const r0 = p.row;
    const c0 = p.col;
    const r1 = p.toRow ?? p.row;
    const c1 = p.toCol ?? p.col;
    const steps = active ? Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0), 1) : 0;
    for (let s = 0; s <= steps; s++) {
      const f = steps === 0 ? 0 : s / steps;
      const rc = Math.round(r0 + (r1 - r0) * f);
      const cc = Math.round(c0 + (c1 - c0) * f);
      for (let dc = 0; dc < w; dc++) {
        if (rc - 1 >= 0 && cc + dc >= 0 && cc + dc < cols) {
          support.add(cellKey(cc + dc, rc - 1));
        }
      }
    }
  }
  for (const cp of level.crumblePlatforms || []) {
    const w = cp.w ?? 2;
    const rc = cp.row;
    for (let dc = 0; dc < w; dc++) {
      if (rc - 1 >= 0 && cp.col + dc >= 0 && cp.col + dc < cols) {
        support.add(cellKey(cp.col + dc, rc - 1));
      }
    }
  }
  for (const pb of level.phaseBlocks || []) {
    const w = pb.w ?? 2;
    const rc = pb.row;
    for (let dc = 0; dc < w; dc++) {
      if (rc - 1 >= 0 && pb.col + dc >= 0 && pb.col + dc < cols) {
        support.add(cellKey(pb.col + dc, rc - 1));
      }
    }
  }
  // Toggleable earthBlocks can carry players from lowered row to raised row smoothly
  for (const eb of level.earthBlocks || []) {
    const key = `${eb.col},${eb.row}`;
    const isRaised = eb.group ? unlocked.groups.has(eb.group) : unlocked.earthBlocks.has(key);
    if (!isRaised) continue;
    const w = eb.w ?? 2;
    const rise = eb.rise ?? 2;
    for (let step = 0; step <= rise; step++) {
      const rc = eb.row - step;
      for (let dc = 0; dc < w; dc++) {
        if (rc - 1 >= 0 && eb.col + dc >= 0 && eb.col + dc < cols) {
          support.add(cellKey(eb.col + dc, rc - 1));
        }
      }
    }
  }
  return support;
}

function buildHazardSet(level, unlocked, el) {
  const rows = level.grid.length;
  const cols = level.grid[0]?.length || COLS;
  const safe = ELEMENT_META[el].safePool;
  const lethal = new Set();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = level.grid[r][c];
      const pool = ch === 'L' ? 'lava' : ch === 'W' ? 'water' : ch === 'M' ? 'mud' : ch === 'A' ? 'acid' : null;
      if (pool && pool !== safe) lethal.add(cellKey(c, r));
    }
  }
  if (el !== 'fire') {
    for (const fw of level.fireWalls || []) {
      const key = `${fw.col},${fw.row}`;
      if (!unlocked.fireWalls.has(key)) {
        for (let dr = 0; dr < (fw.h ?? 2); dr++) {
          for (let dc = 0; dc < (fw.w ?? 1); dc++) {
            lethal.add(cellKey(fw.col + dc, fw.row + dr));
          }
        }
      }
    }
  }
  return lethal;
}

function isPassable(solid, lethal, c, r) {
  const rows = solid.length;
  const cols = solid[0]?.length || COLS;
  if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
  if (solid[r][c]) return false;
  if (lethal.has(cellKey(c, r))) return false;
  return true;
}

function isStandingCell(solid, support, c, r, level, el) {
  const rows = solid.length;
  const cols = solid[0]?.length || COLS;
  if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
  if (solid[r][c]) return false;
  if (r + 1 < rows && solid[r + 1][c]) return true;
  if (support.has(cellKey(c, r))) return true;
  // Can walk across surface of own safe pool!
  const safe = ELEMENT_META[el].safePool;
  if (safe !== 'none' && r < ROWS) {
    const ch = level.grid[r][c];
    const pool = ch === 'L' ? 'lava' : ch === 'W' ? 'water' : ch === 'M' ? 'mud' : null;
    if (pool === safe) return true;
  }
  return false;
}

function buildElevators(level, unlocked) {
  // Returns map "c,r" -> array of destination {c, r} that a player can ride to
  const edges = new Map();
  const addEdge = (c1, r1, c2, r2) => {
    const k1 = cellKey(c1, r1);
    const k2 = cellKey(c2, r2);
    if (!edges.has(k1)) edges.set(k1, []);
    edges.get(k1).push({ c: c2, r: r2 });
    if (!edges.has(k2)) edges.set(k2, []);
    edges.get(k2).push({ c: c1, r: r1 });
  };

  for (const p of level.platforms || []) {
    const active = !p.group || unlocked.groups.has(p.group);
    if (!active) continue;
    const w = p.w ?? 3;
    const c0 = p.col, r0 = p.row - 1;
    const c1 = p.toCol ?? p.col, r1 = (p.toRow ?? p.row) - 1;
    if (c0 !== c1 || r0 !== r1) {
      for (let dc = 0; dc < w; dc++) {
        addEdge(c0 + dc, r0, c1 + dc, r1);
      }
    }
  }

  for (const eb of level.earthBlocks || []) {
    const key = `${eb.col},${eb.row}`;
    const isRaised = eb.group ? unlocked.groups.has(eb.group) : unlocked.earthBlocks.has(key);
    if (!isRaised) continue;
    const w = eb.w ?? 2;
    const rise = eb.rise ?? 2;
    for (let dc = 0; dc < w; dc++) {
      addEdge(eb.col + dc, eb.row - 1, eb.col + dc, eb.row - rise - 1);
    }
  }

  return edges;
}

function computeReachable(level, el, unlocked) {
  const rows = level.grid.length;
  const cols = level.grid[0]?.length || COLS;
  const solid = buildSolidMap(level, unlocked);
  const support = buildPlatformSupport(level, unlocked);
  const elevators = buildElevators(level, unlocked);
  const lethal = buildHazardSet(level, unlocked, el);

  // For toggleable (ungrouped) earthBlocks that can be raised AND lowered by Earth,
  // also compute lowered-state reachability so players can step onto lowered tops & ride up!
  const ungroupedRaised = (level.earthBlocks || []).filter(
    (eb) => !eb.group && unlocked.earthBlocks.has(`${eb.col},${eb.row}`)
  );
  if (ungroupedRaised.length > 0) {
    // Allow stepping onto lowered top row cell in BFS so elevator edge carries player upward
    for (const eb of ungroupedRaised) {
      const w = eb.w ?? 2;
      const lr = eb.row - 1;
      for (let dc = 0; dc < w; dc++) {
        const lc = eb.col + dc;
        if (lr >= 0 && lr < rows && lc >= 0 && lc < cols) {
          solid[lr][lc] = false;
        }
      }
    }
  }

  const windSet = new Map();
  const windHoriz = new Map();
  for (const wz of level.windZones || []) {
    for (let dr = 0; dr < (wz.h ?? 5); dr++) {
      for (let dc = 0; dc < (wz.w ?? 2); dc++) {
        const k = cellKey(wz.col + dc, wz.row + dr);
        const power = wz.power ?? 1.0;
        if (wz.dir === 'up' || !wz.dir) windSet.set(k, Math.max(windSet.get(k) || 0, power));
        else windHoriz.set(k, wz.dir);
      }
    }
  }

  const portalLinks = new Map();
  const byPair = new Map();
  for (const pt of level.portals || []) {
    if (!byPair.has(pt.pair)) byPair.set(pt.pair, []);
    byPair.get(pt.pair).push(pt);
  }
  for (const list of byPair.values()) {
    if (list.length !== 2) continue;
    const [a, b] = list;
    const ka = cellKey(a.col, a.row);
    const kb = cellKey(b.col, b.row);
    if (!portalLinks.has(ka)) portalLinks.set(ka, []);
    if (!portalLinks.has(kb)) portalLinks.set(kb, []);
    portalLinks.get(ka).push({ c: b.col, r: b.row });
    portalLinks.get(kb).push({ c: a.col, r: a.row });
  }

  const springMap = new Map();
  for (const sp of level.springs || []) {
    springMap.set(cellKey(sp.col, sp.row), sp);
  }

  const bumperMap = new Map();
  for (const bp of level.bumpers || []) {
    bumperMap.set(cellKey(bp.col, bp.row), bp);
  }

  const gravityMap = new Set();
  for (const gz of level.gravityZones || []) {
    for (let r = gz.row; r < gz.row + (gz.h ?? 5); r++) {
      for (let c = gz.col; c < gz.col + (gz.w ?? 3); c++) {
        gravityMap.add(cellKey(c, r));
      }
    }
  }

  const sp = level.spawns[el];
  if (!sp) return { visited: new Set(), standing: new Set() };

  const isAir = el === 'air';
  const maxJumpH = isAir ? 4 : 2;
  const maxJumpDX = isAir ? 5 : 3;

  const visited = new Set();
  const standing = new Set();
  const q = [];

  const push = (c, r) => {
    const k = cellKey(c, r);
    if (visited.has(k)) return;
    if (!isPassable(solid, lethal, c, r)) return;
    visited.add(k);
    q.push({ c, r });
  };

  push(sp.col, sp.row);

  while (q.length > 0) {
    const { c, r } = q.shift();
    const k = cellKey(c, r);
    const onGround = isStandingCell(solid, support, c, r, level, el);
    if (onGround) standing.add(k);

    // Walk left/right
    if (onGround || windSet.has(k) || windHoriz.has(k)) {
      push(c - 1, r);
      push(c + 1, r);
    }

    // Paired portals teleport between cells
    if (portalLinks.has(k)) {
      for (const dst of portalLinks.get(k)) {
        push(dst.c, dst.r);
      }
    }

    // Energy bumpers launch players outward/upward
    if (bumperMap.has(k)) {
      const bp = bumperMap.get(k);
      const rad = Math.max(2, Math.round(3 * (bp.power ?? 1.0)));
      for (let up = 1; up <= rad; up++) {
        if (r - up < 1) break;
        for (let dc = -rad; dc <= rad; dc++) {
          const tc = c + dc;
          if (isPassable(solid, lethal, tc, r - up)) push(tc, r - up);
        }
      }
    }

    // Springs launch player high or diagonally
    if (springMap.has(k)) {
      const spring = springMap.get(k);
      const power = spring.power ?? 1.0;
      if (spring.dir === 'left' || spring.dir === 'right') {
        const dir = spring.dir === 'left' ? -1 : 1;
        for (let up = 1; up <= Math.round(4 * power); up++) {
          if (!isPassable(solid, lethal, c, r - up)) break;
          push(c, r - up);
          for (let step = 1; step <= Math.round(4 * power); step++) {
            const tc = c + dir * step;
            if (!isPassable(solid, lethal, tc, r - up)) break;
            push(tc, r - up);
          }
        }
      } else {
        const maxUp = Math.max(3, Math.round(5 * power));
        for (let up = 1; up <= maxUp; up++) {
          if (!isPassable(solid, lethal, c, r - up)) break;
          push(c, r - up);
          push(c - 1, r - up);
          push(c + 1, r - up);
          if (isAir) {
            push(c - 2, r - up);
            push(c + 2, r - up);
          }
        }
      }
    }

    // Ride moving platforms & rising earthBlocks between lowered/raised tops
    // (even if the raised body now occupies the lowered top cell, a player can step on when lowered & ride up!)
    if (elevators.has(k)) {
      for (const dst of elevators.get(k)) {
        const dk = cellKey(dst.c, dst.r);
        if (!visited.has(dk)) {
          visited.add(dk);
          q.push(dst);
        }
      }
    }

    // Fall downward
    if (!solid[r + 1]?.[c] && r + 1 < rows) {
      push(c, r + 1);
      // Slight air control while falling
      if (isPassable(solid, lethal, c - 1, r + 1)) push(c - 1, r + 1);
      if (isPassable(solid, lethal, c + 1, r + 1)) push(c + 1, r + 1);
      if (isAir) {
        // Air can glide far horizontally while falling
        for (let dc = -2; dc <= 2; dc++) {
          if (dc !== 0 && isPassable(solid, lethal, c + dc, r)) push(c + dc, r + 1);
        }
      }
    }

    // Horizontal wind push
    if (windHoriz.has(k)) {
      const dir = windHoriz.get(k) === 'left' ? -1 : 1;
      for (let step = 1; step <= 4; step++) {
        if (!isPassable(solid, lethal, c + dir * step, r)) break;
        push(c + dir * step, r);
      }
    }

    // Upward wind lift (matching exact engine.js net upward acceleration: 1750 * power * mult > GRAVITY 1350)
    if (windSet.has(k)) {
      const power = windSet.get(k);
      const mult = el === 'air' ? 1.55 : el === 'earth' ? 0.5 : 0.95;
      const canRise = 1750 * power * mult > 1350;
      if (canRise) {
        for (let up = 1; up <= 3; up++) {
          if (!isPassable(solid, lethal, c, r - up)) break;
          push(c, r - up);
          push(c - 1, r - up);
          push(c + 1, r - up);
        }
      }
    }

    // Jumping from standing cell (generous arc envelope matching engine physics!)
    if (onGround) {
      const jumpBonus = gravityMap.has(k) ? 3 : 0;
      const effJumpH = maxJumpH + jumpBonus;
      for (let up = 1; up <= effJumpH; up++) {
        if (!isPassable(solid, lethal, c, r - up)) break;
        push(c, r - up);
        for (let dx = -maxJumpDX; dx <= maxJumpDX; dx++) {
          if (dx === 0) continue;
          const dist = Math.abs(dx);
          // Check clear-ish arc (allow jumping over pits/low steps)
          if (up === effJumpH && dist > (isAir ? 3 : 2)) continue;
          const tc = c + dx;
          const tr = r - up;
          if (!isPassable(solid, lethal, tc, tr)) continue;
          // Ensure direct ceiling above wasn't blocked sideways
          const midC = c + Math.sign(dx);
          if (!isPassable(solid, lethal, midC, tr) && !isPassable(solid, lethal, midC, r - up + 1)) continue;
          push(tc, tr);
        }
      }
      // Same-height gap jump across pools/pits
      for (let dx = -maxJumpDX; dx <= maxJumpDX; dx++) {
        if (Math.abs(dx) < 2) continue;
        const tc = c + dx;
        if (!isPassable(solid, lethal, tc, r)) continue;
        // Must have headroom above start & landing
        if (!isPassable(solid, lethal, c, r - 1) || !isPassable(solid, lethal, tc, r - 1)) continue;
        const step = Math.sign(dx);
        let clear = true;
        for (let x = c + step; x !== tc; x += step) {
          if (solid[r - 1][x] || (solid[r][x] && solid[r - 1][x])) {
            clear = false;
            break;
          }
        }
        if (clear) push(tc, r);
      }
    }
  }

  return { visited, standing };
}

function nearAnyCell(visited, targetX, targetY, maxDistPx) {
  for (const k of visited) {
    const { c, r } = parseKey(k);
    const px = c * TILE + TILE / 2;
    const py = r * TILE + TILE / 2;
    if (Math.hypot(px - targetX, py - targetY) <= maxDistPx) return true;
  }
  return false;
}

function verifyLevel(level) {
  const errors = [];
  const warnings = [];

  // 1. Grid shape & chars (supports wide cols >= 28 AND tall rows >= 16!)
  if (!Array.isArray(level.grid) || level.grid.length < ROWS) {
    errors.push(`grid must have >= ${ROWS} rows (got ${level.grid?.length})`);
    return { errors, warnings };
  }
  const rows = level.grid.length;
  const cols = level.grid[0]?.length || COLS;
  if (cols < COLS) {
    errors.push(`grid width must be >= ${COLS} (got ${cols})`);
    return { errors, warnings };
  }
  for (let r = 0; r < rows; r++) {
    const row = level.grid[r];
    if (typeof row !== 'string' || row.length !== cols) {
      errors.push(`row ${r} must have length ${cols} (got ${row?.length})`);
      continue;
    }
    for (let c = 0; c < cols; c++) {
      if (!VALID_CHARS.has(row[c])) errors.push(`invalid char '${row[c]}' at (${c},${r})`);
      if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && row[c] !== '#') {
        errors.push(`border not solid at (${c},${r})`);
      }
    }
  }

  // 2. Elements, spawns, doors
  const elements = level.elements || [];
  if (elements.length < 2) errors.push('level needs at least 2 elements');
  for (const el of elements) {
    const sp = level.spawns?.[el];
    if (!sp) {
      errors.push(`missing spawn for ${el}`);
    } else if (level.grid[sp.row]?.[sp.col] !== '.') {
      errors.push(`spawn for ${el} at (${sp.col},${sp.row}) is not empty '.'`);
    }
    const door = (level.doors || []).find((d) => d.element === el);
    if (!door) {
      errors.push(`missing door for ${el}`);
    } else if (level.grid[door.row]?.[door.col] !== '.' || level.grid[door.row - 1]?.[door.col] !== '.') {
      warnings.push(`door for ${el} at (${door.col},${door.row}) tight headroom`);
    }
  }

  // 3. Gems inside empty air
  for (const g of level.gems || []) {
    if (!elements.includes(g.element)) {
      errors.push(`gem for absent element ${g.element} at (${g.col},${g.row})`);
    }
    if (level.grid[g.row]?.[g.col] === '#') {
      errors.push(`gem inside stone at (${g.col},${g.row})`);
    }
  }

  // 4. Group activators exist
  const activators = new Set();
  for (const pl of level.plates || []) activators.add(pl.group);
  for (const lv of level.levers || []) activators.add(lv.group);
  for (const b of level.braziers || []) activators.add(b.group);
  for (const b of level.basins || []) activators.add(b.group);
  for (const ws of level.windSwitches || []) activators.add(ws.group);
  for (const ky of level.keys || []) activators.add(ky.group);
  if (level.boss?.group) activators.add(level.boss.group);

  for (const g of level.gates || []) {
    if (!activators.has(g.group)) errors.push(`gate group '${g.group}' has no activator`);
  }
  for (const p of level.platforms || []) {
    if (p.group && !activators.has(p.group)) errors.push(`platform group '${p.group}' has no activator`);
  }
  for (const eb of level.earthBlocks || []) {
    if (eb.group && !activators.has(eb.group)) errors.push(`earthBlock group '${eb.group}' has no activator`);
  }

  // 5. Required elements present for element-specific mechanisms
  if ((level.braziers || []).length > 0 && !elements.includes('fire')) {
    errors.push('has braziers but no fire');
  }
  if ((level.iceBlocks || []).length > 0 && !elements.includes('fire')) {
    errors.push('has iceBlocks but no fire');
  }
  if ((level.basins || []).length > 0 && !elements.includes('water')) {
    errors.push('has basins but no water');
  }
  if ((level.fireWalls || []).length > 0 && !elements.includes('water')) {
    errors.push('has fireWalls but no water');
  }
  if ((level.windSwitches || []).length > 0 && !elements.includes('air')) {
    errors.push('has windSwitches but no air');
  }
  if ((level.earthBlocks || []).some((e) => !e.group) && !elements.includes('earth')) {
    errors.push('has manual earthBlocks but no earth');
  }
  if ((level.plates || []).some((p) => p.heavy) && !elements.includes('earth')) {
    errors.push('has heavy plate but no earth');
  }

  // 5b. Validate portals, springs, crumblePlatforms, boxes, enemies
  const portalPairs = new Map();
  for (const pt of level.portals || []) {
    if (level.grid[pt.row]?.[pt.col] === '#') {
      errors.push(`portal '${pt.pair}' inside stone at (${pt.col},${pt.row})`);
    }
    portalPairs.set(pt.pair, (portalPairs.get(pt.pair) || 0) + 1);
  }
  for (const [pair, cnt] of portalPairs.entries()) {
    if (cnt !== 2) errors.push(`portal pair '${pair}' must have exactly 2 endpoints (got ${cnt})`);
  }
  for (const sp of level.springs || []) {
    if (level.grid[sp.row]?.[sp.col] === '#') {
      errors.push(`spring inside stone at (${sp.col},${sp.row})`);
    }
    if (sp.dir && !['up', 'left', 'right'].includes(sp.dir)) {
      errors.push(`invalid spring dir '${sp.dir}' at (${sp.col},${sp.row})`);
    }
  }
  for (const cp of level.crumblePlatforms || []) {
    const w = cp.w ?? 2;
    if (cp.row < 1 || cp.row >= rows - 1 || cp.col < 1 || cp.col + w > cols - 1) {
      errors.push(`crumblePlatform out of bounds at (${cp.col},${cp.row}) w=${w}`);
    }
  }
  for (const b of level.boxes || []) {
    if (level.grid[b.row]?.[b.col] === '#') {
      errors.push(`box inside stone at (${b.col},${b.row})`);
    }
  }
  for (const en of level.enemies || []) {
    if (!ENEMY_TYPES[en.type]) {
      errors.push(`invalid enemy type '${en.type}' at (${en.col},${en.row})`);
    }
    if (level.grid[en.row]?.[en.col] === '#') {
      errors.push(`enemy '${en.type}' inside stone at (${en.col},${en.row})`);
    }
    if (en.type !== 'bat' && level.grid[en.row + 1]?.[en.col] !== '#') {
      warnings.push(`enemy '${en.type}' at (${en.col},${en.row}) not grounded on stone`);
    }
    if (en.fireDir && !['left', 'right', 'up', 'down'].includes(en.fireDir)) {
      errors.push(`invalid totem fireDir '${en.fireDir}' at (${en.col},${en.row})`);
    }
  }
  // 5c. Validate timedSpikes, bumpers, iceFloors, phaseBlocks
  for (const ts of level.timedSpikes || []) {
    const w = ts.w ?? 1;
    for (let dc = 0; dc < w; dc++) {
      if (level.grid[ts.row]?.[ts.col + dc] === '#') {
        errors.push(`timedSpike inside stone at (${ts.col + dc},${ts.row})`);
      }
      if (level.grid[ts.row + 1]?.[ts.col + dc] !== '#') {
        warnings.push(`timedSpike at (${ts.col + dc},${ts.row}) not resting on stone`);
      }
    }
  }
  for (const bp of level.bumpers || []) {
    if (level.grid[bp.row]?.[bp.col] === '#') {
      errors.push(`bumper inside stone at (${bp.col},${bp.row})`);
    }
    if (bp.color && !BUMPER_COLORS[bp.color]) {
      errors.push(`invalid bumper color '${bp.color}' at (${bp.col},${bp.row})`);
    }
  }
  for (const icf of level.iceFloors || []) {
    const w = icf.w ?? 3;
    for (let dc = 0; dc < w; dc++) {
      if (level.grid[icf.row]?.[icf.col + dc] === '#') {
        errors.push(`iceFloor inside stone at (${icf.col + dc},${icf.row})`);
      }
      if (level.grid[icf.row + 1]?.[icf.col + dc] !== '#') {
        warnings.push(`iceFloor at (${icf.col + dc},${icf.row}) not resting on stone`);
      }
    }
  }
  for (const pb of level.phaseBlocks || []) {
    const w = pb.w ?? 2;
    const h = pb.h ?? 1;
    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        if (level.grid[pb.row + dr]?.[pb.col + dc] === '#') {
          errors.push(`phaseBlock overlaps stone at (${pb.col + dc},${pb.row + dr})`);
        }
      }
    }
    if (pb.color && !PHASE_COLORS[pb.color]) {
      errors.push(`invalid phaseBlock color '${pb.color}' at (${pb.col},${pb.row})`);
    }
  }
  // 5d. Validate gravityZones, keys, conveyors
  for (const gz of level.gravityZones || []) {
    for (let r = gz.row; r < gz.row + (gz.h ?? 5); r++) {
      for (let c = gz.col; c < gz.col + (gz.w ?? 3); c++) {
        if (level.grid[r]?.[c] === '#') {
          warnings.push(`gravityZone overlaps stone at (${c},${r})`);
        }
      }
    }
  }
  for (const ky of level.keys || []) {
    if (level.grid[ky.row]?.[ky.col] === '#') {
      errors.push(`key '${ky.group}' inside stone at (${ky.col},${ky.row})`);
    }
  }
  for (const cv of level.conveyors || []) {
    const w = cv.w ?? 3;
    for (let dc = 0; dc < w; dc++) {
      if (level.grid[cv.row]?.[cv.col + dc] === '#') {
        errors.push(`conveyor inside stone at (${cv.col + dc},${cv.row})`);
      }
      if (level.grid[cv.row + 1]?.[cv.col + dc] !== '#') {
        warnings.push(`conveyor at (${cv.col + dc},${cv.row}) not resting on stone`);
      }
    }
  }
  // Check visual overlap of floor switches with platform start tiles
  const floorSwitches = [
    ...(level.basins || []).map((x) => ({ kind: 'basin', col: x.col, row: x.row })),
    ...(level.braziers || []).map((x) => ({ kind: 'brazier', col: x.col, row: x.row })),
    ...(level.levers || []).map((x) => ({ kind: 'lever', col: x.col, row: x.row })),
  ];
  for (const p of level.platforms || []) {
    const w = p.w ?? 3;
    for (const sw of floorSwitches) {
      if (sw.row === p.row && sw.col >= p.col && sw.col < p.col + w) {
        warnings.push(`${sw.kind} at (${sw.col},${sw.row}) overlaps platform start`);
      }
    }
  }

  if (level.boss) {
    if (level.grid[level.boss.row]?.[level.boss.col] === '#') {
      errors.push(`boss inside stone at (${level.boss.col},${level.boss.row})`);
    }
    for (const sp of level.boss.spawners || []) {
      if (!ENEMY_TYPES[sp.type]) errors.push(`invalid boss spawner type '${sp.type}'`);
      if (level.grid[sp.row]?.[sp.col] === '#') errors.push(`boss spawner inside stone at (${sp.col},${sp.row})`);
      if (sp.type !== 'bat' && level.grid[sp.row + 1]?.[sp.col] !== '#') {
        warnings.push(`boss spawner '${sp.type}' at (${sp.col},${sp.row}) not grounded`);
      }
    }
  }

  // 6. Idle physics stability check (120 frames, no input)
  try {
    const st = createGameState(level);
    for (let i = 0; i < 120; i++) {
      stepGame(st, { p1: {}, p2: {} }, DT);
      if (st.status === 'dead') {
        errors.push(`idle death at frame ${i}: ${st.deadReason}`);
        break;
      }
    }
    for (const el of elements) {
      const p = st.players[el];
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) errors.push(`NaN coords for ${el}`);
    }
  } catch (e) {
    errors.push(`engine exception: ${e.message}`);
  }

  if (errors.length > 0) return { errors, warnings };

  // 7. Iterative fixed-point reachability solver!
  const unlocked = {
    groups: new Set(),
    earthBlocks: new Set(),
    ice: new Set(),
    fireWalls: new Set(),
  };

  let reachedMap = {};
  for (let iter = 0; iter < 12; iter++) {
    let changed = false;
    reachedMap = {};
    for (const el of elements) {
      reachedMap[el] = computeReachable(level, el, unlocked);
    }

    // Activate switches
    for (const pl of level.plates || []) {
      if (unlocked.groups.has(pl.group)) continue;
      for (const el of elements) {
        if (pl.heavy && el !== 'earth') continue;
        if (reachedMap[el].visited.has(cellKey(pl.col, pl.row))) {
          unlocked.groups.add(pl.group);
          changed = true;
          break;
        }
      }
    }
    for (const lv of level.levers || []) {
      if (unlocked.groups.has(lv.group)) continue;
      for (const el of elements) {
        if (reachedMap[el].visited.has(cellKey(lv.col, lv.row))) {
          unlocked.groups.add(lv.group);
          changed = true;
          break;
        }
      }
    }
    for (const b of level.braziers || []) {
      if (unlocked.groups.has(b.group)) continue;
      if (reachedMap.fire && nearAnyCell(reachedMap.fire.visited, b.col * TILE + TILE / 2, b.row * TILE + TILE / 2, ABILITY_REACH.fire)) {
        unlocked.groups.add(b.group);
        changed = true;
      }
    }
    for (const b of level.basins || []) {
      if (unlocked.groups.has(b.group)) continue;
      if (reachedMap.water && nearAnyCell(reachedMap.water.visited, b.col * TILE + TILE / 2, b.row * TILE + TILE / 2, ABILITY_REACH.water)) {
        unlocked.groups.add(b.group);
        changed = true;
      }
    }
    for (const ws of level.windSwitches || []) {
      if (unlocked.groups.has(ws.group)) continue;
      if (reachedMap.air && nearAnyCell(reachedMap.air.visited, ws.col * TILE + TILE / 2, ws.row * TILE + TILE / 2, ABILITY_REACH.air)) {
        unlocked.groups.add(ws.group);
        changed = true;
      }
    }
    for (const ky of level.keys || []) {
      if (unlocked.groups.has(ky.group)) continue;
      for (const el of elements) {
        if (ky.element && ky.element !== el) continue;
        if (reachedMap[el].visited.has(cellKey(ky.col, ky.row))) {
          unlocked.groups.add(ky.group);
          changed = true;
          break;
        }
      }
    }
    if (level.boss?.group && !unlocked.groups.has(level.boss.group)) {
      unlocked.groups.add(level.boss.group);
      changed = true;
    }
    for (const eb of level.earthBlocks || []) {
      if (eb.group) continue;
      const key = `${eb.col},${eb.row}`;
      if (unlocked.earthBlocks.has(key)) continue;
      const cx = (eb.col + (eb.w ?? 2) / 2) * TILE;
      const cy = (eb.row + (eb.h ?? 2) / 2) * TILE;
      if (reachedMap.earth && nearAnyCell(reachedMap.earth.visited, cx, cy, ABILITY_REACH.earth + ((eb.w ?? 2) * TILE) / 2)) {
        unlocked.earthBlocks.add(key);
        changed = true;
      }
    }
    for (const ic of level.iceBlocks || []) {
      const key = `${ic.col},${ic.row}`;
      if (unlocked.ice.has(key)) continue;
      const cx = (ic.col + (ic.w ?? 1) / 2) * TILE;
      const cy = (ic.row + (ic.h ?? 1) / 2) * TILE;
      if (reachedMap.fire && nearAnyCell(reachedMap.fire.visited, cx, cy, ABILITY_REACH.fire + 24)) {
        unlocked.ice.add(key);
        changed = true;
      }
    }
    for (const fw of level.fireWalls || []) {
      const key = `${fw.col},${fw.row}`;
      if (unlocked.fireWalls.has(key)) continue;
      const cx = (fw.col + (fw.w ?? 1) / 2) * TILE;
      const cy = (fw.row + (fw.h ?? 2) / 2) * TILE;
      if (reachedMap.water && nearAnyCell(reachedMap.water.visited, cx, cy, ABILITY_REACH.water + 24)) {
        unlocked.fireWalls.add(key);
        changed = true;
      }
    }

    if (!changed) break;
  }

  // Final check: every door & gem reachable!
  for (const door of level.doors || []) {
    const r = reachedMap[door.element];
    if (!r || (!r.visited.has(cellKey(door.col, door.row)) && !r.visited.has(cellKey(door.col, door.row - 1)))) {
      errors.push(`door for ${door.element} at (${door.col},${door.row}) is NOT reachable!`);
    }
  }
  for (const g of level.gems || []) {
    const r = reachedMap[g.element];
    if (!r || !r.visited.has(cellKey(g.col, g.row))) {
      warnings.push(`gem for ${g.element} at (${g.col},${g.row}) may be unreachable`);
    }
  }

  return { errors, warnings };
}

let totalErrors = 0;
let totalWarnings = 0;
console.log(`\nChecking ${LEVELS.length} levels...\n`);
for (const lvl of LEVELS) {
  const { errors, warnings } = verifyLevel(lvl);
  totalErrors += errors.length;
  totalWarnings += warnings.length;
  const status = errors.length === 0 ? 'PASS' : 'FAIL';
  const els = (lvl.elements || []).map((e) => e[0].toUpperCase()).join('');
  console.log(`[${status}] #${String(lvl.id).padStart(2, '0')} [${els.padEnd(4)}] ${lvl.title}`);
  for (const e of errors) console.log(`   ERROR: ${e}`);
  for (const w of warnings) console.log(`   WARN:  ${w}`);
}

console.log(`\nSummary: ${LEVELS.length} levels, ${totalErrors} errors, ${totalWarnings} warnings.\n`);
if (totalErrors > 0) process.exit(1);
