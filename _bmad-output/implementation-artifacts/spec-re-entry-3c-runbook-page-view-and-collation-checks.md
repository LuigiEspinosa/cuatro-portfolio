---
title: 'Re-entry step 3c: the page-view checks and the collation line step 3e relies on'
type: 'bugfix'
created: '2026-12-21'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: '219f88ffdde98c50114251ea4e3fe7e9d56e62ba'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** Step 3e relies on two checks in `ops/postgres.md` that must stop when no page view landed: the page-view block of § Later rollouts step 6, under § Moving Umami, and the page-view block of § Minor releases step 5. It also relies on § Minor releases step 3's corrected collation line, which the Operator ruled in on 2026-12-21 and which had been proved only read-only on the box's instance.

**Approach:** The Umami block keeps printing every event type's count and stops, before its `uptime`, when no page-view line comes back. Both page-view blocks and the collation line are rehearsed off the box on the image `ops/postgres/compose.yml` names, each cut from this file by script, and each rehearsal is recorded as a dated line beside its step: what ran, on which image, and the result in both directions. One local commit on `dev`.

**Decisions (the Operator, 2026-12-21, in the request and in this session):** the collation line stays as ruled and changes only if the rehearsal disproves it, after asking; the rehearsals run on a throwaway `postgres:18.7-trixie`, never the box, and record what ran, on which image, and the result in both directions; nothing touches the box or GitHub; gates are the root typecheck and tests and the rehearsals; this step's Intents are worded neutrally. **After review, the same day:** the Umami stop checks the page-view line alone, and its prose says the `2` line is read, not checked, and a missing one is brought back before step 7 ("page view only"); the Problem takes the request's own words, "relies on".

</frozen-after-approval>

## Implementation Notes

- **Umami's step 6.** The block's `psql` output now passes through `awk '{ print } $1 == 1 { v = 1 } END { exit !v }'`: every event type's count still prints, and under the shared lines' `set -euo pipefail` the file stops when no `1` line came back, meaning no page view was written since `ROLLED`. The prose says that stop counts as a failure, and so the rollback, only once the visit's two `POST /api/send` answered 200, so a visit that sent nothing is repeated rather than rolled back, and a `POST /api/send` answered other than 200 is brought back; the `2` line is read, not checked, and a missing one is brought back before step 7. Before the edit, the block as it stood ran the three cases its dated line records and exited 0 in each, printing nothing for no event. § Later rollouts' opening carries a dated amendment saying the block has changed and run off the box only.
- **§ Minor releases step 5.** Its block already stops on a zero count: `grep -vx 0` selects nothing from `0` and exits 1, and `pipefail` with `set -e` stops the file. The rehearsal holds that, and the block is unchanged; its prose now says so, and what the stop means after the restart (step 3's rule: it comes back, and is not the rollback) and after the rollback (bring it back).
- **§ Minor releases step 3's collation line** stays as the Operator ruled it in on 2026-12-21: the rehearsal holds it in both directions, a mismatch planted on `template1` and one on `postgres`, the database it connects to, whose own warning goes to stderr and leaves the count intact; so nothing was asked. § Minor releases' opening carries a dated amendment pointing at the two rehearsed steps.
- **How the rehearsals ran.** On a throwaway `postgres:18.7-trixie` (`sha256:5bf055c7e002b432aea71501b03b09c53097f68e4456a87529efb48637fae579`, the image § Minor release run, 2026-12-21 records for the box), container `3c-pg-c6`, no published port, never the box. Each block was cut from this file by script, CR stripped and its list indentation removed, and run under `set -euo pipefail` from Git Bash with the variables it reads (`S`, `W`) set. The scratch `docker` wrapper mapped `postgres-estate-postgres-1` to the throwaway and passed every other argument on unchanged, and an `uptime` stand-in printed a load line, since Git Bash has no `uptime`. The stand-in `website_event` holds the two columns the blocks read, `event_type` and `created_at`, in an `umami` database its `umami` role owns, and `ROLLED` and `RESTARTED` held 2000-01-01T00:00:00Z, so every row counted as after them. The collation line ran first, on the instance as `initdb` left it. Afterwards each block cut from the final file was compared byte for byte with the one rehearsed.
- **No box step.** Step 3e runs the corrected runbook as it stands on `main`.

## Review Triage Log

Three layers ran: Blind Hunter, Ponytail Review, ECC Verification Loop. Design Review and Security Audit skipped: no UI file changed, and `ops/postgres.md` is not among the Security Audit's paths.

| # | Layer | Finding | Verdict | Route |
|---|---|---|---|---|
| 1 | Ponytail | The rehearsal lines repeated how the rehearsals ran | low | patch: trimmed to what ran, the image and the results |
| 2 | Blind Hunter | No test in the suite covers either stop or the collation line | low | rejected: the checks are runbook text, rehearsed both ways on record; a behavior test would be an eighth WSL-bash suite, where AGENTS.md's DW-135 note counts seven; reported for a later change |
| 3 | Blind Hunter | The throwaway was still running, and its removal unrecorded | low | patch: removed, recorded under Verification |
| 4 | Blind Hunter | "On which image" named a tag that can move | low | patch: the digest, the one § Minor release run, 2026-12-21 records for the box |
| 5 | Blind Hunter, Ponytail | Step 3's refresh case read like a way past the gate | low | patch: dropped |
| 6 | Blind Hunter | Two runs shared one time unnamed, and no mismatch was planted on `postgres` | low | patch: the runs named, and a case on `postgres` |
| 7 | Blind Hunter | Step 5's prose did not describe its stop | low | patch |
| 8 | Blind Hunter | Umami's stop could not tell a visit that sent nothing from a server that dropped it, and it leads to the rollback | medium | patch: the stop counts only once the visit's two `POST /api/send` answered 200, and its sentence says what it proves |
| 9 | Blind Hunter | The Umami rollback does not check page views again | low | rejected: outside this change; reported for a later change |
| 10 | Blind Hunter | The `suite-reach` line is not checked | low | patch, with the Operator's ruling: read, not checked, and brought back before step 7 |
| 11 | Blind Hunter | The Problem said step 3e runs both checks | low | patch, with the Operator's ruling: "relies on" |
| 12 | Blind Hunter | The two sections' openings were not amended | low | patch: a dated amendment in each |
| 13 | Blind Hunter, Verification Loop | No triage log and no verifier verdict | medium | patch: this log and the verifier below |

## Independent verifier

**Round 1, 2026-12-21, a separate agent that took no part in writing the change: FAIL, on two passages of new prose; the blocks needed no change.** It cut the three blocks and ran them against stand-ins under three `awk` builds, confirmed each behaves as recorded and the old Umami block exited 0 with no event, ran the gates, and found nothing else in the runbook changed. It failed the Umami step's "otherwise the visit is repeated", which also covered a beacon answered other than 200, and the Later rollouts amendment's account of the run; with its two smaller points (the digest on the Umami line, a dangling "below" here), each is corrected as it wrote them.

**Round 2, 2026-12-21, the same agent: PASS.** The corrections read as it wrote them, the Umami block is the one it tested, and on this tree the typecheck exited 0 and the suite passed 88 files, 2048 tests, 4 skipped, with no WSL failure.

## Verification

**Commands, 2026-12-21, on this tree:**
- `corepack pnpm typecheck`: exit 0.
- `corepack pnpm test --run`: 88 files, 2048 passed, 4 skipped, with no WSL failure this run.
- The rehearsals, with their times, are the dated lines beside § Minor releases steps 3 and 5 and beside § Later rollouts step 6 in `ops/postgres.md`.

**Again on the final tree, after the review patches:** the root typecheck exit 0; the suite 84 files passed, and `demo-reset`, `deploy-remote`, `library-backup` and `postgres-backup` under `ops/__tests__/` failed one case each with "WSL did not answer" and passed alone with `--no-file-parallelism`, 145 passed and 1 skipped (88 files, 2048 passed, 4 skipped). The three blocks cut from the final file match the rehearsed ones byte for byte.

**Afterwards:** the throwaway `3c-pg-c6` stopped at 2026-12-21T22:06:35Z, and `--rm` removed it with its volume.

**Not run here:** `ci.yml` runs the suite on GitHub on the push to `dev`; the orchestrating session reads it on the pushed sha. The runbook's checks run on the box only in step 3e.
