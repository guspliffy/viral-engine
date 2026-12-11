// Painted Skin, board slice p3c = shots 40-44 (SHOT-SPEC-P3.md lines 157-249, SHOT-SPEC-P1.md rules, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions;
// the two black windows (93.30-93.70, 102.15-END) are the board's.
// 40 Chen from below: the dark shape falls from her mouth, the heart glow pulses, both hands press the silk on Wang's open robe; 41 dawn: Wang opens his eyes, Chen sob-laughs;
// 42 candle night: Chen at the dressing table (brush at the brow), Wang sits up watching; 43 Wang's face, cut to the bronze mirror (the red brush tip); 44 she turns, smiles, blows out the candle.
// Frame order: set back -> floor pool -> people far to near (each with bodyLight) -> set mid -> held props -> set front -> set light (faces) -> PK.grade / vignette / grain.
// LOCAL HELPERS (lib gaps, reported): probeHead / placed (head-target placement from a probe draw), beat (the heart pulse).
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { uid, n } from "../../../../tools/svg2d/lib/folklore/stock/draw.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const HH = 25.5;

const chen = preset("wife-pine", { owner: "chen" });
const wang = preset("scholar-blue", { owner: "wang" });
const Ac = actor(chen, { dir: 1 }), Aw = actor(wang, { dir: -1 });
const KNEEL = Ac.kneel(60), SIT_C = Ac.sit(60), SIT_W = Aw.sit(60);

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
// the heart pulse: 0.25 s at each heartbeat cue 88.25 + 0.8 n
const beat = (t) => { if (t < 88.25) return 0; const c = 88.25 + 0.8 * Math.floor((t - 88.25) / 0.8), w = (t - c) / 0.25; return w < 1 ? Math.sin(Math.PI * w) : 0; };

// heart glow, double beat (lub 0, dub +0.22 s) at each heartbeat cue 88.25 + 0.8 n: 1.0 at rest -> 1.25 at the peaks (FIX-PASS D40)
const pls = (t, c, w) => { const q = (t - c) / w; return q > 0 && q < 1 ? Math.sin(Math.PI * q) ** 2 : 0; };
const glow = (t) => { if (t < 88.20) return 0; const c = 88.25 + 0.8 * Math.floor((t - 88.25) / 0.8); return seg(t, 88.20, 88.40) * (1 + 0.25 * Math.max(pls(t, c - 0.04, 0.2), 0.8 * pls(t, c + 0.18, 0.2))); };
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function probeHead(person, pose, at) {
  const keep = LOGS.map((n) => globalThis[n]);
  LOGS.forEach((n) => { globalThis[n] = []; });
  try { drawLayered(person, pose, at); return globalThis.__HEADLOG.at(-1).head.slice(); } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
// head-target placement of a held pose: at.y = hy + P.head k, shifted by the head the figure really draws
const placed = (person, state, hx, hy, k, yaw) => {
  const at0 = { x: hx, y: hy + person.fig.P.head * k, k, yaw, on: "floor" }, h = probeHead(person, state.pose, at0);
  return { x: hx + (hx - h[0]), y: at0.y + (hy - h[1]), k, yaw, on: "floor" };
};
// local lib gap: a glow from BELOW (bodyLight's gradient runs over the whole 7-head body, so a close-up face gets ~0): the person's own
// silhouette as a mask, a vertical gradient in screen px: strongest under the chin, half strength on the body, 0 above the cheeks (normal blend: a screen of red barely moves pale skin)
function underGlow(person, pose, at, { y: [yTop, yChin, yBody], col, a }) {
  if (!(a > 0)) return "";
  const keep = LOGS.map((l) => (Array.isArray(globalThis[l]) ? globalThis[l].length : -1)), k = at.k;
  const body = drawLayered(person, pose, at);
  LOGS.forEach((l, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[l])) globalThis[l].length = keep[i]; });
  const X0 = at.x - 4 * k, Y0 = at.y - 10 * k, WW = 8 * k, HH2 = 11 * k, gid = uid("ug"), mid = uid("um"), fid = uid("uf");
  const span = yBody - yTop, st = (y, o) => `<stop offset="${n((y - yTop) / span * 100) / 100}" stop-color="${col}" stop-opacity="${(a * o).toFixed(4)}"/>`;
  return `<defs><filter id="${fid}" color-interpolation-filters="sRGB" x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(HH2)}" filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`
    + `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(HH2)}"><g filter="url(#${fid})">${body}</g></mask>`
    + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(yTop)}" x2="0" y2="${n(yBody)}">${st(yTop, 0)}${st(yTop + 0.55 * (yChin - yTop), 0.25)}${st(yChin, 1)}${st(yBody, 0.12)}</linearGradient></defs>`
    + `<g style="mix-blend-mode:normal" mask="url(#${mid})"><rect x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(HH2)}" fill="url(#${gid})"/></g>`;
}
const toHH = (at, X, Y, z = 0) => [(X - at.x) / at.k, (at.y - Y) / at.k, z];
// FIX-PASS D43: put the brush's RED TIP (not the grip) on a screen point. A hand's grip + angle is read like holdProp does (quiet logs), the tip is 15.5 cm
// along the prop's down axis (PP.brush: butt -8.5 .. bristles end 15.5, kp px per cm), the grip target is corrected 3 times by the tip error. LOCAL helper (lib gap).
const BRUSH_TIP = 15.5;
function quietHand(person, pose, at, side) {
  const keep = LOGS.map((n2) => globalThis[n2]);
  LOGS.forEach((n2) => { globalThis[n2] = []; });
  try { drawLayered(person, pose, at); const own = `${person.fig.owner ?? person.owner}.${side}`; return globalThis.__HANDLOG.filter((e) => e.owner === own).at(-1); } finally { LOGS.forEach((n2, i) => { globalThis[n2] = keep[i]; }); }
}
function tipFit(A, person, base, side, at, kp, tipPx, o, tilt = 0) {
  let gx = tipPx[0], gy = tipPx[1] - BRUSH_TIP * kp * 0.2, st = null;
  for (let i = 0; i < 4; i++) {
    st = reachTo(A, base, side, () => toHH(at, gx, gy, 0), o);
    const a2 = { ...at, x: at.x + st.x * at.k, yaw: st.Y }, h = quietHand(person, st.pose, a2, side);
    const ang = Math.atan2(h.tip[0] - h.wrist[0], -(h.tip[1] - h.wrist[1])), r = ang + Math.PI + (tilt * Math.PI) / 180;   // rot0 180 + tilt
    const tx = h.grip[0] - BRUSH_TIP * kp * Math.sin(r), ty = h.grip[1] + BRUSH_TIP * kp * Math.cos(r);
    gx += tipPx[0] - tx; gy += tipPx[1] - ty;
  }
  return { st: reachTo(A, base, side, () => toHH(at, gx, gy, 0), o), gx, gy };
}
// the room set from PB (people are drawn by the slice between back and mid)
const room = (v, t, o) => PB.bedroom(v, t, o);

// ================================================================================================ shot 40
const C40 = {};
function draw40(t, x) {
  const th = mood(40), u = t - x.t0, dur = x.t1 - x.t0, L = light(x), lamp = PW.lampLevel(L.level("lamp", t), t);
  const v = PW.view("s3-chen-below", { F: lerp(1800, 1860, ease(u / dur)) });
  const k = 561, ks = { ...play(2.1 + u, KNEEL), Y: 0 };
  const expr = t < 88.00 ? { state: "shut" } : t < 88.15 ? { state: "talk", talk: 0.9, blink: 1 } : { state: "shut" };
  const press = seg(t, 88.80, 89.15), pitch = lerp(12, 17, press);
  const base = { ...ks, pose: { ...ks.pose, pitch, head: { ...(ks.pose.head ?? {}), nod: lerp(4, -1, press) }, expr } };
  C40.at ??= placed(chen, { ...play(2.1, KNEEL), pose: { ...play(2.1, KNEEL).pose, pitch: 12, head: { nod: 4 } }, Y: 0 }, 540, 900, k, 0);
  const at = { ...C40.at };
  // FIX-PASS D40 / S11: both forearms straight, parallel, pressing down out of the frame bottom. The hands are aimed far below the frame, straight
  // under each shoulder (R 226 / L 854), arm cap 0.995 (a straight arm), from the first frame: no crossed -> spread blend, no elbow flip.
  // The press = the lean (pitch 12 -> 17) 88.80-89.15.
  const rR = toHH(at, 226 - 400, 2640), rL = toHH(at, 854 - 400, 2640), ro = { t, t0: -3, ramp: 0.05, pose: "open", step: false, reach: 0.995 };
  let st = reachTo(Ac, base, "R", () => rR, ro);
  st = reachTo(Ac, st, "L", () => rL, ro);
  const at2 = { ...at, x: at.x + st.x * k };
  const silk = holdProp(chen, st.pose, at2, "R", PP.holdSpec("silk", k / HH, { drape: 0 }));
  const wom = drawLayered(chen, st.pose, at2);
  const hd = probeHead(chen, st.pose, at2), g = glow(t);
  // the glow from below: #ff6a4a under the chin and cheeks, 0 above the cheeks; 1.0 -> 1.25 on each beat (glow())
  const lit = bodyLight(chen, st.pose, at2, { from: [100, 0], col: PK.E.lamp, a: 0.3 })
    + underGlow(chen, st.pose, at2, { y: [hd[1] - 0.02 * k, hd[1] + 0.42 * k, 1920], col: "#ff6a4a", a: 0.55 * g });
  // S5: the stock `shut` face paints the tear streaks only while the mouth is shut; while she talks (88.00-88.15) they are drawn here, over the mouth
  let tears = "";
  if (t >= 88.00 && t < 88.15) for (const sd of [-1, 1]) {
    const tx = hd[0] + sd * 0.199 * k, ty0 = hd[1] - 0.012 * k, ty1 = hd[1] + 0.15 * k, dy = hd[1] + 0.187 * k;
    tears += `<line x1="${n(tx - sd * 0.01 * k)}" y1="${n(ty0)}" x2="${n(tx)}" y2="${n(ty1)}" stroke="#bfe0ee" stroke-width="${n(0.022 * k)}" stroke-linecap="round"/>`
      + `<path d="M${n(tx)},${n(dy - 0.035 * k)} Q${n(tx + 0.045 * k)},${n(dy + 0.01 * k)} ${n(tx)},${n(dy + 0.03 * k)} Q${n(tx - 0.045 * k)},${n(dy + 0.01 * k)} ${n(tx)},${n(dy - 0.035 * k)} Z" fill="#cfeaf4" stroke="#7fb3c9" stroke-width="${n(0.01 * k)}"/>`;
  }
  logSurface({ id: "floor", a: [0, at2.y], b: [1080, at2.y] });
  // Wang's open robe: two lapel shapes across y 1700-1920 meeting in a V at x 540 (robe / robe shade keys, flat ink edge)
  const ink = PK.INK, top = wang.colours.top, topS = wang.colours.topS;
  const robe = `<path d="M-20,1700 L330,1700 L540,1920 L-20,1920 Z" fill="${top}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/><path d="M1100,1700 L750,1700 L540,1920 L1100,1920 Z" fill="${top}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>`
    + `<path d="M330,1700 L540,1920 L440,1920 L250,1700 Z" fill="${topS}" opacity=".7"/><path d="M750,1700 L540,1920 L640,1920 L830,1700 Z" fill="${topS}" opacity=".7"/>`;
  // the dark shape falls from her mouth (head centre + 0.3 hh) to below the frame in 3 f (88.05-88.15)
  let fall = "";
  if (t >= 88.05 && t <= 88.15) { const w = (t - 88.05) / 0.10, y = lerp(900 + 0.3 * k, 2100, w * w); fall = `<ellipse cx="540" cy="${y.toFixed(1)}" rx="56" ry="56" fill="${PK.mix(PK.E.heartGlow, PK.INK, 0.75)}"/>`; }
  const S = room(v, t, { lamp, th, dawn: 0, faces: faceBoxes() });
  const set = S.back + robe + wom + lit + tears + silk.svg + fall + S.mid + S.front + S.light;
  return finish(set, t);
}

// ================================================================================================ shot 41
function draw41(t, x) {
  const th = mood(41), u = t - x.t0, dur = x.t1 - x.t0, L = light(x), lamp = PW.lampLevel(L.level("lamp", t), t);
  const v = PW.view("s3-bed-dawn", { cx: 690, F: lerp(1500, 1540, ease(u / dur)) }), cam = PW.camera(v);
  // Wang: head in bed (calc 690, 959, k 186), eyes shut until 91.00, lids open 91.00-91.33, look to screen left from 91.35, weak voice on L19
  const open = seg(t, 91.00, 91.33), tk = x.talk("L19", t), look = -seg(t, 91.35, 91.55);
  const wexpr = tk > 0.03 ? { state: "talk", talk: 0.6 * tk, blink: 1 - open, look } : { state: "calm", blink: 1 - open, look };
  const wsvg = headInBed(0, { person: wang, x: 690, y: 959, k: 186, dir: -1, door: 1, turn: 0, rise: 99, expr: wexpr, quilt: { a: PK.mix(PK.M.quilt, PB.WARM.quilt, 0.5 * (1 - 0.7 * PK.dawnAmt())) }, body: ((f) => ({ to: [f.x, f.y], kTo: 186 * f.s / cam.project(PW.ANCHORS.s3WangFace).s }))(cam.project([-318, 40, 52])) });   // L1: the sleeper, feet at the bed's foot end
  // Chen: kneeling at [-400, 115], held kneel, yaw +60
  const q = cam.project([-400, 115, 0]), k = HH * q.s, ks = play(2.1 + u, KNEEL);
  // FIX-PASS D41 / S33: Chen's relief reads. 90.40-91.00 calm, hopeful; 91.00-91.80 eyes wide (fear state: he opens his eyes); 91.80-92.50 the
  // soft smile (calm + a small open mouth); 92.50 on the sob-laugh. She leans in to him (pitch 0 -> 11, 91.15-92.25, head nods to him)
  // and the sob shakes her shoulders / head (4 Hz, 92.50 on, +-1.2 deg pitch, +-2 deg nod). Her face stays inside the lean.
  const sobU = seg(t, 92.40, 92.60), sw = Math.sin(2 * Math.PI * 4 * t);
  const sob = t >= 92.50 ? { state: "talk", talk: 0.4 + 0.3 * sw } : t >= 91.80 ? { state: "talk", talk: 0.16, blink: 0 } : t >= 91.00 ? { state: "fear", blink: 0 } : "calm";
  const lean = 11 * seg(t, 91.15, 92.25) + 1.2 * sobU * sw;
  const base = { ...ks, Y: 60, pose: { ...ks.pose, pitch: lean, head: { ...(ks.pose.head ?? {}), nod: 3 * seg(t, 91.15, 91.95) + 2 * sobU * sw }, expr: sob } };
  const at = { x: q.x, y: q.y, k, yaw: 60, on: "floor" };
  const wom = drawLayered(chen, base.pose, at);
  const lit = bodyLight(chen, base.pose, at, { from: [0, 900], col: PK.E.moon, a: 0.2, mode: "multiply" });
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  const hc = probeHead(chen, base.pose, at);
  x.face(690, 959, 0.5 * 186); x.face(hc[0], hc[1], 0.5 * k);
  const chest = PW.anchor(v, "s3WangChest");
  const S = room(v, t, { lamp: 0.5, th, dawn: 1, faces: faceBoxes() });
  const glow = air({ x: chest.x, y: chest.y, r: 1.2 * HH * chest.s, col: PK.E.heartGlow, a: 0.12 + 0.15 * beat(t), faces: faceBoxes() });
  const set = S.back + wsvg + wom + lit + S.mid + S.front + S.light + glow;
  return finish(set, t);
}

// ================================================================================================ shots 42-44 shared: Chen on the stool [-290, 150], Wang sitting up at [-350, 40]
const STOOL = [-290, 150], WSEAT = [-350, 40], MATT = 55;
const seatH = (A) => A.seatW()[1] * HH;                 // cm, the seat height of A.sit
const C42 = {};
// Chen's brush at the brow: the hand follows a brow point relative to the head (hh), one stroke 0.12 hh along the brow
function chenAtStool(cam, v, u, yaw, o = {}) {
  const q = cam.project([STOOL[0], STOOL[1], 0]), k = HH * q.s, s = play(2.0 + u, SIT_C);
  return { q, k, s, at: { x: q.x, y: q.y, k, yaw, on: "floor" } };
}

// ================================================================================================ shot 42
let MAIN42 = null;
function draw42(t, x) {
  const th = mood(42), u = t - x.t0, dur = x.t1 - x.t0, L = light(x), flk = 1 + 0.10 * Math.sin(t * 13.1) + 0.06 * Math.sin(t * 27.3 + 1), cd = L.level("candle3", t) * (t >= 93.7 ? flk : 1);
  const v = PW.view("s3-dressing-back", { F: lerp(850, 890, ease(u / dur)) }), cam = PW.camera(v);
  const lamp = 0;
  const { q, k, s, at: at0 } = chenAtStool(cam, v, u, 145), at = { ...at0, on: "floorC" };
  const base0 = { ...s, Y: 145 };
  const hd = probeHead(chen, base0.pose, at), face = [hd[0], hd[1]];
  // brow point: the head centre, 0.12 hh up, 0.35 hh toward the face side; a stroke 94.85-95.10 0.12 hh along it
  const stroke = seg(t, 94.85, 94.975) * (1 - seg(t, 94.975, 95.10));
  // FIX-PASS S42 (dead hold 93.70-95.80): the hand brings the brush in to the brow (0.2 hh out + 0.2 hh low at 93.70 -> the brow by 94.75), then the stroke, then it eases off
  // 0.1 hh 95.25-95.85; the candle flickers (live level on the room, the pool and the light on her); Wang breathes, leans a little toward her, nods
  const arrive = 1 - seg(t, 93.70, 94.75), ext = 0.2 * arrive + 0.1 * seg(t, 95.25, 95.85);
  const brow = toHH(at, face[0] + (0.35 + 0.12 * stroke + ext) * k * -1, face[1] - 0.12 * k + 0.2 * arrive * k, 0);
  const st = reachTo(Ac, { ...base0, pose: { ...base0.pose, expr: "calm" } }, "R", () => brow, { t, t0: 93.40, ramp: 0.3, pose: "hold", step: false, touch: { id: "chen" } });
  const at2 = { ...at, x: at.x + st.x * k, yaw: st.Y };
  const bsp = PP.holdSpec("brush", k / HH * 0.9, {});
  const hb = holdProp(chen, st.pose, at2, "R", bsp);
  logSurface({ id: "floorC", a: [0, q.y], b: [1080, q.y] });
  const cgl = PB.mirrorGeom(v), cand = cam.project([-198, 208, 78]);
  // Wang sits up on the mattress: floor point 55 - seat height, quilt (set mid) over his legs
  const hw = MATT - seatH(Aw), wq = cam.project([WSEAT[0], WSEAT[1], hw]), wk = HH * wq.s, ws = play(2.0 + u, SIT_W);
  const wat = { x: wq.x, y: wq.y, k: wk, yaw: -60, on: "floorW" };
  const wpose = { ...ws.pose, pitch: (ws.pose.pitch ?? 0) + 2.5 * seg(t, 93.7, 95.8) + 0.8 * Math.sin(2 * Math.PI * 0.35 * t), head: { ...(ws.pose.head ?? {}), nod: 1.5 * Math.sin(2 * Math.PI * 0.4 * t + 1) }, expr: { state: "calm", blink: t >= 95.30 && t < 95.42 ? 1 : 0 } };
  const wsv = drawLayered(wang, wpose, wat);
  logSurface({ id: "floorW", a: [0, wq.y], b: [1080, wq.y] });
  const mir = mirrorContent(cgl, t, 42);
  const wom = drawLayered(chen, st.pose, at2) + hb.svg;
  const cl = cd;
  const pool = floorPool({ x: q.x, y: q.y, rx: 1.4 * k, col: PK.E.candlePool, k: cl });
  const litC = bodyLight(chen, st.pose, at2, { from: [cand.x, cand.y], col: PK.E.candle, a: 0.35 });
  const litW = bodyLight(wang, wpose, wat, { from: [cand.x, cand.y], col: PK.E.candle, a: 0.2 });
  x.face(wat.x, wat.y - wang.fig.P.head * wk * 0.8, 0.5 * wk);
  const S = room(v, t, { lamp, candle: cl, th, dawn: 0, faces: faceBoxes(), mirror: mir, quiltFront: true });
  const set = S.back + pool + wom + litC + wsv + litW + S.mid + S.front + S.light;
  return finish(set, t);
}
// Chen's reflection (the mirror's own person so the checks tell it from the real Chen), drawn as seen: PB reverses it about the disc. Head front 3/4 (yaw 25) at the disc centre, near hand + brush at the brow
// (the red tip >= 70 px in 43), a stroke 0.15 hh along the brow 97.60-97.85 (shot 43); shot 42 a small face with the brush still at the brow.
const chenM = preset("wife-pine", { owner: "chenMirror" }), AcM = actor(chenM, { dir: 1 }), SITM = AcM.sit(60);
// brush position along the brow, in head heights from the head centre toward the reflection's own side (0.10 mid brow .. 0.18 outer end: the reflection's head is turned 25 deg, so the near brow sits just off the head centre)
function browD(t, shot) {
  if (shot !== 43) return 0.14;
  const e = (a, b2, x0, x1) => lerp(x0, x1, seg(t, a, b2));
  if (t < 97.45) return e(97.10, 97.45, 0.45, 0.10);          // the brush comes in to the inner end of the brow
  if (t < 97.60) return 0.10 + 0.006 * Math.sin((t - 97.45) * 40);
  if (t < 97.88) return e(97.60, 97.85, 0.10, 0.18);           // stroke 1 on the SWISH 97.60
  if (t < 98.05) return e(97.88, 98.05, 0.18, 0.11);           // back
  return e(98.05, 98.30, 0.11, 0.18);                          // stroke 2
}
const TILT = 0;   // (a tilted brush put the tip out of the arm's reach: tipFit did not converge) the stroke stays on the OUTER half of the brow so the shaft clears the eye
function mirrorContent(mg, t, shot, u) {
  const hk = shot === 43 ? 1.2 * mg.r : 0.9 * mg.r, hy = mg.y - 0.05 * mg.r, hs = { ...play(2.0, SITM), Y: 25 };
  const at = { ...placed(chenM, hs, mg.x, hy, hk, 25), on: "floorM" };
  logSurface({ id: "floorM", a: [0, at.y], b: [1080, at.y] });
  const h = probeHead(chenM, hs.pose, at), d = browD(t, shot), SG = -1;   // SG -1: the painting arm comes from her own side of the reflection (no CROSS)
  const by = h[1] - 0.115 * hk, bx = h[0] + SG * d * hk, kp = hk / HH;
  const { st } = tipFit(AcM, chenM, { ...hs, pose: { ...hs.pose, expr: "calm" } }, "R", at, kp, [bx, by], { t, t0: -1, ramp: 0.3, pose: "hold", step: false, touch: { id: "chenMirror" } }, TILT);
  const a2 = { ...at, x: at.x + st.x * hk, yaw: st.Y };
  const hb = holdProp(chenM, st.pose, a2, "R", { ...PP.holdSpec("brush", kp, { rot0: 180 + TILT }), id: "brushMirror" });
  // the paint: a dark brow line grows behind the tip along the brow (97.60 on; 43 only)
  let trail = "";
  if (shot === 43 && t > 97.58) { const e = d, x0 = h[0] + SG * 0.10 * hk; trail = `<path d="M${n(x0)},${n(by + 0.012 * hk)} L${n(h[0] + SG * e * hk)},${n(by + 0.012 * hk)}" stroke="${PK.mix(PK.INK, "#2a1018", 0.5)}" stroke-width="${n(0.04 * hk)}" stroke-linecap="round" opacity=".85"/>`; }
  return drawLayered(chenM, st.pose, a2) + trail + hb.svg;
}

// ================================================================================================ shot 43
function draw43(t, x) {
  const th = mood(43), u = t - x.t0, dur = x.t1 - x.t0, L = light(x), cd = L.level("candle3", t);
  const first = t < 97.10;
  const wang0 = { ...play(2.0, SIT_W), Y: -40 };
  if (first) {
    const v = PW.view("s3-wang-face", { F: lerp(1700, 1760, ease((t - 95.90) / (97.10 - 95.90))) });
    const k = 339, look = -0.6 * seg(t, 96.35, 96.55);
    const expr = t < 96.45 ? { state: "calm", blink: 0, look } : { state: "fear", blink: 0, look };
    W43.at ??= placed(wang, wang0, 540, 980, k, -40);
    const at = { ...W43.at }, ws = play(2.0 + (t - 95.90), SIT_W), pose = { ...ws.pose, expr };
    const man = drawLayered(wang, pose, at), cand = [900, 2000];
    const lit = bodyLight(wang, pose, at, { from: cand, col: PK.E.candle, a: 0.35 });
    logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
    x.face(540, 980, 0.5 * k);
    const S = room(v, t, { lamp: 0, candle: cd, th, dawn: 0, faces: faceBoxes(), quiltFront: true });
    return finish(S.back + man + lit + S.mid + S.front + S.light, t);
  }
  const v = PW.view("s3-mirror", { F: lerp(3150, 3230, ease((t - 97.10) / (98.35 - 97.10))) });
  const mg = PB.mirrorGeom(v), mir = mirrorContent(mg, t, 43, u);
  const S = room(v, t, { lamp: 0, candle: cd, th, dawn: 0, faces: faceBoxes(), mirror: mir });
  return finish(S.back + S.mid + S.front + S.light, t);
}
const W43 = {};

// ================================================================================================ shot 44
const C44 = {}, SHIFT44 = 16;
function draw44(t, x) {
  const th = mood(44), u = t - x.t0, dur = x.t1 - x.t0, L = light(x), cd0 = L.level("candle3", t);
  const v = PW.view("s3-chen-turn", { cy: 1080, F: lerp(1300, 1340, ease(u / dur)) }), cam = PW.camera(v);
  const q = cam.project([STOOL[0] - SHIFT44, STOOL[1], 0]), k = HH * q.s, s = play(2.0 + u, SIT_C);   // SHIFT44 cm west: the candle shows beside her (spec: re-measure)
  const at = { x: q.x, y: q.y, k, yaw: 125, on: "floor" };
  const tk = x.talk("L20", t), hold = t >= 99.05;
  // FIX-PASS S35: the candle gutters in the last lit frames (102.00-102.13, 6 f: up, down, flare, down, down, almost out); before that a live flicker (the
  // hold 98.90-102.13 was a dead hold). The flicker also breathes the candle's light on her (bodyLight a, floor pool k).
  const gutF = [0.85, 0.45, 0.9, 0.3, 0.55, 0.12], gi = Math.floor((t - 101.99 + 1e-6) * 30);
  const gut = t < 101.99 ? 1 : cd0 > 0 ? gutF[Math.min(5, Math.max(0, gi))] : 0;
  const flick = t < 101.99 ? 1 + 0.10 * Math.sin(t * 13.1) + 0.06 * Math.sin(t * 27.3 + 1) : 1;
  const cd = cd0 * gut * (t < 101.99 ? flick : 1);
  const bl = t >= 100.72 && t < 100.82 ? 1 : 0;   // one blink between the smile hold (99.05-100.05, no blink) and the words
  const expr = (t >= 101.95 && t < 102.08) ? { state: "talk", talk: 0.6 } : tk > 0.03 ? { state: "talk", talk: 0.6 * tk, blink: bl } : hold ? { state: "calm", blink: bl } : "calm";
  // S6: the head turn starts at world yaw 119 (the stock head flips back -> side at |yaw| > 120: a view flip, not a turn); 119 -> 45 over 98.45-99.05, no flip
  const hy = -6 - 74 * seg(t, 98.45, 99.05);
  // life in the hold (99.05 on): breath sway of the torso, a slow head tilt / nod, the lean-in toward the candle 100.60-102.10 (S35: she leans in to blow)
  const live = hold ? 1 : 0, sw = Math.sin(2 * Math.PI * 0.35 * (t - 99.05)) * live;
  const lean = 1.2 * sw + 3 * seg(t, 100.60, 101.70) + 7 * seg(t, 101.70, 102.10);
  const hnod = live * (1.6 * Math.sin(2 * Math.PI * 0.5 * t) + 1.0), htilt = live * 2 * Math.sin(2 * Math.PI * 0.3 * t + 1);
  const base0 = { ...s, Y: 125, pose: { ...s.pose, pitch: (s.pose.pitch ?? 0) + lean, head: { ...(s.pose.head ?? {}), yaw: 0, nod: hnod, tilt: htilt }, expr: "calm" } };
  const h0 = probeHead(chen, base0.pose, at);
  // the brush hand: at the brow until 98.35, then lowers to the chest by 99.95 (S6: 1.6 s, half-eased, was 0.25 s: the elbow swings 476 px round the hand, 183 px in 1/12 s; limit 60); in the hold it drifts a little
  const wu = clamp((t - 98.35) / 1.6), w = lerp(wu, ease(wu), 0.5), wob = hold ? 0.02 * Math.sin(2 * Math.PI * 1.1 * t) : 0;
  const browT = toHH(at, h0[0] - 0.38 * k, h0[1] - 0.10 * k, 0), chestT = toHH(at, h0[0] - 0.35 * k, h0[1] + 1.1 * k, 0.3);
  const tgt = [lerp(browT[0], chestT[0], w) + wob, lerp(browT[1], chestT[1], w) + 0.8 * wob, lerp(browT[2], chestT[2], w)];
  const base = { ...base0, pose: { ...base0.pose, head: { ...(base0.pose.head ?? {}), yaw: hy }, expr } };
  const st = reachTo(Ac, base, "R", () => tgt, { t, t0: -1, ramp: 0.3, pose: "hold", step: false, touch: { id: "chen" } });
  const at2 = { ...at, x: at.x + st.x * k, yaw: st.Y };
  const hb = holdProp(chen, st.pose, at2, "R", PP.holdSpec("brush", k / HH * 0.9, {}));
  const cand = cam.project([-198, 208, 78]);
  const wom = drawLayered(chen, st.pose, at2) + hb.svg;
  const litC = bodyLight(chen, st.pose, at2, { from: [cand.x, cand.y], col: PK.E.candle, a: 0.35 * (t < 101.99 ? flick : 0.4 + 0.6 * gut) });
  const pool = floorPool({ x: cand.x, y: cand.y + 0.02 * k, rx: 0.9 * k, col: PK.E.candlePool, k: cd });
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  const hd = probeHead(chen, st.pose, at2);
  x.face(hd[0], hd[1], 0.5 * k);
  // the breath: 3 soft pale puffs leave her mouth toward the candle 101.95-102.13 and the flame is pushed over (a skewed flame lick on the wick, toward the left, away from her)
  let puff = "", lick = "";
  if (t >= 101.95 && t <= 102.14) {
    const pu = (t - 101.95) / 0.19, mx = hd[0] + 0.1 * k, my = hd[1] + 0.27 * k;
    for (let i = 0; i < 3; i++) { const e = clamp(pu * 1.2 - i * 0.18), px = lerp(mx, cand.x + 0.15 * k, e), py = lerp(my, cand.y - 0.2 * k, e); if (e > 0 && e < 1) puff += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n((0.10 + 0.12 * e) * k)}" ry="${n((0.05 + 0.07 * e) * k)}" fill="#dfe8ff" opacity="${(0.42 * (1 - e)).toFixed(3)}"/>`; }
    lick = `<g transform="translate(${n(cand.x)},${n(cand.y - 10.9 * cand.s)}) skewX(40) scale(${n(cand.s)})">${PP.flame(3.1, t, 5, Math.min(1, gut + 0.25))}</g>`;
  }
  const S = room(v, t, { lamp: 0, candle: cd, th, dawn: 0, faces: faceBoxes() });
  return finish(S.back + pool + wom + litC + S.mid + S.front + S.light + puff + (cd0 > 0 && gut > 0 ? lick : ""), t);
}

export const shots = [{ shot: 40, draw: draw40 }, { shot: 41, draw: draw41 }, { shot: 42, draw: draw42 }, { shot: 43, draw: draw43 }, { shot: 44, draw: draw44 }];
