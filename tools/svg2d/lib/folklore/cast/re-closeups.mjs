// The Red Envelope: THE CLOSE-UPS of hands and ring (C1, Opus, 22 Dec 2026). The ring is the story: every picture is laid out for the whole 1080 x 1920 frame, one thing to look at, hands simple and big.
// ============================== USAGE ==============================
//   import * as RC from "./folklore/cast/re-closeups.mjs";    RE.resetIds(); RE.mood(...) first in every frame.
//   const c = RC.palmRing({ t, fall, close, ... })  -> { back, front, at }   already in screen px: set behind (simple, dark, no detail where the hands are), then c.back, then c.front. Every u is LINEAR time 0..1, the drawing eases itself.
//   All take: t (s), and dx, dy, z (scale about 540, 1000), rot to place or push the picture as a whole (pull is laid out with z 1.22, dx 20, dy 40: push from there). at = named screen points (before dx..rot).
//   shot  call                                   what it shows, how long each number wants
//    2    palmRing({ fall 0..1, close 0..1 })    lane. The ring tips out of the envelope's mouth (upper right), falls into his open palm, one bounce, lies there and gleams (fall: 0.8 s, ring lies at .8); his hand closes on it (close: 0.6 s). Keep y 440-760 left free for the door with the eyes.
//    3    hairLift({ lift 0..1, swing })         lane. His fingers draw the lock out of the envelope (lift: 0.9 s), it swings and settles.   lockHand({ x, y, k, lift, swing, ang, flip }) = only hand + lock for the chest-up shot (x, y = pinch point, k = his px per hh; forearm runs to the lower right).
//    9    drop({ u 0..1 })                       lane / door. The mother holds the envelope open with both hands; his hand lets the lock go, then the notes (u: 1.4 s: 0-.45 hair, .4-.8 notes, .8-1 his hand is gone).
//   10b   fistRing({ gap 0..1, phase })          lane. From behind at his hip, he walks (phase = steps, 1 = two steps, ~1.1 s): the fist opens a finger's width, the ring gleams. gap: 0.5 s open, hold, close.
//   14b   ringOn({ u 0..1, crease 0..1 })        calm. His fingers slide the ring on her finger (u: 1.0 s), let go; a thin fold line runs over the finger into her hand (crease: 0.5 s).
//   17    finger({ p 0..1, turn 0..1 })          threat. Her hand in the lamp light, the ring finger turns to white creased paper (p: 0.6 s); she turns the hand a little (turn).
//   18    creep({ p 0..1 })                      threat. The paper runs over the hand, up the forearm; the blue sleeve turns red fold by fold, to the upper arm (p: 2.2 s, or 4-5 jerks).
//   21    pull({ u 0..1, tear 0..1, paper, sleeve }) threat. He pulls at the ring (u: 0.8 s of growing pull), the paper finger tears at the ring, white fibre edges, dark gap (tear: 4 frames!). Then hold everything still. paper: 1 (default: whole hand folded paper) | 0 (one paper finger), sleeve: "red" (default) | "blue".
//   22    burnBoth({ b 0..1, away 0..1, lag })  threat. LEFT Mei's arm slants in from the left edge, RIGHT Lin's from the right edge (red to the top, a piece of her bodice and braid), hands on the table, his bare lamp flame between them. b 0-.12: the flame comes and touches Mei's hem, from .12 it burns (b: 1.6 s), Lin's edge `lag` (.05 = 3 frames) later, same place, same shape. away: 0.35 s, the lamp is torn off, the edges die down.
//   28a   ringSlides({ u 0..1 })                 calm / threat. The ring slides off her finger by itself, floats a hand's width, onto the ONE raised finger of the white glove; her hand stays paper, the sleeve red (u: 1.2-1.6 s).
//   32    cuffSpark({ t, glow 0..1 })            fire. His rolled cuff, his hand; one spark stays.
//   33b   ringFloor(t, { floorY = 1250, ash })   fire / after. t = seconds since the ring left the glove: falls, two bounces (tik .30, tik .62), spins on its edge, wobbles flat, still at 1.75. at.tik = the times. Also draws its shadow and the ash.
//   Colours only from RE.M / RE.E. Paper = re-paper.mjs, the ring and the things = legend-re-props.mjs. Deterministic.
import * as RE from "../../legend-re-look.mjs";
import * as RX from "../../legend-re-props.mjs";
import * as PA from "./re-paper.mjs";
import { logHand } from "../../limbs.mjs";
const { M, E, hash, mix, clamp, lerp } = RE;
const { path, sample, tubePts, taperLine, form, line, fill, loc, ease, ss, r1, mid, jit, D, TAU, plum, peony, cloud } = RX;
const W = 8.5;                                                       // the ink of a close-up, px
const lp = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u), ...(p[2] ? [1] : [])]);
const back_ = (u, s = 1.4) => { u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };   // ease out with one small overshoot
function pic(back, front, at, o = {}) {
  const tr = o.dx || o.dy || (o.z ?? 1) !== 1 || o.rot ? `translate(${r1((o.dx ?? 0) + 540)} ${r1((o.dy ?? 0) + 1000)}) rotate(${r1(o.rot ?? 0)}) scale(${(o.z ?? 1).toFixed(4)}) translate(-540 -1000)` : "";
  const g = (s) => tr && s ? `<g transform="${tr}">${s}</g>` : s; return { back: g(back), front: g(front), svg: g(back + front), at };
}
// ---------------------------------------------------------------- hands
export const SK = { jun: () => ({ f: M.skin, s: M.skinS }), lin: () => ({ f: mix(M.skin, M.skinL, 0.55), s: mix(M.skinS, M.skin, 0.25) }), mother: () => ({ f: mix(M.skin, M.skinS, 0.12), s: mix(M.skinS, M.plumD, 0.12) }), glove: () => ({ f: M.glove, s: M.gloveS }) };
// digit: a soft finger through 3-4 joints (units), widths root..tip
const digit = (L, C, w) => { const S = sample(L.P(C), 5), k = L.k; return { C: S, w: w.map((v) => v * k), n: S.length }; };
// one finger seen in space: base, direction on screen, 3 lengths, 3 angles it lifts off the palm (deg, summed outside), up = where "off the palm" points on screen
const curl = (b, a, len, phi, up) => { let q = [...b]; const c = Math.cos(a * D), s = Math.sin(a * D), out = [q]; len.forEach((l, i) => { const f = phi[i] * D; q = [q[0] + c * l * Math.cos(f) + up[0] * l * Math.sin(f), q[1] + s * l * Math.cos(f) + up[1] * l * Math.sin(f)]; out.push(q); }); return out; };
// THE hand: body = palm (+ forearm) point lists, digits far to near. One ink round all; between two digits only a short notch from the tip (n = where it starts, 0 root .. 1 tip). between[i] = svg laid in just before digit i.
function hand({ L, body, digits, sk, sh = [-10, -14], between = {}, w = W, inside = "", rim }) {
  const T = digits.map((d) => tubePts(d.C, d.w, { root: true })); let s = form([...body, ...T], sk.f, { w, shade: sk.s, sh, inside, rim, rimd: [7, 7] });
  digits.forEach((d, i) => {
    if (between[i]) s += between[i];
    if (d.flat) return;
    const N = d.n, i0 = Math.round((d.n0 ?? 0.45) * (N - 1)), sub = d.C.slice(i0), sp = tubePts(sub, (v) => { const q = (i0 + v * (N - 1 - i0)) / (N - 1) * (d.w.length - 1), j = Math.min(d.w.length - 2, Math.floor(q)); return lerp(d.w[j], d.w[j + 1], ease(q - j)); });
    s += line(path(sp, false), E.ink, w * 1.7) + form(T[i], sk.f, { w: 0, shade: sk.s, sh: [sh[0] * 0.55, sh[1] * 0.55] }) + line(path([...T[i].slice(-4 - Math.max(1, Math.floor(i0 * 0.7))), ...T[i].slice(0, 1 + Math.max(1, Math.floor(i0 * 0.7)))], false), sk.f, 4);   // the root melts into the palm: no hairline
  });
  return s + (between.end ?? "");
}
const log = (owner, wrist, tip) => logHand({ owner, wrist, tip, pose: "open", arm: true, big: true });
// a pinching hand, works toward +x: thumb + ONE finger, the others are one soft mass behind. pinch point = 1, 0. open 0..1 lets go
function pinchHand(L, sk, { open = 0, arm = [], between, sh, thing = "" } = {}) {
  const q = open, mass = digit(L, [[0.4, 0.0], [0.58, 0.0], [0.7, 0.07], [0.68, 0.16]], [0.16, 0.12, 0.1]);
  const I = digit(L, [[0.36, -0.13], [0.63, -0.215 - 0.05 * q], [0.86, -0.17 - 0.1 * q], [0.985, -0.055 - 0.16 * q]], [0.125, 0.088, 0.068]), T = digit(L, [[0.16, 0.06], [0.42, 0.19 + 0.02 * q], [0.7, 0.16 + 0.08 * q], [0.965, 0.045 + 0.12 * q]], [0.12, 0.098, 0.066]);
  const palm = L.P([[-0.05, -0.135], [0.14, -0.185], [0.34, -0.255], [0.52, -0.25], [0.55, -0.08], [0.46, 0.1], [0.32, 0.21], [0.12, 0.185], [-0.05, 0.14]]);
  const far = form(tubePts(mass.C, mass.w, { root: true }), sk.s, { w: W });
  return { far, near: hand({ L, body: [palm, ...arm], digits: [{ ...I, n0: 0.35 }, { ...T, n0: 0.42 }], sk, sh, between: { ...between, 1: thing } }), at: { pinch: L.p([1, 0]), wrist: L.p([0, 0]) } };
}
// a fist round the edge of a flat thing: three lobes lie over it, thumb behind. Lobes point to -x; size 1 = height of the fist
function gripFist(L, sk, { arm = [], sh } = {}) {
  const body = L.P([[0.2, -0.47], [0.5, -0.5], [0.71, -0.36], [0.76, -0.05], [0.68, 0.3], [0.45, 0.47], [0.2, 0.4], [0.12, 0]]);
  return hand({ L, body: [body, ...arm], sk, sh, digits: [digit(L, [[0.5, -0.3], [0.3, -0.33], [0.13, -0.31]], [0.17, 0.165, 0.15]), digit(L, [[0.5, 0.0], [0.27, -0.01], [0.07, 0.01]], [0.17, 0.165, 0.15]), digit(L, [[0.48, 0.27], [0.3, 0.29], [0.15, 0.31]], [0.15, 0.145, 0.13])].map((d) => ({ ...d, n0: 0.35 })) });
}
// Lin's hand, back to us, works toward +x: ONLY the ring finger is a finger of its own; the others are one soft shape with short lobes: one beyond the ring finger, half behind it, two on the thumb side, and a thumb (Jonny: simple hands). LH = the one silhouette, living and paper
const RF = [[0.42, -0.12], [0.58, -0.16], [0.75, -0.165], [0.91, -0.13]], RFW = [0.105, 0.098, 0.092, 0.078];
const LH = (L, rel = 0) => ({ m0: digit(L, [[0.36, -0.17], [0.51, -0.262], [0.63, -0.302 - 0.01 * rel], [0.725, -0.292 - 0.01 * rel]], [0.09, 0.088, 0.083, 0.07]), m1: digit(L, [[0.4, 0.03], [0.58, 0.05], [0.7, 0.115 + 0.015 * rel], [0.74, 0.215 + 0.02 * rel]], [0.13, 0.122, 0.112, 0.096]), m2: digit(L, [[0.34, 0.11], [0.48, 0.165], [0.57, 0.24 + 0.015 * rel], [0.585, 0.335 + 0.02 * rel]], [0.13, 0.12, 0.11, 0.094]),
  thumb: digit(L, [[0.12, 0.07], [0.17, 0.2], [0.23, 0.31], [0.31, 0.395 + 0.02 * rel]], [0.11, 0.1, 0.082]), palm: L.P([[-0.05, -0.135], [0.13, -0.175], [0.31, -0.235], [0.46, -0.225], [0.53, -0.08], [0.5, 0.12], [0.36, 0.21], [0.16, 0.19], [-0.05, 0.135]]) });
function linHand(L, { arm = [], p = 0, bend = 0, t = 0, onFinger = "", under = "", skin = SK.lin(), tear = 0, tu = 0.46, sh, crease = 0, rel = 0 } = {}) {
  const ringF = digit(L, RF.map(([x, y], i) => [x, y + bend * i * i * 0.012]), RFW), { m0, m1, m2, thumb, palm } = LH(L, rel);
  let ov = "", hang = null; const at = (u) => { const i = u * (ringF.n - 1), j = Math.min(ringF.n - 2, Math.floor(i)), a = ringF.C[j], c = ringF.C[j + 1]; return { c: mid(a, c, i - j), a: Math.atan2(c[1] - a[1], c[0] - a[0]) / D }; };
  if (p > 0 || tear > 0) { const q = paperFinger(L, ringF, p, t, tear, tu); ov = q.s; hang = q.hang; }
  if (crease > 0) { const C = [...ringF.C.slice(2, 9).reverse(), L.p([0.4, -0.1]), L.p([0.27, -0.03])], n = Math.max(2, Math.ceil(clamp(crease) * C.length)), Q = C.slice(0, n); ov += line("M" + Q.map((z, i) => `${r1(z[0] + jit(i * 3 + 1, 5))} ${r1(z[1] + jit(i * 5 + 2, 7))}`).join("L"), M.paperL, 9) + line("M" + Q.map((z, i) => `${r1(z[0] + jit(i * 3 + 1, 5))} ${r1(z[1] + jit(i * 5 + 2, 7))}`).join("L"), mix(M.crease, E.ink, 0.45), 4); }
  return { svg: hand({ L, body: [palm, ...arm], sk: skin, sh, digits: [{ ...m0, flat: true }, { ...(tear > 0 ? digit(L, [RF[0], [0.47, -0.135], [0.51, -0.145]], [0.1, 0.095, 0.085]) : ringF), n0: 0.5, flat: tear > 0 }, { ...m1, n0: 0.5 }, { ...m2, n0: 0.66 }, { ...thumb, flat: true }], between: { 1: under, 2: ov + onFinger } }), at, ringF, hang, wrist: L.p([0, 0]) };
}
const facet = (d, u, side) => { const i = Math.round(u * (d.n - 1)), a = d.C[Math.max(0, i - 1)], b = d.C[Math.min(d.n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = u * (d.w.length - 1), j = Math.min(d.w.length - 2, Math.floor(q)), h = lerp(d.w[j], d.w[j + 1], q - j) * 1.06; return [d.C[i][0] - (b[1] - a[1]) / l * h * side, d.C[i][1] + (b[0] - a[0]) / l * h * side]; };
// the ring finger as a folded paper tube; p = how much of it, from the tip; tear = ripped across beside the ring (u .47)
function paperFinger(L, d, p, t, tear, tu) {
  const U = [0, 0.3, 0.55, 0.8, 0.97], n = d.n - 1, tip = d.C[n], e = d.C[n - 1], l = Math.hypot(tip[0] - e[0], tip[1] - e[1]), dir = [(tip[0] - e[0]) / l, (tip[1] - e[1]) / l], h = d.w[d.w.length - 1];
  const cap = (q, s) => [tip[0] + dir[0] * h * q - dir[1] * h * s, tip[1] + dir[1] * h * q + dir[0] * h * s];
  const poly = [...U.map((u) => facet(d, u, -1)), cap(0.75, -0.62), cap(1.0, 0), cap(0.75, 0.62), ...U.map((u) => facet(d, u, 1)).reverse()];
  const cr = [[...facet(d, 0.22, -1), ...facet(d, 0.4, 1)], [...facet(d, 0.72, -1), ...facet(d, 0.52, 1)], [...facet(d, 0.8, -1), ...facet(d, 0.92, 1)]].map(([a, b, c, e2]) => [a - (c - a) * 3, b - (e2 - b) * 3, c + (c - a) * 3, e2 + (e2 - b) * 3]);
  const ridge = [d.C[1], d.C[Math.round(n * 0.3)], d.C[Math.round(n * 0.62)], d.C[n - 1]], paper = (extra = "") => PA.sheet(poly, { tone: "paper", creases: cr, k: 330, seed: 4, light: -1, extra: fill("M" + [...ridge, ...U.map((u) => facet(d, u, 1.1)).reverse()].map((z) => `${r1(z[0])} ${r1(z[1])}`).join("L") + "Z", M.paperS, 0.55) + line("M" + ridge.map((z) => `${r1(z[0])} ${r1(z[1])}`).join("L"), M.crease, 3) + extra });
  const m = (u) => [facet(d, u, -2.4), d.C[Math.round(u * n)], facet(d, u, 2.4)];
  let s;
  if (tear > 0) { // two pieces, hinged at the lower edge; the rip runs down from the upper edge
    const v = back_(tear, 1.1), J = Array.from({ length: 8 }, (_, i) => { const a = facet(d, tu + 0.05, -1.35), b = facet(d, tu, 1.35), q = i / 7; return [lerp(a[0], b[0], q) + (i % 2 ? 9 : -8) + jit(i * 3, 4), lerp(a[1], b[1], q)]; });
    const hinge = facet(d, tu, 0.9 * (L.flip ? -1 : 1)), far = dir, big = 900, dn = J[7][1] > J[0][1] ? 1 : -1, cutP = (sgn, o2 = 0) => PA.poly([...J.map(([x, y]) => [x + far[0] * o2 * sgn, y + far[1] * o2 * sgn]), [J[7][0] + far[0] * big * sgn, J[7][1] + far[1] * big * sgn + 300 * dn], [J[0][0] + far[0] * big * sgn, J[0][1] + far[1] * big * sgn - 300 * dn]]);
    const a = RE.uid("t"), b = RE.uid("t"), full = PA.turn({ living: "", paper: paper(), line: m(0), side: cap(5, 0), k: 330, t: 0, seed: 3, jump: 0 }), idp = RE.uid("t"), fibre = (off) => line("M" + J.map(([x, y]) => `${r1(x + far[0] * off)} ${r1(y + far[1] * off)}`).join("L"), "#fffaf0", 9) + line("M" + J.map(([x, y], i) => `${r1(x + far[0] * off * 2.4)} ${r1(y + (i % 2 ? 3 : -3))}`).join("L"), M.paperS, 3), ca = RE.uid("t");
    const ang = 34 * v * (far[0] < 0 ? -1 : 1), tr = `rotate(${r1(ang)} ${r1(hinge[0])} ${r1(hinge[1])}) translate(${r1(far[0] * 24 * v)} ${r1(far[1] * 24 * v)})`;
    s = `<clipPath id="${ca}"><path d="${PA.poly(poly)}"/></clipPath><clipPath id="${a}"><path d="${cutP(-1)}"/></clipPath><clipPath id="${b}"><path d="${cutP(1)}"/></clipPath>`;
    const cA = Math.cos(ang * D), sA = Math.sin(ang * D), mv = ([x, y]) => { const dx = x + far[0] * 24 * v - hinge[0], dy = y + far[1] * 24 * v - hinge[1]; return [hinge[0] + dx * cA - dy * sA, hinge[1] + dx * sA + dy * cA]; }, Ji = J.slice(1, 7);
    s += fill(PA.poly([...Ji, ...Ji.map(mv).reverse()]), E.ink) + `<g clip-path="url(#${a})"><g id="${idp}">${full}</g><g clip-path="url(#${ca})">${fibre(-6)}</g></g><g transform="${tr}"><g clip-path="url(#${b})"><use href="#${idp}"/><g clip-path="url(#${ca})">${fibre(6)}</g></g></g>`;
    // little fibres that still hold across the gap
    for (let i = 0; i < 2; i++) { const q = 0.5 + i * 0.2, z = [lerp(J[0][0], J[7][0], q), lerp(J[0][1], J[7][1], q)], c = Math.cos(ang * D), sn = Math.sin(ang * D), dx = z[0] + far[0] * 16 - hinge[0], dy = z[1] + far[1] * 16 - hinge[1]; s += line(`M${r1(z[0] - far[0] * 8)} ${r1(z[1])}Q${r1(z[0] + 4)} ${r1(z[1] + 14)} ${r1(hinge[0] + dx * c - dy * sn)} ${r1(hinge[1] + dx * sn + dy * c)}`, "#fffaf0", 3); }
    return { s, hang: { tr, mv: (z) => { const c = Math.cos(ang * D), n1 = Math.sin(ang * D), dx = z[0] + far[0] * 24 * v - hinge[0], dy = z[1] + far[1] * 24 * v - hinge[1]; return [hinge[0] + dx * c - dy * n1, hinge[1] + dx * n1 + dy * c]; } } };
  }
  const u = lerp(1.12, -0.02, ease(p)), i = clamp(u); let ln = m(i); if (u > 1) ln = ln.map((z) => [z[0] + dir[0] * (u - 1) * 400, z[1] + dir[1] * (u - 1) * 400]);
  return { s: PA.turn({ living: "", paper: paper(), line: ln, side: cap(5, 0), k: 330, t, seed: 3, jump: p < 1 ? 0.7 : 0 }) };
}

// ---------------------------------------------------------------- sleeves and arms
// a limb between two points that swells: side widths a, m, b (px)
const limb = (A, B, a, m, b, bow = 0) => { const n = [-(B[1] - A[1]), B[0] - A[0]], l = Math.hypot(...n), c = [mid(A, B)[0] + n[0] / l * bow, mid(A, B)[1] + n[1] / l * bow]; return tubePts(sample([A, c, B], 4), [a, m, b], { tip: false }); };
// his rolled shirt sleeve: a fat roll at the end `A` (toward the hand) of an arm A -> B; w = half width
function rolled(A, B, w, { shade = [-14, -16] } = {}) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), L = loc({ x: A[0], y: A[1], k: w, ang: Math.atan2(B[1] - A[1], B[0] - A[0]) / D }), e = l / w;
  let s = form(L.P([[0.5, -0.98], [e * 0.5, -1.16], [e, -1.12, 1], [e, 1.15, 1], [e * 0.5, 1.2], [0.5, 1.0]]), M.shirt, { w: W, shade: M.shirtD, sh: shade, inside: taperLine(L.P([[0.95, 0.95], [1.7, 0.45], [2.4, 0.2]]), 16, { col: M.shirtD }) + taperLine(L.P([[1.1, -0.2], [1.8, -0.35], [2.7, -0.3]]), 11, { col: M.shirtD }) });
  return s + form(L.P([[-0.16, -0.92], [0.2, -1.14], [0.72, -1.17], [0.92, -0.7], [0.9, 0.1], [0.98, 0.8], [0.76, 1.2], [0.25, 1.16], [-0.14, 0.94], [-0.05, 0]]), M.shirt, { w: W, shade: M.shirtD, sh: shade, inside: taperLine(L.P([[0.3, 1.1], [0.42, 0.35], [0.3, -0.3]]), 13, { col: M.shirtD }) + taperLine(L.P([[0.62, -0.9], [0.68, -0.4], [0.62, 0.1]]), 9, { col: M.shirtD }) });
}
// her blue sleeve, cuff at A
function blueSleeve(A, B, wa, wb, { spots = 7, seed = 3, inside = "" } = {}) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]) / D, L = loc({ x: A[0], y: A[1], k: 100, ang: a }), e = l / 100, u = wa / 100, v = wb / 100; let f = "";
  const at = [[0.24, -0.42], [0.36, 0.42], [0.5, -0.12], [0.64, 0.52], [0.7, -0.56], [0.86, 0.1], [0.12, 0.1], [0.96, -0.5]];
  for (let i = 0; i < spots; i++) { const [q, y] = at[i % at.length], z = L.p([e * q + 0.25, y * lerp(u, v, q)]); f += plum(z[0], z[1], 40 + 8 * hash(seed + i), M.bloPat, M.bloC, hash(seed + i * 3) * 6); }
  const hole = form(L.P(L.ov(0, 0, 0.2, u, 10)), M.bloD, { w: W });
  return { back: hole, front: form(L.P([[0, -u, 1], [e * 0.5, -lerp(u, v, 0.5) * 1.03], [e, -v, 1], [e, v, 1], [e * 0.5, lerp(u, v, 0.5) * 1.05], [0, u, 1], [0.13, 0.35 * u], [0.14, -0.35 * u]]), M.blo, { w: W, shade: M.bloD, sh: [-12, -20], inside: f + line(path(L.P([[0.34, -u * 1.1], [0.48, -0.3 * u], [0.47, 0.3 * u], [0.34, u * 1.1]]), false), M.bloPat, 8) + taperLine(L.P([[e * 0.3, u * 0.9], [e * 0.45, u * 0.3], [e * 0.6, 0.1]]), 11, { col: M.bloD }) + taperLine(L.P([[e * 0.55, -v * 0.85], [e * 0.66, -v * 0.3], [e * 0.72, v * 0.1]]), 9, { col: M.bloD }) + inside }) };
}
// Mei's wide paper sleeve as the keys paint it: pleats, gold hem, peony, scallops. hem at A (width wa), runs up to B
function redSleeve(A, B, wa, wb, { flower = true, seed = 5, pats = true } = {}) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]) / D, L = loc({ x: A[0], y: A[1], k: 100, ang: a }), e = l / 100, u = wa / 100, v = wb / 100, P = L.P;
  const hole = form(P(L.ov(0, 0, 0.3, u * 0.99, 12)), M.redDD, { w: W });
  let g = ""; for (let i = -3; i <= 3; i++) { const y = i / 3.5; g += fill(path(P([[-0.1, (y + 0.05) * u, 1], [e, (y + 0.03) * v, 1], [e, (y + 0.16) * v, 1], [-0.1, (y + 0.2) * u, 1]])), i % 2 ? M.redD : M.redL, i % 2 ? 0.75 : 0.45) + line(path(P([[-0.1, (y + 0.05) * u, 1], [e, (y + 0.03) * v, 1]]), false), M.redDD, 3.5); }
  const hem = (x, wd) => line(path(P([[x, -u * 1.1], [x + 0.28, -u * 0.4], [x + 0.28, u * 0.4], [x, u * 1.1]]), false), M.gold, wd);
  if (pats) for (let i = -2; i <= 2; i++) for (const r of [0.33, 0.2]) { const y = i * u * 0.44, x0 = 0.66 - Math.abs(i) * 0.06; g += line(path(P([[x0, y - r], [x0 + r * 0.95, y - r * 0.6], [x0 + r * 1.2, y], [x0 + r * 0.95, y + r * 0.6], [x0, y + r]]), false), M.gold, 11); }
  if (flower) { const z = L.p([Math.min(e * 0.62, 2.2 + u * 0.4), 0]); g += peony(z[0], z[1], 100 * Math.min(u, v) * 0.6, M.gold, M.redD, { rot: a * D }); }
  return { back: hole, front: form(P([[0, -u, 1], [e, -v, 1], [e, v, 1], [0, u, 1], [0.27, u * 0.4], [0.27, -u * 0.4]]), M.red, { w: W, inside: g + hem(0.1, 30) + hem(0.4, 8) }) };
}
// the white glove of key-I1b / I6, works toward +x: a plain mitten, thumb + one soft shape. raise: the mitten is closed and ONE finger reaches out of it, for the ring (at(u) runs along it). 1 = wrist to tip. Bangle at the wrist
function glove(L, { raise = false, front = "", arm = true, sh } = {}) {
  const sk = SK.glove(), k = L.k, bam = arm ? form(L.P([[-0.75, -0.105, 1], [0, -0.115, 1], [0, 0.115, 1], [-0.75, 0.105, 1]]), M.glove, { w: W, shade: M.gloveS, sh: [0, -20] }) : "";
  const body = L.P(raise ? [[0.0, -0.15], [0.15, -0.225], [0.36, -0.255], [0.54, -0.24], [0.66, -0.12], [0.7, 0.03], [0.66, 0.16], [0.54, 0.235], [0.38, 0.245], [0.2, 0.22], [0, 0.15]] : [[0.0, -0.15], [0.15, -0.225], [0.38, -0.265], [0.62, -0.235], [0.82, -0.125], [0.9, 0.03], [0.84, 0.17], [0.66, 0.24], [0.42, 0.24], [0.2, 0.22], [0, 0.15]]), T = digit(L, [[0.15, 0.08], [0.24, 0.29], [0.38, 0.42]], [0.13, 0.12, 0.095]), F = digit(L, [[0.4, -0.13], [0.66, -0.17], [0.88, -0.175], [1.06, -0.14]], [0.118, 0.108, 0.1, 0.088]);
  const bg = (S) => line(path(L.P(S), false), E.ink, 0.085 * k + W * 1.9) + line(path(L.P(S), false), M.gold, 0.085 * k) + line(path(L.P(S.map(([x, y]) => [x - 0.018, y * 0.8])), false), M.goldL, 0.02 * k);
  return { svg: bg([[-0.03, 0.15], [-0.1, 0.08], [-0.1, -0.08], [-0.03, -0.15]]) + bam + form([body, ...[T, ...(raise ? [F] : [])].map((d) => tubePts(d.C, d.w, { root: true }))], sk.f, { w: W, shade: sk.s, sh: sh ?? [-10, -14] }) + front + bg([[-0.03, -0.165], [0.045, -0.09], [0.045, 0.09], [-0.03, 0.165]]), F, at: (u) => { const i = u * (F.n - 1), j = Math.min(F.n - 2, Math.floor(i)), a = F.C[j], c = F.C[j + 1]; return { c: mid(a, c, i - j), a: Math.atan2(c[1] - a[1], c[0] - a[0]) / D }; } };
}
// a ring round a finger: axis along the finger
const worn = (c, a, r, o = {}) => RX.ring({ x: c[0], y: c[1], r, dir: a, yaw: o.yaw ?? 68, roll: a - 90 + (o.roll ?? 28), glint: o.glint, band: 0.42, w: W * 0.8 });

// ================================================================ 2: the ring falls into his palm
export function palmRing(o = {}) {
  const f = clamp(o.fall ?? 1), c = clamp(o.close ?? 0), t = o.t ?? 0, sk = SK.jun(), dip = 14 * Math.exp(-Math.max(0, f - 0.5) * 14) * (f > 0.5 ? 1 : 0) + Math.sin(t * 1.9) * 3 - 26 * ease(c), L = loc({ x: 318, y: 1385 + dip, k: 640, ang: -9 }), up = [0.05, -0.62];
  const e = envPose(f, t), env = RX.envelope({ x: e.x, y: e.y, k: 620, ang: e.ang, open: 1, notes: 0.25, ring: false });
  // ring: slides out, tumbles, one bounce, lies
  const m = env.at.mouth, land = L.p([0.325, 0.0]), r = 74; let R;
  if (f < 0.12) R = { x: lerp(m[0] + 40, m[0] - 10, f / 0.12), y: lerp(m[1] - 70, m[1] + 30, ease(f / 0.12)), yaw: 40, dir: -20 };
  else if (f < 0.5) { const u = (f - 0.12) / 0.38; R = { x: lerp(m[0] - 10, land[0] + 16, u), y: lerp(m[1] + 30, land[1] - 34, u * u * 0.75 + u * 0.25), yaw: 40 + 300 * u, dir: lerp(-20, -70, u) }; }
  else if (f < 0.8) { const u = (f - 0.5) / 0.3; R = { x: lerp(land[0] + 16, land[0], u), y: land[1] - 34 - 420 * u * (1 - u) + 22 * u, yaw: lerp(340, 422, u), dir: lerp(-70, -84, u) }; }
  else { const u = (f - 0.8) / 0.2, z = Math.exp(-u * 5) * Math.cos(u * 16); R = { x: land[0], y: land[1] - 12, yaw: 422 + 9 * z, dir: -84 + 5 * z }; }
  R = { ...R, y: R.y - 14 * ease(c) }; const hi = clamp((land[1] - R.y) / 400), shd = f > 0.3 && c < 0.7 ? `<ellipse cx="${r1(R.x + 14)}" cy="${r1(land[1] + 14)}" rx="${r1(74 * (1 - 0.4 * hi))}" ry="${r1(24 * (1 - 0.4 * hi))}" fill="${M.skinS}" opacity="${r1((1 - hi) * 9) / 10}"/>` : "";
  const ringS = RX.ring({ ...R, r, glint: o.glint ?? (f > 0.84 && f < 1 ? (f - 0.84) / 0.16 : null), w: W * 0.8 }).svg;
  const cl = [0.0, 0.05, 0.1, 0.15].map((d) => ease((c - d) / 0.72)), ph = (u, q = 0) => [lerp(10 + q, 92, u), lerp(26 + q, 172, u), lerp(44 + q, 190, u)];
  const A = [[[0.47, -0.185], -14], [[0.52, -0.06], -4], [[0.515, 0.07], 5], [[0.47, 0.185], 14]], len = [[0.19, 0.13, 0.115], [0.205, 0.14, 0.115], [0.19, 0.13, 0.11], [0.15, 0.105, 0.095]];
  const fing = A.map(([b, a], i) => ({ ...digit(L, curl(b, a * (1 - cl[i] * 0.7), len[i], ph(cl[i], i * 2), up), i === 3 ? [0.082, 0.078, 0.066] : [0.09, 0.086, 0.073]), n0: lerp(0.42, 0.12, cl[i]) }));
  const tc = ease((c - 0.35) / 0.6), th = { ...digit(L, lp([[0.12, -0.14], [0.25, -0.31], [0.39, -0.40], [0.53, -0.45]], [[0.12, -0.14], [0.27, -0.29], [0.42, -0.28], [0.56, -0.19]], tc), [0.12, 0.098, 0.07]), n0: 0.45 };
  const palm = L.P([[-0.06, -0.14], [0.14, -0.23], [0.38, -0.27], [0.53, -0.235], [0.585, 0.0], [0.53, 0.22], [0.36, 0.285], [0.15, 0.235], [-0.06, 0.15]]), el = [-60, 1615 + dip * 0.4], wr = L.p([0.02, 0.005]);
  const hollow = fill(path(L.P([[0.2, 0.1], [0.34, -0.06], [0.52, -0.05], [0.55, 0.12], [0.42, 0.2]])), mix(sk.f, sk.s, 0.45), 0.9 * (1 - c));
  const H = hand({ L, body: [palm, limb(wr, el, 88, 108, 122)], sk, digits: tc > 0.02 ? [...fing, th] : [th, ...fing], sh: [-8, -20], inside: hollow, between: f < 0.12 ? {} : c > 0 ? { [tc > 0.02 ? 0 : 1]: shd + ringS } : { end: shd + ringS } });
  log("jun", wr, L.p([1, 0]));
  // the other hand holds the envelope from above, out of the frame's right edge
  const g = env.at.gripL, GL = loc({ x: e.gx, y: e.gy, k: 250, ang: e.ang - 180 + 8, flip: false }), G = gripFist(GL, sk, { arm: [limb(GL.p([0.5, 0.2]), [1240, 470], 66, 84, 96)], sh: [-8, -14] });
  return pic(env.back + (f < 0.12 ? ringS : "") + env.front + G, H + rolled([lerp(wr[0], el[0], 0.5), lerp(wr[1], el[1], 0.5)], [el[0] - 60, el[1] + 40], 128), { ring: [R.x, R.y], palm: land, mouth: m }, o);
}
const envPose = (f, t) => { const s = f < 0.12 ? Math.sin(f / 0.12 * Math.PI) * 12 : 0, up = ease((f - 0.4) / 0.6); return { x: 790 + 40 * up, y: 640 + s - 50 * up + Math.sin(t * 1.7) * 3, ang: 212 - 10 * up, gx: 905 + 40 * up, gy: 520 + s - 50 * up + Math.sin(t * 1.7) * 3 }; };

// ================================================================ 3: the lock comes out of the envelope
function hangingLock(at, k, lift, swing, t, ang = 0, o0 = {}) { return RX.hairLock({ x: at[0], y: at[1] - 0.02 * k, k, len: o0.len ?? 0.86, swing, t, ang, thick: 1.12 }); }
export function lockHand(o = {}) {
  const k = o.k ?? 380, u = 0.72 * k, f = o.flip ? -1 : 1, sk = SK.jun(), t = o.t ?? 0, L = loc({ x: (o.x ?? 540) + f * u * Math.cos((o.ang ?? 28) * D), y: (o.y ?? 800) + u * Math.sin((o.ang ?? 28) * D), k: u, ang: f * (o.ang ?? 28), flip: f > 0 }), s0 = (o.swing ?? 0);
  const q = L.p([1, 0]), wr = L.p([0, 0]), H = pinchHand(L, sk, { sh: [-0.02 * u, -0.035 * u], arm: o.arm === false ? [] : [limb(L.p([0.05, 0]), L.p([-1.25, 0.18]), 0.14 * u, 0.175 * u, 0.2 * u)] }), hair = hangingLock(q, k, 1, s0, t).svg;
  log("jun", wr, q);
  return { back: H.far, front: hair + H.near, svg: H.far + hair + H.near, at: { pinch: q, wrist: wr, elbow: L.p([-1.25, 0.18]) } };
}
export function hairLift(o = {}) {
  const l = back_(clamp(o.lift ?? 1), 0.5), t = o.t ?? 0, sk = SK.jun(), k = 600, sw = (o.swing ?? 0) + (1 - ease(o.lift ?? 1)) * 6, x = 500 + Math.sin(t * 1.4) * 4, y = lerp(1290, 640, l);
  const env = RX.envelope({ x: 480, y: 1560, k: 760, ang: -5, open: 1, notes: 0.55, ring: false, print: true });
  const L = loc({ x: x + 400, y: y + 190 + 40 * (1 - l), k: 440, ang: 26, flip: true }), q = L.p([1, 0]), H = pinchHand(L, sk, { arm: [limb(L.p([0.05, 0]), [1190, lerp(1560, 1200, l)], 60, 84, 100)], sh: [-10, -16] });
  const hair = hangingLock(q, k * 1.1, l, sw, t).svg, S = rolled([1050, lerp(1430, 1075, l)], [1330, lerp(1680, 1330, l)], 128);
  // his left hand holds the envelope from the lower left
  const GL = loc({ x: env.at.gripL[0] + 84, y: env.at.gripL[1] + 60, k: 250, ang: 8, flip: true }), el = [-90, 1790], G = gripFist(GL, sk, { arm: [limb(GL.p([0.42, 0.25]), el, 74, 96, 112)], sh: [-8, -14] });
  log("jun", L.p([0, 0]), q); log("jun", GL.p([0.5, 0.3]), env.at.gripL);
  return pic(env.back + H.far + hair, env.front + (l > 0.2 ? "" : "") + G + H.near + S, { pinch: q, mouth: env.at.mouth }, o);
}

// ================================================================ 9: hair and notes go back
export function drop(o = {}) {
  const u = clamp(o.u ?? 0), t = o.t ?? 0, jun = SK.jun(), mo = SK.mother(), k = 860, bob = 10 * Math.sin(Math.PI * ss(0.3, 0.5, u)) + 12 * Math.sin(Math.PI * ss(0.66, 0.86, u)) + Math.sin(t * 1.8) * 3, env = RX.envelope({ x: 520, y: 1330 + bob, k, open: 1, notes: 0.15 + 0.5 * ss(0.72, 0.8, u), ring: false }), m = env.at.mouth;
  const away = ease((u - 0.66) / 0.34), hx = 560 + 640 * away, hy = 640 + 16 * Math.sin(Math.PI * ss(0.05, 0.35, u)) - 60 * away, L = loc({ x: hx + 330, y: hy - 150, k: 430, ang: -40, flip: true }), q = L.p([1, 0]);
  const fa = clamp((u - 0.16) / 0.26), fb = clamp((u - 0.46) / 0.26), op = Math.max(ss(0.14, 0.2, u) * (1 - ss(0.26, 0.36, u)) * 0.6, ss(0.44, 0.52, u));
  const hair = fa >= 1 ? "" : RX.hairLock({ x: q[0] - 26 - 20 * fa, y: q[1] - 10 + 560 * fa * fa, k: 640, swing: 10 * Math.sin(u * 14), ang: 6 + 10 * fa, t, len: 0.85 }).svg;
  const nt = fb >= 1 ? "" : RX.notes({ x: q[0] + 34 - 50 * fb, y: q[1] + 26 + 520 * fb * fb, k: 760, ang: -72 + 14 * fb }).svg;
  const H = pinchHand(L, jun, { open: op, arm: [limb(L.p([0.05, 0]), [L.p([0, 0])[0] + 420, L.p([0, 0])[1] - 170], 62, 84, 98)], sh: [-10, -16] }), wr = L.p([0, 0]);
  const S = rolled([wr[0] + 230, wr[1] - 95], [wr[0] + 620, wr[1] - 260], 124);
  // her hands left and right, plum sleeves
  const hnd = (side) => { const g = side < 0 ? env.at.gripL : env.at.gripR, G = loc({ x: g[0] - side * 92, y: g[1] + 40, k: 250, ang: side * -6, flip: side < 0 }), e = [g[0] + side * 330, 1920 + bob], w0 = G.p([0.42, 0.25]); log("mother", w0, g); return gripFist(G, mo, { arm: [limb(w0, e, 66, 80, 92)], sh: [-8, -14] }) + plumSleeve(mid(w0, e, 0.42), [e[0] + side * 60, e[1] + 120], 124, 170); };
  log("jun", wr, q);
  return pic(env.back + (fb < 1 ? H.far : H.far) + nt + hair, env.front + (u < 1 ? "" : "") + hnd(-1) + hnd(1) + H.near + S, { mouth: m, pinch: q }, o);
}
export function plumSleeve(A, B, wa, wb) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), L = loc({ x: A[0], y: A[1], k: 100, ang: Math.atan2(B[1] - A[1], B[0] - A[0]) / D }), e = l / 100, u = wa / 100, v = wb / 100;
  return form(L.P(L.ov(0, 0, 0.26, u, 10)), M.plumD, { w: W }) + form(L.P([[0, -u, 1], [e, -v, 1], [e, v, 1], [0, u, 1], [0.2, 0.4 * u], [0.2, -0.4 * u]]), M.plum, { w: W, shade: M.plumD, sh: [-14, -18], inside: line(path(L.P([[0.34, -u * 1.1], [0.52, -0.3 * u], [0.52, 0.3 * u], [0.34, u * 1.1]]), false), mix(M.plum, M.mflower, 0.35), 9) + taperLine(L.P([[e * 0.4, u * 0.9], [e * 0.6, u * 0.3], [e * 0.8, 0]]), 13, { col: M.plumD }) });
}

// ================================================================ 10: his fist from behind
export function fistRing(o = {}) {
  const g = ease(o.gap ?? 0), ph = o.phase ?? 0, a = Math.sin(ph * TAU), bobY = -Math.abs(Math.cos(ph * TAU)) * 14, sk = SK.jun(), S = [700, 250 + bobY], sw = a * 5, wr = [650 + a * -46, 1010 + bobY], L = loc({ x: wr[0], y: wr[1], k: 560, ang: 90 + 5 + sw }), el = [820, 520 + bobY];
  // palm to us, thumb on the body's side (screen left = +y): fingers come from the lower edge back up over the palm; the gap = they sink
  const F = [[0.19, 0.03], [0.065, 0], [-0.065, 0.005], [-0.19, 0.035]].map(([y, d], i) => ({ ...digit(L, ((e) => [[0.645 - d, y], [(0.645 - d + e) / 2, y], [e, y * 0.96]])(lerp(0.25, 0.51, clamp(g * 1.15 - i * 0.05)) + d * 0.6), [0.07, 0.082, 0.074]), n0: 0.2 }));
  const th = { ...digit(L, [[0.16, 0.16], [0.28, 0.275 + 0.02 * g], [0.41, 0.28 + 0.03 * g], [0.5, 0.17 + 0.09 * g]], [0.12, 0.1, 0.07]), n0: 0.35 };
  const palm = L.P([[-0.05, 0.14], [0.13, 0.215], [0.38, 0.28], [0.56, 0.24], [0.63, 0.05], [0.61, -0.16], [0.5, -0.265], [0.3, -0.265], [0.12, -0.2], [-0.05, -0.145]]);
  const rp = L.p([0.325, 0.0]), hol = form(L.P(L.ov(0.345, 0.0, 0.18, 0.2, 10)), mix(sk.f, mix(sk.s, E.ink, 0.35), g), { w: 0 }), R = hol + RX.ring({ x: rp[0], y: rp[1], r: 74, yaw: 32, dir: -10, roll: -120, glint: o.glint ?? (g > 0.7 ? (((o.t ?? 0) * 0.9) % 1) : null), w: W * 0.8 }).svg;
  const H = hand({ L, body: [palm, limb(L.p([0.02, 0]), el, 82, 104, 118)], digits: [...F, th], sk, sh: [-14, -8], between: { 0: R } });
  // his side: waistcoat, shirt sleeve, trousers; the near leg walks
  const leg = (s, x) => { const kx = x + s * 70; return form([[x - 190, 1190 + bobY], [x + 180, 1190 + bobY], [kx + 190, 1600], [x + s * 130 + 160, 2060, 1], [x + s * 130 - 170, 2060, 1], [kx - 180, 1600]], M.trou, { w: W, shade: M.trouD, sh: [-34, -10], inside: taperLine([[x + 20, 1330], [kx + 60, 1560], [kx + 40, 1800]], 14, { col: M.trouD }) }); };
  const body = leg(-a, 120) + leg(a, 330) + form([[-60, -60, 1], [500, -60, 1], [565, 400], [540, 760], [520, 1010], [560, 1270 + bobY, 1], [250, 1330 + bobY], [-60, 1300 + bobY, 1]], M.vest, { w: W, shade: M.vestD, sh: [-60, -10], inside: taperLine([[150, -60], [170, 700], [150, 1290]], 9, { col: M.vestD }) + taperLine([[520, 860], [440, 900], [330, 890]], 13, { col: M.vestD }) + taperLine([[525, 980], [430, 1030], [300, 1030]], 13, { col: M.vestD }) + form([[180, 1040, 1], [390, 1030, 1], [396, 1085, 1], [186, 1096, 1]], M.vestD, { w: 4 }) });
  log("jun", wr, L.p([0.75, 0]));
  return pic(body, H + rolled([lerp(wr[0], el[0], 0.62), lerp(wr[1], el[1], 0.62)], [S[0] + 90, S[1] - 320], 132), { ring: rp, fist: L.p([0.4, 0]) }, o);
}

// ================================================================ Lin's hand: 14, 17, 18, 21, 28
// her arm comes in from the right and points left; blue sleeve
const linArm = (L, el) => limb(L.p([0.05, 0]), el, 0.138 * L.k, 90, 100);
export function ringOn(o = {}) {
  const u = clamp(o.u ?? 0), s = ease(u / 0.72), rel = ss(0.76, 1, u), t = o.t ?? 0, br = Math.sin(t * 1.8) * 4, L = loc({ x: 880, y: 1040 + br + 8 * Math.sin(Math.PI * s), k: 540, ang: 8, flip: true }), el = [1330, 1220 + br];
  const probe = linHand(L), a = probe.at(lerp(1.25, 0.42, s) > 1 ? 1 : lerp(1.25, 0.42, s)), off = Math.max(0, lerp(1.25, 0.42, s) - 1) * 300, c = [a.c[0] + Math.cos(a.a * D) * off, a.c[1] + Math.sin(a.a * D) * off], R = worn(c, a.a, 66, { glint: rel > 0.2 && rel < 1 ? (rel - 0.2) / 0.8 : null });
  const Hn = linHand(L, { arm: [linArm(L, el)], onFinger: R.front, under: s < 1 ? R.back : "", crease: clamp(o.crease ?? 0), bend: 0.6 * Math.sin(Math.PI * s) });
  // his hand: thumb and finger hold the band from above and below, from the left; it lets go and draws back
  const px = c[0] - 30 - 190 * rel, py = c[1] - 34 - 26 * rel, J = loc({ x: px - 400, y: py + 40 + 60 * rel, k: 420, ang: -6 }), sk = SK.jun(), P = pinchHand(J, sk, { open: 0.55 + 0.45 * rel, arm: [limb(J.p([0.05, 0]), [-160, py + 250], 66, 86, 100)], sh: [-10, -16] });
  const bs = blueSleeve([lerp(L.p([0, 0])[0], el[0], 0.3), lerp(L.p([0, 0])[1], el[1], 0.3)], [1580, 1340], 146, 196); log("lin", L.p([0, 0]), L.p([1, 0])); log("jun", J.p([0, 0]), J.p([1, 0]));
  return pic(P.far + bs.back, Hn.svg + bs.front + (s < 1 || rel < 1 ? "" : "") + P.near, { ring: c, hand: L.p([0.4, 0]) }, o);
}
export function finger(o = {}) {
  const p = clamp(o.p ?? 1), t = o.t ?? 0, tn = ease(o.turn ?? 0), shv = p > 0 && p < 1 ? jit(Math.floor(t * 12), 4) : 0, L = loc({ x: 720 + shv, y: 1090 + Math.sin(t * 1.7) * 5 - 20 * tn, k: 560, ang: 22 - 12 * tn, flip: true }), el = [1150, 1430], h = linHand(L), a = h.at(0.4), R = worn(a.c, a.a, 70, { yaw: 68 - 10 * tn });
  const H = linHand(L, { arm: [linArm(L, el)], p, t, onFinger: R.front, bend: -0.8 * tn, rel: tn, sh: [10, -18] }), bs = blueSleeve(mid(L.p([0, 0]), el, 0.4), [1330, 1620], 146, 196); log("lin", L.p([0, 0]), L.p([1, 0]));
  return pic(bs.back, H.svg + bs.front, { ring: a.c, tip: h.at(1).c }, o);
}
// the paper runs from the ring finger over hand, forearm, sleeve to the upper arm
export function creep(o = {}) {
  const p = clamp(o.p ?? 0), t = o.t ?? 0, L = loc({ x: 560, y: 1270 + Math.sin(t * 1.7) * 4, k: 500, ang: 30, flip: true }), el = [860, 980], sh = [1130, 540], wr = L.p([0, 0]);
  const base = (pap) => { const h = linHand(L), a = h.at(0.4), R = worn(a.c, a.a, 60), arm = limb(L.p([0.04, 0]), el, 70, 88, 100, -20);
    if (!pap) { const s = blueArm(mid(wr, el, 0.42), el, sh); return s.back + linHand(L, { arm: [arm], onFinger: R.front, p: 1, t: 0, sh: [10, -16] }).svg + s.front; }
    const s = redArm(mid(wr, el, 0.42), el, sh); return s.back + paperHand(L, [arm]) + R.front + s.front; };
  const A = L.p([0.95, 0.1]), pathC = sample([A, L.p([0.45, 0]), wr, mid(wr, el), el, mid(el, sh), [sh[0] + 90, sh[1] - 110]], 6), lens = [0]; for (let i = 1; i < pathC.length; i++) lens.push(lens[i - 1] + Math.hypot(pathC[i][0] - pathC[i - 1][0], pathC[i][1] - pathC[i - 1][1]));
  const T = lerp(0, 0.94, p) * lens[lens.length - 1]; let i = 1; while (i < lens.length - 1 && lens[i] < T) i++; const v = (T - lens[i - 1]) / (lens[i] - lens[i - 1]), c = [0, 1].map((q) => lerp(pathC[i - 1][q], pathC[i][q], v)), j0 = Math.max(0, i - 4), j1 = Math.min(pathC.length - 1, i + 4), d = [pathC[j1][0] - pathC[j0][0], pathC[j1][1] - pathC[j0][1]], dl = Math.hypot(...d), n = [-d[1] / dl, d[0] / dl], wv = [-330, -200, -90, 0, 90, 200, 330].map((q, z) => { const w = jit(z + 3, 16); return [c[0] + n[0] * q + d[0] / dl * w, c[1] + n[1] * q + d[1] / dl * w]; });
  const svg = p <= 0 ? base(false) : p >= 1 ? base(true) : PA.turn({ living: base(false), paper: base(true), line: wv, side: [c[0] - d[0] / dl * 60, c[1] - d[1] / dl * 60], k: 420, t, seed: 6, jump: 0.9 });
  log("lin", wr, L.p([1, 0]));
  return pic("", svg, { front: c, wrist: wr, elbow: el }, o);
}
// blue sleeve bent at the elbow, cuff at A; and the same as red folded paper
const armOutline = (A, B, C, wa, wb, wc) => { const S = sample([A, B, C], 5); return tubePts(S, [wa, wb, wc], { tip: false }); };
function blueArm(A, B, C) {
  const O = armOutline(A, B, C, 150, 176, 215), a = Math.atan2(B[1] - A[1], B[0] - A[0]) / D, L = loc({ x: A[0], y: A[1], k: 100, ang: a }), N = O.length / 2; let f = "";
  for (const [q, y, z] of [[0.3, 0.25, 0], [0.2, -0.45, 0], [0.75, -0.2, 0], [0.7, 0.65, 0], [0.15, 0.3, 1], [0.3, -0.55, 1], [0.55, 0.05, 1], [0.75, 0.6, 1], [0.85, -0.35, 1]]) { const P0 = z ? B : A, P1 = z ? C : B, l = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), n = [-(P1[1] - P0[1]) / l, (P1[0] - P0[0]) / l]; f += plum(lerp(P0[0], P1[0], q) + n[0] * y * 165, lerp(P0[1], P1[1], q) + n[1] * y * 165, 42 + 7 * hash(q * 9), M.bloPat, M.bloC, q * 7); }
  void N; return { back: form(L.P(L.ov(0, 0, 0.24, 1.5, 12)), M.bloD, { w: W }), front: form(O, M.blo, { w: W, shade: M.bloD, sh: [-16, -26], inside: f + line(path(L.P([[0.36, -1.7], [0.44, 0], [0.36, 1.7]]), false), M.bloPat, 9) + taperLine([[B[0] + 100, B[1] + 150], [B[0] + 30, B[1] + 70], [B[0] - 20, B[1] - 10]], 15, { col: M.bloD }) + taperLine([[B[0] + 170, B[1] + 90], [B[0] + 110, B[1] + 20], [B[0] + 60, B[1] - 30]], 12, { col: M.bloD }) }) };
}
function redArm(A, B, C) {
  const a = Math.atan2(B[1] - A[1], B[0] - A[0]) / D, L = loc({ x: A[0], y: A[1], k: 100, ang: a }), n = (P, Q, h) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [-(Q[1] - P[1]) / l * h, (Q[0] - P[0]) / l * h]; }, n1 = n(A, B, 1), n2 = n(A, C, 1), n3 = n(B, C, 1), off = (P, q, h) => [P[0] + q[0] * h, P[1] + q[1] * h];
  // fore part and upper part: straight folded edges, pleats run along
  const seg = (P, Q, u, v, a0, a1, seed) => { let g = ""; for (let i = 0; i < 6; i++) { const y0 = -1 + i / 3, y1 = y0 + 0.17; g += fill("M" + [off(P, a0, y0 * u), off(Q, a1, y0 * v), off(Q, a1, y1 * v), off(P, a0, y1 * u)].map((z) => `${r1(z[0])} ${r1(z[1])}`).join("L") + "Z", i % 2 ? M.redD : M.redL, i % 2 ? 0.7 : 0.4) + line(`M${r1(off(P, a0, y0 * u)[0])} ${r1(off(P, a0, y0 * u)[1])}L${r1(off(Q, a1, y0 * v)[0])} ${r1(off(Q, a1, y0 * v)[1])}`, M.redDD, 3.5); } void seed; return g; };
  const up = form([off(B, n2, -172), off(C, n3, -222), off(C, n3, 222), off(B, n2, 176)].map((z) => [...z, 1]), M.red, { w: W, inside: seg(B, C, 174, 222, n2, n3, 1) + peony(mid(B, C, 0.62)[0], mid(B, C, 0.62)[1], 92, M.gold, M.redD) });
  let sc = ""; for (let i = -2; i <= 2; i++) for (const r of [0.34, 0.2]) { const y = i * 0.68, x0 = 0.62; sc += line(path(L.P([[x0, y - r], [x0 + r * 0.95, y - r * 0.6], [x0 + r * 1.2, y], [x0 + r * 0.95, y + r * 0.6], [x0, y + r]]), false), M.gold, 10); }
  const lo = form([off(A, n1, -158), off(B, n2, -178), off(B, n2, 184), off(A, n1, 158)].map((z) => [...z, 1]), M.red, { w: W, inside: seg(A, B, 158, 180, n1, n2, 2) + sc + line(path(L.P([[0.14, -1.7, 1], [0.14, 1.7, 1]]), false), M.gold, 30) + line(path(L.P([[0.4, -1.7, 1], [0.4, 1.7, 1]]), false), M.gold, 8) });
  return { back: form(L.P([[0, -1.58, 1], [-0.2, -0.7, 1], [-0.2, 0.7, 1], [0, 1.58, 1], [0.3, 0, 1]]), M.redDD, { w: W }), front: up + lo };
}
// her whole hand as paper: the SAME silhouette as the living one (with the arm lists, if any), one thin line outside, one soft shadow facet, four faint folds; no lines inside
// o.tear 0..1: the ring finger is ripped across at o.tu, the outer piece hangs on its lower edge. -> { base, tip, mv, tr }: base = the hand, tip = the piece (already moved), mv / tr carry what sits on it (the ring)
const FIBRE = "#fffdf6";
const ringDigit = (L, bend = 0) => digit(L, RF.map(([x, y], i) => [x, y + bend * i * i * 0.012]), RFW);
function paperParts(L, arm, { bend = 0, tear = 0, tu = 0.42, rel = 0 } = {}) {
  const { m0, m1, m2, thumb, palm } = LH(L, rel), ringF = ringDigit(L, bend), T = [m0, m1, m2, thumb].map((d) => tubePts(d.C, d.w, { root: true })), f = mix(M.paperS, M.crease, 0.4), pl = (A) => "M" + A.map((q) => `${r1(q[0])} ${r1(q[1])}`).join("L"), fold = (A) => line(pl(A.map(L.p)), f, 3.2), facet1 = fill(pl([[-1.6, 0.05], [0.2, 0.02], [0.42, 0.02], [0.62, 0.2], [0.7, 0.6], [-1.6, 0.8]].map(L.p)) + "Z", mix(M.paper, M.paperS, 0.45));
  const ins = facet1 + fold([[-1.6, 0.05], [0.2, 0.02], [0.42, 0.02], [0.62, 0.2]]) + fold([[0.2, 0.02], [0.1, 0.5]]) + fold([[0.42, 0.02], [0.4, -0.3]]), sheetOf = (parts, inside) => form(parts, M.paper, { w: W * 0.6, swell: 0, inside }), notch = taperLine([0.63, 0.69, 0.75, 0.805].map((x, i) => L.p([x, [-0.254, -0.257, -0.255, -0.247][i] + bend * 0.02 * i])), W * 0.85, { a: 0.6, b: 0 });
  if (tear <= 0) return { base: sheetOf([palm, ...arm, ...T, tubePts(ringF.C, ringF.w, { root: true })], ins + fold([[0.5, -0.02], [0.6, -0.07], [0.69, -0.062]]) + notch), tip: "", mv: (z) => z, tr: "" };
  const N = ringF.n - 1, i = Math.round(tu * N), c = ringF.C[i], e = ringF.C[i + 1], l = Math.hypot(e[0] - c[0], e[1] - c[1]), d = [(e[0] - c[0]) / l, (e[1] - c[1]) / l], wAt = (u) => { const q = clamp(u) * 3, j = Math.min(2, Math.floor(q)); return lerp(ringF.w[j], ringF.w[j + 1], ease(q - j)); }, h = wAt(i / N), amp = 0.03 * L.k;
  const eL = [c[0] + d[1] * h, c[1] - d[0] * h], eR = [c[0] - d[1] * h, c[1] + d[0] * h], J = Array.from({ length: 6 }, (_, q) => { const v = (q + 0.5) / 6, o2 = (q % 2 ? 1 : -1) * amp * (0.7 + 0.5 * hash(q * 3.1 + 2)); return [lerp(eL[0], eR[0], v) + d[0] * o2, lerp(eL[1], eR[1], v) + d[1] * o2, 1]; });
  const stub = tubePts(ringF.C.slice(0, i + 1), (v) => wAt(v * i / N), { tip: false, root: true }), end = tubePts(ringF.C.slice(i), (v) => wAt((i + v * (N - i)) / N)), all = [eL, ...J, eR], low = eL[1] > eR[1] ? eL : eR, v = back_(tear, 1.1), an = 17 * v * (d[0] < 0 ? -1 : 1), off = 15 * v, cA = Math.cos(an * D), sA = Math.sin(an * D);
  const mv = ([x, y]) => { const a = x + d[0] * off - low[0], b = y + d[1] * off - low[1]; return [low[0] + a * cA - b * sA, low[1] + a * sA + b * cA]; }, tr = `rotate(${r1(an)} ${r1(low[0])} ${r1(low[1])}) translate(${r1(d[0] * off)} ${r1(d[1] * off)})`, sh2 = (A, q) => A.map(([x, y]) => [x + d[0] * q, y + d[1] * q]);
  // white fibre: a broad torn band with a shadow line behind it, so that it reads on white paper too
  const fib = (sg) => line(pl(sh2(all, sg * 7)), mix(M.paperS, E.ink, 0.42), 37) + line(pl(sh2(all, sg * 5)), FIBRE, 27), low2 = (z) => z.map(([x, y]) => [x + (low[0] - c[0]) * 0.35, y + (low[1] - c[1]) * 0.35]), wedge = fill(pl([...all, ...all.map(mv).reverse()]) + "Z", E.ink);
  const base = sheetOf([palm, ...arm, ...T, [...stub.slice(0, i + 1), ...J, ...stub.slice(i + 1)]], ins + fib(-1)), tipS = `<g transform="${tr}">${sheetOf([[...end, ...[...J].reverse()]], fill(pl([...low2(ringF.C.slice(i)), [low[0] + d[0] * 600, low[1] + d[1] * 600 + 200], [low[0], low[1] + 200]]) + "Z", mix(M.paper, M.paperS, 0.45)) + line(pl(low2(ringF.C.slice(i))), f, 3.2) + fib(1))}</g>`;
  const strands = [0.42, 0.62, 0.84].map((q, z) => { const a = [lerp(eL[0], eR[0], low === eR ? q : 1 - q), lerp(eL[1], eR[1], low === eR ? q : 1 - q)], b = mv(a); return line(`M${r1(a[0] - d[0] * 6)} ${r1(a[1] - d[1] * 6)}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 + 9 + 4 * z)} ${r1(b[0] + d[0] * 6)} ${r1(b[1] + d[1] * 6)}`, FIBRE, 4.5); }).join("");
  return { base, tip: wedge + tipS + strands, mv, tr };
}
const paperHand = (L, arm, o) => { const q = paperParts(L, arm, o); return q.base + q.tip; };

// ================================================================ 21: the finger tears
//   paper: 1 (default) = the whole hand is folded white paper, as creep leaves it; 0 = living hand with one paper finger; sleeve: "red" (default) | "blue"
export function pull(o = {}) {
  const u = clamp(o.u ?? 0), tear = clamp(o.tear ?? 0), t = o.t ?? 0, pap = (o.paper ?? 1) >= 0.5, frozen = tear > 0, tug = frozen ? 0 : Math.sin(t * 23) * 3 * u, sl = ease(u * 1.6), drag = 46 * ease(u) - tug, L = loc({ x: 830 - drag, y: 1130 - 10 * u, k: 560, ang: 14, flip: true }), el = [1270 - drag * 0.5, 1440], wr = L.p([0, 0]);
  const ru = lerp(0.4, 0.74, sl), bend = -0.5 * u, h = linHand(L, { bend }), a = h.at(ru), R = worn(a.c, a.a, 68), arm = [linArm(L, el)]; let hnd, mv, tr;
  if (pap) { const q = paperParts(L, arm, { bend, tear, tu: 0.4 }); mv = q.mv; tr = q.tr; hnd = q.base + q.tip; }
  else { const q = linHand(L, { p: 1, tear, bend, tu: 0.42 }); mv = q.hang ? q.hang.mv : (z) => z; tr = q.hang ? q.hang.tr : ""; }
  const rf = tr ? `<g transform="${tr}">${R.front}</g>` : R.front; hnd = pap ? hnd + rf : linHand(L, { arm, p: 1, tear, tu: 0.42, t: 0, bend, onFinger: rf, sh: [10, -18] }).svg;
  const cu = mid(wr, el, 0.12), sl2 = [1480, 1640], bs = (o.sleeve ?? "red") === "red" ? redSleeve(cu, sl2, 150, 205, { flower: false }) : blueSleeve(mid(wr, el, 0.42), sl2, 146, 196);
  const c = mv([a.c[0] - 4, a.c[1] - 66]), k = 430, an = 58, J = loc({ x: c[0] - k * Math.cos(an * D), y: c[1] - k * Math.sin(an * D), k, ang: an }), P = pinchHand(J, SK.jun(), { arm: [limb(J.p([0.05, 0]), [J.p([0, 0])[0] - 330, J.p([0, 0])[1] - 300], 60, 84, 100)], sh: [-10, -16] });
  log("lin", wr, L.p([1, 0])); log("jun", J.p([0, 0]), J.p([1, 0]));
  return pic(P.far + bs.back, hnd + bs.front + P.near, { ring: mv(a.c), tear: h.at(0.42).c }, { z: 1.22, dx: 20, dy: 40, ...o });
}

// ================================================================ 22: what burns her burns Lin
//   Mei's arm slants in from the left edge, Lin's (red to the top, her bodice and braid at the right edge) from the right edge: ONE drawing, mirrored, so that both burn at the same place in the same shape.
//   b 0-.12 the bare flame comes to Mei's hem and touches it, nothing burns yet; from .12 her edge burns; Lin's starts `lag` (.05 of b = 3 frames) later.
const mirror = (g) => `<g transform="translate(1080 0) scale(-1 1)">${g}</g>`;
export function burnBoth(o = {}) {
  const b = clamp(o.b ?? 0), lag = o.lag ?? 0.05, aw = ease(o.away ?? 0), t = o.t ?? 0, near = ease(b / 0.11), bM = clamp((b - 0.12) / 0.88), bL = clamp((b - 0.12 - lag) / (0.88 - lag)), jk = (q) => q > 0 && q < 0.6 ? 12 * Math.exp(-q * 16) * Math.sin(q * 90) : 0;
  const HX = 200, HY = 1020;                                       // the middle of the hem (left arm); local x = along the hem to the middle of the picture, local y = down the arm
  const arm = (q, who) => {
    const S = loc({ x: HX, y: HY, k: 1, ang: -35 }), j = jk(q), Z = loc({ x: S.p([0, j])[0], y: S.p([0, j])[1], k: 1, ang: -35 }), A = 40 + 340 * ease(q), prof = [[330, 1.22], [200, 1.02], [110, 0.86], [20, 0.56], [-70, 0.26], [-160, 0.04], [-300, -0.2]];
    const HN = loc({ x: Z.p([0, 78])[0], y: Z.p([0, 78])[1], k: who === "mei" ? 300 : 345, ang: 50 }), rs = redSleeve(Z.p([0, 0]), Z.p([0, -900]), 176, 132, {}), svg = rs.back + rs.front; let h, inn;
    if (who === "mei") { inn = form(Z.P([[-42, -560, 1], [42, -560, 1], [42, 92, 1], [-42, 92, 1]]), M.glove, { w: W, shade: M.gloveS, sh: [-10, -10], inside: [-400, -250, -110].map((y) => line(path(Z.P([[-60, y, 1], [60, y, 1]]), false), M.crease, 3)).join("") }); h = glove(HN, { arm: false, sh: [-8, -12] }).svg; }
    else { const d = ringDigit(HN), n = Math.round(d.n * 0.42), c = d.C[n], e = d.C[n + 1]; inn = PA.sheet(Z.P([[-46, -560], [46, -560], [46, 96], [-46, 96]]), { tone: "paper", creases: 3, k: 330, seed: 5 }); h = paperHand(HN, []) + worn(c, Math.atan2(e[1] - c[1], e[0] - c[0]) / D, 46, { yaw: 66 }).front; }
    const cloth = q <= 0 ? svg : PA.burnAway({ svg, line: prof.map(([x, d]) => Z.p([x, 50 - A * d])), side: Z.p([0, -1200]), t: t * (1 - aw * 0.6), k: 440, seed: 11, wide: lerp(1.25, 0.5, aw), flames: (0.35 + 0.5 * q) * (1 - aw), sparks: aw > 0.6 ? 2 : 7 });
    return { back: inn + h, front: cloth, wrist: HN.p([0, 0]), tip: HN.p([1, 0]), edge: Z.p([150, 40 - A]), corner: Z.p([176, 0]) };
  };
  const m = arm(bM, "mei"), l = arm(bL, "lin"), mx = ([x, y]) => [1080 - x, y];
  // Lin herself, only a piece at the right edge: blue bodice, braid with its tie
  let blos = ""; for (const [x, y] of [[1046, 420], [1010, 600], [1060, 1010], [1012, 1120]]) blos += plum(x, y, 40, M.bloPat, M.bloC, x);
  const bod = form([[1130, 215, 1], [1020, 262], [962, 380], [940, 540], [946, 760], [968, 980], [964, 1080], [962, 1159, 1], [1130, 1202, 1]], M.blo, { w: W, shade: M.bloD, sh: [14, -10], inside: blos }), lobe = (x, y, sg) => form([[x - 34 * sg, y - 20], [x + 8 * sg, y - 40], [x + 40 * sg, y - 8], [x + 36 * sg, y + 34], [x + 4 * sg, y + 58], [x - 34 * sg, y + 30]], M.hair, { w: W * 0.7, inside: taperLine([[x + 14 * sg, y - 18], [x + 22 * sg, y + 8], [x + 8 * sg, y + 34]], 8, { col: M.sheen }) });
  const bx = 1012 + 3 * Math.sin(t * 1.6), braid = form([[bx - 22, 508, 1], [bx + 22, 508, 1], [bx + 34, 556], [bx + 4, 616], [bx - 26, 566]], M.hair, { w: W * 0.7 }) + [440, 382, 324, 266, 208].map((y, i) => lobe(bx + (i % 2 ? 7 : -7), y, i % 2 ? 1 : -1)).join("") + form([[bx - 28, 490, 1], [bx + 28, 490, 1], [bx + 27, 516, 1], [bx - 27, 516, 1]], M.tie, { w: W * 0.7 });
  // the lamp in his fist between the two arms, its glass is off: the bare flame leans to the bride's hem
  const lx = lerp(640, 588, near) + 40 * aw, ly = lerp(1500, 1440, near) + 620 * aw, tl = lerp(-6, -20, near) + 30 * aw, lo = { x: lx, y: ly, k: 440, t, tilt: tl, lit: 1, wind: 0, glow: 0.8 }, lamp = RX.oilLamp(lo), LL = loc({ x: lx, y: ly, k: 440, ang: tl }), id = RE.uid("c"), top = LL.p([0, -0.56]);
  const fh = 300 * (1 - 0.6 * aw) * (0.96 + 0.04 * Math.sin(t * 9)), lampS = lamp.back + `<clipPath id="${id}"><path d="${path(LL.P([[-1, -0.552, 1], [1, -0.552, 1], [1, 0.4, 1], [-1, 0.4, 1]]))}"/></clipPath><g clip-path="url(#${id})">${lamp.front}</g>` + form(LL.P([[-0.035, -0.55, 1], [-0.03, -0.6, 1], [0.03, -0.6, 1], [0.035, -0.55, 1]]), E.brassD, { w: 4 }) + PA.flame(top[0], top[1] + 4, fh, { t, seed: 3, lean: lerp(0, -0.3, near) + 0.7 * aw });
  const GR = loc({ x: LL.p([0.25, -0.05])[0], y: LL.p([0.25, -0.05])[1], k: 200, ang: 4 + tl * 0.4 }), jh = gripFist(GR, SK.jun(), { arm: [limb(GR.p([0.42, 0.25]), [lx + 120, 2120 + 300 * aw], 62, 80, 94)], sh: [-8, -14] });
  log("jun", GR.p([0.4, 0.3]), LL.p([0, -0.2])); log("mei", m.wrist, m.tip); log("lin", mx(l.wrist), mx(l.tip));
  return pic(bod + braid + m.back + mirror(l.back), m.front + mirror(l.front) + lampS + jh, { fireMei: m.edge, fireLin: mx(l.edge), hemMei: m.corner, flame: top }, o);
}

// ================================================================ 28: the ring goes to Mei by itself
//   her hand stays folded paper and the sleeve red to the end (the colour comes back in the next picture). Two hands that reach for each other: the ring leaves her finger tip, crosses the gap, goes over the glove's one raised finger
export function ringSlides(o = {}) {
  const u = clamp(o.u ?? 0), t = o.t ?? 0, L = loc({ x: 985, y: 830 + Math.sin(t * 1.7) * 5, k: 500, ang: -27, flip: true }), el = [1370, 600], wr = L.p([0, 0]), h = linHand(L), tipH = h.at(1), ext = (q, d) => [q.c[0] + Math.cos(q.a * D) * d, q.c[1] + Math.sin(q.a * D) * d];
  const G = loc({ x: 82, y: 1444 + Math.sin(Math.floor(t * 2) * 1.3) * 1.5, k: 440, ang: -36 }), gA = glove(G, { raise: true }), tipG = gA.at(1), s1 = ease(u / 0.42), s2 = lerp(clamp((u - 0.42) / 0.34), ease((u - 0.42) / 0.34), 0.4), s3 = ease((u - 0.76) / 0.24), FR0 = 46;
  const aH = tipH.a < 0 ? tipH.a + 360 : tipH.a, aG = 180 + tipG.a, run = (A, v) => { const q = A.at(Math.min(1, v)); return { c: v > 1 ? ext(q, (v - 1) / 0.18 * FR0) : q.c, a: q.a }; }; let c, a;
  if (u < 0.42) { const q = run(h, lerp(0.42, 1.18, s1)); c = q.c; a = q.a < 0 ? q.a + 360 : q.a; }
  else if (u < 0.76) { const A = ext(tipH, FR0), B = ext(tipG, FR0); c = [lerp(A[0], B[0], s2), lerp(A[1], B[1], s2) - 26 * Math.sin(Math.PI * s2)]; a = lerp(aH, aG, s2); }
  else { const q = run(gA, lerp(1.18, 0.5, s3)); c = q.c; a = 180 + q.a; }
  const R = worn(c, a, 60, { glint: u > 0.42 && u < 0.76 ? s2 : u > 0.93 ? (u - 0.93) / 0.07 : null }), onH = u < 0.42, onG = u >= 0.76, cu = mid(wr, el, 0.2), ls = redSleeve(cu, [cu[0] + (el[0] - wr[0]) * 1.5, cu[1] + (el[1] - wr[1]) * 1.5], 150, 190, { flower: false });
  const gl = glove(G, { raise: true, front: onG ? R.front : "" }), rs = redSleeve(G.p([-0.27, 0.01]), G.p([-1.5, 0.12]), 178, 150, { flower: false });
  log("lin", wr, L.p([1, 0])); log("mei", G.p([0, 0]), G.p([1, 0]));
  return pic((onG ? R.back : "") + (onH ? R.back : "") + rs.back + ls.back, paperHand(L, [linArm(L, el)]) + ls.front + (onH ? R.front : "") + gl.svg + rs.front + (!onH && !onG ? R.svg : ""), { ring: c, glove: gA.at(0.5).c, tips: [tipH.c, tipG.c] }, o);
}

// ================================================================ 32: one spark on his cuff
export function cuffSpark(o = {}) {
  const t = o.t ?? 0, g = clamp(o.glow ?? 1), sk = SK.jun(), L = loc({ x: 690, y: 1190 + Math.sin(t * 2.1) * 5, k: 430, ang: 58 }), wr = L.p([0, 0]), el = [330, 640];
  const D5 = [digit(L, [[0.45, 0.14], [0.68, 0.17], [0.86, 0.12]], [0.09, 0.085, 0.066]), digit(L, [[0.48, 0.05], [0.75, 0.06], [0.97, 0.0]], [0.095, 0.09, 0.07]), digit(L, [[0.47, -0.07], [0.74, -0.06], [0.95, -0.12]], [0.095, 0.09, 0.07]), digit(L, [[0.14, -0.1], [0.33, -0.27], [0.55, -0.3]], [0.115, 0.095, 0.066])].map((d) => ({ ...d, n0: 0.5 }));
  const H = hand({ L, body: [L.P([[-0.05, -0.135], [0.14, -0.2], [0.36, -0.22], [0.53, -0.16], [0.56, 0.05], [0.5, 0.2], [0.3, 0.21], [0.12, 0.17], [-0.05, 0.135]]), limb(L.p([0.03, 0]), el, 60, 100, 116)], digits: D5, sk, sh: [-8, -16] });
  const A = [lerp(wr[0], el[0], 0.34), lerp(wr[1], el[1], 0.34)], S = rolled(A, [-150, -140], 172), z = [A[0] - 70, A[1] - 40], f = 0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 3.3 + 1), bl = (r, seed) => path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = r * (0.8 + 0.4 * hash(seed + i)); return [z[0] + Math.cos(a) * q * 1.15, z[1] + Math.sin(a) * q]; }));
  const id = RE.uid("g"), glow = g > 0 ? `<radialGradient id="${id}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${r1((0.6 + 0.3 * f) * g * 10) / 10}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${r1(z[0])}" cy="${r1(z[1])}" r="230" fill="url(#${id})" style="mix-blend-mode:screen"/>` : "";
  const spark = fill(bl(64, 3), M.shirtD) + fill(bl(52, 5), E.char) + (g > 0 ? fill(bl(37 + 3 * f, 7), mix(E.char, "#f0581e", g)) + fill(bl(26 + 4 * f, 9), mix(E.char, E.ember, g)) + fill(bl(14 + 4 * f, 11), mix(E.char, E.emberCore, g)) : "") + RX.smoke({ x: z[0], y: z[1] - 20, k: 300, t, u: 0.35 }).svg;
  log("jun", wr, L.p([1, 0]));
  return pic("", H + S + glow + spark, { spark: z }, o);
}

// ================================================================ 33: the ring on the floor
const TIK = [0.3, 0.62, 0.82];
export function ringFloor(t = 0, o = {}) {
  const fy = o.floorY ?? 1250, x0 = o.x ?? 540, r = o.r ?? 98, e = 38 * D, ce = Math.cos(e), se = Math.sin(e); let hgt = 0, th, tau, x;
  if (t < TIK[0]) { const u = clamp(t / TIK[0]); hgt = 900 * (1 - u * u); x = x0 - 120 + 40 * u; } else if (t < TIK[1]) { const u = (t - TIK[0]) / (TIK[1] - TIK[0]); hgt = 4 * 230 * u * (1 - u); x = x0 - 80 + 60 * u; } else if (t < TIK[2]) { const u = (t - TIK[1]) / (TIK[2] - TIK[1]); hgt = 4 * 70 * u * (1 - u); x = x0 - 20 + 20 * u; } else x = x0;
  const s = Math.max(0, t - TIK[2]), dur = 0.53, w = clamp((t - 1.35) / 0.4), run = Math.min(t, 1.75);       // spin on its edge, then the plate wobble that dies
  th = t < TIK[2] ? 0.5 + t * 6 : 0.5 + TIK[2] * 6 + 15 * Math.min(s, dur) + (w > 0 ? 9 * (w - w * w * 0.42) : 0);
  tau = t < TIK[2] ? (82 + 22 * Math.sin(t * 13)) * D : t < 1.35 ? lerp(88, 74, s / dur) * D : (74 * (1 - w) ** 1.5 * (1 - 0.18 * Math.sin(w * 30) * (1 - w))) * D; void run;
  const a = [Math.sin(tau) * Math.cos(th), Math.cos(tau), Math.sin(tau) * Math.sin(th)], upS = a[1] * ce - a[2] * se, dep = a[1] * se + a[2] * ce, dir = Math.atan2(-upS, a[0]) / D, yaw = Math.acos(clamp(dep, -1, 1)) / D, cen = Math.abs(r * Math.sin(tau)) + r * 0.2 * Math.abs(Math.cos(tau)), y = fy - (cen + hgt) * ce;
  const R = RX.ring({ x, y, r, dir, yaw, roll: dir + 90 + 215, w: W * 0.85, glint: t > 1.85 && t < 2.35 ? (t - 1.85) / 0.5 : null }), hi = clamp(hgt / 700), sw = r * lerp(1.12, 1.0, Math.abs(Math.sin(tau)) * Math.abs(a[2])) * (1 - 0.35 * hi), sh = Math.max(r * 0.2, r * se * (0.35 + 0.65 * Math.abs(Math.cos(tau)) + 0.25 * Math.abs(a[0]))) * (1 - 0.35 * hi);
  const shadow = `<ellipse cx="${r1(x + 16)}" cy="${r1(fy + 6)}" rx="${r1(sw * 1.05)}" ry="${r1(sh)}" fill="${E.ink}" opacity="${r1((0.5 - 0.4 * hi) * 10) / 10}"/>`;
  const ash = o.ash === 0 ? "" : PA.scraps(t + 1.3, { from: [60, 480, 1000, 800], n: 16, seed: 4, k: 520, glow: 0.8, mode: "fall", spread: 2.4, floor: fy + 170 });
  return pic(shadow, ash + R.svg, { ring: [x, y], tik: TIK }, o);
}
