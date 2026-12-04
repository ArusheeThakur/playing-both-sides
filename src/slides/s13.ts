// 13 And the Winner Is...: the scoreboard becomes the poster. Inks yellow, pink, black with the side colors.
import type { SlideDef } from '../engine/reel';
import { h, lines } from '../engine/dom';
import { halftone } from '../engine/print';
import { tally } from '../engine/scoreboard';
import { verdict } from '../data/score';
import { drawShareCard, verdictLine } from '../engine/sharecard';
import { metaStrip, slideEl } from './common';
import './s13.css';

export const s13: SlideDef = {
  id: '13', title: 'And the Winner Is...', duration: 5, inks: ['yellow', 'pink', 'black', 'teal', 'orange'], hideScoreboard: true,
  build(ctx) {
    const d = ctx.data, s = ctx.finalScore, v = verdict(s);
    const rays = halftone({
      w: 540, h: ctx.H, ink: 'yellow', cell: 8, angle: 10, seed: 13, anim: 'rays',
      draw: (x, w, hh) => {
        const cx = v === 'claude' ? w * 0.74 : v === 'chatgpt' ? w * 0.26 : w / 2, cy = 330;
        const fade = x.createRadialGradient(cx, cy, 60, cx, cy, 560);
        fade.addColorStop(0, 'rgba(0,0,0,.95)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = fade;
        for (let i = 0; i < 28; i++) {
          const a0 = (i / 28) * Math.PI * 2, a1 = a0 + Math.PI / 28;
          x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 700, a0, a1); x.closePath(); x.fill();
        }
        const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 160);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 160, 0, Math.PI * 2); x.fill();
      },
    });
    rays.classList.add('s13-rays');
    const side = (id: 'chatgpt' | 'claude', ink: string) => h('div', { cls: `s13-side s13-side--${id}`, anim: `final-${id}` },
      h('span', { cls: 'mono s13-label' }, d.platforms[id].label),
      h('b', { cls: `grotesk ink ink--patchy c-${ink} s13-score`, anim: `final-score-${id}` }, String(s[id])),
      h('span', { cls: 's13-tally' }, tally(s[id], ink, `final-tally-${id}`)));
    const preview = h('img', { cls: 's13-preview', alt: 'Share card preview', anim: 'share-card' }) as HTMLImageElement;
    let blobUrl = '';
    drawShareCard(d, s).then((canvas) => canvas.toBlob((b) => { if (b) { blobUrl = URL.createObjectURL(b); preview.src = blobUrl; } }, 'image/png'));
    const button = (label: string, fn: () => void, anim: string) => {
      const b = h('button', { cls: 's13-btn mono ui-only', type: 'button', anim, 'data-interactive': '' }, label);
      b.addEventListener('pointerup', (e) => { e.stopPropagation(); fn(); });
      return b;
    };
    const save = () => {
      if (!blobUrl) return;
      const a = document.createElement('a');
      a.href = blobUrl; a.download = `playing-both-sides-${d.year ?? 'wrapped'}.png`; a.click();
    };
    return slideEl(ctx,
      rays,
      h('h2', { cls: 's13-head serif', anim: 'headline' }, ...lines(['And the', 'winner is...'], 'headline')),
      side('chatgpt', 'teal'), side('claude', 'orange'),
      h('div', { cls: `s13-stamp s13-stamp--${v} ink c-pink rough`, anim: 'stamp' }, h('span', { cls: 'grotesk' }, v === 'complicated' ? 'Tie' : 'Winner')),
      h('p', { cls: 's13-verdict serif', anim: 'verdict' }, ...lines(verdictLine(d, s).split(/(?<=got)\s+/), 'verdict')),
      h('p', { cls: 's13-note mono', anim: 'note' }, 'A point means this one got more of you,', h('br'), 'not that it is better.'),
      preview,
      h('div', { cls: 's13-actions', anim: 'actions' },
        button('Save card', save, 'btn-save'),
        button('Replay', () => document.dispatchEvent(new CustomEvent('reel:replay')), 'btn-replay')),
      h('p', { cls: 's13-disclosure mono', anim: 'disclosure' }, d.disclosure),
      metaStrip(ctx, this, { style: 'left:22px;top:22px', extra: ['Final'] }),
    );
  },
};
