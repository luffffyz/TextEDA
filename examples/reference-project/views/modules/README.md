# Module drawings and the project topology overview

This directory holds the reusable module drawings of the reference project. A module drawing is a
view artifact with an extent of its own: it draws one module definition, and a print page may place
it. It is advisory — it draws electrical facts, it never states them
([ADR-0068](../../../../docs/adr/09-view/0068-reusable-module-drawings-and-sheet-templates.md)).

The project page is a topology overview: it draws module frames, selected interface ports and the
project-net relationships between modules. It does not place the reusable module drawings, so the
overview does not duplicate the internal circuit drawings.

| file | what it is |
|---|---|
| `views/modules/charger-power.module-view.teda` | the drawing of `charger-power` (`design/sch/modules/charger-power.teda`), a placement study; local bounds 300 × 210 mm |
| `views/modules/buck-5v.module-view.teda` | the drawing of `buck-5v` (`design/sch/modules/buck-5v.teda`), wired; local bounds 145 × 40 mm |
| `views/modules/mcu-board.module-view.teda` | the drawing of `mcu-board` (`design/sch/modules/mcu-board.teda`), a placement study; local bounds 270 × 190 mm |
| `views/templates/a2.sheet-template.teda` | A2 landscape sheet furniture — border, title block and note; size 594 × 420 mm |
| `views/main.view.teda` | the project's topology overview: module frames, selected module ports, project-net wires and the declared interconnect markers |

## The module drawings

Each file is headed `module_view <module_id>` and declares its own `bounds`. The local origin is the
drawing's upper-left corner, `+x` points right and `+y` points down. The extent belongs to the
drawing, not to a page: a page that places the drawing maps it into the page without scaling, so
each drawing keeps its own size and the page keeps its own.

The identities in a drawing are the module's own — `U1` is the module's `U1`, `VOUT` is the module's
`VOUT` net, and the ports are the module's interface ports. The file names no project net: which
project net a module-instance port belongs to is defined by the project root when that instance is
composed. A page references that project-level module instance when it places the drawing.

A drawing is authored source, and the review app edits it as a drawing: move, rotate, field
placement, label and port moves, and the Source panel. An edit is a module-level change: one module
has one drawing, so every page that places it draws the new picture
([ADR-0071](../../../../docs/adr/09-view/0071-a-module-drawing-is-an-editable-view.md) D3).

The `buck-5v` drawing is wired. The `charger-power` and `mcu-board` drawings are placement studies:
the parts sit on a review grid and the wire runs are laid out during review, one net at a time. A
placement-only drawing is legal; the readability checks report the nets that are not drawn.

## The sheet template

`views/templates/a2.sheet-template.teda` is headed `sheet_template a2` and declares
`size [594,420]`. Everything in it is literal furniture: a border, a title block and a note. The
template says nothing about the project that uses it — no project metadata, no net names, no
page-specific facts. A page that names the template takes the template's size as the page's own
extent, so such a page declares no `size` of its own.

## The topology overview

`views/main.view.teda` uses the template for its extent and draws the project at module level:

- `module` draws one frame for each project module instance. A frame is only a boundary; it does not
  import the module's internal circuit drawing.
- `module_port` places the interface ports that participate in the visible module relationships.
- `wire` rows draw the root project nets between those module ports. The `GND` rows use a named
  junction for the three-module branch.
- `interconnect` draws the declared cross-PCB markers `intconn1` (`M2.VOUT` ↔ `M3.DC_IN`) and
  `intconn2` (`M2.GND` ↔ `M3.GND`). These markers are separate from the project-net wire
  geometry.

The page deliberately omits module-local components and external-only module ports. The detailed
module drawings remain available for focused review.

## What these files are not

None of them changes the circuit. The module drawings, topology overview and template are drawing
artifacts: they can be deleted, and the project still validates, still exports the same netlist and
still retains the same PCB facts. The electrical truth of `buck-5v` is in
`design/sch/modules/buck-5v.teda`; the project's module instances, nets, ports, constraints and
interconnects are in `design/sch/main.teda`. Physical board implementation facts are in
`design/pcb/<pcb_id>.teda`.
