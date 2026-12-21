/* eslint-disable @typescript-eslint/no-require-imports -- Metro bundles images only through require() */
import { Asset } from 'expo-asset';
import { Platform, type ImageSourcePropType } from 'react-native';

// Our own generated backgrounds (no third-party art), as phones do it: bright waves for light mode, dark folds for dark mode.
const GRADIENTS = {
  'wave-blue': require('./gradients/wave-blue.webp'),
  'wave-sunrise': require('./gradients/wave-sunrise.webp'),
  'wave-mint': require('./gradients/wave-mint.webp'),
  'fold-slate': require('./gradients/fold-slate.webp'),
  'fold-graphite': require('./gradients/fold-graphite.webp'),
} as const;

export function gradient(name: keyof typeof GRADIENTS): ImageSourcePropType {
  const asset = GRADIENTS[name];
  return Platform.OS === 'web' ? { uri: Asset.fromModule(asset).uri } : asset;
}
