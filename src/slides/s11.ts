// 11 The Annual Performance Review. Lime. Archetype marks (generated) in the bottom band.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { archetype } from '../data/archetypes';
import { headline, poster, sideLabel, type Side, bands } from './common';
import type { SlideCtx } from '../engine/reel';
import { bandHeight } from '../engine/pigment';
import { markSvg } from '../engine/marks';
import { inkHex } from '../engine/print';

/** An archetype mark for the bottom band, under its side: the AI's ink, key outline in black (cream on black). */
function markEl(ctx: SlideCtx, id: Side, archetypeId: string | null, left: boolean): HTMLElement {
  const bh = bandHeight(ctx.H, 'bottom'), size = Math.round(Math.min(124, bh * 0.82));
  const ink = id === 'chatgpt' ? 'lime' : 'pink';
  const key = inkHex(ctx.bg === 'black' ? 'cream' : 'black');
  return h('div', {
    cls: `mark mark--${id}`, anim: `mark-${id}`,
    style: `${left ? 'left' : 'right'}:54px;top:${Math.round((bh - size) / 2 + 4)}px;width:${size}px;height:${size}px`,
    html: markSvg(archetypeId, inkHex(ink), key, size, ink === ctx.bg),
  });
}

export const s11: SlideDef = {
  id: '11', title: 'The Annual Performance Review', duration: 5, bg: 'lime',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const verdict = (id: Side, p: typeof g) => h('div', { cls: 'role', anim: `archetype-${id}` },
      sideLabel(id, `${p.label} says you’re`), h('p', { cls: 'role-title' }, archetype(p.archetype)?.title ?? 'Unclassified'));
    const art = bands(ctx, { seed: 11, kinds: ['disc', 'ring', 'dots'], bottom: 3, size: 0.75 });
    return poster(ctx, {
      top: art.top,
      bottom: [...art.bottom, markEl(ctx, 'chatgpt', g.archetype, true), markEl(ctx, 'claude', c.archetype, false)],
      content: [
        headline(['The annual', 'performance review']),
        verdict('chatgpt', g),
        verdict('claude', c),
      ],
    });
  },
};
