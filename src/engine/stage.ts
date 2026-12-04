// The 9:16 stage. Layout is 390px wide. On a viewport taller than 9:16 (phones) the stage grows taller to fill it
// (full bleed); otherwise it is 390x693, centered and scaled to the viewport height.
export const STAGE_W = 390;
export const BASE_H = 693;
const MAX_H = 900;

export function fitStage(stage: HTMLElement): { H: number; scale: number } {
  // Fit inside the app box, which already excludes the device safe-area insets.
  const box = stage.parentElement ?? document.documentElement;
  const vw = box.clientWidth || window.innerWidth, vh = box.clientHeight || window.innerHeight;
  let H = BASE_H, s = vh / BASE_H;
  if (vw / vh < STAGE_W / BASE_H) {
    s = vw / STAGE_W;
    H = Math.min(MAX_H, Math.round(vh / s));
    if (H === MAX_H) s = Math.min(s, vh / MAX_H);
  }
  stage.style.setProperty('--stage-h', `${H}px`);
  stage.style.transform = `translate(${(vw - STAGE_W * s) / 2}px, ${(vh - H * s) / 2}px) scale(${s})`;
  return { H, scale: s };
}
