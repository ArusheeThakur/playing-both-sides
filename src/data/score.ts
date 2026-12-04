// Point rounds from SPEC section 4. Never hardcode the result: it is computed from the data.
import { CATEGORIES, MONTHS, type N, type PlatformId, type Wrapped } from './types';

export type RoundWinner = PlatformId | 'tie' | null; // null = no point awarded (missing data)
export interface Round { slide: string; metric: string; winner: RoundWinner; a: N; b: N }
export interface Score { chatgpt: number; claude: number }

const higher = (a: N, b: N): RoundWinner => {
  if (a === null || b === null) return null;
  return a > b ? 'chatgpt' : b > a ? 'claude' : 'tie';
};

/** Counts won items across paired fields; a tied item counts for both. Null if nothing is comparable. */
function itemsWon(pairs: [N, N][]): [N, N] {
  let a = 0, b = 0, any = false;
  for (const [x, y] of pairs) {
    if (x === null || y === null) continue;
    any = true;
    if (x >= y) a++;
    if (y >= x) b++;
  }
  return any ? [a, b] : [null, null];
}

export function monthsWon(d: Wrapped): [N, N] {
  const { chatgpt: g, claude: c } = d.platforms;
  return itemsWon(MONTHS.map((m) => [g.monthly_prompts[m], c.monthly_prompts[m]]));
}
export function categoriesWon(d: Wrapped): [N, N] {
  const { chatgpt: g, claude: c } = d.platforms;
  return itemsWon(CATEGORIES.map((k) => [g.usage_categories_percent[k], c.usage_categories_percent[k]]));
}

export function rounds(d: Wrapped): Round[] {
  const { chatgpt: g, claude: c } = d.platforms;
  const [mg, mc] = monthsWon(d);
  const [cg, cc] = categoriesWon(d);
  return [
    { slide: '03', metric: 'totals.prompts', a: g.totals.prompts, b: c.totals.prompts },
    { slide: '04', metric: 'months won', a: mg, b: mc },
    { slide: '05', metric: 'late_night_percent', a: g.late_night_percent, b: c.late_night_percent },
    { slide: '06', metric: 'categories won', a: cg, b: cc },
    { slide: '07', metric: 'politeness_rate_percent', a: g.feedback.politeness_rate_percent, b: c.feedback.politeness_rate_percent },
    { slide: '08', metric: 'revision_rate_percent', a: g.feedback.revision_rate_percent, b: c.feedback.revision_rate_percent },
  ].map((r) => ({ ...r, winner: higher(r.a, r.b) }));
}

export function addRound(s: Score, r: Round | undefined): Score {
  if (!r || r.winner === null) return s;
  return {
    chatgpt: s.chatgpt + (r.winner === 'chatgpt' || r.winner === 'tie' ? 1 : 0),
    claude: s.claude + (r.winner === 'claude' || r.winner === 'tie' ? 1 : 0),
  };
}

export type Verdict = PlatformId | 'complicated';
export const verdict = (s: Score): Verdict => (s.chatgpt > s.claude ? 'chatgpt' : s.claude > s.chatgpt ? 'claude' : 'complicated');
