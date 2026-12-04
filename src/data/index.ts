import raw from './wrapped.json';
import { normalize } from './validate';

const { data, warnings } = normalize(raw);
if (warnings.length && import.meta.env.DEV) console.warn('[wrapped.json]', warnings);

export const DATA = data;
export * from './types';
