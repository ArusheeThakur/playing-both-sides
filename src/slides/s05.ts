// 05 The Unpaid Employees. Pink. Each AI's role from the data (falls back to its biggest usage category).
import type { SlideDef } from '../engine/reel';
import { h } from '../engine/dom';
import { CATEGORIES, type Category, type Platform } from '../data/types';
import { caption, headline, poster, sideLabel, stamped, type Side, bands } from './common';

const TITLES: Record<Category, string> = {
  creative_brainstorming: 'Head of Brainstorming', ux_product_design: 'Head of Product Design', career_applications: 'Career Coach',
  research_learning: 'Research Lead', writing_editing: 'Editor in Chief', creative_coding: 'Creative Technologist',
  everyday_recommendations: 'Personal Shopper', casual_conversations: 'Chat Buddy', random_curiosity: 'Trivia Host',
};

export function topRole(p: Platform): string {
  let best: Category | null = null;
  for (const k of CATEGORIES) {
    const v = p.usage_categories_percent[k];
    if (v !== null && (best === null || v > (p.usage_categories_percent[best] ?? -1))) best = k;
  }
  return best ? TITLES[best] : 'General Assistant';
}

export const s05: SlideDef = {
  id: '05', title: 'The Unpaid Employees', duration: 5, bg: 'pink',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const role = (id: Side, p: Platform) => stamped(ctx.round?.winner, id, h('div', { cls: 'role', anim: `role-${id}` }, sideLabel(id, p.label), h('p', { cls: 'role-title', anim: `role-${id}-title` }, p.role ?? topRole(p))));
    const art = bands(ctx, { seed: 5, kinds: ['stripes', 'blob', 'disc'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['The unpaid employees']),
        role('chatgpt', g),
        role('claude', c),
        caption('Salary: zero. Hours: all of them.'),
      ],
    });
  },
};
