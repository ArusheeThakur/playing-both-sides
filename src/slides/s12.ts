// 12 And the Winner Is... Black. The scoreboard becomes the poster.
import type { SlideDef } from '../engine/reel';
import { h, num } from '../engine/dom';
import { verdict } from '../data/score';
import { drawShareCard, verdictLine } from '../engine/sharecard';
import { duo, headline, poster, sideLabel, stamped, bands } from './common';

/** One share card per page load (the data never changes), shared across rebuilds. */
let card: Promise<string> | null = null;

export const s12: SlideDef = {
  id: '12', title: 'And the Winner Is...', duration: 6, bg: 'black', hideScoreboard: true,
  build(ctx) {
    const d = ctx.data, s = ctx.finalScore;
    const win = verdict(s);
    // Winner gets the stamp; the losing side rests slightly dimmed (still above contrast minimums).
    const side = (id: 'chatgpt' | 'claude') => stamped(win, id, h('div', { cls: `stat stat--${id}${win !== 'complicated' && win !== id ? ' is-loser' : ''}`, anim: `final-${id}` },
      num(s[id], false, { cls: `stat-num side-${id} is-display`, anim: `final-score-${id}` }),
      sideLabel(id, d.platforms[id].label)));
    // The share card is drawn lazily: in idle time after the viewer first interacts (never in record mode), or on
    // first Save, so drawing and PNG encoding never compete with slide 01's load.
    const ensureCard = () => (card ??= drawShareCard(d, s).then((c) =>
      new Promise<string>((res) => c.toBlob((b) => res(b ? URL.createObjectURL(b) : ''), 'image/png'))));
    if (!ctx.record) {
      const warm = () => setTimeout(() => (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 0)))(() => void ensureCard()), 1500);
      document.addEventListener('pointerdown', warm, { once: true });
      document.addEventListener('keydown', warm, { once: true });
    }
    const button = (label: string, cls: string, fn: () => void, anim: string) => {
      const b = h('button', { cls: `btn ${cls} ui-only m-last`, type: 'button', anim, 'data-interactive': '' }, label);
      b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
      return b;
    };
    const save = () => {
      void ensureCard().then((url) => {
        if (!url) return;
        const a = document.createElement('a'); a.href = url; a.download = `playing-both-sides-${d.year ?? 'wrapped'}.png`; a.click();
      });
    };
    const art = bands(ctx, { seed: 12, kinds: ['disc', 'dots', 'blob', 'stripes'] }, win);
    return poster(ctx, {
      css: '',
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['And the winner is...']),
        duo(side('chatgpt'), side('claude'), 'row', 150),
        h('p', { cls: 'verdict m-late', anim: 'verdict' }, verdictLine(d, s)),
      ],
      footer: h('div', { cls: 'actions', anim: 'actions' },
        button('Save card', '', save, 'btn-save'),
        button('Replay', 'btn--ghost', () => document.dispatchEvent(new CustomEvent('reel:replay')), 'btn-replay')),
    });
  },
};
