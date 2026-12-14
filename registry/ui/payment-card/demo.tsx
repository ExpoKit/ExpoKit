import React, { useId, useState } from 'react';
import { Pressable, Text, View, type ImageSourcePropType } from 'react-native';

import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { PaymentCard } from '@/components/ui/payment-card';
import { alpha, useKit } from '@/lib/kit';

/** Demo control text (buttons, chips, labels on fixed shapes) stops at iOS's largest standard text size. */
const FONT_CAP = 1.35;

/** A screen title, as it sits above the card in your app. */
function Header({ title, sub, right, screen }: { screen?: boolean; title: string; sub?: string; right?: React.ReactNode }) {
  const { colors } = useKit();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.foreground, ...(screen
          ? { fontSize: 18, lineHeight: 25, fontWeight: '500' as const, letterSpacing: -0.18 }
          : { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.4 }) }}>{title}</Text>
        {sub ? <Text style={{ color: colors.mutedForeground, fontSize: 13, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const DESIGNS = [
  { key: 'Graphite', light: '#91959e', dark: '#17191f' },
  { key: 'Midnight', light: '#4289ff', dark: '#0d206a' },
  { key: 'Pine', light: '#29b793', dark: '#142924' },
  { key: 'Bronze', light: '#f68549', dark: '#34241d' },
  { key: 'Platinum', light: '#b6a4fd', dark: '#2b2a34' },
];

function CardFinish({ finish }: { finish: (typeof DESIGNS)[number] }) {
  const id = 'finish' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 202" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={id} x1="10%" y1="80%" x2="90%" y2="0%">
          <Stop offset="0" stopColor={finish.dark} />
          <Stop offset=".76" stopColor={finish.light} />
          <Stop offset="1" stopColor={finish.dark} />
        </LinearGradient>
      </Defs>
      <Rect width={320} height={202} fill={`url(#${id})`} />
      {Array.from({ length: 23 }, (_, i) => (
        <Path key={i} d={`M ${70 + i * 5} 216 Q ${160 + i * 3} ${-64 + i * 6} 345 ${55 + i * 7}`}
          stroke="#fff" strokeOpacity={0.48 - i * .018} strokeWidth={1.1} fill="none" />
      ))}
    </Svg>
  );
}

/** Wallet home: balance, the card (tilt it, tap to flip), quick actions and recent activity. */
export function WalletScreen() {
  const { colors } = useKit();
  const [hidden, setHidden] = useState(false);
  const actions = [
    ['M5 19 19 5M5 5H19V19', 'Send'],
    ['M19 5 5 19M5 5V19H19', 'Request'],
    ['M12 4V20M4 12H20', 'Top up'],
    ['M4 12h.5M12 12h.5M20 12h.5', 'More'],
  ];
  const activity = [
    ['M4 5H17V11A6 6 0 0 1 11 17H10A6 6 0 0 1 4 11ZM17 6H19A3 3 0 0 1 19 12H17M3 20H20', 'Blue Tokai Coffee', 'Today · 09:12', '−₹240', '#f7bc75'],
    ['M3 16V11L6 5H18L21 11V16ZM3 11H21M6 16V19M18 16V19M7 14H8M16 14H17', 'Uber', 'Yesterday · 21:40', '−₹386', '#91affe'],
    ['M3 8L12 3 21 8ZM6 11V17M12 11V17M18 11V17M3 20H21', 'Northwind Labs', 'Mon · 10:00', '+₹82,000', '#9ce6be'],
  ];
  return (
    <View style={{ gap: 23, width: '100%' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.foreground, fontSize: 29, fontWeight: '600', letterSpacing: -1 }}>Wallet</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}
          onPress={() => setHidden(v => !v)}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
            <Path d={'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0' + (hidden ? 'M3 3L21 21' : '')}
              stroke={colors.foreground} strokeWidth={1.6} strokeLinecap="round" />
          </Svg>
        </Pressable>
      </View>
      <View style={{ gap: 5 }}>
        <Text style={{ color: colors.mutedForeground, fontSize: 14 }}>Available balance</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: colors.foreground, fontSize: 40, fontWeight: '600', letterSpacing: -1.5, fontVariant: ['tabular-nums'] }}>
          {hidden ? '••••••' : <>₹1,24,580<Text style={{ color: colors.mutedForeground, fontSize: 28 }}>.20</Text></>}
        </Text>
        <Text style={{ color: colors.success, fontSize: 13, fontWeight: '500' }}>{hidden ? 'Balance hidden' : '↗ ₹2,140 this week'}</Text>
      </View>

      <PaymentCard
        image={<Titanium cobalt />}
        bank="Forma"
        chip="silver"
        label="Platinum"
        number="5412 7590 1234 0317"
        name="Maya Patel"
        expiry="09/29"
        cvv="482"
        brand="mastercard"
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {actions.map(([glyph, label]) => (
          <View key={label} style={{ alignItems: 'center', gap: 6, width: 64 }}>
            <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
                <Path d={glyph} stroke={colors.foreground} strokeWidth={label === 'More' ? 3.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.mutedForeground, fontSize: 12 }}>{label}</Text>
          </View>
        ))}
      </View>

      <View>
        <Text style={{ color: colors.foreground, fontSize: 19, fontWeight: '600', letterSpacing: -0.5, marginBottom: 6 }}>Recent activity</Text>
        {activity.map(([path, what, when, amount, fill]) => (
          <View key={what} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: fill, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
                <Path d={path} stroke="#191919" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: '500' }}>{what}</Text>
              <Text style={{ color: colors.mutedForeground, fontSize: 12 }}>{when}</Text>
            </View>
            <Text style={{ color: amount.startsWith('+') ? colors.success : colors.foreground, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{hidden ? '••••' : amount}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** A continuous engraved ribbon on brushed titanium. */
function Titanium({ cobalt = false }: { cobalt?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 202" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="70%">
          <Stop offset="0" stopColor={cobalt ? '#507efa' : '#505052'} />
          <Stop offset="0.4" stopColor={cobalt ? '#173ebc' : '#17171a'} />
          <Stop offset="0.82" stopColor={cobalt ? '#122a82' : '#343337'} />
          <Stop offset="1" stopColor={cobalt ? '#071336' : '#141416'} />
        </LinearGradient>
        <LinearGradient id={id + 'foil'} x1="0%" y1="0%" x2="90%" y2="50%">
          <Stop offset="0" stopColor={cobalt ? '#6c97fe' : '#7a7779'} />
          <Stop offset="0.31" stopColor={cobalt ? '#c3f9ff' : '#faf2dc'} />
          <Stop offset="0.57" stopColor={cobalt ? '#7eaaff' : '#84818e'} />
          <Stop offset="0.82" stopColor={cobalt ? '#f1e2ff' : '#e0e6fa'} />
          <Stop offset="1" stopColor={cobalt ? '#426ced' : '#63616c'} />
        </LinearGradient>
      </Defs>
      <Rect width={320} height={202} fill={`url(#${id})`} />
      {Array.from({ length: 54 }, (_, i) => (
        <Path key={i} d={`M${48 + i * 2.6} -6 C${230 - i} ${94 + i * 1.4} ${162 + i * 2.5} ${-32 + i * 2.4} 330 ${108 + i * 1.8}`}
          fill="none" stroke={`url(#${id}foil)`} strokeWidth={0.95} />
      ))}
      <Rect x={0.6} y={0.6} width={318.8} height={200.8} rx={16} fill="none" stroke="#ffffff" strokeOpacity={0.26} />
    </Svg>
  );
}

/** Reveal one detail at a time. Freezing resets both sides of the demo card. */
export function CardControls({ artwork }: { screen?: boolean; artwork?: ImageSourcePropType } = {}) {
  const { colors, dark } = useKit();
  const [mode, setMode] = useState<'masked' | 'number' | 'back' | 'frozen'>('masked');
  const frozen = mode === 'frozen';
  const actions = [
    { key: 'number', label: 'Number', active: 'Hide', path: 'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0' },
    { key: 'back', label: 'CVV', active: 'Front', path: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM2 10h20M14 15h4' },
    { key: 'frozen', label: 'Freeze', active: 'Unfreeze', path: 'M12 2v20M8.8 4l3.2 3 3.2-3M8.8 20l3.2-3 3.2 3M3.34 7l17.32 10M3.34 17 20.66 7M4 11l3.7-1.5L7 5M17 19l-.7-4.5L20 13M4 13l3.7 1.5L7 19M17 5l-.7 4.5L20 11' },
  ] as const;
  return (
    <View style={{ gap: 18, flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 16, lineHeight: 22, letterSpacing: -0.16, fontWeight: '500' }}>My card</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: frozen ? '#86b8f8' : '#48bb84' }} />
          <Text accessibilityLiveRegion="polite" style={{ color: colors.mutedForeground, fontSize: 12 }}>{frozen ? 'Frozen' : 'Active'}</Text>
        </View>
      </View>
      <PaymentCard image={artwork ?? <Titanium />} bank="Forma" label="Titanium"
        number="4821 7590 3321 7752" name="Maya Patel" expiry="11/28" cvv="219" brand="visa" chip="silver"
        masked={mode !== 'number'} frozen={frozen} flipped={mode === 'back'}
        onFlip={back => setMode(back ? 'back' : 'masked')} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {actions.map(action => {
          const selected = mode === action.key;
          const disabled = frozen && !selected;
          const label = selected ? action.active : action.label;
          return (
            <Pressable key={action.key} accessibilityRole="button" accessibilityLabel={label}
              accessibilityState={{ selected, disabled }} disabled={disabled}
              onPress={() => setMode(selected ? 'masked' : action.key)}
              style={({ pressed }) => ({
                flex: 1, gap: 7, alignItems: 'center', paddingVertical: 4,
                opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
              })}>
              <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
                backgroundColor: selected ? colors.foreground : alpha(colors.foreground, dark ? 0.09 : 0.06) }}>
                <Svg width={21} height={21} viewBox="0 0 24 24">
                  <Path d={action.path} stroke={selected ? colors.background : colors.foreground}
                    strokeWidth={1.65} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
              <Text numberOfLines={1} maxFontSizeMultiplier={FONT_CAP} style={{ color: colors.foreground, fontSize: 12, fontWeight: '500' }}>{label}</Text>
            </Pressable>
          );
        })}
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
