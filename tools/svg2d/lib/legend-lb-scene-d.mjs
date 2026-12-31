// Count the brothers (Lobizón): THE DOOR, shots 23-25b, 26, 27, 29, 30b, 31a, 31b (composer SD, 24 Dec 2026). SHOT-SPEC part D.
// ============================== USAGE ==============================
//   import * as D from "./legend-lb-scene-d.mjs";      D.draw("23", t, x) -> svg (the board has done resetIds + mood); D.shotIds
//   One function per framing, plain state in, whole frame out (camera included): runV overV boltsV shutV earV sitV underV waitV. Every number has a default.
//   Layer orders and places come from CLIP/proof/frames.mjs. OVER: S.back, S.mid, w.edge (its arm), Mama, w.claws (its hair on her shawl).
//   doorShadows({ nico, bruno ... }) = the two boys as moon shadows on the shut door (25b, 29), for house("SHUT", t, { onDoor }).
// Deterministic: t and cues only.
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import { house } from "./legend-lb-house.mjs";
import { wolf, ribbon } from "./folklore/cast/lb-wolf.mjs";
import { unfoldU } from "./folklore/cast/lb-wolf.mjs";
import * as B from "./folklore/cast/lb-boys.mjs";
import { waveUnder } from "./legend-lb-scene-a.mjs";
import * as MA from "./folklore/cast/lb-mama.mjs";
const { M, E, lerp, clamp, hash } = LB, V = BP.VIEWS;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, span = (t, a, b) => clamp((t - a) / (b - a)), go = (t, a, b) => ez(span(t, a, b));
const over = (t, a, b, o = 0.06) => { const u = span(t, a, b); return ez(u) + o * Math.sin(Math.PI * span(t, lerp(a, b, 0.6), b + (b - a) * 0.5)); };      // arrives with one small overshoot
const hit = (t, c, d = 0.2) => (t < c ? 0 : Math.max(0, 1 - (t - c) / d) ** 1.6);      // 1 at the blow, gone after d
const pulse = (t, a, b) => Math.sin(Math.PI * span(t, a, b));
const lampR = { side: 1, col: E.rim, a: 0.7 }, lampL = { side: -1, col: E.rim, a: 0.7 }, moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { side: -1, col: E.moonRim, a: 0.7 }, pinkR = { side: 1, col: E.morn, a: 0.7 }, pinkL = { side: -1, col: E.morn, a: 0.7 };
const cam = (c, svg) => `<g transform="${BP.cam(c.z ?? 1, c.p, c.d, c.r)}">${svg}</g>`;
const shakeAt = (t, a) => { const f = Math.round(t * 30); return a ? [(f % 2 ? 1 : -1) * a * (0.6 + 0.4 * hash(f)), (hash(f + 7) - 0.5) * 1.6 * a] : [0, 0]; };
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];

// ---------------------------------------------------------------- 23: the open door from the yard
export function runV({ t, c = {}, u = 6, howl = 0, mama = {}, nico = {}, bruno = {} }) {
  const w = wolf("unfold", { t, u, howl, dark: 0 }), S = house("RUN", t, { inside: w.back + w.front }), m = MA.who("mama", "stand", t, "RUN", { rim: lampR, wing: S.at("edge"), ...mama });
  const b = B.who("bruno", null, t, "RUN", { x: 905, y: 1210, k: 200, rim: lampL, ...bruno }), n = B.who("nico", null, t, "RUN", { x: 300, y: 1290, rim: lampR, ...nico });
  return cam(c, S.back + S.mid + m.svg + w.claws + S.front + b.svg + n.svg + S.light);
}
// ---------------------------------------------------------------- 24a, 25a: its face over her shoulder
export function overV({ t, c = {}, w: w0 = {}, mama = {} }) {
  const w = wolf("over", { t, slide: 1, dark: 0.1, breath: 0, ...w0 }), S = house("OVER", t, { inside: w.back + w.front }), m = MA.who("mama", "over", t, "OVER", { rim: lampR, reach: 0, smile: 0, ...mama });
  return cam(c, S.back + S.mid + w.edge + m.svg + w.claws + S.front + S.light);
}
// ---------------------------------------------------------------- 24b: two bolts, on this side
export function boltsV({ t, c = {}, slide = [0, 0], find = 1, down = 0, open = 0, press = 0 }) {
  const S = house("BOLTS", t, { slide }), w = wolf("clawsEdge", { t, open }), a = S.at("bolt1"), b = S.at("bolt2"), v = V.BOLTS.hand, dy = b[1] - a[1], arc = Math.sin(Math.PI * down);
  const x = v.x + 46 * arc - 90 * lerp(slide[0], slide[1], down) + 6 * press, y = v.y + dy * down;
  return cam(c, S.back + S.mid + MA.boltHand({ t, find, x, y, from: [1290, y - 190 + 60 * down] }).svg + S.front + w.claws + S.light);
}
// ---------------------------------------------------------------- 25b, 26, 29: the door from outside
// the boys as shadows the moon throws on the wood. arm 0..1 = Nico's open hand held up against the door; back 0..1 = they shrink away
export function doorShadows({ t = 0, arm = 0, back = 0, a = 0.62, dx = 0 } = {}) {
  const br = 2.2 * Math.sin(t * 1.9), P = (L) => LB.smoothPath(L, true, 0.5), nx = 470 + dx - 10 * back, ny = 866 + 16 * back + br, bx = 664 + dx + 12 * back, by = 628 + 10 * back + br * 0.8;
  const nico = P([[nx - 74, ny + 62], [nx - 66, ny + 14], [nx - 30, ny - 16], [nx - 8, ny - 26], [nx + 8, ny - 14], [nx + 40, ny - 10], [nx + 70, ny + 22], [nx + 74, ny + 74], [nx + 56, ny + 124], [nx + 28, ny + 150], [nx + 32, ny + 176], [nx + 84, ny + 204], [nx + 118, ny + 330], [nx + 136, ny + 472], [nx + 40, ny + 488], [nx + 44, ny + 640], [nx - 42, ny + 640], [nx - 46, ny + 488], [nx - 140, ny + 470], [nx - 120, ny + 330], [nx - 86, ny + 204], [nx - 32, ny + 176], [nx - 28, ny + 150], [nx - 58, ny + 122]]);
  const bruno = P([[bx - 112, by + 30], [bx - 84, by - 4], [bx - 10, by - 22], [bx + 72, by - 8], [bx + 92, by + 22], [bx + 72, by + 42], [bx + 68, by + 96], [bx + 40, by + 146], [bx + 42, by + 178], [bx + 120, by + 208], [bx + 158, by + 300], [bx + 166, by + 520], [bx + 128, by + 540], [bx + 112, by + 420], [bx + 118, by + 900], [bx - 96, by + 900], [bx - 92, by + 420], [bx - 112, by + 380], [bx - 196, by + 510], [bx - 226, by + 492], [bx - 172, by + 330], [bx - 118, by + 216], [bx - 40, by + 180], [bx - 38, by + 146], [bx - 66, by + 96], [bx - 68, by + 50]]);
  const s = [nx - 78, ny + 232], h = [lerp(nx - 104, nx - 128, arm), lerp(ny + 440, ny - 16, arm) + 6 * Math.sin(t * 2.6) * arm], e = [nx - 150, lerp(ny + 320, ny + 160, arm)], an = Math.atan2(h[1] - e[1], h[0] - e[0]), H = (l, q) => [h[0] + Math.cos(an) * l - Math.sin(an) * q, h[1] + Math.sin(an) * l + Math.cos(an) * q];
  const up = P([[s[0] + 26, s[1] - 22], [e[0] - 22, e[1] - 6], H(-14, 17), H(-2, 34), H(16, 46), H(26, 36), H(20, 22), H(56, 22), H(66, 2), H(54, -20), H(8, -22), H(-14, -16), [e[0] + 22, e[1] + 10], [s[0] + 40, s[1] + 40]]);
  return `<g opacity="${a}">${[bruno, nico, up].map((d) => `<path d="${d}" fill="${M.night2}"/>`).join("")}</g>`;
}
export function shutV({ t, c = {}, shut = 1, line = 1, jolt = 0, dust = 0, inside = "", shadow = null, feet = null, nico = null, bruno = null }) {
  const S = house("SHUT", t, { shut, line, jolt, dust, inside, ...(shadow ? { onDoor: doorShadows({ t, ...shadow }) } : {}) });
  const f = feet === null ? "" : wolf("feetShadow", { t, u: feet }).front, b = bruno ? B.who("bruno", null, t, "SHUT", { x: 665, yaw: -150, turn: 30, rim: moonR, ...bruno }).svg : "", n = nico ? B.who("nico", null, t, "SHUT", { x: 400, rim: moonR, ...nico }).svg : "";
  return cam(c, S.back + S.mid + f + b + n + S.front + S.light);
}
// who is still seen while the wing swings: the picture of RUN laid into SHUT's opening (a little bigger), in the colours of the lit room
function insideShut(t, x) {
  LB.mood("night"); const w = wolf("unfold", { t, u: 6, howl: 0, dark: 0.1, jaw: 0.2 }), m = MA.who("mama", "stand", t, "RUN", { x: 668, wing: [430, 975], rim: lampR, expr: "smile", tears: 1, look: [-0.2, 0.4] }), k = 1.18;
  const s = `<g transform="translate(${550 - 615 * k} ${1450 - 1330 * k}) scale(${k})">${w.back + w.front + m.svg}</g>`; LB.mood(x.mood, x.moodB, x.moodU); return s;
}
// ---------------------------------------------------------------- 27, 30b, 31a, 31b
export function earV({ t, c = {}, nico = {} }) { const S = house("EAR", t); return cam(c, S.back + B.who("nico", null, t, "EAR", { x: 566, yaw: -34, roll: 14, tuft: 0.15, rim: moonL, ...nico }).svg + S.mid + S.front + S.light); }
export function sitV({ t, c = {}, sun = 0.7, nico = {}, bruno = {} }) { const S = house("SIT", t, { sun }); return cam(c, S.back + S.mid + B.who("bruno", null, t, "SIT", { round: 1, tired: 1, rim: pinkR, ...bruno }).svg + B.who("nico", null, t, "SIT", { leanTo: 1, tired: 1, rim: pinkR, grips: { R: [292, 1488] }, hands: { R: { z: 0.55, layer: "top" } }, ...nico }).svg + S.front + S.light); }
export function underV({ t, c = {}, hand = {}, come = 1, nico = {} }) {
  const S = house("UNDER", t), h = B.fingersUnder({ ...V.UNDER.fingers, w: 300, out: 1, who: "mateo", earth: 1, ribbon: (w) => ribbon({ x: w.x, y: w.y, w: w.w, ang: w.ang, len: 1, t }).svg, ...hand }).svg;
  const n = come > 0.01 ? B.who("nico", null, t, "UNDER", { x: 850, y: 770, k: 380, grips: { L: [640, 1010], R: [640, 1010] }, u: 1, rim: pinkR, ...nico }).svg : "";
  return cam(c, S.back + h + S.mid + S.front + n + S.light);
}
export function waitV({ t, c = {}, nico = {} }) { const S = house("WAIT", t); return cam(c, S.back + B.who("nico", null, t, "WAIT", { u: 0, rim: pinkL, ...nico }).svg + S.mid + S.front + S.light); }

// ================================================================ THE SHOTS: SHOT-SPEC part D typed into keyed states
const SH = {
  // the boys run in big from below, the wolf opens joint by joint behind her, Bruno's arm stops Nico, the head comes last, the howl
  23(t, x) {
    const C = x.cues, J = C.unfold, u = unfoldU(t, J), st = J[4] + 0.12, run = go(t, x.t0 - 0.5, st + 0.1), stopB = go(t, st - 0.3, st + 0.06), stopN = go(t, st - 0.12, st + 0.2), arm = clamp(over(t, st - 0.26, st + 0.02, 0.05), 0, 1.06);
    const h = ez(span(t, C.howl, C.howl + 0.2)), hv = h * (1 - 0.12 * go(t, x.t1 - 0.25, x.t1)), bump = hit(t, st, 0.4), blow = go(t, C.howl + 0.04, C.howl + 0.24), fl = blow * (0.85 + 0.15 * Math.sin(t * 31)), back = go(t, C.howl + 0.1, C.howl + 0.5);
    return runV({ t, u, howl: hv, c: { z: 1 + 0.075 * ez(x.u) + 0.085 * go(t, C.howl - 0.05, C.howl + 0.45), p: [590, 740], d: shakeAt(t, 4 * h) },
      mama: { wind: [0.34 * fl, 0], hairBlow: 0.8 * fl, look: [-0.15, 0.45], expr: { from: "calm", to: "calmTears", u: go(t, st, C.howl) } },
      bruno: { x: lerp(985, 905, run) + 10 * back, y: lerp(1470, 1210, run) + 8 * back, k: lerp(272, 200, run), stop: stopB, arm: arm, wind: [0.45 * fl, -0.12 * fl], lean: -3 * back, shake: 0 },
      nico: { x: lerp(215, 300, run) + 9 * bump - 12 * back, y: lerp(1560, 1290, run) + 12 * back, k: lerp(222, 165, run), stop: stopN, lean: 5 * bump - 5 * back, wind: [-0.5 * fl, -0.14 * fl], lag: [0.12 * bump, 0] } });
  },
  "24a"(t, x) {
    const C = x.cues, s = span(t, x.t0 - 0.24, x.t0 + 0.36), b = span(t, C.breath, C.breath + 0.75), br = Math.sin(Math.PI * b ** 0.7);
    return overV({ t, c: { z: 1 + 0.035 * x.u, p: [560, 900] }, w: { slide: s, jaw: 0.22 + 0.14 * br, tap: 0 }, mama: { hairBlow: 0.9 * br, look: [lerp(-0.1, -0.32, go(t, x.t0 + 0.1, x.t0 + 0.35)), 0.35], blink: pulse(t, C.breath + 0.08, C.breath + 0.36) } });
  },
  "24b"(t, x) {
    const C = x.cues, a = C.boltsSeen, find = span(t, x.t0 - 0.2, a - 0.02), dn = clamp(over(t, a + 0.28, a + 0.6, 0.04), 0, 1.05), wig = (c) => 0.16 * pulse(t, c, c + 0.3);
    return boltsV({ t, c: { z: 1.02 + 0.03 * x.u, p: [560, 1080], d: [0, lerp(14, -20, ez(x.u))] }, find: Math.max(0.35, find), down: dn, slide: [wig(a), wig(a + 0.6)], open: clamp(over(t, x.t1 - 0.56, x.t1 - 0.2, 0.05), 0, 1.05) });
  },
  "25a"(t, x) {
    const C = x.cues, L = x.LINE.L21, sm = go(t, C.smile - 0.05, C.smile + 0.4), le = span(t, L.at + 0.15, L.at + 1.0), tch = go(t, L.at + 0.75, L.at + 1.15), re = span(t, L.voEnd - 0.62, x.t1 - 0.03);
    return overV({ t, c: { z: 1.035 + 0.035 * x.u, p: [560, 900] }, w: { lean: le, jaw: 0.22, tap: 0 }, mama: { smile: sm, reach: re, talk: x.talk("L21", t), look: [-0.3, 0.42], roll: -2.5 * tch, blink: pulse(t, L.at + 0.82, L.at + 1.12), tears: 1 } });
  },
  "25b"(t, x) {
    const C = x.cues, u = span(t, x.t0 - 0.12, C.doorShut), shut = t >= C.doorShut ? 1 : lerp(0.3, 1, u ** 2.1), k = hit(t, C.klack3, 0.14) * 0.4 + hit(t, C.klack4, 0.14) * 0.4, sh = go(t, C.doorShut - 0.05, C.doorShut + 0.35), sl = hit(t, C.doorShut, 0.24);
    return shutV({ t, shut, line: 1, jolt: Math.max(sl, k), dust: span(t, C.doorShut, C.doorShut + 0.95), inside: shut < 1 ? insideShut(t, x) : "", shadow: sh > 0.01 ? { a: 0.62 * sh, back: 0.5 * sl, arm: go(t, C.klack3 - 0.1, C.klack4) * 0.9 } : null, c: { z: 1 + 0.03 * x.u, p: [550, 960], d: shakeAt(t, 4 * sl) } });
  },
  26(t, x) {
    const C = x.cues, F = C.fists, s = C.shoulder, wu = go(t, s - 0.6, s - 0.2) * (1 - span(t, s - 0.17, s) ** 2), hB = t < s ? 0.3 - 0.3 * go(t, s - 0.6, s - 0.2) + span(t, s - 0.17, s) ** 2 : 1 - 0.1 * pulse(t, s + 0.04, s + 0.4), fj = Math.max(...F.map((c) => hit(t, c, 0.12))) * 0.28, sj = hit(t, s, 0.24), cry = Math.sin(t * 9) * go(t, x.t0, x.t0 + 0.2);
    return shutV({ t, line: 1, jolt: Math.max(fj, sj), feet: span(t, s + 0.3, s + 1.25), nico: { fists: F, roll: 3 * cry }, bruno: { hit: hB, dx: 74 * wu, dy: 10 * wu, lean: 2 * go(t, s + 0.4, s + 0.8), roll: 4 * go(t, s + 0.35, s + 0.8) }, c: { z: 1.03 + 0.03 * x.u, p: [540, 1080], d: shakeAt(t, 3 * sj) } });
  },
  27(t, x) {
    const W = (n) => x.word("L23", n), a = W("There"), e = W("eight"), y = W("you."), v = x.LINE.L23.voEnd, side = go(t, a + 0.05, a + 0.24), wide = go(t, e + 0.02, e + 0.2), lip = 0.34 * pulse(t, v - 0.12, v + 0.14) + 0.2 * pulse(t, v + 0.16, v + 0.36);
    return earV({ t, c: { z: 1 + 0.045 * ez(x.u), p: [560, 980] }, nico: { press: go(t, x.t0 - 0.3, x.t0 + 0.4), breath: 0, expr: { from: "listen", to: "wide", u: wide }, look: [lerp(-0.35, 0.8, side) - 0.62 * wide, lerp(0.25, 0, side)], blink: pulse(t, x.t0 + 0.12, x.t0 + 0.3), talk: Math.max(0, lip), pitch: -2 * wide, dx: -34 * (1 - go(t, x.t0 - 0.25, x.t0 + 0.35)), dy: -5 * wide + 4 * go(t, y, y + 0.5) } });
  },
  29(t, x) {
    const C = x.cues, o = C.lightOut, flick = t < o - 0.2 ? 0.96 + 0.04 * Math.sin(t * 23) : 0.86 + 0.14 * Math.sin(t * 60), line = t < o ? flick : Math.max(0, 1 - (t - o) / 0.1), h = pulse(t, C.howlLast, o);
    return shutV({ t, line, jolt: 0.18 * h * (0.6 + 0.4 * Math.sin(t * 47)), shadow: { a: 0.62, back: go(t, C.howlLast + 0.05, C.howlLast + 0.35), arm: 0.9 * (1 - go(t, o + 0.35, o + 1.15)) }, c: { z: 1.09 + 0.05 * x.u, p: [550, 1180] } });
  },
  "30b"(t, x) {
    const q = go(t, x.t1 - 0.5, x.t1 - 0.28);      // both hear something at the sill: his eyes first, then his head
    return sitV({ t, sun: lerp(0.34, 0.78, ez(x.u)), c: { z: 1 + 0.04 * x.u, p: [540, 1180] }, nico: { look: [lerp(0.15, -0.75, q), lerp(0.05, 0.8, q)], pitch: 9 * go(t, x.t1 - 0.4, x.t1), blink: pulse(t, x.t0 + 0.3, x.t0 + 0.62) }, bruno: { look: [lerp(0.1, -0.7, go(t, x.t1 - 0.32, x.t1 - 0.12)), lerp(0.05, 0.5, q)], blink: pulse(t, x.t0 + 0.62, x.t0 + 0.88) } });
  },
  "31a"(t, x) {
    const C = x.cues, f = C.fingersOut, L = x.LINE.L26, pat = L.voEnd + 0.22, out = go(t, f - 0.12, f + 0.28), w1 = f + 0.98, wave = waveUnder(t, f + 0.18, 0.4) + 0.24 * Math.sin((t - w1) * 3.4) * go(t, w1, w1 + 0.3) * (1 - go(t, pat, pat + 0.3));
    const come = go(t, L.at + 0.1, L.at + 1.15), land = go(t, pat - 0.24, pat), sees = go(t, L.at + 1.05, pat + 0.1);
    return underV({ t, c: { z: 1 + 0.035 * ez(x.u), p: [520, 1300] }, hand: { out, wave, dy: 0.02 + 0.1 * go(t, f + 0.25, f + 0.9) }, come,
      nico: { x: lerp(1500, 880, come), y: lerp(600, 770, come), expr: { from: "wide", to: "alone", u: sees }, look: [-0.6, 0.9], grips: { L: [lerp(735, 630, land) + 620 * (1 - come), lerp(1150, 1000, land) - 170 * (1 - come)], R: [lerp(735, 630, land) + 620 * (1 - come), lerp(1150, 1000, land) - 170 * (1 - come)] }, blink: pulse(t, L.voEnd - 0.05, L.voEnd + 0.2) } });
  },
  "31b"(t, x) {
    const a = x.t0, mo = go(t, a + 0.75, a + 1.0) * (1 - go(t, a + 1.35, a + 1.7)), gone = go(t, a + 1.45, a + 2.1);
    return waitV({ t, c: { z: 1.05 + 0.035 * x.u, p: [560, 1100] }, nico: { u: 0.85 * gone, talk: 0.26 * mo, breath: 0.4 + 1.1 * pulse(t, a + 0.7, a + 1.7), blink: pulse(t, a + 1.62, a + 1.84), pitch: V.WAIT.heads.nico.pitch + 5 * (1 - go(t, a - 0.1, a + 0.45)) + 3 * gone } });
  },
};
export const shotIds = ["23", "24a", "24b", "25a", "25b", "26", "27", "29", "30b", "31a", "31b"];
export const draw = (shot, t, x) => SH[shot](t, x);
