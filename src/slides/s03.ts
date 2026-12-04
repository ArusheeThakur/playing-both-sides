// 03 The Loyalty Crisis. Lime. A typographic sentence instead of a chart.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { disc, htDisc, star, wave } from '../engine/art';
import { MONTHS } from '../data/types';
import { duo, headline, poster, sideLabel, stamped, type Side } from './common';
import { monthsWon } from '../data/score';

const FULL: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** "Claude won April and October. ChatGPT took the other ten." built from monthly_prompts. */
export function loyaltySentence(gm: Record<string, number | null>, cm: Record<string, number | null>, gl: string, cl: string): string {
  const g: string[] = [], c: string[] = [], tie: string[] = [];
  for (const m of MONTHS) {
    const a = gm[m], b = cm[m];
    if (a === null || b === null) continue;
    (a > b ? g : b > a ? c : tie).push(FULL[m]);
  }
  if (!g.length && !c.length) return 'The months refused to pick a side.';
  const [few, fewL, many, manyL] = c.length <= g.length ? [c, cl, g, gl] : [g, gl, c, cl];
  const tieTxt = tie.length ? ` ${list(tie)} ${tie.length > 1 ? 'were ties' : 'was a tie'}.` : '';
  if (!few.length) return `${manyL} won every month.${tieTxt}`;
  if (few.length > 3) return `${manyL} won ${WORDS[many.length]} months. ${fewL} won ${WORDS[few.length]}.${tieTxt}`;
  return `${fewL} won ${list(few)}. ${manyL} took the other ${WORDS[many.length]}.${tieTxt}`;
}

export const s03: SlideDef = {
  id: '03', title: 'The Loyalty Crisis', duration: 5, bg: 'lime',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    return poster(ctx, {
      top: [
        wave(460, 70, 'black', { left: -30, top: 4 }, { amp: 18, waves: 2, stroke: 10, anim: 'wave-black' }),
        wave(460, 70, 'pink', { left: -40, top: 8 }, { amp: 18, waves: 2, stroke: 14, phase: Math.PI, anim: 'wave-pink' }),
      ],
      bottom: [
        htDisc(260, 'pink', { left: -40, top: 24 }, { cell: 8, inner: 1, outer: .5, anim: 'half-pink' }),
        disc(200, 'black', { right: -50, top: 60 }, 'half-black'),
        star(40, 'pink', { right: 120, top: 26 }, 15), star(26, 'black', { left: 200, top: 18 }, -8),
      ],
      content: [
        headline(['The loyalty crisis']),
        h('p', { cls: 'statement', anim: 'statement' }, loyaltySentence(g.monthly_prompts, c.monthly_prompts, g.label, c.label)),
        // Month tally: which AI got more prompts each month. A visual repeat of the sentence, so hidden from screen readers.
        h('div', { cls: 'tally', anim: 'tally', 'aria-hidden': 'true' }, ...MONTHS.map((m) => {
          const a = g.monthly_prompts[m], b = c.monthly_prompts[m];
          const win = a === null || b === null ? 'none' : a > b ? 'chatgpt' : b > a ? 'claude' : 'both';
          return h('span', { cls: 'tally-month' }, h('i', { cls: `tally-mark chip chip--${win}`, anim: `tally-${m}` }), h('span', { cls: 'tally-letter' }, m[0]));
        })),
        duo(...(['chatgpt', 'claude'] as Side[]).map((id, k) => {
          const n = monthsWon(ctx.data)[k];
          return stamped(ctx.round?.winner, id, h('div', { cls: `stat stat--${id}`, anim: `months-${id}` },
            sideLabel(id, `${ctx.data.platforms[id].label} · ${n ?? '—'} ${n === 1 ? 'month' : 'months'}`)));
        }) as [HTMLElement, HTMLElement], 'row', 0),
      ],
    });
  },
};
