// The Deacon of Dark River: THE RIDE AS PICTURES, shots 1-10 and 25 (composer SA, 22 Dec 2026). SHOT-SPEC part A is the truth.
// ============================== USAGE ==============================
//   import { draw } from "./legend-dr-scene-ride.mjs";   draw(shot, t, x) -> inner svg of the frame (no defs, grade, vignette, grain, captions). x = the board's kit (board.mjs kitAt): { t0, framing, cues, talk, word, ... }.
//   The caller did DR.resetIds() + DR.mood(x.mood). Everything is a pure function of t (board seconds): all keyed times below are board times of timing.json.
//   Every view = one function: STATE (typed keys) -> set, people, props under ONE camera group cam(z, [px, py], svg).
//   Shot 1 and shot 25 share CAM1: same camera, same push, same head places (DP.VIEWS.SIDE / LAST), roles swapped by dr-hug.mjs.
//   His body and head come from CAST/deacon.mjs through hug({ body: deaconBody }) or directly: his real drawing appears here by itself.
// ===================================================================
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import * as RIDE from "./legend-dr-ride.mjs";
import { yard } from "./legend-dr-yard.mjs";
import * as PR from "./legend-dr-props.mjs";
import * as DH from "./folklore/cast/dr-hands.mjs";
import { hug, stack } from "./folklore/cast/dr-hug.mjs";
import { gudrunBody, tipBack } from "./folklore/cast/dr-gudrun.mjs";
import { gudrunHead, sisterHead, blinkAt } from "./folklore/cast/dr-heads.mjs";
import { sisterBody } from "./folklore/cast/dr-sister.mjs";
import { redCoat } from "./folklore/cast/dr-coat.mjs";
import * as FX from "./folklore/cast/faxi.mjs";
import { deaconHead, deaconBody, gripHands } from "./folklore/cast/deacon.mjs";
const { M, E, clamp, lerp, hash, mix } = DR, K = DP.key, V = DP.VIEWS, TAU = Math.PI * 2, f1 = DH.f1;
const cam = (z, p, svg, dx = 0, dy = 0) => `<g transform="${DP.push(z, p, dx, dy)}">${svg}</g>`;
const slow = (t, a, b, z0, z1) => lerp(z0, z1, DP.ease(clamp((t - a) / (b - a))));
// a move that arrives, goes a little too far and settles: 0 -> 1
const settle = (t, t0, dur = 0.3, over = 0.09) => { const u = (t - t0) / dur; if (u <= 0) return 0; if (u < 1) return DP.ease(u) * (1 + over * u ** 3); const w = (u - 1) * dur; return 1 + over * Math.exp(-w * 7) * Math.cos(w * 13); };
const breathing = (t, seed = 0) => Math.sin(TAU * t / 3.5 + seed);
const layers = (S, people, extra = "") => S.back + S.mid + people + S.front + extra + S.over;
const E2 = (e, u) => (u <= 0 ? e[0] : u >= 1 ? e[1] : { from: e[0], to: e[1], u });
const exprKeys = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const [t0, name, d = 0.25] = L[i]; return i === 0 ? name : E2([L[i - 1][1], name], DP.ease((t - t0) / d)); };
// the riders on the horse's clock: a head that bobs with the gallop (amp in hh), and the same head earlier (for hair and plaits)
const bob = (a, t, amp, late) => { const b = FX.bounce(t, late); return { x: a.x + 0.012 * a.k * amp * Math.sin(TAU * t / FX.STRIDE), y: a.y + b.dy * a.k * amp, roll: b.tilt * 0.8 * amp, yaw: a.yaw }; };
const pastOf = (a, amp, late) => (s) => bob(a, s, amp, late);
const her = (b, o) => gudrunHead({ ...b.at.headAt, seed: 3, wind: 1, ...o });

// ---------------------------------------------------------------- 1, 9B: SIDE   (CAM1 is also the camera of 25)
export const CAM1 = (u) => [slow(u, 0, 1, 1, 1.05), [540, 760]];
// the river jumps up in front of the horse on every stride (key-I1-v2, bottom left): tongues of water on real throwing arcs, each with a heavy head and drops that run ahead of it, over a boiling foot below the frame edge
function splash(t) {
  const life = 0.62; let s = "";
  for (let i = Math.floor((t - life) / FX.STRIDE) - 1; i <= t / FX.STRIDE + 1; i++) for (const [ph, x0, z] of [[-0.5, 300, 1], [0.1, 830, 0.6]]) {
    const age = t - (i + ph) * FX.STRIDE; if (age <= 0 || age >= life) continue;
    const q = age / life, sd = i * 7 + x0, B = [], D_ = [], hi = [], g = 3300 * z;
    for (let j = 0; j < 7; j++) {
      const h1 = hash(sd + j * 3.1), h2 = hash(sd + j * 5.7), vx = z * (lerp(-1000, 150, j / 6) + 200 * (h1 - 0.5)), vy = -z * (860 + 420 * h2 + 220 * (j % 2) - 0.3 * Math.abs(vx + 250)), bx = x0 + (62 * (j - 3) + 60 * (h2 - 0.5)) * z - 90 * age, y0 = 1950;
      const at = (a) => [bx + vx * a, y0 + vy * a + g * a * a / 2], len = 0.15 + 0.1 * h1, tail = Math.max(0, age - len * (1 + 0.3 * q)), C = [0, 0.25, 0.5, 0.75, 1].map((u) => at(lerp(tail, age, u))), w = z * (13 + 11 * h1) * (1 - 0.55 * q);
      if (C.every((p) => p[1] > 1960)) continue;
      B.push(DH.tubePts(DH.sample(C, 3), (u) => w * lerp(0.12 + 1.35 * (1 - u) ** 1.1, 0.1 + 0.95 * Math.sin(Math.PI * u) ** 0.8, clamp((age - len) / 0.09 + 0.25)))); hi.push(DH.line(C.slice(1).map((p) => [p[0] - w * 0.25, p[1] - w * 0.2]), w * 0.5, { col: M.runL, a: 0.6, b: 0.2 }));
      for (let d = 1; d <= 2; d++) { const p = at(age + 0.05 * d + 0.03 * h1); D_.push([p[0] + 14 * z * (hash(sd + j + d) - 0.5), p[1], z * (15 - 4 * d + 5 * h2) * (1 - 0.4 * q), Math.atan2(vy + g * age, vx) * 180 / Math.PI]); }
    }
    const lift = Math.sin(Math.PI * Math.min(1, q * 1.15)) * 46 * z, bx = x0 - 90 * age; if (lift > 1) B.push([[bx - 210 * z, 1990], [bx - 170 * z, 1935 - lift * 0.4], [bx - 100 * z, 1950 - lift], [bx - 40 * z, 1935 - lift * 0.8], [bx + 30 * z, 1950 - lift * 1.15], [bx + 90 * z, 1938 - lift * 0.6], [bx + 160 * z, 1945 - lift * 0.5], [bx + 200 * z, 1990]]);
    if (!B.length) continue;
    s += DH.uni(B, M.run, { k: 236, w: 4.4, shade: mix(M.run, M.deep, 0.35), sh: [-0.02, -0.02], inside: hi.join("") })
      + D_.map(([a, b, r, w]) => `<path d="M${f1(-r * 1.9)} 0Q0 ${f1(-r * 1.15)} ${f1(r)} 0Q0 ${f1(r * 1.15)} ${f1(-r * 1.9)} 0Z" transform="translate(${f1(a)},${f1(b)}) rotate(${f1(w)})" fill="${M.runL}" stroke="${E.ink}" stroke-width="3.2"/>`).join("");
  }
  return s;
}
const HAT1 = { w: 430, over: [352, 486], home: [664, 596] };   // where the hat hangs in the wind, where it sits on his head
const BLISS = { name: "blissful", open: 0.3, low: 0.42 };   // eyes almost shut: happy at 180 px
const hisOverHers = (H) => { const ix = H.layers.findIndex((l) => l.slot === "deacon.nearArm"), [arm] = H.layers.splice(ix, 1); H.layers.splice(H.layers.findIndex((l) => l.slot === "gudrun.nearArm") + 1, 0, arm); };
function side(t, x) {
  const q = t - x.t0, a = V.SIDE.at, B = x.framing === "B", at = B ? x.f0 : x.t0;
  const S = RIDE.ride("SIDE", B ? t - x.f0 + 4 : q, {});
  // 9B: his hands lie closed over hers, his near elbow at his own ribs; the bell throws the hands open, then the forearms fly off; from 26.05 they come back and close over hers
  const jerk = B ? settle(t, 24.65, 0.16, 0.16) * (1 - 0.75 * DP.ease((t - 25.0) / 0.7)) : 0, shutU = B ? DP.ease((t - 26.05) / 0.3) : 0, opened = B ? settle(t, 24.63, 0.12, 0.1) * (1 - DP.ease((t - 26.12) / 0.24)) : 0;
  const probe = hug("ride", { body: deaconBody, t, gust: 1 }), ch = probe.at.handN.grip, k = a.d.k, away = B ? clamp(settle(t, 24.7, 0.16, 0.12) * (1 - shutU), 0, 1.15) : 0, rib = [probe.at.dElbow[0] - 26 * jerk - 0.13 * k * (1 - away), probe.at.dElbow[1] + 6 * jerk - 0.1 * k * (1 - away)];
  const shiver = B ? Math.sin(t * 41) * 3 * clamp((t - 24.7) * 4) * clamp((26.1 - t) * 4) : 0;
  const near = B ? { target: [lerp(ch[0] + 0.02 * k, ch[0] + 0.62 * k, away), lerp(ch[1] - 0.02 * k, ch[1] - 0.3 * k, away) + shiver], by: "grip", pose: "grip", to: "open", u: clamp(opened), ang: lerp(-14, -48, clamp(opened)), bend: 1, elbow: rib, holding: false } : undefined;
  const far = B ? { target: [lerp(ch[0] + 0.42 * k, ch[0] + 0.9 * k, away), lerp(ch[1] - 0.02 * k, ch[1] + 0.5 * k, away) - shiver], by: "grip", pose: "grip", to: "open", u: clamp(opened), ang: lerp(-10, -8, clamp(opened)), bend: 1, l: [lerp(0.36, 0.6, clamp(away)), lerp(0.4, 0.72, clamp(away))], holding: false } : undefined;
  const gst = { body: deaconBody, t, gust: 0.75 + 0.25 * Math.sin(t * 6.1), near, far, leanD: -5 * jerk, d: { x: a.d.x - 26 * jerk, y: a.d.y + 6 * jerk }, headRoll: B ? K(t, [[24.6, -9], [24.95, -3], [25.35, -3], [25.7, -8]]) : -9 + 1.2 * breathing(t) };
  const H = hug("ride", gst);
  const hx = FX.faxi("side", { x: a.withers.x - 46, y: a.withers.y + 8, k: a.g.k, t, rein: B ? undefined : H.at.rein });
  const look = B ? K(t, [[24.72, [0.1, 0]], [24.86, [0.95, 0.75]], [25.3, [0.95, 0.7]], [25.42, [1, -0.45]]]) : [0.1, 0.1];
  const g = her({ at: { headAt: H.headG } }, { yaw: 78, t, wind: 1, look, past: pastOf(a.g, 1, 0.2),
    expr: B ? exprKeys(t, [[0, BLISS], [24.78, "startle", 0.16], [25.44, { name: "smile", open: 1.16, bi: 0.036, ba: 0.034, wet: 0.35 }, 0.3]]) : BLISS,
    blink: B ? Math.max(blinkAt(t, 9) * (t < 24.7 ? 1 : 0), K(t, [[25.36, 0], [25.42, 1], [25.47, 1], [25.55, 0]])) : 0 });
  const d = deaconHead({ ...H.headD, state: "bridegroom", expr: B ? (t > 24.68 && t < 26.1 ? "puzzled" : "tender") : "tender", hat: 0, wind: 1, t, seed: 5, look: [0.3, 0], roll: H.headD.roll - 7 * jerk, dry: B ? K(t, [[24.62, 0], [24.66, 1], [24.86, 1], [25.1, 0]]) : 0, past: pastOf(a.d, 1, 0.1) });
  if (B) hisOverHers(H);
  let p = hx.back + stack(H, { g, d }) + hx.front;
  // shot 1: the hat hangs in the wind on nothing, trembles, and comes back down to his head
  if (!B) {
    const u = K(q, [[0.9, 0], [2.42, 1]]), b = FX.bounce(t, 0.2), hang = 1 - u, hxy = [lerp(HAT1.over[0], HAT1.home[0], u) + 13 * hang * Math.sin(q * 3.3), lerp(HAT1.over[1], HAT1.home[1], u) - 34 * Math.sin(Math.PI * u) + 15 * hang * Math.sin(q * 4.7 + 1) + b.dy * k * 0.7];
    p += PR.hat(hxy[0], hxy[1], HAT1.w, { rot: lerp(-13, -3, u) + hang * (5 * Math.sin(q * 4.1 + 0.6) + 1.6 * Math.sin(q * 23)), tilt: 12 + 5 * hang * Math.sin(q * 5.3), t, drip: 4 });
  }
  const m = g.at.mouth; p += PR.breath(m[0] + 34, m[1] + 14, 66, t + (B ? 1.0 : 0.4), 1);
  if (B) { const z = slow(t, x.f0, x.f1, 1.25, 1.3); return cam(z, [560, 950], layers(S, p), -16 * jerk, 4 * jerk); }
  const [z, o] = CAM1(q / (x.t1 - x.t0)); return cam(z, o, layers(S, p) + splash(t));
}

// ---------------------------------------------------------------- 25: LAST   the same picture, the roles swapped
function last(t, x) {
  const a = V.LAST.at, hit = [].concat(x.cues.bellEnd ?? [88.9, 90]), h0 = hit[0], h1 = hit[1] ?? 90;
  // THE PULL: the stroke tears both back and down in 0.25 s, then the grave has them: they slide on, faster and faster, until the black. tr = the way of the whole bundle over the ground, drag = how far it tips back
  const jerk = (s) => settle(s, h0, 0.25, 0.14), slide = (s) => clamp((s - h0 - 0.28) / (h1 - h0 - 0.28)) ** 1.12, tr = (s) => [-42 * jerk(s) - 34 * slide(s), 104 * jerk(s) + 216 * slide(s)];
  const kk = a.g.k, [tx, ty] = tr(t), drag = 0.29 * jerk(t) + 0.14 * slide(t), tense = K(t, [[h0, 0], [h0 + 0.2, 1], [h0 + 0.9, 0.85]]), follow = DP.ease((t - h0 - 0.1) / (h1 - h0 - 0.1));
  const pull = clamp(drag * 2.6), Y = yard("LAST", t - x.t0, { pull, swing: t < h0 - 0.35 ? 0.12 * Math.sin((t - x.t0) * 4) : Math.sin((t - h0) * TAU / 1.1 + Math.PI / 2) });
  const cry = clamp(Math.max(K(t, [[86.3, 0.55], [86.42, 1], [87.0, 1], [87.3, 0.35], [88.85, 0.3], [89.0, 1], [89.6, 0.7]]), 0));
  // her hand strains toward the church: three long pulls, a tremble in each; the stroke tears her away and the hand stays behind as long as it can
  const strain = [86.55, 87.45, 88.25].reduce((m, q) => Math.max(m, clamp((t - q) / 0.22) * clamp((q + 0.72 - t) / 0.3)), 0), sE = DP.ease(strain), tip0 = [a.handG.x + (0.04 + 0.13 * sE) * kk + 2.4 * sE * Math.sin(t * 37), a.handG.y + 0.12 * kk + 0.03 * kk * Math.sin(t * 3.1) + 2 * sE * Math.cos(t * 41)];
  const tq = tipBack(clamp(drag))([(tip0[0] - a.g.x) * 230 / kk + 590, (tip0[1] - a.g.y) * 230 / kk + 437]), stay = 0.4 + 0.45 * slide(t), wx = lerp(tip0[0], a.g.x + (tq[0] - 590) * kk / 230 + tx, stay), wy = lerp(tip0[1], a.g.y + (tq[1] - 437) * kk / 230 + ty, stay), tip = [wx - tx, wy - ty];
  const H = hug("coat", { body: deaconBody, t, drag, len: 0.82, gust: 0.55 + 0.35 * pull, squeeze: Math.max(0.35 + 0.35 * breathing(t), tense), headRoll: 3 + 4 * K(t, [[87.2, 0], [87.75, 1]]) + 3 * tense,
    armL: { tip, pose: "reach", to: "open", u: clamp(0.25 + 0.75 * sE + tense), ang: -30, l: [0.68, 0.64] } });
  const lag = drag > 0 ? (s) => { const q = tr(s); return { x: a.g.x - 91 * jerk(s) + q[0] - tx, y: a.g.y + q[1] - ty, roll: -11 * jerk(s), yaw: 88 }; } : undefined;
  const g = her({ at: { headAt: H.headG } }, { yaw: 88, t, wind: -0.9, look: [1, 0.1 + 0.1 * Math.sin(t * 2)], past: lag, talk: cry * 0.5, expr: exprKeys(t, [[0, "cry"], [87.25, { name: "fear", tear: 1, wet: 1 }, 0.3], [h0, "cry", 0.12]]), blink: blinkAt(t, 21) * (t > 87.3 ? 1 : 0) });
  // his cheek sinks onto her back while he speaks, and rubs there a little; eye, teeth and smile stay free of her collar
  const lean = settle(t, 87.25, 0.5, 0.06), rub = Math.sin((t - 87.35) * 5.2) * clamp((t - 87.6) * 3) * clamp((88.8 - t) * 4), D_ = { ...H.headD, x: H.headD.x - 54 + 42 * lean + 3 * rub, y: H.headD.y - 46 + 18 * lean + 3 * rub };
  const d = deaconHead({ ...D_, state: "buried", expr: { name: "bliss", op: 0.86, low: 0.5 }, hat: 0, wind: 0.25 + 0.4 * pull, talk: x.talk("L27", t), t, seed: 5, look: [0.4, 0.2] });
  const s = sisterBody("ropeHang", { ...a.s, x: a.s.x - 0.8 * a.s.k, t, swing: Math.sin(t * 2.9), pull: 0.5 + 0.5 * Math.sin(t * 5.7), flip: false }), sh = sisterHead({ ...s.at.headAt, expr: "shout", t, seed: 5 });
  // the near bank: everything below the lip of the grave goes behind it
  const bank = `<path d="${DH.path([[-90, 1862], [160, 1856], [420, 1858], [640, 1862], [760, 1884], [900, 1926], [1010, 1990], [1010, 2090, 1], [-90, 2090, 1]])}" fill="${mix(M.snowS, M.snowD, 0.35)}"/>`;
  const m = g.at.mouth, p = sh.back + s.back + s.front + sh.front + s.hands + `<g transform="translate(${f1(tx)},${f1(ty)})">` + PR.breath(m[0] + 10, m[1], 95, t, 1) + stack(H, { g, d }) + "</g>" + bank;
  const [z, o] = CAM1((t - x.t0) / (x.t1 - x.t0)), sk = 9 * Math.exp(-Math.max(0, t - h0) * 7) * (t > h0 ? 1 : 0);
  return cam(z, o, layers(Y, p), sk * Math.sin(t * 90) + 66 * follow, sk * Math.cos(t * 77) - 104 * follow);
}

// her two arms round his chest, seen from the front: they come out between his ribs and his sleeves. h = the middle of the hands
function herArms(h, k, d, o = {}) {
  const L = o.left === false ? null : DH.limb([d.x + 0.62 * d.k, h[1] + 0.52 * k], [h[0] + 0.34 * k, h[1] + 0.16 * k], { k, sleeve: "wool", by: "wrist", pose: "flat", bend: -1, side: -1, ang: 190, l: [0.46, 0.5], owner: "gudrun.L", cover: "comes round from behind him" });
  const R = DH.limb([d.x - 0.62 * d.k, h[1] + 0.42 * k], [h[0] - 0.16 * k, h[1] + 0.02 * k], { k, sleeve: "coat", by: "wrist", pose: "flat", bend: 1, side: 1, ang: -8, l: [0.46, 0.5], owner: "gudrun.R", cover: "comes round from behind him" });
  return R.svg + (L ? L.svg : "");
}

// ---------------------------------------------------------------- 2: FRONT
function front(t, x) {
  const a = V.FRONT.at, dA = bob(a.d, t, 0.45, 0.1), gA = bob(a.g, t, 0.5, 0.2), hold = x.word("L02", 5) ?? 4.51;
  const u = settle(t, hold - 0.18, 0.36, 0.05), low = [a.hands.x - 10, a.hands.y + 300], hs = [lerp(low[0], a.hands.x, u), lerp(low[1], a.hands.y, u) + (dA.y - a.d.y) * 0.8];
  const S = RIDE.ride("FRONT", t - x.t0, {}), tk = x.talk("L02", t), hh = [a.hands.x, a.hands.y - 52 + (dA.y - a.d.y) * 0.8];
  const dB = deaconBody("frontRide", { ...a.d, x: dA.x, y: dA.y, t, hands: [hs[0] + 6, hs[1] + 38] });
  const roll = dA.roll * 0.5 + K(t, [[2.6, 2], [3.4, -2], [4.4, -1], [4.9, 4]]) + 0.8 * breathing(t, 1), yaw = K(t, [[2.6, 7], [3.3, -3], [4.3, 0], [5.3, 1]]);
  const d = deaconHead({ ...dB.at.headAt, x: dA.x, y: dA.y, k: a.d.k, yaw, pitch: 2, roll, state: "bridegroom", expr: K(t, [[4.3, 0], [4.5, 1]]) > 0.5 ? "tender" : "happy", look: [0.1 * Math.sin(t * 1.7), 0.05], talk: tk, hat: 1, wind: 0.6 + 0.4 * Math.sin(t * 5.3), t, seed: 5, past: pastOf(a.d, 0.45, 0.1) });
  const gB = gudrunBody("faceBust", { ...a.g, x: gA.x, y: gA.y, t, gust: 0.6, armR: { hide: true }, armL: { tip: [a.d.x + 160, a.hands.y + 40], pose: "flat" } });
  const g = her(gB, { yaw: -14, roll: gA.roll + 9 + 1.2 * breathing(t), t, expr: "blissful", look: [-0.6, -0.1], wind: 0.7, blink: blinkAt(t, 4), past: pastOf(a.g, 0.5, 0.2) });
  const p = g.back + gB.back + gB.front + g.front + gB.hands + d.back + dB.back + dB.front + herArms(hh, a.g.k * 0.92, a.d) + d.front + dB.hands;
  return cam(slow(t, x.t0, x.t1, 1, 1.06), [540, 900], layers(S, p));
}

// ---------------------------------------------------------------- 3: SADDLE
const KNOCK = 5.6, clodsAt = [6.4, 7.5];
const clod = (cx, cy, r, sd, rot) => { const P = Array.from({ length: 7 }, (_, i) => { const w = i / 7 * TAU + rot, q = r * (0.72 + 0.5 * hash(sd + i * 3.1)); return [cx + Math.cos(w) * q, cy + Math.sin(w) * q * 0.85, 1]; }); return `<path d="${DH.path(P)}" fill="${M.earthD}" stroke="${E.ink}" stroke-width="${f1(Math.max(3, r * 0.16))}" stroke-linejoin="round"/><path d="${DH.path(P.slice(3, 7).map(([a, b]) => [lerp(cx, a, 0.7), lerp(cy, b, 0.7)]))}" fill="${M.earthL}"/>`; };
function saddle(t, x) {
  const a = V.SADDLE.at, q = t - x.t0, hx = FX.faxi("flank", { t }), b = FX.bounce(t), dy = b.dy * FX.FLANK.k * 0.8, st = FX.hoofStrikes(t - 0.75, t + 1e-6).filter((h) => h.leg[1] === "n" || h.leg === "hf"), v = 700 * 1.0;
  const cracks = st.map((h, i) => ({ u: clamp((t - h.t) * 5), x: { hf: 560, hn: 700, fn: 960 }[h.leg] ?? 800, y: { hf: 1610, hn: 1730, fn: 1660 }[h.leg] ?? 1680, drift: v * (t - h.t), seed: 3 + Math.round(h.t * 8.571) % 5 })).map((c) => ({ ...c, u: c.u * clamp(1.6 - (c.drift / 480)) }));
  const S = RIDE.ride("SADDLE", q, { crack: 0, cracks });
  // the cloth over the flank: her blue skirt and boot in the stirrup, the red hem flying behind, the edge of his wet black coat
  const kn = [a.knee.x + 6, a.knee.y + dy], bt = [a.boot.x, a.boot.y + dy], sw = 10 * Math.sin(TAU * (t / FX.STRIDE) - 1.2), fl = 26 * Math.sin(TAU * (t / FX.STRIDE) - 2.2), k = 420, w = 9;
  const red = [[-90, -80], [330, -80], [318, 120 + dy], [270, 300 + dy], [170, 420 + sw], [40, 520 + fl], [-90, 560 + fl]], hem = [[330, 40], [322, 180 + dy], [272, 312 + dy], [170, 428 + sw], [38, 528 + fl], [-90, 570 + fl]];
  const skirt = [[180, -80], [640, -80], [648, 160], [604, 420 + dy], [572, 660 + dy], [566, 862 + dy + sw * 0.4], [500, 884 + dy], [400, 876 + dy + sw * 0.5], [306, 850 + dy + sw], [286, 640 + dy], [238, 300 + dy]];
  const black = [[560, -80], [980, -80], [960, 120], [900, 300 + dy], [860, 430 + dy + sw, 1], [812, 380 + dy, 1], [770, 470 + dy + sw, 1], [716, 400 + dy, 1], [670, 440 + dy + sw, 1], [620, 330 + dy]];
  const boot = [[bt[0] - 86, bt[1] - 290], [bt[0] + 66, bt[1] - 290], [bt[0] + 62, bt[1] - 120], [bt[0] + 84, bt[1] - 52], [bt[0] + 178, bt[1] - 22], [bt[0] + 206, bt[1] + 14], [bt[0] + 186, bt[1] + 36], [bt[0] - 78, bt[1] + 36], [bt[0] - 94, bt[1] - 40]];
  const line = (P, o = {}) => DH.line(P, w * 0.6, { ...o });
  const legs = DH.form(boot, M.bridle, { k, w, shade: E.ink, so: 0.35, inside: line([[bt[0] - 84, bt[1] - 214], [bt[0], bt[1] - 200], [bt[0] + 64, bt[1] - 214]]) + DH.stroke([[bt[0] - 90, bt[1] + 22], [bt[0] + 40, bt[1] + 20], [bt[0] + 200, bt[1] + 18]], 12, M.blackD) })
    + DH.form(black, M.black, { k, w, shade: M.blackD, inside: DH.zig([[600, 236 + dy], [700, 300 + dy], [820, 300 + dy], [930, 190 + dy]], 9, 15, 9, M.knit) + line([[760, -60], [750, 160], [716, 330]]) })
    + DH.form(skirt, M.dress, { k, w, shade: M.dressD, so: 0.9, inside: line([[400, -60], [420, 300], [388, 820]]) + line([[520, -60], [530, 320], [492, 850]]) + line([[300, 60], [340, 420], [330, 800]]) + DH.stroke([[292, 772 + dy + sw], [400, 800 + dy + sw * 0.5], [500, 808 + dy], [580, 786 + dy]], 34, M.dressD) + DH.zig([[292, 772 + dy + sw], [400, 800 + dy + sw * 0.5], [500, 808 + dy], [580, 786 + dy]], 7, 11, 7, M.dressPat) })
    + DH.form(red, M.coat, { k, w, shade: M.coatD, inside: line([[210, -60], [180, 140], [60, 420]]) + line([[90, -60], [60, 200], [-50, 420]]) + DH.zig([[296, 60], [236, 216 + dy], [140, 330 + sw], [20, 420 + fl], [-80, 462 + fl]], 9, 15, 9, M.coatPat) }) + DH.fur(hem, 74, { k, seed: 71, n: 15, flecks: 14, w, round: 0.5 });
  const spd = { ...a.spade, x: a.spade.x + 112, y: a.spade.y + dy, len: 1050, ang: 5, t: t - (KNOCK % FX.STRIDE) + 0.1 * FX.STRIDE };
  let bits = ""; const tip = [spd.x - 40, a.spade.y + 470 + dy];
  clodsAt.forEach((t0, j) => { for (let i = 0; i < 7; i++) { const s = t - t0 - 0.035 * i; if (s < 0 || s > 0.75) continue; const sd = j * 31 + i * 7, g = 1650, X = tip[0] + 130 * hash(sd) - (120 + 260 * hash(sd + 1)) * s - 420 * s * s, Y = Math.min(tip[1] - 30 + 60 * s + g * s * s, 1840); bits += clod(X, Y, 13 + 25 * hash(sd + 2), sd, s * (3 + 5 * hash(sd + 3))); } });
  // water wells up at each strike: two low blades of spray
  let spl = ""; for (const h of st) { const s = t - h.t; if (s > 0.34) continue; const cx = ({ hf: 560, hn: 700, fn: 960 }[h.leg] ?? 800) - v * s, cy = { hf: 1610, hn: 1730, fn: 1660 }[h.leg] ?? 1680, up = Math.sin(Math.PI * clamp(s / 0.34)); for (let i = 0; i < 5; i++) { const e = (i - 2) * 52, h2 = (70 + 80 * hash(i + h.t)) * up; spl += `<path d="${DH.path([[cx + e * 0.6 - 9, cy, 1], [cx + e * 1.2, cy - h2 * 0.6], [cx + e * 1.7 - 20, cy - h2, 1], [cx + e * 1.1 + 12, cy - h2 * 0.4], [cx + e * 0.6 + 10, cy, 1]])}" fill="${i % 2 ? M.runL : M.run}" stroke="${E.ink}" stroke-width="3"/>`; } }
  const sink = K(t, [[7.0, 0], [8.5, 1]]), z = lerp(slow(t, x.t0, 7.0, 1, 1.03), 1.19, sink), jolt = 5 * Math.exp(-Math.max(0, t - KNOCK) * 9) * (t >= KNOCK ? 1 : 0);
  return cam(z, [lerp(600, 560, sink), lerp(960, 1880, sink)], layers(S, hx.back + legs + FX.spade(spd) + hx.front + spl + bits), 0, jolt);
}

// ---------------------------------------------------------------- 4: PAIR
function pair(t, x) {
  const a = V.PAIR.at, press = settle(t, 9.7, 0.2, 0.12), dA = bob(a.d, t, 0.5, 0.1), gA = bob({ ...a.g, x: a.g.x - 34 }, t, 0.55, 0.2), tk = x.talk("L04", t), dip = 9 * Math.exp(-Math.max(0, t - 9.88) * 9) * (t > 9.84 ? 1 : 0);
  const S = RIDE.ride("PAIR", t - x.t0, {}), k = a.d.k, laugh = Math.sin(t * 17) * 3 * clamp((t - 10.2) * 6) * clamp((10.6 - t) * 6);
  // the hat: the wind has it a hand above his head; her hand lands on it and presses it home, and stays
  const lift = (1 - press) * (0.2 + 0.05 * Math.sin(t * 9)) + 0.012 * Math.sin(t * 8) * press, hat = [dA.x + 0.01 * k - 0.1 * k * (1 - press), dA.y - 0.36 * k - lift * k + dip], rot = -4 - 13 * (1 - press) + 3 * Math.sin(t * 7) * (1 - press);
  const palm = [hat[0] - 0.46 * k, hat[1] - 0.12 * k], up = settle(t, 9.28, 0.42, 0.05), hp = [lerp(gA.x + 0.72 * a.g.k, palm[0], up), lerp(gA.y + 0.35 * a.g.k, palm[1], up)];
  const gB = gudrunBody("rideBust", { ...a.g, x: gA.x, y: gA.y + laugh, t, gust: 0.7, armL: { grip: hp, pose: "reach", to: "press", u: clamp(up * 1.2 - 0.2), ang: lerp(-60, -8, clamp(up)), l: [0.73, 0.69] }, armR: { hide: true } });
  const yaw = K(t, [[8.9, 34], [9.3, 22], [10.35, 14], [10.75, 38]]), g = her(gB, { yaw, roll: gA.roll * 0.6 + K(t, [[8.9, -4], [9.7, -10], [10.4, -7], [10.9, 5]]), t, talk: tk, expr: exprKeys(t, [[0, "laugh"], [10.3, "smile", 0.2], [10.9, "laugh", 0.25]]), look: K(t, [[8.9, [0.9, 0.1]], [9.2, [0.6, -0.9]], [10.2, [0.6, -0.8]], [10.35, [0.95, 0.15]]]), blink: blinkAt(t, 13), past: pastOf({ ...a.g, x: a.g.x - 34 }, 0.55, 0.2) });
  const hs = [dA.x - 0.05 * k, dA.y + 1.5 * k], dB = deaconBody("frontRide", { ...a.d, x: dA.x, y: dA.y, t, hands: [hs[0], hs[1] + 0.14 * k] });
  const d = deaconHead({ ...dB.at.headAt, x: dA.x, y: dA.y + dip * 0.5, k, yaw: 24, pitch: 1, roll: dA.roll * 0.4 + 2 + dip * 0.25, state: "bridegroom", expr: "still", look: [0.5, 0], hat: 0, wind: 0.8, t, seed: 5, past: pastOf(a.d, 0.5, 0.1) });
  const R = DH.limb([a.d.x - 0.62 * k, hs[1] + 0.36 * k], [hs[0] - 0.16 * k, hs[1] - 0.14 * k], { k: a.g.k * 0.95, sleeve: "coat", by: "wrist", pose: "flat", bend: 1, side: 1, ang: -8, l: [0.42, 0.46], owner: "gudrun.R", cover: "comes round from behind him" });
  const m = g.at.mouth, p = g.back + gB.back + gB.front + g.front + d.back + dB.back + dB.front + R.svg + d.front + dB.hands + PR.hat(hat[0], hat[1], 1.42 * k, { front: true, rot: rot + 9, tilt: 7 + 5 * (1 - press), t, drip: 3 }) + gB.parts.armL + gB.hands + PR.breath(m[0], m[1] + 10, 120, t, 1);
  return cam(slow(t, x.t0, x.t1, 1, 1.045), [560, 860], layers(S, p));
}

// ---------------------------------------------------------------- 5: UNDER   the horse itself gallops over the ice; below, his lantern
export const UNDERH = { k: 176, rate: 0.52, x0: -20, t0: 11.6 };
const underT = (t) => 20 + (t - UNDERH.t0) * UNDERH.rate, underX = (t) => UNDERH.x0 + FX.SPEED * UNDERH.k * (underT(t) - 20);
function under(t, x) {
  const a = V.UNDER.at, S = RIDE.ride("UNDER", t - x.t0, { hoof: [], fish: DP.ease((t - 12.4) / 1.6) }), T = underT(t), k = UNDERH.k, X = underX(t); let p = "", rings = "";
  if (X < 1700) p = FX.faxi("side", { x: X, y: 527 - FX.GROUND * k, k, t: T, rein: null, steam: 0 }).svg;
  for (const h of FX.hoofStrikes(T - 0.55 * UNDERH.rate, T + 1e-6)) { const s = (T - h.t) / UNDERH.rate, xs = UNDERH.x0 + FX.SPEED * k * (h.t - 20) + h.x * k; if (xs < -300 || xs > 1380) continue; for (let i = 0; i < 2; i++) { const s2 = s - 0.08 * i; if (s2 <= 0) continue; const r = 30 + 380 * DP.ease(s2 / 0.55), op = clamp(1 - s2 / 0.55), P = Array.from({ length: 16 }, (_, j) => { const w = j / 16 * TAU; return [xs + Math.cos(w) * r * (1 + 0.08 * hash(j + h.x)), 588 + Math.sin(w) * Math.min(46, r * 0.17)]; }); rings += `<path d="${DH.path(P)}" fill="none" stroke="${E.white}" stroke-width="${f1(7 - 3 * i)}" opacity="${f1(op * 0.9)}"/>`; } }
  // the lantern's last glow goes out: a flicker, then the river's dark over it
  const out = clamp(K(t, [[13.0, 0], [13.5, 0.4]]) + 0.25 * Math.max(0, Math.sin((t - 13.4) * 31)) * (t > 13.4 && t < 13.9 ? 1 : 0) + 0.6 * clamp((t - 13.9) / 0.1)), id = DR.uid("lx"), lx = a.lantern.x, ly = a.lantern.y;
  const dark = out > 0 ? `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${lx}" cy="${ly}" r="330"><stop offset="0" stop-color="${M.deepD}" stop-opacity="${f1(out * 0.9)}"/><stop offset=".34" stop-color="${M.deepD}" stop-opacity="${f1(out * 0.8)}"/><stop offset="1" stop-color="${M.deepD}" stop-opacity="0"/></radialGradient></defs><rect x="${lx - 330}" y="${ly - 330}" width="660" height="660" fill="url(#${id})"/>` : "";
  const wisp = t > 13.88 ? [0, 1, 2, 3].map((i) => { const s = clamp((t - 13.88 - i * 0.06) / 1.1); return s > 0 ? `<ellipse cx="${f1(lx + 14 * Math.sin(i * 2 + s * 6))}" cy="${f1(ly - 90 - 330 * s)}" rx="${7 + 3 * i}" ry="${6 + 3 * i}" fill="none" stroke="${M.runL}" stroke-width="3.5" opacity="${f1(1 - s)}"/>` : ""; }).join("") : "";
  const drum = [1, 2].length && X < 1500 ? 3 * Math.sin(T * TAU / FX.STRIDE * 2) : 0;
  return cam(slow(t, 11.9, x.t1, 1, 1.28), [450, 1840], S.back + S.mid + p + rings + S.front + S.over + dark + wisp, 0, drum);
}

// ---------------------------------------------------------------- 6: HERFACE   the smile stays, the eyes understand
function herface(t, x) {
  const a = V.HERFACE.at, w0 = x.cues.whiteLight ?? 15.6, white = K(t, [[w0, 0], [w0 + 0.9, 1]]), S = RIDE.ride("HERFACE", t - x.t0, { white: white * 0.2 }), still = 1 - K(t, [[15.75, 0], [16.1, 0.75]]), g0 = bob(a.g, t, 0.36 * still, 0.2);
  const frz = DP.ease((t - 15.8) / 0.4), gB = gudrunBody("faceBust", { ...a.g, x: g0.x, y: g0.y, t, gust: 0.6, breath: 1 - frz, sh: 0.5 * frz });
  const dodge = Math.exp(-(((t - 15.42) / 0.1) ** 2));
  const g = her(gB, { yaw: K(t, [[14.3, 20], [15.2, 15], [15.8, 17], [16.2, 27]]), pitch: K(t, [[15.78, -4], [16.15, 6]]), roll: g0.roll * 0.6 + K(t, [[14.3, -6], [15.3, -9], [16.2, -2]]) - 4 * dodge, t, expr: E2(["blissful", "freeze"], frz), look: K(t, [[14.3, [-0.5, -0.8]], [15.68, [-0.4, -0.8]], [15.82, [0.75, 0.75]]]), blink: Math.max(t < 15.3 ? blinkAt(t, 7) : 0, dodge * 0.9), past: pastOf(a.g, 0.36, 0.2) });
  let p = g.back + gB.back + gB.front + g.front + gB.hands; const m = g.at.mouth;
  if (t < 15.9) p += PR.breath(m[0] + 10, m[1] + 14, 170, t, 1);
  const u = (t - 15.16) / 0.46; if (u > 0 && u < 1) { const o = a.hat; p += PR.hat(lerp(1330, -420, u), lerp(1330, 860, u) + 40 * Math.sin(Math.PI * u), 600, { rot: lerp(24, -44, u), spin: lerp(-105, 80, u), t, drip: 2 }); }
  // the light from in front of her: cold, soft, from the lower right, strongest on her cheek and collar
  const id = DR.uid("wl"), wl = white > 0 ? `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="1060" cy="1560" r="1180"><stop offset="0" stop-color="${E.white}" stop-opacity="${f1(0.8 * white)}"/><stop offset=".45" stop-color="${E.moonRim}" stop-opacity="${f1(0.4 * white)}"/><stop offset="1" stop-color="${E.moonRim}" stop-opacity="0"/></radialGradient></defs><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${id})" style="mix-blend-mode:soft-light"/><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${id})" opacity=".45" style="mix-blend-mode:screen"/>` : "";
  return cam(slow(t, x.t0, x.t1, 1, 1.08), [540, 1000], layers(S, p) + wl);
}

// ---------------------------------------------------------------- 7: NECK
function neck(t, x) {
  const a = { ...V.NECK.at, d: { ...V.NECK.at.d, x: 560, y: 800, k: 930 } }, [s0, s1] = x.cues.skullTurn ?? [17.6, 19.6], q = clamp((t - s0) / (s1 - s0)), u = q * q * (3 - 2 * q) * 0.55 + q * 0.45;   // even and slow, soft at both ends
  const mo = V.NECK.at.moon; V.NECK.at.moon = { x: 700, y: 610, r: 450 };   // DEACON-V2: the moon huge, behind the skull
  const S = RIDE.ride("NECK", t - x.t0, { speed: 0.8 }); V.NECK.at.moon = mo;
  const yaw = -180 + 62 * u, amp = 0.16, dA = bob(a.d, t, amp, 0.1), k = a.d.k, B = deaconBody("back", { ...a.d, x: dA.x, y: dA.y, t });
  const creak = Math.max(0, 1 - Math.abs(t - 18.25) / 0.09) + Math.max(0, 1 - Math.abs(t - 18.95) / 0.09);
  const d = deaconHead({ ...B.at.headAt, x: dA.x - 0.02 * k * u, y: dA.y, k, yaw, roll: -7 * u + 1.2 * creak + 0.6 * breathing(t), state: "bridegroom", expr: "tender", talk: x.talk("L07", t), look: [K(t, [[19.48, -0.6], [19.58, 0.5]]), 0.15], hat: 0, wind: 0.75 + 0.2 * Math.sin(t * 3.1), t, seed: 5, bodyYaw: -180, past: (s) => ({ ...bob(a.d, s, amp, 0.1), yaw: -180 + 62 * clamp((s - s0) / (s1 - s0)) }) });
  // her hands: left blue, right red; they hold his coat and tighten when the eye finds her
  const grip = settle(t, 19.0, 0.22, 0.2), hk = a.g.k * 0.86, cl = [dA.x - 350, dA.y + 1040], cr = [dA.x + 356, dA.y + 1046], tr = 3 * Math.sin(t * 38) * clamp((t - 19.1) * 3);
  const hand = (c, sg, sleeve, owner) => DH.limb([c[0] + sg * 0.62 * hk, c[1] + 0.95 * hk], [c[0] + sg * (6 - 16 * grip) + tr, c[1] - 50 - 12 * grip], { k: hk, sleeve, by: "grip", pose: "hold", to: "fist", u: 0.3 + 0.7 * clamp(grip), bend: sg, side: -sg, ang: -90 - sg * 22, l: [0.5, 0.56], owner, cover: "her elbows are below the frame" });
  const L = hand(cl, -1, "wool", "gudrun.L"), R = hand(cr, 1, "coat", "gudrun.R");
  const fold = (c, sg) => [0, 1, 2].map((i) => DH.line([[c[0] + sg * (10 * i - 8), c[1] - 96], [c[0] - sg * (30 + 60 * i) * (0.6 + 0.5 * grip), c[1] - 190 - 30 * i], [c[0] - sg * (60 + 120 * i), c[1] - 300 - 20 * i]], 9)).join("");
  const p = d.back + B.back + B.front + (B.hands ?? "") + fold(cl, -1) + fold(cr, 1) + d.front + L.svg + R.svg;
  return cam(slow(t, 19.4, x.t1, 1, 1.06), [440, 900], layers(S, p));
}

// ---------------------------------------------------------------- 8: SMILE
function smile(t, x) {
  const a = V.SMILE.at, S = RIDE.ride("SMILE", t - x.t0, {}), tk = x.talk("L08", t), g0 = bob(a.g, t, 0.16, 0.2), sw = K(t, [[20.78, 0], [20.9, 1], [21.05, 0]]);
  const no = Math.sin((t - 20.36) * TAU * 1.9) * clamp((t - 20.36) * 8) * clamp((21.1 - t) * 3), gB = gudrunBody("faceBust", { ...a.g, x: g0.x, y: g0.y + 5 * sw, t, gust: 0.5, sh: 0.4 + 0.25 * sw });
  const bl = Math.max(...[20.28, 21.02, 21.98, 22.2].map((q) => { const s = (t - q) * 30; return s <= 0 || s >= 8 ? 0 : s < 3 ? s / 3 : 1 - (s - 3) / 5; }));
  const g = her(gB, { yaw: 30 + 7 * no, pitch: 1 + 3 * sw, roll: g0.roll * 0.4 + K(t, [[20.2, -1], [21.1, -1], [21.7, 5]]) + 0.4 * Math.sin(t * 34) * clamp((t - 21.9) * 3), t, talk: tk * 0.55, expr: exprKeys(t, [[0, "freeze"], [20.3, { name: "lie", bi: 0.072, bo: -0.03, ms: 0.86, wet: 1 }, 0.3]]), look: K(t, [[20.2, [0.75, 0]], [21.1, [0.7, 0]], [21.95, [0.7, 0.02]], [22.1, [0.35, 0.35]], [22.3, [0.72, 0]]]), blink: bl, wind: 0.8, past: pastOf(a.g, 0.16, 0.2) });
  const dk = 700, dx = a.skullEdge.x + 0.4 * dk - 118, dA = bob({ x: dx, y: a.skullEdge.y - 10, k: dk, yaw: 150 }, t, 0.16, 0.1);
  const d = deaconHead({ x: dA.x, y: dA.y, k: dk, yaw: 152, roll: 3, state: "bridegroom", expr: "still", hat: 0, wind: 0.5, t, seed: 5 });
  const p = g.back + gB.back + gB.front + g.front + gB.hands + d.back + d.front;
  return cam(slow(t, x.t0, x.t1, 1, 1.05), [470, 960], layers(S, p));
}

// ---------------------------------------------------------------- 9A: FAR
function far(t, x) {
  const a = V.FAR.at, b0 = x.cues.bellFar ?? 23.9, s = t - b0, bell = s < -0.45 ? 0 : s < 0 ? -26 * DP.ease((s + 0.45) / 0.45) : 30 * Math.cos(s * TAU / 1.2) * Math.exp(-s * 0.7) - 56 * Math.exp(-s * 30);
  const S = RIDE.ride("FAR", t - x.t0, { bell, birds: clamp((s - 0.05) / 1.5) }), prick = settle(t, b0 + 0.08, 0.16, 0.2);
  const hx = FX.faxi("ears", { x: a.ears.x, y: a.ears.y + FX.bounce(t).dy * 236 * 0.5 - 14 * prick, k: 236 * (1 + 0.02 * prick), t });
  // the stroke as a ring that runs through the snowfall: broken arcs of pushed flakes
  let ring = ""; if (s > 0) for (let i = 0; i < 2; i++) { const s2 = s - 0.14 * i, r = 60 + 1500 * s2; if (s2 <= 0) continue; const op = clamp(1 - s2 / 0.8) * (i ? 0.45 : 0.85); for (let j = 0; j < 44; j++) { const w = (j + 0.6 * hash(j)) / 44 * TAU, rr = r * (1 + 0.05 * (hash(j * 3) - 0.5)), l = 0.03 + 0.05 * hash(j * 5), P = [w - l, w, w + l].map((q) => [a.bell.x + Math.cos(q) * rr, a.bell.y + Math.sin(q) * rr * 0.94]); ring += `<path d="${DH.path(P, false)}" fill="none" stroke="${E.white}" stroke-width="${f1(3 + 6 * hash(j * 7))}" stroke-linecap="round" opacity="${f1(op)}"/>`; } }
  return cam(slow(t, x.t0, x.f1, 1, 1.05), [a.bell.x, 760], layers(S, ring + hx.svg));
}

// ---------------------------------------------------------------- 10A: LEAP
const SETZ = 1.15, SETP = [540, 467];   // the set a little nearer than the plan: its ice edge comes down to Faxi's hooves (1540)
function leap(t, x) {
  const [l0, l1] = x.cues.leap ?? [26.6, 27.6], u = (t - l0) / (l1 - l0), v = FX.SPEED * 104, tA = l0 + 0.26 * (l1 - l0), tB = l0 + 0.72 * (l1 - l0), e0 = 402, e1 = 30;
  const edge = t < tA ? e0 + v * (tA - t) : t < tB ? lerp(e0, e1, (t - tA) / (tB - tA)) : e1 - v * (t - tB), gap = SETP[0] + (edge - SETP[0]) / SETZ + V.LEAP.at.gap.w / 2;
  const S = RIDE.ride("LEAP", t - x.t0, { gapShift: gap - V.LEAP.at.gap.x, takeoff: clamp((t - tA) / 0.6), land: clamp((t - tB) / 0.6) }), air = u > 0 && u < 1;
  const hx = FX.faxi(air ? "leap" : "whole", { x: 584, y: 1038, k: 104, t, u: clamp(u), rein: null }), g = hx.at.g, d = hx.at.d, tilt = hx.at.tilt ?? 0, fly = air ? Math.sin(Math.PI * clamp((u - 0.2) / 0.55)) : 0;
  const HO = { body: deaconBody, t, bounce: 0, gust: 0.75 + 0.25 * fly, g: { x: g.x, y: g.y - 7 * fly, k: 104 }, d: { x: d.x, y: d.y, k: 110 }, lean: tilt * 0.6, leanD: tilt * 0.6 }, pr = hug("ride", HO).at, ch = pr.handN.grip;
  // his hands have closed over hers again: they lie on his chest through the whole jump
  const H = hug("ride", { ...HO, near: { target: [ch[0] + 2, ch[1] - 2], by: "grip", pose: "grip", ang: -14 + tilt * 0.6, bend: 1, elbow: [pr.dElbow[0] - 14, pr.dElbow[1] - 11], holding: false }, far: { target: [ch[0] + 46, ch[1] - 2], by: "grip", pose: "grip", ang: -10, bend: 1, l: [0.36, 0.4], holding: false } }); hisOverHers(H);
  const G = her({ at: { headAt: H.headG } }, { yaw: 86, t, expr: exprKeys(t, [[0, "fear"], [26.86, "horror", 0.2]]), look: [0.6, 0.7 * (1 - fly)], past: (s) => { const q = clamp((s - l0) / (l1 - l0)), A = FX.leapArc(q); return { x: g.x, y: 800 + A.dy * 104, roll: A.tilt * 0.6, yaw: 86 }; } });
  const D = deaconHead({ ...H.headD, state: "bridegroom", expr: "tender", hat: 0, wind: 1, t, seed: 5 });
  const z = slow(t, x.t0, x.f1, 1.14, 1.23), foc = [500, 1120], st = (s) => `<g transform="${DP.push(SETZ, SETP)}">${s}</g>`;
  return cam(z, foc, st(S.back + S.mid) + hx.back + stack(H, { g: G, d: D }) + hx.front + st(S.front + S.over));
}

// ---------------------------------------------------------------- 10B: GRIP
function grip(t, x) {
  const [f0, f1b] = x.cues.freeze ?? [28.1, 28.7], a = V.GRIP.at.hands, t0 = x.f0, press = settle(t, t0 + 0.02, 0.2, 0.25), frost = clamp((t - f0) / (f1b - f0)), S = RIDE.ride("GRIP", t - t0, { frost }), k = 400, dy = 9 * Math.sin(TAU * t / FX.STRIDE) * (1 - 0.7 * frost);
  const twitch = Math.max(0, 1 - Math.abs(t - 28.5) / 0.09), y = a.y + dy, c = a.x;
  // his wet coat fills the picture: folds, a row of buttons gone but one
  const cloth = DH.form([[-90, -90], [1170, -90], [1170, 2010], [-90, 2010]], M.black, { k: 420, w: 6, shade: M.blackD, so: 0.5, inside: [[-40, 80, 0], [150, 40, 1], [330, 90, 0], [760, 60, 1], [960, 100, 0]].map(([X, b, i]) => `<path d="${DH.path([[X, -90], [X + b, 500], [X + b * 0.3 + 60, 1000], [X + 30, 1500], [X + b, 2010], [X + b + 70, 2010], [X + 120, 1500], [X + b + 120, 980], [X + b + 50, 480], [X + 60, -90]])}" fill="${i ? M.blackL : M.blackD}" opacity="${i ? 0.55 : 0.9}"/>`).join("") + DH.line([[560, -90], [580, 500], [566, 1200], [590, 2010]], 12) + DH.zig([[-90, 250], [300, 300], [700, 290], [1170, 230]], 12, 20, 11, M.knit) + `<path d="${DH.path([[-90, 250], [300, 300], [700, 290], [1170, 230]], false)}" fill="none"/>` });
  const arm = (S0, W, sleeve, bend, w = 1) => DH.arm(S0, W, { k: k * 1.28, sleeve, bend, l: [0.5, 0.5], w });
  const hers = arm([c - 1.75 * k, y + 0.85 * k], [c - 0.78 * k, y + 0.24 * k], "coat", 1).svg + arm([c + 1.75 * k, y + 0.9 * k], [c + 0.78 * k, y + 0.28 * k], "wool", -1).svg;
  const up = (1 - press) * 0.07 * k, his = arm([c - 2.05 * k, y + 0.1 * k - up], [c - 0.96 * k, y + 0.3 * k - up], "black", -1, 1.55).svg + arm([c + 2.05 * k, y + 0.16 * k - up], [c + 0.96 * k, y + 0.35 * k - up], "black", 1, 1.55).svg;
  return cam(slow(t, x.f0, x.f1, 1, 1.05), [a.x, a.y], S.back + S.mid + cloth + hers + gripHands({ x: c, y, k, u: 1, press: up / k, t, twitch }) + his + S.front + S.over);
}

// ---------------------------------------------------------------- 10C: WINDOW
function ridersShadow(t, k) {
  const h = FX.faxi("whole", { x: 0, y: 0, k, t, flat: E.ink, rein: null }), g = h.at.g, d = h.at.d, fl = 0.12 * Math.sin(TAU * t / FX.STRIDE), P = (o, L) => `<path d="${DH.path(L.map(([a, b, c]) => [o.x + a * k, o.y + b * k, c]))}" fill="${E.ink}"/>`;
  return `<g transform="translate(${f1(0.1 * k)},${f1(-1.1 * k)})">${h.svg}` + P(d, [[-0.1, -0.52], [0.2, -0.46], [0.32, -0.2], [0.44, 0.06], [0.33, 0.2], [0.26, 0.46], [0.04, 0.5], [0.06, 0.72], [0.3, 0.9], [0.4, 1.5], [1.05, 2.05], [1.02, 2.3], [0.42, 2.2], [0.5, 2.9], [-0.9, 3.5], [-2.0, 3.9 - fl, 1], [-2.6, 3.6 - fl * 2, 1], [-1.2, 2.7], [-0.84, 1.8], [-0.74, 1.1], [-0.28, 0.72], [-0.24, 0.4], [-0.74, 0.3 + fl], [-0.36, 0.12], [-0.8, -0.1 + fl], [-0.38, -0.24]])
    + P(g, [[-0.1, -0.5], [0.24, -0.42], [0.38, 0], [0.24, 0.44], [0.2, 0.7], [0.7, 1.3], [1.3, 1.36], [1.3, 1.62], [0.5, 1.7], [0.4, 2.4], [-0.9, 3.2], [-1.6, 3.1 + fl], [-2.5, 2.5 + fl * 2], [-2.0, 1.9], [-2.4, 1.2 - fl * 2], [-1.6, 1.0], [-0.7, 0.72], [-0.3, 0.46], [-1.3, 0.5 + fl, 1], [-1.9, 0.4 + fl * 2, 1], [-1.0, 0.24], [-1.8, 0.0 + fl, 1], [-0.9, 0.0], [-0.4, -0.2]]) + `</g>`;
}
function windowShot(t, x) {
  const a = V.WINDOW.at, [w0, w1] = x.cues.windowPass ?? [29.2, 30.3], ru = clamp((t - w0) / (w1 - w0)), sx = lerp(-760, 1840, ru), passing = Math.exp(-(((sx - 560) / 420) ** 2)), on = t > w0;
  const S = RIDE.ride("WINDOW", t - x.f0, { riders: ru, shadow: ridersShadow(t, 140), lampBody: false, lamp: 1 - 0.35 * passing });
  const lx = on ? clamp((sx - 560) / 620, -1, 1) : -0.1, lag = on ? clamp((lerp(-760, 1840, clamp((t - 0.13 - w0) / (w1 - w0))) - 560) / 620, -1, 1) : -0.1, girl = { ...a.s, x: 432, y: 930 }, ring = [a.lamp.x - 26, a.lamp.y - 116];
  const b = sisterBody("windowBust", { ...girl, t, handL: [ring[0] + 8, ring[1] + 2], handR: [ring[0] - 26, ring[1] + 22], angL: -24, angR: -14, sh: 0.35 * clamp((t - 29.5) * 3) });
  const h = sisterHead({ ...b.at.headAt, yaw: 30 * lag, pitch: 3, look: [lx, 0.1], t, seed: 5, expr: exprKeys(t, [[0, "calm"], [w0 + 0.1, "stare", 0.2], [29.85, { name: "stare", mo: 0.05, mw: 0.62, open: 1.3 }, 0.25]]), blink: t < w0 ? blinkAt(t, 3) : 0 });
  const L = PR.lamp(ring[0], ring[1], 104, { t, level: 1 - 0.35 * passing, swing: 0.5 * passing * Math.sin(t * 9) + 0.1 * Math.sin(t * 2) });
  const id = DR.uid("wg"), w = a.window, glass = `<clipPath id="${id}"><rect x="${w.x - w.w / 2}" y="${w.y - w.h / 2}" width="${w.w}" height="${w.h}"/></clipPath><g clip-path="url(#${id})">${h.back + b.back + b.front + h.front + L + b.hands}</g>`;
  return cam(slow(t, x.f0, x.f1, 1.2, 1.27), [548, 985], S.back + S.mid + glass + S.front + S.over);
}

const SHOTS = { 1: side, 2: front, 3: saddle, 4: pair, 5: under, 6: herface, 7: neck, 8: smile, 25: last };
export function draw(shot, t, x) {
  if (shot === 9) return x.framing === "B" ? side(t, x) : far(t, x);
  if (shot === 10) return x.framing === "B" ? grip(t, x) : x.framing === "C" ? windowShot(t, x) : leap(t, x);
  const f = SHOTS[shot]; if (!f) throw new Error(`scene-ride: shot ${shot} is not mine (1-10, 25)`); return f(t, x);
}
