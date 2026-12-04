// 03 The Loyalty Crisis. Lime. A typographic sentence instead of a chart.
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { MONTHS } from '../data/types';
import { duo, headline, poster, sideLabel, stamped, type Side, bands } from './common';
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
    const art = bands(ctx, { seed: 3, kinds: ['blob', 'dots', 'ring'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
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
