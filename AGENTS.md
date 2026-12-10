<!-- bmad:context -->
<!-- Verified 2026-10-01 against a9bc0d7. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## cuatro-portfolio

The Anchor of the Cuatro Ecosystem: the portfolio at cuatro.dev, plus the contracts in
`contracts/`, published at `https://cuatro.dev/contracts/`: the design token contract, which a
second application, `cs-tracker`, renders, and the App Registry the Hub's Suite Directory reads.
Next.js 16 / React 19 / TypeScript, Sass, pnpm, Turborepo 2.10.13, Vitest, Playwright, on one
Hostinger KVM 2 box (`deploy@177.7.52.248`) behind Traefik. A Turborepo of four workspaces under
`apps/`: `hub` (the portfolio), `tracker` (merged from `cuatro-tracker`, serving `tracker.cuatro.dev`
since the cutover of 2026-09-29), `tournament` (merged from `cs-tournament`, with a Go worker in
`apps/tournament/worker/` that Turborepo never runs, serving `tournament.cuatro.dev` since the
placement of 2026-09-30) and `finance` (merged from `cuatro-finance`, imaged in CI and placed nowhere).
The contracts, `packages/`, `ops/`, the browser suite and every gate's configuration stay at the root.
Planning artifacts are in `_bmad-output/planning-artifacts/`; how the estate actually runs is in `ops/`.

## Policy

- Every CI gate is blocking. Never downgrade a gate to a warning, skip one, or mark a check
  `continue-on-error` to get a story green. There is one environment and no staging, so CI is
  the only gate before production (AD-21).
- cuatro.dev deploys from `main` on every push that changes more than Markdown. Every change
  leaves a working system (AD-20, NFR-2).
- Never add third-party analytics, a tag manager, or a session recorder. Measurement is
  first-party self-hosted Umami only (NFR-8).
- Commit messages are a subject line only: no body, no `Co-Authored-By` trailer.
- Never use an em-dash, an en-dash, a double-dash standing in for a dash, or an emoji in any
  prose, comment, commit subject, or documentation written here. Use a comma, a colon,
  parentheses, or two sentences. CLI flags and CSS custom properties keep their dashes.
- Every story spec records the independent verifier's verdict, a clean pass included, or says no
  independent verifier ran. A spec silent on it reads the same as one never verified.

## Where things are

- Architecture invariants AD-1 to AD-26:
  `_bmad-output/planning-artifacts/architecture/architecture-cuatro-portfolio-2026-08-15/ARCHITECTURE-SPINE.md`.
  Every story in `epics.md` names its governing AD. Read that AD before starting.
- **`ops/` holds 40 records that are the operational source of truth, not the planning
  artifacts.** Answer an operational question from there before inferring it from code:
  `routing-inventory.md` (the real routing table and the box as it stands), `estate.md` (every
  application and its disposition), `known-violations.md` (what is knowingly in breach, and what closes
  it), `tracker-cutover.md` and `tournament-placement.md` (how the tracker and the tournament reached the
  box, and their by-hand later rollouts), `settled-inputs-refresh.md` (AD-22's refresh before Epic 4,
  and the rebuild's topology decisions), `clerk-pricing-and-terms.md` (Clerk's refresh before Epic 5,
  and the identity plan's cost decision), `identity-issuer.md` (the Clerk issuer, each application's OIDC
  client and where its credentials live), `demo-principal.md` (the demo principal every Demo Access
  participant derives, its ownership scope and protections), `traefik-cutover.md` (Traefik and each hostname's move),
  `postgres.md` and `postgres-backup.md` (the estate Postgres, its consumers, its nightly backup),
  `cs-tracker-cutover.md`, `caddy-retirement.md` (the old topology's removal, § Retirement run is the
  end state), `capacity-threshold.md`, `contract-serving.md`,
  `cs-tracker-token-adoption.md`, `rendered-output-harness.md`, `monitoring.md`,
  `backup-digital-library.md`, `bot-mitigation.md`, `asset-budget.md` (what the build actually ships,
  weighed), `restyle-floor.md` (Epic 8's floor: each restyled application's floor, stack and family, its
  restyle record and measured floor, SM-12 per application, and the Operator's rows R1 onward), `registry-schema.md` (the App Registry's shape and its blocking gate),
  `registry-verification.md` (the scheduled check of every entry), `registry-inputs.md` (how the
  Registry's values were first chosen, frozen 2026-09-24: `contracts/registry.json` is the only
  source of Registry values).
- `ops/traefik/` and `ops/postgres/` are the estate's proxy and Postgres stacks (compose projects
  `traefik` and `postgres`), started by hand from their runbooks and never by the Deploy. The box after
  Epic 4: `traefik-ingress-1` alone on 80 and 443 (dashboard on loopback 8081), the Origin CA pair in
  volume `traefik-origin-ca`, no Cloudflare Origin Rule; Caddy and the three old Postgres stores are
  gone; `postgres-estate-postgres-1` holds Umami, the tracker and `cs-tracker`, dumped to R2 nightly at
  03:15Z. The tracker's Redis and qBittorrent still run in the old `cuatro-tracker` project (DW-306):
  never run `docker compose up` in `/home/deploy/cuatro-tracker`, which recreates an empty Postgres and
  the old app.
- The Hub moved to `apps/hub/` in Story 3-2 (2026-09-28). A record, spec or comment written before
  then names the Hub's paths from the repository root: read `app/`, `components/`, `content/`,
  `hooks/`, `lib/`, `public/` and `next.config.js` under `apps/hub/`.
- Token contract, and the restyle specification the Hub was rebuilt against in Epic 2:
  `_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/DESIGN.md` and
  `RESTYLE-SPEC.md` beside it.
- The seven-step SCSS migration in `DESIGN.md` is finished and does not hold as written: steps
  1, 2, 5 and 7 shipped as stories `1-17`, `1-18`, `2-20` and `2-22`, step 3 went into `2-31`,
  step 4 became `2-34`'s gate, and step 6 (`2-21`) was deleted. Before acting on any
  migration-step wording, read `_bmad-output/planning-artifacts/sprint-change-proposal-2026-08-15.md` § 7.3.

## Running and verifying

- `pnpm` is not on PATH on this host. Prefix every command with `corepack`, as in
  `corepack pnpm typecheck`. The root keeps `test`, `typecheck`, `test:e2e` and the contract
  generators, and has no `build` (DW-259): build the Hub with `corepack pnpm --filter hub build`, and
  run its `start` and `dev` the same way.
- The root `tsc` and Vitest exclude `apps/finance`, `apps/tracker` and `apps/tournament`. Each runs
  its own, `corepack pnpm --filter <finance|tracker|tournament> typecheck` and `test`, as `ci.yml`'s
  `test` job does. The tracker's suite needs a Redis on `localhost:6379`; the tournament's runs
  `python3`; its Go worker runs `go vet ./... && go test ./...` in `apps/tournament/worker/`.
- turbo spawns `pnpm` itself, so `corepack pnpm turbo ...` fails here with "Unable to find package
  manager binary": run `corepack enable --install-directory <dir> pnpm` once with `<dir>` outside the
  repository, such as the session's scratchpad (it writes six `pnpm` and `pnpx` shims that nothing
  ignores, DW-255), put `<dir>` first on PATH, then `pnpm turbo run test -- --run`. A task that
  resolves to no script exits 0 with "No tasks were executed", so CI invokes the scripts directly and
  never gates through turbo (DW-252).
- `corepack pnpm test` starts Vitest in watch mode and never exits. Always pass `--run`. The
  full suite is 1845 tests across 75 files in roughly 100 seconds on this host, so run all of it.
  Measured 2026-10-01 at `a9bc0d7`; treat the figure as a rough expectation, never as a number to
  assert on.
- On this host the seven suites under `ops/__tests__/` whose cases spawn WSL's bash, `deploy-remote`,
  `library-backup`, `tracker-backup`, `postgres-backup`, `postgres-init`, `tournament-backup` and
  `demo-reset` (`.test.ts`), sometimes fail a case after about 30 seconds with empty output and pass on the
  next run (DW-135), all seven in one run on 2026-10-03. Re-run those files before debugging such a failure; CI
  runs a native bash and never sees it.
- The workstation's Git Bash has no `jq`: parse JSON with `node -e`. A WebSocket upgrade probe with
  `curl` needs `--http1.1`, or it answers 400 instead of 101.
- The workstation's own `ssh` holds no key the box accepts: reach it as `wsl -d Ubuntu-22.04 ssh
  deploy@177.7.52.248`. Through `wsl.exe`, double quotes inside the remote command are mangled (a `"$f"`
  arrives empty), and Git Bash rewrites a `/home/...` argument into a Windows path unless
  `MSYS_NO_PATHCONV=1` is set. Give the remote side a command with no inner quotes, or a script file on the
  box (2026-10-03, `ops/identity-issuer.md` § Issuer run, step 11).
- Every compose command against `docker-compose.yml`, on the box or here, needs `HUB_TAG` exported
  first (the Hub's image line refuses an unset tag, DW-310). Use `ops/tracker-cutover.md`'s form:
  `export HUB_TAG="$(git rev-parse HEAD)"`, then `docker compose --env-file .env.production`.
- A runbook's box block runs from a file on the box under `set -euo pipefail`, so it stops at its
  first failing command. Never pipe a script into `ssh` over stdin: `docker compose up` and
  `docker rollout` read the remaining lines and the script silently ends early. A helper block names
  only tools the workstation has, and is rehearsed in the transport the run will use.
- There is no lint gate and no working lint command: the script is misspelled `linkg`, and
  `next lint` was removed in Next 16, so `corepack pnpm linkg` fails too. Do not put lint in
  an acceptance criterion, and do not add an `eslint` invocation to CI, until a story lands a
  flat `eslint.config.mjs`.
- Lighthouse CI runs outside `ci.yml` and asserts accessibility at 0.95, best practices and
  SEO at 0.9, so a regression no unit test covers still fails the build. Performance is
  commented out in `.lighthouserc.js`.
- The rendered-output suite runs only inside `mcr.microsoft.com/playwright:v1.62.1-noble`, never on
  this host: glyph rasterization is not portable, so a host run fails and a baseline written here
  fails CI. From the repository root, the first `-v` naming this checkout:
  `docker run --rm --ipc=host -v C:/CuatroEcosystem/cuatro-portfolio:/w -v pw-node-modules:/w/node_modules -v pw-next:/w/apps/hub/.next -w /w -e CI=1 mcr.microsoft.com/playwright:v1.62.1-noble bash -lc "corepack enable && pnpm install --frozen-lockfile && pnpm test:e2e"`.
  Regenerate a baseline with `pnpm run test:e2e:update` in that command, only in the cases
  `ops/rendered-output-harness.md` § Regenerating the baseline allows, and record the new sha256
  in its table. A change under the per-pixel threshold makes that run write nothing; the same
  section gives the forced form.
- `corepack pnpm --filter hub build` runs `packages/contracts-serve/publish.mjs` first, which copies
  `contracts/` into the generated, never committed `apps/hub/public/contracts/`. Editing that copy
  changes nothing.

## Conventions that differ from defaults

- `--token-*` (semantic) and Tailwind's `--color-*` are separate namespaces. The same name
  must never appear on both sides of a `var()`. A self-reference survives only by cascade
  accident and dies when a bundler flattens it (AD-14).
- Creating or editing `contracts/`? It is the published surface: no `.ts`, `.js`, `.tsx`,
  `.jsx`, `.mjs`, or `.cjs` under it, ever. Generators and schema tooling go in `packages/`,
  which is never published (AD-1). `contracts/registry.json` and
  `contracts/registry.schema.json` are the only hand-authored files there (AD-4); everything
  else is generated (`tokens:build`, `fonts:prepare`, `fonts:build`), so the next generation
  overwrites a hand edit, and the `tokens-contract` and `fonts-contract` drift jobs fail one made to
  a generated stylesheet.
- A consumer's vendored contract folder is named `cuatro-contracts/` exactly. The scheduled
  Registry verification locates each adopter's tokens by that fixed path (AD-14, AD-16).
- Name a new component stylesheet for its component in PascalCase, beside the component, as
  in `WorkTimeline.scss`. The lowercase `celeste.scss` is 2023 legacy; do not copy it, and do
  not rename it in an unrelated story.
- Story 2-22 deleted the Story 1-18 alias layer and the Operator's ruling of 2026-09-24 deleted
  `--hero-height` (DW-122): `apps/hub/app/app.scss` declares no custom property of its own, and every
  stylesheet names contract roles directly. A family role carries no
  weight: a call site that wants the display face at its heaviest sets `font-weight: var(--w-black)`
  beside `font-family: var(--f-display)`. `apps/hub/app/__tests__/anchor-contract.test.ts` refuses an
  old name.

## Known pitfalls

- `cs-tracker` has no CI at all, a stated limit the Operator accepted on 2026-09-24 (DW-14), and
  `mix precommit` builds no image, so a change to how it builds is not built the way production
  builds it until the deploy runs. Its token contract test asserts against the text of
  `assets/css/app.css` rather than rendered output, so a regression that leaves the source text
  untouched ships green. Re-run `ops/cs-tracker-adoption-probe.mjs` by hand after touching either
  side.
- **Piping a string from PowerShell into a native command or `wsl` appends CRLF.** Anything
  that treats `\r` as data then breaks in ways that read as a wrong value rather than an
  encoding fault: an OpenSSH private key becomes unparseable, a bash heredoc gets `\r` on
  every line, and `gpg --passphrase-fd 0` strips the `\n` but keeps the `\r`, so a correct
  passphrase fails. All three happened on 2026-08-27. Use `cmd /c "prog < file"` for
  byte-exact stdin, or strip it on the far side with `tr -d '\r'`.
- A failed Deploy run opens a GitHub issue, but nothing notices a deploy that never runs.
  Deploys go over SSH from `.github/workflows/deploy.yml` as the `deploy` user, and that
  pipeline was broken for twelve days unnoticed, because nothing merges to `main` often enough
  to expose it. If a change is green in CI but absent from the site, check the Deploy workflow
  before debugging code. Diagnosis and repair commands are in `ops/contract-serving.md`.
- A story that moves the host changes the three secrets `deploy.yml` reads together:
  `SERVER_HOST`, `SERVER_USER` and `SSH_PRIVATE_KEY`. Audit all three against the new box, never
  one; Story 1-21 repointed `SERVER_HOST` alone, and that is the twelve days above.
- A push to `main` rolls the Hub alone: `deploy.yml` builds `ghcr.io/luigiespinosa/hub:<sha>` by
  calling `image.yml` (context the repository root), then runs `ops/deploy-remote.sh`, which pulls
  that tag and rolls `anchor-app` with `docker-rollout` v0.14, never building; `docker-compose.yml`
  declares no `build:` and refuses to start without `HUB_TAG`. The tracker and the
  tournament sit behind compose profiles no deploy starts and roll by hand from their runbooks until
  DW-275 wires them in, and the tournament's Supabase store has no migration step, so a new file under
  `apps/tournament/supabase/migrations` reaches it by hand only (DW-291). KV-1's Anchor half retired
  2026-09-29T20:41:37Z; its `list-wheel` half, which Story 4-3 left open, stays open until DW-308 closes (`ops/known-violations.md`).
- `ops/deploy-remote.sh` is the deploy key's forced command, so the box runs the checkout's copy and a
  change to it first runs one deploy late (DW-264): keep the sha the last word of the workflow's
  command string, and never move the file.
- `image-finance.yml`, `image-tracker.yml` and `image-tournament.yml` build on every push, `main`
  included, and `image.yml` on every push but `main`. None is a required check on `main`, so a red
  image merges unnoticed: read them on the pushed sha before a merge. Image (tracker) has failed on a
  transient `next/font` Google Fonts fetch with nothing under `apps/tracker` changed; re-run it before
  debugging.
- Traefik on the box bind-mounts `ops/traefik/traefik.yml` and `ops/traefik/dynamic/` from the checkout
  the deploy resets to `main`, so a merged routing change goes live at the next deploy. The `traefik-routes`
  job in `ci.yml` starts Traefik first (Story 9-21, DW-299): `ops/traefik-routes.sh` probes every router
  against whoami stand-ins and holds the expected answers, so a router, upstream or header change edits that
  script in the same commit, and `ops/__tests__/traefik-routes.test.ts` fails a router or upstream it does not
  name. Run it locally with `bash ops/traefik-routes.sh` (Docker). It is not one of `main`'s required checks
  unless the Operator rules it in, so read it on the pushed sha. Caddy and its Caddyfile are gone; read
  `ops/routing-inventory.md`, never a dated Caddy section, for the routing table.
- Adding an application to `deploy.yml` trips the Capacity Gate (AD-9), which refuses any id
  not in `placements` in `ops/capacity-gate.yml` (six today, `cs-tournament` the latest). The gate is
  open on a measured threshold (load15 0.60). Read `ops/capacity-threshold.md` before editing
  `threshold` or `status`.
- Registry 1.7.0 gives `cuatro-finance`, `cuatro-tracker` and `cs-tournament`
  `absorbed_into: cuatro-portfolio` and a `source` of this repository's `tree/main/apps/<dir>`, and the
  scheduled verification (`ops/registry-verification.md`) proves that path on `main`. Renaming or
  moving `apps/finance`, `apps/tracker` or `apps/tournament` fails it: move the entry's `source` in the
  same Registry release.
- `Body` writes the route onto `<body id>` (`Container.tsx`), and two stylesheets key on
  that id: `HomeLayout.scss` (`body[id='']`) and `celeste.scss` (`#celeste`, whose `header` rule
  hides the chrome). A route that needs different chrome takes a rule on that id, never an effect
  that mutates another component's node: Story 2-1 removed the one that did, because a mutation
  outlives a cleanup that never runs.
- Three committed listings pin the contents of `contracts/` path by path, so a file added there
  fails all three at once and none of the failures says "a file was added":
  `packages/tokens/__tests__/tokens-contract.test.ts`,
  `packages/fonts/__tests__/fonts-contract.test.ts` and
  `ops/__tests__/cs-tracker-adoption-probe.test.ts`. The last one also drives the vendored-copy
  comparison, whose source side is the token contract's nine paths only
  (`TOKEN_CONTRACT_PATHS`), because a Satellite fetches the Registry over HTTPS and never
  vendors it (AD-4, AD-14). `cs-tracker`'s own Elixir suite pins the same nine and cannot see
  this repository, so a tenth token-contract file is a two-repository change.
- The same shape holds for `.github/workflows/ci.yml`: **two** suites pin its job names as an
  exact set, so adding or removing a job fails both, and neither failure says "a job was added".
  They are `ops/__tests__/contract-purity.test.ts` and `ops/__tests__/registry-schema.test.ts`,
  each of which reads the file for its own gate. Update both, and give the new job its own
  wiring cases beside the module it runs rather than adding them to one of those two.
- In the Hub, two sources may name `contracts/`, and no third (the tournament's own `apps/tournament/app/globals.css`
  loads `tokens.css` and `fonts.css` since Story 8.6, the tracker's `apps/tracker/app/global.css` loads `tailwind.css`
  since R24, vendoring nothing, and each image copies `contracts/` in): `apps/hub/app/scss/_index.scss`, which loads the
  token and font stylesheets, and `apps/hub/lib/registry.ts`, which may name only
  `contracts/registry.json` and `contracts/registry.schema.json`, by relative path since the `@/`
  alias points into `apps/hub/`. `apps/hub/app/__tests__/anchor-contract.test.ts` fails a third
  source and any other `contracts/` path in the Registry module. Read Registry data through
  `apps/hub/lib/registry.ts`.
- On the 404, `usePathname()` answers `/_not-found` during the prerender and the requested path
  on the client, so `<body id>` differs across hydration and settles on whichever side ran last.
  Assert on markup both sides render identically (`.error-page`), never on that id. A chrome
  regression on one side only shows up as a timing-dependent browser test, not a clean failure.

<!-- /bmad:context -->

## Dependency automation policy

Stated here because this is where it binds (NFR-10, FR-19, AD-16). Kept outside the managed
block above so a context refresh does not replace it.

- **No automated dependency merge is enabled in any estate repository without a real test
  suite**, and a real test suite is one that exists, exercises the application's own code
  rather than tooling or scaffolding, and runs on a CI service on every push to the default
  branch. That establishes that the suite runs; it does not gate a merge on its own.
- **Enabling automation needs a fourth condition, separate from having a suite:** the suite's
  run is a required status check on the default branch, through branch protection or a
  ruleset, so a merge nobody is watching cannot land while the run is red. Observed on
  2026-08-27, that holds nowhere in the estate (this repository's `main` has required eight
  checks since 2026-09-25, DW-172, thirteen since 2026-09-30, the five image jobs added by
  Operator ruling on DW-293, and fourteen since 2026-10-06 with `provider-swap`, PS3, so the fourth
  condition now holds here, and no automation is
  enabled), and it cannot hold in the three private repositories on the current GitHub plan
  (four until `cs-tournament` was published on 2026-09-24). The definitions, the observed state
  of all ten repositories (eleven until 2026-09-26, thirteen until 2026-09-29) and the method are
  in `ops/contract-adoption.md`.
- **None is enabled here.** No Dependabot or Renovate configuration anywhere in the
  repository (fifteen file locations under the root, `.github/` and `.gitlab/`, plus a
  `renovate` key in `package.json`, all listed in `ops/contract-adoption.mjs`),
  `allow_auto_merge` off, automated security fixes off, zero bot-authored pull requests.
- **Enabling one is a recorded decision that lands in one commit with the configuration.**
  `ops/__tests__/contract-adoption.test.ts` holds the record's Anchor cell and the
  configuration present in the repository equal in both directions: a cell reading `none`
  with a configuration present fails naming the path, and a cell naming a configuration that
  is absent fails the same way. So the record's policy row (date, the required check that
  makes the merge safe, the reason) and the configuration file are one change, never two.
  The test holds the configuration files and the `package.json` key; `allow_auto_merge`,
  security fixes, bot-authored pull requests and a workflow step that merges are observed by
  the `gh api` sweep the record describes, not by the test. That commit also moves the two
  literal pins in the same suite that state today's `none` cell and empty present list.

## Process rules from retrospectives

Kept outside the managed block for the same reason (Story 9-2, 2026-10-18). The rules Build applies
itself are persistent facts in `_bmad/custom/bmad-build.toml`; these bind every agent working here.
`ops/__tests__/process-rules.test.ts` holds both places.

- **A story waiting on the Operator is not `done`** (Epic 2 action 10). A story whose remaining
  acceptance criteria are Operator checks moves to `awaiting-operator` in `sprint-status.yaml`, or its
  row carries a dated Operator override naming what was waived. A `done` row whose comment says it
  waits on the Operator is a defect in the board.
- **Cite code by symbol or test name, never by line number** (Epic 2 action 13). Name the file and
  the function, constant or test case; a citation by line number drifts with the next edit. A comment
  states a count only when a test holds that count. The existing line citations are DW-247's backfill.
- **A box step lands in the standing runbook in the same change** (Epic 5 action 51). A step a story
  makes by hand on the box is written into that application's standing runbook (its § Later rollouts)
  in the same commit, never only into the story's run section.
- **A dated row relying on CI names every workflow it read, on the full sha** (Epic 5 action 52).
  "CI green" is not evidence. Name each workflow and its conclusion on the sha the row is about: the
  image workflows (`image.yml` and `image-*.yml`) and `lighthouse.yml` run outside `ci.yml`, so a row
  naming `ci.yml` alone never read them.
- **An agent step gated on an Operator row waits for that row's dated completion** (Epic 8 action
  60). Never push, or in a Satellite open the PR, first and draft the gated work after.

## Branch model and private material

Ruled by the Operator at re-entry on 2026-12-03. Kept outside the managed block so a context refresh
does not replace it.

- `dev` is the working branch and takes reviewed commits by direct push. A BMAD build session commits
  locally and never pushes; the orchestrating session reviews the commit, then pushes it. Satellite
  work goes by pull request to that Satellite's `dev`. `main` is promoted once per epic by a pull
  request from `dev` that the Operator merges, and that merge deploys cuatro.dev.
- A security fix does not wait for its epic (ruled 2026-12-04): once it is on `dev` and green, a pull
  request from `dev` promotes it to `main`, and the Operator merges it. A fix with a box step reaches
  `main` first, because the by-hand rollouts run from the box's checkout, which the Deploy resets to `main`.
- `assets/` holds the designer's brand kit and is never committed (`.gitignore`). A story that ships
  part of it commits only the production file it serves, and a font only with its licence file;
  source files, drafts and guides stay in `assets/`, and no subagent reads the folder.
- `_bmad-output/private/` holds the re-entry assessment and the details of security findings, and is
  never committed (`.git/info/exclude`). A committed file names an unfixed security finding only as
  "pre-existing security finding, tracked privately".
