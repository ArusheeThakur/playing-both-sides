// 01 Playing Both Sides. Black.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { disc, htDisc, star } from '../engine/art';
import { caption, poster } from './common';

export const s01: SlideDef = {
  id: '01', title: 'Playing Both Sides', duration: 5, bg: 'black',
  build(ctx) {
    const d = ctx.data;
    const [w1, w2, ...rest] = d.title.split(/\s+/).length >= 3 ? d.title.split(/\s+/) : ['Playing', 'Both', 'Sides'];
    return poster(ctx, {
      top: [
        disc(120, 'lime', { left: 'calc(50% - 110px)', top: 6 }, 'sun-lime'),
        htDisc(120, 'pink', { left: 'calc(50% - 20px)', top: 6 }, { cell: 6, inner: 1, outer: .35, anim: 'sun-pink' }),
        star(22, 'pink', { left: 30, top: 18 }, 12), star(16, 'lime', { right: 36, top: 34 }, -10),
      ],
      bottom: [
        disc(260, 'pink', { left: -60, top: 30 }, 'disc-pink'),
        disc(260, 'lime', { right: -70, top: 50 }, 'disc-lime'),
        htDisc(150, 'lime', { left: 'calc(50% - 75px)', top: 14 }, { cell: 7, angle: 45, inner: .9, outer: .4, anim: 'disc-ht' }),
      ],
      content: [
        h('h1', { cls: 'title', anim: 'title' },
          h('span', { cls: 't-playing', anim: 'title-playing' }, w1),
          h('span', { cls: 't-both', anim: 'title-both' }, w2),
          h('span', { cls: 't-sides', anim: 'title-sides' }, rest.join(' '))),
        caption('Two AIs. One questionable human.'),
      ],
      footer: h('div', { cls: 'foot' },
        // Small swipe hint in the bottom band; hidden after the first interaction and in record mode.
        h('p', { cls: 'swipe-hint label ui-only m-last', anim: 'swipe-hint' }, h('span', { cls: 'pulse' }, h('span', { 'aria-hidden': 'true' }, '← '), 'Swipe left')),
        h('p', { cls: 'footer m-last', anim: 'disclosure' }, d.disclosure)),
    });
  },
};
