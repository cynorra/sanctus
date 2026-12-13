import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle } from 'react-native-svg';
import { GhostButton, Screen, T, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

const TOTAL = 100;
const R = 130;
const C = 2 * Math.PI * R;

export default function JesusPrayer() {
  const { t, textSize, recordPrayer } = useStore();
  const palette = usePalette();
  const [count, setCount] = useState(0);

  const pray = () => {
    if (count >= TOTAL) return;
    const n = count + 1;
    setCount(n);
    if (n % 33 === 0 || n === TOTAL) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (n === TOTAL) recordPrayer();
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 16 }}>
        <T serif bold size={28} center color={colors.onBackground}>{t('jesus_prayer_title')}</T>
        <T serif size={textSize + 5} center color={colors.onBackground}>{t('jesus_prayer_text')}</T>
        <Pressable onPress={pray} style={({ pressed }) => ({ width: 280, height: 280, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Svg width={280} height={280} style={{ position: 'absolute' }}>
            <Circle cx={140} cy={140} r={R} stroke={palette.accent + '30'} strokeWidth={8} fill="none" />
            <Circle cx={140} cy={140} r={R} stroke={palette.accent} strokeWidth={8} fill="none" strokeLinecap="round"
              strokeDasharray={`${C} ${C}`} strokeDashoffset={C * (1 - count / TOTAL)} transform="rotate(-90 140 140)" />
          </Svg>
          <T bold size={56} color={colors.onBackground}>{count}</T>
          <T color={colors.muted}>{t('jesus_prayer_of_total', TOTAL)}</T>
        </Pressable>
        <T size={13} color={colors.muted}>{t('jesus_prayer_tap')}</T>
        {count >= TOTAL && <GhostButton label={t('jesus_prayer_again')} onPress={() => setCount(0)} />}
      </View>
    </Screen>
  );
}
