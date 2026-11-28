# Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01) [![rank](https://make.fun/badge/black-friday-deal-finder-01/Reki120/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01) [![reward](https://make.fun/badge/black-friday-deal-finder-01/Reki120/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday and Cyber Monday deal finder: 43 real deals across 7 stores, every price read on
28 Nov 2026 from the source named on its card, each with its store link, sale price, usual price, check time —
and a plain verdict on whether the cut is real.

## Run it

```
node serve.ts        # site on http://localhost:8080
```

No build step and no network loads: the deals live in `app/data.js`, the verdict maths in `app/score.js`,
the HTML in `app/views.js`, and `app/main.js` wires search, category chips, store and discount filters and
sorting together. Filter state rides in the hash, so a filtered board is a shareable link.

## Hand it in

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored
make.fun library.

## The verdict

Each deal scores 0–100 from discount depth and money saved, labelled Real deal / Good deal / Fair price /
Small cut. The score is only half the signal — every card also carries a one-line note on what the numbers
cannot say: a record low, a second store agreeing, or a padded "usual" price.
