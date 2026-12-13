import React, { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { BANNER_UNIT_ID, useAdsReady } from '@/lib/ads';
import { colors } from '@/lib/theme';

/** Anchored adaptive banner; takes no space until an ad has actually loaded. */
export function Banner() {
  const ready = useAdsReady();
  const { width } = useWindowDimensions();
  const [loaded, setLoaded] = useState(false);
  if (!ready) return null;
  return (
    <View style={[{ alignItems: 'center', width, backgroundColor: colors.background }, !loaded && { height: 1, opacity: 0 }]}>
      <BannerAd unitId={BANNER_UNIT_ID} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdLoaded={() => setLoaded(true)} onAdFailedToLoad={() => setLoaded(false)} />
    </View>
  );
}
