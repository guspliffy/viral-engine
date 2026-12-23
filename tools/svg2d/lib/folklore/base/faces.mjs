// Movement base: FACES THAT ACT. fear | cry | scream | lie | relief, each with its own timing, tested from the front and the side.
//   faceAt(person, name, t, on = 1) -> { expr, look, blink, tears, beat }      t = seconds since it began, on 0..1 = how far the calm face has turned into it. Give it to st.face (or o.face of a move: { act: "cry" }).
//   person.faces = { B0, E (the film head's own expressions), calm, fear: [A, B], ... }: A is the face, B its strongest moment; beat (0..1) goes between them
//   tears(st, cam, at, amount) = two streams that run from the eyes over the cheeks
import { lerp, clamp, smooth } from "../../kit/skeleton.mjs";
import { curve, brush } from "../cast/dul-heads.mjs";
import { mixc, f1, lineW } from "./limbs.mjs";
const hump = (u) => Math.sin(Math.PI * clamp(u)), wob = (t, a, b) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.3) * 0.4, blinkIn = (t, p, at, l = 0.2) => hump((((t - at) % p) + p) % p / l);
// darting eyes: they jump, rest, jump
const dart = (t, L) => { const n = L.length, x = t * 1.5, i = Math.floor(x), a = L[((i - 1) % n + n) % n], b = L[(i % n + n) % n], u = smooth((x - i) / 0.14); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
const ACT = {
  fear: (t) => ({ beat: 0.5 + 0.35 * wob(t, 3.1, 7.3), look: dart(t, [[0, 0], [0.75, 0.1], [0.7, -0.1], [-0.6, 0], [0.1, 0.1]]), blink: blinkIn(t, 2.9, 1.7, 0.14) }),
  cry: (t) => { const c = ((t % 1.7) + 1.7) % 1.7, sob = smooth(c / 0.25) * (1 - smooth((c - 0.55) / 0.75)); return { beat: sob, look: [0.15, 0.55], blink: Math.max(0.94 * sob, blinkIn(t, 1.7, 1.45, 0.2)), tears: clamp((t - 0.2) / 1.8) }; },
  scream: (t) => ({ beat: 0.72 + 0.28 * Math.sin(t * 38) * 0.4 + 0.2 * smooth(t / 0.4), look: [0, 0], blink: 0 }),
  lie: (t) => { const c = ((t % 3.6) + 3.6) % 3.6, away = smooth((c - 0.7) / 0.16) * (1 - smooth((c - 2.0) / 0.2)); return { beat: smooth((c - 2.1) / 0.5) * (1 - smooth((c - 3.2) / 0.3)), look: [0.85 * away, 0.35 * away], blink: Math.max(blinkIn(t, 3.6, 0.55, 0.16), blinkIn(t, 3.6, 2.02, 0.15), blinkIn(t, 3.6, 2.26, 0.15)) }; },
  happy: (t) => ({ beat: smooth((t - 0.5) / 0.4) * (0.75 + 0.25 * Math.sin(t * 7)), look: [0, 0], blink: 0 }),
  relief: (t) => ({ beat: smooth((t - 0.9) / 1.3), look: [0, 0.1], blink: (1 - smooth((t - 1.25) / 0.45)) * smooth(t / 0.35) }),
};
const full = (F, e) => ({ ...F.B0, ...(typeof e === "string" ? F.E[e] : { ...(e.name ? F.E[e.name] : {}), ...e }), name: undefined });
export function faceAt(P, name, t, on = 1) {
  const F = P.faces, q = ACT[name](t), [a, b] = F[name].map((e) => full(F, e)), c = full(F, F.calm), o = {}, u = clamp(on), v = clamp(q.beat);
  for (const k in F.B0) o[k] = lerp(c[k], lerp(a[k], b[k], v), u);
  return { expr: o, look: q.look.map((x) => x * u), blink: q.blink * smooth(u * 1.6), tears: (q.tears ?? 0) * u, beat: q.beat };
}
export function tears(st, cam, h, amount) {   // h = the head: x, y, k, yaw, roll and its eyes
  if (amount < 0.03) return ""; const { k } = h, s = h.yaw < 0 ? -1 : 1, a = Math.abs(h.yaw), r = h.roll * Math.PI / 180, cr = Math.cos(r), sr = Math.sin(r), t = st.t ?? 0, lw = lineW(k); let out = "";
  const P = ([x, y]) => [h.x + (x * cr - y * sr) * k, h.y + (x * sr + y * cr) * k], inv = ([x, y]) => { const dx = (x - h.x) / k, dy = (y - h.y) / k; return [dx * cr + dy * sr, -dx * sr + dy * cr]; };
  for (const near of [1, 0]) {
    if (a > (near ? 100 : 42)) continue; const e = inv((s > 0) === !!near ? h.at.eyeL : h.at.eyeR), d = near ? lerp(-0.035, -0.075, clamp((a - 30) / 50)) : lerp(0.035, -0.02, clamp(a / 35)), L = 0.27 * smooth(amount * 1.1) * (near ? 1 : lerp(1, 0.42, clamp((a - 12) / 20)) * (1 - 0.8 * clamp((a - 36) / 6))), fall = clamp(s * Math.sin(r), -0.5, 0.5), n = 7, C = [], w = [];
    // they run down in the room, not along a bowed head
    for (let i = 0; i <= n; i++) { const u = i / n; C.push([e[0] + s * (d * Math.sin(u * 1.7) + 0.006 * Math.sin(u * 9 + near) + 0.7 * fall * L * u), e[1] + 0.04 + L * u]); }
    const drops = [0, 0.5].map((q) => (t * 0.62 + q + near * 0.23) % 1); for (let i = 0; i <= n; i++) { const u = i / n; w.push((0.017 + 0.016 * Math.max(...drops.map((q) => Math.exp(-(((u - q) / 0.13) ** 2)))) + (i === n ? 0.012 : 0)) * k); }
    const pts = C.map(P), tip = pts[n]; out += brush(pts, w.map((v) => v + lw * 0.55), "#5f7fa6", 0.9) + `<circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${f1(0.019 * k + lw * 0.27)}" fill="#5f7fa6"/>` + brush(pts, w, "#cfeaf6", 1) + `<circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${f1(0.019 * k)}" fill="#cfeaf6"/>` + brush(pts.map((p) => [p[0] - 0.004 * k, p[1]]), w.map((v) => v * 0.3), "#ffffff", 0.9);
  }
  return out;
}
void curve; void mixc;
