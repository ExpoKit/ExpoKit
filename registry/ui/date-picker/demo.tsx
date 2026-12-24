import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { DatePicker, type DatePickerPresentation, type DateRange } from '@/components/ui/date-picker';
import { useKit } from '@/lib/kit';
import { embedToday } from '../_embed-today';

/** Controls stop at iOS's largest standard text size; content text stays uncapped. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

/** Plain padding round a demo; in the Expo Go viewer it is the whole screen. */
function Card({ screen, style, ...rest }: ViewProps & { screen?: boolean }) {
  const { colors } = useKit();
  return (
    <View
      style={[s.card, { borderWidth: 0 }, screen && { flex: 1, backgroundColor: colors.background }, style]}
      {...rest}
    />
  );
}

const today = embedToday();

type Opens = Exclude<DatePickerPresentation, 'auto'>;
const OPENS: { key: Opens; label: string }[] = [
  { key: 'sheet', label: 'Sheet' },
  { key: 'dialog', label: 'Modal' },
  { key: 'popover', label: 'Popover' },
];

/** Card header with a compact switch for how the picker opens. */
function Header({ title, opens, onOpens }: { title: string; opens: Opens; onOpens: (o: Opens) => void }) {
  const { colors, radius } = useKit();
  return (
    <View style={s.header}>
      <Text style={[s.title, { color: colors.foreground }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[s.switch, { backgroundColor: colors.muted, borderRadius: radius.md }]} accessibilityRole="radiogroup">
        {OPENS.map((o) => {
          const on = o.key === opens;
          return (
            <Pressable
              key={o.key}
              onPress={() => onOpens(o.key)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`Open as ${o.label}`}
              style={[s.switchItem, { borderRadius: Math.max(0, radius.md - 3) }, on && { backgroundColor: colors.background }]}
            >
              <Text maxFontSizeMultiplier={FONT_CAP} style={[s.switchText, { color: on ? colors.foreground : colors.mutedForeground }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Birthday({ screen }: DemoProps) {
  const [date, setDate] = useState<Date | null>(new Date(1994, 5, 12));
  const age = date ? Math.floor((today.getTime() - date.getTime()) / (365.25 * 86400000)) : null;
  const [opens, setOpens] = useState<Opens>('sheet');
  return (
    <Card screen={screen}>
      <Header title="Profile" opens={opens} onOpens={setOpens} />
      <DatePicker
        key={opens}
        presentation={opens}
        picker="wheels"
        label="Date of birth"
        value={date}
        onChange={setDate}
        maxDate={today}
        formatOptions={{ day: 'numeric', month: 'long', year: 'numeric' }}
        helper={age !== null ? `You're ${age}.` : 'Used to personalise your plan.'}
      />
    </Card>
  );
}

export function TripDates({ screen }: DemoProps) {
  const [trip, setTrip] = useState<DateRange | null>(null);
  const nights = trip?.start && trip.end ? Math.round((trip.end.getTime() - trip.start.getTime()) / 86400000) : 0;
  const [opens, setOpens] = useState<Opens>('dialog');
  return (
    <Card screen={screen}>
      <Header title="Trip · Kyoto" opens={opens} onOpens={setOpens} />
      <DatePicker
        key={opens}
        presentation={opens}
        mode="range"
        label="Check-in – Check-out"
        title="When are you travelling?"
        placeholder="Add dates"
        value={trip}
        onChange={setTrip}
        presets
        confirm
        clearable
        minDate={today}
        success={nights ? `${nights} night${nights > 1 ? 's' : ''} · free cancellation until 48h before` : undefined}
      />
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: 16, gap: 14 },
  cardFrame: { borderWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flexShrink: 1, fontSize: 15, fontWeight: '400' },
  switch: { flexDirection: 'row', padding: 3 },
  switchItem: { minHeight: 28, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  switchText: { fontSize: 12.5, fontWeight: '400' },
  label: { fontSize: 12, fontWeight: '400', letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: -6 },
  button: { minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: '400' },
});
