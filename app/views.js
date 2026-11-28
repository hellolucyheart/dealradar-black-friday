// The pages as HTML: the board (hero, working controls, the deal grid), one deal's own page, and the
// not-found page. Every value is escaped before it goes into the page, and every number comes from
// dealMath.js so the cards always add up.

import { amountSaved, checkedDay, checkedFull, dealScore, percentOff, usd, verdictFor } from "./dealMath.js";
import { discountOptions, sameProductElsewhere, sortOptions } from "./filters.js";
import { storeWindows } from "./data.js";

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const verdictPill = (deal) => {
  const v = verdictFor(deal);
  return `<span class="pill pill-${v.band}">${v.label} · ${dealScore(deal)}</span>`;
};

export function dealCard(deal) {
  const v = verdictFor(deal);
  return `<article class="card">
  <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span><span class="off">${percentOff(deal)}% off</span></div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="price">${usd(deal.price)} <s>${usd(deal.was)}</s></p>
  <p class="save">You save ${usd(amountSaved(deal))} · ${escapeHtml(deal.category)}</p>
  ${verdictPill(deal)}
  <p class="note">${escapeHtml(deal.note)}</p>
  <p class="meta">Checked ${checkedDay(deal.checked)} · ${escapeHtml(deal.source.split(" — ")[0])}</p>
  <p class="actions"><a class="buy" href="${escapeHtml(deal.url)}" rel="noopener">View deal at ${escapeHtml(deal.store)} →</a>
  <a class="details" href="#/deal/${encodeURIComponent(deal.id)}">Details</a></p>
</article>`;
}

export function boardStats(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const trueLows = deals.filter((d) => verdictFor(d).band === "true-low").length;
  const average = Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const biggestSaving = Math.max(...deals.map((d) => amountSaved(d)));
  return { stores, trueLows, average, biggestSaving };
}

export function boardPage(deals, state, shown) {
  const stats = boardStats(deals);
  const categories = ["All", ...new Set(deals.map((d) => d.category))];
  const stores = ["All", ...new Set(deals.map((d) => d.store))];
  const chips = (values, current, kind) =>
    values
      .map((value) => `<button type="button" class="chip${value === current ? " chip-on" : ""}" data-${kind}="${escapeHtml(value)}">${escapeHtml(value)}</button>`)
      .join("");
  return `<section class="hero">
  <h1>Real Black Friday deals, checked one by one.</h1>
  <p class="lede">${deals.length} deals at ${stats.stores} stores, every price read at the store or in a named deals
  source on Nov 28, 2026 — each with its usual price, its discount and an honest verdict on whether it is
  really a deal. ${stats.trueLows} of them are true lows at half off or more; the average cut is ${stats.average}%.</p>
</section>
<section class="controls" aria-label="Search and filters">
  <label class="search">Search deals <input id="q" type="search" value="${escapeHtml(state.q)}" placeholder="Try “AirPods”, “Dyson”, “LEGO”…"></label>
  <div class="control-row"><span class="control-label">Category</span><div class="chips">${chips(categories, state.category, "cat")}</div></div>
  <div class="control-row"><span class="control-label">Store</span><div class="chips">${chips(stores, state.store, "store")}</div></div>
  <div class="control-row"><span class="control-label">Discount</span><div class="chips">${discountOptions.map((o) => `<button type="button" class="chip${o.id === state.min ? " chip-on" : ""}" data-min="${o.id}">${o.label}</button>`).join("")}</div></div>
  <label class="sort">Sort by <select id="sort">${sortOptions.map((o) => `<option value="${o.id}"${o.id === state.sort ? " selected" : ""}>${o.label}</option>`).join("")}</select></label>
  <p class="count" id="count">${shown.length} of ${deals.length} deals shown</p>
</section>
<section class="grid" id="grid">${shown.map(dealCard).join("") || '<p class="empty">No deal matches those filters. Loosen a filter or clear the search.</p>'}</section>`;
}

export function gridHtml(shown) {
  return shown.map(dealCard).join("") || '<p class="empty">No deal matches those filters. Loosen a filter or clear the search.</p>';
}

export function dealPage(deal, allDeals) {
  const v = verdictFor(deal);
  const others = sameProductElsewhere(allDeals, deal);
  const compare = others.length
    ? `<h2>Same product, other stores</h2>
<ul class="compare">${others
        .map(
          (o) => `<li><a href="#/deal/${encodeURIComponent(o.id)}">${escapeHtml(o.store)}</a> — ${usd(o.price)} (${percentOff(o)}% off)${o.price < deal.price ? ` · <strong>${usd(deal.price - o.price)} cheaper than here</strong>` : o.price > deal.price ? ` · ${usd(o.price - deal.price)} more than here` : " · the same price"}</li>`,
        )
        .join("")}</ul>`
    : "";
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span><span class="off">${percentOff(deal)}% off</span></div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="price price-big">${usd(deal.price)} <s>${usd(deal.was)}</s></p>
  <p class="save">You save ${usd(amountSaved(deal))} against the usual price of ${usd(deal.was)}.</p>
  ${verdictPill(deal)}
  <p class="verdict-blurb">${escapeHtml(v.blurb)}</p>
  <p class="note">${escapeHtml(deal.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escapeHtml(deal.store)} — ${escapeHtml(storeWindows[deal.store] || "")}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Price checked</dt><dd>${checkedFull(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
  </dl>
  ${compare}
  <p class="actions"><a class="buy buy-big" href="${escapeHtml(deal.url)}" rel="noopener">View this deal at ${escapeHtml(deal.store)} →</a></p>
  <p class="fineprint">Prices move fast on Black Friday weekend. This one was read at the time above; the store page shows the price you will actually pay.</p>
</article>`;
}

export function notFoundPage() {
  return `<article class="detail"><h1>That deal is not on the board</h1>
<p>It may have sold out, or the address is wrong. <a href="#/">See all the deals we checked</a>.</p></article>`;
}
