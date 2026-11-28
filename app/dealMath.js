// The arithmetic of a deal: what comes off, what the shopper saves, and the honest verdict on whether the
// price is really a deal. Every number a page shows comes from here, computed from the deal's two prices, so
// a card can never claim a discount its prices do not support.

export const usd = (n) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (deal) => Math.round((1 - deal.price / deal.was) * 100);

export const amountSaved = (deal) => Math.round((deal.was - deal.price) * 100) / 100;

// The deal score is the discount itself, shown as a number out of 100: plain, explainable, and impossible
// to inflate. The verdict bands turn that score into words a shopper can act on.
export const dealScore = (deal) => percentOff(deal);

export function verdictFor(deal) {
  const off = percentOff(deal);
  if (off >= 50) return { band: "true-low", label: "True low", blurb: "Half off or more against the usual price — a genuine bargain, not a dressed-up sale." };
  if (off >= 35) return { band: "strong", label: "Strong price", blurb: "A deep cut of 35% or more — well worth taking if you want the product." };
  if (off >= 20) return { band: "fair", label: "Fair sale", blurb: "A real saving of 20–34%, the honest middle of Black Friday pricing." };
  return { band: "routine", label: "Routine sale", blurb: "Under 20% off — a small cut. Fine if you were buying it anyway; not a bargain on its own." };
}

export const checkedDay = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

export const checkedFull = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
