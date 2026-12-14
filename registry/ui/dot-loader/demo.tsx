import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  DOT_LOADER_AI_VARIANTS,
  DOT_LOADER_CURVES,
  DOT_LOADER_GRIDS,
  DOT_LOADER_PIXELS,
  DotLoader,
  type DotLoaderVariant,
} from '@/components/ui/dot-loader';
import { Spinner, type SpinnerVariant } from '@/components/ui/spinner';
import { useKit } from '@/lib/kit';

/** Content text in fixed cells stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

const title = (v: string) => v.charAt(0).toUpperCase() + v.slice(1).replace(/-/g, ' ');
const SPINNERS: SpinnerVariant[] = ['ring', 'dots', 'bars', 'pulse', 'orbit', 'bounce', 'wave', 'grid', 'typing', 'arc', 'square', 'line'];
const CURVES = DOT_LOADER_CURVES as DotLoaderVariant[];
const PIXELS = DOT_LOADER_PIXELS.map((p) => `pixel-${p}` as const);
const GRIDS = DOT_LOADER_GRIDS.map((g) => `grid-${g}` as const);

/** Highlight dots follow the theme accent; the kit's default accent is monochrome and would vanish into the dots, so it gets violet. */
function useHot() {
  const { colors } = useKit();
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colors.accent.slice(i, i + 2), 16));
  return Math.max(r, g, b) - Math.min(r, g, b) < 24 ? '#8b5cf6' : colors.accent;
}

/** The item previews edge to edge (item.json `bleed`), so demos keep their own side margin. */
const GUTTER = 16;

/** One named cell: the loader centred on a muted tile, its name underneath. */
function Cell({ name, children }: { name: string; children: React.ReactNode }) {
  const { colors, radius } = useKit();
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={{ padding: 3 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={name + ' loader zoom'} accessibilityState={{ expanded }}
        onPress={() => setExpanded(v => !v)}
        style={{
          alignItems: 'center',
          gap: 8,
          paddingVertical: 14,
          borderRadius: radius.md,
          backgroundColor: expanded ? colors.card : colors.muted,
        }}
      >
        <View
          style={{
            height: 52,
            transform: [{ scale: expanded ? 1.38 : 1 }],
            alignSelf: 'stretch',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {children}
        </View>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={FONT_CAP}
          style={{
            fontSize: 11,
            color: colors.mutedForeground,
            paddingHorizontal: 4,
          }}
        >
          {name}
        </Text>
      </Pressable>
    </View>
  );
}

/** Fills the width it's given: as many columns as fit at about `min` points, each an equal share of the row. */
function Grid({ cells, min = 84 }: { cells: React.ReactElement[]; min?: number }) {
  const [width, setWidth] = useState(0);
  const cols = Math.max(3, Math.floor((width - GUTTER * 2) / min));
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: GUTTER - 3,
      }}
    >
      {width
        ? cells.map((c) => (
            <View key={c.key} style={{ width: `${100 / cols}%` }}>
              {c}
            </View>
          ))
        : null}
    </View>
  );
}

/** Phone-width column for the single-widget demos, centred on a wide preview. */
function Narrow({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        alignSelf: 'center',
        width: '100%',
        maxWidth: 480,
        paddingHorizontal: GUTTER,
      }}
    >
      {children}
    </View>
  );
}

function LoaderGrid({ variants, names }: { variants: DotLoaderVariant[]; names?: string[] }) {
  const hot = useHot();
  return (
    <Grid
      cells={variants.map((v, k) => (
        <Cell key={v} name={title(names?.[k] ?? v)}>
          <DotLoader variant={v} size={52} accent={hot} />
        </Cell>
      ))}
    />
  );
}

function SpinnerGrid({ compact = false }: { compact?: boolean }) {
  return (
    <Grid
      cells={(compact ? SPINNERS.slice(6) : SPINNERS).map((v) => (
        <Cell key={v} name={title(v)}>
          <Spinner variant={v} size={v === 'line' ? 'sm' : 'lg'} style={v === 'line' ? { width: '70%' } : undefined} />
        </Cell>
      ))}
    />
  );
}

function Section({ heading, count, children }: { heading: string; count: number; children: React.ReactNode }) {
  const { colors } = useKit();
  return (
    <View style={{ gap: 6 }}>
      <Text
        style={{
          fontSize: 13,
          fontWeight: '600',
          color: colors.foreground,
          paddingHorizontal: GUTTER,
        }}
      >
        {heading} <Text style={{ color: colors.mutedForeground, fontWeight: '400' }}>· {count}</Text>
      </Text>
      {children}
    </View>
  );
}

/** Every free loader — 91 dot loaders and the 12 spinners — in one named grid, by family. */
export function All({ compact = false }: { compact?: boolean } = {}) {
  if (compact) {
    return <LoaderGrid variants={['thinking', 'lissajous', 'pixel-heart', GRIDS[0], 'learning', CURVES[0]]} />;
  }
  return (
    <View style={{ gap: 18 }}>
      <Section heading="AI states" count={DOT_LOADER_AI_VARIANTS.length}>
        <LoaderGrid variants={DOT_LOADER_AI_VARIANTS} />
      </Section>
      <Section heading="Curves" count={CURVES.length}>
        <LoaderGrid variants={CURVES} />
      </Section>
      <Section heading="Pixel" count={PIXELS.length}>
        <LoaderGrid variants={PIXELS} names={DOT_LOADER_PIXELS} />
      </Section>
      <Section heading="Grids" count={GRIDS.length}>
        <LoaderGrid variants={GRIDS} names={DOT_LOADER_GRIDS} />
      </Section>
      <Section heading="Spinners" count={SPINNERS.length}>
        <SpinnerGrid />
      </Section>
    </View>
  );
}

export function Spinners({ compact = false }: { compact?: boolean } = {}) {
  return <SpinnerGrid compact={compact} />;
}

export function AiStates({ compact = false }: { compact?: boolean } = {}) {
  return <LoaderGrid variants={compact ? DOT_LOADER_AI_VARIANTS.slice(0, 6) : DOT_LOADER_AI_VARIANTS} />;
}

export function Curves({ compact = false }: { compact?: boolean } = {}) {
  return <LoaderGrid variants={compact ? CURVES.slice(0, 6) : CURVES} />;
}

export function Grids({ compact = false }: { compact?: boolean } = {}) {
  return <LoaderGrid variants={compact ? GRIDS.slice(0, 6) : GRIDS} names={DOT_LOADER_GRIDS} />;
}

/** Agent status chips: a dot loader and its state, with the trailing dots ticking. */
export function Pills() {
  const hot = useHot();
  const { colors, radius } = useKit();
  const states: DotLoaderVariant[] = ['thinking', 'researching', 'reasoning', 'generating', 'debugging', 'translating', 'building', 'publishing'];
  return (
    <Narrow>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        {states.map((v) => (
          <View
            key={v}
            style={{
              minHeight: 44,
              paddingLeft: 10,
              paddingRight: 16,
              justifyContent: 'center',
              borderRadius: radius.capsule(44),
              backgroundColor: colors.muted,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <DotLoader variant={v} size={28} accent={hot} labelPosition="right" />
          </View>
        ))}
      </View>
    </Narrow>
  );
}

/** Pixel glyphs as a status list, each step in its own colour. */
export function PixelStatus() {
  const { colors } = useKit();
  const rows: { variant: DotLoaderVariant; label: string; tint: string }[] = [
    { variant: 'pixel-thinking', label: 'Thinking', tint: colors.accent },
    { variant: 'pixel-searching', label: 'Searching', tint: colors.warning },
    { variant: 'pixel-writing', label: 'Writing', tint: colors.success },
    { variant: 'pixel-code', label: 'Running code', tint: colors.foreground },
    { variant: 'pixel-asking', label: 'Asking you', tint: colors.danger },
  ];
  return (
    <Narrow>
      <View style={{ gap: 16, alignSelf: 'center' }}>
        {rows.map((r) => (
          <DotLoader
            key={r.variant}
            variant={r.variant}
            size={22}
            accent={r.tint}
            label={r.label}
            labelPosition="right"
            style={{ alignSelf: 'flex-start' }}
          />
        ))}
      </View>
    </Narrow>
  );
}

export function Pixels({ compact = false }: { compact?: boolean } = {}) {
  return <LoaderGrid variants={compact ? PIXELS.slice(0, 6) : PIXELS} names={DOT_LOADER_PIXELS} />;
}

export function AssistantReply() {
  const hot = useHot();
  const { colors, radius } = useKit();
  return (
    <Narrow>
      <View style={{ gap: 10 }}>
        <View
          style={{
            alignSelf: 'flex-end',
            maxWidth: '80%',
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: radius.lg,
            backgroundColor: colors.accent,
          }}
        >
          <Text style={{ color: colors.accentForeground, fontSize: 15 }}>Find flights to Goa under ₹6,000 this Friday</Text>
        </View>
        <View
          style={{
            alignSelf: 'flex-start',
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: radius.lg,
            backgroundColor: colors.muted,
          }}
        >
          <DotLoader variant="searching" size="sm" accent={hot} label="Searching 4 airlines" labelPosition="right" />
        </View>
      </View>
    </Narrow>
  );
}

export function AgentSteps() {
  const hot = useHot();
  const { colors, radius } = useKit();
  const steps = [
    { variant: 'parsing', label: 'Reading your document' },
    { variant: 'analyzing', label: 'Finding the key numbers' },
    { variant: 'drafting', label: 'Drafting the summary' },
  ] as const;
  return (
    <Narrow>
      <View
        style={{
          alignSelf: 'stretch',
          gap: 14,
          padding: 16,
          borderRadius: radius.lg,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        {steps.map((s) => (
          <DotLoader
            key={s.variant}
            variant={s.variant}
            size="sm"
            accent={hot}
            label={s.label}
            labelPosition="right"
            style={{ alignSelf: 'flex-start' }}
          />
        ))}
      </View>
    </Narrow>
  );
}

export function Sizes() {
  const hot = useHot();
  const { colors } = useKit();
  return (
    <Narrow>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
        }}
      >
        <DotLoader variant="pixel-heart" size="sm" accent={colors.danger} />
        <DotLoader variant="lissajous" size="md" accent={hot} />
        <DotLoader variant="learning" size="lg" accent={hot} />
        <DotLoader variant="thinking" size="xl" accent={hot} labelPosition="bottom" />
      </View>
    </Narrow>
  );
}
