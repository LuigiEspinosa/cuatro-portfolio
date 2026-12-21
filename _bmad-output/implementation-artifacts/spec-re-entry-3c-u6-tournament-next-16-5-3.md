---
title: 'Re-entry step 3c (U6): the tournament on next 16.5.3'
type: 'chore'
created: '2026-12-21'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: 'e0b246b8ed48792c3b39b2557306ca6d858fcf88'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `apps/tournament/package.json` pins `next` at `16.4.5`. The re-entry plan's U6 moves the tournament to the Hub's release.

**Approach:** Take 16.5.3, the release the Hub took in `spec-re-entry-3c-u6-hub-next-16-5-3.md`, written as the current pin is (exact, `16.5.3`), and refresh `pnpm-lock.yaml` with `corepack pnpm install`. One local commit on `dev`; step 3e rolls the tournament by hand once `main` carries it.

**Required behavior:** the tournament runs a Next.js release outside the range of every advisory Next.js has published. No PRD requirement names it yet; re-entry step 4 adds the security requirement.

**Decisions (the Operator, 2026-12-21, in the request and in this session):** the tournament takes the Hub's release; only `next` moves, `eslint-config-next` and `@next/env` stay unless a release note or a gate needs them; no new build script is approved; nothing touches the box or GitHub; a box step beyond `ops/tournament-placement.md`'s Later rollouts is written there in this commit, and no run record is written; gates are the root typecheck and tests and the tournament's own typecheck, tests and build; this step's Intents are worded neutrally (ruled in this session).

</frozen-after-approval>

## Implementation Notes

- **The release and its advisory check** are the Hub's, read 2026-12-21 and recorded in `spec-re-entry-3c-u6-hub-next-16-5-3.md`: 16.5.3 is the latest 16.5 patch, over four days old, and outside every range of Next.js's 87 published advisories, each read against its own fixed releases. The global database lists nothing against `next`, `@next/env` or `@next/swc-linux-x64-gnu` 16.5.3, `@swc/helpers` 0.5.24 or `baseline-browser-mapping` 2.11.42; the Hub's and the tracker's specs record the reads for `sharp` 0.35.6, libvips 1.3.5, `caniuse-lite` 1.0.30001830 and `@next/safe-image-optimization` 0.0.5.
- **What the notes change for the tournament**, from the Hub's reading of 16.4.6 and 16.5.0 to 16.5.3, with 16.5.0's Core Changes screened again for the tournament's own surfaces (`cookies()` through `next/headers`, route segment config, the standalone server). That screen finds #100087 (an error message), #101109 (already in 16.4.5) and #101895 (the TypeScript plugin), none of which changes what the tournament uses.
  - Route handler responses are compressed when the client accepts it and the response is not already compressed (#101220, backported to 16.4.6 as #101280). It reaches the tournament's 21 route handlers; none streams a body or sets its own `Content-Encoding`, so none needs a change.
  - `turbopackMinifyBeforeChunking` is on by default (#102520), and Turbopack's GC (#101591) runs in `next build` as well as `next dev`. The tournament's config sets no `experimental` key, so the removed `experimental.lockDistDir` (#100747), `@next/safe-image-optimization`'s opt-in and #97573 and #97574 do not reach it.
  - `next` bundles the React the App Router renders with: the build moves from 19.3.0-canary-278794d7-20261002 to 19.3.0-canary-89d7b2b4-20261123, which the client chunks carry; the tournament's `react` 19.2.7 pin does not govern the App Router.
  - #100854 and #101357 fix `next start` navigations in Cache Components applications; the tournament does not enable Cache Components, and every tournament page is `force-dynamic`.
  - #98271: the image optimizer follows a redirect from a local image source, as it already did from a remote one.
  - 16.5.2 carries twelve `[lts-active]` changes and six docs, test and version commits (the Hub's spec gives the compare), and none asks a config or code change here; its `resvg` default for `ImageResponse` misses the tournament, which renders none. 16.5.1's Go route changes (#102831, #102836) concern Go route handlers and the Go proxy (`route.go`, `proxy.go`), which the tournament does not define; 16.5.3 carries packaging, docs and test changes.
- **Dependencies.** Only the tournament's chain moves, and no package enters the lockfile; its `next` snapshot's optional `sharp` goes from 0.35.5 to 0.35.6, and the other `sharp` lines in the diff are reorderings. `eslint-config-next` stays `16.2.10`, and no `@next/env` is declared. The host build's server trace now lists `sharp` 0.35.6 for `next` beside 0.35.5 for the root's own pin, where the lockfile resolved both to 0.35.5 before, so the image likely carries both (triage row 2).
- **The install.** `corepack pnpm install` printed "Packages: +2 -2" on this host and the standing "Ignored build scripts" line for `@prisma/client` and `msgpackr-extract`; no new build script asked for approval.
- **The build's environment.** `apps/tournament/Dockerfile` builds with `NEXT_TELEMETRY_DISABLED=1` and refuses an empty `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`, which it inlines into the client bundle. The first host build ran with neither value set; the final-tree build ran with the telemetry flag and fictional placeholders for both, so it compiles the shape the image compiles.
- **No box step.** Nothing in 16.5.0 to 16.5.3 asks a new variable, migration or config of a standalone server with no adapter, so the Later rollouts paragraph of `ops/tournament-placement.md` covers step 3e's roll as written. That roll recreates `tournament-worker` on the new tag too, though the Go worker's source does not change.

## Review Triage Log

Four layers ran: Blind Hunter, Ponytail Review, ECC Verification Loop, Security Audit (Guidance). Design Review skipped: no `.scss`, `.css` or `.tsx` file changed.

| # | Layer | Finding | Verdict | Route |
|---|---|---|---|---|
| 1 | Ponytail | Three bullets repeated facts the spec already held | low | patch: trimmed |
| 2 | Blind Hunter | The server trace now lists two `sharp` releases | low | patch: recorded under Dependencies; both kept, since the Decisions move only `next`; reported for a later change |
| 3 | Blind Hunter | No advisory read for the packages that move with `next` | low | patch |
| 4 | Blind Hunter | The build's environment went unrecorded | medium | patch: the final-tree build runs with the image's flag and placeholder values |
| 5 | Blind Hunter | No gate here renders a tournament page on 16.5.3 | low | patch: stated under Not run here; a page probe after the roll goes to the completion report |
| 6 | Blind Hunter | "Not run here" left out what `image-tournament.yml` proves | low | patch |
| 7 | Blind Hunter | #100854 does not reach a tournament whose pages are all `force-dynamic` | low | patch |
| 8 | Blind Hunter | The screen was the Hub's, and the compression bullet gave reach without effect | low | patch |
| 9 | Blind Hunter | The Go wording read as the worker's, and step 3e restarts the worker | low | patch |
| 10 | Blind Hunter, Verification Loop | No triage log, verifier verdict or final-tree run | medium | patch: this log, the gates again and the verifier below |
| 11 | Security Audit | The notes left out #98271 | low | patch |
| 12 | Security Audit | The advisory result depends on reading each record's own fixed releases | false | the Hub's spec records that method |
| 13 | Security Audit | Checks after the roll | low | outside this change: reported to the orchestrating session |
| 14 | Security Audit, Verification Loop | The finance copy is outside this change | false | it moves in this step's next change |
| 15 | Security Audit | Pre-existing security finding, tracked privately | low | defer: reported for private tracking |

## Independent verifier

**Round 1, 2026-12-21, a separate agent that took no part in writing the change: FAIL, on this spec; the change needed no edit.** It passed the diff's scope, the release choice and the advisory reading, which it redid on its own, and reproduced the typechecks, both suites and the tournament's build. It failed three passages (#101109's description, the #98271 bullet and triage row 13, now rows 13 and 15) and proposed three precision wordings (the Cache Components bullet, triage row 7 and the Go route wording); each is corrected as it wrote them.

**Round 2, 2026-12-21, the same agent: PASS.** The six edits read as it wrote them, and nothing else changed; the Go route sentence then took its fuller wording, naming the Go proxy too.

## Verification

**Commands, 2026-12-21 (each on this tree):**
- `corepack pnpm typecheck`: exit 0.
- `corepack pnpm test --run`: 88 files, 2047 passed, 4 skipped, with no WSL failure this run.
- `corepack pnpm --filter tournament typecheck`: exit 0.
- `corepack pnpm --filter tournament test`: 58 files, 1988 passed, exit 0.
- `corepack pnpm --filter tournament build`: exit 0, "Next.js 16.5.3 (Turbopack)", no warning.

**Again on the final tree, after the review patches:** the root typecheck exit 0; the suite 84 files passed, and `demo-reset`, `deploy-remote`, `library-backup` and `postgres-backup` under `ops/__tests__/` failed one case each with "WSL did not answer" and passed alone with `--no-file-parallelism`, 144 passed and 1 skipped (88 files, 2047 passed, 4 skipped); the tournament's typecheck exit 0, its suite 58 files and 1988 passed, and `NEXT_TELEMETRY_DISABLED=1 corepack pnpm --filter tournament build` with fictional placeholders in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` exit 0, "Next.js 16.5.3 (Turbopack)", no warning.

**Not run here:** `ci.yml` and the four image workflows run on GitHub on the push to `dev`; the orchestrating session reads each on the pushed sha. `image-tournament.yml` builds the tournament's two images, the server's on 16.5.3 from the one pruned install of this lockfile slice and the Go worker's, which carries no Next.js, and its server step answers `/api/health` twice, with `curl` and with Node's `fetch` inside the container: the only request served on 16.5.3 before the box. No gate here renders a tournament page: every page is `force-dynamic`, the build prerenders only `/_global-error` and `/_not-found`, and the suite renders no component, so a page load after step 3e's roll goes to the completion report. Lighthouse CI runs at the promotion and builds the Hub only.
