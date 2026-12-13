import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { Reader } from '@/components/Reader';
import { Eyebrow, GhostButton, styles, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { prayerKey } from '@/lib/queries';
import { prayerShare } from '@/lib/share';
import { colors } from '@/lib/theme';

export default function PrayerPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, prayers, recordPrayer } = useStore();
  const prayer = prayers.find((p) => prayerKey(p) === id);
  const [speaking, setSpeaking] = useState(false);
  const [silence, setSilence] = useState<number | null>(null);

  useEffect(() => { if (prayer) recordPrayer(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { Speech.stop(); }, []);
  useEffect(() => {
    if (!silence) return;
    const timer = setTimeout(() => {
      setSilence(silence - 1);
      if (silence === 1) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, 1000);
    return () => clearTimeout(timer);
  }, [silence]);

  if (!prayer) return null;

  const listen = () => {
    if (speaking) { Speech.stop(); setSpeaking(false); return; }
    setSpeaking(true);
    Speech.speak(`${prayer.name}. ${prayer.content}`, {
      language: prayer.language, rate: 0.85, onDone: () => setSpeaking(false), onError: () => setSpeaking(false),
    });
  };

  return (
    <Reader share={prayerShare(prayer, t)} favoriteKey={prayerKey(prayer)}>
      {(size) => (
        <>
          <Eyebrow>{t(`category_${prayer.category}`)}</Eyebrow>
          <T serif bold size={30} color={colors.onBackground}>{prayer.name}</T>
          <View style={styles.row}>
            <GhostButton label={t(speaking ? 'prayer_audio_stop' : 'prayer_audio_listen')} onPress={listen} style={{ flex: 1 }} />
            <GhostButton style={{ flex: 1 }} onPress={() => setSilence(silence ? null : 60)}
              label={silence === null ? t('prayer_silence_timer') : silence > 0 ? t('prayer_silence_countdown_fmt', silence) : t('prayer_silence_done')} />
          </View>
          <T serif size={size + 6} color={colors.onBackground} selectable>{prayer.content}</T>
        </>
      )}
    </Reader>
  );
}
