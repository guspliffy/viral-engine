// The wife who never eats: THE FULL PICTURES OUTDOORS: lane, neighbour's room, mountain road, marsh, morning. Shots 9, 19-21, 25-35. SO (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SO from "./legend-tm-scene-out.mjs";      board: SO.draw(shot, t, x) -> the picture body (after TM.resetIds + TM.mood); the board adds defs, grade, vignette, grain, captions.
//   SO.SHOTS = the shots that are ready.   SO.stateOf(shot, t, x) -> { fn, st }: fn = framing in SO.FR, st = its plain numbers. To polish: const s = SO.stateOf(...); s.st.manX += 20; return SO.FR[s.fn](s.st).
//   x = the board's kit (needs x.cues, x.talk, x.u, x.framing). Framings: lane 9 | run 19A | step 19B | inside 20, 21A | tear 21B | road 25A | rim 25B, 26A, 26B | torn 27 | hang 28 | mouth 29 | turn 30A | slope 30B | leaves 31 | edge 32 | row 33 | one 34 | leaf 35
//   One camera transform (push) round set and people. People get one light: moonRim from the moon's side, warm rim indoors.
// Pure functions of board time: no random, no clock.
import * as TM from "./legend-tm-look.mjs";
import * as TO from "./legend-tm-outside.mjs";
import * as TI from "./legend-tm-iris.mjs";
import * as TX from "./legend-tm-props.mjs";
import * as W from "./folklore/cast/two-mouths.mjs";
import { man, kit } from "./folklore/cast/tm-man.mjs";
import { granny } from "./folklore/cast/tm-granny.mjs";
const { M, E, hash, lerp, clamp, uid, mix } = TM, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- time tools
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, t) => ease((t - a) / (b - a)), lin = (a, b, t) => clamp((t - a) / (b - a));
const keys = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return lerp(L[i - 1][1], L[i][1], ease((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
const settle = (t, a, b, amt = 0.07) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u < 1 ? ease(u) * (1 + amt * ss(0.6, 1, u)) : 1 + amt * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 3); };
const jolt = (t, t0, d = 0.35) => (t < t0 ? 0 : Math.exp(-(t - t0) / (d * 0.35)) * Math.cos((t - t0) * 42));
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
const mixE = (from, to, u) => (u <= 0 ? { expr: from } : u >= 1 ? { expr: to } : { mix: { from, to, u } });

// ---------------------------------------------------------------- picture tools
const push = (s, z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `<g transform="translate(${r1(px + dx)} ${r1(py + dy)}) scale(${Math.round(z * 1e4) / 1e4}) translate(${r1(-px)} ${r1(-py)})">${s}</g>`;
const move = (s, dx, dy, rot = 0, cx = 0, cy = 0) => `<g transform="translate(${r1(dx)} ${r1(dy)})${rot ? ` rotate(${Math.round(rot * 100) / 100} ${r1(cx)} ${r1(cy)})` : ""}">${s}</g>`;
const clipR = (x0, y0, x1, y1, s) => { const id = uid("w"); return `<clipPath id="${id}"><rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const contact = (x, y, rx, ry, op = 0.4, seed = 1) => [[1.25, 0.4], [0.86, 1]].map(([z, a]) => `<path d="${W.path(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU, w = 1 + 0.14 * (hash(seed + i * 2.3) - 0.5); return [x + Math.cos(q) * rx * z * w, y + Math.sin(q) * ry * z * w]; }), true)}" fill="${E.ink}" opacity="${r1(op * a * 10) / 10}"/>`).join("");
const all = (f) => f.back + (f.mid ?? "") + f.front + f.hands;
const MOON = (l = 1) => ({ rim: E.moonRim, light: l }), WARM = (l = 1) => ({ rim: E.rim, light: l });
// an arm that travels from the pose's own place to a target: L = { near | far: { to, u, ...hand keys } }
function reach(fn, pose, st, L) {
  const on = Object.entries(L).filter(([, q]) => q.u > 0.004); if (!on.length) return fn(pose, st);
  const rest = fn(pose, st).at, o = { ...st }; for (const [side, { to, u, ...q }] of on) o[side] = { ...(st[side] ?? {}), ...q, to: l2(xy(rest[side]), xy(to), u) };
  return fn(pose, o);
}
// a tub whose front rim edge sits at x, y
const tubAt = (x, y, o) => { const a = TX.tub({ ...o, x: 0, y: 0 }).at.rimF; return TX.tub({ ...o, x: x - a.x, y: y - a.y }); };
// one thread of burnt hair: falls, rocks, curls; its end still glows for a moment
function ash(x, y, t, t0, seed, L = 60, v = 190) {
  const s = t - t0; if (s < 0 || s > 2.6) return ""; const h = hash(seed), X = x + Math.sin(s * (2.2 + h) + seed) * 26 + (h - 0.5) * 70 * s, Y = y + v * (0.7 + 0.6 * hash(seed + 5)) * s, a = Math.sin(s * 2.6 + seed * 3) * 1.1, c = Math.cos(a), n = Math.sin(a), P = (u, w) => [X + (u * c - w * n) * L, Y + (u * n + w * c) * L], cu = 0.25 + 0.3 * h, op = clamp(s * 8) * clamp((2.6 - s) * 1.6);
  return `<g opacity="${r1(op * 10) / 10}">${W.brush([P(-0.5, 0), P(-0.2, -cu), P(0.15, cu * 0.8), P(0.45, -0.1), P(0.4, -0.35)], [0.9, 2.6, 3.4, 2.4, 0.8].map((w) => w * L / 34), seed % 3 ? E.ash : E.ashD)}${s < 0.55 ? `<circle cx="${r1(P(0.4, -0.35)[0])}" cy="${r1(P(0.4, -0.35)[1])}" r="${r1(L * 0.09 * (1 - s / 0.6))}" fill="${E.burn}"/>` : ""}</g>`;
}
const glowAt = (x, y, r, a, col = E.burn) => { if (a < 0.02) return ""; const id = uid("gl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const puff = (x, y, u, seed, k) => (u <= 0 || u >= 1 ? "" : [0, 1, 2, 3, 4].map((i) => { const s = i - 2, q = ease(Math.sqrt(u)); return `<ellipse cx="${r1(x + s * k * 0.42 * (0.5 + q))}" cy="${r1(y - (0.1 + 0.2 * hash(seed + i)) * k * q)}" rx="${r1(k * (0.14 + 0.2 * q))}" ry="${r1(k * (0.07 + 0.1 * q))}" fill="${M.pathD}" opacity="${r1((1 - u) * 5) / 10}"/>`; }).join(""));

// the strands that hold the tub: they lap over its front rim and go down inside, no loose end
const overRim = (tub, svg) => {
  if (!svg) return ""; const L = xy(tub.at.rimL), R = xy(tub.at.rimR), F = xy(tub.at.rimF), c = l2(L, R, 0.5), a = [(R[0] - L[0]) / 2 * 0.95, (R[1] - L[1]) / 2 * 0.95], b = [(F[0] - c[0]) * 0.86, (F[1] - c[1]) * 0.86], id = uid("w");
  const arc = Array.from({ length: 25 }, (_, i) => { const q = Math.PI * (1 - i / 24); return [c[0] + a[0] * Math.cos(q) + b[0] * Math.sin(q), c[1] + a[1] * Math.cos(q) + b[1] * Math.sin(q)]; });
  const pts = [[-900, 3400], [-900, -900], [arc[0][0], -900], ...arc, [arc[24][0], -900], [2400, -900], [2400, 3400]];
  return `<clipPath id="${id}"><path d="M${pts.map((p) => p.map(r1).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
};
// a buyer's hand out of the door slit: a sleeve and one mitten. hand = where the pinch is
const buyer = (x0, y0, hand, col, t, open) => {
  const R = kit.rig({ x: hand[0], y: hand[1], k: 160, t, light: -1, flip: true }), dx = x0 - hand[0], dy = y0 - hand[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], P = (a, b) => [hand[0] + u[0] * a + n[0] * b, hand[1] + u[1] * a + n[1] * b], ang = Math.atan2(-dy, dx) * 180 / Math.PI, wr = P(72, 0), W0 = R.inv(wr);
  const ink = (d, f, w = 5.5) => `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"/>`, sl = [P(104, -25), P(180, -40), P(l + 60, -46), P(l + 60, 50), P(190, 56), P(108, 32)];
  return ink(W.path([P(60, -12), P(130, -17), P(130, 17), P(60, 12)], true), R.C.skin) + kit.hand(R, R.C, W0, ang, { hand: open ? "open" : "pinch", size: 0.95 }).svg + ink(W.path(sl, true), col) + W.brush([P(122, 26), P(170, 14), P(230, 20)], [1, 5, 1], mix(col, E.ink, 0.45)) + W.brush([P(106, -24), P(112, 4), P(110, 31)], [5, 6, 5], M.collar);
};

export const FR = {};
// ================================================================ 9: he drops into the lane; behind him the iris burns a strand
FR.lane = (s) => {
  const S = TO.outside("DOORS", s.t, { door: { his: 0, hers: 0 }, flare: s.flare }), k = 160, h = xy(S.at("smoke")), e = xy(S.at("eave")), f = xy(S.at("flower"));
  const m = man("land", { x: s.manX, y: s.manY, k, t: s.t, u: s.land, drop: 0, ...MOON(1), head: { ...mixE("shock", "relief", s.calm), roll: s.nod } });
  const hair = s.out > 0.02 ? W.strand([h, [h[0] + 70, h[1] + 60], [lerp(h[0], e[0], 0.62), e[1] - 74], [e[0] - 20, e[1] - 52 - 30 * s.jerk], l2([f[0] - 8, f[1] - 18], [f[0] - 60, f[1] - 170], s.jerk)], s.t, { k: 175, w: 0.36, tip: 0.13, seed: 4, amp: 0.5 * (1 - s.burn), hold: true, len: s.out, burn: s.burn }) : "";
  const straw = Array.from({ length: 9 }, (_, i) => { const q = s.t - 17.02 - hash(i) * 0.3, y = h[1] + 60 + 900 * q * q * 0.7 + 260 * q; return q < 0 || y > 1890 ? "" : `<path d="M${r1(h[0] + 10 + (hash(i + 9) - 0.5) * 170 + q * 30 * (hash(i + 3) - 0.5))},${r1(y)}l${r1(20 * Math.cos(q * 7 + i))},${r1(20 * Math.sin(q * 7 + i))}" stroke="${M.thatch}" stroke-width="5" stroke-linecap="round"/>`; }).join("");
  const ashes = [0, 1, 2, 3].map((i) => ash(f[0] - 20 + i * 14, f[1] - 30, s.t, 18.42 + i * 0.09, i + 3, 46)).join("");
  return push(S.back + S.mid + hair + ashes + straw + contact(s.manX + 10, 1884, 118, 17, 0.42 * s.near) + puff(s.manX, 1880, s.dust, 4, k) + all(m) + S.front + S.light + glowAt(f[0], f[1], 260, 0.55 * s.flare), s.z, [600, 1000], 0, s.dy);
};
// ================================================================ 19A: out of the bare door, the hair after him
FR.run = (s) => {
  const S = TO.outside("DOORS", s.t, { door: { his: 1, hers: s.hers }, lit: { his: 0.2, hers: 1 } }), k = s.k;
  const m = man("run", { x: s.manX, y: s.manY, k, t: s.t, phase: s.phase, view: "q", ...MOON(1), head: { yaw: s.yaw, expr: "panic", look: [s.look, 0.1] } });
  // it POURS: 8 thin and 4 thick strands out of the whole height of the door, tips a hand behind his back
  const X = s.manX; let flood = "";
  for (let i = 0; i < 12; i++) {
    const thick = i > 7, q = thick ? (i - 8) / 3 : ((i * 3) % 8) / 7, h1 = hash(i + 3), y0 = 850 + 640 * q, yE = s.manY - (4.9 - 3.9 * q) * k, xE = X - (0.34 + 0.4 * h1 + (thick ? 0 : 0.25)) * k, len = clamp(s.hair * 1.3 - 0.3 * hash(i + 9)), wv = (f, a) => a * Math.sin(s.t * f + i * 1.7); if (len < 0.03) continue;
    flood += W.strand([[-120, y0 - 30], [70, y0 + wv(5, 22)], [lerp(70, xE, 0.33), lerp(y0, yE, 0.25) - 70 + wv(7, 34) + 60 * h1], [lerp(70, xE, 0.68), lerp(y0, yE, 0.72) + 46 + wv(6, 32) - 40 * h1], [xE, yE + wv(9, 14)]], s.t, { k: 190, w: thick ? 0.44 : 0.13 + 0.06 * h1, tip: thick ? 0.1 : 0.035, seed: i + 5, amp: 0.9, len });
  }
  flood = flood ? clipR(64, 300, 1200, 2000, flood) : "";
  return push(S.back + S.mid + contact(X, 1884, 120, 16, 0.4) + flood + (s.inDoor ? clipR(62, 700, 1200, 2000, all(m)) : all(m)) + S.front + S.light, s.z, [s.fx, 1100]);
};
// ================================================================ 19B: "Inside! Quick!"
FR.step = (s) => {
  const S = TO.outside("HERS", s.t, { door: { his: 0, hers: 1 }, flare: s.flare }), f = xy(S.at("flower")), k = 250, mx = s.manX, my = 2475 + s.bob;
  const m = man("rescue", { x: mx, y: my, k, t: s.t, lean: s.lean, ...MOON(1), near: { to: [mx + 1.5 * k, my - 4.15 * k], hand: "relax", ang: -14 }, head: { yaw: s.yaw, roll: s.roll, ...mixE("panic", "shock", s.shock), look: s.look } });
  const wr = [m.at.fore.near(0.2), m.at.fore.near(0.72)], g = granny("pull", { x: s.gx, y: 2235, k: 236, t: s.t, flip: true, tug: s.tug, ...WARM(1), handL: wr[0], handR: wr[1], head: { yaw: -34, expr: "alarm", talk: s.talk, look: [-0.7, s.gLook] } });
  let hair = "", ashes = ""; [[-90, 420, 0, 0, 5], [-90, 640, 0.1, 46, 8], [-90, 250, 0.18, -30, 2]].forEach(([x0, y0, d, dy, sd], i) => { const a = lin(44.35 + d, 45 + d, s.t), b = clamp((s.t - 45 - d) / 1.15); if (a > 0.03) hair += W.strand([[x0, y0], [90, y0 + 30 + 40 * Math.sin(s.t * 3 + i)], [260, lerp(y0, f[1], 0.7) - 40], [390 - 30 * i, f[1] + dy - 30], [f[0] - 60 + 20 * i, f[1] + dy]], s.t, { k: 230, w: 0.4, seed: sd, amp: 0.6 * (1 - b), hold: true, len: ease(a), burn: b }); for (let q = 0; q < 4; q++) ashes += ash(f[0] - 90 - q * 60, f[1] + dy, s.t, 45.12 + d + q * 0.13, sd * 4 + q, 62, 260); });
  return push(S.back + S.mid + clipR(-200, 0, 872, 2000, g.back) + hair + m.back + m.front + m.hands + clipR(-200, 0, 872, 2000, g.front) + g.hands + ashes + S.front + S.light + glowAt(f[0] - 60, f[1], 420, 0.6 * s.flare), s.z, [600, 900]);
};
// ================================================================ 20, 21A: her small warm room
FR.inside = (s) => {
  const S = TO.outside("INSIDE", s.t, { door: { hers: s.door }, lamp: 1 }), k = 262, mx = s.manX, my = 960 + 6.05 * k;
  const m = man("rescue", { x: mx, y: my + s.pant, k, t: s.t, pant: s.panting, lean: s.lean, ...WARM(-1), sweat: 1, head: { yaw: s.yaw, roll: s.roll, talk: s.mTalk, look: s.look, ...(s.expr) } });
  const g0 = { x: mx - 1.74 * k, y: my - 20, k: 240, t: s.t, ...WARM(-1), far: { ang: -25 }, head: { yaw: s.gYaw, roll: s.gRoll, look: s.gLook, talk: s.gTalk, ...s.gExpr } };
  const back = [m.at.back[0] + 14, m.at.back[1] - 10 + s.pat], g = granny("beside", { ...g0, handR: l2(back, m.at.fore.near(0.12), s.sleeve) });
  return push(S.back + S.mid + contact(mx - 60, 1800, 420, 40, 0.18) + g.back + all(m) + g.front + g.hands + S.front + S.light, s.z, s.at, s.dx, s.dy);
};
// ================================================================ 21B: he tears a sprig from the bunch and goes
FR.tear = (s) => {
  const S = TO.outside("HERSIN", s.t, { bunch: false }), b = S.at("bunch"), k = s.k, my = 247 + 9.15 * k;
  const base = { x: s.manX, y: my + s.bob, k, t: s.t, sprig: true, lean: s.lean, ...MOON(1), far: { hand: "relax" }, head: { yaw: 34, roll: s.roll, ...mixE("torn", "held", s.brave), look: s.look } };
  const T0 = TI.tear({ x: b.x, y: b.y, k: b.k, u: s.u, hand: [b.x, b.y], handAng: 0, t: s.t }), grip = xy(T0.at.grip);
  const m = reach(man, "rescue", base, { near: { to: s.u < 0.4 ? grip : [b.x - 30, b.y + 60], u: s.up, hand: "fist" } }), h = xy(m.at.near);
  const q = TI.tear({ x: b.x, y: b.y, k: b.k, u: s.u, hand: h, handAng: s.sprigAng, t: s.t });
  const g = granny("beside", { x: 130 + s.gx, y: 2560, k: 285, t: s.t, ...WARM(-1), handR: s.gHand, head: { yaw: 38, expr: "alarm", look: [0.7, -0.1], talk: s.talk } });
  const him = m.back + m.front + q.sprig + m.hands;
  return push(S.back + S.mid + S.light + (s.out ? clipR(-100, 0, 826, 1990, him) : him) + q.svg + all(g) + S.front, s.z, [540, 900]);
};
// ================================================================ 25A: the road, key-I4. carrier() = she, the tub, he in it (also small in 28)
function carrier({ x, y, k, t, phase, slope = 5, mouth, head, him, boxShake = 0, load = true }) {
  const lagB = -0.045 * k * Math.sin(Math.PI * (phase - 0.08)) ** 2, sway = 1.1 * Math.sin(Math.PI * phase), tk = 0.02024 * k * 1.06, tub = TX.tub({ x: x + 1.5 * k, y: y - 2.33 * k + lagB, k: tk, tilt: 0.3, ang: -9 + sway, H: 92 });
  const c = W.wife("carry", { x, y, k, t, phase, slope, mouth, head, light: -1, tub: { x: x + 1.5 * k, y: y - 3.53 * k + lagB, w: 2.68 * k, h: 2.75 * k } });
  let inTub = ""; const rf = tub.at.rimF, rl = tub.at.rimL;
  if (load) {
    const mk = 1.0 * k, bx = (px, py) => TX.box({ x: px + boxShake * 3, y: py + Math.abs(boxShake) * -3, k: mk / 24.2 * 1.15, ang: -5 + boxShake * 2, turn: -24, tilt: 0.3, lit: -1 });
    if (him) { const m = man("tub", { x: rf.x + 0.6 * k, y: rf.y - 0.46 * k, k: mk, flip: true, t, ...MOON(-1), ...him(tub) }), n = xy(m.at.near); inTub = m.back + m.front + bx(n[0] - 0.1 * mk, n[1] + 0.26 * mk).svg + m.hands; }
    else inTub = bx(rf.x - 0.1 * k, rf.y - 0.05 * k).svg;
  }
  return { svg: contact(x + 0.1 * k, y + 6, 1.1 * k, 0.1 * k, 0.4) + c.back + tub.back + inTub + tub.front + overRim(tub, c.mid) + c.front + c.hands, c, tub, rl };
}
FR.road = (s) => {
  const S = TO.outside("ROAD", s.t, { x: s.X }), f = S.at("feet");
  const C = carrier({ x: f.x, y: f.y - 6, k: 225, t: s.t, phase: s.phase, slope: 5, mouth: s.mouth, head: { expr: "sweet" }, him: (tub) => ({ shake: s.shake, near: { to: [tub.at.rimF.x + 0.12 * 225, tub.at.rimF.y - 0.5 * 225], hand: "relax", ang: -16 }, far: { to: [lerp(tub.at.rimL.x, tub.at.rimF.x, 0.42), lerp(tub.at.rimL.y, tub.at.rimF.y, 0.42) + 6], hand: "relax", ang: 40 }, head: { yaw: s.yaw, roll: s.roll, expr: "dread", look: s.look } }) });
  return push(S.back + S.mid + C.svg + S.front + S.light, s.z, [560, 900]);
};
// ================================================================ 25B, 26A, 26B: over the rim of the tub
FR.rim = (s) => {
  const S = TO.outside("RIM", s.t, { x: s.X, branch: s.branch ?? null }), k = s.k, tub = tubAt(s.tubX, s.rimY + s.bob, { k: 10.4 * k / 330, tilt: 0.24, ang: -3 + s.sway, H: 92 });
  const m = reach(man, "tub", { x: s.manX, y: s.rimY - 30 + s.bob * 0.8, k, flip: true, t: s.t, shake: s.shake, sweat: 2, ...MOON(1), far: { to: s.hand, hand: "relax", bend: s.bend ?? -1 }, ...(s.near ? { near: { to: s.near, hand: "relax" } } : {}), head: { yaw: s.yaw, roll: s.roll, pitch: s.pitch, ...s.expr, look: s.look } }, { far: { to: s.up ?? s.hand, u: s.lift ?? 0, hand: "open", bend: 1 } });
  const n = xy(m.at.near), r = s.rattle, bx = TX.box({ x: n[0] - 0.14 * k + r * 5, y: n[1] + 0.42 * k - Math.abs(r) * 6, k: k / 24.2 * 1.22, ang: -4 + r * 2.4, turn: -24, tilt: 0.32, lit: 1 });
  const hop = (i) => { const q = Math.abs(Math.sin(s.t * 23 + i * 1.7)) * Math.abs(r); return TX.coin({ x: bx.at.slot.x + (i - 1) * 0.09 * k, y: bx.at.slot.y - q * 0.13 * k - 4, k: k / 24.2 * 1.25, tilt: 0.42, ang: 12 * Math.sin(s.t * 19 + i) * r }).svg; };
  const coins = Math.abs(r) > 0.03 ? [0, 1, 2].map(hop).join("") : "";
  let her = "", herBack = ""; if (s.her) {
    const o = { k: s.herK, t: s.t, phase: s.phase, slope: 0, head: { expr: "sweet" }, mouth: s.mouth, light: -1 }, c0 = W.wife("carry", { ...o, x: 0, y: 0, mouth: { open: 0.4 } }).at.crownMouth.centre, wx = s.her[0] - xy(c0)[0], wy = s.her[1] - xy(c0)[1];
    const c = W.wife("carry", { ...o, x: wx, y: wy, tub: { x: s.tubX + 20, y: s.rimY + 230 + s.bob, w: 1270, h: 1150 } }); her = overRim(tub, c.mid) + c.front + c.hands; herBack = c.back;
  }
  return push(S.back + S.mid + herBack + tub.back + m.back + m.front + bx.svg + coins + m.hands + tub.front + her + S.front + S.light, s.z, s.at);
};
// ================================================================ 27: one hand on the branch, the other on the box
FR.torn = (s) => {
  const S = TO.outside("RIM", s.t, { x: s.X }), k = 290, tub = tubAt(s.tubX, 1470 + s.bob, { k: 9.6, tilt: 0.24, ang: -2 + s.sway, H: 92 });
  const B = TO.branch({ x: s.br[0], y: s.br[1], s: 1.6, t: s.t, flip: true }), g = xy(B.at.grab), dx = s.br[0] - g[0], dy = s.br[1] - g[1], br = move(B.svg, dx, dy), r = s.rattle;
  const bx = TX.box({ x: s.box[0] + r * 6, y: s.box[1] - Math.abs(r) * 7 + s.bob, k: 14.6, ang: -4 + r * 2.6, turn: -24, tilt: 0.32, lit: 1 }), c = [bx.at.slot.x, bx.at.slot.y];
  const lid = xy(bx.at.lid), hold = [lid[0] + lerp(64, 128, s.slip), lid[1] + lerp(12, 16, s.slip)];
  const him = (ang) => man("stretch", { x: s.neck[0], y: s.neck[1], k, flip: true, t: s.t, sweat: 2, ...MOON(1), handR: s.br, far: { to: l2(l2(hold, s.free, s.let), [s.br[0] - 560, s.br[1] + 50], s.up), bend: 1, hand: s.let > 0.02 ? "open" : "relax", side: s.let > 0.02 ? 1 : -1, ang }, head: { yaw: s.yaw, roll: s.roll, ...s.expr, look: s.look } });
  const a0 = lerp(lerp(14 - 10 * s.slip, 8, s.let), -34, s.up), fa = him(a0).at.fore.far, e0 = fa(0), e1 = fa(1), dir = Math.atan2(e1[1] - e0[1], e0[0] - e1[0]) * 180 / Math.PI, df = ((a0 - dir + 540) % 360) - 180, m = him(dir + clamp(df, -72, 72));   // the wrist never bends more than 72 deg
  const coins = Math.abs(r) > 0.05 ? [0, 1].map((i) => TX.coin({ x: c[0] + (i - 0.5) * 40, y: c[1] - 40 * Math.abs(Math.sin(s.t * 21 + i * 2)) * Math.abs(r) - 4, k: 14.6, tilt: 0.42 }).svg).join("") : "";
  return push(S.back + S.mid + br + tub.back + m.back + m.front + bx.svg + coins + m.hands + tub.front + S.front + S.light, s.z, [560, 960]);
};
// ================================================================ 28: he hangs, she walks on
FR.hang = (s) => {
  const S = TO.outside("ROAD", s.t, { x: s.X, branch: 1 }), g = S.at("grab");
  const C = carrier({ x: s.herX, y: s.herY, k: 150, t: s.t, phase: s.phase, slope: 5, mouth: s.mouth, head: { expr: "sweet" }, him: null, boxShake: s.rattle });
  const m = man("hang", { x: g.x + s.hx, y: g.y + s.hy, k: 238, flip: true, t: s.t, pull: s.pull, swing: s.swing, ...MOON(-1), head: { yaw: s.yaw, roll: s.roll, ...s.expr, look: s.look } });
  return push(S.back + S.mid + C.svg + S.front + all(m) + S.light, s.z, [600, 900]);
};
// ================================================================ 29: the mouth eats the money
FR.mouth = (s) => {
  const S = TO.outside("CLEARING", s.t, { close: 1 }), k = 720, w = W.wife("behind", { x: 540, y: 1500 + s.breath, k, t: s.t, hair: "open", light: 1, mouth: s.mouth }), c = xy(w.at.crownMouth?.centre ?? w.at.crown);
  const tub = tubAt(540, 1640, { k: 9.6, tilt: 0.2, H: 92 }), bk = 24, tx = 540 + s.boxX, ty = lerp(1720, c[1] + 0.36 * k, s.lift) + s.chewY, bx = TX.box({ x: tx, y: ty, k: bk, ang: s.boxAng, turn: 28, tilt: 0.24, bitten: s.bitten, coins: s.bitten > 0, lit: 1 });
  const hl = xy(bx.at.handL), hr = xy(bx.at.handR), sk = 300, st = (root, to, via, sd) => W.strand(W.hold({ root, at: to, k: sk, via }), s.t, { k: sk, w: 0.42, seed: sd, amp: 0.5 });
  const arms = st([-90, 1480], [hl[0] + 6, hl[1]], [lerp(90, 110, s.lift), lerp(1560, hl[1] + 190, s.lift)], 3) + st([1170, 1480], [hr[0] - 6, hr[1]], [lerp(990, 970, s.lift), lerp(1560, hr[1] + 190, s.lift)], 7);
  const falls = [-1, 1].map((q) => W.strand([[540 + q * 0.3 * k, c[1] + 0.42 * k], [540 + q * 0.39 * k, c[1] + 0.66 * k], [540 + q * 0.42 * k, 1580], [540 + q * 0.38 * k, 1760]], s.t, { k, w: 0.3, tip: 0.2, seed: 5 + q, amp: 0.25, width: (u) => 0.03 + 0.28 * ss(0, 0.5, u) })).join("");
  let coins = ""; for (let i = 0; i < 18; i++) { const t0 = 71.54 + i * 0.045 + 0.06 * hash(i), q = s.t - t0; if (q < 0) continue; const h = hash(i + 4), x0 = c[0] + (h - 0.5) * 0.62 * k, vx = (h - 0.5) * 260 + (hash(i + 7) - 0.5) * 120, y = c[1] + 0.1 * k + 60 * q - 120 * q * (1 - q) + 1150 * q * q; if (y > 1760) continue; coins += TX.coin({ x: x0 + vx * q, y, k: 21, ang: q * 420 * (h - 0.5), tilt: 0.45 + 0.5 * Math.abs(Math.sin(q * 11 + i)) }).svg; }
  let bits = ""; for (let i = 0; i < 9; i++) { const q = s.t - 71.5 - 0.02 * i, h = hash(i + 21); if (q < 0 || q > 0.9) continue; const x = c[0] + (h - 0.5) * 0.7 * k + (h - 0.5) * 900 * q, y = c[1] + 40 - 520 * q * hash(i + 2) + 1500 * q * q, a = q * 500 * (h - 0.4) * Math.PI / 180, z = 14 + 16 * hash(i + 31); bits += `<path d="M${r1(x + z * Math.cos(a))},${r1(y + z * Math.sin(a))}L${r1(x - z * 0.3 * Math.sin(a))},${r1(y + z * 0.3 * Math.cos(a))}L${r1(x - z * Math.cos(a))},${r1(y - z * Math.sin(a))}L${r1(x + z * 0.35 * Math.sin(a))},${r1(y - z * 0.35 * Math.cos(a))}Z" fill="${M.box}" stroke="${E.ink}" stroke-width="4"/>`; }
  return push(S.back + S.mid + tub.back + all(w) + falls + bx.svg + arms + bits + coins + tub.front + S.front + S.light, s.z, [c[0], c[1]], s.shakeX, 0);
};
// ================================================================ 30A: her calm face comes round
FR.turn = (s) => {
  const S = TO.outside("CLEARING", s.t, {}), tub = TX.tub({ x: 1010, y: 1890, k: 5.6, tilt: 0.24, H: 88 });
  const w = W.wife("turnBack", { x: 500, y: 2400, k: 300, t: s.t, light: 1, turn: s.turn, mouth: s.mouth, head: { smile: 2, expr: "gone", look: s.look, blink: 0 } });
  return push(S.back + S.mid + contact(1010, 1880, 380, 34, 0.4) + tub.svg + all(w) + S.front + S.light, s.z, [500, 900]);
};
// ================================================================ 30B: down the slope, the hair at his heels, the dive
FR.slope = (s) => {
  const S = TO.outside("SLOPE", s.t, { x: s.X }), k = s.k, hk = 110, w = W.wife("stand", { x: 330, y: 1392, k: hk, t: s.t, hair: "tied", light: -1, head: { smile: 2, expr: "gone", blink: 0 } });
  const a = s.rot * Math.PI / 180, hip = 3.3 * k, hy = s.manY - hip - 300 * s.dv * (1 - s.dv) + 900 * s.dv * s.dv, fx = s.manX - 330 * ease(s.dv) - Math.sin(a) * hip, fy = s.dv > 0 ? hy + Math.cos(a) * hip : s.manY;
  const m = man("run", { x: fx, y: fy, k, t: s.t, phase: s.phase, view: "q", rot: s.rot, ...MOON(-1), head: { yaw: 26, roll: s.roll, expr: "panic", look: [-0.2, 0.2] } });
  // four thick strands from behind her head: over him, at his head, round in front of his legs, low past his heels; tips a hand away
  const r0 = xy(w.at.head), hd = [m.at.head.x, m.at.head.y], bk = xy(m.at.back ?? m.at.waist), g = s.gap * k, wv = (f, a, i) => a * Math.sin(s.t * f + i * 2.1), T4 = [[hd[0] + 0.42 * g, hd[1] - 0.98 * g, 1], [hd[0] - 0.92 * g, hd[1] - 0.12 * g, 0], [s.manX + 0.95 * g, s.manY - 1.5 * g, 0], [s.manX - 1.0 * g, s.manY - 0.05 * g, 0]];
  const st = T4.map(([x, y, over], i) => { const a = [r0[0] + 30, r0[1] + 10 + 26 * i], up = [150, 40, -230, -120][i]; return W.strand([a, [a[0] + 70 + 10 * i, a[1] - 40 * (i < 2) + 90 * (i > 1) + wv(4, 14, i)], [lerp(a[0], x, 0.5), lerp(a[1], y, 0.45) - up + wv(5, 24, i)], [lerp(a[0], x, 0.82), lerp(a[1], y, 0.86) - up * 0.55 + wv(6, 18, i)], [x, y + wv(8, 9, i)]], s.t, { k: 200, w: lerp(0.4, 0.5, s.grow), tip: 0.13, seed: 3 + i * 4, amp: 0.5, len: s.reach }); });
  const thin = [0, 1, 2, 3, 4].map((i) => { const q = T4[1 + (i % 3)], a = [r0[0] + 26, r0[1] + 20 + 16 * i]; return W.strand([a, [a[0] + 80, a[1] + 50 + wv(5, 18, i)], [lerp(a[0], q[0], 0.55), lerp(a[1], q[1], 0.5) + 60 * (i - 2) + wv(4, 26, i)], [q[0] - 50 - 20 * i, q[1] + 50 * (i - 2) + wv(7, 16, i)]], s.t, { k: 200, w: 0.12, tip: 0.03, seed: 30 + i, amp: 0.9, len: s.reach }); }).join("");
  return push(S.back + S.mid + contact(330, 1394, 96, 12, 0.4) + thin + st[1] + st[3] + all(w) + (s.shadow > 0.02 ? contact(s.manX, s.manY + 4, 0.8 * k, 0.1 * k, 0.4 * s.shadow) : "") + all(m) + st[0] + st[2] + S.front + S.light, s.z, [540, 1200]);
};
// ================================================================ 31: in the leaves, every leaf burns what it touches
const WAVE = [[0, 77.28, 250, 6, 0.44], [5, 77.42, 760, 3, 0.46], [2, 77.6, 470, 9, 0.36], [7, 77.78, 900, 4, 0.42], [3, 77.98, 60, 7, 0.4], [[575, 735], 78.02, 610, 2, 0.42], [[318, 1085], 78.3, 250, 11, 0.4], [4, 78.42, 1060, 12, 0.4]];
FR.leaves = (s) => {
  const glow = Array(8).fill(0); for (const [i, t0] of WAVE) { const q = s.t - t0; if (q > 0 && !Array.isArray(i)) glow[i] = Math.max(glow[i], clamp(q * 9) * clamp(1.25 - q * 1.35)); }
  const S = TO.outside("IN", s.t, { glow, part: 1 }), f = S.at("face"); let hair = "", ashes = "", gl = "";
  WAVE.forEach(([i, t0, x0, sd, w], n) => {
    const p = Array.isArray(i) ? i : xy(S.at("tip" + i)), gw = Array.isArray(i) ? clamp((s.t - t0) * 9) * clamp(1.25 - (s.t - t0) * 1.35) : glow[i], a = lin(t0 - 0.36, t0, s.t), q = s.t - t0, b = clamp(q / 1.05); if (a < 0.03 || b >= 1) return;
    const go = (u) => [lerp(x0, p[0], u) + 46 * Math.sin(u * 5 + sd), lerp(-120, p[1], u)];
    hair += W.strand([[x0, -120], go(0.35), go(0.7), [lerp(x0, p[0], 0.9) - 30, p[1] - 70], [p[0], p[1] + 6]], s.t, { k: 250, w, tip: 0.12, seed: sd, amp: 0.7 * (1 - b), hold: true, len: ease(a), burn: b });
    for (let j = 0; j < 4; j++) ashes += ash(p[0] + (j - 1.5) * 30, lerp(p[1], -40, 0.18 * j), s.t, t0 + 0.16 + j * 0.15, n * 5 + j, 58 + 20 * hash(n + j), 330);
    gl += glowAt(p[0], p[1] - 40 * b, 210, 0.5 * gw);
  });
  const m = man("lieFlat", { x: f.x - 40, y: f.y + 0.52 * f.k, k: f.k, t: s.t, shake: s.shake, ...MOON(1), sweat: 2, head: { yaw: s.yaw, roll: s.roll, ...s.expr, look: s.look } });
  return push(S.back + S.mid + hair + gl + ashes + contact(f.x + 260, f.y + 0.56 * f.k, 640, 36, 0.42) + all(m) + S.front + S.light + glowAt(f.x, f.y - 330, 520, 0.16 * Math.max(...glow)), s.z, [520, 1100]);
};
// ================================================================ 32: "Keep it fresh, dear."
FR.edge = (s) => {
  const S = TO.outside("EDGE", s.t, {}), f = S.at("feet"), h = S.at("head"), tub = TX.tub({ x: 890, y: 1690, k: 4.6, tilt: 0.24, H: 88 });
  const w = W.wife("stand", { x: f.x, y: f.y - 20, k: 190, t: s.t, burnt: 1, bow: s.bow, light: 1, head: { expr: "sweet", smile: 0, talk: s.talk, look: s.look } });
  const m = man("overShoulder", { x: h.x - 20, y: h.y + 110 + s.duck, k: 320, t: s.t, dark: 0.45, ...MOON(1), head: { roll: s.roll } });
  return push(S.back + S.mid + contact(890, 1688, 300, 28, 0.4) + tub.svg + all(w) + S.front + all(m) + S.light, s.z, [560, 860]);
};
// 33, 34 (2 Jan 2027): SHE is on the roof, head first down the thatch: the second mouth in a mound of hair, her kimono behind it. Nobody in the street looks up; her face
// stays hidden, it belongs to the last shot. c = the middle of the mouth on the page, legs = [[x, y] x 4] where her four strands hold on, feel = the path of the one that comes down for him
// her crown mouth over time: open = [[t, v] ...], licks = [[from, to] ...]
const mouthAt = (t, open, licks, smile) => { const l = licks.find(([a, b]) => t > a && t < b); return { open: keys(t, open), smile, ...(l ? { lick: (t - l[0]) / (l[1] - l[0]) } : {}) }; };
const roofShe = (c, k, t, s) => {
  const [x, y] = c, P = (u, v) => [x + u * k, y + v * k], br = 0.02 * Math.sin(t * 2.6), w = (i, a = 0.03) => a * Math.sin(t * 2.2 + i * 1.9);
  // two white socks look out of the hem: a person lies there, not a tail
  const sock = (u, v, a) => { const q = a * Math.PI / 180, R2 = ([i, j, c]) => { const X = i * 0.34, Y = j * 0.34; return [...P(u + X * Math.cos(q) - Y * Math.sin(q), v + X * Math.sin(q) + Y * Math.cos(q)), c]; }; return W.shape([[-0.25, -0.3, 1], [0.35, -0.42], [0.9, -0.5], [1.28, -0.28], [1.34, 0.1], [1.1, 0.34], [0.5, 0.3], [-0.25, 0.26, 1]].map(R2), M.under, W.lwOf(k)) + W.brush([[1.3, -0.1], [1.05, -0.06], [0.86, -0.04]].map(R2), [0.004 * k, 0.02 * k, 0.006 * k], E.ink); };
  const bd = W.wife("beam", { x: x - 0.1 * k, y: y + 0.35 * k, k, t }), kick = 7 * Math.sin(t * 5.2);
  const body = sock(2.66, 0.1, -16 + kick) + sock(2.72, 0.27, 6 - kick) + bd.back;
  const legs = (s.legs ?? []).map((q, i) => { const r = P([-0.55, -0.3, 0.3, 0.55][i], -0.1), m = [lerp(r[0], q[0], 0.5), Math.min(r[1], q[1]) - (0.34 + 0.1 * (i % 2)) * k]; return W.strand(W.hold({ root: r, at: q, k, via: m }), t, { k, w: 0.34, tip: 0.1, seed: 11 + i, amp: 0.4 }); });
  const M0 = [[-0.98, 0.5], [-1.04, 0.05], [-0.82, -0.5 + br], [-0.4, -0.78 + br], [0.02, -0.86 + br], [0.44, -0.76 + br], [0.84, -0.46 + br], [1.02, 0.08], [0.96, 0.52], [0.7, 0.66 + w(1)], [0.42, 0.56], [0.14, 0.72 + w(2)], [-0.16, 0.58], [-0.46, 0.74 + w(3)], [-0.72, 0.6]].map(([u, v]) => P(u, v)), d = W.path(M0, true), id = uid("h");
  const sheen = [[-0.8, 0.3, -0.62, -0.3, -0.24, -0.66], [-0.5, 0.56, -0.42, 0.44, -0.3, 0.4], [0.8, 0.34, 0.64, -0.26, 0.28, -0.62], [0.5, 0.5, 0.46, 0.44, 0.36, 0.4], [-0.06, -0.8, -0.04, -0.64, -0.03, -0.5], [0.94, 0.3, 0.86, 0, 0.72, -0.2], [-0.95, 0.3, -0.9, 0, -0.76, -0.2]].map((q) => W.brush([P(q[0], q[1]), P(q[2], q[3]), P(q[4], q[5])], [0.02 * k, 0.11 * k, 0.03 * k], M.sheen)).join("");
  const mound = `<path d="${d}" fill="${M.hair}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${sheen}</g><path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${r1(W.lwOf(k))}" stroke-linejoin="round"/>`;
  const mouth = W.crownMouth({ view: "top", x, y: y - 0.08 * k, k, t, w: 1.5 * k, ...s.mouth });
  const feel = s.feel ? W.strand(s.feel, t, { k, w: 0.3, tip: 0.07, seed: 23, amp: 0.7, len: s.feelLen ?? 1, burn: s.burn ?? 0 }) : "";
  return { back: body + (legs[0] ?? "") + (legs[3] ?? ""), front: mound + (legs[1] ?? "") + (legs[2] ?? "") + feel + mouth.svg, at: mouth.at };
};
// ================================================================ 33: five doors
FR.row = (s) => {
  const S = TO.outside("ROW", s.t, { x: s.X, fresh: s.fresh, slit: s.slit }), k = 160, i = clamp(Math.round(s.phase), 0, 4), d = S.at("door" + (i + 1)), wx = 600 * s.walk - s.X + 540 - 1.2 * k, y = 1880;
  const st = { x: wx, y, k, t: s.t, phase: s.phase, walk: s.walk - 1 / 6, steps: 1.5, stride: 1.25, light: -1, head: { yaw: s.yaw, roll: s.roll, ...s.expr, look: s.look } };
  const m = reach(man, "sell", st, { far: s.palm > 0 ? { to: l2([d.x, d.y + 26], [wx + 1.12 * k, y - 4.5 * k], s.palm), u: s.palmU, hand: s.palm > 0.5 ? "cup" : "pinch" } : { to: [d.x, d.y + 26], u: s.hook, hand: "pinch" } }), h = xy(m.at.far), bk = xy(m.at.back);
  const load = TI.armful({ x: bk[0] - 0.42 * k, y: bk[1] + 0.05 * k, k: 520, ang: -20 + s.sway, hair: 0, t: s.t }), hr = xy(load.at.hairRoot ?? load.at.top), sw = 0.16 * k * Math.sin(s.t * 2.4 - 0.6);
  const nb = s.carry > 0.02 ? TI.bunch({ x: lerp(h[0], d.x, s.hook), y: lerp(h[1] - 14, d.y, s.hook), k: d.k * lerp(0.55, 1, s.carry), t: s.t }).svg : "";
  // ONE long black hair out of the flowers: it hangs on its own time and curls at its end
  const one = s.hair > 0.02 ? W.strand([hr, [hr[0] - 0.34 * k, hr[1] - 0.3 * k], [hr[0] - 0.62 * k + sw * 0.4, hr[1] + 0.5 * k], [hr[0] - 0.46 * k + sw, hr[1] + 1.5 * k], [hr[0] - 0.7 * k + sw * 1.4, hr[1] + 2.4 * k], [hr[0] - 0.42 * k + sw * 1.6, hr[1] + 2.75 * k]], s.t, { k, w: 0.075, tip: 0.02, seed: 6, amp: 0.5, len: s.hair }) : "";
  // the buyer: an arm out of the slit at the door's right edge, the coin drops into his palm
  let arm = ""; const bx = d.box; if (s.give > 0.02 && bx) { const x0 = bx[2] - 18, hp = [lerp(x0 + 30, s.palmX - s.X + 540 + 20, s.give), 1092 + 6 * Math.sin(s.t * 5)]; arm = clipR(-200, 0, bx[2] - 12, 2000, buyer(x0 + 40, 1120, hp, [M.obi, M.jacket, M.gkim, M.kim, M.irisD][i], s.t, s.coin >= 0.15) + (s.coin < 0.15 ? TX.coin({ x: hp[0] - 6, y: hp[1] + 4, k: 13, tilt: 0.6 }).svg : "")); }
  let coin = ""; if (s.coin >= 0.15 && s.coin < 1) { const u = (s.coin - 0.15) / 0.85; coin = TX.coin({ x: lerp(s.palmX - s.X + 554, h[0] + 12, u), y: lerp(1096, h[1] - 14, u * u), k: 13, ang: u * 40, tilt: 0.6 }).svg; } else if (s.inHand) coin = TX.coin({ x: h[0] + 10, y: h[1] - 12, k: 13, tilt: 0.5 }).svg;
  // she climbs along the roofs after him: her strands take a new hold on every beat; the one that comes down for his neck flinches from every fresh bunch
  const [sx, sy] = s.she, hold = [[-290, 130], [-120, 176], [140, 180], [300, 124]].map(([u, v], i) => { const q = s.phase + 0.5 + [0, 0.5, 0.25, 0.75][i], f = q - Math.floor(q), st0 = ss(0.7, 1, f); return [sx + u + 60 * (st0 - f), sy + v - 62 * Math.sin(Math.PI * st0)]; });
  const hd = xy(m.at.head), tp = [lerp(sx - 150, hd[0] - 118, s.near), lerp(780, hd[1] - 40, s.near)], feel = [[sx - 60, sy + 90], [sx - 110, sy + 190], [lerp(sx - 190, hd[0] - 260, s.near), lerp(690, hd[1] - 210, s.near)], [tp[0] - 70, tp[1] - 66 + 30 * s.near], tp];
  const she = roofShe(s.she, 200, s.t, { legs: hold, mouth: s.mouth, feel });
  return push(S.back + S.mid + she.back + she.front + contact(wx, y + 4, 130, 16, 0.32) + load.svg + one + arm + m.back + m.front + nb + m.hands + coin + S.front + S.light, s.z, [500, 1000]);
};
// ================================================================ 34: "And yours?" "One is enough."
FR.one = (s) => {
  const S = TO.outside("DOORS", s.t, { door: { his: 0, hers: 1 }, lit: { his: 0, hers: 0.3 }, hisLeaf: s.hung ? { age: 0, curl: 0, fall: 0 } : null }), n = S.at("hisNail"), k = 166, mx = 432, my = 1822;
  const m = reach(man, "leaf", { x: mx, y: my, k, t: s.t, flip: true, light: 1, pat: s.pat, head: { yaw: s.yaw, roll: s.roll, talk: s.mTalk, ...s.expr, look: s.look } }, { far: { to: l2(l2(s.show, [n.x + 6, n.y + 8], s.up), [mx - 0.95 * k, my - 3.75 * k], s.down), u: 1, hand: s.down > 0.3 ? "relax" : "pinch" } }), h = xy(m.at.far);
  const leaf = s.hung ? "" : TI.single({ x: h[0], y: h[1] - 4, k: n.k, age: 0, curl: 0, held: true, ang: lerp(s.leafAng, 180, s.up), t: s.t }).svg;
  const g = granny("folded", { x: 846, y: 1800, k: 152, t: s.t, flip: true, light: -1, head: { yaw: -36, roll: s.gRoll, ...s.gExpr, look: s.gLook, talk: s.gTalk } });
  // she lies over his own door now: a strand tastes the one leaf, burns itself a little, draws back; she can wait
  const [sx, sy] = s.she, hold = [[-250, 150], [-110, 190], [150, 186], [290, 140]].map(([u, v], i) => [sx + u + 4 * Math.sin(s.t * 1.7 + i), sy + v]), away = [n.x - 190, n.y - 40], tp = l2(away, [n.x - 16, n.y + 84], s.taste), feel = [[sx - 90, sy + 90], [sx - 170, sy + 170], [lerp(away[0] - 50, n.x - 190, s.taste), lerp(n.y - 120, n.y - 30, s.taste)], [tp[0] - 70, tp[1] - 20], tp];
  const she = roofShe(s.she, 200, s.t, { legs: hold, mouth: s.mouth, feel, burn: s.burn });
  return push(S.back + S.mid + she.back + she.front + contact(846, 1804, 130, 16, 0.32) + all(g) + contact(mx, my + 4, 130, 16, 0.32) + m.back + m.front + leaf + m.hands + S.front + S.light, s.z, s.at);
};
// ================================================================ 35: the leaf lets go
FR.leaf = (s) => { const S = TO.outside("DOORS", s.t, { door: { his: 0, hers: 0 }, lit: { his: 0.85, hers: 0.3 }, hisLeaf: { age: s.age, curl: s.curl, fall: s.fall }, over: { s: s.z, x: 49, y: s.y } }); return S.back + S.mid + (s.down > 0.02 ? [[250, 0.2, 0.82], [330, 0.34, 1], [452, 0.16, 0.66], [590, 0.3, 0.9], [668, 0.18, 0.74], [800, 0.24, 0.6]].map(([x, wd, l], i) => W.strand([[x, -80], [x + 34 * Math.sin(i * 2.1), 260], [x - 46 * Math.cos(i * 1.7), 620], [x + 58 * Math.sin(i * 1.3 + 1), 960], [x + 20, 1240], [x + 92 * (i % 2 ? 1 : -1), 1360]], s.t, { k: 330, w: wd, tip: 0.03, seed: 5 + 3 * i, amp: 0.8, len: clamp(s.down * l) })).join("") : "") + S.front + S.light; };

// ---------------------------------------------------------------- time -> state
const march = (t) => (t - 59.5) / 0.6;
export function stateOf(shot, t, x) {
  const c = x.cues, talk = (id) => x.talk(id, t), A = x.framing, z = 1 + 0.04 * ease(x.u);
  if (shot === 9) {
    const v = clamp((t - 17) / 0.5), land = t < 17.5 ? 0.16 * v : 0.16 + (t - 17.5) / 1.7;
    return { fn: "lane", st: { t, z, dy: 7 * jolt(t, 17.5), manX: 420, manY: 1880 - 1080 * (1 - Math.pow(v, 1.7)), land, near: ss(0.5, 1, v), dust: lin(17.5, 18.05, t), calm: ss(17.95, 18.3, t), nod: 3, out: keys(t, [[17.55, 0], [18.28, 1], [18.62, 1], [19.0, 0.52]]), jerk: settle(t, 18.36, 18.56, 0.12), burn: 0.62 * lin(18.3, 19.1, t), flare: ss(18.26, 18.36, t) * (1 - ss(18.5, 19.1, t)) } };
  }
  if (shot === 19 && A !== "B") {
    const u = lin(42.85, 43.8, t), a = lin(42.6, 42.85, t), dist = 30 * a + (u <= 0 ? 0 : 720 * (0.12 * ease(u) + 0.88 * u)), k = lerp(146, 164, ss(42.6, 43.05, t));
    return { fn: "run", st: { t, z: 1 + 0.05 * ease(x.u), fx: lerp(400, 700, ease(x.u)), k, manX: 190 + dist, manY: lerp(1800, 1882, ss(42.6, 43.0, t)), phase: 0.1 + (dist + 60 * a) / (0.62 * 6.9 * 164), inDoor: t < 42.95, yaw: 38 - 8 * ss(43.2, 43.5, t), look: keys(t, [[42.9, 0.6], [43.15, -0.8], [43.4, -0.6], [43.55, 0.7]]), hair: ss(42.62, 43.25, t), hers: ss(43.3, 43.65, t) } };
  }
  if (shot === 19) {
    const p = 0.45 * settle(t, 43.86, 44.25, 0.12) + 0.55 * settle(t, 44.66, 45.15, 0.08), tug = 0.35 + 0.65 * Math.max(ss(43.82, 43.98, t) * (1 - ss(44.15, 44.5, t)), ss(44.6, 44.78, t) * (1 - ss(45.1, 45.5, t)));
    return { fn: "step", st: { t, z: 1.03 + 0.04 * ease((t - 43.8) / 2.1), manX: lerp(-10, 200, p), gx: lerp(690, 768, p), bob: -16 * Math.abs(Math.sin(p * 9.4)), lean: 4 + 6 * tug, tug, roll: 3 - 5 * tug, yaw: keys(t, [[43.9, 30], [44.3, 38], [45.02, 38], [45.2, 16]]), look: [keys(t, [[44.3, 0.7], [44.95, 0.7], [45.08, -0.3]]), keys(t, [[44.95, 0], [45.08, -0.9]])], shock: ss(45.02, 45.2, t), talk: talk("L16"), gLook: keys(t, [[44.95, 0], [45.12, -0.8]]), flare: ss(44.96, 45.08, t) * (1 - ss(45.4, 45.95, t)) } };
  }
  if (shot === 20 || (shot === 21 && A !== "B")) {
    const L = shot === 20, iris = ss(47.3, 47.5, t) * (1 - ss(47.95, 48.15, t)), fall = ss(48.42, 48.75, t), cry = ss(49.2, 49.36, t), hers = ss(50.2, 50.34, t);
    const expr = t < 47.9 ? mixE("panic", "relief", ss(46.5, 47.0, t)) : t < 49.1 ? mixE("relief", "wantCry", fall) : mixE("wantCry", "panic", cry);
    return { fn: "inside", st: { t, z: L ? 1 + 0.04 * ease(x.u) : 1.24 + 0.05 * ease((t - 49.2) / 1.8), at: L ? [560, 960] : [600, 860], dx: 0, dy: L ? 0 : 60, door: 1 - ss(45.95, 46.4, t), manX: 640 + 14 * cry - 8 * hers, pant: 5 * Math.sin(t * 9) * (1 - ss(46.4, 47.4, t)), panting: 1 + 2 * (1 - ss(46.4, 47.4, t)) + cry, lean: 2 + 4 * fall - 5 * cry,
      yaw: keys(t, [[46.0, 38], [46.3, 14], [47.35, 14], [47.6, -6], [48.05, 20], [48.3, 34], [49.2, 34], [49.4, 10], [50.25, 10], [50.45, -14]]), roll: keys(t, [[47.4, 2], [47.6, -8], [48.05, 0], [48.35, 12], [49.2, 12], [49.38, -4]]),
      look: [keys(t, [[45.95, 0.6], [46.1, -0.6], [47.25, -0.6], [47.4, -0.3], [48.05, 0.2], [48.2, 0.4], [49.25, 0.4], [49.35, 0.1], [50.22, 0.1], [50.32, -0.9]]), keys(t, [[47.25, 0], [47.4, -0.9], [48.0, -0.8], [48.2, 0.95], [49.22, 0.95], [49.34, -0.1]])], expr, mTalk: talk("L18"),
      gYaw: keys(t, [[45.9, 10], [46.3, 38], [47.3, 38], [47.55, 12], [47.95, 38]]), gRoll: keys(t, [[47.35, 0], [47.6, -9], [47.95, 0], [50.2, 0], [50.4, 6]]), gLook: [keys(t, [[45.9, -0.5], [46.2, 0.5]]), keys(t, [[47.25, -0.1], [47.45, -0.9], [47.85, -0.2], [48.5, -0.2], [48.65, 0.6]])], gTalk: Math.max(talk("L17"), talk("L19")), gExpr: t < 49 ? mixE("alarm", "warm", ss(46.2, 46.6, t)) : mixE("warm", "angry", ss(50.0, 50.25, t)), pat: 9 * Math.max(0, Math.sin((t - 48.15) * 9)) * ss(48.15, 48.25, t) * (1 - ss(48.7, 48.85, t)), sleeve: ss(49.75, 50.2, t) } };
  }
  if (shot === 21) {
    const go = ss(51.55, 52.55, t), far = ss(51.5, 52.15, t), u = keys(t, [[51.0, 0.1], [51.17, 0.35], [51.24, 0.42], [51.5, 1]]);
    return { fn: "tear", st: { t, z: 1 + 0.04 * ease((t - 51) / 1.4), u, up: 1 - ss(51.26, 51.62, t), k: lerp(232, 158, far), manX: lerp(372, 780, go), out: t > 51.75, bob: -12 * Math.abs(Math.sin(go * 7.5)), lean: 3 + 5 * go, roll: keys(t, [[51.2, -8], [51.45, 3]]), brave: ss(51.35, 51.6, t), look: [0.6, keys(t, [[51.2, -0.9], [51.4, -0.1]])], sprigAng: keys(t, [[51.2, 0], [51.6, 24]]), gx: 26 * ss(51.6, 51.95, t), gHand: l2([420, 1560], [560, 1270], settle(t, 51.55, 51.9, 0.08)), talk: 0 } };
  }
  if (shot === 25 && A !== "B") {
    const ph = march(t), sg = talk("L21"); return { fn: "road", st: { t, z, X: ph * 2 * W.STRIDE * 225, phase: ph, mouth: { open: 0.34 + 0.5 * sg, talk: sg }, shake: 0.4, yaw: keys(t, [[60.1, -40], [60.4, -50], [61.2, -50], [61.5, -42]]), roll: 5 + 5 * sg, look: [-0.95, 0.55] } };
  }
  if (shot === 25 || shot === 26) {
    const ph = march(t), sg = talk("L21"), B = shot === 26 && A === "B", bob = -15 * Math.sin(Math.PI * ph) ** 2, sway = 1.1 * Math.sin(Math.PI * ph);
    if (B) { const v = lin(65.2, 66.7, t); return { fn: "rim", st: { t, X: ph * 400, branch: ease(0.12 + 0.88 * v), z: 1 + 0.05 * v, at: [600, 900], k: 370, tubX: 560, rimY: 1560, bob, sway, manX: 610, bend: 1, shake: 0.5 * (1 - v), hand: [330, 1530], yaw: keys(t, [[65.25, -34], [65.5, -40], [66.2, -20], [66.6, 0]]), roll: keys(t, [[65.25, 0], [65.55, 13], [66.2, 6], [66.6, -4]]), pitch: keys(t, [[65.2, 0], [65.5, -20]]), look: [keys(t, [[65.2, -0.2], [65.36, -0.8], [66.0, -0.5], [66.6, 0.1]]), keys(t, [[65.2, 0.4], [65.36, -0.95]])], expr: mixE("dread", "shock", ss(65.7, 66.0, t)), rattle: 0.35 * jolt(t, 65.2, 0.6), up: [330, 780], lift: 0.85 * ss(65.95, 66.7, t) } }; }
    const s26 = shot === 26, rt = s26 ? Math.sin(t * 41) * (0.55 + 0.45 * Math.sin(t * 5.3)) * ss(63.1, 63.3, t) : 0, turn = s26 ? settle(t, 64.55, 64.95, 0.08) : 0;
    return { fn: "rim", st: { t, X: ph * 400, z: s26 ? 1.03 + 0.05 * ease((t - 63.1) / 2.1) : 1 + 0.03 * ease((t - 61.9) / 1.2), at: [500, 1050], k: 330, tubX: 770, rimY: 1470, bob, sway, manX: 740, shake: s26 ? 1 : 0.5, hand: [960, 1440], yaw: -38, roll: s26 ? keys(t, [[63.4, 4], [63.7, -8], [64.5, -8], [64.75, 7]]) : 6 + 2 * sway, pitch: 0,
      look: s26 ? [keys(t, [[63.2, -0.9], [63.4, -0.6], [64.5, -0.6], [64.62, -1]]), keys(t, [[63.2, -0.1], [63.4, 0.95], [64.5, 0.95], [64.62, -0.1]])] : [-1, -0.1], expr: s26 ? mixE("dread", "held", ss(64.6, 64.8, t)) : { expr: "held" }, rattle: rt, her: [292, 900], herK: 380, phase: ph, near: [628, 1352 + bob], mouth: s26 ? { open: 0.16 + 0.12 * turn, smile: turn, tilt: 12 * turn } : { open: 0.32 + 0.55 * sg, talk: sg } } };
  }
  if (shot === 27) {
    const ph = march(t), p = ss(66.75, 68.5, t), let1 = ss(68.5, 69.2, t), away = Math.max(0, t - 68.5), slip = keys(t, [[67.6, 0], [67.72, 0.25], [67.95, 0.25], [68.05, 0.55], [68.3, 0.6], [68.46, 1]]), bob = -13 * Math.sin(Math.PI * ph) ** 2, tl = -230 * p - 330 * ss(0, 0.9, away) , neck = [lerp(528, 590, p) + 50 * let1, lerp(985, 965, p) - 40 * let1];
    const br = [lerp(885, 945, p) - 70 * let1, 520 - 10 * p], box = [392 + tl * 0.62, 1440];
    return { fn: "torn", st: { t, z: 1 + 0.04 * ease(x.u), X: ph * 400, tubX: 620 + tl * 0.55, bob, sway: Math.sin(Math.PI * ph), br, box, neck, rattle: (0.35 + 0.65 * let1) * Math.sin(t * 41) * (0.5 + 0.5 * Math.sin(t * 6.1)), slip, let: settle(t, 68.5, 68.82, 0.06), up: 0.94 * ss(68.84, 69.3, t), free: [290, 1010], yaw: keys(t, [[66.8, 20], [67.1, 24], [67.5, -26], [67.95, -26], [68.15, 18], [68.4, 10], [68.6, -28]]), roll: keys(t, [[66.8, -5], [67.5, 7], [67.95, 7], [68.15, -5], [68.6, 8]]), look: [keys(t, [[67.0, 0.8], [67.3, -0.8], [67.85, -0.8], [68.0, 0.8], [68.35, 0.8], [68.5, -0.9]]), keys(t, [[67.0, -0.9], [67.3, 0.9], [67.85, 0.9], [68.0, -0.8], [68.35, -0.8], [68.5, 0.9]])], expr: mixE("torn", "wantCry", ss(68.52, 68.75, t)) } };
  }
  if (shot === 28) {
    const ph = march(t), sg = x.talk("L21", t) || (t > 69.7 && t < 70.2 ? 0.55 + 0.35 * Math.cos((t - 69.7) * 25) : 0), d = (t - 69.3) / 0.6 * 2 * W.STRIDE * 150;
    return { fn: "hang", st: { t, z, X: 1180, herX: 480 - d, herY: 1716 - d * 0.085, phase: ph, mouth: { open: 0.3 + 0.5 * sg, talk: sg }, rattle: 0.5 * Math.sin(t * 41), hx: 215, hy: 6, pull: 0.55 + 0.45 * settle(t, 69.35, 69.7, 0.12), swing: 7 * Math.exp(-(t - 69.3) * 0.9) * Math.cos((t - 69.3) * 5.2), yaw: keys(t, [[69.4, -20], [69.75, -46]]), roll: keys(t, [[69.4, 0], [69.8, -9]]), look: [keys(t, [[69.35, -0.2], [69.5, -0.8]]), keys(t, [[69.35, -0.4], [69.5, 0.8]])], expr: mixE("shock", "wantCry", ss(69.9, 70.3, t)) } };
  }
  if (shot === 29) {
    const ch = t > 71.62 && t < 72.1 ? ((t - 71.62) / 0.16) % 1 : 0, lk = t > c.lick[2][0] && t < c.lick[2][1] ? (t - 72.1) / 0.4 : 0, sg = talk("L23"), dn = ss(73.0, 73.6, t);
    const open = keys(t, [[70.9, 0.45], [71.38, 1], [71.46, 1], [71.53, 0.3], [71.62, 0.12], [72.05, 0.12], [72.12, 0.3], [72.5, 0.24], [72.62, 0.08]]);
    return { fn: "mouth", st: { t, z: 1 + 0.05 * ease((t - 70.9) / 1.2) + 0.03 * ease((t - 72.5) / 1.6), shakeX: 9 * jolt(t, 71.5), breath: 4 * Math.sin(t * 2.4), lift: ease(lin(70.86, 71.42, t)) * (1 - 0.94 * ss(71.66, 72.05, t)), boxX: 0, boxAng: keys(t, [[70.9, -6], [71.4, 5], [71.7, -4], [72.05, 3]]), chewY: 8 * jolt(t, 71.5), bitten: lin(71.48, 71.64, t), mouth: { open: open + 0.4 * sg, ...(ch ? { chew: ch } : {}), ...(lk ? { lick: lk } : {}), talk: sg, bite: ss(71.44, 71.52, t) * (1 - ss(71.6, 71.68, t)), smile: -dn, wet: ss(72.2, 72.5, t) } } };
  }
  if (shot === 30 && A !== "B") return { fn: "turn", st: { t, z: 1 + 0.05 * ease((t - 74.4) / 1.1), turn: ease(lin(74.5, 75.2, t)), look: [keys(t, [[74.9, -0.6], [75.25, 0]]), 0], mouth: { open: 0.04, smile: -0.8 } } };
  if (shot === 30) {
    const v = lin(75.5, 76.7, t), dv = lin(76.45, 76.96, t), k = lerp(158, 236, Math.pow(v, 1.25)) + 14 * dv, y0 = lerp(1430, 1800, Math.pow(v, 1.25));
    return { fn: "slope", st: { t, z: 1 + 0.04 * v, X: (t - 75.5) * 520, manX: lerp(700, 600, v) + 26 * Math.sin(v * 5) * (1 - v), manY: y0, dv, k, phase: (t - 75.5) / 0.58 * (1 - 0.1 * dv), rot: 78 * ease(dv), roll: 4, grow: v, gap: 1, reach: lerp(0.8, 1, ss(75.5, 75.8, t)), shadow: 1 - dv } };
  }
  if (shot === 31) return { fn: "leaves", st: { t, z: 1 + 0.05 * ease(x.u), shake: 1 - 0.8 * ss(78.2, 78.7, t), yaw: keys(t, [[77.2, -20], [77.4, -8], [77.7, 16], [78.1, 16], [78.35, -14]]), roll: keys(t, [[77.2, 0], [77.5, -6], [78.0, 5], [78.4, -3]]), look: [keys(t, [[77.1, -0.4], [77.25, -0.6], [77.42, 0.6], [77.95, 0.7], [78.1, -0.7], [78.5, -0.2]]), -0.95], expr: mixE("dread", "relief", ss(78.35, 78.7, t) * 0.8) } };
  if (shot === 32) return { fn: "edge", st: { t, z: 1 + 0.035 * ease((t - 79) / 1.6), bow: 0.8 * settle(t, 79.62, 80.05, 0.04) * (1 - ss(80.3, 80.75, t)), talk: talk("L24"), look: [-0.55, 0.5], duck: 26 * ss(79.55, 79.8, t) + 2.5 * Math.sin(t * 7), roll: keys(t, [[79.5, 0], [79.8, -4]]) } };
  if (shot === 33) {
    const p = t - 81.33, i = Math.round(p), f = p - i, w = (a, b2) => ss(a, b2, f), fresh = [0, 1, 2, 3, 4].map((n) => (p < n - 0.14 ? 0 : p < n + 0.02 ? 0.49 * ss(n - 0.14, n + 0.02, p) : 1)), fr = ((p % 1) + 1) % 1;
    // he stands (both feet down) from .88 to 1.38 of a beat, then patters to the next door; the camera follows the mean of it
    const gw = (q) => { const n = Math.floor(q), v = q - n; return Math.min(4, n + ss(0.4, 0.88, v)); }; let mean = 0; for (let j = -4; j <= 4; j++) mean += gw(p + j * 0.1) / 9;
    const X = 600 * mean, walk = gw(p), slit = [0, 1, 2, 3, 4].map((n) => 0.17 * ss(n + 0.04, n + 0.16, p) * (1 - ss(n + 0.46, n + 0.6, p)));
    return { fn: "row", st: { t, z: 1.02, X: Math.max(-70, X), phase: p, fresh, hook: Math.max(0, Math.min(w(-0.2, -0.04), 1 - w(0.05, 0.24))), carry: f > 0.02 || (f < -0.3 && i > 0) ? 0 : i > 4 ? 0 : ss(-0.3, -0.06, f), walk, slit, give: i <= 4 ? ss(0.1, 0.24, f) * (1 - ss(0.36, 0.48, f)) : 0, palm: i <= 4 ? w(0.05, 0.24) : 0, palmU: 1 - w(0.44, 0.6), palmX: 600 * walk - 1.2 * 160 + 1.12 * 160, coin: i <= 4 && i >= 0 ? lin(0.26, 0.38, fr) : 0, inHand: fr >= 0.38 && fr < 0.63, sway: 3 * Math.sin(TAU * p), hair: ss(83.2, 84.6, t), she: [318 + 9 * Math.sin(TAU * p), 424 + 7 * Math.sin(TAU * 2 * p)], near: fr < 0.5 ? ss(0.12, 0.5, fr) : 1 - settle(fr, 0.84, 0.95, 0.1), mouth: mouthAt(t, [[81.2, 0.3], [81.9, 0.5], [84.3, 0.42], [84.75, 0.2]], [[84.95, 85.5]], 0.5), yaw: 38, roll: -3 * Math.cos(TAU * p), look: [0.6, -0.7 * Math.cos(TAU * fr)], expr: { expr: "greedy" } } };
  }
  if (shot === 34) {
    const to = ss(86.72, 87.0, t), hung = t >= 87.06, down = ss(87.12, 87.66, t);
    return { fn: "one", st: { t, she: [430, 384 + 5 * Math.sin(t * 2.4)], taste: ss(87.2, 87.72, t) * (1 - settle(t, 87.84, 88.0, 0.1)), burn: 0.3 * lin(87.8, 88.6, t), mouth: mouthAt(t, [[86, 0.2], [86.9, 0.3], [87.7, 0.45], [87.9, 0.1], [88.15, 0.1], [88.5, 0.5]], [], 0.9), z: 1.05 + 0.06 * ease(x.u), at: [480, 860], hung, show: [300, 1010], up: to, down, leafAng: 172 + 6 * Math.sin(t * 5), pat: ss(87.6, 87.75, t) * (1 - ss(88.45, 88.6, t)), yaw: keys(t, [[86.05, 6], [86.3, 26], [86.62, 26], [86.88, -36], [87.1, -36], [87.36, 28]]), roll: keys(t, [[86.62, 3], [86.9, 9], [87.1, 9], [87.4, 2]]), look: [keys(t, [[86.55, 0.8], [86.72, -0.7], [87.08, -0.7], [87.22, 0.8]]), keys(t, [[86.55, 0], [86.72, -0.9], [87.08, -0.9], [87.22, 0]])], mTalk: talk("L27"), expr: { expr: "proud" }, gTalk: talk("L26"), gRoll: keys(t, [[86.15, 0], [86.45, -6], [87.1, -4], [87.5, 0], [88.1, 0], [88.4, 7]]), gLook: [-0.7, keys(t, [[86.9, 0], [87.05, -0.7], [87.4, -0.1]])], gExpr: mixE("doubt", "angry", ss(88.0, 88.3, t) * 0.6) } };
  }
  if (shot === 35) return { fn: "leaf", st: { t, z: 2.2, y: keys(t, [[89.28, 558], [90.05, 1890]]), age: 1, curl: 0.02 + 0.2 * settle(t, 88.9, 89.2, 0.08), fall: lin(c.leafFall[0], c.leafFall[1], t), down: lin(89.45, 90.5, t) ** 0.8 } };
  return null;
}
export const SHOTS = [9, 19, 20, 21, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];
export function draw(shot, t, x) { const s = stateOf(shot, t, x); return FR[s.fn](s.st); }
