import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { cnProps, motion, readableOn, shadowFor, useKit, usePanResponder, type Labels } from '@/lib/kit';

export interface FlipCalendarProps {
  /** Controlled date (its time of day is kept on every change). */
  value?: Date;
  /** Initial date when uncontrolled (default today). */
  defaultValue?: Date;
  /** Called when a page is flipped over (next day) or flipped back (previous day). */
  onChange?: (date: Date) => void;
  /** Earliest day; flipping back past it only nudges the page. */
  minDate?: Date;
  /** Latest day; flipping forward past it only lifts the page a little. */
  maxDate?: Date;
  /** BCP 47 tag for weekday and month names (default: device). */
  locale?: string;
  /** Month band and Sunday colour (default theme accent). */
  accent?: string;
  /** Widest the pad grows (default 300). */
  maxWidth?: number;
  /** A tick when a page passes upright and a soft thud when it lands (default true). */
  haptics?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Tailwind classes on the root (NativeWind / Uniwind). */
  className?: string | undefined;

}

/** A calendar day without a time: `{ y, m: 0–11, d: 1–31 }`. */
export interface Day {
  y: number;
  m: number;
  d: number;
}

const MS_DAY = 86400000;
// Where the pages hang from: the board behind them, and how far down the first page starts.
const BOARD_H = 30;
const PAPER = '#faf8ef';
const INK = '#24221e';
const STOCK = '#ede8db';
const PAGE_TOP = 16;
// A page turning on its own (after you let go, or in a fling) eases out like paper settling.
const TURN = { duration: 510, easing: Easing.bezier(0.28, 0.06, 0.18, 1), useNativeDriver: true };
const QUICK = { duration: 255, easing: Easing.bezier(0.32, 0.72, 0, 1), useNativeDriver: true };
const MAX_CHAIN = 6;

// Map equal travel to equal turns in either direction. A grip near the binding
// needs less travel, but never jumps straight to halfway through a turn.
export function dragAngle(dy: number, grip: number, height: number, back: boolean) {
  const travel = clamp(grip, height * 0.64, height * 0.88);
  const distance = clamp((back ? dy : -dy) / travel, 0, 1);
  // Invert the cylindrical projection near the loose edge. Without that
  // correction the first centimetre barely lifts at all. Blend back to the
  // hinge travel as the page reaches the binding, preserving the midpoint.
  const p = back ? 1 - distance : distance;
  if (p >= 0.5 || p <= 0) return 180 * p;
  const edge = progressUnderFinger(height, height * (1 - p), height, curlRadius(height));
  const blend = Math.min(1, p * 22) * (1 - p * 2) ** 2;
  return 180 * (p + (edge - p) * blend);
}

export function releaseSteps(angle: number, velocity: number, back: boolean) {
  const speed = back ? velocity : -velocity;
  const progress = back ? 180 - angle : angle;
  if (speed < -0.45 || (progress < 90 && speed < 0.55)) return 0;
  return 1 + clamp(Math.floor((speed - 1.45) * 2), 0, MAX_CHAIN);
}

export const dayOf = (date: Date): Day => ({ y: date.getFullYear(), m: date.getMonth(), d: date.getDate() });
const utc = (t: Day) => Date.UTC(t.y, t.m, t.d);
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** The day `n` days after `base` (negative for before). */
export function addDays(base: Day, n: number): Day {
  const t = new Date(utc(base) + n * MS_DAY);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
}

/** Whole days from `a` to `b`, immune to daylight-saving shifts. */
export function daysBetween(a: Day, b: Day) {
  return Math.round((utc(b) - utc(a)) / MS_DAY);
}

/** 1 for 1 January … 365 / 366 for 31 December. */
export function dayOfYear(t: Day) {
  return daysBetween({ y: t.y, m: 0, d: 1 }, t) + 1;
}

/** ISO-8601 week number (weeks start Monday; week 1 holds the year's first Thursday). */
export function isoWeek(t: Day) {
  const wd = (new Date(utc(t)).getUTCDay() + 6) % 7; // Monday = 0
  return Math.floor((dayOfYear(addDays(t, 3 - wd)) - 1) / 7) + 1;
}

/**
 * Where a point of a turning page is. The page hangs from its hinge (y = 0) down to length L; it is
 * turned as far as `p` (0 = lying flat, 1 = turned over the top). Paper doesn't hinge stiffly: the
 * part above the fold line stays flat on the pad, the paper rolls round a cylinder of radius R
 * toward you, and the rest comes back up over the top with its back showing. `s` is the distance
 * along the paper from the hinge; returns y (down the pad) and z (toward you).
 */
export function curlPoint(s: number, p: number, L: number, R: number) {
  const fold = L * (1 - p);
  if (s <= fold) return { y: s, z: 0 };
  const d = s - fold;
  if (d <= Math.PI * R) {
    const a = d / R;
    return { y: fold + R * Math.sin(a), z: R * (1 - Math.cos(a)) };
  }
  return { y: fold - (d - Math.PI * R), z: 2 * R };
}

/**
 * How far the page must be turned so the point `s` along the paper sits at `y` (where the finger
 * is). A point only ever moves up as the page turns, so this is a simple bisection.
 */
export function progressUnderFinger(s: number, y: number, L: number, R: number) {
  if (y >= curlPoint(s, 0, L, R).y) return 0;
  if (y <= curlPoint(s, 1, L, R).y) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (curlPoint(s, mid, L, R).y > y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const yearLength = (y: number) => daysBetween({ y, m: 0, d: 1 }, { y: y + 1, m: 0, d: 1 });

type Names = { days: string[]; months: string[] };
const nameCache = new Map<string, Names>();
const EN: Names = {
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

/** Weekday and month names for a locale, falling back to English where Intl isn't available. */
function namesFor(locale?: string): Names {
  const key = locale ?? '';
  const hit = nameCache.get(key);
  if (hit) return hit;
  let names = EN;
  try {
    const wd = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
    const mo = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
    names = {
      days: EN.days.map((_, i) => wd.format(new Date(Date.UTC(2023, 0, 1 + i)))), // 1 Jan 2023 was a Sunday
      months: EN.months.map((_, i) => mo.format(new Date(Date.UTC(2023, i, 15)))),
    };
  } catch {
    // Keep the English names.
  }
  nameCache.set(key, names);
  return names;
}

interface PageValues {
  /** 0 = lying on the pad, 180 = flipped over the top (hidden behind the pad). */
  flip: Animated.Value;
  /** A small downward nudge when there's no earlier page to bring back. */
  nudge: Animated.Value;
  grip: Animated.Value;
}

/**
 * A top-bound desk calendar as a date picker. Lift a page and it turns up over the rings toward
 * you, its back showing as it passes upright, and the next day is underneath; pull down and
 * yesterday's page swings back over the top onto the pad. The page follows your finger the whole
 * way, a flick finishes the turn, and a hard flick turns several days.
 */
export function FlipCalendar({
  value,
  defaultValue,
  onChange,
  minDate,
  maxDate,
  locale,
  accent,
  maxWidth = 300,
  haptics = true,
  accessibilityLabel,
  style,
  className,
}: FlipCalendarProps) {
  const { colors, radius, dark, labels } = useKit();
  const reduce = useReduceMotion();
  const tint = accent ?? colors.accent;
  const print = useMemo(() => ({ ...colors, card: PAPER, foreground: INK, mutedForeground: '#736d61', border: '#d3cebf' }), [colors]);

  const [start] = useState(() => value ?? defaultValue ?? new Date());
  const clock = useRef({ h: start.getHours(), min: start.getMinutes() });
  const [day, setDay] = useState(() => dayOf(start));

  // Animated values per page, keyed by its date. A page keeps its angle when its role changes, so a
  // page turned over (180) is already yesterday's page, and the one under it is already lying flat.
  const [pages] = useState(() => new Map<number, PageValues>());
  const valuesFor = (t: Day, flipped: boolean) => {
    const k = utc(t);
    let v = pages.get(k);
    if (!v) pages.set(k, (v = { flip: new Animated.Value(flipped ? 180 : 0), nudge: new Animated.Value(0), grip: new Animated.Value(0) }));
    return v;
  };

  const minKey = minDate ? utc(dayOf(minDate)) : -Infinity;
  const maxKey = maxDate ? utc(dayOf(maxDate)) : Infinity;
  const live = useRef({ day, onChange, haptics, reduce, minKey, maxKey });
  useLayoutEffect(() => {
    live.current = { day, onChange, haptics, reduce, minKey, maxKey };
  });
  const canNext = () => utc(addDays(live.current.day, 1)) <= live.current.maxKey;
  const canPrev = () => utc(addDays(live.current.day, -1)) >= live.current.minKey;

  const busy = useRef(false);
  const chain = useRef(0);
  const pending = useRef(false);

  const commit = (delta: 1 | -1) => {
    const next = addDays(live.current.day, delta);
    live.current.day = next;
    pending.current = true;
    setDay(next);
    if (live.current.haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
    live.current.onChange?.(new Date(next.y, next.m, next.d, clock.current.h, clock.current.min));
  };

  /** Turns the top page over the rings (to the next day). */
  function flipOver(quick = false, remaining = 1) {
    if (busy.current || !canNext()) return;
    busy.current = true;
    const v = valuesFor(live.current.day, false);
    if (live.current.reduce) {
      v.flip.setValue(180);
      return commit(1);
    }
    Animated.timing(v.flip, { toValue: 180, ...(quick ? QUICK : { ...TURN, duration: 155 + 355 * remaining }) }).start(({ finished }) => {
      if (finished) commit(1);
      else busy.current = false;
    });
  }

  /** Brings yesterday's page back over the rings onto the pad. */
  function flipBack(quick = false, remaining = 1) {
    if (busy.current || !canPrev()) return;
    busy.current = true;
    const v = valuesFor(addDays(live.current.day, -1), true);
    if (live.current.reduce) {
      v.flip.setValue(0);
      return commit(-1);
    }
    Animated.timing(v.flip, { toValue: 0, ...(quick ? QUICK : { ...TURN, duration: 155 + 355 * remaining }) }).start(({ finished }) => {
      if (finished) commit(-1);
      else busy.current = false;
    });
  }
  const actions = useRef({ flipOver, flipBack });
  useLayoutEffect(() => {
    actions.current = { flipOver, flipBack };
  });

  // After a page change: forget pages that left the pad, then keep turning if a fling asked.
  useLayoutEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const keep = new Set([-1, 0, 1].map((n) => utc(addDays(day, n))));
    for (const k of pages.keys()) if (!keep.has(k)) pages.delete(k);
    busy.current = false;
    if (chain.current !== 0) {
      const forward = chain.current > 0;
      chain.current -= forward ? 1 : -1;
      if (forward ? canNext() : canPrev()) {
        if (forward) flipOver(true);
        else flipBack(true);
      } else chain.current = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  // A controlled value that isn't our own echo jumps straight there.
  const external = value ? utc(dayOf(value)) : null;
  useEffect(() => {
    if (external === null || external === utc(live.current.day) || !value) return;
    clock.current = { h: value.getHours(), min: value.getMinutes() };
    chain.current = 0;
    busy.current = false;
    for (const page of pages.values()) {
      page.flip.stopAnimation();
      page.nudge.stopAnimation();
    }
    pages.clear();
    setDay(dayOf(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [external]);

  const [width, setWidth] = useState(0);
  const W = Math.min(width, maxWidth);
  const H = Math.round(W * 1.08);

  const grip = useRef({
    x: 0, y: 0, angle: 0, started: false, back: false, page: null as PageValues | null,
  });
  const settle = (v: Animated.Value, target: number) => {
    if (live.current.reduce) v.setValue(target);
    else Animated.spring(v, { toValue: target, useNativeDriver: true, ...motion.snappy }).start();
  };
  const pan = usePanResponder({
    onStartShouldSetPanResponder: () => !busy.current,
    onPanResponderTerminationRequest: () => !grip.current.started,
    onPanResponderGrant: (e) => {
      chain.current = 0;
      grip.current = {
        x: e.nativeEvent.locationX, y: e.nativeEvent.locationY - PAGE_TOP,
        started: false, angle: 0, back: false, page: null,
      };
    },
    onPanResponderMove: (_, g) => {
      const hold = grip.current;
      if (!hold.started) {
        if (Math.abs(g.dy) < 5 || Math.abs(g.dy) < Math.abs(g.dx)) return;
        hold.started = true;
        hold.back = g.dy > 0;
        hold.angle = hold.back ? 180 : 0;
        hold.page = hold.back ? (canPrev() ? valuesFor(addDays(live.current.day, -1), true) : null) : valuesFor(live.current.day, false);
      }
      if (!hold.page) {
        if (!live.current.reduce) valuesFor(live.current.day, false).nudge.setValue(clamp(g.dy * 0.13, 0, 13));
        return;
      }
      const next = dragAngle(g.dy, hold.back ? H - hold.y : hold.y, H, hold.back);
      const angle = !hold.back && !canNext() ? Math.min(next * 0.32, 31) : next;
      if ((angle >= 90) !== (hold.angle >= 90) && live.current.haptics) Haptics.selectionAsync().catch(() => {});
      hold.angle = angle;
      if (!live.current.reduce) {
        // The weight follows the hand across the hinge. Dragging inward
        // carries the original corner across the sheet before it straightens.
        hold.page.grip.setValue(clamp((2 * hold.x - g.dx * 1.4) / W - 1, -1, 1));
        hold.page.flip.setValue(angle);
      }
    },
    onPanResponderRelease: (_, g) => {
      const hold = grip.current;
      if (!hold.started) {
        if (Math.abs(g.dx) < 7 && Math.abs(g.dy) < 7) {
          if (hold.x < W / 2) actions.current.flipBack();
          else actions.current.flipOver();
        }
        return;
      }
      if (!hold.page) return settle(valuesFor(live.current.day, false).nudge, 0);
      // Let the lateral strain relax independently of the vertical roll.
      settle(hold.page.grip, 0);
      const steps = releaseSteps(hold.angle, Math.abs(g.dy) < 14 ? 0 : g.vy, hold.back);
      if (!steps || (!hold.back && !canNext())) return settle(hold.page.flip, hold.back ? 180 : 0);
      chain.current = (hold.back ? -1 : 1) * (steps - 1);
      if (hold.back) actions.current.flipBack(false, hold.angle / 180);
      else actions.current.flipOver(false, 1 - hold.angle / 180);
    },
    onPanResponderTerminate: () => {
      settle(valuesFor(live.current.day, false).nudge, 0);
      const hold = grip.current;
      if (hold.page) {
        settle(hold.page.grip, 0);
        settle(hold.page.flip, hold.back ? 180 : 0);
      }
    },
  });

  const names = namesFor(locale);
  const spoken = (t: Day) => `${names.days[new Date(utc(t)).getUTCDay()]}, ${t.d} ${names.months[t.m]} ${t.y}`;
  const prevDay = addDays(day, -1);
  const nextDay = addDays(day, 1);
  const corner = radius.scale(8);
  const pageProps = { W, H, tint, names, labels, colors: print, corner };
  const top = valuesFor(day, false);

  return (
    <View {...cnProps(className)}
      {...(Platform.OS === 'web' ? {
        tabIndex: 0 as const,
        onKeyDown: (event: { nativeEvent: unknown; preventDefault(): void }) => {
          const { key } = event.nativeEvent as { key: string };
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return;
          event.preventDefault();
          if (key === 'ArrowLeft' || key === 'ArrowDown') flipBack();
          else flipOver();
        },
      } : {})}
      onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel ?? labels.date}
      accessibilityValue={{ text: spoken(day) }}
      accessibilityHint={labels.flipCalendarHint}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => (e.nativeEvent.actionName === 'increment' ? flipOver() : flipBack())}
      style={[styles.root, style]}
    >
      {W > 0 ? (
        <View style={[styles.pad, styles.grab, { width: W, height: H + PAGE_TOP + 14 }]} {...pan}>
          {/* The board the pages hang from, and page edges stacked under them for thickness. */}
          <View style={[styles.board, { backgroundColor: '#383632', borderRadius: radius.scale(8) }]} />
          {[4, 3, 2, 1].map((n) => (
            <View
              key={n}
              style={[
                styles.edge,
                { top: PAGE_TOP + n * 2.5, height: H, left: n * 1.35, right: n * 1.35, backgroundColor: STOCK, borderColor: '#bdb6a6', borderRadius: corner },
                n === 4 && shadowFor('lg', dark),
              ]}
            />
          ))}
          {/* Hide the returning sheet as it passes behind the binding. */}
          <View collapsable={false} pointerEvents="none" style={[StyleSheet.absoluteFill, { top: PAGE_TOP, overflow: 'hidden', left: -16, right: -16 }]}>
            <View style={{ marginHorizontal: 16 }}>
              <Page key={utc(nextDay)} day={nextDay} values={valuesFor(nextDay, false)} under shadowFrom={top.flip} {...pageProps} />
              <Animated.View style={{ transform: [{ translateY: top.nudge }] }}>
                <Page key={utc(day)} day={day} values={top} {...pageProps} />
              </Animated.View>
              {utc(prevDay) >= minKey ? <Page key={utc(prevDay)} day={prevDay} values={valuesFor(prevDay, true)} {...pageProps} /> : null}
            </View>
          </View>
          <Rings width={W} />
        </View>
      ) : null}
    </View>
  );
}

interface PageProps {
  day: Day;
  values: PageValues;
  /** The next day, lying under today's page: it doesn't turn, it only darkens under the lifted page. */
  under?: boolean;
  /** Today's page angle, for the shadow it casts on the page underneath. */
  shadowFrom?: Animated.Value;
  W: number;
  H: number;
  tint: string;
  names: Names;
  labels: Labels;
  colors: ReturnType<typeof useKit>['colors'];
  corner: number;
}

const curlRadius = (height: number) => Math.min(42, height * 0.125);

/** A continuous wash of light over the rolled edge, clipped to the lifted paper. */
function Crease() {
  const id = React.useId().replace(/:/g, '');
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#69563a" stopOpacity={0.38} />
          <Stop offset="0.08" stopColor="#867353" stopOpacity={0.21} />
          <Stop offset="0.36" stopColor="#fffef9" stopOpacity={0.84} />
          <Stop offset="0.7" stopColor="#fffef9" stopOpacity={0.25} />
          <Stop offset="1" stopColor="#fffef9" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Clip the print at a moving diagonal. Reflect the loose part across the same
 * line, so the two sides always meet, even while the finger changes direction. */
const Page = React.memo(function Page({ day, values, under, shadowFrom, W, H, tint, names, labels, colors, corner }: PageProps) {
  const { flip, grip } = values;
  const sheet = { width: W, height: H, backgroundColor: colors.card, borderColor: colors.border, borderRadius: corner };
  const face = <Face day={day} W={W} tint={tint} names={names} labels={labels} colors={colors} sheet={sheet} />;
  const span = Math.ceil(Math.hypot(W, H));
  const fold = useMemo(() => {
    const angle = Animated.multiply(grip, flip.interpolate({
      inputRange: [0, 22, 60, 108, 164, 180], outputRange: [0, 17, 11, 6, 2, 0], extrapolate: 'clamp',
    }));
    const rotate = angle.interpolate({ inputRange: [-20, 20], outputRange: ['20deg', '-20deg'] });
    const inverse = angle.interpolate({ inputRange: [-20, 20], outputRange: ['-20deg', '20deg'] });
    const y = flip.interpolate({
      inputRange: [0, 30, 90, 136, 180], outputRange: [H, H * 0.92, H * 0.64, H * 0.39, -3], extrapolate: 'clamp',
    });
    return {
      pivot: [{ translateY: y }, { rotateZ: rotate }],
      undo: [{ rotateZ: inverse }, { translateY: Animated.multiply(y, -1) }],
      depth: flip.interpolate({ inputRange: [0, 18, 90, 150, 180], outputRange: [0, 0.2, 0.48, 0.3, 0], extrapolate: 'clamp' }),
    };
  }, [flip, grip, H]);

  if (under) {
    return (
      <View pointerEvents="none" style={[styles.page, { width: W, height: H }]}>
        {face}
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: corner, backgroundColor: '#382b20',
          opacity: shadowFrom?.interpolate({ inputRange: [0, 40, 160, 180], outputRange: [0, 0.1, 0.025, 0] }) }]} />
      </View>
    );
  }

  // Each square is centred on the crease. Counter-rotate inside the mask to
  // keep the printed face registered with the rings. Only the reverse moves.
  const square = { width: span * 2, height: span * 2 };
  const origin = { position: 'absolute' as const, left: span - W / 2, top: span };
  return (
    <Animated.View pointerEvents="none" style={[styles.page, square, {
      left: W / 2 - span, top: -span, transform: fold.pivot,
    }]}>
      <Animated.View style={{ position: 'absolute', top: span - 4, left: span - W / 2, width: W,
        height: 5, opacity: fold.depth, backgroundColor: '#423a2e', boxShadow: '0 6px 13px 3px #382e22' }} />
      <View style={{ width: span * 2, height: span, overflow: 'hidden' }}>
        <Animated.View style={[square, { transform: fold.undo }]}>
          <View style={origin}>{face}</View>
        </Animated.View>
        <View style={[StyleSheet.absoluteFill, square, { transform: [{ scaleY: -1 }] }]}>
          <Animated.View style={[square, { transform: fold.undo }]}>
            <View style={[origin, sheet, { backgroundColor: STOCK, overflow: 'hidden' }]}>
              <View style={{ opacity: 0.065 }}>{face}</View>
              <Animated.View style={[square, { position: 'absolute', left: W / 2 - span, top: -span, transform: fold.pivot }]}>
                <View style={{ top: span, height: curlRadius(H) * 1.6 }}><Crease /></View>
              </Animated.View>
            </View>
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
});

interface FaceProps {
  day: Day;
  W: number;
  tint: string;
  names: Names;
  labels: Labels;
  colors: ReturnType<typeof useKit>['colors'];
  sheet: ViewStyle;
}

/** The printed side of a page: perforation, month band, the day, weekday and a footer. */
const Face = React.memo(function Face({ day, W, tint, names, labels, colors, sheet }: FaceProps) {
  const wd = new Date(utc(day)).getUTCDay();
  const ink = wd === 0 ? (readableOn(tint) === '#09090b' ? '#c63721' : tint) : colors.foreground;
  const band = readableOn(tint);
  const left = yearLength(day.y) - dayOfYear(day);
  return (
    <View style={[styles.face, sheet]}>
      <View style={[styles.perforation, { borderBottomColor: colors.border }]} />
      <View style={[styles.band, { backgroundColor: tint }]}>
        <Text numberOfLines={1} style={[styles.month, { color: band }]}>{(names.months[day.m] ?? '').toUpperCase()}</Text>
        <Text style={[styles.year, { color: band }]}>{day.y}</Text>
      </View>
      <View style={styles.body}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.day, { color: ink, fontSize: W * 0.5, lineHeight: W * 0.56 }]}>
          {day.d}
        </Text>
        <Text numberOfLines={1} style={[styles.weekday, { color: ink }]}>{(names.days[wd] ?? '').toUpperCase()}</Text>
      </View>
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{labels.dayAndWeek(dayOfYear(day), isoWeek(day))}</Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{labels.daysLeft(left)}</Text>
      </View>
    </View>
  );
});

/** Wire loops through the page tops, drawn over the pages so a turning page passes behind them. */
const Rings = React.memo(function Rings({ width }: { width: number }) {
  const n = Math.max(4, Math.round(width / 34));
  return (
    <View pointerEvents="none" style={[styles.rings, { width }]}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={styles.ringSlot}>
          <View style={styles.ringHole} />
          {[-3, 3].map(offset => (
            <View key={offset} style={[styles.ring, { left: 6 + offset }]}>
              <View style={styles.glint} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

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
  root: { alignSelf: 'stretch', alignItems: 'center' },
  grab: Platform.OS === 'web' ? ({ userSelect: 'none', cursor: 'grab', touchAction: 'pan-x' } as object) : {},
  pad: {},
  board: { position: 'absolute', top: 0, left: 0, right: 0, height: BOARD_H },
  edge: { position: 'absolute', borderWidth: StyleSheet.hairlineWidth },
  page: { position: 'absolute', top: 0, left: 0 },
  face: { position: 'absolute', top: 0, left: 0, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  perforation: { height: 17, marginHorizontal: 8, borderBottomWidth: 1, borderStyle: 'dashed' },

  band: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 9 },
  month: { fontSize: 14, fontWeight: '700', letterSpacing: 2, flexShrink: 1 },
  year: { fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'], opacity: 0.85 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  day: { fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -5, includeFontPadding: false, textAlign: 'center' },
  weekday: { fontSize: 15, fontWeight: '700', letterSpacing: 4, marginTop: 2 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 9, borderTopWidth: StyleSheet.hairlineWidth },
  meta: { fontSize: 10.5, fontWeight: '500', fontVariant: ['tabular-nums'] },
  rings: { position: 'absolute', top: 2, flexDirection: 'row', justifyContent: 'space-evenly' },
  ringSlot: { width: 16, height: 30, alignItems: 'center' },
  ringHole: { position: 'absolute', top: 17, width: 14, height: 9, borderRadius: 4, backgroundColor: '#2c2924', borderWidth: 1, borderColor: '#b6ae9e' },
  ring: { position: 'absolute', top: 0, width: 4, height: 24, borderRadius: 2, backgroundColor: '#888681', borderWidth: 0.6, borderColor: '#342f28', boxShadow: '1px 1px 2px #00000054' },
  glint: { position: 'absolute', top: 3, height: 16, width: 1.4, borderRadius: 1, backgroundColor: '#fffefa' },
});
