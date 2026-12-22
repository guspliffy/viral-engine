// La Sayona: THE GIRL'S BODIES + THE STRIPED BLANKET (A3). Internal part of say-girl.mjs: scenes import from say-girl.mjs only (its header is the usage).
// Every pose is typed in hh from the CENTRE OF HER HEAD (x right, y down; chin .5, neck .62, shoulders .84), measured off I4, I7 and I9.
import * as SY from "../../legend-say-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { arm, hand, wristFor } from "./say-hands.mjs";
import { doll, HEADH } from "./say-doll.mjs";
import { curve, fillP, line, inkP, stroke, brush, R1 } from "./say-girl-head.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SY, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a));
const L2 = (a, b, u) => a.map((v, i) => Array.isArray(v) ? L2(v, b[i], u) : typeof v === "number" && typeof b[i] === "number" ? lerp(v, b[i], u) : v);
const tri = (a, b, c, u) => u < .5 ? L2(a, b, ease(u * 2)) : L2(b, c, ease(u * 2 - 1));

// ---------- pyjama cloth: one star tile, hung on each piece in its own frame (unit 1/100 hh)
const starD = (x, y, r, a) => { let d = ""; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r * (1 + .08 * (hash(x + i) - .5)), b = a + i * Math.PI / 5; d += `${i ? "L" : "M"}${R1(x + Math.sin(b) * q)} ${R1(y - Math.cos(b) * q)}`; } return d + "Z"; };
const STARS = [[13, 13, 6.4, .1], [38, 25, 5.6, -.25], [14, 41, 6, .3], [40, 54, 6.6, -.05], [63, 9, 5.8, .22], [64, 40, 6.2, -.2], [88, 24, 6.4, .05], [89, 55, 5.6, .3]].map(([x, y, r, a]) => starD(x, y, r, a)).join("");
function starCloth(k) {   // -> { defs, on(x, y, deg) -> "url(#id)" }
  const base = uid("st"); let defs = `<pattern id="${base}" width="100" height="66" patternUnits="userSpaceOnUse"><path d="${STARS}" fill="${M.star}" stroke="${M.star}" stroke-width="1.6" stroke-linejoin="round"/></pattern>`;
  return { get defs() { return `<defs>${defs}</defs>`; }, on: (x, y, a = 0, id = uid("sp")) => { defs += `<pattern id="${id}" href="#${base}" patternTransform="translate(${R1(x)} ${R1(y)}) rotate(${R1(a)}) scale(${(k / 100).toFixed(3)})"/>`; return `url(#${id})`; } };
}

// ---------- woven cloth: a net of points; the stripes, the wool and the folds all run in the cloth's own directions
// rows = lines along the stripes (all with the same number of points), first row = the edge we see
const cm = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
const cat = (L, u) => { const n = L.length - 1, v = clamp(u) * n, i = Math.min(n - 1, Math.floor(v)), g = (j) => j < 0 ? L[0].map((q, m) => 2 * q - L[1][m]) : j > n ? L[n].map((q, m) => 2 * q - L[n - 1][m]) : L[j]; return [0, 1].map((m) => cm(g(i - 1)[m], g(i)[m], g(i + 1)[m], g(i + 2)[m], v - i)); };
export const STRIPES = [["A", 1], ["B", .55], ["C", .9], ["A", 1.05], ["B", .6]];
export function weave(rows, o) {   // o: k, from (which stripe first), widths (stripe units over the whole cloth), folds [[u, v0, v1, w, side]], lw, open (true = no ink on the last row), dark (shade poly in u, v)
  const k = o.k, S = (u, v) => cat(rows.map((r) => cat(r, u)), v), C = { A: M.blanA, B: M.blanB, C: M.blanC }, total = o.widths ?? 8, id = uid("bl"), nu = 9, lw = o.lw ?? Math.max(3.5, .0225 * k);
  const rowAt = (v) => Array.from({ length: nu }, (_, i) => S(i / (nu - 1), v)), colAt = (u, n = 7) => Array.from({ length: n }, (_, i) => S(u, i / (n - 1)));
  const top = rowAt(0), right = colAt(1), bot = rowAt(1), left = colAt(0), out = curve([...top.map((p, i) => i === 0 || i === nu - 1 ? [...p, 1] : p), ...right.slice(1, -1), ...bot.map((p, i) => i === 0 || i === nu - 1 ? [...p, 1] : p).reverse(), ...left.slice(1, -1).reverse()]);
  let s = `<clipPath id="${id}"><path d="${out}"/></clipPath>` + fillP(out, M.blanA) + `<g clip-path="url(#${id})">`, v = -(o.shift ?? 0) / total, i = o.from ?? 0;
  while (v < 1) { const [c, w] = STRIPES[i % 5], v1 = v + w / total; if (c !== "A" && v1 > 0) { const a = rowAt(clamp(v)), b = rowAt(clamp(v1)); s += fillP(curve([...a.map((p, j) => j === 0 || j === nu - 1 ? [...p, 1] : p), ...b.map((p, j) => j === 0 || j === nu - 1 ? [...p, 1] : p).reverse()]), C[c]); } v = v1; i++; }
  // the wool: short strokes across the stripes
  let f = "", g = ""; const N = o.wool ?? 90; for (let j = 0; j < N; j++) { const u = hash(j * 1.7 + 3), v0 = hash(j * 2.9 + 1), a = S(u, v0), q0 = S(u, Math.min(1, v0 + .03)), l = Math.min(.12, .03 * (.07 + .07 * hash(j * 4.1)) * k / (Math.hypot(q0[0] - a[0], q0[1] - a[1]) || 1)), b = S(u + .012 * (hash(j) - .5), Math.min(1, v0 + l)), d = `M${R1(a[0])} ${R1(a[1])}L${R1(b[0])} ${R1(b[1])}`; if (j % 3) f += d; else g += d; }
  s += `<path d="${f}" stroke="${M.blanD}" stroke-width="${R1(Math.max(1.2, .006 * k))}" opacity=".34" fill="none"/><path d="${g}" stroke="${M.blanB}" stroke-width="${R1(Math.max(1, .005 * k))}" opacity=".38" fill="none"/>`;
  for (const [u0, v0, u1, v1, w, side = 1] of o.folds ?? []) { const L = Array.from({ length: 5 }, (_, j) => { const z = j / 4; return S(lerp(u0, u1, z) + .012 * Math.sin(z * 5 + u0 * 9), lerp(v0, v1, z)); }), W = w * k, off = L.map((p, j) => { const a = L[Math.max(0, j - 1)], b = L[Math.min(4, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = W * Math.sin(Math.PI * (j + .5) / 5.5) * side; return [p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h]; }); s += fillP(curve([...L.map((p, j) => j % 4 ? p : [...p, 1]), ...off.slice(1, -1).reverse()]), M.blanD, .42) + stroke(L, lw * .62, mix(M.blanD, E.ink, .5)); }
  for (const sh of o.shade ?? []) s += fillP(curve(sh.map(([u, v2]) => S(u, v2))), M.blanD, .4);
  s += `</g>`; const edge = curve([...top.map((p, j) => j === nu - 1 ? [...p, 1] : p), ...right.slice(1)], false);
  s += o.open ? inkP(curve([...left].reverse().slice(0, -1).concat(top.map((p, j) => j && j < nu - 1 ? p : [...p, 1]), right.slice(1)), false), lw) : inkP(out, lw);
  return { svg: s, S, top, out, edge };
}

// ---------- the blanket's shapes (nets in hh from the head centre). [outer .. inner] or [left .. right]
const NET = {
  // I4: over the shoulder at screen left, down between the seats
  shoulder: [[[-.62, .36], [-.5, .3], [-.4, .33], [-.3, .42], [-.24, .56]], [[-.72, .56], [-.62, .48], [-.52, .47], [-.42, .52], [-.37, .62]], [[-.82, .84], [-.7, .68], [-.57, .64], [-.44, .7], [-.36, .82]], [[-.9, 1.16], [-.75, .95], [-.58, .87], [-.42, .92], [-.31, 1.03]], [[-.95, 1.55], [-.76, 1.3], [-.54, 1.17], [-.32, 1.2], [-.14, 1.3]], [[-.98, 2.0], [-.74, 1.72], [-.45, 1.55], [-.12, 1.54], [.16, 1.6]], [[-1.0, 2.55], [-.7, 2.3], [-.35, 2.1], [.05, 2.05], [.36, 2.1]]],
  // sitting up: one long blanket round her neck, its two ends hanging in front: left wing (mirrored for the right)
  wing: [[[-.13, .5], [-.17, .6], [-.21, .72], [-.23, .86]], [[-.36, .5], [-.38, .62], [-.38, .8], [-.36, 1.0]], [[-.62, .64], [-.58, .8], [-.52, 1.0], [-.45, 1.24]], [[-.8, .95], [-.73, 1.14], [-.62, 1.36], [-.5, 1.56]], [[-.9, 1.4], [-.81, 1.6], [-.68, 1.8], [-.52, 1.95]], [[-.97, 1.95], [-.87, 2.13], [-.72, 2.28], [-.54, 2.38]], [[-1.02, 2.55], [-.9, 2.7], [-.72, 2.8], [-.52, 2.88]]],
  wingFly: [[[-.3, .92], [-.26, 1.0], [-.24, 1.1], [-.26, 1.2]], [[-.62, .66], [-.55, .82], [-.5, 1.0], [-.5, 1.18]], [[-.98, .42], [-.9, .66], [-.82, .94], [-.76, 1.2]], [[-1.34, .4], [-1.24, .72], [-1.1, 1.08], [-.98, 1.4]], [[-1.6, .74], [-1.46, 1.06], [-1.26, 1.44], [-1.08, 1.74]], [[-1.66, 1.3], [-1.5, 1.6], [-1.28, 1.9], [-1.04, 2.14]], [[-1.56, 1.95], [-1.4, 2.2], [-1.14, 2.44], [-.86, 2.62]]],
  wingLap: [[[-.02, 1.86], [-.03, 1.98], [-.03, 2.12], [-.02, 2.28]], [[-.26, 1.76], [-.26, 1.92], [-.26, 2.1], [-.24, 2.3]], [[-.54, 1.64], [-.53, 1.85], [-.52, 2.08], [-.5, 2.32]], [[-.82, 1.62], [-.8, 1.86], [-.79, 2.12], [-.76, 2.38]], [[-1.08, 1.74], [-1.05, 1.98], [-1.03, 2.22], [-.98, 2.48]], [[-1.32, 1.96], [-1.28, 2.18], [-1.24, 2.4], [-1.18, 2.62]], [[-1.52, 2.24], [-1.47, 2.46], [-1.42, 2.66], [-1.36, 2.86]]],
  // lying: the arch round her face. rows = from the edge outward, points = seat at screen left, over her crown, down over her body to the right
  // columns = from the edge over her to the outside, rows = round the opening, screen left seat -> over her crown -> down along her body
  lieOpen: [[[-.66, .74], [-.82, .76], [-.98, .78], [-1.1, .8]], [[-.72, .34], [-.92, .3], [-1.12, .3], [-1.26, .4]], [[-.64, -.04], [-.86, -.2], [-1.06, -.24], [-1.24, -.08]], [[-.4, -.4], [-.54, -.62], [-.72, -.74], [-.94, -.66]], [[-.04, -.52], [-.08, -.78], [-.16, -.97], [-.34, -1.06]], [[.3, -.36], [.42, -.62], [.48, -.84], [.4, -1.0]], [[.56, -.02], [.84, -.24], [1.04, -.5], [1.12, -.76]], [[.72, .36], [1.08, .2], [1.4, -.04], [1.62, -.4]], [[.76, .78], [1.12, .74], [1.5, .6], [1.86, .3]], [[.7, 1.16], [1.06, 1.2], [1.5, 1.2], [1.92, 1.04]], [[.52, 1.5], [.92, 1.62], [1.42, 1.72], [1.9, 1.74]]],
  lieShut: [[[-.64, .78], [-.82, .78], [-.98, .78], [-1.1, .8]], [[-.68, .48], [-.92, .34], [-1.12, .3], [-1.26, .4]], [[-.56, .2], [-.86, -.12], [-1.06, -.22], [-1.24, -.08]], [[-.36, .0], [-.54, -.48], [-.72, -.7], [-.94, -.64]], [[-.04, -.14], [-.08, -.62], [-.16, -.92], [-.34, -1.03]], [[.24, -.12], [.4, -.5], [.48, -.8], [.4, -.97]], [[.48, .1], [.82, -.18], [1.04, -.48], [1.12, -.75]], [[.66, .42], [1.06, .22], [1.4, -.04], [1.62, -.4]], [[.72, .8], [1.12, .74], [1.5, .6], [1.86, .3]], [[.68, 1.16], [1.06, 1.2], [1.5, 1.2], [1.92, 1.04]], [[.52, 1.5], [.92, 1.62], [1.42, 1.72], [1.9, 1.74]]],
  // a heap on the seat with somebody small in it (5: nothing but wool and one bunch of curls)
  heap: [[[-1.5, .62], [-1.12, .1], [-.66, -.34], [-.1, -.5], [.46, -.36], [.98, .02], [1.4, .3], [1.75, .62]], [[-1.52, .7], [-1.12, .3], [-.66, -.08], [-.1, -.22], [.46, -.1], [.98, .22], [1.4, .46], [1.76, .7]], [[-1.54, .78], [-1.12, .52], [-.66, .24], [-.1, .12], [.46, .22], [.98, .46], [1.4, .62], [1.78, .8]], [[-1.56, .86], [-1.12, .72], [-.66, .54], [-.1, .46], [.46, .54], [.98, .7], [1.4, .8], [1.8, .9]], [[-1.56, .96], [-1.12, .94], [-.66, .9], [-.1, .88], [.46, .9], [.98, .94], [1.4, .97], [1.8, 1.0]]],
  // I9: tucked round her, from her right shoulder down across the back (key faces screen left)
  wrap: [[[-1.2, 1.42], [-.7, 1.17], [-.24, .88], [.18, .62], [.46, .54]], [[-1.16, 1.54], [-.65, 1.29], [-.18, 1.0], [.24, .75], [.53, .68]], [[-1.1, 1.64], [-.58, 1.38], [-.12, 1.1], [.3, .87], [.58, .82]], [[-1.02, 1.86], [-.48, 1.6], [-.02, 1.34], [.38, 1.12], [.65, 1.06]], [[-.92, 2.12], [-.38, 1.88], [.08, 1.64], [.45, 1.44], [.7, 1.38]], [[-.8, 2.42], [-.28, 2.2], [.16, 2.0], [.5, 1.82], [.74, 1.76]]],
};
const mirN = (N) => N.map((r) => r.map(([x, y]) => [-x, y]));

function rig(st, pose) {
  const k = st.k ?? 300, f = st.flip ? -1 : 1, t = st.t ?? 0, seed = st.seed ?? 3, br = (st.breath ?? 1) * Math.sin(t / 3.5 * TAU + seed) * .012, lean = (st.lean ?? 0) * D, piv = pose === "run" ? 1.75 : 2.3, dy = pose.dy ?? 0;
  // lean bends the trunk over the hips: full at the head, nothing at the seat
  const W = ([x, y]) => { const u = clamp((piv - y) / piv, 0, 1.4), a = lean * u, r = piv - y, yy = y - br * (y > .45 && y < 1.7 ? 1 : 0) * (1 - Math.abs(y - .9) * .5); return [x * Math.cos(a) + (piv - yy) * Math.sin(a) + 0 * r, piv - (piv - yy) * Math.cos(a) + x * Math.sin(a)]; };
  const T = (p) => { const q = W(p); return [st.x + q[0] * k * f, st.y + (q[1] + (st.drop ?? 0)) * k, ...(p[2] ? [1] : [])]; };
  const back = ([x, y]) => [(x - st.x) / k * f, (y - st.y) / k - (st.drop ?? 0)];
  return { k, f, t, seed, br, T, P: (L) => L.map(T), back, lw: Math.max(3.5, .0225 * k), leanA: lean * 1, net: (N) => N.map((r) => r.map(T)) };
}
// a cloth piece: fill, stars, hand-cut shade, folds, ink
function piece(R, L, SC, o = {}) {
  const d = curve(R.P(L)), id = uid("p"), c = o.col ?? M.paj, sh = o.colS ?? M.pajD, a = R.T(o.at ?? [0, 1]);
  let s = fillP(d, c) + (SC ? fillP(d, SC.on(a[0], a[1], o.ang ?? 0)) : "") + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  for (const q of o.shade ?? []) s += fillP(curve(R.P(q)), sh, .62);
  for (const q of o.folds ?? []) s += stroke(R.P(q), R.lw * .75, mix(sh, E.ink, .55));
  if (o.rim) s += stroke(R.P(o.rim[0]), Math.max(8, .034 * R.k), o.rim[1].col ?? E.rim, o.rim[1].a ?? .9);
  return s + `</g>` + (o.noInk ? "" : inkP(o.ink ? curve(R.P(o.ink), false) : d, R.lw));
}
const neck = (R, a, b, w = .115) => { const p = R.T(b), q = a; const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l * w * R.k, dx / l * w * R.k], L = [[q[0] + n[0] * .92, q[1] + n[1] * .92], [lerp(q[0], p[0], .6) + n[0] * .95, lerp(q[1], p[1], .6) + n[1] * .95], [p[0] + n[0] * 1.5, p[1] + n[1] * 1.3], [p[0] - n[0] * 1.5, p[1] - n[1] * 1.3], [lerp(q[0], p[0], .6) - n[0] * .95, lerp(q[1], p[1], .6) - n[1] * .95], [q[0] - n[0] * .92, q[1] - n[1] * .92]], d = curve(L), id = uid("n"); return fillP(d, M.skin) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${fillP(curve([[-.3, -.2], [.3, -.2], [.22, .16], [0, .2], [-.24, .13]].map(([x, y]) => [q[0] + x * R.k, q[1] + y * R.k])), M.skinS, .7)}</g>` + inkP(d, R.lw); };

// ---------- arms. An arm = { s: shoulder, to: wrist | grip: [x, y] (hh), pose, aim | bent, side, bend, el (elbow), len, w, over (goes over the head), sc (hand size) }
function limb(R, st, SC, a, name, far) {
  if (!a || a.hide) return { arm: "", hand: "", under: "", svg: "", at: null, outer: () => "" };
  const k = R.k, f = R.f, A = (v) => v === undefined ? undefined : f > 0 ? v : 180 - v, side = (a.side ?? 1) * f, bend = (a.bend ?? 1) * f, S = R.T(a.s), size = "child", scale = a.sc ?? .9;
  const px = a.px ? a.px : R.T(a.to ?? a.grip), wantGrip = a.px ? a.byGrip !== false : !!a.grip; let to = px;
  const ho = { k, size, side, scale, to: a.toPose, u: a.pu, aim: A(a.aim) };
  const id = uid("sp"), elp = a.el ? R.T(a.el) : undefined, ao = { from: S, bend, k, size, w: a.w ?? .86, len: a.len ?? 1, elbow: elp, far };
  let aim = A(a.aim), r = null; to = wantGrip ? wristFor(a.pose, { ...ho, aim: aim ?? Math.atan2(px[1] - S[1], px[0] - S[0]) / D, grip: px }) : px;
  for (let i = 0; i < 3; i++) { r = arm({ ...ao, to }); const free = aim === undefined ? (a.bent ?? 0) * f : ((aim - r.dir) % 360 + 540) % 360 - 180, m = Math.abs(free), d = Math.sign(free) * (m > 40 ? 40 + 22 * (1 - Math.exp(-(m - 40) / 22)) : m); ho.aim = r.dir + d; if (!wantGrip) break; const w = wristFor(a.pose, { ...ho, grip: px }); to = i ? [lerp(to[0], w[0], .7), lerp(to[1], w[1], .7)] : w; }
  const bendA = ho.aim - r.dir;
  r = arm({ ...ao, to, sleeve: "pyjama", owner: `girl.${name}`, weave: `url(#${id})`, holding: !!a.holds, edge: a.edge, fore: a.fore ?? (a.el ? .7 : 1) }); ho.aim = r.dir + bendA;
  SC.on((S[0] + r.elbow[0]) / 2, (S[1] + r.elbow[1]) / 2, Math.atan2(r.elbow[1] - S[1], r.elbow[0] - S[0]) / D, id);
  const h = hand(a.pose, { ...ho, x: r.wrist[0], y: r.wrist[1], fdir: r.dir, stub: r.stub, far, owner: `girl.${name}`, holds: a.holds, touch: a.touch });
  // the sleeve grows out of the shirt: its round end at the shoulder is cut away, so only the two side lines run into the body
  let as = r.svg; const cu = a.cut ?? 1; if (cu > .02) { const c = uid("sc"), dx = r.elbow[0] - S[0], dy = r.elbow[1] - S[1], l = Math.hypot(dx, dy) || 1, ux = dx / l * k, uy = dy / l * k, q = (u, v) => `${R1(S[0] + ux * u - uy * v)} ${R1(S[1] + uy * u + ux * v)}`; as = `<clipPath id="${c}"><path clip-rule="evenodd" d="M${R1(S[0] - 6 * k)} ${R1(S[1] - 6 * k)}h${R1(12 * k)}v${R1(12 * k)}h${R1(-12 * k)}ZM${q(-.2 + .22 * cu, .25)}L${q(-.26, .25)}L${q(-.26, -.25)}L${q(-.2 + .22 * cu, -.25)}L${q(-.2 + .27 * cu, 0)}Z"/></clipPath><g clip-path="url(#${c})">${r.svg}</g>`; }
  // the forearm alone (from the elbow on), for an arm that comes out through the blanket
  const outer = () => { const c = uid("fo"), dx = r.wrist[0] - r.elbow[0], dy = r.wrist[1] - r.elbow[1], l = Math.hypot(dx, dy) || 1, ux = dx / l * k, uy = dy / l * k, q = (u, v) => `${R1(r.elbow[0] + ux * u - uy * v)} ${R1(r.elbow[1] + uy * u + ux * v)}`; return `<clipPath id="${c}"><path d="M${q(-.02, .2)}L${q(3, .2)}L${q(3, -.2)}L${q(-.02, -.2)}Z"/></clipPath><g clip-path="url(#${c})">${r.svg}</g>`; };
  return { outer, arm: as, hand: h.over, under: h.under, svg: as + h.svg, at: h.at, wrist: r.wrist, dir: r.dir };
}
// two typed arms, one on its way to the other: the elbow travels, the forearm turns round it (a little shorter half way: it points at us), so nothing folds up or jumps
const wristHH = (a) => a.to ?? wristFor(a.pose, { k: 1, size: "child", side: a.side ?? 1, scale: a.sc ?? .9, aim: a.aim, grip: a.grip });
const mixArm = (a, b, u) => {
  if (u <= 0) return { ...a, over: a.over || b.over, out: a.out || b.out }; if (u >= 1) return b;
  const o = { ...a, ...b, pose: a.pose, toPose: b.pose, pu: ss(.15, .85, u) }, wa = wristHH(a), wb = wristHH(b); delete o.grip; o.s = L2(a.s, b.s, u); o.el = L2(a.el, b.el, u);
  const la = Math.hypot(wa[0] - a.el[0], wa[1] - a.el[1]), lb = Math.hypot(wb[0] - b.el[0], wb[1] - b.el[1]), ga = Math.atan2(wa[1] - a.el[1], wa[0] - a.el[0]), gb = Math.atan2(wb[1] - b.el[1], wb[0] - b.el[0]); let dg = ((gb - ga) / D % 360 + 540) % 360 - 180; if (b.turn && Math.sign(dg) !== b.turn && Math.abs(dg) > 100) dg += 360 * b.turn;
  const g = ga + dg * u * D, l = lerp(la, lb, u) * (1 - .22 * Math.sin(Math.PI * u) * Math.min(1, Math.abs(dg) / 90)); o.to = [o.el[0] + Math.cos(g) * l, o.el[1] + Math.sin(g) * l];
  const ra = ((a.aim - ga / D) % 360 + 540) % 360 - 180, rb = ((b.aim - gb / D) % 360 + 540) % 360 - 180; o.aim = g / D + lerp(ra, rb, u);   // the hand keeps its angle to the forearm
  for (const q of ["sc", "len", "w"]) if (a[q] !== undefined || b[q] !== undefined) o[q] = lerp(a[q] ?? b[q], b[q] ?? a[q], u);
  o.side = a.side; if ((a.side ?? 1) !== (b.side ?? 1)) o.side = u < .5 ? a.side : b.side; o.over = a.over || b.over; o.out = a.out || b.out; return o;
};
// st.arms = "hug" | { from, to, u }; st.armL / armR = [x, y] screen px (the hand's grip lands there) or { px / to / grip, pose, aim ... } laid over it
function armsOf(set, st, def) {
  const g = (n) => { if (!set[n]) throw new Error(`say-girl: no arms "${n}" (have ${Object.keys(set).join(", ")})`); return set[n]; }, m = st.arms ?? def; let A, B;
  if (typeof m === "string") [A, B] = [g(m).L, g(m).R]; else { const u = m.raw ? m.u : ease(m.u ?? 0); A = mixArm(g(m.from).L, g(m.to).L, u); B = mixArm(g(m.from).R, g(m.to).R, u); }
  const lay = (a, v) => v === undefined ? a : v === null ? { hide: true } : Array.isArray(v) ? { ...a, px: v, el: undefined } : { ...a, el: v.px ? undefined : a.el, ...v };
  return [lay(A, st.armL), lay(B, st.armR)];
}
const hugDoll = { x: .12, y: 1.0, rot: 13 };
const SIT = {
  hug: { L: { s: [-.36, .9], el: [-.5, 1.5], to: [-.14, 1.58], pose: "rest", aim: -10, side: 1, holds: "doll" }, R: { s: [.37, .9], el: [.5, 1.52], to: [.35, 1.42], pose: "rest", aim: 190, side: -1, holds: "doll" } },
  mouth: { L: { s: [-.36, .9], el: [-.5, 1.5], to: [-.14, 1.58], pose: "rest", aim: -10, side: 1, holds: "doll" }, R: { s: [.33, .94], el: [.46, 1.46], out: true, grip: [.03, .35], pose: "rest", aim: 208, side: -1, over: true, sc: .86, touch: { id: "girl", at: [0, 0] } } },
  reach: { L: { s: [-.34, .9], el: [-.42, 1.46], grip: [-1.04, .9], out: true, pose: "open", aim: -132, side: -1, sc: .86 }, R: { s: [.37, .9], el: [.5, 1.52], to: [.35, 1.42], pose: "rest", aim: 190, side: -1, holds: "doll" } },
  fling: { L: { s: [-.36, .88], el: [-.86, 1.12], to: [-1.24, .56], pose: "grip", aim: -122, side: -1 }, R: { s: [.37, .88], el: [.86, 1.12], to: [1.24, .56], pose: "grip", aim: -58, side: 1 } },
  free: { L: { s: [-.36, .9], el: [-.66, 1.46], to: [-.52, 2.0], pose: "rest", aim: 62, side: -1 }, R: { s: [.37, .9], el: [.66, 1.46], to: [.52, 2.0], pose: "rest", aim: 118, side: 1 } },
  shout: { L: { s: [-.36, .88], el: [-.74, 1.42], to: [-.84, .98], pose: "stop", aim: -104, side: -1, sc: .86 }, R: { s: [.37, .88], el: [.8, 1.34], grip: [1.12, .42], pose: "point", aim: -52, side: 1 } },
};
const BET = {   // I4
  hug: { L: { s: [-.22, .84], el: [-.22, 1.27], to: [.06, 1.13], w: .8, pose: "rest", aim: -16, side: 1, sc: .86, holds: "doll" }, R: { s: [.46, .9], el: [.72, 1.5], to: [.56, 1.4], w: .8, pose: "rest", aim: 194, side: -1, sc: .86, holds: "doll" } },
  brave: { L: { s: [-.22, .84], el: [-.22, 1.27], to: [.06, 1.13], w: .8, pose: "rest", aim: -16, side: 1, sc: .86, holds: "doll" }, R: { s: [.4, .86], el: [.78, 1.16], grip: [1.1, .5], pose: "point", aim: -40, side: 1 } },
};
const TORSO = [[-.15, .58], [-.28, .68], [-.42, .8], [-.485, 1.05], [-.455, 1.5], [-.47, 2.0], [-.54, 2.75], [.54, 2.75], [.47, 2.0], [.455, 1.5], [.485, 1.05], [.42, .8], [.28, .68], [.15, .58], [.0, .74]];
const frontTorso = (R, SC, st, o = {}) => piece(R, o.L ?? TORSO, SC, { at: [-.3, .7], shade: [[[.2, .5], [.3, 1.0], [.2, 1.6], [.3, 2.8], [.8, 2.8], [.8, .5]], [[-.24, .4], [.24, .4], [.23, .76], [.02, .95], [-.2, .76]], ...(o.shade ?? [])], folds: [[[-.02, .95], [.0, 1.3], [-.03, 1.75]], [[-.36, 1.3], [-.3, 1.5], [-.34, 1.75]], [[.36, 1.25], [.3, 1.5], [.33, 1.8]]], rim: st.rim && [(st.rim.side ?? 1) * R.f > 0 ? [[.28, .68], [.42, .8], [.485, 1.05], [.455, 1.5], [.47, 2]] : [[-.28, .68], [-.42, .8], [-.485, 1.05], [-.455, 1.5], [-.47, 2]], st.rim] }) + collar(R, [[-.16, .575], [-.1, .69], [0, .75], [.1, .69], [.16, .575]]);
const collar = (R, L) => brush(R.P(L), [.035, .05, .055, .05, .035].map((v) => v * R.k + R.lw), E.ink) + brush(R.P(L), [.03, .05, .055, .05, .03].map((v) => v * R.k), M.pajD);
const backTorso = (R, SC, st, L, o = {}) => piece(R, L, SC, { at: [-.3, .7], ...o });
const leg = (R, SC, hip, knee, ank, toe, name, far, o = {}) => {   // a trouser leg with a real knee, a bare foot
  const p = [hip, [lerp(hip[0], knee[0], .55), lerp(hip[1], knee[1], .55)], knee, [lerp(knee[0], ank[0], .5), lerp(knee[1], ank[1], .5)], ank], w = [.26, .235, .2, .185, .19], l = [], r = [];
  p.forEach((c, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(4, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; l.push([c[0] - dy / m * w[i], c[1] + dx / m * w[i], ...(i === 4 ? [1] : [])]); r.push([c[0] + dy / m * w[i], c[1] - dx / m * w[i], ...(i === 4 ? [1] : [])]); });
  const dx = toe[0] - ank[0], dy = toe[1] - ank[1], m = Math.hypot(dx, dy) || 1, u = [dx / m, dy / m], ca = [ank[0] - knee[0], ank[1] - knee[1]], cl = Math.hypot(...ca) || 1, dn = [ca[0] / cl, ca[1] / cl], Q = (a, b) => [ank[0] + u[0] * a + dn[0] * b, ank[1] + u[1] * a + dn[1] * b];
  const ft = curve(R.P([Q(-.1, -.1), Q(.1, -.06), Q(.26, .08), Q(.4, .13), Q(.42, .22), Q(.3, .26), Q(.0, .26), Q(-.12, .2)]));
  const an = Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) / D, col = far ? mix(M.paj, M.pajD, .55) : M.paj;
  logLeg({ owner: `girl.${name}`, fig: "girl", hip: R.T(hip), knee: R.T(knee), ankle: R.T(ank), heel: R.T(Q(-.1, .22)), toe: R.T(Q(.42, .2)), k: 1, headH: R.k * .9, fwd: [R.f * (o.dir ?? 1), 0], fore: o.fore ?? .8, creature: o.creature });
  return fillP(ft, far ? mix(M.skin, M.skinS, .5) : M.skin) + inkP(ft, R.lw) + piece(R, [...l, ...r.reverse()], SC, { col, at: hip, ang: an, shade: [[p[0], p[2], p[4], [p[4][0] - .4, p[4][1] + .1], [p[2][0] - .5, p[2][1] + .1], [p[0][0] - .4, p[0][1]]]], folds: [[[knee[0] - .02, knee[1] - .1], [knee[0] + .05, knee[1] + .02], [knee[0] + .02, knee[1] + .12]]] });
};

export function girlBody(pose, st = {}) {
  st = { x: 540, y: 960, k: 300, ...st };
  if (!POSES[pose]) throw new Error(`say-girl: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`);
  const R = rig(st, pose), SC = starCloth(R.k), r = POSES[pose](R, st, SC), k = R.k;
  const h = r.head ?? [0, 0], H = R.T(h), roll = (st.roll ?? r.roll ?? 0) + (st.lean ?? 0) * (st.headFollow ?? .8) * 1, A = (z) => z?.at?.grip ?? null;
  const at = { headAt: { x: H[0], y: H[1], k, roll: roll * R.f, yaw: (st.yaw ?? r.yaw ?? 12) * (st.yaw === undefined ? R.f : 1), pitch: st.pitch ?? r.pitch ?? 0 }, neck: R.T([0, .62]), chest: R.T([0, 1.1]), handL: A(R.f > 0 ? r.L : r.R), handR: A(R.f > 0 ? r.R : r.L), shoulderL: R.T(R.f > 0 ? [-.4, .84] : [.4, .84]), shoulderR: R.T(R.f > 0 ? [.4, .84] : [-.4, .84]), doll: r.doll?.at ?? null, ...(r.at ?? {}) };
  return { back: SC.defs + (r.back ?? ""), front: r.front ?? "", hands: r.hands ?? "", over: r.over ?? "", far: r.far ?? "", at };
}
// the neck's top follows the head (its roll swings it)
const nTop = (R, st, roll = 0, h = [0, 0]) => { const a = ((st.roll ?? roll) + (st.lean ?? 0) * .8) * D * R.f, H = R.T(h); return [H[0] - Math.sin(a) * .4 * R.k, H[1] + Math.cos(a) * .4 * R.k]; };
const inArms = (R, st, d, extra = {}) => st.doll === false ? { svg: "", at: null } : doll({ ...(([x, y]) => ({ x, y }))(R.T([d.x, d.y])), k: R.k, rot: (d.rot + (st.lean ?? 0) * .6) * R.f + (st.dollRot ?? 0), t: R.t, flip: false, bend: d.bend ?? 0, swing: st.swing ?? 1.5 * Math.sin(R.t * 1.3), arms: d.arms, rim: st.rim, ...extra });

const wings = (R, st, u) => {   // the blanket round her: 0 on, .45 in the air, 1 down round her hips
  const N = tri(NET.wing, NET.wingFly, NET.wingLap, clamp(u)), fl = Math.sin(Math.PI * clamp(u)) * .035, wv = N.map((r, i) => r.map(([x, y], j) => [x + fl * Math.sin(i * 1.6 + R.t * 8), y + fl * Math.sin(i * 1.9 + j + R.t * 9)])), o = { k: R.k, widths: 7.2, wool: 60 };
  const lap = ss(.6, 1, u), F1 = [[.3, .08, .22, .8, .045], [.72, .3, .62, .98, .04, -1]];
  const r = weave(R.net(mirN(wv.map((z, i) => z.map(([x, y]) => [x * .97, y + .015 * i * (1 - lap)])))), { ...o, from: 3, folds: F1.map(([a, b, c, d, w, s = 1]) => [a, b, c, d, w, -s * R.f]) }), l = weave(R.net(wv), { ...o, folds: F1.map(([a, b, c, d, w, s = 1]) => [a, b, c, d, w, s * R.f]) });
  return { l: l.svg, r: r.svg };
};
const POSES = {
  sit(R, st, SC) {
    const u = clamp(st.off ?? 0), blank = st.blanket !== false, auto = u > 0 && u < 1 && st.arms === undefined, def = auto ? (u < .52 ? { from: "hug", to: "fling", u: ss(0, .5, u), raw: true } : { from: "fling", to: "free", u: ss(.55, 1, u), raw: true }) : u >= 1 ? "free" : "hug";
    const [aL, aR] = armsOf(SIT, st, def), drop = st.dollDrop ?? ss(.1, .7, u), dl = { x: lerp(hugDoll.x, .1, drop), y: lerp(hugDoll.y, 1.42, drop), rot: lerp(hugDoll.rot, 24, drop), arms: [-10, 10] };
    // on: arms, then the blanket over them (a reaching forearm comes out over it); from off .22 the arms swing free in front of it
    const free = !blank || u > .22, cut = blank ? ss(.62, 1, u) : 1; aL.cut ??= free ? cut : 1; aR.cut ??= free ? cut : 1;
    const D0 = inArms(R, st, dl), L = limb(R, st, SC, aL, "L"), Q = limb(R, st, SC, aR, "R"), W = blank ? wings(R, st, u) : { l: "", r: "" }, w2 = W.r + W.l, tor = neck(R, nTop(R, st), [0, .72]) + frontTorso(R, SC, st);
    const hands = [[aR, Q], [aL, L]], hd = ([a, z]) => (z.under ?? "") + z.hand, low = hands.filter(([a]) => !a.over).map(hd).join(""), top = hands.filter(([a]) => a.over).map(hd).join("");
    return { back: blank && u < .3 ? fillP(curve(R.P([[-.34, .56], [0, .44], [.34, .56], [.3, .9], [-.3, .9]])), M.blanD) : "", front: free ? tor + w2 + D0.svg + Q.arm + L.arm + low : tor + D0.svg + Q.arm + L.arm + w2 + hands.map(([a, z]) => a.out ? z.outer() : "").join("") + low, hands: top, L, R: Q, doll: D0, yaw: 12 };
  },
  between(R, st, SC) {
    const [aL, aR] = armsOf(BET, st, "hug"), D0 = inArms(R, st, { x: .34, y: .7, rot: 15, arms: [-10, -30] }), L = limb(R, st, SC, aL, "L"), Q = limb(R, st, SC, aR, "R", aR.pose !== "point");
    const T1 = [[-.13, .5], [-.24, .53], [-.37, .62], [-.44, .85], [-.43, 1.3], [-.46, 2.0], [-.5, 2.75], [.52, 2.75], [.5, 2.0], [.48, 1.4], [.5, 1.0], [.43, .76], [.3, .64], [.16, .56], [.02, .68]];
    const B = st.blanket === false ? "" : weave(R.net(NET.shoulder), { k: R.k, widths: 9.2, folds: [[.55, .35, .42, .95, .05], [.2, .5, .22, 1, .045]], wool: 80 }).svg;
    return { front: neck(R, nTop(R, st, -12), [.02, .66]) + frontTorso(R, SC, st, { L: T1 }) + B, hands: Q.arm + D0.svg + (Q.under ?? "") + Q.hand + L.svg, L, R: Q, doll: D0, roll: -10, yaw: 24 };
  },
  lie(R, st, SC) {
    const u = ease(st.peek ?? 1), N = L2(NET.lieShut, NET.lieOpen, u).map((r, i) => r.map(([x, y], j) => { const a = R.br * [.6, 1.6, 2.4, 2.8][j] * (i > 4 ? 1.4 : .7) * (i < 10 ? 1 : 0); return [x + a * (i > 5 ? .6 : 0), y - a]; })), rows = R.net(N), W = weave(rows, { k: R.k, widths: 11.4, shift: .2, wool: 130, folds: [[.0, .3, .8, .2, .05], [.02, .47, .9, .5, .055, -1], [.1, .7, 1, .62, .06], [.0, .84, .86, .8, .05, -1], [.3, .4, 1, .36, .04]].map(([a, b, c, d, w, s = 1]) => [a, b, c, d, w, s * R.f]) }), E0 = rows.map((q) => q[0]);
    const inner = curve([...rows.map((q) => q[1]), ...R.P([[.2, 1.5], [-.5, 1.0]])]), D0 = inArms(R, st, { x: .1, y: .8, rot: -24, arms: [-16, 12] });
    const seatSh = fillP(curve(R.P([[-1.2, .66], [-.4, .5], [.5, .9], [.6, 1.46], [-.2, 1.3], [-1.1, .86]])), E.ink, .28);
    const T1 = [[.06, .5], [.3, .42], [.58, .5], [.9, .8], [1.2, 1.4], [.7, 1.6], [.34, 1.36], [.12, .95], [.02, .7]];
    const [aL, aR] = armsOf({ hug: { L: { hide: true }, R: { s: [.6, .8], el: [.82, 1.34], to: [.6, 1.26], w: .84, pose: "rest", aim: 188, side: -1, sc: .86, holds: "doll", fore: .5 } } }, st, "hug"), L = limb(R, st, SC, aL, "L"), Q = limb(R, st, SC, aR, "R");
    // the edge's shadow on her brow
    const c0 = R.T([0, .5]), sh = E0.slice(1, 10), sd = curve([...sh, ...[...sh].reverse().map(([x, y]) => { const l = Math.hypot(c0[0] - x, c0[1] - y) || 1, q = .13 * R.k; return [x + (c0[0] - x) / l * q, y + (c0[1] - y) / l * q]; })]);
    return { back: fillP(inner, mix(M.blanD, E.ink, .45)) + seatSh, front: neck(R, nTop(R, st, -36), [.3, .6]) + piece(R, T1, SC, { at: [.3, .5], ang: -40, shade: [[[.3, .3], [1.2, .6], [1.3, 1.6], [.8, 1.3]]] }), hands: D0.svg + L.svg + Q.svg + fillP(sd, E.ink, .32) + W.svg, L, R: Q, doll: D0, roll: -34, yaw: 14, at: { edge: E0 } };
  },
  climb(R, st, SC) {
    const u = clamp(st.u ?? 1), v = st.view ?? "back", up = ss(.35, 1, u), grab = ss(.0, .3, u);
    const seat = st.seatY !== undefined ? [st.x - .84 * R.k * R.f, st.seatY] : R.T([-.84, .8]), tgt = st.armR ?? R.T(v === "back" ? [.42, -1.08] : [.74, -.86]); st.drop = (1 - ease(u)) * 1.15; const R2 = rig(st, "climb");   // the hand on the seat back stays where it is while she rises past it
    const lo = R2.back(seat), e = ease(u);
    const L = limb(R2, st, SC, { s: [-.36, .88], el: [lerp(-.8, -.88, e), lerp(.2, 1.04, e) + lo[1] - .8 + (1 - e) * 1.15], pose: "grip", aim: -92, side: v === "back" ? 1 : -1, grip: lo, fore: .7, ...(typeof st.armL === "object" && !Array.isArray(st.armL) ? st.armL : st.armL ? { px: st.armL, el: undefined, bend: -1 } : {}) }, "L");
    const Sr = [.36, .86], aA = lerp(62, -58, up) * D, bA = lerp(-34, -88, ease(up)) * D, eF = [Sr[0] + Math.cos(aA) * .8, Sr[1] + Math.sin(aA) * .8], wF = [eF[0] + Math.cos(bA) * .72, eF[1] + Math.sin(bA) * .72], land = ss(.45, 1, up);
    const wT = R2.back(wristFor("grip", { k: R.k, size: "child", side: v === "back" ? -R.f : R.f, scale: .9, aim: R.f > 0 ? -96 : -84, grip: tgt })), dd = Math.hypot(wT[0] - Sr[0], wT[1] - Sr[1]), l = Math.max(.5, dd / 1.56), a0 = Math.atan2(wT[1] - Sr[1], wT[0] - Sr[0]) + Math.acos(clamp(dd / (2 * l * .8), -1, 1)) * .9, eT = [Sr[0] + Math.cos(a0) * l * .8, Sr[1] + Math.sin(a0) * l * .8];
    const Q = limb(R2, st, SC, { s: Sr, el: L2(eF, eT, land), to: L2(wF, wT, land), pose: "open", toPose: "grip", pu: ss(.75, 1, u), aim: lerp(-40, -96, up), side: v === "back" ? -1 : 1, fore: .8 }, "R");
    const Lb = [[-.16, .56], [-.3, .67], [-.43, .8], [-.485, 1.05], [-.44, 1.5], [-.46, 2.0], [-.56, 2.5], [-.55, 3.2], [.55, 3.2], [.56, 2.5], [.46, 2.0], [.44, 1.5], [.485, 1.0], [.45 - .06 * up, .8 - .06 * up], [.3, .66 - .02 * up], [.16, .56], [0, .6]];
    const tor = v === "back" ? neck(R2, nTop(R2, st, 4), [0, .66], .12) + piece(R2, Lb, SC, { at: [-.3, .7], shade: [[[.18, .5], [.3, 1.1], [.16, 1.7], [.24, 3.3], [.8, 3.3], [.8, .5]], [[-.5, .4], [.5, .4], [.3, .74], [0, .8], [-.3, .74]], [[-.7, 2.12], [0, 2.22], [.7, 2.12], [.7, 2.3], [0, 2.4], [-.7, 2.3]]], folds: [[[.02, .95], [-.02, 1.4], [.02, 1.9]], [[.38, 1.0], [.2, 1.16], [.05, 1.2]], [[-.38, 1.35], [-.28, 1.55], [-.33, 1.85]]] }) + collar(R2, [[-.17, .57], [-.09, .6], [0, .615], [.09, .6], [.17, .57]]) : neck(R2, nTop(R2, st, 4), [0, .72]) + frontTorso(R2, SC, st);
    const arms = Q.svg, H = [0, 0];
    return { front: v === "back" ? arms + tor : tor, hands: L.svg + (v === "back" ? "" : arms), L, R: Q, head: H, roll: lerp(8, -3, up), yaw: v === "back" ? 168 : 10, ...(R.T = R2.T, {}) };
  },
  push(R, st, SC) {
    const j = (st.strain ?? 1) * .012, sx = j * Math.sin(R.t * 23), sy = j * Math.sin(R.t * 31 + 1);
    const base = { pose: "hold", side: 1, sc: 1 }, gl = st.armL ?? R.T([.86 + sx, -.46 + sy]), gr = st.armR ?? R.T([1.24 + sx, -.44 + sy]), fit = (v, a) => { if (!Array.isArray(v)) return 1; const p = R.T(a); return clamp((Math.hypot(v[0] - p[0], v[1] - p[1]) / R.k - .24) / 1.56, .62, 1.12); }, px = (v, d) => Array.isArray(v) ? { px: v } : v.px || v.to || v.grip ? v : d;
    const far = limb(R, st, SC, { ...base, s: [.34, .66], bend: 1, aim: -60, w: .84, len: fit(gl, [.34, .66]), ...px(gl) }, R.f > 0 ? "L" : "R", true), near = limb(R, st, SC, { ...base, s: [.18, .84], bend: 1, aim: -48, w: .96, len: fit(gr, [.18, .84]), ...px(gr) }, R.f > 0 ? "R" : "L");
    const Lb = [[-.02, .46], [-.16, .54], [-.34, .7], [-.48, 1.0], [-.54, 1.6], [-.56, 2.8], [.5, 2.8], [.5, 1.6], [.48, 1.05], [.42, .76], [.32, .6], [.18, .52]];
    return { front: far.arm + (far.under ?? "") + neck(R, nTop(R, st, -16), [.04, .64], .12) + piece(R, Lb, SC, { at: [-.3, .8], ang: 8, shade: [[[-.2, .4], [.5, .4], [.34, .68], [.08, .68], [-.12, .62]], [[-.3, .9], [-.24, 1.6], [-.3, 2.9], [-.8, 2.9], [-.7, .9]]], folds: [[[.36, 1.0], [.2, 1.14], [.02, 1.16]], [[.3, 1.25], [.16, 1.5], [.2, 1.9]], [[-.3, 1.1], [-.26, 1.5], [-.3, 1.9]]] }) + near.arm, hands: far.hand + (near.under ?? "") + near.hand, under: "", L: far, R: near, roll: -16, yaw: 58 };
  },
  count(R, st, SC) {
    const by = st.benchY ?? st.y + .98 * R.k, g = (x, d) => [st.x + x * R.k * R.f, by + d * R.k], L = limb(R, st, SC, { s: [-.34, .86], el: [-.56, 1.4], pose: "rest", aim: 14, side: 1, sc: .86, px: st.armL ?? g(-.2, .02) }, "L"), Q = limb(R, st, SC, { s: [.36, .86], el: [.4, 1.42], pose: "rest", aim: 10, side: 1, sc: .86, px: st.armR ?? g(.66, .0) }, "R", true);
    return { front: Q.arm + neck(R, nTop(R, st), [0, .7]) + frontTorso(R, SC, st) + L.arm, hands: (Q.under ?? "") + Q.hand + (L.under ?? "") + L.hand, L, R: Q, yaw: 58 };
  },
  held(R, st, SC) {   // she sits on his arm, her cheek at his chest (he stands at screen right; flip for the left)
    const T1 = [[-.14, .54], [-.28, .62], [-.42, .8], [-.52, 1.1], [-.52, 1.42], [-.42, 1.72], [-.1, 1.86], [.24, 1.8], [.42, 1.5], [.46, 1.1], [.4, .78], [.27, .62], [.15, .55], [0, .68]], sw = .03 * Math.sin(R.t * 1.4);
    const far = leg(R, SC, [.12, 1.6], [-.62, 1.5], [-.66 + sw, 2.3], [-.95, 2.4], "R", true, { fore: .6, dir: -1 }), near = leg(R, SC, [-.02, 1.72], [-.74, 1.82], [-.72 + sw * 1.4, 2.66], [-1.0, 2.76], "L", false, { fore: .6, dir: -1 });
    const L = limb(R, st, SC, { s: [-.29, .86], bend: 1, el: [-.38, 1.4], pose: "rest", aim: -30, side: 1, sc: .86, grip: [.42, .86], ...(Array.isArray(st.armL) ? { px: st.armL } : st.armL ?? {}) }, "L"), Q = limb(R, st, SC, { s: [.34, .84], bend: -1, el: [.72, 1.0], pose: "spreadBack", aim: -66, side: 1, sc: .86, grip: [.96, .36], ...(Array.isArray(st.armR) ? { px: st.armR } : st.armR ?? {}) }, "R", true);
    return { back: "", front: Q.svg + far + neck(R, nTop(R, st, 14), [0, .66]) + piece(R, T1, SC, { at: [-.3, .7], shade: [[[.1, .5], [.24, 1.0], [.05, 1.9], [.7, 1.9], [.7, .5]], [[-.24, .4], [.3, .4], [.28, .76], [0, .9], [-.18, .76]]], folds: [[[-.3, 1.5], [-.12, 1.42], [.04, 1.44]], [[-.32, 1.66], [-.1, 1.6], [.12, 1.62]], [[.0, .95], [.03, 1.15], [.0, 1.3]]] }) + collar(R, [[-.155, .55], [-.1, .65], [0, .705], [.1, .65], [.155, .55]]) + near, hands: L.svg, L, R: Q, roll: 14, yaw: 32, at: { seat: R.T([-.05, 1.8]), knees: R.T([-.66, 1.7]) } };
  },
  ash(R, st, SC) {   // only her face, a shoulder and one arm come into the frame
    const L = st.armL ? limb(R, st, SC, { s: [-.36, .88], bend: 1, pose: "rest", px: st.armL }, "L") : null, Q = limb(R, st, SC, { s: [.34, .9], bend: 1, pose: "pinch", side: 1, aim: 24, ...(Array.isArray(st.armR ?? []) ? ((q) => ({ px: q, len: clamp((Math.hypot(q[0] - R.T([.34, .9])[0], q[1] - R.T([.34, .9])[1]) / R.k - .3) / 1.42, .5, 1.15) }))(st.armR ?? R.T([1.42, .98])) : st.armR) }, "R");
    return { front: neck(R, nTop(R, st, 8), [0, .7]) + frontTorso(R, SC, st), hands: (L?.svg ?? "") + Q.svg, L, R: Q, roll: 8, yaw: 52 };
  },
  run(R, st, SC) {   // profile, screen right. u 0 = running (st.phase in steps), 1 = in her mother's arms
    const u = ease(st.u ?? 0), ph = (st.phase ?? R.t * 2.6) * Math.PI, sL = Math.sin(ph) * (1 - u), sR = -sL, lift = (s, c) => Math.max(0, c) * .34 * (1 - u), bob = -.05 * Math.abs(Math.cos(ph)) * (1 - u), B = (p) => [p[0], p[1] + bob];
    const lg = (s, c, x0, name, far) => { const hip = B([x0, 1.72]), an = [x0 + s * .74 - .04 + (far ? .3 : -.12) * u, 3.62 - lift(s, c)], dx = an[0] - hip[0], dy = an[1] - hip[1], d = Math.min(1.99, Math.hypot(dx, dy)), a = Math.atan2(dy, dx) - Math.acos(clamp(d / 2, -1, 1)), kn = [hip[0] + Math.cos(a) * 1.0, hip[1] + Math.sin(a) * 1.0]; const sh = Math.atan2(an[1] - kn[1], an[0] - kn[0]) - Math.PI / 2, tilt = sh * Math.min(1, Math.max(0, c) * 1.6) * (1 - u) + .12 * Math.max(0, c); return leg(R, SC, hip, kn, an, [an[0] + .4 * Math.cos(tilt), an[1] + .4 * Math.sin(tilt)], name, far); };
    const T1 = [[-.12, .5], [-.27, .66], [-.36, .95], [-.33, 1.35], [-.38, 1.75], [-.36, 2.02], [-.05, 2.12], [.3, 2.04], [.35, 1.7], [.32, 1.3], [.33, .95], [.24, .68], [.13, .54], [.02, .64]].map(B);
    const aim = lerp(-20, -36, u), L = limb(R, st, SC, { s: B([.06, .88]), bend: 1, pose: "open", toPose: "spreadBack", pu: u, aim, side: 1, sc: .86, ...(st.armL ? Array.isArray(st.armL) ? { px: st.armL } : st.armL : { to: L2(B([1.0 + sR * .26, .84 - sR * .12]), st.hugL ? R.back(st.hugL) : [1.12, .82], u), len: lerp(1, st.hugLen ?? 1, u) }) }, "L"), Q = limb(R, st, SC, { s: B([.14, .86]), bend: 1, pose: "open", toPose: "spreadBack", pu: u, aim: aim - 10, side: 1, sc: .86, ...(st.armR ? Array.isArray(st.armR) ? { px: st.armR } : st.armR : { to: L2(B([1.0 + sL * .26, .76 - sL * .12]), st.hugR ? R.back(st.hugR) : [1.2, .52], u) }) }, "R", true);
    const c = Math.cos(ph); return { far: st.farUnder ? Q.svg : "", front: (st.farUnder ? "" : Q.svg) + lg(sR, -c, .04, "R", true) + lg(sL, c, -.04, "L", false) + neck(R, nTop(R, st, 0, [0, bob]), B([.0, .64]), .11) + piece(R, T1, SC, { at: [-.2, .7], shade: [[[-.5, .8], [-.18, 1.1], [-.2, 1.7], [-.1, 2.2], [-.6, 2.2]], [[-.3, .4], [.4, .4], [.24, .74], [-.05, .76]]], folds: [[[.2, 1.3], [.1, 1.6], [.16, 1.9]], [[-.2, 1.75], [.0, 1.86], [.2, 1.86]]] }), hands: L.svg, L, R: Q, head: [0, bob], roll: lerp(3, -8, u), yaw: 80 };
  },
  stand9(R, st, SC) {
    if (st.turn === "front") {   // 34, low left: turned to us, the blanket held shut at her chest
      const L = limb(R, st, SC, { s: [-.36, .9], to: [-.1, 1.34], bend: 1, pose: "fist", aim: -18, side: 1, ...(st.armL ? { px: st.armL } : {}) }, "L"), Q = st.armR ? limb(R, st, SC, { s: [.37, .9], bend: -1, pose: "rest", px: st.armR }, "R") : null, W = st.blanket === false ? { l: "", r: "" } : wings(R, st, 0);
      return { front: neck(R, nTop(R, st), [0, .72]) + frontTorso(R, SC, st) + W.r + L.svg + W.l + (Q?.svg ?? ""), hands: L.hand, L, R: Q, yaw: 40 };
    }
    // I9: from behind, looking up at him; key faces screen left
    const L = limb(R, st, SC, { s: [-.3, .8], bend: 1, pose: "grip", aim: -104, side: 1, sc: .95, ...(st.armL ? Array.isArray(st.armL) ? { px: st.armL } : st.armL : { grip: [-.9, .56] }), el: st.armL ? undefined : [-.76, 1.34], fore: .8 }, "L");
    const T1 = [[-.13, .5], [-.3, .52], [-.42, .66], [-.5, .95], [-.55, 1.5], [-.6, 2.5], [.7, 2.5], [.6, 1.5], [.52, .9], [.4, .62], [.24, .5], [.1, .48]];
    const B = st.blanket === false ? "" : weave(R.net(NET.wrap), { k: R.k, widths: 6.4, wool: 80, folds: [[.4, .1, .5, .9, .05], [.76, .2, .8, 1, .045]].map(([a, b, c, d, w, s = 1]) => [a, b, c, d, w, s * R.f]) }).svg;
    return { front: neck(R, nTop(R, st, 15), [.02, .62], .12) + piece(R, T1, SC, { at: [-.4, .6], shade: [[[-.3, .4], [.5, .4], [.3, .66], [.0, .74], [-.22, .66]], [[.1, .5], [.3, 1.4], [.8, 1.6], [.8, .4]]], folds: [[[-.18, .74], [-.14, 1.0], [-.15, 1.3]]] }) + L.arm + B, hands: (L.under ?? "") + L.hand, L, R: null, roll: 15, pitch: -8, yaw: -122 };
  },
};
export const GIRL_POSES = Object.keys(POSES);

// ---------- the blanket alone
export function blanket(st = {}) {
  st = { x: 540, y: 960, k: 300, mode: "heap", ...st }; const R = rig(st, "blanket"), m = st.mode, u = clamp(st.u ?? 0);
  if (m === "wings") { const W = wings(R, st, u); return { svg: W.r + W.l }; }
  let N = NET[m === "lie" ? "lieOpen" : m]; if (!N) throw new Error(`say-girl: no blanket "${m}" (have heap, lie, shoulder, wrap, wings)`);
  if (m === "lie") N = L2(NET.lieShut, NET.lieOpen, ease(u));
  if (m === "heap") N = N.map((r, i) => r.map(([x, y], j) => { const c = Math.exp(-((x - (st.lumpX ?? .1)) ** 2) / .16) * (1 - i / 4), a = R.br * 2.4 * (1 - i / 4); return [x, y - a - c * .22 * u - .05 * Math.sin(u * Math.PI * 3) * Math.exp(-((x - .6) ** 2) / .1) * (1 - i / 4)]; }));
  const W = weave(R.net(N), { k: R.k, widths: { heap: 5.6, lie: 11.4, shoulder: 9.2, wrap: 6.4 }[m], wool: 110, folds: { heap: [[.3, .12, .2, .95, .06], [.46, .0, .5, .7, .05, -1], [.62, .1, .74, .95, .06], [.85, .1, .88, .9, .04]], lie: [[.0, .3, .8, .2, .05], [.02, .47, .9, .5, .055, -1], [.1, .7, 1, .62, .06]], shoulder: [[.55, .35, .42, .95, .05]], wrap: [[.4, .1, .5, .9, .05]] }[m] });
  return { svg: W.svg, at: { top: W.S(.45, 0), edge: W.top } };
}
