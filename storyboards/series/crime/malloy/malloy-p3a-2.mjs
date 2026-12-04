// Iron Mike Malloy board, slice p3a-2: S46-S48 (86.80-93.88 s at 1x). Build thread 5, 4 Dec 2026. Spec: SHOT-SPEC-P3.md S46-S48.
// Contract: BOARD-CONTRACT.md. Libs imported directly, no lib edits. Local helpers (lib gaps):
//   yawFor (facing vector -> kit yaw for a camera), barFig (kit figure as a barSet actor), holdProp (prop in a hand via handOf + heldProp),
//   solveHand (finite-difference Newton: wrist to a pixel), doorSnow (local flakes at the open door), camSolve (S46 camera, see CAMS below).
// CAMERAS (px targets win, Director's answer 1). A12b46 as filed in barcams.mjs put the eye 0.15 m behind the glass (near-plane clip); S46 uses a
//   local mkCam SOLVED to the spec px (glass (700,1520), end stool (720,1700), agent (760,860)): C [2.102,1.572,0.558] T [1.76,0.879,7.401] f3 1666 (eye held at z 0.56 so the 0.065 dolly, 0.12 clipped the glass, stays clear).
//   S47 = camFor("A1D"), S48 = camFor("A1E"), both dollied with O.dolly (TONE is lost on a dolly copy: o.exposure is passed per shot).
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, walk, handOf } from "../../../../tools/svg2d/lib/kit.mjs";
import { heldProp, gripTarget } from "../../../../tools/svg2d/lib/contacts.mjs";
import { mikeCh, CRUTCH } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, insuranceCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { card, toCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, q) => a + (b - a) * q;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const MC = mikeCh("C"), TONY = tonyCh(), TONY47 = tonyCh({ towel: false }), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh(), INS = insuranceCh();
const HM = { mike: 0.47, tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0, plain: 1.7 / 3.4 };   // metres per hh
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const yawFor = (K, fx, fz) => Math.atan2(dot([fx, 0, fz], K.r), -dot([fx, 0, fz], K.f)) * 180 / Math.PI;   // 0 faces the camera, 90 screen right
const GLASS = { w: 100, h: 130, fill: "#E9B676" };
const CAM46 = mkCam([2.102, 1.572, 0.558], [1.76, 0.879, 7.401], 1666);
const T46 = [1.76, 0.879, 7.401];
const G46 = 0.001 * CAM46.f3 / toCam(CAM46, [2.15, 1.0725, 1.5])[2];   // the tumbler card's px scale at S46's start camera

// a kit figure as a barSet actor; ex(K, S, kf, at) returns extra svg drawn after it (held props)
function barFig(ch, hm, pose, at3, face, yawOf, owner, ex, bias = 0) {
  return { at: at3, bias, draw: ({ K, S, k }) => {
    const kf = k * hm, at = { x: S[0], y: S[1], k: kf, yaw: yawOf(K), owner };
    if (face) face(S[0], S[1] - 2.95 * kf, 0.62 * kf);
    const sh = `<ellipse cx="${n(S[0])}" cy="${n(S[1] + 2)}" rx="${n(0.7 * kf)}" ry="${n(0.16 * kf)}" fill="#0C0806" opacity="0.38"/>`;
    return sh + drawFigure(ch, pose, at) + (ex ? ex(K, S, kf, at) : "");
  } };
}
// a prop in a figure's hand: translate to the hand's grip, scale k (prop units -> px), rotate rot
function holdProp(ch, pose, at, S, name, o, k, rot = 0, id = name) {
  const h = handOf(ch, pose, at, S), hp = heldProp({ id, hand: h, by: id, grip: R.PROP_INFO[name].grip, k, turn: false, rot0: rot });
  return `<g transform="translate(${n(hp.x)} ${n(hp.y)}) rotate(${n(rot)}) scale(${n(k)})">${R[name](o)}</g>`;
}
// Newton on the hand's at.x / at.y (body hh) so the wrist lands on pixel (tx, ty); the elbow follows
function solveHand(ch, pose, at, S, tx, ty, z, el) {
  const sg = S === "R" ? -1 : 1, hand = pose.hands[S] || {};
  let ax = hand.at ? hand.at[0] : sg * 0.8, ay = hand.at ? hand.at[1] : 1.5;
  const wr = (x, y) => { pose.hands[S] = { ...hand, at: [x, y, z], elbow: el(x, y) }; const h = handOf(ch, pose, at, S).wrist; return [h.x, h.y]; };
  let best = [ax, ay], bw = wr(ax, ay), be = Math.hypot(tx - bw[0], ty - bw[1]);
  for (let i = 0; i < 24 && be > 1; i++) {
    const w0 = wr(ax, ay), e = 0.03, wx = wr(ax + e, ay), wy = wr(ax, ay + e);
    const a = (wx[0] - w0[0]) / e, c = (wx[1] - w0[1]) / e, b = (wy[0] - w0[0]) / e, d = (wy[1] - w0[1]) / e, det = a * d - b * c;
    const rx = tx - w0[0], ry = ty - w0[1];
    if (Math.abs(det) < 1e-3) { ax += 0.05 * Math.sign(rx) * (S === "R" ? -1 : 1); ay += 0.05 * Math.sign(ry); continue; }
    let dx = (d * rx - b * ry) / det, dy = (-c * rx + a * ry) / det; const m = Math.hypot(dx, dy); if (m > 0.3) { dx *= 0.3 / m; dy *= 0.3 / m; }
    ax = cl(ax + dx, -3, 3); ay = cl(ay + dy, 0.5, 3.6);
    const w1 = wr(ax, ay), er = Math.hypot(tx - w1[0], ty - w1[1]); if (er < be) { be = er; best = [ax, ay]; }
  }
  ax = best[0]; ay = best[1];
  wr(ax, ay);
  return pose;
}
// snow blowing in at the open door: deterministic flakes round a pixel, a = strength 0..1, w = age
function doorSnow(K, a, w) {
  if (a <= 0.01) return "";
  const c = O.proj(K, [2.65, 0.9, 7.15]); if (!c) return "";
  const s0 = K.f3 / toCam(K, [2.65, 0.9, 7.15])[2];
  let s = "";
  for (let i = 0; i < 26; i++) {
    const q = (i * 0.137 + w * (0.9 + (i % 5) * 0.12)) % 1, ph = i * 2.4;
    const x = c[0] + s0 * (0.5 * Math.sin(ph) - 0.9 * q + 0.15 * Math.sin(w * 7 + ph)), y = c[1] + s0 * (0.5 * Math.cos(ph * 1.3) * 0.8 + 1.1 * q * q);
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.014 * s0 * (1.2 - 0.5 * q) + 1.5)}" fill="#F2F7FF" opacity="${n(a * (1 - q) * 0.9)}"/>`;
  }
  return s;
}
const glassPose = (hand, at, el, pose = "grip") => ({ at, elbow: el, pose, glass: GLASS, ...hand });

// ================================================================ S46 86.80-90.15 no body, no certificate, no money
export const shots = [];
{
  const gang = [
    { ch: TONY, hm: HM.tony, key: "tony", at: [1.6, 0, 5.28], face: "scheme", id: "t" },
    { ch: RED, hm: HM.red, key: "red", at: [1.12, 0, 5.8], face: "grin", id: "r" },
    { ch: UT, hm: HM.undertaker, key: "undertaker", at: [0.82, 0, 5.5], face: "smile", id: "u" },
    { ch: FRUIT, hm: HM.fruit, key: "fruit", at: [0.5, 0, 6.15], face: "eager", id: "f" },
  ];
  shots.push({
    id: "46", at: 86.80, end: 90.15, cap: cap(CY, "No body.|No death certificate.|No money."),
    fn: (u, x) => {
      const K = O.dolly(CAM46, 0.065 * E(u / 3.35), T46);
      const up = ramp(u, 0.30, 0.60), turn = ramp(u, 0.95, 1.2);          // 87.10 glasses up, 87.75 turn to the agent
      const slam = u >= 2.75;   // the door swings shut 2.75-3.10 (eased, no jump)
      const dv = u < 2.30 ? 0 : lerp(0.85, 0, ramp(u, 2.75, 3.10)) * ramp(u, 2.30, 2.50);
      const light = u >= 2.30 && dv > 0.03 ? "O" : "N";
      const frz = u >= 2.75;
      const actors = gang.map((g) => {
        const fx = lerp(0.6, 1.0, turn), fz = lerp(-3.1, -0.25, turn);
        const e = g.face === "scheme" ? (frz ? "narrow" : u > 2.0 ? "glare" : "scheme") : g.face === "grin" ? (turn > 0.5 ? "off" : "grin") : g.face === "smile" ? (turn > 0.5 ? "mourn" : "smile") : (turn > 0.5 ? "dull" : "eager");
        const pose = { ...stand(u, { contra: g.id === "t" ? 1 : 0, blinks: [1.1 + (g.id === "r" ? 0.4 : 0)] }, g.key), expr: { s: e, look: [lerp(0.4, 0.8, turn), 0.1] } };
        const rest = [-0.78, 1.5, 0.35], raised = [-0.55, 2.85, 0.95];
        let at = raised.map((v, i) => lerp(rest[i], v, up));
        if (g.id === "t" && u >= 2.55) { const q = ramp(u, 2.55, 2.70); at = [lerp(raised[0], -0.32, q), lerp(raised[1], 2.74, q), lerp(raised[2], 0.62, q)]; }
        pose.hands = { ...pose.hands, R: glassPose({}, at, [-0.95, at[1] - 0.8, 0.1]) };
        if (g.id === "t") pose.hands.L = { at: [0.62, 1.95, 0.55], elbow: [0.95, 1.4, 0], pose: "grip" };
        const ex = g.id === "t" ? (K2, S2, kf, at2) => {
          const fist = ramp(u, 2.7, 3.0);
          return `<g transform="translate(${n(S2[0])} ${n(S2[1])}) rotate(${n(-4 * fist)}) translate(${n(-S2[0])} ${n(-S2[1])})">` + holdProp(TONY, pose, at2, "L", "propPolicy", { crumple: fist }, 0.0015 * (kf / HM.tony) * 1, 0, "policy") + `</g>`;
        } : null;
        return barFig(g.ch, g.hm, pose, g.at, (a, b, r) => x.K.face(a, b, r), (K2) => yawFor(K2, fx, fz), g.id + "46", ex);
      });
      // the agent at the door: faces the gang, shakes his head twice 87.75-88.35, case shut 88.95, turns out 89.10, gone through the door by 89.35
      const walkQ = ramp(u, 2.35, 2.90), az = lerp(7.0, 7.62, walkQ), ax = lerp(2.62, 2.7, walkQ);
      const aturn = ramp(u, 2.10, 2.65), shake = (u > 0.95 && u < 1.55) ? 22 * Math.sin((u - 0.95) / 0.6 * Math.PI * 4) : 0;
      const apose = { ...(walkQ > 0 && walkQ < 1 ? walk(u, { gait: "quiet" }, "plain") : stand(u, { contra: 0 }, "plain")), expr: "calm" };
      apose.head = { yaw: shake };
      apose.hands = { ...apose.hands, R: { at: [-0.62, 1.55, 0.4], elbow: [-0.9, 1.5, 0], pose: "grip" } };
      const shut = 0;
      if (u < 2.95) { const ag = barFig(INS, HM.plain, apose, [ax, 0, az], (a, b, r) => x.K.face(a, b, r), (K2) => yawFor(K2, lerp(-1, 0.1, aturn), lerp(-0.45, 1, aturn)), "ins46",
        (K2, S2, kf, at2) => holdProp(INS, apose, at2, "R", "propBriefcase", { open: 0 }, 0.0011 * (kf / HM.plain), 0, "case"));
        const d0 = ag.draw, fade = 1 - ramp(u, 2.70, 2.92); ag.draw = (c) => `<g opacity="${n(fade)}">${d0(c)}</g>`; actors.push(ag); }
      let s = barSet(K, x.t, { light, door: dv, actors, hide: ["barprops"], exposure: 1.5 });
      // Mike's glass, half full: a screen overlay at (700,1520) (director call), fixed so the dolly cannot move or clip it
      s += `<ellipse cx="700" cy="1526" rx="${n(0.8 * G46)}" ry="${n(0.16 * G46)}" fill="#0C0806" opacity="0.4"/><g transform="translate(700 1520) scale(${n(G46)})">${R.propTumbler({ level: 0.5, glint: 1 })}</g>`;
      s += doorSnow(K, u >= 2.30 ? (u < 2.75 ? 1 : 1 - ramp(u, 2.75, 3.3)) : 0, (u - 2.3) * 1.6);
      return s;
    },
  });
}

// ================================================================ S47 90.15-92.10 three weeks later, he is back (A1D)
shots.push({
  id: "47", at: 90.15, end: 92.10, cap: cap(CY, "Three weeks later,|he was back.|Broken bones and all."),
  fn: (u, x) => {
    const base = camFor("A1D"), K = O.dolly(base, 0.12 * E(u / 1.95), CAM_INFO.A1D.T);
    const bump = ramp(u, 0.30, 0.42), wide = ramp(u, 0.42, 0.75);   // 90.45 bump open an inch, then wide
    const dv = 0.09 * bump + 0.76 * wide;
    const light = u < 0.30 ? "N" : "O";
    const tipIn = ramp(u, 0.60, 1.0), plant = ramp(u, 1.0, 1.05);   // 90.75 tip in, 91.20 planted
    const actors = [];
    // the crutch (Mike's, costume C) poking in: tip at the anchor, lifted until it plants
    if (u > 0.58) actors.push({ at: [2.62, 0, 7.12], draw: ({ K: K2 }) => { const p = [lerp(2.78, 2.55, tipIn), 0.16 * (1 - plant), lerp(7.5, 7.12, tipIn)]; return card(K2, p, 0.001, () => R.propCrutch({}), { ay: 0 }) || ""; } });
    // the crushed hat brim peeks round the door edge at 91.60
    if (u > 1.4) actors.push({ at: [2.45, 1.6, 7.2], draw: ({ K: K2 }) => card(K2, [lerp(2.62, 2.38, ramp(u, 1.45, 1.75)), 1.55, 7.2], 0.0009, () => R.propBowler({ crumple: 0.6 }), { ay: 0 }) || "" });
    let s = barSet(K, x.t, { light, door: dv, actors, hide: ["barprops"], exposure: 1.3 });
    // the untouched tumbler: a fixed screen overlay (the set's one slid toward the lens with the dolly and clipped away)
    s += `<ellipse cx="654" cy="1246" rx="78" ry="15" fill="#0C0806" opacity="0.4"/><g transform="translate(654 1240) scale(0.95)">${R.propTumbler({ level: 0.5, glint: 1 })}</g>`;
    s += doorSnow(K, ramp(u, 0.35, 0.7) * (1 - ramp(u, 1.7, 1.95) * 0.5), (u - 0.3) * 1.5);
    // Tony foreground: shoulder, forearm, hand on the whiskey bottle (screen overlay, so the dolly does not run through him)
    const TK = 330, tat = { x: 1095, y: 1662, k: TK, yaw: 180, owner: "tony47" };
    const grab = ramp(u, 1.25, 1.5), lift = ramp(u, 1.4, 1.6);
    const pose = { ...stand(u, { contra: 0 }, "tony"), expr: "grim" };
    pose.hands = { ...pose.hands };
    const bottle = { x: 850, y: 1330 - 18 * lift }, kb = 0.82, grip = [bottle.x, bottle.y + R.PROP_INFO.propWhiskey.grip[1] * kb];
    const gt = gripTarget({ grip: [grip[0] - 46 * (1 - grab), grip[1] + 12 * (1 - grab)], pose: grab > 0.5 ? "grip" : "open", scale: 0.4 * 1.1, ang: 0 });
    pose.hands.L = { ...(pose.hands.L || {}), pose: grab > 0.5 ? "grip" : "open", at: [0.8, 1.5, 0.3], elbow: [1.0, 2.0, 0] };
    solveHand(TONY, pose, tat, "L", gt.x, gt.y, 0.3, (hx, hy) => [hx + 0.35, hy + 0.9, -0.4]);
    pose.hands.L.pose = grab > 0.5 ? "grip" : "open";
    const push = 1 + 0.05 * E(u / 1.95);
    s += `<g transform="translate(540 960) scale(${n(push)}) translate(-540 -960)">`;
    s += `<ellipse cx="${n(bottle.x)}" cy="1334" rx="70" ry="14" fill="#0C0806" opacity="0.4"/>`;
    s += `<g transform="translate(${n(bottle.x)} ${n(bottle.y)}) scale(${kb})">${R.propWhiskey({ level: 1 })}</g>`;
    s += drawFigure(TONY47, pose, tat);   // TONY47: no shoulder towel here (its red-striped tube read as a second cream sleeve over the forearm)
    s += `</g>`;
    return s;
  },
});

// ================================================================ S48 92.10-93.88 he hobbles back in, Tony pours (A1E, hero I9)
shots.push({
  id: "48", at: 92.10, end: 93.88,
  fn: (u, x) => {
    const base = camFor("A1E"), K = O.dolly(base, 0.10 * E(u / 1.78), CAM_INFO.A1E.T);
    const dv = u < 0.5 ? 0.85 : 0.85 * (1 - ramp(u, 0.5, 0.9));     // the door swings shut 92.60-93.00
    const light = u < 0.9 ? "O" : "N";
    // Mike: world path door -> (2.6, 0, 3.13), crutch step cadence 0.45 s, dip on the crutch
    const hop = [0.05, 0.40, 0.75].reduce((a, w0) => a + E((u - w0) / 0.30) / 3, 0);   // three crutch hops: body surges while the foot swings, pauses at each plant (0.35 s beat)
    const arrive = hop, mz = lerp(6.9, 3.13, arrive), mx = lerp(2.68, 2.6, arrive);
    const walking = u < 1.05 + 0.5;
    const dip = u > 0.05 && u < 1.05 ? 0.5 * (1 + Math.cos(u / 0.35 * 2 * Math.PI)) : 0;
    const beam = u >= 0.7;
    const mpose = { ...(walking ? walk(u, { gait: "quiet", steps: 3, tune: { T: 0.7, stance: 0.4, step: 0.5, clear: 0.12 } }, "mike") : stand(u, { contra: 0, blinks: [1.3] }, "mike")), expr: beam ? "beam" : "calm" };
    const sh = [-0.74, 2.35, 0], peg = CRUTCH.peg();
    const nod = ramp(u, 0.70, 0.90) * (1 - ramp(u, 0.95, 1.15));    // 92.80 hat-tip nod (the mitten stays on the crutch peg, no hand pops to the hat)
    mpose.head = { ...(mpose.head || {}), nod: 12 * nod };
    const lat = [peg[0], peg[1], peg[2]];
    mpose.hands = { ...mpose.hands, R: { at: [-0.88, 1.5, 0.45], elbow: [-1.1, 1.3, -0.1], pose: "relax" }, L: { at: lat, elbow: [lat[0] + 0.25, lat[1] - 0.5, -0.3], pose: "hold" } };
    void sh;
    const actors = [{ at: [mx, 0, mz], bias: -0.05, draw: ({ K: K2, S, k }) => {
      const kf = k * HM.mike * 1.15, bob = dip * 0.045 * kf;
      x.K.face(S[0], S[1] - 2.95 * kf, 0.62 * kf);
      return `<ellipse cx="${n(S[0])}" cy="${n(S[1] + 2)}" rx="${n(0.8 * kf)}" ry="${n(0.17 * kf)}" fill="#0C0806" opacity="0.4"/>` + drawFigure(MC, mpose, { x: S[0], y: S[1] + bob, k: kf, yaw: yawFor(K2, -0.05, -1), owner: "mike48" });
    } }];
    let s = barSet(K, x.t, { light, door: dv, actors, hide: ["barprops"], exposure: 1.3 });
    // Tony lost profile at frame left (screen overlay): pale cheek, one wide eye, his hand pouring into Mike's glass
    const TK = 300, tat = { x: 130, y: 1695, k: TK, yaw: 100, owner: "tony48" };
    const pour = ramp(u, 0.80, 1.2), fill = ramp(u, 0.90, 1.2), pale = u >= 1.2;
    const tpose = { ...stand(u, { contra: 0 }, "tony"), expr: { s: pale ? "pale" : "narrow", look: [0.9, 0.5] } };
    tpose.hands = { ...tpose.hands };
    const hg = [lerp(300, 400, pour), lerp(1215, 1262, pour)];
    solveHand(TONY, tpose, tat, "R", hg[0], hg[1], 0.5, (hx, hy) => [hx - 0.4, hy + 0.7, -0.3]);
    tpose.hands.R.pose = "grip";
    x.K.face(80, 780, 90);
    // glass on the bar (hat-height of the bar plane is the screen y 1330 under the pour)
    const gx = 560, gy = 1338;
    s += `<ellipse cx="${gx}" cy="${gy + 6}" rx="80" ry="14" fill="#0C0806" opacity="0.45"/>`;
    s += `<g transform="translate(${gx} ${gy}) scale(0.9)">${R.propTumbler({ level: lerp(0.1, 1.0, fill), glint: 1 })}</g>`;
    s += drawFigure(TONY, tpose, tat);
    const tiltDeg = lerp(8, 62, pour), kb = 0.72, bh = tpose.hands.R && handOf(TONY, tpose, tat, "R");
    if (bh) {
      s += holdProp(TONY, tpose, tat, "R", "propWhiskey", { level: 1 - 0.1 * fill }, kb, tiltDeg, "bottle48");
      if (pour > 0.3 && fill < 1.01) { const nx = bh.wrist.x + 190 * Math.sin(tiltDeg * Math.PI / 180) * 0.9 + 40, ny = bh.wrist.y - 150 * Math.cos(tiltDeg * Math.PI / 180) * 0.9 + 30; s += `<path d="M${n(nx)},${n(ny)} L${n(gx - 4)},${n(gy - 120 + 90 * fill)}" stroke="#E9B676" stroke-width="7" stroke-linecap="round" opacity="${n(0.9 * (1 - ramp(u, 1.25, 1.3)))}"/>`; }
    }
    return s;
  },
});
