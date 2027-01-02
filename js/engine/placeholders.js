// Generazione procedurale di grafica placeholder in stile pixel-art.
// Usata quando un asset in assets.json ha "src": null o l'immagine non viene trovata.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rect(g, x, y, w, h, color) {
  if (g.illustrated && w >= 3 && h >= 3) {
    g.fillStyle = illustratedFill(g, x, y, x + w * 0.3, y + h, color);
    g.beginPath();
    g.roundRect(x, y, w, h, Math.min(1.2, w * 0.15, h * 0.15));
    g.fill();
    return;
  }
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function illustratedFill(g, x0, y0, x1, y1, color) {
  if (!/^#[a-f\d]{6}$/i.test(color)) return color;
  const c = parseInt(color.slice(1), 16);
  const rgb = [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  const tint = (mix, toward) => `rgb(${rgb.map((v, i) => Math.round(v + (toward[i] - v) * mix)).join(',')})`;
  const gradient = g.createLinearGradient(x0, y0, x1, y1);
  gradient.addColorStop(0, tint(0.14, [255, 242, 211]));
  gradient.addColorStop(0.55, color);
  gradient.addColorStop(1, tint(0.21, [27, 38, 51]));
  return gradient;
}

/** Disco "pixelato": riempie i pixel il cui centro cade nel cerchio. */
function disc(g, cx, cy, r, color) {
  if (g.illustrated) {
    ellipse(g, cx, cy, r, r, color);
    return;
  }
  g.fillStyle = color;
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) g.fillRect(x, y, 1, 1);
    }
  }
}

/** Ellisse "pixelata" (assi allineati). */
function ellipse(g, cx, cy, rx, ry, color) {
  if (g.illustrated && rx > 0 && ry > 0) {
    g.fillStyle = illustratedFill(g, cx - rx * 0.5, cy - ry, cx + rx * 0.5, cy + ry, color);
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    return;
  }
  g.fillStyle = color;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) g.fillRect(x, y, 1, 1);
    }
  }
}

/** Linea di Bresenham con pennello quadrato di lato "size". */
function line(g, x0, y0, x1, y1, color, size = 1) {
  if (g.illustrated && (x0 !== x1 || y0 !== y1)) {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = size;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x0 + 0.5, y0 + 0.5);
    g.lineTo(x1 + 0.5, y1 + 0.5);
    g.stroke();
    g.restore();
    return;
  }
  g.fillStyle = color;
  // Bresenham vuole interi: con coordinate frazionarie "x0 === x1" non diventerebbe mai vero (ciclo infinito)
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    g.fillRect(x0, y0, size, size);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Contorno di 1px attorno ai pixel opachi della regione (stile pixel-art). */
function addOutline(g, x0, w, h, color) {
  const img = g.getImageData(x0, 0, w, h);
  const d = img.data;
  const src = new Uint8ClampedArray(d);
  const [r, gr, b] = hexToRgb(color);
  const opaque = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] > 0) continue;
      if (opaque(x - 1, y) || opaque(x + 1, y) || opaque(x, y - 1) || opaque(x, y + 1)) {
        d[i] = r;
        d[i + 1] = gr;
        d[i + 2] = b;
        d[i + 3] = 255;
      }
    }
  }
  g.putImageData(img, x0, 0);
}

/** PRNG deterministico, per dettagli "casuali" ma stabili. */
function rng(seed) {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// matrice di Bayer 4x4 (soglie 0..1) per retinare le sfumature
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** Valore pseudo-casuale stabile 0..1 per il punto intero (x, y). */
function hash2(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Rumore a valori morbido 0..1 (interpolazione smoothstep tra i nodi della griglia intera). */
function vnoise(x, y, seed = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/**
 * Rettangolo ruotato di "ang" attorno al centro (cx, cy): len lungo l'asse, wid di traverso. paint(u, v) dà il
 * colore del pixel (u = 0..len-1 lungo, v = 0..wid-1 di traverso) o null per lasciarlo vuoto.
 */
function rotRect(g, cx, cy, len, wid, ang, paint) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const R = Math.ceil(Math.hypot(len, wid) / 2) + 1;
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = dx * c + dy * s + len / 2;
      const v = -dx * s + dy * c + wid / 2;
      if (u < 0 || v < 0 || u >= len || v >= wid) continue;
      const col = paint(Math.floor(u), Math.floor(v));
      if (col) rect(g, x, y, 1, 1, col);
    }
  }
}

/**
 * Lamiera bruciata (carcasse, placeholder.charFrame = indice del fotogramma): sui pixel opachi chiazze di fuliggine
 * quasi nera, ruggine (char.rust) dove la vernice è bruciata via, fori neri e qualche pixel di cenere chiara.
 */
function applyChar(g, x0, w, h, p) {
  const ch = p.char || {};
  const rust = (ch.rust || ['#4a2e1a', '#5a3820', '#3a2414']).map(hexToRgb);
  const soot = hexToRgb(ch.soot || '#0c0a08');
  const ash = hexToRgb(ch.ash || '#6a625a');
  const img = g.getImageData(x0, 0, w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] === 0) continue;
      const n = vnoise(x / 3, y / 3, 21);
      const r = hash2(x, y, 5);
      let c = null;
      if (r > 0.975) c = soot; // foro
      else if (r < 0.03) c = ash;
      else if (n > 0.72 && r > 0.25) c = rust[Math.floor(hash2(x, y, 9) * rust.length)];
      else if (n < 0.26 && r < 0.5) c = soot;
      if (c) [d[i], d[i + 1], d[i + 2]] = c;
    }
  }
  g.putImageData(img, x0, 0);
}

/**
 * Mimetica (placeholder.camouflage = { scale, seed, split: [basso, alto], tones: [[corpo, luce, ombra], ...] }): i pixel
 * dei toni del corpo (body, bodyLight, bodyDark) prendono i toni della macchia dove il rumore è sotto split[0]
 * (tones[0]) o sopra split[1] (tones[1]); stessa macchia in tutti i fotogrammi (coordinate del fotogramma).
 */
function applyCamo(g, x0, w, h, p) {
  const cm = p.camouflage;
  const src = [p.body, p.bodyLight, p.bodyDark].map((c) => (c ? hexToRgb(c).join(',') : null));
  const tones = (cm.tones || []).map((t) => t.map(hexToRgb));
  const [lo, hi] = cm.split || [0.36, 0.64];
  const img = g.getImageData(x0, 0, w, h);
  const d = img.data;
  const sc = cm.scale ?? 5;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] === 0) continue;
      const k = src.indexOf(`${d[i]},${d[i + 1]},${d[i + 2]}`);
      if (k < 0) continue;
      const n = vnoise(x / sc, y / sc, cm.seed ?? 3) * 0.75 + vnoise(x / (sc * 0.45), y / (sc * 0.45), (cm.seed ?? 3) + 9) * 0.25;
      const t = n < lo ? tones[0] : n > hi ? tones[1] : null;
      if (!t || !t[k]) continue;
      [d[i], d[i + 1], d[i + 2]] = t[k];
    }
  }
  g.putImageData(img, x0, 0);
}

// ---------- Armi ----------
// Ogni arma è vista dall'alto, canna verso destra, asse sulle righe cy-1..cy
// (caricatore ecc. possono sporgere sotto fino a cy+2). x = pixel più a sinistra.

const GUNS = {
  rifle: {
    length: 14,
    draw(g, x, cy, p, noMag = false) {
      rect(g, x, cy - 1, 3, 2, p.gunDark); // calcio
      rect(g, x + 3, cy - 1, 6, 2, p.gun); // castello
      rect(g, x + 3, cy - 1, 6, 1, p.gunLight);
      rect(g, x + 4, cy - 1, 2, 1, p.optic || '#3a4a52'); // ottica
      rect(g, x + 5, cy - 1, 1, 1, p.opticGlass || '#7ab0c0');
      if (!noMag) {
        rect(g, x + 6, cy + 1, 2, 2, p.gunDark); // caricatore curvo
        rect(g, x + 6, cy + 1, 1, 1, p.gun);
      }
      rect(g, x + 9, cy - 1, 3, 2, p.gun); // astina
      rect(g, x + 9, cy, 3, 1, p.gunDark);
      rect(g, x + 12, cy - 1, 2, 1, p.gun); // canna sottile
      rect(g, x + 13, cy - 1, 1, 1, p.gunDark); // volata
    },
  },
  p90: {
    length: 11,
    draw(g, x, cy, p, noMag = false) {
      rect(g, x, cy - 1, 9, 3, p.gun);
      rect(g, x, cy + 1, 8, 1, p.gunDark);
      rect(g, x + 2, cy, 2, 1, p.gunDark);
      if (!noMag) rect(g, x + 1, cy - 1, 6, 1, p.gunLight);
      rect(g, x + 7, cy - 2, 2, 1, p.gunDark);
      rect(g, x + 9, cy - 1, 2, 1, p.gunDark);
    },
  },
  shotgun: {
    length: 14,
    draw(g, x, cy, p) {
      rect(g, x, cy - 1, 3, 2, p.wood); // calcio
      rect(g, x, cy, 3, 1, p.woodDark);
      rect(g, x + 1, cy - 1, 1, 1, p.woodLight || p.wood);
      rect(g, x + 3, cy - 1, 4, 2, p.gun); // castello
      rect(g, x + 3, cy - 1, 4, 1, p.gunLight);
      rect(g, x + 5, cy, 1, 1, p.shell || '#a8322a'); // finestra d'espulsione con la cartuccia
      rect(g, x + 7, cy - 1, 7, 1, p.gun); // canna
      rect(g, x + 7, cy, 7, 1, p.gunDark); // serbatoio tubolare
      rect(g, x + 9, cy - 1, 3, 2, p.wood); // pompa zigrinata
      rect(g, x + 9, cy, 3, 1, p.woodDark);
      rect(g, x + 10, cy - 1, 1, 2, p.woodDark);
      rect(g, x + 13, cy - 1, 1, 1, p.gunDark); // volata
    },
  },
  pistol: {
    length: 5,
    draw(g, x, cy, p) {
      rect(g, x, cy - 1, 5, 2, p.gun);
      rect(g, x + 1, cy - 1, 3, 1, p.gunLight); // carrello
      rect(g, x + 2, cy - 1, 1, 1, p.gun); // finestra d'espulsione
      rect(g, x + 4, cy - 1, 1, 2, p.gunDark); // volata
    },
  },
  // lanciarazzi a spalla: tubo verde oliva, svaso posteriore, mirino; il razzo (testata) sporge davanti
  launcher: {
    length: 20,
    draw(g, x, cy, p, noRocket = false) {
      const tube = p.tube || '#4f5e33';
      const light = p.tubeLight || '#7a8a52';
      const dark = p.tubeDark || '#3a4626';
      rect(g, x, cy - 2, 2, 4, dark); // svaso posteriore
      rect(g, x + 2, cy - 1, 14, 2, tube);
      rect(g, x + 2, cy - 1, 14, 1, light);
      rect(g, x + 7, cy - 2, 3, 1, p.gunDark); // mirino
      rect(g, x + 8, cy + 1, 2, 1, p.gunDark); // impugnatura
      if (!noRocket) {
        rect(g, x + 16, cy - 2, 3, 4, p.warhead || '#5a6448'); // testata
        rect(g, x + 19, cy - 1, 1, 2, p.warheadTip || '#2e3424');
      }
    },
  },
};

/**
 * Come il soldato impugna ciascuna arma (coordinate relative al pivot cx,cy e al centro busto bx).
 * gunX = x dell'arma; right/left: spalla, fine del braccio (spessore 2) e guanto (2x2).
 * Ricarica: reloadCycles = quante volte la mano sinistra va alla tasca del giubbotto
 * (1 = caricatore, >1 = cartucce una alla volta); hidesMag = il caricatore sparisce a metà.
 */
const GRIPS = {
  rifle: (cx, cy, bx) => ({
    gunX: cx - 2,
    right: { shoulder: [bx, cy + 4], hand: [cx + 2, cy + 1], glove: [cx + 2, cy] },
    left: { shoulder: [bx, cy - 6], hand: [cx + 5, cy - 2], glove: [cx + 6, cy - 2] },
    reloadCycles: 1,
    hidesMag: true,
    carry: 'mag',
  }),
  p90: (cx, cy, bx) => ({
    gunX: cx - 2,
    right: { shoulder: [bx, cy + 4], hand: [cx + 1, cy + 1], glove: [cx + 1, cy] },
    left: { shoulder: [bx, cy - 6], hand: [cx + 4, cy - 2], glove: [cx + 5, cy - 2] },
    reloadCycles: 1,
    hidesMag: true,
    carry: 'mag',
  }),
  shotgun: (cx, cy, bx) => ({
    gunX: cx - 2,
    right: { shoulder: [bx, cy + 4], hand: [cx + 2, cy + 1], glove: [cx + 2, cy] },
    left: { shoulder: [bx, cy - 6], hand: [cx + 7, cy - 2], glove: [cx + 8, cy - 2] },
    reloadCycles: 3,
    hidesMag: false,
    carry: 'shell',
  }),
  // lanciarazzi in spalla: il tubo sporge dietro la spalla, mano destra sull'impugnatura, sinistra avanti
  launcher: (cx, cy, bx) => ({
    gunX: cx - 8,
    right: { shoulder: [bx, cy + 4], hand: [cx, cy + 1], glove: [cx, cy + 1] },
    left: { shoulder: [bx, cy - 6], hand: [cx + 4, cy - 2], glove: [cx + 5, cy - 2] },
    reloadCycles: 1,
    hidesMag: true,
    carry: 'rocket',
  }),
  // pistola a due mani, braccia tese in avanti
  pistol: (cx, cy, bx) => ({
    gunX: cx + 6,
    right: { shoulder: [bx, cy + 4], hand: [cx + 4, cy], glove: [cx + 5, cy - 1] },
    left: { shoulder: [bx, cy - 5], hand: [cx + 4, cy - 2], glove: [cx + 5, cy - 1] },
    reloadCycles: 1,
    hidesMag: false,
    carry: 'mag',
  }),
};

/**
 * Posa di ricarica per il frame "frame" (0 = nessuna ricarica, 1..n = fasi).
 * reach 0..1 = quanto la mano sinistra è vicina alla tasca; returning = sta tornando con il colpo/caricatore.
 */
function reloadPose(frame, n, cycles) {
  if (frame <= 0 || n <= 0) return { t: 0, pull: 0, reach: 0, returning: false };
  const t = (frame - 0.5) / n; // 0..1 lungo tutta la ricarica
  const pull = Math.sin(Math.PI * t); // arma tirata verso il busto
  const c = (t * cycles) % 1; // fase del singolo andirivieni della mano
  return { t, pull, reach: Math.sin(Math.PI * c), returning: c >= 0.5 };
}

/** Fascia di squadra sul copricapo (centro hx,hy), da spalla a spalla, larga 2 px, lunga 2*half+1. */
function teamStripe(g, hx, hy, p, half = 3) {
  rect(g, hx - 1, hy - half, 2, half * 2 + 1, p.team);
  rect(g, hx - 1, hy - half, 2, 1, p.teamDark);
  rect(g, hx - 1, hy + half, 2, 1, p.teamDark);
  rect(g, hx - 1, hy - half + 1, 1, 2, p.teamLight);
}

function drawHeadDetails(g, hx, hy, p, stripe) {
  if (p.headgear) {
    rect(g, hx + 3, hy - 2, 1, 4, p.skin);
    if (p.shemagh) rect(g, hx - 4, hy - 2, 1, 4, p.shemagh);
    if (p.headset) {
      rect(g, hx - 2, hy - 4, 2, 1, p.headset);
      rect(g, hx - 2, hy + 3, 2, 1, p.headset);
    }
    if (p.beard && p.beard !== 'none') {
      const width = { stubble: 1, goatee: 2, short: 3, full: 4 }[p.beard] || 1;
      rect(g, hx + 4, hy - Math.floor(width / 2), 1, width, p.beardColor || p.gunDark);
    }
    if (p.eyewear && p.eyewear !== 'none') {
      const lens = { sunglasses: p.gunDark, ballistic: '#9b8a52', goggles: '#546762' }[p.eyewear];
      rect(g, hx + 3, hy - 2, 1, 1, lens);
      rect(g, hx + 3, hy + 1, 1, 1, lens);
      if (p.eyewear === 'goggles') rect(g, hx + 2, hy - 2, 1, 4, lens);
    }
    if (p.headgear === 'helmetNvg') {
      rect(g, hx + 4, hy - 3, 1, 1, p.gun);
      rect(g, hx + 4, hy + 2, 1, 1, p.gun);
    }
  }
  if (p.team) teamStripe(g, hx, hy, p, stripe);
}

/**
 * Testa vista dall'alto (guarda a destra), centro hx,hy. kit "helmet" = elmetto con rete mimetica, bordo
 * frontale e attacco del visore; "boonie" = cappello a tesa larga (sagoma più grande e piatta) con corona.
 */
function drawHead(g, hx, hy, p, kit) {
  const r = rng(31);
  // anello scuro attorno alla testa: la stacca dalle spalle (stessa famiglia di colori)
  const ring = p.headOutline || '#1e1c12';
  if (kit === 'boonie') {
    disc(g, hx, hy, 4.9, ring);
    disc(g, hx, hy, 4.2, p.brim || p.helmetLight); // tesa
    disc(g, hx, hy + 0.6, 3.6, p.helmet); // tesa in ombra sotto
    disc(g, hx, hy, 3.6, p.brim || p.helmetLight);
    disc(g, hx - 0.5, hy, 2.8, p.helmetDark); // corona, un filo arretrata
    disc(g, hx - 1, hy - 0.5, 2.2, p.helmet);
    rect(g, hx - 2, hy - 2, 1, 1, p.helmetLight);
    for (let k = 0; k < 5; k++) {
      const a = r() * Math.PI * 2;
      rect(g, Math.floor(hx + Math.cos(a) * 3.4), Math.floor(hy + Math.sin(a) * 3.4), 1, 1, k % 2 ? p.camo : p.camo2);
    }
    drawHeadDetails(g, hx, hy, p, 2);
    return;
  }
  if (p.headgear === 'cap') {
    disc(g, hx, hy, 4, ring);
    disc(g, hx - 0.5, hy, 3.2, p.helmet);
    rect(g, hx + 1, hy - 2, 5, 4, p.helmetDark);
    rect(g, hx - 2, hy - 2, 2, 1, p.helmetLight);
    drawHeadDetails(g, hx, hy, p, 2);
    return;
  }
  disc(g, hx, hy, 4.5, ring);
  disc(g, hx, hy, 3.8, p.helmetDark);
  disc(g, hx - 0.5, hy - 0.5, 3.1, p.helmet); // calotta illuminata da sopra a sinistra
  // rete mimetica: punti scuri e chiari sparsi sulla calotta
  for (let k = 0; k < 7; k++) {
    const x = hx - 3 + Math.floor(r() * 7);
    const y = hy - 3 + Math.floor(r() * 7);
    if ((x + 0.5 - hx) ** 2 + (y + 0.5 - hy) ** 2 <= 7) rect(g, x, y, 1, 1, k % 2 ? p.helmetDark : p.camo2);
  }
  rect(g, hx - 2, hy - 3, 2, 1, p.helmetLight);
  rect(g, hx - 3, hy - 2, 1, 2, p.helmetLight);
  rect(g, hx + 4, hy - 1, 1, 2, p.gunDark); // attacco del visore notturno
  drawHeadDetails(g, hx, hy, p, 3);
}

/**
 * Pose dei caduti (soldier_dead), coordinate relative al centro del torso, testa a sinistra e piedi a destra.
 * arms = mani [x, y] (prima il braccio in alto); legs = { foot, knee? }; head = centro della testa;
 * side = su un fianco (torso più stretto); prone = a faccia in giù (si vede lo zaino).
 */
const DEAD_POSES = [
  // supino, braccia aperte
  { arms: [[3, -9], [-2, 8]], legs: [{ foot: [10, -4] }, { foot: [10, 3] }], head: [-6, 0] },
  // supino, un braccio sopra la testa, una gamba piegata
  { arms: [[-8, -7], [5, 7]], legs: [{ foot: [11, -2] }, { knee: [8, 5], foot: [11, 2] }], head: [-6, 1] },
  // su un fianco, rannicchiato
  { arms: [[4, 5], [2, 8]], legs: [{ knee: [8, 4], foot: [5, 8] }, { knee: [8, 6], foot: [7, 10] }], head: [-6, 2], side: true },
  // a faccia in giù, braccia avanti oltre la testa
  { arms: [[-11, -4], [-10, 4]], legs: [{ foot: [10, -3] }, { foot: [11, 3] }], head: [-6, 0], prone: true },
];

// ---------- Sprite ----------
// Convenzione: gli sprite orientabili guardano verso DESTRA (angolo 0).

const SPRITE_SHAPES = {
  wadi_tent(g, w, h, p) {
    rect(g, 6, 8, 29, 19, 'rgba(42,32,18,0.28)');
    rect(g, 3, 5, w - 6, h - 10, p.trim);
    rect(g, 4, 6, w - 8, 9, p.light);
    rect(g, 4, 15, w - 8, 9, p.canvas);
    rect(g, 4, 14, w - 8, 1, p.dark);
    for (const x of [9, 20, 30]) {
      rect(g, x, 6, 1, 8, p.canvas);
      rect(g, x, 15, 1, 9, p.dark);
    }
    rect(g, 15, 21, 10, 4, p.dark);
    rect(g, 17, 22, 6, 3, p.trim);
    for (const x of [3, w - 4]) {
      line(g, x, 6, x < w / 2 ? x - 2 : x + 2, 1, p.dark);
      line(g, x, 23, x < w / 2 ? x - 2 : x + 2, 28, p.dark);
    }
  },

  wadi_nest(g, w, h, p) {
    g.save();
    if (p.west) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    ellipse(g, w / 2, h / 2, 9, 7, p.base);
    rect(g, 5, 14, 5, 4, p.box);
    rect(g, 5, 14, 5, 1, p.light);
    line(g, 11, 12, 9, 18, p.metal, 2);
    line(g, 12, 12, 16, 17, p.metal, 2);
    rect(g, 8, 9, 9, 4, p.metal);
    rect(g, 9, 9, 7, 1, p.light);
    rect(g, 16, 10, 7, 2, p.metal);
    rect(g, 20, 9, 2, 1, p.light);
    g.restore();
  },

  wadi_antenna(g, w, h, p) {
    const x = Math.floor(w / 2);
    rect(g, x - 8, h - 14, 16, 10, p.base);
    rect(g, x - 8, h - 14, 16, 1, p.light);
    line(g, x, 4, x - 5, h - 9, p.metal, 2);
    line(g, x, 4, x + 5, h - 9, p.metal, 2);
    for (const [y, span] of [[15, 2], [23, 3], [31, 4]]) {
      line(g, x - span, y, x + span, y + 6, p.light);
      line(g, x + span, y, x - span, y + 6, p.metal);
    }
    line(g, 4, 10, w - 5, 10, p.metal);
    line(g, 8, 6, 8, 14, p.light);
    line(g, w - 9, 6, w - 9, 14, p.light);
    rect(g, x - 1, 2, 3, 3, p.beacon);
  },

  wadi_dome(g, w, h, p) {
    const x = w / 2;
    const y = h / 2;
    rect(g, 6, 7, w - 10, h - 10, 'rgba(64,46,25,0.28)');
    rect(g, 4, 4, w - 9, h - 9, p.trim);
    rect(g, 5, 5, w - 11, h - 12, p.wall);
    disc(g, x, y, 17, p.trim);
    disc(g, x, y - 1, 15, p.dark);
    disc(g, x - 1, y - 2, 13, p.blue);
    ellipse(g, x - 4, y - 5, 8, 7, p.light);
    ellipse(g, x - 2, y - 3, 4, 12, p.blue);
    for (const dx of [-11, -7, 7, 11]) rect(g, x + dx, y + 10, 1, 2, p.light);
    disc(g, x, y - 3, 2, p.finial);
  },

  wadi_wreck(g, w, h, p) {
    const x = w / 2;
    const y = h / 2;
    ellipse(g, x, y, 19, 12, 'rgba(58,36,23,0.27)');
    for (const cy of [y - 9, y + 5]) {
      rect(g, x - 13, cy, 27, 4, p.black);
      for (let dx = -11; dx < 13; dx += 4) rect(g, x + dx, cy, 2, 4, p.track);
    }
    rect(g, x - 12, y - 5, 23, 10, p.rust);
    rect(g, x - 11, y - 5, 20, 1, p.edge);
    rect(g, x - 9, y + 2, 15, 2, p.black);
    disc(g, x + 1, y - 1, 5, p.black);
    rect(g, x + 3, y - 2, 13, 2, p.track);
    rect(g, x + 17, y - 3, 3, 2, p.black);
    rect(g, x - 11, y + 7, 5, 2, p.rust);
  },

  wadi_helipad(g, w, h, p) {
    const x = w / 2;
    const y = h / 2;
    rect(g, 2, 2, w - 4, h - 4, p.edge);
    rect(g, 4, 4, w - 8, h - 8, p.base);
    for (let i = 8; i < w - 8; i += 9) {
      rect(g, i, 8, 5, 1, p.paint);
      rect(g, i, h - 9, 5, 1, p.paint);
      rect(g, 8, i, 1, 5, p.paint);
      rect(g, w - 9, i, 1, 5, p.paint);
    }
    rect(g, x - 8, y - 11, 3, 22, p.paint);
    rect(g, x + 5, y - 11, 3, 22, p.paint);
    rect(g, x - 5, y - 1, 10, 3, p.paint);
  },

  /**
   * Soldato moderno, parte superiore (ruota verso la mira): zaino, spalle in mimetica,
   * giubbotto tattico, arma impugnata (placeholder.weapon: rifle|shotgun|pistol), guanti, elmetto.
   * Frame 0 = fermo; frame 1..reloadFrames = ricarica (la mano sinistra va alla tasca del giubbotto
   * e torna con caricatore/cartuccia, l'arma si avvicina al busto).
   */
  soldier_body(g, w, h, p, frame) {
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    const r = rng(11);
    const kind = GUNS[p.weapon] ? p.weapon : 'rifle';

    const bx = cx - 1; // centro del busto (leggermente arretrato rispetto al pivot)
    // equipaggiamento (game.json -> teams.<id>.kit): sagome diverse per squadra, leggibili anche senza colore
    // "helmet" = elmetto con rete + zaino d'assalto con radio; "boonie" = cappello a tesa larga + zaino con
    // sacco a pelo arrotolato di traverso
    const kit = p.kit === 'boonie' ? 'boonie' : 'helmet';
    // telo dello zaino: colore della squadra nelle varianti "@squadra", altrimenti quello dello zaino
    const pk = p.team || p.pack;
    const pkDark = p.team ? p.teamDark : p.packDark;
    const pkLight = p.team ? p.teamLight : p.pack;

    // zaino (dietro, verso sinistra)
    if (kit === 'boonie') {
      rect(g, bx - 8, cy - 4, 5, 8, pk);
      rect(g, bx - 8, cy - 4, 1, 8, pkDark);
      rect(g, bx - 7, cy - 4, 4, 1, pkLight);
      rect(g, bx - 6, cy + 1, 3, 1, pkDark); // fibbia della tasca
      // sacco a pelo arrotolato in fondo allo zaino, di traverso
      rect(g, bx - 10, cy - 5, 2, 10, p.roll || '#7a6a48');
      rect(g, bx - 10, cy - 5, 1, 10, p.rollDark || '#544830');
      rect(g, bx - 10, cy - 2, 2, 1, p.packDark); // cinghie del rotolo
      rect(g, bx - 10, cy + 2, 2, 1, p.packDark);
    } else {
      rect(g, bx - 7, cy - 3, 4, 6, pk);
      rect(g, bx - 7, cy - 3, 1, 6, pkDark);
      rect(g, bx - 6, cy - 3, 3, 1, pkLight);
      rect(g, bx - 6, cy, 3, 1, pkDark); // cinghia del telo
      // radio in fondo allo zaino, con la base dell'antenna
      rect(g, bx - 7, cy + 2, 3, 2, p.radio || '#2e3226');
      rect(g, bx - 6, cy + 2, 1, 1, p.radioLight || '#55604a');
      rect(g, bx - 8, cy + 3, 1, 1, p.gunDark);
    }

    // spalle in mimetica
    ellipse(g, bx, cy, 3.5, 6, p.uniform);
    for (let k = 0; k < 9; k++) {
      const x = bx - 3 + Math.floor(r() * 7);
      const y = cy - 6 + Math.floor(r() * 12);
      const dx = (x + 0.5 - bx) / 3.5;
      const dy = (y + 0.5 - cy) / 6;
      if (dx * dx + dy * dy <= 0.8) rect(g, x, y, 1, 1, p.clothPixel?.(x, y) || (k % 2 ? p.camo : p.camo2));
    }

    // spallacci dello zaino sopra le spalle
    rect(g, bx - 3, cy - 5, 3, 1, pkDark);
    rect(g, bx - 3, cy + 4, 3, 1, pkDark);

    // giubbotto tattico: piastra centrale e giberne dei caricatori che sporgono sotto l'elmetto
    const vestHalf = { slick: 3, rig: 4, heavy: 6 }[p.vestShape] ?? 5;
    rect(g, bx - 2, cy - vestHalf, 4, vestHalf * 2, p.vest);
    if (p.vestCamo) {
      for (let y = cy - vestHalf; y < cy + vestHalf; y++) {
        rect(g, bx - 2, y, 1, 1, p.clothPixel(bx - 2, y));
      }
    }
    if (p.vestShape !== 'slick') {
      for (const x of [bx - 1, bx + 1]) {
        rect(g, x, cy - vestHalf, 1, 2, p.vestDark);
        rect(g, x, cy + vestHalf - 2, 1, 2, p.vestDark);
      }
    }
    // borraccia al fianco (dietro, in basso) col tappo
    disc(g, bx - 3, cy + 5.5, 1.4, p.canteen || '#55603a');
    rect(g, bx - 3, cy + 5, 1, 1, p.canteenCap || '#2a2e1e');

    const grip = GRIPS[kind](cx, cy, bx);
    const pose = reloadPose(frame, p.reloadFrames || 0, grip.reloadCycles);

    // arma e mano destra arretrano verso il busto durante la ricarica
    const pull = Math.round(pose.pull * 2);
    const R = grip.right;
    const rHand = [R.hand[0] - pull, R.hand[1]];
    const rGlove = [R.glove[0] - pull, R.glove[1]];

    // mano sinistra: dall'astina alla tasca del giubbotto e ritorno
    const L = grip.left;
    const pocket = [bx - 1, cy - 4];
    const ox = Math.round((pocket[0] - L.glove[0]) * pose.reach);
    const oy = Math.round((pocket[1] - L.glove[1]) * pose.reach);
    const lHand = [L.hand[0] + ox, L.hand[1] + oy];
    const lGlove = [L.glove[0] + ox, L.glove[1] + oy];

    // braccia: destra (in basso) verso l'impugnatura, sinistra (in alto) verso l'astina
    line(g, R.shoulder[0], R.shoulder[1], rHand[0], rHand[1], p.uniform, 2);
    line(g, L.shoulder[0], L.shoulder[1], lHand[0], lHand[1], p.uniform, 2);

    // fasce di squadra sulle braccia (solo nelle varianti "@squadra", vedi teamColored)
    if (p.team) {
      const band = (s, h) => {
        const x = Math.round(s[0] + (h[0] - s[0]) * 0.4);
        const y = Math.round(s[1] + (h[1] - s[1]) * 0.4);
        rect(g, x, y, 2, 2, p.team);
        rect(g, x, y, 1, 1, p.teamLight);
      };
      band(R.shoulder, rHand);
      band(L.shoulder, lHand);
    }

    // arma (canna centrata sull'asse dello sprite); il caricatore manca a metà ricarica
    const noMag = grip.hidesMag && pose.t > 0.3 && pose.t < 0.75;
    GUNS[kind].draw(g, grip.gunX - pull, cy, p, noMag);

    // guanti sopra l'arma; tornando dalla tasca la mano sinistra porta caricatore o cartuccia
    rect(g, rGlove[0], rGlove[1], 2, 2, p.glove);
    if (pose.returning && pose.reach > 0.2) {
      if (grip.carry === 'shell') rect(g, lGlove[0] + 2, lGlove[1], 1, 2, p.shell || '#a8322a');
      else if (grip.carry === 'rocket') rect(g, lGlove[0] + 1, lGlove[1], 4, 2, p.warhead || '#5a6448');
      else rect(g, lGlove[0] + 1, lGlove[1] + 1, 2, 2, p.gunDark);
    }
    rect(g, lGlove[0], lGlove[1], 2, 2, p.glove);

    drawHead(g, bx, cy, p, kit);
  },

  soldier_swim(g, w, h, p, frame) {
    const x = Math.floor(w / 2);
    const y = Math.floor(h / 2);
    const phase = ((frame - 1) / 16) * Math.PI * 2;
    const foam = '#bce1ec';
    rect(g, x - 8, y - 3, 9, 6, p.vestDark);
    rect(g, x - 7, y - 3, 7, 5, p.uniform);

    for (const side of [-1, 1]) {
      const cycle = phase + (side === 1 ? Math.PI : 0);
      const handX = frame ? Math.round(1 + 8 * Math.cos(cycle)) : 1;
      const handY = side * (frame ? Math.round(5 + 2 * Math.sin(cycle)) : 6);
      const elbowX = Math.round((handX - 2) * 0.5);
      const elbowY = side * (frame ? Math.max(5, Math.abs(handY)) : 5);
      // Il braccio di recupero emerge lateralmente, quello opposto tira sotto la superficie.
      const reaching = !frame || Math.sin(cycle) >= 0;
      line(g, x - 2, y + side * 3, x + elbowX, y + elbowY, reaching ? p.uniform : p.vestDark, 2);
      line(g, x + elbowX, y + elbowY, x + handX, y + handY, reaching ? p.uniform : p.vestDark, 2);
      rect(g, x + handX, y + handY, 2, 1, reaching ? p.glove : foam);

      const kick = Math.sin(phase * 2 + (side === 1 ? Math.PI : 0));
      if (frame && kick > 0.2) {
        const footX = x - 11 - Math.round(kick * 2);
        const footY = y + side * 3;
        rect(g, footX, footY - 1, 4, 2, p.boot || p.packDark);
        rect(g, footX, footY - 1, 2, 1, p.bootLight || p.pack);
        rect(g, footX - 2, footY, 1, 1, foam);
      }
    }

    drawHead(g, x + 3, y, p, p.kit === 'boonie' ? 'boonie' : 'helmet');
  },

  /**
   * Soldato moderno, gambe (ruotano verso la direzione di marcia).
   * Frame 0 = fermo; frame 1..walkFrames = ciclo del passo.
   * Il piede che avanza (sollevato) è più chiaro di quello in appoggio.
   */
  soldier_legs(g, w, h, p, frame) {
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    const n = p.walkFrames || 8;
    const stride = p.stride ?? 5;

    let offL = 2;
    let offR = 1;
    let liftL = false;
    let liftR = false;
    if (frame > 0) {
      const ph = ((frame - 1) / n) * Math.PI * 2;
      offL = Math.round(Math.sin(ph) * stride);
      offR = -offL;
      liftL = Math.cos(ph) > 0;
      liftR = !liftL;
    }

    const leg = (y0, off, lifted) => {
      const foot = cx + off;
      const x0 = Math.min(cx - 2, foot);
      const x1 = Math.max(cx + 1, foot);
      rect(g, x0, y0, x1 - x0 + 1, 3, p.trousers);
      if (p.clothPixel) {
        for (let x = x0; x <= x1; x++) rect(g, x, y0, 1, 1, p.clothPixel(x, y0));
      }
      rect(g, x0, y0 + 2, x1 - x0 + 1, 1, p.trousersDark);
      // anfibio
      const bx = off >= 0 ? foot - 1 : foot - 2;
      rect(g, bx, y0, 4, 3, lifted ? p.bootLight : p.boot);
      rect(g, off >= 0 ? bx + 3 : bx, y0, 1, 3, p.bootDark); // punta / tacco
      if (p.kneepad) rect(g, off >= 0 ? bx - 1 : bx + 4, y0, 1, 2, p.kneepad);
    };
    leg(cy - 4, offL, liftL); // gamba sinistra (in alto, guardando a destra)
    leg(cy + 1, offR, liftR); // gamba destra
  },

  /**
   * Soldato a terra, supino, visto dall'alto: testa (elmetto) a SINISTRA, piedi a destra,
   * braccia aperte. Ruotato come la mira, risulta caduto all'indietro.
   */
  soldier_dead(g, w, h, p, frame) {
    // frame = posa * frames + passo della caduta (0 = appena colpito, raccolto; ultimo = disteso)
    const F = Math.max(1, p.frames || 1);
    const pose = DEAD_POSES[Math.floor(frame / F) % DEAD_POSES.length];
    const k = F > 1 ? (frame % F) / (F - 1) : 1;
    const e = 1 - (1 - k) * (1 - k); // rallenta verso la fine: il corpo si adagia
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    const r = rng(23 + Math.floor(frame / F));
    const tx = cx - 2; // centro del torso
    const kit = p.kit === 'boonie' ? 'boonie' : 'helmet';
    const L = (a, b) => Math.round(a + (b - a) * e);
    // punto finale di un arto: da vicino all'attacco (raccolto) alla posa distesa
    const limb = (from, to) => [L(from[0], to[0]), L(from[1], to[1])];
    const pk = p.team || p.pack;

    // gambe (eventualmente piegate al ginocchio), con anfibi
    for (const [i, lg] of pose.legs.entries()) {
      const hip = [tx + 3, cy + (i ? 1 : -2)];
      const foot = limb([hip[0] + 2, hip[1]], [tx + lg.foot[0], cy + lg.foot[1]]);
      if (lg.knee) {
        const knee = limb([hip[0] + 1, hip[1]], [tx + lg.knee[0], cy + lg.knee[1]]);
        line(g, hip[0], hip[1], knee[0], knee[1], p.trousers, 2);
        line(g, knee[0], knee[1], foot[0], foot[1], p.trousers, 2);
      } else {
        line(g, hip[0], hip[1], foot[0], foot[1], p.trousers, 2);
      }
      rect(g, foot[0], foot[1] - 1, 2, 3, p.boot);
      rect(g, foot[0] + 1, foot[1] - 1, 1, 3, p.bootDark);
    }

    // braccia con guanti
    for (const [i, arm] of pose.arms.entries()) {
      const sh = [tx - 1, cy + (i ? 3 : -4)];
      const hand = limb([sh[0] + 1, sh[1] + (i ? 1 : -1)], [tx + arm[0], cy + arm[1]]);
      line(g, sh[0], sh[1], hand[0], hand[1], p.uniform, 2);
      rect(g, hand[0], hand[1], 2, 2, p.glove);
    }

    // torso in mimetica con giubbotto (a faccia in giù: zaino col telo della squadra sopra)
    const ry = L(6, pose.side ? 4 : 5);
    ellipse(g, tx, cy, 4, ry, p.uniform);
    for (let n = 0; n < 8; n++) {
      const x = tx - 3 + Math.floor(r() * 7);
      const y = cy - 4 + Math.floor(r() * 9);
      const dx = (x + 0.5 - tx) / 4;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 0.7) rect(g, x, y, 1, 1, p.clothPixel?.(x, y) || (n % 2 ? p.camo : p.camo2));
    }
    if (pose.prone) {
      rect(g, tx - 2, cy - 3, 5, 6, pk);
      rect(g, tx - 2, cy - 3, 5, 1, p.team ? p.teamLight : p.packDark);
      rect(g, tx - 2, cy + 2, 5, 1, p.team ? p.teamDark : p.packDark);
      rect(g, tx, cy - 1, 2, 1, p.packDark);
    } else {
      rect(g, tx - 2, cy - 3, 5, 6, p.vest);
      rect(g, tx - 1, cy - 3, 1, 2, p.vestDark);
      rect(g, tx + 1, cy + 1, 1, 2, p.vestDark);
      if (p.team) {
        // fasce alle braccia vicino alle spalle
        rect(g, tx - 2, cy - 6, 2, 2, p.team);
        rect(g, tx - 2, cy + 4, 2, 2, p.team);
      }
    }

    // testa: da sopra al torso (in piedi) a terra dietro le spalle
    drawHead(g, L(tx - 1, tx + pose.head[0]), L(cy, cy + pose.head[1]), p, kit);
  },

  /**
   * Pozza che si allarga: frame 0..frames-1 dal più piccolo al più grande.
   * Macchia irregolare = unione di dischi con offset fissi.
   */
  pool(g, w, h, p, frame) {
    // frame = variante * frames + passo (sheetVariants forme diverse, ognuna si allarga in "frames" passi)
    const n = p.frames || 6;
    const v = Math.floor(frame / n);
    frame %= n;
    const k = n > 1 ? frame / (n - 1) : 1;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) / 2 - 2;
    const rad = (2 + (maxR - 2) * k) / 1.3; // le macchie sporgono fino a 1.3 * rad: restano nel frame
    const r = rng(5 + v * 17); // stesse macchie in ogni frame della variante, solo più grandi
    const blobs = [[0, 0, 0.62]];
    // lobi attorno a quella centrale (contorno irregolare), più una colata allungata in una direzione
    const lobes = 5 + Math.floor(r() * 4);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + r() * 0.6;
      const d = 0.45 + r() * 0.35;
      blobs.push([Math.cos(a) * d, Math.sin(a) * d, 0.22 + r() * 0.28]);
    }
    const flow = r() * Math.PI * 2;
    for (let i = 1; i <= 3; i++) blobs.push([Math.cos(flow) * 0.32 * i, Math.sin(flow) * 0.32 * i, 0.42 - i * 0.08]);
    // gocce staccate dal bordo
    for (let i = 0; i < 3; i++) {
      const a = r() * Math.PI * 2;
      blobs.push([Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0.12]);
    }
    for (const [ox, oy, s] of blobs) disc(g, cx + ox * rad, cy + oy * rad, rad * s, p.dark || p.color);
    for (const [ox, oy, s] of blobs) disc(g, cx + ox * rad, cy + oy * rad, Math.max(1, rad * s - 1), p.color);
    if (rad > 4) rect(g, Math.round(cx - rad * 0.3), Math.round(cy - rad * 0.4), 2, 1, p.light || p.color); // riflesso
  },

  /**
   * Fuoco a terra (fotogrammi = tremolio): braci alla base e lingue di fiamma a colonne, dal contorno rosso al
   * cuore quasi bianco, altezza diversa per colonna e per fotogramma; ogni tanto una lingua staccata in cima.
   * Base al centro della riga in basso (origin).
   */
  fire(g, w, h, p, frame) {
    const r = rng(41 + frame * 13);
    const cx = (w - 1) / 2;
    const base = h - 2;
    // braci
    ellipse(g, cx + 0.5, base + 0.5, w / 2 - 0.5, 1.5, p.ember);
    for (let i = 0; i < 3; i++) rect(g, Math.floor(1 + r() * (w - 2)), base + (i % 2), 1, 1, p.emberLight);
    // lingue: profilo a campana, altezze perturbate
    for (let x = 1; x < w - 1; x++) {
      const d = Math.abs(x - cx) / (w / 2);
      const top = (h - 3) * (1 - d * d) * (0.55 + r() * 0.45);
      const H = Math.max(1, Math.round(top));
      const layers = [
        [p.outer, 1],
        [p.mid, 0.72],
        [p.inner, 0.45],
        [p.core, 0.22],
      ];
      for (const [c, k] of layers) {
        if (k < 1 && d > 0.75 - (1 - k) * 0.3) continue; // i colori più chiari restano al centro
        const hh = Math.max(1, Math.round(H * k));
        rect(g, x, base - hh + 1, 1, hh, c);
      }
    }
    // lingua staccata
    if (r() < 0.6) rect(g, Math.round(cx + (r() - 0.5) * 3), Math.max(0, Math.round(base - (h - 3) - 1 - r() * 1.5)), 1, 1, p.mid);
  },

  /** Arma da sola (es. oggetto a terra da raccogliere), centrata nel frame. */
  weapon(g, w, h, p) {
    const gun = GUNS[p.weapon] || GUNS.rifle;
    gun.draw(g, Math.floor((w - gun.length) / 2), Math.floor(h / 2) - 1, p);
  },

  /** Razzo orientato a destra: fiamma (frame alterni) a sinistra, alette, corpo, testata a destra. */
  rocket(g, w, h, p, frame) {
    const cy = Math.floor(h / 2);
    rect(g, 0, cy - 1, 2, 2, frame % 2 ? p.flame : p.flameLight);
    if (frame % 2) rect(g, 0, cy, 1, 1, p.flameLight);
    rect(g, 2, cy - 2, 1, 4, p.fin);
    rect(g, 3, cy - 1, w - 6, 2, p.body);
    rect(g, 3, cy - 1, w - 6, 1, p.light);
    rect(g, w - 3, cy - 1, 2, 2, p.warhead);
    rect(g, w - 1, cy - 1, 1, 2, p.tip || p.warhead);
  },

  /**
   * Jeep vista dall'alto, muso a destra. Frame 0 = normale, frame 1 = carcassa bruciata.
   * Ruote sporgenti, cofano, parabrezza, sedili, cassone, ruota di scorta; quadrato di squadra sul cofano.
   */
  jeep(g, w, h, p, frame) {
    // frame = sterzo (0 dritto, 1 a sinistra, 2 a destra) × "phases" passi del battistrada; l'ultimo = carcassa
    const phases = p.phases ?? 3;
    const burnt = frame === (p.frames ?? 10) - 1;
    const phase = burnt ? 0 : frame % phases;
    const steer = burnt ? 0 : [0, -1, 1][Math.floor(frame / phases)] ?? 0;
    const C = burnt
      ? { body: p.burnt, light: p.burntLight, dark: p.burntDark, glass: '#0a0a0a', glassLight: '#0a0a0a', interior: '#141210', seat: '#1c1814', seatLight: '#24201a', tire: '#1a1816', tireLight: '#3a3632', can: p.burntDark, canLight: p.burnt, tarp: '#1c1814', tarpLight: '#24201a', metal: '#2a2622' }
      : { body: p.body, light: p.bodyLight, dark: p.bodyDark, glass: p.glass, glassLight: p.glassLight, interior: p.interior, seat: p.seat, seatLight: p.seatLight, tire: p.tire, tireLight: p.tireLight, can: p.can, canLight: p.canLight, tarp: p.tarp, tarpLight: p.tarpLight, metal: p.metal };
    const top = 3;
    const bottom = h - 4;
    const rows = bottom - top + 1;
    const cy = Math.floor(h / 2);
    // ruote: battistrada a tasselli che scorrono con "phase"; le anteriori girano con lo sterzo
    const wheel = (cx, wy, ang) =>
      rotRect(g, cx, wy, 6, 3, ang, (u, v) => {
        if (burnt) return (u + v) % 2 ? C.tireLight : C.tire; // cerchione nudo
        return (((u - phase) % 3) + 3) % 3 === 0 ? C.tireLight : v === 1 ? p.tireDark || C.tire : C.tire;
      });
    for (const wy of [top - 0.5, bottom + 1.5]) {
      wheel(7.5, wy, 0);
      wheel(w - 7.5, wy, steer * 0.38);
    }
    // ruota di scorta dietro
    rect(g, 0, cy - 3, 2, 6, C.tire);
    rect(g, 0, cy - 2 + (phase % 2), 1, 1, C.tireLight);
    rect(g, 0, cy + (phase % 2), 1, 1, C.tireLight);
    // scocca e parafanghi (più chiari sopra, in ombra sotto)
    rect(g, 2, top, w - 4, rows, C.dark);
    rect(g, 3, top + 1, w - 6, rows - 2, C.body);
    rect(g, 4, top, 7, 1, C.light);
    rect(g, w - 11, top, 7, 1, C.light);
    // cofano: nervatura centrale, luce sul bordo, prese d'aria
    rect(g, w - 11, top + 1, 8, rows - 2, C.body);
    rect(g, w - 11, top + 1, 8, 1, C.light);
    rect(g, w - 11, cy - 1, 8, 1, C.light);
    rect(g, w - 11, cy, 8, 1, C.dark);
    for (const y of [top + 3, bottom - 3]) for (let x = w - 10; x < w - 5; x += 2) rect(g, x, y, 1, 1, C.dark);
    // muso: griglia, fari con protezione, paraurti
    rect(g, w - 3, top + 1, 1, rows - 2, C.dark);
    for (let y = top + 3; y < bottom - 2; y += 2) rect(g, w - 3, y, 1, 1, C.metal);
    for (const y of [top + 1, bottom - 2]) {
      rect(g, w - 3, y, 1, 2, burnt ? '#0a0a0a' : p.headlight || '#f4e8b0');
      rect(g, w - 2, y, 1, 2, C.metal);
    }
    rect(g, w - 2, top + 3, 1, rows - 6, C.metal); // paraurti
    // parabrezza (telaio + vetro con riflesso)
    rect(g, w - 13, top + 1, 2, rows - 2, C.dark);
    rect(g, w - 12, top + 2, 1, rows - 4, C.glass);
    rect(g, w - 12, top + 2, 1, 2, C.glassLight);
    // abitacolo aperto: pavimento, sedili con schienale, volante, leva del cambio
    rect(g, 12, top + 1, w - 25, rows - 2, C.interior);
    for (const y of [top + 1, bottom - 4]) {
      rect(g, 13, y, 3, 4, C.seat);
      rect(g, 13, y, 2, 1, C.seatLight);
      rect(g, 12, y, 1, 4, C.dark); // schienale
    }
    rect(g, w - 14, top + 2, 1, 3, '#1a1a18'); // volante (guida a sinistra = in alto)
    rect(g, w - 15, top + 3, 1, 1, '#1a1a18');
    rect(g, 15, cy - 1, 2, 2, C.dark); // tunnel e leva
    rect(g, 16, cy - 1, 1, 1, C.metal);
    // roll-bar
    rect(g, 11, top, 1, rows, C.metal);
    rect(g, 11, top, 1, 1, C.light);
    // cassone: pianale a doghe, due taniche, telo arrotolato
    rect(g, 3, top + 1, 8, rows - 2, C.dark);
    for (let x = 4; x < 11; x += 2) rect(g, x, top + 1, 1, rows - 2, C.interior);
    for (const y of [top + 1, bottom - 4]) {
      rect(g, 4, y, 3, 4, C.can);
      rect(g, 4, y, 3, 1, C.canLight);
      rect(g, 5, y + 1, 1, 2, C.dark); // stampo a croce
      rect(g, 6, y, 1, 1, C.metal); // tappo
    }
    rect(g, 8, top + 2, 2, rows - 4, C.tarp);
    for (let y = top + 2; y < bottom - 1; y += 2) rect(g, 8, y, 2, 1, C.tarpLight);
    // antenna a frusta piegata all'indietro
    line(g, 10, bottom - 1, 3, cy + 1, burnt ? C.dark : p.antenna || '#2a2a26');
    if (p.team && !burnt) {
      // stella/quadrato di squadra sul cofano
      rect(g, w - 9, cy - 2, 4, 4, p.teamDark);
      rect(g, w - 9, cy - 2, 3, 3, p.team);
      rect(g, w - 9, cy - 2, 1, 1, p.teamLight || p.team);
    }
  },

  /** Mitragliatrice su perno della jeep (ruota attorno all'origine): scudo, castello, canna, cassetta. */
  jeep_turret(g, w, h, p) {
    const cy = Math.floor(h / 2);
    disc(g, 4, cy, 2.5, p.dark);
    rect(g, 5, cy - 3, 2, 6, p.dark); // scudo
    rect(g, 5, cy - 3, 1, 6, p.light);
    rect(g, 7, cy - 1, 4, 2, p.gun); // castello
    rect(g, 7, cy - 1, 4, 1, p.gunLight);
    rect(g, 11, cy - 1, w - 12, 1, p.gun); // canna
    rect(g, w - 1, cy - 1, 1, 1, p.dark);
    rect(g, 8, cy + 1, 2, 2, p.ammo); // cassetta delle munizioni
  },

  /**
   * Carro lanciarazzi visto dall'alto, muso a destra. Frame 0/1 = cingoli (animazione), frame 2 = carcassa.
   */
  tank(g, w, h, p, frame) {
    // frame 0..phases-1 = maglie dei cingoli che scorrono di 1 px; l'ultimo = carcassa
    const phases = p.phases ?? 3;
    const burnt = frame === (p.frames ?? 4) - 1;
    const phase = burnt ? 0 : frame % phases;
    const C = burnt
      ? { body: p.burnt, light: p.burntLight, dark: p.burntDark, track: '#121110', trackLight: '#2a2622', trackDark: '#080808', metal: '#1e1c1a', can: p.burntDark, canLight: p.burnt, glass: '#0a0a0a' }
      : { body: p.body, light: p.bodyLight, dark: p.bodyDark, track: p.track, trackLight: p.trackLight, trackDark: p.trackDark || '#141412', metal: p.metal, can: p.can, canLight: p.canLight, glass: p.glass };
    const th = 6; // spessore cingoli
    const cy = Math.floor(h / 2);
    // cingoli: maglie ogni 3 px (fessura scura, piastra con bordo esterno chiaro, dente di guida al centro),
    // estremità arrotondate con ruota motrice e tendicingolo
    for (const y of [0, h - th]) {
      const outer = y === 0 ? y : y + th - 1;
      const inner = y === 0 ? y + th - 1 : y;
      for (let x = 2; x < w - 2; x++) {
        const k = (((x - phase) % 3) + 3) % 3; // la parte di sopra del cingolo avanza rispetto allo scafo
        rect(g, x, y, 1, th, k === 0 ? C.trackDark : C.track);
        if (k !== 0) rect(g, x, outer, 1, 1, C.trackLight);
        if (k === 1) rect(g, x, y + 2, 1, 2, C.trackLight); // dente di guida
        rect(g, x, inner, 1, 1, C.trackDark); // ombra verso lo scafo
      }
      for (const x of [1, w - 2]) {
        rect(g, x, y + 1, 1, th - 2, C.track);
        rect(g, x === 1 ? 2 : w - 4, y + 2, 2, 2, C.metal); // mozzi delle ruote alle estremità
        rect(g, x === 1 ? 2 : w - 4, y + 2, 1, 1, C.trackLight);
      }
    }
    // scafo: parafanghi sopra i cingoli, piano superiore, spiovente anteriore più chiaro
    rect(g, 3, th - 1, w - 6, h - th * 2 + 2, C.dark);
    rect(g, 4, th, w - 8, h - th * 2, C.body);
    rect(g, 4, th, w - 8, 1, C.light);
    rect(g, w - 10, th, 6, h - th * 2, C.light);
    rect(g, w - 10, th, 1, h - th * 2, C.body); // spigolo dello spiovente
    rect(g, w - 5, th + 1, 1, h - th * 2 - 2, C.dark);
    // spiovente: portello del pilota con periscopi, maglie di ricambio, fari con griglia, ganci di traino
    disc(g, w - 7, cy - 0.5, 1.8, C.dark);
    rect(g, w - 8, cy - 1, 2, 1, C.body);
    rect(g, w - 6, cy - 3, 1, 1, C.glass);
    rect(g, w - 6, cy + 1, 1, 1, C.glass);
    for (const y of [th + 1, h - th - 3]) {
      rect(g, w - 9, y, 3, 2, C.track); // maglie di ricambio
      rect(g, w - 9, y, 1, 2, C.trackLight);
      rect(g, w - 5, y, 1, 2, burnt ? '#0a0a0a' : p.headlight || '#f4e8b0'); // faro
    }
    rect(g, w - 4, cy - 3, 1, 1, C.metal);
    rect(g, w - 4, cy + 2, 1, 1, C.metal);
    // cavo di traino lungo i fianchi (a tratti)
    for (const y of [th, h - th - 1]) for (let x = 12; x < w - 11; x++) rect(g, x, y, 1, 1, x % 2 ? C.metal : C.dark);
    // dietro: griglie del motore a lamelle, scarichi anneriti, cassette e taniche sui parafanghi
    for (let y = th + 2; y < h - th - 2; y += 2) {
      rect(g, 6, y, 6, 1, C.dark);
      rect(g, 6, y + 1, 6, 1, C.light);
    }
    rect(g, 4, th + 1, 2, 2, '#1a1816');
    rect(g, 4, h - th - 3, 2, 2, '#1a1816');
    for (const y of [th + 1, h - th - 4]) {
      rect(g, 13, y, 4, 3, C.can);
      rect(g, 13, y, 4, 1, C.canLight);
      rect(g, 15, y + 1, 1, 1, C.dark);
    }
    rect(g, 3, cy - 2, 1, 4, C.metal); // gancio posteriore
    if (p.team && !burnt) {
      rect(g, 8, th + 1, 3, 2, p.teamDark);
      rect(g, 8, th + 1, 2, 1, p.team);
      rect(g, 8, h - th - 3, 3, 2, p.teamDark);
      rect(g, 8, h - th - 3, 2, 1, p.team);
    }
  },

  /**
   * Elicottero d'attacco in stile Apache visto dall'alto, muso a destra. Frame 0 = normale, frame 1 = carcassa.
   * Fusoliera lunga e stretta, cabina in tandem a vetri piatti (pilota dietro e più in alto, cannoniere davanti),
   * sensore tondo sul muso, cannoncino sotto la cabina, motori in gondole ai lati con scarichi verso il basso,
   * alette con due lanciarazzi (interni) e rotaie di missili (esterne), carrello a ruote, trave di coda lunga
   * con stabilizzatore orizzontale in fondo e rotore di coda di lato; segni di squadra su coda e stabilizzatore.
   */
  helicopter(g, w, h, p, frame) {
    const burnt = frame === 1;
    const C = burnt
      ? { body: p.burnt, light: p.burntLight, dark: p.burntDark, glass: p.burntDark, glassLight: p.burntLight, frame: '#0e0e0e', pod: p.burntDark, podLight: p.burnt, missile: p.burntDark, wheel: '#0e0e0e' }
      : { body: p.body, light: p.bodyLight, dark: p.bodyDark, glass: p.glass, glassLight: p.glassLight, frame: p.canopyFrame || p.bodyDark, pod: p.pod, podLight: p.podLight, missile: p.missile, wheel: p.wheel };
    const cy = Math.floor(h / 2);
    // stabilizzatore orizzontale in fondo alla coda e deriva (vista dall'alto: una riga scura)
    rect(g, 3, cy - 6, 4, 13, C.dark);
    rect(g, 3, cy - 6, 4, 1, C.light);
    rect(g, 4, cy - 5, 2, 11, C.body);
    rect(g, 9, cy + 2, 2, 1, C.wheel); // ruotino di coda
    // trave di coda: sottile verso il fondo, più larga verso la fusoliera
    rect(g, 2, cy - 1, 18, 3, C.dark);
    rect(g, 3, cy - 1, 17, 1, C.body);
    rect(g, 16, cy - 2, 7, 5, C.dark);
    rect(g, 16, cy - 2, 7, 2, C.body);
    // rotore di coda (di lato, visto di taglio: pale chiare a "X" accanto alla deriva)
    if (!burnt) {
      rect(g, 8, cy + 2, 5, 1, p.tailRotorLight || p.tailRotor);
      rect(g, 10, cy + 2, 1, 2, p.tailRotor);
    }
    // alette: lanciarazzi interni (±7) e rotaie con 2+2 missili esterne
    rect(g, 25, cy - 11, 4, 23, C.dark);
    rect(g, 25, cy - 11, 4, 1, C.light);
    for (const y of [cy - 8, cy + 6]) {
      rect(g, 22, y, 10, 3, C.pod);
      rect(g, 22, y, 10, 1, C.podLight);
      rect(g, 31, y + 1, 1, 1, '#0e0e0e');
    }
    for (const y of [cy - 12, cy - 10, cy + 9, cy + 11]) {
      rect(g, 23, y, 8, 1, C.missile);
      if (!burnt) rect(g, 31, y, 1, 1, p.missileTip);
    }
    // gondole dei motori ai lati, con scarichi scuri verso la coda
    for (const y of [cy - 5, cy + 3]) {
      rect(g, 20, y, 11, 3, C.dark);
      rect(g, 21, y, 9, 2, C.body);
      rect(g, 21, y, 9, 1, C.light);
      rect(g, 19, y, 2, 3, '#121210');
      rect(g, 30, y + 1, 1, 1, C.dark); // presa d'aria
    }
    // ruote del carrello principale (sporgono sotto le gondole)
    rect(g, 35, cy - 6, 3, 2, C.wheel);
    rect(g, 35, cy + 5, 3, 2, C.wheel);
    // fusoliera lunga e stretta
    rect(g, 22, cy - 3, 24, 7, C.dark);
    rect(g, 23, cy - 2, 22, 5, C.body);
    rect(g, 23, cy - 2, 22, 1, C.light);
    // cabina in tandem: pilota dietro (più ampia) e cannoniere davanti, vetri a pannelli con montanti
    rect(g, 33, cy - 3, 6, 7, C.frame);
    rect(g, 34, cy - 2, 4, 5, C.glass);
    rect(g, 39, cy - 2, 5, 5, C.frame);
    rect(g, 40, cy - 1, 3, 3, C.glass);
    rect(g, 34, cy - 2, 2, 1, C.glassLight);
    rect(g, 40, cy - 1, 1, 1, C.glassLight);
    rect(g, 36, cy - 2, 1, 5, C.frame); // montante centrale
    // muso con il sensore tondo e cannoncino sotto la cabina del cannoniere
    rect(g, 44, cy - 2, 3, 5, C.dark);
    disc(g, 47.5, cy + 0.5, 2.2, C.dark);
    if (!burnt) rect(g, 47, cy, 2, 1, p.sensor);
    rect(g, 40, cy + 3, w - 41, 1, p.gun);
    rect(g, 40, cy + 3, 3, 2, p.gun);
    if (p.team && !burnt) {
      rect(g, 13, cy - 1, 4, 2, p.teamDark);
      rect(g, 13, cy - 1, 3, 1, p.team);
      rect(g, 4, cy - 6, 2, 1, p.team);
      rect(g, 4, cy + 6, 2, 1, p.team);
    }
    if (burnt) for (let i = 0; i < 8; i++) rect(g, 18 + i * 3, cy - 3 + (i % 3) * 3, 2, 1, p.burntLight);
  },

  /**
   * Rotore principale (origine = mozzo): frame 0 = pale ("blades", 2 o 4) con punte gialle, frame 1 = disco
   * sfocato.
   */
  heli_rotor(g, w, h, p, frame) {
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.floor(Math.min(w, h) / 2) - 1;
    if (frame === 1) {
      // disco sfocato: velo trasparente con la scia di ogni pala (piena sulla pala, sfuma dietro di lei),
      // più denso verso le punte; trasparenza a gradini (stile pixel art). Si disegna ruotato con le pale.
      const blades = p.blades ?? 2;
      const period = (Math.PI * 2) / blades;
      const steps = p.blurSteps ?? 5;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + 0.5 - cx;
          const dy = y + 0.5 - cy;
          const d = Math.hypot(dx, dy);
          if (d > R || d < 2.5) continue;
          // distanza angolare dietro la pala più vicina (le pale girano in senso orario: angolo crescente)
          let behind = (-Math.atan2(dy, dx)) % period;
          if (behind < 0) behind += period;
          const smear = Math.exp(-(behind / period) * 4.5);
          const a = (0.12 + 0.55 * smear) * (0.45 + 0.55 * (d / R));
          const q = Math.round(a * steps) / steps;
          if (q <= 0) continue;
          g.globalAlpha = Math.min(1, q);
          rect(g, x, y, 1, 1, d > R - 1.5 ? p.tipBlur || p.bladeLight : smear > 0.6 ? p.bladeLight : p.blur);
        }
      }
      g.globalAlpha = 1;
      disc(g, cx, cy, 2.5, p.hub);
      rect(g, cx - 1, cy - 1, 1, 1, p.bladeLight);
      return;
    }
    rect(g, cx - R, cy - 1, R * 2, 2, p.blade);
    rect(g, cx - R, cy - 1, R * 2, 1, p.bladeLight);
    rect(g, cx - R, cy - 1, 3, 2, p.tip);
    rect(g, cx + R - 3, cy - 1, 3, 2, p.tip);
    if ((p.blades ?? 2) >= 4) {
      rect(g, cx - 1, cy - R, 2, R * 2, p.blade);
      rect(g, cx - 1, cy - R, 1, R * 2, p.bladeLight);
      rect(g, cx - 1, cy - R, 2, 3, p.tip);
      rect(g, cx - 1, cy + R - 3, 2, 3, p.tip);
    }
    disc(g, cx, cy, 2.5, p.hub);
    rect(g, cx - 1, cy - 1, 1, 1, p.bladeLight);
  },

  /** Torretta del carro (origine = perno): cupola, due lanciarazzi ai lati, mitragliatrice al centro. */
  tank_turret(g, w, h, p, frame) {
    const burnt = frame === 1;
    const body = burnt ? p.burnt : p.body;
    const light = burnt ? p.burntLight : p.bodyLight;
    const dark = burnt ? p.burntDark : p.bodyDark;
    const ox = p.pivot?.[0] ?? 10;
    const cy = Math.floor(h / 2);
    const metal = burnt ? p.burntDark : p.metal || dark;
    // cesto portaoggetti dietro la cupola (griglia con un telo dentro)
    rect(g, ox - 9, cy - 4, 4, 9, dark);
    for (let y = cy - 3; y < cy + 4; y += 2) rect(g, ox - 8, y, 2, 1, burnt ? p.burnt : p.tarp || light);
    // lanciarazzi (contenitori con 2 tubi ciascuno): rivetti, bordo chiaro, bocche dei tubi scure
    for (const y of [1, h - 6]) {
      rect(g, ox - 4, y, 13, 5, dark);
      rect(g, ox - 3, y + 1, 11, 3, body);
      rect(g, ox - 3, y + 1, 11, 1, light);
      rect(g, ox - 3, y + 2, 11, 1, dark); // separazione dei tubi
      for (let x = ox - 2; x < ox + 7; x += 3) rect(g, x, y + 3, 1, 1, metal);
      rect(g, ox + 8, y + 1, 1, 1, '#0e0e0e');
      rect(g, ox + 8, y + 3, 1, 1, '#0e0e0e');
      rect(g, ox + 1, y + (y === 1 ? 4 : 0), 2, 1, metal); // braccio di sostegno
    }
    // mitragliatrice coassiale con manicotto
    rect(g, ox + 5, cy - 1, w - ox - 6, 2, p.gun);
    rect(g, ox + 5, cy - 1, w - ox - 6, 1, p.gunLight || p.gun);
    rect(g, ox + 5, cy - 1, 3, 2, dark);
    rect(g, w - 1, cy - 1, 1, 2, dark);
    // cupola: bordo scuro, luce in alto a sinistra
    disc(g, ox, cy, 6.5, dark);
    disc(g, ox, cy, 5.5, body);
    disc(g, ox - 1.5, cy - 1.5, 2.6, light);
    disc(g, ox - 1, cy - 1, 1.2, body);
    // portello del capocarro (anello) e periscopi verso il davanti
    disc(g, ox - 2, cy + 1.5, 1.9, dark);
    rect(g, ox - 3, cy + 1, 2, 1, metal);
    for (const [dx, dy] of [[3, -3], [4, 0], [3, 3]]) rect(g, ox + dx, cy + dy, 1, 1, burnt ? '#0a0a0a' : p.glass || '#2a3440');
    // antenna a frusta dal retro della cupola
    line(g, ox - 4, cy - 4, ox - 9, 0, burnt ? dark : p.antenna || '#2a2a26');
  },

  bullet(g, w, h, p) {
    rect(g, 0, 1, w, h - 2, p.color);
    rect(g, 1, 0, w - 2, h, p.color);
    rect(g, 2, 1, w - 3, h - 2, p.core);
  },

  /**
   * Bossolo visto dall'alto, orientato a destra: fondello ("base" px, baseColor) a sinistra,
   * corpo (color) e riga di luce in alto (light, solo se alto almeno 2 px).
   */
  casing(g, w, h, p) {
    const base = Math.min(w, p.base ?? 1);
    rect(g, 0, 0, w, h, p.color || '#d9b04a');
    if (p.light && h > 1) rect(g, base, 0, w - base, 1, p.light);
    rect(g, 0, 0, base, h, p.baseColor || p.color || '#9c7424');
  },

  /**
   * Vampata di volata, orientata a destra: la volata è il bordo sinistro, a metà altezza.
   * Getto principale lungo l'asse, due punte a 45° e nucleo chiaro vicino alla canna.
   * Ogni frame è una variante (lunghezza del getto e delle punte casuali ma stabili).
   */
  muzzle_flash(g, w, h, p, frame) {
    const r = rng(frame * 13 + 7);
    const cy = Math.floor(h / 2);
    const len = w - Math.floor(r() * 3);
    rect(g, 0, cy - 1, len, 2, p.outer); // getto principale
    rect(g, 0, cy - 2, 2, 4, p.outer); // allargamento alla volata
    for (const side of [-1, 1]) {
      const s = 1 + Math.floor(r() * Math.max(1, cy - 1));
      const x0 = 1 + Math.floor(r() * 2);
      for (let k = 1; k <= s; k++) rect(g, x0 + k, side < 0 ? cy - 1 - k : cy + k, 1, 1, p.outer);
    }
    rect(g, 0, cy - 1, Math.ceil(len * 0.6), 2, p.mid);
    rect(g, 0, cy - 1, Math.max(2, Math.floor(len * 0.3)), 2, p.core);
  },

  /**
   * Granata a frammentazione vista dall'alto, orientata a destra: corpo tondo (body/dark/light),
   * spoletta a destra e leva lungo il lato (metal, metalLight). Lasciare 1 px di bordo per autoOutline.
   */
  grenade(g, w, h, p) {
    const cy = Math.floor(h / 2);
    disc(g, 3.5, cy + 0.5, 2.5, p.body);
    rect(g, 3, cy + 2, 2, 1, p.dark); // ombra in basso
    rect(g, 4, cy + 1, 1, 1, p.dark);
    rect(g, 2, cy - 1, 1, 1, p.light); // riflesso
    rect(g, 6, cy - 1, 1, 3, p.metal); // spoletta
    rect(g, 2, cy - 2, 4, 1, p.metal); // leva
    rect(g, 6, cy - 1, 1, 1, p.metalLight);
  },

  /**
   * Cassa di munizioni vista dall'alto con un po' di fronte: coperchio (body/light/dark) con bordo rialzato,
   * maniglia (metal), scritta a stampino (stencil), fronte più scuro con chiusure (metal/metalLight) e qualche
   * cartuccia (brass/brassDark) appoggiata sul coperchio aperto a metà. Lasciare 1 px di bordo per autoOutline.
   */
  ammoBox(g, w, h, p) {
    const x0 = 1;
    const y0 = 1;
    const bw = w - 2;
    const lid = Math.max(4, h - 5); // altezza del coperchio
    const front = h - 2 - lid; // altezza del fronte
    // coperchio: fondo, bordo chiaro in alto/sinistra, scuro in basso/destra
    rect(g, x0, y0, bw, lid, p.body);
    rect(g, x0, y0, bw, 1, p.light);
    rect(g, x0, y0, 1, lid, p.light);
    rect(g, x0 + bw - 1, y0 + 1, 1, lid - 1, p.dark);
    rect(g, x0 + 1, y0 + lid - 1, bw - 1, 1, p.dark);
    // battuta del coperchio (due righe incise ai lati)
    rect(g, x0 + 2, y0 + 1, 1, lid - 2, p.dark);
    rect(g, x0 + bw - 3, y0 + 1, 1, lid - 2, p.dark);
    // scritta a stampino a sinistra della maniglia
    const sy = y0 + Math.floor(lid / 2) - 1;
    rect(g, x0 + 4, sy, 1, 2, p.stencil);
    rect(g, x0 + 5, sy, 1, 1, p.stencil);
    rect(g, x0 + 6, sy, 1, 2, p.stencil);
    // maniglia centrale (ombra sotto, riflesso sopra)
    const hx = x0 + Math.floor(bw / 2) - 1;
    rect(g, hx, sy, 4, 1, p.metal);
    rect(g, hx, sy + 1, 1, 1, p.metal);
    rect(g, hx + 3, sy + 1, 1, 1, p.metal);
    rect(g, hx + 1, sy + 1, 2, 1, p.dark);
    rect(g, hx + 1, sy, 2, 1, p.metalLight);
    // cartucce sul coperchio, a destra
    for (let k = 0; k < 2; k++) {
      const cx = x0 + bw - 6 + k * 2;
      rect(g, cx, y0 + 1, 1, 3, p.brass);
      rect(g, cx, y0 + 3, 1, 1, p.brassDark);
      rect(g, cx, y0 + 1, 1, 1, p.tip);
    }
    // fronte: più scuro, con le due chiusure
    rect(g, x0, y0 + lid, bw, front, p.dark);
    rect(g, x0, y0 + lid + front - 1, bw, 1, p.shadow);
    for (const cx of [x0 + 2, x0 + bw - 4]) {
      rect(g, cx, y0 + lid, 2, Math.max(1, front - 1), p.metal);
      rect(g, cx, y0 + lid, 1, 1, p.metalLight);
    }
  },

  /**
   * Bruciatura di un'esplosione (decal): macchia irregolare scura con centro più nero, raggi
   * di fuliggine e bordo "sgranato". Ogni frame è una variante.
   */
  scorch(g, w, h, p, frame) {
    const r = rng(frame * 31 + 9);
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 3;
    // bordo irregolare: raggio che cambia con l'angolo (somma di onde) + raggi di fuliggine più lunghi
    const waves = [0, 1, 2].map((i) => [2 + i * 2 + Math.floor(r() * 2), r() * Math.PI * 2, 0.12 / (i + 1)]);
    const rays = [];
    for (let i = 0, n = 7 + Math.floor(r() * 5); i < n; i++) rays.push([(i / n) * Math.PI * 2 + r() * 0.5, 0.25 + r() * 0.4, 0.06 + r() * 0.08]);
    const reach = (a) => {
      let k = 1;
      for (const [f, ph, amp] of waves) k += Math.sin(a * f + ph) * amp;
      for (const [ra, len, wid] of rays) {
        const d = Math.abs(Math.atan2(Math.sin(a - ra), Math.cos(a - ra)));
        if (d < wid) k += len * (1 - d / wid);
      }
      return k;
    };
    // bande dal centro al bordo: nero, carbone, fuliggine, terra bruciata (marrone), retinate tra loro (Bayer)
    const bands = [p.dark, p.mid, p.edge, p.brown || p.edge];
    const stops = [0.32, 0.55, 0.78, 1.02];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy) / (R * reach(Math.atan2(dy, dx)));
        const jit = (BAYER4[(y & 3) * 4 + (x & 3)] - 0.5) * 0.14 + (r() - 0.5) * 0.05;
        const v = d + jit;
        let b = stops.findIndex((s) => v < s);
        if (b < 0) continue;
        rect(g, x, y, 1, 1, bands[b]);
      }
    }
    // cenere chiara sparsa nel nero e zolle di terra smossa sul bordo (scure con un pixel di luce)
    for (let i = 0; i < R * 0.6; i++) {
      const a = r() * Math.PI * 2;
      const d = R * r() * 0.5;
      rect(g, Math.floor(cx + Math.cos(a) * d), Math.floor(cy + Math.sin(a) * d), 1, 1, p.ash || p.edge);
    }
    if (p.clod) {
      for (let i = 0; i < R * 0.9; i++) {
        const a = r() * Math.PI * 2;
        const d = R * reach(a) * (0.85 + r() * 0.35);
        const x = Math.floor(cx + Math.cos(a) * d);
        const y = Math.floor(cy + Math.sin(a) * d);
        const big = r() < 0.4;
        rect(g, x, y, big ? 2 : 1, 1, p.clod);
        if (big) rect(g, x, y - 1, 1, 1, p.clodLight || p.clod);
      }
    }
  },

  /**
   * Palla di fuoco: frame 0..frames-1 = dall'esplosione (nucleo bianco, fiamme) al fumo che si dissolve.
   * Unione di dischi con offset fissi che si allargano, cambiano colore e si assottigliano.
   */
  explosion(g, w, h, p, index) {
    // index = variante * frames + passo (sheetVariants forme diverse; non si ruotano: la luce viene da in alto a sx)
    const n = p.frames || 8;
    const variant = Math.floor(index / n);
    const frame = index % n;
    const t = n > 1 ? frame / (n - 1) : 1;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) / 2 - 1;
    const r = rng(17 + variant * 41);
    // nuvola = unione di sbuffi con offset fissi (stessa forma in tutti i fotogrammi, che si gonfia)
    const blobs = [[0, 0, 0.62]];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r() * 0.5;
      const d = 0.26 + r() * 0.24;
      blobs.push([Math.cos(a) * d, Math.sin(a) * d, 0.28 + r() * 0.2]);
    }
    const grow = 1 - Math.pow(1 - t, 3); // si allarga di colpo, poi rallenta
    const R = maxR * (0.28 + 0.72 * grow);
    const spread = 1 + t * 0.3;
    const shrink = t > 0.55 ? 1 - ((t - 0.55) / 0.45) * 0.4 : 1;
    const heat = Math.max(0, 1.55 - t * 2.2); // calore: bianco all'inizio, finito a ~70% della vita
    const fade = t > 0.6 ? (t - 0.6) / 0.4 : 0; // nel finale il fumo si buca e sparisce
    const fire = [p.red || p.outer, p.outer, p.mid, p.core];
    const smoke = [p.smokeDark || p.smoke, p.smoke, p.smokeLight || p.smoke];
    const boil = rng(index * 7 + 3); // ribollire diverso a ogni fotogramma
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - cx;
        const py = y + 0.5 - cy;
        let dens = 0;
        let local = 0; // luce sullo sbuffo più vicino (ogni sbuffo ha il suo volume)
        for (const [ox, oy, s] of blobs) {
          const rad = R * s * shrink;
          const bx = px - ox * R * spread;
          const by = py - oy * R * spread;
          const q = 1 - Math.hypot(bx, by) / rad;
          if (q > dens) {
            dens = q;
            local = -(bx + by) / (rad * 1.2);
          }
        }
        dens += (boil() - 0.5) * 0.08;
        if (dens <= 0) continue;
        const b = BAYER4[(y & 3) * 4 + (x & 3)];
        if (dens < 0.14 && b > dens / 0.14) continue; // bordo morbido retinato
        if (fade > 0 && dens < fade * 0.85 + (b - 0.5) * 0.2) continue; // si dissolve dal bordo verso il centro
        // luce da in alto a sinistra: metà dalla nuvola intera, metà dal singolo sbuffo
        const light = Math.max(-1, Math.min(1, -(px + py) / (R * 1.2) * 0.45 + local * 0.75));
        const temp = dens * heat * 1.25 + light * 0.12 * heat + (b - 0.5) * 0.14;
        if (temp > 0.3) {
          const i = temp > 0.95 ? 3 : temp > 0.68 ? 2 : temp > 0.42 ? 1 : 0;
          rect(g, x, y, 1, 1, fire[i]);
        } else {
          const s = 0.45 + light * 0.45 + dens * 0.25 + (b - 0.5) * 0.25;
          rect(g, x, y, 1, 1, smoke[s < 0.42 ? 0 : s < 0.78 ? 1 : 2]);
        }
      }
    }
    // primo istante: lampo con raggi
    if (t < 0.15) {
      const k = 1 - t / 0.15;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const len = maxR * (0.55 + (i % 2) * 0.3) * k + R * 0.5;
        line(g, cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, i % 2 ? p.mid : p.core);
      }
      disc(g, cx, cy, R * 0.45, p.core);
    }
  },

  /** Pezzo di lamiera staccato da un mezzo (piegato: bordo chiaro, piega scura); ogni frame una forma. */
  panel(g, w, h, p, frame) {
    const r = rng(frame * 11 + 4);
    const pw = 3 + Math.floor(r() * 2);
    const ph = 2 + Math.floor(r() * 2);
    const x = Math.floor((w - pw) / 2);
    const y = Math.floor((h - ph) / 2);
    rect(g, x, y, pw, ph, p.body);
    rect(g, x, y, pw, 1, p.light);
    rect(g, x + Math.floor(r() * pw), y, 1, ph, p.dark); // piega
    rect(g, x + pw - 1, y + ph - 1, 1, 1, p.edge);
    if (r() < 0.5) rect(g, x + pw, y + 1, 1, 1, p.edge); // lembo strappato
  },

  /** Detrito (scheggia/sasso) di 1..4 pixel; ogni frame è una forma diversa. */
  debris(g, w, h, p, frame) {
    const r = rng(frame * 5 + 2);
    const colors = p.colors || ['#555'];
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    rect(g, cx, cy, 1, 1, colors[0]);
    const n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      rect(g, cx + Math.floor(r() * 3) - 1, cy + Math.floor(r() * 3) - 1, 1, 1, colors[Math.floor(r() * colors.length)]);
    }
  },

  /** Foro di proiettile (decal). Ogni frame è una variante diversa. */
  hole(g, w, h, p, frame) {
    const r = rng(frame * 7 + 3);
    const cx = w / 2;
    const cy = h / 2;
    disc(g, cx, cy, 2.6, p.rim);
    disc(g, cx + (r() - 0.5), cy + (r() - 0.5), 1.6, p.center);
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const extra = p.cracks || p.chips;
    if (!extra) return;
    for (let k = 0; k < 3; k++) {
      const [dx, dy] = dirs[Math.floor(r() * dirs.length)];
      const x = Math.floor(cx) + dx * 2;
      const y = Math.floor(cy) + dy * 2;
      if (p.cracks) {
        // crepa: linea che parte dal bordo del foro
        rect(g, x, y, 1, 1, p.cracks);
        rect(g, x + dx, y + dy, 1, 1, p.cracks);
      } else {
        // schegge di terreno sparse attorno
        rect(g, x + dx, y + dy, 1, 1, p.chips);
      }
    }
  },

  crosshair(g, w, h, p) {
    const c = Math.floor(w / 2);
    // contorno
    rect(g, c - 1, 0, 3, 4, p.outline);
    rect(g, c - 1, h - 4, 3, 4, p.outline);
    rect(g, 0, c - 1, 4, 3, p.outline);
    rect(g, w - 4, c - 1, 4, 3, p.outline);
    // linee
    rect(g, c, 1, 1, 2, p.color);
    rect(g, c, h - 3, 1, 2, p.color);
    rect(g, 1, c, 2, 1, p.color);
    rect(g, w - 3, c, 2, 1, p.color);
    rect(g, c, c, 1, 1, p.color);
  },

  // ---------- Decorazioni (props) ----------
  // Frame 0..variants-1 = varianti; frame variants..2*variants-1 = la stessa forma tutta in "shadowColor"
  // (ombra proiettata, disegnata a terra con trasparenza e spostata dal gioco).

  /** Chioma di palma vista dall'alto: foglie a raggiera con foglioline, corona al centro. */
  palm(g, w, h, p, i) {
    const n = p.variants ?? 3;
    const shadow = i >= n;
    const r = rng((i % n) * 41 + 3);
    const S = p.shadowColor || '#000';
    const cx = w / 2;
    const cy = h / 2;
    const fronds = 6 + Math.floor(r() * 4);
    const a0 = r() * Math.PI * 2;
    const size = n > 1 ? 0.72 + (0.28 * (i % n)) / (n - 1) : 1; // varianti di dimensioni diverse
    const px = (x, y, c) => rect(g, Math.round(x), Math.round(y), 1, 1, shadow ? S : c);
    for (let f = 0; f < fronds; f++) {
      const a = a0 + (f / fronds) * Math.PI * 2 + (r() - 0.5) * 0.5;
      const len = (w * 0.32 + r() * w * 0.14) * size;
      const bend = (r() - 0.5) * 0.5; // curvatura della foglia
      for (let t = 2; t < len; t += 0.7) {
        const k = t / len;
        const aa = a + bend * k * k;
        const x = cx + Math.cos(aa) * t;
        const y = cy + Math.sin(aa) * t;
        px(x, y, p.dark);
        // foglioline ai due lati, più corte verso la punta e piegate all'indietro
        if (Math.round(t * 10) % 14 < 7) continue;
        const L = (1 - k) * 4.5 + 1;
        for (const side of [-1, 1]) {
          const la = aa + side * 1.15;
          for (let q = 1; q <= L; q++) {
            px(x + Math.cos(la) * q, y + Math.sin(la) * q, side < 0 ? p.light : p.color);
          }
        }
      }
    }
    disc(g, cx, cy, 3.2, shadow ? S : p.trunk);
    if (!shadow) {
      disc(g, cx - 0.8, cy - 0.8, 1.6, p.trunkLight);
      rect(g, Math.round(cx), Math.round(cy) + 1, 1, 1, p.dates || p.trunk);
      rect(g, Math.round(cx) - 2, Math.round(cy), 1, 1, p.dates || p.trunk);
    }
  },

  /** Cespuglio: grappolo di ciuffi tondi (verde) o di rametti (secco: dry = true). */
  bush(g, w, h, p, i) {
    const n = p.variants ?? 3;
    const shadow = i >= n;
    const r = rng((i % n) * 53 + (p.dry ? 9 : 1));
    const S = p.shadowColor || '#000';
    const cx = w / 2;
    const cy = h / 2;
    if (p.dry) {
      const twigs = 9 + Math.floor(r() * 5);
      for (let k = 0; k < twigs; k++) {
        const a = r() * Math.PI * 2;
        const len = w * 0.25 + r() * w * 0.22;
        const x1 = Math.round(cx + Math.cos(a) * len);
        const y1 = Math.round(cy + Math.sin(a) * len);
        line(g, Math.round(cx), Math.round(cy), x1, y1, shadow ? S : r() < 0.5 ? p.color : p.dark);
        if (!shadow) rect(g, x1, y1, 1, 1, p.light);
      }
      return;
    }
    const blobs = 5 + Math.floor(r() * 4);
    const pts = [];
    for (let k = 0; k < blobs; k++) {
      const a = r() * Math.PI * 2;
      const d = r() * w * 0.22;
      pts.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, rr: 2.2 + r() * 2 });
    }
    for (const b of pts) disc(g, b.x + 0.6, b.y + 0.8, b.rr, shadow ? S : p.dark);
    if (shadow) return;
    for (const b of pts) disc(g, b.x, b.y, b.rr - 0.4, p.color);
    for (const b of pts) disc(g, b.x - 0.8, b.y - 0.8, Math.max(0.8, b.rr * 0.45), p.light);
    if (p.flowers) for (let k = 0; k < 3; k++) rect(g, Math.round(cx + (r() - 0.5) * w * 0.5), Math.round(cy + (r() - 0.5) * h * 0.5), 1, 1, p.flowers);
  },

  /** Chioma d'albero vista dall'alto: grappoli di fogliame tondi, scuri sotto e chiari in alto a sinistra. */
  tree(g, w, h, p, i) {
    const n = p.variants ?? 3;
    const shadow = i >= n;
    const r = rng((i % n) * 89 + 13);
    const S = p.shadowColor || '#000';
    const cx = w / 2;
    const cy = h / 2;
    // varianti di dimensioni diverse (dalla più piccola alla più grande)
    const R = Math.min(w, h) * 0.4 * (n > 1 ? 0.68 + (0.32 * (i % n)) / (n - 1) : 1);
    const clumps = [];
    const k = 6 + Math.floor(r() * 4);
    for (let j = 0; j < k; j++) {
      const a = (j / k) * Math.PI * 2 + r() * 0.6;
      const d = R * (0.35 + r() * 0.3);
      clumps.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, rr: R * (0.38 + r() * 0.18) });
    }
    clumps.push({ x: cx, y: cy, rr: R * 0.55 });
    if (shadow) {
      for (const c of clumps) disc(g, c.x, c.y, c.rr, S);
      return;
    }
    for (const c of clumps) disc(g, c.x + 1, c.y + 1.5, c.rr, p.dark);
    for (const c of clumps) disc(g, c.x, c.y, c.rr - 1, p.color);
    for (const c of clumps) disc(g, c.x - c.rr * 0.25, c.y - c.rr * 0.3, c.rr * 0.5, p.light);
    // foglie sparse e qualche riflesso
    for (let j = 0; j < w * 1.5; j++) {
      const a = r() * Math.PI * 2;
      const d = r() * R;
      const x = Math.round(cx + Math.cos(a) * d);
      const y = Math.round(cy + Math.sin(a) * d);
      rect(g, x, y, 1, 1, r() < 0.5 ? p.dark : p.highlight || p.light);
    }
    if (p.fruit) for (let j = 0; j < 5; j++) rect(g, Math.round(cx + (r() - 0.5) * R * 1.4), Math.round(cy + (r() - 0.5) * R * 1.4), 1, 1, p.fruit);
  },

  /** Tronco caduto lungo l'asse x: corteccia a strisce, monconi di rami, sezione chiara con anelli a un capo. */
  log(g, w, h, p, i) {
    const n = p.variants ?? 3;
    const shadow = i >= n;
    const r = rng((i % n) * 71 + 7);
    const S = p.shadowColor || '#000';
    const cy = Math.floor(h / 2);
    const len = Math.round(w * (0.6 + 0.35 * ((i % n) / Math.max(1, n - 1))));
    const x0 = Math.floor((w - len) / 2);
    const th = 2 + Math.floor(r() * 2); // semispessore
    rect(g, x0, cy - th, len, th * 2 + 1, shadow ? S : p.dark);
    // moncone di ramo
    const bx = x0 + 3 + Math.floor(r() * (len - 8));
    const side = r() < 0.5 ? -1 : 1;
    line(g, bx, cy + side * th, bx + 2, cy + side * (th + 3), shadow ? S : p.dark);
    if (shadow) return;
    rect(g, x0, cy - th + 1, len, th * 2 - 1, p.color);
    rect(g, x0, cy - th + 1, len, 1, p.light);
    for (let x = x0 + 2; x < x0 + len - 2; x += 3 + Math.floor(r() * 3)) rect(g, x, cy - th + 2 + Math.floor(r() * 2), 2, 1, p.dark);
    // sezione tagliata con anelli
    rect(g, x0 + len - 2, cy - th, 2, th * 2 + 1, p.cut || p.light);
    rect(g, x0 + len - 1, cy - 1, 1, 2, p.rings || p.dark);
    rect(g, bx + 2, cy + side * (th + 3), 1, 1, p.light);
  },

  /** Ramo spezzato: rametti che si diramano da un asse, qualche foglia secca. */
  branch(g, w, h, p, i) {
    const n = p.variants ?? 3;
    const shadow = i >= n;
    const r = rng((i % n) * 37 + 19);
    const S = p.shadowColor || '#000';
    const y = Math.floor(h / 2) + Math.round((r() - 0.5) * 2);
    line(g, 1, y, w - 2, y + Math.round((r() - 0.5) * 3), shadow ? S : p.color);
    for (let k = 0; k < 3; k++) {
      const x = 3 + Math.floor(r() * (w - 6));
      const dy = r() < 0.5 ? -1 : 1;
      const l = 2 + Math.floor(r() * 3);
      line(g, x, y, x + l, y + dy * l, shadow ? S : p.dark);
      if (!shadow && p.leaf && r() < 0.7) rect(g, x + l, y + dy * l, 1, 1, p.leaf);
    }
  },

  /** Balla di fieno rotonda vista dall'alto: disco con giri a spirale e fili sciolti. */
  hay_bale(g, w, h, p, i) {
    const n = p.variants ?? 2;
    const shadow = i >= n;
    const r = rng((i % n) * 29 + 3);
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 1.5;
    disc(g, cx, cy, R, shadow ? p.shadowColor || '#000' : p.dark);
    if (shadow) return;
    disc(g, cx - 0.4, cy - 0.4, R - 0.8, p.color);
    for (let t = 0; t < 14; t += 0.35) {
      const rr = (t / 14) * (R - 1.5);
      rect(g, Math.round(cx + Math.cos(t * 2.2) * rr), Math.round(cy + Math.sin(t * 2.2) * rr), 1, 1, p.dark);
    }
    disc(g, cx - R * 0.35, cy - R * 0.35, R * 0.35, p.light);
    for (let k = 0; k < 4; k++) {
      const a = r() * Math.PI * 2;
      rect(g, Math.round(cx + Math.cos(a) * (R + 0.5)), Math.round(cy + Math.sin(a) * (R + 0.5)), 1, 1, p.light);
    }
  },

  /** Spaventapasseri visto dall'alto: palo con traversa, giacca, cappello di paglia a tesa larga, paglia alle mani. */
  scarecrow(g, w, h, p, i) {
    const n = p.variants ?? 2;
    const shadow = i >= n;
    const S = p.shadowColor || '#000';
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    rect(g, cx - 7, cy, 15, 1, shadow ? S : p.wood); // traversa
    rect(g, cx - 5, cy - 3, 11, 6, shadow ? S : (i % n) % 2 ? p.coat2 || p.coat : p.coat); // giacca con le maniche
    disc(g, cx + 0.5, cy + 0.5, 2.6, shadow ? S : p.straw); // cappello
    if (shadow) return;
    rect(g, cx - 5, cy + 2, 11, 1, p.coatDark || p.wood);
    rect(g, cx - 5, cy - 3, 1, 6, p.coatDark || p.wood);
    rect(g, cx + 3, cy - 2, 1, 1, p.patch || '#c8a050'); // toppa
    disc(g, cx + 0.5, cy + 0.5, 1.2, p.strawDark || p.wood);
    for (const sx of [-7, 7]) {
      rect(g, cx + sx, cy - 1, 1, 1, p.straw);
      rect(g, cx + sx, cy + 1, 1, 1, p.straw);
    }
  },

  /** Telo steso a terra con pieghe e picchetti agli angoli (colori: variante -> colors). */
  tarp(g, w, h, p, i) {
    const cols = p.colors || ['#5a6a4a'];
    const c = cols[i % cols.length];
    const r = rng(i * 23 + 5);
    const x0 = 2;
    const y0 = 2;
    const tw = w - 4;
    const tht = h - 4;
    rect(g, x0 + 1, y0 + 1, tw, tht, p.shadowColor || 'rgba(0,0,0,0.3)');
    rect(g, x0, y0, tw, tht, c);
    // pieghe e bordo arrotolato
    for (let k = 0; k < 3; k++) {
      const y = y0 + 2 + Math.floor(r() * (tht - 4));
      rect(g, x0 + 1, y, tw - 2, 1, p.fold || 'rgba(0,0,0,0.22)');
      rect(g, x0 + 1, y - 1, tw - 2, 1, 'rgba(255,255,255,0.12)');
    }
    rect(g, x0, y0, tw, 1, 'rgba(255,255,255,0.18)');
    for (const [x, y] of [[x0 - 1, y0 - 1], [x0 + tw, y0 - 1], [x0 - 1, y0 + tht], [x0 + tw, y0 + tht]]) rect(g, x, y, 1, 1, p.stake || '#3a2a1a');
  },

  /** Pneumatico abbandonato: anello scuro col battistrada, ombra inclusa. */
  tire(g, w, h, p, i) {
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 1;
    // anello (il centro resta trasparente: si vede il terreno), ombra solo sotto l'anello
    const ring = (ox, oy, c) => {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const d = Math.hypot(x + 0.5 - cx - ox, y + 0.5 - cy - oy);
          if (d <= R && d > R - 2.2) rect(g, x, y, 1, 1, c);
        }
      }
    };
    ring(1, 1, p.shadowColor || 'rgba(0,0,0,0.35)');
    ring(0, 0, p.color);
    rect(g, Math.round(cx - R + 1), Math.round(cy - 1), 1, 1, p.light);
    if (i % 2) rect(g, Math.round(cx + R - 2), Math.round(cy), 1, 1, p.light);
  },

  /** Torcia su un palo (vista dall'alto): base di legno, braciere, fiamma con cuore chiaro. */
  torch(g, w, h, p) {
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    disc(g, cx + 1.5, cy + 1.5, 2.2, p.shadowColor || 'rgba(0,0,0,0.35)');
    disc(g, cx + 0.5, cy + 0.5, 2.4, p.base);
    disc(g, cx + 0.5, cy + 0.5, 1.8, p.flame);
    rect(g, cx, cy - 1, 1, 2, p.flameLight);
    rect(g, cx, cy, 1, 1, p.core);
  },

  /** Lampada (Arena): plafoniera vista dall'alto con griglia e vetro chiaro. */
  lamp(g, w, h, p) {
    const cx = w / 2;
    const cy = h / 2;
    disc(g, cx + 1, cy + 1, 3, p.shadowColor || 'rgba(0,0,0,0.35)');
    disc(g, cx, cy, 3, p.frame);
    disc(g, cx, cy, 2, p.glass);
    rect(g, Math.round(cx) - 2, Math.round(cy), 4, 1, p.frame);
    rect(g, Math.round(cx) - 1, Math.round(cy) - 1, 1, 1, p.core);
  },

  /** Sasso con ombra inclusa (non ondeggia). */
  pebble(g, w, h, p, i) {
    const r = rng(i * 61 + 5);
    const cx = w / 2;
    const cy = h / 2;
    const rx = w * 0.28 + r() * w * 0.12;
    const ry = h * 0.22 + r() * h * 0.1;
    ellipse(g, cx + 1, cy + 1, rx, ry, p.shadowColor || 'rgba(0,0,0,0.35)');
    ellipse(g, cx, cy, rx, ry, p.dark);
    ellipse(g, cx - 0.5, cy - 0.5, rx - 0.8, ry - 0.8, p.color);
    ellipse(g, cx - rx * 0.3, cy - ry * 0.35, rx * 0.4, ry * 0.3, p.light);
  },

  circle(g, w, h, p) {
    disc(g, w / 2, h / 2, Math.min(w, h) / 2, p.outline || '#000');
    disc(g, w / 2, h / 2, Math.min(w, h) / 2 - 1, p.color || '#f0f');
  },

  rect(g, w, h, p) {
    rect(g, 0, 0, w, h, p.outline || '#000');
    rect(g, 1, 1, w - 2, h - 2, p.color || '#f0f');
  },
};

function countFrames(animations) {
  let max = 0;
  for (const a of Object.values(animations || {})) {
    for (const f of a.frames || []) max = Math.max(max, f);
  }
  return max + 1;
}

export function createSpritePlaceholder(def, illustration = null) {
  const fw = def.frameWidth || 16;
  const fh = def.frameHeight || 16;
  const p = def.placeholder || {};
  // sheetVariants = varianti di forma, ognuna con "frames" frame (es. pose dei caduti, forme delle pozze)
  const frames = (p.frames || countFrames(def.animations)) * Math.max(1, p.sheetVariants || 1);
  const painter = SPRITE_SHAPES[p.shape] || SPRITE_SHAPES.rect;
  const scale = illustration?.scale ?? 1;
  const c = makeCanvas(fw * frames * scale, fh * scale);
  const g = c.getContext('2d', { willReadFrequently: !!(p.autoOutline || p.camouflage || p.charFrame !== undefined) });
  g.illustrated = !!illustration;
  g.scale(scale, scale);
  for (let i = 0; i < frames; i++) {
    g.save();
    g.translate(i * fw, 0);
    // ritaglio al riquadro del frame (come per i tile): un disegno che sborda non sporca il frame accanto
    g.beginPath();
    g.rect(0, 0, fw, fh);
    g.clip();
    if (illustration && p.charFrame === i) g.drawImage(illustration.base, i * fw, 0, fw, fh, 0, 0, fw, fh);
    else painter(g, fw, fh, p, i);
    g.restore();
    if (illustration) continue;
    if (p.camouflage) applyCamo(g, i * fw, fw, fh, p);
    if (p.charFrame === i) applyChar(g, i * fw, fw, fh, p);
    if (p.autoOutline) addOutline(g, i * fw, fw, fh, p.autoOutline);
  }
  return c;
}

// ---------- Tile ----------

const TILE_STYLES = {
  floor(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed + 1);
    for (let i = 0; i < s / 2; i++) {
      rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.detail);
    }
    rect(g, 0, s - 1, s, 1, p.edge);
    rect(g, s - 1, 0, 1, s, p.edge);
  },

  wall(g, s, p) {
    rect(g, 0, 0, s, s, p.color);
    // mattoni
    const bh = s / 4;
    for (let row = 0; row < 4; row++) {
      const y = row * bh;
      rect(g, 0, y + bh - 1, s, 1, p.dark);
      const off = row % 2 === 0 ? 0 : s / 4;
      for (let x = off; x < s; x += s / 2) rect(g, x, y, 1, bh - 1, p.dark);
    }
    rect(g, 0, 0, s, 1, p.light);
    rect(g, 0, 0, 1, s, p.light);
  },

  crate(g, s, p) {
    rect(g, 0, 0, s, s, p.dark);
    rect(g, 1, 1, s - 2, s - 2, p.color);
    rect(g, 1, 1, s - 2, 2, p.light);
    rect(g, 1, s - 3, s - 2, 2, p.light);
    for (let i = 3; i < s - 3; i++) {
      rect(g, i, i, 1, 1, p.dark);
      rect(g, s - 1 - i, i, 1, 1, p.dark);
    }
    rect(g, 0, 0, s, 1, p.dark);
    rect(g, 0, s - 1, s, 1, p.dark);
  },

  flat(g, s, p) {
    rect(g, 0, 0, s, s, p.color || '#f0f');
  },

  // ---------- Deserto ----------

  /** Sabbia: granelli e brevi increspature ondulate (segni del vento), diverse per ogni variante. */
  sand(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 31 + 5);
    for (let i = 0; i < s * 1.5; i++) {
      rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, r() < 0.5 ? p.detail : p.light);
    }
    const ripples = p.ripples ?? 3;
    for (let k = 0; k < ripples; k++) {
      const y0 = Math.floor(r() * s);
      const x0 = Math.floor(r() * s);
      const len = 4 + Math.floor(r() * 7);
      for (let i = 0; i < len; i++) {
        const x = (x0 + i) % s;
        const y = (y0 + Math.round(Math.sin(i * 0.9 + k) * 0.8) + s) % s;
        rect(g, x, y, 1, 1, p.ripple);
        rect(g, x, (y + 1) % s, 1, 1, p.light);
      }
    }
    if (p.stones) {
      for (let i = 0; i < p.stones; i++) {
        const x = 1 + Math.floor(r() * (s - 3));
        const y = 1 + Math.floor(r() * (s - 3));
        rect(g, x, y, 2, 1, p.stone);
        rect(g, x, y + 1, 2, 1, p.ripple);
      }
    }
  },

  /** Strada sterrata: terra battuta con sassolini e solchi delle ruote (verticali o orizzontali). */
  road(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 17 + 3);
    for (let i = 0; i < s * 0.75; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, r() < 0.6 ? p.detail : p.light);
    for (let i = 0; i < (p.stones ?? 2); i++) rect(g, Math.floor(r() * (s - 1)), Math.floor(r() * (s - 1)), 2, 1, p.stone);
    if (p.ruts) {
      const v = p.ruts === 'v';
      for (const c of [4, 11]) {
        for (let i = 0; i < s; i++) {
          if (r() < 0.25) continue;
          if (v) rect(g, c, i, 1, 1, p.rut);
          else rect(g, i, c, 1, 1, p.rut);
        }
      }
    }
  },

  /** Muro di mattoni di fango visto dall'alto: blocchi irregolari, crepe, bordo chiaro. */
  adobe(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 13 + 1);
    const bh = s / 4;
    for (let row = 0; row < 4; row++) {
      const y = row * bh;
      rect(g, 0, y + bh - 1, s, 1, p.dark);
      let x = row % 2 === 0 ? 0 : Math.floor(s / 3);
      while (x < s) {
        rect(g, x, y, 1, bh - 1, p.dark);
        x += 5 + Math.floor(r() * 4);
      }
    }
    for (let i = 0; i < s / 2; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, r() < 0.5 ? p.light : p.dark);
    // crepa
    let cx = Math.floor(r() * s);
    let cy = 0;
    if (r() < 0.6) {
      while (cy < s) {
        rect(g, cx, cy, 1, 1, p.crack);
        cy++;
        cx = Math.max(0, Math.min(s - 1, cx + Math.floor(r() * 3) - 1));
        if (r() < 0.15) break;
      }
    }
    rect(g, 0, 0, s, 1, p.light);
    rect(g, 0, 0, 1, s, p.light);
  },

  /** Muretto a secco: pietre tondeggianti con fughe scure. */
  stones(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.gap);
    const r = rng(seed * 7 + 11);
    const cols = p.colors || [p.color];
    for (let y = 0; y < s; y += 5) {
      let x = -Math.floor(r() * 4);
      while (x < s) {
        const w = 4 + Math.floor(r() * 4);
        const c = cols[Math.floor(r() * cols.length)];
        ellipse(g, x + w / 2, y + 2.5, w / 2, 2.4, c);
        rect(g, x + 1, y + 1, Math.max(1, w - 3), 1, p.light);
        x += w + 1;
      }
    }
    rect(g, 0, 0, s, 1, p.light);
  },

  /**
   * Macerie: pezzi di mattone e pietra sparsi (density 0..1) su un fondo di sabbia o pavimento.
   * pile: true = cumulo non calpestabile: fondo scuro coperto di blocchi grossi con contorno ("outline"),
   * spigoli in ombra e "beams" travi spezzate (colore "beam"), così si stacca dal terreno.
   */
  rubble(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.base);
    const r = rng(seed * 19 + 7);
    if (p.pile) {
      for (let i = 0; i < s; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.baseDetail);
      const cols = p.colors || ['#8a8478'];
      const n = p.chunks ?? 16;
      for (let i = 0; i < n; i++) {
        const w = 3 + Math.floor(r() * 5);
        const h = 2 + Math.floor(r() * 4);
        const x = Math.floor(r() * (s - w + 2)) - 1;
        const y = Math.floor(r() * (s - h + 2)) - 1;
        rect(g, x - 1, y - 1, w + 2, h + 2, p.outline || p.shadow);
        rect(g, x, y, w, h, cols[Math.floor(r() * cols.length)]);
        rect(g, x, y + h - 1, w, 1, p.shadow); // lato in ombra in basso
        rect(g, x + w - 1, y, 1, h, p.shadow); // e a destra
        rect(g, x, y, w - 1, 1, p.light); // luce in alto
        if (w > 4 && r() < 0.5) rect(g, x + 1 + Math.floor(r() * (w - 3)), y + 1, 1, Math.max(1, h - 2), p.shadow); // crepa
      }
      for (let k = 0; k < (p.beams ?? 1); k++) {
        // trave spezzata in diagonale (a gradini di 1 px)
        const len = 7 + Math.floor(r() * 6);
        const x0 = Math.floor(r() * (s - 4));
        const y0 = 2 + Math.floor(r() * (s - 6));
        const dir = r() < 0.5 ? 1 : -1;
        for (let i = 0; i < len; i++) {
          const bx = x0 + i * dir;
          const by = y0 + Math.floor(i / 3);
          rect(g, bx, by + 1, 1, 2, p.outline || p.shadow);
          rect(g, bx, by, 1, 2, p.beam || '#4a3626');
        }
      }
      return;
    }
    for (let i = 0; i < s; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.baseDetail);
    const n = Math.round((p.density ?? 0.5) * 14);
    const cols = p.colors || ['#a07850'];
    for (let i = 0; i < n; i++) {
      const w = 2 + Math.floor(r() * (p.density > 0.6 ? 5 : 3));
      const h = 1 + Math.floor(r() * 3);
      const x = Math.floor(r() * (s - w));
      const y = Math.floor(r() * (s - h));
      rect(g, x + 1, y + 1, w, h, p.shadow);
      rect(g, x, y, w, h, cols[Math.floor(r() * cols.length)]);
      rect(g, x, y, w, 1, p.light);
    }
  },

  /** Pavimento di piastrelle (case), sbiadito, con crepe e sabbia entrata dalle porte. */
  tiles(g, s, p, seed) {
    const r = rng(seed * 23 + 2);
    const t = s / 2;
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        rect(g, x * t, y * t, t, t, r() < 0.3 ? p.alt : p.color);
        rect(g, x * t, y * t, t, 1, p.light);
        rect(g, x * t + t - 1, y * t, 1, t, p.dark);
        rect(g, x * t, y * t + t - 1, t, 1, p.dark);
      }
    }
    for (let i = 0; i < 5; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.dark);
    if (p.sand) for (let i = 0; i < s; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.sand);
  },

  /** Roccia (bordo della mappa): massi irregolari con luce in alto a sinistra. */
  rock(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.dark);
    const r = rng(seed * 29 + 13);
    for (let i = 0; i < 5; i++) {
      const cx = r() * s;
      const cy = r() * s;
      const rx = 3 + r() * 4;
      const ry = 3 + r() * 3;
      ellipse(g, cx, cy, rx, ry, p.color);
      ellipse(g, cx - 1, cy - 1, rx * 0.6, ry * 0.5, p.light);
    }
    for (let i = 0; i < 6; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.dark);
  },

  /** Acqua: blu con riflessi chiari sparsi. */
  water(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 37 + 17);
    for (let i = 0; i < 4; i++) {
      const x = Math.floor(r() * (s - 4));
      const y = Math.floor(r() * s);
      rect(g, x, y, 2 + Math.floor(r() * 3), 1, p.light);
    }
    for (let i = 0; i < 6; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.dark);
  },

  // ---------- Campagna ----------

  /** Erba: fondo verde, ciuffi di fili (due pixel in verticale) chiari e scuri, fiorellini opzionali. */
  grass(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 43 + 7);
    for (let i = 0; i < s * 1.2; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.detail);
    for (let i = 0; i < (p.tufts ?? 6); i++) {
      const x = Math.floor(r() * s);
      const y = Math.floor(r() * (s - 1));
      rect(g, x, y, 1, 2, p.blade);
      rect(g, (x + 1) % s, y + 1, 1, 1, p.blade);
      rect(g, x, y, 1, 1, p.light);
    }
    for (let i = 0; i < (p.flowerCount ?? 0); i++) {
      const cols = p.flowers || ['#f0e8a0'];
      rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, cols[Math.floor(r() * cols.length)]);
    }
  },

  /** Fango (fondo della trincea, crateri): terra scura, zolle, pozzanghere; planks = camminamento di assi. */
  mud(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 47 + 3);
    for (let i = 0; i < s * 1.2; i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, r() < 0.5 ? p.detail : p.light);
    for (let i = 0; i < (p.puddles ?? 1); i++) {
      const x = 2 + r() * (s - 4);
      const y = 2 + r() * (s - 4);
      ellipse(g, x, y, 1.5 + r() * 2, 1 + r(), p.puddle || p.detail);
      rect(g, Math.round(x) - 1, Math.round(y) - 1, 1, 1, p.shine || p.light);
    }
    if (p.planks) {
      // assi trasversali (camminamento) con chiodi
      for (let y = 1; y < s; y += 4) {
        rect(g, 3, y, s - 6, 3, p.plank);
        rect(g, 3, y, s - 6, 1, p.plankLight);
        rect(g, 3, y + 2, s - 6, 1, p.plankDark);
        rect(g, 4, y + 1, 1, 1, p.plankDark);
        rect(g, s - 5, y + 1, 1, 1, p.plankDark);
      }
    }
  },

  bunker_concrete(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.color);
    const r = rng(seed * 61 + 17);
    for (let i = 0; i < 16; i++) {
      rect(g, Math.floor(r() * s), Math.floor(r() * s), i % 4 ? 1 : 2, 1, i % 3 ? p.light : p.dark);
    }
    // Grana e venature da colata senza il contorno a mattoncino di ogni tile.
    for (const y of [4, 10]) rect(g, 0, y, s, 1, p.dark);
    rect(g, 0, 3, s, 1, p.light);
    rect(g, 0, 9, s, 1, p.light);
    if (r() < 0.45) {
      const x = 4 + Math.floor(r() * 7);
      line(g, x, 7, x - 1, 10, p.crack);
      line(g, x - 1, 10, x + 1, 13, p.crack);
    }
  },

  field_sandbags(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.floor);
    const r = rng(seed * 71 + 9);
    g.save();
    if (p.vertical) {
      g.translate(s, 0);
      g.rotate(Math.PI / 2);
    }
    // La fila posteriore resta parzialmente visibile sotto quella in primo piano.
    for (const [y, offset] of [[4, 3], [8, 0], [12, 4]]) {
      for (let x = offset; x < s + 3; x += 8) {
        const cy = y + Math.floor(r() * 2);
        const width = 4 + Math.floor(r() * 2);
        ellipse(g, x + 0.5, cy + 1, width + 0.5, 3.2, p.dark);
        ellipse(g, x, cy, width, 2.8, p.colors[Math.floor(r() * p.colors.length)]);
        rect(g, x - 2, cy - 2, 3, 1, p.light);
        rect(g, x, cy, 1, 2, p.seam);
      }
    }
    g.restore();
  },

  /** Sacchi di sabbia visti dall'alto: file sfalsate di sacchi arrotondati con cuciture e ombra tra le file. */
  sandbags(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.gap);
    const r = rng(seed * 59 + 1);
    const cols = p.colors || [p.color];
    const bh = s / 3;
    for (let row = 0; row < 3; row++) {
      const y = row * bh;
      let x = row % 2 === 0 ? -3 : -7;
      while (x < s) {
        const w = 7 + Math.floor(r() * 2);
        const c = cols[Math.floor(r() * cols.length)];
        rect(g, x + 1, y + 1, w - 1, bh - 1, p.dark);
        rect(g, x + 1, y, w - 2, bh - 1, c);
        rect(g, x, y + 1, w, bh - 3, c);
        rect(g, x + 2, y + 1, w - 4, 1, p.light);
        rect(g, x + Math.floor(w / 2), y + 1, 1, bh - 3, p.seam || p.dark);
        x += w;
      }
    }
  },

  /** Siepe / bosco: fogliame fitto a ciuffi tondi che sborda sui lati (il ritaglio lo tiene nel tile). */
  hedge(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.dark);
    const r = rng(seed * 67 + 5);
    const n = p.blobs ?? 9;
    const pts = [];
    for (let i = 0; i < n; i++) pts.push({ x: r() * s, y: r() * s, rr: 2.5 + r() * (p.blobSize ?? 2.5) });
    for (const b of pts) disc(g, b.x + 0.7, b.y + 0.9, b.rr, p.shade || p.dark);
    for (const b of pts) disc(g, b.x, b.y, b.rr - 0.5, p.color);
    for (const b of pts) disc(g, b.x - 0.8, b.y - 0.8, Math.max(0.8, b.rr * 0.4), p.light);
    for (let i = 0; i < (p.berries ?? 0); i++) rect(g, Math.floor(r() * s), Math.floor(r() * s), 1, 1, p.berry || '#c03030');
  },

  /** Assi di legno (pavimento del casale): tavole orizzontali con venature e fughe. */
  planks(g, s, p, seed) {
    const r = rng(seed * 71 + 9);
    const h = 4;
    for (let y = 0; y < s; y += h) {
      rect(g, 0, y, s, h, r() < 0.3 ? p.alt || p.color : p.color);
      rect(g, 0, y + h - 1, s, 1, p.dark);
      rect(g, 0, y, s, 1, p.light);
      const j = Math.floor(r() * s);
      rect(g, j, y, 1, h - 1, p.dark);
      for (let i = 0; i < 3; i++) rect(g, Math.floor(r() * s), y + 1 + Math.floor(r() * 2), 2, 1, p.grain || p.dark);
    }
  },

  /** Campo coltivato: solchi orizzontali di terra con file di piante (grano o verde). */
  field(g, s, p, seed) {
    rect(g, 0, 0, s, s, p.soil);
    const r = rng(seed * 73 + 2);
    for (let y = 0; y < s; y += 4) {
      rect(g, 0, y + 3, s, 1, p.furrow || p.soil);
      for (let x = 0; x < s; x++) {
        if (r() < 0.15) continue;
        rect(g, x, y + 1, 1, 2, r() < 0.5 ? p.color : p.dark);
        if (r() < 0.35) rect(g, x, y, 1, 1, p.light);
      }
    }
  },

  /** Staccionata su erba: pali e due traverse; dir = "h" (orizzontale) o "v" (verticale). */
  fence(g, s, p, seed) {
    TILE_STYLES.grass(g, s, p, seed);
    const v = p.dir === 'v';
    const m = Math.floor(s / 2);
    for (const off of [-2, 2]) {
      if (v) {
        rect(g, m + off, 0, 1, s, p.rail);
        rect(g, m + off + 1, 0, 1, s, p.railDark);
      } else {
        rect(g, 0, m + off, s, 1, p.rail);
        rect(g, 0, m + off + 1, s, 1, p.railDark);
      }
    }
    for (const q of [3, s - 4]) {
      const x = v ? m - 2 : q - 1;
      const y = v ? q - 1 : m - 2;
      rect(g, x + 1, y + 1, 4, 4, p.postDark);
      rect(g, x, y, 4, 4, p.post);
      rect(g, x, y, 4, 1, p.postLight);
    }
  },
};

/** Genera un tileset in una riga: il tile con indice i sta alla colonna i. */
export function createTilesetPlaceholder(def) {
  const s = def.tileSize || 16;
  const tiles = def.tiles || [];
  const maxIndex = tiles.reduce((m, t) => Math.max(m, t.index ?? t.id), 0);
  const c = makeCanvas((maxIndex + 1) * s, s);
  const g = c.getContext('2d');
  for (const t of tiles) {
    const p = t.placeholder || {};
    const painter = TILE_STYLES[p.style] || TILE_STYLES.flat;
    g.save();
    g.translate((t.index ?? t.id) * s, 0);
    // ritaglio: un disegno che sborda (es. massi della roccia) non deve sporcare il tile accanto
    g.beginPath();
    g.rect(0, 0, s, s);
    g.clip();
    painter(g, s, p, t.id);
    g.restore();
  }
  return c;
}
