import React, { useState } from 'react';
import { View } from 'react-native';

import { Checkbox } from '@/components/ui/checkbox';

export function Default() {
  return (
    <View style={{ gap: 18 }}>
      <Checkbox label="Accept terms and conditions" defaultChecked />
      <Checkbox label="Marketing emails" description="Product news and offers, about once a month." />
    </View>
  );
}

export function TodoList() {
  return (
    <View style={{ gap: 16 }}>
      <Checkbox shape="circle" strike confetti label="Design the onboarding flow" defaultChecked />
      <Checkbox shape="circle" strike confetti label="Ship floating inputs" />
      <Checkbox shape="circle" strike confetti label="Write the docs" />
    </View>
  );
}

const FILES = [
  ['Lease agreement', 'PDF · 2.4 MB'],
  ['Passport scan', 'JPG · 1.1 MB'],
  ['Bank statement', 'PDF · 860 KB'],
];

export function SelectAll() {
  const [picked, setPicked] = useState([FILES[0]![0]!]);
  const all = picked.length === FILES.length;
  return (
    <View style={{ gap: 18 }}>
      <Checkbox
        label={picked.length ? `${picked.length} selected` : 'Select all'}
        checked={all}
        indeterminate={picked.length > 0}
        onChange={(on) => setPicked(on ? FILES.map(([name]) => name!) : [])}
      />
      <View style={{ gap: 18, paddingLeft: 36 }}>
        {FILES.map(([name, size]) => (
          <Checkbox
            key={name}
            label={name!}
            description={size!}
            checked={picked.includes(name!)}
            onChange={(on) => setPicked((now) => (on ? [...now, name!] : now.filter((n) => n !== name)))}
          />
        ))}
      </View>
    </View>
  );
}
