// Until one o'clock: THE FILM, shots 17-30 (the truth in the blade, the wrong bell, the little one). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, Lady, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per framing takes a plain state object; draw() types the motion of SHOT-SPEC into it. Pure functions of (t, x): no random, no clock.
//   Own art here: mirrorBlade(st) (17B: the blade as a bent mirror, the farmer warped in it by bend()), herShadow(st) (30, 23: hood, shoulders, arm, sickle, hard and flat; .on = the same shadow standing up on him).
//   bend(svg, fn) maps every point of a finished drawing (paths, circles, clip paths) through fn: a true curved mirror, no slices.
// ===================================================================
import * as LL from "./legend-lm-look.mjs";
import * as LP from "./legend-lm-plan.mjs";
import * as LD from "./legend-lm-lady.mjs";
import * as LK from "./legend-lm-people.mjs";
import * as LF from "./legend-lm-field.mjs";
import * as LT from "./legend-lm-tower.mjs";
import * as PR from "./legend-lm-props.mjs";
import { strawHat } from "./legend-lm-hat.mjs";
const { M, E, INK, clamp, lerp, mix, hash, uid } = LL, V = LP.VIEWS, D2R = Math.PI / 180, r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const { C, O, P, fill, line, clip, oval, seg: sg, grad } = PR;

// ---------------------------------------------------------------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.24) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const push = (z, at, body, dx = 0, dy = 0) => (z === 1 && !dx && !dy ? body : `<g transform="${LP.push(z, at, dx, dy)}">${body}</g>`);
const mv = (dx, dy, body) => (dx || dy ? `<g transform="translate(${r1(dx)} ${r1(dy)})">${body}</g>` : body);
const at = (v, who) => { const [x, y, k] = V[v].people[who]; return { x, y, k }; };
const eye = (v, who = "boy") => { const [x, y, k] = V[v].people[who]; return [x, y - 0.03 * k]; };
const stack = (s, l, p, mid = "") => s.back + (l?.back ?? "") + s.mid + mid + (p?.front ?? "") + (l?.front ?? "") + (p?.hands ?? "") + (l?.top ?? "") + s.front + s.light;
const boy = (v, o) => LK.person("boy", { ...at(v, "boy"), legs: false, ...o });

// ---------------------------------------------------------------- a drawing bent through a map of the plane
const num = /-?(?:\d+\.\d+|\.\d+|\d+)/g, NEED = { m: 2, l: 2, c: 6, q: 4, h: 1, v: 1, t: 2, s: 4, z: 0, a: 7 };
function bendPath(d, fn) {
  let x = 0, y = 0, sx = 0, sy = 0, ox = 0, oy = 0, o = "", last = ""; const out = (cmd, pts) => { let s = cmd === last && cmd !== "m" ? "" : cmd; for (const [px, py] of pts) { const [a, b] = fn(px, py), A = r1(a - ox), B = r1(b - oy); s += (s && !/[a-z]$/.test(s) && A >= 0 ? " " : last === cmd && !s && A >= 0 ? " " : "") + A + (B < 0 ? "" : " ") + B; if (pts.length < 2 || [px, py] === pts.at(-1)) void 0; } const [ea, eb] = fn(...pts.at(-1)); ox += r1(ea - ox); oy += r1(eb - oy); o += s; last = cmd; };
  for (const m of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    let c = m[1]; const rel = c === c.toLowerCase(), N = (m[2].match(num) ?? []).map(Number); c = c.toLowerCase(); if (c === "z") { o += "z"; last = "z"; x = sx; y = sy; [ox, oy] = fn(sx, sy).map(r1); ox = zx; oy = zy; continue; }
    for (let i = 0; i < N.length; i += NEED[c]) { const q = N.slice(i, i + NEED[c]); if (q.length < NEED[c]) break; const pt = (j) => [q[j] + (rel ? x : 0), q[j + 1] + (rel ? y : 0)];
      if (c === "m" && i === 0) { const p = pt(0); [x, y] = p; sx = x; sy = y; const [a, b] = fn(x, y).map(r1); o += `M${a} ${b}`; ox = a; oy = b; var zx = a, zy = b; last = "M"; }
      else if (c === "m" || c === "l") { const p = pt(0), L = Math.hypot(p[0] - x, p[1] - y), n = Math.max(1, Math.ceil(L / 90)); for (let j = 1; j <= n; j++) out("l", [[lerp(x, p[0], j / n), lerp(y, p[1], j / n)]]); [x, y] = p; }
      else if (c === "h" || c === "v") { const p = c === "h" ? [q[0] + (rel ? x : 0), y] : [x, q[0] + (rel ? y : 0)]; out("l", [p]); [x, y] = p; }
      else if (c === "c") { out("c", [pt(0), pt(2), pt(4)]); [x, y] = pt(4); }
      else if (c === "q") { out("q", [pt(0), pt(2)]); [x, y] = pt(2); } } }
  return o;
}
export function bend(svg, fn) {
  const scale = (x, y) => { const [a, b] = fn(x, y), [c] = fn(x + 4, y), [, e] = fn(x, y + 4); return [a, b, Math.abs(c - a) / 4, Math.abs(e - b) / 4]; };
  return svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${bendPath(d, fn)}"`).replace(/<(ellipse|circle) cx="([-\d.]+)" cy="([-\d.]+)" (?:r="([\d.]+)"|rx="([\d.]+)" ry="([\d.]+)")/g, (m, k, x, y, r, rx, ry) => { const [a, b, u, v] = scale(+x, +y); return `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r1((r ?? rx) * u)}" ry="${r1((r ?? ry) * v)}"`; }).replace(/<\/circle>/g, "</ellipse>");
}

// ================================================================ 17 B  THE BLADE AS A MIRROR
const FARM = { x: 530, y: 790, k: 385 };
// the curve of the metal: the middle stays, the sides are squeezed together and sink
const curved = (x, y) => { const R = 560, dx = x - 545, s = R * Math.sin(clamp(dx / R, -1.45, 1.45)), b = 0.00044 * dx * dx; return [545 + s + 0.05 * (y - 800) * -1, y + b - 0.06 * dx]; };
const BACK = [[-150, 900], [-120, 700], [0, 590], [150, 470], [330, 392], [560, 345], [800, 330], [1000, 356], [1230, 420]];            // the back of the blade
const BACKI = [[-150, 1010], [-60, 830], [60, 700], [200, 590], [360, 520], [570, 478], [800, 466], [1000, 494], [1230, 560]];          // where the back ends and the mirror begins
const EDGE = [[1230, 960], [1130, 1105], [1010, 1240], [860, 1358], [690, 1448], [500, 1508], [310, 1530], [150, 1512], [34, 1468]];     // the cutting edge, right to left, to the tip
const EDGEI = [[1230, 850], [1100, 1010], [970, 1140], [820, 1256], [660, 1346], [490, 1412], [320, 1448], [160, 1462], [34, 1468]];
const NICKS = [[0.3, 20], [0.47, 13], [0.62, 24], [0.83, 15]];
const onCurve = (pts, u) => { const n = pts.length - 1, X = clamp(u) * n, i = Math.min(n - 1, Math.floor(X)), f = X - i, g = (j) => pts[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };
const fine = (pts, n = 40) => Array.from({ length: n + 1 }, (_, i) => onCurve(pts, i / n));
const mid2 = (A, B, v) => A.map((p, i) => mixV(p, B[i], v));
// an ear of wheat cut into the metal: dark line, light line under it
function engraved(x, y, L, ang, s = 1) {
  let a = "", b = ""; const c = Math.cos(ang * D2R), d = Math.sin(ang * D2R), q = (u, v) => [x + (c * u - d * v) * L, y + (d * u + c * v) * L], bow = (u) => 0.16 * s * u * u;
  a += O([q(-1.1, 0.05 * s), q(-0.6, 0.02), q(0, 0), q(0.5, bow(0.5)), q(0.95, bow(0.95))]); for (const [u0, h, w] of [[-0.9, -0.42, 0.62], [-0.62, 0.36, 0.7]]) { a += C([q(u0, 0.02), q(u0 + w * 0.4, h * 0.72), q(u0 + w, h), q(u0 + w * 0.55, h * 0.45)], true, 0.5); }
  for (let i = 0; i < 6; i++) { const u = 0.06 + i * 0.145, z = 1 - 0.07 * i; for (const e of [-1, 1]) { const p = (m, n) => q(u + m * z, bow(u + m) + e * n * z); a += C([p(0, 0.015), p(0.09, 0.125), p(0.21, 0.13), p(0.27, 0.06), p(0.15, 0.03)], true, 0.5); a += O([p(0.26, 0.08), p(0.42, 0.17), p(0.56, 0.24)]); } }
  b = a; return `<g transform="translate(2.5 4)">${line(b, E.goldL, 3, 0.75)}</g>` + line(a, mix(E.goldD, INK, 0.25), 4.2, 0.9);
}
// the shirt he holds up by its shoulders: a boy's shirt, collar sagging between the fists, sleeves hang down beside it
function heldShirt(a, b, k, t) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sw = 0.012 * Math.sin(t * 1.9), q = (u, v) => [m[0] + (u + sw * v * v) * k, m[1] + v * k], w = Math.max(3.5, 0.019 * k); let s = "";
  for (const e of [-1, 1]) { const S = [q(e * 0.36, -0.1), q(e * 0.44, 0.08), q(e * (0.49 + sw * 3), 0.42), q(e * (0.51 + sw * 5), 0.74), q(e * (0.34 + sw * 5), 0.78), q(e * 0.3, 0.5), q(e * 0.26, 0.2)]; s += PR.form(C(S, true, 0.4), M.shirtL, w, fill(C([q(e * 0.3, 0), q(e * 0.36, 0.3), q(e * 0.38, 0.9), q(e * 0.28, 0.95), q(e * 0.2, 0.3)], true, 0.4), M.shirtS, 0.95) + line(O([q(e * 0.42, 0.2), q(e * 0.44, 0.42), q(e * 0.45, 0.62)]), M.shirtD, w * 0.6), 5); }
  const B = [q(-0.37, -0.1), q(-0.3, -0.13), q(-0.2, -0.04), q(-0.08, 0.05), q(0.08, 0.05), q(0.2, -0.04), q(0.3, -0.13), q(0.37, -0.1), q(0.3, 0.2), q(0.29, 0.7), q(0.32, 1.25), q(0, 1.3), q(-0.32, 1.25), q(-0.29, 0.7), q(-0.3, 0.2)];
  let inn = fill(C([q(0.16, 0.2), q(0.26, 0.05), q(0.4, -0.1), q(0.4, 1.3), q(0.24, 1.3), q(0.21, 0.7)], true, 0.4), M.shirtS, 0.8) + fill(C([q(-0.32, -0.05), q(-0.24, 0.3), q(-0.26, 0.7), q(-0.2, 1.3), q(-0.4, 1.3), q(-0.38, 0.2)], true, 0.4), M.shirtS, 0.75);
  for (const e of [-1, 1]) for (const [x0, x1, y1] of [[0.3, 0.2, 0.42], [0.34, 0.31, 0.62], [0.24, 0.1, 0.3]]) inn += line(O([q(e * x0, -0.04), q(e * lerp(x0, x1, 0.6), y1 * 0.5), q(e * x1, y1)]), M.shirtD, w * 0.7);
  s += PR.form(C(B, true, 0.4), M.shirtL, w * 1.15, inn, 7);
  // the collar: one stand-up band that sags, open in the middle, the slit under it
  const cr = (x, y, h) => sg(q(x - h, y - h), q(x + h, y + h)) + sg(q(x + h, y - h), q(x - h, y + h)); let red = "", slit = "";
  for (const e of [-1, 1]) { const N = [q(e * 0.3, -0.16), q(e * 0.19, -0.065), q(e * 0.04, 0.035), q(e * 0.035, 0.14), q(e * 0.17, 0.055), q(e * 0.29, -0.03)]; s += PR.form(C(N, true, 0.3), M.shirtL, w, "", 9); for (let i = 0; i < 3; i++) { const u = i / 2; red += cr(e * lerp(0.085, 0.245, u), lerp(0.055, -0.07, u), 0.024); } for (let i = 0; i < 6; i++) red += cr(e * 0.085, 0.23 + i * 0.095, 0.026); slit += sg(q(e * 0.035, 0.17), q(e * 0.035, 0.8)) + sg(q(e * 0.135, 0.13), q(e * 0.135, 0.8)); }
  return s + line(slit, E.red, w * 0.55, 0.85) + line(red, E.redD, w * 1.25) + line(red, E.red, w * 0.9) + fill(C([q(-0.02, 0.1), q(0.02, 0.1), q(0.008, 0.5)], true, 0.2), M.shirtD);
}
function mirrorBlade(st) {
  const { t, shine = 0.5, look, headYaw = 0, z = 1, shake = 0.35, tear = 1 } = st, F = { ...FARM, y: FARM.y + 3 * Math.sin(t * 2.3) }, k = F.k, gl = 0.355 * k, fy = F.y + 1.05 * k;
  const fist = (e) => ({ at: [F.x + e * gl, fy + 2 * Math.sin(t * 7 + e)], pose: "fist", aim: [-e * 0.3, -0.95, 0], palm: "away", z: 0.92, swing: 8 });
  const own = [M.sleeve, M.sleeveS]; M.sleeve = mix(M.sleeve, M.earthD, 0.26); M.sleeveS = mix(M.sleeveS, M.earthD, 0.34); const f = LK.person("farmer", { ...F, t, yaw: 4, headYaw, pitch: 3, expr: "cry", tear, eyeFigure: true, legs: false, look, shake, blink: st.blink, hands: { L: fist(-1), R: fist(1) } }); [M.sleeve, M.sleeveS] = own;
  const man = bend(f.front + heldShirt(f.at.handL, f.at.handR, k, t) + f.hands, curved), eyes = [f.at.eyeL, f.at.eyeR].map((p) => curved(...p)), id = uid("man");
  // the plate
  const eN = 90, E1 = Array.from({ length: eN + 1 }, (_, i) => { const u = i / eN, p = onCurve(EDGE, u), q = onCurve(EDGE, u + 0.01), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let d = 0; for (const [c, h] of NICKS) d = Math.max(d, h * Math.max(0, 1 - Math.abs(u - c) / 0.013)); return [p[0] + ((q[1] - p[1]) / l) * d * -1, p[1] + ((q[0] - p[0]) / l) * d]; });
  const plate = P([...fine(BACK, 50), ...E1, [-150, 1330]]), band = (A, B, a, b) => P([...fine(mid2(A, B, a), 44), ...fine(mid2(A, B, b), 44).reverse()]);
  const inner = C([...BACKI, ...EDGEI, [-150, 1330]], true, 0.5);
  // what the metal sees behind him: pale gold sky, a horizon that bends, wheat
  const hz = (x) => curved(x, 905)[1], [gd, gu] = grad("l", [0, 460, 0, 1000], [[0, mix(E.goldL, E.gold, 0.55)], [0.6, mix(E.goldL, E.white, 0.25)], [1, mix(E.goldL, E.gold, 0.2)]]); let wh = "", wl = "";
  for (let i = 0; i < 74; i++) { const x = -110 + (i / 73) * 1320 + 14 * hash(i), row = i % 3, y0 = hz(x) + 40 + row * 110, l = 120 + 80 * hash(i * 3) + row * 40, lean = 16 * LL.wind(t, x) + 26 * (hash(i * 7) - 0.5), y1 = y0 + l; const s = O([[x, y1], [x + lean * 0.4, y0 + l * 0.4], [x + lean, y0]]); if (row === 1) wl += s; else wh += s; wh += oval(x + lean, y0 - 14, 7 + row * 1.5, 25 + row * 5); }
  const field = P([[-140, 1500], ...Array.from({ length: 21 }, (_, i) => { const x = -140 + i * 68; return [x, hz(x)]; }), [1240, 1500]]);
  let far = ""; for (let i = 0; i < 16; i++) { const x = -100 + i * 80 + 30 * hash(i * 5); far += O([[x, hz(x) + 12 + 22 * hash(i)], [x + 45, hz(x + 45) + 9 + 22 * hash(i)], [x + 95, hz(x + 95) + 14 + 22 * hash(i)]]); }
  const back = gd + fill(plate, gu) + fill(field, mix(E.gold, E.goldL, 0.42)) + line(far, mix(E.gold, E.goldS, 0.6), 9, 0.5) + line(wh, mix(E.gold, E.goldS, 0.75), 9, 0.55) + line(wl, mix(E.goldL, E.gold, 0.3), 7, 0.7) + line(O(Array.from({ length: 12 }, (_, i) => [-140 + i * 125, hz(-140 + i * 125)])), E.goldS, 5, 0.8);
  // the light that lies on the metal: hard diagonal streaks, a breath of gold over everything, scratches
  const streak = (x, w, a) => fill(P([[x, 300], [x + w, 300], [x + w - 620, 1560], [x - 620, 1560]]), E.white, a), sx = (shine - 0.5) * 900; let scr = ""; for (let i = 0; i < 22; i++) { const x = 1080 * hash(i * 11), y = 560 + 860 * hash(i * 13), l = 30 + 90 * hash(i * 17); scr += O([[x, y], [x + l * 0.5, y - l * 0.2 + 5], [x + l, y - l * 0.36]]); }
  const cloud = fill(plate, E.gold, 0.17) + streak(1180 + sx, 150, 0.17) + streak(1370 + sx, 46, 0.2) + streak(330 + sx, 90, 0.13) + line(scr, E.goldL, 2.6, 0.55) + line(scr, E.goldD, 1.4, 0.35);
  // back of the blade and its edge
  const bk = fill(band(BACK, BACKI, 0, 1), E.gold) + fill(band(BACK, BACKI, 0, 0.22), E.goldS) + fill(band(BACK, BACKI, 0.72, 0.9), mix(E.goldL, E.gold, 0.35), 0.9) + [[0.5, 0.05], [0.575, 0.018], [0.86, 0.04], [0.2, 0.03]].map(([u, w]) => { const A = (v, q) => onCurve(mid2(BACK, BACKI, v), clamp(q + shine * 0.12)); return fill(P([A(0.02, u), A(0.02, u + w), A(0.98, u + w - 0.045), A(0.98, u - 0.045)]), E.goldL, 0.85); }).join("") + engraved(250, 505, 150, -28, -1) + engraved(905, 408, 140, 186, 1) + line(O(fine(BACKI, 14)), E.goldD, 13) + line(O(fine(BACKI, 14)), INK, 5);
  const ebD = band(EDGE, EDGEI, 0, 1), eb = clip(ebD, fill(ebD, mix(E.gold, E.goldL, 0.45)) + `<use href="#${id}" x="16" y="52" opacity=".38"/>` + fill(band(EDGE, EDGEI, 0.55, 1), E.gold, 0.6) + fill(band(EDGE, EDGEI, 0, 0.34), E.goldL) + fill(band(EDGE, EDGEI, 0, 0.13), E.glintL) + engraved(890, 1235, 128, -39, 1) + [[0.16, 0.05], [0.42, 0.03], [0.7, 0.05]].map(([u, w]) => { const A = (v, q) => onCurve(mid2(EDGE, EDGEI, v), clamp(q - shine * 0.2 + 0.1)); return fill(P([A(0, u), A(0, u + w), A(1, u + w + 0.03), A(1, u + 0.03)]), E.white, 0.7); }).join("")) + line(O(fine(EDGEI, 16)), E.goldD, 11) + line(O(fine(EDGEI, 16)), INK, 4.5);
  const pl = clip(plate, back + `<g id="${id}">${man}</g>` + cloud + bk + eb) + line(plate, INK, 13);
  // under it: his open mouth, his collar
  const b = LK.person("boy", { x: 545, y: 1408, k: 540, t, legs: false, yaw: 0, expr: st.bexpr ?? "say", talk: st.talk ?? 0, dust: 0.6, sweat: 0.5, blink: 0, idle: 0.6 });
  const s = LF.sky("BLADE", { t }); const shade = fill(P([...E1.map(([x, y]) => [x + 10, y + 34]), ...E1.slice().reverse()]), E.shadow, 0.34);
  return push(z, [(eyes[0][0] + eyes[1][0]) / 2, (eyes[0][1] + eyes[1][1]) / 2], s.back + b.svg + shade + pl, st.dx ?? 0, st.dy ?? 0);
}

// ================================================================ HER SHADOW: hard, flat, hood + shoulders + arm + sickle. Units: 1 = 100 px, x across, y up from the ground line of her shoulders
const SHD = {
  body: [[-5.2, -9], [-3.6, -5.4], [-2.2, -2.7], [-1.62, -1.35], [-1.9, -1.0], [-2.2, -1.42], [-2.3, -0.82], [-2.8, -1.05], [-2.62, -0.42], [-3.0, -0.4], [-2.3, 0.1], [-1.3, 0.5], [-0.62, 0.72], [-0.6, 0.92], [-1.12, 1.12], [-1.46, 1.5], [-1.42, 2.02], [-1.12, 2.6], [-0.72, 3.18], [-0.24, 3.72], [0.12, 4.12], [0.26, 3.78], [0.6, 3.2], [1.0, 2.6], [1.32, 2.0], [1.34, 1.5], [1.0, 1.12], [0.56, 0.92], [0.58, 0.72], [1.25, 0.5], [2.2, 0.14], [2.85, -0.3], [2.5, -0.42], [2.72, -1.0], [2.2, -0.8], [2.15, -1.38], [1.85, -1.0], [1.58, -1.35], [2.2, -2.7], [3.6, -5.4], [5.2, -9]],
  armL: [[-2.3, -0.5], [-2.95, -2.0], [-3.3, -3.6], [-3.6, -5.4]], armLw: [0.7, 0.42, 0.34, 0.28],
  armR: [[2.0, -0.35], [2.85, -1.05], [3.25, -0.7], [3.2, 0.75]], armRw: [0.7, 0.46, 0.4, 0.32],
};
const herPath = (map) => {
  const pt = (p) => map(p[0], p[1]), rib = (pts, w, n = 14) => { const Q = fine(pts, n), W = fine(w.map((v, i) => [i, v]), n).map((q) => q[1]), L = [], R = []; Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = W[i] / 2; L.push(pt([p[0] + nx * h, p[1] + ny * h])); R.push(pt([p[0] - nx * h, p[1] - ny * h])); }); return C([...L, ...R.reverse()], true, 0.4); };
  const fist = C([[2.86, 0.7], [2.78, 1.0], [2.9, 1.32], [3.2, 1.42], [3.5, 1.3], [3.58, 0.95], [3.44, 0.66]].map(pt), true, 0.5), handle = rib([[3.3, 0.35], [3.17, 1.1], [3.04, 1.85]], [0.3, 0.26, 0.2], 6);
  const bl = []; for (let i = 0; i <= 10; i++) { const a = lerp(-62, 172, i / 10) * D2R; bl.push([2.42 + 1.3 * Math.cos(a), 3.2 + 1.22 * Math.sin(a)]); } const blade = rib([[3.04, 1.8], ...bl], [0.2, 0.24, 0.34, 0.44, 0.5, 0.5, 0.48, 0.44, 0.37, 0.28, 0.15, 0.01], 30);
  return P(SHD.body.map(pt)) + rib(SHD.armL, SHD.armLw) + rib(SHD.armR, SHD.armRw) + fist + handle + blade;
};
// ground: (x, y) -> screen on the earth;  o = { cx, base (screen y of the shoulders), k (px per unit), feet, rise (how much steeper it climbs on him), a }
function herShadow(o) {
  const { cx = 540, base = 1240, k = 88, feet = 1370, rise = 1.3, a = 0.74, sway = 0 } = o, wide = (y) => 1 + Math.max(0, y - 1100) / 2600, flat = (x, y) => { const Y = base - y * k; return [cx + x * k * wide(Y) + sway * y * 4, Y]; }, up = (x, y) => { const [X, Y] = flat(x, y); return [X - 7, Y < feet ? feet - (feet - Y) * rise : Y]; };
  const g = (m) => `<path d="${herPath(m)}" fill="${E.shadow}" fill-rule="nonzero" opacity="${a}"/>`; return { svg: g(flat), on: g(up), tip: up(0.16, 4.12) };
}
function last(st) {
  const { t } = st, s = LF.lane("LAST", { t, wind: st.wind ?? 1 }), p = LK.person("little", { x: 540, y: st.y ?? 640, k: st.k ?? 252, t, pose: "holdOut", out: st.out, expr: "smile", look: st.look, blink: st.blink, idle: 0.7, tuck: 0.6, hug: 0.86, jugK: lerp(1, 1.2, st.out) }), w = herShadow({ base: st.base, sway: LL.wind(t, 540) * 0.3, feet: st.feet ?? 1420, k: st.sk ?? 108 }), id = uid("li"), m = uid("ma");
  return s.back + s.mid + PR.dot({ x: 545, y: (st.feet ?? 1420) + 8, w: 260, h: 44 }) + w.svg + `<g id="${id}">${p.svg}</g><mask id="${m}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><use href="#${id}"/></mask><g mask="url(#${m})">${w.on}</g>` + s.front + s.light;
}

// ================================================================ the shots
const SHOT = {
  17: (t, x) => mirrorBlade({ t, shine: 0.5, look: [0.6, 0.05], talk: x.talk("L18", t) }),
  30: (t, x) => { const e = x.ev.shadow30, u = seg(t, e[0], e[1]); return last({ t, out: go(x.s, 0, 0.5), k: lerp(240, 252, seg(x.s, 0, 0.5)), base: lerp(2370, 1372, u), look: [0, lerp(0, -0.4, seg(t, e[1] - 0.2, e[1] + 0.15))], blink: 0 }); },
};
export const HAS = [17, 30];
export function draw(shot, t, x) { LK.resetIds(); return SHOT[shot](t, x); }
