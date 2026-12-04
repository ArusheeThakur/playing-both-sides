// Generates public/og-image.png (1200x630), public/favicon-32.png and public/apple-touch-icon.png in code.
// Needs the dev server (npm run dev, default http://localhost:5173/playing-both-sides/) and a local Chrome.
// Usage: npm run og [-- <dev-url>]   (CHROME_PATH overrides the Chrome location)
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const url = process.argv[2] ?? 'http://localhost:5173/playing-both-sides/';
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const base = new URL(url).pathname;
const browser = await chromium.launch({ executablePath: chrome });
const page = await browser.newPage();
await page.goto(url);
await page.waitForSelector('#app[data-ready]');
const out = await page.evaluate(async (base) => {
  const { drawOgCard } = await import(`${base}src/engine/ogcard.ts`);
  const { DATA } = await import(`${base}src/data/index.ts`);
  const { rounds, addRound } = await import(`${base}src/data/score.ts`);
  const score = rounds(DATA).reduce(addRound, { chatgpt: 0, claude: 0 });
  const og = (await drawOgCard(DATA, score)).toDataURL('image/png');
  // Raster icons from the favicon SVG, on the black stock.
  const icon = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = `${base}favicon.svg`; });
  const raster = (size, pad) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.fillStyle = '#171717'; x.fillRect(0, 0, size, size); x.drawImage(icon, pad, pad, size - 2 * pad, size - 2 * pad); return c.toDataURL('image/png'); };
  return { og, fav: raster(32, 0), apple: raster(180, 18), score };
}, base);
const save = (file, dataUrl) => writeFileSync(new URL(`../public/${file}`, import.meta.url), Buffer.from(dataUrl.split(',')[1], 'base64'));
save('og-image.png', out.og); save('favicon-32.png', out.fav); save('apple-touch-icon.png', out.apple);
console.log('wrote og-image.png, favicon-32.png, apple-touch-icon.png; score', out.score);
await browser.close();
