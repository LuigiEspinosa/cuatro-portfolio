---
title: Tooling setup, reviewed skills and BMAD wiring
date: 2026-12-03
type: research
status: final, approved by the Operator on 2026-12-03 with every recommendation in section 2
inputs: the cuatro-finance tooling work order of 2026-11-26 and its live wiring, the wire-bmad-build skill, BMAD 6.12.0's customize surfaces, the Claude Code settings documentation, and this session's preflight (section 7)
---

# Tooling setup: reviewed skills and BMAD wiring (2026-12-03)

Step 1 of this repository's BMAD re-entry. This work order records the decisions, the open calls the Operator rules on before anything is installed or wired, the three reviewed skill sources at the commits the cuatro-finance work order of 2026-11-26 pinned, how each BMAD workflow gets wired, what gets committed, and how it is verified. Nothing in sections 3 to 5 is applied before the Operator approves this order.

## 1. Decisions

Operator, 2026-12-03 (the re-entry's approved step plan):

- BMAD 6.12.0 is installed (`_bmad/_config/manifest.yaml`). Wire it; do not update it.
- Merge into the existing `_bmad/custom/bmad-build.toml`, keep the bmad-loop hook relay in `.claude/settings.json`, and keep `ops/__tests__/process-rules.test.ts` green: its four Build facts and the verifier line in `on_complete` stay word for word.
- jury and awwwards apply: the Hub is a public showcase surface.
- No Codex review layer: Codex's runtime on this host blocks every command it tries.
- Build sessions commit locally and never push. The orchestrating session reviews each commit and pushes it to `dev`; `main` is promoted once per epic by a pull request the Operator merges (`AGENTS.md` § Branch model and private material).

Carried from the cuatro-finance work order, adapted:

- The three reviewed sources install at project level under `.claude/skills/`, which stays git-ignored, so they are local to this machine.
- Cloudflare's security-audit runs in Guidance mode only. Its full audit mode never runs on this Windows host.
- Chrome's modern web guidance is a read-only copy of its guides, never its npm CLI.
- jury and awwwards are visible to the model by name only (`skillOverrides`), so neither fires on a plain redesign request.
- The finance repository's own process facts (its push to `main`, its lint gate, its node-environment test fact, its private folder) do not carry over.

Defaults this order sets, which the Operator can overrule:

- The design facts cite this repository's own contract (`contracts/`) and UX spines by path and section rather than restating their values, because step 5 of the re-entry updates both from the brand kit. Section 4.10 names the existing wiring that restates a spine value and needs a refresh after step 5.
- This repository is public. A security finding a change does not fix reaches a committed file (a spec's triage log, `deferred-work.md`, a review) only as `pre-existing security finding, tracked privately`, with no file, route, parameter, mechanism or rating, and its details are appended under a dated heading to `_bmad-output/private/security-findings.md`, which `.git/info/exclude` keeps out of git. A finding the change fixes is described normally. Planning workflows write a security requirement only as the required behavior and its PRD id.
- Subagents never see persistent facts, so the implementer's handoff and every layer that launches a subagent carry the no-read list in their own prompt: no `.env` or `.env.*` file (`.env.example` included), and nothing under `assets/` or `_bmad-output/private/`.

## 2. Open calls

Each needed the Operator's ruling before section 3 started, and the recommendation comes first. Ruled on 2026-12-03: the Operator accepted all seven recommendations, so the accessibility lens reads `EXPERIENCE.md` § Accessibility Floor by path, jury serves the built Hub on 127.0.0.1:4400, and project-context and retrospective are wired in this step.

1. **Untrack the BMAD installer output.** Recommended: yes. Git tracks 28 files under `_bmad/`, and three of them are the team overrides in `_bmad/custom/` (`.gitignore`, `bmad-build.toml`, `config.toml`), so the installer output is 25 files, not 28: `_bmad/_config/` (4), `_bmad/scripts/` (5), `_bmad/config.toml` and `_bmad/config.user.toml` (2), and the module folders `bmad-loop`, `bmb`, `bmm`, `cis`, `core` and `tea` (14). `git rm --cached` takes them out of the index and leaves every file on disk; `.gitignore` then tracks only `_bmad/custom/` and `.claude/settings.json`. Nothing outside `_bmad/` reads them: the one tracked reference, in `ops/__tests__/process-rules.test.ts`, is to `_bmad/custom/bmad-build.toml`, which stays tracked. A fresh clone then needs `npx bmad-method install` before a BMAD workflow runs, which it already needs for `.claude/skills/`.
2. **Merge, do not stamp, `bmad-build`.** Recommended: merge. The override holds rulings a stamp would erase: the four process facts and the verifier line that `process-rules.test.ts` pins, and the oversized-spec ruling. Section 4.1 lists every change.
3. **Where jury serves the Hub.** Recommended: loopback only, port 4400, from the production build: `corepack pnpm --filter hub build`, then `corepack pnpm --filter hub start -p 4400 -H 127.0.0.1` in the background, stopped when the run ends (on this host, `taskkill /F /T /PID <pid>` for the process listening on 127.0.0.1:4400). Rehearsed on 2026-12-03 (section 7). Mockups are served with jury's own `serve.mjs`, which binds 127.0.0.1.
4. **The accessibility level of bmad-review's lens.** The PRD sets none: § 6 has no accessibility NFR. The level is set in `EXPERIENCE.md` § Accessibility Floor (WCAG 2.1 AA, exceeded on text contrast, with requirements A-1 onward), and `DESIGN.md` § Layout & Spacing adds WCAG 2.2's target size as its hit-target floor. Recommended: the lens reads that section by path and applies the level and requirements it states, so a later PRD or UX change (step 4 or 5) reaches the lens with no rewiring. The alternative is WCAG 2.2 AA now, as cuatro-finance adopted, which runs ahead of this repository's plan until step 4 or 5 records it.
5. **Upstreams that moved after review.** Recommended: install the reviewed pins as they are. The `main` branch of modern-web-guidance is now `9eb7c2884b645e85d6da1731fcaa96f5146f01a6` and that of juliobsz/skills is `65131d38dc5206b7cac77464fe98b40137d1a5fc`; neither newer commit was reviewed. security-audit's `main` is still the pin. Moving a pin is a new supply-chain review, not part of this step.
6. **Where this work order is committed.** Recommended: in commit 2, beside the overrides whose header comments cite it, so the citations resolve and `git status` is clean after commit 2. The alternative leaves it untracked for the orchestrating session to commit.
7. **Wire bmad-project-context and bmad-retrospective now.** Recommended: yes, since no later step of the re-entry wires anything: Graphify for project-context's first run (planned after the first story), and the audit fact for each epic's retrospective (section 4.9). Wiring them now changes nothing until they run.

## 3. Skills

### 3.1 What applies, and what is dropped

| Skill | Source | Applies because | Wired into |
|---|---|---|---|
| ponytail-review | plugin ponytail@ponytail | every project | build, code-review, review |
| verification-loop, agent-self-evaluation | ECC, `~/.claude/skills/` | every project | build |
| security-audit, Guidance mode | Cloudflare, pinned (3.3) | every project | build, code-review, review, architecture, retrospective |
| animate, apple-design, mobile-native, review-animations | Emil, `~/.claude/skills/` | a web UI | build, code-review, ux |
| frontend-design | plugin frontend-design | a web UI | build handoff, ux |
| dataviz | host-provided | a web UI | build handoff, ux |
| modern-web-guidance, read-only | Chrome, pinned (3.4) | a web UI | build, code-review, review, ux, architecture |
| jury | juliobsz, pinned (3.5) | a web UI | ux |
| awwwards | juliobsz, pinned (3.5) | the Hub, a public showcase surface | build handoff, ux |
| product-lens, e2e-testing, ai-regression-testing, click-path-audit, ponytail-audit | ECC and Ponytail | planning, QA, retrospectives | prd, qa, retrospective |
| Graphify, context-mode | CLI and plugin | every project | build, code-review, architecture, project-context |

Dropped, and why:

- The Codex review layer: its runtime on this host blocks every command (section 1).
- modern-web-guidance's upstream `SKILL.md` and npm CLI: as shipped, every web task runs an unpinned `@latest` package whose telemetry sends the agent's queries to Google by default, and 70 of its guides tell the agent to run that CLI.
- security-audit's full audit mode: it asks for an improvised scratch HOME (an unverified field report describes an agent on Windows 11 clearing the real user profile while building one), and on native Windows its validators reject all input.
- jury's and awwwards' unpinned `npm i` lines, awwwards' scaffolds and deploy commands, its `font.mjs`, and the skills it suggests: section 3.5.
- The nine other Emil skills, ruled redundant or off-stack on 2026-09-15.
- dataviz stays, but it is host-provided and may be absent in a headless run: every fact and layer that names it says to skip it with a one-line note.

### 3.2 Install rules

For every source: clone it into a new, empty temporary folder outside the repository (the session's scratchpad), check out the pinned commit detached, verify the commit or tree hash, copy only what is listed, then compare the copy with the source using `diff -r`. Report a pin that no longer exists, or an upstream that has moved, to the Operator, and never move a pin silently. Never use a README's `npx skills add` route (it is unpinned, and its CLI sends telemetry), and run no downloaded script.

Before anything is copied into the repository tree, the root `vitest.config.ts` excludes `.claude/**`, and the root `tsconfig.json` excludes `.claude` if a copied skill carries TypeScript. The proof is that `corepack pnpm exec vitest list --filesOnly` and `corepack pnpm exec tsc --noEmit --listFilesOnly` name no `.claude` path, before and after the copies. The Vitest configs of `apps/finance`, `apps/tracker` and `apps/tournament` and the ESLint configs of `apps/finance` and `apps/tracker` are rooted in their app folders and run from them (`corepack pnpm --filter <app> ...`), so none reaches the root `.claude/`; each app's `vitest list --filesOnly` is checked the same way, and the ESLint configs are checked by reading them, since no lint command exists.

### 3.3 security-audit (Cloudflare)

- Source: `https://github.com/cloudflare/security-audit-skill` at `c1c8a8c1471069fb0e188eeaff69b8e8db6564a8` (no tags). The subtree `skills/security-audit` has tree hash `ccbc33ed119b28c3ef7b44a7e2081ab191ad63af`, checked with `git rev-parse <sha>:skills/security-audit`.
- Copy `skills/security-audit/` to `.claude/skills/security-audit/`.
- Limits for every wiring entry: Guidance mode only, a static review that never runs target code, never builds a sandbox or container, never changes HOME, environment variables or the user profile, and writes no audit artifacts. It never opens a `.env` or `.env.*` file, `_bmad-output/private/` or `assets/`, and never copies a secret into a finding. Findings cite file and line and state the required fix in the review presented to the Operator; section 1's rule governs what reaches a committed file.
- Weighting for this estate: identity and sessions (the Hub's OIDC client, the tournament's Steam sign-in, the finance and tracker auth modules), per-item authorization and ownership scope (the demo principal, the tournament's roles and admin guards), check-then-act races, rollback after partial failure, validation at trust boundaries (route handlers, the tournament's ingest), timezone logic, money in the finance copy (negative, zero and overflow amounts, precision loss), secrets handling, and the supply chain (manifests, lockfile, images).

Trigger paths, each checked against the tree with `git ls-files` on 2026-12-03. The layer runs when a diff touches any of them:

- Auth and sessions: `apps/finance/middleware.ts`, `apps/tracker/middleware.ts`, and any `middleware.ts` or `proxy.ts` added under `apps/`; `apps/hub/lib/oidc.ts` and `apps/hub/app/auth/`; `apps/finance/lib/auth.ts`, `auth-client.ts` and `api-auth.ts`, `apps/finance/app/(auth)/`, `apps/finance/app/(app)/layout.tsx` and any `page.tsx` under `apps/finance/app/(app)/`; `apps/tracker/lib/auth.ts`, its `demo-principal.ts`, `demo-reset.ts`, `demo-scope.ts` and `demo-store.ts`, `apps/tracker/lib/scoped-db.ts`, `apps/tracker/app/(auth)/` and `apps/tracker/app/admin/`; `apps/tournament/lib/auth/`, `apps/tournament/lib/steam/`, `apps/tournament/lib/admin/` and `apps/tournament/app/auth/`.
- Crypto and secrets: `apps/finance/lib/crypto.ts`, each app's `lib/env.ts`, `apps/tournament/worker/config/`, `apps/tracker/lib/sentry-scrub.ts`.
- Data access: `apps/finance/lib/db.ts` and `apps/finance/lib/db/`, `apps/tracker/lib/db.ts` and `apps/tracker/lib/db/`, `apps/tracker/lib/redis.ts`, `apps/tournament/lib/supabase/`, `apps/tournament/worker/db/` and `apps/tournament/worker/store/`, each `prisma/schema.prisma`.
- Input validation: `apps/finance/lib/validators/`, `apps/tracker/lib/api/` (its Zod schemas), `apps/tournament/lib/ingest.ts`, `apps/tournament/worker/ingest/`.
- Route handlers: any `route.ts` under `apps/*/app/`, which covers every `app/api/` route and the Hub's and the tournament's auth routes.
- Money: `apps/finance/lib/money.ts`.
- Migrations: `apps/finance/prisma/migrations/`, `apps/tracker/prisma/migrations/`, `apps/tournament/supabase/migrations/` and `apps/tournament/supabase/config.toml`, `ops/postgres/`.
- The edge: `ops/traefik/`.
- Deploy and operations: `.github/workflows/`, `ops/deploy-remote.sh`, and the scripts that move data or credentials (`ops/*-backup.sh`, `ops/*-restore-verify.sh`, `ops/demo-reset.sh`, `ops/s3-object.sh`, `ops/provider-swap.sh`).
- Dependency and build manifests: any `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, any `next.config.*`, any `Dockerfile`, `docker-compose.yml`, `apps/finance/docker-compose.yml`, `ops/postgres/compose.yml`, `ops/traefik/compose.yml`, and the worker's `go.mod` and `go.sum`.

### 3.4 modern-web-guidance (Google Chrome), read-only

- Source: `https://github.com/GoogleChrome/modern-web-guidance` at `2b4aa13a72dd47cd135b06ce5abfccd92e19b24f` (tag v1.0.2). The code is Apache-2.0 and the guides are CC-BY-4.0.
- Copy only `skills/modern-web-guidance/guides/` and the repository's license files into `.claude/skills/modern-web-guidance/`. Never copy the upstream `SKILL.md`, and never run the npm CLI.
- Write a new `SKILL.md` in that folder, in the house style (no dashes, no emoji): `name: modern-web-guidance`, a description scoped to this repository (modern web platform patterns from Chrome's guides, read locally, for designing or building UI here), and a body that finds a guide with Grep over `guides/`, reads it, and applies its pattern and its fallback. Where a guide says `npx ... retrieve <id>`, read the guide with that id from the folder instead. This repository's contract and UX spines win on visual matters. Paraphrase guides rather than quote them, since they contain dashes, and credit the source, its commit and its licenses.
- `.claude/settings.json` denies Bash and PowerShell commands that run the package through an npm or pnpm launcher: `npx`, `pnpx`, `pnpm dlx`, `npm exec` and `npm x`, their `.cmd` shims, and the `corepack pnpm dlx` and `corepack pnpx` forms that this repository's corepack rule makes the likely spelling (24 rules). Checked against the Claude Code permissions documentation on 2026-12-03: `*` matches anywhere in a rule, `PowerShell(...)` takes the same shape as `Bash(...)`, a deny rule matches any subcommand of a compound command and matches past leading environment assignments, and deny rules hold in every permission mode, `bypassPermissions` included, in subagents and in `claude -p`. They match command text, so a different invocation (`sh -c '...'`) can slip past: they are a guardrail, and the written `SKILL.md` is the control.

### 3.5 jury and awwwards (juliobsz/skills)

- Source: `https://github.com/juliobsz/skills` at `add880bd6ec9f5592a1482846fc0dd282c9161bc`. MIT-licensed, a single maintainer, unsigned commits.
- Copy `jury/` to `.claude/skills/jury/` and `awwwards/` to `.claude/skills/awwwards/`, and copy the repository's `LICENSE` into each, since neither folder has its own. Before any edit, `diff -r` against the source shows only the added LICENSE in each.
- QA dependencies: reuse `~/.cache/jury` as it stands (playwright 1.64.0 and axe-core 4.14.0, exact). Never rerun `npm i` there or in the project. In both copied `SKILL.md` files, replace the unpinned install lines (jury near line 57, awwwards near lines 133 and 134) with a note to reuse `~/.cache/jury`, pin their Chromium fallback to `playwright@1.64.0` behind the Operator's agreement, and point their Next.js serve lines, which start the app on every interface, at open call 3's loopback command.
- `.claude/settings.json` gives both `"name-only"` in `skillOverrides`. Per the Claude Code skills documentation (2026-12-03), `name-only` shows the model the skill's name without its description and keeps it in the `/` menu, while `user-invocable-only` hides it from the model, which would also stop BMAD calling it by name. awwwards' triggers ("premium", "immersive", redesign requests, ship without asking) live in its description, which `name-only` withholds. The fresh-session probe in section 6 is the proof; if a plain request still loads either skill, the step stops for a ruling.
- Limits for every jury wiring entry:
  - Serve the Hub bound to 127.0.0.1 only, with open call 3's command, and stop the server when the run ends. Serve mockups with jury's `serve.mjs`.
  - Run its scripts from `~/.cache/jury`. Pass `--out` and the audit output as absolute paths under this repository's `.jury/` or `.shots/`, since a relative path lands in `~/.cache/jury`. Never point `--out` at a folder holding real images, since it deletes the `.png` files there.
  - Report only, and skip its closing offer to fix or redesign. Its scores are evidence, never a gate: the rubric is tuned for award sites and rewards decorative motion.
  - It cannot sign in, so it covers the Hub's public pages and the UX mockups.
- Limits for every awwwards wiring entry:
  - Scope: the Hub's public surfaces only. Never a screen of the tracker, the tournament or the finance copy, and never the Hub's `/auth/` routes.
  - This repository's contract and UX spines win every conflict: motion, type, colour, shape and layout come from `contracts/` and from `DESIGN.md`, `EXPERIENCE.md` § Interaction Primitives and `RESTYLE-SPEC.md`, read by section, never from awwwards' palettes, font picks or effects.
  - Never scaffold (`create-next-app`, `create astro`): the app exists. Never run npm or npx in the project. A story that needs a library adds it inside a Build story with `corepack pnpm add --save-exact` at a reviewed version, and never creates `package-lock.json`.
  - Never write the `DESIGN.md`, `src/data/site.ts` or `src/engine/**` it asks for: the spines belong to BMAD's UX step, and the repository has no `src/`. Concept and art direction go to `awwwards-concept.md` in the UX folder (`_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/`), and engine code follows the Hub's layout (`apps/hub/components/`, `apps/hub/hooks/`).
  - Never install or invoke `wheresryan22/anatomy` or any other skill it suggests: they are unreviewed.
  - Never deploy (vercel, netlify, wrangler), never serve to the network (`npx serve` binds every interface; use 127.0.0.1), and never run an unpinned `npx lighthouse`.
  - Never run `font.mjs`, since the contract ships its own fonts. Run `photos.mjs` and `og.mjs` only inside a Hub showcase Build story, with output in `.photos/` and the paths the story names.
  - Privacy: its brief phase reads memory and project files to write public copy. For that it never reads `_bmad-output/private/`, `assets/`, memory files or the vault; public copy carries only what the live site already publishes about the Operator, and every figure is fictional.

## 4. BMAD wiring

Mechanics in BMAD 6.12.0: overrides live in `_bmad/custom/<skill>.toml`, the committed team layer, and never in a skill's `customize.toml`, which says DO NOT EDIT and is overwritten on every update. Merge order: the skill's `customize.toml`, then the team file, then `<skill>.user.toml`. Tables merge key by key, scalars are replaced, arrays of tables merge by `code` or `id`, and other arrays append. Each file is checked with `uv run _bmad/scripts/resolve_customization.py --skill .claude/skills/<skill> --project-root . --key workflow`. Always invoke the canonical skills: the deprecated aliases skip these overrides. Paths under `~` stay as `~` and each subagent resolves them, as the existing override already does.

### 4.1 bmad-build (merged into the existing override)

Kept as they are: both activation steps (context-mode's gains the host fallback cuatro-finance found: if a `ctx_*` call fails, run that command with the native tool and continue), the nine persistent facts (Ponytail, Graphify, ECC, oversized specs, no new deferred work, open inferences, planted assertions, independent verifier, Emil design skills), `on_complete` (the self-evaluation and the verifier line), and the three shipped review layers.

Changes, from the wire-bmad-build skill (Parts A to E) and section 3.1 of the finance order:

1. Every `{diff_output}` becomes `{diff_file}`. BMAD 6.12.0 hands each layer the path of a staged diff file, so the stale placeholder reaches the three added layers today as literal text (section 7).
2. The four added layers are repeated in `oneshot_review_layers`, worded for the working tree, since the one-shot route stages no diff file and runs no tests.
3. `implementation_handoff` keeps the shipped text and the Graphify paragraph, and gains two paragraphs, because the implementer starts with no context and never sees `persistent_facts`. Skills, only when the work calls for them: for motion, `animate` first, held to the motion roles in `contracts/tokens.css` and `EXPERIENCE.md` § Interaction Primitives, whose durations win over the skill's under-300ms default, using the app's existing components and `RESTYLE-SPEC.md` § The vocabulary wherever it asks for `pick-ui-library`; for type, or hover, focus and press states, `apple-design`; for viewport, inputs or touch, `mobile-native`; for charts, `dataviz`, skipped with a note when absent; for a web platform pattern, the guide the spec names; for a new screen, `frontend-design`, ranked below the spines; for a Hub public surface only, awwwards' `engine.md`, `nextjs.md`, `webgl.md` and `patterns.md`, within section 3.5's limits. Privacy: read no `.env` or `.env.*` file and nothing under `assets/` or `_bmad-output/private/`, and give fixtures and examples a fictional protagonist with made-up names and numbers.
4. New facts. Git: `dev` is the working branch, so step 1's version control check never halts on it (a dirty tree still does); re-run the verification commands for every workspace the change touches on the final tree, then commit locally with a Conventional Commit subject line only; never push, and never open or offer a pull request. Web platform guides: step 2 records each guide id and its Baseline status in the spec's Design Notes (Implementation Notes on the one-shot route), so the implementer and the Design Review layer read the same guide. Security findings: section 1's rule, consistent with the standing no-new-deferred-work fact, so an unfixed finding goes to the completion report under that phrase and to the private file.
5. Verified commands, chosen by the workspaces a diff touches (`AGENTS.md` § Running and verifying). Always `corepack pnpm typecheck` and `corepack pnpm test --run` (never without `--run`; about 100 seconds; a WSL-bash suite that fails a case at about 30 seconds with `WSL did not answer` is re-run alone with `--no-file-parallelism` before it is reported, DW-135). `corepack pnpm --filter hub build` when the diff touches `apps/hub/`, `contracts/` or `packages/`. `corepack pnpm --filter <app> typecheck` and `corepack pnpm --filter <app> test` for each of `finance`, `tracker` and `tournament` touched; the tracker's job suites need a Redis on `localhost:6379`, which this machine lacks, so a run names that limit rather than reporting a failure. `go vet ./... && go test ./...` in `apps/tournament/worker/` when the worker is touched. The browser suite only inside the Playwright container, with the command `AGENTS.md` gives, when the diff touches the Hub's rendered output. Lint reported as `N/A (no lint command, see AGENTS.md)`.
6. The secret scan runs `git grep -l --untracked` with pathspecs that exclude every `.env` and `.env.*`, and reports file names only, never matching lines.

Review layers, on both routes, each gated with `when`:

- ponytail-review: always.
- ecc-verification-loop: always.
- Design Review (`emil-review-animations`): when the diff touches a `.scss`, `.css` or `.tsx` file under `apps/` (tests excluded), a `.ts` file under `apps/hub/hooks/` (the Hub's GSAP code lives there), or a `contracts/*.css` file. The full-route instruction keeps its text and gains: `mobile-native` when the viewport meta tag, `100vh` or `dvh`, input font size, `touch-action`, overscroll or `safe-area-inset` changes; the guide ids the spec records; the contract's durations winning over the review standards' under-300ms default; the Tailwind motion keywords of the tracker, the tournament and the finance copy (`duration-`, `ease-`, `motion`, `active:`, `data-[state=`); and, for those three apps, `RESTYLE-SPEC.md` and that application's row in `ops/restyle-floor.md` as the settled decisions. The one-shot copy cites the spines by path and section instead of restating their values.
- security-audit, Guidance mode: when the diff touches a trigger path of section 3.3.

### 4.2 bmad-code-review

Graphify in activation; the ponytail-review, Design Review and security-audit layers of 4.1, each reading `{diff_file}` and deciding from the diff's file list rather than the review mode, with the Design Review citing the spines by path and section; section 1's security rule as a persistent fact.

### 4.3 bmad-review

Lens subagents are told never to invoke a skill, so each lens reads its method by path:

- accessibility (`applies_to = "any"`): open call 4's ruling. As recommended, plain text against `EXPERIENCE.md` § Accessibility Floor's level and requirements, `DESIGN.md` § Colors (Conformance) and § Layout & Spacing (The hit-target floor), read by path; the spines win over a generic checklist.
- ponytail (`code`): the ponytail-review `SKILL.md`, found through the plugin's install path in `~/.claude/plugins/installed_plugins.json`.
- security (`code`): security-audit's `SKILL.md` and `ATTACK-CLASSES.md`, Guidance mode, with section 3.3's weighting and limits.
- modern-web (`code`): Grep over the guides, never the CLI or the upstream legacy-scan.

### 4.4 bmad-ux

- persistent_facts: the visual source of truth is this repository's contract (`contracts/tokens.css`, `fonts.css` and `tailwind.css`, generated from `packages/`) together with the UX spines in `_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/` (`DESIGN.md`, `EXPERIENCE.md`, `RESTYLE-SPEC.md`, and the standing audit `review-apple-design-2026-09-15.md`), read by section and cited by path and section. The brand kit in `assets/` is read by the session itself, never by a subagent, and reaches a committed file only as a final production asset.
- creative_tools: frontend-design; dataviz, skipped with a note when absent; awwwards for the concept and art direction of the Hub's public surfaces only, within section 3.5's limits, its concept in `awwwards-concept.md` in the UX folder and never in a spine.
- external_sources: the modern-web-guidance guides.
- finalize_reviewers: apple-design and mobile-native, read by path; jury on the mockups or on the Hub served per open call 3, evidence only.

### 4.5 bmad-architecture

Graphify in activation. external_sources: the guides, which also inform the browser support policy the architecture states. finalize_reviewers: security-audit in Guidance mode on the spine, weighted per section 3.3, each finding naming the AD it attacks and the change it requires. persistent_facts: section 1's security requirement rule.

### 4.6 bmad-create-epics-and-stories

persistent_facts: every UI story names, in its spec, the design skills and guides its implementer needs, since the spec is how they reach Build's implementer (4.1, item 3); and section 1's security requirement rule.

### 4.7 bmad-qa-generate-e2e-tests

persistent_facts: the root Vitest config runs in jsdom with `vitest.setup.ts`, excludes `tests/e2e/**`, the three app folders and `.claude/**`, and is always run with `--run`, while each app runs its own config by filter; browser tests are `*.pw.ts` specs under `tests/e2e/` on the `@playwright/test` version the root `package.json` pins exactly, run only inside the Playwright container, with baselines under `ops/rendered-output-harness.md`'s rules, and jury's Playwright in `~/.cache/jury` never enters the project; use the e2e-testing and ai-regression-testing skills; check a new test folder with `git check-ignore -v` first; fixtures and journeys use a fictional protagonist with made-up names and numbers, never a real record from the estate's databases.

### 4.8 bmad-prd

finalize_reviewers: a product-lens review that applies its Mode 1 questions to `prd.md` only, asks nothing, installs nothing and writes only the gate's review file. persistent_facts: section 1's security requirement rule.

### 4.9 Later items, adapted from section 3.9 of the finance order

- bmad-project-context: Graphify in activation, so its first run (after the first story) starts from the graph. Wired now if open call 7 says so.
- bmad-retrospective: a persistent fact rather than `activation_steps_append`, which runs before the epic is fixed. After Phase 1 fixes the epic and its diff, run ponytail-audit, click-path-audit and security-audit in Guidance mode on the epic's files, under section 1's rule for unfixed findings. Wired now if open call 7 says so.
- bmad-sprint-planning: nothing.
- bmad-build-auto and bmad-dev-auto: deliberately unwired. The bmad-loop relay hooks stay in `.claude/settings.json`, and the unattended loop gets wired before it is used.

### 4.10 Existing wiring that restates a spine value

Step 5 updates the contract and the spines from the brand kit. These two existing entries restate values from them and need a refresh once step 5 lands, ideally into the cite-by-section form everything above uses:

| Entry | What it restates | Source |
|---|---|---|
| `bmad-build` persistent fact "Emil design skills" | the seven motion token names; GSAP as the one motion dependency; the disclosure's height tween as the one layout animation; one orchestrated entrance and no scroll-triggered fade-up; no bounce, overshoot, gesture or `:active` treatment; no alpha ground or `backdrop-filter` outside `--c-scrim`; the contract's reduced-motion collapse | `contracts/tokens.css`; `EXPERIENCE.md` § Motion and § Work item; `RESTYLE-SPEC.md` § 1; `DESIGN.md` § Rules |
| `bmad-build` full-route layer Design Review | the motion keywords `--dur-` and `--ease-`; the `--tr-*` and `--lh-*` typography roles; the settled-decision list above, plus the published display and body faces and the published `--ease-exit` curve; the seven motion token names | the sources above, and `DESIGN.md` § Typography and § The Token Contract |

Outside the BMAD wiring, `AGENTS.md` § Conventions that differ from defaults and `apps/hub/app/__tests__/anchor-contract.test.ts` also name contract roles; step 5 owns them.

## 5. Commits

On `dev`, a subject line only, no body, no trailer, never pushed (the orchestrating session reviews and pushes):

1. `chore(bmad): track bmad overrides and ignore installer output`: `.gitignore` (the BMAD block becomes `/_bmad/*` with `!/_bmad/custom/`, which subsumes `_bmad/render/`; `.claude/skills/` stays ignored and `.claude/settings.local.json` is ignored by name; `.jury/`, `.shots/` and `.photos/` become ignored; the comment above `.claude/skills/`, whose backticks an earlier PowerShell write turned into a backspace byte and a stray ignore pattern, is rewritten), the untracking of open call 1, and the `.claude/**` exclusions in `vitest.config.ts` (and `tsconfig.json` if a copied skill carries TypeScript).
2. `chore(bmad): wire reviewed skills into bmad workflows`: the `_bmad/custom/*.toml` files (bmad-build merged; bmad-code-review, bmad-review, bmad-ux, bmad-architecture, bmad-create-epics-and-stories, bmad-qa-generate-e2e-tests and bmad-prd new; bmad-project-context and bmad-retrospective per open call 7), `.claude/settings.json`, and this work order per open call 6. The wire-bmad-build skill's own Part E commit folds into this one.

## 6. Verification

Real output for each, in the session's report:

- The resolver output for every overridden skill, showing the merged values.
- wire-bmad-build Part E: the merge check, the render markers and the headless probe, plus one more question: does a fresh session's context contain the rule that `_bmad-output/private/` is never committed?
- Each install's commit or tree-hash check and its `diff -r` result.
- The `vitest list --filesOnly` and `tsc --listFilesOnly` checks of section 3.2.
- `git check-ignore -v` for `.claude/skills/jury/SKILL.md`, `.claude/skills/awwwards/SKILL.md`, `_bmad/config.toml`, `_bmad-output/private/security-findings.md` and `assets/`, and a clean `git status` after commit 2.
- A fresh-session probe, in plan mode so it cannot edit, showing that a plain "redesign the home page" loads neither jury nor awwwards.
- The baseline gates passing as in section 7, `ops/__tests__/process-rules.test.ts` and `ops/__tests__/turborepo.test.ts` included.
- A dash and emoji scan of every file this session wrote.

## 7. Evidence

Preflight on 2026-12-03, at `ab5f73f` on `dev`:

- Stack: pnpm with Turborepo 2.10.13 and four workspaces under `apps/`: the Hub on Next.js 16.4.5 (from the root manifest), the tracker on 15.5.29, the tournament on 16.4.5 with its Go worker (go 1.26.4), and the finance copy on 16.4.5. BMAD 6.12.0. The repository is public and not archived (`gh repo view`). The Registry's `cuatro-portfolio` entry carries no `token_contract`, because this repository publishes the contract.
- Machine (wire-bmad-build Part A, checked, nothing installed): ponytail@ponytail 4.9.0, context-mode@context-mode 2.2.2 and frontend-design 1.1.1 enabled; the ECC install state, verification-loop, agent-self-evaluation, product-lens, e2e-testing, ai-regression-testing and click-path-audit present; Graphify 0.9.58 answers; animate, apple-design, mobile-native and review-animations (with `STANDARDS.md`) present; dataviz host-provided, absent from `~/.claude/skills/`; `~/.cache/jury` holds playwright 1.64.0 and axe-core 4.14.0; Python 3.14.5, Go 1.26.4 and Docker 29.10.1 answer; nothing listens on `localhost:6379`.
- Project (Part B): `bmad-build`'s `customize.toml` exposes `activation_steps_prepend`, `persistent_facts`, `implementation_handoff`, `on_complete`, `open_spec`, and `review_layers` and `oneshot_review_layers` merged by `id`, each with an optional `when`, and substitutes `{diff_file}` and `{claims_file}`. `AGENTS.md` is not in `.git/info/exclude`, so the target is the committed `_bmad/custom/bmad-build.toml`. The resolver returns 2 prepend steps, 9 facts, six review layers (three shipped, three added), one one-shot layer, and the stale `{diff_output}`.
- Baseline: `corepack pnpm typecheck` passed. `corepack pnpm test --run` ran 2048 tests in 88 files: 2038 passed, 4 skipped, and 6 failed, one in each WSL-bash suite (`demo-reset`, `deploy-remote`, `library-backup`, `postgres-backup`, `tournament-backup`, `tracker-backup`) at about 30 seconds. Re-run alone, the six files failed six other cases with `WSL did not answer` (`Bash/Service/E_UNEXPECTED`); re-run serially with `--no-file-parallelism`, all six passed, 170 tests and 1 skipped (DW-135). `corepack pnpm --filter hub build` passed.
- Settings documentation (code.claude.com: permissions, permission modes, skills, subagents, headless), read 2026-12-03: as summarized in sections 3.4 and 3.5.
- Upstreams (`git ls-remote`, 2026-12-03): as in open call 5.
- The Hub on 127.0.0.1:4400 (open call 3): `next start` reported `Local: http://127.0.0.1:4400`; the only listener was 127.0.0.1:4400; `/`, `/work`, `/cv`, `/celeste` and `/api/health` answered 200 and an unknown path 404; after the stop, nothing listened on 4400.

## 8. Applied, 2026-12-03

- Pins: each source was cloned into a new scratch folder and checked out detached at its pin, with a clean worktree. security-audit's `skills/security-audit` tree is `ccbc33ed119b28c3ef7b44a7e2081ab191ad63af`, as pinned, and tag v1.0.2 points at the modern-web-guidance pin. Recorded at the pins: the `jury` tree `52e619267acf3178ac29efad64f8e298e4885b72`, the `awwwards` tree `4da0edcdade21b59ec1ad863b3b0dee3a1d95f2d`, and the `skills/modern-web-guidance/guides` tree `6c22b6041f36227995caa48e95f7527955ae6a77`.
- Copies: `diff -r` found security-audit (20 files), the 211 guides and the license identical to their source, and jury (8 files) and awwwards (24 files) different only by the added LICENSE; after section 3.5's edits, also by jury lines 35 and 52 to 59 and awwwards lines 134, 175 and 181.
- Test runners: no copy carries TypeScript (security-audit carries `.cjs` validators with two `*.test.cjs` files, jury and awwwards `.mjs` scripts), so `tsconfig.json` is unchanged. Before and after the copies, `vitest list --filesOnly` names the same 88 files and `tsc --noEmit --listFilesOnly` the same 2064, none under `.claude`; the finance, tracker and tournament lists (5, 109 and 58 test files) name none either.
- Wiring: all ten overrides resolve with exit 0. bmad-build has 2 prepend steps, 12 facts (the nine earlier ones byte for byte), the three shipped layers plus four on the full route, the shipped layer plus four on the one-shot route, and no `{diff_output}`; its render carries every wire-bmad-build Part E marker. code-review adds 1 prepend step, 1 fact and 3 layers; review 1 fact and 4 lenses; ux 1 fact, 3 creative tools, 1 source and 3 reviewers; architecture 1 prepend step, 1 fact, 1 source and 1 reviewer; epics 2 facts; QA 5 facts; prd 1 fact and 1 reviewer; project-context 1 prepend step; retrospective 1 fact.
- Graphify: 11229 nodes, 18456 edges, 611 communities.
- Probes, in fresh `claude -p` sessions that were not persisted: context-mode's tools are present, Ponytail's ladder is injected, verification-loop is listed, and the rule that `_bmad-output/private/` is never committed is found in `AGENTS.md`; awwwards and jury are seen by name only; a plain "redesign the home page" in plan mode made 228 tool calls and invoked no skill, so it loaded neither.
- Gates on the final tree: typecheck passed; `process-rules.test.ts` and `turborepo.test.ts` passed (8 tests); the full suite passed 2040 of 2048 with 4 skipped and 4 WSL stalls, whose four files then passed serially (144 tests, 1 skipped, DW-135); the Hub build passed.
- Left for the Operator: security-audit stays visible to the model with its description, so an explicit request for a full audit could start the full audit mode that section 1 rules out on this host. Adding `"security-audit": "name-only"` to `skillOverrides` closes that, since every wiring entry invokes it by name or reads it by path; this order did not add it, as it was not among the approved calls.
