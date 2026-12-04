// 12 The Annual Performance Review: two magazine-cover portraits. Teal + pink accent, orange + blue accent.
import type { SlideDef } from '../engine/reel';
import { h, lines } from '../engine/dom';
import { archetype } from '../data/archetypes';
import type { Ink } from '../engine/print';
import { metaStrip, slideEl } from './common';
import './s12.css';

const BASE = import.meta.env.BASE_URL;
export const artUrl = (id: string | null) => `${BASE}art/archetypes/${id ?? '_placeholder'}.svg`;

/** Sets the illustration mask, falling back to the placeholder if the file is missing. */
export function inkArt(id: string | null, cls: string, anim: string): HTMLElement {
  const el = h('div', { cls: `ink-art ink ${cls}`, anim });
  const set = (url: string) => { el.style.setProperty('-webkit-mask-image', `url("${url}")`); el.style.setProperty('mask-image', `url("${url}")`); };
  set(artUrl('_placeholder'));
  const img = new Image();
  img.onload = () => set(img.src);
  img.src = artUrl(id);
  return el;
}

export const s12: SlideDef = {
  id: '12', title: 'The Annual Performance Review', duration: 6, inks: ['teal', 'orange', 'pink', 'blue'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const cover = (p: typeof g, id: 'chatgpt' | 'claude', ink: Ink, accent: Ink) => {
      const a = archetype(p.archetype);
      const title = a?.title ?? 'The Unclassified';
      const achievements = a?.achievements ?? ['Mystery Hire'];
      return h('article', { cls: `s12-cover s12-cover--${id}`, anim: `cover-${id}` },
        h('header', { cls: `s12-mast ink ink--patchy fill c-${ink}`, anim: `mast-${id}` },
          h('span', { cls: 'grotesk s12-mast-name' }, p.label),
          h('span', { cls: 'mono s12-mast-issue' }, `Performance review · ${ctx.data.year ?? ''}`)),
        h('div', { cls: 's12-artwrap' },
          h('div', { cls: `s12-dot ink c-${accent} screen`, anim: `accent-${id}` }),
          inkArt(p.archetype, `s12-art c-${ink}`, `art-${id}`)),
        h('p', { cls: 'mono s12-kicker' }, 'Your archetype'),
        h('h3', { cls: `serif s12-title ink c-${ink}`, anim: `archetype-${id}` }, ...lines(title.replace(/^The /, 'The ').split(/\s+(?=\S{4,})/).reduce<string[]>((acc, w) => {
          const last = acc[acc.length - 1];
          if (last && (last + ' ' + w).length <= 12) acc[acc.length - 1] = `${last} ${w}`; else acc.push(w);
          return acc;
        }, []), `archetype-${id}`)),
        h('p', { cls: 'serif italic s12-tagline' }, a?.tagline ?? 'Defies categorization.'),
        h('p', { cls: 'mono s12-role', anim: `role-${id}` }, h('span', {}, 'Role'), p.role ?? 'Unassigned'),
        p.extra_roles.length ? h('p', { cls: 'mono s12-extra' }, `Also: ${p.extra_roles.join(', ')}`) : null,
        h('ul', { cls: 's12-stickers', anim: `stickers-${id}` }, ...achievements.map((t, i) =>
          h('li', { cls: `s12-sticker s12-sticker--${i + 1} ink fill c-${i === 1 ? ink : accent}`, anim: `sticker-${id}-${i + 1}` }, h('span', { cls: 'mono' }, t)))),
      );
    };
    return slideEl(ctx,
      h('h2', { cls: 's12-head serif', anim: 'headline' },
        h('span', { cls: 'line ink c-teal', anim: 'headline-l1' }, 'The Annual'),
        h('span', { cls: 'line ink c-orange', anim: 'headline-l2' }, 'Performance Review')),
      cover(g, 'chatgpt', 'teal', 'pink'), cover(c, 'claude', 'orange', 'blue'),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:14px', extra: ['Illustrations: placeholder'] }),
    );
  },
};
