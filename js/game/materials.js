// Dettagli ad alta risoluzione sovrapposti alle superfici della modalità illustrata.
import { cellRandom } from '../engine/tilemap.js';

const CHUNK = 12;
const MAX_CHUNKS = 48;
const painters = {
  concrete(g, s, p, random) {
    const fill = g.createLinearGradient(0, 0, s, s);
    fill.addColorStop(0, p.light);
    fill.addColorStop(0.7, p.base);
    fill.addColorStop(1, p.shade);
    g.fillStyle = fill;
    g.fillRect(0, 0, s, s);
    g.fillStyle = p.joint;
    g.fillRect(0, s - 0.45, s, 0.45);
    g.fillRect(s - 0.45, 0, 0.45, s);
    g.fillStyle = p.light;
    g.fillRect(0.65, 0.55, s - 1.3, 0.4);
    if (random(1) < 0.23) {
      const x = 2 + random(2) * (s - 4);
      const lean = random(3) > 0.5 ? 1 : -1;
      const depth = 4 + random(4) * 6;
      g.save();
      g.translate(s / 2, s / 2);
      g.rotate(Math.floor(random(5) * 4) * Math.PI / 2);
      g.translate(-s / 2, -s / 2);
      g.strokeStyle = p.joint;
      g.lineWidth = 0.38;
      g.beginPath();
      g.moveTo(x, s);
      g.lineTo(x + lean * 1.7, s - depth * 0.4);
      g.lineTo(x + lean * 0.65, s - depth * 0.68);
      g.lineTo(x + lean * 2.7, s - depth);
      g.stroke();
      g.restore();
    }
    specks(g, s, p.joint, random, 15, 0.16);
  },

  wall(g, s, p, random, face) {
    const height = face ? s - face : s;
    const top = g.createLinearGradient(0, 0, 0, height);
    top.addColorStop(0, p.light);
    top.addColorStop(1, p.base);
    g.fillStyle = top;
    g.fillRect(0, 0, s, height);
    specks(g, height, p.shade, random, 14, 0.24);
    if (!face) return;
    const wall = g.createLinearGradient(0, height, 0, s);
    wall.addColorStop(0, p.base);
    wall.addColorStop(0.64, p.shade);
    wall.addColorStop(1, p.joint);
    g.fillStyle = wall;
    g.fillRect(0, height, s, face);
    g.fillStyle = p.light;
    g.fillRect(0, height - 0.45, s, 0.5);
    g.fillStyle = p.shade;
    for (const x of [3.8, 11.6]) g.fillRect(x, height + 1.3, 0.45, 1.1 + random(5 + x) * 2);
  },

  stone(g, s, p, random, face) {
    painters.wall(g, s, p, random, face);
    const top = s - face;
    g.save();
    g.beginPath();
    g.rect(0, 0, s, top);
    g.clip();
    for (let y = 0, row = 0; y < top; y += 4, row++) {
      for (let x = (row % 2) * 3 - 6; x < s; x += 6) {
        const n = random(67 + row * 10 + x);
        const grad = g.createLinearGradient(x, y, x + 1, y + 4);
        grad.addColorStop(0, n > 0.45 ? p.light : p.base);
        grad.addColorStop(1, n > 0.65 ? p.base : p.shade);
        g.fillStyle = grad;
        g.beginPath();
        g.roundRect(x + 0.2, y + 0.35, 5.55, 3.25, p.brick ? 0.35 : 1.15);
        g.fill();
      }
    }
    g.restore();
  },

  strata(g, s, p, random) {
    g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const y = 2.8 + i * 3.1 + random(i + 73);
      const x = 1.4 + random(i + 79) * 3;
      g.strokeStyle = i % 2 ? p.light : p.shade;
      g.lineWidth = i % 2 ? 0.7 : 1.25;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 3, y - 2, s - 6, y + 1.8, s - 2, y - 0.8);
      g.stroke();
    }
  },

  foliage(g, s, p, random) {
    for (let i = 0; i < 5; i++) {
      const x = s * (0.25 + 0.5 * random(i + 12));
      const y = s * (0.25 + 0.5 * random(i + 22));
      const radius = 2.5 + 2.4 * random(i + 32);
      const grad = g.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, i < 2 ? p.shade : p.light);
      grad.addColorStop(1, 'transparent');
      g.fillStyle = grad;
      g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  },

  furrows(g, s, p, random) {
    for (let x = 2; x < s; x += 4) {
      const gradient = g.createLinearGradient(x - 2, 0, x + 2, 0);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(0.35, p.shade);
      gradient.addColorStop(0.72, p.light);
      gradient.addColorStop(1, 'transparent');
      g.fillStyle = gradient;
      g.fillRect(x - 2, 0, 4, s);
    }
    specks(g, s, p.light, random, 12, 0.34);
  },

  sand(g, s, p, random) {
    const x = (0.25 + random(1) * 0.5) * s;
    const y = (0.25 + random(2) * 0.5) * s;
    const glaze = g.createRadialGradient(x, y, 0, x, y, s * 0.62);
    glaze.addColorStop(0, random(3) > 0.52 ? p.light : p.shade);
    glaze.addColorStop(1, 'transparent');
    g.fillStyle = glaze;
    g.fillRect(0, 0, s, s);
    if (p.ripples !== false && random(4) < 0.48) {
      g.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const baseY = 4 + random(9) + i * 2.6;
        g.strokeStyle = i === 1 ? p.light : p.shade;
        g.lineWidth = i === 1 ? 0.5 : 0.35;
        g.beginPath();
        g.moveTo(2 + random(10 + i) * 3, baseY);
        g.bezierCurveTo(6, baseY - 2.5, 10, baseY + 1.5, 13 + random(15 + i), baseY - 0.9);
        g.stroke();
      }
    }
    specks(g, s, p.grit, random, 11, 0.24);
  },

  wood(g, s, p, random) {
    for (let y = 0; y < s; y += 4) {
      const fill = g.createLinearGradient(0, y, 0, y + 4);
      fill.addColorStop(0, p.light);
      fill.addColorStop(0.3, p.base);
      fill.addColorStop(1, p.shade);
      g.fillStyle = fill;
      g.fillRect(0, y, s, 4);
      const x = 3 + random(y + 1) * 8;
      g.strokeStyle = p.grain;
      g.lineWidth = 0.3;
      g.beginPath();
      g.moveTo(x - 2, y + 2.4);
      g.quadraticCurveTo(x + 1.3, y + 1.4, x + 5.2, y + 2.5);
      g.stroke();
      g.fillStyle = p.joint;
      g.fillRect(x, y + 0.6, 0.38, 2.5);
    }
  },

  bags(g, s, p, random) {
    g.save();
    if (p.vertical) {
      g.translate(s, 0);
      g.rotate(Math.PI / 2);
    }
    for (const [y, offset] of [[4, 2], [8, 6], [12, 3]]) {
      for (let x = offset - 8; x < s + 5; x += 8) {
        const cy = y + (random(x + y + 20) - 0.5) * 1.3;
        const radius = 4 + random(x + y + 60) * 0.6;
        const fill = g.createLinearGradient(x, cy - 3, x + 1, cy + 3);
        fill.addColorStop(0, p.light);
        fill.addColorStop(0.52, p.base);
        fill.addColorStop(1, p.shade);
        g.fillStyle = fill;
        g.beginPath();
        g.ellipse(x, cy, radius, 2.7, -0.07, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = p.joint;
        g.lineWidth = 0.35;
        g.beginPath();
        g.moveTo(x + radius - 1.15, cy - 1.25);
        g.quadraticCurveTo(x + radius - 0.35, cy, x + radius - 1.35, cy + 1.5);
        g.stroke();
      }
    }
    g.restore();
  },

  water(g, s, p, random) {
    const x = (0.36 + random(1) * 0.28) * s;
    const grad = g.createRadialGradient(x, s * 0.51, 0, x, s * 0.51, s * 0.65);
    grad.addColorStop(0, random(3) > 0.48 ? p.light : p.shade);
    grad.addColorStop(1, 'transparent');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    g.lineWidth = 0.46;
    g.lineCap = 'round';
    g.strokeStyle = p.ripple;
    for (let i = 0; i < 2; i++) {
      const y = 4 + i * 6 + random(5 + i) * 2;
      g.beginPath();
      g.moveTo(2 + random(7 + i) * 3, y);
      g.quadraticCurveTo(8, y - 1.7, 12 + random(9 + i) * 2, y - 0.65);
      g.stroke();
    }
  },
};

function specks(g, s, color, random, count, alpha) {
  g.save();
  g.fillStyle = color;
  g.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const x = random(40 + i * 3) * s;
    const y = random(41 + i * 3) * s;
    const r = 0.2 + random(42 + i * 3) * 0.55;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.65, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export class SurfaceMaterials {
  constructor(config = {}) {
    this.styles = config.styles || {};
    this.cache = new Map();
    this.chunks = new Map();
  }

  draw(ctx, map, view) {
    if (!map.tileset.illustration) return;
    if (this.map !== map || this.version !== map.version) {
      this.chunks.clear();
      this.map = map;
      this.version = map.version;
    }
    const span = map.size * CHUNK;
    const left = Math.max(0, Math.floor(view.x / span));
    const top = Math.max(0, Math.floor(view.y / span));
    const right = Math.ceil(Math.min(map.pixelWidth, view.x + view.w) / span);
    const bottom = Math.ceil(Math.min(map.pixelHeight, view.y + view.h) / span);
    for (let row = top; row < bottom; row++) {
      for (let col = left; col < right; col++) {
        const key = row * Math.ceil(map.cols / CHUNK) + col;
        const chunk = this.chunks.get(key) || this._chunk(map, col, row, span);
        this.chunks.delete(key);
        this.chunks.set(key, chunk);
        if (this.chunks.size > MAX_CHUNKS) this.chunks.delete(this.chunks.keys().next().value);
        ctx.drawImage(chunk, col * span, row * span, span, span);
      }
    }
  }

  _chunk(map, col, row, span) {
    const { size, cols, rows, tileset } = map;
    const profiles = tileset.illustration;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = span * 2;
    const g = canvas.getContext('2d');
    g.scale(2, 2);
    const left = col * CHUNK;
    const top = row * CHUNK;
    for (let y = top; y < Math.min(rows, top + CHUNK); y++) {
      for (let x = left; x < Math.min(cols, left + CHUNK); x++) {
        const tile = map.tileAt(x, y);
        if (!tile) continue;
        const name = profiles.tiles?.[tile.name] ?? profiles.terrains?.[tile.terrain];
        const style = this.styles[name];
        if (!style || !painters[style.paint]) continue;
        const variant = Math.floor(cellRandom(x, y, 91) * 16);
        // Ridisegna solo la faccia esposta e conserva i bordi e le ombre cotti nella mappa.
        const south = map.tileAt(x, y + 1);
        const height = tileset.height?.face ?? 0;
        const southHeight = south?.solid && !south.shootThrough ? south.height ?? height : 0;
        const isWall = style.paint === 'wall' || style.paint === 'stone';
        const face = isWall && !southHeight ? Math.min(size - 2, tile.height ?? height) : 0;
        const texture = this._texture(name, style, size, variant, face);
        g.drawImage(texture, (x - left) * size, (y - top) * size, size, size);
      }
    }
    return canvas;
  }

  _texture(name, style, size, variant, face) {
    const key = `${name}|${size}|${variant}|${face}`;
    if (!this.cache.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size * 3;
      const g = canvas.getContext('2d');
      g.scale(3, 3);
      g.globalAlpha = style.opacity ?? 1;
      painters[style.paint](g, size, style, (n) => cellRandom(variant, n, 137), face);
      this.cache.set(key, canvas);
    }
    return this.cache.get(key);
  }
}
