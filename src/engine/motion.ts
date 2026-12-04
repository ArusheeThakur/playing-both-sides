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

  // 1. Band art is not part of this once-only timeline: it enters on every activation (bandsIn) and plays alongside.

  // 2. Headline lines (and the title words on 01) rise in behind a soft mask that moves with them.
  const heads = [...q('.safe .headline .line, .safe .title > span'), ...q('.safe .headline').filter((h) => !h.querySelector('.line'))];
  if (heads.length) {
    tl.fromTo(heads,
      rm ? { opacity: 0 } : { opacity: 0, yPercent: 100, clipPath: 'inset(-30% -10% 130% -10%)' },
      { opacity: 1, ...(rm ? {} : { yPercent: 0, clipPath: 'inset(-30% -10% -30% -10%)' }), stagger: rm ? 0.03 : 0.08, clearProps: CLEAR }, 0.05);
  }

  // 3. Everything else in the safe zone fades up in reading order; "late" blocks wait for the stamp.
  const blocks = q('.safe > *').filter((e) => !e.matches('.headline, .title, .m-late, .m-last'));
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

// ---------------------------------------------------------------------------------------------------------------
// Band art. Shapes enter on every activation (from off-screen, outward edge first), exit the way they came when a
// swipe commits, and the round winner's pigment grows a touch after the stamp. Transform only; reduced motion: static.

const bandKids = (slide: HTMLElement, band: 'top' | 'bottom') => [...slide.querySelectorAll<HTMLElement>(`.band--${band} > *`)];
/**
 * Per-shape distance that just clears the physical screen edge (bleed included), so every shape starts moving the
 * moment the entrance begins. Read from the inline placement, which is valid even while the slide is hidden.
 */
function offscreen(slide: HTMLElement) {
  const st = slide.parentElement?.style;
  const num = (k: string) => parseFloat(st?.getPropertyValue(k) ?? '') || 0;
  const H = num('--stage-h') || 693, bt = num('--bleed-t'), bb = num('--bleed-b');
  return (el: HTMLElement, top: boolean) => {
    const y = parseFloat(el.style.top) || 0, h = parseFloat(el.style.height) || 0.2 * H, pad = 8 + h * 0.08;
    return top ? -(y + h + bt + pad) : 0.2 * H - y + bb + pad;
  };
}

/** Park a slide's band art off-screen (a peeking or inactive slide waits there for its entrance). */
export function bandsOut(slide: HTMLElement) {
  if (reducedMotion() || slide.dataset.bands === 'out') return;
  const off = offscreen(slide), top = bandKids(slide, 'top'), bottom = bandKids(slide, 'bottom');
  gsap.killTweensOf([...top, ...bottom], 'y');
  gsap.set(top, { y: (_: number, el: HTMLElement) => off(el, true) }); gsap.set(bottom, { y: (_: number, el: HTMLElement) => off(el, false) });
  slide.dataset.bands = 'out';
}

/** Slide the band art in from off-screen with the shared ease, staggered. */
export function bandsIn(slide: HTMLElement) {
  if (reducedMotion() || slide.dataset.bands === 'in') return;
  bandsOut(slide);
  const kids = [...bandKids(slide, 'top'), ...bandKids(slide, 'bottom')];
  gsap.to(kids, { y: 0, duration: D.base, ease: EASE, stagger: { each: 0.04, from: 'random' }, overwrite: 'auto' });
  slide.dataset.bands = 'in';
}

/** The outgoing slide's art leaves the way it came (top up, bottom down) over the swipe settle. */
export function bandsExit(slide: HTMLElement, seconds: number = D.settle) {
  if (reducedMotion() || slide.dataset.bands === 'out') return;
  const off = offscreen(slide), top = bandKids(slide, 'top'), bottom = bandKids(slide, 'bottom');
  gsap.to(top, { y: (_: number, el: HTMLElement) => off(el, true), duration: seconds, ease: 'power2.in', overwrite: 'auto' });
  gsap.to(bottom, { y: (_: number, el: HTMLElement) => off(el, false), duration: seconds, ease: 'power2.in', overwrite: 'auto' });
  slide.dataset.bands = 'out';
}

/** Winner pigment grows 6%, loser shrinks 5% (anchored at the inner edge in CSS). `on: false` resets. */
export function bandsWinner(slide: HTMLElement, animate: boolean, on = true) {
  if (reducedMotion()) return;
  const win = slide.querySelectorAll('.band [data-side="win"]'), lose = slide.querySelectorAll('.band [data-side="lose"]');
  if (!win.length && !lose.length) return;
  const set = (t: NodeListOf<Element>, scale: number) => {
    if (!t.length) return;
    if (animate) gsap.to(t, { scale, duration: D.base, ease: EASE, overwrite: 'auto' }); else gsap.set(t, { scale });
  };
  set(win, on ? 1.06 : 1); set(lose, on ? 0.95 : 1);
}

/**
 * Idle drift: each shape's inner SVG floats a few px on its own 12 to 24 s loop, with a slight rotation and a separate,
 * slower scale breath. Halftone screens also shift phase (less than one dot cell) so the texture shimmers; the band
 * dissolve only slides its dots sideways. One timeline per slide, playing only while the slide is active.
 * Reduced motion: no drift at all.
 */
const drifts = new WeakMap<HTMLElement, gsap.core.Timeline>();
export function setDrift(slide: HTMLElement, on: boolean) {
  let tl = drifts.get(slide);
  if (!tl) {
    if (!on || reducedMotion()) return;
    const t = gsap.timeline({ paused: true });
    const loop = { ease: 'sine.inOut', repeat: -1, yoyo: true } as const;
    slide.querySelectorAll<SVGElement>('.band .pg:not(.pg--dissolve) > svg, .band .mark > svg').forEach((el, i) => {
      const k = ((i * 7919) % 97) / 97, k2 = ((i * 104729) % 89) / 89; // stable per-shape variety
      const half = 6 + k * 6; // yoyo: full loop = 12 to 24 s
      t.fromTo(el, { x: 0, y: 0, rotation: 0 }, {
        x: (k < 0.5 ? -1 : 1) * (3 + k * 4), y: (i % 2 ? -1 : 1) * (2 + (1 - k) * 3), rotation: (k - 0.5) * 3, duration: half, ...loop,
      }, -k * half); // start mid-loop so shapes are out of phase
      const halfS = 7 + k2 * 5;
      t.fromTo(el, { scale: 1 }, { scale: k2 < 0.5 ? 1.012 : 0.988, duration: halfS, ...loop }, -k2 * halfS);
    });
    slide.querySelectorAll<SVGGElement>('.band .ht').forEach((g, i) => {
      const cell = Number(g.dataset.cell) || 8, k = ((i * 6007) % 83) / 83, half = 6 + k * 6;
      t.fromTo(g, { x: 0, y: 0 }, { x: cell * (0.4 + 0.4 * k), y: cell * (0.5 - 0.3 * k), duration: half, ...loop }, -k * half);
    });
    slide.querySelectorAll<SVGElement>('.band .pg--dissolve > svg').forEach((el, i) => {
      const half = 8 + i * 2;
      t.fromTo(el, { x: 0 }, { x: 9 * (i % 2 ? -0.5 : 0.5), duration: half, ...loop }, -half / 3);
    });
    drifts.set(slide, (tl = t));
  }
  if (on) tl.play(); else tl.pause();
}
export function killDrift(slide: HTMLElement) { drifts.get(slide)?.kill(); drifts.delete(slide); }
