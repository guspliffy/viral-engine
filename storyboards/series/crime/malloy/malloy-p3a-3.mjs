// Iron Mike Malloy board, slice p3a-3: S49 (93.88-95.70), S50 (95.70-98.50), S51a (98.50-99.55). Build thread 5, 4 Dec 2026.
// Spec: SHOT-SPEC-P3.md S49, S50, S51a. S50 + S51a are ONE take (no cut at 98.50): both read the same take time T = t - 95.70.
// Local helpers (lib gaps, no lib edits): prop3 (a room prop card at a world point), figure actors for the bar set (barFig),
// TakeCam (a local A2 camera: the lib's A2p puts the card table off the left edge, see NOTES), Tony's cuff + hand under the bar (S49, screen space).
// Captions: no CAP line in P3, so y 330 (above the 640 face line), phrases from section 0 of the spec.
import { barSet } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, sitToStand, stand, reach, torso, propOf } from "../../../../tools/svg2d/lib/kit.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";
import { mkCam, proj, toCam, card } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { redCh, undertakerCh, fruitCh, tonyCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (t, a, b) => E((t - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, q) => a + (b - a) * q;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const MCc = mikeCh("C"), MCn = mikeCh("C", { crutch: false }), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();
const HM = { mike: 0.47, tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0 };   // metres per head height (hh) per kit prop (BOARD-FINDINGS)
const STOOL = [2.2, 0, 2.15];                     // the end stool (bar lib), Mike's seat
const SEATHH = { mike: 1.55, tony: 0.44 / HM.tony, red: 0.44 / HM.red, undertaker: 0.44 / HM.undertaker, fruit: 0.44 / HM.fruit };   // seat (pelvis) height in hh: stool 1.55 (as P1), chairs 0.47 m
const CHAIR = { red: [-0.85, 5.0], undertaker: [-0.3, 5.2], fruit: [0.25, 5.0], tony: [-0.3, 3.8] };   // card-table chairs (bar lib)
const TABLE = [-0.3, 4.5];

// yaw (deg) of a figure facing the world direction fd = [dx, dz] seen from camera K (0 = facing the lens, 90 = screen right)
const yawOf = (K, fd) => Math.atan2(fd[0] * K.r[0] + fd[1] * K.r[2], -(fd[0] * K.f[0] + fd[1] * K.f[2])) * 180 / Math.PI;
// a room prop as a card at a world point (anchor = its base), mpp = metres per design px; sx squashes it for foreshortening
const prop3 = (K, name, o, pos, mpp, ex = {}) => { const c = card(K, pos, mpp, () => R[name](o), ex); return c ? c.svg : ""; };
// a kit figure as a barSet actor at floor point `at` (hh px = HM * px-per-metre)
const barFig = (ch, pose, at, fd, owner, bias = 0, extra = {}) => ({
  at, bias, draw: (ctx) => ctx.shadow(0.32, 0.22, 0.45) + drawFigure(ch, pose, { x: ctx.S[0], y: ctx.S[1], k: HM[ch.prop] * ctx.k, yaw: yawOf(ctx.K, fd) + (extra.dyaw || 0), owner }),
});
// Mike's plaster: HIS right forearm held across the body (hand R fixed at the shoulder + [0, -0.5, 0.4], mike lib header)
function plaster(p, prop) { const P = propOf(prop), sh = torso(p, P).sR; p.hands = { ...p.hands, R: { at: [sh[0], sh[1] - 0.5, sh[2] + 0.4], elbow: [sh[0] - 0.2, sh[1] - 0.7, sh[2] - 0.1], pose: "relax" } }; return p; }

// ---------------------------------------------------------------- the local A2 camera (S50 + S51a take)
// A2p (lib) puts the card table at x -70..-210 (off the left edge). Local camera: same family (eye behind the bar at the right end, high), aimed
// so Mike (end stool) is low right and the four at the table sit left of him. Dolly 0 -> 0.08 of d0 over S50, then held; S51a trucks + tilts to the clock (98.55-99.15), see takeCam.
const TC = { C: [2.45, 2.0, 0.3], T: [-0.2, 0.13, 7.3], f3: 1168 };
const D0 = Math.hypot(...TC.T.map((v, i) => v - TC.C[i]));
function takeCam(T) {   // T = seconds into the take (t - 95.70)
  // 4 Dec fix: the push stops at 0.08 of d0 (no more walking the eye past Mike); the tilt to the clock (98.55-99.15) also trucks the eye 1.1 m
  // along the bar and aims at the clock (~190 px at (480, 620)), so Mike leaves the frame instead of a slice of his face at the right edge.
  const k = ramp(T, 2.85, 3.45);   // 98.55 .. 99.15
  const frac = T < 2.8 ? 0.08 * (T / 2.8) : 0.08, END = { C: [1.32, 1.83, 0.24], To: [0.54, 0.85, 7.3], f3: 2325 };
  const To = TC.T.map((v, i) => lerp(v, END.To[i], k));
  const f = mkCam(TC.C, TC.T, TC.f3).f;
  const C0 = TC.C.map((v, i) => v + f[i] * frac * D0), C = C0.map((v, i) => lerp(v, END.C[i], k));
  return mkCam(C, To, lerp(TC.f3, END.f3, k));
}

// ================================================================ S49 93.88-95.70 "the usual, Tony": Mike hops on the stool, Tony's hand goes under the bar
export const shots = [];

shots.push({
  id: "49", at: 93.88, end: 95.70, cap: cap(CY, "The usual,|Tony."),
  fn: (u, x) => {
    const base = camFor("A1s49"), T0 = CAM_INFO.A1s49.T, C0 = CAM_INFO.A1s49.C;
    const fs = ramp(u, 94.80 - 93.88, 1.82);                       // focus slides from Mike's head to Tony's hand 94.80-95.70
    const T1 = [1.55, 0.95, 2.4], To = T0.map((v, i) => lerp(v, T1[i], fs));
    const d0 = Math.hypot(...T0.map((v, i) => v - C0[i])), dl = 0.10 * E(u / 1.82), f = mkCam(C0, To, 900).f;
    const K = mkCam(C0.map((v, i) => v + f[i] * dl * d0), To, 900);
    // Mike: hop onto the stool 93.95-94.25 (crutch handed to the bar at 94.02-94.20), lifts the glass 94.35-94.80 (left hand)
    const sit = sitToStand(u - 0.07, { seat: SEATHH.mike, dir: "down", t0: 0, dur: 0.30 }, "mike");
    const withCrutch = u < 0.14;
    let p = { ...sit };
    const hh = HM.mike * (K.f3 / toCam(K, STOOL)[2]);
    const at0 = { x: proj(K, STOOL)[0], y: proj(K, STOOL)[1], k: hh, yaw: yawOf(K, [0, -1]), owner: "mikeS49" };
    const gBar = proj(K, [2.15, 1.115, 1.5]), gUp = proj(K, [2.42, 1.40, 1.90]);
    const lift = ramp(u, 0.47, 0.98), grab = u > 0.62;
    const gpx = [lerp(gBar[0], gUp[0], E((u - 0.62) / 0.36)), lerp(gBar[1], gUp[1], E((u - 0.62) / 0.36))];
    if (u > 0.40 && !withCrutch) p = reach(u, { hand: "L", grip: { px: u < 0.62 ? gBar : gpx, at: at0 }, t0: 0.47, dur: 0.30, pose: "grip", prop: "glass", hold: grab, base: sit, lean: 10 }, "mike");
    else if (withCrutch) { const P = propOf("mike"); p.hands = { ...p.hands, L: { at: [0.62, 1.45, 0], elbow: [0.77, 1.25, -0.3], pose: "hold" } }; void P; }
    plaster(p, "mike");
    if (p.hands.L && p.hands.L.pose === "grip" && grab) p.hands.L = { ...p.hands.L, glass: { w: 130, h: 170, fill: "#E9B676" } };
    p.expr = "tired"; p.talk = u < 1.37 ? 0.5 + 0.5 * Math.abs(Math.sin(u * 11)) : 0;
    p.head = { ...(p.head || {}), yaw: -14, tilt: 6 };            // looks at Tony, camera-left of the lens
    const mk = barFig(withCrutch ? MCc : MCn, p, STOOL, [0, -1], "mikeS49", -0.05);
    const acts = [mk];
    if (!withCrutch) { const q = E((u - 0.14) / 0.16), pos = [lerp(2.55, 2.62, q), 0, lerp(2.15, 1.93, q)]; acts.push({ at: pos, sort: [pos[0], 0, 2.3], draw: (ctx) => prop3(ctx.K, "propCrutch", {}, pos, 0.00075, { r: lerp(0, -9, q) }) }); }
    const hide = grab ? ["barprops"] : [];
    let s = barSet(K, u, { light: "N", exposure: 1.06, hide: ["barprops"], actors: acts });
    // props the barprops hide would have drawn: the waiting glass on the bar until the hand takes it
    if (!grab) s += prop3(K, "propTumbler", { level: 0.5 }, [2.15, 1.0725, 1.5], 0.0006);
    void hide;
    // the crutch: Mike's own (figure) until 94.02, then it slides to lean on the bar fascia (customer side)
    // (the crutch is a barSet actor below, depth-sorted behind the bar)
    // faces
    const hp = proj(K, [2.2, 1.45, 2.0]); x.K.face(hp[0], hp[1] + 20, hh * 0.55);
    // Tony's cuff + hand (screen space, lower left foreground), sinking into the under-bar shelf 94.80-95.70; fingers close on the can 95.40
    const tt = u + 93.88, sink = ramp(tt, 94.80, 95.40), dr = 6 * Math.sin(fs * 1.2);
    const hx = 300 - 22 * sink + dr, hy = lerp(1040, 1250, sink);
    s += `<defs><linearGradient id="ubs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0706" stop-opacity="0"/><stop offset="0.35" stop-color="#0b0706" stop-opacity="0.8"/><stop offset="1" stop-color="#050303" stop-opacity="0.95"/></linearGradient></defs>`;
    s += `<rect x="0" y="1200" width="640" height="720" fill="url(#ubs)"/><rect x="0" y="1405" width="620" height="24" fill="#2A1A12" stroke="#120a07" stroke-width="5"/>`;
    s += `<g transform="translate(262 1405) scale(0.6)" opacity="0.85">${R.propAntifreezeCan({})}</g>`;
    // Tony's arm: shoulder off the left edge, bent at the elbow, forearm down to the cuff (kit sleeve, not a rigid pole)
    const sh = [-90, 760], el = [hx - 150, hy - 330], wr = [hx, hy - 90], arm = `M${sh[0]},${sh[1]} L${n(el[0])},${n(el[1])} L${n(wr[0])},${n(wr[1])}`;
    s += `<path d="${arm}" fill="none" stroke="#1B1113" stroke-width="150" stroke-linecap="round" stroke-linejoin="round"/><path d="${arm}" fill="none" stroke="#3A2A2C" stroke-width="136" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M${n(hx - 74)},${n(hy - 90)} L${n(hx + 72)},${n(hy - 90)} L${n(hx + 68)},${n(hy - 62)} L${n(hx - 70)},${n(hy - 62)}Z" fill="#E8E0D0" stroke="#1B1113" stroke-width="5" stroke-linejoin="round"/>`;
    s += mitten({ x: hx, y: hy - 62, ang: 180 + 3 * sink, scale: 0.62, pose: tt >= 95.40 ? "grip" : "relax", skin: "#D9A27E", skinS: "#A8745A", line: "#1B1113", w: 6, owner: "tonyS49.R" });
    s += `<rect x="0" y="${n(hy + 60)}" width="640" height="${n(1920 - hy - 60)}" fill="#0b0706" opacity="${n(0.25 * sink)}"/>`;
    return s;
  },
});

// ================================================================ S50 95.70-98.50 the four rise behind him (A2 local, take time T)
function gangPose(who, T, t0, dur, ch) {
  const p = sitToStand(T - t0, { seat: SEATHH[who], dir: "up", t0: 0, dur }, ch.prop), q = cl((T - t0) / dur);
  return p;
}
function fourAndMike(K, T, a) {
  const S = { red: [95.95, 0.45], undertaker: [96.40, 0.45], fruit: [96.85, 0.40], tony: [97.12, 0.30] }, tm = T + 95.70, act = [];
  const chars = { red: RED, undertaker: UT, fruit: FRUIT, tony: TONY }, ex = { red: "cold", undertaker: "mourn", fruit: "eager", tony: "scheme" };
  for (const who of ["red", "undertaker", "fruit", "tony"]) {
    const [t0, dur] = S[who], ch = chars[who], c = CHAIR[who], q = ramp(tm, t0, t0 + dur);
    const p = gangPose(who, tm, t0, dur, ch); p.expr = ex[who];
    const away = [c[0] - TABLE[0], c[1] - TABLE[1]], m = Math.hypot(...away), sl = 0.22 * q;   // the chair scrapes back: the body slides away from the table
    const at = [c[0] + (away[0] / m) * sl, 0, c[1] + (away[1] / m) * sl];
    // the four look at Mike's back: Tony stands back to camera (faces +z), the others face the stool
    const fd = who === "tony" ? [0, 1] : [STOOL[0] - at[0], STOOL[2] - at[2]];
    act.push(barFig(ch, p, at, fd, who + "S50", who === "tony" ? 0.14 : who === "fruit" ? -0.4 : -0.12));
  }
  // Mike: faces the lens (his back to the four), looks down into his glass, head dips once at 98.10 (nod) and comes up
  const sit = sitToStand(1, { seat: SEATHH.mike, dir: "down", t0: 0, dur: 1 }, "mike"), dip = Math.sin(Math.PI * cl((tm - 98.10) / 0.55));
  const p = plaster(sit, "mike"); p.head = { ...(p.head || {}), nod: 6 + 22 * dip + (a.tilt || 0) };
  p.expr = dip > 0.5 ? { s: "sleep", bar: true } : "tired";
  act.push(barFig(MCn, p, STOOL, [0, -1], "mikeS50", -0.05));
  return act;
}
function barTake(K, T, u, x, o = {}) {
  const tm = T + 95.70;
  const actors = fourAndMike(K, T, {});
  let s = barSet(K, tm, { light: "L", exposure: 1.04, actors, clock: { h: 8, m: tm >= 99.20 ? 12 : 11 }, ...o });
  // the clock tick bounce (one frame, 1 px) is in the 1 px y offset of the whole group below
  const mh = proj(K, [2.2, 1.38, 2.0]); const hh = HM.mike * (K.f3 / toCam(K, STOOL)[2]);
  if (mh) x.K.face(mh[0], mh[1], hh * 0.5);
  for (const who of ["red", "undertaker", "fruit"]) { const c = CHAIR[who], hp = proj(K, [c[0], 0.94 * HM[who] * 0 + (who === "undertaker" ? 1.78 : 1.45), c[1]]); if (hp) x.K.face(hp[0], hp[1], 40); }
  return s;
}
shots.push({
  id: "50", at: 95.70, end: 98.50, cap: cap(CY, "February 22nd, 1933."),
  fn: (u, x) => barTake(takeCam(u), u, u, x),
});

// ================================================================ S51a 98.50-99.55 the policy under the clock (same take as S50)
shots.push({
  id: "51a", at: 98.50, end: 99.55, cap: cap(CY, "Time was|nearly up."),
  fn: (u, x) => {
    const T = u + 2.80, tm = T + 95.70, K = takeCam(T);
    let s = barTake(K, T, u, x);
    // Tony slaps the policy down under the clock 98.80 (0.2 s): a card dropping onto the table, his hand on it; clock hand jumps at 99.20 (1 px bounce)
    const sl = ramp(tm, 98.80, 99.00), tab = [-0.3, 0.77, 4.45];
    if (tm >= 98.78) {
      const drop = (1 - sl) * 0.35, pos = [tab[0], tab[1] + drop, tab[2]];
      s += prop3(K, "propPolicy", {}, pos, 0.00062);
      const hp = proj(K, [tab[0] + 0.04, tab[1] + drop + 0.12, tab[2] - 0.05]);
      if (hp) s += mitten({ x: hp[0] + 30, y: hp[1] - 30, ang: 160, scale: 0.28, pose: "open", skin: "#D9A27E", skinS: "#A8745A", line: "#1B1113", w: 4, owner: "tonyS51.R" });
    }
    const bounce = tm >= 99.20 && tm < 99.26 ? 1 : 0;
    return `<g transform="translate(0 ${bounce})">${s}</g>`;
  },
});
