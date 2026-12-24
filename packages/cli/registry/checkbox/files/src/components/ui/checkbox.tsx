import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { cnProps, alpha, readableOn, useKit } from '@/lib/kit';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK = 'M5 12.5l4.5 4.5L19 7.5';
const CHECK_LEN = 22;
const DOTS = ['#ff5a36', '#ffb020', '#0aa06e', '#2f8bff', '#7c5cff', '#e64980', '#ffd23f', '#19c3b2'];

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  /** Some, but not all, of the boxes below it are checked: a dash instead of the tick. Tapping reports `true`. */
  indeterminate?: boolean | undefined;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  /** Strike through the label when checked (to-do list style). */
  strike?: boolean;
  size?: number;
  accent?: string;
  disabled?: boolean;
  /** 'square' (default) or 'circle'. */
  shape?: 'square' | 'circle';
  /** Throws a few dots when it is checked, for finishing something. */
  confetti?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
  /** Tailwind classes on the root (NativeWind / Uniwind). */
  className?: string | undefined;

}

/** Checkbox whose tick draws itself in, with a squishy press and a burst ring. */
export function Checkbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  label,
  description,
  strike,
  size = 24,
  accent,
  disabled,
  shape = 'square',
  confetti = false,
  style,
    className,
}: CheckboxProps) {
  const { colors, radius, font } = useKit();
  const reduce = useReduceMotion();
  const ff = font.family ? { fontFamily: font.family } : null;
  const tint = accent ?? colors.accent;
  // The tick must read on the fill: white on a dark accent, ink on a light one (the dark theme's default
  // accent is near-white, where a fixed white tick vanished).
  const tick = accent ? readableOn(accent) : colors.accentForeground;
  const corner = shape === 'circle' ? size / 2 : Math.min(size / 2, radius.sm + 1);
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  const mixed = indeterminate && !on;
  const filled = on || mixed;

  const [progress] = useState(() => new Animated.Value(filled ? 1 : 0)); // fill + tick (JS: drives svg + colour)
  const [dash] = useState(() => new Animated.Value(mixed ? 1 : 0)); // 0 tick, 1 dash (JS)
  const [press] = useState(() => new Animated.Value(1));
  const [burst] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce) dash.setValue(mixed ? 1 : 0);
    else Animated.timing(dash, { toValue: mixed ? 1 : 0, duration: 160, useNativeDriver: false }).start();
  }, [mixed, reduce, dash]);

  useEffect(() => {
    // Reduce Motion: a short fill fade, no burst ring and no press squish.
    if (reduce) {
      Animated.timing(progress, { toValue: filled ? 1 : 0, duration: 150, useNativeDriver: false }).start();
      return;
    }
    Animated.spring(progress, { toValue: filled ? 1 : 0, useNativeDriver: false, speed: 14, bounciness: 0 }).start();
    if (on) {
      burst.setValue(0);
      Animated.timing(burst, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    }
  }, [on, filled, progress, burst, reduce]);

  const toggle = () => {
    if (checked === undefined) setInner(!on);
    onChange?.(!on);
  };

  const border = colors.input;
  const fg = colors.foreground;
  const muted = colors.mutedForeground;

  return (
    <Pressable {...cnProps(className)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: mixed ? 'mixed' : on, disabled }}
      disabled={disabled}
      onPress={toggle}
      onPressIn={() => !reduce && Animated.spring(press, { toValue: 0.82, useNativeDriver: true, speed: 50, bounciness: 0 }).start()}
      onPressOut={() => !reduce && Animated.spring(press, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 0 }).start()}
      style={[styles.row, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      <Animated.View style={{ transform: [{ scale: press }] }}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.burst,
            {
              width: size,
              height: size,
              borderRadius: corner,
              borderColor: tint,
              opacity: burst.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.6, 0] }),
              transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
            },
          ]}
        />
        {confetti
          ? DOTS.map((c, i) => {
              const a = (i / DOTS.length) * Math.PI * 2 - Math.PI / 2;
              const far = size * (i % 2 ? 1.05 : 1.35);
              const dot = size * (i % 2 ? 0.14 : 0.2);
              return (
                <Animated.View
                  key={c}
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: (size - dot) / 2,
                    top: (size - dot) / 2,
                    width: dot,
                    height: dot,
                    borderRadius: dot / 2,
                    backgroundColor: c,
                    opacity: burst.interpolate({ inputRange: [0, 0.1, 0.65, 1], outputRange: [0, 1, 1, 0] }),
                    transform: [
                      { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * far], easing: Easing.out(Easing.cubic) }) },
                      { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * far], easing: Easing.out(Easing.cubic) }) },
                    ],
                  }}
                />
              );
            })
          : null}
        <Animated.View
          style={[
            styles.box,
            {
              width: size,
              height: size,
              borderRadius: corner,
              borderColor: progress.interpolate({ inputRange: [0, 1], outputRange: [border, tint] }),
              backgroundColor: progress.interpolate({ inputRange: [0, 1], outputRange: [alpha(tint, 0), tint] }),
            },
          ]}
        >
          <Svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24">
            <AnimatedPath
              d={CHECK}
              stroke={tick}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity={dash.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) as unknown as number}
              strokeDasharray={CHECK_LEN}
              strokeDashoffset={progress.interpolate({ inputRange: [0, 1], outputRange: [CHECK_LEN, 0], extrapolate: 'clamp' }) as unknown as number}
            />
            <AnimatedPath d="M6 12h12" stroke={tick} strokeWidth={3} strokeLinecap="round" opacity={dash as unknown as number} />
          </Svg>
        </Animated.View>
      </Animated.View>
      {label ? (
        <View style={styles.text}>
          <View style={styles.labelBox}>
            <Animated.Text style={[styles.label, ff, { color: progress.interpolate({ inputRange: [0, 1], outputRange: [fg, strike ? muted : fg] }) }]}>
              {label}
            </Animated.Text>
            {strike ? (
              <Animated.View
                style={[
                  styles.strike,
                  { backgroundColor: muted, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) },
                ]}
              />
            ) : null}
          </View>
          {description ? <Text style={[styles.description, ff, { color: muted }]}>{description}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => alive && setReduce(r))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  box: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  burst: { position: 'absolute', borderWidth: 2 },
  text: { flex: 1, paddingTop: 1 },
  labelBox: { alignSelf: 'flex-start' },
  label: { fontSize: 15.5, fontWeight: '400' },
  strike: { position: 'absolute', left: 0, top: '52%', height: 1.5, borderRadius: 1 },
  description: { fontSize: 13, marginTop: 2, lineHeight: 18 },
});
