// Wake the dead: shots 4, 5, 8, 24, 25, 26 (HOME). Contract: HAS = shot numbers (4) or shot + framing ("9B"); draw(shot, t, x) -> svg body without grade / vignette / grain.
// One function per framing takes a plain state S; stateOf(shot, t, x) types the motion from SHOT-SPEC out of x.s (seconds in the shot), the framings and the words. No absolute times.
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as SH from "./legend-dr2-shore.mjs";
import * as DO from "./legend-dr2-home.mjs";
import * as DX from "./legend-dr2-props.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
import { MOVES } from "./folklore/base/moves.mjs";
import { standing } from "./folklore/base/stand.mjs";
import { reach, within, solved, resetIds } from "./folklore/base/figure.mjs";
import { mv, Ry } from "./kit/skeleton.mjs";
import { swinging } from "./folklore/base/swing.mjs";
import { hand, arm } from "./folklore/base/limbs.mjs";
const { M, E, clamp, lerp, hash, mix, INK } = DR, { poly, fill, line, clip, ink } = DX;

export const HAS = [4, 5, 8, 24, 25, 26];

const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, soft = (a, b, t) => ease((t - a) / (b - a)), hump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2);
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };   // a move is built once, outside the frame
const ola = () => P.makeOla({ cap: false, vest: false }), liv = (feet = "boots") => P.makeLiv({ cap: false, coat: false, feet }), gran = () => P.makeGrandma({});
const thin = (s, tol = 0.6) => P.slim(s, tol), g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const camOf = (key, move, t0, i, xyk, yaw, tilt = 0.08) => mk("cam:" + key, () => P.camAt(move.at(t0).people[i], xyk, { yaw, tilt }));   // the head stands at xyk at t0; after that the camera is still and the BODY moves
const show = (move, t, cam, f = null) => P.putAt(f ? f(move.at(t)) : move.at(t), { cam });
const far = (o) => (b, t) => { const f = SH.farHouse(b, t, { back: 1, ...o }); return f.svg + f.light; };   // what stands outside: sea, boathouse, his back
const halo = (x, y, r, col, a, mode = "screen") => { const id = DR.uid("ha"); return a <= 0.005 ? "" : `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id})" style="mix-blend-mode:${mode}"/>`; };
const pushTo = (z, [px, py], [qx, qy]) => `translate(${(qx - px * z).toFixed(2)} ${(qy - py * z).toFixed(2)}) scale(${z.toFixed(4)})`;   // point p of the set lands at q, z times as big

// ================================================================ 4  Grandma's rule; on "help" one dolly past them to the window
const D4 = { gran: 1.18, ola: 1.44, table: 0.95, win: 3.5 };   // metres from the camera (f / px per metre)
function table4(S) {
  const R = DO.home("TABLE", S.t, { blink: S.blink, outside: far({ glow: 0.4 + 0.4 * S.blink, blink: 0 }) }), pe = R.people, w = R.at("window"), b = R.at("blink");
  const wave = mk("wave", () => MOVES.wave({ a: liv(), stay: true, dur: 60 })), V = show(wave, S.wave, camOf("4v", wave, 2, 0, [pe.liv[0] - 32, pe.liv[1], pe.liv[2]], 172));
  const z = 3.5 / (3.5 - S.go), q = [lerp(w[0], 540, S.dolly), lerp(w[1], 840, S.dolly)], T = (d) => (d - S.go < 0.06 ? null : pushTo(d / (d - S.go) * S.drift, w, q));   // everything near moves out faster than the wall: a real dolly
  let near = "";
  if (S.go < 1.4) {
    const eat = mk("eat", () => N.spoonFalls({ a: ola(), table: false, drop: 9, up: 10, turn: -30 })), warn = mk("warn", () => N.warn({ a: gran(), table: false, stool: false, up: 0.42, beats: S.beats }));
    const co = camOf("4o", eat, 1, 0, pe.ola, -16), cg = camOf("4g", warn, 1, 0, pe.gran, 26); const O = show(eat, S.s, co, (f) => { f.people[0].face = { ...f.people[0].face, ...S.olaFace }; f.people[0].hide = { R: true }; f.solids = f.solids.filter((q) => q.id !== "spoon"); return f; });   // his right arm is behind Grandma: only its hand looked out, loose
    const G = show(warn, S.s, cg, (f) => { f.people[0].face = { ...f.people[0].face, talk: S.talk, look: S.granLook }; return f; });
    for (const [d, s] of [[D4.ola, O.svg], [D4.gran, G.svg], [D4.table, R.front]]) { const tr = T(d); if (tr) near += g(tr, s); }
  }
  return g(pushTo(z * S.drift, w, q), thin(R.back, 0.5) + halo(b[0], b[1], 170, E.sea, 0.35 * S.blink) + V.svg + R.mid) + near + g(pushTo(z * S.drift, w, q), R.light);
}

// ================================================================ 5  the hole in the frost: his back, and the wet tracks up to her window
const wipeAt = (v) => [0.06 - 0.25 * Math.cos(v * Math.PI * 3.1 + 0.35), 0.36 - 0.42 * v];   // the hand's way over the glass: three swings, upward (parts of the hole's width)
const act5 = (s) => { const wipe = clamp((s - 0.42) / 0.62); return { wipe, hand: soft(0.12, 0.42, s) * (1 - soft(1.08, 1.5, s)), swing: Math.sin(wipe * Math.PI * 3.1), lean: 1 - soft(0.2, 0.6, s) + 0.5 * soft(1.4, 2, s), tilt: 4 * soft(1.4, 2.0, s) }; };
const wipeMove = (hc, k, xyk) => {   // seen from behind (yaw 172): she breathes on the glass, wipes it, looks out
  const a = liv(), pa = a.prop; let cam = null;
  const body = (t, S) => standing(a, { t, stance: pa.hw * 1.3, seed: 5, face: { blink: 0 }, pose: { root: [0.03 * Math.sin(t * 0.9) * S.tilt / 4, pa.hip - 0.014 + 0.17 * S.hand, 0.05 * S.lean], pitch: 3 * S.lean, bend: 3 * S.lean, breath: Math.sin(t * 2), breathAmp: 0.02, head: { nod: -8 - 5 * S.hand + 5 * S.lean, yaw: 0, tilt: S.tilt } } });
  cam = P.camAt(body(2, act5(2)), xyk, { yaw: 172, tilt: 0.08 }); const o0 = cam.px([0, 0, 0]);
  const m = swinging({ id: "wipe", view: 172, dur: 60, fast: true, at(t) {
    const S = act5(t), st = body(t, S);
    if (S.hand > 0.001) { const [u, v] = wipeAt(S.wipe), aim = [0.25 - 0.5 * S.swing, 1, 0.12], rest = st.hands.R, r = within(st, "R", { p: P.fromScreen({ x: o0[0], y: o0[1], k: cam.k, yaw: 172, tilt: 0.08 }, [hc[0] + u * k, hc[1] + v * k], -0.85), aim, palm: [0, 0, 1], pose: "palm", pole: [0.9, -0.8, 0] }), L = (p, q) => p.map((w, i) => lerp(w, q[i], S.hand)); reach(st, "R", L(rest.target, r.p), { ...r, aim: L([0, -1, 0.3], aim), palm: L([1, 0, 0.3], [0, 0, 1]) }); }
    return { people: [st], solids: [], at: { hand: st.hands.R.target } };
  } }, { a }); return { m, cam };
};
function window5(S) {
  const R = DO.home("WINDOW", S.t, { outside: far({ glow: 1, blink: 0 }) }), hc = R.at("hole"), hb = R.box("hole"), k = hb.w, { m, cam } = mk("wipe", () => wipeMove(hc, k, R.people.liv));
  const at = (v) => { const [a, b] = wipeAt(v); return [hc[0] + a * k, hc[1] + b * k]; }, V = P.putAt(m.at(S.s), { cam });
  let haze = ""; if (S.haze > 0.01) { const id = DR.uid("hz"), pts = []; for (let i = 0; i <= 40 * S.wipe + 0.001; i++) pts.push(at(i / 40)); if (S.wipe > 0) pts.push(at(S.wipe)); const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(""), c = DR.mix(M.frost, M.pane, 0.3), blob = (r, sx) => `<ellipse cx="${hc[0].toFixed(1)}" cy="${(hc[1] + 0.08 * k).toFixed(1)}" rx="${(k * r * sx).toFixed(1)}" ry="${(k * r).toFixed(1)}" fill="${c}"/>`;
    haze = `<clipPath id="${id}c"><path d="${R.holeD}"/></clipPath><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/>${S.wipe > 0 ? `<path d="${d}" fill="none" stroke="#000" stroke-width="${(0.46 * k).toFixed(0)}" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</mask><g clip-path="url(#${id}c)"><g mask="url(#${id}m)" opacity="${S.haze.toFixed(3)}"><g opacity=".5">${blob(0.6, 0.98)}</g><g opacity=".75">${blob(0.47, 1.05)}</g></g></g>`; }
  return g(pushTo(S.z, hc, [lerp(hc[0], 560, S.pan), lerp(hc[1], 800, S.pan)]), R.back + haze + V.svg + R.front + R.light);
}

// ================================================================ 8  the empty hook
function door8(S) {   // the move starts at 0.2 s of its own clock: from there on the spoon hand is in front of his mouth
  const R = DO.home("DOOR", S.t, {}), m = mk("fall8", () => N.spoonFalls({ a: ola(), table: false, turn: 40, drop: 0.5, up: 0.8, out: 0.24 })), O = show(m, S.s < 0.42 ? 0.2 + S.s * 0.22 / 0.42 : S.s, camOf("8", m, 0.62, 0, [310, 1000, 300], 22), (f) => { f.people[0].face = { ...f.people[0].face, ...S.face }; return f; });
  return g(pushTo(S.z, [498 + S.pan, 900], [540, 940]), R.back + O.svg + R.front + R.light);
}

// ================================================================ 24  he holds her hand; something hammers
const cover24 = (S) => { const br = 6 * Math.sin(S.t * 1.3), top = [[262, 1372], [300, 1352 - br], [410, 1362 - br], [560, 1392], [700, 1376], [840, 1354], [905, 1384], [956, 1398]]; return DX.blanket({ pts: [...top, [965, 1470], [930, 1560], [600, 1580], [300, 1570], [250, 1480]], m: 900, t: S.t }) ; };
// her small hand lies in both of his; h = the blow (he holds on tighter). Three simple hands: his two from below, hers on them, his two thumbs over it.
function clasp24(at, k, h) {
  const a = [at.wristR.x, at.wristR.y], b = [at.wristL.x, at.wristL.y], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.02 * h * k], dir = (e, w) => Math.atan2(w[1] - e.y, w[0] - e.x) * 180 / Math.PI, his = { f: M.skin, s: M.skinS, l: M.skinL }, her = { f: mix(M.skinL, "#ffffff", 0.12), s: mix(M.skin, M.skinL, 0.3), l: M.skinL };
  const R = hand("cover", { x: a[0], y: a[1], ang: 20 - 3 * h, side: 1, k, len: 0.5, skin: his, fdir: dir(at.elbowR, a) }), L = hand("cover", { x: b[0] + 0.05 * k, y: b[1] + 0.05 * k, ang: -4 + 3 * h, side: -1, k, len: 0.5, skin: his, fdir: dir(at.elbowL, b) });
  const w = [c[0] - 0.17 * k, c[1] + 0.08 * k], sh = [at.herSh.x + 0.1 * k, at.herSh.y + 0.1 * k], el = [w[0] - 0.42 * k, w[1] + 0.55 * k], sl = arm({ from: sh, elbow: el, to: w, k, widths: [0.15, 0.15, 0.13, 0.11], cloth: { f: M.dress, d: M.dressD, l: M.dressL }, cuff: 0.07 }), H = hand("relax", { x: w[0], y: w[1], ang: -20, side: 1, k, len: 0.4, skin: her, fdir: dir({ x: el[0], y: el[1] }, w) });
  return R.under + L.under + H.under + sl.svg + H.over + R.over + L.over;
}
function straw24(S) {
  const R = DO.home("STRAW", S.t, { hits: S.hits }), m = mk("watch", () => N.watch({ a: ola(), b: liv("sock"), window: 1, y: 0.25, start: S.hits, clasp: true })), W = show(m, S.t, camOf("24", m, 0.3, 0, [410, 940, 195], 4), (f) => { f.people[0].face = { ...f.people[0].face, ...S.face }; return f; });
  const s = R.at("stool"), c = DO.nightCandle(S.t, { x: s[0], y: s[1], h: 95, shake: 0.4 + 2 * S.hit, power: 1 - 0.35 * S.hit });
  return g(pushTo(S.z, S.from, S.to), R.back + c.svg + R.mid + W.svg + clasp24(W.at, 195, S.hit) + cover24(S) + g("translate(0 104)", R.mid) + R.front + R.light + c.light + halo(W.heads[1].x + 20, W.heads[1].y, 155, "#6e5450", 0.72 - 0.2 * S.hit, "color-dodge") + halo((W.at.wristL.x + W.at.wristR.x) / 2, W.at.wristL.y, 130, "#5c4640", 0.6 - 0.2 * S.hit, "color-dodge"));   // candle light on her sleeping face and on the three hands; the woven cover over the front, the straw heaped once more against it
}

// ================================================================ 25  Grandma at the dark window; after the second blow she looks round
function night25(S) {
  const R = DO.home("NIGHTWIN", S.t, { hits: S.hits }), w = mk("sit25", () => N.watch({ a: ola(), b: liv("sock"), start: S.hits })), O = show(w, S.t, camOf("25o", w, 0.1, 0, R.people.ola, 6), (f) => { f.people[0].face = { ...f.people[0].face, look: S.olaLook }; return f; });
  const m = mk("win", () => N.atWindow({ a: gran(), hand: "R", side: "R", turn: S.turn })), G = show(m, S.gt, camOf("25g", m, S.turn, 0, R.people.gran, 112)), f = G.at.flame, c = DO.nightCandle(S.t, { x: f.x, y: f.y + 60, h: 110, shake: 1 + S.hit, power: 1 - 0.3 * S.hit });
  return g(pushTo(S.z, [430, 900], [430, 900 + S.jolt]), R.back + O.svg + R.mid + G.svg + R.front + R.light + c.light);
}

// ================================================================ 26  the empty straw, then she stands over him and laughs
// a heap of straw along the line pts (the heap of legend-dr2-home.mjs, with a top edge of our own)
function heap(pts, y1, seed, n, k = 1) {
  const x0 = pts[0][0], x1 = pts.at(-1)[0], j = (q, a) => (hash(q) * 2 - 1) * a, topY = (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return lerp(a[1], b[1], ease((x - a[0]) / (b[0] - a[0]))); } return pts.at(-1)[1]; }, R = Math.round;
  const d = poly([...Array.from({ length: 45 }, (_, i) => { const x = lerp(x0, x1, i / 44); return [x, topY(x) + (i % 2 ? -1 : 1) * (5 + 9 * hash(seed + i)) * k]; }), [x1, y1], [x0, y1]]), T = ["", "", "", ""], cr = ["", ""], q = (x, y, a, L, b, h) => `M${R(x)},${R(y)}q${R(Math.cos(a) * L * 0.5 + b)},${R(Math.sin(a) * L * 0.5 - h)} ${R(Math.cos(a) * L)},${R(Math.sin(a) * L)}`;
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, hash(seed + i * 1.31)), L = (55 + 90 * hash(seed + i * 3.7)) * k; T[i % 4] += q(x, lerp(topY(x) + 6, y1 + 20, hash(seed + i * 2.77)), j(seed + i * 4.9, 0.75) + (hash(i) > 0.5 ? Math.PI : 0) - 0.12, L, 0, L * 0.07); }
  for (let i = 0; i < R((x1 - x0) / (9 * k)); i++) { const x = lerp(x0, x1, hash(seed + i * 7.1)); cr[i % 2] += q(x, topY(x) + 12 * k, -1.57 + j(seed + i * 2.3, 1.15), (34 + 62 * hash(seed + i * 1.9)) * k, j(i, 14) * k, 0); }
  const w = 6.5 * k; return line(cr.join(""), mix(M.strawD, INK, 0.55), w * 1.9) + ink(d, w * 0.9, seed) + line(cr[0], M.straw, w) + line(cr[1], M.strawL, w * 0.9) + fill(d, mix(M.strawD, M.straw, 0.7)) + clip(d, line(T[0], mix(M.strawD, INK, 0.45), w * 1.1) + line(T[1], M.strawD, w) + line(T[2], M.straw, w * 1.15) + line(T[3], M.strawL, w * 1.05));
}
const phew = (st, b, u, t) => {   // relief: he sinks back on one straight arm in the straw, the other hand takes her sleeve and shakes it a little: she is really there
  if (u <= 0) return; const ha = Math.sin(t * 17) * 0.8 * u, sink = 12 * u + 1.2 * Math.sin(t * 2.6) * u; st.pose = { ...st.pose, pitch: st.pose.pitch - sink + ha, twist: (st.pose.twist ?? 0) - 38 * u, head: { ...st.pose.head, yaw: st.pose.head.yaw + 34 * u, nod: st.pose.head.nod - 4 * u + 1.6 * ha, tilt: (st.pose.head.tilt ?? 0) + 4 * Math.sin(t * 2.6) * u } }; st._s = null; st._t = null;
  const J = solved(st).J, B = solved(b).J, L3 = (p, q) => p.map((v, i) => lerp(v, q[i], u)), go = (S, r) => { const h = st.hands[S], q = within(st, S, r, 0.99); reach(st, S, L3(h.target, q.p), { ...q, aim: L3(h.aim ?? [0, -1, 0], q.aim), palm: L3(h.palm ?? [0, -1, 0], q.palm) }); st.hands[S].ignore = ["blanket"]; }, add = (p, q) => p.map((v, i) => v + q[i]);
  go("R", { p: add(J.shoulderR, [-0.72, -2.1, 0.3]), aim: [-0.35, -0.9, 0.2], palm: [0, -0.3, -1], pose: "palm", pole: [0.5, -0.2, -0.9] });
  const tug = 0.04 * Math.sin(t * 9) * u, el = B.shoulderR.map((v, i) => lerp(v, B.elbowR[i], 1.0)); go("L", { p: add(el, [0.1 + tug, 0.12 + tug * 0.5, 0.24]), aim: [0.9, 0.12, 0.05], palm: [0, 0, -1], pose: "hold", pole: [0.15, -1, -0.7] });
};
const HEAP26 = [[-150, 1400], [80, 1392], [300, 1362], [450, 1305], [620, 1262], [780, 1292], [930, 1338], [1230, 1320], [1310, 1326]];
const hollow = () => { let d = ""; for (let i = 0; i < 26; i++) { const a = DR.hash(i * 3.1) * 6.28, r = 0.55 + 0.4 * DR.hash(i * 7.3), x = 470 + Math.cos(a) * 150 * r, y = 1462 + Math.sin(a) * 44 * r; d += `M${x.toFixed(0)} ${y.toFixed(0)}l${(44 * Math.cos(a + 1.5)).toFixed(0)} ${(13 * Math.sin(a + 1.5)).toFixed(0)}`; } return `<path d="M300 1462C310 1425 380 1408 470 1410C570 1410 640 1430 645 1464C640 1500 560 1514 470 1512C370 1512 305 1500 300 1462Z" fill="${M.strawD}" opacity=".75"/><path d="M330 1452C360 1424 420 1416 480 1417C560 1417 610 1432 622 1456C560 1436 400 1432 330 1452Z" fill="${INK}" opacity=".4"/><path d="${d}" stroke="${M.strawL}" stroke-width="4" stroke-linecap="round" fill="none"/>`; };   // where she lay: pressed straw, empty
function morn26(S) {
  const R = DO.home("STRAWM", S.t, {}), m = mk("wake", () => N.wakeHim({ a: ola(), b: liv("shoe"), y: 0.2, at: 0.4, bx: 0.72 })), W = show(m, S.s, camOf("26", m, 1.6, 1, [R.people.liv[0] + 150 + 0.72 * R.people.liv[2] / 0.811, R.people.liv[1], R.people.liv[2]], 0), (f) => { f.people[1].face = { ...f.people[1].face, talk: S.talk }; phew(f.people[0], f.people[1], S.phew, S.s); return f; });
  return g(pushTo(S.z, S.from, S.to), R.back + R.mid + W.svg + heap(HEAP26, 1700, 27, 210, 1.05) + hollow(R) + g(`translate(${50 * S.side} -95)`, R.front) + g(`translate(${50 * S.side} 0)`, R.front) + R.light);
}

// ================================================================ the motion
export function stateOf(shot, t, x) {
  const s = x.s, d = x.d, W = (id, w) => (x.word(id, w) ?? x.t0) - x.t0, blow = (H) => H.reduce((a, h) => Math.max(a, s < h ? 0 : s < h + 0.06 ? (s - h) / 0.06 : Math.exp(-(s - h - 0.06) * 8)), 0);
  if (shot === 4) {
    const b0 = W("L03", "help") - 0.15, dolly = ease((s - b0) / 0.9), bl = (a) => soft(a, a + 0.08, s) * (1 - soft(a + 0.26, a + 0.38, s)), dead = W("L03", "dead,"), call = W("L03", "Ola.");
    return { s, t: s, dolly, go: 2.05 * dolly, drift: 1 + 0.045 * clamp(s / b0) + 0.05 * clamp((s - b0) / (d - b0)), blink: Math.max(bl(b0 + 0.78), bl(b0 + 1.36)), wave: 1.2 + s, beats: [W("L03", "Never") + 0.12, dead + 0.05, call + 0.02], talk: x.talk("L03", t),
      granLook: [0.75, 0.15], olaFace: { expr: { from: "listen", to: "worried", u: soft(dead, dead + 0.35, s) }, chew: s < dead - 0.05 ? 1 : 0, look: [-0.75 * soft(0.1, 0.25, s), 0.15 - 0.2 * soft(0.1, 0.25, s)] } };
  }
  if (shot === 5) {
    const bh = W("L04", "boathouse.");
    return { s, t: s, haze: Math.min(1, 0.45 + soft(0, 0.3, s)) * (1 - soft(1.1, 1.9, s) * 0.9), wipe: act5(s).wipe, z: 1.1 + 0.08 * clamp(s / bh) + 0.55 * ease((s - bh + 0.75) / (d - bh + 0.75)), pan: 0.35 * clamp(s / d) + 0.65 * ease((s - bh + 0.75) / (d - bh + 0.75)) };
  }
  if (shot === 8) return { s, t: s, face: { blink: 0 }, z: 1.3 + 0.07 * clamp(s / d), pan: 14 * soft(0.1, 0.6, s) };
  if (shot === 24) { const H = [0.9, 1.9, 2.9], hit = blow(H), u = ease((s - 0.72) / 0.95), v = clamp((s - 1.5) / (d - 1.5)); return { s, t: s, hits: H, hit, face: { light: 1, ...(s < 0.9 ? { blink: 0 } : {}) }, z: lerp(1.02, 1.9, u) + 0.12 * v, from: [lerp(562, 317, u), lerp(980, 1125, u)], to: [540, lerp(980, 1010, u) + 6 * hit] }; }   // on "held her hand" the camera goes in: his face, the three hands, her face
  if (shot === 25) { const H = [0.3, 1.3], hit = blow(H), turn = 1.32; return { s, t: s, hits: H, hit, turn, gt: s < turn ? s : turn + (s - turn) * 1.35, olaLook: [lerp(0.9, 0.7, soft(1.5, 1.7, s)), -0.1], jolt: 5 * hit, z: 1.0 + 0.05 * clamp(s / d) + 0.03 * soft(1.4, 1.9, s) }; }
  if (shot === 26) { const u = soft(0.5, 1.15, s); return { s, t: s, side: u, talk: x.talk("L21", t), phew: soft(1.0, 1.45, s), z: lerp(1.45, 1.13, u) + 0.04 * clamp((s - 1.1) / (d - 1.1)), from: [lerp(250, 768, u), lerp(1290, 900, u)], to: [540, lerp(1010, 900, u)] }; }
  return { s, t: s };
}
const DRAW = { 4: table4, 5: window5, 8: door8, 24: straw24, 25: night25, 26: morn26 };
export function draw(shot, t, x) { resetIds(); return DRAW[shot](stateOf(shot, t, x)); }
