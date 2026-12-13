import React, { useEffect, useRef } from 'react';
import { Alert, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import * as StoreReview from 'expo-store-review';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StoreProvider, useStore } from '@/lib/store';
import { scheduleReminders } from '@/lib/notifications';
import { SCREENSHOT_MODE } from '@/lib/ads';
import { prayerKey, prayerOfTheDay } from '@/lib/queries';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Inter-Regular': require('@/assets/fonts/Inter-Regular.ttf'),
    'Inter-Bold': require('@/assets/fonts/Inter-Bold.ttf'),
    'EBGaramond-Regular': require('@/assets/fonts/EBGaramond-Regular.ttf'),
    'EBGaramond-Bold': require('@/assets/fonts/EBGaramond-Bold.ttf'),
  });
  if (!fontsLoaded) return null;
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <App />
    </StoreProvider>
  );
}

function App() {
  const store = useStore();
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const opened = useRef<string | null>(null);
  const { notifications, hours, language, tradition, prayers, saints, onboardingDone, streakDay } = store;

  useEffect(() => {
    if (!onboardingDone) router.replace('/onboarding');
  }, [onboardingDone, router]);

  // streakDay changes on the first prayer of a day, which also refreshes the next ten days.
  useEffect(() => {
    if (onboardingDone && !SCREENSHOT_MODE) scheduleReminders({ enabled: notifications, hours, language, tradition, prayers, saints });
  }, [onboardingDone, notifications, hours, language, tradition, prayers, saints, streakDay]);

  // A reminder opens the prayer (or saint) it mentioned.
  useEffect(() => {
    if (!response || opened.current === response.notification.request.identifier) return;
    opened.current = response.notification.request.identifier;
    const data = response.notification.request.content.data as { prayer?: string; saint?: string };
    if (data.prayer) router.push({ pathname: '/prayer/[id]', params: { id: data.prayer } });
    else if (data.saint) router.push({ pathname: '/saint/[id]', params: { id: data.saint } });
  }, [response, router]);

  useReviewPrompt();
  useScreenshotTour();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, direction: language === 'ar' ? 'rtl' : 'ltr' }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </View>
  );
}

/** Screenshot builds walk through the store screens, 20 seconds each. */
function useScreenshotTour() {
  const router = useRouter();
  const { prayers, language, tradition } = useStore();
  useEffect(() => {
    if (!SCREENSHOT_MODE) return;
    const prayer = prayerOfTheDay(prayers, language, tradition);
    const steps = [
      () => router.navigate('/prayers'),
      () => prayer && router.push({ pathname: '/prayer/[id]', params: { id: prayerKey(prayer) } }),
      () => { router.back(); router.navigate('/rosary'); },
      () => router.navigate('/saints'),
      () => router.push('/calendar'),
    ];
    const timers = steps.map((step, i) => setTimeout(step, (i + 1) * 20000));
    return () => timers.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** From the second launch, at most twice, three weeks apart. */
function useReviewPrompt() {
  const { t, onboardingDone } = useStore();
  const asked = useRef(false);
  useEffect(() => {
    if (!onboardingDone || asked.current || SCREENSHOT_MODE) return;
    asked.current = true;
    (async () => {
      const KEY = 'sanctus_review';
      const s = { launches: 0, shown: 0, last: 0, never: false, ...JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') };
      s.launches += 1;
      const save = () => AsyncStorage.setItem(KEY, JSON.stringify(s));
      await save();
      if (s.never || s.launches < 2 || s.shown >= 2 || Date.now() - s.last < 21 * 86400000) return;
      setTimeout(() => {
        s.shown += 1;
        s.last = Date.now();
        save();
        Alert.alert(t('review_title'), t('review_message'), [
          { text: t('review_never'), onPress: () => { s.never = true; save(); } },
          { text: t('review_later') },
          { text: t('review_rate'), onPress: () => { s.never = true; save(); StoreReview.requestReview().catch(() => {}); } },
        ]);
      }, 6000);
    })().catch(() => {});
  }, [onboardingDone, t]);
}
