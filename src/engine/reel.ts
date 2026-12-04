// Reel engine: slide registry, manual navigation (swipe, tap zones, keys), step indicator, record-mode autoplay.
import type { Wrapped } from '../data/types';
import { addRound, rounds, type Round, type Score } from '../data/score';
import { registration } from './print';
import { h } from './dom';
import { Scoreboard } from './scoreboard';
import { bandsExit, bandsIn, bandsOut, bandsWinner, buildEntrance, D, killDrift, setDrift } from './motion';

export interface SlideCtx {
  data: Wrapped; H: number; num: number; total: number; record: boolean; id: string; bg: Bg;
  /** Layout px of screen beyond the stage, above and below (safe-area strips); band art bleeds through it. */
  bleed: { t: number; b: number };
  scoreBefore: Score; scoreAfter: Score; round?: Round; finalScore: Score; rounds: Round[];
}
export type Bg = 'lime' | 'pink' | 'black' | 'cream';
export interface SlideDef {
  /** duration: seconds, used only by record mode. */
  id: string; title: string; duration: number; bg: Bg;
  /** Hide the scoreboard strip (the final slide turns the scoreboard into the poster). */
  hideScoreboard?: boolean;
  build(ctx: SlideCtx): HTMLElement;
}

export interface ReelOpts { stage: HTMLElement; app: HTMLElement; slides: SlideDef[]; data: Wrapped; H: number; bleed: { t: number; b: number }; record: boolean; start: number }

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SWIPE_PX = 40;        // screen px to commit a swipe
const FLICK_SPEED = 0.45;   // px per ms counts as a fast flick
const SETTLE_MS = D.settle * 1000;
const SETTLE_EASE = 'cubic-bezier(.22,1,.36,1)'; // the shared ease (--ease)

/**
 * Manual navigation: a slide stays until the user moves (swipe, tap zones, arrows, Space).
 * Record mode (?record=1) is the one exception and plays every slide on its duration.
 */
export class Reel {
  index = 0; elapsed = 0; started = false;
  private els: HTMLElement[] = [];
  private segs: HTMLElement[] = [];
  private scores: Score[] = [];
  private roundFor: (Round | undefined)[] = [];
  private visited = new Set<number>();
  private scoreboard: Scoreboard;
  private last = 0;
  private settling = 0;
  private pendingSettle: (() => void) | null = null;
  private suppressClick = false;
  /** Entrance timelines: created when a never-visited slide peeks in or becomes active, discarded at rest. */
  private tls = new Map<number, gsap.core.Timeline>();

  constructor(private o: ReelOpts) {
    const rs = rounds(o.data);
    let s: Score = { chatgpt: 0, claude: 0 };
    o.slides.forEach((def, i) => {
      this.roundFor[i] = rs.find((r) => r.slide === def.id);
      this.scores[i] = s = addRound(s, this.roundFor[i]);
    });
    this.scoreboard = new Scoreboard({ chatgpt: o.data.platforms.chatgpt.label, claude: o.data.platforms.claude.label });
    this.build();
    this.bind();
    this.goto(o.start);
    if (o.record) requestAnimationFrame(this.tick);
  }

  build() {
    const { o } = this;
    const final = this.scores[this.scores.length - 1] ?? { chatgpt: 0, claude: 0 };
    const rs = rounds(o.data);
    this.finishAll();
    this.els.forEach((e) => { killDrift(e); e.remove(); });
    this.els = o.slides.map((def, i) => {
      const ctx: SlideCtx = {
        data: o.data, H: o.H, bleed: o.bleed, num: i + 1, total: o.slides.length, record: o.record, id: def.id, bg: def.bg,
        scoreBefore: i ? this.scores[i - 1] : { chatgpt: 0, claude: 0 }, scoreAfter: this.scores[i],
        round: this.roundFor[i], finalScore: final, rounds: rs,
      };
      const el = def.build(ctx);
      el.classList.add('slide', `s${def.id}`);
      el.classList.toggle('is-entered', this.visited.has(i));
      el.dataset.slide = def.id;
      el.dataset.bg = def.bg;
      el.setAttribute('style', (el.getAttribute('style') ?? '') + registration(i + 3));
      return el;
    });
    // Step indicator: one segment per slide, filled up to and including the current slide.
    const progress = h('div', { cls: 'progress', anim: 'progress', 'aria-hidden': 'true' });
    this.segs = o.slides.map(() => { const seg = h('i'); progress.append(seg); return seg; });
    o.stage.querySelector('.progress')?.remove();
    o.stage.prepend(...this.els);
    o.stage.append(progress, this.scoreboard.el);
    if (this.started) this.goto(this.index);
  }

  rebuild(H: number, bleed = this.o.bleed) { this.o.H = H; this.o.bleed = bleed; this.build(); }

  /** Pre-entrance state for a never-visited slide (used when it peeks in during a swipe). */
  private prime(i: number) {
    if (this.visited.has(i) || this.tls.has(i)) return;
    this.tls.set(i, buildEntrance(this.els[i], () => this.award(i)));
  }
  /** Jump a slide's entrance to its resting frame and drop it. Its award is ignored unless it is still the active slide. */
  private finish(i: number) {
    const tl = this.tls.get(i);
    if (!tl) return;
    this.tls.delete(i);
    tl.progress(1).kill();
  }
  /** True while any entrance is running (tests wait on this for resting frames). */
  get busy() { return [...this.tls.values()].some((t) => t.isActive()); }
  private finishAll(except = -1) { [...this.tls.keys()].forEach((k) => k !== except && this.finish(k)); }
  /** The stamp has landed: tick the scoreboard up and announce, only if the user is still on that slide. */
  private award(i: number) {
    if (this.index !== i) return;
    this.scoreboard.set(this.scores[i], this.roundFor[i], true);
    bandsWinner(this.els[i], true); // the winner's pigment grows a touch once the stamp has landed
  }

  goto(i: number) {
    const n = this.o.slides.length;
    this.index = Math.max(0, Math.min(n - 1, i));
    this.elapsed = 0;
    this.started = true;
    const first = !this.visited.has(this.index);
    this.finishAll(first ? this.index : -1);
    this.visited.add(this.index);
    this.els.forEach((e, k) => {
      e.classList.toggle('is-active', k === this.index);
      e.classList.remove('is-peek');
      e.style.transform = ''; e.style.transition = '';
      e.querySelectorAll<HTMLElement>('.band').forEach((b) => { b.style.transform = ''; b.style.transition = ''; });
      if (k !== this.index) bandsOut(e); // inactive slides wait with their art off-screen
    });
    const el = this.els[this.index];
    const def = this.o.slides[this.index];
    // Entrance and the scoreboard stamp run once, on the first visit. Going back never re-awards:
    // the scoreboard always shows the running total for this slide.
    this.scoreboard.show(!def.hideScoreboard);
    if (first) {
      el.classList.add('is-entered');
      const round = this.roundFor[this.index];
      // Until the stamp lands, show the score before this round, silently.
      if (round?.winner) this.scoreboard.set(this.index ? this.scores[this.index - 1] : { chatgpt: 0, claude: 0 }, undefined, false, false);
      else this.scoreboard.set(this.scores[this.index], round, true);
      const idx = this.index;
      if (!this.tls.has(idx)) this.tls.set(idx, buildEntrance(el, () => this.award(idx)));
      const tl = this.tls.get(idx)!;
      tl.eventCallback('onComplete', () => { if (this.tls.get(idx) === tl) { this.tls.delete(idx); tl.kill(); } });
      tl.play();
    } else {
      this.scoreboard.set(this.scores[this.index], this.roundFor[this.index], false);
      bandsWinner(el, false); // revisit: the winner's pigment is already grown
    }
    // Band art enters on every activation (unless a committed swipe already started it).
    bandsIn(el);
    this.o.app.dataset.slide = def.id;
    this.o.stage.dataset.bg = def.bg;
    document.documentElement.dataset.bg = def.bg;
    this.segs.forEach((seg, k) => seg.classList.toggle('is-filled', k <= this.index));
    // Idle band drift runs only on the active slide.
    this.els.forEach((e, k) => setDrift(e, k === this.index));
    this.o.stage.dispatchEvent(new CustomEvent('slide:enter', { detail: { index: this.index, id: def.id, first } }));
  }
  /** Finish a swipe that is still settling, so a fast next gesture builds on it instead of cancelling it. */
  private flushSettle() {
    clearTimeout(this.settling);
    const f = this.pendingSettle; this.pendingSettle = null;
    f?.();
  }
  next() { this.flushSettle(); if (this.index < this.o.slides.length - 1) this.goto(this.index + 1); }
  prev() { this.flushSettle(); if (this.index > 0) this.goto(this.index - 1); }
  replay() { this.finishAll(); this.visited.clear(); this.els.forEach((e) => { e.classList.remove('is-entered'); bandsWinner(e, false, false); }); this.goto(0); }

  /** Record mode only: advance on each slide's duration, hold the last frame. */
  private tick = (t: number) => {
    const dt = this.last ? Math.min(0.1, (t - this.last) / 1000) : 0;
    this.last = t;
    this.elapsed += dt;
    if (this.elapsed >= this.o.slides[this.index].duration && this.index < this.o.slides.length - 1) this.goto(this.index + 1);
    requestAnimationFrame(this.tick);
  };

  private interacted() { this.o.app.classList.add('has-interacted'); }

  private bind() {
    const { app, stage, record } = this.o;
    if (record) return; // record mode: no taps, no swipes, no keys
    let drag: { id: number; x: number; y: number; dx: number; on: boolean; k: number; trail: { x: number; t: number }[] } | null = null;
    const neighbor = (dx: number) => this.els[this.index + (dx < 0 ? 1 : -1)] ?? null;
    // Swipe parallax: the bands of the slide under the finger travel at 70% of the text's speed.
    const parallax = (slide: HTMLElement, dx: number, transition: string) => {
      if (reducedMotion()) return;
      slide.querySelectorAll<HTMLElement>('.band').forEach((b) => { b.style.transition = transition; b.style.transform = dx ? `translateX(${(-0.3 * dx).toFixed(1)}px)` : ''; });
    };

    const place = (dxScreen: number) => {
      const d = drag!; const cur = this.els[this.index]; const nb = neighbor(dxScreen);
      this.els.forEach((e) => { if (e !== cur && e !== nb) { e.classList.remove('is-peek'); e.style.transform = ''; } });
      const dx = (nb ? dxScreen : dxScreen * 0.25) / d.k; // rubber-band at the ends
      cur.style.transition = 'none'; cur.style.transform = `translateX(${dx}px)`;
      parallax(cur, dx, 'none');
      if (nb) { nb.classList.add('is-peek'); this.prime(this.els.indexOf(nb)); bandsOut(nb); nb.style.transition = 'none'; nb.style.transform = `translateX(${dx + (dxScreen < 0 ? 390 : -390)}px)`; }
    };

    const settle = (commit: boolean, dxScreen: number) => {
      const cur = this.els[this.index]; const nb = neighbor(dxScreen);
      const ms = reducedMotion() ? 0 : SETTLE_MS;
      const target = commit && nb ? (dxScreen < 0 ? -390 : 390) : 0;
      const ease = `transform ${ms}ms ${SETTLE_EASE}`;
      cur.style.transition = ease; cur.style.transform = `translateX(${target}px)`;
      parallax(cur, 0, ease);
      if (nb) { nb.style.transition = ease; nb.style.transform = `translateX(${commit ? 0 : dxScreen < 0 ? 390 : -390}px)`; }
      // A committed swipe: the old bands exit as the new ones enter, during the settle.
      if (commit && nb) { bandsExit(cur, ms / 1000); bandsIn(nb); }
      clearTimeout(this.settling);
      const from = this.index;
      this.pendingSettle = () => { this.o.stage.classList.remove('is-dragging'); this.goto(commit && nb ? from + (dxScreen < 0 ? 1 : -1) : from); };
      this.settling = window.setTimeout(() => this.flushSettle(), ms);
    };

    app.addEventListener('pointerdown', (e) => {
      this.interacted();
      this.flushSettle();
      this.suppressClick = false;
      if (!e.isPrimary) return;
      // Swipes may start anywhere, quotes and buttons included; a plain tap on those stays theirs.
      const k = stage.getBoundingClientRect().width / 390;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, on: false, k, trail: [{ x: e.clientX, t: e.timeStamp }] };
    });
    app.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.trail.push({ x: e.clientX, t: e.timeStamp });
      if (drag.trail.length > 8) drag.trail.shift();
      if (!drag.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; app.setPointerCapture?.(e.pointerId); stage.classList.add('is-dragging'); }
      if (drag.on) { drag.dx = dx; place(dx); }
    });
    app.addEventListener('pointerup', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if ((e.target as Element).closest('[data-interactive]') && !d.on) return;
      if (d.on) {
        this.suppressClick = true; // a drag that ends on a quote or button must not also click it
        // Flick speed over the last ~100 ms of movement, so a slow start does not hide a fast release.
        const recent = d.trail.filter((p) => e.timeStamp - p.t <= 100);
        const p0 = recent[0] ?? d.trail[d.trail.length - 1];
        const speed = Math.abs(e.clientX - p0.x) / Math.max(16, e.timeStamp - p0.t);
        settle(Math.abs(d.dx) >= SWIPE_PX || (speed > FLICK_SPEED && Math.abs(d.dx) > 12), d.dx);
        return;
      }
      const r = stage.getBoundingClientRect();
      if (e.clientX - r.left < r.width / 3) this.prev(); else this.next();
    });
    app.addEventListener('pointercancel', () => { if (drag?.on) settle(false, drag.dx); drag = null; });
    app.addEventListener('click', (e) => { if (this.suppressClick) { this.suppressClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
    app.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => {
      // Let focused controls handle Space and Enter themselves.
      if ((e.target as Element).closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); this.interacted(); this.next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); this.interacted(); this.prev(); }
    });
  }
}

/** A quote as a button that toggles blur (tap, click, Enter or Space). Never navigates. */
export function quoteToggle(content: HTMLElement, blurred: boolean, label: string): HTMLButtonElement {
  const b = h('button', { cls: 'quote-btn', type: 'button', 'data-interactive': '', 'aria-pressed': String(blurred) },
    content, h('span', { cls: 'sr-only' }, ` (${label}: press to blur or reveal)`)) as HTMLButtonElement;
  b.addEventListener('click', (e) => { e.stopPropagation(); b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
  return b;
}
