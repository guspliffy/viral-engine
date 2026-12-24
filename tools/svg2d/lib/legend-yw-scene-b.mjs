// The empty seat: THE FILM, shots 18-32 (the small one, the sigh, what it costs, the gold morning, the trap). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per shot, S[n](t, s, x): s = seconds in the shot, all words through x.word / x.voEnd. benchFrame, cutFrame, ringFrame come from scene a.
//   seatFrame(st)  the empty place, night (24) and day (30B): the same camera. st = { t, wiped 0..1, hand: greyHand options, sides: false, things: svg }
//   doorFrame(st)  Elin at the keyhole, near (19B, 22): { t, set: {}, elin: {}, after: svg | (R, at) => svg, z, at }
//   tk(t, [[time, value | [..]], ..]) eased track   seg(t, a, b) eased 0..1   go(t, a, b, over) with one small settle   ex(t, [[time, expr], ..], dur) expression changes
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import * as CH from "./legend-yw-church.mjs";
import * as YC from "./legend-yw-cong.mjs";
import * as WO from "./legend-yw-wood.mjs";
import * as HO from "./legend-yw-home.mjs";
import * as PP from "./legend-yw-people.mjs";
const { M, E, INK, clamp, lerp, mix, hash } = YW, V = YP.VIEWS, f1 = (v) => Math.round(v * 10) / 10, P = ([x, y, k]) => ({ x, y, k }), D2R = Math.PI / 180;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));   // 0 .. 1 .. 0
const kick = (t, a, d) => (t < a || t > a + d ? 0 : (1 - (t - a) / d) ** 2);                 // 1 at a, 0 at a + d
const push = (z, at, body, dx = 0, dy = 0) => (z === 1 && !dx && !dy ? body : `<g transform="${YP.push(z, at, dx, dy)}">${body}</g>`);
const all = (R, a = "", b = "") => R.back + a + (R.mid ?? "") + b + (R.front ?? "") + R.light;
const miss = (n, p) => { if (typeof process !== "undefined" && process.env.SB_MISS) for (const [k, v] of Object.entries(p.miss ?? {})) if (v > 12) console.error("MISS", n, k, Math.round(v)); return p; };
const who = (n, w, o) => miss(`${n} ${w}`, PP.person(w, o));

// ---------------------------------------------------------------- small things
// crumbs of frost (or dust in the sun) that hop off a place: u = seconds since the hit
function hop([x, y], w, s, n, sd, col, v = 1) { if (s <= 0 || s > 0.7) return ""; let d = ""; for (let i = 0; i < n; i++) { const e = (hash(sd + i * 3.3) - 0.5) * 2, vx = e * 260 * v, vy = -(170 + 260 * hash(sd + i * 1.7)) * v, r = (3 + 5 * hash(sd + i * 5.1)) * (1 - s / 0.75), px = x + e * w * 0.5 + vx * s, py = y + vy * s + 1100 * s * s; if (s > 0.12 && py > y + 14) continue; d += `M${f1(px - r)} ${f1(py)}l${f1(r)} ${f1(-r * 0.8)}l${f1(r)} ${f1(r * 0.7)}l${f1(-r)} ${f1(r * 0.8)}Z`; } return d ? `<path d="${d}" fill="${col}"/>` : ""; }

const S = {};
// ================================================================ 24, 30B: THE SEAT, one camera
export function seatFrame(st) {
  const day = st.day ? 1 : 0, R = CH.church("SEAT", { t: st.t, wiped: st.wiped ?? 1, ...(st.set ?? {}) }), h = YC.greyHand({ k: 430, t: st.t, alive: !!day, pose: "pat", u: 0, ...st.hand }), sides = YC.seatSides ? YC.seatSides({ dead: 1 - day, t: st.t }) : "";
  return push(st.z ?? 1, st.at ?? [540, 1180], all(R, "", (typeof sides === "string" ? sides : sides.svg) + (st.things ?? "") + h.svg + (st.over ?? "")));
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
  const cloud = c > 0 && c < 1.12 ? PP.sighCloud({ u: cu, t, k: 112, squeeze: sq * 1.05, a: 1 - lin(c, 0.98, 1.1), path: [[m[0] + 6, m[1] - 4], [lerp(m[0], into[0], 0.5), 1100 + 8 * hz(t, 0.6)], [into[0] - 6, into[1] + 34]] }) : "";
  return push(1 + 0.05 * ease(x.u), [650, 1030], R.back + R.mid + p.svg + cloud + (R.front ?? "") + R.light);
};
export const HAS = Object.keys(S).map(Number).sort((a, b) => a - b);
export function draw(n, t, x) { PP.resetIds(); return S[n](t, x.s, x); }
