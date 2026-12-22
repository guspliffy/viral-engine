// S0b proof board: the flat scene composer (tools/svg2d/lib/legend-lusca-scene-flat.mjs) at the proof frames of its shots.
//   node storyboards/series/legend/lusca/proof/scene-flat.mjs table                    -> weight (KB) of every frame + mean luminance
//   node storyboards/series/legend/lusca/proof/scene-flat.mjs one <id> [out.png]       -> one 1080 x 1920 still (or the frame's svg with .svg)
//   node storyboards/series/legend/lusca/proof/scene-flat.mjs sheets                   -> sceneB-1.jpg, sceneB-2.jpg (5 x 2 frames) + sceneB-27.jpg
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/lusca/proof/scene-flat.mjs      (the board: every frame lives 0.5 s from its time)
// The frame table FRAMES is also the copyable example of every call: one `scene(x, t, {...})` per view.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as LU from "../../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as SEA from "../../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import * as K from "../../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { rope as ropeSvg, layRope, lineToHole } from "../../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { scene, peel, spray, warmPalms } from "../../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { limbsOf } from "../../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { wristLoop } from "../../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
import { kitAt } from "../board.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = { on: false };
const { M, E, n } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" }), aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
// a person for scene(): { person, state: (ctx) -> stock state with .at }
const who = (person, f) => ({ person, state: f });
// a standing / kneeling stock state placed on px (x, y = feet) at k, facing dir (+1 right, -1 left), seen at `yaw` deg, with an expression
const put = (A, clip, t, x, y, k, o = {}) => { const s = play(t, clip), expr = o.expr ?? s.pose.expr; return { ...s, pose: { ...s.pose, expr }, at: { x, y, k, yaw: o.yaw ?? s.yaw } }; };

// ------------------------------------------------------------------------------------------------ the proof frames
// { id, t (board s), what (the spec block it is judged against), draw: (x, t) -> svg }
export const FRAMES = [
  { id: "24", t: 57.2, what: "24 standing: waist-deep boy at STAND k 194, Papa behind left on his knees (kneelTo, new kneel), milk, rope loose between, a 400 px pool of pale sand round them", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, {
      pool: [...LP.PLACES.STAND, 90],
      boy: who(BOY, (c) => { const [px, py] = c.feet(LP.PLACES.STAND); return put(aB(-1), aB(-1).stand(), 1.3, px, py, c.k([...LP.PLACES.STAND, 0]), { expr: "smile", yaw: -20 }); }),
      papa: who(PAPA, (c) => { const k = 170, px = 275, py = 1450, s = BM.kneelTo(aP(1), 9, { k, x: px, y: py, yaw: 35, expr: "calm", hand: () => [px + 0.55 * k, py - 3.55 * k] }); return s; }),
    });
  } },
  { id: "28", t: 66.0, what: "28 pull: boy left (yaw 60), Papa right, both fists on his forearm, the monster's hand round his ankle", draw: (x, t) => {
    const u = x.u, H = LP.PLACES.HOLD;
    let pa;   // Papa's giveArm, placed on the HOLD point of this frame's camera
    const papa = (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]); pa = BM.giveArm(aP(-1), u, { k, x: px, y: py, yaw: -35, hand: () => [px - 1.21 * k, py - 2.86 * k] }); pa.pose = { ...pa.pose, expr: "calm" }; return pa; };
    return scene(x, t, {
      boy: who(BOY, (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]); papa(c); const s = BM.pullArm(aB(1), u, { k: k * 1.02, x: px - 2.77 * k, y: py + 0.1 * k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean: 1 }); s.pose = { ...s.pose, expr: "tearful" }; return s; }),
      papa: who(PAPA, (c) => papa(c)),
      lusca: (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), seg = c.ankle("papa", [px, py]), g = K.ankleGrip(u, { seg, path: c.armPath(seg.a, { k: 1.12 * k }), k: 1.12 * k, shadow: true, seed: 5, pull: 0.3, owner: "lusca.ankle", trace: "none" }); const L = c.ankleLayers(g, seg.a, 1.3 * k); return { mid: L.mid, over: L.over }; },
    });
  } },

  // ---- UNDER: shot 7, the hand drags the rope down (K.dragOff), the boat's underside at the top; shot 13, the forest (K.forest) laid on the keel line
  { id: "7", t: 11.8, what: "7 drag: hull top, hand k 124 round the rope going down, rope whipping after it, anchor below", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, { boat: { place: { local: LP.BOAT.cleat, px: [542, 590] } }, lusca: (c) => {
      const r = K.dragOff(u, { target: [540, 912], root: [540, 2150], dir: -90, k: 124, t0: 0.25, dur: 1.1, state: "rope", seed: 6, owner: "lusca.drag", via: [[600, 1500]] }), a = (r.pts.dir ?? -90) * Math.PI / 180, p = r.at, d = [Math.cos(a), Math.sin(a)];
      const tail = [p[0] - d[0] * 520 * (0.4 + 0.6 * sm(1 - (u - 0.25) / 1.2)), clamp(p[1] - 520, 640, 2000)];
      const rope = ropeSvg([p, [lerp(p[0], tail[0], 0.5) + 36 * Math.sin(u * 6), lerp(p[1], tail[1], 0.5)], tail], "cutEnd", t, { k: 124, seed: 3 }) + ropeSvg([p, [p[0] + 6, p[1] + 150]], "slack", t, { k: 124 })
        + `<path d="M${p[0] - 24},${p[1] + 150}h48l-8,40h-32z" fill="${M.ink}" stroke="${E.ink}" stroke-width="3"/>`;
      return { back: r.back, mid: rope, over: r.front };
    } });
  } },
  { id: "13", t: 29.5, what: "13 forest: hull from below, 8 arms with palms on the keel band, two new hands arriving", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, { boat: true, oars: true, lusca: (c) => {
      const line = [-120, -80, -40, 0, 40, 80, 120].map((X) => { const q = c.b.at("keel", X); return [q.x, q.y + 6]; });
      return { front: K.forest(line, u, { k: 112, n: 8, times: [-2, -2, -2, -2, -2, -2, 1.0, 1.4] }).svg };
    } });
  } },
  // ---- RIM: shot 20B (the leap), 21 (the claw). The boat stands on its end (x.pose), hands on both gunwales (K.rim), people in the air / prone on the bared lip
  { id: "20B", t: 48.3, what: "20B leap: bow up over the lip (pitch -62), the pale hands on both gunwales on arms that come from the hole at the left, Papa + boy thrown in an arc (tipped 40-55 deg, his arm round the boy's waist), the wrists joined by a whipping rope, spray where they land", draw: (x, t) => {
    const u = x.u, s = clamp((t - 47.8) / 0.9), TP = BM.thrownPair(aP(1), aB(1), t - 47.8, { k: 96, from: [560, 700], to: [770, 1250], air: 0.9, hop: 1.1, face: 1, exprPapa: "scream", exprBoy: "fear" });
    const line = (c, side) => [-180, -120, -60, 0, 60, 120, 180].map((X) => { const q = c.b.at(side, X); return [q.x, q.y]; });
    const draw = (P) => (person, pose, at, st) => BM.drawClaw(person, st);
    return scene(x, t, {
      boat: true, shake: 4, order: ["papa", "boy"],
      extra: (c) => ({ back: K.rim(line(c, "gunFar"), [-3, -3], u, { k: 88, view: "in", at: [0.3, 0.6], seed: 9, roots: [{ root: [-240, 1180], rootDir: 8 }, { root: [-260, 1230], rootDir: 4 }] }).svg }),
      lusca: (c) => { const r = K.rim(line(c, "gunNear"), [-3, -3], u, { k: 88, view: "out", at: [0.3, 0.6], seed: 4, roots: [{ root: [-240, 1300], rootDir: 6 }, { root: [-260, 1350], rootDir: 2 }] }); return { over: r.back, front: r.front }; },
      papa: { ...who(PAPA, () => TP.papa), drawn: draw(), mode: "dry" },
      boy: { ...who(BOY, () => TP.boy), drawn: draw(), mode: "dry" },
      rope: (c, A, P) => { const a = wristLoop(A.person, A.pose, A.at, "R"), b = wristLoop(P.person, P.pose, P.at, "L"), m = [(a.start[0] + b.start[0]) / 2 - 70, (a.start[1] + b.start[1]) / 2 + 60 + 30 * Math.sin(14 * t)]; return { back: a.back + b.back, front: ropeSvg([a.start, m, b.start], "slack", t, { k: 96, sway: 2.4, sag: 0 }) + a.front + b.front + spray(770, 1262, 300, t, { amt: sm(s) }) }; },
    });
  } },
  { id: "21", t: 50.0, what: "21 claw: both prone on the bared lip clawing right, two heads 180 px apart, four hands dug into the sand with grooves behind each, boat sunk to its lantern a hand behind their heels", draw: (x, t) => {
    const u = x.u, LY = BM.lyingPair(aP(1), aB(1), u, { k: 138, kBoy: 138, x: 378, y: 1230, face: 1, gap: 166, exprPapa: "fear", exprBoy: "fear", slip: 30, slipAt: 1.0 });
    const drawDig = (person, pose, at, st) => BM.drawClaw(person, st) + BM.digs(st);
    return scene(x, t, {
      boat: true, shake: lerp(9, 3, clamp(u / 2.4)), order: ["papa", "boy"],
      papa: { ...who(PAPA, () => LY.papa), drawn: drawDig, mode: "dry" },
      boy: { ...who(BOY, () => LY.boy), drawn: drawDig, mode: "dry" },
      rope: false,
    });
  } },
  // ---- SHAFT: shot 22 (the light falls, walls, the eye), 23 is the same call with x.lantern -> 0
  ...[["22A", 52.0], ["22", 53.9], ["22S", 51.4], ["22E", 54.4]].map(([id, tt]) => ({ id, t: tt, what: id !== "22" ? "22A shaft: the lantern falls past the rings, the empty boat (330 px at the start, 90 at the end), walls' hands turn after it, warm rims on the palms it passes" : "22 the eye open under the light (no w, light 1, above the grade), no hand over it", draw: (x, t) => {
    const u = x.u, sm2 = (v) => sm(v), open = sm2((u - 2.0) / 0.47);
    return scene(x, t, {
      boat: true,
      lusca: (c) => { const sh = c.shaft, w = K.walls(u, { light: [sh.x, sh.y], lit: x.lantern, n: 8, far: 4, seed: 3, clear: { at: [540, 1500], w: 650 } }); c.__w = w; return { front: w.front + warmPalms(w.pts, [sh.x, sh.y]) }; },   // lusca() runs before extra()
      extra: (c) => ({ back: c.__w.back, above: open > 0 ? K.eye(open, u, { at: [540, 1500], light: 1 }).svg : "" }),
    });
  } })),

  // ---- FLAT / FLAT-E / CLEAR / SPLIT: the shallows
  { id: "25", t: 58.5, what: "25 wade away: seen from behind, k 69, Papa right, the boy at his left, the window far off, moon road", draw: (x, t) => scene(x, t, {
    papa: who(PAPA, () => put(aP(1), aP(1).stand(), 1.3, 494, 1400, 69, { yaw: 165 })),
    boy: who(BOY, () => put(aB(1), aB(1).stand(), 1.3, 376, 1392, 69, { yaw: 195 })),
  }) },
  { id: "27B", t: 64.0, what: "27B ankle (hero): CLEAR, knees to feet of Papa on the right, the held foot (770, 1598), the arm over the sand from the hole, the hand 500 px (45-50 % of the width: the camera pushed 1.5x)", draw: (x, t) => {
    const u = x.u, ov = { ...x.view.o.over, F: x.view.o.over.F * 1.53 }, K27 = 440, pap = { ...who(PAPA, () => { const A = aP(-1), s = put(A, A.stand(), 1.3, 0, 1740, K27, { yaw: -35 }), lb = limbsOf(PAPA, s.pose, s.at); s.at.x = 770 - Math.min(lb.legL.ankle[0], lb.legR.ankle[0]); return s; }), fade: [650, 450] };
    return scene(x, t, {
      papa: pap, rope: false, sea: { over: ov },
      lusca: (c) => {
        const seg = c.ankle("papa", [770, 1700], { frac: [1.0, 0.25] }), g = K.ankleGrip(u, { seg, path: c.armPath(seg.a, { k: 1.1 * K27 }), k: 1.1 * K27, shadow: true, seed: 5, t0: -2, pull: sm((u - 1.25) / 0.4), owner: "lusca.ankle", trace: "none" });
        return c.ankleLayers(g, seg.a, 1.3 * K27);
      },
      extra: (c) => ({ mid: c.under(layRope([[690, 0], [650, 430], [560, 640], [430, 450], [390, 0]], { k: K27, t, shadow: false }), { still: true }) }),
    });
  } },
  { id: "29B", t: 69.5, what: "29B kneel: Papa on one knee k 235 (F-EYES), the boy braced holding his arm, faces at one height, the hand still round his ankle, rope loop between the wrists", draw: (x, t) => {
    const u = x.u, H = LP.PLACES.HOLD;
    const papa = (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]); const s = BM.kneelTo(aP(-1), u, { k, x: px - 0.85 * k, y: py, yaw: -35, hand: () => [px - 2.7 * k, py - 2.55 * k] }); s.pose = { ...s.pose, expr: "tender" }; return s; };
    return scene(x, t, {
      papa: who(PAPA, papa),
      boy: who(BOY, (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), pa = papa(c), s = BM.pullArm(aB(1), u, { k: k * 1.01, x: px - 3.15 * k, y: py + 0.05 * k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean: 0.3 }); s.pose = { ...s.pose, expr: "held" }; return s; }),
      lusca: (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), seg = c.ankle("papa", [px, py]), g = K.ankleGrip(u, { seg, path: c.armPath(seg.a, { k: 1.12 * k }), k: 1.12 * k, shadow: true, seed: 5, pull: 0.3, owner: "lusca.ankle", trace: "none" }); return c.ankleLayers(g, seg.a, 1.3 * k); },
    });
  } },
  { id: "30", t: 72.0, what: "30 cut: as 29, the rope is cut: the stub on the boy's loop, the long end from Papa's left wrist streaming to the hole; the boy clings to his hand, the arm still holds the ankle", draw: (x, t) => {
    const u = x.u, H = LP.PLACES.HOLD;
    const papa = (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]); const s = BM.kneelTo(aP(-1), 9, { k, x: px - 0.6 * k, y: py, yaw: -35, hand: () => [px - 2.2 * k, py - 1.8 * k] }); s.pose = { ...s.pose, expr: "tender" }; return s; };
    return scene(x, t, { shake: 5,
      papa: who(PAPA, papa),
      boy: who(BOY, (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), pa = papa(c), s = BM.pullArm(aB(1), 9, { k: k * 1.01, x: px - 2.95 * k, y: py + 0.05 * k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean: 1 }); s.pose = { ...s.pose, expr: "tearful" }; return s; }),
      lusca: (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), seg = c.ankle("papa", [px, py]), g = K.ankleGrip(u, { seg, path: c.armPath(seg.a, { k: 1.12 * k }), k: 1.12 * k, shadow: true, seed: 5, pull: 0.6, owner: "lusca.ankle", trace: "none" }); return c.ankleLayers(g, seg.a, 1.3 * k); },
    });
  } },
  { id: "31", t: 74.2, what: "31 hands (F-FINGERS3): the boy's fist 360 px wide holds two of Papa's fingers; Papa's other hand lifts ONE finger at a time (peel u1 u2 u3 = 3 states); no faces, no crossed forearms; the loops at both wrists", draw: (x, t) => {
    const u = x.u, st = (a, b) => clamp((u - a) / (b - a)), U = [st(0.6, 1.05), st(1.05, 1.5), st(1.5, 1.95)];
    return scene(x, t, { rope: false, shake: 4, extra: { front: peel(t, { boy: BOY, papa: PAPA, u: U }) } });
  } },
  { id: "32", t: 76.5, what: "32 alone: the boy from behind, k 64 at (1085, 5), the whole hole before him, one rope LYING over the sand into the hole's lip (its end lies, never hovers)", draw: (x, t) => scene(x, t, {
    boy: who(BOY, (c) => { const [px, py] = c.feet([1085, 5]); return put(aB(1), aB(1).stand(), 1.3, px, py, c.k([1085, 5, LP.sandH(1085, 5)]), { yaw: 180, expr: "calm" }); }),
    extra: (c) => { const h = c.S.at.hole, [px, py] = c.feet([1085, 5]); return { mid: layRope([[1110, 1930], [px + 170, py + 330], [px + 60, py + 60], [px - 10, py - 160], [h.x + 150, h.y + 120]], { k: 64, w: 6, t }) }; },
  }) },
  { id: "33B", t: 79.8, what: "33B dive: CLEAR from the side, the boy prone on the sand k 136 at (696, 1215), both fists on the last of the rope under his chin, water falling round him", draw: (x, t) => scene(x, t, {
    boy: { ...who(BOY, () => BM.clawSand(aB(-1), x.u - 1.3, { k: 136, x: 760, y: 1250, face: -1, reach: 0.1, slip: 25, slipAt: 0.1, expr: "fear" })), drawn: (person, pose, at, st) => BM.drawClaw(person, st) + BM.fists(person, st), mode: "under", under: { still: true, tint: 0.14 } },
    extra: (c) => { const st = c.pic.boy.st, w = [st.wrist.L, st.wrist.R].sort((p, q) => p[0] - q[0]), [a, b] = w; return { mid: c.under(ropeSvg([[-60, a[1] + 14], [a[0] - 140, a[1] + 10], [a[0], a[1] + 6], [b[0] + 64, b[1] + 8]], "cutEnd", t, { k: 136, seed: 5 }), { still: true }) }; },   // the rope runs LEFT into the hole; the frayed end sticks out behind his fists
  }) },
  { id: "35", t: 83.0, what: "35 fists: FLAT-E insert k 430, both fists shut round the rope one behind the other, rope taut down left into the water, the stub on his wrist loop, no face in the frame", draw: (x, t) => scene(x, t, {
    boy: who(BOY, () => { const A = aB(-1); let s = A.rest(1); for (const [S, h] of [["L", [540, 1070]], ["R", [640, 1010]]]) s = reachTo(A, s, S, () => [(h[0] - 1480) / 430, (2640 - h[1]) / 430], { t: 1, t0: 0, ramp: 0.01, pose: "hold", step: false }); const st = { pose: { ...s.pose, expr: "fear" }, yaw: s.Y ?? -35, x: 0, at: { x: 1480, y: 2640, k: 430, yaw: s.Y ?? -35 } }; st.after = BM.fists(BOY, st, ["L", "R"]); return st; }),
    rope: (c, A) => { const lp = wristLoop(A.person, A.pose, A.at, "R"); return { back: lp.back + ropeSvg([[570, 1055], [330, 1210], [170, 1330]], "tug", t, { k: 430, w: 34, u: 0.5 }) + ropeSvg([[640, 1010], [748, 950]], "cutEnd", t, { k: 430, w: 34, seed: 7 }), front: lp.front + ropeSvg([lp.start, [lp.start[0] - 30, lp.start[1] + 150]], "cutEnd", t, { k: 430, seed: 5 }) }; },
  }) },
  { id: "36", t: 86.0, what: "36 smile: FLAT-E, the boy k 264 facing left toward us, f (589, 909), gentle smile, both fists shut on the line at chest height, the line leaves the lower edge", draw: (x, t) => scene(x, t, {
    boy: who(BOY, () => { const A = aB(-1); let s = A.rest(1); for (const [S, h] of [["L", [545, 1270]], ["R", [600, 1285]]]) s = reachTo(A, s, S, () => [(h[0] - 589) / 264, (2097 - h[1]) / 264], { t: 1, t0: 0, ramp: 0.01, pose: "hold", step: false }); const st = { pose: { ...s.pose, expr: "smile" }, yaw: s.Y ?? -35, x: 0, at: { x: 589, y: 2097, k: 264, yaw: s.Y ?? -35 } }; st.after = BM.fists(BOY, st, ["L", "R"]); return st; }),
    rope: (c) => ({ back: "", front: lineToHole([572, 1278], [575, 1580], [560, 2150], { k: 150, w: 24, t, fade: 1 }) }),
  }) },
  { id: "37", t: 89.8, what: "37 split: the boy on the sand shelf, waist-deep, both fists at (549, 860), ONE taut line through a ring at (540, 1126) to the hole (494, 1650), the last 250 px into the black", draw: (x, t) => scene(x, t, {
    boy: { ...who(BOY, () => { const A = aB(-1); let s = A.rest(1); for (const [S, h] of [["L", [549, 860]], ["R", [556, 866]]]) s = reachTo(A, s, S, () => [(h[0] - 735) / 143, (1290 - h[1]) / 143], { t: 1, t0: 0, ramp: 0.01, pose: "hold", step: false }); const st = { pose: { ...s.pose, expr: "tender", pitch: -8 }, yaw: -50, x: 0, at: { x: 735, y: 1290, k: 143, yaw: -50 } }; st.after = BM.fists(BOY, st, ["L", "R"]); return st; }), mode: "split" },
    rope: false,
    split: { above: (c) => lineToHole([549, 860], [540, 1126], [494, 1650], { k: 143, w: 18, t, fade: 250 }), below: (c) => lineToHole([549, 860], [540, 1126], [494, 1650], { k: 143, w: 18, t, fade: 250 }) },
  }) },
];

// ------------------------------------------------------------------------------------------------ the board
const DUR_EACH = 0.5;
export const TIMELINE = FRAMES.map((f, i) => ({ id: "P" + f.id, at: i * DUR_EACH, end: (i + 1) * DUR_EACH }));
export const DUR = FRAMES.length * DUR_EACH;
export function frameSvg(i, dt = 0) {
  const F = FRAMES[i], t = F.t + dt; LU.resetIds(); stockReset(); const x = kitAt(t); x.mood();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LU.defs()}` + F.draw(x, t);
}
export function draw(time) { const i = Math.min(FRAMES.length - 1, Math.floor(time / DUR_EACH)); return frameSvg(i, time - i * DUR_EACH) + "</svg>"; }

// ------------------------------------------------------------------------------------------------ stills (node proof/scene-flat.mjs list | table | one <id> <out.png> [w] | sheet <ids,comma> <out.jpg> [cols] [w])
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), req = createRequire(import.meta.url), { chromium } = req("playwright"), tmp = process.env.TMPDIR || "/tmp";
  const idx = (id) => FRAMES.findIndex((f) => f.id === id), svgOf = (id) => { const i = idx(id); if (i < 0) throw new Error("no frame " + id); return frameSvg(i) + "</svg>"; };
  const png = async (svg, w) => { const h = Math.round(w * 16 / 9), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0">${svg.replace(`width="${W}" height="${H}"`, `width="${w}" height="${h}"`)}</body>`); const b = await pg.screenshot({ type: "png" }); await br.close(); return b; };
  if (a[0] === "list") FRAMES.forEach((f, i) => console.log(i, f.id, "t", f.t));
  else if (a[0] === "table") for (const f of FRAMES) { const s = svgOf(f.id); console.log(f.id.padEnd(5), String(Math.round(s.length / 1024)).padStart(5), "KB"); }
  else if (a[0] === "one") { const s = svgOf(a[1]); writeFileSync(a[2], a[2].endsWith(".svg") ? s : await png(s, +(a[3] ?? 540))); console.log("frame", a[1], Math.round(s.length / 1024), "KB ->", a[2]); }
  else if (a[0] === "sheet") {
    const ids = a[1] === "all" ? FRAMES.map((f) => f.id) : a[1].split(","), cols = +(a[3] ?? 5), w = +(a[4] ?? 236), h = Math.round(w * 16 / 9), files = [];
    for (const id of ids) { const s = svgOf(id), f = `${tmp}/sf-${id}.png`; writeFileSync(f, await png(s, w)); files.push(f); console.log(id, Math.round(s.length / 1024), "KB"); }
    execFileSync("montage", [...files.flatMap((f, j) => ["-label", ids[j], f]), "-tile", `${cols}x`, "-geometry", `${w}x${h}+2+2`, "-pointsize", "14", "-fill", "white", "-background", "#111", "-quality", "86", a[2]]); console.log("sheet ->", a[2]);
  }
}
