// La Llorona: THE HEADS. Lucía 9, Mateo 5, the dead boy 7, Mama 32. Opus 5.6, 30 Dec 2026. Skull, turning and ears from br-heads.mjs; eyes, brows, nose, mouth and hair are drawn here after design/look/k01-look.jpg.
// ============================== USAGE ==============================
//   head({ who, x, y, k, yaw, pitch, roll, expr, look, talk, blink, tear, t, cover, wetU, .. }) -> { back, front, at }      who: lucia | mateo | boy | mama
//   x, y = head centre; k = px per head height; yaw + = faces screen right, 180 = from behind; pitch + = down; roll + = clockwise.   look [x, y] -1..1 on the screen (never both 0 for long)
//   expr: a name of LLR_EXPR | { from, to, u } | { name, ...fields }       wetU 0..1 = drops that stand and run on the face (default .55)       cover: true = a hand lies on the mouth: no mouth is drawn, the cheeks are pressed
//   lucia: plaits: true | false (false = without, for a picture that only shows the face)      boy: warm 0..1 (0 dead and dripping .. 1 alive and dry)      mama: hairOver 0..1
//   at = { crown, chin, mouth, eyeL, eyeR, nose, ear, neckTop, .. } screen px       skinOf(who) -> { f, s, l }       warmth(u, fn) = the boy's skin in fn at warmth u
// EXPR_OF: which feeling in which shot (ACTING.md). a > b = { from: a, to: b, u }
//   shot   lucia                         mateo                       boy                       mama
//    1     shock (cover)                 fear                        hush
//    2     annoyed                       curious                     hush
//    3     annoyed > calm                curious                     tired > bored
//    4     calm > understands            fear                        looksDown
//    5     decides                       curious                     tired
//    6     decides                       seesIt                      wantsHand
//    7     hit                           fear                        kindSmall
//    8                                                                                         shouts, sobs
//    9     understands                   knowsSong                   longLook
//   10     terror                        wants
//   11     terror                        wants > fear                longLook
//   12     shutTight                     seesIt
//   13     hopes                         seesIt
//   14     hopes > hit                   seesIt                      hush
//   15     lovePanic                     muffled (cover)             hush
//   16     lovePanic                     givesIn (cover)             tired
//   17     breathesOut                   quiet                       looksDown
//   18     understands > hit
//   19     ashamed                       quiet
//   20     screams                       fear                        covers
//   21     joyCry                        fear                        covers
//   22     joyCry                        seesIt
//   23     asks                          noNo
//   24     impatient                     looksAtUs > givesIn
//   25     joyCry                        stiff
//   26     joyCry > frozenSmile          stiff                                                 searches, calls
//   27     frozenSmile                   stiff                       warmHush (warm 1)
// ===================================================================
import * as LL from "../../legend-llr-look.mjs";
import * as BH from "./br-heads.mjs";
import { HAIR_KIT } from "./bn-heads.mjs";
const { M, INK, lerp, clamp, hash, mix, uid, R1, sm } = LL, { curve, fillP, oval, brush, brushD, KIT, sm: smb } = BH, { clip, WOMAN } = KIT, { plait, hangP, combOf, CHILD } = HAIR_KIT, D2R = Math.PI / 180, SKB = CHILD; void smb;
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// ---------- feelings. open 1 = the whole round eye, .5 = the lid over half the iris, > 1 = white all round. low = lower lid pushed up. bi bo = brow inner / outer end up. kn = brows together. mo open, mr round, ms smile, mw width, te teeth, press, tear, red, bl blush, cheek, iris size, hold 1 = hardly blinks
export const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .05, mw: .92, mr: 0, my: 0, shut: 0, press: 0, bl: .45, te: 0, tr: 0, iris: 1, tear: 0, cheek: 0, red: 0, hold: 0 };
export const LLR_EXPR = {
  calm: {},
  // ---- Lucía
  shock: { open: 1.22, bi: .052, bo: -.012, kn: .55, mo: .046, ms: -.4, mw: .95, te: 1, iris: .9, bl: .15, hold: 1 }, annoyed: { open: .82, low: .12, bi: -.022, bo: .012, kn: 1, mo: .012, ms: -.5, mw: .9, te: 1, bl: .6, hold: .6 }, understands: { open: 1.12, bi: .03, bo: -.004, kn: .25, mo: .02, ms: -.12, mw: .72, bl: .2, hold: 1 }, decides: { open: .86, low: .1, bi: -.012, bo: .006, kn: .8, ms: -.22, mw: .84, press: .8, bl: .4, hold: 1 },
  hit: { open: 1.2, bi: .056, bo: -.008, kn: .35, mo: .034, mr: .3, ms: -.35, mw: .74, iris: .9, bl: .1, hold: 1 }, hopes: { open: 1.1, bi: .04, bo: -.004, mo: .03, ms: .22, mw: .82, te: .6, bl: .6, tear: .2, hold: .8 }, terror: { open: 1.34, bi: .062, bo: -.006, kn: .7, mo: .1, mr: .25, ms: -.4, mw: 1.02, te: 1, iris: .8, bl: .1, hold: 1 }, lovePanic: { open: 1.12, low: .06, bi: .064, bo: -.022, kn: .7, mo: .014, ms: -.45, mw: .86, te: .8, press: .3, tear: .5, red: .3, bl: .4, hold: .8 },
  shutTight: { shut: 1, bi: .03, bo: -.012, kn: 1, ms: -.35, mw: .84, press: .8, bl: .4 }, breathesOut: { open: .5, low: .1, bi: .036, bo: -.016, mo: .032, mr: .6, ms: .1, mw: .62, bl: .6, hold: .5 }, ashamed: { open: .58, low: .06, bi: .058, bo: -.026, kn: .35, ms: -.5, mw: .74, press: .5, tear: .6, red: .4, bl: .7, hold: 1 }, screams: { open: .72, low: .22, bi: .05, bo: -.016, kn: 1, mo: .17, mr: .35, ms: -.35, mw: 1.12, te: 1, tear: .9, red: .5, bl: .8, hold: 1 },
  relieved: { open: .96, low: .24, bi: .034, bo: -.004, mo: .036, ms: .82, mw: 1.06, te: 1, tear: .22, red: .2, bl: .8, cheek: .55, hold: .6 }, joyCry: { open: .74, low: .4, bi: .06, bo: -.012, mo: .075, ms: 1.0, mw: 1.24, te: 1, tear: .95, red: .4, bl: 1, cheek: .8, hold: .6 }, impatient: { open: .9, low: .16, bi: .014, bo: .004, kn: .5, mo: .034, ms: .3, mw: 1.0, te: 1, tear: .35, bl: .8, hold: .6 }, frozenSmile: { open: 1.2, bi: .05, bo: -.008, kn: .1, mo: .026, ms: .72, mw: 1.14, te: 1, iris: .86, bl: .3, hold: 1 }, asks: { open: 1.06, bi: .04, bo: -.004, kn: .4, mo: .02, ms: -.2, mw: .74, bl: .4, hold: .7 },
  // ---- Mateo
  fear: { open: 1.2, bi: .058, bo: -.014, kn: .4, mo: .042, mr: .15, ms: -.35, mw: .84, te: .35, iris: .92, bl: .4, hold: 1 }, curious: { open: 1.08, bi: .022, bo: .016, ms: .1, mw: .66, mo: .012, bl: .7, iris: 1.06, hold: .8 }, knowsSong: { open: .96, low: .1, bi: .03, bo: .004, ms: .62, mw: .92, bl: .9, cheek: .2, hold: .9 }, wants: { open: 1.1, bi: .046, bo: -.002, mo: .034, ms: .26, mw: .74, bl: .8, iris: 1.06, hold: 1 }, seesIt: { open: 1.32, bi: .05, bo: .006, mo: .07, mr: .7, ms: -.15, mw: .7, iris: .84, bl: .15, hold: 1 }, muffled: { open: 1.28, bi: .068, bo: -.012, kn: .7, ms: -.2, tear: .5, iris: .88, bl: .8, hold: 1 }, givesIn: { open: .62, low: .06, bi: .06, bo: -.024, kn: .1, ms: -.35, mw: .72, tear: .75, red: .3, bl: .6, hold: .8 },
  quiet: { open: .86, bi: .034, bo: -.012, ms: -.22, mw: .68, bl: .4, hold: 1 }, noNo: { open: 1.02, bi: .066, bo: -.018, kn: .5, ms: -.55, mw: .74, press: .6, tear: .3, bl: .5, hold: .7 }, looksAtUs: { open: 1.16, bi: .056, bo: -.016, kn: .15, ms: -.3, mw: .66, iris: 1.0, tear: .3, bl: .3, hold: 1 }, stiff: { open: 1.3, bi: .046, bo: -.004, mo: .012, ms: -.15, mw: .6, iris: .78, bl: 0, hold: 1 },
  // ---- the boy. His lids are heavy by themselves (cast.heavy)
  hush: { open: .92, bi: .034, bo: -.02, ms: -.1, mw: .72, mo: .012, mr: .3, bl: 0, hold: .8 }, tired: { open: .8, bi: .026, bo: -.016, ms: -.08, mw: .84, bl: 0, hold: .5 }, bored: { open: .66, bi: .008, bo: -.008, ms: -.28, mw: .8, bl: 0, hold: .6 }, looksDown: { open: .58, bi: .036, bo: -.018, ms: -.22, mw: .76, bl: 0, hold: .8 }, wantsHand: { open: 1.0, bi: .054, bo: -.018, mo: .012, ms: -.14, mw: .7, iris: 1.05, bl: 0, hold: 1 }, kindSmall: { open: .82, low: .1, bi: .03, bo: -.012, ms: .66, mw: 1.02, bl: 0, cheek: .1, hold: .6 }, longLook: { open: .98, bi: .032, bo: -.016, ms: -.04, mw: .74, bl: 0, hold: 1 }, covers: { shut: 1, bi: .05, bo: -.014, kn: 1, ms: -.5, mw: .86, press: .8, bl: 0 }, warmHush: { open: 1.12, bi: .04, bo: -.008, mo: .012, mr: .3, ms: .12, mw: .72, bl: 1, hold: 1 },
  // ---- Mama
  shouts: { open: 1.02, low: .12, bi: .066, bo: -.022, kn: .9, mo: .18, mr: .1, ms: -.5, mw: 1.16, te: 1, tear: .95, red: .5, bl: .5, hold: .7 }, calls: { open: 1.0, low: .08, bi: .06, bo: -.018, kn: .6, mo: .11, mr: .3, ms: -.3, mw: .98, te: 1, tear: .7, red: .4, bl: .5, hold: .7 }, searches: { open: 1.14, low: .02, bi: .062, bo: -.016, kn: .6, mo: .032, ms: -.4, mw: .9, te: 1, tear: .5, red: .3, bl: .4, hold: 1 }, sobs: { open: .4, low: .26, bi: .07, bo: -.028, kn: .8, mo: .06, ms: -.6, mw: 1.06, te: 1, tear: 1, red: .6, bl: .6 },
};
export const expression = (q) => { if (q == null) return { ...B0 }; if (typeof q === "string") { if (!LLR_EXPR[q]) throw new Error(`llr heads: no expr "${q}" (have ${Object.keys(LLR_EXPR).join(", ")})`); return { ...B0, ...LLR_EXPR[q] }; } if (q.from !== undefined) { const a = expression(q.from), b = expression(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; } return { ...expression(q.name ?? "calm"), ...q }; };
export const holdOf = (q) => expression(q).hold;
// ---------- the boy between dead and warm
const WARM = { u: 0 }; export const warmth = (u, fn) => { const k = WARM.u; WARM.u = clamp(u); try { return fn(); } finally { WARM.u = k; } }; export const warmNow = () => WARM.u;
const SK = { lucia: "skLu", mateo: "skMo", boy: "skDe", mama: "skMa" }; SK.mateo = "skMa"; SK.mama = "skMo";   // names in the look module: skMa = MAteo, skMo = MOther
export const skinOf = (who) => { const n = SK[who]; if (!n) throw new Error(`llr heads: nobody called "${who}"`); const g = (k) => ({ f: M[k], s: M[k + "S"], l: M[k + "L"] }), a = g(n); if (who !== "boy" || WARM.u <= 0) return a; const b = g("skWa"); return { f: mix(a.f, b.f, WARM.u), s: mix(a.s, b.s, WARM.u), l: mix(a.l, b.l, WARM.u) }; };

// ===================================================================  FEATURES
const full = (v) => (1 - Math.min(1, Math.abs(v)) ** 2.15) ** .6, NE = 13;
function eye([cx, cy, w, h, pr], side, env) {
  const { Pf, k, C, c, li, lw, small, X, G, lt, look, blink } = env, H = h / 2, op = X.open * (1 - .42 * (c.heavy ?? 0)), big = 1 + .16 * clamp(op - 1, 0, .5) / .5 * 1, sad = clamp(X.bi - X.bo, -.06, .09), U = Array.from({ length: NE }, (_, i) => -Math.cos(Math.PI * i / (NE - 1)) * .5 + (-1 + 2 * i / (NE - 1)) * .5), tilt = (v) => sad * .22 * v * H * 3 + (c.droop ?? 0) * v * H;
  const q = (v, y) => [cx + side * v * w / 2 * (v < 0 ? 1 - .1 * pr : 1), y], top = (v) => cy - H * big * full(v), bot = (v) => cy + H * (big * .5 + .5) * full(v), lid = (v) => cy - H * (2.15 * op - 1.05) * (1 - .22 * v * v) + tilt(v), lowL = (v) => cy + H * (1 - 1.7 * X.low) + H * .5 * X.low * v * v, shut = (v) => cy + H * (.42 + .1 * (X.cheek > .5 ? -4 : 0)) * (1 - v * v) + .1 * H;
  const B = blink, yT = U.map((v) => { const a = top(v), b = lid(v), m = Math.min(Math.max(a, b), bot(v)); return lerp(m, shut(v), B); }), yB = U.map((v, i) => lerp(Math.max(Math.min(bot(v), lowL(v)), Math.min(yT[i], bot(v))), shut(v), B)), Up = U.map((v, i) => Pf(q(v, yT[i]))), Lo = U.map((v, i) => Pf(q(v, yB[i]))), Tp = U.map((v) => Pf(q(v, top(v)))), D = curve([...Up, ...Lo.slice(1, -1).reverse()], [0, NE - 1]); let s = "";
  // the skin of the lid, from the round of the eyeball down to the lash
  if (op < .93 || B > .05) s += fillP(curve([...Tp, ...Up.slice(1, -1).reverse()], [0, NE - 1]), mix(C.f, C.s, c.lidC ?? .3));
  if (B < .95) {
    let i0 = fillP(D, C.white) + fillP(curve([...Up, ...U.map((v, i) => Pf(q(v, Math.min(yB[i], yT[i] + H * .3 * full(v) + .004)))).reverse()], [0, NE - 1, NE, 2 * NE - 1]), mix(M.white, C.s, .42), .7);
    const r = G.irisR * X.iris, sq = pr > .5 ? .62 : side > 0 ? lerp(1, .8, sm(14, 50, env.a)) : lerp(1, .95, sm(20, 60, env.a)), ix = cx + look[0] * Math.max(.004, w * .5 - r * .78) + (pr > .5 ? .012 : 0), iy = cy + look[1] * Math.max(.004, H - r * .62) - (look[1] < -.2 ? .002 : 0), [x, y] = Pf([ix, iy]), R = r * k;
    i0 += oval(x, y, R * sq, R * 1.04, "#120c10") + (small ? "" : oval(x, y + R * .3, R * .76 * sq, R * .62, c.irisC ?? mix(M.iris, "#6a3a22", .35)) + oval(x, y - R * .02, R * .62 * sq, R * .7, "#0d080c"));
    i0 += oval(x - R * .3 * sq, y - R * .4, R * .27 * sq, R * .29, "#ffffff") + (small ? "" : oval(x + R * .4 * sq, y + R * .42, R * .1, R * .1, "#ffffff", .7));
    if (X.tear > .15 && !small) i0 += brush(Lo.slice(1, -1).map(([a, b]) => [a, b - .008 * k]), Lo.slice(1, -1).map((_, i, A) => (i === 0 || i === A.length - 1 ? .2 : 1) * .017 * k * clamp(X.tear * 1.6)), "#eaf6fa", .9);
    if (X.red > .02) s += brush(Lo.slice(1, -1), Lo.slice(1, -1).map(() => .03 * k * X.red), mix(C.f, C.blush, .8), .8);
    s += clip(D, i0) + (small ? "" : brush(Lo, Lo.map((_, i) => (.35 + .65 * full(U[i])) * li * .72), mix(C.line, INK, .5)));
    void lt;
  }
  const lash = G.lash * k, e = Pf(q(1.1 + .05 * (c.wing ?? 0), lerp(cy - H * .02 - .006, shut(1) - .004, B) + (op < .75 ? .008 : 0))), W = U.map((_, i) => lash * (.3 + .8 * Math.sin(Math.PI * (.12 + .7 * i / (NE - 1))) ** .8)); s += brush([...Up, e], [...W, lash * .1], INK);
  if ((c.lashes ?? 0) && !small && B < .8) for (const [v, l] of [[.72, .1], [.45, .085]].slice(0, c.lashes)) { const i = Math.round((v + 1) / 2 * (NE - 1)), p = q(U[i], yT[i]); s += brush([p, [p[0] + side * l * w * .7, p[1] - l * w * .8]].map(Pf), [lash * .8, .2], INK); }
  // the fold over the lid
  if (!small) { const g = .02 + .012 * (c.old > 0 ? c.old : 0), F = U.slice(1, -1).map((v) => Pf(q(v * .94, Math.min(op < .8 ? top(v) - .002 : lerp(top(v), Math.max(top(v), lid(v)), .4) - g * (.7 + .3 * full(v)), 9)))); s += brush(F, F.map((_, i, A) => li * .72 * Math.sin(Math.PI * (.1 + .8 * i / (A.length - 1)))), C.line, .95); }
  void lw; return s;
}
function brow([cx, cy, w], side, env) {
  const { Pf, G, k, X, a, small, C, li, FM } = env, b = G.brow, f = side > 0 ? lerp(1, .72, sm(16, 60, a)) : lerp(1, .94, sm(20, 80, a)), lift = X.open > 1 ? (X.open - 1) * .06 : -.012 * (1 - X.open) * 0, p = ([x, y], l, kn) => Pf([cx - side * (x + kn * .02 * X.kn) * f, cy + G.browY + y - l * 1.25 - lift + X.shut * .014]); void w;
  const L = [p(b.o, X.bo - .1 * X.ba, 0), p(L2(b.o, b.m, .5).map((v, i) => v - (i ? .008 : 0)), lerp(X.bo, X.bi, .22) + X.ba * .6, 0), p(b.m, lerp(X.bo, X.bi, .48) + X.ba, .3), p(L2(b.m, b.i, .55), lerp(X.bo, X.bi, .76) + X.ba * .6, .7), p(b.i, X.bi, 1)];
  let s = brush(L, [.1, .62, .96, 1.04, .74].map((v) => v * b.w * k), env.c.browC ?? INK); if (small) return s;
  if (X.kn > .3 && side < 0 && a < 58) s += [[-9, -.075, -6.5, -.02], [8, -.08, 6, -.03]].map(([p0, y0, p1, y1]) => brush([Pf(FM(p0, cy + G.browY + .05 + y0)), Pf(FM((p0 + p1) / 2 * .85, cy + G.browY + .05 + (y0 + y1) / 2)), Pf(FM(p1, cy + G.browY + .05 + y1))], [.1, li * .8 * X.kn, .1], C.line, .9)).join(""); return s;
}
// from the front only the wings and the underside; the more the head turns, the further the line climbs up the bridge
const NW = [[0, 0, .25, .9, .6, .9, .25, 0, 0], [0, 0, .1, .5, .55, .95, .85, .12, 0], [0, 0, .3, .85, .95, 1, 1, 1, .85]];
function nose(p, env) {
  const { Pf, k, C, lw, li, small, lt, a, s } = env, P = p.map(Pf), D = curve(P, [0, 8]), u = sm(0, 40, a), v = sm(40, 85, a), wt = NW[0].map((_, i) => (a < 40 ? lerp(NW[0][i], NW[1][i], u) : lerp(NW[1][i], NW[2][i], v)));
  let q = a > 12 ? clip(D, fillP(D, C.f, sm(12, 40, a))) : "";
  q += clip(D, fillP(curve([L2(P[2], P[3], .1), P[3], P[4], P[5], L2(P[6], P[5], .1), L2(P[5], P[1], .16), L2(P[4], L2(P[1], P[7], .5), .24), L2(P[3], P[7], .16)], [0, 4]), C.s, .45));
  if (!small) { const sd = lt * s > 0 ? [P[1], P[2], P[3], L2(P[3], P[5], .3), L2(P[2], P[6], .34), L2(P[1], P[7], .4)] : [P[7], P[6], P[5], L2(P[5], P[3], .3), L2(P[6], P[2], .34), L2(P[7], P[1], .4)]; q += clip(D, fillP(curve(sd), C.s, .26 * (1 - .6 * v))); const T = L2(L2(P[2], P[6], .5 + .1 * lt * s), P[4], .12); q += oval(T[0], T[1] - .012 * k, .016 * k, .01 * k, C.l, .7);
    for (const [e, z] of [[.24, 1 - .75 * sm(20, 70, a)], [.76, 1 - sm(20, 48, a)]]) { const n = L2(P[3], P[5], s > 0 ? e : e), r = .021 * k * z; if (r > 1) q += brush([[n[0] - r, n[1] + .004 * k], [n[0], n[1] - .006 * k], [n[0] + r, n[1] + .004 * k]], [.2, li * 1.7, .2], mix(C.s, INK, .72)); } }
  const N = 28, G3 = (z) => { const x = clamp(z) * 8, i = Math.min(7, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, 8)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((o) => .5 * (2 * B[o] + (Q[o] - A[o]) * f + (2 * A[o] - 5 * B[o] + 4 * Q[o] - W[o]) * f * f + (3 * B[o] - A[o] - 3 * Q[o] + W[o]) * f ** 3)); }, L = Array.from({ length: N + 1 }, (_, i) => G3(i / N)), W = L.map((_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wt[j], wt[j + 1], x - j) * lw * lerp(.5, .9, v); });
  let run = [], out = ""; const end = () => { if (run.length > 2) out += brushD(run.map((i) => L[i]), run.map((i) => Math.max(.3, W[i]))); run = []; }; W.forEach((w, i) => { if (w > .05 * lw) run.push(i); else end(); }); end(); return q + fillP(out, mix(INK, C.s, .12));
}
function mouth([cx, cy, wn, wf], env) {
  const { Pf, k, C, X, talk, li, a, small, big, o } = env, prof = sm(58, 85, a), mo = X.mo * (1 - .45 * talk) + talk * .068, wide = X.mw * (1 - talk * .08), N = 13, mid = 6, bow = X.ms * .036 * (1 - .3 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .34 * clamp(mo * 14)), y0 = cy + X.my + .006 * X.ms - mo * .1, U = (i) => (i - mid) / mid, up = [], lo = [], share = .3 + .16 * X.mr, pw = lerp(.5, .72, X.mr);
  if (o.cover) return { svg: "", c0: [cx - wn, cy], c1: [cx + wf, cy], top: Array(N).fill([cx, cy]), low: Array(N).fill([cx, cy]), mo: 0 };
  for (let i = 0; i < N; i++) { const u = U(i), x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u), f = Math.max(0, 1 - Math.abs(u) ** 2.4) ** pw; up.push([x, b - f * mo * share * (X.ms > .5 ? .35 : 1) + (X.ms < 0 && mo > .02 ? .004 * Math.exp(-((u / .2) ** 2)) : 0)]); lo.push([x * (1) - prof * mo * .22 * f, b + f * mo * (1 - share)]); }
  let s = ""; const lip = mix(C.lip, C.f, .45), ink = mix(INK, C.lip, .08), mm = Math.max(0, mo);
  // the lower lip: one short soft shade under the mouth
  { const y = lo[mid][1] + .03 + .012 * clamp(mo * 14), x = cx + (wf - wn) * .2 - prof * mm * .2; s += brush([[x - .034 * wide, y], [x, y + .005], [x + .034 * wide * (wf / wn), y]].map(Pf), [.1, .017 * k, .1], mix(C.f, C.s, .8), 1 - .3 * X.press); }
  if (mo > .004) {
    const ring = (d, e) => [...up.map(([x, y], i) => [x, y - d * (1 - U(i) ** 4)]), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + e * (1 - U(N - 2 - i) ** 4)])], D = curve(ring(0, 0).map(Pf), X.mr > .55 ? [] : [0, N - 1]);
    s += fillP(curve(ring(.009, .014).map(Pf), [0, N - 1]), lip); let i0 = fillP(D, mix(C.mouth, INK, .3));
    if (mo > .028) { const [x, y] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, lo[mid][1] + mo * .02]); i0 += oval(x, y, (wn + wf) * .34 * wide * k, mo * .34 * k, mix("#b4524c", C.s, .15)); }
    const te = clamp(Math.max(X.te, talk * .7)) * clamp((mo - .006) / .016); if (te > .02) { const h = Math.min(.026, mo * .42) * te, B = up.map(([x, y], i) => [x, y + h * Math.max(0, 1 - U(i) ** 6)]); i0 += fillP(curve([...up.map(([x, y]) => [x, y - .02]), ...B.reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(M.white, C.s, .06)); if (X.te > .9 && mo > .09) { const T = lo.map(([x, y], i) => [x, y - .013 * Math.max(0, 1 - U(i) ** 4)]); i0 += fillP(curve([...lo.map(([x, y]) => [x, y + .02]), ...T.reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(M.white, C.s, .2)); } }
    s += clip(D, i0) + `<path d="${D}" fill="none" stroke="${ink}" stroke-width="${R1(li * 1.25)}" stroke-linejoin="round"/>` + brush(up.map(Pf), up.map((_, i) => li * 1.7 * Math.sqrt(Math.max(.02, 1 - U(i) ** 2))), ink); void big;
  }
  if (mo <= .02) s += brush(up.map(Pf), up.map((_, i) => (.32 + .68 * Math.sqrt(1 - U(i) ** 2)) * .0155 * k * (1 + .2 * X.press) * (1 - sm(.004, .02, mo) * .9)), ink);
  if (!small) for (const g of [-1, 1]) { if (g > 0 && a > 42) continue; const e = g < 0 ? up[0] : up[N - 1], d = .012 * X.ms; s += brush([[e[0] - g * .004, e[1] - .011 + d], [e[0] + g * .007, e[1] - .001], [e[0] + g * .004, e[1] + .012 - d]].map(Pf), [.1, li * (.7 + .6 * X.press), .1], ink); }
  return { svg: s, c0: up[0], c1: up[N - 1], top: up, low: lo, mo };
}
const DRAW = { eye, brow, nose, mouth };

// ===================================================================  HAIR: one black mass, wet, with clusters of light strokes
const colOf = (n, u = 0) => ({ f: M[n], d: M[n + "S"], l: mix(M[n + "L"], n === "black" ? "#6a625a" : M[n + "L"], n === "black" ? .55 : u) });
// locks in two passes: one ink round all of them, then the black. -> { ink, fill }
const locks = (L, col, ow) => ({ ink: fillP(L.map(([P, W]) => { const n = P.length - 1, a = P[n - 1], b = P[n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = [b[0] + (b[0] - a[0]) / l * ow * .8, b[1] + (b[1] - a[1]) / l * ow * .8]; return brushD([...P.slice(0, n), L2(a, e, .72), e], [...W.slice(0, n).map((v) => v + ow), W[n - 1] * .36 + ow * .8, ow * .22]); }).join(""), INK), fill: fillP(L.map(([P, W]) => brushD(P, W)).join(""), col.f) });
const streaks = (L, col, op = .9) => fillP(L.map(([P, w]) => brushD(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .12 : 1) * w))).join(""), col, op);
// the back of the shell behind the face, and the cap over the skull
function shell(env, hemT, col, q = {}) {
  const { at3, tR, up, capOf, hemOf, form, C } = env, hem = hemOf(hemT), out = { back: "", mid: "", front: "", top: "" }, L = Array.from({ length: 9 }, (_, i) => { const th = tR + 180 * i / 8; return at3(th, hem(th), q.puff ?? .02); }), sd = (th) => Array.from({ length: 6 }, (_, i) => at3(th, lerp(hem(th), up, Math.sin(i / 6 * 1.57)), q.puff ?? .02)).slice(1), bk = curve([...L, ...sd(tR - 180), at3(0, up, q.puff ?? .02), ...sd(tR).reverse()], [0, 8]);
  out.mid = form(bk, col.f, col.f, .0); out.capD = capOf(hem, q.puff ?? .02); out.hem = hem;
  out.shade = env.a < 100 ? fillP(curve([...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-80, 80, i / 10), tR - 180, tR); return at3(th, hem(th) + (q.sh ?? .04), -.02); }), ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(80, -80, i / 10), tR - 180, tR), -.4))], [0, 10, 11, 21]), C.s, .62) : "";
  return out;
}
const cap = (env, out, col, art) => env.form(out.capD, col.f, col.d, .0, art);
const vis = (P, z = 0) => P.every((p) => p[2] > z);
const HEM_L = [[0, -.375], [12, -.345], [26, -.27], [40, -.165], [52, -.07], [64, -.03], [80, -.035], [96, .02], [112, .14], [140, .25], [180, .29]], HEM_A = [[0, -.385], [14, -.35], [28, -.28], [42, -.17], [54, -.05], [64, .05], [80, .12], [104, .2], [140, .28], [180, .31]], HEM_K = [[0, -.25], [20, -.25], [38, -.2], [52, -.11], [64, -.02], [76, .07], [86, .08], [96, -.02], [114, .06], [144, .13], [180, .15]];
// light strokes on the hair, in bundles like a wet band of light: not single hairs. e = place round the head, u = along the lock
const bundle = (n, w, seed) => Array.from({ length: n }, (_, j) => { const z = (j + .5) / n * 2 - 1, h = hash(j * 3.7 + seed); return [z * w, (1 - z * z * .75) * (.55 + .6 * h), (hash(j * 1.9 + seed) - .5) * .5, .55 + .6 * hash(j * 5.1 + seed)]; });
function glossParted(env, hem, seed = 0) { const cb = combOf(env, hem), L = [], n = env.small ? 3 : 9; for (const g of [-1, 1]) for (const [e, c, w, l, b] of [[.2, .44, .13, .3, 1], [.5, .36, .11, .24, 2], [.76, .5, .08, .18, 3]]) for (const [de, dl, dc, wd] of bundle(n, w, seed + b * 7 + g)) { const L0 = l * dl, c0 = c + dc * l * .5, P = [0, .33, .67, 1].map((u) => cb(g, clamp(e + de, .02, .98), clamp(c0 - L0 / 2 + u * L0, .02, .98), 0)); if (vis(P, .05)) L.push([P, (env.small ? .02 : .0135 * wd) * env.k]); } return L; }
const glossShort = (env, y0 = -.31, seed = 0) => { const L = [], n = env.small ? 3 : 9; for (const [th, y, w, l, b] of [[-46, 0, 19, .19, 1], [-6, -.05, 15, .13, 2], [42, .01, 20, .2, 3], [88, .06, 15, .16, 4], [-92, .06, 15, .16, 5], [140, .02, 18, .18, 6], [-140, .02, 18, .18, 7], [180, -.02, 15, .16, 8]]) for (const [dt, dl, dc, wd] of bundle(n, w, seed + b * 11)) { const L0 = l * dl, c0 = y0 + y + dc * l * .5, P = [0, .33, .67, 1].map((u) => env.at3(th + dt + 4 * u * Math.sin(th + dt), c0 + (u - .5) * L0, .03)); if (vis(P, .04)) L.push([P, (env.small ? .022 : .0135 * wd) * env.k]); } return L; };
const parting = (env, hem, col) => { const { at3, up, k, C, a, small } = env; if (small || a > 80) return ""; const P = [[0, hem(0) - .012], [0, lerp(hem(0), up, .45)], [0, up + .004]].map(([th, y]) => at3(th, y, .022)); return brush(P, [.03 * k, .017 * k, .008 * k], INK) + brush(P, [.018 * k, .009 * k, .002 * k], mix(C.s, col.d, .2)); };
// single wet strands on the skin
const strand = (env, L) => { const { Pf, FM, k, a, s } = env; let d = ""; for (const [pts, w] of L) { if (Math.cos(clamp(pts[pts.length - 1][0] * s + a, -180, 180) * D2R) < .22) continue; d += brushD(pts.map(([p, y]) => Pf(FM(p * s, y, .02))), pts.map((_, i) => w * k * [.9, 1, .75, .05][Math.min(3, Math.round(i / (pts.length - 1) * 3))])); } return fillP(d, INK); };
const band = (p, a, w, h, col, lw) => { const c = Math.cos(a), n = Math.sin(a), T = (x, y) => `${R1(p[0] + x * c - y * n)} ${R1(p[1] + x * n + y * c)}`; return `<path d="M${T(-h, -w)}Q${T(-h * 1.3, 0)} ${T(-h, w)}L${T(h, w * .94)}Q${T(h * 1.3, 0)} ${T(h, -w * .94)}Z" fill="${col}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`; };
// ---------- Lucía: centre parting, behind the ears into two plaits with red bands
function luciaHair(env, o) {
  const { k, a, s, small, lw, li, t } = env, col = colOf("black"), out = shell(env, HEM_L, col, { puff: .012 }), hem = out.hem; out.front = cap(env, out, col, small ? streaks(glossParted(env, hem), col.l, .8) : fillP(streaksDark(env, hem), INK, .8) + streaks(glossParted(env, hem), col.l)) + parting(env, hem, col);
  if (o.plaits !== false) for (const g of [-1, 1]) {
    // the root behind the ear, then over the shoulder to the front: the near one always, the far one goes behind the shoulder when she turns
    const yw = env.o.yaw ?? 0, away = clamp(Math.sin(yw * D2R) * g * -1), far = Math.sin(yw * D2R) * g > .5, bk = a > 100, P = bk ? hangP(env, [[g * .24, .2, -.32], [g * .27, .42, -.38], [g * .28, .66, -.4], [g * .27, .9, -.4]], g) : hangP(env, [[g * .335, .16, -.1], [g * .37, .3, .0], [g * .375, .5, lerp(.12, .06, away)], [g * .34, .72, lerp(.22, .16, away)], [g * .315, .92, lerp(.24, .2, away)]], g), n = P.length, e = P[n - 1], q = P[n - 2], an = Math.atan2(e[1] - q[1], e[0] - q[0]);
    const T = (x, y) => { const c = Math.cos(an - Math.PI / 2), z = Math.sin(an - Math.PI / 2); return [e[0] + (x * c - y * z) * k, e[1] + (x * z + y * c) * k]; }, tuft = locks([[-.03, .012, .17], [0, 0, .22], [.028, -.01, .18]].map(([x, b, l]) => [[T(x * .4, 0), T(x * 1.4, l * .45), T(x * .9 + b, l)], [.05 * k, .068 * k, .004 * k]]), col, lw * 1.7), pl = tuft.ink + tuft.fill + streaks([[[T(-.01, .05), T(-.016, .1), T(-.004, .16)], .01 * k]], col.l) + plait(env, P, .064 * k, { ...col, d: col.d }, small ? 5 : 8) + band(e, an, .044 * k, .018 * k, M.knit, li * 1.2);
    if (bk) out.top += pl; else if (far) out.back += pl; else out.mid = pl + out.mid;
  }
  if (!small && a < 94) out.top += strand(env, [[[[-7, -.37], [-16, -.26], [-26, -.17], [-31, -.075]], .017], [[[-5, -.36], [-13, -.28], [-20, -.22], [-24, -.15]], .01], [[[10, -.36], [17, -.27], [21, -.2], [22, -.13]], .015], [[[14, -.35], [26, -.24], [37, -.16], [42, -.06]], .014], [[[50, -.1], [56, .0], [59, .1], [57, .19]], .011], [[[-52, -.08], [-58, .02], [-61, .1], [-60, .16]], .009]]);
  void s; void t; return out;
}
const streaksDark = (env, hem) => { const cb = combOf(env, hem); let d = ""; for (const g of [-1, 1]) for (let j = 0; j < 9; j++) { const P = [.05, .35, .65, .97].map((u) => cb(g, (j + .8) / 10, u, 2)); if (vis(P, .03)) d += brushD(P, [.1, 1, 1, .1].map((v) => v * .011 * env.k)); } return d; };
// ---------- Mama: long, soaked, open; the whole length hangs in heavy tapering strands
function mamaHair(env, o) {
  const { k, a, small, lw, t } = env, col = colOf("black"), out = shell(env, HEM_A, col, { puff: .02 }), hem = out.hem, blow = (o.blow ?? 0), hang = (pts, W, g) => { const P = hangP(env, pts, g).map((p, i) => [p[0] + blow * k * .14 * i * i / 4 + .012 * k * i * Math.sin(t * 1.4 + i * .9 + g * 2 + pts[0][0] * 9), p[1]]); return [P, W.map((v) => v * k)]; };
  out.front = cap(env, out, col, streaks(glossParted(env, hem, 4), col.l, .9)) + parting(env, hem, col);
  const bk = a > 100, L = [], F = [], gl = []; for (const g of [-1, 1]) {
    const S = [[.33, .02, .62, .16, -.06, 0], [.37, .08, .78, .13, .02, 1], [.3, .1, .92, .12, .1, 2], [.4, .2, .55, .07, .0, 3]]; for (const [x, y, l, w, z, i] of S) { const wv = .02 * Math.sin(i * 2.4 + g), q = hang([[g * (x - .03), y - .16, z - .1], [g * (x + .035), y + l * .3, z], [g * (x + .02 + wv), y + l * .62, z + .08], [g * (x - .02 + wv * 2), y + l, z + .1]], [w * .12, w, w * .72, .006], g); const far = Math.sin((env.o.yaw ?? 0) * D2R) * g > .55; (far ? F : L).push(q); if (!small && i !== 3) gl.push([q[0].slice(0, 3).map((p, j) => [p[0] - g * q[1][j] * .16, p[1] + .04 * k * j]), .012 * k]); }
  }
  for (let i = 0; i < 7; i++) { const x = (i - 3) / 3 * .3; F.push(hang([[x * .8, -.12, -.34], [x * 1.08, .5, -.36], [x * 1.1 + .02 * Math.sin(i * 3), .9, -.34], [x * 1.15, 1.18 + .1 * Math.sin(i * 2.2), -.32]], [.02, .15, .12, .008], i)); }
  const f = locks(F, col, lw * 2), l = locks(L, col, lw * 2), sg = streaks(gl, col.l, .8); if (bk) out.top += f.ink + f.fill + (small ? "" : streaks(F.filter((_, i) => i > 1).map(([P, W], j) => [P.slice(0, 3).map((p) => [p[0] + (j % 2 ? .2 : -.2) * W[0], p[1]]), .013 * k]), col.l, .8)); else { out.back += f.ink + f.fill; out.mid = l.ink + l.fill + sg + out.mid; }
  if (!small && a < 94) out.top += strand(env, [[[[-8, -.38], [-20, -.24], [-30, -.1], [-33, .06]], .014], [[[-14, -.36], [-32, -.18], [-44, .0], [-47, .2]], .02], [[[9, -.38], [22, -.25], [33, -.12], [38, .04]], .013], [[[20, -.33], [40, -.12], [52, .1], [52, .32]], .022], [[[-46, -.12], [-56, .06], [-58, .22], [-52, .38]], .016]]);
  const ov = clamp(o.hairOver ?? 0); if (ov > .02 && a < 110) { const A = [[-8, -26, .95, .1, 0], [4, 10, .8, .075, .12], [-20, -44, 1.05, .12, .05], [16, 34, .9, .1, .08], [-2, -8, .62, .05, .3], [26, 52, 1.02, .11, .02]].map(([p0, p1, l, w, d]) => { const v = sm(d, d + .6, ov), P = [0, .3, .62, 1].map((u) => { const y = -.49 + (l * v + .13) * u, p = lerp(p0 * .35, p1, u ** .7), y1 = y; return y1 > .42 ? [env.Pf(env.FM(p * .8, .42, .06))[0] + .006 * k * Math.sin(t * 1.5 + p0), env.Pf([0, y1])[1]] : env.Pf(env.FM(p, y1, .07)); }); return [P, [w * .12, w, w * .7, .004].map((z) => z * k * lerp(.35, 1, v))]; }), q = locks(A, col, lw * 1.4); out.top += q.ink + q.fill + (small ? "" : streaks(A.map(([P, W]) => [P.slice(0, 3).map((p, j) => [p[0] + W[j] * .15, p[1] + .03 * k]), .011 * k]), col.l, .8)); }
  return out;
}
// ---------- the two boys: short, a wet fringe in points
const FR_M = [[-70, .1, -64, .1, 0], [-62, .0, -56, .16, 1], [-46, -.055, -44, .15, 1], [-30, -.1, -32, .13, 1], [-15, -.055, -18, .13, 1], [-1, -.11, -5, .12, 1], [12, -.045, 8, .13, 1], [27, -.105, 22, .13, 1], [42, -.05, 38, .14, 1], [58, -.03, 52, .15, 1], [70, .09, 64, .1, 0]];
const FR_B = [[-70, .14, -63, .1, 0], [-60, .03, -52, .15, 1], [-46, -.05, -44, .11, 1], [-33, .0, -30, .12, 1], [-20, -.07, -20, .1, 1], [-4, .05, -9, .12, 1], [6, -.06, 4, .09, 1], [15, .0, 10, .09, 1], [30, -.06, 24, .13, 1], [46, .02, 38, .14, 1], [61, -.02, 54, .12, 1], [70, .13, 63, .1, 0]];
function boyHair(env, o, dead) {
  const { k, a, at3, small, t, lag = 0, lw, s } = env, w0 = dead ? 1 - WARM.u : 0, col = dead ? { f: mix(M.hairD, M.black, 1 - w0), d: mix(M.hairDS, M.blackS, 1 - w0), l: mix(M.hairDL, mix(M.blackL, "#6a625a", .55), 1 - w0) } : colOf("black"), out = shell(env, HEM_K, col, { puff: dead ? .03 : .036, sh: .085 }), fl = (i, u) => w0 * u * (5 * Math.sin(t * .9 + i * .8) + 3 * Math.sin(t * .53 + i * 1.7)), L = [], gl = [], out3 = .05;
  (dead ? FR_B : FR_M).forEach(([l1, y1, l0, w, f], i) => { const y0 = f ? -.33 + .1 * (Math.abs(l0) / 60) : -.16, P = [at3(l0 * s, y0, .045), at3((l0 * .45 + l1 * .55) * s + fl(i, .5), lerp(y0, y1, .52) - .012, .07), at3(l1 * s + fl(i, 1) + lag * 40, y1 - w0 * .012 * (1 + Math.sin(t * .8 + i)), out3)]; if (P[1][2] < -.03) return; const c = Math.max(.35, Math.min(1, P[1][2] / .2 + .3)), W = [w * 1.15, w * (dead ? .74 : .84), .004].map((v) => v * k * c); L.push([P, W]); if (!small && f && i % 2 && P[1][2] > .08) gl.push([[P[0], L2(P[0], P[1], .6), L2(P[1], P[2], .3)].map(([x, y]) => [x + .016 * k, y + .035 * k]), (.008 + .007 * hash(i)) * k]); });
  // tips that stand off at the sides, the neck and the whorl
  const E = dead ? [[-84, -.08, -.06, .17, .032], [84, -.07, .065, .16, .032], [-90, .02, -.05, .2, .06], [90, .02, .055, .19, .06], [-112, .1, -.03, .26, .07], [112, .1, .03, .24, .07], [-126, .12, .0, .2, .07], [126, .12, .0, .22, .07], [-70, -.34, -.08, .05, .025], [70, -.33, .09, .06, .025], [12, -.47, .12, -.03, .045], [150, .1, .0, .17, .12], [-150, .1, .0, .17, .12], [180, .1, .02, .19, .12]] : [[-86, -.08, -.05, .1, .035], [86, -.08, .05, .1, .035], [-74, -.33, -.13, .02, .045], [76, -.28, .1, .06, .045], [10, -.46, .06, -.11, .05], [22, -.46, .17, -.06, .05], [150, .08, .0, .1, .12], [-150, .08, .0, .1, .12], [180, .08, .02, .11, .12]], B = [];
  for (const [i, [th, y, dx, dy, w]] of E.entries()) { const p = at3(th * s, y, Math.abs(th) >= 100 ? -.075 : Math.abs(th) > 40 ? -.1 : .02), X = Math.abs(th) >= 100 ? (th < 0 ? 1 : -1) * .035 * s * (Math.abs(th) > 175 ? 0 : 1) * Math.max(.3, Math.abs(env.cy)) : (dx + (Math.abs(th) > 40 ? Math.sign(dx || th) * .05 : 0)) * s * Math.max(.3, Math.abs(env.cy)), fx = w0 * .02 * Math.sin(t * 1.1 + i), q = [p[0] + (X + fx) * k, p[1] + (dy - w0 * .01 * Math.sin(t * .9 + i * 2)) * k], m = [lerp(p[0], q[0], .55) + dy * .18 * k * Math.sign(X || 1), lerp(p[1], q[1], .55) - Math.abs(dx) * .12 * k]; B.push([[p, m, q], [w * 1.2, w * .75, .004].map((v) => v * k)]); }
  const b = locks(B, col, lw * 2), f = locks(L, col, lw * 1.5), g = small ? streaks(glossShort(env, dead ? -.29 : -.31, dead ? 3 : 1), col.l, .75) : streaks([...glossShort(env, dead ? -.29 : -.31, dead ? 3 : 1), ...gl], col.l, dead ? lerp(.55, .95, w0) : .85);
  if (a > 100) { out.front = cap(env, out, col, g); out.top = b.ink + b.fill; const cp = out.front; out.front = b.ink + cp + b.fill; out.top = ""; } else { out.mid = b.ink + b.fill + out.mid; out.front = f.ink + cap(env, out, col, "") + f.fill + g; }
  return out;
}
// ===================================================================  WHO THEY ARE
const SK0 = { lucia: [[.2, -.42], [.286, -.27], [.314, -.1], [.315, .02], [.324, .11], [.32, .2], [.3, .29], [.254, .374], [.18, .443], [.092, .486], [0, .5]], mateo: [[.2, -.42], [.3, -.26], [.33, -.1], [.33, .02], [.342, .12], [.336, .21], [.314, .3], [.266, .38], [.186, .444], [.094, .482], [0, .494]], boy: [[.2, -.42], [.278, -.27], [.3, -.1], [.299, .02], [.301, .1], [.293, .19], [.267, .284], [.216, .375], [.146, .446], [.074, .489], [0, .503]], mama: [[.2, -.42], [.268, -.27], [.286, -.1], [.281, 0], [.288, .08], [.279, .175], [.255, .27], [.21, .36], [.15, .438], [.08, .49], [0, .507]] };
const faceOf = (who, base) => { const Z = SK0[who], B = base.skin, r = Z.map(([x, y], i) => [x / (B[0][i][0] || 1), y - B[0][i][1]]), near = { 11: 7, 12: 5, 13: 3, 14: 2, 15: 0 }; return [Z.concat([9, 7, 4, 2, 0].map((i) => [-Z[i][0], Z[i][1]])), B[1].map(([x, y], i) => (i < 9 ? [x * lerp(1, r[i][0], .4), y + r[i][1] * .7] : i > 10 ? [x * lerp(1, r[near[i]][0], .5), y] : [x, y + r[i][1] * .7])), ...B.slice(2)]; };
const eyes = (x, y, w, h) => ({ eyeN: [[-x, y, w, h, 0], [x * .33, y, w * .97, h * 1.01, 0], [.226, y - .002, w * .68, h * .97, 1], [.34, y, .04, h, 1], [.34, y, .03, h, 1]], eyeF: [[x, y, w, h, 0], [x * 1.64, y, w * .7, h * .99, 0], [.372, y - .002, .03, h * .9, 0], [.34, y, .03, h, 1], [.34, y, .03, h, 1]] });
const noseOf = (w, y, l, tip = 0) => [[[-.02, l], [-.022, lerp(l, y, .5)], [-w, y - .056], [-w * .86, y - .016], [0, y], [w * .86, y - .016], [w, y - .056], [.022, lerp(l, y, .5)], [.02, l]], [[.176, l], [.184, lerp(l, y, .5)], [.224 - w, y - .058], [.224 - w * .88, y - .018], [.232, y - .002], [.232 + w * .82, y - .018 + tip], [.236 + w * .92, y - .062 + tip], [.232, lerp(l, y, .42)], [.214, l]], [[.336, l - .05], [.33, lerp(l, y, .4)], [.312, y - .058], [.322, y - .016], [.368, y - .002], [.4 + w * .16, y - .02 + tip], [.408 + w * .2, y - .066 + tip], [.382, lerp(l, y, .3)], [.352, l - .05]], Array(9).fill([.38, .1]), Array(9).fill([.33, .1])];
const mouthOf = (y, w) => [[0, y, w, w], [.212, y, w * .94, w * .66], [.326, y - .016, w * .84, w * .16], [.36, .3, .02, .01], [.3, .3, .02, .01]];
const make = (who, base, o) => ({ ...base, skin: faceOf(who, base), ...eyes(...o.eye), nose: noseOf(...o.nose), mouth: mouthOf(...o.mouth), lips: [.01, .014], browY: o.browY, brow: { o: [-.098, .02], m: [-.012, -.012], i: [.084, .002], w: o.browW }, irisR: o.iris, lash: o.lash, neckW: o.neckW, RF: .348, earR: o.earR ?? .085, ear: o.ear ?? base.ear });
const EARK = [[-.335, .075, 1.06], [-.225, .08, 1.12], [-.055, .075, 1.12], [.14, .075, 1.0], [.33, .075, .9]];
const G = { lucia: make("lucia", CHILD, { eye: [.16, .03, .152, .128], nose: [.066, .21, -.01], mouth: [.336, .088], browY: -.118, browW: .032, iris: .046, lash: .019, neckW: .1, ear: EARK, earR: .082 }), mateo: make("mateo", CHILD, { eye: [.17, .056, .158, .142], nose: [.062, .226, .04, .004], mouth: [.338, .09], browY: -.122, browW: .031, iris: .054, lash: .0185, neckW: .098, ear: EARK.map(([x, y, s]) => [x * 1.05, y + .02, s]), earR: .098 }), boy: make("boy", CHILD, { eye: [.16, .044, .154, .126], nose: [.06, .218, .02], mouth: [.338, .088], browY: -.112, browW: .031, iris: .047, lash: .0195, neckW: .098, ear: EARK, earR: .09 }), mama: make("mama", WOMAN, { eye: [.148, -.004, .15, .098], nose: [.06, .188, -.05], mouth: [.316, .084], browY: -.1, browW: .034, iris: .0405, lash: .018, neckW: .118, earR: .082 }) };
// marks on the skin: soft shade in the corner between brow and nose, hatch on the cheek, rings under the eyes
const patch = (env, P, c, o) => fillP(curve(P.map(([p, y]) => env.Pf(env.FM(p, y)))), c, o);
const marks = (q = {}) => (env) => { const { C, k, small, seenF, X, li, G: g0 } = env, ey = g0.eyeN[0][1]; let s = ""; for (const g of [-1, 1]) { if (seenF(g * 22) < .12) continue; s += patch(env, [[g * 6, ey - .015], [g * 9, ey - .075], [g * 20, ey - .098], [g * 35, ey - .08], [g * 40, ey - .05], [g * 26, ey - .055], [g * 13, ey - .02], [g * 9, ey + .03]], C.s, (q.deep ?? .36) + .12 * X.kn);
    if (q.ring > 0) { const R = mix(C.s, "#453350", .5); s += patch(env, [[g * 9, ey - .02], [g * 16, ey - .085], [g * 28, ey - .1], [g * 42, ey - .07], [g * 48, ey], [g * 43, ey + .075], [g * 28, ey + .108], [g * 14, ey + .085], [g * 8, ey + .035]], R, .34 * q.ring) + patch(env, [[g * 12, ey + .04], [g * 27, ey + .066], [g * 43, ey + .036], [g * 41, ey + .078], [g * 28, ey + .105], [g * 14, ey + .082]], R, .5 * q.ring); if (!small) for (const [d, w] of [[.098, .9], [.08, .5]]) s += brush([[g * 14, ey + d - .018], [g * 28, ey + d + .006], [g * 42, ey + d - .026]].map(([p, y]) => env.Pf(env.FM(p, y))), [.1, li * w, .1], mix(R, INK, .35), .8 * q.ring); }
    else if (!small) s += brush([[g * 17, ey + .088], [g * 26, ey + .098], [g * 35, ey + .086]].map(([p, y]) => env.Pf(env.FM(p, y))), [.1, li * .6, .1], C.line, .5);
    if (q.old && !small) { const L = (P, w, o) => brush(P.map(([p, y]) => env.Pf(env.FM(g * p, y))), [.1, li * w, li * w, .1], C.line, o); s += L([[15, .17], [21, .21], [26, .265], [27, .31]], .3 + .5 * clamp(X.mo * 9), .3 + .7 * clamp(X.mo * 9)) + L([[11, .1], [18, .115], [27, .11], [34, .09]], .6, .7) + L([[50, .0], [55, -.004], [59, -.016], [62, -.03]], .5, .5); }
    if (!small && q.hatch !== 0 && seenF(g * 40) > .2) { let d = ""; for (let i = 0; i < 4; i++) { const a = env.Pf(env.FM(g * (33 + i * 4.5), .178 - .003 * i)), b = env.Pf(env.FM(g * (35.5 + i * 4.5), .16 - .003 * i)); d += brushD([a, L2(a, b, .5), b], [.1, li * .62, .1]); } s += fillP(d, mix(C.s, C.blush, .45), .7 * (q.hatch ?? 1)); } }
  if (q.old && !small) s += [[-.215, 17], [-.24, 13]].map(([y, p]) => brush([[-p, y + .008], [-p * .3, y], [p * .35, y + .004], [p, y + .01]].map(([a, b]) => env.Pf(env.FM(a, b))), [.1, li * .55, li * .55, .1], C.line, .05 + 8 * Math.max(0, X.bi))).join("");
  if (env.o.cover) for (const g of [-1, 1]) if (seenF(g * 34) > .1) s += patch(env, [[g * 20, .2], [g * 34, .18], [g * 48, .22], [g * 44, .27], [g * 26, .25]], C.s, .3);
  return s; };
function castOf(o) {
  const who = o.who, base = { who, G: G[who], tones: skinOf(who), draw: DRAW, old: -.8, sk: 0, A: 0, ear: 1, noSpot: true, iris: M.iris, smallK: 95, sideShade: .5, flatEdge: true, napeLines: false, solidBack: true, shell: { rx: .418, rz: .45, zc: -.05, yc: -.03, ry: .49, tuck: .5 } };
  if (who === "lucia") return { ...base, hair: (e) => luciaHair(e, o), marks: marks(), lashes: 1, shell: { rx: .396, rz: .43, zc: -.05, yc: -.02, ry: .498, tuck: .5 }, earsBack: 1.02 };
  if (who === "mateo") return { ...base, ear: 1.12, earsBack: 1.12, hair: (e) => boyHair(e, o, false), marks: marks({ deep: .24 }) };
  if (who === "boy") { const w = 1 - WARM.u; return { ...base, heavy: .62 * w, droop: .22 * w, lidC: .5, earsBack: 1.05, hair: (e) => boyHair(e, o, true), marks: marks({ deep: .3, ring: w, hatch: 1 - w }), irisC: mix(M.iris, "#4a4450", .5 * w) }; }
  if (who === "mama") return { ...base, old: .12, woman: false, hair: (e) => mamaHair(e, o), marks: marks({ old: .35, deep: .42, hatch: .6 }), lashes: 1, irisC: "#4a2a1a", shell: { rx: .37, rz: .43, zc: -.05, yc: -.02, ry: .505, tuck: .5 } };
  throw new Error(`llr heads: nobody called "${who}" (have lucia, mateo, boy, mama)`);
}
// ---------- water on the face: drops that stand, swell and run
const bead = (x, y, r, l, sk, a) => { const d = `M${R1(x)} ${R1(y - r - l)}Q${R1(x + r * .5)} ${R1(y - r * 1.1)} ${R1(x + r)} ${R1(y)}A${R1(r)} ${R1(r)} 0 1 1 ${R1(x - r)} ${R1(y)}Q${R1(x - r * .5)} ${R1(y - r * 1.1)} ${R1(x)} ${R1(y - r - l)}Z`; return `<g opacity="${R1(a * 10) / 10}"><path d="${d}" fill="${mix(sk.l, "#e8f4f8", .55)}" stroke="${mix(sk.s, INK, .25)}" stroke-width="${R1(Math.max(.9, r * .3))}"/><ellipse cx="${R1(x - r * .3)}" cy="${R1(y - r * .15)}" rx="${R1(r * .28)}" ry="${R1(r * .42)}" fill="#fff"/></g>`; };
const SPOT = [[-23, -.2, 0, .02], [14, -.24, .4, .03], [-44, .13, .7, .13], [47, .2, .2, .1], [4, -.3, .85, .02], [36, .02, .55, .18], [-30, .22, .3, .12]];
export function head(o) {
  if (o.warm !== undefined && o.who === "boy" && o.warm !== WARM.u) { const { warm, ...r } = o; return warmth(warm, () => head(r)); }
  const X = expression(o.expr), who = o.who; if (who === "boy" && WARM.u < 1 && !o._b) { const keep = M.blush; M.blush = mix(M.skDeS, M.blush, WARM.u); try { return head({ ...o, _b: 1 }); } finally { M.blush = keep; } } if (o.cover) X.cheek = Math.max(X.cheek, .15); const h = BH.head({ seed: 3, ...o, cast: castOf(o), X }), w = clamp(o.wetU ?? .55) * (who === "boy" ? 1 - WARM.u : 1), yaw = Math.abs(o.yaw ?? 0);
  if (w > .02 && o.k > 110 && yaw < 100) { const k = o.k, c = Math.cos((o.roll ?? 0) * D2R), n = Math.sin((o.roll ?? 0) * D2R), sk = skinOf(who), sp = Math.sin((o.pitch ?? 0) * D2R) * .3; let s = ""; SPOT.forEach(([ph, y, p, run], i) => { if (i > 2 + 5 * w) return; const f = (ph + (o.yaw ?? 0)) * D2R; if (Math.cos(f) < .35) return; const u = ((o.t ?? 0) * (.1 + .03 * i) + p) % 1, X1 = .33 * Math.sin(f), Y1 = y + sp + run * sm(.45, 1, u), r = (.0115 + .003 * hash(i)) * k * sm(0, .3, u); if (r < 2) return; const q = [o.x + (X1 * c - Y1 * n) * k, o.y + (X1 * n + Y1 * c) * k]; s += bead(q[0], q[1], r, r * (.9 + 2.2 * sm(.5, .8, u)), sk, clamp((1 - u) * 6)); }); h.front += s; }
  return h;
}
void SKB; void oval; void uid; void clip;
