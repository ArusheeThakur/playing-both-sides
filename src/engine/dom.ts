type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | number | boolean | null | undefined>;

/** Tiny element factory. `anim` becomes data-anim, `cls` becomes class, `style` is a CSS string. */
export function h(tag: string, attrs: Attrs = {}, ...children: (Child | Child[])[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'anim') el.dataset.anim = String(v);
    else if (k === 'cls') el.className = String(v);
    else if (k === 'html') el.innerHTML = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat()) if (c) el.append(c);
  return el;
}

export function svg(tag: string, attrs: Attrs = {}, ...children: (SVGElement | null)[]): SVGElement {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'anim') el.setAttribute('data-anim', String(v));
    else if (k === 'cls') el.setAttribute('class', String(v));
    else el.setAttribute(k, String(v));
  }
  for (const c of children) if (c) el.append(c);
  return el;
}

/** A headline split into line spans, each split into word spans, with stable data-anim names. */
export function lines(text: string[], prefix: string, cls = ''): HTMLElement[] {
  return text.map((line, i) =>
    h('span', { cls: `line ${cls}`.trim(), anim: `${prefix}-l${i + 1}` },
      ...line.split(/(\s+)/).map((w, j) => (/^\s+$/.test(w) ? w : h('span', { cls: 'word', anim: `${prefix}-l${i + 1}-w${j / 2 + 1}` }, w)))),
  );
}

const nf = new Intl.NumberFormat('en-US');
export const fmt = (n: number | null, digits = 0): string =>
  n === null ? '—' : digits ? n.toFixed(digits) : nf.format(Math.round(n));

/** A number. Approximate values keep their data flag but display plainly (the share copy no longer shows a disclosure). Null renders as an em dash. */
export function num(n: number | null, approx: boolean, opts: { digits?: number; suffix?: string; anim?: string; cls?: string } = {}): HTMLElement {
  const el = h('span', { cls: `num ${opts.cls ?? ''}`.trim(), anim: opts.anim });
  void approx;
  // data-value / data-digits let the motion layer count up to the exact final value.
  if (n !== null) { el.dataset.value = String(n); el.dataset.digits = String(opts.digits ?? 0); }
  el.append(h('span', { cls: 'num-val' }, fmt(n, opts.digits)));
  if (opts.suffix && n !== null) el.append(h('span', { cls: 'num-suffix' }, opts.suffix));
  return el;
}

/** Plain-text version for mono captions. */
export const numText = (n: number | null, _approx: boolean, digits = 0, suffix = '') =>
  n === null ? '—' : `${fmt(n, digits)}${suffix}`;
