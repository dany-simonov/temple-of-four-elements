import {
  TILE,
  COLS,
  ROWS,
  WIDTH,
  HEIGHT,
  ELEMENT_META,
  GROUP_COLORS,
  ENEMY_TYPES,
  PORTAL_COLORS,
  BUMPER_COLORS,
  PHASE_COLORS,
  GRAVITY_ZONE_COLOR,
} from './constants.js?v=21';

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class TempleRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bgCanvas = null;
    this.bgLevelKey = null;
    this.vines = [];
    this.splitActive = false;
    this.splitMode = 'h'; // 'h' (left/right) | 'v' (top/bottom)
    this.splitKey = null;
  }

  prepareLevel(state) {
    const worldW = state.worldW || WIDTH;
    const worldH = state.worldH || HEIGHT;
    const cols = state.cols || COLS;
    const rows = state.rows || ROWS;
    const key = `${state.level.id}:${state.level.title}:${worldW}:${worldH}`;
    if (this.bgLevelKey === key && this.bgCanvas) return;
    this.bgLevelKey = key;

    const off = document.createElement('canvas');
    off.width = worldW;
    off.height = worldH;
    const g = off.getContext('2d');
    const rnd = seededRand(state.level.id * 997 + 41);

    // Warm dark mossy stone temple backdrop
    const bgGrad = g.createLinearGradient(0, 0, 0, worldH);
    const theme = state.level.theme || 'forest';
    if (theme === 'ember') {
      bgGrad.addColorStop(0, '#2a1f1a');
      bgGrad.addColorStop(0.55, '#241a15');
      bgGrad.addColorStop(1, '#1a120f');
    } else if (theme === 'sky') {
      bgGrad.addColorStop(0, '#1e2730');
      bgGrad.addColorStop(0.55, '#1f2529');
      bgGrad.addColorStop(1, '#171c20');
    } else if (theme === 'swamp') {
      bgGrad.addColorStop(0, '#21261a');
      bgGrad.addColorStop(0.55, '#1e2318');
      bgGrad.addColorStop(1, '#151910');
    } else {
      bgGrad.addColorStop(0, '#27251b');
      bgGrad.addColorStop(0.55, '#222017');
      bgGrad.addColorStop(1, '#181710');
    }
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, worldW, worldH);

    // Recessed carved stone bricks in background
    const bw = 64;
    const bh = 32;
    for (let y = 0; y < worldH; y += bh) {
      const offset = (Math.floor(y / bh) % 2) * (bw / 2);
      for (let x = -bw; x < worldW + bw; x += bw) {
        const shade = (rnd() - 0.5) * 14;
        const r = (theme === 'sky' ? 42 : 48) + shade;
        const gr = (theme === 'swamp' ? 48 : theme === 'sky' ? 50 : 44) + shade;
        const b = (theme === 'sky' ? 60 : 34) + shade;
        g.fillStyle = `rgb(${r | 0},${gr | 0},${b | 0})`;
        g.fillRect(x + offset + 2, y + 2, bw - 4, bh - 4);
        // Subtle bevel highlight
        g.fillStyle = 'rgba(255,244,210,0.035)';
        g.fillRect(x + offset + 2, y + 2, bw - 4, 2);
        // Subtle mortar shadow
        g.fillStyle = 'rgba(0,0,0,0.22)';
        g.fillRect(x + offset + 2, y + bh - 4, bw - 4, 2);
      }
    }

    // Subtle temple pilasters (decorative vertical columns)
    for (let cx = 140; cx < worldW; cx += 280) {
      g.fillStyle = 'rgba(0,0,0,0.16)';
      g.fillRect(cx - 22, 0, 44, worldH);
      g.fillStyle = 'rgba(255,235,190,0.03)';
      g.fillRect(cx - 18, 0, 8, worldH);
      g.fillRect(cx + 12, 0, 4, worldH);
      // Carved zig-zag bands
      g.strokeStyle = 'rgba(180,155,105,0.06)';
      g.lineWidth = 2;
      for (let cy = 60; cy < worldH; cy += 120) {
        g.strokeRect(cx - 18, cy, 36, 12);
      }
    }

    // Warm diagonal light shafts from ceiling openings
    g.save();
    for (let sx = 160; sx < worldW - 80; sx += 340) {
      const shaft = g.createLinearGradient(sx, 0, sx + 140, worldH * 0.8);
      shaft.addColorStop(0, theme === 'sky' ? 'rgba(185,220,255,0.075)' : 'rgba(255,228,155,0.065)');
      shaft.addColorStop(1, 'rgba(255,228,155,0)');
      g.fillStyle = shaft;
      g.beginPath();
      g.moveTo(sx, 0);
      g.lineTo(sx + 90, 0);
      g.lineTo(sx + 250, worldH * 0.85);
      g.lineTo(sx + 100, worldH * 0.85);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Generate hanging vines attached to exposed ceilings
    this.vines = [];
    for (let c = 1; c < cols - 1; c++) {
      for (let r = 0; r < rows - 3; r++) {
        if (state.grid[r][c] === '#' && state.grid[r + 1][c] === '.') {
          if (rnd() < (theme === 'swamp' ? 0.34 : 0.2)) {
            this.vines.push({
              x: c * TILE + 8 + rnd() * (TILE - 16),
              y: (r + 1) * TILE,
              len: 26 + rnd() * 58,
              phase: rnd() * Math.PI * 2,
              hue: theme === 'ember' ? '#6e5c35' : '#4a7a3b',
            });
          }
        }
      }
    }

    // Pre-draw static foreground stone masonry tiles
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (state.grid[r][c] !== '#') continue;
        this.drawStoneTile(g, state.grid, c, r, rnd, theme);
      }
    }

    this.bgCanvas = off;
  }

  drawStoneTile(g, grid, c, r, rnd, theme) {
    const rows = grid.length;
    const cols = grid[0]?.length || COLS;
    const x = c * TILE;
    const y = r * TILE;
    const topOpen = r === 0 || grid[r - 1][c] !== '#';
    const botOpen = r === rows - 1 || grid[r + 1][c] !== '#';
    const leftOpen = c === 0 || grid[r][c - 1] !== '#';
    const rightOpen = c === cols - 1 || grid[r][c + 1] !== '#';

    const baseR = theme === 'ember' ? 76 : theme === 'sky' ? 68 : 74;
    const baseG = theme === 'ember' ? 62 : theme === 'sky' ? 74 : 68;
    const baseB = theme === 'ember' ? 50 : theme === 'sky' ? 84 : 52;
    const jitter = Math.floor((rnd() - 0.5) * 10);

    g.fillStyle = `rgb(${baseR + jitter},${baseG + jitter},${baseB + jitter})`;
    g.fillRect(x, y, TILE, TILE);

    // Inner stone slab bevel (hand-carved masonry look)
    g.fillStyle = 'rgba(0,0,0,0.16)';
    g.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    g.fillStyle = `rgb(${baseR + jitter + 10},${baseG + jitter + 9},${baseB + jitter + 6})`;
    g.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);

    // Diagonal texture crack lines
    if (rnd() < 0.45) {
      g.strokeStyle = 'rgba(20,16,10,0.34)';
      g.lineWidth = 1.2;
      g.beginPath();
      const sx = x + 6 + rnd() * 20;
      const sy = y + 6 + rnd() * 14;
      g.moveTo(sx, sy);
      g.lineTo(sx + (rnd() - 0.3) * 14, sy + 6 + rnd() * 12);
      g.lineTo(sx + (rnd() - 0.5) * 18, sy + 16 + rnd() * 10);
      g.stroke();
    }

    // Small decorative carved stone dot / relief
    if (rnd() < 0.25 && !topOpen) {
      g.fillStyle = 'rgba(255,240,200,0.06)';
      g.fillRect(x + 12, y + 12, 16, 16);
      g.strokeStyle = 'rgba(0,0,0,0.2)';
      g.lineWidth = 1;
      g.strokeRect(x + 12, y + 12, 16, 16);
    }

    // Exposed edges with bright top highlight & dark underside
    if (topOpen) {
      g.fillStyle = '#9a8f72';
      g.fillRect(x, y, TILE, 5);
      g.fillStyle = '#bfb495';
      g.fillRect(x, y, TILE, 2);
      // Warm moss tufts (Fireboy & Watergirl Forest Temple vibe!)
      if (theme !== 'ember' && rnd() < 0.65) {
        g.fillStyle = theme === 'sky' ? '#6d917e' : '#587d39';
        const mw = 8 + rnd() * 14;
        const mx = x + rnd() * (TILE - mw);
        g.fillRect(mx, y, mw, 4);
        g.fillStyle = theme === 'sky' ? '#88b099' : '#739e4c';
        g.fillRect(mx + 1, y, mw - 2, 2);
        if (rnd() < 0.4) {
          g.fillRect(mx + 2, y + 4, 4, 4 + rnd() * 4);
        }
      }
    }
    if (botOpen) {
      g.fillStyle = '#241f16';
      g.fillRect(x, y + TILE - 5, TILE, 5);
    }
    if (leftOpen) {
      g.fillStyle = 'rgba(255,240,200,0.16)';
      g.fillRect(x, y, 3, TILE);
    }
    if (rightOpen) {
      g.fillStyle = 'rgba(0,0,0,0.32)';
      g.fillRect(x + TILE - 3, y, 3, TILE);
    }
  }

  drawWorldView(ctx, state, camX, camY, viewW, viewH) {
    ctx.save();
    // Subtle screen shake + smooth 2D camera scroll
    if (state.shake > 0) {
      const mag = state.shake * 7;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    ctx.translate(-camX, -camY);

    // 1. Pre-baked temple background + stone blocks (visible slice)
    const srcW = Math.min(viewW, Math.max(1, this.bgCanvas.width - camX));
    const srcH = Math.min(viewH, Math.max(1, this.bgCanvas.height - camY));
    ctx.drawImage(this.bgCanvas, camX, camY, srcW, srcH, camX, camY, srcW, srcH);

    // 2. Subtle glowing conduits linking mechanisms of the same group
    this.drawConduits(ctx, state);

    // 3. Hanging vines
    this.drawVines(ctx, state.time);

    // 4. Flickering wall torches
    this.drawTorches(ctx, state);

    // 5. In-temple carved Russian hints
    this.drawHints(ctx, state);

    // 6. Doors (behind characters)
    for (const door of state.doors) this.drawDoor(ctx, door, state.time);

    // 7. Wind zones & low-gravity zones
    for (const wz of state.windZones) this.drawWindZone(ctx, wz, state.time);
    for (const gz of state.gravityZones) this.drawGravityZone(ctx, gz, state.time);

    // 8. Elemental Pools
    this.drawPools(ctx, state);

    // 9. Mechanisms (earth blocks, gates, ice, fire walls, platforms, crumble platforms)
    for (const eb of state.earthBlocks) this.drawEarthBlock(ctx, eb);
    for (const g of state.gates) this.drawGate(ctx, g);
    for (const ic of state.iceBlocks) if (!ic.melted) this.drawIceBlock(ctx, ic, state.time);
    for (const fw of state.fireWalls) if (!fw.extinguished) this.drawFireWall(ctx, fw, state.time);
    for (const plat of state.platforms) this.drawPlatform(ctx, plat);
    for (const cp of state.crumblePlatforms) this.drawCrumblePlatform(ctx, cp, state.time);
    for (const pb of state.phaseBlocks) this.drawPhaseBlock(ctx, pb, state.time);
    for (const icf of state.iceFloors) this.drawIceFloor(ctx, icf, state.time);
    for (const cv of state.conveyors) this.drawConveyor(ctx, cv, state.time);

    // 9b. Portals, springs, timed spikes, bumpers
    for (const pt of state.portals) this.drawPortal(ctx, pt, state.time);
    for (const sp of state.springs) this.drawSpring(ctx, sp);
    for (const ts of state.timedSpikes) this.drawTimedSpikes(ctx, ts, state.time);
    for (const bp of state.bumpers) this.drawBumper(ctx, bp, state.time);

    // 10. Switches (plates, levers, braziers, basins, wind switches)
    for (const pl of state.plates) this.drawPlate(ctx, pl);
    for (const lv of state.levers) this.drawLever(ctx, lv);
    for (const b of state.braziers) this.drawBrazier(ctx, b, state.time);
    for (const b of state.basins) this.drawBasin(ctx, b, state.time);
    for (const ws of state.windSwitches) this.drawWindSwitch(ctx, ws);

    // 11. Pushable boxes & rolling boulders + front stone lip of ball sockets ("углубления")
    for (const box of state.boxes) this.drawBox(ctx, box);
    for (const pl of state.plates) if (pl.hasSocket) this.drawBallSocketRim(ctx, pl, state.time);

    // 11b. Boss core, enemies & projectiles
    if (state.boss && state.boss.alive) this.drawBoss(ctx, state.boss, state.time);
    for (const en of state.enemies) if (en.alive) this.drawEnemy(ctx, en, state.time);
    for (const pr of state.projectiles) this.drawProjectile(ctx, pr, state.time);

    // 12. Collectible elemental gems & temple keys
    for (const ky of state.keys) if (!ky.collected) this.drawKey(ctx, ky, state.time);
    for (const gem of state.gems) if (!gem.collected) this.drawGem(ctx, gem, state.time);

    // 13. Characters (draw inactive first so active pops in front)
    const inactive = [];
    const active = [];
    for (const el of state.elements) {
      const p = state.players[el];
      if (!p || p.dead) continue;
      if (state.activeP1 === el || state.activeP2 === el) active.push(p);
      else inactive.push(p);
    }
    for (const p of inactive) this.drawPlayer(ctx, p, false, state);
    for (const p of active) this.drawPlayer(ctx, p, true, state);

    // 14. Particles & floating combat/mechanic texts
    this.drawParticles(ctx, state.particles);
    this.drawFloatingTexts(ctx, state.floatingTexts);
    ctx.restore();
  }

  drawSplitBadge(ctx, x, y, text, color) {
    ctx.save();
    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = 'rgba(18, 14, 10, 0.8)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    this.roundRect(ctx, x, y, w, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 8, y + 11);
    ctx.restore();
  }

  render(state) {
    this.prepareLevel(state);
    const ctx = this.ctx;
    const worldW = state.worldW || WIDTH;
    const worldH = state.worldH || HEIGHT;
    const scrollX = worldW > WIDTH;
    const scrollY = worldH > HEIGHT;

    if (this.splitKey !== state.level.id) {
      this.splitKey = state.level.id;
      this.splitActive = false;
    }

    // Dynamic split-screen with hysteresis when P1 & P2 move far apart on scrolling levels!
    const p1 = state.activeP1 ? state.players[state.activeP1] : null;
    const p2 = state.activeP2 ? state.players[state.activeP2] : null;
    let useSplit = false;
    if ((scrollX || scrollY) && p1 && !p1.dead && p2 && !p2.dead) {
      const dx = Math.abs((p1.x + p1.w / 2) - (p2.x + p2.w / 2));
      const dy = Math.abs((p1.y + p1.h / 2) - (p2.y + p2.h / 2));
      const enterX = scrollX && dx > WIDTH * 0.72;
      const enterY = scrollY && dy > HEIGHT * 0.72;
      const stayX = scrollX && dx > WIDTH * 0.56;
      const stayY = scrollY && dy > HEIGHT * 0.56;
      if (!this.splitActive && (enterX || enterY)) {
        this.splitActive = true;
      } else if (this.splitActive && !stayX && !stayY) {
        this.splitActive = false;
      }
      if (this.splitActive) {
        if (scrollX && !scrollY) this.splitMode = 'h';
        else if (scrollY && !scrollX) this.splitMode = 'v';
        else this.splitMode = dx / WIDTH >= dy / HEIGHT ? 'h' : 'v';
        useSplit = true;
      }
    } else {
      this.splitActive = false;
    }

    if (useSplit) {
      const m1 = ELEMENT_META[p1.id];
      const m2 = ELEMENT_META[p2.id];
      if (this.splitMode === 'h') {
        const hw = WIDTH / 2;
        const p1Left = p1.x + p1.w / 2 <= p2.x + p2.w / 2;
        const leftP = p1Left ? p1 : p2;
        const rightP = p1Left ? p2 : p1;
        const lm = p1Left ? m1 : m2;
        const rm = p1Left ? m2 : m1;

        const lCamX = Math.max(0, Math.min(Math.max(0, worldW - hw), Math.round(leftP.x + leftP.w / 2 - hw / 2)));
        const lCamY = Math.max(0, Math.min(Math.max(0, worldH - HEIGHT), Math.round(leftP.y + leftP.h / 2 - HEIGHT / 2)));
        const rCamX = Math.max(0, Math.min(Math.max(0, worldW - hw), Math.round(rightP.x + rightP.w / 2 - hw / 2)));
        const rCamY = Math.max(0, Math.min(Math.max(0, worldH - HEIGHT), Math.round(rightP.y + rightP.h / 2 - HEIGHT / 2)));

        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, hw, HEIGHT); ctx.clip();
        this.drawWorldView(ctx, state, lCamX, lCamY, hw, HEIGHT);
        ctx.restore();

        ctx.save();
        ctx.beginPath(); ctx.rect(hw, 0, hw, HEIGHT); ctx.clip();
        ctx.translate(hw, 0);
        this.drawWorldView(ctx, state, rCamX, rCamY, hw, HEIGHT);
        ctx.restore();

        // Crisp golden antique divider beam
        ctx.save();
        ctx.fillStyle = '#14100a';
        ctx.fillRect(hw - 3, 0, 6, HEIGHT);
        ctx.fillStyle = '#e7c478';
        ctx.fillRect(hw - 1, 0, 2, HEIGHT);
        ctx.restore();

        const topBadgeY = (state.boss && state.boss.alive) ? 58 : 10;
        this.drawSplitBadge(ctx, 10, topBadgeY, `И${lm.player} · ${lm.name}`, lm.color);
        this.drawSplitBadge(ctx, hw + 10, topBadgeY, `И${rm.player} · ${rm.name}`, rm.color);
      } else {
        const hh = HEIGHT / 2;
        const p1Top = p1.y + p1.h / 2 <= p2.y + p2.h / 2;
        const topP = p1Top ? p1 : p2;
        const botP = p1Top ? p2 : p1;
        const tm = p1Top ? m1 : m2;
        const bm = p1Top ? m2 : m1;

        const tCamX = Math.max(0, Math.min(Math.max(0, worldW - WIDTH), Math.round(topP.x + topP.w / 2 - WIDTH / 2)));
        const tCamY = Math.max(0, Math.min(Math.max(0, worldH - hh), Math.round(topP.y + topP.h / 2 - hh / 2)));
        const bCamX = Math.max(0, Math.min(Math.max(0, worldW - WIDTH), Math.round(botP.x + botP.w / 2 - WIDTH / 2)));
        const bCamY = Math.max(0, Math.min(Math.max(0, worldH - hh), Math.round(botP.y + botP.h / 2 - hh / 2)));

        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, WIDTH, hh); ctx.clip();
        this.drawWorldView(ctx, state, tCamX, tCamY, WIDTH, hh);
        ctx.restore();

        ctx.save();
        ctx.beginPath(); ctx.rect(0, hh, WIDTH, hh); ctx.clip();
        ctx.translate(0, hh);
        this.drawWorldView(ctx, state, bCamX, bCamY, WIDTH, hh);
        ctx.restore();

        // Crisp golden horizontal divider beam
        ctx.save();
        ctx.fillStyle = '#14100a';
        ctx.fillRect(0, hh - 3, WIDTH, 6);
        ctx.fillStyle = '#e7c478';
        ctx.fillRect(0, hh - 1, WIDTH, 2);
        ctx.restore();

        this.drawSplitBadge(ctx, 10, 10, `И${tm.player} · ${tm.name}`, tm.color);
        this.drawSplitBadge(ctx, 10, hh + 10, `И${bm.player} · ${bm.name}`, bm.color);
      }

      if (state.boss && state.boss.alive) {
        this.drawBossBar(ctx, state.boss);
      }
      return;
    }

    // Unified single-screen rendering (normal & when players are close!)
    const camX = Math.max(0, Math.min(Math.max(0, worldW - WIDTH), Math.round(state.camX || 0)));
    const camY = Math.max(0, Math.min(Math.max(0, worldH - HEIGHT), Math.round(state.camY || 0)));
    this.drawWorldView(ctx, state, camX, camY, WIDTH, HEIGHT);

    // 15. Screen-space subtle vignette + off-screen teammate arrows (for scrolling levels)
    const vig = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, HEIGHT * 0.44, WIDTH / 2, HEIGHT / 2, WIDTH * 0.66);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (scrollX || scrollY) {
      this.drawOffscreenIndicators(ctx, state, camX, camY);
    }
    if (state.boss && state.boss.alive) {
      this.drawBossBar(ctx, state.boss);
    }
  }

  drawBoss(ctx, b, t) {
    ctx.save();
    // Draw glowing summoning rune pads on each mob spawner
    for (let i = 0; i < b.spawners.length; i++) {
      const sp = b.spawners[i];
      const sx = sp.col * TILE + TILE / 2;
      const sy = (sp.row + 1) * TILE - 4;
      const isNext = i === (b.spawnerIdx % b.spawners.length);
      const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (isNext ? 9 : 3) + i));
      ctx.fillStyle = isNext ? `rgba(255, 110, 220, ${0.32 * pulse})` : `rgba(175, 90, 255, ${0.18 * pulse})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, isNext ? 22 : 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isNext ? '#ff9de8' : '#b26bff';
      ctx.lineWidth = isNext ? 2.2 : 1.4;
      ctx.stroke();
    }

    ctx.translate(b.x, b.y);
    // Outer majestic energy halo
    const aura = ctx.createRadialGradient(0, 0, b.r * 0.35, 0, 0, b.r * 2.3);
    aura.addColorStop(0, b.hitFlash > 0 ? '#ffffff' : 'rgba(255, 110, 60, 0.72)');
    aura.addColorStop(0.5, 'rgba(170, 50, 220, 0.34)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting elemental armor shards
    for (let i = 0; i < 6; i++) {
      const a = t * 1.4 + (i * Math.PI * 2) / 6;
      const ox = Math.cos(a) * (b.r + 14);
      const oy = Math.sin(a) * (b.r + 10);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(a + Math.PI / 4);
      ctx.fillStyle = i % 2 === 0 ? '#ff6f3c' : '#4cc8ff';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeStyle = '#1f120c';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    }

    // Main faceted obsidian-crown boss crystal
    const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, b.r);
    if (b.hitFlash > 0) {
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#ffcf70');
    } else {
      g.addColorStop(0, '#ffe09e');
      g.addColorStop(0.35, '#ff4d2e');
      g.addColorStop(0.75, '#7a1a52');
      g.addColorStop(1, '#2a0c24');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const rad = i % 2 === 0 ? b.r + 4 : b.r - 4;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Fierce glowing boss eyes
    ctx.fillStyle = '#1c0c14';
    ctx.fillRect(-16, -6, 12, 8);
    ctx.fillRect(4, -6, 12, 8);
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(-12, -4, 6, 4);
    ctx.fillRect(6, -4, 6, 4);
    ctx.restore();
  }

  drawBossBar(ctx, b) {
    const bw = 380;
    const bh = 16;
    const x = (WIDTH - bw) / 2;
    const y = 14;
    const frac = Math.max(0, Math.min(1, b.hp / Math.max(1, b.maxHp)));
    ctx.save();
    ctx.fillStyle = 'rgba(18, 12, 16, 0.86)';
    this.roundRect(ctx, x - 6, y - 6, bw + 12, bh + 28, 9);
    ctx.fill();
    ctx.strokeStyle = '#e7c478';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#ffe5a3';
    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`☠ ${b.name.toUpperCase()}  (${b.hp}/${b.maxHp})`, WIDTH / 2, y + 6);

    const barY = y + 12;
    ctx.fillStyle = '#2d1620';
    this.roundRect(ctx, x, barY, bw, bh - 4, 5);
    ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + bw, 0);
    grad.addColorStop(0, '#ff3b30');
    grad.addColorStop(0.55, '#ff9524');
    grad.addColorStop(1, '#ffd95e');
    ctx.fillStyle = grad;
    if (frac > 0) {
      this.roundRect(ctx, x, barY, bw * frac, bh - 4, 5);
      ctx.fill();
    }
    ctx.restore();
  }

  drawOffscreenIndicators(ctx, state, camX, camY = 0) {
    ctx.save();
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    for (const el of state.elements) {
      const p = state.players[el];
      if (!p || p.dead) continue;
      const sx = p.x + p.w / 2 - camX;
      const sy = p.y + p.h / 2 - camY;
      const offL = sx < 14;
      const offR = sx > WIDTH - 14;
      const offU = sy < 14;
      const offD = sy > HEIGHT - 14;
      if (!offL && !offR && !offU && !offD) continue;
      const meta = ELEMENT_META[el];
      const label = offL ? `◀ ${meta.name}` : offR ? `${meta.name} ▶` : offU ? `▲ ${meta.name}` : `▼ ${meta.name}`;
      const tw = ctx.measureText(label).width + 14;
      const ix = Math.max(10 + tw / 2, Math.min(WIDTH - 10 - tw / 2, sx));
      const iy = Math.max(24, Math.min(HEIGHT - 24, sy));
      ctx.fillStyle = 'rgba(20, 16, 10, 0.85)';
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, ix - tw / 2, iy - 12, tw, 24, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = meta.light;
      ctx.textAlign = 'center';
      ctx.fillText(label, ix, iy);
    }
    ctx.restore();
  }

  drawVines(ctx, t) {
    ctx.save();
    for (const v of this.vines) {
      const sway = Math.sin(t * 1.3 + v.phase) * 5;
      ctx.strokeStyle = v.hue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      ctx.quadraticCurveTo(v.x + sway * 0.5, v.y + v.len * 0.5, v.x + sway, v.y + v.len);
      ctx.stroke();

      // Tiny leaves
      ctx.fillStyle = '#6d9b49';
      for (let i = 1; i <= 3; i++) {
        const f = i / 3.5;
        const lx = v.x + sway * f;
        const ly = v.y + v.len * f;
        ctx.beginPath();
        ctx.ellipse(lx + (i % 2 ? 4 : -4), ly, 4.5, 2.2, i % 2 ? 0.4 : -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawTorches(ctx, state) {
    const t = state.time;
    const list = state.torches;
    for (let i = 0; i < list.length; i++) {
      const tx = list[i].col * TILE + TILE / 2;
      const ty = list[i].row * TILE + TILE / 2;
      const flick = Math.sin(t * 9 + i * 2.1) * 0.08 + Math.sin(t * 15 + i) * 0.04;

      // Soft warm ambient light on wall
      const glow = ctx.createRadialGradient(tx, ty - 6, 4, tx, ty - 6, 76 + flick * 60);
      glow.addColorStop(0, 'rgba(255,190,85,0.24)');
      glow.addColorStop(0.45, 'rgba(255,130,35,0.09)');
      glow.addColorStop(1, 'rgba(255,120,20,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 80, 0, Math.PI * 2);
      ctx.fill();

      // Iron bracket + wooden handle
      ctx.fillStyle = '#3b2b1d';
      ctx.fillRect(tx - 3, ty - 2, 6, 18);
      ctx.fillStyle = '#5c4b3b';
      ctx.fillRect(tx - 7, ty - 4, 14, 5);

      // Flame
      ctx.fillStyle = '#ff6b1c';
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty - 4);
      ctx.quadraticCurveTo(tx + flick * 22, ty - 24, tx + 6, ty - 4);
      ctx.fill();
      ctx.fillStyle = '#ffd966';
      ctx.beginPath();
      ctx.moveTo(tx - 3, ty - 4);
      ctx.quadraticCurveTo(tx - flick * 14, ty - 16, tx + 3, ty - 4);
      ctx.fill();
    }
  }

  drawConduits(ctx, state) {
    // Draw faint carved glowing wall lines connecting switches to gates/platforms
    const sourcesByGroup = {};
    const addSrc = (group, x, y, on) => {
      if (!group) return;
      if (!sourcesByGroup[group]) sourcesByGroup[group] = [];
      sourcesByGroup[group].push({ x, y, on });
    };
    for (const pl of state.plates) addSrc(pl.group, pl.x + pl.w / 2, pl.y + pl.h / 2, pl.pressed);
    for (const lv of state.levers) addSrc(lv.group, lv.x + lv.w / 2, lv.y + lv.h / 2, lv.on);
    for (const b of state.braziers) addSrc(b.group, b.x + b.w / 2, b.y + b.h / 2, b.lit);
    for (const b of state.basins) addSrc(b.group, b.x + b.w / 2, b.y + b.h / 2, b.filled);
    for (const ws of state.windSwitches) addSrc(ws.group, ws.x + ws.w / 2, ws.y + ws.h / 2, ws.on);
    for (const ky of state.keys) addSrc(ky.group, ky.x, ky.y, ky.collected);

    const targets = [];
    for (const g of state.gates) targets.push({ group: g.group, x: g.baseX + g.w / 2, y: g.baseY + g.h / 2 });
    for (const p of state.platforms) if (p.group) targets.push({ group: p.group, x: p.startX + p.w / 2, y: p.startY + p.h / 2 });
    for (const eb of state.earthBlocks) if (eb.group) targets.push({ group: eb.group, x: eb.x + eb.w / 2, y: eb.baseY + eb.h / 2 });

    ctx.save();
    for (const tgt of targets) {
      const srcs = sourcesByGroup[tgt.group];
      if (!srcs) continue;
      const gc = GROUP_COLORS[tgt.group] || GROUP_COLORS.amber;
      const active = Boolean(state.groups[tgt.group]);
      for (const s of srcs) {
        ctx.strokeStyle = active ? gc.light : gc.main;
        ctx.globalAlpha = active ? 0.34 : 0.14;
        ctx.lineWidth = active ? 2.5 : 1.8;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = active ? -state.time * 28 : 0;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        // Clean orthogonal temple carving line
        ctx.lineTo(s.x, tgt.y);
        ctx.lineTo(tgt.x, tgt.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawHints(ctx, state) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const h of state.hints) {
      const hx = h.col * TILE;
      // Lift slightly so carved temple inscriptions float cleanly above characters' heads
      const hy = h.row * TILE;
      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      const wMain = ctx.measureText(h.text).width;
      ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
      const wSub = h.sub ? ctx.measureText(h.sub).width : 0;
      const lineW = Math.max(wMain, wSub) + 20;

      // Clean carved-wall inscription (like Fireboy & Watergirl — NO heavy dark box!)
      const half = lineW / 2;
      const ruleY = h.sub ? hy + 19 : hy + 11;
      const grad = ctx.createLinearGradient(hx - half, 0, hx + half, 0);
      grad.addColorStop(0, 'rgba(231, 196, 120, 0)');
      grad.addColorStop(0.2, 'rgba(231, 196, 120, 0.45)');
      grad.addColorStop(0.5, 'rgba(231, 196, 120, 0.72)');
      grad.addColorStop(0.8, 'rgba(231, 196, 120, 0.45)');
      grad.addColorStop(1, 'rgba(231, 196, 120, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hx - half, ruleY);
      ctx.lineTo(hx + half, ruleY);
      ctx.stroke();

      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 1.5;

      ctx.font = '700 13.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#f5e8c2';
      ctx.fillText(h.text, hx, h.sub ? hy - 6 : hy);
      if (h.sub) {
        ctx.font = '500 11.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#d6c192';
        ctx.fillText(h.sub, hx, hy + 10);
      }
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
    ctx.restore();
  }

  drawDoor(ctx, door, t) {
    const meta = ELEMENT_META[door.element];
    const cx = door.x + door.w / 2;
    const x = door.x;
    const y = door.y;
    const w = door.w;
    const h = door.h;

    ctx.save();
    // Carved stone arch frame
    ctx.fillStyle = '#3a3428';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.lineTo(x - 6, y + 18);
    ctx.quadraticCurveTo(cx, y - 10, x + w + 6, y + 18);
    ctx.lineTo(x + w + 6, y + h);
    ctx.closePath();
    ctx.fill();

    // Inner border colored by element
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h);
    ctx.lineTo(x + 1, y + 20);
    ctx.quadraticCurveTo(cx, y - 2, x + w - 1, y + 20);
    ctx.lineTo(x + w - 1, y + h);
    ctx.stroke();

    // Door interior dark chamber
    ctx.fillStyle = '#14120d';
    ctx.beginPath();
    ctx.moveTo(x + 3, y + h);
    ctx.lineTo(x + 3, y + 22);
    ctx.quadraticCurveTo(cx, y + 2, x + w - 3, y + 22);
    ctx.lineTo(x + w - 3, y + h);
    ctx.closePath();
    ctx.fill();

    // Glowing portal when player is inside
    if (door.openProgress > 0.05) {
      const grad = ctx.createRadialGradient(cx, y + h * 0.55, 4, cx, y + h * 0.55, h * 0.58);
      grad.addColorStop(0, meta.light);
      grad.addColorStop(0.6, meta.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.72 * door.openProgress;
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 8, w - 4, h - 8);
      ctx.globalAlpha = 1;
    }

    // Sliding stone shutter panels
    const panelH = (h - 14) * (1 - door.openProgress * 0.88);
    ctx.fillStyle = '#4b4435';
    ctx.fillRect(x + 3, y + 14, w - 6, panelH);
    ctx.strokeStyle = '#2d281f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 3, y + 14, w - 6, panelH);

    // Emblem at top of arch
    const pulse = 0.85 + Math.sin(t * 3.5) * 0.15;
    ctx.fillStyle = meta.light;
    ctx.globalAlpha = pulse;
    this.drawElementGlyph(ctx, door.element, cx, y + 8, 8);
    ctx.restore();
  }

  drawElementGlyph(ctx, el, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    if (el === 'fire') {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r, 0, 0, r);
      ctx.quadraticCurveTo(-r, 0, 0, -r);
      ctx.fill();
    } else if (el === 'water') {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.bezierCurveTo(r * 0.9, 0, r * 0.8, r, 0, r);
      ctx.bezierCurveTo(-r * 0.8, r, -r * 0.9, 0, 0, -r);
      ctx.fill();
    } else if (el === 'earth') {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.95, r * 0.75);
      ctx.lineTo(-r * 0.95, r * 0.75);
      ctx.closePath();
      ctx.fill();
    } else if (el === 'air') {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, r * 0.6, Math.PI, 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, 3);
      ctx.quadraticCurveTo(0, -1, r * 0.8, 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPools(ctx, state) {
    const t = state.time;
    const rows = state.rows || ROWS;
    const cols = state.cols || COLS;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = state.grid[r][c];
        if (ch !== 'L' && ch !== 'W' && ch !== 'M' && ch !== 'A') continue;
        const x = c * TILE;
        const y = r * TILE;
        const topExposed = r === 0 || state.grid[r - 1][c] !== ch;
        const surfaceY = topExposed ? y + 12 : y;

        let cTop, cBot, cWave;
        if (ch === 'L') {
          cTop = '#ff8a1f';
          cBot = '#a81e06';
          cWave = '#ffe066';
        } else if (ch === 'W') {
          cTop = '#34beff';
          cBot = '#0f5694';
          cWave = '#b8f2ff';
        } else if (ch === 'M') {
          cTop = '#6c4b30';
          cBot = '#382415';
          cWave = '#9c7853';
        } else {
          // Acid
          cTop = '#7df032';
          cBot = '#286e0c';
          cWave = '#d8ff99';
        }

        // Glow above lava/acid/water
        if (topExposed && ch !== 'M') {
          const glow = ctx.createLinearGradient(0, surfaceY - 14, 0, surfaceY + 6);
          glow.addColorStop(0, 'rgba(0,0,0,0)');
          glow.addColorStop(1, ch === 'L' ? 'rgba(255,100,20,0.28)' : ch === 'W' ? 'rgba(50,180,255,0.22)' : 'rgba(120,240,50,0.24)');
          ctx.fillStyle = glow;
          ctx.fillRect(x, surfaceY - 14, TILE, 20);
        }

        const grad = ctx.createLinearGradient(0, surfaceY, 0, y + TILE);
        grad.addColorStop(0, cTop);
        grad.addColorStop(1, cBot);
        ctx.fillStyle = grad;

        if (topExposed) {
          ctx.beginPath();
          ctx.moveTo(x, y + TILE);
          ctx.lineTo(x, surfaceY);
          for (let i = 0; i <= 4; i++) {
            const wx = x + (TILE * i) / 4;
            const wy = surfaceY + Math.sin(t * 4.2 + (c * 1.3 + i * 0.7)) * 2.6;
            ctx.lineTo(wx, wy);
          }
          ctx.lineTo(x + TILE, y + TILE);
          ctx.closePath();
          ctx.fill();

          // Bright rim wave line
          ctx.strokeStyle = cWave;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) {
            const wx = x + (TILE * i) / 4;
            const wy = surfaceY + Math.sin(t * 4.2 + (c * 1.3 + i * 0.7)) * 2.6;
            if (i === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();

          // Stone spikes in mud/earth pit so players recognize Earth's hazard clearly
          if (ch === 'M') {
            ctx.fillStyle = '#8b6f52';
            for (let s = 0; s < 2; s++) {
              const sx = x + 10 + s * 20;
              ctx.beginPath();
              ctx.moveTo(sx - 6, y + TILE - 4);
              ctx.lineTo(sx, surfaceY + 2);
              ctx.lineTo(sx + 6, y + TILE - 4);
              ctx.closePath();
              ctx.fill();
            }
          }

          // Bubbles for acid/lava/water
          const phase = (t * 0.9 + c * 0.37) % 1;
          if (phase < 0.7) {
            ctx.fillStyle = cWave;
            ctx.globalAlpha = 0.75 * (1 - phase);
            const bx = x + 10 + ((c * 17) % 20);
            const by = surfaceY + 14 - phase * 18;
            ctx.beginPath();
            ctx.arc(bx, by, ch === 'A' ? 3.2 : 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        } else {
          ctx.fillRect(x, y, TILE, TILE);
        }
      }
    }
  }

  drawWindZone(ctx, wz, t) {
    ctx.save();
    const grad = wz.dir === 'up'
      ? ctx.createLinearGradient(0, wz.y + wz.h, 0, wz.y)
      : ctx.createLinearGradient(wz.x, 0, wz.x + wz.w, 0);
    grad.addColorStop(0, 'rgba(200, 232, 255, 0.22)');
    grad.addColorStop(0.5, 'rgba(200, 232, 255, 0.09)');
    grad.addColorStop(1, 'rgba(200, 232, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(wz.x, wz.y, wz.w, wz.h);

    // Animated rising wind streaks
    ctx.strokeStyle = 'rgba(230, 245, 255, 0.52)';
    ctx.lineWidth = 2;
    const count = Math.max(3, Math.floor(wz.w / 22));
    for (let i = 0; i < count; i++) {
      const p = (t * 1.45 + i * 0.31) % 1;
      if (wz.dir === 'up') {
        const sx = wz.x + 10 + ((wz.w - 20) * i) / Math.max(1, count - 1) + Math.sin(t * 5 + i) * 4;
        const sy = wz.y + wz.h - p * wz.h;
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.7;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 18);
        ctx.lineTo(sx, sy - 10);
        ctx.stroke();
      } else {
        const dirSign = wz.dir === 'left' ? -1 : 1;
        const sx = wz.dir === 'left' ? wz.x + wz.w - p * wz.w : wz.x + p * wz.w;
        const sy = wz.y + 12 + ((wz.h - 24) * i) / Math.max(1, count - 1);
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.7;
        ctx.beginPath();
        ctx.moveTo(sx - dirSign * 14, sy);
        ctx.lineTo(sx + dirSign * 14, sy);
        ctx.stroke();
      }
    }

    // Grate at base of upward wind zone
    if (wz.dir === 'up') {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#5f6c78';
      ctx.fillRect(wz.x + 2, wz.y + wz.h - 6, wz.w - 4, 6);
      ctx.fillStyle = '#9db2c4';
      for (let gx = wz.x + 6; gx < wz.x + wz.w - 6; gx += 10) {
        ctx.fillRect(gx, wz.y + wz.h - 8, 5, 3);
      }
    }
    ctx.restore();
  }

  drawGate(ctx, g) {
    const gc = GROUP_COLORS[g.group] || GROUP_COLORS.amber;
    ctx.save();
    // Slot recess indicator
    ctx.strokeStyle = gc.dark;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(g.baseX + 2, g.baseY + 2, g.w - 4, g.h - 4);
    ctx.setLineDash([]);

    // Moving carved gate body (gently faded when slid open so doorways read clearly)
    ctx.globalAlpha = 1 - g.progress * 0.55;
    ctx.fillStyle = '#474238';
    ctx.fillRect(g.x + 1, g.y + 1, g.w - 2, g.h - 2);
    ctx.strokeStyle = gc.main;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(g.x + 2, g.y + 2, g.w - 4, g.h - 4);

    // Colored rune bar in the center
    ctx.fillStyle = g.active ? gc.light : gc.main;
    if (g.h >= g.w) {
      ctx.fillRect(g.x + g.w / 2 - 4, g.y + 8, 8, Math.max(8, g.h - 16));
    } else {
      ctx.fillRect(g.x + 8, g.y + g.h / 2 - 4, Math.max(8, g.w - 16), 8);
    }

    // Iron rivets
    ctx.fillStyle = '#262119';
    ctx.beginPath();
    ctx.arc(g.x + 6, g.y + 6, 2.2, 0, Math.PI * 2);
    ctx.arc(g.x + g.w - 6, g.y + 6, 2.2, 0, Math.PI * 2);
    ctx.arc(g.x + 6, g.y + g.h - 6, 2.2, 0, Math.PI * 2);
    ctx.arc(g.x + g.w - 6, g.y + g.h - 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawEarthBlock(ctx, eb) {
    ctx.save();
    // Guide rail beneath raised pillar
    if (eb.progress > 0.02) {
      ctx.fillStyle = 'rgba(42,34,22,0.75)';
      ctx.fillRect(eb.x + 6, eb.y + eb.h - 4, eb.w - 12, eb.baseY - eb.y + 4);
      ctx.fillStyle = '#6c5234';
      ctx.fillRect(eb.x + 10, eb.y + eb.h - 4, eb.w - 20, eb.baseY - eb.y + 4);
    }

    // Carved stone pillar body
    const grad = ctx.createLinearGradient(eb.x, eb.y, eb.x, eb.y + eb.h);
    grad.addColorStop(0, '#a37b4b');
    grad.addColorStop(1, '#634729');
    ctx.fillStyle = grad;
    this.roundRect(ctx, eb.x + 1, eb.y + 1, eb.w - 2, eb.h - 2, 4);
    ctx.fill();

    // Mossy stone cap
    ctx.fillStyle = '#c89b60';
    ctx.fillRect(eb.x + 2, eb.y + 1, eb.w - 4, 6);
    ctx.fillStyle = '#689342';
    ctx.fillRect(eb.x + 6, eb.y + 1, eb.w - 12, 3);

    // Border & glowing earth rune
    const gc = eb.group ? (GROUP_COLORS[eb.group] || GROUP_COLORS.amber) : { main: '#e8b53a', light: '#fff1ad' };
    ctx.strokeStyle = eb.raised ? gc.light : '#3c2a17';
    ctx.lineWidth = 2;
    this.roundRect(ctx, eb.x + 2, eb.y + 2, eb.w - 4, eb.h - 4, 4);
    ctx.stroke();

    ctx.fillStyle = eb.raised ? gc.light : gc.main;
    this.drawElementGlyph(ctx, 'earth', eb.x + eb.w / 2, eb.y + eb.h / 2 + 2, Math.min(11, Math.min(eb.w, eb.h) * 0.28));
    ctx.restore();
  }

  drawIceBlock(ctx, ic, t) {
    ctx.save();
    const grad = ctx.createLinearGradient(ic.x, ic.y, ic.x + ic.w, ic.y + ic.h);
    grad.addColorStop(0, '#d8f6ff');
    grad.addColorStop(0.5, '#7dd0f0');
    grad.addColorStop(1, '#4ca2cc');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = grad;
    this.roundRect(ctx, ic.x + 1, ic.y + 1, ic.w - 2, ic.h - 2, 5);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Diagonal frost shine + small flame hint icon
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ic.x + 6, ic.y + ic.h - 8);
    ctx.lineTo(ic.x + ic.w - 8, ic.y + 6);
    ctx.stroke();

    // Subtle shimmer
    const sh = 0.4 + Math.sin(t * 4) * 0.2;
    ctx.fillStyle = `rgba(255,255,255,${sh})`;
    ctx.fillRect(ic.x + 6, ic.y + 5, 8, 4);
    ctx.restore();
  }

  drawFireWall(ctx, fw, t) {
    ctx.save();
    const cx = fw.x + fw.w / 2;
    for (let y = fw.y + fw.h - 8; y >= fw.y; y -= 14) {
      const flick = Math.sin(t * 14 + y * 0.2) * 5;
      ctx.fillStyle = '#ff541f';
      ctx.beginPath();
      ctx.moveTo(fw.x, y + 12);
      ctx.quadraticCurveTo(cx + flick, y - 16, fw.x + fw.w, y + 12);
      ctx.fill();
      ctx.fillStyle = '#ffd15c';
      ctx.beginPath();
      ctx.moveTo(fw.x + 5, y + 10);
      ctx.quadraticCurveTo(cx - flick * 0.6, y - 6, fw.x + fw.w - 5, y + 10);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPlatform(ctx, p) {
    const gc = p.group ? (GROUP_COLORS[p.group] || GROUP_COLORS.amber) : { main: '#b89a64', light: '#e8d09e', dark: '#5b4728' };
    ctx.save();
    // Dashed track line
    if (p.startX !== p.endX || p.startY !== p.endY) {
      ctx.strokeStyle = 'rgba(220,195,140,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(p.startX + p.w / 2, p.startY + p.h / 2);
      ctx.lineTo(p.endX + p.w / 2, p.endY + p.h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Platform slab
    ctx.fillStyle = '#5c4b36';
    this.roundRect(ctx, p.x, p.y, p.w, p.h, 4);
    ctx.fill();
    ctx.fillStyle = '#8b714e';
    ctx.fillRect(p.x + 2, p.y + 1, p.w - 4, 5);
    ctx.strokeStyle = gc.main;
    ctx.lineWidth = 2;
    this.roundRect(ctx, p.x + 1, p.y + 1, p.w - 2, p.h - 2, 4);
    ctx.stroke();

    // Glowing indicator stripe
    ctx.fillStyle = p.active || p.mode === 'loop' ? gc.light : gc.main;
    ctx.fillRect(p.x + p.w / 2 - 14, p.y + p.h - 5, 28, 3);
    ctx.restore();
  }

  drawPlate(ctx, pl) {
    const gc = GROUP_COLORS[pl.group] || GROUP_COLORS.amber;
    const drop = pl.pressAnim * 5;
    ctx.save();
    if (pl.hasSocket) {
      // Carved stone ball recess / cradle ("углубление для шара") cut into the floor!
      const cx = pl.x + pl.w / 2;
      const by = pl.y + pl.h;
      const bowlW = pl.w + 22;
      const glow = pl.socketGlow || 0;

      // Dark concave recessed trough shadow carved into the masonry slab
      const bg = ctx.createLinearGradient(cx, by - 6, cx, by + 13);
      bg.addColorStop(0, '#120e09');
      bg.addColorStop(0.65, '#1d1710');
      bg.addColorStop(1, '#30271b');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(cx - bowlW / 2, by);
      ctx.quadraticCurveTo(cx, by + 14, cx + bowlW / 2, by);
      ctx.lineTo(cx + bowlW / 2, by - 3);
      ctx.lineTo(cx - bowlW / 2, by - 3);
      ctx.closePath();
      ctx.fill();

      // Subtle glowing inner curve lining matching the group color
      ctx.strokeStyle = glow > 0.15 ? gc.light : gc.main;
      ctx.globalAlpha = 0.45 + glow * 0.55;
      ctx.lineWidth = glow > 0.15 ? 2.6 : 1.7;
      ctx.beginPath();
      ctx.moveTo(cx - bowlW / 2 + 2, by + 1);
      ctx.quadraticCurveTo(cx, by + 12, cx + bowlW / 2 - 2, by + 1);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Subtle circular dashed ball outline silhouette when the socket is empty!
      if (!pl.ballSeated) {
        ctx.strokeStyle = pl.heavy ? 'rgba(240, 198, 108, 0.35)' : 'rgba(220, 210, 185, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, by - 11.5, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Chamfered raised left & right cradle stops (stone bumpers signaling "ball seats here!")
      ctx.fillStyle = '#5e5242';
      ctx.beginPath();
      ctx.moveTo(cx - bowlW / 2 - 5, by + 1);
      ctx.lineTo(cx - bowlW / 2 + 3, by - 6);
      ctx.lineTo(cx - bowlW / 2 + 8, by + 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + bowlW / 2 + 5, by + 1);
      ctx.lineTo(cx + bowlW / 2 - 3, by - 6);
      ctx.lineTo(cx + bowlW / 2 - 8, by + 1);
      ctx.closePath();
      ctx.fill();
    }

    // Base socket
    ctx.fillStyle = '#2d261d';
    ctx.fillRect(pl.x - 3, pl.y + pl.h - 4, pl.w + 6, 4);
    // Top button
    ctx.fillStyle = pl.pressed ? gc.light : gc.main;
    this.roundRect(ctx, pl.x, pl.y + drop, pl.w, pl.h - drop + 1, 3);
    ctx.fill();
    ctx.strokeStyle = gc.dark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (pl.heavy) {
      // Heavy earth plate emblem
      ctx.fillStyle = '#3b240f';
      this.drawElementGlyph(ctx, 'earth', pl.x + pl.w / 2, pl.y + drop + 4, 4.5);
    }
    ctx.restore();
  }

  drawBallSocketRim(ctx, pl, t) {
    // Subtle front stone lip drawn over the bottom edge of a seated ball so it visibly nests inside the depression!
    const gc = GROUP_COLORS[pl.group] || GROUP_COLORS.amber;
    const cx = pl.x + pl.w / 2;
    const by = pl.y + pl.h;
    const bowlW = pl.w + 22;
    const glow = pl.socketGlow || 0;
    ctx.save();
    ctx.fillStyle = '#3b3226';
    ctx.beginPath();
    ctx.moveTo(cx - bowlW / 2 - 4, by + 1);
    ctx.quadraticCurveTo(cx, by + 10, cx + bowlW / 2 + 4, by + 1);
    ctx.lineTo(cx + bowlW / 2 + 6, by + 11);
    ctx.lineTo(cx - bowlW / 2 - 6, by + 11);
    ctx.closePath();
    ctx.fill();

    // Rim highlight catching torchlight
    ctx.strokeStyle = glow > 0.2 ? gc.light : '#8e7d62';
    ctx.lineWidth = glow > 0.2 ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - bowlW / 2 - 2, by + 1.5);
    ctx.quadraticCurveTo(cx, by + 9.5, cx + bowlW / 2 + 2, by + 1.5);
    ctx.stroke();

    // Small glowing rune pips embedded in the cradle rim when ball is locked in!
    if (glow > 0.08) {
      const pulse = 0.72 + 0.28 * Math.sin(t * 5 + pl.id);
      ctx.fillStyle = gc.light;
      ctx.globalAlpha = glow * pulse;
      for (const ox of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.arc(cx + ox, by + (ox === 0 ? 7.5 : 5.5), 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawLever(ctx, lv) {
    const gc = GROUP_COLORS[lv.group] || GROUP_COLORS.amber;
    const cx = lv.x + lv.w / 2;
    const by = lv.y + lv.h;
    const angle = -0.6 + lv.anim * 1.2;

    ctx.save();
    // Stone base
    ctx.fillStyle = '#473e30';
    this.roundRect(ctx, cx - 14, by - 8, 28, 8, 3);
    ctx.fill();
    ctx.strokeStyle = '#241e15';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Handle rod
    ctx.translate(cx, by - 6);
    ctx.rotate(angle);
    ctx.fillStyle = '#8b8170';
    ctx.fillRect(-3, -24, 6, 24);
    // Colored orb knob
    ctx.fillStyle = lv.on ? gc.light : gc.main;
    ctx.beginPath();
    ctx.arc(0, -24, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = gc.dark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  drawBrazier(ctx, b, t) {
    const gc = GROUP_COLORS[b.group] || GROUP_COLORS.coral;
    const cx = b.x + b.w / 2;
    const by = b.y + b.h;
    ctx.save();
    // Bowl pedestal
    ctx.fillStyle = '#3c352c';
    ctx.fillRect(cx - 5, by - 14, 10, 14);
    ctx.fillStyle = '#5c5246';
    ctx.beginPath();
    ctx.moveTo(cx - 15, by - 18);
    ctx.lineTo(cx + 15, by - 18);
    ctx.lineTo(cx + 9, by - 8);
    ctx.lineTo(cx - 9, by - 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = gc.main;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    if (b.lit) {
      const f = Math.sin(t * 11 + b.id) * 3;
      const glow = ctx.createRadialGradient(cx, by - 26, 2, cx, by - 26, 36);
      glow.addColorStop(0, 'rgba(255,190,60,0.45)');
      glow.addColorStop(1, 'rgba(255,100,20,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, by - 26, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff651d';
      ctx.beginPath();
      ctx.moveTo(cx - 10, by - 18);
      ctx.quadraticCurveTo(cx + f, by - 40, cx + 10, by - 18);
      ctx.fill();
      ctx.fillStyle = '#ffe070';
      ctx.beginPath();
      ctx.moveTo(cx - 5, by - 18);
      ctx.quadraticCurveTo(cx - f, by - 31, cx + 5, by - 18);
      ctx.fill();
    } else {
      // Unlit small fire glyph cue
      ctx.fillStyle = 'rgba(255, 130, 60, 0.55)';
      this.drawElementGlyph(ctx, 'fire', cx, by - 26, 6);
    }
    ctx.restore();
  }

  drawBasin(ctx, b, t) {
    const gc = GROUP_COLORS[b.group] || GROUP_COLORS.teal;
    const cx = b.x + b.w / 2;
    const by = b.y + b.h;
    ctx.save();
    ctx.fillStyle = '#474f54';
    ctx.beginPath();
    ctx.moveTo(cx - 17, by - 18);
    ctx.lineTo(cx + 17, by - 18);
    ctx.lineTo(cx + 11, by);
    ctx.lineTo(cx - 11, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = gc.main;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    if (b.fillAnim > 0.05) {
      const h = 11 * b.fillAnim;
      ctx.fillStyle = '#2ec4ff';
      ctx.fillRect(cx - 13, by - 17 + (11 - h), 26, h);
      ctx.fillStyle = '#b6f2ff';
      ctx.fillRect(cx - 13, by - 17 + (11 - h), 26, 2);
      if (b.filled) {
        const y = by - 24 - Math.abs(Math.sin(t * 4)) * 3;
        ctx.fillStyle = '#b6f2ff';
        ctx.beginPath();
        ctx.arc(cx, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(70, 200, 255, 0.6)';
      this.drawElementGlyph(ctx, 'water', cx, by - 26, 6);
    }
    ctx.restore();
  }

  drawWindSwitch(ctx, ws) {
    const gc = GROUP_COLORS[ws.group] || GROUP_COLORS.sky;
    const cx = ws.x + ws.w / 2;
    const cy = ws.y + ws.h / 2;
    ctx.save();
    // Brass ring frame
    ctx.strokeStyle = ws.on ? gc.light : gc.main;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Spinning pinwheel blades
    ctx.translate(cx, cy);
    ctx.rotate(ws.spinAngle);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = ws.on ? '#eaf6ff' : '#8fb3d4';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(8, -10, 0, -14);
      ctx.quadraticCurveTo(-4, -8, 0, 0);
      ctx.fill();
    }
    ctx.fillStyle = gc.dark;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBox(ctx, b) {
    ctx.save();
    if (b.rolling) {
      const dip = b.socketDip || 0;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2 + dip;
      const r = b.w / 2;

      // Ground contact shadow (fades when ball dips into recessed stone socket)
      if (dip < 2.5) {
        ctx.fillStyle = `rgba(0,0,0,${0.32 * (1 - dip / 2.5)})`;
        ctx.beginPath();
        ctx.ellipse(cx, b.y + b.h - 1, r * 0.78, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft golden halo when locked snugly inside a ball cradle
      if (b.inSocket) {
        const lockGlow = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r + 9);
        lockGlow.addColorStop(0, 'rgba(255, 224, 125, 0.35)');
        lockGlow.addColorStop(1, 'rgba(255, 224, 125, 0)');
        ctx.fillStyle = lockGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.translate(cx, cy);
      ctx.rotate(b.angle || 0);

      // Rolling carved boulder
      const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, 2, 0, 0, r);
      if (b.heavy) {
        grad.addColorStop(0, '#968068');
        grad.addColorStop(0.65, '#594b3e');
        grad.addColorStop(1, '#332921');
      } else {
        grad.addColorStop(0, '#c8b498');
        grad.addColorStop(0.7, '#8a7356');
        grad.addColorStop(1, '#4f402e');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = b.inSocket ? '#ffe28a' : (b.heavy ? '#e09f4a' : '#3a2d1f');
      ctx.lineWidth = b.inSocket ? 2.8 : 2.4;
      ctx.stroke();

      // Rotating stone crack & band so spin reads instantly!
      ctx.strokeStyle = b.heavy ? 'rgba(255,212,112,0.72)' : 'rgba(40,30,18,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, 0);
      ctx.lineTo(r * 0.72, 0);
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(0, r * 0.72);
      ctx.stroke();

      if (b.heavy) {
        ctx.fillStyle = '#f0c66c';
        this.drawElementGlyph(ctx, 'earth', 0, 0, 6);
      }
    } else if (b.heavy) {
      // Heavy stone boulder crate (Earth only)
      ctx.fillStyle = '#5a4e42';
      this.roundRect(ctx, b.x, b.y, b.w, b.h, 5);
      ctx.fill();
      ctx.strokeStyle = '#c98842';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#f0c66c';
      this.drawElementGlyph(ctx, 'earth', b.x + b.w / 2, b.y + b.h / 2 + 1, 7);
    } else {
      // Wooden temple crate (anyone can push)
      ctx.fillStyle = '#8b5e34';
      this.roundRect(ctx, b.x, b.y, b.w, b.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#4a2f15';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cross braces
      ctx.strokeStyle = '#c28d54';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(b.x + 5, b.y + 5);
      ctx.lineTo(b.x + b.w - 5, b.y + b.h - 5);
      ctx.moveTo(b.x + b.w - 5, b.y + 5);
      ctx.lineTo(b.x + 5, b.y + b.h - 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCrumblePlatform(ctx, cp, t) {
    ctx.save();
    if (cp.phase === 'gone') {
      const progress = Math.min(1, cp.timer / cp.respawn);
      ctx.strokeStyle = `rgba(215, 190, 145, ${0.18 + progress * 0.38})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      this.roundRect(ctx, cp.x + 1, cp.y + 1, cp.w - 2, cp.h - 2, 3);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    const ox = cp.phase === 'shaking' ? Math.sin(t * 58) * 3 : 0;
    const oy = cp.phase === 'shaking' ? Math.cos(t * 48) * 1.5 : 0;
    ctx.translate(ox, oy);

    ctx.fillStyle = cp.phase === 'shaking' ? '#8c5d42' : '#73604a';
    this.roundRect(ctx, cp.x, cp.y, cp.w, cp.h, 4);
    ctx.fill();
    ctx.fillStyle = '#a89070';
    ctx.fillRect(cp.x + 2, cp.y + 1, cp.w - 4, 4);
    ctx.strokeStyle = cp.phase === 'shaking' ? '#ff9d5c' : '#3a2d20';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Jagged cracks to signal fragility!
    ctx.strokeStyle = '#291f15';
    ctx.lineWidth = 1.6;
    for (let x = cp.x + 16; x < cp.x + cp.w - 10; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, cp.y + 2);
      ctx.lineTo(x - 4, cp.y + 8);
      ctx.lineTo(x + 4, cp.y + cp.h - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPortal(ctx, pt, t) {
    const col = PORTAL_COLORS[pt.color] || PORTAL_COLORS.cyan;
    const cx = pt.x;
    const cy = pt.y - 2;
    ctx.save();

    // Outer ambient glow
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38 + pt.flash * 16);
    glow.addColorStop(0, col.light);
    glow.addColorStop(0.45, col.main);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.42 + pt.flash * 0.42;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 40 + pt.flash * 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.translate(cx, cy);

    // Subtle stone rim halo behind the vortex
    ctx.strokeStyle = col.dark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15.5, 22.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Swirling vortex interior
    const innerGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 21);
    innerGrad.addColorStop(0, col.light);
    innerGrad.addColorStop(0.32, col.main);
    innerGrad.addColorStop(1, col.dark);
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13.5, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright energetic outer ring
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 19.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Spinning inner swirl arcs
    ctx.save();
    ctx.scale(0.66, 1);
    ctx.rotate(t * 4.4 + pt.id);
    ctx.strokeStyle = col.light;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 1.25);
    ctx.stroke();
    ctx.rotate(-Math.PI * 0.7);
    ctx.lineWidth = 1.9;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 1.1);
    ctx.stroke();
    ctx.restore();

    // Ambient orbiting color-matched sparks around portal rim
    for (let i = 0; i < 8; i++) {
      const speed = 1.35 + (i % 3) * 0.35;
      const a = t * speed + i * ((Math.PI * 2) / 8) + pt.id * 1.3;
      const rx = 18 + Math.sin(t * 2.2 + i * 1.7) * 5;
      const ry = 25 + Math.cos(t * 1.9 + i * 1.1) * 5;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 4.5 + i * 2.3));
      const sz = (i % 2 === 0 ? 2.6 : 1.9) * (0.75 + 0.45 * pulse);
      ctx.globalAlpha = (0.35 + 0.55 * pulse) * (1 + pt.flash * 0.3);
      ctx.fillStyle = i % 3 === 0 ? col.light : col.main;
      if (i % 2 === 0) {
        // Tiny diamond sparkle
        ctx.beginPath();
        ctx.moveTo(px, py - sz);
        ctx.lineTo(px + sz * 0.85, py);
        ctx.lineTo(px, py + sz);
        ctx.lineTo(px - sz * 0.85, py);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft drifting particles rising gently out of the portal in matching color
    for (let i = 0; i < 6; i++) {
      const life = ((t * 0.68 + i * 0.167 + pt.id * 0.31) % 1);
      const angle = -Math.PI * 0.5 + Math.sin(i * 4.1 + pt.id) * 1.15;
      const dist = 12 + life * 24;
      const px = Math.cos(angle) * (dist * 0.85) + Math.sin(t * 3 + i * 2) * 3;
      const py = Math.sin(angle) * dist - life * 6;
      ctx.globalAlpha = Math.sin(life * Math.PI) * 0.72;
      ctx.fillStyle = i % 2 === 0 ? col.light : col.main;
      ctx.beginPath();
      ctx.arc(px, py, 2.2 * (1 - life * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 0.8;
    ctx.fillStyle = col.light;
    ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(pt.pair).toUpperCase(), 0, -29);
    ctx.restore();
  }

  drawSpring(ctx, sp) {
    const cx = sp.x + sp.w / 2;
    const by = sp.y + sp.h;
    const lift = sp.anim * 12;
    ctx.save();

    // Base plate
    ctx.fillStyle = '#3b3224';
    this.roundRect(ctx, sp.x, by - 5, sp.w, 5, 2);
    ctx.fill();

    // Spring coil zig-zag
    ctx.strokeStyle = '#d6c294';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 8, by - 5);
    ctx.lineTo(cx + 8, by - 8 - lift * 0.4);
    ctx.lineTo(cx - 8, by - 11 - lift * 0.8);
    ctx.lineTo(cx + 8, by - 13 - lift);
    ctx.stroke();

    // Bounce cap colored by direction
    const capColor = sp.dir === 'up' ? '#58e076' : '#ffd24d';
    ctx.fillStyle = capColor;
    this.roundRect(ctx, sp.x - 1, sp.y - lift, sp.w + 2, 7, 3);
    ctx.fill();
    ctx.strokeStyle = '#1f2b1b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Direction chevron
    ctx.fillStyle = '#1a2116';
    ctx.beginPath();
    if (sp.dir === 'left') {
      ctx.moveTo(cx - 5, sp.y - lift + 3.5);
      ctx.lineTo(cx + 3, sp.y - lift + 1);
      ctx.lineTo(cx + 3, sp.y - lift + 6);
    } else if (sp.dir === 'right') {
      ctx.moveTo(cx + 5, sp.y - lift + 3.5);
      ctx.lineTo(cx - 3, sp.y - lift + 1);
      ctx.lineTo(cx - 3, sp.y - lift + 6);
    } else {
      ctx.moveTo(cx, sp.y - lift + 1);
      ctx.lineTo(cx - 5, sp.y - lift + 6);
      ctx.lineTo(cx + 5, sp.y - lift + 6);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawTimedSpikes(ctx, ts, t) {
    const count = Math.max(2, Math.round(ts.w / 14));
    const step = ts.w / count;
    const by = ts.y + ts.h;
    ctx.save();

    // Recessed obsidian-brass grate base
    ctx.fillStyle = '#29221a';
    ctx.fillRect(ts.x + 1, by - 6, ts.w - 2, 6);
    ctx.fillStyle = ts.phase === 'active' ? '#ff4a5a' : ts.phase === 'warn' ? '#ffae33' : '#63533c';
    ctx.fillRect(ts.x + 2, by - 5, ts.w - 4, 2);

    // Telegraph floor glow during warn & active phases
    if (ts.phase === 'warn' || ts.phase === 'active') {
      const glow = ctx.createLinearGradient(0, by - 26, 0, by);
      if (ts.phase === 'active') {
        glow.addColorStop(0, 'rgba(255, 65, 90, 0)');
        glow.addColorStop(1, 'rgba(255, 50, 80, 0.45)');
      } else {
        const pulse = 0.25 + 0.25 * Math.sin(t * 24);
        glow.addColorStop(0, 'rgba(255, 180, 50, 0)');
        glow.addColorStop(1, `rgba(255, 175, 45, ${pulse})`);
      }
      ctx.fillStyle = glow;
      ctx.fillRect(ts.x, by - 26, ts.w, 26);
    }

    // Crystal spikes rising from grate
    const hMax = 24 * ts.extend;
    if (hMax > 2) {
      const jitter = ts.phase === 'warn' ? Math.sin(t * 48) * 1.1 : 0;
      for (let i = 0; i < count; i++) {
        const sx = ts.x + step * (i + 0.5) + jitter;
        const sh = hMax * (i % 2 === 0 ? 1.0 : 0.8);
        const sg = ctx.createLinearGradient(sx - 5, by - sh, sx + 5, by);
        if (ts.phase === 'active') {
          sg.addColorStop(0, '#ffd4db');
          sg.addColorStop(0.35, '#ff3355');
          sg.addColorStop(1, '#5e0f20');
        } else {
          sg.addColorStop(0, '#fff0b3');
          sg.addColorStop(0.5, '#e89828');
          sg.addColorStop(1, '#5e3608');
        }
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx - step * 0.36, by - 4);
        ctx.lineTo(sx, by - 4 - sh);
        ctx.lineTo(sx + step * 0.36, by - 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ts.phase === 'active' ? '#360912' : '#402606';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Crisp bevel highlight edge
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.moveTo(sx - step * 0.14, by - 5);
        ctx.lineTo(sx, by - 4 - sh);
        ctx.lineTo(sx, by - 5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawBumper(ctx, bp, t) {
    const col = BUMPER_COLORS[bp.color] || BUMPER_COLORS.emerald;
    const scale = 1 + bp.anim * 0.32;
    ctx.save();
    ctx.translate(bp.x, bp.y);

    // Subtle energy field glow
    const glow = ctx.createRadialGradient(0, 0, bp.r * 0.3, 0, 0, bp.r * 1.9 + bp.anim * 10);
    glow.addColorStop(0, col.light);
    glow.addColorStop(0.45, col.main);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.38 + bp.anim * 0.45;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, bp.r * 1.9 + bp.anim * 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.scale(scale, scale);

    // Outer brass mounting ring
    ctx.fillStyle = '#3b3022';
    ctx.beginPath();
    ctx.arc(0, 0, bp.r + 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Inner glowing crystal orb
    const orb = ctx.createRadialGradient(-bp.r * 0.25, -bp.r * 0.28, 2, 0, 0, bp.r);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.32, col.light);
    orb.addColorStop(0.75, col.main);
    orb.addColorStop(1, col.dark);
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(0, 0, bp.r - 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Rotating diamond star emblem inside bumper
    ctx.rotate(t * 2.1 + bp.id);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const s = bp.r * 0.46;
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.lineTo(s, 0); ctx.lineTo(s * 0.35, s * 0.35);
    ctx.lineTo(0, s); ctx.lineTo(-s * 0.35, s * 0.35);
    ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.35, -s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawIceFloor(ctx, icf, t) {
    ctx.save();
    // Glossy frozen crystal carpet sitting on top of stone floor
    const grad = ctx.createLinearGradient(0, icf.y, 0, icf.y + icf.h);
    grad.addColorStop(0, '#e8fbff');
    grad.addColorStop(0.45, '#7de0ff');
    grad.addColorStop(1, '#2b8ab8');
    ctx.fillStyle = grad;
    this.roundRect(ctx, icf.x + 1, icf.y, icf.w - 2, icf.h, 3);
    ctx.fill();

    // Animated diagonal frost sheen glint
    const glintX = icf.x + ((t * 52 + icf.id * 40) % (icf.w + 40)) - 20;
    ctx.save();
    this.roundRect(ctx, icf.x + 1, icf.y, icf.w - 2, icf.h, 3);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.moveTo(glintX, icf.y);
    ctx.lineTo(glintX + 18, icf.y);
    ctx.lineTo(glintX + 10, icf.y + icf.h);
    ctx.lineTo(glintX - 8, icf.y + icf.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tiny frost crystal spikes sticking subtly downward on edges
    ctx.fillStyle = '#c8f5ff';
    for (let x = icf.x + 8; x < icf.x + icf.w - 8; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x - 3, icf.y + 1);
      ctx.lineTo(x, icf.y - 3);
      ctx.lineTo(x + 3, icf.y + 1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawGravityZone(ctx, gz, t) {
    ctx.save();
    // Translucent cosmic starlight field
    ctx.fillStyle = GRAVITY_ZONE_COLOR.fill;
    ctx.fillRect(gz.x, gz.y, gz.w, gz.h);

    // Delicate glowing side border edges
    ctx.strokeStyle = GRAVITY_ZONE_COLOR.edge;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -t * 22;
    ctx.strokeRect(gz.x + 1, gz.y + 1, gz.w - 2, gz.h - 2);
    ctx.setLineDash([]);

    // Rising stardust motes inside the low-gravity chamber
    const count = Math.max(6, Math.floor((gz.w * gz.h) / 4800));
    for (let i = 0; i < count; i++) {
      const f = (t * 0.28 + i * 0.193 + gz.id * 0.41) % 1;
      const sx = gz.x + 10 + ((i * 53 + gz.id * 17) % Math.max(12, gz.w - 20)) + Math.sin(t * 2.2 + i) * 5;
      const sy = gz.y + gz.h - f * gz.h;
      const sz = 1.6 + (i % 3) * 0.7;
      ctx.globalAlpha = Math.sin(f * Math.PI) * 0.78;
      ctx.fillStyle = GRAVITY_ZONE_COLOR.star;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sz * 1.4);
      ctx.lineTo(sx + sz, sy);
      ctx.lineTo(sx, sy + sz * 1.4);
      ctx.lineTo(sx - sz, sy);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle upward moon/arrow emblem near top
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = GRAVITY_ZONE_COLOR.star;
    ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▲ 0.4G', gz.x + gz.w / 2, gz.y + 14);
    ctx.restore();
  }

  drawConveyor(ctx, cv, t) {
    ctx.save();
    // Riveted bronze mechanical belt housing
    ctx.fillStyle = '#33291f';
    this.roundRect(ctx, cv.x, cv.y, cv.w, cv.h, 3);
    ctx.fill();
    ctx.strokeStyle = '#8c7148';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Animated scrolling golden chevrons indicating push direction
    ctx.save();
    this.roundRect(ctx, cv.x + 2, cv.y, cv.w - 4, cv.h, 2);
    ctx.clip();
    const spacing = 16;
    const shift = ((t * cv.speed * 0.55 * cv.dir) % spacing + spacing) % spacing;
    ctx.strokeStyle = '#ffd25a';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let x = cv.x - spacing + shift; x < cv.x + cv.w + spacing; x += spacing) {
      ctx.beginPath();
      if (cv.dir > 0) {
        ctx.moveTo(x - 3, cv.y + 1.5);
        ctx.lineTo(x + 2, cv.y + cv.h / 2);
        ctx.lineTo(x - 3, cv.y + cv.h - 1.5);
      } else {
        ctx.moveTo(x + 3, cv.y + 1.5);
        ctx.lineTo(x - 2, cv.y + cv.h / 2);
        ctx.lineTo(x + 3, cv.y + cv.h - 1.5);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Spinning end roller gears
    for (const rx of [cv.x + 3, cv.x + cv.w - 3]) {
      ctx.fillStyle = '#b59254';
      ctx.beginPath();
      ctx.arc(rx, cv.y + cv.h / 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawKey(ctx, ky, t) {
    const gc = GROUP_COLORS[ky.group] || GROUP_COLORS.amber;
    const bob = Math.sin(t * 4.2 + ky.id) * 4;
    const x = ky.x;
    const y = ky.y + bob;
    ctx.save();

    // Glowing halo aura
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 22);
    glow.addColorStop(0, gc.light);
    glow.addColorStop(0.5, gc.main);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2.5 + ky.id) * 0.22);

    // Ornate temple key silhouette
    ctx.strokeStyle = gc.dark;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-6, 0, 5.5, 0, Math.PI * 2);
    ctx.moveTo(0, 0); ctx.lineTo(12, 0);
    ctx.moveTo(7, 0); ctx.lineTo(7, 5);
    ctx.moveTo(11, 0); ctx.lineTo(11, 4);
    ctx.stroke();

    ctx.strokeStyle = gc.light;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-6, 0, 5.5, 0, Math.PI * 2);
    ctx.moveTo(0, 0); ctx.lineTo(12, 0);
    ctx.moveTo(7, 0); ctx.lineTo(7, 5);
    ctx.moveTo(11, 0); ctx.lineTo(11, 4);
    ctx.stroke();

    // Optional elemental jewel inside bow
    if (ky.element && ELEMENT_META[ky.element]) {
      ctx.fillStyle = ELEMENT_META[ky.element].color;
      ctx.beginPath();
      ctx.arc(-6, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPhaseBlock(ctx, pb, t) {
    const col = PHASE_COLORS[pb.color] || PHASE_COLORS.violet;
    ctx.save();
    if (!pb.solid) {
      // Ghost ethereal outline when passable
      ctx.strokeStyle = col.main;
      ctx.globalAlpha = 0.34 + pb.blink * 0.45;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      this.roundRect(ctx, pb.x + 2, pb.y + 2, pb.w - 4, pb.h - 4, 5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col.main;
      ctx.globalAlpha = 0.08 + pb.blink * 0.14;
      ctx.fill();
      ctx.restore();
      return;
    }

    // Solid shimmering rune slab
    ctx.globalAlpha = pb.blink > 0 ? 0.65 + pb.blink * 0.35 : 0.96;
    const grad = ctx.createLinearGradient(pb.x, pb.y, pb.x, pb.y + pb.h);
    grad.addColorStop(0, col.light);
    grad.addColorStop(0.28, col.main);
    grad.addColorStop(1, col.dark);
    ctx.fillStyle = grad;
    this.roundRect(ctx, pb.x + 1, pb.y + 1, pb.w - 2, pb.h - 2, 5);
    ctx.fill();

    ctx.strokeStyle = col.light;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner glowing rune diamonds
    const cnt = Math.max(1, Math.round(pb.w / 38));
    const step = pb.w / cnt;
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < cnt; i++) {
      const rx = pb.x + step * (i + 0.5);
      const ry = pb.y + pb.h / 2;
      const p = 4.5 + Math.sin(t * 4 + i + pb.id) * 0.8;
      ctx.beginPath();
      ctx.moveTo(rx, ry - p);
      ctx.lineTo(rx + p, ry);
      ctx.lineTo(rx, ry + p);
      ctx.lineTo(rx - p, ry);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawEnemy(ctx, en, t) {
    const meta = ENEMY_TYPES[en.type] || ENEMY_TYPES.beetle;
    const cx = en.x + en.w / 2;
    const cy = en.y + en.h / 2;
    const stunned = en.stunTimer > 0;
    const flash = en.hitFlash > 0;
    ctx.save();
    if (stunned) ctx.globalAlpha = 0.82;

    // Grounded contact shadow for walking/standing enemies
    if (en.type !== 'bat') {
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath();
      ctx.ellipse(cx, en.y + en.h + 1, en.w * 0.46, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, cy);
    if (en.facing < 0 && en.type !== 'totem') ctx.scale(-1, 1);

    if (en.type === 'beetle') {
      const gait = stunned ? 0 : t * 15 + en.id * 1.7;
      const bob = stunned ? 0 : Math.abs(Math.sin(gait)) * -1.4;

      // Jointed articulated insect legs (rear -> mid -> front)
      ctx.strokeStyle = '#1f0d11';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      for (let i = -1; i <= 1; i++) {
        const sw = Math.sin(gait + i * 2.1) * (stunned ? 0 : 3.2);
        const bx = i * 6.5 - 1;
        ctx.beginPath();
        ctx.moveTo(bx, 2 + bob);
        ctx.lineTo(bx + (i === 0 ? 1 : i * 2.5) + sw * 0.6, 5.5);
        ctx.lineTo(bx + (i === 0 ? 0.5 : i * 4.5) + sw, 10.5);
        ctx.stroke();
      }

      // Snapping mandibles + lower jaw
      ctx.fillStyle = '#331217';
      ctx.beginPath();
      ctx.moveTo(9, 4 + bob);
      ctx.lineTo(15, 6.5 + bob);
      ctx.lineTo(12, 8.2 + bob);
      ctx.closePath();
      ctx.fill();

      // Rear underbelly plates
      ctx.fillStyle = '#47151f';
      ctx.beginPath();
      ctx.ellipse(-2, 4.5 + bob, 11.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main armored segmented carapace with rich chitin gradient
      const shell = ctx.createLinearGradient(0, -10 + bob, 0, 6 + bob);
      if (flash) {
        shell.addColorStop(0, '#fff2bf');
        shell.addColorStop(1, '#ff9a5c');
      } else {
        shell.addColorStop(0, '#d9485e');
        shell.addColorStop(0.55, '#8c2235');
        shell.addColorStop(1, '#47101c');
      }
      ctx.fillStyle = shell;
      ctx.beginPath();
      ctx.moveTo(-14, 4 + bob);
      ctx.quadraticCurveTo(-13, -8.5 + bob, -1, -9 + bob);
      ctx.quadraticCurveTo(9, -8.5 + bob, 12, 2 + bob);
      ctx.lineTo(10, 5.5 + bob);
      ctx.lineTo(-12, 5.5 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#240b10';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // Segmented bronze carapace ridge & wing seams
      ctx.strokeStyle = 'rgba(255, 196, 120, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -8 + bob);
      ctx.quadraticCurveTo(-4, -1 + bob, -6, 5 + bob);
      ctx.moveTo(2, -7.8 + bob);
      ctx.quadraticCurveTo(4, -1 + bob, 3, 5 + bob);
      ctx.stroke();

      // Curved glossy highlights on back
      ctx.fillStyle = 'rgba(255, 224, 210, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-4, -4.5 + bob, 5.2, 2, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Curved golden-crimson rhino battle horn
      ctx.fillStyle = flash ? '#fff6d1' : '#e8984c';
      ctx.beginPath();
      ctx.moveTo(9, 1 + bob);
      ctx.quadraticCurveTo(18, -1 + bob, 16.5, -8.5 + bob);
      ctx.quadraticCurveTo(14.5, -2.5 + bob, 8.5, -3 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#331208';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Antenna
      ctx.strokeStyle = '#ff9d78';
      ctx.lineWidth = 1.4;
      const ant = stunned ? 0 : Math.sin(t * 10 + en.id) * 1.6;
      ctx.beginPath();
      ctx.moveTo(7, -4.5 + bob);
      ctx.quadraticCurveTo(10, -10 + bob + ant, 13, -9.5 + bob + ant);
      ctx.stroke();

      // Fierce glowing eye + brow
      ctx.fillStyle = stunned ? '#c8c8c8' : '#ffe855';
      ctx.beginPath();
      ctx.ellipse(7.5, -0.2 + bob, 2.7, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#240b10';
      ctx.beginPath();
      ctx.arc(8.3, 0 + bob, 1.1, 0, Math.PI * 2);
      ctx.fill();
      if (!stunned) {
        ctx.strokeStyle = '#240b10';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(4.5, -3.2 + bob);
        ctx.lineTo(10.5, -1.6 + bob);
        ctx.stroke();
      }
    } else if (en.type === 'bat') {
      const flap = stunned ? 0.28 : Math.sin(t * 14 + en.id) * 0.62;
      const bob = stunned ? 1.5 : Math.sin(t * 7 + en.id) * 1.6;

      // Soft arcane violet glow aura
      const aura = ctx.createRadialGradient(0, bob, 2, 0, bob, 24);
      aura.addColorStop(0, 'rgba(182, 110, 255, 0.36)');
      aura.addColorStop(1, 'rgba(120, 40, 200, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, bob, 24, 0, Math.PI * 2);
      ctx.fill();

      // Trailing shadow mist wisps
      if (!stunned) {
        ctx.fillStyle = 'rgba(198, 130, 255, 0.35)';
        for (let i = 0; i < 3; i++) {
          const p = (t * 2 + i * 0.33 + en.id) % 1;
          ctx.beginPath();
          ctx.arc(-6 - p * 12, bob + Math.sin(t * 8 + i * 2) * 3, 2.2 * (1 - p), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Layered scalloped bat wings with inner ribs
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 4, bob);
        ctx.scale(side, 1);
        ctx.rotate(flap);

        const wGrad = ctx.createLinearGradient(0, -10, 20, 6);
        wGrad.addColorStop(0, flash ? '#f5e6ff' : '#7b44b8');
        wGrad.addColorStop(0.7, '#3f1c66');
        wGrad.addColorStop(1, '#230d3d');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(9, -14, 19, -4);
        ctx.quadraticCurveTo(15, 2, 13, 6);
        ctx.quadraticCurveTo(9, 2, 6, 7);
        ctx.quadraticCurveTo(3, 3, 0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1b092e';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Pale membrane wing ribs
        ctx.strokeStyle = 'rgba(218, 174, 255, 0.48)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(1, -1);
        ctx.quadraticCurveTo(10, -7, 17.5, -3.5);
        ctx.moveTo(2, 0);
        ctx.lineTo(12.5, 5);
        ctx.moveTo(1.5, 1);
        ctx.lineTo(6, 6.2);
        ctx.stroke();
        ctx.restore();
      }

      // Pointed ears
      for (const ex of [-5.5, 5.5]) {
        ctx.fillStyle = flash ? '#f5e6ff' : '#582e8a';
        ctx.beginPath();
        ctx.moveTo(ex - 3.5, -4 + bob);
        ctx.lineTo(ex * 1.18, -14 + bob);
        ctx.lineTo(ex + 3.5, -4 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1b092e';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#c47dff';
        ctx.beginPath();
        ctx.moveTo(ex - 1.5, -5.5 + bob);
        ctx.lineTo(ex * 1.12, -10.5 + bob);
        ctx.lineTo(ex + 1.5, -5.5 + bob);
        ctx.closePath();
        ctx.fill();
      }

      // Velvety dark-violet torso
      const bGrad = ctx.createRadialGradient(-2, -3 + bob, 1, 0, bob, 10.5);
      bGrad.addColorStop(0, flash ? '#ffffff' : '#9662d4');
      bGrad.addColorStop(0.65, '#592e8c');
      bGrad.addColorStop(1, '#2a1247');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.ellipse(0, 1 + bob, 9.2, 8.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1b092e';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Tiny fangs + fierce eyes
      ctx.fillStyle = '#f8f0ff';
      ctx.beginPath();
      ctx.moveTo(-2.5, 4.5 + bob); ctx.lineTo(-1.2, 7.2 + bob); ctx.lineTo(0, 4.5 + bob);
      ctx.moveTo(1.5, 4.5 + bob);  ctx.lineTo(2.8, 7.2 + bob);  ctx.lineTo(4, 4.5 + bob);
      ctx.fill();

      ctx.fillStyle = stunned ? '#d0cad8' : '#ff6ef0';
      ctx.beginPath();
      ctx.ellipse(-2.8, -0.5 + bob, 2.6, 2.2, 0.25, 0, Math.PI * 2);
      ctx.ellipse(4.2, -0.5 + bob, 2.6, 2.2, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5ff';
      ctx.beginPath();
      ctx.arc(-2.2, -1 + bob, 0.9, 0, Math.PI * 2);
      ctx.arc(4.8, -1 + bob, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (en.type === 'golem') {
      const stomp = stunned ? 0 : t * 6.5 + en.id;
      const stepL = Math.sin(stomp) * (stunned ? 0 : 3.2);
      const bob = stunned ? 0 : Math.abs(Math.sin(stomp)) * -2;

      // Heavy stone legs
      ctx.fillStyle = '#473f35';
      this.roundRect(ctx, -11 + stepL * 0.6, 9, 8.5, 9.5, 2.5);
      ctx.fill();
      this.roundRect(ctx, 2.5 - stepL * 0.6, 9, 8.5, 9.5, 2.5);
      ctx.fill();
      ctx.strokeStyle = '#211b15';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-10.5 + stepL * 0.6, 9.5, 7.5, 8.5);
      ctx.strokeRect(3 - stepL * 0.6, 9.5, 7.5, 8.5);

      // Rear stone arm
      ctx.save();
      ctx.translate(-13, -4 + bob);
      ctx.rotate(stunned ? 0.15 : -stepL * 0.12);
      ctx.fillStyle = '#4d4439';
      this.roundRect(ctx, -4.5, 0, 8.5, 17, 3);
      ctx.fill();
      ctx.strokeStyle = '#211b15';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Massive beveled stone torso
      const gGrad = ctx.createLinearGradient(-14, -17 + bob, 14, 12 + bob);
      if (flash) {
        gGrad.addColorStop(0, '#fff3cf');
        gGrad.addColorStop(1, '#c99b62');
      } else {
        gGrad.addColorStop(0, '#8c7f6f');
        gGrad.addColorStop(0.5, '#5e5549');
        gGrad.addColorStop(1, '#3b342c');
      }
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.moveTo(-13, -15 + bob);
      ctx.lineTo(13, -15 + bob);
      ctx.lineTo(15, -3 + bob);
      ctx.lineTo(11, 11 + bob);
      ctx.lineTo(-11, 11 + bob);
      ctx.lineTo(-15, -3 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#211b15';
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // Glowing ancient chest crack runes (+ jagged battle damage cracks when hp < maxHp!)
      const damaged = (en.hp ?? 1) < (en.maxHp ?? 1);
      const runeAlpha = stunned ? 0.25 : 0.72 + Math.sin(t * 5 + en.id) * 0.22;
      ctx.strokeStyle = stunned ? '#bbb' : damaged ? '#ff5430' : `rgba(255, 152, 52, ${runeAlpha})`;
      ctx.lineWidth = damaged ? 2.4 : 2;
      ctx.beginPath();
      ctx.moveTo(0, 1 + bob);
      ctx.lineTo(-5, 6 + bob);
      ctx.moveTo(0, 1 + bob);
      ctx.lineTo(5, 6 + bob);
      ctx.moveTo(0, 1 + bob);
      ctx.lineTo(0, 8.5 + bob);
      if (damaged) {
        // Extra shattered armor fractures on cracked tank golem!
        ctx.moveTo(-10, -11 + bob); ctx.lineTo(-4, -3 + bob); ctx.lineTo(-9, 3 + bob);
        ctx.moveTo(9, -12 + bob); ctx.lineTo(5, -4 + bob); ctx.lineTo(11, 2 + bob);
      }
      ctx.stroke();
      ctx.fillStyle = stunned ? '#999' : damaged ? '#ff6438' : '#ffb84d';
      ctx.beginPath();
      ctx.arc(0, 1 + bob, damaged ? 3.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Wide shoulder pauldrons with temple moss tufts
      ctx.fillStyle = '#75685a';
      this.roundRect(ctx, -16, -17 + bob, 11, 7.5, 2.5);
      ctx.fill();
      this.roundRect(ctx, 5, -17 + bob, 11, 7.5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#5c8a3d';
      ctx.fillRect(-14, -17.5 + bob, 7.5, 2.6);
      ctx.fillRect(7.5, -17.5 + bob, 6.5, 2.6);

      // Deep armored brow + glowing ember visor
      ctx.fillStyle = '#261b14';
      this.roundRect(ctx, -9, -11 + bob, 19, 8.2, 2);
      ctx.fill();
      ctx.fillStyle = stunned ? '#999' : '#ff922e';
      ctx.fillRect(-5.5, -8.5 + bob, 5, 3.2);
      ctx.fillRect(2.5, -8.5 + bob, 5, 3.2);
      if (!stunned) {
        ctx.fillStyle = '#fff0a8';
        ctx.fillRect(-3.8, -8 + bob, 2, 1.8);
        ctx.fillRect(4.2, -8 + bob, 2, 1.8);
      }

      // Front heavy swinging fist
      ctx.save();
      ctx.translate(12, -3 + bob);
      ctx.rotate(stunned ? -0.15 : stepL * 0.14);
      ctx.fillStyle = '#6c6153';
      this.roundRect(ctx, -4, 0, 9, 17, 3);
      ctx.fill();
      ctx.strokeStyle = '#211b15';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = stunned ? '#888' : '#ff9f3d';
      ctx.fillRect(-2.5, 11, 6, 2.4);
      ctx.restore();
    } else if (en.type === 'totem') {
      const charge = 1 - Math.min(1, en.fireTimer / Math.max(0.1, en.fireRate));
      const pulse = stunned ? 0 : Math.pow(charge, 2);

      // Stepped ancient temple pedestal
      ctx.fillStyle = '#403326';
      this.roundRect(ctx, -15, 11, 30, 6.5, 2);
      ctx.fill();
      ctx.strokeStyle = '#21170f';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Side carved stone wings/ears
      ctx.fillStyle = '#4f3f2e';
      this.roundRect(ctx, -16, -9, 6, 12, 2);
      ctx.fill();
      this.roundRect(ctx, 10, -9, 6, 12, 2);
      ctx.fill();

      // Main carved idol pillar
      const tGrad = ctx.createLinearGradient(-12, -16, 12, 12);
      if (flash) {
        tGrad.addColorStop(0, '#fff0c7');
        tGrad.addColorStop(1, '#cf9455');
      } else {
        tGrad.addColorStop(0, '#856b4e');
        tGrad.addColorStop(0.55, '#594531');
        tGrad.addColorStop(1, '#36281c');
      }
      ctx.fillStyle = tGrad;
      this.roundRect(ctx, -12.5, -15, 25, 27, 4);
      ctx.fill();
      ctx.strokeStyle = '#241a11';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crown horns & pulsing top ember jewel
      ctx.fillStyle = '#6b543b';
      ctx.beginPath();
      ctx.moveTo(-10, -14); ctx.lineTo(-13, -21); ctx.lineTo(-5, -15); ctx.closePath();
      ctx.moveTo(10, -14);  ctx.lineTo(13, -21);  ctx.lineTo(5, -15);  ctx.closePath();
      ctx.fill();
      ctx.fillStyle = stunned ? '#888' : `rgba(255, ${Math.round(120 + pulse * 100)}, 45, 1)`;
      ctx.beginPath();
      ctx.arc(0, -15.5, 3 + pulse * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Grimacing brow & fierce glowing eyes
      ctx.fillStyle = '#261810';
      ctx.fillRect(-10, -10.5, 20, 3.2);
      ctx.fillStyle = stunned ? '#999' : `rgba(255, ${Math.round(180 - pulse * 120)}, 50, 1)`;
      ctx.beginPath();
      ctx.moveTo(-8, -7); ctx.lineTo(-2.5, -5.2); ctx.lineTo(-7, -3.5); ctx.closePath();
      ctx.moveTo(8, -7);  ctx.lineTo(2.5, -5.2);  ctx.lineTo(7, -3.5);  ctx.closePath();
      ctx.fill();

      // Glowing directional firing mouth + charge telegraph ring!
      const mx = en.fireDir === 'left' ? -10.5 : en.fireDir === 'right' ? 10.5 : 0;
      const my = en.fireDir === 'up' ? -11 : en.fireDir === 'down' ? 7 : 3;
      if (!stunned && pulse > 0.25) {
        ctx.strokeStyle = `rgba(255, 195, 70, ${pulse * 0.85})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mx, my, 10 - pulse * 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#21140e';
      ctx.beginPath();
      ctx.arc(mx, my, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = stunned ? '#777' : `rgba(255, ${Math.round(165 - pulse * 110)}, 40, 1)`;
      ctx.beginPath();
      ctx.arc(mx, my, 3.6 + pulse * 2.2, 0, Math.PI * 2);
      ctx.fill();
      if (!stunned && pulse > 0.5) {
        ctx.fillStyle = '#fff8cf';
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + pulse * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Multi-hit tank HP pips above armored enemies (e.g. 2-hit Golem!)
    if ((en.maxHp ?? 1) > 1) {
      const pipW = 10;
      const gap = 3;
      const total = en.maxHp * pipW + (en.maxHp - 1) * gap;
      const px0 = cx - total / 2;
      const py0 = stunned ? en.y - 26 : en.y - 10;
      ctx.save();
      for (let i = 0; i < en.maxHp; i++) {
        ctx.fillStyle = 'rgba(18, 12, 8, 0.72)';
        ctx.fillRect(px0 + i * (pipW + gap) - 1, py0 - 1, pipW + 2, 6);
        ctx.fillStyle = i < (en.hp ?? 1) ? '#ff9b38' : 'rgba(90, 75, 60, 0.45)';
        ctx.fillRect(px0 + i * (pipW + gap), py0, pipW, 4);
      }
      ctx.restore();
    }

    // Spinning golden 4-point stun stars & clean timer bar
    if (stunned) {
      ctx.save();
      ctx.translate(cx, en.y - 9);
      ctx.strokeStyle = 'rgba(255, 226, 102, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const a = t * 5.2 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * 13;
        const sy = Math.sin(a) * 4;
        ctx.fillStyle = '#ffe566';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4.2);
        ctx.lineTo(sx + 1.5, sy - 1.5);
        ctx.lineTo(sx + 4.2, sy);
        ctx.lineTo(sx + 1.5, sy + 1.5);
        ctx.lineTo(sx, sy + 4.2);
        ctx.lineTo(sx - 1.5, sy + 1.5);
        ctx.lineTo(sx - 4.2, sy);
        ctx.lineTo(sx - 1.5, sy - 1.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const frac = Math.min(1, en.stunTimer / 4.8);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(cx - 14, en.y - 18, 28, 3.2);
      ctx.fillStyle = '#ffe266';
      ctx.fillRect(cx - 14, en.y - 18, 28 * frac, 3.2);
    }
  }

  drawProjectile(ctx, pr, t) {
    const spd = Math.hypot(pr.vx, pr.vy) || 1;
    const tx = -pr.vx / spd;
    const ty = -pr.vy / spd;
    ctx.save();

    // Directional glowing comet tail
    const tailLen = 22;
    const tGrad = ctx.createLinearGradient(pr.x, pr.y, pr.x + tx * tailLen, pr.y + ty * tailLen);
    tGrad.addColorStop(0, 'rgba(255, 110, 40, 0.85)');
    tGrad.addColorStop(1, 'rgba(255, 60, 20, 0)');
    ctx.strokeStyle = tGrad;
    ctx.lineWidth = pr.r * 1.45;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pr.x, pr.y);
    ctx.lineTo(pr.x + tx * tailLen, pr.y + ty * tailLen);
    ctx.stroke();

    // Outer fiery aura
    const glow = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, pr.r * 2.6);
    glow.addColorStop(0, '#fff7bf');
    glow.addColorStop(0.45, '#ff5d28');
    glow.addColorStop(1, 'rgba(255,40,10,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r * 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Hot pulsing core
    ctx.fillStyle = '#fff5bd';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r * (0.9 + Math.sin(t * 22) * 0.14), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawFloatingTexts(ctx, texts) {
    if (!texts || texts.length === 0) return;
    ctx.save();
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of texts) {
      const a = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
      ctx.globalAlpha = a;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  drawGem(ctx, g, t) {
    const meta = ELEMENT_META[g.element];
    const y = g.y + Math.sin(t * 3.6 + g.bobOffset) * 4;
    const x = g.x;

    ctx.save();
    // Soft glow
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 18);
    glow.addColorStop(0, meta.gemHighlight);
    glow.addColorStop(0.5, meta.gemColor);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Faceted diamond shape
    ctx.translate(x, y);
    ctx.fillStyle = meta.gemColor;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8, -2);
    ctx.lineTo(0, 10);
    ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = meta.gemHighlight;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner bright facet
    ctx.fillStyle = meta.gemHighlight;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(4, -2);
    ctx.lineTo(0, 2);
    ctx.lineTo(-4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPlayer(ctx, p, isActive, state) {
    const meta = ELEMENT_META[p.id];
    const t = p.animTime;
    const cx = p.x + p.w / 2;
    const footY = p.y + p.h;
    const moving = Math.abs(p.vx) > 15;
    const walkSwing = moving && p.onGround ? Math.sin(t * 14) * 5 : 0;
    const bob = moving && p.onGround ? Math.abs(Math.sin(t * 14)) * -2.2 : Math.sin(t * 3.5) * 1.1;

    ctx.save();

    // Soft contact shadow
    if (p.onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active player indicator floating diamond (raised clear of Fire's flame hair!)
    if (isActive) {
      const indY = p.y - 23 + Math.sin(state.time * 5) * 2.2;
      ctx.fillStyle = meta.light;
      ctx.strokeStyle = '#18140f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, indY - 4.5);
      ctx.lineTo(cx + 4.5, indY);
      ctx.lineTo(cx, indY + 4.5);
      ctx.lineTo(cx - 4.5, indY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = meta.light;
      ctx.fillText(meta.player === 1 ? 'И1' : 'И2', cx, indY - 8);
    }

    // Subtle dim for parked inactive teammates
    ctx.globalAlpha = isActive ? 1 : 0.78;

    // Ability flash aura
    if (p.abilityFlash > 0) {
      ctx.save();
      ctx.globalAlpha = p.abilityFlash * 1.2;
      ctx.strokeStyle = meta.light;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, p.y + p.h / 2, 22 + (0.4 - p.abilityFlash) * 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.translate(cx, footY);
    ctx.scale(p.scaleX, p.scaleY);
    // Gentle lean into movement
    if (moving) ctx.rotate((p.vx / 220) * 0.11);

    // Legs
    ctx.fillStyle = meta.dark;
    ctx.beginPath();
    ctx.roundRect(-8 + walkSwing * 0.6, -10, 6, 10, 3);
    ctx.roundRect(2 - walkSwing * 0.6, -10, 6, 10, 3);
    ctx.fill();

    // Glide wings puff for Air
    if (p.id === 'air' && p.gliding) {
      ctx.fillStyle = 'rgba(240,248,255,0.82)';
      ctx.beginPath();
      ctx.ellipse(-14, -18, 12, 5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(14, -18, 12, 5, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body silhouette unique to each element!
    if (p.id === 'fire') {
      // Flame crest behind head
      const fl = Math.sin(t * 16) * 3;
      ctx.fillStyle = '#ff4b1f';
      ctx.beginPath();
      ctx.moveTo(-11, -18);
      ctx.quadraticCurveTo(-13, -34, -4 + fl, -40);
      ctx.quadraticCurveTo(2, -32, 6 - fl * 0.6, -42);
      ctx.quadraticCurveTo(13, -32, 11, -18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-7, -20);
      ctx.quadraticCurveTo(-1, -36, 4 + fl * 0.4, -34);
      ctx.quadraticCurveTo(7, -24, 5, -18);
      ctx.closePath();
      ctx.fill();

      // Torso + Head
      ctx.fillStyle = '#ff5d28';
      ctx.beginPath();
      ctx.ellipse(0, -15 + bob, 9.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9838';
      ctx.beginPath();
      ctx.arc(0, -25 + bob, 9.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.id === 'water') {
      // Flowing droplet hair tail
      const wave = Math.sin(t * 7) * 3;
      const tailDir = -p.facing;
      ctx.fillStyle = '#1b8fd9';
      ctx.beginPath();
      ctx.moveTo(0, -34 + bob);
      ctx.quadraticCurveTo(tailDir * 14, -30 + bob, tailDir * 16, -20 + bob + wave);
      ctx.quadraticCurveTo(tailDir * 8, -18 + bob, 0, -22 + bob);
      ctx.closePath();
      ctx.fill();

      // Torso + Head
      ctx.fillStyle = '#2cb8ff';
      ctx.beginPath();
      ctx.ellipse(0, -15 + bob, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5cd4ff';
      ctx.beginPath();
      ctx.arc(0, -25 + bob, 9.5, 0, Math.PI * 2);
      ctx.fill();
      // Gloss droplet shine
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-3, -29 + bob, 3.2, 1.8, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.id === 'earth') {
      // Sturdy stone-terracotta hero
      ctx.fillStyle = '#9c6230';
      this.roundRect(ctx, -11, -24 + bob, 22, 17, 6);
      ctx.fill();
      ctx.fillStyle = '#c98842';
      this.roundRect(ctx, -10.5, -34 + bob, 21, 15, 5);
      ctx.fill();
      // Mossy cap & sprouting leaf
      ctx.fillStyle = '#5a8f3d';
      ctx.beginPath();
      ctx.ellipse(0, -33 + bob, 10, 4, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      const lsway = Math.sin(t * 4) * 2;
      ctx.strokeStyle = '#7cb84b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -35 + bob);
      ctx.lineTo(lsway, -42 + bob);
      ctx.stroke();
      ctx.fillStyle = '#8ad150';
      ctx.beginPath();
      ctx.ellipse(lsway + 4, -42 + bob, 4.5, 2.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.id === 'air') {
      // Flowing scarf ribbon
      const scarfDir = -p.facing;
      const sw = Math.sin(t * 10) * 4;
      ctx.strokeStyle = '#9ad0ff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -19 + bob);
      ctx.quadraticCurveTo(scarfDir * 10, -20 + bob + sw, scarfDir * 19, -15 + bob - sw);
      ctx.stroke();

      // Air spirit body (light & wispy)
      ctx.fillStyle = '#cfe5fa';
      ctx.beginPath();
      ctx.ellipse(0, -15 + bob, 8.8, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2f8ff';
      ctx.beginPath();
      ctx.arc(0, -25 + bob, 9.5, 0, Math.PI * 2);
      ctx.fill();
      // Cloud swirl curl on top
      ctx.fillStyle = '#dceeff';
      ctx.beginPath();
      ctx.arc(-4, -34 + bob, 4.2, 0, Math.PI * 2);
      ctx.arc(3, -35 + bob, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expressive eyes looking in facing direction
    const eyeX = p.facing * 2.5;
    const eyeY = -25 + bob;
    ctx.fillStyle = '#181410';
    ctx.beginPath();
    ctx.ellipse(eyeX - 3.2, eyeY, 2.2, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeX + 3.2, eyeY, 2.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX - 2.6, eyeY - 1.1, 1, 0, Math.PI * 2);
    ctx.arc(eyeX + 3.8, eyeY - 1.1, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawParticles(ctx, particles) {
    ctx.save();
    for (const pt of particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = a;
      if (pt.isRing) {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.6 * a;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
}
