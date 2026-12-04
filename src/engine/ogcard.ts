// Open Graph image (1200x630), drawn in code in the reel's riso style: pigment-field shapes from the same generator
// as the bands (multiplied, with ink grain), the title and a "4 vs 2" scoreboard from the data.
// Not imported by the app. `npm run og` loads it on the dev server and writes public/og-image.png.
import type { Wrapped } from '../data/types';
import type { Score } from '../data/score';
import { inkHex, rng, type Ink } from './print';
import { shapeSvg, type Kind } from './pigment';

const W = 1200, H = 630, M = 72;

const svgImage = (svg: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = rej;
  i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
});

/** Shapes multiplied together on their own layer (so they never multiply into the black stock), then ink grain. */
async function pigment(shapes: { kind: Kind; ink: Ink; cx: number; cy: number; r: number }[], seed: number) {
  const layer = document.createElement('canvas'); layer.width = W; layer.height = H;
  const lx = layer.getContext('2d')!;
  lx.globalCompositeOperation = 'multiply';
  const rand = rng(seed);
  for (const [k, s] of shapes.entries()) {
    const svg = shapeSvg(s.kind, s.r, rand, `og${k}`).replace(/currentColor/g, inkHex(s.ink));
    lx.drawImage(await svgImage(svg), s.cx - s.r, s.cy - s.r);
  }
  // Ink grain: thin the ink slightly and unevenly, never the paper.
  const img = lx.getImageData(0, 0, W, H), p = img.data, g = rng(seed + 1);
  for (let i = 3; i < p.length; i += 4) if (p[i]) p[i] = Math.round(p[i] * (g() < 0.06 ? 0.55 : 0.86 + g() * 0.14));
  lx.putImageData(img, 0, 0);
  return layer;
}

export async function drawOgCard(d: Wrapped, score: Score): Promise<HTMLCanvasElement> {
  await Promise.all(['900 120px Fraunces', 'italic 900 120px Fraunces', '600 34px Fraunces', '400 130px Anton', '500 22px "IBM Plex Mono"'].map((f) => document.fonts.load(f)));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!;
  const lime = inkHex('lime'), pink = inkHex('pink'), cream = inkHex('cream');
  const mono = (s: number) => `500 ${s}px "IBM Plex Mono", monospace`;
  x.fillStyle = inkHex('black'); x.fillRect(0, 0, W, H);

  // Pigment field in the top-right corner and along the bottom right, clear of all type.
  x.drawImage(await pigment([
    { kind: 'disc', ink: 'lime', cx: 1010, cy: 70, r: 170 },
    { kind: 'dots', ink: 'pink', cx: 1150, cy: 150, r: 150 },
    { kind: 'stripes', ink: 'pink', cx: 830, cy: -10, r: 90 },
    { kind: 'ring', ink: 'cream', cx: 1170, cy: 600, r: 70 },
    { kind: 'blob', ink: 'pink', cx: 900, cy: 690, r: 110 },
    { kind: 'dots', ink: 'lime', cx: 1020, cy: 700, r: 120 },
  ], 26), 0, 0);

  // Title.
  x.fillStyle = cream; x.font = mono(22); x.fillText(`${d.year ?? ''} AI WRAPPED`.trim(), M, 84);
  x.font = '900 120px Fraunces'; x.fillStyle = lime; x.fillText('Playing', M - 4, 210);
  x.font = '400 130px Anton'; x.fillStyle = pink; x.fillText('BOTH', M, 345);
  const bothW = x.measureText('BOTH').width;
  x.font = 'italic 900 120px Fraunces'; x.fillStyle = cream; x.fillText('Sides', M + bothW + 22, 345);
  x.font = '600 34px Fraunces'; x.fillText('Two AIs. One questionable human.', M, 425);

  // Scoreboard motif.
  const { chatgpt: g, claude: cl } = d.platforms;
  x.textAlign = 'center';
  x.font = '400 190px Anton'; x.fillStyle = lime; x.fillText(String(score.chatgpt), 800, 470);
  x.fillStyle = pink; x.fillText(String(score.claude), 1020, 470);
  x.fillStyle = cream; x.font = 'italic 900 46px Fraunces'; x.fillText('vs', 910, 420);
  x.font = mono(22); x.fillStyle = lime; x.fillText(g.label.toUpperCase(), 800, 510);
  x.fillStyle = pink; x.fillText(cl.label.toUpperCase(), 1020, 510);
  x.textAlign = 'left';

  return c;
}
