import React, { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import { useKit } from '@/lib/kit';

const ICONS = {
  upload: 'M12 15V4 M7.5 8.5 12 4l4.5 4.5 M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3',
  bookmark: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z',
  check: 'M5 12.5 10 17.5 19 7',
};

function Icon({ name, color, size = 18, filled = false }: { name: keyof typeof ICONS; color: string; size?: number; filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'}>
      <Path d={ICONS[name]} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** One main action, quiet ones around it. Save shows how a changed label rises into place. */
export function Overview() {
  const { colors } = useKit();
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState(state === 'saving' ? 'saved' : 'idle'), state === 'saving' ? 1200 : 1800);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <View style={{ width: '100%', maxWidth: 320, alignSelf: 'center', gap: 10 }}>
      <Button
        size="lg"
        block
        haptics
        loading={state === 'saving'}
        left={state === 'saved' ? <Icon name="check" color={colors.primaryForeground} /> : undefined}
        onPress={() => setState('saving')}
      >
        {state === 'saving' ? 'Saving' : state === 'saved' ? 'Saved' : 'Save changes'}
      </Button>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button variant="secondary" style={{ flex: 1 }} left={<Icon name="upload" color={colors.secondaryForeground} />}>
          Upload
        </Button>
        <Button variant="outline" style={{ flex: 1 }}>
          Preview
        </Button>
      </View>
      <Button variant="ghost" block>
        Discard
      </Button>
    </View>
  );
}

const VARIANTS: { value: ButtonVariant; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'accent', label: 'Accent' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'soft', label: 'Soft' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'elevated', label: 'Elevated' },
  { value: 'destructive', label: 'Destructive' },
  { value: 'link', label: 'Link' },
];

const SIZES: { value: ButtonSize; label: string }[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'icon', label: 'Icon' },
];

/** Try every look in one place. */
export function Playground() {
  const { colors } = useKit();
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('lg');
  const [pill, setPill] = useState(false);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const label = variant === 'destructive' ? 'Delete' : 'Continue';
  return (
    <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 20 }}>
      <View style={{ height: 150, alignItems: 'center', justifyContent: 'center' }}>
        <Button
          variant={variant}
          size={size}
          pill={pill}
          loading={loading}
          disabled={disabled}
          haptics
          accessibilityLabel={size === 'icon' ? 'Save' : label}
        >
          {size === 'icon' ? <Icon name="bookmark" color={colors.mutedForeground} size={20} /> : label}
        </Button>
      </View>
      <ChipGroup size="sm" options={VARIANTS} value={[variant]} onValueChange={([next]) => next && setVariant(next as ButtonVariant)} />
      <SegmentedControl fullWidth options={SIZES} value={size} onValueChange={(next) => setSize(next as ButtonSize)} />
      <View style={{ gap: 14, paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }}>
        <Switch label="Pill" value={pill} onValueChange={setPill} />
        <Switch label="Loading" value={loading} onValueChange={setLoading} />
        <Switch label="Disabled" value={disabled} onValueChange={setDisabled} />
      </View>
    </View>
  );
}

function Row({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  const { colors, font } = useKit();
  const text = { color: strong ? colors.foreground : colors.mutedForeground, fontFamily: font.family, fontSize: strong ? 17 : 15 };
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text style={text}>{label}</Text>
      <Text style={[text, { fontVariant: ['tabular-nums'] }]}>{value}</Text>
    </View>
  );
}

/** The usual trio on a real screen: one main action, a quiet second one and an icon button. */
export function Checkout() {
  const { colors, font } = useKit();
  const [saved, setSaved] = useState(false);
  const [state, setState] = useState<'idle' | 'paying' | 'paid'>('idle');

  useEffect(() => {
    if (state !== 'paying') return;
    const timer = setTimeout(() => setState('paid'), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 22 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: colors.foreground, fontFamily: font.family, fontSize: 20 }}>Linen overshirt</Text>
          <Text style={{ color: colors.mutedForeground, fontFamily: font.family, fontSize: 15 }}>Sand, size M</Text>
        </View>
        <Button
          variant="outline"
          size="icon"
          haptics
          accessibilityLabel="Save for later"
          accessibilityState={{ selected: saved }}
          onPress={() => setSaved((current) => !current)}
        >
          <Icon name="bookmark" color={colors.foreground} size={20} filled={saved} />
        </Button>
      </View>
      <View style={{ gap: 10, paddingTop: 18, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }}>
        <Row label="Subtotal" value="$84.00" />
        <Row label="Shipping" value="$6.00" />
        <Row label="Total" value="$90.00" strong />
      </View>
      <View style={{ gap: 8 }}>
        <Button size="lg" block haptics loading={state === 'paying'} left={state === 'paid' ? <Icon name="check" color={colors.primaryForeground} /> : undefined} onPress={() => setState(state === 'paid' ? 'idle' : 'paying')}>
          {state === 'paying' ? 'Paying' : state === 'paid' ? 'Paid' : 'Pay $90.00'}
        </Button>
        <Button variant="ghost" block>
          Keep shopping
        </Button>
      </View>
    </View>
  );
}

const PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#ec4899'];

/** One `color` prop; text picks black or white by itself. */
export function BrandColor() {
  const { colors, radius } = useKit();
  const [color, setColor] = useState(PALETTE[0]);
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {PALETTE.map((c) => (
          <Pressable
            key={c}
            onPress={() => setColor(c)}
            accessibilityRole="button"
            accessibilityLabel={`Use ${c}`}
            style={{
              width: 28,
              height: 28,
              borderRadius: radius.full,
              backgroundColor: c,
              borderWidth: 3,
              borderColor: c === color ? colors.foreground : 'transparent',
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Button variant="accent" color={color}>Subscribe</Button>
        <Button variant="soft" color={color}>Follow</Button>
        <Button variant="outline" color={color}>Share</Button>
        <Button variant="ghost" color={color}>Later</Button>
      </View>
    </View>
  );
}
