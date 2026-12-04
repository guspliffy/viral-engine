// Iron Mike Malloy board, PART 3a: S41-S50 (80.06-98.50 s at 1x). Builder P3a, 4 Dec 2026. Spec: SHOT-SPEC-P3.md S41-S50.
// Contract: BOARD-CONTRACT.md (shots[] of { id, at, end, fn(u, x), cam?, cap }). Libs imported directly. One owner: this file.
// Local helpers (lib gaps, no lib edits): mikeOnStreet (kit figure through street()'s drawMikeAt hook), gloveHand (Green's glove, dark),
// hatDown (propBowler card with crumple), barFig (a kit figure as a barSet actor), card3 (a room prop at a world point).
// Captions: the spec blocks carry no CAP line, so every line sits at y 330 (above the 640 face line), phrases from SHOT-SPEC-P3 section 0.
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { barSet } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, walk, sitToStand, reach, layer, propOf, project } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh, CRUTCH } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, insuranceCh, hersheyCh, mirrorCard } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { card } from "../../../../tools/svg2d/lib/oldcel3d.mjs";

const { CAM, dolly, keyed, snowAll, snowFall, headBeams, drawHat, travelStreaks, streetSol, street, cabInside } = O;
const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const MB = mikeCh("B"), MC = mikeCh("C"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh(), INS = insuranceCh(), GREEN = hersheyCh();
const HM = { mike: 0.47, mikeBig: 0.47, tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0, plain: 1.7 / 3.4 };   // metres per head height (hh) per kit prop

// ---------------------------------------------------------------- street helpers
// Mike on the street (S41-S43): kit figure, costume B, placed by street()'s drawMikeAt hook; ctx = { S, k, sway }.
function mikeOnStreet(pose, yaw = 0, ex = {}) {
  return (ctx) => { const k = HM.mikeBig * ctx.k; return `<g>${drawFigure(MB, pose, { x: ctx.S[0] + (ctx.sway || 0) * ctx.k, y: ctx.S[1], k, yaw, owner: "mikeB" + (ex.id ?? "") })}</g>`; };
}
// Green's gloved hand (S41): a dark mitt rising from inside the cab, fingers closed on the bills. (x, y) = wrist, s = size px.
function gloveHand(x, y, s, grip = 1) {
  const ink = "#24181A", fill = "#35272A", hi = "#5A4448";
  return `<g transform="translate(${n(x)} ${n(y)})"><path d="M${n(-0.3 * s)},${n(0.5 * s)} L${n(-0.34 * s)},${n(-0.05 * s)} Q${n(-0.36 * s)},${n(-0.42 * s)} ${n(-0.1 * s)},${n(-0.46 * s)} Q${n(0.2 * s)},${n(-0.5 * s)} ${n(0.34 * s)},${n(-0.2 * s)} L${n(0.3 * s)},${n(0.5 * s)} Z" fill="${fill}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`
    + [-0.2, -0.04, 0.12, 0.26].map((fx) => `<path d="M${n(fx * s)},${n(-0.34 * s)} L${n(fx * s + 2)},${n(-0.1 * s - 0.1 * s * grip)}" stroke="${ink}" stroke-width="4" stroke-linecap="round" fill="none"/>`).join("")
    + `<path d="M${n(-0.22 * s)},${n(-0.3 * s)} Q${n(-0.05 * s)},${n(-0.42 * s)} ${n(0.15 * s)},${n(-0.36 * s)}" stroke="${hi}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
}
const billsAt = (x, y, s, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})">${R.propBills({})}</g>`;
const glowDisc = (x, y, r, op, col = "#FFE7A0") => `<defs><radialGradient id="gd${Math.round(x)}${Math.round(y)}"><stop offset="0" stop-color="#FFF6D2" stop-opacity="${op}"/><stop offset="0.35" stop-color="${col}" stop-opacity="${n(op * 0.8)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 2.4)}" fill="url(#gd${Math.round(x)}${Math.round(y)})"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#FFF3C8" stroke="#3A2C22" stroke-width="3"/>`;
const swayX = (u, per, amp) => amp * Math.sin(u * Math.PI * 2 / per);

export const shots = [];

// ================================================================ S41 80.06-81.80 the bills go into the cab
shots.push({
  id: "41", at: 80.06, end: 81.80, cap: cap(CY, "So they paid a cab driver,|Hershey Green."),
  fn: (u, x) => {
    const K = dolly(CAM.C1, 0.10 * E(u / 1.74), [-2.9, 1.30, 13.3]);
    const mpose = { ...stand(u, { contra: 0 }, "mikeBig"), expr: "sing" };
    let s = street(K, u, { mike: { at: [0.4, 0, 34], pose: "stand", sway: swayX(u, 1.2, 0.15) }, cab: { at: [-2.4, 0, 11], lamps: 0, exhaust: 1 }, drawMikeAt: mikeOnStreet(mpose, 20) }) + snowAll(u, { drift: [-45, 165], period: 1.8 });
    // Tony at the passenger window: head + shoulder 3/4 back, frame left (head ~250 px)
    const k = 250, at = { x: 230, y: 760 + 2.95 * k, k, yaw: 125, owner: "tonyS41" }, gap = [590, 1030];
    const eyes = u < 1.34 ? "scheme" : "narrow";
    const out = ramp(u, 0.19, 0.49) * (1 - ramp(u, 0.95, 1.25)), gl = ramp(u, 0.89, 1.1) * (1 - ramp(u, 1.1, 1.24));
    const base = { ...stand(u, { contra: 1 }, "tony"), expr: eyes };
    const pose = layer(base, reach(u, { hand: "R", grip: { px: gap, at }, t0: 0.19, dur: 0.3, back: 0.95, pose: "pinch", prop: "bills", hold: out > 0.01 }, "tony"), 1);
    pose.expr = eyes;
    x.K.face(230, 760, 125);
    s += drawFigure(TONY, pose, at);
    // the bills: in Tony's pinch until Green's glove takes them, then withdrawn with the glove
    const hx = 230 + (gap[0] - 230) * out, hy = 960 + (gap[1] - 960) * out;
    if (u < 0.95 && out > 0.02) s += billsAt(hx + 18, hy - 6, 0.34, -80);
    if (u >= 0.89) { const w = ramp(u, 1.0, 1.24); const gx = gap[0] + 18 + 90 * w, gy = gap[1] + 40 + 80 * w, vis = 1 - ramp(u, 1.2, 1.26); if (vis > 0.02) s += `<g opacity="${n(vis)}">${gloveHand(gx, gy, 130, gl)}${billsAt(gx - 20, gy - 40, 0.3, -80)}</g>`; }
    // exhaust is in street(); Tony's breath at 80.6 (u 0.54)
    if (u > 0.54 && u < 1.3) s += O.breath(u - 0.54, [330, 800], { k: 0.5 });
    return s;
  },
});

// ================================================================ S42 81.80-83.20 Green's eyes in the mirror, the headlights
shots.push({
  id: "42", at: 81.80, end: 83.20,
  fn: (u, x) => {
    const K = dolly(CAM.C2, 0.12 * E(u / 1.4), [-2.12, 1.66, 14.25]);
    const beam = u < 0.97 ? 0 : cl((u - 0.97) / 0.07);
    const a = ramp(u, 0.15, 0.45), sh = (u > 1.2 && u < 1.55) ? 2 * Math.sin((u - 1.2) * 60) * (1 - (u - 1.2) / 0.35) : 0;
    const mpose = { ...walk(u, { gait: "quiet" }, "mikeBig"), expr: "sing" };
    const s = cabInside(K, u, { beam, mike: { at: [0.4, 0, 33.5], pose: "walk", sway: swayX(u, 1.2, 0.15) }, drawMikeAt: mikeOnStreet(mpose, 20, { id: "c" }), drawMirrorEyes: ({ x: mx, y: my, W }) => mirrorCard(mx, my, W + 40, { a }) });
    return `<g transform="translate(${n(sh)} ${n(sh * 0.6)})">${s}${snowFall(u, "mid", { drift: [-24, 90], period: 1.8 })}</g>`;
  },
});

// ================================================================ S43 83.20-84.50 the beams grow behind Mike
shots.push({
  id: "43", at: 83.20, end: 84.50, cap: cap(CY, "His cab hit Mike|at forty-five miles an hour."),
  fn: (u, x) => {
    const K = dolly(CAM.C3, 0.15 * E(u / 1.3), [0.4, 1.30, 36.0]);
    const sw = u < 0.5 ? -0.12 * Math.sin(u / 0.4 * Math.PI / 2 * 2) : 0.12 * Math.sin((u - 0.5) / 0.8 * Math.PI * 2 + 0.3);
    const mz = 36 + 1.2 * u / 1.3, mpose = { ...walk(u, { gait: "quiet" }, "mikeBig"), expr: "sing" };
    const gl = ramp(u, 1.1, 1.3), g = 0.6 + 0.35 * gl, grow = E(u / 1.3);
    const cz = 12 + 14 * grow;
    let s = street(K, u, { mike: { at: [0.4, 0, mz], pose: "walk", sway: sw }, cab: { at: [-2.2, 0, cz], lamps: 1, shafts: 0.5 + 0.5 * grow }, noCabBody: true, drawMikeAt: mikeOnStreet(mpose, 0, { id: "d" }) });
    // his shadow runs toward camera, longer and darker as the beams grow (0.83-1.2 s into the shot = 83.5-84.4)
    const sd = ramp(u, 0.3, 1.2), foot = O.proj(K, [0.4, 0, mz]);
    if (foot) s += `<path d="M${n(foot[0] - 34)},${n(foot[1])} L${n(foot[0] - 120 * sd - 20)},1900 L${n(foot[0] + 130 * sd + 20)},1900 L${n(foot[0] + 34)},${n(foot[1])}Z" fill="#1C2640" opacity="${n(0.22 + 0.4 * sd)}"/>`;
    const r = 18 + 52 * grow; s += glowDisc(505 - 10 * grow, 1010, r, 0.95) + glowDisc(590 + 10 * grow, 1010, r, 0.95);
    s += `<defs><radialGradient id="fl43" cx="0.5" cy="1" r="0.75"><stop offset="0" stop-color="#FFE7A0" stop-opacity="${n(g)}"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient></defs><rect x="0" y="1000" width="1080" height="920" fill="url(#fl43)" opacity="${n(gl)}"/>`;
    s += snowAll(u, { drift: [-45, 165], period: 1.8 });
    x.K.face(540, 860, 95);
    return s;
  },
});

// ================================================================ S44 84.50-86.00 the hat (Sol hero flat, f = 54 u / 1.5)
shots.push({
  id: "44", at: 84.50, end: 86.00,
  fn: (u) => {
    const f = 54 * u / 1.5, t = f / 30, dx = keyed([[0, 0], [7, 49], [14, 145]], f), bm = headBeams(f);
    return streetSol(f, { dx, push: keyed([[0, 0], [27, 0.012], [54, 0.028]], f) }) + snowFall(t, "far", { drift: [-45, 165], period: 1.8 }) + snowFall(t, "mid", { drift: [-45, 165], period: 1.8, lit: bm.polys }) + bm.svg + drawHat(f) + travelStreaks(f) + snowFall(t, "near", { drift: [-45, 165], period: 1.8, lit: bm.polys });
  },
  cam: (u) => { const d = u < 0.3 ? 6 * Math.sin(u * Math.PI * 2 * 12) * (1 - u / 0.3) : 0; return { z: 1, cx: 540 - d, cy: 960 - d * 0.5 }; },
});

// ================================================================ S45 86.00-86.80 the hat lands crushed
shots.push({
  id: "45", at: 86.00, end: 86.80,
  fn: (u) => {
    const K = CAM.C5, t = u, land = 0.06, dropT = ramp(u, 0, land);
    const crush = 0.6 * ramp(u, land, land + 0.1), spin = (1.2 * 360) * (1 - Math.pow(1 - cl((u - land) / (0.6 - land)), 2));
    let s = street(K, u, { cab: null, extra: [] }) + snowAll(t, { drift: [-45, 165], period: 1.8 });
    // two tyre tracks, wobbling where the cab swerved, soot specks
    const track = (y0, y1, w) => { const pts = []; for (let i = 0; i <= 12; i++) { const q = i / 12; pts.push([-40 + q * 1160, y0 + (y1 - y0) * q + 14 * Math.sin(q * 9 + w)]); } return pts; };
    for (const [a, b, w] of [[1620, 900, 0], [1700, 960, 1]]) { const p = track(a, b, w); s += `<path d="M${p.map((q) => q.map(n).join(",")).join("L")}" stroke="#6A7CA4" stroke-width="30" stroke-linecap="round" fill="none" opacity="0.5"/><path d="M${p.map((q) => q.map(n).join(",")).join("L")}" stroke="#2A3050" stroke-width="5" fill="none" opacity="0.6"/>`; }
    s += `<circle cx="930" cy="760" r="${n(10 * (1 - 0.6 * u))}" fill="#B8402C" opacity="${n(0.7 * (1 - u))}"/>`;
    const hy = 1180 - (1 - dropT) * 1300, sx = Math.cos(spin * Math.PI / 180), sc = 300 / 390, xs = Math.sign(sx || 1) * Math.max(0.4, Math.abs(sx));
    s += `<ellipse cx="560" cy="1200" rx="${n(150 * (0.6 + 0.4 * dropT))}" ry="22" fill="#1C2640" opacity="${n(0.4 * dropT)}"/>`;
    s += `<g transform="translate(560 ${n(hy + 30)}) scale(${n(sc * xs)} ${n(sc)})">${R.propBowler({ crumple: crush })}</g>`;
    if (u > land && u < land + 0.45) { const q = (u - land) / 0.45; for (let i = 0; i < 12; i++) { const a = i * 2.4; s += `<circle cx="${n(560 + 80 * Math.cos(a) * q * (0.5 + (i % 4) * 0.25))}" cy="${n(1170 - 40 * Math.sin(q * Math.PI) * (0.6 + (i % 3) * 0.2))}" r="${n(5 - 2 * q)}" fill="#EAF1FF" opacity="${n(1 - q)}"/>`; } }
    if (u > 0.2) for (let i = 0; i < 2; i++) s += `<ellipse cx="${n(520 + i * 70)}" cy="${n(1150 + i * 12)}" rx="7" ry="4" fill="#EAF1FF" opacity="${n(ramp(u, 0.25 + i * 0.2, 0.5 + i * 0.2))}"/>`;
    return s;
  },
  cam: (u) => ({ z: 1 + 0.03 * (u / 0.8), cx: 560, cy: 1180 }),
});

// Build thread 5: S46-S48 and S49-S51a (one take; S51a moves here so the take has one owner) come from slice files.
import { existsSync as _ex } from "node:fs";
for (const f of ["./malloy-p3a-2.mjs", "./malloy-p3a-3.mjs"]) if (_ex(new URL(f, import.meta.url))) shots.push(...((await import(f)).shots || []));
