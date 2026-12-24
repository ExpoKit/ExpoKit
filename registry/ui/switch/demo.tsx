import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { Switch } from '@/components/ui/switch';
import { useKit } from '@/lib/kit';

export function SettingsRows() {
  const { colors, radius } = useKit();
  const rows = [
    { label: 'Push notifications', description: 'Replies, mentions and direct messages.', on: true },
    { label: 'Weekly digest', description: "A summary of your team's activity every Monday." },
    { label: 'Share usage data', description: 'Managed by your organisation.', disabled: true },
  ];
  return (
    <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, overflow: 'hidden' }}>
      {rows.map((r, i) => (
        <Switch
          key={r.label}
          label={r.label}
          description={r.description}
          defaultValue={r.on}
          disabled={r.disabled}
          style={{ paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: colors.border }}
        />
      ))}
    </View>
  );
}

/** For the one switch that runs the whole screen: drivers, shops, doctors on call. */
export function Status() {
  const { colors } = useKit();
  const [online, setOnline] = useState(true);
  return (
    <View style={{ alignItems: 'center', gap: 14 }}>
      <Switch variant="status" onLabel="Online" offLabel="Offline" accent={colors.success} value={online} onValueChange={setOnline} accessibilityLabel="Taking rides" style={{ alignSelf: 'center' }} />
      <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{online ? 'Looking for rides near you' : 'You will not get any rides'}</Text>
    </View>
  );
}

export function Material() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
      <Switch variant="material" defaultValue />
      <Switch variant="material" />
      <Switch variant="material" defaultValue />
    </View>
  );
}

export function Icons() {
  const [dark, setDark] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Switch variant="icon" size="lg" value={dark} onValueChange={setDark} accessibilityLabel="Dark mode" />
      <Switch variant="icon" icon="check" defaultValue accessibilityLabel="Auto-save" />
    </View>
  );
}
