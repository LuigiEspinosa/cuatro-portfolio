# The Estate

The written record of every application under Ecosystem governance: its disposition, its
Status, and where its code lives when the code has moved.

This file is a record, not Registry data. The App Registry is hand authored
`contracts/registry.json`, schema validated in CI, and it arrives in Epic 2 under AD-4.
Epic 2 authors its entries from this file. Nothing here is a published contract surface.

Governing decision: **AD-6, Registry membership is by application, not by repository.**
The Registry's unit is the application. An application that has been archived or absorbed
keeps its entry, with `absorbed_into` naming the application it has been, or is set to be,
folded into (AD-6 as widened on 2026-09-24 by Operator ruling, from "where its code now
lives"). No application is ever dropped by omission.

Source of truth for every row below: PRD section 5.1, Disposition of every repository, in
`_bmad-output/planning-artifacts/prds/prd-cuatro-portfolio-2026-08-15/prd.md`.

## Counts

Recorded **2026-08-16** (ISO 8601 UTC). **Re-examined 2026-09-02 by story
`2-4-confirm-the-assumed-statuses-hostnames-and-tech-values`. The repository count is
unchanged. The application count fell from 15 to 14.** **Re-examined 2026-09-26 on Operator ruling
2026-09-25**, which listed `covidmap` and `future-vizion` in the Registry: both figures rose by two,
the repository count at the waypoint from 11 to 13 and the application count from 14 to 16.
**Re-examined 2026-09-29 by DW-285**: the repository count reached its end state of 10 when the
Operator archived the three merged repositories, and the application count stays 16 (AD-6).

| Count | Value | Nature of the figure |
|---|---|---|
| Repository count under Ecosystem governance | **10** | **The end state, reached.** 10 is the count since 2026-09-29T21:53:16Z, when the Operator archived `cuatro-tracker`, the last of the four archives of that evening (§ The end state); DW-285 moved this cell, the sentence naming the ten below and `ESTATE_COUNT` together. **Was 13** until 2026-09-29, and the rest of this cell is that figure's history. **Decided waypoint, not an observation.** The observed figure is **14** as of 2026-09-26: the **12** stated exactly on 2026-09-02, plus `covidmap` and `future-vizion`, both public and neither archived, **observed 2026-09-26** by `gh api repos/LuigiEspinosa/<name>`. One archive action is outstanding. See Pending Operator actions. **Was 11** until 2026-09-26 (Operator ruling 2026-09-25) |
| Application count in the Estate record | **16** | Fixed by this record. By AD-6 it does not fall as repositories are archived, and it did not fall for that reason here: one row was never an application. See below. **Was 14** until 2026-09-26, when the two applications KV-3 had kept out were admitted (Operator ruling 2026-09-25) |

**Why the application count fell, and why AD-6 is not weakened by it.** `apple-music-workspace`
was removed from this record on **2026-09-02**, by an Operator ruling. It has no repository,
re-confirmed that day by a full account listing, and it is a local script rather than a
deployed application. AD-5 requires `source` on every Registry entry and FR-10 requires it to
resolve, so no conforming entry could ever have been authored for it.

**This is not an application being dropped by omission, which AD-6 forbids.** AD-6 protects
applications that exist and have stopped running, keeping their entries with `absorbed_into`
naming where the code went. It does not oblige this record to carry a row that was entered
from PRD section 5.1 on an assumption nobody had checked. Confirming that assumption is what
story 2-4 exists to do, and this is the one row it confirmed false. The removal is recorded
here rather than done silently, which is the distinction AD-6 actually cares about.

**Why the re-examination did not move the figures further, which is worth stating because it
nearly did.** Story 2-4 found two applications serving on `cuatro.dev` that appear in no row
of this record, `covidmap` and `future-vizion`, and both have real public repositories.
Admitting them would have added two to each figure. The Operator ruled them **out** of the
Estate and out of the Registry on 2026-09-02, and their subdomains are to be retired instead.
That ruling, its reasoning and the DNS work it requires are **KV-3** in
`ops/known-violations.md`.

**Amended 2026-09-26: the figures did move, by the ruling that reversed that one.** On 2026-09-25 the
Operator first kept both hostnames live on Vercel for sentimental value, then ruled them into the
Registry (Operator ruling 2026-09-25). Both are `Live` entries in Registry 1.5.0 and rows in the
disposition table below, and each figure gained exactly the two this paragraph said admitting them
would add. KV-3 retired by membership, not by DNS deletion, and the DNS work above will not be done.
The paragraph is left as written because it was true of 2026-09-02.

Two further candidates were considered and are not in either figure, for different reasons.
`analytics.cuatro.dev` serves self-hosted Umami, which is infrastructure this estate runs
rather than an application the Registry describes. `ad-analysis.cuatro.dev` is NXDOMAIN on an
archived repository, so nothing serves and there is nothing to admit.

**What the repository count counts:** the number of **non-archived** repositories under
Ecosystem governance. Archiving does not delete a repository. An archived repository stays
in the GitHub account and keeps its Registry entry under AD-6; it simply stops counting
toward SM-7. That definition is what makes 11 a figure a later reader can check rather
than a number to take on trust.

**These two numbers are deliberately different, and neither validates the other.** A
mismatch between them is the design, not a defect. Repository count measures how many
repositories the Operator carries. Application count measures how many applications the
Registry describes. AD-6 keeps archived and absorbed applications in the Registry
precisely so that the count of entries does not fall as the count of repositories does. A
later reader who finds 11 in one place and 14 in another has found the intended state, and
must not reconcile one number against the other. **Amended 2026-09-26**: the two numbers are 13
and 16 since the Operator ruling of 2026-09-25, and the same holds of them.

### 11 against the MVP target

SM-7, Estate size, targets **12 repositories at MVP** and 8 at end state. The recorded
count is 11.

**11 satisfies the MVP target of 12 rather than missing it.** SM-7 is a ceiling on the
number of repositories carried, not a quota to fill, and the end state target of 8 shows
the direction of travel is downward. 11 is below 12 and therefore ahead of the target, not
short of it. A later reader must not read the gap between 11 and 12 as an error.

**Amended 2026-09-26 by Operator ruling (DW-249):** SM-7 now targets **13 at MVP and 10 at end
state**, up from 12 and 8, because Registry 1.5.0 listed `covidmap` and `future-vizion`, two
repositories the Operator keeps permanently. The waypoint's 13 meets the amended target exactly.

**On the second apparent mismatch, against PRD section 9.1.** That section scopes MVP as
"Estate reduction to the 12-repository waypoint: three empty shells archived", which is
three archived and 12, while this record reaches 11. The epic is the tie break and it
directs 11 (`epics.md`, Story 1.1, third acceptance block). The difference is
`connect-four-react`, whose PRD section 5 disposition is Absorb, and archiving it is
exactly what turns the 12 waypoint into the 11 waypoint. Both documents describe the same
timeline at different points. This record sits at 11. A later reader hitting the section
9.1 wording has already found the answer here.

**Amended 2026-09-26: the waypoint is 13, and 13 is over SM-7's MVP ceiling of 12.** The Operator
ruling of 2026-09-25 admitted `covidmap` and `future-vizion`, two public repositories that predate
the Ecosystem, so the waypoint count rose from 11 to 13 and the observed count from 12 to 14. The
argument above, that 11 is under a ceiling rather than short of a quota, now cuts the other way: 13
is one over the ceiling, and it stays over it after `connect-four-react` is archived. The ruling wins
over the target, and SM-C2's warning against adding entries to fill the grid does not describe it:
both are real applications serving on the estate's own domain, admitted to end an AD-6 breach.
Whether SM-7's MVP figure moves, or either repository is archived, is the Operator's to rule and is
filed as DW-249.

**Amended 2026-09-02, and the coincidence here is a trap.** Both documents now say *three*
archive actions, and they are not the same three. PRD section 9.1 counts three empty shells,
one of which is `apple-music-workspace` and does not exist. This record counts three real
archives: two empty shells, `Lumen` and `tcg-tracker`, plus the absorbed
`connect-four-react`, which is not a shell. Story 1.1 was written to archive four
repositories and could only ever have archived three. It is `done` and is not reopened by
this: the archives it performed were the real ones, and the fourth was never performable.

### The waypoint sequence

14 to 8 is the decision. 12 and 11 are sequenced stations on the way, not competing
decisions. **Amended 2026-09-29 by Story 3-8:** 10 is the decision, not 8, since the SM-7 amendment
of 2026-09-26, and 13 is the next station on the way to it (the table below).

**The Count column is governed repositories that are not archived**, which is the definition
under "What the repository count counts" above. A row is reached when its change has been
performed, not when it was decided.

| Point in sequence | Count | What changed | Reached |
|---|---|---|---|
| Start | 14 | n/a | superseded; recorded 2026-08-16 as 15, corrected 2026-09-02 |
| After archiving | 12 | `Lumen` and `tcg-tracker` archived | **yes, by 2026-09-02** |
| After listing | 14 | `covidmap` and `future-vizion` admitted by Operator ruling 2026-09-25 | **yes, 2026-09-26** |
| After absorption | **13** | `connect-four-react` absorbed into the Anchor | reached 2026-09-29T21:43:05Z, when the Operator archived it (public) |
| End state | **10** | `cuatro-finance`, `cuatro-tracker`, `cs-tournament` merged into the Anchor and their repositories archived | **yes, 2026-09-29T21:53:16Z**: merged on `dev` 2026-09-29 and on `main` in PR #84 that day; `cuatro-finance` and `cs-tournament` archived 2026-09-29T21:43:05Z (public), so the count read 11; `cuatro-tracker` archived 2026-09-29T21:53:16Z (public) on the Operator's ruling not to wait the week `ops/tracker-cutover.md` action 4 asked for, so the count reads **10** and the end state is reached by repository count; Registry 1.6.0 wrote the three entries' `absorbed_into` and moved their `source` the same day (DW-285) |

**Amended 2026-09-26.** The `After listing` row is new, and the two rows below it each carry two more
than they did (11 and 8 until that date): the ruling admitted two repositories and changed nothing
about the absorption or the merge. **The end state reads 10, not SM-7's 8**, because nothing yet
decides whether `covidmap` and `future-vizion` are part of it; that is DW-249 with the MVP figure.
**Amended 2026-09-29 by Story 3-8:** it is decided. DW-249 closed on 2026-09-26 with SM-7 amended to 13
and 10, both repositories kept permanently, so 10 is SM-7's end state; § The end state below.

**The estate sits on the second row today**, at an observed 12. The first row is labelled `Start`
rather than `Today` for that reason: it was true until the two archives landed and is now
history. **Amended 2026-09-29 by Story 3-8:** the estate sits on the `After listing` row, at an
observed 14 at 2026-09-29T17:02:30Z, and 13 is the next station; the second row is history too.
**Amended 2026-09-29, evening:** the estate passed the `After absorption` row at 21:43:05Z, when the
Operator archived `connect-four-react`, `cuatro-finance` and `cs-tournament` in one sitting, and sits
between it and the end state at an observed 11; `cuatro-tracker`'s archive, a week after its cutover,
takes it to 10. **Later that evening**, at 21:53:16Z, the Operator archived `cuatro-tracker` without
the week's wait, and the observed count is **10**: the end state, by repository count, with DW-285's
Registry release the one step left. **Amended 2026-09-29 by DW-285:** that release is Registry 1.6.0, so
the estate sits on the `End state` row with nothing left in the sequence.

**The two 12s in this file are different numbers and it is a coincidence that they match.** One
is SM-7's MVP target of 12 repositories, discussed above as a ceiling. The other is the observed
count on this row. That they are equal today says nothing: the target is a decision about what
the estate may carry, the row is an observation of what it does carry, and the estate is heading
to 8 regardless. **Amended 2026-09-29 by Story 3-8:** SM-7's target is 13 and the destination is
10 (Operator ruling 2026-09-26), so the estate is heading to 10, not 8.

**Amended 2026-09-02.** This table read `15` today and named three repositories in the
archiving row, the third being `apple-music-workspace`. That repository does not exist, so
the starting figure counted one repository too many and the archiving step claimed one
archive too many. Both errors cancelled, which is why **every waypoint below the first is
unchanged**: 14 less two archives is the same 12 that 15 less three gave. The end state of 8
never moved. Only the starting count and the archiving row were wrong, and a reader comparing
this table against PRD section 5's "15, 12, 11 and 8" should expect the first number to
differ and the rest to agree. **Amended 2026-09-29 by Story 3-8:** the end state of 8 did move,
on 2026-09-26, to 10 (SM-7 amended, DW-249 closed); this paragraph records the 2026-09-02
correction only, and § The end state below holds the current figure.

The 10 repositories at the end state are `cuatro-portfolio`, `cs-tracker`, `digital-library`,
`list-wheel`, `StreamVault`, `MaiCoin`, `poketracker-go`, `Mutuo`, `covidmap` and `future-vizion`.

**Amended 2026-09-26 (Operator ruling 2026-09-25).** The sentence named 11 and ended at `Mutuo`.
`ops/contract-adoption.mjs` parses it and pins its count, and both tables in
`ops/contract-adoption.md` carry a row for each name, the two new ones observed that day by the same
`gh api` sweep the record describes.

**Amended 2026-09-29 by DW-285.** The sentence named the thirteen repositories of the waypoint,
`cuatro-finance`, `cuatro-tracker` and `cs-tournament` among them, until the Operator archived those
three into the Anchor that evening. It names the end state's ten since, and `ESTATE_COUNT` and both
tables of `ops/contract-adoption.md` moved with it in the same change.

### The end state

**Recorded 2026-09-29 by Story 3-8 (ISO 8601 UTC).** The destination is **10 repositories** under
Ecosystem governance, decided **2026-09-26** when the Operator amended PRD section 9's SM-7 to 13 at MVP
and 10 at end state (DW-249, closed that day). It is a decision, not an observation, and it is **not
reached**: the observed count is **14**, read at **2026-09-29T17:02:30Z** by
`gh api repos/LuigiEspinosa/<name>` for each of the sixteen governed repositories, which found `Lumen`
and `tcg-tracker` archived and every other one, `connect-four-react` and the three merged applications
among them, not archived. **Amended 2026-09-29, evening:** `connect-four-react`, `cuatro-finance` and
`cs-tournament` were archived at 21:43:05Z (`gh repo archive`, all three still public), so the observed
count is **11**; the scheduled Registry verification, dispatched on `main` right after (run
36635143162), passed 40 of 40 with each archived `source` still resolving. `cuatro-tracker` is the
one archive outstanding, due a week after its cutover (DW-285 then carries `absorbed_into` for all
three entries in one Registry release). **Amended 2026-09-29, later that evening:** the Operator
archived `cuatro-tracker` at 21:53:16Z without the week's wait, so the count is **10** and the end
state is **reached**; DW-285 then released Registry 1.6.0 (below).

The ten are the Anchor, `cuatro-portfolio`; the seven Satellites, `cs-tracker`, `digital-library`,
`StreamVault`, `MaiCoin`, `poketracker-go`, `Mutuo` and `list-wheel`; and `covidmap` and
`future-vizion`, which are neither Satellites nor merge candidates and which the Operator keeps
permanently (the same ruling of 2026-09-26). The PRD's end state of the Anchor plus seven Satellites
is these ten less those two.

**The sequence is the table in § The waypoint sequence above**, where Story 3-8 dated every undated cell.
A later reader must not mistake a waypoint for the destination, nor a decision for a performed act:
the count falls when a repository is archived, never when its code is merged, which is why the
merges of 2026-09-29 (Stories 3-5, 3-6 and 3-7) moved no figure.

**The epic's own numbers are superseded, not copied.** Story 3.8 in `epics.md` asks for an end state
of 8 and a sequence of 15, 11 and 8. The 15 counted a repository that does not exist (2026-09-02); the
11 and the 8 each rose by two when the Operator listed `covidmap` and `future-vizion` (2026-09-25) and
then raised SM-7 to match (2026-09-26). 13 and 10 are those same stations after the rulings.

**No `absorbed_into` is written yet, on purpose.** The three merged applications keep their Registry
entries under their own ids, as AD-6 requires, and this record promised `absorbed_into:
cuatro-portfolio` once each source repository is archived. None is, so the Registry is unchanged at
1.5.0 and each `source` still names the application's own repository, which resolves (200 to an
anonymous request, and 40 of 40 checks passing in Story 2.23's Registry verification, run on `dev`
at 2026-09-29T17:08:27Z; its scheduled run on `main` that day, 36571142029, was green too). Writing
the field, and moving `source` to where the code now lives, is DW-285. The move is not a one-line
edit: that job accepts only a `https://github.com/<owner>/<repository>` URL, and the Anchor's
`tree/main/apps/<id>` pages answer 404 until the Epic 3 merge reaches `main`.

**Amended 2026-09-29 by DW-285: it is written.** With all three repositories archived, Registry 1.6.0
gives `cuatro-finance`, `cuatro-tracker` and `cs-tournament` `absorbed_into: cuatro-portfolio` and a
`source` naming their directory in the Anchor, `https://github.com/LuigiEspinosa/cuatro-portfolio/tree/main/apps/<dir>`
with `<dir>` `finance`, `tracker` and `tournament`, the shape the Operator ruled on 2026-09-29. Story
2.23's job was widened in the same change to accept that shape and to prove the path exists on the
branch the URL names, not only the repository (`ops/registry-verification.md`). All three URLs
answered 200 anonymously on 2026-09-29, `apps/` having reached `main` in PR #84. Each entry keeps its
id, `status` and `live`: absorbing an application records where its code lives, and the Suite
Directory renders by `status` alone.

**The Registry entry count and the repository count stay different numbers.** The Registry carries
**16** entries today and will carry 16 at the end state: an archived or absorbed application keeps its
entry (AD-6), so the end state's 10 repositories sit beside 16 entries, and neither number checks the
other.

**The Estate is shrinking on purpose, and more entries is not better.** SM-C2 counts Registry entries
as a figure not to optimise: an entry is added because an application exists, never to fill the Suite
Directory's grid, and a falling repository count is the goal of this record rather than a loss.

**What moves the count from here is the Operator's**, in this order:

1. Archive `connect-four-react`, kept public. That reaches the waypoint of 13 in fact, and the
   observed-state reading and the tables above are re-dated in the same change.
2. Merge Epic 3's `dev` into `main` and let the deploy run, so the merged code is public on `main`.
3. Run `ops/tracker-cutover.md`.
4. Archive `cuatro-finance` and `cs-tournament`, and `cuatro-tracker` a week after the cutover holds,
   each kept public, recording each date at the time since GitHub does not keep it.
5. Then DW-285: `absorbed_into` and `source` for the three, in one Registry change. With all four
   archives done the count is 10, and the sentence naming the thirteen above moves to ten together with
   `ESTATE_COUNT` and both tables of `ops/contract-adoption.md`, as `ops/contract-adoption.mjs` requires.

**Amended 2026-09-29: all five are done.** Steps 1 to 4 that evening (the records above date each),
and step 5 as Registry 1.6.0 under DW-285, which moved the sentence, `ESTATE_COUNT` and both tables
to ten. Nothing in this list is outstanding.

## Disposition of every application

Sixteen applications (fourteen until 2026-09-26). The Status column is the Status recorded in PRD
section 5.1, except where story 2-4 confirmed it on 2026-09-02 and it differs, and for the two rows
the Operator ruling of 2026-09-25 added, which PRD section 5.1 does not carry. For the three applications whose
Status reads `Archived`, that is the decided disposition, and all three are archived in fact.
**Amended 2026-10-18 by Story 9-1** (DW-286): this read `connect-four-react` as unarchived; it was
archived on 2026-09-29 (Pending Operator actions below).

**Amended 2026-09-02.** `apple-music-workspace` was a fifteenth row here and was removed,
because no repository of that name exists under this owner and no conforming Registry entry
could be authored for it. The reasoning is under Counts above.

**Amended 2026-09-13 by Story 2-25.** The `list-wheel` row read `Live`: on GitHub Pages,
relocating to `wheel.cuatro.dev`, which does not resolve yet. The hostname resolves and serves
since 2026-09-13: the container `list-wheel-list-wheel-1` was placed on the box through the
Capacity Gate (AD-9) at 17:31:32Z, the shared Caddy gained its site block at 17:36:54Z, the
proxied `A` record was created at 17:37:10Z, `https://wheel.cuatro.dev/` answered 200 through
Cloudflare at 17:37Z, and UptimeRobot monitor 803983277 read UP from its first check at
17:38:14Z. The values are in `ops/routing-inventory.md` § What Story 2-25 changed, and the
Registry's `live` moved in the same story (`ops/registry-inputs.md`). GitHub Pages served the
application until that date; its URL became a redirect page to the new hostname as the
story's last step, after the new hostname was verified serving (`gh-pages` `52698eb`,
2026-09-13T18:25:47Z), so the old link never dies (PRD section 5.3).

**Amended 2026-09-25 by Operator ruling 2026-09-24.** The `cs-tournament` row read `Merge into the
Anchor, and migrate off external PaaS` and `Live`: `inclusivcup.vercel.app`. The ruling removed
Vercel from the estate, and nothing deploys there any more: the entry is `Complete` in Registry
1.4.0, with no `live` value, no `Vercel` in its `tech` and `demo` `not-deployed`, and it runs
nowhere until Story 3.7 merges it into the Anchor and places it on the box. `Complete` renders
(FR-35), so it keeps its row in the Suite Directory with its Source link, the repository being public
since 2026-09-24 (KV-2). The Vercel deployment still answered on 2026-09-25 and is deleted last,
after the Epic 2 merge has deployed, because production's Registry links it until then: § The Vercel
decommission, under Pending Operator actions.

**Amended 2026-09-26 by Operator ruling 2026-09-25.** Two rows are added at the foot of the table,
`covidmap` and `future-vizion`, which the Operator ruled out of the Estate on 2026-09-02 (KV-3) and
into it and the Registry on 2026-09-25. Both are `Live` in Registry 1.5.0 and both **stay on Vercel by
Operator choice**, the keep-live decision of 2026-09-25, their DNS records and Vercel projects
untouched. That is a deliberate exception to the ruling of 2026-09-24 that removed Vercel from the
estate, and what it leaves in breach is KV-7 in `ops/known-violations.md`.

**Amended 2026-09-30 by Story 4-2.** No row changes, but the box's ingress does: Traefik v3.7.13 runs
beside the shared Caddy on 8443 and on loopback 8080 (its dashboard) since 2026-09-30T21:52Z. It serves no
public request until an Origin Rule exists for a hostname, so every box row above is still served by
Caddy, and the origin firewall admits 8443 for Cloudflare's ranges only. Traefik is ingress, not an
application, and takes no row or `placements` entry. Readings in `ops/traefik-cutover.md` § Cutover run.

**Amended 2026-09-30 by Stories 4-4 and 4-5.** No row changes. The estate Postgres
(`postgres-estate-postgres-1`, `postgres:18.6-trixie`) runs on the box beside the three old instances,
ready since 2026-09-30T22:16:04Z. Its databases `umami`, `cuatro_tracker`, `cs_tracker` and
`cuatro_finance` are empty until each consumer's own story moves it, and every application still uses its
old database. Its nightly dump (03:15) goes offsite by restic to the R2 bucket `cuatro-postgres-backups`,
proved by restore on every run. It is a database, not an application, and takes no row or `placements`
entry. Readings in `ops/postgres.md` § Placement run, 2026-09-30 and `ops/postgres-backup.md` § First run,
2026-09-30. **Amended 2026-12-21 (re-entry step 3d):** it still runs `postgres:18.6-trixie`, held there by the
rollback's override until a retry: a restart onto 18.7 that day rolled back within a minute (`ops/postgres.md`
§ Minor release run, 2026-12-21).

**Amended 2026-09-30 by Story 4-3.** No row changes. `wheel.cuatro.dev` is served by Traefik through a
Cloudflare Origin Rule (ruleset `518ad07108bc402fa36ad71fe1e76862`, rule
`a186cf20b402453fa147ec4b0626c50b`, HTTPS to origin port 8443) since 2026-09-30T22:31Z; the container,
its alias and its checkout are unchanged, and the box still builds it on each deploy (KV-1's `list-wheel`
half, open, DW-308). Caddy's `wheel.cuatro.dev` block remains, unreached, until Story 4.11. Every other box
row is still served by Caddy. Readings in `ops/traefik-cutover.md` § Cutover run, wheel.cuatro.dev.

**Amended 2026-09-30 by Story 4-6.** No row changes. `cuatro.dev` and `www.cuatro.dev` are served by
Traefik through Cloudflare Origin Rules (ruleset `518ad07108bc402fa36ad71fe1e76862`, rules
`7fe531a5bc864203a3ba3a234b388aa4` and `a74dce8a8d774473b9ed9cca0e0643c8`, HTTPS to origin port 8443) since
2026-09-30T22:48Z. The Hub's container, its `anchor-app` alias and its pull-based deploy are unchanged, and
one CI-built deploy (run 36787729657) rolled it through Traefik that evening, leaving
`cuatro-portfolio-anchor-app-6`. Caddy's two blocks remain, unreached, until Story 4.11. Readings in
`ops/traefik-cutover.md` § Cutover run, cuatro.dev and www.

**Amended 2026-09-30 by Story 4-7.** No row changes: Umami is infrastructure, not an application. It runs
`ghcr.io/umami-software/umami:3.4.0` pinned by digest (`sha256:85909afc...`) since 22:57:25Z, on the estate
Postgres as database and role `umami` (limit 25), its schema migrated by the discrete
`anchor-umami-migrate` step, every row of the old store carried over and counted. `analytics.cuatro.dev`
is served by Traefik through a Cloudflare Origin Rule (ruleset `518ad07108bc402fa36ad71fe1e76862`, rule
`71197cf5c82d48ca80bddc5d5a89d23a`) since 23:36Z. `anchor-db` and Caddy's `analytics.cuatro.dev` block
remain, unreached by Umami, until Story 4.11. Readings in `ops/postgres.md` § Umami move run, 2026-09-30.
**Amended 2026-12-21 (re-entry step 3d):** Umami runs `ghcr.io/umami-software/umami:3.5.1` pinned by digest
(`sha256:3a7d6bc4...`) since 2026-12-21T00:35:42Z. Readings in `ops/postgres.md` § Umami rollout run,
2026-12-20.

**Amended 2026-10-01 by Story 4-8.** No row changes. The tracker's data is in `cuatro_tracker` on
`estate-postgres` since 2026-09-30T23:55Z: the server (`cuatro-portfolio-tracker-2`) and the worker reach it
as role `cuatro_tracker` with `connection_limit=4`, every row of the old store carried over and counted, and
`tracker-migrate` is the discrete step. `tracker.cuatro.dev` is served by Traefik through a Cloudflare Origin
Rule (ruleset `518ad07108bc402fa36ad71fe1e76862`, rule `1ee043e45b2d46619c9881d2ae005902`) since
2026-10-01T00:00Z. Redis and qBittorrent stay in the old `cuatro-tracker` project (DW-306);
`cuatro-tracker-postgres-1` and Caddy's `tracker.cuatro.dev` block remain, unreached, until Story 4.11.
Readings in `ops/tracker-cutover.md` § Estate Postgres move run, 2026-09-30.

**Amended 2026-10-01 by Story 4-9.** No row changes. `digital-library`'s store did not move: the SQLite tree
is still the bind mount `/home/deploy/digital-library/data`, Redis still the volume
`digital-library_redis_data`, and no container was touched. `library.cuatro.dev` is served by Traefik
through a Cloudflare Origin Rule (ruleset `518ad07108bc402fa36ad71fe1e76862`, rule
`041740b5be6f41e588bbbc41f2af4e81`) since 2026-10-01T00:04Z, both its paths through Traefik's own routers,
after a backup and restore proved against the live counts minutes before. Caddy's `library.cuatro.dev` block
remains, unreached, until Story 4.11. Readings in `ops/backup-digital-library.md` § Cutover run,
library.cuatro.dev.

**Amended 2026-10-01 by Story 4-10.** No row changes. `cs-tracker`'s data is in `cs_tracker` on
`estate-postgres` since 2026-10-01T00:36Z: `cs-tracker-app-2` reaches it as role `cs_tracker` with
`POOL_SIZE=10`, every non-Oban row of the old store carried over and counted, and `migrate` is a discrete
step under its compose profile (`cs-tracker` commit `ca75686`). `cs-tracker.cuatro.dev` is served by Traefik
through a Cloudflare Origin Rule (ruleset `518ad07108bc402fa36ad71fe1e76862`, rule
`86b7df5f45ea4c998398cc724000196d`) since 2026-10-01T00:56Z. Caddy stays up in the `cs-tracker` project;
`cs-tracker-db-1` and Caddy's `cs-tracker.cuatro.dev` block remain, unreached, until Story 4.11. Readings in
`ops/cs-tracker-cutover.md` § Move run, 2026-10-01.

**Amended 2026-10-01 by Story 4-11, repository half; the box half is pending.** No row changes: retiring
the old topology moves no application and changes no disposition. `tournament.cuatro.dev` is the one
hostname still on Caddy; `ops/caddy-retirement.md` moves it onto Traefik by its own Origin Rule, hands 80
and 443 from Caddy to Traefik (`traefik-ingress-1`), deletes the eight rules, closes 8443, removes Caddy
and its `cs-tracker` compose service, and retires the three Postgres 16 stores the moves left
(`anchor-db`, `cuatro-tracker-postgres-1`, `cs-tracker-db-1`), each after a final dump copied offsite and
verified. Until that runbook's § Retirement run is written, the 2026-10-01 state above stands. It leaves
each application's deploy as it is: `list-wheel` and `digital-library` still build on the box (DW-308,
DW-185), and the tracker's Redis and qBittorrent stay in the `cuatro-tracker` project (DW-306).

**Amended 2026-10-01 by Story 4-11, box half.** No row changes. `ops/caddy-retirement.md` § Retirement run
ran from 05:02Z to 06:12Z with the Operator present, and the old topology is gone: every box row is served
by Traefik v3.7.13 as `traefik-ingress-1` on 80 and 443 with the Origin CA pair from its own volume
`traefik-origin-ca`, no Origin Rule remains, 8443 is closed at the origin firewall, and Caddy
(`cs-tracker-caddy-1`, its Caddyfile, its two volumes and its compose service) is retired, as are the
8443 instance `traefik-traefik-1` and the three Postgres 16 stores `anchor-db`, `cuatro-tracker-postgres-1`
and `cs-tracker-db-1`, each after a final dump copied offsite and verified by restore. Every application's
data is on `estate-postgres` but the tournament's (Supabase) and `digital-library`'s (SQLite on its bind
mount). The `cs-tracker` project runs `app` alone, the `cuatro-tracker` project `redis` and `qbittorrent`
alone. Still open, each application's own deploy: `list-wheel` and `digital-library` build on the box
(DW-308, DW-185), and DW-275 and DW-306 stand. **Amended 2026-12-21 (re-entry step 3d):** the ingress runs
Traefik v3.7.23 since 14:53:05Z that day, and its dashboard's ForwardAuth oauth2-proxy v7.15.6 by digest since
14:50:50Z (`ops/traefik-cutover.md` § Later release run, 2026-12-21).

| Application | Disposition | Status | `absorbed_into` | Registry treatment |
|---|---|---|---|---|
| `cuatro-portfolio` | Anchor | `Live` | n/a | The Hub itself; rendered |
| `Lumen` | Archive: empty shell | `Archived` | n/a | In Registry, not rendered |
| `tcg-tracker` | Archive, then fold as a domain inside `cuatro-tracker` | `Archived` | `cuatro-tracker` | In Registry, not rendered |
| `connect-four-react` | Absorb: playable demo in the Hub | `Archived` | `cuatro-portfolio` | In Registry; not rendered as a directory entry, and not rendered as an embedded demo at MVP either. It will surface as the embedded demo (PRD section 4.7) only once FR-29 is taken up, and FR-29 is deferred to v2. See the note below. |
| `cuatro-finance` | Merge into the Anchor: **merged into `apps/finance` on `dev` by Story 3-5 (2026-09-29), imaged in CI, not placed**. See the note below | `In progress` | `cuatro-portfolio`, since Registry 1.6.0 (2026-09-29, DW-285) | Not rendered until Live |
| `cuatro-tracker` | Merge into the Anchor: **merged into `apps/tracker` on `dev` by Story 3-6 (2026-09-29) and imaged in CI; still served by the box's own build until the Operator runs `ops/tracker-cutover.md`**. See the note below. **Amended 2026-09-29, evening:** the cutover ran; the CI image serves it (§ `cuatro-tracker` below) | `Live`: `tracker.cuatro.dev` | `cuatro-portfolio`, since Registry 1.6.0 (2026-09-29, DW-285) | Rendered; Tracker Family member |
| `cs-tournament` | Merge into the Anchor: **merged into `apps/tournament` on `dev` by Story 3-7 (2026-09-29), with its Go worker; both imaged in CI, neither placed**. See the note below. **Amended 2026-09-29, evening:** made ready for placement at `tournament.cuatro.dev` by hand from `ops/tournament-placement.md`; the Registry moves to `Live` in 1.7.0 once the URL serves (§ `cs-tournament` below) | `Complete`: deployed nowhere since the Operator ruling of 2026-09-24. Its Vercel deployment at `inclusivcup.vercel.app` was deleted on 2026-09-25 (§ The Vercel decommission, step 3), and Story 3.7 placed it nowhere: placing it on the box is the Operator's (§ Pending Operator actions) | `cuatro-portfolio`, since Registry 1.6.0 (2026-09-29, DW-285) | Rendered |
| `cs-tracker` | Satellite: Elixir/LiveView | `Live`: `cs-tracker.cuatro.dev` | n/a | Rendered; Tracker Family; identity demonstration partner (FR-21) |
| `digital-library` | Satellite: Svelte/Fastify | `Live`: `library.cuatro.dev` | n/a | Rendered |
| `list-wheel` | Satellite: Angular | `Live`: `wheel.cuatro.dev` since 2026-09-13. On GitHub Pages until that date; the old URL became a redirect page to the new hostname as the story's last step (`gh-pages` `52698eb`, 2026-09-13T18:25:47Z) | n/a | Rendered; see PRD section 5.3. **The Registry's `live` is `https://wheel.cuatro.dev` from Story 2-25**: `ops/registry-inputs.md` |
| `StreamVault` | Satellite: Python/Vue | `In progress`: early scaffolding | n/a | In Registry, not rendered until Live |
| `MaiCoin` | Satellite: Solidity/Web3 | `In progress`: early scaffolding | n/a | Not rendered; declared non-participating in identity (FR-24) |
| `poketracker-go` | Satellite: Go | `In progress`: early scaffolding | n/a | Not rendered; Tracker Family |
| `Mutuo` | Satellite | `In progress`: early scaffolding | n/a | Not rendered; already carries demo accounts, a pre-existing asset for FR-25 |
| `covidmap` | Stay Live on Vercel by Operator choice (Operator ruling 2026-09-25); predates the Ecosystem | `Live`: `covidmap.cuatro.dev`, served by Vercel | n/a | Rendered since Registry 1.5.0; KV-7 |
| `future-vizion` | Stay Live on Vercel by Operator choice (Operator ruling 2026-09-25); predates the Ecosystem | `Live`: `future-vizion.cuatro.dev`, served by Vercel | n/a | Rendered since Registry 1.5.0; KV-7 |

End state is the Anchor plus seven Satellites: `cs-tracker`, `digital-library`,
`StreamVault`, `MaiCoin`, `poketracker-go`, `Mutuo` and `list-wheel`. **Amended 2026-09-26:**
`covidmap` and `future-vizion` are neither Satellites nor merge candidates; whether they belong to the
end state is undecided (DW-249). **Amended 2026-09-29 by Story 3-8:** they belong to it, since DW-249
closed on 2026-09-26, and the end state is 10 repositories (§ The end state).

### The two `[ASSUMPTION: ...]` Statuses are resolved

**Resolved 2026-09-02 by story `2-4-confirm-the-assumed-statuses-hostnames-and-tech-values`.**
Until that date both cells carried their PRD section 5.1 Status verbatim, as
`[ASSUMPTION: built, not deployed]` and `[ASSUMPTION: Live on Vercel]`, and neither mapped to
a valid Registry status: AD-5 accepts exactly `Live`, `Complete`, `In progress` and
`Archived`, and assumption text is none of them. The table above now carries the confirmed
values.

**No Status cell in this file carries assumption text any more.** It survives only as quoted
history in the `Was` column below, which is deliberate: this record does not delete what it
supersedes, for the same reason `ops/known-violations.md` keeps retired entries. A search for
`[ASSUMPTION:` will therefore still match here, and every match is a quotation of a value that
is no longer in force.

| Application | Was | Is | What settled it |
|---|---|---|---|
| `cuatro-finance` | `[ASSUMPTION: built, not deployed]` | **`In progress`** | An Operator ruling on 2026-09-02, against evidence. The `dev` branch carries 98 blobs of a real Next.js and Prisma application, so "built" is closer to true than the default branch suggests, but nothing is deployed: `finance.cuatro.dev` is NXDOMAIN despite the repository's own homepage field claiming it. The Operator ruled the application early stage, which is `In progress` |
| `cs-tournament` | `[ASSUMPTION: Live on Vercel]` | **`Live`** at `inclusivcup.vercel.app` | Observation, confirmed by the Operator. The hostname returns 200 and the repository is a substantial polyglot codebase. The assumption was right; it had simply never been checked |

**Amended 2026-09-25.** The `Is` cell for `cs-tournament` is the answer of 2026-09-02 and stays as
that day's. The Operator ruling of 2026-09-24 removed Vercel from the estate, and the entry is
`Complete` from Registry 1.4.0 (the disposition table above). The six rendered entries below do not
move, since `Complete` renders as `Live` does.

**The consequence for the first public Suite Directory is that there is none.** Both answers
leave the six rendered entries exactly as they were: `cuatro-finance` at `In progress` was
never going to render, and `cs-tournament` at `Live` renders, which is what the assumption
already predicted. The six are `cuatro-portfolio`, `cuatro-tracker`, `cs-tournament`,
`cs-tracker`, `digital-library` and `list-wheel`.

**Where the confirmed Registry field values live.** This file states disposition. The values
Story 2.5 transcribed into `contracts/registry.json` on **2026-09-03**, which are `status`, `live`,
`source`, `tech`, `demo` and `identity` for all fourteen applications with the method or reason
behind each, are in **`ops/registry-inputs.md`**. Read that file before authoring a Registry entry,
not this one.

**The Registry now exists and is the authority over both files.** `contracts/registry.json` carries
fourteen entries, one per row of the disposition table below. Where it and this record disagree, the
Registry is what ships and is what a consumer reads; this file is what should have caught it. **The
two are held equal by nothing**, which is stated limit 1 of `ops/registry-inputs.md` and was
deliberately left open on 2026-09-03, so a row added here and not there stays invisible.

**Amended 2026-09-24, by Operator ruling.** `contracts/registry.json` is the only source of
Registry values, and `ops/registry-inputs.md` is frozen as a dated record of how they were first
chosen: author an entry against the Registry and its schema, and read that record only for a
value's history. Its stated limit 1 closed with the freeze. The disposition table below is not a
copy of Registry values, but it lists the same fourteen applications, and nothing holds the two
lists equal. **Amended 2026-09-26:** sixteen on both sides since Registry 1.5.0 (Operator ruling
2026-09-25), and still nothing holds them equal.

### `connect-four-react`, absorbed with its code still in place

`connect-four-react` is recorded as `absorbed_into: cuatro-portfolio`, and **its code has
not moved.** FR-29, the playable half of the absorption, is deferred to v2 in PRD section
9. Until FR-29 is taken up there is no copy of the game inside the Anchor.

The consequence for Epic 2 is direct: **Epic 2 authors this application's `source` against
the archived `connect-four-react` repository,** exactly as it does for `tcg-tracker`. The
archived repository stays publicly readable so that link keeps resolving.

**The obligation to carry `absorbed_into` today is AD-6's**, which keeps an archived or
absorbed application in the Registry with `absorbed_into` naming the application it has been,
or is set to be, folded into (widened on 2026-09-24 from "where its code now lives").
FR-30, which states the same idea as a product requirement, is deferred to v2 alongside
FR-29 (PRD section 9, "Embedded Connect Four (FR-29 to FR-30): v2"), so it is future
intent here and not a live requirement. The field names the decided destination; it does
not assert that a file has moved.

### `tcg-tracker`, folded on paper only

`tcg-tracker` is recorded as `absorbed_into: cuatro-tracker`. It folds in as a domain
inside the Tracker rather than staying a repository, because it is empty and folding is
nearly free (PRD section 5.2).

**The fold has not happened, and its code has not moved.** As with `connect-four-react`,
`absorbed_into` records a decided destination rather than a completed move, so
**Epic 2 authors this application's `source` against the archived `tcg-tracker`
repository** and that link resolves there today.

### The three merge candidates carry no `absorbed_into` today

`cuatro-finance`, `cuatro-tracker` and `cs-tournament` are the end state merge into the
Anchor, which takes the Estate from 11 to 8. That merge is deferred beyond MVP, their code
has not moved, and each stays rendered under its own application id. PRD section 5.1
deliberately assigns them no `absorbed_into`, and this record follows it. They acquire one
when the merge actually lands, and not before. **Amended 2026-09-29 by Story 3-8:** the merge takes
the Estate from 13 to 10, not 11 to 8, since the Operator rulings of 2026-09-25 and 2026-09-26
(§ The waypoint sequence).

**Amended 2026-09-29 by Story 3-5.** The merge was brought forward into Epic 3 (AD-20), and
`cuatro-finance`'s code has now moved; the other two have not. The paragraph above holds for all
three otherwise: `cuatro-finance` keeps no `absorbed_into`, because its repository is not archived,
and Story 3.8 writes it once the Operator archives it.

**Amended 2026-09-29 by Story 3-6.** `cuatro-tracker`'s code has moved too, on the same terms: no
`absorbed_into` while its repository is unarchived, which now waits on the cutover as well.

**Amended 2026-09-29 by Story 3-7.** `cs-tournament`'s code has moved too, the last of the three, on
the same terms: no `absorbed_into` while its repository is unarchived.

**Amended 2026-09-29 by Story 3-8.** Story 3.8 did not write the field, because no source repository
was archived when it ran (§ The end state). The promise moves to DW-285, which writes `absorbed_into`
and moves `source` for all three in one Registry change once the archives are done.

**Amended 2026-09-29 by DW-285: kept.** The three repositories were archived that evening and
Registry 1.6.0 gives each `absorbed_into: cuatro-portfolio` and a `source` in the Anchor's tree. The
heading above is true of the day it was written and is left as history.

### `cuatro-finance`, merged on `dev` and not placed

**Committed on `dev`, not live.** It reaches `main` at the Epic 3 merge, and even then nothing serves
it: merging is not placing.

- **History.** `git filter-repo --to-subdirectory-filter apps/finance` ran on a scratch clone of
  `LuigiEspinosa/cuatro-finance` at `dev` `bcf7369e89d72af9cd34140ee6756ed700907edb` (whose root
  commit is `main`, a lone `LICENSE`), and merge `6d5929f684472e37b64a36c87f2940b2dd5148a4` brought its
  37 commits into the Anchor with `--allow-unrelated-histories`. `git log --follow` on
  `apps/finance/lib/money.ts` lists its two source commits.
- **Workspace.** It is the workspace `finance` under the one root lockfile, with its own typecheck and
  suite in `ci.yml`'s `test` job. The root `tsc` and Vitest exclude it, and so do the Hub's literal and
  alias gates (`OTHER_APPLICATIONS` in `ops/literal-conformance.mjs`).
- **Deploy unit (AD-3, AD-8).** `apps/finance/Dockerfile` over `turbo prune finance --docker` gives
  `ghcr.io/luigiespinosa/finance:<git-sha>`, built, provisioned, migrated and health-checked by
  `.github/workflows/image-finance.yml` before it is pushed. The first push of these commits is what
  puts the first tag in GHCR. `docker-compose.yml` declares `finance` and `finance-migrate` under
  profiles no deploy activates, with no router, hostname or `ops/capacity-gate.yml` placement: whether
  it runs on the box is a separate decision under AD-9.
- **Migrations (AD-23).** Never on boot. The one-off `finance-migrate` runs `prisma migrate deploy`
  from the image before a rollout, and the finance suite refuses a migration that both expands and
  contracts the schema.
- **Data (AD-10).** Database and role `finance` in `anchor-db`, created by
  `apps/finance/prisma/provision.sql` with `CONNECTION LIMIT 10` on both; the application pools five
  per container (`apps/finance/lib/db.ts`), two containers across a rollout. **The Anchor Postgres'
  sum:** `anchor-db` sets no `max_connections`, so it runs Postgres 16's default of 100. Its one other
  consumer is Umami, whose `umami` role carries no limit and whose URL names no `connection_limit`,
  so it pools Prisma's documented default of twice the core count plus one (five on the two-core
  box; a documented default, not an observed figure). With Postgres' three reserved superuser slots
  that is at most 18 of 100. **Corrected 2026-09-30 (Story 4-7, DW-302):** Umami 3.4.0 pools
  node-postgres's default of ten per container, not Prisma's five, and no environment option changes it
  (read in the image, `ops/postgres.md` § The budget). Story 4-7 moves Umami to the estate's one Postgres
  as role `umami` with limit 25 (`ops/postgres.md` § Moving Umami), after which finance is `anchor-db`'s
  only named consumer. **Amended 2026-10-18 (Story 9-20, DW-300):** the role and database are
  `cuatro_finance`, still `CONNECTION LIMIT 10` on both, in the estate Postgres (`estate-postgres`), which
  `ops/postgres/init/10-consumers.sh` created on its first start; `docker-compose.yml`'s `finance` and
  `finance-migrate` name it there and no longer declare `anchor-db`, whose container and volume went at
  `ops/caddy-retirement.md` step 12 on 2026-10-01. `apps/finance/prisma/provision.sql` now creates the
  role and database only in CI's throwaway Postgres (`image-finance.yml`) and is never run on the box.
  The sum above is history; the estate Postgres's budget is `ops/postgres.md` § The budget.
- **Tokens (AD-14).** Adoption is deferred whole, not half-applied: `apps/finance/app/tokens.css` keeps
  its own palette, and `app/layout.tsx` its own fonts (DW-267). The application is `In progress` and
  unrendered, and AD-25 gives it no restyle until it renders.
- **Still the Operator's:** archiving `cuatro-finance`, after which DW-285 writes `absorbed_into:
  cuatro-portfolio` and moves `source`; and every placement step (DW-269). **Amended 2026-09-29:**
  archived at 21:43:05Z and written in Registry 1.6.0 (DW-285); the placement steps remain the Operator's.

### `cuatro-tracker`, merged on `dev`, served by the old build until the cutover

**Amended 2026-09-29, evening:** the cutover ran (`ops/tracker-cutover.md` § Cutover run). Since
21:33:20Z `tracker.cuatro.dev` is served by `cuatro-portfolio-tracker-1` and its worker
`cuatro-portfolio-tracker-worker-1`, both from `ghcr.io/luigiespinosa/tracker:5117673f...` pulled from
GHCR, reaching the old project's `postgres`, `redis` and `qbittorrent` over `cuatro-tracker_default`;
`cuatro-tracker-app-1` and `cuatro-tracker-worker-1` are stopped, and `~/cuatro-redeploy.sh` is
retired. The probe across the switch answered 200 on every request. The section below describes the
state before that evening.

**Amended 2026-12-18 (re-entry step 3a, U0):** read-only on the box at 08:14:16Z, `tracker.cuatro.dev` is served
by `cuatro-portfolio-tracker-7` and its worker `cuatro-portfolio-tracker-worker-1`, both from
`ghcr.io/luigiespinosa/tracker:8227cdc...`, started on 2026-12-10. Nothing rolled. Readings in
`ops/tracker-cutover.md` § What the tracker runs, read 2026-12-18.

**Committed on `dev`, not live.** Unlike finance it is already placed and serving, so what changes on
the box is a cutover the Operator runs, `ops/tracker-cutover.md`, not a placement: `ops/capacity-gate.yml`
already holds `cuatro-tracker` (AD-9).

- **History.** `git filter-repo --to-subdirectory-filter apps/tracker` ran on a scratch clone of
  `LuigiEspinosa/cuatro-tracker` at `main` `985e3c5580e150895ed68d751035c72ed5c14a0a` (equal to `dev`),
  and merge `ff2b7952d9423ac49edf3f371140fcbb1645fd8a` brought its 131 commits into the Anchor with
  `--allow-unrelated-histories`. `git log --follow` on `apps/tracker/app/api/ready/route.ts` lists its
  source commit.
- **Workspace.** The workspace `tracker` under the one root lockfile, every package at the version its
  own lockfile named, with its typecheck and suite in `ci.yml`'s `test` job beside a Redis service.
  The root `tsc` and Vitest exclude it, and so do the Hub's literal and alias gates.
- **Deploy unit (AD-3, AD-8).** `apps/tracker/Dockerfile` over `turbo prune tracker --docker` gives
  `ghcr.io/luigiespinosa/tracker:<git-sha>`, migrated, readied and its worker started by
  `.github/workflows/image-tracker.yml` before it is pushed. One image runs the server, the worker and
  the migration. `docker-compose.yml` declares `tracker` and `tracker-worker` under a profile no deploy
  activates, and `tracker-migrate`; the cutover starts them once.
- **Migrations (AD-23).** Never on boot; `tracker-migrate` runs `prisma migrate deploy` before a
  rollout, and `tracker-migrate-demo` runs it again into schema `demo` (amended 2026-10-13, Epic 5
  retrospective action 2: `ops/tracker-cutover.md` § The sequence, Later rollouts). The merged code carries no migration the box lacks.
- **Data (AD-10).** It stays where it serves: database and role `tracker` in the old project's
  `cuatro-tracker-postgres-1`, with its Redis and qBittorrent, until Stories 4.4 and 4.8 move it onto
  the one Postgres. `ops/tracker-backup.sh` and `ops/tracker-restore-verify.sh` back it up and prove
  the restore before the cutover.
- **Hostname.** `tracker.cuatro.dev`, declared in the Registry, which this story does not change.
- **Tokens (AD-14).** Adoption deferred whole to its Epic 8 restyle (DW-273).
- **Still the Operator's:** the four actions at the end of `ops/tracker-cutover.md`, the archive among
  them, after which DW-285 writes `absorbed_into: cuatro-portfolio` and moves `source`. **Amended
  2026-09-29:** all four done, the archive at 21:53:16Z, and written in Registry 1.6.0 (DW-285).

### `cs-tournament`, merged on `dev` and not placed

**Amended 2026-09-30:** placed. PR #86 (merge commit `019394d`) put the placement half on `main`
and the box on 2026-09-29, and `ops/tournament-placement.md` steps 1 to 8 ran on the box between
00:11Z and 00:27Z on 2026-09-30 (§ Placement run there): `cuatro-portfolio-tournament-1` and
`cuatro-portfolio-tournament-worker-1` run `ghcr.io/luigiespinosa/tournament:019394d...` and
`tournament-worker:019394d...`, the shared Caddy routes `tournament.cuatro.dev` to the server, the
worker stays internal, the load reading after placement was load15 0.19 against the 0.60 threshold,
and UptimeRobot monitor 804128109 watches `/api/health`. The Registry entry goes `Live` at
`https://tournament.cuatro.dev` in Registry 1.7.0, released after the placement (FR-28). The store is
the Supabase project the Operator's `.env.local` named, which proved to be the development project,
26 migrations behind the code; on the Operator's ruling the missing migrations were applied from the
box at 00:54Z after a dump (`ops/tournament-placement.md` § Placement run, step 9), and the Operator's
Steam sign-in then completed at 01:01:26Z with the `steamid64` and `role` claims bound, which is the
identity proof. What follows describes the state before that evening.

**Amended 2026-12-18 (re-entry step 3a, U0):** read-only on the box at 08:14:16Z,
`cuatro-portfolio-tournament-1` and `cuatro-portfolio-tournament-worker-1` run
`ghcr.io/luigiespinosa/tournament:8227cdc...` and `tournament-worker:8227cdc...`, started on 2026-12-10. Nothing
rolled. Readings in `ops/tournament-placement.md` § What the tournament runs, read 2026-12-18.

**Committed on `dev`, not live.** It reaches `main` at the Epic 3 merge, and even then nothing serves
it: it has served nowhere since the Operator removed Vercel on 2026-09-24, and placing it is a new
placement the Capacity Gate decides (AD-9), which Story 3.7 left to the Operator.

- **History.** `git filter-repo --to-subdirectory-filter apps/tournament` ran on a scratch clone of
  `LuigiEspinosa/cs-tournament` at `main` `0d3e856f20c9d686b77d7a8ed001dafa123fed36`, its only branch,
  and merge `b98dabb219b144084d8e95d4c73610a21f1d2ca7` brought its 102 commits into the Anchor with
  `--allow-unrelated-histories`. `git log --follow` on `apps/tournament/lib/auth/session.ts` lists its
  three source commits. The repository was published on 2026-09-24 after a clean full-history scan
  (`ops/known-violations.md` KV-2), so the merge exposes nothing that was not public.
- **Workspace.** The workspace `tournament` under the one root lockfile, every exact pin at the
  version its npm lockfile named, with its typecheck and suite in `ci.yml`'s `test` job. The root
  `tsc` and Vitest exclude it, and so do the Hub's literal and alias gates.
- **Two deploy units (AD-7).** `apps/tournament/Dockerfile` over `turbo prune tournament --docker`
  gives `ghcr.io/luigiespinosa/tournament:<git-sha>`; the Go demo worker, a module Turborepo never
  runs (AD-2), gives `ghcr.io/luigiespinosa/tournament-worker:<git-sha>` from `apps/tournament/worker/`,
  its `go vet` and `go test` in `ci.yml`. `.github/workflows/image-tournament.yml` pushes each only
  after it answered its probe. `docker-compose.yml` declares `tournament` and `tournament-worker`
  under a profile no deploy activates.
- **Data (AD-10).** It stays where it was: Supabase (Auth, PostgREST, Realtime and Postgres) and
  Cloudflare R2 for the demos. Where it lives once placed is the Operator's (DW-280). Its SQL
  migrations are `supabase db push`, a discrete step; nothing migrates on boot (AD-23).
- **Users.** None has a password: login is Steam OpenID, keyed by steamid64. `ops/tournament-identity.mjs`
  exports and maps every Auth user, refusing a password hash, and verifies an existing user can
  authenticate after the move; the Operator runs both at placement.
- **Hostname and Registry.** None chosen. The Registry entry stays `Complete` with no `live`, and
  moves to `Live` with its hostname in the change that places it (FR-28).
- **Tokens (AD-14).** Adoption deferred whole to its Epic 8 restyle (DW-279).
- **Still the Operator's:** every placement step, listed under Pending Operator actions, and the
  archive, after which DW-285 writes `absorbed_into: cuatro-portfolio` and moves `source`. **Amended
  2026-09-29:** archived at 21:43:05Z and written in Registry 1.6.0 (DW-285); the placement steps remain.

**The placement, amended 2026-09-29 (evening) by Story 3-7's placement half.** The Operator's rulings of
that day settle what the list under Pending Operator actions left open, and the repository half is
committed on `dev`; the box half is `ops/tournament-placement.md`, which the orchestrator runs.
Observations below were made by the Operator and the orchestrator and relayed; times UTC.

- **Data, the AD-10 exception.** It stays in Supabase Cloud (DW-280, option one, Operator ruling), declared
  as the tournament's store with its offsite backup the Operator's, on Supabase's side; the demos stay in
  Cloudflare R2. Nothing moves and `anchor-db` gains nothing. The project was paused when first probed;
  the Operator restored it, and its auth endpoint answers 401 (alive) from the box and elsewhere.
  **Amended 2026-09-30 (Epic 3 retrospective action 4, finding M4):** what Supabase's side keeps was never
  confirmed, so the store now has a copy off Supabase's side, a nightly `pg_dump` from the box, `ops/tournament-backup.sh`
  at 03:45 UTC into `/home/deploy/backups/cs-tournament`, fourteen days kept, proved by
  `ops/tournament-restore-verify.sh` (`ops/tournament-placement.md` § Backup). **Running since
  2026-09-30T08:04Z:** the first dump (19 tables, 31 rows, 477,822 bytes, the ledger at 29) restored
  and verified, and the cron line is installed (`ops/tournament-placement.md` § First backup run). Its limit: one copy, on the box, so losing the box
  and Supabase together loses both. **Operator ruling 2026-09-30:** that copy meets AD-10's offsite
  requirement, being off Supabase's side; retrospective action 4 closed on it.
- **The pooler, a decision.** `TOURNAMENT_DATABASE_URL` is Supabase's session pooler
  (`postgres.<ref>@aws-0-us-east-1.pooler.supabase.com:5432`, `sslmode=require`), because the direct host
  `db.<ref>.supabase.co` answers on IPv6 only and `cuatro-portfolio_default` has no IPv6 (`EnableIPv6`
  false); proved from a container on the box, PostgreSQL 17.6 answering. `worker/config/config.go`
  already names the pooler for such a host.
- **Hostname.** `tournament.cuatro.dev`, declared in the Registry and never derived (AD-3). WAF rules 1 and
  3 list it from 22:03:32Z (`ops/bot-mitigation.md`), and its proxied `A` record exists from 22:03:33Z
  (`ops/routing-inventory.md`), both before anything serves it. The Go worker has no public hostname
  (Operator ruling); what that leaves unrouted is DW-287.
- **Build inputs and images.** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are
  repository variables the image workflow passes as build arguments (DW-281, closed); the four GHCR
  packages of the three merged applications (`finance`, `tracker`, `tournament`, `tournament-worker`) are public (DW-278, settled); fifteen `TOURNAMENT_` values sit in the box's
  `.env.production`, moved without printing.
- **Identity, and a premise corrected.** The merge said no user holds a password; the export refused, by
  design, on the project's only Auth user, the admin (created 2026-07-02, a Steam-style synthetic email),
  because it holds a password hash. The script is unchanged. The data does not move, so no hash is
  touched and no reset can be forced; step 4 of the list above (export and verify) has nothing to carry,
  and the proof that an existing user authenticates after the placement is the Operator's Steam sign-in
  on `tournament.cuatro.dev`, which the Operator dates in the runbook.
- **Placement steps, where they stand.** Steps 1, 2 and 3 of the list above are done as recorded here;
  step 4 falls away under the ruling; step 5 (the gate: `cs-tournament` is in `placements` from this
  change, one entry for both deploy units, the load reading after placement written by the runbook) and
  step 6 (Registry 1.7.0, `Live` at `https://tournament.cuatro.dev`) follow the runbook, the Registry
  merging to `main` only after the URL has served (FR-28): `dev` holds it back at 1.6.0 (`6d72963`) and
  the runbook's step 10 releases it by reverting that commit. Step 7 was done on 2026-09-25.

## Standing triggers

**Added 2026-10-18 by Story 9-0-rehome-trigger-entries.** Each line below names a deferred-work entry that was
closed into this record, and quotes its trigger as the ledger wrote it. The closed entry in
`_bmad-output/implementation-artifacts/deferred-work.md` keeps the evidence. When a story meets a trigger, it does
the work the line names or brings it to the Operator. All four belong to `cuatro-finance` (§ `cuatro-finance`,
merged on `dev` and not placed). Its placement is an AD-9 decision (`ops/capacity-gate.yml`), and that decision's
story takes all four together.

- **DW-267**, 2026-10-18. Trigger: "finance moving towards `Live`, or its first placement." The work: adopt the
  token contract whole. Import `contracts/tailwind.css`, replace the palette in `apps/finance/app/tokens.css` and
  the fonts with contract roles, and in the same change delete finance's `OTHER_APPLICATIONS` entry in
  `ops/literal-conformance.mjs`.
- **DW-268**, 2026-10-18. Trigger: "that story, or a Prisma upgrade." ("That story" is finance's placement story.)
  The work: the image's `migrate` stage installs the Prisma CLI and `dotenv` with `npm`, outside the lockfile. The
  lockfile-faithful alternative is `pnpm --filter finance deploy --prod` into that stage.
- **DW-269**, 2026-10-18. Trigger: "an AD-9 decision to place finance." The work: the ledger entry lists what
  placement needs in one change. That is a `placements` entry and its `deploy.yml` wiring, a hostname and a `Host`
  router, the `NEXT_PUBLIC_BETTER_AUTH_URL` build argument, the runtime secrets, the provision run and the first
  admin seed. The entry was written on 2026-09-29, before Epic 4, so it names the shared Caddy and `anchor-db`.
  Read it against `ops/routing-inventory.md` (Traefik) and `ops/postgres.md` (the estate Postgres). Story 9-20
  renamed the database and role to `cuatro_finance` on the estate Postgres on 2026-10-18 (DW-300).
- **DW-271**, 2026-10-18. Trigger: "either", meaning finance's placement story (for the seed path) or the story
  that lands a lint gate. The work: point `prisma.config.ts`'s seed at `prisma/seed/admin.ts`. Retire the unused
  `eslint.config.mjs` (or adopt it under the lint gate), and retire the local-development `docker-compose.yml` and
  `docker/Caddyfile` under `apps/finance`.

## Pending Operator actions

Archiving a repository is a GitHub console action outside this repository. Of the four
actions recorded on 2026-08-16, **three have been performed** and **one dissolved**, and the three
added on 2026-09-29 are performed too: **no archive is outstanding.** **No repository state was
changed by any session that wrote this file**, here or on 2026-08-16: every archive was an Operator
act, observed afterwards. **Amended 2026-10-18 by Story 9-1** (DW-286): this intro and the
`connect-four-react` row still read that archive as owed, though it was performed on 2026-09-29;
the row is struck below and the observed state re-gathered (§ Observed GitHub state, 2026-10-18).

| Repository | Action | Constraint |
|---|---|---|
| `connect-four-react` | Archive on GitHub | Must stay publicly readable. **Done 2026-09-29:** archived at 21:43:05Z, kept public (§ The end state); struck 2026-10-18 by Story 9-1 |
| `cuatro-finance` | Archive on GitHub | Must stay publicly readable, so its `source` resolves; DW-285 then writes `absorbed_into` and moves `source`. **Done 2026-09-29:** archived at 21:43:05Z, kept public, and DW-285 wrote both in Registry 1.6.0 |
| `cs-tournament` | Archive on GitHub | Stays public, so its `source` resolves (published 2026-09-24, KV-2); DW-285 then writes `absorbed_into` and moves `source`. **Done 2026-09-29:** archived at 21:43:05Z, kept public, and DW-285 wrote both in Registry 1.6.0 |
| `cuatro-tracker` | Archive on GitHub, a week after `ops/tracker-cutover.md` has run | Must stay publicly readable, so its `source` resolves; the box keeps its checkout, which runs the stores until Story 4.8; DW-285 then writes `absorbed_into` and moves `source`. **Done 2026-09-29:** archived at 21:53:16Z, kept public, and DW-285 wrote both in Registry 1.6.0 |

The `apple-music-workspace` row is gone rather than struck, because the action dissolved
rather than completing: there is no repository to archive, and the application was removed
from this record on 2026-09-02. Nothing is owed on it.

**Amended 2026-09-29 by Story 3-5.** The `cuatro-finance` row is added: its code is merged into
`apps/finance` on `dev` (§ `cuatro-finance`, merged on `dev` and not placed), and the archive is the
Operator's. It is a step toward the end state of 10, not the waypoint of 13, so the one outstanding
action the counts above name is still `connect-four-react`'s.

**Amended 2026-09-29 by Story 3-6.** The `cuatro-tracker` row is added on the same terms, and waits on
the cutover (§ `cuatro-tracker`, merged on `dev`, served by the old build until the cutover).

**Amended 2026-09-29 by Story 3-7.** The `cs-tournament` row is added on the same terms (§ `cs-tournament`,
merged on `dev` and not placed). Its placement is separate from the archive, and is the Operator's,
in this order, each step after the Epic 3 merge has deployed:

1. **Decide where its data lives** (DW-280): Supabase kept as a declared store with its own offsite
   backup (AD-10's exception, declared in `tech` already), or moved onto the box, which replaces
   Supabase Auth, PostgREST and Realtime and is a story of its own.
2. **Choose its hostname**, and the worker's if MatchZy and the admin upload are to reach it; create
   the DNS records and the routes on the box's shared Caddy.
3. **Rebuild the server image with the public Supabase URL and anon key** (DW-281), set the
   `TOURNAMENT_` values `docker-compose.yml` names in `.env.production`, and point `STEAM_REALM` and
   `STEAM_RETURN_URL` at the hostname.
4. **Move the data if it moves**, then run `node ops/tournament-identity.mjs export` against the
   source and `verify` against the target for an admin and a viewer; both must exit 0.
5. **Place it** under AD-9: the deploy refuses unless `ops/capacity-gate.yml` reads `status: open`;
   on success append `cs-tournament` to `placements` (the gate lists applications, not deploy units,
   so its two services are one entry), and record the load reading after placement against the
   threshold, since SM-C4 wins every conflict with any other metric.
6. **In the same change**, take the Registry entry from `Complete` to `Live` with its `live` value.
7. **Delete the Vercel project**, if not already deleted (§ The Vercel decommission).

`connect-four-react` stays **public**, not private. AD-6 keeps its Registry entry, and SM-4
requires every Registry link to resolve, so making an archived repository private would
break its `source` link. Archived and read only is the target state. Deleted, renamed or
private is not. The same constraint governed `Lumen` and `tcg-tracker`, and the observation
below confirms both were archived public rather than made private.

**The count of 11 above is the decided waypoint, not the observed GitHub state, and on
2026-09-02 the two differed.** The observed count of non-archived repositories under Ecosystem
governance was **12**, as of 2026-09-02. It reaches the decided 11 when `connect-four-react` is
archived. **Amended 2026-09-26:** 13 decided and 14 observed since the
Operator ruling of 2026-09-25 admitted `covidmap` and `future-vizion`; the one outstanding action
was unchanged then. **Amended 2026-10-18 by Story 9-1** (DW-286): the two no longer differ. Every
archive is performed (§ The end state), and the observed count is **10**, the decided end state,
re-gathered in § Observed GitHub state, 2026-10-18.

**That figure can be stated exactly for the first time**, which it could not be on
2026-08-16. The obstacle then was that `apple-music-workspace` could not be located, so the
governed set itself was not fully confirmed and no exact observation could be claimed. That
obstacle is gone: the application was ruled out of the Estate on 2026-09-02, so the governed
set is now fourteen repositories, all of them located, of which `Lumen` and `tcg-tracker` are
archived. 14 less 2 is the 12 above, and it is an observation rather than a decision. This
record still makes no claim about repositories outside the governed set.

**Maintaining this section.** When an Operator action is performed, strike its row from the
table above, then re-gather the observed-state table below and re-date it. A pending row
carrying a stale date is not evidence that the action is still outstanding, only evidence
that nobody has looked since that date.

### The Vercel decommission, in its safe order

**Superseded in part 2026-09-26 by listing** (Operator ruling 2026-09-25): `covidmap` and
`future-vizion` are Registry members that stay on Vercel, so steps 1 and 2 have nothing to retire and
are closed as superseded, not performed. Step 3 was performed. The text below is as written on
2026-09-25.

**Written 2026-09-25 on the Operator ruling of 2026-09-24**, which removed Vercel from the estate:
nothing deploys there any more. Three Vercel projects still serve, **observed 2026-09-25** by HTTPS
request, each answering 200 with `server: Vercel`: the two behind `covidmap.cuatro.dev` and
`future-vizion.cuatro.dev` (KV-3 in `ops/known-violations.md`), and the one behind
`inclusivcup.vercel.app`, which was `cs-tournament`'s `live` until Registry 1.4.0. Every step is the
Operator's, this machine holding no Cloudflare or Vercel console access, and each is confirmed by
the name or the URL no longer answering. **The order is the point**: no name is ever left pointing
at a deleted project, and production never links a URL that has stopped answering.

| # | Action | Owner | Exact steps, and the confirmation | Completed (UTC) |
|---|---|---|---|---|
| 1 | **Delete the `covidmap` and `future-vizion` CNAMEs and the `_vercel` TXT** in zone `cuatro.dev` | Operator | KV-3's Pending Operator action 6 in `ops/known-violations.md` names the three records exactly. Confirmed after the 600 s TTL, when `nslookup covidmap.cuatro.dev 1.1.1.1` and `nslookup future-vizion.cuatro.dev 1.1.1.1` each answer that the name does not exist and `nslookup -type=TXT _vercel.cuatro.dev 1.1.1.1` finds no record. That lookup retires KV-3, and this row takes the same date | **Superseded 2026-09-26 by listing.** Operator ruling 2026-09-25 put both applications in the Registry as `Live` (1.5.0), which retired KV-3 by membership, so there is no hostname to retire and this step will never be taken. Before that: **Not to be done.** Operator decision 2026-09-25: both stay live for sentimental value, so the DNS records and the two Vercel projects are kept and the retirement will not be made (KV-3 stays open as a standing exception) |
| 2 | **Delete the two Vercel projects behind those names**, only once step 1's lookups answer | Operator | Vercel dashboard: open the project that lists `covidmap.cuatro.dev` under Settings, Domains, note the `.vercel.app` domain listed beside it, then Settings, Advanced, Delete Project; the same for the project that lists `future-vizion.cuatro.dev`, whose `.vercel.app` domain answered at `https://future-vizion.vercel.app` on 2026-09-25 with the same ETag as the `cuatro.dev` name. **`covidmap.vercel.app` is another owner's project**, observed that day, and says nothing about this one. Confirmed when each noted `.vercel.app` URL answers 404 with `X-Vercel-Error: DEPLOYMENT_NOT_FOUND` to `curl -sI <url>`, and when `curl -s -o /dev/null -w "%{http_code}" --resolve covidmap.cuatro.dev:443:64.29.17.65 https://covidmap.cuatro.dev/`, and the same for `future-vizion.cuatro.dev`, no longer prints 200. The `--resolve` form reaches Vercel's edge after the DNS records are gone; it printed 200 for `covidmap` on 2026-09-25 | **Superseded 2026-09-26 by listing**, for the same ruling: both projects serve Registry `live` URLs, so deleting either would break a published link and turn the scheduled Registry verification red. Before that: **Not to be done**, for the same decision: step 1 is not taken, so the projects stay |
| 3 | **Delete the Vercel project behind `inclusivcup.vercel.app`**, only after the Epic 2 merge to `main` has deployed | Operator | Until that deploy, production serves Registry 1.1.0, which links the URL (**observed 2026-09-25** at `https://cuatro.dev/contracts/registry.json`), and the scheduled `registry-verification` run on `main` checks it daily, so deleting it first breaks a live link and turns that run red. First confirm the deploy: `curl -s https://cuatro.dev/contracts/registry.json` reads `"contract_version": "1.4.0"` or later and contains no `inclusivcup`. Then Vercel dashboard, the project that lists `inclusivcup.vercel.app` under Settings, Domains, then Settings, Advanced, Delete Project. Confirmed when `curl -sI https://inclusivcup.vercel.app` answers 404 with `X-Vercel-Error: DEPLOYMENT_NOT_FOUND`; it answered 200 on 2026-09-25 | **2026-09-25.** Deleted by the Operator after the Epic 2 merge deploy (run 36156753065, `bd21c5d`); production's `https://cuatro.dev/contracts/registry.json` read `"contract_version": "1.4.0"` with no `inclusivcup` beforehand. At 16:41:13Z `https://inclusivcup.vercel.app` answered 404 with `X-Vercel-Error: DEPLOYMENT_NOT_FOUND` |

**No monitor changes with any of it.** **Observed 2026-09-25** by UptimeRobot `list-monitors`: eight
monitors, every one on a `cuatro.dev` host and none on a Vercel URL, as the ruling's own check of
2026-09-24 found.

**Maintaining this table.** When a step is performed, replace its `_not done_` cell with the ISO
8601 UTC date of the check that confirmed it, and leave the row in place, unlike the archive table
above: which name went before which project is what a later reader needs if a name is ever found
pointing at nothing.

### Observed GitHub state, 2026-10-18

Re-gathered by Story 9-1 (DW-286) at **2026-10-18T20:20:21Z**, read only, with the same single
`gh repo list LuigiEspinosa --limit 100 --json name,visibility,isArchived` call as the reading
below, which listed 32 repositories. It replaces the 2026-09-02 reading as the current one; that
reading stays below as written. **Scope: archive state and visibility for all sixteen governed
repositories**, and nothing about what any of them contains.

| Repository | Visibility | Archived |
|---|---|---|
| `cuatro-portfolio` | public | no |
| `cs-tracker` | private | no |
| `digital-library` | public | no |
| `StreamVault` | private | no |
| `MaiCoin` | public | no |
| `poketracker-go` | public | no |
| `Mutuo` | private | no |
| `list-wheel` | public | no |
| `covidmap` | public | no |
| `future-vizion` | public | no |
| `Lumen` | public | **yes** |
| `tcg-tracker` | public | **yes** |
| `connect-four-react` | public | **yes** |
| `cuatro-finance` | public | **yes** |
| `cs-tournament` | public | **yes** |
| `cuatro-tracker` | public | **yes** |

Ten governed repositories are not archived, the end state of 10 that § The end state records as
reached on 2026-09-29. Every archived repository is public, so each archived `source` still
resolves, and the three private ones are KV-2's three tolerated rows.

### Observed GitHub state, 2026-09-02

Re-gathered by story `2-4-confirm-the-assumed-statuses-hostnames-and-tech-values`, replacing
the 2026-08-16 reading. Read only, gathered with one
`gh repo list LuigiEspinosa --limit 100 --json name,visibility,isArchived` call, which
enumerates the account rather than probing names one at a time. That is why the absence of
`apple-music-workspace` below is a stronger claim than it was on 2026-08-16.

**Scope of this check: archive state and visibility for all fourteen governed repositories.**
Nothing here is evidence about what any repository contains. **The table below shows only the
four that had outstanding archive actions**, because those are the rows that changed; the
visibility finding for all fourteen is the paragraph after it, and no repository outside the
governed set is claimed either way.

| Repository | Found | Visibility | Archived | Change since 2026-08-16 |
|---|---|---|---|---|
| `Lumen` | yes | public | **yes** | **Archived.** Action performed between 2026-08-16 and 2026-09-02 |
| `tcg-tracker` | yes | public | **yes** | **Archived.** Action performed between 2026-08-16 and 2026-09-02 |
| `connect-four-react` | yes | public | no | none. Still outstanding |
| `apple-music-workspace` | **no** | n/a | n/a | none. Still not found |

**The exact archive dates are not recoverable and are not claimed.** The GitHub API returns
`archived_at: null` for both, and both carry `updated_at: 2026-08-16T07:42Z`, which is the same
day the earlier reading found them **un**archived. That timestamp is therefore not safe evidence
of when the archive landed, so the bound above is the honest one: after the 2026-08-16 reading
and by the 2026-09-02 one. The `connect-four-react` archive was to have its date recorded at the
time, because it cannot be recovered afterwards. **Amended 2026-10-18 by Story 9-1** (DW-286): it
was, 2026-09-29T21:43:05Z (§ The end state).

**`apple-music-workspace` has no repository under owner `LuigiEspinosa`, re-confirmed
2026-09-02.** A full account listing of 31 repositories contains no repository under that
name or any similar one. Two readings, sixteen days apart, by different methods, agree.

**This was a Registry problem and not only an archive problem, and it is now settled.** AD-5
requires `source` on every entry with no exception and FR-10 requires it to resolve, so an
application with no repository could never have been given a conforming entry, and Story 2.5
would have hit that on its first pass. Put to the Operator on **2026-09-02** with three
options, publish a repository, keep the row with a knowingly broken `source`, or drop the
application, **the ruling was to drop it.** The application count moved from 15 to 14 and the
row is gone from the disposition table. The reasoning is under Counts above.

**The repository count is untouched by that ruling**, which is the part likely to be
misread. `apple-music-workspace` was never among the eleven repositories at the waypoint, so
removing the application changes no repository figure and does not touch the sentence naming
those eleven. It changes the starting count in the waypoint sequence only, from 15 to 14,
and every station after the first is unchanged.

**Visibility, re-checked 2026-09-02 and no longer carried over from Story 1.1.** Four
repositories are private: `cs-tracker`, `cs-tournament`, `Mutuo` and `StreamVault`. That is
the same four named on 2026-08-16, now verified by the account listing rather than inherited.
Every Registry `source` link must resolve for an anonymous Visitor, so all four are a live
breach of FR-10 and SM-4. It is recorded as **KV-2** in `ops/known-violations.md`, with
`StreamVault` named there as deliberately private and excluded from repair. Read that entry
rather than re-deriving the problem here.

**Noted 2026-09-26: two repositories joined the governed set** (Operator ruling 2026-09-25).
`LuigiEspinosa/covidmap` (default branch `master`) and `LuigiEspinosa/future-vizion` (default branch
`main`) are both public and neither is archived, **observed 2026-09-26** by
`gh api repos/LuigiEspinosa/<name>`. The paragraphs above describe the fourteen of 2026-09-02 and are
left as written.

## Planned, and not yet an application

**Nothing in this section is an Estate application, is counted anywhere in this file, or is
eligible for a Registry entry.** It exists so that a decided intention is written down rather
than remembered. An entry here graduates into the disposition table above on the day a
repository exists for it, and not before. Until then it changes no count: the governed set
stays fourteen repositories, the waypoint stays eleven, and the Registry stays at fourteen
entries. **Amended 2026-09-26:** sixteen repositories, a waypoint of thirteen and sixteen entries
since the Operator ruling of 2026-09-25, and this section still changes none of them.

**Why the bar is a repository and not an idea.** AD-5 accepts exactly `Live`, `Complete`,
`In progress` and `Archived`, and a thing not yet started is none of them. `source` is
required on every Registry entry with no exceptions and must resolve to a repository rather
than a profile page. `apple-music-workspace` is the precedent: it held a disposition row here
until 2026-09-02 and was removed precisely because no repository of that name exists and no
conforming Registry entry could be authored for it. Recording a planned application in the
disposition table would repeat that error deliberately.

| Planned application | Concept | Platform | Recorded | Ruled by |
|---|---|---|---|---|
| Habit RPG, name undecided | A role-playing game layer over habit tracking, covering both habits to build and habits to quit. `habitica.com` is the stated reference for the RPG framing; the quitting half is the part that reference does not cover and is the reason for building rather than adopting | iOS | **2026-09-06** | **Decision.** The Operator, asked where a not-yet-started application belongs, chose this record over a Registry entry and over a product brief |

**What is not decided.** No name, no repository, no stack, no scope, no position in the epic
sequence, and no relationship to the Tracker Family, which already holds `cuatro-tracker`,
`cs-tracker`, `tcg-tracker` and `poketracker-go` and is the obvious place to ask whether this
belongs. None of that is inferred here, because this record states disposition and does not
invent it.

**The next step, when it is taken.** A product brief defining the quit-habit mechanic, since
that is the half no reference product supplies. Then a repository, then a row in the
disposition table, then a Registry entry authored in `contracts/registry.json` (against
`ops/registry-inputs.md` until that record was frozen on 2026-09-24). It is an
iOS application, so it is the first in the Estate that is not served from the box and not
reachable by a hostname, which the Registry's `live` and `demo` fields are both shaped around.
That is a real modelling question and it is open, not answered.
