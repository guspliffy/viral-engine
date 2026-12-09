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
// The tracer left three sock fragments of the near leg in the front view's "coat" part (paths 87, 228, 229 at x -0.22..-0.08, y 0.45..0.60): when that leg bends
// they would stay behind. Moved here to legN, where they belong (a trace fix would be better: see the report).
{ const T = loadTraced(DIR, "front"), c = T.parts.coat, l = T.parts.legN;
  if (c && l && !c.__moved) { c.__moved = true; const out = [];
    c.paths = c.paths.filter((p) => { let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]); }
      if (y1 < 0.65 && x1 < 0 && x0 > -0.3) { out.push(p); return false; } return true; });
    l.paths.push(...out); } }

// Backing: the coat is traced WITHOUT the area a near sleeve covers (profile, 3/4: the whole front half of the torso), so lifting the arm shows paper
// through the body. A backing = the convex hull of the coat's own outline points above its hem, in the coat's main colour, on the torso, drawn first.
for (const v of ["front", "tq", "profile", "back"]) { const T = loadTraced(DIR, v), c = T.parts.coat; if (!c || T.parts.backing) continue;
  const pts = [], area = {}; for (const p of c.paths) { let a = 0; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { if (s[i + 1] > 0.97) pts.push([s[i], s[i + 1]]); a++; } area[p.fill] = (area[p.fill] ?? 0) + a; }
  const fill = Object.entries(area).filter(([f]) => { const n = parseInt(f.slice(1), 16); return ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3 > 170; }).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "#f4c896";
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = [...lo.slice(0, -1), ...up.slice(0, -1)];
  T.parts.backing = { paths: [{ fill, d: [["M", ...hull[0]], ...hull.slice(1).map((p) => ["L", ...p]), ["Z"]] }] }; }
const cache = {};
// RIG: the measured turnaround rigs, plus a key rig for any other view that has a trace file
const RIG = new Proxy(RIG0, {
  get(t, v) { if (typeof v !== "string") return t[v]; if (v in t) return t[v]; if (!existsSync(new URL(`${v}.json.gz`, DIR))) return undefined; return (cache[v] ??= /^p\d$/.test(v) ? closeRig(DIR, v) : keyRig(DIR, v)); },
  has(t, v) { return v in t || (typeof v === "string" && existsSync(new URL(`${v}.json.gz`, DIR))); },
});
export const drawCalum = makeActor({ dir: DIR, RIG, EXPR: Object.fromEntries(Object.entries(EXPR).filter(([, v]) => existsSync(new URL(`${v}.json.gz`, DIR)))), name: "calum" });
export { RIG };
