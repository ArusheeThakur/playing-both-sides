// 02 First Words: cold open. Pink field, blue type, black rules.
import type { SlideDef } from '../engine/reel';
import { blurrable } from '../engine/reel';
import { h, lines } from '../engine/dom';
import { halftone } from '../engine/print';
import { handoffCopy } from '../data/copy';
import { formatDate, metaStrip, slideEl, tag } from './common';
import './s02.css';

/** Break a sentence into lines of at most `max` characters. */
export function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  return out;
}

export const s02: SlideDef = {
  id: '02', title: 'First Words', duration: 3, inks: ['pink', 'blue', 'black'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const flavor = handoffCopy('First Words');
    const gText = g.first_words.text ?? g.first_words.fallback_copy ?? 'Hello? Is this thing on?';
    const cText = c.first_words.text ?? c.first_words.fallback_copy ?? 'The first message is lost to history.';
    // The bubble fills the space between the flavor caption and the bottom stamp.
    const bh = Math.max(220, Math.min(520, ctx.H - (0.05 * ctx.H + 58 + 249 + 96) - 250));
    const bubble = halftone({
      w: 560, h: bh, ink: 'blue', cell: 8, angle: 30, seed: 2, anim: 'bubble',
      draw: (x, w, hh) => {
        const ry = hh * 0.36, cy = ry + 6;
        const gr = x.createRadialGradient(w * 0.42, cy, 10, w / 2, cy, w * 0.55);
        gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,.18)');
        x.fillStyle = gr;
        x.beginPath(); x.ellipse(w / 2, cy, w * 0.48, ry, -0.06, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.moveTo(w * 0.27, cy + ry * 0.7); x.lineTo(w * 0.14, hh - 4); x.lineTo(w * 0.45, cy + ry * 0.85); x.closePath(); x.fill();
      },
    });
    bubble.classList.add('s02-bubble');

    const quote = (id: 'chatgpt' | 'claude', text: string, isFallback: boolean, cls: string, max: number, blur: boolean) =>
      blurrable(h('figure', { cls: `s02-quote ${cls}`, anim: `quote-${id}` },
        h('blockquote', { cls: 'serif ink c-blue blur-target', anim: `quote-${id}-text` }, ...lines(wrap(isFallback ? text : `“${text}”`, max), `quote-${id}`)),
      ), blur);

    return slideEl(ctx,
      h('div', { cls: 's02-field ink ink--patchy fill c-pink rough-lg', anim: 'field-pink' }),
      bubble,
      quote('chatgpt', gText, !g.first_words.text, 's02-quote--top', 12, g.first_words.blur),
      h('div', { cls: 's02-stamp s02-stamp--top mono c-black', anim: 'date-chatgpt' }, tag('chatgpt', 'tag-chatgpt'),
        `First words to ${g.label}`, h('b', {}, formatDate(g.first_words.date)), g.first_words.paraphrase ? 'Paraphrased' : ''),
      h('hr', { cls: 's02-rule s02-rule--1 ink c-black', anim: 'rule-1' }),
      h('p', { cls: 's02-flavor mono c-black', anim: 'flavor' }, flavor.body ?? 'Every year starts with a first message.'),
      h('hr', { cls: 's02-rule s02-rule--2 ink c-black', anim: 'rule-2' }),
      h('div', { cls: 's02-stamp s02-stamp--bottom mono c-black', anim: 'date-claude' }, tag('claude', 'tag-claude'),
        `First words to ${c.label}`, h('b', {}, formatDate(c.first_words.date)), c.first_words.text ? (c.first_words.paraphrase ? 'Paraphrased' : '') : 'From memory'),
      quote('claude', cText, !c.first_words.text, 's02-quote--bottom', 13, c.first_words.blur),
      h('span', { cls: 'hint mono ui-only s02-hint' }, 'Tap a quote to blur it'),
      metaStrip(ctx, this, { style: 'left:20px;right:20px;top:76px', extra: ['A cold open'] }),
    );
  },
};
