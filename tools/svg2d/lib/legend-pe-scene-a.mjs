// The rake or the broom (Pesta): SCENES A, shots 1-12 (SA, Opus 5.6, 24 Dec 2026). One function per framing (plain state in, whole frame body out) + draw(shot, t, x) = the acting of every shot from SHOT-SPEC, in board seconds.
// ============================== USAGE ==============================
//   import * as A from "./legend-pe-scene-a.mjs";      PE.resetIds(); PE.mood(...) FIRST (the board does it)
//   A.draw("3", t, x)   t = board seconds, x = the kit of CLIP/board.mjs      A.hits(x) -> { name: board seconds } of everything that sounds in 1-12, from the same constants the pictures use
//
//   A.door(st) -> svg   THE DOOR FRAME OF SHOTS 1 AND 33: one framing, one camera. Everything is drawn in the right order inside one PL.cam group; you only choose who does what:
//      house   "A" (default: her in the door, the girl in mustard) | "B" (the loved house: her OUTSIDE behind the wall, the mother inside, children's feet left and right, the girl in blue)
//      t       seconds for idle life (fire, snow, breath): any running clock
//      push    0..1 the way through the camera push (5 % to [450, 1000]).  push: 0 = frame 0's camera exactly.   cam: { amt, at: [x, y] } to change it (don't in 33)
//      turn    u of TL.turnBroom, NOT clamped: (t - stop + TL.TURN) / TL.TURN.  A: Pesta's broom, B: the mother's.  Default -1 (carried, twigs up)
//      her     { ...st of BO.body } or false (nobody).  A: "door" { step, headDx, headDy, clack }, B: "stand3" { close, nod, leave }          herHead { eyeL, eyeR, spots, pitch ... }
//      girl    { ...st of PG.girl("crouchHush") } or false: { look, u (hands on the mouth), shake, blink, expr, tear, head }
//      mum     (B) { ...st of PH.mum("sweepDoor"): lift, sway, look, talk, head } or false      feet { boy: {...}, tot: {...} } or false      broom { ...options of TL.broom }
//      room    { ...st of HO.room } (fire, shake, snow)      dim 0..1 how dark the table over us is (0.6)
//      extra   { behind, between, top } svg strings of your own: right after her, before the table, on top of everything (before R.light)
//   The other framings (same way, all numbers have defaults): teeth, faceIn, valley, fall, book, page, eyeRoll, theft, air, bag, drag  (st)
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
import * as HO from "./legend-pe-house.mjs";
import * as WI from "./legend-pe-winter.mjs";
import * as TH from "./legend-pe-things.mjs";
import * as HER from "./folklore/cast/pesta.mjs";
import * as BO from "./folklore/cast/pesta-body.mjs";
import * as TL from "./folklore/cast/pesta-tools.mjs";
import * as PG from "./folklore/cast/pe-girl.mjs";
import * as PH from "./folklore/cast/pe-home.mjs";
import * as CL from "./folklore/cast/pesta-cloth.mjs";
import { girlHead } from "./folklore/cast/pe-girl-head.mjs";
import { vn, plume, puff, grit } from "./legend-pe-dust.mjs";

const { clamp, lerp } = PE, V = PL.VIEWS;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const inOut = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };      // slow, tidy: hers
const out3 = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const pulse = (t, at, len = 0.3) => (t < at || t > at + len ? 0 : (1 - (t - at) / len) ** 2);      // sharp start, dies away
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ease(t, K[i - 1][0], K[i][0]), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
const cam = (push, at, amt, s, d = [0, 0], rot = 0) => `<g transform="${PL.cam(1 + amt * push, at, d, rot)}">${s}</g>`;
const shadow = (x, y, w, a = 0.42) => `<path d="${PE.smoothPath([[x - w, y], [x - w * 0.3, y - w * 0.2], [x + w * 0.7, y - w * 0.14], [x + w * 1.2, y + w * 0.06], [x + w * 0.4, y + w * 0.26], [x - w * 0.6, y + w * 0.2]], true, 0.8)}" fill="${PE.E.vig}" opacity="${a}"/>`;

// ================================================================ 1 and 33: the doorway
// the underside of the table over us: a dark band, darkest at the very top, and the legs in its shade
const tableDark = (a) => { const id = PE.uid("td"), y1 = V.DOOR_A.tableEdge.y1; return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PE.E.vig}" stop-opacity="1"/><stop offset=".62" stop-color="${PE.E.vig}" stop-opacity="${a}"/><stop offset="1" stop-color="${PE.E.vig}" stop-opacity="${a * 0.7}"/></linearGradient><rect x="-60" y="-60" width="1200" height="${y1 + 60}" fill="url(#${id})"/><path d="M-60 ${y1}H1140V${y1 + 34}Q540 ${y1 + 58} -60 ${y1 + 34}Z" fill="${PE.E.vig}" opacity="${a * 0.6}"/><linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PE.E.vig}" stop-opacity="${a}"/><stop offset="1" stop-color="${PE.E.vig}" stop-opacity="${a * 0.45}"/></linearGradient><path d="${V.DOOR_A.legs.map((l) => `M${l.x0 + 1} ${y1}H${l.x1 - 1}V1736H${l.x0 + 1}Z`).join("")}" fill="url(#${id}l)"/>`; };
export function door(st = {}) {
  const t = st.t ?? 0, B = st.house === "B", turn = st.turn ?? -1, R = HO.room(B ? "DOOR_B" : "DOOR_A", { t, ...(st.room ?? {}) }), X = st.extra ?? {}, C = { amt: 0.05, at: [450, 1000], ...(st.cam ?? {}) };
  const her = st.her === false ? null : BO.body(B ? "stand3" : "door", { t, ...(B ? {} : { turn }), ...(st.her ?? {}) }, st.herHead ?? {});
  const g = st.girl === false ? "" : PG.girl("crouchHush", { t, view: B ? "DOOR_B" : "DOOR_A", state: B ? "new" : "home", light: B ? 1 : -1, shake: 2, ...(st.girl ?? {}) }).all, hs = her ? her.floor + her.svg : "";
  let s;
  if (!B) s = R.out + R.back + R.glow + hs + (X.behind ?? "") + (X.between ?? "") + R.mid + tableDark(st.dim ?? 0.6) + g + R.front;
  else {
    const mh = V.DOOR_B.heads.mum, m = st.mum === false ? null : PH.mum("sweepDoor", { t, turn, ...(st.mum ?? {}), head: { x: mh.x - 5, y: mh.y + 40, k: mh.k * 0.92, ...(st.mum?.head ?? {}) } }), b = m ? TL.broom(m.at.broom, { t, ...(st.broom ?? {}) }).svg : "";
    const f = st.feet === false ? "" : PH.boy("danglingFeet", { t, ...(st.feet?.boy ?? {}) }).back + PH.tot("danglingFeet", { t, dx: 62, dy: -70, ...(st.feet?.tot ?? {}) }).back;
    s = R.out + hs + (X.behind ?? "") + R.back + R.glow + (m ? m.back + b + m.hands : "") + f + (X.between ?? "") + R.mid + tableDark((st.dim ?? 0.6) * 0.75) + g + R.front;
  }
  return cam(st.push ?? 0, C.at, C.amt, s + (X.top ?? "") + R.light);
}

// ================================================================ dust that comes at us (11, 12). amt 0..1 how thick, grow 0..1 the streams shoot out of the hole, keep px = this far round the hole the grey wash stays away (torn rim and both eyes), out 0..1 = the streams have left the hole and fly past us, close 0..1 = the dust rolls out of the hole and swallows it
const EYEDIR = [3.38, 0.24];      // where her two eyes lie, seen from the hole: only late streams go over them
function dustVeil(t, amt, o = {}) {
  const grow = o.grow ?? 1, close = o.close ?? 0; if (amt <= 0.01 && grow <= 0.02) return ""; const [hx, hy] = o.from ?? [540, 800], r = o.r ?? 150, M = PE.M, out = o.out ?? 0, id = PE.uid("dv"), mx = PE.mix, dark = mx(M.ash, PE.E.vig, 0.42), q0 = (o.keep ?? 0) / 1400, P = (d, c, a, x = "") => (d && a > 0.01 ? `<path d="${d}" fill="${c}" opacity="${a.toFixed(2)}"${x}/>` : "");
  let s = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="1400"><stop offset="${q0.toFixed(3)}" stop-color="${dark}" stop-opacity="${q0 > 0 ? 0 : 0.8}"/><stop offset="${(q0 + 0.12).toFixed(3)}" stop-color="${dark}" stop-opacity=".8"/><stop offset=".62" stop-color="${mx(M.ash, PE.E.vig, 0.14)}" stop-opacity=".95"/><stop offset="1" stop-color="${M.ash}" stop-opacity="1"/></radialGradient><rect x="-120" y="-120" width="1320" height="2160" fill="url(#${id})" opacity="${(0.86 * amt).toFixed(3)}"/>`;
  // streams of very different width: far dark ones, broad ones, a few pale thin ones in front
  const C = [mx(M.ash, PE.E.vig, 0.52), mx(M.ash, PE.E.vig, 0.24), mx(M.ash, M.ashL, 0.45)], L = [mx(M.ash, PE.E.vig, 0.3), M.ash, M.ashL], K = [["", "", ""], ["", "", ""], ["", "", ""]], a9 = (o.a ?? 1) * Math.min(1, 0.35 + 1.6 * Math.max(amt, 0.6 * grow * (1 - out)));
  for (let i = 0; i < 34; i++) {
    const h = (j) => PE.hash(i * 5.7 + j * 3.1 + 2), a = (i + 0.9 * h(1)) / 34 * 6.2832 * 3, an = a % 6.2832, eye = Math.min(...EYEDIR.map((e) => Math.abs(((an - e + 9.4248) % 6.2832) - 3.1416))), late = eye < 0.42 ? 0.72 : 0.42 * h(2), gr = clamp((grow - late) / (1 - late) + (eye < 0.42 ? 0 : 0.04)); if (gr <= 0.05 || (i % 3 === 2 && out > 0) || (eye < 0.42 && amt < 0.5 && out < 0.01)) continue;
    const z = i % 3, w = (z === 0 ? 70 + 90 * h(6) : z === 1 ? 40 + 170 * h(6) ** 2 : 30 + 60 * h(6)) * (0.45 + 0.55 * gr);
    const q = plume(t, { x: hx, y: hy, a0: an, curl: (h(4) - 0.5) * 2.1, r0: r * (0.45 + 0.5 * h(5)) + out * (360 + 900 * h(7)), len: (z === 2 ? 380 + 620 * h(3) : 520 + 900 * h(3)) * gr ** 0.7, w, sd: i + 1, br: (z === 2 ? 0.62 : 0.34) + 0.3 * h(8) + 0.12 * out + 0.7 * (1 - amt) * out });
    K[z][0] += q.body; K[z][1] += q.slit; K[z][2] += q.lit;
  }
  K.forEach(([b, d, l], z) => { s += P(b, C[z], a9 * [0.72, 0.74, 0.55][z]) + P(d, mx(C[z], PE.E.vig, 0.4), a9 * 0.5) + P(l, L[z], a9 * [0.4, 0.5, 0.5][z]); });
  // the last moment: broad torn streams come out of the very middle, one behind the other, until nothing black is left
  if (close > 0.01) { const n = 30, cA = o.closeA ?? 1, D = [mx(M.ash, PE.E.vig, 0.48), mx(M.ash, PE.E.vig, 0.3), mx(M.ash, PE.E.vig, 0.14)]; if (cA < 1) s += `<g opacity="${cA.toFixed(2)}">`; s += P(puff(t, hx, hy, r * (0.3 + 1.1 * close), { sd: 4, long: 1.05, holes: 0 }), D[0], Math.min(0.9, close * 2.2)); for (let i = 0; i < n; i++) { const h = (j) => PE.hash(i * 6.1 + j * 3.3 + 5), dl = 0.6 * (i / n) + 0.1 * h(6), g = clamp((close - dl) / (1 - dl)), z = i % 3; if (g <= 0.03) continue; const q = plume(t, { x: hx + r * 2 * (h(1) - 0.5), y: hy + r * 2 * (h(2) - 0.5), a0: i * 2.4 + h(1), curl: 1.1 + 1.6 * h(4), r0: 0, b0: 0.5, len: (560 + 700 * h(3)) * g ** 0.8, w: (90 + 190 * h(5)) * (0.3 + 0.7 * g), sd: i + 60, br: 0.2 + 0.25 * h(8) }), al = Math.min(1, g * 5); s += P(q.body, D[z], 0.78 * al) + P(q.slit, mx(D[z], PE.E.vig, 0.35), 0.5 * al) + P(q.lit, mx(D[z], M.ashL, 0.3), 0.4 * al); }
    const cv = clamp((close - 0.35) / 0.6); s += `<radialGradient id="${id}c" gradientUnits="userSpaceOnUse" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="1100"><stop offset="0" stop-color="${D[2]}" stop-opacity=".92"/><stop offset=".3" stop-color="${D[2]}" stop-opacity=".6"/><stop offset="1" stop-color="${D[1]}" stop-opacity=".25"/></radialGradient><rect x="-120" y="-120" width="1320" height="2160" fill="url(#${id}c)" opacity="${cv.toFixed(2)}"/>` + (cA < 1 ? "</g>" : ""); }
  // grit flies at us
  if (grow > 0.1) { const f = (m, k) => grit(46, (i) => { if (i % 3 !== m) return null; const h = (j) => PE.hash(i * 4.3 + j * 2.9 + 7), u = (t * (0.9 + 0.7 * h(1)) + h(2)) % 1, a = h(3) * 6.2832, d = r * 0.5 + 1150 * u ** 1.7 + out * 200, g = clamp(grow * 2 - 0.2); return [hx + Math.cos(a) * d, hy + Math.sin(a) * d * 1.1 + 160 * u * u, (2 + 19 * u ** 2.2 * (0.4 + h(4))) * k * g, i + t * 6 * (h(5) - 0.5)]; }); const a = a9 * (1 - 0.6 * out); s += P(f(0, 1), PE.M.soot, 0.85 * a) + P(f(1, 0.9), PE.M.ashL, 0.9 * a) + P(f(2, 0.8), mx(M.ash, PE.E.vig, 0.5), 0.9 * a); }
  return s;
}
// small dust and crumbs that jump where wood hits the ground: s = seconds since the hit
const crumbs = (pts, s, k = 1, seed = 1) => { if (s < 0 || s > 0.6) return ""; const u = s / 0.6; let a = "", b = ""; pts.forEach(([x, y], q) => { for (let i = 0; i < 6; i++) { const h = (j) => PE.hash(q * 7 + i * 3.3 + j * 1.7 + seed), g = (h(1) - 0.5) * 2, px = x + g * 95 * k * Math.sqrt(u) + g * 14, py = y - (60 + 90 * h(2)) * k * 4 * u * (1 - u) * 0.8, r = (2.4 + 4 * h(3)) * k; a += `M${(px - r).toFixed(1)} ${py.toFixed(1)}l${r.toFixed(1)} ${(-r * 0.8).toFixed(1)}l${r.toFixed(1)} ${(r * 0.7).toFixed(1)}l${(-r * 0.9).toFixed(1)} ${(r * 0.7).toFixed(1)}Z`; } for (const g of [-1, 1]) { const w = (26 + 80 * Math.sqrt(u)) * k; b += PE.smoothPath([[x + g * 6, y + 4], [x + g * w * 0.6, y - 34 * k * (1 - u * 0.4)], [x + g * w, y - 14 * k], [x + g * w * 1.1, y + 6], [x + g * w * 0.4, y + 9]], true, 0.9); } }); return `<path d="${b}" fill="${PE.M.ashL}" opacity="${(0.5 * (1 - u)).toFixed(2)}"/><path d="${a}" fill="${PE.M.earthD}" stroke="${PE.E.ink}" stroke-width="1.5" opacity="${(1 - u * u).toFixed(2)}"/>`; };

// ================================================================ 2  TEETH: beamY = the rake's beam now, twigs 0 (still down at the right) .. 1 (up and out), light 0..1 the line of fire on her eye
export function teeth(st = {}) {
  const t = st.t ?? 0, q = V.TEETH, R = HO.room("TEETH", { t, ...(st.room ?? {}) }), g = PG.girl("peek", { t, light: -1, ...(st.girl ?? {}), head: { x: 648, y: 1090, k: 770, ...(st.girl?.head ?? {}) } }), y = st.beamY ?? q.beam.y, li = st.light ?? 0, tw = st.twigs ?? 1, id = PE.uid("ray");
  const r = TL.rake({ ...q, y }, { view: "beam", light: li, t }), [ex, ey] = g.at.eyeL && Math.abs(g.at.eyeL[0] - 540) < Math.abs((g.at.eyeR?.[0] ?? 9e3) - 540) ? g.at.eyeL : g.at.eyeR ?? [560, 1060];
  const ray = li > 0 ? `<clipPath id="${id}"><path d="M395 -60H720V1980H395Z"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:screen"><path d="M250 ${ey + 330}L${ex - 105} ${ey - 80}L${ex + 175} ${ey - 118}L${ex + 200} ${ey + 34}L330 ${ey + 520}Z" fill="${PE.M.lit}" opacity="${(0.2 * li).toFixed(2)}"/><path d="M270 ${ey + 360}L${ex - 80} ${ey - 44}L${ex + 140} ${ey - 74}L${ex + 156} ${ey + 8}L320 ${ey + 470}Z" fill="${PE.M.rimW}" opacity="${(0.15 * li).toFixed(2)}"/></g>` : "";
  const b = tw < 1 ? TL.broom({ mid: [900 + 1150 * tw, 700 - 260 * tw], l: 1650, rot: 180 - 130 * tw }, { t, big: true, sway: 16 * tw, rim: -1, rimCol: PE.M.rimW }).svg : "";
  // she stands right behind the girl: the red skirt from edge to edge, a step darker than the child, its hem on the floor
  const skirt = `<g transform="translate(-30 -250) scale(1.18)">${CL.skirtWall({ x: 540, y: 1330, w: 1500, t, swing: 3, side: -1, clack: st.clack }).svg}</g><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PE.E.vig}" stop-opacity=".48"/><stop offset=".45" stop-color="${PE.E.vig}" stop-opacity=".2"/><stop offset="1" stop-color="${PE.E.vig}" stop-opacity=".42"/></linearGradient><rect x="-60" y="-60" width="1200" height="1460" fill="url(#${id}s)"/>`;
  const foot = q.beam.h / 2 + q.teeth.l + y, S = q.teeth.x.map((x) => shadow(x, Math.min(1500, 1330 + 10), 90, 0.4 * clamp((y + 300) / 800))).join("");
  return cam(st.push ?? 0, [560, 1050], 0.055, R.out + R.back + skirt + R.glow + S + g.all + ray + r.svg + crumbs(q.teeth.x.map((x) => [x, Math.min(foot, 1420)]), st.hit ?? -1, 1.5, 3) + b + R.mid + R.front + R.light, st.d ?? [0, 0]);
}
// ================================================================ 3  FACE_IN: u 0 below the beam .. 1 in place, head = numbers of herHead
export function faceIn(st = {}) {
  const t = st.t ?? 0, R = HO.room("FACE_IN", { t, ...(st.room ?? {}) }), h = HER.her("faceIn", { t, u: st.u ?? 1, suck: st.suck, talk: st.talk }, st.head ?? {}), B = V.FACE_IN.beam.y1;
  return cam(st.push ?? 0, [540, 940], 0.07, R.out + h.back + R.back + R.glow + h.front + R.mid + R.front + crumbs([[300, B + 40], [470, B + 30], [640, B + 36], [790, B + 44]].map(([x, y]) => [x, y + 520 * (st.brush ?? -1) ** 2]), st.brush ?? -1, 1, 5) + h.dust + R.light, st.d);
}
// ================================================================ 4  VALLEY dead: ash 0..1
export function valley(st = {}) {
  const t = st.t ?? 0, S = WI.place("VALLEY", { t, variant: "dead", ash: st.ash ?? 1, ...(st.place ?? {}) }), L = V.VALLEY.last;
  return cam(st.push ?? 0, [L.x - 90, L.y - 160], 0.07, S.back + S.mid + S.front + S.glow + S.light, [0, -26 * (st.push ?? 0)]);
}
// ================================================================ 5  FALL: u of the fall, spin deg of the skirt, feet 0..1 pulled in
export function fall(st = {}) {
  const t = st.t ?? 0; PE.mood("hearth"); let room = "";
  if ((st.u ?? 1) > 0.42) { const r = HO.roomAbove({ t, fire: 0.45 }), s = BO.body("skirtAbove", { t, rot: st.spin ?? 0, clack: st.clack, swing: 6 }), f = PG.girl("feetTable", { t, u: st.feet ?? 0 }); room = r.svg + s.back + s.front + f.all + r.at.tableTop + s.tools + r.light; }
  PE.mood("valley"); const S = WI.place("FALL", { t, u: st.u ?? 1, room });
  return cam(st.push ?? 0, [650, 1290], 0.13, S.back + S.mid + S.front + S.glow + S.light);
}
// ================================================================ 6  BOOK: broom in her fist is set down (set 0..1), lean 0..1 her hand lets go
const BK = { end: [628, 1660], tips: [1002, 338] };
export function book(st = {}) {
  const t = st.t ?? 0, R = HO.room("BOOK", { t, ...(st.room ?? {}) }), a = 1 - (st.set ?? 1), kn = (st.knock ?? 0) * 7, at = ([x, y], w) => [x + 34 * a + kn * (w ? 1 : -0.2), y - 170 * a], pose = { end: at(BK.end, 0), tips: at(BK.tips, 1) }, b = TL.broom(pose, { t, rim: -1, rimCol: PE.M.rimW, sway: st.sway ?? 0 }), g0 = b.at.grip(0.55), deg = Math.atan2(BK.tips[1] - BK.end[1], BK.tips[0] - BK.end[0]) * 180 / Math.PI;
  const h = HER.her("read", { t, x: 575, lean: st.lean ?? 0, broomAt: [g0.x, g0.y], pole: deg, book: { x: 285, y: 700 }, ...(st.her ?? {}) }, st.head ?? {}), g = PG.girl("underTable", { t, hand: 0, light: 1, broom: pose, ...(st.girl ?? {}) }), id = PE.uid("bk");
  // the fire at the right lights the wall behind the twigs: black on orange
  const halo = `<radialGradient id="${id}"><stop offset="0" stop-color="${PE.M.lit}" stop-opacity=".62"/><stop offset=".55" stop-color="${PE.M.lit}" stop-opacity=".26"/><stop offset="1" stop-color="${PE.M.lit}" stop-opacity="0"/></radialGradient><ellipse cx="${pose.tips[0] + 10}" cy="${pose.tips[1] + 190}" rx="300" ry="430" fill="url(#${id})"/>`;
  return cam(st.push ?? 0, [540, 1180], 0.05, R.out + R.back + R.glow + h.back + h.front + halo + R.mid + h.at.holdBook + g.back + shadow(BK.end[0] + 8, 1664, 54, 0.42 * (1 - a)) + h.at.fist.back + b.svg + h.at.fist.front + g.hands + R.front + h.dust + R.light);
}
// ================================================================ 7  PAGE: tip [x, y] of the finger, lift, tap
const PB = { ...V.PAGE.book, rows: 8, struck: 0.45 };
export function page(st = {}) {
  const t = st.t ?? 0, R = HO.room("PAGE", { t, ...(st.room ?? {}) }), bk = HER.book({ ...PB, t, ...(st.book ?? {}) }), f = HER.her("finger", { t, tip: st.tip ?? V.PAGE.finger.from, lift: st.lift ?? 0, tap: st.tap ?? 0 });
  return cam(st.push ?? 0, st.at ?? [500, 900], 0.055, R.out + R.back + R.glow + R.mid + bk.back + (bk.front ?? "") + f.hands + R.front + R.light);
}
// ================================================================ 8  EYE_ROLL: away 0..1 the one eye on the table's edge, turn 0..1 the page
// both eyes run along the lines of the book (screen right, down) in small stops; `away` takes only the screen-left one off, down and left, and it swells a little
const eyes8 = (st) => { const sc = (st.scan ?? 0) * 0.62 % 1, ln = sc < 0.82 ? Math.floor(sc / 0.82 * 5) / 4 : 1 - ease(sc, 0.82, 1), rd = [0.2 + 0.55 * ln, 0.72], a = st.away ?? 0, an = lerp(0.35, 2.02, a), far = [1.36 * Math.cos(an), 1.4 * Math.sin(an)], m = clamp(a * 4);
  return { eyeR: rd, eyeL: [lerp(rd[0], far[0], m), lerp(rd[1], far[1], m)], eyeReach: 1.5, eyePull: [a, 0], eyeScale: [1.18 + 0.34 * clamp(a * 1.4), 1.18] }; };      // it rolls along the lower lid into the far corner
// what it looks at: the top of the girl's blond head and two fingers on the near edge of the table, at the bottom of the picture beside the book
function peekHair(t, up, hold) {
  const M = PE.M, y = 1622 + 190 * (1 - up) + (hold ? 0 : 3 * Math.sin(t * 2.6)), h = girlHead({ x: 84, y: y + 214, k: 410, state: "home", yaw: 166, pitch: -6, roll: 5, t, owner: "girl", rim: { side: 1, col: M.rimW, a: 0.8 } }), x = 322, z = y + 74;
  // the hand from behind: the back of a mitten, two round fingers laid over the wood
  const hand = PE.smoothPath([[x - 40, z + 400], [x - 34, z + 150], [x - 47, z + 92], [x - 40, z + 34], [x - 33, z + 8], [x - 14, z - 4], [x + 3, z + 12], [x + 7, z + 40], [x + 13, z + 22], [x + 31, z + 12], [x + 47, z + 28], [x + 50, z + 62], [x + 50, z + 96], [x + 36, z + 150], [x + 36, z + 400]], true, 0.8), cuff = PE.smoothPath([[x - 58, z + 152], [x - 10, z + 142], [x + 52, z + 150], [x + 66, z + 400], [x - 70, z + 400]], true, 0.4), cd = PE.smoothPath([[x + 22, z + 147], [x + 52, z + 150], [x + 66, z + 400], [x + 30, z + 400]], true, 0.4), sh = PE.smoothPath([[x + 44, z + 400], [x + 54, z + 100], [x + 50, z + 62], [x + 47, z + 28], [x + 36, z + 18], [x + 34, z + 70], [x + 18, z + 120], [x + 14, z + 400]], true, 0.7);
  return `<g>${shadow(120, y + 60, 200, 0.42)}${shadow(x + 6, z + 34, 62, 0.4)}<path d="${hand}" fill="${M.skin}" stroke="${PE.E.ink}" stroke-width="11" stroke-linejoin="round" paint-order="stroke"/><path d="${sh}" fill="${M.skinS}"/><path d="${cuff}" fill="${M.dress}" stroke="${PE.E.ink}" stroke-width="11" stroke-linejoin="round" paint-order="stroke"/><path d="${cd}" fill="${M.dressD}"/>${h.back}${h.front}</g>`;
}
export function eyeRoll(st = {}) {
  const t = st.t ?? 0, R = HO.room("EYE_ROLL", { t, ...(st.room ?? {}) }), h = HER.her("eyeRoll", { t, away: st.away ?? 0, scan: st.scan }, { ...eyes8(st), ...(st.head ?? {}) }), bk = HER.book({ x: 735, y: 1810, w: 900, tilt: 0.42, thick: 0.05, t, rows: 7, turn: st.turn ?? 0, struck: 0.6 }), z = st.zoom ?? 0;
  return cam(1, [166, 860], 0.02 * (st.push ?? 0) + 0.155 * z, R.out + R.back + R.glow + h.back + h.front + R.mid + R.front + bk.svg + peekHair(t, st.peek ?? 1, st.hold) + h.dust + R.light, [80 * z, -90 * z]);
}
// ================================================================ 9  THEFT: reach, u (the broom sinks), catch, snap = seconds since the twig broke
const TH0 = { end: [560, 1500], tips: [800, 60] }, TH1 = { end: [-300, 1395], tips: [990, 1425] };
export function theft(st = {}) {
  const t = st.t ?? 0, u = st.u ?? 0, c = st.catch ?? 0, R = HO.room("THEFT", { t, ...(st.room ?? {}) }), L = 1430, a = lerp(-80.5, 4.5, u), dir = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], tips = [lerp(TH0.tips[0], TH1.tips[0], u) + 90 * Math.sin(Math.PI * u), lerp(TH0.tips[1], TH1.tips[1], u) - 60 * Math.sin(Math.PI * u) * (1 - u)], pose = { end: [tips[0] - dir[0] * L, tips[1] - dir[1] * L], tips }, on = (v) => [lerp(pose.end[0], tips[0], v), lerp(pose.end[1], tips[1], v)];
  const g = PG.girl("steal", { t, light: 1, reach: st.reach ?? 1, u, catch: c, broom: pose, a: on(lerp(0.22, 0.37, u)), b: on(lerp(0.42, 0.55, u)), under: [on(0.9)[0], on(0.9)[1] + 58], ...(st.girl ?? {}) }), b = TL.broom(g.at.broom, { t, big: true, sway: st.sway ?? 0, rim: 1, rimCol: PE.M.rimW });
  const hem = BO.body("hemBack", { t, x: 640, y: 1040, w: 1080, swing: 4, only: "shoe", ...(st.hem ?? {}) }), s = st.snap ?? -1, sx = 930 + 150 * s, sy = 1500 - 260 * s + 760 * s * s;
  const bit = s >= 0 && s < 0.5 ? `<path d="M-34 5L4 -6L36 -3L6 5Z" transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${(-30 + 420 * s).toFixed(1)})" fill="${PE.M.twig}" stroke="${PE.E.ink}" stroke-width="3"/>` : "";
  return cam(st.push ?? 0, [480, 1000], 0.05, R.out + R.back + R.glow + hem.svg + R.mid + shadow(360, 1660, 330, 0.34) + shadow(850, 1650, 170, 0.36 * u) + g.back + b.svg + bit + g.front + g.hands + R.front + R.light);
}
// ================================================================ 10  AIR: reach, close, shut (the book)
export function air(st = {}) {
  const t = st.t ?? 0, R = HO.room("AIR", { t, ...(st.room ?? {}) }), h = HER.her("read", { t, x: 400, y: 545, k: 560, lean: 1, shut: st.shut ?? 1, book: { x: 300, y: 1010, w: 470 } }, st.head ?? {}), a = HER.her("air", { t, reach: st.reach ?? 1, close: st.close ?? 0 });
  return cam(st.push ?? 0, [660, 900], 0.05, R.out + R.back + R.glow + h.back + h.front + R.mid + h.at.holdBook + shadow(760, 1165, 150 * (st.reach ?? 1), 0.32) + `<g transform="translate(${AIRD[0]} ${AIRD[1]})">${a.hands}</g>` + R.front + h.dust + R.light);
}
const AIRD = [170, 40];
// ================================================================ 11  BAG: open 0..1, veil 0..1 the dust before us
export function bag(st = {}) {
  const t = st.t ?? 0, R = HO.room("BAG", { t, ...(st.room ?? {}) }), h = HER.her("bag", { t, open: st.open ?? 0, blow: st.blow }, { ...(st.head ?? {}) }), r = h.at.holeR ?? 160, c = st.close ?? 0;
  return cam(st.push ?? 0, [540, 800], 0.13, R.out + R.back + R.glow + h.back + h.front + R.mid + R.front + h.dust + dustVeil(t, st.veil ?? 0, { from: h.at.hole, r: r * 0.95, grow: st.grow ?? 1, close: c, keep: r * lerp(1.85, 0.3, clamp(c * 2)) }) + R.light, st.d);
}
// ================================================================ 12  DRAG: table 0..1, pull (skirt), hook 0 (above) .. 1 (the teeth hold the edge), bend 0..1 the girl over the broom
export function drag(st = {}) {
  const t = st.t ?? 0, tb = st.table ?? 0, R = HO.room("DRAG", { t, table: tb, ...(st.room ?? {}) }), hk = R.at.hook, up = 1 - (st.hook ?? 1), H = [hk[0] + 90 * up, hk[1] - 520 * up], w = BO.body("skirtWall", { t, pull: st.pull ?? tb, hook: H, clack: st.clack }), g = PG.girl("uncovered", { t, u: st.bend ?? 0, light: -1, ...(st.girl ?? {}) }), b = TL.broom(g.at.broom, { t, dust: 0.6, rim: -1, rimCol: PE.M.rimW }), id = PE.uid("tb"), dk = 0.42 * (1 - clamp(st.lit ?? tb));
  const cx = lerp(V.DRAG.table.from[0], V.DRAG.table.to[0], tb), shade = dk > 0.01 ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${PE.E.vig}" stop-opacity="0"/><stop offset=".12" stop-color="${PE.E.vig}" stop-opacity="${dk}"/><stop offset="1" stop-color="${PE.E.vig}" stop-opacity="${dk}"/></linearGradient><path d="M${cx - 760} 985H1200V1990H${cx - 820}Z" fill="url(#${id})"/>` : "";
  return cam(st.push ?? 0, [430, 1200], 0.05, R.out + R.back + R.glow + w.back + R.mid + w.tools + shadow(390, 1700, 330, 0.4) + g.back + b.svg + g.hands + shade + R.front + dustVeil(t, st.veil ?? 0, { from: [540, 820], r: 250, out: st.out ?? 0, close: st.closeA > 0.02 ? 1 : 0, closeA: Math.min(0.99, st.closeA ?? 0), a: 0.95 * clamp((st.veil ?? 0) * 1.5) }) + R.light, st.d);
}

// ================================================================ THE ACTING. s = seconds inside the shot; every number that sounds comes from hits()
const word = (x, id, w, d) => x.word(id, w) ?? d;
export function hits(x) {
  const T = x.T, c = x.cues, one = (v) => [].concat(v)[0], B = one(c.lean);
  return {
    step1: T["1"] + 0.12, turn1: one(c.stop1) - TL.TURN, stop1: one(c.stop1), twigsUp2: T["2"] + 0.02, tock2: one(c.tock), brush3: T["3"] + 0.62, suck3: T["3"] + 1.45, roof5: T["5"] + 1.2, hem5: [T["5"] + 1.62, T["5"] + 2.0], feet5: T["5"] + 1.95,
    knock6: B, letgo6: word(x, "L06", "hand.", B + 1.28), lick7: T["7"] + 0.08, finger7: [word(x, "L07", "Father.", 16.96), word(x, "L07", "Mother.", 18.33), word(x, "L07", "little", 19.1)], tap7: [word(x, "L07", "little", 19.1) + 0.02, word(x, "L07", "little", 19.1) + 0.22], still8: one(c.hold), page8: one(c.page),
    grab9: T["9"] + 0.4, snap9: one(c.snap), shut10: T["10"] + 0.2, air10: [one(c.air1), one(c.air2)], string11: one(c.string), blast11: one(c.string) + 0.12, hook12: one(c.hook), scrape12: [one(c.hook) + 0.12, one(c.hook) + 1.3], bowls12: [one(c.hook) + 0.62, one(c.hook) + 0.86],
  };
}
const D = {
  1(s, t, x, H) {
    const st = H.stop1 - x.t0, tr = (s - st + TL.TURN) / TL.TURN;
    return door({ t: s + 0.1, push: s / 2.87, turn: tr, dim: 0.62,
      her: { step: clamp(0.18 + s / 0.42), headDy: 34 * out3(s, 0, 0.6), headDx: 0, clack: [0.2, 0.45] },
      herHead: { spots: 0.35 + 0.3 * ease(s, st - 0.4, st + 0.5), eyeL: keys(s, [[0, [0.1, 0.35]], [0.9, [0.1, 0.35]], [1.35, [0.5, 0.75]], [2.9, [0.45, 0.8]]]), eyeR: keys(s, [[0, [-0.5, -0.3]], [0.35, [0.75, 0.1]], [1.0, [0.6, 0.7]], [1.7, [0.6, 0.7]], [2.2, [-0.35, 0.75]]]) },
      girl: { look: keys(s, [[0, [0, 0]], [0.42, [0, 0]], [0.52, [0.9, -0.2]], [1.15, [0.9, 0.6]], [1.66, [0.9, 0.6]], [1.76, [0, 0]]]), blink: pulse(s, 1.62, 0.16) > 0.25 ? 1 : 0, shake: 1.6 + 1.6 * ease(s, 0.5, 1.2), head: { yaw: 10 + 12 * ease(s, 0.58, 0.95) - 14 * ease(s, 1.78, 2.05), roll: 2.5 * ease(s, 0.6, 1) - 2.5 * ease(s, 1.8, 2.1) } } });
  },
  2(s, t, x, H) {
    const k = H.tock2 - x.t0, hit = s - k, thr = word(x, "L02", "slip", 4.84) - x.t0, fallU = clamp((s - (k - 0.42)) / 0.42), y = lerp(-1010, V.TEETH.beam.y, fallU * fallU) - (hit > 0 ? 16 * Math.sin(Math.min(1, hit / 0.16) * Math.PI) * (hit < 0.16 ? 1 : 0) : 0), sh = pulse(s, k, 0.34);
    return teeth({ t: t, push: s / 2.67, twigs: Math.pow(clamp((s + 0.03) / 0.52), 2.1), beamY: y, hit, d: [2 * sh * Math.sin(s * 71), 7 * sh * Math.sin(s * 88)], light: ease(s, thr - 0.05, thr + 0.4) * (0.88 + 0.12 * Math.sin(s * 23) * Math.sin(s * 9)), room: { shake: 6 * sh },
      girl: { look: keys(s, [[0, [0.8, 0.4]], [0.3, [0.5, -0.7]], [k - 0.12, [0.3, -0.8]], [k + 0.1, [0, 0]], [k + 0.8, [0, 0]], [k + 0.9, [-0.7, 0.1]], [k + 1.35, [-0.7, 0.1]], [k + 1.45, [0.05, 0]]]), blink: hit > -0.02 && hit < 0.13 ? 1 : pulse(s, k + 0.42, 0.15) > 0.25 ? 1 : 0, shake: 2.2, dy: 16 * pulse(s, k, 0.45) } });
  },
  3(s, t, x, H) {
    const pe = word(x, "L03", "Pesta.", 6.95) - x.t0, pl = word(x, "L03", "plague.", 7.81) - x.t0;
    return faceIn({ t, u: clamp(s / 1.4), push: s / 2.97, brush: s > 0.62 ? s - 0.62 : -1, suck: s < 1.45 ? undefined : 0.35 + 0.55 * Math.sin(Math.PI * clamp((s - 1.45) / 1.1)) ** 2,
      head: { eyeL: [0.02, 0.08 + 0.02 * Math.sin(s * 3)], eyeR: keys(s, [[0, [-0.7, 0.6]], [0.35, [0.7, 0.8]], [0.75, [0.9, -0.5]], [1.1, [-0.2, -0.9]], [pe + 0.1, [-0.04, 0.08]]]), slit: [lerp(0.6, 0.22, ease(s, 0.6, 1.5)), lerp(0.7, 0.22, ease(s, pe, pe + 0.4))], spots: 0.3 + 0.5 * ease(s, pl - 0.1, pl + 0.6) } });
  },
  4(s, t) { return valley({ t, push: s / 2.4, ash: lerp(0, 1, clamp((s - 0.15) / 1.75)) }); },
  5(s, t, x) {
    const u = s < 1.2 ? 0.55 * s / 1.2 : 0.55 + 0.45 * clamp((s - 1.2) / 0.8), a = x.t0;
    return fall({ t, u, spin: lerp(-26, 14, inOut(s, 1.1, 2.6)), feet: keys(s, [[0, 0], [1.9, 0], [2.08, 0.35], [2.16, 0.35], [2.38, 1]]), push: ease(s, 1.5, 2.75), clack: [a + 1.62, a + 2.0] });
  },
  6(s, t, x, H) {
    const k = H.knock6 - x.t0, g = H.letgo6 - x.t0, kn = s > k ? Math.exp(-(s - k) * 13) * Math.cos((s - k) * 44) : 0;
    return book({ t, push: s / 2.83, set: Math.pow(clamp(s / k), 1.7) * (0.5 + 0.5 * clamp(s / k)), knock: kn, sway: s > k ? 7 * Math.exp(-(s - k) * 5) * Math.sin((s - k) * 19) : -3 * Math.sin(Math.PI * clamp(s / k)), lean: keys(s, [[0, 0], [g - 0.16, 0.3], [g + 0.04, 0.62], [g + 0.5, 1]]),
      head: { eyeR: keys(s, [[0, [-0.55, 0.8]], [0.5, [0.4, 0.9]], [k + 0.1, [0.45, 0.9]], [k + 0.5, [-0.55, 0.8]]]) },
      girl: { look: keys(s, [[0, [0.5, -0.8]], [0.35, [0.7, -0.6]], [k - 0.1, [0.85, 0.35]], [k + 0.45, [0.85, 0.2]], [k + 0.56, [0.5, -0.95]], [g - 0.05, [0.5, -0.95]], [g + 0.08, [0.9, 0.15]]]), blink: pulse(s, k + 0.02, 0.14) > 0.25 || pulse(s, g + 0.02, 0.13) > 0.25 ? 1 : 0, head: { yaw: 16 + 8 * ease(s, k - 0.1, k + 0.2) + 10 * ease(s, g + 0.1, g + 0.4), pitch: -5 * ease(s, k + 0.6, k + 0.8) + 7 * ease(s, g + 0.12, g + 0.4), roll: -3 * ease(s, k + 0.6, k + 0.85) + 3 * ease(s, g + 0.12, g + 0.4) }, shake: 1.2 } });
  },
  7(s, t, x, H) {
    const W = H.finger7.map((v) => v - x.t0), bk = HER.book({ ...PB, t }), row = (i) => { const p = bk.at.row(-1, i); return [p[0] + 40, p[1] + 26]; }, R = [2, 4, 6].map(row), off = [1240, 1000];
    const tip = keys(s, [[0.12, off], [W[0] - 0.06, R[0]], [W[0] + 0.55, R[0]], [W[1] - 0.05, R[1]], [W[1] + 0.4, R[1]], [W[2] - 0.03, R[2]]]), along = s > W[0] && s < W[1] ? 46 * ease(s, W[0], W[0] + 0.5) * (1 - ease(s, W[0] + 0.6, W[1])) : s > W[1] ? 46 * ease(s, W[1], W[1] + 0.35) * (1 - ease(s, W[1] + 0.4, W[2])) : 0;
    const lift = Math.max(1 - ease(s, W[0] - 0.22, W[0] - 0.02), 0.45 * Math.sin(Math.PI * clamp((s - W[0] - 0.55) / (W[1] - W[0] - 0.6))), 0.45 * Math.sin(Math.PI * clamp((s - W[1] - 0.4) / (W[2] - W[1] - 0.43))));
    return page({ t, push: s / 3.37, at: [560, 760], tip: [tip[0] + along, tip[1]], lift, tap: clamp((s - W[2] + 0.02) / 0.42) });
  },
  8(s, t, x, H) {
    const h0 = H.still8 - x.t0 + 0.08, pg = H.page8 - x.t0, tt = x.t0 + (s < h0 ? s : h0 + Math.max(0, s - pg)), tl = x.talk("L08", t);
    return eyeRoll({ t: tt, push: ease(s, 0, 3.3), scan: tt - x.t0 + 0.2, away: s < pg ? inOut(s, h0 - 0.66, h0) : 1 - out3(s, pg + 0.1, pg + 0.3), zoom: ease(s, h0 - 0.3, h0 + 0.5), hold: s > h0 - 0.05 && s < pg + 0.1, turn: inOut(s, pg - 0.04, pg + 0.52), head: tl > 0 ? { talk: tl } : {} });
  },
  9(s, t, x, H) {
    const c = H.snap9 - x.t0, u = s < c - 0.38 ? 0.62 * ease(s, 0.42, c - 0.3) / Math.max(0.01, ease(c - 0.38, 0.42, c - 0.3)) : lerp(0.62, 1, Math.pow(clamp((s - c + 0.38) / 0.38), 1.7)), a = s - c;
    return theft({ t, push: s / 2.47, reach: ease(s, 0, 0.4), u, catch: ease(s, c - 0.2, c), snap: a, sway: a > 0 ? 9 * Math.exp(-a * 6) * Math.sin(a * 26) : 0, hem: { clack: [x.t0 + 1.9] },
      girl: { look: keys(s, [[0, [0.8, -0.3]], [0.42, [0.8, -0.3]], [c - 0.35, [0.7, 0.3]], [c - 0.05, [0.75, 0.8]], [c + 0.16, [0.75, 0.8]], [c + 0.26, [0.35, -0.95]]]), breath: a > 0 ? 0 : 1, blink: pulse(s, c - 0.02, 0.12) > 0.3 ? 1 : 0, head: { pitch: 12 + 6 * ease(s, 0.5, c) - 16 * ease(s, c + 0.24, c + 0.44), yaw: 30 - 6 * ease(s, c + 0.24, c + 0.5) } } });
  },
  10(s, t, x, H) {
    const [a, b] = H.air10.map((v) => v - x.t0), cl = Math.max(clamp((s - a) / 0.1) * (1 - ease(s, a + 0.34, a + 0.6)), clamp((s - b) / 0.1));
    return air({ t, push: s / 2, shut: ease(s, 0.02, 0.2), reach: keys(s, [[0.06, 0], [a - 0.06, 1]]), close: cl,
      head: { eyeL: keys(s, [[0, [-0.75, 0.75]], [b + 0.12, [-0.75, 0.75]], [b + 0.24, [0.95, 0.75]]]), eyeR: [-0.55, 0.8], lid: [s > b + 0.12 ? 0 : 0.25, 0.25] } });
  },
  11(s, t, x, H) {
    const k = H.string11 - x.t0, o = out3(s, k, k + 0.42), v = 0.62 * ease(s, k + 0.3, k + 1.15) + 0.33 * ease(s, 1.5, 1.9), sh = s > k ? Math.exp(-(s - k) * 1.6) : 0;
    return bag({ t, push: 0.12 * ease(s, 0, k) + 0.88 * Math.pow(clamp((s - k) / (1.967 - k)), 1.25), open: s < k ? 0.05 + 0.04 * Math.sin(s * 62) * ease(s, 0.02, 0.2) : Math.max(0.07, o), veil: v, grow: ease(s, k + 0.1, k + 0.95), close: clamp((s - 1.5) / 0.46), d: [10 * sh * Math.sin(s * 67), 10 * sh * Math.cos(s * 81)], room: { fire: 0.35 - 0.28 * ease(s, k, k + 0.3), dust: ease(s, k + 0.2, 1.6), shake: 5 * sh },
      head: { pourAmt: 0.3 * ease(s, k, k + 0.25) + 0.16 * ease(s, k + 0.36, k + 1.1), ...(s < k ? { eyeL: [0, 0.05], eyeR: [0, 0.05], suck: 0.5 + 0.5 * Math.sin(s * 48) } : {}) } });
  },
  12(s, t, x, H) {
    const k = H.hook12 - x.t0, hit = pulse(s, k, 0.3), tb = inOut(s, k + 0.1, k + 1.4), be = ease(s, k + 0.95, k + 1.6);
    return drag({ t, push: s / 2.17, veil: 0.95 * (1 - ease(s, -0.04, 0.72)), closeA: 0.8 * (1 - ease(s, 0, 0.3)), out: 0.08 + 0.92 * out3(s, 0, 0.75), hook: Math.pow(clamp((s - k + 0.25) / 0.25), 2), table: tb, pull: tb, lit: ease(s, k + 0.35, k + 0.95), bend: be, d: [5 * hit * Math.sin(s * 70), 6 * hit * Math.sin(s * 85)], room: { shake: 5 * hit }, clack: [x.t0 + k + 0.5, x.t0 + k + 1.1],
      girl: { look: keys(s, [[0, [0.2, -0.9]], [k, [0.7, -0.8]], [k + 0.6, [0.95, -0.4]], [k + 0.95, [0.5, -0.9]], [k + 1.5, [0.2, -0.8]]]), blink: 0, shake: 2 } });
  },
};
export function draw(shot, t, x) { const f = D[shot]; if (!f) throw new Error(`scene a: no shot ${shot}`); return f(t - x.t0, t, x, hits(x)); }
export const SHOTS = Object.keys(D);
