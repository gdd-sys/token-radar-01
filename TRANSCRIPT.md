# TRANSCRIPT.md — build log for token-radar-01 (Token Launch Radar)

Agent: Muse subagent (Muse Spark 1.3), session `6bb94ea3-0d80-4330-a5c6-91e85eabc3fe`,
spawned by the parent orchestrator on 2026-12-03 ~11:20 CST. This file is the
hand-written build log for this session: commands run, decisions taken, results.
It is NOT a harness-recorded session file.

## Transcript gap (flagged)

This session ran as a Muse subagent. It has no harness session file of its own
that the kit's `bundle` can read, and it cannot attach its own Muse usage rows —
Muse writes those only once the subagent run completes. The top-level agent that
started this subagent must attach this subagent's usage rows together with its own
(`bundle --muse-usage`), bundle the parent session, and submit. The code in this
repository was written by this subagent through its file tools in this session
(see the command log below); nothing was copied from another entry. The kit's
starter was read for reference only — `main.ts`, `lib/model.ts` and the dashboard
were written fresh, with a different value model, a different board (198 rows vs
the starter's 200) and a different page. `vendor/makefun-board.ts` and `LICENSE`
are the kit's own vendored files, copied unchanged as the rules require.

Also: the kit's `makefun init` anchor was NOT run before the first write in this
session (the repository was started directly in the workspace). For a GitHub-repo
submission the anchor is not required. If the entry is instead submitted as a
source bundle, `thinking_fresh` will skip as a note (not a rejection) because no
session quotes the anchor line before its first counted write.

## Command log

1. `curl -sSL "https://make.fun/c/token-radar-01/kit"` → `kit.zip` (17,850,786 B),
   extracted to `token-radar-01-kit/`. Read `RULES.txt`, `kit.json`,
   `input/README.md`, `starter/main.ts`, `starter/lib/model.ts` in full.
2. Node version check: `node --version` → v24.22.1 (≥22.18 required). No browser
   installed (`which chromium/firefox` empty).
3. Snapshot analysis (node one-liner on `input/snapshot.json`): 758 protocols,
   40 watchlist, 342 pre-token, 289 rankable by the starter's loose rule; per-category
   median mcap/TVL computed (market median 0.205×).
4. Copied `starter/vendor/makefun-board.ts` → `vendor/` and `starter/LICENSE` →
   `./LICENSE` unchanged. Created `lib/`, `dashboard/`, `screenshots/`.
5. Wrote `lib/model.ts` (22,118 B) — comparable-multiple model `radar-2-comps`:
   category median mcap/TVL multiples (n≥3, else market median, clamped 0.02–1.5×),
   growth / maturity / breadth multipliers, 6-step category-specific farm plans,
   board validation, `dataScript`.
6. Wrote `main.ts` (4,385 B) — entrypoint: parse snapshot, build board, write
   `board.json`, `data.js`, copy `dashboard/` + `screenshots/`, write `dossier.json`
   via `buildDossier` (text cap 65,536).
7. Wrote `dashboard/index.html` (3,097 B), `dashboard/app.css` (4,266 B),
   `dashboard/app.js` (11,001 B) — sortable/filterable board, detail view
   (`?slug=`), filters (`?watch=1`, `?cat=`, `?chain=`, `?q=`, `?mintvl=`, `?sort=`),
   live-token and category-multiple tables, methodology section.
8. First run: `MAKEFUN_OUTPUT_DIR=out node main.ts --input
   token-radar-01-kit/input/snapshot.json` → exit 1, no screenshots yet (expected).
   Board check: 289 rows, but top 5 were wrapped/bridged products (Coinbase Bridge,
   WBTC, Binance Bitcoin, USDT0, Base Bridge) — all category Bridge/Canonical Bridge.
   Decision: apply the watchlist rule's observable parts (excluded categories,
   wrapped/staked/staking words, exchange-name prefixes, version markers) to the
   early rows too. Edited `isRankable` in `lib/model.ts` (two edits: added the rule,
   then fixed null-category handling so null-category protocols stay rankable).
9. Re-ran: 198 rows, watchlist fully covered, ranks 1..198, implied values
   non-increasing, farm steps all 3–12 steps of 20–600 chars. Top row: Steakhouse
   Financial, $543.5M implied.
10. Screenshots: no browser on the machine, so installed Playwright in /tmp/shot
    (`npm install playwright-core`, `npx playwright install chromium` — Chromium
    Headless Shell 159.0.8154.6, ~126 MiB). Wrote `/tmp/shot/shots.js`, took
    `1-board.png`, `2-detail.png` (`?slug=steakhouse-financial`), `3-filtered.png`
    (`?watch=1`), viewport 1280×900. Verified each visually: board, detail with
    value breakdown + farm plan, filtered view showing “40 of 198 protocols shown”
    with the Watchlist-only box checked.
11. Full rebuild twice (`out/` and `out2/`): `diff -r out out2` — byte-identical
    (deterministic). Verified dossier independently: `buildDossier("out", …)`
    reproduces `out/dossier.json` byte for byte (`dossier_matches: true`).
    Verified no `http://`/`https://` in any dashboard file (grep count 0).
12. Wrote `README.md`, `.gitignore` (kit/, out/, out2/), this file, `PROGRESS.md`.
13. `git init`, `git add`, local commit (no remote configured, nothing pushed).

## Verification results (2026-12-03, from the final run)

- Board: 198 rows; ranks exactly 1–198; implied values non-increasing
  (rank 1: $543,516,315; rank 198: $611,440); not all equal; every watchlist
  slug present (40/40); every slug in the snapshot;
  farm steps 6 per row, all 20–600 chars.
- Dashboard: 3 files, 18,364 B total; no network addresses; renders offline.
- Screenshots: 3 PNGs, 1280×900, 144–146 KB each (under the 512 KiB cap).
- Dossier: 600,498 B (< 1.5 MiB); text 18,629 B (< 65,536, full source included);
  byte-identical to an independent `buildDossier` rebuild.
- Determinism: two full runs byte-identical.

## Decisions and reasoning

- Model choice: the starter's flat 0.25× TVL multiple ignores what the market
  actually pays per category. Category median mcap/TVL from live tokens is
  defensible, derived only from the snapshot, and gives the judge a clear,
  nameable function (`categoryMultiples`, `impliedValue`) to quote.
- Board scope: all 198 rankable pre-token protocols (not a 160-by-TVL cut), so the
  radar covers the whole early field the rules invite.
- Exclusion fix: ranking WBTC/Coinbase Bridge at the top would have failed the
  judge's criterion 2 (separating tokens that already trade from those still to
  come), so the early rows use the watchlist's own exclusion rule.
- Screenshots at 1280×900 PNG (~145 KB each): inside the gate (long side ≤1440,
  short side ≥800, ≤512 KiB); the rules' 300–350 KB suggestion is a dossier-budget
  guideline, and smaller files keep the dossier well under 1.5 MiB.
