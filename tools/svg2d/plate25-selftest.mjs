// Self-test for tools/svg2d/lib/plate25.mjs (seconds, no browser). Writes a synthetic 4-layer plate (+ fg) to out/bodom/plate25/synth.json
// (the plate-trace.py format: {w, h, paths: [{d, fill, bbox, base, layer}]}) and checks it:
//   node tools/svg2d/plate25-selftest.mjs        -> one line per check, exit 1 on any failure
// path parser (vtracer's compact relative syntax), same frame twice = same SVG, a gap throws (and the z rules), parallax order, depth slots,
// relight (swap + fade + region), remap round-trip (DAWN -> MORNING -> DAWN exact), cut-out (removed from the plate, hinge svg), warp (deterministic, moves points).
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "./lib/plate25.mjs";
import { LIGHT } from "./lib/crime-bodom-sets3.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(ROOT, "out/bodom/plate25");
let fails = 0;
const ok = (name, cond, extra = "") => { console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`); if (!cond) fails++; };
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re.test(e.message) ? e.message : false; } };

// ---------------------------------------------------------------- the synthetic plate (1080 x 1920 plate px, fills = DAWN ladder + small offsets)
const D = LIGHT.DAWN, off = (h, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) + k)).toString(16).padStart(2, "0")).join("");
const M = D.mat;
export function synthPlate() {
  const P = [];
  const add = (layer, fill, d) => P.push({ layer, fill, d });
  // sky: full plate + a horizon band + a far-sun band (relative syntax)
  add("sky", D.sky.top, "M0,0H1080V1920H0Z");
  add("sky", off(D.sky.hor, 2), "M0,560h1080v420h-1080z");
  add("sky", D.sky.band.col, "M0,900c360,-14,720,-14,1080,0v60h-1080z");
  // far: a hill line with pines, runs on to the bottom (stacked)
  add("far", M.pine.shade, "M0,900C180,820,320,860,460,830S800,800,1080,880V1920H0Z");
  for (const [x, h] of [[120, 160], [260, 210], [610, 190], [900, 230], [1000, 170]]) add("far", off(M.pine.lit, -3), `M${x},${900 - h}l38,${h + 20}h-76z`);
  // mid: meadow + three birch trunks standing on it (bases inside mid)
  add("mid", M.grass.shade, "M0,1080c200,-40,420,-30,600,-10c180,20,340,0,480,-30V1920H0Z");
  for (const x of [170, 540, 880]) { add("mid", M.birch.lit, `M${x},640h34v460h-34z`); add("mid", off(M.birch.shade, 1), `M${x + 22},640h12v460h-12z`); }
  // near: the bank + two posts + a rock (the region "lamp" is around the right post)
  add("near", M.grass.lit, "M0,1380C260,1330,520,1350,760,1340S1000,1320,1080,1350V1920H0Z");
  add("near", M.bark.lit, "M300,1060h44v380h-44z"); add("near", off(M.bark.shade, -2), "M330,1060h14v380h-14z");
  add("near", M.bark.lit, "M760,1020h48v400h-48z"); add("near", M.path.lit, "M560,1480c40,-50,120,-60,170,-20c30,30,10,60,-40,70c-60,10,-130,0,-130,-50z");
  add("near", M.canvas.lit, "M770,1070h28v40h-28z");   // a lit patch on the right post (relight target)
  // fg: reed clumps at the bottom corners
  add("fg", M.reeds.shade, "M0,1560q40,-200,70,0q30,-260,60,0q30,-180,50,20L200,1920H0Z");
  add("fg", off(M.reeds.lit, 2), "M1080,1600q-40,-220,-70,0q-30,-160,-60,10L860,1920H1080Z");
  return { id: "synth", w: 1080, h: 1920, paths: P.map((p) => ({ ...p, bbox: null, base: null })), regions: { lamp: { x: 740, y: 1000, w: 90, h: 460 } } };
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("plate25-selftest.mjs")) {
  mkdirSync(OUT, { recursive: true });
  const J = synthPlate(); writeFileSync(resolve(OUT, "synth.json"), JSON.stringify(J));
  const P = Q.loadPlate("synth", { dir: OUT });
  ok("load: 5 layers back to front", P.order.join(",") === "sky,far,mid,near,fg", P.order.join(","));

  // parser: vtracer's own output (absolute + relative, compact numbers)
  const vt = "M32.13,11.13C36.41,13.92,39.35,17.05,41,22c.4,5.26-.11,8.56-3,13c-3.73,3.78-6.92,5.84-12.31,6.25Z";
  const sg = Q.parsePath(vt);
  ok("parser: vtracer relative curves", sg.length === 5 && Math.abs(sg[2].p[0] - 41.4) < 1e-9 && Math.abs(sg[2].p[1] - 27.26) < 1e-9 && Math.abs(sg[2].p[5] - 35) < 1e-9 && Math.abs(sg[3].p[4] - 25.69) < 1e-9, JSON.stringify(sg[2].p));
  ok("parser: H/V/h/v/z", Q.pathD(Q.parsePath("M0,560h1080v420h-1080z")) === "M0 560L1080 560L1080 980L0 980Z");

  // same frame twice = same SVG (also a freshly built plate from the same JSON)
  const keys = [{ at: 0, x: 0.46, y: 0.54, z: 1.12 }, { at: 2, x: 0.56, y: 0.52, z: 1.38 }];
  const slot = [{ at: 0.8, svg: '<rect x="600" y="1150" width="40" height="140" fill="#222"/>' }];
  const a = Q.drawPlate(P, Q.cam25(keys, 1.3, { P, seed: "synth" }), slot), b = Q.drawPlate(P, Q.cam25(keys, 1.3, { P, seed: "synth" }), slot);
  const c = Q.drawPlate(Q.loadPlate(J), Q.cam25(keys, 1.3, { P, seed: "synth" }), slot);
  ok("deterministic: same frame twice = same SVG", a === b && a === c, `${a.length} chars`);
  ok("deterministic: another t differs", a !== Q.drawPlate(P, Q.cam25(keys, 1.4, { P, seed: "synth" }), slot));

  // coverage: good keys pass, a gap throws, z rules throw
  const cv = Q.coverage(P, keys, { seed: "synth" });
  ok("coverage: push + pan passes", cv.ok, JSON.stringify(cv.min));
  ok("coverage: a pan off the plate throws", !!throws(() => Q.coverage(P, [{ at: 0, x: 0.5, y: 0.5, z: 1.12 }, { at: 2, x: 0.62, y: 0.5, z: 1.12 }]), /GAP/));
  ok("coverage: drift pushes a tight key over", !!throws(() => Q.coverage(P, [{ at: 0, x: 0.5 + (0.5 - 0.5 / 1.12) - 0.0005, y: 0.5, z: 1.12 }], { dur: 3 }), /GAP/));
  ok("coverage: margin 30 px throws on a key 10 px off the edge", !!throws(() => Q.coverage(P, [{ at: 0, x: 0.5 + (0.5 - 0.5 / 1.2) - 10 / (1.2 * 1080), y: 0.5, z: 1.2 }], { life: "none", margin: 30, dur: 1 }), /GAP/));
  ok("coverage: z0 < 1.08 throws", !!throws(() => Q.coverage(P, [{ at: 0, x: 0.5, y: 0.5, z: 1.0 }]), /1\.08/));
  ok("coverage: near z > 1.5 throws", !!throws(() => Q.coverage(P, [{ at: 0, x: 0.5, y: 0.5, z: 1.2 }, { at: 1, x: 0.5, y: 0.5, z: 1.6 }]), /> 1\.5/));

  // parallax: a pan moves near more than far, a push grows near faster than far
  const c0 = Q.cam25(keys, 0, { P, life: "none" }), c1 = Q.cam25(keys, 2, { P, life: "none" });
  const mv = (n) => Q.toScreen(P, c1, n, [540, 1200])[0] - Q.toScreen(P, c0, n, [540, 1200])[0];
  ok("parallax: pan shift sky < far < mid < near < fg", Math.abs(mv("sky")) < Math.abs(mv("far")) && Math.abs(mv("far")) < Math.abs(mv("mid")) && Math.abs(mv("mid")) < Math.abs(mv("near")) && Math.abs(mv("near")) < Math.abs(mv("fg")),
    ["sky", "far", "mid", "near", "fg"].map((n) => `${n} ${mv(n).toFixed(0)}`).join(" "));
  ok("parallax: push zoom far < near", c1.layers.far.z < c1.layers.near.z && Math.abs(c1.layers.near.z - 1.38) < 1e-9, `far ${c1.layers.far.z.toFixed(3)} near ${c1.layers.near.z.toFixed(3)}`);
  ok("ink: inkAt = near zoom", Q.inkAt(c1) === 1.38 && Q.inkAt(c1, "mid") < 1.38);

  // depth slots: a slot at 0.8 sits after mid and before near; "near" under = just before near
  const s2 = Q.drawPlate(P, c0, [{ at: 0.8, svg: "<i8/>" }, { at: "near", under: true, svg: "<iu/>" }, { at: "fg", svg: "<if/>", space: "screen" }]);
  const pos = (k) => s2.indexOf(k);
  ok("slots: order mid < 0.8 < under-near < near < fg < screen item", pos('data-layer="mid"') < pos("<i8/>") && pos("<i8/>") < pos("<iu/>") && pos("<iu/>") < pos('data-layer="near"') && pos('data-layer="fg"') < pos("<if/>"));

  // relight: swap in a region, fade, outside untouched
  const R1 = Q.relight(P, "lamp", { [M.canvas.lit]: "#202030" }), R2 = Q.relight(P, "lamp", { [M.canvas.lit]: "#202030" }, 0.5);
  const lit = (X) => X.paths.find((p) => p.d.startsWith("M770,1070")).fill;
  ok("relight: swap + fade + P untouched", lit(R1) === "#202030" && lit(R2) !== lit(P) && lit(R2) !== "#202030" && lit(P) === M.canvas.lit, `${lit(P)} -> ${lit(R2)} -> ${lit(R1)}`);
  ok("relight: outside the region untouched", Q.relight(P, { x: 0, y: 0, w: 100, h: 100 }, { [M.canvas.lit]: "#202030" }).paths.every((p, i) => p.fill === P.paths[i].fill));

  // remap round-trip
  const Mo = Q.remap(P, LIGHT.DAWN, LIGHT.MORNING), back = Q.remap(Mo, LIGHT.MORNING, LIGHT.DAWN);
  const changed = Mo.paths.filter((p, i) => p.fill !== P.paths[i].fill).length;
  ok("remap: DAWN -> MORNING changes fills", changed >= P.paths.length - 2, `${changed}/${P.paths.length}`);
  ok("remap: round-trip DAWN -> MORNING -> DAWN exact", back.paths.every((p, i) => p.fill === P.paths[i].fill), back.paths.filter((p, i) => p.fill !== P.paths[i].fill).map((p) => `${P.paths[p.i].fill}->${p.fill}`).join(" "));
  ok("remap: an exact ladder colour lands on the target", Mo.paths[0].fill === LIGHT.MORNING.sky.top, Mo.paths[0].fill);

  // cut-out + warp
  const cut = Q.cutout(P, "lamp", { layer: "near" });
  ok("cutout: post + patch lifted, removed from the plate", cut.paths.length === 2 && cut.P.paths.length === P.paths.length - 2 && cut.layer === "near", `${cut.paths.length} paths`);
  ok("cutout: hinge svg", /rotate\(12\)/.test(cut.svg({ rot: 12 })) && cut.svg({ hide: true }) === "");
  const w1 = Q.warp(cut, Q.warps.sway({ base: 1420, top: 1020, amp: 10, t: 0.3 })), w2 = Q.warp(cut, Q.warps.sway({ base: 1420, top: 1020, amp: 10, t: 0.3 }));
  ok("warp: deterministic + moves the top, keeps the base", w1.paths[0].d === w2.paths[0].d && w1.paths[0].d !== Q.pathD(Q.parsePath(cut.paths[0].d)) && /L760 1420|L808 1420/.test(w1.paths[0].d), w1.paths[0].d);
  ok("warp: bulge on a plate keeps the path count", Q.warp(P, Q.warps.bulge({ x: 540, y: 1200, r: 300, k: 0.3 })).paths.length === P.paths.length);

  console.log(fails ? `plate25 selftest: ${fails} FAIL` : "plate25 selftest: all PASS");
  process.exit(fails ? 1 : 0);
}
