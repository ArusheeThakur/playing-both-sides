// Scoreboard strip: two pasted paper tickets, ChatGPT (teal) left, Claude (orange) right.
// Static stamp state in stage 1: the side that won this slide's round gets a pink ink ring and "+1".
import type { Round, Score } from '../data/score';
import { h, svg } from './dom';

export function tally(n: number, ink: string, anim: string): SVGElement {
  const groups = Math.ceil(n / 5);
  const w = Math.max(1, groups) * 26;
  const s = svg('svg', { width: w, height: 22, viewBox: `0 0 ${w} 22`, cls: `tally ink c-${ink} rough`, anim });
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), k = i % 5, x0 = g * 26 + 2;
    if (k < 4) s.append(svg('line', { x1: x0 + k * 5, y1: 3 + (k % 2), x2: x0 + k * 5 + 0.6, y2: 19 - (k % 2), stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    else s.append(svg('line', { x1: x0 - 3, y1: 15, x2: x0 + 19, y2: 6, stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
  }
  return s;
}

export class Scoreboard {
  el: HTMLElement;
  private sides: Record<'chatgpt' | 'claude', { score: HTMLElement; tally: HTMLElement; stamp: HTMLElement; ticket: HTMLElement }>;

  constructor(labels: { chatgpt: string; claude: string }) {
    const side = (id: 'chatgpt' | 'claude', ink: string) => {
      const score = h('span', { cls: `sb-score grotesk ink c-${ink}`, anim: `score-${id}` }, '0');
      const tallyWrap = h('span', { cls: 'sb-tally' });
      const stamp = h('span', { cls: 'sb-stamp ink c-pink', anim: `stamp-${id}` }, h('i', { cls: 'sb-ring rough' }), h('b', { cls: 'mono' }, '+1'));
      const ticket = h('div', { cls: `sb-ticket sb-ticket--${id}`, anim: `ticket-${id}` },
        h('span', { cls: `sb-label mono ink c-${ink}` }, labels[id]), score, tallyWrap, stamp);
      return { score, tally: tallyWrap, stamp, ticket };
    };
    this.sides = { chatgpt: side('chatgpt', 'teal'), claude: side('claude', 'orange') };
    this.el = h('div', { cls: 'scoreboard', anim: 'scoreboard' },
      this.sides.chatgpt.ticket, h('span', { cls: 'sb-vs serif italic', anim: 'score-vs' }, 'vs'), this.sides.claude.ticket);
  }

  set(score: Score, round?: Round) {
    for (const id of ['chatgpt', 'claude'] as const) {
      const s = this.sides[id];
      s.score.textContent = String(score[id]);
      s.tally.replaceChildren(tally(score[id], id === 'chatgpt' ? 'teal' : 'orange', `tally-${id}`));
      const won = !!round && (round.winner === id || round.winner === 'tie');
      s.stamp.style.display = won ? '' : 'none';
    }
  }

  show(visible: boolean) { this.el.style.display = visible ? '' : 'none'; }
}
