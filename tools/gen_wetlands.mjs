// Genera config/levels/level06.json: "Reedwater Delta" 307x205 (circa 10 volte il deserto), piatta, NON simmetrica,
// senza vicoli ciechi. Uso (dalla cartella del repo): node tools/gen_wetlands.mjs
//
// Mappa originale. Un fiume scende da nord, si allarga in un lago con l'isola della moschea (C) e si divide in tre
// rami che sfociano nel mare a sud. Tra i rami: acquitrini (stagni a chiazze, canneti, fango), argini con strade
// sterrate e ponti di assi. La base blu è il porto sulla costa a sud-ovest, quella rossa il villaggio su palafitte
// a nord-est. Bandiere: A stazione di pompaggio (blu), B villaggio di pescatori, C isola della moschea, D deposito,
// E diga del bacino (rossa), F traliccio radio, G fattoria. Le distanze sono bilanciate a coppie: D e G più vicine
// ai blu, B e F più vicine ai rossi. La mappa non è simmetrica: si scrive cella per cella (niente g.set, che
// ricopia la cella ruotata).
// Gli stagni a chiazze che chiudono una tasca (vicolo cieco) vengono tolti in automatico prima di scrivere.
import fs from 'node:fs';
import path from 'node:path';
import { createGrid, random, writeLevel } from './levelgen.mjs';
import { checkGrid, walkGrid } from './check_level.mjs';

const W = 307;
const H = 205;
const g = createGrid(W, H, '.');
const { G } = g;
const rnd = random(20261208);
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const get = (x, y) => (inside(x, y) ? G[y][x] : '#');
/** Scrittura diretta (mappa non simmetrica); `only` = caratteri sostituibili. */
function put(x, y, c, only) {
  x = Math.round(x);
  y = Math.round(y);
  if (!inside(x, y) || (only && !only.includes(G[y][x]))) return;
  G[y][x] = c;
}
function fill(x0, y0, x1, y1, c, only) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c, only);
}
function disc(cx, cy, r, c, only) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
      if (Math.hypot(x - cx, y - cy) <= r) put(x, y, c, only);
}
function ellipse(cx, cy, rx, ry, c, only) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c, only);
}
/** Percorre una spezzata a passi di mezzo tile. */
function walk(points, fn) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let j = 0; j <= n; j++) fn(x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n, i + j / n);
  }
}

// rumore di valore stabile (stagni, fango, bordo)
function hash(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, scale, s) {
  const fx = x / scale;
  const fy = y / scale;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sm = (t) => t * t * (3 - 2 * t);
  const a = hash(ix, iy, s) + (hash(ix + 1, iy, s) - hash(ix, iy, s)) * sm(tx);
  const b = hash(ix, iy + 1, s) + (hash(ix + 1, iy + 1, s) - hash(ix, iy + 1, s)) * sm(tx);
  return a + (b - a) * sm(ty);
}

const OPEN = ['.', 'b', 'k', 'm', ':', ';', 'P'];
const WATER = ['~', 'o'];
const SOLID = new Set(['#', '~', 'o', 'W', 'M', 'R', 'h', '-', '|', 'x', 'H', 's', 'P', 'Q']);

// ---------- bordo: bosco a nord/ovest/est, mare a sud ----------
const coastY = (x) => 190 + 3 * Math.sin(x * 0.045) + 1.6 * Math.sin(x * 0.13 + 1);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (y >= coastY(x)) { G[y][x] = '~'; continue; }
    const d = Math.min(x, y, W - 1 - x);
    const t = 2 + Math.round(1.5 * noise(x, y, 9, 1) + 1.2 * noise(x, y, 4, 2));
    if (d < t) G[y][x] = '#';
  }
}

// ---------- fiume, lago della moschea, rami del delta, canale, bacino della diga ----------
function river(points, half, wobble = 0.6) {
  walk(points, (x, y, t) => disc(x, y, half + wobble * Math.sin(t * 2.3 + x * 0.05), '~'));
}
const LAKE = [152, 99];
river([[166, -2], [160, 18], [169, 38], [161, 60], [151, 80], [152, 92]], 3.4);
ellipse(LAKE[0], LAKE[1], 21, 14, '~');
river([[138, 106], [124, 115], [106, 127], [96, 146], [82, 166], [72, 196]], 3.0); // ramo ovest
river([[150, 112], [151, 128], [158, 141], [151, 162], [155, 196]], 2.4); // ramo centrale
river([[168, 106], [184, 112], [204, 122], [220, 141], [234, 165], [244, 196]], 3.0); // ramo est
river([[2, 66], [30, 72], [62, 70], [96, 76], [126, 82], [146, 86]], 2.2, 0.4); // canale d'irrigazione a ovest
// bacino della diga (E) a nord-est: lago, sbarramento a sud, scarico che va nel ramo est
ellipse(258, 70, 17, 10, '~');
river([[248, 86], [240, 104], [228, 122], [216, 136]], 2.0, 0.3);
// isola della moschea
const island = (x, y) => ((x - LAKE[0]) / 11) ** 2 + ((y - LAKE[1]) / 7.5) ** 2 <= 1;
for (let y = 85; y <= 115; y++) for (let x = 135; x <= 170; x++) if (island(x, y)) G[y][x] = '.';

// ---------- acquitrini: stagni a chiazze (o), lontani dai fiumi e dalle zone abitate ----------
const KEEP = []; // zone senza stagni: [cx, cy, r]
const keep = (x, y, r) => KEEP.push([x, y, r]);
keep(30, 176, 26); // porto (base blu)
keep(281, 34, 24); // palafitte (base rossa)
keep(58, 136, 13); // A
keep(196, 172, 16); // B
keep(96, 40, 14); // D
keep(250, 92, 12); // E
keep(201, 40, 13); // F
keep(116, 166, 15); // G
const ponds = [];
const kept = (x, y) => KEEP.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r);
const nearWater = (x, y, r) => {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (get(x + dx, y + dy) === '~') return true;
  return false;
};
for (let y = 4; y < H - 4; y++) {
  for (let x = 4; x < W - 4; x++) {
    if (G[y][x] !== '.' || kept(x, y) || nearWater(x, y, 3)) continue;
    const wet = noise(x, y, 14, 5) * 0.65 + noise(x, y, 5, 6) * 0.35;
    if (wet > 0.66) ponds.push([x, y]);
  }
}
for (const [x, y] of ponds) G[y][x] = 'o';

// ---------- strade sugli argini (sopra l'acqua diventano ponti di assi) ----------
const ROADS = [];
function road(points, w = 4) {
  ROADS.push(points);
  walk(points, (cx, cy) => {
    const r = (w - 1) / 2 + 0.3;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if (Math.hypot(x - cx, y - cy) > r || !inside(x, y)) continue;
        const c = G[y][x];
        if (c === '~' || c === 'o') G[y][x] = c === 'o' && !nearWater(x, y, 1) ? '=' : 'n';
        else if (c === 'n') continue;
        else G[y][x] = '=';
      }
    }
  });
}
/** Passerella per la fanteria: assi solo sull'acqua, larga w. */
function footbridge(points, w = 2) {
  walk(points, (cx, cy) => {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(cx + i - (w - 1) / 2, cy + j - (w - 1) / 2, 'n', WATER);
  });
}
road([[24, 180], [40, 168], [52, 152], [58, 138]]); // porto -> A
road([[58, 138], [50, 116], [56, 92], [62, 70], [78, 54], [96, 42]]); // A -> canale -> D
road([[40, 168], [62, 172], [88, 170], [116, 167]]); // porto -> ramo ovest -> G
road([[116, 167], [140, 170], [168, 172], [196, 172]]); // G -> ramo centrale -> B
road([[196, 172], [214, 160], [232, 148], [250, 132], [262, 108], [264, 92]]); // B -> ramo est -> E
road([[264, 92], [276, 80], [282, 60], [280, 42]]); // E -> palafitte
road([[280, 42], [256, 42], [228, 40], [202, 40]]); // palafitte -> F
road([[202, 40], [182, 38], [164, 36], [130, 40], [96, 42]]); // F -> fiume -> D
road([[56, 100], [84, 100], [112, 99], [146, 99]], 4); // A/D -> ponte ovest dell'isola
road([[158, 99], [166, 99], [190, 94], [214, 88], [246, 88], [264, 92]], 4); // ponte est dell'isola -> diga
road([[214, 88], [210, 64], [202, 40]], 4); // diga -> F
road([[116, 167], [122, 146], [134, 126], [146, 112], [150, 104]], 3); // G -> passerella sud dell'isola
road([[196, 172], [186, 150], [174, 128], [160, 109], [155, 104]], 3); // B -> passerella sud-est dell'isola
// passerelle per la fanteria sui rami e sui canali
footbridge([[100, 136], [110, 138]]);
footbridge([[86, 156], [76, 154]]);
footbridge([[158, 148], [146, 148]]);
footbridge([[220, 132], [232, 128]]);
footbridge([[236, 178], [250, 176]]);
footbridge([[160, 70], [150, 66]]);
footbridge([[164, 14], [154, 14]]);
footbridge([[30, 66], [30, 76]]);
footbridge([[120, 74], [120, 86]]);
footbridge([[236, 108], [246, 110]]);

// ---------- strutture ----------
/** Edificio: muri `wall`, pavimento `floor`, porte = celle aperte, crolli a caso. */
function building(x0, y0, x1, y1, doors, { wall = 'M', floor = 'f', ruin = 0.06 } = {}) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === y0 || y === y1;
      if (!edge) put(x, y, rnd() < 0.05 ? 'r' : floor);
      else if (doors.some(([dx, dy]) => dx === x && dy === y)) put(x, y, floor);
      else put(x, y, rnd() < ruin ? 'R' : wall);
    }
  }
}
const clearArea = (x, y, r) => disc(x, y, r, '.', ['o', 'b', 'k', 'm', 'P', ':', ';']);

// porto (base blu): banchina di assi sulla costa, magazzini, container (casse), gru (muretti)
clearArea(30, 176, 22);
for (let x = 6; x <= 58; x++) for (let y = Math.floor(coastY(x)) - 3; y <= Math.floor(coastY(x)) + 1; y++) put(x, y, 'n', ['.', '~', '=']);
building(8, 160, 19, 168, [[19, 163], [19, 164], [13, 168], [14, 168], [8, 164]], { ruin: 0.02 });
building(44, 174, 55, 181, [[44, 177], [44, 178], [49, 174], [50, 174], [55, 178]], { ruin: 0.02 });
for (const [x, y] of [[24, 166], [25, 166], [28, 166], [29, 166], [33, 170], [34, 170], [33, 171], [10, 175], [11, 175], [12, 175]]) put(x, y, 'x');
fill(36, 160, 40, 160, 's');
fill(20, 156, 24, 156, 's');

// palafitte (base rossa): stagno con capanne su assi e passerelle verso riva
clearArea(281, 34, 20);
ellipse(286, 22, 13, 8, '~', ['.', '=', 'b', 'k', 'm']);
fill(277, 15, 295, 29, 'n', ['~']); // piattaforma: tutto il fondo dello stagno diventa assi sotto le capanne
for (const [x0, y0] of [[278, 16], [287, 16], [278, 23], [287, 23]]) {
  building(x0, y0, x0 + 6, y0 + 4, [[x0 + 3, y0 + 4], [x0, y0 + 2], [x0 + 6, y0 + 2]], { wall: '|', floor: 'f', ruin: 0 });
}
building(268, 40, 274, 46, [[271, 40], [271, 46], [268, 43], [274, 43]], { wall: 'W', ruin: 0.03 });

// A: stazione di pompaggio (mattoni) sul canale di scolo
clearArea(58, 136, 11);
building(60, 128, 69, 135, [[60, 131], [60, 132], [64, 135], [65, 135], [69, 131], [64, 128]]);
fill(48, 140, 48, 144, 's');
fill(66, 141, 70, 141, 's');
put(56, 129, 'x');
put(57, 129, 'x');

// B: villaggio di pescatori sulla costa, pontili
clearArea(196, 172, 15);
building(184, 162, 190, 167, [[187, 167], [184, 164], [190, 165]], { wall: 'W', floor: 'f', ruin: 0.12 });
building(202, 160, 209, 165, [[205, 165], [202, 162], [209, 163]], { wall: 'W', floor: 'f', ruin: 0.12 });
building(200, 178, 206, 183, [[203, 178], [200, 181], [206, 180]], { wall: 'W', floor: 'f', ruin: 0.12 });
for (let x = 182; x <= 214; x++) for (let y = Math.floor(coastY(x)) - 2; y <= Math.floor(coastY(x)) + 1; y++) put(x, y, 'n', ['.', '~', 'b', 'm']); // banchina dei pescatori
put(192, 176, 'H');
put(198, 168, 'x');

// C: moschea sull'isola (cortile con 4 porte, muro perimetrale spezzato)
building(147, 95, 157, 103, [[152, 95], [152, 103], [147, 99], [157, 99], [151, 95], [151, 103]], { wall: 'W', floor: 'r', ruin: 0.08 });
fill(149, 97, 155, 101, 'f');
put(149, 97, 'W'); // minareto
put(155, 101, 'W');

// D: deposito (casse, sacchi, capannone)
clearArea(96, 40, 13);
building(86, 30, 95, 36, [[90, 36], [91, 36], [86, 33], [95, 33]], { ruin: 0.04 });
for (const [x, y] of [[100, 32], [101, 32], [100, 33], [104, 36], [105, 36], [103, 46], [104, 46], [104, 47], [88, 46], [89, 46]]) put(x, y, 'x');
fill(92, 50, 98, 50, 's', ['.', ':']);
fill(108, 38, 108, 44, 's', ['.', ':']);

// E: diga: muro di pietra sul lato sud del bacino, coronamento di assi sullo scarico
for (let x = 240; x <= 276; x++) {
  const y = Math.round(70 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 258) / 17) ** 2))) + 1;
  if (get(x, y) !== '=' && get(x, y) !== 'n') put(x, y, 'W');
}
clearArea(250, 92, 9);
building(254, 94, 260, 99, [[257, 94], [254, 96], [260, 97], [257, 99]], { wall: 'M', ruin: 0.05 });
fill(240, 96, 243, 96, 's');

// F: traliccio radio: anello di sacchi con quattro varchi, casse al centro
clearArea(201, 40, 12);
for (let a = 0; a < 80; a++) {
  const t = (a / 80) * Math.PI * 2;
  put(201 + Math.cos(t) * 7, 47 + Math.sin(t) * 4.5, 's', ['.', 'm', 'k', 'b']);
}
for (const [x0, y0, x1, y1] of [[193, 46, 195, 48], [207, 46, 209, 48], [200, 42, 202, 43], [200, 51, 202, 52]]) fill(x0, y0, x1, y1, '.', ['s']);
put(201, 47, 'x');
building(188, 30, 194, 34, [[191, 34], [188, 32], [194, 32]], { ruin: 0.05 });

// G: fattoria: casale, campi, fienile, siepi con varchi
clearArea(116, 166, 13);
building(106, 156, 113, 161, [[109, 161], [110, 161], [106, 158], [113, 158]], { ruin: 0.05 });
building(122, 156, 127, 160, [[124, 160], [122, 158], [127, 158]], { wall: 'W', ruin: 0.08 });
fill(104, 174, 112, 180, ':', ['.', 'b', 'k']);
fill(122, 174, 132, 180, ';', ['.', 'b', 'k']);
put(118, 160, 'H');
put(119, 160, 'H');
for (let x = 103; x <= 133; x++) if (x % 10 > 2 && G[183][x] === '.') G[183][x] = 'h';

// ---------- dettagli: canneti sulle sponde, fango, boschetti, sassi ----------
for (let y = 1; y < H - 1; y++) {
  for (let x = 1; x < W - 1; x++) {
    if (G[y][x] !== '.') continue;
    const shore = WATER.includes(G[y - 1][x]) || WATER.includes(G[y + 1][x]) || WATER.includes(G[y][x - 1]) || WATER.includes(G[y][x + 1]);
    const r = rnd();
    if (shore && r < 0.3) G[y][x] = 'b'; // canne
    else if (!kept(x, y) && noise(x, y, 7, 9) > 0.7) G[y][x] = 'm'; // fango
    else if (r < 0.006) G[y][x] = 'k';
    else if (r < 0.012) G[y][x] = 'b';
  }
}
// boschetti di alberi (P) sui dossi più asciutti, lontano da strade e basi
for (let i = 0; i < 700; i++) {
  const x = 4 + Math.floor(rnd() * (W - 8));
  const y = 4 + Math.floor(rnd() * (H - 8));
  if (kept(x, y) || noise(x, y, 14, 5) > 0.42) continue;
  let free = true;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!['.', 'b', 'k', 'm'].includes(get(x + dx, y + dy))) free = false;
  if (free) G[y][x] = 'P';
}

// ---------- basi, bandiere, oggetti, mezzi ----------
const spot = (x, y, c, r = 1) => { fill(x - r, y - r, x + r, y + r, '.', ['b', 'k', 'm', 'P', ':', ';', 'o']); G[y][x] = c; };
spot(26, 172, '1', 2);
spot(282, 48, '2', 2);
spot(58, 138, 'A');
spot(196, 172, 'B');
spot(152, 99, 'C', 0);
spot(96, 41, 'D');
spot(250, 90, 'E');
spot(201, 47, 'F', 0);
spot(116, 166, 'G');
// mezzi: blu al porto, rossi alle palafitte
for (const [x, y, c] of [
  [34, 166, 'J'], [52, 158, 'J'], [16, 172, 'V'], [46, 186, 'V'], [24, 160, 'U'], [36, 154, 'U'],
  [268, 52, 'K'], [262, 44, 'K'], [290, 44, 'Y'], [276, 58, 'Y'], [292, 54, 'Z'], [266, 34, 'Z'],
]) spot(x, y, c, c === 'U' || c === 'Z' ? 2 : 1);
// armi e casse di munizioni
for (const [x, y, c] of [
  [64, 132, 'S'], [93, 33, 'L'], [150, 99, 'L'], [205, 162, 'S'], [110, 158, 'g'], [257, 96, 'g'], [191, 32, 'L'],
  [124, 158, 'S'], [271, 43, 'g'], [14, 164, 'g'], [203, 181, 'L'], [80, 100, 'S'], [240, 88, 'S'],
  [54, 140, 'a'], [100, 44, 'a'], [154, 101, 'a'], [192, 170, 'a'], [246, 94, 'a'], [205, 44, 'a'], [120, 168, 'a'],
  [30, 168, 'a'], [276, 48, 'a'], [130, 40, 'a'], [214, 92, 'a'],
]) spot(x, y, c, 0);

// ---------- celle percorribili isolate -> stagno; stagni che chiudono tasche -> tolti ----------
const assets = JSON.parse(fs.readFileSync(path.resolve('config/assets.json'), 'utf8'));
const level = {
  name: 'Reedwater Delta',
  description: 'A huge, flat river delta: reed marshes, embankment roads and plank bridges between the port and the stilt village.',
  tileset: 'countryside',
  fill: 'woods',
  weather: 'country_breeze',
  background: '#1e2e16',
  asymmetric: true,
  art: 'illustrated',
  briefingFocus: 'C',
};
function sealUnreachable() {
  const start = g.find('1');
  const seen = new Uint8Array(W * H);
  seen[start[1] * W + start[0]] = 1;
  const q = [start];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (!inside(nx, ny) || seen[ny * W + nx] || SOLID.has(G[ny][nx])) continue;
      seen[ny * W + nx] = 1;
      q.push([nx, ny]);
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (SOLID.has(G[y][x]) || seen[y * W + x]) continue;
      if (/[12A-GSLgJKVYUZa]/.test(G[y][x])) throw new Error(`unreachable ${G[y][x]} at ${x},${y}`);
      G[y][x] = 'o';
    }
  }
}
sealUnreachable();
for (let pass = 0; pass < 40; pass++) {
  const res = checkGrid(walkGrid({ ...level, legend: LEGEND(), map: g.rows() }, assets));
  if (!res.deadEnds.length) break;
  for (const d of res.deadEnds) {
    // tasca: toglie gli stagni attorno (apre altre uscite); allarga il raggio a ogni passata
    const m = 2 + pass;
    const [x0, y0, x1, y1] = d.box;
    fill(x0 - m, y0 - m, x1 + m, y1 + m, '.', ['o']);
  }
  sealUnreachable();
}

function LEGEND() {
  const grass = { tile: ['grass', 'grass2', 'grass3', 'grass4'], variantWeights: [6, 4, 2, 2] };
  const dirt = ['dirt', 'dirt2'];
  return {
    '.': grass,
    '=': dirt,
    m: dirt,
    '#': ['woods', 'woods2'],
    '~': 'water',
    o: 'water',
    n: 'planks',
    f: 'planks',
    W: 'stonewall',
    M: 'brick',
    r: 'rubble_floor',
    R: 'rubble',
    ':': 'field',
    ';': 'field_green',
    h: ['hedge', 'hedge2'],
    '-': 'fence_h',
    '|': 'fence_v',
    x: 'crate',
    H: 'hay',
    s: ['sandbags', 'sandbags2'],
    P: { tile: 'tree_base', prop: 'tree' },
    b: { ...grass, prop: 'bush_green' },
    k: { ...grass, prop: 'stone_grey' },
    S: { ...grass, pickup: 'shotgun' },
    g: { ...grass, pickup: 'grenades' },
    L: { ...grass, pickup: 'launcher' },
    a: { ...grass, pickup: 'ammo' },
    J: { ...grass, vehicle: 'jeep', team: 'blue', angleDeg: -45 },
    V: { ...grass, vehicle: 'tank', team: 'blue', angleDeg: -45 },
    U: { ...grass, vehicle: 'helicopter', team: 'blue', angleDeg: -45 },
    K: { ...grass, vehicle: 'jeep', team: 'red', angleDeg: 135 },
    Y: { ...grass, vehicle: 'tank', team: 'red', angleDeg: 135 },
    Z: { ...grass, vehicle: 'helicopter', team: 'red', angleDeg: 135 },
    1: { ...grass, spawn: 'blue' },
    2: { ...grass, spawn: 'red' },
    A: { ...grass, flag: 'A' },
    B: { ...grass, flag: 'B' },
    C: { ...grass, flag: 'C' },
    D: { ...grass, flag: 'D' },
    E: { ...grass, flag: 'E' },
    F: { ...grass, flag: 'F' },
    G: { ...grass, flag: 'G' },
  };
}

writeLevel('config/levels/level06.json', {
  ...level,
  legend: LEGEND(),
  flags: {
    A: { owner: 'blue' },
    B: { owner: null },
    C: { owner: null, radius: 48, captureTime: 10 },
    D: { owner: null },
    E: { owner: 'red' },
    F: { owner: null },
    G: { owner: null },
  },
}, g);
