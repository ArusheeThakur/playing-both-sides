// 11 You Really Typed That: two paste-up quote cards on a poster wall, blurred by default. Inks pink, blue, black.
import type { SlideDef } from '../engine/reel';
import { blurrable } from '../engine/reel';
import { h, lines } from '../engine/dom';
import { halftone } from '../engine/print';
import { metaStrip, slideEl, tag } from './common';
import { wrap } from './s02';
import './s11.css';

type Draw = (g: CanvasRenderingContext2D) => void;
const robot: Draw = (x) => {
  x.fillStyle = 'rgba(0,0,0,.85)';
  x.fillRect(58, 8, 4, 18); x.beginPath(); x.arc(60, 8, 7, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.roundRect(18, 26, 84, 64, 14); x.fill();
  x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.roundRect(30, 96, 60, 48, 8); x.fill();
  x.fillRect(8, 100, 18, 34); x.fillRect(94, 100, 18, 34);
  x.globalCompositeOperation = 'destination-out';
  x.beginPath(); x.arc(44, 54, 9, 0, Math.PI * 2); x.arc(76, 54, 9, 0, Math.PI * 2); x.fill();
  x.fillRect(46, 72, 28, 5);
  x.beginPath(); x.moveTo(60, 106); x.bezierCurveTo(50, 96, 40, 112, 60, 126); x.bezierCurveTo(80, 112, 70, 96, 60, 106); x.fill();
  x.globalCompositeOperation = 'source-over';
};
const vending: Draw = (x) => {
  x.fillStyle = 'rgba(0,0,0,.85)'; x.fillRect(18, 6, 86, 146);
  x.globalCompositeOperation = 'destination-out';
  x.fillRect(26, 16, 52, 90);
  x.fillRect(26, 118, 52, 18); x.fillRect(86, 30, 10, 6); x.fillRect(86, 44, 10, 18);
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = 'rgba(0,0,0,.45)';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) { x.beginPath(); x.arc(36 + col * 16, 28 + r * 22, 6, 0, Math.PI * 2); x.fill(); }
};

export const s11: SlideDef = {
  id: '11', title: 'You Really Typed That', duration: 5, inks: ['pink', 'blue', 'black'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const card = (p: typeof g, id: 'chatgpt' | 'claude', art: Draw) => {
      const text = p.unexpected_prompt.text;
      const sil = halftone({ w: 120, h: 156, ink: 'blue', cell: 4.5, angle: 30, seed: id === 'chatgpt' ? 21 : 22, draw: art, anim: `silhouette-${id}` });
      sil.classList.add('s11-sil');
      return blurrable(h('figure', { cls: `s11-card s11-card--${id}`, anim: `card-${id}` },
        h('i', { cls: 's11-tape s11-tape--l ink c-pink fill' }), h('i', { cls: 's11-tape s11-tape--r ink c-pink fill' }),
        sil,
        h('figcaption', { cls: 'mono' }, tag(id, `tag-${id}`), ` Typed to ${p.label}`, p.unexpected_prompt.paraphrase ? ' · paraphrased' : ''),
        h('blockquote', { cls: 'serif blur-target', anim: `quote-${id}` },
          ...lines(wrap(text ? `“${text}”` : 'Nothing to see here. Probably.', 22), `quote-${id}`)),
        h('span', { cls: 'hint mono blur-tag blur-tag--hidden ui-only' }, 'Tap to reveal'),
      ), p.unexpected_prompt.blur);
    };
    const wall = halftone({
      w: 540, h: ctx.H, ink: 'blue', cell: 9, angle: 45, seed: 9, anim: 'wall',
      draw: (x, w, hh) => {
        // Torn poster scraps left on the wall.
        x.fillStyle = 'rgba(0,0,0,.13)';
        x.save(); x.translate(w * 0.72, hh * 0.3); x.rotate(0.12); x.fillRect(-200, -150, 400, 300); x.restore();
        x.save(); x.translate(w * 0.22, hh * 0.68); x.rotate(-0.08); x.fillRect(-210, -170, 420, 340); x.restore();
      },
    });
    return slideEl(ctx,
      h('div', { cls: 's11-field ink ink--patchy fill c-pink rough-lg', anim: 'field-pink' }),
      wall,
      h('h2', { cls: 's11-head s11-head--top serif ink c-blue', anim: 'headline-top' }, ...lines(['You really'], 'headline-top')),
      card(g, 'chatgpt', robot), card(c, 'claude', vending),
      h('h2', { cls: 's11-head s11-head--bottom serif ink c-blue', anim: 'headline-bottom' }, ...lines(['typed', 'that.'], 'headline-bottom')),
      metaStrip(ctx, this, { style: 'right:14px;top:96px', vertical: true, extra: ['Paste-up'] }),
    );
  },
};
