// Slide entrances (stage 2, pass 1). GSAP core only.
// Rules: motion changes how things arrive, never where they end up; every tween ends on the static layout and
// clears its inline styles, so the CSS resting frame is the truth. Each slide's entrance plays once.
import { gsap } from 'gsap';
import { fmt } from './dom';

/** One shared ease and a small set of durations for the whole reel. CSS twin: --ease. */
export const EASE = 'power3.out';
export const D = { fast: 0.35, base: 0.6, count: 1.0, settle: 0.26, fade: 0.3 } as const;
const STAMP_EASE = 'back.out(2.2)'; // the one exception: the stamp's slight overshoot
const CLEAR = 'opacity,transform,clipPath';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Builds a paused entrance timeline for one slide. Creating it applies the pre-entrance state immediately
 * (fromTo renders its start values), so a slide peeking in during a swipe shows only its background.
 * `award` is called once the stamp lands (or once the content settles on slides without one).
 */
export function buildEntrance(slide: HTMLElement, award: () => void): gsap.core.Timeline {
  const q = <T extends Element = HTMLElement>(sel: string) => [...slide.querySelectorAll<T & HTMLElement>(sel)];
  const rm = reducedMotion();
  const tl = gsap.timeline({ paused: true, defaults: { ease: EASE, duration: rm ? D.fade : D.base } });
  const fade = (targets: Element[], at: number, stagger = rm ? 0.03 : 0.08) =>
    targets.length && tl.fromTo(targets, rm ? { opacity: 0 } : { opacity: 0, y: 14 }, { opacity: 1, ...(rm ? {} : { y: 0 }), stagger, clearProps: CLEAR }, at);

  // 1. Band art shifts in with the same ease and duration as the text, so art and type read as one motion.
  const art = q('.band > *');
  if (art.length) tl.fromTo(art, rm ? { opacity: 0 } : { opacity: 0, x: 28 }, { opacity: 1, ...(rm ? {} : { x: 0 }), stagger: rm ? 0.02 : 0.03, clearProps: CLEAR }, 0);

  // 2. Headline lines (and the title words on 01) rise in behind a soft mask that moves with them.
  const heads = [...q('.safe .headline .line, .safe .title > span'), ...q('.safe .headline').filter((h) => !h.querySelector('.line'))];
  if (heads.length) {
    tl.fromTo(heads,
      rm ? { opacity: 0 } : { opacity: 0, yPercent: 100, clipPath: 'inset(-30% -10% 130% -10%)' },
      { opacity: 1, ...(rm ? {} : { yPercent: 0, clipPath: 'inset(-30% -10% -30% -10%)' }), stagger: rm ? 0.03 : 0.08, clearProps: CLEAR }, 0.05);
  }

  // 3. Everything else in the safe zone fades up in reading order; "late" blocks wait for the stamp.
  const blocks = q('.safe > *').filter((e) => !e.matches('.headline, .title, .m-late'));
  const blocksAt = heads.length ? 0.3 : 0.1;
  fade(blocks, blocksAt);
  let end = blocksAt + (rm ? D.fade : D.base) + Math.max(0, blocks.length - 1) * (rm ? 0.03 : 0.08);

  // 4. Numbers count up to their exact final value: ChatGPT first, Claude a beat later.
  q('.safe .num[data-value]').forEach((el, k) => {
    const at = blocksAt + 0.05 + k * 0.25;
    end = Math.max(end, at + (rm ? 0 : D.count));
    if (rm) return; // reduced motion: the block fades in with its final value
    const val = el.querySelector('.num-val')!;
    const to = Number(el.dataset.value), digits = Number(el.dataset.digits ?? 0);
    const final = fmt(to, digits);
    el.style.minWidth = `${el.offsetWidth}px`; // lock the final width so nothing reflows while counting
    val.textContent = fmt(0, digits);
    const o = { v: 0 };
    tl.to(o, {
      v: to, duration: D.count,
      onUpdate: () => { val.textContent = fmt(o.v, digits); },
      onComplete: () => { val.textContent = final; el.style.minWidth = ''; },
    }, at);
  });

  // 5. Month tally (03) fills month by month.
  const marks = q('.tally-mark');
  if (marks.length) {
    const at = blocksAt + 0.15;
    tl.fromTo(marks, rm ? { opacity: 0 } : { opacity: 0, scale: 0.3 }, { opacity: 1, ...(rm ? {} : { scale: 1 }), duration: rm ? D.fade : D.fast, stagger: rm ? 0.02 : 0.05, clearProps: CLEAR }, at);
    end = Math.max(end, at + (rm ? D.fade : D.fast) + (marks.length - 1) * (rm ? 0.02 : 0.05));
  }

  // 6. Point stamp thumps onto the winner's side, then the scoreboard ticks up (award).
  const stamps = q('.point-stamp:not(.is-placeholder)');
  let at = end + 0.05;
  if (stamps.length) {
    if (rm) tl.fromTo(stamps, { opacity: 0 }, { opacity: 1, duration: D.fade, clearProps: CLEAR }, at);
    else {
      tl.fromTo(stamps, { opacity: 0, scale: 1.6, rotation: -11 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.45, ease: STAMP_EASE, clearProps: CLEAR }, at);
      tl.fromTo(stamps.map((s) => s.querySelector('.ps-ink')!), { x: -3, y: -3 }, { x: 0, y: 0, duration: D.fast, clearProps: CLEAR }, at + 0.12);
    }
    at += rm ? D.fade : 0.4;
  }
  tl.call(award, [], at);

  // 7. Winner slide: the losing side dims to its resting opacity, then the verdict, then the buttons.
  const losers = q('.is-loser');
  if (losers.length) tl.fromTo(losers, { opacity: 1 }, { opacity: 0.75, duration: D.fast, clearProps: 'opacity' }, at);
  const late = q('.m-late');
  if (late.length) { fade(late, at + 0.1); at += 0.1 + (rm ? D.fade : D.base) + (late.length - 1) * 0.08; }
  const last = q('.m-last');
  if (last.length) tl.fromTo(last, { opacity: 0 }, { opacity: 1, duration: rm ? D.fade : D.base, stagger: 0.08, clearProps: CLEAR }, Math.max(at, end) - (late.length ? 0 : 0.2));

  return tl;
}

/**
 * Idle drift for band shapes: each shape's inner SVG wanders a few px (and up to 2 degrees) on a 10 to 20 s loop.
 * Transform-only on its own layer. One timeline per slide, playing only while the slide is active.
 * Reduced motion: no drift at all.
 */
const drifts = new WeakMap<HTMLElement, gsap.core.Timeline>();
export function setDrift(slide: HTMLElement, on: boolean) {
  let tl = drifts.get(slide);
  if (!tl) {
    if (!on || reducedMotion()) return;
    tl = gsap.timeline({ paused: true });
    slide.querySelectorAll<SVGElement>('.band .pg > svg, .band .mark > svg').forEach((el, i) => {
      const k = (i * 7919) % 97 / 97; // stable per-shape variety
      const half = 5 + k * 5;          // yoyo: full loop = 2 x half = 10 to 20 s
      tl!.fromTo(el, { x: 0, y: 0, rotation: 0 }, {
        x: (k < 0.5 ? -1 : 1) * (3 + k * 5), y: (i % 2 ? -1 : 1) * (2 + (1 - k) * 4), rotation: (k - 0.5) * 4,
        duration: half, ease: 'sine.inOut', repeat: -1, yoyo: true,
      }, -k * half); // start mid-loop so shapes are out of phase
    });
    drifts.set(slide, tl);
  }
  if (on) tl.play(); else tl.pause();
}
export function killDrift(slide: HTMLElement) { drifts.get(slide)?.kill(); drifts.delete(slide); }
