// 07 Two Different Personalities: a split poster in opposite inks, olive at the seam, type colliding.
import type { SlideDef } from '../engine/reel';
import { h, lines, numText } from '../engine/dom';
import { handoffCopy } from '../data/copy';
import { metaStrip, slideEl } from './common';
import './s07.css';

const COUNT_LABELS: [string, string][] = [['okay', 'okay'], ['lol', 'lol'], ['girl', 'girl'], ['bruh', 'bruh'], ['actually', 'actually'], ['one_last_thing', 'one last thing'], ['politeness_expressions', 'please / thanks']];

export const s07: SlideDef = {
  id: '07', title: 'Two Different Personalities', duration: 5, inks: ['teal', 'orange'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const flavor = handoffCopy('Professionalism Has Left the Chat');
    const list = (p: typeof g, id: string) => h('ul', { cls: `s07-counts s07-counts--${id} mono`, anim: `counts-${id}` },
      ...COUNT_LABELS.map(([k, label]) => h('li', { anim: `count-${id}-${k}` }, h('span', {}, `“${label}”`), h('b', {}, numText(p.communication[k] ?? null, p.approximate)))));
    const gWord = g.nickname ?? g.signature_phrase ?? 'Bestie';
    const cWord = c.signature_phrase ?? c.nickname ?? 'hmm so';
    const pr = (p: typeof g) => numText(p.feedback.politeness_rate_percent, p.approximate, 2, '%');
    return slideEl(ctx,
      h('div', { cls: 's07-field s07-field--a ink ink--patchy fill c-teal rough-lg', anim: 'field-chatgpt' }),
      h('div', { cls: 's07-field s07-field--b ink ink--patchy fill c-orange rough-lg', anim: 'field-claude' }),
      h('p', { cls: 's07-kicker s07-kicker--a mono c-paper', anim: 'kicker-chatgpt' }, `${g.label} calls you`),
      h('h2', { cls: 's07-nick serif c-paper', anim: 'nickname' }, ...lines([gWord], 'nickname')),
      h('h2', { cls: 's07-sig grotesk ink c-teal', anim: 'signature' }, ...lines([cWord], 'signature')),
      h('p', { cls: 's07-kicker s07-kicker--b mono', anim: 'kicker-claude' }, `How every ${c.label} chat starts`),
      list(g, 'chatgpt'), list(c, 'claude'),
      h('p', { cls: 's07-flavor serif italic c-paper', anim: 'flavor' }, ...lines(flavor.headline ? flavor.headline.split(/(?<=\.)\s+/) : ['Same human.', 'Two dialects.'], 'flavor')),
      h('div', { cls: 's07-polite', anim: 'politeness' },
        h('p', { cls: 'mono' }, 'Please + thank you rate'),
        h('div', { cls: 's07-rate s07-rate--chatgpt', anim: 'politeness-chatgpt' }, h('b', { cls: 'grotesk ink c-teal' }, pr(g)), h('span', { cls: 'mono' }, g.label)),
        h('div', { cls: 's07-rate s07-rate--claude', anim: 'politeness-claude' }, h('b', { cls: 'grotesk c-paper' }, pr(c)), h('span', { cls: 'mono' }, c.label))),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:14px', extra: ['Point round', 'Olive = both'] }),
    );
  },
};
