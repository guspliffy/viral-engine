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
  if (cp < .3) { const w = ss(.3, -.3, cp), nb = Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return S(PI + u * 1.75, .66 - .1 * Math.abs(u) ** 1.6); }), low = VS.map((v, i) => i).filter((i) => VS[i] > .52); sk += `<g opacity="${f(w * 10) / 10}">` + fillP(poly([...nb, ...low.map((i) => (sp >= 0 ? eL : eL)[i]), ...low.slice().reverse().map((i) => eR[i])]), mix(shade, M.boneD, .35)) + line(soft(nb, false), INK, lw * .5) + [-.5, -.16, .2, .55].map((u) => line(soft([S(PI + u, .67), S(PI + u * .8, .76), S(PI + u * .5, .9)], false), M.boneD, k * .008)).join("") + "</g>"; }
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
    sk += fillP(RP(ring(.021)), dk ? mix(M.hole, M.boneD, .75) : M.holeR) + fillP(RP(ring(.012, .006)), dk ? mix(M.boneD, M.boneS, .4 + .3 * gold) : la ? mix(M.boneS, E.halo, .3 + .3 * la) : M.boneS) + fillP(RP(ring(0, -.003)), M.hole);
    if (det > 1) for (const [a, l] of [[.55, .034], [2.2, .042], [4.0, .03]]) { const q = (r, d) => Fp([c + Math.cos(a + d) * r, vh[i] + Math.sin(a + d) * r]); sk += fillP(poly([q(.115, -.09), q(.123 + l, jit(a, .1)), q(.115, .09)]), M.hole); } });
  // --- nose: thin, broken off, one hard side
  if (cp > -.1) { const nv = -.05 * J, N3 = (x, v, e) => Fp([x, v + nv], e), s = shR; const R0 = [N3(s * .008, .53, .004), N3(s * .012, .6, .022), N3(s * .006, .68, .046), N3(-s * .004, .735, .052)], base = [N3(s * .02, .755, .02), N3(s * .052, .73, .0), N3(s * .04, .66, .0), N3(s * .03, .56, 0)];
    sk += fillP(soft([...R0, ...base]), mix(dark, M.hole, .35)) + line(soft(R0.concat([base[0]]), false), INK, lw * .55) + line(soft([N3(-s * .052, .7, 0), N3(-s * .04, .735, .006), N3(-s * .012, .752, .03), base[0]], false), INK, lw * .5) + fillP(soft([N3(-s * .034, .732, .01), N3(-s * .02, .712, .03), N3(-s * .012, .735, .03), N3(-s * .02, .748, .02)]), M.hole) + (la ? line(soft([N3(-s * .008, .6, .02), N3(-s * .012, .68, .04), N3(-s * .02, .72, .04)], false), warm, lw * .4, .9) : ""); }
  // --- the mouth: a slit that runs too far; with a borrowed voice one tall black hole
  let mouthC = Fp([0, .8]);
  if (cp > -.3) { const fc = lerp(1.0, .5, Jo), sm = (x) => { const r = x / .3; return .802 - lerp(.09, .262, SMI) * Math.abs(r) ** 1.75 * (x < 0 ? 1.04 : .95) + .006 * Math.sin(x * 34 + 1); }, XL = -.288, XR = .28, n1 = 26;
    const up = [], lo = []; for (let i = 0; i <= n1; i++) { const u = i / n1, x = lerp(XL, XR, u), e = Math.sin(u * PI) ** .5, th = .0135 * e * (1 + .35 * Math.sin(u * 9 + .6) * .6) + .0015; up.push([x, sm(x) - th * .6]); lo.push([x, sm(x) + th]); }
    const tick = (x, l, w) => { const v = sm(x), a = Math.atan2((sm(x + .01) - sm(x - .01)), .02), q = (d, j) => Fp([x - Math.sin(a) * d + j, v + Math.cos(a) * d]); return line(poly([q(-l, .003), q(0, 0), q(l * .8, -.004)], false), mix(M.crack, INK, .45), w, .95); };
    sk += fillP(soft([...up.map((p) => Fp(add(p, [0, .012]))), ...lo.map((p) => Fp(add(p, [0, .02]))).reverse()]), la ? mix(warm, M.boneL, .3) : M.boneL, .7) + `<path d="${soft([...up.map((p) => Fp(p)), ...lo.map((p) => Fp(p)).reverse()])}" fill="${M.hole}" stroke="${INK}" stroke-width="${f(lw * .22)}"/>`;
    for (const s of [-1, 1]) { const c = s < 0 ? XL : XR, v = sm(c); for (const [dx, dv] of [[.004, -.05], [-.03, -.045], [-.055, -.01], [.0, .035], [-.02, .05]].slice(0, det > 1 ? 5 : 2)) sk += line(poly([Fp([c, v]), Fp([c + s * dx * .5 + .004, v + dv * .55]), Fp([c + s * dx, v + dv])], false), INK, k * .006); }
    if (det) [-.24, -.2, -.17, -.115, -.07, -.02, .03, .085, .13, .175, .22].forEach((x, i) => { if (Jo < .3 || Math.abs(x) > .17) sk += tick(x, .013 + .022 * hash(i * 3 + 1), k * .005); });
    if (J > .012) { const yT = (x) => lerp(sm(x) - .008, .735 + .075 * (x / .16) ** 2, Jo), hw = lerp(.25, .168, Jo), yB = lerp(sm(0) + .012, .915 + J * DROP, ss(0, .3, J)), yc = yT(hw), top = [], bot = [];
      const at2 = (x, y) => { const v = vOf(y), R = prof(v)[0]; return S(Math.asin(clamp(x / (R || .01), -.99, .99)), v, 0, y); };
      for (let i = 0; i <= 12; i++) { const x = lerp(-hw, hw, i / 12); top.push(at2(x, yT(x))); }
      for (let i = 1; i < 16; i++) { const a = i / 16 * PI, yn = Math.sin(a) ** .72, x = Math.cos(a) * lerp(hw, .088, yn * Jo) * (i % 2 ? 1 : .985); bot.push(at2(x, lerp(yc, yB, yn))); }
      const hp = [...top, ...bot], hd2 = soft(hp), mid2 = SM.uid("m"), g = (r) => soft([...top.map((p) => add(p, rot([0, -r * k], rl))), ...bot.map((p, i) => add(p, rot([Math.cos((i + 1) / 16 * PI) * r * k, r * k * .5], rl)))]);
      sk += fillP(g(.034), shade) + fillP(g(.018), la ? mix(warm, M.boneL, .2) : mix(bone, M.boneL, .5), .9) + `<path d="${hd2}" fill="${M.hole}" stroke="${INK}" stroke-width="${f(lw * .6)}"/><clipPath id="${mid2}"><path d="${hd2}"/></clipPath>`;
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
  const body = `<clipPath id="${hid}"><path d="${hd}"/></clipPath><path d="${hd}" fill="${bone}"/>${clip(sk)}${SM.ink(hd, lw * .92, seed, k / 100)}`;
  // --- sand out of both hollows, always straight down
  let sand = ""; const amt = o.sand ?? 1; if (amt > .01 && cp > -.05) holes.forEach((c, i) => { if (Math.abs(ph(hc[i], .47) + psi) > 1.35) return; const s0 = [c[0] + jit(i + 5, .01 * k), c[1] + .07 * k * Math.abs(Math.cos(rl))]; sand += sandStream({ from: s0, to: o.sandTo ?? o.y + 1.45 * k, t: t + i * .37, amt, seed: seed + i * 11, w: .026 * k, spread: .07 * k, land: o.sandTo != null }); });
  const top = pr3(0, -.1, .1), nk = o.neck ?? "up", NP = Array.isArray(nk) ? [top, ...nk] : nk === "down" ? [pr3(0, -.12, .5), add([o.x, o.y], rot([-.05 * k, .75 * k], rl * .4)), [o.x - .12 * k, o.y + 1.15 * k], [o.x - .05 * k, o.y + 1.7 * k]] : [top, add(top, [-.02 * k, -.35 * k]), add(top, [.1 * k, -.8 * k]), add(top, [.3 * k, -1.35 * k])];
  const neck = nk === false ? "" : sandNeck(NP, { k, rim, light, seed });
  logHead({ owner: "sandman", head: [o.x, o.y], rot: o.roll ?? 0, headH: k, headW: .64 * k, jaw: top, neckTop: top, neckBase: NP[1], k: 1, view: Math.abs(yaw) < 60 ? "front" : Math.abs(yaw) < 120 ? "side" : "back", hidden: nk === false });
  return { back: neck + E1[0] + E2[0], front: body + E1[1] + E2[1] + sand, at: { crown: pr3(0, 0, 0), chin: pr3(0, .215, yv(1)), mouth: mouthC, holeL: holes[0] ?? T([-.15, -.04]), holeR: holes[1] ?? T([.15, -.04]), neckTop: top } };
}
