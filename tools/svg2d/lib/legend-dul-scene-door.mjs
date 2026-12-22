// The Dullahan: THE PICTURES OF PART A (composer SA, Opus 5.6, 22 Dec 2026): shots 1-12, "20A", 23, 34, 35, 36. SHOT-SPEC.md typed into eased keys; the board adds grade, vignette, grain, captions.
// ============================== USAGE ==============================
//   import { draw, STOPS } from "./legend-dul-scene-door.mjs";   draw(shot, t, x) -> svg body (x = the kit of board.mjs: talk, cues). Pure function of board time t.
//   One function per camera, each takes a plain state object and returns the whole picture: doorShot, overShot, clockShot, hearthShot, wallShot.
//   view(name, z, [sx, sy], [tx, ty])  a nearer camera: base point s of the solved view (legend-dul-plan.mjs) lands on t, z times as big -> { over (for DC.cottage), p(x, y), z }.
//   STOPS = { rain, fire, clock }: the only table of what stands still when (cues of timing.json).   his(t, S) = his head on the rope from the fist path S.fist, with lag.
// ===================================================================
import * as DU from "./legend-dul-look.mjs";
import * as DC from "./legend-dul-cottage.mjs";
import * as DP from "./legend-dul-plan.mjs";
import { still, stillState, beadAt } from "./folklore/stillness.mjs";
import * as DR from "./folklore/cast/dullahan.mjs";
import { person, kateBody, tomBody, granBody, earPair, pushPair, over as overshoot } from "./folklore/cast/dul-bodies.mjs";
import { candle } from "./folklore/cast/dul-hands.mjs";
import { blinkAt } from "./folklore/cast/dul-heads.mjs";
const { M, E, lerp, clamp, mix } = DU, r1 = (v) => Math.round(v * 10) / 10;
// ---------------------------------------------------------------- time
const lin = (t, a, b) => clamp((t - a) / (b - a)), ss = (t, a, b) => { const u = lin(t, a, b); return u * u * (3 - 2 * u); }, eo = (t, a, b) => 1 - (1 - lin(t, a, b)) ** 2.6;
const ov = (t, a, b, amt = 0.07) => overshoot(lin(t, a, b), amt);
// keys [[t, v | [v, ..]], ...]: eased from key to key, holds before and after
const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ss(t, K[i - 1][0], K[i][0]), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
// a path walked without stopping at its keys: linear between them, rounded over +- w seconds
const flow = (t, K, w) => { const f = (q) => { if (q <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (q < K[i][0]) return K[i][1].map((v, j) => lerp(K[i - 1][1][j], v, (q - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }, o = [0, 0]; let W = 0; for (let i = -6; i <= 6; i++) { const g = 1 - Math.abs(i) / 7, v = f(t + w * i / 6); W += g; o[0] += g * v[0]; o[1] += g * v[1]; } return [o[0] / W, o[1] / W]; };
export const STOPS = { rain: [[0.95, 75.6], [84.95, 1e9]], fire: [[45.85, 78.05]], clock: [[55.15, 78.35]] };
const minutes = (t) => (t < 41 ? 5 : t < 50 ? 4 : t < 80 ? 2 : 0);
const frozen = (t) => ({ rainT: stillState(t, STOPS.rain), fireT: stillState(t, STOPS.fire), rain: { tA: still(t < 80 ? 2 : 86, STOPS.rain) } });
const clockO = (t, o = {}) => ({ min: minutes(t), swingT: stillState(t, STOPS.clock), tA: still(56.2, STOPS.clock), ...o });
// ---------------------------------------------------------------- camera
export function view(name, z = 1, [sx, sy] = [540, 960], [tx, ty] = [sx, sy]) { const v = DP.VIEWS[name]; return { name, z, over: { F: v.F * z, cx: tx + (v.cx - sx) * z, cy: ty + (v.cy - sy) * z }, p: (x, y) => [tx + (x - sx) * z, ty + (y - sy) * z] }; }
// the slow push and the shakes: ONE transform for room and people
const camG = (inner, z, [px, py], [dx, dy] = [0, 0]) => `<g transform="translate(${r1(px + dx)} ${r1(py + dy)}) scale(${z.toFixed(4)}) translate(${r1(-px)} ${r1(-py)})">${inner}</g>`;
const shakeAt = (t, t0, amp) => (t < t0 ? [0, 0] : [amp * Math.exp(-(t - t0) * 11) * Math.cos((t - t0) * 88), 0.7 * amp * Math.exp(-(t - t0) * 11) * Math.sin((t - t0) * 71 + 1)]);
const clipTo = (P, inner) => { if (!inner) return ""; const id = DU.uid("sa"); return `<clipPath id="${id}"><path d="M${P.map((q) => q.map(r1).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const soft = (x, y, r, col, a, o = {}) => { if (a < 0.01) return ""; const id = DU.uid("sg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset=".55" stop-color="${col}" stop-opacity="${r1(a * 38) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(o.ry ?? r)}" fill="url(#${id})"${o.blend === null ? "" : ` style="mix-blend-mode:${o.blend ?? "screen"}"`}/>`; };
// ---------------------------------------------------------------- people: put the HEAD on a point
const BODY = { kate: kateBody, tom: tomBody, gran: granBody }, LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"];
const quiet = (f) => { const old = LOGS.map((q) => globalThis[q]); LOGS.forEach((q) => { globalThis[q] = undefined; }); try { return f(); } finally { LOGS.forEach((q, i) => { globalThis[q] = old[i]; }); } };
// x, y for a body whose head centre stands on `head` at rest (lean 0): the pose then moves the head by itself
const ROOT = {}; function root(who, pose, k, flip, head, extra = {}) { const id = [who, pose, flip, JSON.stringify(extra)].join(); const q = (ROOT[id] ??= quiet(() => { const a = BODY[who](pose, { x: 0, y: 0, k: 100, t: 0, flip, breath: 0, ...extra }).at.headAt; return [a.x / 100, a.y / 100]; })); return { x: head[0] - q[0] * k, y: head[1] - q[1] * k }; }
const norm = (a) => ((a + 180) % 360 + 360) % 360 - 180;
const cold = (from, a = 1, more = {}) => ({ from, col: E.coldRim, a, cold: 1, ...more }), warm = (from, a = 0.7) => ({ from, col: E.rim, a, cold: 0 });
// ---------------------------------------------------------------- his head on the rope. S: { fist(t), k, L, ...dulHead options }
function his(t, S) {
  const { fist, k, L = DR.HANG * k, from, arm, ...h } = S, f = fist(t), g = DR.hang(f, t, { past: fist, k, L }), H = { ...g, k, t, fist: f, past: (q) => { const p = fist(q); return { x: p[0], y: p[1] + L }; }, ...h, roll: g.roll + (h.roll ?? 0) };
  return { f, x: g.x, y: g.y, k, light: { x: g.x, y: g.y, r: 1.32 * k, a: h.glow ?? 1 }, draw: () => { const hd = DR.dulHead(H), a = from ? DR.dulArm({ from, to: f, k: 0.92 * k, sag: 0.05, ...arm }) : { under: "", over: "" }; return { arm: a.under, head: hd.back + hd.front, hand: a.over, at: hd.at }; } };
}
// racing eyes that still travel somewhere: `path` = where both want to look, gain = how wildly they dart round it
const eyes = (t, path, gain = 0.6, hold = 0) => { const d = DR.dartEyes(t, 3, 1), g = gain * (1 - hold), f = (e) => [clamp(path[0] * 0.75 + e[0] * g, -1, 1), clamp(path[1] * 0.75 + e[1] * g, -1, 1)]; return { L: f(d.L), R: f(d.R) }; };

// ================================================================ DOOR
// a bead stopped in mid-splash on the edge of the lower leaf
function splash(x, y, s, t) {
  const u = clamp((t - 0.78) / 0.2); if (u <= 0) return ""; const c = { body: M.drop, dark: M.dropD, rim: E.coldRim }, e = 1 - (1 - u) ** 2, P = [[-46, -30, 6], [-27, -58, 8], [-4, -74, 6], [22, -56, 9], [44, -27, 6]];
  const crown = `M${r1(x - 34 * e * s)},${r1(y + 3 * s)}Q${r1(x - 38 * e * s)},${r1(y - 20 * e * s)} ${r1(x - 40 * e * s)},${r1(y - 26 * e * s)}Q${r1(x - 24 * e * s)},${r1(y - 12 * e * s)} ${r1(x - 22 * e * s)},${r1(y - 42 * e * s)}Q${r1(x - 8 * e * s)},${r1(y - 14 * e * s)} ${r1(x - 1 * e * s)},${r1(y - 52 * e * s)}Q${r1(x + 7 * e * s)},${r1(y - 14 * e * s)} ${r1(x + 20 * e * s)},${r1(y - 40 * e * s)}Q${r1(x + 24 * e * s)},${r1(y - 10 * e * s)} ${r1(x + 39 * e * s)},${r1(y - 23 * e * s)}Q${r1(x + 38 * e * s)},${r1(y - 8 * e * s)} ${r1(x + 32 * e * s)},${r1(y + 3 * s)}Q${r1(x)},${r1(y + 10 * s)} ${r1(x - 34 * e * s)},${r1(y + 3 * s)}Z`;
  return `<path d="${crown}" fill="${M.drop}" stroke="${M.dropD}" stroke-width="${r1(3.4 * s)}" stroke-linejoin="round"/>` + P.map(([a, b, r]) => beadAt({ x: x + a * e * s * 1.1, y: y + b * e * s, r: r * s, cols: c })).join("");
}
// S: { cam, upper, lower, bolt, his, body: { view, x, y, k, lean, ... , under (true = beads fall before him) }, inside (svg after the leaves), kate: { root, st, head }, candle 0..1, room, z, about, shake }
function doorShot(t, S) {
  const c = S.cam, H = S.his, B = S.body ? DR.dulBody(S.body.view ?? "door", { t, ...S.body }) : null, h = H ? { ...H, ...(B && !H.free ? his(t, { ...H.S, from: H.S.from ?? B.at.shoulderR }) : {}) } : null, d = h?.draw();
  const K = S.kate ? person("kate", S.kate.pose, { t, seed: 1, ...S.kate.st }, { blink: blinkAt(t, 1), ...S.kate.head }) : null, cand = S.candle ?? 0, gp = K?.at.handNear?.grip, k0 = S.kate?.st.k ?? 330;
  const C = DC.cottage("DOOR", t, { over: c.over, ...frozen(t), clock: clockO(t), upper: S.upper ?? 1, lower: 0, bolt: S.bolt ?? 0, candleGlow: cand, ...(gp && cand ? { candleAt: { x: gp[0] + 0.16 * k0, y: gp[1] - 0.62 * k0 } } : {}), headLight: h ? [{ ...h.light, r: h.light.r * (S.lightR ?? 0.86), a: (h.light.a ?? 1) * (S.lightA ?? 1) }] : [], ...S.room });
  const a = C.at([226, 0, 96]), b = C.at([312, 0, 190]), hole = [[a.x, a.y], [a.x, b.y], [Math.max(b.x, 1200), b.y], [Math.max(b.x, 1200), a.y]], outB = S.body?.under !== false;
  let rider = "", outer = "", tail = "";
  if (B) { if (outB) outer = B.back + (d ? d.arm : "") + B.front; else rider = clipTo(hole, B.back) + d.arm + clipTo(hole, B.front); if (S.hands !== false) tail = B.hands; } else if (d) rider = d.arm;
  if (S.headOut && d) { outer += d.head + d.hand; } else if (d) rider += d.head + d.hand;
  const sp = S.splash ? (() => { const q = C.at([S.splash, 0, 96.4]); return splash(q.x, q.y, q.s / 9.8, still(t, STOPS.rain)); })() : "";
  return camG(C.out + outer + C.outFront + C.back + sp + tail + (S.riderTop ? C.front : "") + (S.kateFirst ? (K?.svg ?? "") + rider : rider + (K?.svg ?? "")) + (S.dust?.(C) ?? "") + (S.cropTable || S.riderTop ? "" : C.front) + C.light + (S.over ?? ""), S.z ?? 1, S.about ?? [540, 960], S.shake);
}
// frame 0's staging in the solved view (z 1): everybody in base px, then through the camera
const K1 = { head: [262, 985], k: 336 }, FIST = [612, 462], HK1 = 336, LEAF = [1000, 1192], BODYK = 164;
const doorKate = (c, t, st, head) => ({ pose: "door", st: { ...root("kate", "door", K1.k * c.z, false, c.p(...K1.head)), k: K1.k * c.z, light: cold(1), ...st }, head: { yaw: 82, light: cold(1), ...head } });
const doorBody = (c, more = {}) => { const [x, y] = c.p(...LEAF); return { view: "door", x, y, k: BODYK * c.z, ...more }; };
const hisS = (S) => ({ S, light: his(S.t0 ?? 0, S).light });
function shot1(t, x) {
  const c = view("DOOR", 1, [604, 960], [540, 960]), F0 = c.p(...FIST), bi = (q) => DR.bendIn(Math.max(0, q) + 0.1), fist = (q) => [F0[0] + bi(q).dx * 620 + (q > 0.7 ? 5 * Math.sin((q - 0.7) * 2.1) : 0), F0[1] + bi(q).dy * 300], open = 0.5 * x.talk("L01", t);
  const S = { fist, k: HK1, open, eyes: eyes(t, [-0.75, 0], 0.75), glow: 1 + 0.25 * open }, H = his(t, S), tr = Math.exp(-t * 5.5) * Math.cos(t * 34);
  const lb = ov(t, 0.02, 0.5, 0.12);
  return doorShot(t, { cam: c, lightA: 0.62, upper: 1 - 0.035 * (1 - tr) * Math.exp(-t * 4), splash: 257, his: { S, light: H.light }, body: doorBody(c, { lean: bi(t).lean }), candle: 1,
    kate: doorKate(c, t, { lean: -1.5 - 5.5 * lb, candle: { flame: 1, bend: -0.75 - 0.2 * Math.sin(t * 9) * Math.exp(-t), shake: 2.6 * Math.sin(t * 27) * (0.5 + 0.5 * Math.exp(-t)) } }, { expr: "shock", look: [0.9, lerp(-0.25, 0, ss(t, 0, 0.6))], blink: 0 }),
    z: lerp(1, 1.055, ss(t, 0, 2.4)), about: [420, 960], shake: [3.5 * tr * (t < 0.6 ? 1 : 0), 0] });
}
function shot2(t, x) {
  const c = view("DOOR", 1.46, [452, 985], [505, 1010]), F = c.p(...FIST), fist = (q) => [F[0] + 9 * Math.sin((q - 2.4) * 1.7), F[1] + 5 * Math.sin(q * 1.1)], on = lin(t, 4.6, 4.66) * (1 - lin(t, 4.86, 4.92));
  const path = key(t, [[2.4, [-0.8, -0.5]], [2.9, [-0.8, 0.9]], [3.3, [-0.7, 0.8]], [3.7, [-0.8, -0.8]], [3.95, [0.9, -0.5]], [4.2, [0.8, 0.1]], [4.45, [-0.8, 0.1]]]);
  const ey = eyes(t, path, 0.5), mo = [-0.95, 0.42], e2 = { L: ey.L.map((v, i) => lerp(v, mo[i], on)), R: ey.R.map((v, i) => lerp(v, mo[i], on)) }, S = { fist, k: HK1 * c.z, eyes: e2, roll: -2 + 3 * ss(t, 2.5, 3.6) }, H = his(t, S), sw = Math.sin(Math.PI * lin(t, 3.62, 3.95));
  return doorShot(t, { cam: c, lightA: 0.6, his: { S, light: H.light }, body: doorBody(c), candle: 1,
    kate: doorKate(c, t, { lean: -7 + 0.6 * Math.sin(t * 1.4), breath: 1 - ss(t, 3.3, 3.7), chest: 0.6 * ss(t, 3.2, 3.6), candle: { flame: 1, bend: -0.55 - 0.12 * Math.sin(t * 5.2), shake: 1.3 * Math.sin(t * 21) } }, { expr: { from: "shock", to: "holdBreath", u: ss(t, 3.15, 3.45) }, pitch: -3 + 5 * sw, look: key(t, [[2.4, [0.9, -0.1]], [3.0, [0.9, -0.1]], [3.12, [0.8, 0.3]], [3.9, [0.8, 0.2]], [4.0, [0.9, -0.15]]]), blink: Math.max(0, 1 - Math.abs(t - 3.58) / 0.11) }),
    z: lerp(1, 1.05, ss(t, 2.4, 5)), about: [520, 1000] });
}
function shot5(t) {
  if (t < 12) {
    const c = view("DOOR", 1.12, [520, 960], [540, 960]), po = (q) => DR.pullOut(q - 11.15, { dur: 0.45 }), F0 = c.p(FIST[0], FIST[1]), F1 = c.p(845, 510), fist = (q) => { const u = po(q).u; return [lerp(F0[0], F1[0], u), lerp(F0[1], F1[1], u) - 30 * Math.sin(Math.PI * clamp(u))]; }, u = po(t).u, m = po(t);
    const S = { fist, k: HK1 * c.z * lerp(1, 0.72, u), eyes: eyes(t, [-0.5, 0], 0.8), wind: -m.wind, roll: m.roll }, H = his(t, S), go = lin(t, 11.6, 11.93), kk = K1.k * c.z, blow = ss(t, 11.28, 11.5), out = ss(t, 11.5, 11.57);
    const shut = lin(t, 11.66, 11.95) ** 1.7, kh = c.p(...K1.head), kate = t < 11.62 ? doorKate(c, t, { lean: -7 + 10 * ss(t, 11.5, 11.62), candle: { flame: 1 - out, bend: 1.0 * blow - 0.5 * (1 - blow), smoke: ss(t, 11.55, 11.62), shake: 4 * blow * Math.sin(t * 40) }, sway: 0.8 * blow }, { expr: { from: "holdBreath", to: "stubborn", u: ss(t, 11.5, 11.62) }, look: [0.9, 0], light: cold(1, 1 - 0.7 * u) })
      : (() => { const g = eo(t, 11.62, 11.95), k = kk * lerp(1, 0.94, g), eg = quiet(() => DC.cottage("DOOR", t, { over: c.over, upper: 1 - shut, skip: ["table"] })).at("upperEdge"), hd = [Math.max(kh[0], Math.min(kh[0] + 400 * c.z * g, eg.x - 0.9 * k)), kh[1] + 20 * g], rx = Math.min(eg.x - 0.06 * k, hd[0] + 1.28 * k), q = ss(t, 11.53, 11.66), h0 = [hd[0] + 0.62 * k, hd[1] + 0.7 * k], pt = (dx, y) => ({ grip: [lerp(h0[0], rx + dx, q), lerp(h0[1], y, q)] }), st = { near: pt(-0.05 * k, hd[1] + 1.12 * k), far: pt(0.02 * k, hd[1] + 0.8 * k), ...root("kate", "push", k, false, hd, { u: 0.35, phase: 0, lean: -7 }), k, u: 0.35 + 0.65 * g, phase: 0, lean: -7 + 4 * g + 5 * Math.sin(Math.PI * go), light: cold(1, 0.3) }; return { pose: "push", st, head: { blink: 0, expr: "stubborn", yaw: 78, look: [0.9, 0], light: cold(1, 0.3) } }; })();
    const dr = t - 11.62, hx = kh[0] + 0.72 * kk, hy = kh[1] + 1.12 * kk, smoke = dr > 0 && dr < 0.36 ? `<g transform="rotate(${r1(dr * 420)} ${r1(hx + 0.2 * kk)} ${r1(hy + 5200 * dr * dr)})">${candle(hx, hy + 5200 * dr * dr, kk, { flame: 0, smoke: 0.6, t })}</g>` : "", hit = shakeAt(t, 11.95, 7), dustU = t < 11.95 ? 0 : lin(t, 11.95, 12.1);
    return doorShot(t, { cam: c, upper: 1 - shut, his: { S, light: H.light }, lightA: 1 - 0.8 * u, headOut: u > 0.55, body: doorBody(c, { x: c.p(...LEAF)[0] + 60 * u, y: c.p(...LEAF)[1], k: BODYK * c.z * lerp(1, 0.94, u), lean: 5 * u }), hands: t < 11.45, candle: 1 - out, kate, cropTable: t > 11.62, room: { skip: t > 11.62 ? ["table", "bowl"] : [] }, z: 1.02, about: [540, 960], shake: hit, over: smoke + (dustU ? dust(t, 540, 260, 700, dustU) : "") });
  }
  // 5B nearer: her back, both palms on the wood, the bolt drops
  const c = view("DOOR", 1.22, [840, 1090], [735, 1115]), bz = lin(t, 12.24, 12.35), up = lin(t, 12.44, 12.64), bolt = ss(t, 12.31, 12.37), k = 372, C0 = quiet(() => DC.cottage("DOOR", t, { over: c.over, upper: 0, bolt, skip: ["table"] })), bp = C0.at("bolt");
  const hd = [548, 905], u = eo(t, 12, 12.12), rt = root("kate", "slam", k, false, hd, { u: 1 }), palmL = [hd[0] - 0.62 * k, hd[1] - 120], palmR = [hd[0] + 0.7 * k, hd[1] - 60];
  const tp = lin(t, 12.02, 12.7), tk = 330, tx = lerp(1190, 930, eo(t, 12.0, 12.6)), th = [tx, 1440 + 8 * Math.abs(Math.sin(tp * Math.PI * 3))];
  const kate = { pose: "slam", st: { ...rt, k, u: 0.75 + 0.25 * u, bolt: Math.max(0, bz - up), lean: 2.5 * Math.exp(-(t - 12) * 6), sway: Math.exp(-(t - 12) * 4), door: { l: palmL, r: palmR, bolt: [bp.x, bp.y - 24 + 40 * bolt] }, light: warm(-1, 0.6) }, head: { bodyYaw: 180, yaw: norm(180 - 22 * ss(t, 12.12, 12.28) * (1 - ss(t, 12.45, 12.62))), light: warm(-1, 0.6), pitch: 5 * ss(t, 12.4, 12.6) } };
  const T = person("tom", "runBack", { ...root("tom", "runBack", tk, false, th), k: tk, t, seed: 3, phase: 3 * tp, light: warm(-1, 0.7) }, { yaw: 180, bodyYaw: 180, light: warm(-1, 0.7) });
  return doorShot(t, { cam: c, upper: 0, bolt, kate, cropTable: true, room: { skip: ["table", "bowl"] }, over: T.svg + dust(t, 560, 200, 760, lin(t, 11.95, 12.55)), z: lerp(1.01, 1.035, ss(t, 12, 12.7)), about: [540, 1000], shake: [shakeAt(t, 11.95, 6)[0] + shakeAt(t, 12.36, 3)[0], shakeAt(t, 12.36, 4)[1]] });
}
// lime dust shaken off the wall over the lintel
function dust(t, x, y, w, u) { if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < 26; i++) { const a = DU.hash(i * 3.3), b = DU.hash(i * 7.1), v = 120 + 260 * DU.hash(i * 5.7), q = u * (0.7 + 0.5 * b); s += `<circle cx="${r1(x + (a - 0.5) * w + 26 * Math.sin(i + u * 3))}" cy="${r1(y + v * q * (0.6 + q) + 30 * b)}" r="${r1(2.5 + 6 * DU.hash(i * 9.9))}" fill="${M.wallLit}" opacity="${r1(8 * (1 - u) * (0.4 + 0.6 * b)) / 10}"/>`; } return s; }
function shot11(t) {
  const c = view("DOOR", 1.1, [760, 900], [620, 960]), bolt = 1 - ss(t, 25.55, 25.8), v = lin(t, 25.95, 26.7), up = ss(t, 25.95, 26.7) + 0.02 * Math.sin(Math.PI * lin(t, 26.5, 26.95));
  return doorShot(t, { cam: c, upper: up * 0.985, bolt, body: null, room: { skip: ["bowl"] }, lightA: 0, z: lerp(1, 1.05, ss(t, 25.3, 27)), about: [640, 820], shake: [1.2 * Math.sin(t * 60) * Math.sin(Math.PI * lin(t, 25.55, 25.82)), 0], v });
}
function shot12(t) {
  const c = view("DOOR", 0.76, [640, 1100], [560, 960]), m = (q) => DR.lampWalk(q - 27, { dur: 2.3 }), kk = (q) => key(q, [[27, 170], [27.7, 185], [28.4, 235], [28.85, 300], [29.3, 430]]);
  const P = [[26.7, [1190, 400]], [27.0, [1050, 390]], [27.55, [790, 360]], [28.1, [430, 430]], [28.55, [285, 540]], [28.95, [360, 560]], [29.3, [470, 545]], [29.6, [540, 540]]];
  const smoothP = (q) => { const f = flow(q, P, 0.24); return [f[0] + m(q).dx * kk(q), f[1] + m(q).dy * kk(q)]; };
  const k = kk(t), S = { fist: smoothP, k, yaw: key(t, [[27, -30], [27.8, -38], [28.4, -22], [28.9, 6], [29.3, 0]]) + 3 * Math.sin(t * 5), eyes: eyes(t, key(t, [[27, [-0.6, 0]], [28, [-0.8, 0.2]], [28.6, [0.2, 0.5]], [29, [0, 0]]]), 0.8), glow: 1.15, from: c.p(1255, 610), arm: { sag: key(t, [[27, 0.04], [27.6, 0.12], [28.5, 0.2], [29.3, 0.22]]), width: [0.27 * 200 / k, 0.165], k: k * 0.95, edge: true, bend: 1 } };
  const H = his(t, S), q = c.p(1290, 1192), fl = c.p(0, 2330)[1];
  return doorShot(t, { cam: c, his: { S, light: { ...H.light, r: 1.5 * k } }, body: { view: "door", x: q[0], y: q[1], k: BODYK * c.z * 1.05 }, riderTop: true, hands: false, room: { floor: true }, over: `<radialGradient id="dk12" gradientUnits="userSpaceOnUse" cx="${r1(H.x)}" cy="${r1(H.y + 0.1 * k)}" r="${r1(2.9 * k)}"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#e6f2ea"/><stop offset="1" stop-color="#4a4478"/></radialGradient><rect x="-60" y="-60" width="1200" height="2040" fill="url(#dk12)" opacity="${r1(ss(t, 26.9, 27.5) * 10) / 10}" style="mix-blend-mode:multiply"/>` + soft(H.x - 20, Math.max(fl, H.y + 2.2 * k), 1.5 * k, E.glow, 0.75, { ry: 0.36 * k }), z: lerp(1, 1.04, ss(t, 27, 29.3)), about: [500, 900] });
}
function shot20A(t) {
  const c = view("DOOR", 0.98, [800, 880], [660, 990]), m = (q) => DR.chestFill(q - 44.4, { dur: 0.9, call: 0.95 }), F0 = c.p(520, 560), fist = (q) => { const a = m(q); return [F0[0] + 26 * a.lift + 14 * (a.shake ?? 0) * 0.3, F0[1] - 118 * a.lift]; }, a = m(t), call = ss(t, 45.33, 45.42) * (1 - ss(t, 45.95, 46.1)), k = 300;
  const S = { fist, k, open: a.open, pitch: a.pitch, glow: a.glow, eyes: eyes(t, [0, -0.2], 0.8), arm: { sag: -0.05, bend: 1 } }, H = his(t, S), q = c.p(925, 1165);
  return doorShot(t, { cam: c, his: { S, light: { ...H.light, r: k * (1.4 + 0.5 * call) } }, body: { view: "stand", flip: true, x: q[0], y: q[1], k: 196, chest: a.chest, lean: -1.5 * a.chest, under: false }, hands: false, room: { skip: ["bowl"] }, z: lerp(1.012, 1.06, ss(t, 44.3, 46.1)), about: [500, 900], shake: [4 * call * Math.sin(t * 97), 3 * call * Math.cos(t * 83)] });
}

// ================================================================ OVER
// S: { cam, his, body, kate, tom, gran, room }
function overShot(t, S) {
  const c = S.cam, H = his(t, S.his), C = DC.cottage("OVER", t, { over: c.over, ...frozen(t), candleGlow: 1, candleAt: S.candleAt, coatOnPeg: true, headLight: [{ ...H.light, r: H.light.r * 1.1 }], skip: ["chair", ...(S.skip ?? [])] }), B = DR.dulBody("overCollar", { t, rim: 1, flip: true, ...S.body }), d = his(t, { ...S.his, from: S.his.from ?? B.at.shoulderR }).draw();
  const P = (who, q) => (q ? person(who, q.pose, { t, ...q.st }, { blink: blinkAt(t, q.st.seed ?? 1), ...q.head }) : null), K = P("kate", S.kate), T = P("tom", S.tom), G = P("gran", S.gran);
  return camG(C.out + C.outFront + C.back + (T?.svg ?? "") + C.mid + (G?.svg ?? "") + (K?.svg ?? "") + d.arm + d.head + d.hand + B.front + C.front + C.light, S.z ?? 1, S.about ?? [540, 960]);
}
const OV = { kate: [655, 1000], tom: [172, 905], gran: [925, 915], kK: 262, kT: 184, kG: 216 };
function overPeople(c, t, q) {
  const z = c.z, kp = root("kate", "door", OV.kK * z, false, c.p(...OV.kate)), tp = root("tom", "bed", OV.kT * z, false, c.p(...OV.tom), { quilt: 0.2 }), gp = root("gran", "chair", OV.kG * z, true, c.p(...OV.gran), { rise: 0.5, chair: false }), gk = OV.kG * z, fing = q.hush ?? 0, gst = { ...gp, k: gk, flip: true, seed: 2, rise: q.rise ?? 0.5, cup: null, light: cold(-1, 0.8), ...q.granSt };
  if (fing > 0) { const g0 = quiet(() => person("gran", "chair", gst, q.granHead)), m = g0.h.at.mouth, a0 = g0.at.handFar.grip; gst.far = { grip: [lerp(a0[0], m[0] - 0.02 * gk, overshoot(fing, 0.04)), lerp(a0[1], m[1] + 0.05 * gk, overshoot(fing, 0.04)) - 0.12 * gk * Math.sin(Math.PI * fing)], hold: null, pose: "rest", to: "pointUp", u: Math.min(1, fing * 1.6), layer: "top", cover: "her finger on her lips", touch: { id: "gran" } }; }
  return { kate: { pose: "door", st: { ...kp, k: OV.kK * z, seed: 1, lean: -4, light: cold(-1, 1), candle: { flame: 1, bend: 0.35 + 0.1 * Math.sin(t * 6), shake: 1.4 * Math.sin(t * 23) }, ...q.kateSt }, head: { light: cold(-1, 1), ...q.kateHead } }, tom: { pose: "bed", st: { ...tp, k: OV.kT * z, seed: 3, quilt: q.quilt ?? 0.1, light: cold(1, 0.7), ...q.tomSt }, head: { light: cold(1, 0.7), ...q.tomHead } }, gran: { pose: "chair", st: { ...gst, chair: true }, head: { light: cold(-1, 0.8), ...q.granHead } }, candleAt: (() => { const [a, b] = c.p(OV.kate[0] + 205, OV.kate[1] + 95); return { x: a, y: b }; })() };
}
function shot3(t) {
  if (t < 6.7) {
    const c = view("OVER", 1, [540, 960], [540, 965]), F = c.p(385, 690), fist = (q) => [F[0] + 16 * Math.sin((q - 5) * 1.9 + 0.5), F[1] + 6 * Math.sin(q * 1.6)];
    const P = overPeople(c, t, { rise: 0.35 + 0.25 * ss(t, 5.2, 6.2), quilt: 0.1 + 0.15 * ss(t, 5.8, 6.5), kateSt: { breath: 0.2 }, kateHead: { expr: "holdBreath", yaw: -22, look: [-0.8, 0.05], blink: 0 }, tomSt: { sway: 0 }, tomHead: { expr: { from: "sleepy", to: "scared", u: ss(t, 5.25, 5.6) }, yaw: lerp(5, 26, ss(t, 5.15, 5.5)), look: [0.8, 0.1] }, granHead: { expr: { from: "calm", to: "firm", u: ss(t, 5.1, 5.5) }, yaw: lerp(-48, -26, ss(t, 5.1, 5.5)), look: [-0.8, 0.1] } });
    const [bx, by] = c.p(560, 1520);
    return overShot(t, { ...P, cam: c, his: { fist, k: 212, yaw: 152 + 6 * Math.sin(t * 2.3), arm: { sag: 0.05, bend: 1, width: [0.42, 0.2], k: 230 } }, body: { x: bx, y: by, k: 352, shrug: 0.2 + 0.2 * Math.sin(t * 1.4) }, z: lerp(1, 1.045, ss(t, 5, 6.7)), about: [560, 940] });
  }
  const pan = ss(t, 7.35, 8.05), z = lerp(1.36, 1.42, ss(t, 6.7, 8.5)), c = view("OVER", z, [lerp(408, 800, pan), 950], [540, 930]), fist = (q) => { const p = ss(q, 7.35, 8.05), e = view("OVER", z, [lerp(408, 800, p), 950], [540, 930]).p(398, 690); return [e[0] + 8 * Math.sin(q * 2), e[1]]; };
  const P = overPeople(c, t, { rise: 0.6, quilt: 0.25 + 0.75 * lin(t, 6.95, 7.3), hush: 0, kateSt: { breath: 0.2 }, kateHead: { expr: { from: "holdBreath", to: "uneasy", u: ss(t, 7.4, 7.7) }, yaw: key(t, [[6.7, -20], [7.0, -30], [7.45, -26], [7.75, 20], [8.5, 24]]), look: key(t, [[6.7, [-0.8, 0]], [7.35, [-0.8, 0]], [7.5, [0.9, 0]], [8.5, [0.9, 0]]]) }, tomHead: { expr: "scared", yaw: 22, pitch: 6 * ss(t, 7.0, 7.3), look: [0.8, -0.1] }, granHead: { expr: { from: "firm", to: "hushFinger", u: ss(t, 7.65, 7.95) }, yaw: -30, look: [-0.8, 0.12] } });
  const [bx, by] = c.p(560, 1500);
  return overShot(t, { ...P, cam: c, his: { fist, k: 292, yaw: 150, arm: { sag: 0.05, bend: 1, width: [0.4, 0.18] } }, body: { x: bx, y: by, k: 500 } });
}
function shot4(t) {
  if (t >= 9.95 && t < 11.1) {
    const c = view("DOOR", 2.1, [470, 1010], [330, 1030]), F = c.p(660, 470), fist = (q) => [F[0] + key(q, [[9.95, -30], [10.2, -70], [10.6, -70], [11.0, 60]]), F[1] + 6 * Math.sin(q * 1.6)], lk = key(t, [[9.95, [0.7, -0.2]], [10.1, [-0.85, 0.05]], [10.5, [-0.85, 0.05]], [10.72, [0.9, 0.1]]]), st = ss(t, 10.05, 10.15) * (1 - ss(t, 10.5, 10.6));
    const S = { fist, k: 640, yaw: key(t, [[9.95, 10], [10.2, -20], [10.5, -20], [10.95, 24]]), eyes: eyes(t, lk, 0.6, 0.88 * st) }, H = his(t, S);
    return doorShot(t, { cam: c, lightA: 0.6, his: { S, light: H.light }, body: doorBody(c), candle: 1, cropTable: true, room: { skip: ["table", "bowl"] }, kate: doorKate(c, t, { lean: -9, breath: 0.1 }, { expr: "holdBreath", look: [0.9, 0], blink: 0 }), z: lerp(1, 1.04, ss(t, 9.95, 11.1)), about: [560, 1000] });
  }
  const z = 1.2, c = view("OVER", z, [562, 960], [540, 960]), X = [[8.5, 452], [8.56, 452], [8.92, 296], [9.1, 296], [9.6, 808], [9.78, 808], [10.2, 345], [10.6, 345], [11.05, 130]], base = c.p(0, 672)[1], one = (q) => key(q, X), fist = (q) => [(one(q - 0.05) + one(q) + one(q + 0.05)) / 3, base - 20 * Math.sin(Math.PI * lin(q, 9.1, 9.6)) - 14 * Math.sin(Math.PI * lin(q, 9.78, 10.2)) + 4 * Math.sin(q * 2.2)];
  const yaw = key(t, [[8.5, 180], [8.66, 180], [8.84, 222], [9.12, 222], [9.45, 142], [9.8, 138], [10.05, 180], [10.2, 148], [10.6, 148], [11.0, 225]]);
  const P = overPeople(c, t, { rise: 0.6, quilt: 1, hush: 0, kateSt: { breath: 0.1, chest: 0.4, lean: -4 - 2 * ss(t, 10.05, 10.25) }, kateHead: { expr: { from: "uneasy", to: "holdBreath", u: ss(t, 9.9, 10.15) }, yaw: key(t, [[8.5, -10], [8.95, -30], [9.2, -30], [9.7, 18], [9.9, 18], [10.25, -20], [10.7, -20], [11.1, -36]]), look: key(t, [[8.5, [-0.5, 0]], [8.8, [-0.9, 0]], [9.2, [-0.8, 0]], [9.5, [0.9, 0]], [9.85, [0.9, 0]], [10.1, [-0.9, 0]], [10.6, [-0.85, 0]], [11, [-1, 0]]]), blink: Math.max(0, 1 - Math.abs(t - 10.78) / 0.12) }, tomHead: { expr: "scared", yaw: 24, pitch: 7, look: [0.8, 0] }, granHead: { expr: "hushFinger", yaw: -30, look: [-0.7, 0.1] } });
  const [bx, by] = c.p(560, 1540);
  return overShot(t, { ...P, cam: c, his: { fist, k: 218, yaw: norm(yaw), arm: { sag: 0.08, bend: 1, width: [0.38, 0.18] } }, body: { x: bx, y: by, k: 400, shrug: 0.3 }, z: lerp(1, 1.04, ss(t, 8.5, 11.1)), about: [600, 960] });
}

// ================================================================ CLOCKW
function clockShot(t, S) {
  const C = DC.cottage("CLOCKW", t, { over: S.cam.over, ...frozen(t), clock: clockO(t, S.clock), upper: S.upper ?? 0, bolt: 1, ...S.room });
  return camG(C.out + (S.outer?.(C) ?? "") + C.outFront + C.back + C.mid + (S.people?.(C) ?? "") + C.front + C.light + (S.over?.(C) ?? ""), S.z ?? 1, S.about ?? [540, 960], S.shake);
}
const backs = (t, kq, tq) => { const k = person("kate", "backBust", { t, seed: 1, ...root("kate", "backBust", kq.k, false, kq.head), ...kq }, { bodyYaw: 180, ...kq.h }), b = person("tom", "runBack", { t, seed: 3, phase: 0, ...root("tom", "runBack", tq.k, false, tq.head), ...tq }, { bodyYaw: 180, ...tq.h }); return { k, b, svg: tq.first ? b.svg + k.svg : k.svg + b.svg }; };
function shot6(t) {
  const c = view("CLOCKW", 1.2, [520, 800], [530, 1030]), u = ss(t, 12.8, 15.4) * 0.55 + lin(t, 12.8, 15.4) * 0.45, a = ss(t, 12.75, 13.1) * (1 - ss(t, 15.35, 15.65)), hd = lerp(16, -20, ss(t, 13.0, 15.2)), lt = { from: -1, col: E.coldRim, a: 0.55 * a + 0.25, cold: a };
  return clockShot(t, { cam: c, room: { passing: { u, a } }, z: lerp(1, 1.05, ss(t, 12.7, 15.9)), about: [440, 860], people: () => backs(t, { k: 330, head: [330, 1665 + 10 * ss(t, 13, 13.4)], light: lt, h: { yaw: norm(180 - hd), pitch: -4, light: lt } }, { k: 320, head: [720 - 26 * ss(t, 13.4, 14.4), 1725 + 14 * ss(t, 13.1, 13.5)], light: lt, h: { yaw: norm(180 - hd * 1.2 + 6), pitch: -4, light: lt } }).svg });
}
function shot7(t, x) {
  const c = view("CLOCKW", 1.34, [600, 1240], [600, 960]), k = 392, w = warm(-1, 0.75), tk = x.talk("L06", t), tug = Math.sin(Math.PI * lin(t, 16.3, 16.6)) + Math.sin(Math.PI * lin(t, 16.9, 17.25)), hu = lin(t, 17.4, 17.5), want = ss(t, 16.75, 16.95) * (1 - ss(t, 17.35, 17.42));
  const E1 = earPair({ x: 660 - 10 * tug, y: 1208, k, t, tug, hush: hu, chest: ss(t, 16.8, 17.3) * (1 - 0.6 * ss(t, 17.45, 17.75)), light: w, kate: { lean: -1.5 * tug - 2 * hu, seed: 1 }, tom: { lean: 4 - 2 * tug },
    kh: { expr: hu > 0.3 ? "hush" : { from: "uneasy", to: "fear", u: ss(t, 16.7, 16.95) }, talk: 0.5 * want, turn: key(t, [[15.9, 6], [16.2, -2], [16.8, 4], [17.4, 8]]), look: key(t, [[15.9, [0.2, 0]], [16.05, [-0.8, 0.3]], [16.6, [-0.7, 0.3]], [16.8, [0.8, 0]], [17.4, [0.9, 0]], [17.55, [0.3, -0.2]]]), light: w, blink: Math.max(blinkAt(t + 0.7, 1), 0) }, th: { expr: { from: "urgent", to: "scared", u: ss(t, 17.42, 17.6) }, talk: tk, look: [0.8, -0.3], light: w, blink: blinkAt(t, 3) } });
  return clockShot(t, { cam: c, z: lerp(1, 1.05, ss(t, 15.9, 17.8)), about: [560, 900], people: () => E1.svg });
}
const TALK23 = (t) => ss(t, 54.68, 54.78) * (1 - ss(t, 55.0, 55.1));
function shot32B(t) { const c = view("CLOCKW", 2.55, [337, 545], [540, 985]); return clockShot(t, { cam: c, room: { rain: { n: 60 }, lone: true }, z: lerp(1, 1.06, ss(t, 79.3, 80.1)), about: [330, 860] }); }
function shot23(t) {
  const c = view("CLOCKW", 1.46, [738, 560], [540, 1010]), g = key(t, [[54.1, -0.8], [54.8, 0.2], [55.4, 0.55], [56.3, 0.7]]);
  return clockShot(t, { cam: c, clock: { flame: 1, green: { u: g, a: 0.55 + 0.35 * ss(t, 54.6, 55) } }, over: () => { const kk = lerp(88, 128, ss(t, 54.1, 55.3)), hd = DR.dulHead({ x: lerp(600, 548, ss(t, 54.1, 55.3)), y: 1175, k: kk, t, seed: 1, yaw: -14, open: 0.6 * TALK23(t), eyes: eyes(t, [-0.2, 0], 0.6), fist: [560, 1175 - 1.4 * kk] }); return `<clipPath id="g23"><rect x="372" y="1000" width="262" height="312"/></clipPath><g clip-path="url(#g23)"><g opacity=".62">${hd.back}${hd.front}</g></g>`; }, z: lerp(1, 1.035, ss(t, 54.1, 55.2)), about: [540, 1050] });
}
function shot34(t, x) {
  const c = view("CLOCKW", 1.16, [640, 640], [560, 830]), st = x.cues.strokes, n = st.filter((q) => t >= q).length, last = n ? t - st[n - 1] : 9, flash = Math.exp(-last * 13) * (n ? 1 : 0), twitch = n ? 0.55 * Math.max(0, 1 - Math.abs(last - 0.05) / 0.06) : 0, w = lin(t, st[0], st[11]), lt = { from: 1, col: mix(E.rim, E.moonRim, w), a: 0.7, cold: 0.6 * w };
  const u = ss(t, 83.2, 83.66), P = [548, 1800], ky = key(t, [[82.1, 142], [82.3, 142], [82.55, 98], [84.7, 96]]), ty = key(t, [[82.1, -150], [82.42, -150], [82.68, -98], [84.7, -96]]);
  const side = (q, d) => ({ grip: [lerp(q[0], P[0] + d, u), lerp(q[1], P[1], u) - 26 * Math.sin(Math.PI * u)], pose: "relax", to: "fist", u, touch: { id: "tom" } });
  return clockShot(t, { cam: c, clock: { flash }, z: lerp(1, 1.05, ss(t, 82.1, 84.7)), about: [560, 760], people: () => backs(t, { k: 356, head: [262, 1160], light: lt, lean: 1.2 * Math.sin(t * 1.3), far: { ...side([455, 1870], -10), bend: 1 }, h: { yaw: ky, pitch: -7, look: [0.8, -0.6], expr: { from: "listening", to: "uneasy", u: ss(t, 83.4, 84.2) }, blink: Math.max(twitch, 0), light: lt } }, { k: 344, head: [812, 1262], light: lt, near: { ...side([640, 1890], 16), bend: -1, fore: 0.9 }, h: { yaw: ty, pitch: -9, look: [-0.8, -0.6], expr: "realises", blink: Math.max(0.6 * twitch, blinkAt(t, 3)), light: { ...lt, from: -1 } } }).svg });
}
function shot35(t) {
  const c = view("CLOCKW", 2.55, [337, 545], [540, 985]), fog = ss(t, 85.5, 85.8) * (1 - 0.55 * ss(t, 85.95, 86.4)), lt = { from: -1, col: E.moonRim, a: 0.7, cold: 0.5 };
  const K = person("kate", "front", { ...root("kate", "front", 430, false, [592, 778]), k: 430, t, seed: 1, breath: 1.4, light: lt }, { expr: { from: "listening", to: "dread", u: ss(t, 84.95, 85.2) }, yaw: -8, look: key(t, [[84.7, [-0.2, 0]], [85.0, [-0.2, 0]], [85.12, [-0.6, -0.5]], [86.4, [-0.6, -0.5]]]), light: lt, blink: 0 });
  return clockShot(t, { cam: c, room: { rain: { tA: still(86, STOPS.rain), n: 46, tunnel: [{ x: 585, y: 800, r: 190 }] }, lone: true, fog: { x: 590, y: 900, r: 170, a: fog } }, z: lerp(1, 1.04, ss(t, 84.7, 85.4)), about: [470, 860], outer: () => `<g opacity=".78">${K.svg}</g>` });
}

// ================================================================ HEARTH
function hearthShot(t, S) {
  const C = DC.cottage("HEARTH", t, { over: S.cam.over, ...frozen(t), clock: clockO(t), cup: false, ...S.room, skip: ["chair", ...(S.room?.skip ?? [])] });
  return camG(C.out + C.outFront + C.back + C.mid + S.people(C) + C.front + C.light, S.z ?? 1, S.about ?? [540, 960]);
}
function shot8(t) {
  const c = view("HEARTH", 1.28, [500, 900], [500, 880]), w = warm(-1, 0.9), turn = (d) => ov(t, 17.9 + d, 18.5 + d, 0.06), one = (d) => ({ yaw: lerp(-32, 35, turn(d)), pitch: lerp(5, -6, turn(d)), look: [lerp(-0.7, 0.35, ov(t, 17.82 + d, 18.15 + d, 0)), lerp(0.2, -0.12, turn(d))], light: w }), g = 5 / 30;
  const gk = 392, kk = 402, G = person("gran", "chair", { ...root("gran", "chair", gk, false, [700, 850]), k: gk, t, seed: 2, light: w, cup: { steam: 1 } }, { expr: "calm", ...one(g), bodyYaw: 36, blink: Math.max(0, 1 - Math.abs(t - 18.2 - g) / 0.12) });
  const K = person("kate", "bust", { ...root("kate", "bust", kk, false, [292, 1085]), k: kk, t, seed: 1, light: w }, { expr: "calm", ...one(0), bodyYaw: 38, blink: Math.max(0, 1 - Math.abs(t - 18.2) / 0.12) });
  return hearthShot(t, { cam: c, people: () => G.svg + K.svg, z: lerp(1, 1.06, ss(t, 17.8, 20.3)), about: [500, 950] });
}
function shot9(t, x) {
  const c = view("HEARTH", 1.42, [640, 860], [500, 900]), w = warm(-1, 0.95), k = 440, up = ss(t, 22.95, 23.2), down = lin(t, 22.44, 22.95), hd = [430, 930];
  const G = person("gran", "chair", { ...root("gran", "chair", k, false, hd), k, t, seed: 2, light: w, rise: 0.62 * up, lean: 6 * ss(t, 22.4, 22.9), cupDown: down, cup: { steam: 1 - down, tilt: 5 * Math.sin(Math.PI * down) } }, { expr: { from: "calm", to: "warm", u: ss(t, 20.7, 21.2) }, talk: x.talk("L08", t), yaw: key(t, [[20.3, 28], [20.42, 6], [20.62, 6], [20.85, 34], [22.4, 34], [22.8, 40]]), pitch: key(t, [[20.3, -2], [20.44, -10], [20.62, -10], [20.85, 1], [22.4, 1], [22.8, 9]]), look: key(t, [[20.3, [0.4, 0]], [20.38, [-0.3, -0.9]], [20.62, [-0.3, -0.9]], [20.74, [0.75, 0.15]], [22.4, [0.75, 0.15]], [22.6, [0.5, 0.8]], [22.9, [0.7, 0.2]]]), light: w, blink: blinkAt(t + 0.4, 2) });
  return hearthShot(t, { cam: c, people: () => G.svg, z: lerp(1, 1.045, ss(t, 20.3, 23.2)), about: [450, 920] });
}
function shot10(t, x) {
  const c = view("HEARTH", 1.12, [560, 900], [520, 1015]), w = warm(-1, 0.9), k = 322, no = Math.sin((t - 24.55) * 13) * ss(t, 24.5, 24.62) * (1 - ss(t, 25.05, 25.25));
  const P = pushPair({ x: 372, y: 2180, k, t, run: lin(t, 23.2, 23.62), push: lin(t, 23.62, 24.25), light: w, kh: { expr: "stubborn", talk: x.talk("L09", t), tip: 1.5 * no, turn: 7 * no, light: w, look: [-0.8, 0.05], blink: blinkAt(t, 1) }, gh: { expr: { from: "firm", to: { name: "tender", ms: -0.1, open: 0.92, low: 0.02 }, u: ss(t, 24.0, 24.6) }, look: [0.8, 0.05], light: w, blink: blinkAt(t, 2) }, kate: { lean: -7 }, gran: { lean: -5 } });
  const s = 1.4 * Math.exp(-Math.max(0, t - 23.72) * 9) * (t > 23.72 ? 1 : 0);
  return hearthShot(t, { cam: c, people: () => P.svg, z: lerp(1.005, 1.065, ss(t, 23.7, 25.3)), about: [430, 930], shake: [3 * s, 0] });
}

// ================================================================ KWALL close
function shot36(t, x) {
  const c = view("KWALL", 1.95, [540, 900], [540, 930]), k = 860, b = lin(t, 86.6, 88.0), below = lerp(0.001, 1, b), on = ss(t, 86.55, 87.1), lt = { from: 1, col: E.coldRim, a: 0, cold: 0 }, near = ss(t, 86.9, 88.1);
  const look = key(t, [[86.4, [0.1, 0.0]], [86.65, [0.35, 0.75]], [87.2, [0.3, 0.45]], [87.8, [0.12, 0.1]], [88.1, [0, 0.02]], [89.3, [0, 0.02]]]), mo = ss(t, 88.45, 88.75);
  const C = DC.cottage("KWALL", t, { over: c.over, ...frozen(t), coatOnPeg: false, fire: 0.35, headLight: [] }), K = person("kate", "front", { ...root("kate", "front", k, false, [540, 1010]), k, t, seed: 1, lean: -1.5 * near, breath: 1 - 0.8 * ss(t, 87.6, 88.1), chest: 0.8 * ss(t, 88.3, 88.7), light: lt }, { expr: { from: "listening", to: "terror", u: ss(t, 86.9, 88.0) }, yaw: 0, pitch: -3 * near, look, talk: 0.75 * mo, mirror: ss(t, 87.65, 87.95), light: lt, blink: t < 86.75 ? Math.max(0, 1 - Math.abs(t - 86.56) / 0.1) : 0 });
  const gid = DU.uid("sk"), dark = `<rect width="1080" height="1920" fill="#2c1c40" opacity=".74" style="mix-blend-mode:multiply"/>`, py = lerp(2100, 1500, eo(t, 86.5, 88.0));
  return camG(C.back + C.mid + C.front + dark + soft(540, py, 900, E.glow, 0.34 * on) + K.svg + soft(540, py + 260, 760, E.glow, 0.2 * on) + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(lerp(1500, 420, b))}" x2="0" y2="${r1(lerp(2100, 1420, b))}"><stop offset="0" stop-color="#4a3f70"/><stop offset=".55" stop-color="#8f93b0"/><stop offset="1" stop-color="#d8f0dc"/></linearGradient><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${gid})" style="mix-blend-mode:multiply"/>` + soft(540, lerp(2300, 1560, b), 760, E.glow, 0.3 * on, { ry: 560 }), lerp(1, 1.16, ss(t, 86.4, 88.9)), [540, 1000]);
}

const SHOTS = { 1: shot1, 2: shot2, 3: shot3, 4: shot4, 5: shot5, 6: shot6, 7: shot7, 8: shot8, 9: shot9, 10: shot10, 11: shot11, 12: shot12, "20A": shot20A, 23: shot23, "32B": shot32B, 34: shot34, 35: shot35, 36: shot36 };
const COLDS = new Set(["1", "2", "3", "4", "5", "12", "20A"]);
export function draw(shot, t, x) { const f = SHOTS[shot]; if (!f) throw new Error(`scene-door: no shot ${shot} (have ${Object.keys(SHOTS).join(", ")})`); // a little of the room's own warm paint stays in his cold light (key-I1 is saturated), the board's mood is the base
  if (COLDS.has(String(shot))) DU.mood("cold", "room", 0.55); else if (shot === 36) DU.mood("midnight", "cold", 0.4);
  return `<rect width="1080" height="1920" fill="${M.woodD}"/>` + f(t, x); }   // no white hair lines between the leaves
