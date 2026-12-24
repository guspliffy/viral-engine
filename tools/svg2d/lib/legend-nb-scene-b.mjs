// Was it like this? (Noppera-bo): SCENE B, the stall: 6a 6b 7 8a 8b 9 10 11 12a 12b 13 14. Composer SB, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as B from "./legend-nb-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (t = BOARD seconds, x = the board's kit)
//   One function per framing, a plain STATE in, the body out (set + people + things, right layer order): counter marks neck handface wipe rise reach speak lips legs chime
//   SHARED with scene C (20b, 24a): marks({ t (seconds that run on: folds + threads live), wet 0..1 (6b 1, 20b .15, 24a 0), lit 0..1 (1 = all lit; 6b: how far the lamp light has come), rub: seconds since his thumb began (undefined = no thumb), stop: second of rub where it stops,
//        bg: svg behind the sleeve (default: a dark wall with one soft light; it shows only in two narrow strips), z, px, d, rot (camera: NP.cam numbers), lamp 0..1 (amber light on the cloth from the right, 6b 1) }) -> svg
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as ST from "./legend-nb-stall.mjs";
import * as TH from "./legend-nb-things.mjs";
import * as NG from "./folklore/cast/nb-ghost.mjs";
import * as SK from "./folklore/cast/nb-skin.mjs";
import * as GB from "./folklore/cast/nb-ghost-body.mjs";
import { oldHead } from "./folklore/cast/nb-heads.mjs";
import { act, sleeveMarks } from "./folklore/base/people/noppera.mjs";
const { clamp, lerp, mix, E } = NB, M = NB.M;
const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ss((t - a) / (b - a)), out = (u) => 1 - (1 - clamp(u)) ** 3;
const all = (h) => h.back + h.front + h.feat, cam = (s, body) => `<g transform="${NP.cam(s.z ?? 1, s.px ?? [540, 960], s.d ?? [0, 0], s.rot ?? 0)}">${body}</g>`;
const LAMP = { side: 1, col: E.lampRim, a: 0.8 }, MOON = { side: 1, col: E.moonRim, a: 0.75 };

// ---------------------------------------------------------------- 6a
export function counter(s) {
  const { t } = s, V = NP.VIEWS.COUNTER, st = ST.stall("COUNTER", t, { lamp: 1, steam: 0.7, wind: 0.4 }), g = s.lamp ?? [534, 990], old = act("old", "COUNTER", t, { rim: { ...LAMP, side: 1 }, talk: s.talk, grips: { R: g }, reachU: 1 }), man = act("shiro", "COUNTER", t, { rim: { ...LAMP, side: -1 }, ...s.shiro });
  const lamp = TH.lampHeld({ ...V.lamp, hold: g, t, lit: 1, swing: 3 * Math.sin(t * 2.2) }), ch = TH.chime({ ...st.at.chime, t, ...TH.ringing(t, s.ring ?? [], 0.4), lit: 1 });
  return cam(s, st.back + old.back + st.mid + ch.svg + man.back + lamp.svg + old.front + man.front + st.front + lamp.light + ch.light + st.light);
}
// ---------------------------------------------------------------- 6b, 20b, 24a
export function marks(s = {}) {
  const t = s.t ?? 0, m = sleeveMarks({ t, wet: s.wet ?? 0, lit: s.lit ?? 1, rub: s.rub, stop: s.stop }), bg = s.bg ?? `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(M.wallID, E.ink, 0.45)}"/>`;
  return cam(s, bg + m.svg);
}
// ---------------------------------------------------------------- 7, 8a
export function neck(s) {
  const { t } = s, V = NP.VIEWS.NECK, u = s.u ?? 0, g = NG.neckGrow({ u, t }), a = g.at.top, st = ST.stall("NECK", t, { lamp: 1, brush: [a[0], a[1], clamp(u * 2.2)], wind: 0.35 });
  const h = oldHead({ x: g.head[0], y: g.head[1], k: lerp(290, 300, u), yaw: -40, roll: g.roll, expr: "warm", t, blink: 0, talk: s.talk ?? 0, rim: { ...LAMP, side: 1 } });
  const b = act("old", "NECK", t, { head: false, rim: LAMP }), man = act("shiro", "NECK", s.tMan ?? t, { rim: { ...LAMP, side: 1 }, ...s.shiro }), ch = TH.chime({ ...st.at.chime, t, ...TH.ringing(t, s.ring ?? [], 0.35), lit: 1 });
  return cam(s, st.back + b.back + b.front + st.mid + ch.svg + g.svg + all(h) + man.back + man.front + st.front + ch.light + st.light);
}
// ---------------------------------------------------------------- 8b
export function handface(s) {   // up 0..1 = his open hand is in front of his face; neckU 0..1 = how far the long neck has gone past behind him
  const { t } = s, st = ST.stall("HANDFACE", t, { lamp: 1 }), u = s.neckU ?? 0, w = (i) => 14 * Math.sin(t * 1.5 + i * 0.9), o = SK.toneOf("oskin"), x = SK.toneOf("wax"), tone = Object.fromEntries(Object.keys(o).map((q) => [q, mix(mix(o[q], x[q], 0.5), M.wallD, 0.36)]));
  // it lies across the whole picture behind him, sinks and closes round him; a slow swelling runs through it from the right to the left: it moves on
  const nk = GB.tube([[1250 - 60 * u, 1640], [1130 - 110 * u, 1230 + 40 * u], [1000 - 60 * u + w(1), 930 + 60 * u], [940 - 40 * u + w(2), 660 + 50 * u], [740 - 60 * u, 478 + 40 * u + w(3)], [450 - 70 * u, 440 + 62 * u + w(4)], [170 - 90 * u, 560 + 120 * u + w(5)], [-190, 800 + 210 * u]], (q) => 58 + 9 * Math.sin(q * 17 - t * 5.2), { bones: 15, boneSide: 1, tendons: 4, tone, N: 42, seed: 7, rim: 0.7, wrinkle: 0.4 });
  const man = act("shiro", "HANDFACE", t, { rim: { ...LAMP, side: 1 }, ...s.shiro });
  return cam(s, st.back + nk.svg + (st.mid ?? "") + man.back + man.front + st.front + st.light);
}
// ---------------------------------------------------------------- 9
// behind the hand the skin is not an old man's any more: pale, wet, stretched; two flat tones with hand-cut edges, two hollows where eyes were
function waxed(h, k, cx, y0, y1, t) {
  if (y1 - y0 < 12) return ""; const id = NB.uid("wx"), W = SK.toneOf("wax"), e = (a, i) => a * k * Math.sin(i * 2.1 + 0.7), low = (d, n = 9) => Array.from({ length: n }, (_, i) => { const v = i / (n - 1); return [cx + lerp(0.36, -0.36, v) * k, y1 - d * k + e(0.012, i) + 0.02 * k * (i % 2)]; }), sh = (m, d) => NB.smoothPath([[cx - (0.36 - m) * k, y0 + 0.02 * k], [cx - 0.2 * k, y0 - (0.012 - m * 0.3) * k], [cx + 0.2 * k, y0 - (0.012 - m * 0.3) * k], [cx + (0.36 - m) * k, y0 + 0.02 * k], ...low(d)], true, 0.5), hol = (x, y, m) => { const f = (u, v) => [x + u * m * k, y + v * k]; return y1 > y + 0.05 * k ? `<path d="${NB.smoothPath([f(-0.12, 0.02), f(-0.085, -0.045), f(-0.01, -0.07), f(0.075, -0.05), f(0.1, 0.0), f(0.05, -0.016), f(-0.02, -0.022), f(-0.075, -0.004)], true, 0.6)}${NB.smoothPath([f(-0.07, 0.05), f(0.0, 0.034), f(0.07, 0.046), f(0.01, 0.062)], true, 0.6)}" fill="${W.D}" opacity=".3"/>` : ""; };
  const eL = h.at.eyeL, eR = h.at.eyeR, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1], b1 = Math.min(y1 - 0.03 * k, y0 + 0.46 * k), hi = (x, w, a, l) => (b1 > y0 + 0.09 * k ? `<path d="${NB.smoothPath([[x, y0 + 0.05 * k], [x + w * k, y0 + 0.1 * k], [x + w * 0.8 * k, lerp(y0 + 0.06 * k, b1, l)], [x - w * 0.2 * k, lerp(y0 + 0.06 * k, b1, l * 0.8)], [x - w * 0.5 * k, y0 + 0.12 * k]], true, 0.6)}" fill="#ffffff" opacity="${a}"/>` : "");
  return `<clipPath id="${id}"><path d="${h.faceD}"/></clipPath><g clip-path="url(#${id})"><path d="${sh(0, 0)}" fill="${mix(W.B, M.oskin, 0.25)}" opacity=".62"/><path d="${sh(0.05, 0.03)}" fill="${W.L}" opacity=".5"/>${hol(X(eL), Y(eL), 1)}${hol(X(eR), Y(eR), -1)}${hi(cx - 0.16 * k, 0.03, 0.75, 0.7)}${hi(cx - 0.09 * k, 0.012, 0.6, 0.45)}${hi(cx + 0.2 * k, 0.01, 0.4, 0.8)}</g>`;
}
export function wipe(s) {
  const { t, u = -1, run = 0 } = s, V = NP.VIEWS.WIPE.heads.old, st = ST.stall("WIPE", t, { lamp: 1 }), b = act("old", "WIPE", t, { head: false, rim: LAMP });
  const h = oldHead({ ...V, y: V.y + 2 * Math.sin(t * 1.4), expr: "warm", t, talk: s.talk ?? 0, blink: 0, rim: { ...LAMP, side: 1 } }), cx = 540, tp = V.y - 0.196 * V.k, ln = u < 0 ? tp : V.y - V.k / 2 + V.k * lerp(0.16, 1.02, ss(u)), w = SK.wipeFace({ front: h.front + (u > 0 ? waxed(h, V.k, cx, tp, ln, t) : ""), feat: h.feat, at: h.at, k: V.k, u: Math.max(0, u), run, t, pal: "oskin" });
  const o = s.off ?? 0, hd = s.hand ? NG.whiteHand({ x: w.hand[0] + (s.hx ?? 0), y: w.hand[1] + (s.hy ?? 0), k: V.k, size: V.k * 0.78, ang: -68 + (s.ha ?? 0), pose: "wipe", side: 1, t, ink: 0.9 * clamp(u * 1.6 - 0.2) }) : null, W = hd?.wrist;
  const el = W && [W[0] + 330, W[1] + 250], arm = W ? GB.boneArm([[1330, W[1] + 760], [1290, W[1] + 520], el, [lerp(el[0], W[0], 0.55), lerp(el[1], W[1], 0.5)], W], 92, hd.w * 0.4, { elbow: 0.4, tendons: 4, seed: 9, owner: "old.L", headH: V.k }).svg : "";
  return cam(s, st.back + (st.mid ?? "") + b.back + h.back + (u >= 0 ? w.face : h.front + h.feat) + b.front + arm + (hd?.svg ?? "") + st.front + st.light);
}
// ---------------------------------------------------------------- 10
export function rise(s) {
  const { t } = s, g = NG.ghost("rise", { t, ...s.ghost }), st = ST.stall("RISE", t, { lamp: s.lamp ?? 0, roof: s.roof ?? 0, t0: s.t0 ?? 99, steam: 0.4, coal: 0.9 }), man = act("shiro", "RISE", t, { rim: { ...MOON, side: 1 }, ...s.shiro });
  return cam(s, st.back + g.back + st.mid + g.front + g.hand + man.back + man.front + st.front + st.light);
}
// ---------------------------------------------------------------- 11
export function reach(s) {
  const { t } = s, st = ST.stall("REACH", t, { lamp: 0, roof: 1, broken: 0.5, coal: 1, t0: -7 }), g = NG.ghost("reach", { t, ...s.ghost }), man = act("shiro", "REACH", t, { rim: { side: 1, col: E.coalRim, a: 0.8 }, ...s.shiro }), H = g.at.head, dq = s.drop, k = NP.VIEWS.REACH.heads.ghost.k, ch = TH.chime({ ...st.at.chime, t, ...TH.ringing(t, s.ring ?? [], 0.4), lit: 0.1 });
  return cam(s, st.back + g.back + st.mid + ch.svg + g.front + (dq ? SK.drop(H[0] + dq[0] * k, H[1] + dq[1] * k, dq[2] ?? 11, { trail: dq[3] ?? 5 }) : "") + man.back + man.front + g.hand + st.front + st.light);
}
// ---------------------------------------------------------------- 12a, 12b
export function speak(s) { const { t } = s, st = ST.stall("SPEAK", t, { lamp: 0 }), g = NG.ghost("speak", { t, talk: s.talk ?? 0 }); return cam(s, st.back + (st.mid ?? "") + g.back + g.front + st.front + st.light); }
export function lips(s) {
  const { t } = s, st = ST.stall("LIPS", t, { lamp: 0 }), man = act("shiro", "LIPS", t, { under: 1, rim: { ...MOON, side: -1 }, ...s.shiro }), hd = NG.whiteHand({ x: s.hx ?? 1090, y: s.hy ?? 1120, size: 700, ang: -78, side: 1, pose: "open", open: 0.94, ink: 0, under: 0.8, t }), W = hd.wrist, arm = GB.boneArm([[W[0] + 420, W[1] - 420], [W[0] + 260, W[1] - 200], W], 100, hd.w * 0.4, { tendons: 3, seed: 8, owner: "ghost.R", headH: 720 });
  return cam(s, st.back + (st.mid ?? "") + `<rect x="-130" y="-130" width="1340" height="2180" fill="${mix(M.night, E.ink, 0.7)}" opacity=".62"/>` + man.back + man.front + arm.svg + hd.svg + st.front + st.light);
}
// ---------------------------------------------------------------- 13
// its feet stand in ground fog: long flat wisps
function feet(t, y0 = 1486, a = 0.94) { const id = NB.uid("fg"), c = mix(M.fog, M.lane, 0.62); let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".42" stop-color="${c}" stop-opacity="${a}"/><stop offset=".7" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient><rect x="-130" y="${y0 - 130}" width="1340" height="380" fill="url(#${id})"/>`; for (let i = 0; i < 9; i++) { const y = y0 - 34 + i * 19, x = 100 + ((i * 397) % 900) + 26 * Math.sin(t * 0.7 + i * 1.7), w = 300 + 90 * ((i * 5) % 4), h = 14 + 5 * (i % 3); s += `<path d="${NB.smoothPath([[x - w, y], [x - w * 0.55, y - h * 0.8], [x - w * 0.1, y - h * 0.5], [x + w * 0.3, y - h], [x + w * 0.8, y - h * 0.35], [x + w, y + 4], [x + w * 0.4, y + h * 0.7], [x - w * 0.3, y + h * 0.5]], true, 0.6)}" fill="${mix(M.fog, M.lane, 0.5 - 0.03 * i)}" opacity="${0.3 + 0.04 * i}"/>`; } return s; }
export function legs(s) {
  const { t } = s, st = ST.stall("LEGS", t, { lamp: 0, broken: 0.6, roof: 1 }), g = NG.ghost("legs", { t, shut: s.shut ?? 0 }), man = act("shiro", "LEGS", t, { rim: { ...MOON, side: 1 }, ...s.shiro });
  return cam(s, st.back + g.back + (st.mid ?? "") + feet(t) + st.front + g.hand + man.back + man.front + st.light);
}
// ---------------------------------------------------------------- 14
export function chime(s) {
  const { t, u } = s, st = ST.stall("CHIME", t, { lamp: 0, broken: 1, roof: 1 }), g = NG.ghost("chime", { t, u, smile: s.smile, yaw: s.yaw, bottom: 1180 }), c = st.at.chime, hold = g.at.holds;
  const ch = TH.chime({ ...c, ...(hold ? { x: g.at.grip[0], y: g.at.grip[1] } : {}), t, ...TH.ringing(t, s.ring ?? [], 0.25), tilt: s.tilt ?? 0, lit: 0.3 });
  return cam(s, st.back + g.back + feet(t, 1400, 0.9) + st.mid + ch.svg + g.hand + st.front + ch.light + st.light);
}

// ================================================================ the motion
const push = (x, t, a, px, d = [0, 0], rot = 0) => { const u = ss((t - x.t0) / (x.t1 - x.t0)) * 0.5 + 0.5 * clamp((t - x.t0) / (x.t1 - x.t0)); return { z: 1 + a * u, px, d, rot: rot * u }; };
const even = (v) => lerp(v, 0.5 - Math.sin(Math.asin(1 - 2 * v) / 3), 0.6);   // the wipe is slow and EVEN: takes most of the ease out of wipeFace
const shake = (t, f, a) => a * (Math.sin(t * f) + 0.6 * Math.sin(t * f * 1.73 + 1));
const NK = (t, x) => { const a = x.T["7"], b = x.T["8b"] ?? a + 6.3, u = clamp((t - a) / (b - a)); return { z: 1 + 0.05 * u, px: [600, 900] }; };   // one camera through 7 and 8a
const D = {
  "6a": (t, x) => { const q = t - x.t0, l = seg(0.3, 0.85, q); return counter({ t: q, talk: x.talk("L06", t), lamp: [lerp(446, 566, l), lerp(1096, 1010, l) + 4 * Math.sin(q * 3)], shiro: { T: { in: -0.06, look: 0.62 } }, ring: [[0.3, 0.35]], ...push(x, t, 0.04, [600, 1000]) }); },
  "6b": (t, x) => { NB.uid("m"); return marks({ t: t - x.t0, wet: 1, lit: 0.12 + 0.88 * seg(x.t0 + 0.1, x.t0 + 0.8, t), bg: ST.stall("HANDFACE", t, { lamp: 1 }).back, ...push(x, t, 0.06, [540, 900]) }); },
  "7": (t, x) => { const c = x.cues, u = (t - c.neckGo) / (c.neckDone - c.neckGo), v = clamp(u + 0.022 * Math.sin(u * 4 * 2 * Math.PI) * (u > 0 && u < 1 ? 1 : 0)); return neck({ t: t - x.t0, u: lerp(v, ss(v), 0.55), shiro: { talk: x.talk("L07", t), T: { see: 0.15 } }, ring: [[c.neckGo - x.t0 + 1.0, 0.55], [c.neckGo - x.t0 + 1.7, 0.35]], ...NK(t, x) }); },
  "8a": (t, x) => { const o = x.T["7"]; return neck({ t: t - o, u: 1, talk: x.talk("L08", t), shiro: { T: { see: 0.15, stop: x.LINE.L08.at + 0.25 - o } }, ring: [[x.cues.neckGo - o + 1.0, 0.55], [x.cues.neckGo - o + 1.7, 0.35]], ...NK(t, x) }); },
  "8b": (t, x) => {
    const q = t - x.t0, w = x.word("L09", 3) ?? x.t0 + 1, u = seg(w - 0.45, w + 0.1, t), h = [508 + shake(t, 17, 2.2) * u, 1060 + 8 * Math.sin(q * 2.1) - 12 * seg(w + 0.4, x.t1, t)];
    return handface({ t: q, neckU: ss((q - 0.2) / (x.t1 - x.t0)), shiro: { talk: x.talk("L09", t), grips: { R: h }, reachU: u, T: { up: 0 }, look: [0.02, 0.05] }, ...push(x, t, 0.05, [540, 900]) });
  },
  "9": (t, x) => {   // still kind -> the hand -> 1.1 s, forehead to chin -> the ink runs on -> hold
    const w = x.cues.wipe, u = (t - w) / 1.1, inn = 1 - ss((t - w + 0.66) / 0.62), off = ss((u - 0.97) / 0.46);
    return wipe({ t: t - x.t0, u: t < w ? -1 : even(clamp(u)), run: clamp((t - w - 0.95) / 2), hand: t > w - 0.66 && off < 1, hx: 620 * inn + 180 * off, hy: 260 * inn + 720 * off, ha: 14 * inn + 10 * off, talk: x.talk("L10", t), z: 1 + 0.03 * clamp((t - x.t0) / (x.t1 - x.t0)) + 0.17 * seg(w + 0.9, x.t1 + 0.3, t), px: [540, 890] });
  },
  "10": (t, x) => {   // three stops (x.cues.stops = the second it STANDS), a wait after each; the roof breaks over its back; the neck last
    const [a, b, c] = x.cues.stops, s1 = out((t - x.t0 - 0.05) / (a - x.t0 - 0.05)), s2 = seg(b - 0.42, b, t), s3 = clamp((t - c + 0.42) / 0.46) ** 2.1, s4 = clamp((t - c - 0.24) / 0.95), sh = t > c - 0.02 ? 5 * Math.exp(-(t - c) * 7) : 0, bump = t > b - 0.05 ? 3 * Math.exp(-(t - b) * 9) : 0;
    return rise({ t: t - x.t0, ghost: { s1, s2, s3, s4, press: seg(x.cues.faces - 0.35, x.cues.faces + 0.35, t) }, lamp: 1 - seg(x.cues.lampOut, x.cues.lampOut + 0.28, t), roof: seg(c - 0.1, c + 0.1, t), t0: c - x.t0 - 0.06, shiro: { dx: -46 }, ...push(x, t, 0.03, [560, 800], [(sh + bump) * Math.sin(t * 71), (sh + bump) * Math.cos(t * 83)]) });
  },
  "11": (t, x) => {   // the first frame IS the painting; the head sinks the last bit, the hand comes up to his face and waits; three mouths say yes
    const c = x.cues, q = t - x.t0, near = seg(c.hand - 0.15, c.hand + 0.75, t) + 0.22 * seg(c.whisper[0] - 0.2, x.t1, t), wh = c.whisper.map((w) => Math.sin(Math.PI * clamp((t - w + 0.03) / 0.33)));
    const v = clamp((q - 0.5) / 3.4), st = v + 0.03 * Math.sin(v * 22), dy = lerp(-0.34, 0.5, st), du = 0.06 - 0.23 * seg(-0.05, 0.16, dy) * (1 - 0.55 * seg(0.34, 0.5, dy));
    return reach({ t: q, ghost: { u: lerp(0.82, 1, out(q / 0.95)), dy: -64 * (1 - out(q / 1.0)) + 14 * v, near, open: 0.78 + 0.22 * seg(c.hand, c.hand + 0.6, t), whisper: wh, mouth: 0.62 + 0.1 * Math.sin(q * 1.7) - 0.25 * Math.max(wh[1], wh[2]), swing: 9 * Math.sin(q * 1.15) },
      shiro: { T: { back: c.hand - x.t0 - 0.1 }, dx: -18 * near + shake(t, 41, 0.9), dy: shake(t, 53, 0.7) }, drop: v > 0 && v < 1 ? [du, dy, 10, 6] : null, ring: [[0.05, 0.35]], ...push(x, t, 0.15, [430, 1150]) });
  },
  "12a": (t, x) => speak({ t: t - x.t0, talk: x.talk("L13", t), ...push(x, t, 0.08, [540, 1180]) }),
  "12b": (t, x) => {   // the yes is already on his lips
    const q = t - x.t0, L = x.cues.lips, o = seg(L - 0.02, L + 0.7, t), f = 0.5 + 0.5 * Math.sin(q * 26);
    return lips({ t: q, hx: lerp(1330, 1085, ss(q / 1.1)), hy: 1150 + 5 * Math.sin(q * 3), shiro: { expr: { from: "tremble", to: { name: "tremble", mo: 0.2 + 0.07 * f, mw: 1.02, mc: -0.3, tear: 0.6, wet: 1, lid: 0.12, bi: 1.15 }, u: o }, look: [lerp(0.3, 0.75, seg(0.1, 0.4, q)), -0.2], dx: shake(t, 47, 1.2) }, ...push(x, t, 0.09, [520, 1040]) });
  },
  "13": (t, x) => {
    const q = t - x.t0, sl = seg(0.62, 1.15, q), T = { slap: x.cues.slap - x.t0 - 0.17, slide: 0.66, crawl: 1.3 };
    return legs({ t: q, shut: seg(x.cues.emptyHand - 0.45, x.cues.emptyHand + 0.25, t), shiro: { T, ...(q > 1.1 && q < 1.8 ? { blink: 0 } : {}), ...(q < 1.3 ? { dy: -150 * (1 - sl), dx: -84 * (1 - sl) + shake(t, 47, 1) } : {}) }, ...push(x, t, 0.03, [540, 900]) });
  },
  "14": (t, x) => {   // it hangs the chime up, lets go, listens; then the smooth head turns to where he runs
    const c = x.cues, p = [[x.t0, 0], [c.chime14, 0.42], [c.headTurn, 0.55], [c.headTurn + 0.8, 0.78], [c.headTurn + 1.25, 0.96], [x.t1, 1]]; let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const u = lerp(p[i][1], p[i + 1][1], clamp((t - p[i][0]) / (p[i + 1][0] - p[i][0])));
    return chime({ t: t - x.t0, u, tilt: 34 * (1 - seg(x.t0 + 0.15, x.t0 + 1.05, t)), ring: [[c.chime14 - x.t0, 0.9]], z: 1 + 0.03 * clamp((t - x.t0) / 3.5) + 0.15 * seg(c.headTurn - 0.1, x.t1 + 0.2, t), px: [330, 900], d: [40 * seg(c.headTurn - 0.1, x.t1 + 0.2, t), 0] });
  },
};
export const draw = (shot, t, x) => D[shot](t, x);
