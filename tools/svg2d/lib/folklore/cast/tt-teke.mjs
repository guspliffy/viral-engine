// Teke Teke: HER HEAD (one drawing from yaw -95 to 95, any roll), her eyes in the dark. A1, 22 Dec 2026. Truth: crop-heads, crop-side. Usage: header of tt-half.mjs (it re-exports everything here).
// How it is made: the face is typed in hh as a relief (x, y, z) read off the upright crop-heads and turned by yaw / pitch; the OUTLINE is typed for 0, 40 and 85 degrees and blends; hair grows on the skull and hangs with the
// screen's gravity whatever the roll. The mouth is one frozen relief: only `jaw` ever changes it.
import * as TT from "../../legend-tt-look.mjs";
import { logHead } from "../../limbs.mjs";
import { follow } from "../stock/life.mjs";
import { D, f1, l2, sm, jit, path, poly, sample, tube, line, fill, lw, solid, icicle, crackPts, needles } from "./tt-ink.mjs";
const { M, E, hash, lerp, clamp, mix } = TT;
const HA = () => mix(M.thair, E.ink, .5), HS = () => mix(M.thairS, E.ink, .4);      // the hair stays black in every light (the heater turns the palette brown)
const mir = (P) => P.map((p, i) => [-P[(P.length - i) % P.length][0], P[(P.length - i) % P.length][1]]);
// outline: 22 points from the crown clockwise; 7..15 = the jaw
const OF = [[0, -.58], [.2, -.53], [.34, -.38], [.41, -.2], [.405, -.04], [.385, .06], [.355, .15], [.3, .24], [.245, .325], [.17, .42], [.095, .5], [0, .525], [-.095, .5], [-.17, .42], [-.245, .325], [-.3, .24], [-.355, .15], [-.385, .06], [-.405, -.04], [-.41, -.2], [-.34, -.38], [-.2, -.53]];
const OQ = [[.05, -.58], [.24, -.51], [.35, -.36], [.385, -.2], [.355, -.08], [.385, .025], [.36, .125], [.335, .215], [.32, .305], [.295, .41], [.245, .495], [.16, .52], [.05, .485], [-.05, .4], [-.15, .315], [-.23, .22], [-.3, .11], [-.335, 0], [-.36, -.1], [-.37, -.22], [-.32, -.4], [-.16, -.54]];
const OP = [[-.02, -.57], [.15, -.47], [.25, -.34], [.3, -.2], [.285, -.1], [.425, .06], [.35, .115], [.35, .185], [.355, .28], [.325, .365], [.345, .47], [.27, .52], [.15, .475], [.03, .42], [-.09, .345], [-.17, .25], [-.2, .13], [-.24, 0], [-.3, -.12], [-.36, -.25], [-.32, -.42], [-.18, -.54]];
const JW = [0, 0, 0, 0, 0, 0, .04, .22, .5, .8, 1, 1, 1, .8, .5, .22, .04, 0, 0, 0, 0, 0];
// hair cap, outside, from the far temple over the crown to the near one
const CF = [[.46, .02], [.5, -.2], [.42, -.45], [.24, -.61], [0, -.67], [-.24, -.61], [-.42, -.45], [-.5, -.2], [-.46, .02]];
const CQ = [[.4, -.1], [.425, -.27], [.36, -.47], [.19, -.61], [-.05, -.67], [-.29, -.61], [-.48, -.43], [-.56, -.18], [-.52, .06]];
const CP = [[.27, -.3], [.27, -.4], [.2, -.52], [.07, -.61], [-.12, -.65], [-.36, -.58], [-.55, -.4], [-.62, -.14], [-.54, .12]];
const HL = [[-.415, .06, -.06], [-.39, -.14, .0], [-.335, -.3, .1], [-.2, -.42, .2], [-.05, -.5, .25], [.02, -.48, .25], [.18, -.42, .22], [.32, -.29, .12], [.385, -.12, .0], [.41, .06, -.06]];
const between = (A, B, u) => A.map((p, i) => l2(p, B[i], u));
const turn = (F, Q, P, ay) => ay < 40 ? between(F, Q, ay / 40) : between(Q, P, clamp((ay - 40) / 45));
const relief = (x, y) => .4 * Math.sqrt(Math.max(0, 1 - (x / .45) ** 2 - ((y + .02) / .75) ** 2));
// the frozen grin. a -1..1 = ear to ear
const AR = 1.38, lipX = (a) => .35 * Math.sin(a * AR) / Math.sin(AR), lipZ = (a) => .37 * (Math.cos(a * AR) - Math.cos(AR)) / (1 - Math.cos(AR));
const upY = (a) => lerp(.225, -.02, Math.abs(a) ** 1.9) + .012 * a, loY = (a) => lerp(.385, -.003, Math.abs(a) ** 2.05) + .012 * a;
const CRACKS = [[-.06, -.46, 105, .27, 3], [.14, -.42, 62, .26, 8], [-.29, -.33, 28, .2, 14], [-.36, .0, 42, .24, 21], [.16, .05, 18, .25, 33], [.36, -.03, 130, .2, 45], [-.16, .43, -12, .24, 52], [-.09, .06, 150, .22, 61], [.06, -.24, -40, .16, 77], [.24, .33, 120, .16, 84], [-.3, .22, 70, .18, 95]].map(([x, y, a, l, s]) => crackPts(x, y, a, l, s));

export function tekeHead(o) {
  const { x, y, k } = o, yaw = clamp(o.yaw ?? 0, -95, 95), ay = Math.abs(yaw), sg = yaw < 0 ? -1 : 1, pitch = o.pitch ?? 0, roll = (o.roll ?? 0) + (o.tilt ?? 0), jaw = clamp(o.jaw ?? 0), t = o.t ?? 0, talk = o.talk ?? 0, look = o.look ?? [0, 0];
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D), w = lw(k);
  const S = (p) => [x + (p[0] * cr - p[1] * sr) * k, y + (p[0] * sr + p[1] * cr) * k];                  // face frame -> screen
  const F = (q) => { const z = q[2] ?? relief(q[0], q[1]); return [q[0] * cy + z * sy, q[1] + z * sp * .8]; }, R = (q) => S(F(q));   // relief -> face frame (-> screen)
  const fit = (T) => (sg < 0 ? mir(T) : T), fitO = (T) => (sg < 0 ? T.map((p, i) => [-T[T.length - 1 - i][0], T[T.length - 1 - i][1]]) : T);
  const drop = (y0, j) => y0 + .47 * jaw * j;
  const out = fit(turn(OF, OQ, OP, ay)).map(([a, b], i) => S([a * (1 + (i > 8 && i < 14 ? .3 : .06) * jaw * JW[i]), drop(b, JW[i]) + (i > 6 && i < 16 ? .05 : -.02) * sp]));
  // gravity in the face frame, for shade and ice
  const G = [0, 1], down = [G[0] * cr + G[1] * sr, -G[0] * sr + G[1] * cr];
  let s = "";
  // ---- skin tones, clipped to the face
  const lit = o.light ?? -1;                        // -1: the shadow side is screen right of HER face
  const P3 = (A) => A.map(R), sh = [];
  sh.push(fill(path(P3([[.05 * -lit, -.62, .3], [.16 * -lit, -.35, .36], [.1 * -lit, -.2, .38], [.3 * -lit, -.05, .27], [.2 * -lit, .1, .34], [.33 * -lit, .22, .2], [.12 * -lit, .5, .3], [.6 * -lit, .6, 0], [.7 * -lit, -.6, 0]])), mix(M.tskinS, M.tskinD, .55), .9));
  sh.push(fill(path(P3([[-.45, -.6], [0, -.6, .2], [.45, -.6], [.38, -.3], [.18, -.4], [0, -.47], [-.18, -.4], [-.38, -.28]])), M.tskinS, .75));
  for (const q of [-1, 1]) {                        // sunken cheeks: a deep wedge from the ear down along the grin
    sh.push(fill(path(P3([[q * .42, -.02, .1], [q * .33, .03, .2], [q * .2, .1, .32], [q * .265, .115, .27], [q * .37, .03, .1]])), M.tskinD, .55));
    sh.push(fill(path(P3([[q * .36, .16, .1], [q * .27, .26, .2], [q * .15, .4, .28], [q * .2, .45, .2], [q * .4, .3, .05]])), M.tskinD, .5));
  }
  sh.push(fill(path(P3([[-.2, -.33], [-.05, -.36], [-.02, -.24], [-.08, -.23], [-.25, -.27]])), M.tskinL, .5));
  sh.push(fill(path(P3([[-.33, .0], [-.2, .035], [-.13, .1], [-.22, .09]])), M.tskinL, .5));
  sh.push(fill(path([[-.07, .475], [0, .455], [.07, .475], [.04, .505], [-.04, .505]].map(([a, b]) => R([a, drop(b, 1), .3]))), M.tskinL, .55));
  // folds that the grin pushed into the cheeks
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = q * (.93 - i * .16), X = lipX(a) * (1 + .1 + i * .03), Y = upY(a) - .035 - i * .012; sh.push(line(P3([[X * .93, Y + .05, lipZ(a) * .95 + .02], [X * 1.02, Y - .01, lipZ(a) * .9 + .02], [X * .97, Y - .075 - i * .012, lipZ(a) * .9 + .05]]), w * .55, M.tskinD, { op: .8 })); }
  // ---- eyes: which one is ice never changes sides of HER face (ice = her right = screen left when she faces us)
  const eyes = [[-.19, -.125, "ice", .083], [.215, -.105, "milk", .09]], eye = {}; let es = "";
  for (const [ex, ey, kind, r] of eyes) {
    const zc = .2, c = R([ex, ey, zc]), n0 = Math.atan2(ex, .3), face = Math.cos(n0 + yaw * D), rx = r * clamp(.42 + .62 * face, .1, 1), vis = clamp((face + .12) / .25); eye[kind] = c; if (vis <= 0) continue;
    const el = (dx, dy, a, b) => { const A = []; for (let i = 0; i < 12; i++) { const v = i * 30 * D; A.push(S([F([ex, ey, zc])[0] + dx + Math.cos(v) * a, F([ex, ey, zc])[1] + dy + Math.sin(v) * b])); } return A; }, q = ex < 0 ? -1 : 1;
    // the socket: a hollow, not a ring; it runs out toward the temple and the nose
    const so = el(0, .005, rx * 1.72, r * 1.6).map((p, i) => { const u = hash(i + (q > 0 ? 9 : 0)); return l2(p, c, -.02 - .12 * u); });
    es += fill(path(so), M.tskinD, .92) + fill(path(el(0, .0, rx * 1.38, r * 1.3)), mix(M.tskinD, E.ink, .6));
    for (let i = 0; i < 3; i++) { const e0 = F([ex, ey, zc]); es += line([[-1.5 + i * .2, .9 + i * .28], [-.3, 1.55 + i * .34], [1.1 - i * .2, 1.3 + i * .3]].map(([a, b]) => S([e0[0] + a * rx, e0[1] + b * r])), w * .45, M.tskinD, { op: .85 }); }
    es += line([[-1.7, -.9], [-.2, -1.75], [1.5, -1.1]].map(([a, b]) => S([F([ex, ey, zc])[0] + a * rx * q, F([ex, ey, zc])[1] + b * r])), w * .7, E.ink, { op: .8 });
    es += fill(path(el(0, 0, rx * 1.1, r * 1.1)), E.ink) + fill(path(el(0, 0, rx, r)), kind === "ice" ? mix(E.irisTT, M.tskinS, .12) : mix(E.milk, M.tskinS, .3));
    if (kind === "ice") {
      const lx = clamp(look[0] * cr + look[1] * sr, -1, 1), ly = clamp(-look[0] * sr + look[1] * cr, -1, 1), dx = lx * rx * .46, dy = ly * r * .46;
      es += fill(path(el(dx * .3, dy * .3, rx * .8, r * .8)), mix(E.irisTT, E.irisTTL, .5)) + fill(path(el(dx * .75, dy * .75, rx * .5, r * .5)), E.irisTTL) + fill(path(el(dx, dy, rx * .155, r * .155)), E.ink);
    } else {
      es += fill(path(el(-.1 * rx * q, -.1 * r, rx * .82, r * .8)), E.milk);
      const e0 = F([ex, ey, zc]); for (const [a, b, g, l, z] of [[-.8, .3, -20, .9, 5], [.75, .45, 200, .8, 9], [.1, .85, -100, .6, 12]]) for (const L of crackPts(a, b, g, l, z, 0)) es += line(L.map((p) => S([e0[0] + p[0] * rx * .95, e0[1] + p[1] * r * .95])), w * .24, mix(E.rimIce, M.tskinS, .5), { op: .8 });
    }
  }
  // ---- nose: a thin frozen blade
  const nf = 1 - sm((ay - 55) / 20); let ns = "";
  const nq = yaw >= 0 ? 1 : -1;
  if (nf > 0) ns += `<g${nf < 1 ? ` opacity="${f1(nf)}"` : ""}>` + fill(path(P3([[-.045 * nq, -.12, .3], [.02 * nq, -.1, .36], [.012 * nq, .06, .45], [-.012 * nq, .13, .47], [-.06 * nq, .13, .38], [-.045 * nq, .05, .36]])), M.tskinD, .6) + fill(path(P3([[.012 * nq, -.15, .34], [.02 * nq, -.05, .4], [.036 * nq, .07, .44], [.024 * nq, .128, .47], [.0, .115, .47], [.004 * nq, .0, .42]])), mix(M.tskinL, M.tskin, .3)) +
    line(P3([[.045 * nq, .06, .4], [.05 * nq, .125, .42], [.012 * nq, .15, .47]]), w * .6) + "</g>";
  ns += fill(poly(P3([[-.042, .135, .4], [-.018, .1, .43], [-.014, .14, .43]])) + poly(P3([[.042, .135, .4], [.018, .1, .43], [.014, .14, .43]])), E.ink);
  // ---- the mouth: from the middle outward until the face turns away
  const X = (a) => F([lipX(a), 0, lipZ(a)])[0]; let a1 = 1, a0 = -1;
  if (yaw > 2) { a1 = 0; while (a1 < 1 && X(a1 + .02) > X(a1)) a1 += .02; } if (yaw < -2) { a0 = 0; while (a0 > -1 && X(a0 - .02) < X(a0)) a0 -= .02; }
  const far = ay > 60 ? .02 : 0;                      // in profile the lips stand at the very edge
  const jm = (a) => 1 - Math.abs(a) ** 3, up = (a, d = 0) => R([lipX(a), upY(a) + d, lipZ(a) + far]), lo = (a, d = 0) => R([lipX(a) * (1 - .3 * jaw * jm(a)), drop(loY(a), jm(a)) + d, lipZ(a) + far]);
  const row = (f, n = 15) => { const A = []; for (let i = 0; i <= n; i++) A.push(f(lerp(a0, a1, i / n))); return A; };
  const lipU = row(up), lipL = row(lo), hole = [...lipU.map((p, i) => i === 0 || i === 15 ? [...p, 1] : p), ...lipL.slice(1, -1).reverse()];
  let ms = `<path d="${path([...row((a) => up(a, -.022)), ...row((a) => lo(a, .022)).reverse()])}" fill="${M.gumT}" stroke="${E.ink}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>` + fill(path(hole), M.mouthD);
  const mid = (a) => lerp(upY(a), loY(a), .5), up2 = [], lo2 = [], ub = [], NT = 17;
  for (let i = 0; i < NT; i++) {                      // long narrow teeth, each its own length and lean; never two alike, never a new one
    const c = (i + .5) / NT * 2 - 1, b = 1 / NT * .93, q = [c - b, c + b]; if (q[0] < a0 - .03 || q[1] > a1 + .03) { if (c < a0 || c > a1) continue; }
    const e = Math.max(.12, 1 - Math.abs(c) ** 2.2), L = (.098 + .03 * hash(i * 3.7)) * e + .018, T = (a, v) => R([lipX(a), v, lipZ(a) + far]), lean = jit(i * 1.9, .02), Lj = L * (1 + .55 * jaw);
    const p0 = up(q[0], .002), p1 = up(q[1], .002), tip = T(c + lean, upY(c) + Lj), m0 = T(q[0] + b * .22 + lean * .5, upY(c) + Lj * .62), m1 = T(q[1] - b * .22 + lean * .5, upY(c) + Lj * .62);
    up2.push(path([[...p0, 1], m0, [...tip, 1], m1, [...p1, 1]])); ub.push(poly([p0, l2(p0, m0, .5), l2(p1, m1, .7), p1]));
    const c2 = c + 1 / NT, r = [c2 - b, c2 + b]; if (r[1] > a1 + .02 || r[0] < a0 - .02 || c2 > .97) continue;
    const e2 = Math.max(.1, 1 - Math.abs(c2) ** 2.4), L2 = ((.085 + .03 * hash(i * 5.1)) * e2 + .012) * (1 + .5 * jaw), Tl = (a, v) => { const j = jm(a); return R([lipX(a) * (1 - .3 * jaw * j), drop(loY(a), j) - v, lipZ(a) + far]); };
    lo2.push(path([[...lo(r[0], -.002), 1], Tl(r[0] + b * .25, L2 * .6), [...Tl(c2 + lean, L2), 1], Tl(r[1] - b * .25, L2 * .6), [...lo(r[1], -.002), 1]]));
  }
  const teeth = (A, c) => A.length ? `<path d="${A.join("")}" fill="${c}" stroke="${E.ink}" stroke-width="${f1(Math.max(1.6, w * .32))}" stroke-linejoin="round"/>` : "";
  if (jaw > .02) ms += fill(path([lo(-.5, -.04), lo(-.2, -.13), lo(.05, -.16), lo(.3, -.12), lo(.55, -.04), lo(.2, .0), lo(-.2, .0)]), mix(M.gumT, E.ink, .45));
  ms += teeth(lo2, mix(M.tooth, M.toothD, .35)) + teeth(up2, M.tooth) + fill(ub.join(""), M.toothD, .75);
  if (jaw > .02) ms += [.16, -.3, .5].map((a, i) => line([up(a, .1), l2(up(a, .1), lo(a * .9, -.08), .5).map((v, j) => v + (j ? 0 : jit(i, .02) * k)), lo(a * .9, -.08)], w * .3, E.rimIce, { op: .55 * jaw })).join("");
  // ---- frost: cracks, crust on the brow
  const cw = ["", "", ""]; CRACKS.forEach((C) => { const zf = relief(C[0][0][0], C[0][0][1]) * cy - C[0][0][0] * sy; if (zf < .04) return; C.forEach((L, j) => { const Z = L.map(([a, b]) => R([a, b])); if (j) cw[2] += poly(Z, false); else { cw[0] += poly(Z.slice(0, 3), false); cw[1] += poly(Z.slice(2), false); } }); });
  const crackG = `<g fill="none" stroke="${M.frost}" stroke-linecap="round" stroke-linejoin="round" opacity=".85">` + [.42, .3, .2].map((q, i) => cw[i] ? `<path d="${cw[i]}" stroke-width="${f1(w * q)}"/>` : "").join("") + "</g>";
  const face = solid([{ d: path(out), f: mix(M.tskin, M.tskinS, .22), in: sh.join("") + crackG + es + ns + ms }], { w, rim: null });
  // ---- ice that hangs from the grin, always straight down the screen
  let ice = ""; const iy = [-.72, -.6, -.36, .3, .52, .78];
  iy.forEach((a, i) => { if (a < a0 || a > a1) return; const p = down[1] > .35 ? lo(a, .02) : lo(a, .015), l = (.07 + .13 * hash(i * 7.7)) * k * (1 - .25 * jaw), q = talk * Math.sin(t * 38 + i * 2) * 2.4; ice += icicle(p[0], p[1], l, k * .011, q); });
  const chin = out[11]; ice += icicle(chin[0] + k * .02, chin[1] - k * .01, k * .12, k * .012, talk * Math.sin(t * 31) * 2);
  // ---- hair
  const swing = o.past ? (() => { const v = follow((q) => { const a = o.past(q), b = o.past(q - .05); return [(a.x - b.x) / k + ((a.roll ?? 0) - (b.roll ?? 0)) * .008, 0]; }, t - .066, { hz: 5, damp: .8 }); return clamp(-v[0] * 2.2, -.35, .35); })() : 0;
  const hair = hairOf({ floor: o.floor, hl: o.hairLen ?? 1, S, F, R, out, k, w, cy, sy, sg, ay, t, talk, swing, roll, fitO, jaw, down });
  const at = { crown: S([0, -.58]), chin, mouth: l2(up(0), lo(0), .5), eyeL: eye.ice, eyeR: eye.milk, neckTop: S([-.3 * sy, .3]), jawHinge: R([sg * -.36, .05, .05]) };
  logHead({ owner: o.owner ?? "teke", head: [x, y], rot: roll, headH: k, headW: .82 * k, jaw: at.neckTop, neckTop: at.neckTop, ...(o.neckBase ? { neckBase: o.neckBase } : {}), view: ay > 60 ? "side" : "front", hidden: true });
  return { back: hair.back, front: face + `<g fill="${M.frostL}" stroke="${E.rimIce}" stroke-width="1.5">${ice.length ? `<path d="${ice}"/>` : ""}</g>` + hair.front, at };
}
// locks: root angle on the skull (0 = crown, + = screen right of an upright head), length, width, how far it stands off before it falls
const BACK = [[-22, 1.3, .15, .06], [26, 1.42, .15, .06], [-44, 1.5, .15, .09], [48, 1.3, .15, .09], [-62, 1.22, .13, .12], [66, 1.46, .13, .11], [-80, 1.42, .12, .12], [84, 1.16, .12, .12], [-98, 1.12, .12, .10], [102, 1.34, .12, .10], [-118, 1.3, .12, .07], [122, 1.06, .12, .07], [150, 1.24, .13, .04], [-150, 1.02, .13, .04]];
function hairOf(h) {
  const { S, R, k, w, cy, sy, sg, ay, t, talk, swing, fitO, down } = h; let back = "", front = "", ice = "";
  const cap = fitO(turn(CF, CQ, CP, ay)), cx = -.12 * sy, parts = [], lines = [], half = .42 + .1 * Math.abs(sy);
  // the wet mass behind the neck: one dark curtain with a cut end
  const m0 = S([cx, .02]), mw = half * k, low = [[-1.0, .4], [-.94, .86], [-.8, .7], [-.66, 1.18], [-.52, .8], [-.4, .98], [-.3, .84], [-.12, 1.34], [.02, .9], [.2, 1.04], [.3, .82], [.56, 1.24], [.66, .8], [.84, .92], [1.0, .4]].map(([a, b], i) => [m0[0] + a * mw + swing * k * b * .5, Math.min(m0[1] + b * k * .92 * h.hl, (h.floor ?? 1e6) + .02 * k), i % 14 ? 1 : 0]);
  parts.push({ d: path([[m0[0] - mw * .9, m0[1] - .1 * k], ...low, [m0[0] + mw * .9, m0[1] - .1 * k]]), f: HS() });
  const lie = (C, sd) => { if (h.floor === undefined) return C; const fl = h.floor; return C.map((p, j) => p[1] > fl ? [p[0] + sd * (p[1] - fl) * .75, fl + (.02 + .05 * hash(j)) * k] : p); };      // hair longer than the way to the floor lies there
  BACK.forEach(([a, len, wd, off], i) => {
    const r = [cx + Math.sin(a * D) * half, -.1 - Math.cos(a * D) * .48], p0 = S(r), od = S([cx + Math.sin(a * D) * 1.4, -.1 - Math.cos(a * D) * 1.4]), ol = Math.hypot(od[0] - p0[0], od[1] - p0[1]), ux = (od[0] - p0[0]) / ol, uy = (od[1] - p0[1]) / ol;
    const side = ux >= 0 ? 1 : -1, f = off * (1 + .5 * hash(i * 3.1)), L = len * h.hl * k * (.95 + .16 * hash(i)), sw = swing * k * (.6 + .5 * hash(i * 2.2)), kink = jit(i * 6.1, .03) * k, o1 = [p0[0] + ux * f * k, p0[1] + uy * f * k * .6];
    const C = lie(sample([p0, o1, [o1[0] + side * .09 * k + kink, o1[1] + .3 * L + (uy < 0 ? .1 * k : 0)], [o1[0] + side * .1 * k - kink + sw * .5, o1[1] + .66 * L], [o1[0] + side * (.06 + .1 * hash(i * 9)) * k + sw, o1[1] + L]], 2), side);
    parts.push({ d: path(tube(C, (s) => wd * k * .5 * (s < .15 ? .7 + 2 * s : 1) * Math.max(.02, 1 - Math.max(0, s - .2) / .8) ** .9, { tip: false })), f: i % 3 ? HA() : HS() }); lines.push([C, i, side, wd]);
    if (i % 2 === 0) { const a2 = C[4], e = [a2[0] + side * (.12 + .08 * hash(i)) * k + sw * .7, a2[1] + .4 * L]; parts.push({ d: path(tube([a2, l2(a2, e, .5).map((v, q) => v + (q ? -.03 : side * .02) * k), e], (s) => .032 * k * (1 - s) + .4, { tip: false })), f: HA() }); }
  });
  back = solid(parts, { w: w * .6 });
  for (const [C, i, side, wd] of lines) {             // each lock: an ice edge on its outer side, a dull sheen inside, now and then an icicle
    const e = C.map((p, j) => [p[0] + side * wd * .42 * k * Math.max(0, 1 - j / 8), p[1]]);
    back += line(e.slice(1, i % 2 ? 8 : 7), w * (i % 3 === 0 ? .95 : .65), i % 3 === 1 ? M.tsheen : E.rimIce, { a: .3, b: .8, st: 1 });
    if (i % 2) back += line(C.slice(1, 7).map((p) => [p[0] - side * .02 * k, p[1]]), w * .5, M.tsheen, { a: .3, b: .6, st: 1 });
    if (i % 3 !== 2) { const j = i % 2 ? 6 : 7, p = C[j], q = talk && i < 2 ? Math.sin(t * 34) * 2 : 0, L = k * (.13 + .12 * hash(i * 4)); ice += icicle(p[0], p[1] - .02 * k, L, k * .0075, q) + icicle(p[0] + side * .02 * k, p[1] - .06 * k, L * .55, k * .006, q) + icicle(p[0] - side * .016 * k, p[1] - .09 * k, L * .6, k * .006, q); }
  }
  back += fill(ice, M.frostL, .9); ice = "";
  // the cap: wet hair frozen to the skull
  const hl = HL.map((q) => h.F(q)); let mx = -9, mn = 9;
  if (sg > 0) for (let i = 4; i < hl.length; i++) { if (hl[i][0] < mx - .004) hl[i] = hl[i - 1]; else mx = hl[i][0]; } else for (let i = 5; i >= 0; i--) { if (hl[i][0] > mn + .004) hl[i] = hl[i + 1]; else mn = hl[i][0]; }
  const part = [.27 * sy, -.5], st = [];
  for (let i = 0; i < 8; i++) { const j = i + .5, c = l2(cap[i], cap[i + 1], .5), p = [part[0] + (c[0] - part[0]) * .12, part[1] - .06 + (c[1] - part[1]) * .1]; st.push(line([p, l2(p, [c[0], c[1] - .05], .55), [c[0] * .95, c[1] + .1]].map(S), w * (i % 2 ? .5 : .8), i % 3 === 0 ? E.rimIce : M.tsheen, { a: .4, b: .5, st: 2 })); }
  front += solid([{ d: path([...hl.map(S), ...cap.map(S)]), f: HA(), in: st.join("") }], { w: w * .6, rim: E.rimIce, ry: -1.1, rw: .9 });
  // locks that lie frozen ON the forehead: part -> brow -> temple, turning with the skull
  const lay = [[[-.04, -.49, .2], [-.13, -.39, .22], [-.24, -.27, .22], [-.3, -.1, .14], .05], [[.02, -.48, .2], [.1, -.37, .23], [.22, -.27, .22], [.31, -.16, .12], .045], [[-.12, -.47, .18], [-.26, -.36, .16], [-.36, -.18, .07], [-.385, .02, .0], .055], [[.12, -.46, .18], [.27, -.35, .14], [.365, -.17, .07], [.385, .05, .0], .05], [[.0, -.49, .2], [.03, -.4, .24], [.02, -.3, .27], [-.03, -.2, .28], .022]];
  for (const [a, b, c, d, wd] of lay) { const Q = [a, b, c, d], nrm = b[0] * cy * .8; const depth = b[2] * cy - b[0] * sy; if (depth < .06) continue; const P = Q.map(R), g = clamp((depth - .06) / .1); front += fill(path(tube(sample(P, 2), (s) => wd * k * .5 * g * (1 - s) ** .8 + .3, { tip: false })), HA()) + line(P.map((p) => [p[0] - .006 * k, p[1] - .006 * k]), w * .4, M.tsheen, { a: .5, b: .6, st: 1 }); }
  // loose wet strands beside the face: from the temple straight down the screen; on the side where they would fall ACROSS the face they stay short
  const over = [[-.37, -.24, .08, .95, .034, -1], [.375, -.22, .08, .9, .032, 1], [-.4, -.08, .02, .72, .026, -1], [.4, -.06, .02, .8, .026, 1]];
  over.forEach(([a, b, z, len, wd, sd], i) => {
    const p = h.F([a, b, z]), away = clamp((down[0] * sd + .55) / .5) * clamp((z * cy - a * sy + .3) / .2); if (away < .08) return;
    const p0 = S(p), od = S([p[0] + sd * .05, p[1] + .08]), off = [od[0] - p0[0], od[1] - p0[1]], q = talk && i < 2 ? Math.sin(t * 36 + i) * 2.6 : 0, L = len * k * away * h.hl;
    const C = sample([p0, od, [od[0] + off[0] * .8 + swing * k * .3, od[1] + .45 * L], [od[0] + off[0] * .6 + swing * k * .5 + q, od[1] + L]], 2);
    front += fill(path(tube(C, (s) => wd * k * (1 - s) ** .7 + .4, { tip: false })), HA()) + line(C.map((v) => [v[0] + sd * wd * .7 * k, v[1]]).slice(0, 6), w * .6, i % 2 ? M.tsheen : E.rimIce, { b: .7, st: 1 });
    const e = C[5]; ice += icicle(e[0], e[1] - .02 * k, k * .16 * away, k * .0075, q) + icicle(e[0] + sd * .014 * k, e[1] - .08 * k, k * .1 * away, k * .006, q);
  });
  if (ice) front += fill(ice, M.frostL, .95);
  // snow crust along the top of the skull (the side that looks up)
  const top = []; for (let i = 0; i < 16; i++) { const j = i / 2; top.push(S(l2(cap[Math.floor(j)], cap[Math.min(8, Math.floor(j) + 1)], j % 1))); } const hi = Math.min(...top.map((p) => p[1])), run = top.filter((p) => p[1] < hi + .22 * k); if (run.length > 1) front += needles(run, k, 5, { n: 14, len: .055 });
  return { back, front };
}
// UNDER: first only two eyes that do not match, then the teeth. u 0..0.5 the eyes come up out of the black, grin 0..1
export function eyesInDark({ x, y, k, u = 1, grin = 0, look = [0, 0], yaw = -12, roll = 0, t = 0, op = 1 }) {
  if (u <= 0) return ""; const c = Math.cos(roll * D), s = Math.sin(roll * D), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), S = (a, b) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k], w = lw(k), blob = (a, b, rx, ry, sd) => path([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const v = i * 36 * D, q = 1 + jit(sd + i, .018); return S(a + Math.cos(v) * rx * q, b + Math.sin(v) * ry * q); }));
  const v = sm(u * 1.4), ice = [-.19 * cy + .2 * sy, -.125], milk = [.215 * cy + .2 * sy, -.105]; let g = "";
  g += fill(blob(...ice, .14, .13, 3), mix(M.tskinD, E.irisTT, .25), .5 * v) + fill(blob(...ice, .083, .083 * v, 5), mix(E.irisTT, M.tskinD, 1 - v)) + fill(blob(ice[0] + look[0] * .02, ice[1] + look[1] * .02, .045, .045 * v, 7), E.irisTTL, v) + fill(blob(ice[0] + look[0] * .035, ice[1] + look[1] * .035, .013, .013, 1), E.ink, v);
  const v2 = sm(u * 1.4 - .35); if (v2 > 0) g += fill(blob(...milk, .092, .093 * v2, 11), mix(E.milk, M.tskinD, .25 + .5 * (1 - v2))) + fill(blob(milk[0] - .01, milk[1] - .01, .074, .075 * v2, 13), mix(E.milk, M.tskinD, .1), v2);
  if (grin > 0) { const A = [], n = 17; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 - 1, vis = sm(grin * 1.6 - Math.abs(a) * .6); if (vis <= 0) continue; const P = (q, b) => S(lipX(q) * cy + lipZ(q) * sy, b), e = Math.max(.12, 1 - Math.abs(a) ** 2.2), L = (.098 + .03 * hash(i * 3.7)) * e + .018; if (yaw < 0 ? a < -.8 : a > .8) continue; A.push([path([[...P(a - .056, upY(a - .056)), 1], P(a - .038, upY(a) + L * .6 * vis), [...P(a, upY(a) + L * vis), 1], P(a + .038, upY(a) + L * .6 * vis), [...P(a + .056, upY(a + .056)), 1]]), path([[...P(a + .002, loY(a)), 1], P(a + .02, loY(a + .05) - L * .5 * vis), [...P(a + .058, loY(a + .05) - L * .85 * vis), 1], P(a + .096, loY(a + .05) - L * .5 * vis), [...P(a + .114, loY(a + .11)), 1]])]); } g += fill(A.map((q) => q[1]).join(""), mix(M.toothD, E.ink, .25), grin) + fill(A.map((q) => q[0]).join(""), mix(M.tooth, M.toothD, .3), grin); }
  return op < 1 ? `<g opacity="${op}">${g}</g>` : g;
}
