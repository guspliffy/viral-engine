// Which one is your dog?: SHOTS 40-47: THE REAL LEGEND, told as a look back (40-46: mood "old" / "oldday", a faded brown print, only the red collar keeps its colour), and the shadow rule (47). Opus 5.6, 26 Dec 2026.
// Jonny, 26 Dec 2026: the film must say where the story comes from and that it is real folklore. The legend (USA, in print since 1982): a girl alone, a tongue on her hand, the dog dead all night, PEOPLE CAN LICK TOO on the wall.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body, like scene-a and scene-b (same kit x). HAS = the shots that stand.
//   40 FLOOR: the picture of 21 fades to brown: the hand is another girl's hand now.  41 her bed from low in the room, she is alone, two eyes in the black under it.  42 her face: the tongue, she feels safe.
//   43 outside her shut door in the morning: A the dog lies there while the light comes up, B his head. No wound, no blood: he only does not move.   44 the wall, scratched: PEOPLE CAN LICK TOO.
//   45 the shadows of the men who came with lamps.   46 they go; one shadow stays, and it is no man.   47 the wall behind the thing (25 goes on): what its shadow is.
// ===================================================================
import * as LH from "./legend-lh-look.mjs";
import * as LP from "./legend-lh-plan.mjs";
import * as PP from "./legend-lh-people.mjs";
import * as DG from "./legend-lh-dog.mjs";
import * as SW from "./legend-lh-shadow.mjs";
import * as RM from "./legend-lh-room.mjs";
import * as RP from "./legend-lh-props.mjs";
import * as SA from "./legend-lh-scene-a.mjs";
import * as SB from "./legend-lh-scene-b.mjs";
const { M, E, INK, hash } = LH, V = LP.VIEWS;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (s, a, b) => sm((s - a) / (b - a)), snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), f1 = (v) => (+v).toFixed(1), G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (z, at, s, dx = 0, dy = 0) => G(s, LP.push(z, at, dx, dy));
const mk = (x, n, i = 0) => x.mark(n, i) - x.t0, w = (x, id, n) => (x.word(id, n) ?? x.at(id) ?? x.t0) - x.t0;
const FULL = `x="-140" y="-140" width="1360" height="2200"`;
// the old print: worn edges, a few scratches and specks that jump twelve times a second, a slight flicker
function print(t, a = 1) {
  if (a <= 0.01) return ""; const q = Math.floor(t * 12), id = LH.uid("scp"); let s = "";
  for (let i = 0; i < 3; i++) { const X = 1080 * hash(q * 1.3 + i * 17), y = 1920 * hash(q * 2.1 + i * 5), l = 120 + 500 * hash(q + i * 3); if (hash(q * 3.7 + i) < 0.5) s += `<path d="M${f1(X)} ${f1(y)}l${f1(5 * hash(q + i) - 2)} ${f1(l)}" stroke="#f4e4c0" stroke-width="2" opacity=".3" fill="none"/>`; }
  for (let i = 0; i < 9; i++) s += `<circle cx="${f1(1080 * hash(q * 1.9 + i * 7))}" cy="${f1(1920 * hash(q * 2.7 + i * 11))}" r="${f1(1.5 + 3 * hash(q + i * 13))}" fill="${i % 3 ? "#f4e4c0" : "#1a120c"}" opacity=".45"/>`;
  return `<g opacity="${a.toFixed(2)}"><radialGradient id="${id}" cx=".5" cy=".48" r=".72"><stop offset=".55" stop-color="#140c06" stop-opacity="0"/><stop offset=".85" stop-color="#140c06" stop-opacity=".45"/><stop offset="1" stop-color="#140c06" stop-opacity=".92"/></radialGradient><rect width="1080" height="1920" fill="url(#${id})"/><rect width="1080" height="1920" fill="#f0d8a0" opacity="${(0.03 + 0.035 * hash(q + 0.5)).toFixed(3)}"/>${s}</g>`;
}
const S = {};
// 40 -----------------------------------------------------------------------------------------------------------------------------------
S[40] = (t, x) => { const s = x.s, n = SA.lickN(x, t); return SA.floorF({ t, u: 1 + 0.35 * s / x.d, shut: true, lick: SA.lickU(x, t), hit: SA.lickHit(x, t), dy: 1.5 * hz(s, 0.3), breath: s * 0.45, expr: { name: "smileAsleep", ms: 0.96 + 0.04 * n, cheek: 0.36 } }) + print(t, seg(s, 0.1, 0.7)); };
// 41: alone ------------------------------------------------------------------------------------------------------------------------------
const eyes = (t, x, y, a) => { const g = (dx) => RP.fill(RP.oval(x + dx, y, 15, 11), M.brassL, 0.95) + RP.fill(RP.oval(x + dx + 2, y, 5, 10), E.pupil) + RP.fill(RP.oval(x + dx - 5, y - 4, 3.6), E.glint); return a < 0.02 ? "" : `<g opacity="${a.toFixed(2)}">${g(-46)}${g(46)}</g>`; };
S[41] = (t, x) => {
  const s = x.s, al = w(x, "L27", 6), R = RM.room("BEDWIDE", { t, lampDown: 0, door: 0, lamp: RM.flicker(t, 0.25) }), g = PP.person({ ...V.BEDWIDE.who.girl, y: 628, t, pose: "sitUp", knees: true, blink: s > 0.75 && s < 0.85 ? 1 : 0, expr: "doubt", headYaw: lerp(34, -4, seg(s, 0.7, 1.2)), look: [lerp(0.8, -0.5, seg(s, 0.65, 1.0)), 0.05], light: { from: [170, 560], col: E.lampPool, a: 0.3 } });
  return cam(lerp(1.02, 1.1, s / x.d), [500, 1250], R.back + R.mid + RP.clipTo("M-200 -200H1300V1172H-200Z", g.svg) + R.front + eyes(t, 505 + 8 * seg(s, al + 0.25, al + 0.6), 1395 - 6 * seg(s, al, al + 0.5), seg(s, al - 0.1, al + 0.35) * (Math.abs(s - al - 0.95) < 0.06 ? 0.1 : 1)) + R.light) + print(t);
};
// 42: she feels safe ---------------------------------------------------------------------------------------------------------------------
S[42] = (t, x) => { const s = x.s, n = SA.lickN(x, t); return SA.faceF({ t, z: lerp(1.03, 1.1, s / x.d), at: [500, 1000], lick: SA.lickU(x, t), hit: SA.lickHit(x, t), dy: 1.5 * hz(s, 0.3), expr: { from: "dreamy", to: { name: "smileAsleep", ms: 0.9 + 0.05 * n, cheek: 0.34 + 0.05 * n }, u: seg(s, w(x, "L28", 6) - 0.25, w(x, "L28", 6) + 0.3) }, look: [0.3, 0.4], blink: 0 }) + print(t); };
// 43: outside her door -------------------------------------------------------------------------------------------------------------------
S[43] = (t, x) => {
  const s = x.s, B = x.framing === "B", v = V.HALLSIDE, R = RM.hall("HALLSIDE", { t: 1, gapLight: 0.25 }), d = DG.dog({ ...v.who.dog, pose: "free", body: "lieSide", t: 1, wet: 0, breathe: 0, idle: 0, headPitch: 9, headRoll: 13, look: [0, 0.4], blink: 1, expr: "asleep", wag: 0 });
  // the morning comes in at the left, low and pale
  const id = LH.uid("scm"), sun = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff0c8" stop-opacity=".5"/><stop offset=".6" stop-color="#fff0c8" stop-opacity=".16"/><stop offset="1" stop-color="#fff0c8" stop-opacity="0"/></linearGradient><rect ${FULL} fill="url(#${id})" opacity="${lerp(0.35, 1, seg(s, 0, 2.2)).toFixed(2)}"/>`;
  const b = R.back + sun + d.svg + R.mid + R.front;
  return (B ? cam(lerp(1.72, 1.82, (t - x.f0) / (x.f1 - x.f0)), [690, 1330], b, -60, -130) : cam(lerp(1, 1.05, s / x.d), [660, 1250], b)) + print(t);
};
// 44-46: the wall ------------------------------------------------------------------------------------------------------------------------
// letters cut into the boards with claws: each stroke is a long nick with two thin ones beside it
const LET = { P: [[0, 0, 0, 10], [0, 0, 6, 1.5], [6, 1.5, 5.6, 4.6], [5.6, 4.6, 0, 5.4]], E: [[0, 0, 0, 10], [0, 0.2, 6, -0.4], [0, 4.9, 4.8, 4.5], [0, 10, 6.2, 9.6]], O: [[3, 0, 0, 4], [0, 4, 1.4, 9.6], [1.4, 9.6, 5, 9.8], [5, 9.8, 6.4, 5], [6.4, 5, 3, 0]], L: [[0, 0, 0.3, 10], [0.3, 10, 5.6, 9.4]], C: [[6, 1, 2, 0.2], [2, 0.2, 0, 4.6], [0, 4.6, 1.6, 9.7], [1.6, 9.7, 6, 9]], A: [[3.2, 0, 0, 10], [3.2, 0, 6.4, 10], [1.2, 6.4, 5.4, 6]], N: [[0, 10, 0.2, 0], [0.2, 0, 6, 10], [6, 10, 6.2, -0.2]], I: [[1.4, 0, 1.8, 10]], K: [[0, 0, 0.2, 10], [6, -0.2, 0.2, 5.6], [1.6, 4.4, 6.2, 10]], T: [[0, 0.3, 6.6, -0.2], [3.4, 0, 3.2, 10]] };
const ADV = { I: 4.6 }, ROWS = [["PEOPLE", 640, 15.6], ["CAN LICK", 905, 14.2], ["TOO", 1170, 20]];
let CUT = null; const cuts = () => CUT ??= ROWS.map(([txt, y, k], r) => { const adv = (c) => (c === " " ? 4.4 : (ADV[c] ?? 8.7)), W = [...txt].reduce((a, c) => a + adv(c), 0) - 2.2; let x = 540 - W * k / 2; const out = []; [...txt].forEach((c, i) => { const jy = (hash(r * 9 + i * 3.3) - 0.5) * 16, jr = (hash(r * 5 + i * 7.1) - 0.5) * 0.7; for (const [a, b, c2, d] of LET[c] ?? []) out.push([x + (a + jr * b * 0.1) * k, y + b * k + jy, x + (c2 + jr * d * 0.1) * k, y + d * k + jy, k]); x += adv(c) * k; }); return out; });
function writing(a = 1) {
  let deep = "", edge = "", thin = "";
  cuts().flat().forEach(([x0, y0, x1, y1, k], i) => { const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, A = [x0 - ux * 9, y0 - uy * 9], B = [x1 + ux * 13, y1 + uy * 13], b = (hash(i * 3.1) - 0.5) * 8; deep += RP.lens(...A, ...B, k * 0.95, b); edge += RP.lens(A[0] + 5, A[1] + 6, B[0] + 5, B[1] + 6, k * 0.95, b); for (const q of [-1, 1]) { const o = q * k * (0.95 + 0.25 * hash(i * 7 + q)); thin += RP.lens(A[0] - uy * o + ux * l * 0.12, A[1] + ux * o + uy * l * 0.12, B[0] - uy * o - ux * l * 0.1, B[1] + ux * o - uy * l * 0.1, k * 0.15, b * 0.6); } });
  return `<g opacity="${a.toFixed(2)}">` + RP.fill(edge, M.boardL, 0.75) + RP.fill(deep, "#120c0a") + RP.fill(thin, "#1c1410", 0.8) + "</g>";
}
const disc = (x, y, r, a) => { const id = LH.uid("scl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="#fff2cc" stop-opacity="${a.toFixed(2)}"/><stop offset=".5" stop-color="#ffe8b0" stop-opacity="${(0.72 * a).toFixed(2)}"/><stop offset=".78" stop-color="#ffe0a0" stop-opacity="${(0.25 * a).toFixed(2)}"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})" style="mix-blend-mode:soft-light"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})" opacity=".32"/>`; };
const night = (a) => `<rect ${FULL} fill="#120b08" opacity="${a.toFixed(2)}"/>`;
// a man as a shadow on the wall: hat, coat, one arm with a lamp. x = middle, y = brim, k = head width
const man = ({ x, y, k, t, seed = 0, hat = 0, dir = 1, a = 0.8 }) => {
  const sw = 0.03 * hz(t, 0.35, seed), hats = ["M-62-8C-60-22-34-22-34-26C-36-62-28-78-14-80C-6-74 6-74 14-80C28-78 36-62 34-26C34-22 60-22 62-8C40 4-40 4-62-8Z", "M-40-6C-46-40-34-66 0-68C34-66 46-40 40-10L74-2C70 8 40 6 30 2H-34Z", "M-66-4C-50-20-38-20-36-28C-34-56-22-70 0-70C22-70 34-56 36-28C38-20 50-20 66-4C40 2-40 2-66-4Z"][hat];
  const art = `<path d="${hats}"/><path d="M-30-10C-36 22-24 52-14 60C-14 74-20 80-34 86C-74 96-94 116-98 160L-112 420L-116 900H116L112 420L98 160C94 116 74 96 34 86C20 80 14 74 14 60C24 52 36 22 30-10Z"/><path d="M78 118C108 130 122 176 128 232L176 330C182 344 168 356 156 346L92 260C80 230 70 180 66 150Z"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(sw * 40)}) scale(${(dir * k / 60).toFixed(3)} ${(k / 60).toFixed(3)})"><g fill="#120b08" stroke="#120b08" stroke-width="7" stroke-linejoin="round" opacity="${(0.3 * a).toFixed(2)}">${art}</g><g fill="#120b08" opacity="${a.toFixed(2)}">${art}</g></g>`;
};
const wallBack = () => RM.room("PUZZLE", { t: 0, lampDown: 1 }).back;
S[44] = (t, x) => {   // a lamp finds it, row by row
  const s = x.s, p = w(x, "L30", 6), l = w(x, "L30", 8), e = w(x, "L30", 9), P = [[0, 180, 420], [p - 0.25, 330, 690], [p + 0.12, 700, 720], [l, 640, 980], [e + 0.25, 540, 1240], [e + 0.75, 540, 960]]; let i = 0; while (i < P.length - 2 && s >= P[i + 1][0]) i++;
  const u = seg(s, P[i][0], P[i + 1][0]), lx = lerp(P[i][1], P[i + 1][1], u) + 5 * hz(s, 0.9), ly = lerp(P[i][2], P[i + 1][2], u) + 5 * hz(s, 0.7, 1), all = seg(s, e + 0.25, e + 0.75), r = lerp(430, 900, all);
  const id = LH.uid("sch"); return cam(lerp(1, 1.05, s / x.d), [540, 950], wallBack() + writing(1) + disc(lx, ly, r, 0.75) + `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(lx)}" cy="${f1(ly)}" r="${f1(r)}"><stop offset=".45" stop-color="#120b08" stop-opacity="0"/><stop offset="1" stop-color="#120b08" stop-opacity=".84"/></radialGradient><rect ${FULL} fill="url(#${id})"/>`) + print(t);
};
function wall2(q) { return cam(q.z, [540, 950], wallBack() + writing(1) + disc(q.lx, 900, 1050, 0.55) + q.shadows + night(q.dark)) + print(q.t); }
S[45] = (t, x) => { const s = x.s, u = snap(s, -0.1, 0.9); return wall2({ t, z: lerp(1.05, 1.08, s / x.d), lx: lerp(200, 560, u), dark: 0.08, shadows: man({ x: lerp(-260, 205, u), y: 1110, k: 74, t, hat: 0 }) + man({ x: lerp(1380, 900, snap(s, 0, 1.0)), y: 1040, k: 84, t, seed: 2, hat: 1, dir: -1 }) + man({ x: lerp(420, 545, u), y: lerp(1900, 1330, snap(s, 0.1, 1.05)), k: 92, t, seed: 4, hat: 2 }) }); };
S[46] = (t, x) => {   // the men leave with their lamps; what stood behind them stays
  const s = x.s, n = w(x, "L32", 2), go = sm((s - 0.02) / 0.75), up = snap(s, n - 0.35, n + 0.35), m = w(x, "L32", 4);
  return wall2({ t, z: lerp(1.08, 1.16, s / x.d), lx: 540, dark: 0.08 + 0.06 * hash(Math.floor(t * 9)), shadows: (up > 0 ? SW.thingShadow({ x: 560, y: lerp(1500, 790, up), k: 430, t, up: lerp(0, 1, up), jaw: lerp(0.15, 1, seg(s, m - 0.05, m + 0.35)), reach: seg(s, n, m + 0.5), claw: seg(s, m - 0.1, m + 0.6), a: 0.94, col: "#0c0706", lamp: 0.3 }) : "") + (go < 1 ? man({ x: lerp(205, -300, go), y: 1110, k: 74, t, hat: 0, dir: -1 }) + man({ x: lerp(900, 1400, go), y: 1040, k: 84, t, seed: 2, hat: 1 }) + man({ x: 545, y: lerp(1330, 2100, go), k: 92, t, seed: 4, hat: 2 }) : "") });
};
// 47: the rule ----------------------------------------------------------------------------------------------------------------------------
S[47] = (t, x) => { const a = x.T[25]; return cam(lerp(1.42, 1.56, sm(x.s / x.d)), [610, 330], SB.draw(25, t, { ...x, t0: a, s: t - a, d: x.t1 - a, marks: (k) => [0, 1].map((i) => x.mark(k, i)).filter((q) => q !== undefined) }), 0, 40); };   // the same moment as 25, nearer at the wall
void INK;
export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return S[shot](t, x); }
