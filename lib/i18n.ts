import { STRINGS } from './strings.generated';

export const LANGUAGES: [code: string, name: string][] = [
  ['en', 'English'], ['pt', 'Português'], ['es', 'Español'], ['ig', 'Igbo'], ['yo', 'Yorùbá'], ['sw', 'Kiswahili'],
  ['am', 'አማርኛ'], ['mg', 'Malagasy'], ['zu', 'isiZulu'], ['af', 'Afrikaans'], ['ru', 'Русский'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['pl', 'Polski'], ['uk', 'Українська'], ['ro', 'Română'], ['nl', 'Nederlands'],
  ['el', 'Ελληνικά'], ['hu', 'Magyar'], ['bg', 'Български'], ['sr', 'Srpski'], ['cs', 'Čeština'], ['sk', 'Slovenčina'],
  ['hr', 'Hrvatski'], ['lt', 'Lietuvių'], ['fil', 'Filipino'], ['zh', '中文'], ['ml', 'മലയാളം'], ['hi', 'हिन्दी'],
  ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['ko', '한국어'], ['id', 'Bahasa Indonesia'], ['vi', 'Tiếng Việt'], ['bn', 'বাংলা'],
  ['ar', 'العربية'], ['hy', 'Հայերեն'], ['ka', 'ქართული'], ['tr', 'Türkçe'],
];

const cache: Record<string, Record<string, any>> = {};
const table = (lang: string) => (cache[lang] ??= (STRINGS[lang] ?? STRINGS.en)());

/** Android-style format arguments: %1$s, %2$d. */
const format = (s: string, args: (string | number)[]) =>
  s.replace(/%(\d+)\$[sd]/g, (m, i) => String(args[Number(i) - 1] ?? m));

export function translator(lang: string) {
  const t = (key: string, ...args: (string | number)[]): string =>
    format(String(table(lang)[key] ?? table('en')[key] ?? key), args);
  const list = (key: string): string[] => (table(lang)[key] ?? table('en')[key] ?? []) as string[];
  return { t, list };
}

/** Locale-aware date formatting that never throws on a locale Hermes does not know. */
export function formatDate(date: Date, lang: string, options: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(lang, options).format(date);
  } catch {
    return new Intl.DateTimeFormat('en', options).format(date);
  }
}

export const formatTime = (minutes: number, lang: string) =>
  formatDate(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60), lang, { hour: 'numeric', minute: '2-digit' });
