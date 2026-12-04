// Riso pigment fields for the top and bottom bands. Everything is generated from a seed: overprinted flat shapes
// (discs, blobs, stripes, halftone dot screens, rings) in the Electric Pop inks. Shapes multiply with each other inside
// the isolated band (lime x pink = red-orange) and carry ink grain plus per-ink misregistration from print.css.
// Each shape is its own layer: an outer div (placement, entrance, winner scale) holding an SVG (idle drift), so motion
// is transform-only. Nothing is clipped by a straight line inside the slide: big shapes bleed off the outer screen edge
// and end on their own outline at the inner edge; a halftone dissolve (dots shrinking to nothing) fades one band out.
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
  /** Which band gets the halftone dissolve (default: alternates by seed). */
  dissolve?: 'top' | 'bottom' | 'none';
}
export interface FieldOpts extends Recipe {
  bg: Bg; H: number; band: 'top' | 'bottom';
  /** Screen beyond the stage's outer edge for this band (layout px): big shapes are centred on the physical screen edge. */
  bleed?: number;
  /** Round winner: its ink gets more and larger shapes. */
  winner?: Side | 'tie' | 'complicated' | null;
  id: string;
}

const SIDE_INK: Record<Side, Ink> = { chatgpt: 'lime', claude: 'pink' };
const ALL: Kind[] = ['disc', 'blob', 'stripes', 'dots', 'ring'];
const W = 390;
/** Clearance between any shape's inner edge and the safe zone (covers drift, rotation and misregistration). */
export const GAP = 14;

/** Band heights in layout px, matching base.css: each band is 20% of the stage, from the screen edge inward. */
export const bandHeight = (H: number, _band?: 'top' | 'bottom') => 0.2 * H;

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

/**
 * SVG markup for one shape of radius r, drawn in currentColor, in a (2r x 2r) box. Halftone screens put their dots in
 * an oversized `g.ht` inside the clip, so the dot phase can drift (shimmer) without exposing an edge.
 */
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
    const pad = cell * 2;
    body = `<pattern id="${uid}p" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><circle cx="${cell / 2}" cy="${cell / 2}" r="${dot}" fill="currentColor"/></pattern>`
      + `<clipPath id="${uid}c">${outline}</clipPath><g clip-path="url(#${uid}c)"><g class="ht" data-cell="${cell}"><rect x="${-pad}" y="${-pad}" width="${S + 2 * pad}" height="${S + 2 * pad}" fill="url(#${uid}p)"/></g></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true">${body}</svg>`;
}

/**
 * Halftone dissolve: a full-width dot screen that starts at (and beyond) the screen edge and fades toward the safe zone
 * by shrinking its dots to nothing. One pattern row per dot size keeps it to a few dozen nodes.
 */
function dissolveSvg(band: 'top' | 'bottom', T: number, uid: string, rand: () => number, screenBleed = 0) {
  const cell = 9, bleed = 60 + screenBleed, reach = T * (0.5 + rand() * 0.15), w = W + 2 * cell * 3, h = bleed + reach;
  const rows = Math.ceil(h / cell), maxR = cell * 0.44;
  let defs = '', rects = '';
  for (let j = 0; j < rows; j++) {
    const fromEdge = j * cell; // distance from the outer end of the strip
    const t = Math.min(1, fromEdge / h), rr = maxR * Math.pow(1 - t, 1.35);
    if (rr < 0.35) break;
    const y = band === 'top' ? fromEdge : h - fromEdge - cell;
    defs += `<pattern id="${uid}r${j}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse" x="${j % 2 ? cell / 2 : 0}" y="${y.toFixed(1)}"><circle cx="${cell / 2}" cy="${cell / 2}" r="${rr.toFixed(2)}" fill="currentColor"/></pattern>`;
    rects += `<rect x="0" y="${y.toFixed(1)}" width="${w}" height="${cell}" fill="url(#${uid}r${j})"/>`;
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h.toFixed(0)}" viewBox="0 0 ${w} ${h.toFixed(0)}" aria-hidden="true"><defs>${defs}</defs>${rects}</svg>`, w, h, bleed, cell };
}

/**
 * One band's pigment field. Lime and pink are the main inks (never printed on their own background); black or cream
 * are small accents. The winner's ink is weighted up and sized up; if the winner's ink is the background color,
 * its shapes are printed as black halftone screens so the emphasis stays visible.
 *
 * Geometry is worked out in "u", the distance from the stage's outer edge: u = 0 there, u = T at the safe zone, and
 * u = -bleed at the physical screen edge (safe-area strips). Big shapes are centred near the physical screen edge so
 * they clearly run off it; every shape ends at least GAP short of T.
 */
export function pigmentField(o: FieldOpts): HTMLElement[] {
  const rand = rng(o.seed * 101 + (o.band === 'top' ? 7 : 13));
  const T = bandHeight(o.H), inner = T - GAP;
  const n = o.band === 'top' ? o.top ?? 4 : o.bottom ?? 6;
  const kinds = o.kinds?.length ? o.kinds : ALL;
  const main = (['lime', 'pink'] as Ink[]).filter((i) => i !== o.bg);
  const accents: Ink[] = o.bg === 'black' ? ['cream'] : o.bg === 'cream' ? ['black'] : ['black', 'cream'];
  const win = o.winner === 'chatgpt' || o.winner === 'claude' ? SIDE_INK[o.winner] : null;
  const lose = win ? (win === 'lime' ? 'pink' : 'lime') : null;
  const toY = (u: number, r: number) => (o.band === 'top' ? u - r : T - u - r); // top of a shape's box, band coords

  // Weighted ink choice: winner x1.8, the other side x0.65, accents small.
  const weights = new Map<string, number>();
  for (const i of ['lime', 'pink'] as Ink[]) weights.set(i, win ? (i === win ? 1.8 : 0.65) : 1);
  for (const a of accents) weights.set(a, 0.35);
  const pickInk = (): { ink: Ink; screen: boolean } => {
    const pool = [...weights].filter(([i]) => main.includes(i as Ink) || accents.includes(i as Ink) || i === win);
    const total = pool.reduce((s, [, w]) => s + w, 0);
    let t = rand() * total;
    for (const [i, w] of pool) { if ((t -= w) <= 0) return { ink: i as Ink, screen: i === o.bg }; }
    return { ink: main[0] ?? 'black', screen: false };
  };

  /** Horizontal placement: fully inside (with room to grow), or clearly continuing off-screen (a third or more). */
  const placeX = (want: number, r: number, mayBleed: boolean) => {
    const m = 8 + r * 0.08, lo = r + m, hi = W - r - m;
    if (lo <= hi && want >= lo && want <= hi) return want;
    if (!mayBleed) return Math.min(Math.max(want, lo), Math.max(lo, hi));
    // Off the nearer edge: the centre sits between 0.1r beyond the edge and 0.3r inside it.
    const left = want < W / 2;
    const off = r * (-0.1 + rand() * 0.4);
    if (lo <= hi && Math.abs(want - (left ? lo : hi)) < r * 0.25) return left ? lo : hi; // close to fitting: fit
    return left ? off : W - off;
  };

  const out: HTMLElement[] = [];
  const size = o.size ?? 1;
  const nAccent = n >= 5 ? 2 : n >= 3 ? 1 : 0, nBig = n - nAccent;

  // Halftone dissolve on one band per slide.
  const dis = o.dissolve ?? (o.seed % 2 ? 'top' : 'bottom');
  if (dis === o.band) {
    const ink: Ink = win && win !== o.bg ? win : main[o.seed % main.length] ?? 'black';
    const d = dissolveSvg(o.band, T, `${o.id}-${o.band[0]}d`, rand, o.bleed ?? 0);
    const top = o.band === 'top' ? -d.bleed : T - d.h + d.bleed;
    out.push(h('div', {
      cls: `pg pg--dissolve ink c-${ink}`, anim: `pg-${o.band}-d`,
      style: `left:${-d.cell * 3}px;top:${top.toFixed(1)}px;width:${d.w}px;height:${d.h.toFixed(0)}px`,
      html: d.svg,
    }));
  }

  let prev: { cx: number; r: number } | null = null;
  for (let k = 0; k < n; k++) {
    const big = k < nBig;
    // The first two shapes on black and cream form a lime x pink overprint pair, so every band shows the "both" color.
    let { ink, screen } = k < 2 && main.length === 2 ? { ink: main[k], screen: false } : pickInk();
    let kind = kinds[Math.floor(rand() * kinds.length)];
    if (screen) { kind = 'dots'; ink = 'black'; } // winner's ink equals the background: print it as a black screen
    else if (accents.includes(ink) && kind === 'disc') kind = rand() < 0.5 ? 'ring' : 'dots';
    const isWin = !!win && (ink === win || (screen && o.bg === win));
    const isLose = !!lose && ink === lose;

    let r: number, u: number, cx: number;
    if (big) {
      // Bleeds off the outer edge: centre between 0.2r beyond the edge and 0.15r inside it.
      const a = -0.2 + rand() * 0.35, B = o.bleed ?? 0;
      const rMax = (inner + B) / (1 + a);
      const f = isWin ? 0.86 + rand() * 0.14 : (0.62 + rand() * 0.28) * (isLose ? 0.88 : 1);
      r = Math.max(30, rMax * f * Math.min(1, size + (1 - size) * 0.4));
      if (accents.includes(ink) && !screen) r *= 0.72;
      u = a * r - B;
      const slot = (k + 0.5) / nBig;
      const want = k === 1 && prev && main.length === 2 ? prev.cx + (prev.r + r) * 0.55 * (prev.cx > W / 2 ? -1 : 1) : W * (slot + (rand() - 0.5) * 0.16);
      cx = placeX(want, r, true);
    } else {
      // Small accent, floating fully inside the band with its whole outline visible.
      r = Math.max(16, T * (0.12 + rand() * 0.12) * size);
      u = r + 6 + rand() * Math.max(0, inner - 2 * r - 6);
      cx = placeX(W * (0.25 + rand() * 0.5), r, false);
    }
    prev = { cx, r };
    const uid = `${o.id}-${o.band[0]}${k}`;
    out.push(h('div', {
      cls: `pg ink ink--grain c-${ink}`, anim: `pg-${o.band}-${k}`,
      ...(isWin ? { 'data-side': 'win' } : isLose ? { 'data-side': 'lose' } : {}),
      style: `left:${(cx - r).toFixed(1)}px;top:${toY(u, r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px`,
      html: shapeSvg(kind, r, rand, uid),
    }));
  }
  return out;
}
