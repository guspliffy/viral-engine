// The Lusca: THE BOAT (B3, 21 Dec 2026): a small 3D boat that tilts, what lies in it, the lantern, the oars, the knife, the anchor line. Slice builders use ONLY this header.
// ============================== USAGE ==============================
//   import { boat, oars, lantern, knife, anchorLine, settle, netHeap, bucket, fish, drawFish, cargo, pole, swing, frame } from "./legend-lusca-boat.mjs";
//   const cam = camera("BOAT-A", { dx: pose.x, dy: pose.y });          // legend-lusca-plan.mjs (an onBoat view follows the boat's x, y, not its tilt)
//   const b = boat(cam, pose, t, o);    pose = { x, y, h, yaw, pitch, roll } as plan.boatPoint (pitch + = bow DOWN, roll + = south side down; settle(pose) raises h until the lowest
//                                       point is a keel deep: for the stood-on-end poses). Works at pitch -80..+80, roll -25..25, from the side, stern, bow, above (HIGH: tiny, k < 25), below (UNDER).
//   draw ORDER:   b.back (far side, floor, thwarts) + b.inside (net heap, bucket, 6 fish, lantern pole + lantern) + oars.back + PEOPLE + oars.front + b.front (near side + near rail over them) ... + b.glow (the lantern's
//                 light: put it in the screen-blend light layer) . People are drawn between: wrap them in b.sit(svg): it cuts them at the hull's bottom line (a stock figure seated on a 24 cm thwart has its feet ~20 cm below
//                 the floor: seat y = at("seatMid").y + person.fig.P.knee * at.k puts the pelvis ON the thwart; the feet stay hidden by the near side except in SPLIT / UNDER).
//   o { light 0..1 (.6: the lantern's level, also warms the wood near it), cargo false (no net / bucket / fish), net, bucket (true | { tip, slide, fish, at }), fish false, fishList [[X, Y, ang]..], lantern false, pole false, mend false,
//       scratch false (the child's fish scratched inside the stern), swing (deg of lantern sway), t (clock for flame, flap) }.  The boat is 4 m: planks, coral stripe, rail, 6 ribs, floor, 3 thwarts, breasthook, cleat,
//   2 oarlocks, lantern pole (all in the boat frame, plan.BOAT numbers); worn paint patches, a mended plank (south side), a wet dark band at the waterline (local Z -3..5), a child's scratched fish inside the stern.
//   b.at(name, a, b) -> { x, y, k } screen px of: seatStern, seatMid, seatBow (seat tops) | gunNear(X), gunFar(X) (rail middle) | cleat | lockN, lockS | lantern (body centre, hangs plumb, swinging) | hook | bowTop |
//        transom (top centre) | floor(X, Y) | keel(X) | wl(X, side) (the waterline at the hull side). k = px per head height at that point. b.near = +1 | -1 (the camera's side of the boat: +1 = south / starboard).
//   b.lean("stern" | "mid" | "bow", f = 0.6) -> deg: the seat's tilt on the screen x f (people lean with the boat: rotate a sitter by it about the seat point). Added S0a, 21 Dec 2026.
//   SPLIT (cam.flat): draws side-on from the south (the near side only, y ignored). Clipped at the near plane: a close camera is safe.
//   oars(cam, pose, u, o = { idle, side "R" | "L" }) -> { back, front, grips: { R, L }, tips: { R, L } } (each { x, y, k }); u 0..1 over 40 f: catch .0-.08 (blade drops in), pull .08-.5, lift .5-.6, return .6-.92 (feathered).
//        R = the starboard oar = the ROWER'S RIGHT hand (he faces the stern); the grips are 18 cm from the handle end. idle: shipped (lying along the thwarts). back = the far oar, front = the near one.
//   lantern(at, t, o = { hook (at("hook")), light, glow false, seed }) -> { body, glow, toString() }; at = b.at("lantern"). boat() already draws it (b.inside + b.glow).
//   knife(k, { sheath }) -> the stock/hold.mjs holdProp spec (k = px per cm; grip = the middle of the handle, blade up at rot 0, turns with the hand). Also on the prop shelf: prop("lusca-knife").
//   anchorLine(cam, pose, t, o = { mode "slack" | "taut" | "cut", to [x, y, h] (world), cutU 0..1 seconds since the cut }) -> svg: cleat -> over the stem -> down; cut: the stub frays, the lower part whips away.
//   fish(list, tilt, t) -> [{ X, Y, ang, flap }] six fish slid to the low end (tilt = pitch deg | [pitch, roll]) and flapping; drawFish(Q, list); netHeap(Q, o), bucket(Q, o) take Q = b.Q (frame(cam, pose)).
// ============================== F1e (21 Dec 2026, the one fix batch) ==============================
//   LAMP { hook [180, 35, 106], body [180, 35, 84] } exported: the pole is 0.9 x the hull's height (54 cm above its foot at Z 58, plan.BOAT.lantern [178, 0, 135] is the OLD place) and its arm reaches 35 cm to the starboard side.
//   lantern(): the halo = ONE smooth round radial gradient, 5 stops, #ffc45e 40 % (at light 0.6) -> 0, 250 px radius at k 150 (R = 1.667 k); o.glow false = none. boat().glow is that circle: screen-blend layer.
//   WOOD (every plank / thwart / rail / floor face): #a8683a inside the lamp's pool (260 cm from the lamp, o.light 0.6 = full), #5a3a4e outside, the same in every mood and view; the moon only shades it. Paint stays mood-driven.
//   b.rim(who = "seatMid" | "seatStern" | "seatBow" | [X, Y, Z]) -> { x, y (the lamp, screen), from, dir (unit, person -> lamp), side (+1 lamp on his right), strength 0..1, w 4, color "#e8a050" }: draw ONE 4 px rim on the lamp side.
//   netHeap(Q, { at [21, 0], len 27, side +1, part "all" | "in" | "over" }): an open diamond mesh draped over the starboard gunwale, folds, 3 fish seen through, corks on the head rope. boat() draws part "in" with the cargo and
//     part "over" (the bit lying over the rail) IN FRONT of the hull; a composer that calls netHeap itself should draw { part: "over" } after b.front too. bucket(Q, { fish 3 }): 3 fish stand head-up out of the mouth.
//   cargo defaults: net at [21, 0] lifted 16, bucket at [137, -24] lifted 22 (= the composer's lift), a spare rope coil on the floor o.coil { at [-48, -22], r 14 } (false = none) = spareCoil(Q, c, t).
//   Low inner-skin faces that lie nearer the camera than the cavity (BOAT-A / B close: the purple wedges at the bottom) are drawn with `inside`, BEHIND the people's legs. SPLIT: the mended plank sits 54 cm (300 px) further aft; o.mendX.
// ============================== NUMBERS (plan.BOAT, boat frame X bow, Y starboard, Z up) ==============================
//   7 stations X -200 / -140 / -70 / 0 / 70 / 140 / 200 (half beam 36 / 56 / 68 / 70 / 66 / 46 / 0, 13 columns between), rail top 45.5 mid and 60 at the bow, keel -15, floor -4, thwarts X -110 / 10 / 120 (top 24),
//   locks (30, +-70, 48), cleat (192, 0, 58), pole foot (178, 0, 58) leaning to the bow, lantern hook (178, 0, 157), lantern body centre 22 cm under the hook. Deterministic (hash, no random, no clock).
import * as LU from "./legend-lusca-look.mjs";
import { BOAT, boatPoint, HH, MOON } from "./legend-lusca-plan.mjs";
import { follow } from "./folklore/stock/life.mjs";
import { rope, coil } from "./legend-lusca-rope.mjs";
const { M, E, mix, hash, lerp, INK } = LU, cl = LU.clamp;

// ---------------------------------------------------------------- tiny maths
const f1 = (v) => Math.round(v * 10) / 10, pd = (P) => (P.length < 3 ? "" : "M" + P.map((p) => f1(p[0]) + "," + f1(p[1])).join("L") + "Z");
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], len3 = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len3(a) || 1));
const cen = (P) => P.reduce((s, p) => add(s, p), [0, 0, 0]).map((v) => v / P.length);
const newell = (P) => { let x = 0, y = 0, z = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); }); return [x, y, z]; };

// ---------------------------------------------------------------- the hull: 7 stations -> 13 columns (Catmull between stations, straight between columns)
// station = [X, half beam, keel Z, gunwale Z]; the cross section of a column: v 0 (keel) .. 1 (gunwale), Z linear in v, Y = hb * (0.16 + 0.84 * (1 - (1 - v)^1.8))
const ST = [[-200, 36, -3, 42], [-140, 56, -10, 42.5], [-70, 68, -14.5, 43], [0, 70, -15, 43.5], [70, 66, -14, 46], [140, 46, -7, 51], [200, 0, 8, 58.5]];
const NC = 13, cr = (a, b, c, d, u) => b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
const COL = Array.from({ length: NC }, (_, j) => {
  const s = j / 2, i = Math.min(5, Math.floor(s)), u = s - i, g = (q) => ST[Math.max(0, Math.min(6, q))], v = (m) => cr(g(i - 1)[m], g(i)[m], g(i + 1)[m], g(i + 2)[m], u);
  return { X: lerp(ST[i][0], ST[i + 1][0], u), hb: j === 12 ? 0 : Math.max(0, v(1)), kz: v(2), gz: v(3) };
});
const rake = (j, v) => (j === 0 ? -9 * v : j === NC - 1 ? -24 * (1 - v) : 0);
const colAt = (X) => { let j = 0; while (j < NC - 2 && COL[j + 1].X < X) j++; const a = COL[j], b = COL[j + 1], u = cl((X - a.X) / (b.X - a.X)); return { X, hb: lerp(a.hb, b.hb, u), kz: lerp(a.kz, b.kz, u), gz: lerp(a.gz, b.gz, u) }; };
const Yv = (c, v) => c.hb * (0.16 + 0.84 * (1 - (1 - v) ** 1.8));
const SF = (c, side, v, inner = 0, rk = 0) => [c.X + rk, side * (inner ? Math.max(0, Yv(c, v) - 2.5) : Yv(c, v)), c.kz + (c.gz - c.kz) * v];
const vAtZ = (c, Z) => cl((Z - c.kz) / (c.gz - c.kz));
// bands of the outer skin: [v0, v1, kind]; plank lap lines are dark bands, the coral stripe sits in the top plank
const OUT = [[0, 0.12, "k"], [0.12, 0.3, "p"], [0.3, 0.318, "l"], [0.318, 0.6, "p"], [0.6, 0.618, "l"], [0.618, 0.71, "p"], [0.71, 0.86, "s"], [0.86, 0.93, "p"], [0.93, 1, "r"]];
const INN = [[0, 0.33, "i"], [0.33, 0.345, "m"], [0.345, 0.66, "i"], [0.66, 0.675, "m"], [0.675, 0.93, "i"], [0.93, 1, "r"]];
const WORN = [[1, -150, 0.66, 13, 0.05], [1, -62, 0.45, 9, 0.04], [1, 128, 0.7, 14, 0.05], [1, 112, 0.26, 10, 0.05], [1, -12, 0.8, 8, 0.03], [-1, -118, 0.45, 12, 0.05], [-1, 35, 0.66, 16, 0.05], [-1, 118, 0.42, 10, 0.04], [-1, -40, 0.24, 9, 0.04]];
const RIBS = [-150, -90, -30, 30, 90, 150];
const LD = (() => { const a = MOON.az * Math.PI / 180, e = MOON.el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; })();

// ---------------------------------------------------------------- the frame: Q = { cam, pose, bp(local->plan), P(local->screen), dep, C, near, ... }
export function frame(cam, pose) {
  const bp = (p) => boatPoint(p, pose), C = cam.C ?? [pose.x ?? 0, 1e6, 0], dep = cam.flat ? (p) => 1e6 - p[1] : (p) => cam.depth(p);
  const pj = (W) => (cam.poly ? cam.poly(W) : W.map((p) => { const q = cam.project(p); return [q.x, q.y]; }));
  const P = (p) => { const q = cam.project(bp(p)); return { x: q.x, y: q.y, s: q.s, k: q.s * HH }; };
  const dN = dep(bp([0, -70, 24])), dS = dep(bp([0, 70, 24])), near = cam.flat ? 1 : dS <= dN ? 1 : -1;
  return { cam, pose, bp, P, pj, dep, C, near, dCav: dep(bp([0, 0, 24])), flat: !!cam.flat };
}
export function boat(cam, pose = {}, t = 0, o = {}) {
  const Q = frame(cam, pose), { bp, P, pj, dep, C, near } = Q, lamp = o.light ?? 0.6, LPw = bp(LAMP.body), Lb = [], Lf = [], Li = [];   // Li: the low inner-skin wedges that lie nearer the camera than the cavity (BOAT-A / B close): drawn with `inside`, BEHIND the people's legs (F1e)
  const tone = (wn, wc, dark, lit, warm, j = 0) => {
    const lam = cl(dot(wn, LD) * 0.45 + 0.74 + j); let c = mix(dark, lit, lam);
    if (lit === M.plank || lit === M.plankLit) {   // wood: #a8683a inside the lamp's pool, #5a3a4e outside, the same in every mood and view (the moon only shades it a little)
      const pool = lamp > 0 ? cl(1 - len3(sub(LPw, wc)) / POOL_R) ** 0.8 * cl(lamp / 0.6) : 0, w0 = mix(WOOD_OUT, WOOD_POOL, pool);
      return mix(mix(w0, INK, 0.34), mix(w0, E.lanternCore, 0.12 + 0.12 * pool), cl((lam - 0.2) * 1.3));
    }
    if (lamp > 0) { const dv = sub(LPw, wc), dl = len3(dv) || 1, g = cl(1 - dl / 300) * lamp * cl(dot(wn, dv) / dl * 0.6 + 0.4); c = mix(c, warm, g * 0.55); }
    return c;
  };
  // one face: pts local, a = { or: +1 outward from the axis | -1 toward it | 0 two sided, nv, tone: [dark, lit, warm], fill, L: "b" | "f" | auto, bias, st, sw, op, j }
  function F(pts, a = {}) {
    const c = cen(pts), wc = bp(c), or = a.or ?? 1; let nl = unit(newell(pts));
    const ref = a.nv ?? sub(c, [Math.max(-120, Math.min(120, c[0])), 0, 22]);
    if (or !== 0 && dot(nl, ref) * or < 0) nl = mul(nl, -1);
    const wn = sub(bp(add(c, nl)), wc);
    if (or !== 0 && dot(wn, sub(C, wc)) <= 0) return null;
    const fill = a.tone ? tone(wn, wc, a.tone[0], a.tone[1], a.tone[2] ?? E.lantern, a.j ?? 0) : a.fill, S = pj(pts.map(bp)); if (S.length < 3) return null;
    const d = dep(wc) - (a.bias ?? 0); let L = a.L ?? (d < Q.dCav ? "f" : "b"); const st = a.st ?? fill;
    if (L === "f" && or === -1 && c[2] < 36) L = "i";
    (L === "f" ? Lf : L === "i" ? Li : Lb).push({ d, s: `<path d="${pd(S)}" fill="${fill}"${a.op ? ` opacity="${a.op}"` : ""} stroke="${st}" stroke-width="${a.sw ?? 0.7}" stroke-linejoin="round"/>` + (a.after ?? "") });
    return { wn, wc, d, L };
  }
  const item = (L, d, s) => (L === "f" ? Lf : Lb).push({ d, s });
  const box = (x0, x1, y0, y1, z0, z1, col, a = {}) => {
    const q = (X, Y, Z) => [X, Y, Z], c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const fs = [[[4, 5, 6, 7], [0, 0, 1]], [[0, 1, 5, 4], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[1, 2, 6, 5], [1, 0, 0]], [[3, 0, 4, 7], [-1, 0, 0]]];
    for (const [ix, nv] of fs) F(ix.map((i) => c[i]), { nv, tone: col, ...a });
  };
  // edge-subdivided parametric polygon on the skin: pts [[X, v]...]; side +1 / -1; inner 0 / 1
  const onSkin = (side, inner, pq, k = 3) => { const out = []; pq.forEach((p, i) => { const q = pq[(i + 1) % pq.length]; for (let s = 0; s < k; s++) { const X = lerp(p[0], q[0], s / k), v = lerp(p[1], q[1], s / k), c = colAt(X), r = SF(c, side, v, inner); r[2] += 0; out.push(inner ? r : r); } }); return out; };
  const T = (dk, lt) => [dk, lt, E.lantern];

  // ---- outer skin: bands x columns x sides
  for (const side of [1, -1]) {
    OUT.forEach(([v0, v1, kind], bi) => {
      for (let j = 0; j < NC - 1; j++) {
        const a = COL[j], b = COL[j + 1], pts = [SF(a, side, v0, 0, rake(j, v0)), SF(b, side, v0, 0, rake(j + 1, v0)), SF(b, side, v1, 0, rake(j + 1, v1)), SF(a, side, v1, 0, rake(j, v1))];
        const jit = (hash(j * 7 + bi * 3 + side) - 0.5) * 0.12;
        if (kind === "p" || kind === "k") F(pts, { tone: T(M.hullD, M.hull), j: jit + (kind === "k" ? -0.12 : 0) });
        else if (kind === "s") F(pts, { tone: T(M.stripeD, M.stripe), j: jit });
        else if (kind === "l") F(pts, { fill: mix(M.hullD, INK, 0.45) });
        else F(pts, { tone: T(M.plankD, M.plank), j: jit });   // rail edge
      }
    });
  }
  for (let j = 0; j < NC - 1; j++) { const a = COL[j], b = COL[j + 1]; F([SF(a, -1, 0, 0, rake(j, 0)), SF(b, -1, 0, 0, rake(j + 1, 0)), SF(b, 1, 0, 0, rake(j + 1, 0)), SF(a, 1, 0, 0, rake(j, 0))], { nv: [0, 0, -1], tone: T(M.hullD, M.hull), j: -0.2 }); }   // the flat keel strip
  // transom, outside (a flat plane; the bands cross the whole beam)
  const c0 = COL[0];
  OUT.forEach(([v0, v1, kind], bi) => {
    const pts = [SF(c0, -1, v0, 0, rake(0, v0)), SF(c0, 1, v0, 0, rake(0, v0)), SF(c0, 1, v1, 0, rake(0, v1)), SF(c0, -1, v1, 0, rake(0, v1))];
    F(pts, { nv: [-1, 0, 0], tone: kind === "s" ? T(M.stripeD, M.stripe) : kind === "r" ? T(M.plankD, M.plank) : kind === "l" ? [mix(M.hullD, INK, 0.45), mix(M.hullD, INK, 0.45)] : T(M.hullD, M.hull), j: (hash(bi) - 0.5) * 0.1 });
  });
  // transom, inside (warm wood) + the scratched fish
  let tIn = null;
  INN.forEach(([v0, v1, kind], bi) => {
    const k = (v) => lerp(0, 1, v), mk = (side, v) => { const r = SF(c0, side, v, 1, rake(0, v) + 4); return r; };
    const r = F([mk(-1, v0), mk(1, v0), mk(1, v1), mk(-1, v1)], { nv: [1, 0, 0], or: 1, tone: kind === "m" ? [M.plankD, M.plankD] : T(M.plankD, M.plank), j: (hash(bi + 5) - 0.5) * 0.12, L: "b" });
    if (r) tIn = r;
  });
  if (tIn && o.scratch !== false) {   // a child's fish, scratched into the wood inside the stern: Y -18, Z 24.6
    const w = (y, z) => bp([-200 - 9 * cl((z + 3) / 45) + 4.2, y, z]), pts = [[-26, 26], [-23, 28.2], [-18.5, 28.9], [-13, 28.2], [-10.5, 26.2], [-13, 24.4], [-18.5, 23.6], [-23, 24.6], [-26, 26], [-29, 28.2], [-29, 23.8], [-26, 26]], pr = pts.map(([y, z]) => w(y, z)), q0 = cam.project(pr[0]), sw = Math.max(0.9, q0.s * 0.5);
    const S = pj(pr); if (S.length === pr.length) item("b", tIn.d - 0.2, `<path d="M${S.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${mix(M.plankLit, M.hull, 0.5)}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><circle cx="${f1(S[2][0])}" cy="${f1(S[2][1])}" r="${f1(sw * 0.7)}" fill="${INK}"/>`);
  }
  // ---- inner skin (warm wood) + ribs
  for (const side of [1, -1]) {
    INN.forEach(([v0, v1, kind], bi) => {
      for (let j = 0; j < NC - 1; j++) {
        const a = COL[j], b = COL[j + 1], pts = [SF(a, side, v0, 1, rake(j, v0)), SF(b, side, v0, 1, rake(j + 1, v0)), SF(b, side, v1, 1, rake(j + 1, v1)), SF(a, side, v1, 1, rake(j, v1))];
        F(pts, { or: -1, tone: kind === "m" ? [mix(M.plankD, INK, 0.4), M.plankD] : kind === "r" ? T(M.plankD, M.plank) : T(M.plankD, M.plank), j: (hash(j * 5 + bi + side * 9) - 0.5) * 0.14 + (kind === "i" ? 0.05 : 0) });
      }
    });
    for (const X of RIBS) F(onSkin(side, 1, [[X - 4, 0.04], [X + 4, 0.04], [X + 4, 0.93], [X - 4, 0.93]]), { or: -1, bias: 0.3, tone: [mix(M.plankD, INK, 0.3), M.plankD], st: mix(M.plankD, INK, 0.5), sw: 0.6 });
  }
  // ---- the rail (gunwale cap) and the transom cap
  for (const side of [1, -1]) for (let j = 0; j < NC - 1; j++) {
    const a = COL[j], b = COL[j + 1], z = (c) => c.gz + 1.5, y = (c, w) => side * Math.max(0, c.hb + w);
    F([[a.X + rake(j, 1), y(a, 1), z(a)], [b.X + rake(j + 1, 1), y(b, 1), z(b)], [b.X + rake(j + 1, 1), y(b, -4.5), z(b)], [a.X + rake(j, 1), y(a, -4.5), z(a)]], { or: 1, nv: [0, 0, 1], tone: T(M.plankD, M.plankLit), j: (hash(j + 40 + side) - 0.5) * 0.1 });
  }
  F([[-209, -c0.hb - 1, c0.gz + 1.5], [-209, c0.hb + 1, c0.gz + 1.5], [-203, c0.hb + 1, c0.gz + 1.5], [-203, -c0.hb - 1, c0.gz + 1.5]], { or: 1, nv: [0, 0, 1], tone: T(M.plankD, M.plankLit) });
  // ---- decals: worn paint, the mended plank, the wet band
  WORN.forEach(([side, X, v, rx, rv], i) => {
    const pq = Array.from({ length: 9 }, (_, q) => { const an = q / 9 * Math.PI * 2, r = 1 + (hash(i * 13 + q) - 0.5) * 0.45; return [X + Math.cos(an) * rx * r, cl(v + Math.sin(an) * rv * r, 0.13, 0.69)]; });
    F(onSkin(side, 0, pq, 1), { bias: 0.4, tone: [M.plankD, M.plank], op: 0.92, sw: 0.4 });
    F(onSkin(side, 0, pq.map(([x, vv], q) => [X + (x - X) * 0.5 + rx * 0.15, v + (vv - v) * 0.4 + rv * 0.2]), 1), { bias: 0.5, tone: [M.plank, M.plankLit], op: 0.7, sw: 0.3 });
  });
  if (o.mend !== false) {
    const m0 = o.mendX ?? (cam.flat ? -39 : 15), pq = [[m0, 0.322], [m0 + 90, 0.322], [m0 + 90, 0.598], [m0, 0.598]], r = F(onSkin(1, 0, pq, 2), { bias: 0.6, tone: [mix(M.plankD, M.hull, 0.3), mix(M.plankLit, M.hull, 0.45)], st: INK, sw: 0.9 });
    if (r) for (const X of [m0 + 5, m0 + 85]) for (const v of [0.36, 0.46, 0.56]) { const c = colAt(X), s = P(SF(c, 1, v)); item(r.L, r.d - 0.7, `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(0.7, s.s * 0.6))}" fill="${INK}" opacity=".8"/>`); }
  }
  for (const side of [1, -1]) for (let j = 0; j < NC - 1; j++) {
    const a = COL[j], b = COL[j + 1], va = (c) => [vAtZ(c, -3), vAtZ(c, 5)];
    F([SF(a, side, va(a)[0], 0, rake(j, 0.2)), SF(b, side, va(b)[0], 0, rake(j + 1, 0.2)), SF(b, side, va(b)[1], 0, rake(j + 1, 0.2)), SF(a, side, va(a)[1], 0, rake(j, 0.2))], { bias: 0.8, fill: M.underMid, op: 0.42, sw: 0.3 });
  }
  // ---- floor, thwarts, breasthook, cleat, oarlocks
  {
    const zf = (c) => Math.max(-4, c.kz + 0.5), hf = (c) => Math.max(0, Yv(c, vAtZ(c, zf(c))) - 2.5), top = [], bot = [];
    COL.forEach((c, j) => { top.push([c.X + rake(j, 0), -hf(c), zf(c)]); bot.push([c.X + rake(j, 0), hf(c), zf(c)]); });
    const poly = top.concat(bot.reverse()), wc = bp([0, 0, -4]), W = poly.map(bp), nW = sub(bp([0, 0, 0]), bp([0, 0, -1]));
    if (dot(nW, sub(C, wc)) > 0 || o.floorBoth) {
      const S = pj(W); let s = S.length > 2 ? `<path d="${pd(S)}" fill="${mix(M.plankD, M.plank, 0.55)}" stroke="${INK}" stroke-width=".8"/>` : "";
      for (let q = 1; q < 6; q++) { const u = q / 6, ln = COL.map((c, j) => bp([c.X + rake(j, 0), lerp(-hf(c), hf(c), u), zf(c)])), L = pj(ln); if (L.length === ln.length) s += `<path d="M${L.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${mix(M.plankD, INK, 0.35)}" stroke-width="1.1" opacity=".75"/>`; }
      s += `<path d="${pd(pj(poly.slice(0, 13).concat(poly.slice(13)).map(bp)))}" fill="${mix(M.plankD, INK, 0.5)}" opacity=".18"/>`;
      item("b", 1e9, s);   // first
    }
    BOAT.thwarts.forEach((X) => { const c = colAt(X), v = vAtZ(c, 24), y = Math.max(0, Yv(c, v) - 2.5); box(X - 13, X + 13, -y, y, 21, 24, T(M.plankD, M.plankLit), { L: "b", sw: 0.7 }); });
    // breasthook (a triangle of wood across the stem) + cleat + the pole's foot block
    const ci = colAt(162), zy = (c) => c.gz + 0.5, yi = Math.max(0, Yv(ci, 1) - 3);
    F([[197, 0, colAt(197).gz + 0.5], [162, -yi, zy(ci)], [162, yi, zy(ci)]], { or: 0, tone: T(M.plankD, M.plankLit), L: "b", st: INK, sw: 0.8 });
    box(186, 198, -3.5, 3.5, 57.4, 60.4, [mix(M.plankD, INK, 0.2), M.plank], { L: "b" });
    for (const side of [1, -1]) { const ly = side * 70; box(26, 34, ly - 3, ly + 3, 46, 47.5, [mix(M.plankD, INK, 0.4), mix(M.hullD, INK, 0.2)]); box(26.2, 27.8, ly - 0.8, ly + 0.8, 47.5, 52, [INK, M.hullD]); box(32.2, 33.8, ly - 0.8, ly + 0.8, 47.5, 52, [INK, M.hullD]); }
  }
  const sw = swing(pose, t, o), cW = add(bp(HOOK), mul([Math.sin(sw[0]), Math.sin(sw[1]), -Math.cos(sw[0]) * Math.cos(sw[1])], 22));
  const sort = (L) => L.sort((a, b) => b.d - a.d).map((q) => q.s).join("");
  const sp = (p) => { const q = P(p); return { x: q.x, y: q.y, k: q.k }; };
  const at = (name, a = 0, b = 0) => {
    switch (name) {
      case "seatStern": return sp([BOAT.thwarts[0], 0, BOAT.seat]); case "seatMid": return sp([BOAT.thwarts[1], 0, BOAT.seat]); case "seatBow": return sp([BOAT.thwarts[2], 0, BOAT.seat]);
      case "gunNear": case "gunFar": { const c = colAt(a); return sp([a, (name === "gunNear" ? near : -near) * (c.hb - 1.8), c.gz + 1.5]); }
      case "cleat": return sp(BOAT.cleat); case "lockN": return sp([BOAT.lock[0], -BOAT.lock[1], BOAT.lock[2]]); case "lockS": return sp(BOAT.lock);
      case "bowTop": return sp([200, 0, 60]); case "transom": return sp([-206, 0, c0.gz + 1.5]); case "floor": return sp([a, b, -4]);
      case "hook": return sp(HOOK); case "lantern": { const q = cam.project(cW); return { x: q.x, y: q.y, k: q.s * HH }; }
      case "keel": return sp([a, 0, colAt(a).kz]); case "wl": return sp([a, (b || 1) * (colAt(a).hb * 0.78), 0]);
      default: throw new Error(`boat.at: no point "${name}"`);
    }
  };
  const hp = at("hook"), lt = lantern(at("lantern"), t, { hook: hp, light: lamp, seed: o.seed });
  if (o.cargo !== false && o.net !== false) { const nt = typeof o.net === "object" ? o.net : {}, nx = (nt.at ?? [21, 0])[0]; item("f", dep(bp([nx, 72, 45])) - 30, netHeap(liftQ(Q, nt.up ?? 16), { at: nt.at ?? [21, 0], ...nt, part: "over" })); }   // the part over the gunwale lies on the hull, in front
  const inside = sort(Li) + (o.cargo === false ? "" : cargo(Q, { ...o, netPart: "in" }, t)) + (o.pole === false ? "" : pole(Q)) + (o.lantern === false ? "" : lt.body);
  // sit(svg): people drawn between back and front, cut at the hull's bottom line (a seated stock figure's feet are ~20 cm lower than the boat's floor: they never show under the keel)
  const hp2 = []; COL.forEach((c, j) => { for (const sd of [1, -1]) for (const v of [0, 0.33, 0.66, 1]) { const q = P(SF(c, sd, v, 0, rake(j, v))); hp2.push([q.x, q.y]); } });
  const x0 = Math.min(...hp2.map((p) => p[0])), x1 = Math.max(...hp2.map((p) => p[0])), NB = 28, env = Array.from({ length: NB }, () => -1e9);
  hp2.forEach(([x, y]) => { const i = Math.min(NB - 1, Math.floor((x - x0) / (x1 - x0 + 1e-6) * NB)); env[i] = Math.max(env[i], y); });
  const fill = env.map((y, i) => Math.max(y, Math.min(Math.max(...env.slice(0, i + 1)), Math.max(...env.slice(i)))));   // seen from the stern a bin may hold only high points: such a notch cut a wedge out of the boy's shirt (21 Dec)
  const ep = fill.map((y, i) => [lerp(x0, x1, (i + 0.5) / NB), y]).filter((p) => p[1] > -1e8), cid = LU.uid("sit");
  const clipD = ep.length ? pd([[-9000, -9000], [-9000, ep[0][1]], ...ep, [9000, ep[ep.length - 1][1]], [9000, -9000]]) : "";
  const sit = (svg) => `<clipPath id="${cid}"><path d="${clipD}"/></clipPath><g clip-path="url(#${cid})">${svg}</g>`;
  // lean(name, f = 0.6) -> deg (+ = clockwise on the screen): the sitters lean WITH the boat (shots 5, 20): f x the screen angle between the boat's up and the world's up at the seat
  // ("stern" | "mid" | "bow" thwart). In a side view that is f x the pitch; from the stern, f x the roll. The pivot is the seat point at("seatMid") etc.: the seat stays on the board, the feet go with the body (hidden by the hull).
  const lean = (name, f = 0.6) => {
    if (cam.flat) return 0; const X = BOAT.thwarts[{ stern: 0, mid: 1, bow: 2 }[name]], p0 = bp([X, 0, BOAT.seat]), a = cam.project(p0), c = cam.project(bp([X, 0, BOAT.seat + 40])), w = cam.project([p0[0], p0[1], p0[2] + 40]);
    const ang = (u, v) => Math.atan2(v.x - u.x, -(v.y - u.y)) * 180 / Math.PI; let d = ang(a, c) - ang(a, w); if (d > 180) d -= 360; if (d < -180) d += 360; return f * d;
  };
  // rim(who = "seatMid" | "seatStern" | "seatBow" | [X, Y, Z] boat-local) -> { x, y: the lamp on the screen, from: the person's point, dir: unit screen vector person -> lamp, side: +1 lamp right of him / -1 left,
  //   strength 0..1 (fades with the distance, 0 when the lantern is off), w: 4, color "#e8a050" }: the composer draws ONE 4 px rim of that colour on the lamp side of a person (F1e, DC 12).
  const rim = (who = "seatMid") => { const lp = at("lantern"), pp = typeof who === "string" ? at(who) : sp(who), wp = typeof who === "string" ? bp([BOAT.thwarts[{ seatStern: 0, seatMid: 1, seatBow: 2 }[who]], 0, BOAT.seat + 30]) : bp(who);
    const dx = lp.x - pp.x, dy = lp.y - pp.y, L2 = Math.hypot(dx, dy) || 1, d = len3(sub(LPw, wp));
    return { x: lp.x, y: lp.y, from: { x: pp.x, y: pp.y }, dir: [dx / L2, dy / L2], side: dx >= 0 ? 1 : -1, strength: o.lantern === false ? 0 : cl(1 - d / 330) * cl(lamp / 0.6), w: 4, color: "#e8a050" }; };
  return { back: sort(Lb), inside, front: sort(Lf), glow: o.lantern === false ? "" : lt.glow, at, sit, lean, rim, Q, near };
}
// the lamp (F1e, 21 Dec 2026): the pole stands 0.9 x the hull's height above the rail (0.9 x 60 = 54 cm above its foot at Z 58) and its arm reaches 35 cm to the STARBOARD side (+Y, the camera's
// side in every boat view), so no head covers it; the body hangs 22 cm under the hook. plan.BOAT.lantern [178, 0, 135] is the OLD place: use b.at("lantern") or LAMP.
export const LAMP = { hook: [180, 35, 106], body: [180, 35, 84] };
const HOOK = LAMP.hook;
const WOOD_POOL = "#a8683a", WOOD_OUT = "#5a3a4e", POOL_R = 260;   // wood in the lamp's pool / outside it: ONE rule, any mood, any view
// sit the boat on the water: raise pose.h until the lowest point of the hull is a keel (15 cm) deep (for the stood-on-end poses)
export function settle(pose) {
  const q = frame({ project: () => ({ x: 0, y: 0, s: 1 }), depth: () => 1 }, { ...pose, h: 0 }); let lo = 1e9;
  for (const p of [[-209, 0, -3], [-209, 36, 42], [-209, -36, 42], [176, 0, 8], [200, 0, 58], [0, 0, -15], [0, 70, 43], [0, -70, 43]]) lo = Math.min(lo, q.bp(p)[2]);
  return { ...pose, h: (pose.h ?? 0) - 15 - lo + (Math.abs(pose.pitch ?? 0) < 20 ? 15 : 0) };
}
export function swing(pose, t, o = {}) {
  const A = o.swing ?? 1.2 + 0.18 * Math.abs(pose.roll ?? 0) + 0.1 * Math.abs(pose.pitch ?? 0), g = (tt) => [A * Math.sin(tt * 2.2) + 0.4 * A * Math.sin(tt * 3.7 + 1), 0.6 * A * Math.sin(tt * 1.9 + 2)];
  return follow(g, t, { hz: 1.4, damp: 0.35 }).map((v) => v * Math.PI / 180);
}

// ---------------------------------------------------------------- helpers for the props
const hull2 = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr2 = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr2(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr2(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
const line2 = (P, col, w, op = 1) => (P.length > 1 ? `<path d="M${P.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>` : "");
// the visible runs of a polyline of [screen point, visible] pairs
const rl = (A, col, w, op = 1) => runs(A).map((r) => line2(r, col, w, op)).join("");
const runs = (A) => { const R = []; let c = []; for (const [p, v] of A) { if (v) c.push(p); else { if (c.length > 1) R.push(c); c = []; } } if (c.length > 1) R.push(c); return R; };
// an ellipsoid in the boat frame: c centre, r radii -> { sil (screen hull), at(th, ph) -> [pt, visible] }
function ellipsoid(Q, c, r) {
  const at = (th, ph) => { const l = [c[0] + r[0] * Math.cos(ph) * Math.cos(th), c[1] + r[1] * Math.cos(ph) * Math.sin(th), c[2] + r[2] * Math.sin(ph)], nl = [(l[0] - c[0]) / r[0] ** 2, (l[1] - c[1]) / r[1] ** 2, (l[2] - c[2]) / r[2] ** 2], w = Q.bp(l), nw = sub(Q.bp(add(l, unit(nl))), w), q = Q.P(l);
    return [[q.x, q.y], dot(nw, sub(Q.C, w)) > 0, q.s]; };
  const pts = []; for (let i = 0; i < 16; i++) for (let j = -3; j <= 3; j++) pts.push(at(i / 16 * Math.PI * 2, j / 3 * 1.45)[0]);
  return { sil: hull2(pts), at };
}
// ---- the net heap (cork floats on the head rope): o.at [X, Y] (default 126, 0), the tilt makes it slump a little to the low end
export function netHeap(Q, o = {}) {   // F1e: a loose net, one open diamond mesh heaped on the thwart and draped over the starboard gunwale (key-I1): folds, 3 fish seen through it, corks on the head rope
  const [cx, cy] = o.at ?? [126, 0], sd = o.side ?? 1, sx = cl(((Q.pose.pitch ?? 0) / 40), -1, 1) * 5, hl = o.len ?? 27, NU = 12, NV = 15, up = len3(sub(Q.bp([0, 0, 0]), frame(Q.cam, Q.pose).bp([0, 0, 0])));   // up = the cm the composer lifted Q (lift())
  const G = []; let fishS = "";
  for (let i = 0; i <= NU; i++) {
    const du = i / NU * 2 - 1, X = cx + sx + du * hl, c = colAt(cl(X, -150, 195)), rail = c.gz, hb = c.hb, slump = 12 * du * du, col = [];
    const key = [[-cy - 18, 30], [-cy - 8, rail + 3], [cy + 6, rail + 9 - slump * 0.3], [hb * 0.55, rail + 6.5 - slump * 0.5], [hb - 3.5, rail + 2.2], [hb + 1.2, rail - 0.8], [hb + 3.2, rail - 5], [hb + 4.6, rail - 11]];
    for (let j = 0; j <= NV; j++) {
      const v = j / NV * (key.length - 1), q = Math.min(key.length - 2, Math.floor(v)), u = v - q, g = (m, z) => key[Math.max(0, Math.min(key.length - 1, z))][m];
      let Y = cr(g(0, q - 1), g(0, q), g(0, q + 1), g(0, q + 2), u), Z = cr(g(1, q - 1), g(1, q), g(1, q + 1), g(1, q + 2), u);
      const fo = Math.sin(X * 0.33 + j * 0.62 + hash(i + 5) * 2) * (j < NV * 0.7 ? 1.8 : 0.9);   // the folds
      Z += fo - slump * (j < NV * 0.5 ? 0.6 : 0.15); Y += Math.cos(X * 0.27 + j * 0.45) * 1.6;
      col.push(Q.P([X, sd * Y, Z - up]));
    }
    G.push(col);
  }
  const s0 = G[NU >> 1][NV >> 1].s, W = Math.max(0.9, s0 * 0.5), JS = 9, part = o.part ?? "all", j0 = part === "over" ? JS - 1 : 0, j1 = part === "in" ? JS + 1 : NV;   // part: "in" (the heap, drawn with the cargo) | "over" (what lies over the gunwale, drawn in front of the hull) | "all"
  const at3 = (i, j) => [G[i][j].x, G[i][j].y], per = [];
  for (let i = 0; i <= NU; i++) per.push(at3(i, j0)); for (let j = j0 + 1; j <= j1; j++) per.push(at3(NU, j)); for (let i = NU - 1; i >= 0; i--) per.push(at3(i, j1)); for (let j = j1 - 1; j > j0; j--) per.push(at3(0, j));
  // fish seen through the mesh (lying on the heap)
  const FZ = (X, Y, Z, an, i) => drawFish(Q, [{ X, Y, ang: an, flap: 0.12 * Math.sin(i), i }], { z: Z - up });
  const rail0 = colAt(cl(cx, -150, 195)).gz;
  if (part !== "over") fishS = FZ(cx - 10 + sx, -sd * 6, rail0 + 2.6, 0.5, 1) + FZ(cx + 7 + sx, sd * 4, rail0 + 4.4, -0.35, 2) + FZ(cx + 1 + sx, -sd * 14, rail0 + 0.6, 2.6, 3);
  let m = `<path d="${pd(per)}" fill="${mix(M.net, INK, 0.7)}" opacity=".4" stroke="none"/>`;
  const diag = (fam) => { let t1 = "", t2 = ""; for (let c = -NV; c <= NU; c++) { const pts = []; for (let i = 0; i <= NU; i++) { const j = fam > 0 ? i + c : NV - (i + c); if (j >= j0 && j <= j1) pts.push(at3(i, j)); } if (pts.length > 1) { const d = "M" + pts.map((p) => f1(p[0]) + "," + f1(p[1])).join("L"); t1 += d; t2 += d; } } return t1; };
  const lines = diag(1) + diag(-1);
  m += `<path d="${lines}" fill="none" stroke="${mix(M.net, INK, 0.62)}" stroke-width="${f1(W * 2.5)}" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/><path d="${lines}" fill="none" stroke="${mix(M.net, E.glint, 0.12)}" stroke-width="${f1(W)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // the head rope (the row on the rail) + corks on it, the floats hang a little lower on the outside
  const jr = Math.round(NV * 0.72), hr = G.map((c) => [c[jr].x, c[jr].y]);
  if (part !== "in") m += `<path d="M${hr.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${INK}" stroke-width="${f1(W * 2.6)}" stroke-linecap="round"/><path d="M${hr.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${mix(M.net, M.hullD, 0.25)}" stroke-width="${f1(W * 1.4)}" stroke-linecap="round"/>`;
  if (part !== "in") for (const i of [1, 3, 5, 7, 9, 11]) { const p = G[i][jr]; m += `<ellipse cx="${f1(p.x)}" cy="${f1(p.y + s0 * 0.8)}" rx="${f1(s0 * 3)}" ry="${f1(s0 * 2.3)}" fill="${M.cork}" stroke="${INK}" stroke-width="${f1(Math.max(0.8, s0 * 0.5))}" transform="rotate(${f1((hash(i) - 0.5) * 24)} ${f1(p.x)} ${f1(p.y)})"/><ellipse cx="${f1(p.x - s0)}" cy="${f1(p.y)}" rx="${f1(s0 * 1.1)}" ry="${f1(s0 * 0.7)}" fill="${mix(M.cork, E.glint, 0.4)}" opacity=".7"/>`; }
  return fishS + m;
}
// ---- the bucket: o.at [X, Y] (default 68, -24), o.tip deg (tips toward +X), o.slide cm, o.fish n pushes out of the mouth
export function bucket(Q, o = {}) {
  const [bx, by] = o.at ?? [68, -24], tip = (o.tip ?? 0) * Math.PI / 180, ax = [Math.sin(tip), 0, Math.cos(tip)], ux = [Math.cos(tip), 0, -Math.sin(tip)], b0 = [bx + (o.slide ?? 0), by, -4 + 11 * Math.sin(Math.abs(tip))];
  const ring = (h, r, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return add(add(b0, mul(ax, h)), add(mul(ux, Math.cos(a) * r), [0, Math.sin(a) * r, 0])); });
  const top = ring(26, 15), bot = ring(0, 11), T = top.map(Q.P), B = bot.map(Q.P), sil = hull2(T.map((q) => [q.x, q.y]).concat(B.map((q) => [q.x, q.y]))), s0 = Q.P(b0).s, id = LU.uid("b");
  const wc = Q.bp(add(b0, mul(ax, 13))), up = sub(Q.bp(add(add(b0, mul(ax, 13)), ax)), wc), seeTop = dot(up, sub(Q.C, wc)) > 0;
  // F1e: the fish stand out of the mouth, head up (o.fish 3 = three show over the rim), drawn in the screen frame of the bucket axis
  const nF = o.fish ?? 3, tcF = add(b0, mul(ax, 26)), pF = Q.P(tcF), uF = Q.P(add(tcF, mul(ax, 10))), ey = [(uF.x - pF.x) / 10, (uF.y - pF.y) / 10], el = Math.hypot(...ey) || 1, e1 = [ey[0] / el, ey[1] / el], SHF = [[12, 0], [8, 2.6], [2, 3.6], [-5, 2.6], [-10, 1.2], [-16, 3.4], [-13, 0], [-16, -3.4], [-10, -1.2], [-5, -2.6], [2, -3.6], [8, -2.6]];
  let fishUp = ""; for (let i = 0; i < nF; i++) {
    const lat = Q.P(add(tcF, [0, (i - (nF - 1) / 2) * 7, 0])), an = [-0.42, 0.3, 0.62, -0.1][i % 4], h = [5, 8, 2.5, 6][i % 4], c1 = [Math.cos(an) * e1[0] - Math.sin(an) * e1[1], Math.sin(an) * e1[0] + Math.cos(an) * e1[1]], c2 = [-c1[1], c1[0]], sc = lat.s, base = [lat.x + e1[0] * h * sc, lat.y + e1[1] * h * sc];
    const T2 = (A) => pd(A.map(([u, v]) => [base[0] + c1[0] * u * sc + c2[0] * v * sc, base[1] + c1[1] * u * sc + c2[1] * v * sc])), ew = [base[0] + c1[0] * 8.5 * sc + c2[0] * sc, base[1] + c1[1] * 8.5 * sc + c2[1] * sc];
    fishUp += `<path d="${T2(SHF)}" fill="${E.silver}" stroke="${INK}" stroke-width="${f1(Math.max(0.9, sc * 0.55))}" stroke-linejoin="round"/><path d="${T2([[11, 0], [6, -2.2], [-2, -3], [-9, -1], [-9, 0], [-1, 1.2], [6, 1.6]])}" fill="${E.silverD}" opacity=".85"/><circle cx="${f1(ew[0])}" cy="${f1(ew[1])}" r="${f1(Math.max(0.9, sc * 0.7))}" fill="${INK}"/>`;
  }
  let s = (seeTop ? "" : fishUp) + `<clipPath id="${id}"><path d="${pd(sil)}"/></clipPath><path d="${pd(sil)}" fill="${M.bucket}" stroke="${INK}" stroke-width="${f1(Math.max(1, s0 * 0.7))}" stroke-linejoin="round"/>`;
  s += `<g clip-path="url(#${id})">${LU.patches([Math.min(...sil.map((p) => p[0])), Math.min(...sil.map((p) => p[1])), Math.max(...sil.map((p) => p[0])), Math.max(...sil.map((p) => p[1]))], [M.plankD, M.bucket, M.plank], 17, 3, 0.4)}`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, f = (h, r) => add(add(b0, mul(ax, h)), add(mul(ux, Math.cos(a) * r), [0, Math.sin(a) * r, 0])), p0 = Q.P(f(0, 11)), p1 = Q.P(f(26, 15)), w0 = Q.bp(f(13, 13)), nw = sub(w0, Q.bp(add(b0, mul(ax, 13))));
    if (dot(nw, sub(Q.C, w0)) > 0) s += line2([[p0.x, p0.y], [p1.x, p1.y]], mix(M.bucket, INK, 0.5), Math.max(0.8, s0 * 0.45), 0.8); }
  for (const h of [6, 20]) s += rl(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2, l = add(add(b0, mul(ax, h)), add(mul(ux, Math.cos(a) * lerp(11, 15, h / 26)), [0, Math.sin(a) * lerp(11, 15, h / 26), 0])), q = Q.P(l), w = Q.bp(l); return [[q.x, q.y], dot(sub(w, Q.bp(add(b0, mul(ax, h)))), sub(Q.C, w)) > 0]; }), mix(M.hullD, INK, 0.45), Math.max(1.2, s0 * 1.1));
  s += "</g>";
  if (seeTop) { s += `<path d="${pd(T.map((q) => [q.x, q.y]))}" fill="${mix(M.bucket, INK, 0.7)}" stroke="${mix(M.plankLit, M.bucket, 0.3)}" stroke-width="${f1(Math.max(1.2, s0 * 1.2))}"/>`;
    s += fishUp; }
  const tc = add(b0, mul(ax, 26)), bail = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14, q = Q.P(add(tc, add(mul(ax, 13 * Math.sin(a)), mul(ux, -15 * Math.cos(a))))); return [q.x, q.y]; });
  return s + line2(bail, INK, Math.max(2, s0 * 1.5)) + line2(bail, mix(M.hullD, M.hull, 0.3), Math.max(1, s0 * 0.8));
}
// ---- six silver fish: fish(list, tilt, t) -> the list slid toward the low end and flapping. tilt = pitch deg | [pitch, roll]; list = [[X, Y, ang]] (default six on the floor)
const FISH0 = [[40, -10, 0.3], [52, 12, -0.5], [66, -18, 0.9], [78, 6, 0.1], [58, -2, 2.2], [88, -14, -0.3]];
export function fish(list = FISH0, tilt = 0, t = 0) {
  const [pi, ro] = Array.isArray(tilt) ? tilt : [tilt, 0];
  return list.map(([X, Y, a], i) => { const x = cl(X + cl(pi / 22, -1, 1) * 38 * (0.6 + 0.8 * hash(i + 9)), -170, 132), y = cl(Y + cl(ro / 18, -1, 1) * 16, -22, 22), amp = 0.3 * (0.25 + 0.75 * cl(Math.abs(pi) / 20 + (i % 3 === 0 ? 0.6 : 0)));
    return { X: x, Y: y, ang: a + amp * Math.sin(t * 17 + i * 1.7), flap: amp * Math.sin(t * 17 + i * 1.7 + 1), i }; });
}
export function drawFish(Q, F, o = {}) {
  const SH = [[12, 0], [8, 2.6], [2, 3.6], [-5, 2.6], [-10, 1.2], [-16, 3.4], [-13, 0], [-16, -3.4], [-10, -1.2], [-5, -2.6], [2, -3.6], [8, -2.6]];
  return F.slice().sort((a, b) => a.X - b.X).map((q) => {
    const ca = Math.cos(q.ang), sa = Math.sin(q.ang), loc = (u, v) => { const bend = Math.max(0, (2 - u) / 18) ** 2 * q.flap * 10, vv = v + bend; return Q.P([q.X + u * ca - vv * sa, q.Y + u * sa + vv * ca, (o.z ?? -3.3) + (q.i % 2) * 1.2]); }, P2 = (A) => A.map(([u, v]) => { const p = loc(u, v); return [p.x, p.y]; }), s0 = loc(0, 0).s;
    return `<path d="${pd(P2(SH))}" fill="${E.silver}" stroke="${INK}" stroke-width="${f1(Math.max(0.9, s0 * 0.55))}" stroke-linejoin="round"/><path d="${pd(P2([[11, 0], [6, -2.2], [-2, -3], [-9, -1], [-9, 0], [-1, 1.2], [6, 1.6]]))}" fill="${E.silverD}" opacity=".85"/><circle cx="${f1(loc(8.5, 1).x)}" cy="${f1(loc(8.5, 1).y)}" r="${f1(Math.max(0.9, s0 * 0.7))}" fill="${INK}"/>`;
  }).join("");
}
const liftQ = (Q, up) => ({ ...Q, bp: (p) => Q.bp([p[0], p[1], p[2] + up]), P: (p) => Q.P([p[0], p[1], p[2] + up]) });   // the composer's lift(): everything `up` cm higher
// cargo defaults (F1e): the net on the middle thwart, lifted 16 and draped over the starboard gunwale; the bucket on the bow thwart, lifted 22, 3 fish standing out of it above the rail. net / bucket may be { at, up, ... }.
export const cargo = (Q, o = {}, t = 0) => { const nt = typeof o.net === "object" ? o.net : {}, bk = typeof o.bucket === "object" ? o.bucket : {};
  return (o.net === false ? "" : netHeap(liftQ(Q, nt.up ?? 16), { at: nt.at ?? [21, 0], part: o.netPart, ...nt })) + (o.bucket === false ? "" : bucket(liftQ(Q, bk.up ?? 22), { at: [137, -24], fish: 3, ...bk })) + (o.fish === false ? "" : drawFish(Q, fish(o.fishList, [Q.pose.pitch ?? 0, Q.pose.roll ?? 0], t))) + (o.coil === false ? "" : spareCoil(Q, o.coil, t)); };
// the spare rope coil on the boards (F1e): o.coil { at [X, Y] (-48, -22), r cm 14, turns 3, end cm 40 }; the turns lie ON the floor (each ring is a circle on the boards), the free end runs off the outer turn
// `end` cm along the boards in a slight curve. to [x, y] (screen px, a wrist): the end goes along the boards first, then up to it in a soft slack curve.
export function spareCoil(Q, c = {}, t = 0) {
  const [X, Y] = c.at ?? [-48, -22], r = c.r ?? 14, z = -3.8, p = Q.P([X, Y, z]), a = Q.P([X + r, Y, z]), b = Q.P([X, Y + r, z]), da = Math.hypot(a.x - p.x, a.y - p.y), db = Math.hypot(b.x - p.x, b.y - p.y), rx = Math.max(da, db), ry = Math.max(rx * 0.3, Math.min(da, db));
  const L = c.end ?? 40, g = (x, y) => { const q = Q.P([X + x, Y + y, z]); return [q.x, q.y]; }, sd = Y <= 0 ? 1 : -1;   // off the outer turn's stern side, across the open boards (toward the keel): never up the picture
  const lie = [[-0.25 * r, 0.95 * r], [-0.75 * r, r + 0.3 * L], [-1.3 * r, r + 0.65 * L], [-1.15 * r, r + L]].map(([x, y]) => g(x, sd * y));
  return coil([p.x, p.y], null, t, { w: Math.max(2.5, p.s * 2.2), rx, ry, turns: c.turns ?? 3, lie, to: c.to });
}
// ---- the lantern pole (foot (178, 0, 58), leans to the bow, hooks back)
export function pole(Q) {
  const P3 = [[178, 0, 57], [179.5, 0, 80], [182, 3, 102], [184, 17, 111.5], [182.5, 31, 111.5], [180, 35, 109.5], [180, 35, 106.5]].map((p) => Q.P(p)), s0 = P3[0].s, S = [];
  for (let i = 0; i < P3.length - 1; i++) for (let u = 0; u < 1; u += 0.34) S.push([lerp(P3[i].x, P3[i + 1].x, u), lerp(P3[i].y, P3[i + 1].y, u)]); S.push([P3[6].x, P3[6].y]);
  return line2(S, INK, Math.max(3, s0 * 4.4)) + line2(S, M.plank, Math.max(1.8, s0 * 3)) + line2(S.slice(0, 18).map((p) => [p[0] - s0 * 0.7, p[1]]), M.plankLit, Math.max(0.8, s0 * 0.9), 0.8);
}
// ---- the lantern: lantern(at = boat.at("lantern"), t, o = { hook (boat.at("hook")), light 0..1 (.6), glow, seed }) -> { body, glow, toString() }
export function lantern(at, t = 0, o = {}) {
  const L = o.light ?? 0.6, sc = at.k / HH, h = o.hook ?? { x: at.x, y: at.y - 22 * sc }, dx = at.x - h.x, dy = at.y - h.y, th = Math.atan2(dx, dy || 1e-3), len = Math.hypot(dx, dy) || 22 * sc, u = len / 22;   // px per cm along the hang
  const brass = mix(E.lantern, INK, 0.62), dark = mix(E.lantern, INK, 0.82), glass = mix(brass, E.lantern, 0.3 + 0.7 * L), fl = 1 + 0.07 * Math.sin(t * 23 + 1) + 0.05 * Math.sin(t * 37), fx = 0.5 * Math.sin(t * 13);
  const c = (v) => v * u, ink = Math.max(1, sc * 0.55);
  let b = `<g transform="translate(${f1(h.x)},${f1(h.y)}) rotate(${f1(-th * 57.3)})">`;
  b += `<path d="M0,0V${f1(c(8))}" stroke="${INK}" stroke-width="${f1(Math.max(1.2, sc * 0.8))}"/><circle cx="0" cy="${f1(c(9.2))}" r="${f1(c(1.7))}" fill="none" stroke="${brass}" stroke-width="${f1(Math.max(1.2, sc * 0.9))}"/>`;
  b += `<path d="M${f1(c(-1.8))},${f1(c(10.8))}L${f1(c(1.8))},${f1(c(10.8))}L${f1(c(6))},${f1(c(14.2))}L${f1(c(-6))},${f1(c(14.2))}Z" fill="${brass}" stroke="${INK}" stroke-width="${f1(ink)}"/>`;   // hat
  b += `<path d="M${f1(c(-5))},${f1(c(14.2))}L${f1(c(5))},${f1(c(14.2))}L${f1(c(6.6))},${f1(c(31))}L${f1(c(-6.6))},${f1(c(31))}Z" fill="${glass}" stroke="${INK}" stroke-width="${f1(ink)}"/>`;
  b += `<path d="M${f1(c(-3.3))},${f1(c(15.5))}L${f1(c(3.3))},${f1(c(15.5))}L${f1(c(4.6))},${f1(c(29.6))}L${f1(c(-4.6))},${f1(c(29.6))}Z" fill="${mix(E.lantern, E.lanternCore, 0.5)}" opacity="${f1(0.3 + 0.7 * L)}"/>`;
  b += `<path d="M${f1(c(fx))},${f1(c(29))}c${f1(c(-2.6))},${f1(c(-2))} ${f1(c(-2.4))},${f1(c(-6.4 * fl))} ${f1(c(fx * 0.4))},${f1(c(-10.5 * fl))}c${f1(c(2.6))},${f1(c(4.2))} ${f1(c(3))},${f1(c(8 * fl))} ${f1(c(-fx * 0.4))},${f1(c(10.5 * fl))}z" fill="${E.lanternCore}" opacity="${f1(0.4 + 0.6 * L)}"/><path d="M${f1(c(fx * 0.5))},${f1(c(28))}q${f1(c(-1))},${f1(c(-4))} 0,${f1(c(-7 * fl))}q${f1(c(1))},${f1(c(3))} 0,${f1(c(7 * fl))}z" fill="${E.glint}" opacity="${f1(L)}"/>`;
  b += `<path d="M${f1(c(-1.8))},${f1(c(14.4))}V${f1(c(30.8))}M${f1(c(1.8))},${f1(c(14.4))}V${f1(c(30.8))}" stroke="${INK}" stroke-width="${f1(ink * 0.8)}" opacity=".7"/>`;
  b += `<path d="M${f1(c(-7))},${f1(c(31))}L${f1(c(7))},${f1(c(31))}L${f1(c(5.5))},${f1(c(34))}L${f1(c(-5.5))},${f1(c(34))}Z" fill="${dark}" stroke="${INK}" stroke-width="${f1(ink)}"/></g>`;
  // the halo: ONE smooth round radial gradient, 5 stops, #ffc45e 40 % at the middle to 0 at the edge, 250 px radius at k 150 (r = 1.667 k); strength scales with `light` (0.6 = the full 40 %)
  const k = at.k, hid = LU.uid("lh"), A = 0.4 * cl(L / 0.6, 0, 1.25) * (1 + 0.03 * Math.sin(t * 23 + 1)), R = 250 * k / 150;
  const gl = o.glow === false || L <= 0 ? "" : `<defs><radialGradient id="${hid}" cx="${f1(at.x)}" cy="${f1(at.y)}" r="${f1(R)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${E.lantern}" stop-opacity="${f1(A * 100) / 100}"/><stop offset=".22" stop-color="${E.lantern}" stop-opacity="${f1(A * 71) / 100}"/><stop offset=".5" stop-color="${E.lantern}" stop-opacity="${f1(A * 34) / 100}"/><stop offset=".78" stop-color="${E.lantern}" stop-opacity="${f1(A * 10) / 100}"/><stop offset="1" stop-color="${E.lantern}" stop-opacity="0"/></radialGradient></defs><circle cx="${f1(at.x)}" cy="${f1(at.y)}" r="${f1(R)}" fill="url(#${hid})"/>`;
  return { body: b, glow: gl, toString() { return b + gl; } };
}
// ---- the oars: oars(cam, pose, u, o = { idle, side: "both" | "R" | "L" }) -> { back, front, handle: { back, front } (the grip ends alone), grips: { R, L }, tips: { R, L } }
//   u 0..1 over 40 f: catch (0-.08, the blade drops in), pull (.08-.5, from .2 the hands go down), lift (.44-.62), return (.6-.92 feathered), drop (.92-1). R = starboard oar (the rower's right hand: he faces the stern).
export function oars(cam, pose = {}, u = 0, o = {}) {
  const Q = frame(cam, pose), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lk = BOAT.lock, back = [], front = [], grips = {}, tips = {}, handle = { back: "", front: "" };   // the pull ends LOW: the hands press the handles down to the lower chest as the blade leaves the water (tipZ .2-.44)
  const ph = u - Math.floor(u), pull = sm((ph - 0.08) / 0.42), ret = sm((ph - 0.6) / 0.32);
  const phi = (ph < 0.6 ? lerp(38, -30, pull) + (ph > 0.5 ? -6 * sm((ph - 0.5) / 0.1) : 0) : lerp(-36, 38, ret)) * Math.PI / 180;
  const tipZ = ph < 0.08 ? lerp(10, -9, sm(ph / 0.08)) : ph < 0.44 ? lerp(-9, 26, sm((ph - 0.2) / 0.24)) : ph < 0.62 ? 26 : ph < 0.92 ? lerp(26, 12, sm((ph - 0.62) / 0.3)) : lerp(12, 10, sm((ph - 0.92) / 0.08)), feather = ph < 0.5 ? 0 : sm((ph - 0.52) / 0.1) * (1 - sm((ph - 0.9) / 0.1));
  for (const side of o.side === "R" ? [1] : o.side === "L" ? [-1] : [1, -1]) {
    let hd, dir, wv;
    if (o.idle) { hd = [-106, side * 30, 28.4]; dir = [1, 0, 0]; wv = [0, 0, 1]; }
    else { const oth = unit([Math.sin(phi), side * Math.cos(phi), (tipZ - lk[2]) / 170]); dir = oth; hd = sub([lk[0], side * lk[1], lk[2]], mul(oth, 60)); const hz = unit([-oth[1], oth[0], 0]); wv = unit(add(mul([0, 0, 1], Math.cos(feather * Math.PI / 2)), mul(hz, Math.sin(feather * Math.PI / 2)))); }
    const pt = (s, w = 0) => Q.P(add(add(hd, mul(dir, s)), mul(wv, w))), s0 = pt(100).s, sh = [0, 18, 40, 80, 130, 160].map((s) => pt(s)).map((q) => [q.x, q.y]);
    let g = line2(sh, INK, Math.max(2.6, s0 * 5.8)) + line2(sh, M.oar, Math.max(1.4, s0 * 4)) + line2(sh.slice(0, 3), mix(M.plankD, INK, 0.2), Math.max(1.8, s0 * 5.2)) + line2(sh.slice(2).map((p) => [p[0], p[1] - s0 * 0.8]), mix(M.oar, E.glint, 0.3), Math.max(0.8, s0 * 1), 0.7);
    const W = [[160, 4.2], [185, 7.5], [208, 9.6], [226, 8.6]], blade = W.map(([s, w]) => pt(s, w)).concat(W.slice().reverse().map(([s, w]) => pt(s, -w))), bp2 = blade.map((q) => [q.x, q.y]);
    g += `<path d="${pd(bp2)}" fill="${M.oar}" stroke="${INK}" stroke-width="${f1(Math.max(1, s0 * 0.8))}" stroke-linejoin="round"/>`;
    const tipP = [[205, 9.4], [226, 8.6]].map(([s, w]) => pt(s, w)).concat([[226, -8.6], [205, -9.4]].map(([s, w]) => pt(s, w)));
    g += `<path d="${pd(tipP.map((q) => [q.x, q.y]))}" fill="${M.stripe}" opacity=".95"/><path d="M${f1(bp2[1][0])},${f1(bp2[1][1])}L${f1(bp2[6][0])},${f1(bp2[6][1])}" stroke="${mix(M.oar, INK, 0.4)}" stroke-width="${f1(Math.max(0.8, s0 * 0.7))}" opacity=".5"/>`;
    const gp = pt(18), key = side > 0 ? "R" : "L"; grips[key] = { x: gp.x, y: gp.y, k: gp.k }; const tp = pt(222); tips[key] = { x: tp.x, y: tp.y, k: tp.k };
    handle[Q.near === side ? "front" : "back"] += line2(sh.slice(0, 3), INK, Math.max(2.6, s0 * 5.8)) + line2(sh.slice(0, 3), mix(M.plankD, INK, 0.2), Math.max(1.8, s0 * 5.2));   // the grip end alone: the far oar's lies before the rower's trunk
    (Q.near === side ? front : back).push(g);
  }
  return { back: back.join(""), front: front.join(""), handle, grips, tips };
}
// ---- the knife: knife(k = px per cm, o = { sheath }) -> the holdProp spec for stock/hold.mjs (grip = the middle of the handle, blade up (-y) at rot 0, turn: true)
export function knife(k = 1, o = {}) {
  const draw = (x, y, rot = 0) => { const u = k, p = (a, b) => `${f1(a * u)},${f1(b * u)}`, w = Math.max(1, u * 0.35);
    let s = `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(rot)})">`;
    if (!o.sheath) s += `<path d="M${p(-1.9, -4)}L${p(-1.4, -17)}Q${p(0.4, -20.5)} ${p(2, -17.5)}L${p(1.9, -4)}Z" fill="${E.silver}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="M${p(0.5, -4.5)}L${p(0.8, -17.5)}Q${p(1.4, -18.5)} ${p(1.9, -17.5)}L${p(1.9, -4.5)}Z" fill="${E.silverD}"/>`;
    else s += `<path d="M${p(-2.6, -2)}L${p(-2.2, -14)}Q${p(0, -17.5)} ${p(2.2, -14)}L${p(2.6, -2)}Z" fill="${mix(M.plankD, INK, 0.3)}" stroke="${INK}" stroke-width="${f1(w)}"/><path d="M${p(-2.4, -3)}h${p(4.8, 0)}" stroke="${M.plank}" stroke-width="${f1(u * 0.9)}"/>`;
    s += `<path d="M${p(-3, -4.4)}h${p(6, 0)}v${p(1.5, 0)}h${p(-6, 0)}z" fill="${mix(E.lantern, INK, 0.45)}" stroke="${INK}" stroke-width="${f1(w)}"/><path d="M${p(-1.9, -3)}L${p(-2.2, 5.5)}Q${p(0, 7)} ${p(2.2, 5.5)}L${p(1.9, -3)}Z" fill="${M.plank}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="M${p(0.4, -2.6)}L${p(0.7, 5.4)}Q${p(1.5, 5.6)} ${p(2, 5)}L${p(1.9, -3)}Z" fill="${M.plankD}"/><circle cx="${f1(0)}" cy="${f1(-0.4 * u)}" r="${f1(u * 0.35)}" fill="${INK}"/><circle cx="0" cy="${f1(2.8 * u)}" r="${f1(u * 0.35)}" fill="${INK}"/></g>`;
    return s; };
  return { id: "knife", grip: [0, 0], len: 28 * k, k: 1, turn: true, rot0: 0, draw };
}
// ---- the anchor line: cleat -> over the stem -> down. o.mode "slack" | "taut" | "cut", o.to world [x, y, h] (default 120 cm ahead of the cleat, 600 down), o.cutU 0..1 seconds*? since the cut (0 = just cut)
export function anchorLine(cam, pose = {}, t = 0, o = {}) {
  const bp = (p) => boatPoint(p, pose), w0 = bp(BOAT.cleat), w1 = bp([203, 0, 57]), w2 = bp([209, 0, 38]), A = o.to ?? [w2[0] + 40, w2[1] + 20, w2[2] - 600], pr = (p) => { const q = cam.project(p); return [q.x, q.y]; }, k = o.k ?? cam.project(w0).s * HH;
  const mid = (u, d) => add(add(w2, mul(sub(A, w2), u)), d), mode = o.mode ?? "slack";
  if (mode === "cut") {
    const u = o.cutU ?? 0, fall = 420 * u * u, S = [w2, ...[0.2, 0.4, 0.6, 0.8, 1].map((q) => { const wave = 90 * Math.exp(-3 * u) * Math.sin(9 * u + q * 4) * (1 - q * 0.3); return add(mid(q, [wave * 0.6, wave, -fall * (1 - q * 0.5)]), [0, 0, 0]); })].map(pr);
    return rope([w0, w1, w2].map(pr), "cutEnd", t, { k, seed: 5 }) + rope(S.slice().reverse(), "cutEnd", t, { k, seed: 9 });
  }
  const pts = mode === "taut" ? [w0, w1, w2, A] : [w0, w1, w2, mid(0.3, [14, 8, 0]), mid(0.65, [-12, -6, 0]), A];
  return rope(pts.map(pr), mode === "taut" ? "taut" : "slack", t, { k, sag: 0 });
}
