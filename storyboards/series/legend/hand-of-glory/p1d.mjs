// The Hand of Glory, board slice p1d = shots 8, 9, 10, 11 (SHOT-SPEC-P1 lines 224-283 + rules R1-R16, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }].
// Frame order (R2): S.back + S.mid + H.light + people + H.back + holder + H.front + S.front + S.light + LK.grade + LK.vignette + LK.grain.
// Shot 8: settleSide, thief stands over the seated girl.  9: same set, thief held at k ~460, boots then belt knife (2 framings).
// Shot 10: settle, girl close (A fakeSleep, B tremble).  11: settle two-shot, his face comes down behind hers: "Who's awake?".
import { LK, resetIds, moodFor, camBeats, toScreen, place, settle, settleSide } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { handOfGlory, handLight, gloryRim, gloryFace } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";
import { makeStock, drawStock, resetIds as resetStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];

// R3 people (one makeStock each)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
// R7: one seated clip for the girl, seated at t 0, tc = t + 1.65
const GA = actor(girl, { dir: -1 }), GSIT = GA.sit(50.20);
const TA_R = actor(thief, { dir: 1 }), TSTAND_R = TA_R.stand(30);
const TA_L = actor(thief, { dir: -1 }), TSTAND_L = TA_L.stand(30);

// R8 grip point (screen) of hand S from the solved pose
const gripOf = (P, pose, at, S) => { const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };

// draw one stock figure with the head log open: { svg, head: [x, y] }
function fig(person, pose, at) {
  const prev = globalThis.__HEADLOG, log = globalThis.__HEADLOG = [];
  const svg = drawStock(person, pose, at); globalThis.__HEADLOG = prev;
  const h = log.find((e) => e.owner === person.owner);
  return { svg, head: h ? h.head : null };
}
// a trial draw that must not log feet / surfaces / hands (only the head log stays open): its probe position is not a real contact
function quiet(fn) {
  const names = Object.keys(globalThis).filter((k) => /^__.*LOG$/.test(k) && k !== "__HEADLOG"), keep = names.map((k) => globalThis[k]);
  names.forEach((k) => { globalThis[k] = null; });
  try { return fn(); } finally { names.forEach((k, i) => { globalThis[k] = keep[i]; }); }
}
// the girl on the seat (R7): floor point from the seat point, then her pose with the face the shot gives (R5)
// headHome (shots 10, 11): the spec gives her head centre (470, 861) home; the R7 seat formula puts it ~86 px higher (head 2.16 hh over the hip), so
// when headHome is given the figure is shifted so the head lands there (the seat line is off frame in 10 and 11). OPEN item in the report.
function girlAt(C, seat, kh, t, expr, headHome) {
  const sw = GA.seatW(), floorHome = [seat[0] - sw[0] * kh, seat[1] + sw[1] * kh], s = play(t + 1.65, GSIT);
  // the sit clip's head is { nod 0, tilt 0 }, which stops fakeSleep's own default (nod 10, tilt 8 x wing): so drop nod/tilt for fakeSleep and give tremble the same numbers
  const { nod, tilt, ...h0 } = s.pose.head ?? {}, head = expr.state === "tremble" ? { ...h0, nod: 10, tilt: 8 * -1 } : h0;
  s.pose = { ...s.pose, expr, head };
  let at = { ...place(C, floorHome, 1, kh), yaw: s.yaw, on: "floor" };
  if (headHome) { const h = quiet(() => fig(girl, s.pose, at)).head, w = toScreen(C, headHome); at = { ...at, x: at.x + w[0] - h[0], y: at.y + w[1] - h[1] }; }
  return { pose: s.pose, at };
}
// R2 tail
const tail = (S, seed) => S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed);
const rim = (svg, id, head, k, H) => gloryRim(svg, { id, at: head, k, from: H.flameRow, level: H.level, reach: 1.27 * k });
const glow = (id, head, k, H) => gloryFace({ id, head, k, from: H.flameRow, level: H.level });

// ------------------------------------------------------------------------------------------------ shot 8
function draw8(t, x) {
  resetIds(); resetStock(); LK.mood(moodFor("8").th);
  const C = camBeats(t, [[22.40, { z: 1.0, x: 540, y: 690 }], [24.90, { z: 1.05, x: 520, y: 680 }]]);
  const A = settleSide(C, { t, fire: 0.85, bar: 0 }).A; resetIds();
  // thief: stand, dir 1, tc = t - 22.40, clip yaw; head nod +14 -> -6 over 23.00-23.40
  const kT = 210 * C.z, ts = play(t - 22.40, TSTAND_R), nod = lerp(14, -6, E((t - 23.00) / 0.40));
  const tAt = { ...place(C, A.thief, 1, 210), yaw: ts.yaw, on: "floor" };
  // FIX-1 (Sol 2): after the straighten the face must not go to the man stare: pose.man 0.1 keeps the granny lids low, eyes on the girl below
  ts.pose = { ...ts.pose, man: 0.1, head: { ...(ts.pose.head ?? {}), nod }, hands: { ...(ts.pose.hands ?? {}), R: { ...(ts.pose.hands?.R ?? {}), pose: "grip" } } };
  const g = gripOf(thief, ts.pose, tAt, "R");
  const H = handOfGlory({ x: g[0], y: g[1], L: 189 * C.z, state: "held", fire: "lit4", view: "back", t });
  const S = settleSide(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow), bar: 0 });
  const gs = girlAt(C, A.seat, 237, t, { state: "fakeSleep", wing: -1 });
  const T = fig(thief, ts.pose, tAt), G = fig(girl, gs.pose, gs.at);
  x.face(T.head[0], T.head[1], 0.45 * kT); x.face(G.head[0], G.head[1], 0.45 * 237 * C.z);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, A.floor])[1]], b: [1080, toScreen(C, [0, A.floor])[1]] });
  // ORDER: with R7 her head (x 344) sits inside his body (x 232 + yaw 35); drawn behind him she is hidden, so she is drawn over him (OPEN: staging, see report)
  return S.back + S.mid + H.light + H.back + rim(T.svg, "rt8", T.head, kT, H) + glow("ft8", T.head, kT, H) + H.front
    + rim(G.svg, "rg8", G.head, 237 * C.z, H) + glow("fg8", G.head, 237 * C.z, H) + tail(S, 8 * 1000 + Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 9
function draw9(t, x) {
  resetIds(); resetStock(); LK.mood(moodFor("9").th);
  const B = t >= 25.95;
  const C = B ? { z: 2.6, x: 230, y: 941 } : camBeats(t, [[24.90, { z: 2.2, x: 200, y: 1700 }], [25.95, { z: 2.35, x: 200, y: 1700 }]]);
  const A = settleSide(C, { t, fire: 0.85, bar: 0 }).A; resetIds();
  const kT = 210 * C.z, ts = play(t - 24.90, TSTAND_R);
  const tAt = { ...place(C, A.thief, 1, 210), yaw: ts.yaw, on: "floor" };
  ts.pose = { ...ts.pose, cloth: { ...(ts.pose.cloth ?? {}), run: 0.4 * Math.sin(Math.PI * clamp((t - 24.95) / 0.9)) },
    knife: 1, hands: { ...(ts.pose.hands ?? {}), R: { ...(ts.pose.hands?.R ?? {}), pose: "grip" } } };
  const g = gripOf(thief, ts.pose, tAt, "R");
  const H = handOfGlory({ x: g[0], y: g[1], L: 189 * C.z, state: "held", fire: "lit4", view: "back", t });
  const S = settleSide(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow), bar: 0 });
  const gs = girlAt(C, A.seat, 237, t, { state: "fakeSleep", wing: -1 });
  if (!B) gs.at = { ...gs.at, x: gs.at.x - 150 * C.z };   // FIX-1 (Sol 9): her foot back / screen left, a clear gap from his boot (framing A only; B shows no girl)
  const T = fig(thief, ts.pose, tAt), G = fig(girl, gs.pose, gs.at);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, A.floor])[1]], b: [1080, toScreen(C, [0, A.floor])[1]] });
  // ORDER (9): girl BEHIND him here (drawn over him her bare feet would hide his boots, the beat of the shot)
  return S.back + S.mid + H.light + rim(G.svg, "rg9", G.head, 237 * C.z, H)
    + H.back + rim(T.svg, "rt9", T.head, kT, H) + H.front + tail(S, 9 * 1000 + Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 10
function draw10(t, x) {
  resetIds(); resetStock(); LK.mood(moodFor("10").th);
  const B = t >= 28.30;
  const C = B ? { z: 2.9, x: 470, y: 810 } : camBeats(t, [[26.40, { z: 2.4, x: 470, y: 800 }], [28.30, { z: 2.5, x: 470, y: 800 }]]);
  const handAt = [820, 760];
  const A = settle(C, { t, fire: 0.85, hand: 1, handAt }).A; resetIds();
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt });
  const from = toScreen(C, handAt);
  // A: fakeSleep (wing -1); B: tremble (no tear)
  const gs = girlAt(C, A.seat, 520, t, B ? { state: "tremble", t: x.u } : { state: "fakeSleep", wing: -1 }, [470, 861]);
  const G = fig(girl, gs.pose, gs.at), kG = 520 * C.z;
  x.face(G.head[0], G.head[1], 0.45 * kG);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, A.floor])[1]], b: [1080, toScreen(C, [0, A.floor])[1]] });
  const HF = { flameRow: from, level: 1 };
  return S.back + S.mid + handLight({ at: from, k: 600 * C.z, level: 1, t }) + rim(G.svg, "rg10", G.head, kG, HF) + glow("fg10", G.head, kG, HF)
    + tail(S, 10 * 1000 + Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 11
function draw11(t, x) {
  resetIds(); resetStock(); LK.mood(moodFor("11").th);
  const C = { z: 1.0, x: 540, y: 900 };
  const A = settle(C, { t, fire: 0.85, hand: 1 }).A; resetIds();
  // thief: stand dir -1, yaw -45, head centre (700, 860) -> (700, 960) over 29.30-29.75, k 320, nod -6 (man face), mouth from the voice (R6)
  const kT = 320, ts = play(t - 29.30, TSTAND_L), want = [700, lerp(860, 960, E((t - 29.30) / 0.45))];
  ts.pose = { ...ts.pose, head: { ...(ts.pose.head ?? {}), nod: -6 }, expr: { state: "talk", talk: x.talk("L10", t) }, hands: { ...(ts.pose.hands ?? {}), L: { ...(ts.pose.hands?.L ?? {}), pose: "grip" } } };
  let tAt = { x: want[0], y: 1500, k: kT, yaw: -45, on: "floor" };
  const trial = quiet(() => fig(thief, ts.pose, tAt)).head; tAt = { ...tAt, x: tAt.x + want[0] - trial[0], y: tAt.y + want[1] - trial[1] };
  const g = gripOf(thief, ts.pose, tAt, "L");
  const H = handOfGlory({ x: g[0], y: g[1], L: 0.9 * kT, state: "held", fire: "lit4", view: "back", t });
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  const gs = girlAt(C, A.seat, 520, t, { state: "fakeSleep", wing: -1 }, [470, 861]);
  const T = fig(thief, ts.pose, tAt), G = fig(girl, gs.pose, gs.at), kG = 520 * C.z;
  x.face(T.head[0], T.head[1], 0.45 * kT); x.face(G.head[0], G.head[1], 0.45 * kG);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, A.floor])[1]], b: [1080, toScreen(C, [0, A.floor])[1]] });
  return S.back + S.mid + H.light + H.back + rim(T.svg, "rt11", T.head, kT, H) + glow("ft11", T.head, kT, H) + H.front
    + rim(G.svg, "rg11", G.head, kG, H) + glow("fg11", G.head, kG, H) + tail(S, 11 * 1000 + Math.round(t * 30));
}

export const shots = [{ shot: 8, draw: draw8 }, { shot: 9, draw: draw9 }, { shot: 10, draw: draw10 }, { shot: 11, draw: draw11 }];
