// 04 The Loyalty Crisis: the chart is the poster. Inks teal, orange, pink marks.
import type { SlideDef } from '../engine/reel';
import { h, lines, numText, svg } from '../engine/dom';
import { MONTHS } from '../data/types';
import { monthsWon } from '../data/score';
import { metaStrip, slideEl, tag } from './common';
import './s04.css';

/** Smooth vertical path through points with a Catmull-Rom spline. */
function smooth(pts: [number, number][]): string {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export const s04: SlideDef = {
  id: '04', title: 'The Loyalty Crisis', duration: 5, inks: ['teal', 'orange', 'pink'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const W = 540, H = ctx.H, y0 = 110, y1 = H - 300, xMax = 486;
    const gv = MONTHS.map((m) => g.monthly_prompts[m] ?? 0), cv = MONTHS.map((m) => c.monthly_prompts[m] ?? 0);
    const max = Math.max(1, ...gv, ...cv);
    const yAt = (i: number) => y0 + ((y1 - y0) * i) / (MONTHS.length - 1);
    const xAt = (v: number) => (v / max) * xMax;
    const area = (vals: number[]) => {
      const pts = vals.map((v, i) => [xAt(v), yAt(i)] as [number, number]);
      return `M0,${y0} L${smooth(pts).slice(1)} L0,${y1} Z`;
    };
    const chart = svg('svg', { cls: 's04-chart', width: W, height: H, viewBox: `0 0 ${W} ${H}`, anim: 'chart' },
      svg('path', { d: area(gv), cls: 'ink ink--patchy c-teal rough-lg', fill: 'currentColor', anim: 'area-chatgpt' }),
      svg('path', { d: area(cv), cls: 'ink ink--patchy c-orange rough-lg', fill: 'currentColor', anim: 'area-claude' }),
    );
    // Gridlines per month.
    MONTHS.forEach((_, i) => chart.append(svg('line', { x1: 0, x2: W - 40, y1: yAt(i), y2: yAt(i), cls: 'ink c-black s04-grid', anim: `grid-${i + 1}` })));
    // Crossovers: every lead change gets a pink ring.
    let rings = 0;
    for (let i = 0; i < MONTHS.length - 1; i++) {
      const a = gv[i] - cv[i], b = gv[i + 1] - cv[i + 1];
      if (a === 0 || b === 0 || Math.sign(a) === Math.sign(b)) continue;
      const t = a / (a - b);
      const y = yAt(i) + t * (yAt(i + 1) - yAt(i));
      const x = xAt(gv[i] + t * (gv[i + 1] - gv[i]));
      rings++;
      chart.append(svg('circle', { cx: x, cy: y, r: 21, cls: 'ink c-pink rough', fill: 'none', stroke: 'currentColor', 'stroke-width': 4, anim: `ring-${rings}` }));
    }
    const months = h('ol', { cls: 's04-months mono c-black', anim: 'months' },
      ...MONTHS.map((m, i) => h('li', { style: `top:${yAt(i) - 14}px`, anim: `month-${i + 1}` }, m)));
    const [mg, mc] = monthsWon(ctx.data);
    return slideEl(ctx,
      chart,
      months,
      h('h2', { cls: 's04-head serif ink c-pink', anim: 'headline' }, ...lines(['The', 'allegiances', 'shifted.'], 'headline')),
      h('dl', { cls: 's04-key mono c-black', anim: 'key' },
        h('dt', {}, 'Prompts per month, Jan to Dec'),
        h('dd', {}, tag('chatgpt', 'tag-chatgpt'), `${g.label}: ${numText(mg, false)} months won`),
        h('dd', {}, tag('claude', 'tag-claude'), `${c.label}: ${numText(mc, false)} months won`),
        h('dd', {}, h('i', { cls: 's04-ring-key ink c-pink' }), `${rings} lead changes`),
        h('dd', {}, `Peak: ${g.busiest_month ?? '—'} / ${c.busiest_month ?? '—'}`)),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:14px', extra: ['Point round'] }),
    );
  },
};
