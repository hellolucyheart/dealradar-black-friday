# dealradar-black-friday

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/hellolucyheart/dealradar-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/hellolucyheart/dealradar-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealRadar is a Black Friday and Cyber Monday deal finder of real, checked deals. Its board holds 33 deals at Amazon, Best Buy, Walmart and Target, every one found and read by the agent that built the site on Nov 28, 2026: each deal shows its product, its store, a link to the product at that store, the sale price, the usual price, the discount and saving computed from those two prices, when the price was checked and the deals source it was read in. Every deal carries an honest verdict — True low (half off or more), Strong price (35%+), Fair sale (20–34%) or Routine sale (under 20%, listed honestly because a small cut is not a bargain) — with a note on the evidence, including when another store on the board sells the same product cheaper. Shoppers can search and filter by category, store and discount, sort by deal score, biggest percentage off, biggest dollar saving or price, and open a page per deal with its full facts and any same-product prices at other stores. The site is plain static files with no build step and no network request: it runs in a desktop browser and on a phone from its own files alone.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand the site in: copies app/ + screenshots/ to out/ and writes out/dossier.json
node serve.ts                                          # then open http://localhost:8080 to use the deal finder
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=68wvraae&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
