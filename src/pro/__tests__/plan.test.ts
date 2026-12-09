import { defaultCourse } from '@/content';
import { GAMES } from '@/game/catalogue';
import { REVIEW_ID } from '@/progress/finish';
import { practiceIdFor } from '@/progress/mastery';

import { buildOffer, perMonth, trialDaysOf, type PackageLike } from '../offer';
import { FALLBACK_PRICES, FREE_UNITS, gameNeedsPro, needsPro, reviewNeedsPro, unitNeedsPro, unitOf, yearlySaving } from '../plan';

const setPro = (on: boolean) => {
  process.env.EXPO_PUBLIC_PRO_ENABLED = on ? 'true' : '';
};
beforeEach(() => setPro(true));
afterAll(() => setPro(false));

describe('with Pro switched off (version 1)', () => {
  it('locks nothing', () => {
    setPro(false);
    for (const u of course.units) {
      expect(unitNeedsPro(u.id)).toBe(false);
      for (const lesson of u.lessons) expect(needsPro(course, lesson.id)).toBe(false);
      if (u.checkpoint) expect(needsPro(course, u.checkpoint.id)).toBe(false);
    }
    expect(needsPro(course, REVIEW_ID)).toBe(false);
    expect(reviewNeedsPro()).toBe(false);
    for (const game of GAMES) expect(gameNeedsPro(game.id)).toBe(false);
  });
});

const course = defaultCourse;
const unit = (id: string) => course.units.find((u) => u.id === id)!;

describe('what is free and what needs Pro', () => {
  it('names units that exist', () => {
    for (const id of FREE_UNITS) expect(course.units.some((u) => u.id === id)).toBe(true);
  });

  it('keeps Start Here and First Formulas free, lessons, test and practice rounds alike', () => {
    for (const id of ['xl.u0', 'xl.u1']) {
      const u = unit(id);
      for (const lesson of u.lessons) {
        expect(needsPro(course, lesson.id)).toBe(false);
        expect(needsPro(course, practiceIdFor(lesson.id))).toBe(false);
      }
      if (u.checkpoint) expect(needsPro(course, u.checkpoint.id)).toBe(false);
    }
  });

  it('puts every later unit behind Pro', () => {
    for (const u of course.units.filter((x) => !FREE_UNITS.includes(x.id))) {
      for (const lesson of u.lessons) {
        expect(needsPro(course, lesson.id)).toBe(true);
        expect(needsPro(course, practiceIdFor(lesson.id))).toBe(true);
      }
      if (u.checkpoint) expect(needsPro(course, u.checkpoint.id)).toBe(true);
    }
  });

  it('puts the review round and every mini game behind Pro', () => {
    expect(needsPro(course, REVIEW_ID)).toBe(true);
    for (const game of GAMES) expect(gameNeedsPro(game.id)).toBe(true);
    expect(gameNeedsPro('grid')).toBe(true);
  });

  it('leaves unknown links to the lesson player', () => {
    expect(unitOf(course, 'nothing')).toBeNull();
    expect(needsPro(course, 'nothing')).toBe(false);
  });
});

const pkg = (price: number, priceString: string, product: Partial<PackageLike['product']> = {}): PackageLike => ({
  identifier: `$rc_${price}`,
  packageType: 'CUSTOM',
  product: { price, priceString, ...product },
});

describe('the offer on the paywall', () => {
  it('works out the yearly saving', () => {
    expect(yearlySaving(6.99, 39.99)).toBe(52);
    expect(yearlySaving(0, 10)).toBe(0);
  });

  it('shows the fallback prices until the store answers', () => {
    const offer = buildOffer(null, null);
    expect(offer.live).toBe(false);
    expect(offer.monthly.priceLabel).toBe(FALLBACK_PRICES.monthly.label);
    expect(offer.yearly.perMonthLabel).toBe('$3.33 / month');
    expect(offer.yearly.pkg).toBeNull();
  });

  it('uses the store’s own price strings and currency', () => {
    const offer = buildOffer(pkg(5.99, '5,99 €'), pkg(35.99, '35,99 €'));
    expect(offer.live).toBe(true);
    expect(offer.monthly.priceLabel).toBe('5,99 €');
    expect(offer.yearly.perMonthLabel).toBe('2.99 € / month');
    expect(offer.saving).toBe(50);
  });

  it('reads a free trial from iOS and from Google Play', () => {
    expect(trialDaysOf({ price: 1, priceString: '$1', introPrice: { price: 0, periodUnit: 'WEEK', periodNumberOfUnits: 1 } })).toBe(7);
    expect(trialDaysOf({ price: 1, priceString: '$1', introPrice: { price: 0.99, periodUnit: 'MONTH', periodNumberOfUnits: 1 } })).toBeNull();
    expect(trialDaysOf({ price: 1, priceString: '$1', defaultOption: { freePhase: { billingPeriod: { unit: 'DAY', value: 3 } } } })).toBe(3);
    expect(trialDaysOf({ price: 1, priceString: '$1' })).toBeNull();
  });

  it('keeps a price string it cannot read as it is', () => {
    expect(perMonth('free', 12)).toBe('1.00');
  });
});
