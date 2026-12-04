// Riso pigment fields for the top and bottom bands. Everything is generated from a seed: overprinted flat shapes
// (discs, blobs, stripes, halftone dot screens, rings) in the Electric Pop inks. Shapes multiply with each other inside
// the isolated band (lime x pink = red-orange) and carry ink grain plus per-ink misregistration from print.css.
// Each shape is its own layer: an outer div (placement, entrance) holding an SVG (idle drift), so motion is transform-only.
import { h } from './dom';
import { rng } from './print';

export type Ink = 'lime' | 'pink' | 'black' | 'cream';
export type Bg = Ink;
export type Kind = 'disc' | 'blob' | 'stripes' | 'dots' | 'ring';
type Side = 'chatgpt' | 'claude';

export interface Recipe {
  seed: number;
  /** Shape vocabulary for this slide (defaults to all). */
  kinds?: Kind[];
  /** Shapes per band. */
  top?: number; bottom?: number;
  /** Overall size multiplier. */
  size?: number;
}
export interface FieldOpts extends Recipe {
  bg: Bg; H: number; band: 'top' | 'bottom';
  /** Round winner: its ink gets more and larger shapes. */
  winner?: Side | 'tie' | 'complicated' | null;
  id: string;
}

const SIDE_INK: Record<Side, Ink> = { chatgpt: 'lime', claude: 'pink' };
const ALL: Kind[] = ['disc', 'blob', 'stripes', 'dots', 'ring'];

/** Band heights in layout px, matching base.css: top band from 64px to 20%, bottom band 20%. */
export const bandHeight = (H: number, band: 'top' | 'bottom') => (band === 'top' ? 0.2 * H - 64 : 0.2 * H);

function blobPath(r: number, rand: () => number, cx: number, cy: number): string {
  const n = 7, pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.4, rr = r * (0.74 + rand() * 0.26);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  // Closed Catmull-Rom spline through the points, as cubic Beziers.
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

/** SVG markup for one shape of radius r, drawn in currentColor, in a (2r x 2r) box. */
export function shapeSvg(kind: Kind, r: number, rand: () => number, uid: string): string {
  const S = Math.ceil(r * 2), c = r;
  const outline = rand() < 0.5 ? `<circle cx="${c}" cy="${c}" r="${r}"/>` : `<path d="${blobPath(r, rand, c, c)}"/>`;
  let body = '';
  if (kind === 'disc') body = `<circle cx="${c}" cy="${c}" r="${r}" fill="currentColor"/>`;
  else if (kind === 'blob') body = `<path d="${blobPath(r, rand, c, c)}" fill="currentColor"/>`;
  else if (kind === 'ring') body = `<circle cx="${c}" cy="${c}" r="${(r * 0.86).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="${(r * 0.22).toFixed(1)}"/>`;
  else if (kind === 'stripes') {
    const w = Math.max(5, r * 0.16), ang = Math.round(rand() * 180);
    let lines = '';
    for (let x = -S; x < S * 2; x += w * 2) lines += `<rect x="${x.toFixed(1)}" y="${-S}" width="${w.toFixed(1)}" height="${S * 3}"/>`;
    body = `<clipPath id="${uid}c">${outline}</clipPath><g clip-path="url(#${uid}c)" fill="currentColor"><g transform="rotate(${ang} ${c} ${c})">${lines}</g></g>`;
  } else {
    // Halftone screen: a rotated dot pattern clipped to a disc or blob.
    const cell = 6 + Math.round(rand() * 4), dot = (cell * (0.3 + rand() * 0.14)).toFixed(2), ang = Math.round(15 + rand() * 60);
    body = `<pattern id="${uid}p" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><circle cx="${cell / 2}" cy="${cell / 2}" r="${dot}" fill="currentColor"/></pattern>`
      + `<clipPath id="${uid}c">${outline}</clipPath><rect width="${S}" height="${S}" fill="url(#${uid}p)" clip-path="url(#${uid}c)"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true">${body}</svg>`;
}

/**
 * One band's pigment field. Lime and pink are the main inks (never printed on their own background); black or cream
 * are small accents. The winner's ink is weighted up and sized up; if the winner's ink is the background color,
 * its shapes are printed as black halftone screens so the emphasis stays visible.
 */
export function pigmentField(o: FieldOpts): HTMLElement[] {
  const rand = rng(o.seed * 101 + (o.band === 'top' ? 7 : 13));
  const W = 390, bh = bandHeight(o.H, o.band);
  const n = o.band === 'top' ? o.top ?? 4 : o.bottom ?? 6;
  const kinds = o.kinds?.length ? o.kinds : ALL;
  const main = (['lime', 'pink'] as Ink[]).filter((i) => i !== o.bg);
  const accents: Ink[] = o.bg === 'black' ? ['cream'] : o.bg === 'cream' ? ['black'] : ['black', 'cream'];
  const win = o.winner === 'chatgpt' || o.winner === 'claude' ? SIDE_INK[o.winner] : null;

  // Weighted ink choice: winner x1.8, the other side x0.65, accents small.
  const weights = new Map<string, number>();
  for (const i of ['lime', 'pink'] as Ink[]) weights.set(i, win ? (i === win ? 1.8 : 0.65) : 1);
  for (const a of accents) weights.set(a, 0.35);
  const pickInk = (): { ink: Ink; winner: boolean; screen: boolean } => {
    const pool = [...weights].filter(([i]) => main.includes(i as Ink) || accents.includes(i as Ink) || i === win);
    const total = pool.reduce((s, [, w]) => s + w, 0);
    let t = rand() * total;
    for (const [i, w] of pool) { if ((t -= w) <= 0) return { ink: i as Ink, winner: i === win, screen: i === o.bg }; }
    return { ink: main[0] ?? 'black', winner: false, screen: false };
  };

  const out: HTMLElement[] = [];
  const size = o.size ?? 1;
  let prevCx = 0;
  for (let k = 0; k < n; k++) {
    // The first two shapes on black and cream form a lime x pink overprint pair, so every band shows the "both" color.
    let { ink, winner, screen } = k < 2 && main.length === 2 ? { ink: main[k], winner: main[k] === win, screen: false } : pickInk();
    let kind = kinds[Math.floor(rand() * kinds.length)];
    if (screen) { kind = 'dots'; ink = 'black'; } // winner's ink equals the background: print it as a black screen
    else if (accents.includes(ink) && kind === 'disc') kind = rand() < 0.5 ? 'ring' : 'dots';
    const base = o.band === 'top' ? bh * (0.42 + rand() * 0.34) : bh * (0.36 + rand() * 0.4);
    const r = Math.max(18, base * size * (winner ? 1.22 : 1) * (accents.includes(ink) && !screen ? 0.7 : 1));
    // Spread across the width with jitter; the overprint pair sits close together.
    const slot = (k + 0.5) / n;
    const cx = k === 1 && main.length === 2 ? prevCx + r * 1.15 : W * (slot + (rand() - 0.5) * 0.22);
    prevCx = cx;
    const cy = o.band === 'top' ? bh * (0.25 + rand() * 0.6) : bh * (0.45 + rand() * 0.6);
    const uid = `${o.id}-${o.band[0]}${k}`;
    out.push(h('div', {
      cls: `pg ink ink--grain c-${ink}`, anim: `pg-${o.band}-${k}`,
      style: `left:${(cx - r).toFixed(1)}px;top:${(cy - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px`,
      html: shapeSvg(kind, r, rand, uid),
    }));
  }
  return out;
}
