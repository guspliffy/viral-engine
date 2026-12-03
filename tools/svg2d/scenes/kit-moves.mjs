// Character kit motion sheet (SPEC.md, 3 Dec 2026): one test shot per move x view, drawn on a dark plain ground with the contact overlay.
// A test sheet, not a video: no faces, no captions. The MANNEQUIN in the legend look (k 190, owner "man") and, for walk / sit / reach, the DEMO skin
// in the oldcel look beside it (k 120, owner "demo"). Every shot is a new test (cut: "time"), so cutcheck does not compare across them.
import { drawFigure, joints, handOf, project, propOf, MANNEQUIN, DEMO, stand, walk, sitToStand, reach, handOver, lieInBed, turn, solve } from "../lib/kit.mjs";
import { surface, restOn, heldProp } from "../lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30;
const FLOOR = 1560, BG = "#1b1a26", LINE = "#6a6890";
const MAN = { name: "man", prop: "adult", skin: MANNEQUIN, look: "legend" };
const DEM = { name: "demo", prop: "adult", skin: DEMO, look: "oldcel" };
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
    const o = { gait, steps }, sn = Math.sin(yaw * Math.PI / 180), z0 = walk(0, o, ch.prop).root[2], z1 = walk(dur, o, ch.prop).root[2];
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
const cupSvg = (p, k) => `<g transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(p.rot)})"><path d="M${n(-0.15 * k)},${n(-CUP_H * k)} L${n(0.15 * k)},${n(-CUP_H * k)} L${n(0.11 * k)},0 L${n(-0.11 * k)},0 Z" fill="#e8d8b0" stroke="#2a2840" stroke-width="3" stroke-linejoin="round"/><path d="M${n(0.15 * k)},${n(-0.35 * k)} q${n(0.16 * k)},${n(0.05 * k)} ${n(0.02 * k)},${n(0.2 * k)}" fill="none" stroke="#2a2840" stroke-width="3"/></g>`;
// one reaching figure + its table and cup. far = the cup is out of reach (the hand stops short: contactcheck REACH_SHORT is right)
function reachActor(ch, k, x, yaw, lt, floor, far, o2 = {}) {
  const a = place(ch, k, x, yaw, { floor }), P = propOf(ch.prop), fwd = (far ? 3.4 : 1.6) * P.hip / 3.6, sn = Math.sin(yaw * Math.PI / 180);
  const tableY = FLOOR - 3.0 * P.hip / 3.6 * k, cupX = a.at.x + sn * fwd * k, table = surface(`table.${ch.name}`, [cupX - 0.7 * k, tableY], [cupX + 0.7 * k, tableY]);
  const gripPx = [cupX, tableY - CUP_H * k * 0.5], id = `cup.${ch.name}`;
  const pose = reach(lt, { hand: "R", grip: { px: gripPx, at: a.at }, t0: 0.3, dur: 0.6, back: far ? null : 1.4, lean: 20, prop: id, ...o2 }, ch.prop), h = pose.hands.R;
  const tb = `<line x1="${n(cupX - 0.8 * k)}" y1="${n(tableY)}" x2="${n(cupX + 0.8 * k)}" y2="${n(tableY)}" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><line x1="${n(cupX)}" y1="${n(tableY)}" x2="${n(cupX)}" y2="${FLOOR}" stroke="${LINE}" stroke-width="8"/>`;
  let cup;
  if (h.holds) { const hd = handOf(ch, pose, a.at, "R"), r = heldProp({ id, hand: hd, by: `${ch.name}.R`, grip: [0, -CUP_H * k * 0.5], turn: false }); cup = cupSvg(r, k) + dot([r.x, r.y - CUP_H * k * 0.5], "#ff9a2e"); }
  else { const r = restOn({ id, on: table, x: cupX, base: [0, 0], grip: [0, -CUP_H * k * 0.5] }); cup = cupSvg(r, k) + dot([r.x, r.y - CUP_H * k * 0.5], "#ff9a2e"); }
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
def("bed-peek", 2, (lt) => {
  const k = 130, ax = 520, a = { x: ax, y: 960 + 3.55 * k, k, yaw: 90, rot: -90, dz: 0, owner: "man" }, pose = lieInBed(lt, { peek: 1, peekAt: 0.5, roll: 30, blinks: [1.5] }, MAN.prop), J = joints(MAN, pose, a).Jp;
  const mat = `<rect x="30" y="${n(960 + 0.4 * k)}" width="1020" height="${n(0.45 * k)}" rx="14" fill="#3a3654" stroke="#2a2840" stroke-width="4"/>`, pillow = `<ellipse cx="${n(J.head[0] - 0.1 * k)}" cy="${n(960 + 0.25 * k)}" rx="${n(0.9 * k)}" ry="${n(0.2 * k)}" fill="#8a86b0" stroke="#2a2840" stroke-width="4"/>`;
  // the quilt: over the body from the chest down (its edge at the chest, x = pelvis - 2.0 hh), a low mound along the body, down to the mattress at the feet
  const qx = ax - 2.0 * k, qt = 960 - 0.36 * k, qb = 960 + 0.4 * k, qe = 1050;
  const quilt = `<path d="M${n(qx)},${n(qb)} C${n(qx)},${n(qt + 0.1 * k)} ${n(qx + 0.1 * k)},${n(qt)} ${n(qx + 0.5 * k)},${n(qt)} L${n(qe - 0.3 * k)},${n(qt + 0.08 * k)} Q${n(qe)},${n(qt + 0.1 * k)} ${n(qe)},${n(qb)} Z" fill="#a8586a" stroke="#2a2840" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M${n(qx + 0.6 * k)},${n(qt + 0.35 * k)} L${n(qe - 0.2 * k)},${n(qt + 0.4 * k)}" stroke="#7e3f4e" stroke-width="3" fill="none"/>`;
  return mat + pillow + drawFigure(MAN, pose, a) + quilt;
});

// ---- turn
for (const [id, to] of [["turn-0-180", 180], ["turn-0-45", 45]]) def(id, 2, (lt, floor) => {
  const a = place(MAN, KM, 540, 0, { floor }), pose = turn(lt, { from: 0, to, t0: 0.3, dur: 0.5 }, MAN.prop);
  return drawFigure(MAN, pose, a.at) + footDots(a, pose);
});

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
