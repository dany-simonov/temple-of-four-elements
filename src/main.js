import { DT, ELEMENT_META } from './constants.js?v=18';
import { createGameState, stepGame, switchPlayerElement } from './engine.js?v=18';
import { TempleRenderer } from './renderer.js?v=18';
import { TempleAudio } from './audio.js?v=18';
import { LEVELS } from './levels/index.js?v=18';

const STORAGE_KEY = 'temple4_progress_v1';
const SETTINGS_KEY = 'temple4_settings_v1';

const canvas = document.getElementById('game-canvas');
const renderer = new TempleRenderer(canvas);
const audio = new TempleAudio();

const hud = document.getElementById('hud');
const abilityBar = document.getElementById('ability-bar');
const hudLevelNum = document.getElementById('hud-level-num');
const hudLevelTitle = document.getElementById('hud-level-title');
const hudGems = document.getElementById('hud-gems');
const hudTime = document.getElementById('hud-time');
const hudP1 = document.getElementById('hud-p1');
const hudP2 = document.getElementById('hud-p2');
const barP1 = document.getElementById('bar-p1');
const barP2 = document.getElementById('bar-p2');

const overlayTitle = document.getElementById('overlay-title');
const overlayLevels = document.getElementById('overlay-levels');
const overlayWin = document.getElementById('overlay-win');
const overlayDead = document.getElementById('overlay-dead');
const overlayFinale = document.getElementById('overlay-finale');
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
const levelsGrid = document.getElementById('levels-grid');
const LEVELS_PER_PAGE = 10;
let levelPage = 0;

let confettiPieces = [];
let scratchCount = 0;
let lastScratchMs = 0;
let isScratching = false;
let confettiRaf = null;
let confettiSpawnTimer = null;

let fartTimer = null;
let trumpetTimer = null;

function triggerTrumpets(ms = 3900) {
  const tl = document.getElementById('trumpet-left');
  const tr = document.getElementById('trumpet-right');
  tl?.classList.add('playing');
  tr?.classList.add('playing');
  clearTimeout(trumpetTimer);
  trumpetTimer = setTimeout(() => {
    tl?.classList.remove('playing');
    tr?.classList.remove('playing');
  }, ms);
}

function triggerFartFog() {
  const fog = document.getElementById('fart-fog');
  if (!fog) return;
  fog.classList.add('active');
  clearTimeout(fartTimer);
  // Stays puffy while scratching, then fades out cleanly!
  fartTimer = setTimeout(() => {
    fog.classList.remove('active');
  }, 650);
}

function spawnScratchBurst(clientX, clientY) {
  if (!confettiCanvas) return;
  const now = performance.now();
  if (now - lastScratchMs < 55) return;
  lastScratchMs = now;

  scratchCount += 1;
  const counterEl = document.getElementById('scratch-count');
  if (counterEl) counterEl.textContent = String(scratchCount);

  triggerFartFog();

  const poopSvg = document.getElementById('finale-poop-svg');
  if (poopSvg) {
    poopSvg.classList.remove('scratched');
    void poopSvg.getBBox();
    poopSvg.classList.add('scratched');
  }

  audio.unlock();
  audio.consume([{ type: 'scratch' }]);

  // Crumbs, stink puffs & startled sparks!
  const colors = ['#9e6334', '#c98842', '#7de84b', '#ffe27a', '#ff7aa2'];
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 140 + Math.random() * 360;
    confettiPieces.push({
      x: clientX,
      y: clientY,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 120,
      w: 5 + Math.random() * 8,
      h: 5 + Math.random() * 8,
      color: colors[(Math.random() * colors.length) | 0],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 18,
      life: 0.9 + Math.random() * 0.9,
      shape: 'circle',
    });
  }

  // Bonus mini confetti & fanfare every 10 scratches!
  if (scratchCount % 10 === 0) {
    spawnConfettiBurst(clientX, clientY, 90, 0.95);
    audio.consume([{ type: 'win' }]);
  }
}

function stopConfetti() {
  if (confettiRaf) {
    cancelAnimationFrame(confettiRaf);
    confettiRaf = null;
  }
  if (confettiSpawnTimer) {
    clearInterval(confettiSpawnTimer);
    confettiSpawnTimer = null;
  }
  clearTimeout(fartTimer);
  clearTimeout(trumpetTimer);
  document.getElementById('fart-fog')?.classList.remove('active');
  document.getElementById('trumpet-left')?.classList.remove('playing');
  document.getElementById('trumpet-right')?.classList.remove('playing');
  confettiPieces = [];
  if (confettiCtx && confettiCanvas) {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

function spawnConfettiBurst(originX, originY, count = 140, power = 1) {
  if (!confettiCanvas) return;
  const palette = ['#ff5d28', '#ffcf33', '#2cb8ff', '#5be87d', '#ff4fa3', '#b37dff', '#ffffff', '#ff9b26'];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const speed = (280 + Math.random() * 680) * power;
    confettiPieces.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 220,
      vy: Math.sin(angle) * speed - Math.random() * 200,
      w: 8 + Math.random() * 11,
      h: 5 + Math.random() * 8,
      color: palette[(Math.random() * palette.length) | 0],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 14,
      life: 3.8 + Math.random() * 3.0,
      shape: Math.random() < 0.2 ? 'circle' : 'rect',
    });
  }
}

function launchFinaleConfetti() {
  stopConfetti();
  if (!confettiCanvas || !confettiCtx) return;
  scratchCount = 0;
  const counterEl = document.getElementById('scratch-count');
  if (counterEl) counterEl.textContent = '0';

  const resize = () => {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  };
  resize();

  const w = confettiCanvas.width;
  const h = confettiCanvas.height;
  // GIANT opening multi-cannon explosion!
  spawnConfettiBurst(w * 0.5, h * 0.52, 220, 1.25);
  spawnConfettiBurst(w * 0.12, h * 0.85, 130, 1.15);
  spawnConfettiBurst(w * 0.88, h * 0.85, 130, 1.15);

  setTimeout(() => {
    if (!overlayFinale.classList.contains('hidden')) {
      spawnConfettiBurst(w * 0.25, h * 0.4, 110, 1.0);
      spawnConfettiBurst(w * 0.75, h * 0.4, 110, 1.0);
    }
  }, 260);

  setTimeout(() => {
    if (!overlayFinale.classList.contains('hidden')) {
      spawnConfettiBurst(w * 0.5, h * 0.22, 140, 1.05);
    }
  }, 540);

  // Continuous party rain!
  confettiSpawnTimer = setInterval(() => {
    if (overlayFinale.classList.contains('hidden')) {
      stopConfetti();
      return;
    }
    const cw = confettiCanvas.width;
    const ch = confettiCanvas.height;
    spawnConfettiBurst(Math.random() * cw, -12, 16, 0.35);
    if (Math.random() < 0.45) {
      spawnConfettiBurst(Math.random() < 0.5 ? cw * 0.08 : cw * 0.92, ch * 0.88, 35, 0.95);
    }
  }, 420);

  let prev = performance.now();
  const tick = (now) => {
    if (overlayFinale.classList.contains('hidden')) {
      stopConfetti();
      return;
    }
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (confettiCanvas.width !== window.innerWidth || confettiCanvas.height !== window.innerHeight) {
      resize();
    }
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const c = confettiPieces[i];
      c.life -= dt;
      if (c.life <= 0 || c.y > confettiCanvas.height + 40) {
        confettiPieces.splice(i, 1);
        continue;
      }
      c.vx *= Math.pow(0.45, dt);
      c.vy += 420 * dt;
      c.x += c.vx * dt + Math.sin(now * 0.004 + i) * 18 * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;

      confettiCtx.save();
      confettiCtx.translate(c.x, c.y);
      confettiCtx.rotate(c.rot);
      confettiCtx.globalAlpha = Math.min(1, c.life * 0.9);
      confettiCtx.fillStyle = c.color;
      if (c.shape === 'circle') {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, c.w * 0.42, 0, Math.PI * 2);
        confettiCtx.fill();
      } else {
        confettiCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * Math.abs(Math.cos(c.rot * 0.7)));
      }
      confettiCtx.restore();
    }

    confettiRaf = requestAnimationFrame(tick);
  };
  confettiRaf = requestAnimationFrame(tick);
}

const musicSliders = [
  document.getElementById('music-volume'),
  document.getElementById('music-volume-menu'),
].filter(Boolean);
const musicButtons = [
  document.getElementById('btn-music'),
  document.getElementById('btn-music-menu'),
].filter(Boolean);

let progress = loadJson(STORAGE_KEY, {});
let settings = loadJson(SETTINGS_KEY, { musicVolume: 0.35, musicMuted: false, sfxMuted: false, unlockAll: false });
audio.setMusicVolume(settings.musicVolume);
audio.musicMuted = Boolean(settings.musicMuted);
audio.sfxMuted = Boolean(settings.sfxMuted);
syncAudioUI();

let state = createGameState(LEVELS[0]);
let currentLevelIdx = 0;
let mode = 'title'; // 'title' | 'levels' | 'playing'
let accumulator = 0;
let lastTs = 0;
let lastWinShown = false;
let lastDeadShown = false;

const keys = new Set();

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function isGameBeaten() {
  const lastLvl = LEVELS[LEVELS.length - 1];
  return Boolean(lastLvl && progress[lastLvl.id]);
}

function syncFinaleButtons() {
  const beaten = isGameBeaten();
  document.getElementById('btn-title-finale')?.classList.toggle('hidden', !beaten);
  document.getElementById('btn-levels-finale')?.classList.toggle('hidden', !beaten);
}

function openFinaleCelebration() {
  const lastLvl = LEVELS[LEVELS.length - 1];
  const saved = progress[lastLvl.id];
  const t = state.level.id === lastLvl.id && state.status === 'won' ? state.time : (saved?.time || 0);
  const g = state.level.id === lastLvl.id && state.status === 'won' ? state.gemsCollected : (saved?.gems || 0);
  const tot = state.level.id === lastLvl.id && state.status === 'won' ? state.gemsTotal : (saved?.total || 0);
  document.getElementById('finale-time').textContent = fmtTime(t);
  document.getElementById('finale-gems').textContent = `${g}/${tot}`;
  hud.classList.add('hidden');
  abilityBar.classList.add('hidden');
  mode = 'finale';
  showOverlay('finale');
  audio.unlock();
  audio.consume([{ type: 'finale' }]);
  triggerTrumpets(5200);
  launchFinaleConfetti();
}

function isLevelUnlocked(idx) {
  if (settings.unlockAll) return true;
  if (idx <= 0) return true;
  const prevLvl = LEVELS[idx - 1];
  return Boolean(prevLvl && progress[prevLvl.id]);
}

function syncUnlockAllButton() {
  const btn = document.getElementById('btn-unlock-all');
  if (!btn) return;
  const allOpen = Boolean(settings.unlockAll);
  btn.textContent = allOpen ? '✓ Все открыты' : '🔓 Открыть все';
  btn.classList.toggle('active', allOpen);
  btn.title = allOpen
    ? 'Нажмите, чтобы вернуть последовательное открытие'
    : 'Открыть все уровни сразу для просмотра';
}

function syncAudioUI() {
  const pct = Math.round(settings.musicVolume * 100);
  for (const sl of musicSliders) sl.value = String(pct);
  for (const btn of musicButtons) {
    btn.classList.toggle('muted', Boolean(settings.musicMuted || settings.musicVolume <= 0));
    btn.textContent = settings.musicMuted || settings.musicVolume <= 0 ? '♫' : '♪';
  }
  const sfxBtn = document.getElementById('btn-mute');
  if (sfxBtn) sfxBtn.textContent = settings.sfxMuted ? '🔇' : '🔊';
}

function getFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
}

function isFullscreenActive() {
  return Boolean(getFullscreenElement() || document.body.classList.contains('pseudo-fullscreen'));
}

let toastTimer = null;
function showToast(msg) {
  let el = document.getElementById('fs-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fs-toast';
    el.className = 'fullscreen-toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function syncFullscreenButtons() {
  const active = isFullscreenActive();
  const hudBtn = document.getElementById('btn-fullscreen');
  const titleBtn = document.getElementById('btn-title-fullscreen');
  const lvlBtn = document.getElementById('btn-levels-fullscreen');
  if (hudBtn) {
    hudBtn.textContent = active ? '⤡' : '⛶';
    hudBtn.title = active ? 'Выйти из полного экрана (F)' : 'Полный экран (F)';
  }
  if (titleBtn) {
    titleBtn.textContent = active ? '⤡ Выйти из полного экрана' : '⛶ Полный экран';
  }
  if (lvlBtn) {
    lvlBtn.textContent = active ? '⤡ Выйти' : '⛶ Полный экран';
  }
}

async function requestFs(el) {
  const fn =
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.mozRequestFullScreen ||
    el.msRequestFullscreen;
  if (!fn) throw new Error('Fullscreen API unavailable');
  return await fn.call(el);
}

async function exitFs() {
  const fn =
    document.exitFullscreen ||
    document.webkitExitFullscreen ||
    document.mozCancelFullScreen ||
    document.msExitFullscreen;
  if (!fn) throw new Error('Exit Fullscreen unavailable');
  return await fn.call(document);
}

async function toggleFullscreen(ev) {
  if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();

  if (getFullscreenElement()) {
    try {
      await exitFs();
    } catch {
      document.body.classList.remove('pseudo-fullscreen');
    }
    document.body.classList.remove('pseudo-fullscreen');
    syncFullscreenButtons();
    return;
  }

  if (document.body.classList.contains('pseudo-fullscreen')) {
    document.body.classList.remove('pseudo-fullscreen');
    syncFullscreenButtons();
    return;
  }

  // Try native Fullscreen API on <html> first, then fallback to #app, then CSS full-viewport mode
  try {
    await requestFs(document.documentElement);
  } catch {
    try {
      await requestFs(document.getElementById('app') || document.body);
    } catch {
      document.body.classList.add('pseudo-fullscreen');
      showToast('Полноэкранный режим включён (F11 для скрытия панели браузера)');
    }
  }
  syncFullscreenButtons();
}

for (const evtName of ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange']) {
  document.addEventListener(evtName, () => {
    if (!getFullscreenElement()) {
      document.body.classList.remove('pseudo-fullscreen');
    }
    syncFullscreenButtons();
  });
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getInput() {
  const p1 = {
    left: keys.has('KeyA'),
    right: keys.has('KeyD'),
    jump: keys.has('KeyW'),
    ability: keys.has('KeyS') || keys.has('ShiftLeft'),
    switch: keys.has('KeyE') || keys.has('KeyQ'),
  };
  const p2 = {
    left: keys.has('ArrowLeft'),
    right: keys.has('ArrowRight'),
    jump: keys.has('ArrowUp'),
    ability: keys.has('ArrowDown') || keys.has('ShiftRight') || keys.has('Space'),
    switch: keys.has('Enter') || keys.has('Slash'),
  };
  return { p1, p2 };
}

function showOverlay(which) {
  overlayTitle.classList.toggle('hidden', which !== 'title');
  overlayLevels.classList.toggle('hidden', which !== 'levels');
  overlayWin.classList.toggle('hidden', which !== 'win');
  overlayDead.classList.toggle('hidden', which !== 'dead');
  overlayFinale.classList.toggle('hidden', which !== 'finale');
  if (which !== 'finale') stopConfetti();
}

function updatePlayerPills() {
  const renderPool = (container, pool, activeEl, playerNum) => {
    container.innerHTML = '';
    for (const el of pool) {
      const m = ELEMENT_META[el];
      const span = document.createElement('span');
      span.className = `pill-el ${el}${activeEl === el ? ' active' : ''}`;
      span.textContent = m.name;
      span.title = `Выбрать: ${m.name}`;
      span.addEventListener('click', () => {
        if (state.activeP1 !== el && state.activeP2 !== el) {
          switchPlayerElement(state, playerNum);
          updatePlayerPills();
        }
      });
      container.appendChild(span);
    }
    if (pool.length > 1) {
      const hint = document.createElement('kbd');
      hint.textContent = playerNum === 1 ? 'E' : 'Enter';
      container.appendChild(hint);
    }
  };
  renderPool(hudP1, state.p1Pool, state.activeP1, 1);
  renderPool(hudP2, state.p2Pool, state.activeP2, 2);

  const renderBar = (el, target) => {
    if (!el) {
      target.textContent = '';
      return;
    }
    const m = ELEMENT_META[el];
    target.innerHTML = `<strong>${m.name}</strong> <kbd>${m.abilityKey}</kbd> ${m.abilityDesc}`;
  };
  renderBar(state.activeP1, barP1);
  renderBar(state.activeP2, barP2);
}

function startLevel(idx) {
  if (!isLevelUnlocked(idx)) return;
  currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
  state = createGameState(LEVELS[currentLevelIdx]);
  audio.setTheme(state.level.theme || 'forest');
  mode = 'playing';
  lastWinShown = false;
  lastDeadShown = false;
  showOverlay(null);
  hud.classList.remove('hidden');
  abilityBar.classList.remove('hidden');
  hudLevelNum.textContent = `${state.level.id}/${LEVELS.length}`;
  hudLevelTitle.textContent = `${state.level.title} · ${getLevelTier(state.level.id).label}`;
  hudGems.textContent = `0/${state.gemsTotal}`;
  hudTime.textContent = '00:00';
  updatePlayerPills();
  renderer.bgLevelKey = null;
}

function getLevelTier(id) {
  if (id >= 46) return { cls: 'extreme', badge: 'ЭКСТРИМ', label: 'Экстрим' };
  if (id >= 26) return { cls: 'hard', badge: 'СЛОЖНО', label: 'Сложный' };
  if (id >= 21) return { cls: 'medium', badge: 'СРЕДНИЙ', label: 'Средний' };
  return { cls: 'easy', badge: 'ЛЁГКИЙ', label: 'Лёгкий' };
}

function getTotalPages() {
  return Math.max(1, Math.ceil(LEVELS.length / LEVELS_PER_PAGE));
}

function goToLevelPage(nextPage, dir = 0) {
  const totalPages = getTotalPages();
  levelPage = Math.max(0, Math.min(totalPages - 1, nextPage));
  renderLevelsGrid(dir);
}

function renderLevelsGrid(slideDir = 0) {
  syncFinaleButtons();
  syncUnlockAllButton();
  const totalPages = getTotalPages();
  levelPage = Math.max(0, Math.min(totalPages - 1, levelPage));
  const start = levelPage * LEVELS_PER_PAGE;
  const end = Math.min(LEVELS.length, start + LEVELS_PER_PAGE);

  levelsGrid.innerHTML = '';
  if (slideDir !== 0) {
    levelsGrid.classList.remove('slide-next', 'slide-prev');
    void levelsGrid.offsetWidth;
    levelsGrid.classList.add(slideDir > 0 ? 'slide-next' : 'slide-prev');
  }

  const firstOpenIdx = LEVELS.findIndex((l, i) => isLevelUnlocked(i) && !progress[l.id]);
  for (let idx = start; idx < end; idx++) {
    const lvl = LEVELS[idx];
    const info = progress[lvl.id];
    const unlocked = isLevelUnlocked(idx);
    const tier = getLevelTier(lvl.id);
    const isCurrent = idx === firstOpenIdx;
    const btn = document.createElement('button');
    btn.className = `lvl-btn ${tier.cls}${info ? ' done' : ''}${unlocked ? '' : ' locked'}${isCurrent ? ' current' : ''}`;
    btn.disabled = !unlocked;
    const dots = lvl.elements.map((e) => `<span class="dot ${e}" title="${ELEMENT_META[e].name}"></span>`).join('');
    btn.innerHTML = `
      ${!unlocked ? '<span class="lvl-lock" title="Сначала пройди предыдущий зал">🔒</span>' : ''}
      <span class="lvl-badge-tier ${tier.cls}">${tier.badge}</span>
      <span class="lvl-num">${lvl.id}</span>
      <span class="lvl-name">${lvl.title}</span>
      <span class="lvl-dots">${dots}</span>
      <span class="lvl-meta">${
        info
          ? `✓ ${info.gems}/${info.total} · ${fmtTime(info.time)}`
          : unlocked
            ? 'Открыт'
            : `🔒 Закрыт`
      }</span>
    `;
    if (unlocked) {
      btn.addEventListener('click', () => {
        audio.unlock();
        startLevel(idx);
      });
    }
    levelsGrid.appendChild(btn);
  }

  const prevBtn = document.getElementById('btn-levels-prev');
  const nextBtn = document.getElementById('btn-levels-next');
  if (prevBtn) prevBtn.disabled = levelPage <= 0;
  if (nextBtn) nextBtn.disabled = levelPage >= totalPages - 1;

  const pageLabel = document.getElementById('levels-page-label');
  if (pageLabel) {
    const firstId = LEVELS[start]?.id ?? start + 1;
    const lastId = LEVELS[end - 1]?.id ?? end;
    pageLabel.textContent = `${firstId}–${lastId} · ${levelPage + 1}/${totalPages}`;
  }

  const dotsWrap = document.getElementById('levels-dots');
  if (dotsWrap) {
    dotsWrap.innerHTML = '';
    for (let p = 0; p < totalPages; p++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `page-dot${p === levelPage ? ' active' : ''}`;
      const pStart = p * LEVELS_PER_PAGE + 1;
      const pEnd = Math.min(LEVELS.length, (p + 1) * LEVELS_PER_PAGE);
      dot.title = `Уровни ${pStart}–${pEnd}`;
      dot.setAttribute('aria-label', `Страница ${p + 1}`);
      dot.addEventListener('click', () => {
        if (p !== levelPage) goToLevelPage(p, p > levelPage ? 1 : -1);
      });
      dotsWrap.appendChild(dot);
    }
  }
}

function openLevelsMenu(jumpToCurrent = true) {
  if (jumpToCurrent) {
    levelPage = Math.floor(Math.max(0, currentLevelIdx) / LEVELS_PER_PAGE);
  }
  renderLevelsGrid(0);
  mode = 'levels';
  hud.classList.add('hidden');
  abilityBar.classList.add('hidden');
  showOverlay('levels');
}

// Music controls
for (const sl of musicSliders) {
  sl.addEventListener('input', (e) => {
    audio.unlock();
    const vol = Number(e.currentTarget.value) / 100;
    settings.musicVolume = vol;
    if (vol > 0 && settings.musicMuted) {
      settings.musicMuted = false;
      audio.musicMuted = false;
    }
    audio.setMusicVolume(vol);
    syncAudioUI();
    saveJson(SETTINGS_KEY, settings);
  });
}

for (const btn of musicButtons) {
  btn.addEventListener('click', () => {
    audio.unlock();
    settings.musicMuted = audio.toggleMusicMute();
    syncAudioUI();
    saveJson(SETTINGS_KEY, settings);
  });
}

// Button listeners
document.getElementById('btn-play').addEventListener('click', () => {
  audio.unlock();
  const nextIdx = LEVELS.findIndex((l, i) => isLevelUnlocked(i) && !progress[l.id]);
  startLevel(nextIdx >= 0 ? nextIdx : 0);
});

document.getElementById('btn-levels').addEventListener('click', () => {
  audio.unlock();
  openLevelsMenu(true);
});

document.getElementById('btn-levels-prev')?.addEventListener('click', () => goToLevelPage(levelPage - 1, -1));
document.getElementById('btn-levels-next')?.addEventListener('click', () => goToLevelPage(levelPage + 1, 1));

document.getElementById('btn-levels-back').addEventListener('click', () => {
  mode = 'title';
  showOverlay('title');
});

document.getElementById('btn-unlock-all')?.addEventListener('click', () => {
  audio.unlock();
  settings.unlockAll = !settings.unlockAll;
  saveJson(SETTINGS_KEY, settings);
  renderLevelsGrid();
  showToast(settings.unlockAll ? 'Все 55 уровней открыты!' : 'Включено последовательное открытие');
});

document.getElementById('btn-menu').addEventListener('click', () => openLevelsMenu(true));

document.getElementById('btn-restart').addEventListener('click', () => startLevel(currentLevelIdx));

document.getElementById('btn-mute').addEventListener('click', () => {
  audio.unlock();
  settings.sfxMuted = audio.toggleMute();
  syncAudioUI();
  saveJson(SETTINGS_KEY, settings);
});

document.getElementById('btn-fullscreen')?.addEventListener('click', toggleFullscreen);
document.getElementById('btn-title-fullscreen')?.addEventListener('click', toggleFullscreen);
document.getElementById('btn-levels-fullscreen')?.addEventListener('click', toggleFullscreen);
syncFullscreenButtons();

document.getElementById('btn-win-retry').addEventListener('click', () => startLevel(currentLevelIdx));
document.getElementById('btn-win-next').addEventListener('click', () => {
  if (currentLevelIdx + 1 < LEVELS.length) {
    startLevel(currentLevelIdx + 1);
  } else {
    openFinaleCelebration();
  }
});

document.getElementById('btn-title-finale')?.addEventListener('click', openFinaleCelebration);
document.getElementById('btn-levels-finale')?.addEventListener('click', openFinaleCelebration);
syncFinaleButtons();

document.getElementById('btn-dead-retry').addEventListener('click', () => startLevel(currentLevelIdx));
document.getElementById('btn-dead-menu').addEventListener('click', () => openLevelsMenu(true));

document.getElementById('btn-finale-boom')?.addEventListener('click', () => {
  audio.unlock();
  audio.consume([{ type: 'finale' }]);
  triggerTrumpets(5200);
  if (confettiCanvas) {
    spawnConfettiBurst(confettiCanvas.width * 0.5, confettiCanvas.height * 0.5, 220, 1.3);
    spawnConfettiBurst(confettiCanvas.width * 0.15, confettiCanvas.height * 0.85, 130, 1.15);
    spawnConfettiBurst(confettiCanvas.width * 0.85, confettiCanvas.height * 0.85, 130, 1.15);
  }
});
document.getElementById('btn-finale-retry')?.addEventListener('click', () => startLevel(LEVELS.length - 1));
document.getElementById('btn-finale-menu')?.addEventListener('click', () => openLevelsMenu(true));

// Scratch the crowned poop!
const poopEl = document.getElementById('finale-poop-svg');
if (poopEl) {
  poopEl.addEventListener('pointerdown', (e) => {
    isScratching = true;
    spawnScratchBurst(e.clientX, e.clientY);
  });
  poopEl.addEventListener('pointermove', (e) => {
    if (isScratching || e.buttons > 0) spawnScratchBurst(e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', () => { isScratching = false; });
}

// Keyboard handling
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);

  if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    toggleFullscreen();
  }

  if (mode === 'levels') {
    if (e.code === 'ArrowRight' && !e.repeat) goToLevelPage(levelPage + 1, 1);
    else if (e.code === 'ArrowLeft' && !e.repeat) goToLevelPage(levelPage - 1, -1);
    else if (e.code === 'Escape') {
      mode = 'title';
      showOverlay('title');
    }
  } else if (mode === 'playing') {
    const isRestartKey =
      e.code === 'Backquote' || e.key === 'ё' || e.key === 'Ё' || e.key === '`' || e.key === '~';
    if (isRestartKey && !e.repeat) {
      startLevel(currentLevelIdx);
    } else if (e.code === 'Escape') {
      openLevelsMenu(true);
    } else if (state.status === 'won' && e.code === 'Enter') {
      if (currentLevelIdx + 1 < LEVELS.length) startLevel(currentLevelIdx + 1);
      else openFinaleCelebration();
    }
  }
});

window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

// Main loop
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const elapsed = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  accumulator += elapsed;

  let prevP1 = state.activeP1;
  let prevP2 = state.activeP2;

  while (accumulator >= DT) {
    if (mode === 'playing') {
      stepGame(state, getInput(), DT);
      audio.consume(state.events);
    } else {
      state.time += DT;
    }
    accumulator -= DT;
  }

  if (mode === 'playing') {
    hudGems.textContent = `${state.gemsCollected}/${state.gemsTotal}`;
    hudTime.textContent = fmtTime(state.time);
    if (prevP1 !== state.activeP1 || prevP2 !== state.activeP2) {
      updatePlayerPills();
    }

    if (state.status === 'won' && !lastWinShown && state.winTimer > 0.35) {
      lastWinShown = true;
      const lvlId = state.level.id;
      const prev = progress[lvlId];
      if (!prev || state.gemsCollected > prev.gems || (state.gemsCollected === prev.gems && state.time < prev.time)) {
        progress[lvlId] = {
          gems: state.gemsCollected,
          total: state.gemsTotal,
          time: state.time,
        };
        saveJson(STORAGE_KEY, progress);
      }
      syncFinaleButtons();
      document.getElementById('win-title').textContent =
        currentLevelIdx + 1 === LEVELS.length ? `Все ${LEVELS.length} залов пройдены!` : `Зал ${lvlId} пройден!`;
      document.getElementById('win-subtitle').textContent = state.level.title;
      document.getElementById('win-time').textContent = fmtTime(state.time);
      document.getElementById('win-gems').textContent = `${state.gemsCollected}/${state.gemsTotal}`;
      document.getElementById('btn-win-next').textContent =
        currentLevelIdx + 1 < LEVELS.length ? 'Следующий зал' : '👑 Поздравляю!';
      showOverlay('win');
    }

    if (state.status === 'dead' && !lastDeadShown && state.deadTimer > 0.45) {
      lastDeadShown = true;
      document.getElementById('dead-reason').textContent = state.deadReason;
      showOverlay('dead');
    }
  }

  renderer.render(state);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
