import { useEffect, useState } from 'react';
import mobileAds, { AdsConsent, MaxAdContentRating, TestIds } from 'react-native-google-mobile-ads';

/** Banner unit of the "Sanctus iOS" AdMob app. */
export const BANNER_UNIT_ID: string = __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-4674211063760769/4238065119';

export const SCREENSHOT_MODE = process.env.EXPO_PUBLIC_SCREENSHOTS === '1';

let started: Promise<boolean> | null = null;

/** UMP consent (which also presents the ATT prompt when configured in AdMob), then the SDK. */
function start(): Promise<boolean> {
  started ??= (async () => {
    try {
      await AdsConsent.gatherConsent();
    } catch {
      // Offline or no form: whatever was consented before still applies.
    }
    try {
      if (!(await AdsConsent.getConsentInfo()).canRequestAds) {
        started = null;
        return false;
      }
      await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G });
      await mobileAds().initialize();
      return true;
    } catch {
      started = null;
      return false;
    }
  })();
  return started;
}

export function useAdsReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!SCREENSHOT_MODE) start().then(setReady);
  }, []);
  return ready;
}
