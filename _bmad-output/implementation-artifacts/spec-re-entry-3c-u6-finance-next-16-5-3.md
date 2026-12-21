---
title: 'Re-entry step 3c (U6): the finance copy on next 16.5.3'
type: 'chore'
created: '2026-12-21'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: '05833ba2985704ec02d326fafbc21a8d5d21ce81'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `apps/finance/package.json` pins `next` at `16.4.5`. The re-entry plan's U6 moves the finance copy to the Hub's release; CI images it on every push and nothing places it.

**Approach:** Take 16.5.3, the release the Hub took in `spec-re-entry-3c-u6-hub-next-16-5-3.md`, written as the current pin is (exact, `16.5.3`), and refresh `pnpm-lock.yaml` with `corepack pnpm install`. One local commit on `dev`.

**Required behavior:** the finance copy's image carries a Next.js release outside the range of every advisory Next.js has published. No PRD requirement names it yet; re-entry step 4 adds the security requirement.

**Decisions (the Operator, 2026-12-21, in the request and in this session):** the finance copy takes the Hub's release; only `next` moves, `eslint-config-next` and `@next/env` stay unless a release note or a gate needs them; no new build script is approved; nothing touches the box or GitHub; gates are the root typecheck and tests and the finance copy's own typecheck, tests and build; its build may fetch its `next/font/google` faces from Google Fonts (ruled in this session); this step's Intents are worded neutrally (ruled in this session).

</frozen-after-approval>

## Implementation Notes

- **The release and its advisory check** are the Hub's, recorded in `spec-re-entry-3c-u6-hub-next-16-5-3.md`, and were read again for this change at 2026-12-21T19:52:39Z: still 87 advisories, the latest published 2026-12-15T21:24:17Z and the latest updated 2026-12-17T20:47:37Z; 16.5.3 matches 16 ranges as written and sits outside every one read against its own fixed releases, and the control 16.5.1, which nothing here runs, lands inside the eight published 2026-12-15. The global database lists nothing against `next`, `@next/env` or `@next/swc-linux-x64-gnu` 16.5.3, `@swc/helpers` 0.5.24 or `baseline-browser-mapping` 2.11.42; the Hub's and the tracker's specs record the reads for `sharp` 0.35.6, libvips 1.3.5, `caniuse-lite` 1.0.30001830 and `@next/safe-image-optimization` 0.0.5.
- **What the notes change for the finance copy**, from the Hub's reading of 16.4.6 and 16.5.0 to 16.5.3, with 16.5.0's Core Changes screened again for the finance copy's own surfaces: its fonts, its `next/image`, its proxy, its route handlers and their segment config, `headers()` and `redirect()` in its server components, client navigation, its prerendered output and the standalone server. Beyond the items below the screen finds only internal or opt-in changes (#100333 passes request headers into request stores; #99871 adds an opt-in `prefetch="navigation"`), and three that 16.4.5 already carried: #100158 and #100384, through 16.4.3's backports #100277 and #100423, and #101105.
  - Its `next/font/google` faces: the font data is updated (#100490, #100813, #100863, #101129).
  - Its prerendered output: no full-segment file is written without Cache Components (#101832), and the build writes no `_full.segment.rsc`.
  - Its `next/image`: upstream cache ages are capped at 2^31 seconds (#102588), and the optimizer follows a redirect from a local image source, as it already did from a remote one (#98271). The copy's two `next/image` elements sit behind an unconditional redirect and take SVG sources, which the default loader does not optimize.
  - Route handler responses are compressed when the client accepts it and the response is not already compressed (#101220, backported to 16.4.6 as #101280). It reaches its five route handlers; none streams a body or sets its own `Content-Encoding`, so none needs a change.
  - `turbopackMinifyBeforeChunking` is on by default (#102520), and Turbopack's GC (#101591) runs in `next build` as well as `next dev`. Its config sets only `output`, so the removed `experimental.lockDistDir` (#100747), `@next/safe-image-optimization`'s opt-in, #97573 and #97574, and the Cache Components fixes #100854 and #101357 do not reach it.
  - `next` bundles the React the App Router renders with: the build moves from 19.3.0-canary-278794d7-20261002 to 19.3.0-canary-89d7b2b4-20261123, which its client chunks carry; the copy's exact `react` and `react-dom` 19.2.3 pin does not govern the App Router.
  - 16.5.2 carries twelve `[lts-active]` changes and six docs, test and version commits (the Hub's spec gives the compare), and none asks a config or code change here; its `resvg` default for `ImageResponse` misses the finance copy, which renders none. 16.5.1's Go route changes (#102831, #102836) concern Go route handlers and the Go proxy (`route.go`, `proxy.go`), which the finance copy does not define; 16.5.3 carries packaging, docs and test changes.
- **Dependencies.** Only the finance copy's chain moves. It was the last user of 16.4.5, so the lockfile drops `next` 16.4.5 with its `@next/env` and eight `@next/swc-*`, `@swc/helpers` 0.5.23, `baseline-browser-mapping` 2.11.0 and `caniuse-lite` 1.0.30001792, and adds no package: 16.5.3's closure arrived with the Hub's change. Among the snapshots, the copy's `next` takes a 16.5.3 one on its own peers (`@types/node` 20.19.37, React 19.2.3) whose optional `sharp` is a new `sharp@0.35.6(@types/node@20.19.37)` in place of the 0.35.5 one, and three snapshots whose peer is that `next` re-key at their own versions (`better-auth` 1.7.7, `@storybook/nextjs-vite` 10.6.2, `vite-plugin-storybook-nextjs` 10.6.2); the other `sharp` blocks in the diff are unchanged and appear only because git pairs them with the removed and added ones. The copy's `next` now depends on `@next/safe-image-optimization` 0.0.5 too, which the host's standalone trace leaves out. `eslint-config-next` stays `16.1.6`, and the copy declares no `@next/env` and no `sharp`. The host build's server trace lists `sharp` 0.35.6 for `next` beside 0.35.5 for the root's own pin, so the image likely carries both; both are kept, since the Decisions move only `next`, as the tournament's spec records for its own image. The two Storybook packages import Next.js internals, and no gate here or in CI builds the copy's Storybook, so their fit with 16.5.3 is unverified.
- **The install.** `corepack pnpm install` printed "Packages: +5 -10" on this host and the standing "Ignored build scripts" line for `@prisma/client` and `msgpackr-extract`; no new build script asked for approval.
- **The build's environment and standing output.** `apps/finance/Dockerfile` builds with no variable of its own, as the host build ran, and the host build fetched the three Google Fonts faces (ruled in this session). The build prints Next.js 16's notice that the `middleware` file convention is deprecated in favor of `proxy`, and two Better Auth configuration notices about variables the build does not set, each six times while it collects page data, as Image (finance) run 50836258518 on `c6e5b1d7e85c77bc3b8a8653b4ea4f325320ef41` at Next.js 16.4.5 prints them. On this host the count varies between runs: the two builds here printed each notice seven and eight times, six and then seven while collecting page data and once while generating static pages, which that run does not; the cause is not established (that runner used 3 workers, this host 11). The route table matches that run's: `/`, `/_not-found`, `/login`, `/setup-mfa` and `/verify-mfa` static, eight routes dynamic, and 10 static pages generated; the host's `prerender-manifest.json` lists those five with `/favicon.ico` and `/_global-error`.

## Review Triage Log

Four layers ran: Blind Hunter, Ponytail Review, ECC Verification Loop, Security Audit (Guidance). Design Review skipped: no `.scss`, `.css` or `.tsx` file changed.

| # | Layer | Finding | Verdict | Route |
|---|---|---|---|---|
| 1 | Ponytail | Notes that reach nothing in the image, and a box-step bullet the Intent already covers | low | patch: folded or dropped |
| 2 | Blind Hunter | The `next/image` bullet tied changes to elements that never render | low | patch |
| 3 | Blind Hunter | The standing output counted one Better Auth notice where there are two | low | patch |
| 4 | Blind Hunter | The extra notices' cause was stated, not shown | low | patch: recorded as not established |
| 5 | Blind Hunter | The prerender list had no baseline | low | patch: the route table against run 50836258518's |
| 6 | Blind Hunter | The screen left out the copy's other surfaces, and #101832 | low | patch |
| 7 | Blind Hunter, Verification Loop | "Not run here" left out what no gate runs on 16.5.3 | low | patch |
| 8 | Blind Hunter | The Storybook packages re-key with nothing to verify them | low | patch: stated; no gate builds the copy's Storybook; reported for a later change |
| 9 | Blind Hunter | Dependencies understated the snapshot changes and left out `@next/safe-image-optimization` | low | patch |
| 10 | Blind Hunter | The React statements repeated, and the pin sentence was missing | low | patch |
| 11 | Blind Hunter | The advisory result was inherited without a read of its own | low | patch: read again at 2026-12-21T19:52:39Z |
| 12 | Blind Hunter, Verification Loop | No triage log, verifier verdict or final-tree run | medium | patch: this log, the gates again and the verifier below |
| 13 | Security Audit | Pre-existing security findings, tracked privately | low | defer: reported for private tracking |
| 14 | Security Audit | A pre-existing correctness finding in the finance copy | low | outside this change: reported to the orchestrating session |

## Independent verifier

**Round 1, 2026-12-21, a separate agent that took no part in writing the change: FAIL, on one passage of this spec; the change needed no edit.** It passed the diff's scope, the advisory reading, which it redid on its own, and every gate, which it re-ran. Three changes the notes listed as new (#100158 through #100277, #100384 through #100423, and #101105) were already in 16.4.5; the notes now say so, as it wrote them, with its optional qualifier on the control.

**Round 2, 2026-12-21, the same agent: PASS.** The corrections read as it wrote them, and the closing sentence of the screen holds against everything else 16.4.5 already carried.

## Verification

**Commands, 2026-12-21 (each on this tree):**
- `corepack pnpm typecheck`: exit 0.
- `corepack pnpm test --run`: 81 files passed; the seven WSL-bash suites under `ops/__tests__/` failed eleven cases with "WSL did not answer" (DW-135) and passed alone with `--no-file-parallelism`, 187 passed and 1 skipped: 88 files, 2047 passed, 4 skipped.
- `corepack pnpm --filter finance typecheck`: exit 0.
- `corepack pnpm --filter finance test`: 6 files, 74 passed, exit 0.
- `corepack pnpm --filter finance build`: exit 0, "Next.js 16.5.3 (Turbopack)", with the standing output above.

**Again on the final tree, after the review patches:** the root typecheck exit 0; the suite 81 files passed, and the seven WSL-bash suites failed 13 cases with "WSL did not answer" and passed alone, 187 passed and 1 skipped (88 files, 2047 passed, 4 skipped); the finance copy's typecheck exit 0, its suite 6 files and 74 passed, and its build exit 0, "Next.js 16.5.3 (Turbopack)", 10 static pages, with the standing output above.

**Not run here:** `ci.yml` and the four image workflows run on GitHub on the push to `dev`, and the orchestrating session reads each on the pushed sha; `image-finance.yml` builds the finance image, migrates a throwaway database and answers `/api/health`, and its build log names the Next.js release ("Next.js 16.4.5" in run 50836258518). No gate here runs the copy's proxy redirect, its auth handler, its account handlers or its dynamic pages on 16.5.3: its suite imports no Next.js module, its build renders only the static routes, and the image's probe is `/api/health`, which the matcher leaves out. Lighthouse CI runs at the promotion and builds the Hub only.
