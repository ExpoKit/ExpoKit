import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useKit } from '@/lib/kit';

/** Control text stops at iOS's largest standard size. */
const FONT_CAP = 1.35;

export function List() {
  const { radius } = useKit();
  return (
    <Skeleton.Group style={{ gap: 8 }}>
      <Skeleton height={40} radius={radius.capsule(40)} />
      <Skeleton.List rows={5} dividers />
    </Skeleton.Group>
  );
}

export function ProductGrid() {
  return (
    <Skeleton.Group style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ flexBasis: '45%', flexGrow: 1, gap: 8 }}>
          <Skeleton.Media aspectRatio={1} radius="lg" />
          <Skeleton width={i % 2 ? '70%' : '86%'} height={12} radius="capsule" />
          <Skeleton width={56} height={14} radius="capsule" />
        </View>
      ))}
    </Skeleton.Group>
  );
}

export function Wave() {
  return (
    <Skeleton.Group style={{ gap: 16 }}>
      <Skeleton.Media variant="wave" radius="lg" />
      <Skeleton.Text variant="wave" lines={3} />
      <Skeleton.List variant="wave" rows={2} />
    </Skeleton.Group>
  );
}
