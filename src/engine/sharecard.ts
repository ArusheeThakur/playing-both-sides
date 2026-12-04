// Share card: 1080x1350 (4:5) PNG. Black stock, lime for ChatGPT, pink for Claude, cream type.
// Title, final score, verdict, both archetypes with illustrations, two headline stats, disclosure.
import type { Wrapped } from '../data/types';
import type { Score } from '../data/score';
import { verdict } from '../data/score';
import { archetype } from '../data/archetypes';
import { halftone, inkHex, type Ink } from './print';
import { numText } from './dom';
import { artUrl } from '../slides/s11';

const W = 1080, H = 1350, M = 80;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

async function tinted(id: string | null, ink: Ink, size: number): Promise<HTMLCanvasElement | null> {
  const img = (await loadImage(artUrl(id))) ?? (await loadImage(artUrl(null)));
  if (!img) return null;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0, size, size);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = inkHex(ink); x.fillRect(0, 0, size, size);
  return c;
}

function wrapText(x: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of text.split(/\s+/)) {
    const t = cur ? `${cur} ${w}` : w;
    if (cur && x.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}

export const verdictLine = (d: Wrapped, s: Score) => {
  const v = verdict(s);
  return v === 'complicated' ? 'It’s complicated.' : `${d.platforms[v].label} got more of you.`;
};

export async function drawShareCard(d: Wrapped, score: Score): Promise<HTMLCanvasElement> {
  await Promise.all(['900 150px Fraunces', '600 30px Fraunces', '400 100px Anton', '500 20px "IBM Plex Mono"', 'italic 900 40px Fraunces'].map((f) => document.fonts.load(f)));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!;
  const { chatgpt: g, claude: cl } = d.platforms;
  const mono = (size: number) => `500 ${size}px "IBM Plex Mono", monospace`;
  const lime = inkHex('lime'), pink = inkHex('pink'), cream = inkHex('cream');
  x.fillStyle = inkHex('black'); x.fillRect(0, 0, W, H);

  // Artwork (top corner): lime disc overprinted by a pink halftone disc, multiplied in their own layer.
  const art = document.createElement('canvas'); art.width = 520; art.height = 300;
  const ax = art.getContext('2d')!;
  ax.fillStyle = lime; ax.beginPath(); ax.arc(200, 150, 140, 0, Math.PI * 2); ax.fill();
  ax.globalCompositeOperation = 'multiply';
  const dots = halftone({ w: 280, h: 280, ink: 'pink', cell: 10, angle: 20, seed: 4, res: 1, draw: (g2) => {
    const gr = g2.createRadialGradient(140, 140, 0, 140, 140, 140); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,.35)');
    g2.fillStyle = gr; g2.beginPath(); g2.arc(140, 140, 140, 0, Math.PI * 2); g2.fill();
  } });
  ax.drawImage(dots, 230, 10, 280, 280);
  x.drawImage(art, W - 470, -80);

  x.fillStyle = cream; x.font = mono(22); x.fillText(`AN UNOFFICIAL ${d.year ?? ''} AI WRAPPED`, M, 96);
  x.font = '900 150px Fraunces'; x.fillStyle = lime; x.fillText('Playing', M - 6, 290);
  x.font = '400 170px Anton'; x.fillStyle = pink; x.fillText('BOTH', M, 450);
  x.font = 'italic 900 150px Fraunces'; x.fillStyle = cream; x.fillText('Sides', M + 330, 450);

  // Final score.
  x.textAlign = 'center';
  x.font = '400 260px Anton'; x.fillStyle = lime; x.fillText(String(score.chatgpt), W * 0.27, 760);
  x.fillStyle = pink; x.fillText(String(score.claude), W * 0.73, 760);
  x.fillStyle = cream; x.font = 'italic 900 56px Fraunces'; x.fillText('vs', W / 2, 680);
  x.font = mono(24); x.fillStyle = lime; x.fillText(g.label.toUpperCase(), W * 0.27, 810);
  x.fillStyle = pink; x.fillText(cl.label.toUpperCase(), W * 0.73, 810);
  x.fillStyle = cream; x.font = '900 60px Fraunces'; x.fillText(verdictLine(d, score), W / 2, 900);
  x.textAlign = 'left';

  // Archetypes.
  const col = async (p: typeof g, ink: Ink, left: number) => {
    const t = await tinted(p.archetype, ink, 130);
    if (t) x.drawImage(t, left, 960, 130, 130);
    x.fillStyle = inkHex(ink); x.font = '900 34px Fraunces';
    wrapText(x, archetype(p.archetype)?.title ?? 'Unclassified', 290).forEach((l, i) => x.fillText(l, left + 146, 994 + i * 38));
  };
  await col(g, 'lime', M); await col(cl, 'pink', 560);

  // Two headline stats.
  x.fillStyle = cream; x.font = mono(24);
  x.fillText(`PROMPTS   ${numText(g.totals.prompts, g.approximate)} VS ${numText(cl.totals.prompts, cl.approximate)}`, M, 1170);
  x.fillText(`AFTER DARK   ${numText(g.late_night_percent, g.approximate, 0, '%')} VS ${numText(cl.late_night_percent, cl.approximate, 0, '%')}`, M, 1210);

  // Disclosure.
  x.font = mono(18); x.globalAlpha = .85;
  wrapText(x, d.disclosure, W - 2 * M).forEach((l, i) => x.fillText(l, M, 1270 + i * 26));
  x.globalAlpha = 1;
  return c;
}
