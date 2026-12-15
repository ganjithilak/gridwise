import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BadgeMedal } from '@/components/BadgeMedal';
import { Button } from '@/components/Button';
import { Panel, SectionLabel } from '@/components/Panel';
import { CELL_BLUE, CELL_COLOURS, Mascot } from '@/components/Mascot';
import { useAccount } from '@/cloud/auth';
import { startOver, useSyncStatus } from '@/cloud/sync';
import { defaultCourse } from '@/content';
import { useCourse } from '@/worlds';
import { WorldPicker } from '@/worlds/ui/WorldPicker';
import { GRID_LEVELS } from '@/game/gridMaster';
import { GAMES } from '@/game/catalogue';
import { clockTime } from '@/game/records';
import { GAME_LEVELS } from '@/game/speedTrial';
import { dayKey, shiftClock } from '@/lib/clock';
import { proEnabled } from '@/pro/plan';
import { useIsPro, useProStore } from '@/pro/store';
import { levelFor } from '@/progress/level';
import { allBadges } from '@/progress/badges';
import { NAME_LENGTH, PROFILE_COLOURS } from '@/progress/saved';
import { dataOf, useHydrated, useProgress } from '@/progress/store';
import { streakToday } from '@/progress/streak';
import { radius, space, type as typography, useTheme } from '@/theme';
import { usePrefs } from '@/world/prefs';
import { useWorld } from '@/world/store';
import { ScreenSky } from '@/world/ui/ScreenSky';
import { ThemePicker } from '@/world/ui/ThemePicker';

/**
 * Every badge there is, in the order they are usually earned. Grid Master's badge is listed
 * only once earned, while the game waits in the locked Advanced Arcade.
 */
const BADGES = allBadges(defaultCourse);
const ARCADE_BADGES = new Set(['grid:stars']);
/** How many finished lessons the list shows before "Show all". */
const SHORT_LIST = 5;
/** How many badges still to earn are shown before "Show all". */
const NEXT_BADGES = 3;

/** "Show all 23 badges" / "Show fewer", under a list that starts short. */
function ShowMore({ open, count, what, onPress, testID }: { open: boolean; count: number; what: string; onPress: () => void; testID: string }) {
  const c = useTheme();
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} hitSlop={6} style={styles.more}>
      <Text style={[typography.bodyStrong, { color: c.accent }]}>{open ? 'Show fewer' : `Show all ${count} ${what}`}</Text>
    </Pressable>
  );
}

/** Profile: how it is going, the two settings there are, and a way to start over. */
export default function ProfileScreen() {
  const course = useCourse();
  const { motion, setMotion } = usePrefs();
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const hydrated = useHydrated();
  const store = useProgress();
  const data = dataOf(store);
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  // Long lists start short: the latest lessons, and the badges earned plus the next few to earn.
  const [allLessons, setAllLessons] = useState(false);
  const [allBadges, setAllBadges] = useState(false);
  const moveTo = useWorld((s) => s.go);
  const openGames = () => moveTo(-1);
  const account = useAccount();
  const syncState = useSyncStatus((s) => s.state);
  /** The name as it is being typed. It is kept when the box is left, so spaces can be typed on the way. */
  const [draft, setDraft] = useState(data.profile.name);
  const [draftFor, setDraftFor] = useState(data.profile.name);
  if (draftFor !== data.profile.name) {
    // The saved name changed under the box: read from the device, tidied on saving, or cleared by starting over.
    setDraftFor(data.profile.name);
    setDraft(data.profile.name);
  }
  /** Bumped when the test clock is moved, so the numbers on screen are worked out again. */
  const [, setClockMoves] = useState(0);
  const today = dayKey();

  if (!hydrated) return <View style={[styles.screen, { backgroundColor: c.bg }]} />;

  const lessonsDone = Object.keys(data.finished).length;
  const level = levelFor(data.xp);
  const finished = course.units
    .flatMap((unit) => unit.lessons)
    .flatMap((lesson) => (data.finished[lesson.id] ? [{ lesson, record: data.finished[lesson.id] }] : []));
  const stats = [
    { label: 'XP', value: String(data.xp) },
    { label: 'Days in a row', value: String(streakToday(data.streak, today)) },
    { label: 'Best run of days', value: String(data.streak.best) },
    { label: 'Lessons done', value: String(lessonsDone) },
  ];
  const computer = data.profile.computer;
  const shownBadges = BADGES.filter((badge) => data.badges.includes(badge.id) || !ARCADE_BADGES.has(badge.id));
  const earnedCount = shownBadges.filter((badge) => data.badges.includes(badge.id)).length;
  const toEarn = shownBadges.filter((badge) => !data.badges.includes(badge.id)).slice(0, NEXT_BADGES);
  const badgesShort = shownBadges.filter((badge) => data.badges.includes(badge.id) || toEarn.includes(badge));

  return (
    <View style={[styles.screen, { backgroundColor: c.bg, paddingTop: insets.top + space.md }]}>
      <ScreenSky />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.column} showsVerticalScrollIndicator={false}>
        <Text style={[typography.title, { color: c.ink }]}>Profile</Text>

        {/* Who they are in the app: a name, and the colour of their Cell. */}
        <Panel style={styles.card} testID="profile-card">
          <View style={styles.who}>
            <Mascot expression="happy" size={56} />
            <View style={styles.words}>
              <SectionLabel>Your name</SectionLabel>
              <TextInput
                testID="profile-name"
                accessibilityLabel="Your name"
                value={draft}
                onChangeText={setDraft}
                onBlur={() => store.setName(draft)}
                onSubmitEditing={() => store.setName(draft)}
                placeholder="What should we call you?"
                placeholderTextColor={c.inkFaint}
                maxLength={NAME_LENGTH}
                autoCorrect={false}
                returnKeyType="done"
                style={[styles.name, { color: c.ink, borderColor: c.outline, backgroundColor: c.bg }]}
              />
              <Text style={[typography.small, { color: c.inkSoft }]}>
                Level {level.level} · {level.into} of {level.needed} XP to the next
              </Text>
            </View>
          </View>
          <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel="The colour of Cell">
            {PROFILE_COLOURS.map((colour) => {
              const on = data.profile.colour === colour;
              const fill = (CELL_COLOURS[colour] ?? CELL_BLUE).body;
              return (
                <Pressable
                  key={colour}
                  testID={`colour-${colour}`}
                  accessibilityRole="radio"
                  accessibilityLabel={CELL_COLOURS[colour]?.name ?? 'Blue'}
                  accessibilityState={{ checked: on }}
                  aria-checked={on}
                  onPress={() => store.setColour(colour)}
                  style={[styles.swatch, { borderColor: on ? c.ink : 'transparent' }]}
                >
                  <View style={[styles.swatchFill, { backgroundColor: fill }]} />
                </Pressable>
              );
            })}
          </View>
        </Panel>

        {account.status === 'signedOut' || account.status === 'signedIn' ? (
          <Panel style={styles.setting} testID="account-panel" onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Account">
            <View style={styles.words}>
              <Text style={[typography.bodyStrong, { color: c.ink }]}>{account.status === 'signedIn' ? (account.email ?? 'Signed in') : 'Save your progress'}</Text>
              <Text style={[typography.small, { color: c.inkSoft }]}>
                {account.status === 'signedIn'
                  ? syncState === 'offline'
                    ? 'Offline. Saved on this phone for now.'
                    : 'Saved to your account, on every phone you sign in on.'
                  : 'Sign in so a new phone, or a reinstall, never loses your progress.'}
              </Text>
            </View>
          </Panel>
        ) : null}

        <View style={styles.stats}>
          {stats.map((stat) => (
            <Panel key={stat.label} style={styles.stat}>
              <Text style={[styles.statValue, { color: c.ink }]}>{stat.value}</Text>
              <Text style={[typography.label, { color: c.inkSoft }]}>{stat.label.toUpperCase()}</Text>
            </Panel>
          ))}
        </View>

        <SectionLabel>Lessons done</SectionLabel>
        <Panel style={styles.card} testID="lessons-done">
          {finished.length === 0 ? (
            <Text style={[typography.small, { color: c.inkSoft }]}>None yet. Each lesson you finish is listed here with your best score.</Text>
          ) : (
            (allLessons ? finished : finished.slice(-SHORT_LIST)).map(({ lesson, record }) => (
              <View key={lesson.id} style={styles.line} testID={`done-${lesson.id}`}>
                <Text style={[typography.body, styles.words, { color: c.ink }]} numberOfLines={2}>
                  {lesson.title}
                </Text>
                <Text style={[typography.small, { color: c.inkSoft }]}>
                  {record.bestFirstTry} of {record.scored} first try
                </Text>
              </View>
            ))
          )}
          {finished.length > SHORT_LIST ? (
            <ShowMore testID="lessons-more" open={allLessons} count={finished.length} what="lessons" onPress={() => setAllLessons(!allLessons)} />
          ) : null}
        </Panel>

        <SectionLabel>Game results</SectionLabel>
        <Panel style={styles.card} testID="game-results">
          {[
            ...GAMES.filter((g) => g.id !== 'trial').map((g) => ({ id: g.id, name: g.title })),
            ...GAME_LEVELS.map((gameLevel, i) => ({ id: gameLevel.id, name: `Speed Trial ${i + 1}: ${gameLevel.title}` })),
            // Grid Master is locked in the Advanced Arcade: only levels already played are listed, so no results are lost.
            ...GRID_LEVELS.map((gridLevel, i) => ({ id: gridLevel.id, name: `Grid Master ${i + 1}: ${gridLevel.title}` })).filter(
              (gridLevel) => data.game.levels[gridLevel.id] !== undefined,
            ),
          ]
            // Only what has been played: a list of "Not played" lines told the learner nothing.
            .filter((gameLevel) => data.game.levels[gameLevel.id] !== undefined)
            .map((gameLevel) => {
            const record = data.game.levels[gameLevel.id];
            return (
              <View key={gameLevel.id} style={styles.line}>
                <Text style={[typography.body, styles.words, { color: record ? c.ink : c.inkSoft }]} numberOfLines={2}>
                  {gameLevel.name}
                </Text>
                <Text style={[typography.small, { color: record ? c.spark : c.inkSoft, fontWeight: record ? '700' : '400' }]}>
                  {record ? `${'★'.repeat(record.bestStars)}  ${record.bestAccuracy !== undefined ? `${record.bestAccuracy}%` : clockTime(record.bestMs)}` : 'Not played'}
                </Text>
              </View>
            );
          })}
          {Object.keys(data.game.levels).length === 0 ? (
            <Text style={[typography.small, { color: c.inkSoft }]}>No games played yet. Your best result in each one is kept here.</Text>
          ) : null}
          <View style={styles.gameButtons}>
            <Button testID="profile-play" kind="quiet" label="Open Games" onPress={openGames} style={styles.half} />
            {/* Grid Master is in the locked Advanced Arcade; levels already played stay listed above. */}
          </View>
        </Panel>

        <SectionLabel>{`Badges · ${earnedCount} of ${shownBadges.length}`}</SectionLabel>
        <View style={styles.badges}>
          {(allBadges ? shownBadges : badgesShort).map((badge) => {
            const earned = data.badges.includes(badge.id);
            return (
              <Panel
                key={badge.id}
                testID={`badge-${badge.id}`}
                accessibilityLabel={`${badge.name}. ${earned ? 'Earned' : badge.how}`}
                glow={earned}
                dashed={!earned}
                style={[styles.badge, !earned && styles.unearned]}
              >
                <BadgeMedal id={badge.id} earned={earned} size={40} />
                <View style={styles.words}>
                  <Text style={[typography.bodyStrong, { color: earned ? c.ink : c.inkSoft }]}>{badge.name}</Text>
                  <Text style={[typography.small, { color: c.inkSoft }]}>{earned ? 'Earned' : badge.how}</Text>
                </View>
              </Panel>
            );
          })}
          <ShowMore testID="badges-more" open={allBadges} count={shownBadges.length} what="badges" onPress={() => setAllBadges(!allBadges)} />
        </View>

        {proEnabled() ? (
          <>
            <SectionLabel>Gridwise Pro</SectionLabel>
            <ProCard onOpen={() => router.push('/paywall')} />
          </>
        ) : null}

        <SectionLabel>Settings</SectionLabel>
        <Panel style={styles.setting}>
          <View style={styles.words}>
            <Text style={[typography.bodyStrong, { color: c.ink }]}>Sound and vibration</Text>
            <Text style={[typography.small, { color: c.inkSoft }]}>A small buzz and chime for right and wrong answers</Text>
          </View>
          <Choice
            testID="setting-feedback"
            options={[
              { label: 'On', on: data.profile.feedback, onPress: () => store.setFeedback(true) },
              { label: 'Off', on: !data.profile.feedback, onPress: () => store.setFeedback(false) },
            ]}
          />
        </Panel>
        <Panel style={styles.setting}>
          <View style={styles.words}>
            <Text style={[typography.bodyStrong, { color: c.ink }]}>My computer</Text>
            <Text style={[typography.small, { color: c.inkSoft }]}>Shortcuts are shown with Ctrl on Windows and Cmd on a Mac</Text>
          </View>
          <Choice
            testID="setting-computer"
            options={[
              { label: 'Windows', on: computer === 'win', onPress: () => store.setComputer('win') },
              { label: 'Mac', on: computer === 'mac', onPress: () => store.setComputer('mac') },
            ]}
          />
        </Panel>

        <Panel style={styles.setting}>
          <View style={styles.words}>
            <Text style={[typography.bodyStrong, { color: c.ink }]}>Look</Text>
            <Text style={[typography.small, { color: c.inkSoft }]}>Dark is the app&apos;s own look. Auto follows your phone.</Text>
          </View>
          <Choice
            testID="setting-look"
            options={[
              { label: 'Dark', on: data.profile.look === 'dark', onPress: () => store.setLook('dark') },
              { label: 'Light', on: data.profile.look === 'light', onPress: () => store.setLook('light') },
              { label: 'Auto', on: data.profile.look === 'auto', onPress: () => store.setLook('auto') },
            ]}
          />
        </Panel>

        <Panel style={styles.setting}>
          <View style={styles.words}>
            <Text style={[typography.bodyStrong, { color: c.ink }]}>World</Text>
            <Text style={[typography.small, { color: c.inkSoft }]}>Where your lessons are set. The place and every sheet change; your progress comes with you.</Text>
          </View>
          <WorldPicker />
        </Panel>

        <Panel style={styles.setting}>
          <View style={styles.words}>
            <Text style={[typography.bodyStrong, { color: c.ink }]}>Theme</Text>
            <Text style={[typography.small, { color: c.inkSoft }]}>The light and the season. The world, its sky and every screen of the app change together.</Text>
          </View>
          <ThemePicker />
        </Panel>

        <Panel style={styles.setting}>
          <View style={styles.words}>
            <Text style={[typography.bodyStrong, { color: c.ink }]}>Transitions</Text>
            <Text style={[typography.small, { color: c.inkSoft }]}>The move from the world into a lesson and back. Reduced is a quick fade; Off goes straight there.</Text>
          </View>
          <Choice
            testID="setting-motion"
            options={[
              { label: 'Full', on: motion === 'full', onPress: () => setMotion('full') },
              { label: 'Reduced', on: motion === 'reduced', onPress: () => setMotion('reduced') },
              { label: 'Off', on: motion === 'off', onPress: () => setMotion('off') },
            ]}
          />
        </Panel>

        <Button testID="profile-tour" kind="secondary" label="Take the tour of the app again" onPress={() => router.push('/tour')} />

        <SectionLabel>About</SectionLabel>
        <Panel style={styles.about}>
          <Text style={[typography.small, { color: c.inkSoft }]}>
            Gridwise {Constants.expoConfig?.version ?? ''}. No ads and no tracking. An account is optional: without one, your progress stays on this phone.
          </Text>
          <Button testID="profile-support" kind="quiet" label="Help and support" onPress={() => router.push('/support')} />
          <Button testID="profile-privacy" kind="quiet" label="Privacy policy" onPress={() => router.push('/privacy')} />
        </Panel>

        {confirming ? (
          <View style={[styles.confirm, { backgroundColor: c.badSoft }]}>
            <Text style={[typography.body, { color: c.ink }]}>
              This clears every lesson, your XP, your streak and your badges{account.status === 'signedIn' ? ', on every phone signed in to your account' : ''}. It cannot be
              undone.
            </Text>
            <View style={styles.confirmButtons}>
              <Button kind="secondary" label="Keep my progress" onPress={() => setConfirming(false)} style={styles.half} />
              <Button
                testID="reset-confirm"
                label="Clear it all"
                onPress={() => {
                  void startOver();
                  setConfirming(false);
                }}
                style={styles.half}
              />
            </View>
          </View>
        ) : (
          <Button testID="reset" kind="quiet" label="Start over from the beginning" onPress={() => setConfirming(true)} />
        )}

        {__DEV__ ? (
          // For testing streaks without waiting until tomorrow. Not part of a released build.
          <Button
            testID="skip-day"
            kind="quiet"
            label={`Testing: jump to tomorrow (it is ${today})`}
            onPress={() => {
              shiftClock(86_400_000);
              setClockMoves((n) => n + 1);
            }}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

interface ChoiceProps {
  testID: string;
  options: { label: string; on: boolean; onPress: () => void }[];
}

/** Two or three buttons side by side, of which one is chosen. */
function Choice({ testID, options }: ChoiceProps) {
  const c = useTheme();
  return (
    <View style={[styles.choice, { borderColor: c.outline }]} testID={testID}>
      {options.map((option) => (
        <Pressable
          key={option.label}
          accessibilityRole="radio"
          accessibilityLabel={option.label}
          accessibilityState={{ checked: option.on }}
          aria-checked={option.on}
          onPress={option.onPress}
          style={[styles.option, { backgroundColor: option.on ? c.accent : 'transparent' }]}
        >
          <Text style={[styles.optionText, { color: option.on ? c.onAccent : c.ink }]}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Whether Pro is on, and the way to get it, manage it or restore it. */
function ProCard({ onOpen }: { onOpen: () => void }) {
  const c = useTheme();
  const pro = useIsPro();
  const state = useProStore((s) => s.pro);
  const ends = state.expires ? new Date(state.expires).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  const detail = !pro
    ? 'Start Here and First Formulas are free. Pro opens every unit, all the games and practice rounds.'
    : state.trial && ends
      ? `Free trial until ${ends}.`
      : ends
        ? `Renews or ends on ${ends}.`
        : 'Every unit, game and practice round is open.';
  return (
    <Panel testID="profile-pro" glow={!pro} onPress={onOpen} accessibilityLabel={`Gridwise Pro. ${pro ? 'On' : 'Off'}. ${detail}`} style={styles.setting}>
      <View style={styles.words}>
        <Text style={[typography.bodyStrong, { color: c.ink }]}>{pro ? 'Gridwise Pro is on' : 'Get Gridwise Pro'}</Text>
        <Text style={[typography.small, { color: c.inkSoft }]}>{detail}</Text>
      </View>
      <Text style={[typography.bodyStrong, { color: c.spark }]}>{pro ? 'Manage ▸' : 'See plans ▸'}</Text>
    </Panel>
  );
}

const styles = StyleSheet.create({
  more: { alignSelf: 'center', minHeight: 40, justifyContent: 'center', paddingHorizontal: space.md },
  about: { padding: space.md, gap: space.sm },
  screen: { flex: 1, alignItems: 'center' },
  scroll: { flex: 1, width: '100%' },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  stat: { flexGrow: 1, flexBasis: '45%', paddingVertical: space.md, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 22, fontWeight: '800' },
  badges: { gap: space.sm },
  badge: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  unearned: { opacity: 0.78 },
  words: { flex: 1, gap: 1 },
  card: { padding: space.md, gap: space.sm },
  who: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  name: { minHeight: 44, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 10, fontSize: 16, fontWeight: '600', marginVertical: 2 },
  swatches: { flexDirection: 'row', gap: space.sm },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatchFill: { width: 28, height: 28, borderRadius: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 28 },
  gameButtons: { flexDirection: 'row', gap: space.sm },
  setting: { padding: space.md, gap: space.md },
  choice: { flexDirection: 'row', borderWidth: 1, borderRadius: 999, overflow: 'hidden' },
  option: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', userSelect: 'none' },
  optionText: { fontSize: 15, fontWeight: '700' },
  confirm: { borderRadius: radius.md, padding: space.md, gap: space.md },
  confirmButtons: { flexDirection: 'row', gap: space.sm },
  half: { flex: 1 },
});
