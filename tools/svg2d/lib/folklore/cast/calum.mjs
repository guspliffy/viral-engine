// Calum (8, 3.76 H tall crown to sole: head height H = crown to chin, same H as the cast), traced from sheet C1 and rigged (joints measured, see calum-rig.mjs).
//   drawCalum({ view, x, y, H, pose, flip, id, look, expr }): view "front" | "tq" (3/4 to screen-right; "full" = tq) | "profile" (faces screen-right) | "back";
//   view "close" + expr "eager" | "shout" | "strain" | "fear" = C1's four close-up heads (head + shoulders; origin = the chin, crown = 1 H up; head turns / nods on the neck, pose.head / pose.neck);
//   any other view whose trace/calum/<view>.json.gz exists is picked up by name (C1's action keys "sit", "clutch", "jump") as a
//   STATIC key drawing: the body is the drawing, the head turns / nods on the neck (pose.head, pose.neck), blink / mouth work; limbs are not rigged.
//   pose (turnaround views) as Papa's, deg relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN, thighF shinF footF,
//   armN foreN armF foreF (N = screen-left limb, F = screen-right); thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest boot on y; blink 0..1; mouth 0..1.
// Parts: hat (teal bonnet), hair, face, ear(s), neck, collar, coat (jacket + pocket + buttons), sleeveN/F, legN/legF (breeches + socks), bootN/F.
// Calum has NO hand parts in the standing views (the cuffs cover them, design: cuff 0.18 H past the fingertips).
// Safe bends (proof v1, limb gate clean): arm up 70 deg at the shoulder (arm + fore together 90 deg), thigh +-35, knee 0..-55 (back), see calum-proof.mjs ACTS.
import { existsSync } from "node:fs";
import { makeActor } from "./actor.mjs";
import { RIG as RIG0, EXPR, keyRig, closeRig } from "./calum-rig.mjs";
import { loadTraced } from "./traced.mjs";
export { EXPR };
const DIR = new URL("./trace/calum/", import.meta.url);
const BACKINSET = 0.06, SBK_IN = 0.012, HEMTOP = { tq: 1.22, profile: 1.22 };
const lumC = (f) => { const n = parseInt(f.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); };
// path commands -> closed polylines (cubics flattened in 6 steps)
function flatten(cmds) { const out = []; let cur = null, last = null;
  for (const c of cmds) { if (c[0] === "M") { if (cur && cur.length > 2) out.push(cur); cur = [[c[1], c[2]]]; last = [c[1], c[2]]; }
    else if (c[0] === "L") { cur.push([c[1], c[2]]); last = [c[1], c[2]]; }
    else if (c[0] === "C") { const [x0, y0] = last; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t;
      cur.push([u * u * u * x0 + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5], u * u * u * y0 + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6]]); } last = [c[5], c[6]]; }
    else if (c[0] === "Q") { const [x0, y0] = last; for (let k = 1; k <= 4; k++) { const t = k / 4, u = 1 - t; cur.push([u * u * x0 + 2 * u * t * c[1] + t * t * c[3], u * u * y0 + 2 * u * t * c[2] + t * t * c[4]]); } last = [c[3], c[4]]; } }
  if (cur && cur.length > 2) out.push(cur); return out; }
// Sutherland-Hodgman against a convex counter-clockwise polygon
function clip1(o, a, b) { const inn = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0, r = [];
  for (let j = 0; j < o.length; j++) { const p = o[j], q = o[(j + 1) % o.length], ip = inn(p), iq = inn(q);
    if (ip) r.push(p);
    if (ip !== iq) { const d1 = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), d2 = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), t = d1 / (d1 - d2); r.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } }
  return r; }
function clipConvex(poly, clip) { let o = poly; for (let i = 0; i < clip.length && o.length; i++) o = clip1(o, clip[i], clip[(i + 1) % clip.length]); return o; }
// a convex counter-clockwise polygon moved inwards by d on every side
function inset(poly, d) { let o = poly;
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * d, ny = (b[0] - a[0]) / l * d;
    o = clip1(o, [a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]); }
  return o; }
// Backing: the coat is traced WITHOUT the area a near sleeve covers (profile, 3/4: the whole front half of the torso), so lifting the arm shows paper
// through the body. A backing = the convex hull of the coat's own outline points above its hem, in the coat's main colour, on the torso, drawn first.
for (const v of ["front", "tq", "profile", "back"]) { const T = loadTraced(DIR, v), c = T.parts.coat; if (!c || T.parts.backing) continue;
  const pts = [], area = {}; for (const p of c.paths) { let a = 0; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { if (s[i + 1] > 0.97) pts.push([s[i], s[i + 1]]); a++; } area[p.fill] = (area[p.fill] ?? 0) + a; }
  const fill = Object.entries(area).filter(([f]) => { const n = parseInt(f.slice(1), 16); return ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3 > 170; }).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "#f4c896";
  if (v === "tq" || v === "profile") for (const p of (T.parts.sleeveN ?? T.parts.sleeve)?.paths ?? []) for (const q of p.d) for (let i = 1; i < q.length; i += 2) if (q[i + 1] > 1.05) pts.push([q[i], q[i + 1]]);   // the near sleeve lies over the torso's near side: the torso reaches its outer edge
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = inset([...lo.slice(0, -1), ...up.slice(0, -1)], BACKINSET);   // counter-clockwise (y up); kept inside the coat's outline stroke
  // the hull in the coat's main colour, then the sleeves' own drawing (cable knit, ink dropped) clipped to the hull: lifting an arm shows knit, not a flat panel

  const bp = [{ fill: fill, d: [["M", ...hull[0]], ...hull.slice(1).map((p) => ["L", ...p]), ["Z"]] }];
  for (const [n, sp] of Object.entries(T.parts)) { if (!/^sleeve/.test(n)) continue;
    for (const p of sp.paths) { if (lumC(p.fill) < 45) continue; const d = [];
      for (const poly of flatten(p.d)) { const q = clipConvex(poly, hull); if (q.length > 2) d.push(["M", ...q[0]], ...q.slice(1).map((r) => ["L", ...r]), ["Z"]); }
      if (d.length) bp.push({ fill: p.fill, d }); } }
  // tq: the near sleeve carries the torso's near outline; lifting the arm leaves the hull's near (left) edge bare, so an ink ribbon runs along it (hidden under the sleeve when the arm hangs)
  if (v === "tq") for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    if (nx > -0.6 || Math.min(a[1], b[1]) < 1.1 || Math.max(a[1], b[1]) > 2.15) continue; const w = 0.011;
    bp.push({ fill: "#382110", d: [["M", a[0] - nx * w, a[1] - ny * w], ["L", b[0] - nx * w, b[1] - ny * w], ["L", b[0] + nx * w, b[1] + ny * w], ["L", a[0] + nx * w, a[1] + ny * w], ["Z"]] }); }
  // tq, head turned / looking up: paper showed between the collar's far end and the neck patch at the far shoulder (about x 0.29, y 2.55): a collar-coloured patch under everything
  if (v === "tq" && T.parts.collar) { const ar = {}; for (const p of T.parts.collar.paths) { let a = 0; for (const q of p.d) a += q.length; if (lumC(p.fill) > 150) ar[p.fill] = (ar[p.fill] ?? 0) + a; }
    const cf = Object.entries(ar).sort((a, b) => b[1] - a[1])[0]?.[0]; if (cf) for (const [ex, ey, rx, ry] of [[0.29, 2.5, 0.13, 0.19], [0.0, 2.74, 0.13, 0.09]]) bp.splice(1, 0, { fill: cf, d: [["M", ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [ex + rx * Math.cos(k * Math.PI / 4), ey + ry * Math.sin(k * Math.PI / 4)])[0]], ...[1, 2, 3, 4, 5, 6, 7].map((k) => ["L", ex + rx * Math.cos(k * Math.PI / 4), ey + ry * Math.sin(k * Math.PI / 4)]), ["Z"]] }); }   // part 5: a second patch under the near collar end (nods: paper tick between collar and ear) and the far one a little lower (looks up: speck)
  T.parts.backing = { paths: bp }; }
// tq, far arm swung out (steps): the coat's far edge above the pocket has no ink (the far sleeve covers it when the arm hangs), so the gap showed a bare cream edge.
// An ink ribbon along that edge (coat x 0.55 at y 1.62 -> 0.435 at y 2.0, measured from the coat's rightmost points) is added at the end of the tq coat.
{ const T = loadTraced(DIR, "tq"), c = T.parts.coat; if (c && !c.__rib) { c.__rib = true; const E = [[0.55, 1.62], [0.52, 1.74], [0.485, 1.84], [0.455, 1.93], [0.435, 2.0]], w = 0.0085;
  for (let i = 0; i + 1 < E.length; i++) { const [x0, y0] = E[i], [x1, y1] = E[i + 1], l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l * w, ny = -(x1 - x0) / l * w;
    c.paths.push({ fill: "#382110", d: [["M", x0 - nx, y0 - ny], ["L", x1 - nx, y1 - ny], ["L", x1 + nx, y1 + ny], ["L", x0 + nx, y0 + ny], ["Z"]] }); } } }
// tq / profile, steps + arm swings (Fable batch 3 fix 2, part 5): the sleeves and the coat hem are traced as many small fills with hairline seams between them, which
// show paper as white specks along the hem and the cuffs when the limb moves. A flat backing in the part's own main colour (hull of its points, inset) goes UNDER every sleeve
// (it rides on the sleeve, so it turns with the arm) and under the coat's hem band; the seams then show the same cream / knit colour, not paper.
function hullIn(pts, d) { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return inset([...lo.slice(0, -1), ...up.slice(0, -1)], d); }
function mainFill(paths, lo) { const ar = {}; for (const p of paths) { if (lumC(p.fill) < lo) continue; let a = 0; for (const q of p.d) a += q.length; ar[p.fill] = (ar[p.fill] ?? 0) + a; } return Object.entries(ar).sort((a, b) => b[1] - a[1])[0]?.[0]; }
for (const v of ["tq"]) { const T = loadTraced(DIR, v); if (T.__sbk) continue; T.__sbk = true;
  for (const [n, P] of Object.entries(T.parts)) { if (!/^sleeve/.test(n)) continue; const pts = []; for (const p of P.paths) if (lumC(p.fill) > 45) for (const q of p.d) for (let i = 1; i < q.length; i += 2) pts.push([q[i], q[i + 1]]);
    const f = mainFill(P.paths, 130), h = pts.length > 3 && hullIn(pts, SBK_IN); if (f && h && h.length > 2) P.paths.unshift({ fill: f, d: [["M", ...h[0]], ...h.slice(1).map((q) => ["L", ...q]), ["Z"]] }); }
  const c = T.parts.coat; if (c) { const pts = []; for (const p of c.paths) if (lumC(p.fill) > 45) for (const q of p.d) for (let i = 1; i < q.length; i += 2) if (q[i + 1] < HEMTOP[v]) pts.push([q[i], q[i + 1]]);
    const f = mainFill(c.paths.filter((p) => p.d.some((q) => q[2] < HEMTOP[v])), 150), h = pts.length > 3 && hullIn(pts, 0.012); if (f && h && h.length > 2) c.paths.unshift({ fill: f, d: [["M", ...h[0]], ...h.slice(1).map((q) => ["L", ...q]), ["Z"]] }); } }
// front, arms swung out (Fable batch 3 fix 4, part 5): the coat's side edges have no ink of their own (the sleeves carry it when the arms hang), so lifting the arms left a flat cream strip
// beside the pocket / down the left side. An ink ribbon (w 0.0085 each side) along each edge (the coat's min / max x per 0.1 H of height, y 1.1 .. 2.3) is added to the front coat.
{ const T = loadTraced(DIR, "front"), c = T.parts.coat; if (c && !c.__rib) { c.__rib = true; const bin = {};
  for (const p of c.paths) for (const q of p.d) for (let i = 1; i < q.length; i += 2) { const y = q[i + 1]; if (y < 1.05 || y > 2.35) continue; const k = Math.round(y * 10) / 10, b = bin[k] ??= [9, -9]; b[0] = Math.min(b[0], q[i]); b[1] = Math.max(b[1], q[i]); }
  const ks = Object.keys(bin).map(Number).filter((k) => k >= 1.1 && k <= 2.3).sort((a, b) => a - b), w = 0.0085;
  for (const side of [0, 1]) for (let i = 0; i + 1 < ks.length; i++) { const x0 = bin[ks[i]][side], x1 = bin[ks[i + 1]][side], y0 = ks[i], y1 = ks[i + 1], l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l * w, ny = -(x1 - x0) / l * w;
    c.paths.push({ fill: "#382110", d: [["M", x0 - nx, y0 - ny], ["L", x1 - nx, y1 - ny], ["L", x1 + nx, y1 + ny], ["L", x0 + nx, y0 + ny], ["Z"]] }); } } }
// front, near sleeve: the traced cuff has a thin pale spike below its lower edge (x -0.47 .. -0.38, down to y 0.96; ragged cuff end of the arms-out poses). The small fills that make it are dropped and the
// ink outline's points / controls in that box are pulled up to the cuff's lower edge (y 1.09).
{ const T = loadTraced(DIR, "front"), sl = T.parts.sleeveN; if (sl && !sl.__spk) { sl.__spk = true;
  sl.paths = sl.paths.filter((p) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); }
    return !(y0 < 1.08 && y1 < 1.14 && x0 > -0.5 && x1 < -0.37 && lumC(p.fill) > 30); });
  for (const p of sl.paths) if (lumC(p.fill) < 30) for (const q of p.d) for (let i = 1; i < q.length; i += 2) if (q[i + 1] < 1.09 && q[i] > -0.5 && q[i] < -0.36) q[i + 1] = 1.09; } }
// profile, arm raised (Fable batch 3 fix 4, part 5): the sleeve's front edge (x max) has no ink of its own (it lies over the coat at rest), so a raised arm showed a pale ragged strip on top of the forearm.
// An ink ribbon (w 0.0085 each side) along the sleeve's max-x per 0.1 H of height (y 1.2 .. 1.95) is added at the end of the sleeve (at rest it is the arm's front outline).
{ const T = loadTraced(DIR, "profile"), sl = T.parts.sleeve; if (sl && !sl.__rib) { sl.__rib = true; const bin = {};
  for (const p of sl.paths) for (const q of p.d) for (let i = 1; i < q.length; i += 2) { const y = q[i + 1]; if (y < 1.15 || y > 2.35) continue; const k = Math.round(y * 10) / 10; bin[k] = Math.max(bin[k] ?? -9, q[i]); }
  const ks = Object.keys(bin).map(Number).filter((k) => k >= 1.2 && k <= 1.95).sort((a, b) => a - b), w = 0.007;
  for (let i = 0; i + 1 < ks.length; i++) { const x0 = bin[ks[i]], x1 = bin[ks[i + 1]], y0 = ks[i], y1 = ks[i + 1], l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l * w, ny = -(x1 - x0) / l * w;
    sl.paths.push({ fill: "#382110", d: [["M", x0 - nx, y0 - ny], ["L", x1 - nx, y1 - ny], ["L", x1 + nx, y1 + ny], ["L", x0 + nx, y0 + ny], ["Z"]] }); } } }
// tq near cuff: a small dark dash on the cuff's lower edge (the "hem scrap" at thigh 30, knee 30): dropped (raw dark fill lum < 75, under 0.06 x 0.03 H, y 1.0 .. 1.15).
{ const T = loadTraced(DIR, "tq"), sl = T.parts.sleeveN; if (sl && !sl.__dash) { sl.__dash = true;
  sl.paths = sl.paths.filter((p) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); }
    return !(lumC(p.fill) < 75 && x1 - x0 < 0.06 && y1 - y0 < 0.03 && y0 > 1.0 && y1 < 1.15 && x0 > -0.5 && x1 < -0.3); }); } }
// Close-up heads (fix 8): the traced coat has tiny holes (paper shows as white specks in eager / shout / strain), and in fear a brown shade patch (#c18c65, lower right)
// the sheet does not have. The patch is dropped; a backing in the coat's main colour (hull of the coat's points, inset 0.012 H) goes under the coat.
for (const v of ["p1", "p2", "p3", "p4"]) { if (!existsSync(new URL(`${v}.json.gz`, DIR))) continue; const T = loadTraced(DIR, v), c = T.parts.coat; if (!c || T.parts.backing) continue;
  if (v === "p4") c.paths = c.paths.filter((p) => { if (p.fill !== "#c18c65") return true; let x0 = 9, y1 = -9; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); y1 = Math.max(y1, q[i + 1]); } return !(x0 > 0.15 && y1 < -0.37); });
  const pts = [], area = {}; for (const p of c.paths) { let a = 0; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { pts.push([q[i], q[i + 1]]); a++; } area[p.fill] = (area[p.fill] ?? 0) + a; }
  const fill = Object.entries(area).filter(([f]) => lumC(f) > 200).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "#f5ca9a";
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = inset([...lo.slice(0, -1), ...up.slice(0, -1)], 0.012);
  T.parts.backing = { paths: [{ fill, d: [["M", ...hull[0]], ...hull.slice(1).map((q) => ["L", ...q]), ["Z"]] }] }; T.order = ["backing", ...T.order];
  // Ear notch (Fable batch 3, fix 1): under the ear, between the jaw and the collar, the sheet draws a small dark-brown shadow triangle; the trace lost it, so a head
  // turn (ear / jaw swing) showed paper there. The shadow polygon (box px of the sheet crop, drawn from the sheet; reaches under the ear and the collar so it stays hidden
  // at rest) goes in the backing, in the ink brown. Converted to H units with the trace's origin / Hpx.
  const NOTCH = [[-0.40, 0.10], [-0.34, 0.175], [-0.29, 0.19], [-0.20, 0.09], [-0.20, -0.04], [-0.30, -0.03], [-0.38, 0.03]];   // H units, origin = the chin (same in all four heads)
  T.parts.backing.paths.push({ fill: "#382110", d: [["M", ...NOTCH[0]], ...NOTCH.slice(1).map((q) => ["L", ...q]), ["Z"]] }); }
// "clutch, head down" (Fable batch 3 fix 3, part 5): nodding the head lifts the ear / jaw off the sleeve's top edge and a white arc of paper showed between the ear and the collar.
// The sheet has the cream knit rising to the ear there: a knit-coloured patch (H units, origin = the chin like the trace) under the whole body, torso-bound, hidden at rest.
{ const T = loadTraced(DIR, "clutch"); if (T.parts.coat && !T.parts.backing) { const NP = [[-0.22, 2.42], [-0.22, 2.52], [-0.16, 2.59], [0, 2.60], [0.22, 2.54], [0.30, 2.44], [0.30, 2.2], [-0.22, 2.2]];
  T.parts.backing = { paths: [{ fill: "#f0c595", d: [["M", ...NP[0]], ...NP.slice(1).map((q) => ["L", ...q]), ["Z"]] }] }; T.order = ["backing", ...T.order]; } }
// Close-up freckles (Fable batch 3 fix 5, part 5): the sheet's are red-orange (#d9603c) and bigger than the browner ones blushSvg (traced.mjs, fixed colour #c9785a at 0.75) draws. traced.mjs cannot take a colour,
// so the freckles move into the face part as flat discs in the sheet colour (radius = 0.8 x the old r * 1.1 H) and T.freckles is emptied.
for (const v of ["p1", "p2", "p3", "p4"]) { if (!existsSync(new URL(`${v}.json.gz`, DIR))) continue; const T = loadTraced(DIR, v); if (T.__frk || !T.parts.face || !T.freckles?.length) continue; T.__frk = true;
  for (const [fx, fy, r] of T.freckles) { const R = r * 1.1 * 0.8, pts = Array.from({ length: 12 }, (_, k) => [fx + R * Math.cos(k * Math.PI / 6), fy + R * Math.sin(k * Math.PI / 6)]);
    T.parts.face.paths.push({ fill: "#d9603c", d: [["M", ...pts[0]], ...pts.slice(1).map((q) => ["L", ...q]), ["Z"]] }); }
  T.freckles = []; }
// Breeches under the hem (fix 7, all four views): the tracer gave the hem's shadow band (dark brown, just under the coat's hem, over both breeches) and in the front a pale speck
// between the legs to the coat part; the sheet's breeches are plain brown there. Coat paths wholly below the hem line: the dark ones take the breeches brown, the pale speck is dropped
// (dropping the band left paper beside the leg tops). Hem line / window per view: BAND = [y0 min, y1 max]; the breeches brown is read from the leg part's main fill.
const BAND = { front: [0.8, 0.95], tq: [0.9, 1.0], profile: [0.7, 1.06], back: [0.9, 1.0] };
for (const [v, [lo, hi]] of Object.entries(BAND)) { const T = loadTraced(DIR, v), c = T.parts.coat; if (!c || c.__f7) continue; c.__f7 = true; const keep = [];
  const area = {}; for (const n of ["legN", "legF"]) for (const p of T.parts[n]?.paths ?? []) { let a = 0; for (const q of p.d) a += q.length; if (lumC(p.fill) > 60 && lumC(p.fill) < 110) area[p.fill] = (area[p.fill] ?? 0) + a; }
  const brown = v === "front" ? "#704429" : (Object.entries(area).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "#704429");
  for (const p of c.paths) { let y1 = -9, y0 = 9, x0 = 9, x1 = -9; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { y1 = Math.max(y1, q[i + 1]); y0 = Math.min(y0, q[i + 1]); x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); }
    if (y1 < hi + 0.0001 && y0 > lo && x1 - x0 > 0.1 && lumC(p.fill) < 110 && lumC(p.fill) > 30) { if (process.env.CALUM_DBG) p.fill = "#ff00ff"; else p.fill = brown; }
    else if (v === "front" && y1 < 0.95 && y0 > 0.8 && p.fill === "#f5c897") continue;
    keep.push(p); }
  c.paths = keep;
  // the same shade sits in the leg parts of the turnaround views (leg path #56341e / #51301b, top of the breeches): it takes the main breeches brown
  if (v !== "front") for (const n of ["leg", "legN", "legF"]) for (const p of T.parts[n]?.paths ?? []) { let y0 = 9, y1 = -9; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); }
    const m = parseInt(p.fill.slice(1), 16), r = m >> 16, b = m & 255, l = lumC(p.fill);
    if (y0 > 0.68 && y1 < 1.0 && l > 40 && l < 72 && r - b >= 25) p.fill = process.env.CALUM_DBG ? "#00ff00" : brown; } }
// Neck: a skin patch added behind the traced neck, from its base up into the head, so a nod / look up (the chin leaves the collar) shows skin, not paper.
for (const v of ["front", "tq", "back", "profile"]) { const T = loadTraced(DIR, v), n = T.parts.neck; if (!n || n.__ext) continue; n.__ext = true;
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const area = {};
  for (const p of n.paths) { let a = 0; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]); a++; } if (lumC(p.fill) > 120) area[p.fill] = (area[p.fill] ?? 0) + a; }
  const fill = Object.entries(area).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!fill) continue;
  const w = (x1 - x0) * 0.2, X0 = x0 + w, X1 = x1 - w, Y0 = y0 + 0.05, Y1 = y1 + 0.14;
  n.paths.unshift({ fill, d: [["M", X0, Y0], ["L", X1, Y0], ["L", X1, Y1], ["L", X0, Y1], ["Z"]] }); }
// Ink colour (fix 10): the 4x upscale of the sheet turned its brown outline near-black (rgb 7,5,3; the sheet's own line is about rgb 54,33,16). Every warm dark fill of
// the traces (lines, eye / brow / mouth ink, hat ribs) is blended up to the sheet's brown (full brown at luminance 14, the traced value back at 75); cool dark teal
// (the hat's shade) is left alone. The same brown is the line colour of the blink / mouth strokes (T.line).
const INK = [56, 33, 16];
const inkFix = (f) => { const n = parseInt(f.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, l = 0.299 * r + 0.587 * g + 0.114 * b;
  if (l >= 75 || r < g - 2 || r < b) return f; const w = Math.min(1, Math.max(0, (l - 14) / 61)), c = [r, g, b].map((v, i) => Math.round(INK[i] * (1 - w) + v * w));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
for (const v of ["front", "tq", "profile", "back", "sit", "clutch", "jump", "p1", "p2", "p3", "p4"]) { if (!existsSync(new URL(`${v}.json.gz`, DIR))) continue; const T = loadTraced(DIR, v); if (T.__ink) continue; T.__ink = true;
  T.line = "#" + INK.map((x) => x.toString(16).padStart(2, "0")).join("");
  for (const P of Object.values(T.parts)) for (const p of P.paths) p.fill = inkFix(p.fill); }
// Profile (fix 7b): the box the sleeve's cuff drew into the coat (ink arc at the pocket / cuff: coat paths 2, 196, 198-202 of the profile trace, found by lum < 125 inside x -0.2..0.35, y 1.05-1.3)
// stays behind as a ghost when the arm swings; the sleeve now owns its own cuff (sleeve seeds), so these are dropped.
{ const T = loadTraced(DIR, "profile"), c = T.parts.coat; if (c && !c.__f7b) { c.__f7b = true;
  c.paths = c.paths.filter((p) => { let y0 = 9, y1 = -9, x0 = 9, x1 = -9; for (const q of p.d) for (let i = 1; i < q.length; i += 2) { y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); }
    return !(lumC(p.fill) < 125 && lumC(p.fill) > 20 && y0 > 1.03 && y1 < 1.3 && x0 > -0.2 && x1 < 0.35 && x1 - x0 > 0.03); }); } }
const cache = {};
// RIG: the measured turnaround rigs, plus a key rig for any other view that has a trace file
const RIG = new Proxy(RIG0, {
  get(t, v) { if (typeof v !== "string") return t[v]; if (v in t) return t[v]; if (!existsSync(new URL(`${v}.json.gz`, DIR))) return undefined; return (cache[v] ??= /^p\d$/.test(v) ? closeRig(DIR, v) : keyRig(DIR, v)); },
  has(t, v) { return v in t || (typeof v === "string" && existsSync(new URL(`${v}.json.gz`, DIR))); },
});
export const drawCalum = makeActor({ dir: DIR, RIG, EXPR: Object.fromEntries(Object.entries(EXPR).filter(([, v]) => existsSync(new URL(`${v}.json.gz`, DIR)))), name: "calum" });
export { RIG };
