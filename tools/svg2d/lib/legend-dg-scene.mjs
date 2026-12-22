// The Doppelgaenger: THE SCENE = every layer in its right order, for any view, and the same scene again inside the mirror (director, 22 Dec 2026).
// ============================== USAGE ==============================
//   import * as SC from "./legend-dg-scene.mjs";     The board has called LD.resetIds() + LD.mood(...) already and adds defs, grade, vignette, grain, captions. A shot's draw(t, x) = SC.scene(view, t, o).
//
//   SC.scene(view, t, o) -> svg      view = a DW view (name | DW.view | DW.lerpView). Layer order follows from where the camera stands: in the yard, in the room, or in the plane of the glass (view.cut has "front").
//   o = { die: x.die (candle deaths: wreath + pool of light),
//         cast: [ACTOR ...] (any order: sorted far to near by depth, each on its own side of the wall),
//         door: deg 0..100 (0), doorSnow 0..1, shutter 0..1, frost 0..1 (.6, the window's ferns), print (Klara's hand print, OS.win), snowIn 0..1 (blown over the floor), gust { u, .. } (OS.gust),
//         wreath: true | false | { ...options of WR.wreath } (default true; views PANE take WR.AT_PANE by themselves),
//         mirror: "wall" (default: hangs on its nail) | "off" | { m: pose, at: "wall" | "people" (drawn at its own depth among the actors), ...options of MI.dgMirror } (its glass shows THIS scene without the actors that have mirror: false),
//         pane: MI.dgPane options | false (only PANE views; default {}),
//         snow: { far, near } factors | false (1, 1 outside; the room gets a few flakes through an open door), room: { ...options of RM.room }, out: { ...options of OS.outside }, light: 0..1 (the room's screen light, 1),
//         under: svg | (S) => svg (after the room, before the people), over: svg | (S) => svg (after everything but the near snow) }          S = { room, out, win, door, view, cam }
//
//   ACTOR = { spot: "klara6" | { who, at, h, yaw }, who (from the spot), draw: (p, V, inGlass) => svg, z (own depth cm), layer "table" (behind the table top) , mirror: true (default; false for every double), shadow: true (default; the double: always none), foot: hh width of the shadow (0.62) }
//        p = DW.place(V, spot) = { x, y, k, yaw, z }. Draw the person from p only: the mirror calls the same function with its own p.
//   SC.girl(p, pose, o) SC.mama(p, pose, o) SC.papa(p, pose, o) -> svg      a whole person: head + body in the right order, colours, blinks.
//        o = { st: { ...body options over x, y, k, t }, head: { expr, look, talk, yaw, pitch, .. over the body's headAt }, double 0 | 1 (girl), where "in" | "out" | 0..1 (from the spot: who stands at x < 0 is "out"), seed, t, colours: own map (instead of where), mid: svg between body and hands (table, bowl, mirror) , parts: true -> { under, hands, at } instead of svg }
//        flip: a profile pose whose p.yaw is negative is mirrored by itself; o.flip overrides.   blink: seeded; the double blinks ONLY if o.blinks is true, in unison with Klara (same seed).
//   SC.shadowAt(view, [x, y], h, w cm) -> svg       the soft contact shadow of one person.
import * as DW from "./legend-dg-world.mjs";
import * as LD from "./legend-dg-look.mjs";
import * as RM from "./legend-dg-room.mjs";
import * as OS from "./legend-dg-outside.mjs";
import * as WR from "./legend-dg-wreath.mjs";
import * as MI from "./legend-dg-mirror.mjs";
import { girlBody, girlCol } from "./folklore/cast/dg-girl.mjs";
import { girlHead, mamaHead, papaHead, blinkAt, MAMA_COL as MH, PAPA_COL as PH } from "./folklore/cast/dg-heads.mjs";
import { mamaBody, papaBody, MAMA_COL as MB, PAPA_COL as PB } from "./folklore/cast/dg-parents.mjs";
const { n, clamp } = LD;
const vw = (v) => (typeof v === "string" ? DW.view(v) : v);
const call = (f, S) => (typeof f === "function" ? f(S) : f ?? "");
const NOBLINK = 0;

// ---------------------------------------------------------------- people
const whereOf = (p) => (p.at && p.at[0] < 0 ? "out" : "in");
function person(p, pose, o, body, head, col, seed0) {
  const t = o.t ?? p.t ?? 0, seed = o.seed ?? seed0, colours = o.colours ?? LD.person(col, o.where ?? whereOf(p));
  const flip = o.flip ?? (Math.abs(p.yaw) > 25 && Math.abs(p.yaw) < 155 && p.yaw < 0), st = { x: p.x, y: p.y, k: p.k, t, seed, flip, colours, ...(o.st ?? {}) };
  const b = body(pose, st), bl = o.double && !o.blinks ? NOBLINK : blinkAt(t, seed);
  const h = b.at.headAt ? head({ ...b.at.headAt, blink: bl, t, seed, colours, double: o.double ?? 0, ...(o.head ?? {}) }) : { back: "", front: "", at: {} };
  const under = h.back + b.back + b.front + h.front, mid = call(o.mid, { body: b, head: h }), hands = (b.handsUnder ?? "") + (b.hands ?? "");
  return o.parts ? { under, hands, body: b, head: h, at: b.at } : under + mid + hands;
}
export const girl = (p, pose = "stand", o = {}) => person(p, pose, { ...o, st: { double: o.double ?? 0, ...(o.st ?? {}) } }, girlBody, girlHead, girlCol(o.double ?? 0), 3);
export const mama = (p, pose = "stand", o = {}) => person(p, pose, o, mamaBody, mamaHead, { ...MH, ...MB }, 5);
export const papa = (p, pose = "stand", o = {}) => person(p, pose, o, papaBody, papaHead, { ...PH, ...PB }, 8);

// ---------------------------------------------------------------- shadows
export function shadowAt(view, at, h = 0, w = 40, op = 0.3) {
  const c = DW.camera(vw(view)), P = c.poly(Array.from({ length: 18 }, (_, i) => [at[0] + Math.cos(i / 9 * Math.PI) * w * 0.5, at[1] + Math.sin(i / 9 * Math.PI) * w * 0.42, h + 0.2]));
  return P.length < 3 ? "" : `<path d="${LD.smoothPath(P.map((p) => [n(p[0]), n(p[1])]), true)}" fill="${LD.mix(LD.E.vig, LD.M.sky1, at[0] < 0 ? 0.5 : 0)}" opacity="${op}"/>`;
}

// ---------------------------------------------------------------- the scene
export function scene(view, t = 0, o = {}, inGlass = null) {
  const V = vw(view), X = V.C[0], cut = V.cut ?? [], edge = cut.includes("front"), out = X < 0 && !edge, cam = DW.camera(V), nm = (V.name ?? "").replace(/~mirror$/, ""), near = inGlass?.near ?? 14;
  const deg = o.door ?? 0, dO = clamp(deg / 70), die = o.die ?? [Infinity, Infinity, Infinity, Infinity];
  const cast = (o.cast ?? []).map((a) => { const s = typeof a.spot === "string" ? DW.SPOTS[a.spot] : a.spot, who = a.who ?? s.who, p = { ...DW.place(V, s), at: s.at, who, t }; return { ...a, s, who, p, z: a.z ?? p.z, out: a.out ?? s.at[0] < 0 }; })
    .filter((a) => a.z > near && !(inGlass && (a.mirror === false || a.who === "dg"))).sort((a, b) => b.z - a.z);
  const names = cast.map((a) => (typeof a.spot === "string" ? a.spot : null)).filter(Boolean);
  const draw = (a) => a.svg ?? a.draw(a.p, V, !!inGlass), sh = (a) => (a.shadow === false || a.who === "dg" || a.s.h < -2 && !a.out || Math.abs(a.p.y) > 4000 ? "" : shadowAt(V, a.s.at, a.s.h, (a.foot ?? (a.who === "klara" ? 0.95 : 1.5)) * DW.HH[a.who]));
  const mo = o.mirror ?? "wall", wall = mo === "wall";
  const O = OS.outside(V, t, { doorOpen: dO, ...(o.out ?? {}) });
  const R = RM.room(V, t, { doorOpen: dO, snowIn: o.snowIn ?? 0, mirror: mo === "off" || (mo.m && mo.at !== "wall") ? "off" : "wall", near, ...(names.length ? { people: names.filter((q) => !DW.SPOTS[q] || DW.SPOTS[q].at[0] >= 0) } : {}), ...(o.room ?? {}) });
  const win = edge ? null : OS.win(V, t, { frost: o.frost ?? 0.6, print: o.print }), dr = OS.door(V, t, { open: deg, snow: o.doorSnow ?? 0.5 });
  const S = { room: R, out: O, win, door: dr, view: V, cam };
  // the mirror
  const mm = wall ? { m: "wall" } : mo.m ? mo : null;
  let mir = "", mz = 0;
  if (mm && !inGlass) {
    const m = mm.m === "wall" ? DW.MIRROR_AT.wall : mm.m; mz = cam.depth(m.at);
    if (mz > near) { const { m: _m, at: _a, ...mo2 } = mm; const Q = cam.project(m.at), small = Q.s * 60 < 150; if (Q.x > -400 && Q.x < 1480) mir = MI.dgMirror(V, m, { inside: small ? () => `<rect width="1080" height="1920" fill="${LD.M.glass}"/>` : (V2, nr) => scene(V2, t, { ...o, mirror: "off", snow: false, light: 0, over: "", under: "" }, { near: nr }), ...mo2 }); }
  }
  const wreathO = o.wreath === false ? null : { die, ...(/^PANE(-KLARA)?$/.test(nm) ? { at: WR.AT_PANE } : {}), ...(typeof o.wreath === "object" ? o.wreath : {}) };
  const table = () => { if (cut.includes("table")) return ""; const W0 = cam.depth(wreathO?.at ?? DW.PLAN.WREATH) > near; const pool = wreathO && W0 ? WR.candleLight(V, t, wreathO).pool ?? "" : ""; return R.mid.tableFront + pool + (wreathO && W0 ? WR.wreath(V, t, wreathO) : ""); };
  const zT = cam.depth([81, 104, 60]);
  // people of the room and the free mirror, by depth, the table among them
  const inside = () => {
    const L = cast.filter((a) => !a.out).map((a) => ({ z: a.layer === "table" ? zT + 1 : a.z, f: () => draw(a) }));
    if (mir && !wall && mo.at !== "wall") L.push({ z: mz + (mo.dz ?? 0), f: () => mir });
    L.push({ z: zT, f: table }); L.sort((a, b) => b.z - a.z);
    return cast.filter((a) => !a.out).map(sh).join("") + R.mid.tableBack + L.map((q) => q.f()).join("");
  };
  const outs = () => { const L = cast.filter((a) => a.out); return L.map(sh).join("") + L.map(draw).join(""); };
  const sf = o.snow === false ? null : { far: 1, near: 1, ...(o.snow ?? {}) }, snow = (layer, x = {}) => (sf && sf[layer] ? OS.snowfall(V, t, { layer, n: sf[layer], ...x }) : "");
  const wallMir = wall || mo.at === "wall" ? mir : "", light = (o.light ?? 1) > 0.01 ? `<g opacity="${n(clamp(o.light ?? 1) * 100) / 100}">${R.light}</g>` : "", gust = o.gust ? OS.gust(V, t, o.gust) : "";
  let s = O.back;
  if (out) s += R.floor + R.back + wallMir + call(o.under, S) + inside() + R.front + light + dr.leaf + OS.houseFront(V, t, { shutter: o.shutter ?? 0 }).back + dr.back + win.back + win.glass + win.front + win.frost + O.front + O.light + snow("far") + outs() + gust + call(o.over, S) + snow("near");
  else if (edge) {
    s += O.front + O.light + snow("far") + R.floor + R.back + wallMir + (cut.includes("leaf") ? "" : dr.leaf) + call(o.under, S) + (o.pane !== false && nm.startsWith("PANE") ? MI.dgPane(V, t, { ...(o.pane ?? {}), parts: "bar" }) : "") + inside() + R.front + light + outs() + (o.pane !== false && nm.startsWith("PANE") ? MI.dgPane(V, t, { ...(o.pane ?? {}), parts: "glass" }) : "") + gust + call(o.over, S);
    if (sf && sf.near) { const x1 = Math.max(0, Math.min(1080, V.cx ?? 540)); s += X === 0 ? snow("near", { box: [0, 0, x1 - 30, 1920] }) : ""; }
  } else s += O.front + O.light + snow("far") + outs() + R.floor + R.back + win.back + win.glass + win.front + win.frost + wallMir + dr.back + dr.leaf + call(o.under, S) + inside() + R.front + light + gust + (deg > 20 && sf ? OS.snowfall(V, t, { layer: "near", inside: true, n: 0.6 }) : "") + call(o.over, S);
  return s;
}
