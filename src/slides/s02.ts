// 02 First Words. Cream.
import type { SlideDef } from '../engine/reel';
import { quoteToggle } from '../engine/reel';
import { h } from '../engine/dom';
import { ht, htDisc, disc } from '../engine/art';
import { formatDate, headline, poster, sideLabel, type Side } from './common';

const bubble = (x: CanvasRenderingContext2D, w: number, hh: number, flip = false) => {
  x.fillStyle = 'rgba(0,0,0,.85)';
  x.beginPath(); x.ellipse(w / 2, hh * 0.42, w * 0.46, hh * 0.38, 0, 0, Math.PI * 2); x.fill();
  const tx = flip ? w * 0.7 : w * 0.3;
  x.beginPath(); x.moveTo(tx - 14, hh * 0.7); x.lineTo(flip ? tx + 26 : tx - 26, hh); x.lineTo(tx + 14, hh * 0.72); x.fill();
};

export const s02: SlideDef = {
  id: '02', title: 'First Words', duration: 6, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const q = (id: Side, p: typeof g) => {
      const text = p.first_words.text ? `“${p.first_words.text}”` : p.first_words.fallback_copy ?? 'Lost to history.';
      const when = formatDate(p.first_words.date);
      return h('div', { cls: 'quote-block', anim: `quote-${id}` },
        quoteToggle(h('p', { cls: 'quote blur-target', anim: `quote-${id}-text` }, text), p.first_words.blur, `First words to ${p.label}`),
        sideLabel(id, `To ${p.label}${when ? ` · ${when}` : ''}`));
    };
    return poster(ctx, {
      top: [
        ht(120, 80, 'lime', { left: 40, top: 4 }, (x, w, hh) => bubble(x, w, hh), { cell: 5, anim: 'bubble-lime' }),
        ht(120, 80, 'pink', { left: 110, top: 10 }, (x, w, hh) => bubble(x, w, hh, true), { cell: 5, angle: 60, anim: 'bubble-pink' }),
        disc(18, 'pink', { right: 60, top: 20 }), disc(10, 'lime', { right: 40, top: 46 }),
      ],
      bottom: [
        ht(300, 190, 'pink', { left: -40, top: 20 }, (x, w, hh) => bubble(x, w, hh), { cell: 8, angle: 30, anim: 'bubble-big-pink' }),
        htDisc(220, 'lime', { right: -50, top: 40 }, { cell: 8, inner: 1, outer: .6, anim: 'bubble-big-lime' }),
      ],
      content: [
        headline(['First words']),
        q('chatgpt', g),
        q('claude', c),
        h('p', { cls: 'label hint ui-only' }, 'Tap a quote to blur it'),
      ],
    });
  },
};
