// Small formatting helpers: money, discount maths, and check-time display.

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(value) {
  return usd.format(value);
}

// Whole-percent saving of `sale` against `usual`, computed from the two prices
// so the badge always adds up with the numbers on the card.
export function discountPercent(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savingsAmount(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-11-28T08:25:00+07:00" -> "28 Nov 2026, 08:25 WIB"
export function formatCheckedAt(iso) {
  const date = new Date(iso);
  const day = date.getUTCDate();
  const month = MONTHS[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  const hh = String((date.getUTCHours() + 7) % 24).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm} WIB`;
}
