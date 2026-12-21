# The estate's one Postgres

How the estate's one PostgreSQL instance goes onto the box, what it holds (one database and one role
per consumer, each with its connection limit), the discipline every migration against it follows, and
how each later story moves its consumer onto it and back. It is the artifact Story 4-4 delivers under
AD-10 and AD-23, on the major Story 4-1 decided (`ops/settled-inputs-refresh.md` § Decision: PostgreSQL
18), in the shape `ops/traefik-cutover.md` set.

This file is a record, not Registry data. Every value is marked as a decision or an observation, and
the two are never presented as the same kind of fact (NFR-9). Times are UTC.

**Nothing here has run on the box. Written 2026-09-30, committed on `dev`.** The authoring session read
the box but wrote nothing to it. The Operator runs § The placement as `deploy` and dates each Pending
Operator action at the end. **No consumer moves in Story 4-4**: every application keeps its current
database until its own story (4.7, 4.8, 4.10) runs § Moving a consumer.

**Amended 2026-09-30: § The placement ran on the box** that evening, recorded under § Placement run,
2026-09-30. No consumer has moved.

**Amended 2026-10-01 (Story 4-11, box half): the three old stores are retired.** Every consumer moved
(Umami 2026-09-30, the tracker 2026-09-30, `cs-tracker` 2026-10-01), and `ops/caddy-retirement.md`
§ Retirement run removed the three instances the table below lists, each after a precondition check against
the estate copy (every table `ok`), a final dump in `/home/deploy/retired-4-11/stores/` and a restic snapshot
tagged `retired-4-11`, restored and compared by sha256: `cuatro-portfolio-anchor-db-1` and its volume
`cuatro-portfolio_postgres_data` at 05:58Z (dump `umami-anchor-db-20261001T055804Z.dump`, snapshot
`fd14edeb`), `cuatro-tracker-postgres-1` and `cuatro-tracker_pg_data` at 06:10Z
(`tracker-cuatro-tracker-postgres-20261001T061043Z.dump`, `0b5d5e60`), and `cs-tracker-db-1` and
`cs-tracker_pgdata` at 06:11Z (`cs-tracker-db-20261001T061118Z.dump`, `a4032342`). `postgres-estate-postgres-1`
is the box's one Postgres since. `anchor-db` stayed declared in `docker-compose.yml` for finance until
Story 9-20 (2026-10-18) pointed finance at `cuatro_finance` here and removed the declaration and its volume
(DW-300). The rollbacks this file's move sections describe onto the
old stores no longer apply.

## What runs today

**Superseded 2026-10-01:** the three containers below were retired (above); the reading is kept as taken.

**Observed 2026-09-30T10:59:09Z over SSH as `deploy`, read-only** (`docker ps`, `docker inspect` with a
format naming no environment, `free -m`, `nproc`, `uptime`).

| Container | Image | Database and role | Command | Holds |
|---|---|---|---|---|
| `cuatro-portfolio-anchor-db-1` | `postgres:16-alpine` | `umami`, `umami` | `["postgres"]` | Umami (`analytics.cuatro.dev`) |
| `cuatro-tracker-postgres-1` | `postgres:16-alpine` | `tracker`, `tracker` (`ops/tracker-cutover.md`) | `["postgres"]` | the tracker (`tracker.cuatro.dev`) |
| `cs-tracker-db-1` | `postgres:16` | `POSTGRES_DB` and `POSTGRES_USER` of `/home/deploy/cs-tracker/.env`, not read | `["postgres"]` | `cs-tracker` |

None passes a `-c`, so each runs Postgres 16's default `max_connections` of 100 (a documented default,
not a reading). No role in the estate carries a connection limit except `finance`, which exists only in
`apps/finance/prisma/provision.sql` and no box. The box: 2 cores, 7940 MB of memory with 5494 MB
available, load average 0.75, 0.38, 0.24 at the same instant.

The tournament's store is Supabase Cloud, off the box (§ The tournament stays on Supabase).

## The stack

`ops/postgres/compose.yml`, started by hand from the checkout, never by a deploy:

| Fact | Value | Kind |
|---|---|---|
| Project, service, container | `postgres`, `estate-postgres`, `postgres-estate-postgres-1` | Decision |
| Image | `postgres:18.6-trixie` | Decision: 18.6 is the newest 18 on 2026-09-30 (Docker Hub, pushed 2026-09-24); `-trixie` pins glibc, whose collation changes silently invalidate text indexes under a live volume. **Amended 2026-12-21:** the decision is now `postgres:18.7-trixie`, pinned on `main` since `a11a77b` (§ Minor releases). **Observed** 2026-12-21: the instance runs 18.6 again since 02:06:24Z, after its restart onto 18.7 rolled back (§ Minor release run, 2026-12-21) |
| Connections | `max_connections=100`, set on the command line; `superuser_reserved_connections` left at 3 | Decision |
| Data | named volume `postgres_pgdata` at `/var/lib/postgresql` (the 18 image keeps its cluster under `18/docker` there) | Decision |
| Init | `ops/postgres/init/10-consumers.sh`, run once by the image on an empty volume | Decision |
| Network | `estate-postgres`, joined by consumers only, each declaring it `external`. No ingress network, no published port | Decision |
| Secrets | `ops/postgres/.env`, gitignored: `POSTGRES_PASSWORD` and one `<ROLE>_DB_PASSWORD` per consumer | Decision |

**Why a stack of its own and not a service of `docker-compose.yml`.** The database outlives every
application's deploy and serves consumers from three compose projects, while the Anchor's file is
interpolated and pulled by every Hub deploy. The service is `estate-postgres`, never `postgres` or `db`,
because a consumer on this network and its own project's network would otherwise resolve a name another
database already answers to (the 28P01 of 2026-08-17, `docker-compose.yml`'s header).

**No PgBouncer.** Every consumer is a long-lived container with its own pool; a pooler solves serverless
burst, which the estate does not have (AD-10).

## The budget

**Decision, 2026-09-30, the Operator may overrule.** One database and one role per consumer, the same
name for both, each role the owner of its database and the only role but the superuser that may connect
to it. The limit is set on the role and on the database. `max_connections=100`, less the 3 superuser
slots, leaves 97; the sum below is 88 (80 until DP4, 2026-10-06), so the superuser's dumps (Story 4.5) and an Operator's `psql`
always have room.

| Role and database | Limit | Consumer | Its pool today | Where it sets the limit | Changed by |
|---|---|---|---|---|---|
| `umami` | 25 | Umami, its server and its start-time migration | node-postgres's default `max` of 10 per container: Umami 3.4.0 builds its pool as `new PrismaPg({connectionString})` on Prisma 7.10.0 (observed 2026-09-30 in `ghcr.io/umami-software/umami:postgresql-latest`, digest `sha256:85909afc...`; the box runs the 2026-08-12 digest `sha256:87312d33...`, whose version was not read; **amended 2026-09-30:** it is GHCR's `3.3.0`, § Moving Umami). **Amended 2026-12-21:** the box runs 3.5.1 since 2026-12-21T00:35:42Z (§ Umami rollout run, 2026-12-20), whose source, read at v3.5.1 on 2026-12-18, builds the pool the same way | nowhere in 3.4.0: no pool option reaches it from the environment, so the role's limit is the cap. Two containers across a rollout at 10, plus the migration. Story 4.7 pins the version and re-reads this. **Amended 2026-12-21:** nor in 3.5.1, read at v3.5.1 on 2026-12-18 | Story 4.7 |
| `cuatro_tracker` | 23 | the tracker: `tracker`, `tracker-worker`, `tracker-migrate`, `tracker-migrate-demo` | Prisma 6 default, 5 per process, no limit (`apps/tracker/lib/db.ts`) | `connection_limit=4` on `DATABASE_URL`: two servers and two workers across a rollout at 4 each, plus one migrate (`tracker-migrate` and `tracker-migrate-demo` run one after the other, never together) | Story 4.8; 20 to 23 by DP4 (DW-331, 2026-10-06): the demo client's one connection per server, and one for a running reset |
| `cs_tracker` | 30 | `cs-tracker`, its `app` and `migrate` | Ecto `pool_size` from `POOL_SIZE`, default 10 (`config/runtime.exs:208` in `cs-tracker`) | `POOL_SIZE=10` in its env file, stated: two containers across a rollout at 10, plus the migrator's pool | Story 4.10; 25 to 30 by DP4 (DW-331, 2026-10-06): `DemoRepo`'s two per container, and one for a running reset |
| `cuatro_finance` | 10 | finance, placed nowhere | `max: 5` per container (`apps/finance/lib/db.ts`) | already set; its `DATABASE_URL` names `cuatro_finance` at `estate-postgres` and `provision.sql` the same role and limit for CI's throwaway (Story 9-20, DW-300) | its placement (DW-269) |
| **Sum** | **88** | | | of 97 usable | |

`ops/__tests__/postgres-init.test.ts` holds this table equal to the script's and the sum under the budget.
Adding a consumer is one line in the script's `CONSUMERS` table, one row here, and one variable in the
env file, and the suite fails if the three disagree. A new consumer on a running instance takes the same
three statements the script runs, by hand as the superuser, since the script runs only on an empty volume.

Names follow AD-3: the Registry id with hyphens as underscores. **`umami` is the one exception, a
decision the Operator may overrule:** Umami has no Registry id, and naming its database for the Anchor
(`cuatro_portfolio`) would claim the Hub owns data it never reads. The tracker's `tracker` and
finance's `finance` become `cuatro_tracker` and `cuatro_finance`; the restore in § Moving a consumer
renames by restoring into the new database as its owner.

## The tournament stays on Supabase

**Decision, 2026-09-30, the Operator may overrule.** `cs-tournament` does not move in this story or in
this epic. Its store is Supabase (Auth, PostgREST, Realtime and Postgres), kept as AD-10's declared
exception by the Operator's ruling on DW-280 and backed up off Supabase's side by
`ops/tournament-backup.sh` (Operator ruling 2026-09-30, `ops/estate.md` § cs-tournament). Moving the
Postgres alone would leave Auth, PostgREST and Realtime pointing at Supabase; moving all four is a
rebuild of the application's identity and API layers, a story of its own that no Epic 4 story names. Its
worker's direct connection goes through Supabase's session pooler and holds nothing of this budget.

## Migration discipline (AD-23)

Every story that moves a consumer here, and every schema change after, follows AD-23:

1. **A discrete step, before the rollout.** Migrations run from the application's image as a one-shot
   (`<service>-migrate` under the `migrate` profile in `docker-compose.yml`, `bin/migrate` for
   `cs-tracker`), against the consumer's own database with the consumer's own role, and the rollout
   starts only after it exits 0.
2. **Backward-compatible with the version still serving.** `docker-rollout` runs the old and the new
   container side by side, so a migration only expands (add a nullable column, a table, an index); the
   matching contraction ships in a later release, never in the same one. The finance suite already
   refuses a migration that does both (`apps/finance/prisma/__tests__/migrations.test.ts`).
3. **Never on boot.** No server runs migrations when it starts. An application whose framework defaults
   to it turns that off explicitly. Umami's image does today: its command, `scripts/start-docker.sh`, runs
   `scripts/check-db.js`, which runs `prisma migrate deploy` unless `SKIP_DB_MIGRATION` is set (read in
   the 3.4.0 image, 2026-09-30); Story 4.7 sets it on the server and runs the migration as its own
   one-shot (DW-302). **Amended 2026-12-21:** the same holds in 3.5.1, which the box runs since
   2026-12-21T00:35:42Z: `scripts/check-db.js` is unchanged at v3.5.1 (read 2026-12-18), and the server's log
   counted no migration line at boot (§ Umami rollout run, 2026-12-20). `cs-tracker`'s compose today runs `migrate` on every `up`, as a
   separate one-shot, not in the server: Story 4.10 keeps it a separate step before the roll.
4. **The consumer's role owns its schema.** A restore runs as the consumer's role (`--no-owner`), so
   every object belongs to it and its later migrations need no superuser. An extension the dump carries
   is created by the owner when it is trusted (`pg_trgm`, which `cs-tracker`'s first migration needs, is);
   an untrusted one fails the restore loudly, and the Operator creates it as the superuser first.

## Rehearsed off the box

Run 2026-09-30 on the authoring host (Windows 11, Docker 29.8) with throwaway passwords in a throwaway
`ops/postgres/.env`, removed afterwards with every container, volume and network (`docker ps -a`,
`docker volume ls` and `docker network ls` then listed nothing named for the rehearsal). Three anonymous
volumes holding Postgres 16 clusters, left by `docker rm -f` without `-v` on containers of the `postgres`
image (which declares a `VOLUME`), survived that check because their names are bare hex; a verification
found them and they were removed the same day.

**First start**, `docker compose -p cuatro-4-4-proof -f ops/postgres/compose.yml up -d`, healthy at
2026-09-30T11:18:36Z. The image's log, the lines naming the script or `REVOKE` (psql's `CREATE ROLE` and
`CREATE DATABASE` acknowledgements left out):

```
/usr/local/bin/docker-entrypoint.sh: running /docker-entrypoint-initdb.d/10-consumers.sh
REVOKE
REVOKE
10-consumers.sh: database and role umami, connection limit 25
REVOKE
10-consumers.sh: database and role cuatro_tracker, connection limit 20
REVOKE
10-consumers.sh: database and role cs_tracker, connection limit 25
REVOKE
10-consumers.sh: database and role cuatro_finance, connection limit 10
```

`psql -U postgres` in the container:

```
 PostgreSQL 18.6 (Debian 18.6-1.pgdg13+2) on x86_64-pc-linux-gnu, compiled by gcc (Debian 14.2.0-19) 14.2.0, 64-bit

    rolname     | rolconnlimit | rolsuper
----------------+--------------+----------
 cs_tracker     |           25 | f
 cuatro_finance |           10 | f
 cuatro_tracker |           20 | f
 postgres       |           -1 | t
 umami          |           25 | f

    datname     |     owner      | datconnlimit |               datacl
----------------+----------------+--------------+-------------------------------------
 cs_tracker     | cs_tracker     |           25 | {cs_tracker=CTc/cs_tracker}
 cuatro_finance | cuatro_finance |           10 | {cuatro_finance=CTc/cuatro_finance}
 cuatro_tracker | cuatro_tracker |           20 | {cuatro_tracker=CTc/cuatro_tracker}
 postgres       | postgres       |           -1 | {=T/postgres,postgres=CTc/postgres}
 template0      | postgres       |           -1 | {=c/postgres,postgres=CTc/postgres}
 template1      | postgres       |           -1 | {postgres=CTc/postgres}
 umami          | umami          |           25 | {umami=CTc/umami}

 max_connections
-----------------
 100
```

**Each role against every database**, over TCP from a second `postgres:18.6-trixie` container on
`estate-postgres`, as a consumer connects, at 2026-09-30T11:18:37Z (the client's `connection to server
at "estate-postgres" (172.30.0.2), port 5432 failed:` prefix trimmed from each refusal, and the `DETAIL:  User does not have CONNECT
privilege.` line psql prints after each `permission denied` left out):

```
umami -> umami: umami in umami
umami -> cuatro_tracker: FATAL:  permission denied for database "cuatro_tracker"
umami -> cs_tracker: FATAL:  permission denied for database "cs_tracker"
umami -> cuatro_finance: FATAL:  permission denied for database "cuatro_finance"
umami -> postgres: FATAL:  permission denied for database "postgres"
umami -> template1: FATAL:  permission denied for database "template1"
cuatro_tracker -> umami: FATAL:  permission denied for database "umami"
cuatro_tracker -> cuatro_tracker: cuatro_tracker in cuatro_tracker
cuatro_tracker -> cs_tracker: FATAL:  permission denied for database "cs_tracker"
cuatro_tracker -> cuatro_finance: FATAL:  permission denied for database "cuatro_finance"
cuatro_tracker -> postgres: FATAL:  permission denied for database "postgres"
cuatro_tracker -> template1: FATAL:  permission denied for database "template1"
cs_tracker -> umami: FATAL:  permission denied for database "umami"
cs_tracker -> cuatro_tracker: FATAL:  permission denied for database "cuatro_tracker"
cs_tracker -> cs_tracker: cs_tracker in cs_tracker
cs_tracker -> cuatro_finance: FATAL:  permission denied for database "cuatro_finance"
cs_tracker -> postgres: FATAL:  permission denied for database "postgres"
cs_tracker -> template1: FATAL:  permission denied for database "template1"
cuatro_finance -> umami: FATAL:  permission denied for database "umami"
cuatro_finance -> cuatro_tracker: FATAL:  permission denied for database "cuatro_tracker"
cuatro_finance -> cs_tracker: FATAL:  permission denied for database "cs_tracker"
cuatro_finance -> cuatro_finance: cuatro_finance in cuatro_finance
cuatro_finance -> postgres: FATAL:  permission denied for database "postgres"
cuatro_finance -> template1: FATAL:  permission denied for database "template1"
umami, twenty-sixth connection: FATAL:  too many connections for role "umami"
```

The last line held twenty-five `umami` sessions open with `pg_sleep(8)` and opened a twenty-sixth: the
role's limit refused it by name.

**A missing variable**, 2026-09-30T11:19:34Z: the image with the init directory, `restart:
unless-stopped` and `CS_TRACKER_DB_PASSWORD` unset. The script refused before any statement, the image
restarted into the initialized cluster and skipped the directory, and the cluster held no consumer:

```
/usr/local/bin/docker-entrypoint.sh: running /docker-entrypoint-initdb.d/10-consumers.sh
10-consumers.sh: CS_TRACKER_DB_PASSWORD is unset or empty; no database for cs_tracker
PostgreSQL Database directory appears to contain a database; Skipping initialization
$ docker exec cuatro-4-4-missing psql -U postgres -Atc "select datname from pg_database order by 1"
postgres
template0
template1
```

An earlier draft that checked each variable only as it reached it left `umami` and `cuatro_tracker`
created and the restarted server healthy with half the consumers, which is why every variable is checked
first and why § The placement's step 4 counts the databases.

**A 16 dump restored into 18 as the consumer's role**, 2026-09-30T11:19:10Z, by § Moving a consumer's
own commands: a throwaway `postgres:16-alpine` (`PostgreSQL 16.14 on x86_64-pc-linux-musl`) with
database and role `tracker`, as the box's, holding `pg_trgm`, a table `media` of 1000 rows with a
trigram index, and a table `user` of 2. Dumped with the source's own `pg_dump`, restored with the new
instance's `pg_restore` as `cuatro_tracker`, counted on both sides; then one row was written to the
source and the count run again:

```
$ docker exec "$SRC" pg_dump -U "$SRC_ROLE" -Fc "$SRC_DB" > "$ROLE.dump"      (7864 bytes)
$ docker exec -i NEW pg_restore -U "$ROLE" -d "$ROLE" --no-owner --no-acl --exit-on-error < "$ROLE.dump"
exit=0
$ docker exec "$SRC" psql -U "$SRC_ROLE" -d "$SRC_DB" -Atc "$Q"
media 1000
user 2
$ diff <(... "$SRC" ...) <(... NEW ...) && echo counts-match
counts-match
$ (insert into "user" values (3) on the source, then the same diff)
2c2
< user 3
---
> user 2
$ (every relation in public, with its owner; every extension)
media:cuatro_tracker media_id_seq:cuatro_tracker media_pkey:cuatro_tracker media_title_trgm:cuatro_tracker user:cuatro_tracker user_pkey:cuatro_tracker
pg_trgm 1.6, plpgsql 1.0
```

So the count names a table written after the dump, which is what step 1's freeze is for.

The restore rebuilds every index on the new side, so the move from Alpine's musl to Debian's glibc
carries no collation hazard: the risk the `-trixie` pin guards against is a base image moving later.

## The placement

Run as `deploy` from `/home/deploy/cuatro-portfolio`, once `main` carries `ops/postgres/` (Pending
Operator action 1). Set `P='docker compose -f ops/postgres/compose.yml'` first; `$P` below is that.

1. **Read the load**, `uptime`, and record it with the date: the instance is a fourth Postgres beside the
   three until Story 4.11, and the load average wins every conflict (SM-C4). Placing it is not an
   application placement under AD-9 (no id, no `deploy.yml` entry), so the Capacity Gate is not edited.
2. **Write the env file**, values generated on the box and never printed. Hex, so a password needs no
   escaping inside a `DATABASE_URL`. An existing file is left alone, since the cluster may already hold
   its passwords:
   ```
   if [ -e ops/postgres/.env ]; then echo "ops/postgres/.env exists; not overwritten"; else
     install -m 600 /dev/null ops/postgres/.env
     for v in POSTGRES_PASSWORD UMAMI_DB_PASSWORD CUATRO_TRACKER_DB_PASSWORD CS_TRACKER_DB_PASSWORD CUATRO_FINANCE_DB_PASSWORD; do
       printf '%s=%s\n' "$v" "$(openssl rand -hex 24)" >> ops/postgres/.env
     done
   fi
   git check-ignore -q ops/postgres/.env && echo ignored
   ```
   It must print `ignored`. A deploy's `git reset --hard` leaves an ignored file alone.
3. **First start**: `$P up -d`, then `$P ps` until the service reads `healthy` (up to about three and a
   half minutes on a fresh volume).
4. **Check the consumers**:
   ```
   docker exec postgres-estate-postgres-1 psql -U postgres -Atc "select datname||' '||pg_get_userbyid(datdba)||' '||datconnlimit from pg_database where datname not in ('postgres','template0','template1') order by 1"
   ```
   Expected, exactly: `cs_tracker cs_tracker 25`, `cuatro_finance cuatro_finance 10`,
   `cuatro_tracker cuatro_tracker 20`, `umami umami 25`. **Fewer lines** means the init refused (its
   reason is in `$P logs`): with no consumer moved yet the volume holds nothing, so `$P down -v`, fix
   `.env`, and repeat from step 3. `down -v` is never run after § Moving a consumer has run once.
5. **Read the load again** and record it beside step 1's.

Nothing else changes: every application keeps its current database, and the old containers keep
serving.

## Placement run, 2026-09-30

**Observed 2026-09-30 on the box (`177.7.52.248`) as `deploy`, run by the orchestrator with the Operator
present.** Preconditions: PR #88 merged `dev` into `main` as `f9ea578` at 21:27Z, Deploy run
36779534561 succeeded, and the box checkout read `f9ea578`.

- **Step 1**, 22:15:44Z: load average `0.21, 0.20, 0.18`.
- **Step 2.** `ops/postgres/.env` did not exist, so it was written at mode 600 with the five names
  `POSTGRES_PASSWORD`, `UMAMI_DB_PASSWORD`, `CUATRO_TRACKER_DB_PASSWORD`, `CS_TRACKER_DB_PASSWORD` and
  `CUATRO_FINANCE_DB_PASSWORD`, each value generated on the box by `openssl rand -hex 24` and never
  printed. `git check-ignore` printed `ignored`.
- **Step 3.** `$P up -d`; `postgres-estate-postgres-1` read `healthy` after 8 seconds.
- **Step 4.** The query printed exactly `cs_tracker cs_tracker 25`, `cuatro_finance cuatro_finance 10`,
  `cuatro_tracker cuatro_tracker 20`, `umami umami 25`. The init's log carried
  `10-consumers.sh: database and role cuatro_tracker, connection limit 20` and the same line for
  `cs_tracker` (25) and `cuatro_finance` (10); `umami`'s line had scrolled out of the tail that was read,
  and the query above shows its database and limit. Then `database system is ready to accept connections`
  at 22:16:04Z.
- **Step 5**, 22:16:07Z: load average `0.96, 0.38, 0.24`. The one-minute figure is the init's own work;
  the fifteen-minute figure stayed under the 0.60 threshold (`ops/capacity-threshold.md`). `docker stats`
  for `postgres-estate-postgres-1`: 0.04 % CPU, 30.52 MiB.

No consumer moved: § Moving a consumer has not run for any of them.

## Minor releases

**Written 2026-12-18 (re-entry step 3b, U2) for 18.7 and every later 18.x. Not rehearsed:** the blocks below
ran only on the workstation, against stand-ins for `docker`, `curl`, `uptime`, `sleep`, the clock's minute, the
load average and the backup script on a scratch copy of the box's files: through to the end, through the
rollback, and with a failure planted at checks of steps 1 to 6, each of which stopped the file at that check,
step 1's before any pull, restart or reindex. What Docker, Postgres and the box print is untested. A minor
release keeps the on-disk format, so it needs no dump and restore: the instance restarts on the new image over
the same volume, and the release's notes say what follows. A release reaches the box as one commit that moves
the image line in `ops/postgres/compose.yml`, `IMAGE` in `ops/postgres-restore-verify.sh` and the two pins
`ops/__tests__/postgres-backup.test.ts` holds on them, then this section, run by hand once `main` carries that
commit, since no deploy starts this stack. From that commit's merge until step 3, nothing runs `$P up`, which
would restart the instance onto the new release outside these checks. A major release changes the on-disk
format and is not this section, and neither is a change of the image's Debian base (`-trixie`), which moves the
C library under the volume. **Amended 2026-12-21:** steps 1 to 3, the rollback with its rebuild without
`--concurrently`, and step 5 have now run on the box (§ Minor release run, 2026-12-21), which proved step 2's
expected output and step 3's collation check wrong, both corrected; the step 5 precondition and page-view line
are corrected from § Umami rollout run, 2026-12-20; steps 4 and 6 have not run there. **Amended 2026-12-21 (re-entry
step 3c):** step 3's collation line and step 5's page-view block were rehearsed off the box, as the dated lines
beside them record.

**The first release reading, 18.7's**, taken from its release notes on 2026-12-18, of the kind step 7 records
for each later release: no dump or restore from an earlier 18; after updating, reindex btree indexes on
unconstrained `bpchar` columns and `pg_trgm` GiST indexes (`cs-tracker` uses `pg_trgm`), GIN indexes where a
VACUUM or page-deletion fault is suspected, and TOAST indexes after a "missing chunk number" error; distrust
incremental backup files, which the estate never takes (`ops/postgres-backup.md` takes `pg_dump` dumps); and C
extensions may need a rebuild, while every extension here ships in the image. Step 4 rebuilds every index
rather than querying for the named types: one command covers them all, and any later release's list, without
blocking writes, on databases this small; an exclusion constraint's index, which cannot be rebuilt that way, is
rebuilt by hand.

**Preconditions**:

- `main` carries the commit that moves the pin, and its Deploy ran, so the box's checkout names the new
  release (`NEW` below reads it).
- The release was read before that commit, as above: its notes ask for no dump and restore within 18, and
  anything they ask after updating that step 4 does not cover is added to this section by that commit.
- Step 3 starts between 05 and 40 minutes past an hour, which it checks, so the restart and step 4's reindex
  fall between the hourly demo resets at minute 0 (`ops/demo-principal.md` § The scheduler).
- The Operator is at hand to approve the run, and step 5's page view comes from the fresh browser that step
  names (corrected 2026-12-21: this line had the Operator at a browser for it; § Minor release run, 2026-12-21).

On the box as `deploy`, from a file, never piped into `ssh` (`up` would read the rest of a piped script as its
input). Steps 1 to 4 and step 5's first block run as one file or one file each, and the rest after the page
view; every file starts with these lines, the first of which every stop below relies on:

```bash
set -euo pipefail
cd /home/deploy/cuatro-portfolio
P='docker compose -f ops/postgres/compose.yml'
NEW="$($P config --images estate-postgres)"
S=postgres-estate-postgres-1
W=/home/deploy/postgres-rollout
```

`NEW` is the image the checkout names, `S` the container, whose name the restart keeps, and `W` the work
folder. Compose reads `ops/postgres/.env` for these commands and prints none of it. Every `psql` below runs
with `-X`, so no `.psqlrc` applies, and names every function, table and operator by its schema, since a
superuser's query inside a consumer's database must resolve nothing through that database's search path; a
database's name is printed by the shell rather than joined in SQL, and a query that names one runs in the
`postgres` database.

1. **Read what the restart stands on, back up, and write the rollback.** The file stops at the first check that
   fails, before anything changes:
   ```bash
   echo "$NEW"; OLD="$(docker inspect -f '{{.Config.Image}}' "$S")"
   [ "$OLD" != "$NEW" ] || { echo "$S already runs $NEW"; exit 1; }
   [ "${OLD%%.*}" = "${NEW%%.*}" ] || { echo "$OLD to $NEW is a major release, which is not this section"; exit 1; }
   docker inspect -f '{{.State.Status}} {{.State.Health.Status}}' "$S" | grep -x 'running healthy'
   awk '{ print "load15 " $3; exit ($3 >= 0.60) }' /proc/loadavg
   docker exec "$S" psql -X -U postgres -Atc 'show server_version'
   DBS="$(docker exec "$S" psql -X -U postgres -d postgres -Atc 'select datname from pg_catalog.pg_database where datallowconn order by 1')"
   for d in $DBS; do printf '%s ' "$d"; docker exec "$S" psql -X -U postgres -d "$d" -At -F ' ' -c 'select pg_catalog.count(*) filter (where not indisvalid), pg_catalog.count(*) filter (where indisexclusion) from pg_catalog.pg_index' | awk '{ print; exit ($1 != 0) }'; done
   env -i HOME=/home/deploy LOGNAME=deploy PATH=/usr/bin:/bin SHELL=/bin/sh /home/deploy/postgres-backup.sh | tail -n 1 | sed -E 's/ (tables|rows|bytes)=[^ ]*//g' | grep -E ' restore=verified .* exit=0$'
   install -d -m 700 "$W"; printf 'services:\n  estate-postgres:\n    image: %s\n' "$OLD" > "$W/rollback.yml"
   $P -f "$W/rollback.yml" config --images estate-postgres | grep -xF "$OLD"
   grep -cxF "IMAGE='$OLD'" /home/deploy/postgres-restore-verify.sh
   cp -p /home/deploy/postgres-backup.sh /home/deploy/postgres-restore-verify.sh "$W/"
   docker ps --filter network=estate-postgres --format '{{.Names}}' | grep -v -- -run- | sort | tee "$W/consumers"
   uptime
   ```
   The new reference; nothing from the two guards, which stop on a release `$S` already runs and on a major
   release; `running healthy`; `load15` and the fifteen-minute load average, which stops the file at `0.60` or
   more (`ops/capacity-threshold.md`); the running release's version, `OLD`'s number first; each database that
   takes connections, `postgres` and `template1` among them, with `0` invalid indexes and its count of
   exclusion-constraint indexes, which step 4 rebuilds by hand (an invalid index stops the file: it predates
   this run, so bring it back); the backup's summary line, run by hand in the shape cron runs it
   (`ops/postgres-backup.md` § Install and first run, step 5), its counts left out, with `restore=verified` and
   ending `exit=0`, the script's own lock refusing to overlap a cron run; `OLD`, the image the rollback runs;
   `1`, the installed restore check on `OLD` too, checked before its copy is saved beside the override for the
   rollback; every container on `estate-postgres`, the instance and each running consumer, kept for step 5, a demo
   reset's one-shot (a name holding `-run-`) left out; the load average.
2. **Pull ahead of the window**, which changes nothing that runs:
   ```bash
   $P pull estate-postgres
   ```
   The image, by its reference, `Pulled` (corrected 2026-12-21: the box's Compose names the image, not the
   service, § Minor release run, 2026-12-21).
3. **Restart onto the new release, and verify it.** The database is down from compose's `Recreate` to its
   `Healthy`, and a consumer's request that needs it fails meanwhile. `--timeout 60` gives the old server time
   to shut down cleanly; a forced stop would cost only a crash recovery:
   ```bash
   M="$(date -u +%M)"; [ "$M" -ge 5 ] && [ "$M" -le 40 ] || { echo "minute $M: step 3 starts between 05 and 40 past the hour"; exit 1; }
   $P up -d --wait --wait-timeout 300 --timeout 60 estate-postgres
   date -u +%FT%TZ | tee "$W/RESTARTED"
   docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' "$S" | grep -xF "$NEW healthy"
   docker exec "$S" psql -X -U postgres -Atc 'show server_version'
   docker exec "$S" psql -X -U postgres -d postgres -At -c 'select datname, datcollversion, pg_catalog.pg_database_collation_actual_version(oid) from pg_catalog.pg_database where datcollversion is not null' | awk -F '|' '$2 != $3 { n++; print $1 } END { print n + 0; exit (n > 0) }'
   uptime
   ```
   Nothing from the minute's guard, which stops the file outside the window before the restart (run step 3 again
   from its own file once inside it); compose's lines for the container, the last `Healthy`; the time,
   kept as `RESTARTED`; the new reference and `healthy`; the new release's version, for the record; `0`, no
   database whose collation the image's C library now versions differently, any that does named above the
   count (corrected 2026-12-21: `initdb` leaves `template0` with no recorded version, which Postgres never checks,
   so the query leaves out such a database; § Minor release run, 2026-12-21); the load average. A failure in this step, the 300 seconds running out included, is the rollback
   below; a count above `0` means the C library moved under the volume, which the `-trixie` pin exists to
   prevent. From step 4 on the new release serves: a failure there comes back before anything else, and is not
   the rollback. **Rehearsed 2026-12-21 (re-entry step 3c), off the box:** the collation line, cut from this file
   by script, on a fresh throwaway `postgres:18.7-trixie`
   (`sha256:5bf055c7e002b432aea71501b03b09c53097f68e4456a87529efb48637fae579`, the image § Minor release run,
   2026-12-21 records) whose `postgres` and `template1` record `2.41` and `template0` none: `0`, exit 0, at
   19:59:56Z; with `template1` set to record `2.40`, `template1` and `1`, exit 1, at 20:00:04Z; with `postgres`,
   the database the line connects to, set to record `2.40`, `postgres` and `1`, exit 1, at 22:04:27Z, the
   server's own mismatch warning on stderr.
4. **Reindex every index**, concurrently, so the consumers keep reading and writing:
   ```bash
   docker exec "$S" reindexdb -U postgres --all --concurrently
   uptime
   ```
   `reindexdb: reindexing database "<name>"` once per database that takes connections, in name order,
   `postgres` and `template1` among them; the load average. `reindexdb` leaves the system catalogs alone, and
   they carry none of the faults the notes name. **A rebuild that fails** stops the file with `reindexdb`'s
   error and leaves an invalid index whose name ends `_ccnew` (or `_ccold`), which no query reads. With `d` set
   to the database the error names, list them, drop each with `DROP INDEX CONCURRENTLY`, then run step 4 again:
   ```bash
   docker exec "$S" psql -X -U postgres -d "$d" -Atc "select pg_catalog.format('%I.%I', n.nspname, c.relname) from pg_catalog.pg_index i join pg_catalog.pg_class c on c.oid operator(pg_catalog.=) i.indexrelid join pg_catalog.pg_namespace n on n.oid operator(pg_catalog.=) c.relnamespace where not i.indisvalid"
   docker exec "$S" psql -X -U postgres -d "$d" -c 'DROP INDEX CONCURRENTLY <each name it printed>'
   ```
   **An exclusion constraint's index**, which step 1 counted, cannot be rebuilt concurrently, and `reindexdb`
   skips it: the same query ending `where i.indisexclusion` lists them in database `d`, and each is rebuilt by
   hand, `docker exec "$S" psql -X -U postgres -d "$d" -c 'REINDEX INDEX <its name>'`, which holds its table's
   writes for the rebuild.
5. **Every consumer, after the restart**:
   ```bash
   docker ps --filter network=estate-postgres --format '{{.Names}}' | grep -v -- -run- | sort | diff "$W/consumers" -
   docker ps -a --filter network=estate-postgres --filter status=restarting --format '{{.Names}}' | awk '{ print "restarting: " $0 } END { exit (NR > 0) }'
   curl -sSk --retry 3 --retry-delay 5 --resolve tracker.cuatro.dev:443:127.0.0.1 https://tracker.cuatro.dev/api/ready | grep -o '"db":"ok"'
   curl -sk -o /dev/null -w '%{http_code}\n' --resolve cs-tracker.cuatro.dev:443:127.0.0.1 https://cs-tracker.cuatro.dev/ | grep -x 302
   for _ in $(seq 1 12); do n="$(docker exec "$S" psql -X -U postgres -d postgres -Atc "select pg_catalog.count(*) from pg_catalog.pg_stat_activity where datname operator(pg_catalog.=) 'cs_tracker'")"; [ "$n" -gt 0 ] && break; sleep 5; done
   echo "cs_tracker $n"; [ "$n" -gt 0 ]
   DBS="$(docker exec "$S" psql -X -U postgres -d postgres -Atc 'select datname from pg_catalog.pg_database where datallowconn order by 1')"
   for d in $DBS; do case "$d" in postgres|template1) continue ;; esac; printf '%s ' "$d"; docker exec "$S" psql -X -U postgres -d postgres -Atc "select pg_catalog.count(*) from pg_catalog.pg_stat_activity where datname operator(pg_catalog.=) '$d'"; done
   uptime
   ```
   Nothing from `diff`, every container step 1 listed still running, a demo reset's one-shot left out again;
   nothing from the restart check, which names any container on the network restarting and stops the file;
   `"db":"ok"`, the tracker's own check of its database, through Traefik on the box, once for each answer read
   (a `503` is retried, for a pooled connection the restart closed, and a fault in Redis alone does not stop the
   file); `302`, `cs-tracker` answering through Traefik; `cs_tracker` with one or more sessions, waited for up
   to a minute while its pool reconnects, which shows `cs-tracker` back on its database; each consumer database
   with its sessions (`cuatro_finance` reads `0` while finance is placed nowhere); the load average. Then a
   fresh browser loads `https://cuatro.dev` and scrolls to the Suite Directory, such as a headless Playwright
   visit with a desktop Chrome user agent, since Umami drops one it reads as a bot, whose two `POST /api/send`
   answer 200 (corrected 2026-12-21: no beacon from the Operator's private window reached the server on
   2026-12-20, § Umami rollout run, 2026-12-20), and on the box:
   ```bash
   docker exec "$S" psql -X -U umami -d umami -Atc "select pg_catalog.count(*) from public.website_event where event_type operator(pg_catalog.=) 1 and created_at operator(pg_catalog.>) '$(cat "$W/RESTARTED")'" | grep -vx 0
   uptime
   ```
   A count of `1` or more, the fresh page view written to `umami` since the restart; the load average. A count of
   `0` stops the file before its `uptime`: after the restart, step 3's rule holds (it comes back before anything
   else, and is not the rollback); after the rollback, which runs this step again, the old release is not writing
   either, so bring it back. **Rehearsed 2026-12-21 (re-entry step 3c), off the box:** this block, cut from this
   file by script, on step 3's throwaway image with a stand-in `website_event`: a page view after `RESTARTED`,
   `1` and the load average, exit 0, at 21:48:31Z; no event, and only a `2`, two runs at 21:48:32Z, each
   nothing and exit 1 before `uptime`.
6. **Install the backup scripts again, and back up on the new image**, since cron runs the installed copies and
   the restore check names the image (`ops/postgres-backup.md` § Install and first run, step 3):
   ```bash
   install -m 0700 ops/postgres-backup.sh ops/postgres-restore-verify.sh /home/deploy/
   cmp ops/postgres-backup.sh /home/deploy/postgres-backup.sh
   cmp ops/postgres-restore-verify.sh /home/deploy/postgres-restore-verify.sh
   echo installed
   env -i HOME=/home/deploy LOGNAME=deploy PATH=/usr/bin:/bin SHELL=/bin/sh /home/deploy/postgres-backup.sh | tail -n 1 | sed -E 's/ (tables|rows|bytes)=[^ ]*//g' | grep -E ' restore=verified .* exit=0$'
   uptime
   ```
   `installed`; the backup's summary line as step 1 prints it, the restore check proved on the new image while
   the Operator is present; the load average.
7. **Record** under a "Minor release run" heading with the date, after this section: the release's reading, as
   18.7's above; `main`'s full sha and its Deploy run, naming each workflow read on that sha; `OLD`, `NEW` and
   `RESTARTED`; each step's output as printed, step 6's backup line among them; and each `uptime`. Then dated
   amendments where a record states what the instance runs: § The stack's Image row here, `ops/estate.md`
   § Disposition of every application, and `ops/routing-inventory.md` § Image identity.

**Rollback**, from step 3 on; before it nothing ran but a backup and a pull. A minor release keeps the on-disk
format, so `OLD` starts on the same volume. After the shared lines:

```bash
OLD="$($P -f "$W/rollback.yml" config --images estate-postgres)"; echo "$OLD"
$P -f "$W/rollback.yml" up -d --wait --wait-timeout 300 --timeout 60 estate-postgres
date -u +%FT%TZ | tee "$W/RESTARTED"
docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' "$S" | grep -xF "$OLD healthy"
docker exec "$S" psql -X -U postgres -Atc 'show server_version'
```

`OLD`; compose's lines, the last `Healthy`; the time, kept as `RESTARTED` for step 5's count; `OLD` and
`healthy`; the version step 1 read. If step 4 failed, drop any index its rebuild left (`_ccnew` or `_ccold`) as
step 4's recovery drops it. Nothing else is rebuilt: a minor release keeps the on-disk format, and no
concurrent rebuild runs on the old release, whose own fixes the new release's notes list. Only if step 3's
collation count was above `0` are the indexes rebuilt, by `docker exec "$S" reindexdb -U postgres --all`
without `--concurrently`, which holds each table's writes, and reads through each index, while its indexes
rebuild. If step 6 ran, `install -m 0700 "$W/postgres-backup.sh" "$W/postgres-restore-verify.sh" /home/deploy/`, so the
restore check runs `OLD` again, as the instance does. Then step 5. If the override's `up` fails, stop: keep `$W`, write nothing to the volume, and bring the error back.
Until the retry, every `up` of `estate-postgres` runs through the override, since a plain `$P up` moves it
forward again. Never `down -v`, which deletes every consumer's data. Record the rollback as step 7 does.

## Minor release run, 2026-12-21

**Observed 2026-12-21 on the box as `deploy` (re-entry step 3d), run by the orchestrator with the Operator's
yes, which covered the rollback and step 5's page view from a Playwright visit the orchestrator ran.** Each step
ran as in § Umami rollout run, 2026-12-20. Preconditions: `main` at `571b7873684f11cfb6681bfd40e9f7d0a4b6a228`
with no pull request into it open (read 01:33:50Z and 03:34:53Z), the box checkout on that sha (01:34:12Z), and the workflows on
that sha as § Umami rollout run, 2026-12-20 names them. The release's reading is 18.7's above. **The release did
not stay: step 3's collation check stopped the file, the rollback ran at once, and the check proved to be at
fault.**

- **The references.** `OLD` `postgres:18.6-trixie`; `NEW` `postgres:18.7-trixie`.
- **Step 1**, 01:57:06Z: `NEW`; nothing from the two guards; `running healthy`; `load15 0.19`;
  `18.6 (Debian 18.6-1.pgdg13+2)`; `cs_tracker 0 0`, `cuatro_finance 0 0`, `cuatro_tracker 0 0`, `postgres 0 0`,
  `template1 0 0` and `umami 0 0`; the backup's line, its counts left out,
  ```
  postgres-backup ts=2026-12-21T01:57:29Z databases=4 dumps=ok offsite=ok-0fb5818f forget=ok check=ok roundtrip=sha256-match restore=verified prune=removed-0-aged-over-14-whole-days exit=0
  ```
  then `OLD` through the override; `1`; `cs-tracker-app-13`, `cuatro-portfolio-anchor-umami-1`,
  `cuatro-portfolio-tracker-7`, `cuatro-portfolio-tracker-worker-1` and `postgres-estate-postgres-1`; load average
  `0.69, 0.33, 0.23`.
- **Step 2**, 01:57:45Z to 01:58:01Z: 192 lines of layer progress, from `Image postgres:18.7-trixie Pulling` to
  `Image postgres:18.7-trixie Pulled`, exit 0. Compose names the image, not the service: step 2's text above is
  corrected.
- **Step 3**, 02:05:35Z, after the load read `0.20 0.25 0.25` at 02:05:30Z: nothing from the minute's guard;
  compose `Recreate` to `Healthy`; `RESTARTED=2026-12-21T02:05:41Z`; `NEW` and `healthy`;
  `18.7 (Debian 18.7-1.pgdg13+5)`; then the collation check printed `template0` and `1`, and the file stopped
  there, exit 1, before its `uptime`.
- **The rollback, at once**, 02:06:23Z: `OLD`; compose `Recreate` to `Healthy`; `RESTARTED=2026-12-21T02:06:30Z`;
  `OLD` and `healthy`; `18.6 (Debian 18.6-1.pgdg13+2)`. The 18.7 container had run from 02:05:35Z at the
  earliest; the 18.6 one started at 02:06:24Z. Step 4 had not run, so no index was left to drop. Step 3's count
  being above `0`, every index was rebuilt without `--concurrently`, 02:06:49Z to 02:06:53Z:
  `reindexdb: reindexing database` for each of `cs_tracker`, `cuatro_finance`, `cuatro_tracker`, `postgres`,
  `template1` and `umami`, exit 0. Step 6 had not run, so no script was reinstalled.
- **Step 5, after the rollback**, 02:07:04Z: nothing from `diff`; nothing from the restart check; `"db":"ok"`;
  `302`; `cs_tracker 13` after the wait, then `cs_tracker 13`, `cuatro_finance 0`, `cuatro_tracker 1` and
  `umami 1`; load average `0.30, 0.26, 0.25`. A Playwright visit as in § Umami rollout run, 2026-12-20, from
  02:07:13Z, its two `POST /api/send` answered 200; the count at 02:07:34Z `1`; load average `0.19, 0.23, 0.24`.
  That third test visit, a page view and, by its second `POST /api/send` after the scroll, a `suite-reach`, stays
  in production analytics: leave it out of any reading.
- **What the consumers met**, 02:05:35Z to 02:06:53Z. The database refused connections under 7 seconds for the
  restart, from the step's start to `RESTARTED`, and under 8 for the rollback, 02:06:23Z to 02:06:30Z; then the
  rebuild, 02:06:49Z to 02:06:53Z, held each table's writes, and reads through each index, while its indexes
  rebuilt. The daemon's events had left its buffer by 02:08:28Z, so each restart's window is bounded by its
  step's start rather than read.
- **Why step 3 stopped, read-only on 18.6.** At 02:07:47Z every database but `template0` recorded `2.41` and
  read `2.41` from the C library (`ldd` printed `GLIBC 2.41-12+deb13u4`); `template0` recorded no version.
  PostgreSQL's source at `REL_18_6` shows why: `make_template0` in `src/bin/initdb/initdb.c` runs
  `UPDATE pg_database SET datcollversion = NULL WHERE datname = 'template0'`, and `CheckMyDatabase` in
  `src/backend/utils/init/postinit.c` compares versions only when one is recorded. On 18.7 the check named
  `template0` alone, so every other database matched there too: the C library did not move. At 02:10:23Z the
  corrected line, which leaves out a database recording no version, printed `0`; at 02:10:35Z the line as `main`
  carries it printed `template0` and `1`, exit 1, on 18.6 as well.
- **The corrected line, planted.** Read-only, at 02:25:00Z it was fed one extra row recording `2.40` against
  `2.41`, and named that row and printed `1`, exit 1; at 03:20:35Z, with every row its filter keeps given a
  planted recorded version, it named the six databases that record one and printed `6`, exit 1, so the filter
  drops `template0` alone. Step 3's line and its text above are corrected, dated with this run, and the Operator
  ruled the corrected check in on 2026-12-21.
- **The images**, read 02:25:00Z: `postgres:18.7-trixie` is
  `sha256:5bf055c7e002b432aea71501b03b09c53097f68e4456a87529efb48637fae579`, created 2026-12-19T02:31:34Z, and
  `postgres:18.6-trixie`, which the instance runs,
  `sha256:5a5a84b19854a9ffaa54082c166ff4ec27473a361e496e5ea167f298f2da9722`, created 2026-09-19T00:36:15Z.
- **Afterwards**, 02:08:30Z: every box hostname answered from the workstation as at 2026-12-20T16:24Z. The
  night's backup at 03:15:26Z ran on 18.6, `restore=verified` and `exit=0` (read 03:20:35Z).
- **The retry** is a new run in a later session, with the Operator's yes (the Operator, 2026-12-21). Before its
  files are cut, `main` carries this record's correction to step 3, and the box's checkout is on that `main`: a
  merge that changes only Markdown starts no Deploy, so a Deploy run is dispatched on it first.

`/home/deploy/postgres-rollout` keeps `rollback.yml`, naming `OLD`, the two saved scripts, `consumers` and the
rollback's `RESTARTED`. Until the retry, every `up` of `estate-postgres` runs through that override, since the
checkout's `ops/postgres/compose.yml` pins 18.7.

## Moving a consumer

Each consumer's own story runs this, in its own window, and owns every application-side change: joining
`estate-postgres` as an `external` network, the new `DATABASE_URL`
(`postgresql://<role>:<password>@estate-postgres:5432/<role>`, the password copied from
`ops/postgres/.env` into that application's env file without printing), and its connection limit per §
The budget. **Precondition, a decision the Operator may overrule: Story 4.5's dump and offsite copy
cover this instance first**, since a moved database otherwise has no backup at all (DW-301).

| Story | Source container | Source role and database | Target |
|---|---|---|---|
| 4.7 | `cuatro-portfolio-anchor-db-1` | `umami`, `umami` | `umami` |
| 4.8 | `cuatro-tracker-postgres-1` | `tracker`, `tracker` | `cuatro_tracker` |
| 4.10 | `cs-tracker-db-1` | `POSTGRES_USER`, `POSTGRES_DB` of `/home/deploy/cs-tracker/.env` | `cs_tracker` |

**Story 4-8, 2026-09-30:** the tracker's move is written in `ops/tracker-cutover.md` § Moving the database
onto the estate Postgres, the record that owns the tracker's placement; it restores the dump
`ops/tracker-backup.sh` wrote and `ops/tracker-restore-verify.sh` proved, rather than a second one. The
move ran from 2026-09-30T23:53Z to 2026-10-01T00:02Z: `ops/tracker-cutover.md` § Estate Postgres move run,
2026-09-30.

**Story 4-10, 2026-09-30:** `cs-tracker`'s move is written in `ops/cs-tracker-cutover.md` § The sequence,
a record of its own, since no record here owned how `cs-tracker` runs. It counts every table but Oban's
queue, which the serving application writes throughout, and makes the migration discrete in
`cs-tracker`'s compose, whose `app` started `migrate` through `depends_on`. **Amended 2026-10-01:** the
move ran from 00:06Z, the app onto `cs_tracker` at 00:36Z and the hostname onto Traefik at 00:56Z:
`ops/cs-tracker-cutover.md` § Move run, 2026-10-01.

With `SRC`, `SRC_ROLE`, `SRC_DB` and `ROLE` set from that row:

1. **Freeze writes**: stop the consumer's writers (server and worker) for the window, or accept that rows
   written after the dump stay behind in the old database. The story chooses and says which.
2. **Dump** with the source's own `pg_dump`:
   ```
   install -d -m 700 /home/deploy/pg-move
   docker exec "$SRC" pg_dump -U "$SRC_ROLE" -Fc "$SRC_DB" > "/home/deploy/pg-move/$ROLE.dump"
   ```
3. **Restore** as the consumer's role, which owns every object it creates:
   ```
   docker exec -i postgres-estate-postgres-1 pg_restore -U "$ROLE" -d "$ROLE" --no-owner --no-acl --exit-on-error < "/home/deploy/pg-move/$ROLE.dump"
   ```
   It must exit 0. The container's local socket trusts its own users, so no password crosses the shell.
4. **Verify by counting** every table on both sides and comparing:
   ```
   Q="select table_name||' '||(xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1"
   diff <(docker exec "$SRC" psql -U "$SRC_ROLE" -d "$SRC_DB" -Atc "$Q") <(docker exec postgres-estate-postgres-1 psql -U "$ROLE" -d "$ROLE" -Atc "$Q") && echo counts-match
   ```
   It must print `counts-match`.
5. **Migrate, then roll**: the application's migrate step against the new database (AD-23, § Migration
   discipline), then its rollout on the new `DATABASE_URL`, then its own health and its hostname's probe.
6. **Leave the old container running** until Story 4.11. It is the rollback.

**Rollback of one consumer**: point its `DATABASE_URL` back at the old container and roll again. Rows
written to the new database since the switch are not in the old one; if any matter, dump them from the
new side (`pg_dump -a -t <table>`) before switching back. The new database stays, unused, for the next
attempt, and is emptied for it with `dropdb` and the three statements of the init script, never with
`down -v` once another consumer has moved.

## Moving Umami (Story 4-7)

Umami, behind `analytics.cuatro.dev`, is the first consumer to move. Story 4-7 changes four things about
it and one about its hostname, and this section is how the Operator runs them. It lives here rather than
in a record of its own because this file owns every consumer move and already lists 4.7's row; the
hostname half reuses `ops/traefik-cutover.md` § Moving a hostname.

| What | Before | After | Kind |
|---|---|---|---|
| Image | `ghcr.io/umami-software/umami:postgresql-latest`; the box's copy has digest `sha256:87312d33...`, which is GHCR's manifest digest for `3.3.0` | `3.4.0@sha256:85909afc45bdcda1917394594a087421fdbb05610fded0fa9f6fb861abb2f367`: the latest stable release (`gh release list`, published 2026-09-17) and the digest `postgresql-latest` resolved to on 2026-09-30 | Decision; both digests observed 2026-09-30 from the GHCR registry API |
| Database | `umami` in `cuatro-portfolio-anchor-db-1`, Postgres 16.14 | `umami` in `postgres-estate-postgres-1`, Postgres 18.6, role limit 25 | Decision (§ The budget) |
| Migrations | on every start: the image's `scripts/check-db.js` runs `prisma migrate deploy` | `SKIP_DB_MIGRATION=1` on the server; `anchor-umami-migrate` under the `migrate` profile runs it, from the same image, before the server starts | Decision (AD-23, DW-302) |
| Healthcheck | none (DW-179) | `curl` to `/api/heartbeat` on loopback: the image sets `HOSTNAME=0.0.0.0`, and the route answers without the database | Decision |
| Hostname | Caddy's `analytics.cuatro.dev` block | the committed `analytics` router in `ops/traefik/dynamic/routes.yml`, reached by one Origin Rule. It already matches Caddy's block (the same three headers, `anchor-umami:3000`), so nothing in `ops/traefik/` changes | Decision |

What it leaves alone: `anchor-db` and its volume (the rollback, until Story 4.11; finance still names it,
DW-300), Caddy's block, `UMAMI_APP_SECRET`, and the Hub's `NEXT_PUBLIC_UMAMI_*` build inputs, since the
restore keeps every website id. Umami 3.4.0 applies migrations 24 to 26 over the box's 23 and, by its
release notes, "binds authenticated sessions to password fingerprints": **every signed-in session ends,
so the Operator needs the admin password before step 5.** It pools node-postgres's default of ten per
container and takes no pool option from the environment (DW-302, read in this same digest), so the
role's 25 is the cap: two containers across a later rollout, plus the migration.

**Decisions, each one the Operator may overrule** (Pending action 4; the Story 4-7 spec's Design Notes
carry the reasoning): the exact release and digest rather than a major; writes frozen for the window
(Umami stopped from step 5 to step 10, a few minutes in which visitors' beacons fail silently) so the
counts prove the copy exactly; the data move first, under Caddy, and the hostname second, each verified
and rolled back on its own; the data rollback by an override file on the box rather than a revert through
CI.

### What serves it today

**Observed 2026-09-30T14:22:50Z over SSH as `deploy`, read-only**: load average 0.20, 0.25, 0.20;
`cuatro-portfolio-anchor-umami-1` on `postgresql-latest`, up six weeks, no health status;
`PostgreSQL 16.14 on x86_64-pc-linux-musl`; the database 9455 kB; the last applied migration
`23_update_session_data`; no `estate-postgres` network yet. The rows Story 2.24's metrics depend on
(`event_type`, `event_name`, count):

```
1||79
2|live-open|1
2|source-open|1
2|suite-reach|7
event_data 5, website 1, user 1; website_event from 2026-08-17 12:08:05 to 2026-09-30 12:48:06 UTC
```

### Rehearsed off the box

Run 2026-09-30 on the authoring host (Windows 11, Docker 29.8) from this checkout, with throwaway
passwords in a throwaway `ops/postgres/.env` and env file, a throwaway `cs-tracker_default` network, and
the rollback override of step 3 below. The box's shape: the estate instance from
`ops/postgres/compose.yml`; `anchor-db` from `docker-compose.yml`; Umami 3.3.0 by the box's digest on it
through the override, its 23 migrations applied, then seeded through its own API with four page views and
the three events (a login, a website, `/api/send` with a browser user agent and each event's data). Then
steps 5 to 10 as written, the fresh page view of step 11 through the API, and rollback R2. Output as
printed, trimmed only where marked:

```
## freeze 2026-09-30T14:31:32Z
 Container p47-anchor-umami-1 Stopped
## dump
exit=0 bytes=61161
## restore
exit=0
## counts                                    (the source's lines, joined; then the diff)
_prisma_migrations 23 app_setting 0 board 0 event_data 3 heatmap_event 0 link 0 pixel 0 report 0 revenue 0 segment 0 session 1 session_data 0 session_link 0 session_replay 0 session_replay_saved 0 share 0 team 0 team_user 0 two_factor_auth 0 two_factor_backup_code 0 two_factor_otp_used 0 two_factor_rate_limit 0 user 1 website 1 website_event 7
counts-match
## events restored
live-open|1
source-open|1
suite-reach|1
## migrate                                   (blank lines left out)
Applying migration `24_lowercase_username`
Applying migration `25_add_annotation`
Applying migration `26_add_api_key`
The following migration(s) have been applied:
...                                          (the tree of the three migration.sql files)
All migrations have been successfully applied.
exit=0
## roll
 Container p47-anchor-umami-1 Healthy
ghcr.io/umami-software/umami:3.4.0@sha256:85909afc45bdcda1917394594a087421fdbb05610fded0fa9f6fb861abb2f367
## server log                                (the first lines; no migration runs)
✓ DATABASE_URL is defined.
✓ Database connection successful.
✓ Database version check successful.
▲ Next.js 16.3.4
## heartbeat
{"ok":true} 200
## sign in                                   (POST /api/auth/login as the seeded admin)
200
## fresh page view                           (event_type 1 rows, before and after one /api/send)
4
200
5
/after-move
## heartbeat with the database paused
200
## connections                               (pg_stat_activity for umami, idle server)
umami|1
## rollback                                  (R2 below)
 Container p47-anchor-umami-1 Healthy
ghcr.io/umami-software/umami:3.3.0@sha256:87312d334d009ee67ee0d2fba8fed01435547cc468e452243aef5133a9984d48 healthy
{"ok":true} 200
sign in 200
7                                            (website_event in anchor-db: untouched since the freeze)
23_update_session_data
8                                            (website_event in the estate umami: the fresh view stays there)
26_add_api_key
```

Also shown there: with `estate-postgres` and `cuatro-tracker_default` absent, `up -d --wait anchor-db`
from `docker-compose.yml` started healthy (exit 0), so compose asks for `estate-postgres` only for a
Umami service, and a Hub deploy on a box where § The placement has not run is unaffected. Everything was
removed afterwards (`down -v` on each project, the network, both env files): `docker ps -a`,
`docker volume ls` and `docker network ls` listed nothing named for the rehearsal, and no dangling volume
was created that hour.

### The sequence

**Preconditions**, each recorded before step 1:

- § The placement steps 1 to 5 here (Pending action 3): step 4 printed `umami umami 25`.
- `ops/postgres-backup.md` § Install and first run: the nightly dump takes every database on the estate
  instance, so the moved `umami` is backed up from its first night (DW-301).
- For steps 12 and 13 only: `ops/traefik-cutover.md` § The sequence steps 1 to 8, and the Origin Rules
  token (`ops/settled-inputs-refresh.md` Pending action 4). Steps 1 to 11 need neither.
- `main` carries Story 4-7's commit and its Deploy ran (Pending action 5). The Deploy rolls `anchor-app`
  alone, so the merge changes nothing about the running Umami.
- The Umami admin password is at hand.

On the box as `deploy` in `/home/deploy/cuatro-portfolio`:

```bash
export HUB_TAG="$(git rev-parse HEAD)"
C='docker compose --env-file .env.production'
SRC=cuatro-portfolio-anchor-db-1; DST=postgres-estate-postgres-1
Q="select table_name||' '||(xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1"
E="select event_name||' '||count(*) from website_event where event_type = 2 and event_name in ('suite-reach','live-open','source-open') group by event_name order by 1"
install -d -m 700 /home/deploy/pg-move
```

**Amended 2026-09-30, after the run below:** the block first set `C` without `HUB_TAG`, and every compose
command in the first attempt failed with "required variable HUB_TAG is missing a value". Compose
interpolates the whole of `docker-compose.yml` whichever service it runs, and the Hub's image line refuses
an unset tag, which only `ops/deploy-remote.sh` sets. The running Hub's sha is the value that changes
nothing, as `ops/tracker-cutover.md` and `ops/tournament-placement.md` already prescribe (DW-310).

1. **Read what the move stands on, and stop at the first difference.**
   ```bash
   uptime
   docker inspect -f '{{.Config.Image}} {{.State.Status}}' cuatro-portfolio-anchor-umami-1
   docker exec "$SRC" psql -U umami -d umami -Atc "select max(migration_name) from _prisma_migrations" -c "$E"
   docker exec "$DST" psql -U umami -d umami -Atc "select count(*) from information_schema.tables where table_schema='public'"
   grep -c 'umami:3.4.0@sha256:85909afc' docker-compose.yml
   ```
   Umami `running`; `23_update_session_data` and the three event names, each count at least the one in §
   What serves it today; `0` tables in the target, so nothing is restored over anything; `2`.
2. **Give the application its password**, copied without printing, once:
   ```bash
   grep -q '^UMAMI_DB_PASSWORD=' .env.production && echo "already set" || { echo; grep '^UMAMI_DB_PASSWORD=' ops/postgres/.env; } >> .env.production
   grep -c '^UMAMI_DB_PASSWORD=.' .env.production
   ```
   `1`. The leading `echo` keeps the line its own if the file ends without a newline. `POSTGRES_PASSWORD` stays: `anchor-db` and the rollback still use it.
3. **Write the data rollback**, the service as it runs today, pinned by the box's own digest:
   ```bash
   cat > /home/deploy/pg-move/umami-rollback.yml <<'YAML'
   services:
     anchor-umami:
       image: ghcr.io/umami-software/umami:3.3.0@sha256:87312d334d009ee67ee0d2fba8fed01435547cc468e452243aef5133a9984d48
       environment:
         - DATABASE_URL=postgresql://umami:${POSTGRES_PASSWORD}@anchor-db:5432/umami
       networks:
         default:
   YAML
   R="$C -f docker-compose.yml -f /home/deploy/pg-move/umami-rollback.yml"
   $R config --images anchor-umami; $R config anchor-umami | grep -c '@anchor-db:5432/umami'
   ```
   The 3.3.0 reference, and `1` (a count, so no password is printed). Compose merges the override's
   environment by name, so `SKIP_DB_MIGRATION=1` stays, and `anchor-db` is already at 3.3.0's last
   migration.
4. **Pull ahead of the window**: `$C pull anchor-umami`. The migrate service runs the same reference.
5. **Freeze.** `$C stop anchor-umami; FROZE=$(date -u +%FT%TZ); echo "$FROZE"; uptime`. Analytics is
   dark from here to step 10.
6. **Dump** with the source's own `pg_dump`:
   ```bash
   docker exec "$SRC" pg_dump -U umami -Fc umami > /home/deploy/pg-move/umami.dump; echo "exit=$?"
   ls -l /home/deploy/pg-move/umami.dump
   ```
   `exit=0`, and a size of the order of the database's.
7. **Restore** as `umami`:
   ```bash
   docker exec -i "$DST" pg_restore -U umami -d umami --no-owner --no-acl --exit-on-error < /home/deploy/pg-move/umami.dump; echo "exit=$?"
   ```
   `exit=0`. Anything else: stop, `$C start anchor-umami` (the old container, unchanged, back on
   `anchor-db`), and bring the error back. The target is emptied for a retry with `dropdb` and the init
   script's three statements (§ Moving a consumer, Rollback of one consumer), never by touching `$SRC`.
8. **Verify by counting**:
   ```bash
   diff <(docker exec "$SRC" psql -U umami -d umami -Atc "$Q") <(docker exec "$DST" psql -U umami -d umami -Atc "$Q") && echo counts-match
   docker exec "$DST" psql -U umami -d umami -Atc "$E"
   ```
   `counts-match`, and the three event names with step 1's counts. Anything else: step 7's recovery.
9. **Migrate**, the discrete step: `$C --profile migrate run --rm anchor-umami-migrate`. It applies
   `24_lowercase_username`, `25_add_annotation` and `26_add_api_key` and ends `All migrations have been
   successfully applied.` Then `uptime`. A failure here: step 7's recovery.
10. **Start the new server**: `$C up -d --wait anchor-umami`, then
    ```bash
    docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' cuatro-portfolio-anchor-umami-1
    docker logs cuatro-portfolio-anchor-umami-1 2>&1 | grep -c 'Applying migration'
    docker exec cuatro-portfolio-anchor-umami-1 curl -s http://127.0.0.1:3000/api/heartbeat
    uptime
    ```
    The 3.4.0 reference and `healthy`; `0`; `{"ok":true}`. Analytics is back.
11. **Verify, still through Caddy.** From the workstation, `https://analytics.cuatro.dev/api/heartbeat` and
    `https://analytics.cuatro.dev/script.js` answer 200 (`ops/bot-mitigation.md` rule 4 exempts both; the
    dashboard's 403 to a command line is the challenge). In a browser: **sign in** at
    `https://analytics.cuatro.dev` (a fresh sign-in, as above) and see the history back to 2026-08-17;
    then load `https://cuatro.dev` in a private window and scroll to the Suite Directory. On the box:
    ```bash
    docker exec "$DST" psql -U umami -d umami -Atc "select event_type||' '||count(*) from website_event where created_at > '$FROZE' group by event_type order by 1"
    docker exec "$SRC" psql -U umami -d umami -Atc "select count(*) from website_event where created_at > '$FROZE'"
    ```
    A first line of `1 1` or more (the fresh page view landed in the estate database), and `0` (the old
    store took nothing after the freeze).
12. **Move the hostname.** On the box first,
    `curl -sk -o /dev/null -w '%{http_code}\n' --resolve analytics.cuatro.dev:8443:127.0.0.1 https://analytics.cuatro.dev:8443/api/heartbeat`
    prints `200` (Traefik reaches the new container). On the workstation, with `CF` defined as in
    `ops/traefik-cutover.md` § Moving cuatro.dev and www, start a loop and leave it running to step 13:
    ```bash
    while :; do printf '%s %s %s\n' "$(date -u +%H:%M:%S)" \
      "$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 https://analytics.cuatro.dev/api/heartbeat)" \
      "$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "https://analytics.cuatro.dev/script.js?probe=$(date +%s%N)")"; sleep 1
    done | tee analytics-cutover-probe.log
    ```
    Then add the rule to the ruleset Story 4-6 created. If `RS` prints `none`, that section's step 3 says
    when the `PUT` that creates it is safe; never run it otherwise.
    ```bash
    RS=$(CF /phases/http_request_origin/entrypoint | jq -r 'select(.success) | .result.id'); echo "ruleset ${RS:-none}"
    [ -n "$RS" ] && CF "/$RS/rules" -X POST --data '{"description":"Story 4-7: analytics.cuatro.dev to Traefik on 8443","expression":"(http.host eq \"analytics.cuatro.dev\" and ssl)","action":"route","action_parameters":{"origin":{"port":8443}}}' | jq '.success, .errors'
    ```
    `true` and `[]`; keep the time as `MOVED`. After about a minute,
    `curl -sI "https://analytics.cuatro.dev/script.js?v=$(date +%s)" | grep -iE '^(HTTP|via)'` answers 200
    with **no `via: 1.1 Caddy` line**; on the box, `uptime`.
13. **Stop the loop and count**: `awk '{print $2, $3}' analytics-cutover-probe.log | sort | uniq -c` shows
    `200 200` alone. Then in the browser, sign in again through the new path, load `https://cuatro.dev` in
    a new private window, and re-run step 11's first query with `MOVED` in place of `FROZE`: a first line
    of `1 1` or more. `uptime`.
14. **Record** under a "Umami move run" heading here: the date, step 1's readings, `FROZE`, the step 6
    size, step 8's `counts-match` and event counts, step 9's output, step 11's and step 13's counts, the
    rule id (`CF "/$RS" | jq '.result.rules[] | {id, description}'`), and each `uptime`.
    `ops/routing-inventory.md` § Ingress and § Image identity each take a dated amendment:
    `analytics.cuatro.dev` served by Traefik through an Origin Rule, Umami 3.4.0 by digest on
    `estate-postgres`; Caddy's block and `anchor-db` remain, unreached, until Story 4.11. Keep
    `/home/deploy/pg-move/umami.dump` until Story 4.11.

**Rollback, at any step, the hostname first:**

- **R1, the hostname**: delete the rule. It takes effect at the edge; step 12's `curl -sI` shows
  `via: 1.1 Caddy` again, and Caddy proxies the same container.
  ```bash
  RS=$(CF /phases/http_request_origin/entrypoint | jq -r 'select(.success) | .result.id')
  ID=$(CF "/$RS" | jq -r '.result.rules[] | select(.description == "Story 4-7: analytics.cuatro.dev to Traefik on 8443") | .id')
  echo "rule ${ID:-not found}"; [ -n "$RS" ] && [ -n "$ID" ] && CF "/$RS/rules/$ID" -X DELETE | jq '.success'
  ```
- **R2, the data**: `$R up -d --wait anchor-umami` (with `C` and `R` set as above). The 3.3.0 server
  returns on `anchor-db`, which took no write after `FROZE` and was never migrated, so it serves exactly
  what it held at the freeze. Page views written to the estate `umami` since step 10 stay there and are
  not carried back: analytics rows, a loss stated and accepted (action 4 below). Dump them before anything
  else, so the retry's emptying never destroys the only copy:
  `docker exec "$DST" pg_dump -U umami -Fc umami > /home/deploy/pg-move/umami-after-r2.dump; echo "exit=$?"`,
  `exit=0`, and keep that file beside `umami.dump` until Story 4.11. The estate `umami` then stays as it is
  for the next attempt, which empties it first (step 7's recovery). A plain `$C up` of `anchor-umami` moves
  it forward again, so after R2 nobody runs one until the retry.
- **Never** `down -v`, `dropdb` or any write against `$SRC`, and never delete the dump before Story 4.11.

### Umami move run, 2026-09-30

**Observed 2026-09-30 on the box as `deploy`, run by the orchestrator with the Operator present; the
Operator did the browser steps.** Preconditions, each recorded today: § Placement run, 2026-09-30;
`ops/postgres-backup.md` § First run; `ops/traefik-cutover.md` § Cutover run; `main` at `f9ea578`
carrying Story 4-7's commits, Deploy run 36779534561.

- **Step 1**, 22:54:20Z: load average `0.56, 0.41, 0.31`. `cuatro-portfolio-anchor-umami-1` on
  `ghcr.io/umami-software/umami:postgresql-latest`, `running`; the last migration `23_update_session_data`;
  events `live-open 1`, `source-open 1`, `suite-reach 7`; `0` public tables in the target; the compose pin
  counted `2`. The source database 9455 kB, `website_event` 88 rows.
- **A first attempt at steps 2 to 10, from about 22:54:58Z, failed at step 9.** The helper block then set
  `C='docker compose --env-file .env.production'` with no `HUB_TAG`, and `docker-compose.yml` refuses to
  interpolate without it (`services.anchor-app.image: required variable HUB_TAG is missing a value`); only
  `ops/deploy-remote.sh` sets it. So every compose command errored (step 3's `config`, step 4's `pull`,
  step 5's `stop`, step 9's migrate) while the plain `docker` and shell steps ran: step 2 appended
  `UMAMI_DB_PASSWORD` to `.env.production` (count `1`), step 3 wrote
  `/home/deploy/pg-move/umami-rollback.yml`, step 6 dumped 68577 bytes (`exit=0`) **with the old server
  still running**, since the stop had failed, step 7 restored (`exit=0`), and step 8's diff could not be
  read in the garbled output. The fail branch's `$C start anchor-umami` errored too, and the old server was
  found still running, started 2026-08-17 and never stopped. No write reached either store between that
  dump and the retry: the source held 88 events, with `0` after the first `FROZE` (22:54:58Z), and the
  target held 25 tables, 88 events, migration 23. The block above now exports `HUB_TAG` (DW-310).
- **The retry, from step 3, with `HUB_TAG` exported** (`f9ea578`). Step 3's `config` printed the 3.3.0
  digest reference and the rollback URL count `1`. Step 4 pulled
  `ghcr.io/umami-software/umami:3.4.0@sha256:85909afc45bdcda1917394594a087421fdbb05610fded0fa9f6fb861abb2f367`.
- **Step 5**: `anchor-umami` stopped, **`FROZE=2026-09-30T22:56:35Z`**, the container exited; load average
  `0.93, 0.56, 0.37`.
- **Steps 6 and 7** were not repeated: the dump of 68577 bytes and its restore from the first attempt
  stood, since nothing was written after it (above).
- **Step 8**, against that restore: `counts-match`, and events `live-open 1`, `source-open 1`,
  `suite-reach 7`, step 1's counts. The script's branch that empties the target and redoes steps 6 to 8 on
  a difference did not run.
- **Step 9**: the migrate applied `24_lowercase_username`, `25_add_annotation` and `26_add_api_key` and
  ended `All migrations have been successfully applied.`, exit 0; load average `0.94, 0.56, 0.37` at
  22:56:39Z.
- **Step 10**, by hand at 22:57:25Z with `HUB_TAG` exported: the script's output ended after step 9 and the
  old container was found `Exited (143)` from step 5's stop. `up -d --wait anchor-umami` printed
  `Started`, `Waiting`, `Healthy`. The container runs
  `ghcr.io/umami-software/umami:3.4.0@sha256:85909afc45bdcda1917394594a087421fdbb05610fded0fa9f6fb861abb2f367`,
  `healthy`, started 22:57:25Z; `Applying migration` lines in its log `0`; heartbeat `{"ok":true}`; the
  last migration `26_add_api_key`; load average `0.45, 0.49, 0.36`. **Analytics was dark from 22:56:35Z
  to 22:57:25Z, 50 seconds.**
- **Step 11**, still through Caddy. From the workstation, `/api/heartbeat` answered 200 `{"ok":true}` and
  `/script.js` 200, 4773 bytes, each `via: 1.1 Caddy`. The Operator signed in at
  `https://analytics.cuatro.dev` and saw the history back to 2026-08-17, then loaded `https://cuatro.dev`
  in a private window and scrolled to the Suite Directory. On the box at 23:36:02Z: estate events after
  `FROZE` by type `1 3` and `2 1` (three page views, one custom event); the old store after `FROZE` `0`;
  Traefik on 8443 answered the analytics heartbeat 200; load average `0.94, 0.47, 0.32`.
- **Step 12**: the probe loop ran from 23:36:32Z to 23:38:07Z, 50 lines. The rule was added to ruleset
  `518ad07108bc402fa36ad71fe1e76862` at **`MOVED=2026-09-30T23:36:34Z`**: rule
  **`71197cf5c82d48ca80bddc5d5a89d23a`**, "Story 4-7: analytics.cuatro.dev to Traefik on 8443", `true`
  and `[]`. At 23:36:46Z `script.js` answered `HEAD` 200 with no `via` line, and the heartbeat 200 with
  none. On the box at 23:36:41Z: load average `0.97, 0.54, 0.35`, and Traefik's `ESTABLISHED` count 49.
- **Step 13**, 23:38:27Z: the 50 probe lines counted `200 200` alone. The Operator signed in again through
  the new path and loaded `https://cuatro.dev` in a new private window. On the box at 23:51:55Z: estate
  events after `MOVED` by type `1 4` and `2 1`; the old store after `FROZE` still `0`; `website_event`
  totals 97 in the estate `umami` and 88 in `anchor-db`; `pg_stat_activity` for `umami` 6, against the
  role's limit of 25; load average `0.29, 0.35, 0.32`; the container `healthy` on the 3.4.0 digest.

Rollbacks R1 and R2 were not needed and not run, so R2's dump of the estate `umami` did not apply.
`/home/deploy/pg-move` holds `umami.dump` (68577 bytes), `umami-rollback.yml`, `FROZE` and `migrate.log`,
kept until Story 4.11. `anchor-db` and Caddy's `analytics.cuatro.dev` block remain, unreached, until Story
4.11.

### Later rollouts

**Written 2026-12-18 (re-entry step 3b, U1) for 3.5.1 and every later release. Not rehearsed:** the
blocks below ran on the workstation against stand-ins for `docker` and `git`, and step 2's `config` reads
ran on Docker Compose 5.8.1 against a scratch copy of `docker-compose.yml`; what the engine, Umami and the
box print is untested. Steps 4 and 5 follow § The sequence's steps 9 and 10, which ran (§ Umami move run,
2026-09-30). A release reaches the box as one commit that moves both image lines in
`docker-compose.yml`, then this section, run by hand once `main` carries that commit, since the Deploy
rolls `anchor-app` alone. It is a recreate, not a `docker rollout`: `up -d --wait anchor-umami` is what
the box has run for this service, and beacons sent while it restarts are lost (50 seconds at the move).
From that commit's merge until step 5, nothing runs `up` for `anchor-umami`: a plain `$C up -d` would
start the new release before its migration (AD-23). **Amended 2026-12-21 (re-entry step 3c):** steps 1 to 6 and the rollback ran on the box on
2026-12-20 and 2026-12-21 (§ Umami rollout run, 2026-12-20); step 6's page-view block has since changed to stop without a page view, and
that block has run off the box only, as the dated line beside it records.

**The first release reading, 3.5.1's**, taken in Umami's source at v3.4.0 and v3.5.1 on 2026-12-18, of the
kind step 7 records for each later release: migration `27_add_error_tracking` only adds three tables;
startup refuses an empty or placeholder `APP_SECRET`; and two-factor needs `TWO_FACTOR_ENCRYPTION_KEY` to
hold 64 hex digits, after which an enrolled account is asked for a code at every sign-in.

**Preconditions**:

- `main` carries the commit that moves the pin, and its Deploy ran, so the box's checkout names the new
  release (step 2 reads it).
- The release was read before that commit, as above: its new migrations only add (§ Migration
  discipline, item 2), since the previous release serves the new schema between steps 4 and 5 and again
  after the rollback; it still pools node-postgres's default of ten (§ The budget); and any variable it
  newly requires is passed by that commit in the service's `environment:` list, since the service reads
  no `env_file`, set in `.env.production`, and counted by name in step 2, as the key is.
- The Operator is at hand for step 6, with the admin password and an authenticator app.

On the box as `deploy`, from a file, never piped into `ssh` (`up` would read the rest of a piped script as
its input). Steps 1 to 5 run as one file or one file each, and every file starts with these lines, the
first of which every stop below relies on:

```bash
set -euo pipefail
cd /home/deploy/cuatro-portfolio
export HUB_TAG="$(git rev-parse HEAD)"
C='docker compose --env-file .env.production'
NEW="$($C config --images anchor-umami)"
W=/home/deploy/umami-rollout
```

1. **Give the server its two-factor key**, generated on the box and never printed, once:
   ```bash
   if grep -q '^UMAMI_TWO_FACTOR_ENCRYPTION_KEY=' .env.production; then echo 'already set'; else
     K="$(openssl rand -hex 32)"; { echo; echo "UMAMI_TWO_FACTOR_ENCRYPTION_KEY=$K"; } >> .env.production; unset K
   fi
   grep -c '^UMAMI_TWO_FACTOR_ENCRYPTION_KEY=[0-9a-f]\{64\}$' .env.production
   ```
   Nothing the first time and `already set` after it, then `1`. The leading `echo` keeps the line its own
   if the file ends without a newline; `openssl` made the estate's passwords on this box (§ Placement run,
   2026-09-30). Then the Operator files a copy in the password manager by hand, from a read-only view
   (`nano -v .env.production`) with the value selected in the terminal, never through a command that
   prints it. Never replace or remove the line once anyone has enrolled: each enrolled secret is encrypted
   with it, so a lost key strands every enrollment. **Amended 2026-12-21:** the admin account enrolled under the
   key on 2026-12-20 (§ Umami rollout run, 2026-12-20), so from then on a missing line is a lost key: bring it
   back from the password manager into `.env.production` before this block, which would otherwise write a new one.
2. **Read what the rollout stands on, and write its rollback.** The file stops at the first check that
   fails, before anything changes:
   ```bash
   D="($(date -u +%F)|$(date -u -d yesterday +%F))"
   tail -n 1 /home/deploy/backups/estate-postgres/backup.log | sed -E 's/ (tables|rows|bytes)=[^ ]*//g' | grep -E "^postgres-backup ts=${D}T.* exit=0$"
   echo "$NEW"; grep -cxF "    image: $NEW" docker-compose.yml
   S="$($C ps -q anchor-umami)"; OLD="$(docker inspect -f '{{.Config.Image}}' "$S")"
   docker inspect -f '{{.State.Status}} {{.State.Health.Status}}' "$S" | grep -x 'running healthy'
   [ "$OLD" != "$NEW" ] || { echo "anchor-umami already runs $NEW"; exit 1; }
   grep -c '^UMAMI_APP_SECRET=.' .env.production
   grep -c '^UMAMI_TWO_FACTOR_ENCRYPTION_KEY=[0-9a-f]\{64\}$' .env.production
   install -d -m 700 "$W"; printf 'services:\n  anchor-umami:\n    image: %s\n' "$OLD" > "$W/rollback.yml"
   $C -f docker-compose.yml -f "$W/rollback.yml" config --images anchor-umami
   uptime
   ```
   The last night's line of `ops/postgres-backup.md`'s dump, its counts left out as `ops/tracker-cutover.md`
   § What the tracker runs, read 2026-12-18 reads it, its `ts=` today's or yesterday's UTC date and ending
   `exit=0`; the new reference and `2`, one per service; `running healthy`; `1` and `1`, `UMAMI_APP_SECRET`
   and the key by count, so no value is printed, and a `1` from each count line a later release adds beside
   the key's, one per variable it newly requires; the reference the rollback runs, the running server's;
   the load average. A `0` for `UMAMI_APP_SECRET` stops
   the file, since the release refuses an empty or placeholder value at startup: the Operator sets the
   value by hand in an editor (one from `openssl rand -hex 32`), which signs every session out once, and
   runs the file again.
3. **Pull ahead of the window**: `$C pull anchor-umami`, which reports the image, by its reference, `Pulled`
   (corrected 2026-12-21: the box's Compose names the image, not the service, § Umami rollout run,
   2026-12-20). The migration runs the same reference.
4. **Migrate, before the server starts** (AD-23): `$C --profile migrate run --rm anchor-umami-migrate`.
   For 3.5.1 it applies `27_add_error_tracking` and ends `All migrations have been successfully
   applied.`; a release with no migration prints `No pending migrations to apply.` A failure stops the
   file here with the previous release still serving: bring the error back before anything else.
5. **Recreate the server, and verify it.** Analytics is dark from compose's `Recreate` to its `Healthy`:
   ```bash
   $C up -d --wait --wait-timeout 300 anchor-umami
   date -u +%FT%TZ | tee "$W/ROLLED"
   S="$($C ps -q anchor-umami)"
   docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' "$S" | grep -xF "$NEW healthy"
   docker logs "$S" 2>&1 | grep -ci migrat || true
   docker logs "$S" 2>&1 | grep -c 'Database connection successful'
   docker exec "$S" curl -fsS http://127.0.0.1:3000/api/heartbeat; echo
   docker exec "$S" node -e 'console.log((process.env.TWO_FACTOR_ENCRYPTION_KEY || "").length)'
   docker exec postgres-estate-postgres-1 psql -U umami -d umami -Atc "select max(migration_name) from _prisma_migrations"
   uptime
   ```
   `Healthy`; the time, kept as `ROLLED`; the new reference and `healthy`; `0`, no migration on boot; `1`,
   the boot reached its database (`check-db.js` prints that line once it does, and exits the boot when it
   cannot); `{"ok":true}`; `64`, the key's length and never its value; the last migration (for 3.5.1,
   `27_add_error_tracking`); the load average. A failure from here on, the 300 seconds of `--wait-timeout`
   running out included, is the rollback below.
6. **The Operator, in a browser**, first confirming that the key's copy from step 1 is filed in the
   password manager. Sign in at `https://analytics.cuatro.dev` and see the history back to 2026-08-17; if
   Umami asks for a new password, set one and file it in the password manager. Sign out and in again: a
   wrong code is refused and the authenticator's right one accepted. If the account is not enrolled,
   enroll it in Settings, Security, file the backup codes in the password manager, never on the box or in
   this repository, and repeat that check; if no code is asked after enrollment, stop and bring it back. A
   lost authenticator signs in with a backup code; a lost key comes back from the password manager into
   `.env.production` before the server next starts. Then load `https://cuatro.dev` in a fresh browser that sends
   the beacon, and scroll to the Suite Directory (corrected 2026-12-21: no beacon from the Operator's private
   window reached the server on 2026-12-20, and a fresh headless Playwright visit with a desktop user agent landed
   both, § Umami rollout run, 2026-12-20). On the box, after the lines above:
   ```bash
   docker exec postgres-estate-postgres-1 psql -U umami -d umami -Atc "select event_type||' '||count(*) from website_event where created_at > '$(cat "$W/ROLLED")' group by event_type order by 1" | awk '{ print } $1 == 1 { v = 1 } END { exit !v }'
   uptime
   ```
   A `1` line and a `2` line, each counting one or more: the fresh page view and its `suite-reach` reached
   the new server; then the load average. Without a `1` line the file stops before its `uptime`: no page view
   was written since `ROLLED` (corrected 2026-12-21, re-entry step 3c: until then the block printed what came
   back and went on). That stop is a failure, and so the rollback below, only once the visit's two
   `POST /api/send` answered 200; a visit that sent no `POST /api/send` is repeated, and one answered other
   than 200 is brought back before anything else. The `2` line is read, not checked: a page view without its
   `suite-reach` passes the stop and is brought back before step 7. **Rehearsed 2026-12-21
   (re-entry step 3c), off the box:** this block, cut from this file by script, on a throwaway
   `postgres:18.7-trixie` (`sha256:5bf055c7e002b432aea71501b03b09c53097f68e4456a87529efb48637fae579`) with a
   stand-in `website_event`, its `docker exec` mapped to the throwaway: a page
   view and a `suite-reach` after `ROLLED`, `1 1`, `2 1` and the load average, exit 0, at 21:48:18Z; no event,
   nothing, at 21:48:19Z, and only a `suite-reach`, `2 1`, at 21:48:20Z, each exit 1 before `uptime`.
7. **Record** under an "Umami rollout run" heading with the date, after this section: the release's
   reading, as 3.5.1's above; `main`'s full sha and its Deploy run, naming each workflow read on that sha;
   `OLD`, `NEW` and `ROLLED`; each step's output as printed; that the sign-in worked, the second factor
   held (or was enrolled this run) and the key's copy is filed, never a code or a backup code; step 6's
   counts; and each `uptime`. A password prompt is reported to the orchestrating session for the private
   findings file, never written here. Then dated amendments: the release and digest in
   `ops/routing-inventory.md` § Every hostname in the zone (the `analytics.cuatro.dev` row) and § Image
   identity, and in `ops/estate.md` § Disposition of every application (Umami's paragraph); the release's
   reading in § The budget's `umami` row and § Migration discipline item 3 here, which still name
   3.4.0's; a row for the key in `ops/routing-inventory.md` § Live credentials, naming where it lives
   (`.env.production` and the password manager); and in `ops/postgres-backup.md` § Restoring for real,
   that a restored `umami` needs the same key for its enrolled accounts.

**Rollback**, from step 5 on; before it the previous release still serves, and a migration that ran
stays, since it only added. After the lines above:

```bash
$C -f docker-compose.yml -f "$W/rollback.yml" up -d --wait --wait-timeout 300 anchor-umami
S="$($C ps -q anchor-umami)"
docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' "$S"
docker exec "$S" curl -fsS http://127.0.0.1:3000/api/heartbeat; echo
docker exec "$S" node -e 'console.log((process.env.TWO_FACTOR_ENCRYPTION_KEY || "").length)'
```

`Healthy`; the reference step 2 wrote into the override, and `healthy`; `{"ok":true}`; `64`. The override
changes the image alone, so the server keeps its environment, the two-factor key included, which 3.4.0
reads too. If the override's `up` fails, stop: write nothing to `umami`, keep `$W`, and bring the error
back. Until the retry, every `up` of `anchor-umami` runs through the override: a plain `$C up` moves it
forward again. Never `down -v`, `dropdb` or a write against `umami`; the retry's step 4 prints
`No pending migrations to apply.` Record the rollback as step 7 does.

### Umami rollout run, 2026-12-20

**Observed 2026-12-20 and 2026-12-21 on the box as `deploy` (re-entry step 3d), run by the orchestrator with
the Operator present; the Operator did the sign-ins and the first attempt's page-view load, and the orchestrator
ran the two Playwright visits.** Each step ran as a file of its own, cut by script from
this section as `main` carries it, compared with it line by line, copied to `/home/deploy` and removed after it
ran.
Preconditions: `main` at `571b7873684f11cfb6681bfd40e9f7d0a4b6a228` (PR #108's merge), the box checkout on that
sha (read 2026-12-20T16:28:21Z), and on that sha `Deploy` run 50648263743 success (`gate`, `image / hub` and
`deploy` success, `report` skipped); `CI` run 50648263701 success,
its nine jobs, `traefik-routes` and `provider-swap` among them, each success; `Image (tracker)` run 50648263650,
`Image (tournament)` run 50648263673, `Image (finance)` run 50648263746 and `Lighthouse CI` run 50648263675, each
success; and `Registry verification` run 50648263603 (`push`) failure, then run 50648832874
(`workflow_dispatch`) success, the cause and the re-run recorded in `ops/registry-verification.md` § Pending
Operator actions, action 6, and § Observed runs, run 10 (on `dev` at `e84da79`). The release's reading is
3.5.1's above.

- **The references.** `OLD`
  `ghcr.io/umami-software/umami:3.4.0@sha256:85909afc45bdcda1917394594a087421fdbb05610fded0fa9f6fb861abb2f367`;
  `NEW`
  `ghcr.io/umami-software/umami:3.5.1@sha256:3a7d6bc4a873db874c0674fd38cddb2507d416dc7beccacd19e2d196d02222a0`.
- **Step 1**, 16:31:44Z: `1`. The key's value was never printed; the Operator filed its copy in the password
  manager from `nano -v` in their own terminal, before step 6.
- **Step 2**, 16:31:57Z: the night's line, its counts left out,
  ```
  postgres-backup ts=2026-12-20T03:15:28Z databases=4 dumps=ok offsite=ok-fcd9de04 forget=ok check=ok roundtrip=sha256-match restore=verified prune=removed-12-aged-over-14-whole-days exit=0
  ```
  then `NEW` and `2`; `running healthy`; `1` and `1`; `OLD` through the override; load average `1.99, 1.18, 0.62`. **The fifteen-minute figure was over the 0.60 gate**
  (`ops/capacity-threshold.md`): `cs-tracker` had been rolled to `cs-tracker-app-13` at about 16:31Z by work
  outside this run, which the Operator said had finished. Nothing was pulled until the load read
  `0.65, 0.90, 0.58` at 16:33:48Z.
- **Step 3**, 16:34:08Z to 16:34:33Z: 287 lines of layer progress, from
  `Image ghcr.io/umami-software/umami:3.5.1@sha256:3a7d6bc4... Pulling` to the same reference `Pulled`, exit 0.
  Compose names the image, not the service: step 3's text above is corrected. The load average after it,
  `0.98, 0.95, 0.61`, held the migration until `0.64, 0.87, 0.59` at 16:35:03Z.
- **Step 4**, 16:35:14Z: `Applying migration` for `27_add_error_tracking`, then
  `All migrations have been successfully applied.`, exit 0, with 3.4.0 still serving. The run container's
  `Creating` and `Created` lines and Prisma's two opening lines, which the retry's copy shows, were lost from this
  saved copy by the overlap step 5 describes.
- **Step 5**, 16:35:34Z, at load15 `0.58`: compose's last lines `Waiting` and `Healthy` (its earlier lines were
  lost from the saved copy by an overlap of the two output streams in the workstation's capture; every later step
  merged them on the box); **`ROLLED=2026-12-20T16:35:50Z`**; `NEW` and `healthy`; `0`; `1`; `{"ok":true}`; `64`;
  `27_add_error_tracking`; load average `0.58, 0.81, 0.59`. The daemon's events: the old container's `kill` at
  16:35:34Z, the new one's `start` at 16:35:35Z and `health_status: healthy` at 16:35:50Z. **Analytics was dark
  16 seconds.**
- **Step 6, first attempt.** The Operator's account of it arrived at about 23:07Z, some six and a half hours after
  step 5: the key's copy filed; signed in, the history back to 2026-08-17; the admin account's second factor
  enrolled in Settings, Security, its backup codes filed in the password manager; signed out and in again, a wrong
  code refused and the authenticator's code accepted; then a private window loaded `https://cuatro.dev` and
  scrolled to the Suite Directory. **The box block at 23:08:31Z printed no count line**, no event of either type
  since `ROLLED`, and exits 0 regardless; load average `0.15, 0.24, 0.25`. Read-only at 23:09:13Z: no `session`
  row since `ROLLED`.
- **The rollback, at once**, 23:09:48Z: compose `Recreate` to `Healthy`; `OLD` and `healthy`; `{"ok":true}`;
  `64`. The daemon's events: `kill` 23:09:48Z, `start` 23:09:49Z, `health_status: healthy` 23:10:09Z, **21
  seconds dark**.
- **Step 6's miss, checked on 3.4.0.** From the workstation at 00:32:35Z, at the Operator's request, one fresh
  headless Chromium visit (Playwright 1.62.1 from this repository; only `*.cuatro.dev` fetched) with an ordinary
  desktop Chrome user agent, since Umami drops a user agent it reads as a bot: `https://cuatro.dev/` 200,
  `script.js` 200, and two `POST /api/send`, after the load and after the scroll, each answered 200; the count
  since the rollback's `healthy` read `1 1` and `2 1`. In Umami's source at v3.5.1, read 2026-12-21, the
  collector's schema takes every field and type the cached 3.4.0 `script.js` sends, and it refuses an address only
  under `IGNORE_IP` or `IGNORE_ASN`, neither set here. That is why the retry ran.
- **The tracker the browsers ran.** Cloudflare's edge has served one cached `script.js` since
  2026-12-20T16:24:14Z, 3.4.0's: `last-modified` 2026-09-17 and `cf-cache-status: HIT` at every read, `Age` 24376
  at 23:10Z, 29602 at 00:37Z and 31284 at 01:05:38Z, under `public, max-age=86400, must-revalidate`. This run's
  own baseline read at 16:24:12Z may have stored it. So browsers in both 3.5.1 windows were served the previous
  tracker, 3.5.1's own `script.js` was not exercised, and the edge copy expires about 2026-12-21T16:24Z.
- **The retry, with the Operator's yes**, from 00:34:39Z, every step again from its own file. Step 1
  `already set` and `1`. Step 2 the same night's line, `NEW` and `2`, `running healthy`, `1` and `1`, `OLD`, load
  average `0.26, 0.24, 0.21`. Step 3 `Pulling` and `Pulled`, nothing downloaded. Step 4
  `No pending migrations to apply.` Step 5 at load15 `0.20`: `Recreate` to `Healthy`;
  **`ROLLED=2026-12-21T00:35:42Z`**; `NEW` and `healthy`; `0`; `1`; `{"ok":true}`; `64`;
  `27_add_error_tracking`; load average `0.83, 0.36, 0.25`. The daemon's events: `kill` 00:35:26Z, `start`
  00:35:27Z, `health_status: healthy` 00:35:42Z, **16 seconds dark**. Step 6: the same Playwright visit at
  00:35:56Z, both `POST /api/send` answered 200; the box block printed `1 1` and `2 1`, load average
  `0.82, 0.40, 0.26`; and the Operator signed in again with the password and an authenticator code. The history
  and a wrong code's refusal were not checked again: the first 3.5.1 container, on the same image and database,
  had passed both.
- **What the retry shows, and what it does not.** 3.5.1 accepts a fresh browser's beacons, so the first miss most
  likely came from the private window, which sent nothing this run could see. Its traffic was not captured, and
  whether a blocker or the browser's tracking protection stopped it was not read. No other browser's beacon to
  3.5.1 was counted.
- **Two test visits** stay in production analytics, each a page view and a `suite-reach` from the Playwright
  visit, at 00:32:35Z on 3.4.0 and 00:35:56Z on 3.5.1, on 2026-12-21: leave them out of any reading.
- **Afterwards**, 00:37:23Z: every box hostname answered from the workstation as it did at 16:24Z; load average
  `0.69, 0.43, 0.28` at 00:37:35Z.

`/home/deploy/umami-rollout` keeps `rollback.yml`, naming `OLD`, and `ROLLED`.

## Rollback, whole

Before any consumer moved: `$P down -v; rm -f ops/postgres/.env`. The box is as it was. After one has
moved, roll every moved consumer back first, one by one, then the same.

## Standing triggers

**Added 2026-10-18 by Story 9-0-rehome-trigger-entries.** Each line below names a deferred-work entry that was
closed into this record, and quotes its trigger as the ledger wrote it. The closed entry in
`_bmad-output/implementation-artifacts/deferred-work.md` keeps the evidence. When a story meets a trigger, it does
the work the line names or brings it to the Operator.

- **DW-316**, 2026-10-18. Trigger: "that change, or a lost day of events." ("That change" is the next change to
  `anchor-umami`, likely the next Umami pin bump.) The work: point the healthcheck at a route that reads the
  database, or add a second check that does. Prove it red with the database paused, as § Moving Umami's
  "heartbeat with the database paused" block did. Make `UMAMI_DB_PASSWORD` required (`${UMAMI_DB_PASSWORD:?}`)
  rather than defaulted.

## Pending Operator actions

| # | Action | Note | Completed (UTC) |
|---|---|---|---|
| 1 | **Merge the commit carrying `ops/postgres/` into `main`** and let the Deploy run | The box checkout is `main`; nothing here reaches the box another way. PR #88 merged `dev` as `f9ea578`; Deploy run 36779534561 succeeded; the box checkout read `f9ea578` | 2026-09-30T21:27Z |
| 2 | **Confirm or overrule the decisions above**: PostgreSQL `18.6-trixie`, a stack beside the Anchor's, `max_connections=100` and the budget, `umami` keeping its name, finance included, the tournament staying on Supabase, and no move before Story 4.5 | The spec's Design Notes carry the reasoning. The Operator was present for the placement on 2026-09-30 and overruled nothing; an explicit word is awaited, so the row stays open. **2026-10-01:** the Operator's word, given before Story 4-11's retirement run, "We can do whatever you recommend for each item", recorded as confirmation of every decision as written | 2026-10-01 |
| 3 | **Run § The placement, steps 1 to 5** | Nothing moves; only a fourth Postgres starts. Done: § Placement run, 2026-09-30 | 2026-09-30T22:16:07Z |
| 4 | **Confirm or overrule Story 4-7's decisions** in § Moving Umami: 3.4.0 by release and digest, the freeze, data before hostname, the override-file rollback, the page views written after step 10 not carried back by R2 (kept in `umami-after-r2.dump` only), the runbook here | The Story 4-7 spec's Design Notes carry the reasoning. The Operator was present for the move on 2026-09-30 and overruled nothing; an explicit word is awaited, so the row stays open. **2026-10-01:** the Operator's word, given before Story 4-11's retirement run, "We can do whatever you recommend for each item", recorded as confirmation of every decision as written | 2026-10-01 |
| 5 | **Merge the commit carrying Story 4-7 into `main`** and let the Deploy run | It rolls the Hub alone; the running Umami is untouched until § Moving Umami step 5. Done by PR #88, merged as `f9ea578`, which includes `6bb4c14` and `ec9d76e`; Deploy run 36779534561 | 2026-09-30T21:27Z |
| 6 | **Run § Moving Umami steps 1 to 14**, after action 3 here and `ops/postgres-backup.md` § Install and first run; steps 12 and 13 also after `ops/traefik-cutover.md` actions 1 to 4 and the Origin Rules token | Step 14 amends `ops/routing-inventory.md`. Done: § Umami move run, 2026-09-30, after a first attempt that failed at step 9 on the missing `HUB_TAG` and a retry from step 3 | 2026-09-30T23:51:55Z |

**Maintaining this file.** When an action is performed, replace its cell with the ISO 8601 UTC date and
leave the row in place.
