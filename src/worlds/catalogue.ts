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
  books: {
    id: 'books',
    name: 'Ledger Lane',
    place: 'Office',
    suits: 'Accounting and finance',
    about: 'Keep the books of a high-street firm: stock in units, unit prices, income, invoices and pay.',
  },
  brand: {
    id: 'brand',
    name: 'Brightside Studio',
    place: 'Studio',
    suits: 'Marketing and brands',
    about: 'Book ad space and sell it on: slots by channel, prices, client orders, campaigns and billings.',
  },
  data: {
    id: 'data',
    name: 'Northlight Data',
    place: 'Lab',
    suits: 'Data and analysis',
    about: 'Collect data sets and sell them by the gigabyte: stock, prices, client orders, logs and revenue.',
  },
};
