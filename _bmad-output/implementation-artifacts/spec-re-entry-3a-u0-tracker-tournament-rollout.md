---
title: 'Re-entry step 3a (U0): record what the tracker and the tournament run, and the scratch certificate read'
type: 'chore'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: []
baseline_commit: '1e564d6b9922f238f5ebd883a7a9062c21f34982'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** U0 was to roll the tracker, the tracker worker, the tournament and the tournament worker to the images `main` built at `a773c9f`. The read-only box read of 2026-12-18 found all four already on `main`'s `8227cdc` images since 2026-12-10T03:57Z, which carry `a773c9f`, and no `ops/` record holds that rollout. `ops/traefik-cutover.md` Pending Operator action 9, the scratch certificate read, was overdue.

**Approach:** Roll nothing. Record the reading in the two runbooks, each image proved against the digest its `main` Image run pushed; action 9's reading in its row; dated amendments where the inventories state what the two applications run. One local commit on `dev`.

**Decisions (the Operator, 2026-12-18, in this session):** before the box read, the target was `a773c9f` as invoked, over `main`'s head `d2b7bf9`; after it, record only and roll nothing, since rolling `a773c9f` would move all four backwards across PR #105's dependency fixes and `d2b7bf9` adds only a build-time override for the tracker; the spec is kept whole, action 9's read with it.

## Boundaries & Constraints

**Always:** every claim in the record is a reading made in this session or a named workflow run (name, run id, full sha); a reading is dated; a Markdown table cell carries no `|`.

**Never:** change anything on the box; read a secret file or print an environment value; push, touch `main`, change a board row or file a DW; write a security finding's details into a committed file; edit `ops/tracker-cutover.md` § The sequence, Later rollouts (`ops/__tests__/demo-principal.test.ts` pins its command order).

</frozen-after-approval>

## Code Map

- `ops/tracker-cutover.md`: a dated reading section before § Pending Operator actions.
- `ops/tournament-placement.md`: the same, before its § Pending Operator actions.
- `ops/traefik-cutover.md`: § Pending Operator actions, row 9's Completed cell (the section's "Maintaining this file" rule).
- `ops/estate.md`: § `cuatro-tracker` and § `cs-tournament` name the images and containers: dated amendments.
- `ops/routing-inventory.md`: the hostname table's tracker row (`ops/__tests__/traefik-config.test.ts` splits those rows on `|` and parses the tournament row's ending), § What each compose project actually runs, § `cuatro-tracker`, § Image identity (its 2026-08-24 reading says an id is not a registry digest; today's ids equal pushed digests), § The shared network: dated amendments.
### Evidence, every reading of 2026-12-18 (the record states these and nothing beyond them)

- **The box read**, read-only, 08:14:16Z, as `deploy` on `srv1842312`, from the script `/tmp/u0-read-20261218.sh`, which its own exit trap removes, ssh returning exit 0, with the Operator's approval; nothing on the box changed. Checkout `d2b7bf90bb12859aa8749363cf32f59c65594d34`, 0 changed paths (`Deploy` run 49138773766 on that sha, `push` on `main`, success); up 61 days, load average `0.34, 0.30, 0.25`; Docker 29.6.2, Compose 5.3.1, `docker-rollout version v0.14`; the Hub `cuatro-portfolio-anchor-app-21` on `hub:d2b7bf9...`, healthy.
- **The four containers** (`docker ps --format`; `docker inspect --format` of image id, state, health and start), and the `cuatro-portfolio` project held no stopped tracker or tournament container:
  - `cuatro-portfolio-tracker-7`: `ghcr.io/luigiespinosa/tracker:8227cdcd18f7d687a26bdcf520e2d12a7f0e29cd`, image id `sha256:c3c49ed1782f2e020ad9a36ed24d91a965039d03cf6d4763d55a5090caf1fb3d`, running, healthy, started 2026-12-10T03:57:10Z.
  - `cuatro-portfolio-tracker-worker-1`: the same image and id, running (no healthcheck), started 2026-12-10T03:57:17Z.
  - `cuatro-portfolio-tournament-1`: `ghcr.io/luigiespinosa/tournament:8227cdc...`, id `sha256:44d07d83d4ea4b7a82f31c5b990975e461b6d6c5fb2397bb2c23cd56f8d5afa8`, running, healthy, started 2026-12-10T03:57:38Z.
  - `cuatro-portfolio-tournament-worker-1`: `ghcr.io/luigiespinosa/tournament-worker:8227cdc...`, id `sha256:b2441a4d48e5810674318c61783db3c0f9fb9f6e7c1fa6ffcb72b91e5bbdb4fd`, running, healthy, started 2026-12-10T03:57:38Z.
- **The pushed digests**, each job's `docker push` line, equal in full to the ids above: `Image (tracker)` run 48467648631, job `tracker`; `Image (tournament)` run 48467648464, jobs `tournament` and `tournament-worker`; both `push` on `main` at `8227cdcd18f7d687a26bdcf520e2d12a7f0e29cd` (PR #105's merge, 2026-12-10T03:52:15Z, which carries `a773c9f`), success. At `a773c9fb332a1e2f2a0d4f323fe9ad52caa0f09f`, success: `Image (tracker)` run 44801282755, `tracker` `sha256:7eee7da272a14862e50cda8e751c4ad25b55b11ffd11e07919e5d5fd8de9c53e`; `Image (tournament)` run 44801282369, `tournament` `sha256:37583ceaadbfbc67897df58bf97d5e9b2586ff213fba32f8013f09bb7af76581`, `tournament-worker` `sha256:22bb47e61dddd01fc9b79702c488fe34ea96682c2866b90f182e1a1bdd0db90d`.
- **Local images, the rollback's**: the three at `a773c9f` (ids `7eee7da272a1`, `37583ceaadbf`, `22bb47e61ddd`) and at `3f8a12e` (`c4272d151266`, `d0d7f69d3d9a`, `e9de31c3a593`), with older tags.
- **What `8227cdc` carries for the two applications**, from git: next 15.5.29 and 16.4.5, as `a773c9f` does, plus the tracker's sharp 0.35.5 (`3e862eb`) and the worker's Go 1.26.11 (`12f6637`) and `golang.org/x/text` 0.41.0 (`0643efe`); no tracker or tournament migration after `3f8a12e`, whose rollout read "No pending migrations to apply." in both tracker schemas (`ops/restyle-floor.md` R20). `d2b7bf9` adds only a `glob` override under the tracker's Sentry bundler plugins.
- `docker-compose.yml` on the box: `HOSTNAME=0.0.0.0` count 2.
- **The nightly estate dump**, `backup.log`'s last line, counts left out: `ts=2026-12-18T03:15:31Z databases=4 dumps=ok offsite=ok-f39f6c17 forget=ok check=ok roundtrip=sha256-match restore=verified prune=removed-12-aged-over-14-whole-days exit=0`.
- **Action 9**, the row's command verbatim, exit 0: `issuer=C = US, O = Let's Encrypt, CN = YR1`, `subject=CN = dns01-probe.scratch.cuatro.dev`, `notBefore=Nov 30 12:00:30 2026 GMT`, `notAfter=Feb 28 12:00:29 2027 GMT`.
- **Public GETs** from the workstation at 08:08:36Z and 08:26:18Z, alike: `https://tracker.cuatro.dev/` 307 to `/login?callbackUrl=%2F`, `/login` 200, `/api/health` 200, `/api/ready` 200 with `db` and `redis` `ok`; `https://tournament.cuatro.dev/` 200, `/api/health` 200 `{"status":"ok"}`; `https://cuatro.dev/` 200. The tracker's `/api/health` uptime puts its server's start at 2026-12-10T03:57Z.
- **UptimeRobot**, read only, about 08:10Z and 08:27Z: 11 monitors, 10 UP and 803750027 PAUSED (retired 2026-08-17); 803750023 (`tracker.cuatro.dev`) and 804128109 (`tournament.cuatro.dev /api/health`) UP for 61 days 19 hours, so the 2026-12-10 rollout raised no incident.
- Not run, since nothing rolled: a migration, a rollout, a probe from Traefik.

## Tasks & Acceptance

**Execution:**
- [x] `ops/tracker-cutover.md`, `ops/tournament-placement.md`: the reading sections
- [x] `ops/traefik-cutover.md`: row 9
- [x] `ops/estate.md`, `ops/routing-inventory.md`: the amendments
- [x] workstation: public GETs after the read; UptimeRobot monitors, read only (the orchestrating session, above)
- [ ] `_bmad-output/private/security-findings.md`: one appended status line, git-excluded, never staged; made after this commit, outside git (the orchestrating session only; the implementer never opens `_bmad-output/private/`)
- [x] the gates and the one local commit (the orchestrating session; the implementer commits nothing): the gates' results are under Verification, and this spec rides in that commit

**Acceptance Criteria:**
- Given the four services, when the record states what each runs, then it names the image, the container and its start time, and the run whose pushed digest equals the container's image id.
- Given action 9, when its row is read, then its Completed cell carries the date, issuer, subject and both dates, and says whether the box renewed.
- Given the record, when committed, then it is one subject-only commit on local `dev`, not pushed, with both gates green and the tree clean.

## Implementation Notes

- A fresh implementation subagent wrote the five records from this spec. Before review the orchestrating session added the full sha and conclusion wherever an amendment named a run, took the Hub's container out of two inventory amendments (outside U0), gave row 9's cell its ISO timestamp and attributed the older image ids. After review the same subagent applied every finding routed to patch below, and the orchestrating session reworded one attribution: § Demo migration run supports only that each `docker rollout` takes the next number, so whether a failed attempt takes one too is recorded as not read.
- Nothing on the box changed. Its one file, the read's script under `/tmp`, was removed by the script's own exit trap; no second connection re-checked `/tmp`.
- `ops/tracker-cutover.md` has LF endings in the working copy and the other records CRLF; git normalizes both, so the committed blobs are unaffected.

## Spec Change Log

## Review Triage Log

Five layers ran on 2026-12-18 (Blind Hunter, Edge Case Hunter, Verification Gap, Ponytail Review, ECC Verification Loop); Design Review and Security Audit were skipped, the diff touching no surface or trigger path. Findings by layer: VG Verification Gap, ECC Verification Loop, P Ponytail, B Blind Hunter, E Edge Case Hunter. Under the Operator's ruling of 2026-10-18 no finding is deferred to `deferred-work.md`; a defer goes to the completion report.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 1 | VG | This spec's task line named a private finding by its id | medium | patch, by the orchestrating session: no committed file at HEAD names one, and AGENTS.md lets a committed file name an unfixed finding only as "pre-existing security finding, tracked privately". The fix edits this spec; the security rule outranks the triage rule against spec-only fixes |
| 2 | VG | The box's provider hostname enters the committed tree for the first time | false | it is in six committed files at HEAD, `ops/routing-inventory.md` § The box among them |
| 3 | ECC | The same finding id | medium | grouped with 1 |
| 4 | P | `ops/estate.md` tracker amendment repeats the runbook's run, sha and proof | low | patch: shortened to the containers, the tag and the pointer |
| 5 | P | `ops/estate.md` tournament amendment, the same | low | patch, as 4 |
| 6 | P | § What each compose project actually runs: seven lines for one rename | low | patch, with 23 |
| 7 | P | § `cuatro-tracker` repeats the estate amendment | low | patch: shortened |
| 8 | P | § Image identity's `a773c9f` prefix cross-check | low | patch: dropped; the three full-length matches carry the proof |
| 9 | P | § The shared network carries start times and an unchanged name | low | patch, with 24 |
| 10 | P | The tracker section restates § Image identity's rule | low | patch: a pointer clause |
| 11 | P | The tracker section's `a773c9f` run and digest are yagni | false | U0's target and the Operator's ruling rest on that run, and the invocation asks for every relied-on run by name, id and full sha |
| 12 | P | The tracker section's nightly dump line is off-topic | false | the invocation's run asks for that read, and it records that the backup precondition held |
| 13 | P | "Not run, since nothing rolled" repeats the ruling | false | it answers the invocation's ask for the migrations' results and the probes' answers: none ran |
| 14 | P | The tournament opening restates the tracker section's box bullet | low | patch: "which records the box itself" |
| 15 | P | The tournament section restates the rule | low | patch, as 10 |
| 16 | P | The tournament section's `a773c9f` run and digests | false | as 11 |
| 17 | P | The tournament section's "Not run" line | false | as 13 |
| 18 | B | "What `8227cdc` carries" reads as a complete list | low | patch: named as some of PR #105's updates, others not listed |
| 19 | B | The 2026-12-10 rollout is left with no owner | medium | patch: what the readings show of it, and that nothing records who ran it or its migrations. Who ran it is reported for the Operator, no DW |
| 20 | B | Container `-7` after R20's `-5` implies a second unrecorded rollout | medium | patch: stated as an inference, unread |
| 21 | B | The rollback bullet offers images the ruling refuses | low | patch: relabelled "Older images on the box" |
| 22 | B | § Image identity gives no mechanism and leaves the sentences it overturns | medium | patch: the image store named as unread, the registry-digest sentence qualified for pulled images |
| 23 | B | "The rest of the list is not re-read" is untrue for the Hub | low | patch: the Hub named as read and recorded in the tracker section |
| 24 | B | The tracker row's alias is unsupported | low | patch: the public GETs through `cuatro-app` and the uptime matching the container's start |
| 25 | B | The spec names a finding id | medium | grouped with 1 |
| 26 | B | The spec never mentions the independent verifier | false | the verifier runs after these layers, and its verdict is recorded here before the commit |
| 27 | B | The Verification block reads as results, and the GETs "after the read" contradict the evidence | false | the block lists expected results; the second GETs (08:26:18Z) and monitor read (about 08:27Z) followed the 08:14:16Z read. The wording fix would edit this spec alone |
| 28 | B | Row 9's Completed cell holds a reading, against the file's rule | low | rejected: the cell leads with the ISO timestamp the rule asks for, other records keep a reading in that cell (`ops/tracker-cutover.md` row 9, read in this session), nothing parses the cell, and the acceptance criterion asks for it |
| 29 | B | The read cannot be repeated, "no stopped container" is ambiguous, the tournament tags are short | medium | patch: the commands recorded verbatim, `docker ps -a` and the project filter named, both tags in full |
| 30 | B | The `HOSTNAME=0.0.0.0` count does not show the tournament's line | low | patch: the two matches named from git at the box's clean checkout |
| 31 | E | `docker ps` without `-a` cannot see a stopped container | low | grouped with 29: the read used `-a`, and the record now says so |
| 32 | E | Container `-7` | medium | grouped with 20 |
| 33 | E | A rollback onto the older images | low | grouped with 21 |
| 34 | E | The Hub left out though read | low | grouped with 23 |
| 35 | E | The id-equals-digest rule's precondition, the image store, is unrecorded | medium | grouped with 22 |
| 36 | E | With row 9 done, nothing watches the next renewal, due about 2027-01-29 before the 2027-02-28 expiry | medium | defer: a new watch is outside action 9; reported for the Operator, no DW |

## Design Notes

- **Spec size.** About 1,900 tokens by estimate (8,271 characters and 1,202 words in the first draft) against the 1,600-token standard; the Operator ruled Keep, 2026-12-18, in this session's plan check. The second goal, action 9's read, stays because the Operator's ruling of 2026-12-04 placed it in U0's box session.
- **The digest proof without a pull.** On this daemon a pulled image's id is the digest the registry served it under: the four containers' ids equal in full the digests the `8227cdc` runs pushed, and the `a773c9f` images on the box carry ids `7eee7da272a1`, `37583ceaadbf` and `22bb47e61ddd`, the prefixes of the digests runs 44801282755 and 44801282369 pushed. So a running container's image id, compared in full with a run's pushed digest, proves what it runs. The daemon's image store, which decides this, was not read.
- **Local `dev` is 23 commits behind `origin/dev`** (`c4d07bd`), none touching `ops/`. The commit is made on local `dev`; the orchestrating session rebases it before it pushes.

## Independent verifier

**Round 1, 2026-12-18, a separate agent that took no part in writing the change: FAIL, on wording only.** Its findings, each fixed the same day:
- triage row 2 counted five committed files carrying the provider hostname, where there are six;
- the tracker section stated as fact that a failed rollout attempt takes a container number, which nothing read supports;
- "the box held no stopped tracker or tournament container", where the listing covered the `cuatro-portfolio` project alone;
- its materials did not show the read script's path, its removal or its exit status;
- this verdict was not yet recorded here.

It advised trimming this spec's private-file task line to the bare phrase for a finding tracked privately; the line was trimmed further, to name no finding. It found every image, id, digest, run, sha, conclusion, certificate field, GET answer, monitor state and the dump line matching the readings, git or GitHub. The six suites that read these records passed (192 tests), and so did `ops-record-titles` and `process-rules` (7 tests).

**Round 2, 2026-12-18, the same agent: PASS.** Each fix held, and the changed lines brought nothing new against its six checks; the six record-reading suites with `ops-record-titles` passed (7 files, 194 tests). It could not check the scp path or the ssh exit status, which are this session's own readings. It recommended aligning two phrases of this spec's Evidence list with the runbooks' verified wording (the read script, and the stopped-container scope) and noted two wording nits in this section. All four were applied as it worded them, and it judged that they do not change the verdict.

## Verification

**Commands:**
- `corepack pnpm typecheck`: exit 0
- `corepack pnpm test --run`: every file passes; a WSL-bash suite failing a case after about 30 s is re-run alone (DW-135)
- `git status --porcelain`: empty after the commit

**Results on the final tree, 2026-12-18** (local `dev` at `1e564d6` with this change): `corepack pnpm typecheck` exit 0. `corepack pnpm test --run`: 84 of 88 files passed (2042 tests, 4 skipped); each of the four others failed one case with `WSL did not answer` after 27 to 30 s (`demo-reset`, `deploy-remote`, `library-backup`, `postgres-backup`, DW-135), and those four re-run alone with `--no-file-parallelism` passed, 144 tests and 1 skipped, exit 0.
