// The empty seat: THE FILM, shots 18-32 (the small one, the sigh, what it costs, the gold morning, the trap). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per shot, S[n](t, s, x): s = seconds in the shot, all words through x.word / x.voEnd. benchFrame, cutFrame, ringFrame come from scene a.
//   seatFrame(st)  the empty place, night (24) and day (30B): the same camera. st = { t, wiped 0..1, hand: greyHand options, sides: false, things: svg }
//   doorFrame(st)  Elin at the keyhole, near (19B, 22): { t, set: {}, elin: {}, after: svg | (R, at) => svg, z, at }
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import * as CH from "./legend-yw-church.mjs";
import * as YC from "./legend-yw-cong.mjs";
import * as WO from "./legend-yw-wood.mjs";
import * as HO from "./legend-yw-home.mjs";
import * as PP from "./legend-yw-people.mjs";
const { M, E, INK, clamp, lerp, mix, hash, uid } = YW, V = YP.VIEWS, f1 = (v) => Math.round(v * 10) / 10, P = ([x, y, k]) => ({ x, y, k }), mixV = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

import { cutFrame, benchFrame, ringFrame, eyePatch, drops, ease, seg, lin, go, tk, ex, push } from "./legend-yw-scene-a.mjs";
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));   // 0 .. 1 .. 0
const kick = (t, a, d) => (t < a || t > a + d ? 0 : (1 - (t - a) / d) ** 2);                 // 1 at a, 0 at a + d
const all = (R, a = "", b = "") => R.back + a + (R.mid ?? "") + b + (R.front ?? "") + R.light;
const miss = (n, p) => { if (typeof process !== "undefined" && process.env.SB_MISS) for (const [k, v] of Object.entries(p.miss ?? {})) if (v > 12) console.error("MISS", n, k, Math.round(v)); return p; };
const who = (n, w, o) => miss(`${n} ${w}`, PP.person(w, o));

// ---------------------------------------------------------------- small things
// crumbs of frost (or dust in the sun) that hop off a place: u = seconds since the hit
function hop([x, y], w, s, n, sd, col, v = 1) { if (s <= 0 || s > 0.7) return ""; let d = ""; for (let i = 0; i < n; i++) { const e = (hash(sd + i * 3.3) - 0.5) * 2, vx = e * 260 * v, vy = -(170 + 260 * hash(sd + i * 1.7)) * v, r = (3 + 5 * hash(sd + i * 5.1)) * (1 - s / 0.75), px = x + e * w * 0.5 + vx * s, py = y + vy * s + 1100 * s * s; if (s > 0.12 && py > y + 14) continue; d += `M${f1(px - r)} ${f1(py)}l${f1(r)} ${f1(-r * 0.8)}l${f1(r)} ${f1(r * 0.7)}l${f1(-r)} ${f1(r * 0.8)}Z`; } return d ? `<path d="${d}" fill="${col}"/>` : ""; }

// a shaft of light that falls on a place of the plank: x, y = its middle, w = half its width
function shaft(x, y, w, a, col, top = 0.4, lean = 60) { if (a < 0.01) return ""; const id = uid("s"), q = (l) => l.map((p) => p.map(f1).join(" ")).join("L"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="${y - 760}"><stop offset="0" stop-color="${col}" stop-opacity="${f1(top * 100) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><g opacity="${f1(a * 100) / 100}" style="mix-blend-mode:screen"><path d="M${q([[x - w, y], [x + w, y], [x + w * 0.72 + lean, y - 760], [x - w * 0.72 + lean, y - 760]])}Z" fill="url(#${id})"/><path d="M${q([[x - w, y], [x + w, y], [x + w + 16, y + 26], [x - w - 16, y + 26]])}Z" fill="${col}" opacity=".5"/></g>`; }

// the dark behind the empty place: the people in front sink back, the wood stays clear (goes in `on` of benchFrame: before the last bench is drawn)
const gapDark = (a) => { if (a < 0.01) return ""; const id = uid("s"), c = mix(M.wallD, INK, 0.7); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="740" x2="0" y2="1120"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="1"/></linearGradient><path d="M330 740H770V1442H330Z" fill="url(#${id})" opacity="${f1(a * 100) / 100}"/>`; };

const S = {};
// ================================================================ 24, 30B: THE SEAT, one camera
export function seatFrame(st) {
  const day = st.day ? 1 : 0, R = CH.church("SEAT", { t: st.t, wiped: st.wiped ?? 1, ...(st.set ?? {}) }), h = YC.greyHand({ k: 430, t: st.t, alive: !!day, pose: "pat", u: 0, ...st.hand }), sides = YC.seatSides ? YC.seatSides({ dead: 1 - day, t: st.t }) : "";
  return push({ z: st.z, at: st.at ?? [540, 1180] }, all(R, "", (typeof sides === "string" ? sides : sides.svg) + (st.things ?? "") + h.svg + (st.over ?? "")));
}
S[24] = (t, s, x) => {   // wipes the frost off in two strokes, pats twice on "dies this year", lies still
  const [p1, p2] = x.pats.map((q) => q - x.t0), w = 0.5 * seg(s, 0.2, 0.64) + 0.5 * seg(s, 0.74, 1.2), at = CH.wipeAt(w), home = [545, 1172], k = seg(s, 1.16, p1 - 0.26), pos = mixV([at[0] + 20, at[1] + 4], home, k);
  return seatFrame({ t, wiped: w, z: 1 + 0.035 * ease(x.u), hand: { x: pos[0], y: pos[1], u: YC.patU(s, p1, p2) }, over: hop([500, 1250], 260, s - p1, 16, 3, M.frostL) + hop([500, 1250], 260, s - p2, 16, 9, M.frostL) });
};
// ================================================================ 20: THE SIGH
S[20] = (t, s, x) => {
  const q = (x.word("L15", 0) ?? x.t0 + 0.5) - x.t0, R = CH.church("SIGH", { t }), u = tk(s, [[q - 0.35, 0], [q, 0.3], [q + 0.55, 0.52], [q + 0.95, 0.7], [q + 1.25, 1]]), gone = q + 1.12;
  const p = PP.sighFace({ u, t, tearFrost: 1, x: 215 - 14 * seg(s, gone + 0.05, gone + 0.3), pitch: -1.5 * bump(s, q - 0.3, q + 0.9), shrug: 0.35 * bump(s, q - 0.4, q + 0.5) - 0.2 * seg(s, q, q + 0.7), light: { from: R.at.keyhole, col: E.greenL, a: 0.3 } });
  const c = (s - q) / (gone - q), cu = clamp(0.55 * c + 0.45 * c * c * c), sq = seg(cu, 0.7, 0.95), into = R.at.into, m = p.at.mouth;
  const cl = uid("s"), hole = (b) => (sq > 0.01 && b ? `<clipPath id="${cl}"><path d="M-200 0H${into[0] - 52}V1920H-200Z"/><path d="${R.at.hole}"/></clipPath><g clip-path="url(#${cl})">${b}</g>` : b);   // it really goes INTO the iron
  const cloud = c > 0 && c < 1.12 ? PP.sighCloud({ u: cu, t, k: 112, squeeze: sq * 1.05, a: 1 - lin(c, 0.98, 1.1), path: [[m[0] + 6, m[1] - 4], [lerp(m[0], into[0], 0.5), 1100 + 8 * hz(t, 0.6)], [into[0] - 6, into[1] + 34]] }) : "";
  return push({ z: 1 + 0.05 * ease(x.u), at: [650, 1030] }, R.back + R.mid + p.svg + hole(cloud) + (R.front ?? "") + R.light);
};
// ================================================================ 19B, 22: ELIN AT THE KEYHOLE, near
export function doorFrame(st) {
  const R = CH.church("DOOR", { t: st.t, ...(st.set ?? {}) }), [rx, ry, r] = R.at.ring, p = st.elin ? who("door", "elin", { ...P(V.DOOR.people.elin), yaw: 66, headYaw: 80, t: st.t, tear: 1, tearFrost: 1, wetR: 1, frostR: 0.7, ...st.elin, hands: { L: { at: [rx - 14, ry + r - 6], pose: "grip", z: 0.3, aim: [1, -0.1] }, ...(st.elin.hands ?? {}) } }) : null;
  return push({ z: st.z, at: st.at ?? [560, 1000], dx: st.dx, dy: st.dy }, R.back + R.mid + (p ? p.front + p.hands + (st.patch ? eyePatch(p.at, V.DOOR.people.elin[2], st.patch) : "") : "") + (typeof st.after === "function" ? st.after(R, p) : st.after ?? "") + R.light);
}
const DR = [800, 1210, 100];   // the ring of DOOR: an oval, .6 as wide as high
// the wet red mitten that stays on the iron: the hand slips out of it (u of slipOut)
const onRing = (o) => PP.mitten({ x: DR[0] - 12, y: DR[1] + 92, k: 176, state: "hang", ang: -84, wet: 1, frost: 1, ...o }).svg;
S[22] = (t, s, x) => {   // the mitten leaves her lips and goes down to her side, THEN the bare hand slips out, stays alone in the air, she looks at it, and goes
  const n = x.word("L16", 2) - x.t0, sm = n + 0.12, d0 = n - 0.1, slip = n + 0.37, out = slip + 0.3, off = out + 0.36, creak = Math.max(off + 0.75, x.d - 0.5), dark = bump(s, creak - 0.02, creak + 0.36);
  const u = seg(s, slip, out), see = seg(s, slip + 0.12, out + 0.05) * (1 - seg(s, off - 0.06, off + 0.12)), tu = seg(s, off - 0.06, off + 0.3), go1 = clamp((s - off) / 0.85), X = 400 - 1050 * go1 * go1 * (1.5 - 0.5 * go1), walk = s > off, dn = seg(s, off - 0.04, off + 0.34), hand = mixV(mixV([DR[0] - 14, DR[1] + 94], [668, 1120], u), [X - 60, 1680], dn), up = Math.sin(Math.PI * u);
  const L = seg(s, d0, d0 + 0.46), an = lerp(-132, 84, L) * Math.PI / 180, low = [lerp(583, X + 134, L) + 95 * Math.sin(Math.PI * L), lerp(1031, 1735, L)];
  const elin = X > -330 ? { x: X, yaw: lerp(66, -78, tu), headYaw: lerp(tk(s, [[0, 80], [0.5, 74], [n, 74]]) - 14 * see, -80, tu), pitch: 9 * see, ...(walk ? { pose: "tiptoe", step: 0.12 + (400 - X) / 520, ground: 2390 } : {}), bareR: s > slip, ...(s > n - 0.1 ? { blink: 0 } : {}), hold: 1 - seg(s, n, sm), shrug: 0.6 * (1 - seg(s, n, sm + 0.2)), look: mixV(tk(s, [[0, [0.6, 0]], [0.5, [0.2, -0.3]], [0.95, [0.8, 0]], [sm, [0.5, 0.1]]]), [0.55, 0.75], see),
    expr: ex(s, [[0, "holdBreath"], [sm, "smile", 0.25]]), hands: { L: { at: [hand[0] - 34 * up, hand[1]], pose: s > slip ? "flat" : "grip", palm: s > slip ? "us" : undefined, z: lerp(0.3, 0.12, dn), aim: mixV(mixV([1, -0.1], [0.42, -0.9], u), [-0.25, 0.95], dn) }, R: s < d0 ? { pose: "mouth" } : { at: low, pose: "rest", z: lerp(0.5, 0, L), aim: [Math.cos(an), Math.sin(an)], over: L < 0.35 } } } : null;
  return doorFrame({ t, z: 1 + 0.16 * seg(s, off + 0.2, x.d), at: [860, 1230], set: { beam: 1 - 0.95 * dark, shake: Math.max(kick(s, creak, 0.5), 0) }, elin, patch: 1 - tu, after: s > slip ? onRing({ t }) : "" });
};
// ================================================================ 25: THE MITTEN IS PULLED IN
S[25] = (t, s, x) => {
  const ang = 25 * go(s, 0.2, 0.42, 0.12) * (1 - 0.3 * seg(s, 1.25, 1.42)), crack = seg(s, 0.5, 0.72) * (1 - seg(s, 1.32, 1.4)), pull = 0.16 * seg(s, 0.7, 0.82) + 0.34 * seg(s, 0.86, 1.05) + 0.5 * lin(s, 1.05, 1.28) ** 1.5;
  return ringFrame({ t, ang, crack, z: 1 + 0.04 * ease(x.u), at: [700, 1100], set: { shake: kick(s, 1.38, 0.3) + 0.4 * kick(s, 0.2, 0.25) }, mid: (q) => { const [rx, ry] = q.R.at.ring, F = PP.mitten({ x: 0, y: 0, k: 359, state: "hang", ang: -62, lt: -1, wet: 1, frost: 1, t }).svg, a = lerp(ang * 0.7, 74, seg(pull, 0, 0.55)), p = [lerp(rx - 77, 1190, pull), lerp(ry + 190, 1090, seg(pull, 0, 0.6))]; return (s > 0.7 ? PP.redThreads({ ring: q.R.at.ring, t, at: 112 + ang, wind: 0.5 * bump(s, 0.7, 1.4), grow: seg(s, 0.72, 1.15) }) : "") + `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(a)}) scale(1 ${f1(100 - 24 * seg(pull, 0.3, 0.7)) / 100})">${F}</g>`; } });
};
// ================================================================ 26: MORNING. He is well
S[26] = (t, s, x) => {   // she sits leaning to him, hands in her lap; the arms go round him in .6 s, the bodies follow
  const w = (n) => x.word("L19", n) - x.t0, hu = w(2) + 0.16, H = seg(s, hu, hu + 0.42), A = seg(s, hu - 0.16, hu + 0.42), B = seg(s, hu - 0.08, hu + 0.46), rock = H * hz(s - hu, 0.95), R = HO.home("BED", { t }), st = bump(s, -0.6, w(1) + 0.1), arc = Math.sin(Math.PI * A), near = seg(s, w(0) + 0.1, w(1) + 0.2);
  const a = who("26", "axel", { x: lerp(330, 425, H) + 13 * rock, y: lerp(930, 905, H) - 40 * st + 14 * (1 - seg(s, 0, 0.3)), k: 288, t, yaw: lerp(30, 62, H), headYaw: lerp(44, 34, H), roll: lerp(-8 * st, 8, H) + 4 * rock, pitch: -6 * st, legs: false, expr: ex(s, [[0, "sleepy"], [w(1) - 0.1, "hungry", 0.15], [hu + 0.05, "laugh", 0.2]]), talk: x.talk("L19", t), shake: 0.5 * H,
    hands: { L: { at: mixV(mixV([262, 1228], [118, 720], st), [620, 1262], B), pose: st > 0.5 ? "fist" : "rest", z: lerp(0.6, 0.4, st), aim: mixV(mixV([0.8, 0.5], [-0.2, -1], st), [1, 0.05], B) }, R: { at: mixV(mixV([470, 1222], [560, 690], st), [650, 1215], B), pose: st > 0.5 ? "fist" : "rest", z: lerp(0.6, lerp(0.55, 0.4, st), Math.max(B, st)), aim: mixV(mixV([0.7, 0.5], [0.2, -1], st), [1, 0.05], B) } } });
  const e = who("26", "elin", { x: lerp(lerp(738, 716, near), 640, H) + 16 * rock, y: 800, k: 288, t, yaw: -36, headYaw: lerp(-52, -30, H), lean: -5 * near * (1 - H), roll: -10 * H + 4 * rock - 3 * near * (1 - H), wear: "home", pose: "sit", bareR: true, expr: ex(s, [[0, "worried"], [w(0) + 0.2, "relief", 0.3], [w(2) + 0.05, "laugh", 0.2]]), shake: 0.5 * H + 0.3 * bump(s, w(2), hu + 0.3),
    hands: { L: { at: mixV([600 - 40 * arc, 1352], [445 + 13 * rock, 1205], A), pose: "rest", z: lerp(0.75, 0.5, A), swing: 60, aim: mixV([-0.7, 0.45], [-1, 0], A) }, R: { at: mixV([690 - 30 * arc, 1366], [405 + 13 * rock, 1167], A), pose: "rest", z: lerp(0.8, 0.74, A), aim: mixV([-0.9, 0.3], [-1, 0.12], A) } } });
  return push({ z: 1 + 0.05 * ease(x.u), at: [520, 960] }, R.back + HO.inBed(a.front) + R.mid + (H > 0.3 ? a.hands : "") + e.front + (H > 0.3 ? "" : a.hands) + e.hands + (R.front ?? "") + R.light);
};
// ================================================================ 27: SHE GOES AHEAD
S[27] = (t, s, x) => {
  const ahead = x.word("L20", 2) - x.t0, end = x.voEnd("L20") - x.t0, R = HO.home("HOMEDOOR", { t }), [x0, y0, x1] = V.HOMEDOOR.door, [gx, gy, k] = V.HOMEDOOR.people.grandma, tu = seg(s, end - 0.02, end + 0.3), wk = clamp((s - end - 0.12) / 1.15), dx = 300 * wk ** 1.35, id = uid("s");
  const base = { x: gx + dx, y: gy, k, t }, c = YC.granny({ ...base, x: gx, pose: "stand", yaw: -8 }).at.clasp, cl = seg(s, ahead - 0.32, ahead) * (1 - seg(s, ahead + 0.34, ahead + 0.62)), h = (S1) => ({ at: mixV([c[0] + S1 * 0.3 * k, c[1] + 0.95 * k], [c[0] + S1 * 0.32 * k, c[1] + 0.24 * k], cl), aim: S1 < 0 ? -32 : 212 });
  const gr = YC.granny({ ...base, pose: wk > 0 ? "walk" : "stand", step: dx / 62, yaw: lerp(-8, 58, tu), headYaw: lerp(-10, 62, seg(s, end + 0.02, end + 0.26)), expr: "kind", talk: x.talk("L20", t), glint: bump(s, ahead - 0.04, ahead + 0.5), ...(tu < 0.5 ? { hands: { L: h(-1), R: h(1) } } : {}) }).svg;
  const r = hz(s, 0.85, 0.6), gig = 0.55 + 0.25 * hz(s, 0.6), D = 9 * r;
  const kids = PP.group([{ who: "axel", x: 375 + D, y: 1190, k: 295, yaw: 62, headYaw: 34, roll: 8 + 4 * r, expr: "laugh", z: 0.14, shake: gig, t, hands: { R: { at: [560 + D, 1480], pose: "rest", z: -0.3, aim: [1, 0] }, L: { at: [590 + D, 1535], pose: "rest", z: 0.55, aim: [1, 0.05] } } }, { who: "elin", x: 580 + D * 1.3, y: 1085, k: 295, yaw: -62, headYaw: -30, roll: -10 + 4 * r, wear: "home", bareR: true, expr: "laugh", z: -0.12, shake: gig, t, hands: { L: { at: [395 + D, 1490], pose: "rest", z: -0.35, aim: [-1, 0] }, R: { at: [355 + D, 1452], pose: "rest", z: 0.74, aim: [-1, 0.12] } } }]).svg;
  return push({ z: 1 + 0.07 * ease(x.u), at: [800, 860] }, R.back + `<clipPath id="${id}"><path d="M${x0} ${y0}H${x1}V${R.at.threshold[1] + 60}H${x0}Z"/></clipPath><g clip-path="url(#${id})">${gr}</g>` + (R.mid ?? "") + kids + (R.front ?? "") + R.light)
};
// ================================================================ 18: THE SMALL ONE TURNS, alone and last
S[18] = (t, s, x) => {
  const J = [[0.38, 0.15], [0.78, 0.28], [1.32, 0.4], [1.84, 0.5]]; let u = 0, sw = 0, p0 = 0; for (const [a, v] of J) { if (s >= a) u = p0 + (v - p0) * go(s, a, a + 0.13, 0.14); sw += Math.sin(Math.max(0, s - a) * 11) * Math.exp(-Math.max(0, s - a) * 3.6) * (s > a ? 0.9 : 0); p0 = v; }
  const z = 1.75 + 0.2 * ease(x.u), hx = 860, hy = 975;   // he sits a hand nearer to us than in 15: the cap must be seen whole
  return benchFrame({ t, dead: 1, turn: 1, who: { ringer: { x: hx, turn: u, swing: clamp(sw, -1, 1) } }, z, at: [hx, hy], dx: 575 - hx, dy: 900 - hy, mask: { m: 0.8, shift: [2 * hz(s, 0.9), 0] } });
};
// ================================================================ 19: ONLY THE OLD BELL RINGER .. AXEL IS NOT IN THERE
S[19] = (t, s, x) => {
  const a = t - x.f0, d = x.f1 - x.f0, q = ease(a / d);
  if (x.framing === "A") { const R = CH.church("FACE", { t }), [cx, cy, k] = V.FACE.people.who; return push({ z: 1 + 0.03 * q, at: [540, 930] }, R.back + YC.sitter("ringer", { x: cx, y: cy + 60, k: 0.82 * k, view: "FACE", dead: 1, turn: 1, t, roll: 8, pitch: -4, look: [-0.25, -0.35] }).svg + R.light); }
  const w = x.word("L14", 5) - x.f0, g = seg(a, w, w + 0.7), e = [[0, "pleading"], [w, "light", 0.45], [w + 0.95, { name: "relief", open: 1.05 }, 0.6]];
  return doorFrame({ t, z: 1.1 + 0.07 * q, at: [500, 940], patch: 1 - g, elin: { yaw: 80, headYaw: lerp(82, 78, g), hold: 1, expr: ex(a, e), look: [0.6, 0], blink: 0, shrug: 0.7 * (1 - g), roll: -3 * g, pitch: -4 * g, frostR: 0.8, light: { from: V.DOOR.keyhole, col: mix(E.greenL, E.goldL, g), a: 0.3 + 0.35 * g } } });
};
// ================================================================ 21: THE CLOUD OVER THE BENCHES, every eye follows it
// it comes in over the baker's crown, in front of the row before them, and never touches a face of the last bench
const CLOUD = [[-120, 742], [60, 668], [240, 622], [420, 640], [580, 676], [735, 690]];
S[21] = (t, s, x) => {
  const u = clamp((s + 0.3) / 1.62) ** 0.85, pos = PP.sighPos(CLOUD, u), door = s > 1.52, k = lerp(108, 88, u);
  return benchFrame({ t, dead: 1, turn: 1, ...(door ? {} : { lookAt: pos }), z: 1.05 + 0.04 * ease(x.u), at: [480, 900], behind: PP.sighCloud({ u, t, k, path: CLOUD, a: 1 - 0.97 * seg(s, 0.95, 1.4) }) });
};
// ================================================================ 23: THEY MOVE OVER. Wood, wood, wood
S[23] = (t, s, x) => {
  const K = { baker: 0.5, teacher: 1.0, grandma: 1.6, ringer: 1.64 }, us = {}, w = {}; let j = 0; for (const [n, a] of Object.entries(K)) { us[n] = go(s, a, a + 0.2, 0.07); w[n] = { slide: (n === "baker" || n === "teacher" ? 1 : -1) * bump(s, a - 0.02, a + 0.27) }; if (n !== "ringer") j += kick(s, a + 0.17, 0.22) * Math.sin((s - a) * 70); }
  return benchFrame({ t, dead: 1, turn: 1, us, who: w, z: 1.02 + 0.05 * seg(s, 1.75, x.d), at: [160, 1300], dy: 7 * j, set: { bell: 0.5 * Math.max(...[0.5, 1, 1.6].map((a) => kick(s, a + 0.15, 0.4))), gap: null }, on: gapDark(0.82 * seg(s, 0.9, 1.75)), light: shaft(537, 1448, 92, seg(s, 1.7, 2.1), E.green, 0.16), over: () => [0.5, 1, 1.6].map((a, i) => hop([[180, 1455], [330, 1455], [745, 1455]][i], 260, s - a - 0.16, 14, i * 7 + 2, M.frostL, 0.8)).join("") });
};
// ================================================================ 28: HE RUNS AHEAD, he pulls the ring
S[28] = (t, s, x) => {
  const a = t - x.f0; if (x.framing === "B") return ringFrame({ t, crack: 1, ang: 5 * Math.sin(a * 9) * Math.exp(-a * 2), z: 1.12 + 0.05 * ease(a / (x.f1 - x.f0)), at: [500, 1200], over: (q) => PP.redThreads({ ring: q.R.at.ring, t, wind: -0.7 + 0.5 * hz(a, 1.6) }) });
  const run = 0.92, dr = 0.62 * seg(a, 1.42, 2.35), R = WO.wood("FRONT", { t, door: dr }), [gx, gy] = R.at.grab, tug = bump(a, run + 0.24, run + 0.5) + 0.5 * bump(a, run + 0.02, run + 0.2), au = clamp(a / run), ax = lerp(-60, 455, au * (1.15 - 0.15 * au)), up = seg(a, run - 0.02, run + 0.16);
  const talk = x.talk("L21", t), ox = gx - 660, ax2 = 452 + ox * 0.95 - 26 * tug;
  const axel = a < run ? who("28 run", "axel", { x: ax, k: 235, t, yaw: 80, headYaw: 58, pose: "run", ground: 1800, step: 1.1 + (ax - 455) / 720, cap: true, blanket: true, expr: "call", talk, wind: [-0.75, 0.15] })
    : who("28 pull", "axel", { x: ax2, y: 1015 + 14 * dr + 34 * (1 - up), k: 235, t, yaw: 98, headYaw: tk(a, [[run, 70], [1.7, 70], [1.95, 42]]), lean: -12 * up - 9 * tug, roll: -5 * seg(a, 1.75, 2), cap: true, blanket: true, expr: ex(a, [[0, "proud"], [1.25, "call", 0.15]]), blink: a > 1.6 ? 0 : undefined, talk, wind: [-0.75 + 0.35 * up, 0.12], hands: { L: { at: mixV([ax2 + 30, 1300], [gx - 10, gy + 6], up), pose: "pull", z: 0.14, aim: [1, -0.1] }, R: { at: mixV([ax2 + 60, 1260], [gx + 12, gy - 20], up), pose: "pull", z: -0.14, aim: [1, -0.1] } } });
  // she hurries after him in one pose all the way: long steps that get shorter, still leaning when her hand goes out
  const eu = clamp((a - 0.3) / 1.83), ex0 = lerp(-640, 142, 1 - (1 - eu) ** 2.1), rch = seg(a, 1.15, 1.72), fast = 1 - seg(eu, 0.55, 1);
  const elin = ex0 > -330 ? who("28 elin", "elin", { x: ex0, k: 268, t, yaw: 64, headYaw: 66, lean: lerp(7, 13, fast), pose: "walk", stride: 1.12, ground: 1868, step: 0.2 + (ex0 - 142) / 640, mitts: "L", bareR: true, blink: 0, expr: ex(a, [[0.42, "worried"], [1.75, "scared", 0.3]]), wind: [-0.45 * (0.3 + 0.7 * fast), 0], hands: rch > 0 ? { L: { at: mixV([ex0 + 60, 1330], [ex0 + 268, 1190], rch), pose: "reach", z: 0.3, aim: mixV([0.7, 0.7], [1, 0.05], rch) } } : {} }) : null;
  return push({ z: 1 + 0.05 * ease(a / (x.f1 - x.f0)), at: [640, 1080] }, R.back + axel.svg + (elin?.svg ?? "") + (R.front ?? "") + R.light);
};
// ================================================================ 29 .. 31: THE SAME PEOPLE
const mittenOnSeat = (o) => PP.mitten({ x: 478, y: 1462, k: 150, state: "flat", ang: -12, ...o }).svg;
const TURN = { teacher: 0.12, baker: 0.3, grandma: 0.02, ringer: 0.5 };
S[29] = (t, s, x) => {
  const a = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") { const w = {}; for (const [n, q] of Object.entries(TURN)) w[n] = { turn: lerp(0.1, n === "teacher" ? 0.6 : 0.55, seg(a, q, q + 0.42)), breath: clamp((a - q - 0.25) / 1.1), expr: a > q + 0.2 ? (n === "grandma" ? "kind" : "smile") : "calm" }; w.grandma.hand = { at: [531, 1432], pose: "flat" }; return benchFrame({ t, dead: 0, turn: 0.55, on: gapDark(0.4), who: w, row: { turn: lerp(0.1, 0.55, seg(a, 0.2, 0.75)) }, z: 1.03 + 0.03 * ease(a / d), at: [500, 950] }); }
  const R = CH.church("DOORWAY", { t }), f = seg(a, 0.62, 1.15), p = PP.group([{ who: "elin", ...P(V.DOORWAY.people.elin), t, yaw: -4, headYaw: lerp(8, 2, f), expr: { from: "smile", to: "stare", u: seg(a, 0.55, 1.1) }, look: [-0.1, 0.15], blink: 0, bareR: true, hold: f, hands: { L: { at: [440, 1470], pose: "rest", z: 0.5, aim: [-0.8, 0.6] } } }, { who: "axel", x: 318, y: 1090 - 10 * Math.abs(hz(a, 1.1)) * seg(a, 0.4, 0.9), k: 285, t, yaw: 10, headYaw: 20, cap: true, blanket: true, wind: [-0.16, 0.02], expr: { from: "smile", to: "laugh", u: seg(a, 0.45, 0.95) }, z: 0.05, hands: { R: { at: [420, 1490], pose: "relax", z: 0.35, aim: [0.9, -0.1] }, L: { at: mixV([190, 1330], [160 + 22 * hz(a, 1.7), 1085], seg(a, 0.35, 0.75)), pose: "wave", z: 0.35 } } }]);
  return push({ z: 1 + 0.07 * ease(a / d), at: [540, 860] }, all(R, p.svg));
};
S[30] = (t, s, x) => {
  const a = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") return benchFrame({ t, dead: 0, turn: 0.55, on: gapDark(0.4) + mittenOnSeat(), who: { grandma: { turn: 0.62, expr: "kind", talk: x.talk("L23", t), pitch: -2 + 3 * hz(a, 0.7), hand: { at: [606 - 6 * hz(a, 0.5), 1428], pose: "flat" } }, teacher: { breath: clamp((a - 0.1) / 1.2) }, baker: { turn: 0.55 } }, z: 1.16 + 0.06 * ease(a / d), at: [640, 1130] });
  const [p1, p2] = x.pats.map((q) => q - x.f0); return seatFrame({ t, day: 1, wiped: 1, z: 1 + 0.035 * ease(a / d), hand: { x: 715, y: 1168, u: YC.patU(a, p1, p2) }, things: PP.mitten({ x: 330, y: 1240 - 5 * (kick(a, p1, 0.12) + kick(a, p2, 0.12)), k: 280, state: "flat", ang: -14 }).svg, over: hop([690, 1250], 240, a - p1, 12, 3, E.sunRay, 0.7) + hop([690, 1250], 240, a - p2, 12, 9, E.sunRay, 0.7) });
};
S[31] = (t, s, x) => {
  const [gx, gy, gk] = YP.seat("BENCH", YP.SEATS.day.gap, "axel"), k = gk * 1.14, r = 0.4, c = 1.13, sit = 1.29; let front = "", hands = "";
  if (s < r) { const u = s / r; front = who("31", "axel", { x: lerp(90, gx + 8, u), k: lerp(292, k, u), t, yaw: 150, headYaw: 140, pose: "run", ground: lerp(2060, 1790, u), step: 0.25 + u * 0.8, cap: true, blanket: true, expr: "laugh", wind: [-0.1, 0] }).svg; }
  else if (s < c) front = who("31", "axel", { x: gx + 8, k, t, ground: 1790 - 95 * (1 - seg(s, r, r + 0.13)), yaw: 150, headYaw: lerp(135, 110, seg(s, r, c)), pose: "climb", step: lerp(0.02, 1, ease((s - r) / (c - r))), seatH: 340 / k, cap: true, blanket: true, expr: "laugh", wind: [-0.1, 0] }).svg;
  else { const tu = seg(s, c, sit + 0.1), up = seg(s, sit, sit + 0.25), h = [gx - 100 + 22 * hz(s - sit, 2.1) * up, gy - 196 + 8 * hz(s, 4.2)], at = mixV([gx - 150, gy + 120], h, up), a = who("31 sit", "axel", { x: lerp(gx + 6, gx, tu), y: gy - 150 * (1 - seg(s, c - 0.02, c + 0.16)), k, t, yaw: lerp(112, 6, tu), headYaw: lerp(90, 4, tu), pose: "sit", swing: 0.9 * tu, cap: true, blanket: true, blanketTo: 1458, expr: ex(s, [[c, "laugh"], [sit, "proud", 0.15]]), talk: x.talk("L24", t), roll: 5 * hz(s, 1.05) * up, hands: { L: { at, pose: "grip", z: 0.3, aim: mixV([-0.8, -0.3], [-0.3 + 0.25 * hz(s - sit, 2.1), -1], up) } } }); const m = PP.mitten({ x: a.at.handL[0], y: a.at.handL[1], k: 122, state: "wave", t, ang: -106 + 16 * hz(s - sit, 2.1, -0.6) * up - 40 * (1 - up) }); front = a.front + m.svg; hands = a.hands; }
  return benchFrame({ t, dead: 0, turn: 0.58, on: gapDark(0.4) + (s < 0.68 ? mittenOnSeat() : ""), axel: { front, hands }, who: { teacher: { expr: ex(s, [[0, "smile"], [0.6, "laugh", 0.25]]), turn: 0.6 }, baker: { turn: 0.55, expr: "smile" }, grandma: { expr: ex(s, [[0, "kind"], [c, "laugh", 0.3]]), turn: lerp(0.55, 0.62, seg(s, c, c + 0.4)), roll: -5 * seg(s, c, c + 0.4) } }, z: 1.05 + 0.08 * ease(x.u), at: [560, 1150] });
};
// ================================================================ 32: THE SAME CUT-OPEN CHURCH, in gold
S[32] = (t, s, x) => {   // from "dies" on the light finds him, the others go a shade colder and slower; in the last half second only her hand still moves
  const dies = x.word("L25", 3) - x.t0, D = x.d - 0.5 - dies, q = clamp(s - dies, 0, D), c = s < dies ? s : dies + q - q * q / (2 * D), T = x.t0 + c, chill = seg(s, dies, dies + 1.5);   // c: their clock runs down
  const [ax, ay, k0] = YP.seat("CUT", YP.SEATS.day.gap, "axel"), k = k0 * 1.38, w = 0.5 + 0.5 * hz(c, 1.05), h = [ax + 58 + 44 * (w - 0.5), ay - 196 + 12 * w], rc = 0.86 * seg(s, dies - 0.1, dies + 1.35) + 0.14 * lin(s, dies + 1, x.d), tr = 3 * chill * hz(s, 3.1);
  const a = who("32", "axel", { x: ax - 22, y: ay - 58, k, t: T, yaw: 34, headYaw: -30, pose: "sit", swing: 0.8, cap: true, blanket: true, blanketTo: ay + 170, expr: "laugh", roll: 5 * hz(c, 1.05, 0.5), hands: { R: { at: h, pose: "grip", z: 0.3, aim: [0.2 + 0.35 * (w - 0.5), -1] } } }), m = PP.mitten({ x: a.at.handR[0], y: a.at.handR[1], k: 104, state: "wave", t: T, ang: -78 + 26 * (w - 0.5) }).svg;
  const elin = { plain: true, ...P(V.CUT.people.elin), x: 215 + 16 * rc, y: 860, t: T, yaw: 78, headYaw: 82, ground: 1470, mitts: "L", bareR: true, expr: ex(s, [[0, "stare"], [dies - 0.15, "mute", 0.6]]), tear: 0.6 * seg(s, 0.6, 2.4), hold: 1, lean: 5 * rc, blink: 0, hands: { L: { at: mixV([285, 1190], [402, 1002 + tr], rc), pose: "reach", z: 0.15, aim: mixV([0.5, 0.8], [1, 0.02], rc) } } };
  return cutFrame({ t, tPeople: T, cold: 0.22 * chill, dead: 0, turn: 0.55, bell: x.bell, set: { door: 1 }, axel: a.front + m + a.hands + shaft(ax - 24, 1190, 62 + 14 * chill, 0.55 + 0.45 * chill, E.sunRay, 0.34 + 0.24 * chill, 230), elin, z: 1 + 0.06 * ease(clamp((s - 0.3) / (x.d - 0.3))), at: [640, 960] });
};
export const HAS = Object.keys(S).map(Number).sort((a, b) => a - b);
export function draw(n, t, x) { PP.resetIds(); return S[n](t, x.s, x); }
