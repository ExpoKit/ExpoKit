import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Textarea } from '@/components/ui/textarea';
import { useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

function Card({ title, subtitle, screen, children }: { title: string; subtitle?: string; screen?: boolean; children: React.ReactNode }) {
  const { colors } = useKit();
  return (
    <View
      style={[{ padding: 16, gap: 12 }, screen && { flex: 1, backgroundColor: colors.background }]}
    >
      <View style={{ gap: 3, marginBottom: 4 }}>
        <Text style={{ fontSize: 20, letterSpacing: -0.4, fontWeight: '400', color: colors.foreground }}>{title}</Text>
        {subtitle ? <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{subtitle}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function ToolButton({ glyph, label }: { glyph: string; label: string }) {
  const { colors } = useKit();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={{ width: 32, minHeight: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.muted }}
    >
      <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 17, fontWeight: '400', color: colors.mutedForeground }}>{glyph}</Text>
    </Pressable>
  );
}

export function Composer() {
  const { colors, radius } = useKit();
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<string[]>(['Are we still on for the design review at 3?']);
  const canSend = draft.trim().length > 0;
  const send = () => {
    if (!canSend) return;
    setSent((s) => [...s.slice(-1), draft.trim()]);
    setDraft('');
  };
  return (
    <View style={{ gap: 10 }}>
      {sent.map((m, i) => (
        <View
          key={i}
          style={{ alignSelf: 'flex-end', maxWidth: '80%', backgroundColor: colors.accent, borderRadius: radius.scale(18), paddingHorizontal: 14, paddingVertical: 9 }}
        >
          <Text style={{ color: colors.accentForeground, fontSize: 15 }}>{m}</Text>
        </View>
      ))}
      <Textarea
        placeholder="Message Alex…"
        value={draft}
        onChangeText={setDraft}
        minRows={1}
        maxRows={5}
        toolbar={
          <>
            <ToolButton glyph="+" label="Attach a file" />
            <ToolButton glyph="@" label="Mention someone" />
            <View style={{ flex: 1 }} />
            <Pressable
              onPress={send}
              disabled={!canSend}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              hitSlop={6}
              style={{
                width: 32,
                minHeight: 32,
                borderRadius: radius.capsule(32),
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.accent,
                opacity: canSend ? 1 : 0.35,
              }}
            >
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.accentForeground, fontSize: 17, fontWeight: '400' }}>↑</Text>
            </Pressable>
          </>
        }
      />
    </View>
  );
}

export function Review({ screen }: DemoProps) {
  const [review, setReview] = useState('Great coffee, but');
  const length = review.trim().length;
  return (
    <Card screen={screen} title="Rate Blue Bottle, Hayes Valley" subtitle="Reviews are public and show your first name.">
      <Textarea
        label="Your review"
        value={review}
        onChangeText={setReview}
        maxLength={200}
        enforceMaxLength={false}
        minRows={3}
        error={length > 0 && length < 20 ? 'A little more, please. At least 20 characters' : length > 200 ? 'Keep it under 200 characters' : undefined}
        success={length >= 20 && length <= 200 ? 'Thanks, that helps others choose' : undefined}
      />
    </Card>
  );
}

export function Journal({ screen }: DemoProps) {
  const { colors } = useKit();
  return (
    <View style={[{ padding: 16 }, screen && { flex: 1, backgroundColor: colors.background }]}>
      <Textarea
        variant="lined"
        size="lg"
        label="Today"
        placeholder="What stayed with you?"
        defaultValue="Swam before sunrise. The water was colder than I hoped, and better for it."
        minRows={5}
        maxRows={10}
      />
    </View>
  );
}
