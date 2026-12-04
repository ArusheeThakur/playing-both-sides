// 01 Playing Both Sides. Black.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { caption, poster, bands } from './common';

export const s01: SlideDef = {
  id: '01', title: 'Playing Both Sides', duration: 5, bg: 'black',
  build(ctx) {
    const d = ctx.data;
    const [w1, w2, ...rest] = d.title.split(/\s+/).length >= 3 ? d.title.split(/\s+/) : ['Playing', 'Both', 'Sides'];
    const art = bands(ctx, { seed: 1, kinds: ['disc', 'dots', 'blob'], top: 4, bottom: 6 });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        h('h1', { cls: 'title', anim: 'title' },
          h('span', { cls: 't-playing', anim: 'title-playing' }, w1),
          h('span', { cls: 't-both', anim: 'title-both' }, w2),
          h('span', { cls: 't-sides', anim: 'title-sides' }, rest.join(' '))),
        caption('Two AIs. One questionable human.'),
        // Swipe hint on a solid pill at the foot of the clear safe zone (absolutely placed, so the title stays centred);
        // hidden after the first interaction and in record mode.
        h('p', { cls: 'swipe-hint label ui-only m-last', anim: 'swipe-hint' }, h('span', { cls: 'pulse' }, h('span', { 'aria-hidden': 'true' }, '← '), 'Swipe left')),
      ],
    });
  },
};
