import React from 'react';
import {
  Modal, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import ICONS from '@/assets/icons.json';
import { colors, fonts, paletteFor } from '@/lib/theme';
import { useStore } from '@/lib/store';

export const usePalette = () => paletteFor(useStore().tradition);

export const tap = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };

export function Icon({ name, size = 22, color = colors.onSurface }: { name: string; size?: number; color?: string }) {
  const icon = (ICONS as Record<string, { w: number; h: number; paths: { d: string; fill: boolean; stroke: number }[] }>)[name];
  if (!icon) return null;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${icon.w} ${icon.h}`}>
      {icon.paths.map((p, i) => (
        <Path key={i} d={p.d} fill={p.fill ? color : 'none'} stroke={p.stroke ? color : 'none'} strokeWidth={p.stroke}
          strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}

type TProps = TextProps & {
  size?: number; color?: string; serif?: boolean; bold?: boolean; center?: boolean; style?: StyleProp<TextStyle>;
};

export function T({ size = 15, color = colors.onSurface, serif, bold, center, style, ...rest }: TProps) {
  return (
    <Text {...rest} style={[{
      color, fontSize: size, fontFamily: serif ? (bold ? fonts.serifBold : fonts.serif) : bold ? fonts.sansBold : fonts.sans,
      lineHeight: Math.round(size * (serif ? 1.42 : 1.35)), textAlign: center ? 'center' : undefined,
    }, style]} />
  );
}

export const Eyebrow = ({ children, color }: { children: React.ReactNode; color?: string }) => {
  const palette = usePalette();
  return <T size={11} bold color={color ?? palette.accent} style={{ letterSpacing: 1.6, textTransform: 'uppercase' }}>{children}</T>;
};

export function Card({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const palette = usePalette();
  return (
    <Pressable disabled={!onPress} onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: palette.card }, pressed && styles.pressed, style]}>
      {children}
    </Pressable>
  );
}

export function GoldButton({ label, onPress, disabled, style }: { label: string; onPress: () => void; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const palette = usePalette();
  return (
    <Pressable disabled={disabled} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : 1 }, pressed && styles.pressed, style]}>
      <LinearGradient colors={[palette.accentSoft, palette.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.button}>
        <T bold color={colors.onGold}>{label}</T>
      </LinearGradient>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [styles.button, styles.ghost, pressed && styles.pressed, style]}>
      <T bold size={14}>{label}</T>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && { borderColor: palette.accent, backgroundColor: palette.accent + '22' }]}>
      <T size={13} bold={selected} color={selected ? palette.accentSoft : colors.muted}>{label}</T>
    </Pressable>
  );
}

export function IconButton({ name, onPress, label, color }: { name: string; onPress: () => void; label: string; color?: string }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" hitSlop={8} onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Icon name={name} size={20} color={color} />
    </Pressable>
  );
}

/** Screen background and safe area. `scroll` is off for screens that bring their own list. */
export function Screen({ children, scroll = true, top = true }: { children: React.ReactNode; scroll?: boolean; top?: boolean }) {
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: top ? insets.top : 0 }}>
      <LinearGradient colors={[palette.glow + '1F', 'transparent']} style={styles.aurora} pointerEvents="none" />
      {scroll
        ? <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        : <View style={{ flex: 1, paddingHorizontal: 18 }}>{children}</View>}
    </View>
  );
}

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { borderColor: palette.accent + '55', paddingBottom: insets.bottom + 16 }]}>
        <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ gap: 12 }}>
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

export const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, borderColor: colors.stroke, padding: 18, gap: 8 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  button: { borderRadius: 24, paddingVertical: 13, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  ghost: { backgroundColor: colors.surface, borderWidth: 1, borderColor: '#1EFFFFFF' },
  chip: { borderRadius: 18, borderWidth: 1, borderColor: colors.stroke, paddingVertical: 7, paddingHorizontal: 14 },
  iconButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#10FFFFFF' },
  content: { padding: 18, paddingBottom: 32, gap: 14 },
  aurora: { position: 'absolute', top: 0, left: 0, right: 0, height: 320 },
  backdrop: { flex: 1, backgroundColor: '#B0000000' },
  sheet: { maxHeight: '86%', backgroundColor: colors.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, padding: 22 },
  input: { backgroundColor: '#18FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: colors.stroke, paddingHorizontal: 14, paddingVertical: 12, color: colors.onBackground, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
