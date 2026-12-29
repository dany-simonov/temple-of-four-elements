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

export const ELEMENTS = ['fire', 'water', 'earth', 'air'];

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

export const TILE_CHAR = {
  EMPTY: '.',
  STONE: '#',
  LAVA: 'L',
  WATER: 'W',
  MUD: 'M',
  ACID: 'A',
};

export const POOL_TYPES = new Set(['lava', 'water', 'mud', 'acid']);

export const ABILITY_REACH = {
  fire: 84,
  water: 86,
  earth: 120,
  air: 210,
};

export const LEVEL_SCHEMA_INFO = `
Tile coordinates (col, row) are 0-indexed inside 28x16 grid.
Grid strings: 16 strings of length 28:
  '#' = solid stone
  '.' = empty air
  'L' = lava pool (safe: fire)
  'W' = water pool (safe: water)
  'M' = mud/spike pit (safe: earth)
  'A' = acid pool (fatal to all)
`;
