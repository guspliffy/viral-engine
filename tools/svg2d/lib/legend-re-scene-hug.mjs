// The Red Envelope: HOME, THE RING AND THE HUG, shots 11-24. SB (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SH from "./legend-re-scene-hug.mjs";      the board does RE.resetIds() + RE.mood() first
//   SH.draw(shot, t, x) -> svg body (set, people, light; the board adds mood, grade, vignette, grain, captions).   HAS = the shots that stand.   x = the board's kit (kitAt).
//   SH.two(st)          THE CAMERA OF SHOT 12, used again in 26. st = { t, z = 1 (push), at = [540, 1000] (its middle), dx, dy, room: { RH.home options: dip, lamp, door ... },
//                         behind: people BEHIND the table, front: people BEFORE the table, over: svg on top of everybody (before the set's front and light) }
//                         behind / front = a string | [ { svg, dir: 1 | -1 (the lamp is on screen right | left of this person), amt (1), rim (.9), raw: true (no light pass), feet: [[x, y, w], ...] (contact shadows) }, ... ] | (R) => one of these.
//                         TWO.jun, TWO.woman, TWO.linBehind = head centres + k (= RP.VIEWS.TWO.people). TWO.push(u) = the push of shot 12: { z, at } for u 0..1.
//   SH.lin(pose, st, head) | SH.jun(pose, st, head) -> { svg, b, h }   one whole person (body of re-bodies + head of re-heads, in the right order). head.droll / dyaw are added to the pose's own. head.mid = svg between body and hands (a held thing).
//   SH.lit(svg, { dir, amt, rim, sh, moon })  the light pass over a person.   SH.tk / ex / go / seg = eased tracks.
//   e.g. 26:  SH.two({ t, ...SH.TWO.push(x.u), room: { dip }, behind: [{ svg: SH.lin("stand", {...}).svg, dir: 1 }], front: [{ svg: SH.jun("kneel", { head, k, u: 1, beg: 1, t }, { expr: "plead" }).svg, dir: 1 }, { svg: MEI.bride("stand", {...}).svg, dir: -1 }] })
// Pure functions of t. No random, no clock. Never an absolute board time: x.s, x.d, x.u, x.word().
// ===================================================================
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
import * as RH from "./legend-re-home.mjs";
import * as RX from "./legend-re-props.mjs";
import * as RC from "./folklore/cast/re-closeups.mjs";
import * as RB from "./folklore/cast/re-bodies.mjs";
import * as MEI from "./folklore/cast/paper-bride.mjs";
import { junHead, linHead, blinkAt } from "./folklore/cast/re-heads.mjs";
const { M, E, clamp, lerp, hash, mix } = RE, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);

// ---------- light on people: a soft violet shadow side away from the lamp, one 4 px rim just inside the ink on the lamp's side. Crisp, never a veil.
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = RE.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 26) * dir, moon = o.moon;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${moon ? "#0e0b2c" : "#2a1240"}" flood-opacity="${r1(0.46 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${moon ? E.moonRim : o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.9}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${RP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };

// ---------- one whole person
function person(bf, hf, pose, st, ho = {}) { const b = bf(pose, st), at = b.at.headAt, { droll = 0, dyaw = 0, mid = "", ...o } = ho, h = hf({ t: st.t ?? 0, seed: st.seed ?? 1, light: st.light, ...at, ...o, yaw: (o.yaw ?? at.yaw) + dyaw, roll: (o.roll ?? at.roll) + droll }); return { b, h, svg: h.back + b.back + b.front + h.front + b.handsUnder + mid + b.hands }; }
export const jun = (pose, st, ho) => person(RB.junBody, junHead, pose, { seed: 1, ...st }, ho);
export const lin = (pose, st, ho) => person(RB.linBody, linHead, pose, { seed: 2.3, ...st }, { braid: { side: "front" }, ...ho });

// =====================================================================================================================================
// TWO: key-I6, the camera of 12 and 26
// =====================================================================================================================================
const VT = RP.VIEWS.TWO.people;
export const TWO = { ...VT, push: (u) => ({ z: lerp(1.02, 1.075, ease(u)), at: [540, 1000] }) };
const layer = (q, R) => { if (typeof q === "function") q = q(R); if (!q) return ""; if (typeof q === "string") return q; return q.map((p) => (p.feet ?? []).map(([x, y, w]) => R.shadowUnder(x, y, w)).join("") + (p.raw ? p.svg : lit(p.svg, p))).join(""); };
export function two(st) {
  const R = RH.home("TWO", st.t ?? 0, st.room ?? {});
  return shell({ z: 1, at: [540, 1000], ...st }, R.back + layer(st.behind, R) + R.mid + layer(st.front, R) + (typeof st.over === "function" ? st.over(R) : st.over ?? "") + R.front + R.light);
}

// =====================================================================================================================================
// the shots
// =====================================================================================================================================
const S = {};
S[12] = (t, x) => {
  const s = x.s, [jx, jy, jk] = VT.jun, [wx, wy, wk] = VT.woman, w1 = x.word("L13", 1) - x.t0;
  const J = jun("kneel", { head: [jx, jy], k: jk, t, u: lerp(0.86, 1, go(s, 0, 0.34)), lean: tk(s, [[0, 0], [0.4, 2], [x.d, 4]]) }, { expr: ex(s, [[0, "honest"], [0.2, "love"]]), look: [0.5, -0.6], talk: x.talk("L13", t), blink: blinkAt(t, 1) });
  const g = go(s, 0.06, 0.5, 0.05), m = [wx - 0.14 * wk, wy + 0.36 * wk], W0 = [wx - 0.5 * wk, wy + 1.55 * wk], W1 = [m[0] + 0.24 * wk, m[1] + 0.36 * wk];
  const L = lin("stand", { flip: true, head: [wx, wy], k: wk, t, lean: tk(s, [[0, 5], [0.45, -2], [x.d, 3]]), sh: 0.5 * g, near: { pose: "rest", to2: "flat", u: g, wrist: mixV(W0, W1, g), ang: lerp(-190, -112, g), side: -1, bend: 1, top: true, l: [lerp(0.8, 0.44, g), lerp(0.75, 0.64, g)], fore: lerp(0.9, 0.55, g) } },
    { pitch: 15, droll: tk(s, [[0, 0], [0.5, -5], [x.d, -3]]), expr: "joy", look: s < 0.55 ? [-0.7, 0.6] : [-0.4, 0.8], tears: seg(s, w1, x.d + 0.6) * 0.5, blink: blinkAt(t, 2.3) });
  return two({ t, ...TWO.push(x.u), front: [{ svg: L.svg, dir: -1, feet: [[wx, wy + 5.86 * wk, 1.1 * wk]] }, { svg: J.svg, dir: 1, feet: [[jx + 60, 1838, 330]] }] });
};

// ---------- HUG (15, 16): one camera. couple = duoHug's options, mei = bride("unfold") options or null
const VH = RP.VIEWS.HUG.people;
export function hug(st) {
  const t = st.t, R = RH.home("HUG", t, st.room ?? {}), [x, y, k] = VH.jun, c = st.couple ?? {}, L = { dir: 1, sh: 20, ...st.lit };
  const D = RB.duoHug({ x, y, k, t, light: 1, ...c });
  let mei = ""; if (st.mei) { const [mx, my, mk] = VH.mei, b = MEI.bride("unfold", { x: mx, y: my, k: mk, t, tall: 1, ...st.mei }); mei = R.shadowUnder(b.at.foot?.[0] ?? mx, (b.at.foot?.[1] ?? 1465) - 4, 2.1 * mk, { a: 0.55 }) + lit(b.svg, { dir: 1, sh: 22, ...st.meiLit }); }
  return shell({ at: [540, 960], ...st }, R.back + mei + lit(D.svg, L) + R.mid + R.front + R.light);
}
const bump = (s, a, len = 0.34) => { const u = (s - a) / len; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.pow(u, 0.6)) ** 1; };
S[15] = (t, x) => {
  const s = x.s, dip = 0.45 * bump(s, x.d - 0.55, 0.42);
  return hug({ t, z: lerp(1.36, 1.4, ease(x.u)), at: [215, 1190], room: { dip }, couple: { u: 0.18 + 0.82 * clamp(s / 0.5), lag: -0.8 * bump(s, 0.3, 0.7), sway: 0.7 * slow(s, 0.32), glint: clamp((s - 0.75) / 0.5), jun: { expr: ex(s, [[0, "startled"], [0.22, "bliss", 0.3]]), droll: 1.2 * slow(s, 0.3, 1) }, lin: { expr: ex(s, [[0, "joy"], [0.3, "bliss", 0.25]]), droll: 1.5 * slow(s, 0.3, 0.4) } } });
};
S[16] = (t, x) => {
  const s = x.s, dur = x.d - 0.3, u = clamp(0.045 + 0.955 * s / dur), at = (q) => (q - 0.045) / 0.955 * dur, F = [0, at(0.26), at(0.5), at(0.72)], dip = Math.max(...F.map((a, i) => (0.35 + 0.07 * i) * bump(s, a, 0.4)));
  const stops = [0.22, 0.46, 0.68, 0.88].map((q) => x.t0 + at(q));
  return hug({ t, z: lerp(1, 1.045, ease(x.u)), at: [560, 1200], room: { dip }, mei: { u, stops }, couple: { u: 1, sway: 1.1 * slow(s, 0.3, 0.6), lag: 0.25 * slow(s, 0.3, -0.4), jun: { expr: "bliss", droll: 1.4 * slow(s, 0.3, 0.2) }, lin: { expr: "bliss", droll: 1.6 * slow(s, 0.3, 0) } } });
};

export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { return S[shot](t, x); }
