import React, { useEffect, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { readableOn, useKit } from '@/lib/kit';

/** Controls stop at iOS's largest standard text size; content text stays uncapped. */
const FONT_CAP = 1.35;

function ButtonGroup({ title, children }: { title: string; children: ReactNode }) {
  const { colors, font } = useKit();
  return (
    <View style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={{ color: colors.mutedForeground, fontFamily: font.family, fontSize: 15, textAlign: 'center' }}>
        {title}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
        {children}
      </View>
    </View>
  );
}

function ButtonGlyph({ children, color }: { children: string; color: string }) {
  return <Text accessible={false} maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 18, color }}>{children}</Text>;
}

export function Overview() {
  const { colors } = useKit();
  const [saved, setSaved] = useState(false);
  const [starred, setStarred] = useState(false);
  const [request, setRequest] = useState<'idle' | 'loading' | 'done'>('idle');

  useEffect(() => {
    if (request !== 'loading') return;
    const timer = setTimeout(() => setRequest('done'), 1200);
    return () => clearTimeout(timer);
  }, [request]);

  return (
    <View style={{ gap: 22 }}>
      <ButtonGroup title="Styles">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
      </ButtonGroup>

      <ButtonGroup title="Icons & Sizes">
        <Button variant="outline" size="sm" left={<ButtonGlyph color={colors.foreground}>+</ButtonGlyph>}>Add item</Button>
        <Button right={<ButtonGlyph color={colors.primaryForeground}>→</ButtonGlyph>}>Continue</Button>
        <Button
          variant="ghost"
          size="icon"
          accessibilityLabel="Favorite"
          accessibilityState={{ selected: starred }}
          onPress={() => setStarred((current) => !current)}
        >
          <ButtonGlyph color={starred ? colors.accent : colors.foreground}>{starred ? '★' : '☆'}</ButtonGlyph>
        </Button>
        <Button variant="outline" size="lg">Large</Button>
      </ButtonGroup>

      <ButtonGroup title="Feedback & States">
        <Button
          variant="outline"
          size="sm"
          left={saved ? <ButtonGlyph color={colors.foreground}>✓</ButtonGlyph> : undefined}
          onPress={() => setSaved((current) => !current)}
        >
          {saved ? 'Saved' : 'Save changes'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          accessibilityLabel="Run check"
          loading={request === 'loading'}
          onPress={() => setRequest('loading')}
        >
          {request === 'done' ? 'Check again' : 'Run check'}
        </Button>
        <Button variant="outline" size="sm" disabled>Disabled</Button>
      </ButtonGroup>
    </View>
  );
}

export function Variants() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      <Button>Primary</Button>
      <Button variant="accent">Accent</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="elevated">Elevated</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="link">Link</Button>
    </View>
  );
}

const PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#ec4899'];

export function DynamicColor() {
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
        <Button variant="accent" color={color}>Accent</Button>
        <Button variant="gradient" color={color}>Gradient</Button>
        <Button variant="glow" color={color}>Glow</Button>
        <Button variant="soft" color={color}>Soft</Button>
        <Button variant="outline" color={color}>Outline</Button>
        <Button variant="elevated" color={color}>Elevated</Button>
      </View>
    </View>
  );
}

export function Sizes() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" variant="outline">
        <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 18 }}>♥</Text>
      </Button>
    </View>
  );
}

export function Loading() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="accent"
      pill
      block
      size="lg"
      loading={busy}
      onPress={() => {
        setBusy(true);
        setTimeout(() => setBusy(false), 1600);
      }}
    >
      {busy ? 'Saving' : 'Save changes'}
    </Button>
  );
}

export function Colors() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      <Button variant="soft" color="#10b981">Approve</Button>
      <Button variant="soft" color="#f59e0b">Pending</Button>
      <Button variant="soft" color="#ef4444">Reject</Button>
      <Button variant="accent" color="#ec4899" pill>Follow</Button>
    </View>
  );
}
