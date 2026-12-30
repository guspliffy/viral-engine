// The Pocong's GRANDMA, all stages (Opus 5.6, 30 Dec 2026). Truth: pocong/design/DESIGN.md + google/s1a-tied, s1c-arms, k01-first-v2.
//   graHead({ x, y, k, roll, yaw, pitch, look: [x, y], open, bulge, earth, push, hood, neck, lit, dark, t, talk, blink, soft, sway })  -> { back, svg }  (units: eyes 180 apart, chin 330 under them; x y = between the eyes)
//   hood 1 = tied over the head, 0 = off (long white hair, the bruise) · push = the hood edge is pushed up · lit -1 = light from the left · soft 1 = simply an old woman (29, 30)
//   strip(P, w, o) = a torn muddy cloth strip along P · tie({ x, y, rx, ry, h, turns, knot, ends, t, k }) = a strip wound round something, with a fat knot
import { INKG, G, R1, clamp, lerp, hash, mix, ss, brushD, fillP, form, line, oval, clipTo, cv, tap, along, hatch, blob, dropAt, uid } from "../../legend-pcg-look.mjs";
const TAU = Math.PI * 2, { sin, cos, PI, abs, min, max, hypot } = Math;
const poly = (P) => "M" + P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z";
const nrm = (a, b) => { const d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
export const dense = (P, n) => Array.from({ length: n + 1 }, (_, i) => along(P, i / n));

// ---------- the strip: flat torn cloth, black with mud, never rope
export function strip(P, w = 26, o = {}) {
  const n = o.n ?? max(8, Math.round(P.length * 3)), sd = o.seed ?? 1, Q = dense(smooth(P), n), A = [], B = [], lw = o.lw ?? 4, tw = o.twist ?? 1;
  for (let i = 0; i <= n; i++) { const a = Q[max(0, i - 1)], b = Q[min(n, i + 1)], N = nrm(a, b), u = i / n, h = w / 2 * (1 - tw * .55 * abs(sin(u * 5.2 + sd * 1.7)) ** 6) * (1 + .1 * (hash(i * 2.3 + sd) - .5)), j = (hash(i * 5.1 + sd) - .5) * w * .07; A.push([Q[i][0] + N[0] * (h + j), Q[i][1] + N[1] * (h + j)]); B.push([Q[i][0] - N[0] * (h - j), Q[i][1] - N[1] * (h - j)]); }
  const fray = (E1, E2, d) => { const L = []; for (let i = 1; i < 6; i++) { const u = i / 6, r = (i % 2 ? .75 : .1) + hash(i + sd * 3) * .45; L.push([lerp(E1[0], E2[0], u) + d[0] * w * r, lerp(E1[1], E2[1], u) + d[1] * w * r]); } return L; };
  const e = Q[n], q = Q[n - 1], s = Q[0], r = Q[1], de = [(e[0] - q[0]), (e[1] - q[1])], ds = [(s[0] - r[0]), (s[1] - r[1])], u = (v) => { const h = hypot(...v) || 1; return [v[0] / h, v[1] / h]; }, end = o.end !== false ? fray(A[n], B[n], u(de)) : [], start = o.start ? fray(B[0], A[0], u(ds)) : [];
  const d = poly([...A, ...end, ...B.slice().reverse(), ...start]);
  let inn = fillP(brushD(B.map((p, i) => [lerp(p[0], Q[i][0], .45), lerp(p[1], Q[i][1], .45)]), B.map(() => w * .5)), G.tieS, .85);
  for (const [v, c, a, ww] of [[.62, G.tieL, .8, .07], [.2, G.tieL, .45, .05], [-.25, INKG, .6, .06]]) inn += tap(A.map((p, i) => [lerp(Q[i][0], p[0], v), lerp(Q[i][1], p[1], v)]), w * ww * 1.6, c, a);
  for (let i = 1; i < n; i += 2) { const p = Q[i], N = nrm(Q[i - 1], Q[i + 1]), h = w * .3 * hash(i + sd); inn += ln([[p[0] + N[0] * h, p[1] + N[1] * h], [p[0] - N[0] * w * .3, p[1] - N[1] * w * .3]], w * .04, INKG, .4); if (hash(i * 9 + sd) > .55) inn += oval(p[0] + N[0] * w * .2, p[1] + N[1] * w * .2, w * .09, w * .06, G.mudL, .8); }
  return form(d, G.tie, lw, inn, INKG) + (o.end !== false ? threads(e, u(de), w, sd) : "") + (o.start ? threads(s, u(ds), w, sd + 4) : "");
}
const ln = (P, w, c, a = 1) => `<path d="M${P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` stroke-opacity="${a}"` : ""}/>`;
const threads = (e, d, w, sd) => { let s = ""; for (let i = 0; i < 4; i++) { const a = (hash(sd * 3 + i) - .5) * 1.5, c = cos(a), q = sin(a), v = [d[0] * c - d[1] * q, d[0] * q + d[1] * c], L = w * (.7 + hash(sd + i * 7) * .7), o = [e[0] - d[1] * w * (i / 3 - .5) * .7, e[1] + d[0] * w * (i / 3 - .5) * .7]; s += tap([o, [o[0] + v[0] * L * .6, o[1] + v[1] * L * .6], [o[0] + v[0] * L + d[1] * w * .2, o[1] + v[1] * L]], max(1.6, w * .09), G.tieS); } return s; };
export function smooth(P) { if (P.length < 3) return P; const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let j = 0; j < 6; j++) { const u = j / 6, u2 = u * u, u3 = u2 * u, f = (k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3); O.push([f(0), f(1)]); } } O.push(P[P.length - 1]); return O; }
// the fat knot: two lobes and a hitch over them. r = half its width
export function knot(x, y, r, o = {}) {
  const a = (o.a ?? 0) * 180 / PI, sq = 1 - (o.loose ?? 0) * .25, lw = o.lw ?? max(2.5, r * .13), L = blob(-r * .5, r * .05, r * .72, r * .6 * sq, 3 + (o.seed ?? 1)), Q = blob(r * .52, -r * .04, r * .7, r * .62 * sq, 5 + (o.seed ?? 1)), M = cv([[-r * .34, -r * .78], [r * .2, -r * .84], [r * .46, -r * .1], [r * .3, r * .72], [-r * .22, r * .84], [-r * .44, r * .06]]);
  const folds = (cx, dir) => [0, 1, 2].map((i) => tap([[cx + dir * r * .1, -r * .36 + i * r * .32], [cx + dir * r * .36, -r * .2 + i * r * .2], [cx + dir * r * .56, -r * .02 + i * r * .06]], r * .1, INKG, .8)).join("");
  return `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(a)})">` + form(L, G.tie, lw, oval(-r * .5, r * .5, r * .8, r * .4, G.tieS) + folds(-r * .35, -1) + tap([[-r * .95, -r * .2], [-r * .6, -r * .42], [-r * .3, -r * .4]], r * .12, G.tieL, .8), INKG) + form(Q, G.tie, lw, oval(r * .55, r * .5, r * .8, r * .4, G.tieS) + folds(r * .35, 1) + tap([[r * .4, -r * .42], [r * .7, -r * .42], [r * .98, -r * .16]], r * .12, G.tieL, .8), INKG)
    + form(M, G.tie, lw, oval(r * .2, r * .3, r * .34, r * .8, G.tieS, .9) + [-.16, .02, .2].map((v) => tap([[r * v, -r * .7], [r * (v + .06), 0], [r * (v - .02), r * .7]], r * .08, INKG, .7)).join("") + tap([[-r * .22, -r * .6], [-r * .3, 0], [-r * .18, r * .5]], r * .12, G.tieL, .9) + oval(-r * .05, -r * .45, r * .1, r * .06, G.mudL), INKG) + `</g>`;
}
// a strip wound round a body: rx = half width there, sag = how round it runs (seen from above +), front half only
export function tie(q) {
  const { x = 0, y = 0, rx = 100, sag = 20, h = 30, turns = 1, t = 0, a = 0 } = q, sd = q.seed ?? 1, lw = q.lw ?? 4, kx = q.knot ?? .2, gone = q.gone ?? 0; if (gone >= 1) return "";
  let s = ""; const bite = q.bite ?? 1, arc = (o, rr = rx) => Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return [u * rr, o + sag * (1 - u * u) + (hash(i + sd * 5) - .5) * h * .1]; });
  if (bite) { const tp = [.05, .5, .8, .95, 1, .95, .8, .5, .05]; s += fillP(brushD(arc(h * .5 * turns + 4, rx * .97), tp.map((v) => v * h * .62)), G.clD, .8) + fillP(brushD(arc(-h * .5 * turns - 2, rx * .97), tp.map((v) => v * h * .3)), G.clD, .5); }
  for (let i = turns - 1; i >= 0; i--) { const o = (i - (turns - 1) / 2) * h * .8, tl = (i % 2 ? 1 : -1) * h * .12 * (turns > 1 ? 1 : 0), P = arc(o).map((p, j) => [p[0], p[1] + (j / 8 - .5) * tl * 2]); s += strip(P, h, { seed: sd + i * 3, end: false, twist: .18, lw, n: 16 }); }
  const kp = [kx * rx, sag * (1 - kx * kx) + 0], L = h * (q.len ?? 3.2), w1 = sin(t * 1.7 + sd) * .14 + (q.swing ?? 0), end = (dx, l, wv) => strip([kp, [kp[0] + dx * h * .7 + wv * l * .3, kp[1] + l * .42], [kp[0] + dx * h * .55 + wv * l * .8, kp[1] + l * .8], [kp[0] + dx * h * .9 + wv * l * 1.2, kp[1] + l]], h * .8, { seed: sd + dx, twist: .9, lw });
  if (q.ends !== 0) s += end(-.7, L * .8, w1) + end(1, L, w1 * 1.2); s += knot(kp[0], kp[1], h * (q.fat ?? 1.05), { seed: sd, loose: q.loose ?? 0, a: q.ka ?? 0, lw });
  return `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(a * 180 / PI)})"${gone > 0 ? ` opacity="${R1(1 - gone)}"` : ""}>${s}</g>`;
}

// ---------- the head in the round: x right, y down, z to us; (0, 0) = between the eyes
const surf = (x, y) => 156 * Math.sqrt(max(.02, 1 - (x / 218) ** 2 - ((y - 40) / 380) ** 2));
const proj = (yaw, pitch) => { const c = cos(yaw), s = sin(yaw), cp = cos(pitch), sp = sin(pitch); return (x, y, z) => { const zz = z ?? surf(x, y), X = x * c + zz * s, Z = zz * c - x * s; return [X, (y - 40) * cp + (Z - 60) * sp + 40]; }; };
const mir = (P) => P.map(([x, y, z]) => [-x, y, z]);
const both = (R) => [...R, ...mir(R).reverse()];

function eye(p, side, o) {
  const { look, bulge, t, shSide, soft, blink } = o, sh = side === shSide, cx = side * 90, lid = clamp(blink), k = lerp(.8, 1, bulge), rx = 45 * k, ry = lerp(22, 37, bulge) * (1 - lid * .94), z = surf(cx, 0);
  const E = (u, v, g = 1) => p(cx + side * u * rx * g, v * ry * g + u * -side * side * 2, z + 10 * (1 - u * u) - abs(u) * 8), ring = (g, up = 1, dn = 1) => cv(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, s = sin(a); return E(cos(a) * g, s * (s < 0 ? up : dn) * g * (1 - .1 * abs(cos(a)) ** 3)); }));
  let s = "";
  // the socket: dark, bruised, sunk
  const sock = (g, c, a, dy = 0) => fillP(cv(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU, r = 1 + .07 * sin(i * 2.4 + side); return p(cx + side * (4 + cos(q) * 66 * g * r), dy + 4 + sin(q) * (sin(q) > 0 ? 62 : 56) * g * r); })), c, a);
  s += sock(1.16, G.skS, .55 - soft * .2) + sock(1, sh ? G.sockD : G.sock, (sh ? .92 : .8) - soft * .35) + sock(.86, sh ? "#0c0a10" : G.sockD, (sh ? .75 : .5) - soft * .3, -7);
  if (sh && soft < .5) s += fillP(cv([[-60, -46], [-10, -70], [48, -66], [76, -20], [70, 24], [50, -4], [30, -34], [-20, -40]].map(([u, v]) => p(cx + side * u, v))), "#08080c", .85);
  // folds round it, on the skin
  for (let i = 0; i < 5; i++) { const r = 1.2 + i * .2; s += tap(Array.from({ length: 7 }, (_, j) => { const q = .28 + j / 6 * 2.5; return p(cx + side * (cos(q) * 56 * r), 8 + sin(q) * 46 * r + i * 3); }), 4.6 - i * .5, i % 2 ? G.skD : INKG, i ? .75 : .9); }
  s += hatch(Array.from({ length: 8 }, (_, j) => { const q = .4 + j / 7 * 2.3; return p(cx + side * (cos(q) * 50), 6 + sin(q) * 42); }), 22, 15, [side * .12, 1], 2.6, INKG, { a: .7, seed: side + 4 });
  s += tap(Array.from({ length: 6 }, (_, j) => { const q = .7 + j / 5 * 1.9; return p(cx + side * (cos(q) * 66), 14 + sin(q) * 56); }), 4, G.skL, .75);
  // the ball, pushed out
  const lookP = E(clamp(look[0] * side, -1, 1) * .4, clamp(look[1], -1, 1) * .34), ir = lerp(17, 16, bulge) * (1 + (o.wide ?? 0) * -.12);
  let inn = fillP(ring(1.02), G.eye) + fillP(cv([[-1.05, -.2], [-.4, -.62], [.4, -.62], [1.05, -.2], [1.1, -1.2], [-1.1, -1.2]].map(([u, v]) => E(u, v))), G.eyeS, .9) + fillP(cv([[-1.1, .5], [-.5, .62], [.4, .66], [1.1, .4], [1, 1.2], [-1, 1.2]].map(([u, v]) => E(u, v))), G.eyeS, .7);
  for (let i = 0; i < 9; i++) { const a = [.1, .5, -.4, 2.7, 3.3, 3.8, 1.2, 1.9, -1.1][i], q = [cos(a), sin(a)], b = E(q[0] * 1, q[1] * .98), m = E(q[0] * .8 + .06 * sin(i * 5), q[1] * .78 + .07 * cos(i * 3)), e = E(q[0] * .6, q[1] * .56); inn += tap([b, m, e], 2.6, G.vein, .75 - soft * .4); }
  inn += oval(lookP[0], lookP[1], ir, ir, G.iris) + `<circle cx="${R1(lookP[0])}" cy="${R1(lookP[1])}" r="${R1(ir)}" fill="none" stroke="${INKG}" stroke-width="4"/>` + tap([[lookP[0] - ir * .6, lookP[1] + ir * .3], [lookP[0], lookP[1] + ir * .7], [lookP[0] + ir * .6, lookP[1] + ir * .3]], 3, G.irisL) + oval(lookP[0], lookP[1], ir * .55, ir * .55, G.pupil) + oval(lookP[0] - ir * .4, lookP[1] - ir * .5, ir * .36, ir * .32, "#ffffff") + oval(lookP[0] + ir * .5, lookP[1] + ir * .45, ir * .16, ir * .14, "#ffffff", .8);
  s += fillP(ring(1.22, 1.06, 1.12), G.rimD) + fillP(ring(1.13, 1.04, 1.1), G.rim) + form(ring(1), G.eye, 5, inn, INKG);
  if (lid > .05) s += form(cv([[-1.16, 0], [-.6, -.9], [0, -1.15], [.6, -.9], [1.16, 0]].map(([u, v]) => p(cx + side * u * rx, v * 37)).concat([[.6, .1], [0, .2], [-.6, .1]].map(([u, v]) => p(cx + side * u * rx, lerp(-34, 12, lid) + v * 14)))), G.skS, 4, "", INKG);
  // lids: a hard dark rim over it, a wet one under it
  s += tap([[-1.16, .16], [-.75, -.66], [0, -1.08], [.75, -.66], [1.2, .12]].map(([u, v]) => E(u, v)), 9.5, INKG) + tap([[-1.1, .3], [-.5, .98], [.1, 1.1], [.7, .86], [1.16, .2]].map(([u, v]) => E(u, v)), 5.5, INKG) + tap([[-.8, .62], [-.2, .93], [.4, .9]].map(([u, v]) => E(u, v)), 4.2, "#ffffff", .85);
  // a tear or rain that runs
  const d = o.down, a0 = E(side * -.1 * side, 1.1), run = (t * .23 + side * .31 + 2) % 1, R = 74 * ss(min(1, run * 1.5)), th = [a0, [a0[0] + d[0] * R * .5 + 3, a0[1] + d[1] * R * .5], [a0[0] + d[0] * R, a0[1] + d[1] * R]];
  s += tap(th, 6.5, INKG, .55) + tap(th, 4, G.wet, .95) + oval(th[2][0], th[2][1], 5, 7, G.wet) + oval(th[2][0] - 1.4, th[2][1] + 1, 1.8, 2.6, "#ffffff"); return s;
}

function mouth(p, o) {
  const { open, earth, t, down, soft, shSide } = o, W = lerp(50, 72, clamp(open)), H = lerp(8, 82, clamp(open)), cy = lerp(196, 232, clamp(open)), wob = (i) => 1 + .05 * sin(i * 2.7), z = 150;
  const Q = (u, v) => p(u * W, cy + v * H, z - abs(u) * 26 - max(0, v) * 22), ring = (g = 1) => cv(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return Q(cos(a) * g * wob(i) * (sin(a) > 0 ? .94 : 1), sin(a) * g * wob(i + 5)); }));
  let s = "", out = "";
  // pulled skin round it
  s += fillP(ring(1.3), G.skS, .7) + fillP(ring(1.16), G.lip, .8 - soft * .45);
  for (let i = 0; i < 13; i++) { const a = PI * (1.04 + i / 12 * .92), q = [cos(a), sin(a)]; s += tap([Q(q[0] * 1.08, q[1] * 1.08), Q(q[0] * 1.26, q[1] * 1.22), Q(q[0] * (1.4 + .1 * (i % 3)), q[1] * (1.36 + .1 * (i % 2)))], 4.2 - soft * 2, i % 2 && soft < .5 ? INKG : G.skD, .85 - soft * .35, [1, .1]); }
  let inn = fillP(ring(.8), "#000000", .6);
  inn += tap([Q(-.86, -.35), Q(-.3, -.74), Q(.3, -.76), Q(.86, -.35)], 8, G.gum, .55);
  if (earth > .02) {
    const lvl = lerp(1.15, .02, earth), T = [], n = 15; for (let i = 0; i <= n; i++) { const u = i / n * 2.4 - 1.2; T.push(Q(u, lvl - .34 * cos(u * 1.4) + .09 * sin(i * 2.9))); }
    const L = [-1.3, 1.3].map((u) => Q(u, 1.5)); let e = "";
    for (let i = 0; i < 64; i++) { const u = (hash(i * 3.3) * 2 - 1) * 1.02, v = lvl - .25 * cos(u * 1.4) + hash(i * 7.7) * .95, c = Q(u, v), r = 4 + hash(i * 5.5) * 8, f = hash(i * 2.2); e += `<path d="${blob(c[0], c[1], r, r * .8, i, 7, .3)}" fill="${f > .74 ? G.earthL : f > .3 ? G.earth : G.earthD}" stroke="${G.earthD}" stroke-width="${f > .5 ? 2.4 : 1.4}"/>` + (f > .5 ? oval(c[0] - r * .3, c[1] - r * .35, r * .3, r * .2, G.mudL, .9) : ""); }
    inn += form(poly([...T, L[1], L[0]]), G.earthD, 4.5, e, INKG);
  } else inn += fillP(cv([Q(-.7, .75), Q(0, .3), Q(.7, .75), Q(0, 1.2)]), G.gum, .8);
  // spit strings
  if (open > .5) for (const [u, l] of [[-.42, .5], [-.2, .72], [.34, .44]]) inn += tap([Q(u, -.92), Q(u + .02, -.5), Q(u + .03, -.95 + l)], 3, G.wet, .75, [1, .3]);
  s += form(ring(1), G.mouth, 6.5, inn, INKG);
  // lower lip
  const lip = [[-.5, .98], [-.15, 1.1], [.3, 1.1], [.66, .84], [.56, 1.08], [.2, 1.3], [-.3, 1.26]].map(([u, v]) => Q(u, v)); s += form(cv(lip), G.lip, 3.6, tap([Q(-.3, 1.1), Q(.1, 1.16), Q(.5, 1)], 5, G.skH, .6), INKG);
  if (earth > .02) {
    // earth falls over the lip and runs down the chin
    for (const [u, l, w] of [[-.72, 60, 15], [-.38, 36, 11], [.02, 22, 9], [.82, 30, 9]]) { const a = Q(u, .72), q = l * earth, P = [[a[0], a[1] - 6], [a[0] + down[0] * q * .5 + 3, a[1] + down[1] * q * .5], [a[0] + down[0] * q, a[1] + down[1] * q]]; s += fillP(brushD(P, [w * 1.4, w, w * .8]), INKG) + fillP(brushD(P, [w * 1.4 - 6, w - 5, w * .8 - 4]), G.earth) + oval(P[2][0], P[2][1], w * .55, w * .6, G.earth) + oval(P[1][0] - w * .15, P[1][1], w * .16, w * .3, G.mudL); }
    for (let i = 0; i < 9; i++) { const c = Q(-1.25 + hash(i * 4.4) * 2.5, .9 + hash(i * 6.1) * .7), r = 2.5 + hash(i) * 4.5; s += `<path d="${blob(c[0], c[1], r, r * .8, i + 9, 6, .3)}" fill="${G.earth}" stroke="${INKG}" stroke-width="1.6"/>`; }
    // roots grow out of it
    const RT = [[-.7, .5, -.16, 176, 10], [-.5, .7, .05, 250, 9], [-.28, .7, .16, 150, 6], [.62, .05, 1.2, 104, 6], [.82, .25, .95, 92, 5], [.7, .45, .55, 190, 8], [.45, .5, .3, 104, 5]];
    RT.forEach(([u, v, a, l, w], i) => { const b = Q(u, v), sw = .07 * sin(t * 1.3 + i * 2), dx = down[0] * cos(a + sw) + down[1] * sin(a + sw), dy = down[1] * cos(a + sw) - down[0] * sin(a + sw), L = l * earth, P = [b]; for (let j = 1; j <= 5; j++) { const q = j / 5; P.push([b[0] + lerp(dx, down[0], q * q * .7) * L * q + sin(j * 1.25 + i * 3) * 6, b[1] + lerp(dy, down[1], q * q * .7) * L * q ]); }
      const S = smooth(P), wd = S.map((_, j) => lerp(w, 1.3, (j / (S.length - 1)) ** .8) * min(1, .25 + j * .22)); let g = fillP(brushD(S, wd.map((q) => q + 4)), INKG) + fillP(brushD(S, wd), G.root) + tap(S.slice(0, -6).map((q) => [q[0] + w * .24, q[1]]), w * .26, G.rootD, .7);
      for (const j of [2, 3]) { const c = P[j], dd = j % 2 ? 1 : -1, e = [[c[0], c[1]], [c[0] + dd * 9 + down[0] * 8, c[1] + down[1] * 9], [c[0] + dd * 15 + down[0] * 24, c[1] + down[1] * 25]]; g += tap(e, 5, INKG, 1, [1, .4]) + tap(e, 2.6, G.root, 1, [1, .4]); } out += g; });
  } return { s, out };
}

export function graHead(q) {
  const { x = 540, y = 700, k = 1, roll = 0, yaw = 0, pitch = 0, look = [0, 0], open = 1, bulge = 1, earth = 1, push = 0, hood = 1, lit = -1, dark = 1, t = 0, blink = 0, soft = 0, sway = 0, bruise = 1 } = q;
  if (soft > 0 && !q.kept) { const keep = { ...G }, W = { sk: "#c9a98c", skS: "#94745f", skD: "#5a443e", skL: "#ead0b2", skH: "#fff0d8", lip: "#a87468", rim: "#b07a72", rimD: "#7c4c4c", sock: "#7a5a56", sockD: "#4a3438", eye: "#fbf6ec", eyeS: "#d8c4b8" }; for (const n in W) G[n] = mix(G[n], W[n], soft * .8); try { return graHead({ ...q, kept: 1 }); } finally { Object.assign(G, keep); } }
  const p = proj(clamp(yaw, -1.1, 1.1), clamp(pitch, -.8, .8)), S = (L) => L.map((a) => p(...a)), sh = -lit, down = [sin(roll), cos(roll)], jw = lerp(-52, 0, clamp(open)), o = { look, bulge, t, shSide: sh, soft, blink, down, open, earth, wide: q.wide };
  const m = (L, s = sh) => L.map(([a, b, c]) => [a * s, b, c]);                      // points given for the right side, put on side s
  const top = lerp(-140, -206, push), jy = (v) => v + jw * clamp((v - 200) / 130);
  // ----- skin
  const faceEdge = hood ? both([[0, top, 118], [66, top + 6, 112], [128, top + 62, 98], [160, 8, 80], [166, 110, 74], [152, 214, 76], [116, jy(306), 84], [62, jy(352), 96], [16, jy(364), 100]]) : both([[0, -248, 40], [92, -232, 30], [150, -160, 10], [172, -60, 0], [168, 70, 4], [156, 170, 14], [128, jy(262), 40], [84, jy(330), 70], [30, jy(364), 90]]);
  const FP = S(faceEdge), Fd = cv(FP); let f = "";
  f += fillP(cv(S(m([[60, -260], [220, -200], [230, 380], [40, 400], [46, 330], [84, 240], [70, 160], [110, 90], [70, 20], [50, -60]]))), G.skS, .62);
  f += fillP(cv(S(m([[-120, 96], [-92, 150], [-86, 220], [-104, 290], [-150, 320], [-190, 200], [-160, 110]]))), G.skS, .85) + fillP(cv(S(m([[-134, 140], [-110, 190], [-112, 260], [-140, 300], [-180, 210]]))), G.skD, .8 - soft * .4);
  // forehead: folds, then the bruise
  if (bruise > 0 && (push > .02 || !hood)) { const T = hood ? -190 : -224, D = S([[-128, -92], [-146, -130], [-120, T + 30], [-50, T], [40, T - 4], [118, T + 26], [148, -128], [124, -78], [70, -66], [16, -92], [-36, -70], [-90, -60]]); f += fillP(cv(D), G.br, .72 * bruise) + fillP(cv(S([[-96, -104], [-112, -150], [-60, T + 24], [40, T + 18], [104, -156], [92, -100], [30, -112], [-40, -92]])), G.brD, .85 * bruise) + fillP(cv(S([[-20, -120], [-34, -156], [18, -176], [54, -146], [40, -114]])), "#0c0612", .8 * bruise);
    for (let i = 0; i < 16; i++) { const c = p(-118 + hash(i * 3.1) * 236, -90 - hash(i * 5.7) * 110), r = 3 + hash(i) * 8; f += oval(c[0], c[1], r, r * .7, i % 3 ? G.brL : G.brD, .6 * bruise); } f += tap(S([[-30, -148], [2, -140], [34, -152]]), 5, "#0a0410", .9) + tap(S([[-8, -168], [4, -144], [-4, -120]]), 4, "#0a0410", .8) + tap(S([[-118, -150], [-90, -178], [-50, -194]]), 5, G.brL, .8); }
  if (hood && push < 1) f += fillP(cv(S([[-150, -210], [-140, top + 34], [-70, top + 14], [0, top + 22], [70, top + 12], [140, top + 36], [150, -210]])), G.brD, .55 * (1 - push));
  for (let i = 0; i < 6; i++) { const yy = -84 - i * 21, w = 118 - i * 4; if (hood && yy < top - 4) continue; f += tap(S([[-w, yy + 22], [-w * .6, yy + 2], [-w * .26, yy - 9], [0, yy + 9], [w * .26, yy - 10], [w * .6, yy + 1], [w, yy + 20]]), 5.2 - i * .4, INKG, .8) + tap(S([[-w * .8, yy + 18], [-w * .5, yy + 7], [-w * .22, yy - 1]]), 3.4, G.skL, .7); }
  // sockets and eyes
  f += eye(p, sh, o) + eye(p, -sh, o);
  // brows: thin white hairs, inner ends pulled up
  for (const s of [-1, 1]) { const B = S([[s * 26, -66], [s * 54, -74], [s * 92, -66], [s * 134, -36]].map((a, i) => [a[0], a[1] + (1 - bulge) * 8])); f += tap(B, 13, G.skD, .8) + hatch(B, 17, 17, [s * .8, -.5], 3.4, INKG, { seed: s + 6, a: .8 }) + hatch(B, 15, 15, [s * .85, -.45], 3, s === sh ? G.hairS : G.hairL, { seed: s + 8 }); f += tap(S([[s * 12, -36], [s * 19, -58], [s * 14, -84], [s * 26, -104]]), 5.4, INKG, .85) + tap(S([[s * 30, -48], [s * 34, -60], [s * 32, -80]]), 3.6, INKG, .6);
    for (let i = 0; i < 5; i++) f += tap(S([[s * 142, 2 + i * 9], [s * 158, -4 + i * 13], [s * 172, -12 + i * 20]]), 3.6, INKG, .75); }
  // cheeks: long hanging folds
  for (const s of [-1, 1]) { const c = s === sh; f += tap(S([[s * 40, 104], [s * 72, 132], [s * 96, 186], [s * 98, jy(246)], [s * 82, jy(300)]]), 8.5, INKG, .92) + tap(S([[s * 32, 92], [s * 58, 118], [s * 82, 160]]), 5, G.skL, c ? .2 : .75) + tap(S([[s * 76, 112], [s * 104, 146], [s * 118, 200], [s * 112, jy(262)]]), 5.4, INKG, .8) + tap(S([[s * 110, 104], [s * 132, 150], [s * 138, 214], [s * 124, jy(290)]]), 5, INKG, .7) + tap(S([[s * 58, 96], [s * 86, 104], [s * 122, 84]]), 4.6, INKG, .7) + tap(S([[s * 140, 70], [s * 152, 130], [s * 150, 200]]), 4, INKG, .6);
    f += hatch(S([[s * 100, 150], [s * 116, 200], [s * 112, jy(270)]]), 16, 24, [s, .25], 3, INKG, { a: .75, seed: s + 2 }); if (!c) f += fillP(cv(S([[s * 64, 82], [s * 104, 78], [s * 130, 62], [s * 126, 82], [s * 96, 98]])), G.skH, .6) + tap(S([[s * 92, 190], [s * 104, 230], [s * 96, jy(280)]]), 5, G.skL, .7); }
  // nose: one black flank, a bony ridge
  const N = (a, b, z) => p(a * (b > 60 ? 1.22 : 1), b, 150 + z);
  f += fillP(cv([N(sh * 12, -54, 4), N(sh * 34, -30, -6), N(sh * 30, 30, 0), N(sh * 34, 78, 0), N(sh * 42, 100, -4), N(sh * 35, 120, 0), N(sh * 16, 119, 30), N(sh * 20, 98, 48), N(sh * 13, 56, 34), N(sh * 9, 0, 16)]), "#0b0b10", lerp(.94, .55, soft));
  f += tap([N(-sh * 16, -44, 6), N(-sh * 17, 0, 14), N(-sh * 14, 50, 32), N(-sh * 24, 88, 32)], 4.6, G.skD, .9) + tap([N(-sh * 2, -30, 16), N(-sh * 1, 30, 32), N(-sh * 1, 80, 60)], 8, G.skH, .85) + oval(...N(-sh * 3, 88, 64), 9, 7, G.skH, .95);
  f += tap([N(-sh * 24, 86, 26), N(-sh * 42, 98, 4), N(-sh * 42, 114, 0), N(-sh * 28, 118, 14), N(-sh * 12, 112, 46), N(0, 120, 54), N(sh * 16, 112, 46), N(sh * 32, 120, 8)], 7, INKG) + fillP(cv([N(-sh * 30, 114, 14), N(-sh * 19, 106, 30), N(-sh * 8, 113, 42), N(-sh * 18, 119, 28)]), INKG) + tap([N(-sh * 12, 20, 24), N(-sh * 2, 14, 30), N(sh * 6, 20, 26)], 3.4, INKG, .6);
  f += tap(S([[-7, 128, 156], [-9, 140, 154], [-7, 150, 152]]), 4, INKG, .7) + tap(S([[8, 128, 156], [9, 140, 154], [8, 150, 152]]), 4, INKG, .7);
  const MO = mouth(p, o); f += MO.s;
  // chin
  f += tap(S([[-46, jy(328)], [-16, jy(338)], [22, jy(336)], [50, jy(322)]]), 5, INKG, .7) + oval(...p(-sh * 14, jy(346)), 20, 8, G.skL, .8) + tap(S([[-70, jy(300)], [-52, jy(330)], [-22, jy(352)]]), 4.4, INKG, .7);
  // spots, wet glints, earth in the folds
  for (let i = 0; i < 26; i++) { const a = -150 + hash(i * 1.9) * 300, b = -70 + hash(i * 4.3) * 380, c = p(a, b); if (abs(a) < 80 && b > 130) continue; f += oval(c[0], c[1], 1.5 + hash(i * 8) * 3, 1.3 + hash(i * 9) * 2, i % 3 === 0 ? G.earthD : G.skD, .7); }
  // the black side
  const bl = lerp(26, 0, dark); if (dark > 0) { const I = S(m([[168 + bl, -260, 60], [126 + bl, -120, 90], [140 + bl, -30, 80], [136 + bl, 40, 90], [116 + bl, 96, 100], [122 + bl, 170, 90], [106 + bl, jy(250), 96], [92 + bl, jy(316), 90], [60 + bl, 400, 80]])), O = S(m([[270, 420, 0], [270, -280, 0]])); f += fillP(cv([...I, ...O], [0, I.length - 1, I.length, I.length + 1]), "#07070b", .95 * dark) + hatch(dense(I, 24), 46, 34, [-sh, .18], 4.2, "#07070b", { a: .9 * dark, seed: 4 }); }
  let s = "", back = "";
  const A = hood ? tiedHood(p, FP, { ...q, sh, down, t, sway, push, top }) : looseHair(p, { ...q, sh, down, t, sway });
  back = A.back; s += A.under + form(Fd, G.sk, 6.5, f + A.onSkin, INKG) + A.over + MO.out;
  const g = (v) => (v ? `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(roll * 180 / PI)}) scale(${R1(k * 1000) / 1000})">${v}</g>` : ""); return { back: g(back), svg: g(s), at: (a, b, c) => { const v = p(a, b, c), C = cos(roll), Z = sin(roll); return [x + k * (v[0] * C - v[1] * Z), y + k * (v[0] * Z + v[1] * C)]; } };
}

// the sheet over her head: knotted on top like a sack
const OUTL = [[-34, -300], [-120, -266], [-202, -176], [-244, -56], [-247, 78], [-220, 196], [-172, 292], [-112, 366], [-84, 424]], OUTR = [[34, -300], [128, -268], [208, -184], [248, -64], [252, 72], [230, 196], [180, 296], [118, 368], [86, 424]];
function tiedHood(p, FP, o) {
  const { sh, down, t, push, sway } = o, n = FP.length / 2, IR = FP.slice(0, n), IL = FP.slice(n).reverse(), yw = p(0, 0, 100)[0] * .1, sft = (L) => L.map(([a, b]) => [a + yw, b]);
  const oL = dense(smooth(sft(OUTL)), 24), oR = dense(smooth(sft(OUTR)), 24), iL = dense(smooth([[FP[0][0] - 2, FP[0][1]], ...IL]), 24), iR = dense(smooth(IR), 24), at = (s, v, u) => { const a = along(s < 0 ? oL : oR, u), b = along(s < 0 ? iL : iR, u); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }, fold = (s, v0, v1, u0, u1, nn = 8) => Array.from({ length: nn }, (_, i) => { const u = i / (nn - 1); return at(s, lerp(v0, v1, u), lerp(u0, u1, u)); });
  const outline = [...oL.slice().reverse(), ...oR], d = cv(outline, [0, outline.length - 1]) , hole = cv(FP), id = uid("h");
  const rimT = [...iL.slice(0, 13).reverse(), ...iR.slice(0, 13)]; let f = ""; const lt = -sh, hv = lerp(.66, .3, o.dark ?? 1);
  // shadow in the cloth
  f += fillP(cv([...fold(lt, .62, .72, .08, 1), ...fold(lt, 1.05, 1.05, 1, .05)]), G.clS, .95) + fillP(cv([...fold(lt, 0, .1, .5, 1), ...fold(lt, .3, .0, 1, .45)]), G.clS, .8);
  f += fillP(cv([...fold(sh, .1, .2, .04, 1), ...fold(sh, 1.06, 1.06, 1, 0)]), G.clS, .9);
  f += fillP(cv([...fold(sh, hv, hv + .12, .16, 1), ...fold(sh, .88, .84, 1, .2)]), "#0a090d", .93) + hatch(fold(sh, hv, hv + .12, .16, 1, 14), 40, 34, [lt, -.2], 4.4, "#0a090d", { a: .9 });
  // folds from the knot down both sides
  for (const s of [-1, 1]) { const c = s === sh; for (let i = 0; i < 9; i++) { const v = .1 + i * .1, a = hash(i * 3 + s), u0 = .02 + a * .1, u1 = .34 + hash(i * 5 + s) * .5; if (c && v > .3 && v < .85) continue; f += tap(fold(s, v * .8 + .1, v, u0, u1), 7.5 - (i % 3) * 1.8, i % 2 ? INKG : G.clD, .88, [1, .1]); if (i % 2) f += tap(fold(s, v * .8 + .14, v + .05, u0 + .02, u1 * .9), 6, G.clL, .9); }
    for (let i = 0; i < 6; i++) { const v = .16 + i * .14; f += tap(fold(s, v, v * .9 + .06, 1, .62 + hash(i + s * 3) * .2), 7, INKG, .85, [1, .1]); } }
  // the end that runs across the forehead
  const cr = [[yw + 10 * lt, -292], [lt * 70 + yw, -236], [along(iL, .02)[0] + lt * 78, o.top - 34], [lt * 142 + yw * 2, -78]]; f += fillP(cv([...smooth(cr), [lt * 178 + yw, -110], [lt * 120 + yw, -220]]), G.clS, .8) + tap(smooth(cr), 9, INKG, .95) + hatch(smooth(cr), 20, 22, [lt * .8, .4], 3.2, INKG, { a: .7 });
  for (let i = 0; i < 5; i++) f += tap([[yw + sh * (6 + i * 5), -290], [yw + sh * (50 + i * 28), -226 + i * 4], [yw + sh * (108 + i * 22), -160 + i * 16], [yw + sh * (150 + i * 16), -80 + i * 24]], 6.4 - i * .5, i % 2 ? G.clD : INKG, .85, [1, .1]) + (i % 2 ? "" : tap([[yw + sh * (24 + i * 8), -274], [yw + sh * (66 + i * 26), -214 + i * 4], [yw + sh * (116 + i * 20), -146 + i * 16]], 7, G.clL, .9));
  for (let i = 0; i < 7; i++) { const a = (i / 6 * 2 - 1), e = along(rimT, .5 + a * .3); f += tap([[yw + a * 26, -288], [lerp(yw + a * 26, e[0], .45) + a * 26, lerp(-288, e[1], .45)], [e[0] + a * 8, e[1] - 16]], 6.5 - (i % 3) * 1.4, i % 2 ? INKG : G.clD, .8, [1, .1]) + tap([[yw + a * 26 + 8, -286], [lerp(yw + a * 26, e[0], .4) + a * 24 + 11, lerp(-288, e[1], .4)], [lerp(yw, e[0], .8) + 10, lerp(-288, e[1], .76)]], 7, G.clL, .85, [1, .1]); }
  // weave, earth, wet
  for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, c = at(s, .12 + hash(i * 3.7) * .8, hash(i * 1.3)), l = 5 + hash(i) * 9; f += ln([c, [c[0] + l, c[1] + (hash(i * 6) - .5) * 3]], 1.5, G.clD, .4); }
  for (const s of [-1, 1]) { for (let i = 0; i < 15; i++) { const u = i < 8 ? .52 + hash(i * 2.9 + s) * .5 : .08 + hash(i * 3.9 + s) * .4, v = i < 8 ? .3 + hash(i * 7.3) * .7 : .78 + hash(i * 7.3) * .24, c = at(s, v, u), r = 7 + hash(i * 4.1 + s) * (i < 8 ? 22 : 11); f += `<path d="${blob(c[0], c[1], r * .7, r, i + s, 9, .4)}" fill="${i % 3 ? G.mud : G.mudD}" fill-opacity="${i < 8 ? .55 : .7}"/>`; } }
  for (const [v, u, l, w] of [[.2, .3, 90, 13], [.42, .5, 60, 10], [.12, .62, 70, 11], [.55, .18, 50, 9]]) { const c = at(lt, v, u), P = [c, [c[0] + down[0] * l * .5 + 5, c[1] + down[1] * l * .5], [c[0] + down[0] * l, c[1] + down[1] * l]]; f += drip(P, w * 1.15); }
  f += tap(fold(lt, .05, .05, .06, .8, 12), 11, G.clC, .95) + tap(fold(sh, .06, .06, .12, .75, 12), 8, G.clC, .55);
  let over = `<clipPath id="${id}"><path d="${d}${hole}" clip-rule="evenodd"/></clipPath><path d="${d}${hole}" fill="${G.cl}" fill-rule="evenodd"/><g clip-path="url(#${id})">${f}</g><path d="${d}" fill="none" stroke="${INKG}" stroke-width="8" stroke-linejoin="round"/>`;
  // the hem round the face: thick, wet, brown
  const rim = [...iL.slice().reverse(), ...iR]; over += tap(rim.map((q, i) => [q[0] + (q[0] < 0 ? -3 : 3), q[1]]), 15, INKG, 1, [.4, .4]) + tap(rim.map((q) => [q[0] * 1.045, q[1] - 3]), 9, G.clS, .95) + tap(iR.slice(3, 20).map((q) => [q[0] * 1.07, q[1]]), 5, sh > 0 ? G.mud : G.clL, .9) + tap(iL.slice(3, 20).map((q) => [q[0] * 1.07, q[1]]), 5, sh < 0 ? G.mud : G.clL, .9);
  const onSkin = fillP(brushD(rim.map((q) => [q[0] * .96, q[1] + 8]), rim.map((_, i) => 40 + 26 * (1 - abs(i / rim.length - .5) * 2))), "#0a090d", .62);
  // hair wisps out of the hood
  let hair = ""; for (let i = 0; i < 8; i++) { const s = i % 3 ? lt : sh, u = i < 2 ? .02 + i * .03 : .16 + hash(i * 3.1) * .26, b = at(s, 1.02, u), L = 60 + hash(i * 5.9) * 150, w = sin(t * .9 + i) * 8; hair += strand([b, [b[0] + down[0] * L * .4 - s * 12 + w * .3, b[1] + down[1] * L * .4], [b[0] + down[0] * L * .8 + s * 6 + w, b[1] + down[1] * L * .8], [b[0] + down[0] * L + s * 14 + w * 1.4, b[1] + down[1] * L]], 3.4); }
  // the sack ear and its strip
  const sw = sway + .05 * sin(t * 1.1), ear = [[-30, 0], [-58, -46], [-122, -84], [-150, -150], [-112, -176], [-84, -166], [-62, -196], [-18, -186], [10, -206], [54, -184], [80, -194], [122, -150], [110, -92], [54, -46], [30, 0]], kY = -306; let e = "";
  for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1, tp = [u * 118, -168 - 14 * sin(i * 2.6)], md = [u * 46, -62]; e += tap([[u * 22, 6], md, [lerp(md[0], tp[0], .55), -112], [tp[0] * .96, tp[1] + 20]], i % 2 ? 9 : 6, i % 2 ? INKG : G.clD, .88, [1, .1]); if (i % 2 === 0) e += tap([[u * 22 + 5, 0], [md[0] + 8, -64], [tp[0] * .85 + 10, -140]], 7, G.clL, .9); }
  e = fillP(cv([[sh * 4, 10], [sh * 26, -60], [sh * 60, -120], [sh * 52, -210], [sh * 170, -200], [sh * 150, -60], [sh * 40, 10]]), G.clS, .9) + fillP(cv([[sh * 18, 10], [sh * 60, -60], [sh * 100, -110], [sh * 170, -160], [sh * 140, -40]]), "#0a090d", .7) + e + tap(ear.slice(1, 7).map(([a, b]) => [a + 8, b + 9]), 9, G.clC, .9);
  const under = `<g transform="translate(${R1(yw)} ${kY}) rotate(${R1(sw * 57)}) scale(1.06)">` + form(cv(ear), G.cl, 8, e, INKG) + dropAt(-124, -84, 10, (t * .37) % 1, 300) + `</g>`;
  over = over + tie({ x: yw, y: kY + 6, rx: 60, sag: 12, h: 30, turns: 2, knot: .55 * sh, len: 3, t, seed: 7, bite: 0, swing: -roll2(down) * 1.2, fat: 1, lw: 5 }); return { back: "", under, onSkin, over: over + hair };
}
const drip = (P, w) => { const e = P[2]; return tap(P, w * 1.1, G.clC, .95, [.1, .45]) + oval(e[0], e[1], w * .62, w * .95, G.clC) + tap(P.map((q) => [q[0] - w * .14, q[1]]), w * .32, "#ffffff", .9) + oval(e[0] - w * .15, e[1] + w * .2, w * .2, w * .34, "#ffffff"); };
const roll2 = (d) => Math.asin(clamp(d[0], -1, 1));
const strand = (P, w) => { const S = smooth(P); return tap(S.map((q) => [q[0] + 2.4, q[1] + 1]), w + 1, INKG, .6, [1, .3]) + tap(S, w, G.hair, 1, [1, .3]); };
// the head without the sheet: long wet white hair
function looseHair(p, o) {
  const { sh, down, t, sway } = o, lt = -sh, len = o.hairLen ?? 620, T = p(0, -262, 30), cr = p(0, -230, 110), yw = p(0, 0, 100)[0]; const loc = (b, d, L, s, w, sd, bend = 0) => { const q = (u, off) => [b[0] + d[0] * L * u + off, b[1] + d[1] * L * u], wv = sin(t * .8 + sd) * 10 + sway * 160; return [b, q(.2, s * 16 + bend), q(.45, s * 8 + wv * .3 + bend), q(.72, -s * 10 + wv * .7), q(1, s * 6 + wv)]; };
  const lock = (P, w, sd, dark) => { const S = smooth(P), n = S.length, W = S.map((_, i) => w * (i / n < .14 ? .5 + i / n * 3.6 : 1) * (1 - (i / n) ** 2.2 * .94) + 1), d = brushD(S, W), of = (v) => S.map((q, i) => { const N = nrm(S[max(0, i - 1)], S[min(n - 1, i + 1)]); return [q[0] + N[0] * W[i] * v, q[1] + N[1] * W[i] * v]; }); return form(d, dark ? G.hairS : G.hair, 5, fillP(brushD(of(-.3 * sh), W.map((v) => v * .42)), G.hairS, .95) + tap(of(.28 * sh * -1 * -1 * lt * sh), w * .16, G.hairL, .95) + tap(of(.02), w * .07, INKG, .7) + tap(of(.22), w * .06, G.hairD, .8) + tap(of(-.24), w * .07, INKG, .75) + tap(of(-.38), w * .05, G.hairD, .8), INKG); };
  let back = "", over = "";
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, b = [yw * .1 + u * 178, -120 + abs(u) * 90]; back += lock(loc(b, down, len * (.86 + .22 * hash(i * 3)), u, 60, i), 66, i, i % 2 || u * sh > .2); }
  const under = form(cv([[-186 + yw * .1, 40], [-206 + yw * .1, -80], [-172 + yw * .1, -210], [-84 + yw * .15, -284], [yw * .2, -300], [90 + yw * .15, -284], [176 + yw * .1, -210], [208 + yw * .1, -80], [188 + yw * .1, 40]]), G.hairS, 8, fillP(cv([[lt * 210, 20], [lt * 200, -120], [lt * 100, -290], [0, -300], [lt * 60, -200], [lt * 150, -60]]), G.hair), INKG);
  for (const s of [-1, 1]) { const c = s === sh, E = p(s * 176, 26, -40); if (s * yw < 60) over += "";
    const side = (dx, y0, w, L, sd, bx) => { const b = [cr[0] + s * dx, cr[1] - 34 + dx * .1], e = p(s * (146 + bx), y0, 40), P = [b, [lerp(b[0], e[0], .5) + s * 24, lerp(b[1], e[1], .34) - 12], [e[0] + s * 14, e[1]], [e[0] + s * 10 + down[0] * L * .5, e[1] + down[1] * L * .5], [e[0] + s * 4 + down[0] * L * .8, e[1] + down[1] * L * .8], [e[0] - s * 8 + down[0] * L + sway * 120 + sin(t * .8 + sd) * 8, e[1] + down[1] * L]]; return lock(P, w, sd, c && sd % 2); };
    over += side(6, 40, 96, len * .74, 5 + s, 78) + side(4, -60, 84, len * .84, 1 + s, 46) + side(10, 30, 72, len, 4 + s, 26) + side(2, -110, 44, len * .5, 7 + s, 4);
    for (let i = 0; i < 3; i++) { const b = p(s * (64 + i * 26), -214 + i * 12, 90), L = 110 + hash(i * 7 + s) * 190; over += strand([b, [b[0] + s * 10, b[1] + 50], [b[0] + s * 14 + down[0] * L * .7, b[1] + down[1] * L * .7], [b[0] + s * 4 + down[0] * L, b[1] + down[1] * L + sin(t + i) * 4]], 2.8); } }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, a = .1 + i * .07; over += tap([[cr[0], cr[1] - 58], [cr[0] + s * 60, cr[1] - 54 + 26 * a], [cr[0] + s * (112 + a * 26), cr[1] - 10 + a * 110]], i % 3 ? 3.4 : 5, i % 3 ? G.hairD : INKG, .7) + (i % 4 === 0 ? tap([[cr[0] + lt * 20, cr[1] - 54], [cr[0] + lt * (70 + i * 5), cr[1] - 46], [cr[0] + lt * (130 + i * 4), cr[1] + 10]], 1, G.hairL, .01) : ""); }
  return { back, under, onSkin: fillP(cv([p(-170, -260, 60), p(-60, -214, 100), p(0, -232, 110), p(70, -212, 100), p(180, -260, 60)]), G.brD, .5), over };
}

// ---------- hands and feet of the dead: thin, long, bony, simple (five fingers, no nails)
// gHand: wrist at x, y, pointing along a (radians), k = 1: palm 58 long, middle finger 86. flip -1 = the other hand. -> { under: palm + thumb, over: fingers }
const POSE = { open: [[-20, 4, 4], [-6, 4, 4], [7, 4, 4], [21, 6, 6], [-58, 14, 1]], reach: [[-26, 26, 34], [-8, 30, 38], [9, 34, 40], [25, 36, 40], [-62, 30, 1]], grip: [[-8, 62, 60], [0, 66, 62], [9, 68, 62], [18, 70, 60], [-40, 64, 1]], point: [[-6, 2, 2], [4, 96, 88], [12, 100, 88], [20, 104, 88], [-30, 74, 1]], flat: [[-9, 2, 3], [-3, 2, 3], [3, 3, 3], [10, 3, 4], [-34, 10, 1]], stroke: [[-10, 24, 34], [3, 70, 78], [12, 80, 80], [20, 86, 80], [-34, 50, 1]], loose: [[-14, 18, 24], [-3, 22, 28], [8, 26, 30], [20, 30, 32], [-46, 26, 1]] };
export function gHand({ x, y, a = 0, k = 1, pose = "reach", to, u = 0, flip = 1, t = 0, lw = 4.4, grip = 0 }) {
  const A = POSE[pose], B = POSE[to ?? pose], Dg = PI / 180, LEN = [78, 86, 80, 64, 62], tr = (g) => `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(a / Dg)}) scale(${R1(k * 1000) / 1000} ${R1(k * flip * 1000) / 1000})">${g}</g>`;
  const fing = (i) => { const q = A[i].map((v, j) => lerp(v, B[i][j], u)), th = i === 4, b = th ? [14, -16] : [52 - abs(i - 1.2) * 4, -18 + i * 13], L = LEN[i], a0 = (q[0] + sin(t * 1.6 + i) * 1.5) * Dg, P = [b]; let an = a0, c = b; const seg = th ? [.52, .48] : [.42, .32, .26], cur = th ? [0, q[1]] : [q[1] * .35, q[1] * .65, q[2]]; seg.forEach((g, j) => { an += cur[j] * Dg * (th ? 1 : 1); const fs = 1 - .25 * clamp(q[1] / 100); c = [c[0] + cos(an) * L * g * fs, c[1] + sin(an) * L * g * fs]; P.push(c); });
    const w = th ? 18 : 17 - (i === 3 ? 2.5 : 0), S = smooth(P), n = S.length - 1, W = S.map((_, j) => { const v = j / n * (P.length - 1), f = abs(v - Math.round(v)); return w * (1 + .2 * (1 - min(1, f * 4)) * (Math.round(v) > 0 && Math.round(v) < P.length - 1 ? 1 : 0)) * (1 - .3 * j / n); }), e = S[n], d = brushD([...S, [e[0] + cos(an) * 2.5, e[1] + sin(an) * 2.5]], [...W, W[n] * .55]);
    let g = tap(S.map((v, j) => [v[0] - sin(a0) * W[j] * .22, v[1] + cos(a0) * W[j] * .22]), w * .45, G.skS, .9, [1, .4]) + tap(S.map((v, j) => [v[0] + sin(a0) * W[j] * .2, v[1] - cos(a0) * W[j] * .2]), w * .2, G.skL, .9); for (let j = 1; j < P.length - 1; j++) g += tap([[P[j][0] + 3, P[j][1] - w * .34], [P[j][0] - 1, P[j][1]], [P[j][0] + 3, P[j][1] + w * .3]], 1.9, INKG, .75) + oval(P[j][0] + 1, P[j][1] - w * .12, w * .2, w * .16, G.skH, .5); g += oval(e[0], e[1], w * .3, w * .3, G.mudD, .35); return form(d, G.sk, lw, g, INKG); };
  const palm = cv([[-20, -12], [8, -17], [34, -26], [56, -28], [65, -19], [68, -6], [68, 8], [62, 23], [50, 29], [28, 26], [6, 16], [-20, 12]]), pi = fillP(cv([[-10, 4], [30, 8], [60, 10], [60, 36], [20, 34], [-12, 18]]), G.skS, .85) + [0, 1, 2, 3].map((i) => tap([[8, -8 + i * 6], [32, -14 + i * 9.5], [56, -20 + i * 14]], 2.6, i % 2 ? INKG : G.skD, .7, [.2, .9]) + tap([[14, -11 + i * 6], [36, -17 + i * 9.5], [54, -23 + i * 14]], 2, G.skL, .8)).join("") + oval(4, 0, 9, 5, G.mud, .25);
  const rimP = (P) => tap(P, lw * 1.05, INKG, 1, [.5, .3]), sides = rimP([[-22, -12.5], [8, -17.5], [34, -26.5], [57, -29]]) + rimP([[-22, 12.5], [6, 16.5], [28, 26.5], [52, 30]]), kn = [0, 1, 2, 3].map((i) => tap([[60 - abs(i - 1.2) * 3, -24 + i * 13.5], [66 - abs(i - 1.2) * 4, -18 + i * 13.5], [61 - abs(i - 1.2) * 3, -11 + i * 13.5]], 2.6, INKG, .7) + oval(57 - abs(i - 1.2) * 4, -19 + i * 13.4, 5, 4, G.skH, .5)).join("");
  const pal = form(palm, G.sk, 0, pi, INKG) + sides + kn, F = [3, 2, 1, 0].map(fing).join(""); return grip ? { under: tr(fing(4) + pal), over: tr(F) } : { under: tr(fing(4) + F + pal), over: "" };
}
// a thin arm: from the gap to the wrist, elbow pushed out by el
export function gArm(a, b, { w = 30, el = .16, lw = 4.6 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = [lerp(a[0], b[0], .46) - dy * el, lerp(a[1], b[1], .46) + dx * el], S = smooth([a, m, b]), n = S.length - 1, W = S.map((_, i) => { const u = i / n; return w * (.95 + .22 * Math.exp(-(((u - .46) / .07) ** 2)) - .34 * u + .1 * Math.exp(-(((u - .97) / .05) ** 2))); }), of = (v) => S.map((q, i) => { const N = nrm(S[max(0, i - 1)], S[min(n, i + 1)]); return [q[0] + N[0] * W[i] * v, q[1] + N[1] * W[i] * v]; }), lo = dx >= 0 ? 1 : -1;
  let g = fillP(brushD(of(.28 * lo), W.map((v) => v * .5)), G.skS, .95) + fillP(brushD(of(.44 * lo), W.map((v) => v * .22)), G.skD, .9) + tap(of(-.3 * lo), w * .1, G.skH, .85) + tap(of(-.08).slice(1, 6), w * .08, INKG, .7) + tap(of(.06).slice(6), w * .1, INKG, .75) + tap(of(-.14).slice(7), w * .07, G.skD, .8) + tap(of(.2).slice(7, 12), w * .07, INKG, .7);
  g += hatch(of(.45 * lo).slice(2, 11), 14, w * .34, [0, -lo], w * .06, INKG, { a: .7 }); for (let i = 0; i < 8; i++) { const c = S[2 + Math.floor(hash(i * 3) * (n - 3))]; g += oval(c[0] + (hash(i) - .5) * w * .5, c[1] + (hash(i * 7) - .5) * w * .5, 2 + hash(i * 2) * w * .1, 1.6 + hash(i * 5) * w * .06, i % 3 ? G.skD : G.mud, .5); }
  return form(brushD(S, W), G.sk, lw, g, INKG);
}
// a long bare foot, sole on (x, y); dir 1 = toes to the right; lift = heel comes up; leg = how far the shin goes up
export function gFoot({ x, y, k = 1, dir = 1, lift = 0, leg = 130, front = .4, curl = 0, lw = 4 }) {
  const sk = (n) => n * (1 - front * .35); const d = cv([[sk(-34), -8], [sk(-30), -30], [sk(-16), -50], [sk(4), -48], [sk(28), -37], [sk(56), -26], [sk(74), -19], [sk(76), -4], [sk(50), 0], [sk(0), -1], [sk(-26), 0]]);
  let g = fillP(cv([[sk(-40), -14], [0, -14], [sk(50), -10], [sk(96), -8], [sk(90), 8], [sk(-40), 8]]), G.skS, .9) + tap([[sk(-4), -44], [sk(30), -26], [sk(66), -15]], 2.6, INKG, .7) + tap([[sk(2), -46], [sk(38), -29], [sk(70), -17]], 3, G.skL, .8) + tap([[sk(-14), -34], [sk(20), -18], [sk(52), -10]], 2.2, G.skD, .8) + oval(sk(-15), -36, 4, 5, G.skL, .8) + tap([[sk(-24), -26], [sk(-16), -22], [sk(-8), -27]], 2.6, INKG, .8);
  for (let i = 0; i < 7; i++) g += oval(sk(-30 + hash(i * 3) * 110), -2 - hash(i * 5) * 14, 4 + hash(i) * 7, 2.5 + hash(i * 2) * 3, i % 2 ? G.mud : G.mudD, .65);
  let toes = ""; for (let i = 4; i >= 0; i--) { const tx = sk(84 + (i === 0 ? 4 : 5 - i * 6.5)) + curl * (4 + i) - (i ? 0 : 2), ty = -8 - i * 5.2 * (.55 + front * .5), r = i === 0 ? 13 : 9.6 - i * .6; toes += form(cv([[tx - r * 1.7, ty - r * .7], [tx - r * .4, ty - r * .72], [tx + r * .5, ty - r * .95 - curl * 4], [tx + r * 1.3, ty], [tx + r * .4, ty + r * .75], [tx - r * 1.7, ty + r * .7]]), G.sk, lw * .72, oval(tx, ty + r * .6, r * 1.6, r * .5, G.skS) + oval(tx + r * .1, ty - r * .4, r * .4, r * .22, G.skH, .7), INKG); }
  const shin = leg ? gArm([sk(-12) - lift * 14, -leg], [sk(-10), -40], { w: 34, el: .02, lw }) : "";
  return `<g transform="translate(${R1(x)} ${R1(y)}) scale(${R1(k * dir * 1000) / 1000} ${R1(k * 1000) / 1000})">${shin}<g transform="rotate(${R1(lift * 38)} ${R1(sk(74))} 0)">${form(d, G.sk, lw, g, INKG)}${toes}</g></g>`;
}

// ---------- all of her. 1000 units from the sole to the knot on her head; s = px per unit (1.5 = 1500 px tall)
//   lean = the whole column tips from the feet (radians) · bend = the upper body stoops (px in units, + to the right; only when the hands are free) · face 1 = she turns to the right (the gap in the sheet, the feet)
//   open: [feet, knees, hands, head, throat], each 0 (tied) .. 1 (gone) · feet: [[dx, lift, dy], [dx, lift, dy]] · arms: [{ to: [X, Y] picture px, a, pose, k, el, flip, grip }]
//   head: options of graHead (yaw, pitch, look ..) + nod = the head hangs (radians, on top of the lean) -> { back, svg, over, head, at }
export function grandma(q) {
  const { x = 540, y = 1600, s = 1.5, lean = 0, bend = 0, face = 1, t = 0, open: op = [0, 0, 0, 0, 0], arms = [], lit = -1, nod = 0, head: hq = {}, blow = 0, wring = 0, gap: gq } = q, sh = -lit, U = (4.4 + .9 * s) / s, [oF, oK, oH, oD, oT] = op, hi = s > 2.6;
  const KF = [[-832, 27], [-808, 34], [-786, 74], [-752, 106], [-690, 118], [-600, 119], [-520, lerp(108, 116, oH)], [-468, lerp(88, 116, oH)], [-420, lerp(104, 116, oH)], [-340, lerp(106, 116, oK)], [-250, lerp(70, 117, oK)], [-180, lerp(88, 122, max(oK, oF))], [lerp(-86, -140, oF), lerp(46, 130, oF)], [lerp(-30, -104, oF), lerp(84, 138, oF)], [lerp(-4, -84, oF), lerp(88, 143, oF)]], hemY = KF[KF.length - 1][0];
  const wd = (Y) => { for (let i = 1; i < KF.length; i++) if (Y <= KF[i][0]) { const u = ss((Y - KF[i - 1][0]) / (KF[i][0] - KF[i - 1][0])); return lerp(KF[i - 1][1], KF[i][1], u); } return KF[KF.length - 1][1]; };
  const hang = (Y) => clamp((Y + 480) / 440) ** 2, ax = (Y) => bend * clamp((-Y - 380) / 440) ** 1.6 + blow * hang(Y) * 60 * max(oK * .6, oF * .4) + sin(t * 1.4 + Y * .008) * 5 * hang(Y) * max(oK, oF);
  const at = (v, Y) => { const w = wd(Y), lo = oH * .3 + oK * .3 + oF * .3, wv = (1 + (.03 - lo * .008) * sin(Y * lerp(.045, .021, lo) + (v > 0 ? 2 : 0) + 1) + .015 * (1 - lo) * sin(Y * .11 + v * 3)); return [ax(Y) + v * w * wv + (abs(v) > .95 && Y > -820 ? sin(Y * .07 + v) * 2.5 * (1 - lo) : 0), Y]; }, bow = (v, Y, b = 14) => { const c = at(v, Y); return [c[0], c[1] + b * (1 - v * v)]; };
  const Ys = Array.from({ length: 34 }, (_, i) => lerp(-832, hemY, i / 33)), Lf = Ys.map((Y) => at(-1, Y)), Rt = Ys.map((Y) => at(1, Y)), tat = oF > .02 ? 26 : 9, hem = Array.from({ length: 25 }, (_, i) => { const u = 1 - i / 12, c = at(u, hemY); return [c[0], hemY + 14 * (1 - u * u) + (i % 2 ? 1 : -.5) * tat * (.35 + hash(i * 3.3)) + (i % 5 === 2 ? tat * .8 : 0)]; });
  const D = "M" + [...Lf, ...hem.slice().reverse(), ...Rt.slice().reverse()].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z", vert = (v0, v1, Y0, Y1, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return at(lerp(v0, v1, u) + .03 * sin(u * 5 + v0 * 9), lerp(Y0, Y1, u)); }), W = (n) => n * U * .8;
  let c = fillP(cv([...vert(.34 * sh, .4 * sh, -830, hemY, 12), ...vert(1.2 * sh, 1.2 * sh, hemY + 40, -830, 12)]), G.clS, .95) + fillP(cv([...vert(-.99 * sh, -1 * sh, -760, hemY, 8), ...vert(-.8 * sh, -.86 * sh, hemY, -760, 8)]), G.clS, .7);
  const dk = vert(.72 * sh, .7 * sh, -826, hemY, 16); c += fillP(cv([...dk, ...vert(1.3 * sh, 1.3 * sh, hemY + 40, -840, 6)]), "#0a090d", .9) + hatch(dk, hi ? 90 : 54, 26, [-sh, -.12], W(1.3), "#0a090d", { a: .9 });
  // earth from the hem up
  const gid = uid("m"); c += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${R1(hemY)}" y2="-420"><stop offset="0" stop-color="${G.mudD}" stop-opacity=".95"/><stop offset=".3" stop-color="${G.mud}" stop-opacity=".72"/><stop offset="1" stop-color="${G.mud}" stop-opacity="0"/></linearGradient><path d="${D}" fill="url(#${gid})"/>`;
  for (let i = 0; i < 54; i++) { const u = hash(i * 2.7) ** 1.8, Y = lerp(hemY, -560, u), b = at((hash(i * 5.3) * 2 - 1) * .95, Y), r = (6 + hash(i * 7.9) * 24) * (1 - u * .6); c += `<path d="${blob(b[0], b[1], r * .7, r, i, 9, .45)}" fill="${i % 3 ? G.mud : i % 2 ? G.mudD : G.mudL}" fill-opacity="${R1(.75 - u * .3)}"/>`; }
  for (let i = 0; i < 16; i++) { const b = at((hash(i * 4.1) * 2 - 1) * .9, -780 + hash(i * 6.7) * 300), r = 3 + hash(i * 2) * 12; c += `<path d="${blob(b[0], b[1], r * .8, r, i + 60, 8, .45)}" fill="${i % 2 ? G.mud : G.mudD}" fill-opacity=".62"/>`; }
  // the sheet is wrapped: long diagonal edges across the chest
  const diag = (Y0, Y1, dY, a = 1, f = face) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, v = lerp(-1.05, 1.05, u) * f, b = at(v, lerp(Y0, Y1, u) + dY * sin(u * PI)); return b; });
  for (const [a, b, d, w] of [[-800, -560, 46, 8], [-770, -500, 60, 5.5], [-740, -470, 66, 4.4], [-815, -640, 30, 4.6], [-700, -430, 60, 4]]) { const P = diag(a, b, d); c += fillP(brushD(P.map((e) => [e[0], e[1] + 13]), P.map((_, i) => 26 * sin((i + .5) / 9 * PI))), G.clS, .8) + tap(P, W(w * .62), INKG, .95) + tap(P.map((e) => [e[0], e[1] - 7]), W(3), G.clL, .95); }
  if (hi) for (let i = 0; i < 9; i++) { const P = diag(-812 + i * 17, -700 + i * 26, 30 + i * 4); c += tap(P.slice(i % 3, 6 + i % 3), W(1.8 + (i % 2)), i % 2 ? G.clD : INKG, .75, [.1, .1]); }
  // folds gather at every strip and hang between them
  const T = [[-88, oF, 0], [-250, oK, 1], [-468, oH, 2]];
  T.forEach(([Y, o, j]) => { const n = hi ? 17 : 13, sp = 1 - o; if (sp > .06) for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 - 1, up = (60 + hash(i * 3 + j) * 86) * sp, dn = (50 + hash(i * 5 + j) * 80) * sp; c += tap(vert(v * .92, v * (1 + .1 * sin(i * 2)), Y - 6, Y - up, 6), W(i % 3 ? 2.3 : 3.6) * sp, i % 2 ? INKG : G.clD, .85, [1, .1]) + (Y + dn < hemY + 40 ? tap(vert(v * .92, v * (1 + .12 * cos(i * 3)), Y + 8, Math.min(Y + dn, hemY + 10), 6), W(i % 3 ? 2.3 : 3.6) * sp, i % 2 ? INKG : G.clD, .85, [1, .1]) : ""); if (i % 2 && v * sh < .5) c += tap(vert(v * .92 + .05, v + .06, Y - 8, Y - up * .8, 6), W(2.6), G.clL, .85, [1, .1]); } });
  const loose = max(oK, oF); if (loose > .02) for (let i = 0; i < 14; i++) { const v = (i + .5) / 14 * 2 - 1; c += tap(vert(v * .8, v * 1.02, (oH > .5 ? -560 : -440) + hash(i * 3) * 260, hemY - 8, 12), W(i % 3 ? 2.6 : 5), i % 2 ? INKG : G.clD, .9 * loose, [.05, .8]) + (i % 2 && v * sh < .5 ? tap(vert(v * .8 + .06, v * 1.02 + .06, -400, hemY - 14, 10), W(4), G.clL, .8 * loose) : ""); }
  for (let i = 0; i < (hi ? 150 : 60); i++) { const b = at((hash(i * 3.7) * 2 - 1) * .94, lerp(-800, hemY - 10, hash(i * 1.3))), l = 4 + hash(i) * 8; c += ln([b, [b[0] + l, b[1] + (hash(i * 6) - .5) * 2]], W(.55), G.clD, .4); }
  for (const [v, Y, l, w] of [[-.7, -730, 90, 9], [-.35, -640, 60, 6], [-.82, -560, 100, 8], [.1, -690, 44, 5], [-.6, -360, 80, 7], [-.2, -300, 60, 6]]) { const b = at(v * -sh * -1 * (sh > 0 ? 1 : -1) * sh, Y), P = [b, [b[0] + 3, b[1] + l * .5], [b[0] - 2, b[1] + l]]; c += drip(P, w); }
  c += tap(vert(-.94 * sh, -.95 * sh, -770, -520, 10), W(4.4), G.clC, .95) + tap(vert(-.93 * sh, -.94 * sh, -420, -280, 7), W(3.4), G.clC, .8) + tap(vert(.96 * sh, .96 * sh, -760, -500, 10), W(2.6), G.clC, .5);
  // the one dark gap in the sheet, where the arms come out
  const gp = gq ?? (arms.length ? 1 : 0), gv = .3 * face; if (gp > .01) { const g = (Y, d) => at(gv + d * gp, Y), P = [g(-590, 0), g(-560, .2 * face), g(-500, .3 * face), g(-420, .24 * face), g(-300, .13 * face), g(hemY + 26, .1 * face), g(hemY + 26, -.02 * face), g(-300, -.03 * face), g(-420, -.12 * face), g(-500, -.17 * face), g(-560, -.1 * face)]; c += fillP(cv(P, [0, 5, 6]), "#060508") + tap(P.slice(6).concat([P[0]]), W(4.4), INKG) + tap(P.slice(6).concat([P[0]]).map((e) => [e[0] - 7 * face, e[1]]), W(4), G.clL, .95) + tap(P.slice(0, 6).map((e) => [e[0] + 7 * face, e[1]]), W(3.4), G.clS, .95); }
  for (let i = 0; i < 25; i += 2) c += tap([[hem[i][0], hem[i][1] + 2], [hem[i][0] + 2, hem[i][1] - 24 - hash(i) * 30]], W(1.8), INKG, .8, [1, .1]);
  let g = ""; const FT = q.feet ?? [[-58, 0, 0], [34, 0, 6]], fx = face;
  if (oF > .05) { g += FT.map(([dx, lift, dy = 0], i) => gFoot({ x: dx, y: dy - 2, k: 1.24, dir: q.front ? (i ? 1 : -1) : fx, lift: lift ?? 0, leg: 150, front: q.front ? .9 : .35, lw: U * .8, curl: q.curl ?? 0 })).join(""); }
  g += "@NECK@" + form(D, G.cl, U * 1.25, c, INKG);
  for (let i = 0; i < 7; i++) { const e = hem[2 + i * 3]; g += tap([e, [e[0] + 2, e[1] + 9], [e[0] - 2 + blow * 6, e[1] + 14 + hash(i) * 14]], W(1.3), INKG); }
  // strips
  const tp = (Y, o, j, h, k) => (o < 1 ? tie({ x: ax(Y), y: Y, rx: wd(Y) + 3, sag: 13, h, turns: 1, knot: k, len: lerp(3, 5, o), t, seed: 11 + j * 3, loose: o, swing: -lean * .9 + o * .2, lw: U * .72, fat: 1.02, gone: o > .82 ? (o - .82) / .18 : 0 }) : "");
  g += tp(-88, oF, 0, 22, .25 * face) + tp(-250, oK, 1, 24, -.3 * face) + tp(-468, oH, 2, 25, .22 * face);
  // the neck (thin as a wrist), the head, the throat strip
  const kh = .264, N0 = [ax(-812), -806], roll = nod + (hq.roll ?? 0), hy = -376 * kh - 6, hx = N0[0] - sin(roll) * hy, hY = N0[1] + cos(roll) * hy, nk = lerp(26, 40, oT) * 1;
  const nkP = [[N0[0], N0[1] + 26], [N0[0] + sin(roll) * 4, N0[1]], [hx - sin(roll) * 60, hY + cos(roll) * 60]], hd = graHead({ t, lit, ...hq, hood: oD >= .5 ? 0 : 1, x: hx, y: hY, k: kh, roll, sway: (hq.sway ?? 0) - lean * .3, hairLen: hq.hairLen ?? 1120 });
  let nb = form(brushD(nkP, [nk * 2.3, nk * 2, nk * 2.1]), G.sk, U, fillP(brushD(nkP.map((p) => [p[0] + sh * nk * .5, p[1]]), [nk * 1.2, nk, nk]), G.skD, .9) + [-.5, -.1, .3].map((v) => tap(nkP.map((p) => [p[0] + v * nk, p[1]]), W(2), INKG, .8)).join(""), INKG);
  const rim = oD >= .5 ? form(cv([[N0[0] - 92, -762], [N0[0] - 60, -806], [N0[0] - 24, -800], [N0[0], -782], [N0[0] + 26, -798], [N0[0] + 62, -808], [N0[0] + 94, -762], [N0[0] + 50, -738], [N0[0], -730], [N0[0] - 48, -738]]), G.cl, U * 1.1, fillP(cv([[N0[0] + sh * 20, -800], [N0[0] + sh * 100, -810], [N0[0] + sh * 100, -730], [N0[0] + sh * 30, -730]]), G.clD) + [-60, -34, -10, 16, 40, 66].map((v, i) => tap([[N0[0] + v, -800], [N0[0] + v * .8, -764], [N0[0] + v * .5, -738]], W(i % 2 ? 4 : 2.6), i % 2 ? INKG : G.clS, .85)).join("") + tap([[N0[0] - 88, -766], [N0[0] - 58, -798], [N0[0] - 24, -792]], W(4), G.clL), INKG) : "";
  const throat = oT < 1 ? tie({ x: N0[0], y: N0[1] - 6, rx: nk * 1.36, sag: 7, h: 13, turns: 3, knot: .72 * (q.knotSide ?? face), len: lerp(4.4, 7, oT), t, seed: 23, bite: 0, a: roll * .5, swing: -lean, loose: oT, lw: U * .62, fat: 1.35, gone: oT > .82 ? (oT - .82) / .18 : 0 }) : [0, 1, 2].map((i) => tap([[N0[0] - nk * 1.0, N0[1] - 14 + i * 9], [N0[0], N0[1] - 8 + i * 9], [N0[0] + nk * 1.0, N0[1] - 13 + i * 9]], W(3), G.br, .9)).join("");
  const rot = (P) => { const C = cos(lean), Z = sin(lean); return [x + s * (P[0] * C - P[1] * Z), y + s * (P[0] * Z + P[1] * C)]; }, inv = (P) => { const C = cos(lean), Z = sin(lean), a = (P[0] - x) / s, b = (P[1] - y) / s; return [a * C + b * Z, -a * Z + b * C]; }, wrap = (v) => (v ? `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(lean * 180 / PI)}) scale(${R1(s * 1000) / 1000})">${v}</g>` : "");
  let ar = "", ov = ""; const root = (i) => at(gv + (i ? .16 : .02) * face, -520 + i * 26);
  arms.forEach((m, i) => { const to = inv(m.to), r0 = m.from ? inv(m.from) : root(i), an = (m.a ?? Math.atan2(m.to[1] - rot(r0)[1], m.to[0] - rot(r0)[0])) - lean, k = (m.k ?? 1) * 1.0, h = gHand({ x: to[0], y: to[1], a: an, k, pose: m.pose ?? "reach", to: m.to2, u: m.u ?? 0, flip: m.flip ?? 1, t: t + i, lw: U * .85, grip: m.grip }), ag = gArm(r0, to, { w: 34 * k, el: m.el ?? .14 * face, lw: U }); if (m.grip) { ar += ag + h.under; ov += h.over; } else if (m.front) ov += ag + h.under + h.over; else ar += ag + h.under + h.over; });
  if (arms.length && !arms[0].from) { const c = at(gv + .06 * face, -524); ar += fillP(cv([[c[0] - 26 * face, c[1] - 40], [c[0] + 6 * face, c[1] - 44], [c[0] + 26 * face, c[1] - 6], [c[0] + 14 * face, c[1] + 26], [c[0] - 4 * face, c[1] + 34], [c[0] - 26 * face, c[1] + 40]]), "#060508"); }
  let dr = ""; for (let i = 0; i < 4; i++) dr += dropAt(...at([-.9, .8, -.4, .95][i], [-468, -250, hemY + 6, -470][i]), 5, (t * (.3 + i * .07) + i * .37) % 1, 260);
  const hdOver = oD >= .5 ? hd.svg : hd.svg; return { back: wrap(hd.back), svg: wrap(g.replace("@NECK@", nb) + (oD >= .5 ? rim + hdOver + throat : hdOver + throat) + ar + dr), over: wrap(ov), rot, inv, at: { eyes: rot([hx, hY]), throat: rot([N0[0], N0[1] - 4]), crown: rot([hx + sin(roll) * 306 * kh, hY - cos(roll) * 306 * kh]), hip: rot([0, -468]), feet: rot([0, -88]), chest: rot(at(0, -640)), gap: rot(root(0)), root: [rot(root(0)), rot(root(1))] } };
}
