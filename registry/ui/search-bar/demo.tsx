import React, { useEffect, useState } from 'react';
import { Text, View, type ViewProps } from 'react-native';

import { SearchBar, type SearchSuggestion } from '@/components/ui/search-bar';
import { alpha, useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** Plain padding round a demo; in the Expo Go viewer it is the whole screen. */
function Card({ screen, style, ...rest }: ViewProps & { screen?: boolean }) {
  const { colors } = useKit();
  return (
    <View
      style={[{ padding: 16, gap: 12 }, screen && { flex: 1, backgroundColor: colors.background }, style]}
      {...rest}
    />
  );
}

const SUGGESTIONS: SearchSuggestion[] = [
  { key: 'r1', label: 'Noise cancelling headphones', icon: 'recent' },
  { key: 'r2', label: 'Running shoes', icon: 'recent' },
  { key: 't1', label: 'Mechanical keyboard', icon: 'trending', hint: 'Trending' },
  { key: 't2', label: 'Standing desk', icon: 'trending', hint: '2.1k searches' },
  { key: 's1', label: 'Wireless charger', hint: 'Electronics' },
  { key: 's2', label: 'Coffee grinder', hint: 'Kitchen' },
];

export function WithSuggestions({ screen }: DemoProps) {
  const { colors } = useKit();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  return (
    // Reserve room for the open list, so the bar stays put when suggestions drop down below it.
    <View style={[{ gap: 10 }, screen ? { flex: 1 } : { minHeight: 400 }]}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholders={['Search headphones', 'Search running shoes', 'Search standing desks', 'Search coffee grinders']}
        suggestions={SUGGESTIONS}
        maxSuggestions={5}
        onSelectSuggestion={(item) => setPicked(item.label)}
      />
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{picked ? `Showing results for “${picked}”` : 'Tap the field to see recent and trending searches'}</Text>
    </View>
  );
}

const CONTACTS = [
  { name: 'Aarav Mehta', role: 'Design lead' },
  { name: 'Priya Nair', role: 'Product manager' },
  { name: 'Rohan Kapoor', role: 'iOS engineer' },
  { name: 'Sara Ali', role: 'Marketing' },
  { name: 'Vikram Rao', role: 'Backend engineer' },
];

export function LiveResults({ screen }: DemoProps) {
  const { colors } = useKit();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!query) return setLoading(false);
    setLoading(true);
    const id = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(id);
  }, [query]);
  const q = query.trim().toLowerCase();
  const results = CONTACTS.filter((c) => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q));
  return (
    <Card screen={screen}>
      <SearchBar variant="filled" value={query} onChangeText={setQuery} loading={loading} placeholder="Search people" />
      {loading ? (
        <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Searching your team…</Text>
      ) : results.length ? (
        results.slice(0, 4).map((c) => (
          <View key={c.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: alpha(colors.accent, 0.16), alignItems: 'center', justifyContent: 'center' }}>
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 13, fontWeight: '400', color: colors.accent }}>{c.name.split(' ').map((p) => p[0]).join('')}</Text>
            </View>
            <View style={{ flexShrink: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '400', color: colors.foreground }}>{c.name}</Text>
              <Text style={{ fontSize: 12.5, color: colors.mutedForeground }}>{c.role}</Text>
            </View>
          </View>
        ))
      ) : (
        <Text style={{ fontSize: 13, color: colors.mutedForeground }}>No one matches “{query}”</Text>
      )}
    </Card>
  );
}

export function Minimal({ screen }: DemoProps) {
  const { colors } = useKit();
  return (
    <Card screen={screen} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Text style={{ flexShrink: 1, fontSize: 22, fontWeight: '400', letterSpacing: -0.4, color: colors.foreground }}>Inbox</Text>
      <SearchBar variant="minimal" align="right" placeholder="Search mail" style={{ flex: 1 }} />
    </Card>
  );
}

const PLACES = [
  { name: 'Riverside tennis courts', kind: 'tennis', far: '0.8 km' },
  { name: 'Hillcrest loop', kind: 'cycling', far: '1.2 km' },
  { name: 'Lido open-air pool', kind: 'swim', far: '1.9 km' },
  { name: 'Baseline club', kind: 'tennis', far: '2.4 km' },
  { name: 'Canal path', kind: 'cycling', far: '3.1 km' },
];

export function Scopes({ screen }: DemoProps) {
  const { colors } = useKit();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const q = query.trim().toLowerCase();
  const found = PLACES.filter((p) => p.name.toLowerCase().includes(q));
  const count = (k: string) => found.filter((p) => k === 'all' || p.kind === k).length;
  return (
    <Card screen={screen} style={{ minHeight: 330 }}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Places to play"
        scope={kind}
        onScopeChange={setKind}
        scopes={[
          { key: 'all', label: 'All', count: count('all') },
          { key: 'tennis', label: 'Tennis', count: count('tennis') },
          { key: 'cycling', label: 'Cycling', count: count('cycling') },
          { key: 'swim', label: 'Swimming', count: count('swim') },
        ]}
      />
      {found
        .filter((p) => kind === 'all' || p.kind === kind)
        .map((p) => (
          <View key={p.name} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 6 }}>
            <Text style={{ flexShrink: 1, fontSize: 15, color: colors.foreground }}>{p.name}</Text>
            <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{p.far}</Text>
          </View>
        ))}
    </Card>
  );
}
