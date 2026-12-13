import { formatDate } from './i18n';
import { STORE_URL } from './links';
import { feastAsDate, Prayer, Saint } from './queries';

type T = (key: string, ...args: (string | number)[]) => string;

export const feastLabel = (feastDate: string, language: string) => {
  const date = feastAsDate(feastDate);
  return date ? formatDate(date, language, { month: 'long', day: 'numeric' }) : feastDate;
};

export const prayerShare = (p: Prayer, t: T) => ({
  title: p.name, body: p.content, text: t('share_prayer_text', p.name, p.content, STORE_URL),
});

export const saintShare = (s: Saint, language: string, t: T) => {
  const date = feastLabel(s.feastDate, language);
  return { title: s.name, body: s.description, date, text: t('share_saint_text', s.name, t('saint_feast_prefix', date), s.description, STORE_URL) };
};
