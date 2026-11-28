// Language version: parsing, comparison and acceptance (teda.md §13).
//
// The version of a `.teda` file is `MAJOR.MINOR[.PATCH]`:
//
//   MAJOR  a breaking change of the accepted language (the meaning of an existing construct changes,
//          a field is removed) — the old files stop being valid.
//   MINOR  an additive change (a new description type, a new section, a new field): the old files
//          stay valid, and a file may use the new construct only from this version on.
//   PATCH  a change that does not change which files are accepted: a new diagnostic, a reworded
//          message, a clarified rule, a stricter check on files that were already invalid.
//
// A PATCH never breaks compatibility, so a tool that implements `MAJOR.MINOR` accepts every patch of
// it, and the patch number is ignored when a file is accepted. The patch component is optional; when
// it is zero it is left out, so `0.6` and `0.6.0` are the same version and the IR stores one spelling.
//
// The per-type reader fact is its oldest accepted surface. It can be later than the type's birth
// when a breaking language revision rewrites that type's syntax; the ceiling is the current language version.
//
// `1.0` is a milestone, not a number that runs out: it is reached by an explicit decision (the
// language surface is frozen and only patch releases follow), not as a side effect of counting.
import type { DiagnosticCodeId } from "./diagnostics.ts";

export interface LanguageVersion {
  major: number;
  minor: number;
  patch: number;
}

/** `MAJOR.MINOR` with an optional `.PATCH`; no leading zeros. */
const VERSION_RE = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:\.(0|[1-9][0-9]*))?$/;

/** Parse a version string; `null` when it is not a version. */
export function parseVersion(text: string): LanguageVersion | null {
  const m = VERSION_RE.exec(text);
  if (!m) return null;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const patch = m[3] === undefined ? 0 : Number(m[3]);
  if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor) || !Number.isSafeInteger(patch)) return null;
  return { major, minor, patch };
}

/** Compare two versions: negative when `a` is older, 0 when equal, positive when `a` is newer. */
export function compareVersions(a: LanguageVersion, b: LanguageVersion): number {
  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;
  return 0;
}

/** The canonical spelling: the patch component is left out when it is zero. */
export function formatVersion(version: LanguageVersion): string {
  return version.patch === 0 ? `${version.major}.${version.minor}` : `${version.major}.${version.minor}.${version.patch}`;
}

/** The versions a description type accepts. */
export interface VersionRange {
  /** The oldest version of this type that the current reader accepts. */
  required: LanguageVersion;
  /** The newest language version this tool understands — the same ceiling for every type. */
  supported: LanguageVersion;
}

/**
 * The language version this implementation understands (teda.md §12).
 *
 * The language has one version number (ADR-0002): every `.teda` file declares the version of the
 * language it was written against, and it is the same for all description types. It is the `0.x`
 * line the whole language moves on (ADR-0002 D2): 0.21 is current, and `1.0` is a milestone reached by a decision, not a counter.
 *
 * It is also the upper bound every description type accepts — there is no per-type ceiling.
 */
export const SUPPORTED_LANGUAGE: LanguageVersion = { major: 0, minor: 21, patch: 0 };
/** Coordinate tuples became one cell in language 0.11 (ADR-0065 D5). */
export const TUPLE_VERSION: LanguageVersion = { major: 0, minor: 11, patch: 0 };
/** A rating row may name its two terminals in language 0.15 (ADR-0026 D4). */
export const TERMINAL_VERSION: LanguageVersion = { major: 0, minor: 15, patch: 0 };
/**
 * The closed vocabularies gained members in language 0.16 (ADR-0077): the constructions `barrel`
 * and `indicator`, and the role `wavelength`.
 *
 * A file's version line declares the language surface it is written against, so a file below 0.16
 * has none of these members in its vocabulary and may not name them. The quantities behind them
 * (`length`) are not gated here: the IR contract's `param_type` always listed `length`, so a file
 * that names it was never illegal — the parser simply did not read it (ADR-0077 D4).
 */
export const CLASS_VERSION: LanguageVersion = { major: 0, minor: 16, patch: 0 };
/**
 * A polarized generic names its positive pin in language 0.17 (ADR-0078).
 *
 * The scalar did not exist before: a file below 0.17 may not name it, and a polarized class
 * written against an older language says only that it is polarized — its requirement is then read
 * as a magnitude, as the language read it before.
 */
export const POLARITY_VERSION: LanguageVersion = { major: 0, minor: 17, patch: 0 };
/** A part may state its own positive pin for procurement comparison from language 0.18 (ADR-0080). */
export const PART_POLARITY_VERSION: LanguageVersion = { major: 0, minor: 18, patch: 0 };
/** PCB current rules arrived in language 0.19 (ADR-0081). */
export const PCB_CURRENT_RULE_VERSION: LanguageVersion = { major: 0, minor: 19, patch: 0 };
/** Explicit root external-power entries arrived in language 0.20 (F77). */
export const EXTERNAL_POWER_VERSION: LanguageVersion = { major: 0, minor: 20, patch: 0 };
/** Module port voltage requirements arrived in language 0.21 (ADR-0084). */
export const PORT_REQUIREMENTS_VERSION: LanguageVersion = { major: 0, minor: 21, patch: 0 };

/** Every description type this implementation reads. */
export type DescriptionType =
  | "component"
  | "footprint"
  | "module"
  | "module_view"
  | "pcb"
  | "procurement"
  | "schematic"
  | "sheet_template"
  | "symbol"
  | "view";

/**
 * Each description type's oldest surface shape accepted by the current reader.
 *
 * Language 0.14 is the project-root/physical-board migration (ADR-0069): the `schematic`, `pcb`,
 * and `view` floors advance to 0.14 because their accepted project/board/page ownership shapes
 * change, and `system` is retired. Other floors only move when a revision rewrites that type's
 * syntax (ADR-0065 D5 moved the geometry types to 0.11). A type that language 0.13 introduced
 * (`module_view`, `sheet_template`) has its floor there: before 0.13 the type did not exist
 * (ADR-0068 D5).
 */
const TYPE_READER_FLOOR: Record<DescriptionType, number> = {
  component: 1,
  footprint: 11,
  module: 8,
  module_view: 13,
  pcb: 14,
  procurement: 9,
  schematic: 14,
  sheet_template: 13,
  symbol: 11,
  view: 14,
};

/**
 * The versions a description type accepts: from its reader floor up to the language's current
 * version. The upper bound is shared — a `symbol` file at `0.12` is understood (teda.md §12.3,
 * ADR-0002 D4).
 */
export function typeRange(type: DescriptionType): VersionRange {
  return {
    required: { major: SUPPORTED_LANGUAGE.major, minor: TYPE_READER_FLOOR[type], patch: 0 },
    supported: { ...SUPPORTED_LANGUAGE },
  };
}

export type VersionVerdict =
  | { ok: true; version: LanguageVersion; text: string }
  | { ok: false; code: DiagnosticCodeId; message: string; hint?: string };

/**
 * Decide whether a file's version line is acceptable for a description type.
 *
 * The language has one version number (ADR-0002): the ceiling is the language's current version for
 * every description type, and the per-type floor is the oldest surface shape this reader accepts.
 * The patch number never decides: any patch of an accepted minor is accepted.
 */
export function checkVersion(text: string, range: VersionRange, typeName: string): VersionVerdict {
  const version = parseVersion(text);
  if (!version) {
    return { ok: false, code: "format.invalid-version", message: `not a valid version number: ${text}` };
  }
  if (version.major !== range.supported.major) {
    return {
      ok: false,
      code: "format.unsupported-version",
      message: `this file is ${text}, this tool supports the ${range.supported.major}.x line`,
      hint: "lower the file version, or upgrade the tool",
    };
  }
  if (version.minor < range.required.minor) {
    const floor = formatVersion(range.required);
    return {
      ok: false,
      code: "format.unsupported-version",
      message: `this ${typeName} file is older than the format this tool accepts: ${text}; the minimum is ${floor}`,
      hint:
        range.required.minor === TUPLE_VERSION.minor
          ? `write version ${floor} or later; to migrate old coordinate rows, run bun run migrate:0.11 <project dir>`
          : `write version ${floor} or later`,
    };
  }
  if (version.minor > range.supported.minor) {
    return {
      ok: false,
      code: "format.unsupported-version",
      message: `the language is at version ${formatVersion(range.supported)}: ${text} is newer`,
      hint: `write ${formatVersion(range.supported)}, or upgrade the tool — the language has one version number for every description type (teda.md §12.3)`,
    };
  }
  return { ok: true, version, text: formatVersion(version) };
}
