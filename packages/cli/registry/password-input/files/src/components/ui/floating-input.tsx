import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { cnProps, alpha, motion, useKit } from '@/lib/kit';

/** `amount` has no box: the value is large and centred, and each digit rolls in as you type. */
export type FloatingInputVariant = 'outlined' | 'filled' | 'underline' | 'amount';

export interface FloatingInputProps extends Omit<TextInputProps, 'style' | 'placeholder'> {
  /** Sits inside the field like a placeholder, then floats onto the border when focused or filled. */
  label: string;
  /** `false` puts the label above the field as static text (no notch) and shows `placeholder` inside. */
  floatingLabel?: boolean | undefined;
  /** Hint inside the empty field — only used when `floatingLabel` is false. */
  placeholder?: string | undefined;
  variant?: FloatingInputVariant | undefined;
  /** Error message. Turns the field red, shows it with an icon and shakes the field once when it appears. */
  error?: string | undefined;
  /** Valid state: success border and an animated check. A string is shown as the message under the field. */
  success?: boolean | string | undefined;
  /** Hint under the field (replaced by the error / success message while one is shown). */
  helper?: string | undefined;
  /** Colour of the focused border and floating label (default: theme accent). */
  accent?: string | undefined;
  /** Background behind the field — the floating label cuts its notch with this colour. */
  surface?: string | undefined;
  left?: React.ReactNode | undefined;
  right?: React.ReactNode | undefined;
  /** Text before the value, shown once the label floats — '₹', '+91', 'https://'. */
  prefix?: string | undefined;
  /** Text after the value, shown once the label floats — 'INR', 'kg', '.com'. */
  suffix?: string | undefined;
  /** Show an animated clear button while there is text. */
  clearable?: boolean | undefined;
  /** Show `length/maxLength` under the field (needs `maxLength`). */
  counter?: boolean | undefined;
  /** 'sm' 44pt / 14px · 'md' 54pt / 16px · 'lg' 64pt / 18px — type, padding and icons scale too. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** Root wrapper (the one that shakes) — margins, width, flex. */
  style?: StyleProp<ViewStyle> | undefined;
  /**
   * The bordered box: background, border width / colour, radius, height, padding. Applied after
   * the computed style, so it wins. A `borderColor` replaces the resting border only — focus
   * (accent), error and success colours still take over in those states. A numeric `height` /
   * `borderRadius` also re-centres the label and reshapes the focus border.
   */
  fieldStyle?: StyleProp<ViewStyle> | undefined;
  /** The typed text — fontSize, fontWeight, color, letterSpacing, fontFamily… */
  inputStyle?: StyleProp<TextStyle> | undefined;
  /**
   * The label, floating or above the field. Its `color` is the resting colour; focus (accent),
   * error (danger) and success colours still take over in those states. With `fontSize` the
   * floating label rests at that size and floats at the same ratio as the default, and the notch
   * follows the rendered label width.
   */
  labelStyle?: StyleProp<TextStyle> | undefined;
  /** Helper / error / success text under the field. `color` applies to the helper; error and success keep their tone colour. */
  messageStyle?: StyleProp<TextStyle> | undefined;
  /** `prefix` text. */
  prefixStyle?: StyleProp<TextStyle> | undefined;
  /** `suffix` text. */
  suffixStyle?: StyleProp<TextStyle> | undefined;
  /** The `length/maxLength` counter. Turns danger at the limit regardless. */
  counterStyle?: StyleProp<TextStyle> | undefined;
  /** Built-in icons at rest — the clear button (default: theme mutedForeground). */
  iconColor?: string | undefined;
  /** Tailwind classes on the root (NativeWind / Uniwind). */
  className?: string | undefined;

}

/** Everything that scales with `size`: height, type, padding, icons and the floated label. */
export const FLOATING_INPUT_SIZES = {
  sm: { height: 44, font: 14, floated: 11, padX: 12, icon: 16, radius: -2 },
  md: { height: 54, font: 16, floated: 12.5, padX: 16, icon: 18, radius: 0 },
  lg: { height: 64, font: 18, floated: 13.5, padX: 18, icon: 20, radius: 4 },
};
// Controls stop growing at iOS's largest standard text size (xxxL ≈ 1.35×) so they keep their shape;
// content text scales all the way.
const FONT_CAP = 1.35;
/** Font size of the static label used when `floatingLabel` is false. */
const LABEL_ABOVE_FONT = { sm: 13, md: 14, lg: 14.5 };
/** react-native-web draws its own focus rectangle; our border is the focus indicator. */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as object) : null;

/**
 * Web only: browser autofill paints its own (blue) background and fills the input without an
 * onChangeText, so the label would sit on top of the text. This stylesheet keeps the field's own
 * background and fires a 1ms animation we listen for to float the label.
 */
const AUTOFILL_CSS = `@keyframes ekAutofillOn{from{}to{}}@keyframes ekAutofillOff{from{}to{}}
input:-webkit-autofill,input:-webkit-autofill:hover,input:-webkit-autofill:focus{animation:ekAutofillOn 1ms;-webkit-text-fill-color:currentColor!important;caret-color:currentColor;transition:background-color 99999s 0s,color 99999s 0s!important}
input:not(:-webkit-autofill){animation:ekAutofillOff 1ms}`;
function useWebAutofill(inputRef: React.RefObject<ComponentRef<typeof TextInput> | null>, onChange: (filled: boolean) => void) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (!document.getElementById('expokit-autofill')) {
      const tag = document.createElement('style');
      tag.id = 'expokit-autofill';
      tag.textContent = AUTOFILL_CSS;
      document.head.appendChild(tag);
    }
    const node = inputRef.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const onAnim = (e: Event) => {
      const name = (e as AnimationEvent).animationName;
      if (name === 'ekAutofillOn') onChange(true);
      else if (name === 'ekAutofillOff') onChange(false);
    };
    node.addEventListener('animationstart', onAnim);
    return () => node.removeEventListener('animationstart', onAnim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Text field whose label starts as the placeholder and glides up onto the border on focus,
 * cutting a notch in the outline (Material-style). Focus draws the border round the field, errors shake,
 * success pops a check — all spring-driven.
 */
export const FloatingInput = forwardRef<ComponentRef<typeof TextInput>, FloatingInputProps>(function FloatingInput(props, ref) {
  return props.variant === 'amount' ? <AmountField ref={ref} {...props} /> : <Field ref={ref} {...props} />;
});

const Field = forwardRef<ComponentRef<typeof TextInput>, FloatingInputProps>(function Field(
  {
    label,
    floatingLabel = true,
    placeholder,
    variant = 'outlined',
    error,
    success,
    helper,
    accent,
    surface,
    left,
    right,
    prefix,
    suffix,
    clearable,
    counter,
    size = 'md',
    style,
    fieldStyle,
    inputStyle,
    labelStyle: labelStyleProp,
    messageStyle,
    prefixStyle,
    suffixStyle,
    counterStyle,
    iconColor,
    placeholderTextColor,
    value,
    defaultValue,
    onChangeText,
    onFocus,
    onBlur,
    maxLength,
    editable = true,
    className,

    ...props
  },
  ref
) {
  const { colors, radius, font, labels } = useKit();
  const reduce = useReduceMotion();
  const ff = font.family ? { fontFamily: font.family } : null;
  const S = FLOATING_INPUT_SIZES[size];
  // The user's border colour only replaces the resting one; numeric height / radius drive the layout maths.
  const { borderColor: userBorder, ...userField } = flattenView(fieldStyle);
  const userLabelColor = StyleSheet.flatten(labelStyleProp)?.color;
  const HEIGHT = typeof userField.height === 'number' ? userField.height : S.height;
  // Floated size stays relative to the resting size, so a bigger label floats bigger at the same ratio.
  const FLOAT_SCALE = S.floated / S.font;
  const corner = typeof userField.borderRadius === 'number' ? userField.borderRadius : radius.scale(12 + S.radius);
  const adorn = S.padX + S.icon + 10; // room for a left / right adornment
  const slot = S.icon + 10; // room for the clear button / check
  const tint = accent ?? colors.accent;
  const bg = surface ?? colors.background;
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => inputRef.current as ComponentRef<typeof TextInput>);

  const [focused, setFocused] = useState(false);
  const [inner, setInner] = useState(defaultValue ?? '');
  const [autofilled, setAutofilled] = useState(false);
  useWebAutofill(inputRef, setAutofilled);
  const text = value ?? inner;
  const floating = focused || text.length > 0 || autofilled;
  const isFocused = focused && editable;
  const ok = !error && !!success;
  const successText = typeof success === 'string' && ok ? success : undefined;

  const [float] = useState(() => new Animated.Value(floating ? 1 : 0)); // native: label + affixes
  const [glow] = useState(() => new Animated.Value(0)); // native: indicator bar
  const [focus] = useState(() => new Animated.Value(0)); // JS: border / label colour
  const [shake] = useState(() => new Animated.Value(0)); // native
  const [clear] = useState(() => new Animated.Value(clearable && text ? 1 : 0)); // native
  const [check] = useState(() => new Animated.Value(ok ? 1 : 0)); // native

  useEffect(() => {
    if (reduce) float.setValue(floating ? 1 : 0);
    else Animated.spring(float, { toValue: floating ? 1 : 0, useNativeDriver: true, ...motion.snappy }).start();
  }, [floating, float, reduce]);

  useEffect(() => {
    Animated.timing(focus, { toValue: isFocused ? 1 : 0, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    // Reduce Motion: the indicator bar only fades.
    if (reduce) Animated.timing(glow, { toValue: isFocused ? 1 : 0, duration: 150, useNativeDriver: true }).start();
    else Animated.spring(glow, { toValue: isFocused ? 1 : 0, useNativeDriver: true, ...motion.snappy }).start();
  }, [isFocused, focus, glow, reduce]);

  useEffect(() => {
    const to = clearable && text && editable ? 1 : 0;
    if (reduce) Animated.timing(clear, { toValue: to, duration: 150, useNativeDriver: true }).start();
    else Animated.spring(clear, { toValue: to, useNativeDriver: true, ...motion.bouncy }).start();
  }, [clearable, text, editable, clear, reduce]);

  useEffect(() => {
    if (reduce) Animated.timing(check, { toValue: ok ? 1 : 0, duration: 150, useNativeDriver: true }).start();
    else Animated.spring(check, { toValue: ok ? 1 : 0, useNativeDriver: true, ...motion.bouncy }).start();
  }, [ok, check, reduce]);

  useEffect(() => {
    // Reduce Motion: no shake; the red border and message still flag the error.
    if (!error || reduce) return;
    shake.setValue(0);
    Animated.sequence(
      [10, -8, 6, -4, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 55, useNativeDriver: true }))
    ).start();
  }, [error, shake, reduce]);

  const setText = (next: string) => {
    if (value === undefined) setInner(next);
    onChangeText?.(next);
  };

  const active = error ? colors.danger : tint;
  const rest = error ? colors.danger : ok ? colors.success : ((userBorder as string | undefined) ?? colors.input);
  const labelColor = focus.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? colors.danger : ok ? colors.success : ((userLabelColor as string | undefined) ?? colors.mutedForeground), active],
  });
  const glowClamped = glow.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  const outlined = variant === 'outlined';
  const filled = variant === 'filled';
  const underline = variant === 'underline';
  const leftPad = underline ? (left ? S.icon + 14 : 2) : left ? adorn : S.padX;
  const edge = right ? adorn : underline ? 0 : S.padX - 4;
  const rightPad = (right ? adorn : underline ? 2 : S.padX) + (clearable ? slot : 0) + (ok ? slot : 0);
  // Filled / underline push the text down so the floated label has room above it.
  const contentTop = !floatingLabel ? 0 : filled ? HEIGHT / 3.2 : underline ? HEIGHT / 4.5 : 0;
  const restCenter = (HEIGHT + contentTop) / 2;
  const floatCenter = outlined ? 0 : filled ? HEIGHT * 0.26 : HEIGHT * 0.2;
  const floatY = floatCenter - restCenter;
  const floatX = outlined ? S.padX - 4 - leftPad : 0;

  const labelStyle = {
    transform: [
      { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, floatY] }) },
      { translateX: float.interpolate({ inputRange: [0, 1], outputRange: [0, floatX] }) },
      { scale: float.interpolate({ inputRange: [0, 1], outputRange: [1, FLOAT_SCALE] }) },
    ],
  };
  // With the label above the field there is nothing to make room for, so affixes always show.
  const affixOpacity = floatingLabel ? float.interpolate({ inputRange: [0.6, 1], outputRange: [0, 1], extrapolate: 'clamp' }) : 1;
  const topLabelColor = focus.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? colors.danger : ((userLabelColor as string | undefined) ?? colors.foreground), active],
  });

  const boxStyle: ViewStyle = outlined
    ? { borderWidth: 1.5, borderRadius: corner, backgroundColor: bg }
    : filled
      ? { borderRadius: corner, backgroundColor: colors.muted, overflow: 'hidden' }
      : { backgroundColor: 'transparent' };

  const message = error ?? successText ?? helper;
  const tone: MessageTone = error ? 'error' : successText ? 'success' : 'helper';
  const toneColor = tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.mutedForeground;
  const restIcon = iconColor ?? colors.mutedForeground;
  const showCounter = counter && maxLength !== undefined;

  return (
    <Animated.View {...cnProps(className)} style={[{ transform: [{ translateX: shake }] }, style]}>
      {floatingLabel ? null : (
        <Animated.Text
          numberOfLines={1}
          onPress={editable ? () => inputRef.current?.focus() : undefined}
          // The input already carries the label for screen readers.
          accessible={false}
          importantForAccessibility="no"
          accessibilityElementsHidden
          style={[
            styles.topLabel,
            ff,
            { fontSize: LABEL_ABOVE_FONT[size] },
            underline && styles.topLabelFlush,
            labelStyleProp,
            { color: topLabelColor },
            !editable && styles.disabled,
          ]}
        >
          {label}
        </Animated.Text>
      )}
      <View style={!editable && styles.disabled}>
        <Pressable onPress={() => inputRef.current?.focus()} disabled={!editable} accessible={false}>
          <Animated.View style={[styles.field, boxStyle, { minHeight: HEIGHT }, userField, { borderColor: rest }]}>
            {outlined && userField.borderWidth !== 0 ? <FocusTrace on={isFocused} color={active} corner={corner} reduce={reduce} /> : null}
            {left ? <View style={[styles.left, { left: underline ? 2 : S.padX - 2 }, underline && { top: contentTop }]}>{left}</View> : null}
            <View style={[styles.row, { paddingLeft: leftPad, paddingRight: rightPad, paddingTop: contentTop }]}>
              {prefix ? (
                <Animated.Text maxFontSizeMultiplier={FONT_CAP} style={[styles.affix, styles.prefix, ff, { fontSize: S.font }, { color: colors.mutedForeground }, prefixStyle, { opacity: affixOpacity }]}>
                  {prefix}
                </Animated.Text>
              ) : null}
              <TextInput
                ref={inputRef}
                accessibilityLabel={label}
                maxFontSizeMultiplier={FONT_CAP}
                {...props}
                maxLength={maxLength}
                editable={editable}
                value={text}
                onChangeText={setText}
                onFocus={(e) => {
                  setFocused(true);
                  onFocus?.(e);
                }}
                onBlur={(e) => {
                  setFocused(false);
                  onBlur?.(e);
                }}
                placeholder={floatingLabel ? undefined : placeholder}
                placeholderTextColor={placeholderTextColor ?? colors.mutedForeground}
                selectionColor={active}
                cursorColor={active}
                style={[styles.input, ff, { color: colors.foreground, fontSize: S.font }, inputStyle, NO_WEB_OUTLINE]}
              />
              {suffix ? (
                <Animated.Text maxFontSizeMultiplier={FONT_CAP} style={[styles.affix, styles.suffix, ff, { fontSize: S.font }, { color: colors.mutedForeground }, suffixStyle, { opacity: affixOpacity }]}>
                  {suffix}
                </Animated.Text>
              ) : null}
            </View>
            {floatingLabel ? (
              <Animated.View
                pointerEvents="none"
                style={[styles.labelWrap, { left: leftPad, right: right ? adorn : S.padX - 4, top: contentTop, height: HEIGHT - contentTop }, labelStyle]}
              >
                <View style={[styles.notched, outlined && styles.notchedOut]}>
                  {outlined ? <View style={[styles.notch, { backgroundColor: bg }]} /> : null}
                <Animated.Text
                  maxFontSizeMultiplier={FONT_CAP}
                  numberOfLines={1}
                  style={[
                    styles.label,
                    ff,
                    {
                      fontSize: S.font,
                      paddingHorizontal: outlined ? 5 : 0,
                    },
                    labelStyleProp,
                    { color: labelColor },
                  ]}
                >
                  {label}
                </Animated.Text>
                </View>
              </Animated.View>
            ) : null}
            {clearable ? (
              <Animated.View
                style={[styles.slot, { right: edge, top: contentTop, opacity: clear, transform: [{ scale: reduce ? 1 : clear }] }]}
                pointerEvents={text && editable ? 'box-none' : 'none'}
              >
                <Pressable
                  hitSlop={(44 - S.icon) / 2}
                  accessibilityRole="button"
                  accessibilityLabel={labels.clearField(label)}
                  onPress={() => {
                    setText('');
                    inputRef.current?.focus();
                  }}
                >
                  <Svg width={S.icon} height={S.icon} viewBox="0 0 24 24">
                    <Circle cx={12} cy={12} r={11} fill={alpha(restIcon, 0.7)} />
                    <Path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke={bg} strokeWidth={2.4} strokeLinecap="round" />
                  </Svg>
                </Pressable>
              </Animated.View>
            ) : null}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.slot,
                {
                  right: edge + (clearable ? slot : 0),
                  top: contentTop,
                  opacity: check.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
                  transform: [
                    { scale: check.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 1 : 0.3, 1] }) },
                    { rotate: check.interpolate({ inputRange: [0, 1], outputRange: [reduce ? '0deg' : '-30deg', '0deg'] }) },
                  ],
                },
              ]}
            >
              <Svg width={S.icon + 2} height={S.icon + 2} viewBox="0 0 24 24" fill="none">
                <Circle cx={12} cy={12} r={11} fill={alpha(colors.success, 0.16)} />
                <Path d="M7.5 12.5l3 3 6-6.5" stroke={colors.success} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Animated.View>
            {right ? <View style={[styles.right, { right: underline ? 0 : S.padX - 4, top: contentTop }]}>{right}</View> : null}
            {outlined ? null : (
              <>
                <View pointerEvents="none" style={[styles.baseLine, { height: underline ? 1.5 : 1, backgroundColor: rest }]} />
                {/* Grows out from the centre on focus (fades in with Reduce Motion). */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.bar,
                    { backgroundColor: active },
                    reduce ? { opacity: glowClamped } : { transform: [{ scaleX: glowClamped }] },
                  ]}
                />
              </>
            )}
          </Animated.View>
        </Pressable>
      </View>
      {message || showCounter ? (
        <View style={[styles.footer, underline && styles.footerFlush]}>
          <View style={styles.messageSlot}>
            {message ? <FieldMessage key={tone + message} text={message} tone={tone} color={toneColor} style={messageStyle} reduce={reduce} /> : null}
          </View>
          {showCounter ? (
            <Text
              maxFontSizeMultiplier={FONT_CAP}
              style={[
                styles.count,
                ff,
                { color: colors.mutedForeground },
                counterStyle,
                text.length >= maxLength! && { color: colors.danger },
              ]}
            >
              {text.length}/{maxLength}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Animated.View>
  );
});

/** Thousands separators by hand: Hermes may ignore toLocaleString options. */
const grouped = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const AmountField = forwardRef<ComponentRef<typeof TextInput>, FloatingInputProps>(function AmountField(
  { label, prefix, suffix, error, success, helper, accent, value, defaultValue, onChangeText, onFocus, onBlur, editable = true, style, inputStyle, labelStyle, messageStyle, prefixStyle, suffixStyle, className, maxLength = 9,
    // Box-only props have nothing to act on here.
    variant: _v, floatingLabel: _f, placeholder: _p, surface: _s, left: _l, right: _r, clearable: _c, counter: _n, size: _z, fieldStyle: _fs, counterStyle: _cs, iconColor: _i, ...props },
  ref
) {
  const { colors, font } = useKit();
  const ff = font.family ? { fontFamily: font.family } : null;
  const reduce = useReduceMotion();
  const tint = error ? colors.danger : accent ?? colors.accent;
  const [inner, setInner] = useState(defaultValue ?? '');
  const [focused, setFocused] = useState(false);
  const text = value ?? inner;
  const [whole = '', cents] = text.split('.');
  const shown = `${grouped(whole || '0')}${cents === undefined ? '' : `.${cents}`}`;
  const size = shown.length > 10 ? 38 : shown.length > 7 ? 48 : 60;

  const [shake] = useState(() => new Animated.Value(0)); // native
  useEffect(() => {
    if (!error || reduce) return;
    shake.setValue(0);
    Animated.sequence([10, -8, 6, -4, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 55, useNativeDriver: true }))).start();
  }, [error, shake, reduce]);

  const change = (raw: string) => {
    const [a = '', ...rest] = raw.replace(/[^\d.]/g, '').split('.');
    const next = a.replace(/^0+(?=\d)/, '').slice(0, maxLength) + (rest.length ? `.${rest.join('').slice(0, 2)}` : '');
    if (value === undefined) setInner(next);
    onChangeText?.(next);
  };
  const message = error ?? (typeof success === 'string' ? success : undefined) ?? helper;
  const tone: MessageTone = error ? 'error' : typeof success === 'string' ? 'success' : 'helper';
  const line = { fontSize: size, lineHeight: Math.round(size * 1.16) };

  return (
    <Animated.View {...cnProps(className)} style={[styles.amount, { transform: [{ translateX: shake }] }, !editable && styles.disabled, style]}>
      <Text style={[styles.amountLabel, ff, { color: colors.mutedForeground }, labelStyle]}>{label}</Text>
      <View style={styles.amountRow}>
        {prefix ? <Text maxFontSizeMultiplier={1} style={[styles.digit, ff, line, { color: colors.mutedForeground, marginRight: 4 }, prefixStyle]}>{prefix}</Text> : null}
        {/* Keyed from the left, so typing only brings in the new digit; commas are keyed by what follows them. */}
        {[...shown].map((c, i) => (
          <Digit key={c === ',' ? `c${shown.length - i}` : `d${shown.slice(0, i).replace(/,/g, '').length}`} char={c} height={line.lineHeight} reduce={reduce} style={[styles.digit, ff, line, { color: text ? colors.foreground : colors.mutedForeground }, inputStyle]} />
        ))}
        <AmountCaret on={focused && editable} color={tint} height={size * 0.8} />
        {suffix ? <Text maxFontSizeMultiplier={1} style={[styles.amountSuffix, ff, { color: colors.mutedForeground }, suffixStyle]}>{suffix}</Text> : null}
        <TextInput
          ref={ref}
          keyboardType="decimal-pad"
          accessibilityLabel={label}
          {...props}
          editable={editable}
          value={text}
          onChangeText={change}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          caretHidden
          style={[styles.amountInput, NO_WEB_OUTLINE]}
        />
      </View>
      {message ? (
        <FieldMessage key={tone + message} text={message} tone={tone} color={tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.mutedForeground} style={messageStyle} reduce={reduce} />
      ) : null}
    </Animated.View>
  );
});

/** A digit rises into its slot; when it changes, the new one rises over it. */
function Digit({ char, height, style, reduce }: { char: string; height: number; style: StyleProp<TextStyle>; reduce: boolean }) {
  const [rise] = useState(() => new Animated.Value(0)); // native
  useEffect(() => {
    rise.setValue(reduce ? 1 : 0);
    if (!reduce) Animated.spring(rise, { toValue: 1, useNativeDriver: true, ...motion.snappy }).start();
  }, [char, rise, reduce]);
  return (
    <View style={styles.digitClip}>
      <Animated.Text
        maxFontSizeMultiplier={1}
        style={[
          style,
          {
            opacity: rise.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: 'clamp' }),
            transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [height * 0.7, 0] }) }],
          },
        ]}
      >
        {char}
      </Animated.Text>
    </View>
  );
}

function AmountCaret({ on, color, height }: { on: boolean; color: string; height: number }) {
  const [blink] = useState(() => new Animated.Value(0)); // native
  useEffect(() => {
    blink.setValue(on ? 1 : 0);
    if (!on) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(blink, { toValue: 0, duration: 120, useNativeDriver: true }),
        Animated.delay(330),
        Animated.timing(blink, { toValue: 1, duration: 120, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [on, blink]);
  return <Animated.View style={{ width: 3, height, borderRadius: 1.5, marginLeft: 4, backgroundColor: color, opacity: blink }} />;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** The focus border: two strokes leave the label's corner, run round the field and meet at the far side. */
function FocusTrace({ on, color, corner, reduce }: { on: boolean; color: string; corner: number; reduce: boolean }) {
  const [{ w, h }, setBox] = useState({ w: 0, h: 0 });
  const [draw] = useState(() => new Animated.Value(0)); // JS: SVG stroke
  useEffect(() => {
    if (reduce) draw.setValue(on ? 1 : 0);
    else Animated.timing(draw, { toValue: on ? 1 : 0, duration: on ? 420 : 200, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [on, draw, reduce]);
  const r = Math.max(0, Math.min(corner - 1, h / 2 - 1, w / 2 - 1));
  // Both strokes are half the outline long; the extra 1 keeps a resting dash fully out of sight.
  const half = w + h - 4 - 4 * r + Math.PI * r + 1;
  const stroke = {
    stroke: color,
    strokeWidth: 2,
    strokeDasharray: [half, half],
    strokeDashoffset: draw.interpolate({ inputRange: [0, 1], outputRange: [half, 0] }),
  };
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={styles.trace}
    >
      {w && h ? (
        <Svg width={w} height={h} fill="none">
          <AnimatedPath d={`M1 ${1 + r}A${r} ${r} 0 0 1 ${1 + r} 1H${w - 1 - r}A${r} ${r} 0 0 1 ${w - 1} ${1 + r}V${h - 1 - r}`} {...stroke} />
          <AnimatedPath d={`M1 ${1 + r}V${h - 1 - r}A${r} ${r} 0 0 0 ${1 + r} ${h - 1}H${w - 1 - r}A${r} ${r} 0 0 0 ${w - 1} ${h - 1 - r}`} {...stroke} />
        </Svg>
      ) : null}
    </View>
  );
}

type MessageTone = 'error' | 'success' | 'helper';

/** Helper / error / success line. Error and success slide up and fade in (only fade with Reduce Motion). */
function FieldMessage({
  text,
  tone,
  color,
  style,
  reduce,
}: {
  text: string;
  tone: MessageTone;
  color: string;
  style?: StyleProp<TextStyle>;
  reduce: boolean;
}) {
  const { font } = useKit();
  const [enter] = useState(() => new Animated.Value(tone === 'helper' ? 1 : 0)); // native
  useEffect(() => {
    if (tone === 'helper') return;
    if (reduce) Animated.timing(enter, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    else Animated.spring(enter, { toValue: 1, useNativeDriver: true, ...motion.snappy }).start();
  }, [tone, enter, reduce]);

  return (
    <Animated.View
      style={[
        styles.message,
        {
          opacity: enter.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 0 : 4, 0] }) }],
        },
      ]}
    >
      {tone === 'helper' ? null : (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={styles.messageIcon}>
          <Circle cx={12} cy={12} r={9.5} stroke={color} strokeWidth={1.8} />
          {tone === 'error' ? (
            <>
              <Path d="M12 7.5v5.25" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
              <Circle cx={12} cy={16.3} r={1.1} fill={color} />
            </>
          ) : (
            <Path d="M8 12.3l2.7 2.7 5.3-5.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          )}
        </Svg>
      )}
      <Text
        accessibilityLiveRegion="polite"
        style={[styles.helper, font.family ? { fontFamily: font.family } : null, { color }, style, tone !== 'helper' && { color }]}
      >
        {text}
      </Text>
    </Animated.View>
  );
}

/**
 * The user's field style as one object. Not StyleSheet.flatten: with TypeScript 6 its RN 0.88 signature
 * rejects a plain StyleProp<ViewStyle> once expo/types adds web-only keys to ViewStyle.
 */
function flattenView(style: StyleProp<ViewStyle>): ViewStyle {
  if (!style || typeof style !== 'object') return {};
  if (Array.isArray(style)) return Object.assign({}, ...style.map((s) => flattenView(s as StyleProp<ViewStyle>)));
  return style as ViewStyle;
}

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => alive && setReduce(r))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
  amount: { alignItems: 'center', alignSelf: 'stretch', gap: 4 },
  amountLabel: { fontSize: 14 },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  amountSuffix: { fontSize: 17, marginLeft: 6 },
  amountInput: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011, color: 'transparent', textAlign: 'center' },
  digitClip: { overflow: 'hidden' },
  digit: { fontWeight: '300', letterSpacing: -1, fontVariant: ['tabular-nums'], includeFontPadding: false },
  trace: { position: 'absolute', top: -1.5, left: -1.5, right: -1.5, bottom: -1.5 },
  field: { justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', flexGrow: 1 },
  input: { flex: 1, alignSelf: 'stretch', paddingVertical: 0, paddingHorizontal: 0 },
  affix: { fontWeight: '400' },
  prefix: { marginRight: 4 },
  suffix: { marginLeft: 6 },
  /** Only a sliver behind the label hides the border, so the notch works on any background. */
  notch: { position: 'absolute', left: 0, right: 0, top: '50%', height: 5, marginTop: -2.5 },
  notched: { maxWidth: '100%' },
  notchedOut: { marginLeft: -5 },
  labelWrap: { position: 'absolute', justifyContent: 'center', alignItems: 'flex-start', transformOrigin: 'left center' },
  label: { fontWeight: '400' },
  topLabel: { fontWeight: '400', marginBottom: 6, marginHorizontal: 2 },
  topLabelFlush: { marginHorizontal: 0 },
  left: { position: 'absolute', left: 14, top: 0, bottom: 0, justifyContent: 'center' },
  right: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  slot: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },
  baseLine: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2 },
  footer: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 6, marginHorizontal: 4 },
  footerFlush: { marginHorizontal: 0 },
  messageSlot: { flex: 1 },
  message: { flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
  messageIcon: { marginTop: 1.5 },
  helper: { flexShrink: 1, fontSize: 12.5, lineHeight: 17 },
  count: { fontSize: 12.5, lineHeight: 17, fontWeight: '400', fontVariant: ['tabular-nums'] },
});
