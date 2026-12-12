import type { Vocabulary } from '../reword';

/**
 * Ironbark Yard: a builders' yard that sells fixings by the kilogram and keeps a building
 * site supplied. Screws for apples, the trade stand for the roadside stall, mixers for cows.
 *
 * Where it matters the new word is the same length as the farm's (Apples and Screws, Pears and
 * Nails), so the lessons on LEN, LEFT and TRIM count the same characters in both worlds.
 */
export const BUILD_WORDS: Vocabulary = {
  words: {
    // The place.
    'golden apples farm': 'Ironbark Yard',
    farm: 'yard',
    stall: 'stand',
    stalls: 'stands',
    orchard: 'depot',
    paddock: 'zone',
    paddocks: 'zones',
    field: 'plot',
    fields: 'plots',
    'cool room': 'dry store',
    'farmers’ market': 'trade market',
    'on the farm': 'at the yard',
    harvest: 'intake',
    harvests: 'deliveries',

    // What it sells.
    apples: 'screws',
    apple: 'screw',
    pears: 'nails',
    pear: 'nail',
    plums: 'bolts',
    plum: 'bolt',
    carrots: 'washers',
    carrot: 'washer',
    tomatoes: 'brackets',
    tomato: 'bracket',
    potatoes: 'fittings',
    potato: 'fitting',
    golden: 'copper',
    APL: 'SCR',
    PER: 'NAL',
    PLM: 'BLT',
    PE: 'NA',
    'apl-': 'scr-',
    'per-': 'nal-',
    'plm-': 'blt-',
    produce: 'product',
    fruit: 'steel',
    'orchard fruit': 'more fixings',
    crop: 'item',
    crops: 'items',
    takings: 'income',

    // Who does the work, and with what.
    picked: 'packed',
    picker: 'packer',
    pickers: 'packers',
    picking: 'packing',
    pickings: 'packing',
    crate: 'case',
    crates: 'cases',
    bin: 'tub',
    bins: 'tubs',
    bruises: 'dents',

    // The machines.
    cow: 'mixer',
    cows: 'mixers',
    hens: 'saws',
    calves: 'drills',
    animal: 'tool',
    animals: 'tools',
    milk: 'mix',
    feed: 'sand',
    bales: 'loads',
    hay: 'grit',
    feeds: 'kinds',
    barley: 'gravel',
    wheat: 'grout',
    oats: 'lime',
    corn: 'clay',
    'ear tag': 'id tag',

    // Jobs on the rota.
    milking: 'mixing',
    feeding: 'loading',
    watering: 'painting',
    weeding: 'welding',
    mowing: 'sawing',
    pruning: 'tiling',
    spraying: 'pouring',
    spray: 'pour',
    watered: 'poured',

    // Smaller lines of stock.
    pies: 'kits',
    baked: 'made',
    'in the pie kitchen': 'at the kit bench',
    jam: 'scrap',
    'jam kitchen': 'scrap bin',
    chutney: 'putty',
    preserves: 'sundries',
    cheese: 'mortar',
    figs: 'pegs',
    'pick-your-own': 'open day',

    // The paint shed, for the seed shed.
    seed: 'paint',
    seeds: 'paints',
    packets: 'tins',
    bean: 'blue',
    pea: 'red',

    // Lead times, for growing times.
    planted: 'ordered',
    leeks: 'hooks',
    garlic: 'hinges',
    sown: 'dug',
    variety: 'finish',
    gala: 'zinc',
    fuji: 'gold',
    'pink lady': 'matt black',
    jar: 'tin',
    jars: 'tins',
    trees: 'packs',
    tree: 'pack',
    'mind the ducks': 'mind the steps',
  },
  lines: {
    // The paint shed's fourth colour: "Carrot" is a seed on the farm, not the washers.
    Carrot: 'Black',
    Cut: 'Laid',
    'Your turn. Did the pears pick more than their target? Ask in D3.': 'Your turn. Did the nails pass their target? Ask in D3.',
    'Did the tomatoes pick more than their target? Ask in D2.': 'Did the brackets pass their target? Ask in D2.',
    'Apples keep 30 days in the cool room. Work out their sell-by date in C2.': 'Screws stay 30 days in the dry store. Work out their sell-by date in C2.',
    'How many days from sowing to cutting in the North paddock? Use D2.': 'How many days from digging to laying in the North zone? Use D2.',
    'Cut minus sown: 84 days of growing.': 'Laid minus dug: 84 days of work.',
    'Look up the price of the feed in D2, in E2.': 'Look up the price of the supply in D2, in E2.',
    'Look up the price of the feed in D3, with VLOOKUP.': 'Look up the price of the supply in D3, with VLOOKUP.',
  },
};
