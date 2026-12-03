# Token Launch Radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/gdd-sys/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/gdd-sys/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A token launch radar for make.fun's `token-radar-01` bounty: it reads the sealed
DefiLlama snapshot (`/input/snapshot.json`), ranks every pre-token protocol by the
implied value of a token launched at its current record, and shows a reader how to
farm each one.

## Model — `radar-2-comps` (comparable multiples)

Each pre-token protocol is priced like the tokens of live protocols in the same line
of business. The market's own multiple — market cap per dollar of TVL — is measured
per category from the live-token protocols in the snapshot and applied to the
protocol's TVL:

```
implied = TVL × category multiple × growth × maturity × breadth
```

- **category multiple** — median mcap/TVL of live tokens in the category (≥3 live,
  else the market median of 0.2138×), clamped to 0.02–1.5×
- **growth** — 1 + clamp(7-day TVL change, −50%, +100%) × 0.5
- **maturity** — 0.7 + min(age, 4y)/4y × 0.3 (unknown age: 365 days)
- **breadth** — 1 + 0.03 × extra chains (max 1.15×)

No protocol name is special-cased. The board covers all 40 watchlist protocols plus
every other rankable pre-token protocol (158 early rows below the $50M floor) — 198
rows. Wrapped, staked and bridged products of tokens that already trade are kept
out of the early rows, the same rule the watchlist uses. Live-token protocols are
shown separately at the market's own value, never mixed into the ranking.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <path to snapshot.json>
```

Requires Node 22.18+ (runs on Node 24 too). Writes `out/board.json`, `out/data.js`,
`out/dashboard/`, `out/screenshots/` and `out/dossier.json`. The program is
deterministic: two runs write byte-identical output.

## Dashboard

Static, no network: `dashboard/index.html` + `app.css` + `app.js`, data from
`data.js`. Sortable board, filters (search, category, chain, min TVL, watchlist
only), a detail view for every protocol with its value breakdown and six-step farm
plan, plus the live-token comparables and the category multiples the model used.
`?slug=<slug>` opens a detail view; `?watch=1` filters to the watchlist.

## Layout

- `main.ts` — entrypoint: reads the snapshot, writes the board, data, dashboard,
  screenshots and dossier
- `lib/model.ts` — the comparable-multiple model, farm plans, board validation
- `vendor/makefun-board.ts` — vendored make.fun dossier library from the kit
- `dashboard/` — the static page
- `screenshots/` — board, detail and filtered views (1280×900 PNG)

## License

MIT — see `LICENSE`.
