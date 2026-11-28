// Search, filters and sorting: the state a shopper sets with the controls on the board, and the pure
// functions that turn that state plus the deal list into the deals to show. The state also rides in the
// page address (#/?q=…&store=…&min=…&sort=…), so a view can be linked, screenshotted and shared exactly
// as the shopper left it.

export const sortOptions = [
  { id: "score", label: "Best deals first" },
  { id: "percent", label: "Biggest % off" },
  { id: "saving", label: "Biggest $ saving" },
  { id: "price-low", label: "Lowest price" },
  { id: "price-high", label: "Highest price" },
];

export const discountOptions = [
  { id: 0, label: "Any discount" },
  { id: 20, label: "20% off or more" },
  { id: 35, label: "35% off or more" },
  { id: 50, label: "50% off or more" },
];

export function readStateFromHash(hash, deals) {
  const query = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
  const params = new URLSearchParams(query);
  const categories = [...new Set(deals.map((d) => d.category))];
  const stores = [...new Set(deals.map((d) => d.store))];
  const category = params.get("cat") || "All";
  const store = params.get("store") || "All";
  const min = Number(params.get("min") || 0);
  const sort = params.get("sort") || "score";
  return {
    q: params.get("q") || "",
    category: categories.includes(category) ? category : "All",
    store: stores.includes(store) ? store : "All",
    min: discountOptions.some((o) => o.id === min) ? min : 0,
    sort: sortOptions.some((o) => o.id === sort) ? sort : "score",
  };
}

export function hashForState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort !== "score") params.set("sort", state.sort);
  const text = params.toString();
  return text ? `#/?${text}` : "#/";
}

export function applyFilters(deals, state, math) {
  const q = state.q.trim().toLowerCase();
  const shown = deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (math.percentOff(deal) < state.min) return false;
    if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    score: (a, b) => math.dealScore(b) - math.dealScore(a) || math.amountSaved(b) - math.amountSaved(a),
    percent: (a, b) => math.percentOff(b) - math.percentOff(a),
    saving: (a, b) => math.amountSaved(b) - math.amountSaved(a),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
  };
  return shown.sort(by[state.sort] || by.score);
}

// The same product sold by more than one store on the board: title twins, used to show the price spread
// on a deal's own page so a shopper can pick the cheapest place to buy it.
export function sameProductElsewhere(deals, deal) {
  return deals
    .filter((other) => other.id !== deal.id && other.title === deal.title)
    .sort((a, b) => a.price - b.price);
}
