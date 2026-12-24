import React, { useEffect, useState } from 'react';
import { Pressable, Text, View, type ViewProps } from 'react-native';

import { OtpInput } from '@/components/ui/otp-input';
import { useKit } from '@/lib/kit';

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

function Header({ title, body }: { title: string; body: string }) {
  const { colors } = useKit();
  return (
    <View style={{ gap: 4, alignItems: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: '400', color: colors.foreground, textAlign: 'center' }}>{title}</Text>
      <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: 'center' }}>{body}</Text>
    </View>
  );
}

export function VerifyPhone({ screen }: DemoProps) {
  const { colors } = useKit();
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(24);
  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  const done = code.length === 6;
  return (
    <Card screen={screen}>
      <Header title="Verify your number" body="Enter the code sent to +91 98•••• 4210" />
      <OtpInput
        value={code}
        onChangeText={setCode}
        success={code === '123456'}
        error={done && code !== '123456'}
        successText="Number verified"
        errorText="That code didn't match. Try 123456."
        helperText="Tip: the demo code is 123456"
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 8 }}>
        <Pressable disabled={left > 0} onPress={() => { setLeft(24); setCode(''); }} hitSlop={10} style={{ flexShrink: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: '400', textAlign: 'center', color: left > 0 ? colors.mutedForeground : colors.accent }}>
            {left > 0 ? `Resend in 0:${String(left).padStart(2, '0')}` : 'Resend code'}
          </Text>
        </Pressable>
        <Pressable hitSlop={10} accessibilityRole="button" style={{ flexShrink: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: '400', textAlign: 'center', color: colors.accent }}>Change number</Text>
        </Pressable>
      </View>
    </Card>
  );
}

export function Flip({ screen }: DemoProps) {
  const [code, setCode] = useState('4');
  return (
    <Card screen={screen}>
      <Header title="Boarding code" body="Printed under the barcode on your ticket" />
      <OtpInput variant="flip" value={code} onChangeText={setCode} success={code.length === 6} successText="You're checked in" />
    </Card>
  );
}

export function Pin({ screen }: DemoProps) {
  const [pin, setPin] = useState('');
  return (
    <Card screen={screen}>
      <Header title="Enter your PIN" body="Confirm the transfer of ₹2,400 to Ananya" />
      <OtpInput variant="pill" length={4} secure value={pin} onChangeText={setPin} maxCellSize={56} />
    </Card>
  );
}

export function Underline({ screen }: DemoProps) {
  return (
    <Card screen={screen}>
      <Header title="Check your inbox" body="We emailed a 6-digit code to m•••@studio.io" />
      <OtpInput variant="underline" helperText="Code expires in 10 minutes" />
    </Card>
  );
}

export function WithSeparator({ screen }: DemoProps) {
  return (
    <Card screen={screen}>
      <Header title="Two-factor authentication" body="Open your authenticator app" />
      <OtpInput variant="joined" separatorAfter={3} maxCellSize={46} />
    </Card>
  );
}
