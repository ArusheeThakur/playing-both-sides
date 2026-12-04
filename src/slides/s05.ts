// 05 Neither of Us Sleeps: blue night field, a cropped 24-hour halftone sunburst clock. Inks blue, pink (+ teal/orange tags).
import type { SlideDef } from '../engine/reel';
import { h, lines, num, svg } from '../engine/dom';
import { halftone } from '../engine/print';
import { metaStrip, slideEl, tag } from './common';
import './s05.css';

/** "01:00-02:00" -> 1.5 (midpoint hour), or null. */
export function peakHour(s: string | null): number | null {
  const m = s && /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/.exec(s);
  if (!m) return null;
  const a = Number(m[1]) + Number(m[2]) / 60;
  let b = Number(m[3]) + Number(m[4]) / 60;
  if (b <= a) b += 24;
  return ((a + b) / 2) % 24;
}

export const s05: SlideDef = {
  id: '05', title: 'Neither of Us Sleeps', duration: 4, inks: ['blue', 'pink'],
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    // Clock sized to the stage height, cropped by the right edge.
    const R = Math.round(Math.min(300, (ctx.H - 430) / 2)), CX = 330, CY = 74 + R;
    const statTop = CY + R + 44;
    const numSize = Math.round(Math.min(186, Math.max(128, ctx.H - statTop - 250)));
    const D = R * 2 + 40;
    const burst = halftone({
      w: D, h: D, ink: 'pink', cell: 7, angle: 15, seed: 5, anim: 'sunburst',
      draw: (x) => {
        const o = D / 2;
        for (let i = 0; i < 24; i++) {
          const a0 = (i / 24) * Math.PI * 2 - Math.PI / 2, a1 = a0 + (Math.PI * 2) / 24;
          const night = i < 5 || i >= 22;
          const gr = x.createRadialGradient(o, o, 0, o, o, R);
          gr.addColorStop(0, `rgba(0,0,0,${i % 2 ? 1 : 0.5})`);
          gr.addColorStop(1, `rgba(0,0,0,${night ? (i % 2 ? 0.75 : 0.45) : i % 2 ? 0.3 : 0.05})`);
          x.fillStyle = gr;
          x.beginPath(); x.moveTo(o, o); x.arc(o, o, R, a0, a1); x.closePath(); x.fill();
        }
      },
    });
    burst.classList.add('s05-burst');
    burst.style.left = `${CX - D / 2}px`; burst.style.top = `${CY - D / 2}px`;

    // Hour labels and hands on a 24-hour dial (00 at the top, clockwise).
    const dial = svg('svg', { cls: 's05-dial', width: 540, height: CY + R + 40, viewBox: `0 0 540 ${CY + R + 40}`, anim: 'dial' });
    for (let hr = 0; hr < 24; hr += 3) {
      const a = (hr / 24) * Math.PI * 2;
      const t = svg('text', { x: CX + Math.sin(a) * (R + 20), y: CY - Math.cos(a) * (R + 20) + 4, 'text-anchor': 'middle', cls: 'mono s05-hour' });
      t.textContent = String(hr).padStart(2, '0');
      dial.append(t);
    }
    const hand = (hour: number | null, ink: string, id: string, len: number) => {
      if (hour === null) return;
      const a = (hour / 24) * Math.PI * 2;
      dial.append(svg('line', { x1: CX, y1: CY, x2: CX + Math.sin(a) * len, y2: CY - Math.cos(a) * len, stroke: 'currentColor', 'stroke-width': 9, 'stroke-linecap': 'round', cls: `ink c-${ink} rough`, anim: `hand-${id}` }));
    };
    const hg = peakHour(g.peak_hour_local), hc = peakHour(c.peak_hour_local);
    // Hands sit on paper-colored knockouts so teal and orange stay true on the blue night.
    const knock = (hour: number | null, len: number) => {
      if (hour === null) return;
      const a = (hour / 24) * Math.PI * 2;
      dial.append(svg('line', { x1: CX, y1: CY, x2: CX + Math.sin(a) * len, y2: CY - Math.cos(a) * len, stroke: 'var(--paper)', 'stroke-width': 17, 'stroke-linecap': 'round', cls: 'rough' }));
    };
    knock(hg, R * 0.84); knock(hc, R * 0.7);
    hand(hg, 'teal', 'chatgpt', R * 0.84); hand(hc, 'orange', 'claude', R * 0.7);
    dial.append(svg('circle', { cx: CX, cy: CY, r: 12, fill: 'var(--paper)' }));

    const stat = (p: typeof g, id: 'chatgpt' | 'claude') => h('div', { cls: `s05-stat s05-stat--${id}`, anim: `stat-${id}`, style: `top:${statTop + (id === 'claude' ? numSize * 0.42 : 0)}px;--num:${numSize}px` },
      h('div', { cls: 's05-num serif', anim: `num-${id}` },
        num(p.late_night_percent, p.approximate, { suffix: '%', cls: 's05-num-knock' }),
        num(p.late_night_percent, p.approximate, { suffix: '%', cls: 's05-num-screen ink c-pink' })),
      h('p', { cls: 's05-label mono' }, tag(id, `tag-${id}`), `${p.label}: late-night share`, h('br'), `Peak ${p.peak_hour_local ?? 'unknown'}`));

    return slideEl(ctx,
      h('div', { cls: 's05-field ink ink--patchy fill c-blue', anim: 'field-blue' }),
      h('div', { cls: 's05-face', style: `left:${CX - R - 34}px;top:${CY - R - 34}px;width:${2 * R + 68}px;height:${2 * R + 68}px`, anim: 'clock-face' }),
      burst, dial,
      stat(g, 'chatgpt'), stat(c, 'claude'),
      h('p', { cls: 's05-line serif italic c-paper', anim: 'line' }, ...lines(['Circadian rhythm', 'has left the chat.'], 'line')),
      metaStrip(ctx, this, { style: 'left:22px;right:22px;bottom:14px;color:var(--paper)', extra: ['Point round', '24h dial'] }),
    );
  },
};
