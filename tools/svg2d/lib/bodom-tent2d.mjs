// Lake Bodom tent pieces + canvas FX + 2D fx on traced plates (T3, builder, 3 Dec 2026). Spec: storyboards/series/crime/bodom/PLATES-PLAN.md
// section 0 (2.5D model), section a rows p01 + k1, section c row T3. Deterministic: t + seeds only (no clock, no Math.random). No blood; the killer is
// only ever a flat cast shadow (never a face).
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// PIECES (Sol's k1 key sheet, traced; assets/plates/bodom/<id>.json, piece px, y down; one layer "near")
//   view       file        what                                                   native size  anchor (= o.x, o.y)   k (scale 1 = A's size)
//   'A'        standingA   standing, 3/4 from the lake side, door end RIGHT,          1008x542     (516, 495)            1
//                          open A-frame end LEFT (= the front: it breaks)
//   'B'        standingB   standing, 3/4 from the forest side, door end LEFT,         1007x516     (503, 456)            0.98
//                          A-frame end RIGHT (= the front)
//   'flatHigh' flatHigh    collapsed, high 3/4 (morning, p06), broken pole lower left  1022x591    (559, 488)            1.3
//   'flatLow'  flatLow     collapsed, low across the water (dawn, p08 / after 18)      1063x495    (559, 255)            1.3
//   The anchor = the canvas's horizontal centre on its NEAR bottom edge (where the tent meets the ground nearest the lens). At scale 1 every piece
//   shows the same tent: canvas ~904 px wide (A), ridge pole to pole ~490 px. A tent 425 px wide on a plate = scale 0.47.
// tentPiece(view, state, t, o) -> svg in plate px (put it in a plate25 slot, space "plate", at the layer it stands on).
//   state 'STANDING' breath (canvas billows +-1.5 cm at 0.2 Hz between the poles) | 'SHAKE' 4.2 / 4.9 Hz ripples 10 cm x o.amp [1] + the ridge +-6 cm
//         at 2.2 Hz | 'BULGE' a radial push out of the lake slope (o.p 0..1 [default: pushes max(0, sin 2pi 0.7 t)^0.6], o.at [slope centre] piece px,
//         o.r [220] piece px, k 0.9 p: the ridge line lifts ~20 px) + a 0.3 shake | 'COLLAPSE' (A / B only) u = (t - o.t0 [0]) / o.dur [1.5 s] 0..1 = tentD's clock (T = 1.5 u): every canvas
//         point drops to tentD's rest height with its t0 = 0.3 + 0.35 (1.1 - x)/2.2 + lag (front first) and the 0.45 s ease; the front A-frame legs
//         tilt 50 deg and break at 42 % (+40 deg) from T 0.3; at T 1.2 (u 0.8, the settle frame) it CUTS to the flat piece, under an air-puff (T 1.1-1.5,
//         flat mist-coloured puffs on the ground line) | 'FLAT' the flat piece (A -> flatLow, B -> flatLow mirrored; o.flat names another) + breath.
//         The flat views take STANDING / SHAKE / BULGE / FLAT (COLLAPSE = FLAT).
//   o: x, y [anchor] plate px; scale [1]; light [null = as painted | a LIGHT state name: remap(MORNING -> that state) | {"#from": "#to"} relight map];
//      ground [false]: the flat pieces' own grass patch / bank / water / stones (true = keep Sol's patch); flat [view's pair]; mirror [B's flat: true];
//      amp, p, at, r, t0, dur as above.
//   tentBox(view, o) -> [x0, y0, x1, y1] plate px of the piece at that placement (standing / flat silhouette, ground stripped).
// canvasFx(t, o) -> svg in plate px for p01's canvas (slot at "far", space "plate"; drawn under the ridge pole + lantern):
//   shadow: killerOutline("push") (hk-cast K1: one big man, knife arm raised, lean 0.3-0.4 s, push from 0.4 s), hard-edged (its blur filter removed),
//     filled LIGHT.DAWN.shadow.col at its op, clipped to p01's `canvas` region. o.at [120, 950] = its hip, o.scale [0.85], o.side [1 = arm right],
//     o.shadow [true]. Slit: dent creases 0.25-0.4 s, a dark slit from 0.4 s at o.slitAt [300, 560] (Sol's hero 01: the tip comes in apart from
//     the raised fist, inside the shadow's body). Blade tip: steel sliver from 0.4 s, grows to 0.18 m (o.pxm [600] px/m -> 108 px) by 0.9 s along o.dir [(-0.28, 0.96)];
//     ONE glint 30 px (screen) at 0.9 s (+-0.15 s). Dew bead: o.dewAt [470, 150] runs down (stick-slip, ~20 px/s) with a wet trail.
//   o.plateCam = the xf plate25 passes to a slot fn (xf.s = frame px per plate px; [1.2625 = shot 1 frame 0]): screen-px sizes (glint, ink) use it.
//   o.t0 [0] shifts the whole timeline (shots 4 / 15 / 16 pass their own); o.light ["DAWN"]; o.region [p01 canvas].
//   fix r1: o.sil {d (plate px), foot [0, 1000], armY [540, 440], armX [300, 322], push [-20, 90]} = a traced silhouette instead of killerOutline (sway 6 px
//     0.5 Hz, lean +6 % 0.3-0.4 s, the arm points down-in by push from 0.4 s); o.knife (knife blade + long slit), o.bladeW [6], o.slitLen [22] plate px.
// fx2d (flat hard-edged shapes, palette = LIGHT.<o.light ["DAWN"]>, any px space: give coords in the space of the slot you put them in):
//   mistBands(t, o)  o.y [1000] band centre, x0 [0], x1 [1080], h [70], n [2] (stacked downwards, gap 0.9 h, each smaller), speed [14 px/s] drift +x,
//                    col [mist.col], op [[-, 0.55 core] x mist.low / 0.55] (only the core is used), steps [4] flat layers per band (each 1-(1-core)^(1/steps),
//                    wavy tops, no caps / circles), seed; in {t0, dur, from "left"|"right"}: rolls in (lead edge = a flat tongue, ramp 1.8 h).
//   birds(t, o)      from [[-40, 300]], to [[1120, 220]], t0 [0], dur [3], n [5], size [28] span px, flap [4.5 Hz], col [LIGHT.dark], seed.
//   ripples(t, o)    kind "rings": at [x, y], t0 [0], every [0.9 s], life [1.8], r0 [6], v [40 px/s], flat [0.28], w [3], col [water.glit];
//                    kind "dashes": rect [x0, y0, x1, y1], n [14], len [36], speed [10 px/s], col [water.rip], col2 [water.glit], seed.
//   glints(t, o)     pts [[x, y]] with at [times] (one glint each, dur [0.3]) | twinkle: rect + n [10] + hz [0.8] + seed; size [30] (r px), col [water.glit].
import { loadPlate, warp, warps, remap, relight, parsePath } from "./plate25.mjs";
import { tentD } from "./bodom-s3-tent.mjs";
import { killerOutline } from "./crime-bodom-hk-cast.mjs";
import { LIGHT } from "./crime-bodom-sets3.mjs";
import { mix, clamp, lerp, glint, rng, n } from "./oldcel.mjs";

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos;
const RIDGE = 1.45, EAVE = 0.35, HZ = 1.15, KS = (RIDGE - EAVE) / HZ;   // tentD's tent in metres (bodom-s3-tent S1)
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const SETTLE_T = 1.2, PUFF = [1.1, 1.5];   // tentD clock: the last point (t0 0.65 + lag 0.1) settles at 1.2; the puff 1.1-1.5
const hashS = (s) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ================================================================ piece geometry (piece px, measured on the traced pieces)
export const PIECES = {
  A: { id: "standingA", anchor: [516, 495], k: 1, flat: "flatLow", mirror: false, slope: [470, 250],
    ground: [[0, 433], [100, 433], [160, 468], [417, 494], [562, 500], [968, 433], [1008, 433]],   // the canvas bottom edge
    top: [[0, 439], [21, 439], [273, 198], [762, 13], [968, 433], [1008, 433]],                     // the silhouette top (gable edges + ridge)
    xf: 273, xb: 762,                                                                               // front (A-frame) / back (door) pole tops
    legs: [[[160, 470], [268, 196]], [[415, 497], [278, 200]]] },                                   // front A-frame legs [base, top]
  B: { id: "standingB", anchor: [503, 456], k: 0.98, flat: "flatLow", mirror: true, slope: [500, 220],
    ground: [[0, 423], [43, 423], [407, 476], [685, 417], [861, 423], [1007, 423]],
    top: [[0, 423], [43, 423], [241, 9], [760, 166], [963, 428], [1007, 428]],
    xf: 760, xb: 241,
    legs: [[[872, 428], [757, 178]], [[648, 385], [745, 182]]] },
  flatHigh: { id: "flatHigh", anchor: [559, 488], k: 1.3 },
  flatLow: { id: "flatLow", anchor: [559, 255], k: 1.3, water: 268 },   // water + reflections below y 268 (ground)
};

const lerpPoly = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return L[L.length - 1][1]; };
const hsv = (h) => { const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let H = 0; if (d) H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(H * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
const ptsOf = (d) => { const out = []; for (const s of parsePath(d)) { if (s.c === "Z") continue; if (s.c === "A") out.push([s.p[5], s.p[6]]); else for (let j = 0; j + 1 < s.p.length; j += 2) out.push([s.p[j], s.p[j + 1]]); } return out; };
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); };

// ---------------------------------------------------------------- plates per (piece, light, ground), cached
const CACHE = new Map();
function piecePlate(view, light, ground) {
  const G = PIECES[view], key = JSON.stringify([view, light, !!ground]);
  if (CACHE.has(key)) return CACHE.get(key);
  let P = loadPlate(G.id);
  if (!ground && G.id.startsWith("flat")) {   // strip Sol's grass patch, bank, water, stones: green / olive fills, blue-grey fills, the water band
    const keep = (p) => { const [h, s, v] = hsv(p.fill); if (G.water && p.bbox[1] > G.water) return false; if (h >= 40 && h <= 170 && s > 0.1) return false; if (h > 170 && h < 330 && v < 0.75) return false; if (s < 0.12 && v > 0.25 && v < 0.8) return false; return true; };
    P = { ...P, paths: P.paths.filter(keep), _c: new Map() };
  }
  if (typeof light === "string") P = remap(P, LIGHT.MORNING, LIGHT[light]);
  else if (light && typeof light === "object") P = relight(P, null, light);
  let poles = new Map();
  if (G.legs) for (const p of P.paths) { const q = ptsOf(p.d); G.legs.forEach((L, li) => { if (!poles.has(p.i) && q.length && q.every((pt) => segDist(pt, L[0], L[1]) <= 24)) poles.set(p.i, li); }); }
  const bb = P.paths.reduce((b, p) => [Math.min(b[0], p.bbox[0]), Math.min(b[1], p.bbox[1]), Math.max(b[2], p.bbox[2]), Math.max(b[3], p.bbox[3])], [1e9, 1e9, -1e9, -1e9]);
  const out = { P, poles, bbox: bb };
  CACHE.set(key, out); return out;
}
const body = (paths) => paths.map((p) => `<path d="${p.d}" fill="${p.fill}"/>`).join("");
const place = (G, o, mirror = false) => { const S = (o.scale ?? 1) * G.k, x = o.x ?? G.anchor[0], y = o.y ?? G.anchor[1]; return `translate(${n(x)} ${n(y)}) scale(${(S * (mirror ? -1 : 1)).toFixed(4)} ${S.toFixed(4)}) translate(${-G.anchor[0]} ${-G.anchor[1]})`; };
export function tentBox(view, o = {}) {
  const G = PIECES[view], { bbox } = piecePlate(view, null, o.ground), S = (o.scale ?? 1) * G.k, x = o.x ?? G.anchor[0], y = o.y ?? G.anchor[1];
  return [x + (bbox[0] - G.anchor[0]) * S, y + (bbox[1] - G.anchor[1]) * S, x + (bbox[2] - G.anchor[0]) * S, y + (bbox[3] - G.anchor[1]) * S].map(n);
}

// ---------------------------------------------------------------- standing-piece coordinates: along a (0 front .. 1 back), height fraction h
const frame = (G) => ({
  a: (x) => (x - G.xf) / (G.xb - G.xf),
  xOfA: (a) => G.xf + a * (G.xb - G.xf),
  g: (x) => lerpPoly(G.ground, x),
  H: (x) => Math.max(20, lerpPoly(G.ground, x) - lerpPoly(G.top, x)),
});

function standWarp(G, state, t, o) {
  const F = frame(G), amp = o.amp ?? 1;
  const breath = (x, y) => { const g = F.g(x), h = (g - y) / F.H(x); if (h <= 0) return [x, y]; const w = sin(PI * clamp(F.a(x))) * Math.min(1, h), A = F.H(x) * 0.015 / RIDGE; return [x + A * w * sin(TAU * 0.2 * t + y / 90), y + 0.4 * A * w * sin(TAU * 0.2 * t + 0.7)]; };
  const shake = (k) => (x, y) => {
    const g = F.g(x), H = F.H(x), h = clamp((g - y) / H, 0, 1.2); if (h <= 0) return [x, y];
    const a = F.a(x), sa = sin(PI * clamp(a)), xm = 1.1 - 2.2 * a;
    const rip = k * H * 0.10 / RIDGE * (0.6 * sin(TAU * 4.2 * t + 5.1 * xm + 3.8 * h) + 0.4 * sin(TAU * 4.9 * t - 4.2 * xm + 6.1 * h + 1.7)) * h * (0.35 + 0.65 * sa);
    const rd = k * H * 0.06 / RIDGE * sin(TAU * 2.2 * t) * h * h * (0.3 + 0.7 * sa);
    return [x + 0.7 * rip + 0.8 * rd, y + 0.5 * rip + 0.4 * rd];
  };
  if (state === "SHAKE") { const f = shake(amp); return (x, y) => f(...breath(x, y)); }
  if (state === "BULGE") {
    const p = o.p ?? Math.max(0, sin(TAU * 0.7 * t)) ** 0.6, c = o.at || G.slope, bz = warps.bulge({ x: c[0], y: c[1], r: o.r ?? 220, k: 0.9 * p }), sh = shake(0.3 * p);
    return (x, y) => bz(...sh(...breath(x, y)));
  }
  return breath;
}
function flatWarp(G, state, t, o, bbox) {
  const top = bbox[1], base = G.anchor[1], cx = G.anchor[0];
  const breath = (x, y) => { const w = clamp((base - y) / (base - top)); return [x + 1.5 * w * sin(TAU * 0.2 * t + y / 60), y]; };
  if (state === "SHAKE") { const f = warps.shake({ amp: 4 * (o.amp ?? 1), hz: 4.5, t }); return (x, y) => { const w = clamp((base - y) / (base - top) + 0.2); const q = f(x, y); return [x + (q[0] - x) * w, y + (q[1] - y) * w]; }; }
  if (state === "BULGE") { const p = o.p ?? Math.max(0, sin(TAU * 0.7 * t)) ** 0.6, c = o.at || [cx, (top + base) / 2]; const bz = warps.bulge({ x: c[0], y: c[1], r: o.r ?? 200, k: 0.3 * p }); return (x, y) => bz(...breath(x, y)); }
  return breath;
}

// the collapse: tentD's deformer on a lake-slope point made from the piece point (x_m along, y_m = h RIDGE, z_m on the slope)
function collapseWarp(G, poles, t, u) {
  const F = frame(G), D = tentD(t, { u }), T = u * 1.5, sp = ease((T - 0.3) / 0.45), FB = 0.42;
  const rot = (p, c, th) => { const dx = p[0] - c[0], dy = p[1] - c[1], cs = cos(th), sn = sin(th); return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs]; };
  return (x, y, path) => {
    const li = poles.get(path.i);
    if (li != null) {   // the front A-frame leg: tilts about its foot along its lean, the upper part breaks at 42 %
      const [b, tp] = G.legs[li], sg = Math.sign(tp[0] - b[0]) || 1, th1 = sg * sp * 50 * PI / 180, vx = tp[0] - b[0], vy = tp[1] - b[1];
      const f = ((x - b[0]) * vx + (y - b[1]) * vy) / (vx * vx + vy * vy), q1 = rot([x, y], b, th1);
      if (f <= FB) return q1;
      const bp = rot([b[0] + FB * vx, b[1] + FB * vy], b, th1); return rot(q1, bp, sg * sp * 40 * PI / 180);
    }
    const g = F.g(x), H = F.H(x), h = (g - y) / H; if (h <= 0) return [x, y];
    const xm = 1.1 - 2.2 * F.a(x), ym = h * RIDGE, zm = clamp((RIDGE - ym) / KS, 0, HZ), q = D([xm, ym, zm], "lakeS");
    // the lying canvas keeps its area: what lay further back (the ridge, z 0) lies higher on screen than the eave (ground foreshortened 0.45);
    // s = tentD's own per-point progress (its t0 formula: 0.3 + 0.35 (1.1 - x) / 2.2 + lag, 0.45 s ease)
    const lag = 0.1 * Math.min(1, Math.hypot(Math.abs(xm) - 1.1, zm) / 1.2), s = ease((T - (0.3 + 0.35 * (1.1 - xm) / 2.2 + lag)) / 0.45);
    const x2 = F.xOfA((1.1 - q[0]) / 2.2); return [x2, F.g(x2) - ease(h / 0.12) * (q[1] / RIDGE) * H - s * Math.max(0, HZ * 1.25 - q[2]) * 0.3 * H / RIDGE];   // near-ground points stay on the ground
  };
}
function puff(G, T, light) {
  if (T < PUFF[0] || T > PUFF[1]) return "";
  const p = (T - PUFF[0]) / (PUFF[1] - PUFF[0]), F = frame(G), col = (LIGHT[light] || LIGHT.DAWN).mist?.col || "#d0dcec", R = rng(hashS(G.id + "puff"));
  let s = "";
  for (const a of [-0.15, 0.1, 0.3, 0.5, 0.7, 0.9, 1.1]) {
    const x0 = F.xOfA(a), y0 = F.g(x0);
    for (let k = 0; k < 3; k++) { const r = (26 + 46 * p) * (0.75 + 0.5 * R()), dx = (R() - 0.5) * 90 * (0.5 + p), dy = -(10 + 40 * p) * (0.5 + R()); s += `<circle cx="${n(x0 + dx)}" cy="${n(y0 + dy)}" r="${n(r)}" fill="${col}"/>`; }
  }
  return `<g opacity="${(0.9 * (1 - p) ** 0.8).toFixed(3)}">${s}</g>`;
}

export function tentPiece(view, state = "STANDING", t = 0, o = {}) {
  const G = PIECES[view]; if (!G) throw new Error(`bodom-tent2d: view ${view} (A | B | flatHigh | flatLow)`);
  const standing = !!G.legs;
  const flatOf = () => { const fv = o.flat || G.flat, FG = PIECES[fv], { P, bbox } = piecePlate(fv, o.light, o.ground), mir = o.mirror ?? G.mirror; return { fv, FG, P, bbox, mir }; };
  const drawFlat = (st, extra = "") => {   // the flat piece at THIS view's anchor / scale (o.scale x this view's k, so the tent keeps its size)
    const { FG, P, bbox, mir } = flatOf(), S = (o.scale ?? 1) * FG.k, x = o.x ?? G.anchor[0], y = o.y ?? G.anchor[1];
    const tr = `translate(${n(x)} ${n(y)}) scale(${(S * (mir ? -1 : 1)).toFixed(4)} ${S.toFixed(4)}) translate(${-FG.anchor[0]} ${-FG.anchor[1]})`;
    return `<g transform="${tr}">${body(warp(P.paths, flatWarp(FG, st, t, o, bbox)))}</g>` + extra;
  };
  if (!standing) { const { P, bbox } = piecePlate(view, o.light, o.ground), st = state === "COLLAPSE" ? "FLAT" : state; return `<g transform="${place(G, o)}">${body(warp(P.paths, flatWarp(G, st, t, o, bbox)))}</g>`; }
  if (state === "FLAT") return drawFlat("FLAT");
  const { P, poles } = piecePlate(view, o.light, false), tr = place(G, o);
  if (state === "COLLAPSE") {
    const u = clamp((t - (o.t0 ?? 0)) / (o.dur ?? 1.5)), T = u * 1.5, pf = puff(G, T, typeof o.light === "string" ? o.light : "DAWN");
    if (T >= SETTLE_T) return drawFlat("FLAT", `<g transform="${tr}">${pf}</g>`);
    return `<g transform="${tr}">${body(warp(P.paths, collapseWarp(G, poles, t, u)))}${pf}</g>`;
  }
  return `<g transform="${tr}">${body(warp(P.paths, standWarp(G, state, t, o)))}</g>`;
}

// ================================================================ p01 canvas FX: the killer's shadow, slit, blade tip + glint, dew bead
const polyD = (R) => (Array.isArray(R) ? "M" + R.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z" : `M${R.x},${R.y}h${R.w}v${R.h}h${-R.w}Z`);
export function canvasFx(t, o = {}) {
  const tt = t - (o.t0 ?? 0), s = o.plateCam?.s ?? 1.2625, px = (v) => v / s, L = LIGHT[o.light || "DAWN"], sh = L.shadow || { col: "#2a3050", op: 0.4 };
  const region = o.region || loadPlate("p01").regions.canvas, cid = "t2dcv";
  let out = `<defs><clipPath id="${cid}"><path d="${polyD(region)}"/></clipPath></defs><g clip-path="url(#${cid})">`;
  if (o.shadow !== false && o.sil) {   // fix r1: a traced silhouette (o.sil.d, plate px, Sol hero 01's shadow) as ONE flat hard-edged shape. Moves (KILLER_OUT /
    // push timing): sway 6 px at 0.5 Hz, lean-in 0.3-0.4 s (+6 % about o.sil.foot), from 0.4 s the knife arm (points above o.sil.armY, right of o.sil.armX,
    // smooth weights) goes down-in by o.sil.push px, ease-out over 2.2 s
    const S = o.sil, F = S.foot || [0, 1000], sw = 6 * sin(TAU * 0.5 * tt), g = 1 + 0.06 * ease((tt - 0.3) / 0.1);
    const xv = clamp((tt - 0.4) / 2.2), v = 1 - (1 - xv) * (1 - xv), [ay0, ay1] = S.armY || [540, 440], [ax0, ax1] = S.armX || [300, 322], pu = S.push || [-20, 90];
    const fn = (x, y) => { const w = v * ease((ay0 - y) / (ay0 - ay1)) * ease((x - ax0) / (ax1 - ax0)), X = x + pu[0] * w, Y = y + pu[1] * w; return [F[0] + (X - F[0]) * g + sw, F[1] + (Y - F[1]) * g]; };
    out += `<path d="${warp([{ d: S.d }], fn)[0].d}" fill="${sh.col}" opacity="${o.op ?? sh.op}"/>`;
  } else if (o.shadow !== false) {
    const at = o.at || [120, 950];
    const k = killerOutline("push", tt, { x: at[0], y: at[1], scale: o.scale ?? 0.85, side: o.side ?? 1, fill: sh.col, edge: 0 })
      .replace(/<filter[^>]*>[\s\S]*?<\/filter>/g, "").replace(/ filter="url\(#[^)]*\)"/g, "");
    out += `<g opacity="${o.op ?? sh.op}">${k}</g>`;
  }
  // slit + blade tip (never more than 0.18 m), one glint. o.bladeW [6] root half-width, o.slitLen [22] slit half-length (plate px); o.knife: a knife
  // blade (straight dark spine, curved steel edge to the tip) and a long slit running up from the blade root (Sol hero 01) instead of the sliver
  const S0 = o.slitAt || [300, 560], dir0 = o.dir || [-0.28, 0.96], dl = Math.hypot(dir0[0], dir0[1]), dir = [dir0[0] / dl, dir0[1] / dl], nr = [-dir[1], dir[0]];
  const dark = mix(sh.col, "#000000", 0.45), crease = mix(sh.col, "#000000", 0.15), BW = o.bladeW ?? 6, SL = o.slitLen ?? 22;
  if (tt >= 0.25) {
    const dent = tt < 0.4 ? ease((tt - 0.25) / 0.15) : Math.max(0.35, 1 - ease((tt - 0.4) / 0.3));
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2 + 0.3, len = 30 * (SL / 22) ** 0.5 * dent, w = 2.2; const e = [S0[0] + cos(a) * len, S0[1] + sin(a) * len], m = [-sin(a) * w, cos(a) * w];
      if (len > 1) out += `<path d="M${n(S0[0] + m[0])},${n(S0[1] + m[1])}L${n(e[0])},${n(e[1])}L${n(S0[0] - m[0])},${n(S0[1] - m[1])}Z" fill="${crease}" opacity="0.55"/>`; }
  }
  if (tt >= 0.4) {
    const op = ease((tt - 0.4) / 0.12), hw = 1.2 + 3.5 * op, a0 = o.knife ? 1.7 * SL * ease((tt - 0.4) / 0.4) : SL, a1 = o.knife ? 0.3 * SL : SL;
    const P0 = [S0[0] - dir[0] * a0, S0[1] - dir[1] * a0], P1 = [S0[0] + dir[0] * a1, S0[1] + dir[1] * a1], Mx = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
    out += `<path d="M${n(P0[0])},${n(P0[1])}Q${n(Mx[0] + nr[0] * hw * 2)},${n(Mx[1] + nr[1] * hw * 2)} ${n(P1[0])},${n(P1[1])}Q${n(Mx[0] - nr[0] * hw * 2)},${n(Mx[1] - nr[1] * hw * 2)} ${n(P0[0])},${n(P0[1])}Z" fill="${dark}"/>`;
    const Lb = 0.18 * (o.pxm ?? 600) * ease((tt - 0.4) / 0.5);
    if (Lb > 1) {
      const tip = [S0[0] + dir[0] * Lb, S0[1] + dir[1] * Lb], w = BW, ink = "#1c1a28";
      if (o.knife) {   // spine on the -nr side (straight), edge on the +nr side bowing out, the dark spine band, a pale bevel line
        const sp = [S0[0] - nr[0] * w * 0.55, S0[1] - nr[1] * w * 0.55], ed = [S0[0] + nr[0] * w, S0[1] + nr[1] * w], q = [S0[0] + dir[0] * Lb * 0.55 + nr[0] * w * 1.05, S0[1] + dir[1] * Lb * 0.55 + nr[1] * w * 1.05];
        out += `<path d="M${n(sp[0])},${n(sp[1])}L${n(tip[0])},${n(tip[1])}Q${n(q[0])},${n(q[1])} ${n(ed[0])},${n(ed[1])}Z" fill="#e4ecf6" stroke="${ink}" stroke-width="${n(px(3.5))}" stroke-linejoin="round"/>`
          + `<path d="M${n(sp[0] + nr[0] * w * 0.3)},${n(sp[1] + nr[1] * w * 0.3)}L${n(S0[0] + dir[0] * Lb * 0.86 - nr[0] * w * 0.1)},${n(S0[1] + dir[1] * Lb * 0.86 - nr[1] * w * 0.1)}" stroke="#5a6478" stroke-width="${n(px(6))}" stroke-linecap="round"/>`
          + `<path d="M${n(S0[0] + dir[0] * Lb * 0.12 + nr[0] * w * 0.55)},${n(S0[1] + dir[1] * Lb * 0.12 + nr[1] * w * 0.55)}L${n(S0[0] + dir[0] * Lb * 0.7 + nr[0] * w * 0.3)},${n(S0[1] + dir[1] * Lb * 0.7 + nr[1] * w * 0.3)}" stroke="#ffffff" stroke-width="${n(px(2.5))}" stroke-linecap="round" opacity="0.8"/>`;
      } else {
        out += `<path d="M${n(S0[0] + nr[0] * w)},${n(S0[1] + nr[1] * w)}L${n(tip[0])},${n(tip[1])}L${n(S0[0] - nr[0] * w * 0.5)},${n(S0[1] - nr[1] * w * 0.5)}Z" fill="#e4ecf6" stroke="${ink}" stroke-width="${n(px(3.5))}" stroke-linejoin="round"/>`
          + `<path d="M${n(S0[0] - nr[0] * w * 0.15)},${n(S0[1] - nr[1] * w * 0.15)}L${n(S0[0] + dir[0] * Lb * 0.8)},${n(S0[1] + dir[1] * Lb * 0.8)}" stroke="#5a6478" stroke-width="${n(px(4))}" stroke-linecap="round"/>`;
      }
      const gt = Math.abs(tt - 0.9); if (gt < 0.15) { const g = [S0[0] + dir[0] * Lb * 0.7, S0[1] + dir[1] * Lb * 0.7]; out += glint(g[0], g[1], px(30) * (1 - gt / 0.15), "#ffffff"); }
    }
  }
  // dew bead: runs down the canvas (stick-slip, never back up), wet trail behind it
  if (o.dew !== false) {
    const D0 = o.dewAt || [470, 150], prog = 0.5 * tt + 0.35 * sin(TAU * 0.5 * tt) / (TAU * 0.5), d = 40 * Math.max(0, prog), bx = D0[0] - 0.18 * d, by = D0[1] + d;
    const wet = mix("#8e9ec0", sh.col, 0.35), r = 9;
    if (d > 2) out += `<path d="M${n(D0[0] - 1.2)},${n(D0[1])}L${n(bx - r * 0.55)},${n(by)}L${n(bx + r * 0.55)},${n(by)}L${n(D0[0] + 1.2)},${n(D0[1])}Z" fill="${wet}" opacity="0.7"/>`;
    out += `<ellipse cx="${n(bx)}" cy="${n(by + 1)}" rx="${r}" ry="${n(r * 1.15)}" fill="${mix("#8e9ec0", sh.col, 0.5)}"/><ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(r * 0.8)}" ry="${n(r * 0.95)}" fill="#b8c4e0"/><circle cx="${n(bx - 2)}" cy="${n(by - 2.5)}" r="1.8" fill="${L.mat?.dew || "#e8f4ff"}"/>`;
  }
  return out + "</g>";
}

// ================================================================ fx2d: mist bands, birds, ripples, glints (flat, hard-edged, deterministic)
const LS = (o) => LIGHT[o.light || "DAWN"] || LIGHT.DAWN;
export function mistBands(t, o = {}) {   // fix r1: no caps / blobs. Each band = o.steps flat hard-edged layers stacked (equal low opacities that add up to
  // the core op), each with its own long wavy top (2 sines, drifting), the top of each inner layer lower and its bottom higher: the edges read soft
  // from hard steps. Rolling in: behind the lead edge every layer's top comes down to the bottom over a ramp (inner layers longer) = a flat tongue.
  const L = LS(o), col = o.col || L.mist?.col || "#d0dcec", base = (L.mist?.low ?? 0.55) / 0.55, opC = (o.op || [0.30 * base, 0.55 * base])[1];
  const x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, nB = o.n ?? 2, speed = o.speed ?? 14, K = o.steps ?? 4, R = rng(o.seed ?? 7), opK = 1 - Math.pow(1 - clamp(opC), 1 / K);
  let lead = null, fromL = true;
  if (o.in) { const u = ease((t - (o.in.t0 ?? 0)) / (o.in.dur ?? 1.5)); fromL = (o.in.from || "left") === "left"; lead = fromL ? lerp(x0 - 60, x1 + 320, u) : lerp(x1 + 60, x0 - 320, u); }
  let s = "";
  for (let b = 0; b < nB; b++) {
    const h = (o.h ?? 70) * (1 - 0.25 * b), yc = (o.y ?? 1000) + b * (o.h ?? 70) * 0.9, wl = 300 + 140 * R(), ph2 = R() * TAU, ramp0 = 1.8 * h;
    for (let k = 0; k < K; k++) {
      const ph = R() * TAU, ins = k / K, step = 16, xs = [], amp = Math.min(0.16 * h, 18);
      let xa = x0 - step, xb = x1 + step;
      if (lead != null) { if (fromL) xb = Math.min(xb, lead); else xa = Math.max(xa, lead); }
      if (xb - xa < 8) continue;
      for (let x = xa; x < xb; x += step) xs.push(x); xs.push(xb);
      const ramp = ramp0 * (1 + 0.8 * ins), top = [], bot = [];
      for (const x of xs) {
        const X = x - speed * t, by = yc + h / 2 - ins * 0.22 * h + h * 0.05 * sin(TAU * X / (wl * 0.7) + ph2);
        let ty = yc - h / 2 + ins * 0.42 * h + amp * (sin(TAU * (X / wl + 0.12 * t) + ph) + 0.45 * sin(TAU * (X / (wl * 0.41) - 0.08 * t) + ph2 + k));
        if (lead != null) { const dlt = fromL ? lead - x : x - lead, f = ease(dlt / ramp); ty = by - (by - ty) * f; }
        top.push([x, Math.min(ty, by - 1)]); bot.push([x, by]);
      }
      const pts = [...top, ...bot.reverse()];
      s += `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z" fill="${col}" opacity="${n(opK * 1000) / 1000}"/>`;
    }
  }
  return s;
}
export function birds(t, o = {}) {
  const L = LS(o), col = o.col || L.dark || "#2a3050", from = o.from || [-40, 300], to = o.to || [1120, 220], nB = o.n ?? 5, S = o.size ?? 28, R = rng(o.seed ?? 11), hz = o.flap ?? 4.5;
  let s = "";
  for (let i = 0; i < nB; i++) {
    const dx = -i * S * 1.4 + (R() - 0.5) * S, dy = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * S * 0.7 + (R() - 0.5) * S * 0.5, ph = R() * TAU, sz = S * (0.8 + 0.4 * R());
    const p = (t - (o.t0 ?? 0)) / (o.dur ?? 3); if (p < 0 || p > 1.15) continue;
    const x = lerp(from[0], to[0], p) + dx, y = lerp(from[1], to[1], p) + dy + 3 * sin(TAU * 0.7 * t + ph), w = sin(TAU * hz * t + ph), ty = -sz * 0.38 * w, h = sz / 2;
    s += `<path d="M${n(x)},${n(y)}Q${n(x - h * 0.45)},${n(y + ty * 0.5 - sz * 0.14)} ${n(x - h)},${n(y + ty)}Q${n(x - h * 0.5)},${n(y + ty * 0.45 + sz * 0.02)} ${n(x)},${n(y + sz * 0.08)}Q${n(x + h * 0.5)},${n(y + ty * 0.45 + sz * 0.02)} ${n(x + h)},${n(y + ty)}Q${n(x + h * 0.45)},${n(y + ty * 0.5 - sz * 0.14)} ${n(x)},${n(y)}Z" fill="${col}"/>`;
  }
  return s;
}
export function ripples(t, o = {}) {
  const L = LS(o), W = L.water || { glit: "#b8d0e8", rip: "#3e5080" };
  if ((o.kind || "rings") === "dashes") {
    const [x0, y0, x1, y1] = o.rect || [0, 1200, 1080, 1900], R = rng(o.seed ?? 5), nD = o.n ?? 14, len = o.len ?? 36, sp = o.speed ?? 10, c1 = o.col || W.rip, c2 = o.col2 || W.glit;
    let s = "";
    for (let i = 0; i < nD; i++) {
      const bx = R(), by = R(), ph = R(), l = len * (0.5 + 0.5 * R()), y = y0 + by * (y1 - y0), th = 2 + 2 * by, x = x0 + (((bx * (x1 - x0) + sp * t) % (x1 - x0)) + (x1 - x0)) % (x1 - x0);
      const on = sin(TAU * (0.4 * t + ph)); if (on < -0.3) continue;
      s += `<rect x="${n(x - l / 2)}" y="${n(y - th / 2)}" width="${n(l)}" height="${n(th)}" rx="${n(th / 2)}" fill="${i % 3 ? c1 : c2}"/>`;
    }
    return s;
  }
  const at = o.at || [540, 1500], every = o.every ?? 0.9, life = o.life ?? 1.8, v = o.v ?? 40, r0 = o.r0 ?? 6, fl = o.flat ?? 0.28, w = o.w ?? 3, col = o.col || W.glit, t0 = o.t0 ?? 0;
  let s = "";
  for (let k = Math.max(0, Math.floor((t - t0 - life) / every)); t0 + k * every <= t; k++) {
    const age = t - t0 - k * every; if (age < 0 || age >= life) continue;
    const r = r0 + v * age, ry = r * fl, ri = Math.max(0.5, r - w), ryi = Math.max(0.3, ry - w * 0.6);
    s += `<path d="M${n(at[0] - r)},${n(at[1])}A${n(r)},${n(ry)} 0 1 0 ${n(at[0] + r)},${n(at[1])}A${n(r)},${n(ry)} 0 1 0 ${n(at[0] - r)},${n(at[1])}ZM${n(at[0] - ri)},${n(at[1])}A${n(ri)},${n(ryi)} 0 1 0 ${n(at[0] + ri)},${n(at[1])}A${n(ri)},${n(ryi)} 0 1 0 ${n(at[0] - ri)},${n(at[1])}Z" fill="${col}" fill-rule="evenodd" opacity="${(0.9 * (1 - age / life)).toFixed(3)}"/>`;
  }
  return s;
}
export function glints(t, o = {}) {
  const L = LS(o), col = o.col || L.water?.glit || "#ffffff", size = o.size ?? 30;
  let s = "";
  if (o.pts) {
    const dur = o.dur ?? 0.3, ats = o.at || [0];
    o.pts.forEach((p, i) => { for (const a of [].concat(p[2] ?? ats[i] ?? ats[0])) { const g = Math.abs(t - a); if (g < dur / 2) s += glint(p[0], p[1], size * (1 - g / (dur / 2)), col); } });
    return s;
  }
  const [x0, y0, x1, y1] = o.rect || [0, 1200, 1080, 1900], R = rng(o.seed ?? 3), hz = o.hz ?? 0.8;
  for (let i = 0; i < (o.n ?? 10); i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), ph = R(), k = R(), v = Math.max(0, sin(TAU * (hz * (0.7 + 0.6 * k) * t + ph))) ** 6; if (v > 0.05) s += glint(x, y, size * (0.5 + 0.5 * k) * v, col); }
  return s;
}
