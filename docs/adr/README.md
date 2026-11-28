# Decision records

Every decision this project has made, in one index. The corpus is filed in ten topic
folders; each folder has its own README that says what the folder decides and where
the neighbouring questions are answered.

## Numbering

One flat counter, handed out in the order the records are written, starting at
`0001`. A number names one record and nothing else: what a record is about is said by
its folder, not by its number. A number is **never changed and never reused** — a link
to `ADR-0006` names the same decision forever — so a new record takes the next free
number and disturbs nothing that already exists. The next free number is `0085`.
The sequence is not contiguous; gaps are normal.

## Retired

| Retired | Range | Note |
|---|---|---|
| Retired | 0100-0146 | the topic-folder corpus, renumbered into 0001-0047 |

The numbers `0100`–`0146` are the numbers these same forty-seven decisions carried
before 2026-10-30. The corpus was renumbered in one pass — every record, every
citation, every link target — and the old numbers are **retired, not reused**: a
citation that still says `ADR-0105` now points at nothing, and the link gate says so.
The retired range is disjoint from the series in use, and a retired number is never
listed as reserved: reserved means declared, not yet written.

Two earlier series were renamed into this one, so a citation written before
2026-10-28 names a different decision than it did. The mapping for those passes is in
the git history of `docs/adr-corpus-structure.md`.

## Reserved

Numbers declared but not yet written. A reserved number may be taken by the record
that was meant for it, and by nothing else.

| Number | Reserved for |
|---|---|


## Navigation views

The topic folders are the primary filing location. The views below are navigation only:
they provide reading paths and relationships without becoming a second authority for any
decision. Use the linked ADR itself for the rule, scope, rationale and current wording.

### Start here

- **Repository foundations**: [ADR-0001](01-language/0001-fact-layer-has-no-expressions.md), [ADR-0002](01-language/0002-one-language-version-number.md), [ADR-0005](02-ir/0005-ir-representation.md), [ADR-0006](02-ir/0006-ir-shards-and-hashes.md), [ADR-0041](10-process/0041-documentation-has-one-authority-per-fact.md).
- **Project shape**: [ADR-0069](03-project/0069-project-level-logical-root-and-physical-board-mapping.md), [ADR-0070](03-project/0070-module-definitions-live-under-the-schematic-tree.md).
- **Logical schematic**: [ADR-0013](04-schematic/0013-modules-compose-boards.md), [ADR-0014](04-schematic/0014-connectivity-has-one-authority.md), [ADR-0015](04-schematic/0015-flattening-and-the-net-set.md), [ADR-0082](04-schematic/0082-external-power-is-an-explicit-root-port-fact.md).
- **Physical board**: [ADR-0016](05-pcb/0016-agent-first-pcb-description.md), [ADR-0017](05-pcb/0017-layout-and-routing-are-agent-driven.md), [ADR-0020](05-pcb/0020-connect-pairs-need-copper.md).
- **View and review**: [ADR-0035](09-view/0035-the-view-layer-is-a-drawing.md), [ADR-0036](09-view/0036-our-own-reference-renderer.md), [ADR-0056](09-view/0056-the-review-app-has-one-interaction-surface.md).
- **Agent surface**: [ADR-0038](10-process/0038-implementation-stack-and-agent-entry.md), [ADR-0044](10-process/0044-the-agent-surface-is-a-set-of-verbs.md), [ADR-0045](10-process/0045-the-mcp-server-is-a-slice-we-write-ourselves.md).
- **Check outcome**: [ADR-0083](10-process/0083-check-reports-incomplete-coverage-as-a-distinct-outcome.md) defines incomplete electrical-comparison coverage as a distinct check outcome.

### Current contract by implementation layer

These are entry points, not exhaustive ownership lists. Follow each record's `Related` links for the supporting decisions.

| Layer | Start with | Supporting areas |
|---|---|---|
| PRJ — project structure and ownership | [ADR-0069](03-project/0069-project-level-logical-root-and-physical-board-mapping.md) | [ADR-0008](03-project/0008-project-tree-has-owners.md), [ADR-0070](03-project/0070-module-definitions-live-under-the-schematic-tree.md), [ADR-0010](03-project/0010-instance-identity-is-a-uid.md) |
| S0 — logical schematic | [ADR-0014](04-schematic/0014-connectivity-has-one-authority.md) | [ADR-0013](04-schematic/0013-modules-compose-boards.md), [ADR-0015](04-schematic/0015-flattening-and-the-net-set.md), [ADR-0082](04-schematic/0082-external-power-is-an-explicit-root-port-fact.md) |
| S1 — schematic view and review | [ADR-0035](09-view/0035-the-view-layer-is-a-drawing.md) | [ADR-0036](09-view/0036-our-own-reference-renderer.md), [ADR-0056](09-view/0056-the-review-app-has-one-interaction-surface.md), [ADR-0074](09-view/0074-the-lattice-binds-what-must-reach-each-other.md) |
| B0 — physical PCB | [ADR-0016](05-pcb/0016-agent-first-pcb-description.md) | [ADR-0017](05-pcb/0017-layout-and-routing-are-agent-driven.md), [ADR-0018](05-pcb/0018-copper-fill-uses-a-geometry-kernel.md), [ADR-0020](05-pcb/0020-connect-pairs-need-copper.md), [ADR-0081](05-pcb/0081-rail-current-is-a-pcb-rule.md) |
| M0 — manufacturing and procurement | [ADR-0021](06-manufacturing/0021-the-manufacturing-output-path.md) | [ADR-0022](06-manufacturing/0022-jlc-prototype-delivery.md), [ADR-0023](06-manufacturing/0023-the-output-package-carries-its-provenance.md), [ADR-0029](07-devices/0029-the-procurement-layer.md) |
| Cross-cutting language and IR | [ADR-0002](01-language/0002-one-language-version-number.md) | [ADR-0003](01-language/0003-diagnostic-error-codes.md), [ADR-0004](01-language/0004-source-spans.md), [ADR-0005](02-ir/0005-ir-representation.md), [ADR-0006](02-ir/0006-ir-shards-and-hashes.md) |

### Amendment and supersession paths

- **Project root**: [ADR-0009](03-project/0009-board-linking.md), [ADR-0012](04-schematic/0012-one-flat-schematic-per-board.md), [ADR-0013](04-schematic/0013-modules-compose-boards.md), and [ADR-0015](04-schematic/0015-flattening-and-the-net-set.md) contain historical board-scoped decisions; [ADR-0069](03-project/0069-project-level-logical-root-and-physical-board-mapping.md) defines the current project-wide shape.
- **Lattice**: [ADR-0057](08-libraries/0057-symbol-pins-sit-on-a-half-millimetre-lattice.md) and [ADR-0059](09-view/0059-print-page-coordinates-anchor-on-the-half-millimetre-lattice.md) are narrowed by [ADR-0074](09-view/0074-the-lattice-binds-what-must-reach-each-other.md); pin-row pitch is separately covered by [ADR-0058](08-libraries/0058-pin-rows-on-a-number-bearing-symbol-are-at-least-two-and-a-half-millimetres-apart.md).
- **Review interaction**: the mode portions of [ADR-0042](09-view/0042-the-review-app-has-modes.md), [ADR-0043](09-view/0043-the-review-app-is-a-plugin-of-the-agent-workbench.md), and [ADR-0048](09-view/0048-the-review-app-shows-drawings.md) are superseded by [ADR-0056](09-view/0056-the-review-app-has-one-interaction-surface.md); their surviving boundaries remain in force.
- **Automatic fields**: [ADR-0064](09-view/0064-automatic-fields-are-placed-for-the-page.md) amends the automatic-placement rule in [ADR-0055](09-view/0055-schematic-fields-are-view-overrides.md); the vocabulary and override contract remain in [ADR-0055](09-view/0055-schematic-fields-are-view-overrides.md).
- **Device polarity**: [ADR-0075](07-devices/0075-a-ratings-polarity-is-the-roles.md) establishes rating polarity, [ADR-0078](07-devices/0078-a-polarised-class-names-its-positive-pin.md) applies direction to generics, and [ADR-0080](07-devices/0080-a-part-names-its-positive-pin-for-procurement-comparison.md) adds the part/procurement side.

### Implementation chains

- **IR**: [ADR-0005](02-ir/0005-ir-representation.md) → [ADR-0006](02-ir/0006-ir-shards-and-hashes.md) → shard-specific additions such as [ADR-0007](02-ir/0007-device-description-enters-the-ir.md) and [ADR-0066](02-ir/0066-symbol-and-footprint-shards-record-source-language-version.md).
- **Renderer labels**: [ADR-0050](09-view/0050-pin-number-placement-is-a-renderer-convention.md) → [ADR-0051](09-view/0051-pin-number-clearance-is-measured-from-painted-ink.md) / [ADR-0052](09-view/0052-pin-number-body-clearance-is-measured-from-symbol-body-bounds.md) → [ADR-0053](09-view/0053-pin-name-body-clearance-is-measured-from-symbol-body-bounds.md) / [ADR-0054](09-view/0054-vertical-pin-name-labels-always-rotate-toward-their-pins.md).
- **Agent and host surface**: [ADR-0044](10-process/0044-the-agent-surface-is-a-set-of-verbs.md) → [ADR-0045](10-process/0045-the-mcp-server-is-a-slice-we-write-ourselves.md) and [ADR-0046](10-process/0046-a-host-is-entered-once.md) → picture routing in [ADR-0047](10-process/0047-the-picture-reaches-a-host-by-three-routes.md).
- **Check outcome**: [ADR-0038](10-process/0038-implementation-stack-and-agent-entry.md) → [ADR-0083](10-process/0083-check-reports-incomplete-coverage-as-a-distinct-outcome.md) adds an incomplete-coverage exit status shared by the CLI and tool adapter.

## Language

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0001](01-language/0001-fact-layer-has-no-expressions.md) | The Fact Layer Has No Expressions; Generators Live Outside the Language | Accepted | 2026-10-22 |
| [ADR-0002](01-language/0002-one-language-version-number.md) | One Language Version Number | Accepted | 2026-10-27 |
| [ADR-0003](01-language/0003-diagnostic-error-codes.md) | Diagnostic Error Code Registry (`domain.slug`) | Accepted | 2026-10-21 |
| [ADR-0004](01-language/0004-source-spans.md) | Source Spans — Diagnostics Point at the File, the IR Stays Clean | Accepted | 2026-10-22 |
| [ADR-0065](01-language/0065-a-coordinate-tuple-is-one-cell.md) | A Coordinate Tuple Is One Cell | Accepted | 2026-11-08 |

## IR

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0005](02-ir/0005-ir-representation.md) | IR Representation (Semantic Model / Contract / Serialization) | Accepted | 2026-10-20 |
| [ADR-0006](02-ir/0006-ir-shards-and-hashes.md) | IR Sharding, Identity Keys, and Hashes | Accepted | 2026-10-21 |
| [ADR-0007](02-ir/0007-device-description-enters-the-ir.md) | A Device's Description Is a Fact, So It Enters the IR | Accepted | 2026-10-23 |
| [ADR-0066](02-ir/0066-symbol-and-footprint-shards-record-source-language-version.md) | Symbol and Footprint Shards Record the Source Language Version | Accepted | 2026-11-08 |

## Project

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0008](03-project/0008-project-tree-has-owners.md) | The Project Tree Has Owners | Accepted | 2026-10-22 |
| [ADR-0009](03-project/0009-board-linking.md) | How Boards Are Linked Together | Accepted | 2026-10-20 |
| [ADR-0010](03-project/0010-instance-identity-is-a-uid.md) | Instance Identity Is a Stable Project-Local UID, Not the Refdes | Accepted | 2026-10-25 |
| [ADR-0011](03-project/0011-renumbering-is-a-code-executed-rename.md) | Renumbering Is a Code-Executed Global Rename, Not an Agent Edit | Accepted | 2026-10-25 |
| [ADR-0069](03-project/0069-project-level-logical-root-and-physical-board-mapping.md) | One Project Logic Root, Physical PCB Implementations, and Project Views | Accepted | 2026-11-09 |
| [ADR-0070](03-project/0070-module-definitions-live-under-the-schematic-tree.md) | Module Definitions Live Under the Schematic Source Tree | Accepted | 2026-11-11 |
| [ADR-0060](03-project/0060-a-write-keeps-the-bytes-it-replaced.md) | A Write Keeps the Bytes It Replaced | Accepted | 2026-11-04 |

## Schematic

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0012](04-schematic/0012-one-flat-schematic-per-board.md) | One Flat Schematic per Board; the Partition Moves to the View Layer | Accepted | 2026-10-21 |
| [ADR-0013](04-schematic/0013-modules-compose-boards.md) | A Board Is Composed of Modules; the IR Stays Flat | Accepted | 2026-10-22 |
| [ADR-0014](04-schematic/0014-connectivity-has-one-authority.md) | Connectivity Has One Authority; Reverse Engineering Is an Import, Not a Mode | Accepted | 2026-10-22 |
| [ADR-0015](04-schematic/0015-flattening-and-the-net-set.md) | Flattening and the Net Set | Accepted | 2026-10-20 |
| [ADR-0082](04-schematic/0082-external-power-is-an-explicit-root-port-fact.md) | External Power Is an Explicit Root Port Fact | Accepted | 2026-11-23 |
| [ADR-0084](04-schematic/0084-project-nets-promise-voltage-module-ports-state-requirements.md) | Project Nets Promise Voltage; Module Ports State Requirements | Accepted | 2026-11-24 |

## PCB

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0016](05-pcb/0016-agent-first-pcb-description.md) | Agent-First PCB Description (Segment Set and Trade-offs) | Accepted | 2026-10-20 |
| [ADR-0017](05-pcb/0017-layout-and-routing-are-agent-driven.md) | Layout and Routing Are Agent-Driven, Checker-Gated, and Frozen on Acceptance | Accepted | 2026-10-26 |
| [ADR-0018](05-pcb/0018-copper-fill-uses-a-geometry-kernel.md) | Copper Fill Uses a Self-Built Constrained Geometry Kernel | Accepted | 2026-10-26 |
| [ADR-0019](05-pcb/0019-a-partial-layout-is-legal.md) | A Partial Layout Is Legal, and It Is Reported | Accepted | 2026-10-23 |
| [ADR-0020](05-pcb/0020-connect-pairs-need-copper.md) | A Declared `connect` Pair Must Be Implemented by Copper | Accepted | 2026-10-23 |
| [ADR-0081](05-pcb/0081-rail-current-is-a-pcb-rule.md) | A Rail's Maximum Current and Trace Minimum Width Are PCB Rules | Accepted | 2026-11-19 |

## Manufacturing

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0021](06-manufacturing/0021-the-manufacturing-output-path.md) | The Manufacturing Output Path and Its Target Form | Accepted | 2026-10-22 |
| [ADR-0022](06-manufacturing/0022-jlc-prototype-delivery.md) | JLC Prototype Delivery (BOM / Coordinates / Part Number) | Accepted | 2026-10-21 |
| [ADR-0023](06-manufacturing/0023-the-output-package-carries-its-provenance.md) | The Output Package Carries Its Own Provenance | Accepted | 2026-10-28 |

## Devices

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0024](07-devices/0024-the-device-kind-is-part-or-generic.md) | The Device Kind Is `part` or `generic`, and the Devices Live in One Directory | Accepted | 2026-10-23 |
| [ADR-0025](07-devices/0025-device-vocabulary-and-parameter-roles.md) | The Device Vocabulary Is Closed and Checked; a Parameter Is a Role and a Quantity | Accepted | 2026-10-23 |
| [ADR-0026](07-devices/0026-a-part-states-its-own-ratings.md) | A Part States Its Own Ratings, and They Are Checked Against Declared Windows | Accepted | 2026-10-26 |
| [ADR-0027](07-devices/0027-the-package-gives-a-chip-resistor-its-floor.md) | The Package Gives a Chip Resistor Its Floor | Accepted | 2026-10-23 |
| [ADR-0028](07-devices/0028-package-code-and-3d-models.md) | The Package Code Lives in the Footprint; 3D Models Belong to Parts | Accepted | 2026-10-22 |
| [ADR-0029](07-devices/0029-the-procurement-layer.md) | The Procurement Layer — Which Part to Buy Is a Project-Local Decision | Accepted | 2026-10-22 |
| [ADR-0075](07-devices/0075-a-ratings-polarity-is-the-roles.md) | A Rating's Polarity Is the Role's, and a MOSFET's Rating Covers Both Polarities | Accepted | 2026-11-18 |
| [ADR-0076](07-devices/0076-a-parts-dissipation-is-bounded-by-its-stated-current.md) | A Part's Dissipation Is Bounded by the Current the Design States for It, and by the Window Span | Accepted | 2026-11-18 |
| [ADR-0077](07-devices/0077-a-jack-and-an-led-are-classes.md) | A Jack and an LED Are Classes; a Class-Valued Primary Compares by Equality | Accepted | 2026-11-18 |
| [ADR-0078](07-devices/0078-a-polarised-class-names-its-positive-pin.md) | A Polarised Class Names Its Positive Pin, and Its Requirement Is Read in That Direction | Accepted | 2026-11-18 |
| [ADR-0079](07-devices/0079-a-colour-has-a-closed-vocabulary.md) | A Colour Has a Closed Vocabulary, and the Set Is Keyed by Role and Quantity | Accepted | 2026-11-18 |
| [ADR-0080](07-devices/0080-a-part-names-its-positive-pin-for-procurement-comparison.md) | A Part Names Its Positive Pin for Procurement Comparison | Accepted | 2026-11-18 |

## Libraries

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0030](08-libraries/0030-footprint-format-and-geometry.md) | Footprint Geometry and 3D Models Do Not Enter the Language; Our Own Footprint Format Is the Source | Accepted | 2026-10-20 |
| [ADR-0031](08-libraries/0031-symbol-format.md) | Self-Built Symbol Libraries Use Our Own Format | Accepted | 2026-10-20 |
| [ADR-0032](08-libraries/0032-the-reference-project-is-self-built.md) | The Reference Project Is Entirely Self-Built | Accepted | 2026-10-20 |
| [ADR-0033](08-libraries/0033-libraries-are-unverified-facts.md) | Libraries Are Unverified Facts; Provenance, Disclaimers, and Corrections | Accepted | 2026-10-22 |
| [ADR-0034](08-libraries/0034-trust-in-a-library-you-do-not-own.md) | Trust in a Library You Do Not Own | Accepted | 2026-10-24 |
| [ADR-0049](08-libraries/0049-assets-are-filed-by-what-they-are.md) | Assets Are Filed by What They Are, Each Kind by Its Own Axis | Accepted | 2026-10-30 |

## View

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0035](09-view/0035-the-view-layer-is-a-drawing.md) | The View Layer Is an Independent Description, and the View Is a Drawing, Not a Build Input | Accepted | 2026-10-22 |
| [ADR-0036](09-view/0036-our-own-reference-renderer.md) | Our Own Reference Renderer — IR → Drawing Commands → SVG | Accepted | 2026-10-20 |
| [ADR-0037](09-view/0037-review-records-and-attribution.md) | Review Is Not a Description Type — Notes, Decisions, and the One Accountable Person | Accepted | 2026-10-22 |
| [ADR-0042](09-view/0042-the-review-app-has-modes.md) | The Review App Has Modes, and `layout` Writes Placement, Not Copper | Accepted | 2026-10-28 |
| [ADR-0043](09-view/0043-the-review-app-is-a-plugin-of-the-agent-workbench.md) | The Review App Is a Plugin of the Agent Workbench, and the Agent Owns the Source | Accepted | 2026-10-29 |
| [ADR-0048](09-view/0048-the-review-app-shows-drawings.md) | The Review App Shows Drawings, Not Boards | Accepted | 2026-10-30 |
| [ADR-0050](09-view/0050-pin-number-placement-is-a-renderer-convention.md) | Pin-Number Placement Is a Renderer Convention | Accepted | 2026-11-01 |
| [ADR-0051](09-view/0051-pin-number-clearance-is-measured-from-painted-ink.md) | Pin-Number Clearance Is Measured from Painted Ink | Accepted | 2026-11-01 |
| [ADR-0052](09-view/0052-pin-number-body-clearance-is-measured-from-symbol-body-bounds.md) | Pin-Number Body Clearance Is Measured from the Symbol Body Bounds | Accepted | 2026-11-01 |
| [ADR-0053](09-view/0053-pin-name-body-clearance-is-measured-from-symbol-body-bounds.md) | Pin-Name Body Clearance Is Measured from Symbol-Body Bounds | Accepted | 2026-11-01 |
| [ADR-0054](09-view/0054-vertical-pin-name-labels-always-rotate-toward-their-pins.md) | Vertical Pin-Name Labels Always Rotate Toward Their Pins | Accepted | 2026-11-01 |
| [ADR-0055](09-view/0055-schematic-fields-are-view-overrides.md) | Schematic `Reference` and `Value` Fields Are Per-Instance View Overrides | Accepted | 2026-11-01 |
| [ADR-0056](09-view/0056-the-review-app-has-one-interaction-surface.md) | The Review App Has One Interaction Surface | Accepted | 2026-11-03 |
| [ADR-0057](08-libraries/0057-symbol-pins-sit-on-a-half-millimetre-lattice.md) | Symbol Pin Connection Points Sit on a 0.5 mm Lattice | Accepted | 2026-11-03 |
| [ADR-0058](08-libraries/0058-pin-rows-on-a-number-bearing-symbol-are-at-least-two-and-a-half-millimetres-apart.md) | Pin Rows on a Number-Bearing Symbol Are at Least 2.5 mm Apart, and Every Pin Point Is Anchored on Both Axes | Accepted | 2026-11-03 |
| [ADR-0059](09-view/0059-print-page-coordinates-anchor-on-the-half-millimetre-lattice.md) | Print Page Coordinates Anchor on the 0.5 mm Lattice | Accepted | 2026-11-04 |
| [ADR-0061](09-view/0061-a-move-carries-only-what-belonged-to-the-net.md) | A Move Carries Only What Belonged to the Net | Accepted | 2026-11-04 |
| [ADR-0062](09-view/0062-a-run-may-end-at-a-port.md) | A Run May End at a Port | Accepted | 2026-11-04 |
| [ADR-0063](09-view/0063-a-run-is-shortened-only-along-the-lines-it-was-drawn-on.md) | A Run Is Shortened Only Along the Lines It Was Drawn On | Accepted | 2026-11-04 |
| [ADR-0064](09-view/0064-automatic-fields-are-placed-for-the-page.md) | Automatic Fields Are Placed for the Page, Not for One Symbol | Accepted | 2026-11-05 |
| [ADR-0067](09-view/0067-hierarchical-module-views-and-custom-page-size.md) | Hierarchical Module Views and a Custom Page Size | Accepted | 2026-11-08 |
| [ADR-0068](09-view/0068-reusable-module-drawings-and-sheet-templates.md) | Reusable Module Drawings and Sheet Templates | Accepted | 2026-11-08 |
| [ADR-0071](09-view/0071-a-module-drawing-is-an-editable-view.md) | A Reusable Module Drawing Is an Editable View | Accepted | 2026-11-11 |
| [ADR-0072](09-view/0072-a-second-rendering-backend-paints-the-same-drawing.md) | A Second Rendering Backend Paints the Same Drawing | Accepted | 2026-11-13 |
| [ADR-0073](09-view/0073-the-review-app-has-a-freehand-pen.md) | The Review App Has a Freehand Pen, and a Sketch Is a Message, Not a Record | Accepted | 2026-11-14 |
| [ADR-0074](09-view/0074-the-lattice-binds-what-must-reach-each-other.md) | The Lattice Binds What Must Reach Each Other, and the Rest of the Drawing Is Free | Accepted | 2026-11-14 |

## Process

| Record | Title | Status | Date |
|---|---|---|---|
| [ADR-0038](10-process/0038-implementation-stack-and-agent-entry.md) | Implementation Stack and the Agent's Entry Point | Accepted | 2026-10-21 |
| [ADR-0039](10-process/0039-licensing-and-open-standard.md) | Licensing and Openness Policy | Accepted | 2026-10-21 |
| [ADR-0040](10-process/0040-process-entities-outside-the-language.md) | Process Entities Stay Outside the Language | Accepted | 2026-10-22 |
| [ADR-0041](10-process/0041-documentation-has-one-authority-per-fact.md) | Documentation Has One Authority per Fact, and the Rest Is a Pointer | Accepted | 2026-10-27 |
| [ADR-0044](10-process/0044-the-agent-surface-is-a-set-of-verbs.md) | The Agent's Surface Is a Set of Verbs; Every Host Adapts the Same Ones | Accepted | 2026-10-29 |
| [ADR-0045](10-process/0045-the-mcp-server-is-a-slice-we-write-ourselves.md) | The MCP Server Is a Slice We Write Ourselves | Accepted | 2026-10-29 |
| [ADR-0046](10-process/0046-a-host-is-entered-once.md) | A Host Is Entered Once — One Route for the Tools, One Surface for the Picture | Accepted | 2026-10-29 |
| [ADR-0047](10-process/0047-the-picture-reaches-a-host-by-three-routes.md) | The Picture Reaches a Host by Three Routes, and a Host-Native Plugin Is Written Only Where Nothing Else Reaches | Accepted | 2026-10-30 |
| [ADR-0083](10-process/0083-check-reports-incomplete-coverage-as-a-distinct-outcome.md) | `check` Reports Incomplete Coverage as a Distinct Outcome | Accepted | 2026-11-24 |
