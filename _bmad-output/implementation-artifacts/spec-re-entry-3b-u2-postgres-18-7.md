---
title: 'Re-entry step 3b (U2): the estate Postgres on 18.7'
type: 'chore'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: []
baseline_commit: '403c23485277f7a0495c6b2d221c2ffb4a372e95'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `ops/postgres/compose.yml` pins the estate instance to `postgres:18.6-trixie`. The re-entry plan's U2 moves it to the latest 18.x, 18.7 (released 2026-11-12), whose notes ask for no dump or restore within 18 but for a reindex of the index types they name.

**Approach:** Move the pin as it is written (tag only, `-trixie` kept), the restore check's image and the two test pins; write the standing steps for this and any later 18.x release into `ops/postgres.md`, and say in `ops/postgres-backup.md` how a script change reaches the box. One local commit on `dev`; the box runs it in step 3d.

## Boundaries & Constraints

**Always:** the instance and the restore check run the same image; the runbook prints no secret, survives `set -euo pipefail`, and checks every consumer after the restart.

**Never:** touch the box, GitHub or a secret file; push; edit dated history or a statement of what the box runs now (§ The stack's image row, `ops/estate.md`, `ops/routing-inventory.md`, the other records naming 18.6); move to 19 (N8); change a board row or file a DW.

</frozen-after-approval>

## Code Map

- `ops/postgres/compose.yml`: `image: postgres:18.6-trixie` and its comment.
- `ops/postgres-restore-verify.sh`: `IMAGE='postgres:18.6-trixie'`.
- `ops/__tests__/postgres-backup.test.ts`: the `run --detach` case expects `postgres:18\.6-trixie$`; 'the scripts as committed' expects the compose image `toBe('postgres:18.6-trixie')`. Unchanged: its header's "a real Postgres 18.6" (the 2026-09-30 rehearsal), and `postgres-init.test.ts`, which takes any `18.x-<suffix>`.
- `ops/postgres.md`: a new `## Minor releases` after § Placement run, 2026-09-30, in § The placement's form (`P='docker compose -f ops/postgres/compose.yml'`).
- `ops/postgres-backup.md`: § The method and § Configuration call the scripts' image `postgres:18.6-trixie`: make it "the instance's own image"; § Install and first run gains a line: cron runs the installed copies, so a script change reaches the box only by step 3 again.

### Evidence, read 2026-12-18

- postgresql.org's versions feed: 18.7 is the latest 18 (2026-11-12), and 18.8's release page answers 404; 19.0 (2026-11-19) is a major, deferred.
- Docker Hub: `postgres:18.7-trixie` exists, last pushed 2026-12-16; `18.6-trixie` last pushed 2026-11-06. Both pins are tag only.
- The 18.7 notes, Migration: no dump or restore from 18.x; reindex what the REINDEX entries name; distrust incremental backup files (the estate takes `pg_dump` dumps). The entries: btree indexes on unconstrained `bpchar` and `pg_trgm` GiST indexes, after updating (`cs-tracker` uses `pg_trgm`); GIN indexes if a VACUUM or page-deletion fault is suspected; TOAST indexes on "missing chunk number" errors. C extensions may need a rebuild: every extension here ships in the image.
- `ops/postgres-backup.md` § Install and first run step 3 copies both scripts to `/home/deploy/`; cron runs the copies.

## Tasks & Acceptance

**Execution:**
- [x] `ops/postgres/compose.yml`, `ops/postgres-restore-verify.sh`: `postgres:18.7-trixie`; the compose comment names 18.7, its date, Docker Hub's tag and § Minor releases.
- [x] `ops/__tests__/postgres-backup.test.ts`: both pins to 18.7. Plant each: point the guarded value back at 18.6 once, watch the case fail, restore, and record the output under Implementation Notes (a WSL-bash suite: run it alone with `--no-file-parallelism`).
- [x] `ops/postgres.md` `## Minor releases`, marked not rehearsed: a shared block (`set -euo pipefail`, the checkout, `P`, `NEW` from `$P config --images estate-postgres`, a work folder); preconditions (`main` carries the commit and its Deploy ran; the Operator at hand); 1, read and stop at the first difference, before anything changes: the running image as `OLD` (not `NEW`, and the same major), `healthy`, load15 under 0.60, `show server_version`, invalid indexes per database (`0`) beside a count of exclusion-constraint indexes, a backup run by hand in cron's shape ending `restore=verified` and `exit=0`, the rollback override written, the installed scripts saved after a count of the restore check on `OLD`, and the consumers listed; 2, `$P pull estate-postgres`; 3, between 05 and 40 past the hour, `$P up -d --wait --wait-timeout 300 --timeout 60 estate-postgres`, then image and health, `show server_version`, and a count of databases whose collation version differs from the library's (`0`); 4, `reindexdb -U postgres --all --concurrently` in the container, with the recoveries for a failed rebuild and for exclusion-constraint indexes; 5, the consumers: the same containers, none restarting, the tracker's `/api/ready` database field, `cs-tracker`'s `/`, a `cs_tracker` session, and a fresh page view counted in `umami`; 6, the two backup scripts installed again and a backup run by hand on the new image; 7, record (outputs, each `uptime`, step 6's backup line) and the dated amendments to what the records say the instance runs; a rollback to `OLD` through the override, with the saved scripts reinstalled. Each query as the superuser inside a consumer's database is schema-qualified.
- [x] `ops/postgres-backup.md`: the two version-free phrasings and the install line.

**Acceptance Criteria:**
- Given the committed files, when the suite runs, then the instance's image and the restore check's are both `postgres:18.7-trixie`, held by the two moved pins.
- Given a later 18.x release, when the Operator follows § Minor releases, then each step is a command with its expected output, the file stops at the first failed check before anything changes, no secret is printed, and every consumer is checked after the restart.
- Given the change, when committed, then it is one subject-only commit on local `dev`, not pushed, with typecheck and the full suite green and the tree clean.

## Implementation Notes

- **Graphify.** `graphify affected "IMAGE"` answered "No unique node match for IMAGE", and
  `graphify affected "postgres-restore-verify.sh"` "No affected nodes found": the graph models neither the shell
  constant nor the YAML. Read by hand instead: `IMAGE` reaches the nightly job only through the installed
  `postgres-restore-verify.sh` (`VERIFY` in `ops/postgres-backup.sh`), and the suite reads it; the compose image
  line is read by `ops/__tests__/postgres-backup.test.ts` and by `ops/__tests__/postgres-init.test.ts`, whose
  `18\.\d+-[a-z]+` takes 18.7 unchanged.
- **Plant 1, the `run --detach` case.** `IMAGE` in `ops/postgres-restore-verify.sh` pointed back at
  `postgres:18.6-trixie`; `corepack pnpm test --run ops/__tests__/postgres-backup.test.ts --no-file-parallelism`
  read `Tests  2 failed | 18 passed | 1 skipped (21)`:
  ```
  FAIL  ops/__tests__/postgres-backup.test.ts > ops/postgres-backup.sh > verifies in a throwaway container with no network, removed with its volume
  AssertionError: expected 'run --detach --name postgres-restore-…' to match /--network none .*postgres:18\.7-trixi…/
  - Expected:
  /--network none .*postgres:18\.7-trixie$/
  + Received:
  "run --detach --name postgres-restore-verify-129505 --network none --env POSTGRES_PASSWORD=throwaway postgres:18.6-trixie"
  FAIL  ops/__tests__/postgres-backup.test.ts > the scripts as committed > restores on the instance's own image, and pins restic exact
  AssertionError: expected '#!/usr/bin/env bash\n# Prove estate P…' to contain 'IMAGE=\'postgres:18.7-trixie\''
  ```
  The second failure is the equality the suite already held, the two images now differing. Restored: 20 passed,
  1 skipped.
- **Plant 2, the compose pin.** `image:` in `ops/postgres/compose.yml` pointed back at `postgres:18.6-trixie`;
  the same command read `Tests  1 failed | 19 passed | 1 skipped (21)`:
  ```
  FAIL  ops/__tests__/postgres-backup.test.ts > the scripts as committed > restores on the instance's own image, and pins restic exact
  AssertionError: expected 'postgres:18.6-trixie' to be 'postgres:18.7-trixie' // Object.is equality
  Expected: "postgres:18.7-trixie"
  Received: "postgres:18.6-trixie"
  ```
  Restored: both files read back with LF endings and no CR, the diff only the 18.6 to 18.7 lines and the
  comment; 20 passed, 1 skipped.
- **§ Minor releases against stand-ins, not a rehearsal.** No box, network, Docker or image was used (the run's
  brief). A harness in the session's scratchpad extracted the section's nine `bash` blocks verbatim, and the
  rollback's inline `install` line, rewrote `/home/deploy` into a scratch tree holding copies of the checkout's
  `ops/postgres/compose.yml` and both scripts, the installed copies as `HEAD` had them (naming 18.6) and a
  made-up backup line, and ran them in Git Bash under the shared block's `set -euo pipefail`, with `docker`,
  `curl` and `uptime` as bash functions, so no program of those names could run, and `install -d` as
  `mkdir -p` (MSYS cannot apply mode 700 to a directory in the Windows temp folder). Every block passed
  `bash -n`. Steps 1 to 4 and step 5's first block as one file: exit 0, printing in order what the section
  states (the backup line without its counts; the new reference, `1`, `1`; `running healthy`; the old version;
  the old reference through the override; `1`; the containers; then the pull and digest, compose's lines to
  `Healthy`, the new reference `healthy`, the new version, `0`, six `reindexing database` lines and six names
  with `0`, `"db":"ok"`, `302`, the sessions). The count and step 6 as a second file: exit 0, `2`, `1`,
  `installed`, the installed restore check naming 18.7. The rollback after step 6, with step 4 again, the inline `install`
  and step 5: exit 0, the instance on 18.6 and the installed restore check naming 18.6 again. Planted failures,
  each exit 1 at its own check: a backup line from 2026-12-01, one ending `exit=1`, the instance already on
  `NEW`, an unhealthy instance, the checkout's restore check on another image, and the installed copy on
  neither stopped step 1 with no pull, restart or reindex called; a failed pull stopped step 2 before any
  restart; a failed `up`, an `up` that left the old image, a server reporting the old version and a collation
  count of `1` stopped step 3 before any reindex; an invalid index in `umami` stopped step 4 after
  `template1 0`; and a consumer container gone, the tracker not ready, `cs-tracker` answering `502` and no fresh
  page view each stopped step 5. What Docker, Compose, Postgres and the box print is not tested by this.
- **Beyond the task list, each for the Always or a stated check.** Step 1 also counts `IMAGE='$NEW'` in the
  checkout's restore check and `IMAGE='$OLD'` in the installed copy, which it copies into the work folder; step
  6 counts `IMAGE='$NEW'` in the installed copy; the rollback reinstalls the saved copies if step 6 ran, so the
  instance and the restore check run the same image on every path, and runs step 4 again if step 4 ran, so
  every index is built by the release that reads it. Step 2 reads the pulled image's digest for step 7's record,
  since the pin is a tag. The tracker probe retries a `503` three times, five seconds apart, for a pooled
  connection the restart closed.
- **Open inferences.**
  - **I-1.** `cs-tracker`'s `/` is expected to answer `302`, read from the hostname's latest origin readings
    (`ops/identity-issuer.md`, FA4, 2026-10-06, and the loopback table in `ops/routing-inventory.md`), and both
    probes of step 5 go through Traefik on the box (`--resolve <host>:443:127.0.0.1`, `-k`), the box-side form
    `ops/caddy-retirement.md` and `ops/routing-inventory.md` use, not through Cloudflare's edge. Ruling: accepted by the Operator, 2026-12-18, in this session.
  - **I-2.** `cs_tracker` holding one or more sessions after the restart is taken as `cs-tracker` back on its
    database, on the reading that its Ecto pool (`POOL_SIZE=10`, `ops/postgres.md` § The budget) holds its
    connections open; its `/` redirect shows no database read. Ruling: accepted by the Operator, 2026-12-18, in this session.
- **No commit.** The orchestrating session's brief for this run was to leave every change uncommitted and run
  no git command that writes, so the acceptance criterion's one commit, and the clean tree after it, are that
  session's. A subject in this repository's form:
  `chore(postgres): pin the estate instance to 18.7 and add the minor release runbook`.
- **Round 2, the coordinator's review, 2026-12-18.** Applied as asked, in `ops/postgres.md` § Minor releases
  unless another file is named:
  - Every `psql` runs with `-X`, and every function, table and operator is named by its schema
    (`pg_catalog.count(*)`, `pg_catalog.pg_index`, `operator(pg_catalog.=)`, and `public.website_event`, the
    schema the Umami move's count query lists its tables in); a database's name is printed by the shell. Step
    3's collation check, whose `is distinct from` resolved `=` through the search path, now reads each
    database's recorded and current versions from a qualified query and compares them in `awk`.
  - Step 1: the date test on last night's line is replaced by a backup run by hand in cron's shape, its summary
    line required to carry `restore=verified` and end `exit=0`, and the 03:15 precondition is gone. New stops
    before anything changes: a major release (`${OLD%%.*}` against `${NEW%%.*}`), load15 at 0.60 or more from
    `/proc/loadavg`, and an invalid index in any database that takes connections, read with each database's
    exclusion-constraint index count from `pg_catalog.pg_index` (`indisvalid`, `indisexclusion`). Removed: the
    two image counts, and the copy of the installed scripts with its count.
  - Steps 1 and 5 leave a name holding `-run-`, a demo reset's one-shot, out of both consumer lists.
  - Step 2 no longer reads `RepoDigests`, and step 7 records no digest.
  - Step 3 stops before the `up` outside 05 to 40 past the hour, named in the preconditions after
    `ops/demo-principal.md` § The scheduler (resets at minute 0); it prints `show server_version` without
    parsing it; a failure in step 3 is the rollback, and from step 4 on a failure comes back first and is not.
  - Step 4 drops its validity loop and names both recoveries: a failed rebuild's invalid index (`_ccnew` or
    `_ccold`), listed by a qualified query and dropped with `DROP INDEX CONCURRENTLY` before step 4 again; and
    an exclusion constraint's index, listed by the same query on `indisexclusion` and rebuilt by hand with
    `REINDEX INDEX`, which holds its table's writes.
  - Step 5: the tracker probe drops `-f`, keeping `--retry` and the body's `"db":"ok"`; a container on the
    network restarting stops the file; `cs_tracker` must hold a session, read up to twelve times five seconds
    apart; "none above its limit in § The budget" is gone.
  - Step 6 drops the `IMAGE` count and runs the backup by hand again after the reinstall; step 7 records that
    line instead of the next night's.
  - The rollback no longer reinstalls saved scripts, and always runs step 4 after the override's `up`, a failed
    rebuild's leftover dropped first.
  - The opening says a change of the image's Debian base is not a minor release either. The header of
    `ops/postgres/compose.yml` calls its `up -d` the first start, and says a running instance moves to a new
    release only by § Minor releases.
  - The round-1 bullets above on the stand-in run and on the additions beyond the task list describe round 1's
    section. I-2's check is now the review's requirement; I-1 is unchanged. (Both carry the Operator's ruling of
    2026-12-18, recorded above.)
- **Round 2's stand-in run**, the same harness amended: the section's ten `bash` blocks extracted verbatim, each
  through `bash -n`; `docker`, `curl`, `uptime`, `sleep` and the clock's minute as functions; the backup script
  a stand-in file in the scratch tree, since its `env -i` leaves no function; `/proc/loadavg` a scratch file.
  Steps 1 to 5's first block: exit 0, printing what the section states, in order. The page view count and step
  6: exit 0, `2`, `installed`, the backup line. The rollback, then step 4 and step 5: exit 0, back on 18.6.
  Passing as intended: load15 `0.59`; minutes `05`, `08` and `40`; a `-run-` one-shot at either read; a fault
  in Redis alone; an exclusion-constraint index counted (`cs_tracker 0 1`). Stopped at its own check, exit 1:
  already on `NEW`, a major release, an unhealthy instance, load15 `0.60`, an invalid index (`umami 1 0`), a
  failed backup and a local-only one (`exit=75`), each before any pull, restart or reindex; a failed pull;
  minutes `04` and `41`, before the `up`; a failed `up`, an `up` that left the old image, and a collation
  version that moved (`umami` named above `1`); a failed `reindexdb`; a consumer container gone, one restarting,
  the tracker's database failing, `cs-tracker` answering `502`, and `cs_tracker` without a session after the
  twelve reads; no fresh page view; and a failed backup after the reinstall.
- **Round 2's suites**, as the review scoped them:
  `corepack pnpm test --run ops/__tests__/postgres-backup.test.ts --no-file-parallelism`, 20 passed and 1 skipped; `ops/__tests__/postgres-init.test.ts` and
  `ops/__tests__/ops-record-titles.test.ts` with `--no-file-parallelism`, 19 passed. Typecheck and the full
  suite are the coordinator's. No assertion was added or changed this round, so nothing new was planted. A
  script found no em-dash, en-dash, double hyphen as a dash, emoji or split code span in the section or the
  compose comments; `ops/postgres.md` stays CRLF throughout and `ops/postgres/compose.yml` LF.
- **Amended by the orchestrating session after round 2.** Triage row 3 was reversed: the frozen rule keeps the
  instance and the restore check on one image, so step 1 again saves the installed scripts beside the override,
  after counting the installed restore check on `OLD` (row 18), and the rollback reinstalls them if step 6 ran.
  The section stays CRLF throughout.
- **Amended by the orchestrating session after the verifier's first round.** The rollback no longer runs step 4:
  it drops a failed rebuild's leftovers, and rebuilds without `--concurrently` only after a moved collation
  (row 35). The shared lines now say a query naming a database runs in the `postgres` database, which is what
  step 5 does. The stand-in harness, run again on the final text: 11 runs that should pass exited 0 (the happy
  path in two files, and variants such as load15 0.59, minutes 05, 08 and 40, a one-shot container at either
  read, a Redis-only fault, an exclusion index counted), the rollback exited 0 with the instance back on
  `postgres:18.6-trixie`, and 21 planted faults each stopped at their own check, step 1's before any pull,
  restart or reindex. The harness's rollback run still adds step 4's block after the rollback's, which the final
  text no longer asks for.

## Spec Change Log

## Review Triage Log

Six layers ran on 2026-12-18: Blind Hunter (B), Edge Case Hunter (E), Verification Gap (VG), Ponytail (P), ECC Verification Loop (ECC) and Security Audit (S), the last because the diff touches `ops/postgres/` and a restore check. Design Review was skipped: no UI surface. Verification Gap found no gap. Under the Operator's ruling of 2026-10-18 no finding is deferred to `deferred-work.md`; a defer goes to the completion report.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 1 | P | The restore check could read the instance's image at run time instead of a pinned literal | false | rejected: the intent moves the pins, and § Rehearsed off the box records turning the scripts' image into a constant on purpose |
| 2 | P | Step 6's reinstall exists only to carry `IMAGE` | false | rejected with 1 |
| 3 | P | Copying the installed scripts aside and reinstalling them on rollback | false | rejected: the frozen rule keeps the instance and the restore check on one image, so a rollback after step 6 reinstalls the saved copies; removed in the patch round, then restored by the orchestrating session |
| 4 | P | The compose comment's sentence on what moves together | false | rejected: it tells the next editor which two lines move as one |
| 5 | P | The install line in `ops/postgres-backup.md` | false | rejected: the spec's own task |
| 6 | P | The test that holds `IMAGE` equal to the compose image | false | rejected with 1 |
| 7 | P | Step 1's two image counts repeat what `NEW` and CI already establish | low | patch: removed |
| 8 | P | Step 6's `IMAGE` count after `cmp` | low | patch: removed |
| 9 | P | Step 3's version parse and its count repeat the image check | low | patch: the version is printed for the record, not counted |
| 10 | P | Step 4's validity loop after `reindexdb`, which stops on a failed rebuild by itself | low | patch: the loop moves to step 1, as a baseline before anything changes (with 12) |
| 11 | E | The backup line can be stale or tonight's run still dumping | medium | patch: step 1 runs the backup by hand in cron's shape (with 26) |
| 12 | E | An invalid index already present stops the file only after the restart, and a failed rebuild's leftover blocks every retry | medium | patch: step 1 checks for invalid indexes before anything changes, and the section names the recovery for a leftover |
| 13 | E | A concurrent reindex skips an exclusion-constraint index | low | patch: step 1 counts them; a count above `0` is reindexed by hand after step 4 |
| 14 | E | A concurrent reindex can wait on another session's open transaction | low | rejected: unlikely with these consumers, whose transactions are short |
| 15 | E | A demo reset's one-shot container on the network changes the consumer list | medium | patch: one-shot containers are left out of both lists (with 25) |
| 16 | E | The tracker probe fails on a Redis fault with the database fine | medium | patch: the probe reads the body's `db` field without `-f` |
| 17 | E | `cs_tracker` at no session never stops the file | medium | patch: asserted, after a short wait for the pool to reconnect |
| 18 | E | A rerun of step 1 after an early-stopped rollback overwrites the saved scripts | low | patch: step 1 counts the installed restore check on `OLD` before it saves the copies |
| 19 | E | `NEW` of another major passes the inequality check | medium | patch: step 1 stops unless `OLD` and `NEW` share their major |
| 20 | E | Other merged changes to the stack's file ride the restart | false | rejected: the section already has a release reach the box as a commit moving the image lines alone |
| 21 | E | The section's claim that every consumer is checked overstates the `cs_tracker` read | medium | grouped with 17 |
| 22 | B | § The stack's image row and § Pending Operator actions are not amended | false | rejected: the frozen boundary keeps the stack's row for step 3d, and Operator rows are the orchestrating session's routing; reported |
| 23 | B | The compose header's `up -d` would move a running instance outside the checks | low | patch: the header sends a running instance to § Minor releases |
| 24 | B | No test holds the `-trixie` suffix, so a base change passes as a minor release | low | the section now says a change of base is not a minor release; the test's looseness predates this change: reported |
| 25 | B | The hourly demo reset can collide with steps 3 and 4 | medium | patch: step 3 starts after that hour's reset has finished, and step 4 ends before the next |
| 26 | B | The safety net is last night's dump, and the restore check on 18.7 waits for the next night | medium | patch: the backup runs by hand in step 1 and again after the reinstall |
| 27 | B | Step 2 records a value from `RepoDigests`, which the records call unproven on this daemon | low | patch: removed |
| 28 | B | Step 4 has no way forward from its own failure, and steps 3 and 4 disagree on what a failure means | medium | patch: a failure from step 4 on is not the rollback; the leftover's recovery is named (with 12) |
| 29 | B | The `cs_tracker` read is never asserted, and "none above its limit" cannot fail | medium | grouped with 17; the phrase is dropped |
| 30 | B | A crash-looping consumer still counts as running | medium | patch: step 5 also requires no consumer restarting |
| 31 | B | The `uptime` readings decide nothing | low | patch: step 1 stops at a load15 of 0.60 or more (`ops/capacity-threshold.md`) |
| 32 | B | The stand-in harness stayed in the scratchpad | low | rejected: a new suite is outside this change; reported |
| 33 | S | A superuser query in the new section did not qualify its names | high | patch: every name schema-qualified, and the database name printed by the shell |
| 34 | S | Pre-existing security finding, tracked privately | maybe-false | defer: reported for private tracking |
| 35 | S | The rollback rebuilds indexes only if step 4 ran | false | rejected after the verifier's first round: a minor release keeps the on-disk format, and no concurrent rebuild runs on the old release, whose own fixes the new release's notes list; the rollback drops a failed rebuild's leftovers, and rebuilds without `--concurrently` only after a moved collation |
| 36 | S | The backup line's date test accepts a line up to about 45 hours old | low | grouped with 26 |
| 37 | S | Pin the tag by digest | false | rejected: the intent keeps the pin as it is written, tag only |
| 38 | S | Step 2's `RepoDigests` value | low | grouped with 27 |
| 39 | ECC | The tracker probe fails on a Redis fault | medium | grouped with 16 |

## Design Notes

- **Every index, concurrently,** not a query for the named types: one command covers them all without blocking writes, on databases this small; the system catalogs it skips carry none of the named faults.
- **`--timeout 60`** gives the old container a clean shutdown; a forced stop costs only a crash recovery.
- **The rollback** runs `OLD` again: a minor release keeps the on-disk format.

## Independent verifier

**Round 1, 2026-12-18, a separate agent that took no part in writing the change: FAIL, on one blocking point.** The rollback ran step 4's concurrent rebuild on the old release, which the new release's notes (its TOAST-index entry) show can miss index updates on the old release, and which a minor release, keeping its on-disk format, does not need. Fixed: the rollback drops a failed rebuild's leftovers and rebuilds without `--concurrently` only after a moved collation (row 35). Its low findings, each fixed: the third task's text described the first draft; a round-2 note called I-2's ruling pending; no stand-in run was recorded after the orchestrating session's amendment (now recorded in Implementation Notes); and row 14 claimed what a lock timeout bounds, unchecked (dropped). It found held: the version and release date from postgresql.org, the tag on Docker Hub, the release reading against the 18.7 notes, both moved pins and their recorded plants, the covering suites and the typecheck, every check of the runbook against stand-ins of its own (`bash -n` on all ten blocks, the full runs, 20 planted faults each stopped at its own check, and a control and a Redis-only fault that passed), the section's citations, and the committed text against the Privacy, Security and writing rules. It did not check the full suite, the implementation's own stand-in harness, its Graphify notes, 18.8's release page, `18.6-trixie`'s push date, or anything Docker, Postgres or the box prints.

**Round 2, 2026-12-18, the same agent: FAIL, on wording.** Each round-1 fix held, the changed lines brought nothing new against its seven checks, and its own stand-ins ran the final rollback both after step 6 and after a moved collation; but the record above miscounted its planted faults, left two unchecked items out, and gave the wrong source for the rollback's reason. Fixed: the record above is corrected, and the rollback's prose says a non-concurrent rebuild also holds reads through each index while it rebuilds.

**Round 3, 2026-12-18, the same agent: PASS.** Each round-2 fix held, the changed line matches how a plain rebuild locks, and nothing changed brought anything new against its seven checks; it re-ran the covering suites (`postgres-backup` 20 passed and 1 skipped; `postgres-init` and `ops-record-titles` 19 passed) and the typecheck (exit 0), and found the ten blocks identical to round 1's.

## Verification

**Commands:**
- `corepack pnpm typecheck`: exit 0
- `corepack pnpm test --run`: every file passes; a WSL-bash suite failing a case after about 30 s is re-run alone (DW-135)
- `git status --porcelain`: empty after the commit

**Results on the uncommitted tree, 2026-12-18** (local `dev` at `403c234` with this change):
`corepack pnpm typecheck` exit 0. `corepack pnpm test --run`: 81 of 88 files passed; each of the other seven, the WSL-bash
suites (`demo-reset`, `deploy-remote`, `library-backup`, `postgres-backup`, `postgres-init`, `tournament-backup`,
`tracker-backup`), failed cases only in DW-135's two forms, 18 in all: 16 with `WSL did not answer`, and two
exiting 1 with empty output (`postgres-init`'s init run and one `deploy-remote` scratch box). Those seven re-run
alone with `--no-file-parallelism` passed, 187 tests and 1 skipped, exit 0: 2047 passed and 4 skipped of 2051.
`git status --porcelain` waits on the commit (Implementation Notes, No commit).

**Results on the final tree, 2026-12-18, before the commit:** `corepack pnpm typecheck` exit 0. `corepack pnpm test --run`: 82 of 88 files passed; six WSL-bash suites failed 14 cases, each with `WSL did not answer` (DW-135); those six re-run alone with `--no-file-parallelism` passed, 176 tests and 1 skipped, exit 0: 2047 passed and 4 skipped of 2051.
