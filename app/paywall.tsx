import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { track } from '@/analytics';
import { Mascot } from '@/components/Mascot';
import { Panel, SectionLabel } from '@/components/Panel';
import { GAMES } from '@/game/catalogue';
import { lessonIdOf, isPracticeId } from '@/progress/mastery';
import { REVIEW_ID } from '@/progress/finish';
import type { Plan, PlanId } from '@/pro/offer';
import { LEGAL, proEnabled } from '@/pro/plan';
import { useIsPro, useProStore } from '@/pro/store';
import { space, type as typography, useTheme } from '@/theme';
import { currentCourse, useWorldId, WORLDS } from '@/worlds';
import { display, GOLD, GoldButton, GoldLink, tagStyle } from '@/world/ui/Gold';
import { ScreenSky } from '@/world/ui/ScreenSky';

/** What the learner tapped to get here, in words: "IF", "the Make It Think test", "Match Pairs". */
function whatWasTapped(from: string | undefined): string | null {
  if (!from) return null;
  if (from === REVIEW_ID) return 'Practice rounds';
  const game = GAMES.find((g) => g.id === from);
  if (game) return game.title;
  if (from === 'grid') return 'Grid Master';
  const id = isPracticeId(from) ? lessonIdOf(from) : from;
  // In the learner's world's words: "Welcome to Ironbark Yard", not the farm's.
  for (const unit of currentCourse().units) {
    if (unit.checkpoint?.id === id) return `The “${unit.title}” test`;
    const lesson = unit.lessons.find((l) => l.id === id);
    if (lesson) return `“${lesson.title}”`;
  }
  return null;
}

/** Where to go once Pro is open: straight into what was tapped. */
function destination(from: string | undefined): { pathname: string; params?: Record<string, string> } | null {
  if (!from) return null;
  const game = GAMES.find((g) => g.id === from);
  if (game) return { pathname: game.path };
  if (from === 'grid') return { pathname: '/grid-master' };
  return whatWasTapped(from) ? { pathname: '/lesson/[lessonId]', params: { lessonId: from } } : null;
}

const BENEFITS: { mark: string; title: string; detail: string }[] = [
  { mark: 'fx', title: 'Every unit', detail: 'IF, COUNTIF, XLOOKUP, sorting, formats and two real projects.' },
  { mark: '⇄', title: 'All the mini games', detail: 'Match Pairs, Cell Hunt, Speed Trial, Formula Builder and more.' },
  { mark: '↻', title: 'Practice that remembers', detail: 'Short rounds that bring back exactly what you missed.' },
  { mark: '✦', title: 'New lessons as they grow', detail: 'Every lesson added later comes with it.' },
];

/**
 * Gridwise Pro: the paywall. Opened from anything that needs Pro, and from Profile. In the
 * world's own look: dusk sky, gold edges, the display face, Cell cheering.
 */
export default function PaywallScreen() {
  // Version 1 ships free: with Pro switched off there is no paywall to show.
  if (!proEnabled()) return <Redirect href="/" />;
  return <Paywall />;
}

function Paywall() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const pro = useIsPro();
  const world = useWorldId();
  const onFarm = world === 'farm';
  const place = WORLDS[world].place.toLowerCase();
  const { offer, canBuy, status, error, devPro, start, buy, restore, setDevPro, pro: state } = useProStore();
  const [chosen, setChosen] = useState<PlanId>('yearly');

  const source = from ?? 'direct';
  useEffect(() => {
    track('paywall_view', { source });
  }, [source]);

  // Prices may have failed to load at launch (offline); ask again when the paywall opens.
  useEffect(() => {
    if (!offer.live) void start();
  }, [offer.live, start]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const carryOn = () => {
    const to = destination(from);
    if (to) router.replace(to as never);
    else close();
  };

  const tapped = whatWasTapped(from);
  const plan = offer[chosen];
  const busy = status === 'buying' || status === 'restoring';
  const trial = plan.trialDays;
  const per = chosen === 'yearly' ? 'a year' : 'a month';
  const cta = !canBuy ? 'Coming soon' : status === 'buying' ? 'Opening the store…' : trial ? `Start my ${trial}-day free trial` : `Get Pro for ${plan.priceLabel} ${per}`;

  const onBuy = async () => {
    const product_id = (plan.pkg as { product?: { identifier?: string } } | null)?.product?.identifier ?? chosen;
    track('purchase_start', { product_id, source });
    const result = await buy(chosen);
    if (result === 'bought') {
      track('purchase_complete', { product_id, source, price: plan.price, trial: trial !== null });
      carryOn();
    } else {
      track('purchase_fail', { product_id, source, reason: result === 'cancelled' ? 'cancelled' : 'error', message: useProStore.getState().error ?? undefined });
    }
  };
  const onRestore = async () => {
    const restored = await restore();
    track('purchase_restore', { restored });
    if (restored) carryOn();
  };

  return (
    <View style={[styles.screen, { backgroundColor: c.bg }]}>
      <ScreenSky />
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.column, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.xl }]} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <Pressable testID="paywall-close" accessibilityRole="button" accessibilityLabel="Not now" onPress={close} hitSlop={10} style={[styles.close, { borderColor: GOLD.edge }]}>
            <Text style={[styles.closeText, { color: c.ink }]}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Mascot expression="cheering" size={76} />
          <Text style={[tagStyle, { color: GOLD.tag }]}>GRIDWISE PRO</Text>
          <Text style={[display, styles.title, { color: c.ink }]}>{onFarm ? (pro ? 'You have the whole farm' : 'Grow the whole farm') : pro ? `You have all of ${WORLDS[world].name}` : `Open all of ${WORLDS[world].name}`}</Text>
          <Text style={[typography.body, styles.centre, { color: c.inkSoft }]}>
            {pro
              ? 'Every unit, game and practice round is open. Thank you for backing Gridwise.'
              : tapped
                ? `${tapped} is part of Gridwise Pro. Start Here and First Formulas stay free, always.`
                : 'Start Here and First Formulas are free. Pro opens everything after them.'}
          </Text>
        </View>

        <View style={styles.list}>
          {BENEFITS.map((b) => (
            <View key={b.title} style={styles.benefit}>
              <View style={[styles.emblem, { borderColor: c.accent, backgroundColor: c.accentSoft }]}>
                <Text style={[styles.emblemText, { color: c.accent }]}>{b.mark}</Text>
              </View>
              <View style={styles.words}>
                <Text style={[typography.bodyStrong, { color: c.ink }]}>{b.title}</Text>
                <Text style={[typography.small, { color: c.inkSoft }]}>{b.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {pro ? (
          <View style={styles.actions}>
            <GoldButton testID="paywall-done" label={tapped ? `Open ${tapped}` : `Back to the ${place}`} onPress={carryOn} />
            {state.manageUrl ? <GoldLink tone="dark" label="Manage subscription" onPress={() => Linking.openURL(state.manageUrl!)} /> : null}
          </View>
        ) : (
          <>
            <SectionLabel>Choose a plan</SectionLabel>
            <View style={styles.plans}>
              <PlanCard plan={offer.yearly} selected={chosen === 'yearly'} onPress={() => setChosen('yearly')} badge={offer.saving > 0 ? `BEST VALUE · SAVE ${offer.saving}%` : 'BEST VALUE'} />
              <PlanCard plan={offer.monthly} selected={chosen === 'monthly'} onPress={() => setChosen('monthly')} />
            </View>

            <Text testID="paywall-terms" style={[typography.small, styles.centre, { color: c.inkSoft }]}>
              {trial
                ? `${trial} days free, then ${plan.priceLabel} ${per}. Cancel any time before the trial ends and you pay nothing.`
                : `${plan.priceLabel} ${per}. Renews until you cancel.`}
            </Text>

            <View style={styles.actions}>
              <GoldButton testID="paywall-buy" label={cta} onPress={onBuy} disabled={!canBuy || busy} arrow={canBuy && !busy} />
              {error ? <Text style={[typography.small, styles.centre, { color: c.bad }]}>{error}</Text> : null}
              {!canBuy ? (
                <Text style={[typography.small, styles.centre, { color: c.inkFaint }]}>Subscriptions are not switched on in this version yet.</Text>
              ) : null}
              {/* The stores can restore; on the web a subscription belongs to the browser it was bought in. */}
              {Platform.OS !== 'web' ? (
                <GoldLink testID="paywall-restore" tone="dark" label={status === 'restoring' ? 'Looking for your purchase…' : 'Restore purchases'} onPress={onRestore} />
              ) : null}
              {__DEV__ ? (
                <GoldLink testID="paywall-dev" tone="dark" label={devPro ? 'Development: turn pretend Pro off' : 'Development: pretend to have Pro'} onPress={() => setDevPro(!devPro)} />
              ) : null}
            </View>

            <Text style={[styles.fine, { color: c.inkFaint }]}>
              {Platform.OS === 'web'
                ? 'Payment is taken securely by Stripe. The subscription renews automatically until you cancel it from the link in your receipt email.'
                : `Payment is charged to your ${Platform.OS === 'ios' ? 'Apple ID' : 'Google Play account'}. The subscription renews automatically unless it is cancelled at least 24 hours before the end of the period, in your ${Platform.OS === 'ios' ? 'App Store account settings' : 'Google Play subscriptions'}.`}
            </Text>
          </>
        )}

        <View style={styles.legal}>
          <GoldLink tone="dark" label="Terms of use" onPress={() => Linking.openURL(LEGAL.terms)} />
          <Text style={{ color: c.inkFaint }}>·</Text>
          <GoldLink tone="dark" label="Privacy policy" onPress={() => Linking.openURL(LEGAL.privacy)} />
        </View>
      </ScrollView>
    </View>
  );
}

function PlanCard({ plan, selected, onPress, badge }: { plan: Plan; selected: boolean; onPress: () => void; badge?: string }) {
  const c = useTheme();
  const name = plan.id === 'yearly' ? 'Yearly' : 'Monthly';
  const per = plan.id === 'yearly' ? '/ year' : '/ month';
  return (
    <Panel
      testID={`plan-${plan.id}`}
      glow={selected}
      onPress={onPress}
      accessibilityLabel={`${name}, ${plan.priceLabel} ${per}${plan.trialDays ? `, ${plan.trialDays} days free` : ''}${selected ? ', chosen' : ''}`}
      style={[styles.plan, selected && { borderColor: GOLD.edge, borderWidth: 2 }]}
    >
      {badge ? (
        <View style={[styles.badge, { backgroundColor: GOLD.tag }]}>
          <Text style={[tagStyle, styles.badgeText]}>{badge}</Text>
        </View>
      ) : null}
      <View style={styles.planRow}>
        <View style={[styles.radio, { borderColor: selected ? GOLD.edge : c.outline }]}>{selected ? <View style={[styles.dot, { backgroundColor: GOLD.edge }]} /> : null}</View>
        <View style={styles.words}>
          <Text style={[typography.heading, { color: c.ink }]}>{name}</Text>
          {plan.trialDays ? <Text style={[typography.small, { color: c.spark }]}>{plan.trialDays} days free</Text> : null}
        </View>
        <View style={styles.price}>
          <Text style={[typography.heading, { color: c.ink }]}>
            {plan.priceLabel}
            <Text style={[typography.small, { color: c.inkSoft }]}> {per}</Text>
          </Text>
          {plan.perMonthLabel ? <Text style={[typography.small, { color: c.inkSoft }]}>{plan.perMonthLabel}</Text> : null}
        </View>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  scroll: { flex: 1, width: '100%', maxWidth: 520 },
  column: { paddingHorizontal: space.lg, gap: space.md },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  close: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,230,160,0.10)' },
  closeText: { fontSize: 15, fontWeight: '800' },
  hero: { alignItems: 'center', gap: space.sm, marginBottom: space.sm },
  title: { fontSize: 30, lineHeight: 36, textAlign: 'center' },
  centre: { textAlign: 'center' },
  list: { gap: space.md, marginVertical: space.sm },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  emblem: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emblemText: { fontSize: 14, fontWeight: '800' },
  words: { flex: 1, gap: 1 },
  plans: { gap: space.sm, marginTop: space.xs },
  plan: { padding: space.md, paddingTop: space.md },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  price: { alignItems: 'flex-end' },
  badge: { position: 'absolute', top: -10, right: 14, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { color: GOLD.ink, fontSize: 10 },
  actions: { gap: space.xs, marginTop: space.sm },
  fine: { fontSize: 11.5, lineHeight: 16, textAlign: 'center' },
  legal: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.sm },
});
