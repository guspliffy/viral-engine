// Character kit motion sheet (SPEC.md, 3 Dec 2026): one test shot per move x view, drawn on a dark plain ground with the contact overlay.
// A test sheet, not a video: no faces, no captions. The MANNEQUIN in the legend look (k 190, owner "man") and, for walk / sit / reach, the DEMO skin
// in the oldcel look beside it (k 120, owner "demo"). Every shot is a new test (cut: "time"), so cutcheck does not compare across them.
import { drawFigure, joints, handOf, project, propOf, MANNEQUIN, DEMO, sleepingBag, pocketAt, stand, walk, sitToStand, reach, handOver, lieInBed, turn, solve, kneel, crawl, climbStairs, hagWalk, stumble, fall, recoil } from "../lib/kit.mjs";
import { surface, restOn, heldProp } from "../lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30;
const FLOOR = 1560, BG = "#1b1a26", LINE = "#6a6890";
export const MAN = { name: "man", prop: "adult", skin: MANNEQUIN, look: "legend" };
export const DEM = { name: "demo", prop: "adult", skin: DEMO, look: "oldcel" };
const KM = 190, KD = 120, KS = 140, KSD = 90;   // k: the sheet default 190 / 120; sits shrink so two figures fit the frame side by side (walks: k 110 / 80 for the run, one figure)
const n = (v) => Math.round(v * 10) / 10;

// ---- shot list (ids as in SPEC.md)
const DEFS = [];
const def = (id, dur, build) => DEFS.push({ id, dur, build });

const dot = (p, col, r = 9) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="${col}" stroke="#101018" stroke-width="2" opacity="0.9"/>`;
const place = (ch, k, x, yaw, extra = {}) => ({ ch, at: { x, y: FLOOR, k, yaw, dz: 0, owner: ch.name, ...extra } });
// green dot on the ball of each planted foot, from the same joints the figure is drawn from
const footDots = (a, pose) => { const { Jp } = joints(a.ch, pose, a.at); return ["L", "R"].filter((S) => pose.feet[S].planted).map((S) => dot(Jp["ball" + S], "#3ddc84")).join(""); };

// ---- walks: ONE figure per shot, it starts near one frame edge and travels across, on a floor with a tick every 0.5 hh so a slide shows
const ticks = (k) => { let t = ""; for (let x = 0; x <= W; x += 0.5 * k) t += `<line x1="${n(x)}" y1="${FLOOR}" x2="${n(x)}" y2="${FLOOR + 12}" stroke="${LINE}" stroke-width="3"/>`; return t; };
function walkShot(id, gait, yaw, steps, { ch = MAN, k = 110, dur = 4, edge = 200 } = {}) {
  def(id, dur, (lt, floor) => {
    const o = { gait, steps, view: yaw }, sn = Math.sin(yaw * Math.PI / 180), z0 = walk(0, o, ch.prop).root[2], z1 = walk(dur, o, ch.prop).root[2];
    const x = (z1 >= z0 ? edge : edge + (z0 - z1) * sn * k) - z0 * sn * k;   // forward: starts at the left edge mark; backing up: ends at it
    const a = place(ch, k, x, yaw, { floor }), pose = walk(lt, o, ch.prop);
    return ticks(k) + drawFigure(ch, pose, a.at) + footDots(a, pose);
  });
}
walkShot("walk-quiet-side", "quiet", 90, 8);
walkShot("walk-quiet-side-demo", "quiet", 90, 8, { ch: DEM });
walkShot("walk-quiet-34", "quiet", 45, 8);
walkShot("walk-shut-34", "shut", 45, 5);   // a front walk cannot travel on screen with dz 0: the 3/4 view shows the shut gait and its travel
walkShot("walk-back-side", "back", 90, 5);
walkShot("walk-run-side", "run", 90, 4, { k: 80, dur: 2.5, edge: 120 });

// ---- stand
for (const [id, yaw] of [["stand-front", 0], ["stand-side", 90]]) def(id, 2, (lt, floor) => {
  const a = place(MAN, KM, 540, yaw, { floor }), pose = stand(lt, { blinks: [0.8, 1.6] }, MAN.prop);
  return drawFigure(MAN, pose, a.at) + footDots(a, pose);
});

// ---- sit: a chair drawn in figure space (it does not move, the feet are planted)
function chair(P, k, at, seat) {
  const q = (x, y, z) => project([x, y, z], at, at.yaw ?? 0), poly = (pts, col) => `<polygon points="${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" ")}" fill="${col}" stroke="#2a2840" stroke-width="3" stroke-linejoin="round"/>`;
  const z0 = -0.35 * P.hip - 0.75, z1 = -0.35 * P.hip + 0.75, x0 = -0.75, x1 = 0.75, col = "#4a4668", back = "#3a3654";
  const side = (za, zb, ya, yb, c) => poly([q(0, ya, za), q(0, ya, zb), q(0, yb, zb), q(0, yb, za)], c);   // a profile face (x = 0 plane): the chair still reads in a pure side view
  return side(z0 - 0.14, z0, seat, seat + 1.8, back) + side(z0, z1, seat - 0.16, seat, col) + side(z0, z0 + 0.1, 0, seat, back) + side(z1 - 0.1, z1, 0, seat, back) +
    poly([q(x0, seat + 1.8, z0), q(x1, seat + 1.8, z0), q(x1, seat, z0), q(x0, seat, z0)], back) +
    [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => `<polygon points="${[q(x - 0.05, seat, z), q(x + 0.05, seat, z), q(x + 0.05, 0, z), q(x - 0.05, 0, z)].map((p) => `${n(p[0])},${n(p[1])}`).join(" ")}" fill="${back}"/>`).join("") +
    poly([q(x0, seat, z0), q(x1, seat, z0), q(x1, seat, z1), q(x0, seat, z1)], col);
}
for (const [id, dir, yaw] of [["sit-up-34", "up", 45], ["sit-down-side", "down", 90]]) def(id, 2, (lt, floor) => {
  let s = "";
  for (const [ch, k, x] of [[MAN, KS, 330], [DEM, KSD, 840]]) {
    const a = place(ch, k, x, yaw, { floor }), P = propOf(ch.prop), o = { t0: 0.05, dir }, pose = sitToStand(lt, o, ch.prop);
    s += chair(P, k, a.at, P.knee) + drawFigure(ch, pose, a.at) + footDots(a, pose);
  }
  return s;
});

// ---- reach: a cup on a table, then in the hand
const CUP_H = 0.45;
const GRIP_F = 0.8;   // Sol r2 #10: the hand holds the cup under the rim (0.8 of its height): the fist hangs 0.33 hh below its grip point, at the middle it dipped below the tabletop
const cupSvg = (p, k) => `<g transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(p.rot)})"><path d="M${n(-0.15 * k)},${n(-CUP_H * k)} L${n(0.15 * k)},${n(-CUP_H * k)} L${n(0.11 * k)},0 L${n(-0.11 * k)},0 Z" fill="#e8d8b0" stroke="#2a2840" stroke-width="3" stroke-linejoin="round"/><path d="M${n(0.15 * k)},${n(-0.35 * k)} q${n(0.16 * k)},${n(0.05 * k)} ${n(0.02 * k)},${n(0.2 * k)}" fill="none" stroke="#2a2840" stroke-width="3"/></g>`;
// the reaching figure's placement, table and reach options (the selftest samples the same setup: exported). far = the cup is out of reach
export const FAR_FWD = 3.9;   // Sol r2 #32: the far cup stands 3.9 (was 3.4) hip / 3.6 ahead, so the fingertips stop at least 0.15 hh short of its rim in profile
export function reachSetup(ch, k, x, yaw, floor, far) {
  const a = place(ch, k, x, yaw, { floor }), P = propOf(ch.prop), fwd = (far ? FAR_FWD : 1.6) * P.hip / 3.6, sn = Math.sin(yaw * Math.PI / 180);
  const tableY = FLOOR - 3.0 * P.hip / 3.6 * k, cupX = a.at.x + sn * fwd * k, table = surface(`table.${ch.name}`, [cupX - 0.7 * k, tableY], [cupX + 0.7 * k, tableY]);
  const gripPx = [cupX, tableY - CUP_H * k * GRIP_F], id = `cup.${ch.name}`;
  return { a, P, tableY, cupX, table, gripPx, id, o: { hand: "R", grip: { px: gripPx, at: a.at }, t0: 0.3, dur: 0.6, back: far ? null : 1.4, lean: 20, prop: id, above: table } };
}
// one reaching figure + its table and cup. far = the cup is out of reach (the hand stops short: contactcheck REACH_SHORT is right)
function reachActor(ch, k, x, yaw, lt, floor, far, o2 = {}) {
  const { a, tableY, cupX, gripPx, id, o } = reachSetup(ch, k, x, yaw, floor, far), table = o.above;
  void gripPx;
  const pose = reach(lt, { ...o, ...o2 }, ch.prop), h = pose.hands.R;
  const tb = `<line x1="${n(cupX - 0.8 * k)}" y1="${n(tableY)}" x2="${n(cupX + 0.8 * k)}" y2="${n(tableY)}" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><line x1="${n(cupX)}" y1="${n(tableY)}" x2="${n(cupX)}" y2="${FLOOR}" stroke="${LINE}" stroke-width="8"/>`;
  let cup;
  if (h.holds) { const hd = handOf(ch, pose, a.at, "R"), r = heldProp({ id, hand: hd, by: `${ch.name}.R`, grip: [0, -CUP_H * k * GRIP_F], turn: false }); cup = cupSvg(r, k) + dot([r.x, r.y - CUP_H * k * GRIP_F], "#ff9a2e"); }
  else { const r = restOn({ id, on: table, x: cupX, base: [0, 0], grip: [0, -CUP_H * k * GRIP_F] }); cup = cupSvg(r, k) + dot([r.x, r.y - CUP_H * k * GRIP_F], "#ff9a2e"); }
  return tb + drawFigure(ch, pose, a.at) + cup + footDots(a, pose);
}
def("reach-side", 2, (lt, floor) => reachActor(MAN, KM, 150, 90, lt, floor, false) + reachActor(DEM, KD, 720, 90, lt, floor, false));
def("reach-short-side", 2, (lt, floor) => reachActor(MAN, KM, 160, 90, lt, floor, true));

// ---- hand over: man (adult) gives the cup to the demo child, face to face
def("handover-side", 2, (lt, floor) => {
  const A = place(MAN, KM, 280, 90, { floor }), CH = { ...DEM, name: "demo", prop: "child" }, B = place(CH, KM, 800, -90, { floor });
  const meet = [540, FLOOR - 3.9 * KM], id = "cup", t0 = 0.2;
  const r = handOver(lt, { a: { hand: "R", grip: { px: meet, at: A.at }, owner: "man", prop: "adult" }, b: { hand: "L", grip: { px: meet, at: B.at }, owner: "demo", prop: "child", pose: "pinch" }, t0, dur: 0.8, id }, "adult");
  const Ha = handOf(MAN, r.a, A.at, "R"), Hb = handOf(CH, r.b, B.at, "L"), main = r.holder[0].startsWith("man") ? Ha : Hb;
  const p = heldProp({ id, hand: main, by: r.holder.length > 1 ? r.holder : r.holder[0], grip: [0, -CUP_H * KM * 0.5], turn: false });
  return drawFigure(MAN, r.a, A.at) + drawFigure(CH, r.b, B.at) + cupSvg(p, KM) + dot([p.x, p.y - CUP_H * KM * 0.5], "#ff9a2e") + footDots(A, r.a) + footDots(place(CH, KM, 800, -90, { floor }), r.b);
});

// ---- bed: lying on the back (side view, head left), the board turns the standing pose with at.rot
// The quilt is a skin `over` hook: it is drawn from the PROJECTED joints (chest, waist, pelvis, knees, feet), so its top edge rises with the chest in a peek, and it sits at a depth
// between the legs / torso and the near arm, so the hands lie ON it from the first frame (Sol r1 #13).
export const BED_Y = 960;   // the pelvis line of the lying body on the sheet
export const quiltOf = (J, k) => {
  const mean = (a, b, i) => (a[i] + b[i]) / 2, mattress = BED_Y + 0.4 * k, up = (y, h) => y - h * k;
  // in a peek the chest comes out of the quilt: its edge follows the chest only part of the way (0.15 of the chest's rise above the waist), and its edge slides down the body by half of that rise, so the shoulders stand clear above the quilt line
  const rise = Math.max(0, J.waist[1] - J.chest[1]), cy = J.chest[1] + 0.85 * rise;
  const ex = J.chest[0] + (0.2 * k + 0.5 * rise) * Math.sign(J.pelvis[0] - J.chest[0] || 1), kx = mean(J.kneeL, J.kneeR, 0), ky = Math.min(J.kneeL[1], J.kneeR[1]), tx = Math.max(J.toeL[0], J.toeR[0], J.ankleL[0]) + 0.25 * k;
  const top = [[ex, up(cy, 0.34)], [mean(J.waist, J.chest, 0), up((J.waist[1] + cy) / 2, 0.38)], [J.pelvis[0], up(J.pelvis[1], 0.4)], [kx, up(ky, 0.3)], [mean(J.ankleL, J.ankleR, 0), up(Math.min(J.ankleL[1], J.ankleR[1]), 0.34)], [tx - 0.25 * k, up(Math.min(J.toeL[1], J.toeR[1]), 0.3)]];
  const pts = [[ex, mattress], ...top], P1 = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  let d = `M${n(ex)},${n(mattress)}`;
  for (let i = 1; i < pts.length; i++) { const p0 = P1(i - 2), p1 = P1(i - 1), p2 = P1(i), p3 = P1(i + 1); d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])},${n(p2[1])}`; }
  const end = pts[pts.length - 1];
  d += ` Q${n(tx)},${n(end[1])} ${n(tx)},${n(mattress)} Z`;
  return `<path d="${d}" fill="#a8586a" stroke="#2a2840" stroke-width="4" stroke-linejoin="round"/><path d="M${n(top[1][0])},${n(top[1][1] + 0.3 * k)} L${n(top[4][0])},${n(top[4][1] + 0.34 * k)}" stroke="#7e3f4e" stroke-width="3" fill="none"/>`;
};
export const BED = { ...MAN, skin: { ...MANNEQUIN, over: (c) => ({ depth: Math.max(c.J.kneeL[2], c.J.kneeR[2], c.J.pelvis[2], c.J.waist[2]) + 0.01, svg: quiltOf(c.J, c.k) }) } };
def("bed-peek", 3, (lt) => {
  const k = 130, ax = 520, a = { x: ax, y: BED_Y + 3.55 * k, k, yaw: 90, rot: -90, dz: 0, owner: "man" }, pose = lieInBed(lt, { peek: 1, peekAt: 0.2, peekRise: 0.8, peekHold: 1.0, peekBack: 0.6, roll: 30, blinks: [1.5] }, MAN.prop), J = joints(MAN, pose, a).Jp;
  const mat = `<rect x="30" y="${n(BED_Y + 0.4 * k)}" width="1020" height="${n(0.45 * k)}" rx="14" fill="#3a3654" stroke="#2a2840" stroke-width="4"/>`, pillow = `<ellipse cx="${n(J.head[0] - 0.1 * k)}" cy="${n(BED_Y + 0.25 * k)}" rx="${n(0.9 * k)}" ry="${n(0.2 * k)}" fill="#8a86b0" stroke="#2a2840" stroke-width="4"/>`;
  return mat + pillow + drawFigure(BED, pose, a);
});

// ---- turn
for (const [id, to] of [["turn-0-180", 180], ["turn-0-45", 45]]) def(id, 2, (lt, floor) => {
  const a = place(MAN, KM, 540, 0, { floor }), pose = turn(lt, { from: 0, to, t0: to > 90 ? 0.3 : 0.2, dur: 0.9 }, MAN.prop)   // Sol r2 #14 #16: dur 0.9 (the half turn: the head and chest at most 25 deg per frame; the 45 turn: weight shift, then one foot at a time, 1.75 s);
  return drawFigure(MAN, pose, a.at) + footDots(a, pose);
});


// ================================================================ PR 2 shots: kneel, crawl, stairs, hag walk, stumble, fall, recoil
// orange dot on each planted knee / palm (from the pose's contacts, the same points the contact log gets)
const contactDots = (a, pose) => Object.values(pose.contacts ?? {}).filter((c) => c.planted).map((c) => dot(project(c.p, a.at, a.at.yaw + (pose.yaw ?? 0)), "#ffb02e")).join("");
const allDots = (a, pose) => footDots(a, pose) + contactDots(a, pose);
const sinY = (yaw) => Math.sin(yaw * Math.PI / 180);
// x of the figure origin so that screen x of figure z = zA lands at `edge`
const originX = (edge, zA, yaw, k) => edge - zA * sinY(yaw) * k;
function moveShot(id, dur, yaw, k, zA, edge, posef, { ch = MAN, extra = null } = {}) {
  def(id, dur, (lt, floor) => {
    const a = place(ch, k, originX(edge, zA, yaw, k), yaw, { floor }), pose = posef(lt);
    return ticks(k) + (extra ? extra(a, lt) : "") + drawFigure(ch, pose, a.at) + allDots(a, pose);
  });
}
moveShot("kneel-down-side", 3.0, 90, 120, -1.2, 130, (lt) => kneel(lt, { t0: 0.3, dur: 2.0, dir: "down" }, MAN.prop));
moveShot("kneel-over-34", 3.0, 45, 150, -1.2, 150, (lt) => kneel(lt, { t0: 0.3, dur: 2.0, dir: "down", lean: 1 }, MAN.prop));
moveShot("crawl-side", 3.9, 90, 100, -2.0, 60, (lt) => crawl(lt, { steps: 3 }, MAN.prop));
moveShot("crawl-34", 2.8, 45, 150, -2.0, 80, (lt) => crawl(lt, { steps: 2 }, MAN.prop));

// ---- stairs: every tread is its own surface (tread0 = the floor / landing before the first riser), the feet log `on` the tread they stand on
const SRUN = 1.3, SRISE = 0.5, SN = 5;   // the sole (1.0 hh) fits the tread with the ball at 0.55 x run (Sol r1 #22: heel and toe both on it); the move's default run is 0.75
function stairsShot(id, dir, yaw, k, edge, rail = false) {
  const sg = dir === "up" ? 1 : -1, dur = 0.2 + SN * 0.7 + 0.2, z0 = 0.47 * MAN.prop.length;   // placeholder, replaced below
  void z0;
  def(id, dur, (lt, floor) => {
    const P = propOf(MAN.prop), zb = 0.47 * P.foot, sn = sinY(yaw), a = place(MAN, k, originX(edge, zb - 0.5, yaw, k), yaw, { floor }), X = (z) => a.at.x + z * sn * k, Yh = (hh) => FLOOR - hh * k;
    let svg = "", edgeZ = zb + SRUN;
    surface("tread0", [X(-6), FLOOR], [X(edgeZ), FLOOR]);
    for (let j = 1; j <= SN; j++) {
      const z0_ = zb + j * SRUN, z1 = z0_ + SRUN, y = Yh(sg * j * SRISE), yb = Yh(sg > 0 ? 0 : sg * SN * SRISE) + (sg > 0 ? 0 : 0);
      surface(`tread${j}`, [X(z0_), y], [X(z1), y]);
      svg += `<polygon points="${n(X(z0_))},${n(y)} ${n(X(z1))},${n(y)} ${n(X(z1))},${n(Math.max(y, FLOOR))} ${n(X(z0_))},${n(Math.max(y, FLOOR))}" fill="#34324a" stroke="${LINE}" stroke-width="3"/>`;
      if (sg < 0) svg += `<polygon points="${n(X(z0_))},${n(y)} ${n(X(z0_))},${n(Yh(sg * (j - 1) * SRISE))} ${n(X(z0_ - 0.02))},${n(Yh(sg * (j - 1) * SRISE))}" fill="none"/>`;
      void yb;
    }
    if (sg < 0) { const yEnd = Yh(-SN * SRISE); svg += `<polygon points="${n(X(zb + SRUN))},${n(FLOOR)} ${n(X(zb + SRUN))},${n(yEnd)} ${n(X(zb + (SN + 1) * SRUN + 0.5))},${n(yEnd)} ${n(X(zb + (SN + 1) * SRUN + 0.5))},${n(FLOOR)}" fill="#1f1e2e" stroke="none"/>`; for (let j = 1; j <= SN; j++) { const z0_ = zb + j * SRUN, z1 = z0_ + SRUN, y = Yh(sg * j * SRISE); svg += `<polygon points="${n(X(z0_))},${n(y)} ${n(X(z1))},${n(y)} ${n(X(z1))},${n(yEnd)} ${n(X(z0_))},${n(yEnd)}" fill="#34324a" stroke="${LINE}" stroke-width="3"/>`; } }
    let o = { dir, steps: SN, run: SRUN, rise: SRISE, t0: 0.2 };
    if (rail) {   // a rail 4.0 hh above the nosings, parallel to the stairs
      const za = zb + SRUN - 1.0, zz = zb + (SN + 1) * SRUN, ha = sg * 0 + 4.0, hb = sg * SN * SRISE + 4.0 + (sg > 0 ? 0 : 0), ya = Yh(ha), yz = Yh(hb);
      const sf = surface("rail", [X(za), ya], [X(zz), yz]); o = { ...o, rail: { sf, at: a.at, hand: "R" } };
      svg += `<line x1="${n(X(za))}" y1="${n(ya)}" x2="${n(X(zz))}" y2="${n(yz)}" stroke="#b8b4d8" stroke-width="8" stroke-linecap="round"/>`;
    }
    const pose = climbStairs(lt, o, MAN.prop);
    return ticks(k) + svg + drawFigure(MAN, pose, a.at) + footDots(a, pose);
  });
}
stairsShot("stairs-up-side", "up", 90, 110, 70, true);
stairsShot("stairs-down-34", "down", 45, 120, 80);

moveShot("hag-walk-side", 3.2, 90, 110, -0.5, 80, (lt) => hagWalk(lt, {}, "hag"), { ch: { name: "hag", prop: "hag", skin: MANNEQUIN, look: "legend" } });
moveShot("stumble-side", 3.2, 90, 100, -0.8, 150, (lt) => stumble(lt, { t0: 0.64 }, MAN.prop));
// fall from stand into a still hold on all fours (Sol r1 #28: the fall ends in the hold; it goes into the crawl only with o.then = "crawl"); k 90 (the fall takes 2.0 s, no joint over 0.6 hh per 1/12 s)
moveShot("fall-side", 3.8, 90, 90, -1.2, 150, (lt) => fall(lt, { t0: 0.3 }, MAN.prop));
moveShot("recoil-34", 2.5, 45, 130, -1.0, 200, (lt) => recoil(lt, { t0: 0.4 }, MAN.prop));

// ---- the slim folklore sets (SPEC "Proportion sets"): legend look, mannequin skin
const SLIMS = [["slim", "slim"], ["slimWoman", "slimWoman"], ["slimChild", "slimChild"]].map(([name, prop]) => ({ name, prop, skin: MANNEQUIN, look: "legend" }));
// three rows on the sheet: the bottom row stands on the sheet floor line, the other two on a floor line of their own (every one logged as a surface)
{
  const KW = 56, ROWS = [FLOOR - 2 * 490, FLOOR - 490, FLOOR], dur = 3.5, o = { gait: "quiet", steps: 6 };
  def("slim-walk-side", dur, (lt, floor) => {
    let s = "";
    SLIMS.forEach((ch, i) => {
      const y = ROWS[i], fl = i === 2 ? floor : surface(`floor.${ch.name}`, [0, y], [W, y]), z0 = walk(0, o, ch.prop).root[2], x = 120 - z0 * KW, a = { x, y, k: KW, yaw: 90, dz: 0, owner: ch.name, floor: fl }, pose = walk(lt, o, ch.prop);
      let tk = ""; for (let xx = 0; xx <= W; xx += 0.5 * KW) tk += `<line x1="${n(xx)}" y1="${y}" x2="${n(xx)}" y2="${y + 10}" stroke="${LINE}" stroke-width="3"/>`;
      s += (i === 2 ? "" : `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${LINE}" stroke-width="4"/>`) + tk + drawFigure(ch, pose, a) + footDots({ ch, at: a }, pose);
    });
    return s;
  });
  // Sol r1 #31: k 115 and the centres 170 / 590 / 889 leave 0.8 hh of floor between the hands of neighbours (arm extents over the 2 s, measured: slim -1.06..1.50 hh, slimWoman -1.35..0.96, slimChild -0.84..1.24)
  def("slim-stand-front", 2, (lt, floor) => SLIMS.map((ch, i) => {
    const a = place(ch, 115, [170, 590, 889][i], 0, { floor }), pose = stand(lt, { contra: i % 2 ? -1 : 1, blinks: [0.8 + 0.4 * i] }, ch.prop);
    return drawFigure(ch, pose, a.at) + footDots(a, pose);
  }).join(""));
}

// ---- HK sets (Bodom 3 Dec 2026, KIT NEEDS 0, 5, 6, 7): big drawn heads (headK), the own-pocket reach, the man's coat, lieInBed in sleeping bags with head rolls to 70, gloves.
// Test skins only (an oval head at the drawn head size; the real faces are the Bodom skins). Shots appended after the proven ones, so no earlier shot moves.
const hkSkin = (skinCol, top, bottom, x = {}) => ({ ...MANNEQUIN, skinCol, top: { col: top, sleeve: 1 }, bottom, shoe: { col: "#3a2a22", kind: "shoe" }, ...x });
const HKT = (name, prop, skin) => ({ name, prop, skin, look: "oldcel" });
// the sleeping row from above (shot 1's layout): each figure is the kit's front view (lying seen from above = standing seen from the front), heads to the top;
// bags 2.5 hh wide overlapping 0.15; rolls as DESIGN-PEOPLE-HK 5.5 (Maila 70 to Nils, Nils 20 to her, Seppo -25 away, Anja -70 to her wall); Nils's left forearm lies ON his bag (hands.L.top)
const ROW = [["maila", "hkGirl", "#9c4a3a", 70], ["nils", "hkTeen", "#5f6b4a", 20], ["seppo", "hkTeen", "#3a4a66", -25], ["anja", "hkGirl", "#b8923e", -70]];
def("hk-bed-row", 3, (lt) => {
  const k = 100, x0 = 540 - 1.5 * 2.35 * k;
  return ROW.map(([name, prop, col, roll], i) => {
    const ch = HKT(name, prop, hkSkin("#e8b89a", "#c9c2b0", { kind: "trousers", col: "#4a4a5a" }, { over: sleepingBag({ col, shadeSide: 1 }) })), pose = lieInBed(lt, { roll, blinks: [] }, prop);
    if (name === "nils") pose.hands.L = { ...pose.hands.L, top: true };
    return drawFigure(ch, pose, { x: x0 + i * 2.35 * k, y: 1450, k, yaw: 0, dz: 0, owner: name });
  }).join("");
});
// one sleeper in the side view (the bed-peek setup) in a bag: the head rolls through -70 .. 70 (yaw 90 + roll: 20 = toward the camera, 160 = away)
def("hk-bed-roll-side", 3, (lt) => {
  const k = 120, ch = HKT("nils", "hkTeen", hkSkin("#e8b89a", "#c9c2b0", { kind: "trousers", col: "#4a4a5a" }, { over: sleepingBag({ col: "#5f6b4a", shadeSide: -1 }) }));
  const roll = 70 * Math.sin(2 * Math.PI * lt / 3), pose = lieInBed(lt, { roll, blinks: [] }, ch.prop), a = { x: 640, y: BED_Y + 2.75 * k, k, yaw: 90, rot: -90, dz: 0, owner: "nils" };
  const mat = `<rect x="30" y="${n(BED_Y + 0.45 * k)}" width="1020" height="${n(0.45 * k)}" rx="14" fill="#3a3654" stroke="#2a2840" stroke-width="4"/>`;
  return mat + drawFigure(ch, pose, a);
});
// gloves: the killer's set (hkKiller) with black gloves reaching forward, and a standing teen with ONE glove, set per hand (pose.hands.R.glove; the left hand stays bare)
def("hk-glove-34", 2, (lt, floor) => {
  const K = HKT("killer", "hkKiller", hkSkin("#d8b090", "#2e2c2a", { kind: "trousers", col: "#26282c" }, { glove: "#151515" })), T = HKT("nils", "hkTeen", hkSkin("#e8b89a", "#5f6b4a", { kind: "trousers", col: "#4a4a5a" }));
  const a = place(K, 105, 330, 30, { floor }), b = place(T, 120, 760, 30, { floor }), fwd = (set, sd) => { const P = propOf(set); return [sd * P.sw * 0.7, P.shoulder - 1.0, 0.72 * (P.ua + P.fa)]; };   // in front of the reaching shoulder (the default target crosses the midline)
  const pk = reach(lt, { hand: "R", target: fwd(K.prop, -1), t0: 0.3, dur: 0.6, pose: "grip" }, K.prop), pt = stand(lt, { contra: -1, blinks: [1.2] }, T.prop);   // the teen stands: one gloved hand, one bare
  pt.hands.R = { ...pt.hands.R, glove: "#7a5a3a" };
  return drawFigure(K, pk, a.at) + footDots(a, pk) + drawFigure(T, pt, b.at) + footDots(b, pt);
});
// the own-pocket reach (KIT NEEDS 5): pocketAt from the same stand pose every frame, pinch; Seppo (hkTeen) and an HK adult (leans 6-7 deg: its arm ends at the hip)
def("hk-pocket-34", 2.5, (lt, floor) => [["seppo", "hkTeen", 300, 25, 150], ["man", "hkAdult", 790, -25, 125]].map(([name, prop, x, yaw, k]) => {
  const ch = HKT(name, prop, hkSkin("#e8b89a", "#8a3a2e", { kind: "trousers", col: "#3a3f52" })), a = place(ch, k, x, yaw, { floor }), base = stand(lt, { contra: 1, blinks: [1.6] }, prop);
  delete base.hands.L; const pk = pocketAt(base, prop, "R"), pose = reach(lt, { base, target: pk.wrist, hand: "R", t0: 0.3, dur: 0.6, pose: "pinch", back: 1.7 }, prop);
  const m = project(pk.mouth, a.at, a.at.yaw, pose.root);
  return drawFigure(ch, pose, a.at) + footDots(a, pose) + dot(m, "#ff9a2e", 6);
}).join(""));
// the man's coat (KIT NEEDS 6): left the kit `skirt` in the coat colour over trouser legs (the check), right the bottom kind `coat`; sit to stand at 3/4
def("hk-coat-34", 3, (lt, floor) => [["skirt", 280], ["coat", 790]].map(([kind, x]) => {
  const bottom = kind === "coat" ? { kind: "coat", col: "#6b5a3e", legCol: "#3a3f52" } : { kind: "skirt", col: "#6b5a3e", legCol: "#3a3f52", hem: propOf("hkAdult").knee + 0.1 * propOf("hkAdult").thigh };
  const ch = HKT("c" + kind, "hkAdult", hkSkin("#e0a888", "#6b5a3e", bottom)), k = 115, P = propOf(ch.prop), a = place(ch, k, x, 30, { floor }), pose = sitToStand(lt, { t0: 0.6, dir: "up" }, ch.prop);
  return chair(P, k, a.at, P.knee) + drawFigure(ch, pose, a.at) + footDots(a, pose);
}).join(""));
walkShot("hk-coat-walk", "quiet", 60, 4, { ch: HKT("walker", "hkAdult", hkSkin("#e0a888", "#6b5a3e", { kind: "coat", col: "#6b5a3e", legCol: "#3a3f52" })), k: 120, dur: 3 });

// ================================================================ HK moves (Lake Bodom, 3 Dec 2026): ride + pillion, helmetOff, lieSide, lieProne (DESIGN-PEOPLE-HK "KIT NEEDS" 1-4)
// The HK sets (hkTeen = Nils, hkGirl = Maila, hkBoy = the boys) in the oldcel look with the DEMO skin; the kit's adult / woman / child stand in when the HK sets are not in skeleton.mjs.
// Every contact is computed: the bar ends, the rider's jacket points, the helmet's rim and the binoculars' barrels are logged where they are DRAWN (projected from the move's
// figure-space points, the carried prop hung from its keeper's hand with heldProp), so contactcheck measures the hands against them.
import { ride, pillion, bikeFor, bikeAt, helmetOff, lieSide, lieProne, PROPS as KPROPS, DEMO_SKIRT, add as vadd, mul as vmul } from "../lib/kit.mjs";
import { logProp } from "../lib/contacts.mjs";
import { mittHand } from "../lib/limbs.mjs";
const HKS = (a, b) => (KPROPS[a] ? a : b);
export const NILS = { name: "nils", prop: HKS("hkTeen", "adult"), skin: DEMO, look: "oldcel" };
export const MAILA = { name: "maila", prop: HKS("hkGirl", "woman"), skin: { ...DEMO, top: { ...DEMO_SKIRT.top, sleeve: 1 } }, look: "oldcel" };
export const BOY = { name: "boy", prop: HKS("hkBoy", "child"), skin: DEMO, look: "oldcel" };
const LOGS = ["__ARMLOG", "__HANDLOG", "__HEADLOG", "__PROPLOG", "__SURFLOG", "__FOOTLOG"];
// draw again ON TOP, clipped to `shapes` (svg circles), with the check logs switched off (the part was already drawn and logged once): a pillion's near forearm over the rider
function overDraw(fn, shapes, id) {
  const saved = LOGS.map((k) => globalThis[k]); for (const k of LOGS) globalThis[k] = undefined;
  let s; try { s = fn(); } finally { LOGS.forEach((k, i) => { globalThis[k] = saved[i]; }); }
  return `<clipPath id="${id}">${shapes}</clipPath><g clip-path="url(#${id})">${s}</g>`;
}
const circ = (p, r) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}"/>`;
const along = (a, b, r) => { let s = ""; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.ceil(L / (0.6 * r))); for (let i = 0; i <= N; i++) s += circ([a[0] + (b[0] - a[0]) * i / N, a[1] + (b[1] - a[1]) * i / N], r); return s; };
// the hand exactly as drawFigure draws it (its angle from hands.X.dir when given; body.mjs handOf takes the forearm's): { wrist, ang, scale, pose } for heldProp / mittHand
function drawnHand(ch, pose, at, S) {
  const { J, Jp, P, Y } = joints(ch, pose, at), h = pose.hands[S], w = Jp["wrist" + S], A = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI;
  const ang = h.ang ?? (h.dir ? A(w, project(vadd(J["wrist" + S], h.dir), at, Y, J.pelvis)) : A(Jp["elbow" + S], w));
  return { wrist: { x: w[0], y: w[1] }, ang, scale: P.hand * at.k / 280, pose: h.pose ?? "open" };
}
// a kit hand drawn again on top (the same hand drawFigure drew, logs off): a hand that holds a prop drawn after the figure
function handOnTop(ch, pose, at, S) {
  const h = drawnHand(ch, pose, at, S), saved = LOGS.map((k) => globalThis[k]); for (const k of LOGS) globalThis[k] = undefined;
  try { return mittHand({ hand: h.wrist, ang: h.ang, scale: h.scale, skin: ch.skin.skinCol, pose: h.pose, owner: `${at.owner}.${S}` }); } finally { LOGS.forEach((k, i) => { globalThis[k] = saved[i]; }); }
}
const P2 = (q) => `${n(q[0])},${n(q[1])}`, poly = (pts, fill, st = "#2a2420", w = 3) => `<polygon points="${pts.map(P2).join(" ")}" fill="${fill}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round"/>`;
const seg = (a, b, w, col = "#2a2420") => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round"/>`;

// ---- ride + pillion: the PLACEHOLDER bike (bikeFor), its sprung part bounced by the move's own bump (pose.ride.dy), the wheels resting on the floor (restOn)
const RIDE_BUMPS = [0.3, 0.9, 1.4, 2.1];   // shot 7
function bikeSvg(bk, dy, at, floor) {
  const B = bikeAt(bk, dy), Y = at.yaw ?? 0, q = (p) => project(p, at, Y), k = at.k, r = bk.wheel.r, sn = Math.abs(Math.sin(Y * Math.PI / 180)), col = "#3a3430", hi = "#6a5a4a";
  let s = "";
  const wheel = (z, id) => { const c0 = q([0, r, z]), w = restOn({ id, on: floor, x: c0[0], base: [0, r * k] }); return `<ellipse cx="${n(w.x)}" cy="${n(w.y)}" rx="${n(Math.max(0.18, sn) * r * k)}" ry="${n(r * k)}" fill="none" stroke="${col}" stroke-width="${n(0.16 * k)}"/><ellipse cx="${n(w.x)}" cy="${n(w.y)}" rx="${n(0.12 * k)}" ry="${n(0.12 * k)}" fill="${hi}"/>`; };
  s += wheel(bk.wheel.rear, "bike.wheelR") + wheel(bk.wheel.front, "bike.wheelF");
  const head = [0, B.barL[1] - 0.45, B.barL[2] - 0.35], seatF = [0, B.seat[1], B.seat[2] + 0.55], seatB = [0, B.pillion[1], B.pillion[2] - 0.5];
  s += seg(q([0, r, bk.wheel.front]), q(head), 0.16 * k) + seg(q([0, r, bk.wheel.rear]), q([0, B.pillion[1] - 0.25, B.pillion[2] - 0.3]), 0.14 * k);   // fork, rear shock
  s += poly([q([0, B.seat[1] - 0.15, B.seat[2] + 0.4]), q([0, B.seat[1] + 0.2, B.seat[2] + 0.75]), q([0, head[1] + 0.15, head[2] - 0.15]), q([0, head[1] - 0.3, head[2] - 0.2]), q([0, B.seat[1] - 0.55, B.seat[2] + 0.6])], "#7a2a22");   // tank
  s += poly([q([0, B.pegL[1] + 0.2, B.pegL[2] - 0.6]), q([0, B.pegL[1] + 0.9, B.pegL[2] - 0.5]), q([0, B.pegL[1] + 0.9, B.pegL[2] + 0.5]), q([0, B.pegL[1], B.pegL[2] + 0.6]), q([0, B.pegL[1] - 0.3, B.pegL[2]])], "#4a4440");   // engine
  s += seg(q(seatB), q(seatF), 0.22 * k, "#1e1a18");   // the seat (one long dual seat)
  for (const pg of [B.pegL, B.pegR, B.pegPL, B.pegPR]) s += seg(q([0, pg[1], pg[2]]), q(pg), 0.07 * k, col);
  s += seg(q(head), q(B.barL), 0.08 * k, "#8a8480") + seg(q(head), q(B.barR), 0.08 * k, "#8a8480");   // handlebar
  return s;
}
function rideShot(id, yaw, k) {
  def(id, 2.6, (lt, floor) => {
    const bk = bikeFor(NILS.prop, MAILA.prop), zc = 0.5 * (bk.wheel.front + bk.wheel.rear), x0 = 540 - zc * sinY(yaw) * k;
    const at0 = { x: x0, y: FLOOR, k, yaw, dz: 0 }, o = { bike: bk, bumps: RIDE_BUMPS, blinks: [1.2] };
    const R = ride(lt, { ...o, at: at0 }, NILS.prop), B = bikeAt(bk, R.ride.dy), q = (p) => project(p, at0, yaw);
    const pegS = (nm, a, b) => { const A = q(a), C = q(b); return surface(nm, [Math.min(A[0], C[0]) - 40, A[1]], [Math.max(A[0], C[0]) + 40, A[1]]); };
    const atN = { ...at0, owner: "nils", floor: pegS("pegs.nils", B.pegL, B.pegR) }, atM = { ...at0, owner: "maila", floor: pegS("pegs.maila", B.pegPL, B.pegPR) };
    const M = pillion(lt, { ...o, rider: R, riderProp: NILS.prop, riderOwner: "nils", at: at0 }, MAILA.prop);
    let s = ticks(k) + bikeSvg(bk, R.ride.dy, at0, floor) + drawFigure(MAILA, M, atM) + drawFigure(NILS, R, atN);
    // her near forearm and hand lie over his flank: drawn again on top, clipped to them
    const { Jp } = joints(MAILA, M, atM), near = Jp.wristR[2] > Jp.wristL[2] ? "R" : "L", hm = drawnHand(MAILA, M, atM, near), tip = [hm.wrist.x + Math.sin(hm.ang * Math.PI / 180) * 300 * hm.scale, hm.wrist.y - Math.cos(hm.ang * Math.PI / 180) * 300 * hm.scale];
    s += overDraw(() => drawFigure(MAILA, M, atM), along(Jp["elbow" + near], Jp["wrist" + near], 0.32 * k) + along([hm.wrist.x, hm.wrist.y], tip, 0.34 * k), `ov-${id}`);
    // the held points where they are drawn: the bar ends (projected) and his jacket at the waist sides
    for (const S of ["L", "R"]) {
      const b = q(B["bar" + S]); logProp({ id: `bike.bar${S}`, at: [b[0], b[1]], grip: [b[0], b[1]], heldBy: `nils.${S}` }); s += dot(b, "#ff9a2e", 7);
      const j = q(M.hands[S].grip); logProp({ id: `nils.jacket${S}`, at: [j[0], j[1]], grip: [j[0], j[1]], heldBy: `maila.${S}` }); s += dot(j, "#ff9a2e", 7);
    }
    return s + footDots({ ch: NILS, at: atN }, R) + footDots({ ch: MAILA, at: atM }, M);
  });
}
rideShot("hk-ride-side", 90, 120);
rideShot("hk-ride-34", 45, 135);

// ---- helmet off: a placeholder open-face helmet (dome + rim), worn, then hung from the keeper's hand (heldProp), the other rim point logged where it is drawn
function helmetSvg(H, at, Y, off, k) {
  const q = (p) => { const r = project(p, at, Y); return [r[0] + off[0], r[1] + off[1]]; }, c = q(H.c), o = project([0, 0, 0], at, Y), u3 = project(H.U, at, Y), u = [u3[0] - o[0], u3[1] - o[1]], ul = Math.min(1, Math.hypot(u[0], u[1]) / k) || 1e-3;
  const un = [u[0] / (ul * k), u[1] / (ul * k)], ac = [-un[1], un[0]], rk = H.r * k, rim = rk * Math.sqrt(Math.max(0.02, 1 - ul * ul)), dome = H.h * k * Math.max(0.25, ul);
  const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([c[0] + ac[0] * rk * Math.cos(a) + un[0] * dome * Math.sin(a), c[1] + ac[1] * rk * Math.cos(a) + un[1] * dome * Math.sin(a)]); }
  for (let i = 1; i < 16; i++) { const a = Math.PI + Math.PI * i / 16; pts.push([c[0] + ac[0] * rk * Math.cos(a) + un[0] * rim * Math.sin(a), c[1] + ac[1] * rk * Math.cos(a) + un[1] * rim * Math.sin(a)]); }
  return poly(pts, "#d8d0c0", "#2a2420", 4) + seg([c[0] - ac[0] * rk, c[1] - ac[1] * rk], [c[0] + ac[0] * rk, c[1] + ac[1] * rk], 0.08 * k, "#4a3a30");
}
// hk-helmet-fast-34 (appended last, Bodom shot 8a): the whole move in dur 1.2 s at k 75, the largest k within every pop limit (helmet PROP_POP 80 px: 138 at k 150; k 85: keeper elbow 62 px, ARM_POP 60; k 80: fingertips 72 px, HAND_POP 70)
for (const [id, yaw, k, len, ho] of [["hk-helmet-34", 45, 150, 3.4, {}], ["hk-helmet-side", 90, 150, 3.4, {}]]) def(id, len, (lt, floor) => helmetShot(lt, floor, yaw, k, ho));
function helmetShot(lt, floor, yaw, k, ho) {
  const at = { x: 540, y: FLOOR, k, yaw, dz: 0, owner: "nils", floor }, pose = helmetOff(lt, { t0: 0.3, at, blinks: [2.0], ...ho }, NILS.prop), H = pose.helmet;
  let s = drawFigure(NILS, pose, at), off = [0, 0];
  if (H.held.length) {
    const keep = H.held.includes("R") ? "R" : H.held[0], g = project(H.grips[keep], at, yaw), hp = heldProp({ id: "helmet", hand: drawnHand(NILS, pose, at, keep), by: H.held.map((S) => `nils.${S}`), grip: [0, 0], turn: false });
    off = [hp.x - g[0], hp.y - g[1]];
    for (const S of H.held) { const gp = project(H.grips[S], at, yaw), d = [gp[0] + off[0], gp[1] + off[1]]; if (S !== keep) logProp({ id: `helmet.${S}`, at: d, grip: d, heldBy: `nils.${S}` }); }
  } else { const c = project(H.c, at, yaw); logProp({ id: "helmet", at: [c[0], c[1]], free: "worn on the head" }); }
  s += helmetSvg(H, at, yaw, off, k);
  for (const S of ["L", "R"]) if (H.held.includes(S) || pose.hands[S].reach) s += handOnTop(NILS, pose, at, S);   // the hands on the shell, over it
  for (const S of H.held) { const gp = project(H.grips[S], at, yaw); s += dot([gp[0] + off[0], gp[1] + off[1]], "#ff9a2e", 7); }
  return s + footDots({ ch: NILS, at }, pose);
}

// ---- lie on the side on the flat tent (shot 3): rot -90, the ground line computed from the move's contacts; finger twitches at 1.0 and 1.7
const TENT_Y = 1250;
def("hk-lieside", 3.0, (lt, floor) => {
  const k = 150, o = { twitches: [1.0, 1.7] }, pose = lieSide(lt, o, NILS.prop), rest = lieSide(0, {}, NILS.prop), pv = solve(rest, NILS.prop).J.pelvis;
  const a0 = { x: 0, y: 0, k, yaw: 0, rot: -90, dz: 0 }, pp = project(pv, a0, rest.yaw), pc = project(rest.contacts.hipR.p, a0, rest.yaw, pv);
  const tent = surface("tent", [50, TENT_Y], [1030, TENT_Y]), at = { x: 600 - pp[0], y: TENT_Y - pc[1], k, yaw: 0, rot: -90, dz: 0, owner: "nils", floor: tent };
  const cloth = `<path d="M40,${TENT_Y} L1040,${TENT_Y} L1060,${TENT_Y + 26} Q540,${TENT_Y + 40} 20,${TENT_Y + 26} Z" fill="#6a7a5a" stroke="#2a2420" stroke-width="4" stroke-linejoin="round"/>`;
  void floor;
  return cloth + drawFigure(NILS, pose, at) + Object.values(pose.contacts).filter((c) => c.planted).map((c) => dot(project(c.p, at, pose.yaw, solve(pose, NILS.prop).J.pelvis), "#ffb02e", 7)).join("");
});

// the same from above (at.yaw -90: the front faces screen-down, the bent legs read in the screen plane); no ground line from above, so no contact log
def("hk-lieside-top", 3.0, (lt) => {
  const k = 130, pose = lieSide(lt, { twitches: [1.0, 1.7] }, NILS.prop), Y = -90, rest = lieSide(0, {}, NILS.prop), a0 = { x: 0, y: 0, k, yaw: Y, rot: -90, dz: 0 };
  const Jr = joints(NILS, rest, a0).Jp, xs = Object.values(Jr).map((q) => q[0]), ys = Object.values(Jr).map((q) => q[1]);   // the body's box at rest, centred on the tent
  const at = { x: 540 - (Math.min(...xs) + Math.max(...xs)) / 2, y: 940 - (Math.min(...ys) + Math.max(...ys)) / 2, k, yaw: Y, rot: -90, dz: 0, owner: "nils" };
  return `<rect x="60" y="560" width="960" height="760" rx="30" fill="#5a6a4a" stroke="#2a2420" stroke-width="4"/>` + drawFigure(NILS, pose, at);
});
// ---- prone with binoculars (shots 32, 34): at the eyes, lowered 0.14 H from 0.6 s (0.5 s), the push from 1.7 s (0.4 s)
function binocSvg(B, at, Y, off, k) {
  const q = (p) => { const r = project(p, at, Y); return [r[0] + off[0], r[1] + off[1]]; }, half = 0.5 * B.len;
  let s = "";
  const depth = (p) => project(p, at, Y)[2], order = depth(B.grips.L) < depth(B.grips.R) ? ["L", "R"] : ["R", "L"];
  for (const S of order) { const g = B.grips[S], a = q(vadd(g, vmul(B.F, -half))), b = q(vadd(g, vmul(B.F, half))); s += seg(a, b, 2 * B.r * k + 6, "#1e1a18") + seg(a, b, 2 * B.r * k, "#7a7a6a") + seg(b, b, 2 * B.r * k * 1.2, "#1e1a18"); }
  s += seg(q(B.grips.L), q(B.grips.R), 0.1 * k, "#1e1a18");
  return s;
}
for (const [id, yaw, k, edge] of [["hk-prone-side", 90, 120, 360], ["hk-prone-34", 45, 140, 330]]) def(id, 3.0, (lt, floor) => {
  const at = { x: edge, y: FLOOR, k, yaw, dz: 0, owner: "boy", floor }, pose = lieProne(lt, { lowerAt: 0.6, pushAt: 1.7, at, blinks: [1.4] }, BOY.prop), B = pose.binoc;
  let s = ticks(k) + drawFigure(BOY, pose, at);
  const g = project(B.grips.R, at, yaw), hp = heldProp({ id: "binoc", hand: drawnHand(BOY, pose, at, "R"), by: ["boy.R", "boy.L"], grip: [0, 0], turn: false }), off = [hp.x - g[0], hp.y - g[1]];
  const gl = project(B.grips.L, at, yaw), dl = [gl[0] + off[0], gl[1] + off[1]]; logProp({ id: "binoc.L", at: dl, grip: dl, heldBy: "boy.L" });
  s += binocSvg(B, at, yaw, off, k) + dot([hp.x, hp.y], "#ff9a2e", 7) + dot(dl, "#ff9a2e", 7);   // the barrels over the fingers: the hands hold them from below
  return s + allDots({ ch: BOY, at }, pose);
});

// kneel on the HK sets (Bodom shot 33: the killer kneels by the far tent, stands up, walks away): kneel down, hold, kneel up; the hands rest on the thighs (the HK palm lands where the short arm reaches)
const KNEEL_HK = [["killer", "hkKiller", hkSkin("#d8b090", "#2e2c2a", { kind: "trousers", col: "#26282c" }, { glove: "#151515" }), 100], ["man", "hkAdult", hkSkin("#e0a888", "#6b5a3e", { kind: "trousers", col: "#3a3f52" }), 120]];
// 1.6 s each way: at 1.5 s the killer's neck base (8.7 hh tall at k 100) moved 61 px in 1/12 s on the way up (headcheck NECK_POP, limit 60)
const kneelDownUp = (lt, prop) => (lt < 2.15 ? kneel(lt, { t0: 0.3, dur: 1.6, dir: "down" }, prop) : kneel(lt, { t0: 2.4, dur: 1.6, dir: "up" }, prop));
for (const [id, yaw, xs] of [["hk-kneel-side", 90, [170, 640]], ["hk-kneel-34", 45, [230, 680]]]) def(id, 4.4, (lt, floor) => KNEEL_HK.map(([name, prop, skin, k], i) => {
  const ch = HKT(name, prop, skin), a = place(ch, k, xs[i], yaw, { floor }), pose = kneelDownUp(lt, prop);
  return drawFigure(ch, pose, a.at) + allDots(a, pose);
}).join(""));

def("hk-helmet-fast-34", 2.0, (lt, floor) => helmetShot(lt, floor, 45, 75, { dur: 1.2 }));

// ---- timeline, draw, probe
let t = 0;
export const TIMELINE = DEFS.map((d) => { const s = { id: d.id, at: t, end: t + d.dur, cut: "time" }; t += d.dur; return s; });
export const DUR = t;
export function draw(time) {
  let i = TIMELINE.findIndex((s) => time >= s.at && time < s.end); if (i < 0) i = time < 0 ? 0 : TIMELINE.length - 1;
  const sh = TIMELINE[i], lt = Math.min(Math.max(time - sh.at, 0), sh.end - sh.at - 1e-6), floor = surface("floor", [0, FLOOR], [W, FLOOR]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>` +
    `<line x1="0" y1="${FLOOR}" x2="${W}" y2="${FLOOR}" stroke="${LINE}" stroke-width="4"/>${DEFS[i].build(lt, floor)}` +
    `<text x="540" y="96" font-family="sans-serif" font-size="40" font-weight="700" fill="#e8e6f6" text-anchor="middle">${sh.id}</text></svg>`;
}
export const probe = () => ({ faces: [], captions: [] });
void solve;
