// Iron Mike Malloy board, PART 2b slice 2: S36-S38 (71.63-76.09 s at 1x). Builder p2b-2, 4 Dec 2026. Spec: SHOT-SPEC-P2.md S36-S38.
// Contract: BOARD-CONTRACT.md. One owner: this file. Cameras: camFor("A12b" | "A12c" | "A12d") (bar cam lib); exposure passed per shot
// (TONE is keyed by camera identity, a dolly copy loses it).
// Local helpers (lib gaps, no lib edits): follow (a pixel placement that moves with the S36 dolly), seatedAt (a kit figure seated at a head pixel,
// toast reach with the glass in the fist), doorStrip (the cold light strip at the shut door that widens), silhouette (Mike as a flat backlit shape),
// frozenHands (gang mittens with glasses cut by the frame), snowBurst (40 flakes that curl to the floor), lanternFar (cop + police lantern clipped to the door gap).
// Captions: the spec blocks carry no CAP line, so y 330 (above the 640 face line); phrases from STORY (L21 over S36-S37, L22 over S38).
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { proj } from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { dolly } from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { drawFigure, stand, walk, blend, sitToStand, reach, joints, layer } from "../../../../tools/svg2d/lib/kit.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, policeCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, u) => a + (b - a) * u;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const MB = mikeCh("B"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh(), COP = policeCh("plain");
const h1 = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };   // deterministic hash 0..1
// Local cameras (lib gap): the spec camera numbers do not hold the spec pixel layout (the lib A12b/c/d put the door behind the gang / small and far);
// fitted (random search, 1-2 px on the door corners) so the door lands on the spec rectangles: S36 door x 820-1000 y 560-1000, S37 330-760 x 520-1500, S38 430-810 x 640-1560.
const T36 = [0.858, 0.287, 7.879], CAM36 = mkCam([-0.756, 1.402, 3.28], T36, 1000);
const CAM37 = mkCam([2.641, 1.251, 5.182], [2.636, 1.178, 10.181], 1000), CAM38 = mkCam([2.466, 1.432, 5.011], [2.451, 1.436, 10.011], 1000);
const GLASS = { w: 120, h: 150, fill: "#E9B676" };

// A pixel placement that follows a dollied camera: p0 = the pixel at the undollied camera K0 of a point whose world anchor is w.
function follow(K0, K, w, p0) { const a = proj(K0, w), b = proj(K, w), s = (K.f3 / Math.hypot(...[0, 1, 2].map((i) => w[i] - K.C[i]))) / (K0.f3 / Math.hypot(...[0, 1, 2].map((i) => w[i] - K0.C[i]))); return { x: b[0] + (p0[0] - a[0]) * s, y: b[1] + (p0[1] - a[1]) * s, s }; }

// A kit figure seated: head centre at pixel (hx, hy), k = px per head height. glass: grip pixel of the raised glass (null = hands in the lap).
function seatedAt(ch, prop, hx, hy, k, yaw, o) {
  const base0 = sitToStand(1, { dir: "down", t0: 0, dur: 1 }, prop);
  const j0 = joints(ch, base0, { x: 0, y: 0, k, yaw }).Jp.head, at = { x: hx - j0[0], y: hy - j0[1], k, yaw, owner: o.owner };
  let pose = { ...base0, expr: o.expr, head: { ...base0.head, yaw: o.headYaw ?? 0, tilt: o.tilt ?? 0, nod: 0 }, breath: 0.5 - 0.5 * Math.cos(2 * Math.PI * (o.t ?? 0) / 3.4), blink: o.blink ?? 0 };
  if (o.glass) {
    const r = reach(1, { hand: o.hand ?? "R", grip: { px: o.glass, at }, t0: -1, dur: 0.5, pose: "grip", prop: "glass", hold: true, base: pose, lean: 8 }, prop);
    pose = { ...r, expr: pose.expr, head: pose.head, hands: { ...r.hands, [o.hand ?? "R"]: { ...r.hands[o.hand ?? "R"], glass: GLASS } } };
  }
  return drawFigure(ch, pose, at);
}

// The cold strip of the street light at the shut door: the floor strip under it and a gap line along the leaf's edge, w = 0..1.
function doorStrip(K, w) {
  const P = (x, y, z) => proj(K, [x, y, z]);
  const a = P(2.2, 0.0, 7.38), b = P(3.1, 0.0, 7.38), c = P(3.1 - 0.05 * w, 0.0, 7.38 - (0.25 + 1.1 * w)), d = P(2.2 + 0.05 * w, 0.0, 7.38 - (0.25 + 1.1 * w));
  const g0 = P(2.2, 0.02, 7.37), g1 = P(2.2, 2.15, 7.37), gw = 3 + 11 * w;
  if (!a || !b || !c || !d || !g0 || !g1) return "";
  return `<g style="mix-blend-mode:screen"><path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${d[0]} ${d[1]}Z" fill="#8ea4c8" opacity="${n(0.12 + 0.5 * w)}"/>`
    + `<path d="M${g0[0]} ${g0[1]} L${g1[0]} ${g1[1]}" stroke="#a9c1e6" stroke-width="${n(gw)}" opacity="${n(0.25 + 0.6 * w)}" stroke-linecap="round"/></g>`;
}

// Mike as a flat backlit shape (S37): the figure drawn, then crushed to a cold near-black with a thin edge glow, so the coat + bowler bulk reads against the doorway.
let SID = 0;
const silhouette = (svg) => { const id = "sil" + (SID++); return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.05 0 0 0 0.03  0 0.06 0 0 0.04  0 0 0.09 0 0.07  0 0 0 1 0"/></filter></defs><g filter="url(#${id})">${svg}</g>`; };

// Gang mittens with glasses frozen mid-air, coming from the lower left edge. each: { x, y (wrist), ang, s (scale), sleeve }
function frozenHands(list, dy = 0) {
  let s = "";
  for (const m of list) {
    const a = m.ang * Math.PI / 180, bx = m.x - Math.sin(a) * 700, by = m.y + dy + Math.cos(a) * 700, wx = m.x, wy = m.y + dy;
    s += `<path d="M${n(bx)} ${n(by)} L${n(wx)} ${n(wy)}" stroke="#241714" stroke-width="${m.s * 150}" stroke-linecap="round"/><path d="M${n(bx)} ${n(by)} L${n(wx)} ${n(wy)}" stroke="${m.sleeve}" stroke-width="${m.s * 150 - 14}" stroke-linecap="round"/>`;
    s += mitten({ x: wx, y: wy, ang: m.ang, scale: m.s, pose: "grip", skin: "#DDA27E", glass: GLASS, owner: m.owner, line: "#2A1B16", w: 6, k: 1 });
  }
  return s;
}

// 40 flakes blown in at the door, curling to the floor: origin (ox, oy) the doorway, floor line fy; t0 = u the burst starts.
function snowBurst(u, t0, ox, oy, fy) {
  if (u < t0) return "";
  const tau = u - t0; let s = "";
  for (let i = 0; i < 40; i++) {
    const d = h1(i, 1) * 0.35, a = tau - d; if (a < 0) continue;
    const vx = -180 - 260 * h1(i, 2), life = 0.9 + 0.7 * h1(i, 3), ph = h1(i, 4) * 6.28, r = 3 + 3 * h1(i, 5);
    const x = ox + (h1(i, 6) - 0.5) * 260 + vx * a * (1 - 0.35 * a) + 40 * Math.sin(a * 7 + ph) * a;
    const y = Math.min(fy + 30 * h1(i, 7), oy - 380 + h1(i, 8) * 700 + 90 * a + 520 * a * a);
    const op = cl(a / 0.1) * cl(1 - (a - life) / 0.4) * 0.95; if (op < 0.02) continue;
    s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.8)}" fill="#e6eefa" opacity="${n(op)}"/>`;
  }
  return s;
}

// ================================================================ S36 71.63-72.82 the toast; the door strip widens; four heads turn
export const shots = [];
const CH = { red: [-0.85, 5.0], ut: [-0.3, 5.2], fruit: [0.25, 5.0], tony: [-0.3, 3.8] };
shots.push({
  id: "36", at: 71.63, end: 72.82, cap: cap(CY, "The next night,|the door creaked open."),
  fn: (u, x) => {
    const K0 = CAM36, T = T36, K = dolly(K0, 0.06 * E(u / 1.19), T);
    const fol = (c, p0) => follow(K0, K, [c[0], 0.8, c[1]], p0);
    const up = ramp(u, 0.2, 0.4);                                   // glasses rise 71.83-72.03
    const clink = Math.exp(-Math.pow((u - 0.43) / 0.05, 2)) * 5;    // the clink: a 5 px tap
    const smile = ramp(u, 0.45, 0.65);
    const turn = (u0) => ramp(u, u0, u0 + 0.14);
    const tipOf = (px, py, dxUp) => [lerp(px, px + dxUp, 1), 0];
    // heads + glass pixels at the undollied camera (spec px win); the glass climbs from the felt (y 1090) to the toast (y 985)
    const gy = (y1) => lerp(1090, y1, up);
    const fig = (id, ch, prop, c, h0, k0, yaw, o, g0) => { const f = fol(c, h0), g = g0 ? fol(c, [g0[0] - (g0[0] - 590) * 0, g0[1]]) : null; return { f, g }; };
    const R_ = fol(CH.red, [520, 820]), U_ = fol(CH.ut, [650, 760]), F_ = fol(CH.fruit, [790, 830]), T_ = fol(CH.tony, [230, 900]);
    const gR = fol(CH.red, [560, gy(992)]), gU = fol(CH.ut, [622, gy(972)]), gF = fol(CH.fruit, [690, gy(990)]), gT = fol(CH.tony, [462, gy(1005)]);
    const bump = (g) => [g.x + (g === gR ? clink : g === gF ? -clink : 0), g.y];
    const actors = [
      { at: [CH.red[0], 0.8, CH.red[1]], sort: [-0.85, 0.8, 5.6], draw: () => seatedAt(RED, "red", R_.x, R_.y, 160 * R_.s, 22, { owner: "redT", expr: u < 0.45 ? "grin" : "grin", headYaw: -4 + 60 * turn(0.88), blink: 0, t: u }) },
      { at: [CH.ut[0], 0.8, CH.ut[1]], sort: [-0.3, 0.8, 5.7], draw: () => seatedAt(UT, "undertaker", U_.x, U_.y, 165 * U_.s, 0, { owner: "utT", expr: { s: u > 0.45 ? "smile" : "mourn", a: smile }, headYaw: 62 * turn(0.93), t: u }) },
      { at: [CH.fruit[0], 0.8, CH.fruit[1]], sort: [0.25, 0.8, 5.6], draw: () => seatedAt(FRUIT, "fruit", F_.x, F_.y, 150 * F_.s, -22, { owner: "frT", expr: "eager", headYaw: 20 + 50 * turn(0.98), t: u }) },
      { at: [CH.tony[0], 0.8, CH.tony[1]], sort: [-0.3, 0.8, 2.6], draw: () => seatedAt(TONY, "tony", T_.x, T_.y, 300 * T_.s, 138, { owner: "tonyT", expr: "scheme", headYaw: 20 + 30 * turn(0.9), glass: bump(gT), t: u }) },
      { at: [CH.tony[0], 0.3, CH.tony[1]], sort: [-0.3, 0.8, 2.7], draw: () => { const sx = T_.x + 6 * T_.s, sy = T_.y + 650 * T_.s, fy = T_.y + 805 * T_.s, rx = 260 * T_.s, ry = 62 * T_.s, lw = 30 * T_.s;
        const leg = (x0, x1) => `<path d="M${n(x0)} ${n(sy)} L${n(x1)} ${n(fy)}" stroke="#241714" stroke-width="${n(lw + 8)}" stroke-linecap="round"/><path d="M${n(x0)} ${n(sy)} L${n(x1)} ${n(fy)}" stroke="#6b4630" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
        return leg(sx - rx * 0.7, sx - rx * 0.95) + leg(sx + rx * 0.7, sx + rx * 0.95) + leg(sx, sx - rx * 0.1)
          + `<ellipse cx="${n(sx)}" cy="${n(sy + 40 * T_.s)}" rx="${n(rx)}" ry="${n(ry)}" fill="#3a2418" stroke="#241714" stroke-width="5"/><ellipse cx="${n(sx)}" cy="${n(sy)}" rx="${n(rx)}" ry="${n(ry)}" fill="#7a5233" stroke="#241714" stroke-width="5"/>`; } },
      { at: [-0.3, 0.8, 4.4], sort: [-0.3, 0.9, 3.6], draw: () => { const p = fol([-0.3, 4.5], [560, 1180]); return `<g transform="translate(${n(p.x)} ${n(p.y)}) scale(${n(300 * p.s / 390)} ${n(150 * p.s / 390)})">${R.propPolicy({})}</g><g transform="translate(${n(p.x + 150 * p.s)} ${n(p.y - 6)}) scale(${n(0.45 * p.s)})">${R.propCards({ n: 5, spread: 8 })}</g>`; } },
    ];
    // the three toasting arms: sleeve from the shoulder + mitten with the glass, drawn after the table (the table edge would hide a hand at the figure's depth)
    const arm = (f, kk, sd, g, sleeve, ow) => { const gp = bump(g), sc = 0.38 * kk * f.s / 280 * 1.15, wx = gp[0], wy = gp[1] + 120 * sc, sx = f.x + sd * 0.42 * kk * f.s, sy = f.y + 0.85 * kk * f.s, w = 0.3 * kk * f.s;
      return `<path d="M${n(sx)} ${n(sy)} L${n(wx)} ${n(wy)}" stroke="#241714" stroke-width="${n(w + 8)}" stroke-linecap="round"/><path d="M${n(sx)} ${n(sy)} L${n(wx)} ${n(wy)}" stroke="${sleeve}" stroke-width="${n(w)}" stroke-linecap="round"/>` + mitten({ x: wx, y: wy, ang: 0, scale: sc, pose: "grip", skin: "#E78772", glass: GLASS, owner: ow, line: "#2A1B16", w: 5, k: 1 }); };
    actors.push({ at: [-0.3, 0.9, 4.6], sort: [-0.3, 0.9, 3.0], draw: () => arm(R_, 160, -1, gR, "#8a6a3a", "toR.R") + arm(U_, 165, -1, gU, "#2a2226", "toU.R") + arm(F_, 150, -1, gF, "#5a4636", "toF.R") });
    return barSet(K, u, { light: "N", exposure: 1.8, actors, hide: ["chairs"], door: 0.12 * ramp(u, 0.6, 1.19) }) + doorStrip(K, ramp(u, 0.6, 1.19));
  },
});

// ================================================================ S37 72.82-74.35 the door swings in; a huge dark coat fills the doorway
shots.push({
  id: "37", at: 72.82, end: 74.35,
  cam: (u) => ({ z: 1 + 0.08 * E(u / 1.53), cx: 540, cy: 900 }),
  fn: (u, x) => {
    const K = CAM37;
    const swing = u < 0.30 ? 0.12 : u < 0.65 ? lerp(0.12, 0.88, 1 - Math.pow(1 - (u - 0.30) / 0.35, 3)) : 0.88 - 0.05 * Math.exp(-Math.pow((u - 0.72) / 0.08, 2));
    const grow = ramp(u, 1.10, 1.40), enter = ramp(u, 0.36, 0.74), show = ramp(u, 0.36, 0.62);   // he steps over the threshold in 11 frames (u 0.36-0.74), then stands planted
    const mx = lerp(545, 556, enter), my = lerp(1405, 1480, enter), mkk = 200 * lerp(0.9, 1, enter) * (1 + 0.05 * grow);   // grow = scale about the planted feet
    const mk = (pose) => drawFigure(MB, pose, { x: mx, y: my, k: mkk, yaw: -14 * enter, owner: "mikeB37" });
    const pose = blend(walk(u * 1.3, { gait: "quiet" }, "mikeBig"), stand(u, { contra: 0 }, "mikeBig"), ramp(u, 0.62, 0.78));
    const lit = 0.5 * ramp(u, 1.15, 1.53);   // the street light starts to reach him at the end, so the cut to the lit shot is not a pop
    const actors = [{ at: [2.65, 0, 6.9], bias: -0.4, draw: () => (show > 0.01 ? `<g opacity="${n(show)}">${silhouette(mk({ ...pose, expr: "calm" }))}</g>` + (lit > 0.01 ? `<g opacity="${n(lit)}">${mk({ ...pose, expr: "calm" })}</g>` : "") : "") }];
    let s = barSet(K, u, { light: "O", exposure: 1.5, door: swing, actors });
    s += `<ellipse cx="${n(mx + 10)}" cy="${n(my + 20)}" rx="${n(190 * mkk / 200)}" ry="40" fill="#0c0a12" opacity="${n(0.5 * ramp(u, 0.5, 0.8) * show)}"/>`;
    s += snowBurst(u, 0.80, 545, 900, 1480);
    // the three gang mittens + glasses, frozen (lower left); one drip from Murphy's glass at 74.10 (u 1.28)
    s += frozenHands([{ x: 110, y: 1610, ang: 12, s: 1.0, sleeve: "#5a463a", owner: "g1.R" }, { x: 250, y: 1560, ang: 18, s: 0.95, sleeve: "#3f4a5a", owner: "g2.R" }, { x: 350, y: 1640, ang: 10, s: 0.92, sleeve: "#4e3a46", owner: "g3.R" }]);
    const dr = cl((u - 1.28) / 0.3);
    if (dr > 0 && dr < 1) s += `<ellipse cx="${n(116)}" cy="${n(1745 + 150 * dr * dr)}" rx="6" ry="${n(9 + 8 * dr)}" fill="#E9B676" opacity="${n(1 - dr * 0.7)}"/>`;
    return s;
  },
});

// ================================================================ S38 74.35-76.09 Mike steps into the light, beaming; the lantern swings away
shots.push({
  id: "38", at: 74.35, end: 76.09, cap: cap(CY, "Police found him.|A charity gave him new clothes."),
  cam: (u) => ({ z: 1 + 0.06 * E(u / 1.74), cx: 600, cy: 950 }),
  fn: (u, x) => {
    const K = CAM38;
    const proud = ramp(u, 1.30, 1.55);
    const standP = stand(u, { contra: 0 }, "mikeBig");
    let pose = standP;   // planted: feet fixed the whole shot (the walk blend slid the boots)
    pose = { ...pose, expr: proud > 0.5 ? "beam" : "proud", talk: 0, head: { ...pose.head, yaw: -22, tilt: 0, nod: -4 * proud } };
    if (proud > 0.01) { const op = { ...pose.hands }; for (const S of ["L", "R"]) { const h = op[S]; if (h) op[S] = { ...h, at: [h.at[0] + (S === "L" ? 0.35 : -0.35) * proud, h.at[1] + 0.25 * proud, h.at[2]], pose: "open" }; } pose.hands = op; }
    const mx = 616, mk = () => `<ellipse cx="${n(mx)}" cy="1580" rx="185" ry="28" fill="#0c0a12" opacity="0.45"/>` + drawFigure(MB, pose, { x: mx, y: 1576, k: 220, yaw: lerp(-14, -32, ramp(u, 0.2, 0.8)), owner: "mikeB38" });
    const actors = [{ at: [2.3, 0, 6.7], bias: -0.4, draw: mk }];
    let s = barSet(K, u, { light: "O", exposure: 1.5, door: 0.88, actors });
    // the policeman far down the street through the gap right of Mike, lantern swings away right and is gone behind the jamb by 75.60 (u 1.25)
    const sw = ramp(u, 0.9, 1.25), lx = 790 + 85 * sw, ly = 1010 - 18 * Math.sin(sw * Math.PI) + 10 * sw, ck = 44;
    const gap = `<clipPath id="g38"><rect x="640" y="520" width="${n(900 - 640 - 0)}" height="800"/></clipPath>`;
    s += `${gap}<g clip-path="url(#g38)"><g transform="translate(${n(85 * sw)} 0)">${drawFigure(COP, { ...stand(u, { contra: 1 }, "plain"), hands: undefined }, { x: 745, y: 1135, k: ck, yaw: 180, owner: "cop38" })}</g>`
      + `<g transform="translate(${n(lx)} ${n(ly)}) scale(${n(60 / 455)})">${R.propPoliceLantern({})}</g><circle cx="${n(lx)}" cy="${n(ly - 22)}" r="26" fill="#FFE7A0" opacity="0.28"/></g>`;
    // two gang glasses frozen, lower left (x 0-330, y 1500-1800)
    s += frozenHands([{ x: 90, y: 1640, ang: 12, s: 0.95, sleeve: "#5a463a", owner: "g1.R" }, { x: 245, y: 1600, ang: 16, s: 0.9, sleeve: "#3f4a5a", owner: "g2.R" }]);
    return s;
  },
});
