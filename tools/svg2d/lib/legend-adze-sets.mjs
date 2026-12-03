// The Adze (Ghana firefly legend): the ROOM and its PROPS (T2, 3 Dec 2026, prefix AS). One clay room at night carries 30 of 34 shots.
// Painterly folklore look of Sol's refs (ref/adze-look-2 / -3 / -4), code-drawn. Design: storyboards/series/legend/adze/DESIGN-SETS.md (1a plan, 1b light, 2 sizes, 3 framings).
// EVERY colour comes from LK.M (legend-adze-look.mjs) after LK.mood(threat); no hex here except none. Deterministic: hash seeds + t only.
// Screen space 1080x1920. Out of scope here: people, the creature, the yard and the door seen from outside (T5).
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
  s += `<g clip-path="url(#${cid})">${LK.patches(bbox(hl), [M.netT], seed + 2, 4, 0.18)}`;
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
function tileBand(cam, w, u0, u1, v0, v1, seed) {   // ochre / turquoise / clay-red tiles with a small motif
  const cols = [M.tileOchre, M.tileTurq, M.tileRed], m = [M.tileTurq, M.tileOchre, M.tileOchre], tw = 16, nt = Math.max(1, Math.round((u1 - u0) / tw)); let s = "";
  for (let i = 0; i < nt; i++) {
    const a = u0 + (u1 - u0) * i / nt, b = u0 + (u1 - u0) * (i + 1) / nt, q = cam.poly([WALL[w](a, v0), WALL[w](b, v0), WALL[w](b, v1), WALL[w](a, v1)], 20); if (q.length < 4) continue;
    const c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], sz = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * 0.27, q2 = [0, 1, 2, 3].map((j) => [lerp(c[0], q[j][0], 0.55), lerp(c[1], q[j][1], 0.55)]);
    s += `<path d="${D(q)}" fill="${cols[(i + Math.floor(hash(seed) * 3)) % 3]}" stroke="${M.wallL}" stroke-width="2"/><path d="${D(q2)}" fill="${m[(i + 1) % 3]}" opacity=".9"/><circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(2, sz))}" fill="${cols[(i + 2) % 3]}"/>`;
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
  let inn = ""; for (let i = 1; i < 5; i++) { const a = bil(lq, i / 5, 0), b = bil(lq, i / 5, 1); inn += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${M.doorL}" stroke-width="3" opacity=".9"/>`; }
  for (let i = 0; i < 5; i++) inn += `<path d="${D(sub(lq, i / 5, (i + 1) / 5, 0, 1))}" fill="${i % 2 ? M.doorT : M.door}" opacity=".35"/>`;
  for (const v of [0.18, 0.8]) { const br = sub(lq, 0, 1, v - 0.045, v + 0.045); inn += `<path d="${D(br)}" fill="${M.doorT}" stroke="${M.doorL}" stroke-width="2.5"/>`; for (let i = 0; i < 6; i++) { const c = bil(lq, (i + 0.5) / 6, v); inn += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(3, Math.hypot(lq[1][0] - lq[0][0], lq[1][1] - lq[0][1]) * 0.014))}" fill="${M.doorL}"/>`; } }
  const kh = bil(lq, 0.2, 1 - 95 / 175), ks = Math.hypot(lq[1][0] - lq[0][0], lq[1][1] - lq[0][1]) / 80; inn += `<circle cx="${n(kh[0])}" cy="${n(kh[1])}" r="${n(3.2 * ks)}" fill="${M.thatchL}"/><path d="M${n(kh[0])},${n(kh[1])} v${n(7 * ks)}" stroke="${M.thatchL}" stroke-width="${n(2.2 * ks)}" stroke-linecap="round"/><ellipse cx="${n(kh[0])}" cy="${n(kh[1] + 3 * ks)}" rx="${n(6 * ks)}" ry="${n(8 * ks)}" fill="none" stroke="${M.wallWarm}" stroke-width="1.6" opacity=".35"/>`;
  s += shape(lq, M.door, M.doorT, M.doorL, seed + 3, { raw: true, ink: 3.5, np: 2, in: inn }) + hinge(lq);
  return s;
}
function shutterIn(cam, o) {   // the S wall shutter (u 250-320, sill 110, top 165): planks, 5 panels, 2 bars, nails; o.slits 0..1 = dawn slivers between the planks
  const q = cam.poly([WALL.S(250, 165), WALL.S(320, 165), WALL.S(320, 110), WALL.S(250, 110)], 20); if (q.length !== 4) return "";
  const seed = o.seed ?? 6; let inn = "", s = shape([bil(q, -0.06, -0.08), bil(q, 1.06, -0.08), bil(q, 1.06, 1.08), bil(q, -0.06, 1.08)], M.beam, M.beamT, M.beamL, seed, { raw: true, ink: 3, np: 1 });
  for (let i = 0; i < 5; i++) { const pq = sub(q, i / 5 + 0.008, (i + 1) / 5 - 0.008, 0.02, 0.98); inn += `<path d="${D(pq)}" fill="${i % 2 ? M.shutterT : M.shutter}" stroke="${M.shutterL}" stroke-width="2.2"/>`; if (o.slits) inn += `<path d="${D(sub(q, (i + 1) / 5 - 0.016, (i + 1) / 5 + 0.002, 0.02, 0.98))}" fill="${M.dawn}" opacity="${n(o.slits)}"/>`; }
  for (const v of [0.28, 0.72]) { inn += `<path d="${D(sub(q, 0, 1, v - 0.06, v + 0.06))}" fill="${M.shutterT}" stroke="${M.shutterL}" stroke-width="2.5"/>`; for (let i = 0; i < 4; i++) { const c = bil(q, (i + 0.5) / 4, v), r = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * 0.018; inn += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(Math.max(2, r))}" fill="${M.shutterL}"/>`; } }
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
  const cm = { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) }, V = VIEWS[o.view], cam = camera(V), sd = o.seed, A = o.avoid ?? [];
  const burnt = LI === "FIRE" || LI === "SMOKE" || LI === "DAWN" || LI === "TORCH", smashed = o.lamp ? o.lamp === "smashed" : burnt, lampOn = o.lamp ? o.lamp === "lit" : !burnt;
  const ash = o.ash ?? (LI === "FIRE" ? 0.4 : burnt ? 1 : 0), run = o.run ?? (LI === "FIRE" ? 1 : burnt ? 1 : 0), spark = o.spark ?? (LI === "SMOKE" ? 0.9 : LI === "DAWN" ? 0.8 : 0);
  const at = {}, P3 = (X, Y, Z = 0) => cam.project([X, Y, Z]), place = (key, X, Y) => { const p = P3(X, Y); at[key] = { x: p.x, y: p.y, k: p.s }; return at[key]; };
  let B = `<rect width="${W}" height="${H}" fill="${M.wallL}"/>`, F = "", L = "";
  // ---- ceiling: two thatch slopes + three palm-rib beams W-E at y 75 / 150 / 225 (underside 215 u)
  const slopes = [[[0, 0, 215], [340, 0, 215], [340, 150, 260], [0, 150, 260]], [[0, 150, 260], [340, 150, 260], [340, 300, 215], [0, 300, 215]]];
  slopes.forEach((s3, i) => { const q = cam.poly(s3, 20); if (q.length < 3) return; const e = cam.project(i ? [200, 300, 215] : [200, 0, 215]), r = cam.project([200, 150, 260]); B += thatch(q, Math.atan2(r.y - e.y, r.x - e.x) * 180 / Math.PI + 90 * 0, sd * 10 + i * 7); });
  // ---- walls, far to near (the gable ends E / W carry the peak)
  const wallOrder = ["N", "E", "S", "W"].map((w) => ({ w, z: cam.depth(WALL[w](WLEN[w] / 2, 100)) })).sort((a, b) => b.z - a.z).map((e) => e.w);
  for (const w of wallOrder) {
    const Lw = WLEN[w], gable = w === "E" || w === "W", top = gable ? [[Lw, 215], [Lw / 2, 260], [0, 215]] : [[Lw, 215], [0, 215]];
    const q = cam.poly([WALL[w](0, 0), WALL[w](Lw, 0), ...top.map(([u, v]) => WALL[w](u, v))], 20); if (q.length < 3) continue;
    const lit = (LI === "SMOKE" || LI === "TRUE") ? `<path d="${D(q)}" fill="${M.wallLit}" opacity="${LI === "SMOKE" ? 0.8 : 0.45}"/>` : "";
    let inn = LK.dabs(bbox(q), 26, sd + w.charCodeAt(0), [M.wallT, M.wallL], 60, 7, 0.28) + lit;
    inn += marks(cam, w, 30 * o.marks, sd * 7 + w.charCodeAt(0), A);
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
  // ---- beams (W-E, 215 u)
  for (const y of [75, 150, 225]) { const sg = clipSeg(cam, [0, y, 215], [340, y, 215]); if (!sg) continue; const a = cam.project(sg[0]), b = cam.project(sg[1]); B += beamS([a.x, a.y], [b.x, b.y], 12 * a.s, 12 * b.s, sd + y); }
  // ---- floor props, far to near
  const items = [], add = (z, f) => items.push({ z, f });
  const flat = (X, Y, f) => { const p = P3(X, Y); if (cam.depth([X, Y, 0]) > 25) add(p.z, () => f(p)); };
  flat(305, 40, (p) => { place("pot", 305, 40); B += prop("pot", p.x, p.y, p.s, { seed: sd + 61 }); });
  flat(40, 250, (p) => { B += prop("smallPot", p.x, p.y, p.s, { seed: sd + 71 }); });
  if (o.bowl !== false) flat(315, 100, (p) => { place("bowl", 315, 100); B += prop("bowl", p.x, p.y, p.s, { oil: o.bowl ?? 1 }); });
  if (o.coconut !== false) flat(315, 120, (p) => { place("coconut", 315, 120); B += prop("coconut", p.x, p.y, p.s, { state: o.coconut ?? "whole" }); });
  place("lamp", 322, 238); place("ash", 285, 237); place("door", 340, 180); place("mat", 65, 125); place("jar", 45, 45);
  if (o.lamp !== "none") flat(322, 238, (p) => { if (smashed) { const fdir = o.view === "floor" ? 1 : -1; B += prop("lampSmash", p.x, p.y, p.s, { run, flame: LI === "FIRE" ? run : 0, dir: fdir, rise: o.view === "floor" ? 8 : -8.5, t }); } else B += prop("lamp", p.x, p.y, p.s, { flame: lampOn ? (o.flame ?? 0.45) : 0, lit: lampOn, t }); });
  if (ash > 0) flat(285, 237, (p) => { B += prop("ashPile", p.x, p.y, p.s, { w: 46, spark, halo: o.sparkHalo ?? 90 }); });
  // wall pegs (S wall): broom by its tie, ash basket hanging beside
  if (o.broom ?? o.view === "floor") { const pb = P3(70, 300, 84), pk = P3(104, 300, 106); if (cam.depth([70, 300, 84]) > 25) add(pb.z, () => { B += prop("broom", pb.x, pb.y, pb.s, { seed: sd + 5 }) + `<circle cx="${n(pb.x)}" cy="${n(pb.y - 37 * pb.s)}" r="${n(Math.max(3, 0.8 * pb.s))}" fill="${M.beamL}"/>`; at.broom = { x: pb.x, y: pb.y, k: pb.s }; B += prop("ashBasket", pk.x, pk.y, pk.s, { ash: ash > 0 ? 0.7 : 0.2, seed: sd + 6 }); at.basket = { x: pk.x, y: pk.y, k: pk.s }; }); }
  // the mat + net (views that see them)
  const matQ = [[5, 30, 1], [125, 30, 1], [125, 220, 1], [5, 220, 1]], mp = cam.poly(matQ, 14), showMat = mp.length === 4 && o.view !== "corner";
  if (showMat) add(cam.depth([65, 125, 0]) + 400, () => { B += mat(mp, { far: false, seed: sd + 9 }); });
  if (o.jar) { const p = P3(o.jarAt?.[0] ?? 130, o.jarAt?.[1] ?? 120); add(p.z - 100, () => { B += prop("jar", p.x, p.y, p.s, { state: o.jar === "shards" ? "cracked" : o.jar, glow: LI === "GLOW" ? 1 : 0, part: "all" }); if (o.jar === "shards") B += prop("shards", p.x, p.y, p.s, {}); }); }
  items.sort((a, b) => b.z - a.z).forEach((it) => it.f());
  // ---- the net (front: it lies over the people at alpha .26)
  const netMode = o.net ?? ((o.view === "wide" || o.view === "net") ? "whole" : false);
  if (netMode) {
    const hp = P3(122, 150, 35), dp = P3(122, 128, 46), hr = (o.hole ?? 1) * 4.5 * hp.s;
    if (o.view === "wide") F += net({ full: true, hole: { x: hp.x, y: hp.y, r: hr }, darn: { x: hp.x - 15 * hp.s, y: hp.y + 4 * hp.s, s: 8 * hp.s }, torn: netMode === "torn" ? 1 : 0, seed: sd + 7 });
    else {
      const ring = planEll(65, 125, 30, 30, 205, 18).map((p) => { const q = cam.project(p); return [q.x, q.y]; }), base = [[-2, 24, 1], [132, 24, 1], [132, 226, 1], [-2, 226, 1]].map((p) => { const q = cam.project(p); return [q.x, q.y]; }), bm = cam.project([65, 150, 215]);
      F += net({ ring, base, hole: { x: hp.x, y: hp.y, r: hr }, darn: { x: hp.x - 13 * hp.s, y: hp.y + 3 * hp.s, s: 8 * hp.s }, torn: netMode === "torn" ? 1 : 0, seed: sd + 7, beam: [bm.x, bm.y] });
    }
    at.hole = { x: hp.x, y: hp.y, k: hp.s }; at.net = { x: P3(65, 125, 205).x, y: P3(65, 125, 205).y, k: hp.s };
  }
  if (o.torch) F += prop("torch", o.torch.x, o.torch.y, o.torch.k ?? 4.7, { rot: o.torch.rot ?? 0, t });
  // ---- light (screen blend). One warm source per room shot: lamp OR fire OR torch
  const lamp = P3(322, 238, 8), glow = o.glow ?? { x: ({ wide: 330, net: P3(45, 45, 12).x, floor: 540, corner: 540 })[o.view], y: ({ wide: 1180, net: P3(45, 45, 12).y, floor: 1180, corner: 1230 })[o.view], r: 220 };
  const lampPool = () => { const s = lamp.s; return LK.lightBlobs(lamp.x, lamp.y + 8 * s, [27 * s, 17 * s], M.lampPool, [0.28, 0.4], sd + 11, 0.24) + (o.view === "floor" || lamp.x > -100 ? LK.lightBlobs(lamp.x, lamp.y - 12 * s, [24 * s, 15 * s], M.wallWarm, [0.1, 0.16], sd + 12, 1) : ""); };
  const blur = (inner, px_) => `<g filter="url(#asb${px_})">${inner}</g>`;
  const softDefs = `<defs><filter id="asb13" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter><filter id="asb16" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter></defs>`;
  if (LI === "LAMP") L += lampPool();
  if (LI === "GLOW") L += lampPool() + blur(LK.lightBlobs(glow.x, glow.y, [glow.r * 2, glow.r * 1.35, glow.r * 0.8], M.glow, [0.2, 0.28, 0.38], sd + 13, 0.9), 13);
  if (LI === "FEED") L += lampPool() + blur(LK.lightBlobs(glow.x, glow.y, [160 * 1.8, 160 * 1.2, 160], M.feed, [0.2, 0.28, 0.36], sd + 14, 0.9), 13);
  if (LI === "TRUE") { const f = P3(185, 125); L += lampPool() + blur(LK.lightBlobs(f.x, f.y, [290 * 1.6, 290, 290 * 0.6], M.chest, [0.1, 0.16, 0.2], sd + 15, 105 / 290), 13) + LK.lightBlobs(f.x, f.y - 420, [330, 220], M.chest, [0.07, 0.09], sd + 16, 1.3); }
  if (LI === "FIRE") { const p = P3(322, 238), s = p.s, d = o.view === "floor" ? 1 : -1; L += blur(LK.lightBlobs(p.x + d * 37 * s, p.y - 4 * s, [475, 330, 200], M.firePool, [0.2, 0.26, 0.3], sd + 17, 235 / 475), 16); }
  if (LI === "TORCH" && o.torch) L += blur(LK.lightBlobs(o.torch.x, o.torch.y - 40 * (o.torch.k ?? 4.7), [300, 200, 110], M.firePool, [0.2, 0.26, 0.32], sd + 18, 1), 13);
  if (LI === "SMOKE" || LI === "DAWN") { const g = P3(285, 237); if (spark > 0) L += LK.lightBlobs(g.x + 1.2 * g.s, g.y - 7 * g.s, [(o.sparkHalo ?? 90), (o.sparkHalo ?? 90) * 0.5], M.glow, [0.14, 0.22], sd + 19, 1); }
  if (LI === "SMOKE") {
    const g = P3(285, 237); let sm = "";
    for (let i = 0; i < 16; i++) { const cx = g.x + jit(sd + i * 3, 240) + i * 18, cy = g.y - 150 - hash(sd + i * 5) * 700 - i * 14, r = 24 + hash(sd + i * 7) * 70, a = hash(sd + i) * 6.28; sm += shape([[cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6], [cx + Math.cos(a + 1.9) * r * 1.1, cy + Math.sin(a + 1.9) * r * 0.7], [cx + Math.cos(a + 3.3) * r * 0.5, cy + Math.sin(a + 3.3) * r * 0.3], [cx + Math.cos(a + 4.4) * r * 0.9, cy + Math.sin(a + 4.4) * r * 0.5]], M.smoke, M.smokeT, M.smokeL, sd + i, { raw: true, smooth: true, ink: 2, np: 1 }); }
    for (let i = 0; i < 46; i++) { const x = g.x + jit(sd + i * 9, 160) + (i % 7) * 12, y = g.y - 60 - hash(sd + i * 11) * 900, r = 2 + hash(sd + i * 13) * 3.5; sm += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.8)}" fill="${[M.spark, M.spark2, M.spark3, M.spark4][i % 4]}" opacity="${n(0.5 + 0.5 * hash(sd + i))}"/>`; }
    F += sm;
  }
  if (LI === "DAWN") for (let i = 0; i < 5; i++) { const u = 254 + i * 14, q = cam.poly([[u, 296, 0], [u + 7, 296, 0], [u - 24, 196, 0], [u - 31, 196, 0]], 14); if (q.length > 2) L += `<path d="${D(q)}" fill="${M.dawn}" opacity=".5" style="mix-blend-mode:screen"/>`; }
  const lift = o.lift ?? 0.55 * clamp((TH - 0.25) / 0.75);   // a violet haze (Sol's #2F2A6E) keeps the drained states off near-black (A8)
  if (lift > 0.01) L = `<rect width="${W}" height="${H}" fill="${M.wallBack}" opacity="${n(lift)}" style="mix-blend-mode:screen"/>` + L;
  if (L) L = softDefs + L;
  const tf = (s) => cm.zoom === 1 && !cm.dx && !cm.dy ? s : `<g transform="translate(${n(cm.dx)},${n(cm.dy)}) translate(540,1000) scale(${cm.zoom}) translate(-540,-1000)">${s}</g>`;
  return { back: tf(B), light: tf(L), front: tf(F), cam, at, k: P3(185, 125).s, view: o.view };
}
export const VIEW_NAMES = Object.keys(VIEWS);
