// Gestione canvas pixel-perfect.
// - canvas "game": risoluzione interna bassa (circa targetHeight px di altezza), scalata
//   di un fattore INTERO in pixel fisici con image-rendering: pixelated -> pixel nitidi.
// - canvas "ui": risoluzione nativa del dispositivo, per joystick e HUD di debug.

export class Display {
  constructor(gameCanvas, uiCanvas, cfg = {}) {
    this.canvas = gameCanvas;
    this.ui = uiCanvas;
    this.ctx = gameCanvas.getContext('2d', { alpha: false });
    this.uiCtx = uiCanvas.getContext('2d');

    this.targetHeight = cfg.targetHeight ?? 216;
    this.illustratedScale = cfg.art?.scale ?? 2;
    this.illustrated = false;
    // densità massima del canvas "ui" (HUD, stick): sui telefoni a 3x un canvas a piena risoluzione da
    // cancellare e ridisegnare a ogni fotogramma costa molto più di quanto si veda (display.uiMaxDpr)
    this.uiMaxDpr = cfg.uiMaxDpr ?? 2;
    this.minScale = cfg.minScale ?? 1;
    this.maxScale = cfg.maxScale ?? 10;

    this.width = 0;        // risoluzione interna di gioco (pixel "art")
    this.height = 0;
    this.scale = 1;        // pixel fisici per pixel di gioco
    this.cssPerPixel = 1;  // pixel CSS per pixel di gioco
    // altezza della camera (opzione del giocatore): passi di scala tolti a quella di base (0 = vicina). L'HUD resta
    // grande come alla scala di base (hudPerPixel), mentre la scena mostra più mondo
    this.zoomOut = 0;
    this.focusZoom = 1;
    this.baseScale = 1;
    this.hudPerPixel = 1;  // pixel CSS per pixel dell'HUD
    this.cssWidth = 0;
    this.cssHeight = 0;
    this.dpr = 1;

    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    window.addEventListener('orientationchange', () => setTimeout(this.resize, 100));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    const physW = Math.round(cssW * dpr);
    const physH = Math.round(cssH * dpr);

    const base = Math.min(this.maxScale, Math.max(this.minScale, Math.round(physH / this.targetHeight)));
    const normalScale = Math.max(this.minScale, base - this.zoomOut);
    // Durante l'abilità la visuale si amplia anche se la scala normale è già al minimo.
    const scale = this.focusZoom === 1 ? normalScale
      : normalScale > this.minScale ? Math.max(this.minScale, Math.floor(normalScale / this.focusZoom))
        : normalScale / this.focusZoom;

    this.dpr = dpr;
    this.scale = scale;
    this.baseScale = base;
    this.hudPerPixel = base / dpr;
    this.cssWidth = cssW;
    this.cssHeight = cssH;
    this.width = Math.ceil(physW / scale);
    this.height = Math.ceil(physH / scale);
    this.cssPerPixel = scale / dpr;

    const density = this.illustrated ? Math.max(1, Math.min(this.illustratedScale, Math.floor(scale))) : 1;
    this.canvas.width = this.width * density;
    this.canvas.height = this.height * density;
    this.canvas.style.width = `${this.width * this.cssPerPixel}px`;
    this.canvas.style.height = `${this.height * this.cssPerPixel}px`;

    // densità ridotta in modo che un pixel dell'HUD (scala di base) resti un numero intero di pixel del canvas
    // ui (niente sfocature sulle forme a pixel): uiDpr = dpr · m / base col massimo m che non supera uiMaxDpr
    let uiDpr = dpr;
    if (dpr > this.uiMaxDpr) {
      const m = Math.max(1, Math.floor((this.uiMaxDpr * base) / dpr));
      uiDpr = (dpr * m) / base;
    }
    this.uiDpr = uiDpr;
    this.ui.width = Math.round(cssW * uiDpr);
    this.ui.height = Math.round(cssH * uiDpr);
    this.ui.style.width = `${cssW}px`;
    this.ui.style.height = `${cssH}px`;

    // Cambiare width/height resetta lo stato del contesto
    this.ctx.setTransform(density, 0, 0, density, 0, 0);
    this.ctx.illustrated = this.illustrated;
    this.ctx.imageSmoothingEnabled = this.illustrated;
    this.uiCtx.setTransform(uiDpr, 0, 0, uiDpr, 0, 0);
    this.uiCtx.imageSmoothingEnabled = false;
  }

  /** Altezza della camera: n passi di scala in meno (0 = vicina). */
  setZoomOut(n) {
    const z = Math.max(0, Math.round(n) || 0);
    if (z === this.zoomOut) return;
    this.zoomOut = z;
    this.resize();
  }

  setFocusZoom(factor) {
    if (factor === this.focusZoom) return;
    this.focusZoom = factor;
    this.resize();
  }

  setIllustrated(on) {
    if (this.illustrated === on) return;
    this.illustrated = on;
    this.canvas.classList.toggle('illustrated', on);
    this.resize();
  }

  get isPortrait() {
    return this.cssHeight > this.cssWidth;
  }

  /** Converte coordinate CSS (clientX/Y) in coordinate pixel di gioco (schermo). */
  cssToGame(x, y) {
    return { x: x / this.cssPerPixel, y: y / this.cssPerPixel };
  }
}
