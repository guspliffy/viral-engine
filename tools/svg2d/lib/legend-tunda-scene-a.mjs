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
export const CAP_WISH = {};
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const settle = (t, t0, a, f = 7) => (t < t0 ? 0 : a * Math.sin((t - t0) * 30 / f * Math.PI) * Math.exp(-(t - t0) * 30 / f * 0.9));          // one small give and back
const SHOTF = {};
export const draw = (shot, t, x) => SHOTF[shot](t, x);
// an arm of hers that comes in from outside the picture: limb() with her sleeve, drawn over people
const herArm = (o) => HD.limb({ size: "woman", skin: TL.person(C.mama), sleeve: HD.SLEEVES.blouse(TL.person(C.blouse)), l: [4, 4], owner: "tunda", ...o });
const held = (L, sh) => L.arm + L.under + (sh ? HD.shrimp({ x: L.at.grip[0], y: L.at.grip[1], ...sh }).svg : "") + L.over;

// ---------------------------------------------------------------- 1 frame 0: the leg
SHOTF[1] = (t, x) => {
  const cam = SC.cam("DOWN", { push: drift(x.u, 1, 1.05), at: [600, 1330] }), f = (t - x.cues.leg_turn) * 30, tw = turnAt(f), T0 = x.cues.leg_turn;
  const fl = (d) => 6 * pulse(t, T0 + d * F, 3, 5, 10), toe = Math.max(pulse(t, x.t0 + 2 * F, 5, 4, 7), 0.6 * pulse(t, x.t0 + 1.45, 5, 3, 7));
  return SC.stage("DOWN", t, { cam, people: [SC.leg(cam, { t, turn: tw.turn, stir: Math.max(0.12, tw.stir), toe, flinch: [fl(2), fl(4)] })] });
};

// ---------------------------------------------------------------- 2 the hand in his hair
SHOTF[2] = (t, x) => {
  const g0 = x.cues.glide, H = x.cues.hand_on_hair, gu = lin(t, g0, 21), cam = SC.glideCam(gu, { push: drift(clamp((t - g0 - 0.5) / (x.t1 - g0 - 0.5)), 1, 1.035), at: [330, 720] });
  const out = lin(t, H - 14 * F, 14), oe = 1 - Math.pow(1 - out, 1.7), dip = settle(t, H, 5, 8), near = drift(clamp((t - g0 - 0.6) / 1.9), 0.18, 0.6);
  const nil = { tilt: -14 + dip * 0.5, dy: dip * 0.8, lookAt: (q) => track(q, [470, 740], [H + 4 * F, [230, 380], 5, 0.06]), follow: 0.3, head: { expr: "wonder", talk: 0.22 * sm(t, x.word("L02", 0) + 0.2, 12) } };
  const grp = SC.feedGroup(cam, { t, near, hair: oe, stroke: t < H ? 0 : 0.5 - 0.5 * Math.cos((t - H) * 30 / 34 * 2 * Math.PI), sway: SC.glideSway(gu) + 0.3 * settle(t, H, 1), nilo: nil, tunda: { head: { expr: "loving", talk: x.talk("L02", t) }, nod: 2 * pulse(t, H, 8, 8, 10) } });
  return SC.stage("UP", t, { cam, people: [grp] });
};

// ---------------------------------------------------------------- 3 the prints walk towards him
const TRACK3 = [[716, 1150, 34, "foot", 194], [664, 1172, 38, "star", 194], [700, 1206, 46, "foot", 192], [630, 1236, 54, "star", 192]];
SHOTF[3] = (t, x) => {
  const [s1, s2] = x.cues.step3, cam = SC.cam("PRINTS", { push: drift(x.u, 1, 1.04), at: [600, 700] });
  const st = (s) => sm(t, s - 11 * F, 11), a = st(s1), b = st(s2), adv = a + b, hop = 5 * Math.sin(Math.PI * lin(t, s1 - 11 * F, 11)) + 5 * Math.sin(Math.PI * lin(t, s2 - 11 * F, 11)), y = 1190 + 44 * adv, k = 126 + 9 * adv;
  const roll = 1.6 * Math.sin(Math.PI * clamp(lin(t, s1 - 11 * F, 16))) - 1.6 * Math.sin(Math.PI * clamp(lin(t, s2 - 11 * F, 16)));
  const her = SC.put("tunda", "PRINTS", cam, { t, at: { x: 640 - 10 * adv, y, k, head: [640 - 10 * adv + roll * 4, y - 6.1 * k + 46 - hop] }, st: { lean: roll * 0.8, sway: -roll * 0.5, stir: Math.max(pulse(t, s1, 2, 4, 14), pulse(t, s2, 2, 4, 14)) * 0.7 }, lookAt: [250, 980], tilt: track(t, 0, [s2 + 0.1, 9, 16]), head: { expr: "loving" } });
  const nilo = SC.put("nilo", "PRINTS", cam, { t, pose: "back", at: { x: 262, y: 1830, k: 226, head: [262, 980] }, dx: 5 * Math.sin(t * 2.1), st: { walk: 0, lean: -1.5 * sm(t, s2, 10), sh: 0.3 * sm(t, s2, 8) }, lookAt: [600, 600] });
  const hits = [[s1, 612, 1246], [s2, 598, 1290]], P = [...TRACK3];
  const pr = `<g transform="${cam.g(1)}">${MG.prints(P, { squash: 0.42, seed: 3 })}</g>`;
  const mud = hits.map(([h, X, Y], i) => { const u = lin(t, h, 16), [a, b] = her.at.tip ?? cam.pt([X, Y]); return u > 0 && u < 1 ? MG.splash({ x: a, y: b, u, k: 150, seed: i + 2 }) : ""; }).join("");
  return SC.stage("PRINTS", t, { cam, set: { hide: ["prints"] }, under: pr, people: [her, mud, nilo] });
};

// ---------------------------------------------------------------- 4 three hands round his face
SHOTF[4] = (t, x) => {
  const cam = SC.cam("NILO", { push: drift(x.u, 1, 1.045) }), k = cam.k(600), z = cam.k(560) / 560, st = x.cues.hand_stops, W3 = x.word("L04", "three");
  const go = Math.min(t, st), stroke = 0.5 - 0.5 * Math.cos((go - x.t0) * 30 / 36 * 2 * Math.PI);
  const look = (q) => track(q, [980, 860], [x.t0 + 0.22, [760, 1500], 5, 0.06], [x.t0 + 0.72, [1040, 980], 5, 0.06], [W3 - 5 * F, [560, 120], 5, 0.08]);
  const nilo = SC.put("nilo", "NILO", cam, { t, lookAt: look, follow: 0.35, head: { expr: "wonder", talk: x.talk("L04", t) } }), H = nilo.at;
  const chin = herArm({ from: cam.pt([1240, 1890]), elbow: cam.pt([1010, 1800]), k, hand: { pose: "cupChin", side: -1, grip: [H.chin[0] + 60 * z, H.chin[1] + 8 * z], bendMax: 60 } });
  const near = drift(x.u, 0, 1), sg = [H.mouth[0] + lerp(400, 372, near) * z, H.mouth[1] + 6 * z], shr = herArm({ from: cam.pt([1420, 1480]), elbow: cam.pt([1300, 1330]), k, hand: { pose: "offer", side: -1, grip: sg, holds: true, bendMax: 60 } });
  const hair = herArm({ from: cam.pt([1300, 40]), elbow: cam.pt([1010, 160]), k, hand: { pose: "onHair", side: -1, grip: [H.curls[0] + 10 * z, H.curls[1] + 10 * z], stroke, bendMax: 60 } });
  return SC.stage("NILO", t, { cam, people: [nilo], hands: held(chin) + held(shr, { k: 0.62 * k, side: -1, ang: 14, tuck: true, feel: 0.6, t }) + held(hair) });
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
    st: { fold: fu, sway: rip * 1.4 + 0.25 * sw, shrug: 0.12 * Math.sin(Math.PI * fu), arm: { 0: { layer: "cross", to: undefined, grip: near, elbow: g(-1.02, 1.5 - 0.12 * s), hand: { pose: "rest", side: 1 } }, 2: { hand: { to: "relax", u: 0.999 * sm(t, f0, 12) } } } }, head: { expr: "loving" } })] });
};

// ---------------------------------------------------------------- 7 the broken whisk
SHOTF[7] = (t, x) => {
  const W = x.cues.whisk_shown, S = x.cues.shrimp_in, cam = SC.cam("FIST", { push: drift(x.u, 1, 1.05), at: [470, 960] }), up = sm(t, W - 12 * F, 16) + settle(t, W + 4 * F, 0.06), sob = pulse(t, x.t0 + 0.7, 4, 3, 9) + pulse(t, x.word("L07", "today,"), 4, 3, 9);
  const nilo = SC.put("nilo", "FIST", cam, { t, st: { fist: true, fistAt: [lerp(2, 14, up), lerp(-262, -292, up)], sh: 0.5 * sob + 0.25 * up }, nod: 3 * (1 - up) - 3 * sm(t, S + 6 * F, 10), tilt: track(t, -3, [W, 4, 14], [S + 8 * F, -2, 12]),
    lookAt: (q) => track(q, [180, 1240], [W - 8 * F, [560, 1230], 6, 0.05], [S + 5 * F, [960, 930], 6, 0.05]), follow: 0.5, head: { expr: { from: "sadAngry", to: "stare", u: 0.75 * sm(t, S + 6 * F, 14) }, tear: clamp(0.15 + (t - x.t0) / 2.6) * (1 - 0.0 * up) } }), H = nilo.at, k = cam.k(440);
  const c = [H.mouth[0], H.mouth[1]], u = sm(t, S, 24), grip = lerp2(cam.pt([1330, 1130]), [c[0] + 1.03 * 0.9 * k * 0.9, c[1] + 0.1 * k], u);
  const L = u > 0.001 ? herArm({ from: cam.pt([1640, 1480]), elbow: [grip[0] + 1.35 * k, grip[1] + 0.62 * k], k, hand: { pose: "offer", side: -1, grip, holds: true, bendMax: 60 } }) : null;
  return SC.stage("FIST", t, { cam, people: [nilo], hands: L ? held(L, { k: 0.62 * k, side: -1, ang: 14, tuck: true, feel: 0.6, t }) : "" });
};

// ---------------------------------------------------------------- 8 he looks at the leg, and stays
SHOTF[8] = (t, x) => {
  const c = x.cues, p = drift(clamp((t - x.t0) / 2.2), 1.06, 1.14), cam = SC.cam("CLOSE", { push: p, at: [470, 900] }), give = sm(t, c.look_smile + 8 * F, 18), eat = lin(t, c.eat - 9 * F, 9), bite = 0.42 * sm(t, c.eat, 6), ch = t > c.eat + 8 * F;
  const leg = cam.pt([870, 1560]), face = cam.pt([600, 560]), look = (q) => track(q, cam.pt([480, 740]), [c.look_leg, leg, 6, 0.04], [c.look_smile, face, 7, 0.05], [c.eat - 9 * F, cam.pt([420, 760]), 6]);
  const near = lerp(0.42, 1, eat * eat * (3 - 2 * eat)) - 0.34 * sm(t, c.eat + 9 * F, 12);
  const grp = SC.feedGroup(cam, { t, near, bite, hair: 1, stroke: 0.5 - 0.5 * Math.cos((t - x.t0) * 30 / 40 * 2 * Math.PI), nilo: { lookAt: look, follow: 0.35, tilt: track(t, -12, [c.look_leg + 3 * F, -4, 12], [c.look_smile + 3 * F, -15, 14]), dy: 8 * give, st: { sh: -0.3 * give }, head: ch ? { expr: "chew", chew: ((t - c.eat - 8 * F) / 0.55) % 1 } : { expr: { from: "stare", to: "trust", u: give * (1 - eat) }, mouth: eat > 0 ? { name: "a", u: 0.9 * Math.min(1, eat * 1.6) * (1 - sm(t, c.eat + 1 * F, 5)) } : null } },
    tunda: { nod: 3 * pulse(t, c.look_smile + 0.2, 12, 6, 14) + 2 * pulse(t, c.eat + 0.2, 10, 6, 12), head: { expr: "loving", talk: x.talk("L08", t) } }, stir: 0.3 * pulse(t, c.look_leg + 0.2, 6, 10, 16), turn: turnAt((t - c.look_leg) * 30, 6).turn });
  return SC.stage("CLOSE", t, { cam, people: [grp] });
};

// ---------------------------------------------------------------- 9 the way home fills
SHOTF[9] = (t, x) => {
  const u = x.u, dy = -110 * Math.sin(Math.PI * clamp(u / 0.94)), cam = SC.cam("LEAF", { push: drift(u, 1, 1.05), at: [560, 1100], dy }), fl = x.cues.fill, S = [];
  const fill = (i) => clamp((t - fl[Math.floor(i / 3)] - (i % 3) * 5 * F) / 0.62) || 0;      // three prints per shrimp, nearest home first
  const P = SC.setOf("LEAF", t, { cam }), pr = P.spots.prints;
  const cu = clamp((t - fl[2] + 0.5) / 2.2), c0 = cam.pt([120, 1640]), c1 = cam.pt([560, 1470]), cx = lerp2(c0, c1, cu), wk = cu > 0 && cu < 1;
  const under = MG.prints(pr.map((q, i) => [q.x, q.y, q.k, "child", [12, 6, 10, 2, 6, -2, 2, -4, -2][i]]), { fill, squash: 0.74, seed: 4 });
  return SC.stage("LEAF", t, { cam, set: { hide: ["prints"] }, under, people: [P.spots.shrimp.map((p, i) => HD.shrimp({ x: p.x, y: p.y, k: p.k, side: i ? 1 : -1, ang: i ? 8 : -6, t: t + i }).svg).join(""), crab({ x: cx[0], y: cx[1], k: 92, t, seed: 5, walk: wk ? cu * 9 : 0, wave: pulse(t, x.t1 - 0.5, 5, 6, 8) }).svg] });
};

// ---------------------------------------------------------------- 13 whose sandals
const GROUPS = [{ at: 0.3, list: [[520, 1010, 96, 6, 235, -13], [604, 1000, 90, 5, 250, 12]] }, { at: 1.2, list: [[300, 980, 116, 2, 190, -12], [392, 962, 104, 7, 215, 13]] }];
SHOTF[13] = (t, x) => {
  const cam = SC.cam("SANDALS", { push: drift(x.u, 1.3, 1.38), at: [560, 560], dx: drift(x.u, -30, 30) });
  return SC.stage("SANDALS", t, { cam });
};

// ---------------------------------------------------------------- 14, 15 the comb
function combTool(g, ang, k) {                                                  // a small red comb, g = the hole of her fist, teeth to -y of its own axis
  const T = ([u, v]) => { const a = ang * D; return [g[0] + (u * Math.cos(a) - v * Math.sin(a)) * k, g[1] + (u * Math.sin(a) + v * Math.cos(a)) * k]; }, c = TL.M.comb, w = Math.max(2.4, 0.016 * k + 1.6), P = (a) => HD.path(a.map((p) => [...T(p), ...(p[2] ? [1] : [])]));
  let teeth = ""; for (let i = 0; i < 8; i++) { const u = -0.34 + i * 0.07; teeth += `M${T([u, 0.08]).map(Math.round)}L${T([u + 0.005, 0.27]).map(Math.round)}`; }
  return `<path d="${teeth}" stroke="${E.ink}" stroke-width="${(0.045 * k + w).toFixed(1)}" stroke-linecap="round" fill="none"/><path d="${P([[-0.4, -0.05], [-0.38, -0.09], [0.2, -0.09], [0.42, -0.05], [0.42, 0.04], [0.2, 0.09], [-0.38, 0.12], [-0.4, 0.08]])}" fill="${c}" stroke="${E.ink}" stroke-width="${(w * 2).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"/><path d="${teeth}" stroke="${c}" stroke-width="${(0.045 * k - w * 0.4).toFixed(1)}" stroke-linecap="round" fill="none"/><path d="${P([[-0.36, -0.06], [0.2, -0.06], [0.2, -0.035], [-0.36, -0.03]])}" fill="${TL.M.combH}"/>`;
}
// comb stroke at t: { d: 0..1 along the curls, lift 0..1 }
function combAt(t, cues) { let d = 0, lift = 1; for (const c of cues) { if (t < c - 10 * F) break; const q = (t - c) * 30; if (q < 0) { d = 0; lift = 1 - sm(t, c - 10 * F, 10); } else { d = sm(t, c, 26); lift = sm(t, c + 26 * F, 10); } } return { d, lift }; }
export function comb(cam, t, x, o = {}) {
  const beats = o.beats ?? x.cues.comb, q = combAt(t, beats), z = cam.k(180) / 180, k = cam.k(200);
  const nilo = o.kids ?? SC.put("nilo", "COMB", cam, { t, ...(o.nilo ?? {}) }), H = nilo.nilo?.at ?? nilo.at, hd = (nilo.nilo?.body ?? nilo.body).at.headAt;
  const a = lerp(-0.12, 0.6, q.d), r = 0.6 + 0.2 * q.lift, hole = [hd.x + Math.sin(a) * r * hd.k + 0.16 * hd.k, hd.y - Math.cos(a) * r * hd.k - 0.1 * hd.k];
  const her = SC.put("tunda", "COMB", cam, { t, ...(o.tunda ?? {}), st: { ...(o.tunda?.st ?? {}), arm: { 0: { layer: "cross", grip: hole, hand: { pose: "holdComb", side: -1 } }, 1: { grip: [H.shoulderL?.[0] ?? hd.x - 70 * z, (H.shoulderL?.[1] ?? hd.y + 130 * z) - 2] }, ...(o.tunda?.st?.arm ?? {}) } } });
  return { her, nilo, svgs: [{ ...her, svg: her.under }, nilo, combTool(hole, a / D * 0.8 + 8, k * 0.62), her.body.cross[0], her.hands] };
}
SHOTF[14] = (t, x) => {
  const cam = SC.cam("COMB", { push: drift(x.u, 1, 1.045), at: [480, 900] }), run = lin(t, x.t0, 14), T1 = x.t0 + 14 * F, L13 = x.word("L13", 0), A = x.word("L14", 0), P = x.word("L14", 2);
  const c = comb(cam, t, x, { nilo: { lookAt: (q) => track(q, [420, 1150], [A + 0.2, [330, 1000], 8]), follow: 0.4, head: { expr: "chew", chew: (t / 0.9) % 1 } },
    tunda: { lookAt: (q) => track(q, [560, 960], [L13 + 0.35, [230, 880], 12]), follow: 0.7, tilt: track(t, 0, [P, -5, 18]), nod: track(t, 4, [L13 + 0.4, -6, 16]), head: { expr: "loving", talk: x.talk("L14", t) } } });
  let luz;
  if (run < 1) luz = SC.put("luz", "COMB", cam, { t, pose: "runIn", dx: -470 * (1 - run), st: { view: "left", phase: 0.12 + (run - 1) * 14 * F / 0.64 }, lookAt: [600, 700], head: { expr: "outOfBreath" } });
  else { const h = Math.exp(-(t - T1) * 1.1), br = 0.5 + 0.5 * Math.sin((t - T1) * 2 * Math.PI / 0.72); luz = SC.put("luz", "COMB", cam, { t, by: "feet", dx: 0, st: { recoil: 0.15 + 0.25 * sm(t, A, 14), lean: track(t, 8, [T1, 0, 9, 0.25]) + 1.2 * h * br, sh: 0.75 * h * br, sway: settle(t, T1, 6, 8) }, nod: 4 * h * br, lookAt: (q) => track(q, [640, 700], [P + 0.1, [560, 960], 6], [P + 0.55, [660, 680], 6]), head: { expr: { from: "outOfBreath", to: "wary", u: sm(t, A + 0.3, 14) }, talk: x.talk("L13", t) } }); }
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
  const luz = SC.put("luz", "LUZ", cam, { t, lookAt: look, follow: 0.06, st: { sh: 0.25 * pulse(t, W - 0.25, 8, 4, 12) }, head: { expr: { from: "wary", to: "clever", u: 0.55 * sm(t, W, 12) }, talk: x.talk("L17", t) } });
  const nilo = SC.put("nilo", "LUZ", cam, { t, at: { x: 0, y: 0, k: 400, head: [1010, 1230] }, turn: 0, lookAt: [400, 900], follow: 0.2, head: { yaw: -20, expr: "dazed" } });
  const q = combAt(t, [a - 0.3, a + 0.95, a + 2.4]), hd = nilo.body.at.headAt, an = lerp(-0.5, 0.25, q.d), r = 0.62 + 0.16 * q.lift, hole = [hd.x + Math.sin(an) * r * hd.k + 0.14 * hd.k, hd.y - Math.cos(an) * r * hd.k - 0.08 * hd.k], k = cam.k(444);
  const L = herArm({ from: cam.pt([1500, 420]), elbow: cam.pt([1330, 700]), k, hand: { pose: "holdComb", side: -1, grip: hole, bendMax: 60 } });
  return SC.stage("LUZ", t, { cam, people: [nilo, L.arm + combTool(hole, an / D * 0.8 + 8, k * 0.62) + L.under + L.over, luz] });
};
