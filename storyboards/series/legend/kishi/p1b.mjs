// Kishi board slice p1b = shots 5-9 (SHOT-SPEC-P1.md lines 98-199, SPEC-DECISIONS.md wins). Exports shots = [{ shot, draw(t, x) }] (board.mjs header).
// 5 the gourd held out over the fire | 6 "Goodnight" two-shot, she rises | 7 he backs away, she waves | 8 from behind at the gap, the eye | 9 the girl alone, footprints, the wind.
// Every number comes from the spec; solved ones (shot 5 hand, shot 7 end point, shot 8 framing B, shot 9 framing 3) are solved at module load from the libs.
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as KY from "../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import * as KPE from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import * as KPR from "../../../../tools/svg2d/lib/legend-kishi-props.mjs";
import { resetIds as stockReset, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => sm((t - a) / (b - a));
const PI2 = Math.PI * 2;

// ---------------------------------------------------------------- people (module level, one of each)
const KISHI = KC.kishi(), GIRL = KPE.girl(), SIS = KPE.sister();
const AK = actor(KISHI, { dir: 1 }), AKL = actor(KISHI, { dir: -1 }), AG = actor(GIRL, { dir: -1 }), AS = actor(SIS, { dir: 1 });
const SIT = AG.sit(15.49), GREACH = AG.reach(2.6), KREACH = AK.reach(2.6), KSTAND6 = AKL.stand(1.57), KWALK = AK.walk(2), KSTAND8 = AK.stand(3.53), SSTAND = AS.stand(3.53), GSTAND9 = AG.stand(7.33);

// ---------------------------------------------------------------- helpers
// SPEC-P1 rules: wrong wind from board time 0.30; breathing part. x.T is already the KW.SHOT_T form { 1..30, END }.
const wind = (t, face = 0) => ({ sway: t >= 0.30 ? PI2 * 0.5 * (t - 0.30) : null, swayAmp: 1 + 1.5 * sm((t - 0.30) / 0.7), part: 0.06 + 0.06 * Math.sin(PI2 * 0.5 * (t - 0.30)) + 0.15 * clamp(face, 0, 1) });
let LT = null;
const fireAt = (x, t) => { if (!LT) LT = KW.light(x.T); return LT.level("yardFire", t); };
// run fn with __HEADLOG / __HANDLOG captured (and forwarded to whoever else collects them: armcheck, facecheck)
function capture(fn) {
  const pH = globalThis.__HEADLOG, pN = globalThis.__HANDLOG, H = [], N = [];
  globalThis.__HEADLOG = H; globalThis.__HANDLOG = N;
  const svg = fn();
  if (Array.isArray(pH)) pH.push(...H); if (Array.isArray(pN)) pN.push(...N);
  globalThis.__HEADLOG = pH; globalThis.__HANDLOG = pN;
  return { svg, heads: H, hands: N };
}
const headOf = (cap, owner) => cap.heads.find((h) => h.owner === owner)?.head;
const inFrame = (p) => p && p[0] > -40 && p[0] < 1120 && p[1] > -40 && p[1] < 1960;
function frame(t, x, o, mk) {
  LK.resetIds(); LK.mood(o.threat); stockReset(); KPR.resetIds?.();
  const S = KY.yard({}, t, { view: o.view, night: 1, fire: fireAt(x, t), embers: 0, door: 1, footprints: !!o.footprints });
  const mid = mk(S);
  return S.back + mid + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(o.seed ?? 5);
}
const KD = (cap, pose, at, st) => KC.draw(KISHI, pose, at, st);
const gourd = (x, y, k, st, t) => KPR.prop("honeyGourd", x, y, k, { plug: true, ...st }, t);

// ---------------------------------------------------------------- SHOT 5 (solved: restX / floor y of the reach hand)
const K5 = 480, YAW5 = 90;
const reachHand = (hands) => hands.reduce((a, b) => (b.grip[1] < a.grip[1] ? b : a));
const P5 = (() => { const c = capture(() => KC.draw(KISHI, play(1.3, KREACH).pose, { x: 0, y: 0, k: K5, yaw: YAW5, on: "floor" }, { face: 0 })); const g = reachHand(c.hands).grip; return { dx: 640 - g[0], fy: 1060 - g[1] }; })();
function shot5(t, x) {
  const u = (t - 10.15) / 1.77, cx = lerp(540, 520, sm(u)), view = KW.view("Y-INSERT", { C: [40, 520, 135], yaw: 60, pitch: 8, F: 1700, cy: 960, cx });
  return frame(t, x, { view, threat: -0.4, seed: 51 }, () => {
    const tc = t - 10.15 + 0.30, pose = play(tc, KREACH).pose, w = wind(t, 0);
    const at = { x: P5.dx + (cx - 540), y: P5.fy, k: K5, yaw: YAW5, on: "floor" };
    const c = capture(() => KC.draw(KISHI, pose, at, { face: 0, front: "sweet", rim: false, ...w }));
    const h5 = headOf(c, "kishi"); if (inFrame(h5)) x.face(h5[0], h5[1], 60);   // OPEN: at yaw 90 the face stays in frame at the left edge
    const g = reachHand(c.hands).grip, gx = g[0], gy = g[1];   // the hand log is absolute screen px
    // gourd body point (0,-9) on the palm: origin 9 cm (k px each) below the grip; drawn first so the fingers lie over its base
    return gourd(gx, gy + 9 * K5 / 25.5, K5 / 25.5, { honey: clamp(u), lit: 1 }, t) + c.svg;
  });
}

// ---------------------------------------------------------------- SHOT 6
function shot6(t, x) {
  const u = (t - 11.92) / 1.57, view = KW.view("Y-TWO", { cx: 640, F: lerp(1500, 1560, sm(u)) });
  return frame(t, x, { view, threat: 0.1, seed: 61 }, (S) => {
    const hk = S.at.him1, gs = S.at.girlStool, w = wind(t, 0);
    const kp = play(t - 11.92, KSTAND6), gp = play(t + 2.0, SIT);
    const kpose = { ...kp.pose, expr: { state: "talk", talk: x.talk("L06", t) } };
    const gpose = { ...gp.pose, expr: { state: "calm", up: 0.8 } };
    const gyaw = 60 * ramp(t, 13.0, 13.45);   // FIX-1 S6: yaw 0 while she rises, then turns
    const gc = capture(() => drawStock(GIRL, gpose, { x: gs.x, y: gs.y, k: gs.khh, yaw: gyaw, on: "floor" }));
    const kc = capture(() => KC.draw(KISHI, kpose, { x: hk.x, y: hk.y, k: hk.khh, yaw: -60, on: "floor" }, { face: 0, front: "sweet", ...w }));
    for (const [c, id] of [[kc, "kishi"], [gc, "girl"]]) { const h = headOf(c, id); if (inFrame(h)) x.face(h[0], h[1], 60); }
    const gq = S.cam.project(KW.at(-35, 650)), gk = S.k(-35, 650) / 25.5;
    return gourd(gq.x, gq.y, gk, { honey: 1, lit: -1 }, t) + gc.svg + kc.svg;
  });
}

// ---------------------------------------------------------------- SHOT 7
// the walk clip's outward half: tOut = first clip time where x stops increasing (step-turn start; never shown)
// FIX-1 F8: tOut = the step-turn start (x stops increasing AFTER the travel began, x > 0.5; the old scan hit the 0.47 s settle blip). The out-walk is ~1 s of clip, so it is played in
// reverse at half rate (R7 0.5: 1.97 s = 0.985 clip s ~ 41 cm ~ 21 cm/s), yaw held profile to screen right: he faces the girl and the fire and backs toward the gap.
const R7 = 0.5, YAW7 = 90;
const tOut = (() => { let prev = -1e9, t = 0, go = false; for (; t < KWALK.dur; t += 1 / 60) { const q = play(t, KWALK).x; if (q > 0.5) go = true; if (go && q < prev - 1e-6) break; prev = Math.max(prev, q); } return t - 1 / 60; })();
const xEnd7 = play(tOut - 1.97 * R7, KWALK).x;
function shot7(t, x) {
  const u = (t - 13.49) / 1.97, view = KW.view("Y-LOW", { F: lerp(1100, 1150, sm(u)) });
  return frame(t, x, { view, threat: 0.4, seed: 71 }, (S) => {
    const gs = S.at.girlStool, w = wind(t, 0), k7 = S.k(0, 880), ep = S.cam.project(KW.at(0, 880));
    const tc = tOut - (t - 13.49) * R7, kp = play(Math.max(tc, 0), KWALK);
    const feetX = ep.x + (kp.x - xEnd7) * k7;
    const gp = play(t - 13.49 + 0.62, GREACH);
    const gc = capture(() => drawStock(GIRL, gp.pose, { x: gs.x, y: gs.y, k: gs.khh, yaw: gp.yaw, on: "floor" }));
    const kc = capture(() => KC.draw(KISHI, { ...kp.pose, expr: kp.pose.expr }, { x: feetX, y: ep.y, k: k7, yaw: YAW7, on: "floor" }, { face: 0, front: "sweet", ...w }));
    for (const [c, id] of [[kc, "kishi"], [gc, "girl"]]) { const h = headOf(c, id); if (inFrame(h)) x.face(h[0], h[1], 60); }
    const gq = S.cam.project(KW.at(-35, 650)), gk = S.k(-35, 650) / 25.5;
    return gourd(gq.x, gq.y, gk, { honey: 1, lit: -1 }, t) + gc.svg + kc.svg;
  });
}

// ---------------------------------------------------------------- SHOT 8
const YAW8 = 140;
const plan8 = (t) => (t < 17.46 ? lerp(880, 960, sm((t - 15.46) / 2.0)) : lerp(960, 975, sm((t - 17.46) / 1.53)));
// head of the back-3/4 stand per unit k (probe at k 1000), for the framing-B solve
const headOff = (yaw, KISH, person, pose) => { const c = capture(() => (KISH ? KC.draw(person, pose, { x: 0, y: 0, k: 1000, yaw, on: "floor" }, { face: 0 }) : drawStock(person, pose, { x: 0, y: 0, k: 1000, yaw, on: "floor" }))); const h = headOf(c, person.owner); return [h[0] / 1000, h[1] / 1000]; };
const HO8 = headOff(YAW8, true, KISHI, play(0, KSTAND8).pose);
const headAt = (view, ho, px, py) => { const cam = KW.camera(view), q = cam.project(KW.at(px, py)), k = 25.5 * q.s; return [q.x + ho[0] * k, q.y + ho[1] * k]; };
const VB = (() => {   // framing B: yaw by bisection so head x = 540 at 17.46, then cy offset so head y = 960
  const base = KW.view("G-BACK", { F: 2400 }); let lo = base.yaw - 25, hi = base.yaw + 25;
  const hx = (yaw) => headAt({ ...base, yaw }, HO8, -12, 960)[0];
  const sgn = Math.sign(hx(hi) - hx(lo)) || 1;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if ((hx(m) - 540) * sgn > 0) hi = m; else lo = m; }
  const yaw = (lo + hi) / 2, v1 = { ...base, yaw }, hy = headAt(v1, HO8, -12, 960)[1];
  return { yaw, cy: base.cy + (960 - hy) };
})();
function shot8(t, x) {
  const u = t - 15.46, A = t < 17.46;
  const view = A ? KW.view("G-BACK", { cy: 1250, F: lerp(1450, 1650, sm(u / 2.0)) }) : KW.view("G-BACK", { F: lerp(2400, 2500, sm((t - 17.46) / 1.53)), yaw: VB.yaw, cy: VB.cy });
  return frame(t, x, { view, threat: 0.8, seed: 81 }, (S) => {
    const py = plan8(t), q = S.cam.project(KW.at(-12, py)), k = S.k(-12, py);
    const face = KC.faceAt(u, [[0.40, 1], [2.60, 0]]);
    const look = t < 16.40 ? 0 : t < 16.90 ? lerp(0, -0.6, (t - 16.40) / 0.5) : t < 17.60 ? -0.6 : t < 18.00 ? lerp(-0.6, 0.2, sm((t - 17.60) / 0.4)) : 0.2;
    const kc = capture(() => KC.draw(KISHI, play(u, KSTAND8).pose, { x: q.x, y: q.y, k, yaw: YAW8, on: "floor" }, { face, look, rim: true, front: "sweet", ...wind(t, face) }));
    let sis = "";
    if (A) { const d = S.at.doorway, sc = capture(() => drawStock(SIS, play(u, SSTAND).pose, { x: d.x, y: d.y, k: d.khh, yaw: 0, on: "floor" })); sis = sc.svg; const h = headOf(sc, "sister"); if (inFrame(h)) x.face(h[0], h[1], 40); }
    const kh = headOf(kc, "kishi"); if (inFrame(kh)) x.face(kh[0], kh[1], 60);
    return sis + kc.svg;
  });
}

// ---------------------------------------------------------------- SHOT 9
const GY9 = 985, YAW9 = -10;
const HO9 = headOff(YAW9, false, GIRL, play(0, GSTAND9).pose);
const V9 = { 1: (t) => KW.view("G-OUT", { cy: 1000, F: lerp(2000, 2200, sm((t - 18.99) / 2.41)) }),
  2: (t) => KW.view("G-OUT", { C: [0, 1150, 110], pitch: 38, F: lerp(1500, 1650, sm((t - 21.40) / 2.40)), cy: 960 }) };
const CY9 = (() => { const base = KW.view("G-OUT", { F: 2600 }), hy = headAt(base, HO9, 0, GY9)[1]; return base.cy + (900 - hy); })();
V9[3] = (t) => KW.view("G-OUT", { F: lerp(2600, 2700, sm((t - 23.80) / 2.52)), cy: CY9 });
function shot9(t, x) {
  const view = t < 21.40 ? V9[1](t) : t < 23.80 ? V9[2](t) : V9[3](t);
  return frame(t, x, { view, threat: 0.5, footprints: true, seed: 91 }, (S) => {
    const q = S.cam.project(KW.at(0, GY9)), k = S.k(0, GY9);
    const tN = x.word("L08", "none", 0), tE = x.wordEnd("L08", "back", 0);
    const wnd = ramp(t, tN, tN + 0.40) * 0.5 * (1 - ramp(t, tE - 0.10, tE + 0.40));
    const gp = play(t - 18.99, GSTAND9), pose = { ...gp.pose, cloth: { ...gp.pose.cloth, run: wnd }, expr: { state: "calm", look: -0.7 } };
    const c = capture(() => drawStock(GIRL, pose, { x: q.x, y: q.y, k, yaw: YAW9, on: "floor" }));
    const h = headOf(c, "girl"); if (inFrame(h)) x.face(h[0], h[1], 60);
    return c.svg;
  });
}

export const shots = [{ shot: 5, draw: shot5 }, { shot: 6, draw: shot6 }, { shot: 7, draw: shot7 }, { shot: 8, draw: shot8 }, { shot: 9, draw: shot9 }];
