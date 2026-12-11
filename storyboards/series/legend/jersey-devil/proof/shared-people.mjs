// S0 proof: the people of proof/shared.mjs. The two presets (girl-linen, mother-mobcap) in every view + action pair of SHOT-SPEC-P1's per-shot list, drawn between the jdRoom layers
// (in bed: between bedBack and cover; on the floor / bed edge: after cover) with S9 light (bodyLight from the fire to 59.33, cold slat rim after, floorPool under the feet).
// Every number comes from R.cam (the staging camera: spec plan points) and the specs; stock clips are the proven ones (ACTIONS.md Leeds moves). k = 25.5 * px/cm at the person's feet / seat / knee point.
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered, headInBed } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdProp, holdBoth } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { bodyLight, faceBoxes } from "../../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../../tools/svg2d/lib/contacts.mjs";
import { prop } from "../../../../../tools/svg2d/lib/folklore/props/index.mjs";

const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 500) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
// S9: warm rim from the fire while it is lit, the cold slat rim after (never a shape over a face: bodyLight is cut to the person's own silhouette)
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const pool = (R, plan, r = 55) => R.poolAt(plan, { r });
const wool = (k, f, id) => ({ id: `bundle${id}`, grip: [0, 0], grip2: [f * 0.9 * k, 0], k: 1, turn: false,
  draw: (x, y) => `<ellipse cx="${(x + f * 0.45 * k).toFixed(1)}" cy="${(y - 0.22 * k).toFixed(1)}" rx="${(0.62 * k).toFixed(1)}" ry="${(0.36 * k).toFixed(1)}" fill="#e8dfc8" stroke="#6a5a46" stroke-width="3"/>` });
const blanketAt = (k, c, id) => `<g id="bl${id}"><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(0.62 * k).toFixed(1)}" ry="${(0.3 * k).toFixed(1)}" fill="#c9bfa8" stroke="#6a5a46" stroke-width="3" transform="rotate(-8 ${c[0].toFixed(1)} ${c[1].toFixed(1)})"/></g>`;

// ---------------------------------------------------------------- actors + clips (one per run, built once)
const GA = (dir) => actor(girl, { dir }), MA = (dir) => actor(mother, { dir });

// girl kneels on the bed's E end (440, 352, 36), both hands on the bundle (holdBoth), then (4B) falls back: kneel -> holdBoth -> fallBack
function kneelBundle(R, clip, A, tc, o = {}) {
  const m = clip.marks, s = play(tc, clip), f = A.dir, at0 = pxAt(R, o.at ?? [440, 352, 36]), k = at0.k;
  const at = { x: at0.x + s.x * k, y: at0.y, k, yaw: s.yaw, on: "bed" };
  surf("bed", at0.x, at0.y);
  const hold = tc >= m.kneeled && tc < m.fall + 0.4 && !o.free;
  let svg = pool(R, [440, 352, 0], 60);
  if (!hold) return { svg: drawLayered(girl, s.pose, at), pose: s.pose, at, floor: svg };
  const hb = holdBoth(A, { pose: s.pose, Y: s.yaw, x: s.x }, at, wool(k, f, o.id ?? 0), { target: o.target ?? (() => [f * 0.6, 3.1]), t: tc, t0: m.kneeled, reach: { t1: m.fall + 0.4 }, log: tc >= m.kneeled + 0.4 && tc < m.fall });
  const show = tc >= m.kneeled + 0.4 && tc < m.fall;
  return { svg: drawLayered(girl, hb.pose, at) + (show ? hb.svg : ""), pose: hb.pose, at, floor: svg };
}

// Mother sits on the bed's N edge: feet (420, 300, 0). clips: rockBundle (the empty blanket) and handToMouth (seated), chained as the story chains them
function sitting(R, A, clips, tc, o = {}) {
  const s = play(tc, ...clips), ft = pxAt(R, o.feet ?? [420, 300, 0]), k = ft.k, at = { x: ft.x + s.x * k, y: ft.y, k, yaw: s.yaw, on: o.on ?? "floorM" };
  surf(at.on, ft.x, ft.y);
  const c = clips.find((q) => q.cradle), cr = c && tc < c.hold[1] ? c.cradle(tc) : null;
  return { svg: drawLayered(mother, s.pose, at) + (cr && !o.noBlanket ? blanketAt(k, [at.x + cr[0] * k, at.y - cr[1] * k], o.id ?? 0) : ""), pose: s.pose, at, floor: pool(R, [420, 300, 0], 50) };
}

function standing(R, A, plan, tc, o = {}) {
  const ft = pxAt(R, plan), s = o.state ?? A.rest(tc), k = ft.k, at = { x: ft.x + (s.x ?? 0) * k, y: ft.y, k, yaw: o.yaw ?? s.Y, on: o.on ?? "floorG" };
  surf(at.on, ft.x, ft.y);
  return { s, at, k, ft };
}

// a head in bed (people in bed go BETWEEN bedBack and cover)
function sleeper(R, person, head, foot, o = {}) {
  const h = pxAt(R, head), f = pxAt(R, foot);
  return headInBed(o.t ?? 0, { person, x: h.x, y: h.y, k: o.k ?? h.k, dir: o.dir ?? 1, door: o.door ?? 1, eyes: o.eyes ?? "closed", quiltUp: o.quiltUp ?? 0.2, body: { to: [f.x, f.y], kTo: f.k }, ...(o.extra ?? {}) });
}

// ---------------------------------------------------------------- runs
// { id, shotKey, view (view or framing name), t0, dur, n (shot), over?, p?, run(R, u, t) -> { floor, inBed, onFloor, light } }
const MS = (list) => list;
const runs = [];
const add = (r) => runs.push(r);

// --- 1 / 2B / 2A: JD-BED, F-WIDE2 (girl kneels with the bundle, Mother asleep), F-MPIL (Mother only)
{
  const A = GA(1), clip = A.fallBack({ lead: 9, yaw: 70, stay: 0.3 }), t0 = clip.marks.kneeled + 0.4;
  const asleep = (R, u, t, o = {}) => {
    const g = kneelBundle(R, clip, A, t0 + u, { id: 1 });
    const m = sleeper(R, mother, [325, 362, 46], [455, 372, 38], { t: u, dir: 1, door: -1, eyes: "closed", quiltUp: 0.2 });
    return { floor: g.floor, inBed: m, onFloor: g.svg + rim(R, girl, g.pose, g.at, 5), light: "" };
  };
  add({ id: "1 JD-BED girl kneel bundle + Mother asleep", shotKey: "1", view: "JD-BED", t0: 0, dur: 2.5, n: 1, p: (u) => u / 2.5, run: (R, u, t) => asleep(R, u, t) });
  add({ id: "2B F-WIDE2 same", shotKey: "2B", view: "F-WIDE2", t0: 4.25, dur: 2.2, n: 2, p: (u) => u / 2.2, run: (R, u, t) => asleep(R, u, t) });
  add({ id: "2A F-MPIL Mother head", shotKey: "2A", view: "F-MPIL", t0: 2.5, dur: 1.75, n: 2, p: (u) => u / 1.75, run: (R, u) => ({ inBed: sleeper(R, mother, [325, 362, 46], [455, 372, 38], { t: u, dir: 1, door: -1, eyes: "closed", quiltUp: 0.2 }) }) });
}

export const PEOPLE_RUNS = runs;
export function peopleFor(e, R, u, t) { return e.run(R, u, t) ?? {}; }
void MS; void reachTo; void holdProp; void prop; void standing; void sitting; void clamp; void faceBoxes; void MA;
