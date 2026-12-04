// 08 The Cheating Receipts. Black.
import type { SlideDef } from '../engine/reel';
import { h, num } from '../engine/dom';
import { caption, headline, poster, bands } from './common';

export const s08: SlideDef = {
  id: '08', title: 'The Cheating Receipts', duration: 5, bg: 'black',
  build(ctx) {
    const { shared: s, platforms: { chatgpt: g, claude: c } } = ctx.data;
    const approx = g.approximate || c.approximate;
    const fastest = s.fastest_switch_seconds;
    const art = bands(ctx, { seed: 8, kinds: ['stripes', 'ring', 'dots'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['The cheating receipts']),
        h('div', { cls: 'stat', anim: 'switches' }, num(s.same_hour_switches, approx, { anim: 'num-switches', cls: 'hero-num' }), h('p', { cls: 'label' }, 'Same-hour switches')),
        caption(fastest === null ? 'Receipt pending.' : `Fastest betrayal: ${Math.round(fastest)} seconds.`),
      ],
    });
  },
};
