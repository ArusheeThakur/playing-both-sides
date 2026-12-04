// 06 Two Different Personalities. Cream.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { disc, htDisc, wave } from '../engine/art';
import { caption, headline, poster, sideLabel, stamped } from './common';

export const s06: SlideDef = {
  id: '06', title: 'Two Different Personalities', duration: 5, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const pg = g.feedback.politeness_rate_percent, pc = c.feedback.politeness_rate_percent;
    const more = pg === null || pc === null ? null : pg > pc ? g.label : pc > pg ? c.label : null;
    const politeness = more ? `${more} got more pleases.` : 'Equally polite to both. Suspicious.';
    return poster(ctx, {
      top: [
        disc(110, 'lime', { left: -20, top: 0 }, 'blob-lime'), disc(110, 'pink', { left: 50, top: 16 }, 'blob-pink'),
        htDisc(90, 'pink', { right: -10, top: 6 }, { cell: 6, anim: 'dot-pink' }),
      ],
      bottom: [
        wave(460, 140, 'lime', { left: -40, top: 10 }, { amp: 34, waves: 1.5, stroke: 34, anim: 'wave-lime' }),
        wave(460, 140, 'pink', { left: -30, top: 30 }, { amp: 34, waves: 1.5, stroke: 34, phase: Math.PI, anim: 'wave-pink' }),
      ],
      content: [
        headline(['Two different', 'personalities']),
        stamped(ctx.round?.winner, 'chatgpt', h('div', { cls: 'role', anim: 'nickname' }, sideLabel('chatgpt', `${g.label} calls you`), h('p', { cls: 'role-title side-chatgpt is-display', style: 'font-size:44px' }, g.nickname ?? 'Bestie'))),
        stamped(ctx.round?.winner, 'claude', h('div', { cls: 'role', anim: 'signature' }, sideLabel('claude', `Every ${c.label} chat starts`), h('p', { cls: 'role-title side-claude is-display', style: 'font-size:44px' }, c.signature_phrase ?? 'hmm so'))),
        caption(politeness),
      ],
    });
  },
};
