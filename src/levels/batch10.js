export const BATCH_10 = [
  {
    id: 56,
    title: 'Небесный Шпиль',
    subtitle: 'Гигантский вертикальный подъём к облакам только для Земли и Воздуха',
    theme: 'sky',
    elements: ['earth', 'air'],
    spawns: {
      earth: { col: 3, row: 27, facing: 1 },
      air:   { col: 5, row: 27, facing: 1 },
    },
    doors: [
      { element: 'earth', col: 12, row: 3 },
      { element: 'air',   col: 15, row: 3 },
    ],
    grid: [
      '############################', // 0
      '############################', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#....##################....#', // 4
      '#..........................#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '#...###################....#', // 8
      '#..........................#', // 9
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '####..#########..######....#', // 13
      '#..........................#', // 14
      '#..........................#', // 15
      '#..........................#', // 16
      '#..........................#', // 17
      '#...######..######..###....#', // 18
      '#..........................#', // 19
      '#..........................#', // 20
      '#..........................#', // 21
      '#..........................#', // 22
      '#...######..###########....#', // 23
      '#..........................#', // 24
      '#..........................#', // 25
      '#..........................#', // 26
      '#..........................#', // 27
      '########MM###AA#############', // 28
      '############################', // 29
    ],
    gems: [
      { element: 'earth', col: 7,  row: 26 },
      { element: 'earth', col: 17, row: 26 },
      { element: 'earth', col: 12, row: 21 },
      { element: 'earth', col: 20, row: 21 },
      { element: 'earth', col: 7,  row: 16 },
      { element: 'earth', col: 13, row: 11 },
      { element: 'earth', col: 21, row: 11 },
      { element: 'earth', col: 9,  row: 6 },
      { element: 'earth', col: 18, row: 6 },
      { element: 'air',   col: 2,  row: 24 },
      { element: 'air',   col: 6,  row: 21 },
      { element: 'air',   col: 15, row: 21 },
      { element: 'air',   col: 16, row: 15 },
      { element: 'air',   col: 22, row: 15 },
      { element: 'air',   col: 7,  row: 10 },
      { element: 'air',   col: 16, row: 10 },
      { element: 'air',   col: 13, row: 5 },
      { element: 'air',   col: 25, row: 5 },
    ],
    torches: [
      { col: 2,  row: 26 },
      { col: 11, row: 26 },
      { col: 20, row: 26 },
      { col: 6,  row: 21 },
      { col: 14, row: 21 },
      { col: 22, row: 21 },
      { col: 5,  row: 16 },
      { col: 14, row: 16 },
      { col: 21, row: 16 },
      { col: 6,  row: 11 },
      { col: 15, row: 11 },
      { col: 22, row: 11 },
      { col: 7,  row: 6 },
      { col: 14, row: 6 },
      { col: 20, row: 6 },
      { col: 13, row: 2 },
    ],
    hints: [
      { col: 6,  row: 25, text: 'Небесный Шпиль', sub: 'Камера идёт вверх! Земля и Воздух покоряют башню' },
      { col: 14, row: 25, text: 'Валун на плиту', sub: 'Толкни тяжёлый валун на печать, затем к лифту' },
      { col: 13, row: 20, text: 'Колонна Земли', sub: 'Жми S у колонн — они поднимут обоих выше' },
      { col: 19, row: 15, text: 'Лунная тяга', sub: 'В низкой гравитации взлетай прямо на 4-й ярус' },
      { col: 14, row: 5,  text: 'Врата Шпиля', sub: 'Собери 2 ключа, флюгер и тяжёлую плиту!' },
    ],
    earthBlocks: [
      { col: 23, row: 27, w: 2, h: 1, rise: 4 },
      { col: 1,  row: 22, w: 2, h: 1, rise: 4 },
      { col: 23, row: 12, w: 2, h: 1, rise: 4 },
    ],
    platforms: [
      { col: 23, row: 22, w: 2, toCol: 23, toRow: 18, speed: 0.62, mode: 'loop' },
      { col: 25, row: 17, w: 2, toCol: 25, toRow: 13, speed: 0.6,  mode: 'loop' },
      { col: 1,  row: 7,  w: 2, toCol: 1,  toRow: 4,  speed: 0.65, mode: 'loop' },
    ],
    windZones: [
      { col: 1,  row: 23, w: 2, h: 5, dir: 'up', power: 0.78 },
      { col: 1,  row: 8,  w: 2, h: 5, dir: 'up', power: 0.78 },
      { col: 24, row: 4,  w: 2, h: 4, dir: 'up', power: 0.78 },
    ],
    windSwitches: [
      { col: 21, row: 16, group: 'sky' },
    ],
    gravityZones: [
      { col: 17, row: 14, w: 6, h: 4, scale: 0.36 },
      { col: 11, row: 9,  w: 6, h: 3, scale: 0.4 },
    ],
    bumpers: [
      { col: 9,  row: 19, r: 16, power: 1.05, color: 'emerald' },
      { col: 18, row: 19, r: 16, power: 1.05, color: 'gold' },
      { col: 12, row: 14, r: 16, power: 1.02, color: 'cyan' },
      { col: 10, row: 9,  r: 16, power: 1.0,  color: 'pink' },
    ],
    springs: [
      { col: 2,  row: 27, dir: 'up', power: 1.25 },
      { col: 20, row: 17, dir: 'up', power: 1.22 },
      { col: 3,  row: 12, dir: 'up', power: 1.2 },
      { col: 22, row: 7,  dir: 'up', power: 1.22 },
    ],
    phaseBlocks: [
      { col: 10, row: 18, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'violet' },
      { col: 18, row: 18, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'amber' },
      { col: 4,  row: 13, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'cyan' },
    ],
    crumblePlatforms: [
      { col: 10, row: 23, w: 2, delay: 0.6, respawn: 2.8 },
      { col: 15, row: 13, w: 2, delay: 0.6, respawn: 2.8 },
    ],
    boxes: [
      { col: 15, row: 27, rolling: true, heavy: true },
      { col: 18, row: 12, rolling: true, heavy: true },
    ],
    plates: [
      { col: 19, row: 27, w: 1, group: 'amber', heavy: true },
    ],
    keys: [
      { col: 5,  row: 7,  group: 'emerald', element: 'earth' },
      { col: 21, row: 7,  group: 'teal',    element: 'air' },
    ],
    enemies: [
      { type: 'golem',  col: 13, row: 22, minCol: 12, maxCol: 18, dir: 1,  speed: 40 },
      { type: 'beetle', col: 7,  row: 17, minCol: 5,  maxCol: 9,  dir: -1, speed: 62 },
      { type: 'bat',    col: 14, row: 15, minCol: 6,  maxCol: 20, dir: 1,  speed: 78 },
      { type: 'golem',  col: 11, row: 12, minCol: 7,  maxCol: 14, dir: -1, speed: 40 },
      { type: 'bat',    col: 15, row: 6,  minCol: 8,  maxCol: 21, dir: -1, speed: 78 },
    ],
    gates: [
      { col: 8,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 9,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 18, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 19, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
    ],
  },

  {
    id: 57,
    title: 'Лабиринт Порталов II',
    subtitle: 'Высокий запутанный лабиринт из 5 цветных пар порталов и ловушек',
    theme: 'forest',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 11, row: 25, facing: -1 },
      water: { col: 12, row: 25, facing: 1 },
      earth: { col: 15, row: 25, facing: -1 },
      air:   { col: 16, row: 25, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 11, row: 3 },
      { element: 'water', col: 12, row: 3 },
      { element: 'earth', col: 15, row: 3 },
      { element: 'air',   col: 16, row: 3 },
    ],
    grid: [
      '############################', // 0
      '############################', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#####..##############..#####', // 4
      '#..........................#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '#..........................#', // 8
      '#..########..##..########..#', // 9
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '#..#####..########..#####..#', // 13
      '#..........................#', // 14
      '#..........................#', // 15
      '#..........................#', // 16
      '#####..###..####..###..#####', // 17
      '#..........................#', // 18
      '#..........................#', // 19
      '#..........................#', // 20
      '#######..##########..#######', // 21
      '#..........................#', // 22
      '#..........................#', // 23
      '#..........................#', // 24
      '#..........................#', // 25
      '#####LL#MM########AA#WW#####', // 26
      '############################', // 27
    ],
    gems: [
      { element: 'fire',  col: 4,  row: 24 },
      { element: 'fire',  col: 8,  row: 15 },
      { element: 'fire',  col: 6,  row: 11 },
      { element: 'fire',  col: 7,  row: 7 },
      { element: 'water', col: 23, row: 24 },
      { element: 'water', col: 19, row: 15 },
      { element: 'water', col: 21, row: 11 },
      { element: 'water', col: 20, row: 7 },
      { element: 'earth', col: 8,  row: 19 },
      { element: 'earth', col: 13, row: 15 },
      { element: 'earth', col: 11, row: 7 },
      { element: 'earth', col: 5,  row: 3 },
      { element: 'air',   col: 19, row: 19 },
      { element: 'air',   col: 18, row: 11 },
      { element: 'air',   col: 17, row: 7 },
      { element: 'air',   col: 22, row: 3 },
    ],
    torches: [
      { col: 7,  row: 24 },
      { col: 14, row: 24 },
      { col: 20, row: 24 },
      { col: 5,  row: 19 },
      { col: 13, row: 19 },
      { col: 22, row: 19 },
      { col: 6,  row: 15 },
      { col: 21, row: 15 },
      { col: 8,  row: 11 },
      { col: 19, row: 11 },
      { col: 9,  row: 7 },
      { col: 18, row: 7 },
      { col: 7,  row: 2 },
      { col: 20, row: 2 },
    ],
    hints: [
      { col: 14, row: 22, text: 'Лабиринт Порталов', sub: '5 цветных пар связывают этажи — исследуй края!' },
      { col: 14, row: 18, text: 'Рычаг и затвор', sub: 'Обратные врата открыты, пока рычаг не нажат' },
      { col: 14, row: 14, text: 'Лёд и Пламя', sub: 'Огонь топит лёд, Вода гасит огненную стену' },
      { col: 14, row: 6,  text: 'Флюгер небес', sub: 'Воздух запускает флюгер для врат святилища' },
      { col: 14, row: 2,  text: 'Пять печатей', sub: 'Открой все печати, чтобы дойти до дверей' },
    ],
    portals: [
      { col: 2,  row: 25, pair: 'a', color: 'cyan' },
      { col: 25, row: 16, pair: 'a', color: 'cyan' },
      { col: 25, row: 25, pair: 'b', color: 'pink' },
      { col: 2,  row: 20, pair: 'b', color: 'pink' },
      { col: 25, row: 20, pair: 'c', color: 'purple' },
      { col: 3,  row: 12, pair: 'c', color: 'purple' },
      { col: 2,  row: 16, pair: 'd', color: 'gold' },
      { col: 24, row: 8,  pair: 'd', color: 'gold' },
      { col: 24, row: 12, pair: 'e', color: 'lime' },
      { col: 2,  row: 3,  pair: 'e', color: 'lime' },
    ],
    levers: [
      { col: 13, row: 16, group: 'amber' },
    ],
    braziers: [
      { col: 5,  row: 12, group: 'coral' },
    ],
    basins: [
      { col: 22, row: 12, group: 'teal' },
    ],
    windSwitches: [
      { col: 14, row: 7, group: 'sky' },
    ],
    keys: [
      { col: 4,  row: 20, group: 'emerald', element: 'earth' },
    ],
    iceBlocks: [
      { col: 11, row: 11, w: 1, h: 2 },
    ],
    fireWalls: [
      { col: 16, row: 11, w: 1, h: 2 },
    ],
    conveyors: [
      { col: 10, row: 20, w: 2, dir: 'right', speed: 115 },
      { col: 15, row: 20, w: 3, dir: 'left',  speed: 115 },
      { col: 4,  row: 8,  w: 3, dir: 'left',  speed: 115 },
      { col: 20, row: 8,  w: 3, dir: 'right', speed: 115 },
    ],
    phaseBlocks: [
      { col: 7,  row: 21, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'violet' },
      { col: 19, row: 21, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'cyan' },
      { col: 10, row: 17, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'amber' },
      { col: 16, row: 17, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'amber' },
    ],
    timedSpikes: [
      { col: 14, row: 20, w: 1, period: 3.4, activeDur: 1.0, warnDur: 0.65, offset: 0 },
      { col: 14, row: 12, w: 1, period: 3.4, activeDur: 1.0, warnDur: 0.65, offset: 1.2 },
      { col: 8,  row: 8,  w: 1, period: 3.2, activeDur: 1.0, warnDur: 0.65, offset: 0.5 },
      { col: 19, row: 8,  w: 1, period: 3.2, activeDur: 1.0, warnDur: 0.65, offset: 1.8 },
    ],
    platforms: [
      { col: 5,  row: 17, w: 2, toCol: 5,  toRow: 13, speed: 0.6,  mode: 'loop' },
      { col: 21, row: 17, w: 2, toCol: 21, toRow: 13, speed: 0.6,  mode: 'loop' },
      { col: 13, row: 9,  w: 2, toCol: 13, toRow: 6,  speed: 0.62, mode: 'loop' },
    ],
    springs: [
      { col: 3,  row: 20, dir: 'up', power: 1.18 },
      { col: 24, row: 20, dir: 'up', power: 1.18 },
      { col: 3,  row: 8,  dir: 'up', power: 1.2 },
      { col: 23, row: 8,  dir: 'up', power: 1.2 },
    ],
    enemies: [
      { type: 'beetle', col: 12, row: 20, minCol: 12, maxCol: 13, dir: 1,  speed: 62 },
      { type: 'golem',  col: 13, row: 12, minCol: 12, maxCol: 13, dir: -1, speed: 40 },
      { type: 'bat',    col: 14, row: 10, minCol: 5,  maxCol: 22, dir: 1,  speed: 78 },
      { type: 'totem',  col: 9,  row: 8,  fireDir: 'right', fireRate: 2.8, initialDelay: 2.4 },
      { type: 'totem',  col: 18, row: 16, fireDir: 'left',  fireRate: 2.8, initialDelay: 2.6 },
    ],
    gates: [
      { col: 7,  row: 10, w: 1, h: 3, dir: 'up', travel: 3, group: 'amber', invert: true },
      { col: 8,  row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 9,  row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 10, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 18, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 19, row: 2,  w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
    ],
  },

  {
    id: 58,
    title: 'Арена Хранителей',
    subtitle: 'Битва с Древним Стражем Храма на вертикальном колизее Огня и Воды',
    theme: 'ember',
    elements: ['fire', 'water'],
    spawns: {
      fire:  { col: 11, row: 19, facing: 1 },
      water: { col: 16, row: 19, facing: -1 },
    },
    doors: [
      { element: 'fire',  col: 12, row: 3 },
      { element: 'water', col: 15, row: 3 },
    ],
    grid: [
      '############################', // 0
      '############################', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#....##################....#', // 4
      '#..........................#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '#..........................#', // 8
      '#..........................#', // 9
      '#..#####............#####..#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '#..........................#', // 13
      '#..........................#', // 14
      '#.########..####..########.#', // 15
      '#..........................#', // 16
      '#..........................#', // 17
      '#..........................#', // 18
      '#..........................#', // 19
      '####LLLLL##########WWWWW####', // 20
      '############################', // 21
    ],
    boss: {
      name: 'Древний Страж Храма',
      col: 13,
      row: 8,
      r: 34,
      hp: 10,
      group: 'coral',
      maxAlive: 5,
      spawnInterval: 3.3,
      initialDelay: 3.5,
      spawners: [
        { col: 3,  row: 14, type: 'beetle', minCol: 2,  maxCol: 9,  dir: 1 },
        { col: 24, row: 14, type: 'beetle', minCol: 18, maxCol: 25, dir: -1 },
        { col: 5,  row: 7,  type: 'bat',    minCol: 2,  maxCol: 25, dir: 1 },
        { col: 13, row: 14, type: 'golem',  minCol: 12, maxCol: 15, dir: 1 },
      ],
    },
    gems: [
      { element: 'fire',  col: 6,  row: 18 },
      { element: 'fire',  col: 3,  row: 13 },
      { element: 'fire',  col: 8,  row: 13 },
      { element: 'fire',  col: 4,  row: 8 },
      { element: 'fire',  col: 7,  row: 8 },
      { element: 'fire',  col: 10, row: 6 },
      { element: 'fire',  col: 3,  row: 3 },
      { element: 'fire',  col: 8,  row: 6 },
      { element: 'fire',  col: 11, row: 2 },
      { element: 'water', col: 21, row: 18 },
      { element: 'water', col: 24, row: 13 },
      { element: 'water', col: 19, row: 13 },
      { element: 'water', col: 23, row: 8 },
      { element: 'water', col: 20, row: 8 },
      { element: 'water', col: 17, row: 6 },
      { element: 'water', col: 24, row: 3 },
      { element: 'water', col: 19, row: 6 },
      { element: 'water', col: 16, row: 2 },
    ],
    torches: [
      { col: 2,  row: 18 },
      { col: 9,  row: 18 },
      { col: 18, row: 18 },
      { col: 25, row: 18 },
      { col: 4,  row: 13 },
      { col: 13, row: 13 },
      { col: 23, row: 13 },
      { col: 5,  row: 8 },
      { col: 22, row: 8 },
      { col: 7,  row: 2 },
      { col: 13, row: 2 },
      { col: 14, row: 2 },
      { col: 20, row: 2 },
      { col: 12, row: 18 },
    ],
    hints: [
      { col: 13, row: 17, text: 'Арена Хранителей', sub: 'Убивай волны (-1 HP) или бей босса напрямую (-2 HP)!' },
      { col: 6,  row: 16, text: 'Огонь и Лёд', sub: 'Растопи лёд слева и зажги жаровню' },
      { col: 21, row: 16, text: 'Вода и Пламя', sub: 'Потуши стену справа и наполни чашу' },
      { col: 13, row: 11, text: 'Лунная сфера', sub: 'Прыгай с низкой гравитацией к ядру Стража' },
      { col: 13, row: 5,  text: 'Врата Победы', sub: 'Победи Стража, жаровню и чашу!' },
    ],
    gravityZones: [
      { col: 10, row: 5, w: 8, h: 10, scale: 0.4 },
    ],
    bumpers: [
      { col: 9,  row: 17, r: 16, power: 1.08, color: 'gold' },
      { col: 18, row: 17, r: 16, power: 1.08, color: 'cyan' },
      { col: 9,  row: 11, r: 16, power: 1.06, color: 'pink' },
      { col: 18, row: 11, r: 16, power: 1.06, color: 'emerald' },
    ],
    springs: [
      { col: 1,  row: 19, dir: 'up', power: 1.28 },
      { col: 10, row: 19, dir: 'up', power: 1.24 },
      { col: 17, row: 19, dir: 'up', power: 1.24 },
      { col: 26, row: 19, dir: 'up', power: 1.28 },
      { col: 2,  row: 14, dir: 'up', power: 1.26 },
      { col: 25, row: 14, dir: 'up', power: 1.26 },
      { col: 4,  row: 9,  dir: 'up', power: 1.28 },
      { col: 23, row: 9,  dir: 'up', power: 1.28 },
    ],
    phaseBlocks: [
      { col: 10, row: 15, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'amber' },
      { col: 16, row: 15, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'cyan' },
      { col: 9,  row: 10, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'violet' },
      { col: 17, row: 10, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'violet' },
    ],
    iceBlocks: [
      { col: 5,  row: 13, w: 1, h: 2 },
    ],
    fireWalls: [
      { col: 22, row: 13, w: 1, h: 2 },
    ],
    braziers: [
      { col: 6,  row: 9, group: 'amber' },
    ],
    basins: [
      { col: 21, row: 9, group: 'teal' },
    ],
    gates: [
      { col: 8,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 9,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 18, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 19, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
    ],
  },

  {
    id: 59,
    title: 'Бездна Восхождения',
    subtitle: 'Высокий стихийный колодец из лавы, воды, трясины и кислоты с 4 ключами',
    theme: 'swamp',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 3,  row: 27, facing: 1 },
      water: { col: 5,  row: 27, facing: 1 },
      earth: { col: 22, row: 27, facing: -1 },
      air:   { col: 24, row: 27, facing: -1 },
    },
    doors: [
      { element: 'fire',  col: 11, row: 3 },
      { element: 'water', col: 12, row: 3 },
      { element: 'earth', col: 15, row: 3 },
      { element: 'air',   col: 16, row: 3 },
    ],
    grid: [
      '############################', // 0
      '############################', // 1
      '#..........................#', // 2
      '#..........................#', // 3
      '#....##################....#', // 4
      '#..........................#', // 5
      '#..........................#', // 6
      '#..........................#', // 7
      '#...#####..######..#####...#', // 8
      '#..........................#', // 9
      '#..........................#', // 10
      '#..........................#', // 11
      '#..........................#', // 12
      '#...####AA########AA####...#', // 13
      '#..........................#', // 14
      '#..........................#', // 15
      '#..........................#', // 16
      '#..........................#', // 17
      '#..#####WWWW####WWWW#####..#', // 18
      '#..........................#', // 19
      '#..........................#', // 20
      '#..........................#', // 21
      '#..........................#', // 22
      '#..#####LLLL####LLLL#####..#', // 23
      '#..........................#', // 24
      '#..........................#', // 25
      '#..........................#', // 26
      '#..........................#', // 27
      '######AAMM######MMAA########', // 28
      '############################', // 29
    ],
    gems: [
      { element: 'fire',  col: 9,  row: 26 },
      { element: 'fire',  col: 9,  row: 21 },
      { element: 'fire',  col: 6,  row: 16 },
      { element: 'fire',  col: 10, row: 11 },
      { element: 'fire',  col: 8,  row: 6 },
      { element: 'water', col: 18, row: 26 },
      { element: 'water', col: 18, row: 21 },
      { element: 'water', col: 19, row: 16 },
      { element: 'water', col: 17, row: 11 },
      { element: 'water', col: 19, row: 6 },
      { element: 'earth', col: 14, row: 26 },
      { element: 'earth', col: 14, row: 21 },
      { element: 'earth', col: 12, row: 16 },
      { element: 'earth', col: 6,  row: 11 },
      { element: 'earth', col: 13, row: 6 },
      { element: 'air',   col: 2,  row: 22 },
      { element: 'air',   col: 25, row: 18 },
      { element: 'air',   col: 15, row: 16 },
      { element: 'air',   col: 21, row: 11 },
      { element: 'air',   col: 14, row: 5 },
    ],
    torches: [
      { col: 2,  row: 26 },
      { col: 12, row: 26 },
      { col: 16, row: 26 },
      { col: 25, row: 26 },
      { col: 5,  row: 21 },
      { col: 13, row: 21 },
      { col: 22, row: 21 },
      { col: 5,  row: 16 },
      { col: 14, row: 16 },
      { col: 22, row: 16 },
      { col: 5,  row: 11 },
      { col: 13, row: 11 },
      { col: 22, row: 11 },
      { col: 6,  row: 6 },
      { col: 14, row: 6 },
      { col: 21, row: 6 },
    ],
    hints: [
      { col: 13, row: 25, text: 'Бездна Восхождения', sub: 'Трясина, лава, вода и кислота — этаж за этажом!' },
      { col: 13, row: 20, text: 'Уровень Лавы', sub: 'Огонь берёт ключ слева через лёд и голема' },
      { col: 13, row: 15, text: 'Уровень Воды', sub: 'Вода тушит стену справа и забирает ключ' },
      { col: 13, row: 10, text: 'Уровень Кислоты', sub: 'Бамперы и низкая тяга ведут к ключам Земли и Воздуха' },
      { col: 13, row: 5,  text: 'Вершина Бездны', sub: 'Сними 4 печати ключами всех стихий!' },
    ],
    keys: [
      { col: 3,  row: 22, group: 'coral',   element: 'fire' },
      { col: 24, row: 17, group: 'teal',    element: 'water' },
      { col: 4,  row: 12, group: 'emerald', element: 'earth' },
      { col: 23, row: 12, group: 'sky',     element: 'air' },
    ],
    earthBlocks: [
      { col: 25, row: 27, w: 2, h: 1, rise: 4 },
      { col: 25, row: 17, w: 2, h: 1, rise: 4 },
    ],
    platforms: [
      { col: 1,  row: 27, w: 2, toCol: 1,  toRow: 23, speed: 0.62, mode: 'loop' },
      { col: 1,  row: 22, w: 2, toCol: 1,  toRow: 18, speed: 0.62, mode: 'loop' },
      { col: 25, row: 22, w: 2, toCol: 25, toRow: 18, speed: 0.62, mode: 'loop' },
      { col: 1,  row: 17, w: 2, toCol: 1,  toRow: 13, speed: 0.62, mode: 'loop' },
      { col: 1,  row: 12, w: 2, toCol: 1,  toRow: 8,  speed: 0.62, mode: 'loop' },
      { col: 25, row: 12, w: 2, toCol: 25, toRow: 8,  speed: 0.62, mode: 'loop' },
      { col: 1,  row: 7,  w: 2, toCol: 1,  toRow: 4,  speed: 0.65, mode: 'loop' },
      { col: 25, row: 7,  w: 2, toCol: 25, toRow: 4,  speed: 0.65, mode: 'loop' },
    ],
    conveyors: [
      { col: 4,  row: 22, w: 2, dir: 'right', speed: 118 },
      { col: 23, row: 22, w: 2, dir: 'left',  speed: 118 },
      { col: 14, row: 7,  w: 3, dir: 'left',  speed: 120 },
    ],
    iceFloors: [
      { col: 20, row: 22, w: 2 },
      { col: 4,  row: 7,  w: 4 },
    ],
    timedSpikes: [
      { col: 12, row: 17, w: 1, period: 3.4, activeDur: 1.0, warnDur: 0.65, offset: 0 },
      { col: 15, row: 17, w: 1, period: 3.4, activeDur: 1.0, warnDur: 0.65, offset: 1.5 },
      { col: 20, row: 7,  w: 1, period: 3.3, activeDur: 1.0, warnDur: 0.65, offset: 0.6 },
    ],
    crumblePlatforms: [
      { col: 8,  row: 23, w: 2, delay: 0.6, respawn: 2.8 },
      { col: 18, row: 23, w: 2, delay: 0.6, respawn: 2.8 },
      { col: 9,  row: 8,  w: 2, delay: 0.6, respawn: 2.8 },
      { col: 17, row: 8,  w: 2, delay: 0.6, respawn: 2.8 },
    ],
    phaseBlocks: [
      { col: 8,  row: 18, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'cyan' },
      { col: 18, row: 18, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'cyan' },
      { col: 8,  row: 13, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'violet' },
      { col: 18, row: 13, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'amber' },
    ],
    gravityZones: [
      { col: 10, row: 9,  w: 8, h: 4, scale: 0.38 },
    ],
    bumpers: [
      { col: 9,  row: 15, r: 16, power: 1.05, color: 'emerald' },
      { col: 18, row: 15, r: 16, power: 1.05, color: 'gold' },
      { col: 10, row: 10, r: 16, power: 1.05, color: 'cyan' },
      { col: 17, row: 10, r: 16, power: 1.05, color: 'pink' },
    ],
    springs: [
      { col: 13, row: 27, dir: 'up', power: 1.24 },
      { col: 13, row: 12, dir: 'up', power: 1.24 },
      { col: 8,  row: 7,  dir: 'up', power: 1.2 },
      { col: 23, row: 7,  dir: 'up', power: 1.2 },
    ],
    iceBlocks: [
      { col: 6,  row: 21, w: 1, h: 2 },
    ],
    fireWalls: [
      { col: 21, row: 16, w: 1, h: 2 },
    ],
    boxes: [
      { col: 13, row: 17, rolling: true, heavy: true },
    ],
    enemies: [
      { type: 'beetle', col: 11, row: 27, minCol: 10, maxCol: 12, dir: 1,  speed: 62 },
      { type: 'golem',  col: 13, row: 22, minCol: 12, maxCol: 15, dir: -1, speed: 40 },
      { type: 'bat',    col: 14, row: 19, minCol: 5,  maxCol: 22, dir: 1,  speed: 78 },
      { type: 'totem',  col: 7,  row: 12, fireDir: 'right', fireRate: 2.8, initialDelay: 2.4 },
      { type: 'golem',  col: 12, row: 7,  minCol: 11, maxCol: 12, dir: 1,  speed: 40 },
    ],
    gates: [
      { col: 8,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 9,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 18, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 19, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
    ],
  },

  {
    id: 60,
    title: 'Вершина Стихий',
    subtitle: 'Мега-финал 36×28: ВСЕ механики, 3 пары порталов, 6 печатей и Архонт Стихий!',
    theme: 'ember',
    elements: ['fire', 'water', 'earth', 'air'],
    spawns: {
      fire:  { col: 15, row: 25, facing: -1 },
      water: { col: 16, row: 25, facing: 1 },
      earth: { col: 19, row: 25, facing: -1 },
      air:   { col: 20, row: 25, facing: 1 },
    },
    doors: [
      { element: 'fire',  col: 15, row: 3 },
      { element: 'water', col: 16, row: 3 },
      { element: 'earth', col: 19, row: 3 },
      { element: 'air',   col: 20, row: 3 },
    ],
    grid: [
      '####################################', // 0
      '####################################', // 1
      '#..................................#', // 2
      '#..................................#', // 3
      '#....##########################....#', // 4
      '#..................................#', // 5
      '#..................................#', // 6
      '#..................................#', // 7
      '#..................................#', // 8
      '#..................................#', // 9
      '#..................................#', // 10
      '#..................................#', // 11
      '#..................................#', // 12
      '#..########..##########..########..#', // 13
      '#..................................#', // 14
      '#..................................#', // 15
      '#..................................#', // 16
      '#..................................#', // 17
      '#..#########AA########AA#########..#', // 18
      '#..................................#', // 19
      '#..................................#', // 20
      '#..................................#', // 21
      '#..................................#', // 22
      '#..#######WW############LL#######..#', // 23
      '#..................................#', // 24
      '#..................................#', // 25
      '#######LL###MM########AA###WW#######', // 26
      '####################################', // 27
    ],
    boss: {
      name: 'Архонт Стихий',
      col: 17,
      row: 8,
      r: 32,
      hp: 8,
      group: 'violet',
      maxAlive: 8,
      spawnInterval: 3.6,
      initialDelay: 3.8,
      spawners: [
        { col: 5,  row: 12, type: 'beetle', minCol: 3,  maxCol: 10, dir: 1 },
        { col: 30, row: 12, type: 'beetle', minCol: 25, maxCol: 32, dir: -1 },
        { col: 8,  row: 7,  type: 'bat',    minCol: 4,  maxCol: 31, dir: 1 },
        { col: 17, row: 12, type: 'golem',  minCol: 13, maxCol: 22, dir: 1 },
      ],
    },
    gems: [
      { element: 'fire',  col: 10, row: 24 },
      { element: 'fire',  col: 8,  row: 21 },
      { element: 'fire',  col: 10, row: 16 },
      { element: 'fire',  col: 6,  row: 10 },
      { element: 'fire',  col: 13, row: 7 },
      { element: 'water', col: 25, row: 24 },
      { element: 'water', col: 27, row: 21 },
      { element: 'water', col: 25, row: 16 },
      { element: 'water', col: 29, row: 10 },
      { element: 'water', col: 22, row: 7 },
      { element: 'earth', col: 13, row: 24 },
      { element: 'earth', col: 15, row: 21 },
      { element: 'earth', col: 16, row: 16 },
      { element: 'earth', col: 10, row: 11 },
      { element: 'earth', col: 16, row: 7 },
      { element: 'air',   col: 22, row: 24 },
      { element: 'air',   col: 20, row: 21 },
      { element: 'air',   col: 19, row: 16 },
      { element: 'air',   col: 26, row: 11 },
      { element: 'air',   col: 19, row: 7 },
    ],
    torches: [
      { col: 3,  row: 24 },
      { col: 11, row: 24 },
      { col: 18, row: 24 },
      { col: 24, row: 24 },
      { col: 32, row: 24 },
      { col: 5,  row: 21 },
      { col: 14, row: 21 },
      { col: 21, row: 21 },
      { col: 30, row: 21 },
      { col: 5,  row: 16 },
      { col: 17, row: 16 },
      { col: 30, row: 16 },
      { col: 5,  row: 11 },
      { col: 17, row: 11 },
      { col: 30, row: 11 },
      { col: 10, row: 5 },
      { col: 17, row: 2 },
      { col: 25, row: 5 },
    ],
    hints: [
      { col: 17, row: 24, text: 'Вершина Стихий', sub: 'Грандиозный финал 36×28! Двигайтесь во все стороны!' },
      { col: 8,  row: 20, text: 'Крыло Огня', sub: 'Жаровня, лёд, порталы и ключ Огня ждут слева' },
      { col: 27, row: 20, text: 'Крыло Воды', sub: 'Чаша, стена огня и ключ Воды ждут справа' },
      { col: 17, row: 15, text: 'Сердце Собора', sub: 'Выше — Архонт Стихий! Ниже — валуны, плита и лёд!' },
      { col: 17, row: 10, text: 'Архонт Стихий', sub: 'Одолейте босса, чтобы снять фиолетовую печать!' },
      { col: 17, row: 2,  text: 'Шесть печатей', sub: 'Все стихии едины — двери храма открываются!' },
    ],
    portals: [
      { col: 4,  row: 25, pair: 'a', color: 'cyan' },
      { col: 32, row: 17, pair: 'a', color: 'cyan' },
      { col: 31, row: 25, pair: 'b', color: 'pink' },
      { col: 3,  row: 17, pair: 'b', color: 'pink' },
      { col: 3,  row: 12, pair: 'c', color: 'gold' },
      { col: 32, row: 12, pair: 'c', color: 'gold' },
    ],
    keys: [
      { col: 4,  row: 22, group: 'coral',   element: 'fire' },
      { col: 31, row: 22, group: 'teal',    element: 'water' },
      { col: 8,  row: 17, group: 'emerald', element: 'earth' },
      { col: 27, row: 17, group: 'sky',     element: 'air' },
    ],
    braziers: [
      { col: 6,  row: 22, group: 'coral' },
    ],
    basins: [
      { col: 29, row: 22, group: 'teal' },
    ],
    windSwitches: [
      { col: 31, row: 16, group: 'sky' },
    ],
    levers: [
      { col: 17, row: 17, group: 'amber' },
    ],
    plates: [
      { col: 16, row: 22, w: 1, group: 'emerald', heavy: true },
    ],
    boxes: [
      { col: 13, row: 22, rolling: true, heavy: true },
      { col: 22, row: 22, rolling: true, heavy: false },
    ],
    earthBlocks: [
      { col: 33, row: 22, w: 2, h: 1, rise: 4 },
      { col: 1,  row: 17, w: 2, h: 1, rise: 4 },
    ],
    platforms: [
      { col: 1,  row: 25, w: 2, toCol: 1,  toRow: 23, speed: 0.65, mode: 'loop' },
      { col: 33, row: 25, w: 2, toCol: 33, toRow: 23, speed: 0.65, mode: 'loop' },
      { col: 1,  row: 22, w: 2, toCol: 1,  toRow: 18, speed: 0.62, mode: 'loop' },
      { col: 33, row: 17, w: 2, toCol: 33, toRow: 13, speed: 0.62, mode: 'loop' },
      { col: 1,  row: 12, w: 2, toCol: 1,  toRow: 4,  speed: 0.58, mode: 'loop' },
      { col: 33, row: 12, w: 2, toCol: 33, toRow: 4,  speed: 0.58, mode: 'loop' },
    ],
    windZones: [
      { col: 31, row: 5,  w: 2, h: 6, dir: 'up', power: 1.05 },
      { col: 3,  row: 5,  w: 2, h: 6, dir: 'up', power: 0.78 },
    ],
    gravityZones: [
      { col: 12, row: 5, w: 12, h: 8, scale: 0.4 },
    ],
    conveyors: [
      { col: 14, row: 22, w: 2, dir: 'right', speed: 118 },
      { col: 20, row: 22, w: 2, dir: 'left',  speed: 118 },
      { col: 14, row: 17, w: 2, dir: 'right', speed: 118 },
      { col: 19, row: 17, w: 3, dir: 'left',  speed: 118 },
    ],
    iceFloors: [
      { col: 18, row: 22, w: 2 },
      { col: 6,  row: 12, w: 3 },
      { col: 27, row: 12, w: 3 },
    ],
    timedSpikes: [
      { col: 12, row: 22, w: 1, period: 3.4, activeDur: 1.0, warnDur: 0.65, offset: 0 },
      { col: 23, row: 22, w: 1, period: 3.4, activeDur: 1.0, warnDur: 0.65, offset: 1.4 },
      { col: 11, row: 17, w: 1, period: 3.3, activeDur: 1.0, warnDur: 0.65, offset: 0.5 },
      { col: 24, row: 17, w: 1, period: 3.3, activeDur: 1.0, warnDur: 0.65, offset: 1.7 },
    ],
    bumpers: [
      { col: 11, row: 20, r: 16, power: 1.05, color: 'gold' },
      { col: 24, row: 20, r: 16, power: 1.05, color: 'cyan' },
      { col: 12, row: 15, r: 16, power: 1.05, color: 'emerald' },
      { col: 23, row: 15, r: 16, power: 1.05, color: 'pink' },
    ],
    springs: [
      { col: 4,  row: 17, dir: 'up', power: 1.22 },
      { col: 30, row: 17, dir: 'up', power: 1.22 },
      { col: 5,  row: 12, dir: 'up', power: 1.24 },
      { col: 30, row: 12, dir: 'up', power: 1.24 },
    ],
    phaseBlocks: [
      { col: 12, row: 18, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'violet' },
      { col: 22, row: 18, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'amber' },
      { col: 11, row: 13, w: 2, h: 1, phase: 0, period: 2.8, offset: 0, color: 'cyan' },
      { col: 23, row: 13, w: 2, h: 1, phase: 1, period: 2.8, offset: 0, color: 'cyan' },
    ],
    crumblePlatforms: [
      { col: 10, row: 23, w: 2, delay: 0.6, respawn: 2.8 },
      { col: 24, row: 23, w: 2, delay: 0.6, respawn: 2.8 },
      { col: 17, row: 13, w: 2, delay: 0.6, respawn: 2.8 },
    ],
    iceBlocks: [
      { col: 7,  row: 21, w: 1, h: 2 },
    ],
    fireWalls: [
      { col: 28, row: 21, w: 1, h: 2 },
    ],
    enemies: [
      { type: 'beetle', col: 10, row: 25, minCol: 9,  maxCol: 11, dir: 1,  speed: 62 },
      { type: 'golem',  col: 6,  row: 17, minCol: 5,  maxCol: 7,  dir: -1, speed: 40 },
      { type: 'bat',    col: 18, row: 15, minCol: 6,  maxCol: 29, dir: 1,  speed: 78 },
      { type: 'totem',  col: 9,  row: 22, fireDir: 'right', fireRate: 3.0, initialDelay: 2.6 },
      { type: 'totem',  col: 26, row: 22, fireDir: 'left',  fireRate: 3.0, initialDelay: 2.8 },
    ],
    gates: [
      { col: 9,  row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
      { col: 10, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'coral' },
      { col: 11, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'emerald' },
      { col: 12, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 23, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'violet' },
      { col: 24, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'sky' },
      { col: 25, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'teal' },
      { col: 26, row: 2, w: 1, h: 2, dir: 'up', travel: 2, group: 'amber' },
    ],
  },
];
