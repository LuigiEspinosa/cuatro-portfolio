---
title: 'Re-entry step 3c (U6): the tracker on next 15.5.31'
type: 'chore'
created: '2026-12-21'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: '7e3b23971e6bc367bb987835780600eb8579f730'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `apps/tracker/package.json` pins `next` at `^15.5.29`, which `pnpm-lock.yaml` resolves to 15.5.29. The re-entry plan's U6 moves the tracker to the latest 15.5 patch; its move to Next 16 is a later story (ruling D11).

**Approach:** Take 15.5.31, the latest 15.5 patch at or past 15.5.31 published at least three days before this change, written as the current pin is (`^15.5.31`), and refresh `pnpm-lock.yaml` with `corepack pnpm install`. One local commit on `dev`; step 3e rolls the tracker by hand once `main` carries it.

**Required behavior:** the tracker runs a Next.js release outside the range of every advisory Next.js has published. No PRD requirement names it yet; re-entry step 4 adds the security requirement.

**Decisions (the Operator, 2026-12-21, in the request and in this session):** the release is the latest patch in the line, at or past the named version, published at least three days ago, and sits outside every range in `gh api repos/vercel/next.js/security-advisories`; only `next` moves, `@next/env` and `eslint-config-next` stay unless a release note or a gate needs them; no new build script is approved; nothing touches the box or GitHub; a box step beyond `ops/tracker-cutover.md` § Later rollouts is written there in this commit, and no run record is written; gates are the root typecheck and tests and the tracker's own typecheck, tests against a throwaway `redis:7-alpine` on 127.0.0.1:6379, and build; the tracker's build may fetch its `next/font/google` faces from Google Fonts (ruled in this session); this step's Intents are worded neutrally (ruled in this session).

</frozen-after-approval>

## Implementation Notes

- **The release.** npm lists 15.5.29 (2026-11-03) and 15.5.31 (2026-12-15T21:16:00Z) and no 15.5.30, whose tag the repository holds without a release; `backport` points at 15.5.31 when read at 2026-12-21T15:56Z, and its GitHub release is dated 2026-12-15T21:23:41Z. 15.5.31 is the latest 15.5 patch and over five days old.
- **The advisory check, 2026-12-21**, with the method and command `spec-re-entry-3c-u6-hub-next-16-5-3.md` records (87 advisories, 198 entries, ranges normalised, three read by hand, open-ended ranges read against the fixed release for the candidate's line). Result: 15.5.31 sits outside every range. It matches six ranges as written: two list a 15-line fix at or below 15.5.31, two are 15-line halves whose fix the entry writes as `15.5.?` and 15.5.27's notes name, one is the 16-line half of an advisory whose 15-line half ends below 15.5.24, and one is a 2024 advisory whose 13-line range is written without an upper bound: its fixes, 14.2.10 (2024-09-11) and 13.5.7 (2024-09-17), came before 15.0.0 (2024-10-21). Control: 15.5.0, which nothing here runs, lands inside each of the eight advisories published 2026-12-15. Five more entries put their commas between lower bounds or whole ranges, where they read as OR; so read, each takes in 15.5.31 and lists a 15.5 fix at or below 15.5.10. The global database lists nothing against `next` 15.5.31.
- **What the release changes for the tracker.** Its tag is 15 commits past 15.5.29 (`gh api repos/vercel/next.js/compare/v15.5.29...v15.5.31`): ten `[lts-maintenance]` changes, three CI or test commits and two version commits, one of them the unreleased `v15.5.30`. None asks a config or code change in the tracker.
- **The `next@15>postcss` override** in `pnpm-workspace.yaml` still applies: `next` 15.5.31 pins `postcss` 8.4.31 exactly, as 15.5.29 did, so the override's value and comment hold.
- **Dependencies.** Only the tracker's chain moves. The lockfile replaces `next` 15.5.29 and its eight `@next/swc-*` with 15.5.31, adds `@next/env` 15.5.31, and re-keys three snapshots whose peer is the tracker's `next` (`next-auth` 4.24.15, `@next-auth/prisma-adapter` 1.0.7, `@sentry/nextjs` 10.75.2) at their own versions. `next`'s snapshot now takes `caniuse-lite` 1.0.30001830, already in the lockfile, and its optional `sharp` resolves 0.35.6 through a new snapshot, `sharp@0.35.6(@types/node@22.19.15)`, of the release the Hub's change brought. The tracker's own `sharp ^0.35.5` stays 0.35.5, which no tracker module imports, so its image now carries both copies (triage row 3); `@next/env ^15.5.13` stays 15.5.13 (`next` brings its own), and `eslint-config-next` stays `^15.1.6`. Both releases bundle the same React build, 19.2.0-canary-0bdb9206-20250818. The global database lists nothing against `@next/env` or `@next/swc-linux-x64-gnu` 15.5.31, `caniuse-lite` 1.0.30001830, `sharp` 0.35.6 or libvips 1.3.5, and `lovell/sharp`'s five advisories all end below 0.35.5.
- **The install.** `corepack pnpm install` printed "Packages: +7 -12" on this host and the same standing "Ignored build scripts" line for `@prisma/client` and `msgpackr-extract` that `ignoredBuiltDependencies` names; no new build script asked for approval.
- **The build's environment.** The tracker's `lib/env.ts` validates its variables when a route loads, and `apps/tracker/Dockerfile` builds with `SKIP_ENV_VALIDATION=1` and `NEXT_TELEMETRY_DISABLED=1`. A first local build without them stopped at page-data collection on 15 unset variables; the gate below runs with the image's two flags.
- **Standing output.** The build prints Prisma's warning that `package.json#prisma` is deprecated, webpack's "Critical dependency" warning from `require-in-the-middle` under `@sentry/nextjs` and eleven `layout.session_fetch_failed` lines from the tracker's logger while it prerenders. Image (tracker) run 50836258524, on `c6e5b1d7e85c77bc3b8a8653b4ea4f325320ef41` at Next.js 15.5.29, prints the same two warnings and the same eleven lines.
- **No box step.** Nothing in 15.5.31 asks a new variable, migration or config, so the Later rollouts paragraph of `ops/tracker-cutover.md` § The sequence covers step 3e's roll as written.

## Review Triage Log

Four layers ran: Blind Hunter, Ponytail Review, ECC Verification Loop, Security Audit (Guidance). Design Review skipped: no `.scss`, `.css` or `.tsx` file changed.

| # | Layer | Finding | Verdict | Route |
|---|---|---|---|---|
| 1 | Ponytail | The tracker's `@next/env` devDependency has had no user since an earlier commit | low | rejected: the Decisions keep `@next/env`; reported for a later change |
| 2 | Blind Hunter | The control sat inside only four of the eight advisories published 2026-12-15 | low | patch: 15.5.0 |
| 3 | Blind Hunter, Verification Loop | A new `sharp@0.35.6` snapshot went unnamed, and the image now carries two `sharp` copies | low | patch: recorded under Dependencies; both kept, since the Decisions move only `next`; reported for a later change |
| 4 | Blind Hunter | The release-notes claim needed the tag compare, and the unreleased `v15.5.30` tag went unnamed | medium | patch |
| 5 | Blind Hunter | "Not run here" named Lighthouse and left out `ci.yml` and the image workflows | low | patch |
| 6 | Blind Hunter | Standing output left out Prisma's deprecation warning | low | patch |
| 7 | Blind Hunter | The 2024 advisory is not cleared by the per-line reading the note states | low | patch: its fixes' dates clear it |
| 8 | Blind Hunter, Security Audit | No advisory read for the packages that move with `next` | low | patch |
| 9 | Blind Hunter | The flaky suites went unnamed, and the re-run's skipped count was missing | low | patch |
| 10 | Blind Hunter | The runbook citation named a heading that does not exist | low | patch: the Later rollouts paragraph of § The sequence |
| 11 | Blind Hunter | "No box step" weighed only variables, migrations and config, and a probe after the roll was proposed | low | rejected: the release asks no box step, so the runbook gains none; the probe goes to the completion report for step 3e |
| 12 | Blind Hunter, Verification Loop | No triage log, no verifier verdict and no final-tree run | medium | patch: this log, the gates again and the verifier below |
| 13 | Blind Hunter | The throwaway Redis was still running | low | patch: kept for the independent verifier's run, then removed (Verification) |
| 14 | Security Audit | Pre-existing security findings, tracked privately | low | defer: reported for private tracking |
| 15 | Security Audit | Other applications are outside this change | false | they move in this step's next changes |

## Independent verifier

**Round 1, 2026-12-21, a separate agent that took no part in writing the change: FAIL, on triage row 13 alone; the change needed no edit.** It passed the diff's scope, the release choice and the advisory reading, which it redid on its own, and re-ran every gate this spec records with the same results. Row 13 said the throwaway Redis was removed while it still ran for the verifier's own run; it is removed now and the row and Verification say so, as it proposed, with its optional note on comma-separated ranges in narrower words.

**Round 2, 2026-12-21, the same agent: PASS.** Both points read as true, the narrower wording matches its own count of the comma-separated entries, and nothing else changed.

## Verification

**Commands, 2026-12-21 (each on this tree):**
- `corepack pnpm typecheck`: exit 0.
- `corepack pnpm test --run`: 85 files passed; `demo-reset`, `deploy-remote` and `library-backup` under `ops/__tests__/` failed one case each with "WSL did not answer" (DW-135) and passed alone with `--no-file-parallelism`, 124 passed and none skipped: 88 files, 2047 passed, 4 skipped.
- `corepack pnpm --filter tracker typecheck`: exit 0.
- `corepack pnpm --filter tracker test`, against `redis:7-alpine` as container `3c-redis` on 127.0.0.1:6379: 109 files, 1240 passed, 5 skipped, exit 0. The five are `lib/__tests__/demo-reset.test.ts`'s database cases, which need the Postgres service CI's test job provides.
- `SKIP_ENV_VALIDATION=1 NEXT_TELEMETRY_DISABLED=1 corepack pnpm --filter tracker build`: exit 0, "Next.js 15.5.31", with the standing output above.

**Again on the final tree, after the review patches:** the root typecheck exit 0 and the suite 88 files, 2047 passed, 4 skipped, with no WSL failure this run; the tracker's typecheck exit 0, its suite 109 files, 1240 passed, 5 skipped, and its build exit 0 on Next.js 15.5.31.

**After the independent verifier's run:** the throwaway Redis, container `3c-redis`, removed with `docker rm -f 3c-redis`.

**Not run here:** the tracker's demo-reset database cases, which `ci.yml`'s test job runs, and the four image workflows, which each install this lockfile; all five run on GitHub on the push to `dev`, and `image-tracker.yml` is the one that serves a request on 15.5.31 (`/api/ready`). The orchestrating session reads each on the pushed sha. Lighthouse CI runs at the promotion and builds the Hub only.
