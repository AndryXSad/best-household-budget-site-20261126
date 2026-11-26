// Money and date formatting helpers for HomeLedger. Pure functions, no state.

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** "$1,234.56" for an amount in dollars. */
export function money(amount) {
  return usd.format(amount);
}

/** "$1,235" — whole dollars, for chart labels and compact totals. */
export function moneyWhole(amount) {
  return usdWhole.format(Math.round(amount));
}

/** "+$1,234.56" / "-$45.00" with an explicit sign, for transaction rows. */
export function moneySigned(amount) {
  const sign = amount < 0 ? '−' : '+';
  return sign + usd.format(Math.abs(amount));
}

/** "Nov 3" for an ISO date like "2026-11-03". */
export function shortDate(iso) {
  const [, month, day] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[month - 1]} ${day}`;
}

/** "Nov 2026" style month label for an ISO date. */
export function monthLabel(iso) {
  const [year, month] = iso.split('-').map(Number);
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[month - 1]} ${year}`;
}

/** "62%" for a 0..1 fraction, rounded. */
export function percent(fraction) {
  return `${Math.round(fraction * 100)}%`;
}

/** Escape text before it goes into HTML. */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
