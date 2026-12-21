import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import {
  Canvas,
  Fill,
  ImageShader,
  Shader,
  Skia,
  makeImageFromView,
  rect,
  type SkImage,
} from '@shopify/react-native-skia';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { cnProps, palettes, useKit } from '@/lib/kit';

/** What an effect draws with: a picture of the old screen, and where to start. */
export type ThemeRun = {
  image: SkImage;
  width: number;
  height: number;
  origin: Point;
  /** The scheme it is going to. */
  dark: boolean;
};
export type ThemeSceneProps = { run: ThemeRun; progress: SharedValue<number> };
export interface ThemeEffect {
  /** Milliseconds, before `PACE`. */
  duration: number;
  /** Skia children that take the old screen apart as `progress` goes from 0 to 1. */
  Scene: React.ComponentType<ThemeSceneProps>;
  /** Builds shaders and sprites ahead of the first tap. */
  warm?: (() => void) | undefined;
}

export interface ThemeTransitionProps {
  /** The current scheme. */
  dark: boolean;
  /** Called while the old screen is covered: switch your theme here. */
  onChange: (dark: boolean) => void;
  /** `circle` (default), or any effect from `theme-effects`. Keep it a constant, not made in render. */
  effect?: ThemeEffect | undefined;
  /** The screen to change. Give it an opaque background. */
  children: React.ReactNode;
  style?: StyleProp<ViewStyle> | undefined;
  /** Tailwind classes on the root (NativeWind / Uniwind). */
  className?: string | undefined;
}

export interface ThemeToggleProps {
  size?: number | undefined;
  accessibilityLabel?: string | undefined;
  style?: StyleProp<ViewStyle> | undefined;
  /** Tailwind classes on the button (NativeWind / Uniwind). */
  className?: string | undefined;
}

type ViewRef = ComponentRef<typeof View>;
/** `size` is set by ThemeToggle, whose face is then drawn over the effect. */
type Point = { x: number; y: number; size?: number };
/** Stretches every effect: raise it for slower, lower it for faster. */
const PACE = 1.45;

const Context = createContext<{ dark: boolean; toggle: (from?: Point) => void } | null>(null);

/** `toggle()` from any control. Pass the window point it should start from, else the top right corner. */
export function useThemeTransition() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useThemeTransition must be used inside <ThemeTransition>');
  return ctx;
}

const skiaReady = () => Platform.OS !== 'web' || typeof (globalThis as { CanvasKit?: unknown }).CanvasKit !== 'undefined';

// ───────────────────────────── the screen

/** Changes a screen between light and dark: the new theme opens from the button in a clean circle. */
export function ThemeTransition({ dark, onChange, effect = circle, children, style, className }: ThemeTransitionProps) {
  const root = useRef<ViewRef>(null);
  const content = useRef<ViewRef>(null);
  const busy = useRef(false);
  const mounted = useRef(true);
  const reduce = useReducedMotion();
  const progress = useSharedValue(0);
  const [run, setRun] = useState<(ThemeRun & { effect: ThemeEffect }) | null>(null);
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  }, [onChange]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelAnimation(progress);
    };
  }, [progress]);

  // Ahead of the first tap, once the screen has settled, so that tap doesn't wait for it.
  useEffect(() => {
    if (reduce) return;
    const idle = setTimeout(() => {
      if (skiaReady()) effect.warm?.();
    }, 300);
    return () => clearTimeout(idle);
  }, [effect, reduce]);

  const toggle = useCallback(
    (from?: Point) => {
      if (busy.current) return;
      if (reduce || !skiaReady() || !root.current) {
        change.current(!dark);
        return;
      }
      busy.current = true;
      root.current.measureInWindow((x, y, width, height) => {
        const origin = from ? { ...from, x: from.x - x, y: from.y - y } : { x: width - 44, y: 72 };
        snapshot(content)
          .catch(() => null)
          .then((image) => {
            if (!mounted.current) return;
            if (!image || !width || !height) {
              busy.current = false;
              change.current(!dark);
              return;
            }
            progress.set(0);
            setRun({ image, width, height, origin, effect, dark: !dark });
          });
      });
    },
    [dark, effect, progress, reduce]
  );

  // The old screen is drawn on top first, then the theme changes under it, then it is taken apart.
  useEffect(() => {
    if (!run) return;
    let cancelled = false;
    const done = () => {
      if (!mounted.current) return;
      busy.current = false;
      setRun(null);
    };
    void (async () => {
      await frames(4);
      if (cancelled) return;
      change.current(run.dark);
      await frames(3);
      if (cancelled) return;
      progress.set(
        withTiming(1, { duration: PACE * run.effect.duration, easing: Easing.linear }, () => {
          'worklet';
          scheduleOnRN(done);
        })
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [run, progress]);

  const value = useMemo(() => ({ dark, toggle }), [dark, toggle]);
  return (
    <Context.Provider value={value}>
      <View ref={root} collapsable={false} style={[styles.root, style]} {...cnProps(className)}>
        <View ref={content} collapsable={false} style={styles.root}>
          {children}
        </View>
        {run ? (
          <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Canvas style={StyleSheet.absoluteFill}>
              <run.effect.Scene run={run} progress={progress} />
            </Canvas>
            {run.origin.size ? (
              <View style={{ position: 'absolute', left: run.origin.x - run.origin.size / 2, top: run.origin.y - run.origin.size / 2 }}>
                <ToggleFace size={run.origin.size} dark={run.dark} from={!run.dark} />
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </Context.Provider>
  );
}

/** Sun / moon button. The effect starts from it. */
export function ThemeToggle({ size = 44, accessibilityLabel = 'Dark mode', style, className }: ThemeToggleProps) {
  const { dark, toggle } = useThemeTransition();
  const ref = useRef<ViewRef>(null);
  return (
    <Pressable
      ref={ref}
      accessibilityRole="switch"
      accessibilityState={{ checked: dark }}
      aria-checked={dark}
      accessibilityLabel={accessibilityLabel}
      hitSlop={Math.max(0, (44 - size) / 2)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        if (ref.current) ref.current.measureInWindow((x, y, w, h) => toggle({ x: x + w / 2, y: y + h / 2, size }));
        else toggle();
      }}
      style={style}
      {...cnProps(className)}
    >
      <ToggleFace size={size} dark={dark} from={dark} />
    </Pressable>
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** The icon's outline in a 24 box: a disc that grows while a second one bites it into a crescent. */
function moonPath(t: number) {
  'worklet';
  const r = 4.2 + 4.2 * t;
  const bite = 7;
  const gap = 17 - 11.6 * t;
  if (gap >= r + bite) return `M${12 - r} 12a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const along = (gap * gap + r * r - bite * bite) / (2 * gap);
  const half = Math.sqrt(Math.max(0, r * r - along * along));
  const k = Math.SQRT1_2;
  const x = 12 + along * k;
  const y = 12 - along * k;
  return `M${x - half * k} ${y - half * k}A${r} ${r} 0 ${along > 0 ? 1 : 0} 0 ${x + half * k} ${y + half * k}A${bite} ${bite} 0 ${along > gap ? 1 : 0} 1 ${x - half * k} ${y - half * k}z`;
}

/** A line icon on a quiet disc: the sun pulls its rays in and is bitten into a moon. */
function ToggleFace({ size, dark, from }: { size: number; dark: boolean; from: boolean }) {
  const { radius } = useKit();
  const reduce = useReducedMotion();
  const turn = useSharedValue(from ? 1 : 0);
  useEffect(() => {
    const to = dark ? 1 : 0;
    turn.set(reduce ? to : withTiming(to, { duration: 900, easing: Easing.bezier(0.65, 0, 0.35, 1) }));
  }, [dark, reduce, turn]);
  // Both palettes, not the current one: over the effect it is drawn outside the screen's own provider.
  const { light, dark: night } = palettes;
  const disc = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(turn.get(), [0, 1], [light.secondary, night.secondary]) }));
  const body = useAnimatedProps(() => ({ d: moonPath(turn.get()) }));
  // One icon per colour (an animated `stroke` doesn't update on web). They swap quickly at the middle,
  // where the disc is grey and a grey line would vanish.
  const day = useAnimatedStyle(() => ({ opacity: interpolate(turn.get(), [0.46, 0.54], [1, 0], 'clamp') }));
  const moon = useAnimatedStyle(() => ({ opacity: interpolate(turn.get(), [0.46, 0.54], [0, 1], 'clamp') }));
  const rays = useAnimatedStyle(() => {
    const out = Math.max(0, 1 - turn.get() * 2);
    return { opacity: out, transform: [{ rotate: `${turn.get() * 90}deg` }, { scale: 0.5 + 0.5 * out }] };
  });
  const icon = size / 2;
  return (
    <Animated.View style={[styles.face, { width: size, height: size, borderRadius: radius.capsule(size) }, disc]}>
      <Animated.View style={[styles.icon, rays]}>
        <Svg width={icon} height={icon} viewBox="0 0 24 24">
          <Path
            d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M19.07 4.93l-1.41 1.41M6.34 17.66l-1.41 1.41"
            stroke={light.foreground}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
      {([[light.foreground, day], [night.foreground, moon]] as const).map(([color, fade]) => (
        <Animated.View key={color} style={[styles.icon, fade]}>
          <Svg width={icon} height={icon} viewBox="0 0 24 24">
            <AnimatedPath animatedProps={body} stroke={color} strokeWidth={1.8} strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

// ───────────────────────────── snapshot

const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => (left ? requestAnimationFrame(() => step(left - 1)) : resolve());
    step(n);
  });

function snapshot(ref: React.RefObject<ViewRef | null>): Promise<SkImage | null> {
  if (Platform.OS === 'web') return snapshotWeb(ref.current as unknown as HTMLElement);
  return makeImageFromView(ref as unknown as React.RefObject<React.Component>);
}

/** A photo as a data URL. Fails for hosts that don't allow it (CORS), or are too slow to wait for. */
async function inlined(url: string) {
  const blob = await (await fetch(url, { cache: 'force-cache', signal: AbortSignal.timeout(600) })).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/** Web: Skia can't read the DOM, so the browser paints a styled copy of it into an SVG image. */
async function snapshotWeb(node: HTMLElement): Promise<SkImage | null> {
  const copy = node.cloneNode(true) as HTMLElement;
  const from = [node, ...node.querySelectorAll('*')];
  const to = [copy, ...copy.querySelectorAll('*')];
  from.forEach((el, i) => {
    const computed = getComputedStyle(el);
    const target = (to[i] as HTMLElement).style;
    for (const name of computed) target.setProperty(name, computed.getPropertyValue(name));
  });
  await Promise.all(
    from.map(async (el, i) => {
      const target = to[i] as HTMLElement;
      // A copy starts unscrolled, and an SVG image loads nothing: move the content, and put photos in it.
      if (el.scrollTop || el.scrollLeft) for (const child of target.children) (child as HTMLElement).style.translate = `${-el.scrollLeft}px ${-el.scrollTop}px`;
      const photo = el instanceof HTMLImageElement ? el.currentSrc : /^url\("((?:https?|blob):.+)"\)$/.exec(getComputedStyle(el).backgroundImage)?.[1];
      if (!photo || photo.startsWith('data:')) return;
      const data = await inlined(photo).catch(() => null);
      if (!data) return;
      if (target instanceof HTMLImageElement) target.src = data;
      else target.style.backgroundImage = `url("${data}")`;
    })
  );
  const { width, height } = node.getBoundingClientRect();
  copy.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(copy)}</foreignObject></svg>`;
  const img = new window.Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return Skia.Image.MakeImageFromNativeBuffer(canvas as never);
}

// ───────────────────────────── effects

// Every shader draws the old screen (`image`) and leaves holes where the live new one shows through.
// `cover` lays a colour over what is there; `finish` lifts alpha to the brightest channel, so light
// added over a hole still lands on the screen below.
export const SHADER_HEAD = `
uniform shader image;
uniform float2 size;
uniform float2 origin;
uniform float reach;
uniform float unit;
uniform float v;
uniform float t;
uniform float soft;
float hash(float2 q) { q = fract(q * float2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float noise(float2 q) {
  float2 i = floor(q); float2 f = fract(q); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), f.x), mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x), f.y);
}
float fbm(float2 q) { float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(q); q = q * 2.03 + 17.0; a *= 0.5; } return s / 0.9375; }
float3 old(float2 p) { return image.eval(clamp(p, float2(0.5), size - 0.5)).rgb; }
// Moves at once on a tap, then eases like a smoothstep.
float ease(float x) { return mix(x, x * x * (3.0 - 2.0 * x), 0.55); }
float4 cover(float4 d, float3 c, float a) { return float4(mix(d.rgb, c, a), mix(d.a, 1.0, a)); }
half4 finish(float4 c) { float3 rgb = clamp(c.rgb, 0.0, 1.0); return half4(half3(rgb), half(clamp(max(c.a, max(rgb.r, max(rgb.g, rgb.b))), 0.0, 1.0))); }
`;

// A clean edge that opens from the button, with a soft shadow just ahead of it.
const CIRCLE = `${SHADER_HEAD}
half4 main(float2 p) {
  float e = ease(v);
  float d = length(p - origin) - e * reach * 1.02;
  float m = smoothstep(-0.8, 0.8, d);
  float shade = 0.2 * smoothstep(0.0, 0.12, v) * exp(-max(d, 0.0) / (24.0 * unit));
  return half4(half3(old(p) * (1.0 - shade) * m), half(m));
}`;

/** The uniforms every shader takes. `soft` is a dial from 0 to 1 the shader may use. */
export function useShaderBase({ width, height, origin }: ThemeRun, soft = 0) {
  return useMemo(
    () => ({
      size: [width, height],
      origin: [origin.x, origin.y],
      reach: Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y)),
      // 1 on a 390pt-wide phone; drawings grow with the short side on tablets and shrink in small previews.
      unit: Math.min(1.8, Math.max(0.7, Math.min(width, height) / 390)),
      soft,
    }),
    [width, height, origin, soft]
  );
}

const compiled = new Map<string, NonNullable<ReturnType<typeof Skia.RuntimeEffect.Make>>>();
/** Compiled once per shader, kept for the next switch. */
export function compileShader(source: string) {
  const fx = compiled.get(source) ?? Skia.RuntimeEffect.Make(source);
  if (!fx) throw new Error('ThemeTransition: a shader did not compile');
  compiled.set(source, fx);
  return fx;
}

export function OldScreen({ run }: { run: ThemeRun }) {
  return <ImageShader image={run.image} fit="fill" rect={rect(0, 0, run.width, run.height)} />;
}

/** An effect that is one shader: SHADER_HEAD, then a `main` that draws `old(p)` and leaves holes for the new screen. */
export function shaderEffect(source: string, duration: number, soft = 0): ThemeEffect {
  function Scene({ run, progress }: ThemeSceneProps) {
    const base = useShaderBase(run, soft);
    const uniforms = useDerivedValue(() => ({ ...base, v: progress.value, t: (progress.value * duration) / 1000 }));
    return (
      <Fill>
        <Shader source={compileShader(source)} uniforms={uniforms}>
          <OldScreen run={run} />
        </Shader>
      </Fill>
    );
  }
  return { duration, Scene, warm: () => void compileShader(source) };
}

export const circle = shaderEffect(CIRCLE, 700);

const styles = StyleSheet.create({
  root: { flex: 1 },
  face: { alignItems: 'center', justifyContent: 'center' },
  icon: { position: 'absolute' },
});
