// The wife who never eats: THE ROOM: the farmhouse at night, its hearth and its light. R1 (Opus 5.6), 22 Dec 2026. Geometry = legend-tm-plan.mjs, colours = legend-tm-look.mjs, things = legend-tm-props.mjs.
// ============================== USAGE ==============================
//   import * as TR from "./legend-tm-room.mjs";
//   per frame: TM.resetIds(); TM.mood(...) FIRST; const R = TR.room("BEAM", t, { over: TP.push("BEAM", 1.03, [560, 985]) });
//   VIEWS: BEAM NOSE TOP POST HATCH HEARTH NECK FACE EMPTY COIN DOWN (what each shows + where the people are: TP.VIEWS, TP.headAt).
//   DRAW ORDER (every layer is an svg string, "" when a view has none):
//     R.back   night, walls, thatch, tie beams, door, shelf, the tub at the wall        R.mid  floor, mat, hearth, board, barrel (all behind the people)
//     -> the people on the floor -> R.post (POST only: strands behind it before, strands round its front after it)
//     -> BODY of whoever lies on the beam -> R.beam (the big log; covers the body's lower half) -> R.box (the money box on it) -> HEAD, HANDS and hair of the one on the beam -> R.fish (the dried fish)
//     -> R.front (pot on its hook, steam, a knife in the air) -> R.light (screen: fire glow, dust) -> TM.grade() TM.vignette() TM.grain(). In NOSE the face goes BEHIND R.beam (its chin is hidden by the log).
//   R.at(name) -> { x, y, k (px per cm), tilt, ang } (spread it into a TX prop):  "fire" "pot" "potRim" "hook" "barrel" "barrelRim" "rice" "board" (its middle, top face) "boardFar" "boardNear" "knife" (grip of the drawn knife) "box" "slot" "bowl" (EMPTY: the bowl on the floor)
//        "door" (free edge of the sliding panel) "doorway" "moon" "hole" (HATCH) "tub" "tubRim" "shelf" "post" "fish" (string of the biggest one, index 1) or any [x, y, h] in cm.
//   R.beamY(X) -> { top, bottom } screen y of the beam's edges at screen x X: lay hands, hair, box and the sprig on it.        R.cam the camera.  R.S the furniture (cm).  R.tub = { back, front } in DOWN (he falls between them; R.mid holds the whole tub too: with tubLayer: true it does not).
//   o: over            camera override: TP.push(...). Give the same to TP.headAt.
//      tub             true | false (22, 38: gone; a pale round shape on the wall and a dust ring) | "under" (23B: view DOWN)          tubLayer true: DOWN without the tub in mid (draw R.tub yourself)
//      box true | false        boxOpts = TX.box keys          bowl true | false (EMPTY)
//      barrel          0..1 how full (default .92)   scrape 0..1 phase of the strand scraping round   tip 0..1 the barrel leans over to us and shows its bottom (7: barrel 0, tip 1)
//      door 0..1       the paper door that the view shows slides open (default .5; EMPTY 1, 18B 0 -> 1)          fire 0..1 (default by the mood: cosy .95, embers .6)
//      knife           undefined = lies on the board | u 0..1 = in the air over the board, 0 up, 1 its edge in the board (one strike = 0 -> 1 -> 0) | null = not there (somebody holds it: TX.knife)
//      fishSkip        index of the fish that is NOT drawn (6: the biggest = 1, draw it with TX.fish at R.at("fish"))       pot false = no pot        leafOnFloor true (38)       last true = BEAM with the roles swapped (38: hearth right, no box)
//      wallHair true   23C: the wood and thatch are hair: the room draws nothing itself, R.wallHair = { beam, thatch } = clip paths (d) of those two surfaces for the wife's file.
//   TR.rimFrom(view, o) -> { x, y, col, a, warm } where the light stands on screen, for the figures' rim (HATCH: the moon hole).
// All geometry goes through the plan's camera: a push stays one solid room. t only moves coals, flames, steam, dust, fish. No random, no clock. 50-200 KB per view.
import * as TM from "./legend-tm-look.mjs";
import * as TP from "./legend-tm-plan.mjs";
import * as TX from "./legend-tm-props.mjs";
const { M, E, hash, mix, clamp, lerp } = TM;
const { r1, jt, fill, line, clip, ink, poly, crv, lashing } = TX;
const TAU = Math.PI * 2;
const grad = (cx, cy, r, stops, sq = 1) => { const id = TM.uid("g"); return { id, def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(cx)}" cy="${r1(cy / sq)}" r="${r1(r)}"${sq !== 1 ? ` gradientTransform="scale(1 ${sq})"` : ""}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>` }; };
const lin = (x0, y0, x1, y1, stops) => { const id = TM.uid("g"); return { id, def: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>` }; };
const full = (g, blend, a) => `${g.def}<rect width="1080" height="1920" fill="url(#${g.id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}${a != null ? ` opacity="${a}"` : ""}/>`;
// file weight only: the round caps go to the layer's group, an outline used 2-4 times (fill, clip, ink) is written once
const slim = (s) => { if (!s) return ""; s = s.replaceAll(' stroke-linecap="round" stroke-linejoin="round"', "").replaceAll(' stroke-linejoin="round" stroke-linecap="round"', "").replaceAll(' fill="none"', ""); const n = new Map(); for (const m of s.matchAll(/ d="([^"]{60,})"/g)) n.set(m[1], (n.get(m[1]) ?? 0) + 1); const ids = new Map(); let defs = ""; for (const [d, c] of n) if (c > 1) { const id = TM.uid("d"); ids.set(d, id); defs += `<path id="${id}" d="${d}"/>`; }
  s = s.replace(/<path ([^>]*?)d="([^"]{60,})"/g, (m, a, d) => (ids.has(d) ? `<use ${a}href="#${ids.get(d)}"` : m)); return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${defs ? `<defs>${defs}</defs>` : ""}${s}</g>`; };
const PIT = 5;   // depth of the ash bed, cm

function context(view, t, o) {
  const cam = TP.camera(view, o.over ?? {}), cam0 = TP.camera(view), S = TP.setOf(view, !!o.last), fire = clamp(o.fire ?? 1.15 - 0.6 * TM.threat()) * (1 + 0.045 * Math.sin(t * 5.1) + 0.03 * Math.sin(t * 11.7 + 1));
  const seen = (q, m = 30) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of q) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return b > -m && a < 1080 + m && d > -m && c < 1920 + m; };
  const pd = (P3) => { const q = cam.poly(P3); return q.length < 3 || !seen(q) ? "" : poly(q); };
  const pr = (P) => { const q = cam.project(P); return [q.x, q.y]; };
  const seg = (A, B) => { const da = cam.depth(A), db = cam.depth(B); if (da < 14 && db < 14) return ""; if (da < 14) A = A.map((v, i) => lerp(v, B[i], (14.5 - da) / (db - da))); else if (db < 14) B = B.map((v, i) => lerp(v, A[i], (14.5 - db) / (da - db))); const a = pr(A), b = pr(B); return seen([a, b], 4) ? poly([a, b], false) : ""; };
  const sAt = (P) => cam.F / Math.max(14, cam.depth(P)), iw = (P, cm = 0.62) => clamp(sAt(P) * cm, 2.6, 8);
  const s0 = (P) => cam0.F / Math.max(14, cam0.depth(P));      // scale before any push: every decision about HOW MUCH detail uses this, so nothing pops while the camera moves
  const lookDown = (cam.v.pitch || 0) > 30;
  return { view, cam, S, t, o, fire, seen, pd, pr, seg, sAt, s0, iw, lookDown, soft: !!TP.VIEWS[view].soft, north: cam.v.yaw === -90 && !lookDown };
}
const plane = (O, U, V) => (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v, O[2] + U[2] * u + V[2] * v];
const NW = plane([0, 0, 0], [1, 0, 0], [0, 0, 1]), FLO = plane([0, 0, 0], [1, 0, 0], [0, 1, 0]);
const EW = (x) => plane([x, 0, 0], [0, 1, 0], [0, 0, 1]);
const rect = (pl, u0, v0, u1, v1) => [pl(u0, v0), pl(u1, v0), pl(u1, v1), pl(u0, v1)];
// a hand-cut blob on a plane, in cm
const blob = (X, pl, u, v, ru, rv, seed, n = 14, a = 0.1) => { const q = Array.from({ length: n }, (_, i) => { const an = i / n * TAU, k = 1 + jt(seed + i * 3, a); return pl(u + ru * k * Math.cos(an), v + rv * k * Math.sin(an)); }); if (q.some((p) => X.cam.depth(p) < 14)) return X.pd(q); const s = q.map(X.pr); return X.seen(s) ? crv(s, true) : ""; };
// ---------------------------------------------------------------- a round timber from A to B. seeds sit in cm along it, so a push never re-deals the grain
function log(X, A, B, r, { seed = 1, col = M.beam, dark = M.beamD, lit = M.beamLit, litA = 0.8, side = 1, n = 5, cell = 40, wob = 0.05, w = null, cap = null, knots = 0.3, shade = 0.75 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), P = (c) => A.map((a, i) => lerp(a, B[i], c / L));
  let c0 = 1e9, c1 = -1e9; const st = Math.max(1, L / 160); let good = null, pv = null;
  for (let c = 0; c <= L; c += st) { const p = P(c); if (X.cam.depth(p) < 14.5) { pv = null; continue; } const q = X.pr(p), rr = r * X.sAt(p) + 20; if (q[0] > -rr - 260 && q[0] < 1340 + rr && q[1] > -rr - 260 && q[1] < 2180 + rr) { c0 = Math.min(c0, c); c1 = Math.max(c1, c); } if (pv && Math.hypot(q[0] - pv[0], q[1] - pv[1]) > 0.5) good = [q[0] - pv[0], q[1] - pv[1]]; pv = q; }
  if (c1 <= c0 || !good) return { svg: "", fn: null };
  const gl = Math.hypot(...good); let nx = -good[1] / gl, ny = good[0] / gl; if (Math.abs(ny) > 0.3 ? ny < 0 : nx < 0) { nx = -nx; ny = -ny; }
  const noise = (c, k) => Math.sin(c / 23 + seed * 1.7 + k) * 0.6 + Math.sin(c / 9.3 + seed + k * 2.1) * 0.4;
  const f = (c, v) => { const p = P(c), q = X.pr(p), rr = r * X.sAt(p) * (v + wob * noise(c, v > 0 ? 0 : 3) * Math.abs(v) + wob * 0.6 * noise(c * 0.5, 7)); return [q[0] + nx * rr, q[1] + ny * rr]; };
  const big0 = r * X.s0(P(L / 2)), G = big0 > 60 ? 6 : big0 > 24 ? 10 : 15, cs = []; for (let c = Math.max(0, Math.floor(c0 / G) * G); c < Math.min(L, c1 + G); c += G) cs.push(c); cs.push(Math.min(L, Math.max(c1, cs.at(-1) + 0.01)));
  const rib = (v0, v1, j0 = 0, j1 = 0) => poly([...cs.map((c) => f(c, v0 + j0 * noise(c, 4))), ...cs.slice().reverse().map((c) => f(c, v1 + j1 * noise(c * 1.7, 5)))]);
  const d = `${crv(cs.map((c) => f(c, -1)))}L${crv(cs.slice().reverse().map((c) => f(c, 1))).slice(1)}Z`, W = w ?? X.iw(P((c0 + c1) / 2)), big = r * X.sAt(P((c0 + c1) / 2));
  let g = "", g2 = "", kn = ""; const i0 = Math.floor(c0 / cell) - 1, i1 = Math.ceil(c1 / cell);
  for (let i = i0; i <= i1; i++) { for (let j = 0; j < n; j++) { const sd = seed * 13 + i * 31 + j * 7, a = (i + hash(sd)) * cell, len = cell * (0.5 + 1.1 * hash(sd + 1)), v = -0.9 + 1.8 * (j + hash(sd + 2)) / n, m = clamp(Math.round(len * big0 / r / 60), 2, 8), q = []; if (a + len < c0 || a > c1) continue; for (let z = 0; z <= m; z++) { const c = a + len * z / m; if (c >= c0 - 2 && c <= c1 + 2) q.push(f(clamp(c, 0, L), v + 0.07 * noise(c * 1.6, j))); } if (q.length > 1 && X.seen(q, 10)) { if (hash(sd + 5) < 0.3) g2 += crv(q); else g += crv(q); } }
    if (hash(seed + i * 17) < knots && big0 > 20) { const c = (i + 0.5) * cell, v = jt(seed + i * 19, 0.4), kk = r * 0.3; if (c > c0 && c < c1) for (const e of [0.4, 1]) kn += crv(Array.from({ length: 8 }, (_, z) => { const a = z / 8 * TAU; return f(c + kk * 2.1 * e * Math.cos(a) * (1 + jt(z, 0.15)), v + 0.26 * e * Math.sin(a)); }), true); } }
  const s = fill(d, col) + clip(d, fill(rib(-side * 1.1, -side * 0.38, 0, 0.13), dark, shade) + fill(rib(side * 0.42, side * 1.1, 0.12, 0), lit, litA) + (big0 > 26 ? fill(rib(side * 0.74, side * 0.88, 0.05, 0.05), mix(lit, E.flame, 0.3), litA * 0.7) : "") + line(g, dark, Math.max(1.3, W * 0.42), 0.95) + line(g2, mix(col, lit, 0.7), Math.max(1.2, W * 0.36), 0.8) + line(kn, dark, Math.max(1.4, W * 0.5)));
  return { svg: s + ink(d, W, seed), fn: f, d, cs, W, P };
}
const lashAt = (lg, c, cm, n, seed) => (lg.fn ? lashing((u, o) => lg.fn(c + o * cm, (u * 2 - 1) * 1.07), n, Math.hypot(lg.fn(c + cm, 0)[0] - lg.fn(c, 0)[0], lg.fn(c + cm, 0)[1] - lg.fn(c, 0)[1]), seed) : "");
// ---------------------------------------------------------------- the paper door and the night in it: pl(u, v), opening u0..u1, height H
function doorway(X, pl, u0, u1, H, open, seed, moon = true) {
  const { pd, seg } = X, w = u1 - u0, hole = pd(rect(pl, u0, 0, u1, H)); if (!hole) return "";
  const W = X.iw(pl((u0 + u1) / 2, H / 2)), c = X.pr(pl(u0, H)), e = X.pr(pl(u0, 0)), g = lin(c[0], c[1], c[0], e[1], [[0, M.night], [0.55, mix(M.night, M.night2, 0.55)], [1, M.night2]]);
  let n = `${g.def}<path d="${hole}" fill="url(#${g.id})"/>`;
  const mu = u1 - 0.27 * w, mv = 0.74 * H, mr = w * 0.115;
  if (moon) n += fill(blob(X, pl, mu, mv, mr * 2.7, mr * 2.7, seed, 12, 0.05), M.night2, 0.5) + fill(blob(X, pl, mu, mv, mr * 1.6, mr * 1.6, seed + 3, 12, 0.04), M.paper, 0.35) + fill(blob(X, pl, mu, mv, mr, mr, seed + 5, 14, 0.02), M.moonDisc) + fill(blob(X, pl, mu - mr * 0.25, mv + mr * 0.2, mr * 0.28, mr * 0.2, seed + 6, 8, 0.1), M.paper, 0.3);
  n += fill(blob(X, pl, u0 + w * 0.4, 0, w * 0.7, H * 0.2, seed + 8, 16, 0.12), M.hill);
  let lf = "", st = ""; for (let i = 0; i < 5; i++) { const bu = u0 + w * (0.3 + 0.17 * i), th = H * (0.36 + 0.22 * hash(seed + i)), ln = jt(seed + i * 3, w * 0.14); st += seg(pl(bu, 0), pl(bu + ln, th)); for (let j = 0; j < 7; j++) { const v = th * (0.25 + j * 0.12), u = bu + ln * v / th, sd = j % 2 ? 1 : -1, a = 0.5 + 0.4 * hash(i * 9 + j), L = w * 0.13; const A = X.pr(pl(u, v)), B = X.pr(pl(u + sd * L * Math.cos(a), v + L * Math.sin(a))), nx = -(B[1] - A[1]) * 0.28, ny = (B[0] - A[0]) * 0.28; lf += `M${r1(A[0])},${r1(A[1])}Q${r1((A[0] + B[0]) / 2 + nx)},${r1((A[1] + B[1]) / 2 + ny)} ${r1(B[0])},${r1(B[1])}Q${r1((A[0] + B[0]) / 2 - nx)},${r1((A[1] + B[1]) / 2 - ny)} ${r1(A[0])},${r1(A[1])}Z`; } }
  n += line(st, M.leafD, W * 0.7) + fill(lf, M.leafD);
  // the sliding panel: slides toward u0
  const off = -clamp(open) * w * 0.98, a = u0 + off, b = u1 + off, fr = w * 0.055; const pp = pd(rect(pl, a, 0, b, H));
  let p = ""; if (pp) { const q = pd(rect(pl, a, H * 0.16, b, H)); let bars = "", hb = ""; for (let i = 1; i < 5; i++) bars += seg(pl(lerp(a, b, i / 5), H * 0.16), pl(lerp(a, b, i / 5), H)); for (let i = 1; i < 8; i++) hb += seg(pl(a, lerp(H * 0.16, H, i / 8)), pl(b, lerp(H * 0.16, H, i / 8)));
    p = fill(pp, M.paperD) + clip(pp, fill(blob(X, pl, a + w * 0.62, H * 0.62, w * 0.5, H * 0.34, seed + 21, 14, 0.12), M.paper, 0.6) + fill(blob(X, pl, a + w * 0.7, H * 0.7, w * 0.25, H * 0.2, seed + 25, 12, 0.12), mix(M.paper, M.moonDisc, 0.5), 0.4) + fill(pd(rect(pl, a, 0, b, H * 0.15)), M.paperBar) + line(bars, M.paperBar, W * 1.05) + line(hb, M.paperBar, W * 0.75) + [[a, 0, a + fr, H], [b - fr, 0, b, H], [a, H - fr, b, H], [a, H * 0.13, b, H * 0.13 + fr]].map((z) => { const zz = pd(rect(pl, ...z)); return fill(zz, mix(M.paperBar, M.paperD, 0.18)) + line(zz, M.ink, W * 0.5); }).join("")) + line(pp, M.ink, W); }
  // frame: head and jambs, sill
  const J = [[u0 - 3.5, 0, u0, H + 4], [u1, 0, u1 + 3.5, H + 4], [u0 - 5, H, u1 + 5, H + 5]].map((z, i) => { const zz = pd(rect(pl, ...z)); return fill(zz, i === 1 ? mix(M.post, M.paperD, 0.35) : M.postD) + ink(zz, W * 0.8, i + seed); }).join("");
  const sill = pd(rect(pl, u0 - 5, 0, u1 + 5, 2.6));
  return clip(hole, n) + J + clip(pd(rect(pl, u0 - w * 1.05, 0, u1 + 0.5, H)), p) + fill(sill, M.postD) + line(sill, M.ink, W * 0.7);
}
// ---------------------------------------------------------------- walls
function walls(X) {
  const { S, pd, seg, o } = X; let s = ""; const EA = S.eave;
  const wl = (pl, u0, u1, seed, pool, dim = 0) => {
    const d = pd(rect(pl, u0, 0, u1, EA)); if (!d) return ""; let q = "", mk = "", mk2 = "", cr = "", tr = "";
    for (let i = 0; i < 9; i++) q += fill(blob(X, pl, lerp(u0, u1, hash(seed + i * 7)), EA * hash(seed + i * 7 + 1), 20 + 26 * hash(seed + i), 12 + 18 * hash(seed + i * 2), seed + i * 17, 12, 0.22), i % 2 ? M.wallLit : M.wallD, i % 2 ? 0.2 : 0.3);
    if (pool) for (const [r, a, c] of (X.soft ? [[1.6, 0.16, M.wallLit], [1.3, 0.16, M.wallLit], [1.04, 0.16, M.wallLit], [0.8, 0.16, M.wallLit]] : [[1.4, 0.2, M.wallLit], [1.06, 0.34, M.wallLit], [0.74, 0.42, mix(M.wallLit, E.flame, 0.15)], [0.42, 0.3, mix(M.wallLit, E.flame, 0.5)]])) q += fill(blob(X, pl, pool.u, pool.v, pool.r * r, pool.r * r * 0.86, seed + 50 + r * 10, 18, 0.055), c, a * Math.min(1, X.fire + 0.12));
    const cell = X.north ? 16 : 20; for (let i = Math.floor(u0 / cell); i < u1 / cell; i++) for (let k = 0; k < EA / cell; k++) { const h0 = seed + i * 13.7 + k * 5.3; for (let z = 0; z < 4; z++) { const u = (i + hash(h0 + z * 3)) * cell, v = (k + hash(h0 + z * 5)) * cell, an = jt(h0 + z, 1.4), L = 1 + 2.2 * hash(h0 + z * 7); if (v > 28 && v < EA && (z % 2 || X.s0(pl(u, v)) > 4.6)) { const g = seg(pl(u, v), pl(u + L * Math.cos(an), v + L * Math.sin(an))); if (z < 3) mk += g; else mk2 += g; } } if (hash(h0 + 91) < 0.15 && X.s0(pl((i + 0.5) * cell, (k + 0.5) * cell)) > 3) { const u = (i + 0.5) * cell, v = (k + 0.5) * cell, R = 9 + 9 * hash(h0 + 4), a = hash(h0 + 8) * TAU, q3 = Array.from({ length: 5 }, (_, z) => pl(u + R * Math.cos(a + z * 0.32), v + R * 0.7 * Math.sin(a + z * 0.32))); if (q3.every((p) => X.cam.depth(p) > 15)) { const q2 = q3.map(X.pr); if (X.seen(q2)) tr += crv(q2); } } }
    for (let i = 0; i < 6; i++) { let u = lerp(u0, u1, hash(seed + i * 29)), v = EA * (i % 2 ? 0.98 : 0.4 + 0.3 * hash(i)), c = []; for (let z = 0; z < 6; z++) { const P = pl(u, v); if (X.cam.depth(P) > 15) c.push(X.pr(P)); u += jt(seed + i * 5 + z, 6); v -= 4 + 4 * hash(seed + i + z * 3); } if (c.length > 2 && X.seen(c)) cr += poly(c, false); }
    const W = X.iw(pl((u0 + u1) / 2, 40)), soft = X.soft ? 0.4 : 1, tp = X.pr(pl((u0 + u1) / 2, EA)), md = X.pr(pl((u0 + u1) / 2, EA * 0.55)), g = lin(tp[0], tp[1], md[0], md[1], [[0, M.wallD, 0.85], [0.4, M.wallD, 0.38], [1, M.wallD, 0]]);
    let wn = "", wi = ""; const WH = 23; for (let i = Math.floor(u0 / 12); i < u1 / 12; i++) { const z = pd(rect(pl, i * 12, 0, i * 12 + 12, WH)); if (z) { wn += fill(z, mix(M.wood, M.wallD, 0.35 + 0.4 * hash(seed + i * 3))); wi += seg(pl(i * 12, 0), pl(i * 12, WH)); for (let k = 0; k < 3; k++) { if (X.s0(pl(i * 12, 10)) < 4 && k) continue; const u = i * 12 + 2 + 8 * hash(seed + i * 5 + k), v = 3 + 9 * hash(seed + i + k * 7); wi += seg(pl(u, v), pl(u + jt(i + k, 0.6), v + 5 + 6 * hash(i * 3 + k))); } } }
    const rail = pd(rect(pl, u0, WH - 1, u1, WH + 4)), base = pd(rect(pl, u0, 0, u1, 4));
    const wh = X.pr(pl((u0 + u1) / 2, WH)), wb = X.pr(pl((u0 + u1) / 2, 0)), g2 = lin(0, wh[1], 0, wb[1], [[0, M.woodD, 0.05], [1, M.floorD, 0.75]]), ww = pd(rect(pl, u0, 0, u1, WH));
    return fill(d, M.wall) + clip(d, q + (soft < 1 ? `<g opacity="${soft}">` : "") + line(tr, M.wallLit, W * 0.9, 0.35) + line(mk, M.wallD, W * 0.42, 0.75) + line(mk2, M.rope, W * 0.42, 0.55) + line(cr, M.wallD, W * 0.5, 0.95) + (soft < 1 ? "</g>" : "") + `${g.def}<path d="${d}" fill="url(#${g.id})"/>` + (dim ? fill(d, M.vig, dim) : "") + wn + line(wi, M.woodD, W * 0.5) + (ww ? `${g2.def}<path d="${ww}" fill="url(#${g2.id})"/>` : "") + fill(rail, mix(M.wood, M.post, 0.3)) + line(rail, M.ink, W * 0.8) + fill(base, M.postD) + line(base, M.ink, W * 0.8));
  };
  const pu = S.pit ? (S.pit.x0 + S.pit.x1) / 2 : 172, pools = { BEAM: { u: 178, v: 50, r: 78 }, HEARTH: { u: 172, v: 62, r: 92 }, FACE: { u: 198, v: 72, r: 74 }, POST: { u: 140, v: 70, r: 105 }, NECK: { u: 214, v: 66, r: 80 }, COIN: { u: 160, v: 54, r: 74 }, NOSE: { u: 170, v: 118, r: 92 }, EMPTY: { u: 196, v: 34, r: 74 } };
  if (X.o.last) pools.BEAM = { u: 190, v: 46, r: 80 };
  s += wl(NW, X.north ? -160 : -60, X.north ? 480 : S.x1, 3, pools[X.view] ?? { u: pu, v: 50, r: 80 });
  const G = (z, a = 0.42) => `<g style="mix-blend-mode:multiply" opacity="${a}">${z}</g>`;
  if (!X.north) { const ew = EW(S.x1); s += wl(ew, 0, S.y1, 77, null, 0.16); s += doorway(X, ew, S.lane.y0, S.lane.y1, S.lane.h, o.door ?? (X.view === "EMPTY" ? 1 : 0.5), 31); }
  s += doorway(X, NW, S.door.x0, S.door.x1, S.door.h, X.view === "EMPTY" ? 0 : o.door ?? 0.5, 11);
  // the tub at the wall, or what is left of it
  const tb = S.tub; if (tb && !tb.h) { const Wt = X.iw([tb.x, 0, 60]);
    if (o.tub === false) { const ring = (r, sd) => blob(X, NW, tb.x, tb.r, r, r, sd, 22, 0.012), hi = mix(M.wall, M.wallLit, 0.75); s += fill(ring(tb.r * 1.13, 60), M.wallD, 0.5) + fill(ring(tb.r, 61), mix(hi, M.rice, X.view === "EMPTY" ? 0.46 : 0.3)) + clip(ring(tb.r, 61), fill(blob(X, NW, tb.x + 6, tb.r + 8, tb.r * 0.8, tb.r * 0.78, 62, 18, 0.06), mix(hi, M.rice, 0.6), 0.4) + line(Array.from({ length: 26 }, (_, i) => { const a = hash(i) * TAU, r = tb.r * Math.sqrt(hash(i + 40)); return seg(NW(tb.x + r * Math.cos(a), tb.r + r * Math.sin(a)), NW(tb.x + r * Math.cos(a) + jt(i, 3), tb.r + r * Math.sin(a) + 1.5)); }).join(""), M.wall, Wt * 0.5, 0.8)) + line(ring(tb.r * 0.99, 61), M.wallD, Wt * 0.7, 0.8) + line(ring(tb.r * 0.9, 64), M.wall, Wt * 0.5, 0.5); }
    else { const q = TP.place(X.cam, [tb.x, tb.y, 0]), pers = X.view === "EMPTY" ? 0.92 : 1; s += G(fill(blob(X, NW, tb.x + 10, tb.r + 5, tb.r * 1.03, tb.r * 1.03, 65, 20, 0.02), M.vig), 0.45); s += (pers < 1 ? `<g transform="translate(${r1(q.x * (1 - pers))} 0) scale(${pers} 1)">` : "") + TX.tubFace({ x: q.x, y: q.y, k: q.k, D: tb.r * 2, ang: 0 }).svg + (pers < 1 ? "</g>" : ""); } }
  for (const [i, p] of [S.post, S.post2].entries()) if (p) { s += G(fill(pd(rect(NW, p.x + p.r, 0, p.x + p.r + 9, EA)), M.vig), 0.4); const lg = log(X, [p.x, p.y, 0], [p.x, p.y, EA + 10], p.r, { seed: 5 + i, col: M.post, dark: M.postD, lit: M.beamLit, side: i ? -1 : 1, n: 4, cell: 38, litA: 0.55, wob: 0.03 }); s += lg.svg + lashAt(lg, EA * 0.86, 2.6, 3, 9 + i); }
  if (S.shelf) { const z = S.shelf, sh = X.iw([z.x0, 0, z.h]), top = pd([[z.x0, 0, z.h], [z.x1, 0, z.h], [z.x1, z.d, z.h], [z.x0, z.d, z.h]]), un = pd([[z.x0, 0, z.h - 3.6], [z.x1, 0, z.h - 3.6], [z.x1, z.d, z.h - 3.6], [z.x0, z.d, z.h - 3.6]]), fr = pd([[z.x0, z.d, z.h], [z.x1, z.d, z.h], [z.x1, z.d, z.h - 3.6], [z.x0, z.d, z.h - 3.6]]);
    s += G(fill(pd(rect(NW, z.x0 + 3, z.h - 14, z.x1, z.h - 3)), M.vig), 0.45); for (const u of [z.x0 + 7, z.x1 - 8]) { const b = pd([[u, 1, z.h - 3], [u, z.d * 0.8, z.h - 3], [u, z.d * 0.7, z.h - 6], [u, 3, z.h - 15], [u, 1, z.h - 16]]), b2 = pd([[u - 2, z.d * 0.75, z.h - 3], [u + 2, z.d * 0.75, z.h - 3], [u + 2, 2, z.h - 15], [u - 2, 2, z.h - 15]]); s += fill(b2, M.postD) + line(b2, M.ink, sh * 0.8) + fill(b, M.post); }
    s += fill(un, M.woodD) + line(un, M.ink, sh * 0.6) + fill(top, M.post) + fill(fr, M.wood) + clip(fr, line(Array.from({ length: 7 }, (_, i) => seg([z.x0 + i * 12 + 2, z.d, z.h - 1 - 2 * hash(i)], [z.x0 + i * 12 + 12, z.d, z.h - 1 - 2 * hash(i + 3)])).join(""), M.woodD, sh * 0.5)) + ink(fr, sh, 4) + line(top, M.ink, sh * 0.6);
    for (const [i, kd] of ["flower", "red", "crock", "flower"].entries()) { const u = z.x0 + 10 + i * 17; if (u < z.x1 - 6) { const q = TP.place(X.cam, [u, z.d * 0.55, z.h]); if (q.x > -80 && q.x < 1160) s += TX.jar({ x: q.x, y: q.y, k: q.k * 0.95, kind: kd, seed: i + 1 }).svg; } } }
  return s;
}
// ---------------------------------------------------------------- the thatch from inside: north slope, and the gable with the smoke hole
function roof(X) {
  const { S, pd, seg } = X, EA = S.eave, an = Math.atan(S.slope), cs = Math.cos(an), sn = Math.sin(an), LEN = S.ridgeY / cs + 6, sl = (x, v, up = 0) => [x, v * cs, EA + v * sn - up], x0 = X.north ? -160 : -80, x1 = X.north ? 480 : S.x1;
  const area = pd([sl(x0, -6), sl(x1, -6), sl(x1, LEN), sl(x0, LEN)]); if (!area) return { s: "", area: "" };
  let sA = "", sB = "", sC = "", th = "", la = "", li = "", ll = ""; const far = !X.north, step = far ? 10.5 : 8.6, wd = far ? 5 : 4.1, SL = far ? 62 : 46, Wn = X.iw(sl(170, 60));
  for (let i = Math.floor(x0 / step); i < x1 / step; i++) for (let k = 0; k < Math.ceil(LEN / SL); k++) { const h = hash(i * 7 + k * 13), a = k * SL + 4 * hash(i + k), b = (k + 1) * SL - 2 * h, u = i * step + jt(i * 3 + k, 0.7), z = pd([sl(u, a), sl(u + wd, a), sl(u + wd + jt(i + k, 0.5), b), sl(u, b)]); if (!z) continue; if (h < 0.36) sA += z; else if (h < 0.7) sB += z; else sC += z; const m = u + wd + 1.1 + 2 * hash(i + k * 5); th += seg(sl(m, a), sl(m + jt(i * k, 1), b)) + (h < 0.28 ? seg(sl(u + wd * 0.5, a + 6), sl(u + wd * 0.5, a + 26)) : ""); }
  s0: for (let v = 14; v < LEN; v += 27) { const z = pd([sl(x0, v, 1.5), sl(x1, v, 1.5), sl(x1, v + 4.6, 1.5), sl(x0, v + 4.6, 1.5)]); if (!z) continue s0; la += fill(z, v < 60 ? mix(M.beam, M.beamLit, 0.32) : M.beam) + line(seg(sl(x0, v + 0.8, 1.5), sl(x1, v + 0.8, 1.5)), M.beamLit, Wn * 0.7, v < 90 ? 0.9 : 0.45) + line(z, M.ink, Wn * 0.8); }
  let s = fill(area, M.thatchD) + fill(sA, mix(M.beam, M.beamLit, 0.4)) + fill(sB, mix(M.thatch, M.beam, 0.8)) + fill(sC, mix(M.thatch, M.beam, 0.3)) + line(th, mix(M.thatch, M.thatchD, 0.3), Wn * 0.45) + la;
  // main rafters, one brace, their lashings
  const rf = X.view === "BEAM" ? [118, 214, 262] : X.view === "HEARTH" ? [106, 196, 262] : X.view === "NOSE" ? [132, 196, 232] : [-20, 60, 121, 190, 262, 330, 400];
  for (const x of rf) if (x < x1) { const lg = log(X, sl(x, -4, 5), sl(x + 6, LEN, 5), 4, { seed: x, n: 3, cell: 34, litA: 0.55, wob: 0.06 }); s += lg.svg; for (const v of far ? [45] : [18, 45, 99]) s += lashAt(lg, v, 2.2, 2, x + v); }
  const br = { BEAM: [[92, 4], [170, 92]], HEARTH: [[90, 2], [190, 90]], NOSE: [[90, 60], [230, 190]], HATCH: [[150, 60], [300, 170]] }[X.view] ?? [[60, 10], [200, 150]]; { const lg = log(X, sl(br[0][0], br[0][1], 9), sl(br[1][0], br[1][1], 9), 3.6, { seed: 41, n: 4, cell: 30, litA: 0.6 }); s += lg.svg; }
  // the dark above, warm by the wall
  const top = X.pr(sl(170, Math.min(LEN, 130))), low = X.pr(sl(170, 0)), g = lin(0, Math.max(-200, Math.min(top[1], low[1] - 300)), 0, low[1], [[0, M.vig, 0.34], [0.45, M.vig, 0.1], [0.75, M.vig, 0], [1, E.halo, 0.2 * X.fire]]); s += clip(area, full(g));
  return { s, area, sl };
}
function gable(X) {   // HATCH: the east end of the thatch with the smoke hole
  const { S, pd, seg, t } = X, ew = EW(S.x1), rh = S.eave + S.slope * S.ridgeY, H = S.hole, d = pd([ew(0, S.eave), ew(S.ridgeY, rh), ew(S.ridgeY * 2, S.eave)]), sth = pd([[S.x1, S.ridgeY, rh], [S.x1, 460, S.eave], [-80, 460, S.eave], [-80, S.ridgeY, rh]]); let s = fill(sth, M.thatchD), th = "", tb = "", la = ""; if (!d) return s;
  for (let i = 0; i < 70; i++) { const y = i * 6.6 + jt(i, 1.5), top = S.eave + S.slope * (y < S.ridgeY ? y : 2 * S.ridgeY - y); for (let v = S.eave; v < top; v += 22) { const g = seg(ew(y + jt(i + v, 1), v), ew(y + jt(i * 3 + v, 2), Math.min(top, v + 24))); if (hash(i * 3 + v) < 0.5) th += g; else tb += g; } }
  for (const h of [30, 62, 94, 126, 158]) { const y0 = h / S.slope, lg = log(X, [S.x1 - 3, y0, S.eave + h], [S.x1 - 3, 2 * S.ridgeY - y0, S.eave + h], 2.4, { seed: h, n: 3, cell: 30, col: mix(M.beam, M.thatch, 0.4), lit: M.beamLit }); la += lg.svg; }
  const W = X.iw([S.x1, H.y, H.h]), ring = (r, sd, a = 0.03) => blob(X, ew, H.y, H.h, r, r, sd, 20, a), in0 = ring(H.r, 5), c = X.pr(ew(H.y, H.h)), g = grad(c[0] - 40, c[1] - 30, H.r * X.sAt(ew(H.y, H.h)) * 1.3, [[0, mix(M.night2, M.paper, 0.5)], [0.6, M.night2], [1, M.night]]), k = X.sAt(ew(H.y, H.h));
  let fr = "", fr2 = ""; for (let i = 0; i < 150; i++) { const a = hash(i * 3) * TAU, r0 = H.r * (0.98 + 0.3 * hash(i)), r1a = r0 - H.r * (0.1 + 0.2 * hash(i + 7)), f = seg(ew(H.y + r0 * Math.cos(a), H.h + r0 * Math.sin(a)), ew(H.y + r1a * Math.cos(a + jt(i, 0.09)), H.h + r1a * Math.sin(a + jt(i, 0.09)))); if (i % 3) fr += f; else fr2 += f; }
  const mr = H.r * 0.36, my = H.y + H.r * 0.22, mh = H.h + H.r * 0.3;
  s += fill(d, M.thatch) + clip(d, line(th, M.thatchD, W * 1.3) + line(tb, mix(M.thatch, M.beamLit, 0.35), W * 0.8, 0.8) + la) + fill(ring(H.r * 1.34, 7, 0.05), mix(M.thatch, M.paperD, 0.35), 0.75) + fill(ring(H.r * 1.16, 8, 0.05), mix(M.thatch, M.paper, 0.4), 0.6) + `${g.def}<path d="${in0}" fill="url(#${g.id})"/>`
    + clip(in0, fill(blob(X, ew, my, mh, mr * 1.7, mr * 1.7, 9, 14, 0.04), M.paper, 0.35) + fill(blob(X, ew, my, mh, mr, mr, 10, 16, 0.015), M.moonDisc) + fill(blob(X, ew, H.y - H.r * 0.5 + 2 * Math.sin(t * 0.3), H.h - H.r * 0.1, H.r * 0.7, H.r * 0.1, 12, 12, 0.15), M.cloud, 0.9) + fill(blob(X, ew, H.y + H.r * 0.4 + 2 * Math.sin(t * 0.3), H.h - H.r * 0.42, H.r * 0.8, H.r * 0.13, 13, 12, 0.15), M.cloud)) + ink(in0, W, 3) + line(fr, M.ropeD, W * 1.1) + line(fr2, mix(M.rope, M.paper, 0.4), W * 0.9);
  const bars = [[-0.42, 1], [0.5, 1]].map(([u]) => log(X, [S.x1 - 2, H.y + H.r * u, H.h - H.r * 1.3], [S.x1 - 2, H.y + H.r * u * 1.05, H.h + H.r * 1.3], 1.2, { seed: 8 + u * 9, n: 2, cell: 20, col: M.hoop, dark: M.ropeD, lit: M.paper, litA: 0.5 }).svg).join("");
  return { s, bars, c, r: H.r * k };
}
// ---------------------------------------------------------------- floor, mat, hearth
function floor(X) {
  const { S, pd, seg, cam } = X, FA = [[-400, 0, 0], [800, 0, 0], [800, 620, 0], [-400, 620, 0]], area = pd(FA); if (!area) return ""; const pw = 13; let pl = ["", "", "", ""], sm = "", gr = "", gl = "", jo = "", nl = "";
  for (let i = -31; i < 62; i++) { const x = i * pw; const j0 = 60 + 150 * hash(i * 3), j1 = j0 + 150 + 80 * hash(i * 5); for (const [k, [a, b]] of [[0, [0, j0]], [1, [j0, j1]], [2, [j1, 620]]]) { const z = pd(rect(FLO, x, a, x + pw, b)); if (!z) continue; pl[Math.floor(hash(i * 11 + k * 3) * 4)] += z; if (b < 600) jo += seg([x, b, 0], [x + pw, b, 0]); for (const e of [2, pw - 2]) if (b < 600 && !X.soft) { const q = [x + e, b + 2, 0]; if (cam.depth(q) > 40) { const p = X.pr(q); if (X.seen([p])) nl += `M${r1(p[0])},${r1(p[1])}h.1`; } } }
    sm += seg([x, 0, 0], [x, 620, 0]);
    for (let c = 0; c < 12; c++) for (let k = 0; k < 3; k++) { const h = i * 17 + c * 5 + k * 3, y = c * 46 + 40 * hash(h), L = 12 + 34 * hash(h + 1), u = x + 1.5 + 10 * hash(h + 2), A = [u, y, 0]; if (cam.depth([u, y + L, 0]) < 60 || (k === 2 && X.s0(A) < 11)) continue; const g = seg(A, [u + jt(h, 0.7), y + L, 0]); if (hash(h + 7) < 0.72) gr += g; else gl += g; } }
  const px = S.pit ? (S.pit.x0 + S.pit.x1) / 2 : S.tub?.h ? S.tub.x : 165, py = S.pit ? (S.pit.y0 + S.pit.y1) / 2 : 230, W = X.iw([px, py, 0]), v = X.fire;
  let s = fill(area, M.floor) + clip(area, fill(pl[0], mix(M.floor, M.floorD, 0.28)) + fill(pl[1], mix(M.floor, M.floorLit, 0.16)) + fill(pl[2], mix(M.floor, M.wood, 0.4))
    + [[2.4, 0.16], [1.75, 0.2], [1.2, 0.26], [0.85, 0.3]].map(([r, a], i) => fill(blob(X, FLO, px, py, 48 * r, 44 * r, 30 + i, 18, 0.06), i > 2 ? mix(M.floorLit, E.flame, 0.35) : M.floorLit, a * v)).join("")
    + line(gr, M.floorD, W * 0.34, 0.7) + line(gl, M.floorLit, W * 0.34, 0.55) + line(sm, M.floorD, W * 0.62) + line(jo, M.floorD, W * 0.62) + line(nl, M.floorD, W * 0.9)
    + fill(pd([[-400, 0, 0], [800, 0, 0], [800, 12, 0], [-400, 12, 0]]), M.vig, 0.38) + fill(pd([[-400, 0, 0], [800, 0, 0], [800, 30, 0], [-400, 30, 0]]), M.vig, 0.2));
  return s;
}
function mat(X) {
  const { S, pd, seg } = X, m = S.mat; if (!m) return ""; const d = pd(rect(FLO, m.x0, m.y0, m.x1, m.y1)); if (!d) return ""; let h = "", v = "", W = X.iw([m.x0, (m.y0 + m.y1) / 2, 0]); const st = X.view === "EMPTY" ? 4.4 : 3.4; let k = 0;
  for (let y = m.y0 + st; y < m.y1; y += st, k++) { h += seg([m.x0, y, 0], [m.x1, y, 0]); for (let x = m.x0 + (k % 2 ? 2 : 5); x < m.x1; x += 8.2) v += seg([x, y, 0], [x, Math.min(m.y1, y + st), 0]); }
  const px = S.pit ? (S.pit.x0 + S.pit.x1) / 2 : 165, py = S.pit ? S.pit.y0 : 230, e = 3.2, ed = [[m.x0, m.y0, m.x0 + e, m.y1], [m.x1 - e, m.y0, m.x1, m.y1]].map((z) => { const q = pd(rect(FLO, ...z)); return fill(q, M.matEdge) + line(q, M.ink, W * 0.5); }).join("");
  return fill(pd(rect(FLO, m.x0 - 1.5, m.y0 - 1, m.x1 + 2, m.y1 + 2.4)), M.vig, 0.4) + fill(d, M.mat) + clip(d, fill(blob(X, FLO, px, py, 62, 40, 71, 16, 0.08), mix(M.mat, E.flame, 0.5), 0.45 * X.fire) + fill(blob(X, FLO, lerp(m.x0, m.x1, 0.2), m.y0, 46, 26, 72, 12, 0.12), M.matD, 0.4) + fill(blob(X, FLO, m.x1, lerp(m.y0, m.y1, 0.3), 30, 40, 73, 12, 0.12), M.matD, 0.35) + line(h, M.matD, W * 0.42, 0.95) + line(v, M.matD, W * 0.36, 0.85) + ed) + ink(d, W * 0.9, 6);
}
function pit(X) {
  const { S, pd, seg, t, fire } = X, p = S.pit; if (!p) return ""; const e = 5.6, I = [p.x0 + e, p.y0 + e, p.x1 - e, p.y1 - e], W = X.iw([(p.x0 + p.x1) / 2, p.y0, 0]), op = pd(rect(FLO, ...I)), ash = plane([0, 0, -PIT], [1, 0, 0], [0, 1, 0]), cx = (I[0] + I[2]) / 2, cy = (I[1] + I[3]) / 2, rw = (I[2] - I[0]) / 2, rd = (I[3] - I[1]) / 2;
  const br = (i) => 0.5 + 0.5 * Math.sin(t * (1.1 + hash(i) * 1.6) + i * 2.3);
  let s = fill(pd(rect(FLO, p.x0 - 1.5, p.y0 - 1, p.x1 + 1.5, p.y1 + 2)), M.vig, 0.4), inn = fill(op, M.ink);
  const wa = (A, B, c) => { const z = pd([[...A, 0], [...B, 0], [...B, -PIT], [...A, -PIT]]); return fill(z, c) + line(z, M.ink, W * 0.5); };
  inn += fill(pd(rect(ash, ...I)), mix(M.floorD, M.obiD, 0.45)) + wa([I[0], I[1]], [I[2], I[1]], mix(M.wood, E.halo, 0.45 * fire)) + wa([I[0], I[1]], [I[0], I[3]], mix(M.woodD, E.halo, 0.3 * fire)) + wa([I[2], I[1]], [I[2], I[3]], mix(M.woodD, E.halo, 0.3 * fire));
  for (const [r, c, a] of [[1.04, M.obiD, 1], [0.9, M.obi, 1], [0.72, mix(M.obi, E.halo, 0.6), 1], [0.52, E.halo, 1], [0.34, E.flame, 0.95], [0.18, E.flameCore, 0.8 * clamp(fire * 3 - 1.8)]]) inn += fill(blob(X, ash, cx, cy, rw * r * (0.97 + 0.03 * br(r * 9)), rd * r, 90 + r * 10, 16, 0.12), c, a * clamp(fire + 0.1 * (1 - r)));
  // little flames behind the coals
  const fl = (u, y, h, i) => { const w = 2.2 + 1.6 * hash(i), sw = Math.sin(t * 6 + i * 1.9) * 1.5, z = plane([u, y, -PIT + 1], [1, 0, 0], X.lookDown ? [0, -0.6, 0] : [0, 0, 1]), f = (k) => { const q = [[-w * k, 0], [-w * 0.9 * k, h * 0.3 * k], [-w * 0.3 * k + sw * 0.4, h * 0.62 * k], [sw, h * k], [w * 0.45 * k + sw * 0.5, h * 0.55 * k], [w * k, h * 0.25 * k], [w * 0.8 * k, 0]].map((c) => X.pr(z(...c))); return crv(q, true, 0.7); }; return fill(f(1), E.halo, 0.95) + fill(f(0.66), E.flame) + fill(f(0.34), E.flameCore); };
  const NF = 7; if (fire > 0.3 && X.view !== "EMPTY") for (let i = 0; i < NF; i++) inn += fl(cx + (i / (NF - 1) * 2 - 1) * rw * 0.72, cy - rd * (0.1 + 0.4 * hash(i)), (6 + 7 * hash(i * 3)) * clamp(fire * 1.1 - 0.15) * (0.82 + 0.3 * br(i + 20)), i);
  const C = []; for (let i = 0; i < 24; i++) { const a = i * 2.399, r = 0.3 + 0.7 * Math.sqrt((i + 0.5) / 24); C.push([cx + rw * 0.95 * r * Math.cos(a), cy + rd * 0.93 * r * Math.sin(a), i]); }
  C.sort((a, b) => X.cam.depth([b[0], b[1], 0]) - X.cam.depth([a[0], a[1], 0]));
  for (const [x, y, i] of C) { const w = 2 + 1.2 * hash(i * 3), dd = 1.5 + 0.8 * hash(i * 5), h = 1.9 + 1 * hash(i * 7), an = jt(i * 9, 0.7), co = Math.cos(an), si = Math.sin(an), Q = (a, b, z) => [x + a * w * co - b * dd * si, y + a * w * si + b * dd * co, -PIT + z], f = pd([Q(-1, 1, 0), Q(1, 1, 0), Q(0.9, 0.9, h), Q(-0.92, 0.95, h * 0.9)]), tt = pd([Q(-0.92, 0.95, h * 0.9), Q(0.9, 0.9, h), Q(0.86, -0.9, h * 1.05), Q(-0.85, -0.95, h * 0.95)]), sd = pd([Q(1, 1, 0), Q(1, -1, 0), Q(0.86, -0.9, h * 1.05), Q(0.9, 0.9, h)]);
    const g = br(i), isHot = hash(i * 13) < 0.4; inn += fill(f + sd, isHot ? mix(M.glipD, M.obi, (0.45 + 0.5 * g) * fire) : M.ink) + fill(tt, isHot ? mix(M.obi, E.flame, (0.2 + 0.6 * g) * fire) : mix(M.iron, M.glipD, 0.3)) + line(seg(Q(-0.92, 0.95, h * 0.9), Q(0.9, 0.9, h)), isHot ? E.flame : M.obi, W * 0.5, r1(0.5 + 0.5 * g)) + line(f, M.ink, W * 0.45); }
  s += clip(op, inn);
  const bd = [[[p.x0, p.y0], [p.x1, p.y0], [I[2], I[1]], [I[0], I[1]]], [[p.x0, p.y0], [I[0], I[1]], [I[0], I[3]], [p.x0, p.y1]], [[p.x1, p.y0], [I[2], I[1]], [I[2], I[3]], [p.x1, p.y1]], [[p.x0, p.y1], [p.x1, p.y1], [I[2], I[3]], [I[0], I[3]]]];
  bd.forEach((b, i) => { const z = pd(b.map((q) => [...q, 0.8])); if (!z) return; let g = ""; for (let k = 1; k < 4; k++) g += seg([...b[0].map((v, j) => lerp(v, b[3][j], k / 4)), 0.8], [...b[1].map((v, j) => lerp(v, b[2][j], k / 4 + jt(k + i, 0.05))), 0.8]); s += fill(z, i === 3 ? mix(M.wood, M.woodD, 0.25) : mix(M.wood, M.woodLit, 0.35)) + clip(z, line(g, M.woodD, W * 0.5)) + ink(z, W * 0.9, i + 2); });
  s += line(seg([I[0], I[1], 0.8], [I[2], I[1], 0.8]) + seg([I[0], I[1], 0.8], [I[0], I[3], 0.8]) + seg([I[2], I[1], 0.8], [I[2], I[3], 0.8]), E.flame, W * 0.55, r1(0.75 * clamp(fire)));
  return s;
}
// ---------------------------------------------------------------- the big beam
function bigBeam(X) {
  const B = X.S.beam; if (!B) return { svg: "", d: "" };
  const x0 = X.view === "HATCH" ? 60 : -200, x1 = X.north || X.view === "DOWN" ? 520 : X.view === "HATCH" ? X.S.x1 + 170 : X.S.x1, near = X.s0([170, B.y, B.h]) > 10, lg = log(X, [x0, B.y, B.h], [x1, B.y, B.h], B.r, { seed: 17, n: near ? 10 : 5, cell: 36, knots: near ? 0.55 : 0.3, litA: 0.85, wob: 0.045, shade: 0.8 }); if (!lg.fn) return { svg: "", d: "" };
  let s = lg.svg; for (const [i, x] of (X.S.lash ?? []).entries()) s += lashAt(lg, x - x0, 1.9, 4, 3 + i);
  if (X.view === "BEAM" || X.view === "NOSE") { const q = X.pr([X.cam.C[0], B.y, B.h]), g = grad(q[0], q[1], 760, [[0, M.vig, 0], [0.55, M.vig, 0], [1, M.vig, 0.5]]); s += clip(lg.d, full(g)); }
  return { svg: s, d: lg.d, fn: lg.fn, x0 };
}
// ================================================================ THE ROOM
export function room(view0, t = 0, o = {}) {
  const view = o.tub === "under" ? "DOWN" : view0, X = context(view, t, o), { S, cam, fire } = X, at0 = {}, put = (P) => TP.place(cam, P), vis = (q, m = 200) => q.x > -m && q.x < 1080 + m && q.y > -m && q.y < 1920 + m * 2;
  let back = "", mid = "", post = "", front = "", light = "", fishS = "", boxS = "", tubL = null, hookX = null, hairT = "";
  const hookLen = (h, k) => { if (!S.beam || !X.north || view === "NECK" || view === "HEARTH") return 320; const yb = X.pr([170, S.beam.y, S.beam.h - S.beam.r * 0.8])[1]; if (h.y - yb < 40) return 320; hookX = h.x; return (h.y - yb) / k; };
  back += `<rect width="1080" height="1920" fill="${X.lookDown ? M.floorD : M.thatchD}"/>`;
  let gb = null; if (!X.lookDown) { const R = roof(X); hairT = R.area; if (view === "HATCH") { gb = gable(X); back += R.s + gb.s + gb.bars; const yb = X.pr([S.x1, 230, S.eave]), gg = lin(0, yb[1] - 260, 0, 1920, [[0, M.wallD, 0], [0.45, mix(M.wallD, M.obiD, 0.5), 0.55], [1, M.obi, 0.5]]); back += full(gg); for (const x of [120, 176, 232, 288]) back += log(X, [x, 0, S.eave - 4], [x, 460, S.eave - 4], 5, { seed: x, n: 5, cell: 34, litA: 0.95 }).svg; back += log(X, [S.x1 - 4, 0, S.eave], [S.x1 - 4, 460, S.eave], 5.5, { seed: 24, n: 5, cell: 34, litA: 0.95 }).svg; } else { back += R.s; } if (view !== "HATCH") { back += walls(X); const lg = log(X, [X.north ? -160 : -60, 5, S.eave], [X.north ? 480 : S.x1, 5, S.eave], view === "NOSE" ? 6.5 : 5.2, { seed: 23, n: 4, cell: 34, litA: 0.95 }); back += lg.svg; const c0 = X.north ? 160 : 60; for (const x of [S.post?.x, S.post2?.x]) if (x) back += lashAt(lg, x + c0, 2.1, 3, x); if (!X.north) back += log(X, [S.x1 - 5, 0, S.eave], [S.x1 - 5, 460, S.eave], 5.2, { seed: 24, n: 5, cell: 34, litA: 0.7 }).svg; } }
  // floor and what stands on it
  if (view !== "HATCH") {
    mid += floor(X) + mat(X);
    const dl = view === "EMPTY" ? { a: [S.x1, S.lane.y0], b: [S.x1, S.lane.y1], v: [-200, 66] } : X.lookDown || view === "NOSE" || view === "FACE" ? null : { a: [lerp(S.door.x0, S.door.x1, 1 - clamp(o.door ?? 0.5)), 0], b: [S.door.x1, 0], v: [view === "NECK" ? 10 : 22, 120] };
    if (dl) { const op = o.door ?? (view === "EMPTY" ? 1 : 0.5), a = view === "EMPTY" ? [dl.a[0], lerp(dl.b[1], dl.a[1], op)] : dl.a, qd = (k, sp) => X.pd([[...a, 0], [...dl.b, 0], [dl.b[0] + dl.v[0] * k + sp, dl.b[1] + dl.v[1] * k + sp * 0.3, 0], [a[0] + dl.v[0] * k - sp, a[1] + dl.v[1] * k - sp * 0.3, 0]]), str = view === "EMPTY" ? [[1, 10, 0.34], [0.72, 4, 0.3], [0.42, 0, 0.34]] : [[1, 6, 0.13], [0.55, 1, 0.16]]; if (op > 0.02) mid += str.map(([k, sp, al]) => fill(qd(k, sp), k > 0.7 || view !== "EMPTY" ? M.paperD : M.paper, al).replace("/>", ` style="mix-blend-mode:screen"/>`)).join(""); }
    mid += pit(X);
    const shd = (x, y, rx, ry, a = 0.42, sd = 5) => fill(blob(X, FLO, x, y, rx, ry, sd, 14, 0.05), M.vig, a);
    if (o.tub === false && S.tub && !S.tub.h) mid += line(blob(X, FLO, S.tub.x, 22, S.tub.r * 0.75, 15, 44, 16, 0.05), mix(M.floorLit, M.paper, 0.3), 5, 0.4);
    if (S.cask) { const q = put(S.cask.p), C = S.cask; if (vis(q)) { mid += shd(C.p[0] + 5, C.p[1] + 2, C.r * 1.25, C.r * 0.9); mid += TX.barrel({ ...q, R: C.r, H: C.h, lid: "on", seed: 15 }).svg; } }
    if (S.barrel) { const B = S.barrel, q = put(B.p), tp = clamp(o.tip ?? 0), lying = B.tip; if (vis(q)) { mid += shd(B.p[0] + 5, B.p[1] + 1, B.r * 1.35, B.r * 1.05); const fullN = o.barrel ?? (lying ? 0 : 0.92), rs = X.lookDown ? {} : { tilt: lerp(q.tilt, 0.9, tp), ang: q.ang - 8 * tp, y: q.y - 0.34 * tp * B.h * q.k }; const b = TX.barrel({ ...q, ...rs, R: B.r, H: B.h, full: fullN, scrape: o.scrape ?? 0, lid: lying || X.lookDown || tp > 0.3 ? null : "off" }); mid += b.svg; at0.barrel = q; at0.barrelRim = { ...q, ...b.at.rim }; at0.rice = { ...q, ...b.at.rice }; } }
    if (S.board) { const { a, b, w } = S.board, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, C = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], P = (u, v, h = 0) => { const p = [C[0] + ux * u + uy * v * -1, C[1] + uy * u + ux * v, h]; return X.pr(p); }, flip = uy > Math.abs(ux) ? -1 : 1; mid += TX.board({ len: L, w, k: X.sAt([...C, 0]), P: (u, v, h) => P(u, v * flip * (flip < 0 ? 1 : 1), h) }).svg; const pt = (u, h = 6.4) => put([C[0] + ux * u, C[1] + uy * u, h]); at0.board = pt(0); at0.boardFar = pt(-L / 2); at0.boardNear = pt(L / 2);
      const kp = view === "HEARTH" ? pt(L * 0.02) : pt(-L * 0.12); if (o.knife === undefined) { const kx = kp.x + 7 * kp.k, ky = kp.y - 1.2 * kp.k; mid += `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(1 ${r1(10 * Math.max(0.42, kp.tilt * 1.5)) / 10})">` + TX.knife({ x: 0, y: 0, k: kp.k * 0.8, ang: view === "BEAM" ? 14 : 8, flip: true }).svg + "</g>"; at0.knife = { ...kp, x: kx, y: ky }; } else if (o.knife !== null) { const u = clamp(o.knife), gp = { x: kp.x + 10 * kp.k, y: kp.y - (4.7 + 9 * (1 - u)) * kp.k, k: kp.k, tilt: 0, ang: 0 }; at0.knife = gp; front += TX.knife({ ...gp, k: kp.k * 1.1, ang: 24 * (1 - u), flip: true }).svg; } }
    if (S.tub?.h && o.tub !== false) { const T = S.tub, q = put([T.x, T.y, 0]); tubL = TX.tub({ ...q, D: T.r * 2, H: T.h, tilt: Math.min(0.985, q.tilt) }); mid += shd(T.x + 8, T.y + 6, T.r * 1.16, T.r * 1.16, 0.5); if (!o.tubLayer) mid += tubL.svg; at0.tub = q; at0.tubRim = { ...q, ...tubL.at.rimF }; }
    if (S.bowl && o.bowl !== false) { const q = put(S.bowl); mid += shd(S.bowl[0] + 2, S.bowl[1] + 1, 8, 6, 0.4) + TX.bowl({ ...q, full: 0.9 }).svg; at0.bowl = q; }
    if (o.leafOnFloor) { const q = put([S.door.x1 - 9, 34, 0]); mid += TX.leaf({ ...q, k: q.k * 1.35, tilt: 0.42, turn: -24 }).svg; at0.leaf = q; }
  }
  // violet corners over the whole room behind the people
  const F = S.pit ? X.pr([(S.pit.x0 + S.pit.x1) / 2, S.pit.y0, 0]) : [540, 1700], cc = { BEAM: [560, 1240, 1150], HEARTH: [500, 1150, 1130], TOP: [640, 1250, 1100], POST: [400, 1420, 1150], NECK: [700, 1250, 1100], FACE: [540, 1000, 1080], COIN: [560, 1250, 1120], NOSE: [560, 1500, 1250], EMPTY: [700, 1450, 1250], DOWN: [540, 1080, 1120], HATCH: [700, 960, 1180] }[view], vio = mix(M.vig, M.night, 0.22);
  mid += full(grad(cc[0], cc[1], cc[2], [[0, "#ffffff"], [0.46, "#ffffff"], [0.74, mix("#ffffff", vio, 0.42)], [1, mix("#ffffff", vio, 0.8)]]), "multiply");
  if (S.big) { const b = S.big, P = (u, h) => X.pr([b.x + b.w * (u - 0.5), b.y, h]), W = X.iw([b.x, b.y, 60]), z = (u0, u1) => poly([P(u0, -30), P(u1, -30), P(u1, 420), P(u0, 420)]), d = z(0, 1); let g = "", g2 = ""; for (let i = 0; i < 64; i++) { const h = i % 24 * 17 - 10 + 12 * hash(i), u = 0.12 + 0.76 * hash(i * 3), L = 14 + 34 * hash(i * 5), q = Array.from({ length: 5 }, (_, k) => P(clamp(u + 0.025 * Math.sin(h / 9 + k * 1.1 + i) , 0.1, 0.9), h + L * k / 4)); if (X.seen(q)) { if (i % 4) g += crv(q); else g2 += crv(q); } }
    let kn = ""; for (const [u, h] of [[0.36, 74], [0.62, 152], [0.4, 262]]) for (const e of [0.45, 1, 1.6]) kn += crv(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return P(u + 0.06 * e * Math.cos(a), h + 4.6 * e * Math.sin(a) * (1 + jt(i, 0.1))); }), true);
    const lit = lin(0, P(0, 0)[1], 0, P(0, 210)[1], [[0, M.beamLit, 0.9], [0.45, M.beamLit, 0.35], [1, M.vig, 0.45]]); post = fill(d, M.post) + clip(d, `${lit.def}<path d="${d}" fill="url(#${lit.id})"/>` + line(g, M.postD, W * 0.5, 0.9) + line(g2, M.beamLit, W * 0.45, 0.8) + line(kn, M.postD, W * 0.5) + fill(z(0, 0.09), M.beamLit, 0.85) + fill(z(0.9, 1), M.postD, 0.95) + line(poly([P(0.09, -30), P(0.09, 420)], false) + poly([P(0.9, -30), P(0.9, 420)], false), M.postD, W * 0.7)) + ink(d, W * 1.15, 5);
    if (S.beam) { const yb = S.beam.h - 12, cm = 3.2; post += lashing((s, oo) => { const h = X.cam.C[2] + (yb - X.cam.C[2]) * X.sAt([b.x, S.beam.y, yb]) / X.sAt([b.x, b.y, yb]); return P(s * 1.04 - 0.02, h - oo * cm); }, 4, cm * X.sAt([b.x, b.y, 100]), 4); } at0.post = put([b.x, b.y, 120]); }
  const BM = bigBeam(X); let beam = BM.svg;
  if (S.beam && S.box && o.box !== false) { const q = put([S.box.x, S.beam.y, S.beam.h + S.beam.r * 0.86]); if (vis(q)) { const kk = q.k * (view === "BEAM" ? 1 : view === "NOSE" ? 0.92 : 1), up = view === "HATCH" ? -12 : 0, b = TX.box({ x: q.x, y: q.y, k: kk, tilt: Math.max(0.2, q.tilt), turn: view === "HATCH" ? 18 : 26, ang: up, ...(o.boxOpts ?? {}) }); boxS = b.svg; at0.box = { ...q, k: kk }; at0.slot = { ...q, ...b.at.slot }; } }
  if (S.fish) { const q = put(S.fish.p), small = S.fish.L ?? 19; if (vis(q, 400)) { const f = TX.fishRow({ x: q.x, y: q.y, k: q.k * small / 19, n: S.fish.n, t, skip: o.fishSkip ?? -1, up: S.fish.back ? 9 : 34 }); if (S.fish.back) mid += f.svg; else fishS = f.svg; at0.fish = { ...q, ...f.at.hang[1] }; } }
  if (S.pot && o.pot !== false) { const q = put(S.pot), p = TX.pot({ ...q, glow: fire }); const st = TX.steam({ x: p.at.rim.x, y: p.at.rim.y - 3 * q.k, k: q.k * 0.9, t, a: 0.2 + 0.12 * fire }); const inMid = view === "NECK" || view === "EMPTY" || view === "TOP"; const pk = p.svg + (X.lookDown ? "" : TX.hook({ ...p.at.handle, k: q.k, len: hookLen(p.at.handle, q.k) }).svg); if (inMid) mid += pk + st.svg; else front += pk + st.svg; at0.pot = q; at0.potRim = { ...q, ...p.at.rim }; at0.hook = { ...q, ...p.at.handle }; }
  if (hookX != null && BM.fn && X.north) { const lg = { fn: BM.fn }, e = X.pr([170, S.beam.y, S.beam.h]), s1 = X.sAt([170, S.beam.y, S.beam.h]); beam += lashAt(lg, 170 + (hookX - e[0]) / s1 - BM.x0, 1.5, 2, 21); }
  // light: the fire's breath in the air, the moon hole, dust
  const br = 0.9 + 0.1 * Math.sin(t * 2.3); if (view === "HATCH") { const c = gb.c; light += full(grad(c[0], c[1], gb.r * 2.6, [[0, M.moonDisc, 0.34], [0.35, M.paper, 0.2], [1, M.paperD, 0]]), "screen") + full(grad(200, 2050, 900, [[0, E.halo, 0.34 * fire], [1, E.halo, 0]]), "screen"); }
  else if (view === "DOWN") light += full(grad(540, 1100, 900, [[0, E.halo, 0.1 * fire], [1, E.halo, 0]]), "screen");
  else { const g0 = view === "NOSE" || view === "POST" || view === "FACE" ? [540, 2080, 1000] : [F[0], F[1] + 60, view === "TOP" ? 620 : 760]; light += full(grad(...g0, [[0, E.halo, r1(0.17 * fire * br * 100) / 100], [0.3, E.halo, r1(0.15 * fire * br * 100) / 100], [0.64, E.halo, r1(6 * fire) / 100], [1, E.halo, 0]]), "screen");
    if (view === "EMPTY") { const c = X.pr([S.x1, (S.lane.y0 + S.lane.y1) / 2, 80]); light += full(grad(c[0], c[1], 620, [[0, M.paper, 0.4], [0.5, M.paperD, 0.18], [1, M.paperD, 0]]), "screen"); } }
  let du = "", d2 = ""; for (let i = 0; i < 26; i++) { const u = (t * (0.025 + 0.03 * hash(i)) + hash(i * 3)) % 1, x = 1080 * hash(i * 7) + 26 * Math.sin(t * 0.5 + i), y = lerp(1750, 380, u), z = `M${r1(x)},${r1(y)}h.1`; if (i % 4) du += z; else d2 += z; } light += `<g style="mix-blend-mode:screen">${line(du, view === "HATCH" ? M.paper : E.flame, 4.2, 0.42) + line(d2, view === "HATCH" ? M.moonDisc : E.flameCore, 6, 0.4)}</g>`; 
  const wallHair = { beam: BM.d, thatch: hairT }; if (o.wallHair) { back = `<rect width="1080" height="1920" fill="${M.hairS}"/>`; beam = ""; }
  const at = (name) => { if (Array.isArray(name)) return put(name); if (at0[name]) return at0[name]; const w = { fire: S.pit && [(S.pit.x0 + S.pit.x1) / 2, (S.pit.y0 + S.pit.y1) / 2, 0], doorway: view === "EMPTY" ? [S.x1, (S.lane.y0 + S.lane.y1) / 2, 60] : [(S.door.x0 + S.door.x1) / 2, 0, 60], door: view === "EMPTY" ? [S.x1, lerp(S.lane.y1, S.lane.y0, clamp(o.door ?? 1)), 60] : [lerp(S.door.x1, S.door.x0, clamp(o.door ?? 0.5)), 0, 60], moon: [S.door.x1 - 0.27 * (S.door.x1 - S.door.x0), 0, 0.74 * S.door.h], hole: S.hole && [S.x1, S.hole.y, S.hole.h], tub: S.tub && [S.tub.x, S.tub.y, S.tub.r], shelf: S.shelf && [(S.shelf.x0 + S.shelf.x1) / 2, S.shelf.d / 2, S.shelf.h], post: S.post && [S.post.x, S.post.y, 80], beam: S.beam && [S.box?.x ?? 170, S.beam.y, S.beam.h + S.beam.r] }[name]; if (!w) throw new Error(`tm room: no "${name}" in ${view} (have ${[...Object.keys(at0), "fire", "door", "doorway", "moon", "tub", "shelf", "post", "beam"].join(", ")})`); return put(w); };
  const beamY = (sx) => { if (!BM.fn) return null; let a = 0, b = 0, best = 1e9; for (let c = 0; c < 720; c += 3) { const p = [BM.x0 + c, S.beam.y, S.beam.h]; if (cam.depth(p) < 15) continue; const q = BM.fn(c, 0); if (Math.abs(q[0] - sx) < best) { best = Math.abs(q[0] - sx); a = BM.fn(c, -1)[1]; b = BM.fn(c, 1)[1]; } } return { top: r1(a), bottom: r1(b) }; };
  back = slim(back); mid = slim(mid); post = slim(post); beam = slim(beam); front = slim(front); fishS = slim(fishS); boxS = slim(boxS);
  return { view, back, mid, post, beam, box: boxS, fish: fishS, front, light, tub: tubL, wallHair, at, beamY, cam, S };
}
export function rimFrom(view, o = {}) {
  const S = TP.setOf(view, !!o.last), c = TP.camera(view, o.over ?? {}); if (view === "HATCH") { const q = c.project([S.x1, S.hole.y, S.hole.h]); return { x: r1(q.x), y: r1(q.y), col: E.moonRim, a: 0.8, warm: false }; }
  const q = S.pit ? c.project([(S.pit.x0 + S.pit.x1) / 2, (S.pit.y0 + S.pit.y1) / 2, 0]) : { x: 420, y: 2050 }; return { x: r1(q.x), y: r1(Math.min(2300, q.y)), col: E.rim, a: r1(clamp(o.fire ?? 1.15 - 0.6 * TM.threat()) * 90) / 100, warm: true };
}
export const VIEW_NAMES = Object.keys(TP.VIEWS);
