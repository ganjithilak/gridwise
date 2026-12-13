import type { Vocabulary } from '../reword';

import { BOOKS_LESSONS } from './books-lessons';

/**
 * Ledger Lane: a small firm that trades in office supplies and keeps its books properly. The
 * firm (the farm) holds the stock and its shop (the stall) sells it, so the lessons' records
 * read as a bookkeeper's: stock in units, unit prices, sales, expenses and pay. The six
 * products are as long as the farm's six crops (Apples and Stamps, Pears and Files), so the
 * lessons on LEN, LEFT and TRIM count the same characters here.
 *
 * The side stories (the cows, the hives, the weather) become the firm's own: its reps, its
 * tills, its debtors. Each lesson that tells one has words of its own in books-lessons.ts.
 */
export const BOOKS_WORDS: Vocabulary = {
  words: {
    // The place.
    'golden apples farm': 'Ledger Lane',
    farm: 'firm',
    stall: 'store',
    stalls: 'stores',
    roadside: 'high-street',
    orchard: 'depot',
    paddock: 'branch',
    paddocks: 'branches',
    field: 'branch',
    fields: 'branches',
    'cool room': 'stockroom',
    'farmers’ market': 'trade fair',
    'on the farm': 'at the firm',
    harvest: 'intake',
    harvests: 'purchases',
    'roadside sales': 'store sales',

    // What it trades in.
    apples: 'stamps',
    apple: 'stamp',
    pears: 'files',
    pear: 'file',
    plums: 'clips',
    plum: 'clip',
    carrots: 'ledgers',
    carrot: 'ledger',
    tomatoes: 'staplers',
    tomato: 'stapler',
    potatoes: 'notepads',
    potato: 'notepad',
    golden: 'silver',
    APL: 'STP',
    PER: 'FIL',
    PLM: 'CLP',
    PE: 'FI',
    'apl-': 'stp-',
    'per-': 'fil-',
    'plm-': 'clp-',
    produce: 'product',
    fruit: 'goods',
    fruits: 'goods',
    'orchard fruit': 'more goods',
    crop: 'item',
    crops: 'items',
    takings: 'income',
    kg: 'units',
    // As a heading, the short form the bracketed headings use: Qty.
    Kg: 'Qty',
    kilogram: 'unit',
    kilograms: 'units',
    'price per kg': 'unit price',
    'cost per kg': 'unit cost',
    'per kg': 'per unit',
    'kg each': 'in each',

    // Who does the work, and with what.
    picked: 'stocked',
    pick: 'stock',
    picker: 'clerk',
    pickers: 'clerks',
    picking: 'stocking',
    pickings: 'entries',
    crate: 'carton',
    crates: 'cartons',
    bin: 'tray',
    bins: 'trays',
    bruises: 'faults',

    // The fleet and the tills, for the animals.
    cow: 'rep',
    cows: 'reps',
    hens: 'tills',
    eggs: 'receipts',
    calves: 'trainees',
    sheep: 'buyers',
    goats: 'audit',
    horses: 'payroll',
    animal: 'team',
    animals: 'teams',
    milk: 'leads',
    feed: 'paper',
    bales: 'bundles',
    hay: 'card',
    feeds: 'kinds',
    barley: 'bond',
    wheat: 'gloss',
    oats: 'matte',
    oat: 'matte',
    corn: 'green',
    'ear tag': 'staff tag',
    hive: 'safe',
    hives: 'safes',
    honey: 'cash',
    pumpkin: 'parcel',
    pumpkins: 'parcels',

    // Jobs on the rota.
    milking: 'payroll',
    feeding: 'ordering',
    watering: 'banking',
    weeding: 'filing',
    mowing: 'mailing',
    pruning: 'auditing',
    spraying: 'posting',
    spray: 'post',
    sprayed: 'posted',
    watered: 'banked',
    weed: 'sort',
    prune: 'audit',
    mow: 'mail',
    planting: 'ordering',

    // Smaller lines of stock.
    pies: 'kits',
    baked: 'made',
    'in the pie kitchen': 'at the kit bench',
    jam: 'tape',
    'jam kitchen': 'tape shelf',
    chutney: 'glue',
    preserves: 'sundries',
    cheese: 'toner',
    figs: 'pens',
    'pick-your-own': 'open day',

    // The ink shelf, for the seed shed.
    seed: 'ink',
    seeds: 'inks',
    packets: 'pots',
    bean: 'blue',
    pea: 'red',

    // Lead times, for growing times.
    planted: 'ordered',
    leeks: 'desks',
    garlic: 'chairs',
    sown: 'ordered',
    variety: 'range',
    gala: 'buff',
    fuji: 'grey',
    'pink lady': 'navy blue',
    jar: 'tub',
    jars: 'tubs',
    trees: 'reams',
    tree: 'ream',
    'mind the ducks': 'mind the steps',
  },
  // In a heading's brackets there is only room for the short form: Stock (qty).
  bracketed: { kg: 'qty' },
  lines: {
    Carrot: 'Black',
  },
  lessons: BOOKS_LESSONS,
};
