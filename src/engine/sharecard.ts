// Share card: a 1080x1350 (4:5) PNG with title, final score, both archetypes, two headline stats and the disclosure.
import type { Wrapped } from '../data/types';
import type { Score } from '../data/score';
import { verdict } from '../data/score';
import { archetype } from '../data/archetypes';
import { halftone, inkHex, rng, type Ink } from './print';
import { numText } from './dom';
import { artUrl } from '../slides/s12';

const W = 1080, H = 1350;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

/** Line art tinted to one ink, like a riso pass. */
async function inkArt(id: string | null, ink: Ink, size: number): Promise<HTMLCanvasElement | null> {
  const img = (await loadImage(artUrl(id))) ?? (await loadImage(artUrl(null)));
  if (!img) return null;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0, size, size);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = inkHex(ink); x.fillRect(0, 0, size, size);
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
  await Promise.all(['900 150px Fraunces', '400 100px Anton', '500 20px "IBM Plex Mono"', 'italic 900 40px Fraunces'].map((f) => document.fonts.load(f)));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!;
  const { chatgpt: g, claude: cl } = d.platforms;
  const mono = (size: number) => `500 ${size}px "IBM Plex Mono", monospace`;
  const track = (t: string) => t.toUpperCase().split('').join(' ');

  x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  x.fillRect(0, 0, W, H);

  // Halftone half-sun, top right.
  const sun = halftone({ w: 520, h: 260, ink: 'pink', cell: 9, angle: 18, seed: 4, res: 2, draw: (g2, w, hh) => {
    const gr = g2.createRadialGradient(w / 2, hh, 0, w / 2, hh, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,.25)');
    g2.fillStyle = gr; g2.beginPath(); g2.arc(w / 2, hh, w / 2, Math.PI, 0); g2.fill();
  } });
  x.globalCompositeOperation = 'multiply';
  x.drawImage(sun, 600, 120, 520, 260);

  x.fillStyle = inkHex('black');
  x.font = mono(22); x.fillText(track(`An unofficial ${d.year ?? ''} AI wrapped`), 70, 92);

  // Title, overprinted.
  x.font = '900 168px Fraunces'; x.fillStyle = inkHex('teal'); x.fillText('Playing', 56, 268);
  x.font = '400 190px Anton'; x.fillStyle = inkHex('orange'); x.fillText('BOTH SIDES', 62, 430);

  // Final score.
  x.font = '400 330px Anton';
  x.fillStyle = inkHex('teal'); x.fillText(String(score.chatgpt), 70, 790);
  x.fillStyle = inkHex('orange'); x.textAlign = 'right'; x.fillText(String(score.claude), W - 70, 790);
  x.textAlign = 'center'; x.fillStyle = inkHex('black'); x.font = 'italic 900 64px Fraunces'; x.fillText('vs', W / 2, 700);
  x.font = mono(20); x.fillText(track('Final score'), W / 2, 760);
  x.textAlign = 'left'; x.fillText(track(g.label), 76, 830);
  x.textAlign = 'right'; x.fillText(track(cl.label), W - 76, 830); x.textAlign = 'left';
  x.font = '900 58px Fraunces'; x.textAlign = 'center'; x.fillText(verdictLine(d, score), W / 2, 912); x.textAlign = 'left';

  // Archetypes.
  const col = async (p: typeof g, ink: Ink, left: number) => {
    const a = archetype(p.archetype);
    const art = await inkArt(p.archetype, ink, 150);
    if (art) x.drawImage(art, left, 960, 150, 150);
    x.fillStyle = inkHex(ink); x.font = '900 38px Fraunces';
    wrapText(x, a?.title ?? 'The Unclassified', 290).forEach((l, i) => x.fillText(l, left + 168, 1000 + i * 40));
    x.fillStyle = inkHex('black'); x.font = mono(16);
    x.fillText(track(p.role ?? ''), left + 168, 1110);
  };
  await col(g, 'teal', 60); await col(cl, 'orange', 560);

  // Two headline stats.
  x.strokeStyle = inkHex('black'); x.lineWidth = 3;
  x.beginPath(); x.moveTo(60, 1160); x.lineTo(W - 60, 1160); x.stroke();
  x.font = mono(22); x.fillStyle = inkHex('black');
  x.fillText(track(`Prompts  ${numText(g.totals.prompts, g.approximate)} vs ${numText(cl.totals.prompts, cl.approximate)}`), 60, 1206);
  x.fillText(track(`Late night  ${numText(g.late_night_percent, g.approximate, 0, '%')} vs ${numText(cl.late_night_percent, cl.approximate, 0, '%')}`), 60, 1246);

  // Disclosure.
  x.font = mono(15);
  wrapText(x, d.disclosure, W - 120).forEach((l, i) => x.fillText(l, 60, 1294 + i * 22));

  // Grain.
  x.globalCompositeOperation = 'multiply';
  const r = rng(13), n = x.createImageData(W, H);
  for (let i = 0; i < n.data.length; i += 4) { const v = 225 + r() * 30; n.data[i] = v; n.data[i + 1] = v - 2; n.data[i + 2] = v - 6; n.data[i + 3] = 40; }
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d')!.putImageData(n, 0, 0);
  x.drawImage(tmp, 0, 0);
  x.globalCompositeOperation = 'source-over';
  return c;
}
