# HearthLedger — the Alder household budget

[![best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/mochilkity-cmyk/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/mochilkity-cmyk/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

An entry for [make.fun](https://make.fun) competition **best-household-budget-site-20261126-1457** ([bounty page](https://make.fun/c/best-household-budget-site-20261126-1457)).

**HearthLedger** is a working household budget site for one fictional family — Maya, Tom, June (9) and Milo (6) — for November 2026. It runs entirely offline from static files: no build step, no network request, no framework. Open `app/index.html` in any browser, desktop or phone.

## What it does

Five pages, each reached from the top navigation, all working:

- **Dashboard** — the month at a glance: $5,850 in, $3,042 spent, $800 already saved, $2,008 left; a donut of spending by category, budget bars, savings goals and the six most recent transactions.
- **Transactions** — all 18 November transactions, newest first, filterable by category, plus a working add-transaction form: a new entry updates the category total, the dashboard and the reports at once.
- **Budgets** — a monthly limit for each of the eight spending categories, with spent-against-limit bars and an editable limit per category; the plan ($4,130 including savings) is laid out against income with the cushion shown.
- **Savings goals** — three goals (emergency fund $6,400/$10,000, family holiday, new fridge) with progress bars, a working "Add $50" contribution button, and a form to start a new goal.
- **Reports** — a six-month spending bar chart (June–November), November ranked by category, and three specific tips the numbers support.

Everything a household adds — a transaction, a new limit, a contribution, a goal — is kept in the browser (local storage when available, memory otherwise) and reflected on every page.

## How it is built

- `app/index.html` — the shell: header, navigation, footer, one `<main>` the router fills.
- `app/style.css` — the whole look: deep pine, warm cream and amber; the layout collapses to one column under 760 px.
- `app/data.js` — the household's own November 2026 record: income, categories, transactions, goals, six-month history, tips.
- `app/charts.js` — the SVG donut and bar chart, drawn from the same figures the tables show.
- `app/views.js` — the five page renderers, each a function of the same state.
- `app/app.js` — state, hash routing, and the wiring for every form and button.
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-frontend.ts` (unchanged).
- `screenshots/` — four real renders of the running site: dashboard, transactions and budgets at desktop size, dashboard at phone size (390 × 844).

## Run it

Serve `app/` with any static server and open it, for example:

```sh
cd app && python3 -m http.server 8080
```

then open <http://localhost:8080>. To build the hand-in output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
