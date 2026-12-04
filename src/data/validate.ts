// Validator and null-safe normalizer. Anything missing or malformed becomes null (or a safe default),
// and a warning is collected. Only allowlisted fields are copied into the public payload.
import {
  CATEGORIES, LABOR, MONTHS, PLATFORMS, type Category, type Labor, type Month, type N, type Platform, type Wrapped,
} from './types';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

const COMM_KEYS = ['girlypop', 'girl', 'lol', 'okay', 'bruh', 'actually', 'one_last_thing', 'gimme_more', 'not_ai_weird', 'i_cry', 'politeness_expressions'];

export const DEFAULT_DISCLOSURE = 'Unofficial creative retrospective. Numbers are illustrative.';

export function normalize(raw: unknown): { data: Wrapped; warnings: string[] } {
  const warnings: string[] = [];
  const obj = (v: unknown, path: string): Obj => {
    if (isObj(v)) return v;
    warnings.push(`${path}: expected object`);
    return {};
  };
  const num = (v: unknown, path: string): N => {
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (v !== null) warnings.push(`${path}: expected number`);
    return null;
  };
  const str = (v: unknown, path: string): string | null => {
    if (typeof v === 'string' && v.trim()) return v;
    if (v !== null && v !== undefined) warnings.push(`${path}: expected string`);
    return null;
  };
  const strs = (v: unknown, path: string): string[] => {
    if (Array.isArray(v)) return v.filter((s): s is string => typeof s === 'string' && !!s.trim());
    if (v !== null && v !== undefined) warnings.push(`${path}: expected string array`);
    return [];
  };
  const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
  function record<K extends string>(v: unknown, keys: readonly K[], path: string): Record<K, N> {
    const o = obj(v, path);
    return Object.fromEntries(keys.map((k) => [k, num(o[k], `${path}.${k}`)])) as Record<K, N>;
  }

  const root = obj(raw, 'root');
  const meta = obj(root.meta, 'meta');
  const plats = obj(root.platforms, 'platforms');

  const platform = (id: string): Platform => {
    const p = obj(plats[id], `platforms.${id}`);
    const path = `platforms.${id}`;
    const t = obj(p.totals, `${path}.totals`);
    const fb = obj(p.feedback, `${path}.feedback`);
    const fw = obj(p.first_words, `${path}.first_words`);
    const up = obj(p.unexpected_prompt, `${path}.unexpected_prompt`);
    const status = str(p.data_status, `${path}.data_status`) ?? '';
    return {
      label: str(p.label, `${path}.label`) ?? (id === 'chatgpt' ? 'ChatGPT' : 'Claude'),
      // Anything not explicitly marked as measured counts as approximate and gets a "~".
      approximate: !/^measured/.test(status),
      totals: {
        prompts: num(t.prompts, `${path}.totals.prompts`),
        conversations: num(t.conversations, `${path}.totals.conversations`),
        words: num(t.words, `${path}.totals.words`),
        average_prompt_words: num(t.average_prompt_words, `${path}.totals.average_prompt_words`),
      },
      longest_conversation_prompts: num(p.longest_conversation_prompts, `${path}.longest_conversation_prompts`),
      longest_streak_days: num(p.longest_streak_days, `${path}.longest_streak_days`),
      busiest_month: str(p.busiest_month, `${path}.busiest_month`),
      peak_hour_local: str(p.peak_hour_local, `${path}.peak_hour_local`),
      late_night_percent: num(p.late_night_percent, `${path}.late_night_percent`),
      monthly_prompts: record<Month>(p.monthly_prompts, MONTHS, `${path}.monthly_prompts`),
      usage_categories_percent: record<Category>(p.usage_categories_percent, CATEGORIES, `${path}.usage_categories_percent`),
      division_of_labor_percent: record<Labor>(p.division_of_labor_percent, LABOR, `${path}.division_of_labor_percent`),
      communication: record(p.communication, COMM_KEYS, `${path}.communication`),
      feedback: {
        revisions: num(fb.revisions, `${path}.feedback.revisions`),
        corrections: num(fb.corrections, `${path}.feedback.corrections`),
        praise: num(fb.praise, `${path}.feedback.praise`),
        revision_rate_percent: num(fb.revision_rate_percent, `${path}.feedback.revision_rate_percent`),
        correction_rate_percent: num(fb.correction_rate_percent, `${path}.feedback.correction_rate_percent`),
        praise_rate_percent: num(fb.praise_rate_percent, `${path}.feedback.praise_rate_percent`),
        politeness_rate_percent: num(fb.politeness_rate_percent, `${path}.feedback.politeness_rate_percent`),
      },
      first_words: {
        text: str(fw.text, `${path}.first_words.text`),
        date: str(fw.date, `${path}.first_words.date`),
        paraphrase: bool(fw.paraphrase, true),
        fallback_copy: str(fw.fallback_copy, `${path}.first_words.fallback_copy`),
        blur: bool(fw.blur, false),
      },
      unexpected_prompt: {
        text: str(up.text, `${path}.unexpected_prompt.text`),
        paraphrase: bool(up.paraphrase, true),
        blur: bool(up.blur, true),
      },
      nickname: str(p.nickname, `${path}.nickname`),
      signature_phrase: str(p.signature_phrase, `${path}.signature_phrase`),
      archetype: str(p.archetype, `${path}.archetype`),
      role: str(p.role, `${path}.role`),
      extra_roles: strs(p.extra_roles, `${path}.extra_roles`),
    };
  };

  const sh = obj(root.shared, 'shared');
  const data: Wrapped = {
    title: str(meta.title, 'meta.title') ?? 'Playing Both Sides',
    year: num(meta.year, 'meta.year'),
    disclosure: str(meta.disclosure, 'meta.disclosure') ?? DEFAULT_DISCLOSURE,
    platforms: Object.fromEntries(PLATFORMS.map((id) => [id, platform(id)])) as Wrapped['platforms'],
    shared: {
      shared_projects: num(sh.shared_projects, 'shared.shared_projects'),
      same_hour_switches: num(sh.same_hour_switches, 'shared.same_hour_switches'),
      same_problem: num(sh.same_problem, 'shared.same_problem'),
      second_opinions: num(sh.second_opinions, 'shared.second_opinions'),
      fastest_switch_seconds: num(sh.fastest_switch_seconds, 'shared.fastest_switch_seconds'),
      overlap_topics: strs(sh.overlap_topics, 'shared.overlap_topics'),
    },
  };
  return { data, warnings };
}
