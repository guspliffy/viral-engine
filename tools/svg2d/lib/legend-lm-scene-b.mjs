// Until one o'clock: THE FILM, shots 17-30 (the truth in the blade, the wrong bell, the little one). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, Lady, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per framing takes a plain state object; draw() types the motion of SHOT-SPEC into it. Pure functions of (t, x): no random, no clock.
//   Own art here: mirrorBlade(st) (17B: the blade as a bent mirror, the farmer warped in it by bend()), herShadow(st) (30: hood, shoulders, arm, sickle, hard and flat; .on = the part that lies on him), herPath (23).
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
const FARM = { x: 535, y: 752, k: 362 };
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
  const { t, shine = 0.5, look, headYaw = 0, z = 1, shake = 0.35, tear = 1 } = st, F = { ...FARM, y: FARM.y + 3 * Math.sin(t * 2.3) }, k = F.k, gl = 0.5 * k, fy = F.y + 1.28 * k;
  const fist = (e) => ({ at: [F.x + e * gl, fy + 2 * Math.sin(t * 7 + e)], pose: "grip", aim: [-e * 0.25, -0.95, 0], palm: "us", z: 0.8, swing: 14 });
  const own = [M.sleeve, M.sleeveS]; M.sleeve = mix(M.sleeve, M.earthD, 0.26); M.sleeveS = mix(M.sleeveS, M.earthD, 0.34); const f = LK.person("farmer", { ...F, t, yaw: 4, headYaw, pitch: 3, expr: { name: "cry", open: st.wide ?? 1.12, low: 0 }, tear, eyeFigure: 1.42, legs: false, look, shake, blink: st.blink, hands: { L: fist(-1), R: fist(1) } }); [M.sleeve, M.sleeveS] = own;
  const man = bend(f.front + heldShirt(f.at.handL, f.at.handR, k * 1.16, t) + f.hands, curved), eyes = [f.at.eyeL, f.at.eyeR].map((p) => curved(...p)), id = uid("man");
  // the plate
  const eN = 90, E1 = Array.from({ length: eN + 1 }, (_, i) => { const u = i / eN, p = onCurve(EDGE, u), q = onCurve(EDGE, u + 0.01), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let d = 0; for (const [c, h] of NICKS) d = Math.max(d, h * Math.max(0, 1 - Math.abs(u - c) / 0.013)); return [p[0] + ((q[1] - p[1]) / l) * d * -1, p[1] + ((q[0] - p[0]) / l) * d]; });
  const plate = P([...fine(BACK, 50), ...E1, [-150, 1330]]), band = (A, B, a, b) => P([...fine(mid2(A, B, a), 44), ...fine(mid2(A, B, b), 44).reverse()]);
  const inner = C([...BACKI, ...EDGEI, [-150, 1330]], true, 0.5);
  // what the metal sees behind him: pale gold sky, a horizon that bends, wheat
  const hz = (x) => curved(x, 905)[1], [gd, gu] = grad("l", [0, 460, 0, 1000], [[0, mix(E.goldL, E.gold, 0.55)], [0.6, mix(E.goldL, E.white, 0.25)], [1, mix(E.goldL, E.gold, 0.2)]]); let wh = "", wl = "", we = "";
  for (let i = 0; i < 74; i++) { const x = -110 + (i / 73) * 1320 + 14 * hash(i), row = i % 3, y0 = hz(x) + 40 + row * 110, l = 120 + 80 * hash(i * 3) + row * 40, lean = 16 * LL.wind(t, x) + 26 * (hash(i * 7) - 0.5), y1 = y0 + l; const s = O([[x, y1], [x + lean * 0.4, y0 + l * 0.4], [x + lean, y0]]); if (row === 1) wl += s; else wh += s; we += C([[x + lean, y0 - 52 - row * 8], [x + lean + 9 + row * 2, y0 - 20], [x + lean + 5, y0 + 12], [x + lean - 6, y0 + 12], [x + lean - 9 - row * 2, y0 - 18]], true, 0.5); }
  const field = P([[-140, 1500], ...Array.from({ length: 21 }, (_, i) => { const x = -140 + i * 68; return [x, hz(x)]; }), [1240, 1500]]);
  let far = ""; for (let i = 0; i < 16; i++) { const x = -100 + i * 80 + 30 * hash(i * 5); far += O([[x, hz(x) + 12 + 22 * hash(i)], [x + 45, hz(x + 45) + 9 + 22 * hash(i)], [x + 95, hz(x + 95) + 14 + 22 * hash(i)]]); }
  const back = gd + fill(plate, gu) + fill(field, mix(E.gold, E.goldL, 0.42)) + line(far, mix(E.gold, E.goldS, 0.6), 9, 0.5) + line(wh, mix(E.gold, E.goldS, 0.75), 9, 0.55) + line(wl, mix(E.goldL, E.gold, 0.3), 7, 0.7) + fill(we, mix(E.gold, E.goldS, 0.6), 0.8) + line(O(Array.from({ length: 12 }, (_, i) => [-140 + i * 125, hz(-140 + i * 125)])), E.goldS, 5, 0.8);
  // the light that lies on the metal: hard diagonal streaks, a breath of gold over everything, scratches
  const streak = (x, w, a) => fill(P([[x, 300], [x + w, 300], [x + w - 620, 1560], [x - 620, 1560]]), E.white, a), sx = (shine - 0.5) * 900; let scr = ""; for (let i = 0; i < 22; i++) { const h = hash(i * 11), x = h < 0.5 ? 440 * h : 830 + 500 * (h - 0.5), y = 560 + 860 * hash(i * 13), l = 30 + 90 * hash(i * 17); scr += O([[x, y], [x + l * 0.5, y - l * 0.2 + 5], [x + l, y - l * 0.36]]); }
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
const herPath = (map, low = 0) => {   // low = units by which the arm with the sickle still hangs lower (the hood comes first)
  const pt0 = (p) => map(p[0], p[1]), pt = (p) => map(p[0], p[1] - low * (p[1] > 1 ? 1 : clamp((p[0] - 1.95) / 0.9))), rib = (pts, w, n = 14) => { const Q = fine(pts, n), W = fine(w.map((v, i) => [i, v]), n).map((q) => q[1]), L = [], R = []; Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = W[i] / 2; L.push(pt([p[0] + nx * h, p[1] + ny * h])); R.push(pt([p[0] - nx * h, p[1] - ny * h])); }); return C([...L, ...R.reverse()], true, 0.4); };
  const fist = C([[2.86, 0.7], [2.78, 1.0], [2.9, 1.32], [3.2, 1.42], [3.5, 1.3], [3.58, 0.95], [3.44, 0.66]].map(pt), true, 0.5), handle = rib([[3.3, 0.35], [3.17, 1.1], [3.04, 1.85]], [0.3, 0.26, 0.2], 6);
  const bl = []; for (let i = 0; i <= 10; i++) { const a = lerp(-62, 172, i / 10) * D2R; bl.push([2.42 + 1.3 * Math.cos(a), 3.2 + 1.22 * Math.sin(a)]); } const blade = rib([[3.04, 1.8], ...bl], [0.24, 0.32, 0.46, 0.6, 0.7, 0.74, 0.72, 0.66, 0.56, 0.42, 0.24, 0.01], 30);
  return P(SHD.body.map(pt0)) + rib(SHD.armL, SHD.armLw) + rib(SHD.armR, SHD.armRw) + fist + handle + blade;
};
// 30, after key-s30: one hard near-black shape. down = px it still lies below its last place (hood tip on his shorts, bow of the sickle round him at the height of the jug).
// svg = on the earth (the sickle passes behind him, like in the key), on = hood, shoulders and arm again, to be masked onto him
const LSH = {
  body: [[-90, 2960], [-90, 1846], [-46, 1800], [10, 1738], [48, 1690], [30, 1668], [82, 1640], [66, 1606], [128, 1598], [176, 1566], [250, 1546], [318, 1530], [356, 1512], [342, 1470], [334, 1424], [344, 1372], [378, 1320], [424, 1276], [466, 1234], [506, 1188], [524, 1184], [554, 1206], [614, 1246], [662, 1300], [692, 1370], [712, 1428], [704, 1476], [690, 1512], [736, 1530], [806, 1546], [862, 1562], [918, 1586], [902, 1608], [944, 1640], [912, 1662], [930, 1706], [902, 1716], [912, 1790], [934, 1880], [990, 2010], [1180, 2120], [1180, 2960]],
  arm: [[1230, 2060], [1130, 1830], [1040, 1640], [946, 1450], [866, 1320]], armW: [170, 140, 118, 92, 78],
  fist: [[792, 1330], [776, 1284], [790, 1246], [830, 1226], [876, 1234], [904, 1268], [906, 1312], [880, 1344], [832, 1354]], thumb: [[790, 1262], [770, 1240], [790, 1218], [832, 1214], [872, 1226], [860, 1256]],
  haft: [[872, 1408], [838, 1290], [806, 1172]], haftW: [38, 42, 34],
  blade: [[804, 1186], [846, 1158], [886, 1108], [894, 1050], [862, 996], [790, 952], [680, 926], [556, 920], [430, 936], [330, 972], [268, 1030]], bladeW: [26, 44, 62, 72, 74, 70, 62, 52, 38, 22, 1],
};
function herShadow({ down = 0, sway = 0, a = 0.8 } = {}) {
  const pt = ([x, y]) => [x + sway * (1 - clamp((y - 900) / 900)), y + down], rib = (pts, w, n) => { const Q = fine(pts, n), W = fine(w.map((v, i) => [i, v]), n).map((q) => q[1]), L = [], R = []; Q.forEach((p, i) => { const A = Q[Math.max(0, i - 1)], B = Q[Math.min(n, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l, h = Math.max(0, W[i]) / 2; L.push(pt([p[0] + nx * h, p[1] + ny * h])); R.push(pt([p[0] - nx * h, p[1] - ny * h])); }); return C([...L, ...R.reverse()], true, 0.4); };
  const hairs = [0.18, 0.32, 0.46, 0.6, 0.74, 0.86].map((u, i) => { const e = i % 2 ? 1 : -1, p = onCurve(LSH.arm, u), q = onCurve(LSH.arm, u + 0.05), w = onCurve(LSH.armW.map((v, j) => [j, v]), u)[1] / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / l * e, (q[0] - p[0]) / l * e]; return P([[p[0] + n[0] * w * 0.8, p[1] + n[1] * w * 0.8], [p[0] + n[0] * (w + 16) - 10, p[1] + n[1] * (w + 16) + 26], [q[0] + n[0] * w * 0.7, q[1] + n[1] * w * 0.7]].map(pt)); });
  const g = (L) => `<g fill="${mix(INK, E.shadow, 0.12)}" opacity="${a}">${L.map((d) => `<path d="${d}"/>`).join("")}</g>`, her = [C(LSH.body.map(pt), true, 0.12), rib(LSH.arm, LSH.armW, 14), ...hairs, C(LSH.fist.map(pt), true, 0.5), C(LSH.thumb.map(pt), true, 0.5), rib(LSH.haft, LSH.haftW, 6)];
  return { svg: g([...her, rib(LSH.blade, LSH.bladeW, 40)]), on: g(her) };
}
function last(st) {
  const { t } = st, s = LF.lane("LAST", { t, wind: st.wind ?? 1 }), p = LK.person("little", { x: 540, y: st.y ?? 640, k: st.k ?? 252, t, pose: "holdOut", out: st.out, expr: "smile", look: st.look, blink: st.blink, idle: 0.7, tuck: 0.6, hug: lerp(0.86, 1.02, st.out), jugK: lerp(1, 1.38, st.out), holdY: -0.14 }), w = herShadow({ down: st.down, sway: LL.wind(t, 540) * 7 }), id = uid("li"), m = uid("ma");
  return s.back + s.mid + PR.dot({ x: 545, y: (st.feet ?? 1420) + 8, w: 260, h: 44 }) + w.svg + `<g id="${id}">${p.svg}</g><mask id="${m}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><use href="#${id}"/></mask><g mask="url(#${m})">${w.on}</g>` + s.front + s.light;
}

// ================================================================ small helpers of the shots
// the blade only moves in his silence: 0..1 = how much of the shot's silence has passed (summed in steps of .04 s, eased by the short run-in)
const silence = (t, x, id, a = x.t0, b = x.t1) => { let q = 0, s = 0; for (let i = 0; ; i++) { const u = a + 0.02 + i * 0.04; if (u >= b) break; const v = id && x.talk(id, u) > 0.05 ? 0 : 1; s += v; if (u < t) q += v * clamp((t - u + 0.02) / 0.04); } return s ? clamp(q / s) : 0; };
const rest = { shape: "rest", open: 0 }, wait = (t, a = 0.6) => ({ shape: "wait", open: a + 0.05 * Math.sin(t * 1.7) });
const sayOr = (v, t, or) => (v > 0.05 ? LD.say(v, t) : or);
const puff = (x, y, w, u, a = 0.7, n = 9, sd = 1) => { if (u <= 0 || u >= 1) return ""; let d = ""; for (let i = 0; i < n; i++) { const g = (i / (n - 1) - 0.5) * 2, r = w * (0.09 + 0.07 * hash(sd + i)) * (0.4 + u), X = x + g * w * (0.35 + 0.5 * ease(u)), Y = y - w * (0.1 + 0.2 * hash(sd + i * 3)) * u * (1.2 - Math.abs(g)); d += oval(X, Y, r * 1.5, r); } return fill(d, M.dust, a * (1 - u)); };
const crumbs = (x, y, t, n, sd, v = 420, w = 1) => { let a = ""; for (let i = 0; i < n; i++) { const t0 = 0.05 * hash(sd + i * 5), q = t - t0; if (q <= 0 || q > 1.5) continue; const an = lerp(-150, -30, hash(sd + i * 7)) * D2R, sp = v * (0.5 + 0.9 * hash(sd + i * 11)), X = x + Math.cos(an) * sp * q, Y = y + Math.sin(an) * sp * q + 900 * q * q, r = (4 + 11 * hash(sd + i * 13)) * w; if (Y > 1960) continue; a += P(Array.from({ length: 6 }, (_, j) => { const m = j * 1.047 + q * 5, z = r * (0.75 + 0.45 * hash(sd + i + j * 3)); return [X + Math.cos(m) * z, Y + Math.sin(m) * z]; })); } return a ? line(a, INK, 4) + fill(a, M.earthD) : ""; };
const star = (x, y, r, a = 1) => { const q = (n, w) => [0, 1, 2, 3].map((i) => { const m = i * Math.PI / 2 + n, c = Math.cos(m), d = Math.sin(m); return `M${r1(x + c * r)} ${r1(y + d * r)}Q${r1(x)} ${r1(y)} ${r1(x - d * r * w)} ${r1(y + c * r * w)}`; }); const pts = []; for (let i = 0; i < 8; i++) { const m = i * Math.PI / 4 - 0.3, z = i % 2 ? r * 0.12 : r * (i % 4 ? 0.62 : 1); pts.push([x + Math.cos(m) * z, y + Math.sin(m) * z]); } void q; return fill(P(pts), E.white, a); };
const drop = (x, y, r, ang = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})">` + `<path d="${C([[0, -r * 2.1], [r * 0.72, -r * 0.3], [r * 0.82, r * 0.5], [0, r * 1.15], [-r * 0.82, r * 0.5], [-r * 0.72, -r * 0.3]], true, 0.4)}" fill="${E.tear}" stroke="${INK}" stroke-width="${r1(Math.max(3, r * 0.26))}"/>` + fill(oval(-r * 0.26, r * 0.3, r * 0.24, r * 0.4), E.white) + "</g>";

// ---------------------------------------------------------------- framings
// his face, hers beside it, the blade under it:  EAR views ROUND, FACE, STILL
function beside(view, st) {
  const { t, wind = 1 } = st, s = LF.field(view, { t: st.tw ?? t, wind }), l = LD.ear({ view, ...(view === "FACE" ? { grip: [-190, 1190] } : view === "STILL" ? { grip: [64, 1118] } : {}), t: st.tw ?? t, calm: wind, near: st.near, shine: st.shine, lookAt: st.herAt ?? eye(view), mouth: st.her }), a = at(view, "boy"), b = LK.person("boy", { ...a, y: a.y - l.at.lift, legs: false, t, dust: 0.7, ...st.boy });
  return push(st.z ?? 1, st.at ?? [540, 960], stack(s, l, b) + (st.over ? st.over(l, b) : ""), st.dx ?? 0, st.dy ?? 0);
}
// her face from above, upside down (25)
function above(st) {
  const { t } = st, s = LF.field("DOWN", { t }), l = LD.down({ t, come: st.come, near: st.near, shake: st.shake, lookAt: eye("DOWN"), mouth: st.her }), a = at("DOWN", "boy"), b = LK.person("boy", { ...a, legs: false, t, dust: 0.7, soil: 1, snap1: 1, tear: 1, ...st.boy });
  return push(st.z ?? 1, st.at ?? [540, 960], s.back + s.mid + l.back + b.front + l.front + b.hands + l.top, st.dx ?? 0, st.dy ?? 0);
}
// the collar and the edge of the blade on it (19 B, 27 C)
const CE = [[-140, 1330], [60, 1196], [250, 1106], [420, 1064], [600, 1056], [800, 1086], [1000, 1160], [1220, 1290]], CB = [[-140, 1640], [60, 1506], [250, 1412], [420, 1366], [600, 1356], [800, 1384], [1000, 1452], [1220, 1580]];
function edgeNear(dy, shine) {
  const n = 80, up = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, p = onCurve(CE, u); let d = 0; for (const [c, h] of [[0.17, 26], [0.36, 16], [0.71, 30], [0.88, 18]]) d = Math.max(d, h * Math.max(0, 1 - Math.abs(u - c) / 0.014)); return [p[0], p[1] + d]; }), d = P([...up, ...fine(CB, 50).reverse()]), b = (v0, v1) => P([...fine(mid2(CE, CB, v0), 40), ...fine(mid2(CE, CB, v1), 40).reverse()]);
  let gl = ""; for (const [u, w] of [[0.08, 0.05], [0.16, 0.02], [0.52, 0.07], [0.62, 0.02], [0.9, 0.05]]) { const A = (v, q) => onCurve(mid2(CE, CB, v), q + (shine - 0.5) * 0.3); gl += P([A(0.24, u), A(0.24, u + w), A(1, u + w - 0.05), A(1, u - 0.05)]); }
  let sc = ""; for (let i = 0; i < 26; i++) { const p = onCurve(mid2(CE, CB, 0.3 + 0.6 * hash(i * 3)), hash(i * 7)); sc += O([p, [p[0] + 30, p[1] - 7], [p[0] + 50 + 40 * hash(i), p[1] - 4]]); }
  return mv(0, dy, fill(P([...fine(CE, 40).map(([x, y]) => [x, y + 130]), ...fine(CB, 40).map(([x, y]) => [x, y + 58]).reverse()]), E.shadow, 0.3) + clip(d, fill(d, E.gold) + fill(b(0.72, 1.05), E.goldS) + fill(gl, E.goldL, 0.75) + line(sc, E.goldD, 2.6, 0.7) + engraved(330, 1300, 120, -14, -1) + engraved(860, 1300, 120, 196, 1) + fill(b(-0.05, 0.24), E.goldL) + fill(b(-0.1, 0.12), E.glintL) + line(O(fine(mid2(CE, CB, 0.24), 14)), E.goldD, 6)) + line(d, INK, 13));
}
function collarShot(st) { const c = LK.collar({ t: st.t, talk: 0, gulp: st.gulp, soil: st.soil ?? 0, dust: 0.6, sweat: 0.3, snap1: st.snap1, snap2: st.snap2 }); return push(st.z ?? 1, st.at, LF.sky("COLLAR", { t: st.t }).back + c.svg + edgeNear(st.dy, st.shine ?? 0.5) + (st.over ?? "")); }
// the torn end of red thread: it falls over the blade like a drop
function fallThread(q, x, y) { if (q <= 0) return ""; const Y = y - 46 * Math.sin(Math.PI * clamp(q / 0.22)) + 1750 * Math.max(0, q - 0.1) ** 2, X = x + 34 * clamp(q / 0.3), a = -0.6 + 5 * q, p = (m, n) => [X + m * Math.cos(a) - n * Math.sin(a), Y + m * Math.sin(a) + n * Math.cos(a)], d = O([p(-62, 14), p(-30, -26), p(4, 10), p(34, 26), p(58, -14), p(46, -34)]); return line(d, mix(E.redD, INK, 0.6), 30) + line(d, E.redD, 21) + line(d, E.red, 14); }
// the lane past her back: the little one comes (26, 27 B).  k grows as he walks, his feet stay on the ground of the lane
const LOOKJ = [0.45, 1.2];   // his expression glances aside: this brings his eyes onto the jug
const laneAt = (k) => ({ y: 760 + 0.8 * k, k });
function laneShot(st) {
  const { t } = st, s = LF.lane("LANE", { t }), l = LD.back({ t }), p = LK.person("little", { x: 600, ...laneAt(st.k), t, pose: "carryJug", tuck: 0.7, ...st.little }), f = p.at;
  return push(st.z ?? 1, st.at ?? [540, 960], s.back + s.mid + PR.dot({ x: 602, y: 760 + 3.86 * st.k, w: st.k * 1.1, h: st.k * 0.18 }) + p.svg + (st.over ? st.over(f) : "") + s.front + l.back + l.front + l.top, st.dx ?? 0, st.dy ?? 0);
}
function tearShot(st) {
  const { t } = st, s = LF.lane("TEAR", { t }), BX = 806, BY = 1076, l = LD.down({ view: "TEAR", t, x: 268, y: 712, k: 440, near: 0.95, lookAt: st.herAt, mouth: st.her, neckAt: [BX, 1396], handle: [170, 1350] }), q = LK.person("little", { x: 506, y: 1056, k: 88, t, pose: "carryJug", step: 0.25, expr: "beam", tuck: 0.7 });
  const b = LK.person("boy", { x: BX, y: BY - l.at.lift, k: 520, legs: false, t, yaw: -6, headYaw: -10, expr: "say", tear: st.tear, tearSide: "L", dust: 0.7, soil: 1, snap1: 1, snap2: 1, lids: st.lids, talk: st.talk, look: st.look, blink: 0 });
  const D = st.run; let dr = ""; if (D > 0) { const e = l.at.edge(0.46), a = [e[0] - 60, b.at.chin[1] - 60], [x, y] = D < 0.3 ? [a[0], lerp(a[1], e[1], ease(D / 0.3))] : [a[0] + 6 * Math.sin(D * 9), e[1] + 96 * ease((D - 0.3) / 0.7)]; dr = (D > 0.3 ? line(sg([a[0], e[1] + 6], [x, y - 10]), E.tearL, 9, 0.75) : "") + drop(x, y, 15); }
  return push(st.z ?? 1, st.at ?? [540, 1000], s.back + s.mid + PR.dot({ x: 506, y: 1322, w: 90, h: 14 }) + q.svg + l.back + b.front + l.front + b.hands + l.top + dr);
}
// looking down: his hands, her hem and hooves; her shadow lies on the earth and on his hands, never on her (23)
function handsShot(st) {
  const { t } = st, s = LF.ground("HANDS", { t: 0, wind: 0 }), h = LK.earthHands({ mode: "rest", u: st.u, t: st.th, soil: 1 }), l = LD.hem({ t: 0, lift: 1, hooves: 2, calm: 0, shade: false }), k = 92, yS = 1330, m = (x, y) => [530 - x * k * 1.02 * (y < -3 ? Math.max(0.5, 1 + (y + 3) * 0.085) : 1), yS + y * k];
  return push(st.z ?? 1, [500, 860], s.back + h.back + mv(0, st.hy ?? 0, h.svg) + (st.over ?? "") + fill(herPath(m), E.shadow, 0.52) + l.back + l.front + l.top, st.sx ?? 0, st.dy ?? 0);
}
// his lap, seen with his eyes: two thighs, the knees far, the hem of the shirt near
function lap() {
  const th = (e) => { const X = (v) => 540 + e * v, o = [[X(30), 2080], [X(52), 1800], [X(78), 1620], [X(120), 1548], [X(196), 1526], [X(268), 1552], [X(318), 1640], [X(372), 1820], [X(430), 2080]], in1 = fill(C([[X(250), 1520], [X(286), 1700], [X(300), 2090], [X(480), 2090], [X(420), 1700], [X(300), 1530]], true, 0.4), M.trousS, 0.9) + line(O([[X(110), 1600], [X(170), 1640], [X(240), 1626]]) + O([[X(80), 1760], [X(140), 1716], [X(220), 1722]]), mix(M.trousS, INK, 0.45), 6) + fill(C([[X(130), 1560], [X(190), 1544], [X(236), 1562], [X(180), 1572]], true, 0.4), M.trousL ?? M.trous, 0.8); return PR.dot({ x: X(200), y: 1560, w: 400, h: 70 }) + PR.form(C(o, true, 0.45), M.trous, 9, in1, 5 + e); };
  const pt = PR.form(P([[292, 1592], [398, 1578], [412, 1700], [304, 1716]]), M.patch, 5) + line(sg([300, 1614], [318, 1612]) + sg([384, 1590], [386, 1606]) + sg([316, 1702], [320, 1688]) + sg([396, 1688], [410, 1686]), INK, 5, 0.8);
  let red = "", fo = ""; for (let i = 0; i < 9; i++) fo += O([[150 + i * 98, 2060], [160 + i * 94, 1920], [170 + i * 92 + 12 * hash(i), 1846 + 20 * hash(i * 3)]]);
  const hem = PR.form(C([[-60, 2100], [40, 1870], [160, 1822], [330, 1806], [540, 1822], [750, 1806], [920, 1822], [1040, 1870], [1140, 2100]], true, 0.4), M.shirt, 9, fill(C([[700, 1800], [760, 2100], [1200, 2100], [1050, 1840]], true, 0.4), M.shirtS, 0.8) + line(fo, M.shirtD, 6) + line(O([[60, 1896], [330, 1838], [540, 1852], [750, 1838], [1020, 1896]]), M.shirtD, 4), 9);
  return th(-1) + th(1) + pt + hem + red;
}

// ================================================================ the shots: motion typed from SHOT-SPEC
const SHOT = {
  17: (t, x) => {
    const w = x.word("L18", "couldn't");
    if (x.framing === "A") { const u = lin(t, x.f0 + 0.3, x.f1), fl = lin(t, x.f1 - 0.2, x.f1), gu = lerp(0.12, 0.62, ease(u));
      return beside("ROUND", { t, near: 0.6, shine: u, z: lerp(1.14, 1.24, x.f / 1.07) * (1 + 0.7 * ease(lin(t, x.f1 - 0.3, x.f1)) ** 2), at: [470, 1230], dy: -70, her: sayOr(x.talk("L17", t), t, wait(t, 0.4)), boy: { yaw: 14, headYaw: 26, expr: ex(t, [[x.t0, "idea"], [x.at("L17") + 0.3, "unsure", 0.35]]), look: tk(t, [[x.at("L17"), [0.7, -0.3]], [x.at("L17") + 0.45, [0.1, 0.75]]]) },
        over: (l) => { if (u <= 0) return ""; const e = l.at.edge(gu); return star(e[0], e[1], 70 + 150 * Math.sin(Math.PI * clamp(u * 1.1)), 0.95) + (fl > 0 ? fill(P([[e[0] - 700 * fl - 60, 2100], [e[0] + 700 * fl - 60, 2100], [e[0] + 700 * fl + 420, -200], [e[0] - 700 * fl + 420, -200]]), E.white, 0.55 + 0.4 * fl) + `<rect x="-200" y="-200" width="1500" height="2400" fill="${E.goldL}" opacity="${r1(fl * 10) / 10}"/>` : ""); } }); }
    const sh = 0.35 + 0.25 * lin(t, x.f0, x.f1), f0 = 1 - lin(x.f, 0, 0.16);
    return mirrorBlade({ t, shine: sh, z: lerp(1, 2.6, seg(x.f, 2.7, 3.6)), dy: 170 * seg(x.f, 2.7, 3.6), dx: 20 * seg(x.f, 2.7, 3.6), talk: x.talk("L18", t), bexpr: "nothing", headYaw: tk(t, [[w, 10], [w + 0.18, 0], [w + 0.5, 0], [w + 0.75, 12]]), look: tk(t, [[w, [0.6, 0.05]], [w + 0.14, [0, 0.12]], [w + 0.48, [0, 0.12]], [w + 0.66, [0.62, 0.02]]]), blink: 0 }) + (f0 > 0 ? `<rect width="1080" height="1920" fill="${E.goldL}" opacity="${Math.round(f0 * 85) / 100}"/>` : "");
  },
  18: (t, x) => {
    const to = x.word("L20", "to"), me = x.word("L20", "me..."), own = x.talk("L19", t), lead = t < to - 0.55 ? x.lead("L20", t) : t < to + 0.12 ? x.talk("L20", t + 0.4) : 0, u = silence(t, x, "L20");
    return beside("FACE", { t, near: lerp(0.6, 0.7, u), z: 1.02 + 0.06 * ease(x.u), at: [520, 1000], dx: -62, her: sayOr(own > 0.05 ? own : lead, t, wait(t, 0.35)), boy: { yaw: 4, headYaw: 6, sweat: 0.5, expr: ex(t, [[x.t0, "unsure"], [me + 0.25, "think", 0.4], [x.voEnd("L20") - 0.1, "realise", 0.5]]), talk: x.talk("L20", t), tear: 0, look: tk(t, [[x.t0, [0.7, -0.2]], [x.at("L20") - 0.2, [0.7, -0.2]], [x.at("L20") + 0.15, [0.1, 0.2]], [me + 0.3, [-0.35, 0.45]], [to - 0.1, [-0.35, 0.45]], [to + 0.25, [0, 0.05]]]), pitch: tk(t, [[me, 0], [me + 0.4, 5], [to, 5], [to + 0.5, 0]]) } });
  },
  19: (t, x) => {
    const so = x.word("L21", "So");
    if (x.framing === "A") return beside("FACE", { t, near: lerp(0.7, 0.95, x.f / (x.f1 - x.f0)), z: lerp(1, 1.12, ease(x.f / (x.f1 - x.f0))), at: [480, 990], her: wait(t, 0.55), boy: { yaw: 3, headYaw: 3, expr: { from: "unsure", to: "realise", u: seg(x.f, 0.2, 1.3) }, tear: lin(t, so - 0.1, x.voEnd("L21")) * 0.98, look: tk(x.f, [[0, [0.1, 0.05]], [0.7, [0.35, 0.12]], [1.4, [-0.25, 0.02]], [3.9, [-0.3, 0.06]]]), blink: 0, pitch: lerp(0, 3, seg(x.f, 1, 3)) } });
    const s = x.ev.snap19, u = t < s ? 0.1 * lin(t, x.f0, s) : lerp(0.12, 1, lin(t, s, s + 0.85)), sl = go(t, s - 0.02, s + 0.1, 0.1);
    return collarShot({ t, snap1: u, z: 1.22 + 0.04 * x.f, at: [420, 1040], dy: lerp(34, 22, lin(t, x.f0, s)) - 34 * sl, shine: 0.4 + 0.2 * x.f, over: fallThread(t - s, 440, 1046) });
  },
  20: (t, x) => {
    if (x.framing === "A") { const s = t - x.ev.rope20, p = s < 0 ? 0 : Math.min(1, ease(s / 0.13)) - 0.16 * Math.exp(-s * 6) * Math.sin(s * 40), k = s > 0 ? 7 * Math.exp(-s * 8) * Math.sin(s * 70) : 0, l = LT.loft({ pull: clamp(p), dust: s < 0 ? 0 : clamp(s / 0.12) * Math.exp(-Math.max(0, s - 0.3) * 1.2), t }); return push(1.02 + 0.05 * x.f, [540, 900], l.back + l.front + l.light, k, Math.abs(k)); }
    const q = go(t, x.ev.eyes20 - 0.04, x.ev.eyes20 + 0.14, 0.12);
    return beside("FACE", { t, near: 0.95, z: 1.62 + 0.03 * x.f, at: [480, 1010], dx: 60, dy: -60, her: wait(t, 0.5), boy: { yaw: 3, headYaw: lerp(3, 10, q), expr: { from: "realise", to: "nothing", u: clamp(q) }, talk: 0, tear: 1, snap1: 1, blink: lerp(0.18, 0, clamp(q)), look: [lerp(-0.1, 1, q), lerp(0.85, -0.12, q)] } });
  },
  21: (t, x) => {
    const s = t - x.ev.bell21; if (x.framing === "A") { const l = LT.loft2({ swing: LT.stroke(s + LT.HIT), lag: LT.clap(s + LT.HIT), t, dust: s > 0 ? Math.exp(-s * 2) : 0 }), k = s > 0 ? 9 * Math.exp(-s * 5) * Math.sin(s * 60) : 0; return push(1.02, [540, 800], l.back + l.front + l.light, k * 0.5, k); }
    return beside("STILL", { t, tw: x.f0, wind: 0, near: 0.95, her: { shape: "wait", open: 0.5 }, boy: { idle: 0, yaw: 6, headYaw: 6, expr: { from: "nothing", to: "hope", u: seg(x.f, 0.3, 0.95) }, talk: 0, tear: 1, snap1: 1, blink: 0, look: tk(x.f, [[0, [0.9, -0.1]], [0.12, [0.9, -0.1]], [0.26, [-0.1, 0.9]], [0.5, [-0.1, 0.9]], [0.66, [0.9, -0.25]], [0.85, [0.9, -0.25]], [1.02, [0, -0.1]]]) } });
  },
  22: (t, x) => {   // he drops straight down out of the sickle, dives under it to the right, comes up on his knees
    const f = x.s, G = 1880, fall = clamp(f / 0.3) ** 1.7, dive = seg(f, 0, 0.29) * (1 - seg(f, 0.33, 0.64)), X = tk(f, [[0, 345], [0.22, 372], [0.54, 590], [0.66, 580]]), up = go(f, 0.44, 0.8, 0.05), L = 1 - lin(t, x.voEnd("L22") - 0.1, x.voEnd("L22") + 1), sh = seg(f, 0.45, 0.7) * L, lk = f > 0.3 ? 9 * Math.exp(-(f - 0.3) * 9) * Math.sin((f - 0.3) * 55) : 0;
    const s = LF.field("FREE", { t, wind: 1 }), l = LD.edge({ t: 0, calm: 0 }), o = { x: X, y: 950, k: 262, t, pose: "kneel", sit: lerp(0.5, 1, dive), armsUp: clamp(up), bow: 58 * dive, lean: 16 * dive + 2 * Math.sin(t * 5) * sh, roll: 14 * dive + 3 * Math.sin(t * 4.3) * sh, expr: ex(f, [[0, "nothing"], [0.3, "hope", 0.2], [0.55, "joy", 0.25]]), talk: Math.max(x.talk("L22", t), f > 1.7 ? 0.45 * sh * (0.5 + 0.5 * Math.sin(t * 21)) : 0), pitch: lerp(12, -12, seg(f, 0.36, 0.72)), tear: 0.9, dust: 0.7, soil: seg(f, 0.2, 0.7), snap1: 1, shake: sh * 0.8, blink: 0 };
    const p0 = unlogged(() => LK.person("boy", o).at), y = o.y + G - Math.max(p0.kneeL[1], p0.kneeR[1]) - 330 * (1 - fall); LK.resetIds(); const p = LK.person("boy", { ...o, y });
    const c = (q, t0, sd) => crumbs(q[0], q[1] - 20, f - t0, 13, sd, 380);
    return push(1.0 + 0.03 * ease(x.u), [560, 1000], s.back + s.mid + PR.dot({ x: X, y: 1852, w: lerp(240, 560, fall), h: 60 }) + l.back + l.front + l.top + puff(X, 1870, 900, (f - 0.28) / 0.75, 0.8, 13, 3) + p.front + p.hands + c(p.at.handL, 0.6, 3) + c(p.at.handR, 0.64, 60) + c(p.at.handL, 1.35, 90) + s.front + s.light, 0, lk);
  },
  23: (t, x) => {
    const e = x.ev.laughEnd23, L = 1 - lin(t, e - 0.25, e), u = 0.75 * seg(x.s, 0.12, 0.95), q = 11 * L * Math.sin(t * 2 * Math.PI * 5.2);
    return handsShot({ t, u, th: Math.min(t, e + 0.3), hy: q, dy: lerp(-40, 150, seg(x.s, 0.85, 2.0)), z: lerp(1.04, 1.2, seg(x.s, 0.85, 2.0)) });
  },
  24: (t, x) => {
    const w = x.word("L23", "half"), n = seg(x.s, 0, 2.6), s = LT.tower({ h: 12.5, near: n, t }), l = LD.hoodTip({ u: clamp((t - w + 0.05) / 1.25), p: [300, 1190], t });
    return push(1 + 0.02 * x.u, [540, 1060], s.back + s.front + s.light + l.back + l.front + l.top);
  },
  25: (t, x) => {
    const base = { yaw: -8, headYaw: -16 };
    if (x.framing === "A") { const c = 1 - (1 - clamp(x.f / 0.55)) ** 3; return above({ t, come: invEase(c), near: lerp(0.25, 0.8, seg(x.f, 0.08, 0.5)), her: sayOr(x.talk("L24", t), t, wait(t, 0.35)), boy: { ...base, headYaw: lerp(4, -20, seg(x.f, 0.15, 0.5)), expr: ex(x.f, [[0, "hope"], [0.12, "nothing", 0.2], [0.95, "empty", 0.35]]), look: tk(x.f, [[0, [0.2, 0.1]], [0.3, [-0.95, -0.3]], [1.3, [-0.95, -0.25]]]), blink: 0 } }); }
    if (x.framing === "B") { const a = x.voEnd("L25"), g = t > 91.05 && t < 91.45 ? 0.22 * Math.sin((t - 91.05) / 0.4 * Math.PI) ** 2 * (0.6 + 0.4 * Math.sin(t * 34)) : t > a + 0.05 ? 0.16 * Math.exp(-(t - a) * 6) : 0;
      return above({ t, come: 1, near: 0.8, z: 1.45 + 0.05 * ease(x.f / 2.37), at: [740, 1130], dx: -130, dy: -100, her: sayOr(x.lead("L25", t), t, wait(t, 0.5)), boy: { ...base, headYaw: tk(x.f, [[0, -14], [0.8, 2], [1.5, -12], [2.3, -6]]), expr: ex(t, [[x.f0, "think"], [x.at("L25") + 0.75, "empty", 0.3], [x.word("L25", "farmer...") - 0.2, "think", 0.3], [a, "empty", 0.4]]), talk: Math.max(x.talk("L25", t), g), look: tk(x.f, [[0, [-0.2, -0.6]], [0.55, [0.7, -0.4]], [0.95, [-0.6, 0.5]], [1.35, [0.3, 0.7]], [1.75, [0.5, -0.5]], [2.2, [-0.3, 0.35]]]), blink: 0 } }); }
    const q = t - x.ev.shake25; return above({ t, come: 1, near: lerp(0.8, 0.85, silence(t, x, "L26", x.f0, x.f1)), shake: q > 0 ? -Math.sin((q / 0.65) * 2 * Math.PI) * (1 - 0.75 * lin(q, 0, 1.3)) : 0, her: sayOr(x.talk("L26", t), t, rest), boy: { ...base, headYaw: -18, expr: "empty", talk: 0, look: [-0.95, -0.25], blink: 0 } });
  },
  26: (t, x) => {
    const cyc = 1.25, ph = 0.25 + x.s * cyc, k = 1900 / (12.3 - 1.75 * x.s), w = x.at("L27") + 1.75;   // he really walks: the lane passes under him at the speed of his steps
    const j = pulseAt(t, x.f0 + 0.55, 0.5) + (x.framing === "B" ? pulseAt(t, x.f0 + 1.35, 0.45) * 0.7 : 0), base = { step: ph, expr: "careful", pitch: 20, look: LOOKJ, lids: 0.2, blink: 0 };
    if (x.framing === "A") return laneShot({ t, k, z: 1.02 + 0.05 * x.f, at: [600, 960], little: { ...base, slop: 0.35 } });
    void w; const K = laneAt(k); return laneShot({ t, k, z: 1.95, at: [600, K.y + 0.95 * k], dx: -40, dy: 960 - (K.y + 0.95 * k), little: { ...base, pitch: 20 + 6 * j, roll: 5 * Math.sin(x.f * 4) * j, slop: clamp(0.3 + 0.8 * j), hug: 1 - 0.1 * j }, over: (a) => (j > 0 ? splash(a.jug[0], a.jug[1] - 0.44 * k, t - x.f0 - 0.55, k) + splash(a.jug[0], a.jug[1] - 0.44 * k, t - x.f0 - 1.35, k, 40) : "") });
  },
  27: (t, x) => {
    if (x.framing === "A") { const f = x.f, l = tk(f, [[0, [0, 0.1]], [0.13, [0, 0.1]], [0.21, [-0.95, -0.05]], [0.53, [-0.95, -0.05]], [0.61, [0.05, 0.95]], [0.88, [0.05, 0.95]], [0.96, [-0.95, -0.05]]]), b = (q) => 0.8 * Math.max(0, 1 - Math.abs(f - q) / 0.07); return push(2.1 + 0.06 * f, [540, 940], LF.sky("EYES", { t }).back + LK.eyesNear({ t, look: l, wet: 1, brow: 0.7 + 0.3 * seg(f, 0.6, 0.9), blink: Math.max(b(0.17), b(0.57)), tear: 1 }).svg, 0, -30); }
    if (x.framing === "B") { const u = seg(t, x.ev.beam27 - 0.22, x.ev.beam27 + 0.12), g = go(t, x.ev.beam27 - 0.1, x.ev.beam27 + 0.2, 0.1); const s = LF.lane("LANE", { t }), l = LD.back({ t }), p = LK.person("little", { x: 620, y: 900 - 10 * g, k: 330, t, pose: "carryJug", tuck: 0.7, step: 0.25, slop: 0.2 * (1 - u), expr: { from: "careful", to: "beam", u: clamp(g) }, pitch: lerp(20, -3, u), lids: 0.2 * (1 - u), look: [lerp(LOOKJ[0], 0, u), lerp(LOOKJ[1], -0.05, u)], blink: 0 }); return push(1.0 + 0.04 * x.f, [620, 900], s.back + s.mid + PR.dot({ x: 622, y: 1890, w: 360, h: 60 }) + p.svg + s.front + l.back + l.front + l.top); }
    const s = x.ev.snap27, u = t < s ? 0.1 * lin(t, x.f0, s) : lerp(0.12, 1, lin(t, s, s + 0.8)); return collarShot({ t, snap1: 1, snap2: u, soil: 1, z: 1.22 + 0.04 * x.f, at: [560, 1060], dy: lerp(44, 32, lin(t, x.f0, s)) - 34 * go(t, s - 0.02, s + 0.1, 0.1), shine: 0.62, over: fallThread(t - s, 585, 1066) });
  },
  28: (t, x) => {
    const son = x.word("L28", "son..."), be = x.word("L28", "Behind"), a = [790, 1050], up = seg(t, son + 0.42, son + 0.8), lv = x.lead("L28", t) * (t < son + 0.35 ? 1 : 0), T = x.ev.tear28;
    return tearShot({ t, z: 1 + 0.045 * ease(x.u), at: [560, 1060], herAt: [lerp(a[0], 330, up), lerp(a[1], -900, up)], her: sayOr(lv, t, t < son + 0.35 ? wait(t, 0.3) : rest), talk: x.talk("L28", t), lids: seg(t, x.ev.lids28 - 0.06, x.ev.lids28 + 0.24), tear: lerp(0.3, 1, lin(t, T - 0.75, T)), run: lin(t, T - 0.02, T + 0.85), look: tk(t, [[x.at("L28") - 0.3, [-0.9, 0.1]], [x.at("L28") + 0.1, [-0.1, 0.75]], [be - 0.1, [-0.1, 0.75]], [be + 0.2, [0.1, 0.9]]]) });
  },
  29: (t, x) => {
    if (x.framing === "A") { const q = t - x.ev.loop29, l = LD.belt({ t, pan: 1, hat8: 1, drop: q > 0 ? clamp(q / 0.5) : 0, sway: LL.wind(t, 540) * 0.4 + (q > 0 ? 1.5 * Math.exp(-q * 2.2) * Math.sin(q * 11) : 0.12 * Math.sin(t * 30) * lin(t, x.f0, x.ev.loop29)) }); return push(1.12 + 0.03 * x.f, [680, 1120], LF.sky("BELT", { t }).back + l.back + l.front + l.top, -60, -20); }
    if (x.framing === "B") { const [hx, hy, hk] = V.HAT.hat, q = t - x.ev.hat29, T0 = 0.4, y = q < 0 ? hy - 1500 * Math.max(0, 1 - ((q + T0) / T0) ** 2) : hy - 62 * Math.max(0, Math.sin(Math.PI * clamp(q / 0.2))), sq = q < 0 ? 0 : 0.09 * Math.exp(-q * 9) * Math.cos(q * 26), rl = q < 0 ? lerp(30, -4, clamp((q + T0) / T0)) : -6 + 6 * Math.exp(-q * 6) * Math.cos(q * 22), s = LF.ground("HAT", { t }), h = strawHat({ x: 0, y: 0, k: hk * 1.12, pitch: q < 0 ? lerp(50, 24, clamp((q + T0) / T0)) : 24, roll: rl, t }).svg, a = clamp((q + T0) / T0);
      return push(1.03, [540, 1200], s.back + fill(oval(hx + 6, hy + 66, hk * (0.5 + 0.38 * a), hk * (0.09 + 0.08 * a)), E.shadow, 0.6 * a) + lap() + puff(hx, hy + 70, 660, q / 0.55, 0.85, 12, 7) + `<g transform="translate(${r1(hx)} ${r1(y + 70 * sq)}) scale(${(1 + sq * 0.6).toFixed(3)} ${(1 - sq).toFixed(3)})">${h}</g>`, 0, q > 0 ? 7 * Math.exp(-q * 10) * Math.sin(q * 60) : 0); }
    const [a, b] = x.ev.turn29, v = lin(t, a, b), u = v - 0.055 * Math.sin(2 * Math.PI * v), en = seg(u, 0.55, 1), s = LF.low("TURN", { t, wind: 0.35 + 0.65 * en, gust: 0.8 * en }), l = LD.turn({ u, t, look: [0, 0.35], mouth: rest }); return push(1 + 0.06 * ease(x.f / (x.f1 - x.f0)), [540, 850], s.back + l.back + l.front + l.top + s.mid + s.front + (s.light ?? ""));
  },
  30: (t, x) => { const e = x.ev.shadow30, u = seg(t, e[0], e[1]), h = seg(x.s, 0, 0.42); return last({ t, out: go(x.s, 0.05, 0.5), k: lerp(240, 252, h), feet: lerp(1412, 1420, h), down: 1030 * (1 - u), look: [0, lerp(0, -0.42, seg(t, e[1] - 0.25, e[1] + 0.12))], blink: 0 }); },
};
const invEase = (v) => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (ease(m) < v) a = m; else b = m; } return (a + b) / 2; };   // LD.down eases come itself: this undoes it
// a figure drawn only to be measured leaves no trace in the limb checkers' logs
const unlogged = (fn) => { const G = globalThis, L = Object.keys(G).filter((q) => /^__\w*LOG$/.test(q) && Array.isArray(G[q])).map((q) => [G[q], G[q].length]), r = fn(); for (const [a, n] of L) a.length = n; return r; };
const pulseAt = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * ((t - a) / d) ** 0.6));
function splash(x, y, q, k, sd = 1) { if (q <= 0 || q > 0.62) return ""; let s = ""; for (let i = 0; i < 7; i++) { const a = lerp(-2.5, -0.64, i / 6), v = k * (1.4 + 1.3 * hash(sd + i * 3)), X = x + Math.cos(a) * v * q * 1.1, Y = y + Math.sin(a) * v * q + 5.2 * k * q * q, r = k * (0.022 + 0.03 * hash(sd + i * 7)); s += drop(X, Y, r, Math.cos(a) * 40); } return s; }
export const HAS = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
export function draw(shot, t, x) { LK.resetIds(); return SHOT[shot](t, x); }
