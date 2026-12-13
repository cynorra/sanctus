import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import { Banner } from '@/components/BannerAd';
import { Icon, usePalette } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/lib/theme';

export default function TabsLayout() {
  const { t, tradition } = useStore();
  const palette = usePalette();
  const icon = (name: string) => ({ color }: { color: unknown }) => <Icon name={name} color={color as string} />;
  // The counter tab follows the tradition: Jesus Prayer for Orthodox, none for Protestant.
  const rosary = tradition !== 'orthodox' && tradition !== 'protestant';
  return (
    <Tabs
      tabBar={(props) => <View><Banner /><BottomTabBar {...props} /></View>}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.stroke },
        tabBarLabelStyle: { fontFamily: fonts.sans, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav_home'), tabBarIcon: icon('home') }} />
      <Tabs.Screen name="prayers" options={{ title: t('nav_prayers'), tabBarIcon: icon('prayer') }} />
      <Tabs.Screen name="rosary" options={{ title: t('nav_rosary'), tabBarIcon: icon('rosary'), href: rosary ? undefined : null }} />
      <Tabs.Screen name="jesus" options={{ title: t('nav_jesus_prayer'), tabBarIcon: icon('prayer_rope'), href: tradition === 'orthodox' ? undefined : null }} />
      <Tabs.Screen name="saints" options={{ title: t('nav_saints'), tabBarIcon: icon('saint') }} />
      <Tabs.Screen name="more" options={{ title: t('nav_more'), tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}
