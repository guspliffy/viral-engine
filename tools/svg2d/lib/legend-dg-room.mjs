// The Doppelgaenger: THE ROOM (S1, 21 Dec 2026). The Schwarzwald farmhouse, about 1900: honey wood with carved hearts, a tall green tile stove, a loved family's things.
// Drawn through the world camera (legend-dg-world.mjs) in every indoor view; every colour from LD.M / LD.E (a mix of keys is the only colour maths). Deterministic: hash + t only.
// ============================== USAGE ==============================
//   import * as RM from "./legend-dg-room.mjs"; import * as LD from "./legend-dg-look.mjs"; import * as DW from "./legend-dg-world.mjs"; import { resetIds as stockIds } from "./folklore/stock/draw.mjs";
//   per frame:  LD.resetIds() + stockIds() ONCE; LD.mood(lit) FIRST (the room never sets the mood); S = RM.room(view, t, o)
//   ONE <svg> with LD.defs(), in this order (camera INSIDE, view.C[0] > 0):
//     outside (S2) -> S.floor -> S.back -> window / door leaf / casings (S2) -> S.mid.tableBack -> people behind the table -> S.mid.tableFront -> people -> S.front -> S.light (screen) -> LD.grade() -> LD.vignette() -> LD.grain(seed)
//   camera OUTSIDE (view.C[0] < 0, S.inside false): the room is seen through the holes of the window wall, so S2 draws its wall and its window / door AFTER S.back + S.mid (the wall hides the room except the holes).
//   S.floor  symbol defs (needed by every other layer: always draw it) + plank floor + contact shadows under furniture + the blue moon path and the snow blown in when the door is open (people's feet stand on it).
//   S.back   plank ceiling + beams, the walls (north, east, south, west INSIDE face with TRUE HOLES for window (y 100..186, h 88..182) and door (y 300..392, h 0..196)), carved hearts + twigs, wainscot, then (far to near)
//            stove (steps, a leaf / star in every tile, ember door, blue pot, rail + a child's stockings), bench, long case clock (no numerals), shelf with cups and ONE gap, 3 pairs of shoes, height-notch post,
//            carved horse + sill (sill and horse are left out when view.cut has "front"), the nail of the wall mirror. Furniture nearer than every person of the shot moves to S.front.
//   S.mid    { tableBack, tableFront, toString() } the table (turned legs, carved hearts, embroidered runner) with four bowls, three spoons, jug, bread on its board, and the free chair. tableBack = the far legs
//            and a chair behind the table (draw before people); tableFront = near legs, top, runner, things on it, the near chair. Someone sitting on the near side of the table: draw them after S.mid.
//   S.front  furniture nearer than every person (o.people), after the people.   S.light  screen layer: violet corners (multiply), ember glow, blue door glow, dust motes. M1's candleLight / wreath pool is NOT in it.
//   view     a DW view NAME or object (DW.view / lerpView / DW.reflect(...).view). view.cut: "front" = no window wall, sill, horse; "south" / "east" / "table" = that thing left out ("leaf" is S2's).
// OPTIONS o (defaults)
//   lit      4|3|2|1|0|"match" strength of the room's baked candle shading (default: follows LD.level(), so the mood blend works)      ember 0..1 (1)  the ember door glow + its light on the floor / stove front
//   doorOpen 0..1 (0)  the open door: blue moon path on the floor + blue glow                snowIn 0..1 (0)  snow blown over the floor from the sill (thickest on the moon path)
//   chair    true | false | { at: [40, 176], yaw: -90 (heading it faces), pull: 0 cm }       mirror "wall" (nail only; M1 draws the mirror) | "off" (nail + the pale patch where it hung)
//   near     cm (0)  draw nothing closer than this (the mirror's reflected view: pass DW.reflect(..).near)    people  spot names of this shot, for S.front (default: the spots of the shots that use this view name)
//   split    cm (80) front threshold when no people are known                                   clock [11, 50] hands [hour, min] (no numerals)       t  seconds: pendulum, motes, ember flicker only
//   lamp [x, y, h] plan cm: where the light of this shot stands (Papa's match, the new candle); default: the wreath, the stove at mood 0, the middle of the frame at "match". Off frame = the glow enters from that edge.
//   dress false = no dressSet wood marks   max 1 = marks budget factor (set .5 in a heavy frame)   sill false = no sill / horse
// Returns { back, floor, mid, front, light, at, cam, k, view, inside }.   k(x, y, h = 0) = px per cm at a plan point.   at.<name> = { x, y, s (px per cm), z (depth cm) } screen points:
//   wreath [78,112,74] (the empty place on the runner), nail [172,2,146], fire (ember door), pot, clock, clockFace, gap (the missing cup), horse, shoes[0..2], jug, bread, bowls[0..3], chair (seat centre),
//   tableTop (centre), stockings, notch (newest mark), door (0,346,98), window (0,143,135), moonPath (150,300,0), benchSeat (137,18,45), stoveTop (21,22,205)
// Sizes (cm, from DW.PLAN): room 400 x 480 x 222; stove 4..38 x 4..40, 205 + a 15 cm pot; table 44..118 x 42..166, top 74; bench 40..235 x 0..36, seat 45, back 88; clock back plane x 400, y 250, 208 tall.
// Budget: each frame <= 150 KB of svg (printed by the proof sheet).  Gaps named in the report: shoes are lofted solids (flat tones), no rug.
import * as DW from "./legend-dg-world.mjs";
import * as LD from "./legend-dg-look.mjs";
import { motes } from "./folklore/finish.mjs";
const { M, E, n, lerp, clamp, hash, mix, INK } = LD;
const P0 = DW.PLAN, X1 = P0.X1, Y1 = P0.Y1, CE = P0.CEIL, WAIN = 88, BW = 24, D2R = Math.PI / 180;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const n2 = (v) => Math.round(v * 100) / 100;
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---------------------------------------------------------------- per-call state
let O_DRESS = true, CAM, CC, NEAR = 14, T = 0, SC = 1, ES = 1, AMB = 0.56, KM = {}, SY = {}, CUT = [];
const pr = (p) => CAM.project(p), dp = (p) => CAM.depth(p), poly3 = (P3) => CAM.poly(P3, NEAR);
const Dp = (q) => (q.length < 3 ? "" : "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z");
const Dr = (q) => { if (q.length < 3) return ""; let px = Math.round(q[0][0]), py = Math.round(q[0][1]), s = `M${px},${py}`; for (let i = 1; i < q.length; i++) { const x = Math.round(q[i][0]), y = Math.round(q[i][1]); if (x !== px || y !== py) s += `l${x - px},${y - py}`; px = x; py = y; } return s + "z"; };
const seen = (q) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of q) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); } return c > -80 && a < 1160 && d > -80 && b < 2000; };
const lnw = (s) => clamp(s * 0.3, 0.8, 2.8);
const reg = (hex) => hex;
const aff = (P, u, v, sc = 1) => { const q0 = pr(P), qu = pr(add3(P, u, sc)), qv = pr(add3(P, v, sc)); return `matrix(${n2(qu.x - q0.x)} ${n2(qu.y - q0.y)} ${n2(qv.x - q0.x)} ${n2(qv.y - q0.y)} ${n(q0.x)} ${n(q0.y)})`; };
const at3 = (P) => { const q = pr(P); return { x: n(q.x), y: n(q.y), s: n2(q.s), z: n(q.z) }; };
function clipSeg(a, b) { const za = dp(a) - NEAR, zb = dp(b) - NEAR; if (za < 0 && zb < 0) return null; if (za < 0) a = add3(a, sub3(b, a), -za / (zb - za)); else if (zb < 0) b = add3(b, sub3(a, b), -zb / (za - zb)); const p = pr(a), q = pr(b); return `M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}`; }

// ---------------------------------------------------------------- light: lv(P, nr) in [AMB, 1], stepped 1/12 (hand-painted bands); the candle of the wreath, the ember door
const W3 = [P0.WREATH[0], P0.WREATH[1], P0.WREATH[2] + 14], F3 = [P0.STOVE.fire[0], P0.STOVE.fire[1] + 6, P0.STOVE.fire[2]];
function lv(P, nr) {
  let a = 0;
  for (const [L3, st, R] of [[W3, SC, 360], [F3, ES * 0.5, 170]]) {
    if (st <= 0) continue; const d = sub3(L3, P), L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot3(nr, d) / L) : 0.6;
    a += st * clamp((0.3 + 0.7 * nd) * (1 - L / R)) ** 0.9;
  }
  return Math.round(clamp(AMB + (1 - AMB) * clamp(a * 1.2)) * 12) / 12;
}
const K = (key) => (Array.isArray(key) ? key : key === "tile" ? [M.tile, M.tileS, 1] : key[0] === "#" ? [key, mix(key, M.floorSeam, 0.4)] : [M[key], M[key + "T"] ?? mix(M[key], M.floorSeam, 0.4)]);
function colB(bs, P, nr, kind, max, q3) {
  const [b, s0] = bs, s = mix(s0, E.vig, 0.3), l = lv(P, nr); let t = clamp((l - 0.2) / 0.5); if (q3) t = t < 0.3 ? 0.05 : t < 0.62 ? 0.5 : 1; let c = mix(s, b, t); if (!bs[2] && l > 0.82 && (!q3 || t === 1)) c = mix(c, E.candle, 0.09 * clamp((l - 0.82) / 0.18));
  return reg(c, kind, max);
}
const col = (key, P, nr, kind, max) => colB(K(key), P, nr, kind, max);

// ---------------------------------------------------------------- symbols (one set per frame, drawn by S.floor)
const HEART = "M0,-4.5C-3,-2.4 -5,-.8 -5,1.6C-5,3.4 -3.8,4.4 -2.5,4.4C-1.4,4.4 -.5,3.8 0,2.8C.5,3.8 1.4,4.4 2.5,4.4C3.8,4.4 5,3.4 5,1.6C5,-.8 3,-2.4 0,-4.5Z";
const HEART_IN = "M0,-2.6C-1.7,-1.4 -2.8,-.5 -2.8,.8C-2.8,1.8 -2.1,2.4 -1.4,2.4C-.8,2.4 -.3,2 0,1.5C.3,2 .8,2.4 1.4,2.4C2.1,2.4 2.8,1.8 2.8,.8C2.8,-.5 1.7,-1.4 0,-2.6Z";
function twigD() { let d = "M-.35,-9Q.55,0 -.35,9L.35,9Q1.2,0 .35,-9Z"; for (const [y, s] of [[-4, 1], [-4, -1], [0, -1], [0, 1], [4, 1], [4, -1]]) d += `M0,${y}Q${s * 2.5},${y - .4} ${s * 4.2},${y + 3}Q${s * 1.4},${y + 2.6} 0,${y + .6}Z`; return d + "M0,6.5Q2,8 0,11.5Q-2,8 0,6.5Z"; }
// one glazed tile, 10 x 10: dark joint, raised panel with a lit and a shaded bevel, eight leaves in relief (key I1 / I7b)
function tileD() {
  const leaf = (r0, r1, w) => `M0,${-r0}Q${w},${-(r0 + r1) / 2} 0,${-r1}Q${-w},${-(r0 + r1) / 2} 0,${-r0}Z`, at = (n, ph, d, fill) => Array.from({ length: n }, (_, i) => `<path d="${d}" transform="rotate(${ph + i * 360 / n})" fill="${fill}"/>`).join("");
  return `<path d="M-4.55,-4.2Q-4.55,-4.55 -4.2,-4.55H4.2Q4.55,-4.55 4.55,-4.2V4.2Q4.55,4.55 4.2,4.55H-4.2Q-4.55,4.55 -4.55,4.2Z" fill="${M.tileS}"/><path d="M-4.4,4.4V-4.4H4.4L3.7,-3.7H-3.7V3.7Z" fill="${mix(M.tile, M.tileL, 0.5)}" transform="scale(1 -1)"/><path d="M-3.7,-3.7H3.7V3.7H-3.7Z" fill="${M.tile}"/>`
    + `<g transform="translate(.22 -.26)">${at(4, 0, leaf(0.7, 3.3, 1.7), M.tileS)}</g>${at(4, 0, leaf(0.7, 3.3, 1.7), M.tileL)}${at(4, 45, leaf(0.9, 3.4, 1.0), mix(M.tileL, M.tile, 0.35))}<circle r=".75" fill="${mix(M.tileL, E.candle, 0.35)}"/>`;
}
function symbols() {
  const mk = (k, body) => { const id = LD.uid("y" + k); SY[k] = id; return `<symbol id="${id}" overflow="visible">${body}</symbol>`; };
  return `<defs>${mk("heart", `<path d="${HEART}${HEART_IN}" fill-rule="evenodd"/>`)}${mk("heartS", `<path d="${HEART}"/>`)}${mk("twig", `<path d="${twigD()}"/>`)}`
    + `${mk("leaf", `<path d="M0,-3.2C1.9,-1.8 2.4,.8 0,3.2C-2.4,.8 -1.9,-1.8 0,-3.2Z"/><path d="M-.12,-2.2L.12,-2.2L.12,2.2L-.12,2.2Z" fill="${M.tileS}"/>`)}${mk("star", `<path d="M0,-3.2L.9,-.9L3.2,0L.9,.9L0,3.2L-.9,.9L-3.2,0L-.9,-.9Z"/><circle r=".7" fill="${M.tileS}"/>`)}`
    + `${mk("tile", tileD())}</defs>`;
}
const useAt = (k, P, u, v, sc, fill) => `<use href="#${SY[k]}" transform="${aff(P, u, v, sc)}" fill="${fill}"/>`;

// ---------------------------------------------------------------- meshes: parts = { V, F: [{ i, key, side }], c (centre), kind, max, w (ink px) }; drawn far to near, each with its own outline
const rotZ = (c, yaw) => { const a = yaw * D2R, ca = Math.cos(a), sa = Math.sin(a); return (p) => { const dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca, p[2]]; }; };
function box(x0, x1, y0, y1, h0, h1, key, o = {}) {
  const rot = o.rot ?? ((p) => p), V = []; for (let iz = 0; iz < 2; iz++) for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 2; ix++) V.push(rot([ix ? x1 : x0, iy ? y1 : y0, iz ? h1 : h0]));
  const I = (x, y, z) => x + 2 * y + 4 * z, FD = { S: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], N: [[1, 0, 0], [0, 0, 0], [0, 0, 1], [1, 0, 1]], E: [[1, 1, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1]], W: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], T: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], B: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]] };
  const F = [], fr = {}; for (const [nm, q] of Object.entries(FD)) { const ii = q.map((p) => I(...p)); F.push({ i: ii, key: o.keys?.[nm] ?? key }); const a = V[ii[0]], b = V[ii[1]], d = V[ii[3]];
    fr[nm] = { o: a, u: unit3(sub3(b, a)), v: unit3(sub3(d, a)), w: Math.hypot(...sub3(b, a)), h: Math.hypot(...sub3(d, a)) }; fr[nm].n = unit3(cross3(fr[nm].u, fr[nm].v)); if (nm !== "T" && nm !== "B") fr[nm].n = fr[nm].n.map((q) => -q); }      // n = OUTWARD: u x v points into the box on the four sides
  return { V, F, c: V.reduce((s, p) => add3(s, p, 1 / 8), [0, 0, 0]), fr, kind: o.kind, max: o.max, w: o.w, bias: o.bias ?? 0 };
}
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// lathe: prof [[r, h, key?, in?]] (segment i uses the key of prof[i+1]); sx, sy scale the ring (a loaf)
function lathe(cx, cy, h0, prof, N, o = {}) {
  const V = [], F = [], sx = o.sx ?? 1, sy = o.sy ?? 1, rot = o.rot ?? ((p) => p);
  prof.forEach(([r, h]) => { for (let j = 0; j < N; j++) { if (r < 1e-6 && j) { V.push(V[V.length - j]); continue; } const a = (j / N) * 2 * Math.PI + (o.ph ?? 0.3); V.push(rot([cx + sx * r * Math.cos(a), cy + sy * r * Math.sin(a), h0 + h])); } });
  for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < N; j++) { const z0 = prof[i][0] < 1e-6, z1 = prof[i + 1][0] < 1e-6, a = i * N + (z0 ? 0 : j), b = i * N + (z0 ? 0 : (j + 1) % N), c = (i + 1) * N + (z1 ? 0 : (j + 1) % N), d = (i + 1) * N + (z1 ? 0 : j), seg = prof[i + 1];
    const ii = prof[i][0] < 1e-6 ? [a, c, d] : prof[i + 1][0] < 1e-6 ? [a, b, d] : [a, b, c, d]; F.push({ i: ii, key: seg[2] ?? o.key, side: seg[3] ? -1 : 1 }); }
  const hs = prof.map((p) => p[1]); return { V, F, c: [cx, cy, h0 + (Math.min(...hs) + Math.max(...hs)) / 2], kind: o.kind, max: o.max, w: o.w, bias: o.bias ?? 0 };
}
// flat shape (2D polygon in the plane o3 + u*a + v*b) extruded by `th` along the plane normal
function extrude(pts, o3, u, v, th, key, o = {}) {
  const nn = unit3(cross3(u, v)), P = (p, k) => add3(add3(add3(o3, u, p[0]), v, p[1]), nn, k * th), N = pts.length, V = [...pts.map((p) => P(p, 0)), ...pts.map((p) => P(p, 1))], F = [];
  F.push({ i: pts.map((_, i) => i), key }); F.push({ i: pts.map((_, i) => N + i), key }); for (let i = 0; i < N; i++) F.push({ i: [i, (i + 1) % N, N + (i + 1) % N, N + i], key: o.edgeKey ?? key });
  return { V, F, c: V.reduce((s, p) => add3(s, p, 1 / V.length), [0, 0, 0]), kind: o.kind, w: o.w, bias: o.bias ?? 0 };
}
function normalOf(V, ii) { let x = 0, y = 0, z = 0; for (let k = 0; k < ii.length; k++) { const a = V[ii[k]], b = V[ii[(k + 1) % ii.length]]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } return unit3([x, y, z]); }
function drawPart(pt) {
  const Dpt = pt.V.map((p) => dp(p)), vis = [], mean = pt.F.map((f) => f.i.reduce((s, i) => add3(s, pt.V[i], 1 / f.i.length), [0, 0, 0]));
  pt.F.forEach((f, fi) => {
    if (f.i.every((i) => Dpt[i] < NEAR)) return; let nm = normalOf(pt.V, f.i); const mid = mean[fi]; if (dot3(nm, sub3(mid, pt.c)) * (f.side ?? 1) < 0) nm = nm.map((q) => -q); if (dot3(nm, sub3(CC, mid)) <= 0.001) return;
    vis.push({ f, mid, nm, z: dp(mid), cut: f.i.some((i) => Dpt[i] < NEAR) });
  });
  if (!vis.length) return ""; const S = pt.V.map((p) => pr(p)), groups = new Map(), edges = new Map();
  for (const { f, mid, nm, z, cut } of vis) {
    const c = colB(K(f.key ?? "bench"), mid, nm, pt.kind, pt.max, true), d = cut ? Dr(poly3(f.i.map((i) => pt.V[i]))) : Dr(f.i.map((i) => [S[i].x, S[i].y]));
    const g = groups.get(c) ?? { d: "", z: 0, k: 0 }; g.d += d; g.z += z; g.k++; groups.set(c, g);
    if (!cut) for (let k = 0; k < f.i.length; k++) { const a = f.i[k], b = f.i[(k + 1) % f.i.length]; if (a === b) continue; const key = a < b ? a + "_" + b : b + "_" + a; edges.set(key, (edges.get(key) ?? 0) + 1); }
  }
  let s = ""; for (const [c, g] of [...groups].sort((a, b) => b[1].z / b[1].k - a[1].z / a[1].k)) s += `<path d="${g.d}" fill="${c}" stroke="${c}"/>`;
  s = `<g stroke-width=".6" stroke-linejoin="round">${s}</g>`;
  let ed = ""; for (const [key, c] of edges) if (c === 1) { const [a, b] = key.split("_").map(Number); if (Math.hypot(S[a].x - S[b].x, S[a].y - S[b].y) > 0.3) { const ax = Math.round(S[a].x), ay = Math.round(S[a].y); ed += `M${ax},${ay}l${Math.round(S[b].x) - ax},${Math.round(S[b].y) - ay}`; } }
  const sc = pr(pt.c).s, w = pt.w ?? lnw(sc);
  return s + (ed ? `<path d="${ed}" fill="none" stroke="${INK}" stroke-width="${n(w)}" stroke-opacity=".85" stroke-linejoin="round" stroke-linecap="round"/>` : "");
}
const render = (parts, sort = true) => { const L = parts.filter((p) => p).map((p) => ({ p, z: dp(p.c) - (p.bias ?? 0) })); if (sort) L.sort((a, b) => b.z - a.z); return L.map(({ p }) => drawPart(p)).join(""); };
const zmin = (parts) => Math.min(...parts.filter((p) => p).flatMap((p) => p.V.map((v) => dp(v))));
// the face frame as a point / affine: a along u, b up, d out of the face
const fp = (fr, a, b, d = 0.08) => add3(add3(add3(fr.o, fr.u, a), fr.v, b), fr.n, d);
const faceOn = (fr) => dot3(fr.n, sub3(CC, fr.o)) > 0.5 && dp(fr.o) > NEAR;
const quad = (P3, fill, sw = 0.8, stroke) => { const q = poly3(P3); return q.length > 2 && seen(q) ? (sw ? `<path d="${Dr(q)}" fill="${fill}" stroke="${stroke ?? fill}" stroke-width="${sw}" stroke-linejoin="round"/>` : `<path d="${Dr(q)}" fill="${fill}"/>`) : ""; };
// a decal block on a face: local cm coords, y up
const decal = (fr, a, b, inner, sc = 1) => (faceOn(fr) ? `<g transform="${aff(fp(fr, a, b), fr.u, fr.v, sc)}">${inner}</g>` : "");

// ---------------------------------------------------------------- the four walls
const WALLS = {
  west: { P: (u, h) => [0, u, h], nr: [1, 0, 0], ua: Y, len: Y1, cut: "front", pcs: [[0, 100, 0, CE], [100, 186, 0, P0.WINDOW.h0], [100, 186, P0.WINDOW.h1, CE], [186, P0.DOOR.y0, 0, CE], [P0.DOOR.y0, P0.DOOR.y1, P0.DOOR.h, CE], [P0.DOOR.y1, Y1, 0, CE]] },
  north: { P: (u, h) => [u, 0, h], nr: [0, 1, 0], ua: X, len: X1, cut: "north", pcs: [[0, X1, 0, CE]] },
  east: { P: (u, h) => [X1, u, h], nr: [-1, 0, 0], ua: Y, len: Y1, cut: "east", pcs: [[0, Y1, 0, CE]] },
  south: { P: (u, h) => [u, Y1, h], nr: [0, -1, 0], ua: X, len: X1, cut: "south", pcs: [[0, X1, 0, CE]] },
};
const inPcs = (wl, u, h, m = 0) => wl.pcs.some(([a, b, c, d]) => u > a + m && u < b - m && h > c + m && h < d - m);
function paintWall(wl, wi) {
  let s = "", seams = "", lines = "", grain = "";
  const poffs = (u, h) => add3(wl.P(u, h), wl.nr, 0.06);
  for (const [u0, u1, h0, h1] of wl.pcs) {
    s += quad([wl.P(u0, h0), wl.P(u1, h0), wl.P(u1, h1), wl.P(u0, h1)], mix(M.wallS, INK, 0.35), 0);
    // wainscot: raised panels 48 cm, a cap rail, a skirting
    if (h0 < WAIN - 0.5) {
      const top = Math.min(h1, WAIN), np = Math.max(1, Math.round((u1 - u0) / 48));
      for (let k = 0; k < np; k++) {
        const a = lerp(u0, u1, k / np), b = lerp(u0, u1, (k + 1) / np), cm = wl.P((a + b) / 2, (h0 + top) / 2);
        s += quad([wl.P(a, h0), wl.P(b, h0), wl.P(b, top), wl.P(a, top)], col("wallS", cm, wl.nr, "wood", 70), 0);
        if (b - a > 14 && top - Math.max(h0, 10) > 26) {
          const ia = a + 5, ib = b - 5, lo = Math.max(h0, 0) + 11, hi = top - 6, cc = wl.P((a + b) / 2, (lo + hi) / 2);
          s += quad([wl.P(ia, lo), wl.P(ib, lo), wl.P(ib, hi), wl.P(ia, hi)], col("wallST", cc, wl.nr, "wood", 50), 0.8, mix(M.wallS, INK, 0.55));
          lines += clipSeg(wl.P(ia, hi), wl.P(ib, hi)) ?? "";   // the lit lower bevel, drawn as one light line below
          s += quad([wl.P(ia, lo - 1.4), wl.P(ib, lo - 1.4), wl.P(ib, lo), wl.P(ia, lo)], mix(M.wall, E.candle, 0.16), 0.5);
        }
      }
      if (h0 < 0.5) s += quad([wl.P(u0, 0), wl.P(u1, 0), wl.P(u1, 9), wl.P(u0, 9)], col("frameS", wl.P((u0 + u1) / 2, 4), wl.nr, "wood", 40), 1);
      if (top >= WAIN - 0.5) s += quad([wl.P(u0, WAIN), wl.P(u1, WAIN), wl.P(u1, WAIN + 5), wl.P(u0, WAIN + 5)], col("frame", wl.P((u0 + u1) / 2, WAIN + 2), wl.nr, "wood", 40), 1) + quad([wl.P(u0, WAIN + 4), wl.P(u1, WAIN + 4), wl.P(u1, WAIN + 5.2), wl.P(u0, WAIN + 5.2)], mix(M.wall, E.candle, 0.2), 0.4);
    } else if (h0 < WAIN + 5) s += quad([wl.P(u0, h0), wl.P(u1, h0), wl.P(u1, WAIN + 5), wl.P(u0, WAIN + 5)], col("frame", wl.P((u0 + u1) / 2, WAIN + 2), wl.nr, "wood", 40), 1);
    // upright honey boards 24 cm in three height bands (the light steps)
    const hb = Math.max(h0, WAIN + 5); if (h1 > hb + 0.5) {
      const edges = [hb, 150, 188, h1].filter((e, i, a) => e >= hb && e <= h1 && (i === 0 || e > a[i - 1])); if (edges[edges.length - 1] < h1) edges.push(h1);
      for (let k = Math.floor(u0 / BW); k * BW < u1; k++) {
        const a = Math.max(u0, k * BW), b = Math.min(u1, (k + 1) * BW); if (b - a < 0.3) continue; const tone = hash(k * 7.3 + wi * 13.1);
        const base = mix(M.wall, M.wallS, tone * 0.42), sh = mix(M.wallT, M.wallS, tone * 0.3);
        for (let j = 0; j + 1 < edges.length; j++) s += quad([wl.P(a, edges[j]), wl.P(b, edges[j]), wl.P(b, edges[j + 1]), wl.P(a, edges[j + 1])], colB([base, sh], wl.P((a + b) / 2, (edges[j] + edges[j + 1]) / 2), wl.nr, "wood", 70), 0);
        if (b - a > 6) for (const f of [0.3, 0.7]) { const pts = []; for (let q = 0; q <= 4; q++) pts.push(wl.P(clamp(lerp(a, b, f) + Math.sin(q * 1.7 + k * 2.1 + f * 9) * 1.3 * (b - a) / 24, a + 0.5, b - 0.5), lerp(hb, h1, q / 4))); if (pts.every((p) => dp(p) > NEAR)) grain += "M" + pts.map((p) => { const q = pr(p); return n(q.x) + "," + n(q.y); }).join("L"); }
        if (a > u0 + 0.3 && Math.abs(a - k * BW) < 0.01) seams += clipSeg(wl.P(a, hb), wl.P(a, h1)) ?? "";
      }
    }
  }
  s += `<path d="${seams}" fill="none" stroke="${mix(M.wall, INK, 0.75)}" stroke-width="1.3" stroke-opacity=".8"/>`;
  if (grain) s += `<path d="${grain}" fill="none" stroke="${mix(M.wall, INK, 0.5)}" stroke-width=".9" stroke-opacity=".3" stroke-linecap="round"/>`;
  if (lines) s += `<path d="${lines}" fill="none" stroke="${mix(M.wall, E.candle, 0.3)}" stroke-width="1" stroke-opacity=".55"/>`;
  // carved decor: a row of hearts under the ceiling, twigs and single hearts between (key I6b's top band)
  const put = (k, u, h, sc, key) => { if (!inPcs(wl, u, h, 4)) return ""; const P = poffs(u, h); if (dp(P) < NEAR + 6) return ""; return useAt(k, add3(add3(P, Z, -0.45 * sc), wl.ua, 0.3 * sc), wl.ua, Z, sc, mix(M.wall, E.candle, 0.32)) + useAt(k, P, wl.ua, Z, sc, mix(col(key, P, wl.nr), INK, 0.38)); };
  for (let u = 18; u < wl.len; u += 36) { s += put("heart", u, 201, 1, "wallCarve"); if ((u / 36 + wi) % 3 === 0) s += put("heart", u + 18, 128, 0.8, "wallCarve"); }
  for (let u = 36; u < wl.len; u += 72) { s += put("twig", u + 9 * (wi % 2), 166, 1.1, "wallCarve"); s += put("twig", u + 36, 150 + 10 * ((u / 72 + wi) % 2), 0.9, "wallCarve"); }
  return s;
}

// ---------------------------------------------------------------- ceiling + beams, floor
function ceiling() {
  let s = ""; const bay = [0, ...P0.BEAMS.map((b) => b), Y1]; // planks run north-south, 16 cm, seams across
  for (let k = 0; k < bay.length - 1; k++) { const y0 = k ? bay[k] + 7 : 0, y1 = k + 2 < bay.length ? bay[k + 1] - 7 : Y1; s += quad([[0, y0, CE], [X1, y0, CE], [X1, y1, CE], [0, y1, CE]], colB([M.ceil, M.ceilT], [X1 / 2, (y0 + y1) / 2, CE], [0, 0, -1], "wood", 60), 0.8); }
  let l = ""; for (let x = 16; x < X1; x += 16) l += clipSeg([x, 0, CE], [x, Y1, CE]) ?? ""; return s + `<path d="${l}" fill="none" stroke="${mix(M.ceil, INK, 0.6)}" stroke-width="1" stroke-opacity=".6"/>`;
}
const beams = () => P0.BEAMS.map((y) => box(0, X1, y - 7, y + 7, CE - 18, CE, "beam", { kind: "wood", max: 80, w: 1.8, keys: { B: "beamT" } }));
function floor() {
  let s = quad([[0, 0, 0], [X1, 0, 0], [X1, Y1, 0], [0, Y1, 0]], mix(M.floorSeam, INK, 0.3), 0); const NP = 4; let seam = "", grn = "";
  for (let k = 0; k * 22 < X1; k++) {
    const x0 = k * 22, x1 = Math.min(X1, x0 + 22), tone = hash(k * 3.7 + 2);
    for (let j = 0; j < NP; j++) { const y0 = (Y1 / NP) * j, y1 = (Y1 / NP) * (j + 1), c = colB([mix(M.floor, M.floorSeam, tone * 0.3), mix(M.floorSeam, M.floor, 0.25)], [(x0 + x1) / 2, (y0 + y1) / 2, 0], Z, "wood", 60); s += quad([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], c, 0); }
    for (const f of [0.3, 0.72]) { const pts = []; for (let q = 0; q <= 6; q++) pts.push([x0 + 22 * f + Math.sin(q * 1.3 + k * 1.9 + f * 7) * 1.6, q * Y1 / 6, 0]); if (pts.every((p) => dp(p) > NEAR)) grn += "M" + pts.map((p) => { const w = pr(p); return n(w.x) + "," + n(w.y); }).join("L"); }
    if (k) seam += clipSeg([x0, 0, 0], [x0, Y1, 0]) ?? ""; const by = 60 + hash(k * 9.1) * 330; seam += clipSeg([x0, by, 0], [x1, by, 0]) ?? ""; seam += clipSeg([x0, (by + 190) % Y1, 0], [x1, (by + 190) % Y1, 0]) ?? "";
  }
  return s + `<path d="${grn}" fill="none" stroke="${M.floorSeam}" stroke-width="1" stroke-opacity=".3"/><path d="${seam}" fill="none" stroke="${M.floorSeam}" stroke-width="1.2" stroke-opacity=".85"/>`;
}
function shadow(x0, x1, y0, y1, g = 5, a = 0.34) { const dx = clamp((x0 + x1) / 2 - 78, -1, 1) * 3, dy = clamp((y0 + y1) / 2 - 112, -1, 1) * 3; let s = ""; for (const [gg, aa] of [[g, a * 0.5], [g * 0.4, a * 0.7]]) { const q = poly3([[x0 - gg + dx, y0 - gg + dy, 0], [x1 + gg + dx, y0 - gg + dy, 0], [x1 + gg + dx, y1 + gg + dy, 0], [x0 - gg + dx, y1 + gg + dy, 0]]); if (q.length > 2 && seen(q)) s += `<path d="${Dp(q)}" fill="${E.vig}" opacity="${n2(aa)}"/>`; } return s; }
function floorLight(DO, SI) {
  let s = "";
  if (DO > 0) {   // the blue moon path from the open door, three flat steps; the snow blown over it
    const dir = [1, -0.2], pt = (x, y) => [x, y + dir[1] * x, 0], w0 = [P0.DOOR.y0 + 4, P0.DOOR.y1 - 4], len = 150 + 130 * DO;
    [[1, 0.2], [0.78, 0.2], [0.55, 0.22]].forEach(([wf, a], i) => { const c = (w0[0] + w0[1]) / 2, hw = ((w0[1] - w0[0]) / 2) * wf, e = len * (1 - 0.18 * i), q = poly3([pt(0, c - hw), pt(e, c - hw * 0.8 - 6), pt(e + 40, c), pt(e, c + hw * 0.8 + 6), pt(0, c + hw)]); if (q.length > 2) s += `<path d="${Dp(q)}" fill="${E.snowGlow}" opacity="${n2(a * DO)}" style="mix-blend-mode:screen"/>`; });
    if (SI > 0) { const dq = poly3([[0, P0.DOOR.y0 + 2, 0], [10 + 16 * SI, P0.DOOR.y0 + 10, 0], [14 + 20 * SI, 346, 0], [10 + 16 * SI, P0.DOOR.y1 - 8, 0], [0, P0.DOOR.y1 - 2, 0]]); if (dq.length > 2) s += `<path d="${Dp(dq)}" fill="${M.stepSnow}" opacity="${n2(0.55 * SI)}"/>`; }
    if (SI > 0) for (let i = 0; i < 12; i++) {
      const h = (j) => hash(i * 5.3 + j, 4), x = 6 + h(1) * (36 + 150 * SI) * (0.4 + 0.6 * h(5)), y = 346 + dir[1] * x + (h(2) - 0.5) * 78 * (1 - x / 400), r = (1.6 + h(3) * 5) * (0.5 + SI), ry = r * (0.35 + 0.35 * h(4)), pts = [];
      for (let a = 0; a < 10; a++) { const an = (a / 10) * 6.283, rr = 1 + 0.25 * (hash(i * 3 + a, 9) - 0.5); pts.push([x + Math.cos(an) * r * rr * 1.5, y + Math.sin(an) * ry * rr * 0.9, 0]); }
      const q = poly3(pts); if (q.length > 2) s += `<path d="${Dp(q)}" fill="${M.stepSnow}" opacity="${n2(0.5 + 0.4 * SI)}"/>` + `<path d="${Dp(poly3(pts.map((p) => [p[0] + 0.6, p[1] + 1.2, 0])))}" fill="${M.snowS}" opacity=".35"/>`;
    }
  }
  return s;
}

// ---------------------------------------------------------------- grain (own hand-cut lines, seeded) + visibility
const GR = () => mix(M.wall, INK, 0.5);
function grainOn(fr, along, count, seed, op = 0.3, col = GR()) {   // lines along the face's u ("u") or v ("v") axis, a little wobble; local cm
  if (!faceOn(fr) || O_DRESS === false) return ""; const L = along === "u" ? fr.w : fr.h, Wd = along === "u" ? fr.h : fr.w, st = Math.max(4, Math.round(L / 14)); let d = "";
  for (let i = 0; i < count; i++) { const c = ((i + 0.5 + (hash(i, seed) - 0.5) * 0.7) / count) * Wd; let a = hash(i + 4, seed) * 0.2, first = true; const e0 = 0.55 + 0.45 * hash(i + 9, seed);
    for (let q = 0; q <= st; q++) { const u = (a + (e0 - a) * q / st) * L, w = c + Math.sin(q * 1.1 + i * 1.7 + seed) * Wd * 0.004 + 0.25; d += (first ? "M" : "L") + (along === "u" ? `${n2(u)},${n2(w)}` : `${n2(w)},${n2(u)}`); first = false; } }
  return `<g transform="${aff(fp(fr, 0, 0, 0.05), fr.u, fr.v)}"><path d="${d}" fill="none" stroke="${col}" stroke-width=".22" stroke-opacity="${op}" stroke-linecap="round"/></g>`;
}
function onScr(P3s) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const P of P3s) { if (dp(P) < NEAR + 2) return true; const q = pr(P); a = Math.min(a, q.x); c = Math.max(c, q.x); b = Math.min(b, q.y); d = Math.max(d, q.y); } return c > -60 && a < 1140 && d > -60 && b < 1980; }
const corners = (x0, x1, y0, y1, h0, h1) => [x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [h0, h1].map((h) => [x, y, h])));
// ---------------------------------------------------------------- decal helpers + tubes
const tube = (pts, wcm, key, nrm = Z) => { const q = pts.map((p) => pr(p)), mid = pts[(pts.length / 2) | 0], s = q[1].s, d = "M" + q.map((p) => `${n(p.x)},${n(p.y)}`).join("L"), c = col(key, mid, nrm);
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(wcm * s + 2)}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".85"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${n(wcm * s)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const ringDots = (c, h, r, cnt, size, fill, ph = 0) => { let s = ""; for (let j = 0; j < cnt; j++) { const a = (j / cnt) * 6.283 + ph, rad = [Math.cos(a), Math.sin(a), 0], P = [c[0] + rad[0] * r, c[1] + rad[1] * r, h]; if (dot3(rad, sub3(CC, P)) < 0.25 * Math.hypot(...sub3(CC, P)) || dp(P) < NEAR) continue; const q = pr(P), k = Math.max(0.4, Math.abs(dot3(rad, unit3(sub3(CC, P))))); s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(size * q.s * k)}" ry="${n(size * q.s)}" fill="${fill}"/>`; } return s; };
const grid = (fr, tw0 = 11) => { const nc = Math.max(1, Math.round(fr.w / tw0)), nr = Math.max(1, Math.round(fr.h / tw0)), tw = fr.w / nc, th = fr.h / nr; let us = "";
  if (pr(fr.o).s * tw < 16) { let g = ""; for (let i = 1; i < nc; i++) g += `M${n2(i * tw)},0V${n2(fr.h)}`; for (let j = 1; j < nr; j++) g += `M0,${n2(j * th)}H${n2(fr.w)}`; return `<path d="${g}" fill="none" stroke="${mix(M.tileS, INK, 0.5)}" stroke-width=".8"/>`; }
  for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) us += `<use href="#${SY.tile}" transform="translate(${n2((i + 0.5) * tw)} ${n2((j + 0.5) * th)}) scale(${n2(tw / 10)} ${n2(th / 10)})"/>`;
  return `<path d="M0,0H${n2(fr.w)}V${n2(fr.h)}H0Z" fill="${mix(M.tileS, INK, 0.55)}"/>${us}`; };

// ---------------------------------------------------------------- the stove
function stove() {
  const S = P0.STOVE, tl = [mix(M.tile, M.tileL, 0.4), M.tileS, 1], iron = [M.stoveIron, mix(M.stoveIron, INK, 0.4)], parts = [], dec = [];
  const tiers = [[4, 38, 4, 40, 9, 92], [7, 35, 7, 37, 96, 150], [10, 32, 10, 34, 153.5, 190], [12, 30, 12, 32, 194, S.h]];
  parts.push(box(S.x0, S.x1, S.y0, S.y1, 0, 9, iron, { w: 1.6 }));
  tiers.forEach(([x0, x1, y0, y1, h0, h1], i) => { const b = box(x0, x1, y0, y1, h0, h1, "tile", { w: 1.8 }); parts.push(b); if (i < 3) parts.push(box(x0 - 1.6, x1 + 1.6, y0 - 1.6, y1 + 1.6, h1, h1 + 3.6, tl, { w: 1.4 })); else parts.push(box(x0 - 1.2, x1 + 1.2, y0 - 1.2, y1 + 1.2, h1 - 0.1, h1 + 0.9, tl, { w: 1 }));
    if (i < 3) { dec.push(decal(b.fr.S, 0, 0, grid(b.fr.S), 1)); dec.push(decal(b.fr.E, 0, 0, grid(b.fr.E), 1)); } });
  const t1 = parts[1].fr.S, ember = ES, fl = 0.88 + 0.12 * Math.sin(T * 7.3) * Math.sin(T * 3.1 + 1);
  let door = `<path d="M-7.4,-10L-7.4,4Q-7.4,10.8 0,10.8Q7.4,10.8 7.4,4L7.4,-10Z" fill="${M.stoveIron}" stroke="${INK}" stroke-width=".5"/><path d="M-5.2,-8.4L-5.2,3.6Q-5.2,8.6 0,8.6Q5.2,8.6 5.2,3.6L5.2,-8.4Z" fill="${mix(M.stoveIron, E.ember, 0.22 + 0.7 * ember)}"/>`
    + `<path d="M-5,-8.4Q-3.6,-2.6 -1.2,-5Q1,-.8 2.6,-4.6Q4,-3.4 5,-8.4Z" fill="${E.flame}" opacity="${n2(ember * 0.9 * fl)}"/><path d="M-2.4,-8.4Q-1.2,-4.6 0,-6Q1.2,-3.8 2.4,-8.4Z" fill="${E.flameCore}" opacity="${n2(ember * 0.85 * fl)}"/>`
    + `<path d="M-1.7,-8.4V8M1.7,-8.4V8" stroke="${M.stoveIron}" stroke-width=".7" fill="none"/><circle cx="6.1" cy="-1" r=".9" fill="${M.gold}" stroke="${INK}" stroke-width=".25"/><path d="M-7,6.4h14M-7,-6h14" stroke="${INK}" stroke-width=".3" opacity=".6"/>`;
  dec.push(faceOn(t1) ? `<g transform="${aff([21, 40.14, 62], X, Z)}">${door}</g>` : "");
  // blue pot on top (<= 16 cm under the 222 ceiling)
  const pot = lathe(21, 22, S.h, [[0, 0], [4.6, 0, "jug"], [6.6, 2.4, "jug"], [7.2, 6, "jugP"], [7.2, 8.2, "jugP"], [6.5, 11, "jug"], [4.6, 13.4, "jug"], [4.9, 14.4, "jugP"], [4.3, 14.8, "jug"], [3.4, 14.2, "jugT", true], [0, 14.2, "jugT", true]], 14, { w: 1.4 });
  const potDots = ringDots([21, 22], S.h + 7.2, 7.2, 14, 0.55, M.jug, 0.2);
  // rail + stockings
  const rail = [box(6, 36, 46.2, 47.8, 107.2, 108.8, iron, { w: 1 }), box(7.2, 8.6, 40, 47.8, 106.8, 109.2, iron, { w: 0.8 }), box(33.4, 34.8, 40, 47.8, 106.8, 109.2, iron, { w: 0.8 })];
  const sock = (xs, L, ck, ph) => { const l = L; const pts = [[-3, 4.2], [3, 4.2], [3, -l * 0.62], [7.8 * l / 22, -l * 0.74], [10.4 * l / 22, -l * 0.9], [7.6 * l / 22, -l - 2], [-3, -l - 1.5]], p = extrude(pts, [xs, 50.5, 108], X, Z, 2.4, "red", { w: 1.2 });
    const cuff = `<path d="M-3,4.2H3V-1H-3Z" fill="${M.runner}"/><path d="M-3,-1H3M-3,1.6H3" stroke="${ck}" stroke-width=".5"/><path d="M${7.8 * l / 22},${-l * 0.74}L${10.4 * l / 22},${-l * 0.9}L${7.6 * l / 22},${-l - 2}L${4 * l / 22},${-l * 0.95}Z" fill="${M.runner}" opacity=".95"/><path d="M-1.5,-2V${-l * 0.6}M0,-2V${-l * 0.62}M1.5,-2V${-l * 0.6}" stroke="${M.candleRedS}" stroke-width=".35" opacity=".7"/>`;
    return drawPart(p) + (dot3(Y, sub3(CC, [xs, 50.5, 108])) > 0 ? `<g transform="${aff([xs, 50.62, 108], X, Z)}">${cuff}</g>` : ""); };
  const zm = zmin([...parts, pot]);
  return { svg: render([...parts, pot], false).replace(/$/, "") + dec.join("") + potDots + render(rail, false) + sock(14, 21, M.red, 0) + sock(26, 17.5, M.red, 1), z: dp([21, 22, 60]), zmin: zm };
}
function stoveSorted(parts) { return parts; }

// ---------------------------------------------------------------- bench, clock, shelf, shoes, horse, post
function bench() {
  const B = P0.BENCH, parts = [box(B.x0, B.x1, B.y0, B.y1, B.h - 5, B.h, "bench", { kind: "wood", max: 60 }), box(B.x0, B.x0 + 6, 1, B.y1 - 2, 0, B.h - 5, "bench", { kind: "wood", max: 60 }), box(B.x1 - 6, B.x1, 1, B.y1 - 2, 0, B.h - 5, "bench", { kind: "wood", max: 60 }),
    box(B.x0 + 80, B.x0 + 86, 4, B.y1 - 4, 0, B.h - 5, "benchS"), box(B.x0, B.x1, B.y1 - 4, B.y1 - 2, B.h - 14, B.h - 5, "benchS", { kind: "wood", max: 40 }), box(B.x0, B.x1, 0, 3.4, 52, 60, "bench"), box(B.x0, B.x1, 0, 3.4, 70, B.back, "bench", { kind: "wood", max: 60 }), box(B.x0, B.x0 + 4.5, 0, 4.5, B.h, B.back + 4, "benchS"), box(B.x1 - 4.5, B.x1, 0, 4.5, B.h, B.back + 4, "benchS")];
  let dec = ""; const ap = parts[4].fr.S, g1 = parts[1].fr.W, g2 = parts[2].fr.E;
  for (let u = 28; u < ap.w - 10; u += 44) dec += decal(ap, u, 4.5, `<use href="#${SY.heartS}" fill="${mix(M.bench, INK, 0.45)}"/>`, 0.55);
  dec += decal(g1, 17, 22, `<use href="#${SY.heartS}" fill="${mix(M.bench, INK, 0.5)}"/>`, 2.1) + decal(g2, 17, 22, `<use href="#${SY.heartS}" fill="${mix(M.bench, INK, 0.5)}"/>`, 2.1);
  const bk = parts[6].fr.S; dec += decal(bk, 0, 0, [30, 70, 110, 150].map((u) => `<use href="#${SY.heart}" x="${u}" y="9" transform="translate(${u} 9) scale(.9) translate(${-u} -9)" fill="${mix(M.bench, INK, 0.5)}"/>`).join(""), 1);
  dec += grainOn(parts[0].fr.T, "u", 6, 2, 0.32, mix(M.bench, INK, 0.5)) + grainOn(parts[6].fr.S, "u", 3, 4, 0.3, mix(M.bench, INK, 0.5));
  return { svg: render(parts, false) + dec, z: dp([137, 18, 45]), zmin: zmin(parts) };
}
function clock(hm) {
  const cx = 400, cy = P0.CLOCKCASE[1], base = [box(cx - 22, cx, cy - 14, cy + 14, 0, 16, "benchS", { w: 1.4 }), box(cx - 19, cx - 1, cy - 11, cy + 11, 16, 138, "bench", { kind: "wood", max: 60, w: 1.4 }), box(cx - 21, cx - 1, cy - 13, cy + 13, 138, 188, "bench", { kind: "wood", max: 60, w: 1.4 }), box(cx - 23, cx, cy - 15, cy + 15, 188, 194, "benchS", { w: 1.4 })];
  const rv = [[cx - 23, cy - 15, 194], [cx, cy - 15, 194], [cx, cy + 15, 194], [cx - 23, cy + 15, 194], [cx - 23, cy, 207], [cx, cy, 207]], roof = { V: rv, F: [{ i: [0, 1, 5, 4], key: "benchS" }, { i: [3, 2, 5, 4], key: "benchS" }, { i: [0, 3, 4], key: "bench" }, { i: [1, 2, 5], key: "bench" }], c: [cx - 11, cy, 198], w: 1.4, kind: "wood", max: 40 };
  const hood = base[2].fr.W, trunk = base[1].fr.W, pl = base[0].fr.W, ang = (a) => [Math.sin(a * D2R), Math.cos(a * D2R)];
  let d = `<circle r="10.9" fill="${M.gold}" stroke="${INK}" stroke-width=".5"/><circle r="9.8" fill="${M.runner}" stroke="${mix(M.gold, INK, 0.5)}" stroke-width=".3"/>`;
  for (let i = 0; i < 12; i++) { const [sx, cy2] = ang(i * 30); d += i === 0 ? `<use href="#${SY.heartS}" transform="translate(0 7.4) scale(.55)" fill="${M.red}"/>` : `<circle cx="${n2(sx * 7.6)}" cy="${n2(cy2 * 7.6)}" r="${i % 3 ? 0.5 : 0.8}" fill="${mix(M.bench, INK, 0.5)}"/>`; }
  const hA = ((hm[0] % 12) + hm[1] / 60) * 30, mA = hm[1] * 6, [hx, hy] = ang(hA), [mx, my] = ang(mA);
  d += `<path d="M0,0L${n2(hx * 5.2)},${n2(hy * 5.2)}" stroke="${M.stoveIron}" stroke-width="1.2" stroke-linecap="round"/><path d="M0,0L${n2(mx * 7.9)},${n2(my * 7.9)}" stroke="${M.stoveIron}" stroke-width=".8" stroke-linecap="round"/><circle r=".9" fill="${M.gold}"/>`;
  const sw = Math.sin(T * 3.3) * 2.4, doorD = `<path d="M-6.5,-45Q-7.5,-45 -7.5,-43V43Q-7.5,45 -6.5,45H6.5Q7.5,45 7.5,43V-43Q7.5,-45 6.5,-45Z" fill="${M.benchS}" stroke="${INK}" stroke-width=".4"/><path d="M-4.6,32Q-4.6,38 0,38Q4.6,38 4.6,32V-32Q4.6,-38 0,-38Q-4.6,-38 -4.6,-32Z" fill="${M.glass}" stroke="${INK}" stroke-width=".4" opacity=".92"/><path d="M0,34L${n2(sw * 1.1)},-24" stroke="${M.gold}" stroke-width=".35"/><circle cx="${n2(sw * 1.1)}" cy="-26" r="3.1" fill="${M.gold}" stroke="${INK}" stroke-width=".3"/><circle cx="${n2(sw * 1.1)}" cy="-26" r="1.7" fill="${mix(M.gold, E.candle, 0.4)}"/>`;
  const dec = decal(hood, 13, 24, d) + decal(trunk, 11, 60, doorD, 1) + decal(pl, 13, 9, `<use href="#${SY.heartS}" fill="${mix(M.benchS, INK, 0.4)}"/>`, 0.9);
  return { svg: render([...base, roof], false) + dec, z: dp([392, cy, 100]), zmin: zmin(base) };
}
function shelf() {
  const S = P0.SHELF, y1 = Y1, parts = [box(S.x0, S.x1, y1 - 15, y1, S.h - 4, S.h, "bench", { kind: "wood", max: 40 }), box(S.x0 + 6, S.x0 + 9, y1 - 11, y1, S.h - 15, S.h - 4, "benchS"), box(S.x1 - 9, S.x1 - 6, y1 - 11, y1, S.h - 15, S.h - 4, "benchS"), box(S.x0, S.x1, y1 - 2.2, y1, S.h + 7, S.h + 9.5, "benchS")];
  let s = render(parts.slice(0, 3), false), plates = "", cups = [];
  for (const px of [100, 126, 152, 178]) { const C = [px, y1 - 2.4, S.h + 9.4], v = unit3([0, 0.16, 1]); if (dot3(unit3(cross3(X, v)), sub3(CC, C)) > 0) plates += `<g transform="${aff(C, X, v)}"><circle r="9.2" fill="${M.plate}" stroke="${INK}" stroke-width=".35"/><circle r="6.4" fill="none" stroke="${M.jug}" stroke-width=".7"/><circle r="8.2" fill="none" stroke="${M.jug}" stroke-width=".3"/><use href="#${SY.heartS}" transform="scale(.6)" fill="${M.bowlP}"/></g>`; }
  s += plates + render([parts[3]], false);
  const gapX = S.gap, gp = poly3(Array.from({ length: 12 }, (_, i) => [gapX + Math.cos(i / 12 * 6.283) * 3.9, y1 - 7 + Math.sin(i / 12 * 6.283) * 3.9, S.h + 0.1]));
  s += gp.length > 2 ? `<path d="${Dp(gp)}" fill="${M.cupGap}" opacity=".55"/>` : "";
  const keys = ["bowlP", "fir2", "bowlP", "fir2", "bowlP", "fir2", "bowlP"]; let k = 0;
  for (const cxp of [98, 110, 122, 134, 158, 170, 182]) { const band = keys[k++], cup = lathe(cxp, y1 - 7, S.h, [[0, 0], [2.8, 0, "bowl"], [3.3, 2.6, "bowl"], [3.5, 3.4, band], [3.65, 4.4, band], [3.8, 5.2, "bowl"], [3.9, 7, "bowl"], [3.4, 7, "bowl"], [2.7, 1.6, "bowlT", true], [0, 1.6, "bowlT", true]], pr([140, Y1 - 8, 128]).s > 2.6 ? 10 : 6, { w: 0.9 });
    const hd = tube([[cxp + 3.6, y1 - 7, S.h + 5.6], [cxp + 6.2, y1 - 7, S.h + 5], [cxp + 6.4, y1 - 7, S.h + 2.8], [cxp + 3.4, y1 - 7, S.h + 1.8]], 0.9, "bowl"); s += (pr([140, Y1 - 8, 128]).s > 1.8 ? hd : "") + drawPart(cup); }
  return { svg: s, z: dp([140, y1 - 8, S.h]), zmin: zmin(parts), gap: [gapX, y1 - 7, S.h] };
}
const SHIN = () => [mix(M.shoeS, INK, 0.5), INK];
function shoes() {
  const out = [], mk = (xt, yc, yaw, L, w, H, key, sole) => {
    const f = [Math.cos(yaw * D2R), Math.sin(yaw * D2R)], r = [-f[1], f[0]], ST = [[0, 0.5, 0.3], [0.07, 0.84, 0.5], [0.2, 1, 0.52], [0.42, 0.88, 0.62], [0.6, 0.78, 0.85], [0.8, 0.82, 1], [1, 0.68, 0.95]], RG = [[-0.8, 0], [-1, 1.5], [-1.02, 0.5], [-0.66, 1], [0.66, 1], [1.02, 0.5], [1, 1.5], [0.8, 0]], V = [], F = [];
    const T0 = [xt, yc]; ST.forEach(([s, wf, hf]) => RG.forEach(([a, b]) => { const hh = b === 1.5 ? 1.5 : b === 0.5 ? 0.55 * H * hf : b === 1 ? H * hf : 0; V.push([T0[0] - f[0] * s * L + r[0] * a * w * wf, T0[1] - f[1] * s * L + r[1] * a * w * wf, hh]); }));
    const keyOf = [sole, key, key, SHIN(), key, key, sole, sole], NR = RG.length;
    for (let i = 0; i + 1 < ST.length; i++) for (let j = 0; j < NR; j++) F.push({ i: [i * NR + j, i * NR + (j + 1) % NR, (i + 1) * NR + (j + 1) % NR, (i + 1) * NR + j], key: j === 3 && ST[i][0] >= 0.55 ? SHIN() : keyOf[j] });
    F.push({ i: RG.map((_, j) => j), key }); F.push({ i: RG.map((_, j) => (ST.length - 1) * NR + j), key });
    return { V, F, c: [xt - f[0] * L * 0.5, yc - f[1] * L * 0.5, H * 0.4], w: 0.9, bias: 0 };
  };
  const SP = [{ y: P0.SHOES[0][1], L: 29, w: 4.4, H: 15 }, { y: P0.SHOES[1][1], L: 24, w: 3.5, H: 9.5 }, { y: P0.SHOES[2][1], L: 17, w: 2.8, H: 6.5 }], parts = [];
  SP.forEach((q, i) => { for (const sd of [-1, 1]) parts.push(mk(4 + 2 * sd * 0.5, q.y + sd * (q.w + 0.6), 180 + sd * 5, q.L, q.w, q.H, i === 2 ? [mix(M.shoe, M.red, 0.35), M.shoeS] : "shoe", "shoeS")); });
  return { svg: render(parts), z: dp([16, 264, 6]), zmin: zmin(parts) };
}
function horse() {
  const pts = [[-4.5, 0], [-3.2, 0], [-2.9, 3.6], [-1.2, 3.6], [-0.9, 0], [0.4, 0], [0.8, 3.6], [2.2, 3.6], [2.5, 0], [3.8, 0], [3.9, 4.4], [3.7, 6], [4.6, 7.4], [5, 9.6], [4.3, 10.6], [4.9, 11.6], [3.7, 11.3], [3.1, 10.2], [2.2, 8], [0.5, 7.6], [-2, 7.8], [-4, 7.2], [-4.8, 5.8], [-4.6, 3.2]];
  const hs = P0.WINDOW.horse, p = extrude(pts, [hs[0] - 1.5, hs[1], hs[2]], Y, Z, 3, "horse", { w: 0.9 }), eye = add3([hs[0] + 1.6, hs[1] + 4.2, hs[2] + 10.4], X, 0.05);
  const sill = box(0, 12, 98, 188, 86, 90, "frame", { kind: "wood", max: 40, w: 1.2 }), e = pr(eye);
  return { svg: render([sill], false) + drawPart(p) + (dp(eye) > NEAR && CC[0] > hs[0] ? `<circle cx="${n(e.x)}" cy="${n(e.y)}" r="${n(0.35 * e.s + 0.3)}" fill="${INK}"/>` : ""), z: dp([4, 176, 95]), zmin: zmin([sill, p]) };
}
function post() {
  const b = box(0, 9, 404, 413, 0, CE, "frame", { kind: "wood", max: 60, w: 1.4 }), fr = b.fr.E, marks = [64, 78, 89, 100, 111, 121, 132];
  const d = marks.map((h, i) => `<path d="M1.4,${h}H7.6" stroke="${mix(M.frame, INK, 0.7)}" stroke-width=".55"/><path d="M1.4,${h - 0.7}H7.6" stroke="${M.logEnd}" stroke-width=".3" opacity=".55"/>${i === marks.length - 1 ? `<rect x="1" y="${h - 0.5}" width="7" height="1.1" fill="${M.logEnd}"/>` : ""}`).join("");
  return { svg: drawPart(b) + decal(fr, 0, 0, d), z: dp([4, 408, 100]), zmin: zmin([b]) };
}


// ---------------------------------------------------------------- hung things: peg rails with coats / hood / hat, dried herb bundles, a small wall cupboard
function pegs(wall) {
  const E_ = wall === "east", rail = E_ ? box(396, 400, 294, 386, 156, 162, "frameS", { w: 1 }) : box(202, 240, 0, 4, 150, 156, "frameS", { w: 1 }), parts = [rail], items = [];
  const along = E_ ? [306, 330, 354, 378] : [208, 221, 234], U = E_ ? Y : X, org = (a, h) => (E_ ? [389.5, a, h] : [a, 5.5, h]);
  for (const a of along) parts.push(E_ ? box(388, 396, a - 1.3, a + 1.3, 154.5, 157.7, "bench", { w: 0.8 }) : box(a - 1.3, a + 1.3, 4, 10.4, 148.5, 151.7, "bench", { w: 0.8 }));
  const hang = (a, pts, key, hOff = 0) => { const o3 = org(a, (E_ ? 158 : 152) + hOff); items.push(extrude(pts, o3, U, Z, 2.4, key, { w: 1.1 })); };
  const dark = (c) => [mix(c, INK, 0.3), mix(c, E.vig, 0.7)];
  if (E_) { hang(306, [[-1.5, 0], [1.5, 0], [10, -5], [13, -30], [12, -62], [-12, -62], [-13, -30], [-10, -5]], dark(M.jug)); hang(354, [[-1, 0], [1, 0], [7, -6], [8, -26], [-8, -26], [-7, -6]], "candleRed"); hang(378, [[-5, 0], [5, 0], [6.5, -1.6], [11, -3.4], [-11, -3.4], [-6.5, -1.6]], dark(M.floorSeam)); }
  else { hang(208, [[-4, 0], [4, 0], [4.6, -26], [-4.6, -26]], "red"); hang(221, [[-5.5, 0], [5.5, 0], [7, -1.6], [11.5, -3.6], [-11.5, -3.6], [-7, -1.6]], dark(M.floorSeam)); }
  return { svg: render([...parts, ...items], true), z: dp(E_ ? [394, 340, 150] : [220, 4, 152]), zmin: zmin(parts) };
}
function cupboard() {
  const b = box(383, 400, 92, 152, 116, 172, "bench", { kind: "wood", w: 1.4 }), top = box(381, 400, 90, 154, 172, 176, "benchS", { w: 1.2 }), f = b.fr.W;
  const d = `<path d="M3,3H57V53H3Z" fill="${M.benchS}" stroke="${INK}" stroke-width=".4"/><path d="M5,5H55V51H5Z" fill="${mix(M.bench, M.table, 0.4)}" stroke="${mix(M.bench, INK, 0.5)}" stroke-width=".3"/><use href="#${SY.heartS}" transform="translate(30 28) scale(2.6)" fill="${M.red}"/><use href="#${SY.heart}" transform="translate(30 28) scale(3.4)" fill="${M.gold}"/><use href="#${SY.twig}" transform="translate(12 28) scale(.9)" fill="${M.fir2}"/><use href="#${SY.twig}" transform="translate(48 28) scale(.9)" fill="${M.fir2}"/><circle cx="54" cy="28" r=".9" fill="${M.gold}"/>`;
  return { svg: render([b, top], false) + decal(f, 0, 0, d), z: dp([392, 122, 144]), zmin: zmin([b, top]) };
}
function herbs() {
  const th = CAM.v.yaw * D2R, r = [-Math.sin(th), Math.cos(th), 0], pos = [[250, 70], [266, 70], [322, 170], [340, 170], [352, 270], [368, 270], [196, 170]], list = [];
  for (const [x, y] of pos) { const P = [x, y, 204]; if (dp(P) < NEAR + 4) continue; let g = `<path d="M0,0V4" stroke="${mix(M.bread, INK, 0.5)}" stroke-width=".35"/>`;
    for (const an of [-26, -13, 0, 13, 26]) g += `<use href="#${SY.twig}" transform="translate(0 -9) rotate(${180 + an} 0 9) scale(.78)" fill="${mix(M.fir2, M.bread, 0.35 + 0.1 * (an & 3) / 3)}"/>`;
    g += `<rect x="-1.5" y="-3.2" width="3" height="1.3" fill="${M.red}" rx=".4"/>`; list.push({ z: dp(P), svg: `<g transform="${aff([x, y, 198], r, Z)}">${g}</g>` }); }
  return { svg: list.sort((a, b) => b.z - a.z).map((q) => q.svg).join(""), z: 400, zmin: 400 };
}

// ---------------------------------------------------------------- the table (turned legs, runner, bowls, jug, bread) and the free chair
function tableSet(o) {
  const Tb = P0.TABLE, cxm = (Tb.x0 + Tb.x1) / 2, th = Tb.h, tcen = [cxm, (Tb.y0 + Tb.y1) / 2, th], dc = dp(tcen);
  const top = box(Tb.x0, Tb.x1, Tb.y0, Tb.y1, th - 4, th, "table", { kind: "wood", max: 80, w: 1.8 }), apron = box(Tb.x0 + 4, Tb.x1 - 4, Tb.y0 + 4, Tb.y1 - 4, th - 12, th - 4, "tableS", { kind: "wood", max: 40, w: 1.2 });
  const legs = [[Tb.x0 + 6, Tb.y0 + 6], [Tb.x1 - 6, Tb.y0 + 6], [Tb.x0 + 6, Tb.y1 - 6], [Tb.x1 - 6, Tb.y1 - 6]].map(([lx, ly]) => {
    const blk = box(lx - 3.4, lx + 3.4, ly - 3.4, ly + 3.4, th - 14, th - 4, "table", { kind: "wood", max: 30, w: 1.2 }), lt = lathe(lx, ly, 0, [[0, 0], [2.4, 0, "tableS"], [3, 1.6, "tableS"], [2.2, 5, "table"], [3.3, 11, "table"], [2.1, 17, "table"], [2.1, 40, "table"], [2.9, 46, "table"], [2.9, 52, "tableS"], [2.4, 57, "table"], [3, th - 14, "table"], [0, th - 14, "table"]], 8, { kind: "wood", max: 30, w: 1.1 });
    let hd = ""; for (const nm of ["S", "E", "W", "N"]) hd += decal(blk.fr[nm], 3.4, 5, `<use href="#${SY.heartS}" fill="${mix(M.table, INK, 0.5)}"/>`, 0.5);
    return { parts: [lt, blk], hd, z: dp([lx, ly, 30]) };
  });
  // runner: a cream cloth 22 cm wide down the table, ends hanging, red stitching that follows it
  const rx0 = cxm - 11, rx1 = cxm + 11, ry0 = Tb.y0 - 3, ry1 = Tb.y1 + 4, rz = th + 0.2, rc = [cxm, 100, rz];
  let rn = quad([[rx0, ry0, rz], [rx1, ry0, rz], [rx1, ry1, rz], [rx0, ry1, rz]], col("runner", rc, Z, "weave", 60), 0.8, mix(M.runner, INK, 0.45));
  if (CC[1] > ry1) rn += quad([[rx0, ry1, rz], [rx1, ry1, rz], [rx1, ry1, rz - 13], [rx0, ry1, rz - 13]], col("runner", [cxm, ry1, rz - 6], Y, "weave", 40), 0.8, mix(M.runner, INK, 0.45));
  if (CC[1] < ry0) rn += quad([[rx0, ry0, rz], [rx1, ry0, rz], [rx1, ry0, rz - 13], [rx0, ry0, rz - 13]], col("runner", [cxm, ry0, rz - 6], [0, -1, 0], "weave", 40), 0.8, mix(M.runner, INK, 0.45));
  const rf = { o: [rx0, ry1, rz], u: X, v: [0, -1, 0], w: 22, h: ry1 - ry0 }, st = [];   // on the cloth: local a across, b along (north)
  if (dp(rc) > NEAR) {
    const rp = (a, b) => [rx0 + a, ry1 - b, rz + 0.05], len = ry1 - ry0, line = (pts) => { let d = ""; pts.forEach((P, i) => { if (dp(P) < NEAR) return; const q = pr(P); d += (i ? "L" : "M") + n(q.x) + "," + n(q.y); }); return d; };
    const seg = (A, B) => { const m = Math.max(2, Math.ceil(Math.hypot(...sub3(B, A)) / 12)); return Array.from({ length: m + 1 }, (_, i) => add3(A, sub3(B, A), i / m)); };
    const rect = (ins) => [...seg(rp(ins, ins), rp(22 - ins, ins)), ...seg(rp(22 - ins, ins), rp(22 - ins, len - ins)), ...seg(rp(22 - ins, len - ins), rp(ins, len - ins)), ...seg(rp(ins, len - ins), rp(ins, ins))];
    const w1 = 0.5 * pr(rc).s;
    st.push(`<path d="${line(rect(2))}" fill="none" stroke="${M.red}" stroke-width="${n(Math.max(0.8, w1))}"/><path d="${line(rect(3.6))}" fill="none" stroke="${M.red}" stroke-width="${n(Math.max(0.6, w1 * 0.6))}" stroke-dasharray="3 2.4"/>`);
    for (let b = 14; b < len - 8; b += 12) st.push(useAt("heartS", rp(11, b), X, [0, -1, 0], 0.5, M.red));
    for (const b of [4.5, len - 4.5]) { const pts = []; for (let a = 2; a <= 20; a += 1) pts.push(rp(a, b + (a % 2 ? 1.1 : 0))); st.push(`<path d="${line(pts)}" fill="none" stroke="${M.red}" stroke-width="${n(Math.max(0.7, w1 * 0.9))}"/>`); }
    for (const [ey, sg] of [[ry1, 1], [ry0, -1]]) { let z = ""; for (let a = 3; a < 20; a += 5) z += `<use href="#${SY.heartS}" transform="translate(${a} 7) scale(.4)" fill="${M.red}"/>`; if (dot3([0, sg, 0], sub3(CC, [cxm, ey, rz - 5])) > 0) st.push(`<g transform="${aff([sg > 0 ? rx0 : rx1, ey + sg * 0.1, rz - 13], sg > 0 ? X : [-1, 0, 0], Z)}">${z}<path d="M0,1.3H22" stroke="${M.red}" stroke-width=".4"/></g>`); }
  }
  // things: four bowls (the bowl at [106, 96] has no spoon), jug, bread on its board
  const bowlP = (bx, by) => lathe(bx, by, th, [[0, 0], [3.4, 0, "bowl"], [5.6, 0.7, "bowl"], [7, 3, "bowlP"], [7.5, 4.4, "bowlP"], [7.7, 5.6, "bowl"], [7, 5.6, "bowl"], [5.4, 1.6, "bowlT", true], [0, 1.6, "bowlT", true]], 12, { w: 1.1 });
  const bowls = P0.BOWLS.map(([bx, by]) => { const b = bowlP(bx, by), porr = poly3(Array.from({ length: 14 }, (_, i) => [bx + Math.cos(i / 14 * 6.283) * 6.1, by + Math.sin(i / 14 * 6.283) * 6.1, th + 4.3])); return { z: dp([bx, by, th]), svg: drawPart(b).replace(/$/, "") + (porr.length > 2 ? `<path d="${Dp(porr)}" fill="${mix(M.bowl, M.bread, 0.5)}" stroke="${mix(M.bowl, INK, 0.5)}" stroke-width=".5"/>` : "") }; });
  // porridge must sit inside the rim, so it is drawn right after the body (the near rim edge is part of the body: re-ink it)
  const spoons = P0.BOWLS.map(([bx, by], i) => { if (i === 3) return ""; const a = (hash(i * 3.3) * 40 - 20) * D2R, c = [bx + 9.5, by + 2, th + 0.25]; if (dp(c) < NEAR) return ""; const mt = aff(c, [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0]);
    return `<g transform="${mt}"><ellipse cx="0" cy="-5.6" rx="1.9" ry="2.6" fill="${mix(M.bench, E.candle, 0.25)}" stroke="${INK}" stroke-width=".3"/><path d="M0,-3.2V6.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M0,-3.2V6.5" stroke="${mix(M.bench, E.candle, 0.25)}" stroke-width=".9" stroke-linecap="round"/></g>`; });
  const jp = P0.JUG, jug = lathe(jp[0], jp[1], th, [[0, 0], [4.3, 0, "jug"], [6, 2.2, "jug"], [6.9, 5.4, "jug"], [7.2, 8.2, "jugP"], [7, 10.6, "jugP"], [6.2, 13.6, "jug"], [4.2, 16.4, "jug"], [3.4, 18.2, "jugP"], [3.3, 20.6, "jugP"], [4.4, 22.6, "jug"], [3.9, 22.8, "jug"], [3, 22.4, "jugT", true], [0, 22.4, "jugT", true]], 12, { w: 1.4 });
  const hdl = [[0, 0, 0], [0.8, 0, 3.4], [1.3, 0, 6.2], [0.4, 0, 9]].map(([dx, , dz], i) => [jp[0] + 6.4 + [0, 3.6, 4.6, 6.5][i] * 0.62, jp[1], th + [17.4, 20, 12.4, 6][i]]);
  const jugOn = dot3(X, sub3(CC, jp)) > 0, jugSvg = (jugOn ? drawPart(jug) + tube([[jp[0] + 5.8, jp[1], th + 17], [jp[0] + 10, jp[1], th + 16], [jp[0] + 11, jp[1], th + 10], [jp[0] + 6.7, jp[1], th + 5.4]], 1.5, "jug") : tube([[jp[0] + 5.8, jp[1], th + 17], [jp[0] + 10, jp[1], th + 16], [jp[0] + 11, jp[1], th + 10], [jp[0] + 6.7, jp[1], th + 5.4]], 1.5, "jug") + drawPart(jug)) + ringDots([jp[0], jp[1]], th + 9.4, 7.15, 12, 0.55, M.jug) + ringDots([jp[0], jp[1]], th + 19.4, 3.4, 8, 0.4, M.jug);
  const bp = P0.BREAD, bd = lathe(bp[0], bp[1], th, [[0, 0], [12, 0, [mix(M.table, E.candle, 0.2), M.tableS]], [13, 1.2, [mix(M.table, E.candle, 0.2), M.tableS]], [13, 2.2, [mix(M.table, E.candle, 0.2), M.tableS]], [0, 2.2, [mix(M.table, E.candle, 0.3), M.tableS]]], 12, { w: 1 });
  const lf = lathe(bp[0], bp[1], th + 2.2, [[0, 0], [6.5, 0, "bread"], [7.6, 1.4, "bread"], [7.8, 3.6, "bread"], [6.8, 5.6, "bread"], [4.6, 7, "bread"], [2, 7.6, "bread"], [0, 7.8, "bread"]], 12, { sx: 1.5, sy: 1, w: 1.2, ph: 0.1 });
  let sl = ""; for (const dx of [-6.5, 0, 6.5]) { const p0 = [bp[0] + dx - 1.6, bp[1] - 2.6, th + 2.2 + 7.1], p1 = [bp[0] + dx + 1.6, bp[1] + 2.6, th + 2.2 + 7.1]; if (dp(p0) > NEAR) { const a = pr(p0), b = pr(p1); sl += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${M.breadS}" stroke-width="${n(1.5 * a.s)}" stroke-linecap="round"/><path d="M${n(a.x + 1)},${n(a.y - 1)}L${n(b.x + 1)},${n(b.y - 1)}" stroke="${mix(M.bread, M.runner, 0.5)}" stroke-width="${n(0.5 * a.s)}" stroke-linecap="round" opacity=".7"/>`; } }
  const thingsFront = [...bowls.map((b) => ({ z: b.z, svg: b.svg })), { z: dp([jp[0], jp[1], th]), svg: jugSvg }, { z: dp([bp[0], bp[1], th]), svg: drawPart(bd) + drawPart(lf) + sl }].sort((a, b) => b.z - a.z).map((q) => q.svg).join("") + spoons.join("");
  // the free chair (Klara's)
  let chairSvg = "", cz = null, chairParts = [];
  if (o.chair !== false) {
    const ch = typeof o.chair === "object" ? o.chair : {}, at = ch.at ?? P0.CHAIR, yaw = (ch.yaw ?? -90) + 90, rot = rotZ(at, yaw), px = at[0] + (ch.pull ?? 0) * 0, cx0 = at[0], cy0 = at[1];
    const L = (x0, x1, y0, y1, h0, h1, key, kk) => box(cx0 + x0, cx0 + x1, cy0 + y0, cy0 + y1, h0, h1, key, { rot, kind: "wood", max: 30, w: 1.2, ...kk });
    chairParts = [L(-17, -13.5, -17, -13.5, 0, 45, "bench"), L(13.5, 17, -17, -13.5, 0, 45, "bench"), L(-17, -13.5, 13.5, 17, 0, 91, "bench"), L(13.5, 17, 13.5, 17, 0, 91, "bench"), L(-18, 18, -18, 18, 42, 46.5, "bench"), L(-13.5, 13.5, 14, 16.5, 56, 62, "benchS"), L(-13.5, 13.5, 13.6, 17, 72, 90, "bench")];
    const bk = chairParts[6].fr.S ?? null; let hd = ""; const f = chairParts[6].fr; for (const nm of ["S", "N"]) hd += decal(f[nm], 13.5, 9, `<use href="#${SY.heartS}" fill="${mix(M.bench, INK, 0.62)}"/>`, 1.5);
    chairSvg = render(chairParts) + hd + grainOn(chairParts[4].fr.T, "u", 5, 8, 0.3, mix(M.bench, INK, 0.5)); cz = dp([cx0, cy0, 40]);
  }
  const far = (z) => z > dc;
  const legsB = legs.filter((l) => far(l.z)), legsF = legs.filter((l) => !far(l.z)), mkLegs = (L) => L.sort((a, b) => b.z - a.z).map((l) => render(l.parts, false) + l.hd).join("");
  const chairBack = cz != null && far(cz);
  const tableBack = mkLegs(legsB) + (chairBack ? chairSvg : ""), tableFront = mkLegs(legsF) + render([apron], false) + drawPart(top) + grainOn(top.fr.T, "v", 14, 3, 0.32, mix(M.table, INK, 0.5)) + rn + st.join("") + thingsFront + (!chairBack ? chairSvg : "");
  return { tableBack, tableFront, parts: [top, ...legs.flatMap((l) => l.parts), ...chairParts], zmin: zmin([top, ...chairParts]) };
}

// ---------------------------------------------------------------- the wall mirror's nail
function nail(mode) {
  const p = P0.WALLMIRROR; let s = ""; const P = [p[0], 1.6, p[2] + 14];
  if (mode === "off") { const pts = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return [p[0] + Math.cos(a) * 28, 0.5, p[2] + Math.sin(a) * 41]; }), q = poly3(pts); if (q.length > 2) s += `<path d="${Dp(q)}" fill="${mix(M.wall, E.candle, 0.14)}" opacity=".5"/>`; }
  if (dp(P) > NEAR && CC[1] > 2) { const q = pr(P); s += `<circle cx="${n(q.x)}" cy="${n(q.y + 0.6 * q.s)}" r="${n(0.9 * q.s + 0.4)}" fill="${E.vig}" opacity=".4"/><circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(0.8 * q.s + 0.3)}" fill="${M.gold}" stroke="${INK}" stroke-width=".5"/>`; }
  return s;
}

// ---------------------------------------------------------------- the light layer (screen space)
const LDK = { 4: 0.22, 3: 0.36, 2: 0.56, 1: 0.6, 0: 0.5, match: 0.72 }, LWM = { 4: 0.08, 3: 0.17, 2: 0.36, 1: 0.3, 0: 0.26, match: 0.4 };
const lvMix = (T2) => { const [a, b, u] = LD.level(); return lerp(T2[a], T2[b], u); };
// where the light of this picture comes from, in screen px: the wreath, its own direction when it is off frame (then the glow enters from that edge), the stove when no candle burns, the frame's own middle for the match
function lightFrom(src) {
  const [a, b, u] = LD.level(), one = (l) => { if (!src && l === "match") return [540, 1080]; const p = src ?? (l === 0 || l === "0" ? F3 : W3), z = dp(p); if (z > NEAR) { const q = pr(p); return [clamp(q.x, -170, 1250), clamp(q.y, 260, 1500)]; }
    const th = CAM.v.yaw * D2R, d = sub3(p, CC); return [-Math.sin(th) * d[0] + Math.cos(th) * d[1] > 0 ? 1250 : -170, 860]; }; const A = one(a), B = one(b); return [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
}
function lightLayer(DO, src) {
  let s = ""; const wq = pr(W3), id1 = LD.uid("rl"), id2 = LD.uid("rl"), id3 = LD.uid("rl"), id4 = LD.uid("rl"), [lx0, ly0] = lightFrom(src); let lx = lx0, ly = ly0;
  const stp = (c, f) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => `<stop offset="${u}" stop-color="${c}" stop-opacity="${n2(f(u))}"/>`).join("");
  // how much of the frame is the open door seen from inside: the night out there is not darkened by the room
  let open = 0; if (CC[0] > 0 && !CUT.includes("front")) { const D = P0.DOOR, q = poly3([[0, D.y0, 0], [0, D.y1, 0], [0, D.y1, D.h], [0, D.y0, D.h]]); if (q.length > 2) { const X2 = q.map((p) => clamp(p[0], 0, 1080)), Y2 = q.map((p) => clamp(p[1], 0, 1920)); open = (Math.max(...X2) - Math.min(...X2)) * (Math.max(...Y2) - Math.min(...Y2)) / (1080 * 1920); } }
  // from the yard the room is only seen through the door: the glow stands just inside its edge, on the side the light comes from
  if (CC[0] < 0 && !CUT.includes("front")) { const D = P0.DOOR, q = poly3([[0, D.y0, 0], [0, D.y1, 0], [0, D.y1, D.h], [0, D.y0, D.h]]), a = Math.min(...q.map((p) => p[0])), b = Math.max(...q.map((p) => p[0])); if (q.length > 2 && b - a > 380) { lx = clamp(lx, a + 40, b - 40); ly = clamp(ly, 700, 1100); } }
  const cx0 = CC[0] === 0 && CUT.includes("front") ? clamp(CAM.v.cx ?? 0, 0, 1080) : 0, cold = clamp(1 - lvMix({ 4: 1, 3: 1, 2: 1, 1: 1, 0: 0, match: 1 }));      // camera in the plane of the wall: the warm light stays in the room's half
  const dk = lvMix(LDK) * (1 - 0.88 * clamp(open * 1.15)), wm = lvMix(LWM) * (1 - 0.8 * clamp(open * 1.15)), off = lx < 0 || lx > 1080, full = `<rect width="1080" height="1920"`;
  s += `<radialGradient id="${id1}" gradientUnits="userSpaceOnUse" cx="${n(lx)}" cy="${n(ly + 60)}" r="${off ? 1560 : 1220}">${stp(E.night, (u) => dk * clamp((u - 0.16) / 0.84) ** 1.15)}</radialGradient>${full} fill="url(#${id1})" style="mix-blend-mode:multiply"/>`;
  if (wm > 0.01) s += `<radialGradient id="${id4}" gradientUnits="userSpaceOnUse" cx="${n(lx)}" cy="${n(ly)}" r="${off ? 1050 : 760}">${stp(mix(E.lampPool, E.ember, 0.7 * cold), (u) => wm * (1 - u) ** 1.5)}</radialGradient><rect x="${n(cx0)}" width="${n(1080 - cx0)}" height="1920" fill="url(#${id4})" style="mix-blend-mode:screen"/>`;
  if (ES > 0 && dp(F3) > NEAR) { const q = pr(F3), r = Math.min(120 * q.s, 560);
    s += `<radialGradient id="${id2}" gradientUnits="userSpaceOnUse" cx="${n(q.x)}" cy="${n(q.y)}" r="${n(r)}">${stp(E.ember, (u) => 0.5 * ES * (1 - u) ** 1.5 * (0.93 + 0.07 * Math.sin(T * 6.1)))}</radialGradient><rect x="${n(q.x - r)}" y="${n(q.y - r)}" width="${n(2 * r)}" height="${n(2 * r)}" fill="url(#${id2})" style="mix-blend-mode:screen"/>`;
 }
  const dq = pr([0, 346, 98]); if (DO > 0 && dp([0, 346, 98]) > NEAR) { const r = 170 * dq.s; s += `<radialGradient id="${id3}" gradientUnits="userSpaceOnUse" cx="${n(dq.x)}" cy="${n(dq.y)}" r="${n(r)}">${stp(E.snowGlow, (u) => 0.14 * DO * (1 - u) ** 1.8)}</radialGradient><rect x="${n(dq.x - r)}" y="${n(dq.y - r)}" width="${n(2 * r)}" height="${n(2 * r)}" fill="url(#${id3})" style="mix-blend-mode:screen"/>`; }
  if (SC > 0.2) s += motes(T, { box: [clamp(wq.x - 330, 0, 780), clamp(wq.y - 520, 100, 1300), clamp(wq.x + 330, 300, 1080), clamp(wq.y + 160, 400, 1700)], n: 14, col: E.candle, a: 0.35 * SC, seed: 5, k: 1.2 });
  return s;
}

// ---------------------------------------------------------------- the room
export function room(view, t = 0, o = {}) {
  const V = typeof view === "string" ? DW.view(view) : view;
  CAM = DW.camera(V); CC = V.C; CUT = V.cut ?? []; NEAR = Math.max(14, o.near ?? 0); T = t; KM = {}; SY = {}; O_DRESS = o.dress !== false;
  const lvl = LD.level(), S4 = { 4: 1, 3: 0.85, 2: 0.62, 1: 0.35, 0: 0, match: 0.3 }; SC = o.lit != null ? S4[o.lit] : lerp(S4[lvl[0]], S4[lvl[1]], lvl[2]); ES = clamp(o.ember ?? 1);
  const DO = clamp(o.doorOpen ?? 0), SI = clamp(o.snowIn ?? 0), inside = CC[0] > 0;
  const vn = (V.name ?? "").replace(/~mirror$/, ""), ppl = o.people ?? Object.keys(DW.SPOTS).filter((k) => { const m = k.match(/(\d+)$/); return m && DW.SHOT_VIEW[+m[1]] === vn; });
  const pd = ppl.map((k) => dp([...DW.SPOTS[k].at, DW.SPOTS[k].h])).filter((d) => d > 0), minPD = pd.length ? Math.min(...pd) - 6 : o.split ?? 80;
  // ---- floor layer
  let fl = symbols() + floor();
  fl += shadow(0, 44, 0, 46, 6, 0.4) + shadow(38, 241, 0, 42, 5, 0.34) + shadow(44, 118, 42, 166, 9, 0.3) + shadow(368, 400, 228, 272, 6, 0.3) + shadow(0, 36, 242, 294, 3, 0.3) + shadow(21, 59, 157, 195, 5, 0.26);
  for (const [lx, ly] of [[50, 48], [112, 48], [50, 160], [112, 160]]) fl += shadow(lx - 3, lx + 3, ly - 3, ly + 3, 3, 0.4);
  fl += floorLight(DO, SI);
  // ---- back: ceiling, walls far to near, beams, furniture far to near
  let back = ceiling(); const wl = Object.entries(WALLS).filter(([, w]) => !CUT.includes(w.cut) && dot3(w.nr, sub3(CC, w.P(0, 0))) > 0).map(([k, w], i) => ({ k, w, i: Object.keys(WALLS).indexOf(k), z: dp(w.P(w.len / 2, 110)) })).sort((a, b) => b.z - a.z);
  for (const q of wl) back += paintWall(q.w, q.i);
  const bm = beams(); let furn = render(bm) + bm.map((b, i) => grainOn(b.fr.S, "u", 3, 7 + i) + grainOn(b.fr.N, "u", 3, 5 + i) + grainOn(b.fr.B, "u", 3, 2 + i)).join("") + nail(o.mirror ?? "wall");
  const items = [[stove, corners(2, 40, 2, 42, 0, 222)], [bench, corners(38, 237, 0, 38, 0, 92)], [() => clock(o.clock ?? [11, 50]), corners(376, 400, 234, 266, 0, 208)], [shelf, corners(88, 192, 462, 480, 124, 150)], [shoes, corners(0, 36, 240, 294, 0, 16)], ...(Math.hypot(CC[0] - 5, CC[1] - 408) > 90 ? [[post, corners(0, 10, 403, 414, 0, 222)]] : []), [() => pegs("east"), corners(386, 400, 292, 388, 90, 162)], [() => pegs("north"), corners(200, 242, 0, 12, 84, 156)], [cupboard, corners(380, 400, 90, 154, 116, 176)], [herbs, corners(190, 375, 60, 280, 170, 206)]];
  if (!CUT.includes("front") && o.sill !== false) items.push([horse, corners(0, 12, 98, 188, 86, 102)]);
  for (let i = items.length - 1; i >= 0; i--) { if (onScr(items[i][1])) items[i] = items[i][0](); else items.splice(i, 1); }
  const tb = CUT.includes("table") || !onScr(corners(40, 122, 38, 180, 0, 100)) ? { tableBack: "", tableFront: "", parts: [], zmin: 1e9 } : tableSet(o), backI = [], frontI = [];
  items.sort((a, b) => b.z - a.z).forEach((it) => (it.zmin < minPD ? frontI : backI).push(it));
  furn += backI.map((i) => i.svg).join(""); const front = frontI.map((i) => i.svg).join("");
  const mid = { tableBack: tb.tableBack, tableFront: tb.tableFront };
  const fo = fl, bo = back + furn, mo = { tableBack: mid.tableBack, tableFront: mid.tableFront, toString() { return this.tableBack + this.tableFront; } };
  const S = P0.STOVE, at = { wreath: at3(P0.WREATH), nail: at3(P0.WALLMIRROR), fire: at3(F3), pot: at3([21, 22, S.h + 8]), clock: at3([392, P0.CLOCKCASE[1], 100]), clockFace: at3([378, P0.CLOCKCASE[1], 163]), gap: at3([P0.SHELF.gap, Y1 - 7, P0.SHELF.h]), horse: at3(P0.WINDOW.horse),
    shoes: P0.SHOES.map(([, y]) => at3([14, y, 5])), jug: at3([...P0.JUG.slice(0, 2), 84]), bread: at3([...P0.BREAD.slice(0, 2), 78]), bowls: P0.BOWLS.map(([x, y]) => at3([x, y, 76])), chair: at3([...(typeof o.chair === "object" && o.chair.at ? o.chair.at : P0.CHAIR), 46]), tableTop: at3([81, 104, 74]),
    stockings: at3([20, 50, 96]), notch: at3([9, 408, 132]), door: at3([0, 346, 98]), window: at3([0, 143, 135]), moonPath: at3([150, 300, 0]), benchSeat: at3([137, 18, 45]), stoveTop: at3([21, 22, S.h]) };
  return { back: bo, floor: fo, mid: mo, front, light: lightLayer(DO, o.lamp), at, cam: CAM, k: (x, y, h = 0) => pr([x, y, h]).s, view: V, inside };
}
