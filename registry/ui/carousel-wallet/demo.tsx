import { CarouselWallet } from '@/components/ui/carousel-wallet';

const cards = [
  { id: 'grove', label: 'Grove', last4: '1832', reward: '$12', perkCount: 2, color: '#b6ead6' },
  { id: 'orbit', label: 'Orbit Plus', last4: '7041', reward: '$25', perkCount: 4, color: '#c9c2ff' },
  { id: 'dawn', label: 'Dawn', last4: '2529', reward: '$8', perkCount: 1, color: '#ffdbad' },
];

export function Rewards() {
  return <CarouselWallet cards={cards} estimate="$37" pocketColor="#122c39" />;
}
