import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { AnalysisDocument } from "@texteda/core";

/** Analysis evidence lives outside the design under docs/analysis (ADR-0040 D3). */
export function loadAnalyses(root: string): AnalysisDocument[] {
  const directory = join(root, "docs", "analysis");
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort()
    .map((name) => ({
      file: `docs/analysis/${name}`,
      text: readFileSync(join(directory, name), "utf8"),
    }));
}
