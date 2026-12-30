export const TILE = 40;
export const COLS = 28;
export const ROWS = 16;
export const WIDTH = COLS * TILE;   // 1120
export const HEIGHT = ROWS * TILE;  // 640

export const DT = 1 / 60;
export const GRAVITY = 1350;
export const MAX_FALL = 680;
export const GLIDE_FALL = 120;

export const COYOTE_TIME = 0.12;
export const JUMP_BUFFER = 0.12;

export const PLAYER_W = 24;
export const PLAYER_H = 34;

export const BOX_SIZE = 32;

export const ELEMENT_META = {
  fire: {
    id: 'fire',
    name: 'Огонь',
    player: 1,
    color: '#ff5d28',
    light: '#ffd166',
    dark: '#8f1f0c',
    gemColor: '#ff4f24',
    gemHighlight: '#ffe07d',
    speed: 208,
    jumpVy: -520,
    doubleJumpVy: 0,
    maxJumps: 1,
    safePool: 'lava',
    abilityName: 'Искра',
    abilityKey: 'S',
    abilityDesc: 'Рывок • Зажигает жаровни • Топит лёд',
    switchKey: 'E',
    moveKeys: 'W A D',
  },
  water: {
    id: 'water',
    name: 'Вода',
    player: 2,
    color: '#2cb8ff',
    light: '#9beeff',
    dark: '#0f4c81',
    gemColor: '#28b4ff',
    gemHighlight: '#d4f6ff',
    speed: 205,
    jumpVy: -518,
    doubleJumpVy: 0,
    maxJumps: 1,
    safePool: 'water',
    abilityName: 'Волна',
    abilityKey: '↓',
    abilityDesc: 'Всплеск • Наполняет чаши • Тушит огонь',
    switchKey: 'Enter',
    moveKeys: '↑ ← →',
  },
  earth: {
    id: 'earth',
    name: 'Земля',
    player: 1,
    color: '#c98842',
    light: '#f0c66c',
    dark: '#4e351e',
    gemColor: '#e8b53a',
    gemHighlight: '#fff1ad',
    speed: 180,
    jumpVy: -505,
    doubleJumpVy: 0,
    maxJumps: 1,
    safePool: 'mud',
    abilityName: 'Подъём',
    abilityKey: 'S',
    abilityDesc: 'Поднимает колонны • Толкает валуны • Идёт по трясине',
    switchKey: 'E',
    moveKeys: 'W A D',
  },
  air: {
    id: 'air',
    name: 'Воздух',
    player: 2,
    color: '#c8def5',
    light: '#f4fbff',
    dark: '#5e7fa3',
    gemColor: '#d9ecff',
    gemHighlight: '#ffffff',
    speed: 222,
    jumpVy: -535,
    doubleJumpVy: -495,
    maxJumps: 2,
    safePool: 'none',
    abilityName: 'Порыв',
    abilityKey: '↓',
    abilityDesc: 'Двойной прыжок • Парение • Крутит флюгеры',
    switchKey: 'Enter',
    moveKeys: '↑ ← →',
  },
};

export const GROUP_COLORS = {
  amber:   { main: '#e8a838', light: '#ffe18f', dark: '#6d4512' },
  teal:    { main: '#2ec4b6', light: '#9bf6ed', dark: '#115852' },
  violet:  { main: '#9b6ee8', light: '#dcc6ff', dark: '#3f236b' },
  coral:   { main: '#e85d75', light: '#ffb8c4', dark: '#6e1e2c' },
  emerald: { main: '#52c77c', light: '#aef5c8', dark: '#1c5c34' },
  sky:     { main: '#57a8ff', light: '#bddcff', dark: '#1d4978' },
};

export const ENEMY_TYPES = {
  beetle: { id: 'beetle', name: 'Жук-страж', w: 28, h: 20, speed: 62, hp: 1, color: '#a33246', accent: '#ff7d6b' },
  bat:    { id: 'bat',    name: 'Тень-летун', w: 30, h: 22, speed: 78, hp: 1, color: '#6b3fa0', accent: '#d6a4ff' },
  golem:  { id: 'golem',  name: 'Каменный страж', w: 32, h: 36, speed: 40, hp: 2, color: '#6c6458', accent: '#ff9b38' },
  totem:  { id: 'totem',  name: 'Тотем', w: 28, h: 34, speed: 0, hp: 1, color: '#5c4934', accent: '#ff5240' },
};

export const PORTAL_COLORS = {
  cyan:   { main: '#2ad4ff', light: '#d6f7ff', dark: '#0e5b73' },
  pink:   { main: '#ff5ca8', light: '#ffd4ea', dark: '#731842' },
  purple: { main: '#b266ff', light: '#ebd4ff', dark: '#461a73' },
  violet: { main: '#b266ff', light: '#ebd4ff', dark: '#461a73' },
  gold:   { main: '#ffcc33', light: '#fff2b8', dark: '#75530c' },
  lime:   { main: '#6bf04c', light: '#ddffd4', dark: '#226614' },
};

export const BUMPER_COLORS = {
  emerald: { main: '#3de08a', light: '#d1ffe6', dark: '#105731' },
  gold:    { main: '#ffc938', light: '#fff2ba', dark: '#6e4c0b' },
  cyan:    { main: '#2ad4ff', light: '#d6f7ff', dark: '#0e5b73' },
  pink:    { main: '#ff5ca8', light: '#ffd4ea', dark: '#731842' },
};

export const PHASE_COLORS = {
  violet: { main: '#a86bff', light: '#e8d6ff', dark: '#3e1c73' },
  amber:  { main: '#f5a833', light: '#ffecb8', dark: '#6b4209' },
  cyan:   { main: '#33ccf5', light: '#d1f6ff', dark: '#0d5166' },
};

export const ABILITY_REACH = {
  fire: 90,
  water: 92,
  earth: 128,
  air: 215,
};

export const STUN_DURATION = {
  air: 4.2,
  earth: 4.8,
  boulder: 4.0,
};

export const GRAVITY_ZONE_COLOR = {
  fill: 'rgba(124, 92, 255, 0.14)',
  edge: 'rgba(182, 160, 255, 0.55)',
  star: '#e4d6ff',
};
