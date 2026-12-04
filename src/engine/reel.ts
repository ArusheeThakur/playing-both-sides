// Reel engine: slide registry, per-slide timers, progress bars, tap/hold/keys navigation, record mode.
import type { Wrapped } from '../data/types';
import { addRound, rounds, type Round, type Score } from '../data/score';
import { registration } from './print';
import { h } from './dom';
import { Scoreboard } from './scoreboard';

export interface SlideCtx {
  data: Wrapped; H: number; num: number; total: number; record: boolean;
  scoreBefore: Score; scoreAfter: Score; round?: Round; finalScore: Score; rounds: Round[];
}
export type Bg = 'lime' | 'pink' | 'black' | 'cream';
export interface SlideDef {
  id: string; title: string; duration: number; bg: Bg;
  /** Hide the scoreboard strip (slide 13 turns the scoreboard into the poster). */
  hideScoreboard?: boolean;
  build(ctx: SlideCtx): HTMLElement;
}

export interface ReelOpts { stage: HTMLElement; app: HTMLElement; slides: SlideDef[]; data: Wrapped; H: number; record: boolean; start: number; paused: boolean }

export class Reel {
  index = 0; elapsed = 0; paused = false; started = false;
  private els: HTMLElement[] = [];
  private bars: HTMLElement[] = [];
  private scores: Score[] = [];
  private roundFor: (Round | undefined)[] = [];
  private scoreboard: Scoreboard;
  private last = 0;
  private holdTimer = 0; private held = false; private pausedBeforeHold = false;

  constructor(private o: ReelOpts) {
    const rs = rounds(o.data);
    let s: Score = { chatgpt: 0, claude: 0 };
    o.slides.forEach((def, i) => {
      const id = def.id;
      this.roundFor[i] = rs.find((r) => r.slide === id);
      this.scores[i] = s = addRound(s, this.roundFor[i]);
    });
    this.scoreboard = new Scoreboard({ chatgpt: o.data.platforms.chatgpt.label, claude: o.data.platforms.claude.label });
    this.build();
    this.bind();
    this.setPaused(o.paused);
    this.goto(o.start);
    requestAnimationFrame(this.tick);
  }

  build() {
    const { o } = this;
    const final = this.scores[this.scores.length - 1] ?? { chatgpt: 0, claude: 0 };
    const rs = rounds(o.data);
    this.els.forEach((e) => e.remove());
    this.els = o.slides.map((def, i) => {
      const ctx: SlideCtx = {
        data: o.data, H: o.H, num: i + 1, total: o.slides.length, record: o.record,
        scoreBefore: i ? this.scores[i - 1] : { chatgpt: 0, claude: 0 }, scoreAfter: this.scores[i],
        round: this.roundFor[i], finalScore: final, rounds: rs,
      };
      const el = def.build(ctx);
      el.classList.add('slide', `s${def.id}`);
      el.dataset.slide = def.id;
      el.dataset.bg = def.bg;
      el.setAttribute('style', (el.getAttribute('style') ?? '') + registration(i + 3));
      return el;
    });
    const progress = h('div', { cls: 'progress', anim: 'progress' });
    this.bars = o.slides.map(() => { const b = h('b'); progress.append(h('i', {}, b)); return b; });
    o.stage.querySelector('.progress')?.remove();
    o.stage.prepend(...this.els);
    o.stage.append(progress, this.scoreboard.el);
    if (this.started) this.goto(this.index, true);
  }

  rebuild(H: number) { this.o.H = H; this.build(); }

  goto(i: number, keepTime = false) {
    const n = this.o.slides.length;
    this.index = Math.max(0, Math.min(n - 1, i));
    if (!keepTime) this.elapsed = 0;
    this.started = true;
    this.els.forEach((e, k) => e.classList.toggle('is-active', k === this.index));
    const def = this.o.slides[this.index];
    this.scoreboard.set(this.scores[this.index], this.roundFor[this.index]);
    this.scoreboard.show(!def.hideScoreboard);
    this.o.app.dataset.slide = def.id;
    this.o.stage.dataset.bg = def.bg;
    this.paint();
  }
  next() { if (this.index < this.o.slides.length - 1) this.goto(this.index + 1); }
  prev() { this.goto(this.index - 1); }
  replay() { this.setPaused(false); this.goto(0); }

  setPaused(p: boolean) { this.paused = p; this.o.app.classList.toggle('is-paused', p && !this.o.record); this.scoreboard.setPaused(p); }

  private paint() {
    const dur = this.o.slides[this.index].duration;
    this.bars.forEach((b, k) => b.style.setProperty('--p', String(k < this.index ? 1 : k > this.index ? 0 : Math.min(1, this.elapsed / dur))));
  }

  private tick = (t: number) => {
    const dt = this.last ? Math.min(0.1, (t - this.last) / 1000) : 0;
    this.last = t;
    if (!this.paused) {
      this.elapsed += dt;
      const dur = this.o.slides[this.index].duration;
      if (this.elapsed >= dur) {
        if (this.index < this.o.slides.length - 1) this.goto(this.index + 1);
        else this.elapsed = dur; // hold the last frame
      }
      this.paint();
    }
    requestAnimationFrame(this.tick);
  };

  private bind() {
    const { app, stage, record } = this.o;
    if (record) return; // record mode: no taps, no keys
    this.scoreboard.pauseBtn.addEventListener('click', (e) => { e.stopPropagation(); this.setPaused(!this.paused); });
    app.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('[data-interactive]')) return;
      this.held = false;
      this.pausedBeforeHold = this.paused;
      this.holdTimer = window.setTimeout(() => { this.held = true; this.setPaused(true); }, 220);
    });
    app.addEventListener('pointerup', (e) => {
      clearTimeout(this.holdTimer);
      if ((e.target as Element).closest('[data-interactive]')) return;
      if (this.held) { this.held = false; this.setPaused(this.pausedBeforeHold); return; }
      const r = stage.getBoundingClientRect();
      if (e.clientX - r.left < r.width / 3) this.prev(); else this.next();
    });
    app.addEventListener('pointercancel', () => { clearTimeout(this.holdTimer); if (this.held) this.setPaused(this.pausedBeforeHold); });
    app.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => {
      // Let focused controls handle Space and Enter themselves.
      if ((e.target as Element).closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowRight') this.next();
      else if (e.key === 'ArrowLeft') this.prev();
      else if (e.key === ' ') { e.preventDefault(); this.setPaused(!this.paused); }
    });
  }
}

/** A quote as a button that toggles blur (tap, click, Enter or Space). Never navigates. */
export function quoteToggle(content: HTMLElement, blurred: boolean, label: string): HTMLButtonElement {
  const b = h('button', { cls: 'quote-btn', type: 'button', 'data-interactive': '', 'aria-pressed': String(blurred) },
    content, h('span', { cls: 'sr-only' }, ` (${label}: press to blur or reveal)`)) as HTMLButtonElement;
  b.addEventListener('pointerup', (e) => e.stopPropagation());
  b.addEventListener('click', (e) => { e.stopPropagation(); b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
  return b;
}
