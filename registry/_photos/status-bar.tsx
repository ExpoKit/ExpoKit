import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

/** Height a preview keeps clear at the top for the bar below. */
export const STATUS_H = 48;

/**
 * The iPhone's status bar, for previews that draw a phone screen on their own. Leave it out when the demo gets
 * `screen`: the phone (or the site's phone mockup) already has one. Copied examples get an empty version.
 */
export function PreviewStatusBar({ color, icons = color }: { color: string; icons?: string }) {
  return (
    <View
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', zIndex: 10, top: 0, left: 0, right: 0, height: STATUS_H, paddingLeft: 32, paddingRight: 26, paddingTop: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
    >
      <Text allowFontScaling={false} style={{ color, fontSize: 16, fontWeight: '600', letterSpacing: -0.3, fontVariant: ['tabular-nums'] }}>9:41</Text>
      <Svg width={70} height={13} viewBox="0 0 70 13">
        <Path d="M0 8.500h3V12H0zM5 6h3v6H5zM10 3.500h3V12h-3zM15 1h3v11h-3z" fill={icons} />
        <Path d="M31 3.200c2.300 0 4.400.900 6 2.400l1.100-1.100A10 10 0 0 0 31 1.600a10 10 0 0 0-7.100 2.900L25 5.600a8.400 8.400 0 0 1 6-2.400Zm0 3.200c1.400 0 2.700.500 3.700 1.400l1.100-1.100A6.800 6.800 0 0 0 31 4.800a6.800 6.800 0 0 0-4.800 1.900l1.100 1.100c1-.900 2.300-1.400 3.700-1.400Zm0 3.200c-.6 0-1.100.200-1.500.600l1.500 1.500 1.500-1.500c-.4-.4-.9-.6-1.500-.6Z" fill={icons} />
        <Rect x={44} y={0.75} width={22} height={11.5} rx={3.6} fill="none" stroke={icons} strokeOpacity={0.45} />
        <Rect x={46} y={2.75} width={16} height={7.5} rx={2} fill={icons} />
        <Path d="M67.500 4.500v4c.9-.3 1.500-1.100 1.500-2s-.6-1.700-1.500-2Z" fill={icons} fillOpacity={0.5} />
      </Svg>
    </View>
  );
}
