// La Cegua: THE HEADS of the two people. Tomas 32, the rider (moustache, strong brows, black hair wet with sweat) and Luz 6, his girl (his brows, big dark eyes, two short messy plaits, a front tooth missing). Opus 5.6, 29 Dec 2026. Stands on br-heads (face engine) + bn-heads (hair kit), own faces, own hair.
// ============================== USAGE ==============================
//   import { head, EX } from "./folklore/cast/ce-heads.mjs";     CE.resetIds(); CE.mood() first
//   head({ who "tomas" | "luz", x, y (head centre), k (crown to chin px), yaw -90..90, 130..180 from behind, pitch, roll, expr, look [x, y], talk, blink, tear, t, fly (-.16...16 wind in loose hair), light 1 | -1 }) -> { back, front, at }      draw: back, body, front
//   expr: a name of EX (or BN_EXPR) | { from, to, u } | { name, ...fields }      tomas: terror grit dread stare tired asks relieved guilt      luz: cries begs hopes scared small sweet late
//   who "luz": wind 0..1 (plaits), sweet = the thing in the window uses the same drawing: blink 0, hold still
// ===================================================================
import * as CE from "../../legend-ce-look.mjs";
import * as BR from "../../legend-br-look.mjs";
import * as BH from "./br-heads.mjs";
import { HAIR_KIT, BN_EXPR } from "./bn-heads.mjs";
const { C } = CE, { INK, lerp, clamp, hash, mix } = BR, { curve, fillP, brushD, sm, KIT, B0 } = BH, { onShell, prof, meanZ } = KIT, { mass, combed, plait, hangP, thinP, CHILD, LUCA, gapTooth } = HAIR_KIT, D2R = Math.PI / 180;
export const EX = {
  ...BN_EXPR,
  terror: { open: 1.72, low: -.3, bi: .085, bo: .004, ba: .03, kn: .6, mo: .1, mr: .25, ms: -.55, mw: 1.02, te: 1, iris: .62, bl: .1, hold: 1 }, grit: { open: 1.12, low: .1, bi: -.01, bo: .012, kn: 1, mo: .05, ms: -.35, mw: 1.12, te: 1, press: .4, iris: .84, bl: .3 },
  dread: { open: 1.2, low: -.04, bi: .056, bo: -.006, kn: .5, mo: .014, ms: -.34, mw: .84, iris: .84, bl: .1, hold: 1 }, stare: { open: 1.06, low: .02, bi: .012, bo: .01, kn: .55, ms: -.22, mw: .84, press: .5, iris: .94, bl: .15, hold: 1 },
  tired: { open: .78, low: .16, bi: .03, bo: -.012, kn: .15, ms: -.1, mw: .9, bl: .3, hold: .6 }, asks2: { open: .98, low: .06, bi: .042, bo: -.006, kn: .35, mo: .012, ms: -.14, mw: .84, bl: .3 },
  relief: { open: .74, low: .26, bi: .04, bo: -.01, mo: .03, ms: .9, mw: 1.08, te: 1, bl: .7, cheek: .5, tear: .2 }, guilt: { open: .82, low: .18, bi: .07, bo: -.02, kn: .5, ms: -.5, mw: .84, press: .5, red: .35, bl: .3, hold: .6 },
  cries: { open: .86, low: .22, bi: .085, bo: -.02, kn: .4, mo: .034, mr: .1, ms: -.6, mw: .9, te: .6, tear: .95, red: .7, bl: .9, hold: .2 }, begs: { open: 1.1, low: .06, bi: .08, bo: -.016, kn: .35, mo: .02, ms: -.45, mw: .82, tear: .7, red: .5, bl: .7, hold: .3 },
  hopes: { open: 1.08, low: .04, bi: .056, bo: -.004, mo: .02, ms: .22, mw: .86, te: 1, tear: .6, red: .4, bl: .8 }, small: { open: .94, low: .12, bi: .07, bo: -.02, ms: -.42, mw: .74, press: .3, tear: .5, red: .5, bl: .7 },
  late: { open: 1.06, low: .06, bi: .03, bo: .006, mo: .014, ms: .7, mw: .94, te: 1, bl: .9, cheek: .12, hold: 1 },
};
export const expression = (q) => { if (q == null) return { ...B0 }; if (typeof q === "string") { if (!EX[q]) throw new Error(`ce-heads: no expr "${q}"`); return { ...B0, ...EX[q] }; } if (q.from !== undefined) { const a = expression(q.from), b = expression(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; } return { ...expression(q.name ?? "stare"), ...q }; };
const HC = () => ({ f: C.hair, d: C.hairS, l: C.hairL });
const HEM_T = [[0, -.335], [16, -.35], [32, -.325], [46, -.23], [56, -.1], [66, .0], [74, .04], [84, -.02], [98, .02], [112, .1], [130, .2], [150, .26], [180, .28]];
function tomasHair(env) {
  const { a, small, k, lag, t } = env, col = HC(), out = combed(env, HEM_T, col, { puff: .045, amp: 7 }), L = [];
  // wet strands over the brow, the side ends in points over the ear and the nape
  if (a < 118) for (const [lon, y, dth, dy, w, i] of [[-30, -.4, 26, .2, .05, 0], [-6, -.42, 20, .23, .058, 1], [16, -.42, 18, .19, .05, 2], [34, -.36, 12, .18, .042, 3], [-46, -.32, -4, .24, .044, 4], [52, -.26, 6, .22, .04, 5]]) { const P = onShell(env, lon, y, dth, dy, .04, .05, { ph: i * 1.7, amp: 5, waves: 1 }).map((p, j, A) => [p[0] + (lag * 1.6 + .006 * Math.sin(t * 2 + i)) * k * (j / A.length) ** 2, p[1], p[2]]); if (meanZ(P) > .03) L.push([P, prof(P.length, w * k), {}]); }
  if (!small) for (const [lon, y, dy, i] of [[72, -.02, .16, 6], [-72, -.02, .16, 7], [118, .1, .2, 8], [-118, .1, .2, 9], [150, .18, .2, 10], [-150, .18, .2, 11], [178, .2, .2, 12]]) { const P = onShell(env, lon, y, 2, dy, .03, .05, { ph: i, amp: 3, waves: .8 }); if (meanZ(P) > -.02) L.push([P, prof(P.length, .05 * k), {}]); }
  out.top += L.map((l) => mass(env, [l], col, { lw: 1.05 })).join(""); if (a < 100) out.top += stache(env); return out;
}
function stache(env) {
  const { Pf, k, X, a, K2, lw, small, talk } = env, mc = K2("mouth"), cx = mc[0], y = mc[1], col = HC(), wide = X.mw, lift = -.36 * (X.mo + talk * .05) * .5; let s = "";
  for (const g of [-1, 1]) { const w = (g < 0 ? mc[2] : mc[3]) * wide; if (g > 0 && w < .02) continue; const p = (u, v) => Pf([cx + g * u * w, y + v + lift]), T = [p(-.04, -.088), p(.4, -.098), p(.95, -.078), p(1.4, -.03), p(1.62, .06), p(1.44, .068), p(1.1, .018), p(.6, -.028), p(-.04, -.034)], d = curve(T, [4]); s += `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${BR.compact ? Math.round(lw * 11) / 10 : lw}" stroke-linejoin="round"/>` + fillP(d, mix(col.f, INK, .25)); if (!small) for (let j = 0; j < 6; j++) { const u = j / 6; s += fillP(thinP([p(.1 + .5 * u, -.084 + .02 * u), p(.42 + .62 * u, -.06 + .014 * u), p(.8 + .72 * u, -.03 + .07 * u)], .011 * k), j % 2 ? col.l : mix(col.d, INK, .5), .9); } }
  void a; return s;
}
const jawShade = (env) => { const { FM, seenF, Pf, C: S, k, small, jaw } = env, pts = [[-84, .02], [-78, .16], [-58, .26], [-36, .3], [-14, .28], [14, .28], [36, .3], [58, .26], [78, .16], [84, .02], [88, .3], [60, .62], [0, .66], [-60, .62], [-88, .3]].map(([p, y]) => Pf(FM(p, y, .06))); let s = fillP(curve(pts, [0, 9]), mix(S.s, C.hair, .4), .2), d = ""; if (small) return s; for (let j = 0; j < 90; j++) { const ph = -80 + 160 * hash(j * 2.7), y = lerp(.29, .48, hash(j * 5.1)) - .17 * sm(35, 80, Math.abs(ph)); if (seenF(ph) < .1 || (Math.abs(ph) < 22 && y < .4)) continue; const p = Pf(FM(ph, y + jaw * sm(.3, .45, y))); d += `M${Math.round(p[0] * 10) / 10} ${Math.round(p[1] * 10) / 10}l${(ph < 0 ? -.004 : .004) * k} ${.014 * k}`; } return s + `<path d="${d}" stroke="${mix(S.s, C.hair, .7)}" stroke-width="${Math.max(1.3, .006 * k)}" stroke-linecap="round" opacity=".7"/>`; };
const HEM_L = [[0, -.3], [14, -.3], [30, -.27], [44, -.19], [56, -.08], [66, .02], [80, .12], [96, .2], [116, .27], [138, .25], [160, .2], [180, .17]];
function luzHair(env) {
  const { a, small, k, lag, t, o, cy } = env, col = HC(), out = combed(env, HEM_L, col, { puff: .035, amp: 8 }), bk = sm(96, 128, a), wd = o.wind ?? .3; let tp = "";
  for (const g of [-1, 1]) {
    const fl = lag * .5 + .02 * wd * Math.sin(t * 5 + g), P = hangP(env, [[g * .34, .16, -.12], [g * .45, .25, -.1], [g * .51, .38, lerp(-.04, -.16, bk)], [g * .49, .53, lerp(.02, -.2, bk)], [g * .455, .66, lerp(.05, -.2, bk)]], g).map((p, i) => [p[0] + fl * k * (i / 4) ** 2, p[1], p[2]]), n = P.length, e = P[n - 1], q = P[n - 2], an = Math.atan2(e[1] - q[1], e[0] - q[0]), T = (x, y) => [e[0] + (Math.cos(an) * y - Math.sin(an) * x) * k, e[1] + (Math.sin(an) * y + Math.cos(an) * x) * k];
    const tuft = mass(env, [[[T(0, -.01), T(.012, .05), T(-.006, .11), T(.02, .2)], [.03, .058, .044, .002].map((v) => v * k)]], col, { lw: 1.2 }), knot = curve([T(-.052, -.03), T(.052, -.03), T(.058, .022), T(-.058, .022)]), bow = `<path d="${knot}" fill="${C.dress}" stroke="${INK}" stroke-width="${Math.max(2, .012 * k)}"/>` + fillP(thinP([T(-.04, .0), T(0, .006), T(.04, .0)], .012 * k), C.dressS), wisp = small ? "" : [[.4, .1], [.62, -.12], [.82, .12]].map(([u, w], i) => { const j = Math.min(n - 2, Math.floor(u * (n - 1))), c = P[j]; return fillP(thinP([c, [c[0] + w * .5 * k * g, c[1] - .02 * k], [c[0] + w * .95 * k * g, c[1] + .02 * k * (i - 1)]], .012 * k), col.d); }).join("");
    const s = tuft + wisp + plait(env, P, .072 * k, col, small ? 3 : 4) + bow; if (a > 104 || g * env.s < 0 && a > 40) tp += s; else out.mid += s; env.at[g * cy > 0 ? "plaitR" : "plaitL"] = e;
  }
  // a crooked fringe she cut herself, hair that stands off
  const L = []; if (a < 110) for (const [lon, y, dth, dy, w, i] of [[-46, -.35, -7, .3, .044, 0], [-37, -.38, -5, .24, .05, 1], [-28, -.41, -3, .3, .046, 8], [-19, -.42, -5, .22, .052, 9], [-10, -.43, 1, .31, .048, 2], [-1, -.43, -3, .25, .052, 10], [8, -.43, 3, .29, .044, 3], [17, -.42, 0, .215, .052, 11], [26, -.41, 6, .29, .046, 4], [35, -.385, 3, .245, .05, 12], [45, -.35, 8, .29, .042, 5], [57, -.24, 2, .34, .046, 6], [-57, -.24, -2, .36, .046, 7]]) { const P = onShell(env, lon, y, dth, dy, .045, .03, { ph: i * 2.1, amp: 1.2, waves: .5 }).map((p, j, A) => [p[0] + (lag * .8 + .005 * Math.sin(t * 2.2 + i)) * k * (j / A.length) ** 2, p[1], p[2]]); if (meanZ(P) > .04) L.push([P, prof(P.length, w * k, .3), {}]); }
  out.top = (out.top ?? "") + tp + mass(env, L, col, { lw: 1.1 }); return out;
}
const dirt = (env) => { const { FM, seenF, Pf, k, C: S, small } = env; if (small) return ""; let s = ""; for (const [p, y, r] of [[-38, .17, 1], [31, .2, .8], [12, .4, .7]]) if (seenF(p) > .2) s += fillP(curve([[-1, 0], [-.2, -.5], [.9, -.3], [1, .3], [.1, .5], [-.8, .4]].map(([x, z]) => { const q = Pf(FM(p, y)); return [q[0] + x * .05 * r * k, q[1] + z * .035 * r * k]; })), mix(S.s, C.hair, .25), .32); return s; };
export function castOf(o) {
  if (o.who === "tomas") return { who: "tomas", A: 0, G: { ...LUCA, brow: { ...LUCA.brow, w: LUCA.brow.w * 1.12 }, irisR: .056 }, old: .22, sk: 0, tones: { f: C.skin, s: C.skinS, l: C.skinL }, ear: 1, hollow: .22, browA: 0, browC: mix(C.hair, INK, .4), browW: 1.12, teeth: .04, hair: tomasHair, marks: jawShade, iris: mix("#4a2a1c", BR.M.iris, .3), smallK: 110 };
  if (o.who === "luz") return { who: "luz", woman: true, noSpot: true, A: 0, G: { ...CHILD, nose: CHILD.nose.map((q) => q.map(([x, y]) => [x * .86, y < .1 ? .1 + (y - .1) * .22 : y])), irisR: .07, brow: { ...CHILD.brow, w: CHILD.brow.w * 1.3 } }, old: 0, sk: 0, wetOK: true, tones: { f: C.kid, s: C.kidS, l: C.kidL }, ear: 1.04, wing: .56, lashes: [[5, .12, -.004], [4, .11, -.018]], browC: mix(C.hair, INK, .3), browW: 1.1, gap: gapTooth, teeth: .044, hair: luzHair, marks: dirt, iris: mix("#4a2618", BR.M.iris, .25), smallK: 100 };
  throw new Error("ce-heads: no person " + o.who);
}
export function head(o) { (o.who === "luz" ? CE.kidSkin : CE.manSkin)(); return BH.head({ seed: 3, ...o, cast: castOf(o), X: expression(o.expr) }); }
void brushD; void D2R;
