import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { photoUri } from "../../_photos";
import { Avatar, AvatarGroup, PortraitFrame, type PortraitShape } from '@/components/ui/avatar';
import { alpha, useKit } from '@/lib/kit';

/** Demo control text (buttons, chips, labels on fixed shapes) stops at iOS's largest standard text size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

export function PortraitBorders() {
  const { colors } = useKit();
  const [shape, setShape] = useState<PortraitShape>('pebble');
  const [alternate, setAlternate] = useState(false);
  const src = photoUri(alternate ? 1027 : 64, 480, 480);
  return (
    <View style={{ alignItems: 'center', paddingVertical: 16, gap: 16 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Switch portrait" onPress={() => setAlternate(v => !v)}
        style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }], borderRadius: 110 })}>
        <PortraitFrame src={src} name="Profile photo" size={156} shape={shape} />
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 }}>
        {(['pebble', 'bloom', 'stamp', 'squircle', 'halo'] as const).map(option => (
          <Pressable key={option} accessibilityRole="button" accessibilityLabel={option} accessibilityState={{ selected: option === shape }}
            onPress={() => setShape(option)} style={{ padding: 4, borderRadius: 14, backgroundColor: option === shape ? colors.muted : 'transparent', borderWidth: 1, borderColor: option === shape ? colors.border : 'transparent' }}>
            <PortraitFrame src={src} name={option} shape={option} size={44} />
          </Pressable>
        ))}
      </View>
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Tap the photo to switch portraits</Text>
    </View>
  );
}

export function ProfileHeader({ screen }: DemoProps) {
  const { colors, radius, dark } = useKit();
  return (
    <View
      style={[
        { alignItems: 'center', gap: 12, paddingVertical: 20, paddingHorizontal: 16 },
        screen
          ? { flex: 1, justifyContent: 'center', backgroundColor: colors.background }
          : { borderRadius: radius.xl, backgroundColor: colors.card, borderWidth: 1, borderColor: alpha(colors.foreground, dark ? 0.1 : 0.06) },
      ]}
    >
      <Avatar
        size={88}
        src="https://i.pravatar.cc/240?img=47"
        name="Ava Rossi"
        ring="story"
        verified
        surface={screen ? colors.background : colors.card}
        elevated
      />
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Text style={{ fontSize: 19, fontWeight: '400', letterSpacing: -0.3, color: colors.foreground }}>Ava Rossi</Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground }}>Product designer · Milan</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 24, marginTop: 4 }}>
        {[
          ['248', 'Posts'],
          ['12.4k', 'Followers'],
          ['311', 'Following'],
        ].map(([n, l]) => (
          <View key={l} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 16, color: colors.foreground, fontVariant: ['tabular-nums'] }}>{n}</Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{l}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function ChatList() {
  const { colors } = useKit();
  const chats = [
    { name: 'Noah Kim', src: 'https://i.pravatar.cc/150?img=59', status: 'online', msg: 'Pushed the fix — can you re-test?', time: '9:41', unread: 2 },
    { name: 'Priya Patel', status: 'away', msg: 'Sounds good, see you at 3.', time: '9:12', unread: 0 },
    { name: 'Diego Alvarez', src: 'https://i.pravatar.cc/150?img=12', status: 'busy', msg: 'In a call until noon', time: 'Mon', unread: 0 },
    { name: 'Hannah Lee', status: 'offline', msg: 'Thanks for the notes!', time: 'Sun', unread: 0 },
  ] as const;
  return (
    <View>
      {chats.map((c, i) => (
        <View
          key={c.name}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingVertical: 10,
            borderTopWidth: i ? 1 : 0,
            borderTopColor: alpha(colors.foreground, 0.06),
          }}
        >
          <Avatar size={48} name={c.name} src={'src' in c ? c.src : undefined} status={c.status} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ flexShrink: 1, fontSize: 15, color: colors.foreground }}>{c.name}</Text>
              <Text style={{ fontSize: 12, color: c.unread ? colors.accent : colors.mutedForeground }}>{c.time}</Text>
            </View>
            <Text numberOfLines={1} style={{ fontSize: 14, color: colors.mutedForeground, marginTop: 2 }}>
              {c.msg}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function Stories() {
  const { colors } = useKit();
  const [seen, setSeen] = useState<string[]>(['Theo']);
  const people = [
    { name: 'Kai Müller', short: 'Kai', img: 11 },
    { name: 'Mila Novak', short: 'Mila', img: 25 },
    { name: 'Theo Grant', short: 'Theo', img: 33 },
    { name: 'Nora Ali', short: 'Nora', img: 41 },
    { name: 'Sam Ortiz', short: 'Sam', img: 0 },
    { name: 'Lucía Romero', short: 'Lucía', img: 44 },
  ];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingRight: 8 }}>
      {people.map((p, i) => (
        <View key={p.short} style={{ alignItems: 'center', gap: 6 }}>
          <Avatar
            size="lg"
            src={p.img ? `https://i.pravatar.cc/150?img=${p.img}` : undefined}
            name={p.name}
            ring="story"
            seen={seen.includes(p.short)}
            ringSpin={i === 1 && !seen.includes(p.short)}
            onPress={() => setSeen((s) => (s.includes(p.short) ? s.filter((n) => n !== p.short) : [...s, p.short]))}
          />
          <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 12, color: seen.includes(p.short) ? colors.mutedForeground : colors.foreground }}>{p.short}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

/** Tap the faces: they fan out side by side, and stack up again on the next tap. */
export function Group() {
  const { colors, radius } = useKit();
  return (
    <View style={{ padding: 18, gap: 16, borderRadius: radius.xl, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 17, letterSpacing: -0.2, color: colors.foreground }}>Mobile launch</Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground }}>9 people, tap to see them</Text>
      </View>
      <AvatarGroup max={4} total={9} surface={colors.card} size={44} expandable>
        {[8, 16, 26, 36].map((n, i) => (
          <Avatar key={n} src={`https://i.pravatar.cc/150?img=${n}`} name={['Maya Chen', 'Leo Park', 'Ava Rossi', 'Noah Kim'][i]} />
        ))}
      </AvatarGroup>
    </View>
  );
}
