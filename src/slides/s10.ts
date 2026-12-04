// 10 You Really Typed This. Cream. Quotes blurred by default.
import type { SlideDef } from '../engine/reel';
import { quoteToggle } from '../engine/reel';
import { h } from '../engine/dom';
import { ht, rect } from '../engine/art';
import { poster, sideLabel, type Side } from './common';

const robot = (x: CanvasRenderingContext2D) => {
  x.fillStyle = 'rgba(0,0,0,.9)';
  x.fillRect(58, 6, 4, 18); x.beginPath(); x.arc(60, 6, 7, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.roundRect(18, 24, 84, 62, 14); x.fill();
  x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.roundRect(30, 92, 60, 50, 8); x.fill();
  x.fillRect(8, 96, 18, 34); x.fillRect(94, 96, 18, 34);
  x.globalCompositeOperation = 'destination-out';
  x.beginPath(); x.arc(44, 52, 9, 0, Math.PI * 2); x.arc(76, 52, 9, 0, Math.PI * 2); x.fill(); x.fillRect(46, 70, 28, 5);
  x.globalCompositeOperation = 'source-over';
};
const vending = (x: CanvasRenderingContext2D) => {
  x.fillStyle = 'rgba(0,0,0,.9)'; x.fillRect(14, 4, 92, 144);
  x.globalCompositeOperation = 'destination-out';
  x.fillRect(24, 14, 56, 88); x.fillRect(24, 114, 56, 20); x.fillRect(88, 30, 10, 6); x.fillRect(88, 44, 10, 20);
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = 'rgba(0,0,0,.5)';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) { x.beginPath(); x.arc(34 + col * 18, 26 + r * 21, 6, 0, Math.PI * 2); x.fill(); }
};

export const s10: SlideDef = {
  id: '10', title: 'You Really Typed This', duration: 5, bg: 'cream',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const q = (id: Side, p: typeof g) => h('div', { cls: 'quote-block', anim: `quote-${id}` },
      sideLabel(id, `You really typed this to ${p.label}`),
      quoteToggle(h('p', { cls: 'quote blur-target', anim: `quote-${id}-text`, style: 'font-size:26px' }, p.unexpected_prompt.text ? `“${p.unexpected_prompt.text}”` : 'Nothing to see here.'),
        p.unexpected_prompt.blur, `Prompt typed to ${p.label}`),
      p.unexpected_prompt.caption ? h('p', { cls: 'quote-caption', anim: `quote-${id}-caption` }, p.unexpected_prompt.caption) : null);
    return poster(ctx, {
      top: [
        rect(90, 22, 'pink', { left: 30, top: 18 }, 'tape-1', 'rotate:-14deg;opacity:.85'),
        rect(90, 22, 'lime', { right: 30, top: 22 }, 'tape-2', 'rotate:12deg;opacity:.9'),
        rect(60, 18, 'lime', { left: 160, top: 40 }, 'tape-3', 'rotate:4deg'),
      ],
      bottom: [
        ht(120, 150, 'lime', { left: 40, top: 14 }, robot, { cell: 4.5, anim: 'robot-lime' }),
        ht(120, 150, 'pink', { left: 46, top: 18 }, robot, { cell: 4.5, angle: 60, anim: 'robot-pink' }),
        ht(120, 150, 'pink', { right: 40, top: 16 }, vending, { cell: 4.5, anim: 'vending' }),
      ],
      content: [
        q('chatgpt', g),
        q('claude', c),
        h('p', { cls: 'label hint ui-only' }, 'Tap to reveal.'),
      ],
    });
  },
};
