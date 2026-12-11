// Jersey Devil slice p3c: shots 26 (F-CRY), 27 (F-CLX / F-27), 28 (F-CLX / F-LAPW), 29 (F-LAP). SHOT-SPEC-P3.md. Draws RAW (the board mirrors; the spec's px are FINAL).
// Frame order: jdRoom (S0) back, floor (+ his floor shadow, pools), mid, bedBack, cover, [his far wing, people, his body, blanket], over, front, tail.
// Staging (plan cm): girl G-MID (370, 235, 0) standing, the shoe up in both hands; Mother M-RUG (330, 250, 0) kneeling, openArms; he stands at (430, 217) (the hooves of 25 / 27A).
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface, logProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import { prop } from "../../../../tools/svg2d/lib/folklore/props/index.mjs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import * as JD from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 800) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
// +1 = the east wall (the hearth) is to the RAW right in this framing, -1 = to the raw left (CLX / CRY / 27: final right = raw left)
const dirE = (R) => (R.cam.project([400, 250, 60]).x > R.cam.project([330, 250, 60]).x ? 1 : -1);

const GP = [370, 235, 0], MP = [330, 250, 0], DV = [430, 217, 0], GSH = 95;   // girl feet, Mother knees, his hips (floor), the girl's shoulder height (cm)
const T26 = 71.10, T27 = 73.20, T27B = 73.90, T28 = 75.00, T28B = 75.95, T29 = 77.40, F = (n) => n / 30;
const GA = (d) => actor(girl, { dir: d }), MA = (d) => actor(mother, { dir: d });
const GAS = { "-1": GA(-1), "1": GA(1) }, MAS = { "-1": MA(-1), "1": MA(1) };
// Mother: kneel -> openArms { keep } (held to 75.95) -> lapHold { from: "open" }; ONE clock: Tc(t) = C.dur at 75.95
const MC = {}, ML = {};
for (const d of [-1, 1]) {
  MC[d] = MAS[d].openArms(7, { up: false, keep: true });
  ML[d] = MAS[d].lapHold(8, { from: "open", down: false, up: false, keep: true });
}
const Tc = (d, t) => MC[d].dur + (t - T28B);

// ------------------------------------------------------------------ the girl: shoe in both hands (far hand released by 75.33), STILL poses (k > 130) or the proven reach (k <= 130)
// shoe spec: both branches; near hand on L, far hand at +9 cm (screen px at the prop's k)
function shoeSpec(k, dir) { const pc = k / HH, sp = prop("jd-horseshoe").hold(pc, { grip: "L" }); return { ...sp, grip2: [dir * 9 * pc, 0], k: sp.k }; }
function girlShoe(R, t, o) {
  const d = o.dir ?? dirE(R) * 1, A = GAS[d], ft = pxAt(R, GP), k = ft.k, s0 = A.rest(0), at = { x: ft.x, y: ft.y, k, yaw: s0.Y, on: "floorG" };
  surf("floorG", ft.x, ft.y);
  const near = Math.sin(s0.Y * Math.PI / 180) >= 0 ? "R" : "L", far = near === "R" ? "L" : "R", f4 = Math.floor((t - T26) * 30 / 4);
  const jit = o.jit ?? 0, tg = o.target ?? (() => [0.3 * d, 5.3]);
  const tN = (tt) => { const a = tg(tt); return [a[0] + jit * (hash(f4 * 2 + 1) - 0.5) * 2, a[1] + jit * (hash(f4 * 2 + 2) - 0.5) * 2]; };
  const R1 = { t, t0: -1000, ramp: 0.01, step: false };
  const s1 = reachTo(A, s0, near, tN, R1), rot = o.rot ? o.rot * (hash(f4 + 7) - 0.5) * 2 : 0;
  const spec = { ...shoeSpec(k, d), rot0: rot };
  const hp = holdProp(girl, s1.pose, at, near, spec);
  const g2 = spec.grip2, farPx = [hp.x + g2[0], hp.y + g2[1]], x0 = at.x - (s1.x ?? 0) * k, tF = () => [(farPx[0] - x0) / k, (at.y - farPx[1]) / k];
  const farOut = o.farOut ?? Infinity, holding = t < farOut - 0.17 - 1e-6;
  const s2 = reachTo(A, s1, far, tF, { t, t0: -1000, t1: farOut, ramp: 0.17, step: false });
  if (holding) logProp({ id: "shoe~", at: [hp.x, hp.y], grip: farPx, heldBy: `girl.${far}` });
  const pose = { ...s2.pose, head: { ...(s2.pose.head ?? {}), yaw: (s2.pose.head?.yaw ?? 0) + (o.headYaw ?? 0), nod: (s2.pose.head?.nod ?? 0) + (o.nod ?? 0) }, expr: o.expr ?? { state: "tremble", t } };
  const hq = R.cam.project([GP[0], GP[1], 110]);
  return { pose, at, k, svg: drawLayered(girl, pose, at), prop: hp.svg, floor: R.poolAt([GP[0], GP[1]], { r: 55 }), face: hq, rimSvg: rim(R, girl, pose, at, 5), hand: hp };
}
// ------------------------------------------------------------------ Mother kneeling at M-RUG
function motherAt(R, d, st) { const ft = pxAt(R, MP), k = ft.k; surf("floorM", ft.x, ft.y); return { x: ft.x + (st.x ?? 0) * k, y: ft.y, k, yaw: st.yaw ?? st.Y, on: "floorM" }; }
function drawMother(R, pose, at, expr) { const p = { ...pose, expr }; return { svg: drawLayered(mother, p, at), rim: rim(R, mother, p, at, 6.4), pose: p }; }
const lapBlanket = (k, id, t) => (x, y) => JD.blanket("lap", t, { at: [x, y], k, id }).svg;

// ------------------------------------------------------------------ him
const devilAt = (R, d) => { const q = pxAt(R, DV); return { x: q.x, y: q.y, k: q.k, yaw: 90 * d }; };   // d = the raw side he faces (+1 raw right)
function cryState(R, t, d, gh) {
  const at = devilAt(R, d), k = at.k, forehead = [gh.x + d * -0.0 * k, gh.y - 0.1 * k];
  return { at, s: JD.cry(clamp(t - T26, 0, 2) , { at, face: [gh.x - d * 0.3 * k, gh.y - 0.05 * k], gap: 0.5, top: 8.4, yaw: 90 * d, t0: T26, rim: "cold" }), forehead };
}

// ================================================================== shot 26  71.10-73.20  F-CRY STILL (girl)
function shot26(t, x) {
  resetIds();
  const u = t - T26, R = jdRoom("F-CRY", t, { sets: x.TIM.sets, over: { push: [1500, 1540] }, p: u / 2.1, seed: 26 });
  const gq = R.cam.project([GP[0], GP[1], 118]);
  const D0 = cryState(R, t, 1, { x: gq.x, y: gq.y }), s = D0.s;
  const g = girlShoe(R, t, { jit: 0.02, rot: 0 });
  const kd = D0.at.k, D = JD.draw(s, {}, { id: "jd26", keepOut: [{ x: gq.x, y: gq.y, r: 0.55 * g.k }] });
  const fl = JD.floorShadow(s, s.at ?? D0.at, {}).svg;
  x.face(gq.x, gq.y, 70); if (D.pts.eye) x.face(D.pts.eye[0], D.pts.eye[1], 40);
  void kd;
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + g.svg + g.prop + g.rimSvg + D.mid + D.front + R.over + R.front + R.tail;
}

// ================================================================== shot 27  73.20-75.00  A F-CLX (73.20-73.90), B F-27 STILL
function motherReach(R, d, t, o = {}) {
  const A = MAS[d], c = MC[d], st = c.at(Tc(d, t)), at = motherAt(R, d, st), k = at.k, sh = R.cam.project([GP[0], GP[1], GSH]);
  const near = Math.sin(st.Y * Math.PI / 180) >= 0 ? "R" : "L", x0 = at.x - (st.x ?? 0) * k;
  const tgt = () => [(sh.x - x0) / k, (at.y - sh.y) / k];
  const s1 = reachTo(A, st, near, tgt, { t, t0: T27, t1: T28 + 0.27, ramp: 0.267, step: false, pose: "open", touch: undefined });
  return { s: s1, at };
}
function shot27(t, x) {
  resetIds();
  const u = t - T27, A = t < T27B, d = A ? dirE(jdRoom("F-CLX", T27, { sets: x.TIM.sets, seed: 27 })) : 1;
  const R = A ? jdRoom("F-CLX", t, { sets: x.TIM.sets, seed: 27 }) : jdRoom("F-27", t, { sets: x.TIM.sets, over: { push: [1350, 1390] }, p: (t - T27B) / (T28 - T27B), seed: 27 });
  const dE = dirE(R), dd = -dE;   // she / he face the east wall? the girl + Mother face E; he faces W (toward them)
  const gq = R.cam.project([GP[0], GP[1], 118]);
  const D0 = cryState(R, T26 + 2.0, -dE, { x: gq.x, y: gq.y }), s0 = JD.cry(F(60), { at: D0.at, face: [gq.x + dE * 0.3 * D0.at.k, gq.y - 0.05 * D0.at.k], gap: 0.5, yaw: 90 * -dE, t0: T26, rim: "cold" });
  // his cry hold: the state of 26's last frame, mouth quieter (jaw 22 -> cry is `cry`); alive from the clock
  const s = { ...s0, t: s0.t + (t - T27), st: { ...s0.st, mouth: "cry" } };
  const g = girlShoe(R, t, A ? { jit: 0.01 } : { jit: 0.01, headYaw: 14 * (1 - sm((t - 74.80) / 0.2)) * 0 + 22 * sm((t - 74.80) / 0.2), expr: { state: "calm", look: 0.5 * sm((t - 74.80) / 0.15) } });
  const m = motherReach(R, dE, t), md = drawMother(R, m.s.pose, m.at, { state: x.talk("L17", t) > 0.03 ? "tearful" : "calm", talk: x.talk("L17", t), look: 0.5 });
  const D = JD.draw(s, {}, { id: "jd27", keepOut: [{ x: g.face.x, y: g.face.y, r: 0.55 * g.k }] }), fl = JD.floorShadow(s, s.at, {}).svg;
  const mq = R.cam.project([MP[0], MP[1], 105]); x.face(mq.x, mq.y, 60); x.face(g.face.x, g.face.y, 60);
  void d; void dd; void u;
  const bl = lapBlanketAt(R, m.at, t);
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + md.svg + md.rim + bl + g.svg + g.prop + g.rimSvg + D.mid + D.front + R.over + R.front + R.tail;
}
// the empty blanket on Mother's thighs until it is wrapped (timing.json sets.blanket onLap from 65.6)
function lapBlanketAt(R, mat, t) { const k = mat.k; return JD.blanket("lap", 0, { at: [mat.x + (dirE(R)) * 0.9 * k, mat.y - 0.75 * k], k, id: "bL" + Math.round(t * 30) }).svg; }

// ================================================================== shot 28  75.00-77.40  A F-CLX (75.00-75.95), B F-LAPW
function lapOpts(R, mat, mst, dHead) {
  const k = mat.k, C = ML[dHead.dM].lap(0), x0 = mat.x - (mst.x ?? 0) * k;
  const head = [x0 + C[0] * k, mat.y - C[1] * k];
  return { head, lap: [head[0], head[1] + 0.3 * k], floorY: mat.y, k };
}
function shot28(t, x) {
  resetIds();
  const A = t < T28B, u = t - T28, f = u * 30;
  const R = A ? jdRoom("F-CLX", t, { sets: x.TIM.sets, seed: 28 }) : jdRoom("F-LAPW", t, { sets: x.TIM.sets, over: { push: [620, 650] }, p: (t - T28B) / (T28 + 2.4 - T28B), seed: 28 });
  const dE = dirE(R), dM = dE, hs = A ? -dE : dE;   // she faces E; his raw facing: in CLX toward W (-dE); in LAPW the same world direction mirrored by the view
  const mC = MC[dM], mL = ML[dM], tcl = Tc(dM, t);
  const mst = A ? mC.at(tcl) : play(tcl, mC, mL), mat = motherAt(R, dM, mst);
  // girl: shoe 5.2 -> 3.6 hh over f 0-9, the far hand off by f 10, then the shoe in the near hand at the hip
  const lower = sm(f / 9), tgt = () => [0.3 * dE * (1 - 0.7 * lower), 5.2 - 1.6 * lower];
  const gq = R.cam.project([GP[0], GP[1], 118]);
  const g = girlShoe(R, t, { jit: 0, target: tgt, farOut: T28 + 10 / 30, dir: dE, rot: 0, headYaw: 0 });
  // Mother's near hand leaves the shoulder at 75.05 (reachTo ramp out)
  let mpose = mst.pose;
  if (A) { const m = motherReach(R, dM, t); mpose = m.s.pose; }
  const md = drawMother(R, mpose, mat, { state: "calm", look: 0.5 });
  // him: ONE clock curlInLap(t - 75.00) across the cut
  const cx = (RR, dd) => { const a = devilAt(RR, dd), q0 = pxAt(RR, MP), mm = MC[dE].at(Tc(dE, t)); void mm; return a; };
  const dH = A ? 1 : 1;
  void cx; void dH;
  const RC = jdRoom("F-CLX", T28, { sets: x.TIM.sets, seed: 28 }), gh = RC.cam.project([GP[0], GP[1], 118]);
  const from = (() => { const a0 = devilAt(RC, -dirE(RC)), s0 = JD.cry(F(60), { at: a0, face: [gh.x - 0 * a0.k, gh.y], gap: 0.5, yaw: a0.yaw, t0: T26, rim: "cold" }); return { s: s0, at: a0 }; })();
  void from;
  const L = lapFor(R, A, dE, mat, mst, t, x);
  const D = JD.draw(L.s, { k: L.o.k }, { id: "jd28", keepOut: [{ x: g.face.x, y: g.face.y, r: 0.5 * g.k }] }), fl = JD.floorShadow(L.s, L.s.at ?? L.at, {}).svg;
  const wrapU = clamp((f - 28) / 6), bl = f < 28 ? lapBlanketAt(R, mat, t) : JD.blanket("head", wrapU, { D, id: "bW", k: L.o.k, at: [0, 0] }).svg;
  x.face(g.face.x, g.face.y, 60); const mq = R.cam.project([MP[0], MP[1], 105]); x.face(mq.x, mq.y, 60);
  void gq; void hs;
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + md.svg + md.rim + D.mid + (f >= 28 ? bl : bl) + g.svg + g.prop + g.rimSvg + D.front + R.over + R.front + R.tail;
}
// his curlInLap options in this framing: lap point on Mother's thighs, floor under him, the girl's foot
function lapFor(R, A, dE, mat, mst, t, x) {
  const dM = dE, ft = pxAt(R, GP), k = mat.k;
  const o = lapOpts(R, mat, mst, { dM });
  const yaw = A ? -90 * dE : 90 * dE * -1;   // faces the way the head points: toward Mother (west)
  const a0 = devilAt(R, A ? -dE : -dE), s0 = JD.cry(F(60), { at: a0, face: [R.cam.project([GP[0], GP[1], 118]).x + dE * 0.3 * a0.k, R.cam.project([GP[0], GP[1], 118]).y], gap: 0.5, yaw: a0.yaw, t0: T26, rim: "cold" });
  const opts = { lap: o.lap, k, yaw, floorY: o.floorY, foot: [ft.x, ft.y], from: { s: s0, at: a0 }, t0: T26, rim: "cold" };
  const s = JD.curlInLap(clamp(t - T28, 0, 3), opts);
  return { s, o: { k }, at: s.at };
}

// ================================================================== shot 29  77.40-81.60  F-LAP STILL
function shot29(t, x) {
  resetIds();
  const u = t - T29, R = jdRoom("F-LAP", t, { sets: x.TIM.sets, over: { push: [1300, 1380] }, p: u / 4.2, seed: 29 });
  const dE = dirE(R), dM = dE, mC = MC[dM], mL = ML[dM], mst = play(Tc(dM, t), mC, mL), mat = motherAt(R, dM, mst);
  const md = drawMother(R, mst.pose, mat, { state: "calm", look: 0.2 });
  const o = lapOpts(R, mat, mst, { dM }), ft = pxAt(R, GP), gq = R.cam.project([GP[0], GP[1], 118]);
  const g = girlShoe(R, t, { jit: 0, target: () => [0.1 * dE, 3.6], rot: 2, dir: dE, farOut: -1, headYaw: 0, nod: 22, expr: { state: "calm", look: 0 } });
  const opts = { lap: o.lap, k: mat.k, yaw: -90 * dE * -1, floorY: o.floorY, foot: [ft.x, ft.y], girl: [gq.x, gq.y], dur: 4.2, t0: T26, rim: "cold" };
  const s = JD.eyeOpen(u, opts), D = JD.draw(s, { k: mat.k }, { id: "jd29", keepOut: [{ x: gq.x, y: gq.y, r: 0.5 * g.k }] }), fl = JD.floorShadow(s, s.at, {}).svg;
  const bl = JD.blanket("head", 1, { D, id: "bW29", k: mat.k, at: [0, 0] }).svg;
  x.face(gq.x, gq.y, 70); const mq = R.cam.project([MP[0], MP[1], 105]); x.face(mq.x, mq.y, 70);
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + D.mid + bl + md.svg + md.rim + g.svg + g.prop + g.rimSvg + D.front + R.over + R.front + R.tail;
}

export const shots = [{ shot: 26, draw: shot26 }, { shot: 27, draw: shot27 }, { shot: 28, draw: shot28 }, { shot: 29, draw: shot29 }];
void sm; void lapBlanket; void MC;
