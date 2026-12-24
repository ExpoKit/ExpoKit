import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Avatar } from '@/components/ui/avatar';
import { BottomSheet, BottomSheetStage } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { ListIcon, ListItem, ListSection } from '@/components/ui/list-item';
import { Switch } from '@/components/ui/switch';
import { alpha, useKit } from '@/lib/kit';

/** Demo control text (buttons, chips, labels on fixed shapes) stops at iOS's largest standard text size. */
const FONT_CAP = 1.35;

function useMuted() {
  const { colors } = useKit();
  return { fontSize: 14, lineHeight: 20, color: colors.mutedForeground };
}

/** Share sheet: recent people, app targets and actions. */
export function Basic() {
  const { colors, radius } = useKit();
  const [open, setOpen] = useState(false);
  const apps: [string, 'mail' | 'phone' | 'globe' | 'heart'][] = [
    ['Mail', 'mail'],
    ['Messages', 'phone'],
    ['Browser', 'globe'],
    ['Favorites', 'heart'],
  ];
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="accent" onPress={() => setOpen(true)}>
        Share album
      </Button>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Share “Lisbon, May 12–16”"
        subtitle="24 photos · 3 videos"
        contentStyle={{ paddingHorizontal: 0 }}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18, paddingHorizontal: 20, paddingVertical: 8 }}>
          {['Ana Costa', 'Luis Moreno', 'Priya Shah', 'Tom Becker', 'Mei Lin'].map((name) => (
            <Pressable key={name} accessibilityRole="button" accessibilityLabel={`Send to ${name}`} style={{ alignItems: 'center', gap: 6, width: 58 }}>
              <Avatar name={name} size={54} />
              <Text maxFontSizeMultiplier={FONT_CAP} numberOfLines={1} style={{ fontSize: 12, color: colors.foreground }}>
                {name.split(' ')[0]}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 }}>
          {apps.map(([label, icon]) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: radius.scale(16),
                  backgroundColor: colors.muted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ListIcon name={icon} color={colors.foreground} size={24} />
              </View>
              <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 12, color: colors.mutedForeground }}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <ListSection>
          <ListItem title="Copy link" icon="globe" iconVariant="tinted" chevron={false} size="sm" onPress={() => setOpen(false)} />
          <ListItem title="Add to shared album" icon="user" iconVariant="tinted" chevron={false} size="sm" onPress={() => setOpen(false)} />
          <ListItem title="Mark as favorite" icon="star" iconVariant="tinted" chevron={false} size="sm" onPress={() => setOpen(false)} />
        </ListSection>
      </BottomSheet>
    </View>
  );
}

/** Ride details with two snap points: 40% shows the essentials, drag to 90% for the trip. */
export function SnapPoints() {
  const { colors, radius } = useKit();
  const muted = useMuted();
  const [open, setOpen] = useState(false);
  const [snap, setSnap] = useState(0);
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="accent" onPress={() => setOpen(true)}>
        Track your ride
      </Button>
      <BottomSheet
        open={open}
        onClose={() => {
          setOpen(false);
          setSnap(0);
        }}
        snapPoints={['40%', '90%']}
        snapIndex={snap}
        onSnapChange={setSnap}
        scrollable
        accessibilityLabel="Ride details"
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontSize: 24, letterSpacing: -0.5, color: colors.foreground }}>Arriving in 4 min</Text>
            <Text style={[muted, { marginTop: 2 }]}>Silver Toyota Prius · 7KJ 482</Text>
          </View>
          <View
            style={{
              paddingHorizontal: 10,
              minHeight: 28,
              justifyContent: 'center',
              borderRadius: radius.capsule(28),
              backgroundColor: alpha(colors.success, 0.14),
            }}
          >
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 13, color: colors.success }}>On time</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 }}>
          <Avatar name="Daniel Ortiz" size={48} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, color: colors.foreground }}>Daniel Ortiz</Text>
            <Text style={muted}>★ 4.92 · 2,184 trips</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Button variant="secondary" style={{ flex: 1 }}>
            Message
          </Button>
          <Button variant="secondary" style={{ flex: 1 }}>
            Call
          </Button>
          <Button variant="secondary" style={{ flex: 1 }} onPress={() => setSnap(1)}>
            {snap === 0 ? 'Details' : 'Share'}
          </Button>
        </View>

        <Text style={[muted, { marginTop: 28, marginBottom: 6, fontSize: 12, letterSpacing: 0.8 }]}>TRIP</Text>
        {[
          ['Pickup', 'Rua Augusta 24, Baixa', colors.accent],
          ['Drop-off', 'Lisbon Airport, Terminal 1', colors.foreground],
        ].map(([label, place, color]) => (
          <View key={label} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10 }}>
            <View style={{ width: 10, height: 10, marginTop: 5, borderRadius: radius.capsule(10), backgroundColor: color }} />
            <View style={{ flexShrink: 1 }}>
              <Text style={muted}>{label}</Text>
              <Text style={{ fontSize: 15, color: colors.foreground }}>{place}</Text>
            </View>
          </View>
        ))}
        <Text style={[muted, { marginTop: 22, marginBottom: 6, fontSize: 12, letterSpacing: 0.8 }]}>FARE</Text>
        {[
          ['Comfort · 14.2 km', '₹333'],
          ['Airport fee', '₹50'],
          ['Promo SPRING10', '−₹35'],
          ['Total · Visa ••42', '₹348'],
        ].map(([item, price], i, all) => (
          <View key={item} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10 }}>
            <Text style={[muted, { flexShrink: 1 }, i === all.length - 1 && { color: colors.foreground }]}>{item}</Text>
            <Text style={{ fontSize: 14, color: colors.foreground }}>{price}</Text>
          </View>
        ))}
        <Text style={[muted, { marginTop: 22, marginBottom: 6, fontSize: 12, letterSpacing: 0.8 }]}>SAFETY</Text>
        <ListSection>
          <ListItem title="Share trip status" icon="user" iconVariant="tinted" size="sm" onPress={() => {}} />
          <ListItem title="Emergency assistance" icon="shield" iconVariant="tinted" size="sm" onPress={() => {}} />
          <ListItem title="Cancel ride" icon="trash" destructive size="sm" chevron={false} onPress={() => setOpen(false)} />
        </ListSection>
      </BottomSheet>
    </View>
  );
}

/** Scrolling filters with a Reset link and a pinned results button. */
export function Filters() {
  const { colors } = useKit();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string[]>(['Entire home']);
  const [price, setPrice] = useState<string[]>(['₹5,000 – ₹10,000']);
  const [rooms, setRooms] = useState<string[]>(['2']);
  const [amenities, setAmenities] = useState<string[]>(['Wi-Fi', 'Kitchen']);
  const [instant, setInstant] = useState(true);
  const [flexible, setFlexible] = useState(false);
  const count = 214 - amenities.length * 23 - (instant ? 31 : 0) - (flexible ? 18 : 0);
  const reset = () => {
    setType([]);
    setPrice([]);
    setRooms([]);
    setAmenities([]);
    setInstant(false);
    setFlexible(false);
  };
  const heading = (t: string) => <Text style={{ fontSize: 16, color: colors.foreground, marginTop: 20, marginBottom: 10 }}>{t}</Text>;
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Filters · Porto
      </Button>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        snapPoints={['62%', '92%']}
        scrollable
        title="Filters"
        headerRight={
          <Pressable onPress={reset} accessibilityRole="button" hitSlop={12}>
            <Text maxFontSizeMultiplier={FONT_CAP} style={{ fontSize: 15, color: colors.accent }}>Reset</Text>
          </Pressable>
        }
        footer={
          <Button variant="accent" block onPress={() => setOpen(false)}>
            {`Show ${count} homes`}
          </Button>
        }
      >
        {heading('Type of place')}
        <ChipGroup options={['Entire home', 'Private room', 'Shared room']} value={type} onValueChange={setType} />
        {heading('Price per night')}
        <ChipGroup options={['Under ₹5,000', '₹5,000 – ₹10,000', '₹10,000+']} value={price} onValueChange={setPrice} />
        {heading('Bedrooms')}
        <ChipGroup options={['Any', '1', '2', '3', '4+']} value={rooms} onValueChange={setRooms} />
        {heading('Amenities')}
        <ChipGroup
          multiple
          options={['Wi-Fi', 'Kitchen', 'Washer', 'Air conditioning', 'Free parking', 'Workspace', 'Pool']}
          value={amenities}
          onValueChange={setAmenities}
        />
        {heading('Booking options')}
        <View style={{ gap: 14 }}>
          <Switch label="Instant book" description="Book without waiting for host approval" value={instant} onValueChange={setInstant} />
          <Switch label="Free cancellation" description="Cancel up to 48 h before check-in" value={flexible} onValueChange={setFlexible} />
        </View>
      </BottomSheet>
    </View>
  );
}

/** Reply composer: the keyboard lifts the sheet. */
export function KeyboardAware() {
  const { colors, radius } = useKit();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  return (
    <View style={{ alignItems: 'center' }}>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Reply to Lena
      </Button>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        snapPoints={[300]}
        title="Reply to Lena Fischer"
        subtitle="Re: Offsite agenda"
      >
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Thursday works for me — I’ll bring the prototypes."
          placeholderTextColor={colors.mutedForeground}
          multiline
          accessibilityLabel="Reply"
          style={{
            minHeight: 110,
            padding: 14,
            fontSize: 15,
            textAlignVertical: 'top',
            color: colors.foreground,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: alpha(colors.foreground, 0.08),
            backgroundColor: colors.muted,
          }}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
          <Button variant="ghost" onPress={() => setOpen(false)}>
            Discard
          </Button>
          <Button
            variant="accent"
            disabled={!text.trim()}
            onPress={() => {
              setText('');
              setOpen(false);
            }}
          >
            Send
          </Button>
        </View>
      </BottomSheet>
    </View>
  );
}

type TrayStep = 'card' | 'remove' | 'done';

/** One floating card that changes its own height as you move through the steps. */
export function Tray() {
  const { colors } = useKit();
  const muted = useMuted();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<TrayStep>('card');
  const heading = { fontSize: 22, letterSpacing: -0.4, color: colors.foreground };
  return (
    <View style={{ alignItems: 'center' }}>
      <Button
        variant="accent"
        onPress={() => {
          setStep('card');
          setOpen(true);
        }}
      >
        Visa •• 4242
      </Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} floating accessibilityLabel="Visa ending 4242">
        <Animated.View key={step} entering={FadeIn.duration(220)} style={{ gap: 16, paddingBottom: 6 }}>
          {step === 'card' ? (
            <>
              <View style={{ gap: 2 }}>
                <Text style={heading}>Visa •• 4242</Text>
                <Text style={muted}>Expires 08/28 · Used 2 days ago</Text>
              </View>
              <View style={{ gap: 8 }}>
                <Button block variant="secondary" onPress={() => setOpen(false)}>
                  Make it the main card
                </Button>
                <Button block variant="secondary" onPress={() => setOpen(false)}>
                  See payments
                </Button>
                <Button block variant="soft" color={colors.danger} onPress={() => setStep('remove')}>
                  Remove card
                </Button>
              </View>
            </>
          ) : step === 'remove' ? (
            <>
              <View style={{ gap: 6 }}>
                <Text style={heading}>Remove this card?</Text>
                <Text style={muted}>Your gym plan renews with it on 3 January. You will need to pick another card before then.</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button style={{ flex: 1 }} block variant="secondary" onPress={() => setStep('card')}>
                  Back
                </Button>
                <Button style={{ flex: 1 }} block variant="destructive" onPress={() => setStep('done')}>
                  Remove
                </Button>
              </View>
            </>
          ) : (
            <>
              <Text style={heading}>Card removed</Text>
              <Button block variant="accent" onPress={() => setOpen(false)}>
                Done
              </Button>
            </>
          )}
        </Animated.View>
      </BottomSheet>
    </View>
  );
}

const ORDERS = [
  ['Blue Tokai Coffee', 'Today, 9:12', '₹420'],
  ['Metro card', 'Today, 8:40', '₹200'],
  ['Nature’s Basket', 'Yesterday', '₹1,264'],
  ['Kala Books', 'Monday', '₹899'],
] as const;

/** The screen steps back while the sheet is up, and follows it as you drag the sheet away. */
export function StepBack({ screen }: { screen?: boolean }) {
  const { colors, radius } = useKit();
  const muted = useMuted();
  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState<(typeof ORDERS)[number]>(ORDERS[0]);
  const body = { fontSize: 15, color: colors.foreground };
  return (
    <BottomSheetStage style={[{ overflow: 'hidden' }, !screen && { flexGrow: 0, flexBasis: 480, borderRadius: radius.xl }]}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 16, backgroundColor: colors.background }}>
        <Text style={{ fontSize: 26, letterSpacing: -0.6, color: colors.foreground, padding: 8 }}>Payments</Text>
        {ORDERS.map((o) => (
          <Pressable
            key={o[0]}
            accessibilityRole="button"
            onPress={() => {
              setOrder(o);
              setOpen(true);
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 64,
              paddingHorizontal: 8,
              borderRadius: radius.lg,
              backgroundColor: pressed ? colors.muted : 'transparent',
            })}
          >
            <View style={{ flex: 1 }}>
              <Text style={body}>{o[0]}</Text>
              <Text style={muted}>{o[1]}</Text>
            </View>
            <Text style={body}>{o[2]}</Text>
          </Pressable>
        ))}
      </View>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={order[0]} subtitle={order[1]} backdropOpacity={0.6}>
        <Text style={{ fontSize: 44, letterSpacing: -1.6, color: colors.foreground, paddingVertical: 12 }}>{order[2]}</Text>
        {[
          ['Paid with', 'Visa •• 4242'],
          ['Status', 'Completed'],
        ].map(([label, value]) => (
          <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 }}>
            <Text style={muted}>{label}</Text>
            <Text style={body}>{value}</Text>
          </View>
        ))}
        <Button block variant="secondary" style={{ marginTop: 12 }} onPress={() => setOpen(false)}>
          Share receipt
        </Button>
      </BottomSheet>
    </BottomSheetStage>
  );
}
