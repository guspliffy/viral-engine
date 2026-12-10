// Kishi slice p3c = shots 27-30 (the ending), from SHOT-SPEC-P3.md + SPEC-DECISIONS.md (10 Dec 2026). Times are 1x board seconds.
//   27 his sweet face through the crack (L27)   28 insert: the girl's hand rises to the bar, grandma's hand closes on her wrist
//   29 wide through the crack: he turns and walks to the gap   30 tele: the hyena face at the gap says "Goodnight." (hard cut at the end)
// Layer order (crack shots 27 29 30): yard back/mid/front -> Kishi -> yard light -> room plank masks (front) -> room light -> grade, vignette, grain.
// Deviations from the spec text (see the report): TURN_S in shot 29 (the stock A.turn() needs 5.3 s to reach the back, the spec assumed ~1.2 s).
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as KY from "../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-kishi-room.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const keyed = (ks, u) => { if (u <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (u <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], (u - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return ks.at(-1)[1]; };
const HH = 25.5;                                                            // stock head height in cm: k = 25.5 x px per cm
const K = KC.kishi(), GIRL = KP.girl(), GRAN = KP.grandma();
const RLIGHT = {};                                                          // KW.light per T (cached)
const light = (x) => (RLIGHT[x.shot] ??= KW.light(x.T));

// the crack shots: yard (night 3, beads 1, door shut) + Kishi + plank masks. `person(S)` draws Kishi given the yard call S (S.cam).
function crack(x, t, th, view, person) {
  LK.resetIds(); RM.resetIds(); resetIds(); LK.mood(th);
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const L = light(x), V = { ...view, name: view.name };
  const S = KY.yard({}, t, { view: V, night: 3, fire: L.level("yardFire", t), embers: L.level("embers", t), beadsU: 1, door: 0 });
  const R = RM.room({}, t, { view: V, crack: 1, bar: "across", warm: L.level("crackWarm", t), fire: L.level("hearth", t), slivers: L.level("crack", t) });
  const p = person(S);
  return `${S.back}${S.mid}${p}${S.front}${S.light}${R.front}${R.light}${LK.grade()}${LK.vignette()}${LK.grain(x.shot)}`;
}
const foot = (cam, px, py) => { const q = cam.project(KW.at(px, py)); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };

// ------------------------------------------------------------------ SHOT 27
const A27 = actor(K, { dir: 1 }), C27 = A27.stand(3.6);
function s27(t, x) {
  const u = x.u, F = lerp(900, 1300, ease((u - 0.3) / (3.37 - 0.3))), view = KW.view("R-CRACKFACE", { cy: 1100, F });
  return crack(x, t, 0.8, view, (S) => {
    const f = foot(S.cam, 0, 262), c = play(u, C27), eye = S.cam.project(KW.at(0, 262, 160));
    x.face(540, eye.y, 60);
    const pose = { ...c.pose, expr: { state: "talk", talk: x.talk("L27", t) } };     // front face talks on his voice (SPEC-DECISIONS Part 3 item 7)
    return KC.draw(K, pose, { x: f.x, y: f.y, k: f.k, yaw: 0, on: "floor" }, { face: 0, front: "sweet", t: u });
  });
}

// ------------------------------------------------------------------ SHOT 28 (insert: two arms)
// clip peak: the reach ramp (actions.mjs A.reach) is at full strength at clip time 1.0 s
const PG = 1.0, PM = 1.0;
// dir flipped vs the spec text (spec: girl arm screen right, grandma screen left): at yaw 180 dir 1 reaches screen LEFT, as the spec allows ("if wrong, flip dir")
const reachG = actor(GIRL, { dir: 1 }).reach(2.6), reachW = actor(GRAN, { dir: -1 }).reach(2.6);
// draw one reaching person at clip time ct; the hand grip at the clip PEAK is solved onto the screen point `tg` (x and y), then the person is drawn
function reachDraw(person, clip, ct, peak, plan, tg, k) {
  const yaw = 180, base = (tt, ax, ay) => { globalThis.__HANDLOG = []; const r = play(tt, clip); const svg = drawStock(person, r.pose, { x: ax, y: ay, k, yaw, on: "floor" }); return { svg, h: globalThis.__HANDLOG.find((q) => q.owner === `${person.owner}.${far}`) }; };
  const hands = (tt) => { globalThis.__HANDLOG = []; const r = play(tt, clip); drawStock(person, r.pose, { x: 0, y: 0, k, yaw, on: "floor" }); return globalThis.__HANDLOG.filter((q) => q.owner.startsWith(person.owner + ".")); };
  const hp = hands(peak), h00 = hands(0), mv = hp.map((h) => Math.hypot(h.grip[0] - h00.find((q) => q.owner === h.owner).grip[0], h.grip[1] - h00.find((q) => q.owner === h.owner).grip[1]));
  const h0 = hp[mv[0] >= mv[1] ? 0 : 1], far = h0.owner.split(".")[1], ax = tg[0] - h0.grip[0], ay = tg[1] - h0.grip[1];
  globalThis.__HANDLOG = [];
  return base(ct, ax, ay).svg;
}
function s28(t, x) {
  const u = x.u, F = lerp(2600, 2900, ease(u / 3.38)), view = KW.view("R-BAR", { F });
  LK.resetIds(); RM.resetIds(); resetIds(); LK.mood(0.85);
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const S = RM.room({}, t, { view, bar: "across", fire: light(x).level("hearth", t) });
  const pr = (px, py, h) => { const q = S.cam.project(KW.at(px, py, h)); return [q.x, q.y]; };
  const kG = HH * S.cam.project(KW.at(-2, 185)).s, kM = HH * S.cam.project(KW.at(6, 180)).s;
  const tg = clamp(PG * (u - 0.1) / 2.0, 0, PG), tm = u < 1.6 ? 0 : clamp(PM * (u - 1.6) / 0.6, 0, PM);
  const girl = reachDraw(GIRL, reachG, tg, PG, [0, 185], pr(-2, 200, 112), kG);
  const gran = reachDraw(GRAN, reachW, tm, PM, [0, 180], pr(6, 198, 110), kM);
  return `${S.back}${girl}${gran}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(x.shot)}`;
}

// ------------------------------------------------------------------ SHOT 29
const A29 = actor(K, { dir: 1 }), STAND29 = A29.stand(0.6), TURN = A29.turn(), WALK = A29.walk(2);
const backAt = (() => { for (let f = 0; f < TURN.dur * 30; f++) { const y = play(f / 30, STAND29, TURN).yaw; if (f / 30 > 0.6 && Math.abs(y) >= 175) return f / 30 - 0.6; } return TURN.dur; })();   // clip seconds from the turn start to the first back frame
const UBACK = 1.8, TURN_S = backAt / (UBACK - 0.6);                          // clip seconds per board second so the back stage lands at u 1.8
function s29(t, x) {
  const u = x.u, F = lerp(2400, 2600, ease((u - 1.8) / (3.84 - 1.8))), view = KW.view("R-CRACKWIDE", { F });
  return crack(x, t, 0.7, view, (S) => {
    let c, py = 420;
    if (u < 0.6) c = play(u, STAND29);
    else { const ct = Math.min((u - 0.6) * TURN_S, backAt); c = play(0.6 + ct, STAND29, TURN); }
    let yaw = c.yaw;
    if (u >= 0.6 && Math.abs(yaw) >= 175 || u >= UBACK) yaw = 180;
    let pose = c.pose;
    if (u >= 1.9) { const w = play(Math.min(u - 1.9, 56 / 30), WALK); pose = w.pose; py = 420 + Math.abs(w.x) * HH; yaw = 180; }
    const f = foot(S.cam, 0, py), head = S.cam.project(KW.at(0, py, 160));
    const st = { face: KC.faceAt(t, [[93.0, 1]]), part: 0.3, rim: true, sway: 1.2 * u, swayAmp: 0.6, front: "sweet", look: 0, t: u };
    x.face(540, head.y, 60);
    return KC.draw(K, pose, { x: f.x, y: f.y, k: f.k, yaw, on: "floor" }, st);
  });
}

// ------------------------------------------------------------------ SHOT 30
const A30 = actor(K, { dir: 1 }), C30 = A30.stand(1.8);
const TALK30 = [[0, 0], [0.6, 0], [0.72, 0.7], [0.95, 0.15], [1.1, 0.8], [1.4, 0.5], [1.66, 0.6]];
function s30(t, x) {
  const u = x.u, F = lerp(13000, 13400, clamp(u / 1.66)), view = KW.view("R-CRACKTELE", { cy: 1560, F });
  return crack(x, t, 0.9, view, (S) => {
    const f = foot(S.cam, 0, 1000), c = play(u, C30), head = S.cam.project(KW.at(0, 1000, 165));
    x.face(540, head.y, 120);
    const st = { face: 2, talk: keyed(TALK30, u), part: 0.5, rim: true, sway: 1.2 * u, look: 0, front: "sweet", t: u };
    return KC.draw(K, c.pose, { x: f.x, y: f.y, k: f.k, yaw: 180, on: "floor" }, st);
  });
}

export const shots = [{ shot: 27, draw: s27 }, { shot: 28, draw: s28 }, { shot: 29, draw: s29 }, { shot: 30, draw: s30 }];
