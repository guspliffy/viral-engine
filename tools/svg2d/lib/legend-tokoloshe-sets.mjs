// The Tokoloshe (Zulu / Xhosa river-creature folklore): the ROOM, its PROPS and the first INTERIOR VIEWS (T2a, 4 Dec 2026, prefix TS).
// One round thatched room at night. Design: storyboards/series/legend/tokoloshe/DESIGN-SETS.md (1a plan, 1b light, 2 sizes, 3 views).
// Sets are FLAT screen-space paintings, one per view (not a projected 3D room). EVERY colour is LK.M (legend-tokoloshe-look.mjs) after LK.mood(threat);
// the only literals are none. Deterministic: hash seeds + t only. No people, no creature (T3 / T4).
//
// ============================== USAGE ==============================
// import * as TS from "./legend-tokoloshe-sets.mjs"; import * as LK from "./legend-tokoloshe-look.mjs";
// ONCE PER FRAME:  TS.resetIds();  r = TS.layers(name, opts)  ->  { back, front, light, A }   (it calls LK.mood(opts.threat ?? LK.STATE[state]) itself)
//   in ONE <svg> with LK.defs():  r.back -> people / creature behind the iron -> r.front -> people / creature in front -> r.light (screen blend)
//                                 -> LK.grade() -> LK.vignette() -> LK.grain(seed).     TS.view(name, opts) = back + front + light as ONE string.
//   (call LK.mood(...) again before the people / creature libs when the shot overrides the threat.)  r.A = screen anchors of the view (px, listed per view).
// opts: state 'NIGHT'|'MOON'|'LAMP'|'DARK'|'RELIEF' (default per view)  threat (default LK.STATE[state]; FRAME0 .45)  t 0..1 (inside the shot: flame sway, lamp pulse)
//   bricksOut girl's bed 0|1 (her SE leg: low corner 73.5) / gogo's bed 0|1|2 (3 deg / 6 deg only with 1 / 2)   shutter 'shut'|'open'   lampWick 'low'|'up' (default by state)
//   crop [x0, y0, x1, y1] screen px (a 9:16 box): the view zoomed so that box fills the frame.   prints 0..9 (views with prints)  rings 0..1 (bucket)  pour 0|1  dent 0..1  dentN 1|2
//   stone [x, y, k] (UNDER: the river stone on the floor).
// VIEWS (DESIGN-SETS 3)  name -> default state; shots; A anchors
//   FRAME0 NIGHT(.45)  shot 1      A.mattressTop 895, A.rail 1062-1127, A.lampFlame, A.footBlanketHem, A.arm = (228,1698)   moon slash from the right, lamp high LEFT
//   UNDER  NIGHT|MOON|LAMP  2, 7, 8a, 18   k 20: mattress hem top, stacks left (x -90..350) and right (750..1190), the gap x350-750 stays free for the eyes
//   LEGS   NIGHT|MOON|LAMP  3, 6a (bricksOut 1), 30b   k 19, floor y 1800, mattress edge y 204, leg centre x 540
//   MOUTH  NIGHT  4         k 25 macro: under-bed dark, the left brick stack, moon rim, puddle
//   WIDE   NIGHT  5         from the door: her bed left, gogo's right, mat + gap, shut window, crate + lamp near left, bucket right
//   BUCKET NIGHT|MOON  5 insert, 9   k 19: bucket + ladle, prints arriving (opts.prints), rings, pour
//   FLOOR  MOON|LAMP  8b, 10, 14a, 16   k ~14 near: lamp pool, moon slot, her low corner, prints
//   BEDTOP MOON|LAMP  11, 12, 13, 15   her bed seen from the foot: dent near, pillow far, lamp bottom-left, gogo's pillow near right
//   PILLOW LAMP  14b        k 15: the pillow + the dent inches from where her face goes
// PROPS: TS.prop(kind, x, y, k, st) -> svg.  x, y = ORIGIN in screen px, k = px per u (W 2.8, M 4.8, F 14, C 19, X 25), +y down; local u (1 u = 1 cm), y up is negative.
//   kind     origin                    size (u)                          st (default)                                             where a hand holds it
//   brick    bottom centre             22 x 10.5 on edge (flat: x 7.5)   pose 'edge'|'flat' (edge), moon 0..1 (lit share from the right)    grip: hold (0,-5) the long sides; 12 pits of 3 px
//   lamp     bottom centre of the base 32 high, glass 12 wide            wick 'low'|'up' (flame 4 / 9), t, close (k >= 18)         hold the cage ring at (0,-30); never the glass
//   crate    bottom centre             45 x 60 high, top board 3         lamp 'low'|'up'|null (low), items true (spectacles + tin mug) lamp origin = (+2.5, -60)
//   bucket   bottom centre             O30 x 28, bail 18 above           ladle 'hung'|'pour'|'none', rings 0..1, pour 0|1          ladle handle end (+14, -52) when 'pour'
//   stone    bottom centre             7 x 5.5 x 4                       wet 0..1 (3 drops), glint 1, state 'night'|'morning'     palm (0,-2.7)
//   window   centre of the sill        opening 60 x 60 (leaf 30 x 60)    open 0|1 (shut), brick true (open: on the sill), t        no hold
//   mat      TOP-LEFT of the mat       85 x 185 (quad: st.quad [TL,TR,BR,BL] px)  seed                                          no hold
//   cupboard bottom centre             90 x 110 high, top vessels        top true (basket + lidded pot)                              no hold
//   plate / cobs / beadHang   centre / cord anchor / top centre   O40 / 5 x 18 each / 18 x 52                                     no hold
//   print    heel centre               11 x 9, stride 22 / 34            rot deg (0 = toes right), drops 2-3, wet 0..1             never a child's foot
//   dent     centre                    30 x 22, 5-6 deep                 wet 0..1 (spreads), n 1|2                                    no hold
//   girlBed / gogoBed  = side view: FOOT leg centre at the floor, foot LEFT, head RIGHT; st { legs [u..] (0, 190/195), bricksOut, blanket 'mound'|'flat'|'none', pillow [u0, u1], ... } -> {back, front}
// Every flat shape: hand-cut edge (LK.wob), 1-2 tone patches clipped inside, ink 3 px enclosed / 2 px creases.
import * as LK from "./legend-tokoloshe-look.mjs";
import { W, H, n, lerp, clamp, hash, mix } from "./legend-tokoloshe-look.mjs";
const M = LK.M;
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `ts${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 3, per = 70) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-80, Math.min(...xs)), Math.max(-80, Math.min(...ys)), Math.min(W + 80, Math.max(...xs)), Math.min(H + 80, Math.max(...ys))]; };
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.06, rot = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; });
const blobD = (pts) => LK.smoothPath(pts, true, 0.5);
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const px = (k, u, min = 1.5) => Math.max(min, u * k);
const bil = (q, u, v) => { const t = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], b = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(t[0], b[0], v), lerp(t[1], b[1], v)]; };
const line = (pts, col, w, a = 1) => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const dot = (x, y, r, col, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="${a}"/>`;
const wobPts = (pts, seed, amp, per) => cut(pts, seed, amp, per);
// a painted form: hand-cut outline, base fill, hard tone patches clipped inside, ink
function shape(pts, fill, tone, line_, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 3, o.per ?? 70), d = o.smooth ? blobD(q) : D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}/><g clip-path="url(#${cid})">`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 2, o.pa ?? 0.55);
  s += (o.in ?? "") + "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 3, seed, 0.25, line_ ?? M.ink);
  return s;
}
const clipG = (d, inner) => { const id = uid("g"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const FILT = `<filter id="tsb13" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="13"/></filter><filter id="tsb16" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>`;
const pool = (x, y, rx, ry, a, f = "tsb13", col = M.lampPool) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${col}" opacity="${n(a)}" filter="url(#${f})" style="mix-blend-mode:screen"/>`;
const POOLA = { NIGHT: 0.26, MOON: 0.26, LAMP: 0.34, DARK: 0.3, RELIEF: 0.38 };
// seeded dotted row along a bilinear quad edge (v fixed)
const dotRow = (q, v, pitchPx, r, col, a = 1, wave = 0, seed = 1) => {
  const A = bil(q, 0, v), B = bil(q, 1, v), len = Math.hypot(B[0] - A[0], B[1] - A[1]), cnt = Math.max(2, Math.round(len / pitchPx)); let s = "";
  for (let i = 0; i <= cnt; i++) { const u = i / cnt, p = bil(q, u, v + Math.sin(u * 14 + seed) * wave); s += dot(p[0], p[1], r, col, a); }
  return s;
};

// ---------------------------------------------------------------- the blanket patterns (inside a clip), quad q = [TL, TR, BR, BL] in screen px, u along the bed
function blanketGirl(q, k, seed) {
  let s = LK.patches(bbox(q), [M.blanketGT, M.blanketG], seed, 3, 0.5);
  const len = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  [[0.14, 0.27], [0.36, 0.66], [0.75, 0.86]].forEach(([a, b], i) => {
    const top = [], bot = [];
    for (let j = 0; j <= 24; j++) { const u = j / 24, w = Math.sin(u * 9 + seed + i * 2) * 0.025; top.push(bil(q, u, a + w)); bot.push(bil(q, u, b + w)); }
    s += `<path d="${D(top.concat(bot.reverse()))}" fill="${M.blanketGNavy}"/>`;
    const r = Math.max(1.6, 0.33 * k), pitch = Math.max(5, 2 * k);
    s += dotRow(q, a, pitch, r, M.blanketGGold, 0.95, 0.025, seed + i * 2) + dotRow(q, b, pitch, r, M.blanketGGold, 0.95, 0.025, seed + i * 2);
  });
  const nd = Math.max(3, Math.min(12, Math.round(len / (6 * k)))), du = (1.85 * k) / Math.max(1, len), dv = 0.1;
  for (let i = 0; i < nd; i++) { const u = (i + 0.5) / nd; s += `<path d="${D([bil(q, u - du, 0.51), bil(q, u, 0.51 - dv), bil(q, u + du, 0.51), bil(q, u, 0.51 + dv)])}" fill="${M.blanketGGold}"/><path d="${D([bil(q, u - du * 0.5, 0.51), bil(q, u, 0.51 - dv * 0.5), bil(q, u + du * 0.5, 0.51), bil(q, u, 0.51 + dv * 0.5)])}" fill="${M.blanketGNavy}"/>`; }
  return s;
}
function blanketGogo(q, k, seed) {
  let s = LK.patches(bbox(q), [M.blanketOT, M.blanketO], seed, 3, 0.55);
  const len = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), nd = Math.max(3, Math.min(12, Math.round(len / (7 * k)))), du = (4.5 * k) / Math.max(1, len);
  for (let i = 0; i < nd; i++) { const u = (i + 0.5) / nd, d = D([bil(q, u - du, 0.5), bil(q, u, 0.12), bil(q, u + du, 0.5), bil(q, u, 0.88)]); s += `<path d="${d}" fill="none" stroke="${M.blanketOGold}" stroke-width="${n(Math.max(1.6, 0.4 * k))}" stroke-dasharray="${n(Math.max(1.5, 0.4 * k))} ${n(Math.max(3, 1.2 * k))}" stroke-linecap="round"/>`; }
  return s + dotRow(q, 0.93, Math.max(5, 1.4 * k), Math.max(1.5, 0.3 * k), M.blanketOGold, 0.9);
}
// a blanket polygon (px) with its pattern, ink, clipped
function blanketShape(poly, kind, k, seed) {
  const bb = bbox(poly), q = [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]], d = D(poly);
  return `<path d="${d}" fill="${kind === "g" ? M.blanketG : M.blanketO}"/>` + clipG(d, kind === "g" ? blanketGirl(q, k, seed) : blanketGogo(q, k, seed)) + LK.ink(d, 3, seed, 0.25);
}

// ---------------------------------------------------------------- PROPS (local u; origin named in the header)
export const PR = {};
PR.brick = (x, y, k, st = {}) => {
  const pose = st.pose ?? "edge", h = pose === "edge" ? 10.5 : 7.5, seed = st.seed ?? 3, p = (a, b) => [x + a * k, y + b * k], pts = [p(-11, -h), p(11, -h), p(11, 0), p(-11, 0)];
  let inn = `<path d="${D([p(-11, -h), p(11, -h), p(11, -h + 1.1), p(-11, -h + 1.1)])}" fill="${M.brickTop}"/>`;
  if ((st.moon ?? 0) > 0) { const mx = 11 - 22 * st.moon; inn += `<path d="${D([p(mx, -h), p(11, -h), p(11, 0), p(mx - 2, 0)])}" fill="${M.brickMoon}" opacity=".85"/><path d="${D([p(mx + 1, -h), p(mx + 2.4, -h), p(mx, 0), p(mx - 2, 0)])}" fill="${M.brickMoonT}" opacity=".7"/>`; }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) inn += dot(x + (-8.25 + c * 5.5 + jit(seed + r * 4 + c, 0.5)) * k, y + (-h + 3.2 + r * (h - 3.4) / 2.6) * k, px(k, 0.28, 1.6), M.brickT, 0.9);
  return shape(pts, M.brick, M.brickT, M.ink, seed, { raw: false, amp: Math.min(2.5, 0.25 * k), ink: px(k, 0.3, 2.5), in: inn, np: 2 });
};
const flame = (cx, by, h, t, seed) => {
  const sw = Math.sin(t * 9 + seed) * 0.05 + jit(Math.floor(t * 12) + seed, 0.025), w = h * 0.34;
  return [M.flame, M.flameCore].map((c, i) => { const hh = h * (1 - i * 0.38), ww = w * (1 - i * 0.4), tx = cx + sw * hh;
    return `<path d="M${n(tx)},${n(by - hh)} C${n(cx + ww * 0.95)},${n(by - hh * 0.4)} ${n(cx + ww * 0.8)},${n(by)} ${n(cx)},${n(by)} C${n(cx - ww * 0.8)},${n(by)} ${n(cx - ww * 0.95)},${n(by - hh * 0.4)} ${n(tx)},${n(by - hh)}Z" fill="${c}"/>`; }).join("");
};
PR.lamp = (x, y, k, st = {}) => {
  const p = (a, b) => [x + a * k, y + b * k], PL = (arr) => arr.map(([a, b]) => p(a, b)), seed = st.seed ?? 41, close = st.close ?? k >= 18, wick = st.wick ?? "low", fh = (wick === "up" ? 9 : 4) * k, t = st.t ?? 0;
  const gc = close ? [M.glassClose, M.glassCloseT] : [M.glass, M.glassT], ink = px(k, 0.3, 2);
  let s = shape(PL([[-6.5, 0], [6.5, 0], [5.2, -3], [-5.2, -3]]), M.lampIron, M.lampIronT, M.ink, seed, { raw: true, ink, np: 1 });      // foot + oil tank
  s += shape(PL([[-5.8, -3], [5.8, -3], [6.2, -7], [-6.2, -7]]), M.lampIronT, M.lampIron, M.ink, seed + 1, { raw: true, ink, np: 1 });
  s += `<ellipse cx="${n(x + 7.7 * k)}" cy="${n(y - 5 * k)}" rx="${n(1.6 * k)}" ry="${n(1.6 * k)}" fill="${M.lampIron}" stroke="${M.ink}" stroke-width="${n(ink)}"/>`;  // wick wheel
  s += shape(PL([[-3.4, -7], [3.4, -7], [5.9, -12], [6, -19], [4.4, -25], [-4.4, -25], [-6, -19], [-5.9, -12]]), gc[1], gc[0], M.ink, seed + 2, { raw: true, smooth: true, ink, np: 0, alpha: 0.96,       // glass: mostly the deep amber, never brighter than the hand
    in: `<path d="${blobD(ell(x, y - 14 * k, 3.4 * k + fh * 0.25, 5.4 * k, seed + 3, 14, 0.04))}" fill="${gc[0]}" opacity="${wick === "up" ? 0.6 : 0.38}"/>` });
  s += flame(x, y - 8.2 * k, fh, t, seed) + line(PL([[-2.4, -7.2], [2.4, -7.2]]), M.lampIron, px(k, 0.6, 2.5));
  s += shape(PL([[-4.6, -25], [4.6, -25], [3.2, -28], [-3.2, -28]]), M.lampIron, M.lampIronT, M.ink, seed + 4, { raw: true, ink, np: 0 });           // cap
  s += line(PL([[-3.6, -28], [-2.2, -31.4], [2.2, -31.4], [3.6, -28]]), M.lampIron, px(k, 0.6, 2.5)) + line(PL([[-5.7, -8], [-5.6, -22]]), M.lampIron, px(k, 0.5, 2)) + line(PL([[5.7, -8], [5.6, -22]]), M.lampIron, px(k, 0.5, 2));
  return s;
};
PR.crate = (x, y, k, st = {}) => {
  const p = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 7, ink = px(k, 0.3, 2.5); let inn = "";
  for (let i = 1; i < 4; i++) inn += line([p(-22.5, -60 + i * 14), p(22.5, -60 + i * 14)], M.ink, px(k, 0.25, 2), 0.8);
  inn += line([p(-20, -4), p(20, -52)], M.crateT, px(k, 1.8, 3), 0.8);
  for (const [a, b] of [[-19, -57], [19, -57], [-19, -3], [19, -3], [-19, -31], [19, -31], [0, -45], [0, -15]]) inn += dot(...p(a, b), px(k, 0.4, 1.8), M.ink, 0.85);
  let s = shape([p(-22.5, -60), p(22.5, -60), p(22.5, 0), p(-22.5, 0)], M.crate, M.crateT, M.ink, seed, { ink, in: inn, np: 3 });
  s += shape([p(-24, -63), p(24, -63), p(24, -60), p(-24, -60)], M.crateTop, M.crateTopT, M.ink, seed + 1, { raw: true, ink, np: 1 });
  if (st.items !== false) {
    s += shape([p(10, -63), p(18, -63), p(17.4, -70), p(10.6, -70)], M.stoneMCap, M.stoneMCapT, M.ink, seed + 2, { raw: true, ink: px(k, 0.25, 2), np: 1 }) + `<path d="${D([p(17.4, -69), p(20.4, -68), p(20.4, -64.6), p(17.8, -64.2)], false)}" fill="none" stroke="${M.stoneMCap}" stroke-width="${n(px(k, 0.5, 2))}"/>`;
    s += [-17.5, -13.2].map((cx) => `<ellipse cx="${n(x + cx * k)}" cy="${n(y - 64.8 * k)}" rx="${n(1.9 * k)}" ry="${n(1.9 * k)}" fill="none" stroke="${M.lampIron}" stroke-width="${n(px(k, 0.45, 2))}"/>`).join("") + line([p(-15.4, -64.8), p(-15.3, -64.8)], M.lampIron, px(k, 0.5, 2)) + line([p(-11.4, -64.8), p(-8.6, -63.9)], M.lampIron, px(k, 0.4, 2));
  }
  if (st.lamp !== null) s += PR.lamp(x + 2.5 * k, y - 63 * k, k, { wick: st.lamp ?? "low", t: st.t ?? 0, close: st.close });
  return s;
};
PR.bucket = (x, y, k, st = {}) => {
  const p = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 9, ink = px(k, 0.3, 2.5), lad = st.ladle ?? "hung", rg = st.rings ?? 0; let s = "";
  s += `<path d="M${n(p(-15, -28)[0])},${n(p(-15, -28)[1])} Q${n(x)},${n(y - 48 * k)} ${n(p(15, -28)[0])},${n(p(15, -28)[1])}" fill="none" stroke="${M.lampIron}" stroke-width="${n(px(k, 0.45, 2))}"/>`;     // the bail
  s += shape([p(-15, -28), p(15, -28), p(13, -2), p(11, 0), p(-11, 0), p(-13, -2)], M.enamel, M.enamelT, M.ink, seed, { ink, np: 2, in: `<path d="${D([p(-15, -28), p(15, -28), p(15, -25.6), p(-15, -25.6)])}" fill="${M.enamelRim}"/><path d="${D([p(-12, -2.6), p(12, -2.6), p(11, 0), p(-11, 0)])}" fill="${M.enamelRim}"/>${dot(...p(-8, -17), px(k, 0.5, 2), M.ink)}${dot(...p(9, -9), px(k, 0.4, 2), M.ink)}${dot(...p(5, -22), px(k, 0.3, 1.8), M.ink)}` });
  s += `<ellipse cx="${n(x)}" cy="${n(y - 27.6 * k)}" rx="${n(14.4 * k)}" ry="${n(2.1 * k)}" fill="${M.puddleT}" stroke="${M.enamelRim}" stroke-width="${n(px(k, 0.5, 2))}"/>`;
  for (let i = 0; i < Math.ceil(rg * 3); i++) s += `<ellipse cx="${n(x + 1 * k)}" cy="${n(y - 27.6 * k)}" rx="${n((3 + i * 3.4) * k)}" ry="${n((0.45 + i * 0.5) * k)}" fill="none" stroke="${M.printsRim}" stroke-width="${n(px(k, 0.25, 1.6))}" opacity="${n(0.9 - i * 0.2)}"/>`;
  const bowl = (cx, cy, rot) => { const c = Math.cos(rot), sn = Math.sin(rot), q = (a, b) => [cx + (a * c - b * sn) * k, cy + (a * sn + b * c) * k];
    return line([q(4, 0), q(34, -4)], M.enamelRim, px(k, 0.9, 2.5)) + shape(ell(cx, cy, 4.5 * k, 3.2 * k, seed + 5, 12, 0.03, rot), M.enamel, M.enamelT, M.ink, seed + 6, { raw: true, smooth: true, ink: px(k, 0.28, 2.2), np: 1 }); };
  if (lad === "hung") s += bowl(x - 5 * k, y - 29 * k, -0.5) + line([p(-1, -29), p(20, -39)], M.enamelRim, px(k, 0.9, 2.5), 0);
  if (lad === "pour") {
    const bx = x + 20 * k, by = y - 62 * k; s += bowl(bx, by, 2.5);
    const sx = bx - 4.5 * k, top = by + 3 * k, bot = y - 38 * k;                     // the stream ends 38 u above the floor
    s += line([[sx, top], [sx - 0.3 * k, lerp(top, bot, 0.5)], [sx - 0.1 * k, bot]], M.bead, px(k, 0.7, 2.2), 0.95) + dot(sx - 0.1 * k, bot + 1.6 * k, px(k, 0.45, 2), M.beadT);
  }
  return s;
};
PR.stone = (x, y, k, st = {}) => {
  const p = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 12, morn = st.state === "morning", c = morn ? [M.stoneM, M.stoneMT, M.stoneMGlint] : [M.stone, M.stoneT, M.stoneGlint];
  let s = shape([p(-3.5, -1), p(-2.6, -3.8), p(-0.4, -5.5), p(2.2, -4.9), p(3.5, -2.4), p(3.2, -0.2), p(0.5, 0.2)], c[0], c[1], M.ink, seed, { raw: false, amp: Math.min(1.5, 0.15 * k), smooth: true, ink: px(k, 0.22, 2), np: 1 });
  if (st.glint !== 0) s += `<ellipse cx="${n(x - 0.8 * k)}" cy="${n(y - 4.2 * k)}" rx="${n(Math.max(5, 0.7 * k))}" ry="${n(Math.max(1.6, 0.2 * k))}" fill="${c[2]}"/>`;
  for (let i = 0; i < Math.round((st.wet ?? 0) * 3); i++) s += `<path d="M${n(x + (2.5 + i * 1.8) * k)},${n(y + 0.3 * k)} q${n(0.4 * k)},${n(-1.2 * k)} ${n(0.1 * k)},${n(-1.6 * k)} q${n(-0.5 * k)},${n(0.6 * k)} ${n(-0.1 * k)},${n(1.6 * k)}Z" fill="${M.bead}"/>`;
  return s;
};
PR.print = (x, y, k, st = {}) => {   // 11 x 9 u: heel pad + three toe lobes + claw ticks; toes point to +x at rot 0 (never a child's foot: long slender toes, claws, drip dots)
  const rot = (st.rot ?? 0) * Math.PI / 180, c = Math.cos(rot), sn = Math.sin(rot), q = (a, b) => [x + (a * c - b * sn) * k, y + (a * sn + b * c) * k], seed = st.seed ?? 5, sq = st.squash ?? 1, w = st.wet ?? 1; let s = "";
  const Q = (a, b) => { const r = q(a, b); return [r[0], y + (r[1] - y) * sq]; };
  s += `<path d="${blobD([Q(-5.5, -1.4), Q(-4.2, -3.4), Q(-1.6, -3.2), Q(-0.8, 0), Q(-1.6, 3.2), Q(-4.2, 3.4), Q(-5.5, 1.4)])}" fill="${M.prints}" stroke="${M.printsT}" stroke-width="${n(px(k, 0.2, 1.5))}"/>`;
  [[-3.4, 0.3], [-0.2, 0], [3.2, -0.3]].forEach(([dy, ph], i) => { const a = -3.4 + i * 3.4; s += `<path d="${blobD([Q(-1.2, a * 0.7 - 0.9), Q(2.6, a - 0.7 + ph), Q(5.2, a + ph * 2), Q(2.6, a + 0.9 + ph), Q(-1, a * 0.7 + 1)])}" fill="${M.prints}" stroke="${M.printsT}" stroke-width="${n(px(k, 0.2, 1.5))}"/>` + line([Q(5.2, a + ph * 2), Q(6.4, a + ph * 2 + 0.2)], M.printsT, px(k, 0.4, 1.8)); });
  s += line([Q(-5.5, -1.4), Q(-4.2, -3.4), Q(-1.6, -3.2)], M.printsRim, px(k, 0.2, 1.3), 0.8 * w) + line([Q(-0.2, -5.1), Q(2.6, -4.2), Q(5, -3.2)], M.printsRim, px(k, 0.2, 1.3), 0.8 * w);
  for (let i = 0; i < 3; i++) s += dot(...Q(-2 + i * 2.4 + jit(seed + i, 0.6), 4.7 + jit(seed + i + 4, 0.8)), px(k, 0.28, 1.4), M.bead, 0.9 * w);
  return s;
};
PR.dent = (x, y, k, st = {}) => {    // blanket dent 30 x 22 u, 5-6 deep: shade crescent, wet patch 15 % darker that spreads, creases
  const wet = st.wet ?? 0.5, seed = st.seed ?? 31, nn = st.n ?? 1; let s = "";
  for (let j = 0; j < nn; j++) {
    const cx = x + (j ? 22 * k : 0), cy = y + (j ? 6 * k : 0), sc = (j ? 0.8 : 1);
    s += `<path d="${blobD(ell(cx, cy, 15 * k * sc, 11 * k * sc, seed + j, 16, 0.07))}" fill="${M.blanketGNavy}" opacity=".5"/>`;
    s += `<path d="${blobD(ell(cx + 1.2 * k, cy + 1.8 * k, 13 * k * sc, 8.5 * k * sc, seed + 7 + j, 16, 0.08))}" fill="${M.blanketGT}"/>`;
    s += `<path d="${blobD(ell(cx + 1.5 * k, cy + 2 * k, 11 * k * wet * sc + 2 * k, 7 * k * wet * sc + 1.4 * k, seed + 9 + j, 14, 0.12))}" fill="${M.puddleT}" opacity=".55"/>`;
    s += line([[cx - 13 * k * sc, cy - 3 * k], [cx - 8 * k * sc, cy - 7.5 * k], [cx, cy - 9 * k]], M.ink, px(k, 0.22, 2), 0.7) + line([[cx + 13 * k * sc, cy - 2 * k], [cx + 9 * k * sc, cy - 7 * k]], M.ink, px(k, 0.2, 1.6), 0.6);
    s += dot(cx + 3 * k, cy + 6 * k, px(k, 0.35, 1.8), M.bead, 0.85);
  }
  return s;
};
PR.mat = (x, y, k, st = {}) => {      // grass mat 85 x 185: 65 reeds, 2 dotted rows, 2 raspberry bands. origin top-left; st.quad overrides with 4 screen corners
  const q = st.quad ?? [[x, y], [x + 85 * k, y], [x + 85 * k, y + 185 * k], [x, y + 185 * k]], seed = st.seed ?? 17, d = D(q); let inn = LK.patches(bbox(q), [M.matT, M.mat], seed, 4, 0.5);
  for (let i = 0; i < 65; i++) { const u = (i + 0.5) / 65, a = bil(q, u, 0), b = bil(q, u, 1); inn += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${i % 3 ? M.matT : M.mat}" stroke-width="${n(Math.max(1.2, 0.5 * k))}" opacity="${n(0.5 + 0.4 * hash(seed + i))}"/>`; }
  const wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  [0.16, 0.84].forEach((v) => { const t = [bil(q, 0, v - 0.025), bil(q, 1, v - 0.025), bil(q, 1, v + 0.025), bil(q, 0, v + 0.025)]; inn += `<path d="${D(t)}" fill="${M.matBands}" opacity=".9"/>`; });
  [0.4, 0.62].forEach((v) => { inn += dotRow(q, v, Math.max(6, wide / 14), Math.max(1.5, wide / 140), M.wovenDots, 0.9); });
  return shape(q, M.mat, M.matT, M.ink, seed, { raw: true, ink: 3, in: inn, np: 0 }) + "";
};
PR.cupboard = (x, y, k, st = {}) => {  // 90 wide x 110 high, 7 boards, 12 rivets; basket + lidded pot on top
  const p = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 23; let inn = "";
  for (let i = 1; i < 7; i++) inn += line([p(-45 + i * 90 / 7, -110), p(-45 + i * 90 / 7, 0)], M.ink, 2, 0.75);
  for (let i = 0; i < 12; i++) inn += dot(...p(-40 + (i % 6) * 16, i < 6 ? -102 : -8), Math.max(1.8, 0.45 * k), M.cupboardT);
  let s = shape([p(-45, -110), p(45, -110), p(45, 0), p(-45, 0)], M.cupboard, M.cupboardT, M.ink, seed, { ink: 3, in: inn, np: 3 });
  if (st.top !== false) {
    s += shape([p(-36, -110), p(-6, -110), p(-8, -128), p(-34, -128)], M.woven, M.wovenT, M.ink, seed + 1, { ink: 3, np: 1, in: [0, 1, 2].map((r) => { let z = ""; for (let c = 0; c < 6; c++) z += line([p(-36 + c * 5, -111 - r * 5.6), p(-34 + c * 5 + 2.5, -114 - r * 5.6), p(-34 + c * 5 + 5, -111 - r * 5.6)], M.beadHangBlue, Math.max(1.8, 0.4 * k)); return z; }).join("") });
    s += shape([p(4, -110), p(30, -110), p(36, -118), p(33, -128), p(26, -131), p(22, -135), p(12, -135), p(8, -131), p(1, -128), p(-1, -118)], M.woven, M.wovenT, M.ink, seed + 2, { ink: 3, smooth: true, np: 1, in: [-3, 5, 13, 21].map((a, i) => `<path d="${D([p(9 + a, -122), p(12 + a, -127), p(15 + a, -122), p(12 + a, -117)])}" fill="${M.beadHangBlue}" opacity=".9"/>`).join("") });
  }
  return s;
};
PR.plate = (x, y, k, st = {}) => {    // woven plate O40, four dot rings
  const seed = st.seed ?? 27; let inn = ""; for (let r = 0; r < 4; r++) { const rr = (5 + r * 4.4) * k, cnt = 10 + r * 5; for (let i = 0; i < cnt; i++) { const a = i / cnt * 6.283 + r; inn += dot(x + Math.cos(a) * rr, y + Math.sin(a) * rr * (st.squash ?? 1), Math.max(1.5, 0.35 * k), M.wovenDots, 0.9); } }
  return shape(ell(x, y, 20 * k, 20 * k * (st.squash ?? 1), seed, 20, 0.02), M.woven, M.wovenT, M.ink, seed, { raw: true, smooth: true, ink: 3, in: inn, np: 2 });
};
PR.cobs = (x, y, k, st = {}) => {     // cord from a rafter + 5 cobs 5 x 18
  let s = line([[x - 18 * k, y], [x + 18 * k, y + 0.8 * k]], M.thatchT, Math.max(2, 0.3 * k));
  for (let i = 0; i < 5; i++) { const cx = x + (-16 + i * 8) * k, h = 18 * k * (0.92 + 0.12 * hash(i + 5)); s += line([[cx, y], [cx, y + 3 * k]], M.thatchT, 2) + shape(ell(cx, y + 3 * k + h / 2, 2.5 * k, h / 2, 40 + i, 10, 0.05), M.cobs, M.thatchT, M.ink, 40 + i, { raw: true, smooth: true, ink: Math.max(2, 0.25 * k), np: 1, in: line([[cx - 1 * k, y + 5 * k], [cx - 1 * k, y + 3 * k + h]], M.thatchT, Math.max(1.5, 0.3 * k), 0.5) }); }
  return s;
};
PR.beadHang = (x, y, k, st = {}) => {  // 18 x 52 u, 7 columns of dots, fringe
  const cols = [M.beadHang, M.beadHangRed, M.beadHangWhite, M.beadHangBlue, M.beadHang, M.beadHangRed, M.beadHang], r = Math.max(2, 0.7 * k); let s = line([[x - 9 * k, y], [x + 9 * k, y]], M.lampIron, Math.max(2.5, 0.5 * k));
  for (let c = 0; c < 7; c++) for (let i = 0; i < 20; i++) { const cc = (i % 8 > 2 && i % 8 < 6 && c > 1 && c < 5) ? cols[(c + i) % 4] : cols[c]; s += dot(x + (-7.7 + c * 2.57) * k, y + (1.4 + i * 2.1) * k, r, cc, 0.95); }
  return s;
};
PR.window = (x, y, k, st = {}) => {    // origin = centre of the sill; opening 60 x 60; seen from inside
  const p = (a, b) => [x + a * k, y + b * k], seed = st.seed ?? 33, open = st.open ?? 0, ink = px(k, 0.3, 2.5); let s = "";
  s += shape([p(-34, 4), p(34, 4), p(34, -64), p(-34, -64)], M.wallT, M.wall, M.ink, seed, { raw: true, ink, np: 1 });                         // reveal (wall thickness)
  if (open) {
    s += `<path d="${D([p(-30, -60), p(30, -60), p(30, 0), p(-30, 0)])}" fill="${M.sky}"/><path d="${D([p(-30, -30), p(30, -30), p(30, 0), p(-30, 0)])}" fill="${M.skyT}"/>`;
    s += `<path d="${blobD(ell(x + 9 * k, y - 38 * k, 5.2 * k, 5.2 * k, seed + 1, 18, 0.015))}" fill="${M.moonDisc}"/><path d="${blobD(ell(x + 10 * k, y - 37 * k, 3.6 * k, 3.6 * k, seed + 2, 14, 0.02))}" fill="${M.moonDiscT}" opacity=".6"/>`;
    s += `<path d="${D([p(-30, -12), p(-20, -15), p(-8, -10), p(2, -13), p(14, -9), p(30, -12), p(30, 0), p(-30, 0)])}" fill="${M.bush}"/>`;
    for (let i = 0; i < 3; i++) s += `<path d="M${n(x + (-14 + i * 9) * k)},${n(y)} Q${n(x + (-14 + i * 9 + jit(seed + i, 2)) * k)},${n(y - 5 * k)} ${n(x + (-14 + i * 9 + 1) * k)},${n(y - 9 * k)}" stroke="${M.reedsNight}" stroke-width="${n(Math.max(2, 0.5 * k))}" fill="none" stroke-linecap="round"/><path d="M${n(x + (-14 + i * 9 + 1) * k)},${n(y - 9 * k)} l0,${n(-1.3 * k)}" stroke="${M.moonCut}" stroke-width="${n(Math.max(1.5, 0.3 * k))}" stroke-linecap="round"/>`;
    for (const sg of [-1, 1]) s += shape([p(sg * 30, -60), p(sg * 34, -64), p(sg * 34, 4), p(sg * 30, 0)], M.window, M.windowT, M.ink, seed + 3 + sg, { raw: true, ink, np: 1, alpha: 1 });   // leaves swung in: foreshortened slabs
    if (st.brick !== false) s += PR.brick(x, y, k, { pose: "flat", moon: 0.4, seed: seed + 5 });
  } else {
    s += `<path d="${D([p(-30, -60), p(30, -60), p(30, 0), p(-30, 0)])}" fill="${M.skyT}"/>`;
    for (const sg of [-1, 1]) {
      const x0 = sg < 0 ? -30 : 0; let inn = "";
      for (let i = 1; i < 3; i++) inn += `<path d="M${n(p(x0 + i * 10, -60)[0])},${n(p(0, -60)[1])} v${n(60 * k)}" stroke="${M.ink}" stroke-width="${n(px(k, 0.4, 2))}"/>`;
      inn += line([p(x0 + 2, -4), p(x0 + 28, -56)], M.windowT, px(k, 2.2, 3)) + line([p(x0 + 2, -4), p(x0 + 28, -56)], M.ink, px(k, 0.3, 2), 0.7);
      s += shape([p(x0, -60), p(x0 + 30, -60), p(x0 + 30, 0), p(x0, 0)], M.window, M.windowT, M.ink, seed + 7 + sg, { raw: true, ink, in: inn, np: 2 });
    }
    s += `<path d="${D([p(-0.4, -60), p(0.4, -60), p(0.4, 0), p(-0.4, 0)])}" fill="${M.moonCut}" opacity=".6"/>`;
  }
  return s;
};
// bricks, beds ---------------------------------------------------------------
// bedSide(o): o { x (foot leg centre px), fy (floor y px), k, who 'girl'|'gogo', legs [u..], tall [bool..], bricksOut 0|1|2, blanket 'mound'|'flat'|'none', blanketU [u0, u1], pillow [u0, u1], railTo px, mattTo px,
//   mattFrom u, moon 0..1 (right leg's brick lit), seed } -> { back, front, A { top, railTop, hem, dropPx } }
export function bedSide(o) {
  const G = o.who !== "gogo", k = o.k, X = (u) => o.x + u * k, Yh = (h) => o.fy - h * k, seed = o.seed ?? 5;
  const top = G ? 84 : 96, mt = G ? 14 : 20, railTop = top - mt - 4, legs = o.legs ?? [0, G ? 190 : 195], hem = G ? 76 : 88, tall = o.tall ?? legs.map(() => true), footR = G ? 104 : 115, headR = G ? 124 : 140;
  const C = G ? [M.ironG, M.ironGT] : [M.ironO, M.ironOT], out = o.bricksOut ?? 0, drop = out ? (G ? 10.5 : out * 10.5) : 0, last = legs.length - 1, ink = px(k, 0.3, 2.5);
  const ang = drop ? -Math.atan2(drop * k, (legs[last] - legs[0]) * k) * 180 / Math.PI : 0, pv = [X(legs[last]), Yh(21)], rot = (s) => ang ? `<g transform="rotate(${n(ang)} ${n(pv[0])} ${n(pv[1])})">${s}</g>` : s;
  let bricks = "", back = "", front = "";
  legs.forEach((lu, i) => {                                                    // two courses under every leg (21 u); the foot leg loses `out` of them
    const courses = i === 0 ? 2 - out : 2;
    for (let c = 0; c < courses; c++) bricks += PR.brick(X(lu), o.fy - c * 10.5 * k, k, { pose: "edge", moon: i === last && o.moon ? o.moon : 0, seed: seed + c + i * 3 });
    if (i === 0 && out) bricks += PR.brick(X(lu) + (o.looseAt ?? 16) * k + (out - 1) * 0 * k, o.fy, k, { pose: "flat", seed: seed + 11 }) + (out === 2 ? PR.brick(X(lu) + (o.looseAt ?? 16) * k + 24 * k, o.fy, k, { pose: "flat", seed: seed + 12 }) : "");
    if (i === 0 && courses === 0) bricks += shape(rect(X(lu) - 5 * k, o.fy - 2 * k, X(lu) + 5 * k, o.fy), C[0], C[1], M.ink, seed + 20, { raw: true, ink, np: 0 });
  });
  // springs + mattress (+ pillow) = back
  const mx0 = X(o.mattFrom ?? legs[0] - 3), mx1 = o.mattTo ?? X(legs[last] + 3), sy0 = Yh(railTop), sy1 = Yh(railTop + 4); let sp = [];
  for (let x = mx0; x < mx1; x += 1.6 * k) { sp.push([x, sy0], [x + 0.8 * k, sy1]); if (x > W + 100) break; }
  back += line(sp, C[1], px(k, 0.4, 1.8)) + `<path d="${D(rect(mx0, sy1, mx1, Yh(top - mt)))}" fill="${M.underBed}" opacity=".5"/>`;
  const mc = G ? [M.mattress, M.mattressT] : [M.mattress, M.mattressT]; let md = "";
  for (let x = mx0 + 1 * k; x < Math.min(mx1, W + 40); x += 1.7 * k) md += dot(x, Yh(top - mt * 0.3), px(k, 0.3, 1.5), M.mattressDots) + dot(x + 0.85 * k, Yh(top - mt * 0.7), px(k, 0.3, 1.5), M.mattressDots);
  back += shape(rect(mx0, Yh(top), mx1, Yh(top - mt)), mc[0], mc[1], M.ink, seed + 30, { raw: true, ink, in: md + `<path d="${D(rect(mx0, Yh(top - mt + 3), mx1, Yh(top - mt)))}" fill="${mc[1]}" opacity=".75"/>`, np: 1 });
  const pl = o.pillow ?? [legs[last] - 38, legs[last] - 4];
  if (pl && G !== null && pl[1] > pl[0]) {
    const pc = G ? [M.mattress, M.mattressT] : [M.pillowO, M.pillowOT]; let pd = "";
    for (let x = X(pl[0]) + 2 * k; x < Math.min(X(pl[1]), W + 40); x += 1.9 * k) pd += dot(x, Yh(top + 4.5), px(k, 0.3, 1.5), G ? M.mattressDots : M.pillowODots);
    back += shape([[X(pl[0]), Yh(top)], [X(pl[0] + 2), Yh(top + 8)], [X((pl[0] + pl[1]) / 2), Yh(top + 12)], [X(pl[1] - 2), Yh(top + 8)], [X(pl[1]), Yh(top)]], pc[0], pc[1], M.ink, seed + 31, { smooth: false, ink, in: pd, np: 2 });
  }
  // blanket (front)
  const bk = o.blanket ?? (G ? "mound" : "flat");
  if (bk !== "none") {
    const [u0, u1] = o.blanketU ?? (bk === "mound" ? [-30, 62] : [legs[0] - 30, legs[last] - 30]); let c = [];
    if (G && bk === "mound") c = [[u0, 90], [-16, 99], [0, 106], [10, 109], [22, 110.5], [34, 109], [45, 108], [54, 102], [58, 95], [u1, 88]]; else c = [[u0, G ? top + 2 : top + 2], [(u0 + u1) / 2, top + (G ? 3 : 8)], [u1, top + 2]];
    const poly = c.map(([u, h]) => [X(u), Yh(h)]); for (let i = 8; i >= 0; i--) { const u = lerp(u0, u1, i / 8); poly.push([X(u), Yh(hem + jit(seed + i * 5, 0.7) + (i % 2 ? -0.7 : 0.4))]); }
    front += blanketShape(poly, G ? "g" : "o", k, seed + 40);
    if (!G) for (let i = 0; i < 12; i++) { const tu = lerp(u0 + 3, u1 - 3, (i + 0.5) / 12); front += `<path d="${D(rect(X(tu) - 0.5 * k, Yh(hem + 0.4), X(tu) + 0.5 * k, Yh(hem - 4)))}" fill="${M.blanketOTassel}"/>`; }
    if (G && o.darn !== false) { const dc = X(o.darnAt ?? 8), dy = Yh(top - 0.5); front += `<path d="${D(rect(dc - 3 * k, dy - 3.2 * k, dc + 3 * k, dy + 2.2 * k))}" fill="${M.mattressDots}" stroke="${M.ink}" stroke-width="${n(px(k, 0.2, 1.5))}"/>` + [[-1.6, -1.4], [1.6, -1.4], [0, 0.4]].map(([a, b]) => `<circle cx="${n(dc + a * k)}" cy="${n(dy + b * k)}" r="${n(px(k, 0.5, 1.5))}" fill="none" stroke="${M.beadHangWhite}" stroke-width="${n(px(k, 0.15, 1))}"/>`).join("") + `<path d="${D(rect(dc - 3.4 * k, dy - 3.6 * k, dc + 3.4 * k, dy + 2.6 * k))}" fill="none" stroke="${M.blanketGGold}" stroke-width="${n(px(k, 0.14, 1))}" stroke-dasharray="${n(px(k, 0.5, 2))} ${n(px(k, 0.5, 2))}"/>`; }
  }
  // rail + posts + joints (front)
  const rx0 = X(legs[0]) - 2.5 * k, rx1 = o.railTo ?? X(legs[last]) + 2.5 * k;
  front += shape(rect(rx0, Yh(railTop), rx1, Yh(railTop - 7)), C[0], C[1], M.ink, seed + 50, { raw: true, ink, np: 1, in: `<path d="${D(rect(rx0, Yh(railTop), rx1, Yh(railTop - 1.4)))}" fill="${M.brickMoon}" opacity=".45"/>` });
  legs.forEach((lu, i) => {
    const h = i === 0 ? (tall[0] ? footR : railTop + 1) : i === last ? (tall[i] ? headR : railTop + 1) : railTop + 1, x = X(lu), fin = !G && tall[i] && (i === 0 || i === last);
    front += shape(rect(x - 2.5 * k, Yh(h), x + 2.5 * k, Yh(21)), C[0], C[1], M.ink, seed + 60 + i, { raw: true, ink, np: 1, in: `<path d="${D(rect(x - 2.5 * k, Yh(h), x - 1.2 * k, Yh(21)))}" fill="${M.brickMoon}" opacity=".35"/>` });
    front += `<ellipse cx="${n(x)}" cy="${n(Yh(h))}" rx="${n(3.4 * k)}" ry="${n(3.4 * k)}" fill="${fin ? M.ironOFinial : C[0]}" stroke="${M.ink}" stroke-width="${n(ink)}"/>`;
    front += `<ellipse cx="${n(x)}" cy="${n(Yh(railTop - 3.5))}" rx="${n(3.4 * k)}" ry="${n(4.6 * k)}" fill="${C[0]}" stroke="${M.ink}" stroke-width="${n(ink)}"/>`;
  });
  return { back: bricks + rot(back), front: rot(front), A: { top: Yh(top), railTop: Yh(railTop), railBot: Yh(railTop - 7), hem: Yh(hem), dropPx: drop * k } };
}
PR.girlBed = (x, y, k, st = {}) => { const r = bedSide({ ...st, x, fy: y, k, who: "girl" }); return r.back + r.front; };
PR.gogoBed = (x, y, k, st = {}) => { const r = bedSide({ ...st, x, fy: y, k, who: "gogo" }); return r.back + r.front; };
export const prop = (kind, x, y, k, st = {}) => PR[kind](x, y, k, st);

// ================================================================ ROUND 2a: room helpers + layers/view (FRAME0, UNDER, LEGS, MOUTH)
const rectD = (b) => D(rect(b[0], b[1], b[2], b[3]));
const lite = (a, b, t) => mix(a, b, t);            // a tone between two M colours (never a literal hex)
// finger-smoothed plaster: base, tone patches, curved finger strokes, hairline cracks (opts: base tone n np pa cracks [[x,y,len]..])
export function plaster(box, seed, o = {}) {
  const [x0, y0, x1, y1] = box, base = o.base ?? M.wall, tone = o.tone ?? M.wallT, cnt = o.n ?? Math.round((x1 - x0) * (y1 - y0) / 38000) + 18; let s = "";
  s += LK.patches(box, [tone, M.wallMoon, base, lite(base, M.wallWarm, 0.3)], seed, o.np ?? 5, o.pa ?? 0.4);
  for (let i = 0; i < cnt; i++) {
    const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = 70 + 130 * hash(seed + i * 3 + 2), bend = jit(seed + i * 5, 45), w = 8 + 9 * hash(seed + i * 7);
    s += `<path d="M${n(x)},${n(y)} q${n(L * 0.5)},${n(bend)} ${n(L)},${n(bend * 0.3)}" fill="none" stroke="${i % 3 ? tone : lite(base, M.wallWarm, 0.4)}" stroke-width="${n(w)}" stroke-linecap="round" opacity="${n(i % 3 ? 0.3 : 0.2)}"/>`;
  }
  for (const [cx, cy, len] of o.cracks ?? []) { const pts = [[cx, cy]]; for (let j = 1; j <= 5; j++) pts.push([cx + jit(seed + cx + j, 26) * j * 0.5, cy + (len / 5) * j]); s += line(pts, M.ink, 2, 0.5); }
  return clipG(rectD(box), `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${base}"/>` + s);
}
// thatch: straw strokes along a fan, radial poles, dotted tie rings, ragged eave edge on the bottom (box [x0,y0,x1,y1]; o.poles [[xa,ya,xb,yb]], o.rings [y..], o.ragged px)
export function thatch(box, seed, o = {}) {
  const [x0, y0, x1, y1] = box, rg = o.ragged ?? 10, bot = []; for (let x = x1; x >= x0 - 1; x -= 38) bot.push([x, y1 + jit(seed + x * 0.1, rg) + (Math.floor(x / 38) % 2 ? 6 : -4)]);
  const d = D([[x0, y0], [x1, y0], ...bot]); let s = LK.patches(box, [M.thatchT, lite(M.thatch, M.band, 0.3), M.thatch], seed, 6, 0.45);
  const cnt = Math.round((x1 - x0) * (y1 - y0) / 450);
  for (let i = 0; i < cnt; i++) { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = 36 + 60 * hash(seed + i * 3 + 2), a = Math.PI / 2 + jit(seed + i * 5, 0.28);
    s += `<path d="M${n(x)},${n(y)} l${n(L * Math.cos(a))},${n(L * Math.sin(a))}" stroke="${i % 2 ? M.thatchT : lite(M.thatch, M.band, 0.35)}" stroke-width="${n(3 + 3.5 * hash(seed + i))}" stroke-linecap="round" opacity="${i % 2 ? 0.75 : 0.7}"/>`; }
  for (const r of o.rings ?? []) { for (let x = x0; x <= x1; x += 26) s += dot(x, r + Math.sin(x * 0.011 + seed) * 12, 4.2, M.band, 0.85); s += line([[x0, r - 11], [x1, r - 11]], M.thatchT, 3, 0.7) + line([[x0, r + 11], [x1, r + 11]], M.thatchT, 3, 0.7); }
  for (const [xa, ya, xb, yb] of o.poles ?? []) s += line([[xa, ya], [xb, yb]], M.ink, 36, 0.9) + line([[xa, ya], [xb, yb]], M.thatchT, 27) + line([[xa - 7, ya], [xb - 7, yb]], lite(M.thatch, M.band, 0.3), 6, 0.8);
  return `<path d="${d}" fill="${M.thatch}"/>` + clipG(d, s) + LK.ink(D(bot, false), 3, seed, 0.3);
}
// painted band: wall-dark ground, chevron zigzag in band + raspberry accents, two dotted rows, ink edges
export function band(box, seed) {
  const [x0, y0, x1, y1] = box, h = y1 - y0; let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${h}" fill="${M.bandT}"/>`;
  const pitch = h * 0.78; for (let x = x0 - pitch; x < x1 + pitch; x += pitch) {
    s += `<path d="${D([[x, y1 - h * 0.18], [x + pitch / 2, y0 + h * 0.3], [x + pitch, y1 - h * 0.18], [x + pitch * 0.82, y1 - h * 0.18], [x + pitch / 2, y0 + h * 0.46], [x + pitch * 0.18, y1 - h * 0.18]])}" fill="${M.band}"/>`;
    s += `<path d="${D([[x + pitch / 2, y0 + h * 0.52], [x + pitch * 0.58, y0 + h * 0.66], [x + pitch / 2, y0 + h * 0.8], [x + pitch * 0.42, y0 + h * 0.66]])}" fill="${M.matBands}"/>`; }
  for (const yy of [y0 + h * 0.1, y1 - h * 0.07]) for (let x = x0 + 8; x < x1; x += 24) s += dot(x, yy + Math.sin(x * 0.02 + seed) * 2, 4, M.band, 0.95);
  return clipG(rectD(box), s) + line([[x0, y0], [x1, y0 + jit(seed, 3)]], M.ink, 3) + line([[x0, y1], [x1, y1 + jit(seed + 1, 3)]], M.ink, 3);
}
// earth floor: polished dung-and-earth, tone patches, 4 angular seams, swept arcs
export function earth(box, seed, o = {}) {
  const [x0, y0, x1, y1] = box; let s = LK.patches(box, [M.earthT, lite(M.earth, M.wallMoon, 0.28), lite(M.earth, M.wallMoon, 0.14)], seed, o.np ?? 6, o.pa ?? 0.5);
  for (let i = 0; i < (o.arcs ?? 9); i++) { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = 120 + 220 * hash(seed + i * 3 + 2);
    s += `<path d="M${n(x)},${n(y)} q${n(L * 0.5)},${n(-30 - 40 * hash(seed + i))} ${n(L)},${n(jit(seed + i * 5, 14))}" fill="none" stroke="${lite(M.earth, M.wallMoon, 0.4)}" stroke-width="${n(6 + 6 * hash(seed + i * 7))}" stroke-linecap="round" opacity=".32"/>`; }
  for (let i = 0; i < (o.seams ?? 4); i++) { let x = lerp(x0, x1, hash(seed + 50 + i * 3)), y = lerp(y0, y1, hash(seed + 51 + i * 3)); const pts = [[x, y]];
    for (let j = 0; j < 4; j++) { x += jit(seed + 60 + i * 9 + j, 140); y += 60 + 90 * hash(seed + 70 + i * 9 + j); pts.push([x, y]); } s += line(pts, M.ink, 3, 0.75) + line(pts.map(([a, b]) => [a + 3, b + 3]), lite(M.earth, M.wallMoon, 0.5), 2, 0.4); }
  return clipG(rectD(box), `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${M.earth}"/>` + s);
}
// the dark under a bed, lifted off near-black with plaster / earth patches (never below ~12 % L)
export function underDark(box, seed, o = {}) {
  const [x0, y0, x1, y1] = box, base = lite(M.underBed, M.wallT, o.lift ?? 0.5); let s = LK.patches(box, [lite(M.underBed, M.wall, 0.55), M.underBedT, lite(M.underBed, M.wallMoon, 0.5)], seed, o.np ?? 7, o.pa ?? 0.55);
  for (let i = 0; i < 16; i++) { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = 80 + 120 * hash(seed + i * 3 + 2);
    s += `<path d="M${n(x)},${n(y)} q${n(L * 0.5)},${n(jit(seed + i, 30))} ${n(L)},${n(jit(seed + i + 1, 12))}" fill="none" stroke="${lite(M.wallT, M.wallMoon, 0.5)}" stroke-width="${n(8 + 8 * hash(seed + i * 7))}" stroke-linecap="round" opacity=".3"/>`; }
  return clipG(rectD(box), `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${base}"/>` + s);
}
// a SOFT shaft / slash / slot / bar of moon (Fable 2, 4 Dec: alpha capped at MOON_MAX = 12 %, blurred edge, no hard rim; screen blend). Wrapped in <g class="mshaft">
// so layers(name, { split: true }) can hand it back as `moon`, drawn BEHIND the people and the creature (back + moon + people + front + light).
export const MOON_MAX = 0.12, MOON_AMB = 0.10;
export function moonPoly(pts, a, seed = 1) {
  const q = cut(pts, seed, 3, 90), d = D(q), al = Math.min(a, MOON_MAX);
  let A2 = 0, cx = 0, cy = 0; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], c = x0 * y1 - x1 * y0; A2 += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c; }
  const ar = Math.abs(A2) / 2, pool = ar > 1 ? LK.lightBlobs(cx / (3 * A2), cy / (3 * A2), [0.55, 0.38, 0.22].map((f) => f * Math.sqrt(ar) * 0.8), M.moon, [0.1, 0.09, 0.08].map((f) => f * a / 0.5), seed + 7, 0.8) : "";
  return `<g class="mshaft" style="mix-blend-mode:screen;filter:blur(14px)">${pool}<path d="${d}" fill="${M.moon}" opacity="${n(al)}"/><path d="${d}" fill="none" stroke="${M.moonCut}" stroke-width="10" stroke-linejoin="round" opacity="${n(al * 0.7)}"/></g>`;
}
// layers() helper: pull the moon shafts out of a light string
export const splitMoon = (light) => { const m = []; const rest = light.replace(/<g class="mshaft"[^>]*>[\s\S]*?<\/g>/g, (x) => { m.push(x); return ""; }); return { rest, moon: m.join("") }; };
const barPolys = (sx, sy, dx, dy, w, len, gap, count) => { const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px_ = -uy, py = ux; return Array.from({ length: count }, (_, i) => { const cx = sx + px_ * gap * i, cy = sy + py * gap * i; return [[cx - px_ * w / 2, cy - py * w / 2], [cx + px_ * w / 2, cy + py * w / 2], [cx + px_ * w / 2 + ux * len, cy + py * w / 2 + uy * len], [cx - px_ * w / 2 + ux * len, cy - py * w / 2 + uy * len]]; }); };
// a wet puddle: cold body, lower tone, rim + glint in the moon colours
export function puddle(cx, cy, rx, ry, seed = 1) {
  const o = ell(cx, cy, rx, ry, seed, 18, 0.08), d = blobD(o);
  return `<path d="${d}" fill="${M.puddle}"/>` + clipG(d, `<path d="${blobD(ell(cx + rx * 0.08, cy + ry * 0.32, rx * 0.9, ry * 0.68, seed + 4, 16, 0.08))}" fill="${M.puddleT}"/>`) +
    `<path d="M${n(cx - rx * 0.82)},${n(cy - ry * 0.25)} Q${n(cx - rx * 0.45)},${n(cy - ry * 0.85)} ${n(cx + rx * 0.2)},${n(cy - ry * 0.8)}" fill="none" stroke="${M.printsRim}" stroke-width="${n(Math.max(2.5, ry * 0.09))}" stroke-linecap="round"/>` +
    line([[cx + rx * 0.1, cy - ry * 0.3], [cx + rx * 0.5, cy - ry * 0.25]], M.moonCut, Math.max(2.5, ry * 0.07), 0.7) + LK.ink(d, 2, seed, 0.3);
}
const lampLight = (x, y, sc, a, seed) => LK.lightBlobs(x, y, [380 * sc, 250 * sc, 140 * sc], M.lampPool, [a * 0.4, a * 0.35, a * 0.3], seed, 0.85);
const zoom = (s, crop) => crop ? `<g transform="scale(${n(W / (crop[2] - crop[0]))}) translate(${n(-crop[0])} ${n(-crop[1])})">${s}</g>` : s;
const poolA = (state, o) => o.pool ?? POOLA[state] ?? 0.26;
const moonFor = (state, polys, bars, o = {}) => (state === "NIGHT" || state === "DARK" ? bars.map((b, i) => moonPoly(b, o.barA ?? 0.35, 90 + i)).join("") : polys.map((p, i) => moonPoly(p, o.slotA ?? (state === "LAMP" ? 0.35 : 0.5), 80 + i)).join(""));

// ---------------------------------------------------------------- the views.  each returns { back, front, light, A }
const VIEWS = {};
VIEWS.FRAME0 = (o) => {   // DESIGN-SETS 3 FRAME0 = Sol look-2: bed k 9.3, floor y 1676, foot post x 125, legs [0, 170] (head end off-frame right), mattress top 895, rail 1062-1127
  const k = 9.3, fy = 1676, st = o.state, t = o.t ?? 0; let back = "", light = "";
  back += thatch([-20, -20, W + 20, 176], 3, { ragged: 9, rings: [70, 128], poles: [[-30, 0, 60, 330], [W + 30, 0, W - 70, 330]] });
  back += `<rect x="0" y="176" width="${W}" height="12" fill="${M.ink}"/>` + band([0, 188, W, 312], 5);
  back += plaster([0, 312, W, 1400], 7, { cracks: [[40, 700, 160], [1010, 1000, 120]], n: 52 });
  back += `<circle cx="172" cy="520" r="290" fill="${M.wallWarm}" opacity=".5"/><circle cx="172" cy="520" r="205" fill="${M.wallWarm}" opacity=".3"/>`;                              // the lamp's hard halo on the plaster
  back += earth([0, 1400, W, H], 11, { arcs: 11 });
  back += `<path d="${D(cut([[-10, 1396], [W + 10, 1392], [W + 10, 1412], [-10, 1416]], 5, 2, 120))}" fill="${M.underBedT}" opacity=".55"/>`;
  back += PR.beadHang(368, 345, 5.3, {}) + PR.cupboard(783, 985, 4.6, {}) + PR.crate(155, 1051, 7, { lamp: o.wick === "up" ? "up" : "low", t, close: false });
  back += underDark([0, 1127, W, 1470], 13, { lift: 0.55 });
  back += PR.mat(0, 0, 1, { quad: [[1010, 1690], [1250, 1632], [1250, 2010], [430, 2010]], seed: 17 });
  back += [[260, 1780, 120, 26], [430, 1810, 66, 15], [150, 1868, 96, 20], [610, 1760, 44, 10]].map(([a, b, c, d], i) => puddle(a, b, c, d, 21 + i * 4)).join("");
  const bed = bedSide({ who: "girl", x: 125, fy, k, legs: [0, 170], bricksOut: o.bricksOut ?? 0, moon: st === "NIGHT" ? 0.6 : 0.5, blanket: "mound", blanketU: [-30, 44], pillow: [88, 122], seed: 5 });
  back += bed.back;
  light += lampLight(172, 520, 1, poolA(st, o), 31) + (st === "LAMP" ? lampLight(172, 520, 1.25, 0.1, 33) : "");
  const slash = [[1080, 1470], [1080, 1640], [720, 1790], [520, 1830], [610, 1740], [880, 1560]];
  light += st === "NIGHT" ? moonPoly(slash, 0.57, 80) + moonPoly(rect(520, 180, W + 10, 189), 0.4, 85) : moonFor(st, [slash], barPolys(1160, 1430, -0.7, 0.7, 52, 900, 150, 2), { slotA: 0.57 });
  return { back, front: bed.front, light, A: { mattressTop: 895, rail: [1062, 1127], lampFlame: [172, 520], footBlanketHem: bed.A.hem, arm: [228, 1698] } };
};
VIEWS.UNDER = (o) => {   // k 20, floor y 1560, brick stacks x 130 + 970 (legs [0, 42]), the gap x 350-750 stays free for the eyes
  const k = 20, fy = 1560, st = o.state; let back = "", light = "";
  back += plaster([0, 0, W, 900], 41, { n: 40, cracks: [[20, 420, 110]] });
  back += earth([0, 860, W, H], 43, { arcs: 12, seams: 5 });
  back += underDark([0, 380, W, 880], 47, { lift: 0.64 });
  back += `<path d="${D(cut([[-10, 872], [W + 10, 866], [W + 10, 886], [-10, 892]], 8, 2, 100))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += LK.patches([350, 880, 750, 1500], [lite(M.earth, M.wallMoon, 0.3)], 51, 2, 0.25);
  const bed = bedSide({ who: "girl", x: 130, fy, k, legs: [0, 42], bricksOut: o.bricksOut ?? 0, moon: 0.6, blanket: "flat", blanketU: [-8, 50], pillow: null, mattFrom: -6, mattTo: 1030, railTo: 970 + 2.5 * k, seed: 6 });
  back += bed.back;
  if (o.stone) back += PR.stone(o.stone[0], o.stone[1], o.stone[2] ?? 20, { state: "night" });
  const lampA = poolA(st, o); light += LK.lightBlobs(-120, 1150, [520, 340, 190], M.lampPool, [lampA * 0.4, lampA * 0.35, lampA * 0.3], 55, 1.1);
  light += moonFor(st, [[[900, 880], [1080, 880], [1080, 1560], [700, 1560], [770, 1400], [830, 1150]]], barPolys(1150, 900, -0.5, 0.86, 90, 780, 210, 2));
  return { back, front: bed.front, light, A: { hemTop: 40, rail: [240, 380], gapX: [350, 750], stacks: [130, 970], floor: fy } };
};
VIEWS.LEGS = (o) => {    // k 19, floor y 1800, leg x 540, mattress edge y 204, her SE leg on its bricks (brick out for 6a)
  const k = 19, fy = 1800, st = o.state; let back = "", light = "";
  back += plaster([0, 0, W, 1380], 61, { n: 46, cracks: [[900, 380, 120]] });
  back += `<circle cx="-60" cy="900" r="520" fill="${M.wallWarm}" opacity="${st === "LAMP" ? 0.32 : 0.16}"/>`;
  back += earth([0, 1330, W, H], 63, { arcs: 12 });
  back += `<path d="${D(cut([[-10, 1326], [W + 10, 1322], [W + 10, 1342], [-10, 1346]], 9, 2, 100))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += underDark([560, 680, W, 1336], 65, { lift: 0.64 });
  const bed = bedSide({ who: "girl", x: 540, fy, k, legs: [0, 190], bricksOut: o.bricksOut ?? 0, blanket: "flat", blanketU: [-4, 200], pillow: null, darnAt: -1, seed: 6, looseAt: 18 });
  back += bed.back;
  const lampA = poolA(st, o); light += LK.lightBlobs(-160, 1150, [560, 370, 210], M.lampPool, [lampA * 0.4, lampA * 0.35, lampA * 0.3], 67, 1.1);
  light += moonFor(st, [[[1080, 1480], [1080, 1920], [640, 1920], [700, 1760], [860, 1580]]], barPolys(1180, 1500, -0.6, 0.8, 90, 700, 200, 2));
  return { back, front: bed.front, light, A: { mattressEdge: bed.A.top, hem: bed.A.hem, legX: 540, floor: fy, dropPx: bed.A.dropPx } };
};
VIEWS.MOUTH = (o) => {   // k 25 macro: under-bed dark, her left brick stack, moon rim, puddle (hand 300 px, mouth 380 px wide, pebble 175 px)
  const k = 25, fy = 1700, st = o.state; let back = "", light = "";
  back += plaster([0, 0, W, 830], 81, { n: 36, cracks: [[930, 300, 120]] });
  back += earth([0, 810, W, H], 83, { arcs: 14, seams: 5, pa: 0.6 });
  back += underDark([0, 225, W, 830], 85, { lift: 0.62 });
  back += `<path d="${D(cut([[-10, 816], [W + 10, 810], [W + 10, 832], [-10, 838]], 9, 2, 100))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += puddle(580, 1500, 420, 84, 91) + puddle(880, 1790, 150, 28, 95) + puddle(220, 1840, 110, 20, 97);
  const bed = bedSide({ who: "girl", x: 75, fy, k, legs: [0, 60], blanket: "none", pillow: null, moon: 0.6, seed: 8 });
  back += bed.back;
  const lampA = poolA(st, o); light += LK.lightBlobs(-140, 1100, [560, 370, 210], M.lampPool, [lampA * 0.4, lampA * 0.35, lampA * 0.3], 99, 1.1);
  light += moonPoly([[1080, 960], [1080, 1900], [520, 1900], [610, 1640], [820, 1300]], o.slotA ?? 0.55, 101);
  return { back, front: bed.front, light, A: { railBottom: bed.A.railBot, floor: fy, puddle: [560, 1520, 360, 62] } };
};
// ================================================================ ROUND 2b: a projected camera, the room shell, boxed beds (WIDE, FLOOR, BEDTOP, PILLOW) + BUCKET
const CX = 190, CY = 190, CR = 190;       // the room circle (plan units)
// pinhole camera on plan coords: { x, y, h (eye, u), aim [X, Y], f, y0 (horizon px), cx } -> P(X, Y, Z) = [sx, sy, px per u]
function mkCam(c) {
  const dx = c.aim[0] - c.x, dy = c.aim[1] - c.y, L = Math.hypot(dx, dy), F = [dx / L, dy / L], R = [-F[1], F[0]];
  const P = (X, Y, Z) => { const a = X - c.x, b = Y - c.y, d = Math.max(a * F[0] + b * F[1], 4), l = a * R[0] + b * R[1], s = c.f / d; return [(c.cx ?? 540) + l * s, c.y0 - (Z - c.h) * s, s]; };
  return { ...c, P, S: (X, Y, Z) => P(X, Y, Z).slice(0, 2) };
}
const sh2 = (a, t) => lite(a, M.ink, t);
// a box seen from the camera: only the faces that face it, drawn flat with ink edges. b [x0,x1,y0,y1,z0,z1]; st { top, side, end, bot: [fill, tone], pat(q) -> inner svg for the top, zf(x,y) -> z shift, seed, ink }
function solid(cam, b, st = {}) {
  const [x0, x1, y0, y1, z0, z1] = b, zf = st.zf ?? (() => 0), V = (x, y, z) => cam.S(x, y, z + zf(x, y)), seed = st.seed ?? 3, ink = st.ink ?? 3; let s = "";
  const face = (pts, c, inn) => shape(pts, c[0], c[1], M.ink, seed + Math.round(pts[0][0]), { raw: true, ink, np: 1, in: inn ?? "" });
  const side = st.side ?? st.top, end = st.end ?? [sh2(side[0], 0.18), sh2(side[1], 0.18)];
  if (cam.h < z0) s += face([V(x0, y0, z0), V(x1, y0, z0), V(x1, y1, z0), V(x0, y1, z0)], st.bot ?? end);
  if (cam.y < y0) s += face([V(x0, y0, z1), V(x1, y0, z1), V(x1, y0, z0), V(x0, y0, z0)], end);
  if (cam.x < x0) s += face([V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), V(x0, y0, z0)], side);
  if (cam.x > x1) s += face([V(x1, y1, z1), V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0)], side);
  if (cam.y > y1) s += face([V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0)], end);
  if (cam.h > z1) { const q = [V(x0, y1, z1), V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1)]; s += face(q, st.top, st.pat ? st.pat(q) : ""); }
  return s;
}
const quadD = (cam, pts) => D(pts.map(([X, Y, Z]) => cam.S(X, Y, Z ?? 0)));
const arcPts = (cam, z, a0, a1, step = 3, r = CR) => { const o = []; for (let a = a0; a <= a1 + 1e-6; a += step) { const t = a * Math.PI / 180; o.push(cam.S(CX + r * Math.sin(t), CY - r * Math.cos(t), z)); } return o; };
const ext = (pts, e = 3200) => [[pts[0][0] - e, pts[0][1]], ...pts, [pts[pts.length - 1][0] + e, pts[pts.length - 1][1]]];
// the round room seen from inside: thatch cone, eave gap, wall with painted band, earth floor. returns { back, topY, baseY }
function shell(cam, seed, o = {}) {
  const A0 = o.a0 ?? -150, A1 = o.a1 ?? 150, top = arcPts(cam, 175, A0, A1), base = arcPts(cam, 0, A0, A1), gap = arcPts(cam, 183, A0, A1), apex = cam.S(CX, CY, 400);
  const yAt = (pts, f) => f(...pts.map((p) => p[1])), maxGap = Math.min(1500, yAt(gap, Math.max)), minBase = Math.max(0, yAt(base, Math.min)), maxBase = Math.min(H, yAt(base, Math.max));
  const thatchD = D([...ext(gap), [gap[gap.length - 1][0] + 3200, -3000], [gap[0][0] - 3200, -3000]].reverse().reverse());
  const floorD = D([...ext(base), [base[base.length - 1][0] + 3200, 4000], [base[0][0] - 3200, 4000]]);
  const wallD = D([...ext(top), ...ext(base).reverse()]);
  const gapD = D([...gap, ...top.slice().reverse()]);
  let s = "";
  const poles = []; for (let a = -157.5; a <= 157.5; a += 22.5) { const t = a * Math.PI / 180, e = cam.S(CX + CR * Math.sin(t), CY - CR * Math.cos(t), 183); poles.push([apex[0], apex[1], e[0], e[1]]); }
  s += clipG(thatchD, thatch([0, 0, W, Math.max(300, maxGap + 20)], seed, { ragged: 0, poles }));
  let rings = ""; for (const z of [255, 325]) { const r = CR * (400 - z) / 217; let pts = []; for (let a = -180; a <= 180; a += 6) { const t = a * Math.PI / 180, p = cam.P(CX + r * Math.sin(t), CY - r * Math.cos(t), z); if (p[2] < cam.f / 25) pts.push(p); else if (pts.length > 1) { rings += line(pts, M.thatchT, 5, 0.8); pts.forEach((p2, i) => { if (i % 2 === 0) rings += dot(p2[0], p2[1], 4, M.band, 0.85); }); pts = []; } else pts = []; } if (pts.length > 1) { rings += line(pts, M.thatchT, 5, 0.8); pts.forEach((p2, i) => { if (i % 2 === 0) rings += dot(p2[0], p2[1], 4, M.band, 0.85); }); } }
  s += clipG(thatchD, rings);
  s += `<path d="${gapD}" fill="${M.skyT}"/>` + line(gap, M.ink, 3) + line(top, M.ink, 3);
  s += clipG(floorD, earth([0, Math.max(0, minBase - 20), W, H], seed + 4, { arcs: 12, seams: 5 }));
  s += clipG(wallD, plaster([0, Math.max(0, yAt(top, Math.min) - 10), W, maxBase + 10], seed + 7, { cracks: [[200, 600, 120], [880, 760, 110]], n: 40 }));
  // the painted band, 150-170 u, per 7.5 deg of the wall
  let bd = ""; for (let a = A0; a < A1; a += 7.5) {
    const t0 = a * Math.PI / 180, t1 = (a + 7.5) * Math.PI / 180, q = [cam.S(CX + CR * Math.sin(t0), CY - CR * Math.cos(t0), 170), cam.S(CX + CR * Math.sin(t1), CY - CR * Math.cos(t1), 170), cam.S(CX + CR * Math.sin(t1), CY - CR * Math.cos(t1), 150), cam.S(CX + CR * Math.sin(t0), CY - CR * Math.cos(t0), 150)];
    bd += `<path d="${D(q)}" fill="${M.bandT}"/><path d="${D([[0, 0.82], [0.5, 0.3], [1, 0.82], [0.8, 0.82], [0.5, 0.46], [0.18, 0.82]].map(([u, v]) => bil(q, u, v)))}" fill="${M.band}"/><path d="${D([[0.5, 0.52], [0.58, 0.66], [0.5, 0.8], [0.42, 0.66]].map(([u, v]) => bil(q, u, v)))}" fill="${M.matBands}"/>`;
    for (const v of [0.1, 0.93]) { const p = bil(q, 0.5, v); bd += dot(p[0], p[1], Math.max(1.5, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) * 0.05), M.band, 0.95); }
  }
  s += clipG(wallD, bd + line(arcPts(cam, 170, A0, A1), M.ink, 3) + line(arcPts(cam, 150, A0, A1), M.ink, 3));
  s += line(base, M.ink, 4);
  return { back: s, top, base, gap };
}
// a girl's / gogo's bed as boxes (plan coords, camera aware). o { bricksOut, blanket: true, seed, who }. Draws far -> near.
function bed3(cam, who, o = {}) {
  const G = who === "girl", x0 = G ? 30 : 225, x1 = G ? 120 : 325, y0 = 95, y1 = G ? 285 : 290, top = G ? 84 : 96, mt = G ? 14 : 20, r1 = top - mt - 4, r0 = r1 - 7, seed = o.seed ?? (G ? 5 : 6);
  const C = G ? [M.ironG, M.ironGT] : [M.ironO, M.ironOT], out = G ? (o.bricksOut ?? 0) : 0, drop = out * 10.5, zf = out ? (x, y) => -drop * ((x - x0) / (x1 - x0) + (y - y0) / (y1 - y0)) / 2 : undefined;
  const footY = G ? y1 : y0, headY = G ? y0 : y1, footTop = G ? 104 : 115, headTop = G ? 124 : 140, mC = [M.mattress, M.mattressT], pC = G ? mC : [M.pillowO, M.pillowOT], bC = G ? [M.blanketG, M.blanketGT] : [M.blanketO, M.blanketOT];
  let s = "";
  s += `<path d="${quadD(cam, [[x0 + 4, y0 + 4], [x1 - 4, y0 + 4], [x1 - 4, y1 - 4], [x0 + 4, y1 - 4]])}" fill="${M.underBedT}" opacity=".5"/>`;
  const posts = []; for (const px_ of [x0 + 3, x1 - 3]) for (const py of [y0 + 3, y1 - 3]) posts.push([px_, py, cam.P(px_, py, 0)[2]]);
  posts.sort((a, b) => a[2] - b[2]);
  const drawPost = ([px_, py]) => {
    const low = out && G && px_ > x0 + 10 && py > y0 + 10, isFoot = Math.abs(py - footY) < 6, zt = isFoot ? footTop : headTop, p0 = cam.P(px_, py, 0), courses = low ? 1 : 2; let t = "";
    for (let c = 0; c < courses; c++) t += PR.brick(p0[0], p0[1] - c * 10.5 * p0[2], p0[2], { pose: "edge", seed: seed + c + Math.round(px_), moon: 0 });
    t += solid(cam, [px_ - 2.5, px_ + 2.5, py - 2.5, py + 2.5, courses * 10.5, zt], { top: C, side: C, seed: seed + 60, zf: low ? zf : undefined, ink: 2.5 });
    const fp = cam.P(px_, py, zt + (low && zf ? zf(px_, py) : 0)), fin = !G && (isFoot || Math.abs(py - headY) < 6); t += `<ellipse cx="${n(fp[0])}" cy="${n(fp[1])}" rx="${n(3.2 * fp[2])}" ry="${n(3.2 * fp[2])}" fill="${fin ? M.ironOFinial : C[0]}" stroke="${M.ink}" stroke-width="2.5"/>`;
    return t;
  };
  posts.filter((p) => p[1] < (y0 + y1) / 2).forEach((p) => { s += drawPost(p); });                     // the far pair
  s += solid(cam, [x0 + 3, x1 - 3, headY - (G ? 0.5 : -0.5) - 2.5, headY - (G ? 0.5 : -0.5) + 2.5, headTop - 6, headTop - 1], { top: C, side: C, seed: seed + 70, zf, ink: 2.5 });
  for (const sx of [x0, x1 - 2.5]) s += solid(cam, [sx, sx + 2.5, y0, y1, r0, r1], { top: C, side: C, seed: seed + 71, zf, ink: 2.5 });
  s += solid(cam, [x0, x1, y0, y1, top - mt, top], { top: mC, side: mC, bot: [lite(M.underBed, M.wallT, 0.55), M.underBedT], seed: seed + 80, zf, pat: (q) => `<path d="${D(q)}" fill="${mC[1]}" opacity=".3"/>` + dotRow(q, 0.5, 14, 2.2, M.mattressDots, 0.6) });
  if (G) s += solid(cam, [x0 + 12, x1 - 12, 97, 134, top, top + 11], { top: mC, side: mC, seed: seed + 85, zf, pat: (q) => dotRow(q, 0.5, 12, 2, M.mattressDots, 0.7) });
  else s += solid(cam, [x0 + 12, x1 - 12, 250, 286, top, top + 12], { top: pC, side: pC, seed: seed + 85, zf, pat: (q) => dotRow(q, 0.5, 12, 2, M.pillowODots, 0.8) });
  if (o.blanket !== false) {
    const by0 = G ? 138 : 120, by1 = G ? 288 : 248, tw = G ? [M.blanketG, M.blanketGT] : [M.blanketO, M.blanketOT];
    s += solid(cam, [x0 - 1.5, x1 + 1.5, by0, by1, G ? 76 : 88, top + 2], { top: tw, side: tw, bot: [lite(M.underBed, M.wallT, 0.5), M.underBedT], seed: seed + 90, zf, pat: (q) => { const qq = [q[3], q[0], q[1], q[2]]; return G ? blanketGirl(qq, cam.P(75, 200, 86)[2], seed) : blanketGogo(qq, cam.P(275, 200, 98)[2], seed); } });
    s += solid(cam, [x0 + 20, x1 - 20, by0 + 12, by1 - 22, top + 2, top + 11], { top: tw, side: tw, bot: [lite(M.underBed, M.wallT, 0.5), M.underBedT], seed: seed + 91, zf, pat: (q) => { const qq = [q[3], q[0], q[1], q[2]]; return G ? blanketGirl(qq, cam.P(75, 200, 96)[2], seed + 3) : blanketGogo(qq, cam.P(275, 200, 98)[2], seed + 3); } });
  }
  if (out && G) { const lb = cam.P(x1 + 17, y1 - 4, 0); s += PR.brick(lb[0], lb[1], lb[2], { pose: "flat", seed: seed + 11 }); }          // the loose brick she slid out
  posts.filter((p) => p[1] >= (y0 + y1) / 2).forEach((p) => { s += drawPost(p); });                     // the near pair
  s += solid(cam, [x0 + 3, x1 - 3, footY - 2.5, footY + 2.5, footTop - 6, footTop - 1], { top: C, side: C, seed: seed + 72, zf, ink: 2.5 });
  return s;
}
const worldQuad = (cam, pts, z = 0) => pts.map(([X, Y]) => cam.S(X, Y, z));
const flameW = (cam, X, Y) => cam.S(X, Y, 63 + 8.2 + 4);

VIEWS.WIDE = (o) => {   // from the door (camera outside the circle at (232, 440), h 140) looking N-NW: her bed left, gogo's right, mat + gap, shut window, crate + lamp near left, bucket right, thatch cone
  const st = o.state, t = o.t ?? 0, cam = mkCam({ x: 232, y: 440, h: 140, aim: [182, 0], f: 700, y0: 900 }); let back = "", light = "";
  const sh = shell(cam, 13, {}); back += sh.back;
  const sc = (X, Y) => cam.P(X, Y, 0);
  let p = sc(85, 60); back += PR.cupboard(p[0], p[1], p[2], {});
  p = cam.P(9.7, 130, 140); if (p[0] > -120 && p[0] < W + 120) back += PR.beadHang(p[0], p[1], p[2], {});
  p = sc(170, 1.2); const wp = cam.P(170, 1.2, 105); back += PR.window(wp[0], wp[1], wp[2], { open: o.shutter === "open" ? 1 : 0, t });
  const mq = worldQuad(cam, [[130, 100], [215, 100], [215, 285], [130, 285]]); back += PR.mat(0, 0, 1, { quad: mq, seed: 17 });
  back += bed3(cam, "girl", { bricksOut: o.bricksOut ?? 0 }) + bed3(cam, "gogo", {});
  p = sc(295, 325); back += PR.bucket(p[0], p[1], p[2], { ladle: "hung", rings: o.rings ?? 0 });
  p = sc(167.5, 342); back += PR.crate(p[0], p[1], p[2], { lamp: o.lampWick === "up" ? "up" : "low", t, close: false });
  const fl = flameW(cam, 170, 342), lampA = poolA(st, o);
  light += LK.lightBlobs(fl[0], fl[1], [420, 270, 150], M.lampPool, [lampA * 0.45, lampA * 0.4, lampA * 0.3], 71, 0.85);
  const bars = [[[162, 226], [167, 226], [176, 352], [170, 352]], [[182, 226], [187, 226], [197, 352], [191, 352]]];
  light += bars.map((b, i) => moonPoly(worldQuad(cam, b), 0.34, 90 + i)).join("");
  const eaveN = [...arcPts(cam, 183, -14, 14, 3), ...arcPts(cam, 175, -14, 14, 3).reverse()]; light += moonPoly(eaveN, 0.5, 95);
  return { back, front: "", light, A: { window: wp.slice(0, 2), crate: sc(167.5, 342).slice(0, 2), flame: fl, girlBed: cam.S(75, 190, 84), gogoBed: cam.S(275, 190, 96) } };
};

VIEWS.BUCKET = (o) => {   // k 19, floor level by the door: bucket + ladle, the rim, prints arriving (o.prints 0..3 near ones), rings, pour
  const k = 19, fy = 1560, st = o.state, bx = 640; let back = "", light = "";
  back += plaster([0, 0, W, 1330], 121, { n: 40, cracks: [[960, 260, 130]] });
  back += `<circle cx="-40" cy="860" r="500" fill="${M.wallWarm}" opacity="${st === "NIGHT" ? 0.22 : 0.3}"/>`;
  back += earth([0, 1296, W, H], 123, { arcs: 12, seams: 5 });
  back += `<path d="${D(cut([[-10, 1292], [W + 10, 1288], [W + 10, 1310], [-10, 1314]], 9, 2, 100))}" fill="${M.underBedT}" opacity=".6"/>`;
  const pr = [[300, 1720, 0.5, 12], [-60, 1790, 0.55, 18], [880, 1790, 0.5, -10]].slice(0, o.prints ?? 0);
  if (o.puddle !== false) back += puddle(bx - 40, 1660, 380, 62, 131) + puddle(220, 1820, 130, 22, 133);
  pr.forEach(([x, y, sq, r], i) => { back += PR.print(x, y, 17, { rot: r, squash: sq, wet: 1, seed: 5 + i }); });
  back += `<ellipse cx="${bx}" cy="${fy + 2}" rx="${15 * k}" ry="${2.2 * k}" fill="${M.underBedT}" opacity=".6"/>`;
  back += PR.bucket(bx, fy, k, { ladle: o.pour ? "pour" : (o.ladle ?? "hung"), rings: o.rings ?? 0, pour: o.pour ? 1 : 0 });
  const lampA = poolA(st, o); light += LK.lightBlobs(-120, 1250, [560, 370, 210], M.lampPool, [lampA * 0.4, lampA * 0.35, lampA * 0.3], 135, 1.1);
  light += st === "MOON" ? moonPoly([[1080, 1330], [1080, 1920], [700, 1920], [760, 1700], [900, 1480]], o.slotA ?? 0.45, 137) : moonPoly(rect(520, 0, W + 10, 9), 0.4, 139);
  return { back, front: "", light, A: { bucket: [bx, fy], rim: [bx, fy - 28 * k], ladle: [bx + 17 * k, fy - 18 * k], waterTop: fy - 27.6 * k } };
};

VIEWS.FLOOR = (o) => {   // k ~14 near, h .25 from the gap mouth looking N along the gap: lamp pool, moon slot, her low corner (bricksOut 1), the prints (o.prints 0..9)
  const st = o.state, cam = mkCam({ x: 160, y: 372, h: 28, aim: [168, 0], f: 760, y0: 1000 }); let back = "", light = "";
  const sh = shell(cam, 23, {}); back += sh.back;
  const sc = (X, Y) => cam.P(X, Y, 0); let p = sc(85, 60); back += PR.cupboard(p[0], p[1], p[2], {});
  const wp = cam.P(170, 1.2, 105); back += PR.window(wp[0], wp[1], wp[2], { open: o.shutter === "shut" ? 0 : 1, t: o.t ?? 0 });
  back += PR.mat(0, 0, 1, { quad: worldQuad(cam, [[130, 100], [215, 100], [215, 285], [130, 285]]), seed: 17 });
  const slot = [[148, 215], [212, 215], [236, 356], [128, 356]];
  back += puddle(...[...sc(168, 318).slice(0, 2), 4.6 * cam.P(168, 318, 0)[2], 1.4 * cam.P(168, 318, 0)[2] * 0.4], 41);
  back += bed3(cam, "girl", { bricksOut: o.bricksOut ?? 1 }) + bed3(cam, "gogo", {});
  p = sc(295, 325); back += PR.bucket(p[0], p[1], p[2], { ladle: "hung" });
  const np = o.prints ?? 0;
  for (let i = 0; i < np; i++) { const X = 134 + i * 22, Y = 300 + (i % 2 ? 6 : -4), q = cam.P(X, Y, 0), dd = cam.f / q[2]; back += PR.print(q[0], q[1], q[2], { rot: 0, squash: clamp(28 / dd * 1.0, 0.3, 0.7), wet: 1, seed: 5 + i }); }
  const lampA = poolA(st, o); light += LK.lightBlobs(80, 1760, [640, 430, 240], M.lampPool, [lampA * 0.55, lampA * 0.45, lampA * 0.35], 151, 0.8);
  light += moonPoly(worldQuad(cam, slot), o.slotA ?? (st === "LAMP" ? 0.35 : 0.5), 153);
  return { back, front: "", light, A: { lowCorner: cam.S(120, 285, 0), prints: [134, 300] } };
};

VIEWS.BEDTOP = (o) => {   // from her bed foot (camera (140, 405) h 150, telephoto) looking N-NW along her bed: dent near, pillow far (her face goes there), lamp bottom-left, gogo's bed at the right edge
  const st = o.state, cam = mkCam({ x: 140, y: 405, h: 150, aim: [85, 100], f: 1500, y0: 960 }); let back = "", light = "";
  const sh = shell(cam, 33, { a0: -110, a1: 60 }); back += sh.back;
  const sc = (X, Y) => cam.P(X, Y, 0); let p = sc(85, 60); back += PR.cupboard(p[0], p[1], p[2], {});
  const wp = cam.P(170, 1.2, 105); back += PR.window(wp[0], wp[1], wp[2], { open: o.shutter === "shut" ? 0 : 1, t: o.t ?? 0 });
  back += PR.mat(0, 0, 1, { quad: worldQuad(cam, [[130, 100], [215, 100], [215, 285], [130, 285]]), seed: 17 });
  back += bed3(cam, "girl", { bricksOut: o.bricksOut ?? 1 }) + bed3(cam, "gogo", {});
  const dp = cam.P(76, 232, 97); back += `<g transform="translate(${n(dp[0])} ${n(dp[1])}) scale(1 .5) translate(${n(-dp[0])} ${n(-dp[1])})">${PR.dent(dp[0], dp[1], dp[2], { wet: o.dent ?? 0.5, n: o.dentN ?? 1 })}</g>`;
  back += PR.lamp(150, 1900, 12, { wick: st === "LAMP" ? "up" : "low", t: o.t ?? 0, close: true });
  const lampA = poolA(st, o); light += LK.lightBlobs(150, 1700, [620, 400, 230], M.lampPool, [lampA * 0.5, lampA * 0.45, lampA * 0.35], 161, 0.9);
  light += moonPoly(worldQuad(cam, [[148, 215], [212, 215], [236, 356], [128, 356]]), o.slotA ?? (st === "LAMP" ? 0.35 : 0.5), 163);
  return { back, front: "", light, A: { dent: dp.slice(0, 2), pillow: cam.S(75, 116, 96), lamp: [150, 1900], gogoHead: cam.S(275, 270, 100) } };
};

VIEWS.PILLOW = (o) => {   // k 15 from the gap at her pillow (camera (215, 128) h 112 looking W): the pillow far right, the dent inches from where her face goes
  const st = o.state, cam = mkCam({ x: 215, y: 128, h: 112, aim: [70, 118], f: 1500, y0: 860 }); let back = "", light = "";
  const sh = shell(cam, 43, { a0: -140, a1: -40 }); back += sh.back;
  back += bed3(cam, "girl", { bricksOut: o.bricksOut ?? 1 });
  const dp = cam.P(70, 143, 87); back += `<g transform="translate(${n(dp[0])} ${n(dp[1])}) scale(1 .45) translate(${n(-dp[0])} ${n(-dp[1])})">${PR.dent(dp[0], dp[1], dp[2], { wet: o.dent ?? 0.8, n: o.dentN ?? 1 })}</g>`;
  const lampA = poolA(st, o); light += LK.lightBlobs(1180, 1300, [700, 450, 260], M.lampPool, [lampA * 0.5, lampA * 0.45, lampA * 0.35], 171, 0.9);
  light += moonPoly([[-10, 1500], [500, 1560], [420, 1920], [-10, 1920]], o.slotA ?? 0.3, 173);
  return { back, front: "", light, A: { pillow: cam.S(75, 116, 96), dent: dp.slice(0, 2), faceSpot: cam.S(75, 118, 100) } };
};
const DEFAULT_STATE = { FRAME0: "NIGHT", UNDER: "NIGHT", LEGS: "NIGHT", MOUTH: "NIGHT", WIDE: "NIGHT", BUCKET: "NIGHT", FLOOR: "MOON", BEDTOP: "MOON", PILLOW: "LAMP" };
export function layers(name, opts = {}) {
  const f = VIEWS[name]; if (!f) throw new Error("TS.layers: no view " + name);
  const state = opts.state ?? DEFAULT_STATE[name] ?? "NIGHT", threat = opts.threat ?? (name === "FRAME0" && !opts.state ? 0.45 : LK.STATE[state] ?? 0.2);
  LK.mood(threat);
  const r = f({ ...opts, state, threat }), c = opts.crop;
  const amb = r.light.includes('class="mshaft"') ? `<rect width="${W}" height="${H}" fill="${M.moon}" opacity="${opts.ambient ?? (state === "DARK" ? MOON_AMB + 0.06 : MOON_AMB)}" style="mix-blend-mode:screen"/>` : "";   // the shafts are soft now: the room keeps its moon level as an even cold fill (behind the people when split)
  if (opts.split) { const sp = splitMoon(r.light); return { back: zoom(r.back, c), front: zoom(r.front, c), moon: zoom(sp.moon + amb, c), light: zoom(sp.rest, c), A: r.A }; }
  return { back: zoom(r.back, c), front: zoom(r.front, c), light: zoom(r.light + amb, c), A: r.A };
}
export const view = (name, opts = {}) => { const r = layers(name, opts); return r.back + r.front + r.light; };
export const VIEW_NAMES = Object.keys(VIEWS);
