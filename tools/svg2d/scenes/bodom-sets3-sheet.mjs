// Lake Bodom HK restyle, B1 light-state sheet (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md section 2 + 8 B1).
// One still per light state: a crate, a round post, a canvas panel (the lake slope of the tent), a ground and, indoors, a wall, plus outdoors the
// sky, the lake (mirror strips, sheen, glitter, ripples), four posts at 8 / 20 / 50 / 90 m (the haze steps), mist planes and one lens passer.
// The page draws ONE still: t = state index * 100 + local seconds.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-sets3-sheet.mjs out/bodom/sets3/s.mp4 --stills 0.9,100.9,... --dir out/bodom/sets3
import * as S from "../lib/crime-bodom-sets3.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const { LIGHT, STATES } = S;
const OUT = new Set(["GOLD", "NIGHT", "DAWN", "MORNING", "DUSK"]), SUNNY = new Set(["GOLD", "DAWN", "MORNING"]);
const FLOOR = { HOSPITAL: "#b8b4ac", LAB: "#b8b4ac", STAIR: "#b07a52", COURT: "#d8b888" }, WALL = { HOSPITAL: "#cfe8da", LAB: "#d9d2bf", STAIR: "#d9d2bf", COURT: "#d9d2bf" };
const PASSER = { GOLD: "reeds", NIGHT: "pole", DAWN: "rope", MORNING: "trunk", DUSK: "handlebar", HOSPITAL: "frame", LAB: "frame", STAIR: "frame", COURT: "frame" };
const CRATE = "#b07a52", POST = "#d8d0c0", CANV = "#e8dcb8";
const KEYS = [{ at: 0, C: [0.3, 1.75, -4.6], T: [0.2, 0.8, 0.9], f3: 1250 }, { at: 3, C: [-0.2, 1.7, -4.0], T: [0.2, 0.85, 1.0], f3: 1250 }];

function frame(name, t) {
  S.resetIds();
  const L = LIGHT[name], out = OUT.has(name), K = S.camKeys(KEYS, 1, t), Ls = S.lights(name), B = S.bin(K);
  const ground = out ? (L.mat ? L.mat.grass.lit : "#4a4a6a") : FLOOR[name];
  let s = out ? S.sky(K, name, t) : `<rect width="1080" height="1920" fill="${L.dark}"/>`;
  // mirrored posts + far shore (outdoor lake states): built with mirrorY, drawn into the water group
  const posts = [[8, -2.4], [20, -2.4], [50, -2.4], [90, -2.4]], pineC = L.mat ? L.mat.pine.lit : "#4e6a3a", mir = [];
  if (out && L.water) {
    for (const [z, x] of posts) { const d = z - K.C[2]; mir.push(S.boxL(K, Ls, [x - 0.2, -0.5 - 2.35, z - 0.2], [x + 0.2, -0.25, z + 0.2], S.hazeCol(name, pineC, d), 4000 + z, { w: 2.6 })); }
    mir.push(S.farBlur(S.faceL(K, Ls, [[-60, -0.5, 100], [60, -0.5, 100], [60, -4.5, 100], [-60, -4.5, 100]], [0, 0, -1], S.hazeCol(name, pineC, 100), 4100, { w: 2 })));
    s += S.water(K, name, t, { mirror: mir.join("") });
  }
  // ground (litPlane rings where a lamp reaches) + room shell
  const nrU = [0, 1, 0];
  if (out) s += S.litPlane(K, Ls, [[-14, 0, -9], [14, 0, -9], [14, 0, L.water ? 3.6 : 110], [-14, 0, L.water ? 3.6 : 110]], nrU, ground, 11);
  else {
    const wc = WALL[name];
    s += S.litPlane(K, Ls, [[-4, 0, -9], [4, 0, -9], [4, 0, 3.4], [-4, 0, 3.4]], nrU, ground, 11)
      + S.litPlane(K, Ls, [[-4, 0, 3.4], [4, 0, 3.4], [4, 3.2, 3.4], [-4, 3.2, 3.4]], [0, 0, -1], wc, 12)
      + S.litPlane(K, Ls, [[-4, 0, -9], [-4, 0, 3.4], [-4, 3.2, 3.4], [-4, 3.2, -9]], [1, 0, 0], wc, 13)
      + S.litPlane(K, Ls, [[-4, 3.2, 3.4], [4, 3.2, 3.4], [4, 3.2, -9], [-4, 3.2, -9]], [0, -1, 0], wc, 15)
      + S.litPlane(K, Ls, [[4, 0, 3.4], [4, 0, -9], [4, 3.2, -9], [4, 3.2, 3.4]], [-1, 0, 0], wc, 14);
  }
  // the three solids
  const box = [[-0.15, 0, -0.15], [0.55, 0.7, 0.55]], cyl = { b: [1.5, 0, 0.35], r: 0.28, h: 1.05 }, pan = [[-2.6, 0, 1.6], [-0.7, 0, 1.6], [-0.7, 1.4, 2.3], [-2.6, 1.4, 2.3]];
  const verts = [];
  for (const x of [box[0][0], box[1][0]]) for (const y of [box[0][1], box[1][1]]) for (const z of [box[0][2], box[1][2]]) verts.push([x, y, z]);
  const cv = []; for (let i = 0; i < 12; i++) for (const y of [0, cyl.h]) cv.push([cyl.b[0] + Math.cos(i / 12 * 6.2832) * cyl.r, y, cyl.b[2] + Math.sin(i / 12 * 6.2832) * cyl.r]);
  const shadowOpt = SUNNY.has(name) ? {} : (name === "NIGHT" ? null : { from: Ls[0].pos });
  if (shadowOpt) s += S.castHull(K, name, verts, { ...shadowOpt, ground }) + S.castHull(K, name, cv, { ...shadowOpt, ground }) + S.castHull(K, name, pan, { ...shadowOpt, ground });
  const nrP = (() => { const a = [pan[1][0] - pan[0][0], 0, 0], b2 = [0, pan[3][1] - pan[0][1], pan[3][2] - pan[0][2]], c = [a[1] * b2[2] - a[2] * b2[1], a[2] * b2[0] - a[0] * b2[2], a[0] * b2[1] - a[1] * b2[0]], m = Math.hypot(...c); return [-c[0] / m, -c[1] / m, -c[2] / m]; })();
  B.add([-1.6, 0.7, 1.9], S.litPlane(K, Ls, pan, nrP, CANV, 21) + weave(K, pan));
  B.add([0.2, 0.35, 0.2], S.boxL(K, Ls, box[0], box[1], CRATE, 31, { w: 3 }));
  B.add(cyl.b, S.cylinder(K, Ls, cyl.b, cyl.r, cyl.h, POST, 41));
  // lamps as small hot discs
  for (const lp of L.lamps) { if (lp.door) continue; const q = S.proj(K, lp.pos); if (q) B.add(lp.pos, `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="14" fill="${lp.hot}" stroke="${S.HK.timberD}" stroke-width="3"/>`, -0.2); }
  // outdoor far things: haze posts, far shore band, mist planes
  if (out && L.water) {
    for (const [z, x] of posts) { const d = z - K.C[2]; B.add([x, 1, z], S.boxL(K, Ls, [x - 0.2, -0.25, z - 0.2], [x + 0.2, 2.35, z + 0.2], S.hazeCol(name, pineC, d), 4000 + z, { w: 2.4 })); }
    B.put(toCamZ(K, [0, 1, 100]), S.farBlur(S.faceL(K, Ls, [[-60, 0, 100], [60, 0, 100], [60, 4, 100], [-60, 4, 100]], [0, 0, -1], S.hazeCol(name, pineC, 100), 4100, { w: 2 })));
    S.mist(K, name, t, [{ z: 2, y0: 0, y1: 0.5, kind: "low", speed: 0.05, seed: 2 }, { z: 25, y0: 0.3, y1: 2.5, kind: "mid", speed: 0.08, seed: 4 }, { z: 45, y0: 0.3, y1: 2.5, kind: "mid", speed: 0.06, seed: 5 }, { z: 95, y0: 0, y1: 1.6, x0: -60, x1: 60, kind: "far", speed: 0.04, seed: 6 }], B);
  }
  s += B.out();
  s += S.passer(K, name, t, { kind: PASSER[name], t0: 0.55, dur: 0.6, dir: 1, d: 0.6, seed: 9 });
  s += S.grade(K, name, { Ls });
  return s;
}
const toCamZ = (K, p) => S.toCam(K, p)[2];
// canvas weave: cross ticks 4 cm apart, 1 px, 40 % (a light proof on the panel)
function weave(K, P) {
  let d = "";
  const [a, b, , c] = P, U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], Vv = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  for (let i = 0; i < 80; i++) for (let j = 0; j < 36; j += 1) {
    if (((i * 7 + j * 13) & 3) !== 0) continue;
    const u = (i + 0.5) / 80, v = (j + 0.5) / 36, p = [a[0] + U[0] * u + Vv[0] * v, a[1] + U[1] * u + Vv[1] * v, a[2] + U[2] * u + Vv[2] * v], q = S.proj(K, p);
    if (q && q[0] > -5 && q[0] < 1085 && q[1] > -5 && q[1] < 1925) d += `M${q[0].toFixed(1)},${(q[1] - 4).toFixed(1)}v8M${(q[0] - 4).toFixed(1)},${q[1].toFixed(1)}h8`;
  }
  return `<path d="${d}" stroke="#8a7a58" stroke-width="1" opacity="0.4" fill="none"/>`;
}
export const draw = (t) => { const i = Math.min(STATES.length - 1, Math.floor(t / 100 + 1e-6)), lt = t - i * 100; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${frame(STATES[i], lt)}</svg>`; };
export const probe = () => null;
