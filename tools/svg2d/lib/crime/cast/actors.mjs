// Crime actors on the SHEET RIG (SHEET-RIG-PLAN step 3): the two measured bases plus the two identities, drawn by lib/kit/sheetrig.mjs.
//   import { TALKER, TELLER, LEAN, COMPACT, drawActor } from "./actors.mjs";
//   TALKER = { name, sheet, identity, prop, headBox }   sheet = the lean base (measured shapes; its head and ear parts are collapsed, the traced head replaces them), identity = sheets/talker.json (the tie) or null (the bald base)
//   TELLER = the compact base (hip 3.19 / knee 1.74 refit from the lean's leg ratio, the sheet's pleated trousers hide the crotch gap; compact.json is untouched) + sheets/teller.json
//   drawActor(actor, pose, at, { expr, blink, speak }, view?) -> svg. `pose` = any kit pose for actor.prop (restPose(actor.sheet), walk(t, o, actor.prop), poseOf(...)),
//   `at` = { x, y, k, yaw, owner, floor } like drawSheetFigure (x, y = the floor point under the crotch; k = px per head height; yaw 0 = facing the camera, 90 = facing screen right).
//   expr    "neutral" | "amused" | "concerned" | "speaking" | { amused: 0.6 } (the heaviest weight wins: the traced close-ups do not blend)   default neutral
//   speak   0..1 mouth (heads.mjs): 0 = the closed line, 1 = the sheet's speaking opening. expr "speaking" with no speak = the sheet's own speaking face (3/4), a mouth of 0.6 (front, profile)
//   blink   0..1 lids: >= 0.5 = closed (one lid line)   default 0.     (gaze is dropped: the traced eyes have no iris to move)
// THE HEAD is the TRACED head of Jonny's sheet (heads.mjs, trace/<who>/*.json.gz), one per view NODE: front -> front, threeQuarter(-m) -> tq (the turnaround head; the other expressions use the
// sheet's close-ups), profile(-m) -> profile, back -> back; the -m nodes mirror it. Placement (the node's rest frame, hh): the trace's chin-to-crown (hair top) = the head height the sheet draws (trace Hpx / 4 over the sheet's px per hh: 1.09-1.18 hh, the base's bald head part is 1.0 hh without the hair),
// its chin on the head part's lowest point, its neck centre line on the head bone's base (J.neck); it then turns with the head bone (R.headT), so a nod or a tilt turns the whole trace.
// Layers: the body neck (z 4) < the trace's neck (z 4.5, under the shirt collar) < shirt collar (5) < tie (5.5) < jacket / vest lapels (6) < ... < the trace's hair, face, ears and the Teller's earring (z 10.4,
// over the hands as the base's own head part was; nothing of the trace's collar, tie or jacket is drawn). The base's head and ear parts are collapsed (< 3 line widths: sheetrig skips them), so no bald
// skull shows beside the traced hair.
// Colours: skin of head, ears, neck, hands = the traced face's skin (headSkin); every dark line of the head = the base's line colour, thickened to the base's contour width at that k; eye marks keep their darkness.
import { loadSheet, refitSheet, drawSheetFigure, pathOfNodes, toNodes, nodesOf, poseSheet, restPose } from "../../kit/sheetrig.mjs";
import { readFileSync } from "node:fs";
import { propOf } from "../../kit/skeleton.mjs";
import { headOnBody, headSkin, traceMeta } from "./heads.mjs";

const SH = (n) => new URL(`./sheets/${n}.json`, import.meta.url);
const readJ = (n) => JSON.parse(readFileSync(SH(n), "utf8"));
const loadBase = (n) => loadSheet(SH(n).pathname);
const COMPACT_FIT = { hip: 3.19, knee: 1.74 };   // lean's hip / height 3.233 / 7.486 and knee 1.765 / 7.486 scaled by the compact's 7.399 (SHEET-RIG-PLAN, open item)
const SHEET_HH = { talker: 55.508, teller: 53.877 };   // px per head height of the model sheets' figures (1x): the traced heads' Hpx / 4 over this = their height in hh
const SKIN_PARTS = /^(head|ear[LR]|neck|hand[LR])$/, GONE = /^(head|ear[LR])$/;
function skinned(base, skin) {   // a copy of the base sheet with the traced head's skin on the skin parts and the head / ears collapsed to a speck (the traced head replaces them)
  const sh = structuredClone({ ...base, _nodes: undefined }); delete sh._nodes;
  for (const V of Object.values(sh.views)) for (const [n, p] of Object.entries(V.parts)) {
    if (SKIN_PARTS.test(n)) p.fill = skin;
    if (GONE.test(n)) { const xs = p.pts.map((q) => q[0]), ys = p.pts.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; p.pts = [[cx - 0.003, cy - 0.003], [cx + 0.003, cy - 0.003], [cx + 0.003, cy + 0.003], [cx - 0.003, cy + 0.003]]; p.corners = [true, true, true, true]; p.shade = []; }
  }
  return sh;
}
export const LEAN = { name: "lean", sheet: loadBase("lean"), identity: null }; LEAN.prop = LEAN.sheet.prop;
export const COMPACT = { name: "compact", sheet: refitSheet(loadBase("compact"), COMPACT_FIT), identity: null }; COMPACT.prop = COMPACT.sheet.prop;
// the measured head of each view node (before the collapse): { x0, x1, y0, y1 } of the base's head part and the head bone's base J.neck, rest frame hh
function headBoxes(sheet) {
  const out = {}, rp = restPose(sheet);
  for (const N of nodesOf(sheet)) {
    const xs = N.parts.head.pts.map((q) => q[0]), ys = N.parts.head.pts.map((q) => q[1]), R = poseSheet(sheet, rp, { x: 0, y: 0, k: 1, yaw: N.yaw }, N.name), n = R.kit.Ppx.neck;
    out[N.name] = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), neck: [n[0], -n[1]] };
  }
  return out;
}
const mk = (name, base, id) => {
  const identity = readJ(id), a = { name, sheet: skinned(base.sheet, headSkin(name)), identity };
  a.prop = a.sheet.prop; a.headBox = headBoxes(base.sheet); return a;
};
export const TALKER = mk("talker", LEAN, "talker");
export const TELLER = mk("teller", COMPACT, "teller");

// ---- tie: per view the axis (hh, in the node's frame: knot, mid, tip) and the half widths there; the tie lies over the shirt and under the jacket
const TIE = {   // [knot, mid, tip] x,y ; half widths [knot, blade, tip]
  front: { ax: [[0.0, 5.9], [0.0, 5.45], [0.01, 4.9]], hw: [0.055, 0.1, 0.045] },
  threeQuarter: { ax: [[0.2, 6.06], [0.3, 5.5], [0.4, 4.95]], hw: [0.05, 0.085, 0.04] },
  profile: { ax: [[0.2, 6.05], [0.37, 5.5], [0.5, 5.0]], hw: [0.035, 0.05, 0.025] },
};
const lerp = (a, b, t) => a + (b - a) * t;
const pth = (pts, closed = true, corners = null) => pathOfNodes(toNodes(pts, corners), closed);
const f1 = (v) => Math.round(v * 10) / 10;
const mirX = (pts) => pts.map((q) => [-q[0], ...q.slice(1)]);

// the expression the traced head draws: the heaviest weight (the close-ups are drawings, they do not blend)
const exprOf = (e) => (typeof e === "string" ? e : Object.entries(e ?? {}).sort((a, b) => b[1] - a[1]).find(([, w]) => w > 0)?.[0] ?? "neutral");
const VIEW = { front: "front", threeQuarter: "threeQuarter", profile: "profile", back: "back" };

// ---- the layers of one node
function identityLayers(actor, R, o, ex) {
  const node = R.N.name, mir = /-m$/.test(node), vname = node.replace(/-m$/, ""), hb = actor.headBox?.[node], out = [], L = (z, svg) => out.push({ z, svg });
  if (!hb || !VIEW[vname]) return out;
  const expr = exprOf(ex.expr), who = actor.name, own = `${o.owner}-${node}`.replace(/[^\w-]/g, "_");
  // the trace: 3/4 neutral = the turnaround's tq head, the other 3/4 expressions = the close-ups; speak overrides the mouth
  const view = vname === "threeQuarter" && expr === "neutral" ? "tq" : vname, mouth = ex.speak;
  // size: the head's chin-to-crown (hair top) in hh as the sheet draws it = the turnaround trace's Hpx / 4 over the sheet's px per hh. The chin sits on the base's head part's lowest point (the back view,
  // whose head part ends at the nape, takes the front's chin height); the neck centre line sits on J.neck, mirrored about it.
  const m = traceMeta(who, view, expr, mouth), s = traceMeta(who, vname === "threeQuarter" ? "tq" : vname, "neutral").Hpx / 4 / SHEET_HH[who], sg = mir ? -1 : 1, chin = vname === "back" ? actor.headBox.front.y0 : hb.y0;
  // trace point (H units, unmirrored, y up) -> rest frame hh
  const rest = (p) => [hb.neck[0] + s * sg * (p[0] - m.join[0]), chin + s * p[1]];
  const [e0, ex1, ey1] = R.headT([rest([0, 0]), rest([1, 0]), rest([0, 1])]);
  const M = [ex1[0] - e0[0], ex1[1] - e0[1], ey1[0] - e0[0], ey1[1] - e0[1], e0[0], e0[1]];
  const H = headOnBody(who, { view, expr, mirror: mir, blink: ex.blink ?? 0, mouth, M, ink: o.ink, lineW: o.lw, id: `hd-${own}`, sil: !!o.sil });
  if (H.neck) L(4.5, H.neck);
  L(10.4, H.head);
  if (o.sil) return out;
  // accessories (measured per view in the identity json: tieKnot / tieBlade / tieShade / tieColour, studs); mirrored nodes draw the mirrored entries (sides swap with the flip)
  const A = actor.identity?.views[vname]?.parts?.accessories, ink = o.ink;
  if (A && A.tieBlade && !A.tieBlade.hidden && A.tieBlade.pts) {   // the tie: bound to the torso, over the shirt, under the jacket that covers its lower end
    const tc = A.tieColour ?? {}, M = (pts) => R.lbsT(mir ? mirX(pts) : pts, "shirt"), sw = f1(o.liw * 10) / 10;
    let s = `<path d="${pth(M(A.tieBlade.pts))}" fill="${tc.fill ?? "#8E5839"}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    if (A.tieShade && !A.tieShade.hidden) s += `<path d="${pth(M(A.tieShade.pts))}" fill="${tc.shade ?? "#6F4025"}" opacity="0.5"/>`;
    s += `<path d="${pth(M(A.tieKnot.pts))}" fill="${tc.fill ?? "#8E5839"}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    L(5.5, s);
  }
  return out;
}

// layersOf(actor, ex) = the `at.layers` hook that puts the actor's identity on any drawSheetFigure call (the pose scenes of the lean base use it)
export const layersOf = (actor, ex = {}) => (R, o) => identityLayers(actor, R, o, ex);
export function drawActor(actor, pose, at, ex = {}, view) {
  return drawSheetFigure(actor.sheet, pose, { ...at, layers: layersOf(actor, ex) }, view);
}
export { nodesOf, propOf };
