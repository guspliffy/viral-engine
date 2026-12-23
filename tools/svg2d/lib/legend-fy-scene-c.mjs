// The ladle (Funayurei): THE SCENES 24-35 (composer SC, 23 Dec 2026). One function per framing takes a plain state and returns the frame's body; draw(shot, t, x) types the motion of each shot.
// Used by storyboards/series/legend/ladle/s3.mjs only. SHOT-SPEC.md part C, briefs/S0-notes.md. All pure in the board's time.
import * as FY from "./legend-fy-look.mjs";
import * as FP from "./legend-fy-plan.mjs";
import * as SEA from "./legend-fy-sea.mjs";
import * as BO from "./legend-fy-boat.mjs";
import * as SH from "./legend-fy-shore.mjs";
import * as FD from "./folklore/cast/fy-dead.mjs";
import { father, arm, bailPhase } from "./folklore/cast/fy-father.mjs";
import { ladleAt, ring as ladleRing } from "./folklore/cast/fy-ladle.mjs";
import { hand, sleeveEnd, cordOnHandle } from "./folklore/cast/fy-hands.mjs";
import { field, cordOnLadle, longHandle } from "./folklore/cast/fy-inserts.mjs";
import { FM, aimCam, spot, kf, soft } from "./folklore/cast/fy-moves.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, camera, resetIds, reach, within, solved } from "./folklore/base/figure.mjs";
import { standing } from "./folklore/base/stand.mjs";
import { rod } from "./folklore/base/things.mjs";
import { BRACE, bracing } from "./legend-fy-scene-b.mjs";
import { blinkNow } from "./folklore/cast/fy-nami.mjs";
import { add, sub, mul, unit, dot } from "./kit/skeleton.mjs";
const { M, E, lerp, clamp, mix, hash } = FY, V = FP.VIEWS, TAU = Math.PI * 2;
const NAMI = makeNami(), GRAN = makeGran();
const G = (tr, s) => (tr && s ? `<g transform="${tr}">${s}</g>` : s), scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), op = (a, s) => (a >= 0.995 ? s : a <= 0.005 ? "" : `<g opacity="${a.toFixed(3)}">${s}</g>`);
const lampRim = (side, a = 0.9) => ({ side, col: E.rimLamp, a }), iceRim = (side, a = 0.7) => ({ side, col: E.rimIce, a });
const pushHit = (e) => 0.02 * (1 - soft(0, 0.133, e)); // the 2 % hit on a hard cut, 4 frames
// file weight only: every path of a frame on half pixels in relative steps, the rounding error is carried along the path (never more than a quarter pixel beside the drawing); a long outline that is used twice (ink, then fill) is written once
const NARG = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }, num = (v) => { const r = String(v); return r.startsWith("0.") ? r.slice(1) : r.startsWith("-0.") ? "-" + r.slice(2) : r; };
// fuse(segs): runs of small smooth pieces become one longer curve where it stays within TOL px of the drawing, points that lie on a straight line go. segs = [[cmd, ...absolute numbers], x0, y0]
const TOL = 0.44;
function fuse(S) {
  const out = []; let i = 0; const near = (p, L) => { let m = 1e9; for (let q = 1; q < L.length; q++) { const [ax, ay] = L[q - 1], [bx, by] = L[q], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l)) : 0, d = Math.hypot(p[0] - ax - dx * u, p[1] - ay - dy * u); if (d < m) m = d; } return m; };
  while (i < S.length) { const a = S[i]; let j = i;
    if (a.c === "c") { let best = a; const pts = [], len = Math.hypot(a.g[4] - a.x, a.g[5] - a.y); let tot = len; while (j + 1 < S.length && S[j + 1].c === "c" && j - i < 7) { const p = S[j], n = S[j + 1], ux = n.x - p.g[2], uy = n.y - p.g[3], vx = n.g[0] - n.x, vy = n.g[1] - n.y, lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); if (lu < 1e-6 || lv < 1e-6 || (ux * vx + uy * vy) / (lu * lv) < 0.985) break;
        pts.push([n.x, n.y], [(n.x + 3 * n.g[0] + 3 * n.g[2] + n.g[4]) / 8, (n.y + 3 * n.g[1] + 3 * n.g[3] + n.g[5]) / 8]); const ln = Math.hypot(n.g[4] - n.x, n.g[5] - n.y); tot += ln; const f1 = tot / (len || 1), f2 = tot / (ln || 1), x3 = n.g[4], y3 = n.g[5], g = [a.x + (a.g[0] - a.x) * f1, a.y + (a.g[1] - a.y) * f1, x3 + (n.g[2] - x3) * f2, y3 + (n.g[3] - y3) * f2, x3, y3];
        const L = []; for (let q = 0; q <= 14; q++) { const u = q / 14, v = 1 - u; L.push([v * v * v * a.x + 3 * v * v * u * g[0] + 3 * v * u * u * g[2] + u * u * u * x3, v * v * v * a.y + 3 * v * v * u * g[1] + 3 * v * u * u * g[3] + u * u * u * y3]); }
        const m0 = [(a.x + 3 * a.g[0] + 3 * a.g[2] + a.g[4]) / 8, (a.y + 3 * a.g[1] + 3 * a.g[3] + a.g[5]) / 8]; if (near(m0, L) > TOL || pts.some((p2) => near(p2, L) > TOL)) break; best = { c: "c", x: a.x, y: a.y, g }; j++; } out.push(best); }
    else if (a.c === "l") { const pts = []; while (j + 1 < S.length && S[j + 1].c === "l" && j - i < 24) { const n = S[j + 1]; pts.push([n.x, n.y]); if (pts.some((p2) => near(p2, [[a.x, a.y], [n.g[0], n.g[1]]]) > TOL)) break; j++; } out.push(j > i ? { c: "l", x: a.x, y: a.y, g: S[j].g } : a); }
    else out.push(a); i = j + 1; }
  return out;
}
export function slim(svg, st = 0.5) {
  const R = (v) => Math.round(v / st) * st + 0, seen = new Map();
  let s = svg.replace(/ d="([^"]*)"/g, (m0, d) => {
    let out = "", last = "", cur = "", x = 0, y = 0, X = 0, Y = 0, sx = 0, sy = 0, SX = 0, SY = 0; // x, y true pen, X, Y the pen as it is written
    const put = (L) => { for (const v of L) { const q = num(v); out += last === "" || q[0] === "-" || (q[0] === "." && last.includes(".")) ? q : " " + q; last = q; } };
    let segs = [], bad = false;
    for (const [, c, body] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const l = c.toLowerCase(), n = NARG[l], rel = c === l, a = (body.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number); if (n === undefined || l === "a" || (n && a.length % n)) { bad = true; break; }
      if (!n) { segs.push({ c: "z", x, y, g: [] }); x = sx; y = sy; continue; }
      if (!segs.length && (l !== "m" || a.length > 2)) { bad = true; break; }
      for (let i = 0; i < a.length; i += n) { const bx = rel ? x : 0, by = rel ? y : 0, g = l === "h" ? [bx + a[i], y] : l === "v" ? [x, by + a[i]] : Array.from({ length: n }, (_, j) => a[i + j] + (j % 2 ? by : bx)), k = l === "h" || l === "v" || (l === "m" && i > 0) ? "l" : l; segs.push({ c: k, x, y, g }); x = g[g.length - 2]; y = g[g.length - 1]; if (k === "m") { sx = x; sy = y; } } }
    if (bad) return m0;
    for (const q of /[stST]/.test(d) ? segs : fuse(segs)) { if (q.c === "z") { out += "z"; cur = "z"; last = ""; X = SX; Y = SY; continue; }
      const first = out === "", g = q.g, o = []; for (let j = 0; j < g.length; j += 2) o.push(R(g[j] - X), R(g[j + 1] - Y)); let k = q.c; if (k === "l" && o[0] === 0 && o[1] === 0) continue; if (k === "l" && o[1] === 0) { k = "h"; X += o[0]; o.length = 1; } else if (k === "l" && o[0] === 0) { k = "v"; Y += o[1]; o.shift(); } else { X += o[o.length - 2]; Y += o[o.length - 1]; }
      if (k === "m") { SX = X; SY = Y; } if (k !== cur || k === "m") { out += first ? "M" : k; last = ""; cur = k; } put(o); if (k === "m") cur = first ? "M" : "l"; }
    if (out.length > 80) seen.set(out, (seen.get(out) ?? 0) + 1);
    return ` d="${out}"`; });
  const ids = new Map(); let k = 0, defs = ""; for (const [d, n] of seen) if (n > 1) { ids.set(d, `sl${k}`); defs += `<path id="sl${k++}" d="${d}"/>`; }
  s = s.replace(/<path((?: [\w:-]+="[^"]*")*?) d="([^"]*)"((?: [\w:-]+="[^"]*")*)\/>/g, (m, a, d, b) => (ids.has(d) && !/ id=/.test(a + b) ? `<use href="#${ids.get(d)}"${a}${b}/>` : m));
  return (defs ? `<defs>${defs}</defs>` : "") + s;
}
let MD = ["lamp"]; const mood = (...a) => { MD = a; FY.mood(...a); }, inLamp = (f) => { FY.mood("lamp"); const r = f(); FY.mood(...MD); return r; }; // a throw is always lamp light, whatever the shot's mood
const once = {}, make = (id, f) => (once[id] ??= f());

// ================================================================ her at the oar as in key-I6: the shaft runs from her left shoulder down across her to the blade over the port side
const OARCOL = { get f() { return M.wood; }, get d() { return M.woodD; }, get l() { return M.woodL; } };
export function rowAcross(t, o = {}) { // o { T, look, turn, expr, m: 1 = the blade over her right side (24: screen left) | -1 over her left side (25c, 26c), yaw, flat: how flat the shaft lies, end: hh from the lower hand to the tip of the blade (then the shaft ends just above her upper hand: one whole oar, 25c, 26c) }
  const P = NAMI.prop, T = o.T ?? 1.1, m = o.m ?? 1, a = TAU * t / T, z = Math.sin(a), q = Math.cos(a), y0 = P.shoulder, c2 = (d, A) => unit(sub(d, mul(A, dot(d, A)))), X = (v) => [v[0] * m, v[1], v[2]], lo = m > 0 ? "R" : "L", hi = m > 0 ? "L" : "R", f = o.flat ?? 0;
  const st = standing(NAMI, { t, yaw: 0, pos: [0, 0, 0], stance: P.hw * 1.9, pose: { root: [0.05 * q * m, P.hip - 0.1 - 0.04 * z * z, 0.06 * z], pitch: 5 + 6 * z, bend: 6 + 6 * z, twist: -7 * z * m, side: -3 * q * m, head: { nod: 2 - 4 * z, yaw: (o.turn ?? 24) + 5 * z * m, tilt: 3 * q * m }, legPole: [0.25, -0.1, 1], breath: Math.sin(a), breathAmp: 0.03 }, face: { expr: o.expr ?? "strength", look: o.look ?? [0.6, 0.15], blink: blinkNow(t, 3), talk: 0 } });
  const A = unit(X([-0.8, -0.5 - 0.07 * z + 0.12 * f, 0.26 + 0.1 * q])), G1 = X([-0.36 + 0.1 * z, y0 - 0.84 + 0.07 * q, 0.6 + 0.07 * z]), G2 = sub(G1, mul(A, o.gap ?? 0.55)), S = solved(st).J;
  const r = within(st, lo, { p: G1, aim: c2(sub(G1, add(S["shoulder" + lo], X([-0.1, 0.1, 0]))), A), palm: X([0.05, -0.47, -0.73]), pose: "grip", pole: [0.8, -0.6, -0.3] }), l = within(st, hi, { p: G2, aim: c2(X([-0.35, 0.79, 0.51]), A), palm: X([-0.49, 0.31, -0.81]), pose: "grip", pole: o.pole ?? [0.9, -0.75, -0.3] }); reach(st, lo, r.p, r); reach(st, hi, l.p, l);
  for (const S of ["L", "R"]) { const J = solved(st).J, hd = st.hands[S], fo = unit(sub(J["wrist" + S], J["elbow" + S])), am = unit(hd.aim), cs = dot(fo, am), mx = 70 * Math.PI / 180; if (Math.acos(clamp(cs, -1, 1)) > mx) hd.aim = add(mul(fo, Math.cos(mx)), mul(unit(sub(am, mul(fo, cs))), Math.sin(mx))); }
  const oar = { ...rod({ id: "oar", grip: G1, axis: A, colours: OARCOL, prof: o.end ? [[-(o.gap ?? 0.55) - 0.2, 0.045], [-(o.gap ?? 0.55) - 0.16, 0.06], [0, 0.05], [o.end - 1.05, 0.056], [o.end - 0.8, 0.09], [o.end - 0.6, 0.15], [o.end - 0.08, 0.165], [o.end, 0.11]] : [[-1.25, 0.045], [-1.2, 0.058], [0, 0.05], [1.3, 0.056], [1.6, 0.08], [1.85, 0.15], [2.6, 0.17], [2.7, 0.12]] }), long: true }, sg = oar.sign; oar.sign = (p, cam) => ([G1, G2].some((e) => Math.hypot(...sub(p, e)) < 0.34) ? 1 : sg(p, cam)); st.t = t; st.wet = 0.5; st.wind = [0.06 * z, 0];
  return { people: [st], solids: [oar], at: { blade: add(G1, mul(A, (o.end ?? 2.4) - 0.2)) } };
}
// she stands in the water, but the shaft leaves the boat over the rail: beyond x0 the oar is dry
function wetRow(b, svg, w, x0, side) { const id = FY.uid("o"), c = FY.uid("k"), u = `<use href="#${id}"/>`; return `<defs><g id="${id}">${svg}</g></defs>${b.wet(u, w)}<clipPath id="${c}"><path d="${side > 0 ? `M${x0} -100H1300V2000H${x0}Z` : `M-200 -100H${x0}V2000H-200Z`}"/></clipPath><g clip-path="url(#${c})">${u}</g>`; }
// where the blade goes into the sea: broken foam round it, rings that run out; it covers the last bit of the blade
function dip(t, c, f, k) { const [x, y] = spot(c, f.at.blade), w = 0.32 * k, a = (m, yy, L, th) => SEA.brush([[x + m * w * 0.1 - L, y + yy], [x - L * 0.3, y + yy + 0.05 * k], [x + L * 0.4, y + yy + 0.045 * k], [x + L, y + yy - 0.02 * k]], th); return SEA.P(SEA.disc(x + 0.05 * k, y + 0.14 * k, w * 1.15, 0.12 * k), mix(M.sea, M.deep, 0.4), 0.92) + SEA.P(a(0, 0.03 * k + 2 * Math.sin(t * 7), w, 0.05 * k) + a(1, 0.13 * k, w * 0.7, 0.03 * k), M.foam, 0.95) + SEA.P(a(-1, 0.19 * k + 2 * Math.sin(t * 5 + 1), w * 1.25, 0.022 * k), M.glint, 0.8) + SEA.rings(t * 1.6, [[x, y + 0.1 * k, w * 1.1, 0.28, 3]], { n: 2, a: 0.7 }); }
// ================================================================ ABOVE, the climax (24)
const SCOOP24 = [[0, 0.44, 0.34, 194, 122, 26, 0], [0.12, 0.44, 0.42, 192, 130, 36, 0.6], [0.27, 0.55, 0.26, 199, 188, 34, 1], [0.41, 0.46, 0.06, 210, 252, 12, 0.95], [0.52, 0.06, 0.02, 212, 294, -30, 0.1], [0.66, 0.4, 0.06, 204, 266, -12, 0], [0.84, 0.55, 0.26, 204, 184, 15, 0]];
const ARM24 = (t, dips) => ({ hand: [772, 738], from: [1165, 1290], k: 300, u: bailPhase(t, dips), keys: SCOOP24 });
export function above(t, s) { // s { water, press, grab, n, dips, face, granFace, rock, z, at, drift, lanterns, rowT }
  const A6 = V.ABOVE.i6, sea = SEA.sea("ABOVE", t, { lanterns: s.lanterns, press: s.press }), b = BO.boat("ABOVE", t, { water: s.water, press: s.press, crack: 1, leak: 0.6, oar: false }), r = FD.ring(t, { fogRow: true, grab: s.grab, press: 16, cord: "none", without: [5], look: [790, 700], near: 0 });
  const cN = make("cn24", () => aimCam({ at: (q) => rowAcross(q) }, 0, { ...A6.nami, yaw: 22 }, { tilt: 0.3 })), fN = rowAcross(t);
  const mG = make("g24", () => FM.plank({ a: GRAN, face: { look: [0.5, -0.55] } })), cG = make("cg24", () => aimCam(mG, 0.7, { ...A6.gran, yaw: 8 }, { tilt: 0.3 })), fG = mG.at(t + 0.7); for (const p of [...fN.people, ...fG.people]) p.rim = lampRim(1, 0.8);
  const nami = wetRow(b, scene(fN.people, fN.solids, cN).svg, { x: A6.nami.x, hw: 118, y: 872 }, 392, -1), gran = b.wet((scene(fG.people, fG.solids, cG).svg), { x: A6.gran.x, hw: 165, y: 1285 });
  const a = arm(t, { ...ARM24(t, s.dips), n: s.n, pull: s.pull ?? 0.6 });
  let back = "", front = ""; for (const d of s.dips) { const u = (t - d - 0.33) / 0.9; if (u <= 0 || u >= 1.25) continue; const f = arm(d + 0.36, ARM24(d + 0.36, s.dips)).at.cup, q = SEA.arc(t, { from: [f[0] - 30, f[1] + 10], via: [560, 335], to: [212, 640], u, w: 150, seed: 1 + Math.round(d * 10) }); back += q.back; front += q.front; }
  if (globalThis.KB) KB({ sea: sea.back + sea.mid + sea.front, behind: r.behind, rf: r.front, bb: b.back, bm: b.mid, arc: back + front, nami, gran, arm: a.svg });
  const body = sea.back + r.behind + sea.mid + G(b.bob, b.back + b.mid) + back + front + G(b.bob, nami + gran + b.front) + r.front + a.svg + sea.front + scr(sea.light + b.light);
  return { svg: G(FP.cam(s.z, s.at, s.drift, s.rock), body), at: a.at };
}
// ================================================================ THREE: one framing, three places (25)
export function three(part, t, s) { // s { water, z }
  const h = V.THREE.heads, sea = SEA.sea("THREE", t, { lanterns: s.lanterns ?? 0.6 }), st = part === "c", b = BO.boat("THREE", t, { part: st ? "c" : "a", water: s.water, crack: 1, leak: part === "a" ? 0 : 0.4, oar: false, ...(part === "a" ? { things: false } : {}) }); let ppl = "", over = "";
  const crowd = FD.crowd(t, { y: 1330, rows: 2, k: 150, turn: 1, at: [540, 1000], palms: 0, seed: 4, rim: iceRim(1, 0.5) });
  if (part === "a") { const pu = 0.82 + 0.18 * Math.sin(t * 5), m = make("g25", () => FM.plank({ a: GRAN, brace: true, push: (q) => 0.82 + 0.18 * Math.sin(q * 5), face: { expr: "strain" } })), c = make("cg25", () => aimCam(m, 0.5, BRACE)), f = m.at(t); return G(FP.cam(1 + s.z, [540, 960]), sea.back + G("translate(0 -205)", crowd.back) + sea.mid + G(b.bob, bracing(t, b, scene(f.people, f.solids, c).svg, { push: pu })) + sea.front + scr(sea.light + b.light + SEA.glow(1000, 700, 900, E.lamp, 0.22))); }
  if (part === "b") { const u = bailPhase(t, s.dips), a = arm(t, { hand: [640, 960], from: [1130, 1560], k: 400, u, n: 2, keys: SCOOP24 }); over = a.svg; for (const d of s.dips) { const v = (t - d - 0.3) / 0.7; if (v > 0 && v < 1.25) { const q = SEA.arc(t, { from: [730, 600], via: [420, 520], to: [70, 1080], u: v, w: 140, seed: 5 }); over = q.back + over + q.front; } } }
  if (part === "c") { const R = { m: -1, T: 0.95, turn: 0, look: [0, 0], flat: 1.5, end: 1.9 }, c = make("cn25", () => aimCam({ at: (q) => rowAcross(q, R) }, 0, { ...h.nami, x: 440, k: 310 })), f = rowAcross(t, R); ppl = wetRow(b, scene(f.people, f.solids, c).svg, { x: 440, hw: 230 }, 760, 1); over = dip(t, c, f, 310); }
  return G(FP.cam(1 + s.z, [540, 960]), sea.back + crowd.back + sea.mid + G(b.bob, b.back + b.mid + ppl + b.front) + over + sea.front + scr(sea.light + b.light));
}
// ================================================================ FATHER (26a, 28a)
// the hundred hands that come up behind him: three rows out of the dark, all in one slow move
function hundred(t, u, x0) {
  let defs = "", s = ""; const sw = FD.sway(t, 8), tone = (u) => { const g = (c) => mix(c, M.fog2, u); return { f: g(M.dskin), s: g(M.dskinS), d: g(M.dskinD), l: g(M.dskinL) }; }, R = [[800, 104, 1, 88, 0.3], [925, 138, 1, 118, 0.15], [1080, 178, 0, 160, 0]];
  R.forEach(([y, k, far, step, late], r) => { const ids = [["ask", -96, 1], ["reach", -78, 1], ["open", -92, -1]].map(([p, a, sd], i) => { const id = FY.uid("h"), h = hand(p, { x: 0, y: 0, k, ang: a, side: sd, who: "dead", t: t + i, fore: 0.5, far, tone: tone([0.5, 0.26, 0.05][r]), plain: far > 0, wet: far ? 0 : 1, seed: 3 + i }), sl = far > 1 ? { back: "", front: "" } : sleeveEnd({ x: 0, y: 0.5 * k, k, ang: -90, t, seed: 4 + i, len: 1.6, w: 0.17, flare: 1.4 }); defs += `<g id="${id}">${far > 1 ? `<path d="M${-0.1 * k} ${0.3 * k}H${0.1 * k}L${0.16 * k} ${2.4 * k}H${-0.16 * k}Z" fill="${M.far2D}"/>` : `<path d="M${-0.13 * k} ${0.55 * k}H${0.13 * k}L${0.24 * k} ${3 * k}H${-0.24 * k}Z" fill="${far ? M.far1D : M.robeD}"/>`}${sl.back}${h.svg}${sl.front}</g>`; return id; });
    const v = soft(late, late + 0.75, u), n = Math.ceil(1200 / step) + 1; for (let i = 0; i < n; i++) { const g = hash(r * 31 + i * 3.7), x = -50 + (r % 2) * step * 0.5 + i * step + (g - 0.5) * step * 0.3 + sw * (0.6 + 0.2 * r), up = (hash(i * 7.3 + r) - 0.5) * k * 0.9 + (1 - v) * 900; s += `<use href="#${ids[Math.floor(g * 2.99)]}" transform="translate(${x.toFixed(1)} ${(y + up).toFixed(1)}) rotate(${((g - 0.5) * 16 + (x - x0) * -0.012 + sw * 0.15).toFixed(1)})"/>`; } });
  return `<defs>${defs}</defs>${s}`;
}
export function dad(t, s) { // s { pose, u, n, rise, lift, look, z, crowd 0..1 (they rise behind him), cy, palms, warm, soft, sorrow, dips }
  const h = V.FATHER.heads.father, sea = SEA.sea("FACE_N", t, { lanterns: 0, lamp: s.warm }), cr = s.crowd > 0 ? FD.crowd(t, { y: s.cy ?? 1440, rows: 3, k: 190, up: 1.05, turn: 1, at: [h.x + 40, 1100], palms: s.palms ?? 0, both: true, jaw: 0.6, seed: 6, rim: iceRim(1, 0.5), without: s.without }).back : "";
  const f = father(s.pose, { t, x: h.x, y: h.y, k: h.k, u: s.u, n: s.n, rise: s.rise, lift: s.lift, look: s.look, pull: s.pull ?? 0.7, sorrow: s.sorrow ?? 0.6, soft: s.soft ?? 0.3, roll: s.roll, yaw: s.yaw, rim: { side: -1, col: mix(E.rimIce, E.rimLamp, s.warm), a: 0.9 } });
  let over = ""; for (const d of s.dips ?? []) { const v = (t - d - 0.27) / 0.8; if (v > 0 && v < 1.25) over += inLamp(() => SEA.arc(t, { from: [h.x + 440, h.y + 40], via: [h.x + 30, 520], to: [-10, 1180], u: v, w: 150, seed: 3 }).front); }
  return G(FP.cam(s.z, [h.x, 1000], s.drift), sea.back + G(`translate(0 ${((1 - s.crowd) * 420).toFixed(1)})`, cr) + sea.mid + (s.hundred > 0 ? hundred(t, s.hundred, h.x) : "") + over + f.svg + sea.front + scr(sea.light));
}
// ================================================================ ROW (26c)
export function row(t, s) {
  const h = V.ROW.heads.nami, sea = SEA.sea("ROW", t, { lanterns: 1.3 }), b = BO.boat("ROW", t, { water: s.water, oar: false, crack: 1 }), R = { m: -1, T: 0.85, turn: 14, look: [0.2, -0.1], flat: 1.35, end: 2.15 }, c = make("cn26", () => aimCam({ at: (q) => rowAcross(q, R) }, 0, { ...h, yaw: 14 })), f = rowAcross(t, R); f.people[0].rim = lampRim(1);
  return G(FP.cam(s.z, [520, 1020]), sea.back + sea.mid + G(b.bob, b.back + b.mid + wetRow(b, scene(f.people, f.solids, c).svg, { x: h.x, hw: 150, y: s.line }, 745, 1) + b.front) + dip(t, c, f, h.k) + sea.front + scr(sea.light + b.light));
}
// ================================================================ SHORE (27, 29)
const RUN = 1.05, SEAY = 1440;
const wavy = (y, t) => Array.from({ length: 13 }, (_, i) => `${i * 100 - 60} ${(y + 5 * Math.sin(i * 1.3 + t * 3.1) + 3 * Math.sin(i * 2.9 - t * 2.2)).toFixed(1)}`).join("L");
const add2 = (p, d) => (d ? [p[0] + d[0], p[1] + d[1]] : p);
// he tips over BACKWARDS: p 0 kneels .. 1 lies on the water .. 1.6 is under it. His knees shoot forward under the surface, his face stays with her
function fallOf(p, h) { const v = clamp(p) ** 1.55, th = 64 * v + 14 * clamp((p - 1) / 0.6), hx = lerp(h.x, h.x + 90, v ** 0.9), hy = lerp(h.y, SEAY - 130, v ** 1.35) + 560 * clamp((p - 0.94) / 0.66) ** 1.3; return { th, hx, hy, tr: `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${th.toFixed(2)}) translate(${-h.x} ${-h.y})`, roll: -34 * v, cx: lerp(h.x, h.x - 72, v), hw: lerp(190, 300, v) }; }
export function beach(t, s) { // s { warm, nt (the clock of her run), gap, up (0..1 his hand comes up), pose, u, n, fall (0..1.6), sea (0..1), noDad, face, nd / fd [dx, dy] px she / he is moved by a step or the surf, strain 0..1, z, at, drift, splashAt }
  const h = V.SHORE.heads, m = make("n27", () => FM.runSurf({ a: NAMI, stop: RUN })), c = make("cn27", () => aimCam(m, RUN + 1.6, h.nami)), f = m.at(s.nt), tip = add2(spot(c, f.at.tip), s.nd), end = make("tip27", () => spot(c, m.at(RUN + 1.2).at.tip)), q = s.sea === undefined ? null : SH.closeSea(t, { u: s.sea, x: 930 });
  const F = s.fall > 0 ? fallOf(s.fall, h.father) : null, nx = spot(c, f.people[0].pose.root ? [f.people[0].pos[0], 0, f.people[0].pos[2] + f.people[0].pose.root[2]] : [0, 0, 0])[0], o = { warm: s.warm, bodies: [[nx + (s.nd?.[0] ?? 0), 168 * clamp((nx + 60) / 160)], ...(s.noDad ? [] : [[F ? F.cx : h.father.x, F ? F.hw : 190]])] }, S = SH.shore("SHORE", t, o), rm = SH.rimFrom("SHORE", o);
  for (const p of f.people) { p.rim = rm; if (s.face) p.face = { ...p.face, ...s.face }; }
  const nami = G(s.nd ? `translate(${s.nd[0].toFixed(1)} ${s.nd[1].toFixed(1)})` : "", scene(f.people, f.solids, c).svg), up = s.up ?? 1, hand = up >= 1 ? [tip[0] + s.gap, tip[1] + 6] : [lerp(h.father.x - 190, end[0] + s.gap, up), lerp(h.father.y + 470, end[1] + 6, up) - 60 * Math.sin(Math.PI * up)];
  let d = s.noDad ? "" : father(s.pose, { t, x: h.father.x + (s.fd?.[0] ?? 0), y: h.father.y + (s.fd?.[1] ?? 0), k: h.father.k, strain: s.strain, u: s.u, n: s.n ?? 0, rise: s.rise ?? 1, hand, look: [-0.8, 0.05], sorrow: 0.7, soft: s.soft ?? 0.5, roll: F ? F.roll : undefined, rim: { ...rm, side: -1 } }).svg;
  if (d) { const id = FY.uid("w"); d = `<clipPath id="${id}"><path d="M-60 -300H1140V${SEAY}L${wavy(SEAY + (F ? 8 : 40), t).split("L").reverse().join("L")}Z"/></clipPath><g clip-path="url(#${id})">${G(F?.tr, d)}</g>`; }
  const hit = s.splashAt !== undefined && t > s.splashAt ? op(1 - soft(0.3, 0.5, t - s.splashAt), SEA.splash(t, { x: 1010, y: SEAY - 6, k: 210, t0: s.splashAt, gold: 0.1, seed: 4 })) : "";
  return { svg: G(FP.cam(s.z, s.at ?? [545, 1010], s.drift), S.back + S.mid + (q ? q.back : "") + d + nami + S.front + hit + (q ? q.front : "") + scr(S.light)), tip, gap: hand[0] - tip[0] };
}
// ================================================================ FACE_G at the shore (28c)
export function granFace(t, s) {
  const S = SH.shore("HOLE", t, { night: true }), m = make("g28", () => FM.nod({ a: GRAN, t0: 0.45, wet: 0.8, face: (q) => ({ tears0: 1 }) })), c = make("cg28", () => aimCam(m, 0, V.FACE_G.heads.gran)), f = m.at(t); f.people[0].rim = lampRim(1);
  return G(FP.cam(s.z, [540, 960]), S.back + S.mid + scene(f.people, f.solids, c).svg + S.front + scr(S.light));
}
// ================================================================ LISTEN (30)
export function listen(t, s) {
  const o = { lamp: s.lamp, out: s.out, ring: s.ring }, S = SH.shore("LISTEN", t, o), m = make("two", () => FM.standTwo({ a: GRAN, b: NAMI, find: 1.5 })), h = V.LISTEN.heads, c = make("ctwo", () => aimCam(m, 0, { ...h.gran, k: 220 })), f = m.at(t); for (const p of f.people) p.rim = SH.rimFrom("LISTEN", o);
  return G(FP.cam(s.z, [560, 760]), S.back + S.mid + scene(f.people, f.solids, c).svg + S.front + scr(S.light));
}
// ================================================================ FIND (31a)
// her own bare foot as she sees it: sd 1 = her right foot (big toe at its right side), (x, y) = the root of the big toe, k px per hh, curl 0..1
function footTop(x, y, k, sd, rot, curl, t) {
  const c = Math.cos(rot * Math.PI / 180), q = Math.sin(rot * Math.PI / 180), X = ([a, b]) => { const u = a * sd * k, v = b * k; return [x + u * c - v * q, y + u * q + v * c]; }, C = (L) => FY.smoothPath(L.map(X), true), w = 0.014 * k, id = FY.uid("ft");
  const toe = (a, b, r, l, g) => C([[a - r, b + l * 0.9], [a - r * 1.04, b + g], [a - r * 0.6, b - l * 0.55 + g], [a + r * 0.25, b - l * 0.6 + g], [a + r * 0.98, b - l * 0.05 + g], [a + r * 0.95, b + l * 0.9]]), cu = 0.03 * curl;
  const TO = [[0.045, 0.0, 0.056, 0.105, cu], [-0.05, 0.022, 0.036, 0.082, cu * 1.2], [-0.115, 0.044, 0.033, 0.074, cu * 1.1], [-0.172, 0.075, 0.03, 0.066, cu], [-0.222, 0.116, 0.028, 0.056, cu * 0.8]], d = C([[0.1, 0.05], [0.112, 0.16], [0.082, 0.3], [0.085, 0.45], [0.098, 0.62], [0.1, 0.9], [-0.17, 0.9], [-0.168, 0.62], [-0.196, 0.45], [-0.232, 0.3], [-0.256, 0.18], [-0.235, 0.115], [-0.1, 0.07]]), toes = TO.slice().reverse().map((q2) => `<path d="${toe(...q2)}" fill="${M.skin}" stroke="${E.ink}" stroke-width="${w.toFixed(1)}" stroke-linejoin="round"/>`).join("");
  const hi = TO.map(([a, b, r, l, g]) => { const p = X([a + r * 0.15, b - l * 0.22 + g]); return `<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(r * 0.5 * k).toFixed(1)}" ry="${(l * 0.16 * k).toFixed(1)}"/>`; }).join("");
  return `<path d="${C([[0.125, 0.08], [0.115, 0.3], [0.13, 0.95], [-0.215, 0.95], [-0.29, 0.34], [-0.285, 0.12], [-0.1, 0.0]])}" fill="${E.ink}" opacity=".34"/>${toes}<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${(w * 2).toFixed(1)}"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.skin}"/><g clip-path="url(#${id})"><path d="${C([[-0.3, 0.05], [-0.17, 0.2], [-0.145, 0.42], [-0.1, 0.62], [-0.1, 0.95], [-0.4, 0.95]])}" fill="${M.skinS}" opacity=".75"/><path d="${C([[0.02, 0.12], [0.055, 0.2], [0.03, 0.42], [0.035, 0.6], [0.005, 0.42], [-0.01, 0.2]])}" fill="${M.skinL}" opacity=".8"/></g><g fill="${M.skinL}" opacity=".75">${hi}</g><path d="${FY.smoothPath([[0.15, 0.72], [0.02, 0.76], [-0.1, 0.75], [-0.225, 0.7], [-0.27, 1.05], [0.2, 1.05]].map(X), true)}" fill="${M.trouser}" stroke="${E.ink}" stroke-width="${(w * 1.2).toFixed(1)}"/><path d="${FY.smoothPath([[0.13, 0.79], [0.02, 0.825], [-0.1, 0.815], [-0.21, 0.77]].map(X), false)}" fill="none" stroke="${M.trouserD}" stroke-width="${w.toFixed(1)}" stroke-dasharray="14 10"/>`;
}
export function findIt(t, s) {
  const S = SH.shore("FIND", t, { u: s.u }), q = S.at("carry"), l = ladleAt("goodBroken", { cup: [706 + (q.x - 674) * 0.5, q.y + 30], k: 540, ang: q.ang, tilt: 61 + 5 * Math.sin(t * 2.3) * (1 - s.u), t, wet: q.wet }), g = l.at.grip, r = q.ang * Math.PI / 180, kn = cordOnHandle({ x: g[0] + 92 * Math.cos(r), y: g[1] + 92 * Math.sin(r), k: 520, ang: q.ang, t, turn: 0.75, drag: [-40 * Math.cos(t * 3) * (1 - s.u), 26 * Math.sin(t * 2.3)], seed: 4 });
  return G(FP.cam(s.z, [540, 1560]), S.back + S.mid + footTop(322, 1652, 560, 1, 4, s.curl, t) + footTop(560, 1640, 560, -1, -5, s.curl * 0.8, t) + kn.under + l.svg + kn.over + S.front + scr(S.light));
}
// ================================================================ HOLE at dawn (31b)
export function hole(t, s) {
  const S = SH.shore("HOLE", t, {}), H = V.HOLE, m = make("nh", () => FM.waistDeep({ a: NAMI })), c = make("cnh", () => aimCam(m, 0, H.heads.nami)), f = m.at(0.0); const p = f.people[0]; p.t = t; p.face = { ...p.face, ...s.face };
  const x = H.ring.x + s.dx, y = H.ring.y + s.dy, rg = ladleRing({ kind: "good", x, y, r: H.ring.r, rIn: H.ring.rIn, t, wet: 1, seed: 2 });
  return G(FP.cam(s.z, [540, 990]), S.back + S.mid + G(`translate(0 ${s.head.toFixed(1)})`, scene(f.people, [], c).svg) + S.front + G(s.roll ? `rotate(${s.roll.toFixed(2)} ${x} ${y + 1500})` : "", longHandle([x + 150, y + 400], [x + 330, y + 1500], 58, t) + rg.svg) + scr(S.light));
}
// ================================================================ HOLD (33)
export function holdIt(t, s) {
  const S = SH.shore("HOLD", t, {}), m = make("ch", () => FM.cheek({ a: NAMI, b: GRAN, stop: s.stop, hold: { phi: 24, h: -0.03, up: 0.08, out: 0.5, aim: [-0.7, -0.6, 0.3], pole: [-1, -0.5, 0.4] }, faceB: (q) => ({ talk: s.talk(q), tears0: 0.6 }) })), c = make("cch", () => aimCam(m, 1, V.HOLD.heads.nami)), f = m.at(t);
  return G(FP.cam(s.z, s.at, s.drift), S.back + S.mid + scene(f.people, f.solids, c).svg + S.front + scr(S.light));
}
// ================================================================ LAST (34, 35)
export function last(t, s) {
  const S = SH.shore("LAST", t, { wave: s.shoreWave, push: s.push }), m = make("fb", () => FM.fromBehind({ a: NAMI, up: [-0.2, 0.3, -0.93] })), c = make("cfb", () => aimCam(m, 0, V.LAST.heads.nami)), f = m.at(t);
  return G(FP.cam(s.z, s.at ?? [540, 900], s.drift), S.back + G(S.cam.field, field(t, { wave: s.wave, fill: s.fill })) + S.mid + (s.push < 0.95 ? G(S.cam.nami, scene(f.people, f.solids, c).svg) : "") + S.front + scr(S.light));
}

// ================================================================ THE MOTION, shot by shot. e = seconds since this shot began, T = its length
// 27: the surf lifts both of them one after the other, she fights for half a step (1.55 s, 2.5 s), he leans out of his shoulder
const shoreMove = (e) => { const w = (d) => Math.sin((e - d) * 2.4), st = soft(1.2, 1.9, e), dip = (a) => Math.sin(Math.PI * clamp((e - a) / 0.42)); return { nd: [16 * soft(1.55, 1.9, e) + 16 * soft(2.5, 2.85, e) + 4 * st * w(0), 7 * dip(1.55) + 7 * dip(2.5) - 6 * st * w(0.3)], fd: [-10 * soft(1.7, 2.6, e) + 6 * st * w(0.5), -7 * st * w(0.8)], strain: st * (0.6 + 0.4 * Math.sin(e * 5.2)) }; };
const D = {
  24: (e, T, x) => above(e, { water: 0.75, press: 0.7, grab: 1, lanterns: 0.35, n: 2, dips: [-0.6, ...FP.SCOOPS[24]], z: 1.02 + 0.035 * e / T, at: [540, 800], rock: 0.8 * Math.sin(e * TAU / 2.6) }).svg,
  "25a": (e) => three("a", e, { water: 0.72, z: pushHit(e) }),
  "25b": (e) => three("b", e, { water: 0.7, z: pushHit(e), dips: [-0.45, FP.SCOOPS[25][0]] }),
  "25c": (e) => three("c", e, { water: 0.68, z: pushHit(e) }),
  "26a": (e, T) => { mood("lamp", "sea", 0.7); return dad(e, { pose: "bail", u: bailPhase(e, FP.SCOOPS[26]), dips: [-0.5, ...FP.SCOOPS[26]], n: lerp(4, 9, soft(0.2, 1.7, e)), rise: 1, look: [-0.2, 0.12], z: 1 + 0.03 * e / T, crowd: 1, warm: 0.4 }); },
  "26b": (e, T, x) => { const L = x.cues.lights3, i = L.filter((q) => x.t0 + e >= q - 1e-6).length - 1, s = SEA.sea("LIGHTS", e, { lanterns: FP.LANTERNS[26][Math.max(0, i)] }); return G(FP.cam(1 + 0.03 * (e % 0.3667)), s.back + s.mid + s.front + scr(s.light)); },
  "26c": (e, T) => { mood("lamp", "sea", 0.55 * (1 - soft(0.1, 1.0, e))); return row(e, { water: lerp(0.72, 0.15, soft(0, T, e)), line: lerp(1275, 1545, soft(0, T, e)), z: 1.14 + 0.05 * e / T }); },
  27: (e, T, x) => { const go = e + 0.42, st = soft(1.3, 2.9, e), q = shoreMove(e), tr = Math.sin(e * 23) * 1.6 * st; return beach(e, { warm: 1, nt: go, ...q, gap: lerp(lerp(120, 50, soft(0.9, 1.9, e)), 37, soft(2.3, 3.2, e)) + 4 * Math.sin(e * 5.2) * st * (1 - soft(2.7, 3.2, e)) + tr, up: soft(0.25, 1.05, e), pose: "kneel", z: 0.93 + 0.08 * soft(0.4, T + 0.6, e), drift: [0, 60], face: { talk: x.talk("L23", e + x.t0), expr: "hope", ...(e > 1.2 ? { blink: 0 } : {}) }, soft: 0.5 + 0.4 * st }).svg; },
  "28a": (e, T) => { const w = 1 - soft(0.1, 1.0, e); mood("lamp", "sea", 1 - w); return dad(e, { pose: "front", n: lerp(4, 14, soft(0.1, 1.1, e)), rise: 1, lift: soft(0.3, 0.7, e), look: [-0.2, 0.12], z: 1 + 0.03 * e / T, crowd: soft(-0.2, 0.6, e), cy: 1330, hundred: clamp((e - 0.02) / 1.15), warm: w }); },
  "28b": (e, T, x) => { const i = Math.min(2, Math.floor(e / (T / 3))); mood("lamp", "sea", 0.4); const S = SH.boats(i, e); return G(FP.cam(1 + 0.05 * (e % (T / 3)) / (T / 3)), S.back + S.mid + S.front + scr(S.light)); },
  "28c": (e, T) => granFace(e, { z: 1 + 0.04 * e / T }),
  29: (e, T) => { mood("lamp", "sea", 0.6); const fall = e < 0.72 ? 0 : (e - 0.72) / 0.52; return beach(e, { warm: 0.15, nt: 3.78 + e, ...shoreMove(3.367 + Math.min(e, 0.3)), gap: 37, pose: "takeback", u: clamp(e / 0.75), fall, n: 5, splashAt: 1.1, sea: e < 1.0 ? undefined : lerp(0.1, 1, (e - 1.0) / 1.1), noDad: fall > 1.6, z: 1.0 - 0.03 * soft(0.5, 1.6, e), drift: [-20 * soft(0.45, 1.05, e), 60], face: { expr: { mix: ["hope", "cry", soft(0.35, 1.1, e)] }, tears0: soft(0.3, 1.0, e) } }).svg; },
  30: (e, T) => { const l = 1 - soft(1.2, 2.4, e); mood("lamp", "dark", 1 - l); return listen(e, { lamp: l, out: Math.max(0, e - 2.4), ring: e / 7, z: 1.18 + 0.04 * e / T }); },
  "31a": (e, T) => findIt(e, { u: clamp(e / 1.3), curl: soft(0.55, 0.75, e) * (1 - 0.6 * soft(1.0, 1.3, e)), z: 1.14 + 0.03 * e / T }),
  "31b": (e, T) => hole(e, { dx: 0, dy: lerp(760, 0, soft(-0.12, 0.42, e)) - 16 * Math.sin(Math.PI * clamp((e - 0.36) / 0.4)) + 5 * Math.sin(e * 1.9), roll: lerp(9, 0, soft(-0.12, 0.5, e)) + 0.5 * Math.sin(e * 1.4), head: 4 * Math.sin(e * 1.7), z: 1 + 0.03 * e / T, face: { expr: { mix: ["search", "dawn", soft(0.85, 1.3, e)] }, look: [lerp(0.35 * Math.sin(e * 4.4), 0, soft(0.8, 1.1, e)), lerp(-0.2, 0.05, soft(0.8, 1.1, e))], tears0: soft(0.9, 1.6, e), blink: Math.max(0, 1 - Math.abs(e - 0.82) / 0.09) } }),
  32: (e, T) => G(FP.cam(1 + 0.04 * e / T), cordOnLadle(e).svg),
  33: (e, T, x) => { const cut = x.word("L26", "So") - 0.1 - x.t0, stop = x.cues.stops - x.t0, near = e >= cut; return holdIt(e, { stop, talk: (q) => x.talk("L26", q + x.t0), z: near ? 1.26 + 0.03 * (e - cut) / (T - cut) : 1 + 0.03 * e / cut, at: near ? [675, 554] : [540, 960], drift: near ? [-120, 6] : undefined }); },
  34: (e, T) => last(e, { z: 1.0 + 0.02 * e / T, push: 0, wave: 0, fill: 0 }),
  35: (e, T, x) => { const go = x.word("L28", "never") - x.t0 - 0.35, end = x.cues.black - x.t0; return last(2.667 + e, { z: 1.02, push: kf(e, [[go, 0], [go + 1.3, 0.5], [end, 1]]), fill: soft(0.25, 1.15, e), wave: clamp((e - (end - 1.75)) / 1.5), shoreWave: 0 }); },
};
export function draw(shot, t, x) { resetIds(); MD = [x.mood]; const e = t - x.t0; return slim(D[shot](e, x.t1 - x.t0, x)); }
