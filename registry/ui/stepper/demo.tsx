import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Stepper } from '@/components/ui/stepper';
import { useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** Plain padding round a demo; in the Expo Go viewer it is the whole screen. */
function Card({ style, screen, ...rest }: ViewProps & { screen?: boolean }) {
  const { colors } = useKit();
  return (
    <View
      style={[{ padding: 16, gap: 12 }, screen && { flex: 1, backgroundColor: colors.background }, style]}
      {...rest}
    />
  );
}

const eyebrow = { fontSize: 12, fontWeight: '400', letterSpacing: 0.6, textTransform: 'uppercase' } as const;
// Indian digit grouping (₹1,23,456) by hand — Hermes may ignore toLocaleString locales.
const money = (n: number) => {
  const [int, frac] = n.toFixed(2).split('.');
  return `₹${int.replace(/(\d)(?=(\d\d)+\d$)/g, '$1,')}${frac === '00' ? '' : `.${frac}`}`;
};

const MENU = [
  { key: 'bowl', emoji: '🥗', name: 'Harvest bowl', note: 'Kale, squash, tahini', price: 349 },
  { key: 'ramen', emoji: '🍜', name: 'Miso ramen', note: 'Spicy · extra egg', price: 420 },
  { key: 'mochi', emoji: '🍡', name: 'Mochi trio', note: 'Matcha, yuzu, sesame', price: 180 },
];

/** Pull the number aside to count. It speeds up the further you pull. */
export function Pull({ screen }: DemoProps) {
  const { colors } = useKit();
  const [seats, setSeats] = useState(2);
  return (
    <Card screen={screen} style={{ alignItems: 'center', justifyContent: 'center', gap: 20, paddingVertical: 36 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: 22, letterSpacing: -0.5, color: colors.foreground }}>How many seats?</Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground, fontVariant: ['tabular-nums'] }}>{money(seats * 450)} in total</Text>
      </View>
      <Stepper variant="pull" size="lg" value={seats} onValueChange={setSeats} min={1} max={40} accessibilityLabel="Seats" />
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Pull the number left or right</Text>
    </Card>
  );
}

export function Cart({ screen }: DemoProps) {
  const { colors, radius } = useKit();
  const [qty, setQty] = useState<Record<string, number>>({ bowl: 1, ramen: 2, mochi: 0 });
  const total = MENU.reduce((sum, it) => sum + it.price * (qty[it.key] ?? 0), 0);
  return (
    <Card screen={screen}>
      <Text style={[eyebrow, { color: colors.mutedForeground }]}>Your order</Text>
      {MENU.map((it) => (
        <View key={it.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: radius.scale(12), backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 22 }}>{it.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '400', color: colors.foreground }}>{it.name}</Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{money(it.price)} · {it.note}</Text>
          </View>
          <Stepper
            variant="cart"
            size="sm"
            value={qty[it.key]}
            onValueChange={(n) => setQty((q) => ({ ...q, [it.key]: n }))}
            max={9}
            accessibilityLabel={`${it.name} quantity`}
          />
        </View>
      ))}
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ flexShrink: 1, fontSize: 15, fontWeight: '400', color: colors.foreground }}>Subtotal</Text>
        <Text style={{ fontSize: 18, fontWeight: '400', color: colors.foreground, fontVariant: ['tabular-nums'] }}>{money(total)}</Text>
      </View>
    </Card>
  );
}

export function Guests({ screen }: DemoProps) {
  const { colors } = useKit();
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const cap = 6;
  const rule = <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
  return (
    <Card screen={screen} style={{ gap: 14 }}>
      <Stepper label="Adults" description="Ages 13 or above" value={adults} onValueChange={setAdults} min={1} max={cap - children} />
      {rule}
      <Stepper label="Children" description="Ages 2–12" value={children} onValueChange={setChildren} max={cap - adults} />
      {rule}
      <Stepper label="Infants" description="Under 2" value={infants} onValueChange={setInfants} max={5} />
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        This place has a maximum of {cap} guests, not including infants.
      </Text>
    </Card>
  );
}

export function AddToBag({ screen }: DemoProps) {
  const { colors, radius } = useKit();
  const [qty, setQty] = useState(1);
  const price = 1899;
  return (
    <Card screen={screen}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 17, fontWeight: '400', color: colors.foreground }}>Linen overshirt</Text>
        <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Sand · Size M · Free returns</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Stepper variant="filled" size="lg" value={qty} onValueChange={setQty} min={1} max={10} accessibilityLabel="Quantity" />
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => ({
            flex: 1,
            minHeight: 44,
            borderRadius: radius.capsule(44),
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 15, fontWeight: '400', color: colors.primaryForeground, fontVariant: ['tabular-nums'] }}>
            Add to bag · {money(price * qty)}
          </Text>
        </Pressable>
      </View>
      <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Only 10 left — hold + to add faster.</Text>
    </Card>
  );
}
