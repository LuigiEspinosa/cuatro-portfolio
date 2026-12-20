---
title: 'Re-entry step 3b (U4): Traefik v3.7.23 and oauth2-proxy v7.15.6'
type: 'chore'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: []
baseline_commit: 'a11a77b226a7064ed9338059e90e70b4e334899b'
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `ops/traefik/compose.yml` pins Traefik v3.7.13 and oauth2-proxy v7.15.5. The re-entry plan's U4 moves each to the latest patch of its line published at least three days ago: Traefik v3.7.23 (2026-12-17, by the ruling below) and oauth2-proxy v7.15.6 (2026-11-05).

**Approach:** Move both pins as they are written (Traefik by tag, oauth2-proxy by tag and index digest), the test pin naming v7.15.5 and both provenance comments; write the box steps for these and later releases into `ops/traefik-cutover.md` as a standing `## Later releases`, with a pointer from `ops/identity-issuer.md`. One local commit on `dev`; the box runs it in step 3d.

**Decisions (the Operator, 2026-12-18, in this session):** the routes check runs in CI's `traefik-routes` job on the pushed sha only, and this session pulls no image; the spec is kept whole over 1,600 tokens. **Renegotiated by the Operator, 2026-12-20, after the review layers:** Traefik moves to v3.7.23, not v3.7.22 as first approved, waiving the three-day floor by about ten hours (published 2026-12-17T14:14:11Z, ruled 2026-12-20 about 05:10Z).

## Boundaries & Constraints

**Always:** `forward-auth` before `ingress`, the ingress at a quiet hour; every hostname compared before and after; no secret printed; each block survives `set -euo pipefail`.

**Never:** touch the box, GitHub or a secret file; push; edit dated history or a statement of what the box runs now (`ops/estate.md`, `ops/routing-inventory.md`, the cutover and dashboard run records); move to Traefik 3.8 (N8); change a board row or file a DW.

</frozen-after-approval>

## Code Map

- `ops/traefik/compose.yml`: `ingress`'s `image: traefik:v3.7.13` and `forward-auth`'s `quay.io/oauth2-proxy/oauth2-proxy:v7.15.5@sha256:8498b0d0...`, each with a provenance comment.
- `ops/__tests__/traefik-config.test.ts`: 'runs oauth2-proxy pinned by digest, ...' expects `v7\.15\.5@sha256:[0-9a-f]{64}`; 'pins an exact Traefik v3.7 patch ...' takes any v3.7 patch (unchanged).
- `ops/traefik-cutover.md`: the new section goes before § Pending Operator actions. It reuses `ops/identity-issuer.md` FA3 and FA4's commands (`T`, the `/ping` probe, `up -d --wait ingress`, the configuration-error count, each hostname at the ingress, the dashboard's `302`) and this file's Pending action 9 certificate read.
- `ops/identity-issuer.md` § The Traefik dashboard behind ForwardAuth: one line sending a later oauth2-proxy pin to that section.

### Evidence, read 2026-12-18

- `gh release list`: Traefik v3.7.22 2026-12-10T17:51:16Z and v3.7.23 2026-12-17T14:14:11Z; oauth2-proxy v7.15.6 2026-11-05T15:16:01Z, the latest 7.15. Docker Hub: `traefik:v3.7.22` and, read 2026-12-20, `traefik:v3.7.23` (pushed 2026-12-17T23:12Z) exist. quay.io's registry API, `Docker-Content-Digest` of `manifests/v7.15.6` under the index media types: `sha256:c3415e8660af553f5e18f5d90db050614c02493c0ac6260ac59442f6d9b12048`, an OCI index; the same request for `v7.15.5` returns the current pin.
- Traefik's notes and migration guide, v3.7.14 to v3.7.22, against this configuration (file provider only; default TLS options; headers, basicAuth, forwardAuth and redirect middlewares; ping; the dashboard; DNS-01 ACME; no servers transport, CA file, `GODEBUG` or Kubernetes): 3.7.15 refuses `CONNECT` (unused); 3.7.17 builds with Go 1.27 (a request over 500 header values gets 431) and adds a global `aliasHeadersStrategy` default (set per entry point here); 3.7.18 caps BasicAuth passwords at 1024 bytes, resolves dot-segments with path parameters, and validates Host values (each here is a plain hostname); 3.7.21 fails a TLS option whose CA file it cannot read (none here); 3.7.22 warns about every TLS option and HTTP servers transport, the defaults included, that allows more than TLS 1.3 with post-quantum key exchange: new log lines, no change in behavior. lego moves within v5.
- Read 2026-12-20, for the version taken: v3.7.23's notes and migration section touch the Compress middleware, TLS on TCP routers, and the Kubernetes providers, none used here, and move lego to v5.10.3; no published advisory of either project leaves v3.7.23 or v7.15.6 affected (`gh api repos/<project>/security-advisories`). The image config the pinned index serves for linux/amd64 carries `org.opencontainers.image.version` `v7.15.6`.
- oauth2-proxy v7.15.6: an empty Breaking Changes section; Go 1.26.10; fixes to redirects, and 403 for an invalid audience or an unverified email.

## Tasks & Acceptance

**Execution:**
- [x] `ops/traefik/compose.yml`: `traefik:v3.7.23`; `quay.io/oauth2-proxy/oauth2-proxy:v7.15.6@sha256:c3415e8660af553f5e18f5d90db050614c02493c0ac6260ac59442f6d9b12048`; each comment names the version, its date and how it was read.
- [x] `ops/__tests__/traefik-config.test.ts`: `v7\.15\.6`. Plant it: point the compose pin back at v7.15.5 once, watch the case fail, restore, and record the output under Implementation Notes.
- [x] `ops/traefik-cutover.md` `## Later releases`, marked not rehearsed: a shared block (`set -euo pipefail`, the checkout, `T`, both `NEW` references, a work folder); preconditions (`main` carries the commit and its Deploy ran; a quiet hour; the Operator at hand); 1, read and stop at the first difference, changing nothing: both running images as `OLD` (each `NEW` on the same minor line as its `OLD`), a load15 under 0.60 (`ops/capacity-threshold.md`), health, each routed hostname's answer at the ingress, the dashboard's `302`, the scratch certificate, the rollback override written; 2, pull both; 3, `forward-auth` recreated, `/ping` `OK`, no `invalid configuration`; 4, `ingress` recreated, no configuration error, each hostname as in step 1, the dashboard `302`, the certificate unchanged, the post-quantum warnings named as expected; 5, record and the dated amendments; a rollback through the override. A check expected to print `0` must not stop the file through `grep`'s exit status.
- [x] `ops/identity-issuer.md`: the pointer line.

**Acceptance Criteria:**
- Given the compose file, when the suite runs, then oauth2-proxy is v7.15.6 by its digest and Traefik an exact v3.7 patch.
- Given a later release, when the Operator follows § Later releases, then each step is a command with its expected output, step 1 changes nothing, no secret is printed, and each hostname is compared before and after.
- Given the change, when committed, then it is one subject-only commit on local `dev`, not pushed, with typecheck and the full suite green and the tree clean.

## Implementation Notes

- **Graphify.** `graphify affected "traefik-config.test.ts"` answered "No affected nodes found." and
  `graphify affected "compose.yml"` "No unique node match for compose.yml": the graph models neither the YAML nor
  the test's pattern. Read by hand instead: `ops/__tests__/traefik-config.test.ts` reads both image lines ('runs
  oauth2-proxy pinned by digest, ...' the oauth2-proxy pin; 'pins an exact Traefik v3.7 patch ...' any v3.7 patch,
  which takes v3.7.22 unchanged), and `ops/traefik-routes.sh` and `ops/provider-swap.sh` start the committed
  services in CI's `traefik-routes` and `provider-swap` jobs without naming a version. Every other mention of
  v3.7.13 or v7.15.5 under `ops/` and in the spine is dated history or a statement of what the box runs, which the
  frozen boundary leaves alone; step 5 of the new section names the records to amend after the box run.
- **Plant, the oauth2-proxy pin.** The image line in `ops/traefik/compose.yml` pointed back at
  `v7.15.5@sha256:8498b0d0...`; `corepack pnpm test --run ops/__tests__/traefik-config.test.ts` read
  `Tests  1 failed | 33 passed (34)`:
  ```
  FAIL  ops/__tests__/traefik-config.test.ts > ForwardAuth on the dashboard (Story 5.6) > runs oauth2-proxy pinned by digest, under a profile, published nowhere, on the shared network
  AssertionError: expected '    # v7.15.6, published 2026-11-05, …' to match /^ {4}image: quay\.io\/oa…/oauth2-proxy\
  - Expected:
  /^ {4}image: quay\.io\/oauth2-proxy\/oauth2-proxy:v7\.15\.6@sha256:[0-9a-f]{64}$/m
  ```
  Restored from a copy, equal byte for byte (`cmp`): 34 passed. The Traefik case was not planted: its pattern is
  unchanged.
- **§ Later releases against stand-ins, not a rehearsal.** No box, network, Docker or image was used (the run's
  brief). A harness in the session's scratchpad extracted the section's six `bash` blocks verbatim (the shared
  lines, steps 1 to 4, the rollback), each through `bash -n`; rewrote `/home/deploy` and `/proc/loadavg` into a
  scratch tree holding LF copies of `ops/traefik/compose.yml` and `ops/traefik/dynamic/routes.yml`; and ran them
  in Git Bash under the shared lines' `set -euo pipefail`, with `docker`, `curl`, `openssl`, `git`, `install` (as
  `mkdir -p`) and `uptime` as bash functions, so no program of those names could run. The `docker` stand-in
  refuses a `config` without `--images`, an `up` without `-d --wait`, `forward-auth` named without its profile,
  and a health read on `forward-auth`, which has no healthcheck, so a line of the section doing any of these
  would have failed. 56 runs, each as intended:
  - Steps 1 to 4 as one file, and as four files: exit 0, printing what the section states, in order (the sha; the
    two new and the two old references; `running healthy`, `running`, `load15 0.11`, `dashboard, no session
    302`; nine hostnames, each `301` over plain HTTP and the scratch hostname `418` over https; the certificate's
    four lines, `Certificate will not expire` and `1`; the two old references through the override; both pulls;
    `forward-auth`'s recreate, its new reference and `running`, `OK`, `0`, the `302`; the ingress's recreate to
    `Healthy`, its new reference and `healthy`, `0`, nothing from either `diff`, the `302`, and
    `1 A TLS option allows more than TLS 1.3 with post-quantum key exchange` from a stand-in warning written
    with color codes and a field).
  - Passing as intended: load15 `0.59`; the subject in OpenSSL 3.2's spelling, `subject=CN=...`; step 1 twice;
    and a release moving Traefik alone, whose step 3 `up` printed `Running` and recreated nothing.
  - Stopped at its own check, exit 1, with no pull, recreate or probe container called (15): both services
    already on `NEW`; Traefik leaving v3.7 (v3.8.0); oauth2-proxy leaving 7.15 (v7.16.0); an override naming
    other images; an unhealthy ingress; `forward-auth` exited; load15 `0.60`; the dashboard answering `401`; a
    hostname answering `502` over https, one `000`, and one `503` over plain HTTP; Traefik's default certificate
    (`0`); a certificate inside its last 30 days; and each of the two override checks against a `config` that
    ignored the override.
  - Stopped at its own check, exit 1: a failed pull of either kind, before any `up`; in step 3, a failed `up`, an
    `up` that left the old image, a failed `/ping`, an `invalid configuration` line (`1`) and the dashboard
    answering `500`; in step 4, a failed `up`, an unhealthy ingress, a configuration error (`1`), a hostname
    answering differently (the `diff` naming it), the dashboard answering `500`, and a changed certificate.
  - The rollback after each of those eleven: exit 0, both services back on `OLD`, every check as in step 1, the
    ingress's `up` printing `Running` after the step 3 faults.
  - Step 1 after step 3 had run stopped at the override check (`names other images`); step 1 after a failed
    step 4 and its rollback passed; a rollback whose `up` failed stopped there.

  What Docker, Compose, Traefik, oauth2-proxy and the box print is not tested by this. After the last prose edit
  the six blocks were extracted again and compared: byte-identical to the ones the final run used.
- **Read offline, beside the harness.** The workstation's OpenSSL 3.2.4, on two throwaway self-signed
  certificates: `openssl x509 -noout -issuer -subject -dates -checkend 2592000` prints the four lines, then
  `Certificate will not expire` and exit 0 at 90 days, `Certificate will expire` and exit 1 at 10 days; it spells
  the subject `subject=CN=...`, where the box's read (Pending action 9) printed `subject=CN = ...`, so step 1's
  count accepts both. The hostname extraction on `routes.yml` (CRLF in this working tree) gave the nine names
  without a carriage return. The warning summary read the same with gawk on lines with and without color codes;
  mawk, Ubuntu's default `awk`, is not on this host, and the constructs are POSIX.
- **Beyond the task list, each for a stated check or the Always.**
  - Step 1 prints `git rev-parse HEAD`, the sha step 5 records.
  - The work folder is one per release, named for the two new tags, and step 1 refuses an override naming other
    images than run now: a rerun of step 1 after step 3 cannot overwrite the images the rollback restores, and a
    later release starts in a fresh folder.
  - `hosts` takes its hostnames from `ops/traefik/dynamic/routes.yml`, so a router added or removed is read
    without editing the section, and reads plain HTTP on 80 beside https on 443; step 1 stops on a `000` or a
    `5xx`.
  - `cert` adds `-checkend 2592000` to Pending action 9's read, and step 1 counts the subject, so Traefik's
    default certificate cannot pass as the baseline.
  - Step 2 pulls FA3's probe image, so step 3 pulls nothing between the recreate and its checks; step 3 also
    reads the dashboard's `302` before the ingress moves.
  - FA3's `/ping` probe gains `-f`, `--retry 5` and `--retry-connrefused`, and FA4's dashboard probe `--retry 3`,
    for a service still starting or a connection a recreate closed.
  - Each `docker logs` count reads from its step's own start (`--since`), so a container the step did not
    recreate cannot count an older line, and counts with `awk`, which prints `0` without stopping the file.
  - The first precondition names `ci.yml`'s `traefik-routes` and `provider-swap` jobs, which start the new images
    from the committed file on the pushed sha.
- **Open inferences.**
  - **I-1.** The text of v3.7.22's post-quantum warning, and whether Traefik colors its level in `docker logs` on
    the box, were not read: no image was pulled. Step 4 prints whatever the new container warns, color codes
    stripped, and the record quotes it; the section's expectation is the release notes' paraphrase.
  - **I-2.** That Traefik can renew the scratch certificate when a container starts inside its renewal window is
    inferred from the schedule `ops/traefik-cutover.md` § How certificate monitoring sees this records, not
    read; the 30-day guard keeps step 4's comparison sound either way.
  - **I-3.** `docker compose config --images <service>` printing the image alone with `--profile forward-auth`, and
    with the override as a second `-f`, is unread here (U1 read the form on Compose 5.8.1 without either); the
    stand-in held that shape.
  - **I-4.** `.Config.Image` of `traefik-forward-auth-1` is the reference compose was given, tag and digest, as
    `ops/routing-inventory.md` § Image identity records for Umami's pin by digest; step 1's guards strip the
    digest before comparing minor lines.
  - **Ruling on I-1 to I-4:** all four accepted by the Operator, 2026-12-18, in this session.
- **No independent verifier ran in this pass.** The orchestrating session's review layers and verifier record
  their verdicts here.
- **No commit.** The orchestrating session's brief for this run was to leave every change uncommitted and run no
  git command that writes, so the acceptance criterion's one commit, and the clean tree after it, are that
  session's. A subject in this repository's form:
  `chore(traefik): take v3.7.23 and oauth2-proxy v7.15.6 with a later releases runbook`.
- **Round 2, the review's fixes, 2026-12-20.** Applied as asked in `ops/traefik/compose.yml`,
  `ops/traefik-cutover.md` § Later releases and `ops/identity-issuer.md`'s break-glass bullet. The round-1 bullets
  above describe round 1's section, and the commit subject now names v3.7.23. Choices the review left open:
  - `PROBE` is read from `CURL=` in `ops/traefik-routes.sh`, so the digest has one home.
  - Step 1's and step 4's readings share one function, `readings`, and the sha check of steps 2 to 4 is `ready`.
    The shared `cert` counts each subject on its own, since the default TLS store would serve the Origin pair for
    a lost scratch certificate.
  - Step 1 removes `$W/sha` once its guards pass, so a rerun that stops leaves steps 2 to 4 closed.
  - Step 4 takes its fresh readings only while the ingress still runs the override's image; a second run after a
    failed one would otherwise take the new release's answers as the baseline.
  - `dash` prints the code it stops on, so a `401` is seen.
  - Step 4 is a file of its own, since step 3 now ends on the Operator's sign-in.
- **Round 2's stand-in run**, the harness extended (seven blocks, each through `bash -n`) and now asserting the
  line each run ends on: 93 runs and 155 checks, all as expected. New plants, each stopped at its own check: a
  lower patch of each image, no readable or no listed hostname, the scratch certificate lost, the Origin CA pair
  lost, each certificate inside 30 days, step 1 unfinished or stopped on a rerun, the checkout moved before steps
  2, 3 and 4, each image stating another version, a hostname failing at step 4's reading before its `up`, the
  Origin CA pair changed after it, a second run of step 4, and the break-glass without a running ingress. Passing:
  both hostnames of a two-host rule, v3.7.9 to v3.7.23, either image moving alone, the break-glass before step 1
  and after a rollback, and a rollback on a moved checkout with `W` set by hand (without it, the missing override
  stops the file). What Docker, Traefik, oauth2-proxy, a browser and the box show stays untested.
- **Round 2's suites**, as the review scoped them: `traefik-config`, `traefik-routes`, `ops-record-titles` and
  `provider-swap` under `ops/__tests__/`, 50 passed. Typecheck and the full suite are the orchestrating session's.

## Spec Change Log

## Review Triage Log

Six layers ran on 2026-12-18: Blind Hunter (B), Edge Case Hunter (E), Verification Gap (VG), Ponytail (P), ECC Verification Loop (ECC) and Security Audit (S), the last because the diff touches `ops/traefik/`. Design Review was skipped: no UI surface. Findings with one root cause share a row. Under the Operator's ruling of 2026-10-18 no finding is deferred to `deferred-work.md`; a defer goes to the completion report.

| # | Layer | Finding | Verdict | Route and evidence |
|---|---|---|---|---|
| 1 | P | The two minor-line guards build four temporaries | low | patch, with 4 |
| 2 | ECC, E | `hosts` reads only the first `Host()` of a rule, and an unreadable `routes.yml` passes empty | low | patch: every `Host()` is read, and an empty list stops step 1 |
| 3 | ECC | `dash` does not retry a refused connection | false | it runs only after the ingress reports healthy |
| 4 | B, E | A lower patch on the same line passes step 1 | medium | patch: one guard per image refuses a minor-line change or a lower patch |
| 5 | VG, B, S, E | Nothing checks that the pinned digest is the release its tag names | medium | patch: step 2 reads each pulled image's own version before anything is recreated; the digest's version label was read for this pin (Evidence). A CI check in `ops/provider-swap.sh` is outside this change: reported |
| 6 | VG | No later read follows the first certificate renewal under a new ACME client | medium | patch: step 5 names the renewal date and repeats action 9's read after it, for a release that moves lego |
| 7 | VG | The stand-in harness is not a committed suite | low | defer: a new suite is outside this change, as U2 ruled; reported |
| 8 | B, E | Step 4 compares with a reading that can be old by then | medium | patch: step 4 takes the readings again before its `up` |
| 9 | B, S | No check covers the Origin CA certificate or the path through Cloudflare | medium | patch: `cert` reads both certificates, and the Operator opens each public hostname through the edge after step 4 |
| 10 | B | `hosts` asks only for `/` | false | CI's `traefik-routes` job, a precondition, probes every router and path on the new image |
| 11 | B, E | A checkout the Deploy has not reset reads as "already run" | low | patch: the message names both causes |
| 12 | B, S, E | The break-glass and the compose header still say a plain `up` | medium | patch: both point here, and the section gives the break-glass form for that window |
| 13 | B | Older lines on the refresh list, and the spine's § Stack without an oauth2-proxy row | low | defer: they predate this change; reported |
| 14 | B | The rule that chose the version is not in the standing section | low | rejected: it is the re-entry plan's rule for this step, recorded in this spec |
| 15 | B, S | The release reading records no advisory read | medium | patch: a precondition and part of the reading |
| 16 | B | The reading names five of the patches it covers | low | patch |
| 17 | B, S | The probe image runs by tag | low | patch: by the digest `ops/traefik-routes.sh` pins |
| 18 | B, E | Other pending changes to the stack would ride the recreate | low | rejected, as U2's row 20: a release reaches the box as a commit moving image lines alone |
| 19 | B, S, E | A later step can run on another checkout, or after a step 1 that stopped | medium | patch: step 1 writes the sha last, steps 2 to 4 stop unless it matches, and step 1 prints the folder the rollback needs |
| 20 | B, E | `--wait` can hang on a crash-looping release, and the quiet hour's cost is understated | medium | patch: `--wait-timeout 300` on every `up`, and the precondition states both cases |
| 21 | B | No Operator row tracks the box run | low | defer: step 3d is the orchestrating session's; reported |
| 22 | B | I-1 to I-4 are not in the section | false | its opening says what Docker, Traefik, oauth2-proxy and the box print is untested |
| 23 | S | After step 3 only a request without a session is checked | medium | patch: the Operator repeats FA5, the Owner admitted and another account refused |
| 24 | S | Traefik is pinned by tag | false | rejected: the intent keeps each pin as it is written |
| 25 | S | Step 5 copies raw output into a public record | low | patch: output naming a weakness goes to the orchestrating session |
| 26 | S | Pre-existing security finding, tracked privately | maybe-false | defer: reported for private tracking |
| 27 | E | The work folder is named by tags, so a re-pinned digest reuses it | low | rejected: unlikely, and step 1's override guard stops safely |
| 28 | E | With the dashboard on basic auth, step 1 always stops | low | patch: the text says to switch ForwardAuth back first |
| 29 | E | A renewal during the run makes the rollback's certificate comparison fail | false | step 1 refuses a certificate in its renewal window, and step 4 reads it again |

## Design Notes

- **`forward-auth` first:** it gates only the loopback dashboard. Recreating `ingress` refuses connections on every hostname for under a second (`ops/identity-issuer.md` FA4), so it goes at a quiet hour, after.
- **Spec size.** About 1,230 to 1,650 tokens by estimate at the plan check (6,594 characters, 928 words); the Operator ruled Keep, 2026-12-18, in this session.

## Independent verifier

**Round 1, 2026-12-20, a separate agent that took no part in writing the change: FAIL, on wording and one flag.** Fixed as it proposed: wording in the release reading, its precondition and the triage log; 3.7.16's and 3.7.22's readings are exact, and step 4 expects the default servers transport's warning; the break-glass `up` carries `--wait-timeout 300`; the rollback ends on the Operator's two checks; and the suggested subject names v3.7.23. It noted that the waiver in the frozen block is nearer nine hours than ten, which is the Operator's line and stays. It found held: both versions and dates, the oauth2-proxy digest read again from quay.io with v7.15.5's equal to the baseline's, Docker Hub's tag, the release notes and migration guide against this configuration, apart from the sentences corrected above, the four covering suites (50 tests) and the spec's record of the planted failure, every block under `bash -n` and against stand-ins of its own with faults planted in steps 1 to 4 and a rollback after each fault in steps 3 and 4, and the typecheck. It did not check the image's version label, CI, the full suite, or anything Docker or the box prints.

**Round 2, 2026-12-20, the same agent: FAIL, on this section's wording alone.** Every round-1 fix held; the runbook, pins, digest and test passed. The paragraph above is corrected as it proposed.

**Round 3, 2026-12-20, the same agent: PASS.** The round-2 corrections were applied as written, the rewrapped line kept its words, all seven blocks pass `bash -n`, and nothing new broke its seven checks.

## Verification

**Commands:**
- `corepack pnpm typecheck`: exit 0
- `corepack pnpm test --run`: every file passes; a WSL-bash suite failing a case after about 30 s is re-run alone (DW-135)
- `git status --porcelain`: empty after the commit

**Results on the uncommitted tree** (local `dev` at `a11a77b` with this change): `corepack pnpm typecheck` exit 0
(2026-12-18T19:28Z). `corepack pnpm test --run`, from 2026-12-19T00:15Z: 81 of 88 files passed; each of the other
seven, the WSL-bash suites (`demo-reset`, `deploy-remote`, `library-backup`, `postgres-backup`, `postgres-init`,
`tournament-backup`, `tracker-backup`), failed cases only in DW-135's forms, 13 in all: 11 with `WSL did not
answer`, and two exiting 1 with empty output (`postgres-init`'s init run and one `deploy-remote` scratch box).
Those seven re-run alone with `--no-file-parallelism` passed, 187 tests and 1 skipped, exit 0: 2047 passed and 4
skipped of 2051. `ops/__tests__/traefik-config.test.ts` alone: 34 passed. `git status --porcelain` waits on the
commit (Implementation Notes, No commit).

**Results on the round 1 tree, 2026-12-20:** `corepack pnpm typecheck` exit 0. `corepack pnpm test --run`: 84 of 88 files passed; four WSL-bash suites (`demo-reset`, `deploy-remote`, `library-backup`, `postgres-backup`) failed one case each with `WSL did not answer` (DW-135) and passed re-run alone, 144 tests and 1 skipped: 2047 passed and 4 skipped of 2051. The edits after that run are prose and one flag in `ops/traefik-cutover.md`, and this spec; on the round 2 tree the verifier ran the suites reading the changed files (109 tests in 6 files) and the typecheck, exit 0. CI's `traefik-routes` and `provider-swap` jobs prove both images on the pushed sha.

**Results on the final tree, 2026-12-20, before the commit:** `corepack pnpm typecheck` exit 0. The full suite in two parts run together, every file covered once: 81 files, 1860 passed and 3 skipped; the seven WSL-bash suites with `--no-file-parallelism`, 187 passed and 1 skipped; both exit 0, 2047 passed and 4 skipped of 2051. The stand-in harness on the final section: 93 runs, exit 0.
