// 08 Final_Final_v27: a tower of file names, each larger and darker, overprint piling up. Inks purple, orange.
import type { SlideDef } from '../engine/reel';
import { h, lines, numText } from '../engine/dom';
import { metaStrip, slideEl, tag } from './common';
import './s08.css';

export const s08: SlideDef = {
  id: '08', title: 'Final_Final_v27', duration: 4, inks: ['purple', 'orange'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const names = ['final', 'final_final', ...Array.from({ length: 26 }, (_, i) => `final_final_v${i + 2}`)];
    // Sizes grow geometrically so the stack fills the stage height; lines overlap more as they grow.
    const top = 150, bottom = 40, avail = ctx.H - top - bottom;
    const n = names.length, k = 1.088, lh = 0.74;
    const base = avail / (lh * (Math.pow(k, n) - 1) / (k - 1));
    let y = top;
    const tower = h('ol', { cls: 's08-tower grotesk', anim: 'tower' }, ...names.map((name, i) => {
      const size = base * Math.pow(k, i);
      const el = h('li', {
        cls: `s08-file ink ${i % 2 ? 'c-orange' : 'c-purple'} ${i > n - 6 ? 'ink--patchy' : ''}`,
        style: `top:${y.toFixed(1)}px;font-size:${size.toFixed(1)}px;opacity:${(0.32 + 0.68 * (i / (n - 1)) ** 1.4).toFixed(2)}`,
        anim: `file-${i + 1}`,
      }, name);
      y += size * lh;
      return el;
    }));
    const rate = (p: typeof g, id: 'chatgpt' | 'claude') => h('div', { cls: 's08-rate', anim: `rate-${id}` },
      h('span', { cls: 'mono' }, tag(id, `tag-${id}`), ` ${p.label}`),
      h('b', { cls: 'serif' }, numText(p.feedback.revision_rate_percent, p.approximate, 2, '%')),
      h('span', { cls: 'mono' }, `${numText(p.feedback.revisions, p.approximate)} revisions`));
    return slideEl(ctx,
      tower,
      h('div', { cls: 's08-rates', anim: 'rates' }, h('p', { cls: 'mono s08-rates-head' }, 'Revision rate'), rate(g, 'chatgpt'), rate(c, 'claude')),
      h('p', { cls: 's08-line serif italic ink c-purple', anim: 'line' }, ...lines(['You and the word', '“final” have a', 'complicated', 'relationship.'], 'line')),
      metaStrip(ctx, this, { style: 'left:22px;top:84px', extra: ['Point round'] }),
    );
  },
};
