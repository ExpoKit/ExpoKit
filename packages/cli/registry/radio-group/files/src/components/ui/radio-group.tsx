import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { cnProps, alpha, motion, readableOn, useKit } from '@/lib/kit';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK = 'M5 12.5l4.5 4.5L19 7.5';
const CHECK_LEN = 24;

export type RadioGroupVariant = 'default' | 'card' | 'segmented-list' | 'poll';

export interface RadioOption {
  value: string;
  label: string;
  description?: string | undefined;
  /** Leading icon or emoji (card and segmented-list variants). */
  icon?: React.ReactNode | undefined;
  /** Trailing text, e.g. a price ("₹499/mo"). */
  hint?: string | undefined;
  /** Card variant: opens inside the card while it is chosen. */
  details?: React.ReactNode | undefined;
  /** Poll variant: votes so far, without this person's own. */
  votes?: number | undefined;
  disabled?: boolean | undefined;
}

export interface RadioGroupProps {
  options: RadioOption[];
  /** Controlled selection. */
  value?: string | undefined;
  /** Initial selection when uncontrolled. */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  variant?: RadioGroupVariant | undefined;
  direction?: 'vertical' | 'horizontal' | undefined;
  /** Selected colour (default: theme accent). */
  accent?: string | undefined;
  disabled?: boolean | undefined;
  /** Selection tick on change (default true). */
  haptics?: boolean | undefined;
  accessibilityLabel?: string | undefined;
  style?: StyleProp<ViewStyle> | undefined;
  /** Tailwind classes on the root (NativeWind / Uniwind). */
  className?: string | undefined;

}

/**
 * Single-choice list. The dot springs in with a ripple. Cards share one border that glides to the
 * chosen card, where a check badge draws itself; the grouped list slides its highlight the same way.
 */
export function RadioGroup({
  options,
  value,
  defaultValue,
  onValueChange,
  variant = 'default',
  direction = 'vertical',
  accent,
  disabled,
  haptics = true,
  accessibilityLabel,
  style,
    className,
}: RadioGroupProps) {
  const { colors, radius } = useKit();
  const reduce = useReduceMotion();
  const tint = accent ?? colors.accent;
  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;
  const horizontal = direction === 'horizontal';

  const select = (next: string) => {
    if (next === selected) return;
    if (haptics) Haptics.selectionAsync().catch(() => {});
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const list = variant === 'segmented-list';
  const index = options.findIndex((o) => o.value === selected);
  const glide = useGlide(index, reduce);
  // Cards that open keep their own border: the shared one cannot glide between moving targets.
  const opens = variant === 'card' && !horizontal && options.some((o) => o.details);
  const votes = options.reduce((n, o) => n + (o.votes ?? 0), index >= 0 ? 1 : 0);
  const hair = StyleSheet.hairlineWidth;

  return (
    <View {...cnProps(className)}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[
        horizontal ? styles.horizontal : styles.vertical,
        variant === 'default' && { gap: horizontal ? 20 : 14 },
        (variant === 'card' || variant === 'poll') && { gap: 10 },
        list && [styles.list, { borderRadius: radius.lg, borderColor: colors.border, backgroundColor: colors.card }],
        style,
      ]}
    >
      {list && index >= 0 ? (
        // onLayout counts the list's own border; absolute children start inside it.
        <Animated.View
          pointerEvents="none"
          style={[styles.glide, glide.style, { marginLeft: -hair, marginTop: -hair, backgroundColor: alpha(tint, 0.08) }]}
        />
      ) : null}
      {options.map((o, i) =>
        variant === 'poll' ? (
          <PollItem
            key={o.value}
            option={o}
            active={o.value === selected}
            share={index >= 0 && votes ? ((o.votes ?? 0) + (o.value === selected ? 1 : 0)) / votes : null}
            onPress={() => select(o.value)}
            tint={tint}
            disabled={disabled || o.disabled}
            reduce={reduce}
          />
        ) : (
        <RadioItem
          key={o.value}
          option={o}
          active={o.value === selected}
          onPress={() => select(o.value)}
          variant={variant}
          opens={opens}
          horizontal={horizontal}
          first={i === 0}
          onLayout={variant === 'default' ? undefined : glide.onItemLayout(i)}
          tint={tint}
          disabled={disabled || o.disabled}
          reduce={reduce}
        />
        )
      )}
      {variant === 'card' && !opens && index >= 0 ? (
        <Animated.View pointerEvents="none" style={[styles.glide, glide.style, { borderWidth: 2, borderRadius: radius.lg, borderColor: tint }]} />
      ) : null}
    </View>
  );
}

const TRAIL = { damping: 25, stiffness: 170, mass: 0.9 };

/** Four edges that spring to the chosen item. The edges facing it lead and the others trail, so the shape stretches on the way. */
function useGlide(index: number, reduce: boolean) {
  const rects = useRef<{ x: number; y: number; width: number; height: number }[]>([]);
  const [measured, setMeasured] = useState(0);
  const [edge] = useState(() => ({
    left: new Animated.Value(0),
    top: new Animated.Value(0),
    right: new Animated.Value(0),
    bottom: new Animated.Value(0),
    show: new Animated.Value(0),
  }));
  const shown = useRef(-1);

  useEffect(() => {
    const r = rects.current[index];
    if (!r) return;
    const before = shown.current;
    shown.current = index;
    const to = { left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height };
    // First placement, a resize or Reduce Motion: jump there.
    if (reduce || before === index || before < 0) {
      (['left', 'top', 'right', 'bottom'] as const).forEach((k) => edge[k].setValue(to[k]));
      edge.show.setValue(1);
      return;
    }
    const forward = index > before;
    const spring = (k: 'left' | 'top' | 'right' | 'bottom', leads: boolean) =>
      Animated.spring(edge[k], { toValue: to[k], useNativeDriver: false, ...(leads ? motion.snappy : TRAIL) });
    Animated.parallel([spring('left', !forward), spring('top', !forward), spring('right', forward), spring('bottom', forward)]).start();
  }, [index, measured, reduce, edge]);

  const onItemLayout = (i: number) => (e: LayoutChangeEvent) => {
    rects.current[i] = e.nativeEvent.layout;
    if (i === index) setMeasured((n) => n + 1);
  };
  const style = {
    left: edge.left,
    top: edge.top,
    width: Animated.subtract(edge.right, edge.left),
    height: Animated.subtract(edge.bottom, edge.top),
    opacity: edge.show,
  };
  return { style, onItemLayout };
}

interface RadioItemProps {
  option: RadioOption;
  active: boolean;
  onPress: () => void;
  variant: RadioGroupVariant;
  opens: boolean;
  horizontal: boolean;
  first: boolean;
  onLayout?: ((e: LayoutChangeEvent) => void) | undefined;
  tint: string;
  disabled?: boolean | undefined;
  reduce: boolean;
}

function RadioItem({ option, active, onPress, variant, opens, horizontal, first, onLayout, tint, disabled, reduce }: RadioItemProps) {
  const { colors, radius, font } = useKit();
  const ff = font.family ? { fontFamily: font.family } : null;
  // p: colours + svg (JS driver). dot: scale/opacity pops (native). press: press feedback (native).
  // ripple: a ring that expands and fades when the item gets selected, 0 → 1 (native, rests at 1).
  const [p] = useState(() => new Animated.Value(active ? 1 : 0));
  const [dot] = useState(() => new Animated.Value(active ? 1 : 0));
  const [press] = useState(() => new Animated.Value(1));
  const [ripple] = useState(() => new Animated.Value(1));
  const was = useRef(active);

  useEffect(() => {
    const picked = active && !was.current;
    was.current = active;
    // Reduce Motion: colours and the check still fade in, the dot appears at once, no ripple.
    if (reduce) {
      Animated.timing(p, { toValue: active ? 1 : 0, duration: 150, useNativeDriver: false }).start();
      dot.setValue(active ? 1 : 0);
      return;
    }
    Animated.spring(p, { toValue: active ? 1 : 0, useNativeDriver: false, ...motion.snappy }).start();
    Animated.spring(dot, { toValue: active ? 1 : 0, useNativeDriver: true, ...motion.bouncy }).start();
    if (picked) {
      ripple.setValue(0);
      Animated.timing(ripple, { toValue: 1, duration: 560, useNativeDriver: true }).start();
    }
  }, [active, reduce, p, dot, ripple]);

  const rippleStyle = {
    backgroundColor: alpha(tint, 0.35),
    opacity: ripple.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [{ scale: ripple.interpolate({ inputRange: [0, 1], outputRange: [1, 2.3] }) }],
  };

  const pressTo = (to: number) => {
    if (reduce) return press.setValue(1);
    Animated.spring(press, { toValue: to, useNativeDriver: true, ...(to < 1 ? motion.snappy : motion.bouncy) }).start();
  };

  const fg = colors.foreground;
  const muted = colors.mutedForeground;
  const a11y = {
    accessibilityRole: 'radio' as const,
    accessibilityState: { checked: active, disabled: !!disabled },
    accessibilityLabel: option.label,
    accessibilityHint: option.description,
    disabled,
    onPress,
  };

  const text = (
    <View style={styles.text}>
      <Text numberOfLines={2} style={[styles.label, ff, { color: fg }]}>
        {option.label}
      </Text>
      {option.description ? <Text style={[styles.description, ff, { color: muted }]}>{option.description}</Text> : null}
    </View>
  );

  if (variant === 'card') {
    const lit = (from: string, to: string) => p.interpolate({ inputRange: [0, 1], outputRange: [from, to], extrapolate: 'clamp' });
    const hint = option.hint ? (
      <Animated.Text style={[styles.hint, ff, horizontal && styles.hintColumn, { color: lit(fg, tint) }]}>{option.hint}</Animated.Text>
    ) : null;
    const body = (
      <>
            {option.icon ? (
              <View style={[styles.cardIcon, { borderRadius: radius.md, backgroundColor: colors.muted }]}>{option.icon}</View>
            ) : null}
            <View style={[styles.text, horizontal && styles.cardTextColumn]}>
              <Text numberOfLines={2} style={[styles.label, ff, { color: fg }]}>
                {option.label}
              </Text>
              {option.description ? <Text style={[styles.description, ff, { color: muted }]}>{option.description}</Text> : null}
              {horizontal ? hint : null}
            </View>
            {horizontal ? null : hint}
            <View style={[styles.badgeSlot, horizontal && styles.badgeCorner]}>
              <View style={[styles.badgeRing, { borderColor: colors.input }]} />
              <Animated.View pointerEvents="none" style={[styles.ripple, rippleStyle]} />
              <Animated.View
                style={[styles.badge, { backgroundColor: tint, opacity: dot, transform: [{ scale: dot }] }]}
              >
                <Svg width={14} height={14} viewBox="0 0 24 24">
                  <AnimatedPath
                    d={CHECK}
                    stroke={readableOn(tint)}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    strokeDasharray={CHECK_LEN}
                    strokeDashoffset={p.interpolate({ inputRange: [0.3, 1], outputRange: [CHECK_LEN, 0], extrapolate: 'clamp' }) as unknown as number}
                  />
                </Svg>
              </Animated.View>
            </View>
      </>
    );
    return (
      <Animated.View onLayout={onLayout} style={[horizontal && styles.flex, { opacity: disabled ? 0.5 : 1, transform: [{ scale: press }] }]}>
        <Pressable {...a11y} onPressIn={() => !active && pressTo(0.97)} onPressOut={() => pressTo(1)} style={styles.flexGrow}>
          <Animated.View
            style={[
              styles.card,
              horizontal && styles.cardColumn,
              opens && styles.cardOpens,
              {
                borderRadius: radius.lg,
                borderColor: colors.border,
                backgroundColor: colors.card,
              },
            ]}
          >
            {/* A layer that fades in: mixing a solid colour into a see-through one flashes halfway. */}
            <Animated.View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { borderRadius: Math.max(0, radius.lg - 1.5), backgroundColor: alpha(tint, 0.08), opacity: p }]}
            />
            {opens ? <View style={styles.cardRow}>{body}</View> : body}
            {option.details && opens ? <Reveal open={active} reduce={reduce}>{option.details}</Reveal> : null}
            {opens ? <Animated.View pointerEvents="none" style={[styles.ownBorder, { borderRadius: radius.lg, borderColor: tint, opacity: p }]} /> : null}
          </Animated.View>
        </Pressable>
      </Animated.View>
    );
  }

  if (variant === 'segmented-list') {
    return (
      <Pressable
        {...a11y}
        onLayout={onLayout}
        style={({ pressed }) => [
          styles.listRow,
          horizontal ? styles.flex : null,
          !first && (horizontal ? styles.dividerLeft : styles.dividerTop),
          !first && { borderColor: colors.border },
          { backgroundColor: pressed ? colors.muted : 'transparent', opacity: disabled ? 0.5 : 1 },
        ]}
      >
        {option.icon ? <View style={styles.listIcon}>{option.icon}</View> : null}
        <View style={styles.text}>
          <Animated.Text
            numberOfLines={1}
            style={[styles.label, ff, { color: p.interpolate({ inputRange: [0, 1], outputRange: [fg, tint], extrapolate: 'clamp' }) }]}
          >
            {option.label}
          </Animated.Text>
          {option.description ? <Text style={[styles.description, ff, { color: muted }]}>{option.description}</Text> : null}
        </View>
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <AnimatedPath
            d={CHECK}
            stroke={tint}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={CHECK_LEN}
            strokeDashoffset={p.interpolate({ inputRange: [0, 1], outputRange: [CHECK_LEN, 0], extrapolate: 'clamp' }) as unknown as number}
          />
        </Svg>
      </Pressable>
    );
  }

  return (
    <Pressable
      {...a11y}
      hitSlop={8}
      onPressIn={() => pressTo(0.86)}
      onPressOut={() => pressTo(1)}
      style={[styles.row, horizontal && styles.rowCompact, { opacity: disabled ? 0.5 : 1 }]}
    >
      <Animated.View style={[styles.ringSlot, { transform: [{ scale: press }] }]}>
        <Animated.View pointerEvents="none" style={[styles.ripple, rippleStyle]} />
        <Animated.View
          style={[
            styles.ring,
            {
              borderColor: p.interpolate({ inputRange: [0, 1], outputRange: [colors.input, tint], extrapolate: 'clamp' }),
              backgroundColor: p.interpolate({ inputRange: [0, 1], outputRange: [colors.card, tint], extrapolate: 'clamp' }),
            },
          ]}
        >
          <Animated.View style={[styles.dot, { backgroundColor: readableOn(tint), opacity: dot, transform: [{ scale: dot }] }]} />
        </Animated.View>
      </Animated.View>
      {horizontal && !option.description ? (
        <Text style={[styles.label, styles.shrink, ff, { color: fg }]}>{option.label}</Text>
      ) : (
        text
      )}
    </Pressable>
  );
}

/** Height follows the content, so anything can go inside. */
function Reveal({ open, reduce, children }: { open: boolean; reduce: boolean; children: React.ReactNode }) {
  const [height, setHeight] = useState(0);
  const [p] = useState(() => new Animated.Value(open ? 1 : 0));
  useEffect(() => {
    if (reduce) p.setValue(open ? 1 : 0);
    else Animated.spring(p, { toValue: open ? 1 : 0, useNativeDriver: false, ...motion.snappy }).start();
  }, [open, reduce, p]);
  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      aria-hidden={!open}
      style={{ overflow: 'hidden', opacity: p, height: p.interpolate({ inputRange: [0, 1], outputRange: [0, height], extrapolateLeft: 'clamp' }) }}
    >
      <View onLayout={(e) => setHeight(e.nativeEvent.layout.height)} style={styles.reveal}>
        {children}
      </View>
    </Animated.View>
  );
}

interface PollItemProps {
  option: RadioOption;
  active: boolean;
  /** 0–1 of all votes; null until this person has voted. */
  share: number | null;
  onPress: () => void;
  tint: string;
  disabled?: boolean | undefined;
  reduce: boolean;
}

/** An answer that turns into its own result bar once a vote is in. */
function PollItem({ option, active, share, onPress, tint, disabled, reduce }: PollItemProps) {
  const { colors, radius, font } = useKit();
  const ff = font.family ? { fontFamily: font.family } : null;
  const voted = share !== null;
  // bar: width and the counting number (JS). seen: result fades in (JS). press (native, outer view).
  const [bar] = useState(() => new Animated.Value(share ?? 0));
  const [seen] = useState(() => new Animated.Value(voted ? 1 : 0));
  const [press] = useState(() => new Animated.Value(1));
  const [percent, setPercent] = useState(Math.round((share ?? 0) * 100));

  useEffect(() => {
    const id = bar.addListener(({ value }) => setPercent(Math.round(Math.max(0, value) * 100)));
    return () => bar.removeListener(id);
  }, [bar]);
  useEffect(() => {
    if (reduce) {
      bar.setValue(share ?? 0);
      seen.setValue(voted ? 1 : 0);
      return;
    }
    Animated.parallel([
      Animated.spring(bar, { toValue: share ?? 0, useNativeDriver: false, ...motion.gentle }),
      Animated.timing(seen, { toValue: voted ? 1 : 0, duration: 200, useNativeDriver: false }),
    ]).start();
  }, [share, voted, reduce, bar, seen]);

  const pressTo = (to: number) => {
    if (!reduce) Animated.spring(press, { toValue: to, useNativeDriver: true, ...motion.snappy }).start();
  };

  return (
    <Animated.View style={{ opacity: disabled ? 0.5 : 1, transform: [{ scale: press }] }}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: active, disabled: !!disabled }}
        accessibilityLabel={voted ? `${option.label}, ${Math.round(share * 100)}%` : option.label}
        accessibilityHint={option.description}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => pressTo(0.98)}
        onPressOut={() => pressTo(1)}
        style={[styles.poll, { borderRadius: radius.lg, backgroundColor: colors.muted }]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pollBar,
            {
              borderRadius: radius.lg,
              backgroundColor: active ? alpha(tint, 0.26) : alpha(colors.foreground, 0.08),
              opacity: seen,
              width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }),
            },
          ]}
        />
        {active ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: 1.5, borderRadius: radius.lg, borderColor: tint, opacity: seen }]} /> : null}
        {option.icon ? <View style={styles.listIcon}>{option.icon}</View> : null}
        <View style={styles.text}>
          <Text style={[styles.label, ff, { color: colors.foreground }]}>{option.label}</Text>
          {option.description ? <Text style={[styles.description, ff, { color: colors.mutedForeground }]}>{option.description}</Text> : null}
        </View>
        <Animated.Text style={[styles.hint, ff, { color: colors.foreground, opacity: seen }]}>{percent}%</Animated.Text>
      </Pressable>
    </Animated.View>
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
  vertical: { flexDirection: 'column' },
  horizontal: { flexDirection: 'row', flexWrap: 'wrap' },
  flex: { flex: 1, minWidth: 0 },
  flexGrow: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  // A long label wraps at a large text size instead of running past the edge.
  rowCompact: { alignItems: 'center', flexShrink: 1 },
  shrink: { flexShrink: 1 },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  ringSlot: { alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', width: 22, height: 22, borderRadius: 11 },
  text: { flex: 1, minWidth: 0 },
  label: { fontSize: 15.5, fontWeight: '400', lineHeight: 21 },
  description: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  hint: { fontSize: 16, fontWeight: '400', fontVariant: ['tabular-nums'] },
  hintColumn: { marginTop: 8 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1.5, padding: 16, flexGrow: 1 },
  cardOpens: { flexDirection: 'column', alignItems: 'stretch', gap: 0 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ownBorder: { position: 'absolute', top: -1.5, right: -1.5, bottom: -1.5, left: -1.5, borderWidth: 2 },
  reveal: { position: 'absolute', left: 0, right: 0, top: 0, paddingTop: 14 },
  poll: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 16, paddingVertical: 12, overflow: 'hidden' },
  pollBar: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  glide: { position: 'absolute' },
  cardColumn: { flexDirection: 'column', alignItems: 'flex-start', gap: 10, paddingTop: 14 },
  cardTextColumn: { flex: 0, alignSelf: 'stretch', paddingRight: 18 },
  cardIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  badgeSlot: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  badgeCorner: { position: 'absolute', top: 12, right: 12 },
  badgeRing: { position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 1.5 },
  badge: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  list: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 16, paddingVertical: 12 },
  listIcon: { width: 24, alignItems: 'center' },
  dividerTop: { borderTopWidth: StyleSheet.hairlineWidth },
  dividerLeft: { borderLeftWidth: StyleSheet.hairlineWidth },
});
