import React, { useMemo, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, IconButton, Screen, styles, T, usePalette } from '@/components/ui';
import { Shareable, ShareSheet } from '@/components/ShareSheet';
import { useStore } from '@/lib/store';
import { saintKey, saintsFor } from '@/lib/queries';
import { feastLabel, saintShare } from '@/lib/share';
import { colors } from '@/lib/theme';

export default function Saints() {
  const { t, language, tradition, saints } = useStore();
  const palette = usePalette();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [share, setShare] = useState<Shareable | null>(null);
  const data = useMemo(() => saintsFor(saints, language, tradition, query), [saints, language, tradition, query]);
  return (
    <Screen scroll={false}>
      <T serif bold size={30} color={colors.onBackground} style={{ paddingVertical: 12 }}>{t('nav_saints')}</T>
      <TextInput value={query} onChangeText={setQuery} placeholder={t('search_saints_hint')} placeholderTextColor={colors.faint} style={styles.input} />
      <FlatList
        data={data}
        keyExtractor={saintKey}
        contentContainerStyle={{ gap: 10, paddingVertical: 12 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<T center color={colors.muted}>{t('no_results_found')}</T>}
        renderItem={({ item }) => (
          <Card onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saintKey(item) } })}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <T serif bold size={18} color={colors.onBackground}>{item.name}</T>
                <T size={12} color={palette.accentSoft}>{feastLabel(item.feastDate, language)}</T>
                <T size={13} color={colors.muted} numberOfLines={2}>{item.patronOf}</T>
              </View>
              <IconButton name="share" label={t('content_desc_share')} onPress={() => setShare(saintShare(item, language, t))} />
            </View>
          </Card>
        )}
      />
      <ShareSheet item={share} onClose={() => setShare(null)} />
    </Screen>
  );
}
