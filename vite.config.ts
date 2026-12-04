import { defineConfig, type Plugin } from 'vite';

// Editorial notes in wrapped.json (platforms.*.anchors) are not public payload: strip them from the bundle.
const stripPrivateFields = (): Plugin => ({
  name: 'strip-private-wrapped-fields',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('/src/data/wrapped.json')) return null;
    const json = JSON.parse(code);
    for (const p of Object.values<Record<string, unknown>>(json.platforms ?? {})) delete p.anchors;
    return { code: JSON.stringify(json), map: null };
  },
});

// GitHub Pages serves from /playing-both-sides/. Set VITE_BASE=/ for Vercel or any root deploy.
const base = process.env.VITE_BASE ?? '/playing-both-sides/';
// Share previews need absolute URLs: origin + base. Set VITE_SITE_ORIGIN for another host.
const siteUrl = `${(process.env.VITE_SITE_ORIGIN ?? 'https://arusheethakur.github.io').replace(/\/$/, '')}${base}`;
const absoluteSiteUrl = (): Plugin => ({
  name: 'absolute-site-url',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
});

export default defineConfig({
  base,
  plugins: [stripPrivateFields(), absoluteSiteUrl()],
});
