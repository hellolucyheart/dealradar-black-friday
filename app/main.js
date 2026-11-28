// DealRadar's wiring: the router and the board's controls. Two hash routes —
//   #/                     the board: search, category / store / discount filters and sorting over the grid
//   #/deal/<id>            one deal's page, with its verdict and any same-product prices at other stores
// The board's control state rides in the hash (#/?q=…&cat=…&store=…&min=…&sort=…), so what a shopper sees
// can be linked and screenshotted exactly as they left it. The deals live in data.js: the site makes no
// network request to show them, and each deal links out to its store.
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script
// knows when to capture.

import { boardCheckedAt, deals } from "./data.js";
import * as math from "./dealMath.js";
import { applyFilters, hashForState, readStateFromHash } from "./filters.js";
import { boardPage, dealPage, gridHtml, notFoundPage } from "./views.js";

const app = document.getElementById("app");
let state = readStateFromHash(location.hash, deals);

function paintBoard() {
  const shown = applyFilters(deals, state, math);
  app.innerHTML = boardPage(deals, state, shown);
  wireControls();
}

function wireControls() {
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const search = document.getElementById("q");
  const refresh = () => {
    const shown = applyFilters(deals, state, math);
    grid.innerHTML = gridHtml(shown);
    count.textContent = `${shown.length} of ${deals.length} deals shown`;
    history.replaceState(null, "", hashForState(state));
  };
  // Mark the controls that match the state without rebuilding them: a chip or sort change used to
  // re-render the whole board, which threw away the search box and its keyboard focus mid-typing.
  // Now only the grid is re-drawn and the chips are re-marked in place, so a shopper can tap a
  // category and keep typing in the search box.
  const syncControls = () => {
    app.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("chip-on", b.dataset.cat === state.category));
    app.querySelectorAll("[data-store]").forEach((b) => b.classList.toggle("chip-on", b.dataset.store === state.store));
    app.querySelectorAll("[data-min]").forEach((b) => b.classList.toggle("chip-on", Number(b.dataset.min) === state.min));
    document.getElementById("sort").value = state.sort;
  };
  const applyAndRefresh = (patch) => {
    state = { ...state, ...patch };
    syncControls();
    refresh();
  };
  search.addEventListener("input", () => {
    state = { ...state, q: search.value };
    refresh();
  });
  app.querySelectorAll("[data-cat]").forEach((button) =>
    button.addEventListener("click", () => applyAndRefresh({ category: button.dataset.cat })),
  );
  app.querySelectorAll("[data-store]").forEach((button) =>
    button.addEventListener("click", () => applyAndRefresh({ store: button.dataset.store })),
  );
  app.querySelectorAll("[data-min]").forEach((button) =>
    button.addEventListener("click", () => applyAndRefresh({ min: Number(button.dataset.min) })),
  );
  document.getElementById("sort").addEventListener("change", (event) => applyAndRefresh({ sort: event.target.value }));
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = found ? `${found.title} | DealRadar` : "Not found | DealRadar";
    app.innerHTML = found ? dealPage(found, deals) : notFoundPage();
  } else {
    state = readStateFromHash(location.hash, deals);
    document.title = "DealRadar — Real Black Friday deals, checked one by one";
    paintBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

document.getElementById("checked-line").textContent =
  `Every price on this board was checked on Nov 28, 2026 (last check ${math.checkedDay(boardCheckedAt)}). ` +
  "If a store has moved its price since, the store page wins.";

window.addEventListener("hashchange", render);
render();
