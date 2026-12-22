---
title: 'Re-entry step 3c (U6): the Hub on next 16.5.3'
type: 'chore'
created: '2026-12-21'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: 'c6e5b1d7e85c77bc3b8a8653b4ea4f325320ef41'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** The root `package.json` pins the Hub's `next` at `^16.4.5`, which `pnpm-lock.yaml` resolves to 16.4.5. The re-entry plan's U6 moves the Hub to the latest 16.5 patch.

**Approach:** Take 16.5.3, the latest 16.5 patch at or past 16.5.2 published at least three days before this change, written as the current pin is (`^16.5.3`), and refresh `pnpm-lock.yaml` with `corepack pnpm install`. One local commit on `dev`; the Hub deploys when the Operator merges the next promotion. The tracker, the tournament and the finance copy move in this step's next three changes.

**Required behavior:** the Hub runs a Next.js release outside the range of every advisory Next.js has published. No PRD requirement names it yet; re-entry step 4 adds the security requirement.

**Decisions (the Operator, 2026-12-21, in the request):** the release is the latest patch in the line, at or past the named version, published at least three days ago, and sits outside every range in `gh api repos/vercel/next.js/security-advisories`; only `next` moves, `eslint-config-next` and `@next/env` stay unless a release note or a gate needs them; no new build script is approved; nothing touches the box or GitHub; gates are the root typecheck and tests, the Hub's build and the rendered-output suite in the pinned container, and CI runs Lighthouse and the image workflows. **Renegotiated with the Operator, 2026-12-21, in this session:** this Intent is worded neutrally and its required behavior is scoped to the Hub, after review (triage rows 2 and 3).

</frozen-after-approval>

## Implementation Notes

- **The release.** npm lists 16.5.0 (2026-12-02), 16.5.1 (12-07), 16.5.2 (12-15) and 16.5.3 (2026-12-17T05:48:56Z), with `latest` on 16.5.3 when read at 2026-12-21T15:56Z; its GitHub release is dated 2026-12-17T14:03:24Z. 16.5.3 is the latest 16.5 patch and over four days old.
- **The advisory check, 2026-12-21.** `gh api -X GET repos/vercel/next.js/security-advisories -f per_page=100 --paginate` returned 87 published advisories carrying 198 entries for the package (two name it `next.js`). A script normalised each range (commas and the space after an operator, `and`, `=>`) and tested it with the repository's `semver`; three ranges it still could not parse were read by hand (one ends below 16.3, two end at 15.4.4). A matched range with no upper bound was read against the fixed release the entry lists for 16.5.3's own line. Result: 16.5.3 sits outside every range. It matches 16 ranges as written; 13 list a 16-line fix at or below 16.5.2, and the other three are open-ended halves for older lines (two whose 15-line fix is 15.5.27, by that release's notes, and a 2024 advisory fixed in 13.5.7 and 14.2.10). Control: 16.5.1, which nothing here runs, lands inside each of the eight advisories published 2026-12-15, so the check finds what it looks for.
- **What the notes change for the Hub**, read in 16.4.6, 16.5.0 to 16.5.3 and the version 16 upgrade guide at v16.5.3 against v16.4.5. 16.5.0's Core Changes were screened by keyword (config keys, images, fonts, route handlers, headers and caching, output and standalone, prerendering, `next start`, types, experimental flags); the rest are Turbopack internals, tests, docs, examples, `next dev` only, internal App Router rendering and navigation refactors (for example #99269, #99618, #100388), and the bundled React upgrades below.
  - Route handler responses are compressed when the client accepts it and the response is not already compressed (#101220, backported to 16.4.6 as #101280). It reaches the Hub's six route handlers under `apps/hub/app/api/` and `apps/hub/app/auth/`.
  - `turbopackMinifyBeforeChunking` is on by default (#102520), so the Hub's client chunks change shape. No gate weighs the real build: `ops/__tests__/asset-budget.test.ts` runs on fixtures.
  - `next start` navigation fixes (#100854, #101357) reach the standalone server the Hub runs.
    - Correction, 2026-12-21, the orchestrating session's review (the Operator, 2026-12-21): both fixes act only in applications with Cache Components enabled, by their own descriptions, and `apps/hub/next.config.js` enables none, so neither changes how the Hub serves today.
  - `next` bundles the React the App Router renders with: 16.5.0 lists thirteen React upgrades in its Core Changes (#99879 to #102309), and the bundled build moves from 19.3.0-canary-278794d7-20261002 to 19.3.0-canary-89d7b2b4-20261123. The Hub's client chunks carry the new build; the root `react` 19.2.4 pin does not govern the App Router.
  - `experimental.lockDistDir` is removed (#100747); no config here sets it. Turbopack's GC is on by default (#101591) for `next dev` and `next build`, and the Hub's config sets no `experimental` key, so GC runs in its build too.
  - `@next/safe-image-optimization` arrives as an experimental opt-in (#101254); `next` loads it only under `experimental.imgOptSafeMode.nextImage`, which the Hub does not set.
  - #97573 and #97574 apply only under `experimental.externalBrowserRuntime`, which the Hub does not set.
  - 16.5.2's tag is 18 commits past 16.5.1 (`gh api repos/vercel/next.js/compare/v16.5.1...v16.5.2`): twelve `[lts-active]` changes, one of which defaults `ImageResponse` to `resvg` over `sharp`, and six docs, test and version commits. None asks a config or code change in the Hub, which renders no `ImageResponse`. 16.5.1 and 16.5.3 carry Go route, packaging, docs and test changes only.
  - The upgrade guide adds the React Hooks lint note for `eslint-config-next` 16, and there is no lint gate here (AGENTS.md).
- **Dependencies.** Only the root importer changes. The lockfile adds 50 packages and removes the root's `next@16.4.5` snapshot; the tournament and the finance copy keep theirs.
  - `next` 16.5.3 with `@next/env` and eight `@next/swc-*` at 16.5.3, and `@swc/helpers` 0.5.24.
  - `@next/safe-image-optimization` 0.0.5 with 11 optional platform packages: MIT, published from `vercel-labs/next-safe-image-optimization` through npm trusted publishing with provenance, no install script, its wasm peer optional.
  - `sharp` 0.35.6 with its `@img/*` packages and libvips 1.3.5, for `next`'s optional `sharp ^0.35.6`. The root's own `sharp ^0.35.5` stays at 0.35.5 for `ops/baseline-diff.mjs`, so two copies sit in the lockfile until a change moves that pin (triage row 1).
  - The Hub's `next` now references `caniuse-lite` 1.0.30001830 and `baseline-browser-mapping` 2.11.42, both already in the lockfile.
  - `@next/env` is not a root dependency, so the Decisions' clause on it has nothing to hold here; `eslint-config-next` stays `^16.1.6`.
  - No advisory in the global database names `sharp` 0.35.6, `@swc/helpers` 0.5.24 or `@next/safe-image-optimization` 0.0.5; `lovell/sharp`'s five advisories all end below 0.35.5, and the new package's repository has published none.
- **The install.** `corepack pnpm install` moved `next` 16.4.5 to 16.5.3 (+8 -1 on this host) and printed "Ignored build scripts" for `@prisma/client` and `msgpackr-extract`, which `pnpm-workspace.yaml` lists under `ignoredBuiltDependencies`; a frozen no-op install prints the same line, so no new build script asked for approval.
- **Surprise: the container's install reaches the host's workspace links.** After the rendered-output run, links under `apps/finance`, `apps/tracker`, `apps/tournament` and `packages/tokens` held targets written inside the container, so `packages/tokens`'s suites failed on the host. `corepack pnpm install --frozen-lockfile --offline --force` relinked them from the local store: every live link resolves and each app resolves its own `next`, and the two token suites pass, 119 of 119. The container's 96 links stay beside them as `.ignored_*` entries (41 in `apps/finance`, 41 in `apps/tracker`, 13 in `apps/tournament`, 1 in `packages/tokens`), which Windows cannot read and nothing resolves through.
- **The client chunks on 16.5.3**, measured on the host build: 29 files under `apps/hub/.next/static/chunks`, 1,897,546 bytes, 590,100 gzipped at level 9. No reading at 16.4.5 was taken (triage row 12).

## Review Triage Log

Four layers ran: Blind Hunter, Ponytail Review, ECC Verification Loop, Security Audit (Guidance). Design Review skipped: no `.scss`, `.css` or `.tsx` file changed.

| # | Layer | Finding | Verdict | Route |
|---|---|---|---|---|
| 1 | Ponytail, Blind Hunter | Two `sharp` copies; move the root pin to `^0.35.6` | low | rejected: the Decisions move only `next`; the root copy serves one ops script and is recorded under Dependencies |
| 2 | Security Audit | The Intent's wording did not follow the Security paragraph | medium | patch, with the Operator's ruling: the Intent is reworded |
| 3 | Blind Hunter | The required behavior covered every placed application while only the Hub moves | medium | patch, same ruling: scoped to the Hub, the others named as this step's next changes |
| 4 | Security Audit, Blind Hunter, Verification Loop | The 16.5.2 bullet said more than the release's own content | medium | patch: the bullet states the release's content only |
| 5 | Security Audit, Blind Hunter | "Published by Vercel's release bot" is inaccurate | low | patch |
| 6 | Blind Hunter | The advisory note was not reproducible: no normalisation, unparsed ranges, the `next.js` name, no control | medium | patch: re-run with normalisation, three ranges read by hand, a control, the command |
| 7 | Blind Hunter | No advisory read for the other moved packages | low | patch: recorded under Dependencies |
| 8 | Blind Hunter | Dependencies omitted `caniuse-lite`, `baseline-browser-mapping` and the `@next/env` clause | low | patch |
| 9 | Blind Hunter | No method for screening 16.5.0's notes, and the `next start` fixes unmentioned | low | patch |
| 10 | Blind Hunter, Verification Loop | No Verification section and no verifier verdict | medium | patch: both sections below |
| 11 | Blind Hunter | The deploy line leaves the promotion's date open | false | the line is the Operator's, and the orchestrating session promotes |
| 12 | Blind Hunter | The chunk change is named but not weighed | low | partly patched: the 16.5.3 size is recorded; a 16.4.5 reading needs a second install and build at the old pin, for a figure no gate reads |
| 13 | Verification Loop | 29 token cases failed after the container run | medium | patch: host links relinked, the suites re-run green (Implementation Notes) |
| 14 | Verification Loop | The container gate was not run by the layer | false | it ran in this session: Verification below |
| 15 | Security Audit | Other applications are outside this change | false | they move in this step's next changes |
| 16 | Security Audit | Pre-existing security finding, tracked privately | low | defer: reported for private tracking |
| 17 | Verification Loop | The harness record does not warn that a container run rewrites host links | low | outside this change: reported to the orchestrating session |
| 18 | Blind Hunter, in the tracker change's review | The 16.5.2 bullet said the release carries only its eight fixes, and the Verification said Lighthouse runs on the push | medium | patch after the commit: both lines corrected and this commit amended before any push (the Operator, 2026-12-21) |

## Independent verifier

**Round 1, 2026-12-21, a separate agent that took no part in writing the change: FAIL, on this spec; the change needed no edit.** It passed the diff's scope (only the root importer and `next` 16.5.3's closure), the release choice and the advisory reading, which it redid on its own, and reproduced the typecheck, the tests and the Hub's build (the rendered-output suite runs only in the container, which it did not start). It failed three statements (Turbopack's GC runs in `next build` too; 16.5.0's bundled React upgrades were left out of the screen; the relink left the container's links as `.ignored_*` entries) and three triage rows that said more than the Security paragraph allows (2, 4 and 16; 15 reworded on its advice). Each is corrected along the lines it proposed; the `.ignored_*` count and the bundled React builds were re-read before they were written.

**Round 2, 2026-12-21, the same agent: FAIL, on two wordings.** The round-1 record overstated which gates it reproduced, and one bullet carried a label it advised dropping; both are corrected as it wrote them, with its optional rewording of round 1's last sentence.

**Round 3, 2026-12-21, the same agent: PASS.** Both wordings read as it wrote them, the records of rounds 1 and 2 are accurate, and nothing else changed.

**Round 4, 2026-12-21, the same agent, after the commit: PASS.** The three edits match the v16.5.1...v16.5.2 compare, the workflow triggers and every app; rounds 1 to 3 had read 16.5.2 from its release notes only. The commit is amended with them, before any push (the Operator, 2026-12-21).

## Verification

**Commands, 2026-12-21 (each on this tree):**
- `corepack pnpm typecheck`: exit 0.
- `corepack pnpm test --run`: 81 files passed; the seven WSL-bash suites failed one case each with "WSL did not answer" after about 30 seconds (DW-135) and passed alone with `--no-file-parallelism`, 187 passed and 1 skipped: 88 files, 2047 passed, 4 skipped.
- `corepack pnpm --filter hub build`: exit 0, "Next.js 16.5.3 (Turbopack)", 13 pages, no warning.
- The rendered-output suite with the AGENTS.md container command, the container named `3c-pw-c1`, 2026-12-21T16:10:41Z to 16:26:07Z: the container installed and served Next.js 16.5.3; 349 passed (8.1m), exit 0; the baseline's sha256 still `93a1aa4e9c8374207ae689707b1e843285ba927fb762ed2f09d105050b9a59d8`.

**Again on the final tree, after the relink and the review patches:** typecheck exit 0; the suite 81 files passed, the same seven WSL-bash suites failed 11 cases with "WSL did not answer" and passed alone, 187 passed and 1 skipped (88 files, 2047 passed, 4 skipped); the Hub's build exit 0 on 16.5.3. The rendered-output suite was not repeated: no file it builds from changed after it ran.

**Not run here:** `image.yml` and the three `image-*.yml` run on GitHub on the push to `dev`, and Lighthouse CI on the promotion to `main`; the orchestrating session reads each on its sha.
