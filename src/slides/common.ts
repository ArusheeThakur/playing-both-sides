// Shared poster layout: top art band, centered safe zone, bottom art band, optional footer.
import type { SlideCtx } from '../engine/reel';
import { h } from '../engine/dom';
import type { Ink } from '../engine/print';
import { pigmentField, type Recipe } from '../engine/pigment';

export type Side = 'chatgpt' | 'claude';

export function poster(ctx: SlideCtx, o: { top: Node[]; bottom: Node[]; content: (Node | null | false)[]; footer?: Node; bottomStyle?: string; css?: string }) {
  return h('section', { 'aria-label': `Slide ${ctx.num} of ${ctx.total}`, style: o.css },
    h('div', { cls: 'band band--top art', anim: 'band-top', 'aria-hidden': 'true' }, ...o.top),
    h('div', { cls: 'safe', anim: 'safe' }, ...o.content),
    h('div', { cls: 'band band--bottom art', anim: 'band-bottom', 'aria-hidden': 'true', style: o.bottomStyle }, ...o.bottom),
    o.footer ?? null,
  );
}

/** Headline given as explicit lines (layer-ready for stage 2). */
export const headline = (lines: string[], anim = 'headline') =>
  h('h2', { cls: 'headline', anim }, ...lines.map((l, i) => h('span', { cls: 'line', anim: `${anim}-l${i + 1}` }, l)));

export const caption = (text: string, anim = 'caption') => h('p', { cls: 'caption', anim }, text);

/** A 12px label naming an AI, with its color chip. */
export const sideLabel = (id: Side, text: string, anim?: string) =>
  h('p', { cls: `label`, anim }, h('i', { cls: `chip chip--${id}`, 'aria-hidden': 'true' }), text);

export const sideInk = (id: Side): Ink => (id === 'chatgpt' ? 'lime' : 'pink');

export function formatDate(d: string | null): string {
  if (!d) return '';
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(d);
  if (!m) return d;
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m[2]) - 1] ?? '';
  return [m[3] ? String(Number(m[3])) : '', mon, m[1]].filter(Boolean).join(' ');
}

import { num } from '../engine/dom';
import type { Platform } from '../data/types';

/** One side of a head-to-head stat: big number in the side color (where the rules allow), name + label beneath. */
export function stat(id: Side, p: Platform, value: number | null, label: string, o: { digits?: number; suffix?: string; size?: number; sep?: string } = {}) {
  return h('div', { cls: `stat stat--${id}`, anim: `stat-${id}` },
    num(value, p.approximate, { digits: o.digits, suffix: o.suffix, anim: `num-${id}`, cls: `stat-num side-${id} is-display` }),
    sideLabel(id, label ? `${p.label}${o.sep ?? ' · '}${label}` : p.label, `label-${id}`));
}

/** The "Point" stamp for a round winner, with its riso overprint layer. Decorative: the scoreboard announces the point. */
export const pointStamp = (id: Side, placeholder = false) =>
  h('span', { cls: `point-stamp point-stamp--${id}${placeholder ? ' is-placeholder' : ''}`, anim: placeholder ? null : `stamp-${id}`, 'aria-hidden': 'true' },
    h('span', { cls: 'ps-ink' }), h('span', { cls: 'ps-key' }, 'Point'));

/** Adds the stamp to a side block if that side won this slide's round (a tie stamps both), else an invisible placeholder so rows stay aligned. */
export function stamped(winner: Side | 'tie' | 'complicated' | null | undefined, id: Side, el: HTMLElement): HTMLElement {
  const won = winner === id || winner === 'tie';
  el.classList.add('has-stamp');
  el.append(pointStamp(id, !won));
  return el;
}

/** Two stats side by side, or stacked with "vs" between. */
export const duo = (a: HTMLElement, b: HTMLElement, layout: 'row' | 'stack', size: number) =>
  h('div', { cls: `duo duo--${layout}`, anim: 'duo', style: `--num:${size}px` }, a,
    layout === 'stack' ? h('span', { cls: 'duo-vs', 'aria-hidden': 'true' }, 'vs') : null, b);

/** Both bands' pigment fields for a slide. The round winner (or an explicit one) is weighted up in the art. */
export function bands(ctx: SlideCtx, recipe: Recipe, winner: Side | 'tie' | 'complicated' | null = ctx.round?.winner ?? null) {
  const o = { ...recipe, bg: ctx.bg, H: ctx.H, winner, id: `s${ctx.id}` };
  return { top: pigmentField({ ...o, band: 'top', bleed: ctx.bleed.t }), bottom: pigmentField({ ...o, band: 'bottom', bleed: ctx.bleed.b }) };
}
