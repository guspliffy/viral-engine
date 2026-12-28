// The bride without a ring finger: SHOTS 18-21, 23, 24 (the tear, the monster, the secret, Luca who stayed, the cough, the ring comes off, the way out): full pictures and their movement. Composer SC (Opus 5.6), 27 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, beast, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s, d, framing f0 f1, voEnd(id), word(id, n), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below: everything hangs on marks, words and the framing's own start.
//   One function per framing takes a plain STATE (tearF, monsterF, overF, aisleF, doorF ..); SHOT[n](t, x) moves it.
//   floorPia(q) = Pia sitting on the floor in her spread skirt, from the side, looking up (MONSTER, OVERPIA).
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import * as NP from "./legend-bn-plan.mjs";
import * as PP from "./legend-bn-people.mjs";
import * as BH from "./legend-bn-hands.mjs";
import * as BB from "./legend-bn-beast.mjs";
import * as CH from "./legend-bn-church.mjs";
import * as PR from "./legend-br-props.mjs";
import * as BP from "./legend-bn-props.mjs";
const { M, E, INK, hash, mix } = BN, V = NP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a)), lin = (s, a, b) => clamp((s - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.25) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const shake = (s, a, px, len = 0.25) => { const h = s < a ? 0 : Math.max(0, 1 - (s - a) / len) ** 1.5 * px; return [h * Math.sin(s * 95), h * 0.8 * Math.cos(s * 81)]; };
const r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- picture
const cam = (z, at, s, dx = 0, dy = 0) => `<g transform="${NP.push(z, at, dx, dy)}">${s}</g>`;
const P = (who, o) => PP.person(who, o);
const scrim = (a, c = E.black) => (a < 0.01 ? "" : `<rect x="-200" y="-200" width="1500" height="2400" fill="${c}" opacity="${a.toFixed(3)}"/>`);
const glow = (x, y, rx, ry, c, a) => (a < 0.01 ? "" : PR.glow(x, y, rx, ry, c, a));
// lighter strings for the two big monster frames: big shapes (subpath wider and higher than `big` px) get whole-pixel points. The true position is carried along, so nothing drifts; small marks and faces keep their tenths
const num = (v, d) => { const t = String(d ? Math.round(v) : Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1."); return t === "-0" ? "0" : t; }, ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2 };
const coarseD = (d, big) => {
  if (/[aA]/.test(d)) return d; const subs = []; let cx = 0, cy = 0, sx = 0, sy = 0, cur = null;
  for (const m of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const c = m[1], l = c.toLowerCase(), rel = c === l, N = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number); if (l === "z") { cur?.L.push(["z"]); cx = sx; cy = sy; continue; } const n = ARGS[l]; if (!n) return d;
    for (let i = 0; i + n <= N.length; i += n) { const A = N.slice(i, i + n), op = l === "m" && i ? "l" : l, P = op === "h" ? [[rel ? cx + A[0] : A[0], cy]] : op === "v" ? [[cx, rel ? cy + A[0] : A[0]]] : Array.from({ length: n / 2 }, (_, j) => [A[2 * j] + (rel ? cx : 0), A[2 * j + 1] + (rel ? cy : 0)]); [cx, cy] = P[P.length - 1]; if (op === "m") { subs.push(cur = { L: [], b: [1e9, 1e9, -1e9, -1e9] }); sx = cx; sy = cy; } if (!cur) return d; for (const [a, b] of P) { const q = cur.b; q[0] = Math.min(q[0], a); q[1] = Math.min(q[1], b); q[2] = Math.max(q[2], a); q[3] = Math.max(q[3], b); } cur.L.push([op, P]); }
  }
  let o = "", ox = 0, oy = 0, mx = 0, my = 0, first = true;
  for (const { L, b } of subs) { const w = b[2] - b[0] > big && b[3] - b[1] > big; let last = ""; for (const [op, P] of L) { if (op === "z") { o += "z"; ox = mx; oy = my; last = ""; continue; } let t = ""; const add = (v) => { const q = num(v, w); t += t && q[0] !== "-" ? " " + q : q; }, R = (v) => (w ? Math.round(v) : Math.round(v * 10) / 10); if (op === "h") add(R(P[0][0]) - ox); else if (op === "v") add(R(P[0][1]) - oy); else for (const [a, c] of P) { add(R(a) - (first ? 0 : ox)); add(R(c) - (first ? 0 : oy)); } if (op !== "v") ox = R(P[P.length - 1][0]); if (op !== "h") oy = R(P[P.length - 1][1]); if (op === "m") { mx = ox; my = oy; } o += first ? "M" + t : op === last && op !== "m" ? (t[0] === "-" ? "" : " ") + t : op + t; first = false; last = op; } }
  return o;
};
const light = (s, big = 16) => s.replace(/ d="([^"]{60,})"/g, (m, d) => { const c = coarseD(d, big); return c.length < d.length ? ` d="${c}"` : m; });
const SHOT = {};

// ---------------------------------------------------------------- Pia on the floor: her upper body is the posed person, the skirt lies round her like a pool, one hand is braced on the stones
const path = (p, close = true) => BN.smoothPath(p, close, 1);
function floorPia(q) {
  const { x, y, k, t = 0 } = q, S = (a, b) => [x + a * k, y + b * k], lw = Math.max(3, k * 0.032), br = 0.012 * hz(t, 0.9), id = BN.uid("fp");
  const p = P("pia", { x, y, k, yaw: q.yaw ?? 40, roll: q.roll ?? -8, t, pose: "crouch", expr: q.expr ?? "shock", look: q.look ?? [0.5, -0.9], legs: false, sick: q.sick ?? 0.3, pitch: q.pitch ?? -16, shake: q.shake ?? 0.4, talk: q.talk ?? 0, rim: q.rim, hands: q.hands });
  const hem = [S(-0.62, 1.95 + br), S(-1.0, 2.35), S(-1.62, 2.78), S(-1.72, 2.98), S(-1.2, 3.1), S(-0.6, 3.07), S(-0.1, 3.16), S(0.5, 3.1), S(1.1, 3.14), S(1.5, 3.0), S(1.38, 2.72), S(0.98, 2.4), S(0.62, 1.95 + br), S(0, 1.82 + br)];
  const d = path(hem), ap = path([S(-0.3, 1.86 + br), S(0.42, 1.86 + br), S(0.74, 2.3), S(0.92, 2.74), S(0.5, 2.9), S(0.0, 2.84), S(-0.36, 2.88), S(-0.52, 2.5)]);
  const fold = (a, b, c, w, col, o = 1) => { const L = [S(...a), S(...b), S(...c)], n = L.map(([u, v], i) => [u + [0, w, w * 0.6][i] * k, v + [0, w * 0.2, 0][i] * k]); return `<path d="${path(L.concat(n.reverse()))}" fill="${col}" opacity="${o}"/>`; };
  const skirt = `<ellipse cx="${r1(x - 0.05 * k)}" cy="${r1(y + 3.02 * k)}" rx="${r1(1.85 * k)}" ry="${r1(0.24 * k)}" fill="${E.black}" opacity=".45"/><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${M.teal}" stroke="${INK}" stroke-width="${r1(lw)}" stroke-linejoin="round"/><g clip-path="url(#${id})">`
    + `<path d="${path([S(-1.9, 2.6), S(-1.0, 2.62), S(-0.4, 2.9), S(0.6, 2.96), S(1.6, 2.8), S(1.7, 3.4), S(-1.9, 3.4)])}" fill="${M.tealS}"/>` + fold([-0.5, 2.0], [-0.95, 2.45], [-1.35, 2.95], 0.16, M.tealS) + fold([-0.58, 2.05], [-0.72, 2.5], [-0.75, 3.0], 0.13, M.tealS) + fold([0.62, 2.1], [0.98, 2.5], [1.12, 2.98], 0.14, M.tealS) + fold([-0.62, 2.02], [-1.12, 2.45], [-1.52, 2.82], 0.05, M.tealL, 0.9) + fold([0.6, 2.05], [1.1, 2.48], [1.36, 2.82], 0.045, M.tealL, 0.9) + "</g>"
    + `<path d="${ap}" fill="${M.apron}" stroke="${INK}" stroke-width="${r1(lw * 0.85)}" stroke-linejoin="round"/>` + fold([-0.18, 1.98], [-0.26, 2.4], [-0.3, 2.82], 0.12, M.apronS, 0.8) + fold([0.2, 1.98], [0.34, 2.4], [0.38, 2.84], 0.1, M.apronS, 0.7) + fold([0.42, 2.02], [0.62, 2.4], [0.72, 2.74], 0.06, M.apronL, 0.9);
  return { svg: p.front + skirt + p.hands, front: p.front + skirt, hands: p.hands, at: p.at };
}

// =====================================================================================================================================
// 18 THE TEAR and what comes out
// =====================================================================================================================================
function tearF(q) { const R = CH.church(q.view ?? "TEAR", { t: q.t, side: q.side, smoke: q.smoke }), b = BB.tear({ u: q.u, t: q.t, smoke: q.ring ?? 1 }); return R.back + R.mid + b.back + b.front + R.front + R.light; }
function monsterF(q) {
  const t = q.t, R = CH.church("MONSTER", { t }), b = BB.beast({ view: "MONSTER", t, split: true, ...q.beast }), l = P("luca", { ...V.MONSTER.who.luca, x: 580, y: 1108, k: 74, t, pose: "stand", age: 0.7, expr: "still", idle: 0.3 });
  return R.back + light(l.svg, 9) + R.mid + light(b.back) + floorPia({ ...V.MONSTER.who.pia, x: 385, y: 1396, k: 156, t, ...q.pia }).svg + b.front + R.front + R.light;
}
SHOT[18] = (t, x) => {
  const s = x.s, sc = x.mark("scream") - x.t0;
  if (x.framing === "A") {
    const u = s < sc ? lerp(0.24, 0.72, sm(s / sc) * 0.6 + 0.4 * lin(s, 0, sc)) : lerp(0.72, 1, out3((s - sc) / 0.42)), [dx, dy] = shake(s, sc, 14, 0.6);
    return cam(lerp(1, 1.06, lin(s, 0, sc)) + 0.09 * out3((s - sc) / 0.3) + 0.1 * lin(s, sc + 0.2, sc + 0.8), [560, 1040], tearF({ t, u }), dx, dy);
  }
  const q = t - x.f0, rs = x.mark("rise18") - x.f0, u = (q - rs) / 1.15, [dx, dy] = shake(q, rs + 0.62, 9, 0.35);
  return cam(lerp(1.16, 1, out3(q / 1.3)), [600, 1500], monsterF({ t, beast: { rise: 0.1 + 0.9 * clamp(u), lean: 0.16 * seg(q, rs + 0.75, rs + 1.4), talk: 0.9 * (1 - seg(q, 0.7, 1.3)), look: [-0.6, 0.8] }, pia: { shake: 1, roll: lerp(2, -12, seg(q, 0.05, 0.9)), pitch: lerp(4, -20, seg(q, 0.05, 0.9)) } }), dx, dy);
};

// =====================================================================================================================================
// 19 the same warm voice
// =====================================================================================================================================
function overF(q) {
  const t = q.t, R = CH.church("OVERPIA", { t, fall: q.fall }), b = BB.beast({ view: "OVERPIA", t, split: true, ...q.beast }), W = V.OVERPIA.who, l = P("luca", { ...V.MONSTER.who.luca, x: 584, y: 1134, k: 74, t, pose: "stand", age: 0.7, expr: "still", idle: 0.3 });
  return R.back + light(l.svg, 9) + R.mid + (q.run < 1 ? CH.crowd({ view: "OVERPIA", run: q.run, t }) : "") + light(b.back) + floorPia({ ...W.pia, x: 292, y: 1200, k: 230, t, ...q.pia }).svg + strand(q.touch ?? 0, t) + b.front + R.front + R.light;
}
// one string of her hair comes down out of the dark and lies against Pia's plait
function strand(u, t) {
  if (u <= 0) return "";
  const e = [lerp(500, 402, sm(u)), lerp(1130, 1372, sm(u))], L = [[556, 880], [548, 990], [lerp(530, 486, u) + 5 * hz(t, 0.35), 1120], [lerp(516, 434, u) + 4 * hz(t, 0.35, 1), lerp(1128, 1250, u)], e], w = [5, 11, 10, 7, 1.5], sd = (q) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(4, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * w[i] * q, p[1] + (b[0] - a[0]) / l * w[i] * q]; });
  return `<path d="${path(sd(1).concat(sd(-1).reverse()))}" fill="${mix(M.hair ?? INK, INK, 0.55)}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${path(sd(0.35).concat(sd(0).reverse()))}" fill="${mix(E.rim ?? "#a8b4ff", INK, 0.45)}" opacity=".8"/>`;
}
SHOT[19] = (t, x) => {
  const s = x.s, B = x.marks("bench19").map((m) => m - x.t0), on = x.word("L21", 0) - x.t0, off = x.voEnd("L21") - x.t0, talk = x.talk("L21", t), tk1 = [-3, -2, -1, 0, 1, 2, 3].reduce((n, i) => n + x.talk("L21", t + i * 0.028), 0) / 7, near1 = clamp((s - 0.1) / 1.2), J = (f, p) => 0.018 * hz(s, f, p) + 0.01 * hz(s, f * 1.7, p), PW = { x: 292, y: 1200, k: 230 }, hd = (dx, dy, f, p, aim) => ({ at: [PW.x + (dx + J(f, p)) * PW.k, PW.y + (dy + J(f + 1.3, p + 1)) * PW.k], z: 0.95, pose: "spread", aim, palm: "away", view: "palm" }), hit = B.reduce((a, b) => { const v = shake(s, b + 0.37, 6, 0.22); return [a[0] + v[0], a[1] + v[1]]; }, [0, 0]);
  const fall = [B[0], B[1], B[2], B[3], B[3] + 0.18].map((b) => lin(s, b, b + 0.6)), low = tk(s, [[0, 0.25], [1.25, 0.9], [x.d, 1]]);
  return cam(lerp(1, 1.09, sm(s / x.d)), [430, 1150], overF({ t, fall, run: lin(s, 0, 1.6), touch: lin(s, off - 0.05, off + 0.6), beast: { lean: low, talk: clamp(tk1 + (tk1 > 0.05 ? 0.1 * hz(s, 3.3) : 0)), look: [-0.7, 0.85] }, pia: { roll: tk(s, [[0, -2], [1.3, -14], [x.d, -17]]), pitch: tk(s, [[0, -4], [1.3, -22], [x.d, -26]]), shake: lerp(1, 0.5, seg(s, on, off)), hands: { L: hd(-0.3, 1.2 - 0.1 * near1, 8.5, 0, [-0.2, -0.95, 0.2]), R: hd(0.56, 1.22 - 0.12 * near1, 9.2, 2, [0.25, -0.93, 0.2]) } } }), ...hit);
};

// =====================================================================================================================================
// 20 the only one who has not moved
// =====================================================================================================================================
SHOT[20] = (t, x) => {
  const s = x.s;
  if (x.framing === "A") {
    const W = V.AISLE.who, R = CH.church("AISLE", { t }), b = BB.beast({ view: "AISLE", t }), a = x.word("L22", 0) - x.t0, c = x.word("L22", 1) - x.t0, tl = x.talk("L22", t), jerk = pulse(s, a, 0.45, 0.07) + 0.8 * pulse(s, c, 0.6, 0.08);
    const l = P("luca", { ...W.luca, t, pose: "stand", age: 0.7, expr: "still", idle: 0.35 }), p = P("pia", { ...W.piaBack, y: W.piaBack.y - 14 * jerk, roll: -2 + 5 * jerk + 1.2 * tl, t, pose: "behind", shake: 0.3 });
    return cam(lerp(1, 1.1, sm(s / (x.f1 - x.t0))), [560, 800], R.back + l.svg + R.mid + b.front + p.svg + R.front + R.light);
  }
  const q = t - x.f0, W = V.LUCA20.who, on = x.word("L23", 0) - x.f0, day = x.word("L23", 3) - x.f0, end = x.voEnd("L23") - x.f0, R = CH.church("LUCA20", { t, smoke: lerp(1, 0.35, seg(q, 0.6, 2)) });
  // a breath through the nose, a blink; then his head goes down to his own hand that comes up open into the picture, and up to her again
  const br = 0.5 - 0.5 * Math.cos(6.2832 * lin(q, 0, 0.95)), dn = seg(q, on + 0.1, on + 0.42) * (1 - seg(q, day - 0.02, day + 0.3)), hu = seg(q, on - 0.02, on + 0.42) * (1 - 0.55 * seg(q, end, end + 0.5)), blink = Math.max(0, 1 - Math.abs(q - 0.62 * Math.max(0.3, on)) / 0.075), k2 = 228, hx = 520, hy = lerp(2160, 1622, hu) + 5 * hz(q, 0.5);
  const h = BH.drawHand({ x: hx, y: hy, k: k2, ang: 214 + 3 * hz(q, 0.35), pitch: 34, hand: "L", view: "palm", pose: "relax", to: "spread", u: 0.45 + 0.25 * hz(q, 0.4), skin: BH.handSkin("luca", 0.85), old: 0.9, fdir: 208 });
  const l = P("luca", { ...W.luca, y: W.luca.y - 9 * br + 24 * dn, t, age: 0.7, talk: x.talk("L23", t), idle: 0.5, blink, expr: q > end - 0.1 ? ex(q, [[0, "still"], [end - 0.1, "tender", 0.5]]) : { from: "still", to: { name: "still", open: 0.5, low: 0 }, u: dn }, look: mixV([-0.35, 0.3 - 0.2 * br], [0.02, 1], dn), pitch: 2 - 3 * br + 21 * dn, headYaw: -10 + 10 * dn, roll: 3 * dn - 1.5 * seg(q, day, end), hands: { R: { at: h.at.wrist, z: 1.0, wrist: true, pole: [1, 0.7, 0.1] } } });
  // the last thread of smoke from a wick beside him; the ember in it dies
  const fl = R.at.flames?.[0], em = 1 - lin(q, 0, 1.1), wk = fl && em > 0 ? glow(fl[0], fl[1] + 6, 34, 30, E.hot, 0.7 * em) + `<circle cx="${r1(fl[0])}" cy="${r1(fl[1] + 8)}" r="${r1(4.5 * em)}" fill="${E.hotL ?? E.hot}"/>` : "";
  return cam(lerp(1, 1.08, sm(q / (x.f1 - x.f0))), [540, 860], R.back + R.mid + wk + l.svg + (hu > 0.01 ? h.under + BH.sleeveArt({ who: "luca", from: [h.at.wrist[0] + 0.16 * k2, h.at.wrist[1] + 0.08 * k2], dir: 24, k: 0.9 * k2 }) + h.over : "") + R.front + R.light);
};

// =====================================================================================================================================
// 21 the cough
// =====================================================================================================================================
const coughHands = (o, u, c) => { const a = sm(u / 0.85), y = o.y + 26 * c, p = (dx, dy) => [o.x + dx * o.k, y + dy * o.k]; return { R: { at: mixV(p(0.46, 1.7), p(0.02, 0.4), a), z: lerp(0.8, 1.1, a), pose: "relax", aim: mixV([-0.4, 0.4, 0.4], [-0.9, -0.38, 0.15], a), palm: [0, 0, -1], to: "fist", u: 0.6 * a, view: "back", swing: 26 }, L: { at: p(-0.2, 1.52), z: 0.75, pose: "rest", aim: [0.8, -0.2, 0.3], palm: [0, 0, -1], view: "back" } }; };
SHOT[21] = (t, x) => {
  const s = x.s, C = x.marks("cough").map((m) => m - x.t0);
  if (x.framing === "A") {
    const R = CH.church("PIACOUGH", { t, smoke: 0.5 }), W = V.PIACOUGH.who.pia, c = C.reduce((a, b) => a + pulse(s, b, 0.24, 0.04), 0), u = lin(s, C[0] - 0.46, C[0] + 0.02) - 0.34 * seg(s, C[1] + 0.12, C[1] + 0.42), red = seg(s, C[1] + 0.1, C[1] + 0.2);
    const p = P("pia", { ...W, y: W.y + 26 * c, roll: 2 + 5 * c, t, pose: "cough", u, sick: 1, wet: 0, hands: coughHands(W, u, c), expr: ex(s, [[0, "asks"], [C[0] - 0.06, "coughs", 0.09], [C[1] + 0.22, "shock", 0.12]]), talk: 0.5 * pulse(s, 0.1, 0.4, 0.1), bow: 10 * c, pitch: 14 * c, look: [0.1, 0.1 + 0.6 * seg(s, C[1] + 0.2, C[1] + 0.36)] }), [mx, my] = p.at.mouth, e = [mx - 0.085 * W.k, my + 0.004 * W.k], lip = red < 0.02 ? "" : `<g opacity="${r1(red)}"><path d="M${r1(e[0] + 16)} ${r1(e[1] - 5)}Q${r1(e[0] - 6)} ${r1(e[1] - 8)} ${r1(e[0] - 9)} ${r1(e[1] + 5)}Q${r1(e[0] - 9)} ${r1(e[1] + 20)} ${r1(e[0] - 5)} ${r1(e[1] + 27)}Q${r1(e[0] + 2)} ${r1(e[1] + 16)} ${r1(e[0] + 16)} ${r1(e[1] + 5)}Z" fill="${E.cough}"/></g>`;
    return cam(lerp(1, 1.06, sm(s / (x.f1 - x.t0))), [540, 1000], R.back + R.mid + p.front + lip + p.hands + R.front + R.light, 0, 6 * c);
  }
  const q = t - x.f0, m = x.mark("red21") - x.f0, R = CH.church("PALM", { t });
  return cam(lerp(1.04, 1.16, sm(q / (x.f1 - x.f0))), V.PALM.spot, R.back + R.mid + BH.palmSpot({ u: lerp(0.12, 1, seg(q, m - 0.22, m + 0.2)), t }).svg + R.front + R.light);
};

// =====================================================================================================================================
// 23 he takes it off, she comes back
// =====================================================================================================================================
SHOT[23] = (t, x) => {
  const s = x.s;
  if (x.framing === "A") {
    const [a, b] = x.marks("open23").map((m) => m - x.t0), o = x.mark("ringOff23") - x.t0, R = CH.church("THUMB23", { t });
    // hers hold it | his lies over them, hers let go | he alone draws it off, up and to the right, and holds it there
    const lay = seg(s, a - 0.36, a + 0.04), back = seg(s, b - 0.14, b + 0.42), off = 0.42 * seg(s, o - 0.32, o + 0.02) + 0.58 * seg(s, o - 0.02, o + 0.42);
    return cam(lerp(1, 1.07, sm(s / (x.f1 - x.t0))), [600, 900], R.back + R.mid + scrim(0.3 * seg(s, o - 0.1, o + 0.4)) + BH.thumbOff({ lay, back, off, t }).svg + R.front + R.light);
  }
  if (x.framing === "B") {
    const q = t - x.f0, c = x.mark("close23") - x.f0, u = 1 - seg(q, c, c + 0.72);
    return cam(lerp(1.1, 1, sm(q / (x.f1 - x.f0))), [540, 900], tearF({ view: "CLOSE", t, u, side: 1, ring: u, smoke: 0.7 }));
  }
  const q = t - x.f0, c = x.mark("CLINK") - x.f0, u = clamp(0.715 + (q - c) / 0.62, 0, 1), hit = pulse(q, c, 0.4, 0.03), [bx, by, bw] = V.CLINK.bowl, R = CH.church("CLINK", { t }), land = V.CLINK.ringLand, h = BH.ringLet({ u, t });      // after the drop: back = the ring, front = the hand
  const w = BP.ringBowl({ x: bx, y: by, w: bw, t, rattle: hit, gap: null }), slv = (d) => BH.sleeveArt({ who: "friar", from: [bx + d * bw * 0.47, by + bw * 0.27], dir: d > 0 ? 28 : 152, k: 250 });
  return cam(lerp(1.03, 1.09, sm(q / (x.f1 - x.f0))), land, R.back + R.mid + slv(-1) + slv(1) + w.back + w.front + `<g transform="translate(${r1(26 * seg(q, c + 0.15, c + 0.7))} ${r1(-44 * seg(q, c + 0.15, c + 0.7))})">${h.front}</g>` + h.back + glow(land[0], land[1], 190, 110, E.goldS ?? E.flameL, 0.5 * hit) + R.front + R.light, 0, 5 * hit * hz(q, 13));
};

// =====================================================================================================================================
// 24 an old man of twenty
// =====================================================================================================================================
// the open smile of shot 1 on the ancient face: big teeth, the gap in the middle, the moustache short above it. p = the mouth, k = px per head height, u 0..1 = it opens
function boyMouth(p, k, u) {
  if (u < 0.02) return ""; const f = r1, w = lerp(0.45, 1, u), q = (a, b) => `${f(p[0] + a * k * w)} ${f(p[1] + (b + 0.012) * k)}`, dk = mix("#3a1220", INK, 0.2), id = BN.uid("bm"), op = `M${q(-0.135, -0.042 * u)}Q${q(-0.01, 0.012)} ${q(0.122, -0.046 * u)}C${q(0.1, 0.046 * u)} ${q(0.05, 0.096 * u)} ${q(-0.01, 0.098 * u)}C${q(-0.066, 0.096 * u)} ${q(-0.11, 0.046 * u)} ${q(-0.135, -0.042 * u)}Z`;
  const half = (g) => `<path d="M${q(-0.01, -0.068)}Q${q(g * 0.06 - 0.01, -0.09)} ${q(g * 0.145 - 0.01, -0.066 - 0.008 * u)}Q${q(g * 0.166 - 0.01, -0.042 * u - 0.018)} ${q(g * 0.125 - 0.01, -0.03 * u - 0.01)}Q${q(g * 0.05 - 0.01, -0.01)} ${q(-0.01, -0.026)}Z" fill="${mix("#dcdfe9", M.linen, 0.3)}" stroke="${INK}" stroke-width="${f(0.014 * k)}" stroke-linejoin="round"/>`;
  return `<g opacity="${f(clamp(u * 5))}"><clipPath id="${id}"><path d="${op}"/></clipPath><path d="${op}" fill="${dk}" stroke="${INK}" stroke-width="${f(0.02 * k)}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="M${q(-0.17, -0.07)}L${q(0.17, -0.07)}L${q(0.14, 0.016)}Q${q(0, 0.062)} ${q(-0.145, 0.016)}Z" fill="${mix(M.linenL ?? M.linen, "#fff6e2", 0.6)}"/><path d="M${q(-0.026, -0.05)}L${q(0.012, -0.05)}L${q(0.009, 0.08)}L${q(-0.024, 0.08)}Z" fill="${dk}"/><path d="M${q(-0.076, -0.02)}L${q(-0.074, 0.05)}M${q(0.062, -0.02)}L${q(0.06, 0.05)}" stroke="${M.linenS}" stroke-width="${f(0.008 * k)}"/><path d="M${q(-0.075, 0.1)}Q${q(0, 0.05)} ${q(0.066, 0.1)}Z" fill="${mix(M.lip ?? "#a8464a", INK, 0.1)}"/></g>${half(-1)}${half(1)}</g>`;
}
// the end of his scarf, thrown over the near shoulder. p = that shoulder, k = px per head height, u 0..1 = how much of it has swung round to us
function scarfEnd(p, k, u, t) {
  if (u < 0.02) return ""; const S = (a, b) => [p[0] + a * k * u, p[1] + b * k], sw = 0.012 * hz(t, 0.7), id = BN.uid("se"), d = path([S(0.06, -0.3), S(0.25, -0.26), S(0.33, -0.1), S(0.27 + sw, 0.2), S(0.25 + sw, 0.52), S(0.08 + sw, 0.55), S(-0.05 + sw, 0.5), S(0.0, 0.2), S(-0.04, -0.12)]), fold = (a, b, c, w, col) => `<path d="${path([S(...a), S(...b), S(...c)], false)}" fill="none" stroke="${col}" stroke-width="${r1(w * k * u)}" stroke-linecap="round"/>`;
  const fr = [-0.03, 0.03, 0.09, 0.15, 0.21].map((a) => `M${S(a + sw, 0.5).map(r1).join(" ")}L${S(a - 0.01 + 1.6 * sw, 0.66).map(r1).join(" ")}`).join("");
  return `<path d="${fr}" stroke="${INK}" stroke-width="${r1(0.05 * k)}" stroke-linecap="round"/><path d="${fr}" stroke="${M.scarf}" stroke-width="${r1(0.028 * k)}" stroke-linecap="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.scarf}" stroke="${INK}" stroke-width="${r1(0.027 * k)}" stroke-linejoin="round"/><g clip-path="url(#${id})">${fold([0.0, -0.2], [0.04, 0.15], [0.0, 0.6], 0.075, M.scarfS)}${fold([0.2, -0.26], [0.21, 0.1], [0.16, 0.6], 0.045, M.scarfS)}${fold([0.12, -0.3], [0.13, 0.05], [0.1, 0.45], 0.022, M.scarfL)}</g>`;
}
SHOT[24] = (t, x) => {
  if (x.framing === "A") {
    // four of them go into the light: every step they get smaller toward the vanishing point
    const s = t - x.f0, W = V.DOOR24.who, R = CH.church("DOOR24", { t }), step = s / 1.6, go = clamp(s / (x.f1 - x.f0)), z = lerp(1.08, 0.86 * 1.08, go), out = (p, ph = 0, a = 9) => ({ ...p, x: 548 + (p.x - 548) * z + 5 * Math.sin((step + ph) * 6.2832), y: 800 + (p.y - 800) * z + 22 * (1 - go) - a * Math.abs(Math.sin((step + ph) * 6.2832)), k: p.k * z });
    const Fr = out({ ...W.friar, x: 790 }, 0.3), Bq = out(W.bride, 0, 5), Lq = out({ ...W.luca, x: 478 }, 0, 13), nr = (q, a, c) => [q.x + a * q.k, q.y + c * q.k];
    // the friar has the bowl up on his shoulder: everybody sees the rings
    const bx = Fr.x + 0.86 * Fr.k, by = Fr.y + 0.08 * Fr.k, bw = BP.ringBowl({ x: bx, y: by, w: 1.4 * Fr.k, t }), f = P("friar", { ...Fr, t, pose: "carryBowl", step: step + 0.3, lean: -4, hands: { R: { at: [bx - 0.05 * Fr.k, by + 0.72 * Fr.k], z: -0.05, pose: "relax", aim: [0.25, -0.75, -0.2], palm: "up", pole: [1, 0.6, 0], view: "back" }, L: { at: nr(Fr, -0.62, 2.15), z: -0.1, pose: "relax", aim: [-0.1, 0.95, 0], palm: "down", over: false } } });
    const b = P("bride", { ...Bq, t, pose: "lead", step, hands: { L: { at: nr(Bq, -0.62, 1.72), z: -0.5, pose: "rest", aim: [-0.8, 0.2, -0.5], palm: "down", over: false }, R: { at: nr(Bq, 0.62, 2.72 + 0.04 * Math.cos(step * 6.2832)), z: 0.05, pose: "relax", aim: [0.05, 0.98, 0.1], palm: [-0.8, 0, -0.2] } } });
    const sw = Math.cos(step * 6.2832), sx = nr(Lq, -1.02 - 0.06 * sw, 2.06), l = P("luca", { ...Lq, t, pose: "bentWalk", step, age: 1, bow: 12, hands: { L: { at: sx, z: -0.1, pose: "grip", aim: [-0.2, 0.8, -0.3], palm: [0.9, 0, 0], pole: [-1, 0.5, 0], view: "back" }, R: { at: nr(Lq, 0.74, 1.42), z: -0.35, pose: "rest", aim: [0.8, 0.1, -0.6], palm: "down", over: false } } }), st = BP.stick({ x: sx[0] - 0.02 * Lq.k, y: sx[1] - 0.12 * Lq.k, h: 2.75 * Lq.k, ang: 4 * sw });
    const p = P("pia", { ...W.piaBack, x: 128, y: 1300, k: 300, t, pose: "behind", idle: 1 });
    return cam(lerp(1, 1.03, sm(go)), [560, 900], R.back + f.svg + bw.back + bw.front + b.svg + (st.svg ?? st) + l.svg + R.mid + p.svg + R.front + R.light);
  }
  // back of his head, profile, then all of him turns and looks at us: head first, the body after it
  const q = t - x.f0, d = x.f1 - x.f0, m = x.mark("lookBack24") - x.f0, W = V.LOOKBACK.who, R = CH.church("LOOKBACK", { t }), go = sm((q - m - 1.35) / 0.8), hy = tk(q, [[m - 0.32, 166], [m - 0.02, 88], [m + 0.3, -26]]), body = tk(q, [[m - 0.2, 184], [m + 0.46, 62]]), sml = seg(q, m + 0.3, m + 0.72), K = 440, X = lerp(420, 440, seg(q, 0, m)) + 34 * go, Y = 838 - 6 * Math.abs(Math.sin(clamp(q / m) * 3.1416)) - 8 * pulse(q, m + 0.4, 0.7, 0.2);
  const turned = 1 - seg(body, 96, 124), hx = lerp(-0.86, -0.6, 1 - seg(body, 62, 184)), hd = [X + hx * K, Y + 2.12 * K];
  const l = P("luca", { ...W.luca, x: X, y: Y, k: K, t, pose: "bentWalk", age: 1, turn: body, headYaw: hy, bow: -11, roll: lerp(4, -5, seg(q, m + 0.1, m + 0.6)), step: 0.1 + 0.05 * Math.sin(clamp(q / m) * 3.1416), look: mixV([0.5, 0.3], [-0.35, 0.12], seg(q, m - 0.1, m + 0.2)), expr: ex(q, [[0, "still"], [m + 0.3, { name: "boySmile", mo: 0.02, open: 0.66, low: 0.42, cheek: 1 }, 0.4]]),
    hands: { L: { at: hd, z: 0.8, pose: "grip", aim: [-0.1, 0.9, 0.4], palm: [0.9, 0, 0], view: "back", held: (p, k) => { const v = BP.stick({ x: p[0], y: p[1] - 0.35 * k, h: 1100, ang: 0 }); return v.svg ?? v; } }, R: { free: true } } });
  const b = P("bride", { ...W.bride, x: 850 + 70 * go, t, pose: "lead", step: q / 1.6 });
  return cam(lerp(1, 1.1, sm(q / d)), [450, 860], R.back + b.svg + l.svg + scarfEnd(l.at.shoulderL, K, turned, t) + boyMouth(l.at.mouth, K, sml) + R.mid + R.front + R.light) + scrim(seg(q, d - 0.4, d), "#ffffff");
};

export const HAS = [18, 19, 20, 21, 23, 24];
export const CAPY = {};
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
