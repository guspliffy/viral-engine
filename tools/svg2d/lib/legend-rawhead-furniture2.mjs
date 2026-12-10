// Rawhead and Bloody Bones: FURNITURE 2 = rocking chair + shawl states, box bed + bedCover, furniture contact surfaces (T-B2b, 10 Dec 2026).
// Painterly folklore look (paper 4): hand-cut wobbling outlines, tone patches inside every shape, swelling ink; every colour = LK.M key.
// Sister file legend-rawhead-furniture.mjs (stool, rug, hearth ...) is imported, never edited; its helpers are not all exported, so the few
// face / light helpers below are local copies (same LK calls).
//
// ============================== USAGE ==============================
// Units: plan cm (x east, y south, h up, origin = the room's inner NW corner on the floor); c = a RS.cam(...) camera with project([x,y,h]) -> {x,y,s,z}, depth, C or v.C, v.yaw.
// Every call returns an SVG string. Order inside one frame:  r.back -> (hearth, dresser ...) -> chair, bed(back) -> person (head on pillow) -> bedCover -> shawlStairs -> r.inside -> r.leaf
//   -> shawlStairs (draw it AFTER r.leaf: it lies over the cupboard front) -> r.front -> light pools. Call resetIds() (this file's) with the room's before every frame.
// st (all optional): light [x,y,h] key light (default the hearth fire FIRE_AT), amb 0.12 (ambient 0..1), lit 1 (key strength), reach 260 (falloff cm).
//   Morning: pass { light: [220, 5, 120], amb: 0.3, lit: 0.45 } (the window).
//
// chair(c, t, st)   rocking chair, origin (360, 225) on the floor, faces the fire (+x) turned 20 deg to the south. Seat h 42, arms h 66, back h 99, rockers R 70 cm.
//   t = seconds since the chair was set rocking.  st.rock = amplitude in deg (default 0 = still; the morning rock = 4), st.shawl = "onChair" (default: Granny's grey shawl
//   draped over the back, 60 cm across the crest, fringe 6 cm) | "none".  Rock = chairAngle(t, rock): rock * 0.6^(t / 1.4) * cos(2 pi t / 1.4) (decay 0.6 per 1.4 s swing); the
//   chair rolls on its rockers (the contact point travels R * angle). Returns the chair + shawl in one depth-sorted pass.
// chairAngle(t, deg = 4, period = 1.4, decay = 0.6) -> deg (positive = top swings back).
// shawlStairs(c, st)   shot 28: the shawl lies over treads 6-7 (x 230..266, y 22..80) and hangs down the stringer and the plank front (y ~ 84-90) to (299, 86, 95 -> 40),
//   where it pinches into the crack; 6 cm fringe. Draw after r.leaf. Needs no st; st.light etc. as above.
// bed(c, st)        the box bed x 300..470, y 318..398 (head E): boards (side top h 38, foot h 42, head board 66), straw mattress h 34, straw pillow with a dent (x 436..466),
//   head-board ledge h 60 (shelf x 448..466, y 322..346: the candle at (456, 330, 60)), patchwork quilt (14 cm patches quilt1/2/3).
//   st.layer = "all" (default) | "back" (far boards, mattress, pillow, head board, ledge: draw BEFORE the person) | "cover" (= bedCover). st.dent 1 (0..1 pillow dent),
//   st.edgeX 436 (where the quilt ends toward the head), st.body 0 (0 flat quilt, 1 a child-shaped mound), st.pose "lie" | "sit", st.edge, st.slide (below).
// bedCover(c, st)   the cover layer drawn OVER a person: the quilt (over a body-shaped mound, st.body default 1) + the boards the camera sees from outside (near side, foot).
//   st.pose "lie" (default, head on the pillow at (451, 359)) | "sit" (legs under the quilt, hips at x ~ 410).
//   st.edge 0..9 (cm): the quilt edge rises toward the nose (lip lifts `edge` cm, creeps 1.4 cm per cm toward the head, 2 mitten knuckles ride it; st.knuckles false hides them).
//   st.slide 0..1: the bolt-upright (shot 18): the edge slides 15 cm toward the foot, the quilt bunches into ridges.
// furnSurfaces(c, o) -> { bedSide, stool, hob, ledge }  contacts.surface lines (screen px, a -> b left to right), logged. o.side "N" (default) | "S" for the bed edge.
//   bedSide = board top h 38 along x 305..465; stool = top h 31 across the view; hob = stone seat (415, 262..300 / 400..430, h 42); ledge = (456, 330, 60) 16 cm.
// Props / consts: CHAIR { x, y, turn, R }, BED2 (more numbers). Re-exported from furniture.mjs: BED, STOOL.
import { LK } from "./legend-rawhead-look.mjs";
import { FIRE_AT, BED, STOOL } from "./legend-rawhead-furniture.mjs";
import { surface } from "./contacts.mjs";
import { n, lerp, hash, mix } from "./folklore/look.mjs";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));   // 3-arg (look.mjs re-exports legend.mjs clamp = 1-arg 0..1: every clamp(v, a, b) here was silently capped at 1 = 1 px ink)
export { BED, STOOL };

let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `rg${p}${UID++}`;
const M = LK.M, col = (k) => M[k] ?? "#888", hasT = (k) => M[k + "T"] !== undefined;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 2, per = 60) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-80, Math.min(...xs)), Math.max(-80, Math.min(...ys)), Math.min(1160, Math.max(...xs)), Math.min(2000, Math.max(...ys))]; };
const sstep = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len3 = (a) => Math.hypot(a[0], a[1], a[2]), unit3 = (a) => mul3(a, 1 / (len3(a) || 1));
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid3 = (ps) => mul3(ps.reduce((a, p) => add3(a, p), [0, 0, 0]), 1 / ps.length);
const camPos = (c) => c.C ?? c.v.C;
const P2 = (c, p) => { const q = c.project(p); return [q.x, q.y]; };
const frame = (c, O, ex, ey) => (x, y) => P2(c, [O[0] + ex[0] * x + ey[0] * y, O[1] + ex[1] * x + ey[1] * y, O[2] + ex[2] * x + ey[2] * y]);
// cull: any vertex behind the camera, or the projected box fully off screen
const vis = (c, pts) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const q = c.project(p); if (q.z < 12) return false; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } return x1 > -60 && x0 < 1140 && y1 > -60 && y0 < 1980; };
// Sutherland-Hodgman against the near plane (depth 12): a board that runs behind the camera is clipped, not dropped
const nearClip = (c, pts) => { const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], da = c.depth(a) - 12, db = c.depth(b) - 12; if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) out.push(add3(a, mul3(sub3(b, a), da / (da - db)))); }); return out; };
const warm = (st) => ({ amb: 0.12, lit: 1, ...st });
const line = (pts, color, w, a = 1) => `<path d="${D(pts, false)}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const inkW = (s) => clamp(s * 0.8, 2.4, 7);   // T-X12a item 8
const ellPts = (m, cx, cy, rx, ry, N = 12, seed = 1, amp = 0.05) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return m(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r); });

// ---- light + colour (local copies of furniture.mjs lightT / tint / dark)
const lightT = (st, fc, nrm) => {
  const L = st.light ?? FIRE_AT, d = sub3(L, fc), dist = len3(d) || 1, lam = nrm ? Math.max(0, dot3(nrm, d) / dist) : 0.6, fall = 1 / (1 + (dist / (st.reach ?? 260)) ** 2);
  return clamp((st.amb ?? 0.12) + (st.lit ?? 1) * (0.2 + 0.9 * lam) * fall * 1.7, 0, 1);
};
const tint = (key, t) => (hasT(key) ? mix(col(key), col(key + "T"), t) : mix(mix(col(key), col("crack"), 0.35 * (1 - t)), col("flameCore"), 0.08 * t));
const dark = (cl, a = 0.3) => mix(cl, col("crack"), a);

// ---- a painted form: hand-cut outline, base fill, tone patches clipped inside, detail, swelling ink
function shape(pts, fill, tone, seed, o = {}) {
  const q = cut(pts, seed, o.amp ?? 1.6, o.per ?? 60), d = D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${cid})">`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 3, o.pa ?? 0.5);
  s += (o.in ?? "") + "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 2, seed, 0.25, col("ink"));
  return s;
}
function mkFace(pts, cen, o = {}) {
  let nn = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; nn = [nn[0] + (a[1] - b[1]) * (a[2] + b[2]), nn[1] + (a[2] - b[2]) * (a[0] + b[0]), nn[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
  nn = unit3(nn); const fc = mid3(pts); if (dot3(nn, sub3(fc, cen)) < 0) nn = mul3(nn, -1);
  const f = { p: pts, n: nn, fc, ...o };
  if (pts.length === 4) { f.O = pts[0]; f.W = len3(sub3(pts[1], pts[0])); f.ex = unit3(sub3(pts[1], pts[0])); f.Hh = len3(sub3(pts[3], pts[0])); f.ey = unit3(sub3(pts[3], pts[0])); }
  return f;
}
// box from k(i, j, k) in {0,1}^3 -> [x, y, h] (bottom omitted)
function boxFaces(k, key, o = {}) {
  const cen = mid3([k(0, 0, 0), k(1, 1, 1)]), F = (a, b, c2, d, nm) => mkFace([k(...a), k(...b), k(...c2), k(...d)], cen, { key, ...o, ...(o[nm] ?? {}), name: nm });
  return [F([0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1], "top"), F([0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], "pY"), F([1, 0, 0], [0, 0, 0], [0, 0, 1], [1, 0, 1], "mY"),
    F([1, 1, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], "pX"), F([0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], "mX")];
}
const aabb = (x0, y0, h0, x1, y1, h1) => (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? h1 : h0];
const grain = (count = 3, a = 0.3, k = 0.4) => (m, W, Hh, x) => {
  let s = "";
  for (let i = 0; i < count; i++) { const v = Hh * (0.1 + 0.8 * hash(x.seed + i * 5)), u0 = W * hash(x.seed + i * 7) * 0.4, u1 = u0 + W * (0.35 + 0.5 * hash(x.seed + i * 11)), w = jit(x.seed + i * 3, Hh * 0.04);
    s += `<path d="M${m(u0, v).map(n)} Q${m((u0 + u1) / 2, v + w).map(n)} ${m(u1, v + w * 0.5).map(n)}" fill="none" stroke="${dark(x.fill, k)}" stroke-width="${n(Math.max(0.8, x.s * 0.35))}" stroke-linecap="round" opacity="${a}"/>`; }
  return s;
};
const WOOD = /^(plank|beam|boards|stair|dresser|wood)/;
const knot = (m, W, Hh, x) => { const u = W * (0.2 + 0.6 * hash(x.seed + 41)), v = Hh * (0.25 + 0.5 * hash(x.seed + 43)), r = Math.max(1.6, Math.min(W, Hh) * 0.06), a = m(u, v), b = m(u + r, v), rr = Math.max(1.6, Math.hypot(b[0] - a[0], b[1] - a[1]));
  return `<ellipse cx="${n(a[0])}" cy="${n(a[1])}" rx="${n(rr * 1.9)}" ry="${n(rr * 1.2)}" fill="none" stroke="${dark(x.fill, 0.4)}" stroke-width="${n(Math.max(1, x.s * 0.3))}" opacity="0.5"/><ellipse cx="${n(a[0])}" cy="${n(a[1])}" rx="${n(rr)}" ry="${n(rr * 0.65)}" fill="${dark(x.fill, 0.5)}" opacity="0.7"/>`; };
const woodD = (m, W, Hh, x) => grain(3, 0.42, 0.45)(m, W, Hh, x) + (Math.min(W, Hh) > 8 ? knot(m, W, Hh, x) : "");
const faceSvg = (c, f, st) => {
  const toC = sub3(camPos(c), f.fc); if (!f.both && dot3(f.n, toC) <= 0) return "";
  const t = f.t ?? lightT(st, f.fc, f.n), fill0 = f.keyT ? mix(col(f.key), col(f.keyT), t) : tint(f.key, t), fill = f.dk ? dark(fill0, f.dk) : fill0, s = c.project(f.fc).s;
  const seed = (f.seed ?? 1) * 17 + Math.round(f.fc[0] + f.fc[1] * 3 + f.fc[2] * 7), tone = dark(fill, 0.28);
  const pc = nearClip(c, f.p), ctx = { fill, tone, seed, s, key: f.key, t, st }, inn = f.O && pc.length === f.p.length ? (f.d ? f.d(frame(c, f.O, f.ex, f.ey), f.W, f.Hh, ctx) : WOOD.test(f.key ?? "") ? woodD(frame(c, f.O, f.ex, f.ey), f.W, f.Hh, ctx) : "") : "";
  return shape(pc.map((p) => P2(c, p)), fill, tone, seed, { in: inn, amp: clamp(s * 0.22, 0.5, 2.4), ink: inkW(s), np: f.np });
};
const faceItems = (c, faces, st) => faces.filter((f) => (f.both || dot3(f.n, sub3(camPos(c), f.fc)) > 0) && nearClip(c, f.p).length > 2 && vis(c, nearClip(c, f.p))).map((f) => ({ z: c.project(f.fc).z, svg: faceSvg(c, f, st) }));
const paint = (items) => items.sort((a, b) => b.z - a.z).map((i) => i.svg).join("");

// =========================================================================================================================================
// CLOTH: a grid G[i][k] of 3D points (rows i along the length, k across) drawn as lit quads, ink on the border, knotted fringe on chosen edges
// =========================================================================================================================================
// T-X12a item 10: soft knitted wool, NOT a grid. Each length-wise strip of the grid is one painted item: smooth fill (no per-quad noise), hand-cut tone patches
// (o.patches = [[a, b, ra, rb, "lit"|"shade"], ...] in 0..1 of the grid), 5 rows of V stitches 2.4 cm in a darker wool, 14 fringe strokes (3 cm, 6 px) per fringe edge, swelling ink on the border.
const SHAWL_ROWS = 5, STITCH = 2.4, FRINGE_N = 14, FRINGE_CM = 3;
const bil = (G, a, b) => { const NI = G.length - 1, NK = G[0].length - 1; a = clamp(a, 0, NI); b = clamp(b, 0, NK); const i = Math.min(NI - 1, Math.floor(a)), k = Math.min(NK - 1, Math.floor(b)), fa = a - i, fb = b - k;
  return add3(add3(mul3(G[i][k], (1 - fa) * (1 - fb)), mul3(G[i][k + 1], (1 - fa) * fb)), add3(mul3(G[i + 1][k], fa * (1 - fb)), mul3(G[i + 1][k + 1], fa * fb))); };
function clothItems(c, st, G, key, seed, o = {}) {
  const items = [], NI = G.length - 1, NK = G[0].length - 1, fr = o.fringe ?? [], L = st.light ?? FIRE_AT, ink = col("ink");
  const lenA = len3(sub3(G[NI][NK >> 1], G[0][NK >> 1])) / NI, lenB = len3(sub3(G[NI >> 1][NK], G[NI >> 1][0])) / NK;
  const fillAt = (i, k) => { const q = [G[i][k], G[i][k + 1], G[i + 1][k + 1], G[i + 1][k]], fc = mid3(q); let nn = unit3(crs(sub3(q[1], q[0]), sub3(q[3], q[0]))); if (dot3(nn, sub3(L, fc)) < 0) nn = mul3(nn, -1); return tint(key, clamp(lightT(st, fc, nn), 0, 1)); };
  const outDir = (nm) => { const lat = unit3(sub3(G[NI >> 1][NK], G[NI >> 1][0])), alo = unit3(sub3(G[NI][NK >> 1], G[NI - 1][NK >> 1])); return nm === "k0" ? mul3(lat, -1) : nm === "k1" ? lat : nm === "i0" ? mul3(alo, -1) : alo; };
  const edgePt = (nm, u) => nm === "k0" ? bil(G, u * NI, 0) : nm === "k1" ? bil(G, u * NI, NK) : nm === "i0" ? bil(G, 0, u * NK) : bil(G, NI, u * NK);
  for (let i = 0; i < NI; i++) {
    const quads = [], fills = [];
    for (let k = 0; k < NK; k++) { const q = [G[i][k], G[i][k + 1], G[i + 1][k + 1], G[i + 1][k]]; if (!vis(c, q)) continue; quads.push({ q, k }); fills[k] = fillAt(i, k); }
    if (!quads.length) continue;
    const fc0 = mid3(quads.flatMap((x) => x.q)), s = c.project(fc0).s, mfill = fills[quads[quads.length >> 1].k];
    const ext = (q) => { const m = q.map((p) => P2(c, p)), cx = (m[0][0] + m[1][0] + m[2][0] + m[3][0]) / 4, cy = (m[0][1] + m[1][1] + m[2][1] + m[3][1]) / 4; return m.map(([x, y]) => [cx + (x - cx) * 1.06, cy + (y - cy) * 1.06]); };
    const cid = uid("w"); let svg = `<clipPath id="${cid}">${quads.map((x) => `<path d="${D(x.q.map((p) => P2(c, p)))}"/>`).join("")}</clipPath>`;
    for (const nm of fr) {
      const horiz = nm === "i0" || nm === "i1", N = horiz ? NK : NI;
      for (let f = 0; f < FRINGE_N; f++) {
        const u = (f + 0.5 + jit(seed + f * 3, 0.2)) / FRINGE_N, a = horiz ? (nm === "i0" ? 0 : NI - 1) : Math.min(NI - 1, Math.floor(u * NI)); if (a !== i) continue;
        const p = edgePt(nm, u), d = mul3(unit3(add3(mul3(outDir(nm), 0.5), [0, 0, -0.9])), FRINGE_CM * (0.85 + 0.3 * hash(seed + f * 5))), e = add3(p, d);
        if (!vis(c, [p, e])) continue;
        svg += line([P2(c, p), P2(c, add3(p, mul3(d, 0.5))), P2(c, e)], dark(mfill, 0.28), clamp(s * 0.5, 2.5, 6));
      }
    }
    for (const x of quads) svg += `<path d="${D(ext(x.q))}" fill="${fills[x.k]}"/>`;
    svg += `<g clip-path="url(#${cid})">`;
    for (const [pa, pb, ra, rb, kind] of o.patches ?? []) {
      const pts = Array.from({ length: 12 }, (_, j) => { const an = j / 12 * Math.PI * 2, rr = 1 + jit(seed + j * 7 + Math.round(pa * 50), 0.16); return P2(c, bil(G, (pa + Math.cos(an) * ra * rr) * NI, (pb + Math.sin(an) * rb * rr) * NK)); });
      svg += `<path d="${LK.smoothPath(pts, true, 0.5)}" fill="${kind === "lit" ? "#F2EAD8" : col("crack")}" opacity="${kind === "lit" ? 0.2 : 0.24}"/>`;
    }
    const sw = clamp(s * 0.7, 2.2, 4.5), sc = mix(mfill, ink, 0.3), NR = Math.max(SHAWL_ROWS, Math.round(lenA * NI / (STITCH * 1.5)));
    for (let r = 0; r < NR; r++) {
      const a = NI * (0.04 + 0.92 * r / (NR - 1)); if (Math.min(NI - 1, Math.floor(a)) !== i) continue;
      const cnt = Math.max(3, Math.floor(lenB * NK / STITCH)), dA = STITCH / 2 / lenA, dB = STITCH * 0.42 / lenB;
      for (let j = 0; j < cnt; j++) {
        const b = NK * (j + 0.5 + (r % 2) * 0.5) / (cnt + 0.5), P = [bil(G, a - dA, b - dB), bil(G, a + dA * 0.7, b), bil(G, a - dA, b + dB)];
        if (!vis(c, P)) continue;
        svg += line(P.map((p) => P2(c, p)), sc, sw, 0.9);
      }
    }
    svg += `</g>`;
    const edge = (aa, bb) => { svg += line([P2(c, aa), P2(c, bb)], ink, inkW(s) * 0.9, 0.85); };
    for (const x of quads) { const q = x.q; if (x.k === 0) edge(q[0], q[3]); if (x.k === NK - 1) edge(q[1], q[2]); if (i === 0) edge(q[0], q[1]); if (i === NI - 1) edge(q[3], q[2]); }
    items.push({ z: c.project(fc0).z, svg });
  }
  return items;
}

// =========================================================================================================================================
// ITEM 1: rocking chair
// =========================================================================================================================================
export const CHAIR = { x: 360, y: 225, turn: 20, R: 70 };
export const chairAngle = (t, deg = 4, period = 1.4, decay = 0.6) => deg * Math.pow(decay, Math.max(0, t) / period) * Math.cos(2 * Math.PI * Math.max(0, t) / period);
const bu = (h) => -18 - (h - 43) * 0.17;                       // the back posts lean back about 10 deg: local u of the back at height h

export function chair(c, t = 0, st = {}) {
  st = warm(st);
  const A = CHAIR.turn * Math.PI / 180, fx = [Math.cos(A), Math.sin(A)], rx = [-Math.sin(A), Math.cos(A)], R = CHAIR.R, th = chairAngle(t, st.rock ?? 0) * Math.PI / 180;
  const T = (u, v, h) => { const dh = h - R, uu = u * Math.cos(th) - dh * Math.sin(th), hh = u * Math.sin(th) + dh * Math.cos(th), U = uu - R * th; return [CHAIR.x + fx[0] * U + rx[0] * v, CHAIR.y + fx[1] * U + rx[1] * v, R + hh]; };
  const W = { key: "dresser", keyT: "dresserT" }, faces = [], box = (u0, u1, v0, v1, h0, h1, o = {}) => faces.push(...boxFaces((i, j, k) => T(i ? u1 : u0, j ? v1 : v0, k ? h1 : h0), "dresser", { ...W, ...o }));
  const shear = (uf, v0, v1, h0, h1, w, o = {}) => faces.push(...boxFaces((i, j, k) => T(uf(k ? h1 : h0) + (i ? w : -w), j ? v1 : v0, k ? h1 : h0), "dresser", { ...W, ...o }));   // a post whose u depends on h
  const cr = (u) => R - Math.sqrt(R * R - u * u), cen = T(0, 0, 40);
  // rockers: curved boards, 4.5 cm deep, 2.6 cm thick, at v = +-19
  for (const vs of [-1, 1]) {
    const us = [-42, -33, -24, -14, -5, 5, 14, 24, 33, 42], bt = us.map((u) => (v) => T(u, v, cr(u))), tp = us.map((u) => (v) => T(u, v, cr(u) + 4.5)), v0 = vs * 19 - 1.3, v1 = vs * 19 + 1.3;
    faces.push(mkFace([...us.map((_, i) => bt[i](v1)), ...us.map((_, i) => tp[us.length - 1 - i](v1))], cen, { ...W, seed: 40 + vs }), mkFace([...us.map((_, i) => bt[i](v0)), ...us.map((_, i) => tp[us.length - 1 - i](v0))], cen, { ...W, seed: 42 + vs }));
    for (let i = 0; i < us.length - 1; i++) { faces.push(mkFace([bt[i](v0), bt[i + 1](v0), bt[i + 1](v1), bt[i](v1)], cen, { ...W, seed: 50 + i }), mkFace([tp[i](v0), tp[i + 1](v0), tp[i + 1](v1), tp[i](v1)], cen, { ...W, seed: 60 + i })); }
    faces.push(mkFace([bt[0](v0), tp[0](v0), tp[0](v1), bt[0](v1)], cen, { ...W, seed: 70 }), mkFace([bt[9](v0), tp[9](v0), tp[9](v1), bt[9](v1)], cen, { ...W, seed: 71 }));
    // legs: front u 17 (straight to the seat), rear (leans with the back)
    const fl = cr(17) + 4, rl = cr(-14) + 4;
    box(15.2, 18.8, vs * 18 - 1.8, vs * 18 + 1.8, fl, 42, { seed: 80 + vs });
    shear(bu, vs * 18 - 1.8, vs * 18 + 1.8, rl, 99, 1.8, { seed: 82 + vs });
    box(15.2, 18.8, vs * 18 - 1.8, vs * 18 + 1.8, 42, 67, { seed: 84 + vs });      // front arm post
    box(-19.5, 18.8, vs * 18 - 1.9, vs * 18 + 1.9, 65.5, 68, { seed: 86 + vs });  // arm rail
    box(-12, 14, vs * 18 - 1, vs * 18 + 1, 17, 19, { seed: 88 + vs });             // side stretcher
  }
  box(-18, 20, -22, 22, 40, 43.2, { seed: 90, top: { d: grain(4, 0.3) } });        // the seat
  box(16, 18, -18, 18, 22, 24, { seed: 92 });                                       // front stretcher
  for (const [h0, h1, sd] of [[58, 66, 1], [70, 78, 2], [82, 90, 3]]) shear(bu, -17, 17, h0, h1, 1.1, { seed: 100 + sd, pX: { d: grain(2, 0.3) } });   // back slats
  shear(bu, -20, 20, 94, 99.5, 1.6, { seed: 110, pX: { d: grain(3, 0.3) } });       // top rail
  const items = faceItems(c, faces, st);
  if ((st.shawl ?? "onChair") === "onChair") items.push(...shawlOnChair(c, st, T));
  return paint(items);
}
function shawlOnChair(c, st, T) {
  const rows = [];   // [h, u, halfWidth] down the front of the back, over the crest, down the rear; triangle 120 x 60 with its apex at the bottom rear
  const path = [[70, 2.6, 27], [80, 2.5, 28], [90, 2.4, 29], [98, 1.8, 30], [101.2, -1.2, 30], [100, -5, 30], [92, -6.6, 28.5], [80, -7.6, 25], [66, -8.6, 20], [52, -9.4, 14.5], [40, -10, 8.5], [31, -10.5, 3.5]];
  const G = path.map(([h, du, hw], i) => Array.from({ length: 7 }, (_, k) => {
    const v = -hw + 2 * hw * k / 6, drop = Math.max(0, Math.abs(v) - 21) * 0.75, fold = Math.sin(k * 1.9 + i * 0.8) * (h < 98 ? 1.1 : 0.4), u = (h > 99 ? bu(98) : bu(Math.min(h, 98))) + du + fold + (h < 98 && h > 60 ? 0 : 0);
    return T(u, v, h - (h < 99 ? drop * (0.3 + 0.7 * (h > 85 ? 1 : 0.5)) : drop));
  }));
  return clothItems(c, st, G, "shawl", 7, { fringe: ["k0", "k1", "i1"], patches: [[0.2, 0.3, 0.2, 0.2, "lit"], [0.7, 0.68, 0.22, 0.2, "shade"]] });
}

// =========================================================================================================================================
// ITEM 2: the shawl on the stairs (shot 28)
// =========================================================================================================================================
export function shawlStairs(c, st = {}) {
  st = warm(st);
  const K = 8, xs = Array.from({ length: K + 1 }, (_, k) => 230 + 36 * k / K), hb = (x) => 143.2 + 23.4 * sstep((x - 243) / 10), G = [];
  for (const y of [20, 34, 48, 62, 74, 80]) G.push(xs.map((x, k) => [x + jit(y * 3 + k, 0.3), y + jit(k * 5 + y, 0.3), hb(x) + 0.8 + Math.sin(k * 1.7 + y * 0.2) * 0.5]));
  const NH = 12;
  for (let j = 1; j <= NH; j++) {
    const r = j / NH, ex = Math.pow(r, 1.7), eh = 1 - Math.pow(1 - r, 1.6);
    G.push(xs.map((x, k) => [lerp(x, 299, ex) + jit(j * 7 + k, 0.4), 82.4 + 6.5 * Math.sin(Math.PI * Math.min(1, r * 1.05)) * (1 - 0.35 * r) + 1.2 * Math.sin(k * 2.1 + j) - (r === 1 ? 0 : 0), lerp(hb(x), 40 + 55 * k / K, eh) - 2.2 * Math.sin(Math.PI * r) * Math.sin(k * 1.3)]));
  }
  G[G.length - 1] = G[G.length - 1].map((p, k) => [299, 86, 95 - 55 * k / K]);
  const items = clothItems(c, st, G, "shawl", 11, { fringe: ["k0", "k1"], patches: [[0.3, 0.3, 0.14, 0.22, "shade"], [0.55, 0.65, 0.14, 0.2, "lit"], [0.82, 0.4, 0.12, 0.25, "shade"]] }), s = c.project([299, 86, 70]).s;
  items.push({ z: c.project([299, 86, 70]).z - 5, svg: line([P2(c, [299, 86.2, 38]), P2(c, [299, 86.2, 97])], col("crack"), Math.max(1.4, s * 1.1), 0.9) });
  return paint(items);
}

// =========================================================================================================================================
// ITEM 3: box bed, quilt, pillow, bedCover
// =========================================================================================================================================
export const BED2 = { y: 358, pillow: { x0: 436, x1: 466, y0: 340, y1: 378, h: 34 }, shelf: { x0: 448, x1: 466, y0: 322, y1: 346, h: 60 }, patch: 14, headBoard: 66, footBoard: 42, quiltTop: 36 };
// a height-field surface drawn as lit quads: Z(x, y) -> h, colour(x, y) -> key | { fill }
function meshItems(c, st, o) {
  const NX = o.nx, NY = o.ny, G = Array.from({ length: NX + 1 }, (_, i) => Array.from({ length: NY + 1 }, (_, j) => { const x = lerp(o.x0, o.x1, i / NX), y = lerp(o.y0, o.y1, j / NY); return [x, y, o.Z(x, y)]; }));
  const quads = [], cp = camPos(c);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], fc = mid3(q); let nn = unit3(crs(sub3(q[1], q[0]), sub3(q[3], q[0]))); if (nn[2] < 0) nn = mul3(nn, -1);
    if (dot3(nn, sub3(cp, fc)) <= 0 || !vis(c, q)) continue;
    const t = lightT(st, fc, nn), cl = o.colour(fc[0], fc[1]), fill0 = cl.fill ? mix(cl.fill, col("flameCore"), 0.06 * t) : tint(cl.key, t), fill = mix(fill0, col("soot"), cl.dk ?? 0);
    quads.push({ z: c.project(fc).z, svg: `<path d="${D(q.map((p) => P2(c, p)))}" fill="${fill}" stroke="${fill}" stroke-width="0.9" stroke-linejoin="round"/>` });
  }
  const s = c.project(mid3([G[0][0], G[NX][NY]])).s;
  let svg = paint(quads);
  if (o.seams) svg += o.seams(c, G, s);
  const per = [];
  for (let i = 0; i <= NX; i++) per.push(P2(c, G[i][0])); for (let j = 1; j <= NY; j++) per.push(P2(c, G[NX][j])); for (let i = NX - 1; i >= 0; i--) per.push(P2(c, G[i][NY])); for (let j = NY - 1; j >= 1; j--) per.push(P2(c, G[0][j]));
  svg += LK.ink(D(cut(per, o.seed, clamp(s * 0.2, 0.4, 1.8), 50)), inkW(s), o.seed, 0.25, col("ink"));
  return { z: o.z ?? c.project(mid3([G[0][0], G[NX][NY]])).z, svg };
}
const quiltCol = (x, y) => { const a = Math.floor((x - 300) / BED2.patch), b = Math.floor((y - 318) / BED2.patch), r = hash(a * 31 + b * 17 + 5); return { key: r < 0.38 ? "quilt1" : r < 0.72 ? "quilt2" : "quilt3", dk: 0.04 * ((a + b) % 3) }; };

// the child under the quilt: height profile along x (feet at 328), half width across y
const prof = [[326, 0], [330, 6], [346, 8.5], [368, 10.5], [388, 12.5], [404, 14.5], [418, 16.5], [432, 17]];
const profAt = (x) => { if (x <= prof[0][0]) return 0; for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], sstep((x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]))); return prof[prof.length - 1][1]; };
const halfW = (x) => lerp(8, 15, sstep((x - 330) / 100));

function quiltItem(c, st) {
  const pose = st.pose ?? "lie", edge = clamp(st.edge ?? 0, 0, 9), slide = clamp(st.slide ?? 0, 0, 1), body = st.body ?? 0;
  const xe = (st.edgeX ?? (body ? (pose === "sit" ? 414 : 424) : 436)) + edge * 1.4 - 15 * slide, x0 = 304, y0 = 322, y1 = 394;
  const nx = Math.max(6, Math.round((xe - x0) / 7)), Z = (x, y) => {
    let h = BED2.quiltTop - 0.3 + 0.35 * Math.sin(x * 0.19) * Math.sin(y * 0.23);
    if (body) {
      let pr = profAt(x); if (pose === "sit") pr = Math.min(pr, 11.5) * (x > 396 ? 1 : 1);
      h += pr * Math.exp(-(((y - BED2.y) / halfW(x)) ** 2));
      h += edge * sstep((x - (xe - 26)) / 26) * Math.exp(-(((y - BED2.y) / 9) ** 2));
      h += slide * 2.6 * Math.exp(-(((x - (xe - 8 - 6 * Math.sin(y * 0.4))) / 5) ** 2)) * Math.exp(-(((y - BED2.y) / 22) ** 2));
    }
    return h;
  };
  const seams = (cc, G, s) => {
    let o = "";
    const NX = G.length - 1, NY = G[0].length - 1, pt = (x, y) => [x, y, Z(x, y) + 0.15];
    for (let a = 1; x0 + a * BED2.patch < xe - 1; a++) { const x = x0 + a * BED2.patch; o += line(Array.from({ length: NY + 1 }, (_, j) => P2(cc, pt(x, lerp(y0, y1, j / NY)))), dark(col("quilt2"), 0.6), Math.max(0.7, s * 0.28), 0.55); }
    for (let b = 1; y0 + b * BED2.patch < y1 - 1; b++) { const y = y0 + b * BED2.patch; o += line(Array.from({ length: NX + 1 }, (_, i) => P2(cc, pt(lerp(x0, xe, i / NX), y))), dark(col("quilt2"), 0.6), Math.max(0.7, s * 0.28), 0.55); }
    for (let a = 0; a < (xe - x0) / BED2.patch; a++) for (let b = 0; b < (y1 - y0) / BED2.patch; b++) if (hash(a * 13 + b * 7) < 0.5) { const p = P2(cc, pt(x0 + (a + 0.5) * BED2.patch, y0 + (b + 0.5) * BED2.patch)); o += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(0.8, s * 0.35))}" fill="${dark(col("quilt2"), 0.55)}" opacity="0.6"/>`; }
    return o;
  };
  const m = meshItems(c, st, { x0, x1: xe, y0, y1, nx, ny: 10, Z, colour: quiltCol, seams, seed: 5 });
  // the lifted lip + 2 mitten knuckles on the edge
  const topZ = Z(xe, BED2.y) + 0.2;
  let extra = line(Array.from({ length: 9 }, (_, j) => { const y = lerp(y0 + 6, y1 - 6, j / 8); return P2(c, [xe, y, Z(xe, y) + 0.3]); }), col("flameCore"), Math.max(0.8, c.project([xe, BED2.y, topZ]).s * 0.35), 0.28);
  if (st.knuckles ?? edge > 0) for (const dy of [-5.5, 5]) {
    const mm = frame(c, [xe - 1.5, BED2.y + dy, topZ + 1.4], [1, 0, 0], [0, 1, 0]), sK = c.project([xe, BED2.y + dy, topZ]).s, t = lightT(st, [xe, BED2.y, topZ], [0, 0, 1]), d = D(ellPts(mm, 0, 0, 3.4, 2.6, 10, 61 + dy, 0.08));
    extra += `<path d="${d}" fill="${tint("shawl", t)}" stroke="${col("ink")}" stroke-width="${n(inkW(sK))}"/>` + line([mm(-1.6, -1), mm(0.4, 0), mm(-1.6, 1)], dark(tint("shawl", t), 0.4), Math.max(0.8, sK * 0.3), 0.7);
  }
  return { z: m.z, svg: m.svg + extra };
}

// boards of the box (outer): name -> [x0, y0, h0, x1, y1, h1, nearTest(cam)]
const BOARDS = {
  N: [300, 318, 0, 470, 322, BED.side, (p) => p[1] < 318], S: [300, 394, 0, 470, 398, BED.side, (p) => p[1] > 398],
  foot: [300, 318, 0, 304, 398, BED2.footBoard, (p) => p[0] < 300], head: [466, 318, 0, 470, 398, BED2.headBoard, (p) => p[0] > 470],
};
function bedLayers(c, st) {
  st = warm(st);
  const cp = camPos(c), back = [], cover = [], boardFaces = (nm, o = {}) => { const b = BOARDS[nm]; return boxFaces(aabb(b[0], b[1], b[2], b[3], b[4], b[5]), "plank", { keyT: "plankT", seed: 120 + nm.length, pX: { d: grain(3, 0.3) }, mX: { d: grain(3, 0.3) }, pY: { d: grain(3, 0.3) }, mY: { d: grain(3, 0.3) }, top: { d: grain(2, 0.3) }, ...o }); };
  for (const nm of Object.keys(BOARDS)) { const near = BOARDS[nm][6](cp); (near ? cover : back).push(...faceItems(c, boardFaces(nm), st)); }
  // the head-board ledge (shelf + 2 brackets)
  const sh = BED2.shelf, lf = [...boxFaces(aabb(sh.x0, sh.y0, sh.h - 2.2, sh.x1, sh.y1, sh.h), "plank", { keyT: "plankT", seed: 140, top: { d: grain(2, 0.3) } }), ...boxFaces(aabb(sh.x0 + 1, sh.y0 + 1, sh.h - 7, sh.x0 + 3.5, sh.y0 + 3, sh.h - 2.2), "plank", { keyT: "plankT", seed: 141 }), ...boxFaces(aabb(sh.x0 + 1, sh.y1 - 3, sh.h - 7, sh.x0 + 3.5, sh.y1 - 1, sh.h - 2.2), "plank", { keyT: "plankT", seed: 142 })];
  const lfi = faceItems(c, lf, st); lfi.forEach((i) => { i.z += 0; });
  back.push(...lfi);
  // mattress: straw tick h 12..34 (inner box x 304..466, y 322..394)
  const mat = faceItems(c, boxFaces(aabb(304, 322, 12, 466, 394, 34), "quilt2", { seed: 150, dk: 0.42, top: { d: grain(7, 0.3) }, mY: { d: grain(3, 0.3) }, pY: { d: grain(3, 0.3) } }), st);
  const pl = BED2.pillow, dent = st.dent ?? 1, cx = (pl.x0 + pl.x1) / 2, cy = (pl.y0 + pl.y1) / 2;
  const pil = meshItems(c, st, { x0: pl.x0, x1: pl.x1, y0: pl.y0, y1: pl.y1, nx: 8, ny: 10, seed: 9, Z: (x, y) => { const u = (x - cx) / 15, v = (y - cy) / 19, dome = Math.max(0, 1 - u * u * 0.6 - v * v * 0.9); return pl.h + 9 * Math.sqrt(dome) - dent * 4.6 * Math.exp(-(((x - 451) ** 2 + (y - BED2.y) ** 2) / 70)); },
    colour: (x, y) => ({ key: "bone", dk: 0.12 + 0.1 * hash(Math.floor(x / 3) * 7 + Math.floor(y / 3)) }),
    seams: (cc, G, s) => line([P2(cc, [pl.x0 + 1.5, cy, pl.h + 4]), P2(cc, [cx, cy - 4, pl.h + 8]), P2(cc, [pl.x1 - 1.5, cy, pl.h + 4])], dark(col("bone"), 0.5), Math.max(0.7, s * 0.3), 0.4) });
  // far boards first, then ledge, mattress, pillow
  back.sort((a, b) => b.z - a.z);
  const backSvg = back.map((i) => i.svg).join("") + paint(mat) + pil.svg;
  const quilt = quiltItem(c, { ...st, body: st.body ?? 0 }), coverSvg = quilt.svg + paint(cover);
  return { back: backSvg, cover: coverSvg };
}
export function bed(c, st = {}) { const L = bedLayers(c, st), layer = st.layer ?? "all"; return layer === "back" ? L.back : layer === "cover" ? L.cover : L.back + L.cover; }
export function bedCover(c, st = {}) { return bedLayers(c, { body: 1, ...st }).cover; }

// =========================================================================================================================================
// ITEM 4: furniture surfaces (contacts.surface lines)
// =========================================================================================================================================
export function furnSurfaces(c, o = {}) {
  const yw = c.v.yaw * Math.PI / 180, r = [-Math.sin(yw), Math.cos(yw)], axis = Math.abs(r[0]) >= Math.abs(r[1]) ? "x" : "y";
  const seg = (a, b) => { const p = c.project(a), q = c.project(b); return p.x <= q.x ? [[p.x, p.y], [q.x, q.y]] : [[q.x, q.y], [p.x, p.y]]; };
  const side = o.side ?? "N", by = side === "N" ? 320 : 396, bs = seg([305, by, BED.side], [465, by, BED.side]);
  const sx = STOOL.x, sy = STOOL.y, ss = axis === "x" ? seg([sx - STOOL.r, sy, STOOL.h], [sx + STOOL.r, sy, STOOL.h]) : seg([sx, sy - STOOL.r, STOOL.h], [sx, sy + STOOL.r, STOOL.h]);
  const hs = axis === "x" ? seg([400, 281, 42], [430, 281, 42]) : seg([415, 262, 42], [415, 300, 42]), L = BED2.shelf, ls = axis === "x" ? seg([448, 330, L.h], [464, 330, L.h]) : seg([456, 322, L.h], [456, 340, L.h]);
  return { bedSide: surface("bedSide", ...bs), stool: surface("stool", ...ss), hob: surface("hob", ...hs), ledge: surface("ledge", ...ls) };
}
