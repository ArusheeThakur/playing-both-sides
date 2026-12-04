// 06 Two Different Personalities. Cream.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { caption, headline, poster, sideLabel, stamped, bands } from './common';

export const s06: SlideDef = {
  id: '06', title: 'Two Different Personalities', duration: 5, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const pg = g.feedback.politeness_rate_percent, pc = c.feedback.politeness_rate_percent;
    const more = pg === null || pc === null ? null : pg > pc ? g.label : pc > pg ? c.label : null;
    const politeness = more ? `${more} got more pleases.` : 'Equally polite to both. Suspicious.';
    const art = bands(ctx, { seed: 6, kinds: ['blob', 'disc', 'ring'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['Two different', 'personalities']),
        stamped(ctx.round?.winner, 'chatgpt', h('div', { cls: 'role', anim: 'nickname' }, sideLabel('chatgpt', `${g.label} calls you`), h('p', { cls: 'role-title side-chatgpt is-display', style: 'font-size:44px' }, g.nickname ?? 'Bestie'))),
        stamped(ctx.round?.winner, 'claude', h('div', { cls: 'role', anim: 'signature' }, sideLabel('claude', `Every ${c.label} chat starts`), h('p', { cls: 'role-title side-claude is-display', style: 'font-size:44px' }, c.signature_phrase ?? 'hmm so'))),
        caption(politeness),
      ],
    });
  },
};
