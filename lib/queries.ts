// Pure content queries, same rules as the Android DAOs and view models.
import { dayOfYear } from './calendar.ts';

export type Prayer = { name: string; category: string; language: string; content: string; tradition?: string };
export type Saint = {
  name: string; feastDate: string; description: string; patronOf: string; language: string; tradition?: string;
};

export const prayerKey = (p: Prayer) => `${p.language}|${p.name}`;
export const saintKey = (s: Saint) => `${s.language}|${s.feastDate}|${s.name}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'];
export const feastName = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
export const feastAsDate = (feastDate: string): Date | null => {
  const [month, d] = feastDate.split(' ');
  const m = MONTHS.indexOf(month);
  return m < 0 ? null : new Date(2000, m, Number(d));
};

export const matches = (row: string | undefined, tradition: string) =>
  tradition === 'general' || !row || row === 'all' || `,${row},`.includes(`,${tradition},`);

const byName = <T extends { name: string }>(a: T, b: T) => a.name.localeCompare(b.name);

/** Prayers in one language; scripture is only bundled in English, so other languages borrow it. */
export function prayersFor(all: Prayer[], lang: string, tradition: string): Prayer[] {
  return all
    .filter((p) => (p.language === lang || (lang !== 'en' && p.category === 'scripture' && p.language === 'en'))
      && matches(p.tradition, tradition))
    .sort(byName);
}

/** The library for a language, falling back to English when it has nothing but scripture. */
export function prayerLibrary(all: Prayer[], lang: string, tradition: string) {
  const own = prayersFor(all, lang, tradition);
  const fallback = lang !== 'en' && own.every((p) => p.category === 'scripture');
  return { prayers: fallback ? prayersFor(all, 'en', tradition) : own, fallback };
}

export function prayerOfTheDay(all: Prayer[], lang: string, tradition: string, date = new Date()) {
  let list = prayersFor(all, lang, tradition);
  if (!list.length) list = prayersFor(all, 'en', tradition);
  return list.length ? list[dayOfYear(date) % list.length] : null;
}

export function saintsFor(all: Saint[], lang: string, tradition: string, query = ''): Saint[] {
  const q = query.trim().toLocaleLowerCase(lang);
  const pick = (language: string) =>
    all.filter((s) => s.language === language && matches(s.tradition, tradition)
      && (!q || s.name.toLocaleLowerCase(lang).includes(q) || (s.patronOf ?? '').toLocaleLowerCase(lang).includes(q)));
  const own = pick(lang);
  return (own.length || lang === 'en' ? own : pick('en')).sort(byName);
}

/** The saint whose feast is today, preferring the user's own tradition; otherwise a daily rotation. */
export function saintSpotlight(all: Saint[], lang: string, tradition: string, date = new Date()) {
  const today = feastName(date);
  const rank = (s: Saint) => (s.tradition === tradition ? 0 : !s.tradition || s.tradition === 'all' ? 2 : 1);
  const onDay = (language: string) =>
    all.filter((s) => s.language === language && s.feastDate === today && matches(s.tradition, tradition))
      .sort((a, b) => rank(a) - rank(b) || byName(a, b))[0];
  const exact = onDay(lang) ?? (lang !== 'en' ? onDay('en') : undefined);
  if (exact) return { saint: exact, isToday: true };
  const list = saintsFor(all, lang, tradition);
  return list.length ? { saint: list[dayOfYear(date) % list.length], isToday: false } : null;
}

/** Apply newer remote rows over the bundled ones. */
export function mergeContent<T>(base: T[], updates: T[], key: (row: T) => string): T[] {
  if (!updates.length) return base;
  const map = new Map(base.map((row) => [key(row), row]));
  for (const row of updates) map.set(key(row), { ...map.get(key(row)), ...row });
  return [...map.values()];
}
