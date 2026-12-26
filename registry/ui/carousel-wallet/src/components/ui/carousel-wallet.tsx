import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View,
  type StyleProp, type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { alpha, cnProps, motion, readableOn, useKit, usePanResponder } from '@/lib/kit';

export interface WalletCard {
  id: string;
  label: string;
  /** Display suffix only. Never pass a full card number. */
  last4?: string;
  reward: string;
  perkCount: number;
  color?: string;
}

export interface CarouselWalletProps {
  cards: readonly WalletCard[];
  /** Formatted by the caller so shared offers can be counted once. */
  estimate: string;
  estimateLabel?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  defaultHidden?: boolean;
  pocketColor?: string;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (next) => {
      active = false;
      setReduced(next);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((next) => {
      if (active) setReduced(next);
    }).catch(() => {});
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}

function selectIndex(cards: readonly WalletCard[], id?: string) {
  const match = cards.findIndex((card) => card.id === id);
  if (match >= 0) return match;
  return cards.reduce((best, card, i) =>
    card.perkCount > (cards[best]?.perkCount ?? -1) ? i : best, 0);
}

// Use the closest copy of the target so crossing the seam moves just one card.
function nearestSlot(index: number, previous: number, count: number) {
  return count < 3 ? index : index + count * Math.round((previous - index) / count);
}

function nextIndex(index: number, step: number, count: number) {
  if (count < 3) return Math.max(0, Math.min(count - 1, index + step));
  return (index + step + count) % count;
}

function perks(count: number) {
  return count === 1 ? '1 perk' : count + ' perks';
}

export function CarouselWallet({
  cards, estimate, estimateLabel = 'Reward estimates', value, defaultValue,
  onValueChange, defaultHidden = false, pocketColor, style, className,
}: CarouselWalletProps) {
  const { colors, font, shadow } = useKit();
  const [selected, setSelected] = useState(defaultValue);
  const [hidden, setHidden] = useState(defaultHidden);
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const count = cards.length;
  const index = selectIndex(cards, value ?? selected);
  const current = cards[index];
  const [position] = useState(() => new Animated.Value(index));
  const target = useRef(index);
  const cardWidth = Math.max(1, width - Math.min(104, width * 0.29));
  const cardHeight = Math.max(156, cardWidth * 0.62);
  const stride = cardWidth * 0.65;

  const settle = useCallback(() => {
    target.current = nearestSlot(index, target.current, count);
    if (reduced) {
      position.setValue(target.current);
      return;
    }
    Animated.spring(position, {
      ...motion.snappy, toValue: target.current, useNativeDriver: false,
    }).start();
  }, [count, index, position, reduced]);

  useEffect(() => {
    settle();
    return () => position.stopAnimation();
  }, [position, settle]);

  function move(step: number) {
    const next = cards[nextIndex(index, step, count)];
    if (next && next.id !== current?.id) {
      if (value === undefined) setSelected(next.id);
      onValueChange?.(next.id);
    }
    // Also recover from short drags or a controlled parent declining a change.
    settle();
  }

  const pan = usePanResponder({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
      count > 1 && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy) * 1.3,
    onPanResponderGrant: () => position.stopAnimation(),
    onPanResponderMove: (_, { dx }) => {
      if (reduced) return;
      const offset = Math.max(-1, Math.min(1, -dx / stride));
      const next = target.current + offset;
      position.setValue(count < 3 ? Math.max(0, Math.min(count - 1, next)) : next);
    },
    onPanResponderRelease: (_, { dx, vx }) => {
      const direction = Math.abs(vx) > 0.5 ? vx : Math.abs(dx) > stride * 0.3 ? dx : 0;
      move(-Math.sign(direction));
    },
    onPanResponderTerminate: settle,
  });

  if (!current) return null;
  const pocket = pocketColor ?? colors.primary;
  const ink = readableOn(pocket);
  const suffix = current.last4?.slice(-4);
  const description = [
    current.label, suffix && 'ending in ' + suffix, perks(current.perkCount),
    hidden ? 'Rewards hidden' : current.reward, (index + 1) + ' of ' + count,
  ].filter(Boolean).join(', ');
  const family = { fontFamily: font.family };

  return (
    <View {...cnProps(className)} style={[styles.root, style]}>
      <View style={styles.wallet} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <View
          {...pan}
          accessible
          accessibilityRole={count > 1 ? 'adjustable' : 'text'}
          accessibilityLabel={description}
          accessibilityActions={count > 1 ? [{ name: 'increment' }, { name: 'decrement' }] : []}
          onAccessibilityAction={({ nativeEvent }) => {
            if (nativeEvent.actionName === 'increment') move(1);
            if (nativeEvent.actionName === 'decrement') move(-1);
          }}
          style={[styles.deck, { height: cardHeight + 30 }]}
        >
          {width > 0 && cards.map((card, slot) => (
            <Face key={card.id} {...{ card, slot, count, position, hidden }}
              width={cardWidth} height={cardHeight} />
          ))}
        </View>
        {[-1, 1].map((step) => {
          const neighbor = cards[nextIndex(index, step, count)];
          if (!neighbor || neighbor.id === current.id) return null;
          return (
            <Pressable key={step} {...pan} accessibilityRole="button"
              accessibilityLabel={'Select ' + neighbor.label}
              onPress={() => move(step)}
              style={[styles.edge, step < 0 ? { left: 0 } : { right: 0 },
                { width: Math.max(44, (width - cardWidth) / 2), height: cardHeight - 20 }]} />
          );
        })}
        <View style={[styles.pocket, { backgroundColor: pocket }, shadow('md')]}>
          <View pointerEvents="none" style={[styles.seam, { borderColor: alpha(ink, 0.28) }]} />
          {count > 1 && (
            <View style={styles.dots} accessible={false}>
              {count > 9 ? (
                <Text style={[family, { color: ink }]}>{index + 1} / {count}</Text>
              ) : cards.map((card, i) => (
                <View key={card.id} style={[styles.dot, {
                  width: i === index ? 17 : 5, backgroundColor: alpha(ink, i === index ? 1 : 0.38),
                }]} />
              ))}
            </View>
          )}
          <View accessible accessibilityLabel={estimateLabel + ', ' + (hidden ? 'hidden' : estimate)}
            style={styles.total}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[family, styles.amount, { color: ink }]}>
              {hidden ? '••••' : estimate}
            </Text>
            <Text style={[family, styles.caption, { color: alpha(ink, 0.82) }]}>{estimateLabel}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show rewards' : 'Hide rewards'}
            onPress={() => setHidden((old) => !old)}
            style={({ pressed }) => [styles.eye, { opacity: pressed ? 0.5 : 1 }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth={1.7}>
              <Path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <Circle cx={12} cy={12} r={3.2} />
              {hidden && <Path d="M3 3L21 21" strokeLinecap="round" />}
            </Svg>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

interface FaceProps {
  card: WalletCard;
  slot: number;
  count: number;
  position: Animated.Value;
  width: number;
  height: number;
  hidden: boolean;
}

function Face({ card, slot, count, position, width, height, hidden }: FaceProps) {
  const { colors, font, shadow } = useKit();
  const fill = card.color ?? colors.secondary;
  const ink = readableOn(fill);
  const text = { fontFamily: font.family, color: ink };
  const raw = Animated.subtract(slot, position);
  const distance = count < 3 ? raw : Animated.subtract(
    Animated.modulo(Animated.add(raw, count / 2), count), count / 2,
  );
  const range = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
  const map = (outputRange: number[]) => distance.interpolate({
    inputRange: range, outputRange, extrapolate: 'clamp',
  });
  const edge = width * 0.23;
  const lift = width * 0.46;
  const rotate = distance.interpolate({
    inputRange: [-1, 0, 1], outputRange: ['-5deg', '0deg', '5deg'], extrapolate: 'clamp',
  });

  return (
    <Animated.View
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.face, shadow('md'), {
        width, height, backgroundColor: fill, borderColor: alpha(ink, 0.12),
        zIndex: map([0, 10, 20, 30, 20, 10, 0]),
        opacity: map([0, 1, 1, 1, 1, 1, 0]),
        transform: [
          { translateX: map([0, -edge, -lift, 0, lift, edge, 0]) },
          { translateY: map([-22, -15, -8, 0, -8, -15, -22]) },
          { rotate },
          { scale: map([0.8, 0.88, 0.96, 1, 0.96, 0.88, 0.8]) },
        ],
      }]}
    >
      <View style={styles.finish}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.arc, {
            borderColor: alpha(ink, 0.09), right: -104 + i * 9, top: -163 + i * 6,
          }]} />
        ))}
      </View>
      <Animated.View style={[styles.contents, {
        opacity: map([0, 0, 0.4, 1, 0.4, 0, 0]), paddingHorizontal: width < 225 ? 12 : 18,
      }]}>
        <View style={styles.row}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[text, styles.name]}>{card.label}</Text>
          {!!card.last4 && (
            <Text maxFontSizeMultiplier={1.3} style={[text, styles.suffix]}>•• {card.last4.slice(-4)}</Text>
          )}
        </View>
        <View style={styles.row}>
          <Svg width={34} height={25} viewBox="0 0 34 25">
            <Rect x={1} y={1} width={32} height={23} rx={5} fill={alpha(ink, 0.13)} />
            <Path d="M12 1V7H22V1M12 24V18H22V24M1 8H8V17H1M33 8H26V17H33"
              fill="none" stroke={alpha(ink, 0.35)} />
          </Svg>
          <View style={[styles.badge, { backgroundColor: alpha(ink, 0.1) }]}>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[text, styles.perks]}>
              {perks(card.perkCount)}
            </Text>
          </View>
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[text, styles.reward]}>
          {hidden ? '••••' : card.reward}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', alignItems: 'center' },
  wallet: { width: '100%', maxWidth: 420 },
  deck: { alignItems: 'center', overflow: 'hidden' },
  edge: { position: 'absolute', top: 24 },
  face: { position: 'absolute', top: 25, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  finish: { ...StyleSheet.absoluteFillObject, borderRadius: 20, overflow: 'hidden' },
  arc: { position: 'absolute', width: 260, height: 260, borderRadius: 130, borderWidth: 1 },
  contents: { flex: 1, justifyContent: 'space-between', paddingTop: 15, paddingBottom: 23 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontSize: 17, fontWeight: '700', letterSpacing: -0.4 },
  suffix: { fontSize: 12, fontVariant: ['tabular-nums'] },
  badge: { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  perks: { fontSize: 12, fontWeight: '600' },
  reward: { fontSize: 26, fontWeight: '600', letterSpacing: -0.7, fontVariant: ['tabular-nums'] },
  pocket: {
    marginTop: -18, marginHorizontal: '5%', alignItems: 'center', paddingTop: 22,
    paddingHorizontal: 20, paddingBottom: 8, borderRadius: 18,
    borderBottomLeftRadius: 44, borderBottomRightRadius: 44,
  },
  seam: {
    position: 'absolute', top: 7, left: 7, right: 7, bottom: 7,
    borderRadius: 13, borderBottomLeftRadius: 38, borderBottomRightRadius: 38,
    borderWidth: 1, borderStyle: 'dashed',
  },
  dots: { flexDirection: 'row', gap: 5, alignItems: 'center', marginBottom: 9 },
  dot: { height: 5, borderRadius: 3 },
  total: { alignItems: 'center', width: '100%' },
  amount: { fontSize: 34, fontWeight: '600', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  caption: { fontSize: 14, textAlign: 'center', marginTop: 2 },
  eye: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
