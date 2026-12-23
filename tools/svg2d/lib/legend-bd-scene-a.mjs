// Only in the mirror, scenes A: THE ACTING of shots 1-17c (composer SA, 23 Dec 2026). draw(shot, t, x): t = board seconds, x = kit of CLIP/board.mjs. Framings and helpers: legend-bd-scene-a-kit.mjs. Everything is relative to x.t0 / x.cues / x.word.
import * as A from "./legend-bd-scene-a-kit.mjs";
const { K, sm, lin01, settle, env, alive, lerp, clamp, E, BP, LD } = A;
// her eye goes out twice for a moment and is back: the sign before she is nearer
const stutter = (t, t0) => { const u = t - t0; return u < 0 || u > 0.42 ? 1 : u < 0.07 ? 0.15 : u < 0.14 ? 0.9 : u < 0.24 ? 0 : u < 0.31 ? 0.75 : u < 0.36 ? 0.2 : 1; };
const drift = (t) => 1.6 * Math.sin(t * 1.15) + 0.7 * Math.sin(t * 2.3 + 1);      // small corrections at the wheel
const push = (x, t, a, b, p, d = [0, 0], y0 = 0) => { const u = (t - x.t0) / (x.t1 - x.t0); return [lerp(a, b, u), p, [d[0] * u, y0 + d[1] * u]]; };
const PC = [541, 1700], Z = 1.32, PZ = (x, t, a = 0, b = 1) => push(x, t, Z * (1 + 0.03 * a), Z * (1 + 0.03 * b), PC);   // the phone fills the picture: zoom about its lower edge, 3 % push

const S = {
  // 1: empty seat, full mirror. The eye stutters on, the beam falls on him, he looks up
  "1": (t, x) => { const f = x.cues.flicker1, light = LD.flicker(t, f), w = x.word("L01", "empty."); return A.frontIn({ t, light, steer: drift(t), cam: push(x, t, 1.002, 1.042, [420, 900]), empty: lin01(w - 0.28, w + 0.62, t),
    him: { ...alive(t), blink: env(t, f - 0.02, 0.06, 0.02, 0.1), expr: { from: "dread", to: "eyesUp", u: sm(f + 0.1, f + 0.26, t) }, headPitch: K(t, [f + 0.2, 4], [f + 0.5, -2.4], [f + 0.75, -1]), shrug: K(t, [f + 0.2, 0], [f + 0.5, 0.5], [x.t1, 0.3]) } }); },
  // 2: eyes forced to the road; on "turn" they start to go up. She is turned further to him on two wiper strokes
  "2": (t, x) => { const w = x.word("L02", "turn"), j1 = Math.ceil((x.t0 + 0.6) / BP.STROKE) * BP.STROKE, j2 = j1 + 2 * BP.STROKE, yaw = t < j1 ? 0 : t < j2 ? 14 : 26, light = Math.min(stutter(t, j1 - 0.36), stutter(t, j2 - 0.36));
    const up = K(t, [w - 0.02, 0], [w + 0.16, 1], [w + 0.5, 0.92], [w + 0.66, 0]); return A.face({ t, light, her: { yaw }, cam: push(x, t, 1.0, 1.05, [560, 900]),
      him: { ...alive(t, 5), blink: Math.max(env(t, w + 0.5, 0.07, 0.05, 0.12), env(t, x.t0 + 2.55, 0.07, 0.02, 0.12)), look: [0.05 * Math.sin(t * 3), 0.1 - 0.85 * up], headPitch: K(t, [w + 0.06, 0], [w + 0.3, -3], [w + 0.55, -2.6], [w + 0.8, 1.6], [w + 1.05, 0.6]), headYaw: K(t, [w + 0.1, 0], [w + 0.35, 5], [w + 0.6, 4], [w + 0.85, -2], [w + 1.1, 0]), shrug: K(t, [x.t0, 0.2], [w + 0.7, 0.2], [w + 0.95, 0.9], [x.t1, 0.5]) } }); },
  // 3: the taxi comes at us; on "White Lady" her eye and the old lamp stutter together
  "3": (t, x) => { const f = stutter(t, x.word("L03", "White")), u = (t - x.t0) / (x.t1 - x.t0); return A.nose({ t, light: f, cam: [lerp(1.03, 1.075, u), [540, 1000], [0, -40 * u]], world: { drive: 0.55, rain: 0.9, car: { lightL: 0.25 + 0.75 * f, wipe: BP.WIPE(t).a, bounce: BP.road(t).y * 1.2, roll: BP.road(t).r * 1.5 } }, him: { ...alive(t, 4), look: [0, K(t, [x.t0 + 1.9, 0], [x.t0 + 2.1, -0.8], [x.t0 + 2.7, -0.8], [x.t0 + 2.9, 0])] } }); },
  // 4a: water, a barrier, the others turn away
  "4a": (t, x) => A.out({ t, street: "OUT_FLOOD", light: 0.5, steer: drift(t), cam: push(x, t, 1.02, 1.04, [540, 900]), world: { turn: 0.6 * lin01(x.t0 - 0.15, x.t1, t), drive: 0.4 }, him: { grip: 0.4 } }),
  // 4b: he turns the wheel into the dark road
  "4b": (t, x) => { const a = x.t0 + 0.05, tu = lin01(a, a + 0.95, t), st = K(t, [x.t0 - 0.05, 2], [a + 0.34, 15], [a + 0.7, 13], [a + 1.12, -3], [a + 1.45, 0]) + drift(t) * sm(a + 1.2, a + 1.8, t), z = lerp(1.04, 1.075, lin01(x.t0, x.t1, t)), ro = -1.3 * K(t, [a, 0], [a + 0.4, 1], [a + 0.75, 0.9], [a + 1.15, -0.25], [a + 1.5, 0]);
    return A.out({ t, street: tu < 1 ? "OUT_TURN" : "OUT_ROAD", light: K(t, [a, 0.5], [a + 1.3, 1]) * stutter(t, x.t1 - 0.8), steer: st, cam: [z, [540, 900], [0, 0], ro], world: { turn: tu, rain: 0.85 }, him: { grip: K(t, [a, 0.4], [a + 0.3, 1]) } }); },
  // 5: cake, crown; upside down in the lid the eye opens on "seven"
  "5": (t, x) => A.seat({ t, light: LD.flicker(t, x.word("L05", "seven") - 0.12), cam: push(x, t, 1.0, 1.06, [550, 900]) }),
  // 6: he whispers into the microphone
  "6": (t, x) => { const g = x.t1 - 0.34; return A.profile({ t, mic: K(t, [x.t0 - 0.2, 0.8], [x.t0 + 0.2, 1]), look: [0, K(t, [g, 0], [g + 0.1, -1])], him: { ...alive(t, 7), headYaw: 0, expr: "whisper", talk: x.talk("L06", t), headPitch: K(t, [x.t0 - 0.1, 2], [x.t0 + 0.3, 5], [g + 0.06, 5], [g + 0.3, 1]), blink: env(t, x.t0 + 0.2, 0.07, 0.03, 0.12) } }); },
  // 7: the dark road, a voice on the radio; lightning shows the tree
  "7": (t, x) => { const f = x.cues.flash1, fl = Math.max(env(t, f, 0.03, 0.26, 0.16), 0.75 * env(t, f + 0.62, 0.03, 0.12, 0.3)), v = x.talk("L07", t);
    return A.out({ t, light: 1, steer: drift(t), cam: [K(t, [x.t0, 1.02], [f, 1.045], [f + 0.5, 1.075], [x.t1, 1.09]), [540, 940]], world: { flash: fl, rain: 0.85, tree: 58, wide: 9, wash: 0.05 }, taxi: { flash: 0.3 * fl }, him: { grip: K(t, [x.t0, 0.4], [f, 0.4], [f + 0.12, 1.4], [f + 0.8, 1]) }, dash: (R) => { const p = R.at("mic"); return A.glow(p.x, p.y, 150, "#ff8a5a", 0.25 + 0.6 * v); } }); },
  // 8: the taxi that never came home
  "8": (t, x) => { const n = x.word("L08", "never"), u = t < n ? lerp(0.2, 0.66, lin01(x.t0, n, t)) : lerp(0.66, 0.94, Math.pow(lin01(n, x.t1, t), 1.25)); return A.wreck({ t, world: { pass: u, grow: sm(x.t0 + 1.2, n, t) }, cam: push(x, t, 1.02, 1.04, [540, 1200]) }); },
  // 9: two looks. The blink of an eye between them, and she is nearer
  "9": (t, x) => { const w = x.word("L09", "looks") + 0.1, b = Math.max(env(t, w - 0.1, 0.1, 0.07, 0.13), t < x.t0 + 0.14 ? 1 - (t - x.t0 + 0.05) / 0.19 : 0), two = t >= w + 0.03, cam = push(x, t, 1.0, 1.06, [500, 860]), light = two ? stutter(t, x.t1 - 0.6) : stutter(t, w - 0.62);
    return A.mirror(two ? { t, what: "behind", light, cam, beamTo: [420 + 40 * Math.sin(t * 1.9), 1720], beamW: 460, top: A.lids(b) } : { t, what: "seat", light, her: { y: 800, k: 300, near: 0.6 }, cam, beamTo: [470 + 50 * Math.sin(t * 1.5), 1600], beamW: 330, top: A.lids(b) }); },
  // 10: only the eye. The wipers stop
  "10": (t, x) => { const v = x.talk("L10", t); return A.mirror({ t, what: "eye", taxi: { wipeStop: x.cues.wipeStop }, her: { t: t + 0.22 * v * Math.sin(t * 46), light: 1 - 0.1 * v }, top: A.lids(t < x.t0 + 0.12 ? 1 - (t - x.t0 + 0.05) / 0.17 : 0) }); },
  // 11: the towel over the mirror
  "11": (t, x) => { const on = x.cues.towelOn, u = clamp((t - (on - 0.936)) / 1.3), over = t >= on - 1e-6, j = t < on ? 0 : Math.exp(-(t - on) * 9) * Math.cos((t - on) * 42) * 7, light = K(t, [on - 0.18, 1], [on - 0.04, 0]);
    return A.frontIn({ t, mirror: over ? "towel" : "open", light: 1, beam: light, steer: drift(t) * (1 - 0.7 * Math.sin(Math.PI * u)), taxi: over ? { towelSince: t - on } : {}, cam: [1.015, [540, 960], [0, j]], him: { dashClip: true, ...alive(t), blink: 0, towel: "neck", free: { do: "towel", u, over: 0.7199 }, expr: { from: "eyesUp", to: "dread", u: sm(x.t0, x.t0 + 0.2, t) }, look: [0, -0.7], headPitch: K(t, [x.t0, 2], [x.t0 + 0.35, 5], [on - 0.15, -5], [on + 0.25, -2]), shrug: K(t, [x.t0, 0.3], [on, 0.9], [x.t1, 0.8]) } }); },
  // 12: relief, the towel swings; three fingers press into his shoulder
  "12": (t, x) => { const p = x.cues.press, a = x.t0; return A.frontIn({ t, mood: ["night", "hope", sm(a, a + 1.1, t)], mirror: "towel", pressed: sm(p, p + 0.5, t), steer: drift(t), taxi: { towelSince: t - x.cues.towelOn, warm: 0.6 * sm(a, a + 1.2, t) }, cam: [K(t, [a, 1.015], [x.t1 + 0.4, 1.1]), [520, 1330]],
    him: { dashClip: true, ...alive(t), expr: { from: "dread", to: "relief", u: sm(a + 0.05, a + 0.45, t) }, blink: env(t, a + 0.3, 0.14, 0.3, 0.25), headPitch: K(t, [a, -2], [a + 0.7, 8], [a + 1.5, 3], [x.t1, 2]), shrug: K(t, [a, 0.8], [a + 0.9, -0.5], [x.t1, -0.25]), sweat: 0.6 } }); },
  // 13: it rings, it is his girl
  "13": (t, x) => { const r = x.cues.ring, c = x.cues.call, ph = t < c ? { state: "ring", ring: env(t, r, 0.03, 9, 1), lit: sm(r - 0.03, r + 0.06, t) } : { state: "call", lit: sm(c - 0.04, c + 0.1, t) }, b = x.word("L12", "Papa!"), hop = Math.sin(Math.PI * lin01(b, b + 0.34, t)) + 0.35 * Math.sin(Math.PI * lin01(b + 0.34, b + 0.58, t)), le = K(t, [x.LINE.L12.voEnd - 0.5, 0], [x.LINE.L13.at + 0.15, 1]);
    return A.phone({ t, cam: PZ(x, t), taxi: { towelSince: t - x.cues.towelOn }, phone: { ...ph, girl: { pose: "bed", y: A.V.PHONE.heads.girl.y - 16 * hop, expr: { from: "calls", to: "happy", u: sm(x.LINE.L12.voEnd - 0.1, x.LINE.L12.voEnd + 0.3, t) }, talk: x.talk("L12", t), blink: A.blinkAt(t, 6), look: [0, 0.1], yaw: 5 * Math.sin(t * 1.1), roll: 4 * Math.sin(t * 1.7) },
      small: { woman: () => "", him: { expr: { from: "relief", to: "dadSmile", u: sm(c + 0.1, c + 0.6, t) }, talk: x.talk("L13", t), dy: 0.02 * le, dk: 1 + 0.09 * le, headPitch: 3 * le, ...pickBlink(t) } } } }); },
  // 14a: who is the lady behind you?
  "14a": (t, x) => { const w = x.word("L14", "who's"), b = x.word("L14", "behind"); return A.phone({ t, mood: ["hope", "wrong", sm(w, w + 1.2, t)], cam: PZ(x, t), taxi: { towelSince: 20 }, phone: { girl: { pose: "bed", expr: { from: "happy", to: "curious", u: sm(w - 0.25, w + 0.05, t) }, look: K(t, [w - 0.2, [0, 0]], [w, [-0.45, 0.7]], [x.t1, [-0.5, 0.8]]), talk: x.talk("L14", t), blink: A.blinkAt(t, 6), pitch: K(t, [w - 0.1, 0], [w + 0.35, 7]), yaw: K(t, [w - 0.1, 3], [w + 0.35, -9]), roll: K(t, [w, 0], [w + 0.5, -5]) },
    small: { womanOpts: { expr: "sad", blink: A.blinkAt(t, 9) }, him: { expr: { from: "dadSmile", to: "smileDies", u: sm(b + 0.1, b + 0.5, t) }, ...pickBlink(t) } } } }); },
  // 14b: his smile dies
  "14b": (t, x) => A.small({ t, cam: push(x, t, 1.0, 1.06, [520, 960]), woman: { expr: "sad", look: [0, 0], blink: env(t, x.t0 + 0.62, 0.08, 0.04, 0.16) }, him: { expr: { from: { name: "dadSmile", open: 1 }, to: "smileDies", u: sm(x.t0, x.t0 + 0.4, t) }, look: K(t, [x.t0 + 0.45, [0, 0]], [x.t0 + 0.6, [-0.8, 0.1]]), headYaw: K(t, [x.t0 + 0.5, 0], [x.t0 + 0.9, -4]), headRoll: Math.sin(t * 1.3), shrug: K(t, [x.t0, 0], [x.t0 + 0.4, 0.6]) } }),
  // 15a: she waves
  "15a": (t, x) => A.phone({ t, mood: "wrong", cam: PZ(x, t), taxi: { towelSince: 20 }, phone: { girl: { pose: "wave", u: lin01(x.t0 - 0.1, x.t0 + 0.5, t), expr: { from: "curious", to: "delighted", u: sm(x.t0, x.t0 + 0.3, t) }, talk: x.talk("L15", t), blink: A.blinkAt(t, 6), roll: 4 * Math.sin(t * 2.1) },
    small: { womanOpts: { wet: 0, expr: "waveKind", u: lin01(x.t0 + 0.3, x.t0 + 1.0, t), blink: A.blinkAt(t, 9) }, him: { expr: "smileDies", look: K(t, [x.t1 - 0.6, [0, 0]], [x.t1 - 0.45, [-0.3, 0.9]]), headPitch: K(t, [x.t1 - 0.5, 0], [x.t1 - 0.15, 7]), ...pickBlink(t) } } } }),
  // 15b: for a blink, the mask
  "15b": (t, x) => { const [a, b] = x.cues.maskBlink, tr = t >= a - 1e-6 && t < b - 1e-6 ? 1 : 0; return A.small({ t, true: tr, cam: push(x, t, 1.04, 1.07, [520, 960]), woman: { expr: "waveKind", u: 1 }, him: { expr: { from: "smileDies", to: "afraid", u: sm(a, a + 0.1, t) }, look: [-0.35, 0.75], headPitch: K(t, [x.t0, 6], [a + 0.05, 6], [a + 0.2, 2]), headYaw: -4, shrug: K(t, [a, 0.2], [a + 0.16, 1]) } }); },
  // 15c: turn around, Papa!
  "15c": (t, x) => A.phone({ t, mood: "wrong", cam: PZ(x, t, 1, 1.25), taxi: { towelSince: 20 }, phone: { girl: { pose: "wave", u: 1, expr: "delighted", talk: x.talk("L15", t), roll: 5 * Math.sin(t * 6), pitch: 5 * Math.sin(t * 9), yaw: -6 }, small: { womanOpts: { expr: "waveKind", u: 1 }, him: { expr: "afraid", look: [0, 0.2] } } } }),
  // 16: his head begins to turn; behind him the plastic sinks
  "16": (t, x) => { const d = x.t1 - x.t0, tb = 1.3 * Math.sin(t * 38) * sm(x.t1 - 0.65, x.t1 - 0.3, t) * 0.5; return A.profile({ t, press: lin01(x.t0 + 0.12, x.t0 + d * 0.8, t), look: K(t, [x.t0, [0, 0]], [x.t0 + 0.4, [-1, 0.05]]), headYaw: K(t, [x.t0 + 0.1, 0], [x.t0 + d * 0.84, -25], [x.t1, -23]) + tb, cam: [lerp(1.0, 1.08, (t - x.t0) / d), [0, 1060], [52, 0]], over: A.glow(405, lerp(1640, 1160, sm(x.t0 + 0.1, x.t0 + d * 0.85, t)), 250, E.rimIce, 0.6 * sm(x.t0 + 0.1, x.t0 + 0.7, t)), him: { towel: "none", expr: "dread", headRoll: tb, blink: 0, shrug: 0.6 * sm(x.t0, x.t0 + d * 0.7, t) } }); },
  // 17a: now she is crying
  "17a": (t, x) => A.phone({ t, mood: "wrong", cam: PZ(x, t), taxi: { towelSince: 20 }, phone: { girl: { pose: "drop", u: lin01(x.t0 - 0.1, x.t0 + 1.1, t), expr: { from: "worried", to: "sad", u: 0.5 * sm(x.t0 + 0.9, x.t1, t) }, look: [-0.35, 0.55], talk: x.talk("L16", t), blink: A.blinkAt(t, 6), yaw: -6 }, small: { womanOpts: { expr: { from: "sad", to: "crying", u: sm(x.t0, x.t0 + 0.4, t) }, blink: A.blinkAt(t, 9) }, him: { expr: "afraid", look: [-0.2, 0.7], ...pickBlink(t) } } } }),
  // 17b: she cries and looks at him; he shuts his eyes and turns away
  "17b": (t, x) => { const a = x.t0 + 0.25; return A.small({ t, cam: push(x, t, 1.0, 1.06, [440, 940]), woman: { expr: "crying", look: K(t, [x.t0, [0, 0]], [x.t0 + 0.2, [0.9, 0.05]]), yaw: K(t, [x.t0 + 0.1, 10], [x.t0 + 0.7, 24]), blink: env(t, x.t0 + 0.95, 0.08, 0.05, 0.18) }, him: { expr: { from: "afraid", to: "shutTight", u: sm(a, a + 0.22, t) }, headYaw: K(t, [a + 0.2, -3], [a + 0.85, 26], [a + 1.1, 24]), headPitch: K(t, [a, 0], [a + 0.7, 8]), shrug: 0.7 * sm(a, a + 0.3, t) } }); },
  // 17c: the call freezes, her hand half up
  "17c": (t, x) => { const f = x.cues.froze, q = Math.min(t, f), fr = t >= f; return A.phone({ t, mood: "wrong", cam: PZ(x, t, 1, 1.4), taxi: { towelSince: 20, warm: 1 - 0.7 * sm(f, f + 0.25, t) }, phone: { state: fr ? "frozen" : "call", frozenAt: f, froze: sm(f - 0.02, f + 0.18, t), lit: 1 - 0.22 * sm(f, f + 0.3, t), girl: { pose: "wave", u: lerp(0.2, 0.55, lin01(x.t0 - 0.1, f, q)), expr: "sad" }, small: { pt: q, womanOpts: { expr: "crying", yaw: 16 }, him: { expr: "shutTight", headYaw: 24, headPitch: 8 } } } }); },
};
const pickBlink = (t) => { const a = alive(t, 8); return { blink: a.blink, headRoll: a.headRoll }; };
export function draw(shot, t, x) { const f = S[shot]; if (!f) throw new Error(`bd scene a: no shot ${shot}`); return f(t, x); }
