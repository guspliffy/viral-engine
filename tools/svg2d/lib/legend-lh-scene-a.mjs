// Which one is your dog?: SHOTS 1-22 (the hand, the tongue, two dogs, the wrong one goes, the tongue gets smaller): the full pictures and their movement. Composer SA (Opus 5.6), 26 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, dogs, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s (seconds in the shot), d (its length), framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   One function per camera takes a plain STATE; SHOT[n](t, x) moves it.
//   For SB (34, 38B): doordog(state) = the DOORDOG picture, see its own header below.     lickU / lickHit = the clock of every tongue.
// ===================================================================
import * as LH from "./legend-lh-look.mjs";
import * as LP from "./legend-lh-plan.mjs";
import * as PP from "./legend-lh-people.mjs";
import * as DG from "./legend-lh-dog.mjs";
import * as SW from "./legend-lh-shadow.mjs";   // the copy's shadow is always the thing (Jonny, 26 Dec 2026)
import * as LT from "./legend-lh-thing.mjs";
import * as RM from "./legend-lh-room.mjs";
import * as RP from "./legend-lh-props.mjs";
const { M, E, INK, hash, mix } = LH, V = LP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a));                                            // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;                          // full speed at once, comes to rest
const rush = (s, a, b) => clamp((s - a) / (b - a)) ** 2;                                    // gathers speed
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.22) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: clamp((s - K[i][0]) / (K[i][2] ?? d)) }; };      // [[from second, expression, (blend)], ..]: a blend must be over before the next begins
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const w = (x, id, n) => (x.word(id, n) ?? x.at(id) ?? x.t0) - x.t0, ve = (x, id) => x.voEnd(id) - x.t0, mk = (x, n, i = 0) => x.mark(n, i) - x.t0, f1 = (v) => (+v).toFixed(1);
const all = (x, n) => { const L = []; for (let i = 0; x.mark(n, i) !== undefined; i++) L.push(x.mark(n, i)); return L; };
// THE LICK: on a mark the tongue lies on the wrist (0), drags .35 s down to the fingers (.62), then goes back and is there again at the next mark (1)
export const lickU = (x, t, L = all(x, "lick")) => { let i = -1; while (i + 1 < L.length && L[i + 1] <= t + 1e-6) i++; const a = L[i], b = L[i + 1]; if (a === undefined) return 1 - 0.38 * clamp((b - t) / 0.35); if (t - a < 0.35) return 0.62 * (t - a) / 0.35; const g = b === undefined ? 9 : b - a - 0.35, back = Math.min(g, 0.6); return b === undefined ? 0.62 : 0.62 + 0.379 * clamp((t - (b - back)) / back); };
export const lickHit = (x, t, len = 0.5, L = all(x, "lick")) => L.reduce((m, a) => Math.max(m, pulse(t, a, len)), 0);       // 0..1 how hard the skin is pressed just now
export const lickN = (x, t, L = x.marks("lick")) => L.reduce((n, a) => n + sm((t - a) / 0.35), 0);                          // how many licks have landed in this shot, soft
const shake = (t, hit, a = 9) => [hit * a * Math.sin(t * 95), hit * a * 0.8 * Math.cos(t * 81)];
// ---------------------------------------------------------------- picture
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (z, at, s, dx = 0, dy = 0) => G(s, LP.push(z, at, dx, dy)), box = `x="-130" y="-130" width="1340" height="2180"`;
const LAMP = { from: [170, 560], col: E.lampPool, a: 0.35 }, FLOOR = { from: [900, 1600], col: E.lampPool, a: 0.45 }, FLOORL = { from: [420, 1640], col: E.lampPool, a: 0.45 }, RIMD = { rim: E.rimWarm, rimFrom: [1, -0.4] };
const dogDrop = (t, mark, at) => t - mark + at;
const dark = (x, y, r) => { const id = LH.uid("sa"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${M.black}"/><stop offset=".55" stop-color="${M.black}"/><stop offset="1" stop-color="${M.black}" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})"/>`; };      // a piece of the black under the bed
// a tongue from a mouth to a hand: on the skin at second li, drags .35 s, gone at .52
const tongueTo = (s, li, m, hand, wd, t) => { const u = clamp((s - li) / 0.36), on = seg(s, li - 0.1, li) * (1 - seg(s, li + 0.4, li + 0.52)); if (on < 0.05) return ""; const T = [lerp(m[0], hand[0] + lerp(-46, 26, u), on), lerp(m[1], hand[1] + lerp(4, -26, sm(u)), on)], q = (v, dy) => [lerp(m[0], T[0], v), lerp(m[1], T[1], v) + dy]; return LT.lhTongue({ path: [q(0, 0), q(0.35, 12 * on), q(0.7, 6 * on), q(0.9, -4), T], w: wd, t, drip: 0 }); };
const motes = (t, x0, y0, x1, y1, n = 16, a = 0.5, seed = 1) => { let s = ""; for (let i = 0; i < n; i++) { const u = ((hash(seed + i * 3.1) + t * (0.012 + 0.02 * hash(i + seed))) % 1), px = lerp(x0, x1, hash(seed + i * 7.7)) + 14 * Math.sin(t * 0.7 + i), py = lerp(y1, y0, u), f = Math.min(1, u * 5, (1 - u) * 5); s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(1.6 + 2.6 * hash(i * 5 + seed))}" fill="${E.lampCore}" opacity="${(a * f * (0.4 + 0.6 * hash(i * 9 + seed))).toFixed(2)}"/>`; } return s; };

const SHOT = {};
// =====================================================================================================================================
// THE HAND: 1, 21 (FLOOR)
// =====================================================================================================================================
export const PUSH1 = { z: (u) => lerp(1, 1.05, u), at: [470, 1250] };                      // 1 and 21: toward the muzzle
function floorF(q) {   // q: t, u (push), lick, hit, smile, dog {..} | null, shut, back (backInDark state)
  const v = V.FLOOR, t = q.t, R = RM.room("FLOOR", { t, lampDown: q.shut ? 1 : 0, door: q.shut ? 0 : 1, lamp: q.lamp ?? 1, gapLight: q.gapLight ?? 1 }), hand = [v.hand[0] + 3 * q.hit, v.hand[1] + 8 * q.hit];
  const g = PP.person({ ...v.who.girl, y: v.who.girl.y + (q.dy ?? 0), t, pose: "lieEdge", expr: q.expr, blink: 0, talk: q.talk ?? 0, light: q.shut ? { from: [120, 1500], col: E.lampPool, a: 0.3 } : LAMP, hands: { right: { at: [hand[0] + (q.hx ?? 0), hand[1] + (q.hy ?? 0)], u: q.hit } } });
  const m = q.shut ? LT.backInDark({ lick: q.lick, hand, t, breath: q.breath }) : LT.muzzle({ lick: q.lick, hand, t, light: q.light ?? 1, out: 1 });
  const d = q.dog ? DG.dog({ ...v.who.dog, t, pose: "stand", ...RIMD, ...q.dog }).svg : "";
  // her braid hangs over the quilt (which lies in R.front): braid and head once more on top of it, so that it comes out from under her cheek in one piece
  const foot = q.shut ? `<ellipse cx="420" cy="1762" rx="350" ry="62" fill="${E.black}" opacity=".55"/>` : "";
  return cam(PUSH1.z(q.u), PUSH1.at, R.back + d + RP.clipTo(R.at.gapClip, m.back) + R.mid + g.svg + m.front + foot + R.front + (q.cover === false ? "" : g.onQuilt) + R.light + motes(t, 150, 420, 700, 1000, 14, q.shut ? 0.25 : 0.45, 3));
}
SHOT[1] = (t, x) => { const s = x.s, n = lickN(x, t); return floorF({ t, u: s / x.d, lick: lickU(x, t), hit: lickHit(x, t), dy: 1.5 * hz(s, 0.3), expr: { name: "smileAsleep", ms: 0.92 + 0.05 * n, cheek: 0.3 + 0.06 * n }, dog: { look: [-0.3, 0.35], headYaw: -14 + 3 * seg(s, 1, 1.35), headRoll: tk(s, [[1.05, 0], [1.4, 4.6], [1.6, 4]]), earR: 0.7 * pulse(s, 1, 0.3), earL: 0.3 * pulse(s, 1.12, 0.3), wag: 0 } }); };

// =====================================================================================================================================
// HER FACE ON THE EDGE: 2, 22 (FACE)
// =====================================================================================================================================
function faceF(q) {   // q: t, z, lick, hit, expr, look, blink, shut, tongue: svg | null (22 draws its own)
  const v = V.FACE, t = q.t, R = RM.room("FACE", { t, lampDown: q.shut ? 1 : 0, door: q.shut ? 0 : 1 }), hand = [v.hand[0] + (q.hx ?? 0) + 4 * q.hit, v.hand[1] + (q.hy ?? 0) + 9 * q.hit];
  const g = PP.person({ ...v.who.girl, y: v.who.girl.y + (q.dy ?? 0), t, pose: "lieEdge", roll: v.who.girl.roll + (q.roll ?? 0), headYaw: v.who.girl.yaw + (q.hyaw ?? 0), expr: q.expr, look: q.look, blink: q.blink, lids: q.lids, talk: 0, light: q.shut ? { from: [900, 1900], col: E.lampPool, a: 0.3 } : LAMP, hands: { right: { at: hand, u: q.hit } } });
  const m = q.tongue ? { back: "", front: q.tongue(g, hand) } : LT.muzzle({ lick: q.lick, hand, k: 700, near: true, t });
  return cam(q.z, q.at ?? [520, 900], R.back + R.mid + m.back + g.svg + m.front + R.front + R.light + motes(t, 60, 480, 1000, 1100, 12, q.shut ? 0.2 : 0.4, 9));
}
SHOT[2] = (t, x) => { const s = x.s; return faceF({ t, z: lerp(1, 1.05, s / x.d), lick: lickU(x, t), hit: lickHit(x, t), dy: 1.5 * hz(s, 0.3, 0.6), expr: ex(s, [[0, "smileAsleep"], [0.06, "dreamy", 0.34], [0.78, "stopped", 0.45]]), look: tk(s, [[0.3, [0, 0.1]], [0.55, [0.15, 0]], [0.8, [0.95, -0.28]]]), hyaw: 5 * seg(s, 0.55, 0.95), roll: -3 * seg(s, 0.6, 1.1), blink: 0 }); };

// =====================================================================================================================================
// OVER HER SHOULDER, THE DOOR: 3, 5 (OVERDOOR)
// =====================================================================================================================================
function overF(q) {   // q: t, z, at, dog, girl, shadow 0..1
  const v = V.OVERDOOR, t = q.t, R = RM.room("OVERDOOR", { t, lampDown: 0, door: 1 }), d = DG.dog({ t, ...RIMD, rimFrom: [0.6, -1], ...q.dog }), gy = d.floor, c = d.at.chest?.[0] ?? q.dog.x;
  const sh = q.shadow ? (() => { const L = q.shadow * 420, a = q.dog.k * 0.44, id = LH.uid("sa"); return `<linearGradient id="${id}" x1="0" y1="${f1(gy - 20)}" x2="0" y2="${f1(gy + L)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${E.black}" stop-opacity=".62"/><stop offset="1" stop-color="${E.black}" stop-opacity=".3"/></linearGradient><path d="M${f1(c - a)} ${f1(gy - 30)}C${f1(c - a * 1.3)} ${f1(gy + L * 0.4)} ${f1(c - a * 1.9)} ${f1(gy + L * 0.6)} ${f1(c - a * 1.7)} ${f1(gy + L * 0.75)}C${f1(c - a * 2.2)} ${f1(gy + L * 0.8)} ${f1(c - a * 2)} ${f1(gy + L)} ${f1(c - a * 1.3)} ${f1(gy + L * 0.98)}C${f1(c - a * 0.7)} ${f1(gy + L * 1.1)} ${f1(c + a * 0.6)} ${f1(gy + L * 1.1)} ${f1(c + a * 0.9)} ${f1(gy + L * 0.98)}C${f1(c + a * 1.7)} ${f1(gy + L)} ${f1(c + a * 1.9)} ${f1(gy + L * 0.8)} ${f1(c + a * 1.4)} ${f1(gy + L * 0.74)}C${f1(c + a * 1.5)} ${f1(gy + L * 0.5)} ${f1(c + a * 1.2)} ${f1(gy + L * 0.3)} ${f1(c + a)} ${f1(gy - 30)}Z" fill="url(#${id})"/>`; })() : "";
  const g = PP.person({ ...v.who.girl, t, pose: "behind", ...q.girl });
  const [a, b] = q.inRoom ? [R.back + R.mid + sh + d.svg, ""] : [R.back + d.svg + R.mid, ""];
  return cam(q.z, q.at, a + b + g.svg + R.front + R.light + motes(t, 400, 420, 920, 1300, 16, 0.6, 5), ...(q.off ?? []));
}
SHOT[3] = (t, x) => { const s = x.s, l = mk(x, "lick", all(x, "lick").findIndex((a) => a >= x.t0)), dr = mk(x, "drop"), j = pulse(s, l + 0.02, 0.55, 0.07), v = V.OVERDOOR.who;
  return overF({ t, z: lerp(1, 1.045, s / x.d), at: [650, 760], dog: { ...v.dog, pose: "stand", t: s - dr + 1.4 * 40, look: [-0.35, 0.3], blink: 0, breathe: 1, earL: 0.25 * pulse(s, l, 0.4) }, girl: { x: v.girl.x + 26 * j, y: v.girl.y - 44 * j, roll: 8 * j, headYaw: v.girl.yaw - 8 * seg(s, l + 0.1, l + 0.5), sway: 0.25 * j, fly: 0.12 * j } }); };
SHOT[5] = (t, x) => { const s = x.s, st = mk(x, "step"), v = V.OVERDOOR.who, u = seg(s, st - 0.42, st + 0.02), after = seg(s, st, st + 0.35), b = seg(s, st - 0.2, st + 0.5);
  return overF({ t, z: lerp(1, 1.05, s / x.d), at: [630, 860], inRoom: true, shadow: lerp(0.55, 1, b), dog: { ...v.dogIn, x: lerp(652, 640, u), y: lerp(790, 860, u) + 10 * after, k: lerp(272, 310, u), pose: "walkIn", low: lerp(0.55, 1, seg(s, 0, st)), step: 0.25 * u, amt: 1, headPitch: 12, look: [-0.35, -0.55], expr: { from: "alert", to: "snarl", u: 0.6 * seg(s, 0.05, st + 0.1) }, blink: 0 }, girl: { x: v.girl.x - 40 * b, y: v.girl.y + 14 * b, k: v.girl.k * (1 + 0.05 * b), lean: -4 * b, roll: -3 * b, sway: -0.12 * b } }); };

// =====================================================================================================================================
// SHE SITS UP BETWEEN THE TWO: 4, 6 (BEDSIDE)
// =====================================================================================================================================
// the same dark muzzle as in frame 0 comes up over the mattress behind her back; edge = screen y where the quilt begins
function muzzleUp(q, t) { const m = LT.muzzle({ light: 1, t, ...q }), id = LH.uid("lhmz"); return `<clipPath id="${id}"><rect x="-140" y="0" width="1300" height="${q.edge}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${(1 - q.up) * 430})">${m.back}${m.front}</g></g>`; }
function sideF(q) {   // q: t, z, at, bump, dog, girl, nose
  const v = V.BEDSIDE, t = q.t, R = RM.room("BEDSIDE", { t, lampDown: 0, door: 1, bump: q.bump ?? 0 }), d = DG.dog({ ...v.who.dog, t, pose: "stand", ...RIMD, ...q.dog }), g = PP.person({ t, pose: "sitUp", light: LAMP, ...q.girl }), n = q.muz ? muzzleUp(q.muz, t) : "";
  return cam(q.z, q.at, R.back + d.svg + R.mid + g.front + g.hands + n + R.front + R.light + motes(t, 120, 430, 760, 1250, 14, 0.5, 7));
}
// 4 B: down on the floor, near: she has pulled her hand away and the muzzle of frame 0 comes out of the black after it, sniffs, licks its own lips
function snoutF(t, x) {
  const v = V.FLOOR, s = t - x.f0, d = x.f1 - x.f0, so = x.mark("snoutOut") - x.f0, u = snap(s, so - 0.03, so + 0.3), li = clamp((s - so - 0.42) / 0.4), on = Math.sin(Math.PI * li), R = RM.room("FLOOR", { t, lampDown: 0, door: 1 });
  const sn = hz(s, 5.5) * seg(s, so + 0.2, so + 0.3) * (1 - seg(s, so + 0.36, so + 0.46)), N = [lerp(150, 628, u) + 5 * sn + 10 * seg(s, so + 0.3, so + 0.5), lerp(1322, 1262, u) - 7 * sn - 8 * on], S0 = 1.12, h = [N[0] + lerp(-6, 58, on), N[1] + lerp(150, 34, on)];
  const m = LT.muzzle({ k: 430 * S0, hand: h, x: N[0] - h[0] + 111.4 * S0, y: N[1] - h[1] + 35.7 * S0, lick: 0.3 + 0.32 * li, t, light: lerp(0.1, 1, clamp(u * 1.4)), tongue: on > 0.03 ? 1 : 0 });
  const g = DG.dog({ ...v.who.dog, t, pose: "stand", ...RIMD, look: [-0.5, 0.6], headYaw: -20, headPitch: 6, blink: 0 }), hx = 520, hy = 552 + 3 * hz(s, 0.5);
  const her = PP.person({ x: hx, y: hy, k: 210, yaw: 40, t, pose: "sitUp", knees: true, seat: 942, light: LAMP, headYaw: 50, expr: "whisperFear", look: [0.95, 0], blink: 0 });
  return cam(lerp(1.42, 1.5, s / d), [690, 1330], R.back + g.svg + R.mid + R.front + her.svg + m.back + m.front + R.light + motes(t, 400, 620, 900, 1300, 12, 0.5, 5));
}
SHOT[4] = (t, x) => { if (x.framing === "B") return snoutF(t, x); const s = x.s, bp = mk(x, "bump"), up = snap(s, -0.08, 0.3), v = V.BEDSIDE.who.girl, b = tk(s, [[bp, 0], [bp + 0.13, 1], [bp + 0.26, 0.86], [bp + 0.5, 0]]), dn = seg(s, bp + 0.05, bp + 0.22);
  const y = v.y + 190 * (1 - up) - 34 * b + 3 * hz(s, 0.5), cx = v.x - 40 * (1 - up) - 10 * b;
  return sideF({ t, z: lerp(1, 1.05, s / x.d), at: [560, 900], bump: b, dog: { look: [-0.7, 0.2], blink: 0 }, girl: { ...v, x: cx, y, roll: 16 * (1 - up) - 5 * b, headYaw: lerp(48, 30, dn), pitch: 14 * dn, bow: 6 * (1 - up), expr: ex(s, [[0, "stopped"], [0.08, "whisper", 0.2], [bp + 0.04, "whisperFear", 0.2]]), talk: x.talk("L02", t), look: tk(s, [[bp + 0.05, [0.85, -0.05]], [bp + 0.18, [0.35, 1]]]), sway: 0.2 * (1 - up) + 0.1 * b, hands: { right: { at: [cx - 60, y + 330 + 6 * hz(s, 0.5)], z: 0.75, pose: "fist", palm: "us" }, left: { at: [cx + 78, y + 385], z: 0.7, pose: "rest" } } } }); };
SHOT[6] = (t, x) => { const s = x.s, no = mk(x, "nose"), li = all(x, "lick").map((a) => a - x.t0).find((a) => a > 0), v = V.BEDSIDE.who.girl6, slide = seg(s, no + 0.7, li - 0.12), up = tk(s, [[no - 0.12, 0], [no + 0.35, 0.5], [no + 0.6, 0.55], [no + 1.1, 1]]), hit = pulse(s, li, 0.6), hand = [474 + 6 * hit, 1140 + 8 * hit];
  return sideF({ t, z: lerp(1.4, 1.6, seg(s, 0, x.d)), at: [720, 975], dog: { look: [-0.7, 0.2], blink: 0, headRoll: 3 * seg(s, 1, 1.4) }, muz: { hand: [hand[0] - 8, hand[1] - 6], x: lerp(-70, 34, slide) - 5 * hz(s, 2.6) * (1 - slide), y: -150, k: 450, up, edge: 1222, lick: s < li - 0.3 ? 0.9 : clamp((s - li) / 0.55, -0.35, 1.02), tongue: s > li - 0.3 ? 1 : 0 }, girl: { ...v, x: 662, y: v.y + 3 * hz(s, 0.45) - 12 * hit, headYaw: 56, bow: 3, expr: ex(s, [[0, "whisperFear"], [li + 0.06, "fear", 0.15]]), look: tk(s, [[li + 0.12, [0.9, -0.05]], [li + 0.3, [-0.95, 0.4]]]), blink: s > li ? 0 : undefined, idle: 1 - seg(s, li, li + 0.05), hands: { right: { at: hand, z: -0.9, pose: "rest", aim: [-0.8, -0.45, -0.2], palm: "down", pole: [-0.7, 1, -0.2] }, left: { at: [676, 1068 + 3 * hz(s, 0.45)], z: 0.62, pose: "fist", palm: "us", pole: [0.5, 1, 0.1] } } } }); };

// =====================================================================================================================================
// CLOSE: 7, 8
// =====================================================================================================================================
function rails(y, x0, x1, xs, y1) {   // the iron head end of her bed, near: a round rail and its bars, warm light from the left
  const bar = (d, wd, h) => RP.line(d, INK, wd + 11) + RP.line(d, M.iron, wd) + RP.line(h, M.ironL, wd * 0.2, 0.9); return xs.map((a) => bar(`M${a} ${y}V${y1}`, 24, `M${a - 6} ${y + 24}V${y1}`)).join("") + bar(`M${x0} ${y}H${x1}`, 34, `M${x0} ${y - 9}H${x1}`) + xs.map((a) => RP.form(RP.oval(a, y, 27, 25), M.iron, 6, RP.fill(RP.oval(a - 9, y - 9, 8, 6), M.ironL, 0.9))).join("");
}
function closeF(q) { const t = q.t, R = RM.room("CLOSE", { t }), g = PP.person({ t, light: LAMP, ...q.girl }); return cam(q.z, q.at, R.back + (q.behind ?? "") + g.svg + R.light + motes(t, 40, 500, 500, 1500, 10, 0.45, 13)); }
const WALL7 = () => RP.drawing(812, 560, 7.2, 0, 5) + rails(1170, -140, 1230, [52, 292, 790, 1010], 2100);
SHOT[7] = (t, x) => { const s = x.s, v = V.CLOSE.who.girl, ho = w(x, "L04", 3), L = tk(s, [[0.1, [0.8, -0.25]], [0.34, [0.95, -0.35]], [0.48, [-0.9, 0.6]], [ho + 0.42, [-0.9, 0.85]], [ho + 0.56, [0, 0.05]]]), h = tk(s, [[0.36, 0], [0.62, 1], [ho + 0.36, 1], [ho + 0.62, 0.45]]);
  // behind her the snout from under the bed stays, half in the dark, breathes; at "home" it sinks slowly away
  const dn = seg(s, ho - 0.02, ho + 0.72), br = hz(s, 0.8), k = 640, S = k / 430, N = [262 + 4 * br + 5 * hz(s, 5) * (br > 0.4 ? 1 : 0), 1190 - 7 * br + 780 * dn], m = LT.muzzle({ k, hand: [N[0] + 111.4 * S, N[1] + 35.7 * S], lick: 0.3, t, tongue: 0, light: 0.55, dark: 0.08 });
  return closeF({ t, z: lerp(1, 1.07, s / x.d), at: [470, 1000], behind: WALL7() + m.svg, girl: { ...v, x: 590, yaw: 0, headYaw: lerp(12, -14, h), pitch: 4 * h, roll: lerp(1.5, -2, h), expr: "fear", look: L, blink: pulse(s, ho + 0.44, 0.12, 0.05) > 0.4 ? 1 : 0, idle: 0.3 } }); };
SHOT[8] = (t, x) => { const s = x.s, v = V.CLOSE.who.girl8, si = w(x, "L05", 1), e = ve(x, "L05"), sw = pulse(s, e + 0.28, 0.35, 0.12), nod = pulse(s, si, 0.35, 0.07);
  return closeF({ t, z: lerp(1.0, 1.05, s / x.d), at: [560, 960], behind: WALL7(), girl: { ...v, x: v.x + 8 * seg(s, 0, 0.4) + 14 * seg(s, si - 0.1, si + 0.12), y: v.y + 6 * sw - 5 * nod, headYaw: 36, pitch: 3 * nod + 6 * sw, roll: -2 * nod, expr: ex(s, [[0, "whisperFear"], [si - 0.06, "whisper", 0.14], [e + 0.1, "fear", 0.3]]), talk: x.talk("L05", t), look: [0.9, -0.12], blink: sw > 0.55 ? 1 : 0, idle: 0.5 } }); };

// =====================================================================================================================================
// THE DOORWAY AT THE HEIGHT OF A DOG: 9, 18 here, 34 and 38B in scene-b
// =====================================================================================================================================
// doordog({ t, z, at, lampDown (0), lamp, bed: anything for RM.room("DOORDOG"), dog: { x, y, k, pose, .. = DG.dog options }, floor (screen y his paws must stand on: moves him up or down), dy (whole picture), off [dx, dy], inRoom: true = he stands on our side of the frame })
//   -> svg.   DOORWAY: DOORSIT(s, sit) = his options for "sits at once" (rump lands at sit seconds);   DOORLEAVE(s, a, { d, back }) = he turns (1.1 s from a), walks out into the hall, d seconds in all, looks back once at a + back; near: true starts at dogNear
export function doordog(q) {
  const t = q.t, R = RM.room("DOORDOG", { t, lampDown: q.lampDown ?? 0, door: 1, lamp: q.lamp, ...(q.room ?? {}) }), d0 = q.dog, d = DG.dog({ t, ...RIMD, rimFrom: [0.4, -1], ...d0 }), up = q.floor === undefined ? 0 : q.floor - d.floor, b = up ? G(d.svg, `translate(0 ${f1(up)})`) : d.svg;
  return cam(q.z ?? 1, q.at ?? [560, 900], q.inRoom ? R.back + R.mid + b + R.front + R.light : R.back + b + R.mid + R.front + R.light + motes(t, 300, 420, 860, 1450, 16, 0.5, 21), ...(q.off ?? []));
}
export const DOORSIT = (s, sit, o = {}) => ({ ...V.DOORDOG.who.dog, pose: "sit", u: clamp((s - sit + 0.3) / 0.52), wag: 0.9 * seg(s, sit + 0.22, sit + 0.34) * (1 - seg(s, sit + 0.95, sit + 1.1)), blink: 0, ...o });
const FLOORY = (k) => 346 + 1.286 * k + 3.02 * k * 0.99;                                   // where a standing dog of size k has his paws in this camera
const FARY = (k) => 1530 + 2.394 * (k - 166);                                              // the same by the true perspective of the set (threshold: k 166)
const YO = 162;
export const DOORLEAVE = (s, a, o = {}) => {
  const A = o.near ? V.DOORDOG.who.dogNear : V.DOORDOG.who.dog, T = clamp((s - a) / 1.1), go = clamp((s - a - 0.12) / Math.max(0.3, (o.d ?? 1.6) - 0.12)), k1 = o.k1 ?? 158, k = lerp(A.k, k1 / 0.8, 1 - (1 - go) ** 1.5), ke = k * (1 - 0.2 * sm(T)), side = Math.sin(Math.PI * clamp((s - a) / 1.25)), b = o.back === undefined ? 0 : seg(s, a + o.back, a + o.back + 0.16) * (1 - seg(s, a + o.back + 0.36, a + o.back + 0.54));
  return { dog: { ...A, x: lerp(A.x, o.x1 ?? 610, sm(go)) - 0.62 * k * side, y: A.y, k, pose: "walkAway", yawOut: YO, turn: T, step: Math.max(0, (s - a - 1.1) * 1.05), blink: 0, expr: "earsDown", headPitch: undefined, ...(b > 0 ? { headYaw: lerp(YO, YO - 74, b) } : {}), ...(o.dog ?? {}) }, floor: lerp(FLOORY(ke), FARY(ke), sm(go * 1.15)) };
};
SHOT[9] = (t, x) => { const s = x.s, sit = mk(x, "sit"); return doordog({ t, z: lerp(1, 1.045, s / x.d), at: [560, 820], dog: DOORSIT(s, sit, { t: t + 0.3, look: [-0.25, 0.1], expr: ex(s, [[0, "alert"], [sit + 0.2, "calm", 0.3]]), headRoll: 2.5 * seg(s, sit + 0.4, sit + 0.7) }) }); };
SHOT[18] = (t, x) => { const s = x.s, te = mk(x, "teethGo"), wk = mk(x, "walk18"), dr = mk(x, "drop"), A = V.DOORDOG.who.dogNear, common = { t: s - dr + 57 * 1.4 + 0.952 };
  if (s < wk) return doordog({ t, z: 1 + 0.02 * s, at: [520, 860], lampDown: 1, inRoom: true, dog: { ...A, ...common, pose: "stand", expr: ex(s, [[0, "snarl"], [te - 0.05, "earsDown", 0.32]]), look: tk(s, [[te, [-0.4, 0]], [te + 0.25, [0, 0]]]), headPitch: 8 * seg(s, te, te + 0.4), blink: 0 }, floor: FLOORY(A.k) });
  const L = DOORLEAVE(s, wk, { near: true, d: x.d - wk, back: 0.98, dog: common }); return doordog({ t, z: 1 + 0.02 * s, at: [520, 860], lampDown: 1, inRoom: s < wk + 1.0, ...L }); };

// =====================================================================================================================================
// THE WHOLE BED: 10, 11 (one camera, 11 goes on where 10 ends)
// =====================================================================================================================================
export const thumpY = (s, m) => { const u = s - m; return u < 0 ? 0 : u < 0.067 ? -26 * snap(u, 0, 0.067) : u < 0.2 ? -26 * (1 - rush(u, 0.067, 0.2)) : u < 0.4 ? -8 * Math.sin((u - 0.2) / 0.2 * Math.PI) : 0; };   // 10 and 35: the whole picture jumps
const PUSH10 = (u) => ({ z: lerp(1, 1.07, u), at: [640, 1400] });
function bedF(q) {   // q: t, push u, dy, jump, dustU, girl, dog, out
  const t = q.t, R = RM.room("BEDWIDE", { t, lampDown: 0, door: 1, jump: q.jump ?? 0, dustU: q.dustU ?? 0 }), p = PUSH10(q.u), g = PP.person({ t, pose: "sitUp", knees: true, light: LAMP, ...q.girl }), d = DG.dog({ ...V.BEDWIDE.who.dog, x: 952, t, ...RIMD, ...q.dog }), seat = -(q.hop ?? 0), her = RP.clipTo("M-200 -200H1300V1172H-200Z", G(g.svg, `translate(0 ${f1(seat)})`));      // the quilt covers her knees; nothing of her below the bed
  const o = q.out ? DG.dog({ t, copy: true, pose: "crawlOut", light: { from: [120, 700] }, ...q.out }).svg : "";
  return cam(q.z ?? p.z, q.at ?? p.at, R.back + d.svg + R.mid + her + R.front + (q.glint ?? "") + o + R.light + motes(t, 60, 600, 860, 1500, 14, 0.4, 31), 0, q.dy ?? 0);
}
// somebody is under there: two eyes and a wet nose in the black, where the crawl of 11 begins; dy = how far he still sits higher
let CRAWL0 = null;
function glints(t, dy, a) { CRAWL0 ??= DG.dog({ t: 1, copy: true, pose: "crawlOut", u: 0.03 }).at; const c = CRAWL0, m = 1.5 * hz(t, 0.21), g = (x, y, k) => RP.fill(RP.oval(x, y, 17 * k, 14 * k), M.brassL, 0.9) + RP.fill(RP.oval(x, y, 7 * k, 12 * k), E.pupil) + RP.fill(RP.oval(x - 6 * k, y - 6 * k, 4.4 * k), E.glint); return `<g opacity="${a.toFixed(2)}">` + [c.eyeL, c.eyeR].map((e) => g(e[0] + m, e[1] + dy, 1.3)).join("") + RP.fill(RP.oval(c.nose[0] + m, c.nose[1] + dy, 30, 21), M.nose, 0.95) + RP.fill(RP.lens(c.nose[0] - 26 + m, c.nose[1] - 7 + dy, c.nose[0] + 24 + m, c.nose[1] - 9 + dy, 7, -8), E.wet, 0.85) + RP.fill(RP.oval(c.nose[0] - 8 + m, c.nose[1] - 12 + dy, 9, 4.5), E.wetL) + "</g>"; }
const GY = 628;
const WALL = (s) => ({ ...V.BEDWIDE.who.girl, y: GY, expr: "terror", shake: 0.5, headYaw: 16, look: [0.15, 0.95] });
SHOT[10] = (t, x) => { const s = x.s, m = mk(x, "THUMP"), y = thumpY(s, m), j = Math.abs(y) / 26, v = V.BEDWIDE.who.girl, back = seg(s, m + 0.15, m + 0.6), hop = s < m ? 0 : 44 * Math.sin(Math.PI * clamp((s - m) / 0.3)), st = 1 - clamp((s - m - 0.12) / 0.5);
  const sit = snap(s, m - 0.05, m + 0.1), bob = 14 * Math.sin(Math.PI * clamp((s - m - 0.1) / 0.18));
  return bedF({ t, glint: glints(t, -110 * (1 - sit) - bob, seg(s, -0.1, 0.06)), u: 0, z: lerp(1, 1.16, seg(s, m + 0.35, x.d + 0.5)), at: [560, 1480], dy: y, hop: hop - 2 * hz(s, 0.9), jump: j * 0.8, dustU: clamp((s - m) / 1.5), girl: { ...v, y: GY, roll: 6 * pulse(s, m, 0.4), headYaw: lerp(34, 16, back), shake: 0.5 * back, expr: ex(s, [[0, "fear"], [m, "terror", 0.08]]), look: tk(s, [[m, [0.8, 0.1]], [m + 0.2, [0.8, 0.1]], [m + 0.45, [0.15, 0.95]]]), sway: 0.3 * pulse(s, m, 0.5), blink: 0 }, dog: { pose: "sit", u: st, headPitch: -6 * pulse(s, m, 0.4), expr: ex(s, [[0, "calm"], [m + 0.03, "alert", 0.12]]), look: [-0.7, 0.3], blink: 0, earL: 0.5 * pulse(s, m, 0.5), earR: 0.5 * pulse(s, m, 0.5) } }); };
SHOT[11] = (t, x) => { const s = x.s, c0 = mk(x, "crawl", 0), c1 = mk(x, "crawl", 1), fh = mk(x, "faceHit"), u = tk(s, [[c0, 0.03], [c0 + 0.2, 0.05], [x.f1 - x.t0 < x.d - 0.1 ? x.f1 - x.t0 : 1.3, 0.48], [fh, 0.695], [c1, 1]], (q) => lerp(q, sm(q), 0.3)), A = x.framing === "A", ua = A ? seg(t, x.f0 - 0.3, x.f1) : 0;
  return bedF({ t, ...(A ? { z: lerp(1.75, 2, ua), at: [505, 1850] } : {}), u: lerp(0.5, 1, seg(s, -0.6, x.d)), hop: -2 * hz(s, 0.9), girl: { ...WALL(s), look: tk(s, [[fh, [0.15, 0.95]], [fh + 0.6, [0.2, 0.9]], [fh + 0.8, [0.8, 0.2]], [c1 + 0.25, [0.8, 0.2]], [c1 + 0.45, [0.2, 0.9]]]), blink: 0 }, dog: { pose: "stand", expr: ex(s, [[0, "alert"], [fh + 0.25, "earsDown", 0.35]]), look: [-0.8, 0.4], blink: 0, headYaw: -34 }, out: { u, look: tk(s, [[fh + 0.3, [-0.2, -0.1]], [c1, [0, 0]]]) } }); };

// =====================================================================================================================================
// THE FIGHT: 12, and the lamp that rolls on into 13
// =====================================================================================================================================
SHOT[12] = (t, x) => { const s = x.s, lf = mk(x, "lampFall"), f = DG.fight({ x: 540, y: 1130, r: 470, t: s }), [sx, sy] = shake(t, f.hit, 10), down = s >= lf, a = V.FIGHT.lamp0, b = V.FIGHT.lamp1, u = clamp((s - lf) / 0.42), r = clamp((s - lf - 0.42) / (x.d - lf - 0.42));
  const lx = u < 1 ? lerp(a[0], 330, u) : lerp(330, b[0], r), ly = u < 1 ? lerp(a[1], 1690, u * u) - 160 * Math.sin(Math.PI * u) : 1690 - 90 * r - 60 * Math.sin(Math.PI * clamp((s - lf - 0.42) / 0.22)) , lk = u < 1 ? lerp(130, 330, u) : lerp(330, 215, r), ang = 300 * u + 620 * r;
  const R = RM.room("FIGHT", { t, lampDown: down ? 1 : 0, lampProp: down ? false : undefined, door: 1, lamp: down ? 0.9 : 1 }), lp = down ? RP.lampProp({ x: lx, y: ly, k: lk, ang: ang + 90, t }) : null, sl = down ? RM.spinLight({ ang, t, x: lx, y: ly, a: seg(s, lf + 0.1, lf + 0.4) }) : { back: "", light: "" };
  return cam(1.02 + 0.05 * s / x.d, [540, 1130], R.back + sl.back + R.mid + f.svg + (lp?.svg ?? "") + R.front + R.light + sl.light + (lp?.light ?? ""), sx, sy); };

// =====================================================================================================================================
// TWO DOGS: 13, 15A (TWODOGS), 14 (PUZZLE)
// =====================================================================================================================================
const LOW = { from: [900, 1560] };
function twoF(q) {   // q: t, z, at, left, right, girl, lamp { x, y, ang, a (spin) } | null, sh [left, right] shadow stretch, ball
  const v = V.TWODOGS, t = q.t, S = q.sh ?? [1, 1], shd = [SW.thingShadow({ x: 330, y: 430, k: 235, t, jaw: 0.3, reach: 0.45, up: 0.2, lamp: 0.34, ...q.sw }), RP.dogShadow({ x: 812, y: 560, k: 330, a: 0.8 })], R = RM.room("TWODOGS", { t, lampDown: 1, door: 1, shadows: shd, lampProp: q.lamp ? false : undefined });
  const ds = DG.pair({ ...v.who.left, pose: "sit", copy: true, t, light: LOW, ...q.left }, { ...v.who.right, pose: "sit", t, light: LOW, ...q.right }), g = PP.person({ ...v.who.girl, t, pose: "behind", light: FLOOR, ...q.girl }), L = q.lamp ? RP.lampProp({ ...q.lamp, t }) : null, sl = q.lamp && q.lamp.a > 0.01 ? RM.spinLight({ ang: q.lamp.ang - 90, t, x: q.lamp.x, y: q.lamp.y, a: q.lamp.a }) : { back: "", light: "" };
  return cam(q.z, q.at ?? [545, 850], R.back + sl.back + ds + (q.ball ?? "") + R.mid + (L?.svg ?? "") + g.svg + (q.over ?? "") + R.front + R.light + sl.light + (L?.light ?? "") + motes(t, 100, 500, 1000, 1400, 18, 0.45, 41));
}
SHOT[13] = (t, x) => { const s = x.s, st = mk(x, "lampStop"), v = V.TWODOGS, u = clamp(s / st), roll = 1 - (1 - u) ** 2, over = 9 * Math.exp(-Math.max(0, s - st) * 5) * Math.sin((s - st) * 14) * (s > st ? 1 : 0), q0 = ve(x, "L08") - x.d, l8 = w(x, "L08", 0); void q0;
  const pant = (o, a, b) => { const p = 1 - seg(s, a, b), e = { from: "pant", to: o, u: 1 - p }; return { expr: e, jaw: 0.06 * p * hz(s, 2.6, a), breathe: 1 + 1.6 * p }; };
  return twoF({ t, z: lerp(1, 1.05, s / x.d), sh: [1 + 0.1 * seg(s, 0.6, x.d), 1], lamp: { x: lerp(560, v.lamp[0], roll), y: lerp(1590, v.lamp[1], roll), k: v.lamp[2], ang: -58 - 300 * (1 - roll) + over, a: 1 - seg(s, st - 0.1, st + 0.35) }, left: { ...pant("watch", l8 - 0.02, l8 + 0.2), look: [0.15, 0.4], wag: 0 }, right: { ...pant("calm", l8 + 0.55, l8 + 0.85), look: [-0.1, 0.4], wag: 0.25 * (1 - seg(s, l8, l8 + 0.4)) },
    girl: { headYaw: tk(s, [[0.3, 180], [0.62, 212], [1.05, 212], [1.4, 148], [1.85, 148], [2.2, 212]]), sway: tk(s, [[0.3, 0], [0.62, -0.08], [1.1, 0], [1.4, 0.08], [1.9, 0], [2.2, -0.08], [2.6, 0]]) } }); };
SHOT[14] = (t, x) => { const s = x.s, ti = mk(x, "tilt"), dr = mk(x, "drop"), v = V.PUZZLE.who, lk = { from: [540, 2300] }, r = tk(s, [[ti, 0], [ti + 0.25, 16], [ti + 0.42, 14]]), R = RM.room("PUZZLE", { t, lampDown: 1 }), y = 2 * hz(s, 0.4);
  const a = DG.dog({ ...v.left, pose: "sit", copy: true, t, light: lk, headRoll: r, look: [0.1, -0.1] }), b = DG.dog({ ...v.right, y: v.right.y + y * 0, pose: "sit", t: s - dr + 80 * 1.4 + 0.952, light: lk, headRoll: r, look: tk(s, [[0.4, [-0.1, -0.1]], [0.55, [-0.25, 0]], [1.6, [-0.1, -0.1]]]), earL: 0.25 * pulse(s, ti, 0.3), blink: pulse(s, 0.55, 0.14, 0.06) > 0.3 ? 1 : 0 });
  return cam(lerp(1, 1.05, s / x.d), [540, 1000], R.back + RP.dogShadow({ x: 850, y: 660, k: 500, a: 0.85 }) + SW.thingShadow({ x: 330, y: 560, k: 330 + 16 * seg(s, 0, x.d), t, up: 0.3 + 0.3 * seg(s, ti, x.d), jaw: tk(s, [[ti + 0.15, 0.12], [ti + 0.6, 0.95]]), reach: tk(s, [[ti + 0.2, 0.3], [ti + 1.3, 0.95]]), claw: seg(s, ti + 0.3, ti + 1.1), lamp: 0.5 }) + a.svg + b.svg + R.light + motes(t, 60, 500, 1020, 1500, 12, 0.35, 51)); };
function ballA(t, x) { const s = t - x.f0, st = x.mark("ballRoll") - x.f0, d = x.f1 - x.f0, v = V.TWODOGS, u = clamp((s - st) / 1), e = 1 - (1 - u) ** 2.2, out = 1 - seg(s, st + 0.02, st + 0.4), bx = lerp(640, 552, e), by = lerp(1545, 1250, e), r = lerp(88, 66, e), dn = seg(s, st + 0.35, st + 0.95), hx = lerp(640, 662, seg(s, st - 0.12, st + 0.12)), hy = 1560 - 40 * pulse(s, st, 0.5, 0.1);
  return twoF({ t, z: lerp(1.12, 1.25, sm(s / d)), at: [548, 1262], left: { headPitch: lerp(8, 34, dn), headYaw: lerp(20, 34, e), headRoll: 8 * dn, look: [0.55 - 0.1 * e, lerp(0.95, 0.75, e)], earL: 0.3 * e }, right: { expr: "unsure", headYaw: -50, look: [-1, 0.1], headPitch: 2, blink: 0 }, ball: s < st + 0.06 ? "" : DG.ball({ x: bx, y: by, r, spin: -520 * e, t }),
    girl: { x: 372, y: 1440, roll: 3, headYaw: 164, lean: 3, hands: { right: { at: [hx, hy], z: 0.9, pose: "flat", palm: "down", aim: [0.3, -0.6, -0.7] } } }, over: s < st + 0.06 ? DG.ball({ x: 652, y: 1490, r: 88, spin: 0, t, shadow: false }) : "" }); void out; }

// =====================================================================================================================================
// HER LAP: 15B, 16 (LAP)
// =====================================================================================================================================
const LAPC = { x: 612, y: 1150, lap: [446, 1292], girl: 236 };
function lapF(q) {   // q: t, z, at, off, girl, copy, dog, hand over
  const v = V.LAP, t = q.t, R = RM.room("LAP", { t, lampDown: 1, door: 1, shadows: [RP.dogShadow({ x: 870, y: 470, k: 330, a: 0.85 }), SW.thingShadow({ x: 330, y: 450, k: 215, slim: 1, dir: -1, t, up: 0.4, jaw: 0.35, reach: 0.3, lamp: 0.42, ...q.sw })] }), g = PP.person({ ...v.who.girl, x: LAPC.girl, t, pose: "sitEdge", seat: v.mattress, light: FLOOR, ...q.girl }), c = DG.dog({ ...v.who.copy, x: LAPC.x, y: LAPC.y, copy: true, pose: "lapHead", lap: LAPC.lap, t, light: LOW, ...q.copy }), d = DG.dog({ ...v.who.dog, pose: "sit", t, light: LOW, ...q.dog });
  return cam(q.z, q.at, R.back + R.mid + g.front + c.back + c.front + g.hands + (q.tongue?.(c) ?? "") + d.svg + R.front + R.light + motes(t, 200, 500, 1000, 1500, 14, 0.4, 61), ...(q.off ?? []));
}
SHOT[15] = (t, x) => { if (x.framing === "A") return ballA(t, x);
  const s = t - x.f0, d = x.f1 - x.f0, la = x.mark("ballLay") - x.f0, lay = clamp((s - la + 0.75) / 1), tw = Math.max(0.3 * pulse(s, 0.7, 0.3), 0.45 * pulse(s, 1.75, 0.5, 0.1));
  return lapF({ t, z: lerp(1, 1.05, s / d), at: [470, 1050], girl: { expr: ex(s, [[0, "doubt"], [la + 0.1, "relief", 0.5]]), pitch: 10, look: [0.6, 0.8], } , copy: { ball: 1, ballK: 1.7, lay, look: tk(s, [[la, [-0.2, 0.3]], [la + 0.3, [-0.55, -0.85]]]), wag: 0.5 * seg(s, la, la + 0.3) }, dog: { expr: { from: "unsure", to: "snarl", u: tw }, look: [-0.9, 0.5], headYaw: -84, blink: 0 } }); };
SHOT[16] = (t, x) => { const s = x.s, li = mk(x, "lick", all(x, "lick").findIndex((a) => a >= x.t0)), ju = mk(x, "jump"), v = V.LAP, hit = pulse(s, li, 0.5), J = clamp((s - ju) / 0.2), away = snap(s, ju + 0.27, ju + 0.46), near = seg(s, ju + 0.06, ju + 0.2) * (1 - seg(s, ju + 0.34, ju + 0.5)), give = seg(s, 0, li - 0.08), sk = shake(t, pulse(s, ju + 0.34, 0.45) + 0.5 * pulse(s, ju + 0.7, 0.25) + 0.5 * pulse(s, ju + 1.02, 0.25), 10);
  const h0 = lerp(330, 408, give), hy0 = lerp(1240, 1196, give) - 60 * Math.sin(Math.PI * give) * 0.4, hand = [lerp(h0 + 6 * hit, 300, away), lerp(hy0 + 8 * hit, 1040, away)], jo = V.LAP.who.jump, D = V.LAP.who.dog, e = 1 - (1 - J) ** 2;
  const bite = (a) => pulse(s, ju + a, 0.16, 0.05), snapU = bite(0.66) + bite(0.98); const lunge = () => { const k = lerp(D.k, jo.k, e), X = lerp(D.x, jo.x, e), Y = lerp(D.y + 60, jo.y, e) - 40 * Math.sin(Math.PI * J), u = clamp(0.1 + 0.9 * J), ee = u * u * (3 - 2 * u); return { x: X - 26 * snapU - 62 * near - 0.985 * (1 - ee) * 1.5 * k, y: Y + 26 * near - (1 - ee) * 0.75 * k, k, yaw: -80, pose: "jump", u, expr: "snarl", headRoll: -5 * snapU, swing: 12 * snapU, jaw: Math.max(lerp(0, 0.25, seg(s, ju + 0.45, ju + 0.55)), 1.25 * seg(s, ju + 0.02, ju + 0.15) * (1 - rush(s, ju + 0.29, ju + 0.36)), 0.95 * snapU), look: [-0.9, 0.2], blink: 0 }; };
  const cr = seg(s, ju - 0.14, ju), dog = s < ju ? { x: D.x + 26 * cr, y: D.y + 60 * cr, expr: { from: "unsure", to: "snarl", u: 0.65 * seg(s, 0.68, 1.0) + 0.35 * cr }, look: [-0.9, 0.5], headYaw: -84, blink: 0 } : lunge();
  return lapF({ t, z: lerp(1.02, 1.06, s / x.d) + 0.2 * snap(s, ju + 0.02, ju + 0.22), at: [470, 1050], off: sk, girl: { x: LAPC.girl - 60 * away - 14 * snapU, y: v.who.girl.y + 24 * away, roll: 6 - 20 * away, bow: -8 * away, expr: ex(s, [[0, "relief"], [ju + 0.14, "terror", 0.1]]), pitch: lerp(8, -4, away), look: tk(s, [[ju, [0.5, 0.8]], [ju + 0.12, [0.95, 0.35]]]), blink: s > ju - 0.2 ? 0 : undefined, sway: -0.3 * pulse(s, ju + 0.27, 0.5), hands: { right: { at: hand, z: lerp(0.8, 0.6, away), pose: away > 0.5 ? "fist" : "flat", palm: "up", aim: [1, 0.15 - 0.8 * away, 0.1] } } }, copy: { ball: 1, ballK: 1.7, lay: 1, lick: s < li - 0.12 || s > li + 0.5 ? undefined : clamp((s - li + 0.12) / 0.6), look: [-0.4, -0.5], wag: 0.6, x: LAPC.x - 6 * hit }, dog, tongue: (c) => tongueTo(s, li, [c.at.mouth[0] + 14, c.at.mouth[1]], hand, 58, t) }); };

// =====================================================================================================================================
// OUT: 17 (SCREAM)
// =====================================================================================================================================
SHOT[17] = (t, x) => { const s = x.s, v = V.SCREAM, R = RM.room("SCREAM", { t, lampDown: 1, door: 1, shadows: [SW.thingShadow({ x: 290, y: 420, k: 270, t, up: 0.3, jaw: 0.25 + 0.6 * seg(s, 0.3, 1.8), reach: 0.2, lamp: 0.4 })] }), o = [w(x, "L11", 0), w(x, "L11", 1), w(x, "L11", 2), w(x, "L11", 3)], p = o.map((a) => pulse(s, a, 0.45, 0.07)), arm = snap(s, o[0] - 0.08, o[0] + 0.16), e = ve(x, "L11"), work = p[0] + 0.6 * p[1] + 0.8 * p[2] + p[3], tn = seg(s, o[1] - 0.05, o[1] + 0.45) * (1 - seg(s, o[1] + 1.0, o[1] + 1.4));
  const g = PP.person({ ...v.who.girl, x: v.who.girl.x + 16 * work, y: 925 + 10 * work, k: 470, t, pose: "sitUp", bow: 10 + 6 * work, headYaw: 40, roll: 2 * work, expr: ex(s, [[0, "command"], [o[0] - 0.02, "scream", 0.1], [o[1] - 0.06, "command", 0.12], [o[3] - 0.06, "scream", 0.1], [e + 0.1, "crying", 0.4]]), tear: clamp(0.5 + s), talk: x.talk("L11", t), look: [0.9, 0], blink: 0, sway: 0.12 * work, shake: 0.4, light: FLOOR, hands: { left: { at: [lerp(800, v.hand[0], arm) + 14 * work * arm, lerp(1190, v.hand[1], arm)], stretch: true, pose: "point", aim: [1, 0.1, 0.2] }, right: { at: [470 + 10 * work, 1600], z: 0.6, pose: "fist" } } });
  const c = DG.dog({ ...v.who.copy, x: 112, y: 1450, yaw: 122, headYaw: lerp(122, 43, tn), copy: true, pose: "sit", t, light: { from: [1000, 1700] }, look: [-0.6 * tn, 0], rim: E.rimWarm, rimFrom: [1, 0] });
  return cam(lerp(1, 1.06, s / x.d), [560, 960], R.back + R.mid + g.svg + c.svg + R.front + R.light + motes(t, 200, 500, 1000, 1500, 14, 0.4, 71), ...shake(t, 0.5 * p[0] + 0.5 * p[3], 7)); };

// =====================================================================================================================================
// THE DOOR FROM INSIDE: 19 (DOORIN)
// =====================================================================================================================================
SHOT[19] = (t, x) => { const s = x.s, v = V.DOORIN, sh = mk(x, "doorShut"), ke = mk(x, "keyLock"), h0 = mk(x, "hindUp", 0), h1 = mk(x, "hindUp", 1), tr = mk(x, "turnRound"), door = 0.62 * (1 - rush(s, -0.12, sh)), u = seg(s, h0, h1) * (1 - rush(s, tr + 0.02, tr + 0.2)), T = seg(s, tr, tr + 0.42), hT = seg(s, tr - 0.03, tr + 0.3), lean = seg(s, ke + 0.25, ke + 0.55) * (1 - seg(s, tr - 0.15, tr + 0.05));
  const fl = 1610, y0 = 775, k = PP.kFor(y0, fl), gx = 770, CK = 205, cy = 1140, cx = 396, R = RM.room("DOORIN", { t, lampDown: 1, door, turn: seg(s, ke - 0.1, ke + 0.08), bang: pulse(s, sh, 0.2), dustU: clamp((s - sh) / 0.9) * (s > sh ? 1 : 0), shadows: [SW.thingShadow({ x: lerp(215, 330, u), y: lerp(830, 470, u), k: lerp(250, 330, u), t, up: u, jaw: lerp(0.2, 1, u), reach: lerp(0.15, 1, u), claw: u, lamp: 0.4 })] });
  const key = seg(s, sh + 0.14, ke - 0.12) * (1 - seg(s, ke + 0.14, ke + 0.4)), yaw = lerp(168, 325, T), hyaw = lerp(168, 325, hT), wrap = (a) => (a > 180 ? a - 360 : a), px = lerp(930, 850, 1 - door / 0.62), free = seg(s, tr - 0.05, tr + 0.25);
  const L = [lerp(lerp(684, v.key[0] + 10, key), 660, free), lerp(lerp(850, v.key[1] + 5, key), 1190, free)], Rr = [lerp(px, 860, free), lerp(850, 1190, free)];
  const g = PP.person({ x: gx, y: y0 + 10 * lean + 4 * seg(s, tr + 0.5, tr + 0.8), k, floor: fl, t, pose: "stand", yaw: wrap(yaw), headYaw: wrap(hyaw), braid: 1 - seg(s, tr + 0.04, tr + 0.4), braidSide: 1, bow: 6 + 8 * lean - 6 * T, pitch: 10 * lean, expr: ex(s, [[0, "stopped"], [tr + 0.45, "relief", 0.3]]), look: [-0.7, 0.4], light: FLOORL, sway: 0.25 * pulse(s, tr + 0.1, 0.5, 0.1), hands: free < 0.5 ? { left: { at: L, z: -0.35, pose: key > 0.5 ? "grip" : "push", palm: "away", aim: [-0.5, -0.8, -0.3], pole: [-0.35, 1, 0.5] }, right: { at: Rr, z: -0.35, pose: "push", palm: "away", aim: [0.15, -1, -0.1], pole: [0.35, 1, 0.5] } } : undefined });
  const c = DG.dog({ x: cx, y: cy, k: CK, yaw: 52, headYaw: lerp(52, 74, u), copy: true, pose: "hindUp", u, t, breathe: 1 - u, idle: 1 - u, light: { from: [420, 1640] }, look: [0.8, 0.15 * u], wag: 0.9 * seg(s, tr + 0.25, tr + 0.4), headPitch: lerp(-4, 0, u), blink: 0, rim: E.rimWarm, rimFrom: [-0.3, 1] }), eye = u > 0.6 ? (() => { const e = c.at.eyeR, a = seg(u, 0.6, 1); return `<g opacity="${a.toFixed(2)}">` + RP.fill(RP.oval(e[0], e[1], 9, 8.5), E.lampPool, 0.95) + RP.fill(RP.oval(e[0] + 1.5, e[1] + 0.5, 3.4, 5.6), E.pupil) + RP.fill(RP.oval(e[0] - 3, e[1] - 3.6, 2.4), E.glint) + "</g>"; })() : "";      // its eye catches the lamp
  return cam(lerp(1, 1.05, s / x.d), [560, 900], R.back + RP.clipTo("M585 372H985V1530H585Z", SW.thingShadow({ x: lerp(215, 330, u), y: lerp(830, 470, u), k: lerp(250, 330, u), t, up: u, jaw: lerp(0.2, 1, u), reach: lerp(0.15, 1, u), claw: u, a: 0.72, eye: 0 })) + R.mid + g.svg + c.svg + eye + R.front + R.light + motes(t, 60, 500, 560, 1500, 14, 0.4, 81), ...shake(t, pulse(s, sh, 0.25), 6)); };

// =====================================================================================================================================
// OUTSIDE HER DOOR: 20 (HALLSIDE)
// =====================================================================================================================================
SHOT[20] = (t, x) => { const s = x.s, v = V.HALLSIDE, R = RM.hall("HALLSIDE", { t, gapLight: 0.85 + 0.15 * hz(s, 0.7) }), up = 40 * (1 - rush(s, 0.05, 0.5)) + 5 * Math.sin(Math.PI * clamp((s - 0.5) / 0.14)), br = 0.5 + 0.5 * hz(s, 0.55);
  const d = DG.dog({ ...v.who.dog, y: v.who.dog.y - up, pose: "free", body: "lieSide", mod: (p) => { p.hd = [p.hd[0], p.hd[1] + up / v.who.dog.k * 24]; }, t: t + 0.4, headPitch: 2 - 4 * up / 40 + 1.5 * br, look: tk(s, [[0.6, [0.95, 0.3]], [1.3, [0.9, 0.2]], [1.5, [0.7, -0.6]], [2.0, [0.7, -0.6]], [2.2, [0.95, 0.15]]]), blink: 0, earR: 0.6 * pulse(s, 1.32, 0.3), sniff: 0.6 * seg(s, 0.5, 0.8), expr: "alert" });
  let puff = ""; for (let i = 0; i < 9; i++) { const u = ((s * 0.55 + hash(i) * 0.25) % 1), a = Math.sin(Math.PI * clamp(u * 1.4)) * seg(s, 0.4, 0.7) * 0.5; puff += `<circle cx="${f1(850 + 90 * u * (0.5 + hash(i * 3)) + 8 * i)}" cy="${f1(1505 - 46 * u * hash(i * 7 + 1))}" r="${f1(2 + 3 * hash(i * 5))}" fill="${E.lampCore}" opacity="${a.toFixed(2)}"/>`; }
  return cam(lerp(1, 1.055, s / x.d), [760, 1300], R.back + d.svg + R.mid + R.front + R.light + puff + motes(t, 100, 500, 900, 1400, 10, 0.3, 91)); };

// 21: the picture of frame 0 again, dark
SHOT[21] = (t, x) => { const s = x.s, ln = 1 - snap(s, -0.1, 0.4), n = lickN(x, t); return floorF({ t, u: s / x.d, shut: true, lick: lickU(x, t), hit: lickHit(x, t), dy: -70 * ln + 1.5 * hz(s, 0.3), hy: -90 * ln, hx: -10 * ln, breath: s * 0.45, talk: x.talk("L13", t), expr: { from: "dreamy", to: { name: "smileAsleep", ms: 0.92 + 0.05 * n, cheek: 0.3 + 0.06 * n }, u: seg(s, 0.1, 0.7) } }); };
// 22: the tongue gets smaller
SHOT[22] = (t, x) => { const s = x.s, L = x.marks("lick"), W = [1, 0.75, 0.5, 0.3], i = Math.max(0, L.findLastIndex((a) => t >= a - 0.2)), a = L[i] - x.t0, st = mk(x, "smileStops"), on = seg(s, a - 0.2, a - 0.02), off = seg(s, a + 0.34, a + 0.44 + 0.0), here = on * (1 - off), dn = clamp((s - a) / 0.34), hit = lickHit(x, t, 0.4, L) * (1 - 0.6 * i / 3);
  const tongue = (g, h) => { const W0 = 92 * W[i], top = [h[0] + 14, lerp(h[1] - 70, h[1] + 40, sm(dn))], z = i / 3, r = [h[0] - lerp(330, 150, z) - 30 * (1 - here), h[1] + lerp(440, 250, z)], T = [lerp(r[0], top[0], here), lerp(r[1], top[1], here)], q = (u, bx, by) => [lerp(r[0], T[0], u) + bx, lerp(r[1], T[1], u) + by]; return here < 0.03 ? "" : LT.lhTongue({ path: [r, q(0.35, -10, -40), q(0.7, -16, -60 * here), q(0.88, -20, -24 * here), T], w: W0, t }) + dark(r[0], r[1], lerp(230, 175, z)); };
  return faceF({ t, z: lerp(1, 1.08, s / x.d), at: [480, 800], shut: true, hit, dy: 1.5 * hz(s, 0.3), hy: -70, expr: ex(s, [[0, "smileAsleep"], [st, { name: "smileAsleep", ms: -0.15, cheek: 0, bl: 0.5 }, 0.3], [st + 0.42, { name: "fear", open: 1.02, bi: 0.03, ms: -0.2, tr: 0 }, 0.3]]), look: [0.1, -0.1], blink: 0, tongue }); };

export { floorF, faceF };   // the look back (scene-c) uses the same two pictures
export const HAS = Array.from({ length: 22 }, (_, i) => i + 1);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
