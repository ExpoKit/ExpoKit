import React, { useState } from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Slider } from '@/components/ui/slider';
import { useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** Plain padding round a demo; in the Expo Go viewer it is the whole screen. */
function Card({ screen, style, ...rest }: ViewProps & { screen?: boolean }) {
  const { colors } = useKit();
  return (
    <View
      style={[s.card, { borderWidth: 0 }, screen && { flex: 1, justifyContent: 'center', backgroundColor: colors.background }, style]}
      {...rest}
    />
  );
}

function Header({ title, value }: { title: string; value?: string }) {
  const { colors } = useKit();
  return (
    <View style={s.head}>
      <Text style={[s.title, { color: colors.foreground }]}>{title}</Text>
      {value ? <Text style={[s.value, { color: colors.mutedForeground }]}>{value}</Text> : null}
    </View>
  );
}

export function ControlCenter({ screen }: DemoProps) {
  const [brightness, setBrightness] = useState(72);
  return (
    <Card screen={screen}>
      <Header title="Display & sound" />
      <Slider
        variant="bar"
        size="lg"
        step={0}
        value={brightness}
        onValueChange={setBrightness}
        icon="sun-high"
        showValue="always"
        formatValue={(v) => `${Math.round(v)}%`}
        accessibilityLabel="Brightness"
      />
      <Slider variant="bar" size="lg" defaultValue={40} icon="volume-high" accessibilityLabel="Volume" />
    </Card>
  );
}

const PRICE_MAX = 2000;
const rupees = (v: number) => `₹${String(v).replace(/(\d)(?=(\d\d)+\d$)/g, '$1,')}`;
const PRICES = [2, 4, 7, 11, 16, 22, 30, 34, 38, 33, 29, 26, 21, 18, 14, 12, 9, 7, 5, 4, 3, 2, 2, 1];

export function PriceRange({ screen }: DemoProps) {
  const { colors } = useKit();
  const [price, setPrice] = useState<[number, number]>([400, 1400]);
  const per = PRICE_MAX / PRICES.length;
  const results = PRICES.reduce((n, c, i) => (i * per + per / 2 >= price[0] && i * per + per / 2 <= price[1] ? n + c : n), 0);
  return (
    <Card screen={screen}>
      <Header title="Price" value={`${rupees(price[0])} – ${rupees(price[1])}${price[1] === PRICE_MAX ? '+' : ''}`} />
      <Slider
        range
        min={0}
        max={PRICE_MAX}
        step={50}
        value={price}
        onValueChange={setPrice}
        histogram={PRICES}
        histogramHeight={40}
        showMinMax
        maxLabel={`${rupees(PRICE_MAX)}+`}
        formatValue={rupees}
        accessibilityLabel="Price"
      />
      <Text style={[s.note, { color: colors.mutedForeground }]}>{results * 3} stays match</Text>
    </Card>
  );
}

export function FontSize({ screen }: DemoProps) {
  const { colors } = useKit();
  const [size, setSize] = useState(17);
  const glyph = (px: number) => <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.mutedForeground, fontSize: px, fontWeight: '400' }}>A</Text>;
  return (
    <Card screen={screen}>
      <Header title="Text size" value={`${size} pt`} />
      <Text style={{ color: colors.foreground, fontSize: size, lineHeight: size * 1.35 }}>
        Your reading view will look like this.
      </Text>
      <Slider
        variant="stepped"
        min={13}
        max={23}
        step={2}
        value={size}
        onValueChange={setSize}
        leftIcon={glyph(13)}
        rightIcon={glyph(21)}
        showValue="never"
        accessibilityLabel="Text size"
      />
    </Card>
  );
}

export function Ruler({ screen }: DemoProps) {
  const [weight, setWeight] = useState(64.5);
  return (
    <Card screen={screen} style={{ paddingHorizontal: 0 }}>
      <Slider
        variant="ruler"
        min={40}
        max={120}
        step={0.5}
        value={weight}
        onValueChange={setWeight}
        formatValue={(v) => `${v.toFixed(1)} kg`}
        accessibilityLabel="Weight"
      />
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: 16, borderWidth: StyleSheet.hairlineWidth, gap: 12 },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { flexShrink: 1, fontSize: 15, fontWeight: '400' },
  value: { fontSize: 15, fontWeight: '400', fontVariant: ['tabular-nums'] },
  label: { fontSize: 12, fontWeight: '400', letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: -8 },
  note: { fontSize: 13 },
});
