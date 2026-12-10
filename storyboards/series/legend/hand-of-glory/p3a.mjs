// Hand of Glory, board slice p3a = shots 25, 26, 26b (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P3 R20-R21 + shots 25, 26, 26b; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   25  66.40-68.60  B1 table, DARK: she throws the milk, the flames hiss out, the glove jerks back (girl: held off-frame reach)
//   26  68.60-71.30  B2 chair, DARK moon: A the whole room (z 1.0), B the father's face (z 1.75), his eyes snap open at 70.25
//   26b 71.30-73.40  B2 chair: he stands, mitten on the gun on its pegs (held `point`, D8), pan up to the gun
// Local helpers (lib gaps): probe (head / hand logs), gripOf (R8), homeOf.
import { LK, moodFor, resetIds, camBeats, toScreen, place } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { table } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { armPane } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// R3 people
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const father = makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" });
const G = actor(girl, { dir: -1 }), F = actor(father, { dir: -1 }), F2 = actor(father, { dir: -1 });
const G_REACH = G.reach(30), F_SIT = F.sit(74.60), F_POINT = F2.point(30);

// ---- local helpers
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {   // a dry draw: head centre (screen), logs put back so the gates see every limb once
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const head = globalThis.__HEADLOG.at(-1)?.head; for (const [n, v] of keep) globalThis[n] = v;
  return { head };
}
const gripOf = (P, pose, at, S) => { const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };

const rotPt = (p, c, a) => { const r = a * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
const lay = (C, svg) => `<g transform="translate(540,960) scale(${C.z.toFixed(4)}) translate(${(-C.x).toFixed(2)},${(-C.y).toFixed(2)})">${svg}</g>`;   // the sets' layer(), depth 1
// the chair's gun group (back layer) cut out as a string so a lifted copy can be drawn over it (lib gap: chair has no gun-lift option)
function takeGun(back) {
  const key = '<g transform="translate(100,496) scale(1,1.2)">', i = back.indexOf(key);
  if (i < 0) return { back, gun: "" };
  let d = 0, j = i; const re = /<g[ >]|<\/g>/g; re.lastIndex = i;
  for (let m; (m = re.exec(back)); ) { if (m[0] === "</g>") { if (--d === 0) { j = m.index + 4; break; } } else d++; }
  return { back: back.slice(0, i) + back.slice(j), gun: back.slice(i, j) };
}

// ------------------------------------------------------------------------------------------------ shot 25
const JUG_DIR = -1;   // director item 3: the tongue runs from the mouth back over the Hand (the jug lies on its right base edge, mouth right of the flames)
const K_GIRL = 330;   // girl screen k (head heights in px) in 25: big enough that her head is off frame right (R9)
function draw25(t, x) {
  LK.mood(moodFor("25").th);
  const C = camBeats(t, [[66.40, { z: 1.4, x: 520, y: 1380 }], [68.60, { z: 1.5, x: 520, y: 1400 }]]);
  const d = E((t - 66.75) / 0.27), S0 = table(C, { t }), pv = [S0.A.jug[0] + 6.2 * S0.A.s, S0.A.jug[1]], ang = 100 * E((t - 66.55) / 0.2);
  resetIds(); stockReset();
  const S = table(C, { t, fire: 0.15, hand: 1 - d, blaze: 0.7 * (1 - d), dark: d, crack: 1, handAt: S0.A.contact,
    mug: { fill: 1, angle: -100, spill: 1, dir: -1 },   // continuity: the mug stays tipped as 24b leaves it (p2e)
    jug: { angle: ang, pivot: pv, spill: E((t - 66.70) / 0.3), dir: JUG_DIR } });
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: t < 66.75 ? "blaze" : "hissOut", st: Math.max(0, t - 66.75), dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg25" });
  // the gloved arm in the crack: reach 1 -> 0.2 over 66.80-67.10, gone after 67.10
  let arm = "";
  if (t < 67.10) {
    const cr = S.A.crack, cc = toScreen(C, [cr.reduce((a, p) => a + p[0], 0) / cr.length, cr.reduce((a, p) => a + p[1], 0) / cr.length]);
    const to = toScreen(C, S.A.arm.to), vx = to[0] - cc[0], vy = to[1] - cc[1], ang = Math.atan2(-vx, vy) * 180 / Math.PI;   // glove tip (3.1 hh at reach 1) lands on the Hand's end of A.arm
    arm = armPane(cc[0], cc[1], Math.hypot(vx, vy) / 3.1, true, { reach: lerp(1, 0.2, E((t - 66.80) / 0.30)), dir: 1, ang });
  }
  // girl: held off-frame reach (tc 1.2 fixed), far arm R, mitten on the upright jug handle
  const gs = play(1.2, G_REACH), tp = { ...gs.pose, expr: { state: "calm" } };
  tp.hands = { ...tp.hands, R: { ...(tp.hands?.R ?? {}), pose: "grip" } };
  const jh = toScreen(C, rotPt(S.A.jugHandle, pv, 100 * E((Math.min(t, 66.64) - 66.55) / 0.2))),   // her mitten rides the handle while the jug tips, lets go at 66.64
     at0 = { x: 0, y: 0, k: K_GIRL, yaw: gs.yaw, on: "floor" }, g0 = gripOf(girl, tp, at0, "R");
  const gAt = { ...at0, x: jh[0] - g0[0], y: jh[1] - g0[1] };
  const gFig = drawStock(girl, tp, gAt);
  logSurface({ id: "floor", a: [0, gAt.y], b: [1080, gAt.y] });
  // Sol 17: a short milk stream from the jug MOUTH down onto the burning fingers (66.60-66.85), before the tongue spreads
  let stream = "";
  const sa = E((t - 66.60) / 0.05) * (1 - E((t - 66.78) / 0.07));
  if (sa > 0.02) {
    const m = toScreen(C, rotPt([S0.A.jug[0] - 0.5 * S0.A.s, S0.A.jug[1] - 22 * S0.A.s], pv, ang)), tg = H.flameRow, w = 15 * C.z * sa, ctl = [lerp(m[0], tg[0], 0.85), m[1]];
    const dd = `M${m[0].toFixed(1)},${m[1].toFixed(1)}Q${ctl[0].toFixed(1)},${ctl[1].toFixed(1)} ${tg[0].toFixed(1)},${tg[1].toFixed(1)}`;
    stream = `<path d="${dd}" fill="none" stroke="#15152B" stroke-width="${(w + 6).toFixed(1)}" stroke-linecap="round" opacity=".8"/><path d="${dd}" fill="none" stroke="${LK.M.milk}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>`
      + `<ellipse cx="${tg[0].toFixed(1)}" cy="${(tg[1] + 6).toFixed(1)}" rx="${(34 * C.z * sa).toFixed(1)}" ry="${(12 * C.z * sa).toFixed(1)}" fill="${LK.M.milk}" stroke="#15152B" stroke-width="3"/>`;
  }
  return S.back + S.mid + arm + gFig + S.front + H.light + H.back + H.front + stream + S.light + LK.grade() + LK.vignette() + LK.grain(25);
}

// ------------------------------------------------------------------------------------------------ shot 26
const KH = 183;
function father26(t, S, C) {   // R7 asleep -> the snap at 70.25 (DESIGN 3.2)
  const s = play(t + 1.65, F_SIT), sw = F.seatW(), seat = S.A.seat, floorHome = [seat[0] - sw[0] * KH, seat[1] + sw[1] * KH];
  const at = { ...place(C, floorHome, 1, KH), yaw: s.yaw, on: "floor" }, p = s.pose, u = t - 70.25;
  if (t < 70.25) { p.head = { ...p.head, nod: 20 * (p.cloth?.sit ?? 1) }; p.expr = { state: "calm", blink: 1, talk: 0.12 }; }
  else {
    p.head = { ...p.head, nod: u < 0.17 ? lerp(20, -7.6, E(u / 0.17)) : lerp(-7.6, -4, E((u - 0.17) / 0.13)) };
    p.expr = { state: "calm", blink: lerp(1, 0.3, E(u / 0.067)), talk: 0, look: -0.35 * E((t - 70.80) / 0.25) };   // lids open to 0.7 (full open parks the iris under the lid = rolled up, Sol 7); pupils centred, then a small look toward the gun (screen left)
    p.tail = 14 * Math.sin(u * 12.6) * Math.exp(-u / 0.35);   // tassel swing: a damped swing (slot pose.tail, deg)
  }
  return { at, p, logFloor: () => logSurface({ id: "floor", a: [0, toScreen(C, [0, S.A.floor])[1]], b: [1080, toScreen(C, [0, S.A.floor])[1]] }) };
}
function draw26(t, x) {
  LK.mood(moodFor("26").th);
  const C = t < 69.90 ? camBeats(t, [[68.60, { z: 1.0 }]]) : camBeats(t, [[69.90, { z: 1.75, x: 520, y: 820 }], [71.30, { z: 1.8, x: 520, y: 820 }]]);
  resetIds(); stockReset();
  const S = HOUSE.chair(LK, C, { light: { dark: 1 } });
  const f = father26(t, S, C); f.logFloor();
  const h = probe(father, f.p, f.at).head; x.face(h[0], h[1], 60);
  return S.back + S.mid + drawStock(father, f.p, f.at) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(26);
}

// ------------------------------------------------------------------------------------------------ shot 26b
const GUN_GRIP = [900, 478];   // mitten on the fore-end (home px; fore-end x 790-1005, y 467-540 at rest, 407-480 lifted); body placed ONCE in home px so his feet are planted
const GUN_LIFT = 60;           // Sol 18: the gun clears both pegs (fork tips y 514) by 73.00
function draw26b(t, x) {
  LK.mood(moodFor("26b").th);
  const DY = -150;   // the scene sits 150 px lower on screen (camera y - 150 / z)
  // wider framing (Sol 8): holds his full head and the mitten; x follows the body, now at the fore-end
  const C = camBeats(t, [[71.30, { z: 1.0, x: 1000, y: 900 + DY }], [71.60, { z: 1.0, x: 1000, y: 900 + DY }], [72.60, { z: 1.3, x: 1163, y: 760 + DY / 1.3 }], [73.40, { z: 1.32, x: 1163, y: 760 + DY / 1.32 }]]);
  resetIds(); stockReset();
  const S0 = HOUSE.chair(LK, C, { light: { dark: 1 } }), { back, gun } = takeGun(S0.back), S = { ...S0, back };
  const sw = F.seatW(), seat = S.A.seat, floorHome = [seat[0] - sw[0] * KH, seat[1] + sw[1] * KH];
  const s = play(1.2, F_POINT), p = s.pose;
  p.head = { ...p.head, nod: -4 };
  p.expr = { state: "stern" };
  p.hands = { ...p.hands, R: { ...(p.hands?.R ?? {}), pose: "grip" } };
  // fix 1 + gate: the stand-spot is solved ONCE at a fixed camera (home px), then placed per frame: he stands still, feet planted
  const C0 = { z: 1, x: 540, y: 960 }, a0 = { ...place(C0, floorHome, 1, KH), yaw: s.yaw, on: "floor" }, g0 = gripOf(father, p, a0, "R");
  const body = [floorHome[0] + GUN_GRIP[0] - g0[0], floorHome[1] + GUN_GRIP[1] - g0[1]], at = { ...place(C, body, 1, KH), yaw: s.yaw, on: "floor" };
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const h = probe(father, p, at).head; x.face(h[0], h[1], 60);
  const lift = GUN_LIFT * E((t - 72.55) / 0.45), gunSvg = gun ? lay(C, `<g transform="translate(0,${(-lift).toFixed(1)})">${gun}</g>`) : "";
  return S.back + S.mid + gunSvg + drawStock(father, p, at) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(26);
}

export const shots = [{ shot: 25, draw: draw25 }, { shot: 26, draw: draw26 }, { shot: "26b", draw: draw26b }];
export { gripOf, probe };
