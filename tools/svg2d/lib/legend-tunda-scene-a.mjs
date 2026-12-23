// La Tunda: THE FILM, shots 1-9 and 13-16 (composer SA, 22 Dec 2026). board.mjs calls draw(shot, t, x) -> svg of the whole picture without grade / vignette / grain / captions.
// t = board seconds; x = { t0, t1, u, cues, talk(id, t), word(id, n), mood }. No time is typed: everything hangs on x.t0, x.cues, x.word.
// CAPTION y wishes: CAP_WISH.      comb(cam, t, x, o) = the group of 14, 15 (Nilo between her knees, comb over his curls): { svgs back to front }.
import * as TL from "./legend-tunda-look.mjs";
import * as SC from "./legend-tunda-scene.mjs";
import * as MG from "./legend-tunda-mangrove.mjs";
import * as HD from "./folklore/cast/tunda-hands.mjs";
import { turnAt } from "./folklore/cast/tunda-leg.mjs";
import { crab } from "./folklore/cast/tunda-family.mjs";
const { C, E, lerp, clamp, mix } = TL, F = 1 / 30, D = Math.PI / 180, { sm, lin, pulse, track, drift } = SC;
export const SHOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15, 16];
export const CAP_WISH = { 2: 1180, 3: 225, 5: 380, 8: 1180, 14: 330, 15: 230, 16: 380 };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const settle = (t, t0, a, f = 7) => (t < t0 ? 0 : a * Math.sin((t - t0) * 30 / f * Math.PI) * Math.exp(-(t - t0) * 30 / f * 0.9));          // one small give and back
const quiet = (fn) => { const g = globalThis, n = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"], a = n.map((q) => g[q]); n.forEach((q) => { g[q] = null; }); try { return fn(); } finally { n.forEach((q, i) => { g[q] = a[i]; }); } };      // a trial drawing: only its points are read
const SHOTF = {};
export const draw = (shot, t, x) => SHOTF[shot](t, x);
// an arm of hers that comes in from outside the picture: limb() with her sleeve, drawn over people
const herArm = (o) => HD.limb({ size: "woman", skin: TL.person(C.mama), sleeve: HD.SLEEVES.blouse(TL.person(C.blouse)), l: [4, 4], owner: "tunda", ...o });
const held = (L, sh) => L.arm + L.under + (sh ? HD.shrimp({ x: L.at.grip[0], y: L.at.grip[1], ...sh }).svg : "") + L.over;

// ---------------------------------------------------------------- 1 frame 0: the leg
SHOTF[1] = (t, x) => {
  const cam = SC.cam("DOWN", { push: drift(x.u, 1, 1.05) * (1 + 0.27 * sm(t, x.t0 + 1.36, 6)), at: [600, 1330] }), f = (t - x.cues.leg_turn) * 30, tw = turnAt(f), T0 = x.cues.leg_turn;
  const fl = (d) => 6 * pulse(t, T0 + d * F, 3, 5, 10), toe = Math.max(pulse(t, x.t0 + 2 * F, 5, 4, 7), 0.6 * pulse(t, x.t0 + 1.45, 5, 3, 7));
  return SC.stage("DOWN", t, { cam, people: [SC.leg(cam, { t, turn: tw.turn, stir: Math.max(0.12, tw.stir), toe, flinch: [fl(2), fl(4)] })] });
};

// ---------------------------------------------------------------- 2 the hand in his hair
SHOTF[2] = (t, x) => {
  const g0 = x.cues.glide, H = x.cues.hand_on_hair, gu = lin(t, g0, 21), e = gu * gu * (3 - 2 * gu), cam = SC.cam("UP", { push: gu < 1 ? Math.pow(1.85, 1 - e) : drift(clamp((t - g0 - 0.7) / (x.t1 - g0 - 0.7)), 1, 1.035), at: gu < 1 ? [870, 1450] : [330, 720], dx: 260 * (1 - e), dy: 170 * (1 - e) });      // starts tight on the same leg shot 1 ends on
  const out = lin(t, H - 14 * F, 14), oe = 1 - Math.pow(1 - out, 1.25), dip = settle(t, H, 5, 8), near = drift(clamp((t - g0 - 0.6) / 1.9), 0.18, 0.6);
  const nil = { tilt: -14 + dip * 0.5, dy: dip * 0.8, lookAt: (q) => track(q, [470, 740], [H + 4 * F, [230, 380], 5, 0.06]), follow: 0.3, head: { expr: "wonder", talk: 0.22 * sm(t, x.word("L02", 0) + 0.2, 12) } };
  const grp = SC.feedGroup(cam, { t, near, hair: oe, stroke: t < H ? 0 : 0.5 - 0.5 * Math.cos((t - H) * 30 / 34 * 2 * Math.PI), sway: SC.glideSway(gu) + 0.3 * settle(t, H, 1), nilo: nil, tunda: { blink: 0, head: { expr: "loving", talk: x.talk("L02", t) }, nod: 2 * pulse(t, H, 8, 8, 10) } });
  return SC.stage("UP", t, { cam, people: [grp] });
};

// ---------------------------------------------------------------- 3 the prints walk towards him
const TRAIL3 = [[742, 1800, 226, "star", 2], [566, 1682, 198, "foot", -4], [716, 1570, 176, "star", 0], [566, 1486, 156, "foot", -3], [694, 1404, 140, "star", 4]];      // past his heels and up to her: foot, star, foot, star; each step towards us adds one
SHOTF[3] = (t, x) => {
  const [s1, s2] = x.cues.step3, cam = SC.cam("PRINTS", { push: drift(x.u, 1, 1.04), at: [600, 800] }), st = (s) => sm(t, s - 7 * F, 14), lift = (s) => Math.sin(Math.PI * lin(t, s - 11 * F, 11)), hop = (s) => Math.sin(Math.PI * lin(t, s + 5 * F, 9)), land = (s) => pulse(t, s, 2, 1, 9);      // the whisk leg swings and lands on the TOCK, the body rolls over it, the bare foot follows
  const a = st(s1), b = st(s2), adv = a + b, X = 700 - 46 * adv, y = 1150 + 62 * adv, k = 116 + 12 * adv, up = 13 * (lift(s1) + lift(s2)) + 7 * (hop(s1) + hop(s2)) - 13 * (land(s1) + land(s2)), roll = -2.6 * (lift(s1) + lift(s2)) + settle(t, s1, 4.4, 9) + settle(t, s2, 4.4, 9), sAdv = sm(t, s1 - 11 * F, 11) + sm(t, s2 - 11 * F, 11), fAdv = sm(t, s1 + 4 * F, 10) + sm(t, s2 + 4 * F, 10), off = (q) => [-46 * (q - adv) * cam.push, 62 * (q - adv) * cam.push];
  const at = (q) => { const X2 = 700 - 46 * q, y2 = 1150 + 62 * q, k2 = 116 + 12 * q; return { x: X2, y: y2, k: k2, head: [X2, y2 - 6.0 * k2 + 20] }; }, A = at(adv); A.head = [A.head[0] + roll * 4, A.head[1] - up];
  const o = { pose: "stand", t, at: A, st: { lean: roll * 0.8, sway: 1.5 * Math.sin(roll * 0.4) + 1.3 * (settle(t, s1 + 3 * F, 1, 10) + settle(t, s2 + 3 * F, 1, 10)) - 0.7 * (lift(s1) + lift(s2)), starAt: off(sAdv), footAt: ((d) => [d[0], d[1] - 0.12 * k * (hop(s1) + hop(s2))])(off(fAdv)), legUp: 0.34 * (lift(s1) + lift(s2)), stir: 0.8 * Math.max(pulse(t, s1, 2, 4, 14), pulse(t, s2, 2, 4, 14)) } };
  const her = SC.put("tunda", "PRINTS", cam, { ...o, lookAt: [250, 980], tilt: track(t, 0, [s2 + 0.1, 9, 16]), head: { expr: "loving" } });
  const nilo = SC.put("nilo", "PRINTS", cam, { t, pose: "back", at: { x: 226, y: 1836, k: 212, head: [226, 1040] }, dx: 7 * pulse(t, s1, 4, 3, 8) - 12 * sm(t, s2, 6), st: { lean: -2 * sm(t, s2, 10), sh: 0.4 * sm(t, s2, 8) }, lookAt: [600, 700] });
  const star = (q) => { const p = at(q); return [p.x + 0.92 * p.k, p.y - 0.12 * p.k, 0.94 * p.k, "star", 200]; }, foot = (q) => { const p = at(q); return [p.x - 0.62 * p.k, p.y - 0.3 * p.k, 0.94 * p.k, "foot", 202]; }, P = [...TRAIL3, star(0)];
  if (t > s1) P.push(star(1)); if (t > s1 + 6 * F) P.push(foot(0)); if (t > s2) P.push(star(2)); if (t > s2 + 6 * F) P.push(foot(1));
  const dark = P.filter((p) => p[3] === "star").map(([a, b, r]) => { const S = (z, dx, dy) => "M" + Array.from({ length: 16 }, (_, i) => { const g = i / 16 * 2 * Math.PI - Math.PI / 2, q = (i % 2 ? 0.27 : 0.5) * z * r; return `${(a + dx + Math.cos(g) * q).toFixed(1)} ${(b + dy + Math.sin(g) * q * 0.46).toFixed(1)}`; }).join("L") + "Z"; return `<path d="${S(1, 0, 0)}" fill="#2f1a16" stroke="#2f1a16" stroke-width="${(r * 0.03).toFixed(1)}" stroke-linejoin="round"/><path d="${S(0.8, r * 0.02, r * 0.025)}" fill="#4a2a20"/><path d="${S(0.34, r * 0.02, r * 0.02)}" fill="#2f1a16"/>`; }).join("");      // pressed deep: the stars are what he has to read
  const mud = [s1, s2].map((q, i) => { const u = lin(t, q, 16), c = her.at.tip; return u > 0 && u < 1 && c ? MG.splash({ x: c[0], y: c[1], u, k: 200, seed: i + 2 }) : ""; }).join("");
  return SC.stage("PRINTS", t, { cam, set: { hide: ["prints"] }, under: `<g transform="${cam.g(1)}">${MG.prints(P, { squash: 0.46, seed: 3, fill: (i) => (P[i][3] === "star" ? 0 : 0.15) })}${dark}</g>`, people: [her, mud, nilo] });
};

// ---------------------------------------------------------------- 4 three hands round his face
SHOTF[4] = (t, x) => {
  const cam = SC.cam("NILO", { push: drift(x.u, 1, 1.045), dx: 62 }), k = cam.k(600), z = cam.k(560) / 560, st = x.cues.hand_stops, W3 = x.word("L04", "three");
  const go = Math.min(t, st), stroke = 0.5 - 0.5 * Math.cos((go - x.t0) * 30 / 36 * 2 * Math.PI);
  const look = (q) => track(q, [980, 860], [x.t0 + 0.22, [760, 1500], 5, 0.06], [x.t0 + 0.72, [1040, 980], 5, 0.06], [W3 - 5 * F, [560, 120], 5, 0.08]);
  const nilo = SC.put("nilo", "NILO", cam, { t, blink: pulse(t, x.t0 + 0.2, 2, 1, 3), lookAt: look, follow: 0.35, head: { expr: "wonder", talk: x.talk("L04", t) } }), H = nilo.at;
  const chin = herArm({ from: cam.pt([1240, 1890]), elbow: cam.pt([1010, 1800]), k, hand: { pose: "cupChin", side: -1, grip: [H.chin[0] + 40 * z, H.chin[1] + 22 * z], bendMax: 60 } });
  const near = drift(x.u, 0, 1), sg = [H.mouth[0] + lerp(330, 304, near) * z, H.mouth[1] + 6 * z], shr = herArm({ from: [sg[0] + 1.5 * k, sg[1] + 1.3 * k], elbow: [sg[0] + 0.88 * k, sg[1] + 0.74 * k], k, hand: { pose: "offer", side: -1, grip: sg, holds: true, ang: 10, bendMax: 72 } });
  const hair = herArm({ from: cam.pt([1620, 520]), elbow: cam.pt([1230, 560]), k, hand: { pose: "onHair", side: -1, grip: [H.curls[0] + 40 * z, H.curls[1] + 44 * z], stroke, bendMax: 60 } });
  return SC.stage("NILO", t, { cam, people: [nilo], hands: held(shr, { k: 0.54 * k, side: -1, ang: 14, tuck: true, feel: 0.6, t }) + held(chin) + held(hair) });
};

// ---------------------------------------------------------------- 5 how many should I have?
SHOTF[5] = (t, x) => {
  const cam = SC.cam("FACE", { push: drift(x.u, 1, 1.06), at: [540, 960] }), a = x.t0, V = x.word("L05", "should");
  const look = (q) => track(q, [540, 1300], [a + 0.12, [180, 560], 9], [V, [470, 1100], 10]);
  const u = sm(t, a + 0.1, 12);
  return SC.stage("FACE", t, { cam, set: { sunStop: 1 }, people: [SC.put("tunda", "FACE", cam, { t, sunStop: 1, st: { arms: [] }, lookAt: look, follow: 0.6, tilt: track(t, 0, [a + 0.15, -5, 20], [V, 3, 26]), nod: track(t, 0, [a + 0.15, -4, 20], [V, 1, 22]), blink: 0, head: { expr: { from: "loving", to: "wonder", u }, talk: x.talk("L05", t) } })] });
};

// ---------------------------------------------------------------- 6 the third arm goes home
SHOTF[6] = (t, x) => {
  const f0 = x.cues.fold, cam = SC.cam("FOLD", { push: drift(x.u, 1, 1.045), at: [560, 820] }), k = cam.k(330), N0 = cam.pt([560, 720]), N = [N0[0] + 0.02 * k, N0[1] + 0.78 * k], g = (a, b) => [N[0] + a * k, N[1] + b * k];
  const fu = lin(t, f0, 36), e = f0 + 38 * F, s = sm(t, e - 6 * F, 14), w = lin(t, e + 6 * F, 26), sw = Math.sin(Math.PI * w), rip = settle(t, f0 + 30 * F, 1, 9);
  const near = lerp2(g(0.0, 1.8), g(0.74 - 0.5 * w, 0.84 + 0.3 * w), s * (1 - sm(t, e + 34 * F, 16)));
  const lookT = [g(1.2, 0.5), g(1.1, 1.3), [540, 1000]];
  return SC.stage("FOLD", t, { cam, people: [SC.put("tunda", "FOLD", cam, { t, lookAt: (q) => track(q, lookT[0], [f0 + 6 * F, lookT[1], 22], [e + 4 * F, g(0.4, 1.0), 12], [x.word("L06", "you"), cam.pt([540, 760]), 12]), follow: 0.7, tilt: track(t, 3, [e + 20 * F, -3, 26]),
    st: { fold: fu, sway: rip * 1.4 + 0.25 * sw, shrug: 0.12 * Math.sin(Math.PI * fu), arm: { 0: { layer: "cross", to: undefined, grip: near, elbow: g(-1.02, 1.5 - 0.12 * s), hand: { pose: "rest", side: 1 } }, 2: { layer: 1 - fu * fu * (3 - 2 * fu) < 0.46 ? "under" : "cross", hand: { to: "relax", u: 0.999 * sm(t, f0, 12) } } } }, head: { expr: "loving" } })] });
};

// ---------------------------------------------------------------- 7 the broken whisk
SHOTF[7] = (t, x) => {
  const W = x.cues.whisk_shown, S = x.cues.shrimp_in, cam = SC.cam("FIST", { push: drift(x.u, 1, 1.05), at: [470, 960] }), up = sm(t, W - 12 * F, 16) + settle(t, W + 4 * F, 0.06), sob = pulse(t, x.t0 + 0.7, 4, 3, 9) + pulse(t, x.word("L07", "today,"), 4, 3, 9);
  const nilo = SC.put("nilo", "FIST", cam, { t, st: { fist: true, fistAt: [lerp(2, 20, up), lerp(-262, -281, up)], sh: 0.5 * sob + 0.25 * up }, nod: 3 * (1 - up) - 3 * sm(t, S + 6 * F, 10), tilt: track(t, -3, [W, 4, 14], [S + 8 * F, -2, 12]),
    lookAt: (q) => track(q, [180, 1240], [W - 8 * F, [560, 1230], 6, 0.05], [S + 5 * F, [960, 930], 6, 0.05]), follow: 0.5, head: { expr: { from: "sadAngry", to: "stare", u: 0.75 * sm(t, S + 6 * F, 14) }, tear: clamp(0.15 + (t - x.t0) / 2.6) * (1 - 0.0 * up) } }), H = nilo.at, k = cam.k(440);
  const c = [H.mouth[0], H.mouth[1]], u = sm(t, S, 15), grip = lerp2(cam.pt([1215, 1180]), [c[0] + 1.03 * 0.9 * k * 0.9, c[1] + 0.1 * k], u);
  const L = u > 0.001 ? herArm({ from: cam.pt([1640, 1480]), elbow: [grip[0] + 0.95 * k, grip[1] + 0.86 * k], k, hand: { pose: "offer", side: -1, grip, holds: true, ang: 12, bendMax: 72 } }) : null;
  return SC.stage("FIST", t, { cam, people: [nilo], hands: L ? held(L, { k: 0.62 * k, side: -1, ang: 14, tuck: true, feel: 0.6, t }) : "" });
};

// ---------------------------------------------------------------- 8 he looks at the leg, and stays
SHOTF[8] = (t, x) => {
  const c = x.cues, p = drift(clamp((t - x.t0) / 2.2), 1.06, 1.14), cam = SC.cam("CLOSE", { push: p, at: [170, 900] }), give = sm(t, c.look_smile + 8 * F, 18), eat = lin(t, c.eat - 9 * F, 9), bite = 0.5 * sm(t, c.eat, 6) + 0.5 * sm(t, c.eat + 10 * F, 6), gone = t > c.eat + 16 * F, ch = t > c.eat + 17 * F;
  const leg = cam.pt([870, 1560]), face = cam.pt([600, 560]), look = (q) => track(q, cam.pt([480, 740]), [c.look_leg, leg, 6, 0.04], [c.look_smile, face, 7, 0.05], [c.eat - 9 * F, cam.pt([420, 760]), 6]);
  const near = lerp(0.42, 1, eat * eat * (3 - 2 * eat)) - 0.4 * sm(t, c.eat + 17 * F, 14);
  const grp = SC.feedGroup(cam, { t, near, bite, shrimp: !gone, hair: 1, stroke: 0.5 - 0.5 * Math.cos((t - x.t0) * 30 / 40 * 2 * Math.PI), nilo: { lookAt: look, follow: 0.35, tilt: track(t, -12, [c.look_leg + 3 * F, -4, 12], [c.look_smile + 3 * F, -15, 14]), dy: 8 * give, st: { sh: -0.3 * give }, head: ch ? { expr: "chew", chew: ((t - c.eat - 17 * F) / 0.55) % 1 } : { expr: { from: "stare", to: "trust", u: give * (1 - eat) }, mouth: eat > 0 ? { name: "a", u: 0.9 * Math.min(1, eat * 1.6) * (1 - 0.75 * pulse(t, c.eat + 2 * F, 4, 2, 4)) * (1 - sm(t, c.eat + 12 * F, 5)) } : null } },
    tunda: { nod: 3 * pulse(t, c.look_smile + 0.2, 12, 6, 14) + 2 * pulse(t, c.eat + 0.2, 10, 6, 12), head: { expr: "loving", talk: x.talk("L08", t) } }, stir: 0.3 * pulse(t, c.look_leg + 0.2, 6, 10, 16), turn: turnAt((t - c.look_leg) * 30, 6).turn });
  return SC.stage("CLOSE", t, { cam, people: [grp] });
};

// ---------------------------------------------------------------- 9 the way home fills
SHOTF[9] = (t, x) => {
  const u = x.u, dy = -110 * Math.sin(Math.PI * clamp(u / 0.94)), cam = SC.cam("LEAF", { push: drift(u, 1, 1.05), at: [560, 1100], dy }), fl = x.cues.fill;
  const P9 = [[640, 640, 76], [548, 716, 88], [622, 806, 100], [492, 892, 114], [566, 1002, 130], [404, 1096, 146], [476, 1230, 166], [276, 1332, 184], [356, 1520, 206]], AN = [14, 8, 12, 4, 8, -2, 2, -5, -3];
  const at = (i) => t - fl[Math.floor(i / 3)] - (i % 3) * 5 * F, u1 = (i) => clamp(at(i) / 0.5), S0 = SC.setOf("LEAF", t, { cam, set: { hide: ["prints"] } });      // three prints per shrimp, nearest home first
  const pts = P9.map(([a, b, k]) => [...cam.pt([a, b]), cam.k(k)]), cu = clamp((t - fl[2] - 0.45) / (x.t1 - fl[2] - 0.45)), cx = lerp2(cam.pt([60, 1660]), cam.pt([470, 1480]), cu);
  const under = pts.map(([a, b, k0], i) => { const k = k0 * 1.24; return MG.footprint({ x: a, y: b, k, kind: "child", ang: AN[i], squash: 0.74, flip: i % 2, fill: 0, seed: 4 + i }) + drowned(a, b, k, at(i), t, i, AN[i]); }).join("");
  return SC.stage("LEAF", t, { cam, built: S0, under, people: [S0.spots.shrimp.map((p, i) => HD.shrimp({ x: p.x, y: p.y, k: p.k, side: i ? 1 : -1, ang: i ? 8 : -6, t: t + i }).svg).join(""), crab({ x: cx[0], y: cx[1], k: 96, t, seed: 5, walk: cu > 0 && cu < 1 ? cu * 7 : 0, wave: 0.25 }).svg] });
};
// a print that drowns: flat brown water rises in the shape of his sole, the dark rim stays, one thin line of sky lies on it; a ring runs out when it is full
const SOLE = [[-0.02, -0.5], [0.12, -0.46], [0.19, -0.28], [0.15, -0.04], [0.11, 0.14], [0.14, 0.34], [0.07, 0.49], [-0.08, 0.49], [-0.14, 0.34], [-0.11, 0.12], [-0.17, -0.08], [-0.17, -0.34]];
function drowned(x, y, k, dt, t, i, ang) {
  const u = clamp(dt / 0.55), v = clamp((dt - 0.3) / 0.7); if (u <= 0.02) return ""; const M = TL.M, a = ang * D, e = u * u * (3 - 2 * u), G = ([p, q], z = 1) => { const v = p * (i % 2 ? -1 : 1) * z * k, w = q * z * k; return [x + v * Math.cos(a) - w * Math.sin(a), y + (v * Math.sin(a) + w * Math.cos(a)) * 0.74]; };
  const g = 0.012 * Math.sin(t * 1.5 + i * 1.7), sole = HD.path(SOLE.map((p) => G([p[0] * lerp(0.35, 0.93, e), p[1] * lerp(0.5, 0.93, e)]))), glint = HD.path([[-0.09 + g, -0.3], [-0.05 + g, -0.36], [0.02 + g, -0.375], [0.08 + g, -0.35]].map((p) => G(p)), false);
  return `<path d="${sole}" fill="${mix("#6e5a2c", M.mudW, 0.18)}"/>` + (u > 0.7 ? `<path d="${glint}" fill="none" stroke="${M.waterS}" stroke-width="${(k * 0.034).toFixed(1)}" stroke-linecap="round" opacity="${((u - 0.7) / 0.3 * 0.9).toFixed(2)}"/>` : "") + (v > 0 && v < 1 ? [0, 0.3].map((d) => { const q = clamp(v * 1.3 - d); return q > 0 && q < 1 ? `<path d="${HD.path(SOLE.map((p) => G([p[0] * 1.5, p[1]], 0.98 + 0.5 * q)))}" fill="none" stroke="${mix("#a08a4c", M.waterS, 0.35)}" stroke-width="${(k * 0.034 * (1 - 0.6 * q)).toFixed(1)}" opacity="${(0.95 * (1 - q)).toFixed(2)}"/>` : ""; }).join("") : "");
}
// ---------------------------------------------------------------- 13 whose sandals
// the ones that hang nearest and knock together: [x, y of the string's top, sole px, kind, string px, tint, swing start deg]; the tiny pink one hangs in the middle of the first group
const KNOCK = [{ at: 0.3, l: [[424, 590, 120, 2, 440, 0, 7], [552, 584, 146, 4, 468, 0, 0], [676, 588, 124, 7, 430, 1, -8]] }, { at: 1.2, l: [[812, 560, 138, 1, 330, 2, 8], [930, 540, 120, 3, 372, 0, -7]] }];
const PINK = (s) => s.replaceAll(C.coral.f, "#ff5f9e").replaceAll(C.coral.h, "#ff9cc4").replaceAll(C.coral.s, "#d93a7c");
SHOTF[13] = (t, x) => {
  const cam = SC.cam("SANDALS", { push: drift(x.u, 1.3, 1.38), at: [560, 660], dx: drift(x.u, -30, 30), dy: -40 });
  const one = ([X, y, k, kind, len, tint, a0], i, g) => { const q = t - x.t0 - g.at, w = 2 * Math.PI / 1.5, a = q < 0 ? a0 * Math.cos((q + 0) * w * 0.5 + 0) * (1 - 0) * Math.min(1, -q * 3.4) : (a0 || 5) * 0.55 * -Math.sin(q * w + (a0 ? 0 : 0.6)) * Math.exp(-q * 0.9) * (a0 < 0 ? -1 : 1) * -1 + 1.2 * Math.sin(t * 1.3 + X), [px, py] = cam.pt([X, y]), z = cam.k(1), s = MG.sandal({ x: px, y: py, k: k * z, kind, len: len * z, tint, swing: 0, t, seed: 3 + i, flip: i % 2 }); return `<g transform="rotate(${a.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})">${kind === 4 ? PINK(s) : s}</g>`; };
  const tick = KNOCK.map((g) => { const u = lin(t, x.t0 + g.at, 8); if (u <= 0 || u >= 1) return ""; const m = g.l[1], [px, py] = cam.pt([(g.l[0][0] + m[0]) / 2, m[1] + m[4] + 60]); let d = ""; for (let i = 0; i < 5; i++) { const an = -2.6 + i * 0.52, r = 40 + 50 * u; d += `M${(px + Math.cos(an) * r).toFixed(1)},${(py + Math.sin(an) * r).toFixed(1)}l${(Math.cos(an) * 22 * (1 - u)).toFixed(1)},${(Math.sin(an) * 22 * (1 - u)).toFixed(1)}`; } return `<path d="${d}" stroke="${E.glint}" stroke-width="6" stroke-linecap="round" fill="none"/>`; }).join("");
  const order = (g) => [...g.l].map((q, i) => [q, i]).sort((a, b) => (a[0][3] === 4) - (b[0][3] === 4)).map(([q, i]) => one(q, i, g)).join("");
  return SC.stage("SANDALS", t, { cam, set: { sandals: 0.8 }, hands: order(KNOCK[1]) + order(KNOCK[0]) + tick });
};

// ---------------------------------------------------------------- 14, 15 the comb
function combTool(g, ang, k) {                                                  // a red comb, g = the hole of her fist (at its back end), teeth to +y of its own axis
  const T = ([u, v]) => { const a = ang * D; return [g[0] + (u * Math.cos(a) - v * Math.sin(a)) * k, g[1] + (u * Math.sin(a) + v * Math.cos(a)) * k]; }, c = TL.M.comb, w = Math.max(2.4, 0.016 * k + 1.6), P = (a) => HD.path(a.map((p) => [...T(p), ...(p[2] ? [1] : [])]));
  let teeth = ""; for (let i = 0; i < 9; i++) { const u = -0.78 + i * 0.075; teeth += `M${T([u, 0.06]).map(Math.round)}L${T([u + 0.005, 0.25 - 0.03 * (i % 2)]).map(Math.round)}`; }
  return `<path d="${teeth}" stroke="${E.ink}" stroke-width="${(0.04 * k + w * 1.4).toFixed(1)}" stroke-linecap="round" fill="none"/><path d="${P([[-0.86, -0.02], [-0.82, -0.08], [-0.3, -0.12], [0.14, -0.07], [0.26, -0.04], [0.26, 0.04], [0.14, 0.07], [-0.14, 0.1], [-0.82, 0.12], [-0.86, 0.08]])}" fill="${c}" stroke="${E.ink}" stroke-width="${(w * 2).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"/><path d="${teeth}" stroke="${c}" stroke-width="${(0.042 * k).toFixed(1)}" stroke-linecap="round" fill="none"/><path d="${P([[-0.78, -0.045], [-0.3, -0.08], [0, -0.055], [-0.3, -0.045], [-0.78, -0.015]])}" fill="${TL.M.combH}"/>`;
}
const combHole = (hd, q) => { const a = lerp(-0.25, 0.62, q.d), r = 0.7 + 0.26 * q.lift, k = hd.k, v = [0.34, -r]; return { p: [hd.x + (v[0] * Math.cos(a) - v[1] * Math.sin(a)) * k, hd.y + (v[0] * Math.sin(a) + v[1] * Math.cos(a)) * k], ang: a / D }; };      // the comb follows the round of his head
// comb stroke at t: { d: 0..1 along the curls, lift 0..1 }
function combAt(t, cues) { let d = 0, lift = 1; for (const c of cues) { if (t < c - 10 * F) break; const q = (t - c) * 30; if (q < 0) { d = 0; lift = 1 - sm(t, c - 10 * F, 10); } else { d = sm(t, c, 26); lift = sm(t, c + 26 * F, 10); } } return { d, lift }; }
// her second hand on his shoulder: the sleeve comes from behind his neck (drawn behind him), only the mitten lies over the shoulder line, fingers down the front of the shirt, thumb apart toward his neck
function onHisShoulder(hd, k) {
  const r = (hd.roll ?? 0) * D * 0, P = (a, b) => [hd.x + (a * Math.cos(r) - b * Math.sin(r)) * hd.k, hd.y + (a * Math.sin(r) + b * Math.cos(r)) * hd.k], W = P(-0.42, 0.56), skin = TL.person(C.mama);
  const A = HD.arm({ from: P(0.1, 0.3), elbow: P(-0.5, 0.0), to: W, k, size: "woman", l: [4, 4], skin, sleeve: HD.SLEEVES.blouse(TL.person(C.blouse)), owner: "tunda" }), H = HD.hand("open", { x: W[0], y: W[1], ang: 82, side: 1, k, size: "woman", skin, palm: 0, to: "relax", u: 0.3, stub: 0, fdir: 88, owner: "tunda" });
  const w = HD.lineW(k), h = 0.105 * k, top = HD.path([[W[0] - h, W[1] + 0.02 * k], [W[0] - h * 0.5, W[1] - 0.03 * k], [W[0] + h * 0.5, W[1] - 0.035 * k], [W[0] + h, W[1] + 0.01 * k]], false);
  return { under: A.svg + A.patch, over: `<path d="${top}L${(W[0] + h * 0.9).toFixed(1)} ${(W[1] + 0.06 * k).toFixed(1)}L${(W[0] - h * 0.9).toFixed(1)} ${(W[1] + 0.06 * k).toFixed(1)}Z" fill="${skin.f}"/><path d="${top}" fill="none" stroke="${E.ink}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>` + H.svg };
}
export function comb(cam, t, x, o = {}) {
  const beats = o.beats ?? x.cues.comb, q = combAt(t, beats), k = cam.k(200);
  const nilo = o.kids ?? SC.put("nilo", "COMB", cam, { t, ...(o.nilo ?? {}) }), hd = (nilo.nilo?.body ?? nilo.body).at.headAt, sh = onHisShoulder(hd, k);
  const { p: hole, ang } = combHole(hd, q);
  const her = SC.put("tunda", "COMB", cam, { t, ...(o.tunda ?? {}), st: { ...(o.tunda?.st ?? {}), arm: { 0: { layer: "cross", grip: hole, hand: { pose: "holdComb", side: -1 } }, 1: { out: 0 }, ...(o.tunda?.st?.arm ?? {}) } } });
  return { her, nilo, svgs: [{ ...her, svg: her.under }, sh.under, nilo, sh.over, combTool(hole, ang, k * 0.86), her.body.cross[0], her.hands] };
}
SHOTF[14] = (t, x) => {
  const cam = SC.cam("COMB", { push: drift(x.u, 1, 1.045), at: [480, 900] }), run = lin(t, x.t0, 14), T1 = x.t0 + 14 * F, L13 = x.word("L13", 0), A = x.word("L14", 0), P = x.word("L14", 2);
  const c = comb(cam, t, x, { nilo: { lookAt: (q) => track(q, [420, 1150], [A + 0.2, [330, 1000], 8]), follow: 0.4, head: { expr: "chew", chew: (t / 0.9) % 1 } },
    tunda: { lookAt: (q) => track(q, [560, 960], [L13 + 0.35, [230, 880], 12]), follow: 0.7, tilt: track(t, 0, [P, -5, 18]), nod: track(t, 4, [L13 + 0.4, -6, 16]), head: { expr: "loving", talk: x.talk("L14", t) } } });
  let luz;
  if (run < 1) luz = SC.put("luz", "COMB", cam, { t, pose: "runIn", dx: -400 * (1 - run) - 34, st: { view: "left", phase: 0.45 + (run - 1) * 14 * F / 0.64 }, lookAt: [600, 700], head: { expr: "outOfBreath" } });
  else { const h = Math.exp(-(t - T1) * 1.1), br = 0.5 + 0.5 * Math.sin((t - T1) * 2 * Math.PI / 0.72), v = 1 - lin(t, T1 - F, 8), v2 = v * v, w = 1 - sm(t, T1 - F, 8);      // v, w: what is left of the run (she skids in, the back foot closes up, fist and head arrive last)
    const lo = (arms) => ({ t, by: "feet", dx: -34 * v2, dy: -5 * Math.sin(Math.PI * v), st: { ...arms, recoil: 0.15 + 0.85 * w + 0.25 * sm(t, A, 14), lean: 7 * 0.85 * w + track(t, 8, [T1, 0, 9, 0.25]) + 1.2 * h * br, sh: 0.75 * h * br, sway: -7 * w + settle(t, T1 + 5 * F, 6, 8) }, nod: 4 * h * br, turn: 25 * w, tilt: -7 * w, lookAt: (q) => track(q, [640, 700], [P + 0.1, [560, 960], 6], [P + 0.55, [660, 680], 6]), head: { expr: { from: "outOfBreath", to: "wary", u: sm(t, A + 0.3, 14) }, talk: x.talk("L13", t) } });
    let arms = {}; if (w > 0) { const T = quiet(() => SC.put("luz", "COMB", cam, lo({}))).body.at.T; arms = { near: { grip: T([lerp(4, 40, w), lerp(-334, -322, w)]), elbow: T([lerp(-52, -20, w), lerp(-290, -288, w)]), ang: -42 }, far: { at: T([lerp(92, 34, w), lerp(-258, -262, w)]) } }; }
    luz = SC.put("luz", "COMB", cam, lo(arms)); }
  const sp = lin(t, T1 - 3 * F, 14), mud = sp > 0 && sp < 1 ? MG.splash({ x: cam.pt([250, 0])[0], y: cam.pt([0, 1690])[1], u: sp, k: 170, seed: 4 }) : "";
  return SC.stage("COMB", t, { cam, people: [...c.svgs, mud, luz] });
};
SHOTF[15] = (t, x) => {
  const cam = SC.cam("COMB", { push: drift(x.u, 1.27, 1.32), at: [330, 1130] }), a = x.t0, W = x.word("L16", 0), Y = x.word("L16", 2), pull = sm(t, x.word("L15", 1), 14) * (1 - 0.6 * sm(t, W, 14)), op = 1 - sm(t, a + 0.05, 14);
  const kids = SC.pair("holdHands", "COMB", cam, { t, open: op, away: 120 * cam.push, niloPose: "sitBetween", at: cam.pt([372 - 14 * pull, 1330 - 6 * pull]), luz: { dx: 40, st: { recoil: 0.1, lean: -2.5 * pull }, lookAt: cam.pt([530, 960]), follow: 0.4, tilt: track(t, 4, [Y, -3, 10]), nod: 3 * sm(t, Y, 10), head: { expr: { from: "relieved", to: "stunned", u: sm(t, Y, 9) }, talk: x.talk("L15", t) } },
    nilo: { st: { lean: -2 * pull }, lookAt: (q) => track(q, cam.pt([420, 1250]), [a + 0.55, cam.pt([230, 900]), 12]), turn: -30, follow: 0.5, tilt: track(t, 0, [W, -6, 14]), head: { expr: "dazed", talk: x.talk("L16", t) } } });
  const c = comb(cam, t, x, { kids, beats: [a - 0.35, a + 1.2, a + 2.7], tunda: { lookAt: cam.pt([540, 960]), nod: 5, head: { expr: "loving" } } });
  return SC.stage("COMB", t, { cam, people: c.svgs });
};

// ---------------------------------------------------------------- 16 mama, count us
SHOTF[16] = (t, x) => {
  const cam = SC.cam("LUZ", { push: drift(x.u, 1, 1.045), at: [430, 880] }), a = x.t0, W = x.word("L17", 1), z = cam.k(1);
  const look = (q) => track(q, [900, 420], [a + 0.62, [900, 1700], 6], [W - 0.1, [880, 440], 6, 0.05]);
  const luz = SC.put("luz", "LUZ", cam, { t, blink: pulse(t, a + 0.36, 2, 1, 3), lookAt: look, follow: 0.06, st: { sh: 0.25 * pulse(t, W - 0.25, 8, 4, 12) }, head: { expr: { from: "wary", to: "clever", u: 0.55 * sm(t, W, 12) }, talk: x.talk("L17", t) } });
  const nilo = SC.put("nilo", "LUZ", cam, { t, at: { x: 0, y: 0, k: 400, head: [916, 1240] }, turn: 0, lookAt: [400, 900], follow: 0.2, head: { yaw: -20, expr: "dazed" } });
  const q = combAt(t, [a - 0.3, a + 0.95, a + 2.4]), hd = nilo.body.at.headAt, { p: hole, ang: an } = combHole(hd, { ...q, d: q.d * 0.45 }), k = cam.k(444); hole[0] -= 96;
  const L = herArm({ from: cam.pt([1330, 60]), elbow: [cam.pt([1120, 0])[0] + 0.3 * (hole[0] - 900), cam.pt([0, 520])[1] + 0.6 * (hole[1] - 900)], k, hand: { pose: "holdComb", side: -1, grip: hole, bendMax: 74 } });
  return SC.stage("LUZ", t, { cam, people: [nilo, L.arm + combTool(hole, an, k * 0.86) + L.under + L.over, luz] });
};
