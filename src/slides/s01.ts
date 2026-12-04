// 01 Playing Both Sides: magazine cover. Inks teal, orange, pink.
import type { SlideDef } from '../engine/reel';
import { h, lines } from '../engine/dom';
import { halftone } from '../engine/print';
import { metaStrip, slideEl } from './common';
import './s01.css';

export const s01: SlideDef = {
  id: '01', title: 'Playing Both Sides', duration: 3, inks: ['teal', 'orange', 'pink'],
  build(ctx) {
    const d = ctx.data;
    const words = d.title.split(/\s+/);
    const [w1, w2, ...rest] = words.length >= 3 ? words : ['Playing', 'Both', 'Sides'];
    const sun = halftone({
      w: 520, h: 260, ink: 'pink', cell: 7, angle: 18, seed: 11, anim: 'sun',
      draw: (g, w, hh) => {
        const gr = g.createRadialGradient(w / 2, hh, 0, w / 2, hh, w / 2);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.62)'); gr.addColorStop(1, 'rgba(0,0,0,.28)');
        g.fillStyle = gr; g.beginPath(); g.arc(w / 2, hh, w / 2, Math.PI, 0); g.fill();
      },
    });
    sun.classList.add('s01-sun');
    return slideEl(ctx,
      sun,
      h('h1', { cls: 's01-title', anim: 'title' },
        h('span', { cls: 's01-playing serif ink ink--patchy c-teal', anim: 'title-playing' }, ...lines([w1], 'playing')),
        h('span', { cls: 's01-both grotesk ink ink--patchy c-orange', anim: 'title-both' }, ...lines([w2], 'both')),
        h('span', { cls: 's01-sides serif ink ink--patchy c-teal', anim: 'title-sides' }, ...lines([rest.join(' ')], 'sides')),
      ),
      h('p', { cls: 's01-kicker mono c-black', anim: 'kicker' }, `An unofficial ${d.year ?? ''} wrapped`.replace('  ', ' '), h('br'), 'ChatGPT vs Claude'),
      h('p', { cls: 's01-tagline serif italic ink c-pink', anim: 'tagline' }, ...lines(['Two AIs.', 'One questionable', 'human.'], 'tagline')),
      h('i', { cls: 's01-star ink c-pink grotesk', anim: 'star' }, '*'),
      h('footer', { cls: 's01-disclosure mono', anim: 'disclosure' }, d.disclosure),
      metaStrip(ctx, this, { style: 'right:12px;top:96px', vertical: true, extra: [`Issue ${d.year ?? ''}`] }),
    );
  },
};
