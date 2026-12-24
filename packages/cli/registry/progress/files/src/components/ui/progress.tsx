import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';

import { cnProps, alpha, motion, readableOn, useKit } from '@/lib/kit';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export type ProgressVariant = 'linear' | 'circular' | 'steps';
export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressProps {
  variant?: ProgressVariant | undefined;
  /** Current value, 0 → `max`. For `steps`, the number of completed steps. Omit for indeterminate. */
  value?: number | undefined;
  /** Upper bound (default 100, or `steps` for the steps variant). */
  max?: number | undefined;
  /** Sweeping / spinning animation when progress is unknown. Also implied by an undefined `value`. */
  indeterminate?: boolean | undefined;
  /** Number of segments for the `steps` variant (default 4). */
  steps?: number | undefined;
  size?: ProgressSize | undefined;
  /** Fill colour (default: theme accent). Fills are solid; tracks are tints of it. */
  color?: string | undefined;
  trackColor?: string | undefined;
  /** Caption above a linear / steps bar, or under the ring. */
  label?: string | undefined;
  /** Show the percentage (linear: right of the label, circular: in the middle). */
  showValue?: boolean | undefined;
  /** Custom text in place of the percentage. */
  formatValue?: ((value: number, max: number) => string) | undefined;
  /** Reaching `max` flashes the fill and turns the value into a drawn check (default true). */
  celebrate?: boolean | undefined;
  /** Animated diagonal stripes on the linear fill, for "processing" states. */
  striped?: boolean | undefined;
  /** The linear fill ripples as it goes, for a download or a sync that is under way. */
  wavy?: boolean | undefined;
  style?: StyleProp<ViewStyle> | undefined;
  /** Tailwind classes on the root (NativeWind / Uniwind). */
  className?: string | undefined;

}

const BAR = { sm: 4, md: 8, lg: 12 };
const RING = {
  sm: { d: 44, w: 4, font: 11 },
  md: { d: 72, w: 6, font: 16 },
  lg: { d: 112, w: 9, font: 24 },
};
const WHITE = '#ffffff';
// Controls stop growing at iOS's largest standard text size (xxxL ≈ 1.35×) so they keep their shape;
// content text scales all the way.
const FONT_CAP = 1.35;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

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

/** True only on the render where `on` flips from false to true. */
function useBecameTrue(on: boolean) {
  const [prev, setPrev] = useState(on);
  const [fired, setFired] = useState(0);
  if (on !== prev) {
    setPrev(on);
    if (on) setFired((n) => n + 1);
  }
  return fired;
}

/**
 * Progress in three shapes — a solid bar (determinate, indeterminate or
 * striped), an SVG ring whose percentage counts up and morphs into a check, and segmented steps that pop
 * as they fill. Reaching `max` plays a short success moment. Transforms run on the native driver.
 */
export function Progress({
  variant = 'linear',
  value,
  max,
  indeterminate,
  steps = 4,
  size = 'md',
  color,
  trackColor,
  label,
  showValue,
  formatValue,
  celebrate = true,
  striped = false,
  wavy = false,
  style,
    className,
}: ProgressProps) {
  const { colors, dark, font } = useKit();
  const ff = font.family ? { fontFamily: font.family } : null;
  const reduce = useReduceMotion();
  const top = max ?? (variant === 'steps' ? steps : 100);
  const unknown = indeterminate || value === undefined;
  const v = clamp(value ?? 0, 0, top);
  const ratio = top > 0 ? v / top : 0;
  const complete = !unknown && top > 0 && v >= top;
  const done = complete && celebrate;
  const tint = color ?? colors.accent;
  const track = trackColor ?? alpha(colors.foreground, dark ? 0.12 : 0.08);
  const text = formatValue ? formatValue(v, top) : `${Math.round(ratio * 100)}%`;
  const a11y = {
    accessibilityRole: 'progressbar' as const,
    accessibilityLabel: label,
    accessibilityState: { busy: unknown },
    accessibilityValue: unknown ? undefined : { min: 0, max: top, now: v, text },
  };

  if (variant === 'circular') {
    return (
      <View {...a11y} style={[styles.ringRoot, style]}>
        <Ring
          ratio={ratio}
          unknown={unknown}
          size={size}
          tint={tint}
          track={track}
          showValue={showValue ?? !unknown}
          format={formatValue ? () => text : undefined}
          fg={colors.foreground}
          done={done}
        />
        {label ? <Text style={[styles.ringLabel, ff, { color: colors.mutedForeground }]}>{label}</Text> : null}
      </View>
    );
  }

  const valueShown = showValue && !unknown;
  const checkShown = done && (!!label || !!showValue);
  const header =
    label || valueShown ? (
      <View style={styles.header}>
        <Text numberOfLines={1} style={[styles.label, ff, { color: colors.foreground }]}>
          {label}
        </Text>
        {checkShown ? (
          <DrawnCheck color={tint} size={18} />
        ) : valueShown ? (
          <Text style={[styles.value, ff, { color: colors.mutedForeground }]}>{text}</Text>
        ) : null}
      </View>
    ) : null;

  return (
    <View {...cnProps(className)} {...a11y} style={style}>
      {header}
      {variant === 'steps' ? (
        <Steps
          count={Math.max(1, Math.round(steps))}
          done={unknown ? 0 : ratio * Math.max(1, Math.round(steps))}
          height={BAR[size]}
          tint={tint}
          track={track}
          finished={complete}
          reduce={reduce}
        />
      ) : wavy && !unknown ? (
        <Wave ratio={ratio} height={BAR[size]} tint={tint} track={track} still={reduce || complete} />
      ) : (
        <Bar
          ratio={ratio}
          unknown={unknown}
          height={BAR[size]}
          tint={tint}
          track={track}
          striped={striped}
          done={done}
          reduce={reduce}
        />
      )}
    </View>
  );
}

/** Circle + tick that draw themselves (stroke offset, JS driver) inside a springy wrapper (native). */
function DrawnCheck({ color, size, ring = true }: { color: string; size: number; ring?: boolean }) {
  const [draw] = useState(() => new Animated.Value(0));
  const [pop] = useState(() => new Animated.Value(0.6));
  useEffect(() => {
    Animated.timing(draw, {
      toValue: 1,
      duration: 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    Animated.spring(pop, {
      toValue: 1,
      useNativeDriver: true,
      ...motion.bouncy,
    }).start();
  }, [draw, pop]);
  const circle = draw.interpolate({
    inputRange: [0, 0.6],
    outputRange: [57, 0],
    extrapolate: 'clamp',
  });
  const tick = draw.interpolate({
    inputRange: [ring ? 0.45 : 0, 1],
    outputRange: [13, 0],
    extrapolate: 'clamp',
  });
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale: pop }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {ring ? (
          <>
            <Circle cx={12} cy={12} r={9} fill={alpha(color, 0.14)} />
            <AnimatedCircle
              cx={12}
              cy={12}
              r={9}
              stroke={color}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray="57 57"
              strokeDashoffset={circle}
              transform="rotate(-90 12 12)"
              fill="none"
            />
          </>
        ) : null}
        <AnimatedPath
          d={ring ? 'M8 12.4l2.7 2.7L16.2 9.4' : 'M5.5 12.6l4.3 4.3L18.5 7.6'}
          stroke={color}
          strokeWidth={ring ? 2.2 : 2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={ring ? '13 13' : '20 20'}
          strokeDashoffset={ring ? tick : draw.interpolate({ inputRange: [0, 1], outputRange: [20, 0] })}
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}

/** A travelling wave up to the value, then a flat track. Both parts only ever slide, so it stays on the native driver. */
function Wave({ ratio, height, tint, track, still }: { ratio: number; height: number; tint: string; track: string; still: boolean }) {
  const [width, setWidth] = useState(0);
  const [fill] = useState(() => new Animated.Value(ratio));
  const [travel] = useState(() => new Animated.Value(0));
  const amp = height * 0.6;
  const tall = height + amp * 2;
  const period = height * 5.5;
  const head = Math.max(4, height * 0.6);

  useEffect(() => {
    Animated.spring(fill, { toValue: ratio, useNativeDriver: true, ...motion.gentle }).start();
  }, [ratio, fill]);
  useEffect(() => {
    if (still) return;
    travel.setValue(0);
    // Web has no native driver, and Animated.loop then plays a native-driver timing only once.
    const loop = Animated.loop(Animated.timing(travel, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
    loop.start();
    return () => loop.stop();
  }, [still, travel]);

  const d = useMemo(() => {
    let path = `M0 ${tall / 2}`;
    for (let x = 0; x < width + period * 2; x += period) path += `q${period / 4} ${-amp * 2} ${period / 2} 0t${period / 2} 0`;
    return path;
  }, [width, period, amp, tall]);
  const slide = (from: number, to: number) => [{ translateX: fill.interpolate({ inputRange: [0, 1], outputRange: [from, to], extrapolate: 'clamp' }) }];
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[styles.wave, { height: tall }]}>
      {width > 0 ? (
        <>
          <Animated.View style={[styles.wavePart, { width, transform: slide(-width, 0) }]}>
            <Animated.View style={{ transform: slide(width, 0) }}>
              <Animated.View style={{ transform: [{ translateX: travel.interpolate({ inputRange: [0, 1], outputRange: [-period, 0] }) }] }}>
                <Svg width={width + period * 2} height={tall}>
                  <Path d={d} stroke={tint} strokeWidth={height * 0.7} fill="none" />
                </Svg>
              </Animated.View>
            </Animated.View>
          </Animated.View>
          <Animated.View style={[styles.wavePart, styles.waveRest, { width, transform: slide(head * 2, width + head * 2) }]}>
            <View style={{ height, borderRadius: height / 2, backgroundColor: track }} />
          </Animated.View>
          <Animated.View style={[styles.wavePart, { width: head, borderRadius: head / 2, backgroundColor: tint, transform: slide(0, width - head) }]} />
        </>
      ) : null}
    </View>
  );
}

function Bar({
  ratio,
  unknown,
  height,
  tint,
  track,
  striped,
  done,
  reduce,
}: {
  ratio: number;
  unknown: boolean;
  height: number;
  tint: string;
  track: string;
  striped: boolean;
  done: boolean;
  reduce: boolean;
}) {
  const { radius } = useKit();
  const [width, setWidth] = useState(0);
  // All native-driven: they only feed transform / opacity.
  const [fill] = useState(() => new Animated.Value(ratio));
  const [sweep] = useState(() => new Animated.Value(0));
  const [flash] = useState(() => new Animated.Value(0));
  const [stripe] = useState(() => new Animated.Value(0));
  const celebrated = useBecameTrue(done);

  useEffect(() => {
    Animated.spring(fill, {
      toValue: ratio,
      useNativeDriver: true,
      ...motion.gentle,
    }).start();
  }, [ratio, fill]);

  useEffect(() => {
    if (!unknown) return;
    sweep.setValue(0);
    // Web has no native driver, and Animated.loop then plays a native-driver timing only once.
    const loop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 1500,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [unknown, sweep]);

  useEffect(() => {
    if (!celebrated || reduce) return;
    flash.setValue(0);
    Animated.sequence([
      Animated.timing(flash, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(flash, {
        toValue: 0,
        duration: 620,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [celebrated, reduce, flash]);

  const stripesOn = striped && !unknown;
  useEffect(() => {
    stripe.setValue(0);
    if (!stripesOn || reduce) return;
    // Web has no native driver, and Animated.loop then plays a native-driver timing only once.
    const loop = Animated.loop(
      Animated.timing(stripe, {
        toValue: 1,
        duration: 700,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [stripesOn, reduce, stripe]);

  const corner = radius.capsule(height);
  const comet = width * 0.42;
  const period = Math.max(10, height * 2.2);

  // The fill is full width and slides in from the left, so its rounded end never distorts.
  const translateX = unknown
    ? sweep.interpolate({ inputRange: [0, 1], outputRange: [-comet, width] })
    : fill.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] });

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.barWrap}>
      <View style={[styles.track, { height, borderRadius: corner, backgroundColor: track }]}>
        {width > 0 ? (
          <Animated.View
            style={[
              styles.fill,
              {
                width: unknown ? comet : width,
                height,
                borderRadius: corner,
                transform: [{ translateX }],
              },
            ]}
          >
            <View style={[StyleSheet.absoluteFill, { borderRadius: corner, backgroundColor: tint }]} />
            {stripesOn ? (
              <Animated.View
                style={[
                  styles.stripes,
                  {
                    left: -period,
                    width: width + period * 2,
                    transform: [
                      {
                        translateX: stripe.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, period],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Svg width={width + period * 2} height={height}>
                  {Array.from({ length: Math.ceil(width / period) + 3 }, (_, i) => {
                    const x = i * period - height;
                    return (
                      <Polygon
                        key={i}
                        points={`${x},${height} ${x + height},0 ${x + height + period / 2},0 ${x + period / 2},${height}`}
                        fill={alpha(readableOn(tint), 0.2)}
                      />
                    );
                  })}
                </Svg>
              </Animated.View>
            ) : null}
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: WHITE,
                  opacity: flash.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.45],
                  }),
                },
              ]}
            />
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

function Steps({
  count,
  done,
  height,
  tint,
  track,
  finished,
  reduce,
}: {
  count: number;
  done: number;
  height: number;
  tint: string;
  track: string;
  finished: boolean;
  reduce: boolean;
}) {
  // Remember where the last change started so the segments that change fill one after another.
  const [prev, setPrev] = useState(done);
  const [from, setFrom] = useState(done);
  if (done !== prev) {
    setFrom(prev);
    setPrev(done);
  }
  const current = finished || done >= count ? -1 : Math.floor(done);
  return (
    <View style={[styles.steps, { gap: Math.max(4, height * 0.75) }]}>
      {Array.from({ length: count }, (_, i) => {
        const delay =
          done >= from ? Math.max(0, i - Math.floor(from)) * 110 : Math.max(0, Math.ceil(from) - 1 - i) * 70;
        return (
          <Segment
            key={i}
            fill={clamp(done - i, 0, 1)}
            delay={delay}
            height={height}
            tint={tint}
            track={track}
            pulse={i === current && !reduce}
            reduce={reduce}
          />
        );
      })}
    </View>
  );
}

function Segment({
  fill,
  delay,
  height,
  tint,
  track,
  pulse,
  reduce,
}: {
  fill: number;
  delay: number;
  height: number;
  tint: string;
  track: string;
  pulse: boolean;
  reduce: boolean;
}) {
  const { radius } = useKit();
  const [v] = useState(() => new Animated.Value(fill));
  const [pop] = useState(() => new Animated.Value(1));
  const [glow] = useState(() => new Animated.Value(0));
  const prevFill = useRef(fill);

  useEffect(() => {
    // A segment that just became full gets a little pop as its fill lands.
    const popping = fill >= 1 && prevFill.current < 1 && !reduce;
    prevFill.current = fill;
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(v, {
          toValue: fill,
          useNativeDriver: true,
          ...motion.snappy,
        }),
        popping
          ? Animated.sequence([
              Animated.delay(120),
              Animated.timing(pop, {
                toValue: 1.18,
                duration: 110,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.spring(pop, {
                toValue: 1,
                useNativeDriver: true,
                ...motion.bouncy,
              }),
            ])
          : Animated.delay(0),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [fill, delay, reduce, v, pop]);

  useEffect(() => {
    glow.setValue(0);
    if (!pulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, glow]);

  return (
    <Animated.View
      style={[
        styles.segment,
        {
          height,
          borderRadius: radius.capsule(height),
          backgroundColor: track,
          transform: [
            { scaleY: pop },
            {
              scaleX: pop.interpolate({
                inputRange: [1, 1.18],
                outputRange: [1, 1.04],
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: tint,
            opacity: glow.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.3],
            }),
          },
        ]}
      />
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.segmentFill, { backgroundColor: tint, transform: [{ scaleX: v }] }]}
      />
    </Animated.View>
  );
}

/** The ring's live percentage. Owns the per-frame listener so only this text re-renders, not the SVG. */
function RingPercent({ fill, initial }: { fill: Animated.Value; initial: number }) {
  const [shown, setShown] = useState(Math.round(initial * 100));
  useEffect(() => {
    const listener = fill.addListener(({ value }) => setShown(Math.round(clamp(value, 0, 1) * 100)));
    return () => fill.removeListener(listener);
  }, [fill]);
  return <>{shown}</>;
}

function Ring({
  ratio,
  unknown,
  size,
  tint,
  track,
  showValue,
  format,
  fg,
  done,
}: {
  ratio: number;
  unknown: boolean;
  size: ProgressSize;
  tint: string;
  track: string;
  showValue: boolean;
  format?: (() => string) | undefined;
  fg: string;
  done: boolean;
}) {
  const { d, w, font } = RING[size];
  const kit = useKit();
  const ff = kit.font.family ? { fontFamily: kit.font.family } : null;
  const r = (d - w) / 2;
  const c = 2 * Math.PI * r;
  const target = unknown ? 0.25 : ratio;
  // `fill` drives the SVG stroke (JS driver). `spin` and `morph` are native.
  const [fill] = useState(() => new Animated.Value(target));
  const [spin] = useState(() => new Animated.Value(0));
  const [morph] = useState(() => new Animated.Value(done ? 1 : 0));

  useEffect(() => {
    Animated.parallel([
      Animated.spring(fill, {
        toValue: target,
        useNativeDriver: false,
        ...motion.gentle,
      }),
    ]).start();
  }, [target, fill]);

  useEffect(() => {
    Animated.spring(morph, {
      toValue: done ? 1 : 0,
      useNativeDriver: true,
      ...motion.snappy,
    }).start();
  }, [done, morph]);

  useEffect(() => {
    spin.setValue(0);
    if (!unknown) return;
    // Web has no native driver, and Animated.loop then plays a native-driver timing only once.
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [unknown, spin]);

  const offset = fill.interpolate({
    inputRange: [0, 1],
    outputRange: [c, 0],
    extrapolate: 'clamp',
  });
  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={{ width: d, height: d }}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        {/* Rotated -90° so the stroke starts at 12 o'clock. */}
        <View style={styles.startAtTop}>
          <Svg width={d} height={d}>
            <Circle cx={d / 2} cy={d / 2} r={r} stroke={track} strokeWidth={w} fill="none" />
            <AnimatedCircle
              cx={d / 2}
              cy={d / 2}
              r={r}
              stroke={tint}
              strokeWidth={w}
              strokeLinecap="round"
              strokeDasharray={`${c} ${c}`}
              strokeDashoffset={offset}
              fill="none"
            />
          </Svg>
        </View>
      </Animated.View>
      {showValue && !unknown ? (
        <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
          <Animated.View
            style={{
              opacity: morph.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0],
              }),
              transform: [
                {
                  scale: morph.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 0.5],
                  }),
                },
              ],
            }}
          >
            <Text maxFontSizeMultiplier={FONT_CAP} style={[styles.ringValue, ff, { color: fg, fontSize: font }]}>
              {format ? format() : <RingPercent fill={fill} initial={ratio} />}
              {format ? null : (
                <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: font * 0.6, color: alpha(fg, 0.55) }}>
                  %
                </Text>
              )}
            </Text>
          </Animated.View>
          {done ? (
            <Animated.View style={[StyleSheet.absoluteFill, styles.center, { opacity: morph }]}>
              <DrawnCheck color={tint} size={Math.round(font * 1.7)} ring={false} />
            </Animated.View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wave: { overflow: 'hidden' },
  wavePart: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  waveRest: { justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
    minHeight: 18,
  },
  label: { flexShrink: 1, fontSize: 14, fontWeight: '400' },
  value: { fontSize: 13, fontWeight: '400', fontVariant: ['tabular-nums'] },
  barWrap: { alignSelf: 'stretch' },
  track: { overflow: 'hidden', alignSelf: 'stretch' },
  fill: { overflow: 'hidden' },
  stripes: { position: 'absolute', top: 0, bottom: 0 },
  steps: { flexDirection: 'row', alignSelf: 'stretch' },
  segment: { flex: 1, overflow: 'hidden' },
  segmentFill: { transformOrigin: 'left center' },
  ringRoot: { alignItems: 'center', alignSelf: 'flex-start', gap: 8 },
  ringLabel: { fontSize: 13, fontWeight: '400' },
  center: { alignItems: 'center', justifyContent: 'center' },
  startAtTop: { transform: [{ rotate: '-90deg' }] },
  ringValue: {
    fontWeight: '400',
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
