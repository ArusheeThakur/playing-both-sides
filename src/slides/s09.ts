// 09 The Cheating Receipts: a long thermal receipt, rotated and cropped, with a pink stamp. Inks black, pink, a little blue.
import type { SlideDef } from '../engine/reel';
import { h, lines, numText } from '../engine/dom';
import { metaStrip, slideEl } from './common';
import './s09.css';

const mmss = (s: number | null) => (s === null ? '—' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);

export const s09: SlideDef = {
  id: '09', title: 'The Cheating Receipts', duration: 4, inks: ['black', 'pink', 'blue'],
  build(ctx) {
    const { shared: s, platforms: { chatgpt: g, claude: c } } = ctx.data;
    const approx = g.approximate || c.approximate;
    const switches = s.same_hour_switches, fastest = s.fastest_switch_seconds;
    const row = (label: string, value: string, anim: string) => h('li', { cls: 's09-row', anim }, h('span', {}, label), h('i', {}), h('b', {}, value));
    const barcode = h('div', { cls: 's09-barcode', anim: 'barcode' });
    let seed = 7;
    for (let i = 0; i < 46; i++) { seed = (seed * 9301 + 49297) % 233280; barcode.append(h('i', { style: `width:${1 + (seed % 4)}px` })); }
    const receipt = h('div', { cls: 's09-receipt', anim: 'receipt' },
      h('p', { cls: 's09-store grotesk', anim: 'receipt-store' }, 'Both Sides', h('br'), 'Convenience'),
      h('p', { cls: 's09-meta mono' }, `Open 24h · ${ctx.data.year ?? ''}`, h('br'), 'Cashier: your browser tabs'),
      h('hr'),
      h('ol', { cls: 's09-rows mono', anim: 'receipt-rows' },
        row('Same-hour switches', numText(switches, approx), 'row-switches'),
        row('Fastest switch', fastest === null ? '—' : `${approx ? '~' : ''}${mmss(fastest)}`, 'row-fastest'),
        row(`1x ${g.label} answer`, 'used', 'row-chatgpt'),
        row(`1x ${c.label} answer`, 'used', 'row-claude'),
        row('Loyalty points', '0.00', 'row-loyalty'),
      ),
      h('hr'),
      h('div', { cls: 's09-total', anim: 'receipt-total' }, h('span', { cls: 'mono' }, 'Total switches'), h('b', { cls: 'grotesk' }, numText(switches, approx))),
      h('hr'),
      h('p', { cls: 's09-thanks mono' }, 'Thank you for shopping around', h('br'), 'No refunds on second opinions'),
      barcode,
      h('p', { cls: 's09-meta mono' }, '0000 2026 1337 0043'),
    );
    const caught = switches !== null;
    return slideEl(ctx,
      h('div', { cls: 's09-receipt-wrap', anim: 'receipt-wrap' }, receipt),
      h('div', { cls: 's09-fast', anim: 'fastest' },
        h('b', { cls: 'serif ink c-blue', anim: 'fastest-num' }, fastest === null ? '?' : String(Math.round(fastest))),
        h('span', { cls: 'mono' }, 'Seconds. Fastest switch', h('br'), `from one AI to the other`)),
      h('h2', { cls: 's09-head serif ink c-black', anim: 'headline' }, ...lines(['The', 'Cheating', 'Receipts'], 'headline')),
      h('div', { cls: 's09-stamp ink c-pink rough', anim: 'stamp' },
        h('span', { cls: 'mono' }, caught ? 'Same hour' : 'Receipt'),
        h('b', { cls: 'grotesk' }, caught ? 'Caught' : 'Pending'),
        h('span', { cls: 'mono' }, caught ? `${numText(switches, approx)} times` : 'Unverified')),
      metaStrip(ctx, this, { style: 'right:14px;bottom:20px', vertical: true }),
    );
  },
};
