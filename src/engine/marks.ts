// Archetype marks: simple graphic marks built from shapes in the AI's ink, with a misregistered key outline.
// Pure SVG strings, so the same mark renders in the DOM (slide 11) and on canvas (share card) via a data URL.

export type MarkKind = 'spark' | 'circles' | 'ring';

/** Which mark an archetype gets. Unknown archetypes fall back to a plain ring. */
export function markKind(id: string | null): MarkKind {
  if (!id) return 'ring';
  if (/visionary|creative|chaos|gremlin|instigat/.test(id)) return 'spark';
  if (/perfection|art-director|architect|fixer|investigator/.test(id)) return 'circles';
  return 'ring';
}

/**
 * @param fill the AI's ink (hex). @param key outline ink (black on light backgrounds, cream on black).
 * @param screen print the fill as a halftone dot screen in the key ink (used when the fill matches the background).
 */
export function markSvg(id: string | null, fill: string, key: string, size = 120, screen = false): string {
  const S = size, c = S / 2, kind = markKind(id), uid = `m${Math.random().toString(36).slice(2, 8)}`;
  const paint = screen ? `url(#${uid}p)` : fill;
  const defs = screen
    ? `<defs><pattern id="${uid}p" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.7" fill="${key}"/></pattern></defs>` : '';
  const off = `transform="translate(${(S * 0.025).toFixed(1)} ${(S * 0.025).toFixed(1)})"`; // misregistration of the key plate
  const sw = (S * 0.022).toFixed(1);
  let fillLayer = '', keyLayer = '';
  if (kind === 'spark') {
    // Starburst: 14 rays alternating long and short, plus three loose sparks.
    const pts: string[] = [], n = 14;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? S * 0.16 : i % 4 ? S * 0.32 : S * 0.46;
      pts.push(`${(c + Math.cos(a) * r).toFixed(1)},${(c + Math.sin(a) * r).toFixed(1)}`);
    }
    const poly = pts.join(' ');
    fillLayer = `<polygon points="${poly}" fill="${paint}"/>`;
    keyLayer = `<g ${off}><polygon points="${poly}" fill="none" stroke="${key}" stroke-width="${sw}" stroke-linejoin="round"/>`
      + `<circle cx="${c}" cy="${c}" r="${(S * 0.07).toFixed(1)}" fill="${key}"/>`
      + [[0.12, 0.2, 0.025], [0.86, 0.16, 0.03], [0.82, 0.88, 0.022]].map(([x, y, r]) => `<circle cx="${(S * x).toFixed(1)}" cy="${(S * y).toFixed(1)}" r="${(S * r).toFixed(1)}" fill="${key}"/>`).join('')
      + '</g>';
  } else if (kind === 'circles') {
    // Two exact circles overprinting (multiply darkens the overlap), a fine register ring and crosshair ticks.
    const r = S * 0.25, a = c - S * 0.12, b = c + S * 0.12;
    fillLayer = `<g style="isolation:isolate"><circle cx="${a}" cy="${c}" r="${r}" fill="${paint}" style="mix-blend-mode:multiply"/><circle cx="${b}" cy="${c}" r="${r}" fill="${paint}" style="mix-blend-mode:multiply"/></g>`;
    const t = S * 0.06;
    keyLayer = `<g ${off} fill="none" stroke="${key}" stroke-width="${sw}"><circle cx="${a}" cy="${c}" r="${r}"/><circle cx="${b}" cy="${c}" r="${r}"/>`
      + `<circle cx="${c}" cy="${c}" r="${(S * 0.45).toFixed(1)}" stroke-width="${(S * 0.012).toFixed(1)}"/>`
      + `<path d="M${c} ${S * 0.02}v${t}M${c} ${S * 0.98}v${-t}M${S * 0.02} ${c}h${t}M${S * 0.98} ${c}h${-t}"/></g>`;
  } else {
    fillLayer = `<circle cx="${c}" cy="${c}" r="${(S * 0.36).toFixed(1)}" fill="none" stroke="${paint}" stroke-width="${(S * 0.14).toFixed(1)}"/>`;
    keyLayer = `<circle ${off} cx="${c}" cy="${c}" r="${(S * 0.36).toFixed(1)}" fill="none" stroke="${key}" stroke-width="${sw}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true">${defs}${fillLayer}${keyLayer}</svg>`;
}
