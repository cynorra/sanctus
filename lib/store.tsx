import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { LANGUAGES, translator } from './i18n';
import { loadContent, syncContent } from './content';
import { SCREENSHOT_MODE } from './ads';
import type { Prayer, Saint } from './queries';

export const DEFAULT_HOURS = [6, 9, 12, 15, 18, 21].map((h) => ({ minutes: h * 60, on: true }));

export type JournalEntry = { id: number; text: string; answered: boolean };

export type State = {
  language: string;
  tradition: string;
  onboardingDone: boolean;
  notifications: boolean;
  hours: { minutes: number; on: boolean }[];
  textSize: number;
  translation: string;
  favorites: string[];
  streakDay: number;
  streakCount: number;
  journal: JournalEntry[];
  plans: Record<string, number>;
};

const deviceLanguage = () => {
  const code = getLocales()[0]?.languageCode ?? 'en';
  return LANGUAGES.some(([c]) => c === code) ? code : 'en';
};

const initial = (): State => ({
  language: deviceLanguage(), tradition: 'general', onboardingDone: false, notifications: true,
  hours: DEFAULT_HOURS, textSize: 16, translation: 'RSV-2CE', favorites: [], streakDay: 0, streakCount: 0,
  journal: [], plans: {},
  // Store screenshots start past onboarding, on a tradition that shows the rosary.
  ...(SCREENSHOT_MODE ? { onboardingDone: true, tradition: 'catholic' } : {}),
});

const KEY = 'sanctus_state_v1';
const todayIndex = () => {
  const now = new Date();
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
};

type Store = State & {
  update: (patch: Partial<State> | ((s: State) => Partial<State>)) => void;
  recordPrayer: () => void;
  streak: number;
  t: ReturnType<typeof translator>['t'];
  list: ReturnType<typeof translator>['list'];
  prayers: Prayer[];
  saints: Saint[];
};

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const [content, setContent] = useState(loadContent);
  const [, setDay] = useState(todayIndex);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setState({ ...initial(), ...(raw ? JSON.parse(raw) : {}) }))
      .catch(() => setState(initial()))
      .finally(() => { loaded.current = true; });
    syncContent().then((changed) => changed && setContent(loadContent()));
    // Daily picks must roll over when the app comes back on a new day.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setDay(todayIndex()));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (state && loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const update = useCallback<Store['update']>((patch) => {
    setState((s) => (s ? { ...s, ...(typeof patch === 'function' ? patch(s) : patch) } : s));
  }, []);

  const recordPrayer = useCallback(() => {
    update((s) => {
      const today = todayIndex();
      if (s.streakDay === today) return {};
      return { streakDay: today, streakCount: today - s.streakDay === 1 ? s.streakCount + 1 : 1 };
    });
  }, [update]);

  const tr = useMemo(() => translator(state?.language ?? 'en'), [state?.language]);

  if (!state) return null;
  const value: Store = {
    ...state, ...tr, ...content, update, recordPrayer,
    streak: todayIndex() - state.streakDay <= 1 ? state.streakCount : 0,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error('StoreProvider missing');
  return store;
}
