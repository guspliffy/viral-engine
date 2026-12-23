// After you (Betobeto-san): THE THING IN THE ICE (A1, 23 Dec 2026). Truth: ref/crop-head.jpg, crop-body.jpg, crop-back.jpg, crop-almost.jpg, key-I1-v2.jpg + DESIGN.md. Painted with bt-ice.mjs.
// ============================== USAGE ==============================
//   import { thing, heap, stickClaw, stepClaw, palmWall, swing } from "./folklore/cast/bt-thing.mjs";   per frame: BT.resetIds(); BT.mood(...) first. Screen px, 1080x1920. Pure functions of their numbers.
//   const T = thing(pose, st) -> { back, front, claws, at }   draw: set, T.back, the people, T.front, props, T.claws (over people and props). Defaults for x, y, k, yaw come from BP.VIEWS; st overrides them.
// EVERY pose: x, y (centre of its head), k (px per hh), t (s; the neck swings with it), hits: [t, ...] (its own steps and stops, same clock as t: each swings the neck again and throws snow off it),
//   swing 1, shed 1 (amount of both), show 0..1 (0 nothing; .3-.6 = you can't see it: snow caps, icicles, claw tips, broken lines; .6-1 the rest lands in flakes; 1 full), gust 0..1 (streams off to the right, 1 = gone),
//   lit 0..1 + lamp [x, y] (amber through the ice, from that point; it stays black in the holes). Heads also: yaw, roll, eyes 0..1 + look [-1..1, -1..1] (the OLD WOMAN rolls her eyes up; eyesMan, eyesGirl), crack 0..1, talk 0..1 (only the flakes
//   in the hole tremble, never a lip), breathFrom [x, y] (Mio's mouth: her breath is drawn into the hole), inhale 0 = off.
//   "hook"      HOOK, key I1. + open 0..1 (the big claw from the left: 0 curled round her cheek = FRAME 0, 1 spread wide round her head), near px (closer to her: head and claw), tipX 455 (where its tips end; her face begins at 480), tipY 0 (whole claw up / down). Its arm comes over from behind the masks (T.back) and once more over the set (T.claws); the second, smaller hand waits still at the right edge. Moves: 1: open 0 -> 1 in 0.4-1.3 s. 3: gust 0 -> 1 in 0.35 s, then show 0 -> .5 (caps, claws), -> 1, near: 40.
//   "ear"       EARF. + lean 0..1 (from outside the frame to behind her ear)          "masks"  MASKS. + down 0..1 (comes down from above). Shot 5c: lit 0, eyes 0 -> 1 on "home"; shot 7: lit .9, lamp = BP lantern, talk.
//   "rise"      RISE. + lift 0..1 (the arm takes the lantern from the snow to over the eaves; the light goes up through legs, chest, neck by itself). Hang the lantern's stick at at.lamp (the fist); at.lampFor = the lantern's middle that lights it. Fist in T.claws.
//   "walkAway"  from behind. view "LONG" (default) | "FRONTH", side 1 | -1 (head hangs right | left of the body), phase (0..1 = two steps, leave out = stands), ground (y of the snow), lampAt [x, y] (fist that carries the lantern), k 60-250. at.lamp, at.feet, at.hollow.
//   "far"       CORNER. x, y = THE LIGHT, k 34 (hh of the shape), side -1 | 1, a 0..1, phase.
//   "cape"      GRAB. grips [[x, y], [x, y]] (her mittens; default BP hands), drain 0..1 (the ice leaves the straw from the grips on). at.grips.
//   "break"     BREAK. u 0..1 (turns round, over her right side: 0 back, 1 over us; give it 0.4 s; a gust of flakes, splinters and streaks goes round it, the figure dark inside it: the change at u .34), crack 0..1, fall 0..1 (1.15 s long: man, woman, girl, skull, neck, body; the heap comes to rest in T.front). After fall 1 draw heap() alone, same place, no pop.
//   heapRim({ x, y, w, u, lit, lamp }) -> svg   the low front edge of the heap, over the shins of the man who stands in it; "break" takes noHeap: 1 when the caller draws heap() himself (behind the man).
//   heap(o) -> svg   x, y (ground), w, u 0..1 (comes together; 1), t (steam), steam 1 | 0, lit + lamp.
//   stickClaw(o) -> { under, frost, claws, at }   STICK: u 0..1 (comes in from the right to .22, then lobe after lobe round the wood), frost 0..1 (runs along the stick to x = frostTo), x, y (the grip), k, lit. Draw: under, the stick, frost, her mitten, claws.
//   stepClaw(o) -> { claws, at }   STEP: x, y = where the middle tip is (keep it 25 px behind her heel, 4 f late), open, k, t.
//   palmWall(o) -> { back, at }   PALM, fills the frame: slap 0..1 (hand comes out of the dark, >= .6 it is flat on the ice, cracks run), slide 0..1, light 0..1 (the lantern goes past behind: .5 full, 0 and 1 dark).
//   SIZES: hook 220 KB, masks 165, ear 165, rise 280, walkAway 165-190, cape 95, break 310 (nobody else is in that shot), stickClaw 50, palmWall 70. Proof + gate board: bt-thing-proof.mjs.
// IN THE ICE, for a second look: red mitten (arm), sandal (leg), leaf (temple, chest), hair (crown, chest), comb (hip), lost faces (temple, jaw, crown, chest, hand).
import * as BT from "../../legend-bt-look.mjs";
import * as BP from "../../legend-bt-plan.mjs";
import { facets, iceTube, shell, icicles, rowOfIcicles, snowCap, hole, inhale, mask, claw, arm, straw, strands, burst, landed, item, shard, chip, inkOf, clipTo, lineW, poly, frame, h2, lerp, clamp, ease, num, D, TAU } from "./bt-ice.mjs";
import { path, sample } from "./kun-hands.mjs";
import { cheekClaw } from "./bt-mice-claw.mjs";
import { logArm, logHead, logLeg } from "../../limbs.mjs";
const { M, E, mix } = BT;
const pth = (d, f, op = 1) => d ? `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>` : "";
const strk = (d, c, w, op = 1) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${num(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>` : "";
const mid2 = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- layers: f = the whole thing, a = what is left of it when you can't see it (snow caps, icicles, claw tips, broken edges)
function layer() { const L = { f: "", a: "", H: [] }; L.hull = (...P) => { for (const p of P) if (p) L.H.push(p); }; L.ice = (svg, P, k, sd = 1) => { L.f += svg; L.hull(P); if (P) L.a += broken(P, k, sd); }; L.both = (svg) => { L.f += svg; L.a += svg; }; return L; }
function broken(P, k, sd) { let d = ""; const N = P.length; for (let i = 0; i < N; i++) { if (h2(sd, i, 3) < 0.66) continue; const a = P[i], b = P[(i + 1) % N], u = 0.1 + 0.3 * h2(sd, i), v = u + 0.25 + 0.3 * h2(sd + 1, i); d += poly([mid2(a, b, u), mid2(a, b, v)], false); } return strk(d, M.iceLL, Math.max(1.6, 0.008 * k), 0.8); }
function show(L, st, box, sd = 0) {
  const s = clamp(st.show ?? 1), g = clamp(st.gust ?? 0); if (s <= 0 || g >= 1) return ""; const o = { box, seed: 40 + sd, cell: (st.k ?? 300) * 0.13, outline: L.H };
  if (s >= 1) return landed(L.f, 1, { ...o, gust: g });
  const a = landed(L.a, clamp(s / 0.32), o), f = s > 0.6 ? landed(L.f, (s - 0.6) / 0.4, { ...o, seed: 47 + sd }) : ""; return g > 0 ? landed(a + f, 1, { ...o, gust: g }) : a + f;
}
// a hanging lamp: slow, never still; every hit (its own step, a stop) swings it once more. lag = seconds this point hangs behind the root
export function swing(t, st = {}, lag = 0) { t -= lag; let v = 0.55 * Math.sin(t * 1.25 + (st.seed ?? 0)) + 0.25 * Math.sin(t * 0.71 + 1.3); for (const h of st.hits ?? []) { const d = t - h; if (d > 0 && d < 5) v += 1.35 * Math.exp(-1.25 * d) * Math.sin(d * 4.4) * Math.min(1, d * 6); } return v * (st.swing ?? 1); }
// snow that trickles off its edges: always a little, much after every hit
function shed(pts, st, k) {
  const q = st.shed ?? 1, t = st.t ?? 0; if (q <= 0 || !pts.length || (st.gust ?? 0) > 0) return ""; let s = "", big = "";
  const one = (p, d, i, sz) => { if (d < 0 || d > 1.1) return; const x = p[0] + (h2(i, 3) - 0.5) * 0.12 * k + 14 * d * (h2(i, 6) - 0.5), y = p[1] + 0.03 * k + 1500 * d * d * 0.5 * (0.7 + 0.4 * h2(i, 7)), r = sz * k * (0.6 + 0.9 * h2(i, 8)) * (1 - d * 0.5); const c = path([[x - r, y], [x - r * 0.2, y - r * 0.9], [x + r, y - r * 0.2], [x + r * 0.3, y + r * 0.8]]); if (sz > 0.013) big += c; else s += c; };
  for (let i = 0; i < 9; i++) one(pts[i % pts.length], ((t * 0.37 + h2(i, 1)) % 1) * 2.7, i, 0.008);
  for (const h of st.hits ?? []) for (let i = 0; i < 22 * q; i++) one(pts[(i * 5) % pts.length], t - h - 0.16 * h2(i, 2) - 0.012 * (i % 7), i + 40, i % 4 ? 0.01 : 0.024);
  return strk(big, E.ink, Math.max(2, 0.008 * k), 0.55) + pth(big + s, "#ffffff");
}

// a feather of frost: spine + barbs
function fern(x, y, ang, l, sd) { let d = ""; const F = frame(x, y, ang + 90, l), n = 9; const S = (u) => [0.1 * Math.sin(u * 2 + sd), -u]; for (let i = 0; i < n; i++) { const u = 0.08 + 0.82 * i / n, p = S(u), b = 0.3 * (1 - u * 0.75) * (0.7 + 0.5 * h2(sd, i)); for (const s of [-1, 1]) d += poly([F(...p), F(p[0] + s * b * 0.7, p[1] - b * 0.72)], false); } return d + poly([0, 0.35, 0.7, 1].map((u) => F(...S(u))), false); }
// somebody deep in the ice: only sockets, nose and mouth, half seen
function sunk(x, y, h, ang = 0, mir = 1) { const F = frame(x, y, ang, h), p = (L) => path(L.map(([a, b]) => F(a * mir, b))); const a = p([[-0.33, -0.3], [0, -0.48], [0.32, -0.32], [0.36, 0.1], [0.16, 0.46], [-0.12, 0.47], [-0.34, 0.12]]);
  return pth(a, M.iceLL, 0.35) + pth(p([[-0.27, -0.14], [-0.15, -0.2], [-0.05, -0.1], [-0.12, 0.0], [-0.24, -0.02]]) + p([[0.06, -0.1], [0.16, -0.2], [0.28, -0.13], [0.23, 0.0], [0.11, 0.0]]) + p([[-0.1, 0.24], [0, 0.18], [0.11, 0.24], [0.08, 0.36], [-0.07, 0.36]]), M.iceDD, 0.85) + strk(path([[0.02, -0.04], [0.05, 0.1], [-0.02, 0.12]].map(([u, v]) => F(u * mir, v)), false), M.iceDD, 0.05 * h, 0.6); }

// ---------- THE HEAD. hh units round its middle, typed from crop-head.jpg (seen at yaw -20: masks left, the hole right). z = depth toward the face.
const SK = {
  back: { z: -0.2, p: [[-0.02, -0.4], [0.16, -0.44], [0.34, -0.3], [0.4, -0.08], [0.37, 0.16], [0.27, 0.34], [0.08, 0.42], [-0.08, 0.3], [-0.12, -0.05], [-0.08, -0.28]] },
  slabE: { z: -0.06, s: 11, p: [[0.33, -0.44], [0.42, -0.37], [0.5, -0.25], [0.475, -0.1], [0.36, -0.105], [0.275, -0.14], [0.215, -0.22], [0.27, -0.31]] },
  slabF: { z: -0.03, s: 12, p: [[0.26, -0.16], [0.36, -0.12], [0.475, -0.11], [0.455, 0.04], [0.4, 0.085], [0.33, 0.045], [0.295, 0.075], [0.275, -0.02], [0.245, -0.07]] },
  slabG: { z: -0.02, s: 13, p: [[0.32, 0.03], [0.4, 0.07], [0.458, 0.03], [0.478, 0.13], [0.43, 0.26], [0.345, 0.28], [0.31, 0.2], [0.35, 0.13]] },
  slabH: { z: 0.0, s: 14, p: [[0.34, 0.265], [0.435, 0.245], [0.4, 0.36], [0.31, 0.47], [0.2, 0.46], [0.235, 0.375], [0.215, 0.33], [0.285, 0.3], [0.29, 0.2]] },
  crownA: { z: 0.06, s: 15, p: [[-0.33, -0.14], [-0.28, -0.3], [-0.17, -0.44], [-0.05, -0.35], [-0.06, -0.1], [-0.2, 0.0]] },
  crownC: { z: 0.0, s: 17, p: [[0.1, -0.5], [0.23, -0.5], [0.35, -0.44], [0.29, -0.3], [0.225, -0.2], [0.18, -0.29], [0.12, -0.33]] },
  crownB: { z: 0.05, s: 16, p: [[-0.18, -0.44], [-0.04, -0.51], [0.12, -0.51], [0.145, -0.34], [0.11, -0.25], [0.07, -0.32], [0.03, -0.27], [-0.05, -0.33]] },
  shardI: { z: 0.02, s: 18, p: [[0.075, -0.36], [0.17, -0.37], [0.165, -0.27], [0.125, -0.17], [0.095, -0.25]] },
  jaw: { z: 0.12, s: 19, p: [[-0.12, 0.34], [-0.05, 0.4], [0.02, 0.35], [0.07, 0.385], [0.16, 0.34], [0.2, 0.4], [0.27, 0.36], [0.33, 0.42], [0.27, 0.485], [0.18, 0.51], [0.05, 0.525], [-0.06, 0.49], [-0.13, 0.42]] },
};
export function placer(st) { // local hh -> screen, with the parallax of the turn
  const yaw = st.yaw ?? -20, mir = yaw > 15 ? -1 : 1, yy = yaw * mir, d = (yy + 20) * D, c = Math.cos(d), s = Math.sin(d), F = frame(st.x, st.y, st.roll ?? 0, st.k), sh = 0.06 * s; return Object.assign((x, y, z = 0) => F((x * c + z * s - sh) * mir, y), { mir, yy });
}
function head(L, st) {
  const k = st.k, P = placer(st), { mir } = P, t = st.t ?? 0, wm = st.lit ?? 0, from = st.lamp, lit = { warm: wm, from, reach: st.reach ?? 1.35 }, pts = (S) => S.p.map(([x, y]) => P(x, y, S.z)), rl = st.roll ?? 0, det = st.detail ?? (k > 420 ? 1 : k > 170 ? 0.6 : 0.2);
  const lost = (x, y, h, a) => { const q = P(x, y); return sunk(q[0], q[1], h * k, rl + a * mir, mir); }, things = { slabE: () => lost(0.385, -0.25, 0.23, 12), slabH: () => lost(0.335, 0.375, 0.17, 38), slabF: () => { const q = P(0.41, -0.01); return item("leaf", { x: q[0], y: q[1], ang: 30, k: k * 0.42 }); }, crownB: () => lost(0.03, -0.42, 0.13, -8) };
  const slab = (n, more = {}) => { const S = SK[n], O = chip(pts(S), { seed: S.s, k, a: 0.008, n: 2 }); return { n, outline: O, svg: facets(O, { k, seed: S.s, at: P(0, 0, S.z), ang: rl + (mir > 0 ? 60 : -60), size: k > 800 ? 0.13 : 0.2, asp: 1.25, ink: 0, gap: 0, deep: 0.45, tone: 0.02, fine: det > 0.3 ? 1 : 0, inside: det > 0.5 && things[n] ? things[n]() : "", ...lit, ...more }) }; };
  // the black inside with its ONE cold light
  const light = P(0.25, 0.055, -0.1), keep = L; if (st.only) L = layer(); L.f += hole({ outline: pts(SK.back), light, r: 0.026 * k, t, talk: st.talk, k, seed: 4, amber: wm * 0.5, lights: st.lights ?? 1, n: det > 0.5 ? 70 : 24 });
  const cap = [[-0.2, -0.36, 0.05], [-0.1, -0.44, 0.05], [0.02, -0.485, 0.04], [0.14, -0.49, 0.0], [0.27, -0.46, -0.05], [0.37, -0.38, -0.08], [0.435, -0.29, -0.1]].map((p) => P(...p)); if (mir < 0) cap.reverse();
  const ic = (n, i0, i1, o) => rowOfIcicles(pts(SK[n]).slice(i0, i1), o), inner = [...[[0.15, -0.3], [0.2, -0.24], [0.235, -0.18]].map(([x, y], i) => { const q = P(x, y, 0); return { x: q[0], y: q[1], len: k * [0.07, 0.12, 0.05][i], w: k * 0.011 }; })];
  L.both(icicles(inner, { k: k * 0.7, warm: wm, seed: 6 }));
  L.hull(...Object.values(SK).map(pts), cap);
  // the shell round it: big cut slabs, each its own plate; the big ink goes under all of them
  const W1 = ["slabG", "slabE", "slabF", "slabH"].map((n) => slab(n, n === "slabF" ? { gap: 0.12 } : {})), W2 = ["crownA", "crownC", "crownB", "shardI"].map((n) => slab(n)), thin = (s) => inkOf(s.outline, k, { w: lineW(k) * 0.62 });
  const under = ic("slabH", 2, 5, { n: 4, len: [0.09 * k, 0.24 * k], seed: 3 }), side = [[0.47, 0.13, 0.13], [0.45, 0.2, 0.2], [0.42, 0.27, 0.1]].map(([x, y, l]) => { const q = P(x, y, -0.02); return { x: q[0], y: q[1], len: l * k, w: 0.014 * k, ang: -mir * 3 }; });
  L.both(icicles([...side], { k: k * 0.8, warm: wm, seed: 8 }));
  L.ice(W1.map((s) => inkOf(s.outline, k, { w: lineW(k) * 1.8 })).join("") + W1.map((s) => s.svg + thin(s)).join(""), pts(SK.slabE), k, 3);
  L.a += broken(pts(SK.slabH), k, 5);
  const jw = slab("jaw", { gap: 0.1 }); L.both(icicles([...under, ...ic("jaw", 8, 12, { n: 6, len: [0.1 * k, 0.34 * k], seed: 9 })], { k: k * 0.9, warm: wm, seed: 10 }));
  L.ice(inkOf(jw.outline, k, { w: lineW(k) * 1.6 }) + jw.svg + thin(jw), pts(SK.jaw), k, 6);
  L.ice(W2.map((s) => inkOf(s.outline, k, { w: lineW(k) * 1.8 })).join("") + W2.map((s) => s.svg + thin(s)).join(""), pts(SK.crownB), k, 8);
  if (k > 800) L.f += strk([[0.47, -0.16, 200, 0.12], [0.33, 0.02, 160, 0.06], [0.45, 0.2, 235, 0.11], [0.3, 0.46, 250, 0.1], [0.27, -0.47, 100, 0.1], [0.02, -0.5, 80, 0.1], [-0.27, -0.27, 20, 0.11]].map(([x, y, a, l], i) => { const q = P(x, y, 0); return fern(q[0], q[1], a, l * k, i); }).join(""), M.iceLL, 0.0032 * k, 0.75);
  // hair of somebody, frozen into the crown, hangs across the black
  if (det > 0.5) { const q = P(0.115, -0.25, 0.02); L.f += item("hair", { x: q[0], y: q[1], ang: rl + 3 * mir, k: k * 0.5, len: 1.15, seed: 5 }); }
  // the frozen faces
  L = keep;
  const at = { hole: P(0.22, 0.0, -0.05), light, crown: P(0.1, -0.5), chin: P(0.08, 0.52) }, fall = st.fallOf ?? (() => ""), cr = (d) => clamp(((st.crack ?? 0) - d) / 0.7);
  const MK = [["woman", -0.035, -0.035, 0.2, 0.585, 3, -1, st.eyes ?? 0, 0.12], ["man", -0.315, 0.02, 0.3, 0.59, -9, -4, st.eyesMan ?? 0, 0], ["girl", 0.05, 0.36, 0.34, 0.365, 13, 8, st.eyesGirl ?? 0, 0.24]];
  const yy = P.yy; MK.forEach(([kind, x, y, z, h, dy, dr, ey, cd], i) => { if (st.masks && !st.masks.includes(kind)) return; const c = P(x, y, z), m = mask(kind, { x: c[0], y: c[1], k: h * k * 1.02, yaw: clamp((yy + dy) * mir, -58, 58), roll: rl + dr * mir + 0.5 * swing(t, st, 0.25 + 0.07 * i), eyes: ey, look: st.look, crack: cr(cd), warm: wm * 0.75, detail: k < 360 ? Math.min(det, 0.45) : det, tears: 1 });
    at[kind] = { c, outline: m.outline, ...m.at }; const f = fall(kind, c), svg = m.svg; L.f += f === null ? "" : f ? `<g transform="${f}">${svg}</g>` : svg; L.hull(m.outline); if (kind === "man") L.a += broken(m.outline, k, 12); });
  // snow: heavy on the crown, a little on the brow of the man's broken rim
  if (!st.only && (st.snow ?? 1)) { L.both(snowCap(cap, { k, h: 0.115 * k, over: 0.06 * k, seed: 5, warm: wm * 0.4 }));
    if (!st.fallOf && det > 0.5) { const m = [[-0.27, -0.3], [-0.215, -0.29], [-0.15, -0.25]].map(([x, y]) => P(x, y, 0.32)); if (mir < 0) m.reverse(); L.both(snowCap(m, { k: k * 0.6, h: 0.03 * k, over: 0.012 * k, seed: 8 })); } }
  if (st.inhale ?? 1) { const F0 = [[0.95, 0.12], [0.75, 0.62], [0.35, 0.95], [-0.45, 0.8], [0.9, -0.3]].map(([x, y]) => P(x, y)); at.inhale = inhale({ to: P(0.25, 0.055), from: st.breathFrom ? [st.breathFrom, st.breathFrom, ...F0.slice(0, 2)] : F0, t, k: k * 0.8, n: det > 0.5 ? 14 : 8 }); } else at.inhale = "";
  at.eyeL = at.woman?.eyeL; at.eyeR = at.woman?.eyeR; at.mouth = at.woman?.mouth; at.neckTop = P(0.27, -0.4, -0.05); at.cap = cap;
  logHead({ owner: "thing", head: [st.x, st.y], rot: rl, headH: k, headW: k * 0.95, jaw: at.neckTop, neckTop: at.neckTop, neckBase: at.neckTop, view: "front", hidden: true });
  return at;
}
// the head from behind: closed skull, the rims of the masks stick out at its far side
const BK = { skull: [[-0.36, -0.12], [-0.3, -0.33], [-0.14, -0.47], [0.08, -0.5], [0.27, -0.42], [0.38, -0.22], [0.4, 0.04], [0.33, 0.27], [0.2, 0.42], [0.08, 0.36], [-0.02, 0.45], [-0.14, 0.33], [-0.27, 0.27], [-0.35, 0.08]], tear: [[0.02, -0.06], [0.13, -0.14], [0.22, -0.02], [0.17, 0.12], [0.22, 0.24], [0.1, 0.27], [0.03, 0.14], [-0.04, 0.08]], plate: [[-0.33, -0.05], [-0.17, -0.12], [-0.05, 0.0], [-0.08, 0.2], [-0.22, 0.25], [-0.34, 0.1]] };
function headBack(L, st) {
  const k = st.k, sd = st.side ?? 1, F0 = frame(st.x, st.y, st.roll ?? 0, k), F = (x, y) => F0(x * sd, y), pts = (P) => P.map(([x, y]) => F(x, y)), wm = st.lit ?? 0, lit = { warm: wm, from: st.lamp, reach: 1.3 }, det = k > 170 ? 1 : 0;
  const rims = [["man", 0.36, 0.0, 0.62], ["girl", 0.3, 0.27, 0.36]].map(([, x, y, h]) => { const c = F(x, y), P = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [c[0] + Math.cos(a) * 0.13 * h * k * 1.3, c[1] + Math.sin(a) * 0.5 * h * k]; }); return inkOf(P, k, {}) + facets(chip(P, { seed: 4, k, a: 0.01 }), { k, seed: 21, ink: 0, tone: -0.12, gap: 0, fine: 0, ...lit }); }).join("");
  L.f += rims; const S = chip(pts(BK.skull), { seed: 3, k, a: 0.012 }), T = chip(pts(BK.tear), { seed: 5, k, a: 0.01 });
  L.both(icicles(rowOfIcicles(pts(BK.skull).slice(7, 12), { n: 7, len: [0.08 * k, 0.32 * k], seed: 4 }), { k: k * 0.9, warm: wm, seed: 3 }));
  L.f += hole({ outline: T, k, seed: 6, lights: 0, amber: wm, t: st.t }); L.ice(facets(S, { k, seed: 23, at: [st.x, st.y], ang: st.roll ?? 0, size: 0.24, asp: 1.2, gap: 0.05, holes: [T], fine: det, ...lit }), S, k, 7);
  L.ice(facets(chip(pts(BK.plate), { seed: 8, k, a: 0.01 }), { k, seed: 24, size: 0.24, gap: 0, ink: 0.6, tone: 0.08, fine: det, ...lit }));
  let cap = [[-0.3, -0.31], [-0.14, -0.46], [0.08, -0.49], [0.27, -0.41], [0.37, -0.24]].map(([x, y]) => F(x, y)); if (sd < 0) cap.reverse(); L.both(snowCap(cap, { k, h: 0.12 * k, over: 0.07 * k, seed: 6 }));
  logHead({ owner: "thing", head: [st.x, st.y], rot: st.roll ?? 0, headH: k, headW: k * 0.8, jaw: F(0, -0.45), neckTop: F(0, -0.45), neckBase: F(0, -0.45), view: "back", hidden: true });
  return { cap, crown: F(0, -0.48), chin: F(0, 0.45), light: F(0.12, 0.05), hole: F(0.12, 0.05) };
}
// ---------- the neck: a bending hollow tube, windows into the dark, snow on its back, icicles under it
function neck(L, C, w, o) {
  const k = o.k, wm = o.lit ?? 0, T = iceTube(C, w, { k, seed: o.seed ?? 31, gap: o.gap ?? 0.3, ink: 0, size: o.size ?? 0.21, asp: 1.35, chips: 0.1, len: o.len, warm: wm, from: o.lamp, reach: o.reach ?? 1.5, inside: o.inside, step: 0.17, fine: o.fine });
  const N = 22, top = [], low = []; for (let i = 0; i <= N; i++) { const s = i / N, p = T.at(s), up = p.ny < 0 ? 1 : -1, ww = w(s); if (Math.abs(p.ny) > 0.42) { top.push([p.x + p.nx * up * ww * 0.8, p.y + p.ny * up * ww * 0.8]); low.push([p.x - p.nx * up * ww * 0.8, p.y - p.ny * up * ww * 0.8]); } }
  top.sort((a, b) => a[0] - b[0]); low.sort((a, b) => a[0] - b[0]);
  if (low.length > 3) L.both(icicles(rowOfIcicles(low, { n: o.icicles ?? 9, len: [0.06 * k, 0.32 * k], seed: 12 }), { k: k * 0.9, warm: wm, seed: 14 }));
  if (o.straw) L.f += o.straw(T); L.ice(inkOf(T.outline, k, { w: lineW(k) * 1.7 }) + T.svg, T.outline, k, 13);
  if (top.length > 3 && (o.snow ?? 1)) L.both(snowCap(top, { k, h: (o.cap ?? 0.15) * k, over: 0.075 * k, seed: 7, warm: wm * 0.3 }));
  return { ...T, top };
}
// ---------- 1. close: HOOK, EARF, MASKS
const V = BP.VIEWS;
const start = (o, name, extra = {}) => { const h = V[name].heads.thing; return { x: h.x, y: h.y, k: h.k, yaw: h.yaw, t: 0, ...extra, ...o }; };
const wob = (st) => { const a = swing(st.t, st, 0.18), q = { ...st, x: st.x + a * 0.03 * st.k, y: st.y - Math.abs(a) * 0.006 * st.k, roll: (st.roll ?? 0) - a * 3.2 }; return q; };
const pack = (st, B, F, C, box, at, sh = "") => ({ back: show(B, st, box) + ((st.show ?? 1) >= 1 && !(st.gust > 0) ? sh : ""), front: F ? show(F, st, box, 1) : "", claws: C ? show(C, st, box, 2) : "", at });

function leftArm(B, W, st, k, K, s1) {
  const q = (x, y, m = 0) => [W[0] + x * K + s1 * m, W[1] + y * K], lit = { warm: st.lit, from: st.lamp };
  const U = [q(330, -640, 1), q(190, -668, 0.9), q(70, -610, 0.7), q(-14, -480, 0.5), q(-50, -320, 0.3), q(-52, -170, 0.1)], up = iceTube(U, (s) => k * (0.2 - 0.05 * s + 0.012 * Math.sin(s * 17)), { k, seed: 27, len: 1.35, gap: 0.3, ink: 0, size: 0.19, chips: 0.1, inside: sunk(...q(20, -560), 0.2 * k, -30), ...lit });
  const fo = iceTube([q(-66, -250), q(-56, -150), q(-24, -70), q(6, 0), q(26, 34)], (s) => k * (0.142 - 0.036 * s + 0.01 * Math.sin(s * 13)), { k, seed: 29, len: 0.55, gap: 0.24, ink: 0, size: 0.17, chips: 0.1, ...lit });
  const svg = shell([up, fo], { k }); B.both(icicles(rowOfIcicles([q(90, -540), q(160, -590), q(250, -560)], { n: 5, len: [0.06 * k, 0.26 * k], seed: 17 }), { k: k * 0.9, warm: st.lit })); B.ice(svg, up.outline, k, 15); B.both(snowCap([q(-70, -560, 0.6), q(10, -690, 0.7), q(120, -764, 0.8), q(240, -770, 0.9), q(330, -740, 1)], { k, h: 0.15 * k, over: 0.08 * k, seed: 19 }));
  logArm({ owner: "thing.L", shoulder: U[2], elbow: U[5], wrist: W, k: 1, headH: k, sleeveW: 0.3 * k, side: true, edge: true });
  // once more in front of the set, but never over a mask
  return { fore: (man) => clipTo(`M-200 ${num(W[1] - 300 * K)}H1300V2100H-200z`, clipTo(`M-400 -400H1500V2400H-400z${poly(man)}`, svg + strands([{ x: q(-20, -186)[0], y: q(-20, -186)[1], len: 0.24 * k, n: 6, fan: 50, w: 0.12 * k, ang: 80 }], { k, seed: 23 }), "evenodd")), foO: fo.outline };
}
function hook(o) {
  const st0 = start({ tipX: 455, ...o }, "HOOK"), near = st0.near ?? 0; st0.x += near; const k = st0.k, st = wob(st0), B = layer(), C = layer(), dx = st0.x - 330, dy = st0.y - 800, K = k / 600, t = st.t, s1 = swing(t, st, -0.12) * 0.012 * k;
  const pt = (x, y) => [330 + (x - 330) * K + dx, 800 + (y - 800) * K + dy], P = placer(st), tip = P(0.23, -0.36, -0.05), pre = P(0.4, -0.62, -0.05);
  // the shoulder at the right edge: straw, quills, snow
  B.f += straw([pt(1010, 640), pt(1130, 560), pt(1330, 600), pt(1330, 1130), pt(1000, 1100), pt(930, 860)], { k: k * 0.72, seed: 5, tiers: 3, dir: 100, quills: 0.7, warm: st.lit });
  const nk = neck(B, [pt(1190, 830), pt(1060, 610), [pt(925, 430)[0] + s1 * 0.3, pt(925, 430)[1]], [pt(775, 372)[0] + s1 * 0.7, pt(775, 372)[1]], [lerp(pt(640, 400)[0], pre[0], 0.6), lerp(pt(640, 400)[1], pre[1], 0.6)], tip], (s) => k * lerp(0.225, 0.13, ease(s * 1.1)), { k, lit: st.lit, lamp: st.lamp, len: 2.0, gap: 0.3, icicles: 11, inside: item("leaf", { x: pt(905, 425)[0], y: pt(905, 425)[1], ang: 24, k: k * 0.62 }) });
  B.both(snowCap([pt(1000, 690), pt(1090, 610), pt(1200, 590)], { k, h: 0.12 * k, seed: 11 }));
  // its other arm: over from behind the masks, down the left edge, into the claw at her cheek
  const tx = st0.tipX + near * 0.25, LA = leftArm(B, [tx - 224 * 1.7 * K, 1200 + (st0.tipY ?? 0)], st, k, K, s1);
  const at = head(B, { ...st, breathFrom: st.breathFrom });
  // the second hand: from the right, a finger's width from her cheek
  const op = st.open ?? 0.15, sway = s1 * 0.4, wr = [1052 - near * 0.4 + sway, 1010], a = arm({ from: [wr[0] + 0.5 * k, wr[1] - 0.5 * k], to: [wr[0] + 0.02 * k, wr[1]], bend: -1, k, w: 0.125, gap: 0.3, seed: 15, claw: null, warm: st.lit, from2: st.lamp, owner: "thing.R", edge: true }), cr = cheekClaw({ x: wr[0], y: wr[1], side: -1, s: 1.2 * K, ang: -34, k: k * 0.8, open: 0.12, t: t * 0.6, seed: 31, warm: st.lit, from: st.lamp, owner: "thing.R" });
  C.f += a.svg + cr.svg; C.hull(...a.outlines, ...cr.outlines); C.a += cr.ice;
  // the claw: key-I1, from the left edge, curls round her cheek, tips a finger's width off her face
  const cs = 1.7 * K, wb = [tx - 224 * cs + sway, 1200 + (st0.tipY ?? 0)], cl = cheekClaw({ x: wb[0], y: wb[1], s: cs, k, open: op, t, seed: 8, warm: st.lit, from: st.lamp, owner: "thing.L" });
  C.f += LA.fore(at.man.outline) + cl.svg; C.hull(LA.foO, ...cl.outlines); C.a += cl.ice;
  const caps = [...nk.top, ...at.cap]; return pack(st, B, null, C, [0, 200, 1080, 1500], { ...at, tips: cl.at.tips, wrist: wb }, shed(caps.filter((q) => q[0] > st.x + 0.2 * k), st, k) + at.inhale);
}
function ear(o) {
  const st0 = start(o, "EARF"), lean = st0.lean ?? 1; st0.x -= (1 - lean) * 0.34 * st0.k; st0.y -= (1 - lean) * 0.1 * st0.k; const st = wob(st0), k = st.k, B = layer(), P = placer(st), tip = P(0.23, -0.36, -0.05);
  const nk = neck(B, [[st.x + 0.2 * k, -260], [st.x + 0.46 * k, 20], [st.x + 0.5 * k, 210], P(0.42, -0.56, -0.05), tip], (s) => k * lerp(0.2, 0.13, s), { k, lit: st.lit, lamp: st.lamp, len: 1.3, icicles: 4, snow: 0, gap: 0.3 });
  const at = head(B, st); return pack(st, B, null, null, [-200, 0, 900, 1500], at, shed(at.cap.filter((q) => q[0] > st.x + 0.2 * k), st, k) + at.inhale);
}
function masks(o) {
  const st0 = start(o, "MASKS"), dn = st0.down ?? 1; st0.y -= (1 - dn) * 1.35 * st0.k; const st = wob({ swing: 0.7, ...st0 }), k = st.k, B = layer(), P = placer(st);
  const nk = neck(B, [P(0.72, -1.2, -0.3), P(0.62, -0.86, -0.25), P(0.45, -0.6, -0.12), P(0.22, -0.36, -0.05)], (s) => k * lerp(0.2, 0.15, s), { k, lit: st.lit, lamp: st.lamp, len: 1.0, icicles: 5, cap: 0.09, gap: 0.25 });
  const at = head(B, { inhale: 1, ...st }); return pack(st, B, null, null, [-100, -100, 1180, 1800], at, shed(at.cap.filter((q) => q[0] > st.x + 0.2 * k), st, k) + at.inhale);
}
// ---------- 2. whole figures. Body frame: hh from the middle of the feet, y up is negative; G.low > 0 = seen from below (legs big, shoulders small)
const body = (x, ground, k, o = {}) => (u, v) => { const q = 1 + (o.low ?? 0) * (0.42 + v / 3.4); return [x + (u * q + (o.lean ?? 0) * v * v * 0.05) * k * (o.side ?? 1), ground + v * k * (o.tall ?? 1) + (o.dy ?? 0)]; };
const SHAPE = {
  shell: [[-0.46, -2.72], [-0.2, -2.86], [0.16, -2.86], [0.47, -2.72], [0.55, -2.3], [0.47, -1.95], [0.46, -1.6], [0.34, -1.3], [0.22, -1.46], [0.1, -1.18], [-0.03, -1.4], [-0.14, -1.22], [-0.27, -1.44], [-0.38, -1.26], [-0.47, -1.62], [-0.45, -1.95], [-0.54, -2.3]],
  chest: [[-0.21, -2.42], [0.0, -2.5], [0.23, -2.44], [0.31, -2.2], [0.26, -1.95], [0.31, -1.74], [0.15, -1.58], [-0.01, -1.67], [-0.16, -1.54], [-0.29, -1.8], [-0.24, -2.05], [-0.32, -2.24]],
  cape: [[-0.12, -2.96], [0.16, -2.9], [0.38, -2.72], [0.54, -2.36], [0.62, -1.95], [0.7, -1.55], [0.42, -1.42], [0.14, -1.52], [-0.12, -1.28], [-0.4, -1.4], [-0.7, -1.2], [-0.68, -1.7], [-0.63, -2.2], [-0.58, -2.62], [-0.38, -2.92]],
  tear: [[0.02, -2.5], [0.1, -2.57], [0.15, -2.4], [0.23, -2.28], [0.18, -2.12], [0.24, -1.96], [0.16, -1.78], [0.07, -1.6], [0.02, -1.78], [-0.06, -1.92], [-0.02, -2.06], [-0.1, -2.2], [-0.03, -2.34]],
};
function legs(L, G, st, front) {
  const k = st.k, ph = st.phase ?? 0, lit = { warm: st.lit ?? 0, from: st.lamp, reach: st.reach ?? 1.5 }, out = [];
  for (const [i, sd] of [[0, -1], [1, 1]]) { const up = Math.max(0, Math.sin(TAU * (ph + i * 0.5))) * (st.phase === undefined ? 0 : 1), hip = G(sd * 0.2, -1.52), kx = i ? 0.25 : -0.36, ax = i ? 0.33 : -0.23, kn = G(kx + sd * 0.03 * up, (i ? -0.84 : -0.94) - 0.2 * up), an = G(ax - sd * 0.08 * up, -0.12 - 0.34 * up);
    const T = iceTube([hip, mid2(hip, kn, 0.5), kn, mid2(kn, an, 0.5).map((v, e) => v + (e ? 0 : sd * 0.02 * k)), an], (s) => k * (0.155 - 0.078 * s + 0.026 * Math.sin(s * 7.5 + 0.4)) * (front ? 1 + (st.low ?? 0) * 0.35 * s : 1), { k, seed: 61 + i, ink: 0, gap: 0.3, size: 0.2, asp: 1.5, len: 1.45, chips: 0.09, fine: k > 320 ? 1 : 0, inside: i === 1 && k > 120 ? item("sandal", { x: mid2(hip, kn, 0.45)[0], y: mid2(hip, kn, 0.45)[1], ang: 14, k: k * 0.55 }) : "", ...lit });
    const w = 0.17, fy = 0.02 - 0.34 * up, F = chip([[-w * 0.45, -0.22], [w * 0.42, -0.2], [w * 0.72, -0.08], [w * 1.25, 0.0], [w * 0.7, 0.05], [w * 0.1, 0.02], [-w * 0.5, 0.06], [-w * 1.15, 0.02], [-w * 0.68, -0.08]].map(([x, y]) => G(ax - sd * 0.08 * up + x, fy + y - 0.02)), { seed: 5 + i, k, a: 0.012 }), foot = { outline: F, svg: facets(F, { k, seed: 71 + i, ink: 0, size: 0.18, fine: 0, tone: up ? -0.2 : 0, ...lit }) };
    L.both(icicles(rowOfIcicles([kn, mid2(kn, an, 0.4)].map((p) => [p[0] - sd * 0.0 * k, p[1] + 0.02 * k]), { n: 3, len: [0.08 * k, 0.26 * k], seed: 20 + i }), { k, warm: st.lit })); L.ice(shell([T, foot], { k }), T.outline, k, 60 + i); if (up < 0.12) { const m = [[-0.27, 0.05], [-0.17, -0.05], [-0.06, -0.015], [0.05, -0.06], [0.16, -0.03], [0.28, 0.05], [0.0, 0.1]].map(([x, y]) => G(ax + x, y)), d = path(m); L.f += pth(d, mix(M.snowL, "#ffffff", 0.3)) + strk(path(m.slice(0, 6), false), mix(M.snowL, "#ffffff", 0.8), Math.max(1.5, 0.018 * k)); } out.push({ hip, kn, an });
    if (k > 120) L.both(icicles(rowOfIcicles([[kn[0] - 0.08 * k, kn[1] + 0.06 * k], [kn[0] + 0.08 * k, kn[1] + 0.07 * k]], { n: 3, len: [0.08 * k, 0.24 * k], seed: 25 + i }), { k: k * 0.8, warm: st.lit }));
    logLeg({ owner: sd < 0 ? "thing.L" : "thing.R", fig: "thing", hip, knee: kn, ankle: an, heel: an, toe: G(ax, 0.0), k: 1, headH: k, fwd: [0, 0], fore: 0.6, planted: up < 0.05, pelvis: G(0, -1.4), creature: true }); }
  return out;
}
// loose straws that hang over the rip
const over = (P, k) => strands(P.map((p, i) => ({ x: p[0], y: p[1] - 0.03 * k, len: (0.2 + 0.12 * h2(i, 77)) * k, n: 4, fan: 22, w: 0.12 * k })), { k: k * 0.7, seed: 4 });
// from behind: straw cape, a hole torn in the back (nothing in there), the neck goes away from us and hangs the small head down on side sd
function behind(o, extra = {}) {
  const st0 = { x: 520, y: 700, k: 250, t: 0, ...o }, sd = st0.side ?? 1, k = st0.k, ph = st0.phase ?? 0, wk = st0.phase === undefined ? 0 : 1, t = st0.t, gy = st0.ground ?? st0.y + 3 * k, st = { ...st0 }, a0 = swing(t, st, 0.2); st.x += a0 * 0.03 * k; st.roll = (st.roll ?? 0) - a0 * 4;
  const off = st.off ?? 0.62, tall = (gy - st0.y) / (3 * k), G = body(st0.x - off * k * sd, gy, k, { side: sd, tall, dy: -wk * 0.035 * k * Math.abs(Math.cos(TAU * ph)) }), sway = wk * 0.05 * Math.sin(TAU * ph), Q = (x, y) => G(x + sway, y), L = layer(), lit = { warm: st.lit ?? 0, from: st.lamp, reach: 1.7 };
  // neck and head first: they are beyond the body
  const hb = [st.x + (0.05 - 0.02) * k * sd, st.y - 0.4 * k], nk = neck(L, [Q(0.02, -2.6), Q(-0.06, -3.3), Q(0.04, -3.74), mid2(Q(0.4, -3.95), [hb[0], Q(0, -3.95)[1]], 0.4), [hb[0] + 0.09 * k * sd, hb[1] - 0.3 * k], hb], (s) => k * lerp(0.19, 0.115, s), { k, lit: st.lit, lamp: st.lamp, len: 2.5, gap: 0.3, icicles: 7, cap: 0.13, fine: k > 170 ? 1 : 0 });
  const at = headBack(L, { ...st, side: sd }); const lg = legs(L, Q, st);
  // the hollow lower body, open below
  const S = chip(SHAPE.shell.map(([x, y]) => Q(x * 0.86, y)), { seed: 9, k, a: 0.012 }); L.f += pth(poly([[-0.4, -1.75], [0.4, -1.75], [0.36, -1.25], [0, -1.12], [-0.36, -1.2]].map((p) => Q(...p))), M.gap); L.both(icicles(rowOfIcicles([[-0.36, -1.34], [-0.12, -1.3], [0.1, -1.26], [0.33, -1.38]].map((p) => Q(...p)), { n: 8, len: [0.08 * k, 0.34 * k], seed: 31 }), { k, warm: st.lit })); L.ice(facets(S, { k, seed: 81, size: 0.22, gap: 0.22, ...lit }), S, k, 21);
  // arms: the free one hangs down its side, the other may carry the lantern
  const swg = wk * 0.1 * Math.sin(TAU * ph), lamp = st.lampAt, A1 = arm({ from: Q(-0.55, -2.5), to: Q(-0.84 + 0.4 * swg, -1.32 + Math.abs(swg)), bend: sd, k, w: 0.12, gap: 0.3, seed: 41, claw: { open: 0.35, k: k * 0.8 }, warm: st.lit, from2: st.lamp, owner: "thing.L", fine: 0, snow: 0, straw: 0 });
  const to = lamp ?? Q(0.88 - 0.4 * swg, -1.4 + Math.abs(swg)), A2 = arm({ from: Q(0.55, -2.5), to, bend: -sd, k, w: 0.12, gap: 0.3, seed: 42, l: lamp ? [0.72, 0.72] : undefined, claw: { open: 0.3, grip: lamp ? 1 : 0, long: lamp ? 0.7 : 1, k: k * 0.8 }, warm: st.lit, from2: st.lamp, owner: "thing.R", straw: 0, inside: k > 120 ? item("mitten", { x: Q(0.64, -2.12)[0], y: Q(0.64, -2.12)[1], ang: 12, k: k * 0.62 }) : "" });
  L.f += A1.svg + A2.svg; L.hull(...A1.outlines, ...A2.outlines, SHAPE.cape.map(([x, y]) => Q(x, y))); L.a += broken(S, k, 33) + snowCap([Q(-0.85, -1.7), Q(-0.72, -1.78)], { k, h: 0.08 * k, seed: 2 });
  const lr = (P) => P[0][0] < P[P.length - 1][0] ? P : P.reverse();
  L.f += straw(SHAPE.cape.map(([x, y]) => Q(x, y)), { k: k * 0.95, seed: 3, tiers: 3, long: 2.1, quills: k > 120 ? 0.45 : 0.25, warm: st.lit, dir: 90 });
  const Tq = chip(SHAPE.tear.map(([x, y]) => Q(x, y)), { seed: 12, k, a: 0.015 }); L.f += inkOf(Tq, k, { w: lineW(k) * 1.4 }) + hole({ outline: Tq, k, seed: 8, lights: 0, amber: (st.lit ?? 0) * 0.9, t }) + strk(poly(Tq), M.iceL, 0.03 * k) + strk(poly(Tq), M.iceLL, 0.011 * k) + icicles(rowOfIcicles([Q(-0.05, -2.3), Q(0.08, -2.48), Q(0.2, -2.34)], { n: 4, len: [0.05 * k, 0.17 * k], seed: 5 }), { k: k * 0.8, warm: st.lit }) + over([Q(-0.02, -2.42), Q(0.16, -2.46), Q(0.2, -2.05)], k);
  const c1 = lr([Q(-0.6, -2.62), Q(-0.42, -2.84), Q(-0.12, -2.96), Q(0.14, -2.97)]), c2 = lr([Q(0.34, -2.86), Q(0.52, -2.72), Q(0.63, -2.48)]); L.both(snowCap(c1, { k, h: 0.15 * k, over: 0.1 * k, seed: 13 }) + snowCap(c2, { k, h: 0.1 * k, over: 0.06 * k, seed: 14 })); if (k > 120) L.both(snowCap(lr([Q(-0.44, -2.02), Q(-0.26, -2.06)]), { k: k * 0.7, h: 0.05 * k, over: 0.02 * k, seed: 15 }));
  const box = [G(-1.3, 0)[0], G(0, -4.4)[1], G(1.6, 0)[0], gy + 0.2 * k]; if (box[0] > box[2]) [box[0], box[2]] = [box[2], box[0]];
  return pack(st, L, null, null, box, { ...at, lamp: A2.at.palm ?? to, palmL: A1.at.palm, ground: gy, feet: lg.map((q) => q.an), hollow: Q(0.08, -2.15) }, shed([...nk.top, ...c1, ...c2], st, k));
}
const walkAway = (o) => behind({ ...((o.view ?? "LONG") === "LONG" ? { x: 640, y: 760, k: 150 } : { x: 520, y: 700, k: 250, ground: 1450 }), ...o });
// a shape and a light at the street's corner
function far(o) {
  const st = { x: 470, y: 945, k: 34, t: 0, a: 1, ...o }, k = st.k, sd = st.side ?? -1, F = (x, y) => [st.x + (x * sd - 0.75 * sd) * k, st.y + (y + 1.35) * k], ph = st.phase ?? 0, sw = 0.12 * Math.sin(TAU * ph), c = mix(M.iceDD, M.night2, 0.45);
  const b = path([[-0.25, 0], [-0.24, -1.2], [-0.62, -1.4], [-0.6, -2.3], [-0.28, -2.85], [0.0, -3.25], [0.4, -3.4], [0.74, -3.2], [0.88, -2.8], [0.84, -2.45], [0.6, -2.4], [0.52, -2.75], [0.42, -2.95], [0.2, -2.8], [0.42, -2.3], [0.8, -1.7], [0.74, -1.5], [0.38, -1.85], [0.42, -1.3], [0.2 + sw, 0], [0.02 + sw, 0], [0.02, -1.1], [-0.05 - sw, 0]].map((p) => F(...p)));
  const l = [st.x, st.y], r = 0.3 * k, disc = (q, s) => poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, z = q * (0.92 + 0.14 * h2(s, i)); return [l[0] + Math.cos(a) * z, l[1] + Math.sin(a) * z * 1.12]; })), cap = snowCap([F(0.05, -3.25), F(0.4, -3.4), F(0.72, -3.22)].sort((a, b) => a[0] - b[0]), { k: k * 1.2, h: 0.13 * k, seed: 2, n: 5 });
  const svg = pth(b, c) + strk(path([[0.86, -2.5], [0.5, -2.9], [0.3, -2.4], [0.44, -1.3]].map((p) => F(...p)), false), M.iceW, Math.max(1.4, 0.06 * k), 0.7) + cap; return { back: `<g opacity="${num(clamp(st.a) * 10) / 10}">${pth(disc(r * 4, 2), M.litD, 0.18) + pth(disc(r * 2.2, 5), M.lit, 0.3)}</g>` + ((st.show ?? 1) > 0 ? svg : "") + pth(disc(r, 1), M.lit) + pth(disc(r * 0.6, 3), M.litL), front: "", claws: "", at: { lamp: l } };
}
// from the front, hollow: torso, legs, cape behind, rope. head: where the neck ends
function frontBody(L, G, st, o = {}) {
  const k = st.k, lit = { warm: st.lit ?? 0, from: st.lamp, reach: o.reach ?? 1.5 }, P = (A) => A.map(([x, y]) => G(x, y)), big = k > 170 ? 1 : 0;
  L.f += straw(P([[-0.4, -2.8], [0.4, -2.8], [0.72, -2.3], [0.86, -1.6], [0.7, -1.2], [0.3, -1.35], [-0.3, -1.35], [-0.72, -1.15], [-0.86, -1.6], [-0.72, -2.3]]), { k, seed: 4, tiers: 3, long: 2.1, quills: 0.5, warm: st.lit });
  if (o.legs ?? 1) legs(L, G, st, true);
  const S = chip(P(SHAPE.shell), { seed: 9, k, a: 0.012 }), H = chip(P(SHAPE.chest), { seed: 14, k, a: 0.014 }), it = (n, x, y, ang, q, m = {}) => { const p = G(x, y); return item(n, { x: p[0], y: p[1], ang, k: k * q, ...m }); };
  L.f += pth(poly(P([[-0.4, -1.75], [0.4, -1.75], [0.36, -1.3], [0, -1.2], [-0.36, -1.25]])), M.gap) + hole({ outline: H, k, seed: 9, lights: 0, amber: st.lit ?? 0, t: st.t, n: 26 });
  L.both(icicles(rowOfIcicles(P([[-0.4, -1.36], [-0.14, -1.28], [0.1, -1.24], [0.36, -1.38]]), { n: 9, len: [0.1 * k, 0.4 * k], seed: 32 }), { k, warm: st.lit }));
  L.ice(facets(S, { k, seed: 84, size: 0.21, gap: 0.12, holes: [H], inside: big ? it("leaf", -0.38, -2.2, -20, 0.75) + sunk(...G(0.4, -2.42), 0.26 * k, 12) + sunk(...G(-0.34, -1.72), 0.22 * k, -14) + it("comb", 0.36, -1.62, 30, 0.6) : "", ...lit }), S, k, 22);
  L.both(icicles(rowOfIcicles(P([[-0.2, -2.46], [-0.02, -2.38], [0.12, -2.48], [0.27, -2.42]]), { n: 6, len: [0.07 * k, 0.26 * k], seed: 34 }), { k: k * 0.85, warm: st.lit })); if (big) L.f += it("hair", 0.2, -2.44, 3, 0.75, { len: 0.8 });
  L.f += straw(P([[-0.3, -2.9], [0.3, -2.9], [0.6, -2.68], [0.72, -2.42], [0.3, -2.58], [-0.3, -2.56], [-0.72, -2.4], [-0.6, -2.68]]), { k, seed: 7, tiers: 1, long: 1.5, quills: 0, warm: st.lit });
  const rp = path(P([[-0.42, -2.78], [-0.16, -2.58], [0.14, -2.57], [0.42, -2.78]]), false), kn = G(-0.02, -2.55); L.f += strk(rp, E.ink, 0.07 * k) + strk(rp, M.rope, 0.045 * k) + [[-0.05, 0.2], [0.04, 0.24]].map(([x, y]) => { const d = path([kn, [kn[0] + x * k * 0.6, kn[1] + y * k * 0.5], [kn[0] + x * k, kn[1] + y * k]], false); return strk(d, E.ink, 0.05 * k) + strk(d, M.rope, 0.028 * k); }).join("") + facets(chip([[-0.05, -0.04], [0.05, -0.045], [0.06, 0.035], [-0.045, 0.045]].map(([x, y]) => [kn[0] + x * k, kn[1] + y * k]), { k, seed: 2 }), { k, size: 0.2, fine: 0, tone: -0.1, ink: 0.7 });
  const lr = (A) => A[0][0] < A[A.length - 1][0] ? A : A.reverse(); L.both(snowCap(lr(P([[-0.68, -2.5], [-0.56, -2.7], [-0.32, -2.88]])), { k, h: 0.13 * k, over: 0.08 * k, seed: 16 }) + snowCap(lr(P([[0.32, -2.88], [0.56, -2.7], [0.68, -2.5]])), { k, h: 0.13 * k, over: 0.08 * k, seed: 17 }));
}
function rise(o) {
  const st0 = start(o, "RISE"), k = st0.k, u = ease(st0.lift ?? 1), gy = st0.ground ?? V.RISE.ground, L = layer(), C = layer(), fist = [lerp(800, 700, u) + 235 * Math.sin(Math.PI * u) ** 0.8, lerp(1560, V.RISE.lantern.y - V.RISE.lantern.r - 74, u)], lamp = [fist[0], fist[1] + 160], st = wob({ lit: 1, ...st0, lamp: st0.lamp ?? lamp, low: 0.5 });
  const G = body(585, gy, k, { low: 0.5, tall: (gy - 850) / (2.8 * k) }), P = placer(st), tip = P(0.2, -0.38, -0.05), bk = { ...st, reach: 1.9 };
  const nk = neck(L, [G(0.02, -2.5), [612, 720], [640, 560], [606, 400], [510, 322], [tip[0] + 34, tip[1] - 0.42 * k], tip], (s) => k * lerp(0.19, 0.115, s), { k, lit: st.lit, lamp: st.lamp, len: 2.6, reach: 1.7, icicles: 7 });
  const aL = arm({ from: G(-0.52, -2.55), to: G(-0.82, -1.0), bend: 1, k, w: 0.13, gap: 0.3, seed: 43, claw: { open: 0.55, k: k * 0.95 }, warm: st.lit, from2: st.lamp, owner: "thing.L", fine: 0, snow: 0 }); L.f += aL.svg;
  frontBody(L, G, bk, { reach: 1.9 }); const at = head(L, { ...st, reach: 1.7 });
  const S = G(0.55, -2.55), mt = mid2(S, fist, 0.2), aR = arm({ from: S, to: [fist[0] + 0.02 * k, fist[1] + 0.12 * k], bend: -1, k, w: 0.13, gap: 0.3, seed: 44, l: [1.05, 1.0], claw: { grip: 1, open: 0.2, long: 0.75, side: 1, k: k * 0.95 }, warm: st.lit, from2: st.lamp, owner: "thing.R", fine: 0, snow: 0, inside: item("mitten", { x: mt[0], y: mt[1], ang: -20, k: k * 0.6 }) }); C.f += aR.svg; C.hull(...aR.outlines); L.hull(...aL.outlines);
  return pack(st, L, null, C, [0, 100, 1080, 1800], { ...at, lamp: aR.at.palm ?? fist, lampFor: lamp }, shed([...nk.top, ...at.cap], st, k) + at.inhale);
}

// ---------- 3. GRAB: its back fills the right two thirds
function cape(o) {
  const c = V.GRAB.cape, st = { k: 620, t: 0, drain: 0, ...o }, k = st.k, s = swing(st.t, st, 0.1) * 0.012 * k, dr = st.drain, L = layer(), Q = (x, y) => [x + s * clamp((y - 300) / 900), y], hx = V.GRAB.hands.x, hy = V.GRAB.hands.y, grips = st.grips ?? [[hx, hy], [hx + 62, hy + 74]];
  const P = [[640, 470], [760, 352], [930, 300], [1180, 300], [1220, 1000], [1200, 1600], [980, 1640], [760, 1590], [600, 1640], [470, 1570], [452, 1400], [476, 1240], [500, 1090], [520, 900], [566, 680]].map((p) => Q(...p));
  const leg = iceTube([Q(700, 1500), Q(690, 1640), Q(700, 1790), Q(690, 1980)], (u) => 0.15 * k, { k, seed: 62, gap: 0.3, warm: st.lit, from: st.lamp }), leg2 = iceTube([Q(990, 1500), Q(1000, 1640), Q(1000, 1790), Q(1010, 1980)], (u) => 0.16 * k, { k, seed: 63, gap: 0.3, warm: st.lit, from: st.lamp }); L.f += leg.svg + leg2.svg;
  neck(L, [Q(860, 420), Q(870, 250), Q(960, 80), Q(1120, -40)], (u) => 0.17 * k, { k, len: 1.0, lit: st.lit, lamp: st.lamp, icicles: 4 });
  L.f += straw(P, { k: k * 0.8, seed: 6, tiers: 5, long: 1.9, quills: 0.5, drain: dr, grips, warm: st.lit, from: st.lamp });
  const T = chip([[830, 760], [880, 690], [930, 770], [975, 850], [945, 950], [985, 1050], [930, 1150], [880, 1260], [850, 1150], [800, 1070], [820, 970], [770, 890], [812, 820]].map((p) => Q(...p)), { k, seed: 12, a: 0.012 }); L.f += inkOf(T, k) + hole({ outline: T, k, seed: 8, lights: 0, amber: (st.lit ?? 0) * 0.8, t: st.t, n: 24 }) + strk(poly(T), M.iceL, 0.028 * k) + strk(poly(T), M.iceLL, 0.01 * k) + icicles(rowOfIcicles([Q(790, 850), Q(885, 715), Q(960, 815)], { n: 6, len: [0.05 * k, 0.17 * k], seed: 5 }), { k: k * 0.8, warm: st.lit }) + over([Q(810, 800), Q(900, 720), Q(960, 960), Q(815, 1060)], k * 0.9);
  L.both(snowCap([[590, 640], [660, 470], [770, 358], [930, 300], [1130, 280]].map((p) => Q(...p)), { k, h: 0.16 * k * (1 - 0.3 * dr), over: 0.13 * k, seed: 13, melt: 0.5 * dr }) + snowCap([Q(640, 1010), Q(720, 1000)], { k: k * 0.6, h: 0.035 * k, over: 0.02 * k, seed: 15 }));
  // the ice front runs away from the grips: bright splinters along its edge
  if (dr > 0.02 && dr < 0.98) { const R = Math.hypot(760, 1340) * 1.05 * dr; let d = ""; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, g = grips[0], q = R * (0.94 + 0.12 * h2(i, 5)), p = [g[0] + Math.cos(a) * q, g[1] + Math.sin(a) * q], l = 0.05 * k * (0.5 + h2(i, 6)); d += poly([p, [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]], false); } L.f += clipTo(path(P), strk(d, M.iceLL, 0.012 * k)); }
  return pack(st, L, null, null, [380, -60, 1180, 1980], { grips, hollow: Q(880, 860) }, shed([Q(640, 520), Q(700, 440), Q(820, 340)], st, k * 0.7));
}

// ---------- 4. BREAK: turns round, stops over us, cracks, falls; then the heap
const GRAV = 6200;
function dropper(T, k, ground) { // piece i starts at t0, falls, turns, is gone behind the snow burst at the ground
  return (i, t0, c, out = 0) => { const d = T - t0; if (d <= 0) return d > -0.07 ? `translate(${num((h2(i, Math.round(d * 60)) - 0.5) * 0.012 * k)} ${num(3)})` : ""; const y = GRAV * d * d / 2; if (c[1] + y > ground - 0.05 * k) return null; return `translate(${num(out * k * d)} ${num(y)}) rotate(${num((h2(i, 4) - 0.5) * 150 * d)} ${num(c[0])} ${num(c[1])})`; };
}
function brk(o) {
  const st0 = start(o, "BREAK"), u = clamp(st0.u ?? 1), fl = clamp(st0.fall ?? 0), T = fl * 1.15, gy = st0.ground ?? V.BREAK.ground, t = st0.t;
  if (u < 0.34) { const b = behind({ ...st0, x: 330, y: 770, k: 270, side: -1, ground: gy, off: 0.8, roll: -6 * ease(u / 0.34), lampAt: undefined, phase: undefined }); return { ...b, back: dim(b.back, gustDark(u)), front: flung(u, st0, gy) + dim(b.front, gustDark(u)) + swirl(u, gy) }; }
  const v = ease((u - 0.34) / 0.66), k = lerp(330, st0.k, v), st = wob({ ...st0, swing: (st0.swing ?? 1) * v, k, x: lerp(190, st0.x, v) + 50 * Math.sin(v * Math.PI) * (v > 0.5 ? 1 : 0.4), y: lerp(650, st0.y, v) - 60 * Math.sin(v * Math.PI), yaw: lerp(-62, st0.yaw, v), roll: 9 * (1 - v) }), L = layer(), F = layer(), kb = 300, G = body(lerp(640, 600, v), gy, kb, {}), dr = dropper(T, k, gy), g = (tr, svg) => tr === null ? "" : tr ? `<g transform="${tr}">${svg}</g>` : svg;
  // the body behind, small: it leans over us
  if (T < 0.62) { const B = layer(), q = { ...st, k: kb, crack: 0 }; const aL = arm({ from: G(-0.52, -2.55), to: G(-1.02, -1.15), bend: 1, k: kb, w: 0.13, seed: 43, claw: { open: 0.8, spread: 0.6 }, warm: st.lit, from2: st.lamp, owner: "thing.L", fine: 0, snow: 0 }), aR = arm({ from: G(0.55, -2.55), to: G(1.08, -1.25), bend: -1, k: kb, w: 0.13, seed: 44, claw: { open: 0.8, spread: 0.6 }, warm: st.lit, from2: st.lamp, owner: "thing.R", fine: 0, snow: 0, inside: item("mitten", { x: G(0.68, -2.1)[0], y: G(0.68, -2.1)[1], ang: 14, k: 0.6 * kb }) });
    frontBody(B, G, q, {}); L.a += B.a; L.f += g(dr(20, 0.5, G(-0.9, -1.2), -0.2), aL.svg) + g(dr(21, 0.46, G(0.9, -1.2), 0.2), aR.svg) + g(dr(22, 0.42, G(0, -2)), B.f); }
  // the neck: four pieces that hold together until the head has gone
  const P = placer(st), tip = P(0.12, -0.36, -0.1), cx = G(0.05, 0)[0], C = [G(0.02, -2.55), [cx + 60, 690], [cx + 130, 430], [lerp(cx + 120, tip[0], 0.45), Math.min(300, tip[1] - 0.3 * k)], [lerp(cx, tip[0], 0.85), tip[1] - 0.26 * k], tip], Z = sample(C, 8), n = Z.length, all = (s) => lerp(0.21 * kb, 0.17 * k, s);
  for (let i = 0; i < 4; i++) { const a = Math.max(0, Math.floor(n * i / 4) - 1), b = Math.min(n, Math.floor(n * (i + 1) / 4) + 1), Y = Z.slice(a, b), m = Y[Math.floor(Y.length / 2)], tr = dr(10 + i, 0.4 - 0.07 * i, m, (h2(i, 9) - 0.5) * 0.6); if (tr === null) continue; const N = layer(), kk = lerp(kb, k, (i + 0.5) / 4); neck(N, Y, (s) => all((a + s * (b - a)) / n), { k: kk, seed: 34 + i, lit: st.lit, lamp: st.lamp, icicles: 3, gap: 0.25, cap: 0.1, len: 0.6, snow: T > 0 && i < 2 ? 0 : 1 }); L.a += N.a; L.f += g(tr, N.f); }
  // the head: masks first, then what held them
  const O = { woman: [2, 0.1, -0.1], man: [1, 0.0, -0.35], girl: [3, 0.19, 0.25] }, H = layer(), hd = { ...st, inhale: T > 0 ? 0 : 1, crack: st0.crack ?? (T > 0 ? 1 : 0), lights: T > 0.24 ? 0 : 1 }, tr = dr(5, 0.27, [st.x, st.y], 0.1); let at;
  if (T > 0) { const M0 = layer(), M1 = layer(); at = head(M0, { ...hd, masks: [] }); head(M1, { ...hd, masks: ["man", "woman", "girl"], only: true, fallOf: (kind, c) => dr(O[kind][0], O[kind][1], c, O[kind][2]) }); H.f = g(tr, M0.f) + M1.f; } else { at = head(H, hd); }
  L.f += H.f; L.a += H.a; if (T > 0) L.f = clipTo(`M-400 -400H1500V${num(gy + 10)}H-400z`, L.f);
  // the ground: white burst, then the heap comes to rest in it
  const low = (q) => clipTo(`M-400 -400H1500V${num(gy + 34)}H-400z`, q); let fr = u < 1 ? flung(u, st0, gy) + swirl(u, gy) : ""; if (T > 0.3) { fr += st0.noHeap ? "" : heap({ x: V.BREAK.heap.x, y: gy, w: V.BREAK.heap.w, u: (T - 0.4) / 0.72, t, seed: 3 }); for (let i = 0; i < 3; i++) fr += low(burst(T - 0.38 - 0.12 * i, { x: [470, 640, 540][i], y: gy - 60, r: 300, k: 420, seed: 5 + i, cone: 170, n: 9 })); }
  if (T > 0 && T < 0.5) fr = burst(T * 0.8, { x: st.x - 60, y: st.y, r: 230, k: k * 0.7, seed: 11, n: 12, g: 2300 }) + fr;
  const r = pack(st, L, null, null, [0, 0, 1080, gy], at, T > 0 ? "" : shed(at.cap, st, k) + at.inhale); if (u < 1) r.back = dim(r.back, gustDark(u)); r.front += fr; return r;
}
// the turn throws its whole coat of snow off: a gust in the night's own colours, torn sweeps, long streaks, hundreds of flakes and splinters of ice, all of them from the left round the figure to the right.
// The figure itself goes dark for these frames (gustDark), so the back becomes the front inside one shape. q = 0..1 along the gust
const gustOf = (u) => clamp((u - 0.03) / 0.82), gustDark = (u) => { const q = clamp(1 - Math.abs(u - 0.34) / 0.3); return ease(q); };
function dim(svg, e) { if (e < 0.02 || !svg) return svg; const id = BT.uid("g"), c = [0.078, 0.085, 0.24], a = lerp(1, 0.16, e), r = (v) => Math.round(v * 1000) / 1000; return `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="${c.map((v, i) => [0, 1, 2].map((j) => (i === j ? r(a) : 0)).join(" ") + ` 0 ${r(v * e)}`).join(" ")} 0 0 0 1 0"/></filter><g filter="url(#${id})">${svg}</g>`; }
function swirl(u, gy) {
  const g = gustOf(u); if (g <= 0 || g >= 1) return ""; const mid = 0.4, sky = mix(M.night2, M.snowDD, 0.5), blue = mix(M.snowD, M.night2, 0.25), pale = mix(M.snow, M.snowL, 0.3); let s = "";
  const at = (z, y, R) => [520 + Math.sin(z) * R, y + Math.cos(z) * R * 0.17], go = (i, n) => lerp(-1.9, 1.9, clamp((g - lerp(0, 0.5, n)) / 0.5));   // each piece crosses in half the gust
  // torn sweeps of powder: thin at both ends, ragged below, the night shows between them
  const SW = [[330, 92, sky, 0.8], [560, 74, blue, 0.72], [735, 120, sky, 0.78], [905, 64, pale, 0.6], [1090, 116, blue, 0.7], [1290, 90, sky, 0.8], [1455, 78, pale, 0.62], [450, 40, pale, 0.66], [1190, 38, M.snowL, 0.7], [820, 30, M.snowL, 0.72]];
  SW.forEach(([y, w, c, op], i) => { const h = h2(i, 62), z1 = lerp(-1.9, 1.75, ease((g - 0.16 * h) / 0.42)), z0 = lerp(-1.9, 1.75, ease((g - 0.3 - 0.16 * h) / 0.46)); if (z1 - z0 < 0.15) return; const R = 560 + 130 * h, n = 16, U = [], L = []; for (let j = 0; j <= n; j++) { const e = j / n, z = lerp(z0, z1, e), p = at(z, y + 40 * (h - 0.5) + (h2(i, 63) - 0.5) * 230 * Math.sin(z), R), b = w * Math.sin(Math.PI * Math.min(1, e * 1.04)) ** 0.8; U.push([p[0], p[1] - b * (0.35 + 0.35 * h2(i, j, 1)), j % 3 === 0 ? 1 : 0]); L.push([p[0] - 26, p[1] + b * (j % 2 ? 0.25 : 0.75) * (0.6 + 0.6 * h2(i, j, 2)), j % 2]); } s += pth(path([...U, ...L.reverse()]), c, op); });
  // long streaks
  let st = ["", "", ""]; for (let i = 0; i < 84; i++) { const h = h2(i, 71), z = go(i, h2(i, 72)); if (Math.abs(z) > 1.88) continue; const R = 420 + 330 * h2(i, 73), y = lerp(230, gy + 40, h) + 0 * z, l = 0.16 + 0.34 * h2(i, 74), ti = (h2(i, 76) - 0.5) * 200, P = [0, 0.33, 0.66, 1].map((e) => at(z - l * e, y + ti * Math.sin(z - l * e), R)), w = 3 + 9 * h2(i, 75) ** 2, N = P.length; st[i % 3] += poly([...P.map(([a, b], j) => [a, b - w * Math.sin(Math.PI * (0.12 + 0.8 * (1 - j / (N - 1))) * 0.9)]), ...P.slice().reverse()]); }
  s += pth(st[0], M.snowL, 0.9) + pth(st[1], pale, 0.85) + pth(st[2], M.iceL, 0.75);
  // flakes, pulled long by the wind
  let f = ["", ""]; for (let i = 0; i < 420; i++) { const z = go(i, h2(i, 81)); if (Math.abs(z) > 1.88) continue; const R = 330 + 430 * h2(i, 82), p = at(z, lerp(150, gy + 90, h2(i, 83)) + 30 * Math.sin(z * 3 + i), R), r = 3.5 + 14 * h2(i, 84) ** 2.2, a = -0.17 * Math.sin(z), l = r * (1.6 + 1.6 * h2(i, 85)), c = Math.cos(a), q = Math.sin(a); f[i % 3 ? 0 : 1] += poly([[-l, 0], [-l * 0.3, -r * 0.8], [l * 0.7, -r * 0.6], [l, r * 0.1], [l * 0.4, r * 0.8], [-l * 0.4, r * 0.6]].map(([x, y]) => [p[0] + x * c - y * q, p[1] + x * q + y * c])); }
  s += pth(f[1], M.snow, 0.95) + pth(f[0], mix(M.snowL, "#ffffff", 0.4));
  // splinters of ice and torn lumps of its snow, with ink
  let i1 = "", i2 = "", i3 = ""; for (let i = 0; i < 46; i++) { const z = go(i, 0.1 + 0.8 * h2(i, 91)); if (Math.abs(z) > 1.88) continue; const p = at(z, lerp(300, gy - 40, h2(i, 92)), 300 + 380 * h2(i, 93)), l = 20 + 58 * h2(i, 94) ** 1.6, a = 6 * h2(i, 95) + 5 * g * (h2(i, 96) - 0.5), w = l * (0.16 + 0.16 * h2(i, 97)), c = Math.cos(a), q = Math.sin(a), F = ([x, y]) => [p[0] + x * c - y * q, p[1] + x * q + y * c], O = [[-l, 0.1 * w], [-0.2 * l, -w], [l, -0.2 * w], [0.3 * l, w]].map(F); i1 += poly(O); i2 += poly([O[0], O[1], F([0.1 * l, 0]), O[3]]); i3 += poly([O[0], F([0.1 * l, 0]), O[2]], false); }
  s += strk(i1, E.ink, 6) + pth(i1, M.iceL) + pth(i2, M.iceD, 0.85) + strk(i3, M.iceLL, 2.6);
  let lm = "", ls = ""; for (let i = 0; i < 13; i++) { const z = go(i, 0.15 + 0.7 * h2(i, 101)); if (Math.abs(z) > 1.88) continue; const p = at(z, lerp(420, gy - 100, h2(i, 102)), 380 + 300 * h2(i, 103)), r = 16 + 24 * h2(i, 104), O = Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU, m = 0.75 + 0.5 * h2(i, j, 5); return [p[0] + Math.cos(a) * r * 1.5 * m, p[1] + Math.sin(a) * r * m]; }); lm += path(O); ls += path([O[0], O[1], O[2], O[3], O[4], [p[0], p[1] + r * 0.2]]); }
  void mid; return s + strk(lm, E.ink, 6) + pth(lm, mix(M.snowL, "#ffffff", 0.35)) + pth(ls, M.snow, 0.9);
}
// snow flung off in the turn: arcs round the body
function flung(u, st, gy) { const e = Math.sin(Math.PI * clamp(u / 0.95)) ** 0.8; if (e < 0.03) return ""; let a = "", b = "", f = ""; for (let i = 0; i < 9; i++) { const y = lerp(420, gy - 120, h2(i, 21)), r = lerp(300, 620, h2(i, 22)), a0 = -2.6 + u * 5.2 + h2(i, 23) * 1.6, sp = 0.9 * e, C = Array.from({ length: 6 }, (_, q) => { const z = a0 - sp * q / 5; return [540 + Math.sin(z) * r, y + Math.cos(z) * r * 0.2]; }), w = 26 * e * (0.5 + h2(i, 24)); const up = C.map(([x, y2], q) => [x, y2 - w * Math.sin(Math.PI * (q + 0.4) / 5.8)]); const d = path([...up, ...C.slice().reverse()]); if (i % 3) a += d; else b += d; for (let q = 0; q < 6; q++) { const p = C[q], z = 5 + 9 * h2(i, q, 3); f += poly([[p[0] - z, p[1] - 30 * h2(i, q)], [p[0], p[1] - z - 30 * h2(i, q)], [p[0] + z, p[1] - 30 * h2(i, q)], [p[0], p[1] + z - 30 * h2(i, q)]]); } } return pth(a, "#ffffff", 0.85 * e) + pth(b, mix(M.snowL, M.iceL, 0.4), 0.8 * e) + pth(f, "#ffffff", e); }
// the front edge of the heap: a low bank of snow with a few plates in it, drawn OVER whoever stands in the heap. u 0..1 = it rises with the heap
export function heapRim(o = {}) {
  const q = (o.w ?? 460) / 460, x = o.x ?? 540, y = o.y ?? 1650, u = ease(clamp(o.u ?? 1)), k = 420, F = (a, b) => [x + a * q, y + b * q * lerp(0.25, 1, u)], lit = { warm: o.lit ?? 0, from: o.lamp, reach: 1.1 }; if (u <= 0.01) return "";
  const plate = (P, sd) => { const O = chip(P.map(([a, b]) => F(a, b)), { k, seed: sd, a: 0.02 }), th = O.map(([a, b]) => [a + 3, b + 11]); return inkOf(th, k) + pth(poly(th), M.iceD) + facets(O, { k, seed: sd, size: 0.17, ...lit }); }, top = mix(M.snowL, "#ffffff", 0.6), mdl = mix(M.snowL, M.iceL, 0.4);
  const T = [[-236, 10], [-200, -22], [-150, -44], [-96, -58], [-40, -84], [6, -70], [58, -92], [104, -66], [152, -48], [204, -20], [236, 12]], d = path([...T.map((p) => F(...p)), F(150, 30), F(0, 38), F(-150, 30)]), lo = path([...T.map(([a, b], i) => F(a + 8, b + 26 + 12 * h2(i, 5))), F(260, 60), F(-260, 60)]);
  return plate([[-176, 0], [-204, -116], [-138, -176], [-78, -104], [-84, 0]], 61) + plate([[58, 0], [54, -110], [104, -172], [168, -134], [172, 0]], 62) + plate([[-74, 0], [-70, -98], [-18, -136], [30, -108], [34, 0]], 63) + inkOf(T.slice(1, -1).map((p) => F(...p)).concat([F(150, 30), F(0, 38), F(-150, 30)]), k, { w: 5 }) + pth(d, top) + clipTo(d, pth(lo, mdl)) + icicles([[-206, -16, 84, 142], [206, -14, 78, 222]].map(([a, b, l, an]) => { const p = F(a, b); return { x: p[0], y: p[1], len: l * u, w: 13, ang: an }; }), { k, seed: 2 });
}
// what is left: plates, the three faces looking up, neck pieces, the hat-less straw, snow, steam
export function heap(o = {}) {
  const w = o.w ?? V.BREAK.heap.w, x = o.x ?? V.BREAK.heap.x, y = o.y ?? V.BREAK.heap.y, u = o.u ?? 1, t = o.t ?? 0, q = w / 860, F = (a, b) => [x + a * q, y + b * q], k = 420 * q, lit = { warm: o.lit ?? 0, from: o.lamp, reach: 1.1 }; if (u <= 0) return ""; let s = "";
  const LAND = { 6: 0.34, 7: 0.2, 10: 0.46 }, fall = (i, svg) => { const a = LAND[i] ?? 0.55 * h2(i, 91), v = clamp((u - a) / 0.3); if (v <= 0) return ""; const h = LAND[i] ? 46 * Math.sin(Math.PI * v) * (1 - v) : (1 - v) ** 2 * 520 * (1 - v * 0.2), hop = 0; return h > 0.5 ? `<g transform="translate(0 ${num(-h + hop)}) rotate(${num((1 - v) * 9 * (h2(i, 5) - 0.5))} ${num(x)} ${num(y)})">${svg}</g>` : svg; };
  const sn = ease(clamp(u / 0.4)), mound = (h, a, sd, col, c2) => { const T = Array.from({ length: 11 }, (_, i) => { const z = i / 10; return F(lerp(-a, a, z), -h * sn * Math.sin(Math.PI * z) ** 0.7 * (0.75 + 0.5 * h2(sd, i))); }), d = path([...T, F(a * 0.7, 34), F(0, 44), F(-a * 0.7, 34)]); return inkOf(d, k, { w: lineW(k) }) + pth(d, col) + clipTo(d, pth(path([...T.map((p) => [p[0] + 14, p[1] + 26 * q]), F(a, 60), F(-a, 60)]), c2)); };
  const top = mix(M.snowL, "#ffffff", 0.6), mdl = mix(M.snowL, M.iceL, 0.4), tube = (a, b, c, r, sd) => { const T = iceTube([F(...a), F(...b), F(...c)], () => r * q, { k, seed: sd, gap: 0.3, ink: 0, size: 0.2, chips: 0.12, ...lit }), e = T.at(0.985), P = Array.from({ length: 9 }, (_, i) => { const an = i / 9 * TAU, z = r * q * (0.82 + 0.2 * h2(sd, i)); return [e.x + e.nx * Math.cos(an) * z + e.tx * Math.sin(an) * z * 0.4, e.y + e.ny * Math.cos(an) * z + e.ty * Math.sin(an) * z * 0.4]; }); return inkOf(T.outline, k) + T.svg + inkOf(P, k, { w: lineW(k) * 0.8 }) + pth(poly(P), M.gap) + strk(poly(P), M.iceL, 0.03 * k) + strk(poly(P), M.iceLL, 0.012 * k); };
  const plate = (P, sd, m = {}) => { const O = chip(P.map(([a, b]) => F(a, b)), { k, seed: sd, a: 0.02 }), th = O.map(([a, b]) => [a + 3 * q, b + 13 * q]); return inkOf(th, k) + pth(poly(th), M.iceD) + facets(O, { k, seed: sd, size: 0.2, ...lit, ...m }); };
  const msk = (kind, a, b, h, roll, yaw, sq, sd) => { const c = F(a, b); return `<g transform="translate(${num(c[0])} ${num(c[1])}) scale(1 ${sq})">${mask(kind, { x: 0, y: 0, k: h * q, roll, yaw, crack: 1, warm: (o.lit ?? 0) * 0.5, detail: 0.6 }).svg}</g>`; };
  s += mound(118, 430, 3, top, mdl);
  s += fall(1, tube([-330, -34], [-230, -128], [-90, -170], 52, 91)) + fall(2, tube([330, -40], [250, -110], [150, -150], 46, 92)) + fall(3, plate([[-60, -90], [-10, -215], [70, -232], [110, -120], [40, -70]], 93, { inside: sunk(...F(35, -160), 90 * q, 8) })) + fall(4, plate([[120, -80], [190, -205], [262, -190], [250, -70]], 94, { gap: 0.2 }));
  s += fall(5, straw([F(-250, -120), F(-60, -140), F(40, -60), F(20, -12), F(-250, -6), F(-330, -50)], { k: k * 0.8, seed: 9, tiers: 2, quills: 0.4, dir: 60, ice: 0.6 }));
  s += fall(6, msk("woman", 170, -86, 190, 64, 12, 0.72, 2)) + fall(7, msk("man", -190, -100, 214, -72, -14, 0.74, 1)) + fall(8, plate([[-400, -8], [-372, -84], [-300, -70], [-292, 0]], 95)) + fall(9, plate([[288, -4], [300, -76], [372, -64], [404, 6]], 96)) + fall(10, msk("girl", -10, -62, 158, 18, 10, 0.78, 3));
  if (u > 0.5) s += [[-120, -46, 120], [96, -40, 96], [250, -34, 70], [-262, -36, 80]].map(([a, b, l], i) => { const p = F(a, b), an = (i % 2 ? -1 : 1) * (100 + 34 * h2(i, 8)); return icicles([{ x: p[0], y: p[1], len: l * q, w: 11 * q, ang: an }], { k, seed: i }); }).join("");
  const lp = Array.from({ length: 13 }, (_, i) => F(lerp(-440, 440, i / 12), -(18 + 34 * h2(4, i)) * sn)), d = path([...lp, F(300, 48), F(0, 56), F(-300, 48)]); s += pth(d, top) + strk(path(lp, false), mdl, 7 * q) + clipTo(d, pth(path([...lp.map((p, i) => [p[0], p[1] + (22 + 14 * h2(6, i)) * q]), F(440, 90), F(-440, 90)]), mdl));
  if (o.steam ?? 1) { let st = ""; for (let i = 0; i < 7; i++) { const ph = (t * 0.28 + h2(i, 41)) % 1, bx = lerp(-300, 300, h2(i, 42)), z = Math.sin(Math.PI * ph) * 15 * clamp(u * 1.4 - 0.4); if (z < 1) continue; const N = 7, C = Array.from({ length: N }, (_, e) => F(bx + (8 + 5 * e) * Math.sin(e * 0.9 - ph * 5 + i * 2), -120 - 300 * ph - e * 34)), w2 = (e) => z * q * Math.sin(Math.PI * (e + 0.25) / (N - 0.5)); st += path([...C.map((p, e) => [p[0] - w2(e), p[1]]), ...C.map((p, e) => [p[0] + w2(e), p[1]]).reverse()]); } s += pth(st, E.breath ?? "#ffffff", 0.3); }
  return s;
}

// ---------- 5. the inserts
// STICK: palm above right, thumb behind the wood, three lobes come over it one after the other
export function stickClaw(o = {}) {
  const S = V.STICK.stick, k = o.k ?? 520, x = o.x ?? 720, y = o.y ?? S.y, u = clamp(o.u ?? 1), come = ease(clamp(o.come ?? u / 0.22)), t = o.t ?? 0, off = [(1 - come) * 1.25 * k, -(1 - come) * 0.5 * k], q = (a, b) => [x + a * k + off[0], y + b * k + off[1]], lit = { warm: o.lit ?? 0, from: o.lamp ?? [V.STICK.lantern.x, V.STICK.lantern.y], reach: 1.5 }, g = (i) => ease(clamp((u - 0.24 - 0.2 * i) / 0.26));
  const mx = (A, B, v) => A.map((p, i) => [lerp(p[0], B[i][0], v), lerp(p[1], B[i][1], v) - Math.sin(v * Math.PI) * 0.035 * (i / 5)]), lobe = (A, B, v, sd, w) => { const C = mx(A, B, v).map((p) => q(...p)), T = iceTube(C, (s) => k * (s < 0.5 ? lerp(w, w * 0.8, s / 0.5) * (1 + 0.08 * Math.sin(s * 18)) : w * 0.55 * Math.pow(1 - (s - 0.5) / 0.5, 0.75) + 0.002), { k, seed: sd, len: 0.95, step: 0.07, tip: true, ink: 0, gap: 0, size: 0.11, asp: 1.8, wRef: 0.06, deepW: 0.6, ...lit }), z = T.at, hl = [z(0.55), z(0.72), z(0.88)].map((p) => [p.x - p.nx * 0.012 * k, p.y - p.ny * 0.012 * k]); return { ...T, svg: T.svg + strk(poly(hl, false), "#ffffff", 0.008 * k, 0.9) }; };
  // [root .. tip]: open = lifted and spread, shut = over the front of the wood, the icicle hooks under it
  const L1 = lobe([[0.0, -0.2], [-0.15, -0.3], [-0.29, -0.3], [-0.43, -0.22], [-0.56, -0.08], [-0.66, 0.1]], [[0.0, -0.2], [-0.13, -0.25], [-0.235, -0.16], [-0.25, 0.0], [-0.21, 0.15], [-0.08, 0.28]], g(0), 51, 0.075);
  const L2 = lobe([[0.12, -0.18], [0.02, -0.2], [-0.1, -0.16], [-0.22, -0.04], [-0.31, 0.12], [-0.36, 0.32]], [[0.12, -0.18], [0.02, -0.2], [-0.07, -0.13], [-0.085, 0.02], [-0.05, 0.17], [0.08, 0.31]], g(1), 52, 0.08);
  const L3 = lobe([[0.25, -0.14], [0.17, -0.12], [0.08, -0.04], [0.0, 0.09], [-0.05, 0.24], [-0.06, 0.42]], [[0.25, -0.14], [0.17, -0.15], [0.09, -0.08], [0.075, 0.05], [0.11, 0.19], [0.23, 0.31]], g(2), 53, 0.073);
  const Th = lobe([[0.2, -0.24], [0.08, -0.36], [-0.05, -0.38], [-0.18, -0.34], [-0.3, -0.24], [-0.4, -0.1]], [[0.2, -0.2], [0.06, -0.14], [-0.08, -0.06], [-0.22, 0.02], [-0.33, 0.09], [-0.44, 0.13]], g(0.6), 54, 0.07);
  const PO = chip([[-0.07, -0.14], [-0.06, -0.29], [0.06, -0.38], [0.24, -0.39], [0.4, -0.34], [0.46, -0.22], [0.4, -0.08], [0.29, -0.06], [0.14, -0.1], [0.02, -0.11]].map((p) => q(...p)), { k, seed: 3, a: 0.012 }), palm = { outline: PO, svg: facets(PO, { k, seed: 55, size: 0.17, asp: 1.5, ang: -30, ink: 0, gap: 0.08, inside: sunk(...q(0.2, -0.24), 0.17 * k, 10), ...lit }) }, W = q(0.42, -0.22), sh = [W[0] + 0.95 * k, W[1] - 0.62 * k];
  const fa = iceTube([sh, mid2(sh, W, 0.5), W, q(0.3, -0.24)], (s) => k * lerp(0.17, 0.12, s), { k, seed: 56, gap: 0.3, ink: 0, size: 0.19, ...lit }), capL = [[0.0, -0.33], [0.14, -0.39], [0.3, -0.38], [0.42, -0.32]].map((p) => q(...p)), low = rowOfIcicles([mid2(W, sh, 0.05), mid2(W, sh, 0.7)].map((p) => [p[0] - 0.01 * k, p[1] + 0.13 * k]), { n: 5, len: [0.1 * k, 0.34 * k], seed: 7 });
  // frost along the wood toward her mitten
  let fr = ""; const f = clamp(o.frost ?? 0), x1 = o.frostTo ?? S.x0 + 150, xe = lerp(x - 0.2 * k, x1, f); if (f > 0) { let d = "", e = ""; const n = 34; for (let i = 0; i < n; i++) { const p = lerp(x - 0.16 * k, x1, (i + 0.8 * h2(i, 11)) / n); if (p < xe) continue; const r = h2(i, 3), l = (0.02 + 0.075 * r * r) * k * clamp((p - xe) / 60 + 0.2), sg = h2(i, 12) > 0.48 ? 1 : -1, ln = (h2(i, 13) - 0.75) * 26; d += poly([[p + 7, y - sg * 4], [p + ln, y - sg * (12 + l)], [p - 9, y - sg * 4]]); if (r > 0.45) { e += poly([[p, y - sg * 2], [p + ln * 0.8, y - sg * (8 + l * 0.8)]], false); d += poly([[p - 4, y - sg * 8], [p - 18 - l * 0.4, y - sg * (13 + l * 0.35)], [p - 12, y - sg * 5]]); } } fr = pth(d, M.iceL) + strk(d, E.ink, 2.2, 0.55) + strk(`M${num(x - 0.1 * k)} ${num(y)}L${num(xe)} ${num(y)}`, M.iceL, 24, 0.8) + strk(`M${num(x - 0.1 * k)} ${num(y - 6)}L${num(xe + 10)} ${num(y - 6)}`, M.iceLL, 5) + strk(e, M.iceLL, 2.4); }
  const tips = [L1, L2, L3].map((T) => T.outline[Math.floor(T.outline.length / 2)]);
  return { back: shell([Th], { k }) , under: shell([Th], { k }), frost: fr, front: "", claws: icicles(low, { k, warm: o.lit }) + shell([fa, L3, L2, L1, palm], { k }) + snowCap(capL, { k, h: 0.06 * k, over: 0.03 * k, seed: 4 }), at: { tips, wrist: W, grip: q(0, 0) } };
}
// STEP: low over the snow, three icicles a finger's width behind a heel. x, y = the point the middle tip keeps
export function stepClaw(o = {}) {
  const c = V.STEP.claw, k = o.k ?? 430, x = o.x ?? c.x - 120, y = o.y ?? c.y + 40, t = o.t ?? 0, op = o.open ?? 0.55, a = 158 + 2 * Math.sin(t * 1.7), pr = claw({ x: 0, y: 0, ang: a, side: -1, view: "front", spread: 0.5, open: op, k, log: false, fine: 0 }).at.tips[2], W = [x - pr[0], y - pr[1]];
  const A = arm({ from: [W[0] + 1.1 * k, W[1] - 0.95 * k], to: W, bend: 1, k, w: 0.14, seed: 45, gap: 0.3, claw: { ang: a, side: -1, view: "front", spread: 0.5, open: op, k, long: 1 }, warm: o.lit, from2: o.lamp, owner: "thing.R", edge: true }); return { back: "", front: "", claws: A.svg, at: { tips: A.at.tips, wrist: W } };
}
// PALM: a wall of ice, amber behind it, a hand pressed flat from the inside. slap 0..1 (arrives), slide 0..1, light 0..1 (the lantern passes behind: 0 dark, .5 full, 1 dark)
export function palmWall(o = {}) {
  const h = V.PALM.hand, t = o.t ?? 0, slap = clamp(o.slap ?? 1), sl = o.slide ?? 0, li = clamp(o.light ?? 0.5), on = Math.sin(Math.PI * li) ** 0.7, lx = lerp(-100, 1180, li), ly = 1240, k = h.h, X = h.x, Y = h.y + 34 * sl + (1 - slap) * 26, bg = mix(M.gap, M.iceDD, 0.35), C = [mix(bg, M.iceW, 0.3 * on), mix(bg, M.iceW, 0.62 * on), mix(M.iceW, M.iceWL, 0.35), M.iceWL]; let s = `<rect x="-60" y="-60" width="1200" height="2040" fill="${bg}"/>`;
  if (on > 0.03) s += [1100, 760, 440, 210].map((r, i) => pth(poly(Array.from({ length: 13 }, (_, e) => { const a = e / 13 * TAU, z = r * (0.88 + 0.24 * h2(i, e)); return [lx + Math.cos(a) * z, ly + Math.sin(a) * z * 1.15]; })), i < 2 ? C[i] : mix(bg, C[i], on))).join("");
  // somebody, not only a hand: two eye hollows and an open mouth, very faint, over the fingers
  if (on > 0.03) { const ey = [548, 372], F0 = (L) => path(L.map(([a, b]) => [ey[0] + a * 3.1 + 20 * sl, ey[1] + b * 3.1])), dk = mix(bg, M.iceDD, 0.25); s += pth(F0([[-62, -34], [-34, -70], [6, -80], [44, -66], [66, -26], [64, 40], [44, 96], [0, 120], [-44, 96], [-64, 40]]), mix(M.skinL, M.iceL, 0.6), 0.13 * on) + pth(F0([[-50, -8], [-36, -20], [-16, -16], [-8, -2], [-16, 12], [-36, 14], [-48, 4]]) + F0([[10, -2], [18, -16], [38, -20], [52, -8], [50, 4], [38, 14], [18, 12]]), dk, 0.42 * on) + pth(F0([[-2, 4], [3, 4], [9, 30], [0, 36], [-9, 31]]), dk, 0.2 * on); }
  // the hand: skin, pale and flat where it touches; five soft fingers (a print, the one exception)
  const F = frame(X, Y, -7 + 3 * sl, k * 1.6), P = (L) => path(L.map((p) => F(p[0], p[1]))), palm = [[-0.17, 0.1], [-0.2, -0.04], [-0.14, -0.12], [0, -0.14], [0.14, -0.11], [0.19, 0.0], [0.17, 0.16], [0.1, 0.27], [-0.02, 0.3], [-0.12, 0.24]], FG = [[[-0.14, 0.12], [-0.27, 0.03], [-0.35, -0.08], 0.068], [[-0.115, -0.08], [-0.15, -0.23], [-0.18, -0.35], 0.074], [[0.02, -0.1], [0.03, -0.29], [0.035, -0.43], 0.078], [[0.13, -0.06], [0.175, -0.21], [0.205, -0.32], 0.07]].map((f, i) => { const d = (0.02 + 0.012 * i) * sl; return f.map((p) => Array.isArray(p) ? [p[0], p[1] + d * (p[1] < -0.12 ? 1 : 0)] : p); });
  const skin = mix(M.skinL, M.iceL, 0.5), edge = mix(M.skinS, M.iceDD, 0.45), pale = mix(M.skinL, "#ffffff", 0.4), far0 = mix(bg, edge, 0.55), T = (w) => FG.map((f) => { const c = sample(f.slice(0, 3).map((p) => F(p[0], p[1])), 5); return strk(path(c.filter((_, i) => i % 3 === 0 || i === c.length - 1), false), "@", f[3] * 3.2 * k * w); }).join("");
  const hand = (col, w) => T(w).replaceAll("@", col) + pth(P(palm), col) + (w > 1 ? strk(P(palm), col, (w - 1) * 0.12 * k) : "");
  const wr = P([[-0.135, 0.16], [0.13, 0.16], [0.125, 0.4], [0.15, 0.7], [0.2, 1.9], [-0.21, 1.9], [-0.15, 0.7], [-0.12, 0.4]]);
  if (slap > 0) { const fogR = (r, sd) => path(Array.from({ length: 13 }, (_, e) => { const a = e / 13 * TAU, z = r * k * (0.86 + 0.26 * h2(sd, e)); return [X + Math.cos(a) * z * 0.86, Y - 0.05 * k + Math.sin(a) * z * 1.05]; }));
    s += pth(wr, slap < 1 ? far0 : mix(edge, bg, 0.55)) + (slap < 1 ? "" : pth(P([[-0.135, 0.16], [0.13, 0.16], [0.125, 0.34], [0.135, 0.47], [0.05, 0.43], [-0.03, 0.5], [-0.13, 0.44], [-0.12, 0.34]]), mix(skin, edge, 0.6))) + (slap < 0.6 ? hand(far0, 0.98) : pth(fogR(0.66, 3), M.iceLL, 0.16) + pth(fogR(0.54, 5), M.iceLL, 0.2) + hand(E.ink, 1.2) + hand(edge, 1.05) + hand(skin, 0.86)
      + pth(P([[-0.13, -0.05], [-0.05, -0.09], [0.06, -0.09], [0.13, -0.03], [0.11, 0.03], [0.0, 0.0], [-0.1, 0.03]]), pale, 0.95) + pth(P([[-0.13, 0.08], [-0.06, 0.09], [-0.03, 0.18], [-0.05, 0.25], [-0.11, 0.21]]), pale, 0.95) + pth(P([[0.07, 0.09], [0.14, 0.07], [0.13, 0.17], [0.07, 0.24], [0.04, 0.18]]), pale, 0.95)
      + FG.map((f) => [0.42, 0.98].map((u) => { const c = u > 0.9 ? f[2] : mid2(f[0], f[1], 0.95), a = Math.atan2(f[2][1] - f[1][1], f[2][0] - f[1][0]), r = f[3] * (u > 0.9 ? 0.72 : 0.6); return pth(P(Array.from({ length: 8 }, (_, e) => { const b = e / 8 * TAU, p = Math.cos(b) * r * 1.35, q = Math.sin(b) * r; return [c[0] + p * Math.cos(a) - q * Math.sin(a), c[1] + p * Math.sin(a) + q * Math.cos(a)]; })), pale, 0.95); }).join("")).join("")
      + strk(P([[-0.1, 0.05], [-0.02, 0.06], [0.05, 0.13]]).replace(/z$/i, ""), edge, 0.008 * k, 0.6)); if (sl > 0.05) s += FG.slice(1).map((f) => { const a = F(f[2][0], f[2][1] - 0.02), b = F(f[2][0] - 0.004, f[2][1] - 0.05 - 0.1 * sl); return strk(poly([a, b], false), M.iceLL, f[3] * 1.1 * k, 0.28); }).join(""); }
  // the ice in front of it: clear, cracked, thick at the edges; a star of cracks where the hand hit
  s += facets([[-40, -40], [1120, -40], [1120, 1960], [-40, 1960]], { k: 900, seed: 77, size: 0.36, asp: 1.3, clear: 0.86, bevel: 0.0045, deep: 0, white: 0, ink: 0, at: [540, 960], warm: on * 0.9, from: [lx, ly], reach: 1.1 });
  const rim = (P0, sd) => facets(chip(P0, { k: 600, seed: sd, a: 0.03, n: 3 }), { k: 600, seed: sd, size: 0.2, warm: on, from: [lx, ly], reach: 0.9, tone: -0.12, inside: sd === 5 ? sunk(930, 330, 190, 14) : sd === 6 ? sunk(140, 1640, 200, -12, -1) : "" }); s += rim([[-60, -60], [330, -60], [200, 90], [120, 330], [60, 640], [-60, 760]], 4) + rim([[760, -60], [1140, -60], [1140, 640], [1030, 520], [960, 400], [840, 200]], 5) + rim([[-60, 1330], [70, 1440], [150, 1640], [340, 1790], [420, 1980], [-60, 1980]], 6) + rim([[1140, 1290], [1140, 1980], [700, 1980], [820, 1800], [980, 1650], [1040, 1440]], 7);
  if (slap >= 0.6) { let c = ""; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.3 * h2(i, 1), r0 = 0.5 * k * (0.9 + 0.2 * h2(i, 2)), r1 = r0 + k * (0.12 + 0.36 * h2(i, 3)) * clamp((slap - 0.6) / 0.4), p = (r, e) => [X + Math.cos(a + e) * r * 0.8, Y - 30 + Math.sin(a + e) * r]; c += poly([p(r0, 0), p(lerp(r0, r1, 0.5), 0.07 * (h2(i, 4) - 0.5) * 3), p(r1, 0.03)], false); } s += strk(c, M.iceDD, 9, 0.6) + strk(c, "#ffffff", 4.5, 0.95); }
  const at = F(0, 0); return { back: s, front: "", claws: "", at: { hand: at } };
}
const POSE = { hook, ear, masks, rise, walkAway, far, cape, break: brk };
export function thing(pose, st = {}) { const f = POSE[pose]; if (!f) throw new Error(`bt-thing: no pose "${pose}" (${Object.keys(POSE).join(", ")})`); return f(st); }
