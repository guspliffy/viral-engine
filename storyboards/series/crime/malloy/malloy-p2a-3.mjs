// Iron Mike Malloy board, PART 2a slice 3: S28-S31 (55.35-63.45 s at 1x). Builder p2a-3, 4 Dec 2026. Spec: SHOT-SPEC-P2.md S28-S31.
// Contract: BOARD-CONTRACT.md. Libs imported directly, no lib edits. One owner: this file.
// Local helpers (lib gaps): pushAbout (push about a screen point as a cam), headAt (place a kit figure by its head pixel), slumpMike (Mike asleep on the bar,
// local copy of slumpPose with the set's seat), pr (a room prop at a base pixel), flyMike / flyHat (S31 drop, the lib draws only the landed Mike and hat).
// Captions: the P2 blocks carry no CAP line, so each line sits at y 330 (above the 640 face line), phrases from the story rows.
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { barSet } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, walk, sitToStand, reach, layer, propOf, joints } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh, mikeLyingSol } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, fruitCh, undertakerCh, bucketCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { BARCAM, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";

const { CAM, dolly, snowAll, snowFall, breath, proj, toCam } = O;
const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, t) => a + (b - a) * t;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const MA = mikeCh("A"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh(), BUCK = bucketCh();
const HM = { mike: 0.47, tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0, plain: 1.7 / 3.4 };   // metres per head height (hh) per kit prop

// push 1.00 -> z about the screen point (px, py): that point stays where it is
const pushAbout = (z, px, py) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });
// kit figure placed by the pixel of its head joint (joints at x 0, y 0, then subtract)
function headAt(ch, pose, k, yaw, hx, hy, owner) {
  const { Jp } = joints(ch, pose, { x: 0, y: 0, k, yaw, owner });
  return { x: hx - Jp.head[0], y: hy - Jp.head[1], k, yaw, owner };
}
// a room prop on its base point (bx, by), width px (PROP_INFO w), optional rotation and flatten
const pr = (name, o, bx, by, w, rot = 0, sy = 1) => `<g transform="translate(${n(bx)} ${n(by)}) rotate(${n(rot)}) scale(${n(w / R.PROP_INFO[name].w)} ${n(w / R.PROP_INFO[name].w * sy)})">${R[name](o)}</g>`;
const drawCl = (id, pts, inner) => `<clipPath id="${id}"><path d="M${pts.map((p) => p.map(n).join(",")).join(" L")}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;

// Mike asleep on the bar, facing the camera (local copy of slumpPose, scenes/malloy-mike-sheet.mjs 94-101, with the set's seat and bar heights in hh).
const SEAT = 1.55, BAR = 2.2;
function slumpMike(u, bubble) {
  const P = propOf("mike"), e = E(u), base = sitToStand(10, { seat: SEAT, dir: "down", t0: 0, dur: 1 }, "mike");
  const p = layer(base, { pitch: 55, bend: 20, head: { nod: -70 * e, tilt: 25 * e, yaw: 0 } }, e);
  const h = (S, z) => ({ at: [(S === "L" ? 1 : -1) * 0.26, BAR + 0.1, 0.95 - z], elbow: [(S === "L" ? 1 : -1) * 0.5, BAR + 0.14, 0.3], pose: S === "R" ? "relax" : "open" });
  const mx = (a, b) => ({ at: a.at.map((v, i) => v + (b.at[i] - v) * e), elbow: a.elbow ? a.elbow.map((v, i) => v + (b.elbow[i] - v) * e) : b.elbow, pose: e > 0.5 ? b.pose : a.pose });
  p.hands = { L: { ...base.hands.L, ...mx(base.hands.L, h("L", 0.2)) }, R: { ...base.hands.R, ...mx(base.hands.R, h("R", 0)) } };
  p.expr = { s: "sleep", bar: true, bubble };
  return p;
}

const CAM28 = mkCam([2.55, 1.25, 0.35], [0.35, 1.0, 7.3], 2050);   // A2c re-aimed so the clock sits above Mike (spec: clock 170 px+, head under it)
const CAM29 = mkCam([-1.7, 1.50, 0.50], [0.0, -0.05, 7.4], 950);   // A4L re-aimed: window left, the card table centre-left (px targets of the spec)
export const shots = [];

// ================================================================ S28 55.35-57.70 the policy slapped down under the clock over Mike
shots.push({
  id: "28", at: 55.35, end: 57.70, cap: cap(CY, "Soon the policies would run out.|Then his death paid nothing."),
  cam: (u) => pushAbout(1 + 0.06 * E(u / 2.35), 560, 700),
  fn: (u, x) => {
    const K = CAM28;
    // minute hand: one tick at 56.15 (u 0.80), 0.06 s, overshoot back 2 deg (1/3 min)
    const tick = ramp(u, 0.80, 0.86), over = (u > 0.86 && u < 1.0) ? -0.33 * Math.sin(Math.PI * cl((u - 0.86) / 0.14)) : 0;
    let s = barSet(K, u, { light: "N", clock: { h: 8, m: 11 + tick + over } });
    const on = (w, wm) => { const q = proj(K, w), d = toCam(K, w)[2]; return { x: q[0], y: q[1], px: K.f3 / d * wm }; };
    // Mike asleep, head 330 px, under the clock; cut above the bar's front edge (the body is behind the bar)
    const hd = on([2.2, 1.12, 1.85], 1), sn = u < 1.4 ? 0 : ramp(u, 1.4, 1.62) * (1 - ramp(u, 1.62, 1.85));   // snore puff at 56.75 (u 1.40)
    const pm = slumpMike(1, sn), at = headAt(MA, pm, 270, 0, hd.x - 20, hd.y + 10, "mikeS28");
    x.K.face(hd.x - 20, hd.y + 10, 165);
    const e0 = proj(K, [0.5, 1.07, 1.45]), e1 = proj(K, [3.0, 1.07, 1.45]), ey = (X) => e0[1] + (e1[1] - e0[1]) * (X - e0[0]) / (e1[0] - e0[0]);
    s += drawCl("c28", [[0, 0], [1080, 0], [1080, ey(1080) + 14], [0, ey(0) + 14]], drawFigure(MA, pm, at));
    // Mike's glass on the bar, the policy 360 px under Tony's mitten (slapped down at 55.65, u 0.30; papers bounce 6 px)
    const gl = on([2.4, 1.07, 1.5], 1), po = on([2.1, 1.07, 1.45], 0.001);
    s += pr("propTumbler", { level: 0.3 }, gl.x, gl.y, 143 * po.px);
    const bounce = u > 0.3 && u < 0.62 ? 6 * Math.sin(Math.PI * cl((u - 0.3) / 0.3)) * (1 - cl((u - 0.3) / 0.32)) : 0;
    const lift = u < 0.3 ? 14 * (1 - ramp(u, 0.2, 0.3)) : 0;
    s += pr("propPolicy", {}, po.x, po.y - bounce - lift, 286 * po.px, -4, 0.45);
    // Tony's right mitten + sleeve from the lower left (his back to us): open (palm flat) after the slap, then point and tap twice at 57.20 (u 1.85)
    const tk = 420, tap = (u > 1.85 && u < 2.25) ? Math.max(0, Math.sin((u - 1.85) * Math.PI / 0.2)) : 0;
    const gx = po.x + 20, gy = po.y - 60 + 8 * tap - (u < 0.3 ? 110 * (1 - ramp(u, 0.1, 0.3)) : 0);
    const base = stand(u, { contra: 0 }, "tony"), sh0 = joints(TONY, base, { x: 0, y: 0, k: tk, yaw: 180 }).Jp.shoulderR;
    const hit = { x: 120 - sh0[0], y: 2000 - sh0[1], k: tk, yaw: 180, owner: "tonyS28" };
    const tp = reach(u, { hand: "R", grip: { px: [gx, gy], at: hit }, t0: -1, dur: 0.01, pose: "open", base, lean: 0 }, "tony");
    tp.expr = "grim";
    if (u > 1.7) tp.hands.R = { ...tp.hands.R, pose: "point" };
    s += drawFigure(TONY, tp, hit);
    return s;
  },
});

// ================================================================ S29 57.70-60.05 Tony reads the room; the four turn to the snow at the window
shots.push({
  id: "29", at: 57.70, end: 60.05,
  cam: (u) => pushAbout(1 + 0.08 * E(u / 2.35), 360, 730),
  fn: (u, x) => {
    const K = CAM29;
    const turn = (d) => ramp(u, 1.0 + d, 1.3 + d);   // 58.70 start, staggered 0.1 s: Murphy, Undertaker, Fruit Man
    const seat = (ch, prop, owner, d, expr) => ({ at: d.at, draw: ({ S, k }) => {
      const hm = HM[prop], yaw = 180 * turn(d.d), pose = { ...sitToStand(10, { seat: 0.45 / hm, dir: "down", t0: 0, dur: 1 }, prop), expr };
      return drawFigure(ch, pose, { x: S[0], y: S[1], k: hm * k, yaw, owner });
    } });
    const actors = [
      seat(RED, "red", "redS29", { at: [-0.85, 0, 5.0], d: 0 }, "grin"),
      seat(UT, "undertaker", "utS29", { at: [-0.3, 0, 5.2], d: 0.1 }, "lit"),
      seat(FRUIT, "fruit", "frS29", { at: [0.25, 0, 5.0], d: 0.2 }, "dull"),
    ];
    let s = barSet(K, u, { light: "N", actors });
    s += snowFall(u, "mid", { n: Math.round(lerp(12, 30, ramp(u, 1.0, 1.5))) });
    // Tony foreground right, 3/4 back: head 330 px at (880, 800); eyes clock -> Mike (off right) -> window; lids down 25 % at 59.30 (u 1.6)
    const look = u < 0.4 ? [0.5, 0.1] : u < 0.75 ? [0.8, 0.2] : [-0.8, 0.1], nod = ramp(u, 0.55, 1.3) * 20;   // eased body turn (was 0.15 s, which snapped the whole figure and its feet)
    const lid = ramp(u, 1.6, 1.7);
    const pose = { ...stand(u, { contra: 0 }, "tony"), expr: lid > 0.5 ? "narrow" : { s: "grim", look } };
    pose.head = { ...(pose.head || {}), yaw: nod * 0.0 + (u > 0.75 ? 0 : 0) };
    const tk = 330, at = { ...headAt(TONY, pose, tk, 125, 880, 800, "tonyS29"), yaw: 125 + nod };   // anchored once at yaw 125: the feet stay planted while the turn eases
    x.K.face(880, 800, 165);
    s += drawFigure(TONY, pose, at);
    return s;
  },
});

// ================================================================ S30 60.05-61.96 Murphy and the Fruit Man carry Mike out into the snow
shots.push({
  id: "30", at: 60.05, end: 61.96, cap: cap(CY, "One freezing night, they dumped him,|passed out, in a park."),
  fn: (u, x) => {
    const K0 = BARCAM.A12, d0 = Math.hypot(1.45, -0.25, 3.8), f = 0.08 * E(u / 1.91);
    const K = { ...K0, C: K0.C.map((v, i) => v + f * d0 * K0.f[i]) };
    let s = barSet(K, u, { light: "O", door: 0.9, exposure: 1.8 });
    s += snowFall(u, "near", { drift: [-60, 230], period: 1.2, n: 4 });
    const walkOff = 14 * (u / 1.91);
    // Mike in the middle, lolling, face to camera: head 230 px at (560, 1010). Hat falls at 60.85 (u 0.80), Fruit Man jams it back at 61.15 (u 1.10).
    const mp = { ...stand(u, { contra: 0 }, "mike"), expr: { s: "sleep", bar: true }, head: { yaw: 0, tilt: 18, nod: 6 } };
    const mk = 230 / 1.0, mat = headAt(MA, mp, mk, 0, 560, 1010 + walkOff * 0.3, "mikeS30");
    s += drawFigure(MA, mp, mat);
    const carrier = (ch, prop, hx, hy, k, yaw, owner, side) => {
      const p = { ...walk(u, { gait: "quiet" }, prop), expr: owner.startsWith("red") ? "off" : "dull" };
      p.feet = stand(0, { contra: 0 }, prop).feet;   // the carriers' feet stay put (they stepped in place while the torso hung beside Mike)
      return drawFigure(ch, p, headAt(ch, p, k, yaw, hx, hy + walkOff * 0.3, owner));
    };
    s += carrier(RED, "red", 330, 830, 200, 165, "redS30");
    s += carrier(FRUIT, "fruit", 780, 880, 200, 195, "frS30");
    x.K.face(560, 1010, 130);
    // the bowler: on Mike's head, off at 60.85, bounces once, jammed back on 61.15
    const hatOn = { x: 560, y: 905 };
    let hx = hatOn.x, hy = hatOn.y, hr = 0, show = 1;
    if (u >= 0.8 && u < 1.0) { const q = (u - 0.8) / 0.2; hx = lerp(560, 640, q); hy = lerp(905, 1560, q * q); hr = 90 * q; }
    else if (u >= 1.0 && u < 1.1) { const q = (u - 1.0) / 0.1; hx = 650; hy = 1560 - 90 * Math.sin(Math.PI * q); hr = 90 + 20 * q; }
    else if (u >= 1.1 && u < 1.3) { const q = ramp(u, 1.1, 1.3); hx = lerp(650, 560, q); hy = lerp(1560, 905, q); hr = lerp(110, 0, q); }
    s += `<g transform="translate(${n(hx)} ${n(hy)}) rotate(${n(hr)})">${O.bowlerFlat({})}</g>`.replace(/<g transform="translate\(([\d.-]+) ([\d.-]+)\) rotate\(([\d.-]+)\)">/, (m, a, b, c) => `<g transform="translate(${a} ${b}) rotate(${c}) scale(0.34)">`);
    // bucket man: foreground right, back to us, bucket in his right grip at (900, 1500); water slops over the rim at 61.45 (u 1.40)
    const bp = { ...stand(u, { contra: 0 }, "plain"), expr: "dull" };
    const bat = headAt(BUCK, bp, 210, 180, 880, 1090, "bucketS30");
    // water slop over the rim (61.45): a small drop leaves the rim to the right and falls, drawn BEHIND the coat (no flat oval, no flash over the grey coat)
    const slop = u > 1.4 ? (() => { const q = cl((u - 1.4) / 0.4); return `<ellipse cx="${n(985 + 30 * q)}" cy="${n(1470 + 150 * q * q)}" rx="9" ry="13" fill="#9fc4e0" stroke="#2A1B16" stroke-width="3" opacity="${n(1 - 0.6 * q)}"/>`; })() : "";
    s += pr("propBucket", { water: 0.9 }, 900, 1560, 190, 0, 1);
    s += slop;
    s += drawFigure(BUCK, bp, bat);
    return s;
  },
});

// ================================================================ S31 61.96-63.45 they drop him in the snowdrift in the park
shots.push({
  id: "31", at: 61.96, end: 63.45,
  fn: (u, x) => {
    const K0 = CAM.D0, K = dolly(K0, 0.05 * E(u / 1.49), [-0.2, 0.6, 3.5]);
    const landed = u >= 0.54;                           // drop 62.26 (u 0.30) + 0.25 s
    const hat = (a) => (u >= 0.54 ? undefined : () => "");
    const bkt = { tip: 0 };
    // the landed Mike is the real kit lying Mike (mikeLyingSol, S32's pose), scaled and turned so his head and boots sit on the park's head / boots points
    const lying = (ctx) => {
      const h = proj(ctx.K, ctx.head), b = proj(ctx.K, ctx.boots); if (!h || !b) return "";
      const dx = 840 - 245, dy = 1760 - 1090, sc = Math.hypot(b[0] - h[0], b[1] - h[1]) / Math.hypot(dx, dy), rot = (Math.atan2(b[1] - h[1], b[0] - h[0]) - Math.atan2(dy, dx)) * 180 / Math.PI;
      return `<g transform="translate(${n(h[0])} ${n(h[1])}) rotate(${n(rot)}) scale(${n(sc)}) translate(-245 -1090)">${mikeLyingSol({ head: [245, 1090], boots: [840, 1760], hat: [-3000, -3000], t: u })}</g>`;
    };
    let s = O.snowPark(K, u, { drawMikeAt: landed ? lying : () => "", bucket: bkt, drawBowlerGround: u >= 0.54 ? undefined : () => "" });
    // the drop: Mike held at the left of the drift, falls into it (u 0.30 -> 0.54), snow puff 12 flakes over 0.4 s
    if (!landed) {
      const q = ramp(u, 0.30, 0.54), mp = { ...stand(u, { contra: 0 }, "mike"), expr: { s: "sleep" }, head: { yaw: 0, tilt: 20, nod: 6 } };
      const hx = lerp(330, 378, q), hy = lerp(800, 1022, q * q), rot = lerp(-12, -80, q);
      const at = headAt(MA, mp, 70, 0, 0, 0, "mikeS31");
      s += `<g transform="translate(${n(hx)} ${n(hy)}) rotate(${n(rot)})">${drawFigure(MA, mp, at)}</g>`;
      const hq = ramp(u, 0.30, 0.54), hatx = lerp(340, 192, hq), haty = lerp(760, 1200, hq * hq);
      s += `<g transform="translate(${n(hatx)} ${n(haty)}) rotate(${n(lerp(0, 160, hq))}) scale(0.3)">${O.bowlerFlat({})}</g>`;
    }
    // puff of snow 62.26-62.66 (12 flakes burst)
    if (u >= 0.30 && u < 0.7) {
      const q = (u - 0.30) / 0.4;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.4 * (i % 3), r = 120 * E(q) * (0.5 + 0.5 * ((i * 7) % 5) / 4); s += `<circle cx="${n(420 + Math.cos(a) * r * 1.2)}" cy="${n(1030 + Math.sin(a) * r * 0.7 - 60 * q)}" r="${n(10 * (1 - q * 0.6))}" fill="#EEF3FB" stroke="#3B4A70" stroke-width="2" opacity="${n(1 - q)}"/>`; }
    }
    // the three men stand in the park world (feet on the snow, backs to the lens) so they sit where the drift and the bucket sit in D0
    const man = (ch, prop, w, yaw, pose, owner) => { const q = proj(K, w), d = toCam(K, w)[2], k = K.f3 / d * HM[prop]; return drawFigure(ch, pose, { x: q[0], y: q[1], k, yaw, owner }); };
    // the throw: wind back (62.0-62.14), heave forward (to 62.28, release 62.26), settle (62.5-62.8); a visible swing of both carriers
    const swing = -8 * ramp(u, 0.0, 0.18) + 34 * ramp(u, 0.18, 0.32) - 26 * ramp(u, 0.5, 0.85), hop = -10 * Math.sin(Math.PI * cl((u - 0.18) / 0.3));
    // arms: carrying (hands forward at the waist), back-swing, heave up and forward at release (u 0.30), open, then hang again
    const aw = ramp(u, 0.0, 0.18), af = ramp(u, 0.18, 0.31), ar = ramp(u, 0.5, 0.85);
    const dY = 0.35 - 0.6 * aw + 1.5 * af - 1.25 * ar, dZ = 0.55 - 0.7 * aw + 1.9 * af - 1.75 * ar;
    const arms = (p) => { const h = {}; for (const S of ["L", "R"]) { const o = p.hands[S]; h[S] = { ...o, at: [o.at[0], o.at[1] + dY, o.at[2] + dZ], elbow: [o.elbow[0], o.elbow[1] + dY * 0.5, o.elbow[2] + dZ * 0.6], pose: u > 0.31 ? "open" : "hold" }; } p.hands = h; return p; };
    const turnQ = u < 1.10 ? 0 : ramp(u, 1.10, 1.45);   // 63.06: Fruit Man and Murphy look round (left-right, 0.35 s)
    const rp = { ...stand(u, { contra: 1 }, "red"), expr: "cold" }; rp.head = { ...(rp.head || {}), yaw: lerp(-35, 25, turnQ), nod: 12 }; rp.pitch = (rp.pitch || 0) + swing; arms(rp);
    s += `<g transform="translate(0 ${n(hop)})">${man(RED, "red", [-2.2, 0, 3.2], 165, rp, "redS31")}</g>`;
    const fp = { ...stand(u, { contra: 0 }, "fruit"), expr: "dart" }; fp.head = { ...(fp.head || {}), yaw: lerp(-45, 45, turnQ) }; fp.pitch = (fp.pitch || 0) + swing; arms(fp);
    s += `<g transform="translate(0 ${n(hop)})">${man(FRUIT, "fruit", [-2.9, 0, 3.8], 185, fp, "frS31")}</g>`;
    { const q = proj(K, [-2.9, 0, 3.8]), d = toCam(K, [-2.9, 0, 3.8])[2]; x.K.face(q[0], q[1] - K.f3 / d * 1.45, 55); }
    const bp = { ...stand(u, { contra: 1 }, "plain"), expr: "dull" };
    const bt = u < 0.70 ? 0 : ramp(u, 0.70, 0.8);   // sets the bucket down at 62.66 (u 0.70)
    bp.pitch = (bp.pitch || 0) + 10 * Math.sin(Math.PI * bt);
    s += man(BUCK, "plain", [1.7, 0, 3.3], 180, bp, "bucketS31");
    s += snowAll(u, { drift: [-30, 140], period: 1.8 });
    return s;
  },
});
