// The Adze (Ghana firefly legend): the ROOM and its PROPS (T2, 3 Dec 2026, prefix AS). One clay room at night carries 30 of 34 shots.
// Painterly folklore look of Sol's refs (ref/adze-look-2 / -3 / -4), code-drawn. Design: storyboards/series/legend/adze/DESIGN-SETS.md (1a plan, 1b light, 2 sizes, 3 framings).
// EVERY colour comes from LK.M (legend-adze-look.mjs) after LK.mood(threat); no hex here except none. Deterministic: hash seeds + t only.
// Screen space 1080x1920. Out of scope here: people, the creature. The door seen from outside and the yard: doorOutside() / yard(), see USAGE (T5) at the end of the file.
//
// ============================== USAGE ==============================
// import * as AS from "./legend-adze-sets.mjs"; import * as LK from "./legend-adze-look.mjs";
// CALL ORDER PER FRAME: AS.resetIds(); then  r = AS.room(c, t, opts)  (it calls LK.mood(opts.threat ?? LK.STATE[opts.light]) itself; call LK.mood(...) again
//   before the people / creature libs if the shot spec overrides the threat), then in ONE <svg> with LK.defs():
//     r.back  ->  people / creature  ->  r.front  ->  r.light (screen blend, over everything)  ->  LK.grade()  ->  LK.vignette()  ->  LK.grain(seed)
//   room() returns { back, light, front, cam, at, k }: cam = the camera (cam.project([x, y, h]) -> {x, y, s px/u}), at = screen anchors of the plan points
//   people stand on: at.mat, at.jar, at.net (ring), at.lamp, at.door, at.pot, at.bowl, at.coconut, at.ash, at.hole (each {x, y, k}); k = px per cm at that point.
// room(c, t, opts)   c = { zoom 1, dx 0, dy 0 } (slow push: scales back, front, light about (540, 1000), people are NOT in it); c may be {} or null.
//   opts.view   "wide"   from the mat looking E (shot 4): pot left, bowl + coconut, door centre-right, lamp at the S jamb right edge, the net veil in front (4.7 px/u at the E wall)
//               "net"    from the SW corner looking NNE (shots 3, 18-19, 21-22, view A): net + mat left, N wall with the shelf + pot, door at the right edge
//               "floor"  low across the ash in front of the door looking S (shots 17, 25-26, 29, 31): S wall with the shutter, door left, broom + basket on pegs
//               "corner" from the middle of the room looking at the NE corner (shots 6, 8, 20): the water pot, the oil bowl, the coconut, the E wall + door edge
//   opts.light  LK.STATE key: LAMP (default) GLOW FEED TRUE FIRE SMOKE TORCH DAWN (DOOR / YARD are not room lights); sets the mood and which light layer is drawn
//   opts.threat override the mood threat; opts.glow = { x, y, r } screen px of the firefly glow centre and halo radius (default: the jar / the net, r 220);
//   opts.flame 0..1 lamp flame (default .45 = 6 u); opts.lamp "lit" | "off" | "smashed" | "none" (default by light: lit, FIRE / SMOKE / DAWN smashed);
//   opts.run 0..1 how far the spilled oil + fire run from the lamp toward the Adze's mouth (FIRE default 1); opts.bowl 1 | 0 | false (oil full / empty / not drawn, default 1);
//   opts.coconut "whole" | "cracked" | false (default whole); opts.jar false | "clear" | "fogged" | "cracked" | "shards" (default false: the board places the jar with AS.prop("jar", ...));
//   opts.net "whole" | "torn" | false (default whole, in the net / wide / floor? views where the mat is visible); opts.hole 0..1 (hole size, default 1); opts.ash 0..1 (burnt patch + ash pile, default FIRE .4,
//   SMOKE / DAWN 1); opts.spark 0..1 green spark in the ash (default SMOKE .9, DAWN .8); opts.avoid [[x0, y0, x1, y1], ...] screen boxes (faces) kept free of wall marks;
//   opts.door 0..1 door open (default 0; the leaf swings inward to the S, the pre-dawn field shows in the gap); opts.torch false | { x, y, k, rot } palm-frond torch (TORCH light draws the warm pool at x, y);
//   opts.lift 0..1 violet screen haze (default .55 x threat above .25: FEED, FIRE, SMOKE, TRUE stay off near-black); opts.seed 1; opts.broom true (default true in the floor view); opts.marks 1 density of the three-arc clay marks.
//   opts.view may be an OBJECT { C: [x, y, h], yaw, pitch, F, cx, cy } (a custom camera; name optional); the net / jar / lamp logic then follows the view's `name` (none = like a named view that is not wide / net / floor / corner);
//   opts.pool false = no glow / feed / true pool (the board draws its own); r.layers { room, pool, props }: r.back = room + pool + props (the light pools sit above the room, BELOW props, people, creature, net).
//   opts.keyRibbon { u 0..1, to [x, y] px, w px, gather 0..1 } = the firefly's light pouring out of the keyhole (340, 155, 95) into the room, seen from INSIDE (shot 2b), drawn in r.front.
//   AS.doorOutside(c, t, { view: "medium", open: 1 }) = the door OPEN (shot 34): dark interior in the doorway, the leaf a foreshortened slab on the hinge jamb.
//   PROPS jar: st.print 0..1 (state "fogged") = the Adze's three-lobe root print wiped into the fog (6 u wide, centre st.printAt [a, b] cm from the base, default [0.4, -8]).
// PROPS: AS.prop(kind, x, y, k, st, t) -> svg string. x, y = ORIGIN in screen px, k = px per cm (DESIGN-SETS 2: W 4.7, M 9, C 22, X 44), +y down; local units cm, y up is negative.
//   kind      origin (0, 0)                      size (u)                      st (default)                                    where a hand holds it
//   jar       bottom centre of the base          13 x 20, lid 15, glass 13      state "clear" | "fogged" | "cracked" (clear), glow 0..1 (0: the jar          hold (0, -9): fingers round the body; the lid is
//                                                                              does NOT draw the fly; 1: green disc), grass true (3 blades + twig),          drawn on the neck, pinch the neck at (+-5.6, -16)
//                                                                              cord true (red hair-tie loop on the neck), fly slot = (0, -9.5)
//   shards    centre of the spill                12 pieces over +-26 u          spread 1 (pieces over +-26 u), seed 1                no hold
//   bowl      bottom centre                      22 x 8 (rim 22 x 4.5)          oil 1 (0 empty .. 1 full)                           rim at (+-9, -7), or lift from below at (0, -2)
//   coconut   bottom centre                      13 x 11                        state "whole" | "cracked" (whole)                   hold (0, -5.5), whole nut in the palm
//   lamp      bottom centre of the clay foot     bowl 18 x 6 on a 6 u foot      flame 0..1 (0 = out, .45 = 6 u, 1 = 10 u), lit true, close false (k >= 18 -> lit palette)   hold the bowl at (-7, -8); never the flame; foot (0, -3)
//   lampSmash the lip where the bowl broke       oil run 75 u to the LEFT (dir -1) run 0..1 (1), flame 0..1 (the flame run, = run), dir -1 | 1 (-1),         no hold (pieces, oil, fire)
//                                                pieces within 20 u             rise -8.5 (u the run climbs on screen, + = toward the camera), t 0 (flame flicker)
//   pot       bottom centre of the belly         belly 50, h 55 + cover + dipper cover true, dipper true                            dipper handle at (-6, -66)
//   smallPot  bottom centre                      28 x 32                        -                                                     -
//   ashBasket bottom centre                      30 x 14 (shallow)              ash 1 (0..1 heap of ash in it)                       rim at (-14, -11) (carried on the hip)
//   broom     bottom centre of the bristles      55 tall, tie 8 u               -                                                     tie at (0, -36)
//   torch     the hand grip (base of the bundle) 70 + flame 35 above (-y)       flame 0..1 (1), t 0, rot 0 (deg, + clockwise)        grip (0, 0); the bundle runs up to (0, -70)
//   ashPile   bottom centre                      w 40 x 8 (st.w)                w 40, spark 0..1 (0), halo 90 (px of the green halo) the green spark sits at (0.2 w, -7)
//   fly slot of the jar: (0, -9.5) u above the jar origin (the creature lib draws the firefly there).
// mat(quad, st) quad = [TL, TR, BR, BL] screen px of the mat's four corners (head end = TL-TR), st { far false, seed 1, fringe true }: weave of 42 diagonals + 8 bands + fringe.
// net(o) o = { apex [x, y] (the ring), ringW px, base [[x, y] x4 corners where the skirt meets the mat], hole { x, y, r px } or null, torn 0..1, seed 1, k px/u (for the darn) } -> svg of the pale
//   veil (alpha .26) with 6-8 seeded folds, a small ragged hole (real hole: evenodd), the old ochre darn a hand-span away, a cord loop up to the beam; torn: 2 sharp tears + loose strips.
// resetIds()  clip ids; deterministic.
//
// THREE DETAILS OF LOVE (DESIGN-SETS 1a): (1) the jar holds three grass blades and a twig and its woven lid is tied to the neck with a loop of the sister's red hair-tie cord;
//   (2) an old square patch darned in ochre thread on the net, a hand-span from the new hole she has not mended; (3) a calabash dipper on the water pot's woven cover and a
//   string of cowries on a peg by the door. Plus Sol's three-arc clay marks (never behind a face: opts.avoid) and the tile band.
import * as LK from "./legend-adze-look.mjs";
import { W, H, n, lerp, clamp, hash, mix } from "./legend-adze-look.mjs";
const M = LK.M;
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `as${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 3, per = 70) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-60, Math.min(...xs)), Math.max(-60, Math.min(...ys)), Math.min(W + 60, Math.max(...xs)), Math.min(H + 60, Math.max(...ys))]; };   // clamped to the screen (+60): a clipped wall can be huge
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.06, rot = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; });
const bil = (q, u, v) => { const t = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], b = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(t[0], b[0], v), lerp(t[1], b[1], v)]; };
const sub = (q, u0, u1, v0, v1) => [bil(q, u0, v0), bil(q, u1, v0), bil(q, u1, v1), bil(q, u0, v1)];
const blobD = (pts) => LK.smoothPath(pts, true, 0.5);
// FLAT NESTED DISCS (Sol ref 2 + 3, FIX-SETS-1 item 1): 3-4 concentric hand-cut ellipses, each one flat colour (the light-state colour), hard edge (the callers blur <= 2 px), lightest at the centre.
// Same signature as LK.lightBlobs(x, y, radii (big to small), col, alphas, seed, squash); fewer than 4 radii get an inner disc added; alphas are lifted x1.35 (cap .62) so the steps read.
const discs = (x, y, radii, col, alphas, seed = 1, squash = 1) => {
  const r2 = radii.slice(), a2 = alphas.slice(); while (r2.length < 4 && r2.length > 1) { r2.push(r2[r2.length - 1] * 0.55); a2.push(Math.min(0.5, a2[a2.length - 1] + 0.08)); }
  return r2.map((r, j) => `<path d="${blobD(ell(x, y, r, r * squash, seed + j * 31, 18, 0.03))}" fill="${col}" opacity="${n(Math.min(0.62, a2[j] * 1.35))}" style="mix-blend-mode:screen"/>`).join("");
};
// a painted form: hand-cut outline, base fill, hard tone patches clipped inside, ink
function shape(pts, fill, tone, line, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 3, o.per ?? 70), d = o.smooth ? blobD(q) : D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}/><g clip-path="url(#${cid})"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}>`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 3, o.pa ?? 0.6);
  s += o.in ?? "";
  s += "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 3, seed, 0.25, line);
  return s;
}
const line = (pts, col, w, a = 1, cap = "round") => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${a}"/>`;
// ---------------------------------------------------------------- the 3D camera (plan x east 0-340, y south 0-300, h up; 1 u = 1 cm)
export function camera(v) {
  const th = v.yaw * Math.PI / 180, pi = (v.pitch || 0) * Math.PI / 180, C = v.C, F = v.F;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: v.cx + F * dot(d, r) / z, y: v.cy - F * dot(d, u) / z, s: F / z, z }; };
  // clip a 3D polygon to depth >= zn, project it
  const poly = (P3, zn = 14) => {
    const out = [];
    P3.forEach((a, i) => { const b = P3[(i + 1) % P3.length], za = depth(a) - zn, zb = depth(b) - zn;
      if (za >= 0) out.push(a);
      if ((za >= 0) !== (zb >= 0)) { const t = za / (za - zb); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); } });
    return out.map((p) => { const q = project(p); return [q.x, q.y]; });
  };
  return { project, poly, depth, F, C, v };
}
const VIEWS = {
  wide: { C: [55, 140, 30], yaw: 0, pitch: 0, F: 1340, cx: 540, cy: 1180 },
  net: { C: [60, 290, 110], yaw: -60, pitch: 4, F: 760, cx: 540, cy: 920 },
  floor: { C: [325, 130, 25], yaw: 100, pitch: 0, F: 900, cx: 540, cy: 1010 },
  corner: { C: [170, 215, 38], yaw: -47, pitch: 0, F: 1500, cx: 470, cy: 1080 },
};
// wall points: N y = 0, S y = 300 (u east), W x = 0, E x = 340 (u south); v height
const WALL = { N: (u, v) => [u, 0, v], S: (u, v) => [u, 300, v], W: (u, v) => [0, u, v], E: (u, v) => [340, u, v] };
const WLEN = { N: 340, S: 340, W: 300, E: 300 };

// ---------------------------------------------------------------- PROPS (local cm, origin named in the header, +y down; stroke widths in px)
const PR = {};
const px = (k, u, min = 1.5) => Math.max(min, u * k);   // a stroke of u cm, never thinner than min px
const flame = (cx, by, h, k, t, seed, cols = [M.flame, M.flameCore], tilt = 0) => {   // nested teardrops, base (cx, by) px, height h px
  const sw = Math.sin(t * 9 + seed) * 0.06 + jit(Math.floor(t * 12) + seed, 0.03), tp = tilt + sw, w = h * 0.34;
  return cols.map((c, i) => { const hh = h * (1 - i * 0.38), ww = w * (1 - i * 0.4), by2 = by - i * h * 0.02, tx = cx + tp * hh;
    return `<path d="M${n(tx)},${n(by2 - hh)} C${n(cx + ww * 0.95)},${n(by2 - hh * 0.4)} ${n(cx + ww * 0.8)},${n(by2)} ${n(cx)},${n(by2)} C${n(cx - ww * 0.8)},${n(by2)} ${n(cx - ww * 0.95)},${n(by2 - hh * 0.4)} ${n(tx)},${n(by2 - hh)}Z" fill="${c}"/>`; }).join("");
};
PR.jar = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 5, state = st.state ?? "clear", part = st.part ?? "all", glow = st.glow ?? 0;
  const R = [[5.6, -17], [6.5, -15.3], [6.8, -12.5], [6.8, -5], [6.5, -2], [5.6, -0.4]], out = PL([...R, [2.5, 0.2], [0, 0.3], [-2.5, 0.2], ...R.slice().reverse().map(([a, b]) => [-a, b])]);
  const gp = out, cx = (a) => x + a * k;
  let s = "";
  if (part !== "front") {
    let inn = "";
    if (st.grass !== false) {
      [[-2.6, -9.5, -3.6], [-0.9, -12, 0.6], [1.9, -10.5, 3.4]].forEach(([bx, h, lean], i) => { const [x0, y0] = P(bx, -0.9), [x1, y1] = P(bx + lean * 0.5, h); inn += `<path d="M${n(x0 - px(k, 0.35))},${n(y0)} Q${n(x0 + (x1 - x0) * 0.2)},${n((y0 + y1) / 2)} ${n(x1)},${n(y1)} Q${n(x0 + (x1 - x0) * 0.5 + px(k, 0.2))},${n((y0 + y1) / 2 + 3)} ${n(x0 + px(k, 0.35))},${n(y0)}Z" fill="${M.blouseStrip}" opacity=".85"/>`; });
      inn += line([P(3.4, -0.9), P(1.6, -5), P(3.6, -9.5)], M.beam, px(k, 0.45)) + line([P(2.7, -5), P(4.5, -6.2)], M.beam, px(k, 0.3));
    }
    if (glow > 0) inn += `<ellipse cx="${n(cx(0))}" cy="${n(y - 8.5 * k)}" rx="${n(4.9 * k)}" ry="${n(4.9 * k)}" fill="${M.glowDisk}" opacity="${n(0.33 * glow)}"/><ellipse cx="${n(cx(0))}" cy="${n(y - 2.2 * k)}" rx="${n(6.3 * k)}" ry="${n(0.95 * k)}" fill="${M.jarBase}" opacity="${n(0.45 * glow)}"/>`;
    s += shape(gp, M.jar, M.jarT, M.jarL, seed, { raw: true, smooth: true, ink: px(k, 0.28, 2), alpha: 0.93, in: inn });
  }
  if (part !== "back") {
    const cl = uid("jf"); s += `<clipPath id="${cl}"><path d="${blobD(gp)}"/></clipPath><g clip-path="url(#${cl})">`;
    // base band: indigo with ochre arches and dots, then the two steel-blue side ribbons and the two shoulder chips
    s += `<path d="${D(PL([[-7, -3.6], [7, -3.6], [7, -0.6], [-7, -0.6]]))}" fill="${M.wallBack}" opacity=".9"/>`;
    for (let i = 0; i < 5; i++) { const bx = -5.4 + i * 2.7; s += `<path d="M${n(cx(bx - 1.15))},${n(y - 0.7 * k)} A${n(1.15 * k)},${n(1.15 * k)} 0 0 1 ${n(cx(bx + 1.15))},${n(y - 0.7 * k)}" fill="none" stroke="${M.ochre}" stroke-width="${n(px(k, 0.55))}"/>`; if (k > 8) s += `<circle cx="${n(cx(bx + 1.35))}" cy="${n(y - 2.7 * k)}" r="${n(px(k, 0.22, 1))}" fill="${M.ochre}"/><circle cx="${n(cx(bx))}" cy="${n(y - 3 * k)}" r="${n(px(k, 0.22, 1))}" fill="${M.ochre}"/>`; }
    s += `<path d="${D(PL([[-6.6, -14.5], [-5.9, -14.6], [-5.6, -6], [-6.3, -3.8], [-6.6, -5]]))}" fill="${M.jarT}" opacity=".9"/><path d="${D(PL([[6.5, -14], [5.8, -13.2], [5.5, -8], [6.2, -4.6], [6.6, -6]]))}" fill="${M.jarT}" opacity=".9"/>`;
    s += `<path d="${D(PL([[-4.9, -15.2], [-3.2, -15.6], [-4.4, -11.5], [-5.6, -12.2]]))}" fill="${M.jarChip}" opacity=".35"/><path d="${D(PL([[3.2, -14.4], [4.6, -13.6], [3.4, -9.8], [2.6, -10.6]]))}" fill="${M.jarChip}" opacity=".35"/>`;
    if (state === "fogged") { s += `<path d="${D(PL([[-6.8, -16], [6.8, -16], [6.8, -0.5], [-6.8, -0.5]]))}" fill="${M.jarChip}" opacity=".3"/>`; for (let i = 0; i < 16; i++) s += `<circle cx="${n(cx(jit(seed + i * 3, 5.8)))}" cy="${n(y - (2 + hash(seed + i * 5) * 13) * k)}" r="${n(px(k, 0.28 + 0.3 * hash(seed + i), 1.4))}" fill="${M.netFold}" opacity=".5"/>`; s += line([P(-4, -10), P(-1, -12.2), P(2.4, -10.4)], M.netFold, px(k, 0.5, 2), 0.45); }
    if ((st.print ?? 0) > 0) {   // SHOT SPEC MISSING 4 (shot 16): the Adze's ROOT PRINT wiped into the fog: a palm pad + THREE tapered root lobes (long middle, curled tips), 6 u wide x 8 u tall, centre st.printAt (default (0.4, -8)); print 0..1 = how much has appeared (fades in from the pad up the lobes)
      const pr = clamp(st.print), pc = st.printAt ?? [0.4, -8], Q = (a, b) => P(pc[0] + a, pc[1] + b), pa = n(0.82 * Math.min(1, pr * 2)), lobes = [[[-1.7, 0.4], [-2.4, -1.8], [-2.9, -3.3], [-2.4, -4.2]], [[0.1, 0.2], [0.2, -2.4], [0.3, -4.2], [-0.2, -5.2]], [[1.8, 0.6], [2.6, -1.4], [3.0, -2.6], [3.4, -3.4]]];
      const fog = (cols, w0, w1, sw) => `<path d="${LK.taper(cols, w0, w1, sw, seed + 41)}" fill="${M.jar}" opacity="${pa}"/>`;
      s += `<path d="${blobD(ell(Q(0, 1.6)[0], Q(0, 1.6)[1], 2.7 * k, 1.9 * k, seed + 40, 14, 0.05))}" fill="${M.jar}" opacity="${pa}"/>`;   // the pad
      lobes.forEach((lb, j) => { const ln = clamp(pr * 3.2 - 0.9 * j * 0.4 - 0.2); if (ln <= 0.02) return; const pts = lb.map(([a, b], q) => Q(a * 1, b * 1)), cut = Math.max(2, Math.round(pts.length * ln)), sub = pts.slice(0, Math.min(pts.length, Math.max(2, cut))); s += fog(sub, 2.1 * k, 0.8 * k, 0.5 * k); });
      s += `<path d="${blobD(ell(Q(0, 1.6)[0], Q(0, 1.6)[1], 2.7 * k, 1.9 * k, seed + 40, 14, 0.05))}" fill="none" stroke="${M.jarChip}" stroke-width="${n(px(k, 0.12, 1.2))}" opacity="${n(0.5 * pr)}"/>`;
    }
    if (state === "cracked") { s += line([P(-3.2, -16.6), P(-2.3, -13.8), P(-3.3, -11.2), P(-1.7, -8.4), P(-2.4, -5.8)], M.jarL, px(k, 0.22, 2)) + line([P(-3.2, -16.6), P(-2.3, -13.8), P(-3.3, -11.2), P(-1.7, -8.4), P(-2.4, -5.8)], M.jarChip, px(k, 0.1, 1), 0.8) + line([P(-2.3, -13.8), P(0.2, -12.6), P(1.4, -9.6)], M.jarL, px(k, 0.16, 1.5)) + line([P(-3.3, -11.2), P(-5.6, -10.2)], M.jarL, px(k, 0.14, 1.5)); s += `<path d="${D(PL([[-5.6, -17], [-3.4, -17], [-4.5, -15.5], [-5.7, -15.2]]))}" fill="${M.jarL}"/>`; }
    s += `</g>`;
    // woven lid on the neck: skirt, top disc with herringbone, three lip bands, three paired loop ties, the red hair-tie loop under it
    if (st.lid !== false) {
      s += shape(PL([[-7.4, -17.2], [-7.1, -15.4], [-4, -14.6], [0, -14.4], [4, -14.6], [7.1, -15.4], [7.4, -17.2]]), M.ochre, M.ochreT, M.ochreL, seed + 1, { raw: true, ink: px(k, 0.25, 2.5), np: 2 });
      for (let b = 0; b < 3; b++) s += `<path d="M${n(cx(-7.1))},${n(y + (-16.7 + b * 0.55) * k)} Q${n(cx(0))},${n(y + (-15.4 + b * 0.55) * k)} ${n(cx(7.1))},${n(y + (-16.7 + b * 0.55) * k)}" fill="none" stroke="${M.ochreL}" stroke-width="${n(px(k, 0.16, 1.2))}" opacity=".7"/>`;
      const topE = ell(x, y - 17.3 * k, 7.5 * k, 2.1 * k, seed + 2, 20, 0.01); let hb = "";
      for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const ex = cx(-6.6 + c * 1.7 + (r % 2) * 0.5), ey = y + (-18.5 + r * 0.7) * k, a = (r + c) % 2 ? 0.7 : -0.7, dx = Math.cos(a) * 0.9 * k, dy = Math.sin(a) * 0.9 * k * 0.5; hb += `<path d="M${n(ex - dx)},${n(ey - dy)} L${n(ex + dx)},${n(ey + dy)}" stroke="${(r + c) % 2 ? M.ochreT : M.ochre}" stroke-width="${n(px(k, 0.5, 2))}" stroke-linecap="round" opacity=".95"/>`; }
      s += shape(topE, M.ochre, M.ochreT, M.ochreL, seed + 3, { raw: true, smooth: true, ink: px(k, 0.25, 2.5), np: 1, in: hb });
      [-3.9, 0.45, 4].forEach((bx, i) => { for (const dx of [-0.25, 0.25]) s += `<path d="M${n(cx(bx + dx))},${n(y - 16.8 * k + (1 - Math.abs(bx) / 8) * 0 )} v${n(2.3 * k)}" stroke="${M.ochreL}" stroke-width="${n(px(k, 0.5, 3))}" stroke-linecap="round"/><path d="M${n(cx(bx + dx))},${n(y - 16.8 * k)} v${n(2.3 * k)}" stroke="${M.ochre}" stroke-width="${n(px(k, 0.28, 1.6))}" stroke-linecap="round"/>`; });
      if (st.cord !== false) s += `<path d="M${n(cx(-6.5))},${n(y - 14.5 * k)} Q${n(cx(0))},${n(y - 12.9 * k)} ${n(cx(6.5))},${n(y - 14.5 * k)}" fill="none" stroke="${M.puffTie}" stroke-width="${n(px(k, 0.42, 2))}" stroke-linecap="round"/><ellipse cx="${n(cx(3.4))}" cy="${n(y - 13.3 * k)}" rx="${n(0.8 * k)}" ry="${n(0.55 * k)}" fill="none" stroke="${M.puffTie}" stroke-width="${n(px(k, 0.28, 1.6))}"/>` + line([P(3.4, -12.9), P(3.9, -11), P(3.2, -10.2)], M.puffTie, px(k, 0.28, 1.6)) + line([P(3.6, -12.9), P(4.5, -11.4)], M.puffTie, px(k, 0.28, 1.6));
    }
  }
  return s;
};
PR.shards = (x, y, k, st = {}) => {
  const sp = st.spread ?? 1, seed = st.seed ?? 11; let s = "";
  for (let i = 0; i < 12; i++) {
    const cx = x + jit(seed + i * 5, 26 * sp) * k, cy = y + jit(seed + i * 7 + 1, 6 * sp) * k * 0.55, r = (1.6 + hash(seed + i * 3) * 4.8) * k, a = hash(seed + i) * 6.28;
    const pts = [0, 1, 2].map((j) => [cx + Math.cos(a + j * 2.2 + jit(seed + i + j, 0.5)) * r, cy + Math.sin(a + j * 2.2 + jit(seed + i + j * 3, 0.5)) * r * 0.5]);
    s += shape(pts, "#526B98", M.jarT, M.jarL, seed + i, { raw: true, ink: 2, np: 1 });
    if (i % 3 === 0) s += `<circle cx="${n(pts[0][0])}" cy="${n(pts[0][1])}" r="${n(Math.max(1.6, 0.25 * k))}" fill="${M.jarChip}" opacity=".8"/>`;
  }
  return s;
};
PR.bowl = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), oil = st.oil ?? 1, seed = st.seed ?? 21;
  let s = shape(PL([[-6, 0], [-9.5, -3], [-11, -6.2], [-10.6, -7.6], [10.6, -7.6], [11, -6.2], [9.5, -3], [6, 0]]), M.potS, M.potST, M.potSL, seed, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), in: [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${n(x + (-7.5 + i * 2.5) * k)}" cy="${n(y - 3.6 * k)}" r="${n(px(k, 0.35, 1.5))}" fill="${M.ochre}"/>`).join("") });
  s += `<path d="${blobD(ell(x, y - 7.3 * k, 11 * k, 2.25 * k, seed + 1, 18, 0.01))}" fill="${M.potST}" stroke="${M.potSL}" stroke-width="${n(px(k, 0.28, 2.5))}"/>`;
  if (oil > 0) s += `<path d="${blobD(ell(x, y - 7.2 * k + (1 - oil) * 0.6 * k, 9.4 * k, (1.7 - (1 - oil) * 0.5) * k, seed + 2, 18, 0.01))}" fill="${M.oilSpill}" stroke="${M.oilRim}" stroke-width="${n(px(k, 0.2, 1.5))}"/><path d="${blobD(ell(x - 2.6 * k, y - 7.5 * k, 3.6 * k, 0.5 * k, seed + 3, 10, 0.02))}" fill="${M.oil}"/><path d="${blobD(ell(x + 3.4 * k, y - 7 * k, 1.8 * k, 0.3 * k, seed + 4, 8, 0.02))}" fill="${M.oil}"/>`;
  else s += `<path d="${blobD(ell(x, y - 7.1 * k, 9.4 * k, 1.7 * k, seed + 2, 18, 0.01))}" fill="${M.potSL}"/><path d="${blobD(ell(x + 1 * k, y - 6.7 * k, 4 * k, 0.4 * k, seed + 5, 10, 0.03))}" fill="${M.oilSpill}" opacity=".55"/>`;
  return s;
};
PR.coconut = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 31; let s = "";
  const fib = (cx0, cy0, rr, n0) => Array.from({ length: n0 }, (_, i) => { const a = -2.5 + i / (n0 - 1) * 1.9 + jit(seed + i, 0.1); return line([P(cx0 + Math.cos(a) * rr * 0.15, cy0 + Math.sin(a) * rr * 0.15), P(cx0 + Math.cos(a) * rr * 0.65, cy0 + Math.sin(a) * rr * 0.7), P(cx0 + Math.cos(a + 0.2) * rr, cy0 + Math.sin(a + 0.2) * rr)], i % 2 ? M.huskT : M.huskL, px(k, 0.28, 1.4), 0.75); }).join("");
  if ((st.state ?? "whole") === "whole") {
    s += shape(PL([[-5.2, -0.2], [-6.5, -4], [-6, -8], [-3, -10.8], [0, -11.2], [3, -10.8], [6, -8], [6.5, -4], [5.2, -0.2], [0, 0.3]]), M.husk, M.huskT, M.huskL, seed, { raw: true, smooth: true, ink: px(k, 0.28, 2.5), in: fib(0, -10.6, 10.4, 12) });
  } else {
    for (const [dx, rot, sg] of [[-4.2, -12, -1], [4.4, 10, 1]]) {
      const cx0 = x + dx * k, cy0 = y - 4.8 * k;
      s += shape(ell(cx0 + sg * 0.9 * k, cy0 + 0.5 * k, 4.4 * k, 5.2 * k, seed + dx, 14, 0.04, rot * Math.PI / 180), M.husk, M.huskT, M.huskL, seed + dx, { raw: true, smooth: true, ink: px(k, 0.28, 2.5), np: 2 });
      s += shape(ell(cx0, cy0, 3.7 * k, 4.8 * k, seed + dx + 1, 14, 0.03, rot * Math.PI / 180), M.meat, M.meatT, M.huskL, seed + dx + 1, { raw: true, smooth: true, ink: px(k, 0.2, 2), np: 1 });
      s += `<path d="${blobD(ell(cx0, cy0 + 0.3 * k, 2.4 * k, 3.4 * k, seed + dx + 2, 12, 0.04, rot * Math.PI / 180))}" fill="${M.meatT}"/>`;
    }
  }
  return s;
};
PR.lamp = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 41, fl = st.flame ?? 0.45, lit = st.lit !== false && fl > 0, close = st.close ?? k >= 18, t = st.t ?? 0;
  const B = lit && close ? [M.lampLit, M.lampLitT, M.lampLitL] : [M.lampOff, M.lampOffT, M.lampOffL];
  let s = shape(PL([[-2.9, 0], [2.9, 0], [2.1, -6.2], [-2.1, -6.2]]), B[0], B[1], B[2], seed, { raw: true, ink: px(k, 0.3, 2.5), np: 1 });
  let chev = ""; for (let i = 0; i < 8; i++) { const cx0 = -7.7 + i * 2.2; chev += line([P(cx0 - 0.8, -8.2), P(cx0, -9.6), P(cx0 + 0.8, -8.2)], M.ochre, px(k, 0.34, 1.6)); }
  const litSide = lit ? `<path d="${D(PL([[1, -13], [13, -13], [13, -5], [1, -5]]))}" fill="${M.lampLit}" opacity="${close ? 0.3 : 0.45}"/>` : "";
  s += shape(PL([[-9.2, -11.8], [-8, -8.4], [-4.6, -6.2], [0, -5.7], [4.6, -6.2], [8, -8.4], [9.3, -10.6], [12.2, -12.9], [9.4, -12.5], [-9, -12.5]]), B[0], B[1], B[2], seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), in: litSide + chev });
  s += `<path d="${blobD(ell(x, y - 12.4 * k, 9 * k, 1.25 * k, seed + 2, 16, 0.01))}" fill="${B[1]}" stroke="${B[2]}" stroke-width="${n(px(k, 0.2, 2))}"/><path d="${blobD(ell(x + 0.4 * k, y - 12.3 * k, 7.4 * k, 0.8 * k, seed + 3, 14, 0.01))}" fill="${lit ? M.oil : B[2]}" opacity="${lit ? 0.9 : 0.8}"/>`;
  if (lit) {
    const [wx, wy] = P(11.3, -13.1), h = (3 + 7 * fl) * k;
    s += LK.lightBlobs(wx, wy - h * 0.5, [h * 1.7, h * 1.1], M.lampPool, [0.2, 0.22], seed + 5, 1);
    s += `<path d="M${n(wx)},${n(wy)} l${n(0.3 * k)},${n(0.5 * k)}" stroke="${B[2]}" stroke-width="${n(px(k, 0.35, 2))}"/>` + flame(wx, wy, h, k, t, seed, [M.flame, M.flameCore]);
  }
  return s;
};
PR.lampSmash = (x, y, k, st = {}) => {
  const dir = st.dir ?? -1, run = clamp(st.run ?? 1), fl = clamp(st.flame ?? run), t = st.t ?? 0, seed = st.seed ?? 51, P = (a, b) => [x + dir * a * k, y + b * k];
  const rise = st.rise ?? -8.5, cy = (tt) => rise * tt + 1.7 * Math.sin(tt * 6.2) * (1 - 0.3 * tt), wd = (tt) => lerp(4.8, 2.2, tt) + 1.2 * Math.sin(tt * 9.5 + 1);
  let s = "";
  const N = 14, ts = Array.from({ length: N + 1 }, (_, i) => i / N * Math.max(0.05, run));
  const top = ts.map((tt) => P(74 * tt + 0, cy(tt) - wd(tt) / 2)), bot = ts.map((tt) => P(74 * tt, cy(tt) + wd(tt) / 2)).reverse();
  const rim = M.oilRim, oilS = (pts, sd, ink = 3) => shape(pts, M.oil, M.oilSpill, rim, sd, { amp: 2, per: 40, ink, np: 3, pa: 0.5, smooth: false });
  [0.28, 0.52, 0.78].filter((lt) => lt <= run).forEach((lt, i) => { const c = P(74 * lt, cy(lt) + wd(lt) / 2 + 1.4); s += oilS(ell(c[0], c[1], (3.6 - i * 0.5) * k, (1.9 - i * 0.2) * k, seed + i * 3, 12, 0.12), seed + 9 + i); });
  s += oilS(top.concat(bot), seed + 20, 3);
  for (let i = 0; i < 9; i++) { const tt = hash(seed + i * 3) * Math.max(0.1, run), c = P(74 * tt + jit(seed + i, 3), cy(tt) + (hash(seed + i * 5) > 0.5 ? 1 : -1) * (wd(tt) / 2 + 1.2 + hash(seed + i * 7) * 3)), rr = (0.7 + hash(seed + i * 11) * 2.7) * k; s += `<path d="${blobD(ell(c[0], c[1], rr, rr * 0.4, seed + i, 8, 0.1))}" fill="${M.oil}" stroke="${rim}" stroke-width="2"/>`; }
  // the lamp body: broken bowl tilted on its side + five pieces + two surviving zigzag strips
  const bp = [[-9, -10], [-8, -6], [-4, -3], [1, -2.6], [6, -3.6], [9, -6.5], [8.6, -11], [3, -9.2], [-3, -10.6]].map(([a, b]) => P(-a * 0.9 - 6, b * 0.9 + 1));
  s += shape(bp, M.lampLit, M.lampLitT, M.lampLitL, seed + 30, { raw: true, smooth: true, ink: px(k, 0.3, 3) });
  s += line([P(-12, -9), P(-10.6, -6.4), P(-9.2, -8.8), P(-7.8, -6.2)], M.ochre, px(k, 0.34, 1.8)) + line([P(-3, -7), P(-1.6, -4.6), P(-0.4, -6.8)], M.ochre, px(k, 0.34, 1.8));
  for (let i = 0; i < 5; i++) { const c = P(-3 - i * 3.4 + jit(seed + i, 4) - 4, -2.4 + jit(seed + i * 3, 3.2) + (i % 2) * 3), r = (1.1 + hash(seed + i * 7) * 1.6) * k, a = hash(seed + i); s += shape([0, 1, 2, 3].map((j) => [c[0] + Math.cos(a * 6 + j * 1.6 + jit(seed + i + j, 0.6)) * r, c[1] + Math.sin(a * 6 + j * 1.6 + jit(seed + i + j * 3, 0.6)) * r * 0.6]), i % 2 ? M.lampLitT : M.lampLit, M.lampLitT, M.lampLitL, seed + 40 + i, { raw: true, ink: 2, np: 1 }); }
  // the fire runs on the oil: nested tongues, the lead tongue tallest and climbing
  if (fl > 0) { const m = Math.max(2, Math.round(7 * fl)); for (let j = 0; j < m; j++) { const tt = fl * run * (j + 0.4) / m, lead = j === m - 1, c = P(74 * tt, cy(tt)), h = (lead ? 17 + 8 * hash(seed + 1) : 4 + 6 * hash(seed + j * 3)) * k * (0.6 + 0.4 * fl); s += flame(c[0], c[1] + k, h, k, t + j * 0.37, seed + j, [M.fire, M.fireHot, M.fireCore], lead ? -dir * -0.2 : 0); } }
  return s;
};
PR.pot = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 61, cx = (a) => x + a * k;
  const half = [[12, -55], [13, -53.4], [10, -50], [19, -42], [24.5, -30], [25, -22], [22, -10], [13.5, 0]];
  const body = PL([...half.slice().reverse().map(([a, b]) => [-a, b]), ...half]);
  let inn = "", zz = (yy, amp, c) => { const pts = []; for (let i = -6; i <= 6; i++) pts.push(P(i * 4.2, yy + (i % 2 ? -amp : amp))); return line(pts, c, px(k, 1.1, 3)); };
  for (let r of [-45.5, -17.5]) for (let i = -6; i <= 6; i++) inn += `<circle cx="${n(cx(i * 4))}" cy="${n(y + r * k)}" r="${n(px(k, 0.85, 2))}" fill="${M.ochre}"/>`;
  inn += zz(-34, 3.4, M.ochre) + zz(-27, 3.4, M.ochreT) + `<path d="M${n(cx(-30))},${n(y - 40.5 * k)} H${n(cx(30))} M${n(cx(-30))},${n(y - 22 * k)} H${n(cx(30))} M${n(cx(-30))},${n(y - 12.5 * k)} H${n(cx(30))}" stroke="${M.potL}" stroke-width="${n(px(k, 0.5, 2))}" opacity=".7"/>`;
  inn += `<path d="${D(PL([[-30, -56], [-17, -56], [-22, 0], [-30, 0]]))}" fill="${M.potT}" opacity=".5"/>`;
  let s = shape(body, M.pot, M.potT, M.potL, seed, { raw: true, smooth: true, ink: px(k, 0.34, 3), in: inn, pa: 0.5 });
  if (st.cover !== false) {
    let wv = ""; for (let i = -6; i <= 6; i++) wv += line([P(i * 2, -58.4), P(i * 2 + 1.2, -53)], i % 2 ? M.ochreT : M.ochreL, px(k, 0.28, 1.2), 0.7);
    s += shape(ell(x, y - 55.7 * k, 13.2 * k, 3.1 * k, seed + 1, 18, 0.02), M.ochre, M.ochreT, M.ochreL, seed + 1, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 2, in: wv });
  }
  if (st.dipper !== false) {
    s += shape(taperPts(P(-3, -60.5), P(-8.6, -66.6), 2.2 * k, 1.1 * k), M.frond, M.frondT, M.frondL, seed + 2, { raw: true, ink: px(k, 0.2, 2), np: 1 });
    s += shape(ell(x + 7.3 * k, y - 59.6 * k, 6.4 * k, 3.5 * k, seed + 3, 14, 0.03, -0.18), M.frond, M.frondT, M.frondL, seed + 3, { raw: true, smooth: true, ink: px(k, 0.3, 2.5), np: 2 });
    s += `<path d="${blobD(ell(x + 7.6 * k, y - 60.3 * k, 4.7 * k, 2 * k, seed + 4, 12, 0.03, -0.18))}" fill="${M.frondL}" opacity=".75"/>`;
  }
  return s;
};
const taperPts = (a, b, w0, w1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]]; };
PR.smallPot = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 71, half = [[8, -32], [8.6, -30.4], [6.4, -28], [12.5, -22], [14, -14], [11.5, -5], [8, 0]];
  let inn = ""; for (let i = 0; i < 8; i++) inn += `<circle cx="${n(x + (-9.8 + i * 2.8) * k)}" cy="${n(y - 18 * k)}" r="${n(px(k, 0.5, 1.6))}" fill="${M.ochre}"/>`;
  const zp = []; for (let i = -5; i <= 5; i++) zp.push(P(i * 2.7, -10 + (i % 2 ? -1.3 : 1.3)));
  inn += line(zp, M.ochre, px(k, 0.6, 2));
  return shape(PL([...half.slice().reverse().map(([a, b]) => [-a, b]), ...half]), M.potS, M.potST, M.potSL, seed, { raw: true, smooth: true, ink: px(k, 0.3, 3), in: inn });
};
PR.ashPile = (x, y, k, st = {}) => {
  const w = st.w ?? 40, seed = st.seed ?? 81, P = (a, b) => [x + a * w / 40 * k, y + b * k], sp = st.spark ?? 0, halo = st.halo ?? 90; let s = "";
  const pts = [[-20, 0], [-17, -2.6], [-12, -3.4], [-9, -5.8], [-4, -6.6], [0, -8], [5, -6.4], [9, -6.9], [13, -4], [17, -2.4], [20, 0], [8, 0.9], [-8, 0.9]].map(([a, b]) => P(a, b));
  let fl = ""; for (let i = 0; i < 12; i++) { const a = P(jit(seed + i * 3, 16), -0.8 - hash(seed + i * 5) * 5.4), l = (4 + 8 * hash(seed + i * 7)) * 0.7; fl += `<path d="M${n(a[0])},${n(a[1])} l${n(l)},${n(jit(seed + i, 2))}" stroke="${i % 3 ? M.ashT : M.teeth}" stroke-width="${n(1.5 + hash(seed + i) * 1.5)}" stroke-linecap="round" opacity="${i % 3 ? 0.9 : 0.55}"/>`; }
  s += shape(pts, M.ash, M.ashT, M.ashL, seed, { raw: true, smooth: true, ink: 2, in: fl, pa: 0.55 });
  if (sp > 0) { const c = P(3.6, -7.3), r = Math.max(3, 0.55 * k); s += LK.lightBlobs(c[0], c[1], [halo * 0.5, halo * 0.3], M.glowMacro, [0.2 * sp, 0.3 * sp], seed + 3, 0.9) + `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="${M.glowMacro}" opacity="${n(sp)}"/><circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r * 0.5)}" fill="${M.flyTailHi}" opacity="${n(sp)}"/>`; }
  return s;
};
PR.ashBasket = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), seed = st.seed ?? 91, ash = st.ash ?? 1; let inn = "";
  for (let i = 0; i < 24; i++) { const a = i / 23 * Math.PI, p0 = P(Math.cos(a) * -14.6, -12.5 + Math.sin(a) * 3), p1 = P(Math.cos(a) * -14.6 * 0.97, -12.5 + Math.sin(a) * 3 + 2.2); inn += line([p0, p1], M.frondL, px(k, 0.2, 1.5), 0.8); }
  for (const yy of [-9.4, -5.6]) { const zp = []; for (let i = -7; i <= 7; i++) zp.push(P(i * 1.9, yy + (i % 2 ? -0.8 : 0.8))); inn += line(zp, M.ochre, px(k, 0.34, 1.5)); }
  for (let i = 0; i < 15; i++) inn += `<circle cx="${n(x + (-13 + i * 1.86) * k)}" cy="${n(y - 2.6 * k)}" r="${n(px(k, 0.28, 1.2))}" fill="${M.frondL}"/>`;
  for (let i = -4; i <= 4; i++) inn += `<path d="M${n(x + i * 3.2 * k)},${n(y - 11 * k)} Q${n(x + i * 3.5 * k)},${n(y - 6 * k)} ${n(x + i * 2 * k)},${n(y)}" fill="none" stroke="${M.frondL}" stroke-width="${n(px(k, 0.14, 1))}" opacity=".5"/>`;
  let s = shape(PL([[-15, -12.5], [-13.2, -6], [-10, -1.4], [-6, 0], [6, 0], [10, -1.4], [13.2, -6], [15, -12.5], [0, -9.6]]), M.frond, M.frondT, M.frondL, seed, { raw: true, smooth: true, ink: px(k, 0.26, 3), in: inn });
  s += `<path d="${blobD(ell(x, y - 12.5 * k, 15 * k, 3 * k, seed + 1, 18, 0.01))}" fill="${M.frondT}" stroke="${M.frondL}" stroke-width="${n(px(k, 0.22, 2.5))}"/><path d="${blobD(ell(x, y - 12.7 * k, 12.6 * k, 2.2 * k, seed + 2, 16, 0.02))}" fill="${M.frondL}"/>`;
  if (ash > 0) s += shape(PL([[-11.5, -12.4], [-8, -14.6], [-3, -15.6 - ash], [3, -16.2 - ash * 1.2], [8, -14.8], [11.5, -12.4]]), M.ash, M.ashT, M.ashL, seed + 3, { raw: true, smooth: true, ink: px(k, 0.16, 2), np: 2 });
  return s;
};
PR.broom = (x, y, k, st = {}) => {
  const P = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 101; let s = "";
  for (let i = 0; i < 16; i++) { const u = i / 15 - 0.5, tx = u * 3.2 + jit(seed + i, 0.3), tt = u * 4.4 + jit(seed + i * 3, 0.3), bx = u * 15 + jit(seed + i * 5, 1.2), a = P(tx, -55 + hash(seed + i * 7) * 3), b = P(tt, -38), c = P(bx * 0.7, -17), d = P(bx, 0 - hash(seed + i * 9) * 1.2);
    s += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])} Q${n(c[0])},${n(c[1])} ${n(d[0])},${n(d[1])}" fill="none" stroke="${M.beamL}" stroke-width="${n(px(k, 0.95, 3.4))}" stroke-linecap="round"/><path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])} Q${n(c[0])},${n(c[1])} ${n(d[0])},${n(d[1])}" fill="none" stroke="${i % 3 === 0 ? M.beamT : i % 3 === 1 ? M.beam : M.frondT}" stroke-width="${n(px(k, 0.6, 2))}" stroke-linecap="round"/>`; }
  for (let b = 0; b < 3; b++) { const yy = -45 + b * 3.4; s += `<path d="M${n(x - 3.3 * k)},${n(y + yy * k)} Q${n(x)},${n(y + (yy + 0.7) * k)} ${n(x + 3.3 * k)},${n(y + yy * k)}" fill="none" stroke="${M.ochreL}" stroke-width="${n(px(k, 1.1, 4))}" stroke-linecap="round"/><path d="M${n(x - 3.3 * k)},${n(y + yy * k)} Q${n(x)},${n(y + (yy + 0.7) * k)} ${n(x + 3.3 * k)},${n(y + yy * k)}" fill="none" stroke="${M.ochre}" stroke-width="${n(px(k, 0.7, 2.4))}" stroke-linecap="round"/>`; }
  return s;
};
PR.torch = (x, y, k, st = {}) => {
  const fl = clamp(st.flame ?? 1), t = st.t ?? 0, seed = st.seed ?? 111, P = (a, b) => [x + a * k, y + b * k]; let s = `<g transform="rotate(${n(st.rot ?? 0)} ${n(x)} ${n(y)})">`;
  let inn = ""; for (let i = 0; i < 14; i++) inn += line([P(jit(seed + i, 3), -2 - hash(seed + i * 3) * 8), P(jit(seed + i * 5, 3.2), -30 - hash(seed + i * 7) * 36)], i % 2 ? M.frondL : M.frondT, px(k, 0.4, 1.5), 0.7);
  for (const yy of [-12, -34, -56]) for (let b = 0; b < 3; b++) inn += `<path d="M${n(x - 6 * k)},${n(y + (yy - b * 1.4) * k)} Q${n(x)},${n(y + (yy - b * 1.4 + 0.8) * k)} ${n(x + 6 * k)},${n(y + (yy - b * 1.4) * k)}" fill="none" stroke="${M.ochre}" stroke-width="${n(px(k, 0.7, 2.4))}"/>`;
  for (let i = 0; i < 5; i++) { const a = -2.2 + i * 0.6; s += `<path d="${D([P(Math.cos(a) * 1.5, -68), P(Math.cos(a) * 8, -75 + Math.sin(a) * 4), P(Math.cos(a) * 2.5 + 1, -70)])}" fill="${M.frond}" stroke="${M.frondL}" stroke-width="2"/>`; }
  s += shape(taperPts(P(0, 0), P(0, -70), 6 * k, 9.5 * k), M.frond, M.frondT, M.frondL, seed, { raw: true, ink: px(k, 0.28, 3), in: inn });
  if (fl > 0) { const h = 35 * k * fl, bx = x, by = y - 71 * k; s += LK.lightBlobs(bx, by - h * 0.45, [h * 1.5, h * 0.95], M.firePool, [0.18, 0.2], seed + 3, 1) + flame(bx, by, h, k, t, seed, [M.fire, M.fireHot, M.fireCore]); }
  return s + "</g>";
};
export const prop = (kind, x, y, k, st = {}, t = 0) => PR[kind](x, y, k, { t, ...st });
export const PROP_KINDS = Object.keys(PR);

// ---------------------------------------------------------------- mat, net
// mat(quad [TL, TR, BR, BL], st): weave of 42 diagonals + 8 cross bands + fringe, mat colours (far = unlit side of the room)
export function mat(q, st = {}) {
  const seed = st.seed ?? 3, B = st.far ? [M.matFar, M.matFarT, M.matFarL] : [M.mat, M.matT, M.matL]; let inn = "";
  for (let i = -6; i < 44; i++) { const a = bil(q, clamp(i / 42), 0), b = bil(q, clamp((i + 6) / 42), 1); inn += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${i % 2 ? B[1] : B[2]}" stroke-width="3" opacity="${i % 2 ? 0.55 : 0.3}"/>`; }
  for (let j = 1; j < 8; j++) { const a = bil(q, 0, j / 8), b = bil(q, 1, j / 8); inn += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${B[2]}" stroke-width="3.5" opacity=".6"/>`; inn += `<path d="${D([bil(q, 0, j / 8 - 0.045), bil(q, 1, j / 8 - 0.045), bil(q, 1, j / 8 - 0.02), bil(q, 0, j / 8 - 0.02)])}" fill="${M.ochre}" opacity="${j % 2 ? 0.28 : 0.12}"/>`; }
  let s = shape(q, B[0], B[1], B[2], seed, { raw: true, ink: 3, in: inn, amp: 2 });
  if (st.fringe !== false) for (let i = 0; i < 20; i++) { const a = bil(q, (i + 0.5) / 20, 1), b = bil(q, (i + 0.5) / 20 + jit(seed + i, 0.01), 1.07 + hash(seed + i * 3) * 0.02); s += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${B[2]}" stroke-width="2.4" stroke-linecap="round"/>`; }
  return s;
}
const hull = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const a of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], a) <= 0) lo.pop(); lo.push(a); }
  for (const a of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], a) <= 0) up.pop(); up.push(a); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
// net(o): the mosquito net as a pale veil. o { ring: [[x, y] x 14..18 points of the 60 u top ring], base: [[x, y] x4 skirt corners], full: true (the veil fills the frame: boy's view),
//   hole { x, y, r } px or null, darn { x, y, s } px or null, torn 0..1, seed, beam [x, y] (where the cord meets the beam) or null, tear: [[x, y]...] }
export function net(o) {
  const seed = o.seed ?? 7, ring = o.ring ?? [], base = o.base ?? [], full = o.full, tn = o.torn ?? 0;
  const hl = full ? [[-30, -30], [1110, -30], [1110, 1950], [-30, 1950]] : hull(ring.concat(base)), cid = uid("n"); let holes = "";
  const rag = (cx, cy, r, sd, N = 9) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.283 + jit(sd + i, 0.3), rr = r * (0.55 + 0.9 * hash(sd + i * 3)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]; });
  const hs = []; if (o.hole) hs.push(rag(o.hole.x, o.hole.y, o.hole.r, seed + 1));
  if (tn > 0 && o.hole) { const h = o.hole; hs.push([[h.x - h.r * 2.6, h.y - h.r * 1.1], [h.x - h.r * 1.8, h.y + h.r * 0.4 + tn * h.r * 5], [h.x - h.r * 1.2, h.y - h.r * 0.9]], [[h.x + h.r * 1.8, h.y - h.r * 2.4], [h.x + h.r * 2.6 + tn * h.r, h.y + h.r * 1.2 + tn * h.r * 4], [h.x + h.r * 3.1, h.y - h.r * 1.6]]); hs.push(rag(h.x - h.r * 3.4, h.y + h.r * 2.8, h.r * 0.55, seed + 5, 6), rag(h.x + h.r * 0.4, h.y + h.r * 3.4, h.r * 0.7, seed + 6, 7)); }
  const d = D(hl) + hs.map((p) => D(p)).join("");
  let s = `<clipPath id="${cid}"><path d="${D(hl)}"/></clipPath><path d="${d}" fill="${M.net}" opacity="${full ? 0.15 : 0.26}" fill-rule="evenodd"/>`;
  const pid = uid("m"); s += `<pattern id="${pid}" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0,0 L7,7 M7,0 L0,7" stroke="${M.netFold}" stroke-width="1" fill="none"/></pattern>`;   // sparse 7 px mesh hatch
  s += `<g clip-path="url(#${cid})">${LK.patches(bbox(hl), [M.netT], seed + 2, 4, 0.18)}<path d="${d}" fill="url(#${pid})" opacity=".09" fill-rule="evenodd"/>`;
  if (full) for (let i = 0; i < 4; i++) { const x = 130 + i * 270 + jit(seed + i * 3, 40), w = 70 + 30 * hash(seed + i); s += `<path d="M${n(x)},-20 Q${n(x + 30)},900 ${n(x - 20)},1950 L${n(x + w - 20)},1950 Q${n(x + w + 30)},900 ${n(x + w)},-20Z" fill="${M.netT}" opacity=".07"/>`; }   // soft vertical folds (shade bands)
  // 6-8 seeded folds from the ring to the skirt (never a grid)
  const nf = full ? 5 : 6 + Math.floor(hash(seed) * 3);
  for (let i = 0; i < nf; i++) {
    const a = full ? [jit(seed + i * 5, 520) + 540, -20] : (ring[Math.floor(hash(seed + i * 5) * ring.length)] ?? [540, 0]), b = full ? [a[0] + jit(seed + i * 9, 360), 1950] : (base[i % 4] ? [lerp(base[i % 4][0], base[(i + 1) % 4][0], hash(seed + i * 7)), lerp(base[i % 4][1], base[(i + 1) % 4][1], hash(seed + i * 7))] : a);
    const m = [lerp(a[0], b[0], 0.5) + jit(seed + i * 11, 26), lerp(a[1], b[1], 0.5)];
    s += `<path d="M${n(a[0])},${n(a[1])} Q${n(m[0])},${n(m[1])} ${n(b[0])},${n(b[1])}" fill="none" stroke="${M.netFold}" stroke-width="2" opacity="${full ? 0.3 : i % 3 ? 0.5 : 0.62}"/>`;
    if (i % 3 === 0) s += `<path d="M${n(a[0] + 5)},${n(a[1])} Q${n(m[0] + 6)},${n(m[1])} ${n(b[0] + 5)},${n(b[1])}" fill="none" stroke="${M.netFold}" stroke-width="2" opacity=".32"/>`;
  }
  s += "</g>";
  if (!full && base.length) { s += `<path d="${D(base)}" fill="none" stroke="${M.netFold}" stroke-width="3" opacity=".5"/>`; }
  if (!full && ring.length) { s += `<path d="${D(ring)}" fill="none" stroke="${M.netFold}" stroke-width="3.5" opacity=".7"/>`; if (o.beam) s += `<path d="M${n(o.beam[0])},${n(o.beam[1])} L${n(ring[0][0])},${n(ring[0][1])} M${n(o.beam[0])},${n(o.beam[1])} L${n(ring[Math.floor(ring.length / 2)][0])},${n(ring[Math.floor(ring.length / 2)][1])}" stroke="${M.ochre}" stroke-width="3" opacity=".8"/>`; }
  // the hole: loose threads, and the old darn a hand-span away (ochre thread, square)
  if (o.hole) { const h = o.hole; for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4, p0 = [h.x + Math.cos(a) * h.r * 0.9, h.y + Math.sin(a) * h.r * 0.8]; s += `<path d="M${n(p0[0])},${n(p0[1])} q${n(Math.cos(a) * h.r * 0.5)},${n(Math.sin(a) * h.r * 0.5 + h.r * 0.5)} ${n(jit(seed + i, h.r * 0.6))},${n(h.r * (0.8 + hash(seed + i)))}" fill="none" stroke="${M.netFold}" stroke-width="2" opacity=".6" stroke-linecap="round"/>`; } }
  if (o.darn) { const a = o.darn, z = a.s / 2; let dl = ""; for (let i = 0; i < 7; i++) dl += `<path d="M${n(a.x - z)},${n(a.y - z + (i + 0.5) * a.s / 7)} L${n(a.x + z)},${n(a.y - z + (i + 0.5) * a.s / 7 + jit(seed + i, 2))}" stroke="${M.ochre}" stroke-width="2.4" opacity=".85" stroke-linecap="round"/>`; s += `<path d="${D([[a.x - z, a.y - z], [a.x + z, a.y - z + 2], [a.x + z - 1, a.y + z], [a.x - z + 2, a.y + z - 1]])}" fill="${M.net}" opacity=".3"/>${dl}<path d="${D([[a.x - z, a.y - z], [a.x + z, a.y - z + 2], [a.x + z - 1, a.y + z], [a.x - z + 2, a.y + z - 1]])}" fill="none" stroke="${M.ochreT}" stroke-width="2" opacity=".8"/>`; }
  return s;
}

// boxNet(cam, o): FIX-SETS-1 item 2. A BOX net hung from a ring on a cord: top rectangle (visible rim + 4 corners), 4 side faces with 4 soft vertical folds each, the hem lying on the mat edge,
//   a sparse diagonal mesh hatch (7 px, ~9 % alpha), faces .14 each (two faces seen through each other stay <= .35). o { top: [[x,y] x4 at h], hTop 150, base: [[x,y] x4 at the mat edge],
//   ring: [3D ring points] or null, beam: [x,y,z] where the cord meets the beam, hole { x, y, r } px (on the E face) or null, torn 0..1, darn { x, y, s } or null, seed }
function boxNet(cam, o) {
  const seed = o.seed ?? 7, hT = o.hTop ?? 150, T = o.top.map(([x, y]) => [x, y, hT]), Bm = o.base.map(([x, y]) => [x, y, 1.5]), tn = o.torn ?? 0;
  const P = (p) => { const q = cam.project(p); return [q.x, q.y]; }, ok = (p) => cam.depth(p) > 22;
  const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const pid = uid("m"); let s = `<pattern id="${pid}" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0,0 L7,7 M7,0 L0,7" stroke="${M.netFold}" stroke-width="1" fill="none"/></pattern>`;
  const rag = (cx, cy, r, sd, N = 9) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.283 + jit(sd + i, 0.3), rr = r * (0.55 + 0.9 * hash(sd + i * 3)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]; });
  const faces = [[0, 1], [1, 2], [2, 3], [3, 0]];   // N, E, S, W: top edge T[a]-T[b], hem Bm[a]-Bm[b]
  const fp = (a, b, u, v) => L3(L3(T[a], T[b], u), L3(Bm[a], Bm[b], u), v);
  const hs = []; if (o.hole) { const h = o.hole; hs.push(rag(h.x, h.y, h.r, seed + 1)); if (tn > 0) { hs.push([[h.x - h.r * 2.6, h.y - h.r * 1.1], [h.x - h.r * 1.8, h.y + h.r * 0.4 + tn * h.r * 5], [h.x - h.r * 1.2, h.y - h.r * 0.9]], [[h.x + h.r * 1.8, h.y - h.r * 2.4], [h.x + h.r * 2.6 + tn * h.r, h.y + h.r * 1.2 + tn * h.r * 4], [h.x + h.r * 3.1, h.y - h.r * 1.6]]); hs.push(rag(h.x - h.r * 3.4, h.y + h.r * 2.8, h.r * 0.55, seed + 5, 6), rag(h.x + h.r * 0.4, h.y + h.r * 3.4, h.r * 0.7, seed + 6, 7)); } }
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > pt[1]) !== (poly[j][1] > pt[1]) && pt[0] < (poly[j][0] - poly[i][0]) * (pt[1] - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c; return c; };
  // the top face (its underside seen from below) and the 4 sides
  const topQ = cam.poly(T, 20), sides = faces.map(([a, b], i) => ({ i, a, b, q: cam.poly([T[a], T[b], Bm[b], Bm[a]], 20) }));
  if (topQ.length > 2) s += `<path d="${D(topQ)}" fill="${M.net}" opacity=".12"/>`;
  sides.forEach((f) => {
    if (f.q.length < 3) return; const cid = uid("n"), mine = hs.filter((h) => h.length && inside(h[0], f.q)), d = D(f.q) + mine.map((h) => D(h)).join("");
    s += `<clipPath id="${cid}"><path d="${D(f.q)}"/></clipPath><path d="${d}" fill="${M.net}" opacity=".14" fill-rule="evenodd"/><g clip-path="url(#${cid})">`;
    s += `<path d="${d}" fill="url(#${pid})" opacity=".1" fill-rule="evenodd"/>`;
    // 4 soft vertical folds: a shade band (netT .08) and a thin highlight line along a gently swaying curve
    for (let k = 1; k <= 4; k++) {
      const u0 = k / 5 + jit(seed + f.i * 9 + k, 0.025), pts = []; for (let j = 0; j <= 6; j++) { const v = j / 6, sw = Math.sin(v * 3.1 + k + f.i) * 0.012; const p3 = fp(f.a, f.b, u0 + sw, v), p3b = fp(f.a, f.b, u0 + sw + 0.07, v); if (ok(p3) && ok(p3b)) pts.push([P(p3), P(p3b)]); }
      if (pts.length < 2) continue;
      s += `<path d="${D(pts.map((p) => p[0]).concat(pts.map((p) => p[1]).reverse()))}" fill="${M.netT}" opacity="${n(0.08 + 0.02 * (k % 2))}"/><path d="${D(pts.map((p) => p[0]), false)}" fill="none" stroke="${M.netFold}" stroke-width="2" opacity="${n(0.38 + 0.12 * (k % 2))}" stroke-linecap="round"/>`;
    }
    s += "</g>";
  });
  // the hem lying on the mat edge: a rolled lip, short tucks
  Bm.forEach((p, i) => { const q = Bm[(i + 1) % 4]; if (!ok(p) || !ok(q)) return; const a = P(p), b = P(q); s += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.netT}" stroke-width="6" opacity=".5" stroke-linecap="round"/><path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.netFold}" stroke-width="2" opacity=".6" stroke-linecap="round"/>`;
    for (let j = 1; j < 14; j++) { const t = (j + jit(seed + i * 17 + j, 0.2)) / 14, m = L3(p, q, t), m2 = L3(m, [(o.base[0][0] + o.base[2][0]) / 2, (o.base[0][1] + o.base[2][1]) / 2, 1.5], 0.05); if (ok(m) && ok(m2)) { const u = P(m), w = P(m2); s += `<path d="M${n(u[0])},${n(u[1])} L${n(w[0])},${n(w[1])}" stroke="${M.netT}" stroke-width="2.4" opacity=".4" stroke-linecap="round"/>`; } } });
  // top rim + corner edges (the readable box)
  T.forEach((p, i) => { const q = T[(i + 1) % 4]; if (!ok(p) || !ok(q)) return; const a = P(p), b = P(q); s += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.netFold}" stroke-width="4" opacity=".75" stroke-linecap="round"/>`; if (ok(Bm[i])) { const c = P(Bm[i]); s += `<path d="M${n(a[0])},${n(a[1])} L${n(c[0])},${n(c[1])}" stroke="${M.netFold}" stroke-width="3" opacity=".6" stroke-linecap="round"/>`; } });
  // the ring on its cord: ring over the box, 4 cords to the corners, one cord up to the beam
  if (o.ring) { const rp = o.ring.filter(ok).map(P); if (rp.length > 3) s += `<path d="${D(rp)}" fill="none" stroke="${M.netFold}" stroke-width="4" opacity=".85"/>`; const rc = [0, 5, 9, 14].map((i) => o.ring[i % o.ring.length]); T.forEach((p, i) => { if (ok(p) && ok(rc[i])) { const a = P(rc[i]), b = P(p); s += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.netFold}" stroke-width="2" opacity=".55"/>`; } });
    if (o.beam) { const b = P(o.beam), a = P(o.ring[0]), c = P(o.ring[Math.floor(o.ring.length / 2)]); s += `<path d="M${n(b[0])},${n(b[1])} L${n(a[0])},${n(a[1])} M${n(b[0])},${n(b[1])} L${n(c[0])},${n(c[1])}" stroke="${M.ochre}" stroke-width="3" opacity=".8"/>`; } }
  // threads at the hole, the old darn (ochre, square) a hand-span away
  if (o.hole) { const h = o.hole; for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4, p0 = [h.x + Math.cos(a) * h.r * 0.9, h.y + Math.sin(a) * h.r * 0.8]; s += `<path d="M${n(p0[0])},${n(p0[1])} q${n(Math.cos(a) * h.r * 0.5)},${n(Math.sin(a) * h.r * 0.5 + h.r * 0.5)} ${n(jit(seed + i, h.r * 0.6))},${n(h.r * (0.8 + hash(seed + i)))}" fill="none" stroke="${M.netFold}" stroke-width="2" opacity=".6" stroke-linecap="round"/>`; } }
  if (o.darn) { const a = o.darn, z = a.s / 2; let dl = ""; for (let i = 0; i < 7; i++) dl += `<path d="M${n(a.x - z)},${n(a.y - z + (i + 0.5) * a.s / 7)} L${n(a.x + z)},${n(a.y - z + (i + 0.5) * a.s / 7 + jit(seed + i, 2))}" stroke="${M.ochre}" stroke-width="2.4" opacity=".85" stroke-linecap="round"/>`; const sq = D([[a.x - z, a.y - z], [a.x + z, a.y - z + 2], [a.x + z - 1, a.y + z], [a.x - z + 2, a.y + z - 1]]); s += `<path d="${sq}" fill="${M.net}" opacity=".3"/>${dl}<path d="${sq}" fill="none" stroke="${M.ochreT}" stroke-width="2" opacity=".8"/>`; }
  return s;
}


// net3d(cam, o): FABLE-CHECK-1 item 6 (DESIGN-SETS 1a). The net as a HUNG VEIL, no box, no flat lid: a cord from the middle beam to a 60 u ring at h 205; the veil falls from the ring to a hem that lies
//   5 u (4-6) onto the mat in 5-7 small waves; 4 ridge seams run from the ring to the mat corners, each bowed inward 12 u at mid-length; side walls bow inward 10-14 u at mid-height; between the seams
//   the veil falls in 6-8 seeded soft folds (shade bands #8A7CB4 .18). Every edge is a curve. Veil #BDB2DF alpha .26 (front-facing and back-facing strips are two groups at .26), seams #CFC5E8 2 px .34.
//   The hole (9 u, ragged, real: a mask) at (122, 150, 35) and the old darned ochre patch 18 u from it sit ON the veil surface. o { hole 0..1 size, torn 0..1, seed }. Returns { svg, hole: {x, y, s} }.
function net3d(cam, o) {
  const seed = o.seed ?? 7, tn = o.torn ?? 0, CX = 65, CY = 125, RR = 30, RH = 205, HX = 55, HY = 90, NS = 120, NV = 9;
  const nf = 6 + Math.floor(hash(seed) * 3), fph = hash(seed + 1) * 6.283, nw = 5 + Math.floor(hash(seed + 2) * 3), wph = hash(seed + 3) * 6.283;
  const P = (p) => { const q = cam.project(p); return [q.x, q.y]; };
  const g = (ph) => nf * ph + fph + 0.7 * Math.sin(3 * ph);
  const bow = (ph) => 12 + 2 * Math.sin(2 * ph + seed);   // 10-14 u
  const hemT = (ph) => { const c = Math.cos(ph), s = Math.sin(ph); return Math.min(HX / Math.max(1e-4, Math.abs(c)), HY / Math.max(1e-4, Math.abs(s))) + 2.6 * Math.sin(nw * ph + wph); };
  const S = (ph, v) => {   // a point of the veil surface, v 0 (ring) .. 1 (hem)
    const c = Math.cos(ph), s = Math.sin(ph), t = hemT(ph), top = [CX + RR * c, CY + RR * s, RH], bot = [CX + t * c, CY + t * s, 1.5];
    const sv = Math.sin(Math.PI * v), r = -bow(ph) * sv + 2.3 * Math.sin(g(ph)) * Math.pow(sv, 0.7);   // inward bow + the folds (radial, in u)
    return [lerp(top[0], bot[0], v) + r * c, lerp(top[1], bot[1], v) + r * s, lerp(top[2], bot[2], v)];
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sb = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const grp = [[], []], shade = [[], []];   // [outer face seen, inner face seen] x strips
  for (let i = 0; i < NS; i++) {
    const p0 = i / NS * 6.283, p1 = (i + 1) / NS * 6.283, pm = (p0 + p1) / 2, L = [], R = [];
    for (let j = 0; j <= NV; j++) { L.push(S(p0 - 0.002, j / NV)); R.push(S(p1 + 0.002, j / NV)); }
    const q = cam.poly(L.concat(R.reverse()), 20); if (q.length < 3) continue;
    const m = S(pm, 0.5), nrm = cr(sb(S(pm + 0.01, 0.5), S(pm - 0.01, 0.5)), sb(S(pm, 0.6), S(pm, 0.4))), toC = sb(cam.C, m), side = dot(nrm, toC) < 0 ? 0 : 1;
    grp[side].push(D(q)); if (Math.cos(g(pm)) < 0) shade[side].push(D(q));
  }
  const cid = uid("nv"), mid = uid("nm"), hs = [];
  const aS = (Math.abs(cam.C[0] - CX) < HX && Math.abs(cam.C[1] - CY) < HY) ? 0.5 : 1;   // the lens is INSIDE the net (wide view): the veil is seen head-on through one face, half as dense, so the wide room does not go milky
  // ---- the hole and the darn sit on the surface: the surface point nearest to (122, 150, 35) and (121, 132, 42)
  const near = (T) => { let best = [1e9, 0, 0]; for (let i = 0; i < 360; i++) for (let j = 1; j < 60; j++) { const ph = i / 360 * 6.283, v = j / 60, p = S(ph, v), d = Math.hypot(p[0] - T[0], p[1] - T[1], p[2] - T[2]); if (d < best[0]) best = [d, ph, v]; } return S(best[1], best[2]); };
  const hp3 = near([122, 150, 35]), dp3 = near([121, 132, 42]), hq = cam.project(hp3), dq = cam.project(dp3), hr = (o.hole ?? 1) * 4.5 * hq.s, h = { x: hq.x, y: hq.y, r: hr };
  const rag = (cx, cy, r, sd, N = 9) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.283 + jit(sd + i, 0.3), rr = r * (0.55 + 0.9 * hash(sd + i * 3)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]; });
  if (hr > 0.5) { hs.push(rag(h.x, h.y, h.r, seed + 1));
    if (tn > 0) { hs.push([[h.x - h.r * 2.6, h.y - h.r * 1.1], [h.x - h.r * 1.8, h.y + h.r * 0.4 + tn * h.r * 5], [h.x - h.r * 1.2, h.y - h.r * 0.9]], [[h.x + h.r * 1.8, h.y - h.r * 2.4], [h.x + h.r * 2.6 + tn * h.r, h.y + h.r * 1.2 + tn * h.r * 4], [h.x + h.r * 3.1, h.y - h.r * 1.6]]); hs.push(rag(h.x - h.r * 3.4, h.y + h.r * 2.8, h.r * 0.55, seed + 5, 6), rag(h.x + h.r * 0.4, h.y + h.r * 3.4, h.r * 0.7, seed + 6, 7)); } }
  let s = `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1900" height="2800"><rect x="-400" y="-400" width="1900" height="2800" fill="#fff"/>${hs.map((p) => `<path d="${D(p)}" fill="#000"/>`).join("")}</mask><g mask="url(#${mid})">`;
  for (let side = 0; side < 2; side++) {
    if (grp[side].length) s += `<g opacity="${n(0.26 * aS)}"><path d="${grp[side].join("")}" fill="${M.net}" stroke="${M.net}" stroke-width=".8" stroke-linejoin="round"/></g>`;
    if (shade[side].length) s += `<g opacity="${n(0.18 * aS)}"><path d="${shade[side].join("")}" fill="${M.netT}" stroke="${M.netT}" stroke-width=".8" stroke-linejoin="round"/></g>`;
  }
  s += "</g>";
  // ---- seams: 4 ridges from the ring to the mat corners (bowed 12 u), the fold crests, the hem, the ring, the cord
  const poly3 = (pts3, zn = 20) => { const out = []; let cur = []; pts3.forEach((p) => { if (cam.depth(p) > zn) cur.push(P(p)); else { if (cur.length > 1) out.push(cur); cur = []; } }); if (cur.length > 1) out.push(cur); return out; };
  const stroke = (pts, w, a, col = M.netFold) => `<path d="${LK.smoothPath(pts, false, 0.5)}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${n(a * aS)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cors = [Math.atan2(-HY, HX), Math.atan2(HY, HX), Math.atan2(HY, -HX), Math.atan2(-HY, -HX)].map((a) => (a + 6.283) % 6.283);
  for (const ph of cors) for (const seg of poly3(Array.from({ length: 15 }, (_, j) => S(ph, j / 14)))) s += stroke(seg, 2, 0.34);
  const crests = []; for (let i = 0; i < 720; i++) { const a = i / 720 * 6.283, b = (i + 1) / 720 * 6.283; if (Math.cos(g(a)) > 0 && Math.cos(g(b)) <= 0 && Math.sin(g(a)) > 0) crests.push((a + b) / 2); }
  for (const ph2 of crests) for (const seg of poly3(Array.from({ length: 11 }, (_, jj) => S(ph2, 0.06 + 0.9 * jj / 10)))) s += stroke(seg, 1.6, 0.26);
  const hem = Array.from({ length: 121 }, (_, i) => S(i / 120 * 6.283, 1)), hemSegs = poly3(hem);
  for (const seg of hemSegs) s += stroke(seg, 6, 0.18, M.netT) + stroke(seg, 2.2, 0.34);
  const ring = Array.from({ length: 49 }, (_, i) => [CX + RR * Math.cos(i / 48 * 6.283), CY + RR * Math.sin(i / 48 * 6.283), RH]);
  for (const seg of poly3(ring)) s += stroke(seg, 3, 0.34);
  // cord: from the middle beam (65, 150, 215) to two ring points
  const bm = [CX, 150, 215], bp = cam.depth(bm) > 20 ? P(bm) : null;
  if (bp) for (const a of [0.9, 2.2]) { const rp = [CX + RR * Math.cos(a), CY + RR * Math.sin(a), RH]; if (cam.depth(rp) > 20) { const q = P(rp); s += `<path d="M${n(bp[0])},${n(bp[1])} L${n(q[0])},${n(q[1])}" stroke="${M.ochre}" stroke-width="3" opacity=".8" stroke-linecap="round"/>`; } }
  // loose threads at the hole and the old darn (ochre thread, square, 8 u) 18 u from it
  if (hr > 0.5) for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4, p0 = [h.x + Math.cos(a) * h.r * 0.9, h.y + Math.sin(a) * h.r * 0.8]; s += `<path d="M${n(p0[0])},${n(p0[1])} q${n(Math.cos(a) * h.r * 0.5)},${n(Math.sin(a) * h.r * 0.5 + h.r * 0.5)} ${n(jit(seed + i, h.r * 0.6))},${n(h.r * (0.8 + hash(seed + i)))}" fill="none" stroke="${M.netFold}" stroke-width="2" opacity=".34" stroke-linecap="round"/>`; }
  { const z = 4 * dq.s, sq = D([[dq.x - z, dq.y - z], [dq.x + z, dq.y - z + 2], [dq.x + z - 1, dq.y + z], [dq.x - z + 2, dq.y + z - 1]]); let dl = ""; for (let i = 0; i < 7; i++) dl += `<path d="M${n(dq.x - z)},${n(dq.y - z + (i + 0.5) * 2 * z / 7)} L${n(dq.x + z)},${n(dq.y - z + (i + 0.5) * 2 * z / 7 + jit(seed + i, 2))}" stroke="${M.ochre}" stroke-width="2.4" opacity=".85" stroke-linecap="round"/>`; s += `<path d="${sq}" fill="${M.net}" opacity=".3"/>${dl}<path d="${sq}" fill="none" stroke="${M.ochreT}" stroke-width="2" opacity=".8"/>`; }
  return { svg: s, hole: { x: hq.x, y: hq.y, s: hq.s }, ring: P([CX, CY, RH]) };
}

// keyRibbon(cam, o, sd): SHOT SPEC MISSING 3 (shot 2b). The firefly's light pouring out of the keyhole INTO the room, seen from inside (the door's inner face, keyhole at (340, 155, 95)).
//   o { u 0..1 how far it has poured (0 = nothing, 1 = the head has reached `to`), to [x, y] px the head's end point (default 70 px left and 40 px down of the keyhole, where the fly gathers), w head width px (default 5 u at the keyhole),
//       gather 0..1 (0 = a stream, 1 = the head swells into a round fly-sized blob and the tail thins away; optional) }
//   A short TAPERED stream (wide at the head, 3 px at the keyhole), a soft halo under it, 3-5 tiny sparks peeling off, and the keyhole itself filling green-gold. Colours M.glow / M.glowMacro / M.chestTongue. Returns an svg string (own blur filter).
function keyRibbon(cam, o, sd) {
  const kp = cam.project([340, 155, 95]), kx = kp.x, ky = kp.y, u = clamp(o.u ?? 0), to = o.to ?? [kx - 70, ky + 40], w0 = (o.w ?? 7 * kp.s), N = 14, pts = [];
  const bid = uid("kr"), len = Math.hypot(to[0] - kx, to[1] - ky), amp = Math.min(40, len * 0.12);
  if (u <= 0.001) return "";
  const hu = u, tu = Math.max(0, hu - 0.55 - 0.45 * clamp(o.gather ?? 0));   // the stream is 55 % of the path long (tail leaves the hole as it gathers)
  for (let j = 0; j <= N; j++) { const q = lerp(hu, tu, j / N); pts.push([lerp(kx, to[0], q), lerp(ky, to[1], q) + Math.sin(q * Math.PI * 2) * amp * (1 - q) * (1 - 0.7 * clamp(o.gather ?? 0))]); }
  const wi = w0 * (0.55 + 0.45 * Math.sqrt(hu)), w1 = 3;
  let s = `<defs><filter id="${bid}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
  s += `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="${n(wi * 0.9)}" ry="${n(wi * 1.1)}" fill="${M.glow}" opacity="${n(0.34 * Math.min(1, u * 2))}" filter="url(#${bid})"/>`;   // the keyhole fills
  s += `<g filter="url(#${bid})"><path d="${LK.taper(pts, wi * 1.7, w1 * 3 + 4, 0, sd + 86)}" fill="${M.glow}" opacity=".34"/></g>`;
  s += `<path d="${LK.taper(pts, wi, w1, wi * 0.12, sd + 83)}" fill="${M.glow}" opacity=".95"/><path d="${LK.taper(pts, wi * 0.5, w1 * 0.55, 0, sd + 84)}" fill="${M.glowMacro}"/><path d="${LK.taper(pts.map((p) => [p[0], p[1] - wi * 0.1]), wi * 0.16, w1 * 0.2, 0, sd + 85)}" fill="${M.chestTongue}" opacity=".7"/>`;
  s += `<path d="${blobD(ell(kx, ky, w1 * 1.4 + 0.12 * wi, w1 * 1.9 + 0.16 * wi, sd + 87, 12, 0.04))}" fill="${M.glowMacro}"/>`;   // the lit hole
  for (let j = 0; j < 4; j++) {
    const idx = Math.min(N - 1, 1 + j * 3), b0 = pts[idx], b1 = pts[Math.min(N, idx + 1)], dx = b1[0] - b0[0], dy = b1[1] - b0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = j % 2 ? 1 : -1, dist = (0.8 + 0.5 * j + 0.3 * hash(sd + j)) * wi * 0.6, ahead = (0.3 + 0.2 * j) * wi * 0.4;
    const sp = [b0[0] + nx * sg * dist - dx / l * ahead, b0[1] + ny * sg * dist - dy / l * ahead], r = Math.max(1.8, (0.12 - 0.02 * j) * wi);
    s += `<path d="${LK.taper([b0, [lerp(b0[0], sp[0], 0.5) + dx / l * 4, lerp(b0[1], sp[1], 0.5) + dy / l * 4], sp], Math.max(2, 0.12 * wi), 0.8, 0, sd + 90 + j)}" fill="${M.glow}" opacity=".75"/><ellipse cx="${n(sp[0])}" cy="${n(sp[1])}" rx="${n(r)}" ry="${n(r * 1.3)}" fill="${M.glowMacro}"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- the room
const inBox = (x, y, bs) => (bs ?? []).some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
function thatch(poly, ang, seed) {   // 65-ish tapered diagonals over the dark underlay; ang = deg of the strip direction on screen
  const bb = bbox(poly), area = Math.max(1, (bb[2] - bb[0]) * (bb[3] - bb[1])), cnt = Math.round(Math.min(130, Math.max(20, area / 4200))), cid = uid("t"); let inn = "";
  for (let i = 0; i < cnt; i++) {
    const cx = lerp(bb[0], bb[2], hash(seed + i * 3)), cy = lerp(bb[1], bb[3], hash(seed + i * 3 + 1)), a = (ang + jit(seed + i * 5, 9)) * Math.PI / 180, L = 120 + hash(seed + i * 7) * 120, w = 18 + hash(seed + i * 11) * 12, dx = Math.cos(a) * L / 2, dy = Math.sin(a) * L / 2, nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
    inn += `<path d="M${n(cx - dx)},${n(cy - dy)} L${n(cx + nx)},${n(cy + ny)} L${n(cx + dx)},${n(cy + dy)} L${n(cx - nx)},${n(cy - ny)}Z" fill="${i % 3 ? M.thatch : M.thatchU}" stroke="${M.thatchL}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  return `<clipPath id="${cid}"><path d="${D(poly)}"/></clipPath><path d="${D(poly)}" fill="${M.thatchD}"/><g clip-path="url(#${cid})">${inn}</g>`;
}
function beamS(a, b, w0, w1, seed) {   // a palm-rib beam from screen a to b, widths px, grain streaks + 3 triple-loop ochre ties
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, at = (u, v) => [lerp(a[0], b[0], u) + nx * lerp(w0, w1, u) * v / 2, lerp(a[1], b[1], u) + ny * lerp(w0, w1, u) * v / 2];
  let inn = ""; for (let i = 0; i < 9; i++) { const v = -0.8 + 1.6 * hash(seed + i * 3), u0 = hash(seed + i * 5) * 0.5, p = at(u0, v), q = at(u0 + 0.2 + hash(seed + i) * 0.4, v); inn += `<path d="M${n(p[0])},${n(p[1])} L${n(q[0])},${n(q[1])}" stroke="${i % 2 ? M.beamL : M.beamT}" stroke-width="2.2" opacity=".6" stroke-linecap="round"/>`; }
  inn += `<path d="${D([at(0, 0.1), at(1, 0.1), at(1, 1), at(0, 1)])}" fill="${M.beamT}" opacity=".55"/>`;
  let s = shape([at(0, -1), at(1, -1), at(1, 1), at(0, 1)], M.beam, M.beamT, M.beamL, seed, { raw: true, ink: 3, in: inn, np: 1 });
  for (const u of [0.2, 0.52, 0.84]) for (let j = 0; j < 3; j++) { const uu = u + j * 0.012 * (200 / Math.max(120, l)), p = at(uu, -1.18), q = at(uu + 0.004, 1.18), w = lerp(w0, w1, uu); s += `<path d="M${n(p[0])},${n(p[1])} L${n(q[0])},${n(q[1])}" stroke="${M.ochreL}" stroke-width="${n(Math.max(5, w * 0.17))}" stroke-linecap="round"/><path d="M${n(p[0])},${n(p[1])} L${n(q[0])},${n(q[1])}" stroke="${M.ochre}" stroke-width="${n(Math.max(3, w * 0.1))}" stroke-linecap="round"/>`; }
  return s;
}
function marks(cam, w, count, seed, avoid, kind = "wall") {   // Sol's three-arc clay marks, in wall (or floor) coordinates
  const col = kind === "wall" ? mix(M.wall, M.huskT, 0.8) : mix(M.floor, M.floorL, 0.75); let s = "";
  for (let i = 0; i < count; i++) {
    const P3 = kind === "wall" ? WALL[w](lerp(0.04, 0.96, hash(seed + i * 3)) * WLEN[w], lerp(18, 205, hash(seed + i * 3 + 1))) : [lerp(8, 332, hash(seed + i * 3)), lerp(8, 292, hash(seed + i * 3 + 1)), 0], q = cam.project(P3);
    if (cam.depth(P3) < 25 || q.x < -40 || q.x > 1120 || q.y < -40 || q.y > 1960 || inBox(q.x, q.y, avoid)) continue;
    const r = Math.min(62, Math.max(24, q.s * (kind === "wall" ? 9 : 10))) * (0.8 + 0.5 * hash(seed + i * 7)), fl = kind === "wall" ? 1 : 0.32;
    for (let j = 0; j < 3; j++) { const rr = r * (1 - j * 0.3); s += `<path d="M${n(q.x - rr * 0.87)},${n(q.y + rr * 0.5 * fl)} A${n(rr)},${n(rr * fl)} 0 0 1 ${n(q.x + rr * 0.87)},${n(q.y + rr * 0.5 * fl)}" fill="none" stroke="${col}" stroke-width="${n(5 - j)}" stroke-linecap="round" opacity=".9"/>`; }
  }
  return s;
}
function plaster(cam, w, count, seed, avoid) {   // FIX-SETS-1 item 4: finger-smoothed plaster strokes (curved tapered sweeps, 3 tones of the wall row, low contrast, never darker than the wall shade)
  const cols = [mix(M.wall, M.wallLit, 0.3), M.wallT, mix(M.wall, M.wallT, 0.5)]; let s = "";
  for (let i = 0; i < count; i++) {
    const L = 22 + 55 * hash(seed + i * 3 + 2), u0 = lerp(0.03, 0.97, hash(seed + i * 3)) * WLEN[w], v0 = lerp(12, 205, hash(seed + i * 3 + 1)), am = (5 + 10 * hash(seed + i * 7)) * (i % 2 ? 1 : -1), pts = []; let bad = false, sc = 0;
    for (let j = 0; j <= 4; j++) { const t = j / 4, P3 = WALL[w](Math.min(WLEN[w] - 2, u0 + L * t), v0 + Math.sin(t * 3.14 + i) * am + t * jit(seed + i * 5, 10)); if (cam.depth(P3) < 25) { bad = true; break; } const q = cam.project(P3); pts.push([q.x, q.y]); sc = q.s; }
    if (bad || pts.every((p) => p[0] < -30 || p[0] > W + 30 || p[1] < -30 || p[1] > H + 30) || pts.some((p) => inBox(p[0], p[1], avoid))) continue;
    const wd = clamp(sc * (2.2 + 2 * hash(seed + i * 11)), 4, 15);
    s += `<path d="${LK.taper(pts, wd, wd * 0.25, wd * 0.5, seed + i)}" fill="${cols[i % 3]}" opacity=".7"/>`;
  }
  return s;
}
function tileBand(cam, w, u0, u1, v0, v1, seed) {   // ochre / turquoise / clay-red tiles with a small motif
  const cols = [M.tileOchre, M.tileTurq, M.tileRed], m = [M.tileTurq, M.tileOchre, M.tileOchre], tw = 16, nt = Math.max(1, Math.round((u1 - u0) / tw)); let s = "";
  const bk = cam.poly([WALL[w](u0, v1 + 2), WALL[w](u1, v1 + 2), WALL[w](u1, v0 - 2), WALL[w](u0, v0 - 2)], 20); if (bk.length > 2) s += `<path d="${D(bk)}" fill="${M.tileRed}" opacity=".5"/>`;   // painted backing + ochre border lines
  for (const v of [v0 - 2, v1 + 2]) { const l = cam.poly([WALL[w](u0, v + 0.5), WALL[w](u1, v + 0.5), WALL[w](u1, v - 0.5), WALL[w](u0, v - 0.5)], 20); if (l.length > 2) s += `<path d="${D(l)}" fill="${M.ochre}" opacity=".8"/>`; }
  for (let i = 0; i < nt; i++) {
    const a = u0 + (u1 - u0) * i / nt, b = u0 + (u1 - u0) * (i + 1) / nt, q = cam.poly([WALL[w](a, v0), WALL[w](b, v0), WALL[w](b, v1), WALL[w](a, v1)], 20); if (q.length < 4) continue;
    const c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], sz = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * 0.27, q2 = [0, 1, 2, 3].map((j) => [lerp(c[0], q[j][0], 0.55), lerp(c[1], q[j][1], 0.55)]);
    s += `<path d="${D(q)}" fill="${cols[(i + Math.floor(hash(seed) * 3)) % 3]}" stroke="${M.wallL}" stroke-width="2"/><path d="${D(q2)}" fill="${m[(i + 1) % 3]}" opacity=".9"/>${i % 2 ? `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(2, sz))}" fill="${cols[(i + 2) % 3]}"/>` : [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => `<circle cx="${n(c[0] + dx * sz * 1.9)}" cy="${n(c[1] + dy * sz * 1.9)}" r="${n(Math.max(1.4, sz * 0.45))}" fill="${cols[(i + 2) % 3]}"/>`).join("") + `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(1.6, sz * 0.6))}" fill="${cols[(i + 2) % 3]}"/>`}`;
  }
  return s;
}
function doorIn(cam, o) {   // the door seen from inside on the E wall: planks, two braces, 10 px iron dots, keyhole at 95 u, hinges on the S jamb; open 0..1 swings the leaf inward
  const q = cam.poly([WALL.E(140, 175), WALL.E(220, 175), WALL.E(220, 0), WALL.E(140, 0)], 20); if (q.length !== 4) return "";
  const open = clamp(o.open ?? 0), seed = o.seed ?? 5; let s = "";
  const fr = [bil(q, -0.07, -0.04), bil(q, 1.07, -0.04), bil(q, 1.07, 1), bil(q, -0.07, 1)];
  s += shape(fr, M.beam, M.beamT, M.beamL, seed + 1, { raw: true, ink: 3, np: 1 });
  if (open > 0) s += shape(q, M.dawn, M.dawn2, M.skyD, seed + 2, { raw: true, ink: 3, np: 2 });
  const lq = open > 0 ? [bil(q, 0, 0), bil(q, 1 - 0.7 * open, -0.04 * open), bil(q, 1 - 0.7 * open, 1 + 0.06 * open), bil(q, 0, 1)].map((p, i) => i === 1 || i === 2 ? [p[0], p[1] + (i === 1 ? -50 : 90) * open] : p) : q;
  const hinge = (q2) => { let sh = ""; for (const v of [0.14, 0.78]) { const p = bil(q2, 0.9, v), r = bil(q2, 1, v); sh += `<path d="${D([p, r, [r[0], r[1] + 22], [p[0], p[1] + 22]])}" fill="${M.doorL}"/>`; } return sh; };
  const dks = cam.project(WALL.E(180, 95)).s;   // px per u at the door itself (the iron dots were sized from the leaf's 2D edge: huge scalloped blobs in the floor view)
  let inn = ""; for (let i = 1; i < 5; i++) { const a = bil(lq, i / 5, 0), b = bil(lq, i / 5, 1); inn += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.doorL}" stroke-width="3" opacity=".9"/>`; }
  for (let i = 0; i < 5; i++) inn += `<path d="${D(sub(lq, i / 5, (i + 1) / 5, 0, 1))}" fill="${i % 2 ? M.doorT : M.door}" opacity=".35"/>`;
  for (const v of [0.18, 0.8]) { const br = sub(lq, 0, 1, v - 0.045, v + 0.045); inn += `<path d="${D(br)}" fill="${M.doorT}" stroke="${M.doorL}" stroke-width="2.5"/>`; for (let i = 0; i < 6; i++) { const c = bil(lq, (i + 0.5) / 6, v); inn += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(2.5, 1.45 * dks))}" fill="${M.doorL}"/>`; } }
  const kh = bil(lq, 0.2, 1 - 95 / 175), ks = dks; inn += `<circle cx="${n(kh[0])}" cy="${n(kh[1])}" r="${n(3.2 * ks)}" fill="${M.thatchL}"/><path d="M${n(kh[0])},${n(kh[1])} v${n(7 * ks)}" stroke="${M.thatchL}" stroke-width="${n(2.2 * ks)}" stroke-linecap="round"/><ellipse cx="${n(kh[0])}" cy="${n(kh[1] + 3 * ks)}" rx="${n(6 * ks)}" ry="${n(8 * ks)}" fill="none" stroke="${M.wallWarm}" stroke-width="1.6" opacity=".35"/>`;
  s += shape(lq, M.door, M.doorT, M.doorL, seed + 3, { raw: true, ink: 3.5, np: 2, in: inn }) + hinge(lq);
  return s;
}
function thresholdIn(cam, seed) {   // the threshold: a wooden sill on the floor across the foot of the door, its inner edge lit (FIX-SETS-1 item 3); drawn after the floor
  let s = ""; const th = cam.poly([[340, 136, 0], [336.5, 136, 0], [336.5, 224, 0], [340, 224, 0]], 14);
  if (th.length > 2) { const e = cam.poly([[337.5, 136, 0], [336.5, 136, 0], [336.5, 224, 0], [337.5, 224, 0]], 14); s += shape(th, M.beam, M.beamT, M.beamL, seed + 7, { raw: true, ink: 2.5, np: 0 }); if (e.length > 2) s += `<path d="${D(e)}" fill="${M.ochre}" opacity=".7"/>`; }
  return s;
}
function shutterIn(cam, o) {   // the S wall shutter (u 250-320, sill 110, top 165): planks, 5 panels, 2 bars, nails; o.slits 0..1 = dawn slivers between the planks
  const q = cam.poly([WALL.S(250, 165), WALL.S(320, 165), WALL.S(320, 110), WALL.S(250, 110)], 20); if (q.length !== 4) return "";
  const seed = o.seed ?? 6; let inn = "", s = shape([bil(q, -0.06, -0.08), bil(q, 1.06, -0.08), bil(q, 1.06, 1.08), bil(q, -0.06, 1.08)], M.beam, M.beamT, M.beamL, seed, { raw: true, ink: 3, np: 1 });
  for (let i = 0; i < 5; i++) { const pq = sub(q, i / 5 + 0.008, (i + 1) / 5 - 0.008, 0.02, 0.98); inn += `<path d="${D(pq)}" fill="${i % 2 ? M.shutterT : M.shutter}" stroke="${M.shutterL}" stroke-width="2.2"/>`; if (o.slits) inn += `<path d="${D(sub(q, (i + 1) / 5 - 0.016, (i + 1) / 5 + 0.002, 0.02, 0.98))}" fill="${M.dawn}" opacity="${n(o.slits)}"/>`; }
  for (const v of [0.28, 0.72]) { inn += `<path d="${D(sub(q, 0, 1, v - 0.06, v + 0.06))}" fill="${M.shutterT}" stroke="${M.shutterL}" stroke-width="2.5"/>`; for (let i = 0; i < 4; i++) { const c = bil(q, (i + 0.5) / 4, v), r = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * 0.018; inn += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(2, r))}" fill="${M.shutterL}"/>`; } }
  for (let i = 0; i < 5; i++) for (const uu of [0.3, 0.7]) { const p = bil(q, (i + uu) / 5, 0.04), r = bil(q, (i + uu + 0.04) / 5, 0.96); inn += `<path d="M${n(p[0])},${n(p[1])} L${n(r[0])},${n(r[1])}" stroke="${M.shutterL}" stroke-width="2" opacity=".35"/>`; }
  // a wooden bar across both leaves, longer than the shutter, ochre ties, two pegs
  const bar = [bil(q, -0.16, 0.44), bil(q, 1.16, 0.44), bil(q, 1.16, 0.56), bil(q, -0.16, 0.56)];
  inn += shape(bar, M.beam, M.beamT, M.beamL, seed + 2, { raw: true, ink: 2.8, np: 0 }) + [0.04, 0.96].map((u) => { const c = bil(q, u, 0.5); return `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(3, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * 0.02))}" fill="${M.ochre}" stroke="${M.beamL}" stroke-width="2"/>`; }).join("");
  return s + `<g>${inn}</g>`;
}
function shelfOn(cam, o) {   // N wall shelf at 100 u (u 20-110): board + two brackets, a calabash, folded cloth, the sister's red ties
  const seed = o.seed ?? 8, a = cam.poly([WALL.N(20, 100), WALL.N(110, 100), WALL.N(110, 95), WALL.N(20, 95)], 20); if (a.length !== 4) return "";
  const p0 = cam.project(WALL.N(20, 100)), p1 = cam.project(WALL.N(110, 100)), k = (p0.s + p1.s) / 2; let s = "";
  for (const u of [32, 98]) { const b0 = cam.project(WALL.N(u, 96)), b1 = cam.project(WALL.N(u, 78)); s += `<path d="${D([[b0.x - 5, b0.y], [b0.x + 5, b0.y], [b1.x, b1.y]])}" fill="${M.beamT}" stroke="${M.beamL}" stroke-width="2.5"/>`; }
  const pot = (cx, r) => ell(cx, 0, r, r * 0.9, 1, 12, 0), c = cam.project(WALL.N(48, 100)), cl = cam.project(WALL.N(78, 100)), rt = cam.project(WALL.N(99, 100));
  s += shape(ell(c.x, c.y - 6 * c.s, 6.5 * c.s, 5.5 * c.s, seed, 14, 0.04), M.frond, M.frondT, M.frondL, seed, { raw: true, smooth: true, ink: 3 }) + shape(taperPts([c.x + 2 * c.s, c.y - 10 * c.s], [c.x + 3 * c.s, c.y - 15 * c.s], 3 * c.s, 1.5 * c.s), M.frond, M.frondT, M.frondL, seed + 1, { raw: true, ink: 2.5, np: 0 });
  for (let i = 0; i < 3; i++) s += shape([[cl.x - 9 * cl.s, cl.y - i * 2.6 * cl.s], [cl.x + 9 * cl.s, cl.y - i * 2.6 * cl.s], [cl.x + 9 * cl.s, cl.y - (i + 1) * 2.6 * cl.s], [cl.x - 9 * cl.s, cl.y - (i + 1) * 2.6 * cl.s]], i % 2 ? M.wrapper : M.wrapperT, M.wrapperL, M.wrapperL, seed + 3 + i, { raw: true, ink: 2.5, np: 1 }) + `<path d="M${n(cl.x - 9 * cl.s)},${n(cl.y - (i + 0.5) * 2.6 * cl.s)} h${n(18 * cl.s)}" stroke="${M.ochre}" stroke-width="2.2" stroke-dasharray="5 7" opacity=".8"/>`;
  for (const dx of [-2.4, 2.4]) s += `<ellipse cx="${n(rt.x + dx * rt.s)}" cy="${n(rt.y - 2.6 * rt.s)}" rx="${n(2.6 * rt.s)}" ry="${n(2.2 * rt.s)}" fill="none" stroke="${M.puffTie}" stroke-width="${n(Math.max(3, 1.1 * rt.s))}"/>`;
  return shape(a.map((p, i) => [p[0], p[1] + (i > 1 ? 5 : 0)]), M.beam, M.beamT, M.beamL, seed + 9, { raw: true, ink: 3, np: 1 }) + s;
}
function cowries(cam) {   // a peg by the door with a string of cowries
  const p = cam.project(WALL.E(126, 150)); if (cam.depth(WALL.E(126, 150)) < 20) return "";
  const q = p.s; let s = `<path d="M${n(p.x - 5)},${n(p.y)} l${n(12 + q)},0" stroke="${M.beamL}" stroke-width="${n(Math.max(5, 1.1 * q))}" stroke-linecap="round"/>`;
  for (let i = 0; i < 7; i++) { const cx = p.x + 2 + jit(i + 5, 2), cy = p.y + (3.4 + i * 2.5) * q; s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(1.4 * q)}" ry="${n(1.8 * q)}" fill="${M.meat}" stroke="${M.huskL}" stroke-width="2"/><path d="M${n(cx)},${n(cy - 1.3 * q)} v${n(2.6 * q)}" stroke="${M.meatT}" stroke-width="${n(Math.max(1.5, 0.35 * q))}"/>`; }
  return `<path d="M${n(p.x + 2)},${n(p.y)} v${n(20 * q)}" stroke="${M.huskL}" stroke-width="2"/>` + s;
}
const clipSeg = (cam, a, b, zn = 22) => { const za = cam.depth(a) - zn, zb = cam.depth(b) - zn; if (za < 0 && zb < 0) return null; const L = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; return [za < 0 ? L(a, b, za / (za - zb)) : a, zb < 0 ? L(b, a, zb / (zb - za)) : b]; };
const planEll = (cx, cy, rx, ry, z, N = 24) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.283; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z]; });

export function room(c, t, opts = {}) {
  const o = { view: "wide", light: "LAMP", seed: 1, marks: 1, ...opts }, LI = o.light, TH = o.threat ?? LK.STATE[LI] ?? 0; LK.mood(TH);
  const cm = { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) }, V = typeof o.view === "object" ? o.view : VIEWS[o.view], vn = typeof o.view === "object" ? (o.view.name ?? "custom") : o.view, cam = camera(V), sd = o.seed, A = o.avoid ?? [];
  const burnt = LI === "FIRE" || LI === "SMOKE" || LI === "DAWN" || LI === "TORCH", smashed = o.lamp ? o.lamp === "smashed" : burnt, lampOn = o.lamp ? o.lamp === "lit" : !burnt;
  const ash = o.ash ?? (LI === "FIRE" ? 0.4 : burnt ? 1 : 0), run = o.run ?? (LI === "FIRE" ? 1 : burnt ? 1 : 0), spark = o.spark ?? (LI === "SMOKE" ? 0.9 : LI === "DAWN" ? 0.8 : 0);
  const at = {}, P3 = (X, Y, Z = 0) => cam.project([X, Y, Z]), place = (key, X, Y) => { const p = P3(X, Y); at[key] = { x: p.x, y: p.y, k: p.s }; return at[key]; };
  let B = `<rect width="${W}" height="${H}" fill="${M.wallL}"/>`, F = "", L = "";
  // ---- ceiling: two thatch slopes + three palm-rib beams W-E at y 75 / 150 / 225 (underside 215 u)
  const slopes = [[[0, 0, 215], [340, 0, 215], [340, 150, 260], [0, 150, 260]], [[0, 150, 260], [340, 150, 260], [340, 300, 215], [0, 300, 215]]];
  const thatchQ = [];
  slopes.forEach((s3, i) => { const q = cam.poly(s3, 20); if (q.length < 3) return; thatchQ.push(q); const e = cam.project(i ? [200, 300, 215] : [200, 0, 215]), r = cam.project([200, 150, 260]); B += thatch(q, Math.atan2(r.y - e.y, r.x - e.x) * 180 / Math.PI + 90 * 0, sd * 10 + i * 7); });
  // ---- walls, far to near (the gable ends E / W carry the peak)
  const wallOrder = ["N", "E", "S", "W"].map((w) => ({ w, z: cam.depth(WALL[w](WLEN[w] / 2, 100)) })).sort((a, b) => b.z - a.z).map((e) => e.w);
  for (const w of wallOrder) {
    const Lw = WLEN[w], gable = w === "E" || w === "W", top = gable ? [[Lw, 215], [Lw / 2, 260], [0, 215]] : [[Lw, 215], [0, 215]];
    const q = cam.poly([WALL[w](0, 0), WALL[w](Lw, 0), ...top.map(([u, v]) => WALL[w](u, v))], 20); if (q.length < 3) continue;
    let inn = LK.dabs(bbox(q), 26, sd + w.charCodeAt(0), [M.wallT, M.wallL], 60, 7, 0.28);
    inn += plaster(cam, w, 26, sd * 5 + w.charCodeAt(0), A) + marks(cam, w, 30 * o.marks, sd * 7 + w.charCodeAt(0), A);
    if (w === "E" || w === "S") inn += tileBand(cam, w, 0, w === "E" ? 140 : 250, 120, 132, sd + 3) + (w === "E" ? tileBand(cam, w, 220, 300, 120, 132, sd + 4) : tileBand(cam, w, 320, 340, 120, 132, sd + 5));
    if (w === "N") inn += shelfOn(cam, { seed: sd + 2 });
    if (w === "S") inn += shutterIn(cam, { slits: LI === "DAWN" ? 0.75 : 0, seed: sd + 4 });
    if (w === "E") inn += doorIn(cam, { open: o.door ?? 0, seed: sd + 5 }) + cowries(cam);
    B += shape(q, M.wall, M.wallT, M.wallL, sd + w.charCodeAt(0), { raw: false, amp: 3, per: 90, ink: 3, in: inn, np: 4, pa: 0.65 });
  }
  // ---- floor
  const fq = cam.poly([[0, 0, 0], [340, 0, 0], [340, 300, 0], [0, 300, 0]], 14); let fin = LK.dabs(bbox(fq), 40, sd + 31, [M.floorT, M.floorL], 90, 8, 0.22) + marks(cam, "", 16 * o.marks, sd * 3 + 5, A, "floor");
  for (let i = 0; i < 3; i++) { const x0 = i === 1 ? 1080 : 0, y0 = 1920 - i * 40; fin += `<path d="M${x0},${y0} l${n((x0 ? -1 : 1) * (170 + i * 70))},${n(-120 - i * 60)} l${n((x0 ? -1 : 1) * 60)},${n(-90)} l${n((x0 ? -1 : 1) * -20)},${n(-80)}" fill="none" stroke="${M.floorL}" stroke-width="2.2" opacity=".7" stroke-dasharray="${i ? "90 14 60 10" : "130 12"}"/>`; }
  const bq = cam.poly(planEll(285, 237, 46 * (0.8 + 0.3 * Math.max(0.4, ash)), 52 * (0.8 + 0.3 * Math.max(0.4, ash)), 0.2), 14);
  if (bq.length > 2) fin += `<path d="${D(bq)}" fill="${mix(M.floor, M.floorL, 0.6)}" opacity="${n(0.28 + 0.6 * ash)}"/><path d="${D(cam.poly(planEll(279, 241, 28, 32, 0.2), 14))}" fill="${M.floorL}" opacity="${n(0.2 + 0.4 * ash)}"/>`;
  B += shape(fq, M.floor, M.floorT, M.floorL, sd + 40, { raw: true, ink: 0, in: fin, np: 5, pa: 0.5 });
  B += thresholdIn(cam, sd + 5);
  // ---- beams (W-E, 215 u)
  for (const y of [75, 150, 225]) { const sg = clipSeg(cam, [0, y, 215], [340, y, 215]); if (!sg) continue; const a = cam.project(sg[0]), b = cam.project(sg[1]); B += beamS([a.x, a.y], [b.x, b.y], 12 * a.s, 12 * b.s, sd + y); }
  const Rm = B; B = "";   // the room is done; what follows are the props (the light pool goes between the two)
  // ---- floor props, far to near
  const items = [], add = (z, f) => items.push({ z, f });
  const flat = (X, Y, f) => { const p = P3(X, Y); if (cam.depth([X, Y, 0]) > 25) add(p.z, () => f(p)); };
  flat(305, 40, (p) => { place("pot", 305, 40); B += prop("pot", p.x, p.y, p.s, { seed: sd + 61 }); });
  flat(40, 250, (p) => { B += prop("smallPot", p.x, p.y, p.s, { seed: sd + 71 }); });
  flat(150, 288, (p) => { B += prop("smallPot", p.x, p.y, p.s, { seed: sd + 72 }); }); flat(212, 17, (p) => { B += prop("smallPot", p.x, p.y, p.s, { seed: sd + 73 }); }); flat(238, 22, (p) => { B += prop("smallPot", p.x, p.y, p.s * 0.8, { seed: sd + 74 }); });   // clay pots on the floor (item 4)
  if (o.bowl !== false) flat(315, 100, (p) => { place("bowl", 315, 100); B += prop("bowl", p.x, p.y, p.s, { oil: o.bowl ?? 1 }); });
  if (o.coconut !== false) flat(315, 120, (p) => { place("coconut", 315, 120); B += prop("coconut", p.x, p.y, p.s, { state: o.coconut ?? "whole" }); });
  place("lamp", 322, 238); place("ash", 285, 237); place("door", 340, 180); place("mat", 65, 125); place("jar", 45, 45);
  if (o.lamp !== "none") flat(322, 238, (p) => { if (smashed) { const fdir = vn === "floor" ? 1 : -1; B += prop("lampSmash", p.x, p.y, p.s, { run, flame: LI === "FIRE" ? run : 0, dir: fdir, rise: vn === "floor" ? 8 : -8.5, t }); } else B += prop("lamp", p.x, p.y, p.s, { flame: lampOn ? (o.flame ?? 0.45) : 0, lit: lampOn, t }); });
  if (ash > 0) flat(285, 237, (p) => { B += prop("ashPile", p.x, p.y, p.s, { w: 46, spark, halo: o.sparkHalo ?? 90 }); });
  // wall pegs (S wall): broom by its tie, ash basket hanging beside
  if (o.broom ?? vn === "floor") { const pb = P3(70, 300, 84), pk = P3(104, 300, 106); if (cam.depth([70, 300, 84]) > 25) add(pb.z, () => { B += prop("broom", pb.x, pb.y, pb.s, { seed: sd + 5 }) + `<circle cx="${n(pb.x)}" cy="${n(pb.y - 37 * pb.s)}" r="${n(Math.max(3, 0.8 * pb.s))}" fill="${M.beamL}"/>`; at.broom = { x: pb.x, y: pb.y, k: pb.s }; B += prop("ashBasket", pk.x, pk.y, pk.s, { ash: ash > 0 ? 0.7 : 0.2, seed: sd + 6 }); at.basket = { x: pk.x, y: pk.y, k: pk.s }; }); }
  // the mat + net (views that see them)
  const matQ = [[5, 30, 1], [125, 30, 1], [125, 220, 1], [5, 220, 1]], mp = cam.poly(matQ, 14), showMat = mp.length === 4 && vn !== "corner";
  if (showMat) add(cam.depth([65, 125, 0]) + 400, () => { B += mat(mp, { far: false, seed: sd + 9 }); });
  if (o.jar) { const p = P3(o.jarAt?.[0] ?? 130, o.jarAt?.[1] ?? 120); add(p.z - 100, () => { B += prop("jar", p.x, p.y, p.s, { state: o.jar === "shards" ? "cracked" : o.jar, glow: LI === "GLOW" ? 1 : 0, part: "all" }); if (o.jar === "shards") B += prop("shards", p.x, p.y, p.s, {}); }); }
  items.sort((a, b) => b.z - a.z).forEach((it) => it.f());
  // ---- the net (front: it lies over the people; FABLE-CHECK-1 item 6: a hung veil from a ring, see net3d)
  const netMode = o.net ?? ((vn === "wide" || vn === "net") ? "whole" : false);
  if (netMode) {
    const nt = net3d(cam, { hole: o.hole, torn: netMode === "torn" ? 1 : 0, seed: sd + 7 }); F += nt.svg;
    at.hole = { x: nt.hole.x, y: nt.hole.y, k: nt.hole.s }; at.net = { x: nt.ring[0], y: nt.ring[1], k: nt.hole.s };
  }
  if (o.torch) F += prop("torch", o.torch.x, o.torch.y, o.torch.k ?? 4.7, { rot: o.torch.rot ?? 0, t });
  // ---- light. FABLE-CHECK-1 item 1 (Sol's layer order): the pools sit directly above the ROOM and BELOW props, people, creature and net (they are part of r.back); above the figures only ONE flat screen disc at alpha <= .12.
  //      A pool = at most 3 flat nested ellipses, screen blend, alpha .20 / .33 / .43 from the outside in, blur 1.6 on the inner two. One warm source per room shot: lamp OR fire OR torch.
  const lamp = P3(322, 238, 8), kDef = vn === "wide" ? P3(340, 140).s : vn === "net" ? P3(45, 45, 12).s : vn === "floor" ? P3(285, 237).s : vn === "corner" ? P3(315, 100).s : P3(130, 120, 10).s;
  const gd = vn === "wide" ? [330, 1180] : vn === "net" ? [P3(45, 45, 12).x, P3(45, 45, 12).y] : vn === "floor" ? [540, 1180] : vn === "corner" ? [540, 1230] : [P3(130, 120, 10).x, P3(130, 120, 10).y];
  const glow = o.glow ?? { x: gd[0], y: gd[1], r: 10 * kDef };   // r = the firefly's HALO radius px (W 47, M 90, C 220); the glow pool is 2 x halo
  const lampPool = () => { const s = lamp.s; return discs(lamp.x, lamp.y + 8 * s, [27 * s, 17 * s], M.lampPool, [0.28, 0.4], sd + 11, 0.24) + (vn === "floor" || lamp.x > -100 ? discs(lamp.x, lamp.y - 12 * s, [24 * s, 15 * s], M.wallWarm, [0.1, 0.16], sd + 12, 1) : ""); };
  const pool3 = (x, y, R, sq, col, sdp) => [[R, 0.2, 0], [R * 0.62, 0.33, 1], [R * 0.32, 0.43, 1]].map(([rr, a, bl], j) => { const pth = `<path d="${blobD(ell(x, y, rr, rr * sq, sdp + j * 31, 18, 0.03))}" fill="${col}" opacity="${a}" style="mix-blend-mode:screen"/>`; return bl ? `<g filter="url(#asb13)">${pth}</g>` : pth; }).join("");
  const topDisc = (x, y, r, col, a, sdp, sq = 1) => `<path d="${blobD(ell(x, y, r, r * sq, sdp, 18, 0.03))}" fill="${col}" opacity="${n(Math.min(0.12, a))}" style="mix-blend-mode:screen"/>`;   // the ONE disc above the figures, alpha <= .12
  const softDefs = `<defs><filter id="asb13" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="asb5" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter><filter id="asb16" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.8"/></filter></defs>`;
  let PL = "";
  const lift = o.lift ?? (TH > 0.2 ? 0.12 + 0.86 * clamp((TH - 0.25) / 0.75) : 0);   // a violet haze (Sol's #2F2A6E) keeps the drained states off near-black (A8); it sits on the ROOM only now (under the figures)
  if (lift > 0.01) PL += `<rect width="${W}" height="${H}" fill="${M.wallBack}" opacity="${n(lift)}" style="mix-blend-mode:screen"/>`;
  const gk = o.pool === false ? 0 : 1;
  if (LI === "LAMP") PL += lampPool();
  if (gk && LI === "GLOW") { PL += lampPool() + pool3(glow.x, glow.y + 0.3 * glow.r, 2 * glow.r, 0.55, M.glow, sd + 13); L += topDisc(glow.x, glow.y, glow.r, M.glow, 0.1, sd + 14); }
  if (gk && LI === "FEED") { PL += lampPool() + pool3(glow.x, glow.y + 0.3 * glow.r, 0.73 * glow.r, 0.55, M.feed, sd + 14); L += topDisc(glow.x, glow.y, 0.36 * glow.r, M.feed, 0.1, sd + 15); }
  if (gk && LI === "TRUE") {
    const f = P3(185, 125), ad = o.adze ?? { x: P3(185, 125, 105).x, y: P3(185, 125, 105).y, rx: 1.15 * 60 * f.s, ry: 1.15 * 95 * f.s };
    // item 5: ONE flat lit-clay patch #6E467E behind the Adze (an ellipse on the chest, radii 1.15 x its half width / height) + a second ring 12 % larger at alpha .5; over the thatch #2F2A6E
    const pa = blobD(ell(ad.x, ad.y, ad.rx, ad.ry, sd + 15, 20, 0.03)), pb = blobD(ell(ad.x, ad.y, ad.rx * 1.12, ad.ry * 1.12, sd + 16, 20, 0.03)), tid = uid("tc");
    PL += `<path d="${pb}" fill="${M.wallLit}" opacity=".5"/><path d="${pa}" fill="${M.wallLit}"/>`;
    if (thatchQ.length) PL += `<clipPath id="${tid}">${thatchQ.map((q) => `<path d="${D(q)}"/>`).join("")}</clipPath><g clip-path="url(#${tid})"><path d="${pb}" fill="${M.wallBack}" opacity=".5"/><path d="${pa}" fill="${M.wallBack}" opacity=".9"/></g>`;
    PL += lampPool() + pool3(f.x, f.y, 13.2 * f.s, 105 / 290, M.chest, sd + 17);
    L += topDisc(ad.x, ad.y, ad.rx * 0.55, M.chest, 0.08, sd + 18);
  }
  if (gk && LI === "FIRE") { const p = P3(322, 238), s = p.s, d = vn === "floor" ? 1 : -1; PL += pool3(p.x + d * 37 * s, p.y - 4 * s, 21.6 * s, 0.5, M.firePool, sd + 17); L += topDisc(p.x + d * 37 * s, p.y - 4 * s, 9 * s, M.firePool, 0.08, sd + 19); }
  if (gk && LI === "TORCH" && o.torch) { const tk = o.torch.k ?? 4.7, tx = o.torch.x, ty = o.torch.y - 40 * tk; PL += pool3(tx, ty, 33 * (tk / 4.7) * 4.7 * (9 / 9), 0.8, M.firePool, sd + 18); L += topDisc(tx, ty, 14 * tk, M.firePool, 0.12, sd + 20); }
  if (LI === "SMOKE" || LI === "DAWN") { const g = P3(285, 237); if (spark > 0) PL += pool3(g.x + 1.2 * g.s, g.y - 7 * g.s, (o.sparkHalo ?? 90) * 1.2, 0.8, M.glow, sd + 19); }
  if (LI === "SMOKE") {
    const g = P3(285, 237); let sm = "";
    for (let i = 0; i < 16; i++) { const cx = g.x + jit(sd + i * 3, 240) + i * 18, cy = g.y - 150 - hash(sd + i * 5) * 700 - i * 14, r = 24 + hash(sd + i * 7) * 70, a = hash(sd + i) * 6.28; sm += shape([[cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6], [cx + Math.cos(a + 1.9) * r * 1.1, cy + Math.sin(a + 1.9) * r * 0.7], [cx + Math.cos(a + 3.3) * r * 0.5, cy + Math.sin(a + 3.3) * r * 0.3], [cx + Math.cos(a + 4.4) * r * 0.9, cy + Math.sin(a + 4.4) * r * 0.5]], M.smoke, M.smokeT, M.smokeL, sd + i, { raw: true, smooth: true, ink: 2, np: 1 }); }
    for (let i = 0; i < 46; i++) { const x = g.x + jit(sd + i * 9, 160) + (i % 7) * 12, y = g.y - 60 - hash(sd + i * 11) * 900, r = 2 + hash(sd + i * 13) * 3.5; sm += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.8)}" fill="${[M.spark, M.spark2, M.spark3, M.spark4][i % 4]}" opacity="${n(0.5 + 0.5 * hash(sd + i))}"/>`; }
    F += sm;
  }
  if (LI === "DAWN") for (let i = 0; i < 5; i++) { const u = 254 + i * 14, q = cam.poly([[u, 296, 0], [u + 7, 296, 0], [u - 24, 196, 0], [u - 31, 196, 0]], 14); if (q.length > 2) PL += `<path d="${D(q)}" fill="${M.dawn}" opacity=".5" style="mix-blend-mode:screen"/>`; }
  // FABLE-CHECK-1 item 3 of the spec (MISSING 3): opts.keyRibbon { u 0..1, to [x, y] px } = the light pouring out of the keyhole into the room (seen from INSIDE), drawn in front of the door
  if (o.keyRibbon && o.keyRibbon.u > 0) F += keyRibbon(cam, o.keyRibbon, sd);
  if (PL) PL = softDefs + PL;
  if (L) L = softDefs + L;
  const tf = (s) => cm.zoom === 1 && !cm.dx && !cm.dy ? s : `<g transform="translate(${n(cm.dx)},${n(cm.dy)}) translate(540,1000) scale(${cm.zoom}) translate(-540,-1000)">${s}</g>`;
  return { back: tf(Rm + PL + B), light: tf(L), front: tf(F), layers: { room: tf(Rm), pool: tf(PL), props: tf(B) }, cam, at, k: P3(185, 125).s, view: vn };
}
export const VIEW_NAMES = Object.keys(VIEWS);

// ================================================================ T5 (4 Dec 2026): the OUTSIDE sets, doorOutside (shot 2) and yard (shots 32-34)
// ============================== USAGE (T5) ==============================
// Same call order as room(): AS.resetIds(); r = AS.doorOutside(c, t, opts) | AS.yard(c, t, opts); each calls LK.mood(...) itself; then in ONE <svg> with LK.defs():
//   r.back -> [swarm / people / creature, see each] -> r.mid -> r.front -> r.light (screen blend) -> LK.grade() -> LK.vignette() -> LK.grain(seed). c = { zoom 1, dx 0, dy 0 } slow push about (540,1000).
// doorOutside(c, t, opts)   the house door seen from OUTSIDE at night (shot 2, DESIGN-SETS 1c): clay wall #614782, teal door (5 planks of 16 u, 2 braces, iron dots), beam jamb + lintel,
//   carved lock box (14 x 22 u at 95 u: chevron border, 4 nails, a cowrie on a cord), worn pale ring round the keyhole (2.5 x 5 u, inside #17122D). 1 u = 1 cm.
//   opts.view     "close" (default) 44 px/u: keyhole 110 x 220 px at (440, 900), lock box 616 x 968, planks 704 px wide, jamb at the right edge; the glow comes from the LEFT
//                 "medium" 8 px/u: door 640 x 1400 px (x 220-860), keyhole 20 x 40 px at (764, 1030), lintel, tile band, thatch eave, #36428A sky strip, step + yard strip, wall clay both sides
//   opts.keyGlow  0..1 the glow INSIDE the house leaking out: 0 keyhole dark; .3-1 the keyhole fills green-gold (#A8C748 / #C6D744 core) and its halo (300 px close, 140 medium) grows on the planks
//   opts.slide    undefined = no outside light. 0..1 the firefly's light on the door: a liquid ribbon (60 -> 26 px close) from opts.glow = { x, y, r } (default 400 px left of the keyhole,
//                 r 300 close / 130 medium) to the keyhole; slide = how much of it has already gone in (0 the whole ribbon outside, 1 gone: keyGlow 1 is lit from inside)
//   opts.threat   override the mood (default LK.STATE.DOOR .15); opts.seed 3; opts.k px per u (override); opts.lift 0..1 violet screen haze (default 0)
//   returns { back, front (the ribbon), light, key: { x, y, k } keyhole centre px, k, view }. The board puts the firefly itself at opts.glow (creature lib).
// yard(c, t, opts)   the pre-dawn yard seen from inside the open door (shots 32-34, Sol SOL-BUILD-PROMPTS 5; ref/adze-look-5-yard.jpg minus lamp and mat corner), all in Sol's 1080 x 1920 coordinates.
//   opts.view     "fromDoor" (default; the only one): doorway open x 163-995 below y 138; the left third is FREE for the mother (people lib, feet ~ (270, 1863), 1460 px tall = 8.85 px/u)
//   opts.light    "DAWN" (default; mood LK.STATE.DAWN .3) | any LK.STATE key; opts.threat override; opts.seed 1; opts.lift 0..1 violet haze (default 0)
//   LAYERS (paint order the board follows):  r.back (dawn bands, oil palms, tree line, mango with 4 fruit, mud wall + caps + hoe + mortar + hen basket, swept yard)
//        -> THE SWARM (creature lib swarm(): flies over everything in back; keep the doorway centre and the mother's head clear)
//        -> r.mid (interior: red clay wall x 0-151, tile band, post, lintel, thatch, water pot at the left edge, floor + sill)
//        -> THE MOTHER -> r.front (the open teal door leaf on the right edge, post strip) -> r.light (sill glow #A8C748 .22, screen).
//   returns { back, mid, front, light, at, view }; at = { mother {x, y, k}, doorway [x0, y0, x1, y1], wallTop y, canopy [x0, y0, x1, y1] (mango leaf zone), sky [..], palms [{x, y}], yardBox [..], sill y }.
//   No orange, no moon, no lamp. t is accepted, the set is still (the board animates the swarm and the mother).
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const crSample = (pts, per = 8) => {   // Catmull-Rom through points (open), sampled
  const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < per; j++) { const u = j / per, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * u3))); } }
  out.push(pts[pts.length - 1]); return out;
};
const arcs3 = (x, y, r, col, w, seed, fl = 1) => { let s = ""; for (let j = 0; j < 3; j++) { const rr = r * (1 - j * 0.3) * (0.9 + 0.2 * hash(seed + j)); s += `<path d="M${n(x - rr * 0.87)},${n(y + rr * 0.5 * fl)} A${n(rr)},${n(rr * fl)} 0 0 1 ${n(x + rr * 0.87)},${n(y + rr * 0.5 * fl)}" fill="none" stroke="${col}" stroke-width="${n(w - j * 0.6)}" stroke-linecap="round" opacity=".9"/>`; } return s; };
const tileRow = (xs, y0, h, seed, ln) => {   // square ochre / turquoise / clay-red tiles with a diamond and a dot
  const cols = [M.tileOchre, M.tileTurq, M.tileRed], mc = [M.tileTurq, M.tileOchre, M.tileOchre]; let s = "";
  xs.forEach((x, i) => { const q = cut([[x, y0], [x + h, y0], [x + h, y0 + h], [x, y0 + h]], seed + i, 1.4, 40), cx = x + h / 2, cy = y0 + h / 2;
    s += `<path d="${D(q)}" fill="${cols[(i + Math.floor(hash(seed) * 3)) % 3]}" stroke="${ln}" stroke-width="2.4" stroke-linejoin="round"/><path d="${D([[cx, y0 + 0.18 * h], [x + 0.82 * h, cy], [cx, y0 + 0.82 * h], [x + 0.18 * h, cy]])}" fill="${mc[(i + 1) % 3]}" opacity=".92"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(h * 0.1)}" fill="${cols[(i + 2) % 3]}"/>`; });
  return s;
};
const leafD = (x, y, len, ang, wid) => { const ca = Math.cos(ang), sa = Math.sin(ang), mx = x + ca * len * 0.46, my = y + sa * len * 0.46, nx = -sa * wid, ny = ca * wid; return { d: `M${n(x)},${n(y)} Q${n(mx + nx)},${n(my + ny)} ${n(x + ca * len)},${n(y + sa * len)} Q${n(mx - nx)},${n(my - ny)} ${n(x)},${n(y)}Z`, half: `M${n(x)},${n(y)} Q${n(mx + nx)},${n(my + ny)} ${n(x + ca * len)},${n(y + sa * len)}Z`, tip: [x + ca * len, y + sa * len] }; };
const bandPoly = (y0, y1, seed, amp = 7) => cut([[-40, y0], [300, y0], [700, y0], [1120, y0], [1120, y1], [-40, y1]], seed, amp, 90);
const softD = `<defs><filter id="asb13" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="asb5" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
const keyholePoly = (cx, cy, k, seed) => {   // 2.5 x 5 u keyhole centred at (cx, cy): round top (r 1.25 u) + a tapering slot
  const r = 1.25 * k, cc = cy - 1.25 * k, pts = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI - 1.2 + (Math.PI + 2.4) * i / 12; pts.push([cx + Math.cos(a) * r, cc + Math.sin(a) * r]); }
  pts.push([cx + 0.75 * k, cy + 2.5 * k], [cx - 0.75 * k, cy + 2.5 * k]);
  return cut(pts, seed, Math.max(0.8, 0.03 * k), 30);
};

export function doorOutside(c, t, opts = {}) {
  const o = { view: "close", seed: 3, keyGlow: 0, ...opts }, med = o.view === "medium", sd = o.seed, g = clamp(o.keyGlow);
  LK.mood(o.threat ?? LK.STATE.DOOR);
  const cm = { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) }, k = o.k ?? (med ? 8 : 44);
  const jx = med ? 860 : 440 + 12 * k, gy = med ? 1790 : 900 + 95 * k, X = (u) => jx - u * k, Y = (h) => gy - h * k;
  const kx = X(12), ky = Y(95), RU = (u0, u1, h0, h1) => [[X(u0), Y(h1)], [X(u1), Y(h1)], [X(u1), Y(h0)], [X(u0), Y(h0)]], ink = Math.max(3, k * 0.09), lit = sstep(0.28, 1, g);
  let B = "", F = "", L = "";
  // ---- the clay wall (outside = the yard wall clay) with Sol's three-arc marks
  let wi = LK.dabs([0, 0, W, H], 30, sd + 2, [M.mudT, M.mudL], 90, 9, 0.3);
  if (med) for (let i = 0; i < 18; i++) { const x = lerp(30, 1050, hash(sd + i * 3)), y = lerp(260, 1740, hash(sd + i * 3 + 1)); if (x > 140 && x < 940 && y > 250) continue; wi += arcs3(x, y, 36 + 30 * hash(sd + i * 7), mix(M.mud, M.mudL, 0.72), 5, sd + i); }
  B += shape([[-40, -40], [W + 40, -40], [W + 40, H + 40], [-40, H + 40]], M.mud, M.mudT, M.mudL, sd, { raw: true, ink: 0, np: 5, pa: 0.5, in: wi });
  if (med) {
    // ---- sky strip (#36428A) and the thatch eave
    B += shape(bandPoly(-40, 100, sd + 1, 5), M.skyD, M.dawn2, M.mudL, sd + 1, { raw: true, ink: 0, np: 2, pa: 0.45 });
    const ev = cut([[-40, 80], [W + 40, 80], [W + 40, 196], [-40, 196]], sd + 4, 7, 70);
    B += thatch(ev, 4, sd * 9) + LK.ink(D(ev.slice(Math.floor(ev.length / 2) + 1), false), 4, sd + 5, 0.3, M.thatchL);
    // ---- tile band at 120-132 u (the same band as inside) left and right of the frame
    B += tileRow([X(88) - 96, X(88) - 192, X(88) - 288], Y(132), 96, sd + 7, M.mudL) + tileRow([X(-6) + 0, X(-6) + 96], Y(132), 96, sd + 8, M.mudL);
    // ---- ground strip + step
    let gi = LK.dabs([0, 1790, W, 1920], 12, sd + 9, [M.yardT, M.yardL], 70, 6, 0.3); for (let i = 0; i < 6; i++) gi += arcs3(lerp(40, 1040, hash(sd + i * 5 + 40)), lerp(1830, 1900, hash(sd + i * 5 + 41)), 40 + 30 * hash(sd + i), mix(M.yard, M.yardL, 0.7), 4, sd + 60 + i, 0.4);
    gi += LK.blades(0, W, 1800, 46, 26, sd + 11, [M.palm, M.palmS, M.leafS], 0.1);
    B += shape([[-40, 1790], [W + 40, 1790], [W + 40, H + 40], [-40, H + 40]], M.yard, M.yardT, M.yardL, sd + 12, { raw: true, ink: 3, np: 3, pa: 0.5, in: gi });
    B += shape(RU(-9, 89, -4, 0.2), mix(M.mud, M.yard, 0.5), M.mudT, M.mudL, sd + 13, { raw: true, ink: 3, np: 2 });
  }
  // ---- the frame: beam jamb both sides + lintel (palm-rib beams with ochre ties)
  const post = (u) => beamS([X(u), Y(med ? 190 : -40)], [X(u), Y(med ? 0 : 214)], 5 * k, 5 * k, sd + 30 + Math.floor(u));
  B += post(med ? 82.5 : -2.5) + (med ? post(-2.5) : "");
  if (med) B += beamS([X(90), Y(181.5)], [X(-10), Y(181.5)], 13 * k, 13 * k, sd + 33);
  // ---- the door leaf: five planks of 16 u, 2 braces, iron dots, grain, knots
  const y0v = Math.max(Y(175), -260), y1v = Math.min(Y(0), H + 260);
  const bDoor = B.length;   // everything drawn on the leaf starts here (opts.open replaces it)
  for (let i = 0; i < 5; i++) {
    const u0 = i * 16, u1 = u0 + 16, xa = X(u1), xb = X(u0); let inn = LK.dabs([xa, y0v, xb, y1v], med ? 10 : 22, sd + 40 + i, [M.doorT, M.doorL], med ? 70 : 220, med ? 6 : 16, 0.2);
    for (let j = 0; j < (med ? 7 : 15); j++) { const x = lerp(xa, xb, 0.06 + 0.88 * hash(sd + i * 31 + j * 3)), yc = lerp(y0v, y1v, hash(sd + i * 31 + j * 3 + 1)), Lh = (med ? 160 : 520) * (0.4 + hash(sd + i * 31 + j * 3 + 2)), jj = (a) => jit(sd + i * 77 + j * 5 + a, med ? 3 : 14);
      inn += `<path d="${LK.smoothPath([[x + jj(1), yc - Lh / 2], [x + jj(2), yc], [x + jj(3), yc + Lh / 2]], false, 0.5)}" fill="none" stroke="${j % 3 ? M.doorL : M.doorT}" stroke-width="${n(j % 3 ? Math.max(2, k * 0.06) : Math.max(3, k * 0.14))}" stroke-linecap="round" opacity="${j % 3 ? 0.5 : 0.7}"/>`; }
    for (let j = 0; j < 2; j++) { const x = lerp(xa, xb, 0.25 + 0.5 * hash(sd + i * 9 + j)), y = lerp(Y(160), Y(20), hash(sd + i * 9 + j + 3)); if (y < -200 || y > H + 200) continue; inn += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.9 * k)}" ry="${n(1.5 * k)}" fill="${M.doorT}" stroke="${M.doorL}" stroke-width="${n(Math.max(2, k * 0.08))}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.4 * k)}" ry="${n(0.8 * k)}" fill="${M.doorL}" opacity=".6"/>`; }
    B += shape(RU(u0, u1, 0, 175), i % 2 ? mix(M.door, M.doorT, 0.4) : M.door, M.doorT, M.doorL, sd + 20 + i, { raw: false, amp: Math.max(1.5, k * 0.05), per: 90, ink, np: 3, pa: 0.5, in: inn });
  }
  for (const h of [143, 35]) { let inn = ""; for (let i = 0; i < 6; i++) { const cx = X(6 + i * 13.6), cy = Y(h), r = Math.max(3.5, k * 0.5); if (cx < -60 || cx > W + 60 || cy < -60 || cy > H + 60) continue; inn += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${M.doorL}"/><circle cx="${n(cx - r * 0.25)}" cy="${n(cy - r * 0.25)}" r="${n(r * 0.35)}" fill="${M.doorT}" opacity=".7"/>`; } B += shape(RU(0, 80, h - 7.5, h + 7.5), M.doorT, M.doorL, M.doorL, sd + 50 + h, { raw: true, ink, np: 0, in: inn + LK.dabs(bbox(RU(0, 80, h - 7.5, h + 7.5)), 6, sd + h, [M.doorL], med ? 40 : 160, med ? 3 : 8, 0.25) }); }
  // ---- carved lock box at 95 u, worn ring, keyhole, cowrie on a nail
  let bi = ""; const bx0 = X(19), bx1 = X(5), by0 = Y(106), by1 = Y(84), ins = 1.3 * k, zz = [];
  for (let i = 0; i <= 14; i++) zz.push([lerp(bx0 + ins, bx1 - ins, i / 14), i % 2 ? by0 + ins * 0.55 : by0 + ins * 1.45]);
  bi += `<path d="${D(zz, false)}" fill="none" stroke="${M.beamL}" stroke-width="${n(Math.max(2.5, 0.22 * k))}" stroke-linejoin="round" opacity=".85"/><path d="${D(zz.map((p) => [p[0], by1 + by0 - p[1]]), false)}" fill="none" stroke="${M.beamL}" stroke-width="${n(Math.max(2.5, 0.22 * k))}" stroke-linejoin="round" opacity=".85"/>`;
  bi += `<path d="M${n(bx0 + ins * 0.4)},${n(by0 + ins * 2)} V${n(by1 - ins * 2)} M${n(bx1 - ins * 0.4)},${n(by0 + ins * 2)} V${n(by1 - ins * 2)}" stroke="${M.beamT}" stroke-width="${n(Math.max(3, 0.5 * k))}" opacity=".8"/>` + LK.dabs([bx0, by0, bx1, by1], med ? 4 : 9, sd + 70, [M.beamT, M.beamL], med ? 20 : 90, med ? 3 : 8, 0.3);
  B += shape([[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]], M.beam, M.beamT, M.beamL, sd + 71, { raw: false, amp: Math.max(1, k * 0.04), per: 60, ink, np: 2, pa: 0.3, in: bi });
  for (const [u, h] of [[6.2, 85.2], [17.8, 85.2], [6.2, 104.8], [17.8, 104.8]]) B += `<circle cx="${n(X(u))}" cy="${n(Y(h))}" r="${n(Math.max(2.5, 0.55 * k))}" fill="${M.doorL}" stroke="${M.beamL}" stroke-width="2"/><circle cx="${n(X(u) - 0.15 * k)}" cy="${n(Y(h) - 0.15 * k)}" r="${n(Math.max(1, 0.2 * k))}" fill="${M.doorT}" opacity=".8"/>`;
  const cwx = X(17.8), cwy = Y(104.8);
  B += `<path d="M${n(cwx)},${n(cwy)} q${n(0.5 * k)},${n(1.3 * k)} ${n(0.1 * k)},${n(2.4 * k)}" fill="none" stroke="${M.beamL}" stroke-width="${n(Math.max(2, 0.18 * k))}" stroke-linecap="round"/>` + shape(ell(cwx + 0.1 * k, cwy + 3.7 * k, 1.05 * k, 1.5 * k, sd + 72, 12, 0.04), M.meat, M.meatT, M.huskL, sd + 72, { raw: true, smooth: true, ink: Math.max(2, k * 0.07), np: 1 }) + `<path d="M${n(cwx + 0.1 * k)},${n(cwy + 2.5 * k)} v${n(2.4 * k)}" stroke="${M.meatT}" stroke-width="${n(Math.max(1.8, 0.28 * k))}" stroke-linecap="round"/>`;
  B += shape(ell(kx, ky, 3.2 * k, 4.2 * k, sd + 73, 16, 0.08), mix(M.beam, M.ash, 0.4), M.ashT, M.beamL, sd + 73, { raw: true, smooth: true, ink: 0, np: 1, pa: 0.3, alpha: 0.55 }) + `<path d="${LK.smoothPath(ell(kx, ky, 3.2 * k, 4.2 * k, sd + 74, 14, 0.07), true, 0.5)}" fill="none" stroke="${M.ash}" stroke-width="${n(Math.max(2, 0.3 * k))}" opacity=".45" stroke-dasharray="${n(2.5 * k)} ${n(0.8 * k)}"/>`;
  const kp = keyholePoly(kx, ky, k, sd + 75), kd = D(kp), kcol = mix(M.thatchL, M.glow, lit);
  B += `<path d="${kd}" fill="${kcol}"/>`;
  if (lit > 0.3) { const ks = keyholePoly(kx, ky - 0.2 * k, k * 0.55, sd + 76); B += `<path d="${D(ks)}" fill="${M.glowMacro}" opacity="${n(lit)}"/>`; }
  B += LK.ink(kd, Math.max(2.5, 0.12 * k), sd + 77, 0.3, M.thatchL);
  if (med && (o.open ?? 0) > 0.5) {
    // SHOT SPEC MISSING 5 (shot 34): the door OPEN (opts.open 1, medium view). The leaf swings outward to the left and is seen as a foreshortened slab on the hinge jamb (8 u wide, taller: it is nearer the lens);
    // the doorway is the dark interior (#2D2562 with #211A3E jamb + lintel shade, a #231B48 floor strip 22 u high, a faint lit floor sliver): the room behind the mother. No keyhole glow, no lock box.
    let od = shape(RU(0, 80, 0, 175), M.wallT, M.wallT, M.wallT, sd + 100, { raw: true, ink: 0, np: 1 });
    od += `<path d="${D(RU(0, 80, 150, 175))}" fill="${M.doorL}" opacity=".8"/><path d="${D(RU(0, 9, 0, 150))}" fill="${M.doorL}" opacity=".7"/><path d="${D(RU(71, 80, 0, 150))}" fill="${M.doorL}" opacity=".7"/>`;
    od += shape(RU(0, 80, 0, 22), M.wallL, M.wallL, M.wallL, sd + 101, { raw: true, ink: 0, np: 1, alpha: 0.85 });
    od += `<path d="${D(RU(4, 76, 0, 1.6))}" fill="${M.wallT}" opacity=".7"/>`;
    const lq = [[X(80), Y(175)], [X(72.4), Y(186)], [X(72.4), Y(-9)], [X(80), Y(0)]]; let li = "";
    for (let i = 1; i < 3; i++) li += `<path d="M${n(lerp(lq[0][0], lq[1][0], i / 3))},${n(lerp(lq[0][1], lq[1][1], i / 3))} L${n(lerp(lq[3][0], lq[2][0], i / 3))},${n(lerp(lq[3][1], lq[2][1], i / 3))}" stroke="${M.doorL}" stroke-width="${n(Math.max(2, k * 0.12))}" opacity=".8"/>`;
    for (const h of [143, 35]) li += `<path d="${D([[X(80), Y(h + 5)], [X(72.4), Y(h + 5 + 1.2 * (h > 100 ? 1 : -1))], [X(72.4), Y(h - 5)], [X(80), Y(h - 5)]])}" fill="${M.doorL}" opacity=".9"/>`;
    od += shape(lq, M.door, M.doorT, M.doorL, sd + 102, { raw: true, ink, np: 2, pa: 0.5, in: li });
    B = B.slice(0, bDoor) + od;
  }
  // ---- light: inside glow leaking, and the firefly's ribbon sliding into the keyhole
  const R = o.glow?.r ?? (med ? 130 : 300);
  if (lit > 0.02) L += `<g filter="url(#asb13)">${discs(kx, ky, [R * 1.6 * lit, R * 1.05 * lit, R * 0.55 * lit], M.glow, [0.12, 0.18, 0.28], sd + 80, 1.05)}</g>`;
  if (o.slide != null) {
    const s0 = clamp(o.slide), sx = o.glow?.x ?? kx - (med ? 330 : 400), sy = o.glow?.y ?? ky - (med ? 60 : 70), amp = med ? 18 : 45, N = 12, pts = [];
    for (let j = 0; j <= N; j++) { const u = lerp(s0, 1, j / N); pts.push([lerp(sx, kx, u), lerp(sy, ky, u) + Math.sin(u * Math.PI * 2) * amp * (1 - u)]); }
    const sc = med ? 0.23 : 1, w0 = lerp(78, 54, s0) * sc, w1 = Math.max(1.8, 5 * sc);   // FIX-SETS-1 item 8: a short TAPERED stream, wide at the firefly, thin at the hole
    if (s0 < 0.97) {
      const tail = pts[0], hr = R * (1 - s0 * 0.7), nrm = (j) => { const a_ = pts[Math.max(0, j - 1)], b_ = pts[Math.min(N, j + 1)], dx = b_[0] - a_[0], dy = b_[1] - a_[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l]; };
      L += `<g filter="url(#asb13)">${discs(tail[0], tail[1], [hr * 1.5, hr, hr * 0.55], M.glow, [0.12, 0.2, 0.3], sd + 81, 1)}${discs(kx, ky, [hr * 0.7], M.glow, [0.16], sd + 82, 1.1)}</g>`;
      F += `<g filter="url(#asb5)"><path d="${LK.taper(pts, w0 * 1.7, w1 * 3 + 4 * sc, 0, sd + 86)}" fill="${M.glow}" opacity=".34"/></g>`;
      F += `<path d="${LK.taper(pts, w0, w1, w0 * 0.12, sd + 83)}" fill="${M.glow}" opacity=".95"/><path d="${LK.taper(pts, w0 * 0.5, w1 * 0.55, 0, sd + 84)}" fill="${M.glowMacro}"/><path d="${LK.taper(pts.map((p) => [p[0], p[1] - w0 * 0.1]), w0 * 0.16, w1 * 0.2, 0, sd + 85)}" fill="${M.chestTongue}" opacity=".7"/>`;
      for (let j = 0; j < 5; j++) {   // 3-5 tiny sparks peeling off the stream, a short tail back to it
        const idx = Math.min(N - 1, 1 + j * 2), b0 = pts[idx], nn = nrm(idx), sg = j % 2 ? 1 : -1, dist = (22 + 12 * j) * sc * (1 + 0.3 * hash(sd + j)), ahead = (8 + 6 * j) * sc, sp = [b0[0] + nn[0] * sg * dist + nn[2] * ahead, b0[1] + nn[1] * sg * dist + nn[3] * ahead], mp = [lerp(b0[0], sp[0], 0.5) - nn[2] * 5 * sc, lerp(b0[1], sp[1], 0.5) - nn[3] * 5 * sc], r = Math.max(1.6, (7 - j) * 0.9 * sc * (med ? 1.6 : 1));
        F += `<path d="${LK.taper([b0, mp, sp], Math.max(2, 7 * sc), 0.8, 0, sd + 90 + j)}" fill="${M.glow}" opacity=".75"/><ellipse cx="${n(sp[0])}" cy="${n(sp[1])}" rx="${n(r)}" ry="${n(r * 1.3)}" fill="${M.glowMacro}"/>`;
      }
    }
  }
  if (o.lift) L = `<rect width="${W}" height="${H}" fill="${M.wallBack}" opacity="${n(o.lift)}" style="mix-blend-mode:screen"/>` + L;
  if (L) L = softD + L;
  const tf = (s) => cm.zoom === 1 && !cm.dx && !cm.dy ? s : `<g transform="translate(${n(cm.dx)},${n(cm.dy)}) translate(540,1000) scale(${cm.zoom}) translate(-540,-1000)">${s}</g>`;
  return { back: tf(B), front: tf(F), light: tf(L), key: { x: kx, y: ky, k }, k, view: o.view };
}

function palmTree(cx, cy, s, seed, fill, tone, trunkTo) {   // an OIL PALM (item 5): slim curved ringed trunk, a dark fruit cluster under the crown, 14 long arching feather fronds (spine + paired leaflet ticks); crown ~ 300 px across at s 1
  let o = "";
  const lite = mix(fill, M.dawn, 0.3), tr = crSample([[cx + 14 * s, trunkTo], [cx + 10 * s, lerp(trunkTo, cy, 0.35)], [cx - 3 * s, lerp(trunkTo, cy, 0.68)], [cx, cy + 6 * s]], 6);
  o += `<path d="${LK.taper(tr, 13 * s, 7 * s, 1.5 * s, seed)}" fill="${fill}" stroke="${tone}" stroke-width="${n(Math.max(1.5, 1.6 * s))}" stroke-linejoin="round"/>`;
  tr.forEach((p, k) => { if (k % 2 || k < 2 || k > tr.length - 3) return; const q = tr[k + 1], r = tr[k - 1], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, w = lerp(6.5, 3.5, k / tr.length) * s; o += `<path d="M${n(p[0] - dy / l * w)},${n(p[1] + dx / l * w)} Q${n(p[0])},${n(p[1] + 2.4 * s)} ${n(p[0] + dy / l * w)},${n(p[1] - dx / l * w)}" fill="none" stroke="${tone}" stroke-width="${n(Math.max(1.4, 2 * s))}" stroke-linecap="round" opacity=".85"/>`; });   // trunk rings
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + jit(seed + i, 0.4), fx = cx + Math.cos(a) * 15 * s * hash(seed + i * 3) + (i % 3 - 1) * 5 * s, fy = cy + 17 * s + Math.abs(Math.sin(a)) * 13 * s + hash(seed + i * 5) * 6 * s; o += `<ellipse cx="${n(fx)}" cy="${n(fy)}" rx="${n(7.5 * s)}" ry="${n(10 * s)}" fill="${M.mangoS}" stroke="${tone}" stroke-width="${n(Math.max(1.2, 1.4 * s))}"/><ellipse cx="${n(fx - 2 * s)}" cy="${n(fy - 3 * s)}" rx="${n(2.4 * s)}" ry="${n(3.2 * s)}" fill="${M.mango}" opacity=".9"/>`; }   // dark fruit cluster
  for (let i = 0; i < 14; i++) {
    const a = (i < 12 ? -172 + i * (164 / 11) : (i === 12 ? 164 : 16)) * Math.PI / 180 + jit(seed + i, 0.08), len = (i < 12 ? 150 + 60 * hash(seed + i * 3) : 100) * s, droop = 0.5 + 0.25 * hash(seed + i * 5), ca = Math.cos(a), sa = Math.sin(a);
    const at_ = (t) => [cx + ca * len * t, cy + sa * len * t + droop * len * t * t], N = 20; let spine = "", lf = "";
    for (let j = 0; j <= N; j++) { const t = j / N, p = at_(t); spine += (j ? "L" : "M") + `${n(p[0])},${n(p[1])}`;
      if (j < 2) continue; const dx = ca * len, dy = sa * len + 2 * droop * len * t, l = Math.hypot(dx, dy), tx = dx / l, ty = dy / l, ll = 36 * s * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * t)), 0.8);
      for (const sg of [-1, 1]) { const vx = tx * 0.55 + sg * -ty * 0.83, vy = ty * 0.55 + sg * tx * 0.83 + 0.42, vl = Math.hypot(vx, vy); lf += `M${n(p[0])},${n(p[1])} l${n(vx / vl * ll)},${n(vy / vl * ll)} `; } }
    o += `<path d="${lf}" fill="none" stroke="${i % 2 ? fill : lite}" stroke-width="${n(Math.max(1.8, 3.8 * s))}" stroke-linecap="round"/><path d="${spine}" fill="none" stroke="${tone}" stroke-width="${n(Math.max(2.2, 4.6 * s))}" stroke-linecap="round"/>`;
  }
  return o;
}

export function yard(c, t, opts = {}) {
  const o = { view: "fromDoor", light: "DAWN", seed: 1, ...opts }, sd = o.seed;
  LK.mood(o.threat ?? LK.STATE[o.light] ?? LK.STATE.DAWN);
  const cm = { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) }, at = {};
  let B = "", Mi = "", F = "", L = "";
  // ---------------- back: three flat dawn bands (no orange, no moon), cloud streaks, tree line, oil palms
  B += `<rect width="${W}" height="${H}" fill="${M.skyD}"/>`;
  B += shape(bandPoly(10, 1000, sd + 1, 3), M.skyD, M.dawn2, M.mudL, sd + 1, { raw: true, ink: 0, np: 3, pa: 0.4 });
  B += shape(bandPoly(470, 1000, sd + 2, 9), M.dawn2, M.dawn, M.mudL, sd + 2, { raw: true, ink: 0, np: 2, pa: 0.4 });
  B += shape(bandPoly(660, 1000, sd + 3, 9), M.dawn, M.dawn2, M.mudL, sd + 3, { raw: true, ink: 0, np: 2, pa: 0.35 });
  B += LK.dabs([160, 330, 1000, 700], 9, sd + 4, [M.dawn2, M.dawn], 260, 13, 0.55);
  // distant tree line (scalloped, #1D2B51) with three small palms behind the big ones
  const tl = []; for (let x = -40; x <= 1120; x += 38) tl.push([x, 800 + 22 * Math.sin(x / 61) + jit(sd + x, 12) - (x > 540 ? 6 : 0)]);
  for (const [px_, py_, ps] of [[330, 800, 0.62], [690, 785, 0.55], [1010, 820, 0.5], [180, 830, 0.5]]) B += palmTree(px_, py_ - 92 * ps, ps, sd + Math.floor(px_), M.palmS, M.palmS, py_ + 70);
  B += shape([...tl, [1120, 940], [-40, 940]], M.palmS, M.palm, M.palmS, sd + 5, { raw: true, ink: 0, np: 3, pa: 0.5 });
  B += palmTree(475, 752, 1.0, sd + 11, M.palm, M.palmS, 905) + palmTree(892, 705, 1.12, sd + 12, M.palm, M.palmS, 905);
  at.palms = [{ x: 475, y: 752 }, { x: 892, y: 705 }];
  B += shape(cut([[-40, 868], [1120, 868], [1120, 940], [-40, 940]], sd + 6, 12, 40), M.palm, M.palmS, M.palmS, sd + 6, { raw: true, ink: 0, np: 2, pa: 0.5, in: LK.blades(-40, 1120, 900, 54, 70, sd + 7, [M.palm, M.palmS, M.leafS], 0.15) });
  // ---------------- the mango: one limb from the right edge, twigs, 70 pointed leaves, 4 fruit
  const limb = crSample([[1090, 590], [1000, 556], [905, 386], [592, 231], [271, 173], [120, 150]], 10);
  B += `<path d="${LK.taper(limb, 46, 7, 10, sd + 20)}" fill="${M.mango}" stroke="${M.mangoS}" stroke-width="3" stroke-linejoin="round"/><path d="${LK.taper(limb.map((p) => [p[0] + 3, p[1] + 9]), 18, 3, 3, sd + 21)}" fill="${M.mangoS}" opacity=".75"/>`;
  const twigs = [[0.58, [-10, 95]], [0.64, [30, 120]], [0.74, [-30, 120]], [0.79, [30, 90]]];   // fruit twigs hang from the limb
  const fruit = [[470, 258], [502, 304], [643, 367], [614, 396]];
  fruit.forEach(([fx, fy], i) => { const lp = limb[Math.floor(twigs[i][0] * (limb.length - 1))]; B += `<path d="M${n(lp[0])},${n(lp[1])} Q${n(lerp(lp[0], fx, 0.3) + 12)},${n(lerp(lp[1], fy, 0.6))} ${n(fx)},${n(fy - 36)}" fill="none" stroke="${M.mangoS}" stroke-width="5" stroke-linecap="round"/>`; });
  const leaves = [], addLeaf = (x, y, len, ang) => leaves.push({ x, y, len, ang });
  for (let i = 0; i < 44; i++) { const u = (i + hash(sd + i)) / 44, p = limb[Math.min(limb.length - 1, Math.floor(u * (limb.length - 1)))], up = i % 2 ? -1 : 1; addLeaf(p[0] + jit(sd + i * 3, 20), p[1] + jit(sd + i * 3 + 1, 14), 70 + 80 * hash(sd + i * 5), (up > 0 ? 1.57 : -1.2) + jit(sd + i * 7, 0.9) + (hash(sd + i) > 0.5 ? 0.5 : -0.5)); }
  for (let i = 0; i < 36; i++) addLeaf(lerp(150, 1000, (i + hash(sd + i * 9)) / 36), 142 + 150 * hash(sd + i * 11), 75 + 75 * hash(sd + i * 13), 1.57 + jit(sd + i * 15, 0.9));
  for (let i = 0; i < 26; i++) addLeaf(lerp(780, 1010, hash(sd + i * 17)), lerp(250, 540, hash(sd + i * 19)), 60 + 75 * hash(sd + i * 21), 1.57 + jit(sd + i * 23, 1.1));
  // FIX-SETS-1 item 7: a dense dome of clustered leaf blobs, darker underside, the right side as full as the left
  const yb = (x) => lerp(330, 600, clamp((x - 120) / 970) ** 1.5), dome = []; for (let i = 0; i <= 12; i++) { const x = lerp(110, 1100, i / 12); dome.push([x, yb(x) + jit(sd + i * 3, 14)]); }
  B += shape([[110, 40], [1100, 40], ...dome.slice().reverse()], M.leafS, M.mangoS, M.mangoS, sd + 95, { raw: false, amp: 12, per: 70, ink: 0, np: 3, pa: 0.5 });
  const cl = []; for (let i = 0; i < 48; i++) { const u = (i + hash(sd + i * 3 + 600)) / 48, cx = lerp(120, 1090, u), under = i % 3 === 0, cy = under ? yb(cx) - 18 - 40 * hash(sd + i * 3 + 601) : lerp(110, yb(cx) - 70, hash(sd + i * 3 + 602)); cl.push([cx, cy, under, i]); }
  cl.forEach(([cx, cy, under, i]) => { for (let j = 0; j < 11; j++) { const an = j / 11 * 6.283 + jit(sd + i * 13 + j, 0.4); const lf = { x: cx + Math.cos(an) * 14 * hash(sd + i * 17 + j), y: cy + Math.sin(an) * 12 * hash(sd + i * 19 + j), len: 62 + 50 * hash(sd + i * 23 + j), ang: an, dark: under || Math.sin(an) > 0.45 }; leaves.push(lf); } });
  leaves.sort((a, b) => a.y - b.y).forEach((l, i) => { const lf = leafD(l.x, l.y, l.len, l.ang, l.len * 0.3), cA = l.dark ? (i % 3 ? M.leafS : M.mangoS) : (i % 3 ? M.leaf : M.leafS), cB = l.dark ? (i % 3 ? M.mangoS : M.leafS) : (i % 3 ? M.leafS : M.leaf);
    B += `<path d="${lf.d}" fill="${cA}" stroke="${mix(M.leafS, M.mangoS, 0.6)}" stroke-width="2" stroke-linejoin="round"/><path d="${lf.half}" fill="${cB}" opacity=".85"/>` + (l.len > 70 ? `<path d="M${n(l.x)},${n(l.y)} L${n(lf.tip[0])},${n(lf.tip[1])}" stroke="${mix(M.leaf, M.dawn, 0.45)}" stroke-width="2" stroke-linecap="round" opacity=".8"/>` : ""); });
  fruit.forEach(([fx, fy], i) => { const w = 28 + 3 * hash(sd + i), h = 50; B += `<ellipse cx="${n(fx)}" cy="${n(fy - h - 2)}" rx="7" ry="4" fill="${M.mangoS}"/>` + shape(cut([[fx, fy - h], [fx + w, fy - h * 0.2], [fx + w * 0.55, fy + h], [fx - w * 0.5, fy + h * 0.95], [fx - w, fy - h * 0.1]], sd + 90 + i, 1.5, 30), mix(M.fruit, M.yardLit, 0.25), mix(M.fruit, M.leaf, 0.45), M.mangoS, sd + 90 + i, { raw: true, smooth: true, ink: 2.8, np: 3, pa: 0.6 }); });
  at.canopy = [120, 130, 1090, 560];
  // ---------------- the low mud wall (x 166-1005, y 906-1190) with three caps, clay marks, a hoe, a mortar and pestle, an upturned hen basket
  const wf = mix(M.yard, M.wallWarm, 0.16), wT = mix(M.yardT, M.wallWarm, 0.12), wLit = mix(wf, M.wallWarm, 0.32);   // FIX-SETS-1 item 6: the wall one step lighter + warmer than the yard earth, with a lit top edge
  let wi = LK.dabs([166, 906, 1005, 1190], 24, sd + 30, [wT, M.mudL], 80, 8, 0.3);
  for (let i = 0; i < 18; i++) wi += arcs3(lerp(215, 960, hash(sd + i * 3 + 100)), lerp(950, 1160, hash(sd + i * 3 + 101)), 24 + 26 * hash(sd + i * 7 + 100), mix(wf, M.mudL, 0.5), 5, sd + i);
  const caps = [[330, 0], [640, 0], [925, 0]]; for (const [cx_] of caps) B += shape(ell(cx_, 890, 40, 24, sd + cx_, 14, 0.06), wLit, wf, M.mudL, sd + cx_, { raw: true, smooth: true, ink: 3, np: 2 });
  wi += `<path d="${D([[160, 900], [1010, 900], [1010, 926], [160, 926]])}" fill="${wLit}" opacity=".9"/><path d="${D([[160, 926], [1010, 926], [1010, 934], [160, 934]])}" fill="${wLit}" opacity=".35"/><path d="${D([[160, 1140], [1010, 1140], [1010, 1195], [160, 1195]])}" fill="${M.yardL}" opacity=".45"/>`;
  B += shape([[166, 906], [1005, 906], [1005, 1190], [166, 1190]], wf, wT, M.mudL, sd + 31, { amp: 5, per: 80, ink: 4, np: 4, pa: 0.5, in: wi });
  B += `<path d="M166,908 L1005,908" stroke="${mix(wLit, M.wallWarm, 0.35)}" stroke-width="4" opacity=".85" stroke-linecap="round"/>`;   // lit top edge
  B += `<path d="M690,897 L880,893" stroke="${M.beamL}" stroke-width="13" stroke-linecap="round"/><path d="M690,897 L880,893" stroke="${M.beam}" stroke-width="8" stroke-linecap="round"/>` + shape([[660, 896], [698, 872], [722, 886], [706, 922], [680, 930]], M.ashT, M.ash, M.ashL, sd + 40, { raw: true, ink: 2.5, np: 1 });   // the hoe lying on the wall
  B += LK.blades(166, 1005, 1198, 40, 70, sd + 32, [M.palm, M.palmS, M.leafS], 0.1);
  B += shape(cut([[318, 1142], [395, 1142], [380, 1196], [335, 1196]], sd + 41, 2, 30), M.beam, M.beamT, M.beamL, sd + 41, { raw: true, ink: 3, np: 2 }) + shape(ell(356, 1142, 40, 12, sd + 42, 12, 0.05), M.beamT, M.beamL, M.beamL, sd + 42, { raw: true, smooth: true, ink: 2.5, np: 0 }) + shape(taperPts([372, 1140], [412, 1040], 14, 10), M.beam, M.beamT, M.beamL, sd + 43, { raw: true, ink: 2.5, np: 0 });   // mortar + pestle
  { let hi = ""; for (let i = 0; i < 4; i++) hi += `<path d="M${n(740 - 20 + i * 6)},${n(1198)} Q${n(790)},${n(1128 - i * 4)} ${n(860 + 20 - i * 6)},${n(1198)}" fill="none" stroke="${i % 2 ? M.frondL : M.frondT}" stroke-width="3" opacity=".7"/>`; B += shape(cut([[736, 1198], [748, 1150], [790, 1124], [838, 1148], [856, 1198]], sd + 44, 2, 30), M.frond, M.frondT, M.frondL, sd + 44, { raw: true, smooth: true, ink: 3, np: 2, in: hi }); }   // upturned hen basket
  // ---------------- the swept yard (y 1187-1760): earth, flat reflected patches, rake strokes, pebbles, three fallen leaves
  let yi = ""; for (const [px2, py2, rx, ry] of [[760, 1300, 290, 44], [420, 1480, 250, 50], [700, 1630, 290, 58], [330, 1230, 150, 26]]) yi += `<path d="${LK.smoothPath(ell(px2, py2, rx, ry, sd + px2, 16, 0.1), true, 0.5)}" fill="${M.yardLit}" opacity=".31"/>`;
  for (let i = 0; i < 27; i++) { const y = lerp(1215, 1735, hash(sd + i * 3 + 200)), s = lerp(0.55, 1.35, (y - 1190) / 570); yi += arcs3(lerp(230, 960, hash(sd + i * 3 + 201)), y, (28 + 82 * hash(sd + i * 7 + 200)) * s, mix(M.yard, M.yardL, 0.62), 3.2 * s + 0.6, sd + i * 3, 0.33); }
  for (let i = 0; i < 9; i++) { const y = lerp(1250, 1730, (i + hash(sd + i * 3 + 500)) / 9), sc = lerp(0.6, 1.3, (y - 1190) / 570); yi += arcs3(lerp(260, 900, hash(sd + i * 3 + 501)), y, (120 + 130 * hash(sd + i * 3 + 502)) * sc, i % 3 ? mix(M.yard, M.yardL, 0.7) : mix(M.yard, M.yardLit, 0.45), 5 * sc + 1, sd + 500 + i, 0.2); }   // a few broad swept arcs (item 6)
  for (let i = 0; i < 30; i++) { const x = lerp(190, 980, hash(sd + i * 5 + 300)), y = lerp(1210, 1745, hash(sd + i * 5 + 301)), l = 6 + 9 * hash(sd + i * 5 + 302); yi += `<path d="M${n(x)},${n(y)} l${n(l)},${n(jit(sd + i, 1.2))}" stroke="${M.yardL}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`; }
  for (const [lx, ly, la] of [[610, 1395, 0.3], [470, 1655, -0.2], [850, 1250, 0.5]]) { const lf = leafD(lx, ly, 62, la, 13); yi += `<path d="${lf.d}" fill="${M.fruit}" stroke="${M.mangoS}" stroke-width="2"/><path d="${lf.half}" fill="${mix(M.fruit, M.leaf, 0.4)}" opacity=".8"/><path d="M${n(lx)},${n(ly)} L${n(lf.tip[0])},${n(lf.tip[1])}" stroke="${M.mangoS}" stroke-width="1.8" opacity=".8"/>`; }
  B += shape([[150, 1187], [1010, 1187], [1010, 1780], [150, 1780]], M.yard, M.yardT, M.yardL, sd + 50, { amp: 4, per: 90, ink: 0, np: 4, pa: 0.5, in: yi });
  at.wallTop = 906; at.yardBox = [166, 1190, 1005, 1760];
  // ---------------- mid: the red clay side wall (x 0-151), tile band, post, lintel + thatch, water pot, floor + sill
  let li = ""; for (let i = 0; i < 12; i++) { const y = lerp(250, 1700, (i + hash(sd + i)) / 12); if (y > 840 && y < 960) continue; li += arcs3(lerp(28, 130, hash(sd + i * 3 + 400)), y, 22 + 30 * hash(sd + i * 3 + 401), mix(M.doorWall, M.doorWallL, 0.55), 5, sd + 400 + i); }
  li += tileRow([91, 31, -29], 872, 60, sd + 55, M.doorWallL);
  Mi += shape(cut([[-40, 100], [151, 100], [151, 1782], [-40, 1782]], sd + 56, 3, 90), M.doorWall, M.doorWallT, M.doorWallL, sd + 56, { raw: true, ink: 3, np: 4, pa: 0.5, in: li + LK.dabs([0, 140, 151, 1780], 18, sd + 57, [M.doorWallT, M.doorWallL], 60, 7, 0.28) });
  Mi += shape([[-40, 1782], [1120, 1782], [1120, 1960], [-40, 1960]], M.floor, M.floorT, M.floorL, sd + 58, { raw: true, ink: 0, np: 3, pa: 0.5, in: LK.dabs([0, 1782, 1080, 1920], 14, sd + 59, [M.floorT, M.floorL], 90, 8, 0.25) });
  Mi += shape(cut([[150, 1752], [1003, 1752], [1003, 1790], [150, 1790]], sd + 60, 2, 80), M.mud, M.mudT, M.mudL, sd + 60, { raw: true, ink: 3, np: 2 });
  Mi += shape([[126, 137], [163, 137], [163, 1790], [126, 1790]], M.beam, M.beamT, M.beamL, sd + 61, { amp: 2, per: 90, ink: 3, np: 2 });
  Mi += prop("pot", -40, 1818, 6.2, { seed: sd + 62 });
  const ev = cut([[-40, -40], [1120, -40], [1120, 50], [-40, 50]], sd + 63, 3, 80); Mi += thatch(ev, 4, sd * 9 + 4);
  let bi = ""; for (let i = 0; i < 12; i++) { const x = 52 + i * 85, c0 = i % 2 ? M.ochre : mix(M.ochre, M.lintel, 0.25); bi += `<path d="${D([[x, 90.5 - 14], [x + 22, 90.5], [x, 90.5 + 14], [x - 22, 90.5]])}" fill="${c0}" stroke="${M.lintelL}" stroke-width="2.2" stroke-linejoin="round"/>`; }
  for (const x0 of [200, 860]) for (let j = 0; j < 4; j++) bi += `<path d="M${n(x0 + j * 21)},${n(34)} V${n(147)}" stroke="${M.ochreL}" stroke-width="13" stroke-linecap="round"/><path d="M${n(x0 + j * 21)},${n(37)} V${n(144)}" stroke="${M.ochre}" stroke-width="8" stroke-linecap="round"/>`;
  Mi += shape(cut([[-40, 44], [1120, 44], [1120, 137], [-40, 137]], sd + 64, 2.2, 80), M.lintel, M.lintelT, M.lintelL, sd + 64, { raw: true, ink: 3, np: 3, pa: 0.5, in: bi });
  Mi += `<path d="${D([[151, 137], [995, 137], [995, 176], [151, 176]])}" fill="${M.wallL}" opacity=".3"/>`;   // the lintel's shade on the doorway
  // ---------------- front: the open door leaf (right edge) + its post strip
  const lq = [[995, 288], [1090, 150], [1090, 1930], [985, 1765]], lb = (u, v) => [lerp(lerp(lq[0][0], lq[1][0], u), lerp(lq[3][0], lq[2][0], u), v), lerp(lerp(lq[0][1], lq[1][1], u), lerp(lq[3][1], lq[2][1], u), v)];
  F += shape([[968, 190], [994, 190], [986, 1775], [964, 1775]], M.beam, M.beamT, M.beamL, sd + 70, { raw: true, ink: 3, np: 1 });
  let di = ""; for (let i = 0; i < 5; i++) { const q = [lb(i / 5, 0), lb((i + 1) / 5, 0), lb((i + 1) / 5, 1), lb(i / 5, 1)]; di += `<path d="${D(q)}" fill="${i % 2 ? M.doorT : M.door}" opacity=".4"/><path d="M${n(q[0][0])},${n(q[0][1])} L${n(q[3][0])},${n(q[3][1])}" stroke="${M.doorL}" stroke-width="3" opacity=".9"/>`;
    for (let j = 0; j < 6; j++) { const uu = lerp(i / 5, (i + 1) / 5, 0.12 + 0.76 * hash(sd + i * 11 + j)), v0 = hash(sd + i * 13 + j * 3), a = lb(uu, v0), b = lb(uu + jit(sd + j, 0.01), Math.min(1, v0 + 0.15 + 0.35 * hash(sd + i + j * 7))); di += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.doorL}" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>`; } }
  for (const v of [0.2, 0.7]) { const br = [lb(0, v - 0.035), lb(1, v - 0.035), lb(1, v + 0.035), lb(0, v + 0.035)]; di += `<path d="${D(br)}" fill="${M.doorT}" stroke="${M.doorL}" stroke-width="3"/>`; for (let i = 0; i < 5; i++) { const p = lb(0.08 + i * 0.2, v); di += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="5" fill="${M.doorL}"/>`; } }
  F += shape(lq, M.door, M.doorT, M.doorL, sd + 71, { raw: true, ink: 3, np: 2, in: di });
  at.mother = { x: 270, y: 1863, k: 8.85 }; at.doorway = [163, 138, 995, 1760]; at.sill = 1760; at.sky = [163, 138, 995, 906];
  // ---------------- light: the sill glow #A8C748 .22 (screen), a faint reflected sheen on the earth
  L += softD + `<g filter="url(#asb13)">${discs(530, 1780, [390, 300], M.glow, [0.12, 0.16], sd + 80, 40 / 390)}</g>`;
  if (o.lift) L = `<rect width="${W}" height="${H}" fill="${M.wallBack}" opacity="${n(o.lift)}" style="mix-blend-mode:screen"/>` + L;
  const tf = (s) => cm.zoom === 1 && !cm.dx && !cm.dy ? s : `<g transform="translate(${n(cm.dx)},${n(cm.dy)}) translate(540,1000) scale(${cm.zoom}) translate(-540,-1000)">${s}</g>`;
  return { back: tf(B), mid: tf(Mi), front: tf(F), light: tf(L), at, view: o.view };
}
