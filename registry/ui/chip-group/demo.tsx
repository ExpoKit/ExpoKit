import React, { useState } from 'react';
import { Text } from 'react-native';

import { ChipGroup } from '@/components/ui/chip-group';

/** Controls stop at iOS's largest standard text size; content text stays uncapped. */
const FONT_CAP = 1.35;

export function Solid() {
  return (
    <ChipGroup
      multiple
      defaultValue={['Vegan', 'Gluten-free']}
      options={['Vegan', 'Vegetarian', 'Gluten-free', 'Dairy-free', 'Nut-free', 'Halal']}
    />
  );
}

export function Scrollable() {
  const [picked, setPicked] = useState<string[]>(['all']);
  return (
    <ChipGroup
      scrollable
      deselectable={false}
      value={picked}
      onValueChange={setPicked}
      options={[
        { value: 'all', label: 'All' },
        { value: 'coffee', label: 'Coffee', icon: <Text maxFontSizeMultiplier={FONT_CAP}>☕️</Text> },
        { value: 'bakery', label: 'Bakery', icon: <Text maxFontSizeMultiplier={FONT_CAP}>🥐</Text> },
        { value: 'brunch', label: 'Brunch', icon: <Text maxFontSizeMultiplier={FONT_CAP}>🍳</Text> },
        { value: 'pizza', label: 'Pizza', icon: <Text maxFontSizeMultiplier={FONT_CAP}>🍕</Text> },
        { value: 'sushi', label: 'Sushi', icon: <Text maxFontSizeMultiplier={FONT_CAP}>🍣</Text> },
      ]}
    />
  );
}

/** Picked filters move to the front of the row. */
export function SelectedFirst() {
  return (
    <ChipGroup
      multiple
      selectedFirst
      defaultValue={['wifi']}
      accessibilityLabel="Amenities"
      options={[
        { value: 'wifi', label: 'Wi-Fi', count: 214 },
        { value: 'kitchen', label: 'Kitchen', count: 180 },
        { value: 'pool', label: 'Pool', count: 36 },
        { value: 'parking', label: 'Free parking', count: 97 },
        { value: 'pets', label: 'Pets allowed', count: 52 },
        { value: 'gym', label: 'Gym', count: 18 },
        { value: 'desk', label: 'Desk', count: 121 },
        { value: 'tub', label: 'Hot tub', count: 9 },
      ]}
    />
  );
}
