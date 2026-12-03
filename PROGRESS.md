# PROGRESS.md — token-radar-01 (Token Launch Radar), 2026-12-03

## Status: locally complete, pending confirmation — no submission made

Everything the gate checks is built and verified locally. Nothing has been pushed,
no remote is configured, and no submission of any kind was made (per the red lines).

## What was built today

- **Value model (`lib/model.ts`, `radar-2-comps`)** — a comparable-multiple model
  built only from the snapshot: per-category median mcap/TVL from live-token
  protocols (n≥3, else market median 0.2138×, clamped 0.02–1.5×), times growth,
  maturity and chain-breadth multipliers. No protocol name is special-cased.
- **Board (`out/board.json`, 198 rows)** — all 40 watchlist protocols plus all 158
  other rankable pre-token protocols. Ranks 1–198, implied values non-increasing
  ($543,516,315 → $611,440). Every row has a 6-step farm plan with costs and times.
  Wrapped/staked/bridged products of trading tokens are excluded from the early
  rows by the watchlist rule's observable parts (this fixed an early bug where
  WBTC and Coinbase Bridge topped the board).
- **Dashboard (`dashboard/`, 3 files, 18,364 B)** — dark radar theme, sortable board,
  filters (search, category, chain, min TVL, watchlist-only), detail view for every
  protocol (value breakdown + farm plan), live-token comparables and category
  multiples tables, methodology section. Renders with no network; no `http(s)://`
  anywhere in its source.
- **Program (`main.ts` + `vendor/makefun-board.ts`)** — reads the snapshot, writes
  `board.json`, `data.js`, `dashboard/`, `screenshots/`, `dossier.json`. Two runs
  are byte-identical (deterministic, as the grader requires).
- **Screenshots (`screenshots/`, 3 PNGs, 1280×900, ~145 KB each)** — board, detail
  (`?slug=steakhouse-financial`), filtered (`?watch=1`, “40 of 198 shown”). Taken
  with Playwright + Chromium Headless Shell installed in /tmp/shot (no browser was
  on the machine). All three were visually verified.
- **Dossier (`out/dossier.json`, 600,498 B)** — independently rebuilt with
  `buildDossier` and byte-identical to the program's output; text 18,629 B, so the
  full dashboard source fits under the 65,536 B cap.
- **Repo** — local git repo initialized and committed (no remote, no push).
  `README.md`, `TRANSCRIPT.md` (build log), this file.

## File list

| File | What it is |
|---|---|
| `main.ts` | Entrypoint (Node 22+, stdlib only) |
| `lib/model.ts` | Model, farm plans, board validation |
| `vendor/makefun-board.ts` | Vendored kit dossier library (unchanged) |
| `dashboard/index.html`, `app.css`, `app.js` | The static dashboard |
| `screenshots/1-board.png`, `2-detail.png`, `3-filtered.png` | The three screenshots |
| `out/` | Full program output (board.json, data.js, dashboard/, screenshots/, dossier.json) — gitignored build output, kept as evidence |
| `README.md`, `TRANSCRIPT.md`, `PROGRESS.md`, `LICENSE`, `.gitignore` | Docs and repo files |
| `token-radar-01-kit/` | The downloaded kit (gitignored, kept for reference) |

## Verification done (2026-12-03)

- Board: 198 rows; ranks exactly 1–198; implied non-increasing; 40/40 watchlist
  covered; all slugs in the snapshot; farm steps 6/row, all 20–600 chars.
- Dashboard: renders offline in headless Chromium; all three screenshots visually
  checked; no network addresses in source.
- Dossier: byte-identical to an independent `buildDossier` rebuild; 600,498 B
  (< 1.5 MiB); text 18,629 B (< 65,536).
- Determinism: two full runs `diff -r` clean.
- Node v24.22.1 on this machine (≥22.18 required); grader runs Node 22.23.4.

## Still missing / for later days

1. **Submission (parent/coordinator decision, NOT done today):** create the public
   GitHub repo under the `gdd-sys` account (or a source bundle), add the make.fun
   README badges + GitHub About (`makefun` topic, make.fun website), run
   `node cli/makefun.mjs check --kit . --repo <repo> --transcripts transcripts.tar.gz`,
   then submit. Deadline 2026-12-14 10:00 UTC. Submission limits: max 5/day, 10 total.
2. **Transcripts:** this build ran as a Muse subagent (session
   `6bb94ea3-0d80-4330-a5c6-91e85eabc3fe`); it has no harness session file of its own
   and cannot attach its own Muse usage rows — Muse writes those only once the run
   completes. The top-level agent must attach this subagent's usage rows with its
   own (`bundle --muse-usage`) and bundle the parent session before submitting.
   `TRANSCRIPT.md` is the hand-written build log, not a substitute for that bundle.
   Also note: the kit's `makefun init` anchor was not run before the first write,
   so a source-bundle submission would get `thinking_fresh` as a note, not a
   rejection; a GitHub-repo submission does not need the anchor.
3. **Optional polish (not required for validity):** the “Sort” select label truncates
   slightly at 1280 px (“Implied value ↓”); the filtered screenshot could show a
   category filter instead of watchlist-only; the board could grow if more
   pre-token protocols were ranked (all rankable ones already are — 198 is the
   complete rankable set under the watchlist exclusion rule).
4. **Re-verify before submitting:** re-run `main.ts` fresh, re-check the gate rows
   with the kit CLI, and confirm the repo has no secrets and no kit files tracked.

## Blockers

None for the build. The only open items are the submission-side steps above
(GitHub repo creation, transcript bundling, badges), which need the parent
agent / account holder.
