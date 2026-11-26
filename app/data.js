// Seed data for HomeLedger: the Rivera household, November 2026.
// Every figure below is sample data for the demo household. Category totals are
// computed from the transactions at run time, so the pages always agree.

export const HOUSEHOLD = {
  name: 'The Rivera household',
  month: '2026-11',
  monthLabel: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#14532d' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d46' },
  { id: 'utilities', label: 'Utilities', color: '#3d7eaa' },
  { id: 'transport', label: 'Transport', color: '#c77d1a' },
  { id: 'dining', label: 'Dining out', color: '#b4452f' },
  { id: 'entertainment', label: 'Entertainment', color: '#7c5cbf' },
  { id: 'health', label: 'Health', color: '#2a9d8f' },
  { id: 'kids', label: 'Kids & school', color: '#d4a017' },
  { id: 'clothing', label: 'Clothing', color: '#6b7c93' },
  { id: 'misc', label: 'Misc', color: '#9c6644' },
];

export const MONTHLY_BUDGETS = {
  housing: 1450,
  groceries: 600,
  utilities: 260,
  transport: 320,
  dining: 200,
  entertainment: 120,
  health: 180,
  kids: 250,
  clothing: 100,
  misc: 150,
};

/** Planned monthly transfer to savings (not a spending category). */
export const PLANNED_SAVINGS = 600;

// Transactions: amount > 0 is money in, amount < 0 is money out.
// Per-category expense totals: Housing 1450, Groceries 520, Utilities 210,
// Transport 285, Dining 165, Entertainment 95, Health 140, Kids 230,
// Clothing 60, Misc 85 — $3,240 spent in all. Income: $4,850.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Monthly rent — Maple Court Apt 4B', cat: 'housing', amount: -1450.0 },
  { id: 't02', date: '2026-11-02', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -96.4 },
  { id: 't03', date: '2026-11-03', desc: 'Salary — Maya Rivera', cat: 'income', amount: 3150.0 },
  { id: 't04', date: '2026-11-03', desc: 'City Electric — October bill', cat: 'utilities', amount: -96.5 },
  { id: 't05', date: '2026-11-04', desc: 'Fuel — Shell station', cat: 'transport', amount: -45.0 },
  { id: 't06', date: '2026-11-05', desc: 'Corner Bistro — dinner with friends', cat: 'dining', amount: -38.5 },
  { id: 't07', date: '2026-11-06', desc: 'Pharmacy — prescriptions', cat: 'health', amount: -48.6 },
  { id: 't08', date: '2026-11-07', desc: 'Freelance invoice — Jordan Rivera', cat: 'income', amount: 1700.0 },
  { id: 't09', date: '2026-11-07', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -84.15 },
  { id: 't10', date: '2026-11-08', desc: 'Cinema — family movie night', cat: 'entertainment', amount: -32.0 },
  { id: 't11', date: '2026-11-09', desc: 'School lunch money — Sofia', cat: 'kids', amount: -120.0 },
  { id: 't12', date: '2026-11-10', desc: 'Fuel — BP station', cat: 'transport', amount: -52.3 },
  { id: 't13', date: '2026-11-11', desc: 'Water bill — City Water', cat: 'utilities', amount: -42.0 },
  { id: 't14', date: '2026-11-12', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -112.3 },
  { id: 't15', date: '2026-11-13', desc: 'Noodle House — takeaway', cat: 'dining', amount: -27.8 },
  { id: 't16', date: '2026-11-14', desc: 'Metro monthly pass — Jordan', cat: 'transport', amount: -89.0 },
  { id: 't17', date: '2026-11-15', desc: 'Streaming — MoviePass', cat: 'entertainment', amount: -15.99 },
  { id: 't18', date: '2026-11-15', desc: 'Dentist — check-up, Maya', cat: 'health', amount: -65.0 },
  { id: 't19', date: '2026-11-16', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -78.9 },
  { id: 't20', date: '2026-11-17', desc: 'School books — Sofia', cat: 'kids', amount: -64.5 },
  { id: 't21', date: '2026-11-18', desc: 'Fuel — Shell station', cat: 'transport', amount: -48.75 },
  { id: 't22', date: '2026-11-19', desc: 'Pizzeria Roma — Friday pizza', cat: 'dining', amount: -44.2 },
  { id: 't23', date: '2026-11-20', desc: 'Internet — FiberNet monthly', cat: 'utilities', amount: -71.5 },
  { id: 't24', date: '2026-11-21', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -88.25 },
  { id: 't25', date: '2026-11-22', desc: 'Winter jackets — kids', cat: 'clothing', amount: -60.0 },
  { id: 't26', date: '2026-11-23', desc: 'Parking — downtown garage', cat: 'transport', amount: -24.95 },
  { id: 't27', date: '2026-11-24', desc: 'Streaming — MusicPlus', cat: 'entertainment', amount: -12.99 },
  { id: 't28', date: '2026-11-24', desc: 'Gym membership — Maya', cat: 'health', amount: -26.4 },
  { id: 't29', date: '2026-11-25', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -60.0 },
  { id: 't30', date: '2026-11-25', desc: 'Café Luna — lunch', cat: 'dining', amount: -31.75 },
  { id: 't31', date: '2026-11-26', desc: 'Field trip — science museum', cat: 'kids', amount: -45.5 },
  { id: 't32', date: '2026-11-26', desc: 'Car wash', cat: 'transport', amount: -25.0 },
  { id: 't33', date: '2026-11-26', desc: 'Bookshop — two paperbacks', cat: 'entertainment', amount: -34.02 },
  { id: 't34', date: '2026-11-26', desc: 'Household items — GreenMart', cat: 'misc', amount: -52.3 },
  { id: 't35', date: '2026-11-26', desc: 'Hardware store — light bulbs', cat: 'misc', amount: -32.7 },
  { id: 't36', date: '2026-11-26', desc: 'Sushi Bar — dinner', cat: 'dining', amount: -22.75 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', saved: 6200, target: 10000, note: 'Six months of essentials, for peace of mind.' },
  { id: 'g2', name: 'Family holiday', saved: 1150, target: 2400, note: 'A week at the coast next summer.' },
  { id: 'g3', name: 'New washing machine', saved: 420, target: 750, note: 'The old one leaks — replace before winter.' },
  { id: 'g4', name: 'Christmas gifts', saved: 310, target: 500, note: 'Gifts for family, bought early, no December panic.' },
];

export const UPCOMING_BILLS = [
  { date: '2026-12-01', desc: 'Rent — Maple Court Apt 4B', amount: 1450.0 },
  { date: '2026-12-05', desc: 'City Electric — November usage (estimate)', amount: 95.0 },
  { date: '2026-12-08', desc: 'Internet — FiberNet monthly', amount: 71.5 },
  { date: '2026-12-12', desc: 'Car insurance — quarterly', amount: 118.0 },
  { date: '2026-12-15', desc: 'Gym membership — Maya', amount: 26.4 },
];

// Six months of totals for the Reports page (Jun–Nov 2026).
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 4850, spent: 3120 },
  { month: 'Jul 2026', income: 4850, spent: 3280 },
  { month: 'Aug 2026', income: 4920, spent: 3410 },
  { month: 'Sep 2026', income: 4850, spent: 3190 },
  { month: 'Oct 2026', income: 5100, spent: 3560 },
  { month: 'Nov 2026', income: 4850, spent: 3240 },
];
