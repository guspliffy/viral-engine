// The Changeling (Irish folklore): the KITCHEN SLIT + HEARTH views as FLAT SCREEN-SPACE PAINTINGS (T2c, 4 Dec 2026, prefix CSH). Design: storyboards/series/legend/changeling/DESIGN-SETS.md
// (sections 0, 2, 3, 4, 6, 8) and Sol's refs ref/changeling-3-jig.jpg (kitchenSlit) + ref/changeling-4-iron.jpg (hearthIron). These four replace the 3D-box versions of CS.view
// (the director wires CS.view to call CSH.views[name]). Props come from CS (cradle, scissors, eggshell(s), candle, crock, jug, plate); EVERY colour is LK.M after LK.mood(threat)
// (mixes of M keys and INK only); no hex here. Deterministic: hash seeds + t only. No lettering.
//
// ============================== USAGE ==============================
// import * as CSH from "./legend-changeling-sets-hearth.mjs";   const r = CSH.views.hearthIron(t, opts);   (or CSH.view(name, t, opts))
//   CALL ORDER: CS.resetIds() is NOT needed (own ids "csh..."), but call LK.mood yourself AFTER the view if the spec overrides the threat for people / creature.
//   r = { svg (whole 1080x1920 page, one <svg>), back (room), cradleFront (the cradle's front rim svg, already inside svg: drawn after cradleIn, before people), light (screen blend),
//         cam (flat stub: cam.project([x,y,h]) -> {x,y,s:k,z}), at, k (px per u at the subject), name }
//   Layer order inside svg: defs, back, opts.behind, cradle back, opts.cradleIn, cradle front, opts.people, opts.over, light, [kitchenSlit: the door leaves + jamb on top], grade, vignette, grain.
//   Callbacks are (at, cam, M) -> svg string, all optional, same as CS.view.
// OPTS (all views): light (NF EM MO MK IR FH WW DS; default per view), threat (override; default LK.STATE[light] / the view's own), seed 1, behind, cradleIn, people, over.
//   kitchenSlit  (ref 3, MK .55, scale J 10.5 px/u at the table)  door slit x 467-995 on the page, leaves + ring handle + straps in front. opts.fire 0..1 (hearth glow back, default .4),
//                opts.table {crock: true, jug: "tipped"} (both on by default; set crock:false / jug:false to clear), opts.cradle false (the dark cradle by the hearth is drawn by default).
//   hearthIron   (ref 4, IR .6 -> .95, scale M 9.5 px/u at the stone seat): shelf with crock + pink jug + lace, rowan bunch, teal shutter window, chimney breast, hearth with coals + steam,
//                eggshells on the mantel ledge, stone seat right (the mother), flagstones. opts.heat 22..33 (ironState glow ladder, halo at at.iron), opts.ironAt {x, y} (page px, default at.iron),
//                opts.candle burn 0..1 | false (default .15), opts.shells false hides the eggshells, opts.rug true shows the hearth rug (default false, Sol's ref has none), opts.cradle true draws the cradle
//                far right behind the seat (default false), opts.tl seconds in the shot (iron cools in shot 30), opts.fire 0..1 coals (default .15 + .5 * hot).
//   hearthCradle (I8, IR .7, shells big in front): hearth gable + coals left edge, W1 (moon, frost) top right, the wicker cradle centre (k 11.5, changeling sits up in it: use cradleIn),
//                the griddle of 12 eggshells in front (k 24), candle left. opts as hearthIron plus opts.rock deg, opts.thread (red thread + scissors hang from the hood, default false).
//   flue         (shot 29, IR .8): up the chimney throat in perspective, soot, crane arm + chain, smoke curls, sky square with one star. Near-black only here.
// at = screen anchors {x, y, k} in PAGE px (k = px per u at that spot, y = ground unless noted):
//   kitchenSlit : table (top centre, dancer support foot), tableTop, hearth (fire centre), hob1, hob2 (hearth ledge), cradle (base centre), chair (seat centre), door (slit centre floor), dog, w1, latch, step, stool, griddle, candle
//   hearthIron  : coals (M10, see below), hearth (fire centre), hob1 (front stone slab top centre), hob2 (mantel ledge), stool (stone seat top centre where the mother sits, y = seat), seat (same), floorL (the changeling's belly spot),
//                 griddle (eggshell row centre), candle, iron (the hot scissors, glow centre), cradle (off page right unless opts.cradle), table, chair, w1 (shutter window centre)
//   hearthCradle: cradle (base centre of the rockers), hood (thread hinge), hearth (glow centre), hob1 / griddle (plate centre), candle, w1, stool (a stool at the hob, off page left)
//   M10 (4 Dec) at.coals {x, y, k}: the point ON the coal bed where the open scissors lie in the coals (ref 4: the pivot-side of the open blades), k 15 = the scissors scale of at.iron.
//                 hearthIron: page (574, 774) (Sol px 500, 674 = the middle of the front row of lumps, x 355-685, y 636-696); hearthCradle: (110, 1204) on the visible part of the bed (x < 210).
//                 Use it as opts.ironAt for the iron's halo and as the hands.R target C0 of shots 22b + 27 (the spec's C0 = hearth - (60, -60) lies BELOW the coal bed: the bed ends at y 799).
//   Anything a view does not have is parked off page (x -600, y 2200) so callbacks never crash.
// 4 Dec Fable 4-5: coals = coalMound() (two rows of 10-12 lumps, ember body, fireIR tops, 4 fireCore specks); hearthIron floor = flagstones below ref y 1263 (page 1450), hob right x 627-941 y 1026-1263 (page 720-1080 x 1175-1450; at.seat = its top, 785,1030),
// hearth front = slab + 2 courses of rough stones, no brick stair; hearthCradle rafter ends at the thatch line; the stray "x" mark on the kitchenSlit plate is gone.
// A8: every view prints its mean lum / near-black share in the sheet (sets-hearth-sheets.mjs); DESIGN-SETS 3: IR 28-34 / <= 12 %, MK 24-28 / <= 28 %.
import * as CS from "./legend-changeling-sets.mjs";
import * as LK from "./legend-changeling-look.mjs";
import { W, H, INK, n, lerp, clamp, hash, mix } from "./legend-changeling-look.mjs";
const M = LK.M;
const S = W / 941;                       // Sol image px (941 x 1672) -> page px
let UID = 0; const uid = (p) => `csh${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 2, per = 50) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const gS = (s) => `<g transform="scale(${S})">${s}</g>`;
const ln = (pts, col, w, a = 1, cap = "round") => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${a}"/>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const circ = (x, y, r, fill, ink = 0, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" opacity="${a}"${ink ? ` stroke="${INK}" stroke-width="${ink}"` : ""}/>`;
const ell = (cx, cy, rx, ry, seed = 1, N = 18, amp = 0.03) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
// a painted flat form: hand-cut outline, fill, hard tone patches clipped inside, swelling ink
function sh(pts, fill, o = {}) {
  const q = o.raw ? pts : cut(pts, o.seed ?? 1, o.amp ?? 2, o.per ?? 50), d = o.smooth ? LK.smoothPath(q, true, o.ten ?? 0.5) : D(q); let s;
  if (o.tone || o.in) { const id = uid("c"); s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">`; if (o.tone) s += LK.patches(bbox(q), [o.tone, fill], (o.seed ?? 1) + 3, o.np ?? 2, o.pa ?? 0.5); s += o.in ?? ""; s += "</g>"; }
  else s = `<path d="${d}" fill="${fill}"/>`;
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 4, o.seed ?? 1, 0.25, INK);
  return s;
}
// a row of stone blocks (cheap: one filled + stroked path each, top highlight sliver, hard shade on a few)
function course(x0, x1, y0, y1, seed, o = {}) {
  let s = "", x = x0 + (o.off ?? 0), i = 0; const [wa, wb] = o.w ?? [70, 130], j = o.j ?? 2.5, iw = o.ink ?? 3.5;
  while (x < x1) {
    const w = wa + hash(seed + i * 7) * (wb - wa), xa = Math.max(x0, x), xb = Math.min(x1, x + w);
    if (xb - xa > 8) {
      const q = (a) => jit(seed + i * 13 + a, j), pts = [[xa + 1 + q(1), y0 + 1 + q(2)], [(xa + xb) / 2, y0 + q(3) * 0.5], [xb - 1 + q(4), y0 + 1 + q(5)], [xb - 1 + q(6), y1 - 1 + q(7)], [(xa + xb) / 2, y1 + q(8) * 0.5], [xa + 1 + q(9), y1 - 1 + q(10)]];
      const r = hash(seed + i * 5), fill = r < 0.28 ? o.tone : r > 0.86 && o.tone2 ? o.tone2 : o.fill;
      s += `<path d="${D(pts)}" fill="${fill}" stroke="${INK}" stroke-width="${iw}" stroke-linejoin="round" stroke-opacity=".78"/>`;
      if (o.hi) s += `<path d="M${n(xa + 4)},${n(y0 + 4.5)} L${n(xb - 5)},${n(y0 + 4.5 + q(11) * 0.4)}" stroke="${o.hi}" stroke-width="${n(Math.min(5, (y1 - y0) * 0.1 + 2))}" stroke-linecap="round" opacity=".6"/>`;
      if (o.lo && hash(seed + i * 3) < 0.5) s += `<path d="M${n(xa + 5)},${n(y1 - 4)} L${n(xb - 4)},${n(y1 - 4)}" stroke="${o.lo}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
    }
    x += w; i++;
  }
  return s;
}
// thatch: golden straws inside a polygon (dir = angle from vertical, rad)
function thatch(poly, seed, o = {}) {
  const id = uid("t"), d = D(poly), b = bbox(poly), cols = [M.thatchTip, M.thatch, M.thatch, M.thatchS, M.thatchTip]; let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.thatch}"/><g clip-path="url(#${id})">`;
  for (let i = 0; i < (o.count ?? 220); i++) { const x = lerp(b[0], b[2], hash(seed + i * 3)), y = lerp(b[1], b[3], hash(seed + i * 3 + 1)), L = (o.len ?? 90) * (0.5 + hash(seed + i * 3 + 2)), a = (o.ang ?? 0) + jit(seed + i * 5, o.angJ ?? 0.1);
    s += `<path d="M${n(x)},${n(y)} l${n(Math.sin(a) * L)},${n(Math.cos(a) * L)}" stroke="${cols[i % cols.length]}" stroke-width="${n(2.5 + hash(seed + i * 7) * 4)}" stroke-linecap="round" opacity="${n(0.55 + 0.4 * hash(seed + i * 9))}"/>`;
    if (i % 2 === 0) s += `<path d="M${n(x + 4)},${n(y)} l${n(Math.sin(a) * L)},${n(Math.cos(a) * L)}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>`; }
  return s + `</g>`;
}
// one eggshell (ref 4): cream bowl, shaded inner lens, rim with 2-3 chipped points. (x, y) = bottom centre, w x h px
function shell(x, y, w, h, seed = 1) {
  const a = w / 2, c = (u) => jit(seed * 7 + u, h * 0.03), R = [[-1, -0.72], [-0.82, -0.52], [-0.7, -0.8], [-0.5, -0.9 + c(1) / h], [-0.3, -0.76], [-0.05, -0.84], [0.15, -0.97 + c(2) / h], [0.35, -0.8], [0.6, -0.9 + c(3) / h], [0.8, -0.74], [1, -0.7]];
  const pts = [...R.map(([u, v]) => [x + u * a, y + v * h]), [x + a * 0.85, y - h * 0.3], [x + a * 0.45, y - h * 0.04], [x, y], [x - a * 0.45, y - h * 0.04], [x - a * 0.85, y - h * 0.3]];
  const inner = [[x - a * 0.72, y - h * 0.66], [x - a * 0.5, y - h * 0.8], [x - a * 0.2, y - h * 0.58], [x, y - h * 0.82], [x + a * 0.3, y - h * 0.6], [x + a * 0.6, y - h * 0.78], [x + a * 0.72, y - h * 0.6], [x, y - h * 0.38]];
  return sh(pts, M.shell, { raw: true, seed: seed + 50, ink: 3.6, np: 0, in: `<path d="${LK.smoothPath(inner, true, 0.5)}" fill="${M.shellS}" opacity=".9"/><path d="M${n(x + a * 0.5)},${n(y - h * 0.5)} Q${n(x + a * 0.6)},${n(y - h * 0.2)} ${n(x + a * 0.2)},${n(y - h * 0.08)}" stroke="${M.shellS}" stroke-width="5" fill="none" opacity=".7"/>` });
}
// a fixed set of anchor names, all parked off page until a view fills them
const NAMES = ["table", "tableTop", "hearth", "hob1", "hob2", "cradle", "chair", "door", "dog", "w1", "latch", "step", "stool", "griddle", "candle", "seat", "iron", "floorL", "coals", "hood", "mantel", "w2", "bed", "shadow"];
const mkAt = (o) => { const at = {}; for (const k of NAMES) at[k] = { x: -600, y: 2200, k: 9.5 }; return Object.assign(at, o); };
const P = (x, y, k) => ({ x: x * S, y: y * S, k });
const stubCam = { flat: true, project: ([x, y]) => ({ x, y, s: 9.5, z: 100 }), depth: () => 100, poly: (p) => p.map(([x, y]) => [x, y]) };
function compose(name, o) {
  const { at, opts, back, cradleBack = "", cradleFront = "", light = "", front = "", seed = 1 } = o, cb = (f) => (f ? f(at, stubCam, M) : "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${back}${cb(opts.behind)}${cradleBack}${cb(opts.cradleIn)}${cradleFront}${cb(opts.people)}${cb(opts.over)}${light}${front}${LK.grade()}${LK.vignette()}${LK.grain(seed + 5)}</svg>`;
  return { svg, back, cradleFront, light, cam: stubCam, at, k: o.k ?? at.table?.k ?? 9.5, name };
}
// Fable 4 (ref 4): a low mound of coal lumps on the firebox floor. cx = centre, by = floor y, w x h = the mound (kitchenSlit scales it down). Two overlapping rows of lumps
// (back row higher and darker), body M.ember, hard top edge M.fireIR, 4 specks M.fireCore that pulse with t. Pure function of its numbers + t.
function coalMound(cx, by, w, h, seed, fire, t, hot = 0) {
  let s = "", sp = "";
  const rows = [{ n: 5, dy: -h * 0.4, wf: 1.0, c: mix(M.ember, M.hearthS, 0.38) }, { n: 6, dy: 0, wf: 1.0, c: mix(M.ember, M.fireIR, 0.08 * fire + 0.1 * hot) }];
  rows.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const u = (i + 0.5) / r.n, taper = Math.pow(Math.sin(Math.PI * u), 0.55), x = cx - w / 2 + w * (ri ? u : 0.1 + 0.8 * u) + jit(seed + i * 5 + ri * 17, w * 0.012), lw = (w / r.n) * r.wf * (0.9 + 0.2 * hash(seed + i * 7 + ri)), lh = h * (ri ? 0.68 : 0.66) * (0.6 + 0.4 * taper) * (0.92 + 0.16 * hash(seed + i * 3 + ri));
      const y = by + r.dy - (ri ? 0 : h * 0.05) - (1 - taper) * h * 0.1, pts = ell(x, y - lh * 0.5, lw / 2, lh / 2, seed + i * 11 + ri * 31, 14, 0.07);
      s += sh(pts, r.c, { raw: true, smooth: true, ink: 3.2, np: 0, seed: seed + i + ri * 9 });
      s += `<path d="M${n(x - lw * 0.36)},${n(y - lh * 0.62)} Q${n(x)},${n(y - lh * 1.02)} ${n(x + lw * 0.36)},${n(y - lh * 0.62)}" fill="none" stroke="${M.fireIR}" stroke-width="${n(Math.max(4, h * 0.09))}" stroke-linecap="round" opacity="${n(0.55 + 0.4 * fire + 0.05 * Math.sin(t * 5 + i + ri * 2))}"/>`;
    }
  });
  for (let i = 0; i < 4; i++) sp += `<ellipse cx="${n(cx + (hash(seed + i * 9 + 3) - 0.5) * w * 0.7)}" cy="${n(by - h * (0.25 + 0.5 * hash(seed + i * 9 + 4)))}" rx="${n(h * 0.07)}" ry="${n(h * 0.05)}" fill="${M.fireCore}" opacity="${n(0.5 + 0.35 * fire + 0.15 * Math.sin(t * 6 + i * 2))}"/>`;
  return s + sp;
}
const wobt = (t) => 1 + Math.sin(t * 7 + 1) * 0.015 + Math.sin(t * 11) * 0.01;

// =====================================================================================================  KITCHEN SLIT (ref 3, Sol px 941 x 1672)
const SX0 = 403, SX1 = 868;   // the lit crack
function kitchenSlit(t = 0, opts = {}) {
  UID = 0; CS.resetIds(); const thr = opts.threat ?? LK.STATE[opts.light ?? "MK"] ?? 0.55; LK.mood(thr);
  const seed = opts.seed ?? 1, wall = M.floorS, floorB = mix(M.floorS, INK, 0.3), stone = mix(M.wall, M.wallHi, 0.5), stoneT = mix(M.hearth, M.wall, 0.5), fire = opts.fire ?? 0.4;
  let s = "";
  // ---- room shell: back wall, floor
  s += rect(SX0 - 4, 180, SX1 - SX0 + 8, 440, wall) + rect(SX0 - 4, 600, SX1 - SX0 + 8, 1080, floorB);
  s += LK.patches([SX0, 210, SX1, 600], [M.wallS, M.hearth], 11, 5, 0.32);
  // baseboard where the wall meets the floor
  s += `<path d="M${SX0 - 4},598 L${SX1 + 4},598 L${SX1 + 4},626 L${SX0 - 4},626 Z" fill="${mix(M.woodS, INK, 0.3)}" stroke="${INK}" stroke-width="3.5"/>`;
  // ---- the floor planks: seams get further apart toward us, staggered joins
  const seams = [626, 664, 712, 770, 842, 930, 1038, 1172, 1480, 1560, 1672];
  for (let i = 0; i < seams.length - 1; i++) { const y0 = seams[i], y1 = seams[i + 1];
    if (y0 >= 1172 && y0 < 1480) continue;
    s += `<path d="M${SX0},${y0} H${SX1}" stroke="${INK}" stroke-width="3" opacity=".7"/><path d="M${SX0},${y0 + 3} H${SX1}" stroke="${mix(M.floor, M.moonS, 0.16)}" stroke-width="3" opacity=".8"/>`;
    let x = SX0 + hash(i * 7 + 1) * 120; while (x < SX1) { s += `<path d="M${n(x)},${y0} L${n(x + jit(x + i, 6))},${y1}" stroke="${INK}" stroke-width="2.4" opacity=".55"/>`; x += 150 + hash(x + i) * 140; }
    if (i % 3 === 1) s += rect(SX0, y0 + 4, SX1 - SX0, Math.max(3, (y1 - y0) * 0.16), M.floor, `opacity=".22"`); }
  // ---- thatch + rope band + eave
  const ed = []; for (let x = SX0 - 6; x <= SX1 + 6; x += 14) ed.push([x, 198 + (x % 28 ? 18 : 0) * hash(x * 3) + jit(x, 5)]);
  s += thatch([[SX0 - 6, -4], [SX1 + 6, -4], ...ed.slice().reverse()], 21, { count: 330, len: 120, ang: 0, angJ: 0.07 });
  s += `<path d="M${SX0},${201} H${SX1}" stroke="${INK}" stroke-width="3.5" opacity=".5"/>`;
  s += rect(SX0, 200, SX1 - SX0, 26, INK, `opacity=".28"`);
  s += `<path d="M${SX0},70 Q${(SX0 + SX1) / 2},62 ${SX1},72 V106 Q${(SX0 + SX1) / 2},98 ${SX0},108 Z" fill="${M.thatchTip}" stroke="${INK}" stroke-width="3.5"/>`;
  for (let x = SX0 + 4; x < SX1; x += 21) s += `<path d="M${x},${74 + Math.sin(x) * 2} l12,30" stroke="${INK}" stroke-width="2.4" opacity=".55"/>`;
  for (const x of [440, 530, 584, 676, 740, 812]) s += `<path d="M${x - 7},58 Q${x},52 ${x + 7},58 V124 Q${x},130 ${x - 7},124 Z" fill="${M.thatchTip}" stroke="${INK}" stroke-width="3.2"/><path d="M${x - 5},82 l10,6 M${x - 5},98 l10,6" stroke="${INK}" stroke-width="2" opacity=".6"/>`;
  // ---- hearth wall (right): large stones, fire opening, crane pot
  s += rect(672, 214, SX1 - 672 + 6, 262, stone);
  const ht = [[214, 292], [292, 372], [372, 470]]; ht.forEach(([a, b], r) => { s += course(672 - (r % 2) * 14, SX1 + 6, a, b, 300 + r * 17, { fill: stone, tone: stoneT, tone2: M.wallS, hi: M.moonS, w: [70, 120], ink: 3.6, off: r * 22 }); });
  s += `<path d="M768,472 V368 Q768,336 800,336 H${SX1 + 6} V472 Z" fill="${M.hearthS}" stroke="${INK}" stroke-width="4"/>`;
  s += rect(768, 454, SX1 - 768 + 6, 18, M.hearth, `opacity=".9"`);
  const fw = wobt(t); if (fire > 0) s += coalMound(828, 470, 112, 28, 301, fire, t);
  s += `<path d="M828,330 v52" stroke="${INK}" stroke-width="4"/>`;
  s += sh(ell(830, 404, 33, 23, 85, 16, 0.015), M.potIron, { raw: true, smooth: true, ink: 3.6, np: 0, seed: 85 }) + `<path d="M798,392 Q830,372 862,392" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="830" cy="387" rx="30" ry="6" fill="${M.moonS}" opacity=".55" stroke="${INK}" stroke-width="2.4"/>`;
  s += `<path d="M738,214 H${SX1 + 6}" stroke="${INK}" stroke-width="3.5"/>`;
  // ---- dresser with blue plates (ref 3)
  s += rect(SX0, 262, 252, 178, M.doorS, `stroke="${INK}" stroke-width="3.5"`);
  s += `<path d="M${SX0},232 H662 V266 H${SX0} Z" fill="${M.dresser}" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${SX0 + 5 + i * 43},266 q21,30 42,0" fill="${M.plateB}" stroke="${INK}" stroke-width="3"/>` + circ(SX0 + 26 + i * 43, 272, 4, M.plate);
  for (const y of [346, 428]) s += rect(SX0, y, 258, 18, M.dresser, `stroke="${INK}" stroke-width="3.5"`) + rect(SX0, y + 2, 258, 4, M.plateB, `opacity=".7"`);
  for (const [x, y, sd] of [[440, 318, 1], [517, 318, 3], [592, 318, 5], [464, 402, 2], [567, 402, 4]]) s += CS.prop("plate", x, y, 2.9, { seed: sd });
  s += `<path d="M${SX0},440 H662 V604 H${SX0} Z" fill="${M.dresser}" stroke="${INK}" stroke-width="4"/>`;
  for (const [x0, x1] of [[411, 525], [538, 651]]) { s += rect(x0, 452, x1 - x0, 62, M.doorS, `stroke="${INK}" stroke-width="3.5"`) + rect(x0 + 4, 456, x1 - x0 - 8, 5, M.plateB, `opacity=".6"`) + circ((x0 + x1) / 2, 484, 7, M.plate, 2.6) + rect(x0, 526, x1 - x0, 72, M.doorS, `stroke="${INK}" stroke-width="3.5" opacity=".95"`); }
  s += rect(SX0, 596, 258, 8, INK, `opacity=".35"`);
  // ---- súgán chair, three-quarter, back to the left (cut by the door)
  const rushT = (x0, y0, x1, y1, rows, sd) => { let r = `<path d="${D([[x0, y0], [x1, y0 + 2], [x1, y1], [x0, y1 + 3]])}" fill="${M.rush}" stroke="${INK}" stroke-width="3.5"/>`; for (let i = 1; i < rows; i++) { const y = lerp(y0, y1, i / rows); r += `<path d="M${x0 + 2},${y} L${x1 - 2},${y + 1}" stroke="${INK}" stroke-width="2.6" opacity=".7"/><path d="M${x0 + 2},${y + 3} L${x1 - 2},${y + 4}" stroke="${M.thatchTip}" stroke-width="2.6" opacity=".55"/>`; } return r; };
  const post = mix(M.rush, M.woodS, 0.55);
  s += rect(406, 458, 16, 220, post, `stroke="${INK}" stroke-width="3.4"`) + rect(472, 458, 16, 100, post, `stroke="${INK}" stroke-width="3.4"`);
  s += rushT(420, 468, 474, 548, 7, 1) + rect(406, 452, 84, 14, post, `stroke="${INK}" stroke-width="3.4"`);
  s += `<path d="${D([[408, 566], [530, 560], [532, 590], [410, 600]])}" fill="${M.rush}" stroke="${INK}" stroke-width="3.6"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M${416 + i * 15},${598 - i * 0.6} L${428 + i * 15},${566 - i * 0.6}" stroke="${INK}" stroke-width="2.4" opacity=".55"/><path d="M${419 + i * 15},${598 - i * 0.6} L${431 + i * 15},${566 - i * 0.6}" stroke="${M.thatchTip}" stroke-width="2.4" opacity=".5"/>`;
  s += rect(506, 590, 18, 84, post, `stroke="${INK}" stroke-width="3.4"`) + rect(412, 598, 16, 78, post, `stroke="${INK}" stroke-width="3.4"`) + rect(412, 640, 112, 10, post, `stroke="${INK}" stroke-width="3"`);
  // ---- the dark cradle by the hearth (one design in every shot: the wicker hood on rockers; MK makes it Sol's silhouette)
  const cradleAt = { x: 746, y: 642, k: 2.35 };
  const cradleBack = opts.cradle === false ? "" : CS.prop("cradle", cradleAt.x, cradleAt.y, cradleAt.k, { part: "back", thread: false, warm: 0, hood: true }, t);
  const cradleFront = opts.cradle === false ? "" : CS.prop("cradle", cradleAt.x, cradleAt.y, cradleAt.k, { part: "front", thread: false, warm: 0, hood: true }, t);
  // ---- the table: top, edge, apron, turned leg; knife scores; the moon square; jug + crock
  const T = { y0: 1182, y1: 1352, ap: 1464 };
  s += `<path d="M${SX0 - 4},${T.y0} H${SX1 + 4} V${T.y1} H${SX0 - 4} Z" fill="${M.wood}" stroke="${INK}" stroke-width="4"/>`;
  for (const y of [1222, 1262, 1306]) s += `<path d="M${SX0},${y} H${SX1}" stroke="${INK}" stroke-width="2.6" opacity=".5"/>`;
  s += LK.dabs([SX0, T.y0 + 4, SX1, T.y1 - 4], 36, 41, [M.woodS, M.wood], 70, 3, 0.4);
  s += `<path d="M${SX0 - 4},${T.y1} H${SX1 + 4} V${T.y1 + 24} H${SX0 - 4} Z" fill="${mix(M.wood, M.tableLeg, 0.5)}" stroke="${INK}" stroke-width="4"/><path d="M${SX0},${T.y1 + 5} H${SX1}" stroke="${M.moonS}" stroke-width="4" opacity=".4"/>`;
  s += `<path d="M${SX0 - 4},${T.y1 + 24} H${SX1 + 4} V${T.ap} H${SX0 - 4} Z" fill="${M.woodS}" stroke="${INK}" stroke-width="4"/>`;
  s += LK.patches([SX0, T.y1 + 24, SX1, T.ap], [INK, M.wood], 61, 3, 0.14);
  for (const x of [470, 600]) s += circ(x, 1420, 7, mix(M.wood, M.tableLeg, 0.6), 2.6);
  // the lit square: ONE quadrilateral in perspective, single fill (design NOT list: no beam, no warm face)
  s += `<path d="${D([[478, T.y0 + 2], [812, T.y0 + 2], [SX1 + 4, T.y1 - 2], [SX0 - 4, T.y1 - 2]])}" fill="${M.moonsq}" stroke="${INK}" stroke-width="3" stroke-opacity=".5"/>`;
  for (const y of [1222, 1262, 1306]) s += `<path d="M${n(lerp(478, SX0, (y - T.y0) / 170))},${y} H${n(lerp(812, SX1, (y - T.y0) / 170))}" stroke="${INK}" stroke-width="2.4" opacity=".28"/>`;
  for (let i = 0; i < 9; i++) { const x = lerp(520, 820, hash(i * 3 + 4)), y = lerp(1196, 1336, hash(i * 3 + 5)); s += `<path d="M${n(x)},${n(y)} l${n(14 + 10 * hash(i))},${n(jit(i, 3))}" stroke="${M.moonS}" stroke-width="2" opacity=".6"/>`; }
  { const x0 = 738, lg = [[x0, T.ap], [x0 + 76, T.ap], [x0 + 80, T.ap + 44], [x0 + 52, T.ap + 52], [x0 + 52, T.ap + 70], [x0 + 70, T.ap + 96], [x0 + 74, T.ap + 128], [x0 + 62, T.ap + 140], [x0 + 62, T.ap + 154], [x0 + 70, 1672], [x0 + 6, 1672], [x0 + 14, T.ap + 154], [x0 + 14, T.ap + 140], [x0 + 2, T.ap + 128], [x0 + 6, T.ap + 96], [x0 + 24, T.ap + 70], [x0 + 24, T.ap + 52], [x0 - 4, T.ap + 44]];
    s += sh(lg, M.tableLeg, { seed: 71, ink: 4, np: 2, pa: 0.4, tone: M.woodS, amp: 1.2 }); }
  const tb = opts.table ?? {};
  if (tb.jug !== false) s += CS.prop("jug", 520, 1342, 9.6, { tipped: true, spill: true }, t);
  if (tb.crock !== false) s += CS.prop("crock", 796, 1354, 11.2, {}, t);
  // ---- the crack's own edges: inner shade so the lit kitchen sits behind the door (near-black only here)
  s += rect(SX0, 0, 22, 1672, INK, `opacity=".42"`) + rect(SX0, 0, 9, 1672, INK, `opacity=".3"`) + rect(SX1 - 20, 0, 20, 1672, INK, `opacity=".38"`);
  // ---- light: ember behind, a cold halo over the lit square (screen)
  const L = LK.lightBlobs(815, 448, [130, 80].map((r) => r * wobt(t)), M.ember, [0.12, 0.2], 4, 0.9) + LK.lightBlobs(640, 1250, [320, 200], M.moonsq, [0.03, 0.05], 9, 0.45);
  // ---- foreground: door leaf left (planks, straps, ring) + the right jamb strip
  const leaf = (() => {
    let d = rect(-4, 0, SX0 + 4, 1672, M.door);
    d += LK.dabs([0, 0, SX0, 1672], 90, 77, [M.doorS, M.door, M.doorS], 110, 3.2, 0.34);
    d += `<path d="${D([[0, 640], [0, 420], [250, 250], [330, 262], [250, 560], [90, 720]])}" fill="${mix(M.door, M.moonRim, 0.13)}" opacity=".7"/><path d="${D([[0, 420], [250, 250]], false)}" stroke="${mix(M.door, M.moonRim, 0.25)}" stroke-width="5" opacity=".5"/>`;
    for (const x of [105, 252]) d += `<path d="M${x},0 V1672" stroke="${INK}" stroke-width="4.4" opacity=".82"/><path d="M${x + 7},0 V1672" stroke="${M.doorS}" stroke-width="6" opacity=".6"/>`;
    for (let i = 0; i < 26; i++) { const x = lerp(8, SX0 - 20, hash(i * 7 + 3)), y = lerp(40, 1640, hash(i * 7 + 4)); d += `<path d="M${n(x)},${n(y)} q${n(jit(i, 4))},${n(50 + 60 * hash(i))} ${n(jit(i + 9, 3))},${n(120 + 90 * hash(i + 2))}" fill="none" stroke="${INK}" stroke-width="2.4" opacity=".4"/>`; }
    for (const [x, y] of [[60, 1000], [330, 1120], [150, 330], [310, 520]]) d += `<ellipse cx="${x}" cy="${y}" rx="9" ry="16" fill="none" stroke="${INK}" stroke-width="2.6" opacity=".55"/>`;
    for (const [y0, y1, yr] of [[138, 262, 205], [1405, 1500, 1456]]) { d += `<path d="${D([[-4, y0], [372, y0 + 8], [372, y1 + 2], [-4, y1 - 4]])}" fill="${mix(M.door, M.doorS, 0.55)}" stroke="${INK}" stroke-width="5"/><path d="M0,${y0 + 8} H368" stroke="${M.doorRing}" stroke-width="4" opacity=".45"/>`;
      for (const x of [90, 200, 315]) d += circ(x, yr + (x - 90) * 0.01, 12, M.doorRing, 3.5) + circ(x - 3, yr - 4, 3.4, M.moonS, 0, 0.6); }
    d += `<path d="${D([[190, 606], [226, 656], [250, 690], [236, 712], [142, 712], [130, 690], [154, 656]])}" fill="${M.doorRing}" stroke="${INK}" stroke-width="4.4"/><path d="M190,622 L168,660 L160,690" fill="none" stroke="${M.moonS}" stroke-width="4" opacity=".35"/>`;
    d += rect(170, 700, 42, 56, M.doorRing, `stroke="${INK}" stroke-width="4"`) + `<circle cx="190" cy="800" r="80" fill="none" stroke="${INK}" stroke-width="31"/><circle cx="190" cy="800" r="80" fill="none" stroke="${M.doorRing}" stroke-width="21"/><path d="M118,770 A80,80 0 0 1 170,722" fill="none" stroke="${M.moonS}" stroke-width="5" opacity=".45"/>`;
    d += `<path d="M${SX0},0 V1672" stroke="${INK}" stroke-width="7"/>`;
    return d; })();
  const jamb = rect(SX1, 0, 941 - SX1 + 4, 1672, M.door) + LK.dabs([SX1, 0, 941, 1672], 30, 79, [M.doorS, M.door], 90, 3, 0.3) + `<path d="M${SX1},0 V1672" stroke="${INK}" stroke-width="7"/><path d="M${SX1 + 8},0 V1672" stroke="${M.doorRing}" stroke-width="3" opacity=".35"/><path d="M925,0 V1672" stroke="${INK}" stroke-width="3.5" opacity=".6"/>` + [345, 595, 1325, 1565].map((y) => circ(897, y, 9.5, M.doorRing, 3)).join("");
  const at = mkAt({ table: P(640, 1272, 10.5), tableTop: P(640, 1272, 10.5), hearth: P(826, 450, 10.5), hob1: P(810, 462, 10.5), hob2: P(810, 462, 10.5), cradle: P(cradleAt.x, cradleAt.y, cradleAt.k * S), chair: P(466, 580, 6), door: P(635, 1672, 10.5), shadow: [SX0 * S, 0, (SX1 - SX0) * S, H] });
  return compose("kitchenSlit", { at, opts, back: gS(s), cradleBack: gS(cradleBack), cradleFront: gS(cradleFront), light: gS(L), front: gS(leaf + jamb), seed });
}
// =====================================================================================================  HEARTH IRON (ref 4, Sol px 941 x 1672)
function hearthIron(t = 0, opts = {}) {
  UID = 0; CS.resetIds(); const thr = opts.threat ?? LK.STATE[opts.light ?? "IR"] ?? 0.95; LK.mood(thr);
  const seed = opts.seed ?? 1, is = CS.ironState(opts.heat ?? 0, opts.tl ?? 0), hot = is.hot, fire = opts.fire ?? (0.15 + 0.5 * hot), fw = wobt(t);
  const wallC = M.wall, breast = M.wallHi, slab = mix(M.hearth, M.wallHi, 0.35), slabT = mix(M.hearth, M.wall, 0.45), slabHi = mix(M.hearth, M.moonS, 0.22), flag = M.floor, flagT = mix(M.floor, M.floorS, 0.5);
  let s = rect(-4, -4, 949, 1680, wallC);
  s += LK.patches([0, 150, 941, 1300], [M.wallS, M.wallHi, M.hearth], 21, 7, 0.22) + LK.dabs([0, 150, 941, 1300], 90, 22, [M.wallHi, M.wallS], 80, 6, 0.22);
  // ---- the chimney breast: big stones, cracks
  s += `<path d="${D([[420, 150], [941, 128], [941, 440], [300, 440], [330, 340], [372, 250]])}" fill="${breast}" stroke="${INK}" stroke-width="5"/>`;
  for (const [a, b] of [[[425, 150], [405, 300]], [[760, 138], [768, 330]], [[300, 440], [335, 340]]]) s += ln([a, b], INK, 2, 0.15);
  s += `<path d="M760,140 L752,330 L941,336 M850,336 L860,440 M410,330 L760,330 L770,410" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" opacity=".8"/>`;
  s += LK.patches([420, 150, 941, 440], [M.wallS, M.hearth], 33, 3, 0.18);
  const crack = (pts, w = 4.5, a = 0.85) => ln(pts, INK, w, a) + ln(pts.map(([x, y]) => [x + 5, y]), M.wallHi, 2.4, 0.4);
  s += crack([[748, 226], [716, 284], [726, 318], [700, 360]]) + crack([[862, 340], [900, 308], [941, 300]], 4) + crack([[215, 812], [190, 868], [124, 934], [88, 990], [30, 1086]], 5) + crack([[150, 744], [112, 790]], 4);
  // ---- thatch at the top + two rafters (ref 4)
  const edge = [[255, -4], [420, 128], [448, 150], [520, 192], [560, 160], [640, 140], [730, 128], [790, 96], [850, 160], [905, 140], [941, 112], [941, -4]];
  s += thatch(edge, 5, { count: 300, len: 110, ang: 0.42, angJ: 0.1 });
  for (let i = 0; i < 16; i++) { const p = edge[1 + (i % (edge.length - 3))]; s += `<path d="M${n(p[0] + jit(i, 12))},${n(p[1] - 6)} l${n(14 + jit(i + 4, 5))},${n(26 + 16 * hash(i))}" stroke="${M.thatchTip}" stroke-width="5" stroke-linecap="round"/><path d="M${n(p[0] + jit(i, 12))},${n(p[1] - 6)} l${n(14 + jit(i + 4, 5))},${n(26 + 16 * hash(i))}" stroke="${INK}" stroke-width="1.8" opacity=".5" transform="translate(4 0)"/>`; }
  s += `<path d="${D(edge)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" opacity=".7"/>`;
  s += sh([[372, -4], [446, -4], [548, 192], [492, 204]], M.thatchS, { seed: 8, ink: 4.5, np: 0, amp: 1 }) + sh([[770, -4], [836, -4], [918, 150], [868, 162]], M.thatchS, { seed: 9, ink: 4.5, np: 0, amp: 1 });
  for (const [a, b] of [[[412, 6], [520, 188]], [[800, 6], [890, 150]]]) s += ln([a, b], M.thatchTip, 3, 0.25);
  // ---- shutter window (teal), sill band with the yellow scallops
  s += `<path d="${D([[-4, 312], [172, 312], [172, 668], [-4, 668]])}" fill="${mix(M.wallHi, M.moonS, 0.2)}" stroke="${INK}" stroke-width="4.6"/>`;
  s += rect(-4, 340, 156, 252, M.door, `stroke="${INK}" stroke-width="4.6"`);
  for (const x of [38, 96]) s += `<path d="M${x},342 V590" stroke="${INK}" stroke-width="4" opacity=".85"/><path d="M${x + 5},342 V590" stroke="${M.doorS}" stroke-width="5" opacity=".8"/>`;
  s += LK.dabs([0, 345, 150, 588], 22, 17, [M.doorS, M.door], 70, 2.6, 0.5);
  s += rect(-4, 342, 156, 26, M.doorS, `stroke="${INK}" stroke-width="4"`) + rect(-4, 568, 160, 40, M.door, `stroke="${INK}" stroke-width="4.6"`) + rect(-4, 572, 160, 7, M.moonS, `opacity=".3"`);
  for (const [x, y] of [[20, 356], [68, 356], [126, 356], [20, 590], [70, 590], [124, 590]]) s += circ(x, y, 5, M.doorS, 2.2);
  s += rect(-4, 610, 176, 58, mix(M.wall, INK, 0.12), `stroke="${INK}" stroke-width="4"`);
  for (let i = -1; i < 3; i++) { const cx = 20 + i * 66; s += `<path d="M${cx - 31},610 q31,62 62,0 Z" fill="${M.shutterBand}" stroke="${INK}" stroke-width="3.6"/><path d="M${cx - 20},612 q20,40 40,0 Z" fill="${M.lace}" opacity=".85" stroke="${INK}" stroke-width="2"/>` + circ(cx, 624, 8, M.shutterDot, 2.4); }
  s += rect(-4, 664, 202, 28, mix(M.wall, INK, 0.28), `stroke="${INK}" stroke-width="4.4"`);
  // ---- the shelf: pink jug, yellow crock, lace trim, bracket, rowan + straw bunch
  s += sh([[250, 218], [304, 206], [304, 326], [284, 330], [260, 318]], M.shelfBr, { seed: 31, ink: 4, np: 0, amp: 1 });
  s += sh([[-4, 168], [352, 184], [352, 214], [-4, 216]], M.shelf, { seed: 32, ink: 4.6, np: 1, tone: M.shelfBr, pa: 0.28, amp: 1 }) + rect(-4, 168, 356, 6, M.shelfLace, `opacity=".4"`);
  s += `<path d="M-4,216 H352 V234 H-4 Z" fill="${M.shelfLace}" stroke="${INK}" stroke-width="3.4"/>`;
  for (let i = 0; i < 9; i++) { const cx = 20 + i * 40; s += `<path d="M${cx - 20},232 q20,34 40,0 Z" fill="${M.shelfLace}" stroke="${INK}" stroke-width="3.4"/>` + circ(cx, 238, 4.4, M.shelfBr, 0, 0.9) + circ(cx, 224, 3.4, M.shelfBr, 0, 0.85); }
  s += sh([[-4, 22], [70, 22], [100, 36], [124, 72], [146, 112], [138, 150], [118, 168], [-4, 168]], M.crock, { seed: 33, ink: 4.6, np: 2, tone: M.shutterBand, pa: 0.45, amp: 1, smooth: true, ten: 0.35 });
  s += `<ellipse cx="46" cy="24" rx="50" ry="9" fill="${M.shutterBand}" stroke="${INK}" stroke-width="3.6"/>`;
  for (let i = 0; i < 6; i++) s += circ(14 + i * 22, 98 + Math.sin(i) * 2, 7, M.crockDot, 2.2);
  for (let i = 0; i < 6; i++) s += `<path d="M${4 + i * 23},128 q11,16 22,0" fill="none" stroke="${M.crockDot}" stroke-width="4"/>` + circ(15 + i * 23, 145, 4, M.crockDot, 0);
  s += sh([[170, 56], [222, 56], [232, 74], [220, 80], [230, 100], [246, 126], [238, 152], [212, 170], [180, 170], [160, 152], [152, 118], [160, 92], [178, 80], [168, 72]], M.jugPink, { seed: 34, ink: 4.6, np: 1, tone: M.shelfBr, pa: 0.3, amp: 0.8, smooth: true, ten: 0.4 });
  s += `<path d="M236,86 Q290,84 282,122 Q276,150 244,152" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M236,86 Q290,84 282,122 Q276,150 244,152" fill="none" stroke="${M.jugPink}" stroke-width="16" stroke-linecap="round"/>`;
  s += `<path d="M172,102 q-8,24 -2,46" fill="none" stroke="${M.shelfLace}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`;
  // rowan bunch under the bracket
  for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 1.1, L = 118 + jit(i * 3, 20); s += `<path d="M232,296 L${n(232 + Math.sin(a) * L)},${n(296 + Math.cos(a) * L)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`; }
  for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 1.1, L = 118 + jit(i * 3, 20); s += `<path d="M232,296 L${n(232 + Math.sin(a) * L)},${n(296 + Math.cos(a) * L)}" stroke="${i % 3 ? M.straw : M.thatchTip}" stroke-width="3.8" stroke-linecap="round"/>`; }
  s += sh([[214, 276], [250, 276], [254, 306], [212, 306]], M.straw, { seed: 35, ink: 3.6, np: 0, amp: 0.8 }) + `<path d="M214,286 h40 M214,296 h40" stroke="${INK}" stroke-width="2.4" opacity=".6"/>`;
  s += `<path d="M232,306 L232,330" stroke="${INK}" stroke-width="3"/>`;
  for (const [x, y] of [[196, 392], [262, 384], [214, 440], [250, 452], [180, 440], [276, 436], [228, 490], [200, 474]]) for (let j = 0; j < 3; j++) { const sd = x, bx = x + (j - 1) * 11 + jit(sd + j, 3), by = y + (j % 2) * 9 + jit(sd + j + 5, 3); s += `<path d="M${x},${y - 18} L${n(bx)},${n(by)}" stroke="${INK}" stroke-width="2.4" opacity=".7"/>` + circ(bx, by, 9.5, M.rowan, 2.6) + circ(bx - 3, by - 3, 2.6, M.shelfLace, 0, 0.5); }
  // ---- hearth: lintel + ledge, jambs, opening, coals, steam
  const liPts = [[295, 412], [815, 408], [815, 474], [297, 474]];
  const inner = mix(M.hearthS, M.ember, 0.22), innerD = mix(M.hearthS, M.ember, 0.14);   // dark maroon (ref 4 firebox #45254b)
  s += sh([[345, 470], [806, 462], [806, 698], [345, 700]], inner, { seed: 41, ink: 5, np: 2, tone: innerD, pa: 0.5, amp: 1 });
  s += `<path d="${D([[345, 470], [806, 462], [806, 500], [345, 508]])}" fill="${INK}" opacity=".22"/>`;
  s += course(290, 818, 412, 474, 51, { fill: slab, tone: slabT, hi: slabHi, lo: slabT, w: [100, 140], ink: 4.4, j: 2 });
  s += rect(282, 404, 540, 12, slabHi, `stroke="${INK}" stroke-width="3.8"`);
  for (let r = 0; r < 3; r++) s += course(288, 348, 474 + r * 82, 556 + r * 82, 60 + r * 4, { fill: slab, tone: slabT, hi: slabHi, lo: slabT, w: [50, 62], ink: 4.2, j: 2 });
  s += course(796, 941, 474, 700, 70, { fill: slab, tone: slabT, w: [80, 120], ink: 4.2 });
  // coals
  s += coalMound(520, 696, 331, 61, 311, fire, t, hot);
  // steam: two flat ribbons that drift (rise ~38 px in a 16-frame loop)
  const ribbon = (base, dx, sd, a) => { const pts = []; for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push([base[0] + dx * u + Math.sin(u * 5 + sd + t * 2.4) * (10 + 18 * u), base[1] - 190 * u - ((t * 2.2) % 1) * 38 * (u > 0 ? 1 : 0)]); } return `<path d="${LK.taper(pts, 22, 4, 8, sd)}" fill="${M.steam}" opacity="${a}"/>`; };
  s += ribbon([418, 660], 70, 1, 0.8) + ribbon([528, 640], 100, 4, 0.7);
  // ---- hearth platform + its front (left): the slab and TWO courses of rough stones 130-226 px (ref 150-260 px of the 1080 page), no brick stair below (Fable 5)
  s += sh([[190, 700], [640, 704], [660, 752], [186, 752]], slabHi, { seed: 81, ink: 5, np: 1, tone: slab, amp: 1 });
  s += course(186, 662, 752, 826, 83, { fill: slab, tone: slabT, hi: slabHi, lo: slabT, w: [130, 226], ink: 4.6, j: 2.5 });
  s += course(186, 662, 826, 898, 88, { fill: slab, tone: slabT, tone2: M.wallS, hi: slabHi, lo: slabT, w: [130, 226], ink: 4.6, j: 2.5, off: 70 });
  // ---- the stone hob at right (the mother sits on it): x 627-941, y 1024-1263 (ref px; 720-1080 x 1175-1450 on the page). Top face + two courses of rough stones, standing on the floor line.
  const HX = 627, HT = 1026, HF = 1263;
  s += sh([[HX, HT + 6], [941 + 6, HT - 2], [941 + 6, HT + 52], [HX, HT + 58]], slabHi, { seed: 95, ink: 5, np: 1, tone: slab, amp: 1.2 });
  s += course(HX, 947, HT + 58, 1160, 100, { fill: slab, tone: slabT, tone2: M.wallS, hi: slabHi, lo: slabT, w: [130, 226], ink: 4.6, j: 2.5 });
  s += course(HX, 947, 1160, HF, 109, { fill: slab, tone: slabT, tone2: M.wallS, hi: slabHi, lo: slabT, w: [130, 226], ink: 4.6, j: 2.5, off: 60 });
  s += rect(HX, HF - 5, 947 - HX, 8, INK, `opacity=".32"`);
  // ---- flat flagstone floor below y 1263 (ref) = 1450 on the page: slabs 261-436 px, 4 courses, joints widening toward the camera; one colour M.floor
  const FY = 1263, fl = [[FY, 1340], [1340, 1440], [1440, 1555], [1555, 1680]];
  s += `<path d="M-4,${FY} H945 V1680 H-4 Z" fill="${flag}"/>`;
  fl.forEach(([a, b], r) => { s += course(-4, 945, a, b, 120 + r * 11, { fill: flag, tone: flagT, tone2: M.floorS, hi: M.wallHi, lo: M.floorS, w: [261 + r * 25, 400 + r * 20], ink: 4.6, j: 3, off: -r * 110 }); });
  s += `<path d="M-4,${FY} H945" stroke="${INK}" stroke-width="5"/>`;
  s += LK.patches([0, FY, 941, 1672], [M.floorS, M.wallHi], 55, 4, 0.16);
  // ---- the eggshells: front row on the lintel ledge (ref 4), second row peeking behind; candle at the left end
  let eg = "";
  if (opts.shells !== false) {
    for (const [x, sd] of [[437, 1], [508, 2], [580, 3], [652, 4], [737, 5]]) eg += shell(x, 410, 58, 36, sd);
  }
  const cdl = opts.candle === false ? "" : CS.prop("candle", 328, 410, 8.3, { burn: opts.candle ?? 0.15, flame: 1 }, t);
  // ---- the rug (optional; Sol's ref 4 has none)
  const rug = opts.rug ? sh([[170, 1420], [620, 1404], [700, 1650], [120, 1660]], M.rug, { seed: 97, ink: 4.6, np: 2, tone: M.rugS, in: [0, 1, 2, 3, 4, 5].map((i) => `<path d="${D([[150 + i * 100, 1500 + (i % 2) * 70], [200 + i * 100, 1450 + (i % 2) * 70], [250 + i * 100, 1500 + (i % 2) * 70], [200 + i * 100, 1550 + (i % 2) * 70]])}" fill="${M.dadoScallop}" opacity=".7"/>`).join("") }) : "";
  s += rug;
  const cradleAt = { x: 1010, y: 1500, k: 7.4 };
  const cr = opts.cradle ? [CS.prop("cradle", cradleAt.x, cradleAt.y, cradleAt.k, { part: "back", thread: false, warm: 0.3 }, t), CS.prop("cradle", cradleAt.x, cradleAt.y, cradleAt.k, { part: "front", thread: false, warm: 0.3 }, t)] : ["", ""];
  // ---- light (screen): coals + fire, candle, the iron's halo
  const hx = 520, hy = 665, ic = opts.ironAt ? { x: opts.ironAt.x / S, y: opts.ironAt.y / S } : { x: 450, y: 860 };
  let L = LK.lightBlobs(hx, hy, [260, 170, 95].map((r) => r * fw / S), M.fireIR, [0.06, 0.1, 0.16].map((a) => a * (0.7 + 0.5 * fire)), 5, 0.9);
  if (opts.candle !== false) L += LK.lightBlobs(330, 250, [90, 55, 30].map((r) => r * fw / S), M.fireSpill, [0.08, 0.12, 0.2], 6, 1);
  if (is.halo > 0) L += LK.lightBlobs(ic.x, ic.y, [0.3, 0.19, 0.1].map((r) => r * is.halo / S * fw), M.ironGlow, [0.1, 0.16, 0.26], 8, 0.85);
  const at = mkAt({ hearth: P(hx, hy, 9.5), hob1: P(420, 728, 9.5), hob2: P(580, 410, 9.5), stool: P(785, 1030, 9.5), seat: P(785, 1030, 9.5), floorL: P(215, 1340, 9.5), griddle: P(580, 412, 9.5), candle: P(328, 410, 9.5), iron: { x: ic.x * S, y: ic.y * S, k: 15 }, coals: P(500, 674, 15), cradle: P(cradleAt.x, cradleAt.y, 9.5), w1: P(80, 500, 9.5), table: P(785, 1030, 9.5), chair: P(785, 1030, 9.5) });
  return compose("hearthIron", { at, opts, back: gS(s + eg + cdl), cradleBack: gS(cr[0]), cradleFront: gS(cr[1]), light: gS(L), seed });
}
// =====================================================================================================  HEARTH CRADLE (I8, page px; changeling sits up in the cradle, shells big in front)
function hearthCradle(t = 0, opts = {}) {
  UID = 0; CS.resetIds(); const thr = opts.threat ?? 0.7; LK.mood(thr);
  const seed = opts.seed ?? 1, fw = wobt(t), is = CS.ironState(opts.heat ?? 0, opts.tl ?? 0), slab = mix(M.hearth, M.wallHi, 0.35), slabT = mix(M.hearth, M.wall, 0.45), slabHi = mix(M.hearth, M.moonS, 0.22);
  const FL = 1420, CR = { x: 640, y: 1408, k: 11.5 };
  let s = rect(-4, -4, W + 8, H + 8, M.wall);
  s += LK.patches([0, 100, W, FL], [M.wallS, M.wallHi, M.hearth], 23, 8, 0.2) + LK.dabs([0, 100, W, FL], 110, 24, [M.wallHi, M.wallS], 90, 7, 0.2);
  const crack = (pts, w = 5, a = 0.8) => ln(pts, INK, w, a) + ln(pts.map(([x, y]) => [x + 6, y]), M.wallHi, 2.6, 0.4);
  s += crack([[520, 640], [490, 720], [520, 790], [470, 880], [480, 960]]) + crack([[950, 700], [920, 770], [960, 840]], 4.4) + crack([[330, 300], [300, 380], [330, 440]], 4);
  // thatch + rafters
  const edge = [[-4, -4], [W + 4, -4], [W + 4, 130], [900, 110], [760, 176], [600, 150], [440, 190], [300, 140], [140, 176], [-4, 130]];
  s += thatch(edge, 12, { count: 360, len: 120, ang: 0.12, angJ: 0.12 });
  for (let i = 0; i < 18; i++) { const x = i * 62 + jit(i, 10), y = 150 + 24 * Math.sin(i * 1.3); s += `<path d="M${n(x)},${n(y - 14)} l${n(jit(i + 3, 6))},${n(34 + 14 * hash(i))}" stroke="${M.thatchTip}" stroke-width="6" stroke-linecap="round"/>`; }
  s += `<path d="${D(edge)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" opacity=".7"/>` + sh([[160, -4], [250, -4], [316, 146], [236, 160]], M.thatchS, { seed: 13, ink: 5, np: 0, amp: 1 });
  // W1: splayed reveal, sky, moon, mullions, sill + frost (the moon's source; fairy shadows only)
  const wx = 720, wy = 240, ww = 300, wh = 270;
  s += sh([[wx - 62, wy - 56], [wx + ww + 62, wy - 56], [wx + ww + 62, wy + wh + 40], [wx - 62, wy + wh + 40]], M.reveal, { seed: 15, ink: 6, np: 1, tone: M.revealS, pa: 0.35, amp: 1.5 });
  s += `<path d="${D([[wx - 62, wy - 56], [wx, wy], [wx, wy + wh], [wx - 62, wy + wh + 40]])}" fill="${M.revealS}" stroke="${INK}" stroke-width="4" opacity=".92"/>` + `<path d="${D([[wx - 62, wy - 56], [wx + ww + 62, wy - 56], [wx + ww, wy], [wx, wy]])}" fill="${M.revealS}" stroke="${INK}" stroke-width="4" opacity=".8"/>`;
  s += `<clipPath id="cshw"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}"/></clipPath><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${M.skyNight}"/><g clip-path="url(#cshw)">` + LK.lightBlobs(wx + 190, wy + 100, [80, 56], M.moon, [0.15, 0.25], 3, 1) + circ(wx + 190, wy + 100, 36, M.moon, 3.4) + circ(wx + 178, wy + 92, 9, M.moonS, 0, 0.5) + `</g>`;
  s += `<path d="M${wx + ww / 2},${wy} V${wy + wh} M${wx},${wy + wh / 2} H${wx + ww}" stroke="${INK}" stroke-width="9"/><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="none" stroke="${INK}" stroke-width="7"/>`;
  s += sh([[wx - 76, wy + wh], [wx + ww + 76, wy + wh], [wx + ww + 60, wy + wh + 44], [wx - 60, wy + wh + 44]], M.sill, { seed: 16, ink: 5, np: 0, amp: 1 }) + `<path d="M${wx - 50},${wy + wh + 6} H${wx + ww + 50}" stroke="${M.frost}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
  for (let i = 0; i < 7; i++) { const x = wx - 30 + i * 52; s += `<path d="M${x},${wy + wh + 2} l${n(6 + jit(i, 3))},-26 M${x + 4},${wy + wh - 8} l12,-8 M${x + 6},${wy + wh - 14} l-10,-8" stroke="${M.fern}" stroke-width="3.6" stroke-linecap="round"/>`; }
  // dado band behind the cradle (ref 2): strip, band, scallops, dark ground below
  s += rect(-4, 1176, W + 8, FL - 1176 + 4, M.dadoGround, `stroke="${INK}" stroke-width="4"`) + rect(-4, 1164, W + 8, 14, M.dadoStrip, `stroke="${INK}" stroke-width="3.6"`) + rect(-4, 1178, W + 8, 56, M.dadoBand, `stroke="${INK}" stroke-width="4"`);
  for (let i = 0; i < 28; i++) { const cx = 20 + i * 40; s += `<path d="M${cx - 18},1234 q18,40 36,0 Z" fill="${M.dadoScallop}" stroke="${INK}" stroke-width="3.2"/>` + (i % 2 ? circ(cx, 1206, 7, M.dadoDrop, 2.4) : `<path d="M${cx - 8},1200 l8,16 l8,-16" fill="none" stroke="${M.dadoStrip}" stroke-width="4"/>`); }
  s += `<path d="M${CR.x - 80},1234 l22,14 l26,-12" fill="none" stroke="${INK}" stroke-width="3.4" opacity=".7"/>`;
  // hearth gable at the left edge: stone, the dark opening, coals
  for (let r = -3; r < 9; r++) s += course(-4, 240 + (r % 2) * 22, 420 + r * 100, 520 + r * 100, 30 + r * 3, { fill: slab, tone: slabT, tone2: M.wallS, hi: slabHi, lo: slabT, w: [110, 190], ink: 5, off: -r * 30 });
  s += sh([[-8, 840], [150, 830], [190, 900], [188, 1240], [-8, 1240]], mix(M.hearthS, M.ember, 0.42), { seed: 31, ink: 6, np: 2, tone: mix(M.hearthS, M.ember, 0.28), pa: 0.5, amp: 1.2 });
  s += coalMound(20, 1236, 380, 70, 321, 0.5, t, 0.3);
  // floor + rug under the cradle
  s += rect(-4, FL, W + 8, H - FL + 4, M.floor) + `<path d="M-4,${FL} H${W + 4}" stroke="${INK}" stroke-width="6"/>`;
  [[FL, 1500], [1500, 1600], [1600, 1730]].forEach(([a, b], r) => { s += course(-4, W + 4, a, b, 140 + r * 9, { fill: M.floor, tone: mix(M.floor, M.floorS, 0.5), tone2: M.floorS, hi: M.wallHi, lo: M.floorS, w: [r % 2 ? 330 : 260, r % 2 ? 380 : 320], ink: 5.4, j: 3, off: -r * 110 }); });
  if (opts.rug !== false) s += sh([[310, 1432], [970, 1428], [1050, 1580], [250, 1584]], M.rug, { seed: 41, ink: 5, np: 2, tone: M.rugS, in: Array.from({ length: 7 }, (_, i) => `<path d="${D([[330 + i * 100, 1506], [380 + i * 100, 1470], [430 + i * 100, 1506], [380 + i * 100, 1542]])}" fill="${M.dadoScallop}" opacity=".7"/>`).join("") });
  s += rect(CR.x - 220, CR.y - 12, 440, 32, INK, `opacity=".3"`);
  // the hob in front: top face with the iron griddle of 12 shells, stone front face, candle on the left
  s += sh([[-8, 1520], [W + 8, 1520], [W + 8, 1690], [-8, 1690]], slabHi, { seed: 51, ink: 6, np: 2, tone: slab, pa: 0.4, amp: 1.5 });
  for (let r = 0; r < 2; r++) s += course(-4, W + 4, 1690 + r * 110, 1800 + r * 110, 61 + r * 5, { fill: slab, tone: slabT, tone2: M.wallS, hi: slabHi, lo: slabT, w: [180, 300], ink: 5.4, off: -r * 80 });
  s += sh([[196, 1560], [1400, 1556], [1440, 1618], [1410, 1688], [180, 1690], [150, 1626]], M.ironCold, { seed: 52, ink: 6, np: 1, tone: M.ironColdS, pa: 0.5, amp: 1.5, in: `<path d="M214,1572 H1380" stroke="${M.ironFacet}" stroke-width="6" opacity=".55"/>` });
  let eg = ""; if (opts.shells !== false) { for (let i = 0; i < 5; i++) eg += shell(300 + i * 200, 1612, 130, 90, 20 + i); for (let i = 0; i < 5; i++) eg += shell(398 + i * 200, 1678, 134, 94, 30 + i); }
  const candle = opts.candle === false ? "" : CS.prop("candle", 82, 1596, 13.5, { burn: opts.candle ?? 0.5, flame: 1 }, t);
  // cradle (one design everywhere), the thread + iron if asked
  const cst = { thread: !!opts.thread, turn: opts.turn ?? 0, heat: opts.heat ?? 0, rock: Math.sin(t * 2.1) * (opts.rock ?? 0), warm: 0.5, hood: true, tl: opts.tl ?? 0, knot: opts.knot ?? 0, hoodOpen: opts.hoodOpen ?? 0 };
  const cb = CS.prop("cradle", CR.x, CR.y, CR.k, { ...cst, part: "back" }, t), cf = CS.prop("cradle", CR.x, CR.y, CR.k, { ...cst, part: "front" }, t);
  // light (screen): the fire off page left, the candle, the moon from W1
  let L = LK.lightBlobs(0, 1100, [520, 340, 200].map((r) => r * fw), M.fireIR, [0.07, 0.11, 0.17], 5, 1);
  if (opts.candle !== false) L += LK.lightBlobs(88, 1440, [200, 130, 70].map((r) => r * fw), M.fireSpill, [0.08, 0.13, 0.22], 6, 1);
  L += LK.lightBlobs(wx + 150, wy + 140, [260, 160], M.moonsq, [0.07, 0.12], 9, 1);
  if (is.halo > 0) L += LK.lightBlobs(CR.x, CR.y - 560, [0.5, 0.3].map((r) => r * is.halo), M.ironGlow, [0.1, 0.18], 8, 1);
  const at = mkAt({ cradle: { x: CR.x, y: CR.y, k: CR.k }, hood: { x: CR.x, y: CR.y - 84 * CR.k, k: CR.k }, hearth: { x: 0, y: 1100, k: 9.5 }, coals: { x: 110, y: 1204, k: 15 }, hob1: { x: 800, y: 1560, k: 24 }, griddle: { x: 800, y: 1620, k: 24 }, candle: { x: 82, y: 1596, k: 13.5 }, w1: { x: wx + ww / 2, y: wy + wh / 2, k: 5 }, table: { x: 800, y: 1560, k: 24 } });
  return compose("hearthCradle", { at, opts, back: s + eg + candle, cradleBack: cb, cradleFront: cf, light: L, seed, k: CR.k });
}
// =====================================================================================================  FLUE (shot 29): up the chimney throat, page px
function flue(t = 0, opts = {}) {
  UID = 0; CS.resetIds(); const thr = opts.threat ?? 0.8; LK.mood(thr);
  const seed = opts.seed ?? 1, V = [560, 640], HW = 790, HH = 790, N = 14, sc = (i) => 1 / (1 + 0.42 * i);
  const rc = (i) => { const k = sc(i), cx = V[0] + (1 - k) * 36, cy = V[1] - (1 - k) * 30; return { l: cx - HW * k, r: cx + HW * k, t: cy - HH * k, b: cy + HH * k }; };   // a slight lean: the throat is not a perfect box
  const base = mix(M.hearth, M.wallHi, 0.25), baseT = M.hearthS, glowC = M.moonsq; let s = rect(-4, -4, W + 8, H + 8, INK);
  const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  for (let i = 0; i < N; i++) {
    const A = rc(i), B = rc(i + 1), dark = clamp(0.46 - i * 0.04, 0.0, 0.46), up = clamp((i - 8) / 6, 0, 1), col = (shade) => mix(mix(shade, INK, dark), glowC, up * 0.2);
    const walls = [[[A.l, A.t], [B.l, B.t], [B.l, B.b], [A.l, A.b], 1], [[A.r, A.t], [B.r, B.t], [B.r, B.b], [A.r, A.b], 1], [[A.l, A.t], [A.r, A.t], [B.r, B.t], [B.l, B.t], 0], [[A.l, A.b], [A.r, A.b], [B.r, B.b], [B.l, B.b], 0]];
    walls.forEach(([p0, p1, p2, p3, vert], wi) => {   // p0-p3 edge at ring i, p1-p2 edge at ring i+1: split along the ring edge into blocks
      let u = 0, j = 0; const sw = (10 + 3 * (N - i)) / ((vert ? A.b - A.t : A.r - A.l)) ; // blocks get relatively smaller toward the sky
      while (u < 1) { const w = Math.min(1 - u, 0.07 + hash(seed * 31 + i * 17 + wi * 7 + j) * 0.12 + sw * 0.1), u1 = u + w, a0 = lerp2(p0, p3, u), a1 = lerp2(p0, p3, u1), b0 = lerp2(p1, p2, u), b1 = lerp2(p1, p2, u1);
        const r = hash(seed * 7 + i * 13 + wi * 5 + j), f = r < 0.3 ? col(baseT) : r > 0.85 ? col(M.hearth) : col(base), sw2 = Math.max(2, 5 * sc(i));
        s += `<path d="${D([a0, b0, b1, a1])}" fill="${f}" stroke="${INK}" stroke-width="${n(sw2)}" stroke-linejoin="round" stroke-opacity=".85"/>`;
        if (r > 0.55 && i > 3) s += `<path d="M${n(a0[0] + 3)},${n(a0[1] + 3)} L${n(b0[0] + 3)},${n(b0[1] + 3)}" stroke="${M.moonS}" stroke-width="${n(Math.max(1.4, 3 * sc(i)))}" opacity="${n(0.1 + 0.2 * up)}"/>`;
        u = u1; j++; }
    });
    // soot tide-line: a dark wavy stain band on the walls every few rings
    if (i % 3 === 1) s += `<path d="${D([[A.l, A.t], [A.r, A.t], [A.r, A.t + 40 * sc(i)], [A.l, A.t + 52 * sc(i)]])}" fill="${INK}" opacity=".18"/>`;
  }
  // soot drips down the near walls + dark stains
  for (let i = 0; i < 22; i++) { const x = lerp(-60, 1140, hash(i * 3 + 9)), y = lerp(150, 1500, hash(i * 3 + 10)), L = 60 + 160 * hash(i + 2); s += `<path d="M${n(x)},${n(y)} q${n(jit(i, 14))},${n(L / 2)} ${n(jit(i + 3, 10))},${n(L)}" stroke="${INK}" stroke-width="${n(8 + 12 * hash(i + 6))}" stroke-linecap="round" fill="none" opacity=".34"/>`; }
  s += LK.dabs([0, 200, W, 1700], 120, 31, [INK, M.hearthS], 120, 14, 0.2);
  // the smoke shelf: a stone lip jutting from the lower wall at ring 6 (flat, lit from the sky)
  { const A = rc(6), B = rc(6.5); s += `<path d="${D([[A.l, A.b], [A.r, A.b], [B.r, B.b - 18], [B.l, B.b - 18]])}" fill="${mix(M.hearth, INK, 0.3)}" stroke="${INK}" stroke-width="5"/><path d="M${A.l},${A.b - 2} H${A.r}" stroke="${M.moonS}" stroke-width="4" opacity=".28"/>`; }
  // the hearth lintel frames the bottom: near-black soot, a ragged edge, the coals' underlight
  { const R0 = rc(0), yb = R0.b - 40; const pts = [[-8, yb]]; for (let x = 0; x <= W + 20; x += 60) pts.push([x, yb + 30 + jit(x, 26) + Math.sin(x * 0.02) * 16]); pts.push([W + 8, yb], [W + 8, H + 8], [-8, H + 8]);
    s += `<path d="${D(pts)}" fill="${INK}"/>` + `<path d="${D(pts.slice(1, -3), false)}" fill="none" stroke="${M.ironColdS}" stroke-width="5" opacity=".5"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${n(60 + i * 120 + jit(i, 20))},${yb + 40} v${n(30 + 70 * hash(i + 3))}" stroke="${INK}" stroke-width="${n(10 + 14 * hash(i))}" stroke-linecap="round"/>`; }
  // the sky square at the top + one star
  const sk = rc(N), skyQ = [[sk.l + 0, sk.t], [sk.r, sk.t], [sk.r, sk.b], [sk.l, sk.b]];
  s += `<path d="${D(skyQ)}" fill="${M.skyNight}" stroke="${INK}" stroke-width="5"/>`;
  const cx = (sk.l + sk.r) / 2, cy = (sk.t + sk.b) / 2;
  s += LK.lightBlobs(cx, cy, [70, 40], M.moon, [0.1, 0.18], 3, 1.2) + `<path d="M${cx - 38},${cy + 20} q50,-24 100,-6" stroke="${M.moonS}" stroke-width="4" opacity=".35" fill="none"/>`;
  const sx = cx + 22, sy = cy - 30; s += `<path d="M${sx},${sy - 12} L${sx + 3.6},${sy - 3.6} L${sx + 12},${sy} L${sx + 3.6},${sy + 3.6} L${sx},${sy + 12} L${sx - 3.6},${sy + 3.6} L${sx - 12},${sy} L${sx - 3.6},${sy - 3.6} Z" fill="${M.moon}"/>`;
  // the crane's arm from the lower left + a chain with an S hook hanging at the right (iron cold)
  s += `<path d="${D([[-20, 1740], [-20, 1680], [980, 1180], [1010, 1224], [-20, 1800]])}" fill="${M.ironColdS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-10,1696 L965,1202" stroke="${M.ironFacet}" stroke-width="7" opacity=".6"/>` + circ(930, 1216, 14, M.ironCold, 4);
  for (let i = 0; i < 6; i++) s += `<ellipse cx="${n(930 + Math.sin(i * 0.8) * 3)}" cy="${n(1250 + i * 44)}" rx="${i % 2 ? 9 : 16}" ry="${i % 2 ? 22 : 11}" fill="none" stroke="${INK}" stroke-width="12"/><ellipse cx="${n(930 + Math.sin(i * 0.8) * 3)}" cy="${n(1250 + i * 44)}" rx="${i % 2 ? 9 : 16}" ry="${i % 2 ? 22 : 11}" fill="none" stroke="${M.ironFacet}" stroke-width="5"/>`;
  s += `<path d="M930,1510 q40,10 22,46 q-12,22 -36,10" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M930,1510 q40,10 22,46 q-12,22 -36,10" fill="none" stroke="${M.ironFacet}" stroke-width="6" stroke-linecap="round"/>`;
  // smoke curls climbing the throat (flat, pale): they drift with t
  for (let i = 0; i < 3; i++) { const ph = (t * 0.2 + i / 3) % 1, pts = []; for (let j = 0; j <= 6; j++) { const u = j / 6, y = 1650 - (ph * 0.55 + u * 0.45) * 1250; pts.push([V[0] - 60 + (i - 1) * 90 + Math.sin(u * 5 + i * 2 + t * 1.6) * (30 + 60 * u), y]); }
    s += `<path d="${LK.taper(pts, 46 * (1 - ph * 0.4), 12, 14, 3 + i)}" fill="${M.steam}" opacity="${n(0.4 * (1 - ph * 0.7))}"/>`; }
  const L = LK.lightBlobs(V[0] - 30, 1560, [520, 340, 190], M.fireIR, [0.04, 0.07, 0.11], 5, 0.5) + LK.lightBlobs(cx, cy, [260, 160, 90], M.moonsq, [0.06, 0.1, 0.16], 3, 1.2);
  const at = mkAt({ w1: { x: cx, y: cy, k: 5 }, hearth: { x: V[0], y: 2000, k: 9.5 } });
  return compose("flue", { at, opts, back: s, light: L, seed, k: 9.5 });
}
export const views = { kitchenSlit, hearthIron, hearthCradle, flue };
export const VIEW_NAMES = Object.keys(views);
export const view = (name, t = 0, opts = {}) => { if (!views[name]) throw new Error(`CSH.view: unknown view ${name}`); return views[name](t, opts); };
export const page = (r) => r.svg;
