import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Eyebrow, IconButton, Screen, styles, T, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { calendarFor, season } from '@/lib/calendar';
import { calendarEvents } from '@/lib/content';
import { formatDate } from '@/lib/i18n';
import { colors } from '@/lib/theme';

export default function Calendar() {
  const { t, language, tradition } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const { today, upcoming } = calendarFor(tradition, language, calendarEvents, t);
  const feast = today[0];
  return (
    <Screen>
      <View style={styles.row}>
        <IconButton name="arrow_back" label={t('content_desc_back')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <T serif bold size={28} color={colors.onBackground}>{t('nav_calendar')}</T>
      </View>
      <Card style={{ backgroundColor: palette.hero }}>
        <Eyebrow>{t(`season_${season(tradition)}`)}</Eyebrow>
        <T serif bold size={22} color={feast?.isSolemnity ? palette.accent : colors.onBackground}>{feast?.title ?? t('feria_weekday')}</T>
      </Card>
      <Eyebrow>{t('upcoming_solemnities')}</Eyebrow>
      {upcoming.map((e) => (
        <Card key={`${e.title}-${e.on.getTime()}`}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <T serif bold size={17} style={{ flex: 1 }}>{e.title}</T>
            <T size={13} bold color={palette.accent}>{formatDate(e.on, language, { month: 'short', day: 'numeric' })}</T>
          </View>
          <T size={12} color={colors.muted}>{t(e.isSolemnity ? 'calendar_type_solemnity' : e.isFeastDay ? 'calendar_type_feast' : 'calendar_type_memorial')}</T>
        </Card>
      ))}
    </Screen>
  );
}
