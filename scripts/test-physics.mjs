import { DT, TILE, PLAYER_W, PLAYER_H } from '../src/constants.js?v=21';
import { createGameState, stepGame } from '../src/engine.js?v=21';
import { LEVELS } from '../src/levels/index.js?v=21';

let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error(`  [FAIL] ${msg}`);
  } else {
    passed += 1;
  }
}

function overlap(a, b, eps = 0.5) {
  return a.x + eps < b.x + b.w && a.x + a.w - eps > b.x && a.y + eps < b.y + b.h && a.y + a.h - eps > b.y;
}

function isEmbeddedInStone(state, ent, eps = 1.0) {
  const minC = Math.floor((ent.x + eps) / TILE);
  const maxC = Math.floor((ent.x + ent.w - eps) / TILE);
  const minR = Math.floor((ent.y + eps) / TILE);
  const maxR = Math.floor((ent.y + ent.h - eps) / TILE);
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      if (r < 0 || r >= state.rows || c < 0 || c >= state.cols || state.grid[r][c] === '#') {
        return { c, r };
      }
    }
  }
  return null;
}

function makeRoom(extra = {}) {
  const w = 28;
  const h = 16;
  const grid = Array.from({ length: h }, (_, r) =>
    r === 0 || r === h - 1 ? '#'.repeat(w) : '#' + '.'.repeat(w - 2) + '#'
  );
  return {
    id: 999,
    title: 'Test Room',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 2, row: 14, facing: 1 },
      water: { col: 4, row: 14, facing: 1 },
      earth: { col: 6, row: 14, facing: 1 },
      air:   { col: 8, row: 14, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 23, row: 14 },
      { element: 'water', col: 24, row: 14 },
      { element: 'earth', col: 25, row: 14 },
      { element: 'air',   col: 26, row: 14 },
    ],
    grid,
    ...extra,
  };
}

console.log('=== 1. Ball Socket & Physics Scenario Tests ===');

// Scenario 1: Rolling ball settles into matching plate socket
{
  const st = createGameState(makeRoom({
    boxes: [{ col: 10, row: 14, rolling: true, heavy: true }],
    plates: [{ col: 13, row: 14, w: 1, group: 'emerald', heavy: true }],
  }));
  const b = st.boxes[0];
  const pl = st.plates[0];
  assert(pl.hasSocket === true, 'Heavy plate gets socket when heavy rolling ball exists');
  b.vx = 180;
  let gotSocketEvent = false;
  for (let i = 0; i < 180; i++) {
    stepGame(st, { p1: {}, p2: {} }, DT);
    if (st.events.some((e) => e.type === 'socket')) gotSocketEvent = true;
    st.events.length = 0;
  }
  const plCx = pl.x + pl.w / 2;
  const bCx = b.x + b.w / 2;
  assert(b.inSocket === true, `Scenario 1: ball locked in socket (pos=${bCx.toFixed(1)}, plCx=${plCx.toFixed(1)}, vx=${b.vx.toFixed(1)})`);
  assert(Math.abs(bCx - plCx) < 1.5, `Scenario 1: ball centered in socket (err=${Math.abs(bCx - plCx).toFixed(2)})`);
  assert(pl.pressed && pl.ballSeated && st.groups.emerald, 'Scenario 1: plate pressed & group active');
  assert(gotSocketEvent, 'Scenario 1: socket audio/fx event emitted');
  assert(b.socketDip > 4.5, `Scenario 1: ball visually dipped inside recess (dip=${b.socketDip.toFixed(2)})`);
  console.log('  [PASS] S1: Rolling ball catches, centers, dips & locks in socket');
}

// Scenario 2: Fast-rolling ball brakes and catches inside socket
{
  const st = createGameState(makeRoom({
    boxes: [{ col: 9, row: 14, rolling: true, heavy: false }],
    plates: [{ col: 14, row: 14, w: 1, group: 'amber', heavy: false }],
  }));
  const b = st.boxes[0];
  b.vx = 310;
  for (let i = 0; i < 200; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(b.inSocket === true && st.plates[0].pressed, `Scenario 2: fast ball caught by socket (inSocket=${b.inSocket}, x=${b.x.toFixed(1)})`);
  console.log('  [PASS] S2: Fast-rolling ball captured by curved socket brake');
}

// Scenario 3: Player can push a seated ball cleanly OUT of the socket
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 12, row: 14, facing: 1 },
      water: { col: 3,  row: 14, facing: 1 },
      earth: { col: 5,  row: 14, facing: 1 },
      air:   { col: 7,  row: 14, facing: 1 },
    },
    boxes: [{ col: 13, row: 14, rolling: true, heavy: false }],
    plates: [{ col: 13, row: 14, w: 1, group: 'amber', heavy: false }],
  }));
  for (let i = 0; i < 30; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(st.boxes[0].inSocket, 'Scenario 3 pre: ball starts locked in socket');
  for (let i = 0; i < 45; i++) stepGame(st, { p1: { right: true }, p2: {} }, DT);
  assert(!st.boxes[0].inSocket && st.boxes[0].x > st.plates[0].x + st.plates[0].w + 20, `Scenario 3: player pushed ball out of socket (x=${st.boxes[0].x.toFixed(1)})`);
  console.log('  [PASS] S3: Player smoothly pushes seated ball out of socket');
}

// Scenario 4: Earth ability kicks seated heavy ball out of socket
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 2,  row: 14, facing: 1 },
      water: { col: 4,  row: 14, facing: 1 },
      earth: { col: 12, row: 14, facing: 1 },
      air:   { col: 6,  row: 14, facing: 1 },
    },
    boxes: [{ col: 13, row: 14, rolling: true, heavy: true }],
    plates: [{ col: 13, row: 14, w: 1, group: 'emerald', heavy: true }],
  }));
  st.activeP1 = 'earth';
  for (let i = 0; i < 30; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(st.boxes[0].inSocket, 'Scenario 4 pre: heavy ball locked');
  stepGame(st, { p1: { ability: true }, p2: {} }, DT);
  for (let i = 0; i < 20; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(st.boxes[0].x > st.plates[0].x + st.plates[0].w + 15, `Scenario 4: Earth kicked heavy ball out (x=${st.boxes[0].x.toFixed(1)})`);
  console.log('  [PASS] S4: Earth tremor kicks heavy ball out of socket');
}

// Scenario 5: Air gust blasts seated light ball out of socket
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 2,  row: 14, facing: 1 },
      water: { col: 4,  row: 14, facing: 1 },
      earth: { col: 6,  row: 14, facing: 1 },
      air:   { col: 11, row: 14, facing: 1 },
    },
    boxes: [{ col: 13, row: 14, rolling: true, heavy: false }],
    plates: [{ col: 13, row: 14, w: 1, group: 'amber', heavy: false }],
  }));
  st.activeP2 = 'air';
  for (let i = 0; i < 30; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(st.boxes[0].inSocket, 'Scenario 5 pre: light ball locked');
  stepGame(st, { p1: {}, p2: { ability: true } }, DT);
  for (let i = 0; i < 25; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(st.boxes[0].x > st.plates[0].x + st.plates[0].w + 20, `Scenario 5: Air gust blew light ball out (x=${st.boxes[0].x.toFixed(1)})`);
  console.log('  [PASS] S5: Air gust blasts light ball cleanly out of socket');
}

// Scenario 6: Light ball rolls right across a HEAVY-only plate without getting trapped
{
  const st = createGameState(makeRoom({
    boxes: [{ col: 10, row: 14, rolling: true, heavy: false }],
    plates: [{ col: 13, row: 14, w: 1, group: 'emerald', heavy: true }],
  }));
  st.boxes[0].vx = 200;
  for (let i = 0; i < 120; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(!st.boxes[0].inSocket && !st.plates[0].pressed && st.boxes[0].x > 14 * TILE, `Scenario 6: light ball passed heavy plate (x=${st.boxes[0].x.toFixed(1)})`);
  console.log('  [PASS] S6: Light ball ignores heavy-only plate socket');
}

// Scenario 7: Rolling ball hitting player pinned against left border wall NEVER embeds player!
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 20, row: 14, facing: 1 },
      water: { col: 1,  row: 14, facing: 1 },
      earth: { col: 18, row: 14, facing: 1 },
      air:   { col: 16, row: 14, facing: 1 },
    },
    boxes: [{ col: 2, row: 14, rolling: true, heavy: false }],
  }));
  st.activeP2 = 'water';
  st.players.water.x = TILE; // flush against left border wall!
  st.boxes[0].x = TILE + 12; // overlapping water while water tries to push right
  let embedded = false;
  for (let i = 0; i < 60; i++) {
    stepGame(st, { p1: {}, p2: { right: true } }, DT);
    if (isEmbeddedInStone(st, st.players.water) || isEmbeddedInStone(st, st.boxes[0])) {
      embedded = true;
      break;
    }
  }
  assert(!embedded, 'Scenario 7: player pinned against wall pushing ball stayed completely outside stone!');
  console.log('  [PASS] S7: Player pinned against wall NEVER pushed under textures by ball');
}

// Scenario 8: Two rolling balls collide cleanly (billiards transfer, zero wall/ball clipping)
{
  const st = createGameState(makeRoom({
    boxes: [
      { col: 8,  row: 14, rolling: true, heavy: false },
      { col: 11, row: 14, rolling: true, heavy: false },
    ],
  }));
  st.boxes[0].vx = 320;
  let maxOtherVx = 0;
  let clip = false;
  for (let i = 0; i < 120; i++) {
    stepGame(st, { p1: {}, p2: {} }, DT);
    if (st.boxes[1].vx > maxOtherVx) maxOtherVx = st.boxes[1].vx;
    if (isEmbeddedInStone(st, st.boxes[0]) || isEmbeddedInStone(st, st.boxes[1])) clip = true;
  }
  assert(maxOtherVx > 150, `Scenario 8: momentum transferred to second ball (maxVx=${maxOtherVx.toFixed(1)})`);
  assert(!clip, 'Scenario 8: no stone clipping in ball-to-ball collision');
  console.log('  [PASS] S8: Ball-to-ball billiards collision works cleanly');
}

// Scenario 9: Rising earthBlock under gliding player NEVER teleports into wall
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 2,  row: 14, facing: 1 },
      water: { col: 4,  row: 14, facing: 1 },
      earth: { col: 20, row: 14, facing: 1 },
      air:   { col: 25, row: 12, facing: -1 },
    },
    earthBlocks: [{ col: 25, row: 14, w: 2, h: 1, rise: 4 }],
  }));
  st.activeP2 = 'air';
  st.earthBlocks[0].raised = true;
  let clip = false;
  for (let i = 0; i < 90; i++) {
    stepGame(st, { p1: {}, p2: { left: true } }, DT);
    if (isEmbeddedInStone(st, st.players.air)) clip = true;
  }
  assert(!clip, 'Scenario 9: rising earthBlock under gliding Air NEVER clipped into right wall!');
  console.log('  [PASS] S9: Rising earthBlock under gliding player stays clip-free');
}

// Scenario 10: Rising earthBlock toward low ceiling stops safely without crushing player
{
  const room = makeRoom({
    spawns: {
      fire:  { col: 2,  row: 14, facing: 1 },
      water: { col: 4,  row: 14, facing: 1 },
      earth: { col: 10, row: 13, facing: 1 },
      air:   { col: 6,  row: 14, facing: 1 },
    },
    earthBlocks: [{ col: 10, row: 14, w: 2, h: 1, rise: 5 }],
  });
  room.grid[11] = '#########' + '####' + '.'.repeat(14) + '#';
  const st = createGameState(room);
  st.earthBlocks[0].raised = true;
  let clip = false;
  for (let i = 0; i < 120; i++) {
    stepGame(st, { p1: {}, p2: {} }, DT);
    if (isEmbeddedInStone(st, st.players.earth) || overlap(st.players.earth, st.earthBlocks[0], 1.5)) clip = true;
  }
  assert(!clip, 'Scenario 10: rising earthBlock paused safely below ceiling without crushing player');
  console.log('  [PASS] S10: Rising earthBlock stops safely at low ceiling');
}

// Scenario 11: Closing downward gate onto player standing on solid floor NEVER shoves under floor!
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 10, row: 14, facing: 1 },
      water: { col: 4,  row: 14, facing: 1 },
      earth: { col: 6,  row: 14, facing: 1 },
      air:   { col: 8,  row: 14, facing: 1 },
    },
    levers: [{ col: 20, row: 14, group: 'amber', on: true }],
    gates: [{ col: 10, row: 11, w: 1, h: 3, dir: 'down', travel: 3, group: 'amber' }],
  }));
  // Open gate first, then close it onto Fire standing on floor!
  st.gates[0].progress = 1;
  st.gates[0].y = st.gates[0].baseY + st.gates[0].travel;
  st.levers[0].on = false;
  st.gates[0].y = st.gates[0].baseY;
  st.gates[0].progress = 0;
  let clip = false;
  for (let i = 0; i < 120; i++) {
    stepGame(st, { p1: {}, p2: {} }, DT);
    if (isEmbeddedInStone(st, st.players.fire)) clip = true;
  }
  assert(!clip, 'Scenario 11: closing downward gate never shoved Fire under floor!');
  console.log('  [PASS] S11: Closing gate never shoves player under floor');
}

// Scenario 12: Portal near ceiling & wall teleports player AND ball safely without embedding
{
  const room = makeRoom({
    portals: [
      { col: 3,  row: 14, pair: 'a', color: 'cyan' },
      { col: 26, row: 14, pair: 'a', color: 'cyan' },
    ],
    boxes: [{ col: 3, row: 14, rolling: true, heavy: false }],
  });
  room.grid[13] = room.grid[13].slice(0, 26) + '##'; // low ceiling directly above destination!
  const st = createGameState(room);
  st.players.fire.x = 3 * TILE + 8;
  st.players.fire.ridingPlatform = { x: 100, y: 100, prevX: 0, prevY: 0 };
  let clip = false;
  for (let i = 0; i < 60; i++) {
    stepGame(st, { p1: {}, p2: {} }, DT);
    if (isEmbeddedInStone(st, st.players.fire) || isEmbeddedInStone(st, st.boxes[0])) clip = true;
  }
  assert(!clip, 'Scenario 12: portal teleport near ceiling/wall stayed completely clip-free');
  assert(st.players.fire.ridingPlatform === null, 'Scenario 12: portal cleared ridingPlatform');
  console.log('  [PASS] S12: Portal safe placement near ceiling/wall & clears ridingPlatform');
}

// Scenario 13: High-speed spring & bumper launch NEVER tunnel through thin 16px platforms or walls
{
  const st = createGameState(makeRoom({
    spawns: {
      fire:  { col: 10, row: 14, facing: 1 },
      water: { col: 14, row: 14, facing: 1 },
      earth: { col: 6,  row: 14, facing: 1 },
      air:   { col: 8,  row: 14, facing: 1 },
    },
    springs: [{ col: 10, row: 14, dir: 'up', power: 1.38 }],
    platforms: [{ col: 9, row: 10, w: 3, toCol: 9, toRow: 10, speed: 0.1, mode: 'loop' }],
    bumpers: [{ col: 14, row: 12, r: 18, power: 1.4, color: 'gold' }],
  }));
  let clip = false;
  for (let i = 0; i < 150; i++) {
    stepGame(st, { p1: { jump: true }, p2: { right: true } }, DT);
    if (isEmbeddedInStone(st, st.players.fire) || isEmbeddedInStone(st, st.players.water)) clip = true;
  }
  assert(!clip, 'Scenario 13: extreme spring & bumper launches never tunneled into stone');
  console.log('  [PASS] S13: High-speed spring & bumper sub-stepping prevents tunneling');
}

// Scenario 14: Player standing on rolling ball rides horizontally with it
{
  const st = createGameState(makeRoom({
    boxes: [{ col: 10, row: 14, rolling: true, heavy: true }],
  }));
  const b = st.boxes[0];
  const p = st.players.fire;
  p.x = b.x + (b.w - p.w) / 2;
  p.y = b.y - p.h;
  p.onGround = true;
  p.ridingPlatform = b;
  const startPx = p.x;
  b.vx = 180;
  for (let i = 0; i < 30; i++) stepGame(st, { p1: {}, p2: {} }, DT);
  assert(p.x > startPx + 25, `Scenario 14: player rode rolling ball horizontally (dx=${(p.x - startPx).toFixed(1)})`);
  assert(!isEmbeddedInStone(st, p) && !isEmbeddedInStone(st, b), 'Scenario 14: no clipping while riding ball');
  console.log('  [PASS] S14: Player stands & rides horizontally on rolling ball');
}

console.log('\n=== 2. All 60 Levels Static Ball/Socket & Geometry Checks ===');
let socketCount = 0;
let ballLevelCount = 0;
for (const lv of LEVELS) {
  const st = createGameState(lv);
  const rolling = st.boxes.filter((b) => b.rolling);
  if (rolling.length > 0) {
    ballLevelCount += 1;
    const sockets = st.plates.filter((p) => p.hasSocket);
    socketCount += sockets.length;
  }
  for (const el of st.elements) {
    const p = st.players[el];
    assert(!isEmbeddedInStone(st, p, 0.5), `LV${lv.id} spawn ${el} embedded in stone`);
  }
  for (let i = 0; i < st.boxes.length; i++) {
    assert(!isEmbeddedInStone(st, st.boxes[i], 0.5), `LV${lv.id} box${i} embedded in stone`);
  }
}
console.log(`  [PASS] ${ballLevelCount} rolling-ball levels verified with ${socketCount} active ball sockets!`);

console.log('\n=== 3. Heavy Multi-Level Dynamic Physics Fuzz Test (60 levels x 6 seeds x 720 frames) ===');
let totalFrames = 0;
let fuzzBugs = 0;
const seen = new Set();
for (const lv of LEVELS) {
  for (let seed = 1; seed <= 6; seed++) {
    const st = createGameState(lv);
    for (let f = 0; f < 720; f++) {
      if (st.status !== 'playing') break;
      totalFrames += 1;
      const p1 = {
        left: ((f + seed * 37) % 140) < 55,
        right: ((f + seed * 37) % 140) >= 65 && ((f + seed * 37) % 140) < 125,
        jump: ((f + seed * 11) % 35) < 6,
        ability: ((f + seed * 13) % 45) === 10,
        switch: ((f + seed * 29) % 150) === 75,
      };
      const p2 = {
        left: ((f + seed * 53) % 130) >= 60 && ((f + seed * 53) % 130) < 115,
        right: ((f + seed * 53) % 130) < 55,
        jump: ((f + seed * 17) % 33) < 6,
        ability: ((f + seed * 22) % 48) === 12,
        switch: ((f + seed * 40) % 160) === 80,
      };
      stepGame(st, { p1, p2 }, DT);
      for (const el of st.elements) {
        const p = st.players[el];
        if (!p || p.dead) continue;
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
          const msg = `LV${lv.id} s${seed} f${f} NaN for ${el}`;
          if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error('  [FAIL] ' + msg); }
          break;
        }
        const stHit = isEmbeddedInStone(st, p, 1.5);
        if (stHit) {
          const msg = `LV${lv.id} s${seed} ${el} INSIDE STONE (${stHit.c},${stHit.r})`;
          if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error(`  [FAIL] ${msg} f=${f} pos=(${p.x.toFixed(1)},${p.y.toFixed(1)})`); }
        }
        for (const eb of st.earthBlocks) {
          if (overlap(p, eb, 2.0)) {
            const msg = `LV${lv.id} s${seed} ${el} INSIDE earthBlock(${eb.col},${eb.row})`;
            if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error(`  [FAIL] ${msg} f=${f}`); }
          }
        }
        for (const g of st.gates) {
          if (g.progress < 0.82 && overlap(p, g, 2.0)) {
            const msg = `LV${lv.id} s${seed} ${el} INSIDE gate(${g.group})`;
            if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error(`  [FAIL] ${msg} f=${f}`); }
          }
        }
        for (const ic of st.iceBlocks) {
          if (!ic.melted && overlap(p, ic, 2.0)) {
            const msg = `LV${lv.id} s${seed} ${el} INSIDE iceBlock`;
            if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error(`  [FAIL] ${msg} f=${f}`); }
          }
        }
      }
      for (let i = 0; i < st.boxes.length; i++) {
        const b = st.boxes[i];
        if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) {
          const msg = `LV${lv.id} s${seed} f${f} NaN for box${i}`;
          if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error('  [FAIL] ' + msg); }
          continue;
        }
        const stHit = isEmbeddedInStone(st, b, 1.5);
        if (stHit) {
          const msg = `LV${lv.id} s${seed} box${i} INSIDE STONE (${stHit.c},${stHit.r})`;
          if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error(`  [FAIL] ${msg} f=${f} pos=(${b.x.toFixed(1)},${b.y.toFixed(1)})`); }
        }
        for (let j = i + 1; j < st.boxes.length; j++) {
          if (overlap(b, st.boxes[j], 2.5)) {
            const msg = `LV${lv.id} s${seed} box${i} OVERLAPS box${j}`;
            if (!seen.has(msg)) { seen.add(msg); fuzzBugs += 1; console.error(`  [FAIL] ${msg} f=${f}`); }
          }
        }
      }
    }
  }
}
failed += fuzzBugs;
console.log(`  Simulated ${totalFrames.toLocaleString()} frames across ${LEVELS.length} levels — fuzz bugs: ${fuzzBugs}`);
console.log(`\nSummary: ${passed} assertions passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
