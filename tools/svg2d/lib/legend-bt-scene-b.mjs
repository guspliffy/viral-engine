// After you (Betobeto-san): THE SCENES, part B: shots 12a, 12b, 17-27, the house (SB, 23 Dec 2026). Sets = legend-bt-house / room, people = base/people/betobeto, ice = CAST/bt-thing, bt-mice, times = the kit x of CLIP/board.mjs.
// ============================== USAGE ==============================
//   import * as B from "./legend-bt-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (the board has done resetIds + BT.mood and adds grade, vignette, grain)
//   B.belt(st) -> the whole frame of the belt insert (12b, 25b; SC: 34a RING, 35a FIST).   st = { t,
//       walk 0 (steps), breath 0..1 (hem lifts), frozen 0..1 (ice on the hem), sway px, wind .1,
//       bell: { swing deg, ring 0..1, ice 0..1, crack 0..1, halves 0..1, wet 0..1, dx, dy } (place and size from BP; the cord follows the hem by itself),
//       hand: null | { mode: "lump" | "fist" | "open", u, shake, give, ... } (options of MI.bellHand; the bell goes along with it),
//       snow: view name | null (falling snow over it, ST.fall of that view) + shot, over: svg on top, cam: { z, at, d, rot } }
//   time tools: eio mv keys kick bump
// Pure functions of their numbers: no state, no random, no clock.
// ===================================================================
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import * as SM from "./legend-bt-storm.mjs";
import * as PR from "./legend-bt-props.mjs";
import * as MI from "./folklore/cast/bt-mice.mjs";
const { M, E, lerp, clamp } = BT, V = BP.VIEWS, PI = Math.PI;

// ---------------------------------------------------------------- time tools (seconds)
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (t, at, dur) => eio((t - at) / dur);
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u0 = (t - a) / (b - a), u = e === "lin" ? u0 : e === "in" ? u0 * u0 : e === "out" ? 1 - (1 - u0) ** 2 : eio(u0); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
export const kick = (t, at, a, dur = 0.3, hz = 13) => (t < at || t > at + dur ? 0 : a * (1 - (t - at) / dur) ** 2 * Math.cos((t - at) * 2 * PI * hz));   // a hit that shakes out
export const bump = (s, at, dur) => { const u = (s - at) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 1.3; };
const camera = (c, svg) => (c ? `<g transform="${BP.cam(c.z ?? 1, c.at ?? [540, 960], c.d ?? [0, 0], c.rot ?? 0)}">${svg}</g>` : svg);

// ================================================================= BELT (12b, 25b, 34a, 35a)
export function belt(st = {}) {
  const t = st.t ?? 0, b = V.BELLB.bell, B = PR.insertBelt({ t, walk: st.walk ?? 0, breath: st.breath ?? 0, frozen: st.frozen ?? 0, sway: st.sway ?? 0, wind: st.wind ?? 0.1 }), q = st.bell ?? {};
  const h = st.hand ? MI.bellHand(st.hand.mode, { ...b, t, ...st.hand }) : null, mvd = h?.move ?? [0, 0], { dx = 0, dy = 0, ...bo } = q;
  const bell = PR.bell({ x: b.x + mvd[0] + dx, y: b.y + mvd[1] + dy, r: b.r, t, from: B.at.cord, ...bo });
  const mid = h ? h.under + bell.under + h.over + bell.over : bell.svg;
  const snow = st.snow ? SM.fall(t, st.snow, "front", { shot: st.shot, skip: [] }) : "";
  return camera(st.cam, B.back + mid + B.front + snow + (st.over ?? ""));
}

// ================================================================= THE SHOTS
const SHOT = {
  "12b": (t, x) => {
    const s = t - x.t0, L = x.cues.bells, sw = (q) => L.reduce((a, c, i) => a + PR.swingOut(q - c, i ? 15 : 24), 0), pre = -9 * bump(t, L[0] - 0.36, 0.42);
    return belt({ t, breath: 0.5 - 0.5 * Math.cos(s / 0.5 * 2 * PI), sway: 9 * Math.sin(s * 5), wind: 0.25, bell: { swing: pre + sw(t), ring: Math.max(...L.map((c) => PR.ringOut(t - c))) }, snow: "KNOWS", shot: "13a", cam: { z: 1.02 + 0.05 * x.u, at: [540, 900], d: [0, -6 * x.u] } });
  },
  "25b": (t, x) => {
    const c = x.cues.lump, give = mv(t, x.t1 - 0.36, 0.36), sh = keys(t, [[x.t0, 0.25], [c - 0.12, 0.5], [c, 1], [x.t1 - 0.3, 1], [x.t1, 0]]);
    return belt({ t, frozen: 1, wind: 0.1, hand: { mode: "lump", shake: sh, give }, bell: { ice: 1 }, snow: "SNOWF", shot: "25a", cam: { z: 1.03 + 0.05 * x.u, at: [540, 1000], d: [kick(t, c, 5, 0.3), kick(t, c, 4, 0.3)] } });
  },
};
export const shotIds = ["12a", "12b", "17", "18", "19a", "19b", "20", "21", "22", "23", "24", "25a", "25b", "26", "27"];
export const draw = (shot, t, x) => SHOT[shot](t, x);
export const ready = Object.keys(SHOT);
