import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { FloatingInput } from '@/components/ui/floating-input';
import { PasswordInput } from '@/components/ui/password-input';
import { useKit } from '@/lib/kit';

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

export function CreatePassword({ screen }: DemoProps) {
  const [password, setPassword] = useState('Sunset');
  return (
    <Card screen={screen} title="Choose a password" subtitle="You'll use it to sign in on new devices.">
      <PasswordInput label="New password" value={password} onChangeText={setPassword} requirements />
    </Card>
  );
}

export function SignIn({ screen }: DemoProps) {
  const { colors } = useKit();
  return (
    <Card screen={screen} title="Welcome back">
      <FloatingInput label="Email" defaultValue="maya@studio.io" keyboardType="email-address" autoCapitalize="none" />
      <PasswordInput label="Password" strength={false} defaultValue="correct horse" />
      <Text style={{ alignSelf: 'flex-end', fontSize: 13, fontWeight: '400', color: colors.accent }}>Forgot password?</Text>
    </Card>
  );
}

export function Confirm({ screen }: DemoProps) {
  const [again, setAgain] = useState('Sunset');
  return (
    <Card screen={screen} title="Type it once more" subtitle="Each dot is one character of your password.">
      <PasswordInput label="Confirm password" value={again} onChangeText={setAgain} confirmOf="Sunset-Harbour9" matchDots />
    </Card>
  );
}
