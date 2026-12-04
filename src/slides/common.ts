import type { SlideCtx, SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import type { Ink } from '../engine/print';

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Poster metadata strip in Plex Mono: number, title, inks, edition, plus extras. */
export function metaStrip(ctx: SlideCtx, def: SlideDef, opts: { style: string; vertical?: boolean; extra?: string[]; cls?: string }) {
  const items = [
    `No. ${pad2(ctx.num)} / ${pad2(ctx.total)}`,
    def.title,
    `${def.inks.length} inks: ${def.inks.join(' + ')}`,
    ...(opts.extra ?? []),
  ];
  return h('div', { cls: `meta-strip mono ${opts.vertical ? 'is-vertical' : ''} ${opts.cls ?? ''}`.trim(), style: opts.style, anim: 'meta' },
    ...items.map((t, i) => h('span', { anim: `meta-${i + 1}` }, t)));
}

/** A colored square tag for a platform, keeping the teal/orange through-line on any slide. */
export const sideInk = (id: 'chatgpt' | 'claude'): Ink => (id === 'chatgpt' ? 'teal' : 'orange');
export const tag = (id: 'chatgpt' | 'claude', anim: string) => h('i', { cls: `side-tag ink fill c-${sideInk(id)}`, anim });

export function formatDate(d: string | null): string {
  if (!d) return 'Date unknown';
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(d);
  if (!m) return d;
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m[2]) - 1] ?? '';
  return [m[3] ? String(Number(m[3])) : '', mon, m[1]].filter(Boolean).join(' ');
}

export const slideEl = (ctx: SlideCtx, ...children: (Node | null | false)[]) =>
  h('section', { 'aria-label': `Slide ${ctx.num}` }, ...children);
