import { useColorScheme } from 'react-native';

import { useProgress } from '@/progress/store';

import { LOOKS } from '@/world/looks';
import { usePrefs } from '@/world/prefs';

import { dark, light, type Palette } from './tokens';

export * from './tokens';

/**
 * The colours to draw with. The app's own look is the dark one (the world theme's own colours, or navy for Classic Farm); the learner can
 * switch to the light one, or have it follow their phone, on the Profile screen.
 */
export function useTheme(): Palette {
  const look = useProgress((s) => s.profile.look);
  const phone = useColorScheme();
  // The app's own (dark) look follows the world theme: each painted theme has its own, navy for Classic Farm.
  const theme = usePrefs((s) => s.theme);
  const own = theme === 'classic' ? dark : LOOKS[theme].ui;
  if (look === 'light') return light;
  if (look === 'auto') return phone === 'dark' ? own : light;
  return own;
}
