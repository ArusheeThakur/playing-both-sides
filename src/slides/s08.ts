// 09 The Cheating Receipts. Black.
import type { SlideDef } from '../engine/reel';
import { h, num } from '../engine/dom';
import { ht, rect, ring } from '../engine/art';
import { caption, headline, poster } from './common';

export const s09: SlideDef = {
  id: '09', title: 'The Cheating Receipts', duration: 5, bg: 'black',
  build(ctx) {
    const { shared: s, platforms: { chatgpt: g, claude: c } } = ctx.data;
    const approx = g.approximate || c.approximate;
    const fastest = s.fastest_switch_seconds;
    const barcode = Array.from({ length: 30 }, (_, i) => rect(2 + ((i * 7) % 4), 70, 'cream', { left: 40 + i * 8, top: 40 }));
    return poster(ctx, {
      top: [
        ht(390, 70, 'cream', { left: 0, top: 0 }, (x, w, hh) => {
          // A torn receipt edge.
          x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.moveTo(60, 0); x.lineTo(330, 0);
          for (let px = 330; px >= 60; px -= 15) x.lineTo(px, hh - (px % 30 ? 0 : 12));
          x.fill();
        }, { cell: 4, anim: 'receipt' }),
      ],
      bottom: [
        ...barcode,
        ring(120, 'pink', { right: 26, top: 14 }, 6, 'stamp-outer'), ring(98, 'pink', { right: 37, top: 25 }, 3, 'stamp-inner'),
        ht(120, 120, 'lime', { right: 26, top: 14 }, (x) => { x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(60, 60, 44, 0, Math.PI * 2); x.fill(); }, { cell: 5 }),
      ],
      content: [
        headline(['The cheating receipts']),
        h('div', { cls: 'stat', anim: 'switches' }, num(s.same_hour_switches, approx, { anim: 'num-switches', cls: 'hero-num' }), h('p', { cls: 'label' }, 'Same-hour switches')),
        caption(fastest === null ? 'Receipt pending.' : `Fastest switch: ${approx ? '~' : ''}${Math.round(fastest)} seconds.`),
      ],
    });
  },
};
