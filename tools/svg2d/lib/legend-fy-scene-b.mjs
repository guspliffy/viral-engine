// The ladle (Funayurei): SCENE B, shots 11-23 (composer SB, 23 Dec 2026): the two ladles, the leak, the hand with the cord, the giving, the wall of water.
// ============================== USAGE ==============================
//   import * as B from "./legend-fy-scene-b.mjs";      B.draw("16", t, x) -> svg body      t = board time, x = the kit of CLIP/board.mjs. Pure functions of board time.
//   One function per framing takes a plain state and returns the whole frame: scoop hug floor three hear palms faceG give wait above crush. `draw` = the motion of each shot, typed from SHOT-SPEC into those states.
//   Shared: rimAll(svg, { side, col, a, w }) = a thin rim along the whole outline of a finished figure (note 5: P's figures carry a rim on the head only).
// ====================================================================
import * as FY from "./legend-fy-look.mjs";
import * as FP from "./legend-fy-plan.mjs";
import * as BO from "./legend-fy-boat.mjs";
import * as SEA from "./legend-fy-sea.mjs";
import * as FD from "./folklore/cast/fy-dead.mjs";
import { tower } from "./folklore/cast/fy-tower.mjs";
import { FM, aimCam, spot, ladleIn, noCap } from "./folklore/cast/fy-moves.mjs";
import { hand, handAt, cord, knockMove, sleeveEnd, path, tubePts, taperLine, lineW, drop } from "./folklore/cast/fy-hands.mjs";
import { ladle, ladleAt, pour } from "./folklore/cast/fy-ladle.mjs";
import * as IN from "./folklore/cast/fy-inserts.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, resetIds, reach, solved, camera } from "./folklore/base/figure.mjs";
import { add } from "./kit/skeleton.mjs";
const { M, E, lerp, clamp, hash, mix } = FY, V = FP.VIEWS, D = Math.PI / 180, TAU = Math.PI * 2;
const r1 = (v) => Math.round(v * 10) / 10;
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => sm((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3, bump = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
const G = (tf, s) => (tf ? `<g transform="${tf}">${s}</g>` : s), scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), P = (d, f, a = 1) => `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${r1(a * 10) / 10}"` : ""}/>`;
const nami = makeNami(), gran = makeGran(), ONCE = {}, once = (k, f) => (ONCE[k] ??= f());
let X = null, TT = 0;   // the kit and the board time of the frame that is being drawn: faces read them (talk)
const talk = (id) => X.talk(id, TT);
const people = (m, cam, t, o = {}) => { const f = m.at(t); return { f, svg: scene(f.people, o.solids === false ? [] : f.solids, cam).svg }; };
// the rim lies BEHIND the figure (a shifted silhouette in the light's colour), so the drawing itself stays crisp
export function rimAll(svg, o = {}) {
  const id = FY.uid("rm"), a = FY.uid("rf"), w = (o.w ?? 5) * (o.side ?? 1);
  return `<defs><g id="${a}">${lean(svg, o.bottom, o.coarse)}</g></defs><filter id="${id}" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB"><feFlood flood-color="${o.col ?? E.rimLamp}"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${id})" opacity="${o.a ?? 0.9}"><use href="#${a}" x="${w}" y="${-Math.abs(w) * 0.6}"/></g>${o.cold ? `<filter id="${id}c" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB"><feFlood flood-color="${E.rimIce}"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${id}c)" opacity=".8"><use href="#${a}" x="${-w * 0.8}" y="0"/></g>` : ""}<use href="#${a}"/>`;
}
// the base's outlines are long absolute polylines: written as short steps of half a pixel they weigh a fifth less; the pen's real place is carried along, nothing drifts
const hf = (v) => { const q = Math.round(v * 2) / 2; return q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
export function lean(svg, bottom = 1960, coarse = false) {   // what lies wholly under `bottom` (out of the picture, or deep in black water) is not written at all
  return svg.replace(/ d="([^"]*)"/g, (_, d) => {
    let out = "", x = 0, y = 0, sx = 0, sy = 0, ok = true, top = 1e9; const seg = d.match(/[a-zA-Z][^a-zA-Z]*/g) ?? [];
    let rx = 0, ry = 0;   // the place the drawing means; x, y = the place the rounded pen is
    for (const g of seg) { const c = g[0], a = (g.slice(1).match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
      if (!ok || !"MLcQZ".includes(c)) { ok = false; out += g; continue; }
      if (c === "M" && a.length === 2) { [x, y] = a; sx = x; sy = y; top = Math.min(top, y); out += g; } else if (c === "Z") { x = sx; y = sy; out += "Z"; }
      else if (c === "L") { let r = ""; for (let i = 0; i + 1 < a.length; i += 2) { const dx = hf(a[i] - x), dy = hf(a[i + 1] - y); if (dx === "0" && dy === "0") continue; r += (r && dx[0] !== "-" ? " " : "") + dx + (dy[0] === "-" ? "" : " ") + dy; x += +dx; y += +dy; top = Math.min(top, y); } if (r) out += "l" + r; }
      else if (c === "c" && coarse) { let r = ""; for (let i = 0; i + 5 < a.length; i += 6) { const q = [0, 1, 2, 3, 4, 5].map((j) => hf(a[i + j] + (j % 2 ? ry - y : rx - x))); r += q.map((v) => (v[0] === "-" ? v : " " + v)).join(""); rx += a[i + 4]; ry += a[i + 5]; x += +q[4]; y += +q[5]; top = Math.min(top, y); } out += "c" + r.trimStart(); continue; }
      else if (c === "c") { for (let i = 0; i + 5 < a.length; i += 6) { x += a[i + 4]; y += a[i + 5]; top = Math.min(top, y); } out += g; } else if (c === "Q") { x = a[a.length - 2]; y = a[a.length - 1]; top = Math.min(top, y); out += g; } else { ok = false; out += g; } if (c === "L") { rx = a[a.length - 2]; ry = a[a.length - 1]; } else { rx = x; ry = y; } }
    return ok && top > bottom ? ` d=""` : ` d="${out}"`; }).replace(/([ml])(-?[\d.]+ ?-?[\d.]+)l/g, "$1$2 l".replace(" l", "l"));
}
const push = (z, at, u, d = [0, 0], rot = 0) => FP.cam(1 + (z - 1) * u, at, d.map((v) => v * u), rot);

// ================================================================ 11 SCOOP
export function scoop(t, st = {}) {   // st { up 0..1 his hand comes up among them, sink 0..1 two others press it under }
  const s = SEA.sea("SCOOP", t, {}), b = BO.boat("SCOOP", t, {}), far = FD.crowd(t, { y: 1190, rows: 3, k: 120, turn: 1, at: [540, 1000], seed: 6 }), c = FD.scoopers(t, { dips: FP.SCOOPS[11], y: V.SCOOP.rail.y }), h = V.SCOOP.cordHand, sink = st.sink ?? 0, k = h.k * 0.84;
  const y = h.y - 40 + 540 * (1 - (st.up ?? 1)) + 640 * sink, x = h.x - 22 + 8 * Math.sin(t * 5) * (1 - sink), hd = hand("reach", { x, y, k, ang: -112 + 10 * sink, fdir: -88, side: 1, who: "father", t, fore: 1.3, water: 0.7, owner: "father.R", cover: "water, frame edge", arm: true, rim: { side: 1, col: E.rimIce, a: 0.8 } });
  const pr = st.press ?? 0, on = (dx, dy, ang, side, sd) => hand("lay", { x: x + dx * k + 260 * (1 - pr), y: y + dy * k - 240 * (1 - pr), k: k * 0.95, ang, fdir: ang - 14 * side, side, who: "dead", t, fore: 1.6, seed: sd, water: 0.3, owner: `dead${40 + sd}.R`, cover: "frame edge", arm: true }).svg, push2 = pr > 0.01 ? on(0.52, -0.36, 160, -1, 3) + on(0.5, 0.02, 176, -1, 5) : "";
  return G(st.cam, s.back + far.back + s.mid + c.back + c.hands + hd.svg + push2 + G(b.bob, b.back + b.mid + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================ 12 RAIL open: the hug
const HUG = () => once("hug", () => { const m0 = FM.hugBoat({ a: gran, b: nami, face: () => ({ talk: talk("L11") }) }), m = { ...m0, at(t) { const f = m0.at(t), h = f.people[1].hands?.R; if (h) { h.pose = "grip"; delete h.to; } return f; } }; return { m, cam: aimCam(m, 3.2, { x: 660, y: 860, k: 290, yaw: -130 }) }; });
export function hug(t, st = {}) {   // the good ladle hangs from her right hand, behind his back
  const s = SEA.sea("RAIL", t, { lanterns: 1 }), b = BO.boat("RAIL", t, { open: true, water: st.water ?? 0, crack: 1 }), q = HUG(), c = FD.crowd(t, { y: 1180, rows: 2, k: 150, turn: 1, at: [1400, 1100] }), p = people(q.m, q.cam, st.h), J = solved(p.f.people[1]).J, w = spot(q.cam, J.wristR), e = spot(q.cam, J.elbowR), u = [w[0] - e[0], w[1] - e[1]], l = Math.hypot(...u) || 1, g = [w[0] + u[0] / l * 0.16 * 290, w[1] + u[1] / l * 0.16 * 290];
  const la = ladle("good", { x: g[0], y: g[1], k: 290, ang: -44 + 4 * Math.sin(t * 2.2), tilt: 24, side: 1, t, len: 0.62, rim: { side: 1, col: E.rimLamp, a: 0.9 } });
  return G(st.cam, s.back + c.back + s.mid + G(b.bob, b.back + b.mid + la.svg + rimAll(noCap(p.svg), { side: 1 }) + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================ 13 FLOOR
const FEET = () => once("feet", () => { const m0 = FM.waistDeep({ a: nami }), m = { ...m0, at(t) { const f = m0.at(t), st = f.people[0], c = X.curl ?? 0, l = X.step ?? 0; st.pose = { ...st.pose, feet: { L: { ball: [0.27 + 0.05 * l, 0.17 * l, -0.02 * c - 0.1 * l], planted: l < 0.02, yaw: 12 - 26 * c, pitch: 26 * l }, R: { ball: [-0.27, 0, -0.02 * c], planted: true, yaw: -12 + 26 * c } } }; return f; } }; return { m, cam: camera({ x: 590, y: 1235, k: 700, yaw: 0, tilt: 0.45 }) }; });
export const feet = (t) => { const q = FEET(); return P("M330 1290Q590 1225 860 1290Q880 1345 590 1352Q310 1345 330 1290Z", M.woodDD, 0.55) + rimAll(people(q.m, q.cam, t).svg, { side: 1, w: 7 }); };
export function floor(t, st = {}) {
  const b = BO.boat("FLOOR", t, st.boat ?? {});
  return G(st.cam, b.back + b.mid + (st.on ?? "") + b.front + scr(b.light));
}
// ================================================================ 14 THREE
const PLANK = () => once("plank", () => { const m = FM.plank({ a: gran, brace: true, push: () => X.push ?? 0.5 }); return { m, cam: aimCam(m, 0, BRACE) }; });
// 14a and 25a are one picture (scene C draws 25a with it): the hull close behind him, the broken strake across his back, his palms on it
export const BRACE = { x: 540, y: 905, k: 300, yaw: 0 };
export const bracing = (t, b, svg, o = {}) => { const p = o.push ?? 0.5, w = BO.plankWall(t, o), tr = Math.sin(t * 29) * 2.4 * p, arms = [-1, 1].map((m) => hand("lay", { x: 540 + m * (292 + 8 * p) + tr, y: 1262 - 8 * p + tr * 0.6, k: 330, ang: m < 0 ? 196 + 4 * p : -16 - 4 * p, fdir: m < 0 ? 187 : -7, side: m, who: "gran", t, wet: 1, fore: 1.1, owner: m < 0 ? "gran.R" : "gran.L", cover: "cape", arm: true, rim: { side: 1, col: E.rimLamp, a: 0.8 } }).svg).join(""); return b.back + w.back + b.mid + arms + b.wet(rimAll(svg, { side: 1 }), { x: 540, hw: 215, y: 1506 }) + w.front + b.front; };
const BAILT = 1.2, BAIL = () => once("bail", () => { const m = FM.bail({ a: nami, T: BAILT, to: 1, wet: 0.4, face: { blink: 0 } }); return { m, cam: aimCam(m, BAILT * 0.5, { ...V.THREE.heads.nami, x: 440 }) }; });
export function three(part, t, st = {}) {
  const w = st.water ?? 0.5, s = SEA.sea("THREE", t, { lanterns: st.lanterns ?? 0.6 }), b = BO.boat("THREE", t, { part, water: part === "a" ? 0.71 : w, crack: part === "a" ? 1 : 0, leak: 0, ...(part === "a" ? { things: false } : {}), ...(part === "c" ? { oar: { u: st.oar ?? 0 } } : {}) });
  let ppl = "", over = "", dead = "", sea2 = "";
  if (part === "a") { const q = PLANK(); return G(st.cam, s.back + s.mid + G(b.bob, bracing(t, b, people(q.m, q.cam, t).svg, { push: X.push ?? 0.5 })) + s.front + scr(s.light + b.light)); }
  if (part === "b") { const q = BAIL(), f = people(q.m, q.cam, st.b); ppl = b.wet(rimAll(f.svg, { side: 1 }), { x: 440, hw: 190 }); if (st.arc > 0) over = SEA.arc(t, { from: st.from ?? [840, 1130], via: [985, 880], to: [1130, 1240], u: st.arc, w: 96 }).svg; }
  if (part === "c") {
    dead = FD.crowd(t, { y: 1215, rows: 3, k: 96, turn: 0, seed: 3 }).back; const f = V.THREE.fist, u = st.fist ?? 0, y = 1150 + 460 * (1 - u) + 5 * Math.sin(t / FD.SWAY * TAU);
    if (u > 0) { const h = hand("fist", { x: f.x - 6, y, k: 620, ang: -94, fdir: -89, side: -1, who: "father", t, fore: 0.7, water: 0.9, light: [0.6, -0.8], owner: "father.R", cover: "water", arm: true, rim: { side: 1, col: E.rimLamp, a: 0.9 } }); sea2 = SEA.glow(f.x, 1040, 380, E.rimIce, 0.22 * u) + h.svg + SEA.splash(t, { x: f.x, y: 1360, k: 90, t0: st.t0 ?? 0.7 }); } }
  return G(st.cam, s.back + dead + s.mid + sea2 + G(b.bob, b.back + b.mid + ppl + b.front) + over + s.front + scr(s.light + b.light));
}
// ================================================================ 15 HEAR
const clipTo = (y, s) => { const id = FY.uid("y"); return `<clipPath id="${id}"><rect x="-80" y="-80" width="1240" height="${y + 80}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const HOLD = () => once("hold", () => { const m0 = FM.holdUp({ a: nami, up: 0.8, turn: 2.75, wet: 0.4, face: { blink: 0 } }), m = { ...m0, at(t) { const f = m0.at(t), a = f.solids[0].at, u = seg(t, 0.4, 0.85); f.solids = [ladleIn({ kind: "good", grip: f.at.grip, more: [f.at.grip.map((v, i) => v + a.ax[i] * 0.3)], axis: a.ax, up: a.up.map((v, i) => lerp(v, [0.86, 0.42, 0.5][i], u)), len: 0.66, fill: 1, t })]; return f; } }; return { m, cam: aimCam(m, 1.5, { x: 400, y: 1130, k: 420, yaw: 20 }) }; });
export function hear(t, st = {}) {   // st { h (the move's clock), pour 0..1, turn, palms, old: { x, y, ang, u 0..1 falling } }
  const s = SEA.sea("HEAR", t, {}), b = BO.boat("HEAR", t, { water: 0.55 }), q = HOLD(), f = people(q.m, q.cam, st.h), c = FD.crowd(t, { y: 1400, rows: 4, k: 176, turn: st.turn ?? 0, at: [420, 1130], seed: 2 }), pu2 = sm(st.palms ?? 0), sc = f.f.solids[0].screen(q.cam).at, cup = sc.cup, lip = [sc.lip[0], sc.lip[1] - 4];
  let po = ""; const pu = st.pour ?? 0;
  if (pu > 0) { po = pour(t, { from: lip, to: [lip[0] + 74, 1640], u: Math.min(1, pu), w: 88, arc: 26, seed: 3 });
    for (let i = 0; i < 18; i++) { const v = (t * (0.9 + 0.3 * hash(i * 3)) + hash(i * 7)) % 1, x = lip[0] + 20 + (hash(i * 5) - 0.3) * 190 * (0.3 + v), y = lip[1] + 40 + 760 * v * v, r = (6 + 9 * hash(i * 11)) * Math.min(1, v * 6), sp = Math.abs(Math.cos(t * 9 + i * 2)); if (y > 1600 || v > pu * 1.5) continue; po += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * (0.35 + 0.65 * sp))}" ry="${r1(r)}" fill="${M.spray}" stroke="${mix(M.spray, E.ink, 0.6)}" stroke-width="2.5"/><ellipse cx="${r1(x - r * 0.2)}" cy="${r1(y - r * 0.25)}" rx="${r1(r * 0.3 * (0.35 + 0.65 * sp))}" ry="${r1(r * 0.4)}" fill="${M.sprayL}"/>`; } }
  let ask = ""; if (pu2 > 0) { const sw = Math.sin(t / FD.SWAY * TAU), id = [FY.uid("k"), FY.uid("k")], R = [{ k: 330, fog: 0.05 }, { k: 235, fog: 0.22 }]; ask = `<defs>${R.map((r, i) => `<g id="${id[i]}">${bowl(r, t, sw, 0, i)}</g>`).join("")}</defs>`;   // every hand opens again, in one move
    for (const [j, x, y] of [[1, 24, 1250], [1, 168, 1236], [1, 726, 1240], [1, 878, 1226], [1, 1024, 1250], [0, 92, 1420], [0, 812, 1424], [0, 1000, 1410]]) ask += `<use href="#${id[j]}" transform="translate(${r1(x + sw * 6)} ${r1(y + 330 * (1 - pu2))})${x > 400 ? "scale(-1 1)" : ""}"/>`; ask = clipTo(1480, ask); }
  let old = ""; if (st.old) { const o = st.old, id = FY.uid("o"); old = `<clipPath id="${id}"><rect x="-60" y="-60" width="1200" height="${1240 + 60}"/></clipPath><g clip-path="url(#${id})">${ladle("oldBroken", { x: o.x, y: o.y, k: 430, ang: o.ang, tilt: 50, t, side: -1, len: 0.55, rim: { side: 1, col: E.rimIce, a: 1 } }).svg}</g>` + SEA.splash(t, { x: 140, y: 1240, k: 100, t0: o.hit }); }
  return G(st.cam, s.back + c.back + s.mid + old + ask + G(b.bob, b.back + b.mid + SEA.glow(cup[0], cup[1], 420, E.lamp, st.gold ?? 0.5) + b.wet(rimAll(f.svg, { side: 1 }), { x: 400, hw: 220 }) + b.front) + po + s.front + scr(s.light + b.light));
}
// ================================================================ 16 17 18 19b PALMS: they ASK. A bowl = the open hand tipped back, palm up (key-I7): drawn foreshortened (BOWL) round its wrist, the forearm upright in the water
const BOWL = 0.68, ROWS = [{ k: 120, y: 735, fog: 0.74, dx: 0.86 }, { k: 165, y: 790, fog: 0.6, dx: 0.84 }, { k: 225, y: 866, fog: 0.45, dx: 0.84 }, { k: 305, y: 968, fog: 0.33, dx: 0.86 }, { k: 410, y: 1108, fog: 0.2, dx: 0.9 }, { k: 540, y: 1296, fog: 0.14, dx: 0.98 }];
const tip = (z, x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(1 ${Math.round(z * 1000) / 1000}) translate(${r1(-x)} ${r1(-y)})">${s}</g>`;
function bowl(r, t, sw, close, i) {   // one of them at 0,0 = the wrist; close 0..1 = to a fist
  const g = (c) => mix(c, M.fog2, r.fog), k = r.k, z = lerp(BOWL, 0.94, close), far = k < 200, tone = { f: g(mix(M.dskin, M.dskinL, 0.08)), s: g(M.dskinS), d: g(mix(M.dskinS, M.dskinD, 0.7)), l: g(M.dskinL), i: g(E.ink) }, wy = 0.5 * k;
  const h = hand("ask", { ...(close > 0 ? { to: "fist", u: close } : {}), x: 0, y: 0, k, ang: lerp(-62, -84, close) + sw * 2, fdir: -88 + sw * 1.6, side: 1, t: t + i, seed: 5, fore: (k > 500 ? 0.9 : 0.62) / z, tone, far: far ? 1 : 0, plain: k < 300, water: k > 380 ? 0.3 : 0, wet: 1, light: [-0.4, -0.9] }), sl = k > 260 ? sleeveEnd({ x: 0, y: 0.42 * k / z, k, ang: -88, t: t + i, seed: 4, len: 0.4, w: 0.14, flare: 1.5, fog: r.fog * 0.8 }) : { back: "", front: "" };
  const lip = k > 500 ? "" : P(path([[-0.3 * k, wy], [0, wy - 0.05 * k], [0.32 * k, wy], [0.24 * k, wy + 0.24 * k], [-0.22 * k, wy + 0.24 * k]]), g(mix(M.sea, M.deep, 0.5))) + taperLine([[-0.26 * k, wy + 3], [-0.1 * k, wy + 0.03 * k + Math.sin(t * 2 + i) * 2], [0.12 * k, wy + 0.025 * k], [0.28 * k, wy]], 0.026 * k, { col: g(M.glint), st: 1, a: 0.3, b: 0.3 });
  return tip(z, 0, 0, sl.back + h.svg + sl.front) + lip;
}
export function askers(t, st = {}) {   // { back (rows), near (the first row) }      st { hold: seconds at which the sway stops, fist(row, n) -> 0..1, gap [x0, x1] = the lane of the first two rows that stays free, x0, x1 }
  const ts = st.hold !== undefined && t > st.hold ? st.hold + 0.12 * (1 - Math.exp(-(t - st.hold) / 0.12)) : t, sw = Math.sin((ts + (st.ph ?? 0)) / FD.SWAY * TAU), [g0, g1] = st.gap ?? [430, 780], x0 = st.x0 ?? -60, x1 = st.x1 ?? 1140; let defs = "", back = "", near = "";
  ROWS.forEach((r, ri) => {
    const NG = st.fist && ri > 1 ? 4 : 2, ids = Array.from({ length: NG }, (_, j) => { const id = FY.uid("a"); defs += `<g id="${id}">${bowl(r, ts, sw, st.fist ? clamp(st.fist(ri, j)) : 0, j * 1.7 + ri)}</g>`; return id; }), step = r.k * r.dx, n = Math.ceil(700 / step) + 1; let s = "";
    for (let j = -n; j <= n; j++) { const x = 540 + (j + (ri % 2 ? 0.5 : 0)) * step + (hash(j * 7.3 + ri * 31) - 0.5) * step * 0.2, y = r.y + (hash(j * 3.1 + ri * 17) - 0.5) * r.k * 0.14; if (x < x0 - r.k * 0.3 || x > x1 + r.k * 0.3) continue; if (ri > 3 && x > g0 - r.k * 0.2 && x < g1 + r.k * 0.2) continue; const m = x < 540 ? 1 : -1; s += `<use href="#${ids[((j % NG) + NG) % NG]}" transform="translate(${r1(x + sw * r.k * 0.03)} ${r1(y)})${m < 0 ? "scale(-1 1)" : ""}"/>`; }
    if (ri < 5) back += s + (ri < 4 ? FD.fogBand(t, r.y + r.k * 0.55, r.k * 0.3, 0.12, ri) : ""); else near = s;
  });
  return { back: `<defs>${defs}</defs>${back}`, near };
}
// his hand: st.p = { x, y (wrist), up 0..1 (out of the water), turn 0..1 (palm down -> palm up), close 0..1, over 0..1 (elbow up, fist to the wood), lift 0..1 }
const armTube = (C, W, k, t) => { const w = lineW(k), pts = (dx, dy, m) => path(tubePts(C.map((p) => [p[0] + dx, p[1] + dy]), (v) => { const f = v * (W.length - 1), i = Math.min(W.length - 2, Math.floor(f)); return lerp(W[i], W[i + 1], f - i) * m; }, { root: true })); return `<path d="${pts(0, 0, 1)}" fill="${M.dskinS}" stroke="${E.ink}" stroke-width="${r1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + P(pts(-W[0] * 0.18, -W[0] * 0.16, 0.8), M.dskin) + taperLine(C.map((p) => [p[0] - W[0] * 0.4, p[1] - W[0] * 0.3]), W[0] * 0.16, { col: M.dskinL, st: 2, a: 0.3, b: 0.4 }); };
function hisHand(t, p) {
  const k = V.PALMS.father.k, sw = Math.sin(t / FD.SWAY * TAU) * (p.still ? 0 : 1), W0 = [p.x + sw * 4, p.y + 760 * (1 - (p.up ?? 1))], ov = p.over ?? 0, lf = (p.lift ?? 0) * ov, touch = [V.PALMS.knock.x - 30, V.PALMS.knock.y + 6], ang1 = 122, S = 0.71 * k;
  const wk = [touch[0] - Math.cos(ang1 * D) * 0.6 * S + 70 * lf, touch[1] - Math.sin(ang1 * D) * 0.6 * S - 150 * lf], x = lerp(W0[0], wk[0], ov), y = lerp(W0[1], wk[1], ov) - 70 * Math.sin(Math.PI * ov), turn = p.turn ?? 0, z = lerp(lerp(0.74, BOWL, sm(turn)), 1, Math.max(ov, (p.close ?? 0) * 0.8));
  const ang = lerp(lerp(-138, -118, turn) + sw * 1.2, -360 + ang1 + 24 * lf, ov), fd = lerp(lerp(-104, -92, turn), -360 + 142 + 8 * lf, ov), o = { x, y, k, ang, fdir: fd, side: -1, who: "father", cord: false, t, fore: lerp(1.15, 0.5, ov) / z, water: p.water ?? 0.5, light: [-0.55, -0.85], rim: { side: 1, col: E.rimIce, a: 0.9 }, owner: "father.R", cover: "water, frame edge", arm: true };
  const h = (p.close ?? 0) > 0 ? hand("ask", { ...o, to: "fist", u: p.close }) : hand("turn", { ...o, turn, to: turn >= 1 ? "ask" : undefined, u: p.settle ?? 0 }), c = cord({ x, y, k, ang: fd, who: "father", t, wet: 1, seed: 1, drag: p.drag });
  let arm = ""; if (ov > 0.02) { const W = [x, y], el = [lerp(x + 40, x + 285, ov), lerp(y + 700, y - 235, ov) - 60 * lf], sh = [lerp(x + 60, 1065, ov), lerp(1800, 1190, ov)], hw = h.at.hw, f = fd * D; arm = armTube([sh, [lerp(sh[0], el[0], 0.55) + 24, lerp(sh[1], el[1], 0.6)], el], [hw * 1.5, hw * 1.45, hw * 1.35], k, t) + armTube([el, [lerp(el[0], x, 0.5), lerp(el[1], y, 0.5) - 8], [W[0] - Math.cos(f) * 0.2 * k, W[1] - Math.sin(f) * 0.2 * k]], [hw * 1.35, hw * 1.2, hw * 1.05], k, t);
    const a = Math.atan2(el[1] - sh[1], el[0] - sh[0]) / D, q = sleeveEnd({ x: lerp(sh[0], el[0], 0.62), y: lerp(sh[1], el[1], 0.62), k, ang: a, t, seed: 6, w: 0.2, len: 0.6, flare: 1.15 }); arm = q.back + arm + q.front; }
  return { arm, svg: tip(z, x, y, h.svg) + c.svg, touch, at: { ...h.at, knot: c.at.knot } };
}
function herHand(t, n) {   // Nami's hand beside his: the back of the hand, reaching, her cord beside his
  const k = V.PALMS.nami.hand.k, br = Math.sin(t / 3.4 * TAU), h = hand("lay", { x: n.x + br * 3, y: n.y + Math.sin(t * 19) * 1.2, k, ang: -36 + br * 1.5 + (n.ang ?? 0), fdir: -62, side: -1, who: "nami", cord: { seed: 4, wet: 0.4 }, t, fore: 0.7, light: [-0.55, -0.85], owner: "nami.R", cover: "sleeve", arm: true, rim: { side: 1, col: E.rimIce, a: 0.7 } }), a = h.at.dir * D;
  const c = sleeveEnd({ x: h.at.wrist[0] - Math.cos(a) * 0.36 * k, y: h.at.wrist[1] - Math.sin(a) * 0.36 * k, k, ang: h.at.dir, who: "nami", t, len: 1.6, w: 0.15, flare: 1.7 }); return c.back + h.svg + c.front;
}
// Grandpa at the plank: he can't leave it, his right arm goes out to them as far as it reaches
const REACH = () => once("reach", () => { const m0 = FM.plank({ a: gran, push: 0.35, face: () => ({ expr: "urgent", talk: talk("L16"), look: [-0.7, 0.05] }) }), m = { ...m0, at(t) { const f = m0.at(t), st = f.people[0], J = solved(st).J, u = lerp(0.42, 1, seg(t, 0.75, 1.35)), tr = 0.012 * Math.sin(t * 17); reach(st, "R", add(J.shoulderR, [-1.32 * u - 0.1, 0.18 * u + tr - 0.3 * (1 - u), 0.55]), { aim: [-0.9, 0.2, 0.3], palm: [0.1, -0.5, 1], pose: "palm", pole: [0.6, -0.8, 0] }); return f; } }; return { m, cam: aimCam(m0, 0, { x: 846, y: 1235, k: 350, yaw: -26 }) }; });
export function palms(t, st = {}) {
  const s = SEA.sea("PALMS", t, {}), b = BO.boat("PALMS", t, { water: st.water ?? 0.65, things: false }), a = askers(t, st), h = st.his ? hisHand(t, st.his) : null; let g = "", hit = "";
  if (st.gran) { const q = REACH(); g = b.wet(rimAll(people(q.m, q.cam, t).svg, { side: 1 }), { x: 860, hw: 215, y: 1600 }); }
  if (h && st.hit > 0) for (let i = 0; i < 11; i++) { const an = -Math.PI * (0.08 + 0.84 * i / 10), v = 1 - st.hit, r = 60 + 190 * v * (0.6 + 0.6 * hash(i * 3)); hit += drop(h.touch[0] + Math.cos(an) * r * 1.2, h.touch[1] + Math.sin(an) * r + 160 * v * v, 12 * st.hit * (0.6 + hash(i)), 1); }
  const over = (st.his?.over ?? 0) > 0.5;
  return G(st.cam, s.back + s.mid + a.back + (h ? h.arm : "") + a.near + (h && !over ? h.svg : "") + G(b.bob, b.back + b.mid + g + b.front) + (over ? h.svg : "") + hit + (st.nami ? herHand(t, st.nami) : "") + s.front + scr(s.light + b.light));
}
// ================================================================ 19 FACE_G
const FACEG = () => once("faceg", () => { const m = FM.plank({ a: gran, push: 0.25, face: (t) => ({ expr: X.expr, talk: talk("L17"), look: X.look ?? [-0.3, 0.1], tears0: X.tears ?? 0.5 }) }); return { m, cam: aimCam(m, 0, V.FACE_G.heads.gran) }; });
export function faceG(t, st = {}) {   // he sits in the water, his back at the plank; behind him, over the edge, the asking hands (st.fist: they close)
  const s = SEA.sea("PALMS", t, {}), b = BO.boat("PALMS", t, { water: 0.65, things: false }), q = FACEG(), a = askers(t, { ph: st.ph, fist: st.fist, gap: [230, 860] });
  return G(st.cam, s.back + s.mid + a.back + a.near + G(b.bob, b.back + b.mid + b.wet(rimAll(people(q.m, q.cam, t).svg, { side: 1, w: 7 }), { x: 540, hw: 420, y: 1690 }) + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================ 20 GIVE: H's insert, drawn a little smaller so that the whole golden cup is in the picture
export function giving(t, st = {}) { const g = IN.give(t, { u: st.u }); return G(st.cam, g.back + G(FP.cam(0.925, [499, 888], [-139, 90]), g.front)); }
// ================================================================ 21 22a WAIT
const WAITS = () => once("wait", () => { const m = FM.waistDeep({ a: nami, wet: 0.6, turn: () => X.turn ?? 0, face: () => ({ expr: X.expr ?? "waiting", ...(X.look ? { look: X.look } : {}) }) }); return { m, cam: aimCam(m, 1, V.WAIT.heads.nami) }; });
// [place on the handle 0..1, from the left -1 / the right 1, size, where its arm comes out of the water]
const GRIPS = [[0.04, 1, 0.96, 60], [0.14, -1, 1, -150], [0.3, 1, 0.98, 120], [0.42, -1, 1.02, -200], [0.56, 1, 0.94, 190], [0.7, -1, 0.94, -90], [0.88, -1, 0.9, 0]];
// the ladle stays golden in the dark: its colours are taken from the lamp's mood
const lit = (u, f) => { FY.mood(X.mood, "lamp", u); const r = f(); FY.mood(X.mood); return r; }, golden = (f) => lit(1, f);
function shootUp(t, u, x0, y0, o = {}) {   // the full ladle and the grey hands on its handle; u 0 under water .. 1 up (a little over)
  const k = o.k ?? 520, ang = -58 + 4 * Math.sin(u * 3) + 1.4 * Math.sin(t * 9), a = ang * D, dy = 1050 * (1 - u), gx = x0, gy = y0 + dy, H = [Math.cos(a), Math.sin(a)], L = 1.2 * k, on = (v) => [gx + H[0] * v * L, gy + H[1] * v * L], l = golden(() => ladle("good", { x: gx, y: gy, k, ang, tilt: 36, fill: 1, t, wet: 1, len: 1.2, rim: { side: 1, col: E.rimLamp, a: 0.9 } })), water = o.water ?? 1330; let un = "", ov = "", arms = ""; FY.mood(X.mood, "sea", 0.85);
  const each = GRIPS.map(([v, sd, z, ax], i) => { const kk = 390 * z, p = on(v * 0.93), pose = sd < 0 ? "grip" : "gripBack", side = sd < 0 ? -1 : 1, hand0 = ang + (sd < 0 ? 78 : -102), fd = sd < 0 ? -84 + 52 * v + 4 * hash(i * 3) : -93 + 6 * hash(i * 5), q = { k: kk, ang: hand0, side, who: "dead" }, g0 = hand(pose, { ...q, x: 0, y: 0, plain: true }).at.grip, w = [p[0] - g0[0], p[1] - g0[1]];
    const h = hand(pose, { ...q, x: w[0], y: w[1], fdir: fd, t, seed: 3 + i, fore: 0.82, water: 0.5, plain: i % 3 > 0, owner: `dead${60 + i}.R`, cover: "water", arm: true, holds: "ladle", rim: i % 2 ? { side: 1, col: E.rimLamp, a: 0.6 } : undefined }), f = fd * D, el = [w[0] - Math.cos(f) * 0.8 * kk, w[1] - Math.sin(f) * 0.8 * kk], sh = [sd < 0 ? el[0] - 50 - 60 * v : lerp(el[0], x0 + ax, 0.7), Math.max(el[1] + 300, water + 200 + dy)], hw = h.at.hw;
    return { v, h, arm: armTube([sh, [lerp(sh[0], el[0], 0.72), lerp(sh[1], el[1], 0.72)], el, [lerp(el[0], w[0], 0.3), lerp(el[1], w[1], 0.3)]], [hw * 1.45, hw * 1.45, hw * 1.42, hw * 1.2], kk, t) }; });
  for (const e of each.slice().reverse()) { arms += e.arm + e.h.under; } for (const e of each.slice().reverse()) ov += e.h.over;
  FY.mood(X.mood); const id = FY.uid("u"), wl = Array.from({ length: 13 }, (_, i) => { const xx = -60 + i * 100; return `${xx} ${r1(water + 3 * Math.sin(xx * 0.02 + t * 1.6))}`; });
  return { svg: `<clipPath id="${id}"><path d="M-60 -200H1140V${water}L${wl.reverse().join("L")}Z"/></clipPath><g clip-path="url(#${id})">${arms}${un}${l.svg}${ov}</g>` + SEA.rings(t, [[x0 + 30, water + 6, 260, 0.2, 3]], { n: 3, a: 0.9 * clamp(u * 2) }), cup: l.at.cup };
}
const inSea = (f) => { FY.mood("sea"); const r = f(); FY.mood(X.mood); return r; };   // foam and splashes keep the sea's own white in the dark
export function wait(t, st = {}) {   // st { ring, wall u, up 0..1 (the ladle), upT (its splash), dim }
  const s = SEA.sea("WAIT", t, { swell: 0.3, ring: st.ring, still: st.up > 0 ? false : undefined }), b = lit(0.6, () => BO.boat("WAIT", t, { water: 0.75 })), q = WAITS(), wu = st.wall ?? 0, w = wu > 0 ? inSea(() => SEA.wall(t, { u: wu, top: 250 })) : { back: "", front: "" }; let up = "";
  if (st.up > 0) { const L = shootUp(t, st.up, 96, 1150); up = SEA.glow(L.cup[0], L.cup[1], 460, E.lamp, 0.5) + L.svg + inSea(() => SEA.splash(t, { x: 120, y: 1335, k: 80, t0: st.upT, seed: 2 }) + SEA.splash(t, { x: 330, y: 1342, k: 70, t0: st.upT + 0.03, seed: 7 })); for (let i = 0; i < 7; i++) { const v = (t * 1.3 + hash(i * 3)) % 1; if (st.up > 0.9) up += golden(() => drop(L.cup[0] - 90 + 190 * hash(i * 7), L.cup[1] + 110 + 560 * v * v, 8 + 5 * hash(i), 1).replace(M.glint, M.spray)); } }
  // the lamp's light lies BEHIND her: glow on the fog and the water, her face and jacket stay clear; one warm rim (lantern), one cold (sea)
  const nm = b.wet(lit(0.62, () => rimAll(people(q.m, q.cam, t).svg, { side: 1, a: 1, w: 6, bottom: 1330, cold: true })), { x: 540, hw: 165 }), fade = r1(1 - clamp((wu - 0.55) / 0.45)), light = scr(s.light + b.light + SEA.glow(700, 830, 330, E.lamp, 0.34) + SEA.glow(540, 1560, 900, E.rimIce, 0.2, 0.5) + SEA.glow(400, 420, 800, E.rimIce, 0.1, 0.7) + SEA.goldOn(t, { x: 862, w: 90, a: 0.5, y0: 1300, y1: 1800 }));
  return G(st.cam, s.back + w.back + G(b.bob, b.back + b.mid) + `<g opacity="${fade}">${light}</g>` + G(b.bob, nm + b.front) + s.mid + up + w.front + s.front);
}
// ================================================================ 22b ABOVE: from now on they take
const COVER = () => once("cover", () => { const g = 0.438, m = FM.waistDeep({ a: nami, wet: 1, cover: g + 0.26, cross: true, turn: 0, face: (t) => (t < g + 0.3 ? { expr: { name: "afraid", open: 1.42, mo: 0.06 }, blink: 0, look: [t < g + 0.04 ? 0 : -0.75, t < g + 0.04 ? -0.15 : 0.1] } : { expr: "drenched", blink: t > g + 0.42 ? 1 : 0 }) }); return { m, cam: aimCam(m, 0, { x: 530, y: 640, k: 176, yaw: 0 }, { tilt: 0.3 }) }; });
export function above(t, st = {}) {
  const s = SEA.sea("ABOVE", t, { lanterns: 0, press: st.press }), b = BO.boat("ABOVE", t, { water: 0.75, press: st.press ?? 0, oar: false, things: false }), r = FD.ring(t, { light: true, cord: "none", near: 0, reach: 0.3, grab: st.grab ?? 0, press: 10 + 12 * (st.press ?? 0), without: [8] }), q = COVER(), dn = 10 * (st.press ?? 0);
  const w = st.wall > 0 ? SEA.wall(t, { u: st.wall }).front : "";
  return G(st.cam, lean(s.back, 1960, true) + r.behind + s.mid + G(`${b.bob} translate(0 ${r1(dn)})`, lean(b.back + b.mid, 1960, true) + b.wet(rimAll(people(q.m, q.cam, t).svg, { side: 1, w: 4, bottom: 1010, coarse: true }), { x: 532, hw: 122, y: 948 }) + b.front) + r.front + s.front + scr(s.light + b.light)) + w;
}
// ================================================================ the shots
const hit4 = (t, x) => FP.cam(1 + 0.02 * out3(t / 0.133) + 0.02 * x.u, [540, 1000]);   // 14: the small push on every cut
const S = {
  // 11: tip, and not a drop; his hand is pressed under in the crush
  "11": (t, x) => scoop(t, { up: out3((t - 0.1) / 0.8), press: seg(t, 1.15, 1.5), sink: seg(t, 1.4, 2.3) ** 1.3, cam: FP.cam(1.24 + 0.05 * x.u, [560, 800]) }),
  // 12: he pulls her in; the water comes, nobody looks
  "12": (t, x) => hug(t, { h: 0.9 + 1.5 * (1 - (1 - clamp(t / 0.62)) ** 2) + 0.6 * t, water: 0.115 * seg(t, 0.55, 2.2), cam: push(1.05, [560, 900], x.u) }),
  // 13a: the water finds the gaps, then her toes; one foot jumps up from it
  "13a": (t, x) => { X.curl = seg(t, 0.74, 0.86); X.step = bump(t, 0.8, 0.42); return floor(t, { boat: { crack: 0, film: 0.02 + 0.52 * clamp(t / 0.8) + 0.5 * clamp((t - 0.8) / 0.65) }, on: feet(t), cam: push(1.05, [560, 1250], x.u) }); },
  "13b": (t, x) => { const j = x.word("L12", "broke") - x.t0 + 0.08, pr = seg(t, j + 0.45, j + 0.8), bu = seg(t, j + 1.05, j + 1.3), sh = pr * 7 * Math.sin(t * 41), k = 600;
    const H = [-1, 1].map((s) => { const near = lerp(150 + 46 * Math.sin(t * 9 + s), 112, pr) + 60 * seg(t, j, j + 0.2) * (1 - pr) + 40 * bu; return hand("lay", { x: 540 + s * (near + 118) + sh, y: 1560 - 60 * pr + 16 * Math.sin(t * 7 + s * 2) * (1 - pr) + 26 * bu, k, ang: -90 - s * (26 + 8 * pr), fdir: -90 - s * 8, side: s, who: "gran", t, wet: 1, fore: 1.2, owner: s < 0 ? "gran.L" : "gran.R", cover: "frame edge", arm: true }).svg; }).join("");
    return floor(t, { boat: { crack: 1, film: 0.62 + 0.95 * seg(t, j, j + 0.8), water: 0.2 * seg(t, j + 0.8, j + 0.81), jet: clamp((t - j) / 0.35) * (1 - 0.5 * pr + 0.5 * bu) }, on: H, cam: FP.cam(1 + 0.05 * x.u, [540, 1200], [0, 0], 0.4 * Math.sin(t * 23) * seg(t, j, j + 0.2)) }); },
  "14a": (t, x) => { X.push = clamp(0.2 + 0.9 * out3(t / 0.35) - 0.5 * bump(t, 0.55, 0.3)); return three("a", t, { leak: 1, cam: hit4(t, x) }); },
  "14b": (t, x) => three("b", t, { b: t - FP.SCOOPS[14][0] + 0.18 * BAILT + BAILT, arc: clamp((t - 0.82) / 0.72, 0, 1.2), cam: hit4(t, x) }),
  "14c": (t, x) => three("c", t, { oar: 0.15 + t * 0.42, lanterns: lerp(1, 0.6, sm(x.u)), fist: out3((t - 0.62) / 0.6), t0: 0.62, cam: hit4(t, x) }),
  "15a": (t, x) => hear(t, { h: t, pour: clamp((t - 0.72) / 0.35), gold: 0.55 * seg(t, 0.4, 1), cam: push(1.04, [600, 900], x.u) }),
  "15b": (t, x) => { const q = x.T["15b"] - x.T["15a"], f = clamp((t - 0.06) / 0.36); return hear(t + q, { h: t + q, pour: 1, gold: 0.5, turn: (t - 0.55) / 0.34, palms: (t - 0.55) / 0.5, old: t < 0.5 ? { x: 405 - 90 * f, y: 640 + 640 * f * f, ang: 158 - 46 * f, hit: q + 0.33 } : { x: 860, y: 2400, ang: 90, hit: q + 0.36 }, cam: FP.cam(1.04 - 0.03 * sm(t / 0.5), [600, 900]) }); },
  "15c": (t, x) => G(FP.cam(1.02 + 0.05 * x.u, [540, 480]), tower(t, { bend: (q) => clamp((q - 0.15) / 1.0) })),
  // 16: his hand comes up palm down, water running, the red cord; hers comes up beside it with the same cord
  "16": (t, x) => palms(t, { ph: 0, his: { x: 742, y: 1078, up: out3((t - 0.08) / 0.95), turn: 0, water: 0.9 }, nami: { x: 200, y: 1404 + 420 * (1 - out3((t - 0.4) / 0.7)) }, cam: FP.cam(1.13 + 0.06 * x.u, [540, 800]) }),
  // 17: it turns over: palm up, empty, like all the others
  "17": (t, x) => { const on = x.word("L16", "only") - x.t0; return palms(t, { ph: 2.43, gap: [300, 1000], his: { x: 528, y: 1090, turn: seg(t, on - 0.1, on + 0.95), settle: seg(t, on + 0.9, on + 1.35), water: 0.55 }, nami: { x: 112 - 330 * seg(t, on + 0.25, on + 0.85), y: 1390 + 330 * seg(t, on + 0.25, on + 0.85), ang: 14 * seg(t, on + 0.2, on + 0.5) }, gran: true, cam: FP.cam(1.08 + 0.05 * x.u, [540, 850]) }); },
  "18": (t, x) => { const kn = FP.KNOCKS[18], m = knockMove(t, kn); return palms(t, { ph: 5.33, hold: kn[0], his: { x: 600, y: 1130, turn: 1, settle: 1, close: seg(t, 0.05, 0.5), over: seg(t, 0.32, kn[0] - 0.1), lift: m.lift, water: 0.4 }, hit: m.hit, cam: FP.cam(1.13 + 0.08 * x.u, [560, 900]) }); },
  // 19a: "They all heard you knock."
  "19a": (t, x) => { X.expr = { mix: ["urgent", "fault", 0.25 + 0.4 * x.u] }; X.look = [-0.35 + 0.2 * Math.sin(t * 2), 0.15]; X.tears = 0.6; return faceG(t, { ph: 0.4, cam: push(1.04, [540, 960], x.u) }); },
  // 19b: the asking hands close: a few, then a wave into the fog
  "19b": (t, x) => palms(t, { ph: 1, gap: [2000, 2001], fist: (r, j) => sm((t - 0.05 - (5 - r) * 0.09 - j * 0.1) / 0.3), cam: FP.cam(1.13 + 0.04 * x.u, [540, 800]) }),
  // 19c: he says no, and it breaks
  "19c": (t, x) => { const e = x.LINE.L17.voEnd - x.t0; X.expr = { mix: ["fault", "sayNo", seg(t, -0.3, 0.5)] }; X.look = [-0.3 * (1 - seg(t, e, e + 0.4)), lerp(0, 0.75, seg(t, e, e + 0.4))]; X.tears = 1; return faceG(t, { ph: 3, fist: () => 1, cam: FP.cam(1.06 + 0.05 * x.u, [540, 960]) }); },
  "20": (t, x) => giving(t, { u: t / (x.t1 - x.t0), cam: push(1.05, [540, 1050], x.u) }),
  // 21: a mirror; she looks down where it went, then up
  "21": (t, x) => { X.expr = "waiting"; X.look = [0.05, lerp(0.8, 0, seg(t, 1.15, 1.5))]; return wait(t, { ring: [600, 1440, 0.05], cam: FP.cam(1 + 0.05 * x.u, [540, 1000]) }); },
  // 22a: up it comes, full, a dozen hands on it; it stands; then the wall
  "22a": (t, x) => { const q = x.T["22a"] - x.T["21"], T = x.t1 - x.t0, e = clamp((t - 0.25) / 0.22), up = e <= 0 ? 0 : 1 - (1 - e) ** 3 + 0.05 * bump(t, 0.42, 0.3); X.expr = { mix: ["waiting", "afraid", seg(t, 0.3, 0.45)] }; X.look = [-0.5 * seg(t, 0.28, 0.4), -0.7 * seg(t, 0.3, 0.45)]; X.turn = -14 * seg(t, 0.36, 0.55);
    return wait(t + q, { ring: [600, 1440, 0.05], up, upT: q + 0.27, wall: clamp((t - 0.62) / (T - 0.7), 0, 1.02), cam: FP.cam(1.05 + 0.02 * seg(t, 0.25, 0.4), [540, 1000], [6 * Math.sin(t * 50) * bump(t, 0.25, 0.3), 5 * Math.sin(t * 43) * bump(t, 0.25, 0.3)]) }); },
  // 22b: the water runs off; on "now they" every hand closes on the rim in one move and presses it under
  "22b": (t, x) => { const g = x.word("L19", "now") - x.t0, j = Math.exp(-Math.max(0, t - g - 0.2) * 5) * (t > g + 0.2 ? 1 : 0); return above(t, { wall: t < 0.34 ? 1.02 + 0.38 * t / 0.34 : 0, grab: (t - g) / 0.34, press: seg(t, g + 0.22, g + 0.95), cam: FP.cam(1.2 + 0.05 * x.u + 0.02 * j, [540, 900], [8 * j * Math.sin(t * 47), 10 * j * Math.sin(t * 39)], 0.5 * Math.sin(t * 2.2) * seg(t, g, g + 0.5)) }); },
  "23": (t, x) => G(FP.cam(1.03 + 0.03 * x.u, [560, 1070]), IN.crush(t).svg),
};
export function draw(shot, t, x) { X = { ...x }; TT = t; resetIds(); return S[shot](t - x.t0, x); }
export const IDS = Object.keys(S);
