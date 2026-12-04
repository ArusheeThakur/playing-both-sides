// 11 The Annual Performance Review. Lime. Archetype art in the bottom band.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { archetype } from '../data/archetypes';
import { htDisc, star } from '../engine/art';
import { headline, poster, sideLabel, type Side } from './common';

const BASE = import.meta.env.BASE_URL;
export const artUrl = (id: string | null) => `${BASE}art/archetypes/${id ?? '_placeholder'}.svg`;

/** Illustration as an ink mask, falling back to the placeholder if the file is missing. */
export function inkArt(id: string | null, ink: string, style: string, anim: string): HTMLElement {
  const el = h('i', { cls: `ink-art ink c-${ink}`, anim, style });
  el.style.setProperty('--art', `url("${artUrl(null)}")`);
  const img = new Image();
  img.onload = () => el.style.setProperty('--art', `url("${img.src}")`);
  img.src = artUrl(id);
  return el;
}

export const s11: SlideDef = {
  id: '11', title: 'The Annual Performance Review', duration: 5, bg: 'lime',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const verdict = (id: Side, p: typeof g) => h('div', { cls: 'role', anim: `archetype-${id}` },
      sideLabel(id, `${p.label} says you’re`), h('p', { cls: 'role-title' }, archetype(p.archetype)?.title ?? 'Unclassified'));
    return poster(ctx, {
      top: [star(30, 'pink', { left: 40, top: 10 }, 10), star(20, 'black', { left: 90, top: 40 }, -12), star(26, 'pink', { right: 50, top: 24 }, 30), star(14, 'black', { right: 110, top: 8 })],
      bottom: [
        htDisc(130, 'pink', { left: 36, top: 10 }, { cell: 6, anim: 'accent-chatgpt' }),
        inkArt(g.archetype, 'black', 'left:46px;top:14px;width:120px;height:120px', 'art-chatgpt'),
        htDisc(130, 'black', { right: 36, top: 10 }, { cell: 6, inner: .5, outer: .2, anim: 'accent-claude' }),
        inkArt(c.archetype, 'pink', 'right:46px;top:14px;width:120px;height:120px', 'art-claude'),
      ],
      content: [
        headline(['The annual', 'performance review']),
        verdict('chatgpt', g),
        verdict('claude', c),
      ],
    });
  },
};
