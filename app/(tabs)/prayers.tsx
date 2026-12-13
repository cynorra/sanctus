import React, { useState } from 'react';
import { FlatList, ScrollView, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chip, IconButton, Screen, styles, T, usePalette } from '@/components/ui';
import { Shareable, ShareSheet } from '@/components/ShareSheet';
import { useStore } from '@/lib/store';
import { prayerKey, prayerLibrary, prayersFor } from '@/lib/queries';
import { prayerShare } from '@/lib/share';
import { colors } from '@/lib/theme';

const CATEGORIES = ['all', 'morning', 'evening', 'mass', 'rosary', 'devotional', 'scripture'];

export default function Prayers() {
  const { t, language, tradition, prayers, favorites, update } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [share, setShare] = useState<Shareable | null>(null);

  const library = prayerLibrary(prayers, language, tradition);
  const q = query.trim().toLocaleLowerCase(language);
  let data = library.prayers;
  if (q) {
    data = prayersFor(prayers, library.fallback ? 'en' : language, tradition)
      .filter((p) => p.name.toLocaleLowerCase(language).includes(q) || p.content.toLocaleLowerCase(language).includes(q));
  } else if (category === 'favorite') {
    data = data.filter((p) => favorites.includes(prayerKey(p)));
  } else if (category !== 'all') {
    data = data.filter((p) => p.category === category);
  }

  const toggle = (key: string) =>
    update((s) => ({ favorites: s.favorites.includes(key) ? s.favorites.filter((k) => k !== key) : [...s.favorites, key] }));

  return (
    <Screen scroll={false}>
      <View style={[styles.row, { justifyContent: 'space-between', paddingVertical: 12 }]}>
        <T serif bold size={30} color={colors.onBackground}>{t('prayers_title')}</T>
        <Chip label={t(`tradition_${tradition}`)} onPress={() => router.push('/more')} />
      </View>
      <TextInput value={query} onChangeText={setQuery} placeholder={t('search_prayers_hint')} placeholderTextColor={colors.faint} style={styles.input} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0, marginVertical: 10 }} contentContainerStyle={{ gap: 8 }}>
        {[...CATEGORIES, 'favorite'].map((c) => (
          <Chip key={c} label={c === 'favorite' ? `♥ ${t('favorite')}` : t(`category_${c}`)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>
      {library.fallback && <T size={12} color={colors.muted}>{t('no_prayers_in_language')}</T>}
      <FlatList
        data={data}
        keyExtractor={prayerKey}
        contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<T center color={colors.muted}>{t('no_results_found')}</T>}
        renderItem={({ item }) => (
          <Card onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayerKey(item) } })}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <T serif bold size={18} color={colors.onBackground}>{item.name}</T>
                <T size={13} color={colors.muted} numberOfLines={2}>{item.content}</T>
              </View>
              <IconButton name="favorite" label={t('favorite')} color={favorites.includes(prayerKey(item)) ? palette.accent : colors.faint} onPress={() => toggle(prayerKey(item))} />
              <IconButton name="share" label={t('content_desc_share')} onPress={() => setShare(prayerShare(item, t))} />
            </View>
          </Card>
        )}
      />
      <ShareSheet item={share} onClose={() => setShare(null)} />
    </Screen>
  );
}
