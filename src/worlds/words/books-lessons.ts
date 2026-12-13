import type { Vocabulary } from '../reword';

/** Ledger Lane, lesson by lesson: the words and lines that only one lesson needs. Keys are the farm's own text. */
export const BOOKS_LESSONS: NonNullable<Vocabulary['lessons']> = {
  'xl.u0.l1': {
    words: {
      'rows picked': 'shelves',
    },
    lines: {
      'A customer wants the cheapest fruit. Select its price.':
        'A customer wants the cheapest product. Select its price.',
      'Fruit names are in the first column.':
        'Product names are in the first column.',
      'Select cell A5. Which fruit is in it?':
        'Select cell A5. Which product is in it?',
      'Select the cell showing how many rows Sam picked.':
        'Select the cell showing how many shelves Sam stocked.',
    },
  },
  'xl.u1.l1': {
    lines: {
      '= , the pears’ crates, * , the pears’ kg each.':
        '= , the files’ cartons, * , the number in each.',
    },
  },
  'xl.u1.l2': {
    words: {
      'litres': 'leads',
    },
    lines: {
      '45 kg over the 3 hives that were opened: 15 kg each.':
        '$45k over the 3 safes that were opened: $15k in each.',
      'Honey (kg)':
        'Cash ($k)',
      'The four cows gave 112 litres. Shared over 4, that is 28 each.':
        'The four reps brought in 112 leads. Shared over 4, that is 28 each.',
      'The four cows gave 96 litres. Shared over 4, that is 24 each.':
        'The four reps brought in 96 leads. Shared over 4, that is 24 each.',
    },
  },
  'xl.u1.l3': {
    words: {
      'kg': 'kg',
    },
    lines: {
      'Bids for the farm’s old trailer. Find the highest bid in D3.':
        'Bids for the firm’s old van. Find the highest bid in D3.',
      'The show’s pumpkin weigh-in. Find the lightest pumpkin in D2.':
        'The mail room’s parcel weigh-in. Find the lightest parcel in D2.',
    },
  },
  'xl.u1.l6': {
    lines: {
      'Takings are kg times the price in B3. Write B4, then fill across.':
        'Income is units times the price in B3. Write B4, then fill across.',
    },
  },
  'xl.u10.l1': {
    words: {
      'peas': 'lamps',
      'beans': 'safes',
      'corn': 'tills',
      'tractor': 'van',
      'mower': 'copier',
      'pump': 'printer',
      'shed': 'store',
    },
    lines: {
      'North gets planted on the same day next year. Make that date in C2.':
        'North orders on the same day next year. Make that date in C2.',
      'River gets planted on the same day next year. Make that date in C3.':
        'River orders on the same day next year. Make that date in C3.',
    },
  },
  'xl.u10.l2': {
    words: {
      'tractor': 'van',
      'mower': 'copier',
      'pump': 'printer',
      'shed': 'store',
    },
  },
  'xl.u10.l3': {
    words: {
      'tractor': 'van',
      'mower': 'copier',
      'pump': 'printer',
      'shed': 'store',
    },
  },
  'xl.u10.l4': {
    words: {
      'tractor': 'van',
      'mower': 'copier',
      'pump': 'printer',
      'shed': 'store',
      'eggs': 'pens',
      'posts': 'flyers',
      'fence': 'run',
    },
    lines: {
      'The kilos over 10, rounded up to 0 places.':
        'The units over 10, rounded up to 0 places.',
      'The kilos over 10, rounded up.':
        'The units over 10, rounded up.',
      'The kilos, over 10 a crate, to 0 places.':
        'The units, over 10 a carton, to 0 places.',
    },
  },
  'xl.u10.test': {
    words: {
      'peas': 'lamps',
      'beans': 'safes',
      'corn': 'tills',
      'tractor': 'van',
      'mower': 'copier',
      'pump': 'printer',
      'shed': 'store',
      'litres': 'files',
      'bags': 'boxes',
      'bag': 'box',
    },
    lines: {
      'Bags hold 20 litres. How many bags for the herb bed? Use C2.':
        'Boxes hold 20 files. How many boxes for the audit shelf? Use C2.',
      'Bed':
        'Shelf',
      'Herbs':
        'Audit',
      'Roses':
        'Tax',
    },
  },
  'xl.u12.l1': {
    words: {
      'weight': 'amount',
    },
  },
  'xl.u13.l2': {
    words: {
      'weight': 'quantity',
    },
    lines: {
      'Gala apples, 5 kg':
        'Buff stamps x 5',
      'Pears, 3 kg':
        'Files x 3',
      'Pears, 3 kg has no gala in it, so NOT gives TRUE.':
        'Files x 3 has no buff in it, so NOT gives TRUE.',
      'Plums and gala, 4 kg':
        'Clips and buff x 4',
    },
  },
  'xl.u13.test': {
    lines: {
      'Is the kg in C3 a real number? Use E3.':
        'Is the quantity in C3 a real number? Use E3.',
    },
  },
  'xl.u2.l1': {
    words: {
      'house': 'till',
    },
    lines: {
      '300 litres is less than 400, so TRUE: the house tank needs refilling.':
        '$300 is less than $400, so TRUE: the till float needs topping up.',
      'A tank needs refilling when it is below its mark. Ask about the house tank.':
        'A cash float needs topping up below its mark. Ask about the till float.',
      'Below the mark means Litres is less than Refill at.':
        'Below the mark means Cash is less than Top up at.',
      'Did House A lay more eggs than yesterday? Ask in D2.':
        'Did Till A ring up more receipts than yesterday? Ask in D2.',
      'Did House B lay a different number from yesterday? Ask in D3.':
        'Did Till B ring up a different number from yesterday? Ask in D3.',
      'Hen house':
        'Till',
      'Litres':
        'Cash',
      'Refill at':
        'Top up at',
      'Refill?':
        'Top up?',
      'Select D2. Then = , the Litres cell, < , the Refill at cell.':
        'Select D2. Then = , the Cash cell, < , the Top up at cell.',
      'Tank':
        'Float',
      'Your turn. Did the pears pick more than their target? Ask in D3.':
        'Your turn. Did the files beat their target? Ask in D3.',
    },
  },
  'xl.u2.l2': {
    words: {
      'refill': 'top up',
    },
    lines: {
      '300 is under 400, so the house tank shows Refill.':
        '300 is under 400, so the store float shows Top up.',
      'Bay Deli’s 1 kg is not over 5, so IF shows Small.':
        'Bay Deli’s 1 unit is not over 5, so IF shows Small.',
      'Free delivery over 20 kg, otherwise $2 a kg. Work out Bay Deli’s in C2.':
        'Free delivery over 20 units, otherwise $2 a unit. Work out Bay Deli’s in C2.',
      'House':
        'Store',
      'Litres':
        'Cash',
      'Show "Refill" for a tank under 400 litres, otherwise "OK". Use C2.':
        'Show "Top up" for a float under $400, otherwise "OK". Use C2.',
      'Tank':
        'Float',
      'The plums picked exactly their target. Label them in D4.':
        'The clips met their target exactly. Label them in D4.',
      'The question: is Litres less than 400?':
        'The question: is Cash less than 400?',
    },
  },
  'xl.u2.l3': {
    words: {
      'litres': 'leads',
      'bags': 'packs',
      'bag': 'pack',
    },
    lines: {
      'Add up the bags of feed the cows had, in B6.':
        'Add up the packs of paper the reps used, in B6.',
      'Add up the bags of feed the hens had, in B6.':
        'Add up the packs of paper the tills used, in B6.',
      'Add up the milk from cows that gave over 25 litres, in B6.':
        'Add up the leads from reps that brought in over 25, in B6.',
      'Apple kg':
        'Stamp qty',
      'Bella and Mabel gave over 25 litres, so COUNTIF gives 2.':
        'Bella and Mabel brought in over 25 leads, so COUNTIF gives 2.',
      'Hen bags':
        'Till packs',
      'How many cows gave over 25 litres? Count them in B6.':
        'How many reps brought in over 25 leads? Count them in B6.',
      'Pear kg':
        'File qty',
      'Pear picks':
        'File count',
    },
  },
  'xl.u2.l4': {
    words: {
      'bag': 'pack',
      'bags': 'packs',
    },
    lines: {
      'Frames':
        'Bags',
      'Fuji is in the table, and its 3rd column says 70 kg a tree.':
        'Grey is in the table, and its 3rd column says 70 sheets a ream.',
      'Hill is the third paddock, and goats graze there. A lookup can return text, too.':
        'Hill is the third branch, and audit works there. A lookup can return text, too.',
      'Hive 3 is in the table, and its 3rd column says 15 kg.':
        'Safe 3 is in the table, and its 3rd column says $15k.',
      'Honey kg':
        'Cash $k',
      'How many kg does each Fuji tree give? Use VLOOKUP in E2.':
        'How many sheets does each Grey ream hold? Use VLOOKUP in E2.',
      'How much honey did Hive 3 give? Use VLOOKUP in E2.':
        'How much cash is in Safe 3? Use VLOOKUP in E2.',
      'The seed shed. Look up how many packets are left of the seed in D2.':
        'The ink shelf. Look up how many pots are left of the ink in D2.',
      'The table is all three columns. Honey kg is the 3rd.':
        'The table is all three columns. Cash $k is the 3rd.',
      'Which animals graze the paddock in D2? Look it up in E2.':
        'Which team works at the branch in D2? Look it up in E2.',
      'XLOOKUP found $6 a kg, and times 3 kg makes $18. A lookup can be part of a sum.':
        'XLOOKUP found $6 a unit, and times 3 units makes $18. A lookup can be part of a sum.',
    },
  },
  'xl.u2.l5': {
    words: {
      'lucerne': 'vellum',
    },
    lines: {
      'AVERAGE of the readings, inside IFERROR.':
        'AVERAGE of the sales, inside IFERROR.',
      'An average of nothing divides by 0. Once readings go in, the real average appears.':
        'An average of nothing divides by 0. Once sales go in, the real average appears.',
      'Ben was rained off. Write his kg per hour in D3 so it shows 0, not an error.':
        'Ben was off sick. Write his units per hour in D3 so it shows 0, not an error.',
      'No rain is logged yet, so AVERAGE fails. Show "No data" in B5 instead.':
        'No sales are logged yet, so AVERAGE fails. Show "No data" in B5 instead.',
      'Rain (mm)':
        'Sales ($)',
      'The river paddock is resting. Write Each in D3 so it shows 0, not an error.':
        'The River branch is closed. Write Each in D3 so it shows 0, not an error.',
    },
  },
  'xl.u2.test': {
    lines: {
      'Did the tomatoes pick more than their target? Ask in D2.':
        'Did the staplers beat their target? Ask in D2.',
    },
  },
  'xl.u3.l2': {
    words: {
      'honey': 'glue',
    },
    lines: {
      'Bed':
        'Bay',
      'Bed 1':
        'Bay 1',
      'Bed 2':
        'Bay 2',
      'Nobody is on the stall. Move Cy there from packing.':
        'Nobody is in the store. Move Cy there from packing.',
    },
  },
  'xl.u4.l3': {
    lines: {
      'A per-day figure makes seasons of any length comparable.':
        'A per-day figure makes seasons of any length comparable.',
      'Keep a crop that met its target and sold for $4 a kg or more. Plan it in E2.':
        'Keep an item that met its target and sold for $4 a unit or more. Plan it in E2.',
      'The report needs the season’s takings too. Total them in C6.':
        'The report needs the season’s income too. Total it in C6.',
    },
  },
  'xl.u4.l4': {
    words: {
      'jam': 'scrap',
      'jam kitchen': 'scrap bin',
    },
    lines: {
      'Pears reached 140 kg against a 180 kg target: Short, the one crop that fell behind.':
        'Files reached 140 units against a target of 180: Short, the one item that fell behind.',
    },
  },
  'xl.u5.l1': {
    words: {
      'litres': 'leads',
    },
  },
  'xl.u5.l2': {
    words: {
      'spray': 'pay',
    },
    lines: {
      '12 cm of grass and a full trough: both true, so the cattle can move in.':
        '$12k of float and a full till: both true, so the branch can open.',
      '2 mm of rain and wind of 15 are both under the limits, so AND gives TRUE.':
        '2 errors and $15k are both under the limits, so AND gives TRUE.',
      'Bin 2 is heavy enough, but it has 3 bruises. One test is false, so AND gives FALSE.':
        'Tray 2 is full enough, but it has 3 faults. One test is false, so AND gives FALSE.',
      'Block':
        'Branch',
      'Can the River block be sprayed? Rain under 5 and wind under 20. Use D3.':
        'Can the River claim be paid? Under 5 errors and under $20k. Use D3.',
      'Cattle need 10 cm of grass or more and a "Full" trough. Ask for North in D2.':
        'A branch opens with a $10k float or more and a "Full" till. Ask for North in D2.',
      'Grass cm':
        'Float $k',
      'Hardly any rain, but wind of 55. One reason is enough, so the stall shuts.':
        'Hardly any refunds, but 55 voids. One reason is enough, so the store shuts.',
      'Label the Hill block "Spray" or "Wait", using the same two tests.':
        'Label the Hill claim "Pay" or "Wait", using the same two tests.',
      'Little rain, but wind of 25. AND is FALSE, so IF shows Wait.':
        'Few errors, but $25k is over the limit. AND is FALSE, so IF shows Wait.',
      'Move in?':
        'Open?',
      'Rain mm':
        'Refunds',
      'Spray only if rain is under 5 mm and wind under 20. Ask for North in D2.':
        'Pay a claim only with under 5 errors and under $20k. Ask for North in D2.',
      'The stall shuts for over 10 mm of rain or wind over 40. Label Sat in D2.':
        'The store shuts to recount at over 10 refunds or over 40 voids. Label Sat in D2.',
      'The wind is fine, but 8 mm of rain is too much. AND gives FALSE.':
        'The amount is fine, but 8 errors is too many. AND gives FALSE.',
      'Trough':
        'Till',
      'Two tests, both needed: the grass, and the trough’s word.':
        'Two tests, both needed: the float, and the till’s word.',
      'Wind':
        'Voids',
    },
  },
  'xl.u5.l3': {
    lines: {
      '4 pickers, 2 weights in: 2 are still to come. It updates as each one arrives.':
        '4 clerks, 2 counts in: 2 are still to come. It updates as each one arrives.',
      'COUNTA counts Lost too: 3 bins were weighed, even if one weight is unknown.':
        'COUNTA counts Lost too: 3 trays were counted, even if one total is unknown.',
      'Count the names, then take away the weights that are in.':
        'Count the names, then take away the counts that are in.',
      'How many bins were weighed, the lost label included? Count in B5.':
        'How many trays were counted, the lost label included? Count in B5.',
      'Names are text. Weights are numbers.':
        'Names are text. Counts are numbers.',
    },
  },
  'xl.u5.test': {
    words: {
      'litres': 'leads',
    },
    lines: {
      'Age':
        'Returns',
      'Clover gives 26 litres and is 11 years old.':
        'Clover has 26 leads and 11 returns.',
      'Clover gives plenty of milk, but 11 is not under 10. One false test makes AND FALSE.':
        'Clover has plenty of leads, but 11 returns is not under 10. One false test makes AND FALSE.',
      'Keep a cow with at least 20 litres and under 10 years. Ask for Daisy in D2.':
        'Bonus: at least 20 leads and under 10 returns. Ask for Daisy in D2.',
      'Keep?':
        'Bonus?',
    },
  },
  'xl.u6.l3': {
    words: {
      'sweet': 'light',
      'snow': 'dark',
      'peas': 'blue',
    },
  },
  'xl.u6.l4': {
    words: {
      'cheese': 'glue',
      'grain': 'toner',
    },
    lines: {
      'A sell-by date is a stored date plus days.':
        'A due date is the invoice date plus days.',
      'Apples keep 30 days in the cool room. Work out their sell-by date in C2.':
        'The stamps invoice is due in 30 days. Work out its due date in C2.',
      'Bella’s visit was 30 days ago.':
        'Bella’s review was 30 days ago.',
      'Count the days a crop took, set sell-by dates, and count down with TODAY.':
        'Count the days an order took, set invoice due dates, and count down with TODAY.',
      'Days since: the date now, minus the date it was watered.':
        'Days since: the date now, minus the date it last banked.',
      'Different produce, different keeping times.':
        'Different invoice, different terms.',
      'Fence':
        'Shelving',
      'Hill was watered 17 days ago, so Yes. Tomorrow the count goes up by itself.':
        'Hill last banked 17 days ago, so Yes. Tomorrow the count goes up by itself.',
      'How many days since Bella saw the vet? Work it out in C2.':
        'How many days since Bella had a pay review? Work it out in C2.',
      'How many days since the North field was watered? Work it out in C2.':
        'How many days since the North branch last banked? Work it out in C2.',
      'Pears keep only 21 days. Work out their sell-by date in C3.':
        'The files invoice has only 21 days. Work out its due date in C3.',
      'Sell by':
        'Due',
      'Stored':
        'Invoiced',
      'Stored on 9 Mar, so they must be sold by 30 Mar 2026.':
        'Invoiced on 9 Mar, so it is due on 30 Mar 2026.',
      'The stored date plus the days they keep.':
        'The invoice date plus the days allowed.',
      'Today take away the date of the visit.':
        'Today take away the date of the review.',
      'Vet visit':
        'Review',
      'Water a field once over 7 days have passed. Show "Yes" or "No" for Hill.':
        'A branch must bank once over 7 days have passed. Show "Yes" or "No" for Hill.',
      'Water now?':
        'Bank now?',
    },
  },
  'xl.u6.test': {
    lines: {
      'Cut':
        'Arrived',
      'Cut minus sown: 84 days of growing.':
        'Arrived minus ordered: 84 days of waiting.',
      'How many days from sowing to cutting in the North paddock? Use D2.':
        'How many days from order to arrival at the North branch? Use D2.',
    },
  },
  'xl.u7.l2': {
    lines: {
      'Cool 1':
        'Acct 1',
      'Cool 2':
        'Acct 2',
      'Cool 2 and Cool 4 should turn red.':
        'Acct 2 and Acct 4 should turn red.',
      'Cool 3':
        'Acct 3',
      'Cool 4':
        'Acct 4',
      'Fence':
        'Bank',
      'Fence, Spray and Weed should turn green.':
        'Bank, Post and Sort should turn green.',
      'Fruit spoils above 5 °C. Colour any cool room warmer than that red.':
        'Chase any invoice over 5 days late. Colour those accounts red.',
      'Pears and plums have three days or fewer, so they go to the stall first.':
        'Files and clips have three days or fewer, so they are reordered first.',
      'Room':
        'Account',
      'Two rooms are too warm. Fix them and the red goes by itself.':
        'Two accounts are too late. Once they pay, the red goes by itself.',
      'Warmer than 5 means more than 5.':
        'Over 5 days late means more than 5.',
      '°C':
        'Late',
    },
  },
  'xl.u7.l3': {
    words: {
      'jam': 'seconds',
    },
  },
  'xl.u7.l4': {
    lines: {
      'Monday’s apples were re-weighed: 60 kg. The summary still says 75. Refresh it.':
        'Monday’s stamps were recounted: 60 units. The summary still says 75. Refresh it.',
      'What does an average bin weigh for each picker? Average the Kg per Picker.':
        'What does an average tray hold for each clerk? Average the Qty per Clerk.',
    },
  },
  'xl.u7.l5': {
    lines: {
      'Chart only the three fruit crops, Apples to Plums, as columns.':
        'Chart only the three small items, Stamps to Clips, as columns.',
      'Select the three fruit crops.':
        'Select the three small items.',
      'Select the weeks and both fruits.':
        'Select the weeks and both products.',
      'Two lines should appear, one for each fruit.':
        'Two lines should appear, one for each product.',
    },
  },
  'xl.u7.test': {
    words: {
      'jam': 'seconds',
    },
  },
  'xl.u8.l1': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'picking': 'entry',
      'weighed': 'held',
    },
  },
  'xl.u8.l2': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'picking': 'entry',
      'weighed': 'held',
    },
    lines: {
      'Apple kg':
        'Stamp qty',
    },
  },
  'xl.u8.l3': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'picking': 'entry',
      'weighed': 'held',
    },
    lines: {
      'What is the average milk from a cow in the North paddock? Use E2.':
        'What is the average number of leads for a North rep? Use E2.',
      'What is the average milk from a cow in the River paddock? Use E2.':
        'What is the average number of leads for a River rep? Use E2.',
    },
  },
  'xl.u8.l4': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'picking': 'entry',
      'weighed': 'held',
    },
  },
  'xl.u8.l5': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'picking': 'entry',
      'weighed': 'held',
    },
    lines: {
      'What is the least milk a North cow gave? Find it in E2.':
        'What is the fewest leads a North rep won? Find it in E2.',
    },
  },
  'xl.u8.test': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'picking': 'entry',
      'weighed': 'held',
    },
  },
  'xl.u9.l1': {
    words: {
      'litres': 'leads',
      'gave': 'won',
    },
    lines: {
      'Where to look: the produce...':
        'Where to look: the products...',
    },
  },
  'xl.u9.l2': {
    words: {
      'litres': 'leads',
      'gave': 'won',
    },
    lines: {
      '...in the produce...':
        '...in the products...',
      'INDEX the prices, with MATCH finding D2 in the produce.':
        'INDEX the prices, with MATCH finding D2 in the products.',
      'INDEX the prices, with MATCH finding D3 in the produce.':
        'INDEX the prices, with MATCH finding D3 in the products.',
    },
  },
  'xl.u9.l3': {
    words: {
      'litres': 'leads',
      'gave': 'won',
      'jam': 'seconds',
    },
    lines: {
      'And a 250 kg order, past the last band? Use D4.':
        'And a 250-unit order, past the last band? Use D4.',
      'From kg':
        'From qty',
      'What discount does a 75 kg order get? Use D2.':
        'What discount does a 75-unit order get? Use D2.',
      'Your turn. What discount does a 60 kg order get? Use D3.':
        'Your turn. What discount does a 60-unit order get? Use D3.',
    },
  },
  'xl.u9.l4': {
    words: {
      'litres': 'leads',
      'gave': 'won',
    },
    lines: {
      '56 kg is at least 50, so Ana is paid 2 a kg: 112.':
        '56 units is at least 50, so Ana is paid 2 a unit: 112.',
      'Pay: 2 a kg from 50 kg, 1.5 a kg from 30 kg, else 1 a kg. Ana in C2.':
        'Pay: 2 a unit from 50 units, 1.5 from 30 units, else 1 a unit. Ana in C2.',
    },
  },
  'xl.u9.test': {
    words: {
      'litres': 'leads',
      'gave': 'won',
    },
    lines: {
      'Beans are 3rd on the list, and the 3rd shelf is A1.':
        'Blue is 3rd on the list, and the 3rd shelf is A1.',
      'E2 should show the packets of carrot, but shows its shelf. Correct it.':
        'E2 should show the pots of black, but shows its shelf. Correct it.',
      'Fetching from the packets gives the carrot’s 40.':
        'Fetching from the pots gives the 40 pots of black.',
      'Which shelf are the beans on? Look it up in E2.':
        'Which shelf is the blue ink on? Look it up in E2.',
    },
  },
};
