import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { dataOf, useHydrated, useProgress } from '@/progress/store';
import { useTheme } from '@/theme';
import { usePrefs, usePrefsHydrated } from '@/world/prefs';
import { World } from '@/world/World';
import { WORLD_IDS } from '@/worlds';
import { ChooseWorld } from '@/worlds/ui/ChooseWorld';

/**
 * Home: the world (Creative Direction V2). The farm in the middle, the roots below it, Cell's
 * sky above, Games to the left and Profile to the right. See `docs/creative-direction-v2.md`.
 */
export default function HomeScreen() {
  const c = useTheme();
  const hydrated = useHydrated();
  const prefsRead = usePrefsHydrated();
  const worldAsked = usePrefs((s) => s.worldAsked);
  const markWorldAsked = usePrefs((s) => s.markWorldAsked);
  const store = useProgress();
  const data = dataOf(store);

  // Saved progress is read in the first moment after launch; nothing is decided before then.
  if (!hydrated || !prefsRead) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  // First launch: one question, then straight into a lesson.
  if (data.profile.level === null) return <Redirect href="/welcome" />;
  // Someone who was learning before there were worlds to choose from is asked once.
  if (!worldAsked && WORLD_IDS.length > 1) return <ChooseWorld returning onDone={markWorldAsked} />;
  return <World />;
}
