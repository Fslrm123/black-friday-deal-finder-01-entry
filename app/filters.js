// Pure search / filter / sort logic over the deal catalogue. No DOM here:
// main.js owns the state, render.js owns the painting.

import { discountPercent } from './format.js';
import { SIGNALS } from './deals.js';

export function listCategories(deals) {
  return [...new Set(deals.map((deal) => deal.category))].sort();
}

export function listStores(deals) {
  return [...new Set(deals.map((deal) => deal.store))].sort();
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const haystack = `${deal.product} ${deal.store} ${deal.category}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

// state: { query, category, store, minDiscount, sort }
export function applyFilters(deals, state) {
  const visible = deals.filter((deal) => {
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (discountPercent(deal) < state.minDiscount) return false;
    return matchesQuery(deal, state.query);
  });
  return sortDeals(visible, state.sort);
}

const SORTERS = {
  discount: (a, b) => discountPercent(b) - discountPercent(a) || a.sale - b.sale,
  'price-asc': (a, b) => a.sale - b.sale,
  'price-desc': (a, b) => b.sale - a.sale,
  newest: (a, b) => new Date(b.checkedAt) - new Date(a.checkedAt),
  signal: (a, b) =>
    SIGNALS[a.signal].rank - SIGNALS[b.signal].rank || discountPercent(b) - discountPercent(a),
};

export function sortDeals(deals, sortKey) {
  const sorter = SORTERS[sortKey] ?? SORTERS.discount;
  return [...deals].sort(sorter);
}

// The hero picks: deepest genuine discounts first, honest signals only
// (a "new low" or "strong" verdict), so the top of the page never leads
// with a padded list price.
export function topDeals(deals, count = 3) {
  return deals
    .filter((deal) => deal.signal === 'new-low' || deal.signal === 'strong')
    .sort((a, b) => discountPercent(b) - discountPercent(a) || a.sale - b.sale)
    .slice(0, count);
}
