import React, { useRef, useState, type ComponentRef } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useKit } from '@/lib/kit';

function useMuted() {
  const { colors } = useKit();
  return { fontSize: 13, color: colors.mutedForeground, textAlign: 'center' as const };
}

export function Basic() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="accent" onPress={() => setOpen(true)}>
        Enable notifications
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        tone="info"
        title="Turn on notifications?"
        description="Get a heads-up when someone mentions you, replies to your post or shares a file."
        cancelLabel="Not now"
        confirmLabel="Allow"
      />
    </View>
  );
}

/** Delete only counts when you hold it until it fills. */
export function Destructive() {
  const muted = useMuted();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <Button variant="destructive" onPress={() => setOpen(true)}>
        Delete project
      </Button>
      {status ? <Text style={muted}>{status}</Text> : null}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        variant="destructive"
        title="Delete “Mobile redesign”?"
        description="This permanently removes the project, its 48 files and all comments. This can't be undone."
        holdToConfirm
        confirmLabel="Hold to delete"
        actionsLayout="stack"
        onConfirm={() =>
          new Promise<void>((resolve) =>
            setTimeout(() => {
              setStatus('“Mobile redesign” was deleted');
              resolve();
            }, 1200),
          )
        }
      />
    </View>
  );
}

export function WithForm() {
  const muted = useMuted();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Q3 roadmap');
  const [error, setError] = useState('');
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Rename board
      </Button>
      <Text style={muted}>Board: {name}</Text>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setError('');
        }}
        title="Rename board"
        description="Everyone with access will see the new name."
        prompt={{ defaultValue: name, placeholder: 'Board name', maxLength: 40, onChangeText: () => setError('') }}
        error={error}
        confirmLabel="Save"
        onConfirm={(value) => {
          const next = value.trim();
          if (!next) {
            setError('Give the board a name.');
            return false;
          }
          setName(next);
        }}
      />
    </View>
  );
}

export function ThreeActions() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Close document
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        appearance="ios"
        title="Save changes to “Pitch deck”?"
        description="Your edits will be lost if you don't save them."
        actions={[
          { label: 'Save', role: 'primary' },
          { label: "Don't save", role: 'destructive' },
          { label: 'Cancel', role: 'cancel' },
        ]}
      />
    </View>
  );
}

/** The same card asks, waits, and then turns into the answer. */
export function Success() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="accent" onPress={() => setOpen(true)}>
        Send ₹1,850
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Send ₹1,850 to Lena?"
        description="For “Dinner at Tasca”, from your savings account."
        confirmLabel="Send"
        onConfirm={() => new Promise<void>((resolve) => setTimeout(resolve, 1300))}
        success={{ title: 'Sent to Lena' }}
      />
    </View>
  );
}

/** It grows out of the button you tapped, and goes back into it. */
export function FromButton() {
  const { colors } = useKit();
  const muted = useMuted();
  const [open, setOpen] = useState(false);
  const button = useRef<ComponentRef<typeof View>>(null);
  return (
    <View style={{ alignSelf: 'stretch', height: 420, padding: 8, justifyContent: 'space-between' }}>
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 20, letterSpacing: -0.4, color: colors.foreground }}>Morning yoga</Text>
        <Text style={[muted, { textAlign: 'left' }]}>Tomorrow, 7:00 · 3 places left</Text>
      </View>
      <View ref={button} collapsable={false} style={{ alignSelf: 'flex-end' }}>
        <Button variant="accent" onPress={() => setOpen(true)}>
          Book
        </Button>
      </View>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        from={button}
        title="Book Morning yoga?"
        description="Tomorrow at 7:00 with Asha. You can cancel for free until tonight."
        cancelLabel="Not now"
        confirmLabel="Book it"
      />
    </View>
  );
}
