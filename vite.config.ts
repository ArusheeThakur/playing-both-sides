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
export default defineConfig({
  base: process.env.VITE_BASE ?? '/playing-both-sides/',
  plugins: [stripPrivateFields()],
});
