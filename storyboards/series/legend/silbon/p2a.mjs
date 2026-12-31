// El Silbon, board slice p2a = shots 11-15 (SHOT-SPEC-P2.md lines 17-80, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order: R.back -> sack on the floor -> people (hammocks) -> his gap D.back -> wall top -> R.mid -> his gap D.front -> wall-top fringe -> R.front -> R.light -> grade, vignette, grain.
// Every position is a plan point through the view (SW.camera(view).project); stock k = 25.5 * s at the person's feet point. Times come from x (T, TIM.cues, word()), never typed twice.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { drawHammock } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import * as HM from "../../../../tools/svg2d/lib/legend-silbon-hammock.mjs";
import { bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const F6 = 6 / 30;   // 6 frames

const gran = preset("abuela-shawl", { owner: "gran" });
const girl = preset("girl-llano", { owner: "girl", hat: "back" });
const gA = actor(girl, { dir: -1 });
const nA = actor(gran, { dir: 1 });    // grandma faces screen right (toward the girl)
const EAR = nA.earCup(5, { yaw: 35 });   // her 3/4 yaw toward the girl (the rest yaw: no step); clip t 1.4 = the cup is up; dur 5 (not 3.6) so the hold lasts to clip t 3.7: no out move inside the 1.8 s shot
const EAR_T0 = 1.4;

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; };
const faces = (x) => { for (const f of faceBoxes()) { x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (process.env.P2DBG) console.error("FACE", x.shot, f.owner, Math.round(f.x), Math.round(f.y), Math.round(f.rx)); } if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };

// the room of shot n at time t (sag: cm override, the S13 restage)
function room(n, t, x, view, th, sag) {
  const u = t - x.t0, dur = x.t1 - x.t0, o = RM.optsFor(n, u, dur);
  return RM.room(view, t, { ...o, threat: th, seed: n, ...(sag != null ? { sag } : {}) });
}
const SAG_PEAK = 40;   // cm (FIX-PASS p2a: the S13 sag must read); S14 / S15 hold it
const gapAt = (view) => { const g = SW.reach(view, [35, -451, 158]); return { x: g.x, y: g.y, k: 25.5 * g.s }; };
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
const quiet = (fn) => { const keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; }); try { return fn(); } finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); } };

const XR_HAMS = 122.5, XG_HAMS = -102.5, CX_HAMS = 500;
// the two sitters of a shot: HM.roomHammock (anchors, k, mid-span x, dent, band: all the lib's); o = { girl: {...}, gran: {...} } roomHammock options. x taken ONCE from the shot's widest framing.
function pair(base, view, t, o = {}) {
  const xg = o.xg ?? XG_HAMS, xr = o.xr ?? XR_HAMS;   // the lib's working x (the girl's hand rests at the ring from x 122.5; nearer the hook she grips the rope with the arm up across her face); cx 500 keeps her face in the frame (it leans 100 px right of the pelvis)
  return { N: HM.roomHammock(view, "gran", t, { x: xg ?? undefined, person: gran, ...(o.gran ?? {}) }), G: HM.roomHammock(view, "girl", t, { x: xr ?? undefined, ...(o.girl ?? {}) }) };
}

// the tie beam, its ropes and the table are all NORTH of the hammocks: R.mid goes before the people (the spec order has it after: it would paint the table over the girl)
const finish = (Rm, people, t, him = {}) => Rm.back + (him.back ?? "") + (him.wall ?? "") + Rm.mid + (him.floor ?? "") + people + (him.front ?? "") + (him.fringe ?? "") + Rm.front + (him.after ?? "") + Rm.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));

// ------------------------------------------------------------------------------------------------ shot 11
// the sitters are the lib's (HM.roomHammock: sling, dent, band, k); the held hand is the stock reachTo with ITS default lean (the lib's own reach ramp pops the elbow 80 px at 29.62), drawn again with drawHammock
function draw11(t, x) {
  const th = begin(11), u = t - x.t0, dur = x.t1 - x.t0, base = SW.view("H-HAMS", { F: 940, cx: CX_HAMS }), view = SW.viewAt("H-HAMS", { cx: CX_HAMS, to: { F: 940 }, u: u / dur });
  const R = room(11, t, x, view, th);
  const tL = x.word("L09", 2) ?? x.LINE.L09.at + 0.5;
  // 29.40-29.80 she lets go (hand back to the rim); grandma's hand goes with it
  const talk = x.talk("L09", t), down = ease((t - tL) / 0.25);
  const ge = talk > 0.03 ? { state: "talk", talk, look: 0 } : { state: "calm", look: 0 };
  const hm = SW.camera(view).project(SW.ANCHORS.handMeet);
  const { N, G } = quiet(() => pair(base, view, t, { girl: {}, gran: {} }));
  const one = (R_, A, person, expr, head) => {
    const tg = () => [(hm.x - R_.s.at.x) / R_.k, (R_.floor - hm.y) / R_.k];
    const pose = { ...reachTo(A, R_.s.state, R_.s.near, tg, { t, t0: -100, t1: 29.80, ramp: 0.6, step: false, pose: "hold" }).pose, expr };
    if (head) pose.head = { ...R_.s.pose.head, ...head };
    return drawHammock(person, R_.H, { ...R_.s, pose });
  };
  const svg = finish(R, one(N, nA, gran, { state: "calm" }, { yaw: 0 }) + one(G, gA, girl, ge, { nod: 12 * down }), t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 12
// grandma: HM.roomHammock gran (the lib's sling, dent, band); the earCup STAND clip's arm / fold / head roll laid over the sitting pose (hand at the ear from the cut)
const V12 = { cy: SW.VIEWS["H-GRAN"].cy - 203 };   // the lib's sling seats her face 203 px lower than the old hand-built one: cy up so her face stays at the spec y 930 (the bay ~700 above her)
function draw12(t, x) {
  const th = begin(12), u = t - x.t0, dur = x.t1 - x.t0, base = SW.view("H-GRAN", V12), view = SW.viewAt("H-GRAN", { ...V12, to: { F: SW.VIEWS["H-GRAN"].F * 1.06 }, u: u / dur });
  const R = room(12, t, x, view, th);
  const smile = u < 0.80 ? 1 : 1 - ease((u - 0.80) / F6);   // smile 31.60-32.40, then drops over 6 f
  const talk = x.talk("L10", t), blink = Math.abs(t - 33.0) < 0.07 ? 1 : 0;
  const look = ease((t - x.LINE.L10.at) / 0.12);            // eyes at the girl (off screen right) from the line
  const upN = ease((t - 33.05) / 0.2) * 0.2;                // eyes up toward the thatch at the end
  const pl = play(EAR_T0 + u, EAR);
  const expr = talk > 0.03 ? { state: "talk", talk, look: 0.5 * look, up: upN, blink } : smile > 0.5 ? { state: "calm", look: 0.5 * look, blink } : { state: "talk", talk: 0.0, look: 0.5 * look, up: upN, blink };
  const xg = -75;   // mid-way between the hook and the lib's mid-span x: the face stays inside the frame (r 78) at the +6 % push
  const N = quiet(() => HM.roomHammock(view, "gran", t, { x: xg, person: gran, yaw: 35, expr }));
  const near = N.s.near, p = { ...N.s.pose, hands: { ...N.s.pose.hands, [near]: pl.pose.hands[near] }, fold: pl.pose.fold, pitch: (N.s.pose.pitch ?? 0) + (pl.pose.pitch ?? 0), head: { ...N.s.pose.head, tilt: pl.pose.head?.tilt ?? 0 }, expr };
  const s = { ...N.s, pose: p };
  const fl = SW.camera(view).project(SW.ANCHORS.flame);
  const rim = bodyLight(() => drawLayered(gran, p, s.at), p, s.at, { from: [fl.x, fl.y], col: LK.E.candle, a: 0.30 });
  const cut = N.H.R(N.face?.x ?? s.at.x) + 0.4 * s.at.k, id = LK.uid("gc");
  const svg = finish(R, drawHammock(gran, N.H, s) + `<clipPath id="${id}"><rect x="-200" y="0" width="1500" height="${Math.max(0, cut).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${rim}</g>`, t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 13
// RESTAGE (FIX-PASS p2a): H-WIDE pitch -20, F 900 -> 980 (camera moved up the room, C y, so k >= 90), sag 12 -> 40 cm, the bulge in the upper third, the bay under it, both sitters in the lower third looking up
const V13 = { pitch: -20, C: [10, -60, 170], cx: 500, cy: 700 };   // camera at h 170 / y -60 looking up 20 deg: k 95 / 87 at F 900, 104 / 94 at F 980; the sitters mid-way along their cloth (x -110 / 140) so the cloth is a sling and both heads stay in frame
const view13 = (u) => SW.viewAt("H-WIDE", { ...V13, F: 900, to: { F: 980 }, u });
const MOTES = 36, FLAME = SW.ANCHORS.flame;
// dust motes falling from the bulge through the candle light 33.50-35.60: N motes in a loop of 1.8 s (always >= 20 visible), lit warm near the candle, cold and faint away from it
function motes(view, t, sag) {
  const cam = SW.camera(view); let s = "";
  if (t < 33.5) return s;
  for (let i = 0; i < MOTES; i++) {
    const hs = (k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    const ph = ((t - 33.5) / 1.8 + hs(1)) % 1, ang = hs(2) * 6.283, r = 95 * Math.sqrt(hs(3));
    const px = 35 + 45 + Math.cos(ang) * r, py = -330 + Math.sin(ang) * r * 0.9, top = SW.thatchUnder(px, py, sag) - 3;
    const h = top - 14 - ph * 95, dx = 3 * Math.sin(ph * 9 + i);
    const q = cam.project([px + dx, py, h]), d = Math.hypot(px - FLAME[0], py - FLAME[1]), lit = clamp(1 - d / 230), fade = Math.min(1, ph / 0.1) * Math.min(1, (1 - ph) / 0.2);
    const rad = Math.max(3.2, (1.0 + 1.0 * hs(4)) * q.s * 1.6), a = Math.min(1, fade * (0.35 + 0.8 * lit));
    s += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${lit > 0.3 ? "#ffd89a" : "#9fb0c8"}" opacity="${a.toFixed(2)}"/>`;
  }
  return s;
}
function draw13(t, x) {
  const th = begin(13), u = t - x.t0, dur = x.t1 - x.t0, base = view13(0), view = view13(u / dur);
  const sag = lerp(12, SAG_PEAK, ease(u / dur));
  const R = room(13, t, x, view, th, sag);
  const up = ease((t - 33.70) / 0.25), expr = up > 0.05 ? { state: "lookUp" } : { state: "calm" }, head = { nod: -18 * up };
  const { N, G } = pair(base, view, t, { xg: -110, xr: 140, gran: { expr, head }, girl: { expr, head } });
  const svg = finish(R, N.svg + G.svg, t, { after: motes(view, t, sag) });
  if (process.env.P2DBG) console.error("S13", t.toFixed(2), "pel", JSON.stringify(G.pelvis), JSON.stringify(N.pelvis), "fl", Math.round(G.floor), JSON.stringify(view), "k", Math.round(G.k), Math.round(N.k), "face", JSON.stringify(G.face), JSON.stringify(N.face));
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 14
const PUSH_T = 37.43;
function view14(t) {
  const A = SW.view("H-HAMS", { cx: CX_HAMS }), z = { ...A, F: 1500 }, c0 = SW.camera({ ...z, cx: 0, cy: 0 }).project(SW.ANCHORS.bayC);
  const to = { F: 1500, cx: 540 - c0.x, cy: 900 - c0.y };
  return SW.viewAt("H-HAMS", { cx: CX_HAMS, to, u: (t - PUSH_T) / (38.10 - PUSH_T) });
}
function draw14(t, x) {
  const th = begin(14), u = t - x.t0, view = view14(t), base = SW.view("H-HAMS", { F: 940, cx: CX_HAMS });
  const R = room(14, t, x, view, th, SAG_PEAK);
  const at = gapAt(view), sk = SW.reach(view, SW.ANCHORS.sack), sk0 = S.sack({ x: sk.x, y: sk.y, k: 25.5 * sk.s });
  const thud = x.TIM.cues.THUD_sack[0];
  const nod = 20 * ease((t - thud) / (4 / 30)), upG = ease((t - 37.40) / 0.25);
  const { N, G } = pair(base, view, t, { gran: { expr: { state: "talk", talk: 0.18 }, head: { nod } }, girl: { expr: { state: "fear", up: 0.4 * upG }, head: { nod: nod * (1 - upG) - 10 * upG } } });
  // him: the sack falls f 0-9, the arm unfolds f 32-60, then the hand rests on the sack's neck; inside RM.gapClip (R3): outside parts only through the bay, the arm in the room under the thatch edge
  const bow = sk0.bowEnd, arm = u < 2.0;
  const armO = { at, dir: 1, floor: [sk.x, sk.y], target: bow };
  const s = arm ? S.gapArm(u, armO) : S.gapRest(u - 2.0, { at, dir: 1, hand: bow, fingers: "hover", fromPose: { move: "gapArm", u: 2.0, o: armO } });   // F1 blend: the arm eases into the rest over 8 f (no switch pop)
  const D = S.draw(s, at), wt = RM.wallTop(view), GC = RM.gapClip(view);
  const sack = arm ? s.sack + (s.dust ?? "") : S.sack({ x: sk.x, y: sk.y, k: 25.5 * sk.s }).svg + S.dust(sk.x, sk.y, 25.5 * sk.s * 1.6, u * 30 - 9, 3);
  const svg = finish(R, N.svg + G.svg, t, { back: GC.wrap(D.back), wall: wt.wall ?? wt.svg, floor: sack, front: GC.room.wrap(D.front), fringe: wt.fringe });
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 15
function draw15(t, x) {
  const th = begin(15), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-ROW", { F: 1400, to: { F: 1460 }, u: u / dur });
  const R = room(15, t, x, view, th, SAG_PEAK);
  const at = gapAt(view), sk = SW.reach(view, SW.ANCHORS.sack), k = 25.5 * sk.s;
  const sk0 = S.sack({ x: sk.x, y: sk.y, k }), bow = sk0.bowEnd;
  const s = S.untie(t - 38.15, { at, dir: 1, from: bow, bowAt: bow });
  const open = ease((t - 38.95) / 0.45), rat = t - 39.20;
  const sack = S.sack({ x: sk.x, y: sk.y, k, open, bow: s.pulled, rattle: rat >= 0 && rat < 0.4 ? rat : null });
  const D = S.draw(s, at), wt = RM.wallTop(view), GC = RM.gapClip(view);
  const svg = finish(R, "", t, { back: GC.wrap(D.back), wall: wt.svg, floor: sack.back + sack.front, front: GC.room.wrap(D.front), fringe: wt.fringe });
  faces(x);
  return svg;
}

export const shots = [{ shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }, { shot: 13, draw: draw13 }, { shot: 14, draw: draw14 }, { shot: 15, draw: draw15 }];
