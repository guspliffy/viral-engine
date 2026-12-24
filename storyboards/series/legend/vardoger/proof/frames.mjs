// He is already home: WHOLE PICTURES from the parts (D1, 24 Dec 2026). The composers' start: copy the function of a framing into the scene lib and feed its state from (t, x).
// ============================== USAGE ==============================
//   import * as FR from "<CLIP>/proof/frames.mjs";     FR.f12B({ t, step, look: [-.8, 0] }) -> svg BODY (people + set + light; pushes included). The caller has done VD.resetIds(), PP.resetIds(), VD.mood(...) and adds VD.defs(), VD.grade(), VD.vignette(), VD.grain() (the board does).
//   FR.F  { id: { mood: [a, b, u], draw } }     FR.still(id, state) -> one whole <svg> with everything (proof only).
//   STATE = plain numbers, every one optional: t seconds, push 1..1.12, candle, step 0..1 (the right boot in the gap), handle, knock ..., and per person an object laid over his options (dad, mother, astrid, nils: { headYaw, look, expr, talk ... }).
//   Node: node storyboards/series/legend/vardoger/proof/frames.mjs [sheets | id id ...] [w]     ids -> out/d1/still.jpg; sheets -> design-check-1..4.jpg
// ===================================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as VD from "../../../../../tools/svg2d/lib/legend-vd-look.mjs";
import * as VP from "../../../../../tools/svg2d/lib/legend-vd-plan.mjs";
import * as VN from "../../../../../tools/svg2d/lib/legend-vd-kitchen.mjs";
import * as VS from "../../../../../tools/svg2d/lib/legend-vd-stairs.mjs";
import * as VR from "../../../../../tools/svg2d/lib/legend-vd-props.mjs";
import * as PP from "../../../../../tools/svg2d/lib/legend-vd-people.mjs";
import * as VT from "../../../../../tools/svg2d/lib/folklore/cast/vd-thing.mjs";
const V = VP.VIEWS, E = VD.E, lerp = VD.lerp;
const at = (view, who) => { const [x, y, k] = V[view].people[who]; return { x, y, k }; };
const stand = (who, x, y, floor) => ({ x, y, k: PP.fitK(who, y, floor) });                       // a whole figure whose feet are on the floor line
const warm = (view, a = .3) => ({ from: V[view].candle ?? [300, 1500], col: E.candlePool, a });
const cold = (x, y, a = .3) => ({ from: [x, y], col: E.snowLight, a });
const pushed = (z, p, body) => (z && z !== 1 ? `<g transform="${VP.push(z, p)}">${body}</g>` : body);
const P = PP.person, NH = { L: { at: [652, 1268], z: .7, pose: "rest", aim: [.6, .1, .5] }, R: { at: [748, 1268], z: .7, pose: "rest", aim: [-.6, .1, .5] } };       // Nils at TABLE: his hands beside the candle, not on it

// ---- 1, 18: the thumbnail
export function f1(s = {}) {
  const t = s.t ?? .5, v = V.ROOM, R = VN.kitchen("ROOM", { t, candle: s.candle ?? 1, gap: { a: 1, boots: 1, snow: .8, step: s.step ?? 1 }, nail: s.nail ?? 0 }), light = warm("ROOM"), tb = v.tableBack;
  const n = P("nils", { ...at("ROOM", "nils"), t, yaw: 34, headYaw: 44, look: [.9, -.1], expr: "stare", table: tb, light, ...s.nils }), m = P("mother", { ...at("ROOM", "mother"), t, yaw: 26, headYaw: 38, look: [.9, 0], expr: "stare", table: tb, light, ...s.mother });
  const d = P("dad", { ...at("ROOM", "dad"), t, yaw: 24, headYaw: 36, look: [.8, 0], table: tb, light, ...s.dad }), a = P("astrid", { ...at("ROOM", "astrid"), t, yaw: 24, headYaw: 40, look: [.9, -.1], expr: "afraid", pose: "sit", legs: true, light, hands: { L: { at: [430, 1330], z: .75, pose: "flat", palm: "down", aim: [-1, .25, .3] }, R: { at: [590, 1480], z: .7, pose: "relax", aim: [-.8, .5, .2] } }, ...s.astrid });
  return pushed(s.push, [870, 1380], R.back + d.front + m.front + m.hands + n.front + R.table + n.hands + d.hands + R.things + a.front + a.hands + R.front + R.light);
}
// ---- 3, 13
export function f3(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("PAIR", { t }), light = { from: [420, 1500], col: E.candlePool, a: .35 }, tb = V.PAIR.tableBack;
  const d = P("dad", { ...at("PAIR", "dad"), t, yaw: 20, headYaw: 30, look: [.7, 0], table: tb, light, hands: { L: { at: [120, 1560], z: .8, pose: "rest", aim: [.8, .1, .4] }, R: { at: [470, 1640], z: .4, pose: "rest", aim: [-.3, 1, .2], pole: [.2, 1, -.3], over: false } }, ...s.dad }), a = P("astrid", { ...at("PAIR", "astrid"), t, yaw: -30, headYaw: -52, look: [-.8, -.1], expr: "doubt", table: tb, light, hands: { L: { at: [610, 1600], z: 1.05, pose: "rest", aim: [.6, .1, .5], pole: [-1, .8, 0] }, R: { at: [850, 1590], z: .8, pose: "rest", aim: [-.8, .1, .4], pole: [.4, 1, 0] } }, ...s.astrid });
  return pushed(s.push, [500, 850], R.back + d.front + a.front + R.table + R.things + d.hands + a.hands + R.front + R.light);
}
// ---- 4, 14A
export function f4(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("DADSEAT", { t }), d = P("dad", { ...at("DADSEAT", "dad"), t, table: V.DADSEAT.tableBack, light: warm("DADSEAT", .5), ...s.dad });
  return pushed(s.push, [540, 800], R.back + d.front + R.table + d.hands + R.things + R.front + R.light);
}
// ---- 5 (another night), 10A, 10C
export function f5(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("TABLE", { t, chair: "empty" }), light = warm("TABLE"), tb = V.TABLE.tableBack, O = { mother: { yaw: 14, headYaw: 40, expr: "smile", look: [.8, 0] }, nils: { yaw: 10, headYaw: 44, expr: "joy", look: [.8, 0], hands: NH }, astrid: { yaw: -12, headYaw: 34, expr: "smile", look: [.8, 0] } };
  const L = ["mother", "nils", "astrid"].map((w) => P(w, { ...at("TABLE", w), t, table: tb, light, ...O[w], ...s[w] }));
  return pushed(s.push, [540, 900], R.back + L.map((q) => q.front).join("") + R.table + L.map((q) => q.hands).join("") + R.things + R.front + R.light);
}
export function f10C(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("TABLE", { t, chair: "empty" }), light = warm("TABLE"), tb = V.TABLE.tableBack;
  const O = { dad: { yaw: 40, headYaw: 58, look: [.8, 0], light: { ...light, a: .5 } }, mother: { yaw: 14, headYaw: 46, expr: "stare", look: [.9, 0] }, nils: { yaw: 10, headYaw: 46, expr: "afraid", look: [.8, 0], hands: NH }, astrid: { yaw: -24, headYaw: -50, expr: "stare", look: [-.9, 0] } };
  const L = ["dad", "mother", "nils", "astrid"].map((w) => P(w, { ...at("TABLE", w), t, table: tb, light, ...O[w], ...s[w] }));
  return pushed(s.push, [540, 900], R.back + L.map((q) => q.front).join("") + R.table + L.map((q) => q.hands).join("") + R.things + R.front + R.light);
}
// ---- 6B: she pulls the door open, nobody
export function f6B(s = {}) {
  const t = s.t ?? 1, v = V.DOORWAY, R = VN.kitchen("DOORWAY", { t, open: s.open ?? 1, oldBoots: true }), m = P("mother", { ...stand("mother", 262, 700, 1580), t, yaw: 60, headYaw: 74, expr: "smile", look: [.8, .1], light: cold(600, 900), ...s.mother }); void v;
  return pushed(s.push, [600, 1000], R.back + R.table + R.things + m.svg + R.front + R.light);
}
// ---- 7A
export function f7A(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("WALL", { t }), g = PP.buttoning({ t, u: s.u ?? .7, light: { from: [900, 1500], col: E.candlePool, a: .35 }, mother: { legs: true, ...s.mother }, astrid: { legs: true, ...s.astrid } });
  return pushed(s.push, [520, 950], R.back + g.svg + R.table + R.things + R.front + R.light);
}
// ---- 9B: Dad is home (past)
export function f9B(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("DOORWAY", { t, open: s.open ?? 1, oldBoots: true }), q = stand("dad", 585, 640, 1486), k = q.k;
  const d = P("dad", { ...q, t, wear: "past", expr: "joy", light: cold(585, 700, .3), hands: { L: { at: [585 - 1.75 * k, 640 + 1.0 * k], z: .7, pose: "relax", palm: "us", aim: [-.8, -.35, .4], swing: 40 }, R: { at: [585 + 1.75 * k, 640 + 1.0 * k], z: .7, pose: "relax", palm: "us", aim: [.8, -.35, .4], swing: 40 } }, ...s.dad });
  const n = P("nils", { x: 470, y: 1330, k: 200, t, yaw: 170, headYaw: 165, pose: "run", step: s.run ?? .3, expr: "joy", ...s.nils });
  return pushed(s.push, [585, 900], R.back + R.table + R.things + d.svg + VS.snowAir({ t, a: .8, box: [330, 430, 1000, 1500], near: true }) + n.svg + R.front + R.light);
}
// ---- 11A: two wet prints where the old boots stood
export function f11A(s = {}) {
  const L = VS.stairs("LANDING", { t: s.t ?? 1, prints: 1, warm: 1, ...s.set }); return pushed(s.push, L.at.prints, L.back + L.front + L.light);
}
// ---- 12B: between the two
export function f12B(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("BETWEEN", { t, gap: { a: 1, boots: 1, snow: .5, step: s.step ?? 1 } }), v = V.BETWEEN, d = P("dad", { ...at("BETWEEN", "dad"), t, yaw: 24, headYaw: 40, look: [.8, 0], table: v.tableBack, light: warm("ROOM"), ...s.dad });
  const a = P("astrid", { ...at("BETWEEN", "astrid"), t, yaw: 0, headYaw: 0, expr: "afraid", look: [.9, 0], light: { from: [250, 1500], col: E.candlePool, a: .35 }, ...s.astrid });
  return pushed(s.push, [560, 960], R.back + d.front + R.table + R.things + d.hands + a.svg + R.front + R.light);
}
// ---- 14C: under the cloth
export function f14C(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("CLOTH", { t, lift: s.lift ?? 1 }), g = R.at.grip, h = PP.clothHand({ x: g[0], y: g[1], t, ...s.hand });
  return pushed(s.push, [540, 1300], R.back + R.table + R.things + h.back + R.front + h.front + R.light);
}
// ---- 15: behind the flame he lifts Nils onto his lap
export function f15(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("TOP", { t, nail: s.nail ?? .7, wax: s.wax ?? .5 }), g = PP.lap({ t, u: s.u ?? .3, mother: false, light: warm("TOP", .45), dad: { x: 600, y: 640, k: 320, ...s.dad }, nils: { x: 650, y: 950, k: 250, ...s.nils } });
  return pushed(s.push, [540, 1000], R.back + g.svg + R.table + R.things + R.front + R.light);
}
// ---- 16
export function f16(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("LAP", { t }), g = PP.armsRound({ t, u: s.u ?? 1, reach: s.reach ?? 1, light: { from: [860, 1650], col: E.candlePool, a: .35 }, dad: s.dad, nils: s.nils, mother: s.mother ?? {} });
  return pushed(s.push, [480, 900], R.back + g.svg + R.table + R.things + R.front + R.light);
}
// ---- 19: her ear on the wood
export function f19(s = {}) {
  const t = s.t ?? 1, q = at("LISTEN", "astrid"), R = VN.kitchen("LISTEN", { t, knock: s.knock ?? 0 });
  const a = P("astrid", { ...q, t, x: 560, yaw: 62, headYaw: 84, roll: 9, expr: "relief", look: [.4, .4], light: cold(700, 1900, .3), hands: { R: { at: [842, 1010], z: .5, pose: "flat", palm: "away", aim: [.1, -1, 0], pole: [.6, 1, 0] }, L: { at: [800, 1340], z: .7, pose: "flat", palm: "away", aim: [.5, -.8, 0], pole: [-.2, 1, 0] } }, ...s.astrid });
  return pushed(s.push, [600, 900], R.back + a.svg + R.table + R.things + R.front + R.light);
}
// ---- 20: he goes to the door without a sound. u 0 (at the table's end) .. 1 (in front of the door)
export function f20(s = {}) {
  const t = s.t ?? 1, u = s.u ?? .5, R = VN.kitchen("ROOM", { t, gap: { a: 1, boots: 1, snow: .5, step: 1 }, nail: "gone", nailLeft: false, astridChair: false }), light = warm("ROOM"), x = lerp(560, 800, u), fl = lerp(1610, 1590, u), q = stand("dad", x, 600, fl);
  const c = PP.carryNils({ t, light, mother: { x: 215, y: 925, k: 178, expr: "afraid", headYaw: 30, look: [.8, 0], ...s.mother }, nils: { expr: "afraid", headYaw: 30, look: [.8, 0], ...s.nils } }), a = P("astrid", { x: 430, y: 1010, k: 178, t, yaw: 30, headYaw: 46, look: [.9, -.2], expr: "stare", table: V.ROOM.tableBack, light, ...s.astrid });
  const d = P("dad", { ...q, t, yaw: 80, headYaw: 74, pose: "glide", step: s.step ?? .25, look: [.7, 0], light: cold(870, 1450, .3), ...s.dad });
  return pushed(s.push, [870, 1000], R.back + a.front + c.svg + R.table + R.things + a.hands + d.svg + R.front + R.light);
}
// ---- 21, 24B: the man before the door
const GB = { a: 1, boots: 1, step: 1, k: 136, at: [[548, 1470], [646, 1470]] };       // the boots outside stand between his
const guard = (s, t) => P("dad", { ...stand("dad", 595, 715, 1490), t, stance: 3.3, pose: "guard", light: cold(595, 1470, .3), ...s.dad });
export function f21(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("GUARD", { t, gap: GB, sway: s.sway ?? 0, knock: s.knock ?? 0 });
  return pushed(s.push, [560, 900], R.back + guard(s, t).svg + R.table + R.things + R.front + R.light);
}
export function f24B(s = {}) {
  const t = s.t ?? 1, [hx, hy] = V.GUARD.hook, R = VN.kitchen("GUARD", { t, gap: GB, key: s.key ?? "gone" }), k = 160, hand = [hx + 6, hy + 66], ky = (s.key ?? "gone") === "gone" ? VR.bigKey({ x: hand[0] - 4, y: hand[1] - 6, k: 215, ang: 90, anchor: "grip" }).svg : "";
  const a = P("astrid", { x: 372, y: 1560 - 4.02 * k, k, t, pose: "tiptoe", yaw: -56, headYaw: -62, pitch: -10, look: [-.6, -.5], expr: "brave", light: cold(595, 1470, .3), hands: { L: { at: hand, z: .5, pose: "grip", aim: [-.9, -.5, .1], pole: [-.2, 1, 0] } }, ...s.astrid });
  return pushed(s.push, [400, 1000], R.back + guard({ dad: { headYaw: -40, look: [-.8, .4], hands: { L: { at: [352, 690], z: 0, pose: "flat", palm: "away", aim: [-.7, -.7, 0], pole: [-.4, 1, 0], over: false }, R: { at: [850, 880], z: 0, pose: "flat", palm: "away", aim: [1, -.28, 0], pole: [.3, 1, 0], over: false } }, ...s.dad } }, t).svg + ky + a.svg + R.table + R.things + R.front + R.light);
}
// ---- 22: his face in the gap
export function f22(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("FLOORFACE", { t, gap: { a: 1 } }), d = PP.floorDad({ ...at("FLOORFACE", "dadOut"), t, look: s.look, talk: s.talk, ...s.dadOut }), a = PP.floorAstrid({ ...at("FLOORFACE", "astrid"), t, ...s.astrid }), id = VD.uid("ff"), v = V.FLOORFACE;
  const b = R.at.boots ?? v.boots, bt = [["L", -14], ["R", 14]].map(([side, yaw], i) => VR.boot({ x: b[i][0], y: b[i][1], k: v.bootK, yaw, side, look: 10, laces: "black", old: .2 }));
  return pushed(s.push, [600, 1080], R.back + `<clipPath id="${id}"><rect x="-120" y="${v.gap[0]}" width="1320" height="${v.gap[1] - v.gap[0] + 20}"/></clipPath><g clip-path="url(#${id})">${d.svg}</g>` + (R.door ?? "") + bt.map((q) => q.svg).join("") + a.svg + R.table + R.things + R.front + R.light);
}
// ---- 23: the same man twice
export function f23(s = {}) {
  const t = s.t ?? 1, C = VS.cutOpen({ t, skip: [{ x: 650, y: 810, rx: 95, ry: 130 }] }), k = 156, fl = 1556, y = fl - 4.92 * k;
  VD.mood("candle"); const a = P("dad", { x: 398, y, k, t, yaw: -58, headYaw: -40, light: { from: [120, 1200], col: E.candlePool, a: .35 }, hands: { R: { at: [470, y + 1.9 * k], z: -.2, pose: "flat", palm: "away", aim: [.2, 1, 0], over: false } }, ...s.dad });
  VD.mood("door"); const b = P("dad", { x: 672, y, k, t, wear: "coat", yaw: -88, headYaw: -84, expr: "plead", look: [-.6, .4], lean: -7, light: { from: [900, 700], col: E.candlePool, a: .7 }, hands: { L: { at: [585, y + .9 * k], z: .3, pose: "flat", palm: [-1, 0, 0], aim: [0, -1, 0] } }, ...s.dadOut });
  VD.mood("door"); return pushed(s.push, [540, 960], C.back + a.svg + b.svg + C.front + C.light);
}
// ---- 25: he cannot speak
export function f25(s = {}) {
  const t = s.t ?? 1.2, R = VN.kitchen("LISTEN", { t, key: "gone" }), d = P("dad", { ...at("DADSEAT", "dad"), t, expr: { name: "cannotSpeak" }, look: [.2, .3], yaw: -8, legs: false, light: cold(540, 1900, .35), hands: { R: { at: [610, 1500], z: 1.45, pose: "relax", palm: "down", aim: [-.55, .25, .8], pole: [1, .7, .1] } }, ...s.dad });
  return pushed(s.push, [540, 800], `<g transform="${VP.push(1.75, [1130, 700])}">${R.back}</g>` + d.svg + R.light);
}
// ---- 26A
export function f26A(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("LOCK", { t, key: "gone", armShadow: s.armShadow ?? 1 }), [x, y] = R.at.lock ?? V.LOCK.lock, h = PP.keyHand({ x, y, turn: s.turn ?? .5, t, ...s.hand });
  return pushed(s.push, [540, 1000], R.back + R.table + R.things + h.svg + R.front + R.light);
}
// ---- 27A, 27B
export function f27A(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("DOORWAY", { t, open: s.open ?? 1, oldBoots: false }), g = PP.hugTwo({ t, u: s.u ?? 1, x: 590, y: 760, k: 205, light: { from: [500, 1900], col: E.candlePool, a: .55 }, dad: { pale: .15, ...s.dad }, astrid: { expr: "joy", ...s.astrid } });
  return pushed(s.push, [585, 900], R.back + g.svg + VS.snowAir({ t, a: 1, box: [200, 300, 1080, 1600], near: true }) + R.table + R.things + R.front + R.light);
}
export function f27B(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("FROMDOOR", { t, open: s.open ?? .6, nailLeft: false, stove: .15 }), g = PP.hugTwo({ t, u: s.u ?? 1, from: "back", x: 610, y: 780, k: 236, light: warm("ROOM", .35), dad: s.dad, astrid: { expr: "joy", ...s.astrid } });
  return pushed(s.push, [560, 900], R.back + R.table + R.things + g.svg + R.front + R.light);
}
// ---- 28, 29. The boot that stands backwards is free, in the light, on the rug; Nils holds the leg from the right, Astrid stands left of it
const arms = (q) => ({ L: { at: [q.x - .06 * q.k, q.y + 1.22 * q.k], z: -.6, pose: "chest", aim: [.2, -.9, -.2], pole: [-.15, 1, -.2] }, R: { at: [q.x + .06 * q.k, q.y + 1.22 * q.k], z: -.6, pose: "chest", aim: [-.2, -.9, -.2], pole: [.15, 1, -.2] } });      // her arms lie round him, in front of her: no elbows stand out
export function f28(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("FROMDOOR", { t, open: s.open ?? .15, nailLeft: false, stove: .15 }), as = { x: 440, y: 962, k: 162 }, g = PP.hugAll({ t, x: 610, light: { from: [330, 1100], col: E.candlePool, a: .35 }, dad: { expr: "smile", stance: 1.15, backToe: null, ...s.dad }, astrid: { ...as, hands: arms(as), ...s.astrid }, mother: { x: 790, ...s.mother }, nils: { x: 600 + 1.5 * 186, hands: { L: { at: [690, 1306], z: .95, pose: "flat", palm: "away", aim: [-1, .1, .2], pole: [0, 1, .3] }, R: { at: [700, 1352], z: 1.0, pose: "flat", palm: "away", aim: [-1, .1, .1], pole: [.4, 1, .3] } }, ...s.nils } });
  const cl = VD.uid("wf"), wf = `<clipPath id="${cl}"><rect x="400" y="1361" width="400" height="300"/></clipPath><g clip-path="url(#${cl})">` + [[574, 0, "L"], [676, 1, "R"]].map(([x, u, side]) => VT.wrongFoot({ x, y: 1572, k: 214, up: 1.1, u, side, t, light: { from: [330, 1100] } }).svg).join("") + "</g>";       // his two feet below the hem of the coat: the left boot looks at us, THE right one has its heel to us
  return pushed(s.push, [600, 1200], R.back + R.table + R.things + g.svg + wf + R.front + R.light);
}
// ---- 30, 32: in his arms, near. slack 0..1 (32)
export function f30(s = {}) {
  const t = s.t ?? 1, R = VN.kitchen("WALL", { t }), k = 400, light = { from: [160, 1500], col: E.candlePool, a: .4 }, sl = s.slack, as = { x: 456, y: 1010, k: 348 };
  const g = PP.hugAll({ t, x: 600, k, floor: 690 + 4.92 * k, light, mother: false, nils: false, dad: { expr: "blank", headYaw: 4, look: [.2, 0], ...(sl == null ? {} : { headArt: (a) => VT.slackDad({ ...a, u: sl }) }), ...s.dad }, astrid: { x: as.x, y: as.y, k: as.k, hands: arms(as), expr: "doubt", yaw: 150, headYaw: 40, look: [.2, -1], pitch: -14, ...s.astrid } });
  return pushed(s.push, [580, 850], R.back + g.svg + R.table + R.things + R.front + R.light);
}
export const f32 = (s = {}) => f30({ slack: .7, ...s, dad: { headYaw: -14, pitch: 10, look: [-.3, .9], ...s.dad }, astrid: { expr: "understand", ...s.astrid } });
// ---- 33: u 0..1 of the shot
export function f33(s = {}) {
  const t = s.t ?? 1.4, u = s.u ?? .5, R = VN.kitchen("LEGS", { t, nailLeft: false }), T = VT.thing({ view: "LEGS", u: VT.STAGE.swing[1] * u, t, light: { from: V.LEGS.candle } });
  const n = P("nils", { x: 250, y: 930, k: 300, t, yaw: 6, headYaw: -10, expr: "joy", light: warm("LEGS", .45), ...s.nils });
  return pushed(s.push, [540, 1100], R.back + T.svg + n.svg + R.table + R.things + R.front + R.light);
}
// ---- 34: u 0..1 of the shot (STAGE.open[0] .. 1). wall = Mother and Astrid down on the floor against the wall
export function f34(s = {}) {
  const t = s.t ?? 1, a0 = VT.STAGE.open[0], uu = s.stage ? VT.uOf(...s.stage) : a0 + (1 - a0) * (s.u ?? 1), v = V.REVEAL, K = (turn) => VN.kitchen("REVEAL", { t, key: "lock", lockK: 170, astridChair: false, herbs: false, turn, nailLeft: s.nailIn !== false }), R0 = K(0), nh = R0.at.nail ?? [v.candle[0] + 40, 1270];
  const T = VT.thing({ view: "REVEAL", u: uu, t, lock: s.lock ?? [R0.at.keyBow[0] + 14, R0.at.keyBow[1] - 34], light: { from: v.candle } }), R = T.at.turn > 0 ? K(T.at.turn) : R0, light = warm("REVEAL", .5), q = v.people;
  const w = PP.group([{ who: "mother", lite: true, x: q.mother[0], y: q.mother[1], k: q.mother[2], t, pose: "kneel", yaw: 24, headYaw: 14, pitch: -11, expr: "afraid", look: [.1, -1], light, hands: { L: { at: [q.astrid[0] - 26, q.astrid[1] + 150], z: 1.3, pose: "chest", aim: [1, -.1, 0], pole: [-.6, 1, 0] } }, ...s.mother }, { who: "astrid", z: .3, x: q.astrid[0], y: q.astrid[1], k: q.astrid[2], t, pose: "kneel", yaw: -20, headYaw: -4, pitch: -11, expr: "terror", look: [-.1, -1], light, hands: { R: { at: [q.astrid[0] + 10, q.astrid[1] + 116], z: .9, pose: "chest", aim: [-.6, -.7, 0], pole: [.8, 1, 0] } }, ...s.astrid }]);
  const n = P("nils", { lite: true, x: q.nils[0], y: q.nils[1], k: q.nils[2], t, yaw: -14, headYaw: -18, expr: "joy", look: [-.4, .6], table: 1262, light, hands: { L: { at: [nh[0] + 6, nh[1] + 2], z: .8, pose: "pointUp", aim: [-1, .1, .2], pole: [-.4, 1, 0] }, R: { at: [425, 1330], z: .7, pose: "flat", palm: "down", aim: [-.6, .5, .3] } }, ...s.nils });
  return pushed(s.push, v.lock, R.back + T.back + w.svg + T.mid + n.front + R.table + R.things + n.hands + R.front + T.front + R.light + `<g opacity="${VD.clamp((uu - .7) / .1).toFixed(2)}">${R.lockLight}</g>`);       // the cold on the lock: only when no body stands before the door
}
const U = ["uneasy"], C = ["candle"], D = ["door"], G = ["glad"];
export const F = { 1: { mood: U, draw: f1 }, 3: { mood: U, draw: f3 }, 4: { mood: U, draw: f4 }, 5: { mood: C, draw: f5 }, "6B": { mood: C, draw: f6B }, "7A": { mood: C, draw: f7A }, "9B": { mood: C, draw: f9B }, "10C": { mood: U, draw: f10C }, "11A": { mood: ["stairs"], draw: f11A }, "12B": { mood: U, draw: f12B },
  "14C": { mood: U, draw: f14C }, 15: { mood: U, draw: f15 }, 16: { mood: U, draw: f16 }, 19: { mood: D, draw: f19 }, 20: { mood: D, draw: f20 }, 21: { mood: D, draw: f21 }, 22: { mood: D, draw: f22 }, 23: { mood: D, draw: f23 }, "24B": { mood: D, draw: f24B },
  25: { mood: D, draw: f25 }, "26A": { mood: D, draw: f26A }, "27A": { mood: D, draw: f27A }, "27B": { mood: G, draw: f27B }, 28: { mood: G, draw: f28 }, 30: { mood: ["uneasy", "door", .4], draw: f30 }, 32: { mood: ["uneasy", "door", .8], draw: f32 }, 33: { mood: ["door", "black", .8], draw: f33 }, "34r": { mood: ["black"], draw: (s) => f34({ stage: ["rise", .6], ...s }) }, 34: { mood: ["black"], draw: f34 } };
export function still(id, s = {}) { VD.resetIds(); PP.resetIds(); VD.mood(...F[id].mood); const b = F[id].draw(s); VD.mood(...F[id].mood); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${VD.defs()}${b}${VD.grade()}${VD.vignette()}${VD.grain(3)}</svg>`; }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { snap } = await import("../tools/snap.mjs"), a = process.argv.slice(2), S = "/mnt/project-files/videos/folklore-legend/vardoger/sheets/", REF = new URL("../design/ref/", import.meta.url), one = (id) => ({ svg: still(id), label: id }), ref = (f) => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(new URL(f + ".jpg", REF)).toString("base64")}" width="1080" height="1920"/></svg>`, label: f });
  if (a[0] === "sheets") {
    const ids = ["1", "3", "4", "5", "6B", "7A", "9B", "10C", "11A", "12B", "14C", "15", "16", "19", "20", "21", "22", "23", "24B", "25", "26A", "27A", "27B", "28", "30", "32", "33", "34r"];
    for (let i = 0; i < 3; i++) await snap(ids.slice(i * 10, i * 10 + 10).map(one), `${S}design-check-${i + 1}.jpg`, { w: 235, cols: 5 });
    await snap([one("34"), ref("reveal-v1"), one("1"), ref("frame0-v1")], `${S}design-check-4.jpg`, { w: 540, cols: 2 });
  } else { const w = a.length > 1 && +a.at(-1) > 99 ? +a.pop() : 390; await snap(a.map(one), "out/d1/still.jpg", { w, cols: Math.floor(1190 / (w + 4)) }); }
}
