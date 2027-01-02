// Genera config/levels/level07.json (Wadi al-Sahl). Uso: node tools/gen_wadi.mjs
import { createGrid, random, writeLevel } from './levelgen.mjs';

const g = createGrid(173, 117);
const { G, W, H } = g;
const rnd = random(35719);

function put(x, y, tile, only) {
  if (g.inside(x, y) && (!only || only.includes(G[y][x]))) G[y][x] = tile;
}

function fill(x0, y0, x1, y1, tile) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) put(x, y, tile);
  }
}

function ellipse(cx, cy, rx, ry, tile, only, rough = 0) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1 + rough * Math.sin(x * 0.9 + y * 0.7)) put(x, y, tile, only);
    }
  }
}

function route(points, radius, tile, only) {
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, radius, radius, tile, only);
    }
  }
}

function room(x, y, w, h, wall, floor, axis) {
  fill(x, y, x + w - 1, y + h - 1, wall);
  fill(x + 1, y + 1, x + w - 2, y + h - 2, floor);
  if (axis === 'east-west') {
    const door = y + Math.floor((h - 3) / 2);
    fill(x, door, x, door + 2, floor);
    fill(x + w - 1, door, x + w - 1, door + 2, floor);
  } else {
    const door = x + Math.floor((w - 3) / 2);
    fill(door, y, door + 2, y, floor);
    fill(door, y + h - 1, door + 2, y + h - 1, floor);
  }
}

function bunker(x, y, w, h, axis) {
  const bevel = 2;
  const footprint = (a, b) => a >= 0 && b >= 0 && a < w && b < h
    && Math.min(a, w - 1 - a) + Math.min(b, h - 1 - b) >= bevel;
  for (let b = 0; b < h; b++) {
    for (let a = 0; a < w; a++) {
      if (!footprint(a, b)) continue;
      const perimeter = !footprint(a - 1, b) || !footprint(a + 1, b)
        || !footprint(a, b - 1) || !footprint(a, b + 1);
      const door = axis === 'east-west'
        ? (a === 0 || a === w - 1) && Math.abs(b - Math.floor(h / 2)) <= 1
        : (b === 0 || b === h - 1) && Math.abs(a - Math.floor(w / 2)) <= 1;
      put(x + a, y + b, perimeter && !door ? 'b' : '+');
    }
  }
}

function nest(x, y, side, launcher = false) {
  ellipse(x, y, 2.8, 2.5, '+');
  fill(x + 2 * side, y - 1, x + 2 * side, y + 1, 'j');
  put(x, y - 2, 'u');
  put(x, y + 2, 'u');
  put(x + side, y - 2, 'u');
  put(x + side, y + 2, 'u');
  put(x, y, launcher ? (side > 0 ? 'R' : 'P') : (side > 0 ? 'M' : 'Q'));
}

// Scarpata esterna e dorsali di arenaria. Il wadi curva tra i due lati della valle.
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const rim = 3 + Math.sin(x * 0.15 + y * 0.12) + 1.1 * Math.sin(x * 0.36 - y * 0.25);
    if (Math.min(x, y, W - 1 - x, H - 1 - y) < rim) G[y][x] = '#';
  }
}
for (const [x, y, rx, ry] of [[15, 44, 8, 19], [54, 68, 11, 6], [69, 13, 9, 6],
  [112, 13, 13, 6], [115, 64, 10, 5], [155, 68, 8, 15], [143, 104, 13, 6]]) {
  ellipse(x, y, rx + 3, ry + 2, ':', '.', 0.16);
  ellipse(x, y, rx, ry, '#', '.:', 0.22);
}
for (let y = 1; y < H - 1; y++) {
  const center = 85 + 9 * Math.sin((y - 11) * 0.052) + 4 * Math.sin(y * 0.106);
  const water = 1.9 + 1.2 * (1 + Math.cos(y * 0.13));
  for (let x = Math.floor(center - water - 4); x <= Math.ceil(center + water + 4); x++) {
    if (Math.abs(x - center) <= water) put(x, y, '~');
    else if (y >= 4 && y < H - 4) put(x, y, ':', '.');
    else put(x, y, '#', '.');
  }
}

// I tre attraversamenti collegano due anelli stradali. Le diramazioni passano sia per le basi sia per gli obiettivi.
const sand = '.:';
route([[16, 96], [34, 84], [39, 62], [49, 43], [58, 24], [77, 24]], 3.2, '=', sand);
route([[16, 96], [35, 101], [54, 96], [73, 94]], 3.4, '=', sand);
route([[34, 84], [51, 81], [65, 66], [77, 57]], 3, '=', sand);
route([[58, 24], [67, 36], [70, 50], [77, 57]], 2.8, '=', sand);
route([[154, 21], [139, 34], [124, 32], [101, 24]], 3.3, '=', sand);
route([[139, 34], [132, 52], [139, 69], [123, 86], [104, 94]], 3.1, '=', sand);
route([[124, 32], [119, 47], [104, 57], [98, 76], [104, 94]], 3.2, '=', sand);
route([[154, 21], [154, 43], [149, 53], [132, 52]], 3, '=', sand);
for (const [y, left, right, radius] of [[24, 77, 103, 3.5], [57, 77, 105, 4], [94, 73, 106, 3.5]]) {
  route([[left, y], [right, y]], radius, '=', '.:');
  route([[left, y], [right, y]], radius, '-', '~');
}

// Campo di spedizione blu. L'eliporto è nel piazzale e le tende sono tettoie aperte.
fill(9, 87, 25, 106, '+');
fill(9, 87, 20, 87, 's');
fill(9, 87, 9, 102, 's');
fill(13, 106, 23, 106, 's');
for (const [x, y] of [[12, 89], [12, 93], [12, 101], [23, 101]]) put(x, y, 't');
nest(27, 90, 1);
nest(29, 86, 1, true);
put(17, 103, 'H');
put(18, 103, 'U');
put(20, 95, 'V');
put(22, 99, 'J');
put(16, 96, '1');
put(32, 83, 'A');

// Quartiere occidentale. La cupola e il cortile lastricato aprono una piazza tra i vicoli.
for (const [x, y, w, h, wall, axis] of [[34, 32, 8, 6, 'w', 'east-west'], [43, 29, 8, 7, 'h', 'north-south'],
  [54, 31, 7, 9, 'w', 'east-west'], [32, 44, 8, 7, 'w', 'north-south'], [40, 50, 9, 7, 'h', 'east-west'],
  [54, 47, 8, 8, 'w', 'north-south'], [36, 57, 7, 7, 'w', 'east-west'], [48, 23, 9, 4, 'h', 'east-west']]) {
  room(x, y, w, h, wall, 'f', axis);
}
fill(42, 38, 53, 47, 'f');
fill(42, 38, 45, 38, 'm');
fill(50, 47, 53, 47, 'm');
put(44, 40, 'd');
put(48, 43, 'B');
put(52, 45, 'a');
ellipse(28, 22, 6, 3.5, '~', '.');
for (const [x, y] of [[22, 21], [24, 17], [30, 17], [34, 22], [28, 27], [35, 27], [41, 40], [52, 40]]) put(x, y, 'p');

// Fortino al ponte centrale. Lo spiazzo conteso ha accessi da ponte, strada alta e sentiero meridionale.
fill(91, 48, 104, 66, '+');
bunker(96, 48, 10, 7, 'east-west');
bunker(97, 60, 9, 8, 'north-south');
fill(91, 49, 91, 53, 'b');
fill(94, 63, 94, 68, 'b');
nest(94, 55, -1);
nest(77, 62, 1, true);
put(96, 57, 'C');
put(101, 62, 'L');
put(102, 52, 'a');

// Deposito orientale. Piazzali di manovra, tettoie, ricoveri e casse.
fill(111, 77, 140, 96, '+');
bunker(112, 78, 8, 7, 'east-west');
bunker(128, 79, 10, 6, 'north-south');
room(124, 90, 11, 6, 'w', 'f', 'east-west');
fill(111, 87, 111, 95, 's');
fill(135, 96, 140, 96, 's');
for (const [x, y] of [[115, 90], [118, 91], [136, 88], [139, 88], [130, 87], [120, 78]]) put(x, y, 'c');
for (const [x, y] of [[113, 86], [137, 92]]) put(x, y, 't');
nest(141, 80, 1);
put(123, 86, 'D');
put(119, 89, 'a');
put(137, 86, 'g');

// Presidio rosso a nord-est e posto radio sulla strada alta.
fill(143, 13, 161, 29, '+');
bunker(144, 14, 7, 6, 'east-west');
bunker(156, 23, 6, 6, 'north-south');
fill(152, 13, 161, 13, 's');
fill(161, 13, 161, 20, 's');
fill(143, 26, 148, 26, 's');
nest(141, 26, -1);
nest(135, 38, -1, true);
put(157, 17, 'H');
put(156, 17, 'Z');
put(151, 22, 'Y');
put(151, 26, 'K');
put(154, 21, '2');
put(139, 34, 'E');
fill(116, 28, 128, 38, '+');
bunker(117, 29, 7, 6, 'east-west');
put(126, 30, 'i');
put(123, 36, 'F');
put(120, 33, 'L');

// Stazione di pompaggio e palmeti presso il guado meridionale.
ellipse(60, 101, 7, 3, '~', '.:');
room(54, 89, 8, 6, 'h', '+', 'north-south');
room(62, 96, 7, 6, 'w', 'f', 'east-west');
fill(68, 96, 68, 98, 'f');
nest(66, 89, 1, true);
put(56, 96, 'G');
put(59, 93, 'a');
for (const [x, y] of [[52, 102], [56, 105], [61, 106], [66, 104], [68, 101], [57, 99]]) put(x, y, 'p', '.:');

// Relitti e crateri segnano due vecchi scontri lungo le strade d'accesso.
for (const [x, y, rx, ry] of [[69, 49, 4, 2], [73, 52, 2.5, 2], [63, 54, 4, 2.5],
  [112, 99, 5, 3], [117, 104, 3, 2], [103, 101, 3.5, 2], [101, 42, 4, 2.5]]) {
  ellipse(x, y, rx + 1.5, ry + 1, ':', '.', 0.14);
  ellipse(x, y, rx, ry, 'r', '.:', 0.18);
}
for (const [x, y] of [[63, 54], [113, 99], [101, 42]]) put(x, y, 'X', 'r');

// Dettagli ripetibili lontano da strade, edifici e area dei pennoni.
for (let y = 6; y < H - 6; y++) {
  for (let x = 6; x < W - 6; x++) {
    if (G[y][x] !== '.' || rnd() > 0.023) continue;
    put(x, y, rnd() < 0.5 ? 'o' : 'k');
  }
}

const sandTiles = ['sand', 'sand2', 'sand3', 'sand4'];
const flags = Object.fromEntries([...'ABCDEFG'].map(id => [id, {
  owner: id === 'A' ? 'blue' : id === 'E' ? 'red' : null,
  ...(id === 'C' ? { radius: 48, captureTime: 10 } : {}),
}]));
const legend = {
  '.': { tile: sandTiles, variantWeights: [5, 3, 2, 1] },
  '#': ['rock', 'rock2'],
  '=': ['road', 'road2', 'road3'],
  ':': 'wadi_silt',
  '~': 'water',
  '-': 'wadi_bridge',
  '+': 'concrete',
  'w': ['adobe', 'adobe2'],
  'h': ['plaster', 'plaster2'],
  'f': ['terracotta', 'terracotta2'],
  'm': ['lowwall', 'lowwall2'],
  'b': 'bunker_wall',
  's': 'desert_sandbags',
  'v': 'desert_sandbags_vertical',
  'u': 'wadi_low_sandbags',
  'j': 'wadi_low_sandbags_vertical',
  'c': 'crate',
  'p': { tile: 'palm_base', prop: 'palm' },
  'o': { tile: sandTiles, prop: 'bush_dry' },
  'k': { tile: sandTiles, prop: 'stone_grey' },
  't': { tile: 'concrete', prop: 'wadi_field_tent' },
  'd': { tile: 'bunker_wall', prop: 'wadi_dome' },
  'i': { tile: 'bunker_wall', prop: 'wadi_antenna' },
  'r': 'wadi_crater',
  'X': { tile: 'rubble', prop: 'wadi_wreck' },
  'a': { tile: 'concrete', pickup: 'ammo' },
  'L': { tile: 'concrete', pickup: 'launcher' },
  'g': { tile: 'concrete', pickup: 'grenades' },
  '1': { tile: 'concrete', spawn: 'blue' },
  '2': { tile: 'concrete', spawn: 'red' },
  'M': { tile: 'concrete', vehicle: 'fixed_mg', angleDeg: 0 },
  'R': { tile: 'concrete', vehicle: 'fixed_launcher', angleDeg: 0 },
  'Q': { tile: 'concrete', vehicle: 'fixed_mg', angleDeg: 180 },
  'P': { tile: 'concrete', vehicle: 'fixed_launcher', angleDeg: 180 },
  'J': { tile: 'concrete', vehicle: 'jeep', team: 'blue', angleDeg: -30 },
  'V': { tile: 'concrete', vehicle: 'tank', team: 'blue', angleDeg: -30 },
  'H': { tile: 'concrete', prop: 'wadi_helipad' },
  'U': { tile: 'concrete', vehicle: 'helicopter', team: 'blue', angleDeg: -30 },
  'K': { tile: 'concrete', vehicle: 'jeep', team: 'red', angleDeg: 145 },
  'Y': { tile: 'concrete', vehicle: 'tank', team: 'red', angleDeg: 145 },
  'Z': { tile: 'concrete', vehicle: 'helicopter', team: 'red', angleDeg: 145 },
  ...Object.fromEntries(Object.keys(flags).map(id => [id, { tile: 'concrete', flag: id }])),
};

writeLevel('config/levels/level07.json', {
  name: 'Wadi al-Sahl',
  description: 'An asymmetric desert valley, with a domed old town and fortified crossings between an expedition camp and a military garrison.',
  tileset: 'desert',
  fill: 'rock',
  weather: 'desert_wind',
  background: '#60422c',
  asymmetric: true,
  art: 'illustrated',
  briefingFocus: 'C',
  legend,
  flags,
}, g);
