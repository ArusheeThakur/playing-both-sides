// 02 Certified Yapper. Cream.
import type { SlideDef } from '../engine/reel';
import { ht, htDisc, rect } from '../engine/art';
import { caption, duo, headline, poster, stamped, stat } from './common';

export const s02: SlideDef = {
  id: '02', title: 'Certified Yapper', duration: 5, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const w = ctx.round?.winner;
    const bars = Array.from({ length: 13 }, (_, i) => rect(10, 14 + Math.abs(Math.sin(i * 1.3)) * 44, i % 2 ? 'pink' : 'lime', { left: 70 + i * 19, bottom: 6 }));
    return poster(ctx, {
      top: bars,
      bottom: [
        ht(300, 150, 'pink', { left: 'calc(50% - 150px)', top: 10 }, (x, w, hh) => {
          // Open mouth: lips with a cavity, teeth knocked out.
          x.fillStyle = 'rgba(0,0,0,.9)';
          x.beginPath(); x.moveTo(10, 60); x.bezierCurveTo(70, 0, 130, 10, 150, 30); x.bezierCurveTo(170, 10, 230, 0, 290, 60);
          x.bezierCurveTo(240, 160, 60, 160, 10, 60); x.fill();
          x.globalCompositeOperation = 'destination-out';
          x.fillStyle = 'rgba(0,0,0,.55)';
          x.beginPath(); x.moveTo(50, 62); x.bezierCurveTo(110, 36, 190, 36, 250, 62); x.bezierCurveTo(200, 120, 100, 120, 50, 62); x.fill();
          void w; void hh;
        }, { cell: 6, angle: 45, anim: 'mouth' }),
        htDisc(120, 'lime', { left: 20, top: 40 }, { cell: 6, anim: 'dot-lime' }),
        htDisc(90, 'lime', { right: 18, top: 70 }, { cell: 6, angle: 70, anim: 'dot-lime-2' }),
      ],
      content: [
        headline(['Certified Yapper']),
        duo(stamped(w, 'chatgpt', stat('chatgpt', g, g.totals.prompts, 'prompts')), stamped(w, 'claude', stat('claude', c, c.totals.prompts, 'prompts')), 'stack', 84),
        caption('Somewhere, a GPU remembers your name.'),
      ],
    });
  },
};
