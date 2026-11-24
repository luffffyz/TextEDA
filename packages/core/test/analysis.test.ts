import { describe, expect, test } from "bun:test";
import { checkAnalyses } from "../src/index.ts";

const document = (text: string) => ({ file: "docs/analysis/power.md", text });

const HEADER = (hash: string) => `source_hash: ${hash}\ntool: ngspice 43\ncorner: tt 25C\n\n# Result\n`;

describe("analysis evidence", () => {
  test("matching source hash is silent", () => {
    expect(checkAnalyses([document(HEADER("abc"))], "abc")).toEqual([]);
  });

  test("a different source hash is one warning with the current hash", () => {
    const diagnostics = checkAnalyses([document(HEADER("old"))], "current");
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({
      code: "design.analysis-stale",
      severity: "warning",
      actual: "old",
      expected: "current",
      location: { file: "docs/analysis/power.md", line: 1, col: 1 },
    });
    expect(diagnostics[0]!.message).toContain("current");
  });

  test("a malformed or incomplete header names its bad line", () => {
    const malformed = checkAnalyses([document("source_hash old\ntool: ngspice\ncorner: tt")], "current");
    expect(malformed).toHaveLength(1);
    expect(malformed[0]).toMatchObject({
      code: "design.analysis-header-invalid",
      severity: "warning",
      location: { file: "docs/analysis/power.md", line: 1, col: 1 },
    });

    const missing = checkAnalyses([document("tool: ngspice\ncorner: tt\n")], "current");
    expect(missing).toHaveLength(1);
    expect(missing[0]!.code).toBe("design.analysis-header-invalid");
    expect(missing[0]!.message).toContain("source_hash");
  });
});
