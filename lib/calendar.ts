// Liturgical date logic, ported from the Android app (util/*.java). All dates are local midnight.

export type Season = 'advent' | 'christmas' | 'lent' | 'easter' | 'ordinary';

export type CalendarEntry = {
  title: string;
  date: string | null;
  easterOffset: number | null;
  season: string;
  color: string;
  description: string;
  isFeastDay: boolean;
  isSolemnity: boolean;
  isHoly: boolean;
  language: string;
};

export type Resolved = { title: string; on: Date; isFeastDay: boolean; isSolemnity: boolean; isHoly: boolean };

const day = (y: number, month: number, d: number) => new Date(y, month - 1, d);
const addDays = (base: Date, n: number) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();
export const dayOfYear = (d: Date) =>
  Math.round((startOfDay(d).getTime() - day(d.getFullYear(), 1, 1).getTime()) / 86400000) + 1;

/** Gregorian Easter Sunday. */
export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return day(year, Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
}

const julianGap = (year: number) => Math.floor(year / 100) - Math.floor(year / 400) - 2;

/** Orthodox Pascha as a Gregorian date. */
export function pascha(year: number): Date {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  return day(year, month, ((d + e + 114) % 31) + 1 + julianGap(year));
}

const julian = (year: number, month: number, d: number) => day(year, month, d + julianGap(year));

function westernSeason(today: Date): Season {
  const t = startOfDay(today);
  const year = t.getFullYear();
  const eas = easter(year);
  const dec24 = day(year, 12, 24);
  const advent1 = addDays(dec24, -dec24.getDay() - 21);
  const christmas = day(year, 12, 25);
  const epiphany = day(year, 1, 6);
  const baptism = addDays(epiphany, epiphany.getDay() === 0 ? 1 : 7 - epiphany.getDay());
  if (t >= addDays(eas, -46) && t < eas) return 'lent';
  if (t >= eas && t <= addDays(eas, 49)) return 'easter';
  if (t >= advent1 && t < christmas) return 'advent';
  if (t >= christmas) return 'christmas';
  if (t.getMonth() === 0 && t <= baptism) return 'christmas';
  return 'ordinary';
}

function orthodoxSeason(today: Date): Season {
  const t = startOfDay(today);
  const year = t.getFullYear();
  const p = pascha(year);
  if (t >= addDays(p, -48) && t < p) return 'lent';
  if (t >= p && t <= addDays(p, 49)) return 'easter';
  if (t >= julian(year, 11, 15) || t < julian(year - 1, 12, 25)) return 'advent';
  if (t <= julian(year, 1, 6)) return 'christmas';
  return 'ordinary';
}

export const season = (tradition: string, today = new Date()): Season =>
  tradition === 'orthodox' ? orthodoxSeason(today) : westernSeason(today);

// [julian month, julian day, string key, great feast]
const ORTHODOX_FIXED: [number, number, string, boolean][] = [
  [1, 1, 'orth_circumcision', false], [1, 6, 'orth_theophany', true], [1, 7, 'orth_john_baptist_synaxis', false],
  [2, 2, 'orth_meeting', true], [3, 25, 'orth_annunciation', true], [4, 23, 'orth_george', false],
  [6, 24, 'orth_nativity_john', true], [6, 29, 'orth_peter_paul', true], [8, 6, 'orth_transfiguration', true],
  [8, 15, 'orth_dormition', true], [8, 29, 'orth_beheading', false], [9, 8, 'orth_nativity_theotokos', true],
  [9, 14, 'orth_exaltation', true], [10, 1, 'orth_protection', false], [11, 8, 'orth_archangels', false],
  [11, 21, 'orth_entry_theotokos', true], [12, 6, 'orth_nicholas', false], [12, 25, 'orth_nativity', true],
];
const ORTHODOX_MOVABLE: [number, string, boolean][] = [
  [-48, 'orth_clean_monday', false], [-42, 'orth_orthodoxy_sunday', false], [-7, 'orth_palm_sunday', true],
  [-2, 'orth_great_friday', true], [-1, 'orth_great_saturday', true], [0, 'orth_pascha', true],
  [7, 'orth_thomas_sunday', false], [39, 'orth_ascension', true], [49, 'orth_pentecost', true],
  [56, 'orth_all_saints', false],
];

function orthodoxYear(year: number, label: (key: string) => string): Resolved[] {
  const entry = (key: string, great: boolean, on: Date): Resolved => ({
    title: label(key), on, isFeastDay: true, isSolemnity: great, isHoly: great,
  });
  const out = ORTHODOX_FIXED.map(([m, d, key, great]) => {
    let on = julian(year, m, d);
    if (on.getFullYear() !== year) on = julian(year - 1, m, d);
    return entry(key, great, on);
  });
  const p = pascha(year);
  return out.concat(ORTHODOX_MOVABLE.map(([off, key, great]) => entry(key, great, addDays(p, off))));
}

const occurrence = (ev: CalendarEntry, year: number): Date => {
  if (ev.easterOffset !== null) return addDays(easter(year), ev.easterOffset);
  const [m, d] = ev.date!.split('-').map(Number);
  return day(year, m, d);
};

/** Today's feasts and the next `limit` upcoming ones for the given tradition. */
export function calendarFor(
  tradition: string,
  language: string,
  events: CalendarEntry[],
  label: (key: string) => string,
  today = new Date(),
  limit = 15,
): { today: Resolved[]; upcoming: Resolved[] } {
  const start = startOfDay(today);
  const year = start.getFullYear();
  let all: Resolved[];
  let todays: Resolved[];
  if (tradition === 'orthodox') {
    all = orthodoxYear(year, label).concat(orthodoxYear(year + 1, label));
    todays = all.filter((r) => sameDay(r.on, start));
    all = all.filter((r) => r.on >= start);
  } else {
    const own = events.filter((e) => e.language === language);
    const list = own.length ? own : events.filter((e) => e.language === 'en');
    const resolve = (e: CalendarEntry, on: Date): Resolved => ({
      title: e.title, on, isFeastDay: e.isFeastDay, isSolemnity: e.isSolemnity, isHoly: e.isHoly,
    });
    todays = list.filter((e) => sameDay(occurrence(e, year), start)).map((e) => resolve(e, start));
    all = list
      .filter((e) => e.isSolemnity || e.isHoly)
      .map((e) => {
        const on = occurrence(e, year);
        return resolve(e, on < start ? occurrence(e, year + 1) : on);
      });
  }
  const seen = new Set<string>();
  const upcoming = all
    .sort((a, b) => a.on.getTime() - b.on.getTime())
    .filter((r) => {
      const key = `${r.title}|${dayOfYear(r.on)}`;
      return seen.has(key) ? false : (seen.add(key), true);
    })
    .slice(0, limit);
  return { today: todays, upcoming };
}
