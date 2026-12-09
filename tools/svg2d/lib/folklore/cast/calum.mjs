// Calum (8, 3.76 H tall crown to sole: head height H = crown to chin, same H as the cast), traced from sheet C1 and rigged (joints measured, see calum-rig.mjs).
//   drawCalum({ view, x, y, H, pose, flip, id, look, expr }): view "front" | "tq" (3/4 to screen-right; "full" = tq) | "profile" (faces screen-right) | "back";
//   any other view whose trace/calum/<view>.json.gz exists is picked up by name (C1's action keys "sit", "clutch", "jump" and the close-up heads) as a
//   STATIC key drawing: the body is the drawing, the head turns / nods on the neck (pose.head, pose.neck), blink / mouth work; limbs are not rigged.
//   pose (turnaround views) as Papa's, deg relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN, thighF shinF footF,
//   armN foreN armF foreF (N = screen-left limb, F = screen-right); thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest boot on y; blink 0..1; mouth 0..1.
// Parts: hat (teal bonnet), hair, face, ear(s), neck, collar, coat (jacket + pocket + buttons), sleeveN/F, legN/legF (breeches + socks), bootN/F.
// Calum has NO hand parts in the standing views (the cuffs cover them, design: cuff 0.18 H past the fingertips).
// Safe bends (proof v1, limb gate clean): arm up 70 deg at the shoulder (arm + fore together 90 deg), thigh +-35, knee 0..-55 (back), see calum-proof.mjs ACTS.
import { existsSync } from "node:fs";
import { makeActor } from "./actor.mjs";
import { RIG as RIG0, EXPR, keyRig } from "./calum-rig.mjs";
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
const cache = {};
// RIG: the measured turnaround rigs, plus a key rig for any other view that has a trace file
const RIG = new Proxy(RIG0, {
  get(t, v) { if (typeof v !== "string") return t[v]; if (v in t) return t[v]; if (!existsSync(new URL(`${v}.json.gz`, DIR))) return undefined; return (cache[v] ??= keyRig(DIR, v)); },
  has(t, v) { return v in t || (typeof v === "string" && existsSync(new URL(`${v}.json.gz`, DIR))); },
});
export const drawCalum = makeActor({ dir: DIR, RIG, EXPR: Object.fromEntries(Object.entries(EXPR).filter(([, v]) => existsSync(new URL(`${v}.json.gz`, DIR)))), name: "calum" });
export { RIG };
