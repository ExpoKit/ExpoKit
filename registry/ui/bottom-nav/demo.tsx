import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { editorialPhoto } from '../../_photos/editorial';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { WeatherDaySwitcher } from '@/components/ui/weather-day-switcher';
import { BottomNav, type BottomNavItem } from '@/components/ui/bottom-nav';
import { alpha, useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

type Row = [title: string, subtitle: string, meta: string];

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** The bottom of a phone screen: a title, a few rows, the bar docked at the bottom. */
function Screen({ title, rows, screen, children, artwork }: { title: string; rows: Row[]; screen?: boolean; children: React.ReactNode; artwork?: ImageSourcePropType }) {
  const { colors, radius, dark } = useKit();
  return (
    <View
      style={[
        { alignSelf: 'stretch', overflow: 'hidden', backgroundColor: colors.background, justifyContent: 'space-between' },
        screen
          ? { flex: 1 }
          : { height: 300, borderRadius: radius.scale(28), borderWidth: 1, borderColor: alpha(colors.foreground, dark ? 0.1 : 0.06) },
      ]}
    >
      <View style={{ paddingHorizontal: 18, paddingTop: 18, gap: 14 }}>
        <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 22, fontWeight: '400', letterSpacing: -0.5, color: colors.foreground }}>{title}</Text>
        {rows.map(([t, s, m]) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.capsule(36),
                backgroundColor: alpha(colors.accent, dark ? 0.22 : 0.12),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 13, fontWeight: '400', color: colors.accent }}>{t.slice(0, 1)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text maxFontSizeMultiplier={FONT_CAP} numberOfLines={1} style={{ fontSize: 14.5, fontWeight: '400', color: colors.foreground }}>{t}</Text>
              <Text maxFontSizeMultiplier={FONT_CAP} numberOfLines={1} style={{ fontSize: 13, fontWeight: '400', color: colors.mutedForeground }}>{s}</Text>
            </View>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 12, fontWeight: '400', color: colors.mutedForeground }}>{m}</Text>
          </View>
        ))}
        {artwork ? (
          <Image alt="" source={artwork} resizeMode="cover" style={{ width: '100%', height: 48, borderRadius: radius.scale(10) }} />
        ) : null}
      </View>
      {children}
    </View>
  );
}

const ROWS: Record<string, Row[]> = {
  home: [
    ['Maya Chen', 'Shipped the onboarding redesign', '2m'],
    ['Leo Park', 'Booked the team offsite for June', '1h'],
  ],
  explore: [
    ['Design Systems Weekly', 'Motion tokens that scale', 'New'],
    ['Product Notes', 'How Linear plans a cycle', '4m read'],
  ],
  search: [
    ['Recent: invoices', 'Q2 invoices · 14 results', 'Today'],
    ['Recent: Maya', 'People · Design team', 'Mon'],
  ],
  projects: [
    ['Mobile app 2.0', '18 of 24 tasks done', '75%'],
    ['Brand refresh', 'Review on Thursday', '40%'],
  ],
  saved: [
    ['Kyoto travel guide', 'Saved from Atlas', 'Apr 2'],
    ['Sourdough basics', 'Saved from Recipes', 'Mar 28'],
  ],
  inbox: [
    ['Priya Nair', 'Can you review the pricing page?', '9:41'],
    ['GitHub', 'PR #482 was approved', '9:12'],
  ],
  analytics: [
    ['Weekly active users', '12,480 · up 8.2%', '7d'],
    ['Conversion', '3.4% · up 0.6 pts', '7d'],
  ],
  activity: [
    ['Leo Park', 'Commented on Launch plan', '5m'],
    ['Ana Ruiz', 'Moved Pricing to Done', '22m'],
  ],
  profile: [
    ['Karan Kumar', 'Product designer · Berlin', 'Edit'],
    ['Notifications', 'Mentions and replies only', 'On'],
  ],
  home2: [
    ['Late Night Drive', 'Playlist · 42 songs', '2h 31m'],
    ['Midnight City', 'M83 · Hurry Up, We\'re Dreaming', '4:03'],
  ],
  browse: [
    ['New this week', 'Fresh releases picked for you', '24'],
    ['Focus', 'Instrumental, low tempo', '60'],
  ],
  find: [
    ['Recent: Tycho', 'Artist · Ambient', 'Yesterday'],
    ['Recent: lo-fi beats', 'Playlist · 120 songs', 'Sun'],
  ],
  library: [
    ['Liked songs', '1,204 songs', 'Pinned'],
    ['Downloaded', '86 songs · 412 MB', 'Offline'],
  ],
};

const titleOf = (items: BottomNavItem[], key: string) => items.find((i) => i.key === key)?.label ?? '';

const folio = [
  { key: 'roll', label: 'Roll', photo: 'luna-dust', title: 'Luna', note: 'Motion study',
    path: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  { key: 'places', label: 'Places', photo: 'rose-dune', title: 'Rose dunes', note: 'Halftone landscape',
    path: 'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z' },
  { key: 'saved', label: 'Saved', photo: 'ink-iris', title: 'Iris', note: 'Ink study',
    path: 'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z' },
  { key: 'albums', label: 'Albums', photo: 'tide-print', title: 'High tide', note: 'Color study',
    path: 'M8 3h8M5 6h14M3 11a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' },
] as const;

const folioItems: BottomNavItem[] = folio.map(({ key, label, path }) => ({
  key, label,
  icon: ({ color, size, active }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={path} fillRule="evenodd" fill={active ? color : 'none'} stroke={color} strokeWidth={1.65}
        strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
}));

export function Folio({ screen, bottomInset }: DemoProps) {
  const [tab, setTab] = useState('roll');
  const [liked, setLiked] = useState<string[]>([]);
  const index = folio.findIndex(item => item.key === tab);
  const photo = folio[index];
  const favorite = liked.includes(tab);
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[{ backgroundColor: '#151515', overflow: 'hidden', justifyContent: 'flex-end', alignSelf: 'stretch' },
      screen ? { flex: 1 } : { height: 380, borderRadius: 24 }]}>
      <Image alt="" source={editorialPhoto(photo.photo)} resizeMode="cover" style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor="#06070a" stopOpacity={0.42} />
              <Stop offset="0.24" stopColor="#06070a" stopOpacity={0} />
              <Stop offset="0.45" stopColor="#06070a" stopOpacity={0} />
              <Stop offset="0.74" stopColor="#06070a" stopOpacity={0.65} />
              <Stop offset="1" stopColor="#06070a" stopOpacity={0.46} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      </View>
      <View style={{ position: 'absolute', left: 18, top: 10, right: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 12, fontWeight: '500', fontVariant: ['tabular-nums'], color: '#fff', letterSpacing: 0.5 }}>
          0{index + 1}  /  04
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
          accessibilityState={{ selected: favorite }} onPress={() => setLiked(prev => prev.includes(tab) ? prev.filter(k => k !== tab) : [...prev, tab])}
          style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
          <View style={{ padding: 9, backgroundColor: '#17171755', borderRadius: 20, borderWidth: 1, borderColor: '#ffffff40' }}>
            <Svg width={18} height={18} viewBox="0 0 24 24">
              <Path d="M12 21 3.8 13a5.7 5.7 0 0 1 8.2-8 5.7 5.7 0 0 1 8.2 8Z" fill={favorite ? '#fff' : 'none'} stroke="#fff" strokeLinejoin="round" strokeWidth={1.7} />
            </Svg>
          </View>
        </Pressable>
      </View>
      <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 20, paddingBottom: 16, gap: 4 }}>
        <Text maxFontSizeMultiplier={FONT_CAP} style={{ color: '#fff', fontSize: 30, lineHeight: 36, letterSpacing: -1.2, fontWeight: '500' }}>{photo.title}</Text>
        <Text style={{ color: '#eee', fontSize: 13, lineHeight: 17 }}>{photo.note}</Text>
      </View>
      <BottomNav variant="folio" items={folioItems} value={tab} onValueChange={setTab} bottomInset={bottomInset} />
    </View>
  );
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

export function MinimalClean({ screen, bottomInset }: DemoProps) {
  const items: BottomNavItem[] = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'explore', label: 'Explore', icon: 'explore' },
    { key: 'projects', label: 'Projects', icon: 'projects' },
    { key: 'saved', label: 'Saved', icon: 'saved' },
    { key: 'profile', label: 'Profile', icon: 'profile' },
  ];
  const [tab, setTab] = useState('home');
  const { colors, radius } = useKit();
  return (
    <View style={{ alignSelf: 'stretch', backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.xl, overflow: 'hidden', marginTop: screen ? 'auto' : 0 }}>
      <BottomNav bottomInset={bottomInset} variant="minimal" items={items} value={tab} onValueChange={setTab} />
    </View>
  );
}

export function Floating({ screen, bottomInset }: DemoProps) {
  const [tab, setTab] = useState('home');
  const [unread, setUnread] = useState(3);
  const [drafts, setDrafts] = useState(0);
  const items: BottomNavItem[] = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'search', label: 'Search', icon: 'search' },
    { key: 'create', label: 'New note', icon: 'create', action: true },
    { key: 'inbox', label: 'Inbox', icon: 'inbox', badge: unread || undefined },
    { key: 'profile', label: 'Profile', icon: 'profile' },
  ];
  const open = (k: string) => {
    setTab(k);
    if (k === 'inbox') setUnread(0);
  };
  return (
    <Screen screen={screen} title={drafts ? `${drafts} new ${drafts === 1 ? 'draft' : 'drafts'}` : titleOf(items, tab)} rows={ROWS[tab]}>
      <BottomNav bottomInset={bottomInset} variant="floating" items={items} value={tab} onValueChange={open} onAction={() => setDrafts((n) => n + 1)} />
    </Screen>
  );
}

export function PillHighlight({ screen, bottomInset }: DemoProps) {
  const items: BottomNavItem[] = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'projects', label: 'Projects', icon: 'projects' },
    { key: 'inbox', label: 'Inbox', icon: 'inbox', badge: true },
    { key: 'profile', label: 'Profile', icon: 'profile' },
  ];
  const [tab, setTab] = useState('home');
  return (
    <Screen screen={screen} title={titleOf(items, tab)} rows={ROWS[tab]}>
      <BottomNav bottomInset={bottomInset} variant="pill" items={items} value={tab} onValueChange={setTab} />
    </Screen>
  );
}

export function TabWithIndicator({ screen, bottomInset, artwork }: DemoProps & { artwork?: ImageSourcePropType }) {
  const items: BottomNavItem[] = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'analytics', label: 'Insights', icon: 'analytics' },
    { key: 'activity', label: 'Activity', icon: 'activity' },
    { key: 'inbox', label: 'Inbox', icon: 'inbox', badge: 5 },
    { key: 'profile', label: 'Profile', icon: 'profile' },
  ];
  const [tab, setTab] = useState('analytics');
  return (
    <Screen screen={screen} title={titleOf(items, tab)} rows={ROWS[tab]} artwork={tab === 'analytics' ? artwork : undefined}>
      <BottomNav bottomInset={bottomInset} variant="indicator" items={items} value={tab} onValueChange={setTab} />
    </Screen>
  );
}

export function MusicIconsOnly({ screen, bottomInset }: DemoProps) {
  const items: BottomNavItem[] = [
    { key: 'home2', label: 'Listen now', icon: 'music' },
    { key: 'browse', label: 'Browse', icon: 'browse' },
    { key: 'library', label: 'Library', icon: 'library' },
    { key: 'find', label: 'Search', icon: 'search' },
  ];
  const [tab, setTab] = useState('home2');
  return (
    <Screen screen={screen} title={titleOf(items, tab)} rows={ROWS[tab]}>
      <BottomNav bottomInset={bottomInset} variant="floating" showLabels={false} items={items} value={tab} onValueChange={setTab} />
    </Screen>
  );
}
