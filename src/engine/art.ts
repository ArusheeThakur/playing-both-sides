// Artwork primitives for the top and bottom bands. Everything here is decorative (aria-hidden by its band).
import { h, svg } from './dom';
import { halftone, type Ink } from './print';

type Pos = { left?: number | string; right?: number | string; top?: number | string; bottom?: number | string };
const px = (v: number | string | undefined) => (v === undefined ? '' : typeof v === 'number' ? `${v}px` : v);
const place = (p: Pos) => ['left', 'right', 'top', 'bottom'].map((k) => (p[k as keyof Pos] !== undefined ? `${k}:${px(p[k as keyof Pos])};` : '')).join('');

/** Solid ink disc (patchy, rough edge). */
export const disc = (d: number, ink: Ink, p: Pos, anim?: string, extra = '') =>
  h('i', { cls: `ink ink--patchy fill c-${ink} rough-lg`, anim, style: `${place(p)}width:${d}px;height:${d}px;border-radius:50%;${extra}` });

/** Solid ink rectangle. */
export const rect = (w: number, hh: number, ink: Ink, p: Pos, anim?: string, extra = '') =>
  h('i', { cls: `ink ink--patchy fill c-${ink} rough`, anim, style: `${place(p)}width:${w}px;height:${hh}px;${extra}` });

/** Halftone disc with a radial ramp (dense center). */
export function htDisc(d: number, ink: Ink, p: Pos, o: { cell?: number; angle?: number; inner?: number; outer?: number; seed?: number; anim?: string } = {}) {
  const c = halftone({ w: d, h: d, ink, cell: o.cell ?? 6, angle: o.angle ?? 20, seed: o.seed ?? 1, anim: o.anim, draw: (x) => {
    const gr = x.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2);
    gr.addColorStop(0, `rgba(0,0,0,${o.inner ?? 1})`); gr.addColorStop(1, `rgba(0,0,0,${o.outer ?? 0.3})`);
    x.fillStyle = gr; x.beginPath(); x.arc(d / 2, d / 2, d / 2, 0, Math.PI * 2); x.fill();
  } });
  c.setAttribute('style', `${c.getAttribute('style') ?? ''};${place(p)}`);
  return c;
}

/** Halftone from any density drawing. */
export function ht(w: number, hh: number, ink: Ink, p: Pos, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void, o: { cell?: number; angle?: number; seed?: number; anim?: string } = {}) {
  const c = halftone({ w, h: hh, ink, cell: o.cell ?? 6, angle: o.angle ?? 20, seed: o.seed ?? 1, anim: o.anim, draw });
  c.setAttribute('style', `${c.getAttribute('style') ?? ''};${place(p)}`);
  return c;
}

/** A five-point star. */
export function star(size: number, ink: Ink, p: Pos, rot = 0, anim?: string) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 0.42 : 1, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    return `${(50 + Math.cos(a) * 50 * r).toFixed(1)},${(50 + Math.sin(a) * 50 * r).toFixed(1)}`;
  }).join(' ');
  const s = svg('svg', { viewBox: '0 0 100 100', width: size, height: size, cls: `ink c-${ink} rough`, anim, style: `${place(p)}rotate:${rot}deg` },
    svg('polygon', { points: pts, fill: 'currentColor' }));
  return s;
}

/** A thick wavy ribbon across the band. */
export function wave(w: number, hh: number, ink: Ink, p: Pos, o: { amp?: number; waves?: number; stroke?: number; phase?: number; anim?: string } = {}) {
  const amp = o.amp ?? hh / 3, n = o.waves ?? 2, ph = o.phase ?? 0;
  let d = '';
  for (let x = 0; x <= w; x += 4) d += `${x ? 'L' : 'M'}${x},${(hh / 2 + Math.sin((x / w) * Math.PI * 2 * n + ph) * amp).toFixed(1)}`;
  return svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, cls: `ink c-${ink} rough-lg`, anim: o.anim, style: place(p) },
    svg('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': o.stroke ?? 18, 'stroke-linecap': 'round' }));
}

/** Ring (outline circle). */
export const ring = (d: number, ink: Ink, p: Pos, stroke = 4, anim?: string) =>
  h('i', { cls: `ink c-${ink} rough`, anim, style: `${place(p)}width:${d}px;height:${d}px;border-radius:50%;box-shadow:inset 0 0 0 ${stroke}px currentColor` });
