// 04 Neither of Us Sleeps. Black.
import type { SlideDef } from '../engine/reel';
import { disc, ht, ring, star } from '../engine/art';
import { caption, duo, headline, poster, stamped, stat } from './common';

export const s04: SlideDef = {
  id: '04', title: 'Neither of Us Sleeps', duration: 5, bg: 'black',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const w = ctx.round?.winner;
    return poster(ctx, {
      top: [
        disc(60, 'lime', { left: 40, top: 8 }, 'moon'),
        disc(52, 'black', { left: 56, top: 2 }, 'moon-cut', 'mix-blend-mode:normal'),
        star(14, 'pink', { left: 140, top: 14 }), star(10, 'cream', { left: 200, top: 40 }), star(18, 'pink', { right: 60, top: 10 }, 20),
        star(9, 'lime', { right: 120, top: 46 }), star(12, 'cream', { right: 30, top: 50 }),
      ],
      bottom: [
        ht(420, 210, 'pink', { left: 'calc(50% - 210px)', top: 20 }, (x, w) => {
          // Half a 24-hour sunburst: alternating wedges, denser toward the center.
          const cx = w / 2, cy = 210;
          for (let i = 0; i < 24; i++) {
            const a0 = Math.PI + (i / 24) * Math.PI, a1 = a0 + Math.PI / 24;
            const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 210);
            gr.addColorStop(0, `rgba(0,0,0,${i % 2 ? 1 : .55})`); gr.addColorStop(1, `rgba(0,0,0,${i % 2 ? .35 : .08})`);
            x.fillStyle = gr; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 210, a0, a1); x.closePath(); x.fill();
          }
        }, { cell: 6, angle: 10, anim: 'sunburst' }),
        ring(300, 'lime', { left: 'calc(50% - 150px)', top: 80 }, 6, 'clock-ring'),
      ],
      content: [
        headline(['Neither of us sleeps']),
        duo(stamped(w, 'chatgpt', stat('chatgpt', g, g.late_night_percent, 'after dark', { suffix: '%', sep: ' ' })), stamped(w, 'claude', stat('claude', c, c.late_night_percent, 'after dark', { suffix: '%', sep: ' ' })), 'row', 84),
        caption('Circadian rhythm has left the chat.'),
      ],
    });
  },
};
