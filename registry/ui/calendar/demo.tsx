import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, type TextProps, type ViewProps } from 'react-native';

import { Calendar, addDays, startOfDay, toDateKey, type DateRange } from '@/components/ui/calendar';
import { alpha, useKit } from '@/lib/kit';
import { embedToday } from '../_embed-today';

/** Controls stop at iOS's largest standard text size; content text stays uncapped. */
const FONT_CAP = 1.35;

/** From the Expo Go viewer: `screen` = this IS the phone screen, so no mock frame; `bottomInset` = home indicator. */
type DemoProps = { screen?: boolean; bottomInset?: number };

const today = startOfDay(embedToday());
const day = (d: Date | null) => (d ? d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : '—');

/** The demo's layout. In `screen` mode it is the page itself; elsewhere just the calendar and its caption, no box around them. */
function Card({ screen, style, ...rest }: ViewProps & { screen?: boolean }) {
  const { colors } = useKit();
  if (screen) return <View style={[s.screen, { backgroundColor: colors.background }, style]} {...rest} />;
  return <View style={[s.card, style]} {...rest} />;
}

/** Text in the kit's ink: `tone="muted"` for secondary copy. */
function Ink({ tone, style, ...rest }: TextProps & { tone?: 'muted' }) {
  const { colors } = useKit();
  return <Text style={[{ color: tone === 'muted' ? colors.mutedForeground : colors.foreground }, style]} {...rest} />;
}

export function Single({ screen }: DemoProps) {
  const [date, setDate] = useState<Date>(addDays(today, 3));
  return (
    <Card screen={screen}>
      <Ink style={s.title}>Delivery day</Ink>
      <Calendar value={date} onChange={setDate} minDate={today} />
      <View style={s.summary}>
        <Ink tone="muted" style={s.muted}>Arriving</Ink>
        <Ink style={[s.strong, { flexShrink: 1 }]}>{day(date)}</Ink>
      </View>
    </Card>
  );
}

export function Range({ screen }: DemoProps) {
  const [stay, setStay] = useState<DateRange>({ start: addDays(today, 4), end: addDays(today, 8) });
  const { colors, radius } = useKit();
  const nights = stay.start && stay.end ? Math.round((stay.end.getTime() - stay.start.getTime()) / 86400000) : 0;
  return (
    <Card screen={screen}>
      <Ink style={s.title}>Your stay · Lisbon</Ink>
      <Calendar mode="range" value={stay} onChange={setStay} minDate={today} />
      <View style={s.row}>
        <View style={s.col}>
          <Ink tone="muted" style={s.muted}>Check-in</Ink>
          <Ink style={s.strong}>{day(stay.start)}</Ink>
        </View>
        <View style={s.col}>
          <Ink tone="muted" style={s.muted}>Check-out</Ink>
          <Ink style={s.strong}>{stay.end ? day(stay.end) : 'Select a date'}</Ink>
        </View>
        <View style={[s.pill, { opacity: nights ? 1 : 0.4, backgroundColor: alpha(colors.accent, 0.14), borderRadius: radius.capsule(30) }]}>
          <Text maxFontSizeMultiplier={FONT_CAP} style={[s.pillText, { color: colors.accent }]}>{nights ? `${nights} night${nights > 1 ? 's' : ''}` : '0 nights'}</Text>
        </View>
      </View>
    </Card>
  );
}

const MEETING = '#38bdf8';
const BIRTHDAY = '#f472b6';
const TRIP = '#f59e0b';
const DONE = '#22c55e';
const DUE = '#ef4444';

export function Marked({ screen }: DemoProps) {
  const [date, setDate] = useState<Date>(today);
  const { highlights, marks } = useMemo(() => {
    const y = today.getFullYear();
    const m = today.getMonth();
    const k = (d: number) => toDateKey(new Date(y, m, d));
    return {
      // Whole-day fills: who / what owns the day.
      highlights: { [k(2)]: MEETING, [k(14)]: BIRTHDAY, [k(18)]: TRIP, [k(21)]: MEETING, [k(31)]: BIRTHDAY },
      // Dots underneath: smaller things on that day.
      marks: { [k(3)]: DONE, [k(8)]: DUE, [k(12)]: DONE, [k(17)]: DONE, [k(22)]: [DONE, DUE], [k(26)]: DUE },
    };
  }, []);
  return (
    <Card screen={screen}>
      <Ink style={s.title}>Schedule</Ink>
      <Calendar value={date} onChange={setDate} highlightedDates={highlights} markedDates={marks} weekStartsOn={1} />
      <View style={s.legend}>
        {[
          ['Meeting', MEETING],
          ['Birthday', BIRTHDAY],
          ['Trip', TRIP],
          ['Done', DONE],
          ['Due', DUE],
        ].map(([label, color]) => (
          <View key={label} style={s.legendItem}>
            <View style={[s.dot, { backgroundColor: color }]} />
            <Ink tone="muted" style={s.muted}>{label}</Ink>
          </View>
        ))}
      </View>
    </Card>
  );
}

const AGENDA = [
  ['09:30', 'Stand-up', '15 min'],
  ['11:00', 'Design review', '45 min'],
  ['13:00', 'Lunch with Ana', '1 h'],
  ['15:30', 'Dentist', '30 min'],
  ['18:00', 'Climbing', '90 min'],
];

export function WeekStrip({ screen }: DemoProps) {
  const { colors } = useKit();
  const [date, setDate] = useState<Date>(today);
  const from = date.getDate() % 3;
  return (
    <Card screen={screen}>
      <Calendar collapsible weekStartsOn={1} variant="minimal" value={date} onChange={setDate} />
      {AGENDA.slice(from, from + 3).map(([time, what, long]) => (
        <View key={what} style={[s.agenda, { borderTopColor: colors.border }]}>
          <Ink tone="muted" style={[s.muted, s.time]}>{time}</Ink>
          <Ink style={[s.strong, { flex: 1 }]}>{what}</Ink>
          <Ink tone="muted" style={s.muted}>{long}</Ink>
        </View>
      ))}
    </Card>
  );
}

export function Streak({ screen }: DemoProps) {
  const [days, setDays] = useState<Date[]>(() =>
    Array.from({ length: today.getDate() }, (_, i) => addDays(today, -i)).filter((d) => ![4, 5, 12, 17, 23].includes(d.getDate()) || d >= addDays(today, -3))
  );
  const done = new Set(days.map(toDateKey));
  let streak = 0;
  while (done.has(toDateKey(addDays(today, -streak)))) streak++;
  return (
    <Card screen={screen}>
      <View style={s.bigRow}>
        <Ink style={s.big}>{streak}</Ink>
        <Ink tone="muted" style={s.muted}>day streak{'\n'}Morning run</Ink>
      </View>
      <Calendar mode="multiple" joined variant="minimal" value={days} onChange={setDays} maxDate={today} weekStartsOn={1} />
    </Card>
  );
}

export function Dots({ screen }: DemoProps) {
  const [date, setDate] = useState<Date>(today);
  const entries = useMemo(() => {
    const at = (d: number) => toDateKey(new Date(today.getFullYear(), today.getMonth(), d));
    return { [at(3)]: MEETING, [at(4)]: MEETING, [at(9)]: BIRTHDAY, [at(12)]: DONE, [at(13)]: DONE, [at(20)]: TRIP, [at(27)]: MEETING };
  }, []);
  return (
    <Card screen={screen}>
      <View style={s.bigRow}>
        <Ink style={s.big}>{date.getDate()}</Ink>
        <Ink tone="muted" style={s.muted}>
          {date.toLocaleDateString(undefined, { weekday: 'long' })}{'\n'}
          {entries[toDateKey(date)] ? '1 journal entry' : 'Nothing written yet'}
        </Ink>
      </View>
      <Calendar variant="dots" value={date} onChange={setDate} highlightedDates={entries} weekStartsOn={1} />
    </Card>
  );
}

const s = StyleSheet.create({
  card: { gap: 12 },
  screen: { flex: 1, justifyContent: 'center', padding: 16, gap: 12 },
  title: { fontSize: 15, fontWeight: '400' },
  summary: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 12, rowGap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  col: { flex: 1, gap: 2 },
  muted: { fontSize: 13 },
  strong: { fontSize: 15, fontWeight: '400' },
  pill: { paddingHorizontal: 10, paddingVertical: 6 },
  pillText: { fontSize: 13, fontWeight: '400' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  agenda: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderTopWidth: StyleSheet.hairlineWidth },
  time: { width: 44, fontVariant: ['tabular-nums'] },
  bigRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  big: { fontSize: 60, lineHeight: 64, fontWeight: '300', letterSpacing: -2.5, fontVariant: ['tabular-nums'] },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
