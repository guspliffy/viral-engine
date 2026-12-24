// THE CURUPIRA, WHOLE: body, arms, BACKWARD FEET, its movement (a film run backwards). Designed + coded by Opus (creative director), 24 Dec 2026, from key-i1-v3 / creature-big-v1. Head = curupira-head.mjs.
import * as CU from "../../legend-cu-look.mjs";
import * as CP from "../../legend-cu-plan.mjs";
import * as B from "./curupira-body.mjs";
import { head, hairShadow } from "./curupira-head.mjs";
import { mane, sparks } from "./curupira-fire.mjs";
import { smokeOf } from "../../legend-cu-prints.mjs";
const { M, E, INK, clamp, lerp, hash, mix } = CU, PI = Math.PI, RAD = PI / 180;
const { ease, ss, L2, dist, poly, curve, sample, stroke, plates, cracks, limb, shards, joint, foot, footMap, hand, fern, orchid, moss, ik, arm3, leg, f1, vnoise, breathOf, angOf, logLeg } = B;
const FOOT = 225;   // px at k 1 = CP / prints LEN.it (0.78 m), so 288 px a metre and a step of 0.8 m = 231 px
export const PXM = FOOT / .78, STEP = .8 * PXM;

// ================= THE SIDE BODY (stoop + walk), typed at k 1 facing LEFT, origin O = the ground under it =================
const O = [865, 1475];
const BACK = [[742, 566], [796, 512], [868, 484], [944, 512], [1000, 600], [1018, 712], [1004, 824], [978, 914], [1000, 986], [980, 1064]];
const FRONT = [[716, 690], [742, 748], [762, 800], [784, 850], [818, 890], [864, 912], [906, 924], [922, 940], [884, 986], [882, 1070]];
function side(o) {
  const { t = 0, bend = .6, head: ho = {}, open = .5, hot = 1 } = o, k = o.k ?? 1, fl = o.flip ? -1 : 1, br = Math.sin(t * 1.55), dy = o.drop ?? 0, dx = o.dx ?? 0;
  // the bend: everything above the hips turns forward and down round the pelvis
  const an = -(bend - .6) * .34, warp = ([x, y]) => { const w = ss(1060, 640, y), a = an * w, c = Math.cos(a), s = Math.sin(a), u = x - 944, v = y - 1000; return [944 + u * c - v * s, 1000 + u * s + v * c + (bend - .6) * 26 * w]; };
  const T = ([x, y]) => [o.x + (x + dx - O[0]) * k * fl, o.y + (y + dy - O[1]) * k], U = (p) => T(warp(p));
  const H0 = warp([610, 700]), hx = lerp(H0[0], H0[0] - 22, clamp((bend - .6) / .4)), hy = H0[1] + clamp((bend - .6) / .4) * 34, hp = T([hx, hy]), hh = 440 * k, sd = o.seed ?? 5;
  const head_ = head({ x: hp[0], y: hp[1], h: hh, yaw: -46 * fl, pitch: 10 + 9 * (bend - .6), roll: (-11 - 10 * (bend - .6)) * fl, t, ...ho });
  const light = T([hx + 60, hy + 20]), base = { k, t, light, reach: 1000 * k, hot, day: o.day };
  const mp = (s, v) => { const q = clamp(s) * 9, i = Math.min(8, Math.floor(q)), u = q - i, h = (P, c) => { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(9, i + 2)]; return .5 * (2 * b[c] + (d[c] - a[c]) * u + (2 * a[c] - 5 * b[c] + 4 * d[c] - e[c]) * u * u + (3 * b[c] - a[c] - 3 * d[c] + e[c]) * u ** 3); }, w = (v + 1) / 2, swell = 1 + .012 * br * Math.sin(PI * clamp(s * 1.5)); const fx = lerp(h(BACK, 0), h(FRONT, 0), swell), fy = lerp(h(BACK, 1), h(FRONT, 1), swell); return U([lerp(fx, h(BACK, 0), w), lerp(fy, h(BACK, 1), w)]); };
  const edge = (s, v, a) => { const p = mp(s, v), q = mp(s, v * .96), n = dist(p, q) || 1, r = a * k * vnoise(s * 26 + v * 9, sd) + (hash(Math.floor(s * 17), v + 3) > .55 ? a * k * (s * 17 % 1) : 0); return [p[0] + (p[0] - q[0]) / n * r, p[1] + (p[1] - q[1]) / n * r]; };
  const sil = []; for (let i = 0; i <= 42; i++) sil.push(edge(i / 42, 1, 6)); for (let i = 26; i >= 0; i--) sil.push(edge(i / 26, -1, 3)); const sd_ = poly(sil);
  let tor = `<path d="${sd_}" fill="${INK}" stroke="${INK}" stroke-width="${f1(12 * k)}" stroke-linejoin="round"/>`, spl = [];
  // spine: broken splinters
  for (let i = 0; i < 9; i++) { const s = .2 + i * .062, p = mp(s, .97), q = mp(s + .02, .97), a = angOf(p, q) - PI / 2 * fl; spl.push([p[0], p[1], a + (.5 + .3 * hash(i, 3)) * fl, (26 + 34 * hash(i, 5)) * k * (i % 2 ? .75 : 1.1), (15 + 8 * hash(i, 7)) * k]); }
  // the hollow chest: ember dark, ribs like charred branches in front of it
  const cav = [], a0 = .17, a1 = .6; for (let i = 0; i <= 12; i++) cav.push(mp(lerp(a0, a1, i / 12), .42)); for (let i = 12; i >= 0; i--) cav.push(mp(lerp(a0, a1, i / 12), -.86));
  const gl = breathOf(t, 1); tor += `<path d="${sd_}" fill="${M.barkD}"/><path d="${curve(cav)}" fill="${E.hole}"/>`;
  const blob = (s, v, r, sd2) => { const c = mp(s, v), P = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI, q = r * k * (.75 + .45 * hash(sd2, i)); P.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * .8]); } return curve(P); };
  tor += `<path d="${blob(.4, -.15, 74, 3)}${blob(.28, -.2, 52, 4)}${blob(.52, -.1, 50, 5)}" fill="${mix(E.hole, E.emberD, .75 * hot)}"/><path d="${blob(.4, -.1, 44, 6)}${blob(.3, -.15, 25, 7)}${blob(.51, -.1, 24, 8)}" fill="${E.ember}" opacity="${f1(hot * (.45 + .4 * gl))}"/><path d="${blob(.4, -.05, 19, 9)}" fill="${E.emberCore}" opacity="${f1(hot * gl * .9)}"/>`;
  const ri = [], rf = [], rs = [], rl = []; for (let i = 0; i < 8; i++) { const s0 = .2 + i * .056, P = [.62, .3, -.06, -.42, -.74, -.97].map((v, j) => mp(clamp(s0 + [0, .028, .044, .046, .036, .014][j] + .008 * hash(i, j)), v)), w = (21 - i * .9) * k; ri.push(stroke(P, w + 9 * k, w * .75 + 9 * k)); rf.push(stroke(P, w, w * .62)); rs.push(stroke(P.map((p) => [p[0], p[1] + w * .26]), w * .5, w * .22)); rl.push(stroke(P.slice(1).map((p) => [p[0] - w * .1 * fl, p[1] - w * .24]), w * .2, w * .16)); }
  tor += `<path d="${ri.join("")}" fill="${INK}"/><path d="${rf.join("")}" fill="${mix(M.bark, M.barkL, .7)}"/><path d="${rs.join("")}" fill="${M.barkS}"/><path d="${rl.join("")}" fill="${mix(M.barkL, M.barkR, .55)}"/>`;
  { const kn = []; for (let i = 0; i < 8; i++) { const s0 = .2 + i * .056, a = mp(s0 + .04, -.2 + .35 * hash(i, 9)), b = mp(s0 + .046, -.5 + .3 * hash(i, 11)); kn.push(poly([a, L2(a, b, .5), b], false)); } tor += `<path d="${kn.join("")}" fill="none" stroke="${M.barkD}" stroke-width="${f1(2.4 * k)}"/>`; }
  // back, flank, belly, hips: plates
  const hb = (s, v) => Math.max(.9 * ss(.12, .55, vnoise(s * 9, sd) * .6 + vnoise(v * 2.4 + 7, sd + 2) * .4), .7 * Math.exp(-(((s - .86) / .08) ** 2)));
  const cover = (a, b, v0, v1, ln, seed) => { const P = []; for (let i = 0; i <= 10; i++) P.push(mp(lerp(a, b, i / 10), v0 + (i % 2 ? .05 : -.04))); for (let i = 10; i >= 0; i--) P.push(mp(lerp(a, b, i / 10), v1)); return `<path d="${poly(P)}" fill="${M.barkD}" stroke="${INK}" stroke-width="${f1(5 * k)}" stroke-linejoin="round"/>` + plates((s, v) => mp(lerp(a, b, s), v), { ...base, len: (b - a) * 1050 * k, wid: 128 * k, lanes: ln, pl: 96 * k, seed, cover: [v0, v1], heat: hb }); };
  tor += cover(.6, 1, -1, 1, 5, 41) + cover(0, .24, -1, 1, 6, 43) + cover(.16, .68, .36, 1, 4, 47);
  { const P = [.14, .24, .34, .44, .54, .64].map((s) => mp(s, -.95)); const st = stroke(P, 30 * k, 15 * k); tor += `<path d="${st}" fill="${mix(M.bark, M.barkL, .5)}" stroke="${INK}" stroke-width="${f1(8 * k)}" paint-order="stroke" stroke-linejoin="round"/><path d="${stroke(P.map((p) => [p[0] - 5 * k * fl, p[1] - 1 * k]), 8 * k, 4 * k)}" fill="${M.barkR}"/>`; }
  tor += cracks(mp, [[[.2, .55], [.26, .8], [.33, .62], [.4, .84], [.47, .66]], [[.33, .62], [.36, .45], [.43, .4]], [[.52, .8], [.58, .5], [.64, .7], [.7, .3]], [[.72, -.2], [.77, .3], [.84, 0], [.92, .35]], [[.84, 0], [.86, -.5], [.93, -.6]], [[.06, .5], [.12, .75], [.18, .5]]], { k, t, seed: sd, hot, w: 9, amp: 7 });
  { const I = [], J = []; for (let i = 0; i <= 14; i++) { const s = lerp(.01, .3, i / 14); I.push(mp(s, .985)); J.unshift(mp(s, .985 - .07 * Math.sin(PI * i / 14))); } tor += `<path d="${poly([...I, ...J])}" fill="${mix(M.barkR, E.ember, .3)}"/>`; }
  // neck: tendons from the hump into the skull
  const nk = head_.at.neck ?? hp, n0 = U([806, 596]), nm = L2(n0, nk, .5), neck = limb([n0, [nm[0], nm[1] - 14 * k], nk], [74 * k, 54 * k, 44 * k], { ...base, seed: 51, lanes: 5, cr: 1 });
  // arms
  const Hf = o.handF ?? [690, 1262], Hn = o.handN ?? [988, 1262], arm = (S, h, w, e1, e2, seed, op, side_, ang, dim = 0) => { const s = U(S), wr = T(h), d0 = dist(S, h), a = T(L2(S, h, .36)), b = T(L2(S, h, .7)); a[0] += e1 * k * fl; b[0] += e2 * k * fl; void d0; const A = arm3([s, a, b, wr], w.map((v) => v * k), { ...base, seed, dim }), hd = hand(wr, fl > 0 ? ang : PI - ang, 150 * k, { light, t, open: op, side: side_ * fl, k, seed, hot }); return { svg: A.under + A.ink + hd.ink + A.fill + hd.fill, hand: hd, A, s }; };
  const far = arm([796, 726], Hf, [36, 25, 22, 16], -62, 40, 61, o.openF ?? open, -1, o.angF ?? 1.62, .22), near = arm([892, 634], Hn, [47, 29, 25, 18], 80, 6, 67, o.openN ?? .35, 1, o.angN ?? 1.5);
  const sh = U([890, 636]), cap = joint(sh, 60 * k, { ...base, seed: 71, a: .4, hot: hot * .8 });
  // legs: the knees bend forward, the feet are turned right round
  const G = (n) => o.feet[n], L = (n, hip, W, seed) => { const dim = n === "far" ? .22 : 0, f = { len: FOOT * k, q: .42, t, light, reach: 1100 * k, k, hot, seed, splay: 1.25, ...G(n) }; const A = footMap(f).p3(.2, 0, .17), h = T(hip), l = 226 * k, Kn = ik(h, A, l, l, 1 * fl); logLeg({ owner: `it.${n}`, fig: "it", hip: h, knee: Kn, ankle: A, heel: footMap(f).p3(0, 0, 0), toe: footMap(f).p3(1, 0, 0), k: 1, headH: hh, fwd: [-fl, 0], toeFwd: [fl, 0], planted: !f.lift && !f.heelUp && !f.toeUp, pelvis: T([940, 1030]), creature: true }); return leg(h, Kn, A, W.map((v) => v * k), f, { ...base, seed, dim }); };
  const lf = L("far", [912, 1030], [38, 28, 20, 15], 81), ln = L("near", [962, 1036], [46, 33, 23, 17], 87);
  // the forest that grows on it
  const g = (s, v) => mp(s, v), F0 = g(.17, .96), F1 = g(.3, .97), F2 = g(.235, .95), OR = g(.36, .9), gr = moss([.09, .16, .23, .3].map((s) => g(s, 1)), 17 * k, { k, seed: 3 }) + moss([.42, .47, .53].map((s) => g(s, .98)), 11 * k, { k, seed: 5 }), a = (d) => fl > 0 ? d : PI - d;
  const plants = `${fern(F0[0], F0[1], 150 * k, a(-2.1), { t, k, bend: -.75 * fl, seed: 2 })}${fern(F1[0], F1[1], 172 * k, a(-.95), { t, k, bend: .85 * fl, seed: 5 })}${fern(F2[0], F2[1], 118 * k, a(-1.5), { t, k, bend: .4 * fl, seed: 8, n: 9 })}`;
  const flower = orchid(OR[0], OR[1], 37 * k, { t, k, stem: 74 * k, lean: .5 * fl, rot: .2 * fl }), shm = moss([[-54, -18], [-30, -44], [4, -54], [36, -42]].map(([x, y]) => [sh[0] + x * k * fl, sh[1] + y * k]), 13 * k, { k, seed: 9 }) + fern(sh[0] + 30 * k * fl, sh[1] - 40 * k, 84 * k, a(-.5), { t, k, bend: .8 * fl, seed: 11, n: 8 });
  const body = lf.under + ln.under + far.svg + lf.svg + plants + shards(spl, { k, rim: M.barkR }) + tor + gr + flower + neck.ink + neck.fill + ln.svg, frontArm = near.svg + cap.ink.replace(/stroke-width="[^"]*"/, `stroke-width="${f1(8 * k)}"`) + cap.fill + shm;
  const at = { face: hp, ...head_.at, handL: fl > 0 ? far.hand.palm : near.hand.palm, handR: fl > 0 ? near.hand.palm : far.hand.palm, footL: null, footR: null, shoulderL: far.s, shoulderR: near.s, footNear: ln.foot.at, footFar: lf.foot.at, tipF: far.hand.tip, tipN: near.hand.tip, pelvis: T([940, 1030]) };
  at.footL = lf.foot.at.mid[0] < ln.foot.at.mid[0] ? lf.foot.at : ln.foot.at; at.footR = at.footL === lf.foot.at ? ln.foot.at : lf.foot.at;
  const back = lf.under + ln.under + head_.back + body.slice((lf.under + ln.under).length) + frontArm;
  return { back, front: head_.front, svg: back + head_.front, light: glow(at.pelvis[0] - 130 * k * fl, o.y + 10 * k, 330 * k, t, hot), at, d: null };
}
// its orange light on the ground: flat hand-cut patches, screen blend
export function glow(x, y, r, t = 0, a = 1) { const b = .9 + .1 * breathOf(t); return CU.lightBlobs(x, y, [r * b, r * .66 * b, r * .36], E.ember, [.1 * a, .14 * a, .16 * a], 7, .3); }

// ---------- stoop
function stoop(o) {
  const k = o.k ?? 1, x = o.x ?? O[0], y = o.y ?? O[1], f = CP.VIEWS.ROOTS.itFeet, P = (p) => [x + (p[0] - O[0]) * k, y + (p[1] - O[1]) * k], a = P([f[0][0] - 24, f[0][1]]), b = P([f[1][0] + 18, f[1][1]]), op = o.open ?? ease(o.u ?? .5);
  return side({ ...o, k, x, y, openF: o.openF ?? lerp(.1, 1, op), feet: { far: { x: a[0], y: a[1], len: FOOT * .95 * k, toes: 4, inner: 1, ...o.footFar }, near: { x: b[0], y: b[1], toes: -7, inner: 1, ...o.footNear } } });
}
// ---------- walk: phase counts STEPS (whole number = standing dead still). Foot j is set down at j * step, as trail() does it: even feet = its left side of the path.
// one step: 0 .. .14 dead still / .14 .. .42 the foot peels off, heel first, toes last / .3 .. .66 swings, heel in front / .66 the heel touches / .66 .. .9 the sole rolls down toward the toes, and only now the weight comes after
export const walkRoot = (phase, step = STEP) => { const j = Math.floor(phase), u = phase - j; return (j + .16 * ss(.2, .5, u) + .84 * ss(.46, .94, u)) * step; };
function walk(o) {
  const k = o.k ?? (o.h ? o.h / 990 : 1), step = o.step ?? STEP * k, dir = o.dir ?? -1, ph = Math.max(0, o.phase ?? 0), j = Math.floor(ph), u = ph - j, root = walkRoot(ph, step), X = (d) => o.x + dir * d, t = o.t ?? 0;
  const nearOf = (n) => (((n % 2) + 2) % 2 === 0) === (dir < 0), lane = (n) => (nearOf(n) ? 1 : -1) * (o.lane ?? 20) * k, toes = dir < 0 ? 0 : 180, inn = (n) => (dir < 0) === true ? 1 : -1;
  // the feet that stand / move in this step: foot j + 1 stands at (j + 1), it swings from (j - 1); foot j stands
  const sw = ss(.3, .66, u), mv = { x: X(lerp(j - 1, j + 1, sw) * step), y: o.y + lane(j + 1), toes, inner: inn(j + 1), heelUp: 46 * ss(.14, .36, u) * (1 - ss(.36, .52, u)), toeUp: 24 * ss(.42, .6, u) * (1 - ss(.68, .9, u)), lift: .3 * Math.sin(PI * clamp((u - .26) / .4)) ** .9 * (u > .26 && u < .66 ? 1 : 0) }, st = { x: X(j * step), y: o.y + lane(j), toes, inner: inn(j) };
  const feet = nearOf(j) ? { near: st, far: mv } : { far: st, near: mv }, dip = 16 * Math.sin(PI * clamp((u - .2) / .74)) - 8, lag = 26 * Math.sin(PI * ss(.2, .95, u)), hs = (nearOf(j) ? 1 : -1) * lerp(1, -1, ss(.4, .95, u)) * 34;   // its hands trail behind the step
  const bx = X(root), g = side({ ...o, k, x: bx, y: o.y, flip: dir > 0, dx: -80 + lag * .5, drop: dip + 8, bend: (o.bend ?? .66) + .1 * Math.sin(PI * clamp((u - .3) / .6)), feet, handF: [690 - hs - 0, 1262], handN: [988 + hs, 1262 - 6], head: { roll: (-11 + 4 * Math.sin(PI * ss(.3, 1, u))) * (dir > 0 ? -1 : 1), ...o.head } });
  g.at.root = bx; g.at.dist = root; g.at.stands = { dist: j * step, x: st.x, y: st.y }; g.at.moves = { x: mv.x, y: mv.y, heelDown: u > .66, down: ss(.66, .9, u) }; g.at.printsUpto = j + (u >= .9 ? 1 : 0); return g;
}

// ================= BIG: from the front, low over two planted arms, coming at us =================
const YL = [[322, 520], [296, 604], [300, 690], [330, 772], [388, 838], [456, 886], [488, 938], [446, 992], [478, 1064]], YR = [[764, 516], [790, 600], [782, 688], [748, 768], [690, 836], [622, 884], [596, 938], [640, 988], [606, 1066]];
function big(o) {
  const u = clamp(o.u ?? 0), t = o.t ?? 0, hot = o.hot ?? 1, k = o.k ?? 1, cx = o.x ?? 540, cy = o.y ?? 1560, br = Math.sin(t * 1.55);
  // one step of its reversed walk: hand (screen left) up .06-.4, foot (screen right) .26-.62, only then the weight comes after it, .5-.94; then dead still
  const b = ss(.5, .94, u), z = k * lerp(1, 1.1, b), T = ([x, y]) => [cx + (x - 540 - 14 * b) * z, cy + (y - 1560) * z + 44 * k * b], G = ([x, y]) => [cx + (x - 540) * k, cy + (y - 1560) * k], hu = clamp((u - .06) / .34), fu = clamp((u - .26) / .4);
  const HL = [[150, 1392], [126, 1452]], HR = [[930, 1422], [930, 1422]], up = (v) => Math.sin(PI * v), hl = G([lerp(HL[0][0], HL[1][0], ease(hu)) - 26 * up(hu), lerp(HL[0][1], HL[1][1], ease(hu)) - 150 * up(hu)]), hr = G(HR[0]), hs = lerp(1, 1.09, ease(hu));
  const hp = T([540, 760]), hh = 470 * z, H = head({ x: hp[0], y: hp[1], h: hh, yaw: -4, pitch: 8, roll: 3 + 3 * Math.sin(PI * b), t, ...(o.head ?? {}) }), light = T([540, 700]), base = { k: z, t, light, reach: 1150 * z, hot };
  const mp = (s, v) => { const q = clamp(s) * 8, i = Math.min(7, Math.floor(q)), e = q - i, a = L2(YL[i], YL[i + 1], e), c = L2(YR[i], YR[i + 1], e), w = 1 + .012 * br * Math.sin(PI * clamp(s * 1.6)), p = L2(a, c, .5 + v / 2 * w); return T(p); };
  // the hump behind the head
  const HP = [[268, 560], [276, 476], [318, 404], [384, 362], [462, 372], [532, 396], [604, 378], [688, 352], [758, 392], [812, 470], [812, 560], [700, 620], [540, 640], [380, 620]], hd = curve(HP.map((p, i) => T([p[0] + 5 * vnoise(i, 3), p[1] + 8 * vnoise(i, 5)])));
  const hm = (s, v) => { const q = clamp(s) * 8, i = Math.min(7, Math.floor(q)), e = q - i, a = L2(HP[i + 1], HP[i + 2], e), c = [lerp(330, 760, s), 640]; return T(L2(c, a, (v + 1) / 2)); };
  const spl = []; for (let i = 0; i < 11; i++) { const s = .1 + i * .08, p = hm(s, .94), a = angOf(hm(s, .8), p); spl.push([p[0], p[1], a + (s - .5) * .5, (34 + 44 * hash(i, 5)) * z * (i % 2 ? .7 : 1.1) * (1 - Math.abs(s - .5) * .6), (20 + 9 * hash(i, 7)) * z]); }
  const blade = (P, W, seed) => limb(P.map(T), W.map((v) => v * z), { ...base, seed, lanes: 5, pl: 120 * z, rough: .2 }), bL = blade([[520, 440], [420, 424], [322, 512]], [66, 84, 62], 121), bR = blade([[552, 440], [660, 412], [768, 510]], [66, 86, 62], 123), vt = [[536, 392, 34], [540, 446, 40], [538, 508, 44]].map(([x, y, r], i) => { const j = joint(T([x, y]), r * z, { ...base, seed: 131 + i, ry: .72, a: 0 }); return j.ink + j.fill; }).join("");
  let s = shards(spl, { k: z, rim: M.barkR }) + `<path d="${hd}" fill="${M.barkD}" stroke="${INK}" stroke-width="${f1(13 * z)}" paint-order="stroke"/>` + bL.ink + bR.ink + bL.fill + bR.fill + shards([[...T([536, 366]), -1.62, 86 * z, 30 * z], [...T([508, 384]), -2.0, 50 * z, 22 * z], [...T([566, 380]), -1.2, 58 * z, 24 * z]], { k: z, rim: M.barkR }) + vt;
  // chest: hollow, ribs from both sides round to the front, waist, hips
  const sil = []; for (let i = 0; i <= 26; i++) { const p = mp(i / 26, -1); sil.push([p[0] + 5 * z * vnoise(i, 2), p[1]]); } for (let i = 26; i >= 0; i--) { const p = mp(i / 26, 1); sil.push([p[0] + 5 * z * vnoise(i, 6), p[1]]); }
  s += `<path d="${poly(sil)}" fill="${M.barkD}" stroke="${INK}" stroke-width="${f1(13 * z)}" paint-order="stroke" stroke-linejoin="round"/>`;
  const gl = breathOf(t, 1), bl = (a, v, r, q) => { const c = mp(a, v); return curve(Array.from({ length: 11 }, (_, i) => { const e = i / 11 * 2 * PI, w = r * z * (.75 + .45 * hash(q, i)); return [c[0] + Math.cos(e) * w, c[1] + Math.sin(e) * w]; })); };
  s += `<path d="${bl(.42, 0, 120, 3)}${bl(.25, -.5, 60, 5)}${bl(.25, .5, 60, 6)}" fill="${mix(E.hole, E.emberD, .7 * hot)}"/><path d="${bl(.44, -.1, 74, 4)}" fill="${E.ember}" opacity="${f1(hot * (.5 + .4 * gl))}"/>`;
  const I = [], F = [], S = [], Lh = []; for (let i = 0; i < 9; i++) for (const sg of [-1, 1]) { const q = .06 + i * .062 + (sg > 0 ? .012 : 0), P = [1, .8, .55, .3, .1].map((v, j) => mp(q + [.0, .03, .055, .085, .11][j], v * sg)), w = (23 - i * .8) * z; I.push(stroke(P, w + 9 * z, w * .7 + 9 * z)); F.push(stroke(P, w, w * .6)); S.push(stroke(P.map((p) => [p[0], p[1] + w * .27]), w * .48, w * .2)); Lh.push(stroke(P.slice(1).map((p) => [p[0], p[1] - w * .25]), w * .2, w * .18)); }
  s += `<path d="${I.join("")}" fill="${INK}"/><path d="${F.join("")}" fill="${mix(M.bark, M.barkL, .7)}"/><path d="${S.join("")}" fill="${M.barkS}"/><path d="${Lh.join("")}" fill="${mix(M.barkL, M.barkR, .6)}"/>`;
  const low = []; for (let i = 0; i <= 8; i++) low.push(mp(lerp(.6, 1, i / 8), -1)); for (let i = 8; i >= 0; i--) low.push(mp(lerp(.6, 1, i / 8), 1)); s += `<path d="${poly(low)}" fill="${M.barkD}"/>` + plates((a, v) => mp(lerp(.6, 1, a), v), { ...base, len: 230 * z, wid: 85 * z, lanes: 5, pl: 80 * z, seed: 33, heat: (a, v) => .8 * Math.exp(-(((a - .5) / .2) ** 2)) + .4 * hash(Math.round(a * 4), Math.round(v * 3)) }) + cracks(mp, [[[.66, -.4], [.74, .1], [.82, -.2], [.9, .3]], [[.74, .1], [.78, .5], [.86, .6]]], { k: z, t, seed: 8, hot, w: 9 });
  // legs. toes point AWAY from us (and a little outward), heels at us
  const Lg = (n, hip, fx, fy, toes, inner, W, bend, seed, lf) => { const f = { x: fx[0], y: fx[1], len: FOOT * 1.1 * k * lf.z, toes, inner, q: .5, t, light, reach: 1500 * z, k: k * lf.z, hot, seed, splay: 1.2, toeUp: lf.toeUp, heelUp: lf.heelUp, lift: lf.lift }, A = footMap(f).p3(.2, 0, .17), h = T(hip), Kn = ik(h, A, 192 * z, 186 * z, bend); void n; void fy; return leg(h, Kn, A, W.map((v) => v * z), f, { ...base, seed }); };
  const st0 = G([398, 1346]), mvd = G([lerp(678, 690, ease(fu)), lerp(1318, 1410, ease(fu))]), LL = Lg("L", [474, 1020], st0, 0, 112, -1, [44, 32, 23, 18], 1, 91, { z: 1 }), LR = Lg("R", [612, 1022], mvd, 0, 66, 1, [44, 32, 23, 18], -1, 95, { z: lerp(1, 1.05, ease(fu)), toeUp: 26 * ss(.35, .7, fu) * (1 - ss(.85, 1, fu)) || 0, heelUp: 40 * ss(0, .25, fu) * (1 - ss(.3, .6, fu)) || 0, lift: .34 * up(fu) });
  // arms: three pieces like the legs of a spider, hands planted
  const A = (S0, e1, e2, w, seed, sd, ang, sc) => { const a = arm3([T(S0), T(e1), [lerp(T(e2)[0], w[0], .35), T(e2)[1]], w], [58, 37, 35, 25].map((v) => v * z), { ...base, seed, bow: [.03 * sd, .03 * sd, -.03 * sd] }), h = hand(w, ang, 205 * k * sc, { light, t, open: 1, spread: 1.25, side: sd, k: k * sc, seed, hot, thorn: .2, reach: 1600 * z }); return { svg: a.under + a.ink + h.ink + a.fill + h.fill, h }; };
  const AL = A([318, 512], [134, 664], [240, 1030], hl, 101, -1, 1.66 + .25 * up(hu), hs), AR = A([770, 508], [952, 690], [838, 1046], hr, 107, 1, 1.47, 1);
  const sh = (h, u_) => { const p = h.T(.55, 0); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] + 34 * k)}" rx="${f1(112 * k)}" ry="${f1(24 * k)}" fill="${M.barkD}" opacity="${f1(.5 * (1 - .8 * up(u_)))}"/>`; };
  const cL = joint(T([318, 514]), 70 * z, { ...base, seed: 111, a: .3 }), cR = joint(T([770, 510]), 70 * z, { ...base, seed: 113, a: 1.1 });
  const p = (a, v) => hm(a, v), pl = [fern(...p(.12, .95), 170 * z, -2.35, { t, k: z, bend: -.6, seed: 2 }), fern(...p(.2, .97), 190 * z, -1.75, { t, k: z, bend: -.7, seed: 4 }), fern(...p(.9, .95), 180 * z, -.8, { t, k: z, bend: .7, seed: 6 }), fern(...p(.8, .97), 130 * z, -1.35, { t, k: z, bend: .6, seed: 8, n: 9 })].join(""), OR = p(.71, .97), mo = moss([.06, .12, .18, .25].map((a) => p(a, .98)), 18 * z, { k: z, seed: 3 }) + moss([.74, .82, .9, .96].map((a) => p(a, .98)), 18 * z, { k: z, seed: 7 }), sm = (c, r) => moss([[-.8, -.5], [-.3, -.92], [.3, -.92], [.8, -.5]].map(([x, y]) => [c[0] + x * r, c[1] + y * r]), 14 * z, { k: z, seed: r });
  const cS = T([318, 514]), cE = T([770, 510]), back = LL.under + LR.under + H.back + LL.svg + LR.svg + pl + s + mo + orchid(OR[0], OR[1], 46 * z, { t, k: z, stem: 86 * z, lean: .3 }) + sh(AL.h, hu) + sh(AR.h, 0) + AL.svg + AR.svg + cL.ink + cL.fill + cR.ink + cR.fill + sm(cS, 68 * z) + sm(cE, 69 * z) + fern(cS[0] - 40 * z, cS[1] - 40 * z, 96 * z, -2.8, { t, k: z, bend: -.7, seed: 12, n: 9 }) + fern(cE[0] + 44 * z, cE[1] - 34 * z, 104 * z, -.3, { t, k: z, bend: .8, seed: 14, n: 9 });
  const HB = H.back; void HB;
  return { back, front: H.front, svg: back + H.front, light: glow(...T([540, 1330]), 420 * z, t, hot) + glow(...G([540, 1540]), 250 * k, t, hot), at: { ...H.at, face: hp, handL: AL.h.palm, handR: AR.h.palm, footL: LL.foot.at, footR: LR.foot.at, shoulderL: cS, shoulderR: cE } };
}

const STATES = { stoop, big, walk };
export function it(state, o = {}) { const f = STATES[state]; if (!f) throw new Error(`curupira: no state "${state}" (have ${Object.keys(STATES).join(", ")})`); return f(o); }
