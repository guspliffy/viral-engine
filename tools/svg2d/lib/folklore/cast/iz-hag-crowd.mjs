// Izanami: THE OTHER SIX HAGS, as crowds. Cheap versions of iz-hag.mjs (lod 1), 3 sizes, 3 tones, seeded differences. A1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { crowd } from "./folklore/cast/iz-hag-crowd.mjs";     const c = crowd(kind, st); draw c.back, (figures in the middle), c.front.   -> { back, front, at: [{ head, eyeL, eyeR, k, foot }] } in list order
//   st = { t, seed: 1, light, list: [[x, y, k], ...], ... } screen px; every list has a default that fits its view
//   "sleepers"  list = HEAD CENTRES (IP.VIEWS.SNIFF.wide.sleepers); asleep on their feet or hanging from the roof like bats, slow breath. { hang: [indices], twitch: index of the one whose hand opens and shuts (default 3), wake: 0..1 }
//   "eyes"      only eyes and teeth in the dark. { open: [t0, t1, ...] a time per hag, it opens in 3 f } or { open: 0..1 }, list = [[x, y, k]], default 9 pairs for SCREAM 11B, the last one big and near
//   "rim"       crouching in a ring at the edge of a light pool { x, y, r }; near: 0..1 moves them in by a hand; count: 8. The side toward us stays open. Those behind the pool are in back, the two nearest (dark) in front.
//   "pour"      crawling at us down a tunnel on floor, walls, ceiling. { vanish: [540, 760], speed: 1, u0: 0 }: one loop = 1.6 s, the nearest leave the frame
//   "pile"      falling on the grapes at { x, y }; u: 0..1 = how far they have fallen in; k: 340
//   "bow"       two rows falling on their faces. { list = floor points, down: 0..1 or a list of 0..1 per hag }; those left of x 540 face right
// Cost at the defaults: sleepers, bow, pile, pour, rim: 170, 135, 175, 240, 250 KB. eyes 1 KB a pair.
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
import { VIEWS } from "../../legend-iz-plan.mjs";
import { hag, hagHead } from "./iz-hag.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = IZ, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const SKINS = ["hskin", "hskinS", "hskinD", "hskinL", "hhair", "hhairD", "hhairL", "rag", "ragD", "straw", "strawD", "strawLit"];
// draw with another tone: 0 as she is, 1 colder and darker, 2 brown and pale; dark 0..1 sinks it into the rock
function toned(i, dark, f) { const old = {}, to = [null, M.rockD, M.warmRock][i % 3], q = [0, .26, .2][i % 3]; for (const c of SKINS) { old[c] = M[c]; let v = to ? mix(M[c], to, q) : M[c]; if (dark) v = mix(v, M.rockDD, dark); M[c] = v; } try { return f(); } finally { Object.assign(M, old); } }
const who = (i, seed) => { const h = (c) => hash(seed * 9.1 + i * 13.7 + c); return { h, seed: seed * 10 + i, bald: 0, jawAdd: i % 4 === 2 ? .34 : 0, roll: (h(1) - .5) * 26, hair: .6 + .6 * h(2) }; };
const join = (f) => `<g>${f.back}${f.front}${f.hands}</g>`, info = (f) => ({ head: f.at.head, eyeL: f.at.eyeL, eyeR: f.at.eyeR, k: f.at.head.k, foot: f.at.foot });

export function crowd(kind, st = {}) {
  const t = st.t ?? 0, seed = st.seed ?? 1, light = st.light ?? { kind: "blue" }; let back = "", front = ""; const at = [];
  if (kind === "sleepers") {
    const list = st.list ?? VIEWS.SNIFF.wide.sleepers, hang = st.hang ?? [1, 4], tw = st.twitch ?? 3;
    list.map((p, i) => [p, i]).sort((a, b) => a[0][2] - b[0][2]).forEach(([[x, y, k], i]) => { const w = who(i, seed), up = hang.includes(i), flip = x < 540, br = .5 + .5 * Math.sin(t * 1.5 + i * 1.9), op = i === tw ? .5 + .5 * Math.sin(t * 1.9) : 0, off = up ? [.42, 2.72] : [.42, 2.72], s = flip ? -1 : 1;
      const o = { k, t, seed: w.seed, lod: 1, light, flip, breath: br, head: { expr: "sleep", jaw: .05 + w.jawAdd + .03 * br, bald: w.bald, hair: w.hair, roll: (up ? 180 : 0) + (-14 * s + w.roll) * (up ? -1 : 1), ...(st.wake ? { shut: 1 - st.wake, eyes: st.wake } : {}) }, surface: up ? 180 : 0, ...(i === tw ? { armR: { to: [x + s * .4 * k, y + 1.7 * k], hand: "grab", close: op, ang: 95, bend: -s, size: .8 } } : {}) };
      o.x = up ? x - off[0] * k * s : x + off[0] * k * s; o.y = up ? y - off[1] * k : y + off[1] * k; const f = toned(i, clamp(.34 - k / 700, 0, .3), () => hag("STAND", o)); back += join(f); at[i] = info(f); });
  } else if (kind === "eyes") {
    const list = st.list ?? [[150, 620, 150], [390, 560, 120], [650, 590, 130], [920, 640, 150], [260, 860, 190], [540, 800, 160], [820, 890, 200], [170, 1180, 250], [700, 1130, 430]], g = uid("ce");
    back += `<radialGradient id="${g}"><stop offset="0" stop-color="${E.hagGlow}" stop-opacity=".7"/><stop offset=".5" stop-color="${E.hagGlow}" stop-opacity=".2"/><stop offset="1" stop-color="${E.hagGlow}" stop-opacity="0"/></radialGradient>`;
    list.forEach(([x, y, k], i) => { const w = who(i, seed), u = Array.isArray(st.open) ? sm(0, .1, t - (st.open[i] ?? 9e9)) : st.open ?? 1; at.push({ head: { x, y, k }, k }); if (u <= 0) return; const a = (w.h(3) - .5) * 24, tw = 10 + (i % 3) * 2, wd = .2 + .06 * w.h(4), j = .1 + .1 * w.h(5) + (w.jawAdd ? .12 : 0), dt = (Math.floor(t * 2.3 + w.h(6) * 5) % 3 - 1) * .008;
      let e = ""; for (const sd of [-1, 1]) { const ex = sd * .125 * k, ey = (sd > 0 ? .02 : 0) * k, r = .024 * k; e += `<ellipse cx="${R1(ex)}" cy="${R1(ey)}" rx="${R1(.11 * k)}" ry="${R1(.09 * k * u)}" fill="url(#${g})"/><path d="M${R1(ex - sd * r * 2.2)},${R1(ey + r * .9)}Q${R1(ex - sd * r)},${R1(ey - r * 1.1 * u)} ${R1(ex + sd * r * 2.3)},${R1(ey - r * 1.6 * u)}Q${R1(ex + sd * r)},${R1(ey + r * 1.5 * u)} ${R1(ex - sd * r * 2.2)},${R1(ey + r * .9)}Z" fill="${E.hagEye}"/><circle cx="${R1(ex + dt * k)}" cy="${R1(ey - r * .1)}" r="${R1(r * .42)}" fill="${E.ink}"/>`; }
      const mu = sm(.35, 1, u), T = (q, s) => [q * wd * k, (.25 - .12 * q * q) * k + s * j * k * (1 - Math.pow(Math.abs(q), 2.4)) * mu]; let te = ""; for (let n = 0; n < tw; n++) { const q = (n + .5) / tw * 2 - 1, d = .92 / tw; for (const s of [0, 1]) { const A = T(q - d, s), B = T(q + d, s), g2 = j * k * (1 - Math.pow(Math.abs(q), 2.4)) * mu * (.45 + .45 * w.h(n + s * 20)), m = [(A[0] + B[0]) / 2 + (w.h(n + 40) - .5) * .02 * k, (A[1] + B[1]) / 2 + (s ? -g2 : g2)]; te += `M${R1(A[0])},${R1(A[1])}L${R1(m[0])},${R1(m[1])}L${R1(B[0])},${R1(B[1])}Z`; } }
      const o = `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(a)})">${e}${mu > 0 ? `<path d="${te}" fill="${mix(M.tooth, E.hagGlow, .3)}" opacity="${R1(mu)}"/>` : ""}</g>`; if (k > 300) front += o; else back += o; });
  } else if (kind === "rim") {
    const { x = 540, y = 1000, r = 330 } = st, N = st.count ?? 8, near = clamp(st.near ?? 0), all = [];
    for (let i = 0; i < N; i++) { const an = 148 + (i + .4 * (hash(seed + i) - .5)) / Math.max(1, N - 1) * 244, c = Math.cos(an * Math.PI / 180), s = Math.sin(an * Math.PI / 180), k = lerp(80, 128, (s + 1) / 2) * (st.scale ?? 1) * [1, .84, 1.14][i % 3], rr = r * (1.22 - .16 * near); all.push({ i, k, px: x + c * rr * 1.12, py: y + s * rr * .78 + k * .75, s, c }); }
    all.sort((a, b) => a.py - b.py).forEach((q) => { const w = who(q.i, seed), be = q.s > .35, f = toned(q.i, be ? .8 : .66, () => hag("CROUCH", { x: q.px, y: q.py, k: q.k, view: be || Math.abs(q.c) > .55 ? "side" : "front", flip: q.c < 0, t: t + w.h(7) * 5, seed: w.seed, lod: 1, light: { kind: "flame", from: [x, y], a: .8 }, head: { expr: ["held", "hungry", "grin"][q.i % 3], bald: w.bald, hair: w.hair, look: [-Math.sign(q.c) * .7 * Math.min(1, Math.abs(q.c) * 2), -q.s * .8], ...(w.jawAdd ? { jaw: .5 } : {}) } })); const a = info(f), g = uid("re");      // at phone size one must see EYES: big yellow points over the dark bodies
      const ey = `<radialGradient id="${g}"><stop offset="0" stop-color="${E.hagEye}" stop-opacity=".85"/><stop offset=".45" stop-color="${E.hagGlow}" stop-opacity=".35"/><stop offset="1" stop-color="${E.hagGlow}" stop-opacity="0"/></radialGradient>` + [a.eyeL, a.eyeR].filter((p, i, l) => p && (!i || Math.hypot(p[0] - l[0][0], p[1] - l[0][1]) > .06 * q.k)).map((p) => `<circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(.2 * q.k)}" fill="url(#${g})"/><circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(.05 * q.k)}" fill="${E.hagEye}"/>`).join("");
      if (be) front += join(f) + ey; else back += join(f) + ey; at[q.i] = a; });
  } else if (kind === "pour") {
    const [vx, vy] = st.vanish ?? [540, 760], N = st.count ?? 7, all = []; const SURF = [[0, 1], [90, 0], [-90, 0], [180, -1], [0, 1], [90, 0], [-90, 0]];
    for (let i = 0; i < N; i++) { const u = ((t * (st.speed ?? 1) / 1.6 + i / N + (st.u0 ?? 0)) % 1 + 1) % 1, z = Math.pow(u, 2.1), sf = SURF[i % 7][0], j = (hash(seed + i * 3) - .5) * 1.1; all.push({ i, u, z, sf, j }); }
    all.sort((a, b) => a.z - b.z).forEach(({ i, u, z, sf, j }) => { const w = who(i, seed), k = lerp(26, 330, z), R = lerp(70, 760, z), a = sf * Math.PI / 180, dn = [-Math.sin(a), Math.cos(a)], al = [Math.cos(a), Math.sin(a)], x = vx + dn[0] * R * .74 + al[0] * R * j * .75, y = vy + dn[1] * R * (sf === 180 ? .8 : 1.12) + al[1] * R * j * .75, op = Math.min(1, u * 9);
      const f = toned(i, .5 * (1 - z), () => hag("CRAWL", { x, y, k, view: "front", surface: sf, flip: i % 2 === 1, t: t + w.h(4), seed: w.seed, lod: 1, light, head: { expr: i % 3 ? "hungry" : "gape", jaw: i % 3 ? .5 : .75, bald: w.bald, hair: w.hair * .8, look: [clamp((vx - x) / 300, -1, 1), .4] } })); const g = op < 1 ? `<g opacity="${R1(op)}">${join(f)}</g>` : join(f); if (u > .8) front += g; else back += g; at[i] = info(f); });
  } else if (kind === "pile") {
    const x = st.x ?? 600, y = st.y ?? 1280, u = clamp(st.u ?? 1), k = st.k ?? 340, L = st.list ?? VIEWS.GRAPES.others; L.forEach(([hx, hy, hk], i) => { const w = who(i, seed), d = sm(i * .13, .55 + i * .13, u), s = hx < x ? -1 : 1, e = 1 - d, px = hx + s * e * 520, py = hy - e * 380, kk = hk * k / 340, bob = Math.sin(t * 13 + i * 2) * .012 * kk * d, f = toned(i + 1, .12, () => hag(i % 2 ? "GRAB" : "LOOM", { x: px + s * bob, y: py + bob, k: kk, flip: s < 0, t: t + i, seed: w.seed, lod: 1, light, knee: false, head: { strands: 9, expr: d > .7 ? "chew" : "hungry", jaw: d > .7 ? .42 : .6, bald: w.bald, yaw: s * -42, roll: s * -16, look: [-s * .8, clamp((y - hy) / 400, -1, 1)] }, armR: { to: [lerp(px - s * kk, x + s * 70 + (i - 1.5) * 26, d), lerp(py + kk * .4, y + (i - 1.5) * 34, d)], hand: "grab", close: .6 * d, bend: -s * -1 } })); if (i < 2) back += join(f); else front += join(f); at.push(info(f)); });
  } else if (kind === "bow") {
    const list = st.list ?? VIEWS.DOWN.bow; list.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[x, y, k], i]) => { const w = who(i, seed), dn = Array.isArray(st.down) ? st.down[i] ?? 1 : st.down ?? 1, f = toned(i, .1, () => hag("BOW", { x, y, k, flip: x < 540, down: dn, t: t + i, seed: w.seed, lod: 1, light, head: { bald: w.bald, hair: .5 * w.hair, expr: "sleep", ...(dn < .5 ? { shut: 0, eyes: 1 } : {}) } })); if (y > 1400) front += join(f); else back += join(f); at[i] = info(f); });
  } else throw new Error(`crowd: no kind "${kind}"`);
  return { back, front, at };
}
