import type { Diagnostic } from "@texteda/ir/diagnostics";

/** A Markdown analysis report supplied by the CLI layer. */
export interface AnalysisDocument {
  readonly file: string;
  readonly text: string;
}

const HEADER_KEYS = new Set(["source_hash", "tool", "corner"]);

function invalidHeader(
  document: AnalysisDocument,
  line: number,
  actual: string,
): Diagnostic {
  return {
    code: "design.analysis-header-invalid",
    message: `analysis report ${document.file} has an invalid header on line ${line}; expected source_hash, tool and corner`,
    severity: "warning",
    location: { file: document.file, line, col: 1 },
    expected: "three non-empty key: value lines for source_hash, tool and corner",
    actual,
    hint: "put source_hash, tool and corner as the first three key: value lines",
    data: { analysis: document.file, line },
  };
}

/** Check analysis report headers and compare their recorded design hash with the current project hash. */
export function checkAnalyses(
  documents: readonly AnalysisDocument[],
  currentHash: string,
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const document of documents) {
    const lines = document.text.split(/\r?\n/);
    const header = new Map<string, string>();
    let invalid: Diagnostic | undefined;
    for (let index = 0; index < 3; index += 1) {
      const lineNumber = index + 1;
      const line = lines[index];
      if (line === undefined || line.trim() === "") {
        invalid = invalidHeader(document, lineNumber, line === undefined ? "<missing>" : "<blank>");
        break;
      }
      const match = /^([a-z_]+):[ \t]*(\S.*)$/.exec(line);
      if (!match || !HEADER_KEYS.has(match[1]!) || header.has(match[1]!)) {
        invalid = invalidHeader(document, lineNumber, line);
        break;
      }
      header.set(match[1]!, match[2]!);
    }
    if (invalid !== undefined) {
      diagnostics.push(invalid);
      continue;
    }
    const sourceHash = header.get("source_hash");
    if (sourceHash === undefined) {
      diagnostics.push(invalidHeader(document, 1, "source_hash is missing"));
      continue;
    }
    if (sourceHash === currentHash) continue;
    diagnostics.push({
      code: "design.analysis-stale",
      severity: "warning",
      message: `analysis report ${document.file} records source hash ${sourceHash}, but the current project hash is ${currentHash}`,
      location: { file: document.file, line: 1, col: 1 },
      expected: currentHash,
      actual: sourceHash,
      hint: "rerun the analysis against the current project or update the report after reviewing its assumptions",
      data: { analysis: document.file, recorded_hash: sourceHash, current_hash: currentHash },
    });
  }
  return diagnostics;
}
