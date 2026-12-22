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
  return { at, side, T, w, S, d: (s0 = 0, s1 = 1, c1 = true, c0 = false) => soft([...side(-1, s0, s1), ...(c1 ? cap(s1, 1) : []), ...side(1, s0, s1).reverse(), ...(c0 ? cap(s0, -1).reverse() : [])]), band: (o0, o1, s0, s1) => soft([...side(o0, s0, s1), ...side(o1, s0, s1).reverse()]) };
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
  const deco = (t) => fillP(t.band(sg * .25, sg * 1, .3, .98), shade) + fillP(t.d(.52, 1), sootM) + fillP(t.d(.7, 1), M.soot) + (o.rim ? line(soft(t.side(-sg * .72, .3, .93), false), E.moonRim, Math.max(1.6, .009 * k), .75) : line(soft(t.side(-sg * .5, .26, .56), false), M.boneL, Math.max(1.4, .008 * k), .7));
  const palmD = pt.d(0, 1, true), palmDeco = fillP(pt.band(sg * .45, sg * 1, .0, .8), shade);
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
