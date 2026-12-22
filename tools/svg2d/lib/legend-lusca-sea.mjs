// The Lusca (Bahamas, about 1950): THE BREATHING SEA, the one set `lusca-hole` in twelve views + every water helper. W2 (Opus), 21 Dec 2026.
// The sea is a pure function of (view, t, breath). Water moves in every frame. No people, boat, rope or creature in here. Look: legend-lusca-look.mjs (LU). Place, breath and cameras: legend-lusca-plan.mjs (LP).
// ============================== USAGE ==============================
//   import * as SEA from "./legend-lusca-sea.mjs";  import * as LU from "./legend-lusca-look.mjs";  import * as LP from "./legend-lusca-plan.mjs";
//   once per board:  LP.setBreath([{ out: [t0, t1], in: [t0, t1] }, ...]);          (then every helper finds the breath by itself; t = BOARD seconds, never shot seconds)
//   per frame:       LU.resetIds();  const S = SEA.sea("FLAT", t, { mood: ["milk", "threat", 0.3] });     (sea() calls LU.mood for you: call it BEFORE you draw people, boat, creature)
//   one <svg viewBox="0 0 1080 1920">:  LU.defs() + S.back + S.water + [things seen in / through the water: arms in the hole, SEA.under(...)] + S.mid + [boat, people, hands] + S.front
//                                       + `<g style="mix-blend-mode:screen">${S.light}</g>` + LU.grade() + LU.vignette() + LU.grain(seed)          (SEA.draw(view, t, { ...o, people: (S) => svg }) does exactly this)
//   Shots 1, 37 (SPLIT) go through split():  ... S.back + S.water + S.mid + SEA.split(above, below, t, { sea: S }) + S.front ...       above = boat + people, below = arms + the hand under water
//
// sea(view, t, o) -> { back, water, mid, front, light, cam, breath, wl(x), wlAt([x, y])(x), at, view, lamp (SHAFT only) }
//   back   sky (bands, stars, drifting clouds, moon), shore + palms + the one lit window, far water, the pale shallows, the lip, the hole, the sand (ripples, stones, net of light).   water  the moving surface: window glints, swell dome, wavelets, moon road, sink.
//   mid    the bubbles of the out-breath (o.bubbles false = off, then call bubbles() yourself) + the shelf (SPLIT).   front  what lies over legs / hull: corner reef + coral, the meniscus (SPLIT).   light  screen layer (SHAFT: the flame; its halo lies in mid, behind the boat; LU.grade() spares it).
//   wl(x)  the moving waterline (screen y at px x) at the view's usual place (FLAT + CLEAR: HOLD, FLAT-E: WADE, BOAT-* + LINE: the hull's near side, SPLIT: the whole line).  wlAt([x, y]) = the same for a plan point.  wl.y0 = the calm height, wl.s = px per cm there.
//   at     px anchors { x, y, s, k }: LAND STAND WADE HOLD EDGE (feet on the sand; .wl = the water surface above them), boat, hole, moon { x, y, r }; FLAT also BOY (the boy's feet beside Papa on HOLD); SPLIT { moon, hole { x, y, rx, ry }, boat, shelf (the boy's feet in 37) }; SHAFT { eye { x 540, y 1500, w 480 } }.
//   o      breath   a breath() result, default LP.breath(t).
//          mood     "lantern" | [a, b, u] (as LU.mood); default the view's own; false = keep the current mood.
//          dx, dy   the boat's plan place (cm) for BOAT-A, BOAT-B, BOAT-S (e.g. BOAT1: dx 430): the camera rides with the boat, the hole stays put.    vel [vx, vy] cm/s = the boat's speed, so the wavelets run past it (rowing: [40, 0]; held: leave out).
//          over     camera pushes { F, cx, cy, C, yaw, pitch }: sky, shore, water and anchors follow. Close shots = a bigger F + cx / cy (24, 28, 31, 36: FLAT F 900-1300; 33-35: CLEAR F 1800-2600; 2: LINE F 2200).
//          lamp     0..1 warm lantern glints on the water (BOAT-*, LINE; default from the mood; 0 when the lantern is gone).      shelf 1  SPLIT, shot 37: the sand shelf at the right, top y ~1290 (x 640-1080).
//          d, light SHAFT: the lantern's depth 0..1 and light = brightness 1..0 (23: light -> 0 in 6 f) or { x, y, r, on }: px of the flame, px radius of its round halo (default 260 at d 0 .. 200 at d 1), brightness; what you leave out comes from d.      bubbles false.   seed.
//          pool     [x, y, r] FLAT, FLAT-E, CLEAR: the soft pool of pale sand, plan cm (default the figures' place: HOLD, WADE; FLAT r 74 = ~310 px), e.g. pool: [...LP.PLACES.STAND, 80]; false = none.
// VIEWS (LP.VIEWS holds the cameras; default mood; what to know)
//   SPLIT lantern   flat cheat: LP.camera("SPLIT", { dx }) px. Wavy pale line at y 980 (moves with breath.level x 5.6 px), mouth centre (540, 1660) rx 440 ry 105. In the in-breath a turning funnel runs from the surface to the mouth.
//   UNDER threat    hull centre (540, ~600), ~850 px long; the rock rim y ~1000, black below y 1500: arms come up from there.         LINE lantern  near hull side at y ~1000-1030, open water below it.
//   BOAT-A lantern / BOAT-B lantern / BOAT-S threat   horizon y ~720 / 703 / 756, the pale rim just under it, dark hole water all round. Draw the boat whole; only BOAT-S and LINE get cut(kind "hull") (in A and B the near hull edge is not level).
//   HIGH threat     straight down: black disc r 440 at (540, 1000), pale ring, coral gardens; the moon's glint at (758, 786) is the "catchlight" of the eye: keep it free.      RIM threat  sky y < 667, the lip from the lower left to the middle; bare from breath.sink > .5.
//   SHAFT deep      rock rings closing on (540, 1490); use shaft().      FLAT milk  horizon y 440, the whole hole y 520-690, people on the HOLD line k ~107 at F 650 (a push to F 850 gives 140), waterline ~1280.     FLAT-E milk  window at the right.     CLEAR milk  the hole's edge at the top, HOLD at (683, 1404).
//   FLAT, FLAT-E, CLEAR = a moonlit night (mean 34-40 %): flat wavy bands of light on the sand (no cells), FLAT with one glitter column under the moon. "empty" = the same night, colder. BOAT-S by threat is lifted to ~27 % inside sea().
//   Later FLAT / CLEAR shots darken by mood: 24-25 "milk", 26-31 ["milk", "threat", .1 -> .45], 32-37 "empty".
//
// THE BREATH ON SCREEN (all automatic inside sea()): out = the surface rises and domes, long highlights slide off it, bubbles roll and burst; hold = flat, high, no bubbles; in = the surface drops, foam streaks turn and run to the hole (faster near it), the foam ring tightens on the edge, sand lines are dragged.
//   bubbles(view | S, t, b, o) -> svg   lumps that roll up, stand, burst. o { count 54, big 1 (size), at [x, y] cm (default the boat; FLAT / CLEAR: the hole), r cm, amount 0..1 (default b.bubbles) }. Under water (SPLIT, UNDER) they rise from the hole.
//   surfH(x, y, b, view) -> cm          the surface over a plan point (level + dome - funnel). Boat h = breath(t).level fits it in every boat view.
//   pull([x, y], t, o) -> [dx, dy] cm   how far a loose thing has drifted toward the hole since the in-breath began (spirals a little, faster near the hole). o { k 1 (1.5 = light: cork, rope end; .5 = heavy), stop 60 (cm from the middle), keys, time (s of pulling, instead of t) }.
//                                       It returns to 0 about 9 s after the breath: freeze the value yourself if the thing stays where it went.      drain(t) = seconds of pulling so far.
//   rings(list, t, sq = .3) -> svg      contact rings: [{ x, y, k = 60 (px radius), t0, n = 3, life = 2.2, every }] px; every = repeat each e s. The tug on the rope, a drip, a hand breaking the surface.
//
// THINGS IN THE WATER
//   cut(view | S, svg, o) -> svg   a body or hull drawn WHOLE (feet on the sand: S.at.HOLD, y = the sand) and cut at the moving waterline: reflection (fades out over 200 px under a hull) + refracted, wavering, water-tinted part below, the dry part, dark wet band, bright line, contact rings.
//        o { x0, x1 px (the width AT the waterline; arms may reach outside it), p [x, y] = the plan point it stands on (sets the waterline) or y px, kind "legs" (default) | "hull", h px = how far down it shows (legs 300, hull 60), refract, mirror, rings false, t }.
//        FLAT: SEA.cut(S, papaSvg, { p: LP.PLACES.HOLD, x0: S.at.HOLD.x - 60, x1: S.at.HOLD.x + 60 }).   HULL: SEA.cut(S, boatSvg, { kind: "hull", x0: 0, x1: 1080, h: 50 }).  The svg is used through <use>: it weighs once. One cut() per person.
//   under(svg, view | S, t, o)     things seen THROUGH clear water (the arm on the sand, feet and rope in CLEAR): water tint, 3 px waver, the net of light over them. o { y0, y1, x0, x1 px = its box (give it: cheaper), tint .2, light .34, still true = no waver, slice 40 }.
//   waver([x, y], t, a = 3)        the same waver on a point: for a spline (arm, rope) move its points with this and pass still: true.
//   split(above, below, t, { sea: S })  the two halves joined at the pale wavy line.
//   shaft(d, t, o { light 1 | { x, y, r, on }, over }) -> { x, y (px of the lantern), s, k (boat scale there: 400 cm x s = 300 px at d 0, 75 px at d 1), z (cm down), r (px halo radius, flickers), R, on, plan [x, y, h] (for boatPoint poses), lit(x, y) 0..1 = how much light a px gets: the arms }
//   unproject(view, px, py, h = 0, o) -> [x, y, h]   the plan point under a px on the plane h.
// Weight (KB): SPLIT 70-110, boat views 40-110, HIGH 130, RIM 125, SHAFT 87, FLAT 120 (205 in the in-breath), CLEAR 130 (185), HIGH up to 215. LU.grain() adds ~85 of its own. Deterministic: hash seeds only.   Proof: legend-lusca-sea-proof.mjs.
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
const { M, E, n, lerp, clamp, hash, mix } = LU;
const TAU = Math.PI * 2, RAD = Math.PI / 180, fr = (x) => x - Math.floor(x), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const r0 = (v) => Math.round(v), r1 = (v) => (Math.abs(v) >= 30 ? Math.round(v) : Math.round(v * 10) / 10), c2 = (x, y) => `${r1(x)},${r1(y)}`, short = (d) => d.replace(/(\.\d)\d+/g, "$1");
const P = (d, f, op = 1, ex = "") => (d ? `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${n(op)}"` : ""}${ex}/>` : "");
const S = (d, c, w, op = 1, ex = "") => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${n(op)}"` : ""}${ex}/>` : "");
const polyD = (a) => (a.length < 3 ? "" : "M" + a.map((p) => c2(p[0], p[1])).join("L") + "Z"), curve = (a, closed = true, ten = 0.5) => (a.length < 3 ? "" : short(LU.smoothPath(a.map((p) => [Math.round(p[0]), Math.round(p[1])]), closed, ten)));
const line = (a) => "M" + a.map((p) => c2(p[0], p[1])).join("L");
// a wavelet: a sinuous sliver L long, w thick, a = its bend (px); all of one tone go into ONE path
const wav = (x, y, L, w, a = 0) => { const x0 = x - L / 2; return `M${c2(x0, y)}c${c2(L * 0.33, -a - w * 0.5)} ${c2(L * 0.66, a - w * 0.5)} ${c2(L, 0)}c${c2(-L * 0.34, a + w)} ${c2(-L * 0.67, -a + w)} ${c2(-L, 0)}z`; };
class Tones { constructor() { this.m = new Map(); } add(tone, d) { this.m.set(tone, (this.m.get(tone) ?? "") + d); } svg(order) { return order.map(([k, col, op = 1]) => P(this.m.get(k), col, op)).join(""); } }

// ---------------------------------------------------------------- the views' painted side (mood, moon + shore in px of the untouched view, the ref point of the waterline)
const VC = {
  SPLIT: { mood: "lantern", moon: [760, 130, 105] }, UNDER: { mood: "threat" }, LINE: { mood: "lantern", ref: [-55, 74], road: 330 },
  "BOAT-A": { mood: "lantern", ref: [30, 74], house: 118, palms: [40, 74, 190, 232, 262], hills: [[-60, 330, 26], [690, 1140, 15]] }, "BOAT-B": { mood: "lantern", ref: [-60, 74], moon: [868, 160, 82], road: 868, hills: [[-60, 250, 12], [560, 1140, 16]], palms: [1010, 1046] },
  "BOAT-S": { mood: "threat", ref: [-40, 74], moon: [890, 150, 78], road: 890, hills: [[-60, 420, 20], [760, 1140, 14]], palms: [92, 130, 330] }, HIGH: { mood: "threat" }, RIM: { mood: "threat", ref: [790, 0], moon: [842, 170, 80], road: 842, hills: [[420, 1140, 22]], palms: [520, 560, 1010] },
  SHAFT: { mood: "deep" }, FLAT: { mood: "milk", ref: LP.PLACES.HOLD, moon: [850, 158, 84], road: 850, house: 112, palms: [34, 62, 178, 214, 246], hills: [[-60, 340, 30], [610, 1140, 17]] },
  "FLAT-E": { mood: "milk", ref: LP.PLACES.WADE, house: 985, palms: [905, 936, 1034, 1062, 1090], hills: [[720, 1140, 36], [-60, 360, 14]] }, CLEAR: { mood: "milk", ref: LP.PLACES.HOLD },
};
export const VIEW_NAMES = Object.keys(LP.VIEWS);
const SS = LP.VIEWS.SPLIT.s, WL = LP.VIEWS.SPLIT.wl;

// ---------------------------------------------------------------- the state of one frame
let C = null;   // { name, v, cam, base, t, b, dr, o, vc, hor, hor0, zoom, seed }
// how long the ring has been pulling (s): the integral of breath().ring over the last 9 s. It only grows while the water runs, so tightening and drift are smooth
export function drain(t, keys) { let s = 0; for (let i = 0; i < 90; i++) { const u = t - i * 0.1; if (u < 0) break; s += (keys ? LP.breath(u, keys) : LP.breath(u)).ring * 0.1; } return s; }
export function pull(p, t, o = {}) {
  const x = p[0], y = p[1], r = Math.hypot(x, y) || 1, d = o.time ?? drain(t, o.keys); if (d <= 0) return [0, 0];
  const v = 62 * (o.k ?? 1) * Math.pow(700 / Math.max(260, r), 1.15), go = Math.min((v * d * d) / (d + 0.7), Math.max(0, r - (o.stop ?? 60))), a = Math.atan2(y, x) + (go / Math.max(420, r)) * 0.55, q = r - go;
  return [Math.cos(a) * q - x, Math.sin(a) * q - y];
}
function ctx(view, t = 0, o = {}) {
  if (view && view.ctx) return view.ctx;
  const name = view, v = LP.VIEWS[name]; if (!v) throw new Error(`lusca sea: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  const pos = { dx: o.dx ?? 0, dy: o.dy ?? 0 }, cam = LP.camera(name, { ...pos, over: o.over ?? {} }), base = LP.camera(name, pos), b = o.breath ?? LP.breath(t);
  let dr = drain(t); if (dr === 0 && b.ring > 0) dr = b.ring * 1.4;
  const flat = v.flat || Math.abs(v.pitch) > 60, hor = flat ? null : cam.v.cy - cam.v.F * Math.tan(cam.v.pitch * RAD), hor0 = flat ? null : v.cy - v.F * Math.tan(v.pitch * RAD);
  return { name, v: cam.v, cam, base, t, b, dr, o, vc: VC[name], hor, hor0, zoom: cam.flat ? 1 : cam.v.F / v.F, seed: o.seed ?? 1 };
}
// height of the surface over a plan point: the level, the dome of the out-breath, the funnel of the in-breath (cm)
const DOME = { FLAT: 3, "FLAT-E": 1.6, HIGH: 0, CLEAR: 1.4 };
export function surfH(x, y, b = C?.b ?? LP.breath(0), name = C?.name) {
  if (name && (name.startsWith("BOAT") || name === "LINE")) { const q = Math.hypot(x - (C?.o.dx ?? 0), y - (C?.o.dy ?? 0)) / 640; return b.level - 13 * b.swell * Math.min(4, q * q) + 30 * b.sink * q * q * Math.exp(1 - q * q); }   // seen from the boat: it rides on top of the dome, then sits in the bottom of a dish (0 at the hull, so boat h = breath.level fits)
  const r = Math.hypot(x, y), k = DOME[name] ?? 1; return b.level + 30 * k * b.swell * Math.max(0, 1 - (r / 700) ** 2) - 34 * b.sink * Math.exp(-((r / 520) ** 2));
}
// screen px -> plan point on the plane h
function unproj(cam, px, py, h = 0) {
  const v = cam.v, th = v.yaw * RAD, pi = v.pitch * RAD, f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0], u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], a = (px - v.cx) / v.F, c = -(py - v.cy) / v.F;
  const d = [0, 1, 2].map((i) => f[i] + r[i] * a + u[i] * c), k = (h - v.C[2]) / d[2]; return !(k > 0) || k > 1e6 ? null : [v.C[0] + d[0] * k, v.C[1] + d[1] * k, h];
}
export const unproject = (view, px, py, h = 0, o = {}) => unproj(ctx(view, o.t ?? 0, o).cam, px, py, h);
const ringPts = (r, h, amp, seed, cx, cy, sp, k = 56) => Array.from({ length: k }, (_, i) => { const a = (i / k) * TAU, q = r * (1 + amp * (Math.sin(a * 5 + seed) * 0.4 + Math.sin(a * 11 + seed * 2.3 + C.t * sp) * 0.35 + jit(seed * 31 + i, 0.35))), x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q; return [x, y, typeof h === "function" ? h(x, y) : h]; });
const ring3 = (r, h, amp = 0, seed = 1, cx = 0, cy = 0, sp = 0) => { const pts = ringPts(r, h, amp, seed, cx, cy, sp); return pts.every((p) => C.cam.depth(p) > 20) ? curve(pts.map((p) => { const q = C.cam.project(p); return [q.x, q.y]; }), true, 0.5) : polyD(C.cam.poly(pts, 20)); };

// ---------------------------------------------------------------- moving marks: each mark is born, slides, thins out, and comes back somewhere else (no pop, no loop seam)
// fn(P plan point, q screen point, i, e 0..1 its size now, sd seed of this life) paints it
function marks(cnt, seed, o, fn) {
  const { cam, base, t } = C, life = o.life ?? 3, V = C.o.vel ?? [0, 0], dr = o.drift ?? [9, 5], y0 = Math.max(0, (C.hor0 ?? 0) + 4), y1 = 1960;
  for (let i = 0; i < cnt; i++) {
    const c = t / life + hash(seed + i * 1.37), cy = Math.floor(c), u = c - cy, sd = seed + i * 7.13 + cy * 101.7, px = lerp(-90, 1170, hash(sd)), py = lerp(y0, y1, Math.pow(hash(sd + 1), o.pow ?? 1.35)), h = o.h ?? 0;
    let p = unproj(base, px, py, h); if (!p) continue; if (o.h == null) p = unproj(base, px, py, surfH(p[0], p[1])) ?? p; const k = (u - 0.5) * life; let x = p[0] + (dr[0] - V[0]) * k, y = p[1] + (dr[1] - V[1]) * k;
    if (C.b.ring > 0.01 && h === 0) { const rr = Math.hypot(x, y) || 1, g = C.b.ring * 60 * k * Math.pow(700 / Math.max(300, rr), 1.2), a = Math.atan2(y, x) + (g / rr) * 0.8, q2 = Math.max(80, rr - g); x = Math.cos(a) * q2; y = Math.sin(a) * q2; }
    const z = o.h == null ? surfH(x, y) : o.h; if (cam.depth([x, y, z]) < 26) continue; const q = cam.project([x, y, z]); if (q.x < -160 || q.x > 1240 || q.y > 2000 || q.y < -40) continue;
    fn([x, y], q, i, Math.pow(Math.sin(Math.PI * u), 0.6), sd);
  }
}
const graze = (q) => clamp((q.y - (C.hor ?? -900)) / C.v.F / 0.9);   // 0 at the horizon .. 1 steep
const rOf = (p) => Math.hypot(p[0], p[1]), panX = (x) => C.v.cx + (x - LP.VIEWS[C.name].cx) * C.zoom;
// the wavelets of every surface: dark troughs, pale crests, moon glints, warm glints near the lantern
function wavelets(dense = 1, o = {}) {
  const T = new Tones(), lamp = C.o.lamp ?? (C.name.startsWith("BOAT") || C.name === "LINE" ? 1 - LU.threat() * 0.7 : 0), L0 = [178 + (C.o.dx ?? 0), C.o.dy ?? 0], road = C.vc.road;
  marks(Math.round(400 * dense), 40 + C.seed, { pow: o.pow, life: 3.4 }, (p, q, i, e, sd) => {
    const g = graze(q), inH = rOf(p) < 690, L = clamp(q.s * (14 + 44 * Math.pow(hash(sd + 3), 1.8)), 16, 270) * (0.55 + 0.45 * e) * (o.L ?? 1), w = Math.max(1.6, L * lerp(0.05, 0.12, g) * (0.6 + 0.7 * hash(sd + 4))) * e, a = L * 0.11 * (hash(sd + 5) - 0.15);
    const sh = SHOAL(C.name), roll = hash(sd + 6) * (sh ? 0.92 : 1), warm = lamp > 0.15 && Math.hypot(p[0] - L0[0], p[1] - L0[1]) < 330 && hash(sd + 7) < 0.3 * lamp;
    T.add(warm ? "warm" : inH ? (roll < 0.34 ? "hd" : roll < 0.78 ? "hm" : roll < 0.93 ? "hp" : "gl") : roll < 0.36 ? "dk" : roll < 0.62 ? "md" : roll < 0.93 ? "pl" : "gl", wav(q.x, q.y, L, w, a));
    if (road && !sh && Math.abs(q.x - panX(road)) < 60 + 200 * g && roll > 0.68) T.add("gl", wav(q.x + 6, q.y + w, L * 0.55, w * 0.8, a));
  });
  const k = o.op ?? 1;
  return T.svg([["dk", mix(M.waterMid, M.waterFar, SHOAL(C.name) ? 0.8 : 0.45), (SHOAL(C.name) ? 0.6 : 0.5) * k], ["hd", M.hole, 0.65 * k], ["md", M.waterMid, 0.55 * k], ["hm", mix(M.waterMid, M.waterFar, 0.4), 0.62 * k], ["hp", M.waterPale, 0.6 * k], ["pl", SHOAL(C.name) ? M.milkD : M.milk, 0.62 * k], ["gl", M.glint, 0.85 * k], ["warm", mix(E.lantern, M.waterMid, 0.18), 0.8 * k]]);
}
// the moon's road: rows of short glints under the moon, wider toward us, broken over the hole, bent while the ring turns
function moonRoad(mx, rows = 46) {
  if (mx == null) return ""; const { t } = C, T = new Tones(), x0 = panX(mx), hor = Math.max(-40, C.hor ?? 0), y1 = 1800;
  for (let i = 0; i < rows; i++) {
    const y = hor + 6 + (y1 - hor) * Math.pow((i + 0.5) / rows, 1.75), g = (y - hor) / (1920 - hor), wd = 26 + 210 * g, pl = unproj(C.cam, clamp(x0, 0, 1080), y, 0), d = pl ? rOf(pl) : 9e3, inH = d < 700, edge = Math.abs(d - 730) < 60;
    for (let j = 0; j < 3; j++) {
      const sd = 900 + i * 13 + j * 5, tw = 0.5 + 0.5 * Math.sin(t * (1.5 + 1.8 * hash(sd)) + hash(sd + 1) * TAU); if (inH ? hash(sd + 2) < 0.72 : j === 2 && hash(sd + 2) < 0.4) continue;
      const bend = C.b.ring * 60 * Math.sin(y * 0.02 + t * 3) + C.b.swell * 26 * Math.sin(y * 0.03 - t * 2), x = x0 + jit(sd + 3, wd * 0.5) + bend + 9 * Math.sin(t * 1.3 + i), L = (30 + 130 * g) * (0.5 + hash(sd + 4)) * (0.5 + 0.7 * tw) * (edge ? 1.5 : 1), w = Math.max(2.4, 5 + 13 * g) * (0.35 + 0.75 * tw);
      T.add(inH ? "in" : j ? "b" : "a", wav(x, y, L, w, L * 0.05));
    }
  }
  return T.svg([["b", M.milk, 0.75], ["a", M.glint, 0.95], ["in", mix(M.glint, M.waterMid, 0.35), 0.75]]);
}
// FLAT: the moon's glitter = ONE column of flat slivers under the moon, dense at the horizon, breaking up and gone before it reaches the figures
function glitter(mx) {
  const { t, hor, zoom: z } = C, T = new Tones(), x0 = panX(mx);
  for (let i = 0, y = 7; y < 740; i++, y += 9 + y * 0.034) {
    const u = y / 740, p = unproj(C.cam, clamp(x0, 0, 1080), hor + y * z, 0), d = p ? rOf(p) : 9e3, inH = d < 700; if (hash(i + 1301) < u * 0.45 || (inH && i % 3 === 0)) continue;
    for (let j = 0; j < 2; j++) { const sd = 1310 + i * 7 + j * 3, tw = 0.5 + 0.5 * Math.sin(t * (1.6 + 1.7 * hash(sd)) + hash(sd + 1) * TAU); if (j && hash(sd + 2) < 0.35 + 0.4 * u) continue; const L = (62 + 92 * hash(sd + 3)) * (1 - 0.45 * u) * (0.7 + 0.4 * tw) * z, w = (4 + 6 * u) * (0.5 + 0.6 * tw) * z, bend = C.b.ring * 40 * Math.sin(y * 0.03 + t * 3) + C.b.swell * 14 * Math.sin(y * 0.04 - t * 2); T.add(inH ? "in" : hash(sd + 5) < 0.7 ? "a" : "b", wav(x0 + jit(sd + 4, 58 * z) + bend + 6 * Math.sin(t * 1.2 + i), hor + y * z + jit(sd + 6, 3), L, w, L * 0.02)); }
  }
  return T.svg([["b", M.milk, 0.8], ["a", M.glint, 0.95], ["in", mix(M.glint, M.waterMid, 0.45), 0.8]]);
}
// the net of light on the sand (stroke curves on the plane h, cells c cm); keep(x, y) says where; win = [x0, x1, y0, y1] plan
function net(c, h, win, keep, w = 3, sd = 7) {
  const { cam, t } = C, R = c * 0.577, vx = (x, y) => { const k = Math.round((x / c) * 2) * 31.7 + Math.round(y / R * 2) * 113.3 + sd; return [x + jit(k, c * 0.15) + c * 0.1 * Math.sin(t * 1.25 + hash(k + 1) * TAU), y + jit(k + 2, c * 0.15) + c * 0.1 * Math.cos(t * 1.05 + hash(k + 3) * TAU)]; };
  let a = "", b = ""; const bad = (p) => !keep(p[0], p[1]) || cam.depth([p[0], p[1], h]) < 30;
  for (let j = Math.floor(win[2] / (R * 1.5)); j <= win[3] / (R * 1.5); j++) for (let i = Math.floor(win[0] / c); i <= win[1] / c; i++) {
    const x = (i + (j % 2 ? 0.5 : 0)) * c, y = j * R * 1.5; if (bad([x, y])) continue; const hs = hash(i * 3.1 + j * 7.7 + sd), g = cam.project([x, y, h]); if (g.x < -100 || g.x > 1180 || g.y < -40 || g.y > 1980 || hs < 0.06) continue;
    const v = Array.from({ length: 6 }, (_, m) => { const an = (m + 0.5) * TAU / 6, q = vx(x + Math.cos(an) * R, y + Math.sin(an) * R); return bad(q) ? null : cam.project([q[0], q[1], h]); }); if (v.some((q) => !q)) continue;
    const md = v.map((q, m) => { const e = v[(m + 1) % 6]; return [(q.x + e.x) / 2, (q.y + e.y) / 2]; }), d = `M${r0(md[5][0])},${r0(md[5][1])}` + v.map((q, m) => `Q${r0(q.x)},${r0(q.y)} ${r0(md[m][0])},${r0(md[m][1])}`).join(""); if (hs < 0.55) a += d; else b += d;
  }
  return [a, b, w];
}
const netSvg = ([a, b, w], col, op) => S(a, col, w * 0.6, op * 0.8) + S(b, col, w * 1.25, op);

// the shallows by night (FLAT, FLAT-E, CLEAR): flat wavy bands of light instead of closed cells. Rows across the view, closer together toward the horizon; they swell, part and glide, never pop
const SHOAL = (name) => name.startsWith("FLAT") || name === "CLEAR";
function bandsD() {
  const { cam, base, t, hor0, o } = C, turned = o.over && (o.over.C || o.over.yaw != null || o.over.pitch != null), xa = turned ? -500 : -90, xb = turned ? 1580 : 1170, yb = turned ? 2500 : 1960; let a = "", b = "";
  for (let y = hor0 + 26, i = 0; y < yb; i++) {
    const dy = y - hor0, gap = Math.min(48, 10 + dy * 0.036), wl = 150 + dy * 0.44, st = Math.max(34, wl / 5), W0 = clamp(gap * 0.27, 2.6, 14), p1 = hash(i + 1201) * TAU, p2 = hash(i + 1202) * TAU, p3 = hash(i + 1203) * TAU; let up = [], dn = [];
    const flush = () => { if (up.length > 2) { const all = up.concat(dn.reverse()), m = all.map((p, k) => { const q = all[(k + 1) % all.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }), d = `M${r0(m.at(-1)[0])},${r0(m.at(-1)[1])}` + all.map((p, k) => `Q${r0(p[0])},${r1(p[1])} ${r0(m[k][0])},${r0(m[k][1])}`).join("") + "z"; if (i % 2) a += d; else b += d; } up = []; dn = []; };
    for (let x = xa; x <= xb; x += st) {
      const w = clamp(0.42 + 0.75 * Math.sin((x / wl) * 2.3 + p3 + t * 0.42) + 0.25 * Math.sin((x / wl) * 5.1 - p1 - t * 0.6)), yy = y + gap * (0.36 * Math.sin((x / wl) * 6.1 + p1 + t * 0.7) + 0.2 * Math.sin((x / wl) * 10.7 + p2 - t * 0.95));
      const g = unproj(base, x, yy, -46); if (!g || !outside(g[0], g[1]) || cam.depth(g) < 26) { flush(); continue; } const q = cam.project(g); if (q.x < -260 || q.x > 1340 || q.y > 2040 || q.y < -60) { flush(); continue; }
      const h = 0.5 * W0 * C.zoom * w; up.push([q.x, q.y - h - 0.2]); dn.push([q.x, q.y + h + 0.2]); if (w === 0) { flush(); up.push([q.x, q.y - 0.2]); dn.push([q.x, q.y + 0.2]); }
    }
    flush(); y += gap;
  }
  return [a, b];
}
const caustics = (net, op) => (SHOAL(C.name) ? P(net[0], M.sandLit, op) + P(net[1], M.sandLit, op * 0.8) : netSvg(net, M.sandLit, op));
// the soft pool of pale sand round the figures: stepped wavy patches, no edge you can point at. [x, y, r] plan cm, default the view's place; false = none
function sandPool() {
  const v = C.o.pool ?? BOT[C.name].pool; if (!v) return ""; const [x, y, r] = v, p = [x, y, -48]; if (C.cam.depth(p) < 40) return ""; const q = C.cam.project(p), R = r * q.s; let s = "";
  for (const [k, op] of [[1.28, 0.16], [1.08, 0.2], [0.88, 0.24], [0.66, 0.3]]) s += P(curve(Array.from({ length: 26 }, (_, i) => { const an = (i / 26) * TAU, f = R * k * (1 + 0.07 * Math.sin(an * 3 + k * 9 + C.t * 0.5) + 0.05 * Math.sin(an * 7 - k * 5 - C.t * 0.8)); return [q.x + Math.cos(an) * f, q.y + Math.sin(an) * f * 0.62]; }), true, 0.5), M.sand, op);
  return s;
}
// ---------------------------------------------------------------- sky, moon, clouds, shore (painted in px of the untouched view; a pushed camera carries them along)
function moonDisc(x, y, r) {
  const c = (rr, sd, a = 0.01, cx = x, cy = y) => curve(Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * TAU, q = rr * (1 + jit(sd + i, a)); return [cx + Math.cos(an) * q, cy + Math.sin(an) * q]; }), true, 0.5), cr = mix(M.moonDisc, M.moonHalo, 0.28);
  let s = P(c(r * 1.98, 5, 0.012), M.moonHalo, 0.16) + P(c(r * 1.48, 25, 0.012), M.moonHalo, 0.26) + P(c(r, 45), M.moonDisc) + P(c(r * 0.9, 65, 0.015, x + r * 0.05, y + r * 0.05), mix(M.moonDisc, M.moonHalo, 0.09));
  for (const [a, b, q] of [[-0.42, -0.5, 0.13], [0.3, -0.62, 0.09], [0.62, -0.2, 0.16], [-0.62, 0.05, 0.1], [0.1, 0.16, 0.12], [-0.18, 0.62, 0.17], [0.52, 0.42, 0.1], [-0.1, -0.14, 0.06], [0.24, 0.72, 0.07]]) s += P(c(r * q, 80 + a * 10, 0.1, x + a * r, y + b * r), cr, 0.75);
  return s;
}
function clouds(y0, y1, cnt = 5) {
  const { t } = C; let a = "", b = "", curl = "";
  for (let i = 0; i < cnt; i++) {
    const w = 300 + 300 * hash(i + 610), x = -300 + ((hash(i + 600) * 1700 + t * (5 + 5 * hash(i + 620))) % 1700), y = lerp(y0, y1, (i + 0.5) / cnt) + jit(i + 630, 26);
    a += wav(x, y, w, 26 + 12 * hash(i + 640), 6); b += wav(x + w * 0.16, y - 15, w * 0.6, 15, 3) + wav(x - w * 0.34, y + 17, w * 0.5, 11, 3);
    if (i % 2 === 0) { const r = 24 + 10 * hash(i + 650), cx = x + w * 0.3, cy = y - 12; curl += `M${c2(cx - r * 4.4, cy + 9)}C${c2(cx - r * 2, cy + 6)} ${c2(cx + r * 1.5, cy + r * 0.5)} ${c2(cx + r * 1.15, cy - r * 0.7)}C${c2(cx + r * 0.9, cy - r * 1.8)} ${c2(cx - r * 0.8, cy - r * 1.7)} ${c2(cx - r * 0.7, cy - r * 0.6)}C${c2(cx - r * 0.6, cy + r * 0.1)} ${c2(cx + r * 0.4, cy)} ${c2(cx + r * 0.35, cy - r * 0.65)}`; }
  }
  return P(a, M.cloud, 0.85) + P(b, mix(M.cloud, M.sky2, 0.5), 0.8) + S(curl, mix(M.cloud, M.sky2, 0.6), 6.5, 0.85);
}
function stars(y1, cnt = 26) { let s = ""; for (let i = 0; i < cnt; i++) { const r = (1.7 + 2.6 * hash(i + 520)) * (0.75 + 0.35 * Math.sin(C.t * (1 + 2 * hash(i + 530)) + i)), x = hash(i + 500) * 1080, y = 20 + hash(i + 510) * (y1 - 40); s += `M${c2(x - r, y)}l${c2(r, -r * 1.25)} ${c2(r, r * 1.25)} ${c2(-r, r * 1.25)}z`; } return P(s, M.star, 0.9); }
function skyBands(y1, y2 = y1 + 6) {
  let s = `<rect x="-900" y="-900" width="2880" height="${r0(y2 + 900)}" fill="${M.sky0}"/>`; const k = 7;
  for (let i = 1; i <= k; i++) { const y = lerp(0, y1, Math.pow(i / (k + 1), 0.85)), u = i / k, col = u < 0.5 ? mix(M.sky0, M.sky1, u * 2) : mix(M.sky1, M.sky2, u * 2 - 1); s += P(`M-900,${r0(y2)}V${r0(y)}` + Array.from({ length: 13 }, (_, j) => `Q${r0(-900 + j * 230 + 115)},${r0(y + jit(i * 17 + j, 16))} ${r0(-900 + (j + 1) * 230)},${r0(y + jit(i * 23 + j, 9))}`).join("") + `V${r0(y2)}Z`, col); }
  return s;
}
function palm(x, y, h, sd) {
  const lean = jit(sd, 0.35), tx = x + h * lean, ty = y - h, sw = 0.05 * Math.sin(C.t * 0.8 + sd); let d = "";
  for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.02 + (i / 7) * 0.96) + jit(sd + i, 0.12) + sw, L = h * (0.44 + 0.16 * hash(sd + i + 3)); d += `M${c2(tx, ty)}Q${c2(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.8)} ${c2(tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.55 + L * 0.34)}Q${c2(tx + Math.cos(a) * L * 0.42, ty + Math.sin(a) * L * 0.42 + L * 0.1)} ${c2(tx, ty)}z`; }
  return P(short(LU.taper([[x, y], [x + h * lean * 0.35, y - h * 0.5], [tx, ty]], h * 0.11, h * 0.055, 0, sd)) + d, M.palm);
}
function shore(y) {
  const { vc } = C, big = C.name.startsWith("FLAT"); let s = "";
  for (const [a, b, h] of vc.hills ?? []) { const N = 12, pts = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [lerp(a, b, u), y - h * Math.pow(Math.sin(Math.PI * clamp(u * 0.94 + 0.03)), 0.5) * (0.72 + 0.4 * hash(a + i * 3.3))]; }); s += P(curve([[a, y + 5], ...pts, [b, y + 5]], true, 0.5), M.shore) + P(curve([[a + 40, y + 5], ...pts.slice(2, -2).map(([x, q]) => [x, q + (y - q) * 0.45]), [b - 40, y + 5]], true, 0.5), M.palm, 0.8); }
  (vc.palms ?? []).forEach((x, i) => { s += palm(x, y - 8, (big ? 72 : 60) * (0.8 + 0.5 * hash(i + 70)), i * 13 + 71); });
  if (vc.house != null) {
    const x = vc.house, f = big ? 1.25 : 1, box = (hx, w, h) => P(`M${r0(hx - w / 2)},${r0(y)}v${r0(-h)}h${r0(w)}v${r0(h)}z`, M.roof) + P(`M${r0(hx - w * 0.66)},${r0(y - h)}l${r0(w * 0.22)},${r0(-h * 0.7)}h${r0(w * 0.88)}l${r0(w * 0.22)},${r0(h * 0.7)}z`, M.palm);
    s += box(x + 62 * f, 40 * f, 17 * f) + box(x, 58 * f, 25 * f) + P(`M${r0(x - 9 * f)},${r0(y - 6 * f)}v${r0(-14 * f)}h${r0(15 * f)}v${r0(14 * f)}z`, E.lantern) + S(`M${r0(x - 1.5 * f)},${r0(y - 6 * f)}v${r0(-14 * f)}`, M.roof, 2);
  }
  return s;
}
const windowGlint = () => { const { vc, t } = C; if (vc.house == null || C.hor == null) return ""; const x = panX(vc.house); let d = ""; for (let i = 0; i < 6; i++) d += wav(x + 5 * Math.sin(t * 1.7 + i * 2), C.hor + 14 + i * i * 2.6 + i * 9, (18 + 5 * i) * (0.7 + 0.4 * Math.sin(t * 2.3 + i * 1.7)), 4.4, 1); return P(d, E.lantern, 0.75); };
function sky() {
  if (C.hor == null || C.hor < -30) return ""; const y = C.hor0, z = C.zoom, moved = Math.abs(C.hor - y) > 0.5 || z !== 1 || C.v.cx !== LP.VIEWS[C.name].cx;
  const body = skyBands(y) + stars(y * 0.9, SHOAL(C.name) ? 19 : 26) + clouds(Math.min(70, y * 0.2), y * 0.86, y > 420 ? 6 : 3) + (C.vc.moon ? moonDisc(...C.vc.moon) : "") + shore(y);
  return moved ? `<g transform="translate(${n(C.v.cx - LP.VIEWS[C.name].cx * z)},${n(C.hor - y * z)}) scale(${z.toFixed(4)})">${body}</g>` : body;
}

// ---------------------------------------------------------------- reef, coral, weed, stones (hand-cut, 3 tones, ink)
function rock(x, y, w, h, sd) {
  const p = [[-0.5, 0.02], [-0.46 + jit(sd, 0.05), -0.55], [-0.26, -0.92 + jit(sd + 1, 0.1)], [0.16 + jit(sd + 2, 0.08), -1], [0.42, -0.66 + jit(sd + 3, 0.12)], [0.52, 0.02]].map(([a, b]) => [x + a * w, y + b * h]), top = [p[1], p[2], p[3], p[4], [x + w * 0.2, y - h * (0.66 + jit(sd + 4, 0.08))], [x - w * 0.18, y - h * (0.62 + jit(sd + 5, 0.08))]], d = polyD(p);
  return P(d, M.reef) + P(polyD([p[3], p[4], p[5], [x + w * 0.24, y], [x + w * 0.2, y - h * 0.66]]), mix(M.reef, M.holeRim, 0.45)) + P(polyD(top), M.reefLit, 0.9) + S(line([[x - w * 0.18, y - h * 0.62], [x - w * 0.14 + jit(sd + 6, 6), y - h * 0.3], [x - w * 0.2, y - h * 0.08]]), mix(M.reef, E.ink, 0.5), 2.2, 0.8) + S(d, E.ink, 3, 0.75);
}
function antler(x, y, h, sd, col, w = 0.11) {   // branching coral
  let d = ""; const go = (px, py, a, L, lv, s) => { const ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L, sw = Math.sin(C.t * 0.9 + sd + lv) * 0.03; d += `M${c2(px, py)}Q${c2(px + Math.cos(a + 0.25 * (s % 2 ? 1 : -1)) * L * 0.55, py + Math.sin(a) * L * 0.55)} ${c2(ex, ey)}`; if (lv > 0) { const sp = 0.42 + 0.2 * hash(s); go(ex, ey, a - sp + sw, L * 0.68, lv - 1, s * 2.1 + 1); go(ex, ey, a + sp * 0.85 + sw, L * 0.62, lv - 1, s * 2.7 + 2); if (lv === 2) go(px + (ex - px) * 0.55, py + (ey - py) * 0.55, a + (hash(s + 3) < 0.5 ? -0.9 : 0.9), L * 0.5, 0, s + 5); } };
  go(x, y, -Math.PI / 2 + jit(sd, 0.15), h * 0.42, 2, sd + 1); const ww = Math.max(4, h * w); return S(d, mix(col, E.ink, 0.62), ww + 5) + S(d, col, ww) + S(d, mix(col, M.ray, 0.35), ww * 0.28, 0.7, ` transform="translate(${n(-ww * 0.18)},0)"`);
}
function weed(x, y, h, sd, col, k = 4) {   // tall wavy leaves, always swaying
  let a = "", b = ""; for (let i = 0; i < k; i++) { const xx = x + (i - (k - 1) / 2) * h * 0.13, hh = h * (0.6 + 0.45 * hash(sd + i)), w = h * 0.05, pts = Array.from({ length: 6 }, (_, j) => { const u = j / 5; return [xx + Math.sin(u * 5 + sd + i * 1.4 + C.t * 1.1) * h * 0.055 * (0.3 + u) + jit(sd + i, h * 0.1) * u, y - hh * u]; }), d = short(LU.taper(pts, w, w * 0.3, w * 1.1, sd + i)); if (i % 2) a += d; else b += d; }
  return P(a, mix(col, M.underDeep, 0.42)) + P(b, col);
}
const stones = (list) => { let a = "", b = ""; for (const [x, y, r, sd] of list) { a += curve(Array.from({ length: 8 }, (_, i) => { const an = (i / 8) * TAU, q = r * (1 + jit(sd + i, 0.16)); return [x + Math.cos(an) * q, y + Math.sin(an) * q * 0.5]; }), true, 0.5); b += wav(x - r * 0.1, y - r * 0.24, r * 1.1, r * 0.28, 0); } return P(a, M.reef, 0.9) + P(b, M.reefLit, 0.95); };

// ---------------------------------------------------------------- the breath on the surface
// an arc of foam lying on the surface: radius r, middle angle an, half width sw (rad), thickness th cm; fall = how much the radius drops along it
function arcMark(T, tone, r, an, sw, th, fall = 0, hf = surfH) {
  const K = 4, L = [], R = [];
  for (let i = 0; i <= K; i++) {
    const u = i / K, a = an + (u - 0.5) * 2 * sw, q = r - fall * (u - 0.5), w = th * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)), p1 = [Math.cos(a) * (q + w), Math.sin(a) * (q + w)], p2 = [Math.cos(a) * (q - w), Math.sin(a) * (q - w)], z = hf(...p1);
    if (C.cam.depth([...p1, z]) < 40 || C.cam.depth([...p2, z]) < 40) return; const a1 = C.cam.project([...p1, z]), a2 = C.cam.project([...p2, z]); if (Math.hypot(a1.x - a2.x, a1.y - a2.y) < 2.2 && i % K) { a1.y -= 1.1; a2.y += 1.1; } L.push([a1.x, a1.y]); R.push([a2.x, a2.y]);
  }
  const wp = Math.hypot(L[2][0] - R[2][0], L[2][1] - R[2][1]), len = Math.hypot(L[4][0] - L[0][0], L[4][1] - L[0][1]); if (wp > 17 || len > 300) { if (len > 480 && sw > 0.012) return arcMark(T, tone, r, an, sw * 0.5, th * 0.6, fall * 0.5, hf); const q = Math.min(1, 17 / wp); for (let i = 0; i <= K; i++) { const mx = (L[i][0] + R[i][0]) / 2, my = (L[i][1] + R[i][1]) / 2; L[i] = [mx + (L[i][0] - mx) * q, my + (L[i][1] - my) * q]; R[i] = [mx + (R[i][0] - mx) * q, my + (R[i][1] - my) * q]; } }
  const all = L.concat(R.reverse()); if (all.every(([x]) => x < -30) || all.every(([x]) => x > 1110) || all.every(([, y]) => y < -30) || all.every(([, y]) => y > 1950)) return; T.add(tone, curve(all, true, 0.5));
}
// the swell: glassy steps climb over the hole, long highlights slide off the dome
function swellSvg() {
  const { b, t } = C; if (b.swell < 0.02) return ""; let s = ""; const a = b.swell, rs = C.name === "HIGH" ? [640, 500, 360, 210] : [697, 610, 500, 380, 250];
  rs.forEach((r, i) => { s += P(ring3(r * (1 + 0.012 * Math.sin(t * 2 + i)), surfH, 0.012, i + 3, 0, 0, 1.4), isLow() ? mix(M.waterMid, M.waterPale, 0.2 + 0.16 * i) : mix(M.waterMid, M.milk, SHOAL(C.name) ? 0.02 + 0.055 * i : 0.05 + 0.15 * i), (isLow() ? 0.13 : 0.62) * a); });
  const T = new Tones(); for (let k = 0; k < 7; k++) { const u = fr(t * 0.24 + k / 7), r = 90 + 1050 * u, e = Math.sin(Math.PI * u) * a; for (let j = 0; j < 9; j++) { const sd = k * 31 + j * 7 + 300; arcMark(T, j % 3 ? "p" : "g", r * (1 + jit(sd + 2, 0.04)), (j / 9) * TAU + hash(sd) * 0.9 + k, 0.1 + 0.16 * hash(sd + 1), (5 + 9 * hash(sd + 3)) * e); } }
  return s + T.svg([["p", M.milk, 0.6], ["g", M.glint, 0.9]]);
}
// the sink: a dark funnel, streaks that run round and in (faster toward the hole), the foam ring that tightens on the edge
function sinkSvg() {
  const { b, t, dr } = C; if (b.ring < 0.02 && b.sink < 0.02) return ""; let s = ""; const g = b.ring;
  [640, 500, 360, 220].forEach((r, i) => { s += P(ring3(r, (x, y) => surfH(x, y) - 14 * i * b.sink, 0.03, i * 3 + 9, 0, 0, 3), i % 2 ? M.hole : M.holeRim, (isLow() ? 0.25 : 0.5) * b.sink); });
  const T = new Tones(), low = isLow(), N = low ? 260 : C.name === "FLAT" ? 105 : 130;
  for (let i = 0; i < N; i++) {
    const sd = 700 + i * 5.7, u = fr(t * (0.3 + 0.14 * hash(sd)) + hash(sd + 1)), r = lerp(low ? 1250 : 1650, 110, Math.pow(u, low ? 0.8 : 1.35)), sw = (0.07 + 0.2 * u) * (0.6 + 0.8 * hash(sd + 2)), an = hash(sd + 3) * TAU + t * 0.35 + 2.6 * Math.pow(u, 2.2), e = Math.sin(Math.PI * clamp(u * 0.96 + 0.02)) * g, roll = hash(sd + 4);
    arcMark(T, r < 690 ? (roll < (low ? 0.4 : 0.5) ? "id" : roll < 0.86 ? "ip" : "fo") : roll < 0.5 ? "dk" : roll < 0.88 ? "fo" : "gl", r, an, sw, (4 + 12 * hash(sd + 5)) * e, r * 0.13 + 30);
  }
  // the run: long strokes along the flow, everywhere in the frame (so the pull is seen at our feet too)
  if (C.name !== "HIGH") marks(low ? 110 : 70, 2600, { life: 0.9, drift: [0, 0], pow: 1.1 }, (p, q, i, e, sd) => {
    const a = Math.atan2(p[1], p[0]), rr = rOf(p), ti = low ? 1 : 0.55, ra = low ? 0.4 : 0.85, dir = [-Math.sin(a) * ti - Math.cos(a) * ra, Math.cos(a) * ti - Math.sin(a) * ra], u = fr(t / 0.9 + hash(2600 + i * 1.37)), go = (u - 0.5) * 210, len = clamp((low ? 200 : 120) / q.s, 14, 70) * (0.5 + 0.7 * hash(sd + 3)), at = [-0.5, -0.17, 0.17, 0.5].map((k) => { const m = go + k * len * 2, x = p[0] + dir[0] * m - Math.cos(a) * k * k * len * 0.5, y = p[1] + dir[1] * m - Math.sin(a) * k * k * len * 0.5; return [x, y, surfH(x, y)]; });
    if (at.some((z) => C.cam.depth(z) < 40)) return; const roll = hash(sd + 4), pts = at.map((z) => { const w = C.cam.project(z); return [w.x, w.y]; }); T.add(rr < 690 ? (roll < 0.35 ? "id" : roll < 0.8 ? "ip" : "fo") : roll < 0.42 ? "dk" : "fo", short(LU.taper(pts, 1, 1, clamp(q.s * (low ? 2.2 : 2.6), 3, 15) * e * g, i)));
  });
  // the ring: lumps of foam riding round at R, closing from 11 m to the lip while the water runs
  const R = lerp(1080, low ? 742 : 672, sm(dr / 1.6)); for (let i = 0; i < 46; i++) { const sd = 1500 + i * 3.3, an = (i / 46) * TAU + t * 1.15 + jit(sd, 0.05); arcMark(T, i % 4 === 0 ? "rd" : "rg", R * (1 + jit(sd + 1, 0.022) + 0.008 * Math.sin(t * 7 + i)), an, 0.085 + 0.05 * hash(sd + 2), (13 + 15 * hash(sd + 3)) * g, 10); if (i % 2) arcMark(T, "rg", R * (1.07 + jit(sd + 4, 0.03)), an + 0.05, 0.05, 6 * g, 20); }
  return s + T.svg([["dk", M.waterFar, 0.6], ["id", mix(M.holeRim, M.waterMid, 0.6), 0.9], ["ip", M.foamD, 0.7], ["fo", M.foam, 0.7], ["rd", M.foamD, 0.95], ["rg", M.foam, 0.95], ["gl", M.glint, 0.95]]);
}
// sand combed toward the hole while the water runs out (thin curved strokes on the bottom)
function sandDrag() {
  const { b, t, cam } = C; if (b.ring < 0.03) return ""; let d = "";
  marks(80, 2300, { h: -50, life: 1.1, drift: [0, 0] }, (p, q, i) => { const r = rOf(p); if (r < 830) return; const a = Math.atan2(p[1], p[0]), r2 = r - 190 * fr(t / 1.1 + hash(2300 + i * 1.37)) * b.ring, at = [0, 0.5, 1].map((k) => [Math.cos(a - 0.05 * k) * (r2 + 70 * k), Math.sin(a - 0.05 * k) * (r2 + 70 * k), -50]); if (at.some((z) => cam.depth(z) < 50)) return; const [x, y, z] = at.map(cam.project); d += `M${c2(x.x, x.y)}Q${c2(y.x, y.y)} ${c2(z.x, z.y)}`; });
  return S(d, M.sandLit, 4, 0.6 * b.ring);
}
// bubbles: lumps that roll up, stand, and burst into a ring. Around the boat (or o.at / o.r); under water they rise from the hole
export function bubbles(view, t = 0, b, o = {}) {
  const keep = C, c = ctx(view, t, o); C = { ...c, t, b: b ?? c.b }; const amt = o.amount ?? C.b.bubbles; if (amt < 0.02) { C = keep; return ""; }
  let s = "", bur = ""; const T = new Tones(), cnt = Math.round((o.count ?? (isLow() ? 70 : 54)) * amt), big = o.big ?? 1, flat = C.cam.flat, shoal = C.name.startsWith("FLAT") || C.name === "CLEAR";
  if (flat || C.name === "UNDER") {
    const top = flat ? wlSplit(540) : 250, yb = flat ? 1640 : 1500;
    for (let i = 0; i < cnt; i++) { const sd = 3100 + i * 9.1, c0 = t * (0.42 + 0.3 * hash(sd)) + hash(sd + 1), u = fr(c0), k = Math.floor(c0) * 3.7 + sd; lump(T, 540 + jit(k, lerp(150, 470, u)) + 16 * Math.sin(t * 5 + i), lerp(yb, top + 18, Math.pow(u, 0.85)), (5 + 25 * Math.pow(hash(k + 1), 2.2)) * big * (0.5 + 0.65 * u)); }
    if (flat) for (let i = 0; i < 16; i++) { const sd = 3600 + i * 5.3, c0 = t * 1.1 + hash(sd), u = fr(c0), k = Math.floor(c0) * 5.1 + sd, x = 60 + 960 * hash(k), y = wlSplit(x) + 2, r = 8 + 24 * hash(k + 1); if (u < 0.7) dome(T, x, y, r * sm(u / 0.45)); else bur += burst(x, y, r, (u - 0.7) / 0.3, 0.25); }
    s = T.svg([["base", mix(M.underMid, M.bubble, 0.35), 0.55], ["skin", M.bubble, 0.42], ["hi", M.foam, 0.95]]) + S(T.m.get("rim") ?? "", M.bubble, 2.4, 0.85) + S(bur, M.foam, 3, 0.85);
  } else {
    const at = o.at ?? (shoal ? [0, 0] : [C.o.dx ?? 0, C.o.dy ?? 0]), R = o.r ?? (shoal ? 520 : 330), k2 = big * (C.name === "HIGH" ? 2.2 : C.name === "FLAT" ? 2.6 : 1), it = [];
    for (let i = 0; i < cnt; i++) { const sd = 3100 + i * 9.1, c0 = t * (0.8 + 0.5 * hash(sd)) + hash(sd + 1), u = fr(c0), k = Math.floor(c0) * 3.7 + sd, a = hash(k) * TAU, r = R * Math.sqrt(0.06 + 0.94 * hash(k + 1)), seen = isLow() && !o.at && i % 5 ? unproj(C.base, lerp(-20, 1100, hash(k)), lerp(C.hor0 + C.v.F * 0.1, 1900, Math.pow(hash(k + 1), 0.9)), C.b.level) : null, x = seen ? seen[0] : at[0] + Math.cos(a) * r * (1.15 + 0.12 * u), y = seen ? seen[1] : at[1] + Math.sin(a) * r * (0.72 + 0.1 * u), z = surfH(x, y); if (C.cam.depth([x, y, z]) < 50) continue; const q = C.cam.project([x, y, z]); if (q.x < -60 || q.x > 1140 || q.y > 1980) continue; it.push([q, u, clamp((1.4 + 8.5 * Math.pow(hash(k + 2), 2)) * q.s * k2, 4, 46)]); }
    it.sort((p, q) => p[0].y - q[0].y); for (const [q, u, r] of it) { const sq = C.v.pitch > 80 ? 1 : lerp(0.25, 0.6, graze(q)); if (u < 0.72) dome(T, q.x, q.y, r * (0.35 + 0.65 * sm(u / 0.4)), sq); else bur += burst(q.x, q.y, r, (u - 0.72) / 0.28, sq); }
    s = T.svg([["base", mix(M.waterFar, M.hole, 0.4), 0.55], ["skin", M.waterPale, 0.8], ["lit", M.milk, 0.85], ["hi", M.foam, 1]]) + S(T.m.get("rim") ?? "", M.foam, 2.2, 0.85) + S(bur, M.foam, 3, 0.9);
  }
  C = keep; return s;
}
function dome(T, x, y, r, sq = 0.3) {
  T.add("base", `M${c2(x - r * 1.35, y)}a${c2(r * 1.35, r * (0.3 + sq * 0.6))} 0 0 0 ${c2(r * 2.7, 0)}a${c2(r * 1.35, r * 0.3)} 0 0 0 ${c2(-r * 2.7, 0)}z`); const d = `M${c2(x - r, y)}c${c2(0, -r * 1.25)} ${c2(r * 1.9, -r * 1.35)} ${c2(r * 2, 0)}c${c2(-r * 0.3, r * (0.2 + sq * 0.5))} ${c2(-r * 1.7, r * (0.2 + sq * 0.5))} ${c2(-r * 2, 0)}z`; T.add("skin", d);
  if (r > 7) { T.add("rim", d); T.add("lit", `M${c2(x - r * 0.7, y - r * 0.1)}c${c2(0, -r * 0.7)} ${c2(r * 0.6, -r * 0.85)} ${c2(r * 1.05, -r * 0.65)}c${c2(-r * 0.5, 0)} ${c2(-r * 0.8, r * 0.3)} ${c2(-r * 1.05, r * 0.65)}z`); } T.add("hi", wav(x - r * 0.35, y - r * 0.62, r * 0.6, r * 0.22, -r * 0.08));
}
function lump(T, x, y, r) { const d = `M${c2(x - r, y)}c${c2(0, -r * 1.3)} ${c2(r * 1.95, -r * 1.36)} ${c2(r * 2, 0)}c${c2(-r * 0.05, r * 1.15)} ${c2(-r * 1.95, r * 1.2)} ${c2(-r * 2, 0)}z`; T.add("skin", d); T.add("rim", d); if (r > 6) T.add("hi", wav(x - r * 0.3, y - r * 0.5, r * 0.7, r * 0.26, -r * 0.1)); }
function burst(x, y, r, u, sq) { const a = r * (0.9 + 1.7 * u), b = a * (0.2 + sq * 0.6); let d = ""; for (let i = 0; i < 4; i++) { const a0 = i * 1.57 + 0.2 + 0.6 * u, a1 = a0 + 1.25 * (1 - u); d += `M${c2(x + Math.cos(a0) * a, y + Math.sin(a0) * b)}A${c2(a, b)} 0 0 1 ${c2(x + Math.cos(a1) * a, y + Math.sin(a1) * b)}`; } return d; }
export function rings(list, t = 0, sq = 0.3) {
  let a = "", b = ""; list.forEach((it, j) => { const k = it.k ?? 60, life = it.life ?? 2.2, age0 = t - (it.t0 ?? 0); if (age0 < 0) return; const age = it.every ? age0 % it.every : age0;
    for (let i = 0; i < (it.n ?? 3); i++) { const u = (age - i * 0.3) / life; if (u <= 0 || u >= 1) continue; const r = k * (0.25 + 1.3 * (1 - Math.exp(-2.6 * u))); for (let m = 0; m < 5; m++) { const a0 = (m / 5) * TAU + j + i * 0.8 + 0.25 * t, a1 = a0 + (0.4 + 0.7 * hash(j * 7 + i * 3 + m)) * (1 - u * 0.6), d = `M${c2(it.x + Math.cos(a0) * r, it.y + Math.sin(a0) * r * sq)}A${c2(r, r * sq)} 0 0 1 ${c2(it.x + Math.cos(a1) * r, it.y + Math.sin(a1) * r * sq)}`; if (u < 0.45) a += d; else b += d; } } });
  return S(a, M.foam, 3.6, 0.85) + S(b, M.foamD, 3, 0.75);
}

// ---------------------------------------------------------------- the 3D water views (LINE, BOAT-*, HIGH, RIM, FLAT*, CLEAR)
const isLow = () => C.name.startsWith("BOAT") || C.name === "LINE";
function waterBase() {
  const { hor, v, name } = C; let s = "";
  const sh = SHOAL(name), tones = sh ? [M.waterFar, mix(M.waterFar, M.waterMid, 0.35), mix(M.waterFar, M.waterMid, 0.7), M.waterMid, mix(M.waterMid, M.waterPale, 0.35), mix(M.waterMid, M.waterPale, 0.7), M.waterPale] : [M.waterFar, mix(M.waterFar, M.waterMid, 0.55), M.waterMid, mix(M.waterMid, M.waterPale, 0.55), M.waterPale, mix(M.waterPale, M.milkD, 0.3), mix(M.waterPale, M.milkD, 0.55)], cut = [0, 0.03, 0.085, 0.17, 0.32, 0.55, 0.85];
  if (hor == null) s += `<rect width="1080" height="1920" fill="${mix(M.waterPale, M.waterMid, 0.45)}"/>` + P(ring3(1420, -50, 0.09, 14), mix(M.waterPale, M.milkD, 0.12)) + reefPatches();
  else tones.forEach((c, i) => { const y = hor + cut[i] * v.F * (name === "CLEAR" ? 3 : 1); if (y > 1920) return; const amp = i ? 3 + i * 5 : 0; s += P(y < 0 ? "M0,0H1080V1920H0Z" : `M-10,1930V${r0(y)}` + Array.from({ length: 8 }, (_, j) => `Q${r0(-10 + j * 140 + 70)},${r0(y + (j % 2 ? amp : -amp) + amp * 0.5 * Math.sin(C.t * 0.7 + j + i))} ${r0(-10 + (j + 1) * 140)},${r0(y)}`).join("") + "V1930Z", c); });
  if (sh) s += P(ring3(1060, -30, 0.04, 12), M.waterPale, 0.28);
  else if (!isLow()) s += P(ring3(1330, -30, 0.05, 11), mix(M.waterPale, M.milkD, 0.3), 0.7) + P(ring3(1060, -30, 0.04, 12), mix(M.waterPale, M.milkD, 0.55), 0.8);
  return s;
}
function reefPatches() {   // HIGH: dark coral gardens in the pale flats
  let a = "", b = ""; for (const [x, y, q] of [[-640, -1230, 150], [-520, -1330, 90], [560, -1060, 95], [690, -1180, 150], [-700, 1010, 120], [-600, 1190, 190], [-430, 1330, 100], [640, 1000, 85], [720, 1290, 170], [300, 1420, 110], [-60, -1480, 120]]) { const f = (k, sd) => curve(Array.from({ length: 11 }, (_, i) => { const an = (i / 11) * TAU, z = q * k * (1 + jit(sd + i, 0.24)), p = C.cam.project([x + Math.cos(an) * z, y + Math.sin(an) * z * 0.8, -40]); return [p.x, p.y]; })); a += f(1, x + 3); b += f(0.55, y + 9); }
  return P(a, mix(M.waterMid, M.reef, 0.3), 0.75) + P(b, mix(M.waterMid, M.reef, 0.65), 0.8);
}
function holeSvg() {   // the shallows' bright lip, the rock edge, the black
  const { b, name } = C, low = isLow(), h = low ? surfH(730, 0) : -20; let s = P(ring3(low ? 980 : 852, h - (low ? 0 : 6), 0.022, 21), mix(M.milkD, M.sandD, SHOAL(name) ? 0.7 : 0.3), SHOAL(name) ? 0.7 : 0.9) + P(ring3(low ? 900 : 826, h, 0.02, 22), mix(M.milk, M.sand, 0.5), 0.95) + P(ring3(low ? 860 : 800, h, 0.016, 23), mix(M.milk, M.sandLit, 0.45 + 0.5 * b.sink)) + P(ring3(716, h, 0.014, 24), mix(M.sandD, M.holeRim, 0.35)) + P(ring3(700, h, 0.012, 24), M.holeRim);
  if (low) return s + P(ring3(684, surfH, 0.02, 25), mix(M.holeRim, M.waterFar, 0.5)) + P(ring3(560, surfH, 0.03, 26), mix(M.hole, M.waterFar, 0.55)) + P(ring3(330, surfH, 0.05, 27), mix(M.hole, M.waterFar, 0.42));
  const id = LU.uid("hw"); s += `<clipPath id="${id}"><path d="${ring3(700, h, 0.012, 24)}"/></clipPath><g clip-path="url(#${id})">` + P(ring3(692, -46, 0.02, 25), M.holeWall, 0.8) + P(ring3(686, -86, 0.02, 26), mix(M.holeWall, M.hole, 0.5)) + P(ring3(680, -135, 0.02, 27), M.hole);
  if (name === "HIGH") return s + P(ring3(560, -60, 0.03, 28), mix(M.hole, E.pupil, 0.6), 0.7) + S(Array.from({ length: 84 }, (_, i) => { const a = (i / 84) * TAU + jit(i + 60, 0.02), q = 690 - 60 * hash(i + 61), p = C.cam.project([Math.cos(a) * 704, Math.sin(a) * 704, -24]), w = C.cam.project([Math.cos(a + 0.015) * (q - 45), Math.sin(a + 0.015) * (q - 45), -60]); return `M${c2(p.x, p.y)}L${c2(w.x, w.y)}`; }).join(""), M.holeWallLit, 4.5, 0.5) + "</g>";
  let d = ""; for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU + jit(i + 80, 0.03), p = [Math.cos(a) * 696, Math.sin(a) * 696, -24], q = [Math.cos(a + 0.01) * 690, Math.sin(a + 0.01) * 690, -30 - 70 * hash(i + 81)]; if (C.cam.depth(p) < 40) continue; const u = C.cam.project(p), w = C.cam.project(q); d += `M${c2(u.x, u.y)}L${c2(w.x, w.y)}`; }
  return s + S(d, M.hole, 4, 0.55) + "</g>";
}
const outside = (x, y) => Math.hypot(x, y) > 812;
const BOT = {   // per view: pool of pale sand [x, y, r], ripple window + step, net window + cell, stones [x, y, r cm]
  FLAT: { pool: [1080, -22, 74], win: [820, 1190, -260, 260], st: 17, cell: 22, rk: [[965, 130, 9], [1130, -125, 5], [1105, 96, 4], [1150, 42, 5], [940, -210, 10], [1010, 190, 9], [1000, -160, 6], [1160, -70, 3]] },
  CLEAR: { pool: [1070, -50, 62], win: [810, 1200, -330, 330], st: 23, cell: 30, rk: [[900, 90, 8], [985, 120, 6], [1130, -190, 8], [1150, 60, 5], [1000, -200, 9], [1100, 90, 4], [905, -160, 7], [1165, -90, 4]] },
  RIM: { win: [820, 1300, -500, 380], st: 32, cell: 42, rk: [[900, 60, 8], [960, -120, 10], [860, 190, 7], [1010, 120, 9], [905, -60, 5]] },
  "FLAT-E": { pool: [982, -60, 82], win: [700, 1500, -560, 200], st: 32, cell: 42, rk: [[830, 120, 7], [900, -180, 10], [1010, 60, 9], [840, 20, 5], [1200, -300, 14], [860, 190, 4]] },
  HIGH: { win: [-1000, 1000, -1500, 1500], st: 85, cell: 105, rk: Array.from({ length: 34 }, (_, i) => { const a = hash(i + 91) * TAU, r = 900 + 900 * hash(i + 92); return [Math.cos(a) * r * 0.62, Math.sin(a) * r, 10 + 26 * hash(i + 93)]; }) },
};
function bottom() {   // what we see on the sand: the moonlit pool, ripples, stones, the net of light
  const { name, cam } = C, Q = BOT[name]; if (!Q) return ""; let s = ""; const F = name === "FLAT", HI = name === "HIGH", NEAR = F || name === "CLEAR", { win, st } = Q;
  if (SHOAL(name)) s += sandPool();
  let d1 = "", d2 = "";
  for (let x = win[0], i = 0; x < win[1]; x += st * (0.75 + 0.5 * hash(i + 41)), i++) for (let y = win[2] + jit(i, st * 4); y < win[3]; y += st * 7) {
    const pts = []; for (let k = 0; k <= 4; k++) { const yy = y + k * st * 1.35, xx = x + Math.sin(yy / (st * 3.1) + i * 1.7) * st * 0.42 + (NEAR ? (yy * yy) / 2600 : 0), p = [xx, yy, LP.sandH(xx, yy)]; if (!outside(xx, yy) || cam.depth(p) < 40) break; const q = cam.project(p); pts.push([q.x, q.y]); }
    if (pts.length < 4 || pts.every((p) => p[0] < -40) || pts.every((p) => p[0] > 1120) || pts.every((p) => p[1] > 1960)) continue; const d = short(LU.taper(pts, 1.2, 1.2, (F ? 9 : HI ? 6 : 8) * clamp(pts[1][1] / 1400, 0.35, 1.2), i)); if (i % 2) d1 += d; else d2 += d;
  }
  s += SHOAL(name) ? P(d1 + d2, M.sandD, 0.32) : P(d1, M.sandD, HI ? 0.35 : 0.4) + P(d2, M.sandLit, HI ? 0.4 : 0.55);
  const rk = []; Q.rk.forEach(([x, y, r], i) => { const p = [x, y, LP.sandH(x, y)]; if (cam.depth(p) < 40) return; const q = cam.project(p); rk.push([q.x, q.y, r * q.s, i * 11 + 5]); }); s += stones(rk);
  C.net = makeNet(); if (SHOAL(name)) { const id = LU.uid("bd"), dy = r1(clamp(10 * C.zoom, 8, 18)); return s + `<defs><path id="${id}a" d="${C.net[0]}"/><path id="${id}b" d="${C.net[1]}"/></defs>` + [[dy, mix(M.waterMid, M.waterFar, 0.4), 0.42, 0.34], [0, M.sandLit, 0.35, 0.28]].map(([q, col, oa, ob]) => `<g fill="${col}"${q ? ` transform="translate(0,${q})"` : ""}><use href="#${id}a" opacity="${oa}"/><use href="#${id}b" opacity="${ob}"/></g>`).join(""); }
  return s + caustics(C.net, HI ? 0.24 : 0.3);
}
const makeNet = () => { if (SHOAL(C.name)) return bandsD(); const Q = BOT[C.name], HI = C.name === "HIGH"; return net(Q.cell, HI ? -50 : -46, Q.win, outside, C.name === "FLAT" || HI ? 4 : 5); };
function lipDetail() {   // the bared lip: wet shine, runnels toward the hole, a foam edge that comes and goes
  if (!["RIM", "CLEAR", "FLAT-E"].includes(C.name)) return ""; const { t, cam, b } = C, T = new Tones();
  for (let i = 0; i < 70; i++) arcMark(T, i % 3 ? "d" : "l", 712 + 96 * hash(i + 201), (i / 70) * TAU + jit(i + 200, 0.04), 0.03 + 0.05 * hash(i + 202), 1.6 + 2 * hash(i + 203), 0, () => -20);
  for (let i = 0; i < 40; i++) arcMark(T, "f", 812 + 10 * Math.sin(t * 1.4 + i * 1.3) - 60 * b.ring * fr(t * 0.9 + hash(i + 210)), (i / 40) * TAU + 0.02 * Math.sin(t + i), 0.06 + 0.03 * hash(i + 204), 3 + 4 * hash(i + 205), 6, () => -19);
  let g = ""; if (b.sink > 0.1) for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU + jit(i + 220, 0.05), r = lerp(815, 712, fr(t * 1.6 + hash(i + 221))), p = [Math.cos(a) * r, Math.sin(a) * r, -19], q = [Math.cos(a - 0.02) * (r + 34), Math.sin(a - 0.02) * (r + 34), -19]; if (cam.depth(p) < 50) continue; const x = cam.project(p), y = cam.project(q); g += `M${c2(x.x, x.y)}L${c2(y.x, y.y)}`; }
  return T.svg([["d", M.sandD, 0.55], ["l", M.foam, 0.5], ["f", M.foam, 0.9]]) + S(g, M.foam, 4, 0.75 * b.sink);
}
const violet = (k = 0.35) => mix(M.reefLit, M.fade2, k * 1.4);
function cornerReef(l = 1, r = 1, low = 0) {   // near coral in the lower corners (screen px), as the keys
  let s = ""; if (l) s += antler(92, 1800 + low, 175, 3, violet()) + rock(30, 1935 + low, 190, 150, 5) + rock(150, 1940 + low, 150, 82, 8);
  if (r) s += antler(985, 1790 + low, 200, 7, violet()) + weed(1052, 1800 + low, 170, 4, M.coral, 3) + rock(1050, 1935 + low, 200, 165, 9) + rock(915, 1945 + low, 150, 78, 12); return s;
}

// ---------------------------------------------------------------- SPLIT
const wlBase = () => WL - (C?.b.level ?? 0) * SS;
const wlSplit = (x, t = C.t) => { const a = Math.abs(Math.sin(x * 0.0131 + t * 0.9)), b = Math.abs(Math.sin(x * 0.0093 - t * 0.62 + 1.1)); return wlBase() + 11 - 13 * Math.pow(a, 0.7) - 9 * Math.pow(b, 0.8) + 4 * Math.sin(x * 0.041 + t * 2.4) - 26 * C.b.swell * Math.exp(-(((x - 540) / 330) ** 2)) + 48 * C.b.sink * Math.exp(-(((x - 540) / 230) ** 2)); };
const wlPts = (f, x0 = -20, x1 = 1100, st = 28) => { const a = []; for (let x = x0; x <= x1; x += st) a.push([x, f(x)]); return a; };
const mouth = (rx, ry, sd, amp = 0.02, cy = 1660) => curve(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU, q = 1 + jit(sd + i, amp); return [540 + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }), true, 0.5);
function rays(list, y0, l0, ax, dxf, op) {   // hard-edged fans of moonlight
  const { t } = C; let s = ""; list.forEach(([x, w], i) => { const sw = 26 * Math.sin(t * 0.45 + i * 1.9), yt = typeof y0 === "function" ? y0(x) + 6 : y0, l = Math.min(l0 + 0.35 * l0 * hash(i + 40), typeof y0 === "function" ? 1590 - yt : 2000), x1 = x + (x - ax) * dxf + sw, x0 = x + sw * 0.4; s += P(polyD([[x0 - w * 0.32, yt], [x0 + w * 0.32, yt], [x1 + w * 0.95, yt + l], [x1 - w * 0.75, yt + l + 20]]), M.ray, op + 0.06 * Math.sin(t * 0.9 + i * 2.1)) + P(polyD([[x0 - w * 0.12, yt], [x0 + w * 0.2, yt], [x1 + w * 0.5, yt + l * 0.8], [x1 - w * 0.1, yt + l * 0.82]]), M.ray, op + 0.02); }); return s;
}
function splitBack() {
  const { t } = C, w0 = wlBase(); let s = skyBands(960, 1140) + stars(720, 34) + clouds(60, 700, 7) + moonDisc(...C.vc.moon);
  const sh = w0 - 14; s += P(curve([[-20, 1140], [-20, sh - 46], [60, sh - 58], [150, sh - 44], [260, sh - 30], [380, sh - 8], [400, 1140]], true, 0.5) + curve([[700, 1140], [720, sh - 6], [850, sh - 34], [960, sh - 52], [1040, sh - 60], [1100, sh - 48], [1100, 1140]], true, 0.5), M.shore) + palm(64, sh - 46, 84, 71) + palm(116, sh - 40, 66, 72) + palm(1034, sh - 50, 78, 95);
  const cols = [M.underTop, mix(M.underTop, M.underMid, 0.4), mix(M.underTop, M.underMid, 0.75), M.underMid, mix(M.underMid, M.underDeep, 0.4), mix(M.underMid, M.underDeep, 0.75)]; s += P(line(wlPts(wlSplit)) + "V1930H-20Z", cols[0]);
  [70, 180, 310, 440, 560].forEach((dy, i) => { s += P(`M-20,1930V${r0(w0 + dy)}` + Array.from({ length: 6 }, (_, j) => `Q${r0(-20 + j * 187 + 93)},${r0(w0 + dy + (j % 2 ? 34 : -30) + jit(i * 7 + j, 14) + 6 * Math.sin(t * 0.5 + j + i))} ${r0(-20 + (j + 1) * 187)},${r0(w0 + dy + jit(i * 5 + j, 12))}`).join("") + "V1930Z", cols[i + 1]); });
  // rock walls far back, both sides, so the deep has an edge
  const far = mix(M.reef, M.underDeep, 0.55); s += P(curve([[-20, 1230], [70, 1262], [96, 1330], [168, 1392], [150, 1480], [230, 1560], [210, 1640], [-20, 1640]], true, 0.5) + curve([[1100, 1210], [1020, 1246], [1002, 1320], [920, 1380], [930, 1470], [846, 1556], [870, 1640], [1100, 1640]], true, 0.5), far, 0.75);
  // sand floor: the pale ring, ripples bent round the mouth, stones, the mouth
  const edge = Array.from({ length: 13 }, (_, i) => [i * 92 - 12, 1588 - 36 * Math.sin((i / 12) * Math.PI) + jit(i + 7, 9)]); s += P(line(edge) + "V1930H-20Z", M.sandD) + P(line(edge.map(([x, y]) => [x, y + 24 + jit(x, 8)])) + "V1930H-20Z", M.sand) + P(mouth(545, 168, 61, 0.03, 1672), mix(M.sand, M.sandLit, 0.75));
  let d1 = "", d2 = ""; for (let i = 0; i < 40; i++) { const k = 1.16 + 0.12 * Math.floor(i / 5), a = 0.12 + ((i % 5) / 5) * 2.95 + jit(i + 3, 0.12), sw = 0.16 + 0.12 * hash(i + 4), d = short(LU.taper(Array.from({ length: 6 }, (_, j) => { const an = a + (j / 5) * sw * 2.2, q = k * (1 + 0.012 * Math.sin(j * 2.4 + i)); return [540 + Math.cos(an) * 440 * q, 1660 + Math.sin(an) * 118 * q * (1 + (k - 1) * 0.9)]; }), 1, 1, 11, i)); if (i % 2) d1 += d; else d2 += d; } s += P(d1, M.sandD, 0.55) + P(d2, M.sandLit, 0.8);
  s += stones([[205, 1765, 26, 3], [330, 1822, 15, 14], [760, 1800, 20, 25], [872, 1758, 25, 36], [470, 1800, 9, 47], [560, 1862, 22, 58], [660, 1838, 9, 69], [150, 1700, 12, 70], [930, 1690, 14, 81], [400, 1880, 11, 92], [820, 1868, 12, 93], [250, 1870, 10, 94]]);
  const id = LU.uid("mo"), rim = mouth(440, 105, 72, 0.014); s += P(mouth(462, 116, 71, 0.018), M.sandD) + P(rim, M.holeRim) + `<clipPath id="${id}"><path d="${rim}"/></clipPath><g clip-path="url(#${id})">` + P(mouth(436, 104, 73, 0.03, 1686), M.holeWall, 0.8) + P(mouth(424, 100, 74, 0.03, 1708), mix(M.holeRim, M.hole, 0.6)) + P(mouth(410, 96, 75, 0.04, 1728), M.hole) + S(Array.from({ length: 26 }, (_, i) => { const a = Math.PI * (1.03 + 0.94 * (i / 25)), x = 540 + Math.cos(a) * 438; return `M${r0(x)},${r0(1660 + Math.sin(a) * 104)}l${r0((540 - x) * 0.03)},${r0(16 + 26 * hash(i + 6))}`; }).join(""), M.hole, 4, 0.6) + "</g>";
  return s + rays([[90, 60], [235, 96], [395, 70], [600, 120], [800, 84], [985, 70]], wlSplit, 520, 700, 0.52, 0.2);
}
const motes = (cnt, y0, y1) => { const { t } = C; let d = ""; for (let i = 0; i < cnt; i++) { const u = fr(hash(i + 92) + t * (0.03 + 0.03 * hash(i + 90))); d += wav(1080 * hash(i + 91) + 26 * Math.sin(t * 0.7 + i), lerp(y0, y1, u), 7 + 9 * hash(i + 93), (4 + 3 * hash(i + 94)) * Math.sin(Math.PI * u), 1); } return P(d, M.bubble, 0.6); };   // specks of light drifting down
function funnel(y0, y1, R0, R1, cnt) {   // the in-breath seen from under water: a turning funnel, wide under the surface, tight at the hole
  const { t, b } = C; if (b.ring < 0.02) return ""; const A = { b: "", f: "", w: "" };
  for (let i = 0; i < cnt; i++) {
    const sd = i * 5.3 + 47, u = fr(t * (0.55 + 0.35 * hash(sd)) + hash(sd + 1)), y = lerp(y0, y1, Math.pow(u, 0.85)), R = lerp(R0, R1, Math.pow(u, 0.5)) * (0.8 + 0.35 * hash(sd + 2)), an = hash(sd + 3) * TAU + t * 2.2 + 4 * u * u, sw = 0.28 + 0.4 * hash(sd + 4), w = (5 + 9 * hash(sd + 5)) * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)) * b.ring;
    const pts = [0, 0.25, 0.5, 0.75, 1].map((k) => { const a = an + (k - 0.5) * 2 * sw; return [540 + Math.cos(a) * R, y + Math.sin(a) * R * 0.24 + k * 26]; }); A[Math.sin(an) < 0 ? "b" : hash(sd + 6) < 0.3 ? "w" : "f"] += short(LU.taper(pts, 1, 1, w * 1.5, i));
  }
  return P(A.b, mix(M.ray, M.underMid, 0.45), 0.7) + P(A.f, M.ray, 0.75) + P(A.w, M.foam, 0.85);
}
function smallBubbles(cnt, y0, y1) { const { t } = C, B = new Tones(); for (let i = 0; i < cnt; i++) { const c = t * (0.07 + 0.05 * hash(i + 460)) + hash(i + 461), u = fr(c), sd = i * 3.1 + Math.floor(c) * 17; lump(B, 40 + 1000 * hash(sd) + 9 * Math.sin(t * 2 + i), lerp(y0, y1, u), 4 + 8 * hash(sd + 1)); } return B.svg([["skin", M.bubble, 0.3], ["hi", M.foam, 0.9]]) + S(B.m.get("rim") ?? "", M.bubble, 2.2, 0.8); }
function splitWater() {   // strokes just under the surface, small bubbles always rising, the pull of the hole
  const { t } = C, T = new Tones(), w0 = wlBase();
  for (let i = 0; i < 34; i++) { const c = t / 4 + hash(i + 440), u = fr(c), sd = i * 7.7 + Math.floor(c) * 31, e = Math.sin(Math.PI * u); T.add(i % 3 ? "a" : "b", wav(-40 + 1160 * hash(sd) + 40 * (u - 0.5), w0 + 40 + 140 * Math.pow(hash(sd + 1), 1.4), (70 + 130 * hash(sd + 2)) * (0.6 + 0.4 * e), (7 + 7 * hash(sd + 3)) * e, 4)); }
  return T.svg([["a", mix(M.underTop, M.ray, 0.35), 0.75], ["b", M.ray, 0.75]]) + smallBubbles(16, 1560, w0 + 40) + funnel(w0 + 40, 1690, 470, 190, 90);
}
function shelf() {   // shot 37: the sand shelf on the right where the boy stands (top y 1290)
  if (!C.o.shelf) return ""; const top = [[1100, 1296], [1000, 1288], [880, 1292], [770, 1290], [690, 1302], [640, 1330]], e = [[628, 1380], [652, 1450], [636, 1530], [676, 1600], [700, 1680], [1100, 1700]];
  return P(polyD([...top, ...e]), M.reef) + P(polyD([[640, 1330], [628, 1380], [652, 1450], [636, 1530], [676, 1600], [744, 1600], [730, 1480], [752, 1400], [720, 1340]]), mix(M.reef, M.holeRim, 0.5)) + P(polyD([[770, 1440], [960, 1420], [1100, 1436], [1100, 1470], [930, 1462], [780, 1478]]), M.reefLit, 0.45) + P(polyD([[800, 1560], [990, 1540], [1100, 1552], [1100, 1580], [900, 1590]]), M.reefLit, 0.35)
    + P(curve([...top, [636, 1352], [700, 1356], [800, 1344], [930, 1352], [1100, 1346]], true, 0.5), M.sand) + P(curve([[1100, 1296], [1000, 1288], [880, 1292], [770, 1290], [690, 1302], [720, 1316], [850, 1312], [1100, 1322]], true, 0.5), M.sandLit) + S(line([...top, ...e.slice(0, 5)]), E.ink, 3, 0.6) + weed(1050, 1300, 90, 41, M.coral, 3);
}
function splitFront() {
  const v = violet(); return weed(52, 1560, 215, 11, M.coral, 4) + antler(140, 1580, 130, 14, v) + rock(40, 1660, 210, 130, 3) + weed(36, 1800, 180, 15, M.coral, 4) + rock(70, 1940, 240, 180, 21) + rock(178, 1945, 90, 90, 25)
    + weed(1036, 1560, 235, 12, M.coral, 4) + antler(952, 1590, 110, 19, v) + rock(1040, 1660, 200, 120, 6) + antler(1010, 1770, 175, 18, v) + rock(1010, 1940, 260, 190, 23) + rock(908, 1945, 80, 76, 27) + meniscus();
}
function meniscus() {   // the first thing the eye sees at 45-50 %: a pale wavy line with a teal lip under it
  const { t } = C, top = wlPts(wlSplit, -20, 1100, 20), under = (f) => polyD([...top, ...top.map(([x, y]) => [x, y + f(x)]).reverse()]), T = new Tones(); for (let i = 0; i < 12; i++) { const x = fr(hash(i + 480) + t * 0.018) * 1160 - 40; T.add("g", wav(x, wlSplit(x) - 9 - 5 * hash(i + 482), 60 + 90 * hash(i + 481), 5, 3)); }
  return P(under((x) => 22 + 8 * Math.sin(x * 0.013 + t)), mix(M.waterPale, M.ray, 0.4), 0.8) + P(under((x) => 8 + 5 * Math.sin(x * 0.021 - t * 1.3) + 3 * Math.sin(x * 0.05 + t)), M.foam) + T.svg([["g", M.foamD, 0.9]]) + S(line(top), mix(M.underDeep, E.ink, 0.3), 2.4, 0.55);
}
export function split(above, below, t = 0, o = {}) {
  const keep = C; C = { ...ctx(o.sea ?? "SPLIT", t, o), t }; const l = line(wlPts(wlSplit)), a = LU.uid("sa"), b = LU.uid("sb");
  const s = `<clipPath id="${a}"><path d="${l}V-400H-20Z"/></clipPath><clipPath id="${b}"><path d="${l}V1940H-20Z"/></clipPath><g clip-path="url(#${b})">${below}</g><g clip-path="url(#${a})">${above}</g>` + meniscus(); C = keep; return s;
}

// ---------------------------------------------------------------- UNDER: the skin of the water from below, the rock ring, the black
function underSvg() {
  const { cam, t, b } = C; let s = "";
  const cols = [M.underTop, mix(M.underTop, M.underMid, 0.5), M.underMid, mix(M.underMid, M.underDeep, 0.5), M.underDeep], ys = [-20, 640, 860, 1020, 1180]; cols.forEach((c, i) => { s += P(`M-20,1930V${r0(ys[i])}` + Array.from({ length: 6 }, (_, j) => `Q${r0(j * 187 + 73)},${r0(ys[i] + (j % 2 ? 26 : -26) + 7 * Math.sin(t * 0.6 + i + j))} ${r0(j * 187 + 167)},${r0(ys[i] + jit(i + j, 14))}`).join("") + "V1930Z", c); });
  // the far wall of the hole: stacked rock rings, pale sand on top
  const back = (r, h, sd = 0, amp = 0) => line(Array.from({ length: 31 }, (_, i) => { const a = Math.PI * lerp(1.05, 1.95, i / 30), q = r * (1 + jit(sd + i, amp)), p = cam.project([Math.cos(a) * q, Math.sin(a) * q, h]); return [p.x, p.y]; })) + "L1100,1930L-20,1930Z";
  s += P(back(1500, -40), mix(M.sandD, M.underMid, 0.45), 0.9) + P(back(712, 6, 5, 0.012), M.sand) + P(back(706, -4, 6, 0.01), mix(M.sandD, M.reef, 0.4));
  [-20, -62, -110, -170, -245, -335, -440, -570, -730].forEach((h, i) => { const u = i / 8, col = mix(mix(M.reefLit, M.underTop, 0.45), M.hole, Math.min(1, u * 1.05)), r = 700 - 10 * (i % 2); s += P(back(r, h, i * 9, 0.018), mix(col, M.hole, 0.35)) + P(back(r + 4, h - 4, i * 9, 0.018), col); });
  { const F = ["", ""]; for (let i = 0; i < 46; i++) { const hs = [-20, -62, -110, -170, -245, -335, -440, -570], k = Math.floor(8 * Math.pow(hash(i + 131), 1.3)), a0 = Math.PI * lerp(1.06, 1.9, hash(i + 132)), a1 = a0 + 0.08 + 0.16 * hash(i + 133), h0 = hs[k] - 6, h1 = lerp(h0, hs[k + 1] ?? -730, 0.55 + 0.35 * hash(i + 134)), q = (a, h) => { const p = cam.project([Math.cos(a) * 698, Math.sin(a) * 698, h]); return [p.x, p.y]; }; F[i % 2] += polyD([q(a0, h0), q((a0 + a1) / 2, h0), q(a1, h0), q(a1 - 0.012, h1), q(a0 + 0.015, h1 + 5)]); } s += P(F[0], M.reefLit, 0.2) + P(F[1], M.hole, 0.2); }
  let cr = ""; for (let i = 0; i < 70; i++) { const a = Math.PI * lerp(1.06, 1.94, hash(i + 31)), z = -40 - 460 * Math.pow(hash(i + 32), 1.4), p = cam.project([Math.cos(a) * 700, Math.sin(a) * 700, z]), q = cam.project([Math.cos(a + jit(i, 0.01)) * 700, Math.sin(a) * 700, z - 26 - 40 * hash(i + 33)]); cr += `M${c2(p.x, p.y)}L${c2(q.x, q.y)}`; } s += S(cr, M.hole, 3.4, 0.5);
  s += P("M-20,1540Q270,1490 540,1500T1100,1530V1930H-20Z", M.hole, 0.55) + P("M-20,1690Q270,1640 540,1652T1100,1684V1930H-20Z", M.hole, 0.8);
  // the surface from below: a bright moving ceiling
  const T = new Tones(); for (let i = 0; i < 210; i++) { const c = t / 3 + hash(i + 540), u = fr(c), sd = i * 7.9 + Math.floor(c) * 53, y = 760 * Math.pow(hash(sd), 1.5), k = 1 - y / 900, e = Math.pow(Math.sin(Math.PI * u), 0.6), L = (50 + 220 * k * hash(sd + 2)) * (0.6 + 0.4 * e), roll = hash(sd + 3); T.add(roll < 0.4 ? "d" : roll < 0.8 ? "p" : "g", wav(-80 + 1240 * hash(sd + 1) + 50 * (u - 0.5), y - b.level * 1.6 * k, L, (4 + 20 * k * hash(sd + 4)) * e, L * 0.08)); }
  const water = T.svg([["d", M.underMid, 0.5], ["p", M.ray, 0.6], ["g", M.foam, 0.8]]) + rays([[70, 70], [250, 110], [430, 74], [640, 130], [860, 100], [1010, 60]], -10, 900, 700, 0.42, 0.17) + smallBubbles(22, 1800, 240) + motes(90, 900, 1930) + funnel(260, 1800, 560, 210, 110);
  const v = violet(), front = weed(26, 1700, 250, 31, M.coral, 4) + antler(120, 1760, 150, 33, v) + rock(20, 1940, 260, 230, 35) + weed(1050, 1690, 260, 32, M.coral, 4) + rock(1070, 1940, 250, 250, 36) + antler(960, 1850, 130, 38, v) + rock(930, 1950, 130, 90, 39);
  return { back: s, water, front };
}

// ---------------------------------------------------------------- SHAFT
const lightOf = (l) => (l == null ? { on: 1 } : typeof l === "number" ? { on: l } : { ...l, on: l.on ?? 1 });
export function shaft(d = 0, t = 0, o = {}) {   // where the lantern is at depth d 0..1; light = brightness or { x, y, r, on }
  const cam = LP.camera("SHAFT", { over: o.over ?? {} }), z = 1250 * Math.pow(4.4, clamp(d)), sway = 46 * Math.sin(t * 1.1) * (1 - 0.6 * d), p = cam.project([sway, 26 * Math.cos(t * 0.9), -z]), fl = 1 + 0.05 * Math.sin(t * 13) + 0.03 * Math.sin(t * 23 + 1), l = lightOf(o.light), on = l.on, x = l.x ?? p.x, y = l.y ?? p.y;
  const plan = l.x == null && l.y == null ? [sway, 0, -z] : unproj(cam, x, y, -z) ?? [sway, 0, -z];
  return { x, y, s: p.s, k: p.s * LP.HH, z, d, on, r: (l.r ?? lerp(260, 200, clamp(d))) * fl * Math.sqrt(on), R: lerp(1500, 1050, d) * on, plan, lit: (qx, qy) => on * clamp(1 - Math.hypot(qx - x, qy - y) / (lerp(620, 260, d) * fl)) };
}
// the lantern's glow: smooth, round, five stops (the one exception to "no gradients"). halo = the warm air (plain blend, behind the boat), core = the flame (screen layer)
function glow(L) {
  if (L.on < 0.02) return ["", ""]; const g = LU.uid("gh"), h = LU.uid("gc"), core = Math.max(20, L.r * 0.14) * 1.35, grad = (id, col, st) => `<radialGradient id="${id}">` + st.map(([q, a]) => `<stop offset="${q}" stop-color="${col}" stop-opacity="${n(a * L.on)}"/>`).join("") + "</radialGradient>", disc = (id, r) => `<circle cx="${r1(L.x)}" cy="${r1(L.y)}" r="${r1(r)}" fill="url(#${id})"/>`;
  return [grad(g, E.halo, [[0, 0.62], [0.2, 0.45], [0.45, 0.24], [0.72, 0.08], [1, 0]]) + disc(g, L.r), grad(h, E.lanternCore, [[0, 1], [0.6, 1], [0.76, 0.6], [0.9, 0.2], [1, 0]]) + disc(h, core)];
}
function shaftSvg() {   // solid stepped ledges like key-I7: every shelf = a pale lit edge, a flat top, a dark face; three flat blues going down into the black, more violet where the lantern passes
  const { cam, t, o } = C, L = shaft(o.d ?? 0, t, { light: o.light, over: o.over }), RAMP = [M.ledge1, M.ledge1, mix(M.ledge1, M.ledge2, 0.5), M.ledge2, M.ledge2, mix(M.ledge2, M.ledge3, 0.5), M.ledge3, M.ledge3, mix(M.ledge3, M.hole, 0.35), mix(M.ledge3, M.hole, 0.6), mix(M.ledge3, M.hole, 0.8), M.hole], tone = (i) => RAMP[Math.max(0, Math.min(RAMP.length - 1, i))]; let s = `<rect width="1080" height="1920" fill="${M.ledge1}"/>`;
  const zs = [40]; while (zs.at(-1) < 9000) zs.push(zs.at(-1) * 1.24 + 70); const lit = (z) => L.on * Math.exp(-Math.pow((z - L.z * 1.05) / (L.z * 0.3 + 60), 2)), wobR = (a, i) => 700 * (1 + 0.06 * Math.sin(a * 3 + i * 1.7) + 0.045 * Math.sin(a * 5 - i * 2.9) + 0.02 * Math.sin(a * 9 + i * 4.1));
  zs.forEach((z, i) => {
    if (i >= RAMP.length + 2) return; const z2 = zs[i + 1], k = lit((z + z2) / 2), warm = (c, a) => mix(c, M.fade1, a * k), pr = (pts) => polyD(cam.poly(pts, 20)), N = 9 + (i % 3);
    const face = warm(tone(i), 0.4), dark = mix(face, M.hole, 0.34), top = warm(mix(tone(i - 1), M.reefLit, 0.5 * (1 - i / 14)), 0.55), edge = warm(mix(top, M.fade2, 0.42 * (1 - i / 14)), 0.5);
    s += P(pr(Array.from({ length: 60 }, (_, m) => { const a = (m / 60) * TAU, q = wobR(a, i); return [Math.cos(a) * q, Math.sin(a) * q, -z]; })), dark);
    let F = "", G = "", T = "", D = "", X = "", ink = "";
    for (let j = 0; j < N; j++) {
      const sd = i * 97 + j * 7, a0 = ((j + (i % 2) * 0.5 + jit(sd, 0.3)) / N) * TAU, a1 = ((j + 1.04 + (i % 2) * 0.5 + jit(sd + 7, 0.3)) / N) * TAU, out = 1 - 0.05 - 0.12 * hash(sd + 1), zt = z + (z2 - z) * 0.16 * hash(sd + 2), zb = z + (z2 - z) * (0.6 + 0.3 * hash(sd + 3)), pt = (a, f, zz) => { const rr = wobR(a, i) * f; return [Math.cos(a) * rr, Math.sin(a) * rr, -zz]; };
      const es = [0, 0.22, 0.24, 0.56, 0.58, 0.82, 1], step = es.map((e, m) => (m === 0 || m === 6 ? 0.99 : 1) * (1 - [0, 0, 0.03, 0.03, 0.006, 0.006, 0][m] * (hash(sd + 9) < 0.5 ? 1 : -1))), arc = (f, zz, rev) => { const q = es.map((e, m) => pt(lerp(a0, a1, e), f * step[m], zz)); return rev ? q.reverse() : q; };
      const fc = cam.poly([...arc(out, zt), ...arc(out + 0.035, zb, true)], 20); if (fc.length < 3 || fc.every(([x]) => x < 0) || fc.every(([x]) => x > 1080) || fc.every(([, y]) => y < 0) || fc.every(([, y]) => y > 1920)) continue;
      if (hash(sd + 4) < 0.62) F += polyD(fc); else G += polyD(fc); T += pr([...arc(1.07, zt), ...arc(out, zt, true)]);
      if (fc.length === 14) { const m = 2 + 2 * Math.floor(hash(sd + 8) * 2); D += polyD([fc[m], fc[m + 1], fc[12 - m], fc[13 - m]]); X += line(fc.slice(0, 7)); if (i < 9) { ink += line([fc[0], fc[13]]) + line([fc[m], fc[13 - m]]) + line(fc.slice(7, 14)); } }
    }
    s += P(T, top) + P(F, face) + P(G, mix(face, tone(i + 1), 0.55)) + P(D, mix(face, M.hole, 0.2)) + S(ink, mix(M.hole, E.ink, 0.4), clamp(3.4 - i * 0.2, 1.4, 3), 0.7) + S(X, edge, clamp(4.6 - i * 0.25, 1.6, 4));
  });
  const v = violet(0.3), front = rock(20, 1960, 330, 250, 61) + rock(240, 1975, 260, 130, 62) + rock(1070, 1960, 360, 300, 63) + rock(840, 1980, 250, 110, 64) + weed(66, 330, 170, 51, M.coral, 4) + antler(996, 250, 150, 53, v) + weed(1010, 1720, 200, 54, M.coral, 4) + antler(64, 1740, 190, 56, v) + weed(420, 120, 110, 57, M.coral, 3) + weed(214, 1862, 130, 58, M.coral, 3);
  // bubble strings always going up, motes drifting
  const B = new Tones(); for (let k = 0; k < 9; k++) { const a = hash(k + 71) * TAU, rr = 330 + 300 * hash(k + 72); for (let j = 0; j < 9; j++) { const z = 6000 * Math.pow(0.028, fr(t * 0.09 + j / 9 + hash(k + 73))), w = 0.012 * Math.sin(t * 2 + j * 2), p = [Math.cos(a + w) * rr, Math.sin(a + w) * rr, -z]; if (cam.depth(p) < 60) continue; const q = cam.project(p); if (q.x < -20 || q.x > 1100 || q.y < -20 || q.y > 1940) continue; lump(B, q.x, q.y, clamp(q.s * 11, 2, 13)); } }
  const water = B.svg([["skin", M.bubble, 0.3], ["hi", M.foam, 0.8]]) + S(B.m.get("rim") ?? "", M.bubble, 2, 0.7) + motes(170, 0, 1920) + rays([[60, 90], [250, 130], [470, 80], [690, 140], [930, 100]], -10, 760, 540, -0.35, 0.09);
  const [halo, core] = glow(L); if (core) LU.spare(L.x, L.y, L.r); return { back: s, water, mid: halo, front, lamp: L, light: core };
}

// ---------------------------------------------------------------- things in the water
export function waterline(view, t = 0, o = {}) {   // the moving waterline at a plan point: y(x) px
  const c = { ...ctx(view, t, o), t }, keep = C; let f; C = c;
  if (c.cam.flat) { f = (x) => { const k = C; C = c; const y = wlSplit(x, t); C = k; return y; }; f.s = SS; f.y0 = wlBase(); }
  else { const p = o.p ?? c.vc.ref ?? [0, 0], q = c.cam.project([p[0], p[1], surfH(p[0], p[1])]), y0 = o.y ?? q.y, a = clamp(q.s * 0.9, 1.5, 6); f = (x) => y0 + a * Math.sin(x * 0.021 + t * 2.3) + a * 0.6 * Math.sin(x * 0.053 - t * 3.4) + a * 0.35 * Math.sin(x * 0.13 + t * 4.7); f.s = q.s; f.y0 = y0; }
  C = keep; return f;
}
export function cut(view, svg, o = {}) {
  const t = o.t ?? view.ctx?.t ?? 0, keep = C; C = { ...ctx(view, t, o), t }; const wl = waterline(view, t, o), x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, hull = o.kind === "hull", h = o.h ?? (hull ? 60 : 300), X0 = o.clip?.[0] ?? x0 - 40, X1 = o.clip?.[1] ?? x1 + 40, l = line(wlPts(wl, X0, X1 + 16, 16)), y0 = wl((x0 + x1) / 2);
  const id = LU.uid("cb"), a = LU.uid("ca"), use = (x, op) => `<use href="#${id}"${x ? ` x="${n(x)}"` : ""}${op < 1 ? ` opacity="${n(op)}"` : ""}/>`; let s = `<defs><g id="${id}">${svg}</g></defs><clipPath id="${a}"><path d="${l}H2200V-900H-1200V${r1(wl(X0))}Z"/></clipPath>`;
  // the reflection, then the refracted part in slices that waver against each other, tinted by the water they stand in
  const mir = o.mirror ?? (hull ? 0.26 : 0.13); if (mir > 0) { const c = LU.uid("cm"), L = Math.max(h * (hull ? 2.4 : 0.55), hull ? 250 : 120), F = hull ? 200 : 100; s += `<linearGradient id="${c}g" gradientUnits="userSpaceOnUse" x1="0" y1="${r0(y0 + L - F)}" x2="0" y2="${r0(y0 + L)}"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${c}" maskUnits="userSpaceOnUse" x="${r0(X0)}" y="${r0(y0 - 40)}" width="${r0(X1 - X0 + 16)}" height="${r0(L + 40)}"><path d="${l}V${r0(y0 + L)}H${r0(X0)}Z" fill="url(#${c}g)"/></mask><g mask="url(#${c})"><g transform="translate(${n(3 * Math.sin(t * 2.1))},${n(2 * y0)}) scale(1,-1)" opacity="${n(mir)}">${use(0, 1)}</g></g>`; }
  const sl = o.slice ?? 34, k = Math.ceil(h / sl), rop = o.refract ?? (hull ? 0.35 : 0.62);
  if (rop > 0) { let g = ""; for (let i = 0; i < k; i++) { const c = LU.uid("cs"), ya = y0 + i * sl; s += `<clipPath id="${c}">${i ? `<rect x="${r0(X0)}" y="${n(ya - 1)}" width="${r0(X1 - X0)}" height="${sl + 1}"/>` : `<path d="${l}V${n(ya + sl)}H${r0(X0)}Z"/>`}</clipPath>`; g += `<g clip-path="url(#${c})">${use((1.2 + 2.6 * Math.min(1, i / 3)) * Math.sin(i * 0.8 + t * 2.6), 1)}</g>`; } s += `<g opacity="${n(rop)}">${g}</g>`; }
  // the dry part, then the dark wet band, the bright line, near wavelets, contact rings
  s += `<g clip-path="url(#${a})">${use(0, 1)}</g>`; const th = clamp((wl.s ?? 4) * 1.1, 3, 8), T = new Tones(), w = x1 - x0, ln = wlPts(wl, x0 - 6, x1 + 6, 12);
  for (let i = 0; i < Math.max(3, Math.round(w / 90)) * 2; i++) { const u = fr(t * 0.45 + hash(i + 811)), x = lerp(x0, x1, hash(i + 812)) + jit(i, 12); T.add(i % 2 ? "f" : "d", wav(x, wl(x) + 6 + u * 26 * (hull ? 1.3 : 1), (34 + 60 * hash(i + 813)) * (1 - u * 0.4), th * 0.9 * Math.sin(Math.PI * u), 3)); }
  s += S(line(ln.map(([x, y]) => [x, y + th * 0.8])), mix(M.waterFar, M.hole, 0.3), th * 1.5, 0.45) + S(line(ln), M.foam, th * 0.75, 0.9) + T.svg([["d", M.waterMid, 0.6], ["f", M.foam, 0.8]]);
  if (!hull && o.rings !== false) s += rings([-1, -2.3].map((q) => ({ x: (x0 + x1) / 2, y: y0 + 4, k: w * 0.85 + 40, t0: q - 5.2, every: 2.6, n: 2, life: 2.4 })), t, 0.24); C = keep; return s;
}
export const waver = ([x, y], t, a = 3) => [x + a * Math.sin(y * 0.017 + t * 2.1) + a * 0.4 * Math.sin(y * 0.041 - t * 3), y + a * 0.5 * Math.sin(x * 0.015 + t * 1.7)];
export function under(svg, view, t = 0, o = {}) {
  const c = ctx(view, t, o), keep = C; C = { ...c, t }; const y0 = o.y0 ?? 0, y1 = o.y1 ?? 1920, id = LU.uid("un"), op = 1 - (o.tint ?? 0.2); let s = `<defs><g id="${id}">${svg}</g></defs>`;
  if (o.still) s += `<use href="#${id}" opacity="${n(op)}"/>`; else { s += `<g opacity="${n(op)}">`; const sl = o.slice ?? 40, k = Math.ceil((y1 - y0) / sl); for (let i = 0; i < k; i++) { const cl = LU.uid("us"), y = y0 + i * sl; s += `<clipPath id="${cl}"><rect y="${r0(y)}" width="1080" height="${sl + 1}"/></clipPath><g clip-path="url(#${cl})"><use href="#${id}" x="${n(3 * Math.sin(y * 0.011 + t * 2.1))}"/></g>`; } s += "</g>"; }
  if (o.light !== 0 && BOT[c.name]) { const cl = LU.uid("ul"), x0 = o.x0 ?? 0; s += `<clipPath id="${cl}"><rect x="${r0(x0)}" y="${r0(y0)}" width="${r0((o.x1 ?? 1080) - x0)}" height="${r0(y1 - y0)}"/></clipPath><g clip-path="url(#${cl})">${caustics(c.net ?? makeNet(), o.light ?? 0.34)}</g>`; }
  C = keep; return s;
}

// ---------------------------------------------------------------- the set
function anchors(c) {
  const pr = (p) => { const q = c.cam.project(p); return { x: q.x, y: q.y, s: q.s, k: q.s * LP.HH }; }, at = {};
  if (c.cam.flat) return { moon: { x: 760, y: 130, r: 105 }, hole: { x: 540, y: 1660, rx: 440, ry: 105 }, boat: pr([0, 0, c.b.level]), shelf: { x: 860, y: 1300, s: SS, k: SS * LP.HH } };
  if (c.name === "SHAFT") return { eye: { x: 540, y: 1500, w: 480 } };
  for (const k of ["LAND", "STAND", "WADE", "HOLD", "EDGE"]) { const [x, y] = LP.PLACES[k]; at[k] = pr([x, y, k === "EDGE" ? -20 : LP.sandH(x, y)]); at[k].wl = pr([x, y, surfH(x, y, c.b, c.name)]).y; }
  at.boat = pr([c.o.dx ?? 0, c.o.dy ?? 0, c.b.level]); at.hole = pr([0, 0, -20]); if (c.vc.moon) at.moon = { x: c.v.cx + (c.vc.moon[0] - LP.VIEWS[c.name].cx) * c.zoom, y: c.hor + (c.vc.moon[1] - c.hor0) * c.zoom, r: c.vc.moon[2] * c.zoom };
  if (c.name === "FLAT") at.BOY = { ...pr([1080, 20, LP.sandH(1080, 20)]), wl: pr([1080, 20, surfH(1080, 20, c.b, c.name)]).y }; return at;
}
function eyeGlint() { const { t } = C; let d = ""; for (let i = 0; i < 9; i++) d += wav(758 + 5 * Math.sin(t * 1.6 + i), 742 + i * 11, 74 * Math.sin((Math.PI * (i + 0.7)) / 9.4) * (0.8 + 0.25 * Math.sin(t * 2.1 + i * 1.9)), 8, 2); return P(d, M.glint, 0.95); }
// BOAT-S by threat is mostly sky and hole water: both one step lighter there, so the frame keeps 27 % light (M is put back afterwards: people, boat and creature keep the mood's own colours)
function lift(k) {
  const was = { ...M }, up = (key, to, a) => { M[key] = mix(was[key], was[to], a * k); };
  up("sky0", "sky1", 0.85); up("sky1", "sky2", 0.75); up("sky2", "moonHalo", 0.5); up("cloud", "sky2", 0.6); up("hole", "waterFar", 0.95); up("holeRim", "waterFar", 0.8); up("waterFar", "waterMid", 0.65); up("waterMid", "waterPale", 0.45); up("waterPale", "milkD", 0.3); return was;
}
const DENSE = { LINE: 1.15, "BOAT-A": 1.05, "BOAT-B": 1.05, "BOAT-S": 1.05, HIGH: 0.9, RIM: 0.6, FLAT: 0.92, "FLAT-E": 1, CLEAR: 0.45 }, WOPT = { CLEAR: { op: 0.7, pow: 1.2 }, HIGH: { L: 1.5, op: 0.8, pow: 1 }, RIM: { op: 0.75 } };
export function sea(view, t = 0, o = {}) {
  if (o.mood !== false) { const m = o.mood ?? VC[view]?.mood ?? "lantern"; Array.isArray(m) ? LU.mood(...m) : LU.mood(m); }
  const was = view === "BOAT-S" ? lift(clamp((LU.threat() - 0.25) / 0.4)) : null;
  C = ctx(view, t, o); const c = C, out = { view, ctx: c, cam: c.cam, breath: c.b, back: "", water: "", mid: "", front: "", light: "" };
  if (c.cam.flat) { out.back = splitBack(); out.water = splitWater(); out.mid = shelf(); out.front = splitFront(); }
  else if (view === "UNDER") Object.assign(out, underSvg());
  else if (view === "SHAFT") Object.assign(out, shaftSvg());
  else {
    out.back = sky() + waterBase() + holeSvg() + bottom() + lipDetail();
    out.water = windowGlint() + swellSvg() + sandDrag() + wavelets(DENSE[view], WOPT[view]) + (view === "HIGH" ? eyeGlint() : view === "FLAT" ? glitter(c.vc.road) : moonRoad(c.vc.road, view === "LINE" ? 40 : 46)) + sinkSvg();
    if (view === "FLAT") out.front = cornerReef(1, 1, 26); if (view === "CLEAR") out.front = cornerReef(0, 1, 40);
  }
  if (o.bubbles !== false && view !== "SHAFT") out.mid += bubbles(out, t, c.b);
  out.wl = waterline(out, t); out.wlAt = (p) => waterline(out, t, { p }); out.at = anchors(c); C = c; if (was) Object.assign(M, was); return out;
}
export function draw(view, t = 0, o = {}) {
  LU.resetIds(); const S = sea(view, t, o);
  return LU.defs() + S.back + S.water + S.mid + (o.people?.(S) ?? "") + S.front + `<g style="mix-blend-mode:screen">${S.light}</g>` + LU.grade() + LU.vignette() + LU.grain(o.seed ?? 1);
}
