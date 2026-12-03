// Lake Bodom SETS / PROPS / LIGHT design sheets (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS.md, lib tools/svg2d/lib/crime-bodom-sets.mjs).
// The page draws ONE still: t = index * 100 + local seconds. Driver (finished stills, measures, sheets):
//   node tools/svg2d/scenes/bodom-sets-sheet.mjs --build [--only id,id]  -> out/bodom/design/{sets-sheet-p1,sets-sheet-p2,props-sheet,phone-sheet,frame0}.png + measures.json
//   node tools/svg2d/scenes/bodom-sets-sheet.mjs --strip <id> <from> <to> <fps>  -> flash numbers (mean-luminance step) + a strip PNG
// Cameras: DESIGN-SETS section 7 (exports SHOTS: one camera per story shot). Changed cameras are logged in CAMLOG.
import * as S from "../lib/crime-bodom-sets.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const cam = (C, T, f = 1500) => S.mkCam(C, T, f), ez = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, L = (a, b, u) => a + (b - a) * u, V = (a, b, u) => a.map((v, i) => L(v, b[i], u));
const cm = (A, B, u, f0, f1 = f0) => cam(V(A[0], B[0], u), V(A[1], B[1], u), L(f0, f1, u));
export const CAMLOG = ["5, 14, 26 (T6): insert camera from the saddle side C (3.2,1.38,-0.5) -> T (3.34,1.0,0.2) f 1250-1500 so the handlebar, nacelle, speedo and the ignition ring read; 9: bikes yawed 28 deg (bikeYaw)", "12, 32, 33, 34 (T4b): spit + cameras rotated 30 deg east about the tent (spitRot 30); distances kept so the D2 sizes stand; hummock now a lofted mound at the rotated (2.0, 68.5)", "29: camera C (0,1.55,-0.45) -> T (0,0.93,0.05) f 1050 so each shoe is ~360 px; 11: first camera C (-0.35,0.42,0.2) -> T (1.3,0.05,0.25) f 1500, shoes side-on (toes +z)", "25 (T7): end camera C (0.66,0.3,-0.3) -> T (0.05,0.09,-0.07) f 1450 (low from the toe side, looking under the lifted flap, so each shoe shows ~280 px, the heel half under the lifted mat); 6: extra sample t=2.9 (gavel at full zoom)", "22: end camera moved to C (3.8,1.1,-4.5) -> T (3.0,0,-3.6) f3 1100 (spec numbers give prints 66 px at 4.5 m; must-read 200 px needs 1.6 m)"];
const vn = (a) => { const m = Math.hypot(...a); return a.map((v) => v / m); };
const bump = (t, a, b) => (t < a ? 0 : t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0);
const RA = 30, R30 = (p) => { const a = RA * Math.PI / 180; return [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)]; };   // S4: the spit and its cameras swung 30 deg east round the tent so the door gable shows (D2 sizes stay)
const SP4 = { spit: true, spitRot: RA, hummock: true };
const glintAt = (t) => ((t > 0.6 && t < 0.9) || (t > 1.5 && t < 1.8)) ? 1 : 0;
const A14 = [[3.2, 1.38, -0.5], [3.34, 1.0, 0.2]];
const sh = (id, name, set, light, f, o = {}) => ({ id, name, set, light, f, ...o });
const SH12 = (t) => { const K = cam(R30([-0.3, 1.4, 100]), R30([0, 1.1, 0]), 6800), g = glintAt(t); return S.shore(K, t, { light: "DAWN", ...SP4, reedKeep: true, mist: 1, amt: 0.5 }) + S.pool(540, 990, 150, 55, "#eef0f4", 0.55, "screen") + `<g opacity="0.35">${S.pool(540, 1040, 90, 22, "#eef0f4", 0.6, "screen")}</g>` + (g ? `<g>${S.pool(115, 1180, 110, 90, "#fff4d0", 0.55)}${S.pool(115, 1180, 34, 30, "#ffffff", 0.95)}<circle cx="115" cy="1180" r="7" fill="#fff"/><path d="M115,1150L120,1175L145,1180L120,1185L115,1210L110,1185L85,1180L110,1175Z" fill="#fff"/><path d="M115,1128L117,1172L158,1180L117,1188L115,1232L113,1188L72,1180L113,1172Z" fill="#fff" opacity="0.6"/></g>` : ""); };
export const SHOTS = [
  sh("1", "1 S1 DAWN frame 0", "S1", "DAWN", (t) => { const u = ez(t / 2.6), C0 = [0.75, 0.85, -0.70], T0 = [-0.70, 0.50, 0.70], ax = vn(T0.map((v, i) => v - C0[i])), K = cam(C0.map((v, i) => v + ax[i] * 0.12 * u), T0.map((v, i) => v + ax[i] * 0.12 * u), 1500); return S.tentInterior(K, t, { light: "DAWN", shadow: { pose: "bent", at: [-0.75, 1.5] }, slit: t, slitAt: [-0.62, 0.78], blade: true, bladeT0: 0, hot: [-0.6, 0.62], frame0: true }); }, { ts: [0.2, 0.6, 1.0, 2.0], night: 1 }),
  sh("2", "2 S2 DAWN (attack)", "S2", "DAWN", (t) => S.shore(cam([2.6, 0.45, 3.6], [-0.3, 0.8, 0.9], 1250 * (1 + 0.04 * t / 2.6)), t, { light: "DAWN", tent: { amp: t > 0.2 && t < 1.2 ? 1 : 0 }, birds: [{ t0: 0.5, n: 9, from: [-5, 0.8, 4.5], to: [-10, 7, 2], seed: 2 }] }), { ts: [0.3, 0.9], night: 1 }),
  sh("3", "3 S2 MORNING FLAT", "S2", "MORNING", (t) => { const u = ez(t / 2.4); return S.shore(cm([[1.6, 2.5, -5.4], [0.7, 0.3, 0.6]], [[1.1, 1.7, -3.7], [0.7, 0.25, 0.3]], u, 1250, 1500), t, { light: "MORNING", tent: { state: "FLAT" }, mist: 0.9, birchSkip: [2] }); }),
  sh("4", "4 S1 DAWN (arm shadows)", "S1", "DAWN", (t) => S.tentInterior(cam([0.85, 0.75, -0.8], [-0.4, 0.85, 1.0], 900), t, { light: "DAWN", shadow: { pose: "bent", at: [-0.5, 1.5] }, bulge: { p: Math.max(bump(t, 0.3, 0.6), bump(t, 1.2, 1.5)), x: -0.4, z: 0.55 }, lantern: { swing: 14 * Math.sin(t * 4) }, hot: [-0.5, 0.6] }), { ts: [0.45, 1.35], night: 1 }),
  sh("5", "5 S2 MORNING FLAT (empty ring)", "S2", "MORNING", (t) => { const K = t < 1.1 ? cam(...A14, 1450) : cm([A14[0], A14[1]], [[2.1, 1.0, 1.1], [1.0, 0.12, 0.2]], ez((t - 1.1) / 1.3), 1250, 1100); return S.shore(K, t, { light: "MORNING", tent: { state: "FLAT" }, bikeKeyB: "none" }); }, { ts: [0.3, 2.3] }),
  sh("6", "6 S11 COURT (ankles, crane)", "S11", "COURT", (t) => { const K = t < 1.3 ? cam([-1.3, 0.30, 0.05], [-1.3, 0.15, 0.85], 1100) : cm([[-1.3, 0.3, 0.05], [-1.3, 0.15, 0.85]], [[-0.9, 1.5, 1.4], [0.15, 1.2, 5.1]], ez((t - 1.3) / 1.5), 1100, 3000); return S.court(K, t, { gavel: t > 2.2 ? 1 : 0 }); }, { ts: [0.5, 2.9] }),
  sh("7", "7 S3 GOLD (track)", "S3", "GOLD", (t) => S.forestTrack(cam([0.9, 0.6, 8], [0, 0.9, 0], 1100), t, { dust: -12 + 18 * t / 2.5 })),
  sh("8", "8 S2 GOLD (push the bike)", "S2", "GOLD", (t) => S.shore(cam([-8.3, 0.9, -1.0], [-6.2, 0.5, 6.0], 1000), t, { light: "GOLD", tent: {}, bikes: false })),
  sh("9", "9 S2 GOLD (key)", "S2", "GOLD", (t) => S.shore(cam([2.9, 1.2, 2.4], [2.5, 1.0, -1.2], 1200), t, { light: "GOLD", branchDip: 12 * bump(t, 1.0, 1.8), bikeKeyB: "in", bikeYaw: 28, pinned: false }), { ts: [0.5, 1.4] }),
  sh("10", "10 S2 NIGHT_BLUE (lamp out 1.8)", "S2", "NIGHT_BLUE", (t) => { const K = cam([-3.0, 1.5, -7.5], [0, 0.7, 0], 1500), a = S.shore(K, t, { light: "NIGHT_BLUE", tent: { state: "LAMPLIT" }, lampOn: true, bikeKeyB: "in" }); if (t < 1.8) return a; S.resetIds(); const b = S.shore(K, t, { light: "NIGHT_BLUE", tent: { state: "STANDING" }, bikeKeyB: "in" }); return `<g>${a}</g><g opacity="${Math.min(1, (t - 1.8) / 0.1).toFixed(2)}">${b}</g>`; }, { ts: [0.5, 2.4], night: 1 }),
  sh("11", "11 S1 NIGHT_BLUE (ember)", "S1", "NIGHT_BLUE", (t) => S.tentInterior(cm([[-0.35, 0.42, 0.2], [1.3, 0.36, 0.25]], [[0.3, 0.7, 0.62], [-0.85, 0.2, 0.5]], ez((t - 0.6) / 1.2), 1500, 1000), t, { light: "NIGHT_BLUE", lantern: { on: false, ember: t < 1.5, st: t }, lift: 0.22, shoes: true }), { ts: [0.2, 1.4], night: 1 }),
  sh("12", "12 S4 DAWN (tent 150 px, glint)", "S4", "DAWN", SH12, { ts: [0.7], night: 1 }),
  sh("13", "13 S2 DAWN (boot steps)", "S2", "DAWN", (t) => S.shore(cam([-1.2, 0.30, -4.2], [-1.6, 0.2, -5.9], 1400), t, { light: "DAWN", prints: [[-1.6, -5.4, 1.5, 0.6], [-1.45, -4.9, 1.65, 1.4]], lift: 0.14 }), { ts: [1.8], night: 1 }),
  sh("14", "14 S2 DAWN (ignition)", "S2", "DAWN", (t) => S.shore(cam(...A14, 1450), t, { light: "DAWN", bikeKeyB: t < 1.2 ? "in" : "none" }), { ts: [0.5, 1.6], night: 1 }),
  sh("15", "15 S1 DAWN (shadow walks)", "S1", "DAWN", (t) => S.tentInterior(cam([0.10, 0.48, -0.55], [-0.85, 0.40, 0.55], 1300), t, { light: "DAWN", shadow: { pose: "walk", at: [L(0.9, -1.0, ez(t / 1.4)), 1.5] }, hot: [-0.5, 0.6] }), { night: 1 }),
  sh("16", "16 S1 DAWN (shadow bends)", "S1", "DAWN", (t) => S.tentInterior(cam([-0.35, 0.55, -0.85], [-0.7, 0.55, 0.9], 1150), t, { light: "DAWN", shadow: { pose: "bent", at: [-0.6, 1.5] }, hot: [-0.5, 0.6] }), { night: 1 }),
  sh("17", "17 S2 DAWN (tent shakes)", "S2", "DAWN", (t) => S.shore(cam([1.8, 1.25, -8.2], [0, 0.75, 0.3], 1600), t, { light: "DAWN", tent: { amp: 1.3 }, birds: [{ t0: 0.4, n: 7, from: [-6, 1, 5], to: [-12, 8, 3], seed: 3 }, { t0: 0.45, n: 6, from: [7, 1, 5], to: [12, 8, 3], seed: 4 }] }), { night: 1 }),
  sh("18", "18 S2 DAWN (collapse, mist)", "S2", "DAWN", (t) => S.shore(cam([3.6, 0.8, -3.0], [0, 0.5, -0.1], 1300), t, { light: "DAWN", tent: { u: Math.min(1, t / 1.5) }, bank: { from: 0 }, bikes: false }), { ts: [0.3, 0.5, 0.9, 1.4, 2.2], night: 1 }),
  sh("19", "19 S2 DAWN (shoe marks)", "S2", "DAWN", (t) => S.shore(cam([1.55, 0.36, 0.62], [1.32, 0.0, 0.27], 1200), t, { light: "DAWN", shoes: "MARKS" }), { night: 1 }),
  sh("20", "20 S2 MORNING FLAT (path)", "S2", "MORNING", (t) => S.shore(cam([-0.5, 1.5, -2.6], [-5, 1.4, -2.9], 1500), t, { light: "MORNING", tent: { state: "FLAT" } })),
  sh("21", "21 S2 MORNING FLAT (Nils)", "S2", "MORNING", (t) => S.shore(cam([-2.6 + 0.8 * t / 2.5, 1.85, -3.1], [0.2, 0.2, 0.2], 1200), t, { light: "MORNING", tent: { state: "FLAT" } })),
  sh("22", "22 S2 MORNING FLAT (police, mud, prints)", "S2", "MORNING", (t) => { const u = ez(t / 2.5), K = cm([[5.5, 2.4, -6.5], [0.5, 0.4, -0.5]], [[3.8, 1.1, -4.5], [3.0, 0.0, -3.6]], u, 1000, 1100); return S.shore(K, t, { light: "MORNING", tent: { state: "FLAT" }, police: true, mud: true }); }, { ts: [0.3, 2.4] }),
  sh("23", "23 S6 HOSPITAL", "S6", "HOSPITAL", (t) => S.hospital(cam([0.55, 1.25, 0.1], [-0.1, 0.95, -1.3], 1500), t, {})),
  sh("24", "24 S6 -> S2 DAWN flash", "S6", "DAWN", (t) => t < 0.9 ? S.hospital(cam([-0.05, 1.0, -1.0], [-0.05, 0.95, -1.65], 1300), t, {}) : S.shore(cam([5.9, 1.25, -0.6], [8.4, 1.2, -1.6], 1200), t, { light: "DAWN" }), { ts: [0.5, 1.5], night: 1 }),
  sh("25", "25 S5 MORNING (shoes under moss)", "S5", "MORNING", (t) => { const u = ez(t / 2.0), K = cm([[0.7, 1.6, -2.4], [0, 1.2, -10]], [[0.66, 0.3, -0.3], [0.05, 0.09, -0.07]], u, 1000, 1450); return S.fiveFloor(K, t, { mat: Math.max(0, Math.min(1, (t - 1.9) / 0.4)) }); }, { ts: [0.3, 2.4] }),
  sh("26", "26 S2 MORNING FLAT (empty rings)", "S2", "MORNING", (t) => S.shore(cam(...A14, 1450), t, { light: "MORNING", tent: { state: "FLAT" }, bikeKeyB: "none" })),
  sh("27", "27 S7 DUSK (kiosk)", "S7", "DUSK", (t) => S.kiosk(cam([-2.2, 1.5, 6.5], [0, 1.5, 0.9], 1300), t, { shutter: ez((t - 2.2) / 0.3) }), { ts: [0.5, 2.6], night: 1 }),
  sh("28", "28 S8 DUSK (rings)", "S8", "DUSK", (t) => S.darkLake(cam([0, 0.55, -4.0], [0, -0.25, 0], 1100), t, {}), { ts: [0.5, 2.0], night: 1 }),
  sh("29", "29 S9 LAB", "S9", "LAB", (t) => S.lab(cam([0, 1.55, -0.45], [0, 0.93, 0.05], 1050), t, { swab: ez((t - 0.8) / 0.7) }), { ts: [0.5, 1.8] }),
  sh("30", "30 S10 STAIR", "S10", "STAIR", (t) => S.doorway(cam([0.1, 1.3, 1.05], [0, 1.45, 0], 1350), t, { cuff: t > 0.8 ? 1 : 0 })),
  sh("31", "31 S11 COURT", "S11", "COURT", (t) => S.court(cam([-1.9, 1.3, -0.4], [0.9, 1.5, 4.6], 1250), t, { door: ez((t - 2.4) / 0.5) }), { ts: [0.5, 3.0] }),
  sh("32", "32 S4 DAWN (boys, glint)", "S4", "DAWN", (t) => { const u = ez((t - 0.0) / 1.8), K = cm([R30([2.6, 0.75, 70.6]), R30([2.0, 0.3, 68.5])], [R30([3.6, 1.6, 71.8]), R30([1.6, 0.3, 67.8])], u, 1100); return S.shore(K, t, { light: "DAWN", ...SP4 }); }, { ts: [0.2, 1.8], night: 1 }),
  sh("33", "33 S4 POV (binocular mask)", "S4", "DAWN", (t) => { const K = cam(R30([2.0, 0.45, 69]), R30([-0.2, 0.7, 0]), 16000), jx = 10 * Math.sin(t * 44) + 20 * Math.sin(t * 1.3), a = t < 0.8 ? { amp: 1 } : t < 1.6 ? { u: (t - 0.8) / 1.5 * 1.5 / 1.5 * 0.8 + 0 } : { state: "FLAT" }; return S.binoMask(`<g transform="translate(${jx.toFixed(1)} ${(8 * Math.sin(t * 40)).toFixed(1)})">${S.shore(K, t, { light: "DAWN", ...SP4, hummock: false, tent: { ...a, u: t >= 0.8 && t < 2.3 ? Math.min(1, (t - 0.8) / 1.5) : null, state: t >= 2.3 ? "FLAT" : "STANDING" }, mist: 1.4 })}</g>`); }, { ts: [0.4, 1.2, 2.8], night: 1 }),
  sh("34", "34 S4 DAWN (faces, flat tent)", "S4", "DAWN", (t) => { const u = ez((t - 1.4) / 1.8), K = t < 1.4 ? cam(R30([2.3, 0.35, 66.9]), R30([2.0, 0.40, 68.5]), 1100) : cm([R30([2.3, 0.35, 66.9]), R30([2.0, 0.4, 68.5])], [R30([2.4, 1.4, 70.2]), R30([0, 1.0, 0])], u, 1100, 2400); return S.shore(K, t, { light: "DAWN", ...SP4, tent: { state: "FLAT" } }); }, { ts: [0.5, 3.0], night: 1 }),
  // ---- light-state variants of the sets (S1 + S2 in every state, the small sets once)
  ...["DAWN", "NIGHT_BLUE"].map((m) => sh("v-S1-" + m, "S1 interior " + m, "S1", m, (t) => S.tentInterior(cam([0.35, 0.7, 0.62], [-0.85, 0.5, 0.2], 1000), t, { light: m, lantern: m === "NIGHT_BLUE" ? { on: true } : null, shadow: m === "DAWN" ? { pose: "stand", at: [-0.3, 1.6] } : null }), { variant: 1, night: 1 })),
  ...["GOLD", "NIGHT_BLUE", "DAWN", "MORNING"].map((m) => sh("v-S2-" + m, "S2 shore " + m, "S2", m, (t) => S.shore(cam([-3.0, 1.5, -7.5], [0, 0.7, 0], 1100), t, { light: m, tent: { state: m === "MORNING" ? "FLAT" : m === "NIGHT_BLUE" ? "LAMPLIT" : "STANDING" }, lampOn: m === "NIGHT_BLUE", birds: [] }), { variant: 1, night: m === "NIGHT_BLUE" || m === "DAWN" ? 1 : 0 })),
  sh("v-S4-DAWN", "S4 spit DAWN", "S4", "DAWN", (t) => S.shore(cam([2.6, 0.75, 70.6], [2.0, 0.3, 68.5], 1100), t, { light: "DAWN", spit: true, hummock: true }), { variant: 1 }),
];
// ---- props sheet: 18 cells (3 x 6 per page-height 1920 / 6 = 320 each) as stills of propView / strips
const KT = cam([4.6, 2.0, -6.0], [0, 0.6, 0], 1100), KB = cam([3.2, 1.3, -2.8], [0, 0.55, -0.55], 1500), KS = cam([0.5, 0.5, -0.6], [0, 0.05, 0.1], 1600);
export const PROPS = [
  ["tent STANDING", (t) => S.propView(KT, t, "tent-STANDING")], ["tent LAMPLIT", (t) => S.propView(KT, t, "tent-LAMPLIT", { light: "NIGHT_BLUE" })], ["tent SHAKE", (t) => S.propView(KT, t, "tent-SHAKE")], ["tent BULGE", (t) => S.propView(cam([2.4, 1.4, -3.0], [0, 0.7, 0.6], 1500), t, "tent-BULGE")],
  ["tent SLIT", (t) => S.propView(cam([2.4, 1.4, 3.8], [0, 0.7, 0.6], 1500), t, "tent-SLIT")], ["tent FLAT", (t) => S.propView(KT, t, "tent-FLAT")], ["bike A (red) EMPTY", (t) => S.propView(KB, t, "bike-A", { key: "none" })], ["bike B (teal) KEY_IN", (t) => S.propView(KB, t, "bike-B", { key: "in" })],
  ["shoes PAIR", (t) => S.propView(KS, t, "shoes-PAIR")], ["shoes HIDDEN", (t) => S.propView(KS, t, "shoes-HIDDEN")], ["shoes EVIDENCE (lab)", (t) => S.propView(KS, t, "labshoes")], ["binoculars", (t) => S.propView(cam([0.3, 0.3, -0.35], [0, 0.07, 0], 1800), t, "binoc")],
  ["gavel", (t) => S.propView(cam([0.4, 0.3, -0.4], [0, 0.1, 0], 1800), t, "gavel")], ["binocular mask", (t) => S.binoMask(S.shore(cam(R30([2.0, 0.45, 69]), R30([-0.2, 0.7, 0]), 16000), t, { light: "DAWN", spit: true, spitRot: RA }))],
  ...Array.from({ length: 19 }, (_, k) => ["collapse " + (k / 12).toFixed(2) + " s", (t) => S.propView(KT, 0, "tent-COLLAPSE", { u: k / 12 / 1.5 })]),
];
SHOTS.push(...PROPS.map(([nm, f], i) => ({ id: "pr" + i, name: nm, set: "props", light: "MORNING", variant: 1, props: 1, f })));
export const draw = (t) => { S.resetIds(); const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100, s = SHOTS[Math.min(i, SHOTS.length - 1)]; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${s.f(lt)}</svg>`; };
export const probe = () => null;
// ================================================================ driver
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = "/tmp/claude-0/-home-user/ef0c09ce-ec2c-51cd-8dbc-e51596cfa257/scratchpad/bo", OUT = resolve(REPO, "out/bodom/design");
const FINISH = ["[0:v]format=yuv444p,gblur=sigma=1.0:planes=1,unsharp=lx=11:ly=11:la=0.6:cx=3:cy=3:ca=0,gblur=sigma=2.4:planes=6,format=gbrp,rgbashift=rh=2:bh=-2:rv=1,split[a][b]", "[b]gblur=sigma=26,colorlevels=rimin=0.45:gimin=0.45:bimin=0.45[bl]", "[a][bl]blend=all_mode=screen:all_opacity=0.22,colorlevels=romin=0.105:gomin=0.058:bomin=0.045:romax=1.0:gomax=0.975:bomax=0.93,vignette=angle=PI/5.5,format=rgb24,noise=c0s=7:c0f=t+u[v]"].join(";");
const run = (c, a, o = {}) => { const r = spawnSync(c, a, { stdio: o.quiet ? ["ignore", "ignore", "inherit"] : "inherit", cwd: REPO }); if (r.status) { console.log("FAILED", c, a.slice(0, 4).join(" ")); process.exit(1); } };
const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
function renderAll(ents) { mkdirSync(`${WORK}/raw`, { recursive: true }); mkdirSync(`${WORK}/fin`, { recursive: true }); const need = ents.filter((e) => !existsSync(`${WORK}/fin/${e.key}.png`) || process.env.FORCE);
  for (let k = 0; k < need.length; k += 10) run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/raw/s.mp4`, "--stills", need.slice(k, k + 10).map((e) => (e.i * 100 + e.ts).toFixed(2)).join(","), "--dir", `${WORK}/raw`], { quiet: true });
  for (const e of need) run("ffmpeg", ["-v", "error", "-y", "-i", `${WORK}/raw/s-${(e.i * 100 + e.ts).toFixed(2)}.png`, "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", `${WORK}/fin/${e.key}.png`]); }
const PY = String.raw`
import sys, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
cfg = json.load(open(sys.argv[1])); F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
M = {}
for k in cfg["keys"]:
    a = np.asarray(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB")).astype(np.float32) / 255; y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    M[k] = {"mean": round(float(y.mean() * 100), 1), "dark16": round(float((y < 0.16).mean() * 100), 1)}
json.dump(M, open(cfg["out"] + "/measures.json", "w"), indent=1)
def grid(items, cols, tw, th, path, title=None, lab=True, bg=(236, 232, 224)):
    lh = 40 if lab else 0; rows = (len(items) + cols - 1) // cols; Wd = cols * (tw + 10) + 10; Ht = rows * (th + lh + 10) + 10 + (36 if title else 0)
    im = Image.new("RGB", (Wd, Ht), bg); d = ImageDraw.Draw(im)
    if title: d.text((10, 8), title, fill=(30, 30, 40), font=F(20))
    for i, (k, name) in enumerate(items):
        x = 10 + (i % cols) * (tw + 10); yy = 10 + (36 if title else 0) + (i // cols) * (th + lh + 10)
        im.paste(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB").resize((tw, th), Image.LANCZOS), (x, yy))
        if lab:
            m = M[k]; bad = cfg["night"].get(k) and (m["dark16"] > 30); d.text((x, yy + th + 2), name[:44], fill=(20, 20, 30), font=F(12)); d.text((x, yy + th + 18), "mean %.0f%%  <16%%: %.0f%%" % (m["mean"], m["dark16"]), fill=(170, 30, 30) if bad else (60, 60, 70), font=F(12))
    im.save(path)
w = sys.argv[2]
if w == "sets": grid(cfg["items"], cfg["cols"], cfg["tw"], cfg["th"], cfg["out"] + "/" + cfg["name"] + ".png", cfg["title"])
if w == "phone": grid(cfg["items"], 6, 180, 320, cfg["out"] + "/phone-sheet.png", None, False, (21, 16, 31))
if w == "phone360":
    its = cfg["items"][:12]; im = Image.new("RGB", (4 * 360, 3 * 640), (21, 16, 31))
    for i, (k, nm) in enumerate(its): im.paste(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB").resize((360, 640), Image.LANCZOS), ((i % 4) * 360, (i // 4) * 640))
    im.save(cfg["out"] + "/phone-sheet-360.png")
if w == "props":
    its = cfg["items"]; cell = its[:14]; strip = its[14:]
    tw, th = 300, 533; im = Image.new("RGB", (5 * (tw + 8) + 8, 3 * (th + 28) + 8 + 2 * 150), (236, 232, 224)); d = ImageDraw.Draw(im)
    for i, (k, nm) in enumerate(cell):
        x = 8 + (i % 5) * (tw + 8); yy = 8 + (i // 5) * (th + 28); im.paste(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB").resize((tw, th), Image.LANCZOS), (x, yy)); d.text((x, yy + th + 4), nm, fill=(20, 20, 30), font=F(14))
    sy = 3 * (th + 28) + 16; sw, sh_ = 80, 142
    for i, (k, nm) in enumerate(strip):
        x = 8 + (i % 19) * (sw + 2); yy = sy + 0; im.paste(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB").crop((0, 300, 1080, 1500)).resize((sw, int(sw * 1200 / 1080)), Image.LANCZOS), (x, yy)); d.text((x, yy + 90), nm.split()[1], fill=(20, 20, 30), font=F(9))
    d.text((8, sy + 110), "pole snap + collapse, 0-1.5 s at 12 fps (left to right)", fill=(20, 20, 30), font=F(14)); im.save(cfg["out"] + "/props-sheet.png")
`;
function pyRun(what, cfg) { const f = `${WORK}/cfg.json`; writeFileSync(f, JSON.stringify(cfg)); run("python3", ["-I", "-c", PY, f, what]); }
if (isMain && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true }); const oi = process.argv.indexOf("--only"), only = oi > 0 ? process.argv[oi + 1].split(",") : null, ents = [];
  SHOTS.forEach((s, i) => { if (only && !only.includes(s.id)) return; for (const ts of s.ts || [0.5]) ents.push({ i, ts, id: s.id, key: `${s.id}@${ts}` }); });
  renderAll(ents); const night = {}; for (const e of ents) night[e.key] = !!SHOTS[e.i].night; const nm = (e) => `${SHOTS[e.i].name}${(SHOTS[e.i].ts || [0.5]).length > 1 ? " t=" + e.ts : ""}`;
  const base = { fin: `${WORK}/fin`, out: OUT, keys: ents.map((e) => e.key), night }, nonp = ents.filter((e) => !SHOTS[e.i].props), p1 = nonp.filter((e) => SHOTS[e.i].variant), p2 = nonp.filter((e) => !SHOTS[e.i].variant);
  pyRun("sets", { ...base, name: "sets-sheet-p1", cols: 5, tw: 288, th: 512, title: "Lake Bodom: every set in its light states (finished stills, 1080x1920 thumbnails). Red = more than 30 % of pixels darker than 16 %.", items: p1.map((e) => [e.key, nm(e)]) });
  pyRun("sets", { ...base, name: "sets-sheet-p2", cols: 6, tw: 240, th: 427, title: "Lake Bodom: the camera still of every story shot (people empty), all time samples.", items: p2.map((e) => [e.key, nm(e)]) });
  pyRun("phone", { ...base, items: p2.map((e) => [e.key, nm(e)]) }); pyRun("phone360", { ...base, items: p2.map((e) => [e.key, nm(e)]) });
  if (!only) pyRun("props", { ...base, items: ents.filter((e) => SHOTS[e.i].props).map((e) => [e.key, nm(e)]) });
  const M = JSON.parse(readFileSync(`${OUT}/measures.json`, "utf8")); console.log(["1@0.6", "2@0.3", "10@0.5", "12@0.7", "13@1.8", "16@0.5", "17@0.5", "32@0.2"].map((k) => `${k}: mean ${M[k]?.mean}% <16%: ${M[k]?.dark16}%`).join("\n"));
}
if (isMain && process.argv.includes("--strip")) {
  const a = process.argv, k = a.indexOf("--strip"), id = a[k + 1], from = +a[k + 2], to = +a[k + 3], fps = +a[k + 4], i = SHOTS.findIndex((x) => x.id === id), ts = []; for (let t = from; t <= to + 1e-6; t += 1 / fps) ts.push(+t.toFixed(3));
  mkdirSync(`${WORK}/strip-${id}`, { recursive: true }); for (let q = 0; q < ts.length; q += 12) run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/strip-${id}/f.mp4`, "--stills", ts.slice(q, q + 12).map((t) => (i * 100 + t).toFixed(2)).join(","), "--dir", `${WORK}/strip-${id}`], { quiet: true });
  const py = String.raw`
import sys, json, numpy as np
from PIL import Image
d, i, ts, out = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4]
means, ims = [], []
for t in ts:
    im = Image.open("%s/f-%.2f.png" % (d, i * 100 + t)).convert("RGB"); a = np.asarray(im).astype(np.float32) / 255; means.append(float((0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]).mean())); ims.append(im.resize((135, 240)))
st = [abs(means[k + 1] - means[k]) / max(means[k], 1e-3) * 100 for k in range(len(means) - 1)]
print("strip %s: %d frames | mean %.1f-%.1f %% | max frame-to-frame change %.2f %% (limit 8)" % (sys.argv[5], len(ts), min(means) * 100, max(means) * 100, max(st) if st else 0))
cols = 10; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGB", (cols * 135, rows * 240))
[sh.paste(m, ((n % cols) * 135, (n // cols) * 240)) for n, m in enumerate(ims)]; sh.save(out)
`;
  run("python3", ["-I", "-c", py, `${WORK}/strip-${id}`, String(i), JSON.stringify(ts), `${OUT}/strip-${id}.png`, id]); }
