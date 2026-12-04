// Archetype catalog from SPEC section 8. Editorial copy, not user stats.
export interface Archetype { id: string; title: string; tagline: string; achievements: string[] }

export const ARCHETYPES: Archetype[] = [
  { id: 'chaotic-visionary', title: 'The Chaotic Visionary', tagline: 'Ten ideas before breakfast. Three of them are brilliant.', achievements: ['Idea Factory', 'Scope Creep Enabler', 'One Last Thing'] },
  { id: 'relentless-perfectionist', title: 'The Relentless Perfectionist', tagline: 'It was perfect. And then you changed it. Twice.', achievements: ['Final_v27', 'Revision Royalty', 'Pixel Inspector'] },
  { id: 'chaotic-creative-director', title: 'The Chaotic Creative Director', tagline: 'Came with an idea. Left with a visual system and a release checklist.', achievements: ['Scope Creep Enabler', 'Brainstorming Bestie', 'One Last Thing'] },
  { id: 'art-director', title: 'The Art Director', tagline: 'Asks for options. Picks by taste. Calls out the cringe.', achievements: ['Pick One Already', 'Cringe Detector', 'Vibe Check Veteran'] },
  { id: 'architect', title: 'The Architect', tagline: 'Came for an answer. Left with an entire system.', achievements: ['Scope Creep CEO', 'Certified Builder', 'One More Feature'] },
  { id: 'chaos-gremlin', title: 'The Chaos Gremlin', tagline: 'Your conversation history is a genre of its own.', achievements: ['Plot Twist Pro', 'No Context Needed', 'Side Quest Royalty'] },
  { id: 'perfectionist', title: 'The Perfectionist', tagline: 'It was perfect. And then you changed it.', achievements: ['Final_v27', 'Revision Royalty', 'Pixel Inspector'] },
  { id: 'investigator', title: 'The Investigator', tagline: 'Trust is earned. Sources are mandatory.', achievements: ['Citation Police', 'Fact Checker', "Source or It Didn't Happen"] },
  { id: 'visionary', title: 'The Visionary', tagline: 'Your hypothetical scenarios have hypothetical scenarios.', achievements: ['Idea Factory', 'What If Champion', 'Future Architect'] },
  { id: 'philosopher', title: 'The Philosopher', tagline: 'Somehow, everything became a question about existence.', achievements: ['Midnight Scholar', 'Deep Thinker', 'Professional Why-Asker'] },
  { id: 'delegator', title: 'The Delegator', tagline: 'Why do it yourself when you can provide detailed instructions?', achievements: ["AI's Manager", 'Efficiency Expert', 'Prompt and Relax'] },
  { id: 'speedrunner', title: 'The Speedrunner', tagline: 'Less explanation. More answers. Immediately.', achievements: ['TL;DR Enthusiast', 'Zero Fluff', 'Straight to Business'] },
];

export const archetype = (id: string | null): Archetype | null => ARCHETYPES.find((a) => a.id === id) ?? null;
