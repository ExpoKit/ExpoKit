import React, { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ListItem, ListSection } from '@/components/ui/list-item';
import { ThemeToggle, ThemeTransition, useThemeTransition } from '@/components/ui/theme-transition';
import { KitProvider, alpha, useKit } from '@/lib/kit';
import { PreviewStatusBar, STATUS_H } from '../../_photos/status-bar';

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame. */
type DemoProps = { screen?: boolean };

function Appearance({ top }: { top: number }) {
  const { colors, text } = useKit();
  const { dark, toggle } = useThemeTransition();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: top + 8 }]}>
        <Text style={[text.xl, styles.fill, { color: colors.foreground, fontWeight: '700' }]}>Appearance</Text>
        <ThemeToggle />
      </View>
      <ListSection header="Theme">
        <ListItem title="Light" checked={!dark} onPress={() => dark && toggle()} />
        <ListItem title="Dark" checked={dark} onPress={() => !dark && toggle()} />
      </ListSection>
    </View>
  );
}

/** The new theme opens from the button in a clean circle. */
export function Circle(props: DemoProps) {
  const { dark } = useKit();
  // Starts over in the docs' scheme when that changes.
  return <Screen key={String(dark)} {...props} />;
}

function Screen({ screen }: DemoProps) {
  const { dark: initial, colors, radius } = useKit();
  const insets = useSafeAreaInsets();
  const [dark, setDark] = useState(initial);
  // Set by hand: the viewer mounts the next demo too, and its <StatusBar> would win over this one's.
  useEffect(() => {
    StatusBar.setBarStyle(dark ? 'light-content' : 'dark-content', true);
    return () => StatusBar.setBarStyle(initial ? 'light-content' : 'dark-content', true);
  }, [dark, initial]);
  return (
    <View
      style={[
        styles.frame,
        screen ? styles.fill : { height: 680, borderRadius: radius.scale(32), borderWidth: 1, borderColor: alpha(colors.foreground, 0.1) },
      ]}
    >
      <ThemeTransition dark={dark} onChange={setDark}>
        <KitProvider scheme={dark ? 'dark' : 'light'} radius={radius.md}>
          <Appearance top={screen ? insets.top : STATUS_H - 4} />
          {screen ? null : <PreviewStatusBar color={dark ? '#ffffff' : '#000000'} />}
        </KitProvider>
      </ThemeTransition>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: 'stretch', overflow: 'hidden' },
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 },
});
