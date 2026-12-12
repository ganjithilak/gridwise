import type { WorldId } from './ids';

export interface WorldInfo {
  id: WorldId;
  /** The place's own name, as on its sign. */
  name: string;
  /** One word for the place, for the bottom bar and for "back down to the …". */
  place: string;
  /** Who it suits, in a few words. */
  suits: string;
  /** One line for the picker: what the lessons' records are about here. */
  about: string;
}

export const WORLDS: Record<WorldId, WorldInfo> = {
  farm: {
    id: 'farm',
    name: 'Golden Apples Farm',
    place: 'Farm',
    suits: 'The original',
    about: 'Run an orchard and its roadside stall: harvests, crates, prices and takings.',
  },
  build: {
    id: 'build',
    name: 'Ironbark Yard',
    place: 'Yard',
    suits: 'Building and trades',
    about: 'Run a builders’ yard beside a rising site: fixings by the kilo, orders, crews and costs.',
  },
};
