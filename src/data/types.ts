export type PlatformId = 'chatgpt' | 'claude';
export const PLATFORMS: PlatformId[] = ['chatgpt', 'claude'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export type Month = (typeof MONTHS)[number];

export const CATEGORIES = [
  'creative_brainstorming', 'ux_product_design', 'career_applications', 'research_learning', 'writing_editing',
  'creative_coding', 'everyday_recommendations', 'casual_conversations', 'random_curiosity',
] as const;
export type Category = (typeof CATEGORIES)[number];
export const LABOR = ['ideation', 'execution', 'refinement'] as const;
export type Labor = (typeof LABOR)[number];

export type N = number | null;

export interface Quote { text: string | null; date: string | null; paraphrase: boolean; fallback_copy: string | null; blur: boolean }

export interface Platform {
  label: string;
  approximate: boolean;
  totals: { prompts: N; conversations: N; words: N; average_prompt_words: N };
  longest_conversation_prompts: N;
  longest_streak_days: N;
  busiest_month: string | null;
  peak_hour_local: string | null;
  late_night_percent: N;
  monthly_prompts: Record<Month, N>;
  usage_categories_percent: Record<Category, N>;
  division_of_labor_percent: Record<Labor, N>;
  communication: Record<string, N>;
  feedback: {
    revisions: N; corrections: N; praise: N;
    revision_rate_percent: N; correction_rate_percent: N; praise_rate_percent: N; politeness_rate_percent: N;
  };
  first_words: Quote;
  unexpected_prompt: { text: string | null; paraphrase: boolean; blur: boolean };
  nickname: string | null;
  signature_phrase: string | null;
  archetype: string | null;
  role: string | null;
  extra_roles: string[];
}

export interface Shared {
  shared_projects: N; same_hour_switches: N; same_problem: N; second_opinions: N; fastest_switch_seconds: N;
  overlap_topics: string[];
}

/** The allowlisted public payload the app renders from. */
export interface Wrapped {
  title: string;
  year: number | null;
  disclosure: string;
  platforms: Record<PlatformId, Platform>;
  shared: Shared;
}
