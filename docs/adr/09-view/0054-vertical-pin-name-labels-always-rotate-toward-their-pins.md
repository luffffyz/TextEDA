# ADR-0054: Vertical Pin-Name Labels Always Rotate Toward Their Pins

Status: Accepted
Date: 2026-11-01
Scope: Decides: the reference renderer's orientation and placement of vertical pin-name labels — the visible-body ones inside the body, and the bodyless ones beside the pin — including readable orientation after schematic symbol placement. Does not decide: source-level text placement or rotation fields, pin-name body clearance, pin-number placement, which is covered by [ADR-0050](0050-pin-number-placement-is-a-renderer-convention.md), or downstream export geometry.
Related: [ADR-0036](0036-our-own-reference-renderer.md), [ADR-0050](0050-pin-number-placement-is-a-renderer-convention.md), [ADR-0053](0053-pin-name-body-clearance-is-measured-from-symbol-body-bounds.md)
Impact: `packages/renderer/src/symbol.ts`; `packages/renderer/src/schematic.ts`; `packages/renderer/src/schematic-extract.ts`; `packages/renderer/test/symbol-placement.test.ts`; `packages/renderer/test/schematic.test.ts`; `packages/renderer/test/font.test.ts`; `docs/skills/library-authoring.md`

## Context

Vertical pin names inside a visible symbol body should sit on their pin's side of the body and read in one fixed direction. Keeping these names horizontal requires collision checks and leaves the same label inconsistently oriented depending on nearby pins. The `.teda` symbol format has no per-pin text-position or rotation field, so orientation remains a reference-renderer convention.

The frame-facing painted edge must still keep the exact `400_000 nm` clearance from the inner painted body edge defined in [ADR-0053](0053-pin-name-body-clearance-is-measured-from-symbol-body-bounds.md). Rotation changes the ink bounds, so placement must use the rotated Hershey paths, including half their rendered stroke width.

## Decision

1. A vertical pin-name label uses `rotateMdeg: 90_000` and `anchor: "start"` in the symbol's own frame — visible-body and bodyless labels alike. On a schematic page, pin-name and pin-number text are normalized after the symbol's placement rotation: horizontal pin lines use horizontal text (`0°`), and vertical pin lines use `90°` text. A half-turn changes `start`/`end` anchoring where needed to preserve the label's position relative to its pin and body. Pin labels are never upside down on the page.
2. The visible-body label is placed against the inner body edge **on the pin's side** — the bottom inner edge for a `90°` pin, the top inner edge for a `270°` pin. The renderer places the rotated painted edge against that edge, with the exact `400_000 nm` clearance from [ADR-0053](0053-pin-name-body-clearance-is-measured-from-symbol-body-bounds.md).
3. A bodyless symbol keeps the source's `pin_name_offset` placement ([ADR-0053](0053-pin-name-body-clearance-is-measured-from-symbol-body-bounds.md)) and gains the same rotation. The turned name's ink straddles its baseline, and the baseline would sit on the pin line the name runs along, so the baseline steps aside: the ink keeps a `100_000 nm` (`0.10 mm`) gap from the pin line. A bodyful symbol needs no such step — there the name runs inside the body and the pin line ends at the body's edge.
4. In the symbol's own frame, the reading direction is the same for every vertical pin: the name reads upward on the sheet. A name on a bottom pin therefore starts at its pin and reads inward; a name on a top pin ends at its pin and reads outward. The page-level normalization in decision 1 keeps labels readable after placement without changing this local convention.
5. The rotated ink bounds are measured after the same integer-rounded model-space rotation used by SVG serialization, including half the rendered Hershey stroke width. The label remains aligned to the pin's inner x-coordinate.
6. Preserve horizontal pin-name placement, pin-number placement, source syntax, IR schemas, component facts, and exporter behavior.
## Consequences

All vertical pin names have consistent orientation without collision detection or overlap-dependent behavior. Each visible-body label sits on its pin's side of the body with its painted clearance exact; each bodyless label runs along its pin, clear of the pin line, and keeps its source-controlled position.

The rule is one rule, not two: a pin's name and its number use the pin line's horizontal or vertical axis while staying readable on the schematic page. Placement rotates their positions and pin geometry, but never leaves either label upside down. The page-level convention follows the pin-number direction rule in [ADR-0050](0050-pin-number-placement-is-a-renderer-convention.md).

The one asymmetry is the reading direction in the symbol's own frame (decision 4): a top pin's name reads toward its pin rather than away from it. A symbol placed on a page does not change that local convention.

The renderer may place vertical names differently from downstream exports. Library authors should inspect the reference preview, but need not adjust source facts to imitate this renderer-only orientation.

## Verification

`packages/renderer/test/symbol-placement.test.ts` covers horizontal names, vertical pins in both directions, the fixed `90_000` millidegree rotation, pin-facing placement, exact `400_000 nm` clearance after rotation, and the bodyless case. `packages/renderer/test/schematic.test.ts` covers pin-name and pin-number readability for all four schematic placement rotations. `packages/renderer/test/font.test.ts` measures serialized production paths against the inner body frame and checks vertical-label rotation. The `bq24610rger` production symbol preview is the visual check.
