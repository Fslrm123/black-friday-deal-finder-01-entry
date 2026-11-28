// App wiring: holds the filter state, reads deep-link parameters from the URL
// (?q=&cat=&store=&min=&sort=&deal=), paints the page, and keeps the URL in
// sync so any view can be shared or screenshotted exactly as seen.

import { DEALS } from './deals.js';
import { applyFilters, listCategories, listStores, topDeals } from './filters.js';
import { fillDetail, fillSelect, renderChips, renderGrid, renderHero } from './render.js';

const SORT_KEYS = ['discount', 'price-asc', 'price-desc', 'newest', 'signal'];

const state = {
  query: '',
  category: '',
  store: '',
  minDiscount: 0,
  sort: 'discount',
};

const els = {
  search: document.querySelector('#search'),
  category: document.querySelector('#filter-category'),
  store: document.querySelector('#filter-store'),
  minDiscount: document.querySelector('#filter-min'),
  sort: document.querySelector('#sort'),
  hero: document.querySelector('#hero-deals'),
  grid: document.querySelector('#deal-grid'),
  count: document.querySelector('#result-count'),
  chips: document.querySelector('#active-chips'),
  stats: document.querySelector('#site-stats'),
  statDeals: document.querySelector('#stat-deals'),
  statStores: document.querySelector('#stat-stores'),
  statCategories: document.querySelector('#stat-categories'),
  dialog: document.querySelector('#deal-dialog'),
  clear: document.querySelector('#clear-filters'),
};

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  state.query = params.get('q') ?? '';
  state.category = params.get('cat') ?? '';
  state.store = params.get('store') ?? '';
  const min = Number(params.get('min'));
  state.minDiscount = Number.isFinite(min) && min >= 0 && min <= 90 ? min : 0;
  const sort = params.get('sort');
  state.sort = SORT_KEYS.includes(sort) ? sort : 'discount';
  return params.get('deal');
}

function writeUrlParams(openDealId) {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.category) params.set('cat', state.category);
  if (state.store) params.set('store', state.store);
  if (state.minDiscount > 0) params.set('min', String(state.minDiscount));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  if (openDealId) params.set('deal', openDealId);
  const query = params.toString();
  history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
}

function syncControls() {
  els.search.value = state.query;
  els.category.value = state.category;
  els.store.value = state.store;
  els.minDiscount.value = String(state.minDiscount);
  els.sort.value = state.sort;
}

// The filters currently narrowing the grid, as removable chips. Sort is not
// a filter, so it never gets a chip.
function activeFilters() {
  const active = [];
  if (state.query) active.push({ key: 'query', label: `Search: “${state.query}”` });
  if (state.category) active.push({ key: 'category', label: state.category });
  if (state.store) active.push({ key: 'store', label: state.store });
  if (state.minDiscount > 0) active.push({ key: 'minDiscount', label: `${state.minDiscount}% off or more` });
  return active;
}

function clearOneFilter(key) {
  if (key === 'query') state.query = '';
  if (key === 'category') state.category = '';
  if (key === 'store') state.store = '';
  if (key === 'minDiscount') state.minDiscount = 0;
  syncControls();
  paint();
}

function clearAllFilters() {
  state.query = '';
  state.category = '';
  state.store = '';
  state.minDiscount = 0;
  state.sort = 'discount';
  syncControls();
  paint();
}

function paint() {
  const visible = applyFilters(DEALS, state);
  renderGrid(els.grid, visible);
  renderChips(els.chips, activeFilters());
  if (visible.length === DEALS.length) {
    els.count.textContent = `Showing all ${DEALS.length} checked deals`;
  } else {
    const strong = document.createElement('strong');
    strong.textContent = String(visible.length);
    els.count.replaceChildren('Showing ', strong, ` of ${DEALS.length} checked deals`);
  }
  writeUrlParams(els.dialog.open ? els.dialog.dataset.dealId : null);
}

function openDeal(id) {
  const deal = DEALS.find((entry) => entry.id === id);
  if (!deal) return;
  fillDetail(els.dialog, deal);
  els.dialog.dataset.dealId = id;
  if (!els.dialog.open) els.dialog.showModal();
  writeUrlParams(id);
}

function closeDeal() {
  if (els.dialog.open) els.dialog.close();
  delete els.dialog.dataset.dealId;
  writeUrlParams(null);
}

function bindEvents() {
  els.search.addEventListener('input', () => {
    state.query = els.search.value.trim();
    paint();
  });
  els.category.addEventListener('change', () => {
    state.category = els.category.value;
    paint();
  });
  els.store.addEventListener('change', () => {
    state.store = els.store.value;
    paint();
  });
  els.minDiscount.addEventListener('change', () => {
    state.minDiscount = Number(els.minDiscount.value);
    paint();
  });
  els.sort.addEventListener('change', () => {
    state.sort = els.sort.value;
    paint();
  });
  els.clear.addEventListener('click', clearAllFilters);
  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-deal]');
    if (opener) openDeal(opener.dataset.openDeal);
    const chipRemove = event.target.closest('[data-clear-filter]');
    if (chipRemove) clearOneFilter(chipRemove.dataset.clearFilter);
    if (event.target.closest('[data-clear-filters]')) clearAllFilters();
  });
  els.dialog.querySelector('.detail-close').addEventListener('click', closeDeal);
  els.dialog.addEventListener('click', (event) => {
    if (event.target === els.dialog) closeDeal();
  });
  els.dialog.addEventListener('cancel', () => {
    delete els.dialog.dataset.dealId;
    writeUrlParams(null);
  });
}

function init() {
  fillSelect(els.category, listCategories(DEALS), 'All categories');
  fillSelect(els.store, listStores(DEALS), 'All stores');
  const deepLinkDeal = readUrlParams();
  syncControls();
  renderHero(els.hero, topDeals(DEALS, 3));
  const storeCount = listStores(DEALS).length;
  const categoryCount = listCategories(DEALS).length;
  els.stats.replaceChildren();
  const dealsStrong = document.createElement('strong');
  dealsStrong.textContent = `${DEALS.length} deals`;
  els.stats.append(dealsStrong, ` · ${storeCount} stores · prices checked 28 Nov 2026`);
  els.statDeals.textContent = String(DEALS.length);
  els.statStores.textContent = String(storeCount);
  els.statCategories.textContent = String(categoryCount);
  bindEvents();
  paint();
  if (deepLinkDeal) openDeal(deepLinkDeal);
}

init();
