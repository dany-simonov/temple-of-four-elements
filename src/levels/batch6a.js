export const BATCH_6A = [
  {
    id: 26,
    title: 'Порталы Бездны',
    subtitle: 'Парные порталы, пружины и стражи над кислотной и водной безднами',
    theme: 'sky',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 12, row: 12, facing: -1 },
      earth: { col: 13, row: 12, facing: -1 },
      water: { col: 14, row: 12, facing: 1 },
      air:   { col: 15, row: 12, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 3 },
      { element: 'earth', col: 13, row: 3 },
      { element: 'water', col: 14, row: 3 },
      { element: 'air',   col: 15, row: 3 },
    ],
    //        0         1         2
    //        0123456789012345678901234567
    grid: [
      '############################', // 0
      '#........###....##.........#', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#######..##########..#######', // 4
      '#..........................#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '###########......###########', // 8
      '#..........................#', // 9
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '######.....######.....######', // 13
      '######AAAAA######WWWWW######', // 14
      '############################', // 15
    ],
    gems: [
      { element: 'fire',  col: 2,  row: 11 },
      { element: 'fire',  col: 8,  row: 9 },
      { element: 'fire',  col: 23, row: 6 },
      { element: 'fire',  col: 12, row: 2 },
      { element: 'water', col: 25, row: 11 },
      { element: 'water', col: 19, row: 9 },
      { element: 'water', col: 4,  row: 6 },
      { element: 'water', col: 14, row: 2 },
      { element: 'earth', col: 4,  row: 12 },
      { element: 'earth', col: 21, row: 6 },
      { element: 'earth', col: 10, row: 6 },
      { element: 'earth', col: 13, row: 2 },
      { element: 'air',   col: 13, row: 6 },
      { element: 'air',   col: 1,  row: 5 },
      { element: 'air',   col: 26, row: 2 },
      { element: 'air',   col: 15, row: 2 },
    ],
    torches: [
      { col: 11, row: 11 },
      { col: 16, row: 11 },
      { col: 3,  row: 11 },
      { col: 24, row: 11 },
      { col: 6,  row: 6 },
      { col: 21, row: 6 },
      { col: 6,  row: 2 },
      { col: 21, row: 2 },
    ],
    hints: [
      { col: 14, row: 10, text: 'Пружины над бездной', sub: 'Кислота слева, вода справа — прыгайте через пропасти' },
      { col: 5.2, row: 10.2, text: 'Перекрёстные порталы', sub: 'Бирюзовый и розовый порталы меняют крылья местами' },
      { col: 14, row: 6.2, text: 'Вихрь и стражи', sub: 'Огонь (S) и Вода (↓) побеждают врагов, Воздух и Земля оглушают' },
      { col: 14, row: 1,  text: 'Пять печатей неба', sub: 'Активируйте все механизмы, чтобы открыть врата святилища' },
    ],
    portals: [
      { col: 1,  row: 12, pair: 'a', color: 'cyan' },
      { col: 25, row: 7,  pair: 'a', color: 'cyan' },
      { col: 26, row: 12, pair: 'b', color: 'pink' },
      { col: 2,  row: 7,  pair: 'b', color: 'pink' },
    ],
    springs: [
      { col: 11, row: 12, dir: 'left',  power: 0.90 },
      { col: 16, row: 12, dir: 'right', power: 0.90 },
      { col: 8,  row: 7,  dir: 'up',    power: 1.12 },
      { col: 19, row: 7,  dir: 'up',    power: 1.12 },
    ],
    windZones: [
      { col: 12, row: 5, w: 4, h: 6, dir: 'up', power: 1.05 },
      { col: 1,  row: 5, w: 1, h: 2, dir: 'up', power: 1.05 },
    ],
    windSwitches: [
      { col: 14, row: 5, group: 'sky' },
    ],
    braziers: [
      { col: 3, row: 12, group: 'coral' },
    ],
    basins: [
      { col: 24, row: 12, group: 'teal' },
    ],
    levers: [
      { col: 6, row: 7, group: 'amber', on: false },
    ],
    boxes: [
      { col: 23, row: 7, heavy: true },
    ],
    plates: [
      { col: 21, row: 7, group: 'emerald', heavy: true },
    ],
    enemies: [
      { type: 'beetle', col: 3,  row: 12, minCol: 2,  maxCol: 3,  dir: -1 },
      { type: 'beetle', col: 24, row: 12, minCol: 24, maxCol: 25, dir: 1 },
      { type: 'bat',    col: 8,  row: 12, minCol: 6,  maxCol: 10, dir: -1, speed: 70 },
      { type: 'bat',    col: 19, row: 12, minCol: 17, maxCol: 21, dir: 1,  speed: 70 },
      { type: 'beetle', col: 5,  row: 7,  minCol: 4,  maxCol: 7,  dir: 1 },
      { type: 'beetle', col: 20, row: 7,  minCol: 17, maxCol: 22, dir: -1 },
      { type: 'bat',    col: 13, row: 6,  minCol: 11, maxCol: 16, dir: 1,  speed: 68 },
    ],
    gates: [
      { col: 9,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 10, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 11, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 16, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 17, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
    ],
  },

  {
    id: 27,
    title: 'Катящийся Гром',
    subtitle: 'Тяжёлые валуны, каменные стражи и подъёмные колонны над топью',
    theme: 'swamp',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 11, row: 12, facing: -1 },
      earth: { col: 12, row: 12, facing: -1 },
      water: { col: 14, row: 12, facing: 1 },
      air:   { col: 15, row: 12, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 4 },
      { element: 'earth', col: 13, row: 4 },
      { element: 'water', col: 14, row: 4 },
      { element: 'air',   col: 15, row: 4 },
    ],
    //        0         1         2
    //        0123456789012345678901234567
    grid: [
      '############################', // 0
      '#..........................#', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#..........................#', // 4
      '#..######################..#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '#..........................#', // 8
      '#.##########....##########.#', // 9
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '####..#...######...#..######', // 13
      '####MM#MMM######MMM#MM######', // 14
      '############################', // 15
    ],
    gems: [
      { element: 'fire',  col: 3,  row: 11 },
      { element: 'fire',  col: 6,  row: 8 },
      { element: 'fire',  col: 7,  row: 3 },
      { element: 'fire',  col: 12, row: 3 },
      { element: 'water', col: 23, row: 11 },
      { element: 'water', col: 21, row: 8 },
      { element: 'water', col: 20, row: 3 },
      { element: 'water', col: 14, row: 3 },
      { element: 'earth', col: 7,  row: 12 },
      { element: 'earth', col: 19, row: 12 },
      { element: 'earth', col: 4,  row: 3 },
      { element: 'earth', col: 13, row: 3 },
      { element: 'air',   col: 12, row: 7 },
      { element: 'air',   col: 23, row: 3 },
      { element: 'air',   col: 15, row: 2 },
      { element: 'air',   col: 16, row: 7 },
    ],
    torches: [
      { col: 1,  row: 11 },
      { col: 10, row: 11 },
      { col: 17, row: 11 },
      { col: 26, row: 11 },
      { col: 5,  row: 7 },
      { col: 22, row: 7 },
      { col: 5,  row: 3 },
      { col: 22, row: 3 },
    ],
    hints: [
      { col: 13, row: 10, text: 'Колонны Земли', sub: 'Нажмите S за Землю, чтобы поднять лифты к валунам' },
      { col: 7.5, row: 3,  text: 'Тяжёлый валун', sub: 'Толкайте или бейте (S) валун — он оглушит стража и нажмёт плиту' },
      { col: 21, row: 3,  text: 'Катящийся гром', sub: 'Воздух (↓) разгоняет лёгкий валун сквозь жука на плиту' },
    ],
    earthBlocks: [
      { col: 12, row: 13, w: 4, h: 1, rise: 4 },
      { col: 1,  row: 9,  w: 1, h: 1, rise: 4 },
      { col: 26, row: 9,  w: 1, h: 1, rise: 4 },
    ],
    boxes: [
      { col: 3,  row: 4, heavy: true,  rolling: true },
      { col: 24, row: 4, heavy: false, rolling: true },
      { col: 10, row: 8, heavy: false, rolling: true },
    ],
    plates: [
      { col: 8,  row: 4, group: 'emerald', heavy: true },
      { col: 18, row: 4, group: 'amber',   heavy: false },
    ],
    braziers: [
      { col: 2, row: 12, group: 'coral' },
    ],
    basins: [
      { col: 25, row: 12, group: 'teal' },
    ],
    levers: [
      { col: 6, row: 8, group: 'violet', on: false },
    ],
    enemies: [
      { type: 'golem',  col: 6,  row: 4,  minCol: 5,  maxCol: 7,  dir: -1, speed: 38 },
      { type: 'beetle', col: 21, row: 4,  minCol: 19, maxCol: 22, dir: 1,  speed: 58 },
      { type: 'golem',  col: 4,  row: 8,  minCol: 3,  maxCol: 8,  dir: 1,  speed: 36 },
      { type: 'beetle', col: 20, row: 8,  minCol: 18, maxCol: 23, dir: -1, speed: 60 },
      { type: 'beetle', col: 1,  row: 12, minCol: 1,  maxCol: 3,  dir: 1,  speed: 50 },
    ],
    gates: [
      { col: 9,  row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 10, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 11, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 16, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 17, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
    ],
  },

  {
    id: 28,
    title: 'Хрупкий Путь',
    subtitle: 'Осыпающиеся мосты, пружины, стреляющие тотемы и барьеры стихий',
    theme: 'ember',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 12, row: 12, facing: -1 },
      earth: { col: 13, row: 12, facing: -1 },
      water: { col: 14, row: 12, facing: 1 },
      air:   { col: 15, row: 12, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 3 },
      { element: 'earth', col: 13, row: 3 },
      { element: 'water', col: 14, row: 3 },
      { element: 'air',   col: 15, row: 3 },
    ],
    //        0         1         2
    //        0123456789012345678901234567
    grid: [
      '############################', // 0
      '#........###....##.........#', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '###......##########......###', // 4
      '#..........................#', // 5
      '#............##............#', // 6
      '#............##............#', // 7
      '####....###..##..###....####', // 8
      '#..........................#', // 9
      '####....................####', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '####.......######.......####', // 13
      '####LLLLLLL######AAAAAAA####', // 14
      '############################', // 15
    ],
    gems: [
      { element: 'fire',  col: 2,  row: 12 },
      { element: 'fire',  col: 6,  row: 11 },
      { element: 'fire',  col: 9,  row: 7 },
      { element: 'fire',  col: 12, row: 2 },
      { element: 'water', col: 25, row: 12 },
      { element: 'water', col: 21, row: 11 },
      { element: 'water', col: 18, row: 7 },
      { element: 'water', col: 14, row: 2 },
      { element: 'earth', col: 5,  row: 7 },
      { element: 'earth', col: 21, row: 7 },
      { element: 'earth', col: 6,  row: 2 },
      { element: 'earth', col: 13, row: 2 },
      { element: 'air',   col: 1,  row: 6 },
      { element: 'air',   col: 26, row: 6 },
      { element: 'air',   col: 20, row: 2 },
      { element: 'air',   col: 15, row: 2 },
    ],
    torches: [
      { col: 11, row: 11 },
      { col: 16, row: 11 },
      { col: 2,  row: 11 },
      { col: 25, row: 11 },
      { col: 9,  row: 6 },
      { col: 18, row: 6 },
      { col: 10, row: 2 },
      { col: 17, row: 2 },
    ],
    hints: [
      { col: 14, row: 10, text: 'Хрупкие плиты', sub: 'Не задерживайтесь — мост осыпается и восстанавливается' },
      { col: 5.2, row: 11, text: 'Лёд и пламя', sub: 'Огонь топит лёд (S), Вода тушит огонь (↓)' },
      { col: 6,  row: 6,  text: 'Стреляющие тотемы', sub: 'Прыгайте через заряды или уничтожьте тотемы Огнём и Водой' },
      { col: 14, row: 1,  text: 'Прыжок веры', sub: 'Через последние хрупкие плиты к четырём вратам' },
    ],
    crumblePlatforms: [
      { col: 8,  row: 13, w: 2, delay: 0.55, respawn: 2.8 },
      { col: 5,  row: 13, w: 2, delay: 0.55, respawn: 2.8 },
      { col: 18, row: 13, w: 2, delay: 0.55, respawn: 2.8 },
      { col: 21, row: 13, w: 2, delay: 0.55, respawn: 2.8 },
      { col: 4,  row: 8,  w: 2, delay: 0.55, respawn: 2.6 },
      { col: 6,  row: 8,  w: 2, delay: 0.55, respawn: 2.6 },
      { col: 20, row: 8,  w: 2, delay: 0.55, respawn: 2.6 },
      { col: 22, row: 8,  w: 2, delay: 0.55, respawn: 2.6 },
      { col: 4,  row: 4,  w: 2, delay: 0.5,  respawn: 2.6 },
      { col: 7,  row: 4,  w: 2, delay: 0.5,  respawn: 2.6 },
      { col: 19, row: 4,  w: 2, delay: 0.5,  respawn: 2.6 },
      { col: 22, row: 4,  w: 2, delay: 0.5,  respawn: 2.6 },
    ],
    springs: [
      { col: 11, row: 12, dir: 'up', power: 1.12 },
      { col: 16, row: 12, dir: 'up', power: 1.12 },
      { col: 3,  row: 7,  dir: 'up', power: 1.12 },
      { col: 24, row: 7,  dir: 'up', power: 1.12 },
    ],
    iceBlocks: [
      { col: 3, row: 11, w: 1, h: 2 },
    ],
    fireWalls: [
      { col: 24, row: 11, w: 1, h: 2 },
    ],
    braziers: [
      { col: 1, row: 12, group: 'coral' },
    ],
    basins: [
      { col: 26, row: 12, group: 'teal' },
    ],
    levers: [
      { col: 10, row: 7, group: 'amber', on: false },
    ],
    windSwitches: [
      { col: 17, row: 6, group: 'sky' },
    ],
    enemies: [
      { type: 'totem', col: 1,  row: 7, fireDir: 'right', fireRate: 2.8, initialDelay: 2.6 },
      { type: 'totem', col: 26, row: 7, fireDir: 'left',  fireRate: 2.8, initialDelay: 2.8 },
      { type: 'bat',   col: 6,  row: 5, minCol: 3,  maxCol: 10, dir: 1,  speed: 74 },
      { type: 'bat',   col: 21, row: 5, minCol: 17, maxCol: 24, dir: -1, speed: 74 },
      { type: 'bat',   col: 7,  row: 2, minCol: 4,  maxCol: 9,  dir: -1, speed: 68 },
    ],
    gates: [
      { col: 10, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 11, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 16, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 17, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
    ],
  },

  {
    id: 29,
    title: 'Цитадель Стражей',
    subtitle: 'Крепость четырёх видов врагов, перекрёстных врат и портальной поддержки',
    theme: 'forest',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 12, row: 12, facing: -1 },
      earth: { col: 13, row: 12, facing: -1 },
      water: { col: 14, row: 12, facing: 1 },
      air:   { col: 15, row: 12, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 3 },
      { element: 'earth', col: 13, row: 3 },
      { element: 'water', col: 14, row: 3 },
      { element: 'air',   col: 15, row: 3 },
    ],
    //        0         1         2
    //        0123456789012345678901234567
    grid: [
      '############################', // 0
      '#........###....##.........#', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '###..##################..###', // 4
      '#............##............#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '############.##.############', // 8
      '#..........................#', // 9
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '############################', // 13
      '############################', // 14
      '############################', // 15
    ],
    gems: [
      { element: 'fire',  col: 4,  row: 12 },
      { element: 'fire',  col: 8,  row: 6 },
      { element: 'fire',  col: 18, row: 6 },
      { element: 'fire',  col: 12, row: 2 },
      { element: 'water', col: 23, row: 12 },
      { element: 'water', col: 19, row: 6 },
      { element: 'water', col: 8,  row: 3 },
      { element: 'water', col: 14, row: 2 },
      { element: 'earth', col: 25, row: 12 },
      { element: 'earth', col: 6,  row: 6 },
      { element: 'earth', col: 18, row: 3 },
      { element: 'earth', col: 13, row: 2 },
      { element: 'air',   col: 3,  row: 5 },
      { element: 'air',   col: 23, row: 5 },
      { element: 'air',   col: 25, row: 2 },
      { element: 'air',   col: 15, row: 2 },
    ],
    torches: [
      { col: 11, row: 11 },
      { col: 16, row: 11 },
      { col: 2,  row: 11 },
      { col: 25, row: 11 },
      { col: 4,  row: 6 },
      { col: 23, row: 6 },
      { col: 7,  row: 2 },
      { col: 20, row: 2 },
    ],
    hints: [
      { col: 14, row: 10, text: 'Два крыла крепости', sub: 'Огонь зажигает жаровню слева, Земля давит плиту справа' },
      { col: 10, row: 10, text: 'Порталы в бастионы', sub: 'Огонь и Вода чистят верхние залы для остальных стихий' },
      { col: 6,  row: 5,  text: 'Все четыре стража', sub: 'Жук, голем, летун и тотем охраняют ключи цитадели' },
      { col: 14, row: 1,  text: 'Зал Четырёх Врат', sub: 'Все стихии соединяются на вершине крепости' },
    ],
    portals: [
      { col: 10, row: 12, pair: 'a', color: 'cyan' },
      { col: 1,  row: 7,  pair: 'a', color: 'cyan' },
      { col: 17, row: 12, pair: 'b', color: 'pink' },
      { col: 26, row: 7,  pair: 'b', color: 'pink' },
    ],
    springs: [
      { col: 4,  row: 7, dir: 'up', power: 1.12 },
    ],
    windZones: [
      { col: 23, row: 2, w: 2, h: 6, dir: 'up', power: 1.05 },
    ],
    braziers: [
      { col: 2, row: 12, group: 'coral' },
    ],
    boxes: [
      { col: 24, row: 12, heavy: true },
    ],
    plates: [
      { col: 26, row: 12, group: 'emerald', heavy: true },
    ],
    levers: [
      { col: 9, row: 7, group: 'violet', on: false },
    ],
    basins: [
      { col: 19, row: 7, group: 'teal' },
    ],
    windSwitches: [
      { col: 23, row: 5, group: 'sky' },
    ],
    enemies: [
      { type: 'beetle', col: 5,  row: 12, minCol: 3,  maxCol: 7,  dir: -1, speed: 60 },
      { type: 'golem',  col: 21, row: 12, minCol: 20, maxCol: 23, dir: 1,  speed: 40 },
      { type: 'totem',  col: 10, row: 7,  fireDir: 'left',  fireRate: 2.7, initialDelay: 2.5 },
      { type: 'totem',  col: 17, row: 7,  fireDir: 'right', fireRate: 2.7, initialDelay: 2.5 },
      { type: 'bat',    col: 3,  row: 5,  minCol: 2,  maxCol: 6,  dir: 1,  speed: 72 },
      { type: 'bat',    col: 22, row: 5,  minCol: 20, maxCol: 25, dir: -1, speed: 72 },
      { type: 'beetle', col: 7,  row: 3,  minCol: 5,  maxCol: 8,  dir: 1,  speed: 56 },
    ],
    gates: [
      { col: 6,  row: 6, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 21, row: 6, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 10, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 11, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 16, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
      { col: 17, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
    ],
  },

  {
    id: 30,
    title: 'Лабиринт Порталов',
    subtitle: 'Три пары порталов, телепорт валунов на плиты и перевёрнутые врата',
    theme: 'sky',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 12, row: 12, facing: -1 },
      earth: { col: 13, row: 12, facing: -1 },
      water: { col: 14, row: 12, facing: 1 },
      air:   { col: 15, row: 12, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 3 },
      { element: 'earth', col: 13, row: 3 },
      { element: 'water', col: 14, row: 3 },
      { element: 'air',   col: 15, row: 3 },
    ],
    //        0         1         2
    //        0123456789012345678901234567
    grid: [
      '############################', // 0
      '#........###....###........#', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#..###################..#..#', // 4
      '#..........................#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '############..############.#', // 8
      '#.......#..........#.......#', // 9
      '#.......#..........#.......#', // 10
      '#.......#..........#.......#', // 11
      '#.......#..........#.......#', // 12
      '############################', // 13
      '############################', // 14
      '############################', // 15
    ],
    gems: [
      { element: 'fire',  col: 20, row: 12 },
      { element: 'fire',  col: 5,  row: 6 },
      { element: 'fire',  col: 12, row: 2 },
      { element: 'water', col: 22, row: 12 },
      { element: 'water', col: 19, row: 6 },
      { element: 'water', col: 14, row: 2 },
      { element: 'earth', col: 4,  row: 12 },
      { element: 'earth', col: 7,  row: 12 },
      { element: 'earth', col: 13, row: 2 },
      { element: 'air',   col: 2,  row: 5 },
      { element: 'air',   col: 23, row: 5 },
      { element: 'air',   col: 15, row: 2 },
    ],
    torches: [
      { col: 11, row: 11 },
      { col: 16, row: 11 },
      { col: 3,  row: 11 },
      { col: 24, row: 11 },
      { col: 6,  row: 6 },
      { col: 21, row: 6 },
      { col: 8,  row: 2 },
      { col: 20, row: 2 },
    ],
    hints: [
      { col: 14, row: 10, text: 'Три пары порталов', sub: 'Бирюзовый и розовый ведут на галереи с валунами' },
      { col: 7,  row: 5,  text: 'Телепорт валуна', sub: 'Катите тяжёлый валун в золотой портал — он упадёт прямо на плиту!' },
      { col: 21, row: 10, text: 'Перевёрнутые врата', sub: 'Сначала зажгите жаровню и чашу, затем дёрните фиолетовый рычаг' },
      { col: 14, row: 1,  text: 'Финал испытания!', sub: 'Шесть печатей Лабиринта Порталов открыты' },
    ],
    portals: [
      { col: 10, row: 12, pair: 'a', color: 'cyan' },
      { col: 3,  row: 7,  pair: 'a', color: 'cyan' },
      { col: 17, row: 12, pair: 'b', color: 'pink' },
      { col: 25, row: 7,  pair: 'b', color: 'pink' },
      { col: 10, row: 7,  pair: 'c', color: 'gold' },
      { col: 2,  row: 12, pair: 'c', color: 'gold' },
    ],
    springs: [
      { col: 1,  row: 7,  dir: 'up', power: 1.15 },
      { col: 26, row: 12, dir: 'up', power: 1.15 },
    ],
    windZones: [
      { col: 1,  row: 2, w: 2, h: 6, dir: 'up',   power: 1.05 },
      { col: 22, row: 2, w: 2, h: 6, dir: 'up',   power: 1.05 },
      { col: 17, row: 5, w: 5, h: 2, dir: 'left', power: 0.72 },
    ],
    boxes: [
      { col: 5,  row: 7, heavy: true,  rolling: true },
      { col: 23, row: 7, heavy: false, rolling: true },
    ],
    plates: [
      { col: 5,  row: 12, group: 'emerald', heavy: true },
      { col: 18, row: 7,  group: 'amber',   heavy: false },
    ],
    braziers: [
      { col: 20, row: 12, group: 'coral' },
    ],
    basins: [
      { col: 22, row: 12, group: 'teal' },
    ],
    levers: [
      { col: 24, row: 12, group: 'violet', on: false },
    ],
    windSwitches: [
      { col: 19, row: 5, group: 'sky' },
    ],
    enemies: [
      { type: 'beetle', col: 7,  row: 7,  minCol: 5,  maxCol: 8,  dir: -1, speed: 58 },
      { type: 'beetle', col: 4,  row: 12, minCol: 3,  maxCol: 6,  dir: 1,  speed: 54 },
      { type: 'golem',  col: 20, row: 7,  minCol: 19, maxCol: 22, dir: -1, speed: 38 },
      { type: 'bat',    col: 22, row: 10, minCol: 20, maxCol: 25, dir: 1,  speed: 72 },
    ],
    gates: [
      { col: 9,  row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 10, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 11, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 16, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 17, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
      { col: 18, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 21, row: 10, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet', invert: true },
    ],
  },
];
