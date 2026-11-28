// Rendering: builds the hero picks, the deal grid, the filter controls' options,
// and the deal-detail dialog. All text comes from deals.js; nothing is fetched.

import { SIGNALS } from './deals.js';
import { discountPercent, formatCheckedAt, formatPrice, savingsAmount } from './format.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function signalBadge(deal) {
  const badge = el('span', `badge badge-${deal.signal}`, SIGNALS[deal.signal].label);
  return badge;
}

function priceBlock(deal) {
  const wrap = el('div', 'prices');
  wrap.append(el('span', 'price-sale', formatPrice(deal.sale)));
  wrap.append(el('span', 'price-usual', formatPrice(deal.usual)));
  wrap.append(el('span', 'price-off', `-${discountPercent(deal)}%`));
  return wrap;
}

export function dealCard(deal, { hero = false } = {}) {
  const card = el('article', hero ? 'card card-hero' : 'card');
  card.dataset.dealId = deal.id;

  const top = el('div', 'card-top');
  top.append(el('span', 'card-category', deal.category));
  top.append(signalBadge(deal));
  card.append(top);

  card.append(el('h3', 'card-title', deal.product));
  card.append(el('p', 'card-store', `at ${deal.store}`));
  card.append(priceBlock(deal));
  card.append(el('p', 'card-save', `You save ${formatPrice(savingsAmount(deal))}`));
  card.append(el('p', 'card-evidence', deal.evidence));

  const meta = el('p', 'card-meta', `Checked ${formatCheckedAt(deal.checkedAt)} · ${deal.source}`);
  card.append(meta);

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
    empty.append(el('p', 'empty-title', 'No deals match those filters'));
    empty.append(el('p', 'empty-text', 'Try a lower minimum discount or clear the search.'));
    container.replaceChildren(empty);
    return;
  }
  container.replaceChildren(...deals.map((deal) => dealCard(deal)));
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

export function fillDetail(dialog, deal) {
  dialog.querySelector('.detail-category').textContent = deal.category;
  dialog.querySelector('.detail-title').textContent = deal.product;
  dialog.querySelector('.detail-store').textContent = `Sold at ${deal.store}`;
  dialog.querySelector('.detail-sale').textContent = formatPrice(deal.sale);
  dialog.querySelector('.detail-usual').textContent = formatPrice(deal.usual);
  dialog.querySelector('.detail-off').textContent = `-${discountPercent(deal)}%`;
  dialog.querySelector('.detail-save').textContent = `You save ${formatPrice(savingsAmount(deal))}`;
  const badgeSlot = dialog.querySelector('.detail-badge');
  badgeSlot.replaceChildren(signalBadge(deal));
  dialog.querySelector('.detail-evidence').textContent = deal.evidence;
  const compareRow = dialog.querySelector('.detail-compare');
  if (deal.compare) {
    compareRow.textContent = `Also checked: ${deal.compare}`;
    compareRow.hidden = false;
  } else {
    compareRow.hidden = true;
  }
  dialog.querySelector('.detail-checked').textContent =
    `Price checked ${formatCheckedAt(deal.checkedAt)} · Source: ${deal.source}`;
  const link = dialog.querySelector('.detail-link');
  link.href = deal.url;
  link.textContent = `View this deal at ${deal.store}`;
}
