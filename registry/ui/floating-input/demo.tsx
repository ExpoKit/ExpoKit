import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FloatingInput } from '@/components/ui/floating-input';
import { readableOn, useKit } from '@/lib/kit';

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

const isEmail = (v: string) => /^\S+@\S+\.\S{2,}$/.test(v);

export function SignUp({ screen }: DemoProps) {
  const { colors } = useKit();
  const [name, setName] = useState('Priya Sharma');
  const [email, setEmail] = useState('priya@');
  const [phone, setPhone] = useState('');
  const emailError = email.length > 0 && !isEmail(email) ? 'Enter a valid email address' : undefined;
  return (
    <Card title="Create your account" subtitle="It takes less than a minute." screen={screen}>
      <FloatingInput label="Full name" value={name} onChangeText={setName} autoComplete="name" clearable />
      <FloatingInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={emailError}
        success={isEmail(email) ? 'Looks good' : undefined}
      />
      <FloatingInput
        label="Mobile number"
        prefix="+91"
        value={phone}
        onChangeText={(v) => setPhone(v.replace(/\D/g, ''))}
        keyboardType="phone-pad"
        maxLength={10}
        success={phone.length === 10}
        helper="We'll text you a 6-digit code"
      />
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        Already have an account? <Text style={{ fontWeight: '400', color: colors.accent }}>Sign in</Text>
      </Text>
    </Card>
  );
}

const QUICK = ['500', '2000', '10000'];

export function Amount({ screen }: DemoProps) {
  const { colors, radius } = useKit();
  const [amount, setAmount] = useState('1250');
  const over = Number(amount) > 24000;
  return (
    <View style={[{ paddingVertical: 28, paddingHorizontal: 16, gap: 24 }, screen && { flex: 1, justifyContent: 'center', backgroundColor: colors.background }]}>
      <FloatingInput
        variant="amount"
        label="Send to Ananya"
        prefix="₹"
        value={amount}
        onChangeText={setAmount}
        error={over ? 'You have ₹24,000 available' : undefined}
        helper="From HDFC ··4210"
      />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
        {QUICK.map((q) => (
          <Pressable
            key={q}
            onPress={() => setAmount(q)}
            accessibilityRole="button"
            style={{ minHeight: 40, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.capsule(40), backgroundColor: colors.muted }}
          >
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 15, color: colors.foreground }}>{rupees(Number(q))}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const formatCard = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

const cardBrand = (v: string) => {
  const d = v.replace(/\D/g, '');
  if (/^4/.test(d)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'MC';
  if (/^3[47]/.test(d)) return 'AMEX';
  return undefined;
};

/** '' = not finished yet, otherwise an error message or null when valid. */
const expiryError = (v: string): string | null | '' => {
  if (v.length < 5) return '';
  const month = Number(v.slice(0, 2));
  const year = 2000 + Number(v.slice(3));
  if (month < 1 || month > 12) return 'Month must be 01–12';
  const now = new Date();
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'This card has expired';
  return null;
};

// Indian digit grouping (₹1,23,456) by hand — Hermes may ignore toLocaleString locales.
const rupees = (n: number) => {
  const [int, frac] = n.toFixed(2).split('.');
  return `₹${int.replace(/(\d)(?=(\d\d)+\d$)/g, '$1,')}${frac === '00' ? '' : `.${frac}`}`;
};

export function Payment({ screen }: DemoProps) {
  const { colors, radius } = useKit();
  const [amount, setAmount] = useState('1299');
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [paid, setPaid] = useState(false);
  const brand = cardBrand(card);
  const cvcLen = brand === 'AMEX' ? 4 : 3;
  const expErr = expiryError(expiry);
  const ready = Number(amount) > 0 && card.length >= 18 && expErr === null && cvc.length === cvcLen;
  return (
    <Card title="Add funds" subtitle="Charged securely. Cancel anytime." screen={screen}>
      <FloatingInput label="Amount" prefix="₹" suffix="INR" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      <FloatingInput
        label="Card number"
        keyboardType="number-pad"
        autoComplete="cc-number"
        value={card}
        onChangeText={(v) => setCard(formatCard(v))}
        maxLength={19}
        suffix={brand}
        success={card.length === 19}
      />
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <FloatingInput
          label="MM/YY"
          keyboardType="number-pad"
          autoComplete="cc-exp"
          value={expiry}
          onChangeText={(v) => setExpiry(formatExpiry(v))}
          maxLength={5}
          error={expErr || undefined}
          success={expErr === null}
          style={{ flex: 1 }}
        />
        <FloatingInput
          label="CVC"
          keyboardType="number-pad"
          autoComplete="cc-csc"
          secureTextEntry
          value={cvc}
          onChangeText={(v) => setCvc(v.replace(/\D/g, '').slice(0, cvcLen))}
          maxLength={cvcLen}
          helper={`${cvcLen} digits on the ${brand === 'AMEX' ? 'front' : 'back'}`}
          style={{ flex: 1 }}
        />
      </View>
      <Pressable
        disabled={!ready}
        onPress={() => setPaid(true)}
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        style={({ pressed }) => ({
          minHeight: 50,
          marginTop: 4,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: ready ? colors.accent : colors.muted,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 16, fontWeight: '400', color: ready ? readableOn(colors.accent) : colors.mutedForeground }}>
          {paid ? 'Paid ✓' : `Pay ${rupees(Number(amount) || 0)}`}
        </Text>
      </Pressable>
    </Card>
  );
}

export function Variants() {
  return (
    <View style={{ gap: 18 }}>
      <FloatingInput label="Full name" defaultValue="Ines Duarte" />
      <FloatingInput variant="filled" label="City" defaultValue="Lisbon" />
      <FloatingInput variant="underline" label="Company" defaultValue="Halden Studio" />
    </View>
  );
}

