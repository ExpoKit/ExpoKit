import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { TiltCard, TiltLayer } from '@/components/ui/tilt-card';
import { alpha, useKit } from '@/lib/kit';

import { editorialPhoto } from '../../_photos/editorial';

/** Demo control text (buttons, chips, labels on fixed shapes) stops at iOS's largest standard text size. */
const FONT_CAP = 1.35;

/** A screen title, as it sits above the card in your app. */
function Header({ title, sub, right, screen }: { screen?: boolean; title: string; sub?: string; right?: React.ReactNode }) {
  const { colors } = useKit();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.foreground, ...(screen
          ? { fontSize: 18, lineHeight: 25, fontWeight: '500' as const, letterSpacing: -0.18 }
          : { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.4 }) }}>{title}</Text>
        {sub ? <Text style={{ color: colors.mutedForeground, fontSize: 13, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const glass = {
  paddingHorizontal: 10,
  paddingVertical: 5,
  borderRadius: 999,
  backgroundColor: 'rgba(255,255,255,0.18)',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.32)',
} as const;

/** A travel card: the title and rating float above the photo as it tilts. */
export function TravelCard({ screen, artwork, destination = 'lake' }: { screen?: boolean; artwork?: ImageSourcePropType; destination?: 'coast' | 'lake' } = {}) {
  const { colors } = useKit();
  const stays = {
    Coast: ['Manarola', 'Cinque Terre', 'manarola'],
    Mountains: ['Hillside cabins', 'Swiss Alps', 'hill-houses'],
    Cities: ['Kyoto', 'Japan', 'kyoto-night'],
    Lakes: ['Lago di Braies', 'Dolomites', 'alpine-lake'],
  } as const;
  const [tab, setTab] = useState<keyof typeof stays>(destination === 'lake' ? 'Lakes' : 'Coast');
  const [heading, region, photo] = stays[tab];
  return (
    <View style={{ gap: 18 }}>
      {screen && <Header screen title="Explore" sub="Stays our guests loved this month" />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(Object.keys(stays) as (keyof typeof stays)[]).map((t) => {
          const on = t === tab;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: on ? colors.foreground : colors.muted }}
            >
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: on ? colors.background : colors.foreground, fontSize: 13, fontWeight: '600' }}>{t}</Text>
            </Pressable>
          );
        })}
      </View>
      <TiltCard idle image={(artwork && tab.toLowerCase().startsWith(destination) ? artwork : editorialPhoto(photo, 540, 720))} radius={26} accessibilityLabel={heading + ", " + region} style={{ width: 270, alignSelf: 'center' }}>
      <View style={{ height: 306 }} />
      <TiltLayer depth={1.2}>
        <View style={[glass, { position: 'absolute', top: 16, right: 16 }]}>
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>★ 4.9</Text>
        </View>
      </TiltLayer>
      <TiltLayer depth={0.8}>
        <View style={{ position: 'absolute', left: 20, right: 20, bottom: 20, gap: 2 }}>
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600', letterSpacing: 1 }}>{region.toUpperCase()}</Text>
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#fff', fontSize: 27, fontWeight: '600', letterSpacing: -0.8 }}>{heading}</Text>
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>3 nights · from €140</Text>
        </View>
      </TiltLayer>
      </TiltCard>
    </View>
  );
}

/** A product card: the camera pops out of the card, price and button sit just above it. */
export function Product() {
  const { colors } = useKit();
  return (
    <View style={{ gap: 18 }}>
      <Header
        title="New in"
        sub="Film cameras, serviced and tested"
        right={
          <View style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.muted }}>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 13, fontWeight: '600' }}>Bag · 2</Text>
          </View>
        }
      />
      <TiltCard maxTilt={14} radius={26} accessibilityLabel="Leica M6 film camera" style={{ width: 280, alignSelf: 'center' }}>
      <View style={{ height: 360, backgroundColor: '#efece6' }} />
      <TiltLayer depth={1.4}>
        <View style={{ position: 'absolute', top: 26, left: 22, right: 22, height: 190, borderRadius: 18, overflow: 'hidden' }}>
          <Image alt="" source={editorialPhoto('camera-flatlay', 560, 380)} style={{ flex: 1 }} />
        </View>
      </TiltLayer>
      <TiltLayer depth={0.4}>
        <View style={{ position: 'absolute', left: 24, right: 24, bottom: 22, gap: 12 }}>
          <View>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#8a8378', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 }}>FILM CAMERA</Text>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#1b1915', fontSize: 22, fontWeight: '800', letterSpacing: -0.4 }}>Rangefinder 35</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#1b1915', fontSize: 20, fontWeight: '700' }}>$1,290</Text>
            <View style={{ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: '#1b1915' }}>
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Add to bag</Text>
            </View>
          </View>
        </View>
      </TiltLayer>
      </TiltCard>
      <Text style={{ color: colors.mutedForeground, fontSize: 13, textAlign: 'center' }}>Free shipping · 2-year warranty</Text>
    </View>
  );
}

/** A feed card with a gentle tilt — tap still opens it. */
export function FeedCard() {
  const { colors } = useKit();
  return (
    <View style={{ gap: 16 }}>
      <Header title="For you" sub="Picked from places you saved" />
      <TiltCard maxTilt={5} pressScale={1.015} glare="soft" radius={20} onPress={() => {}} accessibilityLabel="Read: A quiet weekend in the Dolomites" style={{ alignSelf: 'stretch' }}>
      <View style={{ backgroundColor: colors.card }}>
        <Image alt="" source={editorialPhoto('alpine-lake', 720, 360)} style={{ height: 170 }} />
        <View style={{ padding: 16, gap: 4 }}>
          <Text style={{ color: colors.mutedForeground, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>TRAVEL · 6 MIN READ</Text>
          <Text style={{ color: colors.foreground, fontSize: 18, fontWeight: '700', letterSpacing: -0.3 }}>A quiet weekend in the Dolomites</Text>
          <Text style={{ color: colors.mutedForeground, fontSize: 13, lineHeight: 19 }}>Cold mornings, still water and a trail around Lago di Braies.</Text>
        </View>
      </View>
      </TiltCard>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, backgroundColor: colors.card }}>
        <Image alt="" source={editorialPhoto('lisbon-tram', 160, 160)} style={{ width: 56, height: 56, borderRadius: 12, backgroundColor: colors.muted }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.mutedForeground, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>UP NEXT · 4 MIN READ</Text>
          <Text style={{ color: colors.foreground, fontSize: 15, fontWeight: '600' }}>Lisbon by tram, end to end</Text>
        </View>
      </View>
    </View>
  );
}

const finishes = [
  { name: 'Copper', base: '#100b09', light: '#ffae59', mid: '#fc6921', deep: '#67210e', edge: '#ffe4b7' },
  { name: 'Indigo', base: '#080b17', light: '#94b8ff', mid: '#4655df', deep: '#1c145f', edge: '#e6eaff' },
  { name: 'Jade', base: '#061310', light: '#95e4be', mid: '#098f76', deep: '#083a35', edge: '#d5fff3' },
];

/** Drag to tilt the metal, tap to switch the finish. */
export function VirtualCard({ screen }: { screen?: boolean } = {}) {
  const [index, setIndex] = useState(0);
  const f = finishes[index];
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={{
      ...(screen ? { flex: 1 } : { height: 350, borderRadius: 24 }),
      backgroundColor: f.base, overflow: 'hidden', alignSelf: 'stretch',
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="0 0 360 360" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={id + 'sky'} cx="50%" cy="0%" rx="63%" ry="84%">
            <Stop offset="0" stopColor={f.light} stopOpacity={0.83} />
            <Stop offset="0.46" stopColor={f.mid} stopOpacity={0.42} />
            <Stop offset="1" stopColor={f.deep} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={id + 'floor'} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={f.light} stopOpacity={0.26} />
            <Stop offset="0.45" stopColor={f.mid} stopOpacity={0.12} />
            <Stop offset="1" stopColor={f.deep} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={360} height={360} fill={`url(#${id}sky)`} />
        <Rect x={40} y={292} width={280} height={42} fill={`url(#${id}floor)`} />
      </Svg>
      <View style={{ width: '76%', maxWidth: 310, transform: [{ perspective: 900 }, { rotateZ: '10deg' }, { rotateX: '9deg' }] }}>
        <TiltCard idle maxTilt={16} radius={18} glare="soft"
          accessibilityLabel={`Forma virtual card, ${f.name}, ending in 0826. Tap to change finish.`}
          onPress={() => setIndex(i => (i + 1) % finishes.length)}>
          <View style={{ aspectRatio: 1.586, width: '100%', backgroundColor: f.mid }}>
            <Svg width="100%" height="100%" viewBox="0 0 320 202" preserveAspectRatio="none">
              <Defs>
                <LinearGradient id={id + 'metal'} x1="0%" y1="0%" x2="90%" y2="100%">
                  <Stop offset="0" stopColor={f.edge} />
                  <Stop offset="0.24" stopColor={f.light} />
                  <Stop offset="0.53" stopColor={f.mid} />
                  <Stop offset="1" stopColor={f.deep} />
                </LinearGradient>
                <LinearGradient id={id + 'chip'} x1="0%" y1="0%" x2="88%" y2="100%">
                  <Stop offset="0" stopColor="#faf9f2" />
                  <Stop offset="0.38" stopColor="#b9b9b9" />
                  <Stop offset="0.7" stopColor="#f5f3ee" />
                  <Stop offset="1" stopColor="#aaa8a5" />
                </LinearGradient>
              </Defs>
              <Rect width={320} height={202} fill={`url(#${id}metal)`} />
              {Array.from({ length: 12 }, (_, i) => (
                <Path key={i} d={`M ${96 + i * 8} 205 Q ${168 + i * 6} ${45 + i * 7} 328 ${78 + i * 6}`}
                  stroke="#fff" strokeWidth={0.65} strokeOpacity={0.13} fill="none" />
              ))}
              <Rect x={261} y={22} width={39} height={29} rx={6} fill={`url(#${id}chip)`} stroke="#fff" strokeWidth={0.6} />
              <Path d="M261 31h11l4-4v-5m-15 19h11l4 4v6m24-20h-11l-4-4v-5m15 19h-11l-4 4v6M272 31v10m17-10v10M261 36h11m17 0h11"
                fill="none" stroke="#6a6360" strokeOpacity={0.64} strokeWidth={0.85} />
              <Path d="M239 34q2 2 0 5m3-8q4 5 0 11m3-14q6 8 0 17m3-20q8 11 0 23"
                fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />
            </Svg>
          </View>
          <TiltLayer depth={0.16} style={{ padding: 16, justifyContent: 'space-between' }}>
            <Text maxFontSizeMultiplier={1.1} style={{ color: '#fff', fontSize: 18, letterSpacing: -0.9, fontWeight: '700', fontStyle: 'italic' }}>Forma</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text maxFontSizeMultiplier={1.1} style={{ color: '#fff', fontWeight: '500', fontSize: 12, letterSpacing: 1 }}>•••• 0826</Text>
              <Text maxFontSizeMultiplier={1.1} style={{ color: '#fff', fontSize: 9, fontWeight: '500', letterSpacing: 1.6 }}>VIRTUAL</Text>
            </View>
          </TiltLayer>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderColor: alpha(f.edge, 0.64), borderRadius: 18, borderWidth: 1 }]} />
        </TiltCard>
      </View>
    </View>
  );
}
