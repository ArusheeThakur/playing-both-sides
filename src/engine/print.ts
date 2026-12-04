// Print helpers: SVG filter defs, seeded registration offsets, canvas halftone screens.
import { h } from './dom';

export type Ink = 'teal' | 'orange' | 'pink' | 'blue' | 'yellow' | 'purple' | 'green' | 'red' | 'black';
export const INK_NAMES: Ink[] = ['teal', 'orange', 'pink', 'blue', 'yellow', 'purple', 'green', 'red', 'black'];

export function inkHex(ink: Ink): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--ink-${ink}`).trim() || '#000';
}

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Per-slide registration: every ink sits 1 to 3 px off, differently on every slide. */
export function registration(seed: number): string {
  const r = rng(seed * 7919);
  const off = () => (1 + r() * 2) * (r() < 0.5 ? -1 : 1);
  return INK_NAMES.map((ink) => `--rx-${ink}:${off().toFixed(1)}px;--ry-${ink}:${off().toFixed(1)}px;`).join('');
}

/** SVG filters for edge roughness. Injected once. */
export function injectDefs() {
  if (document.getElementById('print-defs')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
  <svg id="print-defs" width="0" height="0" style="position:absolute" aria-hidden="true">
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="rough-lg" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="8" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </svg>`;
  document.body.prepend(wrap.firstElementChild!);
}

export interface HalftoneOpts {
  w: number; h: number; ink: Ink;
  /** Paint density with alpha: opaque = full ink, transparent = no ink. */
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void;
  cell?: number; angle?: number; res?: number; seed?: number; anim?: string; cls?: string;
  /** Dot gain: >1 makes dots fatter. */
  gain?: number;
}

/** Renders a density map through a rotated halftone dot screen in one ink. Returns a multiplied ink layer. */
export function halftone(o: HalftoneOpts): HTMLCanvasElement {
  const { w, h: hh } = o;
  const cell = o.cell ?? 6, ang = ((o.angle ?? 22) * Math.PI) / 180, res = o.res ?? 2, gain = o.gain ?? 1;
  const map = document.createElement('canvas');
  map.width = w; map.height = hh;
  const g = map.getContext('2d', { willReadFrequently: true })!;
  o.draw(g, w, hh);
  const px = g.getImageData(0, 0, w, hh).data;
  const dens = (x: number, y: number) => {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || yi < 0 || xi >= w || yi >= hh) return 0;
    return px[(yi * w + xi) * 4 + 3] / 255;
  };

  const out = document.createElement('canvas');
  out.width = Math.round(w * res); out.height = Math.round(hh * res);
  const c = out.getContext('2d')!;
  c.scale(res, res);
  c.fillStyle = inkHex(o.ink);
  const r = rng(o.seed ?? 1);
  const cx = w / 2, cy = hh / 2, R = Math.hypot(w, hh) / 2 + cell;
  const cos = Math.cos(ang), sin = Math.sin(ang);
  for (let u = -R; u <= R; u += cell) {
    for (let v = -R; v <= R; v += cell) {
      const x = cx + u * cos - v * sin, y = cy + u * sin + v * cos;
      if (x < -cell || y < -cell || x > w + cell || y > hh + cell) continue;
      const d = dens(x, y);
      if (d < 0.03) continue;
      const rad = cell * 0.5 * Math.sqrt(d) * 1.18 * gain * (0.9 + r() * 0.2);
      c.beginPath();
      c.arc(x + (r() - 0.5) * 0.4, y + (r() - 0.5) * 0.4, rad, 0, Math.PI * 2);
      c.fill();
    }
  }
  out.style.width = `${w}px`; out.style.height = `${hh}px`;
  out.className = `ink c-${o.ink} ${o.cls ?? ''}`.trim();
  if (o.anim) out.dataset.anim = o.anim;
  return out;
}

/** Paper texture + speckle overlay, added once per stage. */
export const paperLayers = () => [h('div', { cls: 'paper-texture', 'aria-hidden': 'true' }), h('div', { cls: 'paper-speckle', 'aria-hidden': 'true' })];
