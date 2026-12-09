import React from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors, DISCLAIMER, fonts, radius, space, Tone, toneColors } from '../theme';
import { FadeIn, haptic, PressableScale, useAnimatedPercent } from './motion';

// ---------- Text ----------
type Variant = 'display' | 'h1' | 'h2' | 'title' | 'body' | 'small' | 'caption' | 'overline';
const variantStyle: Record<Variant, TextStyle> = {
  display: { fontSize: 64, lineHeight: 68, fontFamily: fonts.bold, letterSpacing: -1.5 },
  h1: { fontSize: 24, lineHeight: 30, fontFamily: fonts.bold, letterSpacing: -0.2 },
  h2: { fontSize: 22, lineHeight: 28, fontFamily: fonts.semibold },
  title: { fontSize: 15, lineHeight: 20, fontFamily: fonts.semibold },
  body: { fontSize: 15, lineHeight: 21, fontFamily: fonts.regular },
  small: { fontSize: 13, lineHeight: 19, fontFamily: fonts.regular },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: fonts.regular },
  overline: { fontSize: 13, lineHeight: 16, fontFamily: fonts.semibold, letterSpacing: 0.5, textTransform: 'uppercase' },
};

export function T({
  v = 'body',
  color = colors.text,
  weight,
  style,
  children,
  ...rest
}: {
  v?: Variant;
  color?: string;
  weight?: keyof typeof fonts;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  numberOfLines?: number;
  accessibilityRole?: 'header' | 'text';
}) {
  return (
    <Text
      {...rest}
      style={[variantStyle[v], { color }, weight ? { fontFamily: fonts[weight] } : null, style]}
    >
      {children}
    </Text>
  );
}

// ---------- Layout ----------
export function Screen({
  children,
  scroll = true,
  footer,
  padTop = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  footer?: React.ReactNode;
  padTop?: boolean;
}) {
  const body = (
    <FadeIn style={{ flex: 1 }}>
      <View style={[styles.screenBody, !padTop && { paddingTop: 0 }]}>{children}</View>
    </FadeIn>
  );
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {footer ? (
        <FadeIn delay={120} distance={8}>
          <View style={styles.footer}>{footer}</View>
        </FadeIn>
      ) : null}
    </SafeAreaView>
  );
}

export function Card({
  children,
  style,
  tone,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'accent' | 'green' | 'red' | 'caution';
}) {
  const tinted = tone ? { backgroundColor: toneColors[tone].bg, borderWidth: 0 } : null;
  return <View style={[styles.card, tinted, style]}>{children}</View>;
}

export function Row({
  children,
  style,
  gap = space.sm,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
}) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
}

// ---------- Controls ----------
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  icon?: keyof typeof Feather.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const isPrimary = variant === 'primary';
  const fg = isPrimary ? colors.onPrimary : colors.text;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      scaleTo={0.97}
      style={[
        styles.button,
        isPrimary && { backgroundColor: colors.primary },
        variant === 'secondary' && { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={16} color={fg} /> : null}
      <T v="body" weight="semibold" color={fg} style={{ fontSize: 16 }}>
        {label}
      </T>
    </PressableScale>
  );
}

export function Chip({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: Tone;
  icon?: keyof typeof Feather.glyphMap;
}) {
  const c = toneColors[tone];
  return (
    <View style={[styles.chip, { backgroundColor: c.bg }]}>
      {icon ? <Feather name={icon} size={12} color={c.fg} /> : null}
      <T v="caption" weight="semibold" color={c.fg}>
        {label}
      </T>
    </View>
  );
}

/** Selectable chip (ratio chips, category filters). */
export function ToggleChip({
  label,
  selected,
  onPress,
  solid,
  dashed,
  full,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  solid?: boolean;
  dashed?: boolean;
  full?: boolean; // full-width, 44px tall (vote choices)
}) {
  const sel = selected
    ? solid
      ? { backgroundColor: colors.accent, borderColor: colors.accent }
      : { backgroundColor: colors.accentTint, borderColor: colors.accent }
    : { backgroundColor: dashed ? 'transparent' : colors.card, borderColor: dashed ? colors.subtleBorder : colors.border };
  const fg = selected ? (solid ? colors.onPrimary : colors.accent) : dashed ? colors.neutralText : colors.text;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      feedback="select"
      scaleTo={0.94}
      style={[
        styles.toggleChip,
        sel,
        dashed && { borderStyle: 'dashed' },
        full && { minHeight: 44, alignSelf: 'stretch', borderWidth: selected ? 1.5 : 1 },
      ]}
    >
      <T v="small" weight={selected ? 'semibold' : 'medium'} color={fg}>
        {label}
      </T>
    </PressableScale>
  );
}

export function ProgressBar({
  value,
  color = colors.accent,
  height = 6,
  label,
}: {
  value: number; // 0-100
  color?: string;
  height?: number;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const a = useAnimatedPercent(pct);
  const width = a.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      style={{ height, borderRadius: height / 2, backgroundColor: colors.track, overflow: 'hidden' }}
    >
      <Animated.View style={{ width, height: '100%', backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}

export function MetricRow({
  label,
  value,
  display,
  status,
  barColor,
  note,
  last,
}: {
  label: string;
  value: number;
  display?: string;
  status?: { label: string; tone: Tone };
  barColor?: string;
  note?: string;
  last?: boolean;
}) {
  return (
    <View style={[{ paddingVertical: 14, gap: 8 }, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="title" style={{ flex: 1 }}>
          {label}
        </T>
        <Row>
          {status ? <Chip label={status.label} tone={status.tone} /> : null}
          <T v="title" style={{ minWidth: 28, textAlign: 'right' }}>
            {display ?? String(Math.round(value))}
          </T>
        </Row>
      </Row>
      <ProgressBar value={value} color={barColor} label={label} />
      {note ? (
        <T v="caption" color={colors.muted}>
          {note}
        </T>
      ) : null}
    </View>
  );
}

export function Disclaimer({ extra }: { extra?: string }) {
  return (
    <T v="caption" color={colors.muted} style={{ textAlign: 'center' }}>
      {extra ? `${extra} ` : ''}
      {DISCLAIMER}
    </T>
  );
}

export function Header({ label, right, onBack }: { label?: string; right?: React.ReactNode; onBack?: () => void }) {
  return (
    <Row style={{ marginLeft: -10, minHeight: 44 }} gap={4}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
      >
        <Feather name="chevron-left" size={22} color={colors.text} />
      </Pressable>
      {label ? (
        <T v="small" weight="semibold" color={colors.muted} style={{ flex: 1 }} numberOfLines={1}>
          {label}
        </T>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      {right}
    </Row>
  );
}

export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.segmented}>
      {options.map((o) => {
        const sel = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }}
            onPress={() => {
              if (o.key !== value) haptic.select();
              onChange(o.key);
            }}
            style={[styles.segment, sel && styles.segmentSelected]}
          >
            <T v="small" weight={sel ? 'semibold' : 'medium'} color={sel ? colors.text : colors.neutralText}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Callout({
  tone = 'accent',
  icon = 'info',
  children,
}: {
  tone?: 'accent' | 'caution' | 'green' | 'red';
  icon?: keyof typeof Feather.glyphMap;
  children: React.ReactNode;
}) {
  const fg = tone === 'caution' ? colors.caution : toneColors[tone].fg;
  const textColor = tone === 'caution' ? colors.cautionText : colors.text;
  return (
    <View style={[styles.callout, { backgroundColor: toneColors[tone].bg }]}>
      <Feather name={icon} size={18} color={fg} style={{ marginTop: 1 }} />
      <T v="small" color={textColor} style={{ flex: 1 }}>
        {children}
      </T>
    </View>
  );
}

export function OptionRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      feedback="select"
      scaleTo={0.98}
      style={[
        styles.option,
        selected
          ? { borderColor: colors.accent, borderWidth: 1.5, backgroundColor: colors.accentTint }
          : { borderColor: colors.border, borderWidth: 1, backgroundColor: colors.card },
      ]}
    >
      <View
        style={[
          styles.radio,
          selected ? { borderWidth: 5, borderColor: colors.accent } : { borderWidth: 1.5, borderColor: colors.subtleBorder },
        ]}
      />
      <T v="body" weight="medium" style={{ flex: 1, fontSize: 16 }}>
        {label}
      </T>
    </PressableScale>
  );
}

export function CheckRow({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  return (
    <PressableScale
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      feedback="select"
      scaleTo={0.98}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 4,
          borderWidth: 1.5,
          borderColor: checked ? colors.accent : colors.subtleBorder,
          backgroundColor: checked ? colors.accent : colors.card,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked ? <Feather name="check" size={14} color={colors.onPrimary} /> : null}
      </View>
      <T v="body" style={{ flex: 1, fontSize: 14 }}>
        {label}
      </T>
    </PressableScale>
  );
}

export function Field({
  label,
  hint,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  emphasis,
}: {
  label: string;
  hint?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'decimal-pad' | 'numeric';
  emphasis?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <T v="small" weight="semibold" style={{ fontSize: 14 }}>
        {label}
        {hint ? <T v="small" color={colors.muted}>{`  ·  ${hint}`}</T> : null}
      </T>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          styles.input,
          multiline && { minHeight: 84, textAlignVertical: 'top', paddingTop: 12 },
          emphasis && { borderColor: colors.accent, borderWidth: 1.5 },
        ]}
      />
    </View>
  );
}

export function ConfidenceSlider({
  value,
  onChange,
  label = 'How sure are you?',
}: {
  value: number;
  onChange: (v: number) => void;
  label?: string;
}) {
  return (
    <Card style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="title">{label}</T>
        <T v="h2" weight="bold" color={colors.accent}>{`${value}%`}</T>
      </Row>
      <Slider
        accessibilityLabel={label}
        minimumValue={0}
        maximumValue={100}
        step={5}
        value={value}
        onValueChange={(v: number) => onChange(Math.round(v))}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.track}
        thumbTintColor={colors.accent}
      />
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="caption" color={colors.muted}>0% guessing</T>
        <T v="caption" color={colors.muted}>50%</T>
        <T v="caption" color={colors.muted}>100% certain</T>
      </Row>
    </Card>
  );
}

export function ListLink({
  title,
  subtitle,
  right,
  onPress,
  last,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.985}
      style={({ pressed }: { pressed: boolean }) => [
        styles.listLink,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
        pressed && { backgroundColor: colors.bg },
      ]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <T v="title">{title}</T>
        {subtitle ? (
          <T v="small" color={colors.muted}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right ?? <Feather name="chevron-right" size={16} color={colors.muted} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  screenBody: { flex: 1, paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xxl, gap: space.lg },
  footer: { paddingHorizontal: space.xl, paddingBottom: 28, paddingTop: space.sm, gap: space.sm, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: space.lg,
  },
  button: {
    height: 52,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.control,
    alignSelf: 'flex-start',
  },
  toggleChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: radius.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    backgroundColor: colors.track,
    borderRadius: radius.control,
  },
  segment: { flex: 1, height: 36, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  segmentSelected: {
    backgroundColor: colors.card,
    shadowColor: colors.text,
    shadowOpacity: 0.08,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  callout: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: radius.card },
  option: {
    minHeight: 56,
    paddingHorizontal: space.lg,
    borderRadius: radius.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  radio: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.card },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    paddingHorizontal: space.md,
    minHeight: 44,
    fontSize: 15,
    fontFamily: fonts.regular,
    color: colors.text,
    outlineColor: colors.accent, // web focus ring in the accent colour
  },
  listLink: {
    minHeight: 64,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
});
