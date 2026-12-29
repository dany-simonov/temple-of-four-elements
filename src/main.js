import { DT, ELEMENT_META } from './constants.js';
import { createGameState, stepGame, switchPlayerElement } from './engine.js';
import { TempleRenderer } from './renderer.js';
import { TempleAudio } from './audio.js';
import { LEVELS } from './levels/index.js';

const STORAGE_KEY = 'temple4_progress_v1';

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
const levelsGrid = document.getElementById('levels-grid');

let progress = loadProgress();
let state = createGameState(LEVELS[0]);
let currentLevelIdx = 0;
let mode = 'title'; // 'title' | 'levels' | 'playing'
let accumulator = 0;
let lastTs = 0;
let lastWinShown = false;
let lastDeadShown = false;

const keys = new Set();

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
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
  currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
  state = createGameState(LEVELS[currentLevelIdx]);
  mode = 'playing';
  lastWinShown = false;
  lastDeadShown = false;
  showOverlay(null);
  hud.classList.remove('hidden');
  abilityBar.classList.remove('hidden');
  hudLevelNum.textContent = `${state.level.id}/20`;
  hudLevelTitle.textContent = state.level.title;
  hudGems.textContent = `0/${state.gemsTotal}`;
  hudTime.textContent = '00:00';
  updatePlayerPills();
  renderer.bgLevelKey = null;
}

function renderLevelsGrid() {
  levelsGrid.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const info = progress[lvl.id];
    const btn = document.createElement('button');
    btn.className = `lvl-btn${info ? ' done' : ''}`;
    const dots = lvl.elements.map((e) => `<span class="dot ${e}" title="${ELEMENT_META[e].name}"></span>`).join('');
    btn.innerHTML = `
      <span class="lvl-num">${lvl.id}</span>
      <span class="lvl-name">${lvl.title}</span>
      <span class="lvl-dots">${dots}</span>
      <span class="lvl-meta">${info ? `◆ ${info.gems}/${info.total} · ${fmtTime(info.time)}` : 'Не пройден'}</span>
    `;
    btn.addEventListener('click', () => {
      audio.unlock();
      startLevel(idx);
    });
    levelsGrid.appendChild(btn);
  });
}

// Button listeners
document.getElementById('btn-play').addEventListener('click', () => {
  audio.unlock();
  // Start at first uncompleted level, or 1
  const nextIdx = LEVELS.findIndex((l) => !progress[l.id]);
  startLevel(nextIdx >= 0 ? nextIdx : 0);
});

document.getElementById('btn-levels').addEventListener('click', () => {
  audio.unlock();
  renderLevelsGrid();
  mode = 'levels';
  showOverlay('levels');
});

document.getElementById('btn-levels-back').addEventListener('click', () => {
  mode = 'title';
  showOverlay('title');
});

document.getElementById('btn-menu').addEventListener('click', () => {
  renderLevelsGrid();
  mode = 'levels';
  hud.classList.add('hidden');
  abilityBar.classList.add('hidden');
  showOverlay('levels');
});

document.getElementById('btn-restart').addEventListener('click', () => {
  startLevel(currentLevelIdx);
});

document.getElementById('btn-mute').addEventListener('click', (e) => {
  audio.unlock();
  const muted = audio.toggleMute();
  e.currentTarget.textContent = muted ? '🔇' : '🔊';
});

document.getElementById('btn-win-retry').addEventListener('click', () => startLevel(currentLevelIdx));
document.getElementById('btn-win-next').addEventListener('click', () => {
  if (currentLevelIdx + 1 < LEVELS.length) {
    startLevel(currentLevelIdx + 1);
  } else {
    renderLevelsGrid();
    mode = 'levels';
    hud.classList.add('hidden');
    abilityBar.classList.add('hidden');
    showOverlay('levels');
  }
});

document.getElementById('btn-dead-retry').addEventListener('click', () => startLevel(currentLevelIdx));
document.getElementById('btn-dead-menu').addEventListener('click', () => {
  renderLevelsGrid();
  mode = 'levels';
  hud.classList.add('hidden');
  abilityBar.classList.add('hidden');
  showOverlay('levels');
});

// Keyboard handling
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);

  if (mode === 'playing') {
    if (e.code === 'KeyR') {
      startLevel(currentLevelIdx);
    } else if (e.code === 'Escape') {
      renderLevelsGrid();
      mode = 'levels';
      hud.classList.add('hidden');
      abilityBar.classList.add('hidden');
      showOverlay('levels');
    } else if (state.status === 'won' && e.code === 'Enter') {
      if (currentLevelIdx + 1 < LEVELS.length) startLevel(currentLevelIdx + 1);
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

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
      // Gentle background animation on title/menu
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
        saveProgress();
      }
      document.getElementById('win-title').textContent =
        currentLevelIdx + 1 === LEVELS.length ? 'Храм пройден! Поздравляем!' : `Зал ${lvlId} пройден!`;
      document.getElementById('win-subtitle').textContent = state.level.title;
      document.getElementById('win-time').textContent = fmtTime(state.time);
      document.getElementById('win-gems').textContent = `${state.gemsCollected}/${state.gemsTotal}`;
      document.getElementById('btn-win-next').textContent =
        currentLevelIdx + 1 < LEVELS.length ? 'Следующий зал' : 'К списку залов';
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
