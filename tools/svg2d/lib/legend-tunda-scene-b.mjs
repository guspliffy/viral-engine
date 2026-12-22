// La Tunda: SHOTS 17-26 (SB, 22 Dec 2026): the count, "I know", the hands part, the wreath, the pull, cuatro. Contract: briefs/COMPOSE.md; stage: legend-tunda-scene.mjs. One function per shot: S17 .. S26.
import * as TL from "./legend-tunda-look.mjs";
import * as SC from "./legend-tunda-scene.mjs";
import * as MG from "./legend-tunda-mangrove.mjs";
import * as KD from "./folklore/cast/tunda-kids.mjs";
import * as HD from "./folklore/cast/tunda-hands.mjs";
const { C, lerp, clamp } = TL, F = 1 / 30, { track, sm, lin, pulse, drift } = SC;
const add = (p, x, y) => [p[0] + x, p[1] + y], mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], skin = (n) => TL.person(C[n], 0.5);
// the counted shapes: say = [[time, "u", seconds held], ...]; closed (null) between them
const lips = (t, say, late = 0) => { for (const [a, m, d] of say) { const u = sm(t - late, a - 2 * F, 4) * (1 - sm(t - late, a + d, 5)); if (u > 0.01) return { name: m, u }; } return null; };
// an arm of La Tunda that comes in from outside the picture: from (shoulder, off frame), hand options; held = svg fn of the grip, between palm and fingers
function herArm({ from, elbow, k, hand, bend = 1, w, held, owner = "tunda" }) { const L = HD.limb({ from, elbow, to: hand.grip, k, w, size: "woman", bend, l: [4, 4], skin: skin("mama"), sleeve: HD.SLEEVES.blouse(TL.person(C.blouse, 0.5)), hand, owner, holding: !!held }); return { svg: L.arm + L.under + (held ? held(L.at) : "") + L.over, at: L.at, elbow: L.elbow }; }

const quiet = (fn) => { const g = globalThis, n = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"], a = n.map((q) => g[q]); n.forEach((q) => { g[q] = null; }); try { return fn(); } finally { n.forEach((q, i) => { g[q] = a[i]; }); } };      // a trial drawing: only its points are read
export const SHOTS = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26];

// ---------------------------------------------------------------- 17 she counts: a finger on a nose, nothing, a finger on a nose
function S17(t, x) {
  const [a, b] = x.cues.tap, view = "COMB", cm = SC.cam(view, { push: drift(x.u, 1.3, 1.36), at: [330, 900], dx: -30 }), gap0 = a + 0.42, gap1 = b - 0.24, still = t > gap0 && t < gap1, tq = still ? gap0 : t > gap1 ? t - (gap1 - gap0) : t;      // people stand still in the gap; their clock goes on where it stopped
  const press = pulse(t, a - 3 * F, 3, 5, 8), press2 = pulse(t, b - 3 * F, 3, 5, 8), tilt = 6 * sm(t, b + 0.5, 14), meet = cm.pt([366, 1316]);
  const kids = SC.pair("holdHands", view, cm, { t: tq, niloPose: "sitBetween", sunStop: 1, at: meet,
    luz: { lookAt: (q) => (q < a + 0.3 ? cm.pt([330, 860]) : cm.pt([640, 640])), follow: 0.2, blink: Math.max(press * 0.95, t > b + 0.55 ? pulse(t, b + 0.6, 3, 1, 4) : 0), head: { expr: "wary", mouth: lips(t, [[x.cues.gap - 0.02, "o", 0.24]]) }, nod: -3 * press, dx: -3 * press },
    nilo: { st: { near: { bend: -1 } }, head: { expr: "dazed" }, lookAt: cm.pt(t < b - 0.3 ? [330, 860] : [500, 900]), follow: 0.35, blink: Math.max(press2 * 0.95, 0), nod: -4 * press2 } });
  const nL = mid(kids.luz.at.mouth, mid(kids.luz.at.eyeL, kids.luz.at.eyeR, 0.5), 0.46), hN = kids.nilo.body.at.headAt, fN = [hN.x + 0.02 * hN.k, hN.y - 0.13 * hN.k];
  // the whole hand is one rigid drawing on a path: tip of the finger, its direction, the elbow. Uno: her nose; lifts off and points into the empty place between them; one arc over to his forehead; draws back and hangs beside his head
  const kh = cm.k(200) * 0.66, t0 = x.t0 - 0.15, rest = b + 0.2, th = track(t, 172, [t0, 184, 9], [a + 0.18, 112, 10], [b - 0.3, 24, 9], [rest, 92, 20]), hov = cm.pt([352, 1075]);
  const tip = track(t, add(nL, 60, -20), [t0, add(nL, 26, 0), 7], [a - 3 * F, add(nL, -8, 0), 3], [a + 0.18, hov, 10], [b - 0.3, add(fN, -20, -6), 8], [b - 2 * F, fN, 2], [b + 4 * F, add(fN, -34, -12), 6], [rest, cm.pt([432, 1150]), 20, 0.05]);
  const W = [tip[0] - Math.cos(th * Math.PI / 180) * 0.96 * kh, tip[1] - Math.sin(th * Math.PI / 180) * 0.96 * kh], El = track(t, cm.pt([432, 950]), [a + 0.18, cm.pt([428, 872]), 12], [b - 0.34, cm.pt([352, 890]), 10], [rest, cm.pt([402, 905]), 20]), loose = sm(t, rest, 14);
  const her = SC.put("tunda", view, cm, { t: tq, sunStop: 1, blink: 0, lookAt: (q) => track(q, cm.pt([220, 900]), [b - 0.3 - (gap1 - gap0) * (q === tq ? 1 : 1) + 0, cm.pt([540, 980]), 12]), tilt, head: { expr: "counting", mouth: lips(t, [[a, "u", 0.36], [b, "e", 0.46]]) },
    st: { third: 0, arm: { 1: { from: "underFar", grip: undefined, to: W, elbow: El, hand: { pose: "tap", to: "relax", u: 0.999 * loose, side: -1, ang: th - 180, bendMax: 180 }, layer: "reach", cut: t < gap0 ? 0.54 : 0.35 } } } });
  return SC.stage(view, t, { cam: cm, set: { sunStop: 1 }, people: [{ ...her, svg: her.under }, kids, her.hands] });
}

// ---------------------------------------------------------------- 18 "She can't count. Nilo, look at her leg!"
function S18(t, x) {
  const view = "LUZ", tn = x.word("L19", 3) - 0.16, tl = x.word("L19", 7) - 0.12, cm = SC.cam(view, { push: drift(x.u, 1, 1.05), dx: track(t, -20, [tn, 70, 20]) }), u = lin(t, tn, 24);
  const nilo = SC.put("nilo", view, cm, { t, at: { head: [905, 1440], k: 340 }, lookAt: (q) => track(q, cm.pt([500, 1000]), [tl + 0.1, cm.pt([1150, 2100]), 12]), follow: 0.4, head: { expr: { from: "dazed", to: "stare", u: sm(t, tn + 0.3, 12) }, yaw: track(t, -24, [tl + 0.12, 28, 12]) } });
  const lo = (near) => ({ t, pose: "whirl", dx: track(t, -30, [tn, -55, 16]), st: { flip: true, u, lean: track(t, -3, [tn + 0.1, 5, 14, 0.15]), near },
    lookAt: (q) => track(q, [560, 900], [tn, cm.pt([930, 1080]), 6], [tl - 0.1, cm.pt([1060, 1500]), 6], [tl + 0.3, cm.pt([905, 1400]), 8]), follow: 0.35, head: { expr: { from: "alarm", to: "shout", u: 0.6 * sm(t, tl - 0.1, 6) }, talk: x.talk("L19", t) } });
  let near = {}; if (t > tl - 0.34) { const S = quiet(() => SC.put("luz", view, cm, lo({}))).body.at.shoulderR, k = cm.k(420), up = track(t, 96, [tl - 0.34, -8, 13, 0.06]) * Math.PI / 180, fo = track(t, 100, [tl - 0.28, 16, 14, 0.06]) * Math.PI / 180, fs = sm(t, tl - 0.3, 12), a = lerp(0.6, 0.42, fs) * k, b = lerp(0.5, 0.33, fs) * k, El = add(S, a * Math.cos(up), a * Math.sin(up)); near = { at: add(El, b * Math.cos(fo), b * Math.sin(fo)), elbow: El, pose: "relax", to: "point", u: sm(t, tl - 0.14, 6), side: 1, sideAbs: true, layer: "front" }; }      // one clean arc from the shoulder: upper arm, forearm a little later, then the finger
  const luz = SC.put("luz", view, cm, lo(near));
  return SC.stage(view, t, { cam: cm, set: { sunStop: 1 - u }, people: [luz, nilo] });
}

// ---------------------------------------------------------------- 19 "I know."  the quietest shot
function S19(t, x) {
  const view = "KNOW", cm = SC.cam(view, { push: 1.1, at: [560, 820] }), t1 = x.t0 + 0.32, leg = cm.pt([840, 1420]), sis = cm.pt([-60, 660]);
  const her = SC.put("tunda", view, cm, { t, pose: "stand", sun: 0.7, at: { x: 585, y: 1640, k: 372, head: [655, -600] }, st: { arms: [] } }), u = sm(t, t1 + 0.1, 20);
  const kids = SC.pair("holdHands", view, cm, { t, luzPose: "overShoulder", niloPose: "bust", at: [150, 1420], luz: { by: "head", at: { head: [-105, 700], k: 368 }, head: { yaw: 135, expr: "pleading" } },
    nilo: { by: "head", at: { head: [430, 830], k: 360 }, lookAt: (q) => track(q, leg, [t1, sis, 16]), follow: 0, blink: pulse(t, t1 - 0.02, 4, 1, 5), head: { expr: { from: "stare", to: "iKnow", u: sm(t, t1 - 0.1, 16) }, yaw: lerp(28, -24, u), pitch: lerp(9, -4, u), roll: lerp(4, -4, u), talk: x.talk("L20", t) } } });
  return SC.stage(view, t, { cam: cm, people: [her, kids] });
}

// ---------------------------------------------------------------- 20 the hands come apart / 21 four hands
function letgo(t, x, cm, two) {
  const view = "LETGO", tl = x.cues.let_go, open = lin(t, tl - 4 * F, 24), S = (p) => cm.pt(p), ho = x.cues.hands_out, o1 = lin(t, ho[0], 20), o2 = lin(t, ho[1], 20), o3 = lin(t, ho[2], Math.max(20, (x.T[22] - 0.1 - ho[2]) * 30)), e3 = sm(t, ho[2], (x.T[22] - 0.1 - ho[2]) * 30);
  const kids = SC.pair("holdHands", view, cm, { t, open, away: cm.k(160),
    luz: { lookAt: (q) => (two ? track(q, S([360, 1080]), [x.t0 + 0.25, S([640, 480]), 10], [ho[0] + 0.3, S([250, 960]), 7], [ho[1] + 0.35, S([290, 1080]), 7], [ho[2] + 0.35, S([480, 900]), 8]) : track(q, S([486, 853]), [tl + 0.1, S([365, 1100]), 8])), head: { expr: two ? { from: "pleading", to: "alarm", u: sm(t, ho[0] + 0.25, 10) } : "pleading" }, st: { recoil: two ? track(t, 0.3, [ho[0] + 0.35, 0.55, 9]) : 0.3, sway: 1.2 * Math.sin(t * 1.4) } },
    nilo: { lookAt: (q) => (two ? track(q, S([620, 560]), [ho[2] + 0.4, S([600, 890]), 14]) : track(q, S([170, 800]), [tl + 0.06, S([340, 1120]), 10], [tl + 0.5, S([640, 520]), 12])), head: { expr: two ? { from: "closeToTears", to: "trust", u: sm(t, ho[2] + 0.4, 20) } : "closeToTears", talk: two ? 0 : x.talk("L21", t), ...(two ? { yaw: lerp(-15, 22, sm(t, ho[2] + 0.3, 20)) } : {}) } } });
  const sh = kids.nilo.at.shoulderR, z = cm.k(1), arms = [{ from: "underFar", grip: add(sh, 14 * z, 2 * z), elbow: S([612, 838]), hand: { pose: "onShoulder", side: -1 }, layer: "reach", cut: 0.55 }];
  if (two) {
    const ls = kids.luz.at.shoulderR, lw = kids.luz.at.wristR, m = kids.nilo.at.mouth;
    arms.push({ from: "underFar", grip: add(ls, 4 * z, 0), elbow: S([452, 700]), hand: { pose: "onShoulder", side: -1 }, layer: "reach", cut: 0.42, out: o1 });
    arms.push({ from: "underFar", grip: lw, elbow: S([520, 1010]), hand: { pose: "wristGrip", side: -1 }, layer: "reach", cut: 0.86, out: o2, top: o2 > 0.72 });
    arms.push({ from: "underNear", grip: add(m, lerp(150, 92, e3) * z, 14 * z), elbow: S([742, 1010]), hand: { pose: "offer", side: -1, shrimp: { k: 105 * z, ang: 8, side: -1, tuck: true } }, layer: "reach", cut: 0.4, out: o3 });
  }
  const her = SC.put("tunda", view, cm, { t, lookAt: (q) => (two ? track(q, S([170, 820]), [ho[1], S([486, 850]), 20]) : S([500, 860])), tilt: two ? 4 * sm(t, x.t0 + 0.3, 40) : 0, head: { expr: "loving", talk: two ? x.talk("L22", t) : 0 }, st: { arms } });
  return SC.stage(view, t, { cam: cm, people: [{ ...her, svg: her.under }, kids, her.hands], over: (Q) => (two ? "" : Q.set.spots.shrimp.map((p) => HD.shrimp({ x: p.x, y: p.y, k: p.k, side: -1 }).svg).join("")) });
}
const S20 = (t, x) => letgo(t, x, SC.cam("LETGO", { push: drift(x.u, 1.3, 1.42), at: [300, 1085], dx: -32 }), false);
const S21 = (t, x) => letgo(t, x, SC.cam("LETGO", { push: drift(x.u, 1.13, 1.18), at: [420, 900], dx: -14, dy: -46 }), true);

// ---------------------------------------------------------------- 22 "Wait! How many hands do you have?"
function S22(t, x) {
  const view = "LUZ", cm = SC.cam(view, { push: drift(x.u, 1, 1.05), at: [430, 960] }), tw = x.word("L23", 0), go = sm(t, tw - 0.12, 7);
  const nilo = SC.put("nilo", view, cm, { t, at: { head: [835, 1200], k: 330 }, lookAt: cm.pt([1000, 1480]), follow: 0, head: { expr: "stare", yaw: 26, pitch: 2, mouth: { name: "a", u: 0.4 } }, st: {} });
  const m = nilo.at.mouth, z = cm.k(1), gS = add(m, 160 * z, 10 * z), arm = herArm({ from: [1330, 1500], elbow: [1240, 1490], k: cm.k(350), hand: { pose: "offer", side: -1, grip: gS }, held: (at) => HD.shrimp({ x: at.grip[0], y: at.grip[1], k: 205 * z, side: -1, ang: 6, tuck: true, t: 0 }).svg });
  const luz = SC.put("luz", view, cm, { t, dx: track(t, -112, [tw - 0.12, -78, 7, 0.12]), dy: track(t, 0, [tw - 0.12, 12, 7, 0.12]), st: { lean: track(t, -2, [tw - 0.12, 6, 7, 0.12]), sh: go * 0.6, sway: track(t, 0, [tw, -4, 9, 0.3]) }, lookAt: cm.pt([980, 420]), follow: 0.4, head: { expr: { from: "clever", to: "shout", u: go }, talk: x.talk("L23", t) } });
  const g = luz.at.shoulderR, hold = herArm({ from: [1260, 700], elbow: [840, 860], k: cm.k(350), hand: { pose: "onShoulder", side: -1, grip: add(g, 6, 0) } });
  return SC.stage(view, t, { cam: cm, people: [luz, hold.svg, nilo, arm.svg] });
}

// ---------------------------------------------------------------- 23 the wreath: she counts her own hands and never gets to the end
function S23(t, x) {
  const view = "WREATH", c = x.cues.count_hands, up = x.cues.hands_up, cm = SC.cam(view, { push: drift(x.u, 1, 1.07), at: [330, 760] }), ups = up.map((q) => lin(t, q - 0.1, 60));
  // the wrists of the fan in the view's px (tunda.mjs FAN round the base of the neck): where the finger points and the eyes go
  const nk = [546, 874], fan = [[-1.27, -0.4], [1.29, -0.42], [-1.22, -1.3], [1.24, -1.3], [-0.86, -2], [0.88, -2], [0.03, -2.3]].map(([a, b]) => [nk[0] + a * 300, nk[1] + b * 300]), palm = [700, 1120];
  const seq = [[x.t0 - 1, palm], [c[1] - 0.12, fan[0]], [up[1] + 0.12, fan[1]], [up[2] + 0.42, fan[1]], [up[2] + 0.62, fan[2]], [up[3] + 0.35, fan[3]], [up[4] + 0.2, fan[4]], [c[3] - 0.1, palm], [up[5] + 0.5, fan[1]], [up[6] + 0.25, fan[6]]];
  const aim = (q) => track(q, palm, ...seq.map(([a, p]) => [a, p, 7])), A = aim(t), base = [476, 1130], d = Math.atan2(A[1] - base[1], A[0] - base[0]), jab = seq.reduce((v, [a]) => v + pulse(t, a + 0.12, 3, 1, 6), 0);
  const r = 62 + 26 * jab, tip = cm.pt([base[0] + Math.cos(d) * r * 1.5, base[1] + Math.sin(d) * r * 1.2]), deg = d * 180 / Math.PI;
  const sway = Math.sin(t * 0.85) * 1, no = Math.sin(clamp((t - c[2] + 0.05) / 0.62) * Math.PI * 4) * 7 * (1 - clamp((t - c[2] + 0.05) / 0.62)), lost = sm(t, up[3], 20);
  const her = SC.put("tunda", view, cm, { t, dx: 14 * sway, lookAt: (q) => cm.pt(aim(q)), follow: 0.6, nod: track(t, 9, [c[1], 2, 14], [c[3] - 0.1, 10, 10], [up[5] + 0.5, 1, 14]), turn: no * 1.6, tilt: 2.2 * Math.sin(t * 0.85 - 0.5) + 3 * lost * Math.sin(t * 1.7), blink: pulse(t, c[2] - 0.02, 5, 2, 6), head: { expr: { from: "counting", to: "delight", u: 0.55 * lost }, mouth: lips(t, [[c[0], "u", 0.42], [c[1], "e", 0.34], [c[2], "o", 0.26], [c[3], "u", 0.42]]) },
    st: { n: 4, ups, lean: 2.6 * sway, sway: 0.5 * Math.sin(t * 0.85 - 0.7), arm: { 0: { grip: tip, elbow: cm.pt([268, 1335]), hand: { pose: "point", side: 1, ang: clamp(deg, -100, 10), to: null } }, 1: { cut: 0.56 } } } });
  // the children: she gets him by the wrist, one step away
  const shy = 0.55 * sm(t, up[5] + 0.08, 7) + 0.45 * sm(t, up[6] + 0.08, 7) + 0.25 * pulse(t, up[5] + 0.08, 5, 1, 9) + 0.25 * pulse(t, up[6] + 0.08, 5, 1, 9);      // they shrink back when the last hands rise
  const go = sm(t, up[4], 26), step = sm(t, up[5] + 0.1, 30), ph = 0.12 + step, kd = (o = {}) => ({ t, pull: go * 0.9, luz: { dx: 50 + 44 * step - 8 * shy, dy: 6 * step, lookAt: cm.pt([300, 1330]), st: { phase: ph, sway: -2.5 * go - 2 * shy, sh: 0.9 * shy, lean: 5 - 5 * shy, ...(o.near ? { near: o.near } : {}) } }, nilo: { dx: 38 + 40 * step - 10 * shy, dy: 5 * step, turn: 6 * Math.sin(t * 0.6), st: { phase: ph + 0.4, sh: 0.9 * shy, lean: 5 - 4 * shy, far: { pose: "relax", W: [-66, -230] } } } });
  let kids = SC.pair("backPair", view, cm, kd()); const w = kids.nilo.at.wristL, s = kids.contact.hand; if (go > 0.001) kids = SC.pair("backPair", view, cm, kd({ near: { pose: "onShoulder", to: "wristGrip", u: sm(t, up[4] + 0.2, 10) * 0.999, grip: mid(s, w, go), side: 1, bend: 1, fit: 1.1 } }));
  return SC.stage(view, t, { cam: cm, set: { shade: 0.6 }, people: [her, kids] });
}

// ---------------------------------------------------------------- 24 the pull; a drum far away
function S24(t, x) {
  const view = "PULL", dr = x.cues.far_drum, cm = SC.cam(view, { push: drift(x.u, 1.2, 1.26), at: [560, 1330], dx: 82 }), z = cm.k(1), hit = dr.reduce((v, d) => v + pulse(t, d, 1, 1, 9), 0), tw = dr[3], jerk = dr.reduce((v, d, i) => v + pulse(t, d - 0.14 + i * 0.03, 5, 2, 9), 0), pull = clamp(0.25 + 0.35 * jerk + 0.08 * Math.sin(t * 3));
  const kids = SC.pair("pullArm", view, cm, { t, pull, luz: { head: { expr: "pleading" }, lookAt: cm.pt([840, 960]), dx: 92 - 10 * jerk }, nilo: { dx: -30 - 6 * jerk, lookAt: (q) => track(q, cm.pt([1060, 1000]), [tw + 0.12, cm.pt([330, 640]), 9]), follow: 0.35, head: { expr: { from: "dazed", to: "lipTwitch", u: sm(t, tw, 6) }, twitch: pulse(t, tw + 0.05, 3, 6, 8), yaw: lerp(44, 18, sm(t, tw + 0.2, 12)) }, st: { far: { pose: "open", W: [96, -300], bend: 1 } } } });
  const cnt = (q) => { const i = Math.max(0, Math.floor((q - x.t0) / 0.42)), h = [[590, 520], [800, 500], [860, 640], [630, 480], [720, 430]]; return mid(h[(i + 4) % 5], h[i % 5], sm(q, x.t0 + i * 0.42, 6)); };
  const her = SC.put("tunda", view, cm, { t, pose: "wreath", at: { x: 690, y: 1300, k: 124, head: [688, 610] }, lookAt: (q) => cm.pt(cnt(q)), follow: 0.9, head: { expr: "counting", mouth: lips(t, [[x.t0 + 0.3, "u", 0.25], [x.t0 + 1.2, "e", 0.25], [x.t0 + 2, "u", 0.25]]) }, st: { n: 9, ups: [0, 1, 1, 1, 1, 1, 1] } });                       // the ninth is the one with the shrimp, in front of us
  const m = kids.nilo.at.mouth, gS = [m[0] + 80 * z + 6 * Math.sin(t), m[1] + 14 * z], arm = herArm({ from: [gS[0] + 190 * z, gS[1] + 420 * z], elbow: [gS[0] + 92 * z, gS[1] + 250 * z], k: cm.k(200), hand: { pose: "offer", side: -1, grip: gS, ang: 24, bendMax: 72 }, held: (at) => HD.shrimp({ x: at.grip[0], y: at.grip[1], k: 128 * z, side: -1, ang: 14, tuck: true, t }).svg });
  const built = SC.setOf(view, t, { cam: cm, set: { shade: 0.5 } }); built.front = `<g transform="translate(0 ${(2.4 * hit).toFixed(1)})">${built.front}</g>`;
  const rings = dr.map((d, i) => { const u = lin(t, d, 24); return u > 0 && u < 1 ? MG.mudRipple({ x: cm.pt([330 + i * 26, 690], 0.45)[0], y: cm.pt([330, 690], 0.45)[1], k: 150, t, u, squash: 0.24 }) : ""; }).join("");
  return SC.stage(view, t, { cam: cm, built, under: rings, people: [her, kids, arm.svg] });
}

// ---------------------------------------------------------------- 25 "Uno, dos, tres ..." / 26 "Cuatro!"
const say25 = (x) => [[x.cues.say[0], "u", 0.5], [x.cues.say[1], "o", 0.42], [x.cues.say[2], "e", 0.38]];
function back(t, x, cm, last) {
  const view = "BACK", say = say25(x), held = x.cues.breath_held, cu = x.cues.cuatro, S = (p) => cm.pt(p), z = cm.k(1);
  const tq = last ? held + Math.max(0, t - cu + 0.06) : Math.min(t, held), walk = (tq - x.T[25]) * 1.35, bob = last ? 0 : -7 * Math.abs(Math.sin(Math.PI * walk)) * (1 - sm(t, held - 0.2, 6)), px = cm.dx / cm.push;
  const joy = last ? sm(t, cu - 2 * F, 6) : 0, laugh = last ? sm(t, cu + 0.34, 9) : 0, warm = last ? sm(t, cu + 0.1, 22) : 0;
  const pale = (c) => { const q = TL.person(c, 0.5); return { ...q, f: TL.mix(TL.mix(q.f, "#7c6a5c", 0.16), TL.mix(q.f, q.h, 0.24), warm), h: TL.mix(TL.mix(q.h, "#8c7a68", 0.2), q.h, warm) }; };
  const her = SC.put("tunda", view, cm, { t: tq, pose: "wreath", by: "head", shadow: false, dx: px, dy: bob * 0.3, lookAt: (q) => S([375 + px, 1035]), follow: 0.7, blink: 0, tilt: 5 * Math.sin(tq * 0.9), head: { expr: "counting", mouth: last ? null : lips(t, say, 3 * F) }, st: { n: 9, arm: { 0: { out: 0 }, 1: { out: 0 } } } });
  const kids = SC.pair("holdFace", view, cm, { t: tq, close: 0.8, sunStop: last ? 1 - joy : sm(t, held, 6),
    luz: { dx: px, dy: bob, lookAt: S([700 + px, 1010]), follow: 0.2, st: { phase: walk, sway: 2 * Math.sin(walk * Math.PI) }, head: last ? { expr: { from: "pleading", to: "laugh", u: laugh } } : { expr: "pleading", mouth: lips(t, say) }, nod: last ? 4 * laugh * Math.sin((t - cu) * 9) : 0 },
    nilo: { dx: px, dy: bob * 0.8, lookAt: S(last ? [330 + px, 930] : [360 + px, 1040]), follow: 0.2, blink: last ? 0 : undefined, st: { colours: { nilo: pale(C.nilo), shirt: TL.person(C.shirt), patch: TL.person(C.patch), shorts: TL.person(C.shorts) } },
      head: { colours: { skin: pale(C.nilo) }, ...(last ? { expr: { from: "dazed", to: "shoutCuatro", u: joy }, ...(joy < 0.5 ? { mouth: { name: "u", u: 0.6 * (1 - joy * 2) } } : { talk: x.talk("L26", t) }) } : { expr: "dazed", mouth: t > held ? { name: "u", u: 0.6 * sm(t, held + 0.25, 14) } : null }) }, nod: last ? -5 * pulse(t, cu - 0.05, 5, 6, 12) : track(t, 3, [say[2][0], 0, 14]) } });
  return SC.stage(view, t, { cam: cm, set: { shade: 0.45, sunStop: last ? 1 - joy : sm(t, held, 8) }, people: [her, kids] });
}
const S25 = (t, x) => back(t, x, SC.cam("BACK", { push: drift(x.u, 1, 1.05), at: [530, 960], dx: -150 * Math.min(1, (Math.min(t, x.cues.breath_held) - x.t0) / (x.cues.breath_held - x.t0)) }), false);
const S26 = (t, x) => back(t, x, SC.cam("BACK", { push: drift(x.u, 1.36, 1.43), at: [538, 1179], dx: 0 }), true);

const ALL = { 17: S17, 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26 };
export function draw(shot, t, x) { return ALL[shot](t, x); }
