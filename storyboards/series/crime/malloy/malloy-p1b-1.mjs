// Iron Mike Malloy board, slice p1b-1: S11-S14 (19.84-27.30 s at 1x). Builder p1b-1, 4 Dec 2026. Spec: SHOT-SPEC-P1.md S11-S14.
// Contract: BOARD-CONTRACT.md. Libs imported directly, one owner: this file. Spec px win: props / hands / gang faces are screen-space
// overlays on top of barSet (the bar lib has no table-top props); Mike is a barSet actor (seated, projected).
// Local helpers (lib gaps): armAt (sleeve + cuff + mitten entering from a screen edge), seatMike (seated / slumped kit Mike as an actor),
// pageFlip (policy riffle), localStool (tiltable end stool for S14), headFig (a kit figure placed by its head pixel).
// Captions: the spec blocks carry no CAP line; L08 starts in S11 (default y 420, faces stay below 640), phrases from the line text.
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { drawFigure, stand, sitToStand, layer, joints } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, CAST } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";
import { shape } from "../../../../tools/svg2d/lib/oldcel.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const mix = (a, b, u) => a + (b - a) * u;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 420;
const MIKE = mikeCh("A"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();
const INK = "#2A1B16";
// Local cameras (lib gap): the true A5 / A6 axes put the end stool at the left edge with its head out of frame (+x is screen-left looking -z; spec px 820,660
// assume it on the right). Same eye, aim swivelled so the table stays near the spec (654,1258) and Mike's head lands at ~(313,639) (A5m) / (794,636) (A6m).
const A5M = mkCam([-0.5, 2.7, 5.9], [0.4, 0.76, 3.4], 900), A6M = mkCam([-0.5, 1.3, 5.0], [1.1, 0.6, 3.9], 900);
// "push z about P" with P fixed on screen: the contract cam sends page point (cx, cy) to the screen centre, so cx = P - (P - centre) / z
const pushAbout = (z, P) => ({ z, cx: P[0] - (P[0] - 540) / z, cy: P[1] - (P[1] - 960) / z });
const A4M = mkCam([-0.3, 1.30, 6.2], [2.65, 1.20, 2.1], 1000);   // A4 swivelled so Mike's head lands at ~(620, 906) (spec 620,900)
const MK = 0.47;   // metres per hh for the kit Mike (set 3.45 hh = 1.62 m): k_px_per_hh = ctx.k * MK

// ---------------------------------------------------------------- helpers
// A forearm entering from off-screen: wrist (x, y), dir deg (0 = pointing up the screen, 90 = right), sleeve + cuff + a mitten. pose per mitten().
function armAt(x, y, dir, o = {}) {
  const a = dir * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx, w = o.w ?? 74, len = o.len ?? 1400, cw = o.cuff ?? 70;
  const P = (d, s) => [x - dx * d + px * s, y - dy * d + py * s];
  let s = shape([P(cw, -w * 0.5), P(len, -w * 0.62), P(len, w * 0.62), P(cw, w * 0.5)], o.sleeve ?? CAST.sleeveT, { w: 6, col: INK, seed: 3 });
  s += shape([P(0, -w * 0.46), P(cw, -w * 0.52), P(cw, w * 0.52), P(0, w * 0.46)], o.cuffCol ?? CAST.cream, { w: 6, col: INK, seed: 4 });
  s += mitten({ x, y, ang: dir, scale: o.scale ?? 0.8, pose: o.pose ?? "open", skin: CAST.skin, skinS: CAST.skinS, line: INK, w: 6, owner: o.owner ?? "arm.R", glass: o.glass, hand: undefined });
  return s;
}
// Fix B6 item 5: an arm with an elbow (upper arm S -> E, round elbow, forearm E -> W via armAt): wrist W, forearm dir (deg, 0 = up, 180 = down), forearm length lf,
// the upper arm leaves the elbow along (ux, uy) for lu px (off-screen).
function armElbow(W, dir, lf, ux, uy, lu, o = {}) {
  const a = dir * Math.PI / 180, E = [W[0] - Math.sin(a) * lf, W[1] + Math.cos(a) * lf], w = o.w ?? 70, m = Math.hypot(ux, uy), S = [E[0] + ux / m * lu, E[1] + uy / m * lu];
  const nx = -uy / m, ny = ux / m, sl = o.sleeve ?? CAST.sleeveT;
  let g = shape([[E[0] + nx * w * 0.5, E[1] + ny * w * 0.5], [S[0] + nx * w * 0.62, S[1] + ny * w * 0.62], [S[0] - nx * w * 0.62, S[1] - ny * w * 0.62], [E[0] - nx * w * 0.5, E[1] - ny * w * 0.5]], sl, { w: 6, col: INK, seed: 5 });
  g += `<circle cx="${n(E[0])}" cy="${n(E[1])}" r="${n(w * 0.56)}" fill="${sl}" stroke="${INK}" stroke-width="6"/>`;
  return g + armAt(W[0], W[1], dir, { ...o, len: lf + 10 });
}
// A kit figure placed by its head pixel (hx, hy); k px per hh.
function headFig(ch, pose, hx, hy, k, yaw, owner) {
  const J = joints(ch, pose, { x: 0, y: 0, k, yaw, owner }).Jp.head;
  return drawFigure(ch, pose, { x: hx - J[0], y: hy - J[1], k, yaw, owner });
}
// Mike seated on the end stool (kit pose, hh = 0.47 m); slump 0..1 = upright -> head on the bar. Local copy of slumpPose (scenes/malloy-mike-sheet.mjs).
const mixHand = (a, b, u) => ({ at: a.at.map((v, i) => v + (b.at[i] - v) * u), elbow: a.elbow ? a.elbow.map((v, i) => v + (b.elbow[i] - v) * u) : b.elbow, pose: u > 0.5 ? b.pose : a.pose });
function mikePose(slump, expr, o = {}) {
  const e = E(slump), base = sitToStand(5, { seat: 1.55, dir: "down", t0: 0, dur: 1 }, "mike"), by = 2.2;
  const p = layer(base, { pitch: 55 * e + (o.pitch ?? 0), bend: 20 * e, head: { nod: -70 * e + (o.nod ?? 0), tilt: 25 * e + (o.tilt ?? 0), yaw: o.yaw ?? 0 } }, 1);
  const h = (S, z) => ({ at: [(S === "L" ? 1 : -1) * 0.26, by + 0.1, 0.95 - z], elbow: [(S === "L" ? 1 : -1) * 0.5, by + 0.14, 0.3], pose: S === "R" ? "relax" : "open" });
  p.hands = { L: { ...base.hands.L, ...mixHand(base.hands.L, h("L", 0.2), e) }, R: { ...base.hands.R, ...mixHand(base.hands.R, h("R", 0), e) } };
  if (o.rHand) p.hands.R = o.rHand;
  p.expr = expr;
  return p;
}
const seatMike = (pose, yaw, ex = {}) => (ctx) => `<g>${drawFigure(MIKE, pose, { x: ctx.S[0] + (ex.dx ?? 0), y: ctx.S[1], k: ctx.k * MK, yaw, owner: "mikeA" + (ex.id ?? "") })}</g>`;
// the page riffle at the right edge of the policy: leaves flipping from the right stack toward the left (q 0..1)
function pageFlip(x, y, s, q) {
  let o = "";
  for (let i = 0; i < 6; i++) {
    const qi = cl(q * 1.5 - i * 0.1), ang = qi * 160, c = Math.cos(ang * Math.PI / 180), top = y - 390 * s, w = 143 * s * c;
    if (qi <= 0.02 || qi >= 0.98) continue;
    o += shape([[x + 20 * s, y - 6 * s], [x + 20 * s + w, y - 6 * s - 4 * s * Math.sin(ang * Math.PI / 180)], [x + 20 * s + w, top], [x + 20 * s, top + 8 * s]], i % 2 ? "#f4ead2" : "#e9dcc0", { w: 3, col: INK, seed: 30 + i });
  }
  return o;
}
const shadowEll = (x, y, rx, ry, op) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#1a100a" opacity="${n(op)}"/>`;
const prop = (name, o, x, y, sc, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(sc)})">${R[name](o)}</g>`;
// Fix B6 items 1+3: the table is zoomed (cam z 1.5-1.66 about the table centre TC) so the policy and the bottle rest on the tabletop (the spec's 520 px policy
// was wider than the 450 px table); Mike is a screen overlay at (820,660) (director), converted to page px for the zoom.
const TC = [690, 1278], POLS = 0.62;
const pg = (sx, sy, z) => [TC[0] + (sx - TC[0]) / z, TC[1] + (sy - TC[1]) / z];
const z11 = (u) => mix(1.5, 1.58, E(u / 2.38)), z13 = (u) => mix(1.58, 1.66, E(u / 1.3));
// Mike seated beyond the table: the figure is cut by the tabletop ellipse (screen rx 367 ry 322 about (650,1312)) so his legs go behind it, not onto it
function mikeOv(pose, z, id) {
  const [px, py] = pg(820, 660, z), ex = (sx, sy) => pg(sx, sy, z), c = ex(650, 1312), rx = 367 / z, ry = 322 / z;
  const clip = `<clipPath id="mk${id}"><path clip-rule="evenodd" d="M-3000,-3000 H5000 V5000 H-3000Z M${n(c[0] - rx)},${n(c[1])} a${n(rx)},${n(ry)} 0 1 0 ${n(2 * rx)},0 a${n(rx)},${n(ry)} 0 1 0 ${n(-2 * rx)},0Z"/></clipPath>`;
  return clip + `<g clip-path="url(#mk${id})">${headFig(MIKE, pose, px, py, 125 / z, 150, "mikeOv" + id)}</g>`;
}

// ================================================================ S11 19.84-22.22 the policy beside the empty cash box (A5 top-down)
export const shots = [];
shots.push({
  id: "11", at: 19.84, end: 22.22, cap: cap(CY, "Insure him|for over a thousand dollars.|Drink him to death.|It had to look like an accident."),
  fn: (u, x) => {
    const K = A5M, t = x.t, z = z11(u);
    const sleep = mikePose(1, { s: "sleep", bar: true, bubble: 0.3 + 0.3 * Math.sin(u * 2.2) });
    let s = barSet(K, t, { light: "N", actors: [] });
    s += mikeOv(sleep, z, "11");
    // cash box, open and empty (on the floor left of the table)
    s += shadowEll(330, 1250 + 78, 120, 20, 0.35) + prop("propCashBox", { coins: [] }, 330, 1250 + 76, 0.55);
    // policy: drops in from the top at 20.15 (u 0.31), lands at 20.40, 2 px bounce, rests on the tabletop
    const d = ramp(u, 0.31, 0.56), land = u >= 0.56, bounce = land ? 2 * Math.sin(cl((u - 0.56) / 0.12) * Math.PI) * (1 - cl((u - 0.56) / 0.12)) : 0;
    const base = TC[1] + 195 * POLS;
    if (u >= 0.31) {
      const py = base - (1 - d * d) * 1400 - bounce;
      s += shadowEll(TC[0] + 4, base + 5, 100 * (0.5 + 0.5 * d), 14 * (0.4 + 0.6 * d), 0.4 * d);
      s += prop("propPolicy", { steam: 0 }, TC[0], py, POLS, -4);
    }
    // Tony's point finger: enters from the bottom at 21.00, slides to the policy by 21.70, rests on the seal at 21.90
    const seal = [TC[0] + 4, base - 118 * POLS];
    const mv = ramp(u, 1.16, 1.86), en = ramp(u, 1.0, 1.16);
    if (u > 0.95) {
      const tip = 330 * 0.55, tx = mix(450, seal[0], mv), ty = mix(1400, seal[1], mv) + (1 - en) * 700;
      const dir = mix(-8, 14, mv), a = dir * Math.PI / 180;
      s += armAt(tx - Math.sin(a) * tip, ty + Math.cos(a) * tip, dir, { pose: "point", owner: "tonyS11.R", scale: 0.55, w: 56 });
    }
    return s;
  },
  cam: (u) => pushAbout(z11(u), TC),
});

// ================================================================ S12 22.22-24.17 the seal and four leaning faces (A6)
const SEAL12 = [560, 1300];
shots.push({
  id: "12", at: 22.22, end: 24.17,
  fn: (u, x) => {
    const K = A6M, t = x.t;
    const sleep = mikePose(1, { s: "sleep", bar: true, bubble: 0.4 });
    let s = barSet(K, t, { light: "N", actors: [{ at: [2.2, 0, 2.15], bias: -0.05, draw: seatMike(sleep, 180) }] });
    // four faces in an arc (L->R Red, Undertaker, Tony, Fruit Man), eyes at the seal from 22.30; brows up one by one from 23.40 (u 1.18, 0.08 apart); lean 20 px from 23.60
    const lean = ramp(u, 1.38, 1.6) * 20, kk = 215;
    const brow = (i) => ramp(u, 1.18 + i * 0.08, 1.26 + i * 0.08);
    const F = [
      [RED, 190, 835, 14, "red", brow(0) > 0.5 ? "grin" : "off"],
      [UT, 430, 770, 8, "undertaker", brow(1) > 0.5 ? "lit" : "measure"],
      [TONY, 660, 770, -8, "tony", brow(2) > 0.5 ? "scheme" : "grim"],
      [FRUIT, 900, 835, -14, "fruit", brow(3) > 0.5 ? "eager" : "dull"],
    ];
    s += `<clipPath id="c12"><path d="M-300,0 H1500 V1215 H330 L0,1560 L-300,1900 Z"/></clipPath><g clip-path="url(#c12)">`;
    F.forEach(([ch, hx, hy, yaw, pr, ex], i) => {
      const dir = hx < 540 ? 1 : -1, px = hx + dir * lean, py = hy + lean * 0.5 + 6 * Math.sin(u * 2 + i);
      const pose = layer({ ...stand(u, { contra: i % 2 ? -1 : 1, blinks: [0.4 + i * 0.1] }, pr), expr: { s: ex, look: [dir * 0.1, 0.8] } }, { head: { nod: 22, yaw: 0 } }, 1);
      s += headFig(ch, pose, px, py, kk, yaw * 1.0, "g12" + pr);
      x.K.face(px, py, 105);
    });
    s += `</g>`;
    // the policy, seal at (560, 1300) 160 px: scale 1.29
    const sc = 1.29, ax = SEAL12[0], ay = SEAL12[1] + 118 * sc;
    s += shadowEll(ax + 8, ay + 8, 170, 22, 0.4) + prop("propPolicy", { steam: 0 }, ax, ay, sc);
    // Tony's thumb riffles the 12 pages at 22.40 (u 0.18), 0.4 s
    const fq = cl((u - 0.18) / 0.4);
    if (fq > 0 && fq < 1) s += pageFlip(ax + 143 * sc * 0.15, ay, sc, fq);
    s += armElbow([ax + 175 * sc, ay + 80], 322, 300, 1, 0.6, 420, { pose: "pinch", owner: "tonyS12.R", scale: 0.7, w: 70 });   // forearm up from the elbow near the bottom-right corner, upper arm off-screen
    // seal flash on "thousand" (22.95 = u 0.73, 0.2 s)
    const fl = u > 0.73 && u < 0.93 ? Math.sin((u - 0.73) / 0.2 * Math.PI) : 0;
    if (fl > 0.02) s += `<g opacity="${n(fl)}"><circle cx="${SEAL12[0]}" cy="${SEAL12[1]}" r="${n(130 * fl + 60)}" fill="#FFF0B8" opacity="0.5"/><path d="M${SEAL12[0] - 34},${SEAL12[1] - 40} l10,22 l24,-8 l-12,26 l22,10 l-26,6 l4,26 l-24,-18 l-18,16 l4,-26 l-24,-4 l20,-12 l-14,-24 l24,8z" fill="#FFFAE0" stroke="#D4A45C" stroke-width="3"/></g>`;
    return s;
  },
  cam: (u) => pushAbout(mix(1.0, 1.12, E(u / 1.95)), SEAL12),
});

// ================================================================ S13 24.17-25.47 the bottle on the policy, four hands (A5 closer)
shots.push({
  id: "13", at: 24.17, end: 25.47,
  fn: (u, x) => {
    const K = A5M, t = x.t, z = z13(u);
    const roll = ramp(u, 0.93, 1.1);   // 25.10 Mike rolls his head (25 deg), bubble pops
    const sleep = mikePose(1, { s: "sleep", bar: true, bubble: u < 0.95 ? 0.5 : Math.max(0, 0.5 - (u - 0.95) * 6) }, { tilt: 25 * roll });
    let s = barSet(K, t, { light: "N", actors: [] });
    s += mikeOv(sleep, z, "13");
    s += shadowEll(330, 1250 + 78, 120, 20, 0.35) + prop("propCashBox", { coins: [] }, 330, 1250 + 76, 0.55);
    const base = TC[1] + 195 * POLS;
    s += shadowEll(TC[0] + 4, base + 5, 100, 14, 0.4) + prop("propPolicy", { steam: 0 }, TC[0], base, POLS, -4);
    // bottle thuds down on the policy at 24.35 (u 0.18): 3 px squash, contact shadow; its base sits on the policy (on the tabletop)
    const BX = TC[0] - 6, BB = base - 52, sc = 0.75, dr = ramp(u, 0.0, 0.18), sq = u > 0.18 ? 0.03 * Math.sin(cl((u - 0.18) / 0.1) * Math.PI) : 0;
    const by = BB - (1 - dr * dr) * 900;
    s += shadowEll(BX + 6, BB + 4, 60 * (0.4 + 0.6 * dr), 11 * dr, 0.45 * dr);
    s += `<g transform="translate(${BX} ${n(by)}) scale(${n(1 + sq)} ${n(1 - sq)}) scale(${sc})">${R.propWhiskey({ level: 1 })}</g>`;
    // four hands reach in from four edges from 24.80 (u 0.63), palms on the glass (done by 25.30). Wrist targets from the bottle (half width 44, shoulder BB-237)
    const r = ramp(u, 0.63, 1.1), hw = 44, sh = BB - 237;
    const arms = [
      { to: [BX - hw - 199, BB - 105], from: [BX - 1100, BB], dir: 90, sleeve: CAST.sleeveT, cuffCol: CAST.cream, o: "tonyS13.R" },      // Tony: left edge, cream cuff
      { red: true, o: "redS13.L" },   // Red: from the top, bent at the elbow (below)
      { to: [BX + hw + 199, BB - 110], from: [BX + 1100, BB + 100], dir: 270, sleeve: CAST.utCoat, cuffCol: "#14100E", o: "utS13.L" },    // Undertaker: right edge, black cuff
      { to: [BX + 35, BB + 197], from: [BX + 120, BB + 1400], dir: 0, sleeve: CAST.frCoat, cuffCol: CAST.apron, o: "fruitS13.R" },       // Fruit: bottom edge, apron edge
    ];
    arms.forEach((a) => {
      const e = E(r);
      if (a.red) {   // Red: forearm dir 170 (tip on the bottle top), elbow trails up-left, upper arm off-screen
        const tip = [BX + 18, sh + 44], Wt = [tip[0] - 0.17 * 214, tip[1] - 0.985 * 214], Wf = [Wt[0] - 380, Wt[1] - 1000];
        const W = [mix(Wf[0], Wt[0], e), mix(Wf[1], Wt[1], e)], dir = mix(140, 170, e);
        s += armElbow(W, dir, 330, -450, -330, 560, { pose: "open", owner: a.o, sleeve: CAST.jacket, cuffCol: CAST.jacketS, w: 56, scale: 0.65 });
        return;
      }
      const wx = mix(a.from[0], a.to[0], e), wy = mix(a.from[1], a.to[1], e);
      s += armAt(wx, wy, a.dir, { pose: "open", owner: a.o, sleeve: a.sleeve, cuffCol: a.cuffCol, w: 56, scale: 0.65 });
    });
    // Fruit Man's apple in the other hand (bottom right)
    s += shadowEll(850, 1560, 40, 9, 0.35) + prop("propApple", {}, 850, 1558, 0.9);
    return s;
  },
  cam: (u) => pushAbout(z13(u), TC),
});

// ================================================================ S14 25.47-27.30 the huddle, Mike and the wedge (A4 OTS)
shots.push({
  id: "14", at: 25.47, end: 27.30,
  fn: (u, x) => {
    const t = x.t, K0 = A4M;
    const K = O.dolly(K0, 0.05 * E(u / 1.83), [2.65, 1.2, 2.1]);
    // Mike: asleep (head rolled) until 26.3 (u 0.83), wakes calm, sways with the stool tip, reaches down 26.8 (u 1.33), stool rights 26.95 (u 1.48)
    const up = ramp(u, 0.83, 1.05), tip = u < 0.83 ? 0 : u < 1.05 ? E((u - 0.83) / 0.22) : u < 1.48 ? 1 : 1 - E((u - 1.48) / 0.14);
    const dn = ramp(u, 1.13, 1.33) * (1 - ramp(u, 1.45, 1.68));
    const slump = 1 - up;
    const rHand = { at: [-0.45, 0.3, 0.55], elbow: [-0.6, 1.2, 0.0], pose: "grip" };
    const mp = mikePose(slump, u < 0.83 ? { s: "sleep", bar: true, bubble: 0.2 } : "calm", { pitch: 38 * dn, nod: 25 * dn, rHand: dn > 0.05 ? { at: [mix(-0.26, rHand.at[0], dn), mix(2.3, rHand.at[1], dn), mix(0.95, rHand.at[2], dn)], elbow: rHand.elbow, pose: "grip" } : undefined });
    const tiltDeg = -12 * tip;
    // Fix B6 item 2: Mike + his stool are drawn on top of the set (the bar counter hid his neck and torso), 45 px along the bar so the Undertaker's hat is clear
    let MC = null;
    const DX14 = 45;
    let s = barSet(K, t, {
      light: "N", hide: ["stool4", "wedge"],
      actors: [{ at: [2.2, 0, 2.15], bias: -0.06, draw: (ctx) => { MC = ctx; return ""; } }],
    });
    if (MC) s += ((ctx) => {
        const [fx, fy] = [ctx.S[0] + DX14, ctx.S[1]], k = ctx.k, seat = 0.76 * k, legs = [-0.17, 0.17].map((d) => [fx + d * k, fy]);
        let g = `<g transform="rotate(${n(tiltDeg)} ${n(fx + 0.17 * k)} ${n(fy)})">`;
        // local stool: four legs, rung, seat disc (set colours)
        for (const d of [[-0.12, -1], [0.12, -1], [-0.12, 1], [0.12, 1]]) g += `<path d="M${n(fx + d[0] * k)},${n(fy - seat + 0.04 * k)} L${n(fx + d[0] * 1.4 * k)},${n(fy + d[1] * 0.05 * k)}" stroke="${INK}" stroke-width="${n(0.04 * k + 5)}" stroke-linecap="round"/><path d="M${n(fx + d[0] * k)},${n(fy - seat + 0.04 * k)} L${n(fx + d[0] * 1.4 * k)},${n(fy + d[1] * 0.05 * k)}" stroke="#7a4a2a" stroke-width="${n(0.04 * k)}" stroke-linecap="round"/>`;
        g += `<ellipse cx="${n(fx)}" cy="${n(fy - seat)}" rx="${n(0.2 * k)}" ry="${n(0.06 * k)}" fill="#9a6840" stroke="${INK}" stroke-width="5"/>`;
        g += seatMike(mp, 180, { dx: DX14 })(ctx);
        return g + `</g>`;
    })(MC);
    // the wedge (3x the set's, so it reads at phone size): by the +x front leg; Mike's hand pushes it under 26.8-26.95
    const foot = O.proj(K, [2.37, 0, 2.0]);
    if (foot) {
      const push = ramp(u, 1.33, 1.48), wx = foot[0] + DX14 + 26 - 26 * push, wy = foot[1] + 10 - 0 * push;
      s += shadowEll(wx, wy + 4, 40, 8, 0.4) + `<g transform="translate(${n(wx)} ${n(wy)}) scale(0.9)">${R.propWedge({})}</g>`;
    }
    // the gang: four huddled backs / lost profiles in the lower foreground (y 1100-1900), heads ~200 px
    const nod = (u < 0.2 ? 0 : 1) * (Math.max(0, Math.sin((u - 0.23) / 0.3 * Math.PI)) + (u > 0.83 ? 0 : 0) + 0.0), look = ramp(u, 0.83, 1.0);   // nod twice 25.70+ (0.3 s each)
    const nd = (i) => u > 0.23 && u < 0.83 ? 14 * Math.max(0, Math.sin((u - 0.23) / 0.3 * Math.PI)) : 0;
    const kk = 200;
    const G = [
      [RED, 170, 1330, 150, "red", "off"],
      [UT, 410, 1250, 150, "undertaker", u > 0.93 && u < 1.2 ? "lit" : "measure"],
      [TONY, 760, 1260, 215, "tony", "grim"],
      [FRUIT, 980, 1350, 210, "fruit", "dull"],
    ];
    G.forEach(([ch, hx, hy, yaw, pr, ex], i) => {
      const lk = mix(hx < 540 ? 0.5 : -0.5, 0.9, look);
      const pose = layer({ ...stand(u, { contra: i % 2 ? -1 : 1 }, pr), expr: { s: ex, look: [lk * (hx < 540 ? 1 : 1), 0.1] } }, { pitch: 24 + nd(i) * 0.6, head: { nod: nd(i) } }, 1);
      s += headFig(ch, pose, hx + (hx < 540 ? 1 : -1) * 12 * ramp(u, 0.1, 0.3), hy + nd(i), kk, yaw - look * (hx < 540 ? -25 : 25), "g14" + pr);
    });
    return s;
  },
});
