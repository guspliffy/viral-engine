// La Lechuza (new version): IN THE AIR, her claw on the roof edge, loose feathers (A2, 22 Dec 2026). Truth: crop-fly, lechuza-sheet.
//USAGE//
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, tubePts, taperLine, f1 } from "./kun-hands.mjs";
import { brush, land, surf, placeG, blendG, rowsOn, outline, edgePts, slit, fill, sm } from "./owl2-wings.mjs";
const { M, E, lerp, clamp, hash, mix } = LZ, D = Math.PI / 180;
const j = (s, a = 1) => (hash(s) * 2 - 1) * a, stroke = (d, w, c = E.ink, f = "none") => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export { land };

// ---------- wings spread, seen from below. Screen right; hh from the point between the shoulders. Columns: body .. wing tip. Rows: the arm .. the feather tips
const SPREAD = [[[.12, .02], [.72, -.12], [1.3, -.62], [1.86, -1.28], [2.72, -1.72]], [[.16, .5], [.8, .5], [1.5, .06], [2.12, -.66], [2.86, -1.5]], [[.2, 1.05], [.9, 1.3], [1.82, .9], [2.5, .08], [2.98, -1.2]], [[.26, 1.62], [1.0, 2.3], [2.0, 1.86], [2.8, .78], [3.02, -.8]]];
// both wings thrown forward and up: the last moment before she is on you
const LUNGE = [[[.2, .0], [.78, -.5], [1.24, -1.24], [1.72, -1.72], [2.5, -1.7]], [[.3, .5], [1.0, .16], [1.6, -.5], [2.14, -1.0], [2.7, -1.2]], [[.42, 1.1], [1.24, 1.02], [1.98, .4], [2.5, -.28], [2.84, -.62]], [[.56, 1.7], [1.5, 1.94], [2.34, 1.36], [2.86, .5], [2.98, 0]]];
// torn: the arm still up, the feathers blown apart
const TORN = [[[.12, .02], [.7, -.3], [1.2, -.96], [1.6, -1.7], [2.2, -2.3]], [[.2, .48], [.9, .3], [1.56, -.34], [2.0, -1.16], [2.5, -2.02]], [[.34, 1.0], [1.12, 1.04], [2.0, .5], [2.48, -.48], [2.74, -1.6]], [[.5, 1.56], [1.34, 1.96], [2.44, 1.4], [2.96, .18], [2.96, -1.16]]];
// a wing with a wet sheet round it: folded in, useless
const CRUSHED = [[[.2, .0], [.66, -.3], [1.0, -.7], [1.3, -.5], [1.52, -.0]], [[.28, .5], [.72, .3], [1.12, .0], [1.44, .16], [1.6, .5]], [[.4, 1.1], [.84, 1.06], [1.24, .84], [1.5, .9], [1.62, 1.1]], [[.52, 1.7], [.94, 1.84], [1.3, 1.7], [1.52, 1.62], [1.6, 1.66]]];
const FR = [{ v: -.02, len: .24, n: 13, kind: "scale", tone: -.15, wide: 1.6 }, { v: .1, len: .26, n: 13, kind: (h) => h < .5 ? "plain" : "covert", tone: (u, v, h) => h < .4 ? .1 : -.25 }, { v: .24, len: .28, n: 14, tone: (u, v, h) => h < .4 ? .25 : -.1 }, { v: .38, len: .6, n: 17, kind: (h) => h < .09 ? "broken" : "primary", tone: (u, v, h) => .25 + .4 * h, wide: 1.32, jit: .1 }];
// one point of a wing: beat (-1 down .. 1 up) turns it round the shoulder, the tips come later (flex, the speed of the beat -1..1)
const flapG = (G, beat, flex) => G.map((r, a) => r.map((p) => { const v = a / (G.length - 1), d = p[0], an = -(beat * 26 * Math.min(1, d / 1.4) + flex * 16 * v * Math.min(1, d / 1.2)) * D, x = p[0] - .1, y = p[1]; return [.1 + x * Math.cos(an) - y * Math.sin(an), x * Math.sin(an) + y * Math.cos(an)]; }));
// a steady beat: beat + flex for flight(), hz beats a second, fast down, slow up
export const flap = (t, hz = 1, ph = 0) => { const c = ((t * hz + ph) % 1 + 1) % 1, q = c < .4 ? c / .4 * .5 : .5 + (c - .4) / .6 * .5, a = q * Math.PI * 2; return { beat: Math.cos(a), flex: Math.sin(a) * (c < .4 ? 1 : .6) }; };
// the rope at her breast: u 0..1 over about 12 f. chest first, wings fold up over her, the head comes last
const yank = (u) => { const f = (a, b) => { const q = clamp((u - a) / (b - a)); return q >= 1 ? 1 : 1 - Math.cos(q * Math.PI * 1.35) * (1 - q) ** 1.6 * 1; }; return { chest: u <= 0 ? 0 : f(0, .8), head: u <= .18 ? 0 : f(.18, 1), wing: Math.sin(Math.PI * clamp(u * 1.15)) ** .8, legs: Math.sin(Math.PI * clamp((u - .1) * 1.1)) }; };

function neckTube(F, A, B, w, k, bend = 0) {   // her wrung neck: skin twisted like cloth
  const mid = [(A[0] + B[0]) / 2 + bend, (A[1] + B[1]) / 2], C = sample([A, mid, B], 9), N = C.length - 1, L = tubePts(C, (s) => w * (1.25 - .62 * s + .4 * Math.max(0, s - .75)), { tip: false }), l = L.slice(0, N + 1), r = L.slice(N + 1).reverse(); let s = stroke(path(L), F.LW * 2, E.ink, M.mask) + fill(path([...r.map((p) => p), ...C.map((p, i) => [lerp(p[0], r[i][0], .25), lerp(p[1], r[i][1], .25)]).reverse()]), M.maskS, .85);
  for (let i = 1; i < N; i += 2) { const a = l[i], b = r[Math.min(N, i + 3)], m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + w * .32]; s += taperLine([a, m, b], F.LW * .75, { col: i % 4 === 1 ? E.ink : M.neckD, a: .3, b: .3 }); }
  return s;
}
// the starved breast from below: ribs, keel, socks' strings left out; pale down at the belly, dark feathers round it
function trunk(br, P, k, t, breathe = 0) {
  const F = br.F, X = (L) => L.map((p) => [...P(p), ...(p[2] ? [1] : [])]); let s = "";
  const O = [[-.34, .0], [-.42, .4], [-.36, .86], [-.27, 1.3], [-.1, 1.62], [.1, 1.62], [.27, 1.3], [.36, .86], [.42, .4], [.34, 0], [0, -.1]];
  s += stroke(path(X(O)), F.LW * 1.8, E.ink, mix(M.featD, M.neckD, .25));
  // rib bars, both sides, curved up to the keel
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const y = .16 + i * .125, w = .335 - i * .028, h = .036 - i * .002; s += stroke(path(X([[sd * .035, y + .07], [sd * w * .5, y - .012], [sd * w, y + .045], [sd * (w + .015), y + .05 + h], [sd * w * .5, y + h * 1.5], [sd * .035, y + .07 + h * 2]])), F.LW * .8, E.ink, i % 2 ? M.rib : mix(M.rib, M.ribD, .18)); }
  s += stroke(path(X([[-.05, .1], [.05, .1], [.055, .5], [.035, .92], [0, 1.06], [-.035, .92], [-.055, .5]])), F.LW * .8, E.ink, M.rib) + fill(path(X([[.01, .12], [.045, .12], [.048, .5], [.03, .9], [0, 1.0]])), M.ribD, .6);
  // ragged breast feathers that grow over the ribs from both sides, belly down in torn points
  for (const sd of [-1, 1]) for (let i = 6; i >= 0; i--) { const y = .02 + i * .16; s += br.put(i % 3 ? "plain" : "covert", 60 + i + sd, -.35, P([sd * (.44 - .012 * i), y]), P([sd * (.27 - .02 * i + j(i + sd, .03)), y + .33]), k * .17); }
  for (let r = 1; r >= 0; r--) for (let i = 0; i < 5 - r; i++) { const x = (i - (4 - r) / 2) * .115; s += br.put("tuft", 80 + i + r * 9, -.2 - .4 * hash(i + r), P([x * .8, .92 + r * .2]), P([x * 1.5 + j(i + r, .02), 1.42 + r * .28 + .1 * hash(i)]), k * .2); }
  return s;
}
const tail = (br, P, k, sway) => [...Array(7).keys()].sort((a, b) => Math.abs(b - 3) - Math.abs(a - 3)).map((i) => br.put(i === 4 ? "broken" : "primary", 90 + i, -.4, P([(i - 3) * .06, .95]), P([(i - 3) * .2 + sway * .2, 2.25 - Math.abs(i - 3) * .12]), k * .24)).join("");

const VIEW = { FLY1: { x: 540, y: 620, k: 190, G: SPREAD, neck: 1.12, w: 1 }, FLY2: { x: 560, y: 700, k: 300, G: LUNGE, neck: .95, w: .92 }, FLY3: { x: 560, y: 560, k: 230, G: SPREAD, neck: 1.08, w: .86 } };
export function flight(pose = "FLY1", st = {}) {
  const V = VIEW[pose]; if (!V) throw new Error(`flight: no pose "${pose}" (FLY1 FLY2 FLY3)`);
  const { x, y, k, t = 0, beat = 0, flex = -beat * .35, jerk = 0, drop = 90, sheet = 0, spill = 0, wind = .8, lean = 0 } = { ...V, ...st }, br = brush(k, t, { wind }), F = br.F, yk = yank(jerk);
  const hy = y + yk.head * drop, cy = y + V.neck * k + yk.chest * drop, sx = lean * .12 * k, C = [x + sx, cy], P = (p) => [C[0] + p[0] * k, C[1] + p[1] * k], low = pose === "FLY2"; let back = "", front = "";
  const legs = (far) => { let s = ""; for (const sd of [-1, 1]) {
    // FLY1 / FLY3 trail and dangle; FLY2 reaches for you, talons open
    const kick = Math.sin(t * 5 + sd) * .05 * (pose === "FLY3" ? 2.4 : 1), lg = yk.legs * .22, hip = P([sd * .17, low ? .7 : 1.1]), foot = low ? P([sd * .82 + kick, 1.95 - lg]) : P([sd * .27 - .26 + kick, (sd < 0 ? 2.42 : 2.86) - lg * (sd < 0 ? 1.6 : 1)]), jt = low ? P([sd * .74, 1.2 - lg]) : P([sd * .3 - .1 + kick * .5, (sd < 0 ? 1.8 : 1.98) - lg * .8]), ck = k * (low ? 1.55 : 1.02);
    const L = F.leg({ hip, joint: jt, foot, w: low ? 1.25 : 1, owner: sd < 0 ? "owl.L" : "owl.R", rim: sd < 0 ? 1 : 0 }), c = F.claw({ x: foot[0], y: foot[1], k: ck, side: sd < 0 ? 1 : -1, open: low ? .9 : .1, spread: low ? 1.05 : .72, grip: low ? 0 : .15 + .5 * yk.legs, rot: low ? sd * -8 : sd < 0 ? 14 : 6 }); at[sd < 0 ? "clawL" : "clawR"] = foot; s += L.svg + c.svg; } return s; };
  const at = {};
  back += tail(br, P, k, Math.sin(t * 3) * .3);
  for (const sd of [-1, 1]) {
    const sh = sd > 0 && low ? sm(0, 1, sheet) : 0; let G = V.G; if (pose === "FLY3" && spill > 0) G = blendG(G, TORN, sm(0, .5, spill)); if (sh) G = blendG(G, CRUSHED, sh);
    G = flapG(G, clamp(beat + yk.wing * 1.15, -1.3, 1.6), flex * (1 - sh) - yk.wing * .5).map((r) => r.map((p) => [p[0] * V.w, p[1]]));
    const S = surf(placeG(G, C[0], C[1], k, sd)), tear = pose === "FLY3" ? sm(0, .6, spill) : 0, rim = sd < 0 ? 1 : 2;
    back += stroke(path(outline(S, 0, .72)), F.LW * 1.7, E.ink, mix(M.featD, E.ink, .15)) + rowsOn(br, S, FR.map((r) => ({ ...r, jit: (r.jit ?? .1) + tear * .12, skip: tear * .14 })), { seed: sd < 0 ? 4 : 9, t, k, wind, dir: -1 });
    // the arm: a bony dark ridge with the moon on it
    const arm = Array.from({ length: 15 }, (_, i) => S(i / 14, 0)), T = tubePts(arm, (s) => k * (.105 - .075 * s + .035 * Math.exp(-(((s - .52) / .1) ** 2))), { tip: true });
    back += stroke(path(T.filter((_, i) => i % 2 === 0 || i > 28)), F.LW * 1.3, E.ink, mix(M.feat, M.featD, .3)); for (let i = 13; i >= 1; i--) back += br.put("scale", 200 + i, .05, S((i - .6) / 14, -.035), S((i + .7) / 14, .07), k * .15);
    back += taperLine(Array.from({ length: 13 }, (_, i) => { const p = S(i / 12, 0), q = S(i / 12, .1), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, h = k * (.09 - .06 * i / 12); return [p[0] + (p[0] - q[0]) / l * h, p[1] + (p[1] - q[1]) / l * h]; }), F.LW * 1.7, { col: E.moonRim, a: .15, b: .2 });
    if (sh > 0) front += wet(S, C, k, sh, t, F.LW); at[sd < 0 ? "wingL" : "wingR"] = S(1, .3);
  }
  const body = trunk(br, P, k, t), nk = neckTube(F, P([0, .22]), [x, hy + .36 * k], k * .17, k, (yk.chest - yk.head) * k * .1);
  if (low) back += body + nk + legs(); else back += legs() + body + nk;
  // FLY3: the feathers over the breast open; the bundle falls out of the dark
  const sp = P([.44, .74]); if (pose === "FLY3" && spill > 0) { const q = slit(br, sp, k * .3, k * .46, -14, sm(0, .45, spill), { len: k * .5, seed: 71, tone: () => -.1, n: 13, over: 3 }); back += q.back; at.over = q.front; }
  Object.assign(at, { headAt: { x, y: hy, roll: lean * 6 + (yk.chest - yk.head) * -7, k, t }, neck: P([0, .05]), breast: P([0, .55]), spill: sp, dy: yk.chest * drop });
  if (jerk > 0 && jerk < 1.0001) front += burst(br, P([0, .5]), jerk * .5, 13, k, 5);
  return { back: br.defs() + back, front: at.over ? at.over + front : front, at };
}
// a wet sheet slapped round the wing: hangs in heavy folds, a rope end whips
function wet(S, C, k, u, t, lw) {
  const q = (a, b) => S(a, b), w = Math.sin(t * 7) * .03 * k, O = [q(.3, -.12), q(.62, -.2), q(.98, -.12), q(1.06, .3), [q(1.02, .8)[0] + w, q(1.02, .8)[1] + .2 * k], [q(.86, 1)[0] + w, q(.86, 1)[1] + .5 * k, 1], [q(.7, 1)[0], q(.7, 1)[1] + .22 * k], [q(.52, 1)[0] + w, q(.52, 1)[1] + .42 * k, 1], q(.36, .9), q(.22, .55), q(.2, .2)], o = clamp(u * 1.6);
  const cen = q(.6, .4), Z = O.map((p) => [lerp(cen[0] + (p[0] - cen[0]) * .55 + .9 * k * (1 - u), p[0], u), lerp(cen[1] + (p[1] - cen[1]) * .55 - .4 * k * (1 - u), p[1], u), ...(p[2] ? [1] : [])]); if (u < .03) return "";
  const m = (a, b, v) => [lerp(Z[a][0], Z[b][0], v), lerp(Z[a][1], Z[b][1], v)], fold = (a, b, c, s0, ww) => { const A = m(a, b, s0), B = m(c, c, 0); return fill(path([A, [lerp(A[0], B[0], .5) + ww * k, lerp(A[1], B[1], .5)], B, [lerp(A[0], B[0], .5) - ww * .4 * k, lerp(A[1], B[1], .45)]]), M.sheetD, .9); };
  return `<g${o < 1 ? ` opacity="${f1(o)}"` : ""}>` + stroke(path(Z), lw * 1.8, E.ink, M.sheet) + fill(path([Z[0], m(0, 9, .5), Z[10], Z[9], Z[8], m(8, 7, .5), m(8, 1, .55), m(0, 1, .4)]), M.sheetD, .75) + fold(1, 2, 5, .2, .07) + fold(2, 3, 5, .3, .06) + fold(0, 1, 7, .7, .06) + fold(1, 2, 7, .7, .05)
    + taperLine([m(0, 1, .5), m(9, 3, .4), m(7, 6, .3)], lw * .8) + taperLine([Z[2], m(2, 5, .5), m(5, 6, .3)], lw * .8) + taperLine([m(1, 2, .4), m(1, 6, .55), Z[6]], lw * .7) + fill(path([Z[1], m(1, 2, .5), m(1, 4, .3), m(1, 6, .2)]), M.sheetL, .9) + `</g>`;
}
// feathers thrown off one point: s seconds after it
function burst(br, [x, y], s, n, k, seed) {
  let o = ""; for (let i = 0; i < n; i++) { const h = (m) => hash(seed * 17 + i * 5.3 + m), a = -Math.PI / 2 + (h(1) - .5) * 4.4, v = k * (1.6 + 2.6 * h(2)), dr = (1 - Math.exp(-s * 5)) / 5 * 3.2, X = x + Math.cos(a) * v * dr, Y = y + Math.sin(a) * v * dr * .8 + 260 * s * s, r = a + (h(4) - .5) * 9 * s + h(5), l = k * (.24 + .3 * h(6)); o += br.put(h(7) < .25 ? "tuft" : h(7) < .4 ? "broken" : "covert", seed + i, .1, [X, Y], [X + Math.cos(r) * l, Y + Math.sin(r) * l], l * .42); } return o;
}

// ---------- 5. the claw on the roof edge
export function clawEdge({ x = 560, y = 1080, k = 880, grip = 1, pull = 0, t = 0, dir = 1 } = {}) {
  const br = brush(k * .62, t), F = br.F, u = clamp(pull), hold = Math.sin(Math.PI * clamp(u / .22)) * (u < .22 ? 1 : 0), go = u < .16 ? 0 : ((u - .16) / .84) ** 1.7, dx = go * 420 * dir, dy = go * 1250 + hold * 14, rot = dir * (go * 34 + hold * 3), g = grip * (1 - .75 * sm(.3, .8, u));
  const f = [x + dx, y - .12 * k + dy], top = [x - 150 * dir + dx * 1.15, -120 + dy * .9], jt = [x - 210 * dir + dx * 1.05, y - .62 * k + dy * .95];
  const L = F.leg({ hip: top, joint: jt, foot: f, w: 1.75, owner: "owl.L", rim: 1 }), c = F.claw({ x: f[0], y: f[1] + .03 * k, k, side: -dir, grip: g, rot, spread: 1, rim: 1 });
  // three grooves: from where the front talons sat, straight after them, as far as they reached
  const c0 = clawTips(F, x, y - .09 * k, k, -dir), reach = clamp(go * 3.4); let back = "", front = "";
  if (reach > 0) c0.forEach((p, i) => { const l = (300 + 70 * hash(i + 4)) * reach, e = [p[0] + dir * l * .3, p[1] + l], m = [p[0] + dir * l * .1, p[1] + l * .5], w = 17 + 5 * hash(i); back += fill(path(tubePts(sample([p, m, e], 7), (s) => w * (.75 + .3 * Math.sin(s * 9 + i)) * (1 - s ** 3 * .9), { tip: false })), E.ink) + fill(path(tubePts(sample([[p[0] + 5, p[1]], [m[0] + 6, m[1]], e], 7), (s) => w * .62 * (1 - s ** 2 * .95), { tip: false })), M.owallD) + taperLine([[p[0] - w * dir, p[1] + 8], [m[0] - w * dir, m[1]], [e[0] - 6 * dir, e[1] - 12]], 6, { col: M.owallL }); });
  // crumbs and one broken tile
  const s = Math.max(0, u - .16) * .9; if (s > 0) for (let i = 0; i < 26; i++) { const h = (m) => hash(i * 7.1 + m), p = c0[i % 3], vx = (h(1) - .35) * 760 * dir, vy = -260 * h(2), X = p[0] + vx * s + (h(8) - .5) * 60, Y = p[1] - 20 + vy * s + 2100 * s * s * (.7 + .5 * h(3)), r = 7 + 25 * h(4) ** 2, a = h(5) * 6 + s * 9 * (h(6) - .5); front += stroke(path([0, 1, 2, 3, 4].map((q) => [X + Math.cos(a + q * 1.256) * r * (.7 + .5 * hash(i + q)), Y + Math.sin(a + q * 1.256) * r * (.6 + .5 * hash(i * 3 + q)), 1])), 4, E.ink, [M.owall, M.owallL, M.pot, M.owallD][i % 4]); }
  // ragged feathers high on the leg
  let up = ""; for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, a = [top[0] + q * .2 * k, top[1] - 40 + 30 * Math.abs(q)]; up += br.put(i % 3 ? "covert" : "primary", 300 + i, -.2, a, [a[0] - 40 * dir + q * 70, a[1] + k * (.52 + .1 * hash(i))], k * .16); }
  return { back, front: L.svg + up + c.svg + front + br.defs(), at: { claw: f, tips: c0, gone: u >= 1 } };
}
const clawTips = (F, x, y, k, side) => F.claw({ x, y, k, side, grip: 1 }).at.tips.slice(1).map((p) => [p[0], p[1] - k * .02]).sort((a, b) => a[0] - b[0]);

// ---------- 6. loose feathers. They tear away (from + power) or just sink and rock
export function strayFeathers(t, o = {}) {
  const { n = 7, at = 0, box = [60, -100, 1020, 900], from = null, power = 900, seed = 1, size = 110, fall = 95, wind = 0, life = 99 } = o, q = t - at; if (q < 0 || q > life) return "";
  const br = brush(o.k ?? size * 2.6, t, { barb: size > 180 }); let s = "";
  for (let i = 0; i < n; i++) {
    const h = (m) => hash(seed * 31 + i * 7.7 + m), a = -Math.PI / 2 + (h(9) - .5) * 5, dr = from ? power * (.4 + .8 * h(10)) * (1 - Math.exp(-q * 4.2)) / 4.2 : 0, x0 = from ? from[0] + (h(1) - .5) * 70 : lerp(box[0], box[2], h(1)), y0 = from ? from[1] + (h(2) - .5) * 70 : lerp(box[1], box[3], h(2));
    const w = 1.5 + 1.3 * h(4), ph = h(5) * 6.3, rock = Math.sin(q * w + ph), X = x0 + Math.cos(a) * dr + rock * size * .55 + wind * 260 * q, Y = y0 + Math.sin(a) * dr + (from ? fall * Math.max(0, q - .25) : fall * q) * (.7 + .7 * h(3)) + Math.cos(2 * (q * w + ph)) * size * .1, r = rock * .75 + (h(6) - .5) * 1.4 + (from ? (1 - Math.exp(-q * 2)) * (h(7) - .5) * 8 : 0) + (h(8) < .5 ? 0 : Math.PI), l = size * (.65 + .6 * h(11)), c = Math.cos(r) * l / 2, d = Math.sin(r) * l / 2;
    s += br.put(h(12) < .22 ? "tuft" : h(12) < .5 ? "primary" : "covert", seed + i, h(13) * .5 - .1, [X - c, Y - d], [X + c, Y + d], l * (h(12) < .5 && h(12) >= .22 ? .26 : .42)); }
  return s + br.defs();
}
