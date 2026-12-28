// Red or blue? (Aka Manto): THE FILM, shots 14-29 (the cloak closes, she learns the rule, the gate, the coat, the lamp). Composer SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, cloak, people, light).  x = the kit of CLIP/board.mjs (header there). The board adds mood, grade, vignette, grain, captions.
//   One function per framing takes a plain STATE object: closeFrame (14A) tentFrame (14B-18) roomFrame (19) yardFrame (20) gateFrame (21 23) edgeFrame (22) streetFrame (24) lampFrame (25 26 28 29) nearFrame (27).
//   Rain on faces, 20-24: beads: 1 on the person (never tear, wetFace, rainEyes) + offFace(R.front, heads). His keys hang on SCREEN LEFT in 21 23 24 28 29 (KEYS28 = where they lie).
//   stateOf(shot, t, x) types the motion of SHOT-SPEC.md into keyed states. frame(state) draws them: FRAMES[state.f](state).
//   Kiyo: st.kid = PP.person options; st.coat = coatOn options (she wears it), hold: "edges" | "collar" = both hands on it with bent sleeves; st.breath = { t, dir, every, a, suck }.
//   Helpers: tk(t, [[time, value], ...]) eased track | seg(t, a, b) eased 0..1 | ex(t, [[time, expr, dur?], ...]) expression changes.
// All times are seconds inside the shot; word times come from x.word / x.voEnd (minus x.t0). Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as AM from "./legend-am-look.mjs";
import * as AP from "./legend-am-plan.mjs";
import * as AR from "./legend-am-props.mjs";
import * as RO from "./legend-am-room.mjs";
import * as OU from "./legend-am-out.mjs";
import * as PP from "./legend-am-people.mjs";
import * as RC from "./folklore/cast/red-cloak.mjs";
import { coatHeld, coatEdge, coatOn } from "./folklore/cast/red-cloak-coat.mjs";
const { M, E, clamp, lerp } = AM, V = AP.VIEWS, r1 = (v) => Math.round(v * 10) / 10;
export const HAS = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];

// ---------------------------------------------------------------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }

// ---------------------------------------------------------------- shared
const push = (s, body) => `<g transform="${AP.push(s.z ?? 1, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`;
const kid = (o) => PP.person("kiyo", o), sv = (q) => (typeof q === "string" ? q : q?.svg ?? "");
const cloud = (p, k, b) => (!b || b.a === 0 ? "" : RC.breath({ x: p.at.mouth[0] + (b.dir?.[0] ?? 1) * 0.16 * k, y: p.at.mouth[1] + 0.05 * k, k, dir: [1, 0.05], ...b }));   // starts beside the mouth: the cloud never lies on her eyes
// the rain in front of everybody leaves the faces free: a streak over an eye reads as a tear. list = [[x, y, k], ...] head centres
const offFace = (svg, list) => { if (!svg) return ""; const id = AM.uid("of"), n = (v) => Math.round(v); return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-600-600H1700V2600H-600Z${list.map(([x, y, k]) => { const a = 0.4 * k, b = 0.5 * k; return `M${n(x - a)} ${n(y + 0.08 * k)}a${n(a)} ${n(b)} 0 1 0 ${n(2 * a)} 0a${n(a)} ${n(b)} 0 1 0 ${n(-2 * a)} 0Z`; }).join("")}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const hd = (o) => [o.x, o.y, o.k];
// a person (and what she wears) in the colours of another light, then back to the shot's own
const inMood = (x, a, b, u, fn) => { AM.mood(a, b, u); const s = fn(); AM.mood(x.mood, x.moodB, x.moodU); lift(LIFT(x)); return s; };
// the night has to read on a phone: every colour of the mood goes up a curve (dark ones most), ink and the black coat stay, the red and blue of the cloak hardly move: lighter, no veil
const LIFT = (x) => (x.shot === 14 && x.framing === "A" ? 0.65 : x.shot >= 20 && x.shot <= 24 ? 0.74 : 1), HEX = /^#[0-9a-f]{6}$/i;
function lift(g) { if (g === 1) return; for (const k of Object.keys(M)) if (k !== "ink" && k !== "vig" && !k.startsWith("coat") && typeof M[k] === "string" && HEX.test(M[k])) M[k] = "#" + [1, 3, 5].map((i) => Math.round(255 * (parseInt(M[k].slice(i, i + 2), 16) / 255) ** (/^(red|blue)/.test(k) ? 0.4 + 0.6 * g + 0.1 : g)).toString(16).padStart(2, "0")).join(""); }
// the hands lie on the cuffs: only what is past the cuff of the bent sleeve is drawn
function outOf(svg, arms, k) { const id = AM.uid("oc"), q = Object.values(arms).map(({ el, wr, end }) => { const d = [wr[0] - el[0], wr[1] - el[1]], l = Math.hypot(...d) || 1, F = [d[0] / l, d[1] / l], c = [el[0] + d[0] * (end ?? 0.98) + F[0] * 0.05 * k, el[1] + d[1] * (end ?? 0.98) + F[1] * 0.05 * k]; return "M" + [[0, -0.42], [1.2, -0.42], [1.2, 0.42], [0, 0.42]].map(([a, b]) => `${r1(c[0] + (F[0] * a - F[1] * b) * k)} ${r1(c[1] + (F[1] * a + F[0] * b) * k)}`).join("L") + "Z"; }).join(""); return `<clipPath id="${id}"><path d="${q}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; }
// her with the coat on. hold "edges": both fists on the front edges, "collar": both at the collar. arms: a hand's own targets { L, R } go along with it
function dressed(st, x) {
  const k = st.kid.k, t = st.t, p0 = PP.person("kiyo", { coat: true, t, ...st.kid, hands: undefined }), C0 = st.hold ? coatOn({ at: p0.at, k, t, ...st.coat, light: st.coat?.light > 0.5 ? 1 : 0 }) : null;
  let p = p0, arms;
  if (st.hold) { const H = st.hold(C0.at, p0.at), n = (S) => (H[S] ? { ...H[S] } : undefined), hands = Object.fromEntries(["L", "R"].map((S) => [S, n(S)]).filter((q) => q[1]));
    PP.resetIds(); p = PP.person("kiyo", { coat: true, t, ...st.kid, hands }); arms = Object.fromEntries(Object.keys(hands).map((S) => [S, { sh: p.at["shoulder" + S], el: p.at["elbow" + S], wr: p.at["wrist" + S], end: hands[S].end }])); }
  const C = coatOn({ at: p.at, k, t, ...st.coat, arms }); return { svg: C.back + p.back + p.body + p.head + C.front + (st.over?.(C, p) ?? "") + (st.handsOver ? C.arms + outOf(p.hands, arms, k) : p.hands + C.arms) + cloud(p, k, st.breath), p, C };
}

// ================================================================ framings
const FRAMES = {
  // 14A: ROOM, from outside
  close(st) { const R = RO.room("ROOM", { t: st.t, soft: 0, fills: ["red", "ice", "ice"], ...st.set }), C = RC.cloak("close", { t: st.t, x: 540, y: 1050, k: 170, u: st.u, clink: st.clink }), p = kid({ t: st.t, ...st.kid }); return push(st, R.back + R.partition + C.back + p.svg + cloud(p, st.kid.k, st.breath) + C.front + R.front + R.light); },
  // 14B-18: inside him
  tent(st) { const q = st.kid, C = RC.cloak("tent", { t: st.t, her: [q.x, q.y, q.k], ...st.cloak }), p = kid({ t: st.t, ...q, hands: typeof st.hands === "function" ? st.hands(C.at) : st.hands }); return push(st, C.back + p.svg + cloud(p, q.k, st.breath) + C.front); },
  // 19: ROOM, the bulb jumps to full
  room(st) { const R = RO.room("ROOM", { t: st.t, door: 1, trail: 1, fills: ["red", "ice", "ice"], ...st.set }), p = kid({ t: st.t, light: { from: R.at.bulb, col: E.bulbL, a: 0.3 }, ...st.kid }); return push(st, R.back + R.partition + p.svg + cloud(p, st.kid.k, st.breath) + R.front + R.light); },
  yard(st) { const R = OU.out("YARD", { t: st.t, trail: 1, ...st.set }), p = kid({ t: st.t, ...st.kid }); return push(st, R.back + p.svg + cloud(p, st.kid.k, st.breath) + offFace(R.front, [hd(st.kid)]) + R.light); },
  // 21, 23A: he behind the held coat, she in front of both. st.man, st.held { hands, h, sway }, st.keys
  gate(st, x) {
    const R = OU.out("GATE", { t: st.t, ...st.set }); let mid = "";
    if (st.man) { const m = PP.person("man", { t: st.t, ...st.man }), H = st.held ? coatHeld({ t: st.t, ...st.held }) : null, ks = st.keys ? inMood(x, "lamp", "lamp", 0, () => sv(AR.keys({ x: m.at["hand" + st.keys.hand][0] + (st.keys.dx ?? 0), y: m.at["hand" + st.keys.hand][1] + (st.keys.dy ?? 0), k: st.keys.k ?? 0.7, swing: st.keys.swing ?? 0, t: st.t }))) : ""; mid += m.back + m.body + m.head + (st.heldHers ? (st.letGo ? m.hands + ks : "") : (H?.front ?? "") + m.hands + ks); if (st.heldHers) { const p = kid({ t: st.t, ...st.kid, ...(typeof st.kid.hands === "function" ? { hands: st.kid.hands(H.at) } : {}) }); mid += p.back + p.body + p.head + H.front + (st.letGo ? "" : m.hands + ks) + p.hands + cloud(p, st.kid.k, st.breath); } }
    if (st.kid && !st.heldHers) { if (st.coat) mid += dressed(st, x).svg; else { const p = kid({ t: st.t, ...st.kid }); mid += p.svg + cloud(p, st.kid.k, st.breath); } }
    return push(st, R.back + mid + offFace(R.front, [...(st.man ? [hd(st.man)] : []), ...(st.kid && Math.abs(st.kid.yaw ?? 0) < 90 ? [hd(st.kid)] : [])]) + R.light);
  },
  edge(st) { const R = OU.out("EDGE", { t: st.t, ...st.set }), C = coatEdge({ t: st.t, ...st.coat }), p = kid({ t: st.t, legs: false, ...st.kid, hands: st.hand(C.at.tip) }); return push(st, R.back + p.back + p.body + p.head + C.svg + p.hands + cloud(p, st.kid.k, st.breath) + offFace(R.front, [hd(st.kid)]) + R.light); },   // her own right arm goes round the edge: sleeve and hand lie on the coat
  street(st, x) { const R = OU.out("STREET", { t: st.t, ...st.set }), mp = st.man ? PP.person("man", { t: st.t, ...st.man }) : null, m = mp ? mp.svg + inMood(x, "lamp", "lamp", 0, () => sv(AR.keys({ x: mp.at.handL[0], y: mp.at.handL[1] + 8, k: 0.0034 * st.man.k, swing: 3 * Math.sin(st.t * 2.1), t: st.t }))) : ""; return push(st, R.back + m + dressed(st, x).svg + offFace(R.front, [hd(st.kid), hd(st.man)]) + R.light); },
  lamp(st, x) {
    const R = OU.out("LAMP", { t: st.t, lamp: 1, ...st.set }), light = { from: R.at.lamp, col: E.lampG, a: 0.35 }; st.kid = { light, ...st.kid }; let man = "";
    if (st.empty) { const e = PP.emptyMan({ t: st.t, light, ...st.empty }); man = e.svg + (st.keys ? st.keys(e.at) : ""); }
    const her = () => dressed(st, x).svg; return push(st, R.back + man + (st.dark ? inMood(x, "rain", "lamp", 1 - st.dark, her) : her()) + R.front + R.light);
  },
  near(st, x) { const R = OU.out("LAMPNEAR", { t: st.t, lamp: 1, ...st.set }); st.kid = { light: { from: R.at.lamp, col: E.lampG, a: 0.35 }, ...st.kid }; return push(st, R.back + dressed(st, x).svg + R.front + R.light); },
};

// ================================================================ the motion, shot by shot (s = seconds inside the shot)
const chest = (x, y, k, a = 1) => ({ L: { at: [x - 0.13 * k, y + 1.12 * k], pose: "fist", aim: [0.55, -1], z: 0.6 }, R: { at: [x + 0.15 * k, y + 1.2 * k], pose: "fist", aim: [-0.55, -1], z: 0.55 } });
// the man's two grips while he holds the coat out (21, 23A) and after it is gone (23A, 24)
const GRIP = [[498, 1100], [872, 1100]], MAN = { x: V.GATE.people.man[0], y: V.GATE.people.man[1], k: V.GATE.people.man[2] };
const offerHands = (a, b, pose = "grip", o = {}) => ({ L: { at: a, z: 0.85, pose, aim: [-0.25, -1], ...o }, R: { at: b, z: 0.85, pose, aim: [0.25, -1], ...o } });
const EMPTY = { x: 846, y: 712, k: 164 }, KEYS28 = [764, 1700];   // 28, 29: he stands at her side, his keys end up on the stones between them
const cuffL = (u, o) => {   // where the left cuff (the hand of 21 and 23) of the emptying shirt is (same curves as PP.emptyMan): his keys hang there
  const fall = (a, b) => { const q = clamp((u - a) / (b - a)); return q * q * (1.6 - 0.6 * q); }, F1 = fall(0.05, 0.52), F2 = fall(0.22, 0.8), g = 6.056, waist = lerp(2.72, g - 0.3, F1), sh = waist - 1.68 * lerp(1, 0.26, F2); return [Math.max(o.x - lerp(0.58, 1.42, F2) * o.k, KEYS28[0] - 18), o.y + lerp(sh + 2.2, g - 0.1, F2) * o.k];
};

function stateOf(shot, t, x) {
  const s = x.s, d = x.d, w = (id, n) => x.word(id, n) - x.t0, ve = (id) => x.voEnd(id) - x.t0, u = s / d;
  switch (shot) {
    case 14: {
      if (x.framing === "A") {   // round her, slowly, tight. She pulls in, looks up along it
        const e = tk(s, [[0, 0.036], [0.35, 0.17], [1.5, 0.9], [2.87, 1]]) - 0.02 * seg(s, 1.3, 1.9) * (0.5 + 0.5 * Math.sin(s * 5.2)), c = 1 - (1 - clamp(e)) ** (1 / 1.8);   // e = how far the slit is shut: it still closes, and the hem breathes, to the last frame
        return { f: "close", t, u: c, clink: x.clink ?? undefined, z: lerp(1.02, 1.13, ease(u * 1.6)), at: [540, 980],
          kid: { x: 540, y: 1050 + 14 * seg(s, 0.3, 1.6), k: 170, pose: "seat", yaw: 14, headYaw: tk(s, [[0, 10], [0.4, -30], [0.9, 26], [1.5, 0]]), pitch: -12, expr: ex(s, [[0, "puzzled"], [0.15, "afraid"]]), look: tk(s, [[0, [0, -0.4]], [0.4, [-0.8, -0.5]], [0.9, [0.8, -0.5]], [1.5, [0, -0.9]]]), shiver: 0.6 }, breath: { t: s + 0.35, dir: [1, 0.1] } };
      }
      const q = t - x.f0, one = x.word("L14", "one.") - x.f0;
      return { f: "tent", t, z: 1 + 0.07 * ease(q / 2.5), at: [540, 760], cloak: { tight: tk(q, [[0, 0], [2.3, 0.5]]), red: tk(q, [[0, 0.6], [one - 0.75, 0.7], [one, 2.4]]), light: 1, faces: [{ x: 250, y: 830, k: 360, scarf: true, roll: -4, yaw: 28, sink: 0.86, open: 0.2 }, { x: 836, y: 985, k: 360, scarf: true, roll: 5, yaw: -28, sink: 0.88, open: 0.2 }] },
        kid: { x: 540, y: 1120, k: 310, pose: "kneel", yaw: tk(q, [[0, -14], [0.55, -14], [1.0, 14], [1.45, 0]]), headYaw: tk(q, [[0, -44], [0.4, -44], [0.95, 40], [1.4, 4]]), pitch: tk(q, [[0.9, 0], [1.4, -14]]), expr: ex(q, [[0, "afraid"], [one, "realise"]]), look: tk(q, [[0, [-1, 0]], [0.4, [-1, 0]], [0.85, [1, -0.1]], [1.2, [-0.15, -1]], [one - 0.02, [-0.15, -1]], [one + 0.22, [0.75, -0.75]]]), shiver: 0.4 }, breath: { t: q - 0.55, dir: [1, 0.05] } };
    }
    case 15: {   // the first presses out of the left wall, .8 s later the second out of the right one
      const f1 = w("L15", "other") - 0.5, f2 = f1 + 0.8, br = (a) => 0.55 + 0.45 * Math.sin((s - a) * 2.6 - 1.2);
      const face = (a, o) => ({ scarf: true, sink: lerp(1, 0.02, seg(s, a, a + 0.75)), open: clamp(seg(s, a + 0.35, a + 1.0) * (0.55 + 0.45 * br(a))), ...o }), K = { x: 540, y: 1330, k: 270 };
      return { f: "tent", t, z: 1.3, at: tk(s, [[0, [20, 830]], [f2 - 0.1, [60, 850]], [f2 + 0.75, [1000, 1010]], [d, [1060, 1030]]]), cloak: { tight: 0.5, faces: [face(f1, { x: 250, y: 830, k: 400, roll: -4, yaw: 28 }), face(f2, { x: 836, y: 985, k: 400, roll: 5, yaw: -28 })] },
        kid: { ...K, pose: "kneel", yaw: tk(s, [[f1, -6], [f2 + 0.1, -10], [f2 + 0.6, 12]]), headYaw: tk(s, [[f1 - 0.1, 6], [f1 + 0.25, -38], [f2 + 0.15, -38], [f2 + 0.55, 36]]), pitch: -8, look: tk(s, [[f1 - 0.1, [0.3, -0.5]], [f1 + 0.15, [-1, -0.7]], [f2 + 0.1, [-1, -0.7]], [f2 + 0.35, [1, -0.6]]]), expr: ex(s, [[0, "realise"], [f1 + 0.2, "afraid"], [f2 + 0.3, "horror"]]), shiver: 0.7 }, hands: chest(K.x, K.y, K.k), breath: { t: s - f2 - 0.35, dir: [1, 0.12] } };
    }
    case 16: {   // ankles, cloth, up on her feet; on "unless" it draws back
      const un = w("L16", "unless"), up = seg(s, 0.62, un - 0.05), K = { x: 540, y: lerp(1300, 990, up), k: 385 };
      return { f: "tent", t, z: 1.02 + 0.05 * u, at: [540, 980], cloak: { tight: tk(s, [[0, 0.94], [0.4, 1], [un, 1], [un + 0.32, 0.42], [un + 0.6, 0.5]]), faces: [{ x: 230, y: 700, k: 330, scarf: true, roll: -4, yaw: 28, sink: tk(s, [[0, 0.25], [un, 0.3], [un + 0.4, 0.8]]), open: 0.4 }, { x: 850, y: 800, k: 330, scarf: true, roll: 5, yaw: -28, sink: tk(s, [[0, 0.25], [un, 0.3], [un + 0.4, 0.8]]), open: 0.4 }] },
        kid: { ...K, pose: "getUp", u: up, yaw: tk(s, [[0, 10], [0.5, -12], [1.6, 6]]), headYaw: tk(s, [[0, 8], [0.25, 8], [0.55, -30], [1.0, -30], [1.5, 6]]), pitch: tk(s, [[0, 24], [0.25, 24], [0.55, 4], [1.4, -7]]), look: tk(s, [[0, [0.1, 1]], [0.25, [0.1, 1]], [0.45, [-1, 0.45]], [1.05, [-1, 0.3]], [1.4, [0.1, -0.6]]]), expr: ex(s, [[0, "puzzled"], [0.4, "realise"], [1.2, "resolve", 0.3]]), talk: x.talk("L16", t), blink: Math.sin(Math.PI * lin(s, 2.95, 3.15)) }, breath: { t: s - 0.75, dir: [1, 0.08] } };
    }
    case 17: case 18: {   // one picture: he offers, she nearly does it; then her fist
      const is17 = shot === 17, stop = is17 ? 9 : ve("L18"), q = Math.min(s, stop), T = is17 ? t : Math.min(t, x.t0 + stop), g = is17 ? seg(s, 0.95, d) : 1, off = is17 ? seg(s, 0.4, 1.7) : 1 - seg(q, 0, 0.35), K = { x: 510, y: 1100, k: 310 }, z = is17 ? 1 + 0.06 * u : 1.06 + 0.05 * (seg(q, 0.25, stop));
      const m = { x: is17 ? 548 : 548, y: is17 ? tk(s, [[0, 100], [0.75, 575], [d, 590]]) : 590 - 12 * seg(q, 0.3, stop), k: 330, yaw: 8, pitch: 18, roll: is17 ? tk(s, [[0, 5], [0.8, 12]]) : 12, shade: is17 ? lerp(0.6, 0.35, off) : lerp(0.35, 0.65, seg(q, 0, 0.35)), talk: is17 ? x.talk("L17", t) : 0 };
      const fist = is17 ? 0 : seg(q, 0.05, 0.32), R = (e) => ({ at: mixV([660 + 232 * g, 1760 - 445 * g], [742, 1372], fist), z: 0.3 + 0.35 * g, ...(is17 ? { pose: "relax", to: "spread", u: seg(s, 1.5, d), aim: [0.15 + 0.5 * Math.sin(Math.PI * Math.min(1, g * 1.2) * 0.75), 1 - 1.75 * g] } : { pose: "spread", to: "fist", u: seg(q, 0, 0.25), aim: mixV([0.57, -0.75], [0.15, -1], fist) }) });
      return { f: "tent", t: T, z, at: [540, 900], cloak: { tight: is17 ? 0.4 : 0.35, offer: off, mask: m, faces: [{ x: 215, y: 830, k: 300, scarf: true, roll: -4, yaw: 28, sink: 0.5 + 0.35 * off, open: 0.4 }, { x: 872, y: 985, k: 300, scarf: true, roll: 5, yaw: -28, sink: 0.5 + 0.35 * off, open: 0.4 }] },
        kid: { ...K, yaw: 14, headYaw: is17 ? tk(s, [[0, 0], [1.1, 4], [1.7, 22]]) : tk(q, [[0, 22], [0.3, 4]]), pitch: is17 ? tk(s, [[0, -10], [1.1, -10], [1.7, 5]]) : tk(q, [[0, 5], [0.3, -11]]), look: is17 ? tk(s, [[0, [0, -1]], [1.05, [0, -1]], [1.5, [0.8, 0.55]]]) : tk(q, [[0, [0.8, 0.55]], [0.2, [0.05, -1]]]), expr: is17 ? ex(s, [[0, "wary"], [1.0, "tempted", 0.5]]) : ex(q, [[-1, "tempted"], [0.04, "resolve", 0.22]]), talk: is17 ? 0 : x.talk("L18", t), shiver: is17 ? 0.5 * (1 - off) : 0, blink: 0 }, hands: () => ({ R: R() }), breath: { t: is17 ? s + 0.1 : q + 1.4, dir: [-1, 0.05], every: 1.8 } };
    }
    case 19: {   // gone. She stands up, looks only at the light, steps over the trail
      // she sees the trail, turns round and goes after it: depth in metres on the floor of RO "ROOM" (y = 640 + 1.57 px per metre), her feet beside the trail
      const go = 0.92 * Math.max(0, s - 0.66) * seg(s, 0.5, 1.0), S = 1 / (1 / 702 + go / 900), k = 0.2536 * S, on = [[1742, 716], [1560, 706], [1430, 664], [1320, 612], [1220, 556], [1120, 505]], fy = 640 + 1.57 * S, i = Math.min(4, Math.max(0, on.findIndex((q) => fy >= q[0]) - 1)), fx = lerp(on[i][1], on[i + 1][1], clamp((on[i][0] - fy) / (on[i][0] - on[i + 1][0]))), turn = tk(s, [[0.5, -14], [0.98, -166]]);
      return { f: "room", t, z: 1.02 + 0.2 * ease(lin(s, 0.5, d + 0.2)), at: tk(s, [[0.4, [560, 1500]], [d, [430, 1040]]]), set: { bulb: 1, swing: 14 * Math.exp(-1.1 * s) * Math.cos(5 * s) },
        kid: { x: fx, y: fy - 4.7 * k + 55 * (1 - seg(s, 0, 0.5)), k, ...(s < 0.5 ? { pose: "getUp", u: 0.55 + 0.45 * seg(s, 0, 0.5) } : { pose: "walk", step: 0.12 + go / 0.7, stride: lerp(0.1, 1.2, seg(s, 0.5, 0.95)) }), yaw: turn, headYaw: tk(s, [[0, -12], [0.3, -38], [0.44, -38], [0.86, -160]]), pitch: tk(s, [[0, 6], [0.3, 15], [0.6, 12], [1.0, 2]]), look: tk(s, [[0, [0, 0.3]], [0.18, [-0.8, 0.7]]]), expr: ex(s, [[0, "puzzled"], [0.2, "realise", 0.18]]) }, breath: { t: s + 0.1, dir: [-1, -0.1], a: 1 - seg(s, 0.42, 0.62) } };
    }
    case 20: return { f: "yard", t, z: 1.05, at: [540, 960], dx: 6 * Math.sin(s * 5.2), dy: tk(s, [[0, 30], [0.3, 30], [1.9, -58]]) + 5 * Math.sin(s * 20.7), set: { go: 1850 * s + 400 },
      kid: { x: 480 + 30 * u, y: 815, k: lerp(222, 246, u), pose: "run", step: s * 1.65, yaw: 10, headYaw: tk(s, [[0.4, 4], [0.9, -16], [1.6, 10]]), pitch: -6, expr: "relief", look: [0, -0.3], beads: 1, roll: 3 * Math.sin(s * 5.2) }, breath: { t: s * 1.15 + 0.3, dir: [1, -0.05], every: 1.15 } };
    case 21: {   // locks up; the lantern dies; the coat; his open eyes
      const o1 = w("L20", "Here,"), a = seg(s, 0.9, 1.45), b = seg(s, 1.3, o1 + 0.25), px = seg(s, ve("L20") - 0.05, d - 0.05), turn = seg(s, x.keys[0] - x.t0 - 0.12, x.keys[0] - x.t0 + 0.16), K = V.GATE.people.kiyo;
      const Lh = mixV(mixV([560, 1108], [600, 1300], a), GRIP[0], b), Rh = mixV([884, 1220], GRIP[1], b), near = mixV([806, 1226], Lh, seg(s, 1.25, 1.42));
      const hl = [lerp(806, Lh[0], b), lerp(1226, Lh[1], b)];
      return { f: "gate", t, z: lerp(1 + 0.03 * u, 1.72, px), at: mixV([540, 960], [735, 800], px), dx: -190 * px, dy: 20 * px, set: { lantern: 1 - seg(s, 1.18, 1.45) },
        man: { x: lerp(752, MAN.x, b), y: MAN.y, k: MAN.k, yaw: tk(s, [[0, -46], [0.8, -46], [1.35, -8]]), headYaw: tk(s, [[0, -58], [0.75, -58], [1.2, -26], [ve("L20"), -24], [d - 0.3, 0]]), pitch: tk(s, [[0, 12], [0.7, 12], [1.2, 3]]), roll: tk(s, [[1.2, 0], [1.8, 4], [ve("L20"), 4], [d - 0.3, 0]]), look: tk(s, [[0, [-0.6, 0.8]], [0.7, [-0.6, 0.8]], [1.1, [-0.7, 0.3]], [ve("L20"), [-0.7, 0.3]], [d - 0.4, [0, 0]]]), expr: ex(s, [[0, "kind"], [x.at("L20") - x.t0, "kindTalk"], [ve("L20") + 0.05, "still", 0.25]]), talk: x.talk("L20", t), beads: seg(s, 0.1, 0.9) * (1 - seg(s, ve("L20") + 0.1, ve("L20") + 0.3)), rainEyes: seg(s, ve("L20") + 0.15, ve("L20") + 0.5), light: { from: [884, 1170], col: E.lampG, a: 0.5 * (1 - seg(s, 1.18, 1.45)) },
          hands: { L: { at: Lh, z: lerp(0.5, 0.85, a), pose: "grip", aim: [lerp(-0.9, -0.25, a), lerp(lerp(0.1, -0.45, turn), -1, a)] }, R: { at: Rh, z: 0.85, pose: "fist", to: "grip", u: b, aim: [lerp(-1, 0.25, b), lerp(-0.1, -1, b)] } } },
        held: { hands: [mixV([Rh[0] - 122, Rh[1] + 4], Lh, b), Rh], h: lerp(720, 900, b), sway: -0.05 * Math.sin(b * Math.PI) }, keys: { hand: "L", k: 1, dy: 10, swing: 26 * turn * (1 - seg(s, 0.6, 1.0)) + 7 * Math.sin(s * 5) * Math.exp(-Math.max(0, s - 1.6)) },
        kid: { x: K[0] - 108, y: K[1] + 6 * Math.sin(s * 1.3), k: K[2], yaw: 142, headYaw: 128, pitch: -6, expr: "wary", shiver: 0.9, bow: 5 }, breath: { t: s + 0.4, dir: [0.3, -1], a: 0.75 } };
    }
    case 22: {   // she looks inside. Black.
      const bl = w("L21", "Black."), lift = seg(s, 0.55, 1.6), c = seg(s, 0.05, 0.6);
      return { f: "edge", t, z: lerp(1.0, 1.24, seg(s, 0.9, bl + 0.4)), at: [600, 1040], coat: { x: 560, k: 400, y: 1150, lift, tip: [800, 1180] }, hand: (tip) => ({ L: { at: mixV([420, 1420], [tip[0] + 6, tip[1] + 4], c), z: lerp(0.5, 0.72, c), pose: "fist", thumb: false, whole: true, aim: mixV([0.5, -0.35], [1, -0.12], c), swing: 6 }, R: { at: [430, 1640], z: -0.45 } }),
        kid: { x: 335, y: 850, k: 390, yaw: 22, headYaw: tk(s, [[0, 14], [0.9, 26]]), pitch: tk(s, [[0, 6], [bl + 0.1, 10], [bl + 0.6, 0]]), lean: 3 * seg(s, 0.8, 1.7), look: tk(s, [[0, [0.7, 0.4]], [1.0, [0.95, 0.75]], [bl + 0.35, [0.95, 0.75]], [bl + 0.7, [0.6, 0.1]]]), expr: ex(s, [[0, "wary"], [bl + 0.35, "calm", 0.4]]), beads: 1, shiver: 0.35, blink: s > bl + 0.42 && s < bl + 0.62 ? Math.sin(Math.PI * (s - bl - 0.42) / 0.2) : 0 }, breath: { t: s < bl + 0.3 ? s * 0.62 + 0.3 : 4 + s - bl - 0.25, dir: [1, -0.12], a: s < bl + 0.3 ? 0.7 * (1 - seg(s, bl - 0.1, bl + 0.25)) : 1.25, every: 4 } };
    }
    case 23: {
      if (x.framing === "A") {   // she takes it out of his hands
        // both her hands go to the collar and close over its edge; he lets go (.36), his arms sink to his sides; she pulls it to her chest
        const c = seg(s, -0.2, 0.3), go = seg(s, 0.36, 0.9), rel = seg(s, 0.36, 0.76), K = { x: 306, y: 1050, k: 285 }, a = mixV(GRIP[0], [206, 1362], go), b = mixV(GRIP[1], [470, 1372], go), kc = (b[0] - a[0]) / 1.24, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
        const sink = (i, sg) => ({ at: mixV(GRIP[i], [MAN.x + sg * 0.66 * MAN.k, MAN.y + 3.1 * MAN.k], rel), z: lerp(0.85, 0.12, rel), pose: "grip", to: "relax", u: seg(rel, 0, 0.5), aim: [sg * (0.25 - 0.2 * rel), -Math.cos(Math.PI * rel), 0.12 + 0.9 * Math.sin(Math.PI * rel)] });
        const collar = (from, u0, v0, u1, v1, aim0, aim1) => ({ at: mixV(from, [cx + lerp(u0, u1, go) * kc, cy + lerp(v0, v1, go) * kc], c), z: lerp(0.6, 0.78, c), pose: "fist", thumb: false, whole: true, aim: mixV(aim0, aim1, go), swing: 14 });
        return { f: "gate", t, z: 1.03 + 0.03 * u, at: [540, 960], heldHers: true, letGo: s > 0.36, man: { ...MAN, headYaw: -26, roll: 4, look: [-0.7, 0.4], expr: "still", beads: 1, hands: { L: sink(0, -1), R: sink(1, 1) } }, keys: { hand: "L", k: 1, dy: 10, swing: 14 * Math.sin((s - 0.4) * 7) * Math.exp(-Math.max(0, s - 0.4) * 3) * seg(s, 0.3, 0.45) }, held: { hands: [a, b], h: lerp(900, 700, go), sway: 0.16 * Math.sin(Math.PI * go) },
          kid: { ...K, yaw: lerp(34, 14, go), headYaw: 36, pitch: -5, look: [0.8, -0.5], expr: "thankful", talk: x.talk("L22", t), beads: 1, hands: () => ({ L: collar([430, 1235], -0.42, -0.1, -0.34, -0.08, [0.85, -0.5], [0.5, -0.85]), R: collar([545, 1215], -0.02, -0.26, 0.34, -0.06, [0.8, -0.55], [-0.35, -0.95]) }) }, breath: { t: s + 0.3, dir: [1, -0.2], a: 0.6 } };
      }
      const q = t - x.f0, pull = seg(q, 0.15, 0.75), K = { x: 520, y: 850 + 10 * pull, k: 400 };
      return { f: "gate", t, z: 1.02 + 0.05 * ease(q / 1.8), at: [540, 900], kid: { ...K, roll: -4 * pull, pitch: 5 * pull, expr: ex(q, [[0, "thankful"], [0.55, "blissful", 0.45]]), look: [0, 0.5], beads: 1, blink: 0 }, handsOver: true, coat: { sway: 0.1 * Math.cos(q * 4) * Math.exp(-q * 2) }, hold: (C) => { const c = [C.collar[0], C.collar[1] + 0.52 * K.k]; return { L: { at: [c[0] - lerp(0.27, 0.19, pull) * K.k, c[1] - lerp(0.12, 0.24, pull) * K.k], z: 0.72, swing: lerp(16, 28, pull), pose: "fist", thumb: false, aim: [0.45, -1], end: 0.72 }, R: { at: [c[0] + lerp(0.29, 0.21, pull) * K.k, c[1] - lerp(0.09, 0.2, pull) * K.k], z: 0.76, swing: lerp(16, 28, pull), pose: "fist", thumb: false, aim: [-0.45, -1], end: 0.72 } }; }, breath: { t: q * 0.9 + 0.1, dir: [1, -0.05], every: 3 } };
    }
    case 24: {   // she walks, he is simply there
      const nr = seg(s, w("L23", "that") - 0.1, d), mk = lerp(232, 268, nr), mp = [lerp(772, 768, nr), lerp(655, 640, nr)];
      return { f: "street", t, z: 1.02 + 0.03 * u, at: [560, 760], set: { go: 1000 * s }, man: { x: mp[0], y: mp[1], k: mk, expr: "still", porcelain: seg(s, w("L23", "warm.") - 0.15, w("L23", "warm.") + 0.55), idle: 0, beads: 1, look: [-0.5, 0.4], pitch: 4, pose: "stand" },   // no step: he glides behind her
        kid: { x: 440 + 7 * Math.sin(s * 5.6), y: 860 + 6 * Math.cos(s * 11.2), k: 290 + 10 * u, pose: "walk", step: s * 0.89, expr: "blissful", pitch: tk(s, [[0, 6], [1.2, -4], [d, 2]]), roll: tk(s, [[0, 3], [1.6, -5], [d, 2]]), beads: 1 }, coat: { sway: 0.05 * Math.sin(s * 5.6) }, breath: { t: s * 0.9 + 0.5, dir: [-1, -0.05] } };
    }
    case 25: {   // out of the dark into the edge of the light; it climbs
      const c = seg(s, 0, 0.95), l0 = w("L24", "every"), l1 = w("L24", "black.") + 0.6, ll = lin(s, l0, l1), L = 0.5 * ll + 0.5 * ease(ll);
      return { f: "lamp", t, z: 1 + 0.08 * ease(lin(s, 0.6, d)), at: [540, 900], set: { edge: 430 }, dark: 1 - seg(s, 0.35, 1.0), coat: { light: L, sway: 0.08 * (1 - c) * Math.sin(s * 6) + 0.05 * Math.sin((s - 0.9) * 5) * Math.exp(-Math.max(0, s - 0.9) * 2.5) * c },
        kid: { x: lerp(330, 550, c) + 6 * Math.sin(s * 6) * (1 - c), y: lerp(850, 830, c) + 5 * Math.cos(s * 12) * (1 - c), k: lerp(276, 300, c), pose: s < 0.95 ? "walk" : "stand", step: 0.9 * s, yaw: 22 * (1 - c), headYaw: 16 * (1 - c), expr: ex(s, [[0, "blissful"], [l1 - 0.3, "puzzled", 0.3], [l1 + 0.12, "realise", 0.25]]), pitch: tk(s, [[l1 - 0.35, -3], [l1 + 0.1, 17]]), look: [0, 1] }, breath: { t: s < l1 - 0.1 ? s : l1 - 0.1 + (s - l1 + 0.1) * 0.6, dir: [1, -0.05] } };
    }
    case 26: {   // she tears it open; it takes the edges out of her fingers
      const v = ve("L25"), op = tk(s, [[0.28, 0], [0.55, 1.04], [0.75, 1]]), cl = lin(s, v + 0.08, v + 1.18), slip = seg(s, v + 0.1, v + 0.42);
      return { f: "lamp", t, z: tk(s, [[0, 1.08], [0.35, 1.08], [0.6, 1.16], [d, 1.22]]), at: [540, 880], dx: s > 0.3 ? 9 * Math.sin(s * 40) * Math.exp(-(s - 0.3) * 6) : 0, coat: { light: 1, open: op, close: cl }, kid: { x: 550, y: 830, k: 300, pitch: tk(s, [[0, 17], [0.4, -4], [v + 0.1, -4], [v + 0.5, 15], [v + 1.0, 8], [v + 1.35, -8]]), roll: s > 0.5 && s < v ? 3 * Math.sin((s - 0.5) * 9) : 0, expr: ex(s, [[0, "realise"], [0.3, "shout", 0.15], [v + 0.15, "horror"]]), blink: 0, look: tk(s, [[0, [0, 1]], [0.35, [0, 0]], [v + 0.1, [0, 0]], [v + 0.35, [0, 1]], [v + 1.1, [0, 1]], [v + 1.35, [0, -0.4]]]), talk: x.talk("L25", t) },
        hold: (C, P) => { const reach_ = seg(s, 0, 0.26), h = (sg, e, col, sh) => ({ at: mixV(mixV([sh[0] + sg * 40, sh[1] + 520], [e[0] + sg * 8, e[1] - 40], reach_), [sh[0] + sg * 62, sh[1] + 540], seg(s, v + 0.1, v + 0.85)), z: 0.62, swing: 58, pose: "fist", to: "relax", u: slip, aim: mixV(mixV([sg * 0.1, 1], [-sg * 0.95, -0.25], reach_), [sg * 0.12, 1], seg(s, v + 0.12, v + 0.7)) }); return { L: h(-1, C.edgeL, C.collar, P.shoulderL), R: h(1, C.edgeR, C.collar, P.shoulderR) }; }, breath: { t: s < 0.3 ? 0.2 + s : s + 1.75, dir: [1, -0.02], a: 1 } };
    }
    case 27: {   // the last cloud, sucked into the collar; no new one
      const al = w("L26", "already"), su = lin(s, 1.0, 1.75);
      return { f: "near", t, z: 1 + 0.09 * ease(u), at: [540, 930], coat: { light: 1 }, kid: { x: 540, y: 900, k: 600, idle: 1 - seg(s, 1.7, 2.2), porcelain: 0.54 * seg(s, al - 0.05, al + 1.15), expr: ex(s, [[0, "horror"], [2.15, "fading", 0.7]]), look: tk(s, [[0, [0, -0.2]], [0.5, [0.5, 0.1]], [1.0, [0.55, 0.3]], [1.6, [0, 0.9]], [2.2, [0, 0.9]], [2.7, [0, 0]]]), talk: 0.55 * Math.sin(Math.PI * lin(s, 1.95, 2.35)) + 0.35 * seg(s, 2.3, 2.8), pitch: tk(s, [[1.1, 0], [1.6, 6], [2.6, 0]]), blink: 0 }, breath: { t: 0.16 + 0.95 * lin(s, 0, 0.9), dir: [1, 0.12], a: s > 1.76 ? 0 : 1.15, every: 3, suck: { to: [585, 1395], u: su } } };
    }
    case 28: {   // he folds up, nobody in it; the coat stands up
      const kf = x.keys[0] - x.t0, u0 = tk(s, [[0.2, 0], [0.75, 0.12], [2.05, 0.78], [2.75, 1]]), e = { ...EMPTY, u: clamp(u0) }, st = seg(s, w("L27", "coat.") - 0.3, w("L27", "coat.") + 0.45), run = lin(s, w("L27", "coat.") - 0.15, w("L27", "coat.") + 0.8);
      const keysAt = () => { const fl = clamp((s - kf + 0.34) / 0.34), h = cuffL(e.u, e), g = KEYS28; h[1] = Math.min(h[1], g[1] - 92);   // the ring stays caught on the empty cuff until it slips off
        if (fl >= 1) { const b = s - kf; return `<g transform="translate(${r1(g[0])} ${r1(g[1])}) rotate(${r1(74 - 9 * Math.exp(-b * 9) * Math.cos(b * 30))}) scale(.6 .5)">${sv(AR.keys({ x: 0, y: -40, k: 1.05, swing: 0, t: 0 }))}</g>`; } const h0 = cuffL(tk(kf - 0.34, [[0.2, 0], [0.75, 0.12], [2.05, 0.78], [2.75, 1]]), e), p = fl > 0 ? [lerp(h0[0], g[0], fl), lerp(Math.min(h0[1], g[1] - 92), g[1] - 40, fl * fl)] : h; return sv(AR.keys({ x: p[0], y: p[1], k: 0.52, swing: fl > 0 ? 70 * fl : 6 * Math.sin(s * 6), t: s })); };
      return { f: "lamp", t, z: tk(s, [[0, 1.0], [2.4, 1.03], [d, 1.09]]), at: tk(s, [[0, [600, 1000]], [d, [470, 900]]]), empty: e, keys: s > 0.02 ? keysAt : null, coat: { light: 1, stand: st, sway: 0.03 * Math.sin(st * Math.PI) }, kid: { x: 408, y: 840 - 26 * st, k: 290, idle: 0, blink: 1, porcelain: 0.54, expr: "fading", pitch: tk(s, [[0, 10], [0.5, 24]]), roll: 4 * (1 - st), yaw: 0, look: [0, 1] },
        over: (C) => { if (run <= 0 || run >= 1) return ""; const y = lerp(1950, 860, run), id = AM.uid("rl"), gd = AM.uid("rg"), A = C.at, k = 290, top = A.shoulderL[1]; return `<clipPath id="${id}"><path d="M${r1(A.shoulderL[0])} ${r1(top)}L${r1(A.collar[0])} ${r1(top - 40)}L${r1(A.shoulderR[0])} ${r1(top)}L${r1(A.shoulderR[0] + 0.16 * k)} ${r1(top + k)}L${r1(A.hemR[0])} 2050L${r1(A.hemL[0])} 2050L${r1(A.shoulderL[0] - 0.16 * k)} ${r1(top + k)}Z"/></clipPath><linearGradient id="${gd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E.lampG}" stop-opacity="0"/><stop offset=".45" stop-color="${E.lampG}" stop-opacity=".75"/><stop offset="1" stop-color="${E.lampG}" stop-opacity="0"/></linearGradient><g clip-path="url(#${id})"><rect x="0" y="${r1(y - 150)}" width="1000" height="300" fill="url(#${gd})" opacity="${r1(4 * Math.sin(Math.PI * run)) / 10}" style="mix-blend-mode:soft-light"/><path d="M-100 ${r1(y + 20)}q90 -34 190 -6t200 10t210 -20t220 14" fill="none" stroke="${E.lampCore}" stroke-width="5" opacity="${r1(8 * Math.sin(Math.PI * run)) / 10}"/></g>`; } };
    }
    case 29: {   // she lifts her head. Red left, blue right
      const rd = w("L28", "Red..."), bu = w("L28", "blue?"), up = seg(s, 0.15, 0.78);
      return { f: "lamp", t, z: 1.15 + 0.07 * ease(lin(s, 0.6, d)), at: [408, 900], dx: 122, dy: 10, empty: { ...EMPTY, u: 1 }, keys: () => `<g transform="translate(${KEYS28.join(" ")}) rotate(74) scale(.6 .5)">${sv(AR.keys({ x: 0, y: -40, k: 1.05, t: 0 }))}</g>`, coat: { light: 1, stand: 1, revealL: seg(s, rd - 0.03, rd + 0.55), revealR: seg(s, bu - 0.05, bu + 0.55) },
        kid: { x: 408, y: 814, k: 290, idle: 0, blink: 0, porcelain: 1, rainEyes: 1, pitch: 26 * (1 - up), roll: tk(s, [[0.15, 0], [0.8, 0], [1.6, 5]]), talk: 0.45 * x.talk("L28", t), look: [0, 0] },
        hold: (C, P) => { const g = (sg, e, sh, r0) => { const c = seg(s, 0.2, r0 - 0.08), o = seg(s, r0, r0 + 0.5); return { at: mixV([sh[0] + sg * 52, sh[1] + 545], e, c), z: lerp(0.4, 0.68, c), swing: 40, pose: "relax", to: "fist", u: c, aim: mixV(mixV([sg * 0.1, 1], [-sg * 0.8, 0.5], c), [sg * 0.4, 0.9], o) }; }; return { L: g(-1, C.flapL, P.shoulderL, rd - 0.03), R: g(1, C.flapR, P.shoulderR, bu - 0.05) }; } };
    }
  }
}
export function draw(shot, t, x) { PP.resetIds(); lift(LIFT(x)); const st = stateOf(shot, t, x); return FRAMES[st.f](st, x); }
