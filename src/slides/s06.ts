// 06 The Unpaid Employees: a classifieds "help wanted" poster. Yellow field, teal, orange.
import type { SlideDef } from '../engine/reel';
import { h, lines, numText } from '../engine/dom';
import { CATEGORIES, LABOR } from '../data/types';
import { categoriesWon } from '../data/score';
import { metaStrip, slideEl, tag } from './common';
import './s06.css';

const NAMES: Record<string, string> = {
  creative_brainstorming: 'Creative brainstorming', ux_product_design: 'UX + product design', career_applications: 'Career applications',
  research_learning: 'Research + learning', writing_editing: 'Writing + editing', creative_coding: 'Creative coding',
  everyday_recommendations: 'Everyday recs', casual_conversations: 'Casual chats', random_curiosity: 'Random curiosity',
};

export const s06: SlideDef = {
  id: '06', title: 'The Unpaid Employees', duration: 7, inks: ['yellow', 'teal', 'orange'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const rows = CATEGORIES.map((k) => ({ k, a: g.usage_categories_percent[k], b: c.usage_categories_percent[k] }));
    const bands = h('ol', { cls: 's06-bands', anim: 'bands' }, ...rows.map((r, i) => {
      const a = r.a ?? 0, b = r.b ?? 0, sum = a + b;
      const share = sum ? a / sum : 0.5;
      const win = r.a === null || r.b === null ? '' : r.a > r.b ? 'chatgpt' : r.b > r.a ? 'claude' : 'tie';
      return h('li', { cls: `s06-band is-${win}`, style: `--share:${share};--weight:${Math.max(1, sum)}`, anim: `band-${i + 1}` },
        h('span', { cls: 's06-ink s06-ink--a ink ink--patchy fill c-teal', anim: `band-${i + 1}-chatgpt` }),
        h('span', { cls: 's06-ink s06-ink--b ink ink--patchy fill c-orange', anim: `band-${i + 1}-claude` }),
        h('span', { cls: 's06-pct s06-pct--a mono' }, numText(r.a, g.approximate, 0, '%')),
        h('span', { cls: 's06-name mono' }, NAMES[r.k] ?? r.k),
        h('span', { cls: 's06-pct s06-pct--b mono' }, numText(r.b, c.approximate, 0, '%')));
    }));
    const cols = h('div', { cls: 's06-cols', anim: 'labor' }, ...LABOR.map((k) => {
      const a = g.division_of_labor_percent[k], b = c.division_of_labor_percent[k];
      return h('div', { cls: 's06-col', anim: `labor-${k}` },
        h('div', { cls: 's06-bars' },
          h('span', { cls: 's06-bar ink ink--patchy fill c-teal', style: `--v:${a ?? 0}`, anim: `labor-${k}-chatgpt` }, h('b', { cls: 'mono' }, numText(a, g.approximate, 0, '%'))),
          h('span', { cls: 's06-bar ink ink--patchy fill c-orange', style: `--v:${b ?? 0}`, anim: `labor-${k}-claude` }, h('b', { cls: 'mono' }, numText(b, c.approximate, 0, '%')))),
        h('span', { cls: 's06-col-name serif' }, k[0].toUpperCase() + k.slice(1)));
    }));
    const [wa, wb] = categoriesWon(ctx.data);
    return slideEl(ctx,
      h('div', { cls: 's06-field ink ink--patchy fill c-yellow rough-lg', anim: 'field-yellow' }),
      h('h2', { cls: 's06-wanted grotesk ink c-orange', anim: 'wanted' }, ...lines(['Help', 'wanted'], 'wanted')),
      h('p', { cls: 's06-sub serif italic ink c-teal', anim: 'sub' }, ...lines(['Two assistants.', 'No salary.', 'Unlimited hours.'], 'sub')),
      h('div', { cls: 's06-page', anim: 'page' },
        h('div', { cls: 's06-legend mono' },
          h('span', {}, tag('chatgpt', 'tag-chatgpt'), ` ${g.label}`), h('span', {}, 'Share of each one’s workload'), h('span', {}, `${c.label} `, tag('claude', 'tag-claude'))),
        bands,
        h('p', { cls: 's06-won mono' }, `Categories won: ${g.label} ${numText(wa, false)} · ${c.label} ${numText(wb, false)} · ties count for both`),
        h('h3', { cls: 's06-cols-head mono' }, 'Division of labor'),
        cols),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:14px', extra: ['Classifieds', 'Point round'] }),
    );
  },
};
