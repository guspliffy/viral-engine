// The Dullahan: THE BODIES of Kate (10), Tom (6) and Grandma (75), and how they hold each other (K2, 22 Dec 2026). Every part is a curve typed off key-I1 / I4 / I7 / I8.
// ============================== USAGE ==============================
//   import { person, kateBody, tomBody, granBody, earPair, pushPair, underPair, clingPair, hugPair, walkRoot } from "./folklore/cast/dul-bodies.mjs";   DU.resetIds(); DU.mood() FIRST in every frame
//   p = person("kate" | "tom" | "gran", pose, st, head)  ->  { svg (head + body in the right order), b, h, at }      head = K1's options { expr, look, talk, blink, light, hair ... }; turn / tip = deg ADDED to the pose's own yaw / roll, yaw / roll = replace it
//   or by hand: b = kateBody(pose, st) | tomBody | granBody -> { back, front, hands, at, parts }; order head.back, b.back, b.front, head.front, b.hands; at.headAt goes into the head (its k already has the person's size)
//   at (screen px) = headAt, neck, chest, shoulder, shoulderFar, back, lap, handL / handR (grip points, screen left / right), handNear / handFar ({ wrist, tip, grip }), miss { near, far } px a grip fell short of its target
//   st = { x, y, k (px per grown hh, the same k for everybody in a picture), flip (faces screen left), t, seed, lean deg (+ = forward), breath (1), chest 0..1 (filled with air), sh 0..1 (shoulders up), twist -1..1, sway -1..1 (hems), light { from: 1 | -1, col, a, cold } (a hand-cut light side), near, far }
//     x, y = the floor under the figure; the BASE OF THE NECK for bust, front, backBust (and st.bust: true for stand / button); the mattress for bed; the saddle for ride
//     near / far = what an arm does (near = closer to the camera; in front and back views the one on screen LEFT): { grip: [x, y] (the hand's grip point lands there) | wrist: [x, y], pose, to, u (blend), ang deg, side 1 | -1, bend 1 | -1 (elbow side, fix it per shot), layer "front" | "top" (over the head) | "split" (hand over, sleeve under), hold: "candle" | "cup", hide }.   Left out = the pose's own arm.
//   Every 0..1 driver (u, run, push, chin ...) is LINEAR time, the body eases it, unless it says so.
// KATE  door (key-I1; candle: { flame, bend, smoke, shake } or null = empty hand; the dish sits in the near hand) | bust | front (36) | backBust (6, 27, 34) | run { phase } | push { phase, u } | cling | kneelHug { drop 0 standing .. 1 on her knees } | crawl { phase }
//       slam { u 0 throwing .. 1 palms on the leaf, bolt 0..1 (right hand goes to the bolt), door: { l, r, bolt: [x, y] px } } | under (key-I4) | wall { press 0..1 }
// TOM   bust | stand | ear { tip } | run { phase, reach 0..1 } | runBack { phase } (5B, the scene moves him) | bed { quilt 0 lap .. 1 chin; draw the bed's front board over its lower edge } | under { foot 0..1 out, curl 0..1 toes, arms: true } (at.foot) | crawl { phase } | hug { sink 0..1, lookUp 0..1 }
// GRAN  chair { rise 0..1, back 0..1, rock deg, cupDown 0..1, cupAt: [x, y], cup: { tilt, steam } | null, chair: false = the room draws the chair } (grey dress) | stand { coat 1 | 0 } | bend { u } | sill { step 0..1 } (from behind; head: yaw 145 -> 60, bodyYaw 180) | ride { blow 0..1 }
//       button { buttoned 0..6 COUNTED FROM THE LOWEST ("from the third button up" = 3 -> 6), up 0..1 (hands rise), smooth 0..1 (she smoothes the coat) } | gripWrist { at: [x, y] middle of the sleeve, u, gap hh, dir deg of the sleeve }: b.hands goes over the rider's arm
//       in the ride away: rideOff({ ..., gran: (q) => person("gran", "ride", { ...q, t, blow }, { expr: "proud" }).svg })
//   walkers: phase n..n+1 = one step; they move on by themselves: st.x = where phase 0 stood, walkRoot(phase) hh further now (Tom: walkRoot(phase, 0.8); crawl: walkRoot(phase, 0.42), Tom 0.36). Feet stand still while they carry.
// WHOLE PAIRS -> { svg, miss px, kate, tom | gran (person() results) }; kh / th / gh = head options, kate / tom / gran = st overrides. Contact stays within 1.1 px over the whole move.
//   earPair   { x, y (base of Kate's neck), k, hush 0..1 (her hand flies over her mouth), tug -1..1 }   7
//   pushPair  { x, y (floor under the chair), k, run 0..1 (two steps in from the right), push 0..1 (chair rocks back and lands) }   10
//   underPair { x, y (floor under Kate), k, foot, curl, apart 0..1 (19) }   13-19
//   clingPair { x, y (floor under Kate), k, bend 0..1, chin 0..1 }   22
//   hugPair   { x, y (floor under Kate), k, u 0..1 (0-.45 Tom runs in, then the hug closes), lookUp 0..1 }   32, 33
// Weight at k 330 without heads: 6-39 KB a body.   Proof: node dul-bodies-proof.mjs bodies-kate | bodies-tom | bodies-gran | bodies-pairs | bodies-key | bodies-motion | hands | zoom
// ===================================================================
import * as DU from "../../legend-dul-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { hand, wristFor, natural, arm, candle, cup, cloth, path, sample, tubePts, ink, taperLine, mixc, f1, lineW, skinOf, REACH } from "./dul-hands.mjs";
import * as HD from "./dul-heads.mjs";
const { M, E, clamp, lerp } = DU, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const over = (u, amt = 0.07) => { u = clamp(u); return ease(u) + amt * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)); };
const ss = (a, b, v) => ease((v - a) / (b - a)), mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the rig: drawing units (100 = 1 hh) -> warps -> screen
function rig(U, org, st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / U, w = lineW(k);
  const W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const T = (p) => { const q = W(p); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; }, P = (L) => L.map(T);
  const rot = (p) => { const a = W(p), b = W([p[0], p[1] - U * 0.04]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; };
  const line = (L, ww = 0.6, o = {}) => taperLine(P(L), w * ww, o), fold = (L, col, op = 1) => `<path d="${path(P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  const L = st.light?.a ? st.light : null; return { k, f, s, U, w, T, P, rot, line, fold, lt: st.light?.from ?? 1, L, st };
}
const wideW = (q) => ([x, y]) => [x * q, y];
const leanW = (px, py, h, deg) => ([x, y]) => { const a = deg * D * ss(0, 1, (py - y) / h); if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; };
// Grandma from the front is OLD and small (S0, 22 Dec 2026): shoulders 12 % narrower and rounded, sunk a little toward the collar; st.old 0..1 (1)
const oldW = (st) => { const o = st.old ?? 1; return ([x, y]) => { if (!o || y > -330 || y < -520) return [x, y]; const v = ss(-330, -430, y), a = Math.abs(x); return [x * (1 - 0.12 * o * v * ss(12, 34, a)), y + 13 * o * v * ss(20, 62, a) * ss(-520, -505, y)]; }; };
const breathOf = (st) => (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1) * 1.7);
const chestW = (cx, cy, r, st, amp = 1.5) => { const b = breathOf(st) * amp + (st.chest ?? 0) * 4, sh = (st.sh ?? 0) * 7 + b, tw = (st.twist ?? 0) * 5; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.012 + tw * v, y - sh * v]; }; };
const swayW = (y0, h, st, amp = 0.7) => { const a = (st.sway ?? 0) * 0.9 + amp * Math.sin(TAU * (st.t ?? 0) / 4.1 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h) * 1.6, y]; };
// a painted form: fill, a hand-cut shadow side, what lies on it, the light side, the ink
function form(R, L, c, inside = "", o = {}) {
  const pts = o.raw ? L : R.P(L), id = DU.uid("b"), q = o.sh ?? 0.05, u = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, st = `fill="none" stroke="${E.ink}" stroke-width="${f1(o.w ?? R.w)}" stroke-linejoin="round"`, sw = R.w * 0.2;
  let s = `<defs><path id="${id}" d="${path(pts)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${mixc(c.f, c.d, o.so ?? 0.62)}"`) + `<g clip-path="url(#${id}c)">` + u(q * R.k * R.lt, -q * 0.6 * R.k, `fill="${c.f}"`) + inside;
  if (R.L && o.rim !== 0) s += `<path d="${path(pts)}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-(o.rimW ?? 0.06) * R.k * (R.L.from ?? 1))} ${f1(0.02 * R.k)})" fill="${R.L.col}" opacity="${f1(clamp(R.L.a) * 0.85 + 0.04)}"/>`;
  return s + `</g>` + (o.ink === 0 ? "" : o.open ? ink(path(pts.slice(o.open[0], o.open[1]), false), o.w ?? R.w) : u(0, 0, st) + u(sw, sw, st));
}
const skinC = () => { const s = skinOf(); return { f: s.f, d: s.s }; };
function neckForm(R, L, sh, lines) { const sk = skinC(); return `<path d="${path(R.P(L))}" fill="${sk.f}"/><path d="${path(R.P(sh))}" fill="${sk.d}" opacity=".6"/>` + lines.map((l) => ink(path(R.P(l), false), R.w)).join(""); }

// ---------- arms: d = the pose's own arm (drawing units), o = the scene's wish (screen px)
function limb(R, who, size, kind, d, o = {}) {
  o = o ?? {}; if (o.hide || d.hide) return null;
  const c = { ...d, ...o }, k = R.k, S = o.from ?? R.T(d.S), side = (c.side ?? 1) * R.f, pose = c.pose ?? "relax", l = o.l ?? (d.l ? d.l.map((v) => v / R.U) : REACH[size]), cl = cloth[kind]();
  let ang = (c.ang ?? 0) * (o.ang !== undefined ? 1 : R.f), dir = 0, A = null, W = null, want = null; const base = { k, size, side, u: c.u, to: c.to }, lim = c.bendMax ?? 48;
  for (let i = 0; i < 4; i++) {
    want = o.grip ? wristFor(pose, { ...base, grip: o.grip, ang }) : o.wrist ?? (d.G ? wristFor(pose, { ...base, grip: R.T(d.G), ang }) : R.T(d.W));
    A = arm({ from: S, to: want, root: d.R && !o.from ? (() => { const q = R.T([d.S[0] + d.R[0], d.S[1] + d.R[1]]); return [q[0] - S[0], q[1] - S[1]]; })() : null, pit: c.pit, face: d.N && R.f, bend: (o.bend ?? d.bend ?? 1) * (o.bend !== undefined ? 1 : R.f), k, size, l, cloth: cl, kind, lt: R.lt, light: c.light === false ? null : R.L, patch: c.patch, owner: i === 3 && who, elbow: o.elbow ?? (d.E && !o.grip && !o.wrist ? R.T(d.E) : null), holding: !!c.hold, fore: c.fore ?? (Math.min(1, (l[0] + l[1]) / (REACH[size][0] + REACH[size][1])) > 0.98 ? 1 : 0.9), lw: R.w });
    W = A.wrist; dir = A.dir; if (i === 3) break;
    let e = dir - natural(pose, { side, to: c.to, u: c.u }) - ang; e = ((e + 540) % 360 + 360) % 360 - 180; ang += Math.abs(e) > lim ? e - Math.sign(e) * lim : c.follow ? e : 0;
  }
  const ho = { ...base, x: W[0], y: W[1], ang, fdir: dir, owner: who, holds: c.hold, touch: c.touch, cover: c.cover, w: R.w, lt: R.lt };
  let h = hand(pose, { ...ho, owner: null }), held = "";
  if (c.hold === "candle") held = candle(h.at.grip[0] - 0.04 * k * R.f, h.at.grip[1], k, { side: R.f, ...c.candle, t: R.st.t }); else if (c.hold === "cup") held = cup(h.at.grip[0] + 0.14 * k * side, h.at.grip[1] + 0.13 * k, k, { side: R.f, t: R.st.t, ...c.cup });
  h = hand(pose, { ...ho, held, noStub: c.layer === "fist" });
  const id = DU.uid("s"), sl = `<g id="${id}">${A.svg}</g>`, cr = `<clipPath id="${id}c"><circle cx="${f1(W[0])}" cy="${f1(W[1])}" r="${f1(0.2 * k)}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}"/></g>`;
  const layer = c.layer ?? "front";
  return { svg: h.svg + sl, sleeve: sl, handOnly: h.svg + cr, low: layer === "top" ? "" : layer === "split" || layer === "fist" ? sl : h.svg + sl, top: layer === "top" ? h.svg + sl : layer === "split" ? h.svg + cr : layer === "fist" ? h.svg : "", at: h.at, elbow: A.elbow, dir, miss: Math.hypot(W[0] - want[0], W[1] - want[1]) };
}
// near = the arm closer to the camera (front and back views: the one on screen left), far = the other
function out(R, { back = "", mid: m = "", front = "", near, far, farIn = "back", tail = "", at }) {
  const L = R.f > 0 ? [near, far] : [far, near]; const A = { ...at, handNear: near?.at, handFar: far?.at, handL: L[0]?.at.grip, handR: L[1]?.at.grip, miss: { near: near?.miss ?? 0, far: far?.miss ?? 0 } };
  return { back: back + (farIn === "back" ? far?.low ?? "" : ""), front: m + (farIn === "front" ? far?.low ?? "" : "") + front + (near?.low ?? "") + tail, hands: (far?.top ?? "") + (near?.top ?? ""), handsUnder: "", at: A, parts: { near, far, back, body: m + front } };
}
const headOf = (R, p, size, yaw, o = {}) => { const q = R.T(p); return { x: q[0], y: q[1], k: R.k * size, yaw: yaw * R.f, roll: R.rot(p) * 0.6 * R.f + (o.roll ?? 0) * R.f, pitch: o.pitch ?? 0 }; };

// ---------- walking: two feet that stay where they stand; phase n..n+1 = one foot swings from one stride behind to one ahead
export const STRIDE = 1.1;
export const walkRoot = (phase, s = STRIDE) => Math.max(0, phase) * s;
function gait(phase, s = STRIDE) {
  const p = Math.max(0, phase), i = Math.floor(p + 1e-9), u = Math.max(0, p - i), R0 = walkRoot(p, s), stand = (foot, n) => { let x = foot === 0 ? -s / 2 : s / 2; for (let m = 0; m < n; m++) if (m % 2 === foot) x += 2 * s; return x; };
  return [0, 1].map((foot) => { const sw = i % 2 === foot && u > 0, a = stand(foot, i), b = sw ? a + 2 * s * ease(clamp(u * 1.08)) : a; return { x: b - R0, lift: sw ? 0.24 * Math.sin(Math.PI * clamp(u * 1.08)) : 0, swing: sw, u: sw ? u : 0 }; });
}
const FOOT = [[-9, -8], [-10.5, 5], [-9, 16], [-3, 20], [14, 19], [30, 20], [38, 18], [40, 13], [36, 7.5], [23, 2], [11, -6], [8, -14]], TOES = [[[35, 9], [32.5, 14]], [[30, 7], [28, 12]]];
// one leg: shin + bare foot in one outline. a = ankle (drawing units), kn = where the shin comes from, pitch + = heel up
function leg(R, a, kn, pitch, o = {}) {
  const z = o.z ?? 1, c = Math.cos(pitch * D), s = Math.sin(pitch * D), q = ([x, y]) => [a[0] + (x * c - y * s) * z, a[1] + (x * s + y * c) * z], F = R.P((o.shape ?? FOOT).map(q)), C = R.P([kn, mid(kn, a), a]), r = 9 * z * R.s * (R.U / 100), sh = path(tubePts(C, () => r, { tip: true })), sk = skinC(), l = `stroke="${E.ink}" stroke-width="${f1(R.w * 2)}" stroke-linejoin="round" fill="${E.ink}"`, id = DU.uid("f"), d = path(F);
  let v = `<path d="${sh}" ${l}/><path d="${d}" ${l}/><path d="${sh}" fill="${sk.f}"/><path d="${d}" fill="${sk.f}"/><clipPath id="${id}"><path d="${d}${sh}"/></clipPath><g clip-path="url(#${id})"><path d="${path(tubePts(C, () => r, { tip: true }).map(([x, y]) => [x - r * 1.35 * R.lt, y]))}" fill="${sk.d}" opacity=".7"/>` + R.fold([[-14, 13], [10, 15], [42, 16], [42, 26], [-14, 26]].map(q), sk.d, 0.6) + (R.L ? `<path d="${path(F)}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.05 * R.k * (R.L.from ?? 1))} ${f1(0.03 * R.k)})" fill="${R.L.col}" opacity="${f1(R.L.a * 0.8)}"/>` : "") + `</g>`;
  for (const t of o.toes ?? TOES) v += R.line(t.map(q), 0.5, { a: 0, b: 0.6 }); return v;
}
const FRONTFOOT = (s) => ({ shape: [[-9, -8], [9, -8], [12 + s, 4], [15 + s * 3, 13], [10 + s * 4, 20], [-8 + s * 4, 20], [-15 + s * 3, 13], [-12 + s, 4]], toes: [-6, 0, 6].map((x) => [[x + s * 4, 19], [x + s * 4, 13]]) });
const HEELFOOT = { shape: [[-8, -8], [8, -8], [10, 6], [12, 16], [4, 20], [-4, 20], [-12, 16], [-10, 6]], toes: [] };
function legs34(R, who, g, o) {   // under a skirt, walking or standing (g = null)
  const z = o.z ?? 1, st = g ?? [{ x: -0.1, lift: 0 }, { x: 0.12, lift: 0 }], floor = o.floor ?? 0; let s = "";
  for (const i of [1, 0]) { const f = st[i], x = f.x * 100, pitch = f.swing ? 46 * (1 - ease(f.u * 1.15)) - 8 * Math.sin(Math.PI * clamp((f.u - 0.5) / 0.5)) : g ? 40 * ease(clamp((-f.x + 0.05) / 0.62)) : 0, a = [x - 10 * z + (pitch > 0 ? Math.sin(pitch * D) * 14 : 0), floor - 20 * z - f.lift * 100 - (pitch > 0 ? Math.sin(pitch * D) * 24 * z : 0)], hip = [o.hip ?? 0, o.hipY ?? -215], kn = [(hip[0] + a[0]) / 2 + 12 + (f.swing ? 20 * Math.sin(Math.PI * f.u) : 0), (hip[1] + a[1]) / 2];
    s += leg(R, a, [lerp(a[0], kn[0], 0.75), lerp(a[1], kn[1], 0.75)], pitch, { z });
    const c = Math.cos(pitch * D), sn = Math.sin(pitch * D), P = (x2, y2) => R.T([a[0] + (x2 * c - y2 * sn) * z, a[1] + (x2 * sn + y2 * c) * z]); logLeg({ owner: `${who}.${i ? "far" : "near"}`, fig: who, hip: R.T(hip), knee: R.T(kn), ankle: R.T(a), heel: P(-9, 18), toe: P(39, 18), k: 1, headH: R.k * (o.headH ?? 0.66), fwd: [R.f * 0.8, 0], planted: !f.swing && pitch < 12, pelvis: R.T(hip), fore: 0.9 }); }
  return s;
}

// ---------- the apron's border (key-I1): a line of dots, blue sprigs under it
function border(R, A, B, n, o = {}) {
  const u = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(u[0], u[1]) || 1, e = [u[0] / l, u[1] / l], v = [-e[1], e[0]], z = o.z ?? 1, col = o.col ?? M.apronPat, sag = o.sag ?? 0, at = (s, x, y) => { const p = mid(A, B, s), y2 = y + sag * 4 * s * (1 - s); return [p[0] + e[0] * x + v[0] * y2, p[1] + e[1] * x + v[1] * y2]; }; let d = "", dots = "";
  const LF = o.leaf ?? 1.3, leaf = (s, x, y, a, L, w) => { const c = Math.cos(a * D), q = Math.sin(a * D), T = (p, r) => at(s, x + (p * c - r * q) * z, y + (p * q + r * c) * z); return path(R.P([[...T(0, 0), 1], T(L * 0.45, -w), [...T(L, 0), 1], T(L * 0.45, w)])); };
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; d += leaf(s, 0, 0, -90, 9 * LF, 2.5 * LF) + leaf(s, -1.5, 1, -154, 8.4 * LF, 2.4 * LF) + leaf(s, 1.5, 1, -26, 8.4 * LF, 2.4 * LF); }
  for (let i = 0; i < n * 2; i++) { const s = (i + 0.5) / (n * 2), p = R.T(at(s, 0, -17.5 * z)); dots += `M${f1(p[0])} ${f1(p[1])}h.1`; }
  return `<path d="${d}" fill="${col}"/><path d="${dots}" stroke="${o.dot ?? col}" stroke-width="${f1(3.4 * z * R.s)}" stroke-linecap="round"/>`;
}
const bowShape = (R, x, y, z = 1, sw = 0) => { const c = cloth.apron(), q = (L) => L.map((p) => [x + p[0] * z + sw * Math.max(0, p[1]) * 0.02, y + p[1] * z, p[2]]); return form(R, q([[-2, 2], [-14, 26], [-22, 62, 1], [-10, 66], [-1, 64, 1], [2, 30], [4, 4]]), c, R.line(q([[-1, 6], [-8, 34], [-11, 60]]), 0.4, { col: c.d })) + form(R, q([[0, 2], [-10, -9], [-23, -10], [-26, 0], [-20, 9], [-8, 7]]), c, R.line(q([[-2, 1], [-12, 0], [-18, -1]]), 0.5)) + form(R, q([[-4, -4], [3, -6], [6, 1], [3, 7], [-4, 6]]), c); };

// =====================================================================================================================================
// KATE (floor 0, waist -262, collar -386, head centre -450)
// =====================================================================================================================================
const HK = 0.98;
function kateTorso34(R) {
  const c = cloth.dress(), neck = neckForm(R, [[-11, -424], [-11, -400], [-17, -386], [0, -374], [15, -386], [11, -400], [12, -424]], [[-14, -428], [16, -428], [13, -402], [4, -392], [-8, -400]], [[[-11, -414], [-11, -400], [-17, -387]], [[11, -404], [11, -399], [15, -387]]]);
  const bod = form(R, [[-15, -391], [-27, -382], [-38, -364], [-42, -336], [-41, -300], [-36, -262], [-34, -250], [0, -244], [31, -250], [33, -266], [37, -296], [36, -328], [29, -357], [19, -382], [12, -391], [0, -381]], c, R.fold([[30, -350], [18, -320], [16, -285], [22, -250], [44, -250], [44, -340]], c.d, 0.45) + R.fold([[-20, -345], [-6, -320], [-2, -280], [-10, -250], [-44, -250], [-40, -330]], c.d, 0.35) + R.line([[6, -372], [10, -330], [8, -290], [9, -262]], 0.45, { col: mixc(c.d, E.ink, 0.35) }), { sh: 0.04 });
  const col = form(R, [[-19, -394], [-2, -382], [15, -393], [18, -385], [0, -371], [-23, -385]], { f: mixc(c.f, c.l, 0.35), d: c.d }, "", { w: R.w * 0.8 });
  return neck + bod + col;
}
// the skirt over two feet, apron, band, bow. hB / hF = hem x behind / in front
function kateSkirt34(R, hB = -61, hF = 58, o = {}) {
  const c = cloth.dress(), a = cloth.apron(), hy = o.hy ?? -58, wx = o.wx ?? 0, m = (x, y) => [lerp(x, x < 0 ? hB : hF, y), 0], kF = o.knee ?? 0;
  const sk = [[-35 + wx, -266], [-46 + wx, -215], [lerp(-46, hB, 0.6), -140], [hB, hy - 4, 1], [lerp(hB, hF, 0.3), hy + 6], [lerp(hB, hF, 0.7), hy + 7], [hF, hy - 2, 1], [lerp(42, hF, 0.6) + kF, -140], [42 + wx + kF * 0.6, -215], [32 + wx, -266]];
  const fA = lerp(hB, hF, 0.36), s = form(R, sk, c, [[-0.02, 0.17], [0.2, 0.3]].map(([p, q]) => R.fold([[-24 + wx, -250], [lerp(hB, hF, p + 0.05), -150], [lerp(hB, hF, p), hy + 14], [lerp(hB, hF, q), hy + 14], [lerp(hB, hF, q) - 2, -150], [-18 + wx, -250]], c.d, 0.85)).join("") + R.fold([[hB - 4, hy - 14], [lerp(hB, hF, 0.3), hy - 5], [lerp(hB, hF, 0.7), hy - 4], [hF + 4, hy - 12], [hF + 4, hy + 16], [hB - 4, hy + 16]], c.d, 0.55) + R.line([[lerp(hB, hF, 0.86), -98], [lerp(hB, hF, 0.88), hy + 4]], 0.5));
  const ap = form(R, [[-13 + wx, -268], [32 + wx, -268], [42.5 + wx + kF * 0.6, -215], [lerp(42, hF, 0.6) + kF, -146], [hF - 3, -103, 1], [lerp(fA, hF, 0.5), -94], [fA, -97, 1], [lerp(-18, fA, 0.6) + wx * 0.4, -170], [-16 + wx, -220]], a, R.fold([[4 + wx, -260], [lerp(fA, hF, 0.32), -170], [lerp(fA, hF, 0.28), -90], [lerp(fA, hF, 0.42), -90], [lerp(fA, hF, 0.44), -170], [10 + wx, -260]], a.d, 0.4) + R.line([[20 + wx, -258], [lerp(fA, hF, 0.66), -190], [lerp(fA, hF, 0.7), -132]], 0.4, { col: a.d }) + border(R, [fA + 2, -106], [hF - 5, -110], 3, { sag: 4 }), { sh: 0.035 });
  return s + bowShape(R, -33 + wx, -258, 1, o.sw ?? 0) + ap + form(R, [[-37 + wx, -272], [0 + wx, -264], [33 + wx, -272], [34 + wx, -260], [0 + wx, -251], [-37 + wx, -259]], a, "", { sh: 0.02 });
}
const K34 = { near: { S: [-19, -352], R: [-5, -15], N: 1, W: [-28, -219], bend: 1, pose: "relax", ang: 84 }, far: { S: [22, -350], R: [-14, -8], W: [36, -226], bend: 1, pose: "relax", ang: 78 } };
const at34 = (R, o = {}) => ({ neck: R.T([0, -386]), chest: R.T([10, -330]), shoulder: R.T([-20, -362]), shoulderFar: R.T([26, -356]), back: R.T([-38, -320]), side: R.T([-14, -298]), sleeve: R.T([-30, -318]), lap: R.T([30, -240]), headAt: headOf(R, o.head ?? [7, -450], HK, o.yaw ?? 40, o) });
// from the front (key-I7 turned round) and from behind
function kateFront(R, back) {
  const c = cloth.dress(), neck = neckForm(R, [[-12, -424], [-12, -400], [-20, -386], [0, -372], [20, -386], [12, -400], [12, -424]], [[-15, -428], [15, -428], [13, -402], [0, -390], [-13, -402]], [[[-12, -412], [-12, -400], [-20, -387]], [[12, -412], [12, -400], [20, -387]]]);
  const bod = form(R, [[-18, -391], [-33, -383], [-46, -368], [-50, -342], [-44, -300], [-36, -262], [-36, -250], [0, -245], [36, -250], [36, -262], [44, -300], [50, -342], [46, -368], [33, -383], [18, -391], [0, back ? -388 : -380]], c, R.fold([[-50, -340], [-26, -320], [-20, -250], [-50, -250]], c.d, 0.4) + R.fold([[50, -340], [30, -320], [24, -250], [50, -250]], c.d, 0.5) + (back ? R.line([[0, -382], [1, -330], [0, -270]], 0.5, { col: mixc(c.d, E.ink, 0.35) }) + [-1, 1].map((s) => R.line([[s * 30, -372], [s * 26, -320], [s * 18, -272]], 0.4, { col: mixc(c.d, E.ink, 0.2) })).join("") : R.line([[0, -370], [1, -320], [0, -268]], 0.5, { col: mixc(c.d, E.ink, 0.35) })), { sh: 0.035 });
  return neck + bod + form(R, back ? [[-21, -394], [0, -390], [21, -394], [22, -383], [0, -377], [-22, -383]] : [[-21, -394], [-8, -386], [0, -379], [8, -386], [21, -394], [24, -384], [10, -374], [0, -369], [-10, -374], [-24, -384]], { f: mixc(c.f, c.l, 0.35), d: c.d }, "", { w: R.w * 0.8 });
}
function kateSkirtF(R, back, o = {}) {
  const c = cloth.dress(), a = cloth.apron(), s = form(R, [[-36, -266], [-47, -215], [-57, -140], [-66, -60, 1], [-30, -51], [30, -51], [66, -60, 1], [57, -140], [47, -215], [36, -266]], c, [-44, 38].map((x) => R.fold([[x * 0.5, -250], [x * 0.95, -150], [x * 1.05, -44], [x * 1.05 + 12, -44], [x * 0.95 + 9, -150], [x * 0.5 + 4, -250]], c.d, 0.6)).join("") + (back ? R.fold([[-6, -250], [-10, -140], [-12, -40], [10, -40], [6, -140], [4, -250]], c.d, 0.6) : "") + R.fold([[-70, -72], [0, -60], [70, -72], [70, -40], [-70, -40]], c.d, 0.5));
  const band = form(R, [[-38, -272], [0, -267], [38, -272], [38, -259], [0, -253], [-38, -259]], a, "", { sh: 0.02 });
  if (!back) return s + form(R, [[-29, -268], [29, -268], [38, -215], [44, -150], [49, -103, 1], [0, -95], [-49, -103, 1], [-44, -150], [-38, -215]], a, R.fold([[10, -262], [14, -170], [18, -92], [30, -92], [24, -170], [16, -262]], a.d, 0.4) + R.line([[-12, -260], [-18, -190], [-20, -130]], 0.4, { col: a.d }) + border(R, [-45, -108], [45, -108], 5, { sag: 4 }), { sh: 0.035 }) + band;
  const side = (q) => form(R, [[q * 20, -268], [q * 37, -268], [q * 48, -215], [q * 56, -150], [q * 60, -103, 1], [q * 46, -97], [q * 36, -98, 1], [q * 30, -180]], a, R.line([[q * 32, -255], [q * 42, -190], [q * 48, -130]], 0.4, { col: a.d }), { sh: 0.03 });
  const sw = (o.sw ?? 0), tail = (q) => form(R, [[q * 1, -262], [q * 10 + sw, -230], [q * 21 + sw * 2, -185, 1], [q * 8 + sw * 2, -180, 1], [q * 1 + sw, -225]], a, "", { sh: 0.02 }), lp = (q) => form(R, [[0, -263], [q * 12, -276], [q * 27, -277], [q * 30, -264], [q * 22, -254], [q * 9, -257]], a, R.line([[q * 4, -264], [q * 14, -266], [q * 21, -266]], 0.5), { sh: 0.02 });
  return s + side(-1) + side(1) + band + tail(-1) + tail(1) + lp(-1) + lp(1) + form(R, [[-6, -269], [5, -270], [7, -261], [5, -255], [-6, -255]], a, "", { sh: 0.02 });
}
const KF = { near: { S: [-38, -351], R: [18, -18], W: [-50, -215], bend: 1, pose: "relax", ang: 92 }, far: { S: [38, -351], R: [-18, -18], W: [50, -215], bend: -1, pose: "relax", side: -1, ang: -92 } };
const atF = (R, back, o = {}) => ({ neck: R.T([0, -386]), chest: R.T([0, -326]), shoulder: R.T([-40, -362]), shoulderFar: R.T([40, -362]), back: R.T([0, -320]), lap: R.T([0, -250]), headAt: headOf(R, [0, -451], HK, back ? 180 : 0, o) });
function skirtOver(R, g, o) { const xs = g.map((f) => f.x * 100), lo = Math.min(...xs), hi = Math.max(...xs), l = Math.max(...g.map((f) => f.lift)); return kateSkirt34(R, Math.min(-60, lo * 0.9 - 34) - 16 * l, Math.max(48, hi * 0.72 + 34), { hy: -58 - 20 * l, knee: 34 * l, ...o }); }
const legsF = (R, who, z = 1, back = false, up = 0, floor = 0) => [-1, 1].map((s) => { const x = s * 17 * z, a = [x, floor - 20 * z - up], v = leg(R, a, [x, floor - 92 * z], 0, { z, ...(back ? HEELFOOT : FRONTFOOT(s)) }); logLeg({ owner: `${who}.${s < 0 ? "near" : "far"}`, fig: who, hip: R.T([x, floor - 215 * z]), knee: R.T([x, floor - 118 * z]), ankle: R.T(a), heel: R.T([x, floor - 6 * z]), toe: R.T([x + s * 4, floor]), k: 1, headH: R.k * 0.62, fwd: [0, 0], planted: true, pelvis: R.T([0, floor - 215 * z]) }); return v; }).join("");

export function kateBody(pose, st) {
  const L = (R, D0, kind = "dress") => ({ near: limb(R, "kate.near", "child", kind, D0.near, st.near), far: limb(R, "kate.far", "child", kind, D0.far, st.far) }), lean = st.lean ?? 0, sw = (st.sway ?? 0);
  if (["door", "bust", "run", "push", "cling", "kneelHug"].includes(pose)) {
    const run = pose === "run" || pose === "push", ph = st.phase ?? 0, g = run ? gait(ph) : null, kneel = pose === "kneelHug", mv = run ? Math.sin(Math.PI * (ph % 1)) : 0, bob = run ? 7 * mv : 0, u = ease(st.u ?? 1);
    const s2 = run ? { ...st, x: st.x + walkRoot(ph) * st.k * (st.flip ? -1 : 1) } : st, drop = kneel ? 122 * (1 - ease(st.drop ?? 1)) : 0, org = pose === "bust" ? [0, -386] : [0, kneel ? -140 : 0], base = { door: -2, run: 13, push: lerp(13, 19, u), cling: 7, kneelHug: 6, bust: 0 }[pose];
    const up = ([x, y]) => [x, y - bob * ss(0, 1, (-60 - y) / 150) - drop * clamp((-140 - y) / 126)], W = [wideW(1.12), chestW(0, -330, 64, st), leanW(0, -248, 100, lean + base), up], R = rig(100, org, s2, W), R0 = rig(100, org, s2, [wideW(1.14), swayW(-262, 200, st), up]);
    const D0 = { near: { ...K34.near }, far: { ...K34.far } };
    if (pose === "door") { D0.near = { ...K34.near, G: [44, -312], l: [70, 62], bend: 1, pose: "hold", ang: 4, hold: "candle", candle: st.candle }; if (st.candle === null) delete D0.near.hold; D0.far = { ...D0.far, W: [34, -246] }; }
    if (run) { const c = Math.cos(Math.PI * ph), a = { near: [lerp(-8 - 42 * c, 60, 0), -264 - 8 * Math.abs(c)], far: [lerp(34 + 42 * c, 90, 0), -266 - 8 * Math.abs(c)] }; D0.near = { ...D0.near, W: a.near, pose: "relax", to: "fist", u: 0.7, ang: 20, follow: true }; D0.far = { ...D0.far, W: a.far, pose: "relax", to: "fist", u: 0.7, ang: 0, follow: true }; }
    if (pose === "push") { const q = (a, b) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; D0.near = { ...D0.near, W: q(D0.near.W, [74, -346]), pose: "relax", to: "palm", u, ang: lerp(10, -48, u), follow: false }; D0.far = { ...D0.far, W: q(D0.far.W, [104, -350]), pose: "relax", to: "palm", u, ang: lerp(10, -48, u), follow: false }; }
    if (pose === "cling") { D0.near = { ...D0.near, G: [92, -316], pose: "fist", ang: -14 }; D0.far = { ...D0.far, G: [98, -346], pose: "fist", ang: -14 }; }
    if (kneel) { D0.near = { ...D0.near, G: [78, -290], pose: "chest", ang: -6 }; D0.far = { ...D0.far, G: [86, -318], pose: "chest", ang: -6 }; }
    const A = L(R, D0), low = kneel ? kateKneel(R0) : pose === "bust" ? kateSkirt34(R0, -61, 58, { sw }) : legs34(R0, "kate", g, {}) + (run ? skirtOver(R0, g, { sw: sw - 6 * mv }) : kateSkirt34(R0, -61, 58, { sw }));
    return out(R, { mid: low + kateTorso34(R), ...A, at: at34(R, { yaw: { door: 62, cling: 58, run: 55, push: 60 }[pose] ?? 38, pitch: { cling: -24, kneelHug: 14, push: 6 }[pose] ?? 0, roll: pose === "cling" ? -14 : 0 }) });
  }
  if (["wall", "front", "backBust", "slam", "back"].includes(pose)) {
    const back = pose === "backBust" || pose === "slam" || pose === "back", bust = pose === "front" || pose === "backBust", slam = pose === "slam", u = slam ? over(st.u ?? 1, 0.1) : 1, bo = ease(st.bolt ?? 0), rise = slam ? 9 * u : 0;
    const R = rig(100, [0, bust ? -386 : 0], st, [wideW(1.08), chestW(0, -330, 68, st), leanW(0, -250, 110, lean + (slam ? lerp(-5, 4, u) + 4 * bo : 0)), leanW(0, 0, 260, slam ? lerp(-4, 3, u) : 0), ([x, y]) => [x, y - rise * ss(0, 1, (-10 - y) / 40)]]), R0 = rig(100, [0, bust ? -386 : 0], st, [wideW(1.1), swayW(-262, 200, st), leanW(0, 0, 260, slam ? lerp(-4, 3, u) : 0), ([x, y]) => [x, y - rise * ss(0, 1, (-10 - y) / 40)]]);
    const D0 = { near: { ...KF.near }, far: { ...KF.far } };
    if (pose === "wall") { const pr = (st.press ?? 0.5) * 3; D0.near = { ...KF.near, G: [-6, -318 + pr], bend: 1, l: [68, 56], pose: "chest", ang: -16 }; D0.far = { ...KF.far, G: [9, -332 + pr], bend: -1, l: [68, 56], side: -1, pose: "chest", ang: 16 }; }
    if (slam) { const p1 = [lerp(-54, -68, u), lerp(-392, -464, u)], p2 = [lerp(56, 68, u), lerp(-398, -470, u)]; D0.near = { ...KF.near, G: p1, bend: 1, side: -1, pose: "relax", to: "palm", u, ang: 90, bendMax: 62 }; D0.far = { ...KF.far, G: p2, bend: -1, side: 1, pose: "relax", to: "palm", u, ang: -90, bendMax: 62 };
      const q = st.door; if (q?.l) D0.near.over = [mid(R.T(p1), q.l, u), 0]; if (q?.r || q?.bolt || bo) { const a = mid(R.T(p2), q?.r ?? R.T(p2), u), b = q?.bolt ?? R.T([92, -372]); D0.far.over = [mid(a, b, bo), bo]; if (bo > 0) { D0.far.pose = "palm"; D0.far.to = "fist"; D0.far.u = bo; D0.far.ang = lerp(-90, -30, bo); } } }
    const fx = (n) => { const d = D0[n], o = st[n] ?? {}; if (!d.over) return o; const g = d.over[0]; return { grip: g, ...o }; };
    const A = { near: limb(R, "kate.near", "child", "dress", D0.near, fx("near")), far: limb(R, "kate.far", "child", "dress", D0.far, fx("far")) };
    const low = (bust ? "" : legsF(R0, "kate", 1, back, rise)) + kateSkirtF(R0, back, { sw });
    if (slam) return { ...out(R, { back: (A.near?.svg ?? "") + (A.far?.svg ?? ""), mid: low + kateFront(R, true), near: { ...A.near, low: "" }, far: { ...A.far, low: "" }, farIn: "front", at: atF(R, true) }) };
    return out(R, { mid: low + kateFront(R, back), ...A, farIn: "front", at: atF(R, back) });
  }
  if (pose === "under") {   // key-I4, typed in that crop's own px (org = the floor under her)
    const R = rig(275.5, [200, 940], st, [chestW(150, 470, 150, st, 3.4), leanW(110, 640, 240, lean)]), R0 = rig(275.5, [200, 940], st, []), c = cloth.dress(), a = cloth.apron();
    const torso = form(R, [[128, 372], [88, 388], [58, 424], [40, 480], [26, 550], [16, 620], [20, 660], [150, 670], [250, 640], [268, 560], [262, 470], [236, 410], [190, 384]], c, R.fold([[110, 470], [90, 540], [120, 620], [200, 650], [60, 660], [30, 600]], c.d, 0.5) + R.line([[70, 600], [92, 570], [106, 552]], 0.6), { rim: 0 });
    const skirt = form(R0, [[18, 606], [6, 690], [0, 800], [0, 926], [30, 944], [110, 944], [220, 930], [310, 900], [372, 862, 1], [372, 822], [352, 770], [330, 700], [306, 640], [262, 604], [140, 596]], c, R0.fold([[70, 700], [40, 850], [36, 950], [74, 950], [84, 820], [104, 700]], c.d, 0.7) + R0.fold([[200, 830], [280, 820], [350, 790], [380, 850], [300, 912], [160, 946]], c.d, 0.28) + R0.fold([[0, 912], [110, 926], [230, 908], [320, 874], [376, 840], [390, 880], [220, 960], [0, 960]], c.d, 0.6));
    const ap = form(R0, [[74, 602], [160, 598], [226, 600], [270, 618], [300, 660], [322, 712], [338, 764, 1], [280, 776], [210, 796], [140, 818, 1], [130, 740], [108, 670]], a, R0.fold([[120, 640], [160, 700], [170, 820], [130, 820], [124, 720]], a.d, 0.5) + R0.line([[150, 620], [200, 640], [226, 676]], 0.7) + border(R0, [146, 792], [328, 746], 4, { z: 2.5, leaf: 1.15 }), { sh: 0.04 });
    const bow = form(R0, [[60, 596], [40, 640], [8, 700], [18, 736], [52, 744, 1], [74, 670], [84, 604]], a, R0.line([[66, 610], [48, 668], [36, 726]], 0.45, { col: a.d })) + form(R0, [[62, 584], [30, 556], [4, 556], [-4, 582], [8, 606], [40, 604]], a, R0.line([[56, 588], [34, 584], [18, 582]], 0.5)) + form(R0, [[56, 576], [104, 576], [108, 600], [60, 604]], a);
    const ft = [[312, 870, 1], [240, 890, 0]].map(([x, y, i]) => { const T = (p) => [x + p[0] * 2.5, y + 20 + p[1] * 2.05]; logLeg({ owner: `kate.${i ? "far" : "near"}`, fig: "kate", hip: R0.T([100, 860]), knee: R0.T([300, 640]), ankle: R0.T(T([0, 0])), heel: R0.T(T([-8, 18])), toe: R0.T(T([39, 18])), k: 1, headH: R.k * 0.66, fwd: [R.f, 0], fore: 0.6, planted: true, pelvis: R0.T([240, 900]) }); return form(R0, FOOT.map(T), skinC(), "", { sh: 0.03 }) + TOES.map((t) => R0.line(t.map(T), 0.5, { a: 0, b: 0.6 })).join(""); }).join("");
    const nk = neckForm(R, [[138, 380], [150, 350], [220, 350], [226, 392], [190, 412]], [[130, 340], [230, 340], [230, 394], [170, 392]], []);
    const near = limb(R, "kate.near", "child", "dress", { S: [104, 444], G: [404, 556], l: [186, 208], bend: 1, pose: "fist", to: "chest", u: 0.45, ang: -4, fore: 1, light: false }, st.near), far = limb(R, "kate.far", "child", "dress", { S: [220, 440], G: [330, 620], l: [170, 150], bend: 1, pose: "chest", ang: 0, hide: !st.far }, st.far);
    return out(R, { mid: ft + skirt + nk + torso + bow + ap, near, far, at: { neck: R.T([170, 388]), chest: R.T([200, 480]), shoulder: R.T([90, 430]), back: R.T([30, 540]), lap: R0.T([250, 640]), sleeve: R.T([180, 560]), headAt: headOf(R, [172, 272], HK, 42) } });
  }
  if (pose === "crawl") return crawl("kate", st);
  throw new Error(`kateBody: no pose "${pose}"`);
}
function kateKneel(R) {   // floor at -140
  const c = cloth.dress(), a = cloth.apron(), foot = [0, 9].map((d) => { const T = (p) => [-78 - d + p[0] * -0.92, -152 + p[1] * 0.6 - d * 0.4]; return form(R, FOOT.map(T), skinC(), "", { sh: 0.03 }); }).join("");
  logLeg({ owner: "kate.near", fig: "kate", hip: R.T([-6, -240]), knee: R.T([36, -150]), ankle: R.T([-60, -148]), heel: R.T([-72, -156]), toe: R.T([-102, -142]), k: 1, headH: R.k * 0.66, fwd: [R.f * 0.8, 0], fore: 0.7, planted: true, pelvis: R.T([-6, -235]) });
  return foot + form(R, [[-35, -266], [-52, -240], [-70, -205], [-88, -170], [-98, -144, 1], [-50, -137], [10, -136], [50, -140, 1], [60, -160], [58, -195], [46, -230], [32, -266]], c, R.fold([[-24, -250], [-48, -190], [-74, -136], [-48, -136], [-28, -190], [-16, -250]], c.d, 0.6) + R.fold([[-100, -156], [0, -146], [66, -156], [66, -130], [-100, -130]], c.d, 0.5) + R.line([[-58, -204], [-36, -180], [-6, -168]], 0.6)) + bowShape(R, -34, -258, 0.95) + form(R, [[-13, -268], [32, -268], [47, -230], [58, -195], [60, -164, 1], [30, -154], [-6, -157, 1], [-8, -200], [-14, -236]], a, R.fold([[4, -260], [16, -200], [12, -150], [28, -150], [28, -200], [12, -260]], a.d, 0.4) + border(R, [-3, -168], [56, -174], 3, { z: 0.85, sag: 3 }), { sh: 0.035 }) + form(R, [[-37, -272], [0, -264], [33, -272], [34, -260], [0, -251], [-37, -259]], a, "", { sh: 0.02 });
}
// hands and knees, three-quarter front, low (20B)
function crawl(who, st) {
  const kate = who === "kate", z = kate ? 1 : 0.86, c = kate ? cloth.dress() : cloth.shirt(), a = cloth.apron(), ph = st.phase ?? 0, S = 0.42 * z, g = gait(ph, S), mv = Math.sin(Math.PI * (ph % 1)), s2 = { ...st, x: st.x + walkRoot(ph, S) * st.k * (st.flip ? -1 : 1) }, q = (L) => L.map((p) => [p[0] * z, p[1] * z, ...(p[2] ? [1] : [])]), sg = Math.floor(ph) % 2 ? -1 : 1;
  const R = rig(100, [0, 0], s2, [chestW(20, -118, 60, st), leanW(-60, -70, 90, (st.lean ?? 0) + 1.5 * mv * sg), ([x, y]) => [x, y - 3 * mv * ss(0, 1, (-20 - y) / 60)]]), R0 = rig(100, [0, 0], s2, []);
  const kn = g.map((f) => f.x * 60), foot = [1, 0].map((i) => { const x = -92 * z - kn[i] * 0.5 - i * 6, T = (p) => [x - p[0] * 0.8 * z, -14 * z + p[1] * 0.62 * z - i * 4]; return form(R0, FOOT.map(T), skinC(), "", { sh: 0.03 }); }).join("");
  for (const i of [0, 1]) { const x = -92 * z - kn[i] * 0.5; logLeg({ owner: `${who}.${i ? "far" : "near"}`, fig: who, hip: R.T([-56 * z, -84 * z]), knee: R0.T([-28 * z - kn[i] * 0.4, -8]), ankle: R0.T([x, -12 * z]), heel: R0.T([x - 6, -4]), toe: R0.T([x - 32 * z, -2]), k: 1, headH: R.k * 0.6, fwd: [0, 0], fore: 0.6, planted: true, pelvis: R0.T([-60 * z, -80 * z]) }); }
  const D0 = (x, i) => ({ S: [x * z, -112 * z], W: [(i ? 62 : 24) * z + g[i].x * 100, -11 * z - g[i].lift * 90], bend: 1, pose: "rest", ang: 4, bendMax: 74, fore: 0.9 }), sz = kate ? "child" : "small", kd = kate ? "dress" : "shirt";
  const near = limb(R, who + ".near", sz, kd, D0(16, 0), st.near), far = limb(R, who + ".far", sz, kd, D0(46, 1), st.far);
  const body = form(R, q([[34, -140], [6, -146], [-26, -140], [-60, -126], [-84, -98], [-96, -56], [-102, -8, 1], [-66, -2], [-28 + kn[0] * -0.2, -2], [-10 - kn[0] * 0.2, -10, 1], [-10, -44], [-6, -74], [22, -84], [44, -92], [56, -116], [50, -134]]), c, R.fold(q([[-20, -76], [-46, -60], [-60, -4], [-30, -4], [-18, -40], [0, -72]]), c.d, 0.6) + R.fold(q([[-4, -78], [30, -88], [56, -100], [40, -112], [10, -100]]), c.d, 0.45) + R.line(q([[-72, -108], [-54, -76], [-48, -40]]), 0.6) + (kate ? "" : R.line(q([[30, -132], [36, -116], [34, -104]]), 0.5)));
  const ap = kate ? form(R, q([[-14, -140], [-3, -141], [0, -110], [-2, -76], [-13, -72], [-12, -110]]), a, "", { sh: 0.02 }) + form(R, q([[-13, -74], [-3, -78], [-4, -44], [-6, -14, 1], [-24, -10], [-42, -12, 1], [-34, -46]]), a, border(R, [-38, -20], [-8, -22], 3, { z: 0.7 }), { sh: 0.02 }) + bowShape(R, -10, -140, 0.72) : "";
  const nk = neckForm(R, q([[30, -140], [40, -168], [62, -160], [58, -126], [44, -118]]), q([[34, -164], [66, -160], [58, -132], [40, -136]]), []);
  return out(R, { mid: foot + (far?.low ?? "") + body + ap + nk, near, far: far && { ...far, low: "" }, at: { neck: R.T([46 * z, -136 * z]), chest: R.T([40 * z, -104 * z]), shoulder: R.T([14 * z, -128 * z]), back: R.T([-30 * z, -140 * z]), headAt: headOf(R, kate ? [60, -186] : [56, -164], kate ? HK : HT, 34, { pitch: -10 }) } });
}

// =====================================================================================================================================
// TOM (floor 0, collar -330, head centre -388)
// =====================================================================================================================================
const HT = 0.94;
const TOMT = [[-15, -334], [-25, -326], [-33, -308], [-36, -276], [-37, -220]], TOMF = [[34, -220], [33, -276], [27, -306], [18, -326], [11, -334], [0, -324]];
function tomShirt34(R, low, o = {}) {   // low = the hem half of the outline, back to front
  const c = cloth.shirt(), hb = low[Math.floor(low.length / 2) - 1], nk = neckForm(R, [[-10, -364], [-10, -344], [-16, -331], [4, -306], [14, -331], [10, -344], [11, -364]], [[-13, -368], [14, -368], [11, -346], [2, -336], [-8, -344]], [[[-10, -354], [-10, -344], [-16, -331]], [[10, -348], [10, -343], [14, -331]]]);
  const pts = [...TOMT, ...low, ...TOMF.slice(0, 4), [13, -335], [9, -320], [3, -303, 1], [-6, -318]];
  return nk + form(R, pts, c, R.fold([[-22, -300], [-8, -240], [lerp(-8, hb[0], 0.3), -120], [hb[0] * 0.5, 10], [hb[0] * 0.5 - 16, 10], [-24, -130], [-20, -240]], c.d, 0.5) + R.fold([[24, -300], [14, -230], [20, -110], [22, 10], [40, 10], [40, -290]], c.d, 0.4) + (o.lines ?? [[[4, -300], [5, -276], [4, -252]], [[-4, -200], [-8, -140], [-9, -90]], [[16, -170], [20, -120], [20, -76]]]).map((l, i) => R.line(l, i ? 0.42 : 0.6, { col: i ? mixc(c.d, E.ink, 0.25) : E.ink })).join("") + [[9, -288], [9.5, -268]].map((p) => { const q = R.T(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(2.6 * R.s)}" fill="${M.patch}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.4)}"/>`; }).join("") + (o.inside ?? ""));
}
const T34 = { near: { S: [-15, -300], R: [-4, -13], N: 1, W: [-25, -188], bend: 1, pose: "relax", ang: 86, patch: true }, far: { S: [18, -298], R: [-12, -6], W: [30, -192], bend: 1, pose: "relax", ang: 80 } };
const TF = { near: { S: [-28, -301], R: [14, -16], W: [-44, -186], bend: 1, pose: "relax", ang: 92, patch: true }, far: { S: [28, -301], R: [-14, -16], W: [44, -186], bend: -1, side: -1, pose: "relax", ang: -92 } };
const standHem = (hb = -48, hf = 45, hy = -44, l = 0) => [[-41, -150], [lerp(-41, hb, 0.7), -90], [hb, hy, 1], [lerp(hb, hf, 0.3), hy + 7], [lerp(hb, hf, 0.7), hy + 7], [hf, hy - 1, 1], [lerp(38, hf, 0.6) + 26 * l, -100], [36 + 20 * l, -160]];
function quilt(R, q, st) {   // the patchwork over his knees, its edge in both fists; q 0 lap .. 1 chin
  const y = lerp(-232, -344, q), c = { f: M.quilt, d: mixc(M.quilt, E.ink, 0.45) }, yl = lerp(-206, -236, q), L = [[-50, y + 12], [-30, y], [0, y + 7], [30, y], [48, y + 10], [62, lerp(y + 24, y + 56, q)], [84, yl + 8], [116, yl + 2], [138, -194], [144, -160, 1], [40, -152], [-78, -156, 1], [-84, -186], [-70, lerp(y + 26, y + 80, q)]], cols = [M.quiltA, M.clothL, M.patch, M.cloth]; let s = "";
  for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) { if ((r + i) % 2) continue; const X = -84 + i * 26 + (r % 2) * 2, Y = y + r * 26, bulge = (x) => [x * (1 + 0.1 * r * 0.4), 0][0]; s += `<path d="${path(R.P([[bulge(X), Y, 1], [bulge(X + 26), Y + 1, 1], [bulge(X + 26), Y + 27, 1], [bulge(X), Y + 26, 1]]))}" fill="${cols[(r * 3 + i) % 4]}" stroke="${mixc(M.quilt, E.ink, 0.45)}" stroke-width="${f1(R.w * 0.35)}" stroke-dasharray="${f1(R.w * 1.1)} ${f1(R.w * 0.9)}"/>`; }
  return form(R, L, c, s + R.fold([[0, y + 6], [-8, y + 60], [-30, -170], [-40, -120], [6, -120], [4, -170], [10, y + 60]], c.d, 0.4) + R.fold([[62, yl + 14], [46, y + 70], [44, -170], [40, -120], [84, -120], [76, -170]], c.d, 0.4));
}
export function tomBody(pose, st) {
  const lean = st.lean ?? 0, LB = (R, D0) => ({ near: limb(R, "tom.near", "small", "shirt", D0.near, st.near), far: limb(R, "tom.far", "small", "shirt", D0.far, st.far) });
  const at = (R, h = [6, -388], yaw = 40, o = {}) => ({ neck: R.T([0, -331]), chest: R.T([8, -280]), shoulder: R.T([-16, -310]), shoulderFar: R.T([20, -306]), back: R.T([-35, -262]), lap: R.T([20, -200]), headAt: headOf(R, h, HT, yaw, o) });
  if (["bust", "ear", "run", "hug", "stand", "bed"].includes(pose)) {
    const run = pose === "run", hug = pose === "hug", ph = st.phase ?? 0, g = run ? gait(ph, 0.8) : null, mv = run ? Math.sin(Math.PI * (ph % 1)) : 0, tip = pose === "ear" ? 10 * (st.tip ?? 1) : 0, sink = hug ? 152 * ease(st.sink ?? 1) : 0, bob = 6 * mv + tip - sink, u = ease(st.u ?? 1), bed = pose === "bed";
    const s2 = run ? { ...st, x: st.x + walkRoot(ph, 0.8) * st.k * (st.flip ? -1 : 1) } : st, org = pose === "bust" ? [0, -331] : [0, bed ? -170 : 0], up = ([x, y]) => [x, y - bob * (hug ? clamp(-y / 214) : ss(0, 1, (-40 - y) / 120))], base = run ? 14 : hug ? 12 : pose === "ear" ? 6 : 0;
    const R = rig(100, org, s2, [wideW(1.07), chestW(0, -285, 56, st), leanW(0, -200, 100, lean + base), up]), R0 = rig(100, org, s2, [swayW(-200, 160, st), up]), D0 = { near: { ...T34.near }, far: { ...T34.far } };
    if (run) { const c = Math.cos(Math.PI * ph); D0.near = { ...D0.near, W: [-6 - 34 * c, -244 - 6 * Math.abs(c)], to: "fist", u: 0.6, ang: 10, follow: true }; D0.far = { ...D0.far, W: [30 + 34 * c, -246 - 6 * Math.abs(c)], to: "fist", u: 0.6, ang: 0, follow: true }; if (st.reach) { const v = ease(st.reach); D0.near = { ...D0.near, W: mid(D0.near.W, [66, -290], v), to: "palm", ang: -20 * v }; D0.far = { ...D0.far, W: mid(D0.far.W, [84, -300], v), to: "palm", ang: -20 * v }; } }
    if (hug) { D0.near = { ...D0.near, G: [66, -268], pose: "chest", ang: -10 }; D0.far = { ...D0.far, G: [74, -290], pose: "chest", ang: -10 }; }
    if (pose === "ear") { D0.near = { ...D0.near, G: [46, -372], pose: "cover", ang: -62, layer: "top", bendMax: 40 }; D0.far = { ...D0.far, G: [66, -286], pose: "fist", ang: 0 }; }
    if (bed) { const y = lerp(-232, -344, ease(st.quilt ?? 0.6)); D0.near = { ...D0.near, G: [-27, y + 7], S: [-20, -300], bend: 1, l: [56, 50], E: [-56, -258], pose: "fist", ang: lerp(44, -58, ease(st.quilt ?? 0.6)), bendMax: 70, layer: "fist" }; D0.far = { ...D0.far, G: [28, y + 7], S: [24, -298], l: [56, 50], E: [58, -256], bend: -1, side: -1, pose: "fist", ang: lerp(-44, 58, ease(st.quilt ?? 0.6)), bendMax: 70, layer: "fist" }; }
    const A = LB(R, D0), xs = g?.map((f) => f.x * 100), l = g ? Math.max(...g.map((f) => f.lift)) : 0;
    let low = hug || bed ? "" : legs34(R0, "tom", g, { z: 0.88, hipY: -170, headH: 0.56 }), hem = bed ? [[-40, -200], [-46, -186], [-50, -172, 1], [-20, -168], [20, -168], [46, -172, 1], [42, -186], [37, -200]] : run ? standHem(Math.min(-46, Math.min(...xs) * 0.8 - 26), Math.max(40, Math.max(...xs) * 0.55 + 30), -44 - 16 * l, l * 1.4) : standHem();
    const RT = rig(100, org, s2, [wideW(1.07), chestW(0, -285, 56, st), leanW(0, -200, 100, lean + base), swayW(-200, 160, st), up]);
    if (hug) { const v = ease(st.sink ?? 1); hem = [[lerp(-41, -45, v), -170], [lerp(-46, -66, v), -90], [lerp(-48, -80, v), lerp(-44, -10, v), 1], [-24, lerp(-37, 6, v)], [16, lerp(-37, 8, v)], [lerp(45, 56, v), lerp(-45, -8, v), 1], [lerp(40, 54, v), -90], [lerp(36, 44, v), -170]]; const F0 = [0, 8].map((d) => { const T = (p) => [lerp(-10 + d * 2 + p[0] * 0.88, -62 - d - p[0] * 0.8, v), lerp(-18 + p[1] * 0.88, -14 + p[1] * 0.6 - d * 0.4, v)]; return form(rig(100, org, s2, []), FOOT.map(T), skinC(), "", { sh: 0.03 }); }).join(""); low = v > 0.5 ? F0 : legs34(R0, "tom", null, { z: 0.88, hipY: -170, headH: 0.56 }); }
    const nm = out(R, { mid: low + tomShirt34(RT, hem, {}), ...A, farIn: "back", at: at(R, [6, -388], { bust: 34, ear: 66, run: 50, hug: 58, bed: 20 }[pose] ?? 40, { pitch: hug ? lerp(8, -24, ease(st.lookUp ?? 0)) : 0, roll: hug ? lerp(8, -10, ease(st.lookUp ?? 0)) : 0 }) });
    if (bed) { nm.hands = quilt(rig(100, org, s2, []), ease(st.quilt ?? 0.6), st) + nm.hands; nm.at.quiltOver = true; }
    return nm;
  }
  if (pose === "runBack") {   // from behind, running away from us (5B)
    const ph = st.phase ?? 0, sg = Math.sin(Math.PI * ph), mv = Math.abs(sg), c = cloth.shirt(), up = ([x, y]) => [x, y - 6 * mv * ss(0, 1, (-40 - y) / 120)], R = rig(100, [0, 0], st, [leanW(0, -200, 110, lean + 3 * sg), up]), R0 = rig(100, [0, 0], st, [up]);
    const L0 = [-1, 1].map((s) => { const lift = Math.max(0, sg * s) * 34, a = [s * 15, -18 - lift], T = leg(R0, a, [s * 15, -80 - lift * 0.4], 0, { z: 0.88, ...(lift > 8 ? { shape: [[-8, -8], [8, -8], [10, 4], [13, 18], [10, 30], [0, 34], [-10, 30], [-13, 18], [-10, 4]], toes: [] } : HEELFOOT) }); logLeg({ owner: `tom.${s < 0 ? "near" : "far"}`, fig: "tom", hip: R0.T([s * 14, -170]), knee: R0.T([s * 15, -96 - lift * 0.3]), ankle: R0.T(a), heel: R0.T([s * 15, a[1] + 14]), toe: R0.T([s * 15, a[1] + 18]), k: 1, headH: R.k * 0.56, fwd: [0, 0], fore: 0.8, planted: lift < 2, pelvis: R0.T([0, -170]) }); return T; }).join("");
    const body = form(R, [[-16, -334], [-29, -327], [-39, -312], [-41, -276], [-41, -200], [-46, -110], [-52 + 5 * sg, -46, 1], [-18, -37 - 6 * mv], [18, -37 - 6 * mv], [52 + 5 * sg, -46, 1], [46, -110], [41, -200], [41, -276], [39, -312], [29, -327], [16, -334], [0, -331]], c, R.fold([[-8, -300], [-14, -200], [-20 + 6 * sg, -20], [2 + 6 * sg, -20], [6, -200], [2, -300]], c.d, 0.45) + R.fold([[30, -300], [28, -180], [34, -20], [60, -20], [50, -300]], c.d, 0.4) + R.line([[-22, -180], [-28, -110], [-30, -60]], 0.42, { col: c.d })) + form(R, [[-18, -338], [0, -335], [18, -338], [19, -329], [0, -324], [-19, -329]], c, "", { w: R.w * 0.8, sh: 0.02 });
    const nk = neckForm(R, [[-11, -364], [-11, -344], [-18, -331], [18, -331], [11, -344], [11, -364]], [[-14, -368], [14, -368], [11, -342], [-11, -342]], []), D0 = { near: { ...TF.near, W: [-46, -190 - 40 * Math.max(0, sg)], l: [54, 46 - 12 * Math.max(0, sg)], fore: 0.9, follow: true }, far: { ...TF.far, W: [46, -190 - 40 * Math.max(0, -sg)], l: [54, 46 - 12 * Math.max(0, -sg)], fore: 0.9, follow: true } }, A = LB(R, D0);
    return out(R, { mid: L0 + nk + body, ...A, farIn: "front", at: { ...at(R, [0, -388], 180), back: R.T([0, -270]) } });
  }
  if (pose === "under") {   // key-I4 crop px; org = the floor under him
    const R = rig(275.5, [400, 900], st, [chestW(330, 540, 130, st, 3), leanW(320, 700, 220, lean)]), R0 = rig(275.5, [400, 900], st, []), c = cloth.shirt(), fu = ease(st.foot ?? 0), curl = st.curl ?? 0;
    const T1 = (dx, dy, r = 0) => (p) => { const x = p[0] * 2.05, y = p[1] * 2.05 - (p[0] > 24 ? curl * 6 * (p[0] - 24) / 14 : 0); return [dx + x * Math.cos(r) - y * Math.sin(r), dy + x * Math.sin(r) + y * Math.cos(r)]; };
    const fo = [[T1(lerp(424, 540, fu), lerp(838, 832, fu)), "far"], [T1(378, 846), "near"]].map(([T, i]) => { logLeg({ owner: "tom." + i, fig: "tom", hip: R0.T([320, 820]), knee: R0.T([450, 600]), ankle: R0.T(T([0, 0])), heel: R0.T(T([-8, 18])), toe: R0.T(T([39, 18])), k: 1, headH: R.k * 0.56, fwd: [R.f, 0], fore: 0.6, planted: true, pelvis: R0.T([400, 860]) }); const sh = fu > 0.02 && i === "far" ? form(R0, [[410, 806], [470, 800], [T([4, -10])[0], T([4, -10])[1]], [T([-6, 14])[0], T([-6, 14])[1]], [470, 846], [410, 850]], skinC(), "", { sh: 0.03 }) : ""; return sh + form(R0, FOOT.map(T), skinC(), "", { sh: 0.03 }) + (sh ? `<path d="${path(R0.P([[-15, -5.4], [-6, -7], [4, -5.5], [5, 4], [2, 11], [-6, 13.4], [-15, 10.6]].map(T)))}" fill="${skinC().f}"/>` : "") + TOES.concat([[[25, 6], [23, 11]]]).map((t) => R0.line(t.map(T), 0.5, { a: 0, b: 0.6 })).join(""); }).join("");
    const nk = neckForm(R, [[300, 500], [296, 460], [380, 460], [382, 492], [344, 530]], [[290, 450], [388, 450], [384, 490], [330, 500]], []);
    const body = form(R, [[290, 476], [254, 490], [236, 520], [232, 580], [236, 660], [270, 720], [400, 720], [448, 660], [452, 590], [444, 520], [420, 480], [384, 470], [364, 494], [348, 518, 1], [322, 500]], c, R.fold([[270, 520], [262, 600], [290, 680], [240, 690], [226, 560]], c.d, 0.55) + R.line([[348, 518], [351, 548], [349, 572]], 0.6));
    const knees = form(R0, [[296, 690], [312, 630], [352, 596], [400, 588], [448, 592], [478, 622], [484, 680], [488, 740], [492, 776, 1], [470, 800], [432, 806, 1], [400, 806], [330, 792, 1], [300, 760]], c, R0.fold([[330, 640], [318, 720], [330, 800], [366, 800], [356, 720], [362, 640]], c.d, 0.5) + R0.line([[398, 600], [412, 660], [410, 760]], 0.8) + R0.line([[360, 622], [350, 690], [348, 760]], 0.5, { col: mixc(c.d, E.ink, 0.3) }) + R0.line([[436, 612], [446, 690], [440, 780]], 0.5, { col: mixc(c.d, E.ink, 0.3) }));
    const near = limb(R, "tom.near", "small", "shirt", { S: [262, 540], G: [392, 622], l: [140, 126], bend: 1, pose: "rest", ang: 6, patch: true, hide: st.near === undefined && !st.arms }, st.near), far = limb(R, "tom.far", "small", "shirt", { S: [424, 530], G: [440, 620], l: [130, 110], bend: 1, pose: "rest", hide: !st.far }, st.far);
    return out(R, { mid: fo + nk + body + knees, near, far, at: { neck: R.T([340, 496]), chest: R.T([360, 560]), shoulder: R.T([256, 510]), back: R.T([234, 580]), foot: R0.T(T1(lerp(424, 540, fu), lerp(838, 832, fu))([20, 6])), armRest: R.T([404, 552]), lap: R0.T([420, 620]), headAt: headOf(R, [322, 372], HT, 46) } });
  }
  if (pose === "crawl") return crawl("tom", st);
  throw new Error(`tomBody: no pose "${pose}"`);
}

// =====================================================================================================================================
// GRANDMA (floor 0, waist -348, collar -506, head centre -570; a little bent). Dress: grey, shawl collar, apron; coat: plain wine red, six brass buttons
// =====================================================================================================================================
const G34 = { near: { S: [-24, -466], R: [-6, -17], N: 1, W: [-36, -306], bend: 1, pose: "relax", ang: 84 }, far: { S: [26, -462], R: [-14, -8], W: [44, -306], bend: 1, pose: "relax", ang: 78 } };
const GF = { near: { S: [-42, -468], R: [20, -22], W: [-60, -305], bend: 1, pose: "relax", ang: 92 }, far: { S: [42, -468], R: [-20, -22], W: [60, -305], bend: -1, side: -1, pose: "relax", ang: -92 } };
const button = (R, x, y, r = 4.6) => { const p = R.T([x, y]), q = r * R.s; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(q)}" ry="${f1(q * 1.04)}" fill="${M.brass}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.62)}"/><path d="M${f1(p[0] - q * 0.45)} ${f1(p[1] - q * 0.2)}q${f1(q * 0.35)} ${f1(-q * 0.5)} ${f1(q * 0.8)} ${f1(-q * 0.1)}" fill="none" stroke="${E.flameCore}" stroke-width="${f1(R.w * 0.4)}" stroke-linecap="round"/>`; };
const BTN = [-484, -440, -396, -352, -308, -264];
const granNeck = (R, x = 6) => neckForm(R, [[x - 12, -546], [x - 13, -520], [-18, -503], [4, -488], [20, -503], [x + 12, -520], [x + 12, -546]], [[x - 16, -550], [x + 16, -550], [x + 12, -520], [x, -508], [x - 11, -518]], [[[x - 12, -534], [x - 13, -520], [-18, -505]], [[x + 12, -530], [x + 12, -520], [20, -505]]]);
function granTorso34(R, coat, noBottom) {   // waist -348 and up; a rounded old back
  const c = coat ? cloth.coat() : cloth.grey(), L = [[-18, -511], [-34, -503], [-48, -484], [-56, -450], [-54, -400], [-46, -350], [-46, -336], [0, -330], [42, -336], [42, -350], [47, -395], [46, -444], [37, -480], [22, -505], [15, -512], [2, -502]]; if (noBottom) L.push(...L.splice(0, 9));
  let s = granNeck(R) + form(R, L, c, R.fold([[-30, -460], [-10, -420], [-8, -330], [-60, -330], [-56, -430]], c.d, 0.4) + R.fold([[42, -470], [34, -400], [36, -330], [60, -330], [56, -450]], c.d, 0.5) + (coat ? "" : R.line([[12, -440], [13, -390], [11, -350]], 0.5, { col: mixc(c.d, E.ink, 0.3) })), noBottom ? { open: [0, 13] } : {});
  if (coat) s += form(R, [[-21, -520], [2, -508], [19, -521], [22, -505], [4, -491], [-25, -504]], { f: mixc(c.f, c.l, 0.3), d: c.d }, "", { w: R.w * 0.85, sh: 0.02 });
  return s;
}
// the shawl collar lies over the sleeves: drawn after the near arm
function shawl34(R) {
  let s = ""; const g = { f: M.greyL, d: M.grey }; s += form(R, [[-22, -516], [-40, -496], [-52, -470], [-54, -446], [-30, -436], [-6, -424], [14, -402, 1], [16, -424], [6, -452], [-6, -482], [-12, -506]], g, R.line([[-30, -494], [-18, -462], [4, -424]], 0.45, { col: M.grey }), { sh: 0.03 }) + form(R, [[16, -516], [32, -500], [44, -474], [46, -448], [32, -430], [14, -402, 1], [14, -430], [16, -462], [14, -492]], g, "", { sh: 0.03 }) + (() => { const p = R.T([14, -404]); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(5 * R.s)}" ry="${f1(5.4 * R.s)}" fill="${M.brass}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}"/>`; })();
  return s;
}
const plack34 = (y) => y < -350 ? lerp(24, 26, (y + 500) / 150) : lerp(26, 38, clamp((y + 350) / 320));
function granCoatSkirt34(R, o = {}) {
  const c = cloth.coat(), b = o.blow ?? 0, hb = -80 - 40 * b, hf = 72 - 14 * b;
  return form(R, [[-46, -352], [-54, -290], [-64 - 14 * b, -190], [lerp(-70, hb, 0.6), -100], [hb, -26 - 12 * b, 1], [-36, -14], [18, -13], [hf, -24, 1], [66, -110], [58, -200], [50, -290], [42, -352]], c, R.fold([[-30, -340], [-40, -200], [-62, -10], [-34, -8], [-24, -200], [-20, -340]], c.d, 0.6) + R.fold([[0, -340], [4, -200], [-4, -8], [18, -8], [16, -200], [8, -340]], c.d, 0.45) + R.fold([[50, -330], [56, -200], [60, -8], [90, -8], [80, -200], [60, -330]], c.d, 0.5) + R.line([[27, -350], [31, -240], [38, -120], [42, -16]], 0.75, { a: 0.02, b: 0.02 })) + BTN.map((y) => button(R, plack34(y) - 9, y)).join("");
}
const shoe = (R, x, y, z = 1, s = 1) => form(R, [[-13, -20], [-14, -4], [-12, 6], [8, 7], [32, 7], [40, 2], [36, -8], [20, -13], [10, -24]].map((p) => [x + p[0] * z * s, y - 7 + p[1] * z]), { f: M.woodD, d: E.ink }, "", { sh: 0.03 });
const granLegs = (R, x1, x2, y = 0, z = 1, dir = 1) => [[x2, "far"], [x1, "near"]].map(([x, i]) => { logLeg({ owner: "gran." + i, fig: "gran", hip: R.T([0, -290]), knee: R.T([x * 0.6 + 6, -158]), ankle: R.T([x, y - 22]), heel: R.T([x - 12 * dir, y]), toe: R.T([x + 38 * z * dir, y]), k: 1, headH: R.k * 0.72, fwd: [R.f * dir * 0.8, 0], planted: true, pelvis: R.T([0, -290]), fore: 0.95 }); return shoe(R, x, y, z, dir); }).join("");
// from the front: o.buttoned 0..6 counted from the lowest, o.back
const shawlF = (R) => { const g = { f: M.greyL, d: M.grey }, sc = (s) => form(R, [[s * 18, -516], [s * 38, -498], [s * 52, -472], [s * 54, -448], [s * 30, -434], [s * 2, -402, 1], [s * 4, -440], [s * 10, -480]], g, "", { sh: 0.03 }); return sc(-1) + sc(1) + button(R, 0, -404, 5); };
function granFront(R, st, coat, back) {
  const c = coat ? cloth.coat() : cloth.grey(), nb = coat && !back ? clamp(st.buttoned ?? 6, 0, 6) : 6, b = st.blow ?? 0;
  const X = (y) => y < -348 ? lerp(56, 48, clamp((y + 460) / 110)) : lerp(48, 90, Math.pow(clamp((y + 348) / 330), 0.9)), top = (s) => [[s * 17, -512], [s * 34, -504], [s * 50, -486], [s * 57, -456], [s * 55, -400], [s * 48, -348]], bot = (s) => [[s * 58, -280], [s * 70, -170], [s * 82 + 10 * b, -80], [s * 92 + 18 * b, -28, 1]];
  const feet = granFeetF(R, back), full = [...top(-1), ...bot(-1), [-34 + 8 * b, -14], [34 + 8 * b, -14], ...bot(1).reverse(), ...top(1).reverse(), [0, back ? -508 : -500]];
  const folds = (cc) => [-52, -18, 26, 54].map((x) => R.fold([[x * 0.55, -340], [x * 0.95, -180], [x * 1.15 + 10 * b, 0], [x * 1.15 + 14 + 10 * b, 0], [x * 0.95 + 10, -180], [x * 0.55 + 4, -340]], cc.d, 0.5)).join("") + R.fold([[-60, -450], [-34, -420], [-30, -340], [-60, -340]], cc.d, 0.4) + R.fold([[60, -450], [36, -420], [32, -340], [60, -340]], cc.d, 0.5);
  if (back) return feet + granNeck(R, 0) + form(R, full, c, folds(c) + R.line([[0, -496], [1, -430], [0, -352]], 0.5, { col: mixc(c.d, E.ink, 0.35) }) + R.line([[-44, -350], [0, -344], [44, -350]], 0.7) + [-7, 7].map((x) => R.line([[x, -340], [x * 1.8, -200], [x * 2.4 + 8 * b, -20]], 0.6)).join("") + [-16, 16].map((x) => button(R, x, -350, 4.2)).join("")) + form(R, [[-21, -522], [0, -518], [21, -522], [24, -505], [0, -498], [-24, -505]], { f: mixc(c.f, c.l, 0.3), d: c.d }, "", { w: R.w * 0.85, sh: 0.02 });
  if (!coat) { const a = cloth.apron();
    return feet + granNeck(R, 2) + form(R, full, c, folds(c)) + form(R, [[-36, -354], [36, -354], [50, -260], [58, -140], [60, -88, 1], [0, -78], [-60, -88, 1], [-58, -140], [-50, -260]], a, R.fold([[10, -350], [16, -200], [20, -76], [34, -76], [28, -200], [18, -350]], a.d, 0.4) + border(R, [-54, -94], [54, -94], 5, { sag: 5 }), { sh: 0.035 }) + form(R, [[-49, -358], [0, -352], [49, -358], [49, -343], [0, -336], [-49, -343]], a, "", { sh: 0.02 }); }
  // the open coat over the dress: the edges part above the last closed button (and all the way down when none is closed)
  const closedY = nb >= 6 ? -600 : lerp(BTN[5], BTN[0] - 44, nb / 6), u0 = clamp(nb), gap = (y) => 4 + (y < closedY ? 20 * ss(0, 1, (closedY - y) / 110) : 0) * 1 + (y > BTN[5] ? 1 - u0 : 1 - u0) * (y >= closedY ? 16 : 0);
  const ys = [-506, -484, -462, -440, -396, -352, -308, -264, -200, -120, -14], edge = (s) => ys.map((y) => [s * (gap(y) - 4) + 5 + (s < 0 ? 0 : 0), y]), g0 = { f: M.grey, d: M.greyD }, gl = { f: M.greyL, d: M.grey };
  const inner = nb < 5.98 ? form(R, [[-34, -508], [-40, -400], [-44, -200], [-46, -20], [50, -20], [48, -200], [42, -400], [34, -508], [0, -500]], g0, R.fold([[-6, -400], [-4, -20], [16, -20], [12, -400]], g0.d, 0.5), { sh: 0 }) + form(R, [[-20, -514], [-30, -470], [-14, -430], [4, -404, 1], [22, -430], [34, -470], [22, -514], [4, -488]], gl, R.line([[4, -486], [4, -440], [4, -406]], 0.6), { sh: 0.02 }) : "";
  const pL = form(R, [[-18, -512], ...top(-1).slice(1), ...bot(-1), [-34 + 8 * b, -14], ...edge(-1).reverse().map((p, i, A) => i === 0 || i === A.length - 1 ? [...p, 1] : p)], c, folds(c), { sh: 0.05 }), pR = form(R, [[18, -512], ...top(1).slice(1), ...bot(1), [34 + 8 * b, -14], ...edge(1).reverse().map((p, i, A) => i === 0 || i === A.length - 1 ? [...p, 1] : p)], c, folds(c) + R.line(ys.map((y) => [gap(y) + 16, y]), 0.4, { a: 0.02, b: 0.02, col: mixc(c.d, E.ink, 0.45) }), { sh: 0.05 });
  const cs = (s) => { const o = gap(-506) - 4; return form(R, [[s * 21, -523], [s * (6 + o * 0.6) + 2, -512], [s * o + 5, -506, 1], [s * o + 5, -490, 1], [s * 12 + 2, -495], [s * 26, -504]], { f: mixc(c.f, c.l, 0.3), d: c.d }, "", { w: R.w * 0.85, sh: 0.02 }); };
  return feet + granNeck(R, 2) + inner + pL + pR + BTN.map((y) => button(R, 5 + gap(y) - 4 + 8, y)).join("") + cs(-1) + cs(1);
}
const granFeetF = (R, back) => [-1, 1].map((s) => { const x = s * 24; logLeg({ owner: `gran.${s < 0 ? "near" : "far"}`, fig: "gran", hip: R.T([x, -290]), knee: R.T([x, -156]), ankle: R.T([x, -22]), heel: R.T([x, -4]), toe: R.T([x + s * 6, 0]), k: 1, headH: R.k * 0.72, fwd: [0, 0], planted: true, pelvis: R.T([0, -290]) }); return form(R, [[-14, -26], [14, -26], [17 + s * 3, -8], [14 + s * 6, 0], [-10 + s * 6, 0], [-17 + s * 3, -8]].map((p) => [x + p[0], p[1]]), { f: M.woodD, d: E.ink }, "", { sh: 0.03 }); }).join("");
// her chair (screen order: back part behind her, arm rest in front); all turns round the back foot
function chairParts(R) {
  const w = { f: M.wood, d: M.woodD }, bar = (a, b, r0, r1) => form(R, tubePts(R.P([a, mid(a, b, 0.33), mid(a, b, 0.66), b]), (s) => lerp(r0, r1, s) * R.s, { tip: true, root: true }), w, "", { raw: true, sh: 0.02 });
  const back = bar([-66, -4], [-62, -190], 6.5, 7) + bar([-62, -190], [-80, -376], 7, 6.5) + bar([-30, -372], [-18, -200], 6, 6) + [-222, -262, -302, -342].map((y) => form(R, [[lerp(-62, -78, (-190 - y) / 186), y - 7], [-46, y - 13], [lerp(-18, -28, (-190 - y) / 186), y - 8], [lerp(-18, -28, (-190 - y) / 186), y + 6], [-46, y + 1], [lerp(-62, -78, (-190 - y) / 186), y + 7]], w, "", { sh: 0.02 })).join("") + bar([88, -4], [84, -180], 6, 6.5);
  const seat = form(R, [[-70, -190], [-20, -198], [82, -192], [98, -184], [98, -170], [30, -166], [-68, -172]], { f: M.rush, d: M.rushD }, [-50, -20, 10, 40, 70].map((x) => R.line([[x, -196], [x + 6, -168]], 0.4, { col: M.rushD })).join(""));
  const front = bar([44, -4], [48, -176], 7, 7) + bar([48, -176], [52, -250], 6.5, 6.5) + form(R, [[-74, -256], [-30, -262], [30, -262], [60, -258], [66, -249], [56, -243], [0, -246], [-72, -242]], w, "", { sh: 0.02 });
  return { back: back + seat, front };
}
export function granBody(pose, st) {
  const lean = st.lean ?? 0, LB = (R, D0, kind) => ({ near: limb(R, "gran.near", "old", kind, D0.near, st.near), far: limb(R, "gran.far", "old", kind, D0.far, st.far) }), sw = 0.5 * Math.sin(TAU * (st.t ?? 0) / 3.9 + (st.seed ?? 2));
  const atG = (R, h, yaw, o = {}) => ({ neck: R.T([0, -506]), chest: R.T([o.cx ?? 4, -432]), heart: R.T([20, -440]), shoulder: R.T([o.sx ?? -26, -490]), shoulderFar: R.T([o.sf ?? 34, -484]), back: R.T([-54, -430]), front: R.T([46, -400]), lap: R.T(o.lap ?? [40, -330]), headAt: headOf(R, h, 1, yaw, o) });
  if (["button", "stand", "gripWrist"].includes(pose)) {
    const coat = (st.coat ?? 1) > 0.5, org = st.bust ? [0, -506] : [0, 0], R = rig(100, org, st, [oldW(st), chestW(0, -440, 76, st), leanW(0, -340, 130, lean + sw * 0.5), swayW(-340, 330, st, 0.5)]), D0 = { near: { ...GF.near }, far: { ...GF.far } }, nb = st.buttoned ?? 6;
    let bs = { ...st };
    if (pose === "button") { const y0 = lerp(BTN[5], BTN[0], clamp((nb - 0.5) / 5)), i = Math.min(5, Math.floor(nb)), f = nb - i, yb = i >= 5 && f === 0 ? BTN[5 - i] : lerp(BTN[5 - Math.max(0, i - 1 + (i < 1 ? 1 : 0))], BTN[5 - i], i < 1 ? 1 : ease(f * 2)), up = ease(st.up ?? 1), sm = ease(st.smooth ?? 0), pull = Math.sin(Math.PI * clamp(f * 2 - 1)), mk = (s) => { const a = [s * 66, -322], b = [s * (6 - 3 * pull) + 11, nb >= 6 ? BTN[0] : yb], q = [s * 15 + 5, -472 + 7 * Math.sin((st.t ?? 0) * 5) * sm], v = mid(b, q, sm); return { S: [s * 42, -468], R: [-s * 20, -22], G: mid([s * 70, -302], v, up), bend: s < 0 ? 1 : -1, side: -s, pose: up < 1 ? "relax" : "button", to: up < 1 ? "button" : "palm", u: up < 1 ? up : sm * 0.9, ang: lerp(s < 0 ? 92 : -92, s * lerp(lerp(8, 76, ss(0, 1, (-300 - b[1]) / 180)), 78, sm), up), bendMax: 64, l: [80, 78], E: mid([s * 60, -390], [s * 78, -397], up), fore: 0.95 }; }; D0.near = mk(-1); D0.far = mk(1); void y0; }
    if (pose === "gripWrist") { const p = st.at ?? R.T([150, -400]), w = (st.gap ?? 0.24) * st.k, d = (st.dir ?? 0) * D; D0.near.G = [0, 0]; D0.far.G = [0, 0]; const u = ease(st.u ?? 1), q = (n, s) => { const a = R.T(n === "near" ? [-66, -300] : [66, -300]), b = [p[0] - Math.cos(d) * w * s, p[1] - Math.sin(d) * w * s]; return mid(a, b, u); }; const right = p[0] > st.x; bs = { ...st, near: { grip: q("near", right ? 0.5 : -0.5), pose: "relax", to: "grip", u, ang: lerp(92, right ? -58 : -110, u), bend: 1, side: right ? 1 : -1, layer: "top", ...(st.near ?? {}) }, far: { grip: q("far", right ? -0.5 : 0.5), pose: "relax", to: "grip", u, ang: lerp(-92, right ? -70 : 58, u), side: right ? 1 : -1, bend: right ? 1 : -1, layer: "top", ...(st.far ?? {}) } }; if (!right) bs.near.ang = lerp(92, 58, u); }
    const kind = coat ? "coat" : "grey", near = limb(R, "gran.near", "old", kind, D0.near, bs.near), far = limb(R, "gran.far", "old", kind, D0.far, bs.far);
    return out(R, { mid: granFront(R, st, coat, false), near, far, farIn: "front", tail: coat ? "" : shawlF(R), at: { ...atG(R, [5 + 3 * (st.old ?? 1), -571 + 11 * (st.old ?? 1)], 14, { pitch: 3 * (st.old ?? 1), cx: 4, sx: -46, sf: 46, lap: [0, -330] }), buttons: BTN.map((y) => R.T([10, y])), hem: R.T([0, -14]) } });
  }
  if (pose === "bend") {   // bends to a child in front of her
    const u = ease(st.u ?? 1), R = rig(100, [0, 0], st, [chestW(-4, -430, 76, st), leanW(-6, -330, 90, lean + 24 * u + sw * 0.5)]), R0 = rig(100, [0, 0], st, [swayW(-330, 320, st, 0.5)]), D0 = { near: { ...G34.near, W: mid([-34, -316], [70, -420], u), pose: "relax", to: "chin", u, ang: lerp(84, -8, u) }, far: { ...G34.far, W: mid([44, -318], [80, -390], u), pose: "relax", to: "palm", u: u * 0.8, ang: lerp(78, 10, u) } }, A = LB(R, D0, "coat");
    return out(R, { mid: granLegs(R0, -14, 14) + granCoatSkirt34(rig(100, [0, 0], st, [leanW(-6, -330, 90, lean + 24 * u + sw * 0.5), swayW(-330, 320, st, 0.5)])) + granTorso34(R, true, true) + BTN.slice(0, 4).map((y) => button(R, plack34(y) - 9, y)).join(""), ...A, at: { ...atG(R, [14, -568], 52, { pitch: 16 * u }), hold1: R.T([40, -388]), hold2: R.T([44, -414]) } });
  }
  if (pose === "chair") {   // floor under the seat. Same torso, 145 lower
    const rise = ease(st.rise ?? 0), back = st.back ?? 0, rock = st.rock ?? 0, coat = (st.coat ?? 0) > 0.5, rk = ([x, y]) => { const a = rock * D, dx = x + 66, dy = y; return [-66 + dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
    const hip = ([x, y]) => [x - 8 + rise * 10, y + 145 - rise * 9], R = rig(100, [0, 0], st, [chestW(0, -440, 76, st), leanW(-10, -336, 100, lean + 24 * rise - 7 - 5 * back + sw * 0.6), hip, rk]), R0 = rig(100, [0, 0], st, [rk]), ch = st.chair === false ? { back: "", front: "" } : chairParts(R0), c = coat ? cloth.coat() : cloth.grey(), a = cloth.apron();
    const lap = form(R0, [[-54, -218], [-60, -190], [-44, -168], [-6, -150], [16, -100], [12, -28, 1], [50, -18], [100, -18], [124, -28, 1], [118, -110], [114, -178], [104, -206], [76, -218], [30, -222]], c, R0.fold([[14, -160], [30, -90], [24, -10], [50, -10], [52, -90], [40, -170]], c.d, 0.6) + R0.fold([[-60, -200], [0, -186], [30, -160], [0, -140], [-60, -160]], c.d, 0.55) + R0.line([[96, -190], [104, -120], [106, -40]], 0.5)), ap = coat ? "" : form(R0, [[-10, -224], [36, -224], [78, -219], [106, -206], [114, -180], [116, -130], [117, -78, 1], [84, -66], [46, -70, 1], [48, -120], [38, -160], [12, -186]], a, R0.fold([[40, -170], [56, -120], [52, -60], [70, -60], [72, -120], [60, -180]], a.d, 0.45) + R0.line([[20, -204], [54, -194], [82, -176]], 0.5, { col: a.d }) + border(R0, [50, -82], [112, -88], 3, { sag: 3, z: 0.95 }), { sh: 0.035 });
    const ft = [[84, 0, "far"], [52, 3, "near"]].map(([x, y, i]) => { logLeg({ owner: "gran." + i, fig: "gran", hip: R0.T([-20, -190]), knee: R0.T([100, -190]), ankle: R0.T([x, y - 20]), heel: R0.T([x - 12, y]), toe: R0.T([x + 38, y]), k: 1, headH: R.k * 0.72, fwd: [R.f, 0], fore: 0.7, planted: true, pelvis: R0.T([x, -190]) }); return shoe(R0, x, y); }).join("");
    const D0 = { near: { ...G34.near, G: null, W: null, l: [80, 72], bend: 1, pose: "rest", ang: 6 }, far: { ...G34.far, l: [76, 70], bend: 1, pose: "hold", ang: 0, hold: "cup", cup: st.cup ?? { steam: 1 } } }, s2 = { near: { ...st.near }, far: { ...st.far } };
    if (!st.near?.grip && !st.near?.wrist) { const arm0 = R0.T([44, -258]), lp = R0.T([58, -232]); s2.near.grip = mid(lp, arm0, ss(0, 0.5, st.rise ?? 0)); if ((st.rise ?? 0) > 0.3) { s2.near.pose = "rest"; s2.near.to = "grip"; s2.near.u = ss(0.3, 0.6, st.rise); } }
    if (!st.far?.grip && !st.far?.wrist) { const cd = ease(st.cupDown ?? 0), at = R0.T([76, -240]), dn = st.cupAt ?? R0.T([132, -120]); s2.far.grip = mid(at, dn, cd); if (st.cup === null) { delete D0.far.hold; D0.far.pose = "rest"; } }
    const near = limb(R, "gran.near", "old", coat ? "coat" : "grey", D0.near, s2.near), far = limb(R, "gran.far", "old", coat ? "coat" : "grey", D0.far, s2.far);
    return out(R, { back: ch.back, mid: ft + lap + ap + granTorso34(R, coat) + (coat ? "" : form(R, [[-48, -356], [0, -348], [43, -356], [44, -342], [0, -333], [-48, -342]], a, "", { sh: 0.02 })), front: ch.front, near, far, farIn: "front", tail: coat ? "" : shawl34(R), at: { ...atG(R, [14, -568], 36, { lap: [40, -330] }), cup: far?.at.grip, armRest: R0.T([44, -258]) } });
  }
  if (pose === "sill") {   // from behind on the doorstep; step 0..1 = one step out
    const u = clamp(st.step ?? 0), b = Math.sin(Math.PI * u), R = rig(100, [0, 0], st, [chestW(0, -440, 76, st, 1), leanW(0, -340, 130, lean + sw * 0.5 + 2 * b), leanW(0, 0, 300, 1.6 * b), ([x, y]) => [x, y - (4 * b + 6 * ease(u)) * ss(0, 1, (-10 - y) / 60)], swayW(-340, 330, st, 0.8)]), D0 = { near: { ...GF.near, W: [-61, -307 - 6 * b], pose: "relax" }, far: { ...GF.far, W: [61, -307 + 4 * b] } }, A = LB(R, D0, "coat");
    return out(R, { mid: granFront(R, st, true, true), ...A, farIn: "front", at: atG(R, [0, -572], 180, { sx: -46, sf: 46 }) });
  }
  if (pose === "ride") {   // seated sideways-straight in front of him; org = her seat on the horse; facing screen right; blow 0..1 = coat skirt streams back
    const b = clamp(st.blow ?? 0.5), t = st.t ?? 0, fl = Math.sin(t * 9 + 1) * 5 * b, dy = 160, R = rig(100, [0, -190], st, [chestW(0, -440, 76, st), leanW(-6, -340, 120, lean + sw * 0.5), ([x, y]) => [x - 4, y + dy - 3]]), R0 = rig(100, [0, -190], st, []), c = cloth.coat();
    const lap = form(R0, [[-52, -212], [-58, -180], [-50 - 26 * b, -120], [-44 - 54 * b, -60 + fl], [-40 - 70 * b, -14 - 10 * b + fl, 1], [0 - 30 * b, 0 + fl * 0.5], [54 - 14 * b, -2], [92 - 10 * b, -14, 1], [96, -90], [92, -160], [80, -198], [56, -212], [10, -218]], c, R0.fold([[10, -196], [14 - 14 * b, -100], [-10 - 40 * b, 6], [18 - 34 * b, 8], [34 - 10 * b, -100], [26, -196]], c.d, 0.6) + R0.fold([[-30, -196], [-34 - 20 * b, -110], [-46 - 60 * b, 4 + fl], [-26 - 50 * b, 6], [-16 - 14 * b, -110], [-14, -196]], c.d, 0.55) + R0.line([[60, -196], [62, -110], [54 - 12 * b, -10]], 0.7)) + [[36, -204], [46, -168], [50, -126]].map(([x, y]) => button(R0, x + 10, y)).join("");
    const D0 = { near: { ...G34.near, bend: 1, l: [80, 72], pose: "rest", ang: 4 }, far: { ...G34.far, bend: 1, l: [76, 70], pose: "rest", ang: 10 } }, g = R0.T([62, -222]), g2 = R0.T([70, -228]), near = limb(R, "gran.near", "old", "coat", D0.near, { grip: g, ...st.near }), far = limb(R, "gran.far", "old", "coat", D0.far, { grip: g2, ...st.far });
    return out(R, { mid: shoe(R0, 62 - 10 * b, 14, 0.95) + shoe(R0, 40 - 12 * b, 18, 0.95) + lap + granTorso34(R, true, true) + BTN.slice(0, 4).map((y) => button(R, plack34(y) - 9, y)).join(""), front: far?.low ?? "", near, far: { ...far, low: "" }, at: { ...atG(R, [12, -568], 46), seat: R0.T([0, -190]) } });
  }
  throw new Error(`granBody: no pose "${pose}"`);
}

// =====================================================================================================================================
// WHOLE PAIRS
// =====================================================================================================================================
const BODY = { kate: kateBody, tom: tomBody, gran: granBody }, HEAD = { kate: (o) => HD.kateHead(o), tom: (o) => HD.tomHead(o), gran: (o) => HD.granHead(o) };
export function person(who, pose, st, h = {}) {
  const b = BODY[who](pose, st), a = b.at.headAt, H = HEAD[who]({ expr: "calm", t: st.t ?? 0, seed: st.seed ?? 1, light: st.light, bodyYaw: a.yaw, ...a, ...h, yaw: h.yaw ?? a.yaw + (h.turn ?? 0), roll: (h.roll ?? a.roll) + (h.tip ?? 0) });
  return { b, h: H, at: b.at, svg: H.back + b.back + b.front + H.front + b.hands };
}

// a body that is only measured (never drawn) writes nothing in the limb logs
function quiet(f) { const G = globalThis, K = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"], old = K.map((q) => G[q]); K.forEach((q) => { G[q] = undefined; }); try { return f(); } finally { K.forEach((q, i) => { G[q] = old[i]; }); } }
const spl = (p) => ({ hb: p.h.back, b0: p.b.back, b1: p.b.front, hf: p.h.front, top: p.b.hands });
const missOf = (...P) => Math.max(...P.flatMap((p) => [p.b.at.miss.near, p.b.at.miss.far]));
const base = (o, more = {}) => ({ x: o.x ?? 540, y: o.y ?? 1500, k: o.k ?? 330, t: o.t ?? 0, light: o.light, ...more });
// 7: Tom at her ear behind his hand, his other fist in her sleeve; hush 0..1 = her own hand flies over her mouth. x, y = the base of Kate's neck
export function earPair(o = {}) {
  const k = o.k ?? 330, hu = clamp(o.hush ?? 0), tug = (o.tug ?? 0) * 0.05 * k, s0 = base(o, { seed: 1, chest: o.chest, ...o.kate }), K0 = quiet(() => person("kate", "bust", { ...s0, far: { hide: true } }, { bodyYaw: 38, turn: 0, ...o.kh })), m = K0.h.at.mouth ?? [K0.at.headAt.x + 0.14 * k, K0.at.headAt.y + 0.26 * k], rest = [s0.x + 0.4 * k, s0.y + 1.86 * k], u = ease(hu);
  const K = person("kate", "bust", { ...s0, far: { grip: mid(rest, [m[0], m[1] + 0.02 * k], over(hu, 0.03)), pose: "relax", to: "cover", u, side: -1, ang: lerp(-70, 40, u), bend: 1, layer: hu > 0.2 ? "split" : "back", bendMax: 60, touch: { id: "kate" }, cover: "her hand on her own mouth" } }, { bodyYaw: 38, ...(hu > 0.5 ? { expr: "hush" } : {}), ...o.kh });
  const tx = s0.x - 0.97 * k, ty = s0.y + 3.86 * k + 0.02 * k, st = base(o, { x: tx, y: ty, seed: 3, lean: 4, ...o.tom }), T0 = quiet(() => person("tom", "ear", { ...st, near: { hide: true }, far: { hide: true } }, { turn: 0, ...o.th })), tm = T0.h.at.mouth ?? [T0.at.headAt.x + 0.3 * k, T0.at.headAt.y + 0.25 * k];
  const T = person("tom", "ear", { ...st, near: { grip: [tm[0] + 0.13 * k, tm[1] - 0.04 * k], cover: "his hand hides his mouth" }, far: { grip: [K.at.sleeve[0] + 0.02 * k - tug, K.at.sleeve[1] + 0.62 * k] } }, { ...o.th });
  const a = spl(K), b = spl(T); return { svg: a.hb + a.b0 + a.b1 + a.hf + a.top + b.hb + b.b0 + b.b1 + b.hf + b.top, kate: K, tom: T, miss: missOf(K, T) };
}
// 10: Kate runs in from the right and pushes Grandma back into her chair. run 0..1 (two steps), push 0..1 (linear). x, y = floor under the chair
export function pushPair(o = {}) {
  const k = o.k ?? 300, run = clamp(o.run ?? 1), pu = clamp(o.push ?? 1), c = ss(0.55, 1, run), rk = -8.5 * Math.sin(Math.PI * clamp(pu / 0.62)) * (1 - 0.35 * pu) + 1.6 * Math.sin(Math.PI * clamp((pu - 0.62) / 0.38)), g = base(o, { seed: 2, rise: 0.9 * (1 - over(pu / 0.5, 0)), back: ss(0, 0.45, pu), rock: rk, cup: null, ...o.gran }), G = person("gran", "chair", g, { ...o.gh });
  const bump = Math.sin(Math.PI * clamp((pu - 0.1) / 0.55)), ex = g.x + (1.72 - 0.54 * ss(0, 0.26, pu) - 0.05 * bump) * k, ks = base(o, { x: ex + walkRoot(2) * k, flip: true, phase: 2 * run, seed: 1, u: c, lean: 4 * bump + 13 * ss(0, 0.24, pu) * (1 - 0.6 * ss(0.5, 1, pu)), ...o.kate }), K0 = quiet(() => kateBody("push", ks)), tg = [mid(G.at.shoulder, G.at.chest, 0.6), mid(G.at.shoulderFar, G.at.chest, 0.12)], q = ss(0.75, 1, run), gr = (h, i) => ({ grip: mid(h.grip, tg[i], q), touch: { id: "gran" } });
  const K = person("kate", "push", { ...ks, near: { ...gr(K0.at.handNear, 0) }, far: { ...gr(K0.at.handFar, 1) } }, { ...o.kh }), a = spl(G), b = spl(K);
  return { svg: a.hb + a.b0 + a.b1 + b.hb + b.b0 + a.hf + a.top + b.b1 + b.hf + b.top, gran: G, kate: K, miss: q >= 1 ? missOf(K) : 0 };
}
// 13-16, 18: under the table (key-I4). x, y = the floor under Kate. foot 0..1 (Tom's bare foot out), curl 0..1 (its toes), apart 0..1 (19: he moves away a hand's width)
export function underPair(o = {}) {
  const k = o.k ?? 330, s = base(o, { seed: 1, ...o.kate }), f = s.flip ? -1 : 1, ap = ease(o.apart ?? 0), T = person("tom", "under", base(o, { x: s.x + f * (0.726 + 0.42 * ap) * k, y: s.y - 0.145 * k, flip: s.flip, seed: 3, foot: o.foot ?? 0, curl: o.curl ?? 0, ...o.tom }), { ...o.th });
  const K = person("kate", "under", { ...s, near: { grip: mid(T.at.armRest, [s.x + f * 0.62 * k, s.y - 1.05 * k], ap), ...(o.kate?.near ?? {}) } }, { ...o.kh }), a = spl(K), b = spl(T);
  return { svg: b.hb + b.b0 + b.b1 + b.hf + b.top + a.hb + a.b0 + a.b1 + a.hf + a.top, kate: K, tom: T, miss: missOf(K, T) };
}
// 22: Kate hangs on to the red coat with both fists, Grandma bends and lifts her chin. bend 0..1, chin 0..1 (linear). x, y = the floor under Kate
export function clingPair(o = {}) {
  const k = o.k ?? 330, be = clamp(o.bend ?? 1), ch = clamp(o.chin ?? 1), g0 = base(o, { x: (o.x ?? 380) + (1.96 - 0.17 * (1 - ease(be))) * k, flip: true, seed: 2, u: be, ...o.gran }), G0 = quiet(() => granBody("bend", { ...g0, near: { hide: true }, far: { hide: true } })), lift = ease(ch);
  const K = person("kate", "cling", base(o, { x: o.x ?? 380, seed: 1, lean: 1.5 * Math.sin(2 * (o.t ?? 0)), near: { grip: G0.at.hold1 }, far: { grip: G0.at.hold2 }, ...o.kate }), { pitch: lerp(4, -14, lift), tip: lerp(6, -9, lift), ...o.kh }), cp = K.h.at.chin ?? K.at.neck;
  const rest = [g0.x - 0.5 * k, g0.y - 3.3 * k], u = over(clamp(ch * 1.6), 0.04), G = person("gran", "bend", { ...g0, near: { grip: mid(rest, [cp[0] + 0.05 * k, cp[1] + 0.13 * k], u), pose: "relax", to: "chin", u: clamp(ch * 1.6), side: -1, ang: lerp(-60, 14, clamp(ch * 1.6)), bend: -1, layer: "top", touch: { id: "kate" } }, far: { grip: mid(K.at.shoulderFar, K.at.chest, 0.05), pose: "palm", side: -1, ang: -10, bend: -1 } }, { ...o.gh }), a = spl(K), b = spl(G);
  return { svg: a.hb + b.hb + b.b0 + a.b0 + b.b1.replace(G.b.parts.near?.low ?? "", "") + a.b1 + b.hf + a.hf + a.top + b.top, kate: K, gran: G, miss: missOf(K, G) };
}
// 32, 33: Tom runs in from the right, she drops on her knees, he sinks into her arms. u 0..1 linear (0-.45 his two steps, .4-1 the hug closes), lookUp 0..1. x, y = the floor under Kate
export function hugPair(o = {}) {
  const k = o.k ?? 330, u = clamp(o.u ?? 1), run = clamp(u / 0.45), cl = clamp((u - 0.4) / 0.6), v = ease(cl), x = o.x ?? 440, look = ease(o.lookUp ?? 0), rn = run < 1;
  const tx = x + (1.02 + 0.2 * (1 - v)) * k, ts = base(o, { x: tx + (rn ? walkRoot(2, 0.8) * k : 0), flip: true, seed: 3, ...(rn ? { phase: 2 * run, reach: ss(0.5, 1, run), lean: -2 * ss(0.5, 1, run) } : { sink: cl, lookUp: o.lookUp ?? 0, lean: lerp(0, 4, v) - 5 * look }), ...o.tom }), pose = rn ? "run" : "hug", hd = { ...(rn ? {} : { turn: 0 }), ...o.th };
  const ks = base(o, { x, seed: 1, drop: lerp(0.45, 1, over(clamp(u / 0.6), 0.03)), lean: lerp(0, 3, v), ...o.kate }), K0 = quiet(() => kateBody("kneelHug", ks)), T0 = quiet(() => tomBody(pose, ts)), q = ss(0, 0.55, cl);
  const T = person("tom", pose, { ...ts, near: rn ? undefined : { grip: mid(T0.at.handNear.grip, K0.at.side, q), l: [0.66, 0.6] }, far: rn ? undefined : { grip: mid(T0.at.handFar.grip, K0.at.chest, q) } }, hd);
  const K = person("kate", "kneelHug", { ...ks, near: { grip: mid([x + 0.8 * k, ks.y - 1.7 * k], mid(T0.at.back, T0.at.chest, 0.4), over(clamp((u - 0.3) / 0.45), 0.03)), side: 1, ang: lerp(-20, 12, v), pose: "palm", to: "chest", u: v }, far: { grip: mid([x + 0.9 * k, ks.y - 2.0 * k], mid(T0.at.shoulder, T0.at.back, 0.5), over(clamp((u - 0.3) / 0.45), 0.03)), pose: "palm", to: "chest", u: v } }, { tip: lerp(0, 5, v), ...o.kh }), a = spl(K), b = spl(T), kn = K.b.parts.near?.low ?? "", tn = T.b.parts.near?.low ?? "";
  return { svg: a.hb + b.hb + b.b0 + a.b0 + a.b1.replace(kn, "") + b.b1.replace(tn, "") + tn + b.hf + b.top + kn + a.hf + a.top, kate: K, tom: T, miss: rn ? 0 : missOf(K, T) };
}
