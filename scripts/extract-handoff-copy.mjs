// Builds the public payload from the ChatGPT handoff file using an allowlist.
// Run by hand: node scripts/extract-handoff-copy.mjs
// Reads src/data/research/chatgpt-handoff.json (gitignored, never bundled) and writes
// src/data/handoff-public.json, which holds only the allowlisted public fields.
import { readFileSync, writeFileSync } from 'node:fs';

const src = new URL('../src/data/research/chatgpt-handoff.json', import.meta.url);
const out = new URL('../src/data/handoff-public.json', import.meta.url);
const raw = JSON.parse(readFileSync(src, 'utf8'));

const COPY_KEYS = ['kicker', 'headline', 'body', 'items'];
const pickCopy = (c) => {
  if (!c || typeof c !== 'object') return null;
  const o = {};
  for (const k of COPY_KEYS) {
    if (k === 'items' && Array.isArray(c.items)) o.items = c.items.filter((s) => typeof s === 'string');
    else if (typeof c[k] === 'string') o[k] = c[k];
  }
  return o;
};

const pub = {
  experience_title: typeof raw.experience_title === 'string' ? raw.experience_title : null,
  year: typeof raw.year === 'number' ? raw.year : null,
  public_disclosure: typeof raw.public_disclosure === 'string' ? raw.public_disclosure : null,
  slides: (raw.slides ?? []).map((s, i) => ({
    index: i + 1,
    title: typeof s.title === 'string' ? s.title : null,
    public_copy: pickCopy(s.public_copy),
  })),
};

writeFileSync(out, JSON.stringify(pub, null, 2) + '\n');
console.log(`wrote ${pub.slides.length} slides of public copy`);
