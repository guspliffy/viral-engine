// Kuchisake-onna, board slice p2c = shots 19-21 (SHOT-SPEC-P2.md lines 136-196 + SHOT-SPEC-P1 rules; builder 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   19 home H-PHONE (KH, view VH19): grandma in profile at the phone, receiver at her far ear: "The candy I gave you. Throw it. All ten!".
//   20 box P-GLASS (KB): she presses her slit grin on the W pane, breath fogs it: "Am I pretty?" (face 4 on the voice), shears up, SNIP on the glass.
//   21 box P-THROW (KB): the girl cracks the door, reach + the bag + 9 candies fly; the woman at the W pane snaps her head toward the candies at 45.35.
// Frame order: home  S.back -> receiver prop -> grandma -> S.mid -> S.front -> S.light -> grade;
//              box   S.back -> woman beyond (21) -> S.mid -> girl inside (21) -> S.glass -> woman outside (20) -> candies/bag -> S.front -> S.light -> grade.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KB from "../../../../tools/svg2d/lib/legend-kuchi-box.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const gran = preset("granny-kappogi", { owner: "gran" });
const girlL = preset("girl-school", { owner: "girl", cheek: "left" });   // same girl as p2b (shots 16-18)
const her = KC.kuchi();
const GRAN = actor(gran, { dir: -1 });
const GIRL = actor(girlL, { dir: -1 });
const GR_STAND = GRAN.stand(3), G_STAND = GIRL.stand(0.6), G_REACH = GIRL.reach(2.6);

let LCACHE = null;
const lightOf = (x) => (LCACHE ??= KW.light(x.T));
// logs of a throw-away draw (head + hands per owner); every limb log is switched off so the real draw is the only one logged
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__FOOTLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG"];
function probe(fn) {
  const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { if (globalThis[g] !== undefined) globalThis[g] = null; });
  globalThis.__HEADLOG = []; globalThis.__HANDLOG = [];
  try { fn(); return { heads: globalThis.__HEADLOG, hands: globalThis.__HANDLOG }; }
  finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}
const wrap = (S, t) => S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
function begin(n, t, x) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); return th;
}

// ------------------------------------------------------------------------------------------------ shot 19
// VH19 replaces the H-PHONE placeholder (spec: her head 666,884, k ~326; the phone is off frame left)
const VH19 = { C: [7760, 4570, 128], yaw: 97.8, pitch: 1.5, F: 1437, cx: 540, cy: 960 };
function draw19(t, x) {
  const th = begin(19, t, x), L = lightOf(x);
  void L;
  const S = KH.home(null, t, { view: VH19, threat: -0.3, pendant: 1, bar: 0 });
  const A = S.at.grandPhone, k = A.khh, tk = x.talk("L14", t);
  const g = play(t - x.t0 + 0.4, GR_STAND);
  const nod = 6 * Math.sin(Math.PI * clamp((t - 40.55) / 0.30));   // one slow nod on "Throw it"
  const pose = { ...g.pose, head: { ...(g.pose.head ?? {}), nod: (g.pose.head?.nod ?? 0) + nod },
    expr: tk > 0.03 ? { state: "talk", talk: tk, look: 0 } : { state: "calm", look: 0 } };   // mouth set hard between the words
  // the stock profile leans her head ~0.34 hh toward the phone: move the feet so the head centre lands on the spec head px (666, 884)
  const at0 = { x: A.x, y: A.y, k, yaw: -90, on: "floor" }, h0 = probe(() => drawLayered(gran, pose, at0)).heads.find((h) => h.owner === "gran")?.head;
  const at = h0 ? { ...at0, x: A.x + (666 - h0[0]), y: A.y + (884 - h0[1]) } : at0;
  const pr = probe(() => drawLayered(gran, pose, at)), hd = pr.heads.find((h) => h.owner === "gran")?.head;
  // black phone: the receiver at her FAR (right) ear, drawn UNDER her so the handset lies behind her head and no hand shows; the cord runs off frame left to the phone
  const P = S.at.phone, cm = P.kcm;
  let phone = "";
  if (hd) {
    const ex = hd[0] + 0.22 * k, ey = hd[1] - 0.10 * k;
    phone = KP.prop("blackPhone", P.x, P.y, cm, { receiver: "ear", ear: [(ex - P.x) / cm, (ey - P.y) / cm], earAng: -80, pencil: "hang" }, t);
  }
  const svg = S.back + phone + drawLayered(gran, pose, at);
  if (hd) x.face(hd[0], hd[1], 0.5 * k);
  return svg + S.mid + S.front + wrap(S, t);
}

// ------------------------------------------------------------------------------------------------ shot 20
function draw20(t, x) {
  const th = begin(20, t, x), L = lightOf(x);
  const tk = x.talk("L15", t);
  const fog = clamp(0.2 + 0.8 * ease((t - 42.40) / 1.0) + 0.15 * tk);
  const view = KW.view("P-GLASS", { F: 1750, cy: 1325 });
  const S = KB.box(null, t, { view, threat: th, light: L, press: "W", fog, fogFace: "W" });
  const u = t - x.t0;
  const s = KC.stand(her, u, { yaw: 0, carry: "up" });
  // she presses in: head centre (543,860) at k 440 -> (543,900) at k 515 over 42.14 -> 42.40
  const e = ease((t - 42.14) / (42.40 - 42.14)), k = lerp(440, 515, e), hc = [543, lerp(860, 900, e)];
  const open = KC.snip(t - 43.55);
  const st = { ...s.st, face: 3 + clamp(1.4 * tk), mask: 1, blink: 0, shears: s.st.shears ? { ...s.st.shears, open } : { hand: "R", open, dir: -90 } };
  const at = KC.atForHead(her, s.pose, { k, yaw: s.yaw, on: "floor" }, hc);
  const woman = KC.draw(her, s.pose, at, st);
  const wh = KC.last.head;
  x.face(wh[0], wh[1], 0.4 * k);
  return S.back + S.mid + S.glass + woman + S.front + wrap(S, t);
}

// ------------------------------------------------------------------------------------------------ shot 21
const THROW = 45.10, TURN = 45.35, ORIGIN = [7930, -240];
function draw21(t, x) {
  const th = begin(21, t, x), L = lightOf(x);
  const door = 0.25 * ease((t - 44.30) / (44.60 - 44.30));
  const S = KB.box(null, t, { view: "P-THROW", door, light: L, threat: th });
  // woman BEYOND the box at the W pane: head snaps from the girl to the candies at 45.35 in 4 f (yaw 0 -> -90, the hair lags)
  const wk = S.k(7880, -320), wp = S.cam.project([7880, -320, 0]), u = t - x.t0;
  const sn = clamp((t - TURN) / (4 / 30)), yaw = -90 * sn;
  const s = KC.stand(her, u, { yaw: 0, carry: "up" });
  const lag = 0.3 * (1 - clamp((t - TURN - 4 / 30) / 0.25)) * (t >= TURN ? 1 : 0);
  const st = { ...s.st, face: 3, mask: 1, lag: [lag, 0.1 * lag], shears: s.st.shears ? { ...s.st.shears, open: 55 } : { hand: "R", open: 55, dir: -90 } };
  const woman = KC.draw(her, s.pose, { x: wp.x, y: wp.y, k: wk, yaw, on: "floor" }, st);
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * wk);
  // girl inside: stand, then the reach from 44.60 (arm out through the crack)
  const gi = S.at.girlInside, g = play(t - 44.00, G_STAND, G_REACH), kg = gi.khh;
  const pose = { ...g.pose, expr: "fear" };
  const gat = { x: gi.x, y: gi.y, k: kg, yaw: g.yaw, on: "floor" };
  const pr = probe(() => drawLayered(girlL, pose, gat)), hd = pr.heads.find((h) => h.owner === "girl")?.head;
  const girl = drawLayered(girlL, pose, gat);
  // the bag: strap (head + 1.05 hh, as p1a) -> the reach hand at 44.70 -> empty in that hand after 45.10
  let bag = "";
  const kp = kg / 25.5;
  const hands = pr.hands.filter((h) => String(h.owner).startsWith("girl") && h.grip);
  const far = hd && hands.length ? hands.reduce((a, b) => (Math.abs(b.grip[0] - hd[0]) > Math.abs(a.grip[0] - hd[0]) ? b : a)) : null;
  if (t < 44.70 || !far) bag = hd ? KP.prop("candyBag", hd[0] - 0.10 * kg, hd[1] + 1.05 * kg, kp, { state: "strap", n: 9 }, t) : "";
  else bag = KP.prop("candyBag", far.grip[0], far.grip[1] - 1.5 * kp, kp, { state: t >= THROW ? "empty" : "hand", n: t >= THROW ? 0 : 9 }, t);
  // the nine candies: flight from the door crack, all leaving at 45.10 (a .03 s stagger); one scatter call per candy so the lib's .15 s stagger does not apply
  let candies = "";
  if (t >= THROW) {
    // the lib scatters round the origin at random angles and lands inside r 250: here the flight is re-aimed at the lens (offset x 2.9, every candy on the bearing to the camera, +-0.14 x
    // the way across) so most fly toward and past it, dropping out below the frame, the short ones land on the street; culled nearer than 60 cm or wider than 40 px
    const C = S.cam.C, bear = Math.atan2(C[1] - ORIGIN[1], C[0] - ORIGIN[0]), ux = Math.cos(bear), uy = Math.sin(bear);
    const proj = (X, Y, h) => {
      const dx = X - ORIGIN[0], dy = Y - ORIGIN[1], a = Math.atan2(dy, dx), r = Math.hypot(dx, dy) * 2.9, lat = (a / Math.PI) * 0.14 * r;
      const P = [ORIGIN[0] + ux * r - uy * lat, ORIGIN[1] + uy * r + ux * lat, h], d = S.cam.depth(P);
      if (d < 60) return { x: -400, y: -400, k: 0.01 };
      const q = S.cam.project(P); return q.s * 2.2 > 40 ? { x: -400, y: -400, k: 0.01 } : { x: q.x, y: q.y, k: q.s };
    };
    for (let i = 0; i < 9; i++) {
      const picked = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((j) => j !== i);
      candies += KP.prop("candyScatter", 0, 0, 1, { origin: ORIGIN, proj, wet: 0, lit: 0.4, picked, t0: -i * 0.12, seed: 3 }, t - THROW);
    }
  }
  if (hd) x.face(hd[0], hd[1], 0.5 * kg);
  return S.back + woman + S.mid + girl + bag + S.glass + candies + S.front + wrap(S, t);
}

export const shots = [{ shot: 19, draw: draw19 }, { shot: 20, draw: draw20 }, { shot: 21, draw: draw21 }];
