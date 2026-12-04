// 07 Final_Final_v27. Lime.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { caption, duo, poster, stamped, stat, bands } from './common';

export const s07: SlideDef = {
  id: '07', title: 'Final_Final_v27', duration: 5, bg: 'lime',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const w = ctx.round?.winner;
    const art = bands(ctx, { seed: 7, kinds: ['stripes', 'dots', 'disc'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        h('h2', { cls: 'headline', anim: 'headline', style: 'font-family:var(--font-grotesk);font-weight:400;font-size:54px;letter-spacing:0' }, 'final_final_v27'),
        duo(stamped(w, 'chatgpt', stat('chatgpt', g, g.feedback.revision_rate_percent, '', { digits: 2, suffix: '%' })), stamped(w, 'claude', stat('claude', c, c.feedback.revision_rate_percent, '', { digits: 2, suffix: '%' })), 'row', 58),
        h('p', { cls: 'label', anim: 'revision-label' }, 'Revision rate'),
        caption('You and the word “final” have a complicated relationship.'),
      ],
    });
  },
};
