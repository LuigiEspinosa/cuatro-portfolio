import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { twoFactor } from "better-auth/plugins";

// Better Auth writes every field a plugin declares through the Prisma adapter, so a model that lacks
// one fails at runtime, never at build: the 1.7 upgrade added `verified`, `failedVerificationCount` and
// `lockedUntil` to `twoFactor`. This holds the models to what the installed Better Auth declares, so
// the next upgrade that adds a field fails here instead of at sign-in.
const SCHEMA = readFileSync(join(__dirname, "..", "schema.prisma"), "utf8");

/** The field names a Prisma model declares. */
function modelFields(model: string): string[] {
  const block = new RegExp(String.raw`^model ${model} \{([\s\S]*?)^\}`, "m").exec(SCHEMA)?.[1] ?? "";
  // A field line starts with its name; `@@` attributes and `//` comments start with neither.
  return [...block.matchAll(/^\s*(\w+)\s/gm)].flatMap(([, name]) => (name ? [name] : []));
}

describe("the Better Auth models in schema.prisma", () => {
  const plugin = twoFactor();

  it.each([
    ["twoFactor", "TwoFactor"],
    ["user", "User"],
  ] as const)("hold every field the two-factor plugin declares on %s", (table, model) => {
    const fields = plugin.schema[table].fields as Record<string, { fieldName?: string }>;
    const declared = Object.entries(fields).map(([key, field]) => field.fieldName ?? key);
    expect(declared.length, `the plugin declares no ${table} fields`).toBeGreaterThan(0);
    expect(modelFields(model)).toEqual(expect.arrayContaining(declared));
  });

  it("reads a model's fields and nothing else", () => {
    const fields = modelFields("TwoFactor");
    expect(fields).toEqual(expect.arrayContaining(["id", "secret", "backupCodes", "userId"]));
    expect(fields.some((name) => name.startsWith("@@"))).toBe(false);
    expect(modelFields("NoSuchModel")).toEqual([]);
  });
});
