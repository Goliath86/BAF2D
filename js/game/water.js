// Acqua animata (assets.json -> tilesets.<t>.water): sulle celle d'acqua visibili, a ogni fotogramma,
// riflessi che brillano e scorrono piano e increspature che ondeggiano. Stabile per cella (cellRandom), pochi
// pixel per cella. Vicino alla riva (celle con un vicino non d'acqua) resta lontano dai bordi: la fusione dei
// terreni ha già disegnato lì la sabbia o l'erba.
//
// cfg = { tiles: [nomi], glint, ripple, glints (per cella), ripples (per cella), speed, margin }

import { cellRandom } from '../engine/tilemap.js';

export class Water {
  constructor(map, cfg) {
    this.cfg = cfg || null;
    this.rows = [];
    if (!this.cfg || !map) return;
    const names = new Set(this.cfg.tiles || ['water']);
    const isWater = (x, y) => {
      const t = map.tileAt(x, y);
      return !!t && names.has(t.name);
    };
    const s = map.size;
    for (let y = 0; y < map.rows; y++) {
      const row = [];
      this.rows.push(row);
      for (let x = 0; x < map.cols; x++) {
        if (!isWater(x, y)) continue;
        let inner = true;
        for (let j = -1; j <= 1 && inner; j++) for (let i = -1; i <= 1; i++) if (!isWater(x + i, y + j)) inner = false;
        const m = inner ? 0 : this.cfg.margin ?? 5;
        const span = s - m * 2 - 2;
        if (span <= 0) continue;
        const cell = { x: x * s + m, y: y * s, tx: x, span, ripples: [], glints: [] };
        for (let k = 0; k < (this.cfg.ripples ?? 2); k++) {
          cell.ripples.push({
            phase: cellRandom(x, y, 31 + k) * Math.PI * 2,
            offset: cellRandom(x, y, 41 + k),
            y: cell.y + m + 1 + Math.floor(cellRandom(x, y, 51 + k) * span),
          });
        }
        for (let k = 0; k < (this.cfg.glints ?? 1); k++) {
          cell.glints.push({
            phase: cellRandom(x, y, 61 + k) * Math.PI * 2,
            offset: cellRandom(x, y, 71 + k) * span,
            y: cell.y + m + 1 + Math.floor(cellRandom(x, y, 81 + k) * span),
          });
        }
        row.push(cell);
      }
    }
    this.size = s;
  }

  draw(ctx, view, time) {
    const c = this.cfg;
    if (!c || !this.rows.length) return;
    const s = this.size;
    const t = time * (c.speed ?? 1);
    const firstX = Math.ceil(view.x / s - 1);
    const lastX = Math.floor((view.x + view.w) / s);
    const firstY = Math.max(0, Math.ceil(view.y / s - 1));
    const lastY = Math.min(this.rows.length - 1, Math.floor((view.y + view.h) / s));
    const ripple = c.ripple || '#9fd0ea';
    const glint = c.glint || '#e8f6ff';
    if (ctx.illustrated) {
      ctx.strokeStyle = ripple;
      ctx.lineWidth = 0.65;
    }
    for (let y = firstY; y <= lastY; y++) {
      for (const cell of this.rows[y]) {
        if (cell.tx < firstX) continue;
        if (cell.tx > lastX) break;
        ctx.fillStyle = ripple;
        for (const r of cell.ripples) {
          const a = Math.sin(t * 1.3 + r.phase);
          if (a < -0.2) continue;
          const len = a > 0.6 ? 3 : 2;
          const x = cell.x + Math.floor(r.offset * (cell.span - len)) + Math.round(Math.sin(t * 0.7 + r.phase * 1.7) * 1.5);
          const left = Math.max(cell.x, Math.min(cell.x + cell.span + 2 - len, x));
          ctx.globalAlpha = 0.35 + 0.35 * Math.max(0, a);
          if (ctx.illustrated) {
            ctx.beginPath();
            ctx.moveTo(left, r.y);
            ctx.quadraticCurveTo(left + len / 2, r.y + a * 0.8, left + len, r.y);
            ctx.stroke();
          } else ctx.fillRect(left, r.y, len, 1);
        }
        ctx.fillStyle = glint;
        for (const g of cell.glints) {
          const b = Math.sin(t * 2.1 + g.phase);
          if (b < 0.75) continue;
          const drift = ((t * 2 + g.offset) % cell.span) | 0;
          ctx.globalAlpha = (b - 0.75) * 4;
          ctx.fillRect(cell.x + drift, g.y, b > 0.92 ? 2 : 1, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
}
