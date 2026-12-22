// The Red Envelope: PART C, shots 25-35: the bargain, the fire, the last picture. SC (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./legend-re-scene-fire.mjs";     the board does RE.resetIds() + RE.mood(...) first
//   SC.draw(shot, t, x)      -> the svg body (set, people, light). x = the board's kit; read: x.s, x.d, x.framing, x.f0, x.f1, x.talk, x.word, x.voEnd, x.t0
//   SC.stateOf(shot, t, x)   -> plain state { fr, ... }: bend it, then SC.frame(state, t)
//   HAS = the shots that stand.
//   FRAMINGS (state.fr): last (35) | back (34) | floor, meiclose (33, 27) | exit (29, 31, 32) | rage (30) | face (25, 28B) | slides (28A) | two (26, from legend-re-scene-hug.mjs)
//   Every state: push = scale of the whole picture about at = [x, y], dx, dy = shift (one <g>, nothing slides against anything).
//   tk(t, [[time, value | [..]], ...]) = an eased track; go = 0..1 with one small settle; ex = expression changes; seg = eased 0..1.
// Pure functions of t. No random, no clock.
// ===================================================================
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
import * as RH from "./legend-re-home.mjs";
import * as RX from "./legend-re-props.mjs";
import * as RC from "./folklore/cast/re-closeups.mjs";
import * as PA from "./folklore/cast/re-paper.mjs";
import * as MEI from "./folklore/cast/paper-bride.mjs";
import { junBody, linBody, duoBack, duoTear } from "./folklore/cast/re-bodies.mjs";
import { junHead, linHead, blinkAt } from "./folklore/cast/re-heads.mjs";
import { parent } from "./folklore/cast/re-parents.mjs";
const { M, E, clamp, lerp, hash, mix } = RE, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.24) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);
const step = (t, a, f = 5) => ease((t - a) * 30 / f);                                   // one paper step: f frames, then dead still
const blinks = (t, seed, no = []) => (no.some(([a, b]) => t > a - 0.1 && t < b) ? 0 : blinkAt(t, seed));

// ---------- light on living people: violet shadow side away from the light, one 4 px rim inside the ink on its side. dir 1 = light from screen right
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = RE.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 30) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.4)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${o.moon ? "#0e0b2c" : "#2a1240"}" flood-opacity="${r1(0.42 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 7}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? (o.moon ? E.moonRim : E.rim)}" flood-opacity="${o.rim ?? 0.85}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.push ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${RP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const past = (f) => f;                                                                  // reads better at the call: past: past((t) => ({...}))

// =====================================================================================================================================
// FRAMINGS
// =====================================================================================================================================
const FR = {};

// 35: key-I8. Jun all paper and still, Lin alive at his shoulder. The fire starts at his cuff: one front eats toward the fingers, one up the sleeve; between them black paper.
FR.last = (s, t) => {
  const [jx, jy] = s.j, k = s.k, q = k / 295, K = (x, y) => [jx + (x - 430) * q, jy + (y - 410) * q], R = RH.home("LAST", t, { after: 1, lampOn: false, lamp: 0, ...s.room });
  const bj = junBody("paperSit", { k, head: [jx, jy], light: 1, t: 0, near: { top: true } }), hJ = junHead({ ...bj.at.headAt, t: 0, light: 1, expr: "empty", paper: 1, from: "neck", ...s.jh });
  const Lp = s.lin, bl = linBody("behind", { k: 275 * q, head: K(...(Lp.head ?? [250, 450])), light: 1, t, seed: 2, sway: Lp.sway ?? 0, lean: Lp.lean ?? 0, sh: Lp.sh ?? 0, near: { wrist: K(...(Lp.wrist ?? [226, 944])), ang: Lp.ang ?? 5 } });
  const hL = linHead({ ...bl.at.headAt, x: bl.at.headAt.x + (Lp.dx ?? 0) * k, y: bl.at.headAt.y + (Lp.dy ?? 0) * k, roll: bl.at.headAt.roll + (Lp.roll ?? 0), t, seed: 2, light: 1, braid: { side: "front" }, ...s.lh });
  // the burning arm: lines in key px. f0..1 how far the front toward the fingers has come, g 0..1 up the sleeve
  let arm = bj.hands; const f = s.fire ?? 0;
  if (f > 0) {
    const a = lerp(0, 1, f), xl = lerp(438, 352, a), xr = lerp(452, 560, a), yr = lerp(0, -70, a);
    const left = [[xl + 26, 890], [xl + 10, 935], [xl - 4, 985], [xl - 16, 1040], [xl - 30, 1090]].map((p) => K(...p)), right = [[430, 868 + yr * 0.4], [lerp(440, 500, a), 862 + yr * 0.4], [xr - 14, 880 + yr * 0.5], [xr + 4, 950 + yr * 0.4], [xr + 10, 1000], [xr + 14, 1060]].map((p) => K(...p));
    const e = { t, k: k * 0.7, wide: 1.45, sparks: 4, flames: s.flames ?? 0 };
    const cut = RE.uid("c"), mid = K((xl + xr) / 2, 0)[0];                             // two halves of one drawing, each with its own front
    arm = `<clipPath id="${cut}a"><rect x="-300" y="0" width="${r1(mid + 300)}" height="2300"/></clipPath><clipPath id="${cut}b"><rect x="${r1(mid - 1)}" y="0" width="1600" height="2300"/></clipPath>`
      + `<g clip-path="url(#${cut}b)">${PA.burnAway({ ...e, svg: bj.hands, line: right, side: K(640, 900), seed: 7, keep: true })}</g><g clip-path="url(#${cut}a)">${PA.burnAway({ ...e, svg: bj.hands, line: left, side: K(250, 985), seed: 4, keep: true })}</g>`;
  }
  const people = hJ.back + lit(hL.back + bl.back + bl.front, { dir: 1, moon: true, amt: 0.7 }) + bj.back + bj.front + hJ.front + lit(hL.front, { dir: 1, moon: true, amt: 0.6, col: f > 0.2 ? E.rim : null });
  const glow = f > 0 ? `<radialGradient id="${s.gid = RE.uid("g")}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${r1(0.5 * clamp(f * 2) * 100) / 100}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(K(455, 960)[0])}" cy="${r1(K(455, 960)[1])}" rx="${r1((320 + 280 * f) * q)}" ry="${r1((260 + 320 * f) * q)}" fill="url(#${s.gid})" style="mix-blend-mode:screen"/>` : "";
  const tab = s.table ?? [1, 0, 0];
  return shell(s, R.back + people + `<g transform="translate(${tab[1]} ${tab[2]}) scale(${tab[0]})">${R.mid}</g>` + arm + lit(bl.hands, { dir: 1, moon: !f, amt: 0.7, sh: 16 }) + glow + R.front + R.light + (s.ash ? PA.scraps(t - s.ash.t0, { mode: "fall", n: 15, seed: 5, k: k * 0.95, from: [60, 330, 1040, 1250], spread: 0.01, ...s.ash }) : ""));
};

// =====================================================================================================================================
// STATES: SHOT-SPEC typed into keys
// =====================================================================================================================================
const ST = {};
ST[35] = (t, x) => {
  const s = x.s, d = x.d, w = (n, f) => (x.word("L30", n) ?? x.t0 + f) - x.t0, say = w("Say", 1.6);
  const cam = seg(s, 0.75, 1.75), lift = go(s, say + 0.05, say + 0.5, 0.05), roll = -10 * lift;
  const fire = clamp((s - 0.4) / 1.6) * 0.1 + ease((s - 2.0) / Math.max(0.8, d - 1.9)) * 0.9;
  return { fr: "last", j: [664, 716], k: 412, push: lerp(2.15, 1.0, cam) + 0.035 * seg(s, 1.7, d), at: [540, 1000], dx: lerp(0, 0, cam), dy: lerp(-1010, 0, cam), table: [1.12, -40, -400], fire,
    jh: { look: [0, 0].map((v, i) => (s > 1.8 ? [0.0, 0.0][i] : [0.5, 0.75][i])) },
    lin: { roll, dx: -0.05 * lift, dy: -0.06 * lift, sh: 0.1 * Math.sin(s * 1.6), sway: slow(t, 0.3) * 0.4 },
    lh: { expr: ex(s, [[0, "relief"], [say, "worry"]], 0.3), talk: x.talk("L30", t), look: [lift, -0.15 * lift], yaw: lerp(35, 46, lift), blink: s > say ? blinks(t, 3) : 0 },
    ash: { t0: x.t0 - 3 } };
};

export const HAS = [35];
export const stateOf = (shot, t, x) => ST[shot](t, x);
export const frame = (s, t) => FR[s.fr](s, t);
export const draw = (shot, t, x) => frame(stateOf(shot, t, x), t);
