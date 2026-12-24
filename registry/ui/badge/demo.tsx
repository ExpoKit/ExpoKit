import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, BadgeIcon, BadgeIconTile, NotificationBadge, type BadgeIconName, type BadgeTone } from '@/components/ui/badge';
import { alpha, useKit } from '@/lib/kit';

/** Controls stop at iOS's largest standard text size; content text stays uncapped. */
const FONT_CAP = 1.35;

const TONES = ['neutral', 'accent', 'success', 'warning', 'danger'] as const;

export function Variants() {
  return (
    <View style={{ gap: 10 }}>
      {(['solid', 'soft', 'outline', 'dot'] as const).map((variant) => (
        <View key={variant} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
          {TONES.map((tone) => (
            <Badge key={tone} variant={variant} tone={tone}>
              {tone[0].toUpperCase() + tone.slice(1)}
            </Badge>
          ))}
        </View>
      ))}
    </View>
  );
}

const DEPLOY: { label: string; tone: BadgeTone; icon: BadgeIconName }[] = [
  { label: 'Queued', tone: 'neutral', icon: 'clock' },
  { label: 'Building', tone: 'warning', icon: 'refresh' },
  { label: 'Deployed', tone: 'success', icon: 'check' },
  { label: 'Failed', tone: 'danger', icon: 'alert' },
];

export function LiveStatus() {
  const { colors, radius } = useKit();
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((i) => (i + 1) % DEPLOY.length), 1800);
    return () => clearInterval(id);
  }, []);
  const { label, tone, icon } = DEPLOY[step];
  const tint = { neutral: colors.mutedForeground, accent: colors.accent, success: colors.success, warning: colors.warning, danger: colors.danger }[tone];
  const line = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, paddingHorizontal: 16, minHeight: 60 };
  const name = { flex: 1, fontSize: 16, color: colors.foreground };
  return (
    <View style={{ alignSelf: 'stretch', borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.card }}>
      <View style={line}>
        <Text style={name}>web-checkout</Text>
        <View>
          <Badge tone={tone} icon={<BadgeIcon name={icon} color={tint} size={14} />}>
            {label}
          </Badge>
        </View>
      </View>
      <View style={[line, { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]}>
        <Text style={name}>api-gateway</Text>
        <View>
          <Badge variant="dot" tone={tone} pulse={tone === 'warning'}>
            {label}
          </Badge>
        </View>
      </View>
    </View>
  );
}

export function Notifications() {
  const { colors, radius } = useKit();
  const [count, setCount] = useState(3);
  return (
    <View style={{ gap: 22, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', gap: 26 }}>
        <NotificationBadge count={count}>
          <BadgeIconTile name="bell" backgroundColor={alpha(colors.accent, 0.12)} color={colors.accent} />
        </NotificationBadge>
        <NotificationBadge count={count * 37} tone="accent">
          <BadgeIconTile name="message" backgroundColor={alpha(colors.accent, 0.1)} color={colors.accent} />
        </NotificationBadge>
        <NotificationBadge count={count} dot tone="success">
          <BadgeIconTile name="package" backgroundColor={alpha(colors.success, 0.12)} color={colors.success} />
        </NotificationBadge>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {[
          ['+ New', () => setCount((c) => c + 1)],
          ['Mark all read', () => setCount(0)],
        ].map(([label, onPress]) => (
          <Pressable
            key={label as string}
            onPress={onPress as () => void}
            style={{ paddingHorizontal: 14, minHeight: 36, borderRadius: radius.capsule(36), justifyContent: 'center', backgroundColor: colors.muted }}
          >
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontWeight: '400', color: colors.foreground }}>{label as string}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
