// Crime base proof board v2 (10 Dec 2026): the traced actors (talker, teller, lean, compact) doing the base actions on the PAINTED PLATE SETS (lib/crime/sets/*.mjs), staged through
// lib/crime/stage-c.mjs (anchors on anchors, in screen px) with the new walk cycles (talker carry1..4, teller umbrella1..4). 7 shots x 4 s = 28 s, 1080x1920, 30 fps, cuts, no text.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/crime-base-actions.mjs <out.mp4> [--stills 0.5,2 --dir <dir>]
//   checks: node tools/svg2d/armcheck.mjs <this> --lib tools/svg2d/lib/crime/stage-c.mjs (also handcheck, contactcheck, needcheck, limbgate: no render)
// Draw order per shot: set.back + set.mid + <g camXform(cam,1)> actors (each with the set's figureFilter) </g> + set.mid2 (desk body) + set.front + set.light. All logged contact points are in plate px (camera 0).
// Scale: an actor's H = the set's adult head px (A.floor.scaleAt, aisle.at(u).head, ...) x HM / 0.2365 (plateH); a shot that must meet a plate point (desk, board lip, treads, rail) solves H from that point and says so.
// Shots: 1 wide (lean + compact extras on the walk keys, Talker at the counter) | 2 desk (Teller seated, blink, head turn, talk) | 3 aisle (Talker kneels, folder on the board lip, rock back) | 4 counter (ONE envelope)
//   5 stair (Teller, hand on the rail, feet on treads: HELD key until the stair cycle exists) | 6 carry (Talker, carry cycle toward the camera) | 7 street (Teller, umbrella cycle, rain, wet mirror).
import { hallWideSet, camMatrix, A as AW, figureFilter as ffW } from "../lib/crime/sets/hall-wide.mjs";
import { hallDeskSet, A as AD, figureFilter as ffD } from "../lib/crime/sets/hall-desk.mjs";
import { hallAisleSet, A as AA, figureFilter as ffA } from "../lib/crime/sets/hall-aisle.mjs";
import { hallCounterSet, A as AK, figureFilter as ffK } from "../lib/crime/sets/hall-counter.mjs";
import { hallStairSet, A as AS, figureFilter as ffS } from "../lib/crime/sets/hall-stair.mjs";
import { hallCarrySet, A as AC, figureFilter as ffC } from "../lib/crime/sets/hall-carry.mjs";
import { streetSet, A as AT, figureFilter as ffT } from "../lib/crime/sets/street.mjs";
import { keyInfo, person, walkerAt, lateralWalk, STEP_FRAMES, floorLine, footOn, footOnFloor, seatOnChair, handOnDesk, handOnRail, handOnShelfItem, envelopeShared, reachTo, logKeyHand, plateH, wetMirror, mirrorFig, lit, shoeShadows, CYCLES, ACTORS, HM } from "../lib/crime/stage-c.mjs";
import { readFileSync } from "node:fs";
import { bump, E } from "../lib/crime/util.mjs";
import { tellerHead, talkerHead } from "../lib/crime/cast/traced/lean.mjs";
import { headSkin } from "../lib/crime/cast/heads.mjs";
import { logProp } from "../lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30;
export const HEAD = "";
// ------------------------------------------------------------------------------------------------ pace: ONE place (review 2, notes 1 / 2 / 19 / 35)
// A step is STEP_FRAMES = 16 frames (0.53 s) with the 4 drawings held 4 frames each, in order, every drawing once per step; the stair riser is 20 frames (0.67 s, 5 frames a drawing).
const RISER_FRAMES = 20;

// ------------------------------------------------------------------------------------------------ small animation helpers (deterministic)
const breathe = (t, seed = 0) => Math.sin(t * 2 * Math.PI / 3.6 + seed);
const FR = (u) => Math.round(u * FPS + 1e-6);   // the frame of a time in the shot
// a blink closed for the frames [f0, f1] (1 frame ramp each side)
const blinkF = (fr, f0, f1 = f0 + 2) => (fr >= f0 && fr <= f1 ? 1 : fr === f0 - 1 || fr === f1 + 1 ? 0.5 : 0);
// the talk mouth (review 2 note 8): 3 shapes cycling and CLOSED every 4th video frame
const MOUTH = [0.32, 0.62, 0.45, 0];
const talkF = (fr, f0, f1) => (fr < f0 || fr >= f1 ? 0 : MOUTH[(fr - f0) % 4]);
const lerp = (a, b, k) => a + (b - a) * k;
const camAt = (u, len, z1, x1 = 0, y1 = 0, z0 = 1, x0 = 0, y0 = 0) => { const k = E(u / len); return { z: lerp(z0, z1, k), x: lerp(x0, x1, k), y: lerp(y0, y1, k) }; };   // a slow push / crane

// render.mjs loads the page from about:blank, which cannot read the sets' file:// WebP layers: each one is inlined as a data URI (read once, cached) until render.mjs allows file access
const URI = new Map();
const inline = (s) => s.replace(/file:\/\/([^"')\s]+\.webp)/g, (m, p) => (URI.has(p) ? URI : URI.set(p, `data:image/webp;base64,${readFileSync("/" + p.replace(/^\//, "")).toString("base64")}`)).get(p));
const wrap = (body) => inline(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`);
const faces = [];   // probe(t) faces of the frame being drawn (head circle, screen px after the camera)
const head = (f, cam) => { const m = camMatrix(cam, 1), p = f.joint("head", "head"), x = m[0] * p[0] + m[4], y = m[3] * (p[1] - 0.3 * f.H) + m[5]; faces.push({ x, y, r: 0.65 * f.H * m[0] }); };

// ------------------------------------------------------------------------------------------------ people in the light (review 2, notes 54 / 55 / 33 / 39): per set a multiply tint, a soft rim on the light side, soft contact shadows
//   k = how much of the tint is multiplied in (1 = the whole colour); side = the side the light comes from (+1 right, -1 left)
const LOOK = {
  wide: { ff: ffW, tint: "#F4E3CF", rim: "#ffe9c8", side: 1 }, desk: { ff: ffD, tint: "#F4E3CF", rim: "#fff0d8", side: 1 }, aisle: { ff: ffA, tint: "#F4E3CF", rim: "#ffe9c8", side: -1 },
  counter: { ff: ffK, tint: "#F4E3CF", rim: "#ffeccc", side: 1 }, stair: { ff: ffS, tint: "#F4E3CF", rim: "#ffe0b0", side: -1 }, carry: { ff: ffC, tint: "#F4E3CF", rim: "#fff0d8", side: 1 },
  street: { ff: () => "none", tint: "#C9CEDB", k: 0.7, rim: "#F2C27A", rimOp: 0.55, side: -1 },
};
const rimPx = (f) => Math.max(2, Math.round(0.022 * f.H));
const lightFig = (K, f, t, svg = f.svg()) => lit(svg, { tint: K.tint, k: K.k ?? 1, rim: K.rim, rimOp: K.rimOp ?? 0.4, rimPx: rimPx(f), side: K.side, css: K.ff(f.x, f.floorY, t) === "none" ? "" : K.ff(f.x, f.floorY, t) });
// soft shadows under a figure: one under the body, one per shoe
const shade = (S, f, { body = 0.22, shoe = 0.28, sx = 0.8, sy = 0.1 } = {}) => (body ? S.shadow(f.x, f.floorY, sx * f.H, sy * f.H, body) : "") + shoeShadows(S, f, { op: shoe });
const compose = (S, actors, tail = "") => S.back + S.mid + `<g transform="${S.xf.ground}">${actors}</g>` + (S.mid2 || "") + (S.counter && tail === "counter" ? S.counter : "") + S.front + S.light;

// ------------------------------------------------------------------------------------------------ the shots
const SHOTS = [];
const shot = (id, len, fn, needs = []) => { const at = SHOTS.reduce((a, s) => a + s.len, 0); SHOTS.push({ id, len, at, end: at + len, cut: "time", needs, fn }); };
// heads for the extras (note 6): dressed heads on the bald bases
const PROF = Object.fromEntries(["walk1", "walk2", "walk3", "walk4"].map((v) => [v, "profile"]));   // a walk drawing is a profile: the donor head is the profile view
const DRESS = (who, hair) => ({ head: { actor: who === "talker" ? talkerHead : tellerHead, views: PROF }, colors: { skin: headSkin(who), ...(hair ? { hair } : {}) } });

// ---- 1. hall-wide: a push and a slight crane. Three people on three floor rows (feet lines 40 px or more apart, crossings 1 s apart): a lean walker mid-floor (left to right), the Talker standing at the counter
//   (weight shift, a blink, his head follows the foreground walker), and a compact walker close to the camera (right to left, about 116 px head)
shot("1-wide", 4, (u, t) => {
  const fr = FR(u), cam = camAt(u, 4, 1.35, 0, -190), S = hallWideSet({ t, cam }), K = LOOK.wide, sp = AW.counter.spots.front;
  const rowA = 1300, HA = AW.floor.scaleAt(rowA) * HM.lean / 0.2365, rowB = 1660, HB = AW.floor.scaleAt(rowB) * HM.compact / 0.2365;
  const a = lateralWalk("lean", { id: "extraA", from: [-730, rowA], H: HA, frame: fr, face: 1, look: DRESS("talker", "#6b4a32") });
  const b = lateralWalk("compact", { id: "extraB", from: [1010, rowB], H: HB, frame: fr, face: -1, look: { ...DRESS("teller"), colors: { skin: headSkin("teller"), vest: "#3f5f66", sleeve: "#d8c8a8", leg: "#4a4036" }, body: { w: 1.12, h: 0.96 } } });
  const rowC = 1420, HC = AW.floor.scaleAt(rowC) * HM.compact / 0.2365;   // a third walker (right to left, mid-floor) enters as the foreground one leaves, so the floor is never bare
  const c = lateralWalk("compact", { id: "extraC", from: [1300 + ACTORS.compact.walk.step * HC * (FPS / STEP_FRAMES) * 1.5, rowC], H: HC, frame: fr, face: -1, look: { ...DRESS("talker", "#2c2420"), colors: { skin: headSkin("talker"), hair: "#2c2420", vest: "#6a3b3b", sleeve: "#cfc2a6", leg: "#3a3a42" } } });
  const turn = E((u - 0.5) / 0.5) * (1 - E((u - 2.6) / 0.5));   // his head follows the foreground walker, then the other
  const talker = person("talker", { view: "tq", id: "talker", at: [sp.x, sp.y], H: plateH("talker", sp.head), ground: true, pose: { torso: 0.9 * breathe(u) + 1.2 * E((u - 0.8) / 0.8) * (1 - E((u - 2.2) / 0.8)), head: 1.2 * breathe(u, 1.7) - 5 * turn, blink: blinkF(fr, 15) } });
  footOnFloor(talker, { owner: "talker.feet", at: [0, 0], part: "bootN" });
  for (const f of [a, b, c, talker]) head(f, cam);
  const fig = (f) => shade(S, f, { body: 0.18 }) + lightFig(K, f, t);
  return wrap(compose(S, fig(talker) + fig(a) + fig(c) + fig(b)));
}, []);

// ---- 2. hall-desk: the Teller on the chair, far hand on the desk top. H is solved from the CHAIR: the soles stand on the chair's floor row and the seat-top line on the chair seat (the key's seat is 1.659 H over the sole);
//   the far hand is brought to the desk top by the arm bones (reachTo) because the key's seat-to-desk height does not match the plate's. Layers: chair (mid), the thigh on it, the desk body over the far leg (mid2),
//   the near leg and shoe over the desk end again (they stand in front of it, as in the panel). Blink at 1.2 s; the head turn is cut in under a blink; talk 2-3 s.
const DESK = (() => {
  const S0 = AD.chair.seat.top, seatAt = (x) => S0[0][1] + (S0[1][1] - S0[0][1]) * (x - S0[0][0]) / (S0[1][0] - S0[0][0]), sx = (S0[0][0] + S0[1][0]) / 2;
  return { sx, seatAt, seatY: seatAt(sx), band: [AD.desk.top.restAt[1], AD.desk.top.front[0][1]] };
})();
const SEAT_BACK = 50, SHOULDER_F = [0.3, 3.7];   // the pelvis sits 50 px further back on the seat so the knee stops at the desk end; the far shoulder (H from the origin)
shot("2-desk", 4, (u, t) => {
  const fr = FR(u), cam = camAt(u, 4, 1.42, 16, 40), S = hallDeskSet({ t, cam }), K = LOOK.desk;
  const swapA = fr >= 45 && fr < 100;   // the head is turned from frame 45 (under the blink 44-46) to frame 100 (blink 99-101)
  const lk = { head: { actor: tellerHead, views: { desk: swapA ? "front" : "tq" } } };
  const probe0 = person("teller", { view: "desk", id: "teller", at: [0, 0], H: 100, pin: [0, 0], look: lk }), ks = probe0.info.anchors.seatTop, HD = (AD.chair.floorY - DESK.seatY) / ks[0][1];
  const seatMidK = (ks[0][0] + ks[1][0]) / 2, ox = DESK.sx - SEAT_BACK - seatMidK * HD, oy = DESK.seatAt(DESK.sx) + ks[0][1] * HD;
  const turn = swapA ? 1 : 0, bl = Math.max(blinkF(fr, 44, 46), blinkF(fr, 99, 101), blinkF(fr, 20, 22));
  const mk = (ex = {}, o = {}) => person("teller", { view: "desk", id: "teller", at: [ox, oy], H: HD, pin: [0, 0], look: lk, ...o, pose: { blink: bl, mouth: talkF(fr, 62, 92), torso: 0.5 * breathe(u), head: -3 * turn + 0.8 * breathe(u, 2), ...ex } });
  const f = mk(), hr = f.info.anchors.handRest, ln = f.info.anchors.deskTop, tt = (hr[0] - ln[0][0]) / (ln[1][0] - ln[0][0]), under = [hr[0], ln[0][1] + (ln[1][1] - ln[0][1]) * tt];
  const ty = (DESK.band[0] + DESK.band[1]) / 2 + 6;
  // the desk key has no arm bones and its seat-to-desk height is 1.27 H against the plate's 0.9 H: the far arm (hand, cuff, sleeve) is turned about the shoulder until the hand's underside is on the desk top
  const pv = f.pt(SHOULDER_F), u0 = f.pt(under, "handF"), rot = (p, a) => { const c = Math.cos(a), s = Math.sin(a), dx = p[0] - pv[0], dy = p[1] - pv[1]; return [pv[0] + dx * c - dy * s, pv[1] + dx * s + dy * c]; };
  let lo = 0, hi = 0.6; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; if (rot(u0, m)[1] < ty) lo = m; else hi = m; }
  const th = (lo + hi) / 2, g = Object.assign(Object.create(f), { pt: (h, part) => (part === "handF" ? rot(f.pt(h, part), th) : f.pt(h, part)), anchor: (n, part) => (part === "handF" ? rot(f.anchor(n, part), th) : f.anchor(n, part)) });
  seatOnChair(f, { seat: { id: "chair.seat", a: AD.chair.seat.top[0], b: AD.chair.seat.top[1] } });
  handOnDesk(g, { top: { id: "desk.top", a: [AD.desk.top.front[0][0], ty], b: [AD.desk.top.front[1][0], ty] } });
  footOnFloor(f, { owner: "teller.feet", at: "floor", part: "bootN" }); head(f, cam);
  const ARM = ["handF", "sfillF", "sleeveF"], body = mk({}, { omit: ARM }), arm = mk({}, { only: ARM }), legs = mk({}, { only: ["bootN", "legN"] });
  const fig = lightFig(K, f, t, `<g transform="rotate(${(th * 180 / Math.PI).toFixed(3)} ${pv[0].toFixed(1)} ${pv[1].toFixed(1)})">${arm.svg()}</g>` + body.svg());
  const shoe = `<clipPath id="shoeclip"><rect x="${(AD.desk.x0 - 40).toFixed(0)}" y="${(f.floorY - 0.5 * HD).toFixed(0)}" width="500" height="${(0.8 * HD).toFixed(0)}"/></clipPath><g clip-path="url(#shoeclip)">${lightFig(K, f, t, legs.svg())}</g>`;
  return wrap(compose(S, shade(S, f, { body: 0.2, sx: 0.9 }) + fig).replace(S.mid2, S.mid2 + `<g transform="${S.xf.ground}">${shoe}</g>`));
}, [{ id: "hand-on-desk", kind: "rest", prop: "teller.handrest", on: "desk.top", from: 0, to: 4 }, { id: "seat", kind: "rest", prop: "teller.seat", on: "chair.seat", from: 0, to: 4 }]);

// ---- 3. hall-aisle: the Talker kneels at the low shelf, the folder end ON the board lip at its x; a pull back of the reaching arm (armF / foreF / handF solved by reachTo so the folder end stays on the lip), a head turn
//   H from the lip: the board is 0.43 m high at the post and the key's folder is 1.989 H high, so H = (post base - lip) / 2.039. The arm and hand are drawn again AFTER the upright (S.front) so they pass in front of it.
const LIP = AA.shelf.board.lip, lipY = (x) => LIP[0][1] + (LIP[1][1] - LIP[0][1]) * (x - LIP[0][0]) / (LIP[1][0] - LIP[0][0]);
shot("3-aisle", 4, (u, t) => {
  const fr = FR(u), cam = camAt(u, 4, 1.34, -110, 30), S = hallAisleSet({ t, cam }), K = LOOK.aisle, XF = 870, HK = (AA.shelf.post.base - lipY(AA.shelf.post.x1)) / 2.039;
  const arrive = E(u / 0.4), pull = E((u - 1.6) / 1.4) * (1 - E((u - 3.0) / 1.0)), turn = E((u - 0.5) / 0.5) * (1 - E((u - 2.2) / 0.6)), d = 0.35 * HK * pull;
  const base = { torso: 0.5 * breathe(u) - 2.5 * pull, head: 4 * turn - 3 * pull + 0.8 * breathe(u, 1), blink: blinkF(fr, 12) + blinkF(fr, 78) };
  const mk = (ex, o = {}) => person("talker", { view: "kneel", id: "talker", at: [XF, lipY(XF)], H: HK, pin: [3.705, 2.039], ...o, pose: { ...base, ...ex } });
  const arm0 = reachTo(mk, { anchor: "folderEnd", part: "handF", target: [XF - d, lipY(XF - d)], bones: ["armF", "foreF", "handF"] });
  const arm = Object.fromEntries(Object.entries(arm0).map(([k, v]) => [k, v * 1]));   // the reach arrives with the rest (he is already reaching at 0: the first 0.4 s settle the head)
  const f = mk(arm), reach = mk(arm, { only: ["handF", "sleeveF", "sfillF"] });
  handOnShelfItem(f, { board: { id: "shelf.lip", a: LIP[0], b: LIP[1] }, base: "folderEnd" });
  footOnFloor(f, { owner: "talker.knee", at: [0.5, 0.05], part: "legN", planted: u < 1.6 || u > 3.95 }); head(f, cam);
  const fg = (ff) => `<g transform="${S.xf.ground}">${ff}</g>`;
  return wrap(S.back + S.mid + fg(S.shadow(f.x + 1.4 * f.H, f.floorY, 2.3 * f.H, 0.2 * f.H, 0.4) + shoeShadows(S, f, { op: 0.25 }) + lightFig(K, f, t)) + S.front + fg(lightFig(K, f, t, reach.svg())) + S.light);
}, [{ id: "folder-on-board", kind: "rest", prop: "talker.folder", on: "shelf.lip", from: 0, to: 4 }, { id: "grip-folder", kind: "grip", hand: "talker.handF", prop: "talker.folder", from: 0, to: 4 }]);

// ---- 4. hall-counter: ONE envelope, drawn once by the board (150 x 62 px at head 162: 0.93 H x 0.38 H, cream with the figure line, flap V), so the pass cannot double it. Both actors are drawn without their own
//   envelope and their hands are drawn over the one on the board. Talker gives (faces right), Teller takes (flip -1); the Teller's hand arrives in the first 0.5 s; at 2.0 s the hand opens and withdraws within 0.45 s.
//   The pair stands 120 px higher than v2 (feet 90 px under the counter base) at the plate's head scale there.
const PASS = 2.0, HAND = {};
function handoff() {
  if (HAND.a) return HAND;
  const row = 1365, Hh = plateH("talker", AK.floor.scaleAt(row)), a = [250, row], b = [a[0] + 4.7 * Hh, row];
  const mkG = (ex = {}, o = {}) => person("talker", { view: "give", id: "talker", at: a, H: Hh, pin: "floor", pinX: 0, pose: ex, ...o }),
    mkT = (ex = {}, o = {}) => person("teller", { view: "take", id: "teller", at: b, H: Hh, pin: "floor", pinX: 0, flip: -1, pose: ex, ...o }), g0 = mkG(), t0 = mkT();
  const gG = g0.anchor("grip", "handF"), gF = g0.anchor("freeEnd", "handF"), tG = t0.anchor("grip", "handN"), tF = t0.anchor("freeEnd", "handN");
  const lg = Math.hypot(gF[0] - gG[0], gF[1] - gG[1]), lt = Math.hypot(tG[0] - tF[0], tG[1] - tF[1]), L = (lg + lt) / 2, un = [(gF[0] - gG[0]) / lg, (gF[1] - gG[1]) / lg];
  const e0 = gG, e1 = [e0[0] + un[0] * L, e0[1] + un[1] * L];
  Object.assign(HAND, { a, b, e0, e1, un, L, lt, Hh, mkG, mkT,
    tArm: reachTo(mkT, { anchor: "grip", part: "handN", target: e1, bones: ["armN", "foreN", "handN"], also: { anchor: "freeEnd", target: [e1[0] - un[0] * lt, e1[1] - un[1] * lt] } }) });
  return HAND;
}
const envelopeSvg = (p, q, Hh, id) => {   // the one envelope between its two held ends p (giver) and q (taker): cream card, the figure line, the flap V
  const cx = (p[0] + q[0]) / 2, cy = (p[1] + q[1]) / 2, ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, w = 0.93 * Hh, h = 0.38 * Hh, lw = Math.max(1.6, 0.022 * Hh);
  return `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${ang.toFixed(2)})"><rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(0.03 * Hh).toFixed(1)}" fill="#F6ECD8" stroke="#3a2c26" stroke-width="${lw.toFixed(1)}" stroke-linejoin="round"/>` +
    `<path d="M${(-w / 2).toFixed(1)} ${(-h / 2).toFixed(1)} L0 ${(0.08 * Hh).toFixed(1)} L${(w / 2).toFixed(1)} ${(-h / 2).toFixed(1)}" fill="none" stroke="#3a2c26" stroke-width="${(lw * 0.8).toFixed(1)}" stroke-linejoin="round" opacity="0.8"/></g>`;
};
// the Teller's "take" drawing carries a hard floor stroke from her heel far past her toe (trace, listed for the actor builders): keep only what is above the sole line, and below it only what is behind her toe
const noFloorLine = (f, svg, id) => `<clipPath id="${id}"><rect x="-2000" y="-100" width="4000" height="${(f.floorY + 0.5 + 100).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;   // the Teller take bootF trace carries a 600 px stroke 1-4 px under the sole: cut everything below the floor
shot("4-counter", 4, (u, t) => {
  const fr = FR(u), cam = camAt(u, 4, 1.12, 0, 20), S = hallCounterSet({ t, cam }), K = LOOK.counter, { mkG, mkT, tArm, e0, e1, Hh, un, L } = handoff();
  const arrive = E(u / 0.5), w = E((u - PASS) / 0.45), settle = E((u - 2.6) / 0.6) * (1 - E((u - 3.6) / 0.4));   // the taker's hand arrives; the giver's arm comes down after the pass; she draws the envelope in a little
  const tz = Object.fromEntries(Object.entries(tArm).map(([k, v]) => [k, v * arrive]));
  const gp = { armF: -2 - 30 * w, foreF: -26 * w, handF: 0, head: -1.2 * w + 0.5 * breathe(u), torso: 0.4 * breathe(u, 1), blink: blinkF(fr, 22) }, tp = { ...tz, torso: 0.4 * breathe(u, 2) + 0.8 * settle, head: 0.6 * breathe(u, 0.6) - 1.2 * settle, blink: blinkF(fr, 96) };
  const gv = mkG(gp), tk = mkT(tp);
  // the one envelope sits between the two grips; before she arrives it hangs from his hand alone, after the pass from hers alone
  const E0 = gv.anchor("grip", "handF"), E1 = tk.anchor("grip", "handN"), dv = [E1[0] - E0[0], E1[1] - E0[1]], dl = Math.hypot(dv[0], dv[1]) || 1;
  const hold = u < 0.5 ? E0 : u < PASS ? E0 : E1, dir = u < 0.5 ? un : u < PASS ? [dv[0] / dl, dv[1] / dl] : un, p = u < PASS ? hold : [E1[0] - un[0] * L, E1[1] - un[1] * L], q = [p[0] + dir[0] * L, p[1] + dir[1] * L];
  envelopeShared(gv, tk, { e0: E0, e1: E1, giverHolds: u < PASS, takerHolds: u >= 0.5 });
  footOnFloor(gv, { owner: "talker.feet", at: "floor", part: "bootN" }); footOnFloor(tk, { owner: "teller.feet", at: "floor", part: "bootN" });
  head(gv, cam); head(tk, cam);
  const bodyG = mkG(gp, { omit: ["envelope"] }), bodyT = mkT(tp, { omit: ["envelope"] }), handG = mkG(gp, { only: ["handF"] }), handT = mkT(tp, { only: ["handN"] });
  const env = envelopeSvg(p, q, Hh, "env");
  const one = (f, bd, id) => shade(S, f, { body: 0.18, sx: 0.55, shoe: 0.42 }) + noFloorLine(f, lightFig(K, f, t, bd.svg()), id);
  return wrap(compose(S, one(gv, bodyG, "nflg") + one(tk, bodyT, "nfl") + `<g style="filter:${K.ff(gv.x, gv.floorY, t)}">${env}</g>` + lightFig(K, gv, t, handG.svg()) + lightFig(K, tk, t, handT.svg())));
}, [{ id: "giver-holds", kind: "grip", hand: "talker.handF", prop: "envelope.give", from: 0, to: 1.9 }, { id: "taker-holds", kind: "grip", hand: "teller.handN", prop: "envelope.take", from: 0.6, to: 4 }]);

// ---- 5. hall-stair (the plate stays hall-stair; its handrail and balusters are in S.front, over the legs): the Teller climbs the stair cycle (stair1..4), 20 frames a riser (5 per drawing), 4 risers (80 frames).
//   H = the tread rise / 0.8 (the key's front foot stands about 0.8 H over its rear sole, so both feet can stand on treads; the plate's treads shrink up the flight, so does she). The rear heel stands on tread m (drawings 1-2)
//   or m + 1 (drawings 3-4) at one heel x per tread (so the body only moves up and forward at the cut, no hop); the far arm (armF / foreF) puts the grip ON the rail line, the front leg (thighF / shinF / footF) puts the front
//   sole ON the next tread (drawings 1, 2, 4). The grip hand is drawn again over S.front inside a disc around the grip.
const RISE_H = 0.8, K0 = 1, RISERS = 4, STAIR_V = ["stair1", "stair2", "stair3", "stair4"], STAIR_SURF = (m, x) => AS.stair.lipAt(m, x) - 0.4 * AS.stair.treads[m].run;
const HEEL = new Map();
const stairHeel = (m) => {   // one heel x on tread m: the mean of the x that puts each of the 4 drawings' grip on the rail
  if (HEEL.has(m)) return HEEL.get(m);
  const Hh = AS.stair.treads[m].rise / RISE_H, T = AS.stair.treads[m], xs = STAIR_V.map((v) => { const ki = keyInfo(ACTORS.teller.draw, v), hj = ki.joints.heelN, g = ki.anchors.grip;
    const err = (hx) => AS.rail.at(hx + (g[0] - hj[0]) * Hh) - (STAIR_SURF(m, hx) - (g[1] - hj[1]) * Hh); let lo = T.x0 - 200, hi = 1100; for (let q = 0; q < 50; q++) { const mm = (lo + hi) / 2; if (err(mm) > 0) lo = mm; else hi = mm; } return (lo + hi) / 2; });
  const x = xs.reduce((a, b) => a + b, 0) / 4; HEEL.set(m, x); return x;
};
shot("5-stair", RISERS * RISER_FRAMES / FPS, (u, t) => {
  const fr = FR(u), n = Math.floor(fr / RISER_FRAMES), ph = (fr % RISER_FRAMES) / RISER_FRAMES, i = Math.min(3, Math.floor(ph * 4)), v = STAIR_V[i], m = K0 + n + (i >= 2 ? 1 : 0);
  const cam = camAt(u, 2.667, 1.3, 0, -90, 1.3, -130, -90), S = hallStairSet({ t, cam }), K = LOOK.stair, Tm = AS.stair.treads[m], Hh = Tm.rise / RISE_H, hx = stairHeel(m);
  const turn = E((u - 1.0) / 0.6) * (1 - E((u - 2.6) / 0.7));
  const ki = keyInfo(ACTORS.teller.draw, v), hj = ki.joints.heelN, ox = hx - hj[0] * Hh, oy = STAIR_SURF(m, hx) + hj[1] * Hh;
  const mk = (ex = {}, o = {}) => person("teller", { view: v, id: "teller", at: [ox, oy], H: Hh, pin: [0, 0], ...o, pose: { head: 3 * turn + 0.8 * breathe(u, 1.3), blink: blinkF(fr, 40) + blinkF(fr, 96), ...ex } });
  const f0 = mk(), gx = f0.anchor("grip", "handF");
  const arm = reachTo(mk, { anchor: "grip", part: "handF", target: [gx[0], AS.rail.at(gx[0])], bones: ["armF", "foreF"] });
  let leg = {};
  if (i !== 2) { const J = ki.joints, tp = f0.pt(J.toeF, "bootF"), hp = f0.pt(J.heelF, "bootF"), mm = m + 1; leg = reachTo((ex) => mk({ ...arm, ...ex }), { anchor: J.toeF, part: "bootF", target: [tp[0], STAIR_SURF(mm, tp[0])], bones: ["thighF", "shinF", "footF"], also: { anchor: J.heelF, part: "bootF", target: [hp[0], STAIR_SURF(mm, hp[0])] } }); }
  const f = mk({ ...arm, ...leg });
  const rail = [200, 1100].map((x) => [x, AS.rail.at(x)]);
  handOnRail(f, { rail });
  const tread = (mm, x0) => ({ id: "tread", a: [x0 - 300, STAIR_SURF(mm, x0 - 300)], b: [x0 + 300, STAIR_SURF(mm, x0 + 300)] });
  footOn(f, { owner: "teller.footN", at: hj, part: "bootN", on: tread(m, hx) });
  if (i !== 2) { const J = ki.joints, lo = f.pt(J.toeF, "bootF")[1] > f.pt(J.heelF, "bootF")[1] ? J.toeF : J.heelF; footOn(f, { owner: "teller.footF", at: lo, part: "bootF", on: { ...tread(m + 1, f.pt(lo, "bootF")[0]), id: "tread2" } }); }
  head(f, cam);
  const gp = f.anchor("grip", "handF"), fig = lightFig(K, f, t), grip = mk({ ...arm, ...leg }, { only: ["handF", "sfillF", "sleeveF"] });
  return wrap(S.back + S.mid + `<g transform="${S.xf.ground}">${shade(S, f, { body: 0, shoe: 0.3 })}${fig}</g>` + S.front + `<clipPath id="hc5" clipPathUnits="userSpaceOnUse"><circle cx="${gp[0].toFixed(1)}" cy="${gp[1].toFixed(1)}" r="${(0.45 * f.H).toFixed(1)}"/></clipPath><g transform="${S.xf.ground}" clip-path="url(#hc5)">${lightFig(K, f, t, grip.svg())}</g>` + S.light);
}, [{ id: "hand-on-rail", kind: "rest", prop: "teller.grip", on: "rail.1", from: 0, to: 2.6 }, { id: "rear-foot", kind: "foot", foot: "teller.footN", on: "tread", from: 0, to: 2.6 }]);

// ---- 6. hall-carry: the Talker carries the box toward the camera down the aisle (A.aisle.at(u): head 107 -> 143 px, +33 % in 3.6 s = 8 %/s), the carry cycle played IN PLACE on one card (planted shoes cannot stand still: a profile
//   stride is 2.28 H sideways per step, the aisle is 1.2 m wide), the path angled a little right of the aisle centre. The camera pushes straight down the aisle (z 1.0 -> 1.12). Open question for the director, see the report.
shot("6-carry", 4, (u, t) => {
  const fr = FR(u), cam = camAt(u, 4, 1.12), S = hallCarrySet({ t, cam }), K = LOOK.carry, k = E(u / 4), uu = lerp(0.8, 0.55, k), P = AC.aisle.at(uu), Hh = plateH("talker", P.head), turn = E((u - 1.2) / 0.6) * (1 - E((u - 2.8) / 0.7));
  const x = P.x - 70 + 170 * k;   // a little right of the aisle centre, drifting right
  const f = walkerAt("talker", { id: "talker", at: [x, P.y], H: Hh, n: fr / STEP_FRAMES, cyc: "carry", planted: false, extra: { torso: 0.5 * breathe(u), head: -2.5 * turn + 0.8 * breathe(u, 0.9), blink: blinkF(fr, 30) + blinkF(fr, 85) } });
  const gN = logKeyHand(f, { side: "N", anchor: "gripN", part: "handN", dir: [1, 0], holds: "talker.box" }); logKeyHand(f, { side: "F", anchor: "gripF", part: "handF", dir: [-1, 0], holds: "talker.box" });
  const bb = f.info.anchors.boxBottom, bm = f.pt([(bb[0][0] + bb[1][0]) / 2, (bb[0][1] + bb[1][1]) / 2], "box");
  logProp({ id: "talker.box", at: bm, base: bm, grip: gN, heldBy: ["talker.handN", "talker.handF"], state: "carried" });
  head(f, cam);
  return wrap(compose(S, shade(S, f, { body: 0.2, sx: 0.9 }) + lightFig(K, f, t)));
}, []);

// ---- 7. street: the Teller under the umbrella crosses the wet pavement on the umbrella cycle: 16 frames a step (4 per drawing), the stride is the drawing's own so the planted shoe stands still (that is 880 px/s at this size: a 1.6 s pass); she starts in the left third and leaves
//   at the right. Rain, a warm rim from the windows on her left, the dusk grade, a mirrored reflection on the stone.
shot("7-street", 1.05, (u, t) => {
  const fr = FR(u), cam = camAt(u, 1.05, 1.15, 0, -20, 1.15, 0, -20), S = streetSet({ t, cam }), K = LOOK.street, turn = E((u - 0.3) / 0.4) * (1 - E((u - 1.0) / 0.4));
  const row = 1500, Hr = plateH("teller", AT.floor.scaleAt(row));
  const f = lateralWalk("teller", { id: "teller", from: [220, row], H: Hr, frame: fr, face: 1, cyc: "umbrella", stepFrames: 18, holds: [5 / 18, 4 / 18, 5 / 18, 4 / 18], extra: { torso: 0.4 * breathe(u), head: 3 * turn + 0.8 * breathe(u, 2.1), blink: blinkF(fr, 30) } });
  logKeyHand(f, { side: "F", anchor: "grip", part: "handF", dir: [0, -1], holds: "teller.umbrella" }); head(f, cam);
  const fig = lightFig(K, f, t);
  return wrap(S.back + S.mid + `<g transform="${S.xf.ground}">${mirrorFig(f.svg(), f.x, f.floorY, { depth: 1.5 * f.H, op: 0.3, t })}${shade(S, f, { body: 0.25, shoe: 0.3, sx: 0.9 })}${fig}</g>` + S.front + S.light);
}, []);


// ------------------------------------------------------------------------------------------------ board contract
export const TIMELINE = SHOTS.map(({ id, at, end, cut, needs }) => ({ id, at, end, cut, needs }));
export const DUR = SHOTS.reduce((a, s) => a + s.len, 0);
const shotAt = (t) => SHOTS.find((s) => t >= s.at && t < s.end) ?? SHOTS[SHOTS.length - 1];
export function draw(t) { faces.length = 0; const s = shotAt(t), tt = Math.min(t, DUR - 1e-6); return s.fn(tt - s.at, tt); }
export function probe(t) { draw(t); return { shot: shotAt(t).id, faces: faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption: null, captionLine: null }; }
