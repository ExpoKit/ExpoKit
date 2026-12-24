import React, { useState } from 'react';
import Svg, { Path } from 'react-native-svg';

import { SegmentedControl } from '@/components/ui/segmented-control';
import { useKit } from '@/lib/kit';

/** 20pt line icons, drawn in the segment's own text colour. */
const PATHS = {
  list: 'M4 6.5h16M4 12h16M4 17.5h16',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z',
  saved: 'M7 4h10a1.5 1.5 0 0 1 1.5 1.5V20L12 15.5 5.5 20V5.5A1.5 1.5 0 0 1 7 4z',
  map: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
};

export function Pill() {
  return <SegmentedControl options={['Day', 'Week', 'Month', 'Year']} defaultValue="Week" />;
}

export function Underline() {
  const [tab, setTab] = useState('overview');
  return (
    <SegmentedControl
      variant="underline"
      fullWidth={false}
      value={tab}
      onValueChange={setTab}
      options={[
        { value: 'overview', label: 'Overview' },
        { value: 'activity', label: 'Activity' },
        { value: 'reviews', label: 'Reviews (128)' },
      ]}
    />
  );
}

const glyph = (name: keyof typeof PATHS) => ({ color }: { color: string }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path d={PATHS[name]} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Icons only; the chosen one opens to show its name. */
export function Expand() {
  const { colors } = useKit();
  return (
    <SegmentedControl
      variant="expand"
      size="lg"
      accent={colors.accent}
      defaultValue="grid"
      style={{ alignSelf: 'center' }}
      options={[
        { value: 'list', label: 'List', icon: glyph('list') },
        { value: 'grid', label: 'Gallery', icon: glyph('grid') },
        { value: 'map', label: 'On the map', icon: glyph('map') },
        { value: 'saved', label: 'Saved', icon: glyph('saved') },
      ]}
    />
  );
}

export function Billing() {
  return (
    <SegmentedControl
      defaultValue="yearly"
      options={[
        { value: 'monthly', label: 'Monthly', description: '₹499 a month' },
        { value: 'yearly', label: 'Yearly', description: '₹399 a month' },
      ]}
    />
  );
}
