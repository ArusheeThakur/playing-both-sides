// 03 Certified Yapper: two enormous overprinting numerals. Inks teal, orange.
import type { SlideDef } from '../engine/reel';
import { h, lines, num, numText } from '../engine/dom';
import { halftone } from '../engine/print';
import { metaStrip, slideEl, tag } from './common';
import './s03.css';

export const s03: SlideDef = {
  id: '03', title: 'Certified Yapper', duration: 4, inks: ['teal', 'orange'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const mouth = halftone({
      w: 440, h: 330, ink: 'orange', cell: 7, angle: 45, seed: 3, anim: 'mouth',
      draw: (x, w, hh) => {
        // Open mouth: lips, dark cavity, a row of teeth knocked out, a tongue.
        x.fillStyle = 'rgba(0,0,0,.62)';
        x.beginPath();
        x.moveTo(20, 150); x.bezierCurveTo(90, 30, 170, 40, 220, 80); x.bezierCurveTo(270, 40, 350, 30, 420, 150);
        x.bezierCurveTo(360, 300, 80, 300, 20, 150); x.fill();
        x.globalCompositeOperation = 'destination-out';
        x.beginPath(); x.moveTo(70, 150); x.bezierCurveTo(150, 105, 290, 105, 370, 150); x.bezierCurveTo(300, 240, 140, 240, 70, 150); x.fill();
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = 'rgba(0,0,0,.9)';
        x.beginPath(); x.moveTo(76, 152); x.bezierCurveTo(150, 120, 290, 120, 364, 152); x.bezierCurveTo(300, 232, 140, 232, 76, 152); x.fill();
        x.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 6; i++) x.fillRect(118 + i * 35, 128, 28, 22);
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = 'rgba(0,0,0,.35)';
        x.beginPath(); x.ellipse(w / 2, 205, 85, 30, 0, 0, Math.PI * 2); x.fill();
        void hh;
      },
    });
    mouth.classList.add('s03-mouth');
    const caption = (p: typeof g, id: string) => h('dl', { cls: `s03-cap s03-cap--${id} mono`, anim: `caption-${id}` },
      h('dt', {}, tag(id as 'chatgpt' | 'claude', `tag-${id}`), ' ', p.label), h('dd', {}, `${numText(p.totals.prompts, p.approximate)} prompts`),
      h('dd', {}, `${numText(p.totals.conversations, p.approximate)} conversations`),
      h('dd', {}, `${numText(p.totals.words, p.approximate)} words`));
    return slideEl(ctx,
      mouth,
      num(g.totals.prompts, g.approximate, { anim: 'num-chatgpt', cls: 's03-num s03-num--chatgpt grotesk ink ink--patchy c-teal' }),
      num(c.totals.prompts, c.approximate, { anim: 'num-claude', cls: 's03-num s03-num--claude grotesk ink ink--patchy c-orange' }),
      h('h2', { cls: 's03-head serif ink c-teal', anim: 'headline' }, ...lines(['Certified', 'Yapper'], 'headline')),
      h('p', { cls: 's03-unit mono c-black', anim: 'unit' }, 'Prompts sent in ', String(ctx.data.year ?? '')),
      caption(g, 'chatgpt'), caption(c, 'claude'),
      h('p', { cls: 's03-line serif italic ink c-orange', anim: 'line' }, ...lines(['Somewhere, a GPU', 'remembers your name.'], 'line')),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:16px', extra: ['Point round'] }),
    );
  },
};
