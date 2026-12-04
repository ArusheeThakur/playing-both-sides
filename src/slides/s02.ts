// 02 Certified Yapper. Cream.
import type { SlideDef } from '../engine/reel';
import { caption, duo, headline, poster, stamped, stat, bands } from './common';

export const s02: SlideDef = {
  id: '02', title: 'Certified Yapper', duration: 5, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const w = ctx.round?.winner;
    const art = bands(ctx, { seed: 2, kinds: ['stripes', 'disc', 'dots'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['Certified Yapper']),
        duo(stamped(w, 'chatgpt', stat('chatgpt', g, g.totals.prompts, 'prompts')), stamped(w, 'claude', stat('claude', c, c.totals.prompts, 'prompts')), 'stack', 84),
        caption('Somewhere, a GPU remembers your name.'),
      ],
    });
  },
};
