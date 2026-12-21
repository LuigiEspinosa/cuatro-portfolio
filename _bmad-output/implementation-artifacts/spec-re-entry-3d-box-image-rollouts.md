---
title: 'Re-entry step 3d: roll Umami, Postgres, Traefik and oauth2-proxy on the box'
type: 'chore'
created: '2026-12-20'
status: 'in-progress'
route: 'dispatch'
review_loop_iteration: 0
context: []
baseline_commit: 'e84da79d7ab95015ffe9817d6eb6b550a398069f'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `main` pins Umami 3.5.1, Postgres 18.7, Traefik v3.7.23 and oauth2-proxy v7.15.6. No deploy starts these services, so the box still runs the releases before them.

**Approach:** Run the three committed runbooks on the box, in that order, and record each run in its own local commit on `dev`.

**Decisions (the Operator, 2026-12-20, in the request):** one spec covers the three runs; each run needs its own yes, which covers that runbook's rollback; the session may stop after any run that is finished and recorded.

## Boundaries & Constraints

**Always:** take each block from the committed runbook by script, compare it, send it as an LF file, run one step at a time under `bash`, save and compare its output, remove the script file. Roll back at once where the runbook says rollback; stop and ask where it says bring it back, or where a check stops on wording. Load15 under 0.60 before a run; nothing running between 03:00Z and 04:00Z; Postgres restarts inside its runbook's minutes; Traefik waits for the Operator's quiet hour. Between runs, read the load and every public hostname again.

**Never:** edit a check so that it passes, skip one, or lower the load gate. On the box, outside the runbooks' commands: a write, restart, prune or install, or an `up` in `/home/deploy/cuatro-tracker`. Print a secret or an environment. Let a subagent reach the box. Change code, a pin, configuration, a board row or GitHub; file a DW; push; roll the tracker or the tournament (step 3c).

</frozen-after-approval>

## Code Map

- `ops/postgres.md` § Later rollouts, under § Moving Umami: run 1, steps 1 to 7 and the rollback. § Minor releases: run 2, the same shape.
- `ops/traefik-cutover.md` § Later releases: run 3, steps 1 to 5 and the rollback. Each runbook's Record step names the records its run amends.
- `ARCHITECTURE-SPINE.md` § Stack: the Umami, PostgreSQL and Traefik rows, each with its run.
- Suites that parse these records: `traefik-config`, `postgres-init`, `postgres-backup`, `identity-issuer`, `contract-adoption`, `visitor-instrumentation`, `ops-record-titles`. The `ops/` records are LF in the blob; in this working tree most are CRLF (`core.autocrlf`) and a few LF, `ops/postgres-backup.md` among them. An edit keeps each file's own endings.

## Tasks & Acceptance

**Execution:**
- [x] The box, read once and read-only after the Operator's yes: checkout HEAD equal to `origin/main`; image, state and health of the four containers (expected 3.4.0, 18.6-trixie, v3.7.13, v7.15.5); load; disk; the storage driver. Stop on a difference. The public hostnames' baseline, from the workstation.
- [x] Run 1, Umami: the runbook's steps, then `### Umami rollout run, 2026-12-20` after § Later rollouts, and its amendments.
- [ ] Run 2, Postgres: the runbook's steps, then `## Minor release run` with its date after § Minor releases, and its amendments. Rolled back at step 3 and recorded on 2026-12-21; open until a retry lands 18.7, in a later session (the Operator, 2026-12-21), once `main` carries step 3's correction and the box's checkout is on it.
- [x] Run 3, Traefik and oauth2-proxy: the runbook's steps, then `### Later release run` with its date at the end of § Later releases, and its amendments.
- [ ] Each run, before its commit: a runbook line the box proved wrong is corrected with what was observed; the independent verifier reads the record against the saved output; the gate passes. A pre-existing security finding, tracked privately, takes its dated status lines. Runs 1, 2 and 3: done.

**Acceptance Criteria:**
- Given a finished run, when its record is read beside the saved output, then every value matches, dated history is unchanged, and the verifier's verdict is in this spec.
- Given a check that fails where the runbook says rollback, when the run ends, then the previous image serves, verified, and the record says so.
- Given the session's end, when the tree is read, then each recorded run is one subject-only `docs(ops)` commit on local `dev`, nothing is pushed, `git status --porcelain` prints nothing, and any run not done is named.

## Implementation Notes

- **Who ran it.** The orchestrating session, with no implementation subagent: the request keeps every subagent off the box. Separate agents only review and verify. The status stays `in-progress` until run 2's retry lands 18.7.
- **Preconditions, 2026-12-20T16:19Z:** local `dev` at `e84da79`, level with `origin/dev`; `9a3d9c5` in `origin/main` at `571b7873684f11cfb6681bfd40e9f7d0a4b6a228`; Deploy and CI green on that sha, CI's `traefik-routes` and `provider-swap` among them (every run named in run 1's record). **`origin/dev` moved during run 1:** a `fetch --all --prune` outside this session took it to `900fc30` (PR #109, a dependency fix touching only `pnpm-lock.yaml` and `pnpm-workspace.yaml`) at 2026-12-21T00:31:00Z. The Operator ruled at about 01:00Z to commit run 1 on `e84da79`, so the push rebases it onto `origin/dev`.
- **The box read**, 16:28:21Z, from `/tmp`, removed by its own exit trap: the checkout equal to `origin/main`; the four containers on the expected releases, running, the three with a healthcheck healthy; load15 `0.22`; 67G free on `/`; the storage driver, recorded in `ops/routing-inventory.md` § Image identity. Public baseline from the workstation, 16:24:12Z: every box hostname as FA4's table, but `analytics.cuatro.dev/` itself, which Cloudflare answers `403` to a command-line client; its `/api/heartbeat` `200`.
- **How each step ran.** A script in the session's scratchpad cut each step from the runbook's blob on `origin/main` (CRLF stripped), a second script compared every line with the working tree's section, a one-character plant made it fail, and each file was copied to `/home/deploy`, its sha256 compared there, run under `bash` from `ssh -n`, and removed. The first-line check caught a wrong block index in the Postgres plan before any box step. Through run 1's step 5 the workstation wrote the remote stdout and stderr into one file through two handles, which overwrote some of compose's and Prisma's lines (the record names them); from step 6 on the box merges the two streams before they leave it. Outputs are kept in the scratchpad.
- **Run 1, Umami**, recorded in `ops/postgres.md` § Umami rollout run, 2026-12-20, with step 3's and step 6's runbook lines corrected and dated. The Playwright visits ran at the Operator's request, from the repository's Playwright 1.62.1 and its installed Chromium, nothing installed; each wrote one page view and one `suite-reach` event to production analytics.
- **Run 2, Postgres**, recorded in `ops/postgres.md` § Minor release run, 2026-12-21, after run 1's commit: rolled back at step 3 on a false positive of its collation check, with step 2's, step 3's and step 5's runbook lines corrected and dated. One more Playwright visit wrote a page view, and by its second send a `suite-reach` event, at 02:07:13Z.
- **Run 3, Traefik and oauth2-proxy**, recorded in `ops/traefik-cutover.md` § Later release run, 2026-12-21: both services on the new images, no rollback, the Operator's dashboard sign-in after step 3 and browser pass after step 4. Step 2's pull wording corrected and dated; Pending Operator action 10 added for the scratch certificate's first renewal under the new lego. Three warnings beyond the two the release reading expects are brought back to the orchestrating session in the completion report rather than quoted.
- **Open inferences.** **I-1.** Step 3's corrected collation check, which leaves out a database recording no collation version, proved on the instance read-only in both directions (the record's planted rows). Ruling: ruled in by the Operator, 2026-12-21, in this session. The retry depends on it.
- **Private file:** a pre-existing security finding, tracked privately, took a dated status line after each run, git-excluded.

## Spec Change Log

## Review Triage Log

Run 1, 2026-12-21. Five layers ran: Blind Hunter (B), Edge Case Hunter (E), Verification Gap (VG), Ponytail (P) and ECC Verification Loop (ECC). Design Review and Security Audit were skipped: the diff touches no UI file and none of the security layer's paths. Under the Operator's ruling of 2026-10-18 no finding goes to `deferred-work.md`; a defer goes to the completion report. Findings with one root cause share a group number in the last column.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 1 | VG | No verification gap: no test, script or workflow reads the changed text beyond cells it leaves alone | false | nothing to patch |
| 2 | VG | The record quotes a real page view's time and the site's traffic from production analytics | medium | patch, group A: dropped; the `session` check alone carries the point |
| 3 | VG | The spec's line-endings line is wrong for six `ops/` files, `ops/postgres-backup.md` among them | low | patch, group B: corrected in the Code Map |
| 4 | P | `ops/estate.md`: the migration clause repeats the run record | low | patch: cut |
| 5 | P | `ops/postgres-backup.md`: the reason clause repeats the ledger row | low | patch, group C: the note moved into step 5, the clause cut |
| 6 | P | The record's sentence pointing to step 3's correction | false | it is what the brief asks: say what was observed beside the corrected line |
| 7 | P | The record's collector-schema reading repeats what the retry shows | false | it came before the retry and is why the retry ran, which the record now says |
| 8 | P | The closing container timeline repeats the bullets | low | patch, group D: deleted; it also disagreed with `ROLLED` (row 28) |
| 9 | P | The spec's "What run N amends" lines copy the runbooks' Record steps | low | patch: cut, with a pointer |
| 10 | P | The spec's precondition run ids and storage driver output repeat the record | low | patch: pointers kept |
| 11 | P | The spec's run 1 bullet retells the record | low | patch: shortened |
| 12 | P | The spec's runbook-line and capture bullets repeat the record | low | patch: cut; the capture's lesson moved into How each step ran |
| 13 | P | The spec's Design Note on three deliverables repeats the frozen Decisions | low | patch: cut |
| 14 | ECC | Local `dev` is two commits behind `origin/dev` (PR #109) | medium | Operator ruling 2026-12-21: commit on `e84da79`; recorded in Implementation Notes; the push rebases |
| 15 | ECC | The spec has no verifier verdict for run 1 | medium | patch: the verifier ran before the commit, below |
| 16 | ECC | Runbook step 6 still names the private-window visit that sent nothing | medium | patch, group E |
| 17 | ECC | The record carries one real page view's time | medium | patch, group A |
| 18 | ECC | The failed `Registry verification` run is named without its cause | low | patch, group F: pointer to `ops/registry-verification.md` |
| 19 | B | Step 6 prescribes the private window, its block exits 0 with no count line, and AGENTS.md puts a box step in the runbook | medium | patch, group E: the method line corrected and dated; the block's exit status predates this change and a stricter check is the Operator's, so it goes to the completion report |
| 20 | B | The pull wording is wrong in § Minor releases step 2 and `ops/traefik-cutover.md` step 2 too, and runs 2 and 3 will stop on it | false | that wording is prose, not a check, so nothing stops on it; each run corrects its own line from its own output |
| 21 | B | "Not the release" claims more than the evidence | medium | patch, group G: an inference now, the unchecked causes named |
| 22 | B | 3.5.1's own tracker was never exercised, the edge copy undated | medium | patch: the record dates the edge copy and its expiry; a runbook step for the edge copy goes to the completion report |
| 23 | B | Two synthetic visits stay unmarked in production analytics | low | patch: the record names their times; listing them in `ops/visitor-instrumentation.md` is outside the records this session may write, so it goes to the completion report |
| 24 | B | The budget row's "Where it sets the limit" cell still names 3.4.0 alone | low | patch: a dated amendment for 3.5.1 |
| 25 | B | Step 1 writes a new key when the line is missing, though an account is enrolled | medium | patch, group H: a dated amendment to step 1's prose; the block is unchanged |
| 26 | B | The restore note comes after the step it governs | low | patch, group C |
| 27 | B | The ledger's admin password row and the variable-name list miss the key and the second factor; no path for a leaked key | low | patch: three dated amendments |
| 28 | B | The closing paragraph and the amendments disagree on start against healthy, and the hostname row has no digest | low | patch, group D, and the short digest added |
| 29 | B | The failed `Registry verification` run is named without its cause | low | patch, group F |
| 30 | B | The outputs live in a scratchpad a reboot clears, and the record names the wrong source for the cut | low | the outputs stay where the brief puts them, so the durability part is reported; the wording is patched |
| 31 | B | No boundary covers other work on the box, and `cs-tracker-app-2` stays in the hostname table | medium | runs 2 and 3's approval questions ask the Operator to hold box work and merges to `main`, and each run re-reads `main` and the checkout first; the `cs-tracker` row is outside these runs and goes to the completion report |
| 32 | B | The title, status and Verification claim more than run 1 | low | patch: the title states the goal, the status stays `in-progress`, results added |
| 33 | B | `ops/postgres-backup.md` is LF in the working tree, against the spec's line | low | patch, group B |
| 34 | B | The record publishes a real page view's time | medium | patch, group A |
| 35 | B | The spec points at a private finding in its own words | medium | patch: only the allowed phrase remains |
| 36 | B | The record hides the six and a half hours between steps 5 and 6, and the retry's step 6 checks | low | patch: both stated |
| 37 | E | A lost key line after enrollment makes step 1 write a new key | medium | patch, group H |
| 38 | E | A restored `umami` could start without the key | low | patch, group C: step 5 names the key's count line |
| 39 | E | The step 6 block exits 0 when no event landed | low | the block predates this change; to the completion report, with row 19 |
| 40 | E | "Not the release" asserted without a control visit | medium | patch, group G |
| 41 | E | The sibling runbooks' pull wording will stop runs 2 and 3 | false | as row 20 |
| 42 | E | The gate predates the last edit to `ops/postgres.md` | medium | patch: the gate ran again on the final tree, below |
| 43 | E | The record carries a real page view's time | medium | patch, group A |
| 44 | E | Step 6's method line uncorrected | medium | patch, group E |
| 45 | E | The analytics row has no digest | low | patch, with row 28 |
| 46 | E | The edge-cache values are in no saved output | low | patch: a header read saved at 01:05:39Z, the two earlier reads copied into a saved note, and the inference stated |

Run 2, 2026-12-21, the same five layers on the diff from run 1's commit; Design Review and Security Audit skipped for the same reasons.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 47 | VG | The corrected collation check was only ever shown passing, so a filter that drops every row would pass too | medium | patch: two read-only plants on the instance, recorded in the run; a rehearsal against a throwaway container and a CI case go to the completion report, since this session installs and pulls nothing and changes no code |
| 48 | VG | Editing the check sits against the frozen Never without an Operator ruling on the logic | medium | resolved: the Operator ruled the corrected check in (I-1, 2026-12-21) |
| 49 | VG | § Minor releases' precondition still has the Operator at a browser for step 5 | low | patch, group I |
| 50 | P | The spec's run 2 note retells the record | low | patch: shortened |
| 51 | P | The `ops/estate.md` amendment records no change | false | it records that the instance is held on 18.6 by the override, which a plain `up` would undo (row 73) |
| 52 | P | The Image row's amendment retells the rollback | false | rewritten instead to keep decision and observation apart (row 70) |
| 53 | P | Step 2's correction note repeats its reason | false | the reason is what the brief asks beside a corrected line, as run 1's step 3 correction carries |
| 54 | P | Step 3's correction note is three lines | low | patch: one sentence |
| 55 | P | Step 5's correction carries run history | low | patch, group J: the history is gone and the method is named |
| 56 | P | The record's method sentence is copied from run 1's | low | patch: a pointer |
| 57 | P | The `ops/routing-inventory.md` amendment records no change | false | it now carries the two image ids and the override (rows 67 and 73) |
| 58 | ECC | The two read-only check runs are written out of time order | low | patch, group K |
| 59 | ECC | Nothing open tracks the retry, which cuts its files from `main` | medium | patch, group L |
| 60 | ECC | The task line still says "Run 1: done." | low | patch |
| 61 | B | The retry's preconditions are missing: `main` must carry the correction, and a Markdown-only merge starts no Deploy | medium | patch, group L: named in the record and the open task |
| 62 | B | Run 2 is ticked while 18.7 is not on the box, and no open line names the retry | medium | patch, group L: unticked, the retry named |
| 63 | B | Run 2 has no verdict, gate or triage | medium | patch: below |
| 64 | B | The precondition names the Operator for step 5, and the authority for the Playwright visit is unrecorded | low | patch, group I: corrected, and the record says the Operator's yes covered it |
| 65 | B | Step 5's correction is circular and drops the user agent that made the visit count | medium | patch, group J |
| 66 | B | The third synthetic visit is not marked for exclusion in the record | low | patch |
| 67 | B | § Image identity records tags, not ids | low | patch: both ids, read 02:25:00Z |
| 68 | B | The "Not rehearsed" header is stale | low | patch: a dated note says what has now run |
| 69 | B | The corrected check was only shown passing, with no Operator ruling | medium | patch, with rows 47 and 48 |
| 70 | B | The Image row mixes decision and observation, against NFR-9 | low | patch: kept apart and marked |
| 71 | B | The two check runs are out of time order | low | patch, group K |
| 72 | B | The disruption counts the restarts and leaves out the rebuild | low | patch: the whole window, 02:05:35Z to 02:06:53Z |
| 73 | B | The estate and inventory amendments omit the override that holds 18.6 | low | patch |
| 74 | B | The spine's PostgreSQL row is left without a word | low | patch: a dated note |
| 75 | B | The source claim names no file or function | low | patch: `make_template0` and `CheckMyDatabase` |
| 76 | E | The retry would cut the uncorrected line from `main` | medium | patch, group L |
| 77 | E | No open item tracks the retry | medium | patch, group L |
| 78 | E | The precondition still names the Operator for step 5 | low | patch, group I |

Run 3, 2026-12-21, the same five layers on the diff from run 2's commit; Design Review and Security Audit skipped for the same reasons.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 79 | VG | No verification gap | false | nothing to patch |
| 80 | P | The identity record's amendment repeats the digest and the sign-in | false | rewritten instead to say which rule 19 facts were re-read (row 89); the digest is the pin that paragraph names |
| 81 | ECC | The suite's size differs from AGENTS.md's figure | false | AGENTS.md calls that figure a rough expectation |
| 82 | B | The preconditions call every workflow a success, and the Deploy run is not named | medium | patch: Deploy and CI named, the failed Registry push run named |
| 83 | B | The three extra warnings are worded as a private finding tied to this run, and "pre-existing" was not read | medium | patch: brought back to the orchestrating session, not quoted, with no finding named |
| 84 | B | Run 3 has no triage, verdict or gate, and the status note is stale | medium | patch: below, and the status note now waits on run 2's retry |
| 85 | B | § Later releases' header still says nothing has run on the box | low | patch: a dated note |
| 86 | B | The outage bound is an inference written as an observation | medium | patch, group M: bounded by `S4` and the `uptime` after `Healthy`, its length marked unmeasured |
| 87 | B | The inventory's "publishes unchanged" claims more than was read, and "alone in its project" goes uncorrected | low | patch: what was read, and the project note |
| 88 | B | The renewal premise is v3.7.13's, and action 10 drops action 9's evidence step | medium | patch, group N: marked unread on v3.7.23; action 10 carries the image check and the log read |
| 89 | B | The identity record's rule 19 paragraph describes the old version | low | patch: what was re-read and what was carried over |
| 90 | B | The spine's Traefik row has no dated marker or pin commit | low | patch, group O |
| 91 | B | The record does not show the quiet hour was the Operator's, or a hostname read between runs | low | patch: both stated |
| 92 | B | The doubled TLS options warning is unexplained | low | patch: marked, its cause not read |
| 93 | E | The outage's end is the container's start, not Traefik listening | medium | patch, group M |
| 94 | E | Action 10's proof does not check the image still runs | low | patch, group N |
| 95 | E | The renewal window under v3.7.23 was never read | medium | patch, group N; the log read is action 10's, since this session reads no container log beyond the runbook's |
| 96 | E | The scratch hostname's `418` is credited to FA4's table | low | patch |
| 97 | E | The spine's Traefik row was rewritten in place | low | patch, group O: the original text kept, the amendment appended |

## Design Notes

- **The spine's rows.** Only Traefik's runbook names § Stack; the Umami and PostgreSQL rows state what runs too, so each moves with its run.

## Independent verifier

**Run 1, round 1, 2026-12-21, a separate agent that took no part in writing the record: FAIL, on two blocking points.** The step 6 correction said the Operator's private window "sent none", which nothing captured: now it says no beacon from it reached the server. Two Operator actions, the backup codes filed and the key copied from `nano -v`, rested on no words of the Operator's it was given: the Operator confirmed both in the session ("Yes to both", about 01:27Z), and the wording stands. Its non-blocking points were applied: the record's intro names who did what, the miss is titled as checked rather than explained, the edge copy "may have" come from the baseline read and its browsers "were served" the previous tracker, and the spec dates the capture fault to step 5 and stops tying the private finding to runs. It found held: every time, value, count and quoted line against the saved outputs; the three dark windows recomputed from the event reads; the eight workflow runs on the full sha, with their jobs and conclusions; the step files `same` against the runbook, with their sha256s in the output headers; dated history; the Umami source claims; the privacy, security and writing rules; and the triage log's patch routes in the diff. It ran six of the suites that parse these records, 90 tests. It did not check the box, the two header reads copied into a note, or the WSL-bash suites.

**Run 1, round 2, the same agent: PASS.** Each fix held and the live tree equalled the round 2 diff. Its non-blocking points: the gate had run before the last prose edit to `ops/postgres.md` (the gate ran again on the final tree, below; it also ran the eleven non-WSL suites that read these records on that tree, 450 tests passed); one note still tied the private finding to run 1 (untied); and the verdict was not yet here (it is now).

**Run 2, 2026-12-21, a fresh agent that took no part in writing the record: PASS.** No blocking finding. Its non-blocking points were applied: the inventory says 18.7 was healthy by 02:05:41Z rather than served from then; the Image row's observation is dated by the day, with 02:06:24Z as the start it read; the dark windows are bounds under 7 and under 8 seconds, two clocks being involved; step 3's load is quoted as printed; the third visit's `suite-reach` is said to rest on its second send; the § Minor releases header names all four corrections; the spec no longer cites run 1's unpushed sha, which a rebase would change; and the open pull requests into `main` were read again and saved (03:34:53Z). It found held: every time, value, count and quoted line against the saved outputs; the windows recomputed; the step files' sha256s against the output headers, six `same` against the runbook and `step3.sh` `same` against `main`'s; the corrected SQL, valid and leaving out exactly the databases `CheckMyDatabase` skips; both plants; the two PostgreSQL source files against their `REL_18_6` blobs; `deploy.yml`'s `paths-ignore: '**.md'` on `main` and its `workflow_dispatch`; dated history; the privacy, security and writing rules; and rows 47 to 78. It did not check the box, the 18.7 image's glibc revision (the check compares the version string only), the rollout folder's contents or the cause of the empty event read.

**Run 3, round 1, 2026-12-21, a fresh agent that took no part in writing the record: FAIL, on one blocking point.** The identity record's advisory note said "none since 2026-10-01", which hid that the newest advisory was published that day: now it gives that time and the full read's. Its non-blocking points were applied: the first advisory read was one page of 100, so both projects were read again with pagination (105 and 15) and each range and patched version checked against the new versions, the one oauth2-proxy advisory with neither, of 2020-01-29, naming a fix v5.0.0 shipped; the lego version cites the 3b spec; the Operator's yes is said to have set the quiet hour; the workstation reads cover the public hostnames, so the record says so; the browser profiles carry no count; the section's header says steps 1 to 4 ran; and a triage cross-reference was corrected. It found held: the step files' sha256s and their `same` compare; Deploy and CI on the full sha, with CI's two named jobs; the 191 pull lines; every time, load, start and restart count; each hostname's statuses, the certificate lines and their sources; the outage worded as a bound and marked unmeasured; the three other warnings neither quoted nor described; dated history; and the privacy, security and writing rules.

**Run 3, round 2, the same agent: PASS.** Each fix held against the saved reads; it re-derived the advisory check from the saved lists itself. It did not check the gate, which ran on the final tree, below.

## Verification

**Commands, per commit:**
- `corepack pnpm test --run`: every file passes; a WSL-bash suite failing a case after about 30 s is re-run alone (DW-135)
- `git status --porcelain`: empty after the commit

**Run 1, before the review patches** (local `dev` at `e84da79` with run 1's records): from 2026-12-21T00:42:14Z, the full suite in two parts run together, every file once: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites with `--no-file-parallelism`, 187 passed and 1 skipped; both exit 0, 2047 passed and 4 skipped of 2051. The ECC layer's own run: `corepack pnpm typecheck` exit 0; `corepack pnpm test --run` 84 of 88 files, its seven failed cases each `WSL did not answer` (DW-135), and those four files re-run alone with `--no-file-parallelism` passed, 144 and 1 skipped.

**Run 1, on the patched tree before the commit**: from 2026-12-21T01:09:16Z, the same two parts run together, every file once: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites with `--no-file-parallelism`, 187 passed and 1 skipped; both exit 0, 2047 passed and 4 skipped of 2051.

**Run 1, on the final tree, after the verifier's round 1 fixes**: from 2026-12-21T01:30:01Z, the same two parts: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites, 187 passed and 1 skipped; both exit 0, 2047 passed and 4 skipped of 2051. Only this spec changed after it, and no suite reads it.

**Run 2, after the review patches and before the verifier's**: from 2026-12-21T03:22:55Z, the same two parts: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites, 187 passed and 1 skipped; both exit 0. **On the final tree**: from 2026-12-21T03:35:15Z, after the verifier's non-blocking fixes: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites, 187 passed and 1 skipped; both exit 0, 2047 passed and 4 skipped of 2051. Only this spec changed after it, and no suite reads it. The review layers' own runs: the ECC layer's typecheck exit 0 and full suite 84 of 88 files, its four failed cases each `WSL did not answer` (DW-135), and those four files re-run alone passed, 144 and 1 skipped.

**Run 3, after the review patches and before the verifier's**: from 2026-12-21T15:04:40Z, the same two parts: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites, 187 passed and 1 skipped; both exit 0. **On the final tree**: from 2026-12-21T15:12:15Z, after the verifier's fixes: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites, 187 passed and 1 skipped; both exit 0, 2047 passed and 4 skipped of 2051. Only this spec changed after it, and no suite reads it. The ECC layer's own run: typecheck exit 0; full suite 83 of 88 files, its five failed cases each `WSL did not answer` (DW-135), and those five files re-run alone passed, 161 and 1 skipped.
