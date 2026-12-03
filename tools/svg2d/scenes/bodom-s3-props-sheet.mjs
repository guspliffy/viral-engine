// Lake Bodom HK restyle, B4 props sheet (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md section 5 + 8 B4).
// Every prop and state once at full-frame size under its shot's light, camera = the shot's own (or a closer one where the shot's is a wide).
// The page draws ONE still: t = item index * 100 + local seconds (the local seconds drive the blade of grass in MARKS).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-props-sheet.mjs out/bodom/sets3/props/p.mp4 --stills 0.5,100.5,... --dir out/bodom/sets3/props
//   node qa/contact.mjs out/bodom/sets3/props/p-*.png --cols 5 --out out/bodom/sets3/props/props-sheet.png
import * as S from "../lib/crime-bodom-sets3.mjs";
import * as P from "../lib/bodom-s3-props.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const cam = (C, T, f3 = 1500) => S.mkCam(C, T, f3);
const kraft = (K, Ls) => S.litPlane(K, Ls, [[-0.5, 0.9, -0.4], [0.5, 0.9, -0.4], [0.5, 0.9, 0.5], [-0.5, 0.9, 0.5]], [0, 1, 0], "#c49a68", 21);
const kioskWall = (K, Ls) => { const f = (a, b, c, d, col, sd) => S.litPlane(K, Ls, [[a, c, 0.9], [b, c, 0.9], [b, d, 0.9], [a, d, 0.9]], [0, 0, 1], col, sd);
  return S.litPlane(K, Ls, [[-1.5, 1.4, 1.6], [1.5, 1.4, 1.6], [1.5, 2.5, 1.6], [-1.5, 2.5, 1.6]], [0, 0, -1], "#3a2a30", 40) + f(-1.5, -0.55, 0, 2.5, "#7a3022", 41) + f(0.55, 1.5, 0, 2.5, "#7a3022", 42) + f(-0.55, 0.55, 0, 1.0, "#7a3022", 43) + f(-0.55, 0.55, 1.7, 2.5, "#7a3022", 44)
    + `<circle cx="${S.proj(cam([-0.7, 1.3, 3.3], [0, 1.5, 0.9], 1300), [0, 1.95, 1.4]) ? S.proj(cam([-0.7, 1.3, 3.3], [0, 1.5, 0.9], 1300), [0, 1.95, 1.4])[0] : 0}" cy="0" r="0" fill="none"/>`; };
const ITEMS = [
  { id: "bikeB-GOLD-key-in (7-9)", kind: "bike-B", name: "GOLD", K: cam([4.7, 1.15, 1.2], [3.3, 0.62, -0.5], 1500), o: { key: "in" } },
  { id: "bikeB-DAWN-key-in ignition (14 at 0)", kind: "bike-B", name: "DAWN", K: cam([3.25, 1.45, -0.6], [3.34, 1.0, 0.2], 1400), o: { key: "in" } },
  { id: "bikeB-DAWN-key-out (14 at 1.2 s)", kind: "bike-B", name: "DAWN", K: cam([3.2, 1.36, -0.48], [3.34, 1.0, 0.2], 1500), o: { key: "out", keyAt: 0.8 } },
  { id: "bikeB-MORNING-empty (5/26)", kind: "bike-B", name: "MORNING", K: cam([3.4, 1.38, -0.5], [3.34, 1.0, 0.2], 1500), o: { key: "empty" } },
  { id: "bikeA-MORNING-empty (26)", kind: "bike-A", name: "MORNING", K: cam([1.5, 1.25, 1.4], [2.4, 0.62, -0.5], 1500), o: { key: "empty" } },
  { id: "shoes PAIR NIGHT (11)", kind: "shoes-PAIR", name: "NIGHT", K: cam([0.2, 0.42, 0.0], [1.32, 0.05, 0.28], 1500), o: {} },
  { id: "shoes MARKS DAWN (19)", kind: "shoes-MARKS", name: "DAWN", K: cam([1.85, 0.36, 0.68], [1.32, 0, 0.27], 1250), o: {}, t: 1.5 },
  { id: "shoes HIDDEN + moss mat lying MORNING (25)", kind: "shoes-HIDDEN", name: "MORNING", K: cam([0.9, 0.7, -0.4], [0, 0.08, 0], 1200), o: { p: { x: 0.12, z: 0 } }, mat: 0 },
  { id: "shoes HIDDEN, moss mat lifted MORNING (25)", kind: "shoes-HIDDEN", name: "MORNING", K: cam([0.66, 0.3, -0.3], [0.05, 0.09, -0.07], 1450), o: { p: { x: 0.12, z: 0 } }, mat: 0.75 },
  { id: "shoes EVIDENCE LAB (29)", kind: "shoes-EVIDENCE", name: "LAB", K: cam([0.18, 1.15, -0.38], [0.05, 0.93, 0.08], 1300), o: { ground: 0.9, gbox: [-0.9, 0.9, -0.9, 0.9], groundCol: "#8a7a68", under: kraft, p: { x: 0, z: 0, y: 0.9 } } },
  { id: "shoes COURT old Nils (6)", kind: "shoes-COURT", name: "COURT", K: cam([-1.3, 0.30, 0.05], [-1.3, 0.15, 0.85], 1100), o: { p: { x: -1.3, z: 0.42, yaw: Math.PI / 2 } } },
  { id: "binoculars DAWN rim glint (12, 32-34)", kind: "binoc", name: "DAWN", K: cam([0.3, 1.08, -0.38], [0, 1.0, 0], 1500), o: { at: [0, 1.0, 0], p: { yaw: 150, pitch: 8, glint: 1 } } },
  { id: "binocular mask (33)", kind: "mask", name: "DAWN", K: cam([2.0, 0.45, 69], [-0.2, 0.7, 0], 16000), o: {} },
  { id: "cuffs open STAIR (30)", kind: "cuffs", name: "STAIR", K: cam([0.1, 1.05, 0.38], [0, 0.88, 0], 1500), o: { at: [0, 0.88, 0], k: 0 } },
  { id: "cuffs shut STAIR (30 at 0.8 s + 0.05)", kind: "cuffs", name: "STAIR", K: cam([0.1, 1.05, 0.38], [0, 0.88, 0], 1500), o: { at: [0, 0.88, 0], k: 1, p: { since: 0.05 } } },
  { id: "gavel on block COURT (6, 31)", kind: "gavel", name: "COURT", K: cam([-0.1, 1.5, 4.55], [0.15, 1.12, 5.1], 1700), o: { at: [0.15, 1.15, 5.1], ground: 1.11, gbox: [-0.6, 0.9, 4.4, 5.9], p: { yaw: 20, lift: 0 } } },
  { id: "gavel raised COURT (6 before the strike)", kind: "gavel", name: "COURT", K: cam([-0.1, 1.5, 4.55], [0.15, 1.2, 5.1], 1700), o: { at: [0.15, 1.15, 5.1], ground: 1.11, gbox: [-0.6, 0.9, 4.4, 5.9], p: { yaw: 20, lift: 55 } } },
  { id: "kiosk shutter propped open DUSK (27)", kind: "shutter", name: "DUSK", K: cam([-0.7, 1.3, 3.3], [0, 1.5, 0.9], 1300), o: { u: 0, under: kioskWall, ground: 0, gbox: [-300, 300, -2, 600] } },
  { id: "kiosk shutter closing u 0.3 DUSK (27 at 2.3 s)", kind: "shutter", name: "DUSK", K: cam([-0.7, 1.3, 3.3], [0, 1.5, 0.9], 1300), o: { u: 0.3, under: kioskWall, gbox: [-300, 300, -2, 600] } },
  { id: "moss mat torn edge lifted 0.7 MORNING (25)", kind: "moss", name: "MORNING", K: cam([0.7, 0.55, -0.7], [0.1, 0.1, 0.1], 1500), o: { u: 0.7 } },
];
export const COUNT = ITEMS.length;
function frame(i, lt) {
  S.resetIds(); const it = ITEMS[i], o = { ...it.o };
  if (it.kind.startsWith("bike") && it.o.key === "out") {
    const pts = P.bikePoints(it.kind.split("-")[1]), key = P.keyPull(pts, it.o.keyAt ?? 0.8);
    o.keyOut = key; o.keyOpt = { yaw: 180, pitch: 0, lace: true }; o.key = "out";
  }
  if (it.kind === "shoes-HIDDEN") {
    const mat = it.mat ?? 0; o.extra = (K) => { const m = P.mossMat(K, it.name, { x: -0.2, z: 0, u: mat, hinge: "-z" }); return m.shadow + m.svg; }; }
  if (it.kind === "mask") { const K = it.K; return P.propView(K, lt, "mask", { name: it.name }); }
  return P.propView(it.K, it.t ?? lt, it.kind, { ...o, name: it.name });
}
export const draw = (t) => { const i = Math.min(ITEMS.length - 1, Math.floor(t / 100 + 1e-6)), lt = t - i * 100; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${frame(i, lt)}</svg>`; };
export const probe = () => null;
