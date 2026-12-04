// The 9:16 stage. Layout is 390px wide. On a viewport taller than 9:16 (phones) the stage grows taller to fill it
// (full bleed); otherwise it is 390x693, centered and scaled to the viewport height.
export const STAGE_W = 390;
export const BASE_H = 693;
const MAX_H = 900;

export function fitStage(stage: HTMLElement): { H: number; scale: number; bleedT: number; bleedB: number } {
  // Fit inside the app's content box: #app fills the screen and is padded by the device safe-area insets.
  const box = stage.parentElement ?? document.documentElement;
  const cs = getComputedStyle(box);
  const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
  const pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
  const fullW = box.clientWidth || window.innerWidth, fullH = box.clientHeight || window.innerHeight;
  const vw = fullW - pl - pr, vh = fullH - pt - pb;
  let H = BASE_H, s = vh / BASE_H;
  if (vw / vh < STAGE_W / BASE_H) {
    s = vw / STAGE_W;
    H = Math.min(MAX_H, Math.round(vh / s));
    if (H === MAX_H) s = Math.min(s, vh / MAX_H);
  }
  const x = pl + (vw - STAGE_W * s) / 2, y = pt + (vh - H * s) / 2;
  stage.style.setProperty('--stage-h', `${H}px`);
  // Bleed: how far the screen extends above and below the stage, in layout px. Slide color and band art fill it.
  const bleedT = Math.ceil(y / s) + 1, bleedB = Math.ceil((fullH - y - H * s) / s) + 1;
  stage.style.setProperty('--bleed-t', `${bleedT}px`);
  stage.style.setProperty('--bleed-b', `${bleedB}px`);
  stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  return { H, scale: s, bleedT, bleedB };
}
