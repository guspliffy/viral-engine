// Hand of Glory, board slice p2d = shots 19, 20, 20b, 21 (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P2 R17-R19 + shots 19-21; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   19  50.50-51.90  B2 stairsSide: her big shadow runs up the stair wall (no figure, D14)
//   20  51.90-55.60  B2 chair: A she shakes the sleeping father (held reach), B his face, her held reach partly in frame right
//   20b 55.60-56.80  B2 stairsSide: the pale trapezoid climbs the wall, 5 baluster shadows (no people)
//   21  56.80-58.20  A stairsSide: the shadow runs down; B B1 table: the Hand burns, five gang busts rise at both casements
// Local helpers (lib gaps): probe (head log), gripOf (R8), homeOf (R2), stairs (the shared 19 / 21A shadow call).
import { LK, moodFor, resetIds, camBeats, toScreen, place, table } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { gang } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];

// R3 people (one makeStock each)
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const father = makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" });
const F = actor(father, { dir: -1 }), FSIT = F.sit(74.60);            // R7: tc = t + 1.65
const G3 = actor(girl, { dir: -1 }), GREACH = G3.reach(30), G_TC = 0.7; // shot 20: held reach at its peak, tc fixed (R4b / R18)

const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {   // a dry draw: head centre (screen); logs put back so the gates see every limb once
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const head = globalThis.__HEADLOG.at(-1)?.head; for (const [n, v] of keep) globalThis[n] = v;
  return { head };
}
const gripOf = (P, pose, at, S) => { const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };

// ---- the shared flight run (19 up, 21A down): sx given, sy = feet on the treads + run bob, C follows
// FIX-1 (Sol 19): the camera pans SLOWER than she runs (cx = camera's own flight x), so the shadow travels across the wall in scene
// coordinates and up / down the incline instead of sitting still on screen.
const stairY = (sx) => 1700 - 105 * (Math.floor((sx + 100) / 140) + 1);
const stairs = (t, t0, sx, cx, th) => {
  const sy = stairY(sx) - 12 * Math.abs(Math.sin(2 * Math.PI * (t - t0) / 0.37));
  const C = { z: 1.0, x: cx + 100, y: stairY(cx) - 500 };
  LK.mood(th); resetIds();
  const S = HOUSE.stairsSide(LK, C, { light: { hand: 1 }, shadow: { x: sx, y: sy, h: 1100 } });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(19);
};
const RUN_DN = (1300 - 300) / 1.9;   // down-run speed (px/s), one continuous run from 20b (55.60) through 21A (57.50)
const sxDown = (t) => 1300 - RUN_DN * (t - 55.60);

// ------------------------------------------------------------------------------------------------ shot 19
function draw19(t, x) {
  const sx = lerp(200, 1300, clamp((t - 50.50) / 1.20));   // linear 50.50-51.70, then she stays at the top
  return stairs(t, 50.50, sx, lerp(500, 1100, clamp((t - 50.50) / 1.40)), moodFor("19").th);
}

// ------------------------------------------------------------------------------------------------ shot 20
// director fix 10 Dec: camera panned to x 780, z <= 1.45 so both heads sit inside x 120-960 and her k <= 300
// girl's floor x (home px), solved once: her reach mitten (far arm "R", dir -1) lands on his near shoulder
const KG = 207, FLOOR_Y = 1640, C0 = { z: 1, x: 540, y: 960 };
let GX = null, GY = null;
function girlSolved(A) {
  if (GX != null) return;
  const s = play(G_TC, GREACH), pose = { ...s.pose, expr: "wide" };
  const tgt = [A.head[0] + 0.6 * 183, A.head[1] + 0.85 * 183];   // FIX-1 (Sol 10): his OUTER shoulder cap, clear of the beard
  const at = { ...place(C0, [540, FLOOR_Y], 1, KG), yaw: s.yaw, on: "floor" };
  const g = gripOf(girl, pose, at, "R");
  GX = 540 + (tgt[0] - g[0]); GY = FLOOR_Y + (tgt[1] - g[1]);   // y solved too: spec floor 1640 puts the mitten 22 px high (CHECK +-10); feet stay off frame
}
function draw20(t, x) {
  const th = moodFor("20").th, inA = t < 53.70;
  LK.mood(th);
  const C = inA ? camBeats(t, [[51.90, { z: 1.38, x: 780, y: 740 }], [53.70, { z: 1.42, x: 780, y: 740 }]])
                : camBeats(t, [[53.70, { z: 1.42, x: 780, y: 740 }], [55.60, { z: 1.45, x: 780, y: 740 }]]);
  resetIds(); stockReset();
  const S = HOUSE.chair(LK, C, { light: { spread: 1 } }), A = S.A;
  girlSolved(A);
  // father asleep (R5, R7) + the roll (head tilt) + the tassel swing (pose.tail follows the roll 0.1 s late, x 1.4)
  const kh = A.kMan, sw = F.seatW(), floorHome = [A.seat[0] - sw[0] * kh, A.seat[1] + sw[1] * kh];
  const fs = play(t + 1.65, FSIT), sit = fs.pose.cloth?.sit ?? 1;
  const tiltAt = (tt) => (tt < 53.70 ? (tt >= 52.00 ? 10 * Math.sin(2 * Math.PI * 3 * (tt - 52.00)) : 0)
                                      : 8 * Math.sin(2 * Math.PI * 2.5 * (tt - 53.70)) * (1 - E((tt - 53.70) / 1.6)));
  const tilt = tiltAt(t);
  const fpose = { ...fs.pose, head: { ...(fs.pose.head ?? {}), nod: 20 * sit, tilt }, tail: 1.4 * tiltAt(t - 0.10), expr: { state: "calm", blink: 1, talk: 0 } };   // FIX-1 (Sol 6): no sleeping O
  const fat = { ...place(C, floorHome, 1, kh), yaw: fs.yaw, on: "floor" };
  logSurface({ id: "floor", a: [0, fat.y], b: [1080, fat.y] });
  const fh = probe(father, fpose, fat).head; x.face(fh[0], fh[1], 60);
  // girl held right of the chair: reach at tc 1.2 fixed, floor y 1640 (feet off frame), shake glide in A 52.00-53.60
  const gs = play(G_TC, GREACH);
  const face = inA && x.talk("L18", t) >= 0.15 ? "shout" : { state: "stern" };   // shout shape only while L18 is spoken, then a closed tense mouth (FIX-1, Sol 5)
  const gp = { ...gs.pose, expr: face };
  const shake = inA && t >= 52.00 && t <= 53.60 ? 6 * Math.sin(2 * Math.PI * 5 * (t - 52.00)) : 0;
  const gat0 = place(C, [GX, GY], 1, KG), gat = { ...gat0, x: gat0.x + shake, yaw: gs.yaw, on: "floor" };
  const gh = probe(girl, gp, gat).head; x.face(gh[0], gh[1], 50);
  return S.back + S.mid + drawStock(father, fpose, fat) + drawStock(girl, gp, gat) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(20);
}

// ------------------------------------------------------------------------------------------------ shot 20b
function draw20b(t, x) {
  LK.mood(moodFor("20b").th); resetIds();
  const C = camBeats(t, [[55.60, { z: 1.2, x: 1100, y: 900 }], [56.80, { z: 1.25, x: 1100, y: 860 }]]);
  const sx = sxDown(t), sy = stairY(sx) - 12 * Math.abs(Math.sin(2 * Math.PI * (t - 55.60) / 0.37));   // her shadow runs DOWN the wall through the beat
  const S = HOUSE.stairsSide(LK, C, { light: { spread: E((t - 55.60) / 1.2) }, shadow: { x: sx, y: sy, h: 1100 } });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(20);
}

// ------------------------------------------------------------------------------------------------ shot 21
function draw21A(t, x) {
  const sx = sxDown(t);   // down, continuing 20b's run: 1300 at 55.60 -> 300 at 57.50
  return stairs(t, 56.80, sx, lerp(800, 650, clamp((t - 56.80) / 0.70)), moodFor("21").th);
}
function draw21B(t, x) {
  LK.mood(moodFor("21").th);
  const C = { z: 0.85, x: 540, y: 960 };
  const S0 = table(C, { t });
  resetIds(); stockReset();
  const S = table(C, { t, fire: 0.35, hand: 1, handAt: S0.A.contact, window: "moon", moon: true });
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: "lit4", dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg21" });
  // gang busts (B3 gang "win"), clipped to the glass boxes: ids 1, 4 at casement A, ids 2, 3, 5 at casement B, spaced evenly
  const k = 120, busts = [[S.A.winA.glass, [1, 4]], [S.A.winB.glass, [2, 3, 5]]].map(([gl, ids]) => {
    const p0 = toScreen(C, [gl[0], gl[1]]), p1 = toScreen(C, [gl[2], gl[3]]), cid = "gw21_" + ids[0];
    const items = ids.map((id, j) => {
      const t0 = 57.60 + (4 / 30) * (id - 1), r = E((t - t0) / (10 / 30));
      if (r <= 0) return "";
      const bx = lerp(p0[0], p1[0], (j + 0.5) / ids.length), by = p1[1] + 0.2 * k;
      const y = by + (1 - r) * 1.9 * k + (r >= 1 ? 0.02 * k * Math.sin(2 * Math.PI * (t - t0) / 1.2 + id) : 0);
      return gang(id, "win", bx, y, k, true);
    }).join("");
    return `<clipPath id="${cid}"><rect x="${p0[0]}" y="${p0[1]}" width="${p1[0] - p0[0]}" height="${p1[1] - p0[1]}"/></clipPath><g clip-path="url(#${cid})">${items}</g>`;
  }).join("");
  return S.back + S.mid + busts + H.light + H.back + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(21);
}
const draw21 = (t, x) => (t < 57.50 ? draw21A(t, x) : draw21B(t, x));

export const shots = [{ shot: 19, draw: draw19 }, { shot: 20, draw: draw20 }, { shot: "20b", draw: draw20b }, { shot: 21, draw: draw21 }];
