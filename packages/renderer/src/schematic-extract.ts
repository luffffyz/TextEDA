// Print page -> the semantic projection of the drawing, and back (ADR-0036 decision 5).
//
// `extract(render(ir)) == ir` cannot compare the view IR itself: the drawing does not carry
// placement origins, wire pin references or the unit of a placement -- a reader sees pins, wire
// runs, text and port tags in absolute sheet coordinates. The projection is therefore what lands on
// paper, and both ends compute it independently:
//
//   - `schematicProjection(view, instances)` transforms the view with a quadrant **matrix**, not
//     with the renderer's sign-swap switch, so the two implementations check each other;
//   - `extractSchematic(doc)` reads the drawing commands, which are already in sheet coordinates.
//
// The projection omits placement origin and rotation when those do not move drawn facts. It keeps
// field anchors because fields are authored per instance in symbol-local coordinates; text sizes,
// anchors, stroke widths, and the shape of a port tag beyond its tip/direction remain styling.
// Also absent: which instance a drawn pin belongs to. Two identical symbols swapped on the page draw
// the same pins; their separate Reference fields provide the instance identities.
//
// An overview page's module boxes and module port marks are projected the same way: the rectangle a
// box covers and the point a port mark sits at, plus the identity the drawing carries. Which module
// an instance instantiates is a fact of the board file, not of the drawing (ADR-0067 D4), so it is
// not projected -- a drawing cannot tell a reader which module `M1` stands for.
import type { SchematicView } from "@texteda/ir/schematic-view";
import type { SvgDoc, SvgPrimitive } from "./svg.ts";
import { renderSymbol } from "./symbol.ts";
import {
  placePinNumber,
  placePrimitive,
  viewModuleBoxes,
  viewModulePorts,
  type SchematicInstance,
  type SchematicRenderOptions,
} from "./schematic.ts";
import { resolveSchematicFields } from "./field-placement.ts";
import { fieldTextAnchor, pageFacts, placePageFields, type FieldPlacement, type PageProjection } from "./field-layout.ts";

type Place = NonNullable<SchematicView["place"]>[number];
type Wire = NonNullable<SchematicView["wire"]>[number];

/** A pin's connection point, orientation and drawing length, in absolute sheet coordinates. */
export interface SchematicPinProjection {
  number: string;
  x_nm: number;
  y_nm: number;
  rotation_mdeg: number;
  length_nm: number;
  style: string;
  unit: number;
}

/** A piece of text as it appears on the sheet (the layer separates labels, notes and symbol text). */
export interface SchematicTextProjection {
  layer: string;
  role: string;
  name?: string;
  text: string;
  x_nm: number;
  y_nm: number;
  rotation_mdeg?: number;
}

/** A symbol field as it appears on the sheet, kept separate from view-authored free text. */
export interface SchematicFieldProjection {
  instance_id: string;
  name: string;
  text: string;
  x_nm: number;
  y_nm: number;
  rotation_mdeg?: number;
  /** The rendered horizontal text alignment, when the drawing carries one. */
  anchor?: "start" | "middle" | "end";
}

/** Drawn geometry in sheet coordinates. The sheet frame is projected as a size; port tags by tip and direction. */
export type SchematicShapeProjection =
  | { kind: "line"; layer: string; x1_nm: number; y1_nm: number; x2_nm: number; y2_nm: number }
  | { kind: "rect"; layer: string; x1_nm: number; y1_nm: number; x2_nm: number; y2_nm: number; fill: string }
  | { kind: "circle"; layer: string; cx_nm: number; cy_nm: number; r_nm: number; fill: string }
  | { kind: "arc"; layer: string; x1_nm: number; y1_nm: number; xm_nm: number; ym_nm: number; x2_nm: number; y2_nm: number; fill: string }
  | { kind: "poly"; layer: string; points: { x_nm: number; y_nm: number }[]; fill: string }
  | { kind: "polyline"; layer: string; points: { x_nm: number; y_nm: number }[] };

/** A port tag: where its tip sits and which way the body points (a unit vector on one axis). */
export interface SchematicPortProjection {
  id: string;
  x_nm: number;
  y_nm: number;
  dir_x: number;
  dir_y: number;
}

/**
 * A module box: the rectangle the overview draws for one module instance.
 *
 * Only what the drawing shows: the instance the box stands for and the rectangle it covers. The
 * module the instance instantiates is a fact of the board file, not of the drawing (ADR-0067 D4).
 */
export interface SchematicModuleProjection {
  instance_id: string;
  x1_nm: number;
  y1_nm: number;
  x2_nm: number;
  y2_nm: number;
}

/** A module port mark: the port it names and the point it is drawn at. */
export interface SchematicModulePortProjection {
  id: string;
  x_nm: number;
  y_nm: number;
}

export interface SchematicProjection {
  sheet: { width_nm: number; height_nm: number };
  pins: SchematicPinProjection[];
  texts: SchematicTextProjection[];
  fields: SchematicFieldProjection[];
  shapes: SchematicShapeProjection[];
  ports: SchematicPortProjection[];
  /** The module boxes the page draws (an overview page's frames). */
  modules: SchematicModuleProjection[];
  /** The module port marks the page draws. */
  modulePorts: SchematicModulePortProjection[];
}

/**
 * Symbol layers are the symbol's own drawing; `wire` is the page's runs. Sheet frame, port tags and
 * the overview's module boxes and module port marks are projected separately.
 *
 * `junction` is deliberately absent: a dot is derived from the runs it sits on
 * (spec/schematic-view.md §5.1), so projecting it would put a second copy of that rule on the
 * extract side -- the round-trip would then be checking the rule against itself.
 */
const SHAPE_LAYERS = new Set(["symbol", "pin", "power", "wire"]);

/** Placement rotation in whole quadrants (the parser accepts 0/90/180/270 only). */
function quadrantOf(mdeg: number | undefined): number {
  const r = (((mdeg ?? 0) % 360_000) + 360_000) % 360_000;
  return Math.round(r / 90_000) % 4;
}

/**
 * Symbol coordinates (+y up) -> sheet coordinates (+y down) as a rotation matrix.
 *
 * The spec says the placement rotation is clockwise on the sheet (spec/schematic-view.md §2.1); in
 * a y-down frame one clockwise quadrant is `(u, v) -> (-v, u)`, applied on the y-flipped point. This
 * is the independent statement of `toSheet` in `schematic.ts`, written as a matrix on purpose.
 */
function toSheet(place: Place, x: number, y: number): { x: number; y: number } {
  const k = quadrantOf(place.rot_mdeg);
  let u = x;
  let v = -y;
  for (let i = 0; i < k; i += 1) {
    const t = u;
    u = -v;
    v = t;
  }
  return { x: place.x_nm + u, y: place.y_nm + v };
}

/** A symbol's own pin orientation, turned by the placement (independent of the renderer's switch). */
function sheetPinRotation(place: Place, pinRotMdeg: number): number {
  const local = quadrantOf(pinRotMdeg) * 90_000;
  return ((quadrantOf(place.rot_mdeg) * 90_000 - local) % 360_000 + 360_000) % 360_000;
}

/** How the projection turns symbol-local facts into sheet facts. */
const PROJECTION: PageProjection = {
  toSheet,
  quadrant: quadrantOf,
};

function normalizeRect(points: { x: number; y: number }[]): { x1: number; y1: number; x2: number; y2: number } {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
}

/** `unit = 0` is shared by every unit of a multi-unit symbol (spec/symbol.md §3). */
function inUnit(unit: number | undefined, drawn: number): boolean {
  const u = unit ?? 1;
  return u === 0 || u === drawn;
}

/** Port tag direction for a placement rotation: the body points along +x, turned clockwise by quadrants. */
function portDirection(rotMdeg: number | undefined): { x: number; y: number } {
  switch (quadrantOf(rotMdeg)) {
    case 1:
      return { x: 0, y: 1 };
    case 2:
      return { x: -1, y: 0 };
    case 3:
      return { x: 0, y: -1 };
    default:
      return { x: 1, y: 0 };
  }
}

/** Key-order-independent serialization: the two ends build the same facts in their own code, and a
 * reordered field must not read as a different fact. */
function stableKey(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableKey).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableKey(record[key])}`)
    .join(",")}}`;
}

/** Facts are compared as multisets: the order in which the drawing emits them is not semantic. */
function byFact<T>(facts: T[]): T[] {
  return facts
    .map((fact) => ({ fact, key: stableKey(fact) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map((entry) => entry.fact);
}

/**
 * The projection of a print page, computed from the view and the caller's symbol facts.
 *
 * The symbol's own drawing comes from `renderSymbol` -- that renderer has its own round-trip
 * (`symbolProjection` / `extractSymbol`) -- and only the placement transform is redone here.
 */
export function schematicProjection(
  view: SchematicView,
  instances: ReadonlyMap<string, SchematicInstance>,
  options: SchematicRenderOptions = {},
  effectiveSheet: SchematicView["sheet"] = view.sheet,
): SchematicProjection {
  const sheet = effectiveSheet;
  if (sheet === undefined) {
    throw new Error("schematic projection requires an effective sheet extent");
  }
  const placed = new Map<string, { place: Place; instance: SchematicInstance }>();
  for (const place of view.place ?? []) placed.set(place.instance_id, { place, instance: instances.get(place.instance_id)! });
  // Where each port the page draws sits: a run may end at one (ADR-0062), and its point is the
  // page's own `port` row.
  const endpointPoints = new Map((view.port ?? []).map((port) => [port.id, { x: port.x_nm, y: port.y_nm }]));
  for (const junction of view.junction ?? []) endpointPoints.set(junction.id, { x: junction.x_nm, y: junction.y_nm });
  // A module port is an endpoint kind of its own: on an overview a run may end on one
  // (ADR-0067 D3).
  const modulePortPoints = new Map(viewModulePorts(view).map((port) => [port.id, { x: port.x_nm, y: port.y_nm }]));

  const pins: SchematicPinProjection[] = [];
  const texts: SchematicTextProjection[] = [];
  const fields: SchematicFieldProjection[] = [];
  const shapes: SchematicShapeProjection[] = [];
  // The field option is shared with rendering: disabling page placement leaves the resolved
  // symbol-local positions intact, so the projection checks the same drawing policy. The review's
  // previous automatic placements travel with the render options, so the projection agrees with
  // the drawing about where each field kept its place.
  const placements: ReadonlyMap<string, FieldPlacement> = options.automaticFields === false
    ? new Map()
    : placePageFields(pageFacts(view, instances, PROJECTION), options.fieldPositions);

  for (const place of view.place ?? []) {
    const entry = placed.get(place.instance_id)!;
    if (!entry.instance) throw new Error(`schematic view: no symbol facts for placed instance ${place.instance_id}`);
    const unit = place.unit ?? 1;
    const rendered = renderSymbol(entry.instance.symbol, entry.instance.part).primitives;
    const resolvedFields = resolveSchematicFields(rendered, place.instance_id, unit, entry.instance.value, view.field, place.rot_mdeg);
    for (const primitive of rendered) {
      if (primitive.kind === "text" && primitive.role === "field") {
        const resolved = resolvedFields.get(primitive);
        if (!resolved) continue;
        const placement = placements.get(`${place.instance_id}:${primitive.name ?? "field"}`);
        const at = placement === undefined
          ? toSheet(place, resolved.x, resolved.y)
          : { x: placement.x_nm, y: placement.y_nm };
        // The anchor the drawing carries: the page's placement anchor when it moved the field, else
        // the quarter-turn rule the unplaced field is drawn with, so both ends of the round trip
        // agree with the SVG.
        const anchor = placement?.anchor
          ?? fieldTextAnchor(
            (quadrantOf(place.rot_mdeg) === 1 || quadrantOf(place.rot_mdeg) === 3)
              && primitive.role === "field",
            Math.round(at.x),
            place.x_nm,
          )
          ?? (primitive.anchor as "start" | "middle" | "end" | undefined);
        fields.push({
          instance_id: place.instance_id,
          name: primitive.name ?? "field",
          text: resolved.text,
          x_nm: Math.round(at.x),
          y_nm: Math.round(at.y),
          ...(anchor === undefined ? {} : { anchor }),
          ...(primitive.rotateMdeg === undefined
            ? {}
            : { rotation_mdeg: ((primitive.rotateMdeg - quadrantOf(place.rot_mdeg) * 90_000) % 360_000 + 360_000) % 360_000 }),
        });
        continue;
      }
      if (!inUnit(primitive.kind === "pad" ? 1 : primitive.unit, unit)) continue;
      switch (primitive.kind) {
        case "pin": {
          const at = toSheet(place, primitive.x, primitive.y);
          pins.push({
            number: primitive.number,
            x_nm: Math.round(at.x),
            y_nm: Math.round(at.y),
            rotation_mdeg: sheetPinRotation(place, primitive.rotMdeg),
            length_nm: primitive.lengthNm,
            style: primitive.style,
            unit: primitive.unit,
          });
          break;
        }
        case "text": {
          const transformed = placePrimitive(primitive, place);
          if (transformed.kind !== "text") throw new Error("schematic projection: text placement changed primitive kind");
          let placed: Extract<SvgPrimitive, { kind: "text" }> = transformed;
          const isPinLabel = primitive.role === "pinName" || primitive.role === "pinNumber";
          if (primitive.role === "pinNumber" && primitive.pin !== undefined) {
            const pin = rendered.find(
              (candidate): candidate is Extract<SvgPrimitive, { kind: "pin" }> =>
                candidate.kind === "pin" && candidate.number === primitive.pin && candidate.unit === primitive.unit,
            );
            if (pin !== undefined && placed.kind === "text") placed = placePinNumber(placed, pin, place);
          }
          const at = { x: placed.x, y: placed.y };
          const rotation = placed.rotateMdeg;
          texts.push({
            layer: placed.layer ?? "",
            role: placed.role,
            ...(placed.name === undefined ? {} : { name: placed.name }),
            text: placed.text,
            x_nm: Math.round(at.x),
            y_nm: Math.round(at.y),
            ...(rotation === undefined && !isPinLabel ? {} : { rotation_mdeg: rotation ?? 0 }),
          });
          break;
        }
        case "line": {
          const a = toSheet(place, primitive.x1, primitive.y1);
          const b = toSheet(place, primitive.x2, primitive.y2);
          shapes.push({ kind: "line", layer: primitive.layer, x1_nm: Math.round(a.x), y1_nm: Math.round(a.y), x2_nm: Math.round(b.x), y2_nm: Math.round(b.y) });
          break;
        }
        case "rect": {
          const box = normalizeRect([
            toSheet(place, primitive.x1, primitive.y1),
            toSheet(place, primitive.x2, primitive.y1),
            toSheet(place, primitive.x1, primitive.y2),
            toSheet(place, primitive.x2, primitive.y2),
          ].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })));
          shapes.push({ kind: "rect", layer: primitive.layer, x1_nm: box.x1, y1_nm: box.y1, x2_nm: box.x2, y2_nm: box.y2, fill: primitive.fill });
          break;
        }
        case "circle": {
          const c = toSheet(place, primitive.cx, primitive.cy);
          shapes.push({ kind: "circle", layer: primitive.layer, cx_nm: Math.round(c.x), cy_nm: Math.round(c.y), r_nm: primitive.rNm, fill: primitive.fill });
          break;
        }
        case "arc": {
          const a = toSheet(place, primitive.x1, primitive.y1);
          const m = toSheet(place, primitive.xm, primitive.ym);
          const b = toSheet(place, primitive.x2, primitive.y2);
          shapes.push({ kind: "arc", layer: primitive.layer, x1_nm: Math.round(a.x), y1_nm: Math.round(a.y), xm_nm: Math.round(m.x), ym_nm: Math.round(m.y), x2_nm: Math.round(b.x), y2_nm: Math.round(b.y), fill: primitive.fill });
          break;
        }
        case "poly":
        case "polyline": {
          const points = primitive.points.map((p) => {
            const q = toSheet(place, p.x, p.y);
            return { x_nm: Math.round(q.x), y_nm: Math.round(q.y) };
          });
          shapes.push(
            primitive.kind === "poly"
              ? { kind: "poly", layer: primitive.layer, points, fill: primitive.fill }
              : { kind: "polyline", layer: primitive.layer, points },
          );
          break;
        }
        default:
          break;
      }
    }
  }

  for (const wire of view.wire ?? []) {
    shapes.push({ kind: "polyline", layer: "wire", points: wirePoints(wire, placed, endpointPoints, modulePortPoints).map((p) => ({ x_nm: p.x, y_nm: p.y })) });
  }
  for (const label of view.label ?? []) {
    texts.push({ layer: "label", role: "text", text: label.net, x_nm: label.x_nm, y_nm: label.y_nm });
  }
  for (const note of view.text ?? []) {
    texts.push({ layer: "text", role: "text", text: note.text, x_nm: note.x_nm, y_nm: note.y_nm });
  }

  return {
    sheet,
    pins: byFact(pins),
    texts: byFact(texts),
    fields: byFact(fields),
    shapes: byFact(shapes),
    ports: byFact(
      (view.port ?? []).map((port) => {
        const dir = portDirection(port.rot_mdeg);
        return { id: port.id, x_nm: port.x_nm, y_nm: port.y_nm, dir_x: dir.x, dir_y: dir.y };
      }),
    ),
    modules: byFact(
      viewModuleBoxes(view).map((box) => ({
        instance_id: box.instance_id,
        x1_nm: Math.min(box.x_nm, box.x_nm + box.width_nm),
        y1_nm: Math.min(box.y_nm, box.y_nm + box.height_nm),
        x2_nm: Math.max(box.x_nm, box.x_nm + box.width_nm),
        y2_nm: Math.max(box.y_nm, box.y_nm + box.height_nm),
      })),
    ),
    modulePorts: byFact(
      viewModulePorts(view).map((port) => ({ id: port.id, x_nm: port.x_nm, y_nm: port.y_nm })),
    ),
  };
}

function splitPinRef(ref: string): { instance: string; pin: string } {
  const dot = ref.lastIndexOf(".");
  if (dot <= 0 || dot === ref.length - 1) throw new Error(`schematic view: not a pin reference: ${ref}`);
  return { instance: ref.slice(0, dot), pin: ref.slice(dot + 1) };
}

function wirePoints(
  wire: Wire,
  placed: ReadonlyMap<string, { place: Place; instance: SchematicInstance }>,
  ports: ReadonlyMap<string, { x: number; y: number }>,
  modulePorts: ReadonlyMap<string, { x: number; y: number }>,
): { x: number; y: number }[] {
  const endpoint = (ref: string): { x: number; y: number } => {
    // A bare id names a page port or declared junction; both resolve on this page.
    if (!ref.includes(".")) {
      const point = ports.get(ref);
      if (!point) throw new Error(`schematic view: wire endpoint ${ref} names a port or junction the page does not draw`);
      return { x: point.x, y: point.y };
    }
    // A dotted id names a module port when this page draws one with that id: a module port is an
    // interface, not a pin (ADR-0067 D3).
    const modulePort = modulePorts.get(ref);
    if (modulePort) return { x: modulePort.x, y: modulePort.y };
    const { instance: id, pin } = splitPinRef(ref);
    const entry = placed.get(id);
    if (!entry) throw new Error(`schematic view: wire endpoint ${ref} refers to an instance that is not placed`);
    const symbolPin = entry.instance.symbol.pins.find((p) => p.number === pin);
    if (!symbolPin) throw new Error(`schematic view: instance ${id} has no symbol pin ${pin}`);
    return toSheet(entry.place, symbolPin.at.x_nm, symbolPin.at.y_nm);
  };
  return [
    endpoint(wire.from_pin),
    ...(wire.points ?? []).map((p) => ({ x: p.x_nm, y: p.y_nm })),
    endpoint(wire.to_pin),
  ].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }));
}

/** The drawing commands back into the projection (the drawing is already in sheet coordinates). */
export function extractSchematic(doc: SvgDoc): SchematicProjection {
  const pins: SchematicPinProjection[] = [];
  const texts: SchematicTextProjection[] = [];
  const fields: SchematicFieldProjection[] = [];
  const shapes: SchematicShapeProjection[] = [];
  const ports: SchematicPortProjection[] = [];
  const modules: SchematicModuleProjection[] = [];
  const modulePorts: SchematicModulePortProjection[] = [];
  let sheet = { width_nm: 0, height_nm: 0 };
  // Port tags are emitted in view order, a tag polygon followed by its name text; both are kept in
  // order and zipped, because the text sits at the tag's centre and not at its tip.
  const portTags: { x_nm: number; y_nm: number; dir_x: number; dir_y: number }[] = [];
  const portNames: string[] = [];

  for (const primitive of doc.primitives) {
    switch (primitive.kind) {
      case "pin":
        pins.push({
          number: primitive.number,
          x_nm: primitive.x,
          y_nm: primitive.y,
          rotation_mdeg: primitive.rotMdeg,
          length_nm: primitive.lengthNm,
          style: primitive.style,
          unit: primitive.unit,
        });
        break;
      case "text": {
        if (primitive.role === "field") {
          const fieldRef = primitive.ref?.startsWith("field:") ? primitive.ref.slice("field:".length) : undefined;
          const separator = fieldRef?.lastIndexOf(":") ?? -1;
          const instanceId = separator > 0 ? fieldRef?.slice(0, separator) : undefined;
          const fieldName = separator > 0 ? fieldRef?.slice(separator + 1) : undefined;
          if (!instanceId || !fieldName || (fieldName !== "Reference" && fieldName !== "Value")) {
            throw new Error("schematic drawing: field text is missing its instance identity or field name");
          }
          fields.push({
            instance_id: instanceId,
            name: fieldName,
            text: primitive.text,
            x_nm: primitive.x,
            y_nm: primitive.y,
            ...(primitive.rotateMdeg === undefined ? {} : { rotation_mdeg: primitive.rotateMdeg }),
            ...(primitive.anchor === undefined ? {} : { anchor: primitive.anchor }),
          });
          break;
        }
        if (primitive.layer === "port") {
          portNames.push(primitive.text);
          break;
        }
        texts.push({
          layer: primitive.layer ?? "",
          role: primitive.role,
          ...(primitive.name === undefined ? {} : { name: primitive.name }),
          text: primitive.text,
          x_nm: primitive.x,
          y_nm: primitive.y,
          ...(primitive.rotateMdeg === undefined ? {} : { rotation_mdeg: primitive.rotateMdeg }),
        });
        break;
      }
      case "line":
        if (primitive.layer === "sheet") {
          sheet = { width_nm: primitive.x2 - primitive.x1, height_nm: primitive.y2 - primitive.y1 };
          break;
        }
        if (!SHAPE_LAYERS.has(primitive.layer)) break;
        shapes.push({ kind: "line", layer: primitive.layer, x1_nm: primitive.x1, y1_nm: primitive.y1, x2_nm: primitive.x2, y2_nm: primitive.y2 });
        break;
      case "rect":
        if (primitive.layer === "sheet") {
          sheet = { width_nm: primitive.x2 - primitive.x1, height_nm: primitive.y2 - primitive.y1 };
          break;
        }
        // A module box: the rectangle an overview draws around one module instance. The instance
        // is the drawing's own identity -- the extractor never guesses which module it stands for.
        if (primitive.layer === "module") {
          modules.push({
            instance_id: moduleIdentity(primitive.ref, "module:", "module box"),
            x1_nm: Math.min(primitive.x1, primitive.x2),
            y1_nm: Math.min(primitive.y1, primitive.y2),
            x2_nm: Math.max(primitive.x1, primitive.x2),
            y2_nm: Math.max(primitive.y1, primitive.y2),
          });
          break;
        }
        if (!SHAPE_LAYERS.has(primitive.layer)) break;
        shapes.push({ kind: "rect", layer: primitive.layer, x1_nm: primitive.x1, y1_nm: primitive.y1, x2_nm: primitive.x2, y2_nm: primitive.y2, fill: primitive.fill });
        break;
      case "circle":
        // A module port mark: a ring drawn where the overview puts the port.
        if (primitive.layer === "module_port") {
          modulePorts.push({
            id: moduleIdentity(primitive.ref, "module-port:", "module port"),
            x_nm: primitive.cx,
            y_nm: primitive.cy,
          });
          break;
        }
        if (!SHAPE_LAYERS.has(primitive.layer)) break;
        shapes.push({ kind: "circle", layer: primitive.layer, cx_nm: primitive.cx, cy_nm: primitive.cy, r_nm: primitive.rNm, fill: primitive.fill });
        break;
      case "arc":
        if (!SHAPE_LAYERS.has(primitive.layer)) break;
        shapes.push({ kind: "arc", layer: primitive.layer, x1_nm: primitive.x1, y1_nm: primitive.y1, xm_nm: primitive.xm, ym_nm: primitive.ym, x2_nm: primitive.x2, y2_nm: primitive.y2, fill: primitive.fill });
        break;
      case "poly": {
        if (primitive.layer !== "port") {
          if (!SHAPE_LAYERS.has(primitive.layer)) break;
          shapes.push({ kind: "poly", layer: primitive.layer, points: primitive.points.map((p) => ({ x_nm: p.x, y_nm: p.y })), fill: primitive.fill });
          break;
        }
        // Port tag: the tip is the first point; the body points from the tip to the far edge's midpoint.
        const tip = primitive.points[0]!;
        const far = primitive.points[2]!;
        const far2 = primitive.points[3]!;
        const mid = { x: (far.x + far2.x) / 2, y: (far.y + far2.y) / 2 };
        const dx = mid.x - tip.x;
        const dy = mid.y - tip.y;
        portTags.push({
          x_nm: tip.x,
          y_nm: tip.y,
          dir_x: Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0,
          dir_y: Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0,
        });
        break;
      }
      case "polyline": {
        if (!SHAPE_LAYERS.has(primitive.layer)) break;
        shapes.push({ kind: "polyline", layer: primitive.layer, points: primitive.points.map((p) => ({ x_nm: p.x, y_nm: p.y })) });
        break;
      }
      default:
        break;
    }
  }

  for (let i = 0; i < portTags.length; i += 1) {
    const tag = portTags[i]!;
    const id = portNames[i];
    if (id === undefined) continue;
    ports.push({ id, x_nm: tag.x_nm, y_nm: tag.y_nm, dir_x: tag.dir_x, dir_y: tag.dir_y });
  }

  return {
    sheet,
    pins: byFact(pins),
    texts: byFact(texts),
    fields: byFact(fields),
    shapes: byFact(shapes),
    ports: byFact(ports),
    modules: byFact(modules),
    modulePorts: byFact(modulePorts),
  };
}

/**
 * The identity a module shape carries in the drawing.
 *
 * The drawing names the object it drew (`module:M1`, `module-port:M1.SYS_OUT`); a shape without
 * that name cannot be placed in the projection, and guessing one would invent a fact.
 */
function moduleIdentity(ref: string | undefined, prefix: string, what: string): string {
  const id = ref !== undefined && ref.startsWith(prefix) ? ref.slice(prefix.length) : "";
  if (id === "") {
    throw new Error(`schematic drawing: a ${what} is missing its identity`);
  }
  return id;
}
