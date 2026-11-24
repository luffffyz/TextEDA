# ADR-0083: `check` Reports Incomplete Coverage as a Distinct Outcome

Status: Accepted
Date: 2026-11-24
Scope: Decides: how `texteda check` reports complete, failed, and incomplete electrical-comparison coverage through its exit code and shared CLI/tool payload. Does not decide: which electrical comparisons exist or how they calculate coverage — see `spec/teda.md` §10 and [ADR-0026](../07-devices/0026-a-part-states-its-own-ratings.md).
Related: [ADR-0038](0038-implementation-stack-and-agent-entry.md), [ADR-0044](0044-the-agent-surface-is-a-set-of-verbs.md), [ADR-0048](../09-view/0048-the-review-app-shows-drawings.md)
Impact: `spec/teda.md`; `packages/cli/src/check.ts`; `packages/cli/scripts/texteda.ts`; `packages/cli/src/review-model.ts`; `packages/cli/test/cli.test.ts`; `packages/cli/test/tools.test.ts`; `packages/cli/test/review.test.ts`; `packages/viewer/src/types.ts`; `packages/viewer/src/app.ts`; `docs/guides/review-app.md`; `docs/backlog.md` (F78)

## Background

The check report already carries electrical-comparison coverage, but its previous exit contract returned success whenever there were no error diagnostics. A pipeline that read only the exit code therefore could not distinguish a complete check from one that left some eligible instances un-compared. The human report and JSON payload showed the difference, but the gate result did not.

The command line and host tools are adapters over one verb ([ADR-0038](0038-implementation-stack-and-agent-entry.md), [ADR-0044](0044-the-agent-surface-is-a-set-of-verbs.md)). They need one outcome contract, while the host result's `ok` field remains boolean and cannot itself encode three states.

## Decision

### D1. `check` has three project outcomes

The payload always has a `status` field with one of these values:

- `passed`: no error diagnostics and electrical-comparison coverage is complete.
- `failed`: at least one error diagnostic exists. This takes precedence over incomplete coverage.
- `incomplete`: no error diagnostics exist, but coverage is absent or at least one comparison has `compared < total`.

Warnings and notes do not change the outcome. A comparison with `total: 0` is complete.

The CLI exits `0` for `passed`, `1` for `failed`, `2` for usage errors, and `3` for `incomplete`. Exit `2` remains reserved for usage errors; it is not reused for a project outcome.

### D2. The shared tool result uses `ok` as a pass gate

`buildCheck` sets `ok` to true only for `passed`. It is false for both `failed` and `incomplete`; the payload's `status` distinguishes those outcomes. The host adapter returns the same payload as `texteda check --json`, and its error flag follows `ok`, so a host cannot mistake an incomplete check for a pass.
### D3. The review app carries the same project outcome

The review model takes its `checkStatus` from the same `checkProject` result that supplies its findings. The sidebar shows `passed`, `failed`, or `incomplete` beside the diagnostic counts. The app reports the gate; it does not recalculate coverage or soften findings.


## Consequences

- A pipeline can branch on exit `3` without parsing diagnostics or coverage counts.
- A host can treat `ok: false` as a non-passing gate and inspect `status` to distinguish design errors from incomplete comparison coverage.
- Missing coverage is not silently treated as complete; project errors still take precedence when both conditions occur.
- Partial layout remains legal. This decision changes the gate's report, not the legality of a partial design.
- The review app presents the same status beside its findings, with no separate status calculation.
