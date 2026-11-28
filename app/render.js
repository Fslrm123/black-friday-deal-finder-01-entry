// Rendering: builds the hero picks, the deal grid, the filter controls' options,
// the active-filter chips, and the deal-detail dialog. All text comes from
// deals.js; nothing is fetched.

import { SIGNALS } from './deals.js';
import { discountPercent, formatCheckedAt, formatPrice, savingsAmount } from './format.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function signalBadge(deal) {
  return el('span', `badge badge-${deal.signal}`, SIGNALS[deal.signal].label);
}

function priceBlock(deal) {
  const wrap = el('div', 'prices');
  wrap.append(el('span', 'price-sale', formatPrice(deal.sale)));
  wrap.append(el('span', 'price-usual', formatPrice(deal.usual)));
  wrap.append(el('span', 'price-off', `-${discountPercent(deal)}%`));
  return wrap;
}

// "Checked 28 Nov 2026, 08:32 WIB · Walmart product page" as two labelled
// lines, so the provenance reads at a glance and stays muted.
function metaBlock(deal) {
  const meta = el('p', 'card-meta');
  const checkedLabel = el('span', 'meta-label', 'Checked ');
  const checkedValue = el('span', 'meta-value', formatCheckedAt(deal.checkedAt));
  const sourceLabel = el('span', 'meta-label', 'Source ');
  const sourceValue = el('span', 'meta-value', deal.source);
  meta.append(checkedLabel, checkedValue, el('br'), sourceLabel, sourceValue);
  return meta;
}

export function dealCard(deal, { hero = false } = {}) {
  const card = el('article', hero ? 'card card-hero' : 'card');
  card.dataset.dealId = deal.id;

  const top = el('div', 'card-top');
  top.append(el('span', 'card-category', deal.category));
  top.append(signalBadge(deal));
  card.append(top);

  card.append(el('h3', 'card-title', deal.product));
  const store = el('p', 'card-store');
  store.append('at ', el('strong', null, deal.store));
  card.append(store);
  card.append(priceBlock(deal));
  card.append(el('p', 'card-save', `You save ${formatPrice(savingsAmount(deal))}`));
  card.append(el('p', 'card-evidence', deal.evidence));

  card.append(el('hr', 'card-divider'));
  card.append(metaBlock(deal));

  const actions = el('div', 'card-actions');
  const view = el('a', 'btn btn-gold', `View at ${deal.store}`);
  view.href = deal.url;
  view.target = '_blank';
  view.rel = 'noopener noreferrer';
  actions.append(view);
  const details = el('button', 'btn btn-ghost', 'Details');
  details.type = 'button';
  details.dataset.openDeal = deal.id;
  actions.append(details);
  card.append(actions);
  return card;
}

export function renderHero(container, deals) {
  container.replaceChildren(...deals.map((deal) => dealCard(deal, { hero: true })));
}

export function renderGrid(container, deals) {
  if (deals.length === 0) {
    const empty = el('div', 'empty');
    empty.append(el('div', 'empty-mark', '∅'));
    empty.append(el('p', 'empty-title', 'No deals match those filters'));
    empty.append(el('p', 'empty-text',
      'Nothing in the checked catalogue fits that combination. ' +
      'Try a lower minimum discount, a different store, or clear the search.'));
    const clear = el('button', 'btn btn-gold', 'Clear all filters');
    clear.type = 'button';
    clear.dataset.clearFilters = '';
    empty.append(clear);
    container.replaceChildren(empty);
    return;
  }
  container.replaceChildren(...deals.map((deal) => dealCard(deal)));
}

// One chip per active filter, each with a remove button. `active` is a list of
// { key, label } built by main.js from the filter state; clicking a chip's
// button clears just that filter.
export function renderChips(container, active) {
  container.replaceChildren(...active.map(({ key, label }) => {
    const chip = el('li', 'chip');
    chip.append(el('span', 'chip-label', label));
    const remove = el('button', 'chip-remove', '×');
    remove.type = 'button';
    remove.dataset.clearFilter = key;
    remove.setAttribute('aria-label', `Remove filter: ${label}`);
    chip.append(remove);
    return chip;
  }));
}

export function fillSelect(select, values, allLabel) {
  const all = el('option', null, allLabel);
  all.value = '';
  select.replaceChildren(all, ...values.map((value) => {
    const option = el('option', null, value);
    option.value = value;
    return option;
  }));
}

// The `compare` note is written as "Store: $price · Other store: $price
// (checked 28 Nov)". Split it into rows for the comparison panel; a part
// without a colon still renders as a single row.
function compareRows(compare) {
  return compare.split('·').map((part) => {
    const text = part.trim();
    const colon = text.indexOf(':');
    const row = el('li');
    if (colon > 0) {
      row.append(el('span', 'compare-store', text.slice(0, colon).trim()));
      row.append(el('span', 'compare-price', text.slice(colon + 1).trim()));
    } else {
      row.append(el('span', 'compare-store', text));
    }
    return row;
  });
}

export function fillDetail(dialog, deal) {
  dialog.querySelector('.detail-category').textContent = deal.category;
  dialog.querySelector('.detail-title').textContent = deal.product;
  const storeLine = dialog.querySelector('.detail-store');
  storeLine.replaceChildren('Sold at ', el('strong', null, deal.store));
  dialog.querySelector('.detail-sale').textContent = formatPrice(deal.sale);
  dialog.querySelector('.detail-usual').textContent = formatPrice(deal.usual);
  dialog.querySelector('.detail-off').textContent = `-${discountPercent(deal)}%`;
  dialog.querySelector('.detail-save').textContent = `You save ${formatPrice(savingsAmount(deal))}`;
  const badgeSlot = dialog.querySelector('.detail-badge');
  badgeSlot.replaceChildren(signalBadge(deal));
  dialog.querySelector('.detail-evidence').textContent = deal.evidence;
  const comparePanel = dialog.querySelector('.detail-compare');
  if (deal.compare) {
    comparePanel.querySelector('.compare-rows').replaceChildren(...compareRows(deal.compare));
    comparePanel.hidden = false;
  } else {
    comparePanel.hidden = true;
  }
  dialog.querySelector('.detail-checked').textContent =
    `Price checked ${formatCheckedAt(deal.checkedAt)} · Source: ${deal.source}`;
  const link = dialog.querySelector('.detail-link');
  link.href = deal.url;
  link.textContent = `View this deal at ${deal.store}`;
}
