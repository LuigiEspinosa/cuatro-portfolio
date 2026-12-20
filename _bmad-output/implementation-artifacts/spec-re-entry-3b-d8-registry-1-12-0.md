---
title: 'Re-entry step 3b (D8): Registry 1.12.0, Traefik in the cuatro-portfolio entry'
type: 'chore'
created: '2026-12-20'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: 'f5fa2ab5f76c78132c53c2d2310c7ad799e824fc'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** The Registry's `cuatro-portfolio` entry names Caddy in `tech`. Traefik has been the estate's edge since 2026-10-01 (`ops/caddy-retirement.md`), and FR-9 asks for an accurate `tech`.

**Approach:** Release Registry 1.12.0, whose only change is that Traefik replaces Caddy in that entry's `tech` (the Operator's ruling of 2026-12-04), with the one test that pins the released version. Every other entry stays as it is. One local commit on `dev`, not pushed; the served copy changes when `main` deploys.

**Decision (the Operator, 2026-12-20, in this session):** the rendered-output suite runs in CI's `rendered-output` job on the pushed sha only, and this session pulls no image.

</frozen-after-approval>

## Implementation Notes

- `contracts/registry.json`: `contract_version` 1.11.0 to 1.12.0, and `Caddy` to `Traefik` in place in the `cuatro-portfolio` entry. A value change is a minor (`contracts/registry.schema.json`, the `contract_version` description).
- `ops/__tests__/registry-schema.test.ts`, 'the committed Registry': the version pin, with its dated comment. Planted: with the Registry at 1.12.0 and the pin still at 1.11.0, 'carries the envelope AD-4 and AD-5 fix, and the entries Story 2.5 authored' failed, `AssertionError: expected '1.12.0' to be '1.11.0'` (1 failed, 106 passed); with the pin moved, 107 passed.
- Every other mention of 1.11.0 in `ops/` is dated history and stays. The draft of this spec also moved one in `ops/contract-adoption.md`; the review showed it sits under a count dated 2026-10-18, so the edit was reverted and the line taken out of the Approach, which now says only what the Operator's brief for this step asked.
- D8 is the re-entry plan's decision on this entry. The Operator ruled it on 2026-12-04; that record is private, and this step's brief repeats it.
- `list-wheel`, `streamvault` and `mutuo` also name Caddy. The ruling covers `cuatro-portfolio` alone. `list-wheel` is accurate, its container serving its files through its own Caddy (`ops/routing-inventory.md`); the other two were not assessed.
- `ops/registry-verification.mjs` was not run: it checks each entry's `source`, `live`, `token_contract`, `demo` and `identity`, none of which changes, and it reaches hosts outside this session's network allowance. The scheduled run reads the Registry on `main`.
- The homepage's Suite Directory shows the value. The browser suite's one baseline is `/work`, whose chips come from `content/work`, and no browser test reads the Directory's `tech` text.
- After the push, the orchestrating session reads every workflow on the full sha, `rendered-output` and `lighthouse.yml` among them. After `main` deploys, `https://cuatro.dev/contracts/registry.json` reads `contract_version` 1.12.0, and the homepage's entry names Traefik.

## Review Triage Log

Three layers ran on 2026-12-20: Blind Hunter (B), Ponytail (P) and the ECC Verification Loop (ECC). Design Review and Security Audit were skipped: no UI, auth, compose or workflow file changed. Ponytail found nothing to cut. A defer goes to the completion report (the Operator's ruling of 2026-10-18).

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 1 | B | The `ops/contract-adoption.md` edit rewrote a dated observation | medium | patch: reverted |
| 2 | B | The spec's reason for that edit contradicted itself | low | patch, with 1 |
| 3 | B | The ruling and the id D8 have no source a reader can follow | low | patch: Implementation Notes |
| 4 | B | No test holds the new `tech` value | low | rejected: no test names a single entry's `tech` array, the earlier `tech` change (1.7.0) included, and a test that copies a Registry value proves nothing about what runs. `identity` and `demo` are also held by `ops/__tests__/registry-verification.test.ts`, because the verification compares them with what the host answers; nothing observes `tech` |
| 5 | B | `README.md` presents Caddy as the edge | low | defer: predates this change and is outside the ruling; reported |
| 6 | B | Comments in `docker-compose.yml` do too | low | defer, as 5; reported |
| 7 | B | The other three entries naming Caddy go unmentioned | low | patch: Implementation Notes |
| 8 | B | Nothing says who reads CI's browser result | low | patch: Implementation Notes |
| 9 | B | Nothing checks the release once it is live | low | patch: Implementation Notes |
| 10 | B | Verification lists expectations, not results | low | patch: results added before the commit |
| 11 | B | The verifier and triage sections are empty | false | both are filled before the commit, in the workflow's order |
| 12 | B | The test comment broke its block's wrapping | low | patch |

## Independent verifier

**Round 1, 2026-12-20, a separate agent that took no part in writing the change: FAIL, on two statements of this spec; the Registry and the test needed no edit.** Triage row 4 and the note on `ops/registry-verification.mjs` each said less than the verification covers; both are corrected as it proposed. It found held: the change is those two values and nothing else, by parsing both versions; the records' account of the edge and of `list-wheel`; both Registry gates, the typecheck and six suites (401 tests); the plant, reproduced on scratch copies; no test, script or Hub file holding the old version or value as current; and the committed text. It did not check the ruling of 2026-12-04, the decision of 2026-12-20, which review layers ran, the full suite or the Hub build.

**Round 2, 2026-12-20, the same agent: PASS.** Both corrections read as it wrote them, the record of round 1 is accurate, and nothing else changed.

## Verification

**Commands:**
- `node ops/registry-schema.mjs`, `node ops/contract-purity.mjs`: exit 0
- `corepack pnpm typecheck`: exit 0
- `corepack pnpm test --run`: every file passes; a WSL-bash suite failing a case after about 30 s is re-run alone (DW-135)
- `corepack pnpm --filter hub build`: exit 0, and the published copy carries 1.12.0
- `git status --porcelain`: empty after the commit

**Results on the final tree, 2026-12-20, before the commit:** `node ops/registry-schema.mjs` and `node ops/contract-purity.mjs` exit 0; `corepack pnpm typecheck` exit 0; the full suite in two parts run together, every file covered once: 81 files, 1860 passed and 3 skipped, and the seven WSL-bash suites with `--no-file-parallelism`, 187 passed and 1 skipped, 2047 passed and 4 skipped of 2051. `corepack pnpm --filter hub build` exit 0 (the ECC Verification Loop's run), and its published copy equals `contracts/registry.json` at 1.12.0. The browser suite runs in CI (Decision).
