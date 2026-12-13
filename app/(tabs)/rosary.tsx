import React, { useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RosaryRing } from '@/components/RosaryRing';
import { Eyebrow, GhostButton, GoldButton, Screen, T, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { formatDate } from '@/lib/i18n';
import { beadAfter, mysteryFor } from '@/lib/rosary';
import { colors } from '@/lib/theme';

export default function Rosary() {
  const { t, list, language, textSize, recordPrayer } = useStore();
  const palette = usePalette();
  const [pos, setPos] = useState({ decade: 0, bead: 0, finished: false });
  const today = new Date();
  const mystery = mysteryFor(today.getDay());
  const lines = list(`mysteries_${mystery}`);
  const { decade, bead, finished } = pos;
  const prayer = finished ? t('prayer_hail_holy_queen')
    : bead === 0 ? t('prayer_our_father')
    : bead <= 10 ? t('rosary_hail_mary_progress', bead)
    : t('prayer_glory_be');

  const next = () => {
    const after = beadAfter(pos);
    Haptics.impactAsync(after.bead === 0 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPos(after);
    if (after.finished) recordPrayer();
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Eyebrow>{formatDate(today, language, { weekday: 'long' })}</Eyebrow>
        <T serif bold size={28} center color={colors.onBackground}>{t(`${mystery}_mysteries`)}</T>
        {!finished && <T center color={palette.accentSoft}>{decade + 1}. {lines[decade]}</T>}
        <RosaryRing decade={decade} bead={bead} finished={finished} color={palette.accent} soft={palette.accentSoft} />
        <T serif size={finished ? textSize + 2 : textSize + 8} center color={colors.onBackground}>{prayer}</T>
        <T size={12} color={colors.muted}>{finished ? t('rosary_complete') : t('rosary_progress', decade + 1, bead)}</T>
      </View>
      {finished
        ? <GhostButton label={t('jesus_prayer_again')} onPress={() => setPos({ decade: 0, bead: 0, finished: false })} />
        : <GoldButton label={t('next_bead')} onPress={next} />}
    </Screen>
  );
}
