// Share as text, or as a square / story image card. The iOS share sheet offers the installed apps.
import React, { useRef, useState } from 'react';
import { Share, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { useStore } from '@/lib/store';
import { WEBSITE } from '@/lib/links';
import { GhostButton, GoldButton, Sheet, styles, T } from './ui';

export type Shareable = { title: string; body: string; text: string };

export function ShareSheet({ item, onClose }: { item: Shareable | null; onClose: () => void }) {
  const { t } = useStore();
  const card = useRef<View>(null);
  const [story, setStory] = useState(false);

  const shareImage = async () => {
    const uri = await captureRef(card, { format: 'png', width: 1080, height: story ? 1920 : 1080, result: 'tmpfile' });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
  };

  const limit = story ? 420 : 260;
  const flat = item?.body.replace(/\n/g, ' ').trim() ?? '';
  const excerpt = flat.length <= limit ? flat : `${flat.slice(0, limit).trim()}…`;

  return (
    <Sheet visible={!!item} onClose={onClose}>
      {item && (
        <>
          <T serif bold size={20}>{t('share_sheet_title')}</T>
          <View style={{ alignSelf: 'center', width: story ? 200 : 300, aspectRatio: story ? 9 / 16 : 1 }}>
            <View ref={card} collapsable={false} style={{ flex: 1, backgroundColor: '#0D0A1A', padding: 20, justifyContent: 'space-between' }}>
              <View style={{ flex: 1, justifyContent: story ? 'center' : 'flex-start', gap: 10, overflow: 'hidden' }}>
                <View style={{ width: 26, height: 2, backgroundColor: '#C9A84C' }} />
                <T serif bold size={story ? 15 : 18} color="#F0EAF8">{item.title}</T>
                <T serif size={story ? 10 : 12} color="#D4C8E8">{excerpt}</T>
              </View>
              <View>
                <T size={8} color="#9985B8">✝  Sanctus: Christian Prayer</T>
                <T size={8} color="#C9A84C">{WEBSITE}</T>
              </View>
            </View>
          </View>
          <View style={[styles.row, { justifyContent: 'center' }]}>
            <GhostButton label="1:1" onPress={() => setStory(false)} style={{ opacity: story ? 0.5 : 1 }} />
            <GhostButton label="9:16" onPress={() => setStory(true)} style={{ opacity: story ? 1 : 0.5 }} />
          </View>
          <GoldButton label={t('share_action')} onPress={() => shareImage().catch(() => {})} />
          <GhostButton label={t('share_more_option')} onPress={() => Share.share({ message: item.text }).catch(() => {})} />
          <GhostButton label={t('close')} onPress={onClose} />
        </>
      )}
    </Sheet>
  );
}

