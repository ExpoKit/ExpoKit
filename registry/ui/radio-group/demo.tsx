import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { RadioGroup } from '@/components/ui/radio-group';
import { useKit } from '@/lib/kit';

function LineIcon({ d }: { d: string }) {
  const { colors } = useKit();
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d={d} stroke={colors.foreground} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Default() {
  return (
    <RadioGroup
      defaultValue="standard"
      options={[
        { value: 'standard', label: 'Standard shipping', description: '4–6 business days · Free' },
        { value: 'express', label: 'Express', description: '1–2 business days · ₹99' },
        { value: 'pickup', label: 'Pick up in store', description: 'Ready in 2 hours' },
      ]}
    />
  );
}

export function Cards() {
  return (
    <RadioGroup
      variant="card"
      defaultValue="pro"
      options={[
        { value: 'starter', label: 'Starter', description: 'For side projects', hint: '₹0' },
        { value: 'pro', label: 'Pro', description: 'Unlimited projects, priority support', hint: '₹499/mo' },
        { value: 'team', label: 'Team', description: 'Shared workspaces and SSO', hint: '₹1,499/mo' },
      ]}
    />
  );
}

export function CardsHorizontal() {
  return (
    <RadioGroup
      variant="card"
      direction="horizontal"
      defaultValue="card"
      options={[
        { value: 'card', label: 'Card', description: 'Visa ·· 4242', icon: <LineIcon d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5zM3 10h18M7 15h3" /> },
        { value: 'wallet', label: 'Wallet', description: 'Apple Pay', icon: <LineIcon d="M8.5 2.5h7a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2zM11 18.5h2" /> },
      ]}
    />
  );
}

export function GroupedList() {
  return (
    <RadioGroup
      variant="segmented-list"
      defaultValue="system"
      accessibilityLabel="Appearance"
      options={[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'system', label: 'Automatic', description: 'Follows your device settings' },
      ]}
    />
  );
}

/** Vote, and each answer becomes its own result bar. */
export function Poll() {
  const { colors } = useKit();
  const [vote, setVote] = useState<string>();
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ fontSize: 20, letterSpacing: -0.4, color: colors.foreground }}>Where should we meet on Friday?</Text>
      <RadioGroup
        variant="poll"
        value={vote}
        onValueChange={setVote}
        accessibilityLabel="Where should we meet on Friday?"
        options={[
          { value: 'ramen', label: 'Ramen place', votes: 9 },
          { value: 'park', label: 'Picnic in the park', votes: 5 },
          { value: 'bowling', label: 'Bowling', votes: 3 },
        ]}
      />
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{vote ? '18 votes · tap another to change yours' : '17 votes · ends tonight'}</Text>
    </View>
  );
}

function Line({ left, right }: { left: string; right: string }) {
  const { colors } = useKit();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border }}>
      <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{left}</Text>
      <Text style={{ fontSize: 14, color: colors.foreground }}>{right}</Text>
    </View>
  );
}

/** The chosen card opens to show what you get. */
export function Delivery() {
  return (
    <RadioGroup
      variant="card"
      defaultValue="today"
      accessibilityLabel="Delivery"
      options={[
        { value: 'today', label: 'Today', hint: '₹99', details: <><Line left="Arrives" right="6–8 pm" /><Line left="Rider calls first" right="Yes" /></> },
        { value: 'tomorrow', label: 'Tomorrow', hint: '₹49', details: <><Line left="Arrives" right="9 am – 1 pm" /><Line left="Change the slot" right="Until 9 pm" /></> },
        { value: 'pickup', label: 'Collect it', hint: 'Free', details: <><Line left="Indiranagar store" right="1.2 km" /><Line left="Ready in" right="2 hours" /></> },
      ]}
    />
  );
}
