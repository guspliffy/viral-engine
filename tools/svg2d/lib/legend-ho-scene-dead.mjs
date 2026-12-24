// Hoichi without ears: THE FILM, part SC: the dead (shots 7-16, 34, 35). SC (Opus 5.6), 23 Dec 2026. Words and pictures: STORY.md, what moves when: SHOT-SPEC.md, view numbers: HP.VIEWS + proof/combo.mjs.
// ============================== USAGE ==============================
//   import * as SC from "./legend-ho-scene-dead.mjs";   the board: SC.SHOTS.includes(n) -> SC.draw(n, t, x) -> svg inside the frame (no <svg>, no grade, no captions)
//   One function per VIEW takes a plain state object (fog, hallGold, hallTorn, silkPass, ring, bowing, press, song, drown, seek, alone, hushFace, hushCrowd, drag, stone, ear); the shot types its motion into it out of x.t0, x.cues, x.word, x.talk.
//   Cuts inside a shot that timing.json does not name: 7 (hands close -> whole figures, at the word "A" of "A rich man's guard").
//   fog(): people are drawn at their real size for the framing (S.z), the path is scaled round them: a close framing keeps the detail.
// ===================================================================
import * as HO from "./legend-ho-look.mjs";
import * as HP from "./legend-ho-plan.mjs";
import * as HG from "./legend-ho-graves.mjs";
import * as HW from "./legend-ho-path.mjs";
import { resetIds } from "./folklore/base/figure.mjs";
import { hoichi } from "./folklore/cast/ho-hoichi.mjs";
import { boy } from "./folklore/cast/ho-boy.mjs";
import * as TG from "./folklore/cast/ho-together.mjs";
import { samurai, samStep } from "./folklore/cast/ho-samurai.mjs";
import { glove } from "./folklore/cast/ho-glove.mjs";
import { crab, crabWalk, bubbles } from "./folklore/cast/ho-crab.mjs";
import * as D from "./folklore/cast/ho-dead.mjs";
import { battle, sink } from "./folklore/cast/ho-battle.mjs";
import { imagined } from "./folklore/cast/ho-imagined.mjs";
import { earsOnSilk } from "./folklore/cast/ho-ears.mjs";

export const SHOTS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 34, 35];
const V = HP.VIEWS, { clamp, lerp } = HO, P3 = (a) => ({ x: a[0], y: a[1], k: a[2], ...(a[3] === undefined ? {} : { yaw: a[3] }) });
const both = (g) => (g.back ?? "") + (g.front ?? "");
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const out3 = (a, b, v) => { const u = clamp((v - a) / (b - a)); return 1 - (1 - u) ** 3; };          // fast in, long settle
const settle = (a, b, v, o = 0.05) => sm(a, b, v) + o * Math.sin(Math.PI * clamp((v - b) / (0.6 * (b - a) + 0.01))) * (v > b ? 1 : 0);   // a small overshoot after it arrives
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], sm(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
const veil = (a) => (a ? `<rect x="-90" y="-90" width="1260" height="2100" fill="${HO.E.deep}" opacity="${a}"/>` : "");
const shot = (cam, s) => `<g transform="${HP.cam(cam)}">${s}</g>`;
const warm = ([x, y], r, a, c = HO.E.earGlow) => { const id = HO.uid("wm"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${a * 0.36}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><rect x="-90" y="-90" width="1260" height="2100" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const mids = (G) => G.mid.map((m) => m.svg).join("");

// ---------------------------------------------------------------- 7: the walk through the fog
const LOWLUTE = { place: { c: [-0.05, -0.5, -0.44], ax: [0.5, -0.86, 0] } };   // 7A: it hangs with the neck down behind him, nothing near the face
const FOG_H = [330, 1030, 128, 62];
function fog(S) {   // S: t, tr (px walked), z, at [x, y] -> to [x, y] (the plan's point `at` stands at `to`), hold 0..1 (the glove comes down and closes round his hand), sam: { head }, head (Hoichi's)
  const q = V.FOG, { t, z = 1, at = [540, 960], to = at } = S, m = (p) => [to[0] + (p[0] - at[0]) * z, to[1] + (p[1] - at[1]) * z], P = HW.path("FOG", t, { travel: S.tr }), W = (s) => `<g transform="translate(${to[0]} ${to[1]}) scale(${z}) translate(${-at[0]} ${-at[1]})">${s}</g>`;
  const H = [q.hands[0], q.hands[1]], c = S.hold ?? 1, g = m([H[0] + 8 * (1 - c), H[1] - 62 * (1 - c)]), sa = m(q.sam), ho = m(FOG_H);
  const s = samurai("WALK", { x: sa[0], y: sa[1], k: q.sam[2] * z, yaw: q.sam[3], t, floorY: m([0, q.feetY])[1], armL: { to: g, hand: "lead", close: lerp(0.08, 0.72, c) }, ...(S.sam ?? {}) });
  const h = hoichi("walk", { x: ho[0], y: ho[1], k: FOG_H[2] * z, yaw: S.hoYaw ?? FOG_H[3], t, phase: S.tr / 385 + 0.12, lead: "R", lute: S.lute ?? true, armR: { to: c >= 1 ? s.at.gripL ?? g : m([H[0], H[1] + 10 * (1 - c)]) }, head: { pitch: -10, expr: "run", ...(S.head ?? {}) } });
  // they run after the two, stop, run again: over the ground they are as fast as the walkers
  const cr = [[70, 1700, 30, 3], [250, 1756, 24, 5], [-20, 1622, 17, 8], [420, 1700, 19, 11], [150, 1640, 14, 14]].map(([x, y, r, sd]) => { const w = crabWalk(t, { seed: sd, speed: 4.4 * 22 / r }), mean = 0.55, X = x + 46 * Math.sin(t * 1.1 + sd) + (w.going - mean) * 46, p = m([X, y]); return p[1] > 1980 ? "" : crab({ x: p[0], y: p[1], r: r * z, rot: 5 * Math.sin(t * 9 + sd) * w.going, walk: t * 3.1 * w.going + sd, claws: 0.35 + 0.4 * (1 - w.going), mouth: 0.75, t, seed: sd }).svg; }).join("");
  return W(P.back) + veil(HP.VEIL.FOG) + W(P.mid) + s.back + s.front + s.handsUnder + h.svg + s.handsOver + cr + W(P.front + P.light);
}
function shot7(t, x) {
  const s = t - x.t0, cut = (x.word("L07", 5) ?? x.t0 + 1.9) - 0.06, tr = samStep(V.FOG.sam[2]) * s;
  if (t < cut) { const u = clamp(s / (cut - x.t0));   // the iron hand takes his: hand, trusting face, a wall of armour
    return shot({ z: lerp(1, 1.06, sm(0, 1, u)), at: [430, 1060] }, fog({ t, tr, z: 2.2, at: [505, 1190], to: [610, 1160], hold: sm(0, 0.62, s), hoYaw: 44, lute: LOWLUTE, sam: { crabs: { off: [1, 2, 5, 7] } }, head: { pitch: keys(s, [[0, -3], [0.5, -4], [1.3, -13]]), roll: keys(s, [[0.3, 0], [1.2, -4]]), expr: { from: "listen", to: "proud", u: sm(0.3, 0.9, s) } } })); }
  const a = t - cut;   // the truth: who leads him. The drowned head turns out of the walk and shows us its face
  return shot({ z: lerp(1.07, 1.17, sm(-0.3, 2.1, a)), at: [560, 960], d: [lerp(4, -12, a / 2), 34] }, fog({ t, tr, z: 1, hold: 1, sam: { crabs: { off: [2, 5] }, head: { yaw: keys(a, [[0, 74], [0.35, 72], [1.5, 34]]), pitch: keys(a, [[0, 12], [1.5, 17]]), roll: keys(a, [[0.3, 4], [1.5, 11]]), expr: "search" } }, head: { pitch: -12 - 3 * Math.sin(a * 2) } }));
}

// ---------------------------------------------------------------- 8: the hall he hears, the graves he sits in
const hallHo = (t, head) => hoichi("play", { ...P3(V.HALL.hoichi), t, strength: 0.2, head });
const hallGold = (S) => imagined(S.t, { draw: S.draw }).svg + hallHo(S.t, S.head).svg;
function silkPass(S) { const h = hoichi("play", { ...P3(V.HALL.A2.hoichi), t: S.t, strength: 0.15, head: S.head }); return imagined(S.t, { scene: "pass", pass: S.pass, draw: { pillars: 1, floor: 1, people: 1 } }).svg + warm([430, 1100], 760, 0.1) + h.svg; }
function hallTorn(S) {
  const im = imagined(S.t, { tear: S.tear, draw: { pillars: 1, beams: 1, screens: 1, floor: 1 - sm(0.15, 0.5, S.tear), blind: 1 - sm(0.05, 0.4, S.tear), people: 1 - sm(0.1, 0.5, S.tear) } }), h = hallHo(S.t, S.head); if (S.tear <= 0) return im.svg + h.svg;
  const G = HG.graves("HALL", S.t, {}), c = D.court("rows", { t: S.t, start: S.sit, open: S.tear >= 0.995 ? undefined : im.open, cry: 0.4 });
  return G.back + HG.sorted(G, [{ y: 1200, svg: c.back + c.front }]) + im.svg + h.svg + G.front + G.light;
}
function shot8(t, x) {
  const s = t - x.t0, a = t - x.f0;
  if (x.framing === "A") return shot({ z: lerp(1, 1.07, sm(-0.4, 2.2, a)), at: [540, 1080] }, hallGold({ t, draw: { floor: sm(-0.35, 0.85, a), pillars: sm(0.3, 1.0, a), beams: sm(0.65, 1.3, a), screens: sm(1.0, 1.6, a), blind: sm(1.1, 1.7, a), people: sm(1.25, 2.1, a) }, head: { yaw: keys(a, [[0, 0], [0.12, 0], [0.55, 34], [0.95, 34], [1.45, -30], [2, -34]]), pitch: keys(a, [[0, 12], [0.5, -4]]) } }));
  if (x.framing === "A2") return shot({ z: lerp(1.02, 1.08, a / 1.9), at: [480, 1000] }, silkPass({ t, pass: lerp(0.06, 0.62, a / 1.87), head: { yaw: keys(a, [[0, -34], [0.25, -34], [1.5, 16]]), pitch: -5, roll: keys(a, [[0, 6], [1.4, -5]]), expr: { from: "listen", to: "proud", u: sm(0.35, 1.2, a) } } }));
  const C = x.cues; return shot({ z: lerp(1, 1.08, sm(0, 2.1, a)), at: [540, 900] }, hallTorn({ t, tear: clamp((t - C.tear[0]) / (C.tear[1] - C.tear[0])), sit: C.sit[0] - 0.1, head: { yaw: -30 + 26 * sm(0.1, 1.2, a), pitch: -3 } }));
}

// ---------------------------------------------------------------- 9: they come closer while he tunes
const RING = [[95, 690, 98, 34, "warrior"], [255, 640, 92, 26, "old"], [835, 640, 94, -26, "servant"], [990, 695, 98, -34, "lady"], [150, 905, 142, 40, "helmet"], [950, 890, 145, -42, "oarsman"], [45, 1210, 178, 62, "lady"], [1040, 1190, 182, -64, "old"], [205, 1500, 190, 142, "oarsman"], [905, 1510, 190, -146, "warrior"]];   // the court's own ring without the two nobody sees behind the high stone
function ring(S) {
  const G = HG.graves("TUNE.A", S.t, {}), c = D.court("ring", { t: S.t, list: RING, closer: S.closer, push: S.push, turn: S.turn, cry: 0.35 }), h = hoichi("tune", { ...P3(V.TUNE.A.hoichi), t: S.t, u: 1, head: S.head });
  return G.back + veil(HP.VEIL["TUNE.A"]) + HG.sorted(G, [{ y: 1545, svg: c.back }, { y: 1600, svg: h.svg }]) + c.front + G.front + G.light;
}
function shot9(t, x) {
  const s = t - x.t0, L = x.cues.lean[0], shove = [0, 0.62, 1.3, 1.9].reduce((v, a, i) => v + [0.3, 0.3, 0.3, 0.1][i] * settle(a - 0.04, a + 0.24, t - L, 0.12), 0), b = x.word("L09", "battle") ?? x.t0 + 1.8;   // three clear shoves on the notes the music leans into (score.py: lean + 0, .62, 1.3), a last small one on the fourth
  return shot({ z: lerp(1, 1.08, s / 2.9), at: [540, 1000], d: [0, 6 * Math.sin(s)] }, ring({ t, closer: clamp(0.02 + shove), push: shove, turn: clamp((t - b + 0.05) / 0.8), head: { expr: { from: "listen", to: "proud", u: sm(b, b + 0.5, t) }, yaw: keys(s, [[0, 0], [0.7, 7], [1.5, -4], [2.4, 3]]), roll: keys(s, [[0, 5], [0.9, 9], [1.8, 2], [2.6, 6]]) } }));
}

// ---------------------------------------------------------------- 10: the painted sea
function song(S) {
  const q = V.SONG.hoichi, G = HG.graves("SONG", S.t, {}), b = battle(S.T, { rise: S.rise, roll: S.T, clear: [q[0], q[1], 420] }), h = hoichi("play", { ...P3(q), x: q[0] + S.sway[0], t: S.t, strength: 1, lean: S.sway[1], head: S.head }), up = 420 * (1 - S.rise);
  const dd = V.SONG.dead.map(([x, y, k, yaw, kind], i) => D.deadHead(kind, { x: x + 8 * Math.sin(S.t * 1.1 + i), y: y + up + 16 * Math.sin(S.T * 1.1 + i * 2), k: k * 1.08, yaw, pitch: -6 - 5 * S.cry, roll: (i ? -1 : 1) * (7 + 4 * S.cry), t: S.t, seed: 21 + i, cry: S.cry, open: lerp(0.3, 0.7, S.cry), wide: 1.15, lookAt: [q[0], q[1]] }));
  return G.back + veil(HP.VEIL.SONG) + b.behind + h.svg + dd.map(both).join("") + b.over + G.light;
}
function shot10(t, x) {
  const s = t - x.t0, be = Math.PI * 2 * s / 0.78, c = x.word("L10", "begin") ?? x.t0 + 1.4, sing = x.word("L10", "sings,") ?? x.t0 + 0.3;
  return shot({ z: lerp(1.02, 1.09, sm(0, 2.9, s)), at: [540, 1080], roll: 1.5 * Math.sin(s * 1.9 - 0.4), d: [0, 9 * Math.sin(s * 2.3)] }, song({ t, T: 0.4 + s * 1.9, rise: lerp(0.16, 1, out3(-0.1, 1.15, s)), sway: [10 * Math.sin(be / 2), 5 + 5 * Math.sin(be / 2 + 0.6)], cry: sm(c - 0.9, c + 0.35, t),
    head: { expr: "play", talk: sm(sing - 0.1, sing + 0.15, t) * (0.42 + 0.3 * Math.sin(s * 7.3) * Math.sin(s * 3.1 + 1)), pitch: -8 + 6 * Math.sin(be / 2 - 0.5), roll: 5 * Math.sin(be / 2 - 0.3), yaw: 7 * Math.sin(be / 4) } }));
}

// ---------------------------------------------------------------- 11: the same broken blade
function drown(S) {
  const q = V.DROWN, G = HG.graves("DROWN", S.t, {}), b = battle(S.T, { view: "drown", roll: S.T }), w = sink({ x: q.warrior[0], y: q.warrior[1], k: q.warrior[2], yaw: q.warrior[3], u: S.u, t: S.T }), s = samurai("BUST_SIDE", { ...P3(q.sam), t: S.t, lower: S.lower, head: { expr: { from: "search", to: "sad", u: S.sad }, look: S.look }, crabs: { off: [1, 2, 5, 6, 7] } });
  return G.back + veil(HP.VEIL.DROWN) + b.behind + w.back + w.front + both(s) + s.hands + b.over + G.light;
}
function shot11(t, x) {
  const s = t - x.t0, C = x.cues, low = C.headLow;
  return shot({ z: lerp(1.12, 1.24, sm(-0.2, 2.1, s)), at: [610, 860], roll: 1.1 * Math.sin(s * 2.1 + 0.4), d: [-14, 104 + 6 * Math.sin(s * 2.6)] }, drown({ t, T: 1.4 + s * 1.5, u: clamp(0.05 * s / 0.3 + 0.95 * (s - 0.3) / 1.45 * (s > 0.3 ? 1 : 0)), lower: lerp(0.05, 1, sm(low - 0.15, low + 0.75, t)), sad: sm(low - 0.5, low + 0.2, t), look: [-0.7, keys(t, [[low - 0.4, 0], [low + 0.2, 0.8]])] }));
}

// ---------------------------------------------------------------- 12: a hundred dead bow, one hand stays
const row = (n, y, k, x0, x1, gap = 0) => Array.from({ length: n }, (_, i) => { const v = i / (n - 1); return [Math.round(lerp(x0, x1, v) + (HO.hash(n * 7 + i) - 0.5) * k * 0.4), Math.round(y + (HO.hash(n * 3 + i * 2.3) - 0.5) * k * 0.25), k]; }).filter((p) => Math.abs(p[0] - 540) > gap);
const BOW = [[row(12, 742, 58, -10, 1090), 0.62], [row(8, 838, 84, -30, 1110), 0.36], [[[60, 1000, 128, 12], [300, 985, 124, 6], [790, 985, 124, -6], [1022, 1000, 128, -12]], 0.1]];
function bowing(S) {   // past his back: they bow to him, the near row first
  const G = HG.graves("HALL", S.t, {}), cs = BOW.map(([list, d], i) => D.court("bow", { t: S.t, seed: 3 + i, list, start: S.start + d - (list[0][2] < 95 ? 0.84 : 0.28), cry: 0.8 })), h = hoichi("play", { x: 540, y: 1130, k: 200, yaw: 172, t: S.t, strength: 0.25, head: S.head });
  return G.back + veil(0.06) + HG.sorted(G, [{ y: 1200, svg: cs.map((c) => c.back + c.front).join("") }]) + h.svg + G.front + G.light;
}
const PRESS = [[-20, 474, 84], [204, 466, 84], [652, 474, 84], [876, 466, 84], [1100, 474, 84], [250, 586, 108], [830, 594, 108], [1120, 586, 108], [40, 760, 142, 22], [225, 735, 132, 14], [800, 730, 134, -14], [990, 760, 144, -24], [40, 1090, 180, 40], [1050, 1060, 178, -42]];
function press(S) {
  const B = V.TUNE.B, G = HG.graves("TUNE.B", S.t, {}), c = D.court("bow", { t: S.t, u: S.bow, list: PRESS }), h = hoichi("press", { ...P3(B.hoichi), t: S.t, u: S.u, head: S.head }), p = [lerp(1190, B.hand[0] + 95, S.hand), lerp(1530, B.hand[1] + 105, S.hand) - 40 * Math.sin(Math.PI * S.hand)], d = S.hand > 0 ? D.deadHand("lie", { x: p[0], y: p[1], k: 300, ang: lerp(196, 176, S.hand), side: -1, close: S.close, t: S.t, from: [p[0] + 265, p[1] + 85] }) : {};
  return G.back + veil(HP.VEIL["TUNE.B"]) + mids(G) + c.back + h.svg + both(d) + c.front + G.front + G.light;
}
function shot12(t, x) {
  const s = t - x.t0, a = t - x.f0, C = x.cues;
  if (x.framing === "A") return shot({ z: lerp(1.0, 1.07, a / 2.1), at: [540, 900], d: [0, lerp(8, -8, a / 2.1)] }, bowing({ t, start: C.bowWave[0] - 0.05, head: { yaw: keys(a, [[0, 8], [1.3, -8]]), pitch: keys(a, [[0, -4], [0.9, 3], [1.9, 12]]) } }));
  return shot({ z: lerp(1, 1.12, sm(0, 2.3, a)), at: [640, 1180] }, press({ t, u: lerp(0.35, 1, sm(-0.3, 0.9, a)), bow: 0.86 + 0.05 * Math.sin(t * 1.6), hand: sm(C.deadHand[0] - 0.6, C.deadHand[1], t), close: 0.12 + 0.8 * sm(C.handCloses[0], C.handCloses[1], t),
    head: { expr: { from: "proud", to: "touched", u: sm(-0.1, 0.7, a) }, tear: clamp(0.25 + a / 2.1), pitch: keys(a, [[0, 0], [1.2, 7]]), roll: keys(a, [[0, 0], [1.4, 6]]) } }));
}

// ---------------------------------------------------------------- 13: the boy
function seek(S) {
  const [bx, by, bk] = S.boy, b = boy("lantern", { x: bx, y: by, k: bk, yaw: S.yaw, t: S.t, move: "run", carry: "side", swing: 1.35, wet: 1, breath: 2, head: S.head, light: { kind: "lamp", from: [bx + 0.95 * bk, by + 0.9 * bk], a: 1 } }), f = b.at.light ?? [bx, by], G = HG.graves("SEEK", S.t, { rain: 0.7, lantern: { x: f[0], y: f[1], r: 620, k: 1 + 0.1 * Math.sin(S.t * 13) }, footprints: 1 });
  return G.back + HG.sorted(G, [{ y: by + 3.65 * bk, svg: b.svg }]) + warm(f, 420, 0.22) + G.front + G.light;
}
function shot13(t, x) {
  const s = t - x.t0, u = clamp(s / 2.53), g = 150 * (270 / 150) ** u, y = lerp(770, 905, (g - 150) / 120);   // he comes nearer at one speed: the size grows by the same share every second
  return shot({ z: lerp(1.05, 1, u), at: [540, 1000], roll: 0.7 * Math.sin(s * 4.5), d: [0, 7 * Math.abs(Math.sin(s * 4.5))] }, seek({ t, boy: [lerp(690, 520, u), y, g], yaw: lerp(-14, 8, u), head: { expr: "scared", look: [keys(s, [[0, -0.6], [0.5, -1.6], [0.9, -1.6], [1.25, -0.4]]), keys(s, [[0, 0.9], [0.7, 0.9], [1.0, 0.8], [1.35, -0.2], [2.5, -0.3]])], pitch: keys(s, [[0, 16], [0.95, 18], [1.45, -4]]), yaw: keys(s, [[0, -8], [0.7, 12], [1.4, 0]]) } }));
}

// ---------------------------------------------------------------- 14: alone, and not alone
function alone(S) {
  const q = V.ALONE, b = boy("lantern", { x: S.boy[0], y: S.boy[1], k: S.boy[2], yaw: S.yaw, t: S.t, move: "stand", carry: "front", swing: S.swing ?? 1, breath: 2, wet: 1, head: S.head, light: { kind: "lamp", from: S.lampFrom ?? q.lantern, a: 1 } }), l = b.at.light ?? q.lantern;
  const G = HG.graves("ALONE.A", S.t, { rain: 0.7, lantern: { x: l[0], y: l[1], r: S.r ?? 620, k: 1 + 0.07 * Math.sin(S.t * 11) } }), h = hoichi("play", { ...P3(q.hoichi), t: S.t, strength: 0.7, wet: 1, head: { expr: "play", ...(S.ho ?? {}) }, light: { from: l } }), g = q.faceBlink;
  const f = S.face ? D.deadHead("warrior", { x: g[0] + 14, y: g[1] - 34, k: 214 * S.face, yaw: -14, pitch: 6, roll: -9, t: S.t, seed: 9, open: 1, wide: 1.3, cry: 1, blink: 0, look: [-0.5, 0.2], light: { kind: "lamp", from: [l[0], l[1] - 60] }, lod: 2 }) : null;
  const bub = S.after ? bubbles(g[0], g[1] + 30, S.t, { n: 7, seed: 5, k: 150, rise: 1 }) : "";
  return { svg: G.back + (f ? warm([g[0] - 60, g[1] + 20], 340, 0.28) : "") + HG.sorted(G, [{ y: 1300, svg: f ? both(f) + warm([g[0] - 50, g[1] - 10], 240, 0.2, HO.E.flameCore) : bub }, { y: q.hoichi[1] + 2.9 * q.hoichi[2], svg: h.svg }]) + (S.find ? warm([q.hoichi[0] - 20, q.hoichi[1] + 90], 330, 0.3 * S.find) : "") + b.svg + warm(l, 420, 0.2) + G.front + G.light, l };
}
function shot14(t, x) {
  const s = t - x.t0, a = t - x.f0, C = x.cues, tk = x.talk("L14", t);
  if (x.framing === "A") return shot({ z: lerp(1.16, 1.3, sm(-0.1, 1.5, s)), at: [560, 1010], d: [0, 20] }, alone({ t, find: sm(0.1, 0.6, s), boy: [keys(s, [[0, 70], [0.7, 190]]), V.ALONE.boy[1] + 10 * Math.abs(Math.sin(s * 5)) * (1 - sm(0.4, 0.8, s)), V.ALONE.boy[2]], yaw: keys(s, [[0, 176], [0.65, 153]]), r: lerp(380, 640, sm(0, 0.6, s)), swing: 2.2, head: { pitch: -4 - 3 * tk, yaw: 160 }, ho: { yaw: keys(s, [[0.25, 0], [0.75, -26]]), pitch: keys(s, [[0.2, 6], [0.8, -4]]), expr: { from: "play", to: "proud", u: sm(0.4, 0.9, s) } } }).svg);
  const [b0, b1] = C.blink, on = t >= b0 - 1e-6 && t < b1 - 1e-6, end = x.t1;
  return shot({ z: 1.32 + 0.05 * sm(0, 1, a), at: [850, 980], d: [-128, 0], roll: 0.7 * Math.sin(a * 6) }, alone({ t, boy: [450, 1262, 290], yaw: keys(t, [[x.f0 - 0.06, 184], [b0 - 0.01, 116], [b1 + 0.14, 114], [end + 0.05, 178]]), r: 470, swing: 2.4, head: { yaw: keys(t, [[x.f0, 158], [b0 + 0.05, 122], [b1 + 0.1, 120], [end, 118]]), pitch: -2 }, face: on ? 1 + 0.07 * (t - b0) / (b1 - b0) : 0, after: t >= b1 && t < b1 + 0.6, ho: { yaw: -20 } }).svg);
}

// ---------------------------------------------------------------- 15: hush
function hushFace(S) {
  const l = [180 + 20 * Math.sin(S.t * 2.2), 1300], G = HG.graves("HUSH.A", S.t, { rain: 0.7, lantern: { x: l[0], y: l[1], r: 640, k: 1 + 0.08 * Math.sin(S.t * 12) } }), h = hoichi("hush", { ...P3(V.HUSH.A.hoichi), t: S.t, u: S.u, wet: 1, head: S.head, light: { from: l } });
  return G.back + mids(G) + h.svg + warm(l, 700, 0.14) + G.front + G.light;
}
// head after head, on the four low drums of the music (score.py: turnHeads + .04 / .54 / .97 / 1.32): five, twelve, half of them, all; the moment a head has come round its two eyes catch the lantern. Numbers = places in the court's list (0-9 far, 10-17 middle, 18.. near)
const DRUMS = [0.0, 0.5, 0.93, 1.2];
function hushCrowd(S) {
  const B = V.HUSH.B, b = boy("lantern", { ...P3(B.boy), t: S.t, move: "stand", swing: 2.4, wet: 1, breath: S.breath ?? 2, head: S.head, light: { kind: "lamp", from: B.lantern, a: 1 } }), l = b.at.light ?? B.lantern, G = HG.graves("HUSH.B", S.t, { rain: 0.7, lantern: { x: l[0], y: l[1], r: 620, k: 1 + 0.08 * Math.sin(S.t * 12) } });
  const NTH = { 22: 0, 14: 0, 19: 0, 11: 0, 16: 0, 18: 1, 21: 1, 12: 1, 15: 1, 3: 1, 7: 1, 20: 1 }, nth = (i) => NTH[i] ?? (i >= 18 || i % 3 === 2 ? 2 : 3), starts = Array.from({ length: 30 }, (_, i) => S.start + DRUMS[nth(i)] - 0.25 * 0.5 + 0.02 * (i % 5)), c = D.court("hush", { t: S.t, starts, glint: 1, dark: -0.36, light: { kind: "lamp", from: l } });
  return G.back + mids(G) + both(c) + veil(0.04) + b.svg + warm(l, 480, 0.2) + G.front + G.light;
}
function shot15(t, x) {
  const s = t - x.t0, a = t - x.f0, tk = x.talk("L15", t);
  if (x.framing === "A") return shot({ z: lerp(1.02, 1.09, s / 0.7), at: [540, 960] }, hushFace({ t, u: lerp(0.84, 0.98, sm(-0.1, 0.3, s)), head: { expr: "proud", talk: 0.5 * tk, roll: keys(s, [[0, -2], [0.65, 4]]), pitch: keys(s, [[0, -5], [0.5, -1]]), yaw: keys(s, [[0, 4], [0.6, 0]]) } }));
  const e = x.cues.turnHeads[0];
  return shot({ z: lerp(1, 1.1, sm(-0.2, 1.8, a)), at: [500, 960] }, hushCrowd({ t, start: e, head: { expr: "scared", ...(t > e + 0.6 ? { blink: 0 } : {}), look: [keys(t, [[e + 0.3, -1.1], [e + 0.75, -0.9], [e + 0.92, 0.5], [e + 1.7, 0.75]]), 0], yaw: keys(t, [[e, -2], [e + 1.1, 0], [e + 1.7, 14]]), pitch: keys(t, [[e, 2], [e + 0.8, -2]]) } }));
}

// ---------------------------------------------------------------- 16: run
const RUNLUTE = { place: { c: [0, -0.8, -0.46], ax: [-0.62, -0.78, 0] } };   // 16: neck down on his back; with the neck up the pegs swing past his mouth when he stumbles
function drag(S) {
  const q = V.DRAG, G = HG.graves("DRAG", S.t, { rain: 0.7, travel: 510 * S.s, footprints: 1 }), f = TG.drag({ ...P3(q.hoichi), x: q.hoichi[0] - 26 * S.pull, y: q.hoichi[1] + 26 * S.pull, t: 0.85 * S.s + 0.2, lean: S.lean, lute: RUNLUTE, boyAt: q.boy, hoichi: { head: S.head } }), hem = [lerp(930, 766, S.grab), lerp(1500, 1335, S.grab)];
  const g = D.grasp({ t: S.t, u: S.out, points: [[930, 1130, 1130, 1010, 170], [900, 1330, 1120, 1420, 185], [560, 1560, 700, 1800, 175], [760, 1480, 940, 1740, 200], [300, 1600, 400, 1820, 160]], hem, gets: 3, getsAt: S.getsAt });
  return G.back + HG.sorted(G, [{ y: 1500, svg: g.back }, { y: q.feetY, svg: `<g transform="translate(44 0) rotate(${HO.lerp(-5, -11, S.pull).toFixed(2)} ${q.hoichi[0]} ${q.feetY})">${f.svg}</g>` }]) + g.front + G.front + G.light;
}
function shot16(t, x) {
  const s = t - x.t0, fall = sm(0.3, 0.66, s) * (1 - sm(0.72, 1.15, s)), pull = [0.04, 0.44, 0.86].reduce((v, a) => v + sm(a, a + 0.1, s) * (1 - sm(a + 0.12, a + 0.36, s)), 0);   // three pulls: each throws him forward, he stumbles and catches himself; at the second the hem is caught
  return shot({ z: lerp(1.14, 1.24, s / 1.3), at: [530, 1290], roll: 1.3 * Math.sin(s * 10.1) - 1.5 * fall, d: [14 * fall, 9 * Math.sin(s * 20.2)] }, drag({ t, s, pull, lean: 26 + 16 * pull, grab: sm(0.05, 0.5, s), out: lerp(0.45, 1, out3(-0.05, 0.5, s)), getsAt: x.t0 + 0.42, head: { yaw: 46 + 26 * sm(0.05, 0.5, s), roll: 6 + 9 * pull, pitch: -12 * pull, expr: "listen" } }));
}

// ---------------------------------------------------------------- 34, 35: the ears on the stone
function stone(S) {
  const q = V.STONE, G = HG.graves("STONE", S.t, { glow: 1.2 * S.glow }), c = D.court("stone", { t: S.t, breathe: 0.12, every: 2.6, light: { kind: "lamp", from: [552, 960] } }), e = earsOnSilk({ ears: q.ears, stoneTop: q.stoneTop, t: S.t, glow: S.glow });
  return G.back + veil(HP.VEIL.STONE) + both(c) + warm([552, 960], 760, 0.26 * S.glow) + mids(G) + e.under + e.over + G.front + G.light;
}
function shot34(t, x) {
  const s = t - x.t0, w = x.word("L31", "ears") ?? x.t0 + 1.1;
  return shot({ z: 1.06 * lerp(1, 1.1, sm(-0.5, 3.1, s)), at: [552, 1000], d: [0, 84] }, stone({ t, glow: 1.02 + 0.13 * Math.sin(s * Math.PI * 2 / 1.85 - 0.6) + 0.22 * sm(w - 0.12, w + 0.1, t) * (1 - sm(w + 0.2, w + 0.9, t)) }));
}
// he has turned the face to us (yaw 35: both eyes, the long black mouth right over the ear); ONE hand comes from behind the stone at the right and bends round the ear, air between
const EAR = { sam: [376, 772, 820], ear: [716, 1176, 420], ear2: [858, 1296, 215], wrist: [1050, 1140] };
function ear(S) {
  const q = V.EAR, G = HG.graves("EAR", S.t, { glow: S.glow }), c = D.court("ear", { t: S.t, light: { kind: "lamp", from: EAR.ear } });
  const s = samurai("KNEEL", { x: EAR.sam[0], y: EAR.sam[1], k: EAR.sam[2], yaw: 47, t: S.t, sink: S.sink, light: { kind: "lamp", from: [EAR.ear[0] - 60, EAR.ear[1] + 90], a: S.glow }, crabs: { off: [1, 2, 4, 5, 6, 7] }, head: { yaw: 35, pitch: 7 + S.nod, roll: -9, expr: "speak", talk: S.talk, jaw: 0.84 + 0.12 * S.talk, gape: 1.3, look: S.look } });
  const up = 1 - S.hand, g = glove("curl", { x: EAR.wrist[0] + 60 * up, y: EAR.wrist[1] + 620 * up, ang: -112 - 4 * S.close, side: 1, k: 610, face: 60, close: 0.14 + 0.1 * S.close, curl: lerp(-22, -13, S.close), spread: 40 - 3 * S.close, from: [1190 + 60 * up, 1640 + 620 * up], glow: 0.55 * S.glow, t: S.t, drip: false, owner: "samurai.L" });
  const e = earsOnSilk({ ears: [[EAR.ear[0] + S.shake, EAR.ear[1], EAR.ear[2]], EAR.ear2], stoneTop: q.stoneTop, t: S.t, tremble: S.tremble, glow: S.glow });
  return G.back + veil(HP.VEIL.EAR) + both(c) + s.back + s.front + warm([EAR.ear[0], EAR.ear[1] - 40], 720, 0.26 * S.glow) + e.light + g.svg + warm([EAR.ear[0] + 40, EAR.ear[1] - 60], 400, 0.2 * S.glow) + mids(G) + e.silk + e.over + G.front + G.light;
}
function shot35(t, x) {
  const s = t - x.t0, k = x.cues.kneel[0], tk = x.talk("L32", t), hit = [0, 1, 2, 3].reduce((v, i) => { const w = x.word("L32", i); return w === null || t < w ? v : Math.max(v, Math.min(1, (t - w) / 0.06) * Math.exp(-(t - w - 0.06) * 4.2)); }, 0);   // every word is a push of air: the glow jumps and shivers out
  return shot({ z: lerp(1, 1.07, sm(0, 2.5, s)), at: [640, 1000] }, ear({ t, sink: lerp(0.5, 1, sm(-0.35, 1.0, t - k)), hand: sm(0.1, 1.05, s), close: sm(0.7, 2.3, s), talk: tk, nod: 2.5 * hit, tremble: clamp(0.12 + hit), glow: 0.95 + 0.34 * hit * (1 + 0.35 * Math.sin(t * 47)), shake: 2.4 * hit * Math.sin(t * 60), look: [0.6, 0.6 - 0.3 * hit] }));
}

const DRAW = { 7: shot7, 8: shot8, 9: shot9, 10: shot10, 11: shot11, 12: shot12, 13: shot13, 14: shot14, 15: shot15, 16: shot16, 34: shot34, 35: shot35 };
export function draw(n, t, x) { resetIds(); if (x.mood === "grave" && n >= 13 && n <= 16) HO.mood("grave", "rain", 0.5); return DRAW[n](t, x); }
