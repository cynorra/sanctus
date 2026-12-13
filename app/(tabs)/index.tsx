import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chip, Eyebrow, Icon, IconButton, Screen, styles, T, usePalette } from '@/components/ui';
import { JournalSheet, Mood, MOODS, PeaceSheet, PlansSheet } from '@/components/Sanctuary';
import { Shareable, ShareSheet } from '@/components/ShareSheet';
import { useStore } from '@/lib/store';
import { season } from '@/lib/calendar';
import { formatDate, formatTime } from '@/lib/i18n';
import { prayerKey, prayerOfTheDay, saintKey, saintSpotlight } from '@/lib/queries';
import { prayerShare, saintShare } from '@/lib/share';
import { colors } from '@/lib/theme';

const HOURS = ['lauds', 'terce', 'sext', 'none', 'vespers', 'compline'];

export default function Home() {
  const { t, list, language, tradition, hours, streak, prayers, saints } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const [mood, setMood] = useState<Mood | null>(null);
  const [journal, setJournal] = useState(false);
  const [plans, setPlans] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [share, setShare] = useState<Shareable | null>(null);

  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const all = hours.map((h, i) => ({ ...h, i }));
  const enabled = all.filter((h) => h.on);
  const pool = [...(enabled.length ? enabled : all)].sort((a, b) => a.minutes - b.minutes);
  const next = pool.find((h) => h.minutes > minutes) ?? pool[0];
  const names = list('hour_names_short');
  const prayer = prayerOfTheDay(prayers, language, tradition, now);
  const spot = saintSpotlight(saints, language, tradition, now);
  const spotShare = spot ? saintShare(spot.saint, language, t) : null;
  const greeting = now.getHours() < 12 ? 'greeting_morning' : now.getHours() < 18 ? 'greeting_afternoon' : 'greeting_evening';

  return (
    <Screen>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T bold size={13} color={palette.accent} style={{ letterSpacing: 2 }}>{t('sanctus_brand_mark')}</T>
        <View style={styles.row}>
          {streak > 0 && <T size={12} bold color={palette.accentSoft}>{t('streak_days_short_fmt', streak)}</T>}
          <Chip label={t(`season_${season(tradition, now)}`)} onPress={() => router.push('/calendar')} />
        </View>
      </View>

      <View>
        <T serif bold size={30} color={colors.onBackground}>{t(greeting)}</T>
        <T color={colors.muted}>{formatDate(now, language, { weekday: 'long', month: 'long', day: 'numeric' })}</T>
      </View>

      <Card onPress={() => setExpanded((v) => !v)} style={{ backgroundColor: palette.hero }}>
        <Eyebrow>{t('next_canonical_hour_label')}</Eyebrow>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <T serif bold size={24} color={colors.onBackground}>{names[next.i]} · {formatTime(next.minutes, language)}</T>
          <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}><Icon name="chevron_down" /></View>
        </View>
        {expanded && hours.map((h, i) => (
          <View key={HOURS[i]} style={[styles.row, { justifyContent: 'space-between' }]}>
            <T bold={i === next.i} color={i === next.i ? palette.accent : colors.onSurface}>{t(`hour_${HOURS[i]}`)}</T>
            <T bold={i === next.i} color={i === next.i ? palette.accent : colors.muted}>{formatTime(h.minutes, language)}</T>
          </View>
        ))}
        <Pressable hitSlop={8} onPress={() => router.push('/prayers')}>
          <T size={13} color={palette.accentSoft}>{t('tap_to_begin_prayer')} →</T>
        </Pressable>
      </Card>

      <T bold>{t('sanctuary_mood_header')}</T>
      <View style={styles.wrap}>
        {MOODS.map((m) => <Chip key={m} label={t(`mood_${m}`)} onPress={() => setMood(m)} />)}
      </View>
      <View style={styles.row}>
        {([['peace', () => setMood('peace')], ['journal', () => setJournal(true)], ['plans', () => setPlans(true)]] as const).map(([key, open]) => (
          <Card key={key} onPress={open} style={{ flex: 1, padding: 12 }}>
            <T bold size={13}>{t(`sanctuary_tile_${key}`)}</T>
            <T size={11} color={colors.muted}>{t(`sanctuary_tile_${key}_sub`)}</T>
          </Card>
        ))}
      </View>

      {prayer && (
        <Card onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayerKey(prayer) } })}
          style={{ backgroundColor: colors.parchment, borderColor: colors.parchmentBorder }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Eyebrow color={colors.sepiaSub}>{t('prayer_of_day')}</Eyebrow>
            <IconButton name="share" label={t('content_desc_share')} color={colors.sepia} onPress={() => setShare(prayerShare(prayer, t))} />
          </View>
          <T serif bold size={22} color={colors.sepia}>{prayer.name}</T>
          <T serif size={16} color={colors.sepiaSub} numberOfLines={4}>{prayer.content}</T>
          <T size={13} bold color={colors.sepia}>{t('dashboard_read_chapter')}</T>
        </Card>
      )}

      {spot && spotShare && (
        <Card onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saintKey(spot.saint) } })}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Eyebrow>{t(spot.isToday ? 'saint_of_day' : 'saint_featured')}</Eyebrow>
            <IconButton name="share" label={t('content_desc_share')} onPress={() => setShare(spotShare)} />
          </View>
          <T serif bold size={22} color={colors.onBackground}>{spot.saint.name}</T>
          <T size={12} color={palette.accentSoft}>{t('saint_feast_day_format', spotShare.date)}</T>
          <T color={colors.muted} numberOfLines={3}>{spot.saint.description}</T>
        </Card>
      )}

      <PeaceSheet mood={mood} onClose={() => setMood(null)} />
      <JournalSheet visible={journal} onClose={() => setJournal(false)} />
      <PlansSheet visible={plans} onClose={() => setPlans(false)} />
      <ShareSheet item={share} onClose={() => setShare(null)} />
    </Screen>
  );
}
