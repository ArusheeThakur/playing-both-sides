// 10 You Really Typed This. Cream. Quotes blurred by default.
import type { SlideDef } from '../engine/reel';
import { quoteToggle } from '../engine/reel';
import { h } from '../engine/dom';
import { poster, sideLabel, type Side, bands } from './common';


export const s10: SlideDef = {
  id: '10', title: 'You Really Typed This', duration: 5, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const q = (id: Side, p: typeof g) => h('div', { cls: 'quote-block', anim: `quote-${id}` },
      sideLabel(id, `You really typed this to ${p.label}`),
      quoteToggle(h('p', { cls: 'quote blur-target', anim: `quote-${id}-text`, style: 'font-size:26px' }, p.unexpected_prompt.text ? `“${p.unexpected_prompt.text}”` : 'Nothing to see here.'),
        p.unexpected_prompt.blur, `Prompt typed to ${p.label}`),
      p.unexpected_prompt.caption ? h('p', { cls: 'quote-caption', anim: `quote-${id}-caption` }, p.unexpected_prompt.caption) : null);
    const art = bands(ctx, { seed: 10, kinds: ['blob', 'stripes', 'dots'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        q('chatgpt', g),
        q('claude', c),
        h('p', { cls: 'label hint ui-only' }, 'Tap to reveal.'),
      ],
    });
  },
};
