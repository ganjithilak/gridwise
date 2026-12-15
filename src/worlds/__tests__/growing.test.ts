import { STAGES } from '@/lessons/types';
import { GROWING } from '@/world/Growing';

import { GROWING_WORDS } from '../growing';
import { WORLD_IDS } from '../ids';

describe('what grows in each world', () => {
  it.each(WORLD_IDS)('%s has words for the bottom bar, the map and the tour', (id) => {
    const words = GROWING_WORDS[id];
    expect(words.below.length).toBeLessThanOrEqual(8);
    expect(words.stages.roots).toBe(words.below);
    for (const stage of STAGES) expect(words.stages[stage].length).toBeGreaterThan(2);
    expect(words.tour.title).toMatch(/^From \w+ to \w+$/);
    expect(words.tour.words).not.toMatch(/!/);
  });

  it.each(WORLD_IDS.filter((id) => id !== 'farm'))('%s grows something that is not a plant', (id) => {
    expect(GROWING[id as Exclude<(typeof WORLD_IDS)[number], 'farm'>]).toBeDefined();
    const words = GROWING_WORDS[id];
    const said = [words.thing, words.below, ...Object.values(words.stages), words.side, words.locked, words.tour.title, words.tour.words].join(' ').toLowerCase();
    for (const word of ['plant', 'root', 'trunk', 'branch', 'fruit', 'grow', 'tree', 'seed']) expect(said).not.toContain(word);
  });
});
