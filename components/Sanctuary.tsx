// Peace mode, prayer journal and guided plans (the Android dashboard dialogs).
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, TextInput, View } from 'react-native';
import * as Speech from 'expo-speech';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { Card, Eyebrow, GhostButton, GoldButton, Sheet, styles, T, usePalette } from './ui';

export type Mood = 'peace' | 'anxiety' | 'gratitude' | 'strength' | 'sleep';
export const MOODS: Mood[] = ['peace', 'anxiety', 'gratitude', 'strength', 'sleep'];

export function PeaceSheet({ mood, onClose }: { mood: Mood | null; onClose: () => void }) {
  const { t, language, recordPrayer } = useStore();
  const palette = usePalette();
  const scale = useRef(new Animated.Value(0.8)).current;
  const [phase, setPhase] = useState('peace_breathe_in');

  useEffect(() => {
    if (!mood) return;
    recordPrayer();
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const breathe = (toValue: number, duration: number, next: () => void) =>
      Animated.timing(scale, { toValue, duration, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
        .start(({ finished }) => finished && alive && next());
    // 4s in, 3.5s hold, 5.5s out.
    const cycle = () => {
      setPhase('peace_breathe_in');
      breathe(1.1, 4000, () => {
        setPhase('peace_breathe_hold');
        timer = setTimeout(() => {
          setPhase('peace_breathe_out');
          breathe(0.8, 5500, () => { timer = setTimeout(cycle, 500); });
        }, 3500);
      });
    };
    scale.setValue(0.8);
    cycle();
    return () => { alive = false; clearTimeout(timer); scale.stopAnimation(); Speech.stop(); };
  }, [mood, recordPrayer, scale]);

  const listen = async () => {
    if (await Speech.isSpeakingAsync()) return Speech.stop();
    Speech.speak(`${t(`mood_${mood}_verse`)}. ${t(`mood_${mood}_prayer`)}`, { language, rate: 0.85 });
  };

  return (
    <Sheet visible={!!mood} onClose={onClose}>
      {mood && (
        <View style={{ alignItems: 'center', gap: 16 }}>
          <T serif bold size={22} center color={palette.accentSoft}>{t(`mood_${mood}_title`)}</T>
          <View style={{ width: 156, height: 156, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 1, borderColor: palette.accent + '66', backgroundColor: palette.accent + '22', transform: [{ scale }] }} />
            <Animated.View style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: palette.accent, alignItems: 'center', justifyContent: 'center', transform: [{ scale }] }}>
              <T size={13} bold center color={colors.onGold}>{t(phase)}</T>
            </Animated.View>
          </View>
          <T serif size={17} center color={colors.onBackground}>{t(`mood_${mood}_verse`)}</T>
          <T size={14} center color={colors.muted}>{t(`mood_${mood}_prayer`)}</T>
          <View style={[styles.row, { alignSelf: 'stretch' }]}>
            <GoldButton label={t('peace_listen_audio')} onPress={listen} style={{ flex: 1 }} />
            <GhostButton label={t('peace_amen_close')} onPress={onClose} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </Sheet>
  );
}

export function JournalSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t, journal, update, recordPrayer } = useStore();
  const palette = usePalette();
  const [draft, setDraft] = useState<string | null>(null);

  const save = () => {
    const text = draft?.trim();
    if (!text) return;
    update((s) => ({ journal: [{ id: Date.now(), text, answered: false }, ...s.journal] }));
    recordPrayer();
    setDraft(null);
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <T serif bold size={24} color={colors.onBackground}>{t('journal_title')}</T>
      {draft === null ? (
        <>
          <GoldButton label={t('journal_add_new')} onPress={() => setDraft('')} />
          {journal.length === 0 && <T color={colors.muted} center>{t('journal_input_hint')}</T>}
          {journal.map((e) => (
            <Card key={e.id} style={{ borderColor: e.answered ? colors.success + '55' : palette.accent + '33' }}>
              <Eyebrow color={e.answered ? colors.success : undefined}>
                {t(e.answered ? 'journal_status_answered' : 'journal_status_praying')}
              </Eyebrow>
              <T color={colors.onBackground}>{e.text}</T>
              <View style={[styles.row, { justifyContent: 'space-between' }]}>
                <Pressable hitSlop={8} onPress={() => update((s) => ({ journal: s.journal.map((x) => x.id === e.id ? { ...x, answered: !x.answered } : x) }))}>
                  <T size={12} bold color={palette.accent}>{t(e.answered ? 'journal_mark_praying' : 'journal_mark_answered')}</T>
                </Pressable>
                <Pressable hitSlop={8} onPress={() => update((s) => ({ journal: s.journal.filter((x) => x.id !== e.id) }))}>
                  <T size={12} bold color={colors.error}>{t('journal_delete')}</T>
                </Pressable>
              </View>
            </Card>
          ))}
          <GhostButton label={t('close')} onPress={onClose} />
        </>
      ) : (
        <>
          <TextInput autoFocus multiline value={draft} onChangeText={setDraft} placeholder={t('journal_input_hint')}
            placeholderTextColor={colors.faint} style={[styles.input, { minHeight: 110, textAlignVertical: 'top' }]} />
          <View style={styles.row}>
            <GhostButton label={t('feed_cancel')} onPress={() => setDraft(null)} style={{ flex: 1 }} />
            <GoldButton label={t('journal_save')} disabled={!draft.trim()} onPress={save} style={{ flex: 1 }} />
          </View>
        </>
      )}
    </Sheet>
  );
}

const PLANS = [
  { id: 'peace_7', days: 7, icon: '🕊️', key: 'plan_peace' },
  { id: 'gratitude_7', days: 7, icon: '✨', key: 'plan_gratitude' },
  { id: 'novena_9', days: 9, icon: '🕯️', key: 'plan_novena' },
];

export function PlansSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t, plans, update, recordPrayer } = useStore();
  const palette = usePalette();
  const [openId, setOpenId] = useState<string | null>(null);
  const plan = PLANS.find((p) => p.id === openId);
  const done = plan ? plans[plan.id] ?? 0 : 0;
  const close = () => { setOpenId(null); onClose(); };
  const setDone = (id: string, value: number) => update((s) => ({ plans: { ...s.plans, [id]: value } }));

  return (
    <Sheet visible={visible} onClose={close}>
      {!plan ? (
        <>
          <T serif bold size={24} color={colors.onBackground}>{t('plans_dialog_title')}</T>
          {PLANS.map((p) => {
            const d = plans[p.id] ?? 0;
            return (
              <Card key={p.id} onPress={() => setOpenId(p.id)}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <T serif bold size={17} style={{ flexShrink: 1 }}>{p.icon}  {t(`${p.key}_name`)}</T>
                  <T size={12} bold color={d >= p.days ? colors.success : palette.accent}>{d} / {p.days}</T>
                </View>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: '#26FFFFFF' }}>
                  <View style={{ height: 6, borderRadius: 3, width: `${Math.min(100, (d / p.days) * 100)}%`, backgroundColor: d >= p.days ? colors.success : palette.accent }} />
                </View>
              </Card>
            );
          })}
          <GhostButton label={t('close')} onPress={close} />
        </>
      ) : (
        <>
          <Eyebrow>{t('plan_day_progress_fmt', Math.min(plan.days, done + 1), plan.days)}</Eyebrow>
          <T serif bold size={23} color={colors.onBackground}>{t(`${plan.key}_name`)}</T>
          <Card><T serif size={18} color={colors.onBackground}>{t(`${plan.key}_reflection`)}</T></Card>
          {done < plan.days
            ? <GoldButton label={t('plan_complete_day_fmt', done + 1)} onPress={() => { setDone(plan.id, done + 1); recordPrayer(); close(); }} />
            : <GoldButton label={t('plan_restart')} onPress={() => { setDone(plan.id, 0); setOpenId(null); }} />}
          <GhostButton label={t('content_desc_back')} onPress={() => setOpenId(null)} />
        </>
      )}
    </Sheet>
  );
}
