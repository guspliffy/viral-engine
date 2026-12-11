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
const GR_STAND = GRAN.stand(3), G_STAND = GIRL.stand(0.1), G_REACH = GIRL.reach(2.6);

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
  const S = KH.home(null, t, { view: VH19, threat: -0.3, pendant: 1, bar: 0, receiver: "off" });   // handset lifted: empty cradle + the cord end at S.at.phoneCord
  const A = S.at.grandPhone, k = A.khh, tk = x.talk("L14", t), cm = k / 25.5;
  const g = play(t - x.t0 + 0.4, GR_STAND);
  const nod = 6 * Math.sin(Math.PI * clamp((t - 40.55) / 0.30));   // one slow nod on "Throw it"
  const pose = { ...g.pose, head: { ...(g.pose.head ?? {}), nod: (g.pose.head?.nod ?? 0) + nod }, fold: { [FOLD]: true },   // the stock fold layout: near hand up on the jaw corner, holding the handset
    expr: tk > 0.03 ? { state: "talk", talk: tk, look: 0 } : { state: "calm", look: 0 } };   // mouth set hard between the words
  // the stock profile leans her head ~0.34 hh toward the phone: move the feet so the head centre lands on the spec head px (666, 884)
  const at0 = { x: A.x, y: A.y, k, yaw: -90, on: "floor" }, h0 = probe(() => drawLayered(gran, pose, at0)).heads.find((h) => h.owner === "gran")?.head;
  const at = h0 ? { ...at0, x: A.x + (666 - h0[0]), y: A.y + (884 - h0[1]) } : at0;
  const pr = probe(() => drawLayered(gran, pose, at)), hd = pr.heads.find((h) => h.owner === "gran")?.head;
  const hand = pr.hands.find((h) => h.owner === "gran." + FOLD);
  let svg = S.back + drawLayered(gran, pose, at);
  if (hand && hd) {
    // a black handset in her raised hand at her ear (mouthpiece toward her chin), the cord down to the phone's cord end; the hand is redrawn over the handset (clip round the hand)
    const hx = (hand.wrist[0] + hand.tip[0]) / 2, hy = (hand.wrist[1] + hand.tip[1]) / 2, C = S.at.phoneCord;
    svg += handsetBlack(hx - 0.07 * k, hy + 0.05 * k, 86, cm, C.x, C.y);
    const cid = "p2cHand" + Math.round(t * 30);
    svg += `<clipPath id="${cid}"><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(0.17 * k).toFixed(1)}"/></clipPath><g clip-path="url(#${cid})">${drawLayered(gran, pose, at)}</g>`;
  }
  if (hd) x.face(hd[0], hd[1], 0.5 * k);
  return svg + S.mid + S.front + wrap(S, t);
}
const FOLD = "R";   // near arm in the profile facing screen left

// a black handset (grip 18 x 3.2 cm, two cups) centred on the hand, `ang` deg from screen right (the mouthpiece end lower), with the curly cord from the lower cup to the free cord end (cx, cy px)
function handsetBlack(hx, hy, ang, cm, cx, cy) {
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [hx + (u * ca - v * sa) * cm, hy + (u * sa + v * ca) * cm];
  const bl = LK.mix(LK.M.board, LK.INK, 0.55), hi = LK.mix(bl, LK.M.plaster, 0.22), pd = (pts) => "M" + pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L") + "Z";
  const oval = (u0, rx, ry) => Array.from({ length: 16 }, (_, i) => { const q = i / 16 * Math.PI * 2; return P(u0 + Math.cos(q) * rx, Math.sin(q) * ry); });
  const ink = `stroke="${LK.INK}" stroke-width="${Math.max(2, 0.3 * cm).toFixed(1)}" stroke-linejoin="round"`;
  const lo = P(7, 0);   // the lower (mouthpiece) cup; u runs toward the chin
  let svg = "";
  const m = P(9, 0), pts = [];
  for (let i = 0; i <= 60; i++) { const q = i / 60, bx = lo[0] + (cx - lo[0]) * q, by = lo[1] + (cy - lo[1]) * q + Math.sin(q * Math.PI) * 120, ph = i * 0.9; pts.push([bx + Math.cos(ph) * 0.9 * cm, by + Math.sin(ph) * 1.4 * cm]); }
  void m;
  svg += `<path d="M${pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L")}" fill="none" stroke="${LK.INK}" stroke-width="${Math.max(3, 0.7 * cm).toFixed(1)}" stroke-linecap="round"/><path d="M${pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L")}" fill="none" stroke="${hi}" stroke-width="${Math.max(1.5, 0.3 * cm).toFixed(1)}" stroke-linecap="round"/>`;
  svg += `<path d="${pd([[-7, -1.8], [7, -1.8], [7, 1.8], [-7, 1.8]].map(([u, v]) => P(u, v)))}" fill="${bl}" ${ink}/>`;
  for (const u0 of [-7, 7]) svg += `<path d="${pd(oval(u0, 4.6, 3.4))}" fill="${bl}" ${ink}/><path d="${pd(oval(u0, 3.0, 2.0))}" fill="${hi}" opacity=".6"/>`;
  return svg;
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
  const e = clamp((t - 42.14) / (42.40 - 42.14)), k = lerp(440, 515, e), hc = [543, lerp(860, 900, e)];
  const open = KC.snip(t - 43.55);
  const st = { ...s.st, face: 3 + clamp(1.4 * tk), mask: 1, blink: 0, shears: s.st.shears ? { ...s.st.shears, open } : { hand: "R", open, dir: -90 } };
  const at = KC.atForHead(her, s.pose, { k, yaw: s.yaw, on: "floor" }, hc);
  const woman = KC.draw(her, s.pose, at, st);
  const wh = KC.last.head, hands = KC.last.hands;
  x.face(wh[0], wh[1], 0.4 * k);
  // Sol 18: a narrow reflection of the tube drawn OVER her cheek and the glove (the pane is between her and the lens)
  const band = (cx, cy, w, h) => `<path d="M${(cx - w / 2 + 0.10 * h).toFixed(1)},${(cy - h / 2).toFixed(1)}L${(cx + w / 2 + 0.10 * h).toFixed(1)},${(cy - h / 2).toFixed(1)}L${(cx + w / 2 - 0.10 * h).toFixed(1)},${(cy + h / 2).toFixed(1)}L${(cx - w / 2 - 0.10 * h).toFixed(1)},${(cy + h / 2).toFixed(1)}Z" fill="${LK.E.tubePool}" opacity=".22" style="mix-blend-mode:screen"/>`;
  let refl = band(wh[0] + 0.19 * k, wh[1] + 0.12 * k, 0.07 * k, 0.8 * k);
  for (const H of [hands?.L, hands?.R]) if (H?.grip && H.grip[0] > -50 && H.grip[0] < 1130) refl += band(H.grip[0], H.grip[1], 0.08 * k, 0.5 * k);
  return S.back + S.mid + S.glass + woman + refl + S.front + wrap(S, t);
}

// ------------------------------------------------------------------------------------------------ shot 21
const THROW = 45.10, TURN = 45.35, ORIGIN = [7930, -240];
function draw21(t, x) {
  const th = begin(21, t, x), L = lightOf(x);
  const door = 0.25 * ease((t - 44.30) / (44.60 - 44.30));
  const S = KB.box(null, t, { view: "P-THROW", door, light: L, threat: th });
  // woman BEYOND the box at the W pane: head snaps from the girl to the candies at 45.35 in 4 f (yaw 0 -> -90, the hair lags)
  const wk = S.k(7880, -320) * 1.2, wp = S.cam.project([7880, -320, 0]), u = t - x.t0;
  const sn = clamp((t - TURN) / (4 / 30)), yaw = -90 * sn;
  const s = KC.stand(her, u, { yaw: 0, carry: "up" });
  const lag = 0.3 * (1 - clamp((t - TURN - 4 / 30) / 0.25)) * (t >= TURN ? 1 : 0);
  const st = { ...s.st, face: 3, mask: 1, lag: [lag, 0.1 * lag], shears: s.st.shears ? { ...s.st.shears, open: 55 } : { hand: "R", open: 55, dir: -90 } };
  const woman = KC.draw(her, s.pose, { x: wp.x, y: wp.y, k: wk, yaw, on: "floor" }, st);
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * wk);
  // girl inside: stand, then the reach from 44.60 (arm out through the crack)
  const gi = S.at.girlInside, g = play(t - 44.00, G_STAND, G_REACH), kg = gi.khh * 1.2;   // D6: figures 20 % bigger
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
    const q0 = S.cam.project([ORIGIN[0], ORIGIN[1], 100]), dGlove = far ? [far.grip[0] - q0.x, far.grip[1] - q0.y] : [0, 0];
    const proj = (X, Y, h) => {
      const dx = X - ORIGIN[0], dy = Y - ORIGIN[1], a = Math.atan2(dy, dx), r = Math.hypot(dx, dy) * 2.9, lat = (a / Math.PI) * 0.14 * r;
      const P = [ORIGIN[0] + ux * r - uy * lat, ORIGIN[1] + uy * r + ux * lat, h], d = S.cam.depth(P);
      if (d < 60) return { x: -400, y: -400, k: 0.01 };
      const q = S.cam.project(P), w = 1 - clamp((t - THROW) / 0.35);   // the fan starts AT her glove and eases onto the aimed arc over 0.35 s
      return q.s * 2.2 > 40 ? { x: -400, y: -400, k: 0.01 } : { x: q.x + dGlove[0] * w, y: q.y + dGlove[1] * w, k: q.s * 1.2 };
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
