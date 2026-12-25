// Count the brothers (Lobizón): SCENES C, the rooms: 4a 4b 9a 9b 10a 10b 10c 12b 15b 21 22a 22c 28b (composer SC, 24 Dec 2026). What each shot must do: CLIP/SHOT-SPEC.md, part C.
// ============================== USAGE ==============================
//   import * as C from "./legend-lb-scene-c.mjs";     C.draw(shot, t, x) -> svg body (x = the board's kit; it has set mood and ids).
//   One function per framing, plain state in, whole picture out (camera included):  glide empty table fore foot bars hold looks
//   cam(z, [wx, wy], [sx, sy], rot)   zoom z with the world point w standing at screen s, held inside the painted picture (60 px past the frame)
// Times: only x.t0 / x.t1 / x.cues / x.word / x.talk.
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import { room } from "./legend-lb-room.mjs";
import { house } from "./legend-lb-house.mjs";
import * as PR from "./legend-lb-props.mjs";
import { wolf } from "./folklore/cast/lb-wolf.mjs";
import * as B from "./folklore/cast/lb-boys.mjs";
import * as MA from "./folklore/cast/lb-mama.mjs";
const { M, E, lerp, clamp } = LB, V = BP.VIEWS, G = 1 / 30;
// ---------------------------------------------------------------- time tools
const ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const out3 = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;                                        // quick start, soft landing
const lin = (a, b, t) => clamp((t - a) / (b - a));
const keys = (t, K) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) { const [a, p] = K[i - 1], [b, q] = K[i]; if (t >= a) v = lerp(p, q, ss(a, b, t)); } return v; };      // [[time, value], ..]
const keys2 = (t, K) => [keys(t, K.map(([a, v]) => [a, v[0]])), keys(t, K.map(([a, v]) => [a, v[1]]))];
const pulse = (a, up, down, t) => (t < a ? 0 : ss(a, a + up, t) * (1 - ss(a + up, a + up + down, t)));
const lampL = { side: -1, col: E.rim, a: 0.7 }, lampR = { side: 1, col: E.rim, a: 0.7 };
export function cam(z, [wx, wy], [sx, sy], rot = 0) { const m = rot ? 24 : 0, x = Math.min(wx * z - (-60 * z) - m - 0, Math.max(1080 + m - (1140 - wx) * z, sx)), y = Math.min((wy + 60) * z - m, Math.max(1920 + m - (1980 - wy) * z, sy)); return BP.cam(z, [wx, wy], [x - wx, y - wy], rot); }
const shot = (c, inner) => `<g transform="${c}">${inner}</g>`;

// ---------------------------------------------------------------- the seven beds from above: x (pan), lit { n: 0..1 }, ribbon, eyes, turn (Mateo's face comes round to us), stare
export function glide(t, { x = 0, lit = {}, ribbon = false, eyes = 0, turn = 0, z = 1, at = [540, 960], to = at, rot = 0, dark = 0 } = {}) {      // dark 0..1 = a cloud takes the moon; the whites of his eyes stay out of it
  const sleep = {}; let holes = ""; for (let n = 1; n <= 6; n++) { let s; sleep[n] = { under: (b) => (s = MA.sleeper(n, { ...b, ribbon: n === 6 && ribbon, eyes: n === 6 ? eyes : 0, turn: n === 6 ? turn : 0 }), n === 6 && (holes = (s.at.whites ?? []).join("")), s.head), over: () => s.arm + s.foot + s.over }; }
  const S = room("GLIDE", t, { x, sleep, lit }); return shot(cam(z, at, to, rot), S.back + S.mid + S.front + S.light + (dark > 0 ? `<path d="M-60 -60H1140V1990H-60Z${holes}" fill-rule="evenodd" fill="${LB.mix(M.night2, M.night, 0.35)}" opacity="${LB.n(0.74 * dark)}" style="mix-blend-mode:multiply"/>` : ""));
}
// from bed to bed: on every cue the next bed stands in the middle; between them a quick slide with a soft stop, and never quite still
function beds(t, K, slide = 0.42, creep = 0.14) {      // K = [[time, bed], ..]
  if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [a, p] = K[i - 1], [b, q] = K[i]; if (t < b) { const d = Math.min(slide, b - a), u = clamp((t - (b - d)) / d), s = u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2; return lerp(p, q, lerp(s, lin(a, b, t), creep)); } } return K[K.length - 1][1];
}

export function empty(t, { z = 1, at = [540, 1100], to = at, cloud = 0, shade = null } = {}) {
  const S = room("EMPTY", t, { cloud }); let sh = "";
  if (shade) { const X = lerp(-260, 1460, shade), P = [[-120, -120], [X + 90, -120], [X + 40, 180], [X + 130, 420], [X + 20, 700], [X - 60, 960], [X + 40, 1240], [X - 30, 1500], [X - 130, 1760], [X - 60, 2060], [-120, 2060]]; sh = `<path d="${LB.smoothPath ? LB.smoothPath(P) : "M" + P.map((p) => p.map(Math.round).join(" ")).join("L") + "Z"}" fill="${M.night2}" opacity=".5" style="mix-blend-mode:multiply"/>`; }
  return shot(cam(z, at, to), S.back + S.mid + S.front + S.light + sh);
}

// the long table: stop 0..1 (the six stop), push 0..1 (Nico's bowl), nico { look, pitch, blink ... }, press 0..1 (his two fingers on the rim)
export function table(t, { stop = 0, push = 0, touch = 0, nico = {}, z = 1, at = [540, 960], to = at } = {}) {
  const S = room("TABLE", t, { stop }), bn = [lerp(566, 512, push), lerp(1078, 1041, push)], b = PR.bowls({ view: "TABLE", spoons: false, nico: bn }), N = B.who("nico", null, t, "TABLE", { expr: { name: "alone", open: 0.7, low: 0.05, bi: 0.05, bo: -0.02, ms: -0.62, wet: 0.5 }, rim: null, ...nico }), k = V.TABLE.heads.nico.k;
  // his hands on the table: his left one lies still at the edge, the right one goes to the bowl's rim and gives it a push
  const rest = [606, 1046], rim = [bn[0] + 54, bn[1] + 6], g = [lerp(rest[0], rim[0], touch), lerp(rest[1], rim[1], touch) - 16 * Math.sin(Math.PI * touch) * (push > 0 ? 0 : 1)];
  // two small arms out of the poncho, over the far edge of the table (what is above the edge belongs to the body behind it)
  const id = LB.uid("ta"), arm = (S_, x, y, ang, from, side, pose) => B.bigHand("nico", { x, y, k, ang, side, pose, from, S: S_, cloth: false }).svg;
  const hands = `<clipPath id="${id}"><path d="M300 1013H780V1300H300Z"/></clipPath><g clip-path="url(#${id})">${arm("R", 470, 1050, 40, [418, 990], 1, "rest") + arm("L", g[0], g[1], 158, [676, 984], -1, "relax")}</g>`;
  return shot(cam(z, at, to), S.back + N.svg + S.mid + b.far + hands + b.near + S.front + S.light);
}

// the sixth bed by day: a = Mama's move + its state, m = Mateo's state
export function fore(t, { move = "forehead", a = {}, m = {}, z = 1, at = [540, 960], to = at } = {}) {
  const S = room("FORE", t), m0 = MA.who("mateo", "bed", t, "FORE", m), A = MA.who("mama", move, t, "FORE", { brow: m0.at.brow, wrist: m0.at.wrist, ...a }), mt = move === "tie" ? MA.who("mateo", "bed", t, "FORE", { ...m, ribbon: A.at.ribbon }) : m0;
  return shot(cam(z, at, to), S.back + A.back + mt.back + S.mid + mt.arm + A.hands + S.front + S.light);
}

export function foot(t, { slip = 0, fall = -1, z = 1, at = [540, 1000], to = at, skirt = 0 } = {}) {
  const f = MA.foot({ t, slip }), S = room("FOOT", t, { behind: `<g transform="translate(${LB.n(skirt)} 0)">${f.skirt}</g>` }); let cr = "";
  if (fall >= 0) for (let i = 0; i < 9; i++) { const h = (q) => LB.hash(i * 7 + q), u = clamp((fall - 0.09 * h(1)) / (0.16 + 0.08 * h(2))); if (u <= 0) continue; const x = lerp(330, 700, h(3)) + 14 * (h(4) - 0.5) * u, y = lerp(1095, 1170 + 70 * h(5), u * u), r = 5 + 6 * h(6); cr += `<path d="M${LB.n(x - r)} ${LB.n(y)}l${LB.n(r * 0.7)} ${LB.n(-r * 0.8)}l${LB.n(r)} ${LB.n(r * 0.3)}l${LB.n(r * 0.2)} ${LB.n(r * 0.8)}l${LB.n(-r * 1.2)} ${LB.n(r * 0.4)}Z" fill="${i % 3 ? M.earth : M.earthD}"/>`; }
  return shot(cam(z, at, to), S.back + f.sheet + f.foot + cr + f.blanket + S.front + S.light);
}

export function bars(t, { u = 1, mama = {}, mateo = {}, z = 1, at = [540, 1020], to = at } = {}) {
  const m = MA.who("mateo", "bed", t, "BARS", { ribbon: true, ...mateo }), a = MA.who("mama", "sitDown", t, "BARS", { u, wrist: m.at.wrist, ...mama }), S = house("BARS", t, { mateo: m.back + m.arm });
  return shot(cam(z, at, to), S.back + a.svg + S.mid + S.front + S.light);
}

// 15b and 21: her two hands (small, at the left), in them his. His hand itself grows (k) while it turns, so at u 0 it is a boy's hand that fits into hers
export const HANDS = { x: 445, y: 1080, k: 305 }, HIS = [345, 540];
export function hold(t, { u = 0, tight = 0, close = 0, tremble = 0, shake = 0, flinch = 0, stroke = 0, slide = 0, lamp = 1, sway = 0, z = 1, at = [500, 1080], to = at } = {}) {
  const S = room("HOLD", t, { lamp }), h = MA.mamaHands({ ...HANDS, x: HANDS.x + 125 * (1 - slide), t, tight, tremble: shake, flinch, stroke }), w = wolf("hand", { t, u, k: lerp(HIS[0], HIS[1], ss(0, 0.8, u)), tight, tremble, close, around: h.at.her, sway });
  return shot(cam(z, at, to), S.back + h.under + w.back + `<g transform="translate(-125 0)">${S.mid}</g>` /* the blanket a little further back: his cuff must be seen to tear */ + h.over + w.front + w.claws + S.front + S.light);
}

export function looks(t, { rise = 0, mama = {}, z = 1, at = [500, 980], to = at } = {}) {
  const w = wolf("under", { t, rise, x: 330, y: 1540, w: 700, h: 960, dark: 0.3 }), S = room("LOOKS", t); return shot(cam(z, at, to), S.back + w.back + w.front + MA.who("mama", "looks", t, "LOOKS", { expr: "see", light: 1, rim: lampR, x: 590, k: 470, ...mama }).svg + S.front + S.light);
}

// ================================================================ the shots
const P = {
  // six boys on six plucks, then the seventh bed: nobody. The push into it goes on over the cut
  "4a"(t, x) { const c = x.cues.pluck4, u = beds(t, [[x.t0 - 0.02, 0.62], ...c.map((q, i) => [q + 0.02, i + 1])], 0.2, 0.2), z = 1 + 0.035 * lin(x.t0, c[5], t) + 0.13 * ss(c[5] + 0.06, x.t1 + 0.16, t); return glide(t, { x: BP.bedPan(u), z, at: [540, 900], to: [540, 900 + 40 * ss(c[5], x.t1 + 0.1, t)], rot: 0.5 * Math.cos(lin(x.t0, x.t1, t) * Math.PI) }); },
  "4b"(t, x) { const w = x.word("L03", "wolf."), a = t - x.t0; return empty(t, { z: 1.005 + 0.05 * (1 - Math.exp(-a * 5)) + 0.075 * lin(x.t0, x.t1, t), at: [540, 1080], to: [540, 1125 - 25 * lin(x.t0, x.t1, t)], shade: lin(w - 0.3, w + 0.62, t), cloud: ss(w - 0.02, w + 0.5, t) }); },
  // the six eat close together; far away, alone, he watches them
  "9a"(t, x) { const no = x.word("L07", "knows"); return table(t, { z: 1.0 + 0.055 * lin(x.t0, x.t1, t), at: [540, 900], to: [540, 900], nico: { look: keys2(t, [[x.t0, [0, 0.85]], [no - 0.1, [0, 0.85]], [no + 0.1, [-0.55, 0.45]], [no + 0.55, [-0.55, 0.45]], [no + 0.72, [0.5, 0.45]]]), pitch: keys(t, [[x.t0, 14], [no, 14], [no + 0.35, 1]]), yaw: keys(t, [[no + 0.05, 0], [no + 0.3, -7], [no + 0.65, -7], [no + 0.9, 6]]) } }); },
  // everything has stopped; two fingers, his bowl a bit further away from them
  "9b"(t, x) { const c = x.cues.push, s = x.cues.spoonsStop, push = ss(c, c + 0.42, t) * (1 + 0.05 * Math.sin(lin(c + 0.36, c + 0.6, t) * Math.PI)), touch = ss(c - 0.42, c - 0.1, t) * (1 - ss(c + 0.75, c + 1.1, t));
    return table(t, { stop: ss(s - 0.02, s + 0.1, t), push, touch, z: 1.86 + 0.14 * lin(x.t0, x.t1, t), at: [540, 940], to: [540, 850], nico: { look: keys2(t, [[x.t0, [0.5, 0.45]], [c - 0.62, [0.5, 0.45]], [c - 0.48, [0.1, 0.95]], [c + 0.5, [-0.1, 0.95]], [c + 0.68, [0, 0.3]]]), pitch: keys(t, [[c - 0.5, 2], [c - 0.2, 15], [c + 0.6, 15], [c + 0.9, 5]]), yaw: keys(t, [[c - 0.55, 6], [c - 0.2, 1], [c + 0.3, -3]]), lean: 3 * push * (1 - ss(c + 0.5, c + 0.9, t)), blink: pulse(c + 0.52, 0.07, 0.1, t) } }); },
  // her hand on his forehead; she looks only at his face
  "10a"(t, x) { const h = x.t0 + 0.12, sat = x.word("L08", "Saturday."), ev = x.word("L08", "Every"), q = x.word("L08", "Mateo?"); return fore(t, { z: 1.15 + 0.07 * lin(x.t0, x.t1, t), at: [480, 960], to: [510, 985],
    a: { u: lerp(0.62, 1, ss(x.t0 - 0.1, h + 0.1, t)), talk: x.talk("L08", t), expr: { from: "tender", to: "worried", u: 0.5 * ss(ev - 0.25, sat, t) }, look: keys2(t, [[ev, [-1, 0.85]], [ev + 0.15, [-0.7, 1]], [sat + 0.3, [-0.7, 1]], [sat + 0.45, [-1, 0.85]]]), yaw: -52, pitch: 29 + 3 * ss(q - 0.2, q + 0.3, t), blink: pulse(sat + 0.32, 0.08, 0.14, t), tears: 0 },
    m: { expr: { from: "sick", to: "cold", u: keys(t, [[x.t0, 0.15], [q + 0.35, 0.15], [q + 0.75, 1], [sat + 0.3, 0.7]]) }, look: keys2(t, [[q, [0.1, 0.5]], [q + 0.25, [0.75, -0.4]], [sat, [0.75, -0.4]], [sat + 0.4, [0, 0.4]]]), blink: Math.max(keys(t, [[x.t0, 0.75], [q + 0.02, 0.75], [q + 0.24, 0], [sat + 0.1, 0], [sat + 0.6, 0.8]]), pulse(ev, 0.08, 0.14, t)) } }); },
  // the blanket slides off by itself, then nothing moves
  "10b"(t, x) { const c = x.cues.slip; return foot(t, { slip: 0.05 * ss(x.t0, c, t) + 0.95 * ss(c - 0.06, c + 0.42, t) ** 1.25, fall: t - (c + 0.3), z: 1.2 + 0.05 * lin(x.t0, x.t1, t), at: [540, 1020], to: [540, 1060], skirt: -34 * ss(x.t0 - 0.2, x.t0 + 0.5, t) }); },
  // the red ribbon round his left wrist: pulled tight on the cue, his hand laid down, stroked
  "10c"(t, x) { const c = x.cues.ribTie, e = x.LINE.L09.voEnd; const tie = keys(t, [[x.t0 - 0.05, 0.3], [c - 0.3, 0.46], [c + 0.03, 0.605], [c + 0.22, 0.63], [c + 0.62, 0.8], [c + 0.72, 0.85]]) + 0.15 * lin(c + 0.72, x.t1 + 0.12, t); return fore(t, { move: "tie", z: 1.3 + 0.07 * lin(x.t0, x.t1, t), at: [610, 1260], to: [560, lerp(1238, 1215, lin(x.t0, x.t1, t))],
    a: { tie, look: keys2(t, [[x.t0, [-0.5, 1]], [c + 0.12, [-0.5, 1]], [c + 0.26, [-1, 0.8]], [e + 0.1, [-1, 0.8]], [e + 0.3, [-0.5, 1]]]), yaw: keys(t, [[c + 0.14, -40], [c + 0.44, -54], [e + 0.14, -54], [e + 0.46, -42]]), expr: { from: "tender", to: "worried", u: 0.45 * ss(c + 0.1, c + 0.5, t) }, pitch: 28 + 5 * (1 - ss(c + 0.1, c + 0.45, t)) + 4 * ss(e + 0.14, e + 0.46, t), blink: pulse(e + 0.12, 0.08, 0.12, t) },
    m: { expr: { from: "sick", to: "cold", u: 0.85 * (1 - ss(e, e + 0.5, t)) }, talk: x.talk("L09", t), look: keys2(t, [[x.t0, [0.7, -0.4]], [e, [0.7, -0.4]], [e + 0.3, [0.1, 0.4]]]), blink: 0.85 * ss(e + 0.05, e + 0.5, t) } }); },
  // behind the bars she sits down and takes his hand
  "12b"(t, x) { return bars(t, { u: keys(t, [[x.t0 - 0.15, 0], [x.t0 + 0.55, 0.6], [x.t0 + 0.62, 0.6], [x.t0 + 1.2, 1]]), z: 1.12 + 0.09 * lin(x.t0, x.t1, t), at: [540, 1020], to: [540, 1030], mama: { look: keys2(t, [[x.t0 + 0.4, [0.6, 0.7]], [x.t0 + 0.55, [0.5, 0.9]], [x.t0 + 1.15, [0.5, 0.9]], [x.t0 + 1.3, [0.85, 0.35]]]), blink: pulse(x.t0 + 1.02, 0.08, 0.14, t) }, mateo: { expr: "sick", blink: keys(t, [[x.t0 + 0.9, 0.9], [x.t0 + 1.25, 0.2]]) } }); },
  // his hand in hers, it trembles
  "15b"(t, x) { return hold(t, { tremble: 0.35 + 0.65 * ss(x.t0 + 0.2, x.t0 + 0.5, t), shake: 0.12, stroke: 0.5 * lin(x.t0 - 0.2, x.t1, t), z: 1.5 + 0.05 * lin(x.t0, x.t1, t), at: [480, 1080], to: [500, 1050], sway: 3 * Math.sin(t * 9) }); },
  // THE CHANGE, in her hands. A piece on every crack, between them nothing
  "21"(t, x) { const g = x.cues.grow, ti = x.cues.tight, c = x.cues.close, step = (a, d, v) => v * (ss(a, a + d, t) + 0.05 * Math.sin(lin(a + d * 0.8, a + d + 0.14, t) * Math.PI));
    const u = clamp(step(g, 0.17, 0.22) + step(g + 0.27, 0.17, 0.15) + step(g + 0.62, 0.15, 0.11) + step(g + 0.83, 0.17, 0.07) + step(ti + 0.13, 0.32, 0.45)), tight = clamp(0.1 * ss(g, ti, t) + 0.9 * ss(ti, ti + 0.13, t)), still = 1 - ss(ti + 0.3, ti + 0.5, t);
    const wide = ss(g + 0.05, ti + 0.45, t); return hold(t, { u, tight, close: lin(c - 0.06, c + 0.7, t), tremble: (0.55 + 0.45 * ss(x.t0, g, t)) * still, shake: 0.12 + 0.25 * ss(g, ti, t) * still, flinch: 0.55 * pulse(g + 0.02, 0.07, 0.3, t) + 0.7 * pulse(ti + 0.24, 0.07, 0.34, t), stroke: 0.5 + 0.35 * lin(x.t0, g, t), slide: ss(g + 0.2, ti, t),
      z: lerp(1.5, 1.14, wide) + 0.2 * ss(ti + 0.4, x.t1 + 0.3, t), at: [lerp(480, 600, wide), 1080], to: [lerp(500, 560, wide), lerp(1050, 1000, wide)], sway: 16 * pulse(ti, 0.08, 0.4, t) }); },
  // she doesn't scream; she looks away, out through the bars. Behind her something comes up under the blanket
  "22a"(t, x) { const b = x.t0 + 0.24; return looks(t, { rise: 0.04 + 0.22 * ss(x.t0 + 0.26, x.t0 + 0.44, t) + 0.16 * ss(x.t0 + 0.68, x.t0 + 0.88, t), z: 1.02 + 0.035 * lin(x.t0, x.t1, t), at: [500, 980], to: [500, 990],
    mama: { expr: { from: "see", to: "out", u: ss(b, b + 0.35, t) }, look: keys2(t, [[b, [-0.5, 0.75]], [b + 0.12, [0.95, -0.1]]]), yaw: keys(t, [[b + 0.08, 16], [b + 0.44, 47]]), pitch: keys(t, [[b + 0.08, 13], [b + 0.44, -3]]), dy: -8 * pulse(b + 0.18, 0.22, 0.4, t), drag: [-0.05 * pulse(b + 0.12, 0.2, 0.5, t), 0], blink: pulse(b + 0.02, 0.05, 0.07, t), hairBlow: 0, tears: 0.1 } }); },
  // she looks back down to the bed: her lips count without a sound. On the last one she shuts her eyes
  "22c"(t, x) { const a = x.t0 + 0.14, z = x.t1 - 0.16; return looks(t, { rise: 0.42 + 0.14 * ss(x.t0 + 0.5, x.t0 + 0.9, t), z: 1.09 + 0.06 * lin(x.t0, x.t1, t), at: [500, 980], to: [500, 990],
    mama: { ...(t > a ? { count: 7 * lin(a, z, t) } : { look: [lerp(0.9, -0.75, ss(x.t0, a, t)), lerp(-0.1, 0.62, ss(x.t0, a, t))] }), expr: "worried", yaw: keys(t, [[x.t0 + 0.02, 40], [x.t0 + 0.36, 8]]), pitch: keys(t, [[x.t0 + 0.02, -2], [x.t0 + 0.36, 13], [z - 0.1, 13], [x.t1 + 0.1, 18]]), drag: [0.05 * pulse(x.t0 + 0.1, 0.2, 0.5, t), 0], ...(t > z - 0.22 ? { tears: 0.95 * lin(z - 0.22, x.t1, t) } : {}) } }); },
  // THE COUNT. A bed on every number, its light goes up; "seven" is Mateo. A second of nothing: even the breath of the room stops. Then his eyes
  "28b"(t, x) { const c = x.cues.beds, s7 = c[5], e = x.cues.eyes, sl = t < x.t0 + 0.001 ? 0 : out3(x.t0 - 0.04, c[0] + 0.02, t), u = t < c[0] + 0.02 ? lerp(1 - 940 / V.GLIDE.step, 1, sl) : beds(t, c.map((q, i) => [q + 0.02, i + 1]), 0.44, 0.12);
    const lit = {}; c.forEach((q, i) => { lit[i + 1] = ss(q - 0.03, q + 0.14, t) * (i < 5 ? lerp(1, 0.35, ss(c[i + 1] - 0.2, c[i + 1] + 0.1, t)) : 1); });
    const T = t < s7 ? t : s7 + 0.12 * (1 - Math.exp(-(t - s7) / 0.12));      // the room stands still from "seven" on
    const z = lerp(1, 1.04, lin(x.t0, c[4], t)) * Math.exp(0.24 * ss(c[4] + 0.2, s7 + 0.12, t) + 0.68 * lin(s7 - 0.1, x.t1, t) ** 1.1), w = ss(c[4] + 0.1, s7 + 0.9, t);
    return glide(T, { x: BP.bedPan(u), lit, ribbon: true, eyes: ss(e, e + 0.17, t), turn: ss(e + 0.42, e + 1.05, t), dark: ss(s7 + 0.42, e - 0.12, t), z, at: [lerp(540, 554, w), lerp(900, 960, w)], to: [540, lerp(900, 880, w)], rot: 0.6 * (1 - ss(c[4], s7, t)) * Math.cos(lin(x.t0, s7, t) * Math.PI) }); },
};
export const shotIds = Object.keys(P);
export function draw(id, t, x) { const f = P[id]; if (!f) throw new Error(`lb scene c: no shot "${id}" (have ${shotIds.join(", ")})`); return f(t, x); }
void G; void lampL;
