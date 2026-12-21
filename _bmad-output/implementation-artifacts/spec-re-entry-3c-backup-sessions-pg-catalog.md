---
title: 'Re-entry step 3c: the backup''s sessions in a consumer database resolve names in pg_catalog alone'
type: 'bugfix'
created: '2026-12-21'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: '3f6f638eb72fe808b70a5b5468963026ce5c71c3'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** The re-entry plan requires every superuser session that the estate Postgres's nightly backup and its restore check open in a consumer's database to resolve names through `pg_catalog` alone, and a test to hold that for every such session.

**Approach:** `ops/postgres-backup.sh` and `ops/postgres-restore-verify.sh` start their counting sessions with `PGOPTIONS='-c search_path=pg_catalog,pg_temp -c restrict_nonsystem_relation_kind=view,foreign-table'` handed to `psql` through `docker exec -e`: a startup option outranks any setting the database or a role carries, and the second option refuses a view or foreign table outside the system's own relations (those initdb creates), as `pg_dump` sets it for its own session. The suite's `docker` stub learns `-e`, and a case holds both options on every `psql` session either script opens in a database other than `postgres`, and the set of clients the night runs. `ops/postgres-backup.md` states it, and gains a block that installs both scripts on the box with the restore check's image set to the image the instance runs. One local commit on `dev`.

**Required behavior:** every superuser session that the nightly backup and its restore check open in a consumer's database resolves names through `pg_catalog` alone, and a test holds that for every such session. No PRD requirement names it yet; re-entry step 4 adds the security requirement.

**Decisions (the Operator, 2026-12-21, in the request and in this session):** the two scripts, their suite and `ops/postgres-backup.md` change, and the commit subject, this spec and the comments state the required behavior; nothing touches the box or GitHub; gates are the root typecheck and tests, the suite, and both scripts run against a throwaway Postgres from `ops/postgres/compose.yml`'s image, never the live instance, with a probe database owned by a role that is not a superuser, proving the sessions resolve built-in names; this step's Intents are worded neutrally. **After review, the same day:** the relation-kind option joins the search path in both scripts (scope "pin plus guard"), and a pre-existing security finding, tracked privately, is deferred; the scripts reach the box through a standalone reinstall in `ops/postgres-backup.md`, which step 3e runs before its Postgres retry ("standalone reinstall"). **Reworded with the Operator, 2026-12-21:** two phrases of this Intent, after the independent verifier's first round.

</frozen-after-approval>

## Implementation Notes

- **The sessions.** The nightly job opens one superuser `psql` session in each consumer database, the one that exports the dump's snapshot and counts every table inside it; the restore check opens one in each restored database to count it again. Both now hand the two options to `docker exec -e`, so `psql` sends them when it connects and the server applies them ahead of any `ALTER DATABASE` or `ALTER ROLE` setting. `pg_temp` sits last so it is never searched first. The count reads `information_schema`, whose views initdb creates among the system relations, so it runs under the second option unchanged. The jobs' other connections are the database list, which runs in `postgres`; `pg_dump` and `pg_restore`, which set an empty search path as they connect; and `createdb` and `pg_isready`, which run no query in a consumer's database.
- **The suite.** The `docker` stub in `ops/__tests__/postgres-backup.test.ts` skips one `-e NAME=VALUE`, after an optional `-i`. The case "opens every superuser session in a consumer database with pg_catalog names and no non-system view" runs the configured night and holds, in order: the four `psql` sessions outside `postgres` (the instance's and the throwaway's, for each of the two databases), each carrying both options; and the exact set of clients the night runs, so a new client fails the case until someone decides how it connects.
- **The record.** `ops/postgres-backup.md` § The method states both options in stage 3 and in the restore proof, with a dated amendment, and the new § Installing the scripts again holds the block and its expected output. Pending Operator action 6 is that block, once `main` carries this change.
- **Reaching the box.** The block runs once `main` carries this change and its Deploy has run, since the box's checkout is reset to `main`. It installs both scripts with the restore check's image set to the image the instance runs, so `ops/postgres.md` § Minor releases step 1's check of the installed copy still holds; that run then saves these copies, installs the checkout's in its step 6 and restores the saved ones if it rolls back, so the change stays installed either way.

## Review Triage Log

Four layers ran: Blind Hunter, Ponytail Review, ECC Verification Loop, Security Audit (Guidance). Design Review skipped: no `.scss`, `.css` or `.tsx` file changed.

| # | Layer | Finding | Verdict | Route |
|---|---|---|---|---|
| 1 | Blind Hunter, Security Audit | Required: the same sessions also refuse views and foreign tables outside the system's own relations, as `pg_dump`'s session does | medium | patch, with the Operator's ruling: the relation-kind option joins the search path in both scripts, held by the suite and proved off the box |
| 2 | Security Audit | Pre-existing security finding, tracked privately | medium | defer: reported for private tracking, with the Operator's ruling |
| 3 | Security Audit | Pre-existing security finding, tracked privately | low | defer: reported for private tracking |
| 4 | Blind Hunter | The fix reached the box only through a release that stays | medium | patch, with the Operator's ruling: § Installing the scripts again |
| 5 | Blind Hunter | The spec did not say the commit must reach `main` before step 3e | low | patch: under Reaching the box and in the block's preconditions |
| 6 | Blind Hunter, Verification Loop, Security Audit | The spec said more than the Security paragraph allows | medium | patch: Verification states outcomes only, and the Intent is worded under this step's neutral-wording ruling |
| 7 | Blind Hunter | The restore check's half had no control run of its own | low | patch: the half is held by the suite and by the off-box run |
| 8 | Blind Hunter, Verification Loop | Pre-existing security finding, tracked privately | low | defer: reported for private tracking |
| 9 | Blind Hunter | The case checked `psql` sessions only | low | patch: the case holds the exact set of clients |
| 10 | Blind Hunter, Verification Loop | The record changed without a date, and its restore-proof paragraph lost its wrap | low | patch: a dated amendment, the paragraph rewrapped, and pending action 6 |
| 11 | Blind Hunter | "Pinned to `pg_catalog`" left out `pg_temp` | low | patch: both comments and the record's amendment say where it sits and why |
| 12 | Ponytail | The stub's option loop was longer than the four call shapes need | low | patch: one line for `-e` |
| 13 | Blind Hunter, Verification Loop | No triage log and no verifier verdict | medium | patch: this log and the verifier below |

## Independent verifier

**Round 1, 2026-12-21, a separate agent that took no part in writing the change: FAIL, on this spec's wording; the scripts, the suite and the record needed no change of behavior.** It passed the scripts (checked against PostgreSQL 18.7's own sources), the suite, which it ran with the root typecheck and suite on this tree, and the record against `ops/postgres.md` § Minor releases. It failed four passages that said more than the Security paragraph allows (one inside the frozen Intent, reworded with the Operator), and proposed five smaller corrections: a triage row, `pg_temp` in the restore check's comment, a precise description of the second option, a dated amendment to § Install and first run step 3, and a word in these notes; with its optional sha line in the reinstall block, each is in as it wrote them.

**Round 2, 2026-12-21, the same agent: PASS.** Each correction reads as it wrote them, the suite and the root gates hold on the final tree, and two ragged paragraphs in the record were then rewrapped on its advice.

## Verification

**Commands, 2026-12-21, on the final tree:**
- `corepack pnpm typecheck`: exit 0.
- `corepack pnpm test --run`: 81 files passed; the seven WSL-bash suites under `ops/__tests__/` failed with "WSL did not answer" (DW-135) and passed alone with `--no-file-parallelism`, 188 passed and 1 skipped: 88 files, 2048 passed, 4 skipped.
- `corepack pnpm exec vitest run --no-file-parallelism ops/__tests__/postgres-backup.test.ts`: 21 passed, 1 skipped.
- `bash -n` on both scripts: clean; both stay LF and mode 100755.

**Planted, each restored from a copy and compared with `cmp` afterwards:**
- The relation-kind option dropped from `ops/postgres-backup.sh`: `AssertionError: expected 'exec -i -e PGOPTIONS=-c search_path=p…' to contain '-e PGOPTIONS=-c search_path=pg_catalo…'`.
- The same dropped from `ops/postgres-restore-verify.sh`: `AssertionError: expected 'exec -e PGOPTIONS=-c search_path=pg_c…' to contain '-e PGOPTIONS=-c search_path=pg_catalo…'`.
- A new client (`docker exec ... vacuumdb --version`) added to the night: `AssertionError: expected [ 'createdb', 'pg_dump', …(4) ] to deeply equal [ 'createdb', 'pg_dump', …(3) ]`.
- The fixture holding one database where it holds two: `AssertionError: expected [ 'instance umami', 'throwaway umami' ] to deeply equal [ 'instance cuatro_tracker', …(3) ]`, the session list that keeps the case from passing on no sessions.
- The restore check's count pointed at `postgres` instead of the restored database: `AssertionError: expected 1 to be +0`, the night's exit status, since the counts no longer match.

**Off the box, 2026-12-21**, against a throwaway `postgres:18.7-trixie` (container `3c-pg-c5`, no published port), never the live instance, holding a probe database owned by a role that is not a superuser. At 21:07:39Z `ops/postgres-backup.sh` from this tree, with its restore check beside it and no offsite configuration, exited 75 as designed: `restore=verified-local`, the restore check `dumps=1 sha256=match restore=ok tables=1 rows=3 exit=0`, and the counts file naming `public.probe_t` with `3`, the built-in result; both consumer-database sessions carried both options. A view of the probe role's own, read under the two options, was refused with "access to non-system view ... is restricted", and the count under them still read `public.probe_t 3`. It ran from Git Bash with two scratch stand-ins: a no-op `flock`, which Git Bash lacks, and a `docker` wrapper that named the restore check's throwaway `3c-restore-verify-<pid>` with `--rm` (its own exit trap removed it) and passed an interactive session's stdin and stdout through MSYS pipes; every other argument reached the Docker CLI unchanged.

**§ Installing the scripts again, rehearsed 2026-12-21** at 21:41:44Z and 21:41:45Z: the block cut from the record by script, `/home/deploy` mapped to a scratch folder (its checkout to this one) and the instance's name to a throwaway by the same wrapper. Against `3c-pg-c5`, whose image is the checkout's, it printed the checkout's sha, `postgres:18.7-trixie`, nothing from either `cmp`, and `1`, and the installed restore check equals the checkout's; against a `redis:7-alpine` throwaway (`3c-redis`, removed afterwards), it printed the sha, `redis:7-alpine`, nothing from either `cmp`, and `1`, and the installed restore check differs from the checkout's in its `IMAGE` line alone. Git Bash cannot show the 0700 modes `install` and `chmod` set on Linux.

**Not run here:** `ci.yml` runs this suite on GitHub on the push to `dev`, and the orchestrating session reads it on the pushed sha. The scripts reach the box only through step 3e.
