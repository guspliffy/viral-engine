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
import { keyInfo, person, walkerAt, floorLine, footOn, footOnFloor, seatOnChair, handOnDesk, handOnRail, handOnShelfItem, envelopeShared, reachTo, logKeyHand, plateH, wetMirror, CYCLES, ACTORS, HM } from "../lib/crime/stage-c.mjs";
import { readFileSync } from "node:fs";
import { bump, E } from "../lib/crime/util.mjs";
import { tellerHead } from "../lib/crime/cast/traced/lean.mjs";
import { logProp } from "../lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 28;
export const HEAD = "";
const SL = 4;

// ------------------------------------------------------------------------------------------------ ONE place per hold: which cycle a shot plays (null = hold the key); the stair cycle is not in the actor files yet
//   the stair cycle (teller stair1..4) is staged by stairPlace() in shot 5
const CYCLE = { stair: "stair", carry: "carry", umbrella: "umbrella" };
// the carry walks toward the camera down the aisle line: a profile drawing cannot plant its shoe while the body goes toward the lens, so n (the steps) comes from a cadence and the planted shoe SLIDES (reported)
// the street walk: "row" = across the frame on one floor row (n from the screen distance, planted shoes still); "line" = along A.walk (toward the camera, planted shoes slide)
const PATH = { street: "row", carryCadence: 1.0, streetCadence: 0.95 };

// ------------------------------------------------------------------------------------------------ small animation helpers (deterministic)
const breathe = (t, seed = 0) => Math.sin(t * 2 * Math.PI / 3.6 + seed);
const blinkAt = (t, t0) => bump(t, t0 - 0.07, t0, t0 + 0.03, t0 + 0.1);   // 0 -> 1 -> 0 around t0 (a 0.17 s blink)
const talk = (t, t0, t1) => (t < t0 || t > t1 ? 0 : 0.15 + 0.55 * Math.abs(Math.sin((t - t0) * 9.3)) * (0.6 + 0.4 * Math.sin((t - t0) * 3.1)));
const lerp = (a, b, k) => a + (b - a) * k;
const camAt = (u, z1, x1 = 0, y1 = 0) => { const k = E(u / SL); return { z: 1 + (z1 - 1) * k, x: x1 * k, y: y1 * k }; };   // a slow push from camera 0

// render.mjs loads the page from about:blank, which cannot read the sets' file:// WebP layers: each one is inlined as a data URI (read once, cached) until render.mjs allows file access
const URI = new Map();
const inline = (s) => s.replace(/file:\/\/([^"')\s]+\.webp)/g, (m, p) => (URI.has(p) ? URI : URI.set(p, `data:image/webp;base64,${readFileSync("/" + p.replace(/^\//, "")).toString("base64")}`)).get(p));
const wrap = (body) => inline(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`);
const faces = [];   // probe(t) faces of the frame being drawn (head circle, screen px after the camera)
const head = (f, cam) => { const m = camMatrix(cam, 1), p = f.joint("head", "head"), x = m[0] * p[0] + m[4], y = m[3] * (p[1] - 0.3 * f.H) + m[5]; faces.push({ x, y, r: 0.65 * f.H * m[0] }); };
// the figure in the set's light, with a soft contact shadow under its origin
const put = (S, ff, f, t, { shadow = 0.5, sx = 0.9, sy = 0.14 } = {}) => (shadow ? S.shadow(f.x, f.floorY, sx * f.H, sy * f.H, shadow) : "") + `<g style="filter:${ff(f.x, f.floorY, t)}">${f.svg()}</g>`;
const compose = (S, actors, tail = "") => S.back + S.mid + `<g transform="${S.xf.ground}">${actors}</g>` + (S.mid2 || "") + (S.counter && tail === "counter" ? S.counter : "") + S.front + S.light;

// ------------------------------------------------------------------------------------------------ the shots
const SHOTS = [];
const shot = (id, fn, needs = []) => SHOTS.push({ id, at: SHOTS.length * SL, end: (SHOTS.length + 1) * SL, cut: "time", needs, fn });

// ---- 1. hall-wide: slow push. A lean extra and a recoloured compact (look.body) cross on the walk keys, the Talker stands at the counter (A.counter.spots.front)
const lateral = (who, { id, row, x0, x1, u, face, look, hm = HM[who] }) => {   // a screen-lateral walk on one floor row: n from the screen distance, the planted shoe stands still
  const Hh = AW.floor.scaleAt(row) * hm / 0.2365, x = lerp(x0, x1, u / SL), n = Math.abs(x - x0) / (ACTORS[who].walk.step * Hh);
  return walkerAt(who, { id, at: [x, row], H: Hh, n, face, look });
};
shot("1-wide", (u, t) => {
  const cam = camAt(u, 1.05, 14), S = hallWideSet({ t, cam }), sp = AW.counter.spots.front;
  const a = lateral("lean", { id: "extraA", row: 985, x0: 230, x1: 800, u, face: 1 });
  const b = lateral("compact", { id: "extraB", row: 1065, x0: 800, x1: 230, u, face: -1, look: { colors: { vest: "#3f5f66", sleeve: "#d8c8a8", leg: "#4a4036" }, body: { w: 1.12, h: 0.96 } } });
  const talker = person("talker", { view: "tq", id: "talker", at: [sp.x, sp.y], H: plateH("talker", sp.head), ground: true, pose: { torso: 0.6 * breathe(u), head: 1.2 * breathe(u, 1.7) } });
  footOnFloor(talker, { owner: "talker.feet", at: [0, 0], part: "bootN" });
  for (const f of [a, b, talker]) head(f, cam);
  return wrap(compose(S, put(S, ffW, a, t, { shadow: 0.4 }) + put(S, ffW, talker, t, { shadow: 0.5 }) + put(S, ffW, b, t, { shadow: 0.4 })));
}, []);

// ---- 2. hall-desk: the Teller on the chair, far hand on the desk top; blink at 1.2 s, head turn toward the camera, talk 2-3 s
//   The key's proportions do not fit the plate (seat to desk top is 1.23 H in the key, 0.9 H in the plate): H is solved so that the seat sits ON the chair seat AND the hand underside lands in the near half of
//   the desk top (the band between the top's mid line and its near edge); that makes H smaller than the plate's head scale (see DESK below) and lifts the shoes off the floor line.
const DESK = (() => {
  const S0 = AD.chair.seat.top, seatAt = (x) => S0[0][1] + (S0[1][1] - S0[0][1]) * (x - S0[0][0]) / (S0[1][0] - S0[0][0]);
  const sx = (S0[0][0] + S0[1][0]) / 2, seatY = seatAt(sx), band = [AD.desk.top.restAt[1], AD.desk.top.front[0][1]];   // near half of the top, plate y
  return { sx, seatY, band, seatAt };
})();
shot("2-desk", (u, t) => {
  const cam = camAt(u, 1.04, 8), S = hallDeskSet({ t, cam }), HD = 127;   // H: hand underside at ~898 (band 894.5 .. 918.7), plate head scale there would be 148
  const turn = E((u - 1.3) / 0.45) * (1 - E((u - 3.3) / 0.5));
  const lk = { head: { actor: tellerHead, views: { desk: turn > 0.5 ? "front" : "tq" } } };
  const probe0 = person("teller", { view: "desk", id: "teller", at: [0, 0], H: HD, pin: [0, 0], look: lk });
  const ks = probe0.info.anchors.seatTop, seatMidK = (ks[0][0] + ks[1][0]) / 2, ox = DESK.sx - seatMidK * HD, oy = DESK.seatAt(DESK.sx) + ks[0][1] * HD;
  const f = person("teller", { view: "desk", id: "teller", at: [ox, oy], H: HD, pin: [0, 0], look: lk,
    pose: { blink: blinkAt(u, 1.2), mouth: talk(u, 2, 3), torso: 0.5 * breathe(u), head: -3 * turn + 0.8 * breathe(u, 2) } });
  seatOnChair(f, { seat: { id: "chair.seat", a: AD.chair.seat.top[0], b: AD.chair.seat.top[1] } });
  const hr = f.info.anchors.handRest, ln = f.info.anchors.deskTop, tt = (hr[0] - ln[0][0]) / (ln[1][0] - ln[0][0]), under = [hr[0], ln[0][1] + (ln[1][1] - ln[0][1]) * tt], hy = f.pt(under, "handF")[1];
  const ty = Math.min(DESK.band[1], Math.max(DESK.band[0], hy));   // the desk top is a band of depth: the line the hand rests on is the one at the hand's own row inside the near half
  handOnDesk(f, { top: { id: "desk.top", a: [AD.desk.top.front[0][0], ty], b: [AD.desk.top.front[1][0], ty] } });
  footOnFloor(f, { owner: "teller.feet", at: "floor", part: "bootN" }); head(f, cam);
  return wrap(compose(S, `<g style="filter:${ffD(f.x, f.floorY, t)}">${f.svg()}</g>`));
}, [{ id: "hand-on-desk", kind: "rest", prop: "teller.handrest", on: "desk.top", from: 0, to: 4 }, { id: "seat", kind: "rest", prop: "teller.seat", on: "chair.seat", from: 0, to: 4 }]);

// ---- 3. hall-aisle: the Talker kneels at the low shelf, the folder end ON the board lip at its x; a pull back of the reaching arm (armF / foreF / handF solved by reachTo so the folder end stays on the lip), a head turn
//   H from the lip: the board is 0.43 m high at the post and the key's folder is 1.989 H high, so H = (post base - lip) / 2.039 (about 0.78 of the plate's head scale), the figure stands on the shelf foot row
const LIP = AA.shelf.board.lip, lipY = (x) => LIP[0][1] + (LIP[1][1] - LIP[0][1]) * (x - LIP[0][0]) / (LIP[1][0] - LIP[0][0]), SLOPE = (LIP[1][1] - LIP[0][1]) / (LIP[1][0] - LIP[0][0]);
shot("3-aisle", (u, t) => {
  const cam = camAt(u, 1.04, 10), S = hallAisleSet({ t, cam }), XF = 800, HK = (AA.shelf.post.base - lipY(AA.shelf.post.x1)) / 2.039;
  const pull = E((u - 1.6) / 1.4) * (1 - E((u - 3.0) / 1.0)), turn = E((u - 0.5) / 0.5) * (1 - E((u - 2.2) / 0.6)), d = 0.35 * HK * pull;   // pull back: the folder end slides d px back along the lip
  const base = { torso: 0.5 * breathe(u) - 2.5 * pull, head: 4 * turn - 3 * pull + 0.8 * breathe(u, 1) };
  const mk = (ex) => person("talker", { view: "kneel", id: "talker", at: [XF, lipY(XF)], H: HK, pin: [3.705, 2.039], pose: { ...base, ...ex } });
  const arm = reachTo(mk, { anchor: "folderEnd", part: "handF", target: [XF - d, lipY(XF - d)], bones: ["armF", "foreF", "handF"] });   // the reaching arm's bones (kneel key): the folder end stays ON the sloping lip while the arm draws back
  const f = mk(arm);
  handOnShelfItem(f, { board: { id: "shelf.lip", a: LIP[0], b: LIP[1] }, base: "folderEnd" });
  footOnFloor(f, { owner: "talker.knee", at: [0.5, 0.05], part: "legN", planted: u < 1.6 || u > 3.95 }); head(f, cam);
  return wrap(S.back + S.mid + S.front + `<g transform="${S.xf.ground}">${S.shadow(f.x + 1.4 * f.H, f.floorY, 2.3 * f.H, 0.2 * f.H, 0.5)}<g style="filter:${ffA(f.x, f.floorY, t)}">${f.svg()}</g></g>` + S.light);
}, [{ id: "folder-on-board", kind: "rest", prop: "talker.folder", on: "shelf.lip", from: 0, to: 4 }, { id: "grip-folder", kind: "grip", hand: "talker.handF", prop: "talker.folder", from: 0, to: 4 }]);

// ---- 4. hall-counter: ONE envelope. Talker gives (faces right), Teller takes (flip -1) on A.spots at the plate's head scale; at 2.0 s the hand opens and withdraws, the envelope stays with her
//   The two key drawings of the envelope are fitted to ONE segment e0 -> e1; each arm is solved (reachTo) so its grip lands on its end of it; one envelope is drawn (the Talker's until the pass, the Teller's after it).
const PASS = 2.0, HAND = {};
function handoff() {
  if (HAND.a) return HAND;
  const Hh = plateH("talker", AK.spots.giver.head), a = [AK.spots.giver.x - 218, AK.spots.giver.y], b = [a[0] + 4.7 * Hh, a[1]];   // 4.7 H apart: the give free end meets the take grip (spots note); shifted left so the taker stays in frame
  const mkG = (ex = {}, omit = []) => person("talker", { view: "give", id: "talker", at: a, H: Hh, pin: "floor", pinX: 0, pose: ex, omit }),
    mkT = (ex = {}, omit = []) => person("teller", { view: "take", id: "teller", at: b, H: Hh, pin: "floor", pinX: 0, flip: -1, pose: ex, omit }), g0 = mkG(), t0 = mkT();
  const gG = g0.anchor("grip", "handF"), gF = g0.anchor("freeEnd", "handF"), tG = t0.anchor("grip", "handN"), tF = t0.anchor("freeEnd", "handN");
  const lg = Math.hypot(gF[0] - gG[0], gF[1] - gG[1]), lt = Math.hypot(tG[0] - tF[0], tG[1] - tF[1]), L = (lg + lt) / 2, un = [(gF[0] - gG[0]) / lg, (gF[1] - gG[1]) / lg];
  const e0 = gG, e1 = [e0[0] + un[0] * L, e0[1] + un[1] * L];
  Object.assign(HAND, { a, b, e0, e1, mkG, mkT, gArm: { armF: 0, foreF: 0, handF: 0 },
    tArm: reachTo(mkT, { anchor: "grip", part: "handN", target: e1, bones: ["armN", "foreN", "handN"], also: { anchor: "freeEnd", target: [e1[0] - un[0] * lt, e1[1] - un[1] * lt] } }) });
  return HAND;
}
shot("4-counter", (u, t) => {
  const cam = camAt(u, 1.04, -10), S = hallCounterSet({ t, cam }), { mkG, mkT, gArm, tArm, a, b, e0, e1 } = handoff(), w = E((u - PASS) / 0.7);   // w: the giver's arm withdrawing after the pass
  const gp = { armF: gArm.armF - 3 * w, foreF: gArm.foreF - 26 * w, handF: gArm.handF, head: -1.2 * w + 0.5 * breathe(u), torso: 0.4 * breathe(u, 1) }, tp = { ...tArm, torso: 0.4 * breathe(u, 2), head: 0.6 * breathe(u, 0.6) };
  const gv = mkG(gp), tk = mkT(tp);   // the logged figures
  // ONE envelope on screen: both bodies are drawn without their own envelope, and the envelope drawn by the key that holds it is laid over them: his until the pass, hers after it, crossfaded over 2 frames (0.07 s) (the two drawings differ in size and by up to 12 px)
  const a1 = E((u - (PASS - 0.035)) / 0.07), bodyG = mkG(gp, ["envelope"]), bodyT = mkT(tp, ["envelope"]);
  envelopeShared(gv, tk, { e0, e1, giverHolds: u < PASS, takerHolds: true });
  footOnFloor(gv, { owner: "talker.feet", at: "floor", part: "bootN" }); footOnFloor(tk, { owner: "teller.feet", at: "floor", part: "bootN" });
  head(gv, cam); head(tk, cam);
  const lay = (body, full, alpha, ff) => `<g style="filter:${ff}">${body.svg()}${alpha > 0 ? `<g opacity="${alpha.toFixed(3)}">${full.svg()}</g>` : ""}</g>`;
  return wrap(compose(S, S.shadow(gv.x, gv.floorY, 1.1 * gv.H, 0.16 * gv.H, 0.5) + lay(bodyG, gv, 1 - a1, ffK(gv.x, gv.floorY, t)) + S.shadow(tk.x, tk.floorY, 1.1 * tk.H, 0.16 * tk.H, 0.5) + lay(bodyT, tk, a1, ffK(tk.x, tk.floorY, t))));
}, [{ id: "giver-holds", kind: "grip", hand: "talker.handF", prop: "envelope.give", from: 0, to: 1.9 }, { id: "taker-holds", kind: "grip", hand: "teller.handN", prop: "envelope.take", from: 0, to: 4 }]);

// ---- 5. hall-stair: the Teller climbs three treads on the stair cycle (stair1..4, stairPose's drawings), far hand on the rail, rear shoe planted on its tread
//   Staged from the plate, not from stairPose's own `at` (the plate's treads differ in rise, run and head size): per frame the drawing and the planted tread come from the cycle (rear shoe on tread i for drawings 1-2, i + 1 for 3-4),
//   H follows the plate's head size at the climber's tread (x STAIR_C), and the heel x is SOLVED so that the grip lies on the rail line first; the rear heel then stands exactly on the tread (y = lip - 0.4 run).
//   Left over (listed): the front shoe in drawing 4 hovers above the next tread (the key's front foot is 0.79 H over the rear sole, the plate's rise ~0.65 H); drawings 1-2 stand it on a small block the plate does not have.
const STAIR_I0 = 2, STAIR_RATE = 0.75, STAIR_C = 0.9, TREAD_OF = [0, 0, 1, 1];
const headAtTread = (m) => { const T = AS.stair.treads, a = Math.min(11, Math.floor(m)), f = m - a; return T[a].head * (1 - f) + T[a + 1].head * f; };
function stairPlace(t) {   // t = steps climbed (1 = the four drawings once = one tread)
  const n = Math.floor(t), fr = t - n, i = fr < 0.25 ? 0 : fr < 0.5 ? 1 : fr < 0.75 ? 2 : 3, v = `stair${i + 1}`, k = STAIR_I0 + n + TREAD_OF[i], Hh = plateH("teller", headAtTread(k + 0.5)) * STAIR_C;   // H steps with the planted tread (a held drawing keeps one scale: the heel stays put)
  const ki = keyInfo(ACTORS.teller.draw, v), hj = ki.joints.heelN, g = ki.anchors.grip, T = AS.stair.treads[k], ty = (hx) => AS.stair.lipAt(k, hx) - 0.4 * T.run;
  const err = (hx) => AS.rail.at(hx + (g[0] - hj[0]) * Hh) - (ty(hx) - (g[1] - hj[1]) * Hh);   // rail below the grip: > 0; it falls as the climber moves right
  let lo = T.x0 - 200, hi = 1100; for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (err(m) > 0) lo = m; else hi = m; }
  const hx = (lo + hi) / 2; return { v, i, k, Hh, ox: hx - hj[0] * Hh, oy: ty(hx) + hj[1] * Hh, hj, tread: (x0) => ({ id: "tread", a: [x0, ty(x0)], b: [x0 + 500, ty(x0 + 500)] }) };
}
shot("5-stair", (u, t) => {
  const cam = camAt(u, 1.04, 12), S = hallStairSet({ t, cam }), turn = E((u - 1.0) / 0.6) * (1 - E((u - 2.6) / 0.7)), P = stairPlace(STAIR_RATE * u);
  const f = person("teller", { view: P.v, id: "teller", at: [P.ox, P.oy], H: P.Hh, pin: [0, 0], pose: { head: 3 * turn + 0.8 * breathe(u, 1.3) } });   // no torso bone here: it would move the planted heel
  const rail = [200, 1100].map((x) => [x, AS.rail.at(x)]);   // the rail centre line over the climber's reach: one segment, rail.1
  handOnRail(f, { rail });
  footOn(f, { owner: "teller.footN", at: P.hj, part: "bootN", on: P.tread(P.ox - 300) });
  head(f, cam);
  // the climber stands BEHIND the balusters (S.front is drawn over the legs) but her hand is ON the rail: the figure is drawn again after S.front, clipped to a disc around the grip
  const gp = f.anchor("grip", "handF"), fig = `<g style="filter:${ffS(f.x, f.floorY, t)}">${f.svg()}</g>`;
  return wrap(S.back + S.mid + `<g transform="${S.xf.ground}">${fig}</g>` + S.front + `<clipPath id="hc5" clipPathUnits="userSpaceOnUse"><circle cx="${gp[0].toFixed(1)}" cy="${gp[1].toFixed(1)}" r="${(0.55 * f.H).toFixed(1)}"/></clipPath><g transform="${S.xf.ground}" clip-path="url(#hc5)">${fig}</g>` + S.light);
}, [{ id: "hand-on-rail", kind: "rest", prop: "teller.grip", on: "rail.1", from: 0, to: 4 }, { id: "rear-foot", kind: "foot", foot: "teller.footN", on: "tread", from: 0, to: 4 }]);

// ---- 6. hall-carry: the Talker carries the box toward the camera down the aisle (A.aisle.at(u): u 0.74 -> near u 0.62, head under 160 px with the push), carry1..4 cycle; the key hold is the fallback
shot("6-carry", (u, t) => {
  const cam = camAt(u, 1.05), S = hallCarrySet({ t, cam }), k = E(u / SL), uu = lerp(0.74, 0.62, k), P = AC.aisle.at(uu), Hh = plateH("talker", P.head), turn = E((u - 1.2) / 0.6) * (1 - E((u - 2.8) / 0.7));
  const f = CYCLE.carry ? walkerAt("talker", { id: "talker", at: [P.x, P.y], H: Hh, n: PATH.carryCadence * u * 1.6, cyc: "carry", planted: false, extra: { torso: 0.5 * breathe(u), head: -2.5 * turn + 0.8 * breathe(u, 0.9) } })
    : person("talker", { view: "carry", id: "talker", at: [P.x, P.y], H: Hh, ground: true, pose: { torso: 0.5 * breathe(u), head: -2.5 * turn + 0.8 * breathe(u, 0.9) } });
  const v = f.pose.view ?? "carry1", gN = logKeyHand(f, { side: "N", anchor: "gripN", part: "handN", dir: [1, 0], holds: "talker.box" }); logKeyHand(f, { side: "F", anchor: "gripF", part: "handF", dir: [-1, 0], holds: "talker.box" });
  const bb = f.info.anchors.boxBottom, bm = f.pt([(bb[0][0] + bb[1][0]) / 2, (bb[0][1] + bb[1][1]) / 2], "box");
  logProp({ id: "talker.box", at: bm, base: bm, grip: gN, heldBy: ["talker.handN", "talker.handF"], state: "carried" });
  if (!CYCLE.carry) footOnFloor(f, { owner: "talker.feet", at: "floor", part: "bootN" });
  head(f, cam);
  return wrap(compose(S, put(S, ffC, f, t, { sx: 1.0, sy: 0.17 })));
}, []);

// ---- 7. street: the Teller under the umbrella, umbrella1..4 cycle, rain, a subtle wet mirror (wetMirror: only the first ~1.3 H under the feet, masked, blurred, dark)
shot("7-street", (u, t) => {
  const cam = camAt(u, 1.04, 8), S = streetSet({ t, cam }), turn = E((u - 1.1) / 0.6) * (1 - E((u - 2.7) / 0.7));
  const row = 1450, Hr = plateH("teller", AT.floor.scaleAt(row)), stepH = CYCLES.umbrella.walk.step * Hr;
  const k = u / SL, line = AT.walk.at(lerp(0.2, 0.62, E(k)));   // "line": along A.walk, toward the camera or away (planted shoes slide); "row": across the frame
  const pos = PATH.street === "line" ? { x: line.x, y: line.y, H: plateH("teller", line.head), n: PATH.streetCadence * u } : { x: lerp(150, 930, k), y: row, H: Hr, n: (lerp(150, 930, k) - 150) / stepH };
  const f = walkerAt("teller", { id: "teller", at: [pos.x, pos.y], H: pos.H, n: pos.n, cyc: "umbrella", extra: { torso: 0.4 * breathe(u), head: 3 * turn + 0.8 * breathe(u, 2.1) } });
  logKeyHand(f, { side: "F", anchor: "grip", part: "handF", dir: [0, -1], holds: "teller.umbrella" }); head(f, cam);
  const fig = `<g style="filter:${ffT(f.x, f.floorY, t)}">${f.svg()}</g>`;
  return wrap(S.back + S.mid + `<g transform="${S.xf.ground}">${wetMirror(fig, f.x, f.floorY, { depth: 1.5 * f.H, op: 0.4, t })}${S.shadow(f.x, f.floorY, 0.9 * f.H, 0.12 * f.H, 0.5)}${fig}</g>` + S.front + S.light);
}, []);

// ------------------------------------------------------------------------------------------------ board contract
export const TIMELINE = SHOTS.map(({ id, at, end, cut, needs }) => ({ id, at, end, cut, needs }));
const shotAt = (t) => SHOTS.find((s) => t >= s.at && t < s.end) ?? SHOTS[SHOTS.length - 1];
export function draw(t) { faces.length = 0; const s = shotAt(t); return s.fn(Math.min(t, DUR - 1e-6) - s.at, Math.min(t, DUR - 1e-6)); }
export function probe(t) { draw(t); return { shot: shotAt(t).id, faces: faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption: null, captionLine: null }; }
