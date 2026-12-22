// Teke Teke: THE TABLE SCENE, who sits how (Opus 5.6, 22 Dec 2026, Jonny's notes 2: fix/JONNY-2.md part B). Used by legend-tt-scene-b.mjs for 20, 22-24, 26, 27, 29, 30.
// ONE rule: everybody sits BEHIND the table, the quilt over the lap, both elbows ON the wood, forearms folded; at least 50 px of free wood between two girls. No arm is typed in a shot.
// ============================== USAGE ==============================
//   SEAT[view][who] = { x, y (head centre), k, eY (the elbows' height on the wood) }   TOP[view] = [far edge y, near edge y] (the tables themselves: legend-tt-home-room.mjs TABLES)
//   const m = mika(view, st, head)     st: t, breath, sh, lean, rim, seat (change), back 0..1 (she draws the folded arms to her), wipe 0..1 (front hand at her cheek), quilt 0..1 (she holds the quilt at her chest), bare: no arms on the wood
//   const h = hana(view, st, head)     st: t, stage, lean, rim, seat, tap [t ...] (the front ELBOW knocks), offer 0..1 + to [x, y] (her closed hand holds the scarf out there), rise 0..1 + low (ALONEH: chin on her arms, then she draws herself up)
//      -> { b, h, neck, nk, body, arms, over, C }     DRAW: S.back, scarf.back, head backs (h.back), body, lap(...), S.mid, drape(...), arms, scarf.front, head fronts, over (what lies over scarf and head)
//   lap(view, fig, up)  the quilt over her lap (up 0..1 = pulled up to her chest)       drape(view, fig, o)  the scarf's end: down her chest, over the wood, over the front edge
//   offerCloth(view, fig, v)  the same end while she holds it out (v 0 = the drape): { svg between hand.under and hand.over }
import * as TT from "./legend-tt-look.mjs"; import * as H from "./folklore/cast/tt-half.mjs"; import { mikaHead, hanaHead, blinkAt, girlBody } from "./folklore/cast/tt-girls.mjs";
import { limb, skin } from "./folklore/cast/tt-hands.mjs"; import { cloth } from "./folklore/cast/tt-scarf.mjs"; import { quilt } from "./legend-tt-home-kit.mjs";
import { solid, tube, path, sample, l2, line, lw, needles, fill } from "./folklore/cast/tt-ink.mjs";
const { M, E, lerp, clamp, mix, hash } = TT, K0 = { s: 1, t: 0 }, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, t) => sm((t - a) / (b - a));
export const TOP = { ROOM: [1086, 1192], TWO: [1246, 1402], SHADOW: [1412, 1600], ALONEM: [1318, 1520], ALONEH: [1322, 1530], UNDER: [900, 1300] };
export const SEAT = {
  ROOM: { mika: { x: 292, y: 726, k: 288, eY: 1150 }, hana: { x: 788, y: 726, k: 288, eY: 1150 } },
  TWO: { mika: { x: 262, y: 806, k: 362, eY: 1348 }, hana: { x: 818, y: 806, k: 362, eY: 1348 } },
  SHADOW: { mika: { x: 390, y: 868, k: 476, eY: 1528 }, hana: { x: 1014, y: 948, k: 390, eY: 1500 } },
  ALONEM: { mika: { x: 480, y: 780, k: 470, eY: 1440 } },
  ALONEH: { hana: { x: 560, y: 1108, k: 500, eY: 1448 } },
  UNDER: { hana: { x: 740, y: 952, k: 330, eY: 1172 } },   // 21: she lies on her belly on the mats, chin on the same folded arms as in 29 (low: true)
};
const Z = { ROOM: 1, TWO: 1.42, SHADOW: 1.75, ALONEM: 1.75, ALONEH: 1.8 };
// the fold: screen left arm in FRONT, screen right arm behind it, each hand comes to rest at the other elbow
const FOLD = { l: { e: [-.5, .02], w: [.09, .06], ang: 3 }, r: { e: [.5, -.03], w: [-.07, -.12], ang: 178 } };
export const joints = (s, sh = [[s.x - .42 * s.k, s.y + .96 * s.k], [s.x + .42 * s.k, s.y + .96 * s.k]]) => { const p = ([a, b]) => [s.x + a * s.k, s.eY + b * s.k]; return { l: { s: sh[0], e: p(FOLD.l.e), w: p(FOLD.l.w), ang: FOLD.l.ang }, r: { s: sh[1], e: p(FOLD.r.e), w: p(FOLD.r.w), ang: FOLD.r.ang } }; };
const lift = (t, taps) => { let v = 0; for (const q of taps ?? []) { const d = t - q; if (d > -.16 && d <= 0) v = Math.max(v, Math.sin(Math.PI * clamp((d + .16) / .16) ** 1.4)); } return v; };
const below = (svg, y) => { const i = TT.uid("bt"); return `<clipPath id="${i}"><rect x="-400" y="${Math.round(y)}" width="1900" height="1600"/></clipPath><g clip-path="url(#${i})" opacity=".995">${svg}</g>`; };   // opacity: one layer, clipped once (else the ink under every fill shows as a hairline along the clip)
const over = (view, s) => TOP[view][0] - .22 * s.k;   // above this line an arm is behind the lap quilt's top anyway

// ---------- Hana's sleeve: the school coat, one tube from the shoulder round the elbow; torn at its end (cut = how far down the forearm it reaches: 0.9 stage 2, 0.3 stage 3)
function sleeve(j, k, cut, stage) {
  const { s, e, w } = j, w0 = lw(k), F = sample([e, w], 8), n = Math.max(2, Math.round(8 * cut)), fore = F.slice(0, n + 1), U = sample([s, l2(l2(s, e, .5), [s[0] + Math.sign(e[0] - s[0]) * .1 * k, (s[1] + e[1]) / 2], .5), e], 5), up = tube(U, (u) => k * lerp(.165, .142, u), { root: true });
  const L = [], R = [], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c = Math.cos(a), q = Math.sin(a), hw = (i) => k * lerp(.14, .125, i / n); fore.forEach((p, i) => { L.push([p[0] + q * hw(i), p[1] - c * hw(i)]); R.push([p[0] - q * hw(i), p[1] + c * hw(i)]); });
  const teeth = []; for (let i = 1; i < 6; i++) { const p = l2(L[n], R[n], i / 6), z = (i % 2 ? .055 + .03 * hash(i * 3.1) : -.015) * k; teeth.push([p[0] + c * z, p[1] + q * z, 1]); } L[n] = [...L[n], 1]; R[n] = [...R[n], 1];
  const root = [2.3, Math.PI, 3.98].map((v) => [e[0] + Math.cos(a + v) * .14 * k, e[1] + Math.sin(a + v) * .14 * k]);
  const dkF = line(fore.map((p) => [p[0] - q * .085 * k, p[1] + c * .085 * k]), k * .1, M.coatD, { a: .05, b: .02, st: 1 }), liF = line(fore.map((p) => [p[0] + q * .095 * k, p[1] - c * .095 * k]), w0 * .7, M.coatL, { a: .3, b: .3, st: 1 }), sd = Math.sign(e[0] - s[0]) || 1;
  const dkU = line(U.map((p) => [p[0] + sd * .1 * k, p[1]]), k * .11, M.coatD, { a: .05, b: .02, st: 1 }), fold = line([[e[0] - sd * .11 * k, e[1] - .12 * k], [e[0] - sd * .02 * k, e[1] - .09 * k], [e[0] + sd * .05 * k, e[1] - .04 * k]], w0 * .7, mix(M.coatD, E.ink, .5), { st: 2 });
  return solid([{ d: path(up), f: M.coat, in: dkU }, { d: path([...L, ...teeth, ...R.reverse(), ...root]), f: M.coat, in: dkF + liF + fold }], { w: w0, rim: stage >= 3 ? E.rimIce : null, ry: -.7, rw: .4 }) + (stage >= 3 ? needles(U.slice(1, 6).map((p) => [p[0], p[1] - k * .1]), k, 4, { n: 6, len: .05 }) : "");
}
// one arm, shoulder to fingertips. m = "l" | "r"; o: pose, to2, u, side, ang, cut, stage, rim
function arm(who, m, j, k, o = {}) {
  const l = m === "l", st3 = who === "hana" && (o.stage ?? 2) >= 2.6, go = (sk) => limb({ from: j.s, elbow: j.e, wrist: j.w, pose: o.pose ?? "lay", to2: o.to2, u: o.u, ang: o.ang ?? j.ang, side: o.side ?? (l ? 1 : -1), bend: l ? -1 : 1, k, who, stage: o.stage, sleeve: who === "hana" ? "none" : "knit", flexMax: 80, holds: o.holds, touch: o.touch, owner: `${who}.${l ? "near" : "far"}`, fore: .9, ...(sk ? { skin: sk } : {}) }), r = go(), H3 = st3 ? go({ f: mix(M.h3skin, M.black, .72), s: M.black, l: M.blackL }) : r;
  const sl = who === "hana" ? sleeve({ ...j, e: r.elbow }, k, o.cut ?? (st3 ? .34 : l ? .86 : .7), o.stage ?? 2) : "";
  return { arm: r.arm, under: H3.under, over: H3.over, sleeve: sl, at: r.at, svg: r.arm + r.under + r.over + sl };
}
const bend3 = (a, b, u, h) => { const p = l2(a, b, u); return [p[0], p[1] - h * Math.sin(Math.PI * clamp(u))]; };

// ============================== MIKA
export function mika(view, st, head = {}) {
  const s = { ...SEAT[view].mika, ...st.seat }, k = s.k, b = girlBody("mika", "table", { x: s.x, y: s.y, k, t: st.t, breath: st.breath ?? 1, sh: st.sh, lean: st.lean, rim: st.rim, near: { hide: true }, far: { hide: true } }), a = b.at.arms, h0 = b.at.headAt;
  const h = mikaHead({ ...h0, t: st.t, rim: st.rim, yaw: 40, expr: "uneasy", blink: blinkAt(st.t, 1), ...head, x: h0.x + (head.dx ?? 0) * k, y: h0.y + (head.dy ?? 0) * k, roll: h0.roll + (head.roll ?? 0) }), J = joints(s, [a.l, a.r]), f = st.fist ?? 0, bk = sm(st.back ?? 0), wp = sm(st.wipe ?? 0);
  J.l.w = [J.l.w[0] - .1 * bk * k, J.l.w[1] - .1 * bk * k]; J.r.w = [J.r.w[0] + .1 * bk * k, J.r.w[1] - .06 * bk * k]; J.l.e[1] -= .1 * bk * k; J.r.e[1] -= .06 * bk * k;
  let overS = "", lo = { pose: "lay", to2: "fist", u: Math.max(f, bk * .7) }; const ro = { pose: "lay", to2: "fist", u: Math.max(f, bk * .7) };
  if (st.quilt !== undefined) {   // 20: both arms round the quilt she pulls up to her chest, all of it in FRONT of the quilt and behind the table
    const u = sm(st.quilt), P = (x, y) => [s.x + x * k, s.y + y * k], q = (v, x) => l2(P(x * 1.5, 1.8), P(x, 1.02), v); J.l.e = l2(P(-.54, 1.72), P(-.62, 1.3), u); J.r.e = l2(P(.54, 1.72), P(.64, 1.28), u); J.l.w = q(u, -.17); J.r.w = q(u, .2); J.l.ang = lerp(60, -28, u); J.r.ang = lerp(120, 208, u); lo = ro.pose = "fist"; lo = { pose: "fist" }; ro.to2 = undefined;
  }
  if (wp > 0) { J.l.e = bend3(J.l.e, [s.x - .84 * k, s.y + 1.22 * k], wp, .05 * k); J.l.w = l2(J.l.w, [s.x - .47 * k, s.y + .58 * k], wp); J.l.w[0] -= Math.sin(Math.PI * wp) * .28 * k; J.l.ang = lerp(3, -66, wp); }
  const R = arm("mika", "r", J.r, k, ro), L = arm("mika", "l", J.l, k, { ...lo, touch: wp > 0 ? { id: "mika" } : undefined }), whole = R.arm + (wp > .02 ? "" : L.arm) + a.cap + R.under + R.over + (wp > .02 ? "" : L.under + L.over);   // hands last: each lies ON the other sleeve
  if (wp > .02) overS = L.svg;   // the wiping arm passes in front of scarf and head, all of it, from the shoulder
  return { who: "mika", s, b, h, J, back: h.back + b.back, neck: b.at.neck, body: b.front + whole, arms: st.quilt !== undefined ? "" : below(whole, over(view, s)), nk: "", over: overS, whole, hand: L.at };
}
// ============================== HANA
const SP = [[0, -.36], [0, -.1], [0, .16], [0, .5], [0, .9]], SW = [.17, .44, .43, .4, .38];
export function hana(view, st, head = {}) {
  const s = { ...SEAT[view].hana, ...st.seat }, k = s.k, stage = st.stage ?? 2, r = st.rise ?? 1, low = st.low ? 1 - sm(r) : 0, hy = s.y - (st.low ? .34 * k * (1 - low) : 0), upS = st.low ? lerp(.36, .2, low) : 0;
  // low: the chin lies on the folded arms, the shoulders stand beside the cheeks; the back is behind the head
  const sp = SP.map(([x, y], i) => [x, y - (st.low ? [.5, .52, .4, .2, 0][i] * (.45 + .55 * low) : 0)]), b = H.halfBody("hana", "table", { x: s.x, y: hy + .98 * k, k, t: st.t, stage, lean: st.lean ?? 0, rim: st.rim, arms: false, spine: sp, w: SW }), a = b.at.headAt;
  const h = hanaHead({ ...a, t: st.t, stage, rim: st.rim, yaw: -40, expr: "open", ...head, x: a.x + (head.dx ?? 0) * k, y: a.y + (head.dy ?? 0) * k, roll: a.roll + (head.roll ?? 0) }), nk = H.neckOf(b.at.neckRoot, h.at.neckTop, k, { who: "hana", stage, talk: head.talk, t: st.t });
  const sy = st.low ? lerp(.46, .3, low) : .93, sx = st.low ? lerp(.45, .52, low) : .42, le = (st.lean ?? 0) * .012 * k, J = joints(s, [[s.x - sx * k + le, hy + sy * k], [s.x + sx * k + le, hy + sy * k]]), tp = lift(st.t, st.tap), of = st.offer ?? 0, v = ss(.3, 1, of);
  J.l.e = [J.l.e[0] - .05 * tp * k, J.l.e[1] - Math.min(.19 * k, 54) * tp]; J.l.w[1] -= .03 * tp * k; J.l.s = [J.l.s[0], J.l.s[1] - .05 * tp * k];
  let lo = { stage }, hold = null; if (of > 0) {   // the hand slides back to the scarf's end, closes round it, and holds it out; the elbow stays where it is
    const g0 = [s.x - .06 * k, s.eY - .02 * k], to = st.to, c = of < .3 ? sm(of / .3) : 1, tip = [to[0], to[1]], w1 = l2(J.l.w, [g0[0] - .16 * k, g0[1]], c); const w = bend3(w1, tip, v, .15 * k); J.l.ang = lerp(3, -158, v); J.l.w = w; J.r.w[0] += .2 * k * c; lo = { stage, pose: "lay", to2: "grip", u: c, side: 1, holds: "scarf", cut: lerp(.86, .7, c) };
  }
  const R = arm("hana", "r", J.r, k, { stage }), L = arm("hana", "l", J.l, k, lo);
  if (of > 0) hold = { under: R.arm + R.sleeve + R.over + L.arm + L.sleeve + L.under, over: L.over, grip: L.at.grip, v };
  const whole = R.arm + R.sleeve + L.arm + L.over + L.sleeve + R.over;
  return { who: "hana", s, y: hy, rise: 1 - low, b, h, J, back: b.back + h.back, neck: b.at.neck, body: b.front + whole, arms: st.low ? whole : hold ? below(hold.under, over(view, s)) : below(whole, over(view, s)), nk, over: "", hold, whole, hand: L.at };
}

// ---------- the quilt over her lap: a soft roll in front of the belly, behind the table's far edge; up = pulled up to the chest
export function lap(view, f, up = 0, o = {}) {
  const s = f.s, k = s.k, far = TOP[view][0], z = Z[view], e = sm(up), hw = lerp(.74, .9, e) * k, top = lerp(far - .1 * k, s.y + .74 * k, e), sd = f.who === "mika" ? 5 : 8;
  return quilt(K0, (u, v) => { const a = u * 2 - 1, X = s.x + a * hw * lerp(1, 1.12, v), y0 = lerp(far + 6, top, Math.max(0, 1 - Math.abs(a) ** lerp(2.6, 4.5, e)) ** .7) + 5 * z * Math.sin(u * 17 + sd) + (o.dip ?? 0) * Math.cos(a * 1.57) * k; return [X, lerp(y0, far + 16 * z, v)]; }, 4, up > .25 ? 2 : 1, { seed: sd, cells: f.who === "mika" ? [3, 6, 2, 13, 5, 3, 8, 6] : [2, 8, 3, 6, 13, 5], shade: [[.2, .05, .35], [.78, .06, .35]], lit: [[.5, .05, .2]], w: 5.5, res: 26 });
}
// ---------- the scarf's end: down her chest, flat over the wood (under her arms), one fold at the front edge, then it hangs on the quilt
const drapePts = (view, f, o = {}) => { const s = f.s, k = s.k, [far, near] = TOP[view], x = s.x + (o.x ?? -.06) * k, ed = near + 14 * Z[view]; return [[f.neck.x + (o.x ?? -.06) * .5 * k, f.neck.y + .2 * k], [x - .01 * k, lerp(f.neck.y + .2 * k, s.eY, .5)], [x, s.eY - .02 * k], [x + .03 * k, ed - 8], [x + .035 * k, ed + (o.len ?? .16) * k]]; };
export function drape(view, f, o = {}) {
  const P = drapePts(view, f, o), k = f.s.k, w = .142 * k, ed = P[3], sh = `<path d="${path([[ed[0] - w * 1.1, ed[1] + 6], [ed[0] + w * 1.5, ed[1] + 6], [ed[0] + w * 1.7, P[4][1] + .3 * k], [ed[0] - w * .7, P[4][1] + .33 * k]])}" fill="${E.ink}" opacity=".35"/>`;
  const e2 = [[ed[0] - w, ed[1] + 2], [ed[0], ed[1] + 7], [ed[0] + w, ed[1] + 1]];
  return sh + cloth(P, { k, end: true, seed: 4, shade: 1, swing: .03 * Math.sin((o.t ?? 0) * 1.7) }) + line(e2, lw(k) * 1.1, M.scarfDD, { a: .05, b: .05 }) + line(e2.map(([a, b]) => [a, b + .05 * k]), k * .035, M.scarfL, { a: .2, b: .2, op: .7 });
}
export function offerCloth(view, f, o = {}) {
  const D0 = drapePts(view, f, o), P0 = [D0[0], l2(D0[0], D0[1], .6), D0[1], D0[2], D0[3], D0[4]], g = f.hold.grip, v = f.hold.v, k = f.s.k, n = P0[0], t = o.t ?? 0, sw = .025 * k * Math.sin(t * 3.4), P1 = [n, [lerp(n[0], g[0], .5), lerp(n[1], g[1], .5) + .16 * k], [g[0] + .1 * k, g[1] - .1 * k], g, [g[0] - .02 * k + sw * .5, g[1] + .2 * k], [g[0] + sw, g[1] + .4 * k]];
  return cloth(P0.map((p, i) => i === 3 ? (v > 0 ? g : p) : l2(p, P1[i], v)), { k, w: lerp(.142, .12, v), end: true, seed: 4, shade: 1, swing: .1 * (1 - v) + .05 * Math.sin(t * 5) });
}

// ---------- 22: the quilt over a hidden girl. grow 0..1 = it swells to her height, fall 0..1 = it slides off: first off the crown, last off the shoulders. hood = the half that slides down behind her, front = the half before her (draw it last)
export function mantle(view, s, grow, fall) {
  const k = s.k, far = TOP[view][0], Hm = grow * (far - s.y + .68 * k), W = .98 * k, out = sm(grow) * (1 - sm(fall)), shp = (a) => Math.max(0, 1 - Math.abs(a) ** 2.7) ** .62, wob = (a, b) => 7 * Math.sin(a * 9 + b * 4 + fall * 5), base = (a) => far + 14 + 92 * out * (1 - Math.abs(a) ** 5), q = (topF, sd, w) => quilt(K0, (u, v) => { const a = u * 2 - 1, y1 = base(a), y0 = Math.min(y1 - 2, topF(a)); return [s.x + a * W * w * (1 + .05 * v) + wob(v * 2, a) * .5, lerp(y0, y1, v) + (v < 1 ? wob(a, v) * out : 0)]; }, 5, 3, { seed: sd, cells: [2, 13, 3, 6, 8, 5, 3, 2, 6], shade: [[.18, .06, .42], [.8, .07, .42], [.62, .03, .28]], lit: [[.42, .06, .26]], w: 5.5, res: 26 });
  const hood = fall <= 0 ? "" : q((a) => far - Hm * shp(a) * (1 - ss(.12, .95, fall)), 9, 1), cen = ss(0, .62, fall), sid = ss(.16, 1, fall);
  return { hood, front: grow < .02 || fall >= .93 ? "" : q((a) => { const c = Math.exp(-((a / .5) ** 4)); return far + 14 - (Hm * shp(a) + 14) * (1 - lerp(sid, cen, c)); }, 9, 1) };
}
