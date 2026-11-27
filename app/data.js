// HearthLedger seed data — the Alder household's own November 2026 record.
// One file, one job: the figures every page of the site reads. The app keeps
// a working copy in the browser (see app.js) so adding a transaction, editing
// a budget or contributing to a goal updates every page at once.

export const HOUSEHOLD = {
  name: 'The Alder household',
  members: 'Maya, Tom, June (9) and Milo (6)',
  month: 'November 2026',
  monthShort: 'Nov 2026',
  currency: 'USD',
};

export const INCOME_SOURCES = [
  { source: 'Maya — school office salary', amount: 3900, day: '1 Nov' },
  { source: 'Tom — delivery driving', amount: 1950, day: '15 Nov' },
];

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', budget: 1450, spent: 1450, color: '#1d4a38' },
  { id: 'groceries', name: 'Groceries', budget: 620, spent: 512, color: '#2e7d4f' },
  { id: 'transport', name: 'Transport', budget: 310, spent: 268, color: '#2f6f8f' },
  { id: 'utilities', name: 'Utilities', budget: 240, spent: 211, color: '#7a6a3f' },
  { id: 'dining', name: 'Dining out', budget: 180, spent: 164, color: '#e8a33d' },
  { id: 'health', name: 'Health', budget: 150, spent: 86, color: '#8a5a8f' },
  { id: 'kids', name: 'Kids & school', budget: 260, spent: 233, color: '#b3402e' },
  { id: 'fun', name: 'Fun & streaming', budget: 120, spent: 118, color: '#c97b4a' },
];

export const SAVINGS_MONTHLY = 800;

export const TRANSACTIONS = [
  { date: '25 Nov', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -86.40 },
  { date: '24 Nov', description: 'Bus passes — June & Milo', category: 'transport', amount: -42.00 },
  { date: '23 Nov', description: 'Sunday roast ingredients', category: 'groceries', amount: -54.75 },
  { date: '22 Nov', description: 'Cinema — family film night', category: 'fun', amount: -38.00 },
  { date: '21 Nov', description: 'Electricity bill', category: 'utilities', amount: -118.20 },
  { date: '20 Nov', description: 'Pharmacy — Milo inhaler', category: 'health', amount: -24.50 },
  { date: '19 Nov', description: 'Takeaway pizza (busy night)', category: 'dining', amount: -31.90 },
  { date: '18 Nov', description: 'Petrol — Tom’s van', category: 'transport', amount: -55.00 },
  { date: '17 Nov', description: 'School lunches top-up', category: 'kids', amount: -45.00 },
  { date: '15 Nov', description: 'Tom — delivery driving pay', category: 'income', amount: 1950.00 },
  { date: '14 Nov', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -92.30 },
  { date: '12 Nov', description: 'Water bill', category: 'utilities', amount: -64.10 },
  { date: '10 Nov', description: 'June’s swimming lessons', category: 'kids', amount: -60.00 },
  { date: '8 Nov', description: 'Streaming — films & music', category: 'fun', amount: -18.99 },
  { date: '5 Nov', description: 'Dentist check-up — Maya', category: 'health', amount: -61.50 },
  { date: '1 Nov', description: 'Rent — Alder cottage', category: 'housing', amount: -1450.00 },
  { date: '1 Nov', description: 'Maya — school office salary', category: 'income', amount: 3900.00 },
  { date: '1 Nov', description: 'Auto-transfer to savings', category: 'savings', amount: -800.00 },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', saved: 6400, target: 10000, note: 'Six months of rent and bills, for the unexpected.' },
  { id: 'holiday', name: 'Family holiday — the coast', saved: 1250, target: 2500, note: 'A week by the sea next summer, booked by March.' },
  { id: 'fridge', name: 'New fridge', saved: 480, target: 900, note: 'The old one hums louder every week; replace before it dies.' },
];

export const MONTHLY_HISTORY = [
  { month: 'Jun', spent: 3180 },
  { month: 'Jul', spent: 3295 },
  { month: 'Aug', spent: 3410 },
  { month: 'Sep', spent: 3120 },
  { month: 'Oct', spent: 3260 },
  { month: 'Nov', spent: 3042 },
];

export const TIPS = [
  { title: 'Groceries are the lever', body: 'Groceries are $108 under budget so far this month — the Sunday meal plan is doing the work. Keeping the weekly shop under $110 leaves about $40 a month for the holiday fund.' },
  { title: 'Dining out is nearly spent', body: 'Dining out is at $164 of its $180 limit with a week to go. One more takeaway would tip it over; the freezer has two home-made meals ready for busy nights.' },
  { title: 'The savings transfer already happened', body: '$800 moved to savings on 1 November, before anything else was spent. Paying savings first is why the emergency fund is at 64% of its $10,000 target.' },
];
