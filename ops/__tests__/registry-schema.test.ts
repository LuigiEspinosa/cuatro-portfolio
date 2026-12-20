// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import type { SpawnSyncReturns } from 'node:child_process';
import {
  BEYOND_THE_SCHEMA,
  KEYWORDS,
  REGISTRY,
  SCHEMA,
  RULES_BEYOND_THE_SCHEMA,
  SENTENCE_END,
  auditSchema,
  danglingAbsorbedInto,
  duplicateIds,
  editorialVoice,
  inspect,
  lonelyFamilies,
  report,
  validate,
} from '../registry-schema.mjs';

// One standing case per row of the story's I/O matrix, plus one per refusal the
// gate makes that no matrix row names, plus the wiring. A probe demonstrates
// that the gate could fail on the day it was run; these are what keep it able to
// fail after a later edit, and they sit inside the already-blocking `test` job
// rather than in the new one, so the two gates are independent readers of one
// contract.
//
// Resolved from the repository root, which is where Vitest runs. Not from
// `import.meta.url`: under Vitest that is a vite URL rather than a `file:` one.
// The module's own read has the same shape, which is why every refusal below
// runs against strings and the real read is covered by the subprocess block.
const GATE = resolve(process.cwd(), 'ops/registry-schema.mjs');
const SCHEMA_FILE = resolve(process.cwd(), SCHEMA);
const REGISTRY_FILE = resolve(process.cwd(), REGISTRY);
const WORKFLOW = resolve(process.cwd(), '.github/workflows/ci.yml');
const JOB = 'registry-schema';
const HERE = 'ops/__tests__/registry-schema.test.ts';

// Work done at collection time fails the whole file rather than one case, and a
// bare ENOENT there says nothing about what this suite wanted.
const atCollection = <T>(why: string, build: () => T): T => {
  try {
    return build();
  } catch (error) {
    throw new Error(`${HERE}: ${why} ${error instanceof Error ? error.message : String(error)}`);
  }
};

// `spawnSync` reports a failure to start in `error` and leaves `status` null, so
// an unguarded `run.status` turns a broken harness into what reads as a gate
// defect. Every spawn in this file goes through here.
const spawned = <T>(run: SpawnSyncReturns<T>): SpawnSyncReturns<T> => {
  if (run.error) throw run.error;
  return run;
};

const schemaText = atCollection(
  `the committed ${SCHEMA} could not be read, and it is the contract this whole suite is about.`,
  () => readFileSync(SCHEMA_FILE, 'utf8')
);
const registryText = atCollection(
  `the committed ${REGISTRY} could not be read, and a missing Registry is the state the gate refuses;` +
    ' it must not be the state this suite fails to collect in.',
  () => readFileSync(REGISTRY_FILE, 'utf8')
);
const shippedSchema = atCollection(`the committed ${SCHEMA} is not JSON.`, () => JSON.parse(schemaText));

/** The pattern `source` and `live` are held to. Written once, asserted both ways below. */
const HTTPS = String.raw`^https://[^\s/]+(/\S*)?$`;

type Source = { label: string; text: string | null; error: string | null };
const asSchema = (text: string | null, error: string | null = null): Source => ({ label: SCHEMA, text, error });
const asRegistry = (text: string | null, error: string | null = null): Source => ({ label: REGISTRY, text, error });

/** One valid entry, which every refusal fixture below breaks in exactly one way. */
const entry = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: 'demo-app',
  name: 'Demo App',
  description: 'A scratch entry that exists only inside this suite.',
  status: 'Complete',
  tech: ['Elixir'],
  source: 'https://github.com/luigiespinosa/demo-app',
  demo: 'none',
  identity: 'none',
  ...over,
});

/** An envelope carrying the given entries, as the committed one is shaped. */
const envelope = (...applications: unknown[]): string =>
  JSON.stringify({ $schema: './registry.schema.json', contract_version: '1.0.0', applications }, null, 2);

/** The gate's verdict over the committed schema and a scratch Registry. */
const against = (registry: string) => report(inspect(asSchema(schemaText), asRegistry(registry)));

/** Every scratch tree lives under `tmpdir()`, so a run never mutates `contracts/`. */
const withRoot = <T>(use: (root: string) => T): T => {
  const root = mkdtempSync(join(tmpdir(), 'registry-schema-'));
  try {
    return use(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

// ---------------------------------------------------------------------------
// Matrix row 1: the committed pair passes, and says what it read.
// ---------------------------------------------------------------------------

describe('the committed Registry', () => {
  it('validates, naming both files and the entry count', () => {
    const result = report(inspect(asSchema(schemaText), asRegistry(registryText)));

    expect(result.ok, result.message).toBe(true);
    expect(result.message).toContain(REGISTRY);
    expect(result.message).toContain(SCHEMA);
    expect(result.message).toMatch(/\d+ applications?/);
    // The green line enumerates the rules beyond the schema rather than
    // counting them. **Read from the rule list rather than from a literal**, so
    // a rule taken out of the pipeline takes its clause out of the line and this
    // case goes red. Written as a literal until 2026-09-03, when the review
    // found that `report()` printed all four clauses whether or not four rules
    // ran: the case asserting the clause stayed green with the rule unwired,
    // which defeats the entire argument for enumerating rather than counting.
    for (const rule of RULES_BEYOND_THE_SCHEMA) {
      expect(result.message, `the green line stopped naming "${rule.clause}"`).toContain(rule.clause);
    }
  });

  it('names four rules beyond the schema, each with the clause it contributes', () => {
    // The list pinned as a literal, so a fifth rule or a reworded clause is a
    // deliberate change rather than a drift. The case above holds the other
    // direction: whatever is in this list has to reach the green line.
    expect(RULES_BEYOND_THE_SCHEMA.map((rule) => rule.name)).toEqual([
      'unique id',
      'absorbed_into resolves',
      'family groups',
      'editorial voice',
    ]);
    expect(RULES_BEYOND_THE_SCHEMA.map((rule) => rule.clause)).toEqual([
      'no duplicate id',
      'every reference resolves',
      'every family groups',
      'every description in FR-8 voice, every name and description typeset',
    ]);
    // And the rule name each one puts on a violation is the name above, so the
    // list is not merely a table of labels beside the functions.
    const broken = { applications: [{ id: 'a', family: 'lonely', absorbed_into: 'gone', description: 'x' }] };
    const named = new Set(
      RULES_BEYOND_THE_SCHEMA.flatMap((rule) => rule.apply(broken)).map((violation) => violation.rule)
    );
    expect([...named].sort()).toEqual(['absorbed_into resolves', 'editorial voice', 'family groups']);
  });

  it('carries fourteen descriptions in FR-8 voice, which is the shape the fourth rule holds', () => {
    // Story 2.6's deliverable, asserted against the rule rather than against a
    // transcription of the text: a case that pinned the sentences themselves
    // would fail on every honest edit and be deleted the first time one landed.
    //
    // The three refuted descriptions Story 2-5 shipped were corrected here, and
    // no rule in this file could have caught any of them: the gate constrains
    // form and never truth, and `cs-tracker` tracking skins rather than matches
    // took a checkout to establish. What this case holds is the half that is
    // mechanical, over every entry rather than over the six the Directory
    // renders (SM-8).
    const committed = JSON.parse(registryText);

    expect(editorialVoice(committed), 'a shipped description no longer conforms to FR-8').toEqual([]);

    // One definition of "sentence", imported from the module that applies the
    // rule. A second one written here disagreed with the module's the moment
    // closing punctuation was added to it, which is precisely the drift a
    // duplicated definition produces.
    const ends = new RegExp(`${SENTENCE_END}(?:\\s|$)`, 'g');
    const splitOn = new RegExp(`(?<=${SENTENCE_END})\\s+`);

    for (const application of committed.applications) {
      // Asserted rather than coerced. `String(undefined)` counts zero sentences
      // and fails this case with a message about sentence counts, which sends a
      // reader looking for the wrong defect.
      expect(typeof application.description, `${application.id} carries no description string`).toBe(
        'string'
      );
      const sentences = (application.description.match(ends) ?? []).length;
      expect(sentences, `${application.id} is not one to three sentences`).toBeGreaterThan(0);
      expect(sentences, `${application.id} is not one to three sentences`).toBeLessThan(4);
    }

    // And no sentence is carried by two entries. Five of the fourteen ended with
    // "It is in early development and nothing is deployed yet." until this
    // story: true on all five, and a third of FR-8's budget spent restating what
    // `status` and `demo` already carry on the same entry. It was invisible
    // entry by entry and obvious in a column, which is why the check is here
    // rather than in a reader's judgement.
    //
    // **This is the only thing holding it, and it holds it in this repository
    // alone.** The gate applies no such rule, so a Satellite fetching the
    // Registry over HTTPS gets no protection from it and neither would another
    // repository editing this file. Recorded as a stated limit in
    // `ops/registry-schema.md` rather than left for a reader to infer from the
    // absence of a clause in the green line.
    const sentences = committed.applications.flatMap((application: { description: string }) =>
      application.description
        .split(splitOn)
        .map((sentence: string) => sentence.trim())
        .filter((sentence: string) => sentence.length > 0)
    );
    const repeated = sentences.filter(
      (sentence: string, index: number) => sentences.indexOf(sentence) !== index
    );
    expect(repeated, 'a sentence is carried verbatim by more than one entry').toEqual([]);
  });

  it('lets no Archived description say it is archived, which its status already carries', () => {
    // Operator ruling 2026-09-24 on the ledger entry Story 2-6 filed: `lumen`
    // ended "the repository holds no code, and it is archived", restating the
    // `status` beside it. The state is the Status mark's job, never the prose's.
    //
    // It reads the status word itself and nothing else. `connect-four-react`'s
    // "retired as a standalone application" stays by the same ruling, because
    // its next clause does not parse without it. `Live` and `Complete` are out
    // of it: "live" and "complete" have honest uses in a description, which is
    // why the gate carries no status-synonym rule (`ops/registry-schema.md`).
    type Described = { id: string; status: string; description: string };
    const restating = (applications: Described[]): string[] =>
      applications
        .filter((application) => application.status === 'Archived' && /\barchived\b/i.test(application.description))
        .map((application) => application.id);

    const committed = JSON.parse(registryText);
    expect(restating(committed.applications), 'an Archived description restates its status').toEqual([]);
    // Planted controls, so an empty result is a measurement rather than a dead matcher.
    expect(
      restating([{ id: 'planted', status: 'Archived', description: 'It was never built, and it is archived.' }])
    ).toEqual(['planted']);
    expect(
      restating([{ id: 'planted', status: 'Archived', description: 'It is retired as a standalone application.' }])
    ).toEqual([]);
  });

  it('carries the envelope AD-4 and AD-5 fix, and the entries Story 2.5 authored', () => {
    const committed = JSON.parse(registryText);

    expect(committed.$schema).toBe('./registry.schema.json');
    // 1.2.0 from 2026-09-24, after the 1.1.0 Story 2.5 set and the 1.0.0 of
    // Story 2-3's empty envelope. The rule was split three ways that day by
    // Operator ruling: a wording-only edit to a `description` or a `name` is a
    // patch, any other value change a minor, a field renamed or removed a major.
    // This minor covers every value change since 1.1.0: Story 2-25's `list-wheel`
    // `live` and `tech`, and the `poketracker-go` and `mutuo` `tech` of the
    // ruling, with `lumen`'s trim riding in it. A Satellite fetches this over
    // HTTPS at build time and has no other signal that an entry changed.
    // 1.3.0 from later the same day: `cs-tracker`'s `token_contract` moved to
    // 2.0.0 with its re-vendor (Operator ruling 2026-09-24, DW-15), a value
    // change and so a minor. 1.4.0 from 2026-09-25: Vercel left the estate
    // (Operator ruling 2026-09-24), so `cs-tournament` moved to `Complete`,
    // lost its `live` and its `Vercel`, and its `demo` became `not-deployed`,
    // value changes and so a minor. 1.5.0 from later on 2026-09-25: `covidmap`
    // and `future-vizion` joined as `Live` (Operator ruling 2026-09-25, which
    // reversed the 2026-09-02 exclusion recorded as KV-3), two entries added
    // and so a minor. 1.6.0 from 2026-09-29: `cuatro-finance`, `cuatro-tracker`
    // and `cs-tournament` took `absorbed_into: cuatro-portfolio` and a `source`
    // in the Anchor's tree once their repositories were archived (DW-285,
    // Operator ruling 2026-09-29), value changes and so a minor. 1.7.0 from
    // later that day: Story 3-7's placement took `cs-tournament` to `Live` at
    // `https://tournament.cuatro.dev`, its `demo` to `none` and added `Go` to
    // its `tech`, value changes and so a minor. 1.8.0 from 2026-10-03: Story
    // 5.11 corrected `cs-tournament`'s `demo` to `open`, the public surface its
    // host answers anonymously (DW-332), a value change and so a minor. 1.9.0
    // from 2026-10-04: `cuatro-portfolio`'s `identity` to `oidc` once the Hub's
    // live sign-in was observed (H3, DW-322), a value change and so a minor.
    // 1.10.0 the same day: `cs-tracker`'s `identity` to `oidc` once one identity
    // was observed across the boundary (CT5, DW-323), a minor. 1.11.0 from
    // 2026-10-17: `list-wheel` and `digital-library` declare `token_contract`
    // 2.0.0 once their adoption on `main` was observed and recorded in
    // `ops/contract-adoption.md` (DW-347, DW-351), a value change and so a minor.
    // 1.12.0 from 2026-12-20: `cuatro-portfolio`'s `tech` names Traefik, the
    // edge that runs, in Caddy's place (Operator ruling 2026-12-04), a value
    // change and so a minor.
    expect(committed.contract_version).toBe('1.12.0');
    expect(Array.isArray(committed.applications)).toBe(true);
    expect(committed.applications.length).toBeGreaterThan(0);
    // The one entry rule the schema deliberately left open until there were
    // entries to hold it to. Story 2-3 could not set it: `minItems: 1` against
    // the empty envelope it shipped would have failed its own gate on the first
    // run. Story 2.5 wrote the entries and set it in the same commit.
    expect(shippedSchema.properties.applications.minItems).toBe(1);
  });

  it('is a list that can no longer be emptied without the gate saying so', () => {
    // This case asserted the opposite until Story 2.5, and the distinction it
    // was written for was real at the time: a missing file was a refusal and
    // zero entries was data, because nobody had authored an entry yet. Once the
    // entries exist, an edit that empties the array is a Registry describing
    // nothing, and the Hub would render an empty Suite Directory off a green
    // build. The missing-file refusal is still a separate one, asserted below.
    const result = against(envelope());

    expect(result.ok, result.message).toBe(false);
    expect(result.message).toContain('/applications');
    expect(result.message).toContain('minItems');
  });

  it('keeps source at the repository capitalisation, which four ids deliberately do not match', () => {
    // AD-3 was narrowed on 2026-09-03: an id is the repository name lowercased,
    // so `Lumen`, `StreamVault`, `MaiCoin` and `Mutuo` carry ids that are not
    // their repository name spelled exactly. GitHub is case-sensitive on the
    // path, so `source` keeps the real spelling and the two fields are
    // deliberately different strings for those four.
    //
    // Without this case the invariant lives only in prose, and a later "make
    // the URLs consistent" edit lowercases four `source` values, gives them a
    // 404 each, and leaves the gate and the whole suite green: no pattern in
    // the schema constrains capitalisation, and FR-32's link check is Story
    // 2.23 and does not exist.
    const committed = JSON.parse(registryText);
    const sourceOf = (id: string): string =>
      committed.applications.find((entry: { id: string }) => entry.id === id).source;

    expect(sourceOf('lumen')).toBe('https://github.com/LuigiEspinosa/Lumen');
    expect(sourceOf('streamvault')).toBe('https://github.com/LuigiEspinosa/StreamVault');
    expect(sourceOf('maicoin')).toBe('https://github.com/LuigiEspinosa/MaiCoin');
    expect(sourceOf('mutuo')).toBe('https://github.com/LuigiEspinosa/Mutuo');

    // And the general rule, so a fifth mixed-case repository is covered too: no
    // entry's `source` may be rebuilt from its id when the two disagree.
    const rebuilt = committed.applications.filter(
      (entry: { id: string; source: string }) =>
        entry.source !== `https://github.com/LuigiEspinosa/${entry.id}` &&
        entry.source.toLowerCase() === `https://github.com/luigiespinosa/${entry.id}`
    );
    expect(rebuilt, 'no entry relies on capitalisation the id does not carry').toHaveLength(4);
  });

  it('is the file the schema hook points at, so AD-4 authoring half is wired', () => {
    expect(shippedSchema.properties.$schema.const).toBe('./registry.schema.json');
    expect(shippedSchema.required).toContain('$schema');
    expect(existsSync(SCHEMA_FILE)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// The dialect, and the keyword set the validator implements.
// ---------------------------------------------------------------------------

describe('the shipped schema', () => {
  it('declares draft-07 and its published $id', () => {
    expect(shippedSchema.$schema).toBe('http://json-schema.org/draft-07/schema#');
    expect(shippedSchema.$id).toBe('https://cuatro.dev/contracts/registry.schema.json');
  });

  it('uses definitions rather than $defs, which follows from draft-07', () => {
    expect(shippedSchema.definitions).toBeDefined();
    expect(schemaText).not.toContain('"$defs"');
  });

  it('carries no format keyword anywhere, because the two readers would disagree', () => {
    // `format` is annotation-only in some validators and an assertion in others,
    // so the editor and the gate would not agree about what the schema asserts.
    // `source` and `live` are constrained by `pattern` instead.
    expect(schemaText).not.toContain('"format"');
    expect(shippedSchema.definitions.application.properties.source.pattern).toBe(HTTPS);
    expect(shippedSchema.definitions.application.properties.live.pattern).toBe(HTTPS);
  });

  it('constrains a URL to a host and no whitespace, not merely to a scheme', () => {
    // `^https://` on its own is an anchor and nothing else: it accepts the bare
    // scheme, a scheme followed by a space, and a value carrying an embedded
    // space or newline. `source` is FR-6's drill-through to the code and `live`
    // is what FR-28 says must resolve, so a hostless value passing the gate is
    // the Registry lying in the one field a reader clicks.
    const url = new RegExp(HTTPS);

    for (const accepted of [
      'https://cuatro.dev',
      'https://cuatro.dev/',
      'https://github.com/luigiespinosa/cs-tracker',
      'https://cs-tracker.cuatro.dev/scores?page=2',
    ]) {
      expect(url.test(accepted), `${accepted} is a URL the Registry has to accept`).toBe(true);
    }

    for (const refused of [
      'https://',
      'https:// ',
      'https://cuatro dev',
      'https://cuatro.dev/a b',
      'https://cuatro.dev\nhttps://elsewhere.example',
      'https:///no-host',
      'http://cuatro.dev',
    ]) {
      expect(url.test(refused), `${JSON.stringify(refused)} is not a URL and the pattern accepts it`).toBe(
        false
      );
    }
  });

  it('fixes the value sets AD-5, AD-12 and FR-27 name, and nothing beside them', () => {
    const fields = shippedSchema.definitions.application.properties;

    expect(fields.status.enum).toEqual(['Live', 'Complete', 'In progress', 'Archived']);
    expect(fields.identity.enum).toEqual(['oidc', 'wallet', 'none']);
    expect(fields.demo.enum).toEqual(['demo-account', 'open', 'not-deployed', 'none']);
    expect(shippedSchema.definitions.application.required).toEqual([
      'id',
      'name',
      'description',
      'status',
      'tech',
      'source',
      'demo',
      'identity',
    ]);
    expect(Object.keys(fields)).toEqual([
      'id',
      'name',
      'description',
      'status',
      'tech',
      'source',
      'demo',
      'identity',
      'live',
      'family',
      'absorbed_into',
      'token_contract',
    ]);
    expect(shippedSchema.definitions.application.additionalProperties).toBe(false);
    expect(shippedSchema.additionalProperties).toBe(false);
  });

  it('says what every enum value means, which draft-07 has no keyword of its own for', () => {
    // `oneOf` plus one `const` per value is the draft-07 idiom for this, and
    // `oneOf` is deliberately outside the implemented set. `enumDescriptions` is
    // VS Code's own annotation and asserts nothing, so the editor shows the
    // sentence and the gate applies no rule from it.
    for (const field of ['status', 'identity', 'demo']) {
      const property = shippedSchema.definitions.application.properties[field];
      expect(property.enumDescriptions, `${field} describes none of its values`).toHaveLength(
        property.enum.length
      );
      for (const text of property.enumDescriptions) expect(String(text).length).toBeGreaterThan(0);
    }
  });

  it('states the version rule AD-5 splits three ways, and the gate prints it beside a refused version', () => {
    // Operator ruling 2026-09-24. The node read "A value change is a minor bump;
    // any field rename is major", which made every editorial correction a minor
    // bump, so the version sat at 1.1.0 through two stories of value changes. The
    // description is what the editor shows an author and what the gate prints
    // beside a refused `contract_version`, so the rule has to live in it and not
    // only in the spine.
    const rule = shippedSchema.properties.contract_version.description;

    expect(rule).toContain('A wording-only edit to a "description" or a "name" is a patch bump');
    expect(rule).toContain('any other value change is a minor bump');
    expect(rule).toContain('a field renamed or removed is a major bump');

    const refused = against(
      JSON.stringify({ $schema: './registry.schema.json', contract_version: '1.2', applications: [entry()] })
    );
    expect(refused.ok).toBe(false);
    expect(refused.message).toContain('/contract_version');
    expect(refused.message, 'the refusal no longer teaches the rule a bump follows').toContain(rule);
  });

  it('says absorbed_into names a fold that has happened or is set to happen (AD-6)', () => {
    // Operator ruling 2026-09-24. The node read "The id of the application this
    // one's code now lives in", and neither entry carrying the field has moved:
    // `tcg-tracker` and `connect-four-react` both describe their fold as intent.
    // The field now covers both, and `source` is what says where the code sits.
    const meaning = shippedSchema.definitions.application.properties.absorbed_into.description;

    expect(meaning).toContain('has been, or is set to be, folded into');
    expect(meaning, 'the node still says every fold has already happened').not.toContain('now lives');
  });

  it('uses only keywords the validator implements, so a schema edit cannot outrun it', () => {
    // The audit is the gate's own answer. It runs here against the committed
    // schema, which is the standing half of the refusal below.
    expect(auditSchema(shippedSchema)).toEqual([]);
  });

  it('uses exactly the keywords this suite has been told to expect', () => {
    // Counted by a walk written here rather than by the module's own, so the
    // thing under test is not counting itself. A keyword appearing in the schema
    // that this list does not name is a deliberate widening, and it has to be
    // implemented and recorded in `ops/registry-schema.md` before it lands.
    const keywordsIn = (node: unknown, named = false): string[] => {
      if (Array.isArray(node)) return node.flatMap((member) => keywordsIn(member));
      if (typeof node !== 'object' || node === null) return [];
      const found: string[] = [];
      for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        // Under `properties` and `definitions` the keys are names, not keywords.
        if (named) {
          found.push(...keywordsIn(value));
          continue;
        }
        found.push(key);
        found.push(...keywordsIn(value, key === 'properties' || key === 'definitions'));
      }
      return found;
    };

    const used = [...new Set(keywordsIn(shippedSchema))].sort();
    expect(used).toEqual([
      '$id',
      '$ref',
      '$schema',
      'additionalProperties',
      'allOf',
      'const',
      'definitions',
      'description',
      'enum',
      'enumDescriptions',
      'if',
      'items',
      'minItems',
      'minLength',
      'not',
      'pattern',
      'properties',
      'required',
      'then',
      'title',
      'type',
      'uniqueItems',
    ]);
    for (const keyword of used) {
      expect(KEYWORDS, `the schema uses ${keyword} and the validator does not implement it`).toContain(keyword);
    }
  });

  it('is validated by a fixed keyword set, pinned so a widening is deliberate', () => {
    expect(KEYWORDS).toEqual([
      '$id',
      '$ref',
      '$schema',
      'additionalProperties',
      'allOf',
      'const',
      'definitions',
      'description',
      'else',
      'enum',
      'enumDescriptions',
      'if',
      'items',
      'minItems',
      'minLength',
      'not',
      'pattern',
      'properties',
      'required',
      'then',
      'title',
      'type',
      'uniqueItems',
    ]);
    // The keywords a reader most expects to be there, and which are not. Each is
    // a rule the editor would apply and the gate would not, or the reverse.
    for (const absent of ['oneOf', 'anyOf', 'format', 'patternProperties', 'dependencies', '$defs']) {
      expect(KEYWORDS, `${absent} is implemented, and no case covers it`).not.toContain(absent);
    }
  });
});

// ---------------------------------------------------------------------------
// Matrix rows 2 to 11: what the gate refuses.
// ---------------------------------------------------------------------------

describe('the gate refuses', () => {
  it('a missing schema, naming the path and what it must carry', () => {
    const result = report(inspect(asSchema(null, 'ENOENT'), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('AD-4');
    expect(result.message).toContain(SCHEMA);
    expect(result.message).toContain('ENOENT');
    expect(result.message).toContain("AD-5's entry shape");
  });

  it('a missing Registry, saying an empty list is a different thing', () => {
    const result = report(inspect(asSchema(schemaText), asRegistry(null, 'ENOENT')));

    expect(result.ok).toBe(false);
    expect(result.message).toContain(REGISTRY);
    expect(result.message).toContain('contract_version');
    expect(
      result.message,
      'the refusal no longer distinguishes zero bytes read from zero entries found'
    ).toContain('zero');
  });

  it('both files missing at once, naming both rather than only the first', () => {
    const result = report(inspect(asSchema(null, 'ENOENT'), asRegistry(null, 'EACCES')));

    expect(result.ok).toBe(false);
    expect(result.message).toContain(SCHEMA);
    expect(result.message).toContain(REGISTRY);
    expect(result.message).toContain('EACCES');
  });

  it('a trailing comma in the Registry, naming the file and the parser\'s own message', () => {
    const result = against('{ "$schema": "./registry.schema.json", "applications": [], }');

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`${REGISTRY} is not JSON`);
    expect(result.message).toContain('JSON at position');
  });

  it('a trailing comma in the schema, which is the same refusal on the other file', () => {
    const result = report(inspect(asSchema('{ "type": "object", }'), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`${SCHEMA} is not JSON`);
  });

  it('a keyword it does not implement, naming it and its location in the schema', () => {
    const widened = JSON.parse(schemaText);
    widened.oneOf = [{ type: 'object' }];
    const result = report(inspect(asSchema(JSON.stringify(widened)), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"oneOf"');
    expect(result.message).toContain('/oneOf');
    expect(result.message).toContain('does not implement');
  });

  it('that keyword before it reads the instance, so no entry is reported valid under it', () => {
    // The property that makes the audit worth having. A schema carrying an
    // unimplemented keyword AND a Registry carrying a plain violation must
    // report the keyword, because the second answer would be a verdict reached
    // under a schema that was never fully applied.
    const widened = JSON.parse(schemaText);
    widened.definitions.application.properties.status.oneOf = [{ const: 'Live' }];
    const result = report(
      inspect(asSchema(JSON.stringify(widened)), asRegistry(envelope(entry({ status: 'Retired' }))))
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('oneOf');
    expect(result.message).toContain('the Registry was not read at all');
    expect(result.message, 'the instance was validated under a schema half of which was ignored').not.toContain(
      '/applications/0/status'
    );
  });

  it('the format keyword by name, with the reason it is left out of the dialect', () => {
    const widened = JSON.parse(schemaText);
    widened.definitions.application.properties.source.format = 'uri';
    const result = report(inspect(asSchema(JSON.stringify(widened)), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"format"');
    expect(result.message).toContain('annotation-only in some validators');
    expect(result.message).toContain('pattern');
  });

  it('a $ref carrying siblings, which draft-07 would silently discard', () => {
    const widened = JSON.parse(schemaText);
    widened.properties.applications.items = { $ref: '#/definitions/application', minLength: 3 };
    const result = report(inspect(asSchema(JSON.stringify(widened)), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('$ref');
    expect(result.message).toContain('ignores every sibling');
  });

  it('an enum whose values are not all described, so the claim stays mechanically true', () => {
    const widened = JSON.parse(schemaText);
    widened.definitions.application.properties.identity.enumDescriptions = ['only one'];
    const result = report(inspect(asSchema(JSON.stringify(widened)), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('enumDescriptions');
    expect(result.message).toContain('3 enum value(s) and 1 description(s)');
  });

  it('an if carrying neither then nor else, which asserts nothing at all', () => {
    // The same failure the keyword audit exists to prevent, one level down: the
    // condition is evaluated and its answer discarded, so the schema reads as
    // though it still carried the `live` rule while enforcing neither half.
    const gutted = JSON.parse(schemaText);
    delete gutted.definitions.application.allOf[0].then;
    const result = report(inspect(asSchema(JSON.stringify(gutted)), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"if" with neither "then" nor "else"');
    expect(result.message).toContain('/definitions/application/allOf/0');
  });

  it('and refuses it before validating, so a gutted condition is never reported as valid', () => {
    // The entry below breaks the `live` half that the deleted `then` carried. A
    // gate that audited after validating would report the Registry as valid,
    // which is the exact hole a discarded condition opens.
    const gutted = JSON.parse(schemaText);
    delete gutted.definitions.application.allOf[0].then;
    const result = report(
      inspect(asSchema(JSON.stringify(gutted)), asRegistry(envelope(entry({ status: 'Live' }))))
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('the Registry was not read at all');
  });

  it('without letting a schema property name forge a line either', () => {
    // A pointer is built from property names, and a name is not this module's
    // own prose. Unescaped, a name carrying a newline fakes a line inside the
    // refusal exactly as a Registry value does, and the schema half was the half
    // that was still raw.
    const widened = JSON.parse(schemaText);
    // The offending name carries the finding, so the pointer the refusal prints
    // is the one built from it.
    widened.definitions.application.properties['evil\n    /nothing-to-see-here: fine'] = { formatt: 'uri' };
    const result = report(inspect(asSchema(JSON.stringify(widened)), asRegistry(registryText)));

    expect(result.ok).toBe(false);
    // `~1` is RFC 6901's own escape for a `/` inside a pointer token, and `\n`
    // is this module's. Both have to be applied, or the pointer is either
    // ambiguous or a forged line.
    expect(result.message).toContain(String.raw`evil\n    ~1nothing-to-see-here: fine`);
    const forged = result.message.split('\n').filter((line) => line.includes('nothing-to-see-here'));
    expect(forged, 'a schema property name printed a line of its own').toHaveLength(1);
  });

  it('a byte order mark, which the authoring host writes and JSON.parse rejects', () => {
    // A U+FEFF at the head of the file makes `JSON.parse` throw at position 0,
    // so a perfectly valid Registry reads as malformed with a message about a
    // character its author cannot see. Both files are stripped of a leading one
    // before the parse, and only a leading one.
    const marked = report(inspect(asSchema(`\uFEFF${schemaText}`), asRegistry(`\uFEFF${registryText}`)));

    expect(marked.ok, marked.message).toBe(true);
    // The committed pair, so the count is whatever the Registry currently
    // carries. Asserting a literal here would make every added application a
    // failure in a case that is about an invisible character.
    expect(marked.message).toMatch(/\d+ applications?, valid/);
  });

  it('and still refuses a byte order mark that is inside the file rather than at its head', () => {
    const inside = against(`{\uFEFF "$schema": "./registry.schema.json", "applications": [] }`);

    expect(inside.ok).toBe(false);
    expect(inside.message).toContain('is not JSON');
  });

  // DW-28: `JSON.parse` keeps the last of two equal keys and says nothing, so
  // without the scanner each fixture below validates (the second one as `Live`
  // with no `live` URL hidden behind the surviving `Complete`).
  it('an entry carrying the same key twice, naming the file, the entry, the key and the line', () => {
    const text = envelope(entry(), entry({ id: 'other-app' })).replace(
      '"id": "other-app",',
      '"id": "other-app",\n      "status": "Live",'
    );
    // The line of the second `status` in that entry, the one the parser kept.
    const lines = text.split('\n');
    const live = lines.findIndex((line) => line.includes('"Live"'));
    const second = lines.findIndex((line, n) => n > live && line.includes('"status"')) + 1;
    const result = against(text);

    expect(result.ok, 'a duplicated key validated: JSON.parse kept the last and the gate never saw the first').toBe(false);
    expect(result.message).toContain(
      `${REGISTRY} carries a duplicate key: /applications/1 carries the key "status" twice (line ${second}).`
    );
  });

  it('the same key twice in the schema, which is the same refusal on the other file', () => {
    const result = report(
      inspect(asSchema('{ "type": "object", "required": ["a"], "required": [] }'), asRegistry(registryText))
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`${SCHEMA} carries a duplicate key: (the schema root) carries the key "required" twice (line 1).`);
  });

  it('a duplicated key holding a control character, escaped once and never forging a line', () => {
    const result = against(envelope(entry()).replace('"id": "demo-app",', '"id": "demo-app",\n      "a\\nb": 1, "a\\nb": 2,'));

    expect(result.message).toContain(String.raw`carries the key "a\nb" twice`);
  });

  it('two spellings of one key, compared decoded as the parser compares them', () => {
    const text = envelope(entry()).replace(
      '"$schema": "./registry.schema.json",',
      '"$schema": "./registry.schema.json",\n  "\\u0024schema": "./registry.schema.json",'
    );
    const result = against(text);

    expect(result.ok).toBe(false);
    expect(result.message).toContain('carries the key "$schema" twice');
  });

  it('and accepts one key name used once in each of two objects, or as a value beside itself', () => {
    const result = against(envelope(entry({ name: 'status' }), entry({ id: 'other-app' })));

    expect(result.ok, result.message).toBe(true);
  });

  it('a Live entry with no live URL, naming which half of FR-6 failed', () => {
    const result = against(envelope(entry({ status: 'Live' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0');
    expect(result.message).toContain('"live" is required');
    expect(result.message).toContain('first half');
    expect(result.message).toContain('FR-6');
  });

  it('an Archived entry carrying a live URL, naming the other half', () => {
    const result = against(envelope(entry({ status: 'Archived', live: 'https://gone.cuatro.dev' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0');
    expect(result.message).toContain('second half');
    expect(result.message).toContain('FR-28');
  });

  it('and passes both halves when the entry satisfies them', () => {
    const ok = against(
      envelope(
        entry({ status: 'Live', live: 'https://cuatro.dev' }),
        entry({ id: 'gone', status: 'Archived', absorbed_into: 'demo-app' })
      )
    );

    expect(ok.ok, ok.message).toBe(true);
    expect(ok.message).toContain('2 applications');
  });

  it('a fifth status, listing the four permitted values', () => {
    const result = against(envelope(entry({ status: 'Retired' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/status');
    expect(result.message).toContain('"Live", "Complete", "In progress", "Archived"');
  });

  it('an entry with no demo, saying absence is not a way to say "not applicable"', () => {
    const without = entry();
    delete without.demo;
    const result = against(envelope(without));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"demo" is required here and is absent');
    expect(result.message).toContain('absence is never a permitted way to say "not applicable"');
    expect(result.message).toContain('AD-5');
  });

  it('an entry with no identity, on the same rule and with its own reason', () => {
    const without = entry();
    delete without.identity;
    const result = against(envelope(without));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"identity" is required here and is absent');
    expect(result.message).toContain('AD-12');
  });

  it('an unknown field, naming it and additionalProperties', () => {
    const result = against(envelope(entry({ licence: 'MIT' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/licence');
    expect(result.message).toContain('additionalProperties is false');
  });

  it('two entries sharing an id, naming the id, both indexes and the rule beyond the schema', () => {
    const result = against(envelope(entry(), entry({ name: 'A second spelling of one application' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/1/id');
    expect(result.message).toContain('/applications/0');
    expect(result.message).toContain('"demo-app"');
    expect(result.message).toContain(BEYOND_THE_SCHEMA);
    expect(result.message).toContain('AD-3');
  });

  it('an absorbed_into naming no entry, which draft-07 cannot express at all', () => {
    const result = against(envelope(entry({ absorbed_into: 'ghost-app' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/absorbed_into');
    expect(result.message).toContain('"ghost-app"');
    expect(result.message).toContain('AD-6');
    expect(result.message).toContain(BEYOND_THE_SCHEMA);
    // AD-6 as widened by the Operator ruling of 2026-09-24: the refusal teaches
    // the meaning in force, not "where its code now lives".
    expect(result.message).toContain('has been, or is set to be, folded into');
    expect(result.message).not.toContain('now lives');
  });

  it('an entry absorbing itself, which resolves and is still wrong', () => {
    const result = against(envelope(entry({ absorbed_into: 'demo-app' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/absorbed_into');
    expect(result.message, 'a self-reference was accepted because the id exists').toContain(
      "this entry's own"
    );
    expect(result.message).toContain(BEYOND_THE_SCHEMA);
    expect(result.message).toContain('has been, or is set to be, folded into');
    expect(result.message).not.toContain('now lives');
  });

  it('a family carried by one entry alone, because a family groups (FR-11)', () => {
    const result = against(
      envelope(
        entry({ family: 'tracker-family' }),
        entry({ id: 'second-app', family: 'other-family' })
      )
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/family');
    expect(result.message).toContain('/applications/1/family');
    expect(result.message).toContain('FR-11');
    expect(result.message, 'a lonely family was reported for one entry but not the other').toContain(
      '2 violations'
    );
    expect(result.message).toContain(BEYOND_THE_SCHEMA);
  });

  it('a four-sentence description, naming the pointer, the count and FR-8', () => {
    const result = against(envelope(entry({ description: 'One thing. Then another. Then a third. And a fourth.' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/description');
    expect(result.message).toContain('4 sentences');
    expect(result.message).toContain('FR-8');
    expect(result.message).toContain('never four');
    expect(result.message).toContain(BEYOND_THE_SCHEMA);
  });

  it('and a description carrying no sentence end at all, in its own words', () => {
    // "One to three sentences" is a range and this is the other end of it. The
    // wording is deliberately not the overrun's: this value did not break
    // "never four", and an author told it did goes looking for a sentence to
    // delete rather than for the full stop they left off.
    const result = against(envelope(entry({ description: 'A description someone stopped writing' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/description');
    expect(result.message).toContain('no sentence end at all');
    expect(result.message).toContain('one to three sentences');
    expect(
      result.message,
      'the underrun cites "never four", a rule this value did not break'
    ).not.toContain('never four');
  });

  it('a description ending in the punctuation the other half of this rule mandates', () => {
    // The contradiction the review found, as a standing case. The counter's
    // first form was a bare terminator before whitespace or end, so a
    // description ending in a typeset ellipsis, or in a full stop inside a
    // closing curly quote, counted **zero** sentences and was refused citing
    // "never four", while the punctuation half refuses the untypeset forms and
    // therefore requires exactly those shapes. The two halves of one rule may
    // never contradict each other on a shape the rule itself mandates.
    //
    // Built from code points, so this source file carries neither an ellipsis
    // nor a curly quote of its own.
    const ellipsis = String.fromCodePoint(0x2026);
    const openQuote = String.fromCodePoint(0x201c);
    const closeQuote = String.fromCodePoint(0x201d);

    for (const [what, description] of [
      ['a typeset ellipsis', `It reads EPUB, PDF and more${ellipsis}`],
      ['a full stop inside a closing curly quote', `It is called ${openQuote}a contract.${closeQuote}`],
      ['a full stop inside a bracket', 'It reads EPUB (and PDF.)'],
      ['a closing bracket after the stop', 'It reads EPUB (and PDF).'],
      ['three of them, the last closing a quote', `One. Two. It is ${openQuote}three.${closeQuote}`],
    ] as const) {
      const result = against(envelope(entry({ description })));
      expect(result.ok, `${what}: ${result.message}`).toBe(true);
    }

    // And the count is still taken, so the closers did not turn the counter off:
    // four sentences ending the same way is still four.
    const four = against(
      envelope(entry({ description: `One. Two. Three. It is ${openQuote}four.${closeQuote}` }))
    );
    expect(four.ok, 'the closing-punctuation allowance swallowed the count').toBe(false);
    expect(four.message).toContain('4 sentences');
  });

  it('a banned adjective as a whole word, naming the text it matched', () => {
    // The half that cannot be a schema rule. `not` with a `pattern` is
    // implemented and would bind, but patterns compile with no flags, so a
    // case-insensitive list needs character classes, and `not`'s refusal says
    // only "this value matches a shape the schema forbids here". An editorial
    // gate that cannot name the word teaches nothing, and teaching the author is
    // the whole of what this rule is for.
    const result = against(envelope(entry({ description: 'A Blazing renderer for cutting-edge lists.' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/description');
    // The text as the author wrote it, not the list entry it matched against.
    // Reporting the lowercase stem sends an author looking for a word that is
    // not in their description.
    expect(result.message, 'the refusal named the list entry rather than the text found').toContain(
      '"Blazing"'
    );
    expect(result.message).toContain('"cutting-edge"');
    expect(result.message).toContain('powerful, seamless, cutting-edge, modern, beautiful, blazing');
  });

  it('and passes honest prose that merely contains one, which is the accepted cost', () => {
    // Substring matching shipped first and refused both of these. FR-8 bans six
    // words by name; "modernization" and "trailblazing" are not those words, and
    // a rule that refuses honest prose is switched off by the next author rather
    // than read. "blazingly" passing with them is the recorded cost of the same
    // ruling.
    for (const description of [
      'A modernization of the tool it replaces.',
      'A trailblazing approach to picking one entry.',
      'It renders blazingly quickly on a long list.',
    ]) {
      const result = against(envelope(entry({ description })));
      expect(result.ok, `${description} was refused: ${result.message}`).toBe(true);
    }
  });

  it('first person across the whole set, without colliding with a word that contains one', () => {
    const result = against(
      envelope(entry({ description: 'We publish it on Wednesday, for our own use.' }))
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"We"');
    expect(result.message).toContain('"our"');
    expect(result.message).toContain('first-person');

    // The six the first implementation missed. The story's matrix listed `I`,
    // `we`, `our` and `my` as examples and they shipped as the definition, so a
    // description reading "It shows us the file and gives me mine" passed a rule
    // advertised as banning first person.
    for (const word of ['us', 'ours', 'mine', 'me', 'myself', 'ourselves']) {
      const refused = against(envelope(entry({ description: `It hands ${word} the file.` })));
      expect(refused.ok, `"${word}" passed a rule that bans first person`).toBe(false);
      expect(refused.message).toContain(`"${word}"`);
    }

    // And the collisions the rule must not make. "Wednesday" carries "we",
    // "four" carries "our", "because" carries "us", "some" carries "me" and
    // "mist" carries "i": a substring match would refuse every one of them.
    const innocent = against(
      envelope(
        entry({
          description: 'On Wednesday it lists four items, because some of them arose from a mist.',
        })
      )
    );
    expect(innocent.ok, innocent.message).toBe(true);
  });

  it('an untypeset form in name or description, and never in an id or a URL', () => {
    // UX-DR38 governs the copy a Visitor reads. It read every string in the
    // Registry until the review, which made a repository whose name carries a
    // double hyphen an unfixable refusal: the gate demanded an em dash and the
    // story separately forbids altering a `source` URL, and the demanded repair
    // 404s the entry. Nothing tripped it, which is what made it a trap.
    const quoted = against(envelope(entry({ description: 'It calls the file a "contract".' })));
    const dashed = against(envelope(entry({ name: 'Demo -- App' })));
    const trailed = against(envelope(entry({ description: 'It reads EPUB, PDF and more...' })));

    expect(quoted.ok).toBe(false);
    expect(quoted.message).toContain('/applications/0/description');
    expect(quoted.message).toContain('a straight double quote');
    expect(quoted.message).toContain('a curly quote');

    expect(dashed.ok).toBe(false);
    expect(dashed.message, 'the rule reads description alone, not name too').toContain(
      '/applications/0/name'
    );
    expect(dashed.message).toContain('a double hyphen');
    expect(dashed.message).toContain('an em dash');

    expect(trailed.ok).toBe(false);
    expect(trailed.message).toContain('three periods');
    expect(trailed.message).toContain('an ellipsis');

    // The machine-readable fields, which are left alone. **`source` and `live`
    // are where the exposure actually was**: the `id` and `family` patterns are
    // kebab-case and refuse a double hyphen on their own, so the schema already
    // covers those two, while the URL pattern permits one and a repository
    // really can be named that way. The only repair the rule could have demanded
    // is one that breaks the link FR-6 exists to provide.
    const machine = against(
      envelope(
        entry({
          status: 'Live',
          source: 'https://github.com/luigiespinosa/demo--app',
          live: 'https://demo--app.example/a...b',
        })
      )
    );
    expect(machine.ok, `a machine-readable field was refused for punctuation: ${machine.message}`).toBe(
      true
    );
  });

  it('and reports every form a single string carries, rather than the first', () => {
    // The unit case below covers one form per field. This is the case that was
    // missing: two forms in one value, which is what an author who has not read
    // UX-DR38 actually writes.
    const result = against(envelope(entry({ description: 'It says "hi" and then trails off...' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('a straight double quote');
    expect(result.message).toContain('three periods');
    expect(result.message, 'only one of the two forms in one string was reported').toContain(
      '2 violations'
    );
  });

  it('and passes the fixture every other case in this file is built from', () => {
    // The positive control the editorial rule needs most. Its own `description`
    // feeds every fixture in this suite, so a rule that refused it would turn
    // one bad regular expression into a hundred failures naming nothing.
    const result = against(envelope(entry()));

    expect(result.ok, result.message).toBe(true);
    // From the rule list, so this goes red if the rule leaves the pipeline. A
    // literal here would stay green, which is the defect the review found in the
    // first implementation of this very assertion.
    const editorial = RULES_BEYOND_THE_SCHEMA.find((rule) => rule.name === 'editorial voice');
    expect(editorial, 'the editorial rule is no longer in the rule list at all').toBeDefined();
    expect(result.message).toContain(String(editorial?.clause));
  });

  it('all four rules beyond the schema in one run, so none of them masks another', () => {
    // Fixture A of the first 2026-09-03 demonstration, extended by Story 2-6
    // for the fourth rule. Each rule fires once, which is
    // what makes a refusal naming three of the four proof that the fourth
    // stopped working rather than proof that it passed.
    const result = against(
      envelope(
        entry({ id: 'alpha', absorbed_into: 'ghost-app' }),
        entry({ id: 'beta', absorbed_into: 'beta' }),
        entry({ id: 'alpha', family: 'lonely-family' }),
        entry({ id: 'delta', description: 'One thing. Then another. Then a third. And a fourth.' })
      )
    );

    expect(result.ok).toBe(false);
    // Five violations across four rules: the duplicate id, both halves of the
    // reference rule, the lonely family, and the four-sentence description.
    expect(result.message).toContain('5 violations');
    expect(result.message).toContain('/applications/2/id');
    expect(result.message).toContain('/applications/0/absorbed_into');
    expect(result.message).toContain('/applications/1/absorbed_into');
    expect(result.message).toContain('/applications/2/family');
    expect(result.message).toContain('/applications/3/description');
  });

  it('and passes both reference rules when the entries resolve, so they can be satisfied', () => {
    const result = against(
      envelope(
        entry({ family: 'tracker-family' }),
        entry({ id: 'second-app', family: 'tracker-family', absorbed_into: 'demo-app' })
      )
    );

    expect(result.ok, result.message).toBe(true);
    expect(result.message).toContain('every reference resolves');
  });

  it('an envelope with no $schema, because AD-4 authoring hook is required', () => {
    const result = against(
      JSON.stringify({ contract_version: '1.0.0', applications: [] })
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"$schema" is required here and is absent');
    expect(result.message).toContain("AD-4's authoring half");
  });

  it('an envelope whose $schema points somewhere else', () => {
    const result = against(
      JSON.stringify({ $schema: '../elsewhere.json', contract_version: '1.0.0', applications: [] })
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/$schema');
    expect(result.message).toContain('is not "./registry.schema.json"');
  });

  it('a contract_version that is not semver, and an unknown envelope field', () => {
    const result = against(
      JSON.stringify({ $schema: './registry.schema.json', contract_version: '1.0', applications: [], notes: 'x' })
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/contract_version');
    expect(result.message).toContain('/notes');
  });

  it('three entries each broken differently, reporting every one in a single run', () => {
    const result = against(
      envelope(
        entry({ id: 'first', status: 'Retired' }),
        entry({ id: 'second', tech: [] }),
        entry({ id: 'third', source: 'http://insecure.example' })
      )
    );

    expect(result.ok).toBe(false);
    expect(result.message).toContain('3 violations');
    expect(result.message).toContain('/applications/0/status');
    expect(result.message).toContain('/applications/1/tech');
    expect(result.message).toContain('/applications/2/source');
  });

  it('and prints them sorted by pointer, not in the order the walk found them', () => {
    // The walk reaches `properties` before `additionalProperties`, so `id` is
    // found first and `aaa` second. Sorted output prints `aaa` first, and two
    // runs over one tree therefore print one string.
    const result = against(envelope(entry({ id: 'Not Kebab', aaa: 1 })));
    const message = result.message;

    expect(result.ok).toBe(false);
    expect(message.indexOf('/applications/0/aaa')).toBeGreaterThan(-1);
    expect(
      message.indexOf('/applications/0/aaa'),
      'the violations are unsorted, so two runs over one Registry can print two different messages'
    ).toBeLessThan(message.indexOf('/applications/0/id'));
  });

  it('and prints the same string twice for the same input', () => {
    const registry = envelope(entry({ id: 'A', tech: ['x', 'x'], licence: 'MIT' }));

    expect(against(registry).message).toBe(against(registry).message);
  });

  it('a tech array that repeats a value or is not strings, so the field means something', () => {
    const repeated = against(envelope(entry({ tech: ['Elixir', 'Elixir'] })));
    const empty = against(envelope(entry({ tech: ['Elixir', ''] })));
    const wrong = against(envelope(entry({ tech: 'Elixir' })));

    expect(repeated.ok).toBe(false);
    expect(repeated.message).toContain('/applications/0/tech/1');
    expect(empty.ok).toBe(false);
    expect(empty.message).toContain('/applications/0/tech/1');
    expect(wrong.ok).toBe(false);
    expect(wrong.message).toContain('expected array, found string');
  });

  it('an id that is not kebab-case, and a live URL that is not https', () => {
    const result = against(envelope(entry({ id: 'Demo_App', status: 'Live', live: 'http://demo.example' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain('/applications/0/id');
    expect(result.message).toContain('/applications/0/live');
  });

  it('a source that is a bare scheme with no host, and a live carrying a space', () => {
    // The two shapes `^https://` alone let through. Run against the whole gate
    // rather than against the pattern, so what is asserted is the verdict a
    // runner reaches and not a regular expression read out of the same file.
    const hostless = against(envelope(entry({ source: 'https://' })));
    const spaced = against(envelope(entry({ status: 'Live', live: 'https://demo.example/a b' })));

    expect(hostless.ok).toBe(false);
    expect(hostless.message).toContain('/applications/0/source');
    expect(spaced.ok).toBe(false);
    expect(spaced.message).toContain('/applications/0/live');

    // And a real URL still passes, so the tightening did not simply refuse
    // everything.
    const real = against(
      envelope(entry({ status: 'Live', live: 'https://cs-tracker.cuatro.dev/scores?page=2' }))
    );
    expect(real.ok, real.message).toBe(true);
  });

  it('without letting a Registry value forge a line inside the refusal', () => {
    // The Registry is hand-authored and committed, and the refusal is still
    // built from its contents. A name carrying a newline would otherwise fake a
    // line that reads like this gate's own prose and push the real violation out
    // of an operator's view. Same escaping, and the same reasoning, as
    // `ops/contract-purity.md` records under "Characters that forge or disguise
    // a line".
    const result = against(envelope(entry({ id: 'evil\n    /applications/9: fine' })));

    expect(result.ok).toBe(false);
    expect(result.message).toContain(String.raw`evil\n    /applications/9: fine`);
    const forged = result.message.split('\n').filter((line) => line.includes('/applications/9'));
    expect(forged, 'the forged text was printed as a line of its own').toHaveLength(1);
  });

  it('without drawing two different values as one string', () => {
    // The escaping has to be injective or it is a second way to hide. A value
    // written with a literal backslash and an `n` must not print as the value
    // carrying a real newline.
    const real = against(envelope(entry({ id: 'a\nb' }))).message;
    const literal = against(envelope(entry({ id: String.raw`a\nb` }))).message;

    expect(real).not.toBe(literal);
  });

  it('without letting a value be drawn as something other than what it is', () => {
    // `JSON.stringify` escapes the C0 range and stops there. U+2028 terminates a
    // line for a JavaScript reader and for some log viewers, U+202E reorders how
    // the rest of a value is drawn, U+009B is a C1 control a terminal reads as an
    // escape sequence introducer, and U+200B is drawn as nothing at all, so two
    // different ids render as one string. None of the four is caught by a code
    // point test that only knows about the C0 range.
    //
    // Built from code points rather than written into this file, so this source
    // carries no character that draws as something other than what it is.
    //
    // 0x7f is DEL and 0x07 is a C0 control. `JSON.stringify` escapes the C0
    // range and stops at 0x1f, so DEL passed straight through `show()` while
    // `printable()` escaped it: the two escapers disagreed about one character
    // and the one that prints every Registry value was the looser of the two.
    for (const point of [0x2028, 0x2029, 0x202e, 0x200f, 0x009b, 0x200b, 0x00ad, 0xfeff, 0x7f, 0x07]) {
      const hidden = String.fromCodePoint(point);
      const result = against(envelope(entry({ id: `probe${hidden}` })));

      expect(result.ok).toBe(false);
      expect(result.message, `U+${point.toString(16)} reached the operator's log as itself`).not.toContain(hidden);
      expect(result.message).toContain(`\\u${point.toString(16).padStart(4, '0')}`);
    }

    // And the escaping stays injective across that class: two ids differing only
    // by which invisible character they carry are two ids, and an operator who
    // cannot tell them apart in the log cannot act on either. Both fixtures are
    // refusals, so the two messages compared are two refusals.
    const idWith = (point: number) => against(envelope(entry({ id: `probe${String.fromCodePoint(point)}` })));
    expect(idWith(0x200b).ok).toBe(false);
    expect(idWith(0x200c).ok).toBe(false);
    expect(idWith(0x200b).message).not.toBe(idWith(0x200c).message);
  });

  it('and cuts a long value by code point, so it never emits half a character', () => {
    // A value longer than the quoting limit is truncated, and a cut by UTF-16
    // code unit can land between the two halves of an astral character and emit
    // a lone surrogate: a code point neither escaper describes and no terminal
    // draws. Cut by code point, that is not reachable.
    const result = against(envelope(entry({ id: '\u{1F600}'.repeat(200) })));

    expect(result.ok).toBe(false);
    expect(result.message, 'the value was not truncated, so this case measured nothing').toContain('...');
    const lone = [...result.message].filter((character) => {
      const point = character.codePointAt(0) ?? 0;
      return point >= 0xd800 && point <= 0xdfff;
    });
    expect(lone, 'the truncation split a surrogate pair').toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// The pure parts, exercised where the whole message would say less.
// ---------------------------------------------------------------------------

describe('the validator itself', () => {
  it('names the rule and the schema pointer on every violation, so a defect is traceable', () => {
    const violations = validate(shippedSchema, JSON.parse(envelope(entry({ status: 'Retired' }))));

    expect(violations).toHaveLength(1);
    expect(violations[0].instance).toBe('/applications/0/status');
    expect(violations[0].rule).toBe('enum');
    expect(violations[0].schema).toBe('#/definitions/application/properties/status/enum');
  });

  it('reports one complaint for a wrong-typed value, not one per keyword it then skipped', () => {
    const violations = validate(shippedSchema, JSON.parse(envelope(entry({ status: 7 }))));

    expect(violations).toHaveLength(1);
    expect(violations[0].rule).toBe('type');
  });

  it('refuses a Registry it validated but could not count, rather than passing over it', () => {
    // The refusal that makes "a green run means the Registry was read" true. It
    // fires only when the schema has stopped requiring `applications`, so the
    // fixture is a schema that no longer does: the envelope then validates, the
    // gate has nothing to count, and a pass there would be a green run over a
    // Registry with no application list at all.
    const loosened = JSON.parse(schemaText);
    loosened.required = loosened.required.filter((name: string) => name !== 'applications');
    const result = report(
      inspect(
        asSchema(JSON.stringify(loosened)),
        asRegistry(JSON.stringify({ $schema: './registry.schema.json', contract_version: '1.0.0' }))
      )
    );

    expect(result.ok, 'a Registry with no application list was reported as valid').toBe(false);
    expect(result.message).toContain('no application list this gate could count');
    expect(result.message).toContain('the schema stopped requiring one');
  });

  it('takes the else branch when the if does not match, not only the then branch', () => {
    // `else` is implemented and the shipped schema uses neither `else` nor a
    // schema-form `additionalProperties`, so both are refusals with no standing
    // case: implemented, exercised by nothing, and free to stop working. Same
    // argument this file makes everywhere else.
    const schema = {
      type: 'object',
      if: { required: ['kind'], properties: { kind: { const: 'a' } } },
      then: { required: ['onlyOnA'] },
      else: { required: ['onlyOffA'] },
    };

    expect(validate(schema, { kind: 'a', onlyOnA: 1 })).toEqual([]);
    expect(validate(schema, { kind: 'b', onlyOffA: 1 })).toEqual([]);
    expect(validate(schema, { kind: 'a' })[0].detail).toContain('"onlyOnA"');
    const off = validate(schema, { kind: 'b' });
    expect(off, 'the else branch was never applied, so half the condition asserts nothing').toHaveLength(1);
    expect(off[0].detail).toContain('"onlyOffA"');
    expect(off[0].schema).toContain('/else/');
  });

  it('applies the schema form of additionalProperties, not only the false form', () => {
    const schema = {
      type: 'object',
      properties: { named: { type: 'string' } },
      additionalProperties: { type: 'number' },
    };

    expect(validate(schema, { named: 'x', extra: 7 })).toEqual([]);
    const wrong = validate(schema, { named: 'x', extra: 'seven' });
    expect(wrong, 'an additional property was validated against nothing').toHaveLength(1);
    expect(wrong[0].instance).toBe('/extra');
    expect(wrong[0].detail).toContain('expected number, found string');
  });

  it('applies the duplicate-id rule to ids only, and reports every repeat', () => {
    const registry = { applications: [{ id: 'a' }, { id: 'b' }, { id: 'a' }, { id: 'a' }] };

    expect(duplicateIds(registry).map((violation) => violation.instance)).toEqual([
      '/applications/2/id',
      '/applications/3/id',
    ]);
    expect(duplicateIds({ applications: [] })).toEqual([]);
    expect(duplicateIds({}), 'a Registry with no list produced a duplicate-id finding').toEqual([]);
  });

  it('applies the absorbed_into rule to strings only, and reports every dangling value', () => {
    // A non-string value is the schema's to reject. Reporting it here as well
    // would print two complaints for one defect, which is the same argument the
    // `type` keyword's early return above makes.
    expect(danglingAbsorbedInto({ applications: [{ id: 'a', absorbed_into: 7 }] })).toEqual([]);
    expect(danglingAbsorbedInto({ applications: [] })).toEqual([]);
    expect(danglingAbsorbedInto({}), 'a Registry with no list produced a reference finding').toEqual([]);

    const findings = danglingAbsorbedInto({
      applications: [
        { id: 'a', absorbed_into: 'b' },
        { id: 'b', absorbed_into: 'gone' },
        { id: 'c', absorbed_into: 'also-gone' },
      ],
    });
    expect(findings.map((violation) => violation.instance)).toEqual([
      '/applications/1/absorbed_into',
      '/applications/2/absorbed_into',
    ]);
  });

  it('counts family members across every entry, so a real pair is never reported', () => {
    expect(
      lonelyFamilies({ applications: [{ id: 'a', family: 'f' }, { id: 'b', family: 'f' }] }),
      'a family carried by two entries was reported as lonely'
    ).toEqual([]);
    expect(lonelyFamilies({ applications: [] })).toEqual([]);
    expect(lonelyFamilies({}), 'a Registry with no list produced a family finding').toEqual([]);
    // Same deferral to the schema the absorbed_into rule makes, for the same
    // reason: a wrong-typed field is one defect and gets one complaint.
    expect(lonelyFamilies({ applications: [{ id: 'a', family: 7 }] })).toEqual([]);

    // Three entries, two families, one of which is a pair. Only the single is
    // reported, and it is reported once rather than once per entry examined.
    const findings = lonelyFamilies({
      applications: [
        { id: 'a', family: 'paired' },
        { id: 'b', family: 'paired' },
        { id: 'c', family: 'alone' },
      ],
    });
    expect(findings.map((violation) => violation.instance)).toEqual(['/applications/2/family']);
  });

  it('reads name and description as strings only, and no other field at all', () => {
    // Same deferral to the schema the other two reference rules make, for the
    // same reason: a wrong-typed field is one defect and gets one complaint.
    expect(editorialVoice({ applications: [{ id: 'a', description: 7 }] })).toEqual([]);
    expect(editorialVoice({ applications: [{ id: 'a', name: 7, description: 'One thing.' }] })).toEqual([]);
    expect(editorialVoice({ applications: [] })).toEqual([]);
    expect(editorialVoice({}), 'a Registry with no list produced an editorial finding').toEqual([]);
    expect(editorialVoice('not a Registry at all')).toEqual([]);

    // The envelope is not walked. It was until the review, along with every
    // other string in the document, which is how a `source` URL came to be
    // refused for a double hyphen.
    expect(
      editorialVoice({ $schema: './registry...json', applications: [] }),
      'the rule still walks the envelope, so a URL or an id can be refused for punctuation'
    ).toEqual([]);
    expect(
      editorialVoice({
        applications: [
          { id: 'a--b', description: 'One thing.', source: 'https://example.test/a--b', family: 'f--g' },
        ],
      }),
      'a machine-readable field was refused for punctuation'
    ).toEqual([]);

    // One finding per form per field: a `name` and a `description` each
    // carrying a different form produce two, at their own pointers.
    const across = editorialVoice({
      applications: [{ id: 'a', name: 'A -- B', description: 'It trails off... and stops.' }],
    });
    expect(across.map((violation) => violation.instance)).toEqual([
      '/applications/0/description',
      '/applications/0/name',
    ]);

    // And two forms inside **one** string produce two findings at one pointer,
    // which is the case the comment above this block used to claim while the
    // fixture below it spread the two forms across two fields.
    const within = editorialVoice({
      applications: [{ id: 'a', name: 'A', description: 'It says "hi" and trails off...' }],
    });
    expect(within).toHaveLength(2);
    expect(within.map((violation) => violation.instance)).toEqual([
      '/applications/0/description',
      '/applications/0/description',
    ]);
  });

  it('refuses a subschema that is not an object, rather than applying nothing', () => {
    // A boolean schema is legal draft-07 and is not implemented here. Left
    // unaudited it would apply no rule at all and the gate would be green over
    // whatever it guarded.
    const findings = auditSchema({ type: 'object', properties: { a: true } });

    expect(findings).toHaveLength(1);
    expect(findings[0].pointer).toBe('/properties/a');
  });

  it('refuses a pattern that will not compile, which is a rule nothing can enforce', () => {
    const findings = auditSchema({ type: 'string', pattern: '([' });

    expect(findings).toHaveLength(1);
    expect(findings[0].detail).toContain('will not compile');
  });

  it('refuses a $ref to a definition the schema does not carry', () => {
    const findings = auditSchema({ type: 'object', properties: { a: { $ref: '#/definitions/nowhere' } } });

    expect(findings).toHaveLength(1);
    expect(findings[0].detail).toContain('does not define');
  });

  it('reports every unsupported keyword in one pass, sorted by schema pointer', () => {
    const findings = auditSchema({
      type: 'object',
      properties: { b: { anyOf: [] }, a: { format: 'uri' } },
    });

    expect(findings.map((finding) => finding.pointer)).toEqual([
      '/properties/a/format',
      '/properties/b/anyOf',
    ]);
  });
});

// ---------------------------------------------------------------------------
// The real read path, through the binary the CI job actually runs.
// ---------------------------------------------------------------------------

describe('the gate as the job runs it', () => {
  // The module resolves both files at `../contracts/`, so a scratch copy of it
  // one directory below a scratch `contracts/` exercises the real read, the real
  // parse and the real exit code without ever touching the committed pair.
  const runBeside = (build: (contracts: string) => void) =>
    withRoot((root) => {
      const contracts = join(root, 'contracts');
      mkdirSync(contracts, { recursive: true });
      build(contracts);
      const ops = join(root, 'ops');
      mkdirSync(ops, { recursive: true });
      const copy = join(ops, 'registry-schema.mjs');
      copyFileSync(GATE, copy);
      return spawned(spawnSync(process.execPath, [copy], { encoding: 'utf8' }));
    });

  it('exits 0 against the committed pair and says what it read', () => {
    const run = spawned(spawnSync(process.execPath, [GATE], { encoding: 'utf8' }));

    expect(run.status, `${run.stdout}${run.stderr}`).toBe(0);
    expect(run.stdout).toContain(REGISTRY);
    expect(run.stdout).toContain(SCHEMA);
    expect(run.stderr).toBe('');
  });

  it('prints the same line from any working directory, so a runner and a checkout agree', () => {
    const here = spawned(spawnSync(process.execPath, [GATE], { encoding: 'utf8' }));
    const inOps = spawned(
      spawnSync(process.execPath, [GATE], { encoding: 'utf8', cwd: resolve(process.cwd(), 'ops') })
    );

    expect(inOps.status, `${inOps.stdout}${inOps.stderr}`).toBe(0);
    expect(inOps.stdout).toBe(here.stdout);
    // A backslash here would mean a Windows checkout and an Ubuntu runner print
    // two different strings for one run.
    expect(here.stdout).not.toContain('\\');
  });

  it('exits 1 and writes the refusal to stderr when the Registry is malformed', () => {
    const run = runBeside((contracts) => {
      copyFileSync(SCHEMA_FILE, join(contracts, 'registry.schema.json'));
      writeFileSync(
        join(contracts, 'registry.json'),
        JSON.stringify({ $schema: './registry.schema.json', contract_version: '1.0.0', applications: [{}] }),
        'utf8'
      );
    });

    expect(run.status).toBe(1);
    expect(run.stderr).toContain('AD-4');
    expect(run.stderr).toContain('/applications/0');
    expect(run.stdout).toBe('');
  });

  it('exits 1 when the Registry is absent, rather than passing over nothing', () => {
    const run = runBeside((contracts) => copyFileSync(SCHEMA_FILE, join(contracts, 'registry.schema.json')));

    expect(run.status, `${run.stdout}${run.stderr}`).toBe(1);
    expect(run.stderr).toContain(REGISTRY);
    expect(run.stderr).toContain('ENOENT');
  });

  it('exits 1 when the schema is absent, which is the same refusal on the other file', () => {
    const run = runBeside((contracts) => copyFileSync(REGISTRY_FILE, join(contracts, 'registry.json')));

    expect(run.status, `${run.stdout}${run.stderr}`).toBe(1);
    expect(run.stderr).toContain(SCHEMA);
  });

  it('reads no argument, so nothing at the call site can point it somewhere else', () => {
    const run = withRoot((root) => {
      const contracts = join(root, 'contracts');
      mkdirSync(contracts, { recursive: true });
      copyFileSync(SCHEMA_FILE, join(contracts, 'registry.schema.json'));
      writeFileSync(join(contracts, 'registry.json'), '{}', 'utf8');
      return spawned(spawnSync(process.execPath, [GATE, contracts], { encoding: 'utf8' }));
    });

    // The argument named a directory carrying an invalid Registry. A gate that
    // honoured it would exit 1 here, and would be a gate any caller could point
    // at a file that happens to be valid.
    expect(run.status, `${run.stdout}${run.stderr}`).toBe(0);
  });

  it('reads no environment variable either, which is the same hole with a different shape', () => {
    // Asserted on the source rather than by guessing at a variable name, so a
    // future variable cannot slip past a case that only knew the old one.
    const source = readFileSync(GATE, 'utf8');
    const instructions = source
      .split('\n')
      .filter((line) => !line.trim().startsWith('//') && !line.trim().startsWith('*'))
      .join('\n');

    expect(instructions).not.toContain('process.env');
    expect(instructions, 'node:process is a route to the environment that spells no "process.env"').not.toMatch(
      /from\s*['"]node:process['"]/
    );
    const argv = [...instructions.matchAll(/process\.argv[^\s,;)]*/g)].map((match) => match[0]);
    expect(argv.length).toBeGreaterThan(0);
    for (const use of argv) {
      expect(use, 'the gate reads an argv position other than the script path').toBe('process.argv[1]');
    }
  });

  it('imports only node builtins, which is what lets the job install nothing', () => {
    const source = readFileSync(GATE, 'utf8');
    const specifiers = [...source.matchAll(/^import\s[^'"]*['"]([^'"]+)['"]/gm)].map((match) => match[1]);

    expect(specifiers.length).toBeGreaterThan(0);
    for (const specifier of specifiers) expect(specifier).toMatch(/^node:/);
  });

  it('reaches for no dependency by any other route either, ajv included', () => {
    // The job installs nothing on purpose, so a package specifier reached at
    // runtime is a hard crash on the very run the "still validates when the
    // install fails" argument exists to cover.
    const source = readFileSync(GATE, 'utf8');
    const instructions = source
      .split('\n')
      .filter((line) => !line.trim().startsWith('//') && !line.trim().startsWith('*'))
      .join('\n');
    const dynamic = [...instructions.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);

    for (const specifier of dynamic) expect(specifier, 'a dynamic import reaches outside node:').toMatch(/^node:/);
    expect(instructions, 'createRequire is a route to a package the job never installs').not.toContain(
      'createRequire'
    );
    expect(instructions, 'a bare require() is the same route with a shorter name').not.toMatch(/\brequire\s*\(/);
    expect(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')).not.toContain('"ajv"');
  });

  it('never answers "not invoked directly" when it cannot tell', () => {
    // A guard that decides it was not invoked directly runs nothing and lets the
    // process exit 0: a gate failing open, which is the one outcome this whole
    // file exists to prevent. Asserted on the source, because reaching the
    // throwing branch needs a path the operating system will not resolve while
    // still being the script Node just executed.
    const source = readFileSync(GATE, 'utf8');
    const guard = source.slice(source.indexOf('function sameFile'));
    const fallback = guard
      .slice(guard.indexOf('catch'), guard.indexOf('\n}'))
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');

    expect(fallback.length, 'the invoked-directly guard has no catch to inspect').toBeGreaterThan(0);
    expect(fallback, 'the invoked-directly guard fails open when a path will not resolve').not.toMatch(
      /return\s+false/
    );
    expect(fallback, 'the fallback is not a comparison of the two paths').toMatch(/resolve\(.+===.+resolve\(/);
  });

  it('records the verdict before it writes, so a lost write callback cannot exit 0', () => {
    const source = readFileSync(GATE, 'utf8');
    const guarded = source.slice(source.indexOf('if (invokedDirectly)'));
    const instructions = guarded
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');
    const verdict = instructions.indexOf('process.exitCode');
    const write = instructions.indexOf('stream.write');

    expect(guarded.length, 'the invoked-directly block has no body to inspect').toBeGreaterThan(0);
    expect(verdict, 'the verdict is recorded nowhere outside the write callback').toBeGreaterThan(-1);
    expect(write, 'the message is written nowhere, so there is no ordering to hold').toBeGreaterThan(-1);
    expect(verdict, 'the verdict is recorded after the write, so a lost callback exits 0').toBeLessThan(write);
  });
});

// ---------------------------------------------------------------------------
// The workflow's own wiring, read as the data it is. Nothing executes `ci.yml`
// before it reaches `main`.
// ---------------------------------------------------------------------------

describe('the CI wiring', () => {
  // Line endings normalised before anything is matched. `.gitattributes` pins LF
  // by format and names no `.yml`, so this file arrives CRLF on a Windows
  // checkout and every anchored pattern below would miss on the authoring host
  // while passing on the runner.
  const workflow = atCollection(`${WORKFLOW} could not be read, and it is the file this block asserts.`, () =>
    readFileSync(WORKFLOW, 'utf8').replace(/\r\n/g, '\n')
  );
  const marker = '\njobs:\n';
  const found = workflow.indexOf(marker);
  if (found === -1) {
    throw new Error(`${HERE}: ${WORKFLOW} has no top-level "jobs:" key, so no job can be read out of it`);
  }
  const jobsSection = workflow.slice(found + marker.length);
  const JOB_ID = /^ {2}([A-Za-z_][A-Za-z0-9_-]*):$/gm;
  const jobNames = [...jobsSection.matchAll(JOB_ID)].map((match) => match[1]);

  const blockFor = (name: string): string => {
    const lines = jobsSection.split('\n');
    const start = lines.indexOf(`  ${name}:`);
    if (start === -1) throw new Error(`${HERE}: no job named ${name} in ${WORKFLOW}`);
    let end = lines.length;
    for (let index = start + 1; index < lines.length; index += 1) {
      if (/^ {2}[A-Za-z_]/.test(lines[index])) {
        end = index;
        break;
      }
    }
    return lines.slice(start, end).join('\n');
  };

  // The job's comments discuss `continue-on-error` and `if:` by name, so the
  // assertions below read its instructions rather than its prose.
  const instructionsOf = (name: string): string =>
    blockFor(name)
      .split('\n')
      .filter((line) => !line.trim().startsWith('#'))
      .join('\n');

  it(`carries a ${JOB} job`, () => {
    expect(jobNames, `the ${JOB} job is gone from ${WORKFLOW}, so AD-4 has no gate holding it`).toContain(JOB);
  });

  it('runs the gate this file tests, with no argument beside it', () => {
    const commands = [...instructionsOf(JOB).matchAll(/^\s*run: (.+)$/gm)].map((match) => match[1].trim());

    expect(commands, `the ${JOB} job runs something other than the gate, or runs more than one thing`).toEqual([
      'node ops/registry-schema.mjs',
    ]);
    expect(existsSync(GATE), 'the job names a script that is not in the tree').toBe(true);
  });

  it('never downgrades the job to a warning and never makes it conditional (AD-21)', () => {
    const instructions = instructionsOf(JOB);

    expect(instructions, `AD-21: the ${JOB} job may never be soft-failed`).not.toMatch(/continue-on-error\s*:/);
    expect(instructions, `AD-21: the ${JOB} job may never swallow a non-zero exit`).not.toContain('|| true');
    expect(instructions, `AD-21: the ${JOB} job may never be skipped`).not.toMatch(/^\s+if\s*:/m);
    // `needs:` is a skip condition wearing another name: `needs: test` would
    // drop the Registry gate on every run where the suite is already red.
    expect(instructions, `AD-21: the ${JOB} job may never be skipped because another job failed first`).not.toMatch(
      /^\s+needs\s*:/m
    );
  });

  it('runs where the record says it runs, on the Node the record says', () => {
    const instructions = instructionsOf(JOB);

    expect(instructions, 'ops/registry-schema.md tables ubuntu-latest').toMatch(/^\s+runs-on: ubuntu-latest$/m);
    expect(instructions, 'ops/registry-schema.md tables Node 24 through setup-node').toMatch(
      /^\s+node-version: 24$/m
    );
    expect(instructions, 'a container: would change what the recorded run means').not.toMatch(/^\s+container\s*:/m);
    expect(instructions, 'ops/registry-schema.md tables timeout-minutes: 5').toMatch(/^\s+timeout-minutes: 5$/m);
  });

  it('installs nothing, which is what makes it run when the install fails', () => {
    const actions = [...instructionsOf(JOB).matchAll(/^\s*- uses: (.+)$/gm)].map((match) => match[1].trim());

    expect(actions, `the ${JOB} job gained or lost an action step`).toEqual([
      'actions/checkout@v7',
      'actions/setup-node@v7',
    ]);
    expect(instructionsOf(JOB), 'the job installs, so it no longer runs when the install fails').not.toContain(
      'pnpm install'
    );
    expect(instructionsOf(JOB)).not.toContain('cache: pnpm');
    // From v5, `setup-node` caches automatically whenever `package.json` carries
    // a `packageManager` field, and this repository's does. The absence of a
    // `cache:` line above therefore stopped meaning "no cache" on its own, and
    // this is the line that still means it. Without it the action looks for a
    // pnpm this job never installs.
    expect(instructionsOf(JOB), 'setup-node will cache off packageManager unless this is here').toMatch(
      /^\s+package-manager-cache: false$/m
    );
  });

  it("declares no on: of its own, so it runs on the file's triggers and the two cannot drift", () => {
    expect(instructionsOf(JOB)).not.toMatch(/^\s+on\s*:/m);
    expect(workflow).toMatch(/^on:\n {2}push:\n {4}branches: \['\*\*'\]\n {2}pull_request:\n {4}branches: \[main\]$/m);
  });

  it('declares no env:, so no runner environment reaches the gate', () => {
    expect(instructionsOf(JOB), `the ${JOB} job gained an env: block`).not.toMatch(/^\s+env\s*:/m);
    // And none at the top level of the file either. A workflow-wide `env:`
    // reaches every job including this one, and the job block alone cannot see
    // it.
    expect(workflow, 'ci.yml gained a top-level env: block, which reaches every job in the file').not.toMatch(
      /^env\s*:/m
    );
  });

  it('sits after contract-purity, and adds no other job', () => {
    // Six jobs until Story 2-34 added `literal-conformance` after this one,
    // FR-17's blocking gate (AD-21), whose wiring is asserted in
    // `ops/__tests__/literal-conformance.test.ts` beside the module it runs.
    // Story 5.7 added `provider-swap`, FR-23's demonstration, wired in
    // `ops/__tests__/provider-swap.test.ts` beside the script it runs.
    // Story 9-21 added `traefik-routes`, DW-299's Traefik start, wired in
    // `ops/__tests__/traefik-routes.test.ts` beside the script it runs.
    expect(
      jobNames,
      'the order is a reader convenience, since jobs run in parallel. The set is not: a job added or removed' +
        ' here changes what holds AD-4 and AD-1 and what this suite has been told to expect'
    ).toEqual([
      'test',
      'tokens-contract',
      'fonts-contract',
      'contract-purity',
      JOB,
      'rendered-output',
      'literal-conformance',
      'provider-swap',
      'traefik-routes',
    ]);
  });

  it('leaves the six other jobs carrying the steps they carried', () => {
    // Not a byte comparison against the baseline commit, which the story
    // verified once by hand. This is the standing half: the six jobs still do
    // the six things they exist to do.
    expect(instructionsOf('test')).toContain('pnpm test --run');
    expect(instructionsOf('test')).toContain('pnpm typecheck');
    expect(instructionsOf('tokens-contract')).toContain('pnpm tokens:build');
    expect(instructionsOf('fonts-contract')).toContain('pnpm fonts:build');
    expect(instructionsOf('contract-purity')).toContain('node ops/contract-purity.mjs');
    expect(instructionsOf('literal-conformance')).toContain('node ops/literal-conformance.mjs');
    expect(instructionsOf('rendered-output')).toContain('pnpm test:e2e');
  });
});
