// 09 The AI Rebound. Pink.
import type { SlideDef } from '../engine/reel';
import { h, num } from '../engine/dom';
import { caption, headline, poster, bands } from './common';

export const s09: SlideDef = {
  id: '09', title: 'The AI Rebound', duration: 5, bg: 'pink',
  build(ctx) {
    const { shared: s, platforms: { chatgpt: g, claude: c } } = ctx.data;
    const approx = g.approximate || c.approximate;
    const art = bands(ctx, { seed: 9, kinds: ['disc', 'dots'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['The AI rebound']),
        h('div', { cls: 'stat', anim: 'second-opinions' }, num(s.second_opinions, approx, { anim: 'num-second', cls: 'hero-num' }), h('p', { cls: 'label' }, 'Second opinions')),
        caption('The first opinion wasn’t enough.'),
      ],
    });
  },
};
