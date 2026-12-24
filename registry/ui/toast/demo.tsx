import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { Button } from '@/components/ui/button';
import { toast, Toaster } from '@/components/ui/toast';
import { useKit } from '@/lib/kit';

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** Demo frame that follows the kit theme, so the docs radius / accent picker reshapes it too. In screen mode it is the screen. */
function Frame({ screen, style, ...rest }: ViewProps & { screen?: boolean }) {
  const { colors, radius } = useKit();
  return (
    <View
      style={[
        { padding: 16 },
        screen
          ? { flex: 1, backgroundColor: colors.background }
          : {
              height: 300,
              overflow: 'hidden',
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: StyleSheet.hairlineWidth,
              borderRadius: radius.xl,
            },
        style,
        screen && { justifyContent: 'center', alignItems: 'center' },
      ]}
      {...rest}
    />
  );
}
const row = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Send two or three: they stack, and a tap fans them out. Uploading turns its spinner into the tick. */
export function Default({ screen }: DemoProps) {
  const to = { toaster: 'demo-default' };
  return (
    <Frame screen={screen}>
      <View style={row}>
        <Button
          size="sm"
          variant="accent"
          onPress={() =>
            toast.promise(
              wait(1800),
              { loading: 'Uploading report.pdf…', success: 'Report uploaded', error: 'Upload failed' },
              { ...to, description: 'Q3 board pack · 4.2 MB' },
            )
          }
        >
          Upload
        </Button>
        <Button size="sm" variant="outline" onPress={() => toast.success('Changes saved', { ...to, description: 'Synced to all your devices.' })}>
          Success
        </Button>
        <Button size="sm" variant="outline" onPress={() => toast.error('Could not reach server', to)}>
          Error
        </Button>
        <Button size="sm" variant="outline" onPress={() => toast('Event created', { ...to, description: 'Friday, June 14 at 9:00 AM' })}>
          Plain
        </Button>
      </View>
      <Toaster id="demo-default" />
    </Frame>
  );
}

/** The seconds left to undo tick down inside the button. Touch the toast and they stop. */
export function Undo({ screen }: DemoProps) {
  const to = { toaster: 'demo-undo' };
  return (
    <Frame screen={screen}>
      <View style={row}>
      <Button
        variant="outline"
        size="sm"
        style={{ alignSelf: 'flex-start' }}
        onPress={() =>
          toast('Chat deleted', {
            ...to,
            id: 'undo',
            description: 'Maya Chen · 12 messages',
            action: { label: 'Undo', countdown: true, onPress: () => toast.success('Chat restored', to) },
          })
        }
      >
        Delete chat
      </Button>
      </View>
      <Toaster id="demo-undo" duration={5000} />
    </Frame>
  );
}

/** The card itself is the progress bar, then it turns into the result. */
export function Progress({ screen }: DemoProps) {
  const to = { toaster: 'demo-progress', id: 'video' };
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const send = () => {
    clearInterval(timer.current);
    let done = 0;
    const step = () => {
      const file = { ...to, description: `${Math.round(done * 48)} of 48 MB`, progress: done };
      if (done < 1) toast.loading('Sending video', file);
      else {
        clearInterval(timer.current);
        toast.success('Video sent', { ...file, description: 'Delivered to Maya' });
      }
      done = Math.min(1, done + 0.09);
    };
    step();
    timer.current = setInterval(step, 260);
  };
  return (
    <Frame screen={screen}>
      <View style={row}>
      <Button variant="accent" size="sm" style={{ alignSelf: 'flex-start' }} onPress={send}>
        Send video
      </Button>
      </View>
      <Toaster id="demo-progress" />
    </Frame>
  );
}

export function RichColors({ screen }: DemoProps) {
  const { colors } = useKit();
  const to = { toaster: 'demo-rich' };
  return (
    <Frame screen={screen}>
      <View style={row}>
        <Button
          size="sm"
          variant="soft"
          color={colors.success}
          onPress={() => toast.success('Payment received', { ...to, description: '₹18,500 from Acme Inc.' })}
        >
          Success
        </Button>
        <Button
          size="sm"
          variant="soft"
          color={colors.danger}
          onPress={() => toast.error('Card declined', { ...to, description: 'Try another payment method.' })}
        >
          Error
        </Button>
        <Button size="sm" variant="soft" color={colors.warning} onPress={() => toast.warning('You are offline', { ...to, description: 'Changes will sync when you reconnect.' })}>
          Warning
        </Button>
        <Button size="sm" variant="soft" onPress={() => toast.info('New version available', { ...to, description: 'Restart to update to 4.2.' })}>
          Info
        </Button>
      </View>
      <Toaster id="demo-rich" variant="rich" />
    </Frame>
  );
}

export function Minimal({ screen }: DemoProps) {
  const to = { toaster: 'demo-minimal' };
  return (
    <Frame screen={screen} style={{ justifyContent: 'flex-end' }}>
      <View style={row}>
        <Button size="sm" variant="secondary" onPress={() => toast('Copied to clipboard', to)}>
          Copy link
        </Button>
        <Button size="sm" variant="secondary" onPress={() => toast.success('Added to favourites', to)}>
          Favourite
        </Button>
        <Button size="sm" variant="secondary" onPress={() => toast.loading('Syncing…', { ...to, id: 'sync', duration: 1500 })}>
          Sync
        </Button>
      </View>
      <Toaster id="demo-minimal" variant="minimal" position="top" />
    </Frame>
  );
}
