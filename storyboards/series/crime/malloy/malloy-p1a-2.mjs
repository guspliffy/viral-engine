// Iron Mike Malloy board, PART 1a-2: S04-S07 (5.70-14.56 s at 1x). Builder p1a-2, 4 Dec 2026. Spec: SHOT-SPEC-P1.md S04-S07.
// Contract: BOARD-CONTRACT.md. Libs imported directly; one owner: this file.
// Local helpers (lib gaps, no lib edits): placeKit (a kit figure placed by a pixel target of one of its joints, joints() at x 0 y 0 minus target),
// wristTo (Newton on hands.X.at so a wrist lands on a pixel), dollyK (A1 / A3 / A7 dolly as a fresh mkCam, exposure passed per shot),
// slumpPose (copy of scenes/malloy-mike-sheet.mjs), beamPatch (a skewed 2x2 window patch of light for S07).
// Captions: the P1a spec blocks carry no CAP line: DIRECTOR DEFAULT y 420, splits from BOARD-FINDINGS.
// Spec pixel targets win over the projected set (S04/S05 Mike is a screen-space overlay ~4x the projected scale, bar slab in front).
import { barSet, mkCam, BARCAM } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, sitToStand, layer, propOf, joints, solve } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, fruitCh, extraCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { proj } from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, q) => a + (b - a) * q;
const n = (v) => Math.round(v * 100) / 100;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 420;
const MIKE = mikeCh("A"), TONY = tonyCh(), FRUIT = fruitCh(), E1 = extraCh("E1"), E3 = extraCh("E3");
const SEAT = 1.55, BARH = 1.6;   // hh: seat (BOARD-FINDINGS), bar top (1.07 m / 0.47)

// ---------------------------------------------------------------- helpers
const baseSeated = (T) => sitToStand(1 + T, { seat: SEAT, dir: "down", t0: 0, dur: 1 }, "mike");
// a kit figure whose joint `jn` lands on pixel (tx, ty); returns the svg
function placeKit(ch, pose, jn, tx, ty, k, yaw, owner) {
  const j = joints(ch, pose, { x: 0, y: 0, k, yaw, owner }).Jp[jn];
  return drawFigure(ch, pose, { x: tx - j[0], y: ty - j[1], k, yaw, owner });
}
// the root offset (x, y) that puts joint jn at (tx, ty)
const rootFor = (ch, pose, jn, tx, ty, k, yaw) => { const j = joints(ch, pose, { x: 0, y: 0, k, yaw }).Jp[jn]; return { x: tx - j[0], y: ty - j[1] }; };
// move hands.S.at (x, y in hh) with z fixed so wrist S lands on the pixel; 2x2 finite-difference Newton
function wristTo(ch, pose, S, at0, ptarget, ofs, k, yaw) {
  const key = "wrist" + S, a = at0.slice(), mk = (q) => ({ ...pose, hands: { ...pose.hands, [S]: { ...pose.hands?.[S], at: q } } });
  const get = (q) => { const j = joints(ch, mk(q), { x: ofs.x, y: ofs.y, k, yaw }).Jp[key]; return [j[0], j[1]]; };
  for (let it = 0; it < 6; it++) {
    const f0 = get(a), ex = ptarget[0] - f0[0], ey = ptarget[1] - f0[1]; if (Math.hypot(ex, ey) < 1.5) break;
    const h = 0.05, fx = get([a[0] + h, a[1], a[2]]), fy = get([a[0], a[1] + h, a[2]]);
    const m = [[(fx[0] - f0[0]) / h, (fy[0] - f0[0]) / h], [(fx[1] - f0[1]) / h, (fy[1] - f0[1]) / h]], det = m[0][0] * m[1][1] - m[0][1] * m[1][0]; if (Math.abs(det) < 1e-6) break;
    a[0] += (m[1][1] * ex - m[0][1] * ey) / det; a[1] += (-m[1][0] * ex + m[0][0] * ey) / det;
  }
  return a;
}
// A1 / A3 / A7 dolly as a fresh camera: eye moves frac * d0 along the view axis (lens and aim fixed)
const dollyK = (C, T, f3, frac) => { const d = [T[0] - C[0], T[1] - C[1], T[2] - C[2]], d0 = Math.hypot(...d); return mkCam([C[0] + d[0] * frac, C[1] + d[1] * frac, C[2] + d[2] * frac], T, f3); };
const A1 = { C: [1.6, 1.40, 0.45], T: [1.6, 1.30, 3.5], f3: 900 };
// Mike's slump copy (scenes/malloy-mike-sheet.mjs slumpPose): upright -> forearms on the bar, head down
function slumpPose(base, e) {
  const p = layer(base, { pitch: 55, bend: 20, head: { nod: -70 * e, tilt: 25 * e, yaw: 0 } }, e), y = BARH;
  const h = (S, z) => ({ at: [(S === "L" ? 1 : -1) * 0.26, y + 0.1, 0.95 - z], elbow: [(S === "L" ? 1 : -1) * 0.5, y + 0.14, 0.3], pose: S === "R" ? "relax" : "open" });
  const mix = (a, b, q) => ({ at: a.at.map((v, i) => v + (b.at[i] - v) * q), elbow: a.elbow ? a.elbow.map((v, i) => v + (b.elbow[i] - v) * q) : b.elbow, pose: q > 0.5 ? b.pose : a.pose });
  p.hands = { L: { ...base.hands.L, ...mix(base.hands.L, h("L", 0.2), e) }, R: { ...base.hands.R, ...mix(base.hands.R, h("R", 0), e) } };
  return p;
}
const woodBar = (y0, y1) => `<rect x="-20" y="${y0}" width="1120" height="${y1 - y0}" fill="#4A2C1A" stroke="#2B1B16" stroke-width="7"/><rect x="-20" y="${y0 - 26}" width="1120" height="30" fill="#7A4E30" stroke="#2B1B16" stroke-width="7"/><path d="M0,${y0 + 60} H1080 M0,${y0 + 150} H1080" stroke="#2B1B16" stroke-width="3" opacity="0.5"/>`;
const pool = (cx, cy, r, op) => `<defs><radialGradient id="pl${Math.round(cx)}"><stop offset="0" stop-color="#FFD890" stop-opacity="${op}"/><stop offset="1" stop-color="#FFD890" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pl${Math.round(cx)})"/>`;
const K4 = { x: 560, y: 980 }, KM4 = 345;   // S04 head target + hh px (head + hat ~1.22 hh = 420 px)
const MOUTH = [-0.2, 0.68];   // wrist offset from the head joint at the mouth, in hh (x toward the glass hand's side)
const GLASS = (fill) => ({ w: 130, h: 170, fill });

// ---------------------------------------------------------------- shared Mike-at-the-bar frame (S04, S05): the kit draws the head LAST, so the right hand + glass is
// drawn again by the skin's own hand hook after the figure (same joints, same ink) and sits in front of the face when it must.
const PM = propOf("mike");
function mikeBar(t, o) {   // o: head [x,y], k, yaw, slump 0..1, expr, talk, tip 0..1 (glass tilt), wrist [x,y] (R wrist px), glass fill, headYaw, nodExtra
  const { k, yaw } = o, base = baseSeated(t);
  let pose = o.slump > 0.001 ? slumpPose(base, o.slump) : { ...base };
  const hd = pose.head ?? {};
  pose = { ...pose, expr: o.expr, talk: o.talk ?? 0, head: { ...hd, nod: (hd.nod ?? 0) + (o.nod ?? 0), yaw: o.headYaw ?? hd.yaw ?? 0 } };
  const off = rootFor(MIKE, pose, "head", o.head[0], o.head[1], k, yaw);
  const ang = o.tip * 82, rh0 = { ...pose.hands.R, pose: "grip", glass: GLASS(o.glass), ang };
  pose = { ...pose, hands: { ...pose.hands, R: rh0 } };
  // blend: 0 = the pose's own slumped hand (Newton diverges there), 1 = the target; ramped so the arm never snaps (fix B6 item 5)
  const nat = joints(MIKE, pose, { x: off.x, y: off.y, k, yaw }).Jp.wristR, wb = o.blend ?? 1;
  const at = wristTo(MIKE, pose, "R", pose.hands.R.at.slice(), [lerp(nat[0], o.wrist[0], wb), lerp(nat[1], o.wrist[1], wb)], off, k, yaw);
  const sh = joints(MIKE, pose, { x: off.x, y: off.y, k, yaw }).Jp;
  pose = { ...pose, hands: { ...pose.hands, R: { ...rh0, at, elbow: [at[0] - 0.3, Math.min(at[1] - 0.7, 1.5), 0.45] } } };
  const J = joints(MIKE, pose, { x: off.x, y: off.y, k, yaw }).Jp;
  const own = "mike" + (o.id ?? "") + ".R";
  const over = MIKE.skin.hand({ x: J.wristR[0], y: J.wristR[1], ang, scale: PM.hand * k / 280, pose: "grip", owner: own, hand: pose.hands.R, k });
  return { svg: drawFigure(MIKE, pose, { x: off.x, y: off.y, k, yaw, owner: "mike" + (o.id ?? "") }), over, J };
}
// Tony's forearm + can at the left edge (S04, S05): sleeve exits left, the can upright in his grip
function tonyArm(t, wrist, id) {
  const tk = 300, tyaw = 90;
  let tp = { ...stand(t, { contra: 0 }, "tony"), expr: "grim" };
  tp = { ...tp, hands: { ...tp.hands, R: { at: [-0.3, 2.0, 1.2], elbow: [-0.45, 1.5, 0.3], pose: "grip", glass: { w: 150, h: 190, fill: "#9FB0A8" }, ang: 0 } } };
  const toff = rootFor(TONY, tp, "wristR", wrist[0], wrist[1], tk, tyaw);
  return drawFigure(TONY, tp, { ...toff, k: tk, yaw: tyaw, owner: id });
}

export const shots = [];

// ================================================================ S04 5.70-8.58 he wakes and gulps the poison
shots.push({
  id: "04", at: 5.70, end: 8.58, cap: cap(CY, "They'll get him.|But not with this."),
  fn: (u, x) => {
    const t = x.t, frac = u < 0.7 ? 0.18 * (1 - Math.pow(1 - u / 0.7, 2)) : 0.18 + 0.03 * (u - 0.7) / 2.18;
    const K = dollyK(A1.C, A1.T, A1.f3, frac);
    let s = barSet(K, t, { light: "N", exposure: 1.06 });
    // 5.95 wake, 6.40 grip + lift, 6.90-7.90 gulp, 7.95 Tony leans back
    const slump = 1 - ramp(t, 6.0, 6.6), tip = ramp(t, 6.75, 7.1) * (1 - ramp(t, 7.95, 8.25));
    const gulpA = cl((t - 6.9) / 1.0), bob = t > 6.9 && t < 7.9 ? 3 * Math.sin((t - 6.9) * 6 * 2 * Math.PI) : 0;
    const expr = t < 5.95 ? { s: "sleep", bar: true } : t < 6.9 ? { s: "wake" } : t < 7.9 ? { s: "gulp", a: (gulpA * 3) % 1 } : { s: "calm" };
    const lift = ramp(t, 6.4, 6.9) * (1 - ramp(t, 7.95, 8.3));
    const rest = [K4.x - 230, 1470], carry = [K4.x + 120, 1230], drink = [K4.x + 8, 1085];
    const w1 = [lerp(rest[0], carry[0], lift), lerp(rest[1], carry[1], lift)], wrist = [lerp(w1[0], drink[0], tip), lerp(w1[1], drink[1], tip)];
    const lvl = t < 6.9 ? "#F2B45AEE" : "#F2B45A" + (t > 7.9 ? "22" : "99");
    const m = mikeBar(t, { head: [K4.x, K4.y + bob], k: KM4, yaw: 35, slump, expr, tip, wrist, blend: ramp(t, 6.0, 6.5), glass: lvl, nod: -22 * tip, id: "4" });
    s += pool(K4.x, K4.y + 40, 520, 0.28);
    s += tonyArm(t, [150 - ramp(t, 7.95, 8.3) * 60, 1030], "tony4");
    s += m.svg + m.over;
    s += woodBar(1560, 1960);
    x.K.face(K4.x, K4.y, 210);
    return s;
  },
});

// ================================================================ S05 8.58-11.87 "Ah! Another one, Tony!" (apple drops, rolls off the table)
shots.push({
  id: "05", at: 8.58, end: 11.87, cap: cap(CY, "Ah!|Another one, Tony!"),
  cam: (u) => ({ z: 1 + 0.06 * (u / 3.29), cx: 580, cy: 960 }),
  fn: (u, x) => {
    const t = x.t, H = [580, 960], k = 311;
    const K = dollyK(A1.C, A1.T, A1.f3, 0.21);
    let s = barSet(K, t, { light: "N", exposure: 1.06 });
    // Fruit Man on a stool at a small card table that stands on the floor (fix B6 item 4: grounded, legs + stool, apple rests on the felt)
    const fk = 78, FX = 850, FY = 960, FLOOR = FY + 229, FELT = FY + 122, RA = 1050;   // head px, floor + felt y from the figure's joints
    let fp = { ...sitToStand(1 + t, { seat: SEAT, dir: "down", t0: 0, dur: 1 }, "fruit"), expr: t > 10.9 ? "gape" : "dull" };
    const foff = rootFor(FRUIT, fp, "head", FX, FY, fk, 200);
    const fhand0 = [FX - 15, FY + 95];
    const fAt = wristTo(FRUIT, fp, "L", fp.hands.L.at.slice(), fhand0, foff, fk, 200);
    fp = { ...fp, hands: { ...fp.hands, L: { ...fp.hands.L, at: fAt, pose: "grip" } } };
    s += `<ellipse cx="${FX + 10}" cy="${FLOOR + 4}" rx="130" ry="14" fill="#120d0b" opacity="0.4"/>`;
    s += `<g stroke="#2B1B16" stroke-width="5" stroke-linecap="round" fill="none"><path d="M${FX - 20},${FY + 160} L${FX - 30},${FLOOR} M${FX + 40},${FY + 160} L${FX + 50},${FLOOR}" stroke="#3A2416"/></g><ellipse cx="${FX + 10}" cy="${FY + 158}" rx="46" ry="10" fill="#6B4630" stroke="#2B1B16" stroke-width="5"/>`;
    s += drawFigure(FRUIT, fp, { x: foff.x, y: foff.y, k: fk, yaw: 200, owner: "fruit5" });
    s += `<g stroke="#2B1B16" stroke-width="5" stroke-linecap="round"><path d="M${FX - 80},${FELT + 8} L${FX - 88},${FLOOR} M${FX + 100},${FELT + 8} L${FX + 108},${FLOOR}" fill="none" stroke="#3A2416"/></g><path d="M${FX - 98},${FELT + 4} h216 v14 h-216 Z" fill="#3A2416" stroke="#2B1B16" stroke-width="5"/><ellipse cx="${FX + 10}" cy="${FELT}" rx="112" ry="22" fill="#2F5A3C" stroke="#2B1B16" stroke-width="5"/>`;
    x.K.face(FX, FY, 42);
    // the apple: in the hand until 10.90, falls to the felt, bounces once, rolls off the table edge by 11.40 and lands on the floor
    const ap = (ax, ay, rot) => `<g transform="translate(${n(ax)} ${n(ay)}) rotate(${n(rot)})"><circle r="30" fill="#C2392B" stroke="#2B1B16" stroke-width="5"/><path d="M0,-28 q6,-12 14,-14" stroke="#2B1B16" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
    if (t < 10.9) s += ap(fhand0[0] - 8, fhand0[1] - 24, 0);
    else if (t < 11.0) { const q = (t - 10.9) / 0.1; s += ap(fhand0[0] - 8, lerp(fhand0[1] - 24, RA, q * q), 20 * q); }
    else if (t < 11.12) { const q = (t - 11.0) / 0.12; s += ap(fhand0[0] - 8 + 30 * q, RA - 34 * Math.sin(q * Math.PI), 60 + 90 * q); }
    else if (t < 11.40) { const q = (t - 11.12) / 0.28; s += ap(fhand0[0] + 22 + 90 * q, RA + 4 * q, 150 + 400 * q); }
    else { const q = cl((t - 11.4) / 0.3); s += ap(fhand0[0] + 112 + 30 * q, RA + 4 + (FLOOR - 34 - RA - 4) * q * q, 550 + 200 * q); }
    // Mike
    const bounce = t > 8.70 ? 4 * Math.exp(-(t - 8.7) * 25) * Math.sin((t - 8.7) * 60) : 0, out = ramp(t, 10.30, 10.65);
    const rest = [K4.x - 230, 1470 + bounce];   // = S04's last wrist (glass down on the bar): S05 opens where S04 ends (fix B6 item 5)
    const wrist = [lerp(rest[0], 190, out), lerp(rest[1], 1120, out)];
    const tipV = out * 0.18;
    const talk = t < 9.0 ? 0.9 * Math.abs(Math.sin((t - 8.8) * 8)) : t < 10.0 ? 0.4 * Math.abs(Math.sin((t - 9.4) * Math.PI / 0.3)) : t > 10.45 && t < 11.4 ? 0.8 * Math.abs(Math.sin((t - 10.47) * 9)) : 0;
    const m = mikeBar(t, { head: H, k, yaw: 35, slump: 0, expr: t < 10.3 ? { s: "beam" } : { s: "calm" }, talk, tip: tipV, wrist, glass: "#F2B45A22", headYaw: -30 * ramp(t, 10.3, 10.7), id: "5" });
    s += pool(H[0], H[1] + 40, 520, 0.26);
    s += tonyArm(t, [90, 1030], "tony5");
    s += m.svg + m.over;
    s += woodBar(1560, 1960);
    x.K.face(H[0], H[1], 190);
    return s;
  },
});

// ================================================================ S06 11.87-13.00 the poison shelf, Tony's finger walks the row
const A3 = { C: [0.6, 1.55, 2.6], T: [0.6, 1.55, 0.0], f3: 1100 };
const SHELF = [[0.7, 0.26], [1.05, 0.364], [1.4, 0.286], [1.78, 0.117]];   // x, bottle height m (PROP_INFO): can, turpentine, liniment, rat tin
shots.push({
  id: "06", at: 11.87, end: 13.00, cap: cap(CY, "And they were only|getting started."),
  fn: (u, x) => {
    const t = x.t, cx = 0.2 + 2.0 * ramp(u, 0.12, 1.0);
    const K = mkCam([cx, A3.C[1], A3.C[2]], [cx, A3.T[1], A3.T[2]], A3.f3);
    let s = barSet(K, t, { light: "N", exposure: 1.1 });
    // fingertip path: hover each bottle 0.12 s at 15 px air gap (12.25-12.75), tap the rat tin at 12.75
    const tip = (i, gap) => { const [bx, bh] = SHELF[i], p = proj(K, [bx, 1.44 + bh, 0.11]); return p ? [p[0], p[1] - gap] : [540, 800]; };
    const T0 = 12.25, seg = [[T0 + 0.00, 0], [T0 + 0.12, 0], [T0 + 0.25, 1], [T0 + 0.37, 1], [T0 + 0.50, 2], [T0 + 0.62, 2], [T0 + 0.75, 3]];
    let tgt; const ts = x.t;
    if (ts < T0) { const p0 = tip(0, 15); tgt = [p0[0], lerp(1500, p0[1], ramp(ts, 11.95, T0))]; }
    else { let i = 0; while (i < seg.length - 2 && ts > seg[i + 1][0]) i++; const [ta, ia] = seg[i], [tb, ib] = seg[i + 1], a = tip(ia, 15), b = tip(ib, 15), q = ta === tb ? 1 : ramp(ts, ta, tb); tgt = [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; }
    if (ts > 12.75) { const p3 = tip(3, 0), rec = 3 * Math.exp(-(ts - 12.75) * 20) * Math.cos((ts - 12.75) * 40); const g = ramp(ts, 12.7, 12.75); const q = tip(3, 15); tgt = [p3[0], lerp(q[1], p3[1], g) - Math.max(0, rec) - (ts > 12.78 ? 3 * Math.exp(-(ts - 12.78) * 14) : 0)]; }
    // Tony from behind (kit figure, k 300): his body stands low in the frame, the right arm reaches up the shelf with a real shoulder + elbow (fix B6 item 1)
    const k = 300, sc = propOf("tony").hand * k / 280, tipOff = 330 * sc, wr = [tgt[0], tgt[1] + tipOff];
    let tp = { ...stand(ts, { contra: 0 }, "tony"), expr: "grim" };
    const bx = 540 + 0.55 * (wr[0] - 540);   // the body follows the reach part way
    const sh0 = rootFor(TONY, tp, "shoulderR", bx + 40, wr[1] + 300, k, 180);
    const sR = solve(tp, "tony").J.shoulderR, shp = joints(TONY, tp, { ...sh0, k, yaw: 180 }).Jp.shoulderR;   // shoulder in figure space + on screen
    const at6 = [sR[0] - (wr[0] - shp[0]) / k, sR[1] - (wr[1] - shp[1]) / k, sR[2] + 0.35];   // the wrist target in figure space (yaw 180 mirrors x)
    tp = { ...tp, hands: { ...tp.hands, R: { at: at6, elbow: [at6[0] - 0.5, at6[1] - 0.45, sR[2] - 0.1], pose: "point" } } };
    s += drawFigure(TONY, tp, { ...sh0, k, yaw: 180, owner: "tony6" });
    // a glint walks across the bottles with the track
    const gx = lerp(80, 1000, ramp(u, 0.1, 1.0));
    s += `<path d="M${n(gx)},760 l30,-12 l-8,120 l-30,10 Z" fill="#FFF3C8" opacity="0.18"/>`;
    return s;
  },
});

// ================================================================ S07 13.00-14.56 cab headlights slide over Mike singing
// A7 truck: the rendered camera is mirrored (+x = screen left), so the end stool (x 2.2) sits at the far left in the spec's A7; the same lens + aim shifted +0.7 m in x puts it near the mirror of the spec's x 700 (fix B6 item 2)
const A7 = { C: [0.9, 1.45, 4.4], T: [2.1, 1.20, 1.5], f3: 950 };
const beamPatch = (cx, cy, w, h, op) => {   // 2 x 2 panes, skewed like a window light thrown on a wall
  const g = 16, pw = (w - g) / 2, ph = (h - g) / 2; let s = "";
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += `<rect x="${n(i * (pw + g))}" y="${n(j * (ph + g))}" width="${n(pw)}" height="${n(ph)}" fill="#FFE7A0" opacity="${op}" stroke="#FFE7A0" stroke-opacity="${n(op * 0.5)}" stroke-width="3"/>`;
  return `<g transform="translate(${n(cx - w / 2)} ${n(cy - h / 2)}) matrix(1 -0.12 -0.28 1 0 0)">${s}</g>`;
};
shots.push({
  id: "07", at: 13.00, end: 14.56,
  fn: (u, x) => {
    const t = x.t, K = dollyK(A7.C, A7.T, A7.f3, 0.06 * ramp(u, 0, 1.56));
    const actors = [[E1, -1.3, "e1"], [E3, -0.4, "e3"]].map(([ch, ax, own]) => ({ at: [ax, 0, 1.6], draw: (c) => {
      let p = { ...sitToStand(1 + t, { seat: SEAT, dir: "down", t0: 0, dur: 1 }, ch.prop), expr: "calm" };
      if (own === "e3") p = { ...p, hands: { ...p.hands, R: { ...p.hands.R, pose: "grip", glass: { w: 110, h: 130, fill: "#D9A441" } } } };
      return drawFigure(ch, p, { x: c.S[0], y: c.S[1], k: c.k * (own === "e1" ? 0.5 : 0.48), yaw: 180, owner: own });
    } }));
    // only the end stool stays: Mike sits on it (the set's stool 3 would stand empty beside him)
    let s = barSet(K, t, { light: "N", exposure: 1.2, hide: ["stool0", "stool1", "stool2", "stool3"], actors });
    // Mike on the END stool: pelvis on the seat, boots on the rung (kit default seat = knee height, the thighs lie flat), k from the stool's own pixel height, eyes shut (sing), sway 3 deg at 0.5 Hz, glass rises to the mouth from 13.90
    const seatP = proj(K, [2.2, 0.76, 2.15]), rungP = proj(K, [2.2, 0.28, 2.15]), yaw = -35, up = ramp(t, 13.9, 14.3);
    const mk = 230;   // a touch under the stool-true size so the figure is ~620 px (spec); the boots are set on the rung below
    let pose = { ...sitToStand(1 + t, { dir: "down", t0: 0, dur: 1 }, "mike"), expr: { s: "sing" } };
    const poff = rootFor(MIKE, pose, "pelvis", seatP[0], rungP[1] - 0.73 * mk, mk, yaw);
    const hd = joints(MIKE, pose, { x: poff.x, y: poff.y, k: mk, yaw }).Jp.head;
    const HS = "L", sd = HS === "L" ? 1 : -1, gs = mk / 345;   // the near hand (Mike turns 3/4 left, his left side is to the camera)
    const rest = [hd[0] + 0.1 * mk, hd[1] + 1.3 * mk], chin = [hd[0] + MOUTH[0] * mk, hd[1] + MOUTH[1] * mk];
    pose = { ...pose, hands: { ...pose.hands, [HS]: { ...pose.hands[HS], pose: "grip", glass: { w: 130 * gs, h: 170 * gs, fill: "#F2B45ACC" }, ang: 0 } } };
    const wrist = [lerp(rest[0], chin[0], up), lerp(rest[1], chin[1], up)];
    const at = wristTo(MIKE, pose, HS, pose.hands[HS].at.slice(), wrist, poff, mk, yaw);
    pose = { ...pose, hands: { ...pose.hands, [HS]: { ...pose.hands[HS], at, elbow: [at[0] + sd * 0.35, Math.min(at[1] - 0.5, 1.2), at[2] - 0.2] } } };
    s += `<ellipse cx="${n(seatP[0])}" cy="${n(rungP[1] + 40)}" rx="${n(0.4 * mk)}" ry="14" fill="#120d0b" opacity="0.4"/>`;
    const rot7 = 3 * Math.sin(2 * Math.PI * 0.5 * (t - 13.6)) * ramp(t, 13.4, 13.7), J7 = joints(MIKE, pose, { x: poff.x, y: poff.y, k: mk, yaw, rot: rot7 }).Jp;
    s += drawFigure(MIKE, pose, { x: poff.x, y: poff.y, k: mk, yaw, rot: rot7, owner: "mike7" });
    // the kit draws the head last: the near mitten + glass again after the figure so the glass stays in front of the face (as S04)
    s += MIKE.skin.hand({ x: J7["wrist" + HS][0], y: J7["wrist" + HS][1], ang: 0, scale: PM.hand * mk / 280, pose: "grip", owner: "mike7." + HS, hand: pose.hands[HS], k: mk });
    // two window-shaped patches slide L -> R across floor, fascia and Mike (13.10-14.10)
    for (const [d, op] of [[0, 0.45], [0.16, 0.4]]) { const q = ramp(t, 13.1 + d, 14.1 + d * 0.5); if (q > 0 && q < 1) s += beamPatch(lerp(-380, 1480, q), 1060 + 60 * q, 430, 520, op * Math.sin(Math.PI * Math.min(1, q * 1.1 + 0.05)) ** 0.5); }
    x.K.face(hd[0], hd[1], 90);
    return s;
  },
});
