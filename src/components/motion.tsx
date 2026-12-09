// Motion system. Calm and quick, with a soft spring on touch (in the spirit of Cal AI):
// - FadeIn: content glides in when a screen or step appears
// - PressableScale: press-down to 0.97 with a springy release, plus a light haptic on phones
// - AnimatedNumber: scores count up when results appear
// Everything respects the system "Reduce motion" setting.

import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';

export const NATIVE = Platform.OS !== 'web'; // useNativeDriver is not available on web
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1); // gentle "ease-out-quint"
export const DURATION = { fast: 160, base: 320, slow: 900 } as const;

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((v) => (reduceMotion = !!v))
  .catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v: boolean) => (reduceMotion = v));
export const motionReduced = () => reduceMotion;

// ---------- Haptics (no-ops on web) ----------
export const haptic = {
  tap: () => NATIVE && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
  select: () => NATIVE && Haptics.selectionAsync().catch(() => {}),
  success: () => NATIVE && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  warning: () => NATIVE && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}),
};

// ---------- FadeIn ----------
export function FadeIn({
  children,
  delay = 0,
  from = 'below',
  distance = 12,
  duration = DURATION.base,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  from?: 'below' | 'right' | 'none';
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = motionReduced();
  const t = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    Animated.timing(t, { toValue: 1, duration, delay, easing: EASE_OUT, useNativeDriver: NATIVE }).start();
  }, [t, delay, duration, reduced]);
  const offset = t.interpolate({ inputRange: [0, 1], outputRange: [reduced || from === 'none' ? 0 : distance, 0] });
  const transform = from === 'right' ? [{ translateX: offset }] : [{ translateY: offset }];
  return <Animated.View style={[{ opacity: t, transform }, style]}>{children}</Animated.View>;
}

/** Wraps each child in a FadeIn with a small stagger, so lists and cards cascade in. */
export function Stagger({ children, step = 45, start = 0 }: { children: React.ReactNode; step?: number; start?: number }) {
  let i = 0;
  return (
    <>
      {React.Children.map(children, (c) =>
        c === null || c === undefined || c === false ? c : <FadeIn delay={start + step * Math.min(i++, 8)}>{c}</FadeIn>,
      )}
    </>
  );
}

// ---------- PressableScale ----------
export function PressableScale({
  children,
  style,
  scaleTo = 0.97,
  feedback = 'tap',
  onPress,
  disabled,
  ...rest
}: Omit<PressableProps, 'style'> & {
  style?: PressableProps['style'];
  scaleTo?: number;
  feedback?: 'tap' | 'select' | 'none';
  children: React.ReactNode;
}) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number) =>
    motionReduced()
      ? s.setValue(1)
      : Animated.spring(s, { toValue: v, useNativeDriver: NATIVE, speed: 40, bounciness: v === 1 ? 8 : 0 }).start();
  return (
    <Animated.View style={{ transform: [{ scale: s }] }}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={(e) => {
          if (!disabled) to(scaleTo);
          rest.onPressIn?.(e);
        }}
        onPressOut={(e) => {
          to(1);
          rest.onPressOut?.(e);
        }}
        onPress={(e) => {
          if (disabled) return;
          if (feedback === 'tap') haptic.tap();
          if (feedback === 'select') haptic.select();
          onPress?.(e);
        }}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

// ---------- AnimatedNumber ----------
export function useCountUp(target: number, duration: number = DURATION.slow) {
  const [v, setV] = useState(motionReduced() ? target : 0);
  const from = useRef(0);
  useEffect(() => {
    if (motionReduced()) {
      setV(target);
      return;
    }
    const start = Date.now();
    const begin = from.current;
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setV(Math.round(begin + (target - begin) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

/** Animated 0-100 value for bars (fills smoothly when the target changes). */
export function useAnimatedPercent(target: number, delay = 0) {
  const a = useRef(new Animated.Value(motionReduced() ? target : 0)).current;
  useEffect(() => {
    if (motionReduced()) {
      a.setValue(target);
      return;
    }
    Animated.timing(a, { toValue: target, duration: 700, delay, easing: EASE_OUT, useNativeDriver: false }).start();
  }, [a, target, delay]);
  return a;
}
