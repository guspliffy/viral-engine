// We don't have a clown: SCENES 1-18 (the call, the sofa, the stairs, Toby's room, the blanket, past him). Composer SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, clown, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s (seconds in the shot), d (its length), f0 f1 framing, word(id, n), voEnd(id), talk(id, t), squeaks, steps. Every time below hangs on these: no board time, no shot length is typed.
//   One function per camera (sofaF, nearF, backF, sideF, upF, turnF, bedF, doorbackF, roomF ...) takes a plain STATE; SHOT[n](t, x) moves it.
//   For 32 / 33 (SB): PUSH1 = the push of shot 1: CP.push(PUSH1.z(u), PUSH1.at), u = 0..1 over the shot.
//   THE RULE: while somebody looks at him his state is a const, only t runs (threads).
// ===================================================================
import * as CL from "./legend-cl-look.mjs";
import * as CP from "./legend-cl-plan.mjs";
import * as CC from "./legend-cl-clown.mjs";
import * as PP from "./legend-cl-people.mjs";
import * as CH from "./legend-cl-house.mjs";
import * as RM from "./legend-cl-room.mjs";
import * as CR from "./legend-cl-props.mjs";
const { M, E, INK, hash, mix } = CL, V = CP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a));                                            // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;                          // full speed at once, comes to rest
const rush = (s, a, b) => clamp((s - a) / (b - a)) ** 1.7;                                  // gathers speed, stops dead
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len) => (s < a ? 0 : Math.exp(-(s - a) / len * 3) * clamp((s - a) / 0.03));
const w = (x, id, n) => (x.word(id, n) ?? x.at?.(id) ?? x.t0) - x.t0, ve = (x, id) => x.voEnd(id) - x.t0, f1 = (v) => (+v).toFixed(1);
// ---------------------------------------------------------------- picture
const P = (view, who) => { const [x, y, k] = V[view].people[who]; return { x, y, k }; };
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, push = (z, at, s, dx = 0, dy = 0) => G(s, CP.push(z, at, dx, dy));
const inside = (d, s) => { const id = CL.uid("sa"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const TVL = { from: [1080, 1300], col: E.bulb, a: 0.3 }, LAMP = (x = 1000, y = 1130, a = 0.3) => ({ from: [x, y], col: E.lampPool, a });
const ear = (j, battery, t, out = 0) => (j.at.phoneHidden || !j.at.phone ? "" : CR.phone({ x: j.at.phone[0] + Math.sin(j.at.phone[2] * 0.01745) * out * j.at.phone[3], y: j.at.phone[1] - Math.cos(j.at.phone[2] * 0.01745) * out * j.at.phone[3], ang: j.at.phone[2], h: j.at.phone[3], side: "edge", flip: j.at.flip, battery, t }).svg);
const phoned = (j, battery, t, out) => j.back + j.front + ear(j, battery, t, out) + j.hands;   // out 0..: how far the phone stands out of her hand
// the television's light walks over people: a cold sheet that breathes, never strobes
const tvWalk = (t, a = 0.1) => { const n = 0.5 + 0.28 * Math.sin(t * 5.3) + 0.22 * Math.sin(t * 8.9 + 1.7) * Math.sin(t * 2.3); return `<rect x="-130" y="-130" width="1340" height="2180" fill="${E.tv}" opacity="${f1(100 * a * n) / 100}" style="mix-blend-mode:screen"/>`; };
const lift = (a) => `<rect x="-130" y="-130" width="1340" height="2180" fill="${E.tv}" opacity="${a}" style="mix-blend-mode:screen"/>`;      // a little air in a dark picture
const ghost = (s, a) => `<g opacity="${a}">${s}</g>`;                                      // what can just be made out in the dark, over the light layer
const breath = (x, y, u, dir = -1, k = 1) => { if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < 4; i++) { const v = clamp(u * 1.2 - i * 0.07), r = (14 + 46 * v + i * 5) * k; s += `<ellipse cx="${f1(x + dir * (20 + 120 * v + i * 26) * k)}" cy="${f1(y - (26 * v * i - 14) * k)}" rx="${f1(r * 1.25)}" ry="${f1(r * 0.75)}" fill="${E.tvL}" opacity="${f1(100 * 0.16 * (1 - u) * Math.min(1, u * 6)) / 100}"/>`; } return s; };

const SHOT = {};
// =====================================================================================================================================
// LIVING ROOM
// =====================================================================================================================================
export const PUSH1 = { z: (u) => lerp(1, 1.05, u), at: [520, 860] };                       // shot 1 and shot 33: toward the space between the two heads
// 1: the thumbnail
SHOT[1] = (t, x) => {
  const s = x.s, land = (x.squeaks[0] ?? x.t0 + 1.5) - x.t0, turn = snap(s, 0.15, 0.45);
  const step = tk(s, [[land - 0.72, 0], [land, 0.7], [land + 0.2, 1]], (u) => u ** 1.25);          // the foot (over by step .7) lands with the squeak, then the weight arrives and it ends
  const R = CH.house("SOFA", { t, tv: 1 }), c = CC.sofa({ turn, step, t });
  const q = ve(x, "L01"), j = PP.person("jess", { ...P("SOFA", "jess"), t, yaw: -4, headYaw: -8 + 7 * hz(s, 0.42, 0.3) * 0.6, roll: -3 + 4 * hz(s, 0.36, -0.6), lean: 1.5 * hz(s, 0.36, -0.2), pitch: -3 + 2 * hz(s, 0.55), pose: "sitChair", seat: V.SOFA.sofa.seat,
    expr: { from: "ask", to: "calm", u: 0.4 * seg(s, q, q + 0.4) }, look: tk(s, [[0.3, [0.05, 0]], [0.7, [0.45, -0.5]], [1.2, [0.35, -0.45]], [1.5, [0, 0]]]), talk: x.talk("L01", t), light: TVL, hands: { L: { pose: "phoneEar" } } });
  return push(PUSH1.z(s / x.d), PUSH1.at, R.back + c.behind + c.hands + R.mid + phoned(j, 0.3, t) + R.front + R.light + tvWalk(t));
};
// 2: the glove beside her hair
SHOT[2] = (t, x) => {
  const s = x.s, R = CH.house("SOFANEAR", { t, tv: 1 }), dn = w(x, "L02", "don't"), cl = w(x, "L02", "clown.") + 0.26;
  const a = [758, 1122], b = [815, 1337], lay = tk(s, [[0.25, 0], [0.95, 0.93], [1.2, 1]]), settle = 8 * seg(s, 0.98, 1.2), ang = tk(s, [[0.25, 74], [0.8, 108], [1.2, 97], [1.45, 97], [1.6, 94]]);      // finger tips first, then the palm, then one last finger
  const c = CC.sofaNear({ lay: 1, t, look: [-0.5 - 0.1 * seg(s, 1.6, 1.72), 0.8], R: { at: [lerp(a[0], b[0], lay), lerp(a[1], b[1], lay) + settle], ang, pose: "lay", bend: 1, hk: 1.05, flip: true } });
  const j = PP.person("jess", { ...P("SOFANEAR", "jess"), t, idle: 1 - 0.8 * seg(s, 0.3, 0.6), yaw: -6, headYaw: tk(s, [[0, -8], [cl, -7], [cl + 0.4, 4]]), roll: tk(s, [[0, -3], [0.3, -3], [0.8, 0]]), pitch: tk(s, [[0, -2], [0.6, 1]]), expr: { from: "ask", to: "stopped", u: tk(s, [[0.25, 0], [0.4, 0.45], [dn - 0.1, 0.5], [dn + 0.25, 1]]) },
    blink: pulse(s, 0.12, 0.2) > 0.6 ? 1 : 0, look: tk(s, [[0.05, [0.35, -0.4]], [0.3, [0, 0]], [cl, [0, 0]], [cl + 0.22, [0.95, 0.05]]]), pose: "sitChair", seat: 2200, light: TVL, hands: { L: { pose: "phoneEar" } } });
  return push(lerp(1, 1.03, s / x.d), [560, 900], R.back + c.behind + R.mid + c.hands + phoned(j, 0.3, t) + R.front + R.light + tvWalk(t, 0.08));
};
// 3: the corner is empty. He stands behind the sofa
const BACK_HE = { t: 0 };
SHOT[3] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0;
  if (x.framing !== "B") {
    const R = CH.house("SOFABACK", { t, tv: 1, balloons: false }), roll = tk(f, [[0, 0], [1.5, 1]], (u) => 1 - (1 - u) ** 2.4), bx = 622 - 32 * roll;
    const ball = CR.contact({ x: 1016, y: 984, w: 140, h: 26, a: 0.45 }) + CR.balloon({ x: 1010, y: 930, r: 60, col: "B", full: 0.6, ang: 20, t: 0 }).svg + CR.contact({ x: bx + 6, y: 1046, w: 190, h: 34, a: 0.5 }) + CR.balloon({ x: bx, y: 980, r: 78, col: "Y", full: 0.5, ang: 155 - 26 * roll, string: [[-30, 26], [-70, 12], [-110, 40], [-150, 30]], t: 0 }).svg;
    const turn = seg(f, 0.0, 0.62), body = seg(f, 0.16, 1.0), ease = seg(f, 1.35, 1.9);
    const j = PP.person("jess", { ...P("SOFABACK", "jess"), y: 1230 + 12 * ease, t, yaw: lerp(118, 172, body), headYaw: lerp(150, 214, turn), pitch: tk(f, [[0.3, 0], [1.1, 9]]), roll: tk(f, [[0.4, 0], [1.4, -4]]), legs: false, light: TVL });
    return push(lerp(1, 1.035, f / L), [360, 980], R.back + ball + R.mid + j.svg + R.front + R.light + tvWalk(t, 0.07));
  }
  const R = CH.house("SOFABACK", { t, tv: 1, b: 1 }), c = CC.sofaBack({ ...BACK_HE, t }), up = seg(f, 0.1, 0.7);
  const j = PP.person("jess", { x: 760, y: 1560 + 6 * up, k: 330, t, idle: 0.3, yaw: 172, headYaw: 190, pitch: lerp(4, -24, up), legs: false, light: TVL });
  return push(lerp(1.02, 1.06, f / L), [400, 700], R.back + c.behind + c.hands + R.mid + j.svg + R.front + R.light + tvWalk(t, 0.07), 0, -4 + 40 * seg(f, 0.05, L));
};
// 4: light off, light on
SHOT[4] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0, off = x.framing === "OFF", b = x.framing === "B", R = CH.house("SIDE", { t, tv: off ? 0 : 1 });
  const u = b ? 1 : off ? [0.26, 0.64, 1][Math.min(2, x.steps)] : 0.26, c = CC.side({ u, t });                 // he jumps on the squeak and only there
  const at = P("SIDE", "jess"), hit = L - 0.02, slide = off || b ? 1 : seg(f, 0.05, 1.15), rem = [958, 1412];
  const hand = b ? rem : off ? tk(f, [[0, rem], [0.25, [1010, 1440]], [0.5, [905, 1436]], [0.8, [1000, 1420]], [L - 0.08, [960, 1396]], [L, rem]]) : tk(f, [[hit - 0.55, [870, 1330]], [hit - 0.16, [950, 1350]], [hit, rem]]);
  const jo = { ...at, x: lerp(655, at.x, slide), y: at.y, t, idle: b ? 0 : 0.5, shake: b ? 0.35 : 0.15, yaw: -66, headYaw: -72, pitch: b ? -8 : lerp(-13, -9, slide), bow: b ? -16 : lerp(-6, -14, slide), pose: "sitChair", expr: b ? "terror" : off ? "fear" : { from: "fear", to: "stare", u: slide }, look: b ? [-0.85, -0.1] : [-0.8, off ? 0 : -0.5],
    talk: b ? 0.05 + 0.05 * hz(f, 7) : 0, light: TVL, rim: off ? E.tv : undefined, hands: { L: { pose: "phoneEar" }, R: { at: hand, z: 0.6, pose: "flat", palm: "down", aim: [0.75, 0.5, 0] } } }, j = PP.person("jess", jo);
  const pic = R.back + c.behind + R.mid + c.hands + phoned(j, 0.3, t) + R.front + R.light + (off ? ghost(CC.side({ u, t }).head, 0.3) + ghost(PP.person("jess", jo).svg, 0.14) : tvWalk(t, 0.07));
  return push(off ? 1.02 : b ? lerp(1.03, 1.06, f / L) : lerp(1, 1.02, f / L), [560, 900], pic);
};
// 5: she backs away, he stays
SHOT[5] = (t, x) => {
  const s = x.s, R = CH.house("SIDE", { t, tv: 1, wide: true }), c = CC.side({ wide: true, t }), go = tk(s, [[0, 0], [1.9, 1]]), out = w(x, "L05", "Get"), pol = w(x, "L05", "police!"), at = P("SIDE", "jess5"), X = lerp(610, 800, go);
  const down = seg(s, pol + 0.42, pol + 0.85), jerk = tk(s, [[out, 0], [out + 0.13, 1], [out + 0.7, 0.8], [out + 1.0, 0]]), E0 = [X + 6, at.y + 45];
  const j = PP.person("jess", { ...at, x: X, y: at.y + 34 * (1 - seg(s, 0, 0.5)), t, yaw: -56, headYaw: lerp(-66, -52, jerk), pitch: -13 * jerk + 4 * down, bow: -6, pose: go < 1 ? "walk" : "walk", step: 0.32 - 1.1 * go, expr: { from: "stare", to: "fear", u: 0.6 * jerk }, look: [-0.85, 0.1 + 0.3 * jerk], light: TVL, shake: 0.1,
    hands: { R: { pose: "phoneEar", at: [lerp(E0[0], X - 128, down), lerp(E0[1], 930, down)], ang: lerp(20, -14, down) }, L: { at: [X + 175 + 26 * hz(s, 0.7) * (1 - go), 1215 + 14 * hz(s, 0.9, 1) * (1 - go)], z: -0.7, pose: "flat", palm: "down", aim: [0.7, 0.6, -0.2], over: false } } });
  return push(lerp(1, 1.03, s / x.d), [500, 900], R.back + c.behind + R.mid + c.hands + R.front + phoned(j, 0.08, t, down * 0.36) + R.light + tvWalk(t, 0.07), -14 * go);
};

// =====================================================================================================================================
// STAIRS
// =====================================================================================================================================
// from the top: she comes up backwards. n = steps she has climbed (whole = both feet stand)
const climb = (n) => { const i = Math.floor(n), q = n - i; return i + 0.12 * seg(q, 0, 0.3) + 0.88 * seg(q, 0.38, 0.86); };           // the foot feels, finds, then the weight
function upF({ t, n = 0, wall = 0, z = 1, jerk = 0, near = 0 }) {
  const R = CH.house("STAIRSUP", { t, tv: 1, wall }), at = P("STAIRSUP", "jess"), c = climb(n), bob = Math.sin(Math.PI * clamp((n % 1 - 0.38) / 0.48));
  const j = PP.person("jess", { x: at.x + 6 * hz(c, 0.5), y: at.y - 14 * bob + 26 * near, k: at.k * lerp(0.9, 1.04, near), t, yaw: 176, headYaw: -150 + 34 * jerk, pitch: 14 - 8 * jerk, roll: 3 * hz(c, 0.5), lean: 2 * hz(c, 0.5), bow: -4, pose: "stairs", dir: "up", backwards: true, step: 0.05 + c / 2, light: { from: [330, 800], col: E.tv, a: 0.3 }, rim: E.tv,
    hands: { R: { at: [1150 + 14 * near + 16 * (c - n), 1205 - 10 * bob], z: -0.35, pose: "grip", aim: [0.6, 0.35, -0.4] } } });
  return push(z, [420, 800], R.back + inside(R.at.doorClip, CC.sideTiny({ x: 398, y: 742, k: 58, t })) + R.mid + j.svg + R.front + R.light);
}
// 7B: his shadow comes up out of the stairs, head first, the long arm before him. u 0..1, ph = steps
function shadowUp({ x, y, k, ph = 0, reach = 0 }) {
  const wv = Math.sin(ph * Math.PI), c = CC.C.clown({ x: 0, y: 0, k: 200, yaw: 30, pitch: 16, roll: 18, lite: true, rim: null, needle: null, body: { neck: [-120, 40], hip: [-190, 620], hump: -0.62, w: 1.15 }, L: { at: [-330 - 30 * wv, 560 + 60 * wv], ang: 100, pose: "reach", bend: -1, hk: 1.4 },
    R: { at: [lerp(250, 330, reach), lerp(130, 60, reach) - 50 * wv], ang: lerp(-30, -4, reach), pose: "reach", bend: 1, hk: 1.55 }, legs: { L: { at: [-300 - 50 * wv, 1190], dir: 1, bend: 1 }, R: { at: [-20 + 80 * wv, 1190 - 50 * Math.abs(wv)], dir: 1, bend: 1 } } });
  const id = CL.uid("saf"), h = [1, 3, 5].map((i) => (parseInt(CL.M.wallD.slice(i, i + 2), 16) / 255).toFixed(3)), q = k / 200;
  return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 ${h[0]} 0 0 0 0 ${h[1]} 0 0 0 0 ${h[2]} 0 0 0 1 0"/></filter><g transform="translate(${f1(x)} ${f1(y)}) scale(${(q * 0.86).toFixed(4)} ${q.toFixed(4)}) skewX(-4)" filter="url(#${id})" opacity=".93">${c.svg}</g>`;
}
SHOT[6] = (t, x) => upF({ t, n: 4 * x.s / x.d * 0.98, near: 0.7 * x.s / x.d, z: lerp(1.15, 1.2, x.s / x.d) });
SHOT[7] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0;
  if (x.framing !== "B") { const q = (x.squeaks[0] ?? x.f1 - 0.3) - x.f0; return upF({ t, n: Math.min(2, 2 * f / (q - 0.02)), near: 0.7 + 0.3 * f / L, wall: tk(f, [[Math.min(0.3, L * 0.25), 0], [Math.min(1.05, q - 0.02), 1]]), z: 1.2, jerk: snap(f, q + 0.03, q + 0.16) }); }
  const sq = x.squeaks.filter((q) => q >= x.f0).map((q) => q - x.f0), N = sq.length, done = sq.filter((q) => q <= f).length, prev = done ? sq[done - 1] : 0, next = sq[done] ?? L, v = clamp((f - prev) / Math.max(0.05, next - prev)), hop = done >= N ? done + 0.6 * sm(v) : done + v ** 2.2, u = clamp(hop / N), go = clamp(f / 0.9);
  const R = CH.house("TURN", { t, tv: 1, ajar: lerp(0.3, 1, snap(f, 0.46, 0.66)) }), sh = inside(R.at.wall, shadowUp({ x: lerp(130, 372, u), y: lerp(1660, 560, u ** 0.8), k: lerp(150, 232, u), ph: hop, reach: u }));
  const jx = lerp(-190, 1270, go ** 0.92), j = go < 1 ? PP.person("jess", { x: jx, y: lerp(1010, 800, go) + 10 * hz(f, 5.4), k: lerp(330, 225, go), t, yaw: 82, headYaw: lerp(66, 88, go), lean: 14, bow: 10, pose: "run", step: f * 2.7, expr: "panic", look: [0.6, 0], light: { from: [0, 1600], col: E.tv, a: 0.3 }, rim: E.tvL }).svg : "";
  const kick = 4 * (hz(f, 9) * (go < 1 ? 1 : 0) + 1.4 * sq.reduce((a, q) => a + pulse(f, q, 0.12), 0));
  return push(lerp(1.02, 1.05, f / L), [540, 900], R.back + sh + R.mid + j + R.front + R.light, 0, kick);
};

// =====================================================================================================================================
// TOBY'S ROOM
// =====================================================================================================================================
const fists = (x, y, w, o = {}) => ({ L: { at: [x - w, y], z: 0.85, pose: "fist", palm: "us", aim: [0.35, -0.9, 0.1], swing: 24, ...o }, R: { at: [x + w, y], z: 0.85, pose: "fist", palm: "us", aim: [-0.35, -0.9, 0.1], swing: 24, ...o } });
const LAMPL = (k = 1) => ({ from: [900, 1130], col: E.lampPool, a: 0.3 * k });
// toward the bed. toby, jess = person options over the plan's places; edge = the blanket's upper edge
function bedF({ t, lamp = 1, toby = {}, jess = null, edge = [150, 930, 1195], behind = "", over = "", z = 1, at = [540, 960] }) {
  const R = RM.room("BED", { t, lamp }), b = PP.person("toby", { ...P("BED", "toby"), t, yaw: 6, headYaw: 14, expr: "watch", pose: "bed", light: LAMPL(lamp), ...toby }), bl = CC.bedBlanket({ x0: edge[0], x1: edge[1], y: edge[2], t }), j = jess ? PP.person("jess", { ...P("BED", "jess9"), t, yaw: 118, headYaw: 122, pose: "kneel", expr: "tender", light: LAMPL(lamp), ...jess }) : null;
  return push(z, at, R.back + behind + R.mid + b.back + b.front + bl.svg + b.hands + (j ? j.svg : "") + R.front + over + R.light);
}
// 8: he looks past her
SHOT[8] = (t, x) => {
  const s = x.s, op = snap(s, 0.3, 0.55), q = 1 + 0.4 * hz(s, 1.4), sh = seg(s, 0.34, 0.8), slab = (a) => (op > 0 ? `<path d="M${f1(lerp(430, 60, op))} -140H${f1(lerp(450, 640, op))}L${f1(lerp(520, 840, op))} 2060H${f1(lerp(480, 20, op))}Z" fill="${E.bulb}" opacity="${a}" style="mix-blend-mode:screen"/>` : "");
  return bedF({ t, z: lerp(1, 1.05, s / x.d), at: [540, 940], behind: slab(0.2 * op) + (sh > 0 ? PP.shadowMan("jess", { x: lerp(120, 265, sh), y: 790, k: 330, yaw: 20, t, col: M.kwallD, a: 0.75 * sh }) : ""), over: slab(0.13 * op),
    toby: { y: 960 - 3 * q, shake: 0.2, talk: x.talk("L08", t), look: [0.6, 0.02], headYaw: 14, roll: tk(s, [[0.7, 0], [1.4, -2]]), blink: 0, hands: fists(540, 1200 - 3 * q, 118) } });
};
// 9: birthday
SHOT[9] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0;
  if (x.framing === "B") { const R = RM.room("PHOTO", { t, lamp: 1 }), m = R.at.mask; return push(lerp(1, 1.12, sm(f / L) * 0.5 + 0.5 * f / L), [m[0], m[1]], R.back + inside(R.at.clip, CC.inPhoto({ x: m[0], y: m[1], k: m[2] })) + R.front + R.light); }
  const talk = x.talk("L09", t);
  if (x.framing === "C") {
    const a = w(x, "L09", "fall") - (x.f0 - x.t0), lid = tk(f, [[a - 0.1, 0], [a + 0.2, 0.72], [a + 0.36, 0.72], [a + 0.5, 0]]), [tx, ty] = [635, 900];
    return bedF({ t, z: lerp(1, 1.03, f / L), edge: [150, 1010, 1180], toby: { x: tx, y: ty + 10 * lid, k: 430, talk, lids: lid, blink: 0, roll: 5 + 4 * lid, yaw: -4, headYaw: -4, look: [0.15, 0.1], hands: fists(tx, 1180, 122) },
      jess: { x: lerp(320, 345, seg(f, 0.2, 1)), y: 1130, k: 480, headYaw: 128, legs: false } });
  }
  const inn = seg(f, 0, 0.75), lean = seg(f, 0.45, 1.0), tx = lerp(600, 655, lean);
  return bedF({ t, z: 1.01, edge: [200, 1010, 1080], toby: { x: tx, y: 860, k: 330, talk, blink: 0, yaw: 0, headYaw: 2, roll: 9 * lean, lean: 5 * lean, look: [0.2, 0], hands: fists(tx - 25 * lean, 1085, 98) },
    jess: { x: lerp(60, 330, inn), y: lerp(1420, 1230, inn) + 60 * Math.sin(Math.PI * inn) * 0.4, k: 400, roll: 4 * (1 - inn), bow: 10 * (1 - inn), legs: false, hands: { R: { at: [lerp(430, 610, inn), lerp(1800, 1620, inn)], z: 0.5, pose: "flat", palm: "down", aim: [1, -0.1, 0] } } } });
};
// 10: he pushes, behind her the door fills up
SHOT[10] = (t, x) => {
  const s = x.s, sq = x.squeaks.map((q) => q - x.t0), R = RM.room("DOORBACK", { t, lamp: 1 }), m1 = w(x, "L10", "Move!"), m2 = w(x, "L10", "can't"), shove = (a) => tk(s, [[a - 0.12, 0], [a + 0.1, 1], [a + 0.24, 0.85], [a + 0.6, 0.12]]), pu = Math.max(shove(m1), shove(m2 + 0.05), 0.6 * shove(w(x, "L10", "door!")));
  const u = s < sq[0] ? 0.55 * rush(s, sq[0] - 0.42, sq[0]) : 0.55 + 0.45 * rush(s, (sq[1] ?? x.d) - 0.5, sq[1] ?? x.d), arm = 0.8 * clamp((s - x.d + 0.62) / 0.62) ** 1.3, c = CC.doorBack({ u, arm, t, L: { at: [lerp(395, 377, arm / 0.8), lerp(1290, 942, arm / 0.8)], ang: lerp(95, 68, arm / 0.8), pose: "reach", bend: -1, hk: 1.2 } }), late = snap(s, x.d - 0.27, x.d - 0.12);
  const jx = 700 + 30 * pu, j = PP.person("jess", { ...P("DOORBACK", "jess"), x: jx, t, yaw: -28, headYaw: lerp(-40, -26, late), pitch: 10 - 6 * late, lean: 3 + 7 * pu, roll: 4 * pu, pose: "kneel", expr: { from: "puzzled", to: "stare", u: late }, look: mixV([-0.6, 0.6], [0.95, -0.1], late), blink: late > 0 ? 0 : undefined, light: { from: [1080, 1150], col: E.lampPool, a: 0.3 } });
  const tx = 300 + 22 * pu, b = PP.person("toby", { ...P("DOORBACK", "toby"), x: tx, y: 1210 + 8 * pu, t, yaw: 104, headYaw: 112 + 5 * hz(s, 1.1), lean: 6 + 8 * pu, roll: 4 * pu, pose: "bed", expr: "push", talk: x.talk("L10", t), light: { from: [1080, 1150], col: E.lampPool, a: 0.3 }, hands: { L: { at: [552 + 34 * pu, 1440], z: 0.5, pose: "push", palm: "away", aim: [0.7, -0.6, 0] }, R: { at: [632 + 34 * pu, 1385], z: 0.0, pose: "push", palm: "away", aim: [0.8, -0.5, 0] } } });
  const bed = CC.bedBlanket({ x0: -80, x1: 1160, y: 1640, to: 2060, spread: 60, sag: 10, t });
  return push(lerp(1, 1.04, s / x.d), [560, 800], R.back + inside(R.at.doorClip, c.behind) + R.mid + c.arm + j.svg + b.svg + bed.svg + R.front + R.light);
};

// the only door, from the bed. he = null | options for CC.roomDoor; sheet = null | options for CC.sheet; cam = [z, cx, cy] (what stands in the middle of the picture)
const camera = ([z, cx, cy], s) => G(s, `translate(${f1(540 - cx * z)} ${f1(960 - cy * z)}) scale(${z.toFixed(4)})`);
const REACH = { at: [650, 1330], ang: 92, pose: "pinch", hk: 1.35 };                          // 11 + 12B: the glove that has the blanket's edge
const pulled = (t, tug = 0) => { const a = 5 * tug * hz(t, 9.5), b = 4 * tug * hz(t, 12.3, 1); return CC.C.blanketPiece({ corners: [[596 + a * 0.3, 1606], [716 + a * 0.3, 1598 + b * 0.4], [1330 + a, 2120 + b], [-250 + a, 2120 - b]], sag: -18, waves: 3, amp: 0.02, k: 330, t: 0.2 + tug * hz(t, 6) * 0.2, nu: 4, nv: 3, rim: null }).svg; };
function roomF({ t, lamp = 1, hall, he = {}, sheet = null, blanket = null, over = "", mid = "", frame, cam = [1, 540, 960] }) {
  const R = RM.room("ROOMDOOR", { t, lamp, ...(frame ? { frame } : {}) }), c = he ? CC.roomDoor({ t, ...he }) : null, sh = sheet ? CC.sheet({ t, ...sheet }) : null;
  return camera(cam, R.back + (c ? c.behind : "") + (sh ? sh.svg : "") + (R.mid || "") + R.front + (blanket ?? "") + (c ? c.front : "") + mid + over + R.light);
}
const lampOut = (t, a, on = 1) => 1 - (1 - RM.flicker(t, a)) * on;
// 11: up along the blankets of the other children
SHOT[11] = (t, x) => { const s = x.s, L = x.d, cam = [tk(s, [[0.12, 1.5], [1.5, 1.36], [2.75, 1]]), tk(s, [[0.12, 580], [1.5, 535], [2.75, 540]]), tk(s, [[0.12, 1385], [1.6, 830], [2.75, 960]])]; return roomF({ t, lamp: lampOut(t, 0.35, seg(s, 0.8, 0.86)), he: { reach: REACH }, blanket: pulled(t, 0), cam }); };
// 12: room for one more
SHOT[12] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0;
  if (x.framing !== "B") { const R = RM.room("HOLE", { t, lamp: lampOut(t, 0.36) }); return push(lerp(1, 1.1, f / L), [540, 900], R.back + CC.C.chest({ hole: [540, 900], r: 190, t }).svg + R.light + lift(0.045)); }
  const out = tk(f, [[0.35, 0], [0.7, 0.72], [0.95, 0.72], [1.15, 0]]), tug = seg(f, 0.15, 0.4) * (1 - 0.5 * seg(f, 1.0, 1.3));
  return roomF({ t, lamp: lampOut(t, 0.4) * (1 - out), he: { reach: REACH }, blanket: pulled(t, tug), cam: [lerp(1.62, 1.68, f / L), 610, 1500] });
};
// 13: the idea, and it is a bad one
SHOT[13] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0;
  if (x.framing !== "B") {
    const R = RM.room("KIDWALL", { t, lamp: lampOut(t, 0.2) }), up = seg(f, 0.22, 0.5), y = 1560 - 34 * seg(f, 0.45, 0.95), idea = seg(f, 0.45, 0.8);
    const j = PP.person("jess", { ...P("KIDWALL", "jess"), y: 930, t, yaw: 6, headYaw: lerp(-4, 14, up), pitch: lerp(12, -2, up), roll: lerp(-3, 2, up), blink: 0, expr: { from: "whisper", to: "focus", u: 0.35 * idea }, look: mixV([-0.2, 0.9], [0.55, -0.05], up), talk: 0.75 * x.talk("L13", t), legs: false, light: LAMP(1080, 1000, 0.35), hands: { L: { at: [322, y], z: 0.9, pose: "fist", palm: "us", aim: [0.35, -0.9, 0.1], swing: 20 }, R: { at: [758, y - 8], z: 0.9, pose: "fist", palm: "us", aim: [-0.35, -0.9, 0.1], swing: 20 } } });
    return push(lerp(1, 1.04, f / L), [540, 940], R.back + R.mid + j.back + j.front + CC.C.blanketPiece({ corners: [[300, y - 26], [780, y - 34], [1010, 2120], [70, 2120]], sag: 34, waves: 2, amp: 0.025, k: 330, t, nu: 3, nv: 3, rim: null }).svg + j.hands + R.front + R.light);
  }
  const u = clamp(f / 0.55) ** 0.9, on = f >= 0.55, a = f - 0.55, swing = on ? Math.exp(-a * 7) * (1 - Math.exp(-a * 22)) : 0, tuck = seg(f, 0.3, 0.52), lift = seg(f, -0.1, 0.24), rest = seg(f, 0.5, 1.0);
  const from = [330, 1500], hl = mixV(mixV([150, 1560], [215, 1020], lift), [70, 1690], rest), hr = mixV(mixV([450, 1560], [470, 985], lift), [420, 1700], rest);
  const j = PP.person("jess", { ...P("ROOMDOOR", "jess"), x: 250, y: 1450 + 40 * rest, t, yaw: 160, headYaw: 152, pitch: -10, legs: false, light: LAMP(1080, 1500, 0.35), hands: { L: { at: hl, z: 0.7, pose: "grip", aim: [0.1, -1, 0.3] }, R: { at: hr, z: 0.7, pose: "grip", aim: [0.3, -1, 0.3] } } });
  return roomF({ t, lamp: lampOut(t, 0.25, 1 - seg(f, 0.4, 0.7)), he: on ? null : tuck > 0 ? { x: lerp(500, 535, tuck), roll: lerp(11, 2, tuck), L: { at: mixV([292, 552], [470, 1130], tuck), k: lerp(0.78, 0.62, tuck), ang: lerp(-84, 90, tuck), pose: tuck > 0.3 ? "hang" : "hold" }, R: { at: mixV([770, 1330], [600, 1200], tuck), k: lerp(1, 0.75, tuck) } } : {}, sheet: on ? { s: 0, sway: 0.05 + 0.35 * swing, tilt: 14 * swing * hz(a, 2.2) } : null, frame: f > 0.5 ? "back" : undefined, over: (on ? "" : CC.throwOver({ u, from, t }).svg) + j.svg, cam: [lerp(1, 1.03, f / L), 540, 950] });
};
// 14: the rule
SHOT[14] = (t, x) => {
  const s = x.s, R = RM.room("KIDWALL", { t, lamp: 1 }), no = w(x, "L14", "No!"), him = w(x, "L14", "HIM!"), door = seg(s, x.d - 0.36, x.d - 0.2), shake = s > no ? Math.exp(-(s - no) * 3.2) * hz(s - no, 3.1) : 0, pt = tk(s, [[him - 0.16, 0], [him + 0.1, 1]]), nod = pulse(s, him, 0.3);
  const j = PP.person("toby", { ...P("KIDWALL", "toby"), y: 950 + 10 * nod, t, yaw: 6, headYaw: lerp(-12 + 24 * shake, 12, door), roll: -3 + 5 * shake, pitch: -3 + 6 * nod, blink: 0, expr: { from: "watch", to: "horror", u: seg(s, 0, 0.12) }, look: mixV([-0.55, -0.5], [0.6, 0], door), talk: x.talk("L14", t), shake: 0.2, pose: "bed", light: { from: [1080, 900], col: E.lampPool, a: 0.4 },
    hands: { L: { at: mixV([330, 2090], [690, 1500], pt), z: 1.05, pose: "point", palm: "down", aim: [0.95, -0.22, 0.25], swing: 40 } } });
  return push(lerp(1.0, 1.06, s / x.d), [540, 930], R.back + R.mid + j.svg + R.front + R.light);
};
// 15: the blanket takes a step
SHOT[15] = (t, x) => {
  const s = x.s, sq = x.squeaks.map((q) => q - x.t0), len = 0.42, st = (i) => (sq[i] === undefined ? 0 : clamp((s - sq[i] + len) / len) ** 1.5), S = (st(0) + st(1)) / 2, last = sq[1] ?? x.d, kick = sq.reduce((a, q) => a + pulse(s, q, 0.35) * hz(s - q, 2.6, 1.4), 0);
  const arm = tk(s, [[0.9, 0], [2.1, 0.86], [x.d, 1]]), tilt = 14 * seg(s, last + 0.12, last + 0.62), suck = 0.5 - 0.5 * Math.cos((s - 0.2) / 1.1 * 6.2832);
  return roomF({ t, lamp: lampOut(t, 0.4), he: null, frame: "back", sheet: { s: S, ph: st(0) + st(1), arm, tilt: tilt + 3 * kick, lift: [{ s: 1, u: arm, at: [lerp(790, 1010, arm), lerp(1250, 985, arm)] }], suck: 0.12 + 0.88 * suck * seg(s, 0.2, 0.8), sway: 0.05 + 0.1 * Math.abs(kick) }, cam: [lerp(1, 1.05, s / x.d), 540, lerp(960, 930, s / x.d)] });
};
// 16: she tears it off. He is a const from the first frame he is seen
SHOT[16] = (t, x) => {
  const s = x.s, R = RM.room("MASK", { t, lamp: 1 }), pull = snap(s, -0.02, 0.22), c = CC.mask({ pull, t }), g = tk(s, [[-0.02, [640, 980]], [0.28, [1330, 520]], [0.62, [1750, 1500]]], (u) => u ** 0.85), br = clamp((s - 0.75) / 1.1);
  const j = PP.person("jess", { ...P("MASK", "jess"), t, idle: 0.3, shake: 0.15, yaw: -62, headYaw: -74, pitch: -9, blink: 0, legs: false, expr: s < 0.2 ? "panic" : { from: "panic", to: "stare", u: seg(s, 0.2, 0.7) }, look: [-0.8, -0.4], talk: 0.12 * pulse(s, 0.7, 0.8), light: LAMP(1080, 1700, 0.3), hands: s < 0.62 ? { L: { at: g, z: 0.8, pose: "fist", palm: "away", aim: [0.1, -0.95, 0.1], swing: 60 } } : undefined });
  return push(lerp(1, 1.06, seg(s, 0, x.d * 1.2) * 0.6 + 0.4 * s / x.d) + 0.03 * pulse(s, 0.02, 0.25), [500, 860], R.back + c.behind + c.veil + R.front + j.svg + breath(j.at.mouth[0] - 20, j.at.mouth[1], br, -1, 1.9) + R.light);
};
// 17: past him, nose to nose
SHOT[17] = (t, x) => {
  const s = x.s, d = x.d, R = RM.room("SQUEEZE", { t, lamp: 1 }), c = CC.squeeze({ t }), go = tk(s, [[0, 0], [0.55, 0.3], [1.0, 0.3], [1.55, 0.6], [2.25, 0.6], [2.95, 1], [d, 1.03]]), X = lerp(610, 775, go), step = Math.sin(go * Math.PI * 3.33) ** 2, a = w(x, "L17", "Close"), e = w(x, "L17", "eyes."), st = tk(s, [[a - 0.35, 0], [a, 0.35], [e + 0.1, 1], [e + 0.5, 1]]), near = seg(s, a - 0.3, a + 0.1) * (1 - 0.6 * seg(s, ve(x, "L17"), ve(x, "L17") + 0.4));
  const T0 = [X + 190, 1090 - 8 * step], hand = mixV([T0[0] - 120, 1420], mixV([T0[0] - 40, T0[1] - 135], [T0[0] + 40, T0[1] + 20], st), seg(s, a - 0.42, a));
  const j = PP.carry({ view: "squeeze", jess: { ...P("SQUEEZE", "jess"), x: X, y: 960 - 10 * step, blink: 0, expr: "stare", look: [-0.95, -0.35], roll: 5 * near, pitch: -3 + 5 * near, talk: 0.7 * x.talk("L17", t), hands: { L: { at: hand, z: 1.5, pose: "flat", palm: "away", aim: [0.7, 0.4, 0], touch: "toby" } } }, toby: { ...P("SQUEEZE", "toby"), x: T0[0], y: T0[1], head: "down", expr: "hide" }, t, light: LAMP(1080, 900, 0.3) });
  return push(lerp(1, 1.04, s / d), [470, 860], R.back + c.behind + R.mid + j.svg + c.armOver + R.front + R.light);
};
// 18: one foot
SHOT[18] = (t, x) => {
  const f = t - x.f0, L = x.f1 - x.f0, slip = w(x, "L18", "walk") - 0.0;
  if (x.framing !== "B") {
    const R = CH.house("FOOT", { t }), u = f < slip ? tk(f, [[0.25, 0.04], [0.8, 0.4], [1.05, 0.26], [1.5, 0.45], [1.72, 0.3], [slip - 0.12, 0.5]]) : 0.5 + 0.5 * rush(f, slip, slip + 0.15), k = pulse(f, slip + 0.13, 0.35);
    return push(lerp(1, 1.07, f / L) + 0.03 * k, [460, 1080], R.back + R.mid + PP.sockFoot({ x: V.FOOT.step[0], y: V.FOOT.step[1], k: 420, u, t }).svg + R.front + R.light + lift(0.055), 0, 14 * k * hz(f, 7));
  }
  const at = P("STAIRSDOWN", "jess18"), R = CH.house("STAIRSDOWN", { t, lamp: [430, 760, 640, 1] }), c = CC.top({ ...P("STAIRSDOWN", "clown18"), t }), sw = Math.exp(-f * 6) * Math.cos(f * 15), g = [180, 846];
  const j = PP.carry({ view: "side", jess: { ...at, x: at.x + 50 + 14 * sw, y: at.y + 90 + 24 * sw, headYaw: -100, pitch: -14, roll: -4 + 6 * sw, bow: 12 + 7 * sw, lean: -8, blink: 0, expr: { from: "terror", to: "stare", u: seg(f, 0.3, 0.8) }, look: [-0.5, -0.8], hands: { L: { at: g, z: 0.3, pose: "fist", aim: [-0.9, -0.3, 0.1] } } }, toby: { x: at.x + 198 + 20 * sw, y: at.y + 165 + 28 * sw, k: 185, head: "down", expr: "hide" }, t, rim: E.tv });
  return push(lerp(1.04, 1.08, f / L), [540, 800], R.back + c.svg + R.mid + R.front + j.svg + R.light + lift(0.055), 0, 12 * sw);
};

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
