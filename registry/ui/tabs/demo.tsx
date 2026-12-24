import React from 'react';
import { Text, View } from 'react-native';

import { Tabs } from '@/components/ui/tabs';
import { alpha, useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

function Panel({ title, body }: { title: string; body: string }) {
  const { colors } = useKit();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontSize: 16, fontWeight: '400', color: colors.foreground }}>{title}</Text>
      <Text style={{ fontSize: 14, fontWeight: '400', lineHeight: 20, color: colors.mutedForeground }}>{body}</Text>
    </View>
  );
}

/** From the Expo Go viewer: `screen` = this IS the phone screen. */
type DemoProps = { screen?: boolean };

type Post = [who: string, text: string, meta: string];

function Feed({ posts }: { posts: Post[] }) {
  const { colors, radius, dark } = useKit();
  return (
    <View style={{ gap: 14 }}>
      {posts.map(([who, text, meta]) => (
        <View key={text} style={{ flexDirection: 'row', gap: 10 }}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: radius.capsule(34),
              backgroundColor: alpha(colors.accent, dark ? 0.22 : 0.12),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 13, fontWeight: '400', color: colors.accent }}>{who.slice(0, 1)}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 13, fontWeight: '400', color: colors.mutedForeground }}>
              <Text style={{ color: colors.foreground }}>{who}</Text> · {meta}
            </Text>
            <Text style={{ fontSize: 14.5, fontWeight: '400', lineHeight: 20, color: colors.foreground }}>{text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function Grid() {
  const { colors, radius, dark } = useKit();
  const tones = [0.1, 0.18, 0.26, 0.14, 0.22, 0.3];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {tones.map((a, i) => (
        <View
          key={i}
          style={{ width: '32%', aspectRatio: 1, borderRadius: radius.scale(10), backgroundColor: alpha(colors.accent, dark ? a + 0.08 : a) }}
        />
      ))}
    </View>
  );
}

/** On a phone the tabs sit at the top of the screen, where an app puts them. */
function Top({ screen, children }: DemoProps & { children: React.ReactNode }) {
  return <View style={screen ? { flex: 1, paddingTop: 12 } : undefined}>{children}</View>;
}

export function Profile({ screen }: DemoProps) {
  return (
    <Top screen={screen}>
    <Tabs
      items={[
        {
          value: 'posts',
          label: 'Posts',
          badge: 128,
          content: (
            <Feed
              posts={[
                ['Maya Chen', 'Shipped the new onboarding today. Three screens instead of seven, and it finally feels calm.', '2h'],
                ['Maya Chen', 'Hot take: every tab bar needs a haptic tick.', '1d'],
              ]}
            />
          ),
        },
        {
          value: 'replies',
          label: 'Replies',
          content: <Feed posts={[['Maya Chen', 'Agreed, the spring on that indicator is perfect. Ship it.', '5h']]} />,
        },
        { value: 'media', label: 'Media', badge: 24, content: <Grid /> },
        {
          value: 'likes',
          label: 'Likes',
          content: (
            <Feed
              posts={[
                ['Leo Park', 'Offsite is booked: June 12–14 in Lisbon. Bring sunscreen.', '3h'],
                ['Ana Ruiz', 'Pricing page v3 is live. Conversion up 0.6 points so far.', '1d'],
              ]}
            />
          ),
        },
      ]}
    />
    </Top>
  );
}

export function Scrollable({ screen }: DemoProps) {
  const categories = ['For you', 'Trending', 'Design', 'Engineering', 'Product', 'Marketing', 'Finance', 'Remote'];
  return (
    <Top screen={screen}>
    <Tabs
      items={categories.map((c, i) => ({
        value: c,
        label: c,
        badge: i === 1 ? 'New' : undefined,
        content: <Panel title={c} body={`Hand-picked ${c.toLowerCase()} stories from people you follow, updated every hour.`} />,
      }))}
    />
    </Top>
  );
}

/** The tabs are the page title: the open one is solid, the rest wait in grey. */
export function Titles({ screen }: DemoProps) {
  return (
    <Top screen={screen}>
    <Tabs
      variant="title"
      items={[
        { value: 'following', label: 'Following', content: <Feed posts={[['Maya Chen', 'Shipped the new onboarding today. Three screens instead of seven.', '2h'], ['Leo Park', 'Offsite is booked: June 12 to 14 in Lisbon.', '3h']]} /> },
        { value: 'explore', label: 'Explore', content: <Grid /> },
        { value: 'saved', label: 'Saved', content: <Panel title="Nothing saved yet" body="Tap the bookmark on a post to keep it here." /> },
      ]}
    />
    </Top>
  );
}
