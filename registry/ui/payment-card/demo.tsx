import React, { useId, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { PaymentCard } from '@/components/ui/payment-card';
import { alpha, useKit } from '@/lib/kit';

import { editorialPhoto } from '../../_photos/editorial';

/** Demo control text (buttons, chips, labels on fixed shapes) stops at iOS's largest standard text size. */
const FONT_CAP = 1.35;

/** A screen title, as it sits above the card in your app. */
function Header({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  const { colors } = useKit();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.foreground, fontSize: 22, fontWeight: '700', letterSpacing: -0.4 }}>{title}</Text>
        {sub ? <Text style={{ color: colors.mutedForeground, fontSize: 13, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const DESIGNS = [
  { key: 'Graphite', light: '#535763', dark: '#17191f' },
  { key: 'Midnight', light: '#354f72', dark: '#111c30' },
  { key: 'Pine', light: '#3f665d', dark: '#142924' },
  { key: 'Bronze', light: '#755442', dark: '#34241d' },
  { key: 'Platinum', light: '#62616d', dark: '#2b2a34' },
];

function CardFinish({ finish }: { finish: (typeof DESIGNS)[number] }) {
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id={finish.key} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={finish.dark} />
          <Stop offset="0.42" stopColor={finish.light} />
          <Stop offset="1" stopColor={finish.dark} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${finish.key})`} />
    </Svg>
  );
}

function PrintedFinish({ photo }: { photo: Parameters<typeof editorialPhoto>[0] }) {
  const maskId = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#191e2a' }]}>
      <CardFinish finish={DESIGNS[1]} />
      <Image
        alt=""
        source={editorialPhoto(photo, 640, 420)}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: '22%', opacity: 0.64 }}
        resizeMode="cover"
      />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={maskId} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#151921" />
            <Stop offset="0.4" stopColor="#151921" stopOpacity={0.9} />
            <Stop offset="0.8" stopColor="#151921" stopOpacity={0.1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${maskId})`} />
      </Svg>
    </View>
  );
}

/** Wallet home: balance, the card (tilt it, tap to flip), quick actions and recent activity. */
export function WalletScreen() {
  const { colors } = useKit();
  const actions = [
    ['↑', 'Send'],
    ['↓', 'Request'],
    ['+', 'Top up'],
    ['⋯', 'More'],
  ];
  const activity = [
    ['B', 'Blue Tokai Coffee', 'Today · 09:12', '−₹240'],
    ['U', 'Uber', 'Yesterday · 21:40', '−₹386'],
    ['S', 'Salary · Northwind Labs', 'Mon · 10:00', '+₹82,000'],
  ];
  return (
    <View style={{ gap: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexShrink: 1 }}>
          <Text style={{ color: colors.mutedForeground, fontSize: 13 }}>Total balance</Text>
          <Text style={{ color: colors.foreground, fontSize: 30, fontWeight: '700', letterSpacing: -0.8, fontVariant: ['tabular-nums'] }}>₹1,24,580.20</Text>
          <Text style={{ color: colors.success, fontSize: 12, fontWeight: '500' }}>+₹2,140 this week</Text>
        </View>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 14, fontWeight: '700' }}>MP</Text>
        </View>
      </View>

      <PaymentCard
        image={<PrintedFinish photo="blue-bloom" />}
        bank="Northwind"
        label="World Elite"
        number="5412 7590 1234 0317"
        name="Maya Patel"
        expiry="09/29"
        cvv="482"
        brand="mastercard"
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {actions.map(([glyph, label]) => (
          <View key={label} style={{ alignItems: 'center', gap: 6, width: 64 }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 20, fontWeight: '500' }}>{glyph}</Text>
            </View>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.mutedForeground, fontSize: 12 }}>{label}</Text>
          </View>
        ))}
      </View>

      <View>
        <Text style={{ color: colors.foreground, fontSize: 16, fontWeight: '600', marginBottom: 4 }}>Recent activity</Text>
        {activity.map(([initial, what, when, amount]) => (
          <View key={what} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 14, fontWeight: '700' }}>{initial}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: '500' }}>{what}</Text>
              <Text style={{ color: colors.mutedForeground, fontSize: 12 }}>{when}</Text>
            </View>
            <Text style={{ color: amount.startsWith('+') ? colors.success : colors.foreground, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{amount}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Card controls: reveal the number, show the CVV, freeze the card. */
export function CardControls({ artwork }: { artwork?: ImageSourcePropType } = {}) {
  const { colors } = useKit();
  const [shown, setShown] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const row = (label: string, detail: string, value: boolean, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.foreground, fontSize: 15, fontWeight: '500' }}>{label}</Text>
        <Text style={{ color: colors.mutedForeground, fontSize: 12 }}>{detail}</Text>
      </View>
      <View style={{ width: 46, height: 28, borderRadius: 14, padding: 3, backgroundColor: value ? colors.success : alpha(colors.mutedForeground, 0.3) }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#ffffff', alignSelf: value ? 'flex-end' : 'flex-start' }} />
      </View>
    </Pressable>
  );
  return (
    <View style={{ gap: 14 }}>
      <Header title="Manage card" sub="Changes apply instantly" />
      <PaymentCard
        image={artwork ?? <PrintedFinish photo="blossom-sky" />}
        bank="Northwind"
        label="Platinum"
        number="4821 7590 3321 7752"
        name="Maya Patel"
        expiry="11/28"
        cvv="219"
        brand="visa"
        chip="silver"
        masked={!shown}
        frozen={frozen}
        flipped={flipped}
        onFlip={setFlipped}
      />
      <View>
        {row('Show card number', 'Hidden again when you leave', shown, () => setShown((v) => !v))}
        {row('Show CVV', 'Turns the card over', flipped, () => setFlipped((v) => !v))}
        {row('Freeze card', 'Blocks new payments instantly', frozen, () => setFrozen((v) => !v))}
      </View>
    </View>
  );
}

/** Add a card: the number fills in live (graphite default, no image). */
export function AddCard() {
  const { colors } = useKit();
  const [digits, setDigits] = useState('4821');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  return (
    <View style={{ gap: 16 }}>
      <Header title="Add a card" sub="Type the number on the front" />
      <PaymentCard bank="New card" number={digits.padEnd(16, '•')} name="Your name" expiry="MM/YY" brand="visa" chip="silver" masked={false} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {keys.map((k) => (
          <Pressable
            key={k}
            onPress={() => setDigits((d) => (d.length >= 16 ? '4821' : d + k))}
            accessibilityRole="button"
            style={{ width: 58, minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.muted }}
          >
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 19, fontWeight: '500' }}>{k}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
