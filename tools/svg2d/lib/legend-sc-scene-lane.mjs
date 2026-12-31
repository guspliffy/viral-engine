// Don't take the cross (Santa Compana): SCENES IN THE LANE, shots 1-6, 9, 28-30 (composer LANE, 23 Dec 2026). Started from CLIP/proof/combo.mjs; the numbers of every state are in design/DESIGN-CHECK.md.
// ============================== USAGE ==============================
//   export SHOTS, draw(shot, t, x) -> inner svg (no <svg>, mood, grade, vignette, grain, resetIds: the board does those). t = board seconds, x = the kit of CLIP/board.mjs (cues, talk, t0, T, framing).
//   Every shot = one function P[n](t, x, s), s = t - x.t0. Stages are made ONCE per shot (on()), all motion in them is a function of their own seconds; q(t) helpers take BOARD seconds through B(q) = q + t0.
//   Draw order: L.back, chalk, dead.back, L.mid, people, dead.front, the near arm, L.front, bone light, L.light.   One cam() per picture.
//   THE BREATH: at(...) gives every mouth of a shot the same suck and blow.
// ===================================================================
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import { lane, chalkIn, boneLight, warmHands } from "./legend-sc-lane.mjs";
import * as PR from "./legend-sc-props.mjs";
import * as DEAD from "./folklore/cast/shroud.mjs";
import * as CU from "./folklore/cast/sc-closeups.mjs";
import { handAt, cuff } from "./folklore/cast/sc-hands.mjs";
import { blinkAt } from "./folklore/cast/sc-heads.mjs";
import { SC_PEOPLE } from "./folklore/base/people/santa-compana.mjs";
import { stage, slim } from "./folklore/base/people/santa-compana-moves.mjs";
export const SHOTS = [1, 2, 3, 4, 5, 6, 9, 28, 29, 30];
const V = SP.VIEWS, { clamp, lerp } = SC, STEP = 0.62, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
const ease = (a, b, t) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };
const out = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const hump = (a, b, t) => Math.sin(Math.PI * clamp((t - a) / (b - a)));
// [[t, v], ...]: eased from key to key
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], ease(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
// a short jerk: up in .05 s, down in .16
const jerk = (at, t) => (t < at ? 0 : t < at + 0.05 ? (t - at) / 0.05 : Math.max(0, 1 - (t - at - 0.05) / 0.16) ** 2);
// ---------- things
const DD = Object.fromEntries(Object.entries(DEAD).map(([n, f]) => [n, typeof f !== "function" ? f : (o) => { const r = f(o); for (const s of ["back", "front"]) if (typeof r?.[s] === "string" && r[s].length > 2e4) r[s] = slim(r[s]); return r; }]));
const cast = {}, person = (n, o = {}) => (cast[n + JSON.stringify(o)] ??= SC_PEOPLE[n](o));
const stages = new Map(), on = (key, make) => { if (!stages.has(key)) stages.set(key, make()); return stages.get(key); };
const rim = (side, col = "rim") => ({ rim: { col, side } }), u = (v) => () => v;
const wood = (o = {}) => (g) => PR.cross({ x: g.x, y: g.y, h: g.h, ang: g.ang, wax: 0.7, t: g.t, ...o }).svg;
const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
// the camera: never still (a slow hand, 3-5 px) on top of the push
const cam = (t, o, s) => G(SP.cam({ ...o, d: [(o.d?.[0] ?? 0) + 4 * Math.sin(t * 0.8), (o.d?.[1] ?? 0) + 4 * Math.sin(t * 1.1 + 1)] }), s);
// what nobody sees costs nothing: paths outside the picture, and paths wholly inside one of `hid` (rects [x0, y0, x1, y1] covered by a body) are left out. Only for strings without transforms
function box(d) { const T = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [], a = [1e9, 1e9, -1e9, -1e9]; let i = 0, c = "", X = 0, Y = 0, sx = 0, sy = 0; const n = () => +T[i++], put = (p, q) => { if (p < a[0]) a[0] = p; if (q < a[1]) a[1] = q; if (p > a[2]) a[2] = p; if (q > a[3]) a[3] = q; };
  while (i < T.length) { if (/^[a-zA-Z]$/.test(T[i])) c = T[i++]; const C = c.toUpperCase(), r = c !== C, ox = r ? X : 0, oy = r ? Y : 0; if (C === "Z") { X = sx; Y = sy; continue; } if (C === "H") { X = ox + n(); put(X, Y); continue; } if (C === "V") { Y = oy + n(); put(X, Y); continue; } if (C === "A") { i += 5; X = ox + n(); Y = oy + n(); put(X - 60, Y - 60); put(X + 60, Y + 60); continue; } const k = { M: 1, L: 1, T: 1, Q: 2, S: 2, C: 3 }[C]; if (!k) return null; for (let j = 0; j < k; j++) { const p = ox + n(), q = oy + n(); put(p, q); if (j === k - 1) { X = p; Y = q; } } if (C === "M") { sx = X; sy = Y; c = r ? "l" : "L"; } } return a; }
function cull(svg, hid = []) { const dep = []; let bad = 0; return svg.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, (m, cl, tg, at, self) => { if (cl) { if (dep.pop()) bad--; return m; } if (!self) { const b = tg !== "g" || /transform=/.test(at) ? 1 : 0; dep.push(b); bad += b; return m; } if (bad || tg !== "path" || / id=|transform=/.test(at)) return m; const d = / d="([^"]*)"/.exec(at)?.[1], b = d && box(d); if (!b) return m; const w = 6; return b[1] > 1990 || b[3] < -70 || b[2] < -70 || b[0] > 1150 || hid.some((h) => b[0] - w > h[0] && b[1] - w > h[1] && b[2] + w < h[2] && b[3] + w < h[3]) ? "" : m; }); }
const flamesOf = (D, k = 1) => D.at.flames.map(([x, y]) => [x, y, k]);
const lights = (D, t, L, warm, a = 0.62, r = 210) => L.front + boneLight(flamesOf(D), { t }) + (warm ? warmHands(warm, r, { t, a }) : "") + L.light;

const P = {
  // ---------- 1  frame 0: the last step lands, the big face listens, two hands push him one step at us
  1(t, x) {
    const F = V.FRONT, C = x.cues, stop = C.stopAll, wk = Math.min(1, 0.42 + (0.58 * t) / stop), p = ease(1.36, 1.8, t), hu = keys(t, [[0.88, 0], [1.34, 1]]);
    const tl = keys(t, [[0.4, -14], [0.95, 12.5], [1.2, 10], [1.8, 9], [2.8, 4]]), near = ease(0.4, 1.05, t), br = { suck: keys(t, [[0, 0.95], [1.05, 0.8], [1.45, 0.1], [C.suck1 - 0.05, 0.1], [2.85, 1]]), blow: hump(1.3, 1.95, t) };      // one breath of all: the mouths stay open while it listens, blow out with the push, then suck in
    const boy = on("1", () => stage("carryCross", { a: person("boy"), cross: false, travel: false, last: 2, phase: (q) => Math.min(1, 0.42 + (0.58 * q) / 0.35), push: (q) => clamp((q - 1.36) / 0.44), step: 1, wide: 1.7, lift: 0.14, state: u({ grey: 1, mud: 0.2, ...rim("both") }) }, F.boy, { t0: 0.5, feetY: F.feetY, tilt: 0.34, hide: { R: true } })).draw(t), m = boy.at.boy, r0 = on("1r", () => ({}));
    if (!r0.L) { const q = on("1").draw(0.9).at.boy; r0.L = q.shoulderL; r0.R = q.shoulderR; }
    const dx = (m.shoulderL[0] - r0.L[0] + m.shoulderR[0] - r0.R[0]) / 2, dy = (m.shoulderL[1] - r0.L[1] + m.shoulderR[1] - r0.R[1]) / 2;
    const L = lane("FRONT", t), D = DD.lane({ t, view: "FRONT", walk: wk, breath: br, big: { tilt: tl, x: 775 - 14 * near + 52 * p, y: 770 + 16 * near - 46 * p, yaw: -13 * near * (1 - ease(1.7, 2.4, t)) }, hands: { u: hu, L: [375 + dx, 1090 + dy + 10 * p], R: [650 + dx, 1090 + dy + 10 * p] } });
    // the fist: the last step makes it dip, the push brings it at us
    const dip = 15 * (1 - ease(0, stop, t)) * -1 + 15 * hump(stop - 0.05, stop + 0.32, t) + 10 * hump(1.36, 1.8, t), fist = [F.cross.fist[0] + 3 * Math.sin(t * 1.2), F.cross.fist[1] + dip + 26 * p];
    const arm = CU.armUs({ who: "boy", shoulder: m.shoulderR, fist, h: F.cross.h * lerp(1, 1.16, p), lean: F.cross.lean + 1.6 * Math.sin(t * 1.3) - 5 * p - 2 * hump(1.36, 1.9, t), grey: 1, cuffWax: 0.3 }).svg;
    const him = G(SP.cam({ z: lerp(1, 1.055, p), at: [500, 1050], d: [0, 8 * p] }), boy.svg + CU.frontFeet({ at: m }).svg + D.front + arm);
    return cam(t, { z: lerp(1.02, 1.045, t / x.t1) + 0.02 * p + 0.03 * ease(1.8, 3.1, t), at: [520, 1080], d: [0, 7 * hump(stop - 0.03, stop + 0.22, t)] }, L.back + D.back + L.mid + him + lights(D, t, L, [fist[0] + 30, fist[1] - 90]));
  },
  // ---------- 2  it comes down past his ear, sucks the cloth in, one eye slides under it, blows; the wax drop falls on his cuff
  2(t, x) {
    const E = V.EAR, C = x.cues, [b0, b1] = C.bend, L = lane("EAR", t), suck = ease(C.suck2[0], C.suck2[1], t) * (1 - ease(5.22, 5.46, t)), blow = Math.sin(Math.PI * clamp((t - 5.24) / 1.0)), br = { suck, blow };
    const D = DD.lane({ t, view: "EAR", breath: br, big: { x: keys(t, [[b0 - 0.1, 716], [b1, 636], [b1 + 0.3, 641]]), y: keys(t, [[b0 - 0.12, 636], [b1, 846], [b1 + 0.32, 828], [C.suck2[1], 842]]), tilt: keys(t, [[b0 - 0.1, -17], [b1, -4], [b1 + 0.3, -6], [C.suck2[1], -2]]), yaw: keys(t, [[b0, -16], [b1, -5]]), suck, blow }, slide: ease(4.88, 5.3, t) });
    if (D.at.big === undefined) throw new Error("sc 2");
    const boy = on("2", () => stage("carryCross", { a: person("boy"), cross: false, state: u({ grey: 1, ...rim("right") }) }, E.boy, { hide: { R: true, L: true } })).draw(t - x.t0), wr = [520, 1800 + 3 * Math.sin(t * 1.5)], hand = handAt("boy", "fist", { grip: [wr[0] + 150, wr[1] + 96], k: 560, ang: 32, fdir: 30, side: 1, grey: 1 });
    const land = clamp((t - C.dropLand) / 0.4), arm = cuff({ who: "boy", from: [-70, 1540], via: [190, 1640], to: hand.at.wrist, k: 600, cap: true, wax: land > 0 ? 1.15 : 0, land, waxAt: [0.4, -0.1] }), du = t < C.dropSwell ? 0.35 * ease(4.05, C.dropSwell + 0.25, t) : t < 4.84 ? 0.35 * ease(4.05, 4.84, t) : 0.35 + 0.65 * clamp((t - 4.84) / (C.dropLand - 4.84)) ** 1.15;
    const wax = land > 0 ? "" : PR.waxHang({ x: D.at.tip[0] + 6, y: D.at.tip[1] + 26, to: arm.at.wax, r: 32, u: du }).svg, z = lerp(1.02, 1.06, (t - x.t0) / 2.97) + 0.05 * ease(4.7, 5.3, t);
    // his hair and head give way in its breath
    const head = G(`rotate(${r1(-2.2 * blow + 0.8 * suck)} 190 1330)`, boy.svg);
    return cam(t, { z, at: [450, 1120], d: [0, -34 * ease(4.7, 5.3, t)] }, L.back + D.back + L.mid + head + hand.svg + arm.svg + D.front + wax + L.front + boneLight([[D.at.tip[0], D.at.tip[1], 1.6]], { t }) + L.light);
  },
  // ---------- 3  he walks in, the cross stops a hand before her chest; the dead run round the circle
  3(t, x) {
    const S = V.SIDE, C = x.cues, s = t - x.t0, L = lane("SIDE", t), ph = (q) => Math.min(2, 2 - (C.crossStop - x.t0 - q) / STEP), wk = 12 - (C.crossStop - t) / STEP;
    const D = DD.flow({ t, view: "SIDE", walk: wk, u: keys(t, [[x.t0 - 0.5, 0.2], [7.5, 1]]), breath: DEAD.breath(t, { at: 6.3 }), turn: { to: [S.girl[0], S.girl[1]], u: 0.85 } });
    const st = on("3b", () => stage("carryCross", { a: person("boy"), cross: wood(), travel: false, last: 2, phase: ph, state: u({ grey: 1, mud: 0.8, wax: 0.8, ...rim("left") }) }, S.boy, { t0: C.crossStop - x.t0 + 0.2, feetY: S.feetY, grip: [515, 1225] })), k = st.bend?.k ?? 1, px = 0.4 * 2.76 * S.boy[2] * lerp(1, k, 0.55), boy = st.draw(s), away = -(2 - ph(s)) * px, stop = C.crossStop;
    const girl = on("3g", () => { const B = (q) => q + x.t0; return stage("handsBehind", { a: person("girl"), swallow: 7.5 - x.t0, squeeze: (q) => 0.25 + 0.75 * ease(stop - 0.1, stop + 0.35, B(q)), shrink: (q) => 0.75 * ease(stop - 0.18, stop + 0.22, B(q)) - 0.2 * ease(7.3, 8, B(q)), state: (q) => ({ face: { expr: { from: "brave", to: "holdBreath", u: ease(stop - 0.2, stop + 0.15, B(q)) }, look: [keys(B(q), [[x.t0, -0.8], [stop, -0.75], [7.3, -0.75], [7.5, -0.85]]), keys(B(q), [[x.t0, -0.1], [stop - 0.05, -0.05], [stop + 0.2, 0.75], [7.25, 0.7], [7.5, -0.25]])], blink: hump(7.22, 7.38, B(q)) }, ...rim("left") }) }, S.girl, { feetY: S.feetY }); }).draw(s);
    return cam(t, { z: lerp(1.02, 1.085, ease(x.t0 - 0.4, x.t1 + 0.4, t)), at: [430, 1060], d: [lerp(14, 0, (t - x.t0) / 2.2), 5 * hump(stop - 0.02, stop + 0.2, t)] }, L.back + D.back + chalkIn("SIDE") + L.mid + girl.svg + G(`translate(${r1(away)} 0)`, boy.svg) + D.front + L.front + boneLight(flamesOf(D), { t }) + L.light);
  },
  // ---------- 4  three noses sniff along the line; it speaks out of all of them; a drop falls, the chalk runs
  4(t, x) {
    const S = V.SNIFF, C = x.cues, L = lane("SNIFF", t), talk = x.talk("L04", t), hit = C.dropOnLine, J = (d) => [8.16, 8.3, 9.68, 9.84, 9.98].reduce((m, a) => Math.max(m, jerk(a + d, t)), 0) + 0.35 * Math.max(jerk(8.95 + d, t), 0);
    const D = DD.wall({ t, x: S.wall, side: S.deadSide, bottom: 1665, faces: S.faces.map(([fx, y, k, yaw], i) => { const j = J(i * 0.034), come = 1 - ease(7.9, 8.5, t), along = 26 * Math.sin((t - 8.1) * 1.3 + i * 0.5); return { x: fx - 70 * come + 13 * j, y: y + along * (i === 1 ? -0.7 : 1) - 12 * j, k, yaw, pitch: -7 * j + 4 * talk, roll: 3 * Math.sin(t * 1.1 + i), kind: [1, 0, 3][i], sniff: Math.min(1, 0.25 + j), talk }; }) });
    const girl = on("4", () => { const B = (q) => q + x.t0; return stage("handsBehind", { a: person("girl"), squeeze: u(1), shrink: (q) => 0.4 + 0.6 * ease(8.15, 8.45, B(q)), state: (q) => { const b = B(q); return { face: { expr: { from: "holdBreath", to: "fear", u: 0.65 * ease(hit, hit + 0.2, b) }, look: [keys(b, [[8.1, -0.75], [8.3, -0.9], [8.7, -0.7], [hit, -0.8], [hit + 0.16, -0.6]]), keys(b, [[8.1, 0.05], [8.3, -0.15], [8.7, 0.25], [9.1, 0], [hit, 0.05], [hit + 0.16, 0.85]])], blink: hump(8.98, 9.12, b) }, ...rim("left") }; } }, S.girl); }).draw(t - x.t0);
    // the drop: swells at the hem, falls, bursts on the chalk
    const [dx, dy] = S.dropAt, h0 = 1672, sw = ease(8.9, 9.32, t), f = clamp((t - 9.32) / (hit - 9.32)) ** 2, y = lerp(h0 + 12 * sw, dy - 14, f), z = t < hit ? sw : 0, tear = (X, Y, r, v) => `<path d="M${r1(X)} ${r1(Y - r * (1.5 + v))}C${r1(X + r * 0.35)} ${r1(Y - r * 0.7)} ${r1(X + r)} ${r1(Y - r * 0.2)} ${r1(X + r * 0.94)} ${r1(Y + r * 0.2)}C${r1(X + r * 0.8)} ${r1(Y + r * 1.06)} ${r1(X - r * 0.84)} ${r1(Y + r * 1.02)} ${r1(X - r * 0.96)} ${r1(Y + r * 0.16)}C${r1(X - r)} ${r1(Y - r * 0.3)} ${r1(X - r * 0.3)} ${r1(Y - r * 0.7)} ${r1(X)} ${r1(Y - r * (1.5 + v))}Z" fill="${SC.M.puddleLit}" stroke="${SC.E.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${r1(X - r * 0.45)} ${r1(Y - r * 0.2)}q${r1(-r * 0.12)} ${r1(r * 0.5)} ${r1(r * 0.2)} ${r1(r * 0.7)}" fill="none" stroke="${SC.E.white}" stroke-width="5" stroke-linecap="round"/>`;
    let drop = z > 0.05 ? tear(dx, y, 21 * z, 0.5 + 0.8 * f) : ""; const a = (t - hit) / 0.3; if (a > 0 && a < 1) for (const [vx, vy, r] of [[-95, -120, 8], [-45, -165, 10], [28, -150, 7], [80, -105, 9]]) drop += tear(dx + vx * a, dy + vy * a * (1 - a) * 2.2 - 10, r * (1 - 0.5 * a), 0);
    const run = 0.92 * out(hit, hit + 0.75, t), zc = lerp(1.03, 1.06, (t - 8.1) / 2) + 0.13 * ease(9.3, 9.85, t);
    return cam(t, { z: zc, at: [520, 1460], d: [0, -64 * ease(9.74, 10.08, t)] }, L.back + chalkIn("SNIFF", { runs: [{ at: 0.3, u: run }] }) + D.back + L.mid + girl.svg + drop + L.front + L.light);
  },
  5: (t, x) => evening(t, x), 6: (t, x) => evening(t, x),
  // ---------- 9  A: his face, a little less of him with every step.  B: the empty place right behind him
  9(t, x) {
    const S = V.WALK, s = t - x.t0, wk = s / STEP, C = x.cues, A = x.framing !== "B", L = lane("WALK", t, { walk: wk * 90 }), look = ease(C.look - 0.05, C.look + 0.4, t), back = ease(27.35, 27.8, t);
    const D = DD.flow({ t, view: "WALK", walk: wk, breath: DEAD.breath(t, { at: 25.2 }), empty: { u: A ? 1 : 0.86 + 0.14 * ease(27.2, 27.9, t) }, turn: A ? undefined : { to: [lerp(S.empty[0], S.boy[0], back), lerp(S.empty[1] + 60, S.boy[1], back)], u: look } });
    const bone = boneLight(flamesOf(D), { t }), thin = (q) => keys(q + x.t0, [[24.7, 0.3], [25.9, 0.85]]);
    if (A) {
      const boy = on("9A", () => stage("carryCross", { a: person("boy"), cross: false, phase: (q) => q / STEP, travel: false, state: (q) => ({ grey: 1, thin: thin(q), ...rim("left") }) }, [560, 930, 690, 38], { hide: { R: true, L: true } })).draw(s);
      return cam(t, { z: lerp(1.02, 1.09, s / 2.4), at: [560, 960], d: [0, -5 * Math.abs(Math.sin(Math.PI * wk))] }, G(SP.cam({ z: 1.32, at: [200, 700], d: [10, 60] }), L.back + D.back + L.mid + bone) + boy.svg + L.front + L.light);
    }
    const boy = on("9B", () => stage("carryCross", { a: person("boy"), cross: wood(), phase: (q) => q / STEP, travel: false, state: u({ grey: 1, thin: 0.85, wax: 0.6, ...rim("left") }) }, S.boy, { grip: [S.cross[0] - 60, S.cross[1] + 60] })).draw(s);
    return cam(t, { z: lerp(1.02, 1.08, (t - x.f0) / 2), at: [360, 960], d: [lerp(0, 10, (t - x.f0) / 2), -5 * Math.abs(Math.sin(Math.PI * wk))] }, L.back + D.back + L.mid + boy.svg + D.front + L.front + bone + L.light);
  },
  // ---------- 28  frame 0 the other way round. Everything stands still; only his hand comes, and then, very slowly, the big face turns its head to it
  28(t, x) {
    const F = V.FRONT, C = x.cues, s = t - x.t0, L = lane("FRONT", t, { stops: [[x.t0 - 1, x.t1 + 1]], skip: [{ x: 540, y: 1090, rx: 720, ry: 600 }, { x: 490, y: 1600, rx: 200, ry: 300 }, { x: 930, y: 1640, rx: 300, ry: 240 }] }), tl = keys(t, [[84.25, -14], [x.t1 + 0.1, 9]]);
    const D = DD.lane({ t, view: "FRONT", stop: x.t0, breath: { suck: 0.7, blow: 0 }, empty: { at: [330, 990], h: 262, u: 1 }, hands: { u: 1 }, big: { tilt: tl, y: 770 + 14 * ease(84.25, x.t1, t) } });
    const girl = on("28", () => stage("carryCross", { a: person("girl"), cross: false, travel: false, last: 1, phase: u(1), step: 0.9, wide: 1.6, state: u({ grey: 1, mud: 0.2, ...rim("both") }) }, F.girl28, { feetY: F.feetY28, tilt: 0.34, hide: { R: true } })).draw(s), m = girl.at.girl;
    const arm = CU.armUs({ who: "girl", shoulder: m.shoulderR, fist: [F.cross.fist[0], F.cross.fist[1] + 2 * Math.sin(t * 1.3)], h: F.cross.h, lean: F.cross.lean + 0.8 * Math.sin(t * 1.1), grey: 1, cuffWax: 0.9 }).svg, r = keys(t, [[C.handIn[0], 0], [C.handIn[1], 1]]);
    return cam(t, { z: lerp(1.02, 1.075, s / 2.8), at: [520, 1080] }, L.back + D.back + L.mid + girl.svg + CU.frontFeet({ at: m, k: 195, hem: [(m.footL[0] + m.footR[0]) / 2, 1712] }).svg + D.front + arm + (r > 0 ? CU.reachIn({ t, u: r }).svg : "") + lights(D, t, L, [500, 1420]));
  },
  // ---------- 29  six swaps, sixty years. The dead behind them never change
  29(t, x) {
    const W = x.cues.swaps, AGE = [0, 0, 0, 1, 2, 3, 3], LEAD = 0.36, st = (i) => (i === 0 ? x.t0 - 0.02 : W[i] - LEAD); let n = 0; for (let i = 1; i < W.length; i++) if (t >= st(i)) n = i;
    const a = st(n), b = n + 1 < W.length ? st(n + 1) : 91.5, v = clamp((t - a) / (b - a)), age = AGE[n], ageTo = AGE[n + 1], from = n % 2 ? "boy" : "girl", [cx, cy] = V.FRONT.hands29.cross;
    const year = keys(t, [[W[1], 0], [W[2], 3], [W[3] - LEAD, 12], [W[4] - LEAD, 31], [W[5] - LEAD, 48], [91.4, 60]]), snowy = [0, 0, 1, 0, 0, 1][n], season = ["rain", "leaves", "snow", "leaves", "rain", "snow"][n];
    const L = lane("FRONT", t, { year, season, ...(snowy ? { snow: ease(a, a + 0.45, t) * (n + 1 < W.length ? 1 - ease(b - 0.12, b, t) * 0.4 : 1) } : {}) }), D = DD.lane({ t, view: "FRONT", breath: DEAD.breath(t, { at: 87 }) });
    const beat = W.reduce((m, w) => Math.max(m, t < w ? 0 : Math.exp(-(t - w) * 7)), 0), warm = 0.55 + 0.3 * beat;
    return cam(t, { z: lerp(1.0, 1.09, ease(x.t0 - 1, x.t1 + 1, t)) + 0.022 * beat + 0.02, at: [cx - 10, cy - 20] }, L.back + D.back + L.mid + CU.swap({ t, u: v, from, age, ageTo }).svg + lights(D, t, L, [cx, cy + 130], warm, 230));
  },
  // ---------- 30  A: an old woman asleep on her feet, an old man who smiles.  B: his hand over hers.  C: she opens her eyes; behind them they all turn to him
  30(t, x) {
    const C = x.cues, f = x.framing, L = lane("FRONT", t, { year: 60, season: "snow", snow: 1 }), O = V.FRONT.old, T0 = x.t0;
    if (f === "B") {
      const D = DD.lane({ t, view: "FRONT", breath: DEAD.breath(t, { at: 93 }) }), h = ease(C.handOver[0] - 0.12, C.handOver[1], t), H = CU.oldHands({ t, y: 985, h: 1190, u: h * 0.995, stroke: clamp((t - C.thumb + 0.12) / 0.7), pinkShe: 0.3 * ease(94.3, 95.2, t), greyHe: 0.3 * ease(94.35, 95.25, t) });
      return cam(t, { z: lerp(1.02, 1.08, (t - x.f0) / 1.8), at: [540, 1180] }, G(SP.cam({ z: 1.35, at: [540, 820] }), L.back + D.back) + `<rect x="-60" y="-60" width="1200" height="2040" fill="${SC.M.sky}" opacity=".45"/>` + H.svg + L.front + warmHands([540, 1290], lerp(270, 350, h), { t, a: 0.5 + 0.3 * h }) + L.light);
    }
    const c = f === "C", B = (q) => q + T0, grip = c ? [548, 1590] : [548, 1320], gA = c ? [262, 1060, 395, 50] : O.girl, bA = c ? [822, 1015, 402, -50] : O.boy, all = ease(C.allTurn, C.allTurn + 0.13, t);
    const D = DD.lane({ t, view: "FRONT", breath: DEAD.breath(t, { at: 93, stop: c ? C.allTurn : undefined }), big: { x: O.bigFace[0], y: c ? 640 - 40 + 26 * all : O.bigFace[1], k: O.bigFace[2], tilt: c ? 8 * all : keys(t, [[T0, -7], [T0 + 1.9, 5]]) }, ...(c ? { turn: { to: [bA[0] + 60, bA[1] - 60], u: all } } : {}) });
    const wake = (q) => ease(C.eyesOpen[0], C.eyesOpen[1], B(q));
    const her = on("30g" + c, () => stage("oldGive", { a: person("oldgirl"), cross: wood({ worn: 1, wax: 0.3 }), state: (q) => ({ grey: c ? lerp(1, 0.3, wake(q)) : 1, wax: 0.6, snow: 0.8, ...(c ? { face: { expr: { name: "wake", u: wake(q) }, look: [0.55 * wake(q), -0.12 * wake(q)], blink: hump(96.42, 96.58, B(q)) } } : {}), ...rim("left") }) }, gA, { grip })).draw(t - T0);
    const him = on("30b" + c, () => stage("oldTake", { a: person("oldboy"), clasp: true, over: (q) => (c ? 1 : 0.6 * ease(92.75, 93.48, B(q))), state: (q) => ({ snow: 0, ...(c ? { grey: 0.5, greyWas: 0, greyU: 0.62 * ease(95.1, 96.9, B(q)) } : {}), face: { expr: "oldSmile", look: [-0.45, c ? 0.05 : keys(B(q), [[92.5, 0], [92.8, 0.55], [93.2, 0.5]])], blink: c ? hump(95.95, 96.12, B(q)) : hump(92.42, 92.58, B(q)) }, ...rim("right") }) }, bA, { grip })).draw(t - T0);
    const z = c ? lerp(1.02, 1.07, (t - x.f0) / 1.7) : lerp(1.02, 1.075, (t - x.f0) / 1.93);
    const hid = c ? [[-200, 1310, 350, 2200], [745, 1310, 1300, 2200], [140, 920, 370, 1200], [710, 860, 985, 1150]] : [[0, 1420, 290, 2200], [800, 1330, 1000, 2200], [225, 880, 390, 1040], [720, 860, 860, 1000]];      // under her and under him
    return cam(t, { z, at: [545, c ? 1020 : 1100] }, cull(L.back, hid) + cull(D.back, hid) + L.mid + clasped(her, him) + lights(D, t, L, c ? [548, 1500] : grip, 0.8));
  },
};

// 30A, C: him, then her with the cross in front of both, then his forearm and hand once more: they close over hers, on the wood
function clasped(her, him) {
  const m = him.at.oldboy, e = m.elbowR, w = m.wristR, g = SC.uid("hi"), c = SC.uid("hc"), d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, ux = (w[0] - e[0]) / d, uy = (w[1] - e[1]) / d, P = (a, b) => `${r1(e[0] + ux * a - uy * b)} ${r1(e[1] + uy * a + ux * b)}`;
  return `<g id="${g}">${cull(him.svg)}</g>${cull(her.svg)}<mask id="${c}" maskUnits="userSpaceOnUse" x="-90" y="-90" width="1260" height="2100"><path fill="#fff" d="M${P(0, -92)}L${P(d, -120)}L${P(d + 260, -130)}L${P(d + 260, 130)}L${P(d, 120)}L${P(0, 92)}Z"/></mask><g mask="url(#${c})"><use href="#${g}"/></g>`;
}
// ---------- 5, 6  one picture, seven seconds: the brother comes, takes it, the man wakes and runs, the brother sleeps, the cloth comes up behind him
function evening(t, x) {
  const S = V.EVENING, C = x.cues, T0 = x.T[5], s = t - T0, B = (q) => q + T0, L = lane("EVENING", t), SW = 13.4, six = t >= x.T[6], gM = [525, 1185], gB = [530, 1192], hB = 1.5 * S.boy[2], cB = [gB[0] + Math.sin(0.052) * 0.28 * hB, gB[1] - Math.cos(0.052) * 0.28 * hB];
  // the one cross: its place glides from his grip to the brother's while both hands are on it
  const cross = (own) => (g) => { const w = ease(13.12, 13.62, B(g.t)), m = own === "man" ? [g.x, g.y] : [gM[0] + cB[0] - gB[0], gM[1] + cB[1] - gB[1]], q = own === "man" ? cB : [g.x, g.y]; return PR.cross({ x: lerp(m[0], q[0], w), y: lerp(m[1], q[1], w), h: g.h, ang: g.ang, wax: 0.7, t: g.t }).svg; };
  const boy = on("5b", () => stage("takes", { a: person("boy", { shoes: true }), cross: cross("boy"), mine: 0.599, sack: true, last: 2, yes: 11.75 - T0, phase: (q) => Math.min(2, 0.98 + q / 0.8), reach: (q) => ease(C.reach, 13.2, B(q)), close: (q) => 0.6 * ease(13.12, SW, B(q)) + 0.4 * ease(SW, 13.66, B(q)), asleep: (q) => ease(C.heSleeps[0] + 0.25, C.heSleeps[1], B(q)),
    state: (q) => { const b = B(q), zz = ease(C.heSleeps[0], C.heSleeps[1], b); return { grey: 1, greyWas: 0, greyU: zz, face: { expr: zz > 0 ? { from: "kind", to: "asleep", u: ease(0.35, 1, zz) } : "kind", look: [keys(b, [[11.2, -0.7], [12.3, -0.7], [12.55, -0.85], [13.3, -0.8], [13.8, -0.5]]), keys(b, [[11.2, 0], [12.3, 0], [12.55, 0.6], [13.4, 0.55], [13.7, 0.05]])], ...(zz > 0.4 ? { blink: 0 } : {}) } }; } }, [850, 830, 262, -66], { t0: 2.2, feetY: S.feetY, grip: gB })).draw(s);
  const man = t > 16.35 ? { svg: "" } : on("5m", () => stage("offer", { a: person("man"), cross: cross("man"), turnBy: -146, open: (q) => 0.55 * ease(13.12, SW, B(q)) + 0.45 * ease(SW, 14.1, B(q)), look: (q) => ease(14.1, 14.62, B(q)), turn: (q) => ease(C.manRuns - 0.16, C.manRuns + 0.56, B(q)), run: (q) => 0.78 * Math.max(0, B(q) - C.manRuns - 0.16),
    state: (q) => { const b = B(q), w = ease(C.manWakes[0], C.manWakes[1], b), look = [keys(b, [[13.7, 0], [14.3, 0.2], [14.72, 0.2], [14.84, 0.9]]), keys(b, [[13.7, 0.4], [14.3, 0.75], [14.72, 0.75], [14.84, -0.1]])]; return { grey: 0, greyWas: 1, greyU: w, mud: 0.3, wax: 0.3, face: w <= 0 ? { expr: "asleep" } : { expr: b < 14.76 ? { from: "asleep", to: "empty", u: ease(0.1, 0.8, w) } : { from: "empty", to: "fear", u: ease(14.76, 14.95, b) }, look, blink: hump(14.68, 14.82, b) } }; } }, S.man, { feetY: S.feetY, grip: gM })).draw(s);
  // the bare feet behind the gate: one step, all together
  const st = clamp((t - C.feetStep) / 0.36), n = ease(0, 1, st), feet = DD.feetRow({ x: S.feetRow.x, y: S.feetRow.y - 6 + 12 * n, h: 86 + 12 * n, step: st, parity: 0 });
  const rise = six ? ease(C.clothRise[0], C.clothRise[1], t) : 0, D = rise > 0.02 ? DD.rise({ t, over: L.at("gate.topLine"), u: rise, h: 370, k: 232, breath: DEAD.breath(t, { at: 16.4 }) }) : null;
  const o = !six ? (t < 12.36 ? { z: lerp(1.02, 1.07, (t - T0) / 2.3), at: [560, 1150] } : { z: lerp(1.27, 1.34, (t - 12.36) / 1.34), at: [645, 1160] }) : { z: 1.03 + 0.03 * (t - 13.7) / 3 + 0.12 * ease(15.3, 16.8, t), at: [lerp(540, 860, ease(14.6, 16, t)), 1040] };
  return cam(t, o, L.back + feet.back + L.mid + (D ? D.back : "") + boy.svg + man.svg + (D ? D.front : "") + L.front + L.light);
}
export function draw(shot, t, x) { return P[shot](t, x, t - x.t0); }
