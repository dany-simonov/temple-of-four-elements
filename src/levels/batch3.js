export const BATCH_3 = [
  // =========================================================================
  // LEVEL 11 — Двойной Лифт (forest)
  // Two linked moving platforms over wide acid pits; plates & switches unlock
  // upper chambers while all 4 elements cooperate to reach the high gallery.
  // =========================================================================
  {
    id: 11,
    title: 'Двойной Лифт',
    theme: 'forest',
    elements: ['fire', 'water', 'earth', 'air'],
    grid: [
      '############################', // 00
      '#....#...............#.....#', // 01
      '#....#...............#.....#', // 02
      '#..........................#', // 03
      '#..........................#', // 04
      '######.........#...#########', // 05
      '#..............#...........#', // 06
      '#..........................#', // 07
      '#..........................#', // 08
      '######.....#####...........#', // 09
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '######.....#L#L#...........#', // 13
      '######AAAAA#####AAAAAAAAAAA#', // 14
      '############################', // 15
    ],
    spawns: {
      fire:  { col: 1, row: 12, facing: 1 },
      water: { col: 3, row: 12, facing: 1 },
      earth: { col: 4, row: 12, facing: 1 },
      air:   { col: 5, row: 12, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 22, row: 4 },
      { element: 'water', col: 23, row: 4 },
      { element: 'earth', col: 25, row: 4 },
      { element: 'air',   col: 26, row: 4 },
    ],
    plates: [
      { col: 2,  row: 12, group: 'amber' },
      { col: 12, row: 8,  group: 'amber' },
      { col: 14, row: 8,  group: 'teal' },
      { col: 20, row: 4,  group: 'teal' },
    ],
    braziers: [
      { col: 13, row: 12, group: 'coral' },
    ],
    basins: [
      { col: 2, row: 8, group: 'emerald' },
    ],
    windSwitches: [
      { col: 2, row: 4, group: 'violet' },
    ],
    gates: [
      { col: 5,  row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 15, row: 7, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 21, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
    ],
    platforms: [
      { col: 7,  row: 13, w: 3, toCol: 7,  toRow: 9, group: 'amber', speed: 1.0, mode: 'hold' },
      { col: 16, row: 9,  w: 3, toCol: 16, toRow: 5, group: 'teal',  speed: 1.0, mode: 'hold' },
    ],
    gems: [
      { element: 'fire',  col: 12, row: 12 },
      { element: 'fire',  col: 14, row: 12 },
      { element: 'water', col: 4,  row: 8 },
      { element: 'water', col: 13, row: 7 },
      { element: 'earth', col: 8,  row: 12 },
      { element: 'earth', col: 11, row: 8 },
      { element: 'earth', col: 17, row: 4 },
      { element: 'air',   col: 6,  row: 5 },
      { element: 'air',   col: 3,  row: 3 },
      { element: 'air',   col: 18, row: 3 },
    ],
    torches: [
      { col: 1,  row: 10 },
      { col: 5,  row: 10 },
      { col: 11, row: 11 },
      { col: 15, row: 11 },
      { col: 4,  row: 6 },
      { col: 20, row: 2 },
      { col: 26, row: 2 },
    ],
    hints: [
      { col: 3,  row: 10, text: 'Двойной лифт', sub: 'Удерживайте плиту, чтобы поднять союзников' },
      { col: 13, row: 11, text: 'Жаровня внизу', sub: 'Огонь откроет врата наверху' },
      { col: 2,  row: 6,  text: 'Чаша и флюгер', sub: 'Вода откроет путь Воздуху' },
      { col: 16, row: 7,  text: 'Второй ярус', sub: 'Верхняя плита вернёт лифт за остальными' },
    ],
  },

  // =========================================================================
  // LEVEL 12 — Ледяная Клетка (sky)
  // Ice walls imprison a wooden box, coral brazier, and teal basin. Fire
  // melts the cages, Air ascends the wind shaft to spin the windSwitch, and
  // Earth lifts the team to the sealed upper sky gallery.
  // =========================================================================
  {
    id: 12,
    title: 'Ледяная Клетка',
    theme: 'sky',
    elements: ['fire', 'water', 'earth', 'air'],
    grid: [
      '############################', // 00
      '#........#.#.#.............#', // 01
      '#........#.#.#.............#', // 02
      '#..........................#', // 03
      '#..........................#', // 04
      '###############.......######', // 05
      '#..........................#', // 06
      '#..........................#', // 07
      '#..........................#', // 08
      '#....##########............#', // 09
      '#......#..#...#..#.....#...#', // 10
      '#................#.....#...#', // 11
      '#..........................#', // 12
      '#..........................#', // 13
      '########################W###', // 14
      '############################', // 15
    ],
    spawns: {
      fire:  { col: 1, row: 13, facing: 1 },
      water: { col: 4, row: 13, facing: 1 },
      earth: { col: 5, row: 13, facing: 1 },
      air:   { col: 6, row: 13, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 1, row: 4 },
      { element: 'water', col: 3, row: 4 },
      { element: 'earth', col: 5, row: 4 },
      { element: 'air',   col: 7, row: 4 },
    ],
    plates: [
      { col: 15, row: 13, group: 'amber' },
    ],
    braziers: [
      { col: 6, row: 8, group: 'coral' },
    ],
    basins: [
      { col: 25, row: 13, group: 'teal' },
    ],
    windSwitches: [
      { col: 25, row: 4, group: 'violet' },
    ],
    gates: [
      { col: 17, row: 12, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 9,  row: 3,  w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 11, row: 3,  w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 13, row: 3,  w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
    ],
    iceBlocks: [
      { col: 7,  row: 11, w: 1, h: 3 },
      { col: 10, row: 11, w: 1, h: 3 },
      { col: 14, row: 11, w: 1, h: 3 },
      { col: 23, row: 12, w: 1, h: 2 },
      { col: 8,  row: 6,  w: 1, h: 3 },
    ],
    boxes: [
      { col: 12, row: 13, heavy: false },
    ],
    earthBlocks: [
      { col: 2,  row: 13, w: 2, h: 1, rise: 4 },
      { col: 15, row: 9,  w: 2, h: 1, rise: 4 },
    ],
    windZones: [
      { col: 18, row: 4, w: 3, h: 10, dir: 'up', power: 1.0 },
    ],
    gems: [
      { element: 'fire',  col: 9,  row: 13 },
      { element: 'fire',  col: 7,  row: 8 },
      { element: 'water', col: 24, row: 13 },
      { element: 'water', col: 19, row: 6 },
      { element: 'earth', col: 3,  row: 10 },
      { element: 'earth', col: 12, row: 8 },
      { element: 'earth', col: 15, row: 4 },
      { element: 'air',   col: 19, row: 9 },
      { element: 'air',   col: 23, row: 4 },
      { element: 'air',   col: 26, row: 3 },
    ],
    torches: [
      { col: 2,  row: 11 },
      { col: 12, row: 11 },
      { col: 21, row: 11 },
      { col: 5,  row: 7 },
      { col: 11, row: 7 },
      { col: 2,  row: 2 },
      { col: 6,  row: 2 },
    ],
    hints: [
      { col: 8,  row: 12, text: 'Ледяная клетка', sub: 'Огонь растопит лёд и освободит ящик' },
      { col: 12, row: 12, text: 'Ящик на плиту', sub: 'Протолкните его вправо к вратам' },
      { col: 24, row: 11, text: 'Скрытая чаша', sub: 'Огонь откроет путь Воде' },
      { col: 19, row: 7,  text: 'Ветряная шахта', sub: 'Воздух взлетит к флюгеру справа' },
    ],
  },

  // =========================================================================
  // LEVEL 13 — Гроза и Пламя (ember)
  // Alternating lava, mud, and water chambers below; Water extinguishes a
  // gauntlet of fireWalls in the middle; Air rides the upper thermal wind-raft
  // track to open the final sky gate.
  // =========================================================================
  {
    id: 13,
    title: 'Гроза и Пламя',
    theme: 'ember',
    elements: ['fire', 'water', 'earth', 'air'],
    grid: [
      '############################', // 00
      '#..........................#', // 01
      '#..........................#', // 02
      '#..........................#', // 03
      '#..........................#', // 04
      '#...##.....##.....###......#', // 05
      '#.............#..#.#.......#', // 06
      '#..........................#', // 07
      '#..........................#', // 08
      '#####WW##################..#', // 09
      '#....##.........#..........#', // 10
      '#...............#..........#', // 11
      '#..........................#', // 12
      '#..........................#', // 13
      '#####LL#MM#WW#LL#MM#########', // 14
      '############################', // 15
    ],
    spawns: {
      fire:  { col: 1, row: 13, facing: 1 },
      earth: { col: 2, row: 13, facing: 1 },
      water: { col: 1, row: 8,  facing: 1 },
      air:   { col: 3, row: 8,  facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 20, row: 8 },
      { element: 'water', col: 21, row: 8 },
      { element: 'earth', col: 23, row: 8 },
      { element: 'air',   col: 24, row: 8 },
    ],
    braziers: [
      { col: 7, row: 13, group: 'coral' },
    ],
    basins: [
      { col: 10, row: 8, group: 'teal' },
    ],
    plates: [
      { col: 19, row: 13, group: 'emerald', heavy: true },
    ],
    windSwitches: [
      { col: 19, row: 4, group: 'sky' },
    ],
    gates: [
      { col: 14, row: 7,  w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 16, row: 12, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 17, row: 7,  w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 19, row: 7,  w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
    ],
    fireWalls: [
      { col: 8,  row: 6, w: 1, h: 3 },
      { col: 12, row: 6, w: 1, h: 3 },
      { col: 15, row: 6, w: 1, h: 3 },
    ],
    earthBlocks: [
      { col: 25, row: 13, w: 2, h: 1, rise: 4 },
    ],
    windZones: [
      { col: 2,  row: 3, w: 2, h: 5, dir: 'up',    power: 0.9 },
      { col: 6,  row: 2, w: 5, h: 3, dir: 'right', power: 0.9 },
      { col: 13, row: 2, w: 5, h: 3, dir: 'right', power: 0.85 },
      { col: 13, row: 2, w: 5, h: 3, dir: 'up',    power: 0.6 },
    ],
    gems: [
      { element: 'fire',  col: 6,  row: 12 },
      { element: 'fire',  col: 14, row: 12 },
      { element: 'fire',  col: 22, row: 13 },
      { element: 'water', col: 5,  row: 7 },
      { element: 'water', col: 11, row: 8 },
      { element: 'earth', col: 8,  row: 12 },
      { element: 'earth', col: 17, row: 12 },
      { element: 'air',   col: 8,  row: 3 },
      { element: 'air',   col: 11, row: 4 },
      { element: 'air',   col: 15, row: 2 },
    ],
    torches: [
      { col: 2,  row: 11 },
      { col: 10, row: 11 },
      { col: 22, row: 11 },
      { col: 2,  row: 6 },
      { col: 10, row: 6 },
      { col: 22, row: 6 },
      { col: 19, row: 2 },
    ],
    hints: [
      { col: 7,  row: 11, text: 'Три стихии внизу', sub: 'Жаровня откроет врата Воде' },
      { col: 9,  row: 7,  text: 'Огненный заслон', sub: 'Вода гасит пламя и открывает низ' },
      { col: 19, row: 11, text: 'Тяжёлая плита', sub: 'Земля удержит врата для Воды' },
      { col: 11, row: 3,  text: 'Воздушный поток', sub: 'Доберитесь до флюгера наверху' },
    ],
  },

  // =========================================================================
  // LEVEL 14 — Тяжёлый Груз (swamp)
  // Two-tier puzzle featuring a wooden box and a heavy stone boulder, a heavy
  // plate, a box-carrying moving elevator, and an Earth pillar lift.
  // =========================================================================
  {
    id: 14,
    title: 'Тяжёлый Груз',
    theme: 'swamp',
    elements: ['fire', 'water', 'earth', 'air'],
    grid: [
      '############################', // 00
      '#....#.#...................#', // 01
      '#....#.#...................#', // 02
      '#..........................#', // 03
      '#..........................#', // 04
      '#..###############....######', // 05
      '#........#.................#', // 06
      '#..........................#', // 07
      '#...#......................#', // 08
      '#...#################..#...#', // 09
      '#.......................##.#', // 10
      '#..........................#', // 11
      '#.........................##', // 12
      '#..........................#', // 13
      '#############MM######..##W##', // 14
      '############################', // 15
    ],
    spawns: {
      fire:  { col: 1, row: 13, facing: 1 },
      water: { col: 2, row: 13, facing: 1 },
      earth: { col: 3, row: 13, facing: 1 },
      air:   { col: 4, row: 13, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 9,  row: 4 },
      { element: 'water', col: 11, row: 4 },
      { element: 'earth', col: 13, row: 4 },
      { element: 'air',   col: 15, row: 4 },
    ],
    boxes: [
      { col: 7,  row: 13, heavy: false },
      { col: 17, row: 13, heavy: true },
    ],
    plates: [
      { col: 11, row: 13, group: 'amber' },
      { col: 5,  row: 8,  group: 'emerald', heavy: true },
    ],
    windSwitches: [
      { col: 24, row: 4, group: 'violet' },
    ],
    platforms: [
      { col: 21, row: 14, w: 2, toCol: 21, toRow: 9, group: 'amber', speed: 0.9, mode: 'hold' },
    ],
    earthBlocks: [
      { col: 1, row: 9, w: 2, h: 1, rise: 4 },
    ],
    iceBlocks: [
      { col: 16, row: 6, w: 1, h: 3 },
    ],
    fireWalls: [
      { col: 13, row: 6, w: 1, h: 3 },
    ],
    gates: [
      { col: 9, row: 7, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 5, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 7, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
    ],
    gems: [
      { element: 'fire',  col: 16, row: 8 },
      { element: 'fire',  col: 10, row: 4 },
      { element: 'water', col: 25, row: 13 },
      { element: 'water', col: 13, row: 8 },
      { element: 'water', col: 12, row: 4 },
      { element: 'earth', col: 14, row: 12 },
      { element: 'earth', col: 6,  row: 8 },
      { element: 'air',   col: 20, row: 4 },
      { element: 'air',   col: 23, row: 3 },
      { element: 'air',   col: 25, row: 3 },
    ],
    torches: [
      { col: 2,  row: 11 },
      { col: 10, row: 11 },
      { col: 18, row: 11 },
      { col: 6,  row: 7 },
      { col: 19, row: 7 },
      { col: 10, row: 2 },
      { col: 14, row: 2 },
    ],
    hints: [
      { col: 17, row: 11, text: 'Каменный валун', sub: 'Только Земля закатит его на лифт' },
      { col: 9,  row: 11, text: 'Ящик и лифт', sub: 'Оставьте ящик на плите, подняв валун' },
      { col: 5,  row: 7,  text: 'Тяжёлая печать', sub: 'Докатите валун до зелёной плиты' },
      { col: 23, row: 6,  text: 'Уступ наверху', sub: 'Воздух допрыгнет до флюгера справа' },
    ],
  },

  // =========================================================================
  // LEVEL 15 — Зеркало Времени (forest)
  // Striking symmetrical twin-wing temple! Left wing switches open right
  // wing gates & lifts and vice versa, converging on the 4 central doors.
  // =========================================================================
  {
    id: 15,
    title: 'Зеркало Времени',
    theme: 'forest',
    elements: ['fire', 'water', 'earth', 'air'],
    grid: [
      '############################', // 00
      '#..........#....#..........#', // 01
      '#..........#....#..........#', // 02
      '#..........................#', // 03
      '#..........................#', // 04
      '#..######..######..######..#', // 05
      '#.....#..............#.....#', // 06
      '#.....#..............#.....#', // 07
      '#..........................#', // 08
      '#..........................#', // 09
      '#..######..######..######..#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '#..........................#', // 13
      '#..#####LL########WW#####..#', // 14
      '############################', // 15
    ],
    spawns: {
      earth: { col: 11, row: 13, facing: -1 },
      fire:  { col: 12, row: 13, facing: -1 },
      water: { col: 15, row: 13, facing: 1 },
      air:   { col: 16, row: 13, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 4 },
      { element: 'earth', col: 13, row: 4 },
      { element: 'water', col: 14, row: 4 },
      { element: 'air',   col: 15, row: 4 },
    ],
    plates: [
      { col: 4,  row: 13, group: 'emerald' },
      { col: 4,  row: 9,  group: 'emerald' },
      { col: 23, row: 13, group: 'amber' },
      { col: 23, row: 9,  group: 'amber' },
    ],
    braziers: [
      { col: 6, row: 13, group: 'coral' },
      { col: 4, row: 4,  group: 'violet' },
    ],
    basins: [
      { col: 21, row: 13, group: 'teal' },
    ],
    windSwitches: [
      { col: 23, row: 4, group: 'sky' },
    ],
    platforms: [
      { col: 1,  row: 14, w: 2, toCol: 1,  toRow: 10, group: 'amber',   speed: 1.0, mode: 'hold' },
      { col: 25, row: 14, w: 2, toCol: 25, toRow: 10, group: 'emerald', speed: 1.0, mode: 'hold' },
    ],
    gates: [
      { col: 6,  row: 8, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 21, row: 8, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 11, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
      { col: 16, row: 3, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
    ],
    iceBlocks: [
      { col: 8, row: 6, w: 1, h: 4 },
    ],
    fireWalls: [
      { col: 19, row: 6, w: 1, h: 4 },
    ],
    earthBlocks: [
      { col: 9, row: 10, w: 2, h: 1, rise: 5 },
    ],
    windZones: [
      { col: 17, row: 5, w: 2, h: 5, dir: 'up', power: 1.0 },
    ],
    gems: [
      { element: 'fire',  col: 8,  row: 12 },
      { element: 'fire',  col: 5,  row: 8 },
      { element: 'fire',  col: 7,  row: 3 },
      { element: 'water', col: 19, row: 12 },
      { element: 'water', col: 22, row: 8 },
      { element: 'water', col: 20, row: 3 },
      { element: 'earth', col: 12, row: 9 },
      { element: 'earth', col: 9,  row: 6 },
      { element: 'earth', col: 3,  row: 3 },
      { element: 'air',   col: 15, row: 9 },
      { element: 'air',   col: 18, row: 6 },
      { element: 'air',   col: 24, row: 3 },
    ],
    torches: [
      { col: 5,  row: 11 },
      { col: 13, row: 11 },
      { col: 14, row: 11 },
      { col: 22, row: 11 },
      { col: 12, row: 7 },
      { col: 15, row: 7 },
      { col: 12, row: 2 },
      { col: 15, row: 2 },
    ],
    hints: [
      { col: 13, row: 12, text: 'Зеркало времени', sub: 'Каждое крыло открывает путь другому' },
      { col: 5,  row: 12, text: 'Плиты-близнецы', sub: 'Держите плиту — поднимется дальний лифт' },
      { col: 22, row: 12, text: 'Парный дар', sub: 'Чаша и жаровня откроют средний ярус' },
      { col: 13, row: 6,  text: 'Общий зал', sub: 'Обе вершины снимут печати у врат' },
    ],
  },
];
