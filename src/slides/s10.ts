// 10 The AI Rebound. Pink.
import type { SlideDef } from '../engine/reel';
import { h, num } from '../engine/dom';
import { disc, htDisc } from '../engine/art';
import { caption, headline, poster } from './common';

export const s10: SlideDef = {
  id: '10', title: 'The AI Rebound', duration: 6, bg: 'pink',
  build(ctx) {
    const { shared: s, platforms: { chatgpt: g, claude: c } } = ctx.data;
    const approx = g.approximate || c.approximate;
    const topics = s.overlap_topics;
    return poster(ctx, {
      top: [disc(70, 'lime', { left: 30, top: 6 }, 'venn-a'), disc(70, 'black', { left: 72, top: 6 }, 'venn-b'),
        disc(46, 'cream', { right: 40, top: 20 }), htDisc(60, 'lime', { right: 70, top: 4 }, { cell: 5 })],
      bottom: [
        disc(250, 'lime', { left: -10, top: 26 }, 'venn-lime'),
        htDisc(250, 'black', { left: 130, top: 26 }, { cell: 8, inner: .9, outer: .5, anim: 'venn-black' }),
      ],
      content: [
        headline(['The AI rebound']),
        h('div', { cls: 'stat', anim: 'second-opinions' }, num(s.second_opinions, approx, { anim: 'num-second', cls: 'hero-num' }), h('p', { cls: 'label' }, 'Second opinions')),
        topics.length ? h('div', { cls: 'role', anim: 'topics' }, h('p', { cls: 'label' }, `Taken to ${g.label} and ${c.label}`), h('p', { cls: 'caption', style: 'font-weight:800' }, topics.join(' · '))) : null,
        caption('The first opinion wasn’t enough.'),
      ],
    });
  },
};
