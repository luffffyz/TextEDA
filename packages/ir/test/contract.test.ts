// Contract test: valid/ must pass, invalid/ must fail.
// These fixtures only prove the schema is self-consistent; golden files for `source → IR` land with the parser.
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { schemaKinds, validate, type SchemaKind } from "../src/index.ts";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const fixtureRoot = join(repoRoot, "tests/schemas");

function fixturesIn(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...fixturesIn(p));
    else if (entry.endsWith(".json")) out.push(p);
  }
  return out;
}

const kinds = schemaKinds as readonly SchemaKind[];

describe("IR contract fixtures", () => {
  for (const kind of kinds) {
    const validDir = join(fixtureRoot, "valid", kind);
    const invalidDir = join(fixtureRoot, "invalid", kind);
    // common holds shared definitions, not a persistable shard, so it has no fixtures.
    if (!existsSync(validDir)) continue;

    test(`${kind}: valid/ passes, invalid/ fails`, () => {
      const validFiles = fixturesIn(validDir);
      expect(validFiles.length).toBeGreaterThan(0);
      for (const file of validFiles) {
        const result = validate(kind, JSON.parse(readFileSync(file, "utf8")));
        expect({ file, ...result }).toEqual({ file, ok: true, errors: [] });
      }

      const invalidFiles = fixturesIn(invalidDir);
      expect(invalidFiles.length).toBeGreaterThan(0);
      for (const file of invalidFiles) {
        const result = validate(kind, JSON.parse(readFileSync(file, "utf8")));
        expect(result.ok).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
      }
    });
  }

  test("symbol and footprint shards require the source language format", () => {
    for (const [kind, path] of [
      ["symbol", "valid/symbol/bq24610rger.json"],
      ["footprint", "valid/footprint/resistor-0402.json"],
    ] as const) {
      const shard = JSON.parse(readFileSync(join(fixtureRoot, path), "utf8"));
      delete shard.format;
      expect(validate(kind, shard).ok).toBe(false);
    }
  });

  test("schematic accepts separate module port voltage requirements", () => {
    const shard = JSON.parse(readFileSync(join(fixtureRoot, "valid/schematic/charger-buck.json"), "utf8"));
    shard.port_voltage_requirements = [{
      module_instance_id: "M2",
      port_id: "SYS_IN",
      net: "SYS",
      min_uv: 9_000_000,
      max_uv: 19_800_000,
    }];
    expect(validate("schematic", shard)).toEqual({ ok: true, errors: [] });
    delete shard.port_voltage_requirements[0].port_id;
    expect(validate("schematic", shard).ok).toBe(false);
  });
});
