import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Chip, GoldButton, Icon, Screen, styles, T, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { LANGUAGES } from '@/lib/i18n';
import { requestPermission } from '@/lib/notifications';
import { TRADITIONS } from '@/lib/traditions';
import { colors } from '@/lib/theme';

export default function Onboarding() {
  const { t, language, update } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [allLanguages, setAllLanguages] = useState(false);

  const next = async () => {
    if (step < 2) return setStep(step + 1);
    const granted = await requestPermission().catch(() => false);
    update({ onboardingDone: true, notifications: granted });
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Screen>
        {step === 0 && (
          <View style={{ alignItems: 'center', gap: 16, paddingTop: 48 }}>
            <Icon name="cross" size={72} color={palette.accent} />
            <T serif bold size={34} center color={colors.onBackground}>{t('onboarding_title_1')}</T>
            <T serif size={19} center color={palette.accentSoft}>{t('onboarding_welcome_tagline')}</T>
            <T center color={colors.muted}>{t('onboarding_welcome_body')}</T>
            <View style={[styles.wrap, { justifyContent: 'center' }]}>
              {LANGUAGES.filter(([c]) => allLanguages || c === language || ['en', 'es', 'pt', 'fr'].includes(c)).map(([code, name]) => (
                <Chip key={code} label={name} selected={code === language} onPress={() => update({ language: code })} />
              ))}
              {!allLanguages && <Chip label="…" onPress={() => setAllLanguages(true)} />}
            </View>
          </View>
        )}
        {step === 1 && (
          <>
            <T serif bold size={28} color={colors.onBackground}>{t('onboarding_tradition_title')}</T>
            <T color={colors.muted}>{t('onboarding_tradition_subtitle')}</T>
            {TRADITIONS.map((id) => (
              <Card key={id} onPress={() => { setChoice(id); update({ tradition: id }); }} style={choice === id ? { borderColor: palette.accent } : undefined}>
                <T serif bold size={18}>{t(`tradition_${id}`)}</T>
                <T size={13} color={colors.muted}>{t(`tradition_${id}_desc`)}</T>
              </Card>
            ))}
          </>
        )}
        {step === 2 && (
          <View style={{ alignItems: 'center', gap: 16, paddingTop: 64 }}>
            <Icon name="notification" size={64} color={palette.accent} />
            <T serif bold size={28} center color={colors.onBackground}>{t('onboarding_rhythm_title')}</T>
            <T center color={colors.muted}>{t('onboarding_rhythm_body')}</T>
          </View>
        )}
      </Screen>
      <View style={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 16, gap: 14 }}>
        <View style={[styles.row, { justifyContent: 'center' }]}>
          {[0, 1, 2].map((i) => <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.accent, opacity: i === step ? 1 : 0.28 }} />)}
        </View>
        <GoldButton label={t(step === 2 ? 'onboarding_begin' : 'onboarding_continue')} disabled={step === 1 && !choice} onPress={next} />
      </View>
    </View>
  );
}
