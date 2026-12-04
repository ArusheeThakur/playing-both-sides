// Scoreboard in the top band: "ChatGPT" and "Claude" spelled out, numerals 26px, a pause/play button in the middle.
// Score changes are announced through an aria-live region.
import type { Round, Score } from '../data/score';
import { h } from './dom';

type Side = 'chatgpt' | 'claude';

export class Scoreboard {
  el: HTMLElement;
  pauseBtn: HTMLButtonElement;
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
    this.pauseBtn = h('button', { cls: 'sb-pause ui-only', type: 'button', 'aria-label': 'Pause', 'data-interactive': '' },
      h('span', { cls: 'sb-pause-icon', 'aria-hidden': 'true' }), h('span', { cls: 'sb-pause-label' }, 'Pause')) as HTMLButtonElement;
    this.live = h('p', { cls: 'sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' });
    this.el = h('div', { cls: 'scoreboard', anim: 'scoreboard', role: 'group', 'aria-label': 'Scoreboard' }, g.el, this.pauseBtn, c.el, this.live);
  }

  set(score: Score, round?: Round) {
    for (const id of ['chatgpt', 'claude'] as const) {
      this.score[id].textContent = String(score[id]);
      const won = !!round && (round.winner === id || round.winner === 'tie');
      this.plus[id].style.visibility = won ? 'visible' : 'hidden';
    }
    const msg = round && round.winner
      ? `${round.winner === 'tie' ? 'Tie, a point each' : `Point to ${this.labels[round.winner]}`}. ${this.labels.chatgpt} ${score.chatgpt}, ${this.labels.claude} ${score.claude}.`
      : `${this.labels.chatgpt} ${score.chatgpt}, ${this.labels.claude} ${score.claude}.`;
    if (msg !== this.last) { this.live.textContent = msg; this.last = msg; }
  }

  setPaused(p: boolean) {
    this.pauseBtn.setAttribute('aria-label', p ? 'Play' : 'Pause');
    this.pauseBtn.querySelector('.sb-pause-label')!.textContent = p ? 'Paused' : 'Pause';
  }

  show(visible: boolean) { this.el.style.display = visible ? '' : 'none'; }
}
