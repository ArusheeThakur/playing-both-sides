// 10 The AI Rebound: a huge two-circle Venn cropped by the frame. Inks teal and orange with their olive overlap.
import type { SlideDef } from '../engine/reel';
import { h, lines, numText } from '../engine/dom';
import { metaStrip, slideEl } from './common';
import './s10.css';

export const s10: SlideDef = {
  id: '10', title: 'The AI Rebound', duration: 5, inks: ['teal', 'orange'],
  build(ctx) {
    const { shared: s, platforms: { chatgpt: g, claude: c } } = ctx.data;
    const approx = g.approximate || c.approximate;
    const R = Math.round(Math.min(330, ctx.H * 0.3)), CY = 90 + R;
    const circle = (cx: number, cy: number, ink: string, id: string) => h('div', {
      cls: `s10-circle ink ink--patchy fill c-${ink} rough-lg`, anim: `circle-${id}`,
      style: `left:${cx - R}px;top:${cy - R}px;width:${2 * R}px;height:${2 * R}px`,
    });
    const topics = s.overlap_topics.length ? s.overlap_topics : ['Everything', 'twice'];
    const stat = (n: number | null, label: string, anim: string) => h('li', { anim }, h('b', { cls: 'grotesk' }, numText(n, approx)), h('span', { cls: 'mono' }, label));
    return slideEl(ctx,
      circle(130, CY, 'teal', 'chatgpt'), circle(420, CY + 50, 'orange', 'claude'),
      h('p', { cls: 's10-label s10-label--a mono c-paper', style: `top:${CY - 40}px`, anim: 'label-chatgpt' }, `Only`, h('br'), g.label),
      h('p', { cls: 's10-label s10-label--b mono', style: `top:${CY + 120}px`, anim: 'label-claude' }, `Only`, h('br'), c.label),
      h('div', { cls: 's10-lens', style: `top:${CY - 90}px`, anim: 'overlap' },
        h('p', { cls: 'mono c-paper' }, 'Taken to both'),
        h('ul', { cls: 's10-topics serif c-paper', anim: 'topics' }, ...topics.map((t, i) => h('li', { anim: `topic-${i + 1}` }, t)))),
      h('ul', { cls: 's10-stats', anim: 'stats' },
        stat(s.second_opinions, 'Second opinions', 'stat-second'),
        stat(s.same_problem, 'Same problem, both AIs', 'stat-same'),
        stat(s.shared_projects, 'Shared projects', 'stat-projects')),
      h('p', { cls: 's10-line serif italic ink c-teal', anim: 'line' }, ...lines(['The first opinion', 'wasn’t enough.'], 'line')),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:14px', extra: ['Olive = both'] }),
    );
  },
};
