// The Sandman v2: BODIES, ARMS and HANDS of Mina, Emil and the mother (nightshirts, plain mitten hands). Typed off key-I1 / key-I2. K1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { kidHand, kidArm, kidBody, duoForeheads, motherBody, motherHand, motherShadow } from "./folklore/cast/sm-bodies.mjs";      SM.resetIds() + SM.mood() first
//   kidBody(who, pose, st) -> { back, front, handsUnder, hands, at: { headAt: { x, y, k, yaw, pitch, roll }, handL, handR (kidHand().at), ... } }      who "mina" | "emil"
//   DRAW one person: h.back, b.back, b.front, h.front, [the QUILT EDGE of the room], b.handsUnder, [held marble], b.hands.      h = minaHead({ ...b.at.headAt, expr, ... })
//      armOver: b.hands BEFORE the quilt (the forearm comes out from under it) and AFTER both heads.
//   st always: x, y, k (HEAD CENTRE and px per hh, from SP.VIEWS), t, breath 0..1 (default 1; 0 = holds her breath), seed. L / R = SCREEN sides everywhere.
//   poses
//     tucked    { yaw }                              shoulders + collar on the pillow
//     armOver   { target: [x, y] (point between Emil's eyes), u 0..1 (rest -> on his eyes), off 0..1 (on -> lifted -> back down), slack 0..1 (6: gone soft), sideRest { w: [dx, dy] hh, ang } (u 0 = the hand lies out by her own cheek, sleeve in sight) }   Mina, hand comes from the right
//     sit       { reachL: [dx, dy], reachR (hh from the head centre; default = he feels the air by himself), feel 0..1 how much they grope, yaw, elbows -1 (toward the belly) | 1 (outward), armL [.5, .5] upper / forearm in hh }   sits up; the quilt covers him from 1.5 hh below the head
//     lieReach  { side "R" (default) | "L", down 0..1 (arm goes down over the bed's edge), tug 0..1 (one pull) }      lies still; the arm leaves the picture at the bottom
//     lean      { target: [x, y] (where the finger tips press: at = lashL / lashR of his head), u 0..1 (hand on the way -> there), pose "press" | "palmUp" | ..., ang, lean deg (default 24) }   Mina, from the right; the other arm props her
//     turnUp    { u 0..1 (from the mother, up left, to Emil, down left) }     sits up; at.headAt turns with it. uAt: (t) => u gives headAt.past, so the plaits swing after her (arms are in b.front)
//   kidHand(pose, { x, y (WRIST), k, ang (deg clockwise, 0 = fingers to screen right, 90 down, 180 left), side 1 | -1 (thumb: ang 0 -> up for 1; ang 180 -> up for -1; ang 90 -> screen right for 1), who, size, to + u (blend to
//        another pose), wiggle 0..1 + t (lobes wave), sleeve: true | { len hh, dir deg } (a piece of white sleeve behind the wrist; big hand from above: { len: 3 }) }) -> { under, over, at: { palm, tip, grip, thumb, wrist } }
//        under = what lies BEHIND a held thing, over = in front (sleeve is in over). Held marble: centre at.grip, r = .2 * at.S px (0.45 hand widths across).
//     POSES rest cover lift feel reach wiggle fist tug palmUp press hold stroke
//   kidArm({ from (shoulder), elbow (optional) | bend 1 | -1, to (wrist), k, who, pose, blend: [pose2, u], ang, side, wiggle, t }) -> { under, over, at }  sleeve + hand in one
//   duoForeheads({ emil: { x, y, k, ...head options }, mina: {...}, breath, t, hands: true, sq 0..1 (they squeeze) }) -> { svg, at: { emil, mina, hands } }      default places = SP.VIEWS.FORE
//   motherBody({ x, y, k, t, reach: [x, y] | null }) -> { back, front, hands, at }   bends from the left      motherHand({ x, y, k, u 0..1 (one stroke down the hair), from: [x, y], t }) -> { svg, at }   x, y = top of the hair
//   motherShadow({ x, y, k, u }) -> svg   u 0..1 she comes in from the left and bends down; flat, three thin steps at the edge. Lay it OVER the faces.
// ===================================================================
import * as SM from "../../legend-sm-look.mjs";
import * as SP from "../../legend-sm-plan.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { curve, brush, fillP, line, both, oval, sm, SKIN, minaHead, emilHead } from "./sm-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SM, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lw = (k) => Math.max(3.5, .024 * k), ease = (u) => sm(0, 1, u);
const along = (P, u) => { const n = P.length - 1, q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)); return l2(P[i], P[i + 1], q - i); };
export function sample(P, st = 5) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
function tube(C, w, tip = true) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  return { L, R, pts: [...L, ...(tip ? [-.75, 0, .75].map((v) => [C[N - 1][0] + Math.cos(a + v) * w(1), C[N - 1][1] + Math.sin(a + v) * w(1)]) : []), ...R.slice().reverse()] };
}

// ---------- the hands. 1 = an open hand, wrist to longest tip; wrist at 0,0, working toward the right, thumb up. T thumb, A B C three lobes: [root, joint, tip] ----------
const PALM = [[-.05, -.12], [.15, -.2], [.35, -.225], [.5, -.19], [.56, -.02], [.52, .17], [.36, .22], [.16, .19], [-.05, .12]], FISTP = [[-.05, -.12], [.13, -.22], [.3, -.265], [.45, -.215], [.5, -.02], [.46, .17], [.32, .235], [.15, .2], [-.05, .12]];
const A = {}, add = (n, o) => { A[n] = { palm: PALM, under: [], top: [], nick: [.17, .17], arm: 0, ...o, w: { T: [.12, .098], A: [.112, .1], B: [.116, .104], C: [.11, .096], ...(o.w ?? {}) } }; };
add("rest", { arm: -6, T: [[.14, -.08], [.34, -.21], [.53, -.22]], A: [[.4, -.1], [.64, -.09], [.8, -.01]], B: [[.4, .02], [.64, .04], [.8, .12]], C: [[.38, .11], [.57, .15], [.69, .22]], grip: [.55, .1] });
add("cover", { arm: -14, T: [[.16, -.09], [.33, -.26], [.52, -.35]], A: [[.4, -.11], [.67, -.14], [.88, -.1]], B: [[.42, .01], [.72, .0], [.95, .05]], C: [[.4, .115], [.65, .14], [.84, .19]], grip: [.5, .02] });
add("lift", { arm: 14, T: [[.16, -.08], [.34, -.2], [.52, -.2]], A: [[.4, -.11], [.63, -.13], [.8, -.05]], B: [[.42, .01], [.66, .02], [.83, .11]], C: [[.4, .11], [.6, .15], [.73, .24]], grip: [.5, .08] });
add("feel", { arm: 6, T: [[.16, -.09], [.33, -.28], [.44, -.42]], A: [[.4, -.12], [.65, -.21], [.84, -.24]], B: [[.42, .01], [.7, .0], [.9, .03]], C: [[.4, .12], [.6, .2], [.75, .3]], grip: [.5, .04], nick: [.12, .12] });
add("reach", { T: [[.16, -.09], [.32, -.3], [.4, -.47]], A: [[.4, -.13], [.65, -.24], [.86, -.31]], B: [[.42, .01], [.71, .0], [.94, -.01]], C: [[.4, .13], [.62, .23], [.8, .31]], grip: [.55, .02], nick: [.1, .1] });
A.wiggle = A.reach;
add("fist", { palm: FISTP, T: [[.12, -.14], [.27, -.22], [.45, -.19]], A: [[.26, -.13], [.42, -.14], [.53, -.12]], B: [[.26, .01], [.44, .01], [.56, .02]], C: [[.24, .13], [.4, .14], [.5, .15]], grip: [.42, 0], top: ["T"], nick: [.3, .28], w: { T: [.115, .094], A: [.1, .094], B: [.1, .096], C: [.095, .088] } });
add("tug", { palm: FISTP, arm: -4, T: [[.12, -.15], [.33, -.2], [.55, -.13]], A: [[.28, -.13], [.46, -.17], [.58, -.09]], B: [[.26, .02], [.44, .03], [.53, .05]], C: [[.24, .13], [.38, .15], [.46, .17]], grip: [.6, -.1], top: ["T"], nick: [.2, .26], w: { T: [.115, .092], A: [.1, .094], B: [.1, .094], C: [.095, .086] } });
add("palmUp", { arm: -16, palm: [[-.05, -.12], [.14, -.19], [.33, -.21], [.51, -.2], [.6, -.02], [.54, .17], [.38, .225], [.17, .2], [-.05, .125]], T: [[.13, -.09], [.24, -.31], [.4, -.45]], A: [[.42, -.12], [.67, -.18], [.87, -.27]], B: [[.42, .01], [.71, -.03], [.93, -.1]], C: [[.4, .12], [.65, .12], [.85, .07]], grip: [.36, .0], nick: [.12, .12], hollow: true });
add("press", { arm: 4, T: [[.16, -.05], [.42, .02], [.7, .05]], A: [[.36, -.12], [.62, -.21], [.82, -.09]], B: [[.38, .05], [.55, .11], [.62, .2]], C: [[.34, .12], [.45, .19], [.47, .27]], grip: [.86, .02], top: ["T"], nick: [0, .1], w: { T: [.115, .082], A: [.112, .086] } });
add("hold", { arm: -8, T: [[.16, -.1], [.36, -.13], [.6, -.02]], A: [[.4, -.08], [.64, .02], [.72, .2]], B: [[.38, .04], [.56, .14], [.62, .29]], C: [[.34, .12], [.46, .21], [.5, .33]], grip: [.44, .06], top: [], nick: [.14, .14] });
add("stroke", { arm: 10, palm: [[-.05, -.11], [.18, -.2], [.38, -.22], [.55, -.18], [.62, -.02], [.55, .13], [.38, .16], [.18, .17], [-.05, .12]], T: [[.16, .02], [.34, .12], [.5, .16]], A: [[.44, -.12], [.72, -.1], [.95, .02]], B: [[.42, -.02], [.68, .02], [.88, .13]], C: [[.38, .06], [.56, .11], [.7, .2]], grip: [.55, .14], nick: [.2, .2], w: { T: [.1, .08], A: [.1, .086], B: [.1, .088], C: [.1, .084] } });
export const HANDS = A, SIZE = { mina: .56, emil: .5, mother: .62 };
const FN = ["T", "A", "B", "C"], ALL = ["palm", ...FN], lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, to, u = 0) {
  const a = A[n]; if (!a) throw new Error(`sm-bodies: no hand pose "${n}" (have ${Object.keys(A).join(", ")})`); if (!to || u <= 0) return a;
  const b = A[to]; if (!b) throw new Error(`sm-bodies: no hand pose "${to}"`); if (u >= 1) return b;
  const r = { ...(u < .5 ? a : b), nick: l2(a.nick, b.nick, u), arm: lerp(a.arm, b.arm, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} }; for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); } return r;
}
export function kidHand(name, o = {}) {
  const who = o.who ?? "mina", k = o.k ?? 300, S = SIZE[who] * k * (o.size ?? 1), side = o.side ?? 1, an = (o.ang ?? 0) * D, c = Math.cos(an), s = Math.sin(an), X = o.x ?? 0, Y = o.y ?? 0, w = o.w ?? lw(k), slim = w * .45, P = poseOf(name, o.to, clamp(o.u ?? 0)), t = o.t ?? 0, wg = o.wiggle ?? (name === "wiggle" ? 1 : 0);
  const T = (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; }, C = {}, HW = {};
  FN.forEach((f, i) => { const q = P[f].map((p) => p.slice()); if (wg) { const a = wg * .3 * Math.sin(t * 8.5 - i * .95), r = q[0]; for (const [j, g] of [[1, .55], [2, 1]]) { const dx = q[j][0] - r[0], dy = q[j][1] - r[1], cc = Math.cos(a * g), ss = Math.sin(a * g); q[j] = [r[0] + dx * cc - dy * ss, r[1] + dx * ss + dy * cc]; } } C[f] = sample(q.map(T), 4); const [a, b] = P.w[f].map((v) => v * S); HW[f] = (v) => Math.max(1, lerp(a, b, v) - slim); });
  const DD = { palm: curve(P.palm.map(T)) }; for (const f of FN) DD[f] = curve(tube(C[f], HW[f]).pts);
  const fd = o.fdir !== undefined ? o.fdir * D : an + P.arm * side * D, sl = (o.stub ?? .3) * S, q = (d) => [X + Math.cos(fd) * d, Y + Math.sin(fd) * d], stub = tube([q(-sl), q(-sl * .5), q(0), q(.08 * S)], (v) => (.112 + .012 * (1 - v)) * S - slim, false);
  const sk = { f: SKIN(), s: mix(SKIN(), M.skinS, .75) }, layer = (Ls, tops) => {
    if (!Ls.length && !tops.length) return ""; const wr = Ls.includes("palm"); let r = "";
    if (Ls.length) { r += Ls.map((f) => `<path d="${DD[f]}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"/>`).join("") + (wr ? `<path d="${curve(stub.L, [], false)}${curve(stub.R, [], false)}" fill="none" stroke="${E.ink}" stroke-width="${R1(w * 2)}"/>` : "");
      const id = uid("h"), sh = .045 * S; r += `<clipPath id="${id}">${Ls.map((f) => `<path d="${DD[f]}"/>`).join("")}${wr ? `<path d="${curve(stub.pts, [0, 3, 4, 7])}"/>` : ""}</clipPath><g clip-path="url(#${id})"><rect x="${R1(X - 1.6 * S)}" y="${R1(Y - 1.6 * S)}" width="${R1(3.2 * S)}" height="${R1(3.2 * S)}" fill="${sk.s}"/><g fill="${sk.f}" stroke="${sk.f}" stroke-width="${R1(w * .9)}" transform="translate(${R1(sh * .5)} ${R1(-sh * 1.2)})">${Ls.map((f) => `<path d="${DD[f]}"/>`).join("")}${wr ? `<path d="${curve(stub.pts, [0, 3, 4, 7])}"/>` : ""}</g></g>`;
      const nick = (a, b, len) => { if (len < .02 || !Ls.includes(a) || !Ls.includes(b)) return ""; const m = C.A.length - 1, mid = (u) => { const i = Math.min(m - 1, Math.floor(u * m)), v = u * m - i; return l2(l2(C[a][i], C[a][i + 1], v), l2(C[b][i], C[b][i + 1], v), .5); }; const gap = Math.hypot(C[a][m][0] - C[b][m][0], C[a][m][1] - C[b][m][1]) > (HW[a](1) + HW[b](1)) * 1.12; if (gap) return ""; return brush([mid(1), mid(gap ? .7 : .8), mid(clamp(1 - len * 2.4, .15, .6))], [gap ? .2 : w * .9, w * .8, w * .3], E.ink); };
      r += nick("A", "B", P.nick[0]) + nick("B", "C", P.nick[1]); }
    if (P.hollow && wr) r += fillP(curve(oval(...T([.34, .02]), .17 * S, .125 * S, an)), sk.s, .75);
    for (const f of tops) { const a = tube(C[f], HW[f]).pts; r += fillP(curve(a), sk.f) + line(curve(a.slice(2, -2), [], false), w * .95); }
    return r;
  };
  const un = P.under, under = layer(ALL.filter((f) => un.includes(f)), []), body = layer(ALL.filter((f) => !un.includes(f) && !P.top.includes(f)), P.top);
  let sleeve = ""; if (o.sleeve) { const L = o.sleeve === true ? .7 : o.sleeve.len ?? .7, fd2 = o.sleeve.dir !== undefined ? o.sleeve.dir * D : fd, e = q(-sl * .72); sleeve = sleeveTube([[e[0] - Math.cos(fd2) * L * k, e[1] - Math.sin(fd2) * L * k], [e[0] - Math.cos(fd2) * L * .5 * k, e[1] - Math.sin(fd2) * L * .5 * k], e], k * (o.size ?? 1), who, { t }); }
  const at = { wrist: [X, Y], palm: T([.32, 0]), tip: T(P.B[2]), tipA: T(P.A[2]), grip: T(P.grip), thumb: T(P.T[2]), S };
  logHand({ owner: o.owner ?? who, wrist: at.wrist, tip: at.tip, grip: at.grip, pose: name, headH: k, arm: true, ...(o.big ? { big: true } : {}), ...(o.touch ? { touch: o.touch } : {}) });
  return { under, over: body + sleeve, body, sleeve, at };
}
// ---------- a wide sleeve along points shoulder .. cuff ----------
const cloth = (who) => who === "mother" ? [M.dress, M.dressS, mix(M.dress, M.dressP, .3)] : [M.gown, M.gownS, M.gownL];
function sleeveTube(P, k, who, { open = false, wide = 1, bend = 0 } = {}) {
  const C = sample(P, 5), [f, s, l] = cloth(who), w0 = (who === "mother" ? .15 : who === "emil" ? .175 : .165) * k * wide, cf = who === "mother" ? .125 : .172, W = (u) => lerp(w0, cf * k * wide, u) * (1 - .1 * Math.sin(u * Math.PI)) + .014 * k * sm(.86, 1, u), T = tube(C, W, false), n = T.L.length, W2 = lw(k), a = Math.atan2(C[n - 1][1] - C[n - 3][1], C[n - 1][0] - C[n - 3][0]), e = [C[n - 1][0] - Math.cos(a) * .035 * k, C[n - 1][1] - Math.sin(a) * .035 * k];
  const out = [...T.L, e, ...T.R.slice().reverse()], d = curve(out, [0, n - 1, n + 1, 2 * n]), low = T.R[n >> 1][1] > T.L[n >> 1][1] ? T.R : T.L, id = uid("s"), side = low.map((p, i) => l2(p, C[i], .42 + .16 * Math.sin(i * 1.3)));
  let r = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, f) + `<g clip-path="url(#${id})">` + fillP(curve([...low, ...side.slice().reverse()], [0, n - 1, n, 2 * n - 1]), s, .62);
  const X = (u, v) => { const i = clamp(Math.round(u * (n - 1)), 0, n - 1); return l2(T.L[i], T.R[i], v); };
  const hi = low === T.R ? 0 : 1, hv = (v) => hi ? 1 - v : v;
  r += brush([X(.12, hv(.2)), X(.3, hv(.14)), X(.45, hv(.2))], [.002, .022, .002].map((v) => v * k), l) + brush([X(.66, hv(.2)), X(.8, hv(.16)), X(.93, hv(.2))], [.002, .018, .002].map((v) => v * k), l)
    + [[.48, .98, .56, .56], [.58, 1, .62, .62], [.4, .96, .36, .62]].map(([u, v, u2, v2]) => brush([X(u, hv(v)), X((u + u2) / 2, hv((v + v2) / 2 - .04)), X(u2, hv(v2))], [.011, .009, .002].map((q) => q * k), mix(s, E.ink, .5))).join("");
  const cu = [X(.9, 0), X(.93, .5), X(.9, 1)].map((p, i) => i === 1 ? [p[0] - Math.cos(a) * .03 * k, p[1] - Math.sin(a) * .03 * k] : p); r += brush(cu, [.008, .009, .008].map((v) => v * k), mix(s, E.ink, .35)) + `</g>`;
  if (who === "mother") r += prints(id, k);
  return r + line(curve(out.slice(0, 2 * n + 1), [n - 1, n + 1], false), W2);
}
function prints(id, k) { const p = uid("p"), g = R1(.12 * k), d = R1(.014 * k); return `<pattern id="${p}" width="${g}" height="${g}" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><g fill="${M.dressP}"><circle cx="${R1(g * .25)}" cy="${R1(g * .25)}" r="${d}"/><circle cx="${R1(g * .75)}" cy="${R1(g * .75)}" r="${d}"/></g></pattern><g${id ? ` clip-path="url(#${id})"` : ""}><rect x="-400" y="-1200" width="1900" height="4200" fill="url(#${p})" opacity=".8"/></g>`; }
function armSleeve(a, e, c, k, who) {
  const [f, s, l] = cloth(who), w0 = (who === "mother" ? .145 : who === "emil" ? .175 : .165) * k, we = w0 * .92, cf = (who === "mother" ? .118 : .17) * k, W2 = lw(k), turn = ((Math.atan2(c[1] - e[1], c[0] - e[0]) - Math.atan2(e[1] - a[1], e[0] - a[0])) / D + 540) % 360 - 180, sg = turn >= 0 ? 1 : -1, bow = (p, q, h) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(p[0] + q[0]) / 2 + (q[1] - p[1]) / d * h * sg, (p[1] + q[1]) / 2 - (q[0] - p[0]) / d * h * sg]; };
  const bh = .035 * k * sm(0, 60, Math.abs(turn)), U = tube(sample([a, bow(a, e, bh), e], 5), (u) => lerp(w0, we, u)), Fc = sample([e, bow(e, c, bh), c], 5), F = tube(Fc, (u) => lerp(we, cf, u) - .012 * k * Math.sin(u * Math.PI) + .012 * k * sm(.8, 1, u), false), n = F.L.length, an = Math.atan2(c[1] - Fc[n - 3][1], c[0] - Fc[n - 3][0]), cu = [c[0] - Math.cos(an) * .03 * k, c[1] - Math.sin(an) * .03 * k];
  const a0 = Math.atan2(Fc[1][1] - e[1], Fc[1][0] - e[0]) + Math.PI, cap = [.8, 0, -.8].map((v) => [e[0] + Math.cos(a0 + v) * we, e[1] + Math.sin(a0 + v) * we]), fp = [...F.L, cu, ...F.R.slice().reverse(), ...cap.slice().reverse()], dF = curve(fp, [n - 1, n + 1]), dU = curve(U.pts, [0, U.pts.length - 1]), id = uid("s"), ink = `fill="none" stroke="${E.ink}" stroke-width="${R1(W2 * 2)}" stroke-linejoin="round"`;
  const dn = (T) => { const m = T.L.length >> 1; return T.R[m][1] + (T.R[m][0] < T.L[m][0] ? .001 : 0) > T.L[m][1] ? [T.R, T.L] : [T.L, T.R]; }, shade = (T, q) => { const [lo, hi] = dn(T), N = lo.length; return fillP(curve([...lo, ...lo.map((p, i) => l2(p, hi[i], .2 + .1 * Math.sin(i * 1.4 + q))).reverse()], [0, N - 1, N, 2 * N - 1]), s, .62) + brush([l2(hi[2], lo[2], .16), l2(hi[N >> 1], lo[N >> 1], .13), l2(hi[N - 3], lo[N - 3], .18)], [.002, .02, .002].map((v) => v * k), l); };
  const inner = sg > 0 ? F.R : F.L, outer = sg > 0 ? F.L : F.R, uIn = sg > 0 ? U.R : U.L, dk = mix(s, E.ink, .5), b = sm(15, 70, Math.abs(turn)), corner = l2(inner[2], uIn[uIn.length - 3], .5);
  let r = `<path d="${curve(U.L[0][1] < U.R[0][1] ? U.pts.slice(2) : U.pts.slice(0, -2), [], false)}" ${ink}/><path d="${dF}" ${ink}/>` + fillP(dU, f) + fillP(dF, f) + `<clipPath id="${id}"><path d="${dU}"/><path d="${dF}"/></clipPath><g clip-path="url(#${id})">` + shade(U, 0) + shade(F, 2);
  if (who === "mother") r += prints(null, k);
  r += (b > .05 ? brush([l2(corner, e, -.1), l2(corner, e, .45), l2(corner, l2(e, outer[1], .4), .95)], [.013, .011, .002].map((v) => v * k * b), E.ink) + brush([l2(inner[3], outer[3], .02), l2(inner[3], outer[3], .3), l2(inner[4], outer[4], .52)], [.009, .008, .002].map((v) => v * k * b), dk) + brush([l2(uIn[7], e, .0), l2(uIn[7], U.L[7] === uIn[7] ? U.R[7] : U.L[7], .28), l2(uIn[6], U.L[6] === uIn[6] ? U.R[6] : U.L[6], .48)], [.009, .008, .002].map((v) => v * k * b), dk) : "")
    + brush([l2(F.L[n - 3], F.R[n - 3], .02), [Fc[n - 3][0] - Math.cos(an) * .02 * k, Fc[n - 3][1] - Math.sin(an) * .02 * k], l2(F.R[n - 3], F.L[n - 3], .02)], [.007, .008, .007].map((v) => v * k), mix(s, E.ink, .3)) + brush([l2(F.L[n - 1], F.R[n - 1], .35), l2(F.L[n - 3], F.R[n - 3], .38), l2(F.L[n - 4], F.R[n - 4], .33)], [.008, .008, .002].map((v) => v * k), dk) + `</g>`;
  return r;
}
export function kidArm(o) {
  const k = o.k, who = o.who ?? "mina", a = o.from, b = o.to, L = o.l ?? [.68, .62], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l1 = L[0] * k, l2_ = L[1] * k, dd = clamp(d, Math.abs(l1 - l2_) + 1, l1 + l2_ - 1), x = (l1 * l1 - l2_ * l2_ + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * (o.bend ?? 1), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  const e = o.elbow ?? [a[0] + ux * x * d / dd - uy * h, a[1] + uy * x * d / dd + ux * h], fd = Math.atan2(b[1] - e[1], b[0] - e[0]) / D, size = o.size ?? 1, ang = o.ang ?? fd - (A[o.pose ?? "rest"].arm) * (o.side ?? 1);
  const H = kidHand(o.pose ?? "rest", { ...o, to: o.blend?.[0], u: o.blend?.[1], x: b[0], y: b[1], ang, fdir: fd, sleeve: null, stub: .34 }), cut = SIZE[who] * k * size * .2, c = [b[0] - Math.cos(fd * D) * cut, b[1] - Math.sin(fd * D) * cut], S = armSleeve(a, e, c, k, who);
  logArm({ owner: o.owner ?? who, shoulder: a, elbow: e, wrist: b, headH: k, headW: .9 * k, handLen: H.at.S, sleeveW: .33 * k, cuff: c, fore: o.fore ?? 1, ...(o.edge ? { edge: true } : {}) });
  return { under: H.under, over: H.body + S, at: { ...H.at, elbow: e, shoulder: a } };
}

// ---------- the bust: neck, nightshirt, collar. hh from the head centre ----------
const GOWN = { mina: [[.15, .5], [.42, .6], [.68, .745], [.835, 1.0], [.87, 1.35], [.85, 1.9], [.84, 2.5]], emil: [[.17, .5], [.44, .585], [.7, .72], [.87, .97], [.93, 1.3], [.94, 1.9], [.96, 2.5]] };
const SLIM = { mina: [[.15, .5], [.38, .59], [.55, .7], [.62, .92], [.6, 1.35], [.66, 1.9], [.74, 2.5]], emil: [[.17, .5], [.42, .58], [.6, .7], [.68, .92], [.7, 1.35], [.76, 1.9], [.84, 2.5]] };
function bust(who, st, o = {}) {
  const { x, y, k } = st, t = st.t ?? 0, br = (st.breath ?? 1) * Math.sin(t * 1.75 + (st.seed ?? 1)) * .012, yaw = (o.yaw ?? st.yaw ?? 0), sy = Math.sin(yaw * D), cy = Math.cos(yaw * D * .6), le = (o.lean ?? 0) * D, W2 = lw(k), nr = o.narrow ?? 1;
  const T = (p) => { const [px, py] = p, yy = py - (py > .55 ? br * sm(.55, .9, py) : 0), q = [px * cy * lerp(1, nr, sm(.3, .7, Math.abs(px))) + sy * .1 * sm(.4, .9, py), yy], c = Math.cos(le), s = Math.sin(le), dy = q[1] - .5; return [x + (q[0] * c - dy * s) * k, y + (.5 + q[0] * s + dy * c) * k]; };
  const G = (o.slim ? SLIM : GOWN)[who], pts = [...G.map(([a, b]) => T([-a, b])).reverse(), T([0, .56]), ...G.map(T)], n = G.length, d = curve(pts, [0, n - 1, n + 1, 2 * n]), id = uid("b"), sh = mix(M.gownS, E.ink, .4), cx = sy * .1;
  let r = both(curve([[-.14, .3], [-.13, .45], [-.19, .6], [0, .7], [.19, .6], [.13, .45], [.14, .3]].map(T)), SKIN(), W2) + fillP(curve([[-.135, .38], [.135, .38], [.15, .52], [.02, .6], [-.13, .53]].map(T), [0, 1]), M.skinS, .7);
  r += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, M.gown) + `<g clip-path="url(#${id})">` + fillP(curve([[-1, .7], [-.72, .78], [-.6, 1.05], [-.63, 1.6], [-.55, 2.6], [-1.1, 2.6]].map(T)), M.gownS, .55) + fillP(curve([[-.36, .56], [0, .84], [.38, .56], [.3, .74], [.02, .93], [-.3, .74]].map(T), [0, 2]), M.gownS, .6)
    + fillP(curve([[.42, .95], [.5, 1.3], [.44, 1.9], [.6, 2.6], [.72, 2.6], [.62, 1.8], [.6, 1.2]].map(T), [0]), M.gownS, .5) + brush([[.5, .7], [.66, .84], [.75, 1.05]].map(T), [.003, .026, .003].map((v) => v * k), M.gownL) + brush([[-.2, .8], [-.24, 1.1], [-.2, 1.5]].map(T), [.002, .018, .002].map((v) => v * k), M.gownL);
  for (const L of [...(o.slim ? [] : [[[-.56, .82], [-.61, 1.02], [-.6, 1.4], [-.62, 1.9]], [[.56, .82], [.6, 1.02], [.59, 1.4], [.62, 1.9]]]), [[-.3, .74], [-.36, .92], [-.35, 1.12]], [[.3, .74], [.34, .9], [.33, 1.08]], [[-.13, .85], [-.17, 1.1], [-.15, 1.4]], [[.17, .92], [.21, 1.2], [.19, 1.5]]]) r += brush(L.map(T), L.length === 4 ? [.003, .01, .009, .002].map((v) => v * k) : [.002, .008, .002].map((v) => v * k), sh);
  r += brush([[cx, .66], [cx * 1.1, 1.1], [cx * 1.2, 1.7]].map(T), [.008, .008, .004].map((v) => v * k), sh) + [.82, 1.06, 1.32].map((v) => { const q = T([cx * 1.05 + .036, v]); return `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1(.022 * k)}" fill="${M.gownL}" stroke="${E.ink}" stroke-width="${R1(W2 * .55)}"/>`; }).join("") + `</g>` + line(curve(pts, [n - 1, n + 1], false), W2);
  // collar: two small round flaps
  const cr = who === "emil" ? 1.06 : 1, F = (s) => [[.012 * s + cx, .605], [.1 * s, .56], [.165 * s, .465], [.235 * s, .5], [.315 * s * cr, .605], [.28 * s * cr, .71], [.16 * s, .745], [.05 * s + cx, .7]];
  for (const s of [-1, 1]) r += both(curve(F(s).map(T), [0, 2]), M.gownL, W2 * .9) + brush([[.285 * s * cr, .625], [.24 * s * cr, .695], [.13 * s, .71], [.055 * s + cx, .672]].map(T), [.002, .007, .007, .002].map((v) => v * k), M.gownS);
  return { svg: r, T, br };
}
const headAt = (st, B, o = {}) => ({ x: st.x + (o.dx ?? 0) * st.k, y: st.y + (o.dy ?? 0) * st.k - B.br * .25 * st.k, k: st.k, yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, roll: o.roll ?? 0 });
const REST = { mina: { yaw: -22, roll: 6, pitch: 0 }, emil: { yaw: 18, roll: -6, pitch: 0 } };

export function kidBody(who, pose, st) {
  const { x, y, k } = st, t = st.t ?? 0, at = (a, b) => [x + a * k, y + b * k], N = { under: "", over: "", at: undefined };
  const fin = (B, h, L = N, R = N, back = "", first = "R") => { const a = first === "R" ? [R, L] : [L, R]; return { back, front: B.svg, handsUnder: a.map((q) => q.under).join(""), hands: a.map((q) => q.over).join(""), at: { headAt: h, handL: L.at, handR: R.at, T: B.T } }; };
  if (pose === "tucked") { const B = bust(who, st); return fin(B, headAt(st, B, REST[who])); }
  if (pose === "armOver") {
    const B = bust(who, st), tg = st.target ?? [SP.VIEWS.TWO.people.emil[0] + 8, SP.VIEWS.TWO.people.emil[1] + 22], u = clamp(st.u ?? 1), off = clamp(st.off ?? 0), S = SIZE.mina * k * 1.12, on = [tg[0] + .5 * S, tg[1] + .1 * S], rest = at(-.36, 1.04);
    const sr = st.sideRest, P1 = sr ? sample([at(...sr.w), l2(at(...sr.w), [on[0] + .2 * k, on[1] - .14 * k], .6), on], 8) : sample([rest, at(-.5, .72), [on[0] + .16 * k, on[1] - .06 * k], on], 8), P2 = sample([on, [on[0] + .06 * k, on[1] - .15 * k], [on[0] + .3 * k, on[1] - .06 * k], at(-.4, .62), rest], 8), e1 = ease(u), e2 = ease(off), w = off > 0 ? along(P2, e2) : along(P1, e1), sl = clamp(st.slack ?? 0);
    const hu = off > 0 ? sm(0, .22, off) : 1 - sm(.7, 1, u), ang = (off > 0 ? lerp(186, 212, sm(0, .3, off)) : lerp(sr ? sr.ang : 214, 186, sr ? sm(.1, .9, u) : sm(.4, 1, u))) - sl * 5, H = kidArm({ who, k, from: at(-.06, 1.42), elbow: at(-.18 + .05 * hu, 1.12), to: [w[0] + sl * .02 * k, w[1] + sl * .025 * k + B.br * .3 * k], pose: "cover", blend: sr && u < .7 ? ["fist", 1 - sm(.1, .6, u)] : ["lift", Math.max(sr && off <= 0 ? 0 : hu, sl * .4)], ang, side: -1, size: 1.12, t, owner: who + ".L", fore: .7 });
    return fin(B, headAt(st, B, REST[who]), H);
  }
  if (pose === "sit") {
    const yaw = st.yaw ?? 14, B = bust(who, st, { yaw: yaw * .6, slim: 1 }), f = st.feel ?? 1, g = (a, p) => f * a * Math.sin(t * p[0] + p[1]), rl = st.reachL ?? [-1.2 + g(.08, [2.3, 0]) + g(.03, [6.1, 1]), .62 + g(.13, [1.7, 1.2])], rr = st.reachR ?? [1.16 + g(.08, [1.9, 2.1]), .74 + g(.12, [2.4, .3]) + g(.03, [5.7, 0])];
    const L = kidArm({ who, k, from: B.T([-.46, .88]), to: at(...rl), bend: st.elbows ?? -1, l: st.armL ?? [.5, .5], pose: "feel", side: -1, wiggle: .35 * f, t, owner: who + ".L" }), R = kidArm({ who, k, from: B.T([.46, .88]), to: at(...rr), bend: -(st.elbows ?? -1), l: st.armL ?? [.5, .5], pose: "feel", side: 1, wiggle: .35 * f, t: t + .7, owner: who + ".R" });
    return fin(B, headAt(st, B, { yaw, pitch: -4, roll: 3 * Math.sin(t * 1.3) }), L, R);
  }
  if (pose === "lieReach") {
    const s = st.side === "L" ? -1 : 1, B = bust(who, st, { slim: 1 }), d = ease(st.down ?? 1), tug = clamp(st.tug ?? 0), w = l2(at(.7 * s, 1.35), at(1.0 * s, 2.3 - .1 * tug), d), e = l2(at(.8 * s, 1.3), at(.84 * s, 1.5 - .05 * tug), d), R = kidArm({ who, k, from: B.T([.4 * s, .9]), elbow: e, to: w, pose: "reach", side: s, t, owner: who + (s < 0 ? ".L" : ".R"), edge: d > .8 });
    return s < 0 ? fin(B, headAt(st, B, { yaw: 24, roll: -5 }), R) : fin(B, headAt(st, B, REST[who]), N, R);
  }
  if (pose === "lean") {
    const le = st.lean ?? 24, B = bust(who, st, { lean: -le, yaw: -26, slim: 1 }), u = ease(st.u ?? 1), p = st.pose ?? "press", S = SIZE[who] * k, ang = st.ang ?? (p === "palmUp" ? 192 : 196), gp = A[p][p === "press" ? "grip" : "grip"], side = st.sideL ?? (p === "palmUp" ? -1 : -1), a = ang * D, gx = gp[0] * S, gy = gp[1] * S * side, tg = st.target ?? at(-.9, .95), on = [tg[0] - (gx * Math.cos(a) - gy * Math.sin(a)), tg[1] - (gx * Math.sin(a) + gy * Math.cos(a))], w = l2([on[0] + .4 * k, on[1] + .28 * k], on, u);
    const L = kidArm({ who, k, from: B.T([-.44, .87]), to: w, elbow: st.elbow ?? [w[0] + .5 * k, w[1] + .62 * k], pose: p, ang, side, t, owner: who + ".L", l: [.72, .7] }), R = kidArm({ who, k, from: B.T([.47, .86]), to: at(.95, 2.1), bend: -1, pose: "rest", side: 1, t, owner: who + ".R", l: [.72, .7] });
    return { ...fin(B, headAt(st, B, { yaw: -34, pitch: 16, roll: -8 }), L), front: R.under + R.over + B.svg };
  }
  if (pose === "turnUp") {
    const u = ease(st.u ?? 0), B = bust(who, st, { yaw: lerp(-14, -26, u), lean: lerp(0, -5, u), slim: 1 }), L = kidArm({ who, k, from: B.T([-.38, .9]), to: at(-.6 - .1 * u, 1.98), bend: 1, l: [.58, .56], pose: "rest", side: -1, t, owner: who + ".L" }), R = kidArm({ who, k, from: B.T([.38, .9]), to: at(.62, 2.0), bend: -1, l: [.58, .56], pose: "rest", side: 1, t, owner: who + ".R" });
    const hd = (q) => { const v = ease(q), w = v + Math.sin(clamp(q * 1.25 - .25) * Math.PI) * .06; return headAt(st, B, { yaw: lerp(-26, -42, w), pitch: lerp(-14, 15, w), roll: lerp(5, -7, w), dx: -.06 * v, dy: .03 * v }); }, h = hd(st.u ?? 0); if (st.uAt) h.past = (tt) => hd(clamp(st.uAt(tt)));
    return { ...fin(B, h, L, R), front: B.svg + L.under + L.over + R.under + R.over, handsUnder: "", hands: "" };
  }
  throw new Error(`sm-bodies: no pose "${pose}" (have tucked armOver sit lieReach lean turnUp; the pair: duoForeheads)`);
}
// ---------- 26, 27: two foreheads together ----------
export function duoForeheads(o = {}) {
  const V = SP.VIEWS.FORE.people, t = o.t ?? 0, mk = (w, d) => { const [x, y, k] = V[w], q = o[w] ?? {}; return { x, y, k, ...d, ...q }; }, br = o.breath ?? 1, e = mk("emil", { yaw: 44, roll: 7, pitch: 6, expr: "quiet", seed: 3 }), m = mk("mina", { yaw: -42, roll: -8, pitch: 8, expr: "blank", seed: 2 }), sq = clamp(o.sq ?? 0) * .5 + .5 * clamp(o.sq ?? 0) * Math.sin(t * 6) ** 2;
  const be = bust("emil", { ...e, t, breath: br, seed: .4 }, { yaw: 30, lean: 7 }), bm = bust("mina", { ...m, t, breath: br, seed: 2.2 }, { yaw: -30, lean: -7 }), hm = minaHead({ t, plaits: { L: [.1, 0], R: [.05, 0] }, ...m, y: m.y - bm.br * .3 * m.k }), he = emilHead({ t, ...e, y: e.y - be.br * .3 * e.k });
  let hands = "", hp; if (o.hands !== false) {
    const k = m.k, c = o.handsAt ?? [(e.x + m.x) / 2 + 8, Math.max(e.y, m.y) + .86 * k], y = c[1] + (be.br + bm.br) * .3 * k;
    const eh = kidArm({ who: "emil", k: e.k, from: be.T([-.2, 1.7]), elbow: [c[0] - .78 * k, y + .72 * k], to: [c[0] - .3 * k, y + .12 * k], pose: "fist", ang: -14, side: 1, size: 1.05, t, owner: "emil.R", fore: .7 }), mh = kidArm({ who: "mina", k, from: bm.T([.2, 1.7]), elbow: [c[0] + .8 * k, y + .7 * k], to: [c[0] + .3 * k, y + (.07 - .012 * sq) * k], pose: "hold", ang: 190, side: -1, size: 1.08, t, owner: "mina.L", fore: .7 });
    hands = eh.under + eh.over + mh.under + mh.over; hp = { emil: eh.at, mina: mh.at, mid: c };
  }
  return { back: "", svg: he.back + hm.back + be.svg + bm.svg + he.front + hm.front + hands, faces: he.back + hm.back + be.svg + bm.svg + he.front + hm.front, hands, at: { emil: he.at, mina: hm.at, hands: hp } };
}
// ---------- the mother ----------
export function motherBody(o) {
  const { x, y, k } = o, t = o.t ?? 0, br = Math.sin(t * 1.6) * .01, le = (o.lean ?? -16) * D, W2 = lw(k), T = ([a, b]) => { const c = Math.cos(le), s = Math.sin(le), dy = b - .42 - (b > .6 ? br : 0); return [x + (a * c - dy * s) * k, y + (.42 + a * s + dy * c) * k]; }, id = uid("d");
  const pts = [[-.95, 2.7], [-.86, 1.9], [-.8, 1.3], [-.7, .92], [-.42, .72], [-.15, .58], [.04, .68], [.2, .58], [.44, .7], [.66, .88], [.74, 1.25], [.72, 1.9], [.86, 2.7]].map(T), d = curve(pts, [0, 5, 7, 12]);
  let r = both(curve([[-.12, .2], [-.12, .44], [-.2, .62], [.03, .82], [.22, .62], [.13, .46], [.14, .22]].map(T)), SKIN(), W2) + fillP(curve([[-.13, .34], [.14, .36], [.15, .5], [.02, .58], [-.13, .5]].map(T)), M.skinS, .7) + fillP(d, M.dress) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + prints(id, k)
    + `<g clip-path="url(#${id})">` + fillP(curve([[-1, .8], [-.62, .84], [-.56, 1.3], [-.6, 2], [-.5, 2.8], [-1.2, 2.8]].map(T)), M.dressS, .55)
    + both(curve([[-.36, 1.12], [.02, 1.18], [.44, 1.1], [.47, 1.7], [.66, 2.8], [-.66, 2.8], [-.42, 1.7]].map(T), [0, 2, 4, 5]), M.apron, W2 * .8) + fillP(curve([[-.36, 1.12], [-.2, 1.16], [-.26, 1.7], [-.4, 2.8], [-.66, 2.8], [-.42, 1.7]].map(T), [0, 1, 3, 4]), M.apronS, .7)
    + both(curve([[-.34, 1.14], [-.36, .84], [-.38, .7], [-.27, .66], [-.25, .84], [-.22, 1.15]].map(T), [0, 2, 3, 5]), M.apron, W2 * .7) + both(curve([[.42, 1.12], [.42, .84], [.4, .68], [.3, .65], [.3, .84], [.3, 1.14]].map(T), [0, 2, 3, 5]), M.apron, W2 * .7)
    + brush([[-.1, 1.25], [-.14, 1.6], [-.12, 2.1]].map(T), [.002, .01, .002].map((v) => v * k), M.apronS) + brush([[.2, 1.24], [.24, 1.6], [.22, 2.1]].map(T), [.002, .01, .002].map((v) => v * k), M.apronS) + `</g>` + line(curve(pts, [5, 7], false), W2);
  for (const s of [-1, 1]) r += both(curve([[.03, .7], [.14 * s + .02, .6], [.18 * s + .01, .5], [.27 * s, .56], [.3 * s, .7], [.14 * s + .02, .8]].map(T), [0, 2]), M.apron, W2 * .8);
  let L = null; if (o.reach !== null) { const to = o.reach ?? [x + 1.05 * k, y + 1.35 * k]; L = kidArm({ who: "mother", k, from: T([.58, .96]), to, bend: 1, pose: "rest", side: 1, t, owner: "mother.R", l: [.85, .8] }); }
  return { back: "", front: r, hands: L ? L.under + L.over : "", at: { headAt: { x, y: y - br * .3 * k, k, yaw: 36, pitch: 14, roll: 8 }, handR: L?.at } };
}
export function motherHand(o = {}) {
  const k = o.k ?? 460, u = clamp(o.u ?? 0), e = ease(u), lift = 1 - sm(0, .12, u) + sm(.86, 1, u), P = sample([[-.12, .0], [.14, .02], [.34, .16], [.47, .4]], 6), p = along(P, e), x = o.x + p[0] * k, y = o.y + (p[1] - .1 * lift) * k, ang = lerp(8, 62, e) - 10 * lift, S = SIZE.mother * k, a = ang * D, w = [x - Math.cos(a) * .5 * S, y - Math.sin(a) * .5 * S - .1 * S], from = o.from ?? [o.x - 1.5 * k, o.y - 1.6 * k];
  const H = kidArm({ who: "mother", k, from, to: w, elbow: [lerp(from[0], w[0], .55) - .12 * k, lerp(from[1], w[1], .55) + .02 * k], pose: "stroke", ang, side: 1, t: o.t, owner: "mother.R", edge: true, touch: { id: "mina", at: [x, y] } });
  return { svg: H.under + H.over, at: H.at };
}
export function motherShadow({ x = 540, y = 960, k = 460, u = 1, a = .34 } = {}) {
  const e = ease(u), dx = lerp(-3.2, 0, e), ro = lerp(-14, 12, e) * D, T = (p, g) => { const [px, py] = p, c = Math.cos(ro), s = Math.sin(ro), cx = .1, cy = 1.4, qx = px + (px - 0) * g, qy = py + (py - .4) * g * .5; return [x + (dx + cx + (qx - cx) * c - (qy - cy) * s) * k, y + (cy + (qx - cx) * s + (qy - cy) * c) * k]; };
  const B = [[-1.6, 3.6], [-1.35, 2.2], [-1.2, 1.3], [-1.0, .75], [-.55, .42], [-.3, .3], [-.42, .05], [-.52, -.25], [-.46, -.55], [-.34, -.7], [-.4, -.9], [-.2, -1.08], [.05, -1.02], [.12, -.84], [.36, -.68], [.52, -.35], [.5, -.02], [.36, .24], [.28, .38], [.62, .55], [.95, .85], [1.3, 1.25], [1.62, 1.62], [1.5, 1.82], [1.15, 1.6], [.92, 1.42], [1.0, 2.2], [1.2, 3.6]];
  return `<g fill="${mix(E.ink, M.dressS, .35)}">` + [.05, .025, 0].map((g) => `<path d="${curve(B.map((p) => T(p, g)), [0, 27])}" opacity="${R1(a * 100 / 3) / 100}"/>`).join("") + `</g>`;
}
