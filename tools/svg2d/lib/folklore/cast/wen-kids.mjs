// The Wendigo film: THE CHILDREN'S BODIES (josieBody, broBody) and their simple hands. Soft puppets typed off key-I1 / I3 / I7. C, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { josieBody, broBody, kid, kidHand, bedBlanket, POSES } from "./folklore/cast/wen-kids.mjs";   WL.resetIds(); WL.mood(..) first, once per frame
//   const b = josieBody(pose, st) | broBody(pose, st) -> { back, front, hands, parts, at }.   DRAW: head.back, b.back, b.front, head.front, (what they hold), b.hands
//   kid("josie" | "brother", pose, st, headOpts, prop) -> { svg, b, h, back, front }  = body + head in that order; prop = svg or (b) => svg, drawn UNDER the hands. The usual way.
//   st: x, y = the pose's own point (table below); k = px per hh of THIS child (px per cm = k / 24 Josie, k / 23 brother); flip = mirrored; lean deg (+ = forward / to the right), breath (1), t, seed, sway -1..1 (hem and feet, from your own lag), light 1 | -1, rim: true | colour | null
//       sleeve 0..1 (Josie: 0 wrist, .4 above the wrist, .8 mid forearm, 1 just under the elbow), tall 0..1 (morning: 1 = 142 cm)
//       near, far: { pose, to, u (a blend to another hand pose), grip: [x, y] px (the grip point lands there), wrist: [x, y] px, ang (deg, absolute: where the fingers point; 0 = right, 90 = down), hide, bend 1 | -1 }   near = the arm on screen LEFT (unflipped)
//   HAND poses: rest holdSpoon fist open point holdPot (side of a pot) holdUnder flat grabSleeve onLid.   Simple mittens with a thumb; kidHand(pose, { x, y (wrist), ang, side, k, to, u }) alone.
//   at: headAt (spread into the head), neck, chest, lap, handL, handR (grip points, screen left / right), hands: { near, far } ({ grip, wrist, ang }), miss (px a hand could not reach)
//       spoon { x, y, k, ang, flip } -> WX.spoon({ ...at.spoon });   pot { x, y, k, ang } -> WX.pot({ ...at.pot });   lid { x, y, k, ang } -> WX.potLid;   candle / arm / table / floor / waist: see the pose
//   parts: under (skirt + legs for UNDER the table: draw before the table), upper / lower (held: Dad's ring goes between or round), low
//   JOSIE   point of x, y           what
//     sitTable   neck base          shots 1, 10, 13: at the table from the front 3/4, spoon hand; parts.under. at.table = the table edge's y (1.3 hh under the neck)
//     bustFront  neck base          11, 13: u 0..1 spoon from the bowl to the mouth (give mouth: head.at.mouth for the exact spot; default is right for headAt)
//     standPost  floor              4, 30: straight, arms down. at.crown = the height the knife lies on
//     armOut     neck base          5, 14: the screen-right arm lifted a little. at.arm = { x, y, r, ang } for the ring (r = half thickness of the sleeve)
//     windowBust neck base          9: hands flat on the sill, at.sill = its y
//     blanket    neck base          15: in bed, head on the pillow, turned to screen right; draw bedBlanket() over both.  (brother: turned to screen left)
//     stoveBust  neck base          18-20: act: "drop" (u: the candle hand goes out over the pot and opens at .75; at.candle, at.letGo 0..1) | "press" (both hands on the lid, u = pushed down; at.lid) | "hugPot" (arms round the pot; at.pot)
//     backSmall  floor              21: from behind, inner arm round the other one (Josie stands LEFT of the brother, 1.05 hh between them)
//     held       waist (the ring)   23-26: hugs the pot; lid 0..1 takes the lid off and holds it just over the pot, pour 0..1 tips the pot to screen right and lets the lid drop (at.lid is then undefined: draw it only when it is there; stream from WX.pot().at.lip); feet dangle; at.pot, at.lid; parts.upper / lower
//     hugged     floor              28: from the side, facing right, arms round his neck (near / far grip on his back), head already leans into his shoulder; her sleeves show
//     snowSit    floor              27A: sits in the snow and hugs the pot
//   BROTHER
//     windowKneel floor 6: kneels, seen from the side, points right (near.grip = the light on the glass) | windowBust neck base 9 | tableBust neck base 11, 13: u pushes the bowl away (at.bowlHand), far.grip = her sleeve | armOut neck base 14
//     blanket neck base 15 | stove floor 17: u 0 = fist held up, 1 = open hand | onArm neck base 20: both hands round her arm (near.grip / far.grip) | backSmall floor 21 | chestHeld floor 22B: at.chest for the ring, hands on his fingers
//     doorTiny floor 24: k 24, simple | laughPot floor 30, 31B: holds the empty pot, u lifts it; at.pot (raise 0..1: holds it up under his chin, 31B)
//   bedBlanket({ x0, x1, y, bottom, k, t, seed })  one plain wool blanket over both: y = its folded edge under their chins (about neck y - .25 k).
//   Every u is LINEAR time 0..1, the body eases it. Cost with the head: Josie 45-57 KB, brother 30-41 KB. The proof (wen-kids-proof.mjs, kids-3) shows every pose with its props.
// ===================================================================
import * as WL from "../../legend-wen-look.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { curve, brush, sm, josieHead, broHead } from "./wen-kids-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = WL, D = Math.PI / 180, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const L2 = (a, b, u) => a.map((v, i) => Array.isArray(v) ? L2(v, b[i], u) : lerp(v, b[i], u)), over = (u) => ease(u) + .05 * Math.sin(Math.PI * clamp((u - .6) / .4));
const F = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const S = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const crv = (P, closed = true) => curve(P, P.map((p, i) => (p[2] ? i : -1)).filter((i) => i >= 0), closed);
// ink that swells to the lower right
const ink = (d, w) => { const i = uid("i"); return `<path id="${i}" d="${d}" fill="none" stroke="${E.ink}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${i}" x="${r1(w * .2)}" y="${r1(w * .2)}"/>`; };
const lineW = (k) => Math.max(k < 60 ? 1.7 : 3.5, .025 * k);

// ---------- the rig: hh round the pose's point -> lean, breath -> px ----------
function rig(st, warps) {
  const k = st.k, f = st.flip ? -1 : 1, W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const T = (p) => { const q = W(p); return [st.x + q[0] * k * f, st.y + q[1] * k, ...(p[2] ? [1] : [])]; };
  return { k, f, lw: lineW(k), T, P: (L) => L.map(T), W, st, lt: st.light ?? 1, rim: st.rim === true ? M.rim : st.rim, fine: k >= 60, rot: (p) => { const a = W(p), b = W([p[0], p[1] - .05]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; } };
}
const leanW = (px, py, h, deg) => ([x, y]) => { const a = deg * D * ease((py - y) / h); if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; };
const breathW = (cx, cy, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.5 + (st.seed ?? 1) * 1.7) * .012; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / .3), up = y < cy ? 1 : v; return [x + (x - cx) * v * b, y - b * .8 * Math.max(v, up * .9)]; }; };
const swayW = (y0, h, st, amp = 1) => { const a = (st.sway ?? 0) * .16 + amp * .012 * Math.sin(TAU * (st.t ?? 0) / 4.1 + (st.seed ?? 1)); return ([x, y]) => { const v = clamp((y - y0) / h, 0, 1.3); return [x + a * v * v, y]; }; };
// a painted form: shadow tone, the lit tone pushed toward the lamp, what lies on it, ink. px points.
function form(R, pts, fill, shade, inside = "", o = {}) {
  const d = crv(pts), id = uid("b"), q = (o.sh ?? .06) * R.k;
  let s = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${shade ? mix(fill, shade, o.so ?? .62) : fill}"/><g clip-path="url(#${id}c)">` + (shade ? `<use href="#${id}" x="${r1(q * R.lt)}" y="${r1(-q * .55)}" fill="${fill}"/>` : "") + inside;
  if (R.rim && o.rim !== 0) s += rimOf(R, d);
  s += `</g>`; if (o.ink === 0) return s; if (o.open) return s + o.open.map(([a, b]) => ink(crv(pts.slice(a, b), false), o.w ?? R.lw)).join("");
  const sw = r1(R.lw * .2), a = `fill="none" stroke="${E.ink}" stroke-width="${r1(o.w ?? R.lw)}" stroke-linejoin="round"`; return s + `<use href="#${id}" ${a}/><use href="#${id}" x="${sw}" y="${sw}" ${a}/>`;
}
const rimOf = (R, d) => `<path d="${d}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${r1(-.03 * R.k * R.lt)} ${r1(.012 * R.k)})" fill="${R.rim}" opacity=".85"/>`;
const stroke = (R, L, w = .6, c = E.ink) => brush(R.P(L), L.map((_, i) => R.lw * w * [.2, 1, .9, .25][L.length === 4 ? i : i === 0 ? 0 : i === L.length - 1 ? 3 : 1]), c);
// knitted chevrons, drawn stitch by stitch through a map (u, v) -> px, so they follow the cloth
function knit(R, map, us, vs, du, dv, seed = 1) {
  if (!R.fine) return ""; let d = "";
  for (let i = 0; i < us; i++) for (let j = 0; j < vs; j++) {
    const h1 = hash(seed + i * 7.3 + j * 3.1), h2 = hash(seed + i * 2.9 + j * 11.7), u = (i + .5) * du + (h1 - .5) * du * .18, v = (j + (i % 2 ? .75 : .25)) * dv + (h2 - .5) * dv * .16, a = map(u - du * .34, v - dv * .24), b = map(u + du * .34, v + dv * (h1 - .5) * .1), c = map(u - du * (.3 + .1 * h2), v + dv * .24); if (!a || !b || !c) continue;
    d += `M${r1(a[0])},${r1(a[1])}l${r1(b[0] - a[0])},${r1(b[1] - a[1])} ${r1(c[0] - b[0])},${r1(c[1] - b[1])}`;
  }
  return d ? S(d, R.lw * .42, mix(M.sweD, M.darn, .35)) : "";
}
const ribs = (R, A, B, n, col = M.sweD, w = .42) => { if (!R.fine) return ""; let d = ""; for (let i = 0; i < n; i++) { const u = (i + .5) / n * (A.length - 1), q = Math.min(A.length - 2, Math.floor(u)), a = L2(A[q].slice(0, 2), A[q + 1].slice(0, 2), u - q), b = L2(B[q].slice(0, 2), B[q + 1].slice(0, 2), u - q); d += `M${a.map(r1)}L${b.map(r1)}`; } return S(d, R.lw * w, col); };

// ---------- SIMPLE HANDS. Units: 1 = wrist to fingertip, wrist at 0,0, working to the right, thumb up. P = 12 outline points (5 and 7 = the two short notches), n = the notches' inner ends, T = thumb [root, bend, tip], w = its half width, g = grip
const HANDS = {
  rest: { P: [[0, -.17], [.25, -.235], [.5, -.25], [.8, -.205], [.955, -.1], [.95, -.045], [1.0, .03], [.93, .095], [.91, .16], [.6, .235], [.25, .22], [0, .165]], n: [[.78, -.035], [.77, .075]], T: [[.18, -.12], [.36, -.29], [.58, -.33]], w: .088, g: [.55, .02] },
  open: { P: [[0, -.17], [.26, -.25], [.5, -.3], [.82, -.31], [.97, -.21], [.82, -.09], [1.06, .0], [.84, .095], [.96, .25], [.6, .29], [.25, .24], [0, .165]], n: [[.62, -.075], [.62, .085]], T: [[.16, -.12], [.3, -.38], [.48, -.56]], w: .095, g: [.5, 0] },
  fist: { P: [[0, -.17], [.15, -.26], [.35, -.315], [.6, -.3], [.75, -.19], [.715, -.105], [.79, -.0], [.725, .1], [.73, .2], [.52, .3], [.2, .28], [0, .165]], n: [[.52, -.1], [.52, .1]], T: [[.14, -.14], [.32, -.31], [.56, -.3]], w: .092, g: [.5, -.02] },
  holdSpoon: { P: [[0, -.17], [.16, -.25], [.36, -.29], [.62, -.27], [.76, -.16], [.72, -.08], [.79, .02], [.72, .11], [.72, .21], [.5, .3], [.2, .28], [0, .165]], n: [[.52, -.075], [.52, .105]], T: [[.14, -.13], [.36, -.33], [.62, -.33]], w: .09, g: [.56, -.2] },
  point: { P: [[0, -.17], [.2, -.25], [.5, -.25], [.9, -.235], [1.1, -.16], [.86, -.085], [.75, -.01], [.68, .085], [.68, .18], [.48, .28], [.2, .26], [0, .165]], n: [[.5, -.075], [.48, .09]], T: [[.16, -.1], [.34, -.2], [.54, -.1]], w: .085, g: [1.1, -.16] },
  holdPot: { P: [[0, -.17], [.2, -.25], [.42, -.29], [.7, -.26], [.86, -.15], [.8, -.07], [.89, .03], [.8, .115], [.79, .21], [.52, .295], [.2, .26], [0, .165]], n: [[.6, -.06], [.59, .105]], T: [[.16, -.12], [.34, -.33], [.6, -.37]], w: .09, g: [.45, 0] },
  holdUnder: { P: [[0, -.16], [.22, -.2], [.46, -.2], [.76, -.18], [.93, -.09], [.89, -.02], [.96, .05], [.88, .11], [.83, .18], [.54, .23], [.22, .21], [0, .16]], n: [[.7, -.02], [.7, .09]], T: [[.18, -.1], [.32, -.32], [.5, -.42]], w: .088, g: [.55, -.18] },
  flat: { P: [[0, -.14], [.24, -.19], [.5, -.19], [.8, -.14], [.97, -.04], [.93, .015], [.99, .08], [.9, .13], [.87, .185], [.56, .215], [.22, .19], [0, .15]], n: [[.76, .005], [.75, .11]], T: [[.18, -.08], [.38, -.24], [.6, -.28]], w: .082, g: [.55, .12] },
  grabSleeve: { P: [[0, -.17], [.16, -.25], [.36, -.3], [.62, -.29], [.78, -.18], [.74, -.095], [.81, .0], [.745, .1], [.75, .2], [.52, .295], [.2, .27], [0, .165]], n: [[.52, -.09], [.52, .1]], T: [[.14, -.12], [.32, -.3], [.58, -.34]], w: .088, g: [.62, 0] },
  onLid: { P: [[0, -.16], [.22, -.24], [.46, -.25], [.72, -.17], [.86, -.03], [.8, .02], [.85, .1], [.76, .13], [.72, .2], [.5, .23], [.2, .22], [0, .16]], n: [[.64, -.02], [.62, .09]], T: [[.16, -.1], [.34, -.26], [.5, -.16]], w: .085, g: [.62, .12] },
};
export const HAND_POSES = Object.keys(HANDS);
const handOf = (p, to, u) => { const a = HANDS[p]; if (!a) throw new Error(`wen-kids: no hand "${p}" (have ${HAND_POSES.join(", ")})`); if (!to || !u) return a; const b = HANDS[to]; return { P: L2(a.P, b.P, u), n: L2(a.n, b.n, u), T: L2(a.T, b.T, u), w: lerp(a.w, b.w, u), g: L2(a.g, b.g, u) }; };
const tubeOf = (C, w) => { const N = C.length, L = [], Rr = []; let a = 0; for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)], h = w(i / (N - 1)); a = Math.atan2(q[1] - p[1], q[0] - p[0]); L.push([C[i][0] + Math.sin(a) * h, C[i][1] - Math.cos(a) * h]); Rr.push([C[i][0] - Math.sin(a) * h, C[i][1] + Math.cos(a) * h]); } const h = w(1), e = C[N - 1], cap = [-.75, 0, .75].map((v) => [e[0] + Math.cos(a + v) * h, e[1] + Math.sin(a + v) * h]); return { L, R: Rr, cap }; };
// st.cold 0..1 (28 Dec 2026, no false ending): her bare hands and forearms turn the giant's grey; set by kid() for one drawing
let COLD = 0; const SKN = (f = 1) => (COLD > 0 ? mix(M.skin, M.dskin(2.4)[0], COLD * f) : M.skin), SKNS = (f = 1) => (COLD > 0 ? mix(M.skinS, M.dskin(2.4)[1], COLD * f) : M.skinS);
// the hand that grows (2 Jan 2027): the same simple hand, three round fingers and a thumb, long 0 = a child's .. 2.5 = a giant's. Ink and fill come apart, so an arm can share its outline ({ fan } spreads the fingers, { curl } bends the tips in, degrees)
export function longHand(o = {}) {
  if (o.cold !== undefined) { const was = COLD; COLD = clamp(o.cold); try { return longHand({ ...o, cold: undefined }); } finally { COLD = was; } }
  const k = o.k ?? 200, Z = (o.size ?? .43) * k, side = o.side ?? 1, a = (o.ang ?? 0) * D, LG = Math.max(0, o.long ?? 0), fan = (o.fan ?? 3) * D, curl = (o.curl ?? 6) * D, lw = lineW(k) * .92, c = Math.cos(a), s = Math.sin(a), T = ([x, y]) => [o.x + (x * c - y * side * s) * Z, o.y + (x * s + y * side * c) * Z];
  const bone = (x, y, q, L, w, b) => { const C = [[x, y]], W = [w]; let g = q, X = x, Y = y; for (const [l, n] of [[.46, 1.06], [.3, .98], [.24, .8]]) { X += Math.cos(g) * L * l; Y += Math.sin(g) * L * l; g += b; C.push([X, Y]); W.push(w * n); } const t = tubeOf(C.map(T), (u) => { const i = Math.min(2, Math.floor(u * 3)), v = u * 3 - i; return lerp(W[i], W[i + 1], v) * Z; }); return { d: crv([...t.L, ...t.cap, ...t.R.slice().reverse()]), C, W, tip: T([X, Y]) }; };
  const th = .066 - .006 * Math.min(1, LG), f = [[-.125, 1, .9], [0, 1.1, 1], [.122, .94, .92]].map(([y, l, w], i) => bone(.38, y, (i - 1) * fan, (.5 + .42 * LG) * l, th * w, (1 - i) * .4 * fan - curl * (i === 0 ? .6 : 1) * .5)), t = bone(.16, -.1, -.62 + .2 * Math.min(1, LG), .36 + .14 * LG, .078, .2), pp = [[0, -.13], [.2, -.185], [.42, -.19], [.5, -.1], [.52, .06], [.45, .185], [.2, .185], [0, .14]].map(T), palm = crv([T([-.1, -.12]), ...pp, T([-.1, .13])]), id = uid("lh");
  const D0 = [t.d, crv(pp, false), ...f.map((q) => q.d)]   /* open at the wrist: it flows into the arm */, ik = D0.map((d) => S(d, lw * 2)).join(""), sh = f.map((q) => { const n = q.C.length; return brush(q.C.slice(0, n).map(([x, y], i) => T([x, y + q.W[i] * .55])), q.W.map((w, i) => w * Z * (i === n - 1 ? .3 : .8)), SKNS(), .5); }).join("");
  let kn = ""; if (LG > .25) for (const q of f) for (const i of [1, 2]) { const [x, y] = q.C[i], w = q.W[i]; kn += brush([T([x - .012, y - w * .6]), T([x + .018, y]), T([x - .012, y + w * .5])], [lw * .1, lw * .5 * Math.min(1, LG), lw * .1], mix(SKNS(), E.ink, .55)); }
  // fingers first (each with its own line), then the back of the hand over their roots, the thumb last
  const fill = f.map((q) => S(q.d, lw * .9) + F(q.d, SKN())).join("") + `<clipPath id="${id}">${f.map((q) => `<path d="${q.d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${sh}</g>` + kn + F(palm, SKN()) + F(crv([[0, .05], [.2, .1], [.44, .1], [.45, .185], [.2, .185], [-.02, .14]].map(T)), SKNS(), .5) + F(t.d, SKN()) + brush([t.C[2], t.C[1], [.3, -.1]].map(T), [lw * .2, lw * .8, lw * .2].map((v) => v), SKNS(), .9);
  const g = T([.42, 0]), tip = f[1].tip; if (o.owner) logHand({ owner: o.owner, wrist: [o.x, o.y], tip, grip: g, pose: "long", headH: k * .9, holds: o.holds, big: false });
  return { ink: ik, fill, at: { wrist: [o.x, o.y], grip: g, tip, ang: o.ang ?? 0 } };
}
export function kidHand(name, o = {}) {
  if (o.cold !== undefined) { const was = COLD; COLD = clamp(o.cold); try { return kidHand(name, { ...o, cold: undefined }); } finally { COLD = was; } }
  if (o.long !== undefined) { const q = longHand(o); return { svg: q.ink + q.fill, at: q.at }; }
  const H = handOf(name, o.to, clamp(o.u ?? 0)), k = o.k ?? 200, Z = (o.size ?? .43) * k, side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), T = ([x, y]) => { const X = x * Z, Y = y * Z * side; return [o.x + X * c - Y * s, o.y + X * s + Y * c]; }, lw = lineW(k) * .92;
  const P = H.P.map(T), pts = P.map((p, i) => (i === 5 || i === 7 ? [...p, 1] : p)), d = crv(pts, false), id = uid("h"), dF = crv([T([-.1, -.13]), ...pts, T([-.1, .13])]);
  let v = F(dF, SKN()) + `<clipPath id="${id}"><path d="${dF}"/></clipPath><g clip-path="url(#${id})">` + F(crv([[-.1, .12], [.2, .16], [.55, .17], [.85, .1], [1.1, .1], [1.1, .5], [-.1, .5]].map(T)), SKNS(), .5) + `</g>` + ink(d, lw);
  if (k >= 60) for (const [i, q] of [[5, 0], [7, 1]]) v += brush([P[i], T(L2(H.P[i], H.n[q], .5)), T(H.n[q])], [lw * .95, lw * .7, lw * .15], E.ink);
  const m = H.T.map(T), C = [0, .25, .5, .75, 1].map((u) => [0, 1].map((q) => (1 - u) ** 2 * m[0][q] + 2 * u * (1 - u) * (2 * m[1][q] - (m[0][q] + m[2][q]) / 2) + u * u * m[2][q])), t = tubeOf(C, (u) => Z * H.w * (1.12 - .2 * u));
  v += S(crv([...t.L.slice(1), ...t.cap, ...t.R.slice(1).reverse()], false), lw) + F(crv([...t.L, ...t.cap, ...t.R.slice().reverse()]), SKN());
  const g = T(H.g); if (o.owner) logHand({ owner: o.owner, wrist: [o.x, o.y], tip: T([.95, 0]), grip: g, pose: name, headH: k * .9, holds: o.holds, big: false });
  return { svg: v, at: { wrist: [o.x, o.y], grip: g, tip: T([1, 0]), ang: o.ang ?? 0 } };
}

// ---------- arms: two soft tubes that share an elbow; sleeve on top; the hand and its cuff in one piece ----------
const SLV = (v) => (v <= .4 ? lerp(1, .8, v / .4) : v <= .8 ? lerp(.8, .5, (v - .4) / .4) : lerp(.5, .2, (v - .8) / .2));   // how much of the forearm the sleeve covers
function arm(R, who, d, o = {}, nm) {
  if (o.hide || d.hide) return null;
  const c = { ...d, ...o }, k = R.k, f = R.f, jo = who === "josie", [l1, l2] = (o.l ?? d.l ?? (jo ? [.76, .72] : [.72, .69])).map((v) => v * k), S0 = R.T(d.S), bend = o.bend ?? (d.bend ?? 1) * f, side = o.side ?? (d.side ?? 1) * f, pose = c.pose ?? "rest", sz = jo ? .45 : .46;
  const gp = handOf(pose, c.to, clamp(c.u ?? 0)).g, abs = o.ang ?? (d.ang === undefined ? undefined : f > 0 ? d.ang : 180 - d.ang); let W = null, El = null, dir = 0, ang = abs ?? 90, want = null;
  const target = o.grip ?? (d.grip ? R.T(d.grip) : null);
  const wristOf = (tg, a) => { const q = [gp[0] * sz * k, gp[1] * sz * k * side]; return [tg[0] - q[0] * Math.cos(a) + q[1] * Math.sin(a), tg[1] - q[0] * Math.sin(a) - q[1] * Math.cos(a)]; };
  if (d.E && !o.l) {   // the drawing's own elbow; a grip of the scene takes it along and never stretches the forearm by more than a quarter
    const E0 = R.T(d.E); for (let i = 0; i < 4; i++) { const a = ang * D, W0 = d.grip ? wristOf(R.T(d.grip), a) : R.T(d.W), L0 = Math.hypot(W0[0] - E0[0], W0[1] - E0[1]); want = o.wrist ?? (target ? wristOf(target, a) : W0); W = want.slice(0, 2); const g = [W[0] - W0[0], W[1] - W0[1]]; El = [E0[0] + g[0] * .42, E0[1] + g[1] * .3]; const l = Math.hypot(W[0] - El[0], W[1] - El[1]), mx = Math.max(L0 * 1.25, .72 * k); if (l > mx) W = [El[0] + (W[0] - El[0]) * mx / l, El[1] + (W[1] - El[1]) * mx / l]; dir = Math.atan2(W[1] - El[1], W[0] - El[0]) / D; if (abs === undefined) ang = dir + (d.rel ?? 0) * f; }
  } else for (let i = 0; i < 5; i++) {
    const a = ang * D, q = [gp[0] * sz * k, gp[1] * sz * k * side]; want = target && !o.wrist ? [target[0] - q[0] * Math.cos(a) + q[1] * Math.sin(a), target[1] - q[0] * Math.sin(a) - q[1] * Math.cos(a)] : o.wrist ?? R.T(d.W);
    let dx = want[0] - S0[0], dy = want[1] - S0[1], q2 = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * .995, soft = max * .95; W = want; if (q2 > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(q2 - soft) / (max - soft))); W = [S0[0] + dx / q2 * e, S0[1] + dy / q2 * e]; dx = W[0] - S0[0]; dy = W[1] - S0[1]; q2 = e; }
    const nr = Math.max(q2, Math.abs(l1 - l2) + .1 * k), ca = clamp((l1 * l1 + nr * nr - l2 * l2) / (2 * l1 * nr), -1, 1), b = Math.atan2(dy, dx) + bend * Math.acos(ca); El = [S0[0] + Math.cos(b) * l1, S0[1] + Math.sin(b) * l1]; dir = Math.atan2(W[1] - El[1], W[0] - El[0]) / D; if (abs === undefined) ang = dir + (d.rel ?? 0) * f;
  }
  const lw = R.lw, slim = lw * .4, cov = jo ? SLV(clamp(R.st.sleeve ?? 0)) : d.cov ?? .97, wU = jo ? [.17, .175, .16] : [.18, .195, .185], wF = jo ? [.16, .15, .135, .125] : [.185, .185, .165, .135], ud = Math.atan2(El[1] - S0[1], El[0] - S0[0]), fd = dir * D, n = [-Math.sin(fd), Math.cos(fd)], fv = [Math.cos(fd), Math.sin(fd)];
  const seg = (A, B, ws) => { const m = ws.length - 1; return tubeOf(Array.from({ length: 6 }, (_, i) => L2(A, B, i / 5)), (s) => { const i = Math.min(m - 1, Math.floor(s * m)), v = s * m - i; return lerp(ws[i], ws[i + 1], v * v * (3 - 2 * v)) * k - slim; }); }, all = (t, A) => { const h = Math.hypot(t.L[0][0] - A[0], t.L[0][1] - A[1]), a0 = Math.atan2(t.L[0][1] - A[1], t.L[0][0] - A[0]); return [...t.L, ...t.cap, ...t.R.slice().reverse(), ...[-2.35, -1.57, -.8].map((v) => [A[0] + Math.cos(a0 + v) * h, A[1] + Math.sin(a0 + v) * h])]; };
  const Cw = L2(El, W, cov), U = seg(S0, El, wU), Ct = [Cw[0] - fv[0] * Math.min(.13 * k, cov * .4 * k), Cw[1] - fv[1] * Math.min(.13 * k, cov * .4 * k)], Fo = seg(El, Ct, [wF[0], wF[1], lerp(wF[1], wF[3], cov * .75), lerp(wF[1], wF[3], cov)]), hE = lerp(wF[1], wF[3], cov) * k, dU = crv(all(U, S0)), dFo = crv(all(Fo, El)), i1 = uid("a"), i2 = uid("a");
  // skin of the forearm
  let s = ""; if (cov < .9) { const sk = seg(L2(El, W, cov * .6), W, [.098, .1, .088, .076]), dS = crv(all(sk, L2(El, W, cov * .6))); s += `<path d="${dS}" fill="${SKN(R.st.long ? 1 : .55)}" stroke="${E.ink}" stroke-width="${r1(lw * 2)}"/>` + F(dS, SKN(R.st.long ? 1 : .55)) + brush([L2(El, W, cov + .08), L2(El, W, (cov + 1) / 2), W].map((p) => [p[0] + n[0] * .045 * k * Math.sign(n[1] || 1), p[1] + n[1] * .045 * k * Math.sign(n[1] || 1)]), [.02 * k, .04 * k, .01 * k], SKNS(.55), .55); }
  // ink first, then cloth: the elbow is one form. The shoulder's inner edge has no line (it flows into the body)
  const bodyR = R.T([0, d.S[1] + .35]), inL = (U.L[0][0] - S0[0]) * (bodyR[0] - S0[0]) + (U.L[0][1] - S0[1]) * (bodyR[1] - S0[1]) > 0, I = inL ? U.L : U.R, O = inL ? U.R : U.L, h0 = wU[0] * k - slim, ao = Math.atan2(O[0][1] - S0[1], O[0][0] - S0[0]), sg = inL ? -1 : 1, arc = [.45, .95].map((v) => [S0[0] + Math.cos(ao - v * sg * -1) * h0, S0[1] + Math.sin(ao - v * sg * -1) * h0]);
  const uInk = c.root === "closed" ? dU : crv([...I.slice(2), ...(inL ? U.cap : U.cap.slice().reverse()), ...O.slice().reverse(), ...arc], false), col = jo ? M.swe : M.shi, sh = jo ? M.sweD : M.shiD, dark = mix(col, sh, .62);
  s += `<defs><path id="${i1}" d="${dU}"/><path id="${i2}" d="${dFo}"/></defs>` + S(uInk, lw * 2) + `<use href="#${i2}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw * 2)}" stroke-linejoin="round"/><clipPath id="${i1}c"><use href="#${i1}"/></clipPath><clipPath id="${i2}c"><use href="#${i2}"/></clipPath><use href="#${i1}" fill="${dark}"/><use href="#${i2}" fill="${dark}"/>`;
  const lit = (i, x) => `<g clip-path="url(#${i}c)"><use href="#${i}" x="${r1(.05 * k * R.lt)}" y="${r1(-.03 * k)}" fill="${col}"/>${x}</g>`, along = (A, B, w) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { l: l / k, m: (u, v) => [A[0] + e[0] * u * k - e[1] * (v - w) * k, A[1] + e[1] * u * k + e[0] * (v - w) * k] }; };
  let inU = "", inF = ""; const ma = along(S0, El, .2), mf = along(El, Cw, .2);
  if (jo) { const du = .15, dv = .13; inU = knit(R, ma.m, Math.ceil(ma.l / du) + 1, 4, du, dv, d.S[0] * 9); inF = knit(R, mf.m, Math.max(1, Math.floor((mf.l - .1) / du)), 4, du, dv, 5 + d.S[0] * 9); }
  s += lit(i1, inU) + lit(i2, inF);
  const bendA = Math.abs(((dir - ud / D) + 540) % 360 - 180), m0 = [Math.cos(fd) - Math.cos(ud), Math.sin(fd) - Math.sin(ud)], ml = Math.hypot(...m0) || 1, mi = [m0[0] / ml, m0[1] / ml];   // mi = to the inside of the elbow
  if (jo && R.fine && !c.noPatch) {   // the darned elbow
    const o2 = d.patch ?? [.03, .0], pc = [El[0] - mi[0] * (bendA > 25 ? .05 : 0) * k + (O[5][0] - El[0]) * o2[0] * 6 - Math.cos(ud) * .02 * k, El[1] - mi[1] * (bendA > 25 ? .05 : 0) * k + (O[5][1] - El[1]) * o2[0] * 6 - Math.sin(ud) * .02 * k], q = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + ud, r = (.115 + .018 * hash(i * 3.3 + 2)) * k; return [pc[0] + Math.cos(a) * r * 1.15 * 1, pc[1] + Math.sin(a) * r]; }); let st = ""; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .2, a1 = a + (hash(i) - .5) * .3; st += `M${r1(pc[0] + Math.cos(a) * .092 * k)},${r1(pc[1] + Math.sin(a) * .088 * k)}L${r1(pc[0] + Math.cos(a1) * .158 * k)},${r1(pc[1] + Math.sin(a1) * .148 * k)}`; }
    const P0 = F(crv(q), M.darn) + S(crv(q), lw * .35, mix(M.darn, E.ink, .5)) + S(st, lw * .5); s += `<g clip-path="url(#${i1}c)">${P0}</g><g clip-path="url(#${i2}c)">${P0}</g>`;
  } else if (!jo && R.fine) { const q = (A, B, u, v) => [lerp(A[0], B[0], u) + n[0] * v * k, lerp(A[1], B[1], u) + n[1] * v * k]; s += brush([q(El, Cw, .25, -.12), q(El, Cw, .4, -.02), q(El, Cw, .46, .08)], [lw * .2, lw * .5, lw * .1], mix(M.shiD, E.ink, .35)) + brush([q(S0, El, .55, .1), q(S0, El, .75, .04), q(S0, El, .9, .09)], [lw * .1, lw * .5, lw * .1], mix(M.shiD, E.ink, .35)); }
  if (bendA > 30) { const r = .15 * k, p = [El[0] + mi[0] * r, El[1] + mi[1] * r]; s += brush([p, L2(p, El, .4), [El[0] - Math.cos(fd) * .05 * k + mi[0] * .05 * k, El[1] - Math.sin(fd) * .05 * k + mi[1] * .05 * k]], [lw, lw * .75, lw * .15], E.ink); }
  // the cuff: its own band across the sleeve's end, drawn after the hand's root when it sits at the wrist
  const cl = (jo ? .13 : .1) * k, hc = hE * (jo ? 1.0 : 1.08), e = (a, v) => [Cw[0] + fv[0] * a + n[0] * v * hc, Cw[1] + fv[1] * a + n[1] * v * hc], cb = [[...e(-cl, -1), 1], [...e(0, -1), 1], e(.028 * k, -.4), e(.028 * k, .4), [...e(0, 1), 1], [...e(-cl, 1), 1], e(-cl + .018 * k, .4), e(-cl + .018 * k, -.4)];
  let cuff = form(R, cb, col, sh, jo ? ribs(R, [e(-cl, -1), e(-cl, 1)], [e(.03 * k, -1), e(.03 * k, 1)], 6) : "", { rim: 0, so: .5, sh: .03, w: lw * .92 }); if (!jo && R.fine) { const b = e(-cl * .45, .45); cuff += `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(.018 * k)}" fill="${E.ink}"/>`; }
  const own = `${who}.${nm}`, h = kidHand(pose, { x: W[0], y: W[1], ang, side, k, to: c.to, u: c.u, size: sz, owner: own, holds: c.holds, long: R.st.long }), wristCuff = cov > .9;
  logArm({ owner: own, shoulder: S0, elbow: El, wrist: W, k: 1, headH: k * .7, headW: .75 * k, handLen: sz * k, sleeveW: .34 * k, cuff: W, glove: W, side: true, holding: true, fore: Math.min(1, (Math.hypot(El[0] - S0[0], El[1] - S0[1]) + Math.hypot(W[0] - El[0], W[1] - El[1])) / (1.46 * k)), edge: c.edge });
  const mU = L2(S0, El, .55); return { arm: s + (wristCuff ? "" : cuff), hand: h.svg + (wristCuff ? cuff : ""), at: h.at, elbow: El, dir, mid: { x: mU[0], y: mU[1], r: .175 * k, ang: ud / D }, miss: Math.hypot(W[0] - want[0], W[1] - want[1]) };
}

// ---------- torsos (hh, neck base = 0,0) ----------
const mirr = (L) => L.concat(L.slice().reverse().map(([x, y, c]) => [-x, y, ...(c ? [c] : [])]));
const TORSO = {
  josie: { front: (h) => mirr([[-.2, -.02], [-.36, .045], [-.49, .13], [-.545, .28], [-.5, .6], [-.455, 1.0], [-.45, h - .1], [-.435, h, 1], [-.2, h + .03]]), back: (h) => TORSO.josie.front(h),
    q: (h) => [[-.24, -.02], [-.39, .05], [-.5, .15], [-.54, .3], [-.5, .65], [-.46, 1.0], [-.45, h, 1], [0, h + .03], [.4, h, 1], [.42, 1.0], [.46, .65], [.47, .32], [.42, .15], [.31, .05], [.22, -.02]],
    side: (h) => [[-.17, -.05], [-.29, .06], [-.36, .28], [-.36, .6], [-.31, 1.0], [-.31, h, 1], [0, h + .03], [.3, h, 1], [.3, 1.0], [.33, .62], [.29, .3], [.22, .06], [.12, -.03]] },
  brother: { front: (h) => mirr([[-.18, -.03], [-.35, .03], [-.5, .12], [-.56, .3], [-.53, .6], [-.5, 1.0], [-.49, h - .1], [-.46, h, 1], [-.2, h + .02]]), back: (h) => TORSO.brother.front(h),
    q: (h) => [[-.22, -.03], [-.38, .04], [-.52, .14], [-.57, .32], [-.54, .65], [-.5, 1.0], [-.48, h, 1], [0, h + .02], [.42, h, 1], [.45, 1.0], [.48, .65], [.48, .32], [.43, .14], [.31, .04], [.2, -.03]],
    side: (h) => [[-.17, -.06], [-.3, .05], [-.39, .28], [-.4, .6], [-.35, 1.0], [-.34, h, 1], [0, h + .03], [.31, h, 1], [.33, 1.0], [.35, .62], [.3, .3], [.22, .06], [.12, -.03]] },
};
const cxOf = { front: 0, back: 0, q: .035, side: .0 };
function torso(R, who, view, h, o = {}) {
  const jo = who === "josie", pts = R.P(TORSO[who][view](h)), cx = cxOf[view], T = R.T, sw = view === "side"; let s = "", inside = "";
  // neck
  if (view !== "back") { const nx = sw ? .02 : cx, w = sw ? .15 : .15, nk = [[nx - w, -.46], [nx - w, -.16], [nx - w - .07, .03], [nx, .14], [nx + w + .07, .03], [nx + w, -.16], [nx + w, -.46]]; s += form(R, R.P(nk), M.skin, null, F(crv(R.P([[nx - .3, -.5], [nx + .3, -.5], [nx + .22, -.17], [nx + .05, -.1], [nx - .2, -.16]])), M.skinS, .7), { ink: 0, rim: 0 }) + ink(crv(R.P(nk.slice(0, 3)), false), R.lw) + ink(crv(R.P(nk.slice(4)), false), R.lw); }
  if (jo) {
    inside = knit(R, (u, v) => T([v - .6 + cx, u + .1 + (view === "back" ? 0 : .06 * (1 - ((v - .6) / .6) ** 2))]), Math.ceil((h - .15) / .155), 10, .155, .125, 3);
    if (!o.noHem) { const a = [[-.6, h - .15], [0, h - .11], [.6, h - .15]], b = [[-.6, h + .05], [0, h + .06], [.6, h + .05]]; inside += F(crv(R.P([...a, ...b.slice().reverse()])), mix(M.swe, M.sweD, .22)) + ribs(R, R.P(a), R.P(b), 17) + stroke(R, a, .5, M.sweD); }
    s += form(R, pts, M.swe, M.sweD, inside);
    const b = view === "back", c = sw ? [[-.17, -.2], [-.21, -.07], [-.25, .06], [0, .15], [.2, .1], [.17, -.04], [.14, -.17], [0, -.13]] : [[cx - .19, -.17], [cx - .225, -.06], [cx - .28, .03], [cx - .17, .115], [cx, .155], [cx + .17, .115], [cx + .28, .03], [cx + .225, -.06], [cx + .19, -.17], [cx, b ? -.2 : -.095]];
    const top = sw ? [[-.17, -.18], [0, -.13], [.14, -.16]] : [[cx - .2, -.15], [cx, b ? -.2 : -.09], [cx + .2, -.15]], bot = sw ? [[-.25, .07], [0, .16], [.21, .11]] : [[cx - .28, .05], [cx, .16], [cx + .28, .05]];
    s += form(R, R.P(c), M.swe, M.sweD, ribs(R, R.P(top), R.P(bot), sw ? 7 : 9), { sh: .04 });
  } else {
    const fold = mix(M.shiD, E.ink, .3); inside = stroke(R, [[-.3, h - .02], [-.22, h - .2], [-.24, h - .34]], .5, fold) + stroke(R, [[.34, .55], [.24, .7], [.3, .86]], .5, fold);
    const brace = (L) => { if (!R.fine) return S(crv(R.P(L), false), R.k * .09, M.brace); const p = R.P(L), t = tubeOf(p, () => .058 * R.k), d = crv([...t.L, ...t.R.reverse()]); return F(d, M.brace) + F(crv([...t.R.slice().reverse(), ...p.slice().reverse()]), M.braceD, .55) + S(d, R.lw * .8); }, clipB = (x, y) => form(R, R.P([[x - .062, y - .04, 1], [x + .062, y - .04, 1], [x + .05, y + .1], [x, y + .15], [x - .05, y + .1]]), M.brace, M.braceD, "", { sh: .02, w: R.lw * .8 });
    s += form(R, pts, M.shi, M.shiD, inside + (view === "back" || sw ? "" : stroke(R, [[cx + .02, .12], [cx + .035, .6], [cx + .02, h]], .55) + (R.fine ? [.3, .62, .94].map((y) => { const p = T([cx + .085, y]); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(.024 * R.k)}" fill="${E.ink}"/>`; }).join("") : "")));
    if (view === "back") s += brace([[-.3, .02], [-.16, .34], [0, .62]]) + brace([[.3, .02], [.16, .34], [0, .62]]) + brace([[0, .58], [0, 1.0], [0, h - .06]]) + clipB(0, h - .1);
    else if (sw) s += brace([[-.12, .0], [-.2, .4], [-.24, h - .06]]) + clipB(-.24, h - .1);
    else s += brace([[cx - .3, .01], [cx - .28, .5], [cx - .24, h - .06]]) + clipB(cx - .24, h - .1) + brace([[cx + .3, .01], [cx + .29, .5], [cx + .24, h - .06]]) + clipB(cx + .24, h - .1);
    if (view === "back") s += form(R, R.P([[-.24, -.13], [-.28, .02], [0, .1], [.28, .02], [.24, -.13], [0, -.17]]), M.shi, M.shiD, "", { sh: .03 });
    else if (sw) s += form(R, R.P([[-.18, -.14], [-.22, .0], [-.02, .07], [.2, .13, 1], [.15, -.05], [0, -.1]]), M.shi, M.shiD, "", { sh: .03 });
    else s += form(R, R.P([[cx - .19, -.12], [cx - .29, .0], [cx - .16, .21, 1], [cx, .07, 1], [cx - .1, -.02]]), M.shi, M.shiD, "", { sh: .03 }) + form(R, R.P([[cx + .19, -.12], [cx + .29, .0], [cx + .17, .21, 1], [cx + .02, .07, 1], [cx + .1, -.02]]), M.shi, M.shiD, "", { sh: .03 });
  }
  return s;
}
// ---------- legs, shoes, skirt, trousers ----------
function sock(R, a, b, w0 = .125, w1 = .115) { const t = tubeOf([0, .33, .67, 1].map((u) => R.T(L2(a, b, u))), (u) => lerp(w0, w1, u) * R.k), p = [...t.L, ...t.R.slice().reverse()]; return form(R, p, M.sock, mix(M.sock, M.skinS, .5), ribs(R, [t.L[0], t.R[0]], [t.L[3], t.R[3]], 3, mix(M.sock, M.skinS, .7)), { sh: .05 }); }
const shoeF = (R, cx, y, s = 1) => form(R, R.P([[cx - .19 * s, y - .28], [cx, y - .35], [cx + .19 * s, y - .28], [cx + .225 * s, y - .1], [cx + .21 * s, y, 1], [cx - .21 * s, y, 1], [cx - .225 * s, y - .1]]), M.shoe, M.shoeD, stroke(R, [[cx - .24, y - .055], [cx, y - .045], [cx + .24, y - .055]], .55), {});
function shoeS(R, [ax, ay], ang, s = 1, dir = 1) { const c = Math.cos(ang * D), q = Math.sin(ang * D), P = (L) => R.P(L.map(([x, y, z]) => [ax + (x * c * dir - y * q * dir) * s, ay + (x * q + y * c) * s, ...(z ? [z] : [])])); return form(R, P([[-.14, -.14], [.0, -.17], [.13, -.13], [.17, .02], [.33, .06], [.41, .16], [.4, .25, 1], [-.17, .25, 1], [-.18, .1]]), M.shoe, M.shoeD, brush(P([[-.2, .195], [.1, .19], [.42, .195]]), [R.lw * .3, R.lw * .5, R.lw * .3], E.ink), {}); }
function skirt(R, top, hem, w0, w1, o = {}) {   // front / back view: pleats as broken lines that fan out
  const cx = o.cx ?? 0, L = [[cx - w0, top, 1], [cx - lerp(w0, w1, .2), lerp(top, hem, .2)], [cx - lerp(w0, w1, .62), lerp(top, hem, .6)], [cx - w1, hem - .1, 1], [cx - w1 * .5, hem - .01], [cx, hem + .02], [cx + w1 * .5, hem - .01], [cx + w1, hem - .1, 1], [cx + lerp(w0, w1, .62), lerp(top, hem, .6)], [cx + lerp(w0, w1, .2), lerp(top, hem, .2)], [cx + w0, top, 1]];
  let s = F(crv(R.P([[cx + w0 * .55, top], [cx + w1 * .5, lerp(top, hem, .5)], [cx + w1 * .62, hem + .1], [cx + w1 * 1.2, hem], [cx + w0 * 1.2, top]].map(([x, y]) => [R.lt * R.f > 0 ? 2 * cx - x : x, y]))), M.skirtD, .55); const n = 6;
  if (R.fine) for (let i = 1; i < n; i++) { const v = i / n * 2 - 1; let y = top + .05 + .1 * hash(i * 3), j = 0; while (y < hem - .1) { const l = .16 + .16 * hash(i * 5.1 + j * 2.3), u = (y - top) / (hem - top), u2 = (Math.min(hem, y + l) - top) / (hem - top), a = R.T([cx + v * lerp(w0, w1, u), y]), b = R.T([cx + v * lerp(w0, w1, u2), Math.min(hem, y + l)]); s += S(`M${a.map(r1)}L${b.map(r1)}`, R.lw * .6, mix(M.skirtD, E.ink, .55)); y += l + .07 + .05 * hash(i + j); j++; } }
  return form(R, R.P(L), M.skirt, M.skirtD, s, { sh: .05, so: .5 });
}
function trousers(R, legs) {   // each leg: hip, knee, hem [x, y], widths
  return legs.map(({ hip, knee, hem, w = [.27, .22, .19] }) => { const C = [hip, L2(hip, knee, .5), knee, L2(knee, hem, .5), hem], t = tubeOf(C.map(R.T), (u) => (u < .5 ? lerp(w[0], w[1], u * 2) : lerp(w[1], w[2], u * 2 - 1)) * R.k), p = [[...t.L[0], 1], ...t.L.slice(1, 4), [...t.L[4], 1], [...t.R[4], 1], ...t.R.slice(1, 4).reverse(), [...t.R[0], 1]]; const c = [L2(hip, knee, .15), L2(hip, knee, .8), L2(knee, hem, .7)]; return form(R, p, M.trou, M.trouD, stroke(R, c.map(([x, y]) => [x + .02, y]), .5, mix(M.trouD, E.ink, .5)), { sh: .07 }); }).join("");
}
function legLog(who, R, i, hip, knee, ankle, heel, toe, planted = true) { logLeg({ owner: `${who}.${i ? "R" : "L"}`, fig: who, hip: R.T(hip), knee: R.T(knee), ankle: R.T(ankle), heel: R.T(heel), toe: R.T(toe), k: 1, headH: R.k * .7, fwd: [0, 0], planted, pelvis: R.T([0, hip[1]]) }); }

// ---------- the poses ----------
const HEAD = { josie: { front: [0, -.68], q: [.04, -.67], side: [.09, -.65], back: [0, -.66] }, brother: { front: [0, -.61], q: [.05, -.6], side: [.11, -.59], back: [0, -.59] } };
const SH = { front: [[-.44, .2], [.44, .2]], back: [[-.44, .2], [.44, .2]], q: [[-.42, .21], [.38, .19]], side: [[-.04, .24], [.08, .22]] };
export const POSES = { josie: ["sitTable", "bustFront", "standPost", "armOut", "windowBust", "blanket", "stoveBust", "backSmall", "held", "hugged", "snowSit"], brother: ["windowKneel", "windowBust", "tableBust", "armOut", "blanket", "stove", "onArm", "backSmall", "chestHeld", "doorTiny", "laughPot"] };
function body(who, pose, st) {
  if (!POSES[who].includes(pose)) throw new Error(`wen-kids: ${who} has no pose "${pose}" (have ${POSES[who].join(", ")})`);
  const jo = who === "josie", k = st.k, f = st.flip ? -1 : 1, t = st.t ?? 0, u = ease(st.u ?? 0), tall = clamp(st.tall ?? 0), fl = jo ? 4.32 + .42 * tall : 4.0, hemY = jo ? 1.38 : 1.34, cm = k / (jo ? 24 : 23);
  let view = "front", base = 0, h = 2.4, near = {}, far = {}, yaw = 0, roll = 0, pitch = 0, dH = [0, 0], lean = st.lean ?? 0, low = null, under = null, ex = {}, bySt = {}, order = "";
  const A = (W, l, o) => ({ W, l, ...o }), G = (grip, l, o) => ({ grip, l, ...o });
  const stand = (vw) => (R) => {   // legs, then skirt or trousers; y counted from the neck
    let s = ""; const cx = jo ? .19 : .24;
    if (jo) { for (const [i, x] of [[0, -cx], [1, cx]]) { s += sock(R, [x, 3.2], [x, fl - .26]) + (vw === "side" ? "" : shoeF(R, x, fl, vw === "back" ? .92 : 1)); legLog(who, R, i, [x, 1.5], [x, 2.9], [x, fl - .3], [x, fl], [x, fl]); } return s + skirt(R, 1.26, 3.5 + .1 * tall, .41, .74); }
    for (const [i, x] of [[0, -cx], [1, cx]]) { s += sock(R, [x * 1.05, 3.1], [x * 1.05, fl - .26]) + shoeF(R, x * 1.08, fl, vw === "back" ? .92 : 1.05); legLog(who, R, i, [x, 1.35], [x, 2.5], [x, fl - .3], [x, fl], [x, fl]); }
    return s + trousers(R, [{ hip: [-.2, 1.2], knee: [-.235, 2.45], hem: [-.25, 3.3], w: [.27, .235, .215] }, { hip: [.2, 1.2], knee: [.235, 2.45], hem: [.25, 3.3], w: [.27, .235, .215] }]) + form(R, R.P([[-.46, 1.18, 1], [.46, 1.18, 1], [.47, 1.42], [.2, 1.62], [0, 1.78], [-.2, 1.62], [-.47, 1.42]]), M.trou, null, stroke(R, [[0, 1.2], [.015, 1.5], [0, 1.85]], .5), { ink: 0, rim: 0 }) + ink(crv(R.P([[-.46, 1.2], [-.475, 1.42]]), false), R.lw) + ink(crv(R.P([[.46, 1.2], [.475, 1.42]]), false), R.lw);
  };
  const potAt = (b, ang = 0) => { ex.pot = { p: b, ang }; }, potG = ([x, y]) => { const { p, ang } = ex.pot, c = Math.cos(ang * D), s = Math.sin(ang * D); return [p[0] + x * c - y * s, p[1] + x * s + y * c]; };
  const sm3 = Math.sin(TAU * t / 3.5 + (st.seed ?? 1));
  switch (pose) {
    case "sitTable": view = "q"; yaw = 35; h = 1.5; near = G([.12, .72], null, { E: [-.63, 1.0], pose: "holdSpoon", ang: -28, top: 1 }); far = A([.4, 1.16], null, { E: [.66, .86], pose: "flat", ang: 168, bend: -1, side: -1 }); ex.table = 1.3; ex.spoonAng = 20;
      under = (R) => { let s = ""; for (const [i, x] of [[0, -.18], [1, .22]]) { s += sock(R, [x, 2.5], [x + .01, 3.12], .14, .13) + shoeF(R, x + .02, 3.42, 1.12); legLog(who, R, i, [x, 1.6], [x, 2.1], [x, 3.1], [x, 3.42], [x, 3.42]); } return s + form(R, R.P([[-.46, 1.1, 1], [-.54, 1.9], [-.56, 2.62, 1], [-.2, 2.74], [.2, 2.76], [.74, 2.64, 1], [.66, 1.95], [.46, 1.1, 1]]), M.skirt, M.skirtD, [-.34, -.12, .1, .32, .52].map((x, i) => [0, 1, 2, 3].map((j) => stroke(R, [[x * (1 + j * .03), 1.5 + j * .32 + .06 * hash(i)], [x * (1.03 + j * .03), 1.74 + j * .32 + .06 * hash(i)]], .55, mix(M.skirtD, E.ink, .5))).join("")).join("")); }; break;
    case "bustFront": { yaw = 0; ex.table = 1.32; const v = over(st.u ?? 0), hd = HEAD.josie.front, m = st.mouth ? null : [hd[0] - .02, hd[1] + .34], tip = L2([.12, 1.08], m ?? [0, -.34], v), arcy = -.12 * Math.sin(Math.PI * v), a = lerp(38, -4, v); ex.spoonAng = a; tip[0] -= .1 * Math.sin(Math.PI * v); near = G([tip[0] - Math.cos(a * D) * .43, tip[1] + arcy - Math.sin(a * D) * .43], null, { E: L2([-.7, .98], [-.84, .82], v), pose: "holdSpoon", ang: lerp(-20, -52, v), top: 1 }); if (st.mouth) ex.mouthV = v; far = A([.36, 1.18], null, { E: [.68, .86], pose: "flat", ang: 172, bend: -1, side: -1 }); break; }
    case "standPost": base = fl; h = hemY; low = stand("front"); near = A([-.57, 1.6], null, { E: [-.6, .92], pose: "rest", ang: 88 }); far = A([.57, 1.6], null, { E: [.6, .92], pose: "rest", ang: 92, bend: -1, side: -1 }); break;
    case "armOut": view = "front"; yaw = 22; near = A([-.6, 1.55], null, { E: [-.62, .9], pose: "rest", rel: 0 }); far = A([1.4, 1.04], null, { E: [.92, .7], pose: "rest", bend: 1, side: -1, rel: 12 }); break;
    case "windowBust": near = A([-.36, 1.08], null, { E: [-.82, .78], pose: "flat", ang: 8 }); far = A([.36, 1.08], null, { E: [.82, .78], pose: "flat", ang: 172, bend: -1, side: -1 }); ex.sill = 1.18; pitch = -4; break;
    case "blanket": view = "q"; yaw = 58; roll = 27; dH = [.16, .1]; near = { hide: true }; far = A([.42, .62], [.6, .5], { hide: 1, pose: "rest", ang: -72, bend: -1, side: -1 }); bySt.breath = .7; break;
    case "stoveBust": view = "q"; yaw = 30; { const act = st.act ?? "drop";
      if (act === "drop") { const v = ease((st.u ?? 0) / .6), o = ease(((st.u ?? 0) - .68) / .14); near = G(L2([.02, .72], [.72, .5], v), null, { E: L2([-.64, .94], [-.2, .9], v), pose: "holdSpoon", to: "open", u: o, ang: lerp(-20, 14, v), top: 1 }); far = A([.52, 1.45], null, { E: [.58, .84], pose: "rest", ang: 100, bend: -1, side: -1 }); ex.candle = 1; ex.letGo = o; }
      else if (act === "press") { const d = .06 * u; near = G([.18, .98 + d], null, { E: [-.6, .74 + d * .5], pose: "onLid", ang: 42, top: 1 }); far = G([.52, .98 + d], null, { E: [.86, .66 + d * .5], pose: "onLid", ang: 138, bend: -1, side: -1, top: 1 }); ex.lid = [.35, 1.0 + d]; lean += 5 + 3 * u; pitch = 12; }
      else { potAt([.2, 1.42]); near = G([.3, 1.2], null, { E: [-.66, .96], pose: "holdPot", ang: 8, top: 1 }); far = G([.3, .95], null, { E: [.8, .84], pose: "holdPot", ang: 176, bend: -1, side: -1, top: 1 }); pitch = 8; roll = 6; } } break;
    case "backSmall": view = "back"; yaw = 180; base = fl; h = hemY; low = stand("back"); if (jo) { near = A([-.57, 1.55], null, { E: [-.6, .9], pose: "rest", ang: 95, side: -1 }); far = G([1.32, .6], null, { E: [.68, .84], pose: "holdPot", ang: 8, bend: 1, side: 1, top: 1 }); } else { far = A([.58, 1.5], null, { E: [.62, .88], pose: "rest", ang: 85, bend: -1, side: 1 }); near = G([-1.24, 1.06], null, { E: [-.6, .86], pose: "holdPot", ang: 176, bend: -1, side: -1, top: 1 }); } break;
    case "held": { view = "q"; yaw = 35; base = 1.32; h = hemY; const li = ease(st.lid ?? 0), po = ease(st.pour ?? 0); lean += 4 + 6 * po; potAt(L2([.2, 1.16], [.86, .74], po), 88 * po);
      const kn = potG([0, -.8]), lp = L2(kn, [-.06, .1], li); near = G(li > 0 || st.lidOn ? L2(potG([-.34, -.34]), lp, st.lidOn ? 1 : ease((st.lid ?? 0) * 4)) : potG([-.34, -.34]), null, { E: L2([-.8, .92], [-.74, .84], li), pose: "holdPot", to: "onLid", u: ease((st.lid ?? 0) * 4) * (1 - po), ang: lerp(14, 12, li * (1 - po)), top: 1 });
      if (po > 0) near = G(L2(lerp(0, 1, li) ? L2(lp, potG([-.46, -.45]), ease(po * 2.5)) : potG([-.34, -.34]), potG([-.46, -.45]), po), null, { E: L2([-.78, .88], [.3, .66], po), pose: "holdPot", to: "onLid", u: (1 - ease(po * 2.5)) * li, ang: lerp(lerp(14, 12, li), 34, po), top: 1 }); const fall = clamp((st.pour ?? 0) * 1.6) ** 2; if (fall < .98) { ex.lid = [lp[0] - .7 * fall, lp[1] + 6 * fall]; ex.lidAng = -26 * li - 160 * fall; }
      far = G(potG(L2([.2, -.2], [.5, -.3], po)), null, { E: L2([.98, .68], [.62, 1.06], po), pose: "holdPot", to: "holdUnder", u: po, ang: lerp(168, 40, ease(po * 2)), bend: -1, side: -1, top: 1 });
      low = (R) => { const g = (st.sway ?? 0) * 9; let s = ""; for (const [i, x, y] of [[0, -.17, 0], [1, .2, -.07]]) { const a = [x, 3.1], b = [x + .04, 3.92 + y]; s += sock(R, a, b) + shoeS(R, [b[0] + .03, b[1] + .08], 34 + g + 4 * Math.sin(TAU * t / 2.7 + i), .95); legLog(who, R, i, [x, 1.5], [x, 2.8], b, [b[0], b[1] + .3], [b[0] + .25, b[1] + .42], false); } return s + skirt(R, 1.26, 3.4, .4, .62); }; break; }
    case "hugged": view = "side"; yaw = 62; roll = 16; pitch = 6; dH = [.14, .05]; base = fl; h = hemY; lean += 7; near = G([1.12, -.08], null, { E: [.56, .4], pose: "holdPot", ang: 24, bend: 1, top: 1 }); far = G([1.16, -.34], null, { E: [.62, .1], pose: "holdPot", ang: 10, bend: 1, root: "closed" });
      low = (R) => { let s = ""; for (const [i, x] of [[1, .14], [0, -.06]]) { s += sock(R, [x, 3.1], [x, fl - .34]) + shoeS(R, [x + .02, fl - .25], 0); legLog(who, R, i, [x, 1.5], [x, 2.9], [x, fl - .3], [x - .15, fl], [x + .4, fl]); } return s + skirt(R, 1.26, 3.44, .3, .55, { cx: .0 }); }; break;
    case "snowSit": view = "q"; yaw = 35; base = 1.52; h = hemY; pitch = -6; potAt([.36, 1.28]); near = G([.46, 1.06], null, { E: [-.62, .92], pose: "holdPot", ang: 8, top: 1 }); far = G([.42, .84], null, { E: [1.06, .66], pose: "holdPot", ang: 176, bend: -1, side: -1, top: 1 });
      low = (R) => { let s = ""; for (const [i, y] of [[1, -.05], [0, .06]]) { s += sock(R, [.95, 1.26 + y], [1.55, 1.3 + y], .13, .125) + shoeS(R, [1.62, 1.28 + y], -68, .95); legLog(who, R, i, [0, 1.3], [.7, 1.1], [1.55, 1.3 + y], [1.6, 1.5], [1.7, 1.0], false); } return s + form(R, R.P([[-.44, 1.2, 1], [-.6, 1.4], [-.62, 1.52, 1], [0, 1.58], [.7, 1.56], [1.16, 1.5, 1], [1.12, 1.2], [.84, 1.02], [.42, 1.12, 1]]), M.skirt, M.skirtD, [[-.2, 1.3], [.1, 1.3], [.4, 1.24], [.66, 1.16], [.9, 1.14]].map(([x, y], i) => stroke(R, [[x, y], [x + .05 + .02 * i, y + .15], [x + .09 + .03 * i, 1.54]], .55, mix(M.skirtD, E.ink, .5))).join("")); }; break;
    // ---- the brother
    case "windowKneel": view = "side"; yaw = 72; pitch = -4; base = 2.32; h = hemY; near = G([1.62, -.26], null, { E: [.62, .46], pose: "point", ang: -16, bend: 1, top: 1 }); far = A([.5, 1.3], null, { E: [.3, .86], pose: "flat", ang: 0, bend: 1, root: "closed" });
      low = (R) => { const F1 = (dx, i) => { const an = [-.86 + dx, 2.14]; legLog(who, R, i, [dx, 1.22], [.2 + dx, 2.12], an, [-1.0 + dx, 2.0], [-1.05 + dx, 2.3], false); return shoeS(R, [an[0] - .1, an[1] - .02], 78, 1, -1) + sock(R, [-.55 + dx, 2.14], [-.9 + dx, 2.14], .13, .12) + form(R, R.P([[.36 + dx, 1.98], [.4 + dx, 2.2], [.2 + dx, 2.32], [-.3 + dx, 2.32], [-.66 + dx, 2.3, 1], [-.64 + dx, 1.98, 1], [-.25 + dx, 1.94], [0 + dx, 1.8]]), M.trou, M.trouD) + form(R, R.P([[-.34 + dx, 1.2, 1], [.3 + dx, 1.2, 1], [.42 + dx, 1.7], [.42 + dx, 2.1], [.24 + dx, 2.26], [-.02 + dx, 2.1], [-.24 + dx, 1.85], [-.38 + dx, 1.5]]), M.trou, M.trouD, stroke(R, [[.3 + dx, 2.0], [.12 + dx, 1.94], [-.04 + dx, 2.0]], .5)); }; return F1(.14, 1) + F1(0, 0); }; break;
    case "tableBust": view = "q"; yaw = 35; near = G(L2([-.18, 1.12], [-.42, 1.2], u), null, { E: [-.9, .68], pose: "flat", ang: lerp(38, 62, u), top: 1 }); ex.bowlHand = 1; far = G([.86, .34], null, { E: [.38, 1.0], pose: "grabSleeve", ang: -48, bend: -1, side: 1, top: 1 }); break;
    case "stove": { base = fl; h = hemY; low = stand("front"); const w = over(st.u ?? 0); near = G([-.6, .1 - .05 * w], null, { E: [-.74, .82], pose: "fist", to: "open", u: clamp(w, 0, 1), ang: -82, top: 1 }); far = A([.58, 1.5], null, { E: [.62, .88], pose: "rest", ang: 92, bend: -1, side: -1 }); break; }
    case "onArm": view = "q"; yaw = 40; roll = 14; lean += 7; near = G([.72, .66], null, { E: [-.02, .98], pose: "grabSleeve", ang: -10, top: 1 }); far = G([.76, .36], null, { E: [.44, .94], pose: "grabSleeve", ang: -24, bend: 1, side: 1, top: 1 }); break;
    case "chestHeld": base = fl; h = hemY; low = stand("front"); near = G([-.2, .76], null, { E: [-.86, .84], pose: "holdPot", ang: 6, top: 1 }); far = G([.2, .76], null, { E: [.86, .84], pose: "holdPot", ang: 174, bend: -1, side: -1, top: 1 }); pitch = -8; break;
    case "doorTiny": base = fl; h = hemY; low = stand("front"); near = A([-.58, 1.5], null, { E: [-.62, .88], pose: "rest", ang: 88 }); far = A([.58, 1.5], null, { E: [.62, .88], pose: "rest", ang: 92, bend: -1, side: -1 }); pitch = -14; break;
    case "laughPot": { base = fl; h = hemY; low = stand("front"); yaw = 25; lean += -2 - u; pitch = -8; roll = -5;   // the empty pot stands upright in front of his belly, one hand round each ear, elbows down at his sides
      potAt([.02, lerp(1.86, 1.74, over(st.u ?? 0)) - .1 * (st.raise ?? 0)], 1.6 * Math.sin(t * 3.4) * u); near = G(potG([-.63, -.6]), null, { E: L2([-.74, .8], [-.78, .76], u), pose: "holdPot", ang: 62, top: 1 }); far = G(potG([.63, -.6]), null, { E: L2([.74, .8], [.78, .76], u), pose: "holdPot", ang: 118, bend: -1, side: -1, top: 1 }); break; }
  }
  if (!jo && pose === "armOut") { near = A([-.6, 1.45], null, { E: [-.62, .86], pose: "rest", rel: 0 }); }
  if (pose === "blanket" && !jo) st = { ...st, flip: !st.flip };
  const st2 = { ...st, ...(st.breath === undefined ? bySt : {}) }, up = [([x, y]) => [x, y]], shift = ([x, y]) => [x, y - base];
  const R = rig(st2, [breathW(0, .5, st2), leanW(0, 1.45, 1.5, lean + .5 * Math.sin(TAU * t / 5.3 + (st.seed ?? 1))), shift]), R0 = rig(st2, [swayW(1.4, fl - 1.8, st2), shift]), RU = rig(st2, [shift]);
  near = { S: SH[view][0], bend: 1, side: 1, ...near }; far = { S: SH[view][1], bend: -1, side: view === "side" ? 1 : -1, ...far };
  const sn = { ...(st.near ?? {}) }, sf = { ...(st.far ?? {}) };
  if (ex.mouthV !== undefined && !sn.grip) { const a = ex.spoonAng * D, g0 = R.T(near.grip), g1 = [st.mouth[0] - Math.cos(a) * .43 * k * R.f, st.mouth[1] - Math.sin(a) * .43 * k]; sn.grip = L2(g0, g1, ex.mouthV ** 1.5); }
  const N = arm(R, who, near, sn, "near"), Fa = arm(R, who, far, sf, "far"), lowS = low ? low(R0) : "", tor = torso(R, who, view, h, { noHem: h > 2 }), hd = HEAD[who][view], H0 = [hd[0] + dH[0], hd[1] + dH[1]], hp = R.T(H0), rr = R.rot([0, -.3]);
  const farBack = view === "side" || (pose === "backSmall" && jo && false), pt = (p) => { const q = R.T(p); return { x: r1(q[0]), y: r1(q[1]) }; }, gN = N?.at.grip ?? R.T([-.4, 1.2]), gF = Fa?.at.grip ?? R.T([.4, 1.2]);
  const at = { headAt: { x: hp[0], y: hp[1], k, yaw: yaw * R.f, bodyYaw: (view === "back" ? 180 : view === "side" ? 80 : view === "q" ? 35 : 0) * R.f, roll: (rr + roll) * R.f, pitch }, neck: R.T([0, 0]), chest: R.T([0, .6]), lap: R.T([0, 1.5]), waist: R.T([0, 1.32]), crown: RU.T([0, hd[1] - .5]), handL: R.f > 0 ? gN : gF, handR: R.f > 0 ? gF : gN, hands: { near: N?.at, far: Fa?.at }, arm: Fa?.mid, miss: { near: N?.miss ?? 0, far: Fa?.miss ?? 0 } };
  for (const q of ["table", "sill"]) if (ex[q] !== undefined) at[q] = RU.T([0, ex[q]])[1]; at.floor = RU.T([0, base || fl])[1];
  if (ex.spoonAng !== undefined) at.spoon = { x: gN[0], y: gN[1], k: cm, ang: ex.spoonAng * R.f, flip: R.f > 0 };
  if (ex.pot) at.pot = { ...pt(ex.pot.p), k: cm, ang: (ex.pot.ang + (view === "q" && pose !== "laughPot" ? 0 : rr * .5)) * R.f };
  if (ex.lid) at.lid = { ...pt(ex.lid), k: cm, ang: (ex.lidAng ?? 0) * R.f }; if (ex.candle) { at.candle = { x: gN[0], y: gN[1], k: cm }; at.letGo = ex.letGo; } if (ex.bowlHand) at.bowlHand = gN;
  if (pose === "blanket") at.headAt.hang = 90 + 26 * R.f;
  const aN = N ? (N.arm) : "", aF = Fa ? (Fa.arm) : "", nT = near.top || sn.top, fT = far.top || sf.top; let back = "", front = "", hands = "";
  if (view === "side") back += aF + (Fa?.hand ?? ""); front = lowS + tor; if (view !== "side") { if (fT) hands += aF + Fa?.hand; else { front += aF; hands += Fa?.hand ?? ""; } }
  if (nT) hands += aN + (N?.hand ?? ""); else { front += aN; hands += N?.hand ?? ""; }
  return { back, front, hands: hands.replace(/undefined/g, ""), parts: { under: under ? under(R0) : "", lower: lowS, upper: tor + (nT ? "" : aN) + (fT ? "" : aF), low: lowS }, at };
}
export const josieBody = (pose, st) => body("josie", pose, st);
export const broBody = (pose, st) => body("brother", pose, st);
export function kid(who, pose, st, ho = {}, prop = "") {
  COLD = clamp(st.cold ?? 0); const b = body(who, pose, st); COLD = 0; const H = who === "josie" ? josieHead : broHead, a = b.at.headAt, h = H({ t: st.t ?? 0, seed: st.seed ?? 1, light: st.light, rim: st.rim, ...a, ...ho, yaw: ho.yaw ?? a.yaw + (ho.dyaw ?? 0), roll: ho.roll ?? a.roll + (ho.droll ?? 0) }), pr = typeof prop === "function" ? prop(b, h) : prop;
  return { b, h, back: h.back + b.back, front: b.front + h.front + pr + b.hands, svg: h.back + b.back + b.front + h.front + pr + b.hands };
}
// one plain wool blanket over both children in bed: folded edge at y, two soft hills
export function bedBlanket({ x0, x1, y, bottom = 1920, k, t = 0, seed = 1 }) {
  const w = x1 - x0, b = .012 * k * Math.sin(TAU * t / 3.5 + seed), lw = lineW(k), P = (u, dy) => [x0 + w * u, y + dy * k], top = [[...P(0, .16), 1], P(.1, .02 - b / k), P(.26, -.04 - b / k), P(.42, .1), P(.5, .17), P(.58, .1), P(.74, -.04 - b / k), P(.9, .02 - b / k), [...P(1, .16), 1]], R = { k, lw, lt: 1, fine: true, P: (L) => L };
  const main = [...top, [x1 + .1 * k, bottom, 1], [x0 - .1 * k, bottom, 1]], hem = [...top, ...top.slice().reverse().map(([x, yy, c]) => [x, yy + .34 * k, ...(c ? [c] : [])])];
  const fold = (u0, u1, y0, y1, bow) => brush([[x0 + w * u0, y + y0 * k], [x0 + w * (u0 + u1) / 2 + bow * k, y + (y0 + y1) / 2 * k], [x0 + w * u1, y + y1 * k]], [lw * .2, lw * .7, lw * .15], mix(M.blanketD, E.ink, .5)), H = (bottom - y) / k;
  return form(R, main, M.blanket, M.blanketD, F(crv([P(.42, .3), P(.5, .24), P(.58, .3), P(.56, H * .6), P(.62, H), P(.4, H), P(.45, H * .6)]), M.blanketD, .75) + fold(.5, .49, .5, H * .8, .04) + fold(.14, .1, .6, 1.7, .1) + fold(.86, .9, .6, 1.8, -.1) + fold(.3, .36, .6, 1.5, .12) + fold(.7, .64, .7, 1.6, -.1)) + form(R, hem, mix(M.blanket, M.sock, .25), M.blanketD, [.08, .11].map((q) => S(crv(top.map(([x, yy]) => [x, yy + (.34 - q) * k]), false), lw * .5, M.blanketD)).join(""), { sh: .04 });
}
