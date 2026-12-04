// 07 Final_Final_v27. Lime.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { htDisc, rect } from '../engine/art';
import { caption, duo, poster, stamped, stat } from './common';

export const s07: SlideDef = {
  id: '07', title: 'Final_Final_v27', duration: 5, bg: 'lime',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const w = ctx.round?.winner;
    // Files piling up: a growing staircase of pages, pink over black outlines.
    const pages = Array.from({ length: 9 }, (_, i) => rect(40 + i * 3, 26 + i * 13, i % 2 ? 'pink' : 'black', { left: 6 + i * 42, bottom: -4 }, `page-${i + 1}`, `rotate:${(i % 3) - 1}deg`));
    const doc = (left: number, rot: number, ink: 'pink' | 'black') => rect(46, 58, ink, { left, top: 8 }, undefined, `rotate:${rot}deg;clip-path:polygon(0 0,72% 0,100% 22%,100% 100%,0 100%)`);
    return poster(ctx, {
      top: [doc(40, -8, 'pink'), doc(70, 4, 'black'), doc(282, 6, 'pink'), doc(310, -5, 'black'), htDisc(70, 'pink', { left: 'calc(50% - 35px)', top: 4 }, { cell: 5 })],
      bottom: pages,
      content: [
        h('h2', { cls: 'headline', anim: 'headline', style: 'font-family:var(--font-grotesk);font-weight:400;font-size:54px;letter-spacing:0' }, 'final_final_v27'),
        duo(stamped(w, 'chatgpt', stat('chatgpt', g, g.feedback.revision_rate_percent, '', { digits: 2, suffix: '%' })), stamped(w, 'claude', stat('claude', c, c.feedback.revision_rate_percent, '', { digits: 2, suffix: '%' })), 'row', 58),
        h('p', { cls: 'label', anim: 'revision-label' }, 'Revision rate'),
        caption('You and the word “final” have a complicated relationship.'),
      ],
    });
  },
};
