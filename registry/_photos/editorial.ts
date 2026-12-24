/* eslint-disable @typescript-eslint/no-require-imports -- Metro bundles images only through require() */
import { Asset } from 'expo-asset';
import { Platform, type ImageSourcePropType } from 'react-native';

// Original photography, bundled for offline previews. See editorial/credits.json.
const EDITORIAL = {
  'ink-iris': require('./editorial/ink-iris.webp'),
  'rose-dune': require('./editorial/rose-dune.webp'),
  'luna-dust': require('./editorial/luna-dust.webp'),
  'tide-print': require('./editorial/tide-print.webp'),

  'alpine-dusk': require('./editorial/alpine-dusk.webp'),
  'alpine-lake': require('./editorial/alpine-lake.webp'),
  'mountain-trail': require('./editorial/mountain-trail.webp'),
  'fjord-film': require('./editorial/fjord-film.webp'),
  'rocky-shore': require('./editorial/rocky-shore.webp'),
  'sea-pool': require('./editorial/sea-pool.webp'),
  'lisbon-tram': require('./editorial/lisbon-tram.webp'),
  'manarola': require('./editorial/manarola.webp'),
  'kyoto-night': require('./editorial/kyoto-night.webp'),
  'kyoto-film': require('./editorial/kyoto-film.webp'),
  'coffee-daisies': require('./editorial/coffee-daisies.webp'),
  'flowers-coffee': require('./editorial/flowers-coffee.webp'),
  'camera-flatlay': require('./editorial/camera-flatlay.webp'),
  'camera-portrait': require('./editorial/camera-portrait.webp'),
  'concrete-shadows': require('./editorial/concrete-shadows.webp'),
  'wall-shadows': require('./editorial/wall-shadows.webp'),
  'cookies': require('./editorial/cookies.webp'),
  'film-rolls': require('./editorial/film-rolls.webp'),
  'pink-meadow': require('./editorial/pink-meadow.webp'),
  'flowers-on-film': require('./editorial/flowers-on-film.webp'),
  'tulip-garden': require('./editorial/tulip-garden.webp'),
  'hill-houses': require('./editorial/hill-houses.webp'),
  'pink-clouds': require('./editorial/pink-clouds.webp'),
  'ferris-wheel': require('./editorial/ferris-wheel.webp'),
  'swing-carousel': require('./editorial/swing-carousel.webp'),
  'pink-haze': require('./editorial/pink-haze.webp'),
  'blue-bloom': require('./editorial/blue-bloom.webp'),
  'soft-blossoms': require('./editorial/soft-blossoms.webp'),
  'pastel-pop': require('./editorial/pastel-pop.webp'),
  'pop-mango': require('./editorial/pop-mango.webp'),
  'pop-berry': require('./editorial/pop-berry.webp'),
  'blossom-sky': require('./editorial/blossom-sky.webp'),
  'pink-villa': require('./editorial/pink-villa.webp'),
} satisfies Record<string, number>;

type EditorialPhotoName = keyof typeof EDITORIAL;

export function editorialPhoto(name: EditorialPhotoName, _width?: number, _height?: number): ImageSourcePropType {
  const asset = EDITORIAL[name];
  return Platform.OS === 'web' ? { uri: Asset.fromModule(asset).uri } : asset;
}

export function editorialPhotoUri(name: EditorialPhotoName, _width?: number, _height?: number): string {
  return Asset.fromModule(EDITORIAL[name]).uri;
}
