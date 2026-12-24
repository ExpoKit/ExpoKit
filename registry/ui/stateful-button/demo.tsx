import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { ChipGroup } from '@/components/ui/chip-group';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { StatefulButton, type StatefulButtonState, type StatefulButtonVariant } from '@/components/ui/stateful-button';
import { useKit } from '@/lib/kit';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Return a promise and it drives itself. */
export function SaveChanges() {
  return (
    <StatefulButton size="lg" style={{ alignSelf: 'center' }} loadingText="Saving…" successText="Saved" onPress={() => sleep(1200)}>
      Save changes
    </StatefulButton>
  );
}

/** A rejected promise shows the error, then the button is ready to try again. */
export function PaymentRetry() {
  const { colors, font } = useKit();
  const attempts = useRef(0);
  const [note, setNote] = useState('Visa ending 4242');
  const text = { fontFamily: font.family, color: colors.foreground };
  return (
    <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 20 }}>
      <View style={{ gap: 4 }}>
        <Text style={[text, { fontSize: 15, color: colors.mutedForeground }]}>Total</Text>
        <Text style={[text, { fontSize: 34, letterSpacing: -1, fontVariant: ['tabular-nums'] }]}>$90.00</Text>
        <Text accessibilityLiveRegion="polite" style={[text, { fontSize: 15, color: colors.mutedForeground }]}>{note}</Text>
      </View>
      <StatefulButton
        block
        size="lg"
        loadingText="Paying"
        successText="Paid"
        errorText="Card declined"
        onPress={async () => {
          attempts.current += 1;
          await sleep(1300);
          if (attempts.current % 2 === 1) {
            setNote('Declined by your bank. Try again.');
            throw new Error('declined');
          }
          setNote('Receipt sent to your email');
        }}
      >
        Pay $90.00
      </StatefulButton>
    </View>
  );
}

export function FollowToggle() {
  const { colors, font } = useKit();
  const [following, setFollowing] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, width: '100%', maxWidth: 440, alignSelf: 'center' }}>
      <View style={{ flexShrink: 1 }}>
        <Text style={{ fontFamily: font.family, fontSize: 16, color: colors.foreground }}>Expo</Text>
        <Text style={{ fontFamily: font.family, fontSize: 14, color: colors.mutedForeground }}>@expo · 214K followers</Text>
      </View>
      <StatefulButton
        pill
        size="sm"
        variant="secondary"
        successText={following ? 'Following' : 'Unfollowed'}
        resetAfter={900}
        onPress={async () => {
          await sleep(700);
          setFollowing((f) => !f);
        }}
      >
        {following ? 'Following' : 'Follow'}
      </StatefulButton>
    </View>
  );
}

const VARIANTS: { value: StatefulButtonVariant; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
];
const STATES: { value: StatefulButtonState; label: string }[] = [
  { value: 'idle', label: 'Idle' },
  { value: 'loading', label: 'Loading' },
  { value: 'success', label: 'Success' },
  { value: 'error', label: 'Error' },
];

/** Drive it yourself with `state`, in any look. */
export function Playground() {
  const [variant, setVariant] = useState<StatefulButtonVariant>('primary');
  const [state, setState] = useState<StatefulButtonState>('idle');
  return (
    <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 20 }}>
      <View style={{ height: 150, alignItems: 'center', justifyContent: 'center' }}>
        <StatefulButton
          size="lg"
          variant={variant}
          state={state}
          loadingText="Uploading"
          successText="Uploaded"
          errorText="Upload failed"
          style={{ alignSelf: 'center' }}
          onPress={() => setState('loading')}
        >
          Upload
        </StatefulButton>
      </View>
      <SegmentedControl fullWidth options={STATES} value={state} onValueChange={(next) => setState(next as StatefulButtonState)} />
      <ChipGroup size="sm" options={VARIANTS} value={[variant]} onValueChange={([next]) => next && setVariant(next as StatefulButtonVariant)} />
    </View>
  );
}
