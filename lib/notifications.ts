// Canonical-hour reminders. iOS keeps at most 64 pending local notifications and runs no code when
// one fires, so the next ten days are scheduled ahead with that day's prayer and saint in the text.
// They are rebuilt every time the app is opened or a reminder setting changes.
import * as Notifications from 'expo-notifications';
import { dayOfYear } from './calendar';
import { translator } from './i18n';
import { Prayer, prayerKey, prayersFor, Saint, saintKey, saintSpotlight } from './queries';

const DAYS = 10;
const HOURS = ['lauds', 'terce', 'sext', 'none', 'vespers', 'compline'];
const CATEGORY = ['morning', 'devotional', 'scripture', 'devotional', 'evening', 'evening'];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

export async function requestPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

type Input = {
  enabled: boolean;
  hours: { minutes: number; on: boolean }[];
  language: string;
  tradition: string;
  prayers: Prayer[];
  saints: Saint[];
};

let queue: Promise<void> = Promise.resolve();

export function scheduleReminders(input: Input): Promise<void> {
  // Runs are chained so a quick second change cannot interleave with the first.
  queue = queue.then(() => schedule(input)).catch(() => {});
  return queue;
}

async function schedule({ enabled, hours, language, tradition, prayers, saints }: Input) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled || !(await Notifications.getPermissionsAsync()).granted) return;
  const { t, list } = translator(language);
  const subtitles = list('hour_notification_subtitles');
  const pools = CATEGORY.map((category) => {
    const own = prayersFor(prayers, language, tradition).filter((p) => p.category === category);
    return own.length ? own : prayersFor(prayers, 'en', tradition).filter((p) => p.category === category);
  });
  const now = new Date();
  for (let d = 0; d < DAYS; d++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const spotlight = saintSpotlight(saints, language, tradition, date);
    for (let i = 0; i < HOURS.length; i++) {
      if (!hours[i]?.on) continue;
      const at = new Date(date);
      at.setHours(Math.floor(hours[i].minutes / 60), hours[i].minutes % 60, 0, 0);
      if (at <= now) continue;
      const pool = pools[i];
      const prayer = pool.length ? pool[(dayOfYear(date) + i) % pool.length] : null;
      const body = [subtitles[i]];
      const saint = i === 0 ? spotlight : null;
      if (saint) body.push(t(saint.isToday ? 'notification_saint_today' : 'notification_saint_featured', saint.saint.name));
      if (prayer) body.push(t('notification_pray_today', prayer.name));
      await Notifications.scheduleNotificationAsync({
        content: {
          title: t(`hour_${HOURS[i]}`),
          body: body.join('\n'),
          sound: 'default',
          data: prayer ? { prayer: prayerKey(prayer) } : saint ? { saint: saintKey(saint.saint) } : {},
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
      });
    }
  }
}
