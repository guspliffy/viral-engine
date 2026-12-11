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

const DX29 = -45, DY29 = 0;   // cm: beside Mother on screen in F-LAP (tested -45/+45 x, +-45 y: -45 x reads best)
const GP = [370, 235, 0], GP29 = [370 + DX29, 235 + DY29, 0], MP = [330, 250, 0], DV = [455, 215, 0], MZ = [392, 228, 122], GSH = 95;   // girl feet, Mother knees, his hips (floor), the girl's shoulder height (cm)
const T26 = 71.10, T27 = 73.20, T27B = 73.90, T28 = 75.00, T28B = 75.95, T29 = 77.40, F = (n) => n / 30;
const GA = (d) => actor(girl, { dir: d }), MA = (d) => actor(mother, { dir: d });
const GAS = { "-1": GA(-1), "1": GA(1) }, MAS = { "-1": MA(-1), "1": MA(1) };
// Mother: kneel -> openArms { keep } (held to 75.95) -> lapHold { from: "open" }; ONE clock: Tc(t) = C.dur at 75.95
const MC = {}, ML = {};
for (const d of [-1, 1]) {
  MC[d] = MAS[d].openArms(7, { up: false, keep: true });
  ML[d] = MAS[d].lapHold(8, { from: "open", down: false, up: false, keep: true, lean: 8 });
}
const Tc = (d, t) => MC[d].dur + (t - T28B);

// ------------------------------------------------------------------ the girl: shoe in both hands (far hand released by 75.33), STILL poses (k > 130) or the proven reach (k <= 130)
// shoe spec: both branches; near hand on L, far hand at +9 cm (screen px at the prop's k)
function shoeSpec(k, dir) { const pc = k / HH, sp = prop("jd-horseshoe").hold(pc, { grip: "L" }); return { ...sp, grip2: [dir * 9 * pc, 0], k: sp.k }; }
function girlShoe(R, t, o) {
  const d = o.dir ?? dirE(R) * 1, A = GAS[d], gp = o.gp ?? GP, ft = pxAt(R, gp), k = ft.k, s0 = A.rest(0), at = { x: ft.x, y: ft.y, k, yaw: s0.Y, on: "floorG" };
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
  const hq = R.cam.project([gp[0], gp[1], 110]);
  return { pose, at, k, svg: drawLayered(girl, pose, at), prop: hp.svg, floor: R.poolAt([gp[0], gp[1]], { r: 55 }), face: hq, rimSvg: rim(R, girl, pose, at, 5), hand: hp };
}
// ------------------------------------------------------------------ Mother kneeling at M-RUG
function motherAt(R, d, st) { const ft = pxAt(R, MP), k = ft.k; surf("floorM", ft.x, ft.y); return { x: ft.x + (st.x ?? 0) * k, y: ft.y, k, yaw: st.yaw ?? st.Y, on: "floorM" }; }
const quiet = (fn) => { const L = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = L.map((n) => globalThis[n]); L.forEach((n) => { globalThis[n] = []; }); try { return fn(); } finally { L.forEach((n, i) => { globalThis[n] = keep[i]; }); } };
// Mother is behind the girl in F-CLX / F-27: her near forearm + mitten on the girl's shoulder is redrawn over the girl, clipped to a box round the contact (no second log)
function armOver(R, md, at, dE, id) {
  const sh = R.cam.project([GP[0], GP[1], GSH]), k = at.k, toM = -dE, x0 = Math.min(sh.x - 0.4 * k, sh.x + toM * 1.5 * k), x1 = Math.max(sh.x - 0.4 * k, sh.x + toM * 1.5 * k);
  return `<clipPath id="${id}"><rect x="${x0.toFixed(1)}" y="${(sh.y - 0.6 * k).toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(1.2 * k).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${quiet(() => drawLayered(mother, md.pose, at))}</g>`;
}
function drawMother(R, pose, at, expr) { const p = { ...pose, expr }; return { svg: drawLayered(mother, p, at), rim: rim(R, mother, p, at, 6.4), pose: p }; }
const lapBlanket = (k, id, t) => (x, y) => JD.blanket("lap", t, { at: [x, y], k, id }).svg;

// ------------------------------------------------------------------ him
const devilAt = (R, d) => { const q = pxAt(R, DV); return { x: q.x, y: q.y, k: q.k, yaw: 90 * d }; };   // d = the raw side he faces (+1 raw right)
// his muzzle lands on MZ (plan 392, 228, 122: 0.5 hh short of her forehead; spec F-CLX muzzle (591, 818), F-CRY (614, 939)); the rig's `face` = MZ + (0.11 k toward his hips, 0.26 k down: cry's head sinks 0.2 k)
function cryAt(R, d, t) {
  const at = devilAt(R, d), k = at.k, mq = R.cam.project(MZ), dE = dirE(R), face = [mq.x + dE * 0.11 * k, mq.y + 0.26 * k];
  return { at, s: JD.cry(clamp(t - T26, 0, 2), { at, face, gap: 0.5, top: 8.4, yaw: 90 * d, t0: T26, rim: "cold" }) };
}

// ================================================================== shot 26  71.10-73.20  F-CRY STILL (girl)
function shot26(t, x) {
  resetIds();
  const u = t - T26, R = jdRoom("F-CRY", t, { sets: x.TIM.sets, over: { push: [1500, 1540] }, p: u / 2.1, seed: 26 });
  // Sol 10: the jaw + throat WORK through the scream -> newborn-cry change: 3 sobs (period 0.5 s -> 0.35 s) open and shut the jaw 14 -> 32 deg, the neck/head pulse with each (throat), teeth fade out by 71.9
  const dE = dirE(R), c = cryAt(R, -dE, t), sob = Math.sin(Math.PI * 2 * u / (0.5 - 0.15 * sm(u / 1.6))) * 0.5 + 0.5, br = sm(u / 0.9) * (1 - 0.6 * sm((u - 1.2) / 0.6));
  const s = { ...c.s, pose: { ...c.s.pose, neck: c.s.pose.neck + 3 * sob * br, pitch: c.s.pose.pitch - 2 * sob * br }, st: { ...c.s.st, mouth: { jaw: 14 + 18 * sob * br, teeth: 0.5 * (1 - sm(u / 0.8)), corner: 0.3 + 0.7 * sm(u / 0.6) } } };
  const g = girlShoe(R, t, { jit: 0.02, rot: 0, dir: dE, nod: 5 * sm((u - 0.2) / 0.5), headYaw: 6 * sm((u - 0.2) / 0.5), target: () => [0.3 * dE, 5.3 - 0.3 * sm((u - 0.2) / 0.6)] });
  const D = JD.draw(s, {}, { id: "jd26", keepOut: [{ x: g.face.x, y: g.face.y, r: 0.55 * g.k }] }), fl = JD.floorShadow(s, s.at, {}).svg;
  x.face(g.face.x, g.face.y, 70); if (D.pts.eye) x.face(D.pts.eye[0], D.pts.eye[1], 40);
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + g.svg + g.prop + g.rimSvg + D.mid + D.front + R.over + R.front + R.tail;
}

// ================================================================== shot 27  73.20-75.00  A F-CLX (73.20-73.90), B F-27 STILL
function motherReach(R, d, t) {
  const A = MAS[d], st = MC[d].at(Tc(d, t)), at = motherAt(R, d, st), k = at.k, sh = R.cam.project([GP[0], GP[1], GSH]);
  const near = Math.sin(st.Y * Math.PI / 180) >= 0 ? "R" : "L", x0 = at.x - (st.x ?? 0) * k;
  const s1 = reachTo(A, st, near, () => [(sh.x - x0) / k, (at.y - sh.y) / k], { t, t0: T27, t1: T28 + 0.27, ramp: 0.267, step: false, pose: "open" });
  return { s: s1, at };
}
function shot27(t, x) {
  resetIds();
  const A = t < T27B;
  const R = A ? jdRoom("F-CLX", t, { sets: x.TIM.sets, seed: 27 }) : jdRoom("F-27", t, { sets: x.TIM.sets, over: { push: [1350, 1390] }, p: (t - T27B) / (T28 - T27B), seed: 27 });
  const dE = dirE(R), c = cryAt(R, -dE, T26 + 2.0), s = { ...c.s, t: c.s.t + (t - T27), st: { ...c.s.st, mouth: "cry" } };
  const look = sm((t - 74.80) / 0.15);
  const g = girlShoe(R, t, { jit: 0.01, dir: dE, ...(A ? {} : { headYaw: -18 * look, expr: { state: "calm", look: 0.6 * (1 - look) } }) });
  const m = motherReach(R, dE, t), tk = x.talk("L17", t);
  const md = drawMother(R, m.s.pose, m.at, tk > 0.03 ? { state: "tearful", talk: tk, look: -0.5 } : { state: "calm", look: -0.5 });
  const D = JD.draw(s, {}, { id: "jd27", keepOut: [{ x: g.face.x, y: g.face.y, r: 0.55 * g.k }] }), fl = JD.floorShadow(s, s.at, {}).svg;
  const mq = R.cam.project([MP[0], MP[1], 105]); x.face(mq.x, mq.y, 60); x.face(g.face.x, g.face.y, 60);
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + md.svg + md.rim + lapBlanketAt(R, m.at, t) + g.svg + g.prop + g.rimSvg + armOver(R, md, m.at, dE, "mo27") + D.mid + D.front + R.over + R.front + R.tail;
}
// the empty blanket on Mother's thighs until it is wrapped (timing.json sets.blanket onLap from 65.6)
function lapBlanketAt(R, mat, t) { const k = mat.k; return JD.blanket("lap", 0, { at: [mat.x + dirE(R) * 0.9 * k, mat.y - 0.75 * k], k, id: "bL" + Math.round(t * 30) }).svg; }

// ================================================================== shot 28  75.00-77.40  A F-CLX (75.00-75.95), B F-LAPW
// his curlInLap in this framing: ONE clock (t - 75.00) across the cut; lap point = Mother's lapHold head point; he starts from the cry hold of 27 (same plan point)
function lapDevil(R, dE, mat, mst, t, extra = {}) {
  const k = mat.k, ft = pxAt(R, GP), x0 = mat.x - (mst.x ?? 0) * k, C = ML[dE].lap(0), head = [x0 + C[0] * k, mat.y - C[1] * k];
  const c = cryAt(R, -dE, T26 + 2.0), yaw = 90 * -dE;   // he faces the way the head points, toward Mother (west)
  const opts = { lap: [head[0], head[1] + 0.3 * k], k, yaw, floorY: mat.y, foot: [ft.x, ft.y], from: { s: c.s, at: c.at }, t0: T26, rim: "cold", ...extra };
  return { s: JD.curlInLap(clamp(t - T28, 0, 3), opts), head, opts };
}
function shot28(t, x) {
  resetIds();
  const A = t < T28B, f = (t - T28) * 30;
  const R = A ? jdRoom("F-CLX", t, { sets: x.TIM.sets, seed: 28 }) : jdRoom("F-LAPW", t, { sets: x.TIM.sets, over: { push: [620, 650] }, p: (t - T28B) / (T29 - T28B), seed: 28 });
  const dE = dirE(R), mC = MC[dE], mL = ML[dE], tcl = Tc(dE, t);
  const mst = A ? mC.at(tcl) : play(tcl, mC, mL), mat = motherAt(R, dE, mst), lower = sm(f / 9);
  const g = girlShoe(R, t, { gp: A ? GP : GP29, jit: 0, dir: dE, target: () => [0.3 * dE * (1 - 0.7 * lower), 5.2 - 1.6 * lower], farOut: T28 + 10 / 30 });   // 28B: beside Mother (as 29), the cut at 75.95 hides the step
  const md = drawMother(R, A ? motherReach(R, dE, t).s.pose : mst.pose, mat, { state: "calm", look: -0.5 });
  const L = lapDevil(R, dE, mat, mst, t), D = JD.draw(L.s, { k: mat.k }, { id: "jd28", keepOut: [{ x: g.face.x, y: g.face.y, r: 0.5 * g.k }] }), fl = JD.floorShadow(L.s, L.s.at, {}).svg;
  // Sol 16: the cloth stays in Mother's hands (the lap roll lifts to his head f 24-48 while his head comes down), and only then folds round the muzzle/skull as a hood
  // (f 36-60, faded in as it slides on, never a panel across her face); in LAPW (f 28 on) it is hers until it lands
  const lift = sm((f - 24) / 24), hoodU = clamp((f - 36) / 24), hoodA = sm((hoodU - 0.25) / 0.5), hp = L.head;
  const lapPos = [mat.x + dE * 0.9 * mat.k, mat.y - 0.75 * mat.k], lp = [lapPos[0] + (hp[0] - lapPos[0]) * lift, lapPos[1] + (hp[1] - 0.1 * mat.k - lapPos[1]) * lift];
  const lapB = f < 48 ? JD.blanket("lap", 0, { at: lp, k: mat.k, id: "bL" + Math.round(t * 30) }).svg : "";
  const hood = hoodU > 0 ? JD.blanket("head", hoodU, { D, id: "bW28", k: mat.k }).svg : "";
  const bl = (f < 24 ? lapBlanketAt(R, mat, t) : `<g opacity="${(1 - hoodA).toFixed(3)}">${lapB}</g>`) + (hoodU > 0 ? `<g opacity="${hoodA.toFixed(3)}">${hood}</g>` : "");
  x.face(g.face.x, g.face.y, 60); const mq = R.cam.project([MP[0], MP[1], 105]); x.face(mq.x, mq.y, 60);
  // layer order by depth: CLX (far -> near) Mother, girl, him; LAPW girl (far), Mother, him
  const people = A ? md.svg + md.rim + g.svg + g.prop + g.rimSvg + (f < 12 ? armOver(R, md, mat, dE, "mo28") : "") : g.svg + g.prop + g.rimSvg + md.svg + md.rim;
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + D.back + people + D.mid + bl + D.front + R.over + R.front + R.tail;
}

// director fix: in F-LAP the girl at GP stood straight behind Mother (her head on Mother's cap, one stacked figure); in 29 she stands
// beside, clear of Mother's head on screen
// ================================================================== shot 29  77.40-81.60  F-LAP STILL
function shot29(t, x) {
  resetIds();
  const u = t - T29, R = jdRoom("F-LAP", t, { sets: x.TIM.sets, over: { push: [1300, 1380], cx: 400 }, p: u / 4.2, seed: 29 });
  const dE = dirE(R), mst = play(Tc(dE, t), MC[dE], ML[dE]), mat0 = motherAt(R, dE, mst), gq = R.cam.project([GP29[0], GP29[1], 118]);
  // ONE shared rocking arc (period 2.4 s): Mother, his head on her lap and the blanket move together (the lap point comes from mat, the blanket from his head)
  const ph = Math.PI * 2 * u / 2.4, rock = Math.sin(ph), mat = { ...mat0, x: mat0.x + dE * 0.045 * mat0.k * rock, y: mat0.y - 0.012 * mat0.k * (1 - Math.cos(2 * ph)) / 2 };
  const md = drawMother(R, mst.pose, mat, { state: "calm", look: -0.2 });
  const g = girlShoe(R, t, { gp: GP29, jit: 0, target: () => [0.1 * dE, 3.6], rot: 2, dir: dE, farOut: -1, nod: 5, expr: { state: "fear", look: 0.5 } });   // director: wary, eyes on him (was calm + smiling)
  const L = lapDevil(R, dE, mat, mst, T28 + 3, { girl: [gq.x, gq.y], dur: 4.2, from: undefined }), s0 = JD.eyeOpen(u, { ...L.opts, girl: [gq.x, gq.y], dur: 4.2 });
  // Sol 11 / 23 + director: the eye stays SHUT (lid 0 = a closed lid line, no ember) to 79.70, opens in 8 f, the gaze goes to the girl by 80.50, then 1.1 s of open eye to the black at 81.60
  const f = u * 30, near = Math.sin(s0.yaw * Math.PI / 180) > 0 ? "R" : "L", toG = Math.sign(gq.x - L.opts.lap[0]) * Math.sign(Math.sin(s0.yaw * Math.PI / 180) || 1);
  const eye = { lid: 0.95 * sm((f - 69) / 8), tilt: 2 + 8 * sm((f - 69) / 8), c: 0.06 * sm((f - 70) / 8), dim: 0, wet: 0, look: -0.08 * toG * sm((f - 80) / 12) };
  const s = { ...s0, st: { ...s0.st, eye, eyeScale: 1.4, ["ear" + near]: ["low", "fwd", sm((f - 72) / 8)] } };
  const D = JD.draw(s, { k: mat.k }, { id: "jd29", keepOut: [{ x: gq.x, y: gq.y, r: 0.5 * g.k }] }), fl = JD.floorShadow(s, s.at, {}).svg;
  const bl = JD.blanket("head", 1, { D, id: "bW29", k: mat.k }).svg;
  x.face(gq.x, gq.y, 70); const mq = R.cam.project([MP[0], MP[1], 105]); x.face(mq.x, mq.y, 70);
  // director fix: the wet hearth's wisps sit at the hearth BEHIND Mother, so R.over (steam) goes before the people (it crossed her face)
  return R.back + R.floor + g.floor + fl + R.mid + R.bedBack + R.cover + R.over + g.svg + g.prop + g.rimSvg + D.back + md.svg + md.rim + D.mid + bl + D.front + R.front + R.tail;
}

export const shots = [{ shot: 26, draw: shot26 }, { shot: 27, draw: shot27 }, { shot: 28, draw: shot28 }, { shot: 29, draw: shot29 }];
void sm; void lapBlanket;
