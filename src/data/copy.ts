// Flavor copy from the allowlisted handoff payload (handoff-public.json), looked up by slide title.
// It is ChatGPT-side editorial copy and is optional: every caller must have its own fallback.
import handoff from './handoff-public.json';

interface PublicCopy { kicker?: string; headline?: string; body?: string; items?: string[] }
const slides = (handoff.slides ?? []) as { title: string | null; public_copy: PublicCopy | null }[];

export function handoffCopy(title: string): PublicCopy {
  return slides.find((s) => s.title === title)?.public_copy ?? {};
}
