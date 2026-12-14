import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import Svg, { Path } from 'react-native-svg';
import { Button3D } from '@/components/ui/button-3d';
import { useKit } from '@/lib/kit';

import { editorialPhoto } from '../../_photos/editorial';

/** Demo control text (buttons, chips, labels on fixed shapes) stops at iOS's largest standard text size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** A screen title, as it sits above the content in your app. */
function Header({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  const { colors } = useKit();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.foreground, fontSize: 22, fontWeight: '700', letterSpacing: -0.4 }}>{title}</Text>
        {sub ? <Text style={{ color: colors.mutedForeground, fontSize: 13, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const FRAMES = ['ferris-wheel', 'sea-pool', 'pink-villa', 'flowers-on-film', 'swing-carousel'] as const;

/** Sample camera roll with mechanical controls for stepping through the frames. */
export function OnPhoto({ screen }: DemoProps) {
  const [index, select] = useState(0);
  const [marked, mark] = useState<number[]>([]);
  const kept = marked.includes(index);
  const step = (by: number) => select(i => (i + by + FRAMES.length) % FRAMES.length);
  const arrow = (back: boolean) => (
    <Button3D appearance="dark" shape="circle" depth={3} accessibilityLabel={back ? 'Previous frame' : 'Next frame'} onPress={() => step(back ? -1 : 1)}>
      <View pointerEvents="none" style={{ width: 22, height: 22 }}>
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path d={back ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19'} stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </View>
    </Button3D>
  );
  return (
    <View style={{ height: screen ? undefined : 342, flex: screen ? 1 : undefined, minHeight: 310, borderRadius: 20, overflow: 'hidden', backgroundColor: '#252527' }}>
      <Image alt="" source={editorialPhoto(FRAMES[index], 600, 720)} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, padding: 18, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {['ISO 400', '0' + (index + 1) + ' / 05'].map(label => (
            <Text key={label} maxFontSizeMultiplier={FONT_CAP} style={{ color: '#fff', fontSize: 12, fontWeight: '600', letterSpacing: 0.8,
              textShadowColor: '#1119', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>{label}</Text>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', justifyContent: 'center' }}>
          {arrow(true)}
          <Button3D color={kept ? '#ff572d' : '#fffaf0'} size="lg" shape="circle" depth={4}
            accessibilityLabel={kept ? 'Unmark frame' : 'Mark frame'} onPress={() => mark(prev => kept ? prev.filter(i => i !== index) : [...prev, index])}>
            <View pointerEvents="none" style={{ width: 23, height: 23 }}>
              <Svg width={23} height={23} viewBox="0 0 24 24">
                <Path d="M12 2L15 8.5L22 9.5L17 14.6L18 22L12 18.5L6 22L7 14.6L2 9.5L9 8.5Z" stroke={kept ? 'white' : '#252528'} strokeLinejoin="round" strokeWidth={1.7} fill={kept ? 'white' : 'none'} />
              </Svg>
            </View>
          </Button3D>
          {arrow(false)}
        </View>
      </View>
    </View>
  );
}

/** A passcode screen: a PIN pad of light keycaps. */
export function Keypad() {
  const { colors } = useKit();
  const [pin, setPin] = useState('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  return (
    <View style={{ gap: 18, alignItems: 'center' }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text style={{ color: colors.foreground, fontSize: 17, fontWeight: '500', letterSpacing: -0.4 }}>{pin.length === 4 ? 'Passcode entered' : 'Enter passcode'}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: i < pin.length ? colors.foreground : colors.border }} />
        ))}
      </View>
      <View style={{ width: 252, flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        {keys.map((k, i) =>
          k ? (
            <Button3D
              key={k}
              appearance={k === '⌫' ? 'dark' : 'light'}
              size="md"
              style={{ width: 76 }}
              accessibilityLabel={k === '⌫' ? 'Delete' : k}
              onPress={() => setPin((p) => (k === '⌫' ? p.slice(0, -1) : (p + k).slice(0, 4)))}
            >
              {k}
            </Button3D>
          ) : (
            <View key={`gap-${i}`} style={{ width: 76 }} />
          )
        )}
      </View>
    </View>
  );
}

/** Checkout: the main action sinks, then spins while it works. */
export function Checkout() {
  const { colors } = useKit();
  const [busy, setBusy] = useState(false);
  const items = [
    { img: 'coffee-daisies' as const, name: 'House blend beans', detail: '250 g · ×2', price: '₹880' },
    { img: 'flowers-coffee' as const, name: 'Pour-over filters', detail: 'Pack of 100', price: '₹120' },
  ];
  const line = (label: string, value: string, strong = false) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ flexShrink: 1, color: strong ? colors.foreground : colors.mutedForeground, fontSize: strong ? 16 : 14, fontWeight: strong ? '700' : '400' }}>{label}</Text>
      <Text style={{ color: colors.foreground, fontSize: strong ? 16 : 14, fontWeight: strong ? '700' : '500' }}>{value}</Text>
    </View>
  );
  return (
    <View style={{ gap: 18 }}>
      <Header title="Checkout" sub="2 items · arrives tomorrow" />
      <View style={{ gap: 12 }}>
        {items.map((it) => (
          <View key={it.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Image alt="" source={editorialPhoto(it.img, 120, 120)} style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: colors.muted }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.foreground, fontSize: 15, fontWeight: '600' }}>{it.name}</Text>
              <Text style={{ color: colors.mutedForeground, fontSize: 12 }}>{it.detail}</Text>
            </View>
            <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: '600' }}>{it.price}</Text>
          </View>
        ))}
      </View>
      <View style={{ gap: 8, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border }}>
        {line('Subtotal', '₹1,000')}
        {line('Express delivery', '₹240')}
        {line('Total', '₹1,240', true)}
      </View>
      <View style={{ gap: 12 }}>
        <Button3D
          block
          size="lg"
          loading={busy}
          onPress={() => {
            setBusy(true);
            setTimeout(() => setBusy(false), 1500);
          }}
        >
          Pay ₹1,240
        </Button3D>
        <Button3D block size="md" color={colors.muted}>
          Add a promo code
        </Button3D>
      </View>
    </View>
  );
}

/** Light, dark and glass keycaps, and a custom colour. */
export function Materials() {
  return (
    <View style={{ gap: 18 }}>
      <Header title="Materials" sub="Light, dark, frosted glass — or any colour" />
      <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
        <Button3D appearance="light">Light</Button3D>
        <Button3D appearance="dark">Dark</Button3D>
        <Button3D color="#ff5a5f">Custom</Button3D>
      </View>
      <View style={{ borderRadius: 22, overflow: 'hidden', padding: 18, alignItems: 'center', backgroundColor: '#3a2b55' }}>
        <Image alt="" source={editorialPhoto('tide-print')} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button3D appearance="glass">Glass</Button3D>
          <Button3D appearance="glass" shape="pill">
            On any backdrop
          </Button3D>
        </View>
      </View>
    </View>
  );
}
