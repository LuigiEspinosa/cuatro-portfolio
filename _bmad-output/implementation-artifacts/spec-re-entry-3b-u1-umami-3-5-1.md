---
title: 'Re-entry step 3b (U1): Umami 3.5.1 by digest'
type: 'chore'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: []
baseline_commit: '8461d69e91a76a1c270aab494d3348951dd7a9ca'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `docker-compose.yml` pins Umami 3.4.0 on its server and migration lines. The re-entry plan's U1 moves analytics to the latest 3.5 release, 3.5.1 (published 2026-12-02), which brings migration `27_add_error_tracking`, a required `APP_SECRET`, and server-side rules for the seeded password and two-factor that the box run must meet.

**Approach:** Move both pins to 3.5.1 by the image index digest GHCR serves for the tag, with the test example and the compose comments that name 3.4.0; pass the server a two-factor key; write the box steps for this and any later Umami version into `ops/postgres.md` as a standing `### Later rollouts` under § Moving Umami. One local commit on `dev`; the box runs it in step 3d.

**Decisions (the Operator, 2026-12-18, in this session):** two-factor is wired: the server takes `TWO_FACTOR_ENCRYPTION_KEY=${UMAMI_TWO_FACTOR_ENCRYPTION_KEY-}` (defaulted for `UMAMI_DB_PASSWORD`'s reason), and the runbook gains the Operator's key and enrollment steps; DW-316, whose owner this change is, is reported for routing and not done here; the spec is kept whole over 1,600 tokens.

## Boundaries & Constraints

**Always:** pin by release and index digest, as the current lines do, both lines in one commit; the runbook exports `HUB_TAG`, migrates before the server starts (AD-23), and prints no secret (a count or a length, never a value).

**Never:** touch the box, GitHub or a secret file; push; edit dated history or a statement of what the box runs now (`ops/estate.md`, `ops/routing-inventory.md`, § Moving Umami's sequence and run record, § The budget's observed cells); do DW-316's work; change a board row or file a DW.

</frozen-after-approval>

## Code Map

- `docker-compose.yml`: the `anchor-umami` and `anchor-umami-migrate` image lines; the comment above them names 3.4.0 in its pool sentence and its provenance sentence, and says why `UMAMI_DB_PASSWORD` is defaulted; the server's environment.
- `docker/__tests__/compose.test.ts`, describe 'the Umami services': `umamiFaults` guards each property; `PINNED` takes any release with a digest; the floating-tag case lists `'3.4.0'` as a release without its digest.
- `ops/postgres.md` § Moving Umami (Story 4-7): § The sequence is the one-time move (history, unchanged); the new subsection follows § Umami move run, 2026-09-30. Its backup precondition reads `/home/deploy/backups/estate-postgres/backup.log` as `ops/tracker-cutover.md` does.
- Unchanged: `ops/visitor-instrumentation.md`, whose derivations hold in 3.5.1 (below).

### Evidence, read 2026-12-18

- `gh release list -R umami-software/umami`: v3.5.1 2026-12-02T23:12:08Z, latest; between it and 3.4.0, v3.4.1 (2026-10-23) and v3.5.0 (2026-11-12).
- GHCR registry API, `Docker-Content-Digest` of `manifests/3.5.1` under the index media types: `sha256:3a7d6bc4a873db874c0674fd38cddb2507d416dc7beccacd19e2d196d02222a0`, an OCI index with linux/amd64 and linux/arm64. The same request for `3.4.0` returns the current pin, so the method matches it. The amd64 config: created 2026-12-02T23:15:53Z, Node 22.23.5, `HOSTNAME=0.0.0.0`.
- The notes, each checked in the source at tags v3.4.0 and v3.5.1:
  - 3.4.1: Next.js 16.4.2, React 19.3.1, a pinned Node base; no migration.
  - 3.5.0: `src/instrumentation.ts` calls `getAppSecret()` at startup, which throws on an empty value, and compose passes `${UMAMI_APP_SECRET}`. Migration 27 creates three tables and their indexes and touches no existing table, so 3.4.0 serves beside it. `hasDefaultPassword` holds only while the seeded user keeps the seed's hash, and the box's admin password was set by the Operator (`ops/routing-inventory.md`). Two-factor: offered only when `TWO_FACTOR_ENCRYPTION_KEY` holds 64 hex digits, enforced only under a global, user or team policy; the enrolled secret is encrypted with the key, backup codes are bcrypt hashes; both live on Settings, Security. `/api/config` is removed; nothing here calls it. `TRUSTED_PROXIES` is opt-in, and nothing here sets it.
  - 3.5.1: Next.js 16.4.6, Node 22.23.5; no migration; the tracker records back/forward page views, and custom events count toward visit duration (no reading here uses either).
- Unchanged at v3.5.1: `scripts/check-db.js` (honors `SKIP_DB_MIGRATION`); `start-docker.sh`, which now also exports `HOSTNAME=0.0.0.0`; the Dockerfile's `curl` and Prisma 7.10.0; `/api/heartbeat`; the pool, `new PrismaPg({ connectionString })` with no pool option; the session and visit derivation (now `src/lib/collection-session.ts`); the tracker's event attributes; the two-factor key check.

## Tasks & Acceptance

**Execution:**
- [x] `docker-compose.yml`: both image lines to `ghcr.io/umami-software/umami:3.5.1@sha256:3a7d6bc4a873db874c0674fd38cddb2507d416dc7beccacd19e2d196d02222a0`; the pool and provenance sentences name 3.5.1, its date and how the digest was read; the server passes the two-factor key, defaulted, with one comment line on why it matters.
- [x] `docker/__tests__/compose.test.ts`: `umamiFaults` refuses a server without the key line; `'3.4.0'` becomes `'3.5.1'` in the floating-tag case. Plant both: break the guard each one holds once, watch its case fail, restore, and record each failure's output under Implementation Notes.
- [x] `ops/postgres.md`: `### Later rollouts`: the key, once; preconditions (the night's backup line, the new reference on both services, the running server, `UMAMI_APP_SECRET` and the key by count); pull; migrate; recreate and verify (image, health, no boot migration, heartbeat, the key's length, last migration); the Operator's sign-in, password if asked, two-factor enrollment and a fresh page view; the record step; a rollback to the previous digest by an override file. Marked not rehearsed.

**Acceptance Criteria:**
- Given the compose file, when the suite runs, then 'the Umami services' passes with both lines on the 3.5.1 digest and the key passed, and fails with the key line removed.
- Given a later Umami version, when the Operator follows § Later rollouts, then each step is a command with its expected output, none prints a secret, the block survives `set -euo pipefail`, and the migration runs before the server.
- Given the change, when committed, then it is one subject-only commit on local `dev`, not pushed, with typecheck and the full suite green and the tree clean.

## Implementation Notes

- **Graphify.** `graphify affected "umamiFaults"` named no affected nodes: the guard and its `KEY` constant
  live in the describe block alone.
- **Plant 1, the key line.** The server's `TWO_FACTOR_ENCRYPTION_KEY` line removed from `docker-compose.yml`;
  `corepack pnpm test --run docker/__tests__/compose.test.ts` read `Tests  2 failed | 28 passed (30)`:
  ```
  FAIL  docker/__tests__/compose.test.ts > the Umami services > pins an exact release and digest, migrates as a one-off from it, passes the two-factor key, and reaches umami at estate-postgres
  AssertionError: expected [ Array(1) ] to deeply equal []
  - []
  + [
  +   "the server is not passed the two-factor key",
  + ]
  FAIL  docker/__tests__/compose.test.ts > the Umami services > names a floating tag, a boot migration, a missing two-factor key, a missing one-off, the old database and a missing healthcheck
  AssertionError: expected [ …(2) ] to deeply equal [ Array(1) ]
    [
      "the migration does not run the server's pinned image",
  +   "the server is not passed the two-factor key",
    ]
  ```
  Restored from a copy, `cmp` identical; 30 passed.
- **Plant 2, the guard.** The key check removed from `umamiFaults`; the planted case that drops `KEY`'s line,
  in 'names a floating tag, a boot migration, a missing two-factor key, ...', read
  `Tests  1 failed | 29 passed (30)`:
  ```
  AssertionError: expected [] to deeply equal [ Array(1) ]
  - [
  -   "the server is not passed the two-factor key",
  - ]
  + []
  ```
  Restored, `cmp` identical; 30 passed.
- **Plant 3, `'3.5.1'` in the floating-tag case.** `PINNED`'s digest made optional
  (`(?:@sha256:[0-9a-f]{64})?`), so a release without its digest would pass for pinned;
  `Tests  1 failed | 29 passed (30)`:
  ```
  AssertionError: 3.5.1: expected 'the migration does not run the server…' to be 'the server image is not an exact rele…' // Object.is equality
  Expected: "the server image is not an exact release and digest"
  Received: "the migration does not run the server's pinned image"
  ```
  Restored, `cmp` identical; 30 passed.
- **§ Later rollouts against stubs, not a rehearsal.** No box, network or image was used (the run's brief).
  A harness outside the repository extracted the section's six `bash` blocks and its two inline commands
  verbatim, mapped `/home/deploy` and `.env.production` to a scratch tree with made-up values, and ran them
  in Git Bash under `set -euo pipefail`, with `docker`, `git`, `uptime` and `install` stubbed (MSYS cannot
  apply `install -m 700` to a Windows temp directory). Steps 1 to 5 as one file: exit 0, pull, migrate and
  `up` called in that order, the key appended as its own line to a file ending without a newline, the
  override holding the previous reference, and `2`, `running healthy`, `1`, `1`, `0`, `{"ok":true}`, `64`
  as the section states. Each step as its own file: exit 0 each. Steps 1 and 2 again after the recreate:
  `already set`, then exit 1 at the guard, the override unchanged. A backup line ending `exit=1`, an
  unhealthy server, and no `UMAMI_APP_SECRET`: exit 1 each, before any pull, migrate or `up`. The rollback:
  the previous reference `healthy`, `{"ok":true}`. Step 6's query read `ROLLED` from its file. The key's
  value appeared in no output and no stub call. What compose, Docker, Umami and the box actually print is
  not tested by this.
- **Compose itself, on the workstation** (Docker Compose v5.8.1; the box read 5.3.1 on 2026-12-18), against
  a scratch copy of `docker-compose.yml` with made-up values and no `.env` beside it, so nothing pulled
  and no real value read: `config --images anchor-umami` and the migration's both printed the 3.5.1 digest
  reference, and step 2's `grep -cxF` counted `2`; through step 2's override, `config --images` printed the
  3.4.0 reference while `TWO_FACTOR_ENCRYPTION_KEY` (64 characters) and `SKIP_DB_MIGRATION` stayed. With no
  key in the env file, `config` exited 0, the key empty and no warning naming it, so a Hub deploy before
  step 1 interpolates as before.
- **Verification.** `corepack pnpm typecheck`: exit 0. `corepack pnpm test --run`: 88 files, 2051 tests,
  2037 passed, 4 skipped, 10 failed, every failure in the six WSL-bash suites (`demo-reset`,
  `deploy-remote`, `library-backup`, `postgres-backup`, `tournament-backup`, `tracker-backup`) and each
  "WSL did not answer ... wrote its own error, not the script's" after 23 to 33 seconds (DW-135). The six
  re-run together failed eight other cases the same way; each re-run alone passed, 28, 30, 66, 20 with 1
  skipped, 15 and 11, exit 0 each. None of the six reads a file this change touches.
- **Left to the orchestrating session.** The commit: this run's brief said to leave every change
  uncommitted, so the one subject-only commit on `dev` and the clean-tree check are not done here.
- **DW-316.** This change to `anchor-umami` meets its trigger (`ops/postgres.md` § Standing triggers). Not
  done here, as the spec rules; reported for routing.
- **Amended by the orchestrating session after the implementer**, in § Later rollouts: step 1 now has the
  Operator file a copy of the key in the password manager by hand, from an editor, as the option the
  Operator chose said; step 2 says what a `0` for `UMAMI_APP_SECRET` means and what the Operator does about
  it; the opening says the steps have not run "on Docker or the box", since the stub harness above ran
  them; one overlong line rewrapped. `check-db.js` at v3.5.1 logs nothing when `SKIP_DB_MIGRATION` is set,
  so step 5's `0` for `migrat` holds.
- **Review fixes by the implementer, 2026-12-18**, by Review Triage Log row. Row 1: `SECRET` and an
  exact-line check in `umamiFaults` ("the server is not passed the app secret"), with its planted case in
  'names a floating tag, ...' (plants 4 and 5 below). In § Later rollouts: row 21, the opening names the
  stand-in run and the Compose reads; rows 15 and 33, the 3.5.1 paragraph is now the first release
  reading, and step 7 records each later one; row 39, the precondition and step 2's counts; row 22,
  `set -euo pipefail` opens the shared block; row 12, the key is copied from `nano -v`; rows 23 and 24,
  the backup line must carry today's or yesterday's UTC date; row 17, step 2's digest literals are gone;
  row 14, the `UMAMI_APP_SECRET` remedy; rows 35 and 25, `--wait-timeout 300` on both `up` lines and a
  count of `Database connection successful`; rows 4, 9, 26, 27 and 29, step 6; rows 10, 30, 31 and 33,
  step 7; rows 18, 34 and 38, the rollback. **One departure from the review's example:** the backup check
  anchors on `^postgres-backup ts=`, not `^ts=`, since `ops/postgres-backup.sh` writes its `PROGRAM`,
  `postgres-backup`, before `ts=` on every summary line, and `^ts=` would refuse every night.
- **Plant 4, the secret guard.** Its check removed from `umamiFaults`; the planted case read
  `Tests  1 failed | 29 passed (30)`:
  ```
  FAIL  docker/__tests__/compose.test.ts > the Umami services > names a floating tag, a boot migration, a missing two-factor key, a missing one-off, the old database and a missing healthcheck
  AssertionError: expected [] to deeply equal [ Array(1) ]
  - [
  -   "the server is not passed the app secret",
  - ]
  + []
  ```
  Restored, `cmp` identical.
- **Plant 5, the secret line.** The server's `APP_SECRET` line removed from `docker-compose.yml`, the
  regression row 1 found green; `Tests  2 failed | 28 passed (30)`:
  ```
  FAIL  docker/__tests__/compose.test.ts > the Umami services > pins an exact release and digest, migrates as a one-off from it, passes the two-factor key, and reaches umami at estate-postgres
  AssertionError: expected [ Array(1) ] to deeply equal []
  - []
  + [
  +   "the server is not passed the app secret",
  + ]
  FAIL  docker/__tests__/compose.test.ts > the Umami services > names a floating tag, a boot migration, a missing two-factor key, a missing one-off, the old database and a missing healthcheck
  AssertionError: expected [ …(2) ] to deeply equal [ Array(1) ]
    [
      "the migration does not run the server's pinned image",
  +   "the server is not passed the app secret",
    ]
  ```
  Restored, `cmp` identical; 30 passed.
- **The stand-in run, again, on the amended section.** The harness no longer adds a `set -euo pipefail` of
  its own, so the shared block's first line is what stops each failing case. Steps 1 to 5 as one file:
  exit 0, with the new `1` for `Database connection successful`; each step as its own file: exit 0 each;
  steps 1 and 2 after the recreate: exit 1 at the guard, the override unchanged; a night ending `exit=1`,
  a night three days old, an unhealthy server, and no `UMAMI_APP_SECRET`: exit 1 each, before any pull,
  migrate or `up`; a night dated yesterday: exit 0; step 6's query: a `1` line and a `2` line; the
  rollback: the previous reference `healthy`, `{"ok":true}`, `64`. The key's value appeared in no output
  and no stub call. No `docker` or `docker compose` command ran in this round.
- **Tests run in this round**, the suites covering the edited files: `corepack pnpm test --run
  docker/__tests__/compose.test.ts ops/__tests__/postgres-init.test.ts ops/__tests__/ops-record-titles.test.ts`,
  3 files, 49 passed.

## Spec Change Log

## Review Triage Log

Six layers ran on 2026-12-18: Blind Hunter (B), Edge Case Hunter (E), Verification Gap (VG), Ponytail (P), ECC Verification Loop (ECC) and Security Audit (S), the last because the diff touches a compose file. Design Review was skipped: no `.scss`, `.css` or `.tsx` file under `apps/` changed. Claims about Umami's behavior were checked in its source at tags v3.4.0 and v3.5.1. Under the Operator's ruling of 2026-10-18 no finding is deferred to `deferred-work.md`; a defer goes to the completion report.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 1 | VG | No test holds the server's `APP_SECRET` line, which 3.5.1 makes a start condition | medium | patch: an exact-line guard in `umamiFaults` with a planted case (pre-verified: both variants of the regression stayed green) |
| 2 | B | The same | medium | grouped with 1 |
| 3 | S | A missing key may switch two-factor off silently | false | the sign-in route at both tags answers 503 for an enrolled account when the key is missing or malformed |
| 4 | S | Enrolling may not enforce, and step 6 tests only the success path | low | patch: enforcement holds (an enrolled account is always asked for a code, whatever the policy), but step 6 checks a wrong code is refused before the right one is accepted |
| 5 | S | Pre-existing security finding, tracked privately | maybe-false | defer: reported for private tracking |
| 6 | S | Pre-existing security finding, tracked privately | maybe-false | defer: reported for private tracking |
| 7 | S | A rollback to 3.4.0 after step 6 may leave the admin on a password alone | false | 3.4.0's sign-in route carries the same enrolled-account challenge and reads the same key |
| 8 | S | The new error collector takes unbounded writes, or renders their text as HTML | false | 3.5.1's collector caps the payload, checks the website, validates a session token when one is sent, filters bots and blocked addresses, and keeps a per-website quota; Umami's source holds no `dangerouslySetInnerHTML` (GitHub code search, default branch), so stored text renders as text |
| 9 | S | Step 6 enrolls on every later release, and its text implies the admin has no second factor yet | medium | patch: step 6 confirms the second factor holds and enrolls only if it is not enrolled |
| 10 | S | Step 7's "whether a password was asked" could put a credential exposure in a public file | medium | patch: the public record says the sign-in worked; a password prompt goes to the private findings file |
| 11 | S | Pre-existing security finding, tracked privately | low | defer: reported for private tracking |
| 12 | S | An editor's yank register can keep a copy of the key on the box | low | patch: the key is copied from a read-only view |
| 13 | S | Pre-existing security finding, tracked privately | maybe-false | defer: reported for private tracking |
| 14 | ECC | Step 2 counts only a non-empty `APP_SECRET`, and the text understates what 3.5.1 refuses | low | patch: the text names the empty and the placeholder value; the count stays, since an absent line is the case met in practice |
| 15 | P | The 3.5.1 paragraph repeats the steps | low | patch: shortened to the release's reading, which step 7 records for each later release (with 33) |
| 16 | P | Step 1's closing count repeats step 2's | false | step 1 may run as its own file, and its count is then the only proof the append landed |
| 17 | P | Step 2's expected output carries two digest literals that will go stale | low | patch: removed; the record keeps each run's values |
| 18 | P | The rollback paragraph repeats why the previous release serves the schema | low | patch: shortened |
| 19 | B | DW-316's record still reads as a trigger never met, and the key adds a second defaulted secret | low | defer: the Operator ruled DW-316 reported for routing on 2026-12-18; the record's line belongs to that routing |
| 20 | B | The test comment traces the control to a step id, not a PRD id | false | the comment explains a guard and states no security requirement; the PRD holds no two-factor requirement, and committed comments cite story and step ids alike |
| 21 | B | "No step has run on Docker or the box" misstates what was checked | low | patch: the opening names the stub run and the Compose reads |
| 22 | B | The shared block has no `set -euo pipefail`, which every stop relies on | medium | patch: its first line |
| 23 | B | The backup gate accepts a stale `exit=0` line | medium | patch: the line's `ts=` must be today's or yesterday's UTC date |
| 24 | E | The same | medium | grouped with 23 |
| 25 | B | Nothing shows the new release reached its database | low | patch: step 5 counts `check-db.js`'s `Database connection successful`, which exits the boot when the connection fails |
| 26 | B | Step 6 expects only the page-view line | low | patch: a custom-event line too |
| 27 | B | Enrollment is not gated on the key's copy being filed | medium | patch: step 6 opens with that confirmation, and step 7 records it |
| 28 | E | The same | medium | grouped with 27 |
| 29 | B | Step 6 has no branch for a sign-in that asks no code, a lost authenticator or a lost key | low | patch: one line each |
| 30 | B | Step 7 names neither § Live credentials nor the restore record for the key | low | patch: both join step 7's amendment list |
| 31 | B | Step 7 leaves out § The budget's `umami` row and § Migration discipline item 3, which still name 3.4.0 | low | patch: both join step 7's list |
| 32 | E | The same, the budget row | low | grouped with 31 |
| 33 | B | Later releases' readings have no home | low | patch: step 7 records each release's reading (with 15) |
| 34 | B | The rollback does not observe the key | low | patch: the key-length line |
| 35 | E | `up --wait` can wait without end on a crash-looping release | low | patch: `--wait-timeout 300` on both `up` lines |
| 36 | E | A present but malformed key line has no repair path, and the `APP_SECRET` remedy would append a duplicate | low | the remedy wording is patched (set by hand in an editor); the malformed-key branch is rejected: unlikely in practice, and the fix adds a branch |
| 37 | E | `APP_SECRET` set to whitespace, a quoted empty value or a shell export passes the count | low | rejected: unlikely in practice, the fix parses resolved compose output, and such a value fails visibly at step 5 into the rollback; the wording part is 14 |
| 38 | E | A failing rollback has no next step | low | patch: one sentence |
| 39 | E | A newly required variable needs an `environment:` line as well, since the service has no `env_file` | medium | patch: the precondition and step 2's counts say so |
| 40 | S | Pre-existing security finding, tracked privately | maybe-false | defer: reported for private tracking |

## Design Notes

- **A recreate, not `docker rollout`.** `up -d --wait anchor-umami` is what this box has run for this service (§ Umami move run); beacons sent while it restarts are lost, as in the move's 50 seconds.
- **The rollback** runs the previous release by its digest through an override file; migration 27 only adds tables, and 3.4.0 reads the same two-factor key.
- **Spec size.** About 1,800 tokens by estimate (7,267 characters, 1,038 words at the plan check) against the 1,600-token standard; the Operator ruled Keep, 2026-12-18, in this session.

## Independent verifier

**Round 1, 2026-12-18, a separate agent that took no part in writing the change: FAIL, on one blocking point.** This spec stated details of security leads this change does not fix. Fixed: each such lead now reads only "pre-existing security finding, tracked privately", and its details went to the completion report for private tracking. Its low findings: the two Umami test titles did not name the app secret (renamed by the orchestrating session); step 2 did not say where a later release's count lines come from (now it does); this spec showed no full-suite run after the review patches (the run made then is now recorded below); and the key's copy from `nano -v` shows the whole file on the Operator's screen (left as it is, since every value there is the Operator's own). It found held: the version and the digest, read again from GHCR's registry API, with 3.4.0's equal to the baseline pin; the release notes; the source claims it read at the tags (migration 27, the app secret, `check-db.js`, the two-factor key and the sign-in route, the heartbeat, the pool, the Dockerfile); the five plants, re-run on scratch copies; the runbook's lines that need no Docker, run on made-up inputs; and the gates. It did not check the image's config, the backup codes' hashing or their place in Settings, the session and visit derivation, the tracker's event attributes, or anything Docker, Compose, Umami or the box prints.

**Round 2, 2026-12-18, the same agent: FAIL, on wording.** Parts of this spec and of the record above still pointed toward open leads, and the record overstated what round 1 checked. Fixed: the record above is rewritten, and every open lead now reads only "pre-existing security finding, tracked privately".

**Round 3, 2026-12-18, the same agent: FAIL, on wording.** The record of the rounds still pointed toward an open lead, and one route said more than it should. Fixed: the record of the rounds is rewritten to locate nothing, and every lead tracked privately carries the same route.

**Round 4, 2026-12-18, the same agent: PASS.** Each fix held, and the changed lines brought nothing new against its seven checks; this round it also read, at the tag, the one behavior claim it had not read before, and found it true. The three tracked files were unchanged since its round 2, and the frozen block since its round 1.

## Verification

**Commands:**
- `corepack pnpm typecheck`: exit 0
- `corepack pnpm test --run`: every file passes; a WSL-bash suite failing a case after about 30 s is re-run alone (DW-135)
- `git status --porcelain`: empty after the commit

**Results on the patched tree, 2026-12-18** (local `dev` at `8461d69` with this change, after the review patches): `corepack pnpm typecheck` exit 0. `corepack pnpm test --run`: 81 of 88 files passed; each of the other seven, the WSL-bash suites (`demo-reset`, `deploy-remote`, `library-backup`, `postgres-backup`, `postgres-init`, `tournament-backup`, `tracker-backup`), failed cases only with `WSL did not answer` (19 cases, DW-135), and those seven re-run alone with `--no-file-parallelism` passed, 187 tests and 1 skipped, exit 0: 2047 passed and 4 skipped of 2051 in all. After the orchestrating session renamed two test titles for the verifier's first round: `docker/__tests__/compose.test.ts` 30 passed, typecheck exit 0.

**Results on the final tree, 2026-12-18, before the commit:** `corepack pnpm typecheck` exit 0. `corepack pnpm test --run`: 81 of 88 files passed; the seven WSL-bash suites failed 17 cases, 16 with `WSL did not answer` and one `postgres-init` case exiting 1 with empty output, both forms of DW-135; those seven re-run alone with `--no-file-parallelism` passed, 187 tests and 1 skipped, exit 0: 2047 passed and 4 skipped of 2051.
