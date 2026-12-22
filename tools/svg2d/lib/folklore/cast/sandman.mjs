// THE SANDMAN (The Sandman v2, Germany): head, neck, hands, arms, sand, whole body. Opus design, 22 Dec 2026. Coat, spine, lantern, simple sack: sandman-coat.mjs.
// ============================== USAGE ==============================
//   import { sandHead, sandBody, sandHand, sandStream, sandNeck, shadowOf } from "./folklore/cast/sandman.mjs";   (SM.resetIds() + SM.mood() first)
//   Screen px. k = px per hh (crown to chin, jaw shut). yaw + faces screen right, pitch + looks down, roll + clockwise. Pure functions of (t, state).
//
// sandHand(pose, { x, y (wrist), ang, k, side, at, tipsAt, light, rim }) -> { under, over, at: { wrist, palm, tip, tips, grip } }
//   ang 0 = fingers straight DOWN, + clockwise (90 = to screen left, -90 = to screen right, 180 = up). side "L" | "R" = his screen side (thumb + index lie on the inner side).
//   pose tip (one finger down) spread (4 tips) brace (round a knob) fist finger (points) grip (ring, handle) stroke (rag of his coat under the fingers) push (clock hand)
//   at: [x, y] INSTEAD of x, y: the CONTACT POINT lands there (tip, finger, push: finger tip; spread: middle of the tips; all others: at.grip).
//   spread: tipsAt: [[x, y] x 4] (index .. little finger) puts every tip exactly there (his fingers wait on four lids).   Held thing: under, thing, over.
// sandStream({ from: [x, y], to: y, t, amt 0..1, grow 0..1 (1), seed, spread, w }) -> svg.  amt 1 -> 0 = breaks off at the top, last grains fall; grow 0 -> 1 = starts, runs down.
// sandHead({ x, y (middle of the head), k, yaw, pitch, roll, jaw 0..1, smile 0..1 (1), sand 0..1 (1), sandTo (y where the streams land), light, rim, t, seed, detail 0..2, neck })
//   -> { back (neck, far ear), front (head + streams), at: { crown, chin, mouth, holeL, holeR, neckTop } }.  jaw 1 = the borrowed voice: talk = jaw .55 .. 1, never below .4 inside a word.
//   neck: "up" (default: hangs from above) | "down" | false | [[x, y] ..] from the head outwards. detail default by k (0 < 250, 1 < 500, 2 above). Any yaw -180 .. 180, any roll.
// sandBody(pose, { x, y (HEAD centre), k, head: {...sandHead}, t, seed, hands: { L: { pose, at, ang }, R: {...} } (screen side; at = contact point), sack, lantern, light, rim, sway,
//   step | spin | pull 0..1 }) -> { back, mid, front, at: { head: {...}, handL, handR (sandHand at), sackAt, hole, lanternAt } }
//   back = behind the bed (sack, coat, legs, neck, whole arms) · mid = head + its sand · front = forearms + hands again + what hangs over the bed. Order: back, bed + children, mid, front.
//   ceiling 1A · tiptoe 6 (step) · atWindow 7B · reachClock 9 · sit 14 (spin) · tug 22 (pull) · carry 24 · above 25.   Without `hands` every pose has its own.
// shadowOf(pose, st, { dx, dy, sx, sy, skew, a }) -> his spider shadow, one flat shape (TOP: put it on floor + bed before him).
// MOTION RULE: dead still, one move of 5-9 frames (ease in-out), still again. Only sway / hem / sand run while he holds.
// ===================================================================
import * as SM from "../../legend-sm-look.mjs";
import { logArm, logHand, logHead, logLeg } from "../../limbs.mjs";
const BLACK = () => mix(M.hole, E.pupil, .85);
const { M, E, hash, mix, lerp, clamp } = SM, INK = SM.INK, PI = Math.PI, D2R = PI / 180;
const f = (v) => Math.round(v * 10) / 10, P = (p) => `${f(p[0])},${f(p[1])}`;
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s], mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const rot = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// soft path through the middles of the points (closed or open)
export const soft = (a, closed = true) => {
  const N = a.length; if (closed) { const m = a.map((p, i) => mid(p, a[(i + 1) % N])); return `M${P(m[N - 1])}` + a.map((p, i) => `Q${P(p)} ${P(m[i])}`).join("") + "Z"; }
  if (N < 3) return "M" + a.map(P).join("L");
  let d = `M${P(a[0])}`; for (let i = 1; i < N - 1; i++) d += `Q${P(a[i])} ${P(i === N - 2 ? a[N - 1] : mid(a[i], a[i + 1]))}`; return d;
};
export const poly = (a, z = true) => "M" + a.map(P).join("L") + (z ? "Z" : "");
const at1 = (tab, v) => { if (v <= tab[0][0]) return tab[0].slice(1); for (let i = 1; i < tab.length; i++) if (v <= tab[i][0]) { const a = tab[Math.max(0, i - 2)], b = tab[i - 1], c = tab[i], d = tab[Math.min(tab.length - 1, i + 1)], u = (v - b[0]) / (c[0] - b[0] || 1);
  return b.slice(1).map((_, j) => { const J = j + 1, h = c[0] - b[0], m0 = (c[J] - a[J]) / ((c[0] - a[0]) || 1) * h, m1 = (d[J] - b[J]) / ((d[0] - b[0]) || 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[J] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[J] + (u3 - u2) * m1; }); } return tab[tab.length - 1].slice(1); };
// a curve through 3-6 points, sampled; corner = a polyline with rounded corners (arms, legs)
export function curve(pts, N = 14) { const o = [], m = pts.length - 1, q = (i) => i < 0 ? add(pts[0], add(pts[0], pts[1], -1)) : i > m ? add(pts[m], add(pts[m], pts[m - 1], -1)) : pts[i];
  for (let i = 0; i <= N; i++) { const s = Math.min(m - 1e-6, i / N * m), j = Math.floor(s), u = s - j, [a, b, c, d] = [q(j - 1), q(j), q(j + 1), q(j + 2)]; o.push([0, 1].map((x) => .5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u * u * u))); } return o; }
export function corner(pts, r, per = 5) { const o = []; pts.forEach((p, i) => { if (!i || i === pts.length - 1) return o.push(p); const a = pts[i - 1], b = pts[i + 1], ra = Math.min(r, dist(a, p) * .45), rb = Math.min(r, dist(b, p) * .45), A = mid(p, a, ra / dist(a, p)), B = mid(p, b, rb / dist(b, p));
  o.push(mid(pts[i - 1], A, .55)); for (let j = 0; j <= per; j++) { const u = j / per; o.push(mid(mid(A, p, u), mid(p, B, u), u)); } o.push(mid(B, pts[i + 1], .4)); }); return o; }
// tube: centre line + width(s) -> { L, R (sides), N, d(s0, s1, cap0, cap1) } ; s = 0..1 along the length
export function tube(c, w) {
  const len = [0]; for (let i = 1; i < c.length; i++) len.push(len[i - 1] + dist(c[i], c[i - 1])); const T = len[len.length - 1] || 1;
  const S = len.map((v) => v / T), nrm = c.map((_, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = dist(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const at = (s, o = 0) => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const u = clamp((s - S[i - 1]) / (S[i] - S[i - 1] || 1)), p = mid(c[i - 1], c[i], u), q = mid(nrm[i - 1], nrm[i], u); return add(p, q, o * w(s) / 2); };
  const side = (o, s0 = 0, s1 = 1) => [at(s0, o), ...c.map((_, i) => i).filter((i) => S[i] > s0 + .01 && S[i] < s1 - .01).map((i) => at(S[i], o)), at(s1, o)];
  const cap = (s, dir) => { const a = at(s, -1), b = at(s, 1), p = at(s), t = rot(add(b, a, -1), dir * -PI / 2), h = .5; return [add(add(p, t, h * .8), add(a, p, -1), .62), add(p, t, h), add(add(p, t, h * .8), add(b, p, -1), .62)]; };
  return { at, side, T, w, S, d: (s0 = 0, s1 = 1, c1 = true, c0 = false) => soft([...side(-1, s0, s1), ...(c1 ? cap(s1, 1) : []), ...side(1, s0, s1).reverse(), ...(c0 ? cap(s0, -1).reverse() : [])]), band: (o0, o1, s0, s1) => soft([...side(o0, s0, s1), ...side(o1, s0, s1).reverse()]),
    sliver: (o0, o1, s0, s1, n = 9) => soft([...Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return at(lerp(s0, s1, u), lerp(o1, o0, Math.sin(PI * u) ** .55)); }), ...side(o1, s0, s1).reverse()]) };
}
export const lwOf = (k) => Math.max(3.5, .024 * k);
// one silhouette out of many shapes: all the ink first (heavier below right), then all the fills
export function union(ds, fill, lw, col = INK) { const id = SM.uid("u"); return `<g id="${id}" fill="${col}" stroke="${col}" stroke-width="${f(lw * 1.55)}" stroke-linejoin="round"><path d="${ds.join("")}"/></g><use href="#${id}" x="${f(lw * .22)}" y="${f(lw * .34)}"/>` + `<path d="${ds.join("")}" fill="${fill}"/>`; }
export const fillP = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${f(a * 10) / 10}"` : ""}/>`;
export const line = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
// warm share of a point under his lantern
export const warmAt = (light, p, k, reach = 2.2) => light ? light.a * clamp(1 - dist(light.from, p) / (reach * k)) ** 1.3 : 0;

// ---------------------------------------------------------------- hands (hh units, wrist 0,0, fingers down, drawn for his screen RIGHT hand: thumb + index at -x)
// lobe = [points, width at root, width at tip]; first the index, last the thumb. u = drawn under a held thing.
const THUMB = [[-.045, .05], [-.12, .13], [-.165, .23], [-.15, .33]];
const HANDS = {
  tip: { palm: [[0, -.03], [.005, .1], [.0, .22], .125, .2], lobes: [[[[-.05, .13], [-.092, .32], [-.082, .5], [-.05, .68]], .1, .05], [[[.01, .17], [.045, .34], [.075, .45], [.058, .55]], .092, .055], [[[.055, .15], [.115, .29], [.15, .39], [.14, .48]], .085, .052]], thumb: [[-.045, .05], [-.13, .13], [-.195, .22], [-.2, .31]], c: "tip" },
  spread: { palm: [[0, -.03], [.0, .1], [.0, .2], .125, .22], lobes: [[[[-.06, .13], [-.16, .32], [-.195, .52], [-.165, .72]], .092, .046], [[[-.02, .16], [-.055, .38], [-.062, .6], [-.045, .81]], .094, .046], [[[.035, .16], [.08, .36], [.098, .56], [.088, .75]], .09, .046], [[[.07, .12], [.17, .27], [.215, .43], [.215, .59]], .082, .044]], thumb: [[-.05, .04], [-.18, .1], [-.275, .2], [-.3, .33]], c: "tips" },
  brace: { palm: [[0, -.04], [.0, .06], [.0, .14], .125, .27], lobes: [[[[-.1, .09], [-.155, .17], [-.165, .28], [-.13, .4]], .1, .06], [[[-.03, .1], [-.05, .22], [-.05, .34], [-.035, .47]], .104, .062], [[[.045, .1], [.065, .22], [.07, .33], [.06, .45]], .1, .06], [[[.105, .08], [.165, .17], [.18, .27], [.16, .37]], .09, .056]], thumb: null, c: "grip", grip: [0, .27] },
  fist: { palm: [[0, -.04], [-.0, .1], [-.0, .2], .125, .3], lobes: [[[[-.09, .1], [-.13, .2], [-.09, .29], [-.03, .27]], .11, .08], [[[-.01, .12], [-.03, .25], [.0, .325], [.04, .28]], .115, .085], [[[.08, .1], [.09, .22], [.09, .29], [.07, .27]], .11, .08]], thumb: [[-.07, .06], [-.14, .14], [-.13, .23], [-.05, .25]], c: "grip", grip: [0, .2], cuts: [[[-.052, .3], [-.045, .25], [-.05, .2]], [[.052, .31], [.05, .26], [.04, .2]]] },
  finger: { palm: [[0, -.03], [.005, .09], [.01, .19], .125, .2], lobes: [[[[-.055, .13], [-.075, .32], [-.06, .5], [-.03, .7]], .1, .05], [[[.02, .17], [.07, .3], [.05, .36], [-.0, .32]], .1, .07], [[[.07, .14], [.13, .23], [.12, .3], [.06, .28]], .092, .066]], thumb: [[-.03, .08], [-.12, .15], [-.13, .24], [-.07, .3]], c: "tip", cuts: [[[.06, .27], [.05, .24], [.02, .22]]] },
  push: { palm: [[0, -.03], [.0, .09], [.0, .2], .125, .2], lobes: [[[[-.05, .13], [-.07, .32], [-.05, .5], [-.01, .67]], .1, .054], [[[.015, .17], [.05, .32], [.055, .44], [.03, .54]], .095, .056], [[[.06, .15], [.12, .28], [.13, .37], [.1, .45]], .088, .054]], thumb: [[-.04, .05], [-.14, .1], [-.22, .17], [-.25, .27]], c: "tip" },
  grip: { palm: [[0, -.04], [.0, .08], [.0, .16], .125, .24], lobes: [[[[-.085, .1], [-.115, .2], [-.11, .3], [-.075, .37]], .092, .064], [[[-.03, .12], [-.04, .24], [-.035, .34], [-.015, .41]], .094, .066], [[[.035, .12], [.045, .23], [.045, .33], [.04, .4]], .092, .064], [[[.09, .09], [.12, .18], [.12, .27], [.1, .35]], .084, .06]], thumb: [[-.05, .05], [-.13, .13], [-.15, .22], [-.09, .28]], c: "grip", grip: [0, .29], underThumb: true },
  stroke: { palm: [[0, -.03], [-.01, .1], [-.02, .2], .125, .22], lobes: [[[[-.07, .13], [-.17, .27], [-.2, .42], [-.16, .56]], .098, .056], [[[-.03, .17], [-.09, .34], [-.1, .5], [-.06, .64]], .1, .056], [[[.04, .15], [.03, .33], [.02, .47], [.04, .6]], .094, .054]], thumb: [[-.05, .04], [-.17, .08], [-.265, .17], [-.29, .28]], c: "grip", grip: [-.06, .5], rag: true },
};
export const SANDHANDS = Object.keys(HANDS);
export function sandHand(pose, o) {
  const H = HANDS[pose]; if (!H) throw new Error(`sandHand: no pose "${pose}" (have ${SANDHANDS.join(", ")})`);
  const k = o.k, a = (o.ang ?? 0) * D2R, m = o.side === "L" ? -1 : 1, L = (p) => rot([p[0] * m * k, p[1] * k], a);
  const tipOf = (l) => { const p = l[0], e = p[p.length - 1], q = curve(p, 14), b = q[12], g = dist(e, b) || 1; return add(e, [(e[0] - b[0]) / g, (e[1] - b[1]) / g], l[2] * .5); };
  const tl = H.lobes.map(tipOf), tm = tl.reduce((s, p) => add(s, p, 1 / tl.length), [0, 0]), con = H.c === "tip" ? tl[0] : H.c === "tips" ? tm : H.grip;
  let W = [o.x ?? 0, o.y ?? 0]; if (o.at) W = add(o.at, L(con), -1); else if (o.tipsAt) W = add(o.tipsAt.reduce((s, p) => add(s, p, 1 / o.tipsAt.length), [0, 0]), L(tm), -1);
  const T = (p) => add(W, L(p)), lw = lwOf(k) * .92, warm = warmAt(o.light, W, k, 2.6), bone = mix(M.bone, E.lampRim, warm * .5), shade = mix(M.boneS, E.halo, warm * .22), sootM = mix(bone, M.soot, .55), sh = o.rim === "left" ? 1 : -1;
  const mk = (l, i) => { let c = curve(l[0], 12).map(T); if (o.tipsAt && l !== th && o.tipsAt[i]) { const e = T(tl[i]), g = add(o.tipsAt[i], e, -1); c = c.map((p, j) => add(p, g, ss(0, 1, j / 12))); } return tube(c, (s) => lerp(l[1], l[2], s ** .8) * k * (1 + .1 * Math.sin(s * PI) * (s > .5 ? .4 : 0))); };
  const th = H.thumb ? [H.thumb, .08, .052] : null, lob = H.lobes.map(mk), tb = th ? mk(th, 9) : null, pc = H.palm, pt = tube(curve(pc.slice(0, 3), 6).map(T), (s) => lerp(pc[3], pc[4], ss(0, .75, s)) * k);
  const flip = T([1, 0]), sg = rot([1, 0], a)[0] * m * sh >= 0 ? -1 : 1;   // which side of a lobe is dark
  const deco = (t) => pose === "fist" ? fillP(t.d(.5, 1), mix(bone, M.soot, .28)) + fillP(t.d(.78, 1), sootM) : fillP(t.sliver(sg * .2, sg * 1, .22, 1), shade) + fillP(t.d(.52, 1), sootM) + fillP(t.d(.7, 1), M.soot) + (o.rim ? line(soft(t.side(-sg * .72, .3, .93), false), E.moonRim, Math.max(1.6, .009 * k), .75) : line(soft(t.side(-sg * .5, .26, .56), false), M.boneL, Math.max(1.4, .008 * k), .7));
  const palmD = pt.d(0, 1, true), palmDeco = fillP(pt.sliver(sg * .4, sg * 1, -.02, 1), shade);
  const set = (ts, p) => union([...(p ? [palmD] : []), ...ts.map((t) => t.d(p ? 0 : .1, 1, true, !p))], bone, lw) + (p ? palmDeco : "") + ts.map(deco).join("");
  const cuts = (H.cuts ?? []).map((c) => line(soft(c.map(T), false), INK, lw * .62)).join("");
  let rag = ""; if (H.rag) { const r = [[-.33, .3], [-.12, .22], [.13, .3], [.17, .55], [.12, .78], [.05, .66], [-.02, .84], [-.1, .69], [-.2, .8], [-.26, .62], [-.35, .66]].map(T), id = SM.uid("rg"); rag = union([poly(r)], M.coat2, lw) + `<clipPath id="${id}"><path d="${poly(r)}"/></clipPath><g clip-path="url(#${id})">` + [-.3, -.2, -.1, 0, .1].map((x) => line(poly([T([x, .2]), T([x + .06, .9])], false), M.coatPat, .03 * k, .5)).join("") + fillP(poly([[-.4, .6], [.2, .5], [.2, .9], [-.4, .9]].map(T)), M.coat3, .5) + "</g>"; }
  let under, over;
  if (pose === "grip") { under = union([palmD, ...(tb ? [tb.d(0, 1)] : [])], bone, lw) + palmDeco + (tb ? deco(tb) : ""); over = `${set(lob, false)}${fillP(pt.d(.25, .95), bone)}`; }
  else { under = rag; over = set([...lob, ...(tb ? [tb] : [])], true) + cuts; }
  const tips = o.tipsAt && H.c === "tips" ? o.tipsAt : tl.map(T), at = { wrist: W, palm: T([0, .13]), tip: tips[H.c === "tips" ? 1 : 0], tips, grip: T(H.grip ?? [-.02, .3]), contact: T(con) };
  if (o.owner !== null) logHand({ owner: o.owner ?? `sandman.${o.side ?? "R"}`, wrist: W, tip: at.tip, grip: at.grip, pose, headH: k, big: true, arm: !o.owner, holds: o.holds, touch: o.touch });
  return { under, over, at };
}

// ---------------------------------------------------------------- sand: a steady thin stream of grains, denser core, a few bounces where it lands
export function sandStream({ from, to, t = 0, amt = 1, grow = 1, seed = 1, spread = 14, w = 7, land = true }) {
  if (w > 15) { const n = Math.round(w / 9), g = w / n * 1.12, m = (n - 1) / 2; return Array.from({ length: n }, (_, i) => sandStream({ from: [from[0] + (i - m) * w / n, from[1] + Math.abs(i - m) * w * .16], to, t: t + i * .137, amt, grow, seed: seed + i * 17, spread, w: g, land: land && i % 2 === 0 })).join(""); }
  const [x, y] = from, H = to - y; if (H <= 4 || amt <= .01 || grow <= .01) return "";
  const y0 = 1 - amt, y1 = grow, pick = ["", "", ""]; const wob = (u) => Math.sin(u * 7 + seed) * w * .16 + Math.sin(u * 17 - t * 5 + seed) * w * .1;
  const N = Math.min(70, Math.round(H / (w * 1.5)));                                            // the core: short thick grains, close at the top, torn apart further down
  for (let i = 0; i < N; i++) { const p = (i + ((t * 1.35 + hash(seed)) * N / 1.6) % 1) / N, u = p ** 1.12; if (u < y0 || u > y1 || hash(seed + ((i - Math.floor((t * 1.35 + hash(seed)) * N / 1.6)) % 997) * 3.1) < u * .3) continue;
    const L = w * lerp(1.3, .75, u), c = i % 5 === 0 ? 1 : i % 7 === 0 ? 2 : 0; pick[c] += `M${f(x + wob(u) + jit(seed + i * 2.3, w * .25 * u))},${f(y + u * H)}v${f(L)}`; }
  let s = `<g fill="none" stroke-linecap="round" stroke-width="${f(w)}">` + [E.sand, E.sandL, E.sandD].map((c, i) => pick[i] ? `<path d="${pick[i]}" stroke="${c}"/>` : "").join("") + "</g>";
  let g = ""; for (let i = 0; i < 16; i++) { const u = ((t * (.8 + .3 * hash(seed + i)) + hash(seed + i * 5)) % 1) ** 1.4; if (u < y0 || u > y1) continue; g += `M${f(x + jit(seed + i * 7, w * 1.5) * (.35 + u))},${f(y + u * H)}h.1`; }
  s += g ? `<path d="${g}" stroke="${E.sand}" stroke-width="${f(w * .45)}" stroke-linecap="round" fill="none"/>` : "";
  if (land && y1 > .97 && spread > 0) { let b = "", q = ""; for (let i = 0; i < 9; i++) { const u = (t * 2.1 + hash(seed + i * 9)) % 1, d = jit(seed + i * 4 + Math.floor(t * 2.1 + hash(seed + i * 9)), 1) * spread; if (amt < .06) continue; b += `M${f(x + d * u)},${f(to - Math.sin(u * PI) * spread * .5 * hash(seed + i) - 1)}h.1`; }
    for (let i = 0; i < 12; i++) { const d = jit(seed * 3 + i * 2, 1); q += `M${f(x + d * spread)},${f(to + (1 - Math.abs(d)) * -w * .4 + hash(i + seed) * w * .7)}h.1`; }
    s += `<g fill="none" stroke-linecap="round"><path d="${q}" stroke="${E.sandD}" stroke-width="${f(w * .7)}"/><path d="${q}" stroke="${E.sand}" stroke-width="${f(w * .5)}"/><path d="${b}" stroke="${E.sandL}" stroke-width="${f(w * .5)}"/></g>`; }
  return s;
}

// ---------------------------------------------------------------- neck: a stack of dry vertebrae with pointed wings (pts run from the head outwards)
export function sandNeck(pts, { k, w0 = .17, w1 = .26, rim, light, seed = 3, owner } = {}) {
  const c = curve(pts, 30), t = tube(c, (s) => lerp(w0, w1, s ** 1.3) * k), nV = Math.max(3, Math.round(t.T / (.105 * k))), lw = lwOf(k) * .8, sh = rim === "left" ? -1 : 1;
  let s = "";
  for (let i = nV - 1; i >= 0; i--) { const a = i / nV, b = (i + 1.18) / nV, j = jit(seed + i * 3, .05), o = (u, x) => { const e = t.at(clamp(lerp(a, b, u)), x); return u > 1 || a + u * (b - a) > 1 ? e : e; };
    const S = [o(0, -.8), o(.2, -.98), o(.42, -1.26 + j), o(.62, -1.02), o(1, -.78), o(1.02, 0), o(1, .78), o(.62, 1.02), o(.42, 1.26 - j), o(.2, .98), o(0, .8), o(-.05, 0)], d = soft(S), p = t.at((a + b) / 2), wm = warmAt(light, p, k), id = SM.uid("v");
    const dark = o(.4, 1)[0] > o(.4, -1)[0] ? sh : -sh;
    s += `<path id="${id}" d="${d}" fill="${mix(M.bone, E.lampRim, wm * .5)}" stroke="${INK}" stroke-width="${f(lw)}" stroke-linejoin="round"/>` + fillP(soft([o(.02, dark * .1), o(.3, dark * .3), o(.5, dark * .34), o(.96, dark * .12), o(.94, dark * .74), o(.6, dark * .96), o(.42, dark * 1.14), o(.2, dark * .9), o(.06, dark * .74)]), mix(M.boneD, M.boneS, .35))
      + line(soft([o(.78, -.7), o(.84, 0), o(.78, .7)], false), M.boneD, lw * .55, .8) + line(soft([o(.24, -dark * .72), o(.36, -dark * .95)], false), M.boneL, lw * .45, .8) + (hash(seed + i * 7) > .5 ? line(poly([o(.2, -dark * .3), o(.42, -dark * .22 + j * 3), o(.62, -dark * .34)], false), M.crack, lw * .4) : "")
      + (rim ? line(soft([o(.12, sh * (dark * sh) * .86), o(.4, dark * 1.12), o(.66, dark * .94)], false), E.moonRim, Math.max(2, lw * .42), .85) : ""); }
  return s;
}

// ---------------------------------------------------------------- the head: one surface (v = 0 crown .. 1 chin; half width R, front F, back B in hh), turned as a solid thing, so every yaw is one drawing
const SURF = [ // v, R, F, B
  [0, .0, -.06, -.06], [.015, .095, .08, -.2], [.05, .165, .16, -.28], [.11, .23, .225, -.345], [.2, .284, .275, -.395], [.3, .312, .3, -.415], [.4, .318, .315, -.405], [.5, .307, .295, -.36], [.57, .292, .285, -.29], [.63, .262, .285, -.2], [.7, .215, .29, -.11], [.78, .172, .29, -.03], [.86, .132, .285, .05], [.93, .098, .275, .11], [.975, .062, .255, .16], [1, .0, .215, .215]];
const kx = (x) => (x - 352) / 237, ky = (y) => (y - 417) / 237, KP = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([kx(a[i]), ky(a[i + 1])]); return o; };
const CRK = [ // typed from key-I1 (key px), weight 1 heavy / 0 light
  [1, 292, 462, 302, 468, 316, 457, 334, 470, 344, 466, 356, 475, 367, 479, 378, 474, 386, 460], [1, 316, 457, 320, 443, 333, 431, 338, 420], [0, 334, 470, 332, 484, 325, 490], [0, 332, 484, 343, 493], [1, 302, 468, 302, 485, 292, 500, 288, 512], [0, 302, 485, 310, 483, 314, 490],
  [1, 367, 479, 367, 493, 357, 502, 358, 522, 353, 536], [0, 367, 493, 376, 502, 378, 510], [0, 344, 466, 349, 457, 347, 446], [1, 347, 616, 342, 624, 331, 631, 326, 640], [0, 342, 624, 346, 636, 343, 645], [1, 303, 560, 300, 572, 306, 582, 303, 592], [0, 300, 572, 293, 577], [0, 326, 562, 329, 574, 324, 584, 327, 594],
  [1, 398, 566, 402, 577, 396, 588], [0, 383, 568, 380, 580, 385, 590], [0, 316, 610, 322, 618, 319, 630], [0, 366, 612, 361, 622, 364, 630], [0, 382, 430, 372, 440, 376, 452], [0, 300, 436, 308, 446, 305, 455]];
const BCRK = [[-100, .06, 14, 1], [-150, .3, 13, 1], [170, .16, 15, 1], [130, .42, 12, 1], [178, .5, 9, 0], [-128, .5, 8, 0], [108, .22, 11, 1], [150, .02, 9, 0], [-170, .66, 7, 0], [-95, .44, 6, 0], [96, .5, 6, 0]].map(([p, v, m, w], i) => { const o = [[p * D2R, v]]; let a = 1.2 + hash(i * 7.7) * 1.2 + (i % 2 ? PI * .4 : 0); for (let j = 1; j < m; j++) { a += jit(i * 31 + j * 3.3, 1.05); const q = o[j - 1]; o.push([q[0] + Math.cos(a) * .15, clamp(q[1] + Math.sin(a) * .046, .01, .95)]); } return [w, o]; });
const HOLE = [[-1, .0], [-.94, -.4], [-.66, -.78], [-.24, -1], [.22, -.98], [.62, -.72], [.88, -.32], [.96, .14], [.8, .58], [.46, .92], [.02, 1.07], [-.42, 1.0], [-.8, .68], [-.98, .3]];
export function sandHead(o) {
  const k = o.k, yaw = (((o.yaw ?? 0) + 180) % 360 + 360) % 360 - 180, psi = yaw * D2R, cp = Math.cos(psi), sp = Math.sin(psi), pit = clamp(o.pitch ?? 0, -40, 40) * D2R, cq = Math.cos(pit), sq = Math.sin(pit), rl = (o.roll ?? 0) * D2R;
  const J = clamp(o.jaw ?? 0), Jo = ss(0, .22, J), SMI = clamp(o.smile ?? 1), det = o.detail ?? (k < 250 ? 0 : k < 500 ? 1 : 2), t = o.t ?? 0, seed = o.seed ?? 1, light = o.light, la = light?.a ?? 0, lw = lwOf(k), DROP = .62;
  const T = (p) => { const q = rot([p[0] * k, p[1] * k], rl); return [o.x + q[0], o.y + q[1]]; };
  const prof = (v) => { const [R, F, B] = at1(SURF, clamp(v)); return [Math.max(0, R) * (1 - .1 * J * ss(.55, .75, v)), (F - B) / 2, (F + B) / 2]; };
  const yv = (v) => v + J * DROP * ss(.6, 1, v) * (1 - .0 * v) - .012 * J * ss(.7, .5, v), vOf = (y) => { let a = 0, b = 1; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (yv(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const lim = (v) => { const [R, D] = prof(v), m = Math.atan2(R * cp, D * sp || 1e-9); return [m - PI, m]; };
  const pr3 = (X, Z, y) => T([X * cp + Z * sp, (y - .5) * cq + (Z * cp - X * sp) * sq]);
  const wrap = (p, [a, b]) => { let m = (a + b) / 2, d = p - m; d = Math.atan2(Math.sin(d), Math.cos(d)); return m + clamp(d, -PI / 2, PI / 2); }, seen = (p, v) => { const [a, b] = lim(v), m = (a + b) / 2; return Math.cos(p - m) > .03; };
  const S = (p, v, e = 0, y = yv(v)) => { const [R, D, c] = prof(v), q = wrap(p, lim(v)); return pr3((R + e) * Math.sin(q), c + (D + e) * Math.cos(q), y); };
  const ph = (fx, v) => Math.asin(clamp(fx / (prof(v)[0] || .01), -.995, .995)), Fp = (p, e) => S(ph(p[0], p[1]), p[1], e), vis = (pts) => pts.filter((p) => seen(ph(p[0], p[1]), p[1])).length;
  const VS = [0, .012, .035, .07, .12, .18, .25, .32, .39, .46, .52, .57, .61, .65, .7, .75, .8, .85, .9, .94, .97, .99, 1], edge = (i, v) => { const [R, D, c] = prof(v), q = lim(v)[i], X = R * Math.sin(q), Z = c + D * Math.cos(q); return pr3(X, Z, yv(v)); };
  const sideNose = Math.abs(sp) > .7 && cp > -.3 ? Math.sign(sp) : 0, eR = VS.map((v) => edge(1, v)), eL = VS.map((v) => edge(0, v));
  if (sideNose) { const [arr, s] = sideNose > 0 ? [eR, 1] : [eL, -1], pf = clamp((Math.abs(sp) - .7) / .25); VS.forEach((v, i) => { const e = .062 * pf * ss(.5, .7, v) * ss(.8, .74, v); if (e > 0) arr[i] = add(arr[i], rot([s * e * k, 0], rl)); }); }
  const out = [...eR, ...eL.slice(1, -1).reverse()], hd = soft(out), hid = SM.uid("h"), shR = light ? (light.from[0] <= o.x ? 1 : -1) : (o.rim === "left" ? -1 : 1), rim = o.rim ?? (shR > 0 ? "right" : "left");
  const gold = clamp((la - .55) / .4), front = Math.max(0, cp), bone = mix(M.bone, M.boneL, .12), shade = mix(M.boneS, M.boneD, .25), dark = mix(mix(M.boneD, M.hole, .5), mix(M.boneS, M.boneD, .55), gold * .8), warm = mix(M.bone, E.lampRim, .35 + .4 * la), clip = (b) => `<g clip-path="url(#${hid})">${b}</g>`;
  // ears: thin torn shells with a black hole
  const ear = (s) => { const EA = [[0, .37], [.03, .335], [.075, .325], [.108, .36], [.112, .42], [.094, .455], [.1, .48], [.07, .54], [.03, .58], [0, .57]], IN = [[.022, .39], [.058, .365], [.082, .4], [.07, .45], [.045, .5], [.022, .52]], HO = [[.02, .43], [.045, .425], [.05, .46], [.035, .49], [.018, .485]], [R, , c] = prof(.45), lo = .93 + jit(s + 3, .04);
    const q = ([u, v]) => pr3(s * (R * .97 + u * .72 * (s > 0 ? 1 : lo)), c + .02 - u * .9, v), z = -s * sp * R + (c + .02) * cp, d = soft(EA.map(q)); if (Math.abs(q(EA[4])[0] - q(EA[0])[0]) + Math.abs(q(EA[4])[1] - q(EA[0])[1]) < .02 * k) return ["", ""];
    const drk = s === shR, b = `<path d="${d}" fill="${drk ? dark : bone}" stroke="${INK}" stroke-width="${f(lw * .95)}" stroke-linejoin="round"/>` + fillP(soft(IN.map(q)), drk ? M.hole : mix(M.boneD, M.boneS, .3)) + fillP(soft(HO.map(q)), M.hole) + line(soft([EA[1], EA[2], EA[3], EA[4]].map(q), false), drk ? E.moonRim : la ? warm : M.boneL, Math.max(2, lw * .35), .85) + (det > 0 ? line(poly([[.112, .42], [.08, .43], [.095, .445]].map(q), false), INK, lw * .4) : ""); return z > .01 ? ["", b] : [b, ""]; };
  const E1 = ear(-1), E2 = ear(1);
  // --- skin
  let sk = "";
  if (cp > -.25) {                                                                              // the face
    const chk = (s) => [[s * .262, .565], [s * .235, .64], [s * .19, .715], [s * .125, .765], [s * .098, .735], [s * .13, .69], [s * .175, .625]];
    sk += fillP(soft([[-.33, .6], [-.25, .68], [-.13, .79], [0, .835], [.13, .79], [.25, .68], [.33, .6], [.2, .99], [0, 1.0], [-.2, .99]].map((p) => Fp(p))), la > 0 ? mix(bone, warm, .75) : mix(bone, M.boneS, .3));
    for (const s of [-1, 1]) sk += fillP(soft(chk(s).map((p) => Fp(p))), shade) + (det ? fillP(soft([[s * .25, .6], [s * .215, .67], [s * .16, .735], [s * .15, .71], [s * .2, .64]].map((p) => Fp(p))), mix(M.boneD, M.hole, .25)) : "");
    sk += fillP(soft([[-.3, .4], [-.27, .34], [-.2, .31], [-.1, .315], [-.02, .37], [.03, .37], [.1, .315], [.2, .31], [.28, .35], [.3, .42], [.28, .56], [.19, .615], [.09, .6], [.03, .52], [-.03, .52], [-.09, .6], [-.19, .615], [-.28, .56]].map((p) => Fp(p))), mix(bone, shade, .62));
  }
  if (cp < .3) { const w = ss(.3, -.3, cp), nb = Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return S(PI + u * 1.75, .77 - .25 * Math.abs(u) ** 1.5); }), low = VS.map((v, i) => i).filter((i) => VS[i] > .52); sk += `<g opacity="${f(w * 10) / 10}">` + fillP(poly([...nb, ...low.map((i) => (sp >= 0 ? eL : eL)[i]), ...low.slice().reverse().map((i) => eR[i])]), mix(shade, M.boneD, .35)) + line(soft(nb, false), INK, lw * .5) + [-.5, -.16, .2, .55].map((u) => line(soft([S(PI + u, .8 - .12 * Math.abs(u)), S(PI + u * .8, .86), S(PI + u * .5, .93)], false), M.boneD, k * .008)).join("") + "</g>"; }
  sk += fillP(soft([.04, .12, .22, .33, .42, .36, .24, .12].map((v, i) => { const s = -shR, [a, b] = lim(v); return S(s < 0 ? a + (i < 5 ? .12 : .55) : b - (i < 5 ? .12 : .55), v); })), M.boneL, .55);
  // --- the black half: its edge runs crown, brow, beside the nose, chin
  const TM = [[0, -.02], [.05, .0], [.14, .055], [.24, .1], [.34, .118], [.42, .095], [.49, .03], [.56, .022], [.64, .03], [.72, .04], [.755, .01], [.82, .03], [.9, .022], [1, .0]];
  const edgeT = TM.map(([v, x], i) => { const a = Fp([shR * (x + jit(seed + i, .004)), v]), [q0, q1] = lim(v), b = S(shR > 0 ? q1 - 1.05 : q0 + 1.05, v); return mid(b, a, ss(.0, .6, cp)); });
  const far = VS.map((v, i) => (shR > 0 ? eR : eL)[i]), blk = `<path d="${poly([...edgeT, ...far.slice().reverse().map((p) => add(p, rot([shR * .05 * k, 0], rl)))])}" fill="${dark}"/>`;
  sk += blk;
  if (la > 0 && cp > .1) sk += fillP(soft([[shR * .035, .86], [shR * .11, .83], [shR * .15, .78], [shR * .13, .86], [shR * .07, .97], [shR * .02, .97]].map((p) => Fp(p))), mix(dark, E.halo, .35 + .25 * gold), .8);
  // --- cracks, chips, flakes
  const crack = (pts, w, sd) => { let s = "", run = []; const flush = () => { if (run.length > 1) { const L = run.length; if (w && det) { const A = [], B = []; run.forEach((p, i) => { const a = run[Math.max(0, i - 1)], b = run[Math.min(L - 1, i + 1)], l = dist(a, b) || 1, ww = k * .0085 * (1 - .8 * Math.abs(i / (L - 1) - .4)) * (.7 + .6 * hash(sd + i)); A.push([p[0] - (b[1] - a[1]) / l * ww / 2, p[1] + (b[0] - a[0]) / l * ww / 2]); B.push([p[0] + (b[1] - a[1]) / l * ww / 2, p[1] - (b[0] - a[0]) / l * ww / 2]); }); s += (det > 1 ? line(poly(run.map((p) => [p[0] - shR * k * .006, p[1] + k * .006]), false), M.boneL, k * .004, .55) : "") + `<path d="${poly([...A, ...B.reverse()])}" fill="${mix(M.crack, INK, .6)}" stroke="${mix(M.crack, INK, .6)}" stroke-width="${f(k * .003)}" stroke-linejoin="round"/>`; } else s += line(poly(run, false), M.crack, Math.max(1.4, k * .0046)); } run = []; };
    pts.forEach(([p, v]) => { if (seen(p, v)) run.push(S(p, v)); else flush(); }); flush(); return s; };
  CRK.forEach(([w, ...a], i) => { if (det === 0 && !w) return; const p = KP(a); if (cp > -.3) sk += crack(p.map(([x, v]) => [ph(x, v), v]), w, i * 9); });
  BCRK.forEach(([w, a], i) => { if (det === 0 && !w) return; sk += crack(a, w, i * 13 + 5); });
  const chip = (c) => { if (c.every(([p, v]) => seen(p, v))) { const q = c.map(([p, v]) => S(p, v)); sk += `<path d="${poly(q)}" fill="${M.hole}" stroke="${mix(M.crack, INK, .5)}" stroke-width="${f(k * .006)}" stroke-linejoin="round"/>` + line(poly([q[1], q[2], q[3] ?? q[0]].map((p) => add(p, [-shR * k * .007, k * .008])), false), M.boneL, k * .005, .8); } };
  chip(KP([334, 470, 344, 466, 353, 473, 346, 481, 338, 479]).map(([x, v]) => [ph(x, v), v])); chip([[-2.62, .3], [-2.5, .275], [-2.38, .3], [-2.42, .345], [-2.56, .355]]); if (det) chip([[2.2, .15], [2.34, .135], [2.4, .165], [2.26, .185]]);
  if (det > 1) { let fl = "", fd = "", dots = ""; for (let i = 0; i < 34; i++) { const p = (hash(seed + i * 3.3) * 2 - 1) * PI, v = .05 + .9 * hash(seed + i * 5.9); if (!seen(p, v) || (Math.abs(p) < 1.15 && v > .3 && v < .6)) continue; const r = .008 + .012 * hash(i * 2.2), q = [0, 1, 2, 3].map((j) => S(p + Math.cos(j * 1.6 + i) * r * 3.4, v + Math.sin(j * 1.6 + i) * r)); fl += poly(q); fd += poly([q[1], q[2], q[3]].map((z) => add(z, [k * .003, k * .005])), false); }
    for (let i = 0; i < 150; i++) { const p = (hash(seed + i * 1.9) * 2 - 1) * PI, v = .03 + .94 * hash(seed + i * 4.7); if (seen(p, v)) dots += `M${P(S(p, v))}h.1`; }
    sk += line(dots, M.boneD, k * .0052, .4) + line(fd, M.crack, k * .005, .8) + fillP(fl, mix(M.bone, M.boneL, .7), .6); }
  // --- the hollows: torn rim, bone thickness on the lower lip, nothing inside
  const holes = [], hc = [-.152, .15], vh = [.462, .47];
  if (cp > -.35) hc.forEach((c, i) => { const s = i ? 1 : -1, ring = (g, dv = 0, dx = 0) => HOLE.map(([a, b], j) => { const w = 1 + jit(j * 3 + i * 40 + 2, .035); return [c + s * a * -(.122 + g) * nar * w + dx, vh[i] - .012 * J + b * (.121 + g) * w + dv]; });
    const nar = lerp(1, .8, ss(.88, 1, Math.cos(ph(c, vh[i]) + psi)));
    const c3 = Fp([c, vh[i]]); holes.push(c3); if (vis(ring(0)) < 3) return; const dk = s === shR, RP = (r) => soft(r.map((p) => Fp(p)));
    if (det) for (let j = 0; j < (det > 1 ? 22 : 11); j++) { const a = j / (det > 1 ? 22 : 11) * 2 * PI + jit(j + i * 9, .12), r0 = 1.17, r1 = r0 + .12 + .28 * hash(j * 7 + i), q = (r) => Fp([c + Math.cos(a) * .125 * r, vh[i] + Math.sin(a) * .125 * r]); sk += line(poly([q(r0), add(mid(q(r0), q(r1)), [jit(j, k * .006), jit(j + 5, k * .006)]), q(r1)], false), dk ? mix(M.hole, M.boneD, .4) : mix(M.crack, M.boneS, .3), k * (.003 + .002 * hash(j)), .8); }
    sk += fillP(RP(ring(.021)), dk ? mix(M.hole, M.boneD, .75) : M.holeR) + fillP(RP(ring(.012, .006)), dk ? mix(M.boneD, M.boneS, .4 + .3 * gold) : la ? mix(M.boneS, E.halo, .3 + .3 * la) : M.boneS) + fillP(RP(ring(0, -.003)), BLACK());
    if (det > 1) for (const [a, l] of [[.55, .034], [2.2, .042], [4.0, .03]]) { const q = (r, d) => Fp([c + Math.cos(a + d) * r, vh[i] + Math.sin(a + d) * r]); sk += fillP(poly([q(.115, -.09), q(.123 + l, jit(a, .1)), q(.115, .09)]), M.hole); } });
  // --- nose: thin, broken off, one hard side
  if (cp > -.1) { const nv = -.05 * J, N3 = (x, v, e) => Fp([x, v + nv], e), s = shR; const R0 = [N3(s * .008, .53, .004), N3(s * .012, .6, .022), N3(s * .006, .68, .046), N3(-s * .004, .735, .052)], base = [N3(s * .02, .755, .02), N3(s * .052, .73, .0), N3(s * .04, .66, .0), N3(s * .03, .56, 0)];
    sk += fillP(soft([...R0, ...base]), mix(dark, M.hole, .35)) + line(soft(R0.concat([base[0]]), false), INK, lw * .55) + line(soft([N3(-s * .052, .7, 0), N3(-s * .04, .735, .006), N3(-s * .012, .752, .03), base[0]], false), INK, lw * .5) + fillP(soft([N3(-s * .034, .732, .01), N3(-s * .02, .712, .03), N3(-s * .012, .735, .03), N3(-s * .02, .748, .02)]), M.hole) + (la ? line(soft([N3(-s * .008, .6, .02), N3(-s * .012, .68, .04), N3(-s * .02, .72, .04)], false), warm, lw * .4, .9) : ""); }
  // --- the mouth: a slit that runs too far; with a borrowed voice one tall black hole
  let mouthC = Fp([0, .8]); sk += "<!--jaw-->";
  if (cp > -.3) { const fc = lerp(1.0, .5, Jo), sm = (x) => { const r = x / .3; return .802 - lerp(.09, .262, SMI) * Math.abs(r) ** 1.75 * (x < 0 ? 1.04 : .95) + .006 * Math.sin(x * 34 + 1); }, XL = -.288, XR = .28, n1 = 26;
    const up = [], lo = []; for (let i = 0; i <= n1; i++) { const u = i / n1, x = lerp(XL, XR, u), e = Math.sin(u * PI) ** .5, th = .0135 * e * (1 + .35 * Math.sin(u * 9 + .6) * .6) + .0015; up.push([x, sm(x) - th * .6]); lo.push([x, sm(x) + th]); }
    const tick = (x, l, w) => { const v = sm(x), a = Math.atan2((sm(x + .01) - sm(x - .01)), .02), q = (d, j) => Fp([x - Math.sin(a) * d + j, v + Math.cos(a) * d]); return line(poly([q(-l, .003), q(0, 0), q(l * .8, -.004)], false), mix(M.crack, INK, .45), w, .95); };
    sk += fillP(soft([...up.map((p) => Fp(add(p, [0, .012]))), ...lo.map((p) => Fp(add(p, [0, .02]))).reverse()]), la ? mix(warm, M.boneL, .3) : M.boneL, .7) + `<path d="${soft([...up.map((p) => Fp(p)), ...lo.map((p) => Fp(p)).reverse()])}" fill="${BLACK()}" stroke="${INK}" stroke-width="${f(lw * .22)}"/>`;
    for (const s of [-1, 1]) { const c = s < 0 ? XL : XR, v = sm(c); for (const [dx, dv] of [[.004, -.05], [-.03, -.045], [-.055, -.01], [.0, .035], [-.02, .05]].slice(0, det > 1 ? 5 : 2)) sk += line(poly([Fp([c, v]), Fp([c + s * dx * .5 + .004, v + dv * .55]), Fp([c + s * dx, v + dv])], false), INK, k * .006); }
    if (det) [-.24, -.2, -.17, -.115, -.07, -.02, .03, .085, .13, .175, .22].forEach((x, i) => { if (Jo < .3 || Math.abs(x) > .17) sk += tick(x, .013 + .022 * hash(i * 3 + 1), k * .005); });
    if (J > .012) { const yT = (x) => lerp(sm(x) - .008, .735 + .075 * (x / .16) ** 2, Jo), hw = lerp(.25, .168, Jo), yB = lerp(sm(0) + .012, .915 + J * DROP, ss(0, .3, J)), yc = yT(hw), top = [], bot = [];
      const at2 = (x, y) => { const v = vOf(y), R = prof(v)[0]; return S(Math.asin(clamp(x / (R || .01), -.99, .99)), v, 0, y); };
      for (let i = 0; i <= 12; i++) { const x = lerp(-hw, hw, i / 12); top.push(at2(x, yT(x))); }
      for (let i = 1; i < 16; i++) { const a = i / 16 * PI, yn = Math.sin(a) ** .72, x = Math.cos(a) * lerp(hw, .088, yn * Jo) * (i % 2 ? 1 : .985); bot.push(at2(x, lerp(yc, yB, yn))); }
      const hp = [...top, ...bot], hd2 = soft(hp), mid2 = SM.uid("m"), g = (r) => soft([...top.map((p) => add(p, rot([0, -r * k], rl))), ...bot.map((p, i) => add(p, rot([Math.cos((i + 1) / 16 * PI) * r * k, r * k * .5], rl)))]);
      sk += fillP(g(.034), shade) + fillP(g(.018), la ? mix(warm, M.boneL, .2) : mix(bone, M.boneL, .5), .9) + `<path d="${hd2}" fill="${BLACK()}" stroke="${INK}" stroke-width="${f(lw * .6)}"/><clipPath id="${mid2}"><path d="${hd2}"/></clipPath>`;
      if (J > .15) for (const s of [-1, 1]) { const Y = [.12, .3, .5, .7, .88].map((a) => lerp(yc, yB, a)); sk = sk.replace("<!--jaw-->", `<!--jaw-->${fillP(soft([...Y.map((y) => at2(s * prof(vOf(y))[0] * .98, y)), ...Y.slice().reverse().map((y, i) => at2(s * prof(vOf(y))[0] * (i % 4 ? .74 : .92), y))]), s === shR ? mix(dark, M.hole, .4) : shade)}`); }
      let te = fillP(poly([...top, ...top.slice().reverse().map((p) => add(p, rot([0, .026 * k * Jo], rl)))]), M.gum); const nT = 12, tx = (u) => lerp(-hw * .93, hw * .93, u);
      for (let i = 0; i < nT; i++) { const a = tx((i + .06) / nT), b = tx((i + .94) / nT), h = (.05 + .012 * Math.sin(i / (nT - 1) * PI)) * Jo * (1 + jit(i * 5, .07)), q = [[a, .008], [b, .008], [b - (b - a) * .04, h * .8], [lerp(a, b, .72), h], [lerp(a, b, .28), h], [a + (b - a) * .04, h * .78]].map(([x, d]) => at2(x, yT(x) + d)), drk = (a + b) / 2 * shR > .02;
        te += `<path d="${soft(q.flatMap((p, j) => j < 2 ? [p, p] : [p]))}" fill="${drk ? mix(M.tooth, M.boneD, .6 - .4 * gold) : M.tooth}" stroke="${INK}" stroke-width="${f(Math.max(1.4, k * .006))}"/>`; }
      sk += `<g clip-path="url(#${mid2})">${te}</g>`;
      if (J > .1) for (const s of [-1, 1]) for (let i = 0; i < (det ? 4 : 2); i++) { const a = i / 4, x0 = s * hw * (.99 - a * .16), y0 = yT(x0) - .012, y1 = lerp(yc, yB, .16 + a * .62 * (1 - .3 * hash(i + s))), v1 = Math.sin(Math.acos(clamp(.97 - a * .02))), p0 = at2(x0, y0), p2 = at2(s * lerp(hw, .088, (y1 - yc) / (yB - yc || 1) * Jo) * Math.sqrt(Math.max(.05, 1 - ((y1 - yc) / (yB - yc || 1)) ** 2.8)) * 1.04, y1), p1 = add(mid(p0, p2), rot([-s * k * (.006 + .012 * a), 0], rl)), tb = tube(curve([p0, p1, p2], 8), (u) => k * (.02 - i * .003) * (.22 + 1.2 * Math.abs(u - .5) ** 1.4 * 2) * (1.15 - .5 * J)); sk += fillP(tb.d(0, 1), s === shR ? mix(dark, M.boneS, .5) : la ? mix(M.boneS, E.halo, .25) : M.boneS); }
      if (det) for (const s of [-1, 1]) for (const a of [.25, .45, .65]) { const y0 = lerp(yc, yB, a - .2), y1 = lerp(yc, yB, a + .22); sk += line(soft([at2(s * (prof(vOf(y0))[0] * .9), y0), at2(s * prof(vOf((y0 + y1) / 2))[0] * .82, (y0 + y1) / 2), at2(s * prof(vOf(y1))[0] * .86, y1)], false), s === shR ? M.hole : M.crack, k * .005, .8); }
      mouthC = at2(0, lerp(yT(0), yB, .45)); } }
  // --- rim light and outline
  const rp = (rim === "right" ? eR : eL).slice(2, 14), inn = rp.map((p) => add(p, rot([(rim === "right" ? -1 : 1) * lw * .95, lw * .3], rl))), lit = (rim === "right" ? eL : eR), warmE = lit.slice(11).map((p) => add(p, rot([(rim === "right" ? 1 : -1) * lw * .9, 0], rl)));
  sk += line(soft(inn, false), E.moonRim, Math.max(3, lw * .5), .95) + (la ? line(soft(warmE, false), E.lampRim, Math.max(2.5, lw * .45), .5 + .5 * la) : "");
  sk = sk.replace("<!--jaw-->", ""); const body = `<clipPath id="${hid}"><path d="${hd}"/></clipPath><path d="${hd}" fill="${bone}"/>${clip(sk)}${SM.ink(hd, lw * .92, seed, k / 100)}`;
  // --- sand out of both hollows, always straight down
  let sand = ""; const amt = o.sand ?? 1; if (amt > .01 && cp > -.05) holes.forEach((c, i) => { if (Math.abs(ph(hc[i], .47) + psi) > 1.35) return; const s0 = [c[0] + jit(i + 5, .01 * k), c[1] + .07 * k * Math.abs(Math.cos(rl))]; sand += sandStream({ from: s0, to: o.sandTo ?? o.y + 1.45 * k, t: t + i * .37, amt, seed: seed + i * 11, w: .026 * k, spread: .07 * k, land: o.sandTo != null }); });
  const top = pr3(0, -.1, .1), nk = o.neck ?? "up", NP = Array.isArray(nk) ? [top, ...nk] : nk === "down" ? [pr3(0, -.12, .5), add([o.x, o.y], rot([-.05 * k, .75 * k], rl * .4)), [o.x - .12 * k, o.y + 1.15 * k], [o.x - .05 * k, o.y + 1.7 * k]] : [top, add(top, [-.02 * k, -.35 * k]), add(top, [.1 * k, -.8 * k]), add(top, [.3 * k, -1.35 * k])];
  const neck = nk === false ? "" : sandNeck(NP, { k, rim, light, seed });
  logHead({ owner: "sandman", head: [o.x, o.y], rot: o.roll ?? 0, headH: k, headW: .64 * k, jaw: top, neckTop: top, neckBase: NP[1], k: 1, view: Math.abs(yaw) < 60 ? "front" : Math.abs(yaw) < 120 ? "side" : "back", hidden: nk === false });
  return { back: neck + E1[0] + E2[0], front: body + E1[1] + E2[1] + sand, at: { crown: pr3(0, 0, 0), chin: pr3(0, .215, yv(1)), mouth: mouthC, holeL: holes[0] ?? T([-.15, -.04]), holeR: holes[1] ?? T([.15, -.04]), neckTop: top } };
}

// ---------------------------------------------------------------- the body: poses typed from the keys, all points in hh from the head's middle
import { coatCloth, strip, ridge, shoe, simpleSack } from "./sandman-coat.mjs";
import { lantern as roomLantern } from "../../legend-sm-props.mjs";
const conv = (cx, cy, h) => (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([(a[i] - cx) / h, (a[i + 1] - cy) / h]); return o; };
const K1 = conv(355, 535, 237), K2 = conv(395, 381, 212), KF = conv(337, 318, 220), mir = (p) => p.map(([x, y]) => [-x, y]), H = (...a) => conv(0, 0, 1)(...a);
// row: a = anchor line (its strips hang from it, left to right), d = angles at its two ends (+ = to screen left), L length, n strips, w width, dk 0..1 darker, put = things drawn after it ("armL", "strap")
const FRONTROWS = [{ a: KF(135, 265, 180, 290, 232, 250), d: [5, -4], L: .74, n: 5, w: .27, dk: .28 }, { a: KF(442, 250, 494, 290, 539, 265), d: [4, -5], L: .74, n: 5, w: .27, dk: .28 }, { a: KF(140, 200, 185, 195, 262, 165), d: [12, -3], L: .62, n: 5, w: .27, dk: .1 }, { a: KF(412, 165, 489, 195, 534, 200), d: [3, -12], L: .62, n: 5, w: .27, dk: .1 }, { a: KF(185, 140, 225, 105, 280, 78, 335, 66), d: [44, 14], L: .66, n: 5, w: .3, torn: .35 }, { a: KF(345, 66, 394, 78, 449, 105, 489, 140), d: [-14, -44], L: .66, n: 5, w: .3, torn: .35 }];
const FRONTUNDER = KF(195, 135, 245, 85, 337, 48, 430, 85, 479, 135, 548, 225, 552, 330, 520, 420, 470, 440, 440, 330, 410, 190, 337, 120, 264, 190, 236, 330, 204, 440, 150, 420, 122, 330, 126, 225), FRONTRIDGE = KF(180, 142, 215, 104, 255, 76, 300, 57, 345, 52, 390, 62, 430, 84, 468, 118);
const FARML = KF(215, 140, 140, 45, 38, 235, 95, 335, 88, 420), FARMR = KF(459, 140, 534, 45, 636, 235, 579, 335, 586, 420);
export const POSES = {
  ceiling: { neck: K1(352, 417, 357, 372, 382, 318, 386, 270, 358, 236, 318, 214), ridge: K1(98, 196, 120, 160, 158, 132, 205, 112, 262, 101, 315, 108, 356, 134, 384, 172, 397, 214), under: K1(398, 214, 362, 122, 262, 100, 160, 128, 96, 196, 40, 230, 0, 310, -30, 480, -30, 640, 30, 700, 100, 640, 160, 600, 190, 690, 235, 560, 250, 430, 296, 380, 300, 250, 340, 222, 398, 246),
    sack: [K1(92, 165)[0], .47, -8], arms: { L: { J: K1(178, 318, 22, 452, 98, 562, 116, 655), hand: ["brace", K1(140, 748)[0], 4], front: 1.35 }, R: { J: K1(300, 372, 420, 296, 583, 186, 533, 470, 590, 552, 480, 628), hand: ["tip", K1(450, 738)[0], 10], front: 2.9, far: true } }, strap: K1(140, 372, 165, 412, 190, 452, 198, 480), lantern: [K1(200, 480)[0], .56],
    rows: [{ a: K1(-20, 520, 60, 545, 130, 540), d: [2, -4], L: 1.0, n: 6, w: .25, dk: .42 }, { a: K1(150, 425, 190, 430, 222, 400), d: [0, -5], L: 1.0, n: 4, w: .2, dk: .42, put: "strap" }, { a: K1(-10, 400, 60, 410, 135, 415), d: [8, -4], L: .74, n: 6, w: .26, dk: .24 }, { a: K1(228, 250, 262, 255, 296, 240), d: [2, -4], L: .74, n: 4, w: .16, dk: .3 }, { a: K1(12, 315, 80, 325, 150, 320, 215, 290), d: [14, 0], L: .62, n: 6, w: .27, dk: .1, put: "armL" }, { a: K1(200, 250, 200, 252), d: [14, 14], L: .55, n: 1, w: .27, kind: "placket" }, { a: K1(52, 240, 118, 226, 190, 218, 262, 212), d: [38, 10], L: .7, n: 6, w: .29, red: 3, torn: .4 }, { a: K1(108, 180, 164, 138, 238, 116, 314, 124, 362, 154, 388, 200), d: [60, 50], L: .78, n: 7, w: .27, torn: .25 }] },
  tiptoe: { neck: K2(395, 276, 402, 240, 412, 212, 398, 190, 368, 178, 340, 184), ridge: K2(252, 142, 282, 126, 318, 116, 352, 113, 388, 124, 418, 146, 442, 176), under: K2(460, 205, 420, 140, 350, 112, 280, 122, 190, 175, 110, 260, 50, 370, 10, 480, 10, 640, 50, 780, 130, 760, 150, 640, 160, 540, 230, 420, 300, 330, 330, 210, 380, 180),
    sack: [K2(225, 98)[0], .46, 14], legs: [{ J: K2(110, 700, 158, 790, 86, 884), dir: 1, step: 0 }, { J: K2(140, 690, 178, 790, 124, 968), dir: 1, step: 1 }], arms: { L: { J: K2(228, 310, 150, 470, 104, 572, 316, 508), hand: ["finger", K2(384, 442)[0], -128], front: 1.9 }, R: { J: K2(430, 205, 470, 258, 556, 214, 626, 376, 556, 398), hand: ["grip", K2(545, 480)[0], 4], front: 2.4, far: true, holds: "lantern" } }, lantern: ["R", .62],
    rows: [{ a: K2(28, 620, 80, 645, 140, 620), d: [2, -10], L: .85, n: 6, w: .26, dk: .34 }, { a: K2(20, 510, 80, 530, 150, 510), d: [6, -8], L: .84, n: 6, w: .28, dk: .22 }, { a: K2(45, 400, 100, 415, 170, 400), d: [12, -6], L: .8, n: 6, w: .29, dk: .12, put: "armL" }, { a: K2(82, 300, 150, 310, 220, 300), d: [20, 0], L: .74, n: 5, w: .32, dk: .05 }, { a: K2(250, 215, 290, 220, 335, 200), d: [6, -4], L: .62, n: 4, w: .24, dk: .22 }, { a: K2(140, 222, 200, 212, 262, 208), d: [34, 12], L: .78, n: 5, w: .33, red: 1, kindAt: 2, torn: .5 }, { a: K2(222, 164, 280, 134, 350, 128, 405, 150, 432, 186), d: [58, 36], L: .82, n: 7, w: .31, torn: .25 }] },
  reachClock: { neck: H(-.06, .24, -.1, .62, -.34, 1.0, -.72, 1.26, -1.1, 1.34), ridge: H(-2.2, 1.25, -1.8, 1.06, -1.35, 1.0, -.9, 1.1, -.5, 1.34, -.2, 1.62), under: H(-2.4, 1.2, -1.3, 1.02, -.5, 1.36, 0, 1.9, .2, 2.8, .1, 3.8, -2.4, 3.8), yaw: 28, pitch: -6, arms: { R: { J: H(-.2, 2.0, .72, 2.35, .5, 1.2, .98, .5, .86, .02), hand: ["push", [.88, -.72], 178], front: 1 }, L: { J: H(-1.2, 1.5, -1.05, .15, -.62, -.95, .0, -1.12), hand: ["push", [.7, -1.32], -98], front: 1.5, far: true } }, rows: [{ a: H(-1.7, 2.5, -.7, 2.6, .0, 2.6), d: [4, -8], L: 1.1, n: 7, w: .32, dk: .3 }, { a: H(-1.8, 1.95, -.8, 2.0, -.05, 2.15), d: [8, -10], L: .9, n: 7, w: .33, dk: .12 }, { a: H(-1.9, 1.5, -.9, 1.5, -.25, 1.72), d: [20, -14], L: .75, n: 6, w: .34, red: 3 }, { a: H(-2.1, 1.28, -1.35, 1.08, -.8, 1.16, -.35, 1.46), d: [30, -30], L: .62, n: 7, w: .33, torn: .3 }] },
  tug: { neck: KF(337, 208, 345, 172, 364, 138, 366, 108, 346, 90), neckBefore: 2, ridge: FRONTRIDGE, under: FRONTUNDER, legs: [], arms: { L: { J: [...FARML.slice(0, 3), [-.86, .86], [-.45, 1.2]], hand: ["fist", [-.2, 1.42], -44], front: 1.5 }, R: { J: [...FARMR.slice(0, 3), [.86, .8], [.45, 1.12]], hand: ["fist", [.2, 1.36], 44], front: 1.5 } }, sackAt: [[0, 2.5], 1.05, 0], rows: FRONTROWS },
  above: { neck: KF(337, 208, 345, 172, 364, 138, 366, 108, 346, 90), neckBefore: 2, ridge: FRONTRIDGE, under: FRONTUNDER, arms: { L: { J: FARML, hand: ["brace", KF(88, 490)[0], 0], front: 1.5 }, R: { J: FARMR, hand: ["brace", KF(586, 490)[0], 0], front: 1.5 } }, sack: [KF(490, 95)[0], .5, 24], rows: FRONTROWS },
};
// the same hunched back again: at the window, crouched beside the bed (then the head whips round), going off with the sack (mirrored)
const TT = POSES.tiptoe, mrow = (r) => ({ ...r, a: mir(r.a), d: r.d.map((v) => -v), put: r.put === "armL" ? "armR" : r.put });
POSES.atWindow = { neck: TT.neck, ridge: TT.ridge, under: TT.under, rows: TT.rows, legs: TT.legs, sack: TT.sack, yaw: 152, arms: { L: { J: H(...K2(228, 310, 150, 470).flat(), -1.42, 1.2, -1.02, 1.72), hand: ["spread", [-.98, 2.5], 0], front: 1.6 }, R: { J: H(...K2(430, 205).flat(), .74, -.62, 1.42, .1, 1.24, -.86), hand: ["finger", [1.08, -1.72], 176], front: 2.4, far: true } } };
POSES.sit = { neck: TT.neck, ridge: TT.ridge, under: TT.under, rows: TT.rows, squash: [1.12, .84], sack: [[-.86, -1.12], .56, -10], yaw: 164, legs: [{ J: H(-1.05, 1.5, 1.04, -.02, 1.16, 1.85), dir: 1 }, { J: H(-1.15, 1.7, .62, .3, .74, 1.98), dir: 1 }], arms: { L: { J: H(...K2(228, 310).flat(), -1.62, .5, -1.0, 1.05, -1.18, 1.5), hand: ["brace", [-1.12, 1.98], 0], front: 1.6 }, R: { J: H(...K2(430, 205).flat(), .72, -1.0, 1.72, -.5, 1.4, .35), hand: ["brace", [1.6, .92], -14], front: 2.4, far: true } } };
POSES.carry = { neck: mir(TT.neck), ridge: mir(TT.ridge).reverse(), under: mir(TT.under), rows: TT.rows.map(mrow), sack: [[1.3, 1.5], 1.06, -16], sackFront: "all", yaw: -118, legs: TT.legs.map((l) => ({ ...l, J: mir(l.J), dir: -1 })), arms: { R: { J: H(...mir(K2(228, 310)).flat(), 1.75, -.18, 1.62, .62), hand: ["fist", [1.06, .42], 112], front: .9 }, L: { J: H(...mir(K2(430, 205)).flat(), -.76, -1.02, -1.42, .1, -1.05, .82), hand: ["spread", [-1.18, 1.6], 8], front: 2.4, far: true } } };
const legsOf = (D, B, k, st) => (D.legs ?? []).map((l) => { const s = st.step ?? 0, u = l.step == null ? 0 : Math.sin(clamp(s * 2 - l.step) * PI), J = l.J.map((p, i) => add(p, [.1 * u * i, -.17 * u * i * (i === 2 ? 1 : .8)])); return { J: J.map(B), dir: l.dir }; });
const limb = (J, w0, w1, k, knob) => { const c = corner(J, .17 * k), t0 = tube(c, () => 1), L = J.map((p) => { let b = 0, m = 1e9; for (let i = 0; i <= 80; i++) { const d = dist(t0.at(i / 80), p); if (d < m) { m = d; b = i / 80; } } return b; }), E = L.slice(1, -1); return Object.assign(tube(c, (s) => k * (lerp(w0, w1, s) - .022 * Math.sin(s * PI) + E.reduce((q, e) => q + knob * Math.exp(-(((s - e) * t0.T / k / .11) ** 2)), 0))), { stops: L }); };
function limbSvg(t, k, s0, { rim, light, dark, lw, bone0 }) {
  const m = t.at(.6), wm = warmAt(light, m, k, 2.4), bone = mix(mix(bone0 ?? M.bone, M.boneD, dark ? .22 : 0), E.lampRim, wm * .5), sd = rim === "left" ? 1 : -1, side = (o, a, b) => soft(t.side(o, a, b), false);
  // the dark side follows the light: per limb the lower / right edge
  const n = 7, segs = t.stops ? [...t.stops.filter((s) => s > s0 + .02 && s < .98), 1] : [1]; let a = s0, sh = ""; for (const b of segs) { const u = (a + b) / 2, L = t.at(u, -1), R = t.at(u, 1), v = [R[0] - L[0], R[1] - L[1]], lx = light ? light.from[0] - m[0] : -sd * 1, ly = light ? light.from[1] - m[1] : 1, q = (v[0] * lx + v[1] * ly * .5) > 0 ? -1 : 1; sh += fillP(t.sliver(q * .12, q, Math.max(s0, a - .02), Math.min(1, b + .02), 7), mix(M.boneS, M.boneD, dark ? .5 : .15)) + line(side(-q * .62, lerp(a, b, .2), lerp(a, b, .7)), wm > .15 ? E.lampRim : M.boneL, k * .0095, .7) + (rim ? line(side(q * .74, lerp(a, b, .12), lerp(a, b, .9)), E.moonRim, Math.max(1.8, k * .0095), .8) : ""); a = b; }
  let cr = ""; if (k > 180) for (const s of [.22, .47, .71, .86]) if (s > s0) cr += line(poly([t.at(s, -.5), t.at(s + .015, -.1), t.at(s + .006, .2), t.at(s + .03, .5)], false), M.crack, k * .0055, .8);
  const rl = (d, w) => line(d, INK, w).replace('linecap="round"', `linecap="${s0 ? "butt" : "round"}"`);
  return rl(side(-1, s0, 1), lw * 2) + rl(side(1, s0, 1), lw * 2) + rl(side(1, s0, 1), lw * 1.5).replace("<path", `<path transform="translate(${f(lw * .25)} ${f(lw * .4)})"`) + fillP(t.d(s0, 1, true, s0 === 0), bone) + sh + cr;
}
export function sandBody(pose, st) {
  const D = POSES[pose]; if (!D) throw new Error(`sandBody: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`);
  const k = st.k, O = st.base ?? [st.x, st.y], t = st.t ?? 0, seed = st.seed ?? 1, sw = st.sway ?? 0, sq = D.squash ?? [1, 1], pull = pose === "tug" ? clamp(st.pull ?? 0) : 0, pl = [0, -.24 * pull], light = st.light, rim = st.rim ?? "right", lw = lwOf(k) * .85;
  const B = (p) => [O[0] + (p[0] + pl[0]) * k, O[1] + (p[1] + pl[1]) * k], BS = (p) => B([p[0] * sq[0], p[1] * sq[1]]), at = {}, cl = coatCloth(k);
  const spin = pose === "sit" ? clamp(st.spin ?? 0) : 0, hx = st.x + pl[0] * k, hy = st.y + pl[1] * k, headO = { yaw: (D.yaw ?? 0) - (spin ? 172 * spin : 0), pitch: (D.pitch ?? 0) * (1 - spin), ...(st.head ?? {}), x: hx, y: hy, k, t, seed, light: st.head?.light ?? light, rim, neck: false }, HD = sandHead(headO); at.head = HD.at;
  // neck: its far end stays in the coat, its near end goes with the head
  const nb = D.neck.map(BS), nq = [headO.x - O[0] - pl[0] * k, headO.y - O[1] - pl[1] * k], rl = (headO.roll ?? 0) * D2R, n0 = [(D.neck[0][0]) * sq[0] * k, (D.neck[0][1]) * sq[1] * k], r0 = rot(n0, rl), first = [headO.x + r0[0], headO.y + r0[1]];
  const np = nb.map((p, i) => i === 0 ? first : add(p, mid([0, 0], add(add(nq, r0), n0, -1), (1 - i / (nb.length - 1)) ** 1.6))), topI = mid(first, [headO.x, headO.y], .3);
  const collar = (() => { const e = np[np.length - 1], q = np[np.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]) / D2R, id = SM.uid("co"); return `<g transform="translate(${P(e)}) rotate(${f(a)})"><path id="${id}" d="M${f(-.02 * k)},${f(-.2 * k)}Q${f(.17 * k)},${f(-.17 * k)} ${f(.16 * k)},0Q${f(.17 * k)},${f(.16 * k)} ${f(-.03 * k)},${f(.21 * k)}L${f(-.1 * k)},${f(.1 * k)}L${f(-.05 * k)},${f(.02 * k)}L${f(-.11 * k)},${f(-.08 * k)}Z" fill="${M.coatDD}" stroke="${INK}" stroke-width="${f(lw)}" stroke-linejoin="round"/></g>`; })();
  const neckS = collar + sandNeck([topI, ...np], { k, w0: .165, w1: .25, rim, light, seed: seed + 2 });
  // arms: the wrist goes where the hand touches; the elbows give a little and stay on their side
  const arm = (side) => { const A = D.arms[side], u = st.hands?.[side] ?? {}, sway = 0, hp = u.pose ?? A.hand[0], tgt = u.at ?? B(add(A.hand[1], [0, pose === "tug" ? -.0 : 0])), J0 = A.J.map((p, i) => i ? B(p) : BS(p));
    const pre = J0[J0.length - 1], v = add(tgt, pre, -1), ang = u.ang ?? (u.at && hp !== A.hand[0] ? Math.atan2(-v[0], v[1]) / D2R : A.hand[2]), ho = { ang, k: k * (st.handK ?? 1.12), side, light, rim, owner: `sandman.${side}`, holds: u.holds ?? A.holds, touch: u.touch };
    const h = sandHand(hp, { ...ho, at: tgt, tipsAt: u.tipsAt }), W = h.at.wrist, dl = add(W, pre, -1), N = J0.length - 1, J = J0.map((p, i) => i === N ? W : add(p, dl, (i / N) ** 1.7)), tb = limb(J, .15, .12, k, .036);
    logArm({ owner: `sandman.${side}`, shoulder: J[0], elbow: J[Math.ceil(N / 2)], wrist: W, k: 1, headH: k, headW: .64 * k, handLen: .7 * k, sleeveW: .16 * k, cuff: W, glove: W, side: true, creature: true, holding: !!ho.holds });
    const pj = add(W, rot([0, 1], ang * D2R), .07 * k), c0 = tb.at(.9), pc = tube(corner([c0, W, pj], .08 * k), (s) => k * .108), lit = warmAt(light, W, k, 2.5), seal = fillP(pc.d(0, 1, true, false), mix(mix(M.bone, M.boneD, 0), E.lampRim, lit * .5));
    const hs = h.under + h.over + seal, draw = (s0) => limbSvg(tb, k, s0, { rim, light, dark: A.far, lw }), sF = tb.stops[Math.floor(A.front)] + (A.front % 1) * ((tb.stops[Math.floor(A.front) + 1] ?? 1) - tb.stops[Math.floor(A.front)]);
    at[`hand${side}`] = h.at; return { back: draw(0) + hs, front: draw(clamp(sF, .02, .96)), under: h.under, over: h.over + seal, far: A.far, hand: h, J }; };
  const AL = D.arms.L ? arm("L") : null, AR = D.arms.R ? arm("R") : null;
  // sack and lantern
  let sackS = ""; const sd = D.sack ?? null; if (sd && st.sack !== false) { const c = BS(sd[0]), r = sd[1] * k, bob = Math.sin(t * .8) * .6 + sw * 4; at.sackAt = { x: c[0], y: c[1], r, rot: sd[2] + bob }; const S = typeof st.sack === "function" ? st.sack(at.sackAt) : simpleSack({ ...at.sackAt, t, hole: st.hole ? [-.2, .05] : null }); sackS = S.svg ?? S; at.hole = S.at?.hole ?? c; } else if (D.sackAt) { const c = B(D.sackAt[0]); at.sackAt = { x: c[0], y: c[1] - pl[1] * k * .7, r: D.sackAt[1] * k, rot: 0 }; at.hole = c; if (st.sack === true) sackS = simpleSack({ ...at.sackAt, t }).svg; }
  let lanS = "", strapS = ""; if (D.lantern && st.lantern !== false) { const hand = typeof D.lantern[0] === "string", p = hand ? at[`hand${D.lantern[0]}`].grip : B(D.lantern[0]), kk = D.lantern[1] * k, l = roomLantern({ x: p[0], y: p[1] - (hand ? kk * .08 : 0), k: kk, swing: (st.swing ?? 0) + Math.sin(t * 1.1) * .8, lit: st.lit ?? 1, t }); lanS = l.svg; at.lanternAt = l.at; }
  if (D.strap && st.lantern !== false) { const c = curve(D.strap.map(B), 8), tb = tube(c, () => .085 * k), e = c[8]; strapS = `<path d="${tb.d(0, 1, false)}" fill="${M.strap}" stroke="${INK}" stroke-width="${f(lw)}"/>` + line(soft(tb.side(.62), false), mix(M.strap, INK, .4), k * .008, .9) + line(soft(tb.side(-.55), false), M.sackL, k * .006, .8); const b = tb.at(.72), q = rot([1, 0], .7), bx = (u, v) => add(b, [q[0] * u - q[1] * v, q[1] * u + q[0] * v], k); strapS += `<path d="${poly([bx(-.07, -.07), bx(.07, -.07), bx(.07, .07), bx(-.07, .07)])}" fill="none" stroke="${INK}" stroke-width="${f(k * .045)}" stroke-linejoin="round"/><path d="${poly([bx(-.07, -.07), bx(.07, -.07), bx(.07, .07), bx(-.07, .07)])}" fill="none" stroke="${E.brass}" stroke-width="${f(k * .025)}" stroke-linejoin="round"/>`; void e; }
  // legs, underlay, ribs, coat rows
  let legs = ""; for (const l of legsOf(D, BS, k, st)) { const tb = limb(l.J, .15, .1, k, .04), a = l.J[2]; legs += limbSvg(tb, k, 0, { rim, light, dark: true, lw, bone0: mix(M.bone, M.boneS, .3) }) + shoe([a[0], a[1] + .04 * k], { k, dir: l.dir }); logLeg({ owner: "sandman.leg", fig: "sandman", hip: l.J[0], knee: l.J[1], ankle: a, heel: add(a, [-l.dir * .12 * k, .15 * k]), toe: add(a, [l.dir * .38 * k, .15 * k]), k: 1, headH: k, fwd: [l.dir, 0], creature: true, pelvis: l.J[0] }); }
  const under = `<path d="${soft(D.under.map(BS))}" fill="${M.coatDD}" stroke="${INK}" stroke-width="${f(lw * 1.4)}"/>`; let coat = "", hem = "", ri = 0; const nR = D.rows.length;
  for (const r of D.rows) { if (ri === nR - (D.neckBefore ?? 0)) coat += neckS; const pts = r.a.map(BS), c = tube(curve(pts, 12), () => 1), low = 1 - ri / nR, order = [...Array(r.n).keys()]; if (ri % 2) order.reverse();
    for (const i of order) { const u = r.n === 1 ? .5 : i / (r.n - 1), s = seed * 37 + ri * 101 + i * 13, a = c.at(u), L = r.L * sq[1] * k * (1 + jit(s, .13)), wave = Math.sin(t * 1.15 - (ri * .55 - i * .21)) * (1.1 * low + .25) + sw * (13 * low + 3), ang = lerp(r.d[0], r.d[1], u) + jit(s + 1, 3.2) + wave, tip = add(a, rot([0, L], ang * D2R)), wm = warmAt(light, mid(a, tip), k, 2.1);
      coat += strip(cl, { a, ang, L, w: r.w * sq[0] * k * (1 + jit(s + 2, .1)), bend: -(ang * .0022 + wave * .008) * -L * .55 * (Math.abs(ang) > 20 ? 1.4 : 1), seed: s, k, torn: r.torn ?? 1, warm: wm, deep: clamp((r.dk ?? 0) + (a[0] < O[0] - 1.35 * k && light ? .08 : 0)), cloth: r.red === i ? "red" : undefined, kind: r.kind ?? (r.kindAt === i ? "placket" : undefined), rim: i === 0 && rim === "left" ? -1 : i === r.n - 1 && rim === "right" && ri > nR - 3 ? 1 : 0 });
      if (ri < 3 && i % 3 === ri % 3 && (st.hemSand ?? 1) > 0) hem += sandStream({ from: [tip[0], tip[1] - .03 * k], to: tip[1] + k * (.2 + .5 * hash(s + 8)), t: t * .8 + hash(s), amt: st.hemSand ?? 1, seed: s, w: .011 * k, land: false }); }
    if (r.put === "armL" && AL) coat += AL.back; if (r.put === "armR" && AR) coat += AR.back; if (r.put === "strap") coat += strapS; ri++; }
  const armsIn = D.rows.some((r) => r.put === "armR"); if (AL && !D.rows.some((r) => r.put === "armL") && !AL.far) coat = AL.back + coat; if (AR && !armsIn && !AR.far) coat = AR.back + coat;
  if ((D.neckBefore ?? 0) === 0) coat += neckS;
  const ridgeS = D.ridge ? ridge(D.ridge.map(BS), { k, rim, light }) : "", farA = [AL, AR].filter((a) => a?.far).map((a) => a.back).join("");
  const sF = D.sackFront, lanH = D.lantern && typeof D.lantern[0] === "string";
  const back = cl.defs + (sF ? "" : pose === "tug" ? "" : sackS) + farA + legs + ridgeS + under + coat + HD.back + (D.strap ? lanS : "") + hem;
  const F = (a, s) => !a ? "" : lanH && s === D.lantern[0] ? a.front + a.under + lanS + a.over : a.front + a.under + a.over;
  return { back, mid: HD.front, front: (sF === "all" ? sackS : "") + (pose === "tug" ? sackS : "") + F(AR, "R") + F(AL, "L"), at };
}
// ---------------------------------------------------------------- his shadow: the same bones as one flat shape
export function shadowOf(pose, st, { dx = 0, dy = 0, sx = 1, sy = 1, skew = 0, a = .55, col } = {}) {
  const D = POSES[pose], k = st.k, O = st.base ?? [st.x, st.y], B = (p) => [O[0] + p[0] * k, O[1] + p[1] * k]; let s = `<path d="${soft(D.under.map(B))}"/><ellipse cx="${f(st.x)}" cy="${f(st.y)}" rx="${f(.33 * k)}" ry="${f(.5 * k)}"/>`, l = "";
  const stroke = (pts, w) => { l += `<path d="${soft(corner(pts, .17 * k), false)}" stroke-width="${f(w * k)}"/>`; }; stroke(D.neck.map(B), .2); for (const S of ["L", "R"]) { const A = D.arms[S]; if (!A) continue; const tg = st.hands?.[S]?.at ?? B(A.hand[1]); stroke([...A.J.map(B), tg], .14); for (const q of [-.16, 0, .16]) l += `<path d="M${P(A.J.map(B).at(-1))}L${P(add(tg, [q * k, .06 * k]))}" stroke-width="${f(.07 * k)}"/>`; } for (const L of legsOf(D, B, k, st)) stroke(L.J, .14);
  const rs = D.rows[0], c = tube(curve(rs.a.map(B), 12), () => 1); for (let i = 0; i < rs.n; i++) { const p = c.at(i / (rs.n - 1)); s += `<path d="${poly([[p[0] - .16 * k, p[1]], [p[0] + .16 * k, p[1]], [p[0], p[1] + rs.L * k * (1 + jit(i, .14))]])}"/>`; }
  const c0 = B([0, 1]); return `<g opacity="${a}" fill="${col ?? M.dark}" stroke="${col ?? M.dark}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${f(c0[0] + dx)} ${f(c0[1] + dy)}) skewX(${skew}) scale(${sx} ${sy}) translate(${f(-c0[0])} ${f(-c0[1])})"><g stroke="none">${s}</g><g fill="none">${l}</g></g>`;
}
