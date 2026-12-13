// Shared frame for the prayer and saint pages: back, text size, favourite, share.
import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { Banner } from './BannerAd';
import { Shareable, ShareSheet } from './ShareSheet';
import { IconButton, Screen, styles, usePalette } from './ui';

export function Reader({ share, favoriteKey, children }: { share: Shareable; favoriteKey?: string; children: (size: number) => React.ReactNode }) {
  const { t, textSize, favorites, update } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const [sharing, setSharing] = useState(false);
  const favorite = !!favoriteKey && favorites.includes(favoriteKey);
  const resize = (step: number) => update((s) => ({ textSize: Math.min(26, Math.max(12, s.textSize + step)) }));
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Screen>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <IconButton name="arrow_back" label={t('content_desc_back')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <View style={styles.row}>
            <IconButton name="font_decrease" label={t('content_desc_decrease_font')} onPress={() => resize(-2)} />
            <IconButton name="font_increase" label={t('content_desc_increase_font')} onPress={() => resize(2)} />
            {favoriteKey && (
              <IconButton name="favorite" label={t('favorite')} color={favorite ? palette.accent : colors.faint}
                onPress={() => update((s) => ({ favorites: favorite ? s.favorites.filter((k) => k !== favoriteKey) : [...s.favorites, favoriteKey] }))} />
            )}
            <IconButton name="share" label={t('content_desc_share')} onPress={() => setSharing(true)} />
          </View>
        </View>
        {children(textSize)}
      </Screen>
      <Banner />
      <ShareSheet item={sharing ? share : null} onClose={() => setSharing(false)} />
    </View>
  );
}
