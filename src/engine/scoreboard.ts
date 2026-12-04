// Scoreboard in the top band: "ChatGPT" and "Claude" spelled out, numerals 26px.
// Score changes are announced through an aria-live region.
import type { Round, Score } from '../data/score';
import { h } from './dom';

type Side = 'chatgpt' | 'claude';

export class Scoreboard {
  el: HTMLElement;
  private score: Record<Side, HTMLElement>;
  private plus: Record<Side, HTMLElement>;
  private live: HTMLElement;
  private last = '';

  constructor(private labels: Record<Side, string>) {
    const side = (id: Side) => {
      const score = h('span', { cls: 'sb-score', anim: `score-${id}` }, '0');
      const plus = h('span', { cls: 'sb-plus', anim: `plus-${id}`, 'aria-hidden': 'true' }, '+1');
      const el = h('div', { cls: `sb-side sb-side--${id}`, anim: `ticket-${id}` },
        h('span', { cls: 'sb-name' }, h('i', { cls: `chip chip--${id}`, 'aria-hidden': 'true' }), labels[id]),
        h('span', { cls: 'sb-row' }, score, plus));
      return { el, score, plus };
    };
    const g = side('chatgpt'), c = side('claude');
    this.score = { chatgpt: g.score, claude: c.score };
    this.plus = { chatgpt: g.plus, claude: c.plus };
    this.live = h('p', { cls: 'sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' });
    this.el = h('div', { cls: 'scoreboard', anim: 'scoreboard', role: 'group', 'aria-label': 'Scoreboard' }, g.el, c.el, this.live);
  }

  /** stamp: first visit of a point slide shows "+1" and announces the point; revisits only show the running score. */
  set(score: Score, round?: Round, stamp = true, announce = true) {
    for (const id of ['chatgpt', 'claude'] as const) {
      this.score[id].textContent = String(score[id]);
      const won = stamp && !!round && (round.winner === id || round.winner === 'tie');
      this.plus[id].style.visibility = won ? 'visible' : 'hidden';
    }
    const msg = stamp && round && round.winner
      ? `${round.winner === 'tie' ? 'Tie, a point each' : `Point to ${this.labels[round.winner]}`}. ${this.labels.chatgpt} ${score.chatgpt}, ${this.labels.claude} ${score.claude}.`
      : `${this.labels.chatgpt} ${score.chatgpt}, ${this.labels.claude} ${score.claude}.`;
    if (announce && msg !== this.last) { this.live.textContent = msg; this.last = msg; }
  }

  show(visible: boolean) { this.el.style.display = visible ? '' : 'none'; }
}
