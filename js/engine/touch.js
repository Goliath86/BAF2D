// Doppio joystick virtuale (twin-stick) per dispositivi touch.
// - metà sinistra dello schermo: stick di movimento
// - metà destra: stick di mira; oltre "fireThreshold" (frazione del raggio) spara.
// Coordinate in pixel CSS.

const TAU = Math.PI * 2;

class Stick {
  constructor(side) {
    this.side = side;
    this.reset();
  }

  reset() {
    this.id = null;   // pointerId che controlla lo stick
    this.bx = 0;      // centro base
    this.by = 0;
    this.kx = 0;      // posizione knob
    this.ky = 0;
    this.x = 0;       // vettore output (lunghezza 0..1, deadzone applicata)
    this.y = 0;
    this.raw = 0;     // distanza dal centro / raggio (0..1, senza deadzone)
  }

  get active() {
    return this.id !== null;
  }
}

export class TouchSticks {
  /** options.debug: mostra anche i pulsanti con "debugOnly": true (URL ?debug=1). */
  constructor(cfg = {}, options = {}) {
    this.cfg = {
      radius: 0.16,
      deadZone: 0.12,
      moveCurve: 1,
      fireThreshold: 0.75,
      dynamic: true,
      opacity: 0.7,
      ...cfg,
    };
    this.left = new Stick('left');
    this.right = new Stick('right');

    // Pulsanti tondi: il nome è l'azione che generano (input.wasPressed(nome))
    this.buttons = Object.entries(this.cfg.buttons || {})
      .filter(([, b]) => !b.debugOnly || options.debug)
      .map(([action, b]) => ({
        action,
        radius: b.radius ?? 0.07,
        anchor: b.anchor || 'right',
        offset: b.offset || [0, -2],
        icon: b.icon || null,
        color: b.color || null, // colore del bordo/icona (default bianco)
        id: null, // pointerId che lo tiene premuto
        hidden: !!b.hidden, // nascosto (né disegnato né toccabile): lo decide il gioco con state.hidden
      }));
    this.pressed = new Set();
  }

  /**
   * Centro e raggio (px CSS) di un pulsante: "offset" è in raggi di stick rispetto
   * alla posizione di riposo dello stick "anchor" (es. [0, -2] = sopra lo stick destro).
   */
  buttonGeometry(b) {
    const R = this.radius;
    const home = this.homePosition(b.anchor === 'left' ? this.left : this.right);
    return {
      x: home.x + b.offset[0] * R,
      y: home.y + b.offset[1] * R,
      r: Math.min(window.innerWidth, window.innerHeight) * b.radius,
    };
  }

  /** Azione di un pulsante premuta in questo tick. */
  wasPressed(action) {
    return this.pressed.has(action);
  }

  endFrame() {
    this.pressed.clear();
  }

  _buttonAt(x, y) {
    for (const b of this.buttons) {
      if (b.hidden) continue;
      const g = this.buttonGeometry(b);
      // area di tocco un po' più larga del disegno
      if (Math.hypot(x - g.x, y - g.y) <= g.r * 1.25) return b;
    }
    return null;
  }

  /** Raggio in px CSS, proporzionale al lato corto dello schermo. */
  get radius() {
    return Math.min(window.innerWidth, window.innerHeight) * this.cfg.radius;
  }

  /** Posizione di riposo (e base per la modalità statica). */
  homePosition(stick) {
    const R = this.radius;
    const m = R * 1.6;
    const x = stick.side === 'left' ? m : window.innerWidth - m;
    return { x, y: window.innerHeight - m };
  }

  onDown(e) {
    const button = this._buttonAt(e.clientX, e.clientY);
    if (button) {
      if (button.id === null) {
        button.id = e.pointerId;
        this.pressed.add(button.action);
      }
      return;
    }
    const stick = e.clientX < window.innerWidth / 2 ? this.left : this.right;
    if (stick.active) return;
    stick.id = e.pointerId;
    const R = this.radius;
    if (this.cfg.dynamic) {
      stick.bx = clamp(e.clientX, R, window.innerWidth - R);
      stick.by = clamp(e.clientY, R, window.innerHeight - R);
    } else {
      const h = this.homePosition(stick);
      stick.bx = h.x;
      stick.by = h.y;
    }
    this._update(stick, e.clientX, e.clientY);
  }

  onMove(e) {
    for (const s of [this.left, this.right]) {
      if (s.id === e.pointerId) this._update(s, e.clientX, e.clientY);
    }
  }

  onUp(e) {
    for (const s of [this.left, this.right]) {
      if (s.id === e.pointerId) s.reset();
    }
    for (const b of this.buttons) {
      if (b.id === e.pointerId) b.id = null;
    }
  }

  releaseAll() {
    this.left.reset();
    this.right.reset();
    for (const b of this.buttons) b.id = null;
    this.pressed.clear();
  }

  _update(s, px, py) {
    const R = this.radius;
    let dx = px - s.bx;
    let dy = py - s.by;
    let d = Math.hypot(dx, dy);
    if (d > R) {
      dx *= R / d;
      dy *= R / d;
      d = R;
    }
    s.kx = s.bx + dx;
    s.ky = s.by + dy;
    s.raw = d / R;
    const dz = this.cfg.deadZone;
    // Intensità 0..1 proporzionale allo spostamento oltre la deadzone; moveCurve > 1 dà più
    // precisione alle basse velocità, < 1 raggiunge prima la velocità piena.
    const lin = s.raw < dz ? 0 : (s.raw - dz) / (1 - dz);
    const mag = Math.pow(lin, this.cfg.moveCurve);
    s.x = d > 0 ? (dx / d) * mag : 0;
    s.y = d > 0 ? (dy / d) * mag : 0;
  }

  get move() {
    return { x: this.left.x, y: this.left.y };
  }

  /** Angolo di mira o null se lo stick destro è inattivo / nella deadzone. */
  get aim() {
    const r = this.right;
    if (!r.active || r.raw <= this.cfg.deadZone) return null;
    return Math.atan2(r.y, r.x);
  }

  get firing() {
    return this.right.active && this.right.raw >= this.cfg.fireThreshold;
  }

  /**
   * state: stato dei pulsanti fornito dal gioco, per azione:
   * { label (testo breve, es. colpi), progress (0..1, anello di avanzamento), alert (evidenziato),
   *   hidden (pulsante nascosto e non toccabile fino al prossimo draw) }
   */
  draw(ctx, state = {}) {
    this._drawStick(ctx, this.left, false);
    this._drawStick(ctx, this.right, true);
    for (const b of this.buttons) {
      const st = state[b.action] || {};
      if (st.hidden !== undefined) b.hidden = !!st.hidden;
      if (!b.hidden) this._drawButton(ctx, b, st);
    }
  }

  _drawButton(ctx, b, st) {
    const { x, y, r } = this.buttonGeometry(b);
    const down = b.id !== null;
    const accent = st.alert ? 'rgba(255,90,70,0.95)' : st.color || b.color || 'rgba(255,255,255,0.7)';
    const icon = st.icon || b.icon; // il gioco può cambiare icona (es. granata -> razzi alla guida di un mezzo)

    ctx.save();
    ctx.globalAlpha = this.cfg.opacity * (down ? 1 : 0.8) * (st.disabled ? 0.4 : 1);

    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = down ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent;
    ctx.stroke();

    if (icon === 'vault') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.beginPath();
      ctx.moveTo(x - r * 0.6, y + r * 0.3);
      ctx.quadraticCurveTo(x, y - r * 1.15, x + r * 0.6, y + r * 0.1);
      ctx.moveTo(x + r * 0.25, y);
      ctx.lineTo(x + r * 0.6, y + r * 0.1);
      ctx.lineTo(x + r * 0.58, y - r * 0.27);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(x - r * 0.22, y + r * 0.23, r * 0.44, r * 0.24);
    } else if (icon === 'reload') {
      // freccia circolare
      const ir = r * 0.62;
      const a0 = -Math.PI * 0.35;
      const a1 = a0 + TAU * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, ir, a0, a1);
      ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.strokeStyle = accent;
      ctx.stroke();
      const hx = x + Math.cos(a1) * ir;
      const hy = y + Math.sin(a1) * ir;
      const t = a1 + Math.PI / 2; // tangente nel verso della freccia
      const s = r * 0.22;
      ctx.beginPath();
      ctx.moveTo(hx + Math.cos(t) * s, hy + Math.sin(t) * s);
      ctx.lineTo(hx + Math.cos(t + 2.4) * s, hy + Math.sin(t + 2.4) * s);
      ctx.lineTo(hx + Math.cos(t - 2.4) * s, hy + Math.sin(t - 2.4) * s);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
    }

    if (icon === 'hurt' || icon === 'heal') {
      // cuore con "-" (togli vita) o "+" (ridai vita)
      const s = r * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.9);
      ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.45);
      ctx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      const t = Math.max(2, r * 0.1);
      ctx.fillRect(x - s * 0.45, y - s * 0.1 - t / 2, s * 0.9, t);
      if (icon === 'heal') ctx.fillRect(x - t / 2, y - s * 0.55, t, s * 0.9);
    }

    if (icon === 'grenade') {
      // granata: corpo ovale, spoletta in alto e leva sul lato
      const s = r * 0.32;
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.35, s, s * 1.2, 0, 0, TAU);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillRect(x - s * 0.45, y - s * 1.35, s * 0.9, s * 0.6);
      ctx.beginPath();
      ctx.moveTo(x + s * 0.4, y - s * 1.2);
      ctx.lineTo(x + s * 1.1, y - s * 0.5);
      ctx.lineTo(x + s * 1.1, y + s * 0.4);
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.beginPath(); // anello della sicura
      ctx.arc(x - s * 0.9, y - s * 1.2, s * 0.35, 0, TAU);
      ctx.lineWidth = Math.max(1.5, r * 0.05);
      ctx.stroke();
    }

    if (icon === 'pickup') {
      // freccia verso il basso su un vassoio a "U" (raccogli)
      const s = r * 0.42;
      const lw = Math.max(2, r * 0.1);
      ctx.lineWidth = lw;
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.1);
      ctx.lineTo(x, y + s * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5, y - s * 0.25);
      ctx.lineTo(x, y + s * 0.35);
      ctx.lineTo(x + s * 0.5, y - s * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * 0.2);
      ctx.lineTo(x - s, y + s * 0.85);
      ctx.lineTo(x + s, y + s * 0.85);
      ctx.lineTo(x + s, y + s * 0.2);
      ctx.stroke();
    }

    if (icon === 'rocket') {
      // razzo in diagonale: corpo, testata, alette e fiamma
      const s = r * 0.45;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = accent;
      ctx.fillRect(-s * 0.7, -s * 0.18, s * 1.3, s * 0.36);
      ctx.beginPath();
      ctx.moveTo(s * 0.6, -s * 0.18);
      ctx.lineTo(s * 0.95, 0);
      ctx.lineTo(s * 0.6, s * 0.18);
      ctx.fill();
      ctx.fillRect(-s * 0.7, -s * 0.4, s * 0.25, s * 0.8);
      ctx.fillStyle = 'rgba(255,170,60,0.95)';
      ctx.fillRect(-s * 1.05, -s * 0.12, s * 0.3, s * 0.24);
      ctx.restore();
    }

    if (icon === 'swap') {
      // due frecce opposte (cambio arma)
      const s = r * 0.42;
      ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.strokeStyle = accent;
      for (const [dy, dir] of [[-s * 0.4, 1], [s * 0.4, -1]]) {
        const x0 = x - dir * s;
        const x1 = x + dir * s;
        ctx.beginPath();
        ctx.moveTo(x0, y + dy);
        ctx.lineTo(x1, y + dy);
        ctx.moveTo(x1 - dir * s * 0.4, y + dy - s * 0.3);
        ctx.lineTo(x1, y + dy);
        ctx.lineTo(x1 - dir * s * 0.4, y + dy + s * 0.3);
        ctx.stroke();
      }
    }

    if (icon === 'enter' || icon === 'exit') {
      // porta (rettangolo) con freccia che entra o esce
      const s = r * 0.42;
      const lw = Math.max(2, r * 0.1);
      ctx.lineWidth = lw;
      ctx.strokeStyle = accent;
      ctx.strokeRect(x - s * 0.1, y - s, s * 1.0, s * 2);
      const dir = icon === 'enter' ? 1 : -1;
      const ax = icon === 'enter' ? x + s * 0.35 : x - s * 1.05;
      ctx.beginPath();
      ctx.moveTo(ax - dir * s * 0.7, y);
      ctx.lineTo(ax, y);
      ctx.moveTo(ax - dir * s * 0.3, y - s * 0.35);
      ctx.lineTo(ax, y);
      ctx.lineTo(ax - dir * s * 0.3, y + s * 0.35);
      ctx.stroke();
    }

    if (icon === 'supply') {
      const s = r * 0.4;
      ctx.lineWidth = Math.max(2, r * 0.09);
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.rect(x - s, y - s * 0.7, s * 2, s * 1.4);
      ctx.moveTo(x - s * 0.45, y);
      ctx.lineTo(x + s * 0.45, y);
      ctx.moveTo(x, y - s * 0.45);
      ctx.lineTo(x, y + s * 0.45);
      ctx.stroke();
    }

    if (icon === 'focus') {
      const s = r * 0.42;
      ctx.lineWidth = Math.max(2, r * 0.09);
      ctx.strokeStyle = accent;
      ctx.beginPath();
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.moveTo(x + dx * s * 0.45, y + dy * s);
        ctx.lineTo(x + dx * s, y + dy * s);
        ctx.lineTo(x + dx * s, y + dy * s * 0.45);
      }
      ctx.stroke();
    }

    if (icon === 'order') {
      // bandierina su un'asta (ordine alla squadra)
      const s = r * 0.42;
      const lw = Math.max(2, r * 0.09);
      ctx.lineWidth = lw;
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y + s);
      ctx.lineTo(x - s * 0.6, y - s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y - s);
      ctx.lineTo(x + s * 0.9, y - s * 0.55);
      ctx.lineTo(x - s * 0.6, y - s * 0.1);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
    }

    if (st.badge) {
      // numero piccolo in basso a destra (es. granate rimaste)
      const bx = x + r * 0.62;
      const by = y + r * 0.62;
      const br = r * 0.36;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, TAU);
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.font = `bold ${Math.round(br * 1.25)}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = accent;
      ctx.fillText(st.badge, bx, by + 1);
    }

    if (st.label) {
      ctx.font = `bold ${Math.round(r * 0.6)}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = accent;
      ctx.fillText(st.label, x, y + 1);
    }

    if (st.progress > 0) {
      ctx.beginPath();
      ctx.arc(x, y, r + 3, -Math.PI / 2, -Math.PI / 2 + TAU * st.progress);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,200,80,0.95)';
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawStick(ctx, s, isAim) {
    const R = this.radius;
    const home = this.homePosition(s);
    const bx = s.active ? s.bx : home.x;
    const by = s.active ? s.by : home.y;
    const kx = s.active ? s.kx : bx;
    const ky = s.active ? s.ky : by;
    const firing = isAim && this.firing;

    ctx.save();
    ctx.globalAlpha = this.cfg.opacity * (s.active ? 1 : 0.45);

    ctx.beginPath();
    ctx.arc(bx, by, R, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.stroke();

    if (isAim) {
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(bx, by, R * this.cfg.fireThreshold, 0, TAU);
      ctx.strokeStyle = firing ? 'rgba(255,90,70,0.9)' : 'rgba(255,255,255,0.3)';
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(kx, ky, R * 0.42, 0, TAU);
    ctx.fillStyle = firing ? 'rgba(255,90,70,0.85)' : 'rgba(255,255,255,0.55)';
    ctx.fill();

    ctx.restore();
  }
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
