import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Reader } from '@/components/Reader';
import { Eyebrow, T, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { saintKey } from '@/lib/queries';
import { saintShare } from '@/lib/share';
import { colors } from '@/lib/theme';

export default function SaintPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, language, saints } = useStore();
  const palette = usePalette();
  const saint = saints.find((s) => saintKey(s) === id);
  if (!saint) return null;
  const share = saintShare(saint, language, t);
  const traditions = !saint.tradition || saint.tradition === 'all' ? ''
    : saint.tradition.split(',').map((x) => t(`tradition_${x.trim()}`)).join(' · ');
  return (
    <Reader share={share}>
      {(size) => (
        <>
          <Eyebrow>{t('saint_feast_day_format', share.date)}</Eyebrow>
          <T serif bold size={30} color={colors.onBackground}>{saint.name}</T>
          {!!traditions && <T size={12} color={palette.accentSoft}>{traditions}</T>}
          {!!saint.patronOf && <T color={colors.muted}>{t('saint_patron_prefix', saint.patronOf)}</T>}
          <T serif size={size + 6} color={colors.onBackground} selectable>{saint.description}</T>
        </>
      )}
    </Reader>
  );
}
