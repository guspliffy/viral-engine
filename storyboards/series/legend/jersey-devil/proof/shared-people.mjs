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
// LIB GAP (stock/layers.mjs headInBed, child plait hair: plaitShape reads ctx.P, undefined there -> TypeError): a girl LYING in bed is drawn with the same look but hair "bob" (the plait does not show lying down)
export const girlBed = (() => { const g = preset("girl-linen", { owner: "girl" }); g.id = { ...g.id, hair: "bob" }; return g; })();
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
  const hb = holdBoth(A, { pose: s.pose, Y: s.yaw, x: s.x }, at, wool(k, f, o.id ?? 0), { target: o.target ?? (() => [f * 0.4, 3.1]), t: tc, t0: m.kneeled, reach: { t1: m.fall + 0.4 }, log: tc >= m.kneeled + 0.4 && tc < m.fall });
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

// --- 3 / 4A (F-LOWBED, k ~250: STILL), 4B (F-HEADS: fallBack into the elbows, k ~130)
{
  const A = GA(1), clip = A.fallBack({ lead: 9, yaw: 70, stay: 0.3 }), tc = clip.marks.kneeled + 0.6;
  const still = (R) => { const g = kneelBundle(R, clip, A, tc, { id: 3 }); return { floor: g.floor, onFloor: g.svg + rim(R, girl, g.pose, g.at, 5) }; };
  add({ id: "3 F-LOWBED girl bundle STILL", shotKey: "3", view: "F-LOWBED", t0: 6.45, dur: 1.05, n: 3, run: (R) => still(R) });
  add({ id: "4A F-LOWBED girl bundle STILL", shotKey: "4A", view: "F-LOWBED", t0: 7.5, dur: 0.67, n: 4, run: (R) => still(R) });
  const A2 = GA(1), c2 = A2.fallBack({ lead: 0.55, fall: 0.4, stay: 1.2, recover: 0.8, yaw: 90 }), m2 = c2.marks;
  add({ id: "4B F-HEADS girl bundle -> fallBack", shotKey: "4B", view: "F-HEADS", t0: 8.17, dur: 1.68, n: 4, run: (R, u) => { const g = kneelBundle(R, c2, A2, m2.kneeled + 0.4 + u, { id: 4, target: () => [A2.dir * 0.3, 2.9] }); return { floor: g.floor, onFloor: g.svg + rim(R, girl, g.pose, g.at, 5) }; } });
}
// --- 6 F-FLOOR: the girl kneels on the boards, reaches the blanket (contact u 0.67), lifts it to her chest; Mother sits, then the hand goes to her mouth (2 clips chained)
{
  const A = GA(-1), K = A.kneel(6), tK = 1.2 + 0.45 + 0.6, M = MA(1), hm = M.handToMouth(5.5, { seated: true, up: false, keep: true, side: "near" });
  add({ id: "6 F-FLOOR girl reach blanket -> lift; Mother sits -> hand to mouth", shotKey: "6", view: "F-FLOOR", t0: 11.65, dur: 3.0, n: 6, p: (u) => u / 3.0, run: (R, u) => {
    const gp = [370, 280, 0], bl = [395, 295, 0], ft = pxAt(R, gp), k = ft.k, bq = pxAt(R, bl), s0 = K.at(tK), at = { x: ft.x, y: ft.y, k, yaw: s0.Y, on: "floorG" };
    surf("floorG", ft.x, ft.y);
    const chest = [-0.35, 2.6], target = (tt) => { const a = clamp((tt - 0.67) / 0.63); const e = a * a * (3 - 2 * a); return [(bq.x - ft.x) / k * (1 - e) + chest[0] * e, (ft.y - bq.y) / k * (1 - e) + chest[1] * e]; };
    const st = reachTo(A, s0, "L", target, { t: u, t0: 0.25, ramp: 0.42, step: false });
    const held = u >= 0.67, spec = { id: "blanketG", grip: [0, 0], k: 1, turn: false, draw: (x, y) => blanketAt(k, [x, y], 6) };
    const gsvg = drawLayered(girl, st.pose, at) + (held ? holdProp(girl, st.pose, at, "L", spec).svg : blanketAt(k, [bq.x, bq.y - 0.1 * k], 6));   // logged as held only from the contact
    const mt = hm.hold[0] + 2.15 + u, ms = sitting(R, M, [hm], mt, { feet: [420, 300, 0], noBlanket: true, on: "floorM", id: 6 });
    return { floor: pool(R, [370, 280, 0], 60) + ms.floor, onFloor: ms.svg + gsvg + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, st.pose, at, 5) };
  } });
}
// --- 7A F-MSIT (k ~210: STILL, hand at mouth held) / 7B F-TWO (girl STILL k ~177 with the blanket, Mother k ~125: the hand comes down) / 9A / 9B
{
  const M = MA(1), hm = M.handToMouth(5.0, { seated: true, up: false, keep: true, side: "near" }), G = GA(-1);
  add({ id: "7A F-MSIT Mother hand at mouth STILL", shotKey: "7A", view: "F-MSIT", t0: 14.65, dur: 2.65, n: 7, p: () => 0, run: (R) => { const ms = sitting(R, M, [hm], hm.hold[0] + 1.6, { noBlanket: true, id: 7 }); return { floor: ms.floor, onFloor: ms.svg + rim(R, mother, ms.pose, ms.at, 6.4) }; } });
  const girlStill = (R, id) => {
    const gp = standing(R, G, [340, 280, 0], 1.0, { yaw: undefined }), k = gp.k, spec = { id: `blanketS${id}`, grip: [0, 0], k: 1, turn: false, draw: (x, y) => blanketAt(k, [x, y], id) };
    const st = reachTo(G, gp.s, "L", () => [-0.3, 2.5], { t: 1.0, t0: 0, ramp: 0.01, step: false }), hp = holdProp(girl, st.pose, gp.at, "L", spec);
    return { svg: drawLayered(girl, st.pose, gp.at) + hp.svg, pose: st.pose, at: gp.at, floor: pool(R, [340, 280, 0], 55) };
  };
  add({ id: "7B F-TWO girl blanket STILL + Mother hand comes down", shotKey: "7B", view: "F-TWO", t0: 17.3, dur: 3.9, n: 7, p: (u) => u / 3.9, run: (R, u) => {
    const g = girlStill(R, 7), ms = sitting(R, M, [hm], hm.hold[0] + 1.6 + (u > 1.7 ? 0 : 0) + Math.max(0, u - 1.7) * 1.0 + Math.min(u, 1.7) * 0, { noBlanket: true, id: 7 });
    return { floor: g.floor + ms.floor, onFloor: ms.svg + g.svg + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, g.pose, g.at, 5) };
  } });
  const rb = M.rockBundle(6, { up: false, lean: 8 }), rb2 = M.rockBundle(6, { up: false, lean: 4 });
  add({ id: "9A F-TWO Mother rocks k~125 + girl STILL empty-handed", shotKey: "9A", view: "F-TWO", t0: 25.75, dur: 2.45, n: 9, p: (u) => u / 2.45, run: (R, u) => {
    const gp = standing(R, G, [340, 280, 0], 1.0), ms = sitting(R, M, [rb], rb.hold[0] + 0.7 + u, { id: 9 });
    return { floor: ms.floor + pool(R, [340, 280, 0], 55), onFloor: ms.svg + drawLayered(girl, gp.s.pose, gp.at) + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, gp.s.pose, gp.at, 5) };
  } });
  add({ id: "9B F-MSIT Mother rockBundle STILL", shotKey: "9B", view: "F-MSIT", t0: 28.2, dur: 2.35, n: 9, p: (u) => u / 2.35, run: (R) => { const ms = sitting(R, M, [rb2], rb2.hold[0] + 1.0, { id: 9 }); return { floor: ms.floor, onFloor: ms.svg + rim(R, mother, ms.pose, ms.at, 6.4) }; } });
  add({ id: "8A F-MCL2 Mother rockBundle STILL (8C the same)", shotKey: "8A", view: "F-MCL2", t0: 21.2, dur: 1.25, n: 8, p: (u) => u / 1.25, run: (R) => { const ms = sitting(R, M, [rb2], rb2.hold[0] + 1.0, { id: 8 }); return { floor: ms.floor, onFloor: ms.svg + rim(R, mother, ms.pose, ms.at, 6.4) }; } });
}
// --- 8B F-DOOR: the girl on the stool at the door (95, 360, 31), back 3/4 to us; the shoe in the near hand reaches the nail, the hammer in the far hand (k ~118: moving ok)
{
  const A = GA(1), Y = 145, st0 = { ...A.rest(0), Y };
  add({ id: "8B F-DOOR girl on stool: shoe to the nail, hammer", shotKey: "8B", view: "F-DOOR", t0: 22.45, dur: 0.8, n: 8, run: (R, u) => {
    const ft = pxAt(R, [95, 360, 31]), k = ft.k, at = { x: ft.x, y: ft.y, k, yaw: Y, on: "stool" }, nl = R.door.anchors.nail, hole = R.door.anchors.hole ?? R.door.anchors.nail;
    surf("stool", ft.x, ft.y, 200);
    const near = Math.sin(Y * Math.PI / 180) >= 0 ? "R" : "L", far = near === "R" ? "L" : "R", e = clamp(u / 0.35), ee = e * e * (3 - 2 * e);
    const shoeSpec = prop("jd-horseshoe").hold(k / HH * 1, { grip: "mid" }), hamSpec = prop("jd-hammer").hold(k / HH * 1, {});
    const tn = () => [(hole.x - ft.x) / k, (ft.y - hole.y) / k], tH = () => [(nl.x - ft.x) / k + 0.1, (ft.y - nl.y) / k];
    // the shoe hand is ALREADY at the hole when the shot opens (SHOT-SPEC FALLBACK B: the two-hand lintel reach pops a back-view elbow in 0.15 s); the hammer hand lifts and strikes 0.45 hh above / on the nail head
    const s1 = reachTo(A, st0, near, tn, { t: 1, t0: -2, ramp: 0.5, step: false });
    const blow = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI / 0.4);
    const s2 = reachTo(A, s1, far, () => { const a = tH(); return [a[0], a[1] - 0.45 * (1 - blow) + 0.45]; }, { t: 1, t0: -2, ramp: 0.5, step: false });
    const hs = holdProp(girl, s2.pose, at, near, shoeSpec), hm = holdProp(girl, s2.pose, at, far, hamSpec);
    return { floor: R.poolAt([95, 360], { r: 45 }), onFloor: drawLayered(girl, s2.pose, at) + hs.svg + hm.svg + rim(R, girl, s2.pose, at, 5) };
  } });
}
// --- 8D F-HEARTHTWO: the girl at (390, 250, 0) facing the hearth (final right), both hands on the two logs, the toss sweep; Mother in the back at M-SIT rocks (k ~96: moving ok)
{
  const A = GA(-1), M = MA(1), rb = M.rockBundle(6, { up: false, lean: 4 }), logs = (k, f) => ({ id: "logs", grip: [0, 0], grip2: [f * 0.8 * k, 0], k: 1, turn: false,
    draw: (x, y) => `<path d="M${(x + f * 0.1 * k).toFixed(1)},${(y - 0.1 * k).toFixed(1)}L${(x + f * 0.9 * k).toFixed(1)},${(y - 0.1 * k).toFixed(1)}" stroke="#4a3426" stroke-width="${(0.3 * k).toFixed(1)}" stroke-linecap="round"/>` });
  add({ id: "8D F-HEARTHTWO girl holdBoth logs + toss; Mother rocks", shotKey: "8D", view: "F-HEARTHTWO", t0: 24.6, dur: 1.15, n: 8, run: (R, u) => {
    const g = standing(R, A, [390, 250, 0], 0, { on: "floorG" }), k = g.k, f = A.dir, sw = clamp((u - 0.03) / 0.2), tgt = () => [f * (0.55 + 0.5 * sw * sw * (3 - 2 * sw)), 2.6];
    const hb = holdBoth(A, A.rest(0), g.at, logs(k, f), { target: tgt, t: u, t0: 0, ramp: 0.01, log: u < 0.1 });
    const ms = sitting(R, M, [rb], rb.hold[0] + 0.5 + u, { id: 8 });
    return { floor: ms.floor + pool(R, [390, 250, 0], 60), onFloor: ms.svg + drawLayered(girl, hb.pose, g.at) + (u < 0.1 ? hb.svg : "") + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, hb.pose, g.at, 5) };
  } });
}
// --- 15 F-HEARTHTWO: Mother sits rocking the empty blanket (k ~96), the girl at G-ROOM-W (300, 270, 0) STILL (k ~199), her back 3/4 to us
{
  const M = MA(1), rb = M.rockBundle(6, { up: false, lean: 4 }), A = GA(-1);
  add({ id: "15 F-HEARTHTWO Mother rocks + girl STILL", shotKey: "15", view: "F-HEARTHTWO", t0: 43.3, dur: 3.25, n: 15, run: (R, u) => {
    const g = standing(R, A, [300, 270, 0], 0), ms = sitting(R, M, [rb], rb.hold[0] + 0.5 + u, { id: 15 });
    return { floor: ms.floor + pool(R, [300, 270, 0], 55), onFloor: ms.svg + drawLayered(girl, g.s.pose, g.at) + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, g.s.pose, g.at, 5) };
  } });
}
// --- 10 F-BEDDOOR: both lie in the bed at the W end (heads, bodies to (455, 368, 36))
add({ id: "10 F-BEDDOOR both in bed", shotKey: "10", view: "F-BEDDOOR", t0: 30.55, dur: 3.45, n: 10, run: (R, u) => ({
  inBed: sleeper(R, mother, [325, 362, 46], [455, 368, 38], { t: u, dir: 1, door: 1, eyes: "closed", quiltUp: 0.5 }) + sleeper(R, girlBed, [350, 338, 46], [455, 368, 38], { t: u, dir: 1, door: 1, eyes: "open", quiltUp: 0.5 }), light: "" }) });
// --- 12 JD-WINDOW (P2, staging check of the bed drawn view-locally): Mother's head on the pillow, eyes open, turned 20 toward the window
add({ id: "12 JD-WINDOW Mother in bed (staging check)", shotKey: "12", view: "JD-WINDOW", t0: 36.7, dur: 1.7, n: 12, run: (R, u) => ({ inBed: sleeper(R, mother, [325, 362, 46], [455, 372, 38], { t: u, dir: 1, door: -1, eyes: "open", quiltUp: 0.4, extra: { turn: 20 } }) }) });

export const PEOPLE_RUNS = runs;
export function peopleFor(e, R, u, t) { return e.run(R, u, t) ?? {}; }
void MS; void reachTo; void holdProp; void prop; void standing; void sitting; void clamp; void faceBoxes; void MA;
