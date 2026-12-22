// The Lusca: THE BOAT SCENE COMPOSER (S0a, 21 Dec 2026). ONE call returns the whole frame body of a shot on the water: sea, boat, creature, rope, people, light, grade.
// Views: SPLIT, LINE, BOAT-A, BOAT-B, BOAT-S, HIGH (the flat / shallows / under views are scene-flat.mjs). A slice never stacks layers or projects by hand.
// ============================== F2a: THE FINAL LIST (21 Dec 2026, the one fix batch; names unchanged, options added) ==============================
//   import { scene, persons, slim, lightPeople, leapFish, tintUnder } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
//   scene(x, t, o)                  the whole frame body (see USAGE). Options added: follow, hide, zoom, tintArm, wet, slim, coil / net / bucket through o.boat / o.net / o.bucket.
//     o.follow 0..1    the picture follows the water line's rise / fall by that share (SPLIT default 0.5, else 0).
//     o.hide false     a person with `edge` (leanOver) is cut at the near rail (he sits BEHIND the near side: nothing under the rail top shows); only his near arm is drawn again in front. Default on.
//     o.zoom { s, x, wl | y, to }  a closer camera inside the picture: scale s about (x, the water line there) which lands on `to` / (x, wl). Shot 2: { s: 1.8, x: 600, wl: 1050 }; shot 10: { s: 1.45, x: 540, y: 860, to: [540, 880] }; 16: 1.5.
//                                   The slice keeps its unzoomed px (hands, k); the hand widths and face px of the spec are the ZOOMED ones.
//     o.tintArm false  LINE: the hanging arm under the water line is tinted (35 % #2a5f86 + two highlights, tintUnder). Default on.
//     o.wet            pose.wet override; default x.wet from the first splash on (sets.wet >= .5, 48.9), 0 before: dry faces in every boat scene.   o.slim tolerance px (default: no slim; the fisher bodies are light).
//   lightPeople(id, at, { heads, lamp: b.rim(seat) | { x, y, strength }, moon: [x, y] })  the ONE light pass for a person (full colours, one shadow side, one 4 px rim on the lamp side, else the moon side). scene() uses it; scene-flat imports it.
//   leapFish(t, { from [x, y], to [x, y], apex 150, len 170, t0, dur 0.55, flip, rings true })  a silver fish leaps out and back in (flat), a ring at each end. Put the string in o.lusca(c).front or o.extra.front.
//   tintUnder(useSvg, { y (water line), x0, x1, a 0.35, col "#2a5f86", hi 2, h })            the tint + highlights on a shape's own alpha under the line (scene() calls it for the boy's arm in LINE).
//   ctx: floor(X, Y = 0) = the boards' y px; seat(name, person) and seatAt(...) also return `floor`: pass it to rowSeat / stiffSit / ripRope (flat soles). state.after (closed fists) is drawn AFTER the oar / the rope.
//   Net: the draped part (part "over") is drawn after b.front, the rest with the cargo; the spare rope coil lies on the boards (boat o.coil). `mood: false` is always the last word in the SEA.sea call (set x.mood() first).
//   State fields kept for the slice: c.info[who] = { person, pose, at, id, svg, st, grips, arm (the hanging arm as <use>) }.
//   Proof stills: frame 0 (SPLIT) 582 KB, 1.6 s 597 KB, worst after that 20A 496 KB. K.crowd is called with 12 arms in the proof (13 = 607 KB, over the 600 cap).
// ============================== USAGE ==============================
//   import { scene, persons, slim, lightPeople } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
//   draw: (t, x) => scene(x, t, { boy: (c) => ..., papa: (c) => ..., lusca: (c) => ..., rope, net, bucket, extra, shake, lean })        // the board adds the root, LU.defs, captions
//   x = the board kit (kitAt(t) in a proof). The board has already run LU.resetIds(), the stock resetIds() and x.mood(). Breath, lamp, wet, pose, oars, view: all from x; sea() is called with mood:false.
//
//   o.boy, o.papa   (c) -> a stock state { pose, yaw, x, at: { x, y, k, yaw } } (the MOVE already placed: leanOver, rowSeat, stiffSit, reachTo ... or live(person, f, { seed })(u)) or null = not in the picture. Extra keys:
//                   seat "stern" | "mid" | "bow" (the thwart he sits on: used by o.lean, the draw order and ctx.rim), outside { limb, below, w } (default for leanOver states: the hanging arm is drawn again over the hull front),
//                   after "svg" (a held prop). Drawn ONCE with drawLayered (pose.wet = x.wet) into a <g id>, used by the figure and its two washes (lantern warm .3 x level from the lantern, moon .2): 1 x weight.
//                   WEIGHT: slim() (RDP 0.3-0.9 px by k, same Catmull-Rom cubics) takes the stock tubes from 150-190 cubics an edge to ~20: Papa 293 -> 99 KB, boy 211 -> 84 KB at k 220 (both 183 at tol .55, 156 at .9); k 143: 71 + 70.
//   o.person        { boy, papa } stock persons; default persons() = preset("boy-fisher", { owner: "boy" }), preset("papa-fisher", { owner: "papa" }).     o.order ["papa", "boy"] far -> near (default: by seat X; BOAT-A: larger X first).
//   o.lean          0..1: sitters lean with the boat (b.lean: 0.6 x the seat's screen tilt, pivot = the seat point). Shots 5, 20.      o.slim  tolerance px.
//   o.lusca         (c) -> { back, mid, over, front, below } strings or K.* results (.svg): back = after the water, before the hull (hands under the surface: wrap in SEA.under yourself; HIGH: holeShadow), mid = after the
//                   boat's inside, before the people (arms behind the people), over = after the people + rope front (feel over Papa), front = after the hull front, below = SPLIT: under the line (the crowd; the boy's hand
//                   under the line is added by the composer). It is called AFTER the people and the rope, so c.faces and c.ropePts exist: the creature can walk on them.
//   o.rope          default { mode: "between" }: between(boy R, papa L) + both wrist loops, sag, avoid = both faces. { mode: "slack" | "taut" | "tug" | "cutEnd", to: [x, y], sag, u, k, w } = the loop on whoever is in frame +
//                   a line to `to` (default: off the left edge). over true (default in SPLIT, BOAT-S, LINE) = after the hull front.  false = none.
//   o.net { at [X, Y], up cm }  the net heap LIFTED above the rail (netHeap itself sits at Z 22, below the rail).   o.bucket { at, up, tip, slide, fish } the same.   o.boat  other boat() options (fishList, swing, light ...).
//   o.extra { back, mid, front, light } strings at the same places.   o.follow 0..1 (SPLIT 0.5, else 0: the picture follows the water line's rise / fall by that share).   o.zoom { s: 1.8, x: 577 (pivot px, unzoomed), wl: 1050 (where the water line there ends up; or to [x, y]) } a closer camera in the picture (shot 2; the slice keeps its unzoomed px).   o.hide false (a leaning person is NOT cut at the rail).   o.shake px (sin 41 t / sin 53 t + 1 on the picture, scaled 1 + a / 540).   o.bubbles false.   o.oars false.   o.sea  sea() options.   o.hull false.   o.bodyLight false.
//   Oars: while x.row != null (13.1-30.35) oars(cam, pose, x.row), shipped (idle, drawn before the people) to 47.8, then gone; two rings per stroke at the blades.
//
//   c (ctx) = { S, cam, b (boat), x, t, u (shot s), view, flat, base, bp([X, Y, Z]) boat point -> px { x, y, k }, pt([x, y, h]) plan point -> px { x, y, k, s }, k(p), gun(X) near gunwale top, wl(x) waterline, oar (oars result or null),
//     grips(yaw) -> (t) => [near, far] for rowSeat o.grips (screen-left grip first when he faces right of the camera), rail("L" | "R", X) the rail top, feet([x, y]) on the sand,
//     seat(name, person) -> { seat [x, y], at { x, y, k }, k, lean, floor (the boards' y px under it: pass it to rowSeat / stiffSit / ripRope: flat soles) }; floor(X, Y = 0) -> that y, seatAt(person, [X, Y, Z], { face: [x, y], yaw, k }) = any boat point as a seat; with `face` the seat is moved so the stock head lands on that px (the spec's px for seated shots
//     are 3D calcs: at pitch 22-30 the stock sits 100-190 px higher without it), rim(list, { k }) list [{ side "L" | "R", X, t0 (shot s), leave, k, seed, trace }] -> { mid, front, pts }: hands over the rails seen from inside, the arm coming
//     from OUTSIDE the hull (K.rim's root runs through the floor in BOAT-A / B); hands on rails farther than the people go to mid, nearer ones to front. Return it as the lusca result.     faces, ropePts, info (after the people). }
//   One complete call per view (every one runs in proof/scene-boat.mjs):
//     SPLIT   scene(x, t, { net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => leanOver(Ab, u, { k: c.bp([95, 0, 10]).k, yaw: 35, edge: [c.gun(95).x, c.gun(95).y], hand }), papa: (c) => ..., lusca: () => ({ below: K.crowd(...).svg }) })
//     LINE    scene(x, t, { boy: (c) => leanOver(Ab, u, { k: 264, yaw: 35, edge: [517, 869], hand }), papa: null, rope: { mode: "slack", to: [-200, 420] }, lusca: (c) => ({ back: SEA.under(K.lusca({ ... }).svg, c.S, t, { y0: 1440, y1: 1920 }) }) })
//     BOAT-S  scene(x, t, { net, bucket, boy: (c) => ..., papa: (c) => ... })           BOAT-S pitched (shot 5): add lean: 1, shake: 8.
//     BOAT-A  scene(x, t, { boy: (c) => stiffSit(Ab, u, { k: c.seat("stern", boy).k, yaw: 180, seat: c.seat("stern", boy).seat, hands: "lap" }), papa: (c) => rowSeat(Ap, u, { k: c.seat("mid", papa).k, yaw: 25, seat: c.seat("mid", papa).seat, row: [13.1 - x.t0, Infinity], grips: c.grips(25) }) })
//     BOAT-B  scene(x, t, { boy: (c) => stiffSit(...seat "stern"...), papa: null })        (shots 9B / 12B; the camera looks aft)
//     HIGH    scene(x, t, { boy: () => ({}), papa: () => ({}), lusca: (c) => ({ back: K.holeShadow(u, { cx: 540, cy: 1000, rx: 380, ry: 380, follow: [c.bp([-60, 0, 0]).x, c.bp([-60, 0, 0]).y] }) }) })     (people = two small shapes, the composer's own)
//   Weight (KB / frame, proof table): 244-624, worst = shot 1 with the crowd (235 KB of the Lusca's own). Deterministic: no clock, no random.
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
import * as SEA from "./legend-lusca-sea.mjs";
import { boat, oars as oarsOf, netHeap, bucket as bucketSvg } from "./legend-lusca-boat.mjs";
import { wristLoop, between, rope as ropeSvg } from "./legend-lusca-rope.mjs";
import * as K from "./folklore/cast/lusca.mjs";
import { limbsOf } from "./legend-joro-thread.mjs";
import { preset } from "./folklore/stock/presets.mjs";
import { actor } from "./folklore/stock/actions.mjs";
import { stiffSit } from "./folklore/stock/boat-moves.mjs";
import { drawLayered, lapBehind } from "./folklore/stock/layers.mjs";
import { faceBoxes } from "./folklore/light.mjs";
const { M, E, n, clamp, lerp, mix } = LU, HH = LP.HH;
const f1 = (v) => Math.round(v * 10) / 10;
// where the stock's head centre sits over the seat point (hh, + = up / right) for a stiffSit at that yaw: measured once per person and yaw (the spec's px for the seated shots are 3D calcs; the stock
// is flat, so a slice asks for the FACE px and the composer moves the seat there: ctx.seatAt(person, [X, Y, Z], { face: [x, y], yaw }))
const HEADOFF = new Map();
function headOff(person, yaw) {
  const key = person.owner + "|" + yaw; if (HEADOFF.has(key)) return HEADOFF.get(key);
  const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG", "__PROPLOG", "__SURFLOG"], keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; });
  let r;
  try { const A = actor(person, { dir: yaw >= 0 ? 1 : -1 }), st = stiffSit(A, 0, { k: 100, yaw, seat: [0, 0] }); drawLayered(person, st.pose, st.at); const f = faceBoxes()[0]; r = f ? [f.x / 100, f.y / 100] : [0, -2.5]; }
  finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); }
  HEADOFF.set(key, r); return r;
}
let PERSONS = null;
export const persons = () => (PERSONS ??= { boy: preset("boy-fisher", { owner: "boy" }), papa: preset("papa-fisher", { owner: "papa" }) });

// lightPeople (F2a, DN A2): the ONE light pass for a person in every scene (boat and flat composers). The figure keeps its full cast colours (no veil on face or hair); on top of it ONE soft shadow
// side (a dark gradient over the far third of the body, masked by the figure's own alpha) and ONE 4 px rim on the silhouette edge that faces the light (the figure's alpha minus the same alpha moved 4 px away
// from the light). The figure is defined ONCE by the caller in <defs><g id="..">; this returns the <use> + shadow + rim, in place.
//   lightPeople(id, at { x, y, k }, { heads: 5 (figure height in heads: boy 5.0, Papa 6.8), lamp: { x, y, strength 0..1 } | null (b.rim(seat) works as it is: it has x, y, strength, color), moon: [x, y] | null,
//                                     w: 4 (rim px), shade: 0.34 (shadow opacity), rimCol, rimA } )  -> svg string (lantern when lamp.strength > 0.05, else the moon: never both)
export function lightPeople(id, at, o = {}) {
  const k = at.k, lamp = o.lamp && o.lamp.strength > 0.05 ? o.lamp : null, moon = o.moon ? (Array.isArray(o.moon) ? { x: o.moon[0], y: o.moon[1] } : o.moon) : null, use = `<use href="#${id}"/>`;
  const src = lamp ?? moon; if (!src) return use;
  const hh = (o.heads ?? 5) * k, cx = at.x, cy = at.y - hh / 2, w = o.w ?? 4, shade = o.shade ?? 0.34;
  let dx = src.x - cx, dy = src.y - cy; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  const col = o.rimCol ?? (lamp ? lamp.color ?? "#e8a050" : E.moonRim), ra = o.rimA ?? (lamp ? 0.55 + 0.45 * lamp.strength : 0.7);
  const X0 = Math.max(-40, at.x - 6.5 * k), X1 = Math.min(1120, at.x + 6.5 * k), Y0 = Math.max(-40, at.y - hh - 1.5 * k), Y1 = Math.min(1960, at.y + 3 * k), WW = X1 - X0, H2 = Y1 - Y0;
  const R = Math.abs(dx) * 3 * k + Math.abs(dy) * hh / 2, fid = LU.uid("lf"), mid = LU.uid("lm"), cid = LU.uid("lc"), gid = LU.uid("lg"), rid = LU.uid("lr"), sh = "#120c24";
  const reg = `x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(H2)}"`;
  return use + `<defs><filter id="${fid}" color-interpolation-filters="sRGB" ${reg} filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`
    + `<mask id="${mid}" maskUnits="userSpaceOnUse" ${reg}><g filter="url(#${fid})"><use href="#${id}"/></g></mask>`
    + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(cx + dx * R)}" y1="${n(cy + dy * R)}" x2="${n(cx - dx * R)}" y2="${n(cy - dy * R)}"><stop offset="0" stop-color="${sh}" stop-opacity="0"/><stop offset="0.55" stop-color="${sh}" stop-opacity="0"/><stop offset="1" stop-color="${sh}" stop-opacity="${shade}"/></linearGradient>`
    + `<filter id="${rid}" color-interpolation-filters="sRGB" ${reg} filterUnits="userSpaceOnUse"><feOffset in="SourceAlpha" dx="${f1(-dx * w)}" dy="${f1(-dy * w)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feFlood flood-color="${col}" flood-opacity="${f1(ra)}"/><feComposite in2="r" operator="in"/></filter></defs>`
    + `<g mask="url(#${mid})"><rect ${reg} fill="url(#${gid})"/></g><g filter="url(#${rid})"><use href="#${id}"/></g>`;
}

// leapFish (F2a, DC 15): one silver fish leaping out of the water and back in, flat in the picture. leapFish(t, { from [x, y], to [x, y] (both on the surface), apex px above the higher end (150), len px (nose to tail, 170),
// t0, dur (0.55 s), flip (+1 faces the way it travels), rings true (a ring at each end) }) -> svg ("" before t0 and after t0 + dur): the body bends along the arc, tail flicks. Put it in extra.front or lusca.over.
export function leapFish(t, o = {}) {
  const t0 = o.t0 ?? 0, dur = o.dur ?? 0.55, u = (t - t0) / dur, rings = o.rings !== false && t >= t0 - 0.02 && t < t0 + dur + 1.6 ? SEA.rings([{ x: o.from[0], y: o.from[1], k: (o.len ?? 170) * 0.22, t0, n: 2, life: 1.4 }, { x: o.to[0], y: o.to[1], k: (o.len ?? 170) * 0.22, t0: t0 + dur, n: 2, life: 1.4 }], t) : "";
  if (u < 0 || u > 1) return rings;
  const [fx, fy] = o.from, [tx, ty] = o.to, ap = o.apex ?? 150, len = o.len ?? 170, pos = (v) => [lerp(fx, tx, v), lerp(fy, ty, v) - 4 * ap * v * (1 - v)], p = pos(u), q = pos(Math.min(1, u + 0.02)), q0 = pos(Math.max(0, u - 0.02));
  const ang = Math.atan2(q[1] - q0[1], q[0] - q0[0]) * 180 / Math.PI, sc = len / 28, fl = (o.flip ?? (tx >= fx ? 1 : -1)), wag = Math.sin(u * 40) * 2.2;
  const SH = [[12, 0], [8, 2.6], [2, 3.6], [-5, 2.6], [-10, 1.2], [-16, 3.4 + wag * 0.4], [-13, wag], [-16, -3.4 + wag * 0.4], [-10, -1.2], [-5, -2.6], [2, -3.6], [8, -2.6]].map(([a2, b2]) => [a2 * sc, b2 * sc]);
  const d = LU.pd ? LU.pd(SH) : "M" + SH.map((v) => f1(v[0]) + "," + f1(v[1])).join("L") + "Z", belly = "M" + [[11, 0], [6, -2.2], [-2, -3], [-9, -1], [-9, 0], [-1, 1.2], [6, 1.6]].map(([a2, b2]) => f1(a2 * sc) + "," + f1(b2 * sc)).join("L") + "Z";
  return rings + `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(ang + (fl < 0 ? 180 : 0))}) scale(${fl < 0 ? "1 -1" : "1 1"})"><path d="${d.includes("Z") ? d : d + "Z"}" fill="${E.silver}" stroke="${LU.INK}" stroke-width="${f1(Math.max(2, sc * 0.55))}" stroke-linejoin="round"/><path d="${belly}" fill="${E.silverD}" opacity=".85"/><circle cx="${f1(8.5 * sc)}" cy="${f1(sc)}" r="${f1(Math.max(2, sc * 0.7))}" fill="${LU.INK}"/></g>`;
}

// tintUnder (F2a, DC 15): the part of a figure under the water line, seen through water: a 35 % #2a5f86 tint on the figure's own alpha + two pale highlights across it. tintUnder(id, { y (the water line), x0, x1 (the span of the limb), col, a 0.35, hi 2 }) -> svg
export function tintUnder(use, o = {}) {
  const y = o.y, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, fid = LU.uid("tf"), mid = LU.uid("tm"), cid = LU.uid("tc"), reg = `x="${n(x0 - 40)}" y="${n(y)}" width="${n(x1 - x0 + 80)}" height="${n(o.h ?? 700)}"`, a = o.a ?? 0.35;
  let hl = ""; for (let i = 0; i < (o.hi ?? 2); i++) { const yy = y + (o.hy ?? 16) * (i + 1) + i * (o.hgap ?? 10), w = (x1 - x0) * (i ? 0.7 : 1), xa = x0 + (x1 - x0) * (i ? 0.15 : 0); hl += `<path d="M${f1(xa)},${f1(yy)} q${f1(w * 0.25)},-5 ${f1(w * 0.5)},0 t${f1(w * 0.5)},0" fill="none" stroke="#d8f3ee" stroke-width="${o.hw ?? 3}" stroke-linecap="round" opacity=".55"/>`; }
  return `<defs><filter id="${fid}" color-interpolation-filters="sRGB" ${reg} filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter><mask id="${mid}" maskUnits="userSpaceOnUse" ${reg}><g filter="url(#${fid})">${use}</g></mask><clipPath id="${cid}"><rect ${reg}/></clipPath></defs>`
    + `<g clip-path="url(#${cid})"><g mask="url(#${mid})"><rect ${reg} fill="${o.col ?? "#2a5f86"}" opacity="${a}"/></g><g mask="url(#${mid})">${hl}</g></g>`;
}

// WEIGHT: the stock tubes (legs, arms, sleeves) come out as 150-190 short cubics per edge (one node every 3-6 px, 5-7 KB a path). slim() keeps the nodes a 0.3 px Ramer-Douglas-Peucker pass needs and
// re-emits them as the same Catmull-Rom cubics (stock draw.mjs smoothD): same picture to the eye, the two people drop from 300 KB to ~110 KB at k 143-220. Paths under 24 cubics are left alone.
const rdp = (P, tol) => {
  const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const st = [[0, P.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = -1, dm = 0; const [ax, ay] = P[a], dx = P[b][0] - ax, dy = P[b][1] - ay, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - ax) * dy - (P[i][1] - ay) * dx) / L; if (d > dm) { dm = d; m = i; } }
    if (dm > tol) { keep[m] = 1; st.push([a, m], [m, b]); } }
  return P.filter((_, i) => keep[i]);
};
const r1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
export function slim(svg, tol = 0.3, ten = 0.25) {
  return svg.replace(/ d="(M[^"]*)"/g, (m, d) => {
    const segs = d.match(/C/g)?.length ?? 0; if (segs < 24 || /[LQAHV]/.test(d.replace(/ Z$/, ""))) return m;
    const closed = /Z\s*$/.test(d), nums = d.match(/-?\d*\.?\d+/g).map(Number); if (nums.length !== 2 + 6 * segs) return m;
    let P = [[nums[0], nums[1]]]; for (let i = 0; i < segs; i++) P.push([nums[2 + 6 * i + 4], nums[2 + 6 * i + 5]]);
    if (closed && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 0.2) P.pop();
    let Q;
    if (closed) { let f = 1, df = 0; P.forEach((q, i) => { const dd = Math.hypot(q[0] - P[0][0], q[1] - P[0][1]); if (dd > df) { df = dd; f = i; } }); Q = rdp(P.slice(0, f + 1), tol).concat(rdp(P.slice(f).concat([P[0]]), tol).slice(1, -1)); }
    else Q = rdp(P, tol);
    if (Q.length < 3) return m;
    const N = Q.length, g = (i) => Q[closed ? (i + N) % N : Math.max(0, Math.min(N - 1, i))], q = ten / 3; let o = `M${r1(Q[0][0])},${r1(Q[0][1])}`;
    for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); o += ` C${r1(p1[0] + (p2[0] - p0[0]) * q)},${r1(p1[1] + (p2[1] - p0[1]) * q)} ${r1(p2[0] - (p3[0] - p1[0]) * q)},${r1(p2[1] - (p3[1] - p1[1]) * q)} ${r1(p2[0])},${r1(p2[1])}`; }
    return ` d="${o}${closed ? " Z" : ""}"`;
  });
}

const SLIM_ON = false;   // F1a: the new fisher bodies are light tubes (10 nodes an edge): slim() would only eat detail; o.slim = tolerance px still works
const SPLASH = (x) => (x.TIM.sets.wet.find((k) => k[1] >= 0.5) ?? [0])[0];   // the first splash (the jump, 48.9): before it every face is dry (DN B5)
const ROPE_HERE = "<!--rope-->";
export function scene(x, t, o = {}) {
  const view = x.view, base = view.base, cam0 = null, flat = base === "SPLIT";
  const S = SEA.sea(base, t, { ...view.o, mood: false, lamp: o.lamp ?? clamp(x.lantern) * 0.9, ...(o.bubbles === false ? { bubbles: false } : {}), ...(o.sea ?? {}), mood: false }), cam = S.cam, pose = x.pose, P = persons();
  const lit = x.lantern > 0.01, pl = o.person ?? P;
  const nt = o.net && typeof o.net === "object" ? o.net : null;   // o.net { at: [X, Y], up: cm }: the heap lifted up (netHeap itself sits at Z 22, below the rail: the key shows it heaped above it)
  const bk = o.bucket && typeof o.bucket === "object" ? o.bucket : null, lift = (Q, up) => ({ ...Q, bp: (p) => Q.bp([p[0], p[1], p[2] + up]), P: (p) => Q.P([p[0], p[1], p[2] + up]) });   // o.bucket { at, up, tip, slide, fish }
  const b = boat(cam, pose, t, { light: 0.6 * clamp(x.lantern), lantern: lit, ...(nt ? { net: false } : {}), ...(bk ? { bucket: false } : {}), ...(base === "BOAT-B" ? { lantern: false, pole: false, net: false, bucket: false } : {}), ...(o.boat ?? {}) });   // BOAT-B looks aft: pole, lamp, net and bucket stand behind the camera (they projected as a brown wall)
  const bucketOut = bk ? bucketSvg(lift(b.Q, bk.up ?? 0), bk) : "";
  const netSvg = bucketOut + (nt ? netHeap(lift(b.Q, nt.up ?? 0), { at: nt.at ?? [21, 0], part: "in" }) : ""), netOver = nt ? netHeap(lift(b.Q, nt.up ?? 0), { at: nt.at ?? [21, 0], part: "over" }) : "";   // the draped part lies over the rail: after b.front
  const OARS = x.TIM.sets.oars, rowing = x.row != null, shipped = !rowing && t >= OARS.rowing[1] && t < OARS.gone_from;   // oars: x.row (phase 0..1) 13.1-30.35, shipped (idle) to 47.8, then gone
  const oar = (o.oars ?? (base !== "BOAT-B")) === false || !(rowing || shipped) ? null : oarsOf(cam, pose, rowing ? x.row : 0, shipped ? { idle: true } : {});
  const bp = (p) => { const q = b.Q.P(p); return { x: q.x, y: q.y, k: q.k }; };
  const pt = (p) => { const q = cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
  const seatX = { stern: LP.BOAT.thwarts[0], mid: LP.BOAT.thwarts[1], bow: LP.BOAT.thwarts[2] };
  const leanOf = (name, f = 0.6) => b.lean(name, f);   // boat.mjs: the seat's screen tilt x f
  let want = { boy: null, papa: null };
  const ctx = {
    S, cam, b, x, t, u: x.u, view, flat, bp, pt, oar,
    grips: (yaw) => { if (!oar) return () => [[540, 1000], [540, 1000]]; const g = [oar.grips.R, oar.grips.L].map((q) => [q.x, q.y]).sort((a, c) => a[0] - c[0]); const r = Math.sin(yaw * Math.PI / 180) >= 0 ? g : g.slice().reverse(); return () => r; },   // rowSeat o.grips: [near, far] hand = screen-left grip first when he faces right of the camera (R), else right first
 k: (p) => pt(p).k, gun: (X) => b.at("gunNear", X), wl: S.wl, base,
    seatAt(person, [X, Y = 0, Z = LP.BOAT.seat], so = {}) {
      const a = bp([X, Y, Z]); let sx = a.x, sy = a.y;
      if (so.face) { const h = headOff(person, so.yaw ?? 35), k = so.k ?? a.k; sx = so.face[0] - h[0] * k; sy = so.face[1] - h[1] * k; }   // face [x, y] px: put the head there
      return { seat: [sx, sy], at: { x: sx, y: sy + person.fig.P.knee * a.k, k: so.k ?? a.k }, k: so.k ?? a.k, floor: bp([X, Y, -4]).y + (sy - a.y) };
    },   // any boat point as a seat: the thwart top under the pelvis
    seat(name, person) { const a = b.at("seat" + name[0].toUpperCase() + name.slice(1)); return { seat: [a.x, a.y], at: { x: a.x, y: a.y + person.fig.P.knee * a.k, k: a.k }, k: a.k, lean: leanOf(name), floor: bp([seatX[name], 0, -4]).y }; },
    rail(side, X) { const a = b.at("gunNear", X), c = b.at("gunFar", X); return (side === "L") === (a.x <= c.x) ? a : c; },   // the top of the left / right rail on the screen at boat X (BOAT-A, BOAT-B)
    // hands over the rails seen from inside (K.edgeGrip with the arm coming from OUTSIDE the hull; K.rim's root is straight below, i.e. through the boat's floor in BOAT-A / B):
    // list [{ side "L" | "R", X, t0 (shot s), leave, k, seed }]; a hand on a rail farther than the people is drawn BEFORE them (mid), a nearer one after (front). -> { mid, front, pts }
    rim(list, ro = {}) {
      let mid = "", front = "", pts = []; const px = Math.max(...["boy", "papa"].map((w) => seatX[want[w]?.seat] ?? -1e9));
      list.forEach((h, i) => { const q = ctx.rail(h.side, h.X), sg = h.side === "L" ? 1 : -1, n = [sg, -0.35], k = h.k ?? ro.k ?? q.k * 1.15, g = K.edgeGrip(x.u, { point: [q.x, q.y], normal: n, view: "in", t0: h.t0, leave: h.leave, k, seed: h.seed ?? 3 + i, trace: h.trace ?? ro.trace, owner: `lusca.r${i}` });
        const farther = base === "BOAT-A" ? h.X > px : h.X < px; if (farther) mid += g.back + g.front; else { mid += g.back; front += g.front; } pts.push({ ...g.pts, k, X: h.X, side: h.side }); });
      return { mid, front, pts };
    },
    floor: (X, Y = 0) => bp([X, Y, -4]).y,   // the boards' y px under boat point (X, Y): rowSeat / stiffSit / ripRope `floor` (flat soles)
    feet(p) { const q = pt([p[0], p[1], LP.sandH(p[0], p[1])]); return { x: q.x, y: q.y, k: q.k }; },
  };
  const X = o.extra ?? {};

  // ---- people: each drawn ONCE into a defs group, used by the figure and by the two washes
  want = { boy: o.boy ? o.boy(ctx) : null, papa: o.papa ? o.papa(ctx) : null };
  // far -> near: by the seat's X (BOAT-A looks from the stern: the larger X is farther; BOAT-B looks aft: the smaller X is farther); ties and side views: Papa first
  const sx = (w) => seatX[want[w]?.seat] ?? 0, order = o.order ?? (base === "BOAT-A" ? ["papa", "boy"].sort((a, c) => sx(c) - sx(a) || (a === "papa" ? -1 : 1)) : base === "BOAT-B" ? ["papa", "boy"].sort((a, c) => sx(a) - sx(c) || (a === "papa" ? -1 : 1)) : ["papa", "boy"]), lamp = b.at("lantern");
  const moon = S.at?.moon ?? { x: 160, y: 120 }, rim = o.bodyLight !== false;
  const ropeW = want.boy ? { who: "boy", side: "R" } : { who: "papa", side: "L" }; let ropeUnder = false;   // the wrist nearest to us that the rope hangs on: held in the lap of a sitter seen from behind it lies BEFORE his figure in the stack (it runs out round his side)
  let figs = "", info = {}, outsideSvg = "", afters = "";
  if (base === "HIGH") { figs = tiny(want, cam, pose, b, ctx); }
  else for (const who of order) {
    const st = want[who]; if (!st) continue;
    const person = pl[who], pose2 = { ...st.pose, wet: o.wet ?? (t >= SPLASH(x) ? x.wet : 0) }, at = st.at, id = LU.uid("pp");
    let svg = drawLayered(person, pose2, at); if (o.slim !== false && (o.slim != null || SLIM_ON)) svg = slim(svg, o.slim ?? clamp(0.0038 * at.k, 0.5, 0.9));
    const lean = o.lean && st.seat ? leanOf(st.seat, 0.6 * o.lean) : 0, pv = st.seat ? b.at("seat" + st.seat[0].toUpperCase() + st.seat.slice(1)) : { x: at.x, y: at.y };
    const rot = (v) => (Math.abs(lean) > 0.01 ? `<g transform="rotate(${f1(lean)} ${f1(pv.x)} ${f1(pv.y)})">${v}</g>` : v);
    svg = rot(svg); if (st.after) afters += rot(st.after);   // state.after (the closed fists) is drawn AFTER the oar / rope in front of it (F1b)
    const heads = who === "papa" ? 6.8 : 5.0, k = at.k, aw = { x: at.x, y: at.y, k };
    let lm = null; if (rim && st.seat && x.lantern > 0.05) { try { lm = b.rim("seat" + st.seat[0].toUpperCase() + st.seat.slice(1)); } catch { lm = null; } }
    if (rim && !lm && x.lantern > 0.05) lm = { x: lamp.x, y: lamp.y, strength: clamp(x.lantern) * clamp(1 - Math.hypot(lamp.x - at.x, lamp.y - at.y) / (13 * k)) };
    const g = `<defs><g id="${id}">${svg}</g></defs>` + (rim ? lightPeople(id, aw, { heads, lamp: lm, moon: [moon.x, moon.y] }) : `<use href="#${id}"/>`);
    let ou = st.outside ?? (st.edge && st.hand && st.near ? { limb: st.near, below: st.edge[1] - 4 } : null);   // the arm hanging outside the gunwale is drawn again over the hull
    let body = g, railY = null;   // a person leaning on the rail (st.edge) sits BEHIND the near side: everything under the rail top is cut; only the near arm is drawn again in front (below)
    if (st.edge && o.hide !== false) { const pts = []; for (let X = -230; X <= 230; X += 20) { const q = b.at("gunNear", X); pts.push([q.x, q.y + 2]); }
      const cid = LU.uid("rh"); pts.sort((a, c) => a[0] - c[0]); railY = (xx) => { for (let i = 1; i < pts.length; i++) if (xx <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (xx - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1)); return pts.at(-1)[1]; }; body = `<clipPath id="${cid}"><polygon points="${[[-3000, -3000], [pts[0][0] - 3000, pts[0][1]], ...pts, [pts.at(-1)[0] + 3000, pts.at(-1)[1]], [4000, -3000]].map((q) => f1(q[0]) + "," + f1(q[1])).join(" ")}"/></clipPath><g clip-path="url(#${cid})">${g}</g>`; }
    if (who === "papa" && rowing && oar && st.grips) body += oar.handle.back;   // the far oar's grip end lies before his trunk, under his closed fist (st.after)
    if (o.rope !== false && ropeW.who === who && lapBehind(person, pose2, at)[ropeW.side]) { ropeUnder = true; figs += ROPE_HERE; }
    figs += `<g data-p="${who}">${body}</g>`; info[who] = { person, pose: pose2, at, id, svg, st, grips: st.grips };
    if (ou && railY && st.hand && st.hand[1] < railY(st.hand[0]) && st.outside == null) ou = null;   // the hand is back over the rail (the snatch): nothing hangs outside
    if (ou) {
      if (railY && st.edge) ou = { ...ou, below: Math.min(ou.below, railY(st.edge[0]) - 3) };   // the arm is in front from the rail top down (the body above it is behind the rail)
      const lm2 = limbsOf(person, pose2, at)["arm" + ou.limb], hw = (ou.w ?? 0.13) * at.k, pts = [lm2.shoulder, lm2.elbow, lm2.wrist, st.hand].filter(Boolean), Pl = [], Pr = [];
      if (st.hand && lm2.wrist) { const dx = st.hand[0] - lm2.wrist[0], dy = st.hand[1] - lm2.wrist[1], l = Math.hypot(dx, dy) || 1; pts.push([st.hand[0] + dx / l * 0.95 * at.k, st.hand[1] + dy / l * 0.95 * at.k]); }   // the fingers run on past the grip point
      pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; const hq = i >= pts.length - 2 ? 2.7 : 1; Pl.push([q[0] - dy / l * hw * hq, q[1] + dx / l * hw * hq]); Pr.push([q[0] + dy / l * hw * hq, q[1] - dx / l * hw * hq]); });
      const c1 = LU.uid("oc"), c2 = LU.uid("od"), poly = Pl.concat(Pr.reverse()).map((q) => f1(q[0]) + "," + f1(q[1])).join(" ");
      const arm = `<clipPath id="${c1}"><rect x="-100" y="${f1(ou.below)}" width="1300" height="2000"/></clipPath><clipPath id="${c2}"><polygon points="${poly}"/></clipPath><g clip-path="url(#${c1})"><g clip-path="url(#${c2})"><use href="#${id}"/></g></g>`;
      const aid = LU.uid("ar"), use = `<use href="#${aid}"/>`; outsideSvg += `<defs><g id="${aid}">${arm}</g></defs>` + use; info[who].arm = use;
    }
  }
  for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry));

  // ---- the rope: between his R wrist and Papa's L, or one loop and a line to `to`
  let ropeBack = "", ropeFront = "", ropePts = null;
  if (o.rope !== false && base !== "HIGH") {
    const r = o.rope ?? {}, mode = r.mode ?? "between", faces = faceBoxes().map((f) => ({ x: f.x, y: f.y, r: 1.1 * Math.max(f.rx, f.ry) })), K = info.boy?.at.k ?? info.papa?.at.k ?? 120;
    if (info.boy && info.papa && mode === "between") { const q = between(info.boy, "R", info.papa, "L", t, { sag: r.sag, avoid: faces, k: K, ...(r.o ?? {}) }); ropeBack = q.back; ropeFront = q.front; ropePts = q.pts; }
    else if (info.boy || info.papa) {
      const who = info.boy ? "boy" : "papa", side = info.boy ? "R" : "L", I = info[who], w = wristLoop(I.person, I.pose, I.at, side, {}), a = w.start, to = r.to ?? [a[0] - 600, a[1] + 150];
      const m = mode === "between" ? "slack" : mode;
      ropePts = [a, to]; ropeBack = w.back; ropeFront = w.front + ropeSvg([a, to], m, t, { k: I.at.k, sag: r.sag, u: r.u, sway: r.sway, w: r.w, seed: r.seed });
    }
  }
  if (ropeUnder) { figs = figs.split(ROPE_HERE).join(ropeBack + ropeFront); ropeBack = ropeFront = ""; }
  const L0 = o.lusca ? o.lusca({ ...ctx, faces: faceBoxes(), ropePts, info }) ?? {} : {}, L = {};
  for (const k of ["back", "mid", "over", "front", "below"]) { const v = L0[k]; L[k] = typeof v === "string" ? v : v?.svg ?? (v?.back != null ? v.back + (v.front ?? "") : ""); }   // a K.* result is accepted as it is   // after the people and the rope: the creature can walk on their faces and the line
  // ---- stack
  const skin = b.back + b.inside + netSvg + (oar?.back ?? "") + (shipped ? oar?.front ?? "" : "") + (X.mid ?? "") + (L.mid ?? "");
  const side = flat || base === "BOAT-S" || base === "LINE", ropeOver = o.rope?.over ?? side;   // in a side view the line lies on / over the gunwale: it is drawn after the hull front
  // the lantern hangs at the bow, BEHIND the people: where a head comes before it, its glow goes behind them too (over the hair it washed the black curls brown)
  const heads = Object.values(info).filter((q) => q?.person && q.pose).map((q) => { const l = limbsOf(q.person, q.pose, q.at), a = l.armL.shoulder, c = l.armR.shoulder; return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 0.85 * q.at.k, 0.6 * q.at.k]; });
  const nearHead = Math.min(9, ...heads.map((h) => Math.hypot(lamp.x - h[0], lamp.y - h[1]) / h[2])), glowF = clamp((nearHead - 1.6) / 1), glowIn = glowF < 1 ? `<g style="mix-blend-mode:screen" opacity="${(1 - glowF).toFixed(2)}">${b.glow}</g>` : "";
  const above = skin + glowIn + b.sit((ropeOver ? "" : ropeBack) + figs + (ropeOver ? "" : ropeFront) + (L.over ?? "")) + (shipped ? "" : oar?.front ?? "") + (ropeOver ? "" : afters) + b.front + netOver + outsideSvg + (ropeOver ? ropeBack + ropeFront + afters : "") + (L.front ?? "") + (X.front ?? "");
  const lightL = `<g style="mix-blend-mode:screen">${S.light}${X.light ?? ""}${glowF < 1 ? `<g opacity="${glowF.toFixed(2)}">${b.glow}</g>` : b.glow}</g>`;
  let mid;
  if (flat) {
    let below = L.below ?? ""; const boy = info.boy; if (boy?.arm) below += SEA.under(boy.arm, S, t, { y0: 940, y1: 1300, x0: 0, x1: 1080 });   // under the line only his hanging arm
    mid = S.mid + SEA.split(above, below, t, { sea: S }) + S.front;
  } else if (base === "BOAT-S" || base === "LINE") {
    let arm = ""; const B0 = info.boy;   // LINE: his hanging hand under the water line, seen through water (tintUnder: 35 % #2a5f86 + two highlights)
    if (B0?.arm && o.tintArm !== false) { const hx = want.boy.hand?.[0] ?? B0.at.x, wy = S.wl(hx), cw = LU.uid("wc"), kk = B0.at.k; arm = `<clipPath id="${cw}"><rect x="-100" y="${f1(wy)}" width="1300" height="2000"/></clipPath><g clip-path="url(#${cw})">${B0.arm}</g>` + tintUnder(B0.arm, { y: wy, x0: hx - 0.55 * kk, x1: hx + 0.55 * kk, h: 500 }); }
    mid = (L.back ?? "") + (X.back ?? "") + (o.hull === false ? above : SEA.cut(S, above, { x0: 0, x1: 1080, kind: "hull", h: 50, t })) + arm + S.mid + S.front;
  } else mid = (L.back ?? "") + (X.back ?? "") + above + S.mid + S.front;
  if (o.stats) Object.assign(o.stats, { sea: S.back.length + S.water.length + S.mid.length + S.front.length + S.light.length, boat: b.back.length + b.inside.length + b.front.length + b.glow.length, boy: info.boy ? info.boy.svg.length : 0, papa: info.papa ? info.papa.svg.length : 0, rope: ropeBack.length + ropeFront.length, lusca: Object.values(L).reduce((a, v) => a + String(v).length, 0), figs: figs.length, extra: Object.values(X).reduce((a, v) => a + String(v).length, 0) });
  let blade = "";
  if (rowing && oar) { const tc = t - x.row * 1.333; blade = SEA.rings(["R", "L"].map((sd) => ({ x: oar.tips[sd].x, y: oar.tips[sd].y, k: Math.max(14, 0.7 * oar.tips[sd].k), t0: tc, n: 2, life: 1.5 })), t); }   // two rings a stroke at the blades
  let pic = S.back + S.water + blade + mid + lightL;
  const fol = o.follow ?? (flat ? 0.5 : 0), dFol = fol && S.wl?.y0 != null && LP.VIEWS[base]?.wl != null ? -fol * (S.wl.y0 - LP.VIEWS[base].wl) : 0;   // the camera follows the swell: the picture moves by `follow` x the water line's rise / fall (SPLIT: half way)
  if (Math.abs(dFol) > 0.05) pic = `<g transform="translate(0 ${f1(dFol)})">${pic}</g>`;
  if (o.zoom) { const z = o.zoom, ax = z.x ?? 540, ay = z.y ?? S.wl(ax), to = z.to ?? [ax, z.wl ?? ay]; pic = `<g transform="translate(${f1(to[0])} ${f1(to[1])}) scale(${z.s}) translate(${f1(-ax)} ${f1(-ay)})">${pic}</g>`; }   // a closer camera: scale z.s about (x, the water line) which lands on `to`
  if (o.shake) { const a = o.shake, s = 1 + a / 540; pic = `<g transform="translate(540 960) scale(${s.toFixed(4)}) translate(${f1(a * Math.sin(41 * t) - 540)} ${f1(a * Math.sin(53 * t + 1) - 960)})">${pic}</g>`; }
  pic = x.wrap(pic);
  return pic + LU.grade() + LU.vignette() + (o.grain === false ? "" : LU.grain(Math.round(t * 30)));
}

// HIGH: the people are two small shapes (k < 25): a shoulder bar and a head, in the shirt colours, on the boat's thwarts
function tiny(want, cam, pose, b, ctx) {
  let s = "";
  for (const [who, name] of [["papa", "mid"], ["boy", "stern"]]) {
    if (!want[who]) continue; const a = b.at("seat" + name[0].toUpperCase() + name.slice(1)), k = Math.max(a.k, 14), c = who === "papa" ? M.papaShirt : M.boyShirt, hair = M.curl ?? "#1a1420", sh = who === "papa" ? 1.5 : 1.15;
    s += `<ellipse cx="${f1(a.x)}" cy="${f1(a.y)}" rx="${f1(0.72 * k * sh / 1.4)}" ry="${f1(0.4 * k * sh / 1.4)}" fill="${c}" stroke="${LU.INK}" stroke-width="1" transform="rotate(${who === "papa" ? 8 : -12} ${f1(a.x)} ${f1(a.y)})"/>`
      + `<ellipse cx="${f1(a.x + 0.02 * k)}" cy="${f1(a.y - 0.06 * k)}" rx="${f1(0.36 * k * sh / 1.4)}" ry="${f1(0.31 * k * sh / 1.4)}" fill="${hair}" stroke="${LU.INK}" stroke-width="0.8" transform="rotate(${who === "papa" ? -6 : 10} ${f1(a.x)} ${f1(a.y)})"/>`;
  }
  return s;
}
