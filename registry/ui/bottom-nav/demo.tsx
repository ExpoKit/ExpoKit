import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { WeatherDaySwitcher } from '@/components/ui/weather-day-switcher';
import { BottomNav, type BottomNavItem, type BottomNavLook, type BottomNavProps } from '@/components/ui/bottom-nav';
import { KitProvider, useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

const TABS: BottomNavItem[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'search', label: 'Search', icon: 'search' },
  { key: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
  { key: 'profile', label: 'Profile', icon: 'profile' },
];
const ADD: BottomNavItem = { key: 'create', label: 'Add', icon: 'create', action: true };
const WITH_ADD = [...TABS.slice(0, 2), ADD, ...TABS.slice(2)];

const LOOKS: { name: string; look: BottomNavLook; items?: BottomNavItem[] }[] = [
  { name: 'Wave', look: 'wave' },
  { name: 'Pill', look: 'pill' },
  { name: 'Scoop', look: 'scoop' },
  { name: 'Floating', look: 'floating' },
  { name: 'Plus button', look: 'center-fab', items: WITH_ADD },
];

/** The five most different looks in one list. They share one tab, so a tap on any of them moves the rest. */
export function AllStyles({ screen, bottomInset = 0 }: DemoProps) {
  const { colors, dark, font, radius } = useKit();
  const [tab, setTab] = useState('home');
  const list = LOOKS.map(({ name, look, items = TABS }) => (
    <View key={look} style={{ gap: 4 }}>
      <Text maxFontSizeMultiplier={FONT_CAP} style={{ paddingHorizontal: 20, color: colors.mutedForeground, fontFamily: font.family, fontSize: 14, fontWeight: '500' }}>{name}</Text>
      <BottomNav variant={look} items={items} value={tab} onValueChange={setTab} homeIndicator={false} />
    </View>
  ));
  const background = dark ? colors.background : colors.muted;
  return screen ? (
    <ScrollView style={{ flex: 1, backgroundColor: background }} contentContainerStyle={{ paddingTop: 68, paddingBottom: bottomInset + 20, gap: 16 }}>{list}</ScrollView>
  ) : (
    <View style={{ alignSelf: 'stretch', overflow: 'hidden', paddingTop: 18, gap: 16, borderRadius: radius.scale(28), backgroundColor: background }}>{list}</View>
  );
}

/** One bar on a plain colour. On a phone it sits at the bottom of the screen, where a tab bar lives. */
function Stage({ screen, bottomInset, scheme, color, height = 200, items = TABS, children, ...bar }: DemoProps & Pick<BottomNavProps, 'variant' | 'accent' | 'onAction'> & { scheme?: 'light' | 'dark'; color?: string; height?: number; items?: BottomNavItem[]; children?: React.ReactNode }) {
  const kit = useKit();
  const [tab, setTab] = useState('home');
  const background = color ?? (kit.dark ? kit.colors.background : kit.colors.muted);
  const stage = (
    <View style={[{ alignSelf: 'stretch', justifyContent: 'flex-end', overflow: 'hidden', backgroundColor: background }, screen ? { flex: 1 } : { height, borderRadius: kit.radius.scale(28) }]}>
      {children}
      <BottomNav {...bar} items={items} value={tab} onValueChange={setTab} bottomInset={bottomInset} homeIndicator={false} />
    </View>
  );
  // Only a fixed colour needs its own provider: a new one would drop the app's theme.
  return scheme ? <KitProvider scheme={scheme}>{stage}</KitProvider> : stage;
}

/** Tap or drag, and the wave carries the ball along. */
export function Wave(props: DemoProps) {
  return <Stage {...props} scheme="light" color="#ffd5c7" variant="wave" accent="#ff5a36" />;
}

/** The wave, edge to edge and in the brand colour. */
export function Scoop(props: DemoProps) {
  return <Stage {...props} scheme="light" color="#dcebe2" variant="scoop" accent="#17694a" />;
}

const forecast = [
  { day: 'Monday', sky: 'Sunny', temp: 24, high: 26, low: 17 },
  { day: 'Tuesday', sky: 'Cloudy', temp: 19, high: 21, low: 14 },
  { day: 'Wednesday', sky: 'Light rain', temp: 16, high: 18, low: 12 },
  { day: 'Thursday', sky: 'Thunderstorms', temp: 15, high: 17, low: 11 },
  { day: 'Friday', sky: 'Sunny', temp: 22, high: 25, low: 16 },
] as const;

export function Weather() {
  return (
    <View style={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }}>
      <WeatherDaySwitcher city="San Francisco" days={forecast} />
    </View>
  );
}
