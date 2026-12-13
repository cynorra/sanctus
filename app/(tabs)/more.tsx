import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus } from 'react-native-google-mobile-ads';
import { Card, Chip, Eyebrow, GhostButton, Screen, Sheet, styles, T, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { formatTime, LANGUAGES } from '@/lib/i18n';
import { requestPermission } from '@/lib/notifications';
import { PRIVACY_URL, WEBSITE } from '@/lib/links';
import { TRADITIONS } from '@/lib/traditions';
import { colors } from '@/lib/theme';

const TRANSLATIONS = ['RSV-2CE', 'Vulgate', 'Douay-Rheims', 'ESV-CE'];

function Row({ title, sub, onPress }: { title: string; sub?: string; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <T bold>{title}</T>
      {!!sub && <T size={12} color={colors.muted}>{sub}</T>}
    </Card>
  );
}

export default function More() {
  const { t, list, language, tradition, notifications, hours, translation, update } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const [languages, setLanguages] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const names = list('hour_names_short');

  useEffect(() => {
    AdsConsent.getConsentInfo()
      .then((i) => setPrivacy(i.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED))
      .catch(() => {});
  }, []);

  const toggleNotifications = async (on: boolean) => {
    // Denied earlier: iOS will not ask again, so send the user to Settings.
    if (on && !(await requestPermission())) return Linking.openSettings();
    update({ notifications: on });
  };

  const setHour = (index: number, patch: Partial<{ minutes: number; on: boolean }>) =>
    update((s) => ({ hours: s.hours.map((h, i) => (i === index ? { ...h, ...patch } : h)) }));

  const clear = () =>
    Alert.alert(t('settings_clear_cache_title'), t('settings_clear_cache_sub'), [
      { text: t('feed_cancel'), style: 'cancel' },
      {
        text: t('feed_delete'), style: 'destructive',
        onPress: () => { update({ journal: [], plans: {}, favorites: [], streakCount: 0, streakDay: 0 }); Alert.alert(t('settings_clear_cache_done')); },
      },
    ]);

  return (
    <Screen>
      <T serif bold size={30} color={colors.onBackground}>{t('sanctuary_settings_title')}</T>

      <Eyebrow>{t('settings_section_tradition')}</Eyebrow>
      <View style={styles.wrap}>
        {TRADITIONS.map((id) => <Chip key={id} label={t(`tradition_${id}`)} selected={tradition === id} onPress={() => update({ tradition: id })} />)}
      </View>
      <Row title={t('nav_calendar')} onPress={() => router.push('/calendar')} />

      <Eyebrow>{t('settings_section_language')}</Eyebrow>
      <Row title={LANGUAGES.find(([c]) => c === language)?.[1] ?? 'English'} sub={t('settings_all_languages')} onPress={() => setLanguages(true)} />

      <Eyebrow>{t('settings_scripture_translation')}</Eyebrow>
      <View style={styles.wrap}>
        {TRANSLATIONS.map((code) => <Chip key={code} label={code} selected={translation === code} onPress={() => update({ translation: code })} />)}
      </View>

      <Eyebrow>{t('settings_section_notifications')}</Eyebrow>
      <Card>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <T bold>{t('settings_canonical_reminders')}</T>
          <Switch value={notifications} onValueChange={toggleNotifications} trackColor={{ true: palette.accent }} />
        </View>
        {notifications && hours.map((h, i) => (
          <View key={i} style={[styles.row, { justifyContent: 'space-between' }]}>
            <Pressable style={{ flex: 1 }} hitSlop={6} onPress={() => setEditing(editing === i ? null : i)}>
              <T color={h.on ? colors.onSurface : colors.faint}>{names[i]} · <T color={palette.accent}>{formatTime(h.minutes, language)}</T></T>
            </Pressable>
            <Switch value={h.on} onValueChange={(on) => setHour(i, { on })} trackColor={{ true: palette.accent }} />
          </View>
        ))}
        {notifications && editing !== null && (
          <>
            <DateTimePicker mode="time" display="spinner" themeVariant="dark"
              value={new Date(2000, 0, 1, Math.floor(hours[editing].minutes / 60), hours[editing].minutes % 60)}
              onChange={(_, date) => date && setHour(editing, { minutes: date.getHours() * 60 + date.getMinutes() })} />
            <GhostButton label={`✓ ${names[editing]}`} onPress={() => setEditing(null)} />
          </>
        )}
      </Card>

      <Eyebrow>{t('settings_data_privacy')}</Eyebrow>
      {privacy && <Row title={t('settings_ad_privacy_title')} sub={t('settings_ad_privacy_sub')} onPress={() => AdsConsent.showPrivacyOptionsForm().catch(() => {})} />}
      <Row title={t('settings_clear_cache_title')} sub={t('settings_clear_cache_sub')} onPress={clear} />

      <Eyebrow>{t('about_section_title')}</Eyebrow>
      <Row title={t('about_title')} sub={t('about_row_subtitle')} onPress={() => Linking.openURL(PRIVACY_URL)} />
      <T center size={12} color={colors.faint} onPress={() => Linking.openURL(WEBSITE)}>Sanctus v{Constants.expoConfig?.version}</T>

      <Sheet visible={languages} onClose={() => setLanguages(false)}>
        <T serif bold size={20}>{t('select_language')}</T>
        <View style={styles.wrap}>
          {LANGUAGES.map(([code, name]) => <Chip key={code} label={name} selected={code === language} onPress={() => { update({ language: code }); setLanguages(false); }} />)}
        </View>
      </Sheet>
    </Screen>
  );
}
