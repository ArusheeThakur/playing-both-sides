// 12 And the Winner Is... Black. The scoreboard becomes the poster.
import type { SlideDef } from '../engine/reel';
import { h, num } from '../engine/dom';
import { verdict } from '../data/score';
import { disc, ht, star } from '../engine/art';
import { drawShareCard, verdictLine } from '../engine/sharecard';
import { duo, headline, poster, sideLabel, stamped } from './common';

export const s12: SlideDef = {
  id: '12', title: 'And the Winner Is...', duration: 6, bg: 'black', hideScoreboard: true,
  build(ctx) {
    const d = ctx.data, s = ctx.finalScore;
    const win = verdict(s);
    // Winner gets the stamp; the losing side rests slightly dimmed (still above contrast minimums).
    const side = (id: 'chatgpt' | 'claude') => stamped(win, id, h('div', { cls: `stat stat--${id}${win !== 'complicated' && win !== id ? ' is-loser' : ''}`, anim: `final-${id}` },
      num(s[id], false, { cls: `stat-num side-${id} is-display`, anim: `final-score-${id}` }),
      sideLabel(id, d.platforms[id].label)));
    let blobUrl = '';
    drawShareCard(d, s).then((c) => c.toBlob((b) => { if (b) blobUrl = URL.createObjectURL(b); }, 'image/png'));
    const button = (label: string, cls: string, fn: () => void, anim: string) => {
      const b = h('button', { cls: `btn ${cls} ui-only m-last`, type: 'button', anim, 'data-interactive': '' }, label);
      b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
      return b;
    };
    const save = () => {
      if (!blobUrl) return;
      const a = document.createElement('a'); a.href = blobUrl; a.download = `playing-both-sides-${d.year ?? 'wrapped'}.png`; a.click();
    };
    const rays = ht(390, 200, 'lime', { left: 0, top: 0 }, (x, w, hh) => {
      for (let i = 0; i < 18; i++) { const a0 = (i / 18) * Math.PI * 2, a1 = a0 + Math.PI / 18; x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.moveTo(w / 2, hh + 40); x.arc(w / 2, hh + 40, 400, a0, a1); x.closePath(); x.fill(); }
    }, { cell: 6, anim: 'rays' });
    return poster(ctx, {
      css: '',
      top: [rays, star(26, 'pink', { left: 30, top: -50 }, 0), disc(40, 'pink', { right: 40, top: 30 }), star(18, 'cream', { right: 100, top: 10 }, 20)],
      bottom: [star(46, 'pink', { left: 14, top: 10 }, 12), star(30, 'lime', { right: 18, top: 16 }, -14), disc(22, 'lime', { left: 74, top: 18 })],
      content: [
        headline(['And the winner is...']),
        duo(side('chatgpt'), side('claude'), 'row', 150),
        h('p', { cls: 'verdict m-late', anim: 'verdict' }, verdictLine(d, s)),
        h('p', { cls: 'caption m-late', anim: 'caption' }, 'More of you, not better.'),
      ],
      footer: h('div', { cls: 'actions', anim: 'actions' },
        button('Save card', '', save, 'btn-save'),
        button('Replay', 'btn--ghost', () => document.dispatchEvent(new CustomEvent('reel:replay')), 'btn-replay')),
    });
  },
};
