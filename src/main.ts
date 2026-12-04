import './styles/tokens.css';
import './styles/base.css';
import './styles/print.css';
import './styles/scoreboard.css';
import './slides/slides.css';
import { DATA } from './data';
import { h } from './engine/dom';
import { Reel } from './engine/reel';
import { fitStage } from './engine/stage';
import { SLIDES } from './slides';

const params = new URLSearchParams(location.search);
const record = params.get('record') === '1';
// Dev helper for screenshots: ?slide=N opens a slide.
const start = Math.max(0, Number(params.get('slide') ?? 1) - 1) || 0;

const app = document.querySelector<HTMLElement>('#app')!;
app.classList.toggle('is-record', record);
const stage = h('div', { cls: 'stage', anim: 'stage' });
app.append(stage);
let fit = fitStage(stage);
let reel: Reel | null = null;
// Rebuild when the stage height or the bleed (safe-area strips) changes: band art is placed for both.
const key = (f: typeof fit) => `${f.H}/${f.bleedT}/${f.bleedB}`;
window.addEventListener('resize', () => {
  const next = fitStage(stage);
  if (key(next) !== key(fit)) { fit = next; reel?.rebuild(fit.H, { t: fit.bleedT, b: fit.bleedB }); }
});

async function boot() {
  await document.fonts.ready;
  fit = fitStage(stage);
  // Record mode: hold on bare paper for 1.5 s, then autoplay every slide on its duration with no UI.
  if (record) await new Promise((r) => setTimeout(r, 1500));
  reel = new Reel({ stage, app, slides: SLIDES, data: DATA, H: fit.H, bleed: { t: fit.bleedT, b: fit.bleedB }, record, start: record ? 0 : start });
  (window as unknown as { reel: Reel }).reel = reel;
  document.addEventListener('reel:replay', () => reel?.replay());
  app.dataset.ready = 'true';
}
boot();
