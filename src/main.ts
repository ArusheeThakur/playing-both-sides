import './styles/tokens.css';
import './styles/base.css';
import './styles/print.css';
import './styles/scoreboard.css';
import { DATA } from './data';
import { h } from './engine/dom';
import { injectDefs, paperLayers } from './engine/print';
import { Reel } from './engine/reel';
import { fitStage } from './engine/stage';
import { SLIDES } from './slides';

const params = new URLSearchParams(location.search);
const record = params.get('record') === '1';
// Dev helpers for screenshots: ?slide=N jumps to a slide, ?pause=1 starts paused.
const start = Math.max(0, Number(params.get('slide') ?? 1) - 1) || 0;
const paused = params.get('pause') === '1';

injectDefs();
const app = document.querySelector<HTMLElement>('#app')!;
app.classList.toggle('is-record', record);
const stage = h('div', { cls: 'stage', anim: 'stage' }, ...paperLayers(), h('span', { cls: 'hint pause-flag mono ui-only' }, 'Paused'));
app.append(stage);
let { H } = fitStage(stage);
let reel: Reel | null = null;
window.addEventListener('resize', () => {
  const next = fitStage(stage);
  if (next.H !== H) { H = next.H; reel?.rebuild(H); }
});

async function boot() {
  await document.fonts.ready;
  H = fitStage(stage).H;
  // Record mode: hold on bare paper for 1.5 s, then play every slide on its timer with no UI.
  if (record) await new Promise((r) => setTimeout(r, 1500));
  reel = new Reel({ stage, app, slides: SLIDES, data: DATA, H, record, start: record ? 0 : start, paused: !record && paused });
  (window as unknown as { reel: Reel }).reel = reel;
  document.addEventListener('reel:replay', () => reel?.replay());
  app.dataset.ready = 'true';
}
boot();
