# Carousel Wallet

Added by [jeetvani](https://github.com/jeetvani) in [ExpoKit #8](https://github.com/ExpoKit/ExpoKit/pull/8).

Compare benefits one card at a time. The front card shows its estimated value and perk count. The pocket underneath shows the combined value of distinct offers across the wallet.

## Try the example

Use the [ExpoKit theme helpers](../../lib/kit/src/lib/kit.tsx) at `@/lib/kit` and install SVG support in your Expo app.

```sh
npx expo install react-native-svg
```

Copy [carousel-wallet.tsx](./src/components/ui/carousel-wallet.tsx) into your `@/components/ui` directory. The [demo](./demo.tsx) uses fictional cards.

```tsx
import { CarouselWallet } from '@/components/ui/carousel-wallet';

const cards = [
  { id: 'grove', label: 'Grove', last4: '1832', reward: '$12', perkCount: 2, color: '#b6ead6' },
  { id: 'orbit', label: 'Orbit Plus', last4: '7041', reward: '$25', perkCount: 4, color: '#c9c2ff' },
  { id: 'dawn', label: 'Dawn', last4: '2529', reward: '$8', perkCount: 1, color: '#ffdbad' },
];

export function Rewards() {
  return <CarouselWallet cards={cards} estimate="$37" pocketColor="#122c39" />;
}
```

Orbit Plus comes forward first because it has four perks. In this example Dawn's $8 offer is already included in Orbit Plus. The wallet shows $37 because only $12 and $25 are distinct. Calculate this in the app and pass the formatted result as `estimate`. Swiping changes the selected card and leaves that total in place.

## Selection

- Provide a stable, unique string `id` for each card. Set `defaultValue` for an initial choice, or pair `value` with `onValueChange` to control the selection from the parent.
- If the selected ID is missing, the first card with the highest `perkCount` appears. An empty list renders nothing.
- Swipe horizontally, tap an exposed edge or use the screen reader's increment and decrement actions. The stack loops with three or more cards.
- Change `estimateLabel` to describe the scope of the estimate. See the [full prop table](./item.json) for styling and privacy options.

## Privacy

Supply display data only. Pass just the last four digits as `last4` or omit them. The eye toggles both the visible and spoken amounts. Set `defaultHidden` to start masked. This display control does not protect data stored by the app.

## Verification checklist

- [ ] Try zero, one, two and three cards, then reorder the list with a card selected.
- [ ] Tap either edge and swipe across the seam. A short drag should return to the current card.
- [ ] Check that a vertical drag scrolls the containing screen.
- [ ] Toggle privacy, change cards and confirm both amounts stay hidden with VoiceOver or TalkBack.
- [ ] Test larger text, light and dark themes and Reduce Motion.
