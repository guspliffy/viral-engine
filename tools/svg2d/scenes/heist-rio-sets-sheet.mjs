// Banco Rio heist 2: set / light self-check sheets (builder, 3 Dec 2026). The page draws ONE shot still (1080 x 1920):
//   t = index * 100 + local seconds   (tools/svg2d/render.mjs names the PNG <out>-<t>.png)
// Driver (assembles the sheets from FINISHED stills, measures them):
//   node tools/svg2d/scenes/heist-rio-sets-sheet.mjs --build [--only id,id]   -> out/heist-rio/design/{sets-sheet-v2,frame0-set-v2,vault-v2,drain-v2,phone-sheet-v2,props-sheet-v1}.png + measures-v2.json
//   node tools/svg2d/scenes/heist-rio-sets-sheet.mjs --strip <id> <from> <to> <fps>   -> mean-luminance step + red-coverage numbers (flash safety), a strip PNG
// Cameras are DESIGN-SETS section 7, except shots 4 and 10 (the director's call: people's sizes win, the camera moves closer).
import * as S from "../lib/crime-heist-rio-sets.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const cam = (C, T, f3 = 1500) => S.mkCam(C, T, f3);
const ez = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const L = (a, b, u) => a + (b - a) * u;
const HALLW = [[-4.8, 2.2, 8.6], [1.5, 0.9, 2.5], 800], STW = [[-6.8, 1.8, -12.5], [0, 2.0, 0], 900], VAW = [[1.4, 1.6, 0.9], [0.2, 1.2, 5], 750];
const cone = (from, to, o = {}) => ({ from, to, ...o });
// the props sheet (item 14): ONE prop per cell, whole, 60 px margin, a ground shadow. [label, svg, bbox [x0, y0, x1, y1] in the prop's own units]
const PROPS = (t) => [
  ["note (shots 4, 28, 29, 40)", S.noteSvg({ k: 0.28 }), [0, 0, 210, 300]], ["bomb, full", S.bombSvg({ state: "full", t }), [0, -70, 400, 300]], ["bomb, empty", S.bombSvg({ state: "empty" }), [0, -35, 400, 300]],
  ["duffel, full", S.duffelSvg({ state: "full" }), [-400, -470, 400, 30]], ["duffel, empty", S.duffelSvg({ state: "empty" }), [-400, -110, 400, 30]], ["duffel, split + bundles", S.duffelSvg({ state: "split" }), [-400, -340, 480, 30]],
  ["box door, closed", S.boxDoorSvg({ state: "closed" }), [0, 0, 300, 210]], ["box door, open", S.boxDoorSvg({ state: "open" }), [-75, 0, 300, 210]], ["box door, drawer", S.boxDoorSvg({ state: "drawer" }), [0, 5, 335, 210]],
  ["desk phone", S.deskPhoneSvg({ lampOn: true }), [0, 20, 240, 170]], ["clock", S.clockSvg({ time: [4, 52, t] }), [0, 0, 200, 200]], ["boat 1 (plan)", `<g>${S.boatSvg({ which: 1 })}</g>`, [-85, -120, 310, 120]],
  ["boat 2 (plan)", `<g>${S.boatSvg({ which: 2 })}</g>`, [-85, -120, 310, 120]], ["evidence bag", S.bagSvg({ k: 0.8 }), [0, 0, 250, 350]], ["police car", S.carProp().svg, S.carProp().bbox],
  ["sniper rifle", S.sniperRifle(), [0, -100, 800, 70]], ["tactical rifle", S.rifleD(), [-45, -75, 685, 65]], ["crowbar", S.crowbar(), [-15, -20, 765, 20]],
  ["cash brick", S.bundle(), [0, -16, 172, 16]], ["gold watch", S.goldWatch(), [-36, -66, 36, 66]], ["jewels", S.jewelsD(), [-105, -105, 105, 105]],
  ["bundles", S.bundlesD(), [-10, -75, 280, 75]], ["food bags", S.foodBagsD(), [-60, -140, 190, 8]], ["picture", S.pictureSvg(), [0, 0, 280, 200]],
  ["cupboard", S.cupboardD(), [-6, -390, 206, 14]], ["hammer drill + cable", S.hammerDrill(), [-225, -155, 275, 55]], ["mate set", S.mateSet(), [-60, -175, 120, 5]], ["(empty)", "", [0, 0, 1, 1]],
];
function propsPage(pg_, t) {
  const all = PROPS(t).slice(pg_ * 9, pg_ * 9 + 9), CW = 360, CH = 640; let s = `<rect width="1080" height="1920" fill="#d8d0bc"/>`;
  all.forEach(([label, svg, bb], i) => { const cx = (i % 3) * CW, cy = Math.floor(i / 3) * CH, [x0, y0, x1, y1] = bb, w = x1 - x0, h = y1 - y0, sc = Math.min((CW - 120) / w, (CH - 120 - 40) / h), ox = cx + CW / 2 - (x0 + w / 2) * sc, oy = cy + 60 + (CH - 120 - 40) / 2 - (y0 + h / 2) * sc;
    s += `<rect x="${cx + 6}" y="${cy + 6}" width="${CW - 12}" height="${CH - 12}" fill="#e8e0cc" stroke="#1c1a28" stroke-width="3"/>`;
    if (svg) s += `<ellipse cx="${cx + CW / 2}" cy="${oy + y1 * sc + 4}" rx="${w * sc * 0.46}" ry="${Math.max(5, h * sc * 0.04)}" fill="#1a1030" opacity="0.22"/><g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${sc.toFixed(4)})">${svg}</g>`; });
  return s;
}

// ================================================================ the proof cells for SHOT-SPEC MISSING APIs 9-18 (sets)
// a plain placeholder figure (bright, no face) standing with its feet at world point p, h metres tall, drawn in frame px for camera K
const person = (K, p, h = 1.75, col = "#e0672c", o = {}) => {
  const c = S.toCam(K, p), q = S.proj(K, p); if (!q || c[2] < 0.3) return ""; const k = K.f3 / c[2], x = q[0], y = q[1], w = 0.5 * k * (h / 1.75), H_ = h * k, ink = `stroke="#1c1a28" stroke-width="4" stroke-linejoin="round"`;
  return `<g ${ink}><rect x="${(x - w * 0.42).toFixed(1)}" y="${(y - H_ * 0.5).toFixed(1)}" width="${(w * 0.36).toFixed(1)}" height="${(H_ * 0.5).toFixed(1)}" fill="#3a3c6a"/><rect x="${(x + w * 0.06).toFixed(1)}" y="${(y - H_ * 0.5).toFixed(1)}" width="${(w * 0.36).toFixed(1)}" height="${(H_ * 0.5).toFixed(1)}" fill="#3a3c6a"/>`
    + `<rect x="${(x - w * 0.5).toFixed(1)}" y="${(y - H_ * 0.87).toFixed(1)}" width="${w.toFixed(1)}" height="${(H_ * 0.4).toFixed(1)}" rx="${(w * 0.2).toFixed(1)}" fill="${col}"/><circle cx="${x.toFixed(1)}" cy="${(y - H_ * 0.93).toFixed(1)}" r="${(H_ * 0.075).toFixed(1)}" fill="#f0c090"/></g>`;
};
// the talker's bust in the scope pane's coordinates (window x 40..1040, y 640..1280): head at (655, 850), r 58
const paneTalker = () => `<g stroke="#1c1a28" stroke-width="5"><rect x="585" y="905" width="140" height="380" rx="40" fill="#8a8e9a"/><circle cx="655" cy="850" r="58" fill="#f0c090"/><path d="M600,830Q655,770 710,830Z" fill="#2a2420"/></g>`;
const MISSING_CELLS = () => {
  const mk = (id, name, ts, f) => ({ id, name, ts, f, missing: 1, variant: 1 });
  const STR = (t, o) => S.street(cam([-6, 1.8, -4], [7, 0.8, -9], 700), t, { mode: "DUSK", cars: 3, ...o });
  const cells = [];
  cells.push(mk("m9", "9 scope: view pan (-115, 130 = crosshair on his head) + inner talker", [0.05, 0.8, 1.7], (t) => { const e = ez(t / 1.6); return S.scope(t, { mode: "NOON", view: [-115 * e, 130 * e], inner: paneTalker() }); }));
  cells.push(mk("m10", "10 figs: counter | car door + car body | boat tube | vault hole clip | manhole rim clip", [0.5, 1.5, 2.5, 3.5, 4.5], (t) => {
    if (t < 1) { const K = cam([-3.0, 1.45, 3.4], [-3.0, 1.2, 7], 1500); return S.hall(K, 0.3, { mode: "NOON", figs: [{ at: [-3.4, 0, 7.0], svg: person(K, [-3.4, 0, 7.0], 1.75, "#e0672c") }, { at: [-2.2, 0, 4.8], svg: person(K, [-2.2, 0, 4.8], 1.75, "#2ca0e0") }] }); }
    if (t < 2) { const K = cam([-7, 1.6, -8], [-2, 1.0, -6], 1100); return S.street(K, 0.3, { mode: "NOON_OUT", cars: 10, figs: [{ at: [-3.5, 0, -5.6], svg: person(K, [-3.5, 0, -5.6], 1.75, "#e0672c"), car: 2, bias: 0.4 }, { at: [-8.9, 0, -7.3], svg: person(K, [-8.9, 0, -7.3], 1.75, "#2ca0e0") }, { at: [-1.0, 0, -4.5], svg: person(K, [-1.0, 0, -4.5], 1.75, "#7ac040") }] }); }
    if (t < 3) { const K = cam([-4.0, 1.9, -0.6], [1.0, 1.0, 0.6], 700); return S.drain(K, 0.3, { figs: [{ at: [-0.7, 0.75, 0.3], boat: 1, svg: person(K, [-0.7, 0.95, 0.3], 1.1, "#e0672c") }] }); }
    if (t < 4) { const K = cam([0.2, 1.45, 3.0], [2.7, 0.5, 0.85], 900); return S.vault(K, 0.3, { mode: "NIGHT", cupboard: 1, figs: [{ at: [2.72, 0, 0.8], bias: -0.9, clip: "hole", svg: person(K, [2.72, -0.9, 0.85], 1.75, "#e0672c") }] }); }
    const K = cam([-2.2, 0.9, -2.6], [0.5, 0.5, 0.8], 1000); return S.manhole(K, 0.3, { lid: 1, figs: [{ at: [0, 0, 0.0], clip: "rim", svg: person(K, [0, -1.0, 0.0], 1.75, "#e0672c") }] });
  }));
  cells.push(mk("m11", "11 arrive: car 0 drives in (street 0.15 / 0.35 / 0.55, parked 0.9; hall glass 10.40)", [0.15, 0.35, 0.55, 0.9, 10.4], (t) => {
    if (t >= 10) { const tt = t - 10; return S.hall(cam([-0.5, 1.2, 3.2], [0, 1.5, 0], 850), tt, { mode: "HOOK", glassMix: 0.40, gamt: 0.35, lift: 0, cars: 0, arrive: [{ i: 0, at: 0.0 }, { i: 1, at: 0.1 }], spill: true, spillK: 0.8, glassK: 0 }); }
    return STR(t, { cars: 0, arrive: [{ i: 0, at: 0.0 }, { i: 1, at: 0.1 }] }); }));
  cells.push(mk("m12", "12 whipSmear: px 0 / 16 / 46 over the street", [0.1, 0.5, 0.9], (t) => S.whipSmear(S.street(cam([-7.0, 1.6, -8.0], [0, 1.2, 0], 1100), 0.3, { mode: "DUSK", cars: 10 }), t < 0.3 ? 0 : t < 0.7 ? 16 : 46)));
  cells.push(mk("m13", "13 backDoor 0 (open 70) / 0.5 / 1 (shut) + closer", [0.0, 0.3, 0.6], (t) => S.hall(cam([2.2, 0.2, 5.0], [4.2, 0.9, 10], 1900), 0.3, { mode: "NOON", clock: [16, 48, 0], backDoor: ez(t / 0.6) })));
  cells.push(mk("m14", "14 vault note: false / 0.5 pinned progress / true", [0.1, 0.5, 0.9], (t) => S.vault(cam([1.95, 1.55, 4.63], [1.4, 1.53, 5.1], 1850), 0.3, { mode: "VAULT_WORK", note: t < 0.3 ? false : t < 0.7 ? 0.5 : true })));
  cells.push(mk("m15", "15 offHook: ringing on the cradle | off hook (cradle empty, cord)", [0.2, 0.8], (t) => S.hall(cam([3.2, 1.35, 3.9], [4.2, 1.15, 2.6], 1550), t < 0.5 ? 0.2 : 0.8, { mode: "NOON", ring: t < 0.5 ? 1 : 0, offHook: t >= 0.5 })));
  cells.push(mk("m16", "16 noteClose spot from the caller: line 1 / 2 / 3", [0.2, 1.0, 1.8], (t) => S.noteClose(t, { spot: [t < 0.6 ? 300 : t < 1.4 ? 560 : 760, t < 0.6 ? 800 : t < 1.4 ? 1000 : 1180] })));
  cells.push(mk("m17", "17 photoTicket crumple 0 / 0.5 / 1 (+ place rot, scale)", [0.0, 0.5, 1.0], (t) => `<rect width="1080" height="1920" fill="#3a2a22"/><g transform="translate(0 500)">${S.photoTicket({ crumple: t, place: t > 0.9 ? { rot: 12, scale: 0.85 } : {} })}</g>`));
  cells.push(mk("m18", "18 pigeons: pecking -0.2 / lifting 0.2 / 0.45 / gone 0.8", [0.3, 0.7, 0.95, 1.3], (t) => S.arrest(cam([-2.8, 1.25, -3.6], [0.2, 0.7, 0.6], 900), 0.3, { pigeons: t - 0.5 })));
  return cells;
};
// id, name, set, f(t) -> svg, ts = the stills of the sheet, night = a DUSK/NIGHT/VAULT/KITCHEN still (guide A8 measure), meas = measure the hero
export const SHOTS = [
  { id: "f0", name: "1 frame 0 (S1 HOOK dusk + police)", set: "S1", ts: [0.5], f: (t) => { const e = ez(t / 2.6); return S.hall(cam([0.35, 1.56, L(3.30, 3.18, e)], [0.30, 1.54, 0], 1500), t, { mode: "HOOK", dusk: 1, glassMix: 0.60, gamt: 0.45, cars: 2, reflect: true, clock: [12, 20, 0], spill: false, glares: 1, glareScale: 1.5, panes: 1, blur: 8 }); } },
  { id: "2", name: "2 S1 HOOK dusk (floor, police)", set: "S1", f: (t) => S.hall(cam([L(-1.5, -1.1, t / 3), 0.12, 5.2], [L(-0.8, -0.4, t / 3), 0.2, 0], 900), t, { mode: "HOOK", dusk: 1, glassMix: 0.60, gamt: 0.62, lift: 0, spill: true, spillK: 0.7, glassK: 0, glares: 1, glareScale: 2.2, glarePos: [[130, 560, 420], [900, 520, 380], [560, 700, 300]], panes: 1, paneSlide: 0.5, cars: 3 }) },
  { id: "3", name: "3 S2 DUSK (behind the snipers)", set: "S2", night: 1, f: (t) => S.street(cam([-3, 10.4, -15.2], [0, 1.5, 0], 1100), t, { mode: "DUSK", cars: 10 }) },
  { id: "4", name: "4 S3 VAULT_WORK (camera closer)", set: "S3", night: 1, first8: 1, f: (t) => S.vault(cam([1.95, 1.55, 4.63], [1.4, 1.53, 5.1], 1850), t, { mode: "VAULT_WORK", noteSwing: 6 * Math.sin(t * 2.1) }) },
  { id: "5", name: "5 S1 NOON (door opens)", set: "S1", f: (t) => S.hall(cam([-1.0, 1.45, 5.6], [0, 1.3, 0], 1800), t, { mode: "NOON", door: ez(t / 1.2), clock: [12, 20, t] }) },
  { id: "5b", name: "5b S1 NOON f3 1400", set: "S1", f: (t) => S.hall(cam([-2.4, 1.55, 4.3], [-3.3, 1.8, 7.0], 3000), t, { mode: "NOON", door: 1, clock: [12, 20, t] }) },
  { id: "6", name: "6 S1 NOON (guard)", set: "S1", f: (t) => S.hall(cam([-3.6, 1.4, 3.4], [-2.0, 1.5, 1.4], 1100), t, { mode: "NOON" }) },
  { id: "7", name: "7 S1 NOON (shoe level)", set: "S1", f: (t) => S.hall(cam([-3.4, 0.10, 7.3], [-3.0, 0.08, 4.0], 900), t, { mode: "NOON" }) },
  { id: "8", name: "8 S1 HOOK (cars 1 -> 3 -> 10)", set: "S1", ts: [0.3, 0.9, 1.8], night: 1, f: (t) => S.hall(cam([-0.5, 1.2, 3.2], [0, 1.5, 0], 850), t, { mode: "HOOK", glassMix: 0.40, gamt: 0.35, lift: 0, cars: S.carsAt(t), spill: true, spillK: 0.8, glassK: 0, glares: 1, glareScale: S.glareAt(t) }) },
  { id: "9", name: "9 S1 HOOK (cheek)", set: "S1", night: 1, f: (t) => S.hall(cam([2.4, 1.6, 1.9], [1.4, 1.6, 0.2], 1300), t, { mode: "HOOK", glassMix: 0.40, gamt: 0.35, cars: 6, spill: true }) },
  { id: "10", name: "10 S3 NOON (camera closer)", set: "S3", f: (t) => S.vault(cam([1.0, 1.52, 2.65], [2.1, 1.2, 0], 850), t, { mode: "NOON", door: ez(t / 1.6) }) },
  { id: "11", name: "11 scope NOON", set: "scope", f: (t) => S.scope(t, { mode: "NOON" }) },
  { id: "12A", name: "12A S1 NOON (phone rings)", set: "S1", f: (t) => S.hall(cam([2.6, 1.3, 4.6], [4.2, 1.1, 2.4], 1000), t, { mode: "NOON", ring: 1 }) },
  { id: "12B", name: "12B S2 NOON_OUT", set: "S2", f: (t) => S.street(cam([-7.2, 1.4, -11.5], [-5.5, 1.5, -9.5], 1100), t, { mode: "NOON_OUT", cars: 10 }) },
  { id: "13", name: "13 S1 NOON (over the counter, 2:40)", set: "S1", f: (t) => S.hall(cam(...HALLW.slice(0, 2), HALLW[2]), t, { mode: "NOON", clock: [14, 40, t] }) },
  { id: "14", name: "14 S3 VAULT_WORK (3 pops, mess)", set: "S3", night: 1, first8: 1, ts: [0.5, 2.2], f: (t) => S.vault(cam([0.2, 1.3, 3.9], [0.2, 1.1, 5.0], 1000), t, { mode: "VAULT_WORK", lift: 0, gamt: 0.7, holes: [[[-0.4, 1.35, 4.99], 0.5]], tubes: 0.4, mess: true, messNear: true, dust: 1, pops: [{ w: "back", i: 5, j: 6, at: 0.4 }, { w: "back", i: 4, j: 6, at: 1.2 }, { w: "back", i: 3, j: 6, at: 2.0, s: "drawer" }] }) },
  { id: "15", name: "15 S1 NOON (picture trembles)", set: "S1", f: (t) => S.hall(cam([-3.2, 0.25, 7.6], [-3.6, 1.75, 9.97], 1000), t, { mode: "NOON", pic: 1.2, dust: 1, noTellerChair: true }) },
  { id: "16", name: "16 S2 NOON_OUT (P3 hood)", set: "S2", f: (t) => S.street(cam([2.5, 1.2, -7.5], [0, 1.2, 0], 1000), t, { mode: "NOON_OUT", cars: 10, door: 0.1 }) },
  { id: "17", name: "17 S2 NOON_OUT (blanket)", set: "S2", f: (t) => S.street(cam([-2.8, 1.4, -5.0], [0, 1.2, -0.5], 1100), t, { mode: "NOON_OUT", cars: 10 }) },
  { id: "18", name: "18 S2 NOON_OUT (final layout)", set: "S2", f: (t) => S.street(cam(...STW.slice(0, 2), STW[2]), t, { mode: "NOON_OUT", cars: 10 }) },
  { id: "19A", name: "19A S1 NOON (4:30)", set: "S1", f: (t) => S.hall(cam([2.6, 1.3, 4.6], [4.2, 1.1, 2.4], 1400), t, { mode: "NOON", clock: [16, 30, t] }) },
  { id: "19B", name: "19B S2 NOON_OUT (bags)", set: "S2", f: (t) => S.street(cam([1.6, 0.7, -2.2], [0, 0.6, 0], 900), t, { mode: "NOON_OUT", cars: 10, door: 0.15 }) },
  { id: "20", name: "20 S3 NOON (cupboard opens)", set: "S3", f: (t) => S.vault(cam([1.2, 1.2, 2.4], [2.6, 1.0, 0.85], 900), t, { mode: "NOON", cupboard: ez(t / 1.0) }) },
  { id: "21", name: "21 S1 NOON (door closer, 4:48)", set: "S1", f: (t) => S.hall(cam([2.2, 0.2, 5.0], [4.2, 0.9, 10], 1900), t, { mode: "NOON", clock: [16, 48, 0], closer: ez(t / 0.6) }) },
  { id: "22", name: "22 S1 LATE (amber bars, 4:52)", set: "S1", f: (t) => S.hall(cam([-2.4, 2.3, 9.4], [-1.2, 1.3, 3.0], 1000), t, { mode: "LATE", clock: [16, 52 + (t > 1 ? 1 : 0) * 0.0, 0], blazerDown: true }) },
  { id: "23A", name: "23A S2 EVENING (snipers behind)", set: "S2", f: (t) => S.street(cam([-5.5, 10.3, -14.6], [0, 2, 0], 900), t, { mode: "EVENING", cars: 10 }) },
  { id: "23B", name: "23B S1 EVENING (desk)", set: "S1", f: (t) => S.hall(cam([3.0, 1.1, 3.6], [4.0, 0.85, 2.4], 1200), t, { mode: "EVENING", ring: 1 }) },
  { id: "24", name: "24 scope EVENING -> DUSK", set: "scope", night: 1, ts: [0.5, 2.8], f: (t) => S.scope(t, { mode: "EVENING", dusk: ez(t / 3) }) },
  { id: "25", name: "25 S1 DUSK (her face)", set: "S1", night: 1, f: (t) => S.hall(cam([-3.2, 0.3, 7.0], [-3.1, 0.3, 5.0], 1200), t, { mode: "DUSK", blazerDown: true }) },
  { id: "26", name: "26 S1 DUSK (panes burst)", set: "S1", night: 1, ts: [0.3, 0.7], f: (t) => S.hall(cam([0.6, 0.6, 5.5], [0, 1.5, 0], 750), t, { mode: "DUSK", shards: t - 0.2, cars: 10, spill: true, cones: [cone([-2, 1.5, 2.2], [-1, 1.2, 0.2]), cone([2, 1.5, 2.4], [0.8, 1.3, 0.1])] }) },
  { id: "27", name: "27 S1 NIGHT (flashlight on marble)", set: "S1", night: 1, f: (t) => S.hall(cam([0.5, 0.9, 4.0], [0.4, 0, 3.4], 1100), t, { mode: "NIGHT", lift: 0, gamt: 0.68, cars: 10, spill: true, cones: [cone([0.9, 1.0, 4.2], [0.4, 0.0, 3.0], { r: 0.6 })] }) },
  { id: "28", name: "28 S3 NIGHT (140 open, push in)", set: "S3", night: 1, ts: [0.2, 1.6], f: (t) => S.vault(cam(...VAW.slice(0, 2), L(1300, 1700, ez(t / 1.6))), t, { mode: "NIGHT", open: 140, noteSwing: 0, mess: true, cones: [cone([2.2, 1.5, 1.6], [0.3, 1.5, 4.95], { r: 0.8 }), cone([0.6, 1.6, 1.8], [1.65, 1.6, 4.98], { r: 0.35 })] }) },
  { id: "29", name: "29 note close (hot spot)", set: "note", night: 1, ts: [0.5, 1.8], f: (t) => S.noteClose(t, {}) },
  { id: "30", name: "30 S3 NIGHT (down the hole)", set: "S3", night: 1, f: (t) => S.vault(cam([1.0, 1.55, 2.4], [2.7, 0.3, 0.85], 900), t, { mode: "NIGHT", cupboard: 1, rim: true, cones: [cone([1.6, 1.5, 1.6], [2.72, 0.02, 0.85], { r: 0.4 })] }) },
  { id: "31", name: "31 S4 NIGHT (the bomb)", set: "S4", night: 1, f: (t) => S.tunnel(cam([0.1, 0.75, 1.2], [0, 0.3, 6], 800), t, { mode: "NIGHT", cones: [cone([0.2, 0.7, 1.0], [0, 0.15, 4.4], { r: 0.4 }), cone([-0.2, 0.6, 1.0], [0.1, 0.2, 3.6], { r: 0.3 })] }) },
  { id: "32A", name: "32A S3 NIGHT + floodlight", set: "S3", night: 1, f: (t) => S.vault(cam([0.2, 1.45, 3.0], [2.7, 0.5, 0.85], 900), t, { mode: "NIGHT", cupboard: 1, fill: 0.5, cones: [cone([-1.0, 1.5, 4.2], [2.6, 0.9, 0.9], { r: 1.0, k: 0.9 })] }) },
  { id: "32B", name: "32B S4 NIGHT (the empty box)", set: "S4", night: 1, f: (t) => S.tunnel(cam([0.2, 0.6, 7.6], [0, 0.5, 4.5], 900), t, { mode: "NIGHT", bomb: "empty", flap: ez(t / 0.5), cones: [cone([0.3, 0.55, 7.4], [0, 0.2, 4.5], { r: 0.45 })] }) },
  { id: "33", name: "33 S4 FLASHBACK (bulbs swing)", set: "S4", night: 1, f: (t) => S.tunnel(cam([0.15, 0.8, 9.0], [0, 0.9, 0], 750), t, { mode: "FLASHBACK", bulbs: true, swing: 1 }) },
  { id: "34", name: "34 S5 FLASHBACK (the drain)", set: "S5", f: (t) => S.drain(cam([-4.0, 1.9, -0.6], [1.0, 1.0, 0.6], 700), t, { exhaust: t > 1 }) },
  { id: "35", name: "35 S6 grate from below", set: "S6", ts: [0.2, 0.55, 0.9], f: (t) => S.drain(cam([4.0, 1.95, 0.2], [1.6, 1.10, 0.2], 2100), t, { grate: true, grateAt: 0.8, shaftsAt: [3.0, 0.8], slide: t / 0.9, boat2: [-2.0, 0.75, 0.05], boat1: [1.8, 0.75, 0.2], rimBoat2: true }) },
  { id: "36", name: "36 S7 manhole (FLASHBACK)", set: "S7", ts: [0.4, 1.4], f: (t) => S.manhole(cam([-2.2, 0.9, -2.6], [0.5, 0.5, 0.8], 1000), t, { lid: ez(t / 1.6) }) },
  { id: "37", name: "37 S8 KITCHEN (hood pool)", set: "S8", night: 1, f: (t) => S.kitchen(cam([0.4, 1.35, 0.0], [-0.7, 0.95, 1.9], 1100), t, { lift: 0, gamt: 0.64 }) },
  { id: "38", name: "38 S8 KITCHEN (cord swings)", set: "S8", night: 1, f: (t) => S.kitchen(cam([0.3, 1.5, 0.6], [-1.45, 1.45, 1.2], 1000), t, { cord: 1, lift: 0, gamt: 0.64 }) },
  { id: "39", name: "39 S9 ARREST (bundles)", set: "S9", f: (t) => S.arrest(cam([-2.8, 1.25, -3.6], [0.2, 0.7, 0.6], 900), t, { bundles: t }) },
  { id: "40", name: "40 S10 DESK (evidence bag)", set: "S10", night: 1, ts: [0.2, 2.0], f: (t) => S.evidence(t, {}) },
  { id: "41", name: "41 S11 NIGHT (the last grate)", set: "S11", night: 1, ts: [0.5, 1.1], f: (t) => S.lastGrate(t, {}) },
  // the light states of the sets (sheet cells without a shot number)
  ...["NOON", "HOOK", "LATE", "EVENING", "DUSK", "NIGHT"].map((m) => ({ id: "v-S1-" + m, name: "S1 hall " + m, set: "S1", variant: 1, night: m === "DUSK" || m === "NIGHT" ? 1 : 0, f: (t) => S.hall(cam(...HALLW.slice(0, 2), HALLW[2]), t, { mode: m, cars: m === "HOOK" || m === "DUSK" || m === "NIGHT" ? 10 : 0, spill: m === "HOOK" || m === "DUSK" || m === "NIGHT", cones: m === "NIGHT" ? [cone([-3.0, 1.2, 8.0], [-0.4, 0.0, 4.2], { r: 0.8 })] : [] }) })),
  ...["NOON_OUT", "EVENING", "DUSK"].map((m) => ({ id: "v-S2-" + m, name: "S2 street " + m, set: "S2", variant: 1, night: m === "DUSK" ? 1 : 0, f: (t) => S.street(cam([-6.8, 1.8, -12.5], [0, 2.0, 0], 900), t, { mode: m, cars: 10 }) })),
  ...["VAULT_WORK", "NOON", "NIGHT"].map((m) => ({ id: "v-S3-" + m, name: "S3 vault " + m, set: "S3", variant: 1, night: m === "NOON" ? 0 : 1, f: (t) => S.vault(cam([1.4, 1.6, 0.4], [0.2, 1.2, 5], 750), t, { mode: m, door: m === "NOON" ? 1 : 0, open: m === "NIGHT" ? 140 : 0, cupboard: 0.5, cones: m === "NIGHT" ? [cone([1.3, 1.5, 0.5], [0.3, 1.5, 4.95], { r: 0.8 })] : [] }) })),
  ...[0, 1, 2].map((pg_) => ({ id: "props" + (pg_ + 1), name: "props page " + (pg_ + 1), set: "props", variant: 1, f: (t) => propsPage(pg_, t) })),
  { id: "v-S4-FLASHBACK", name: "S4 tunnel FLASHBACK", set: "S4", variant: 1, f: (t) => S.tunnel(cam([0.15, 0.8, 9.0], [0, 0.9, 0], 750), t, { mode: "FLASHBACK", bulbs: true }) },
  { id: "v-S6", name: "S6 grate (alone)", set: "S6", variant: 1, f: (t) => S.drain(cam([-1.5, 1.2, 0], [1.5, 2.6, 0], 800), t, { grate: true, grateAt: 0.8, shaftsAt: [3.0, 0.8], slide: 0.1, boat2: [-1.5, 0.75, 0], boat1: [2.5, 0.75, 0.2] }) },

  // ---- SHOT-SPEC "MISSING APIs" items 9-18 (SETS): one cell per item, ts = the time samples; built only with --missing -> missing-sets-v1.png
  ...MISSING_CELLS(),
];
export const draw = (t) => {
  S.resetIds(); const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100, sh = SHOTS[Math.min(i, SHOTS.length - 1)];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${sh.f(lt)}</svg>`;
};

// ================================================================ driver (only when this file is run directly)
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = "/tmp/claude-0/-home-user/756c0f71-efb7-599c-b67c-e04cb758491f/scratchpad/hr2", OUT = resolve(REPO, "out/heist-rio/design");
const FINISH = ["[0:v]format=yuv444p,gblur=sigma=1.0:planes=1,unsharp=lx=11:ly=11:la=0.6:cx=3:cy=3:ca=0,gblur=sigma=2.4:planes=6,format=gbrp,rgbashift=rh=2:bh=-2:rv=1,split[a][b]", "[b]gblur=sigma=26,colorlevels=rimin=0.45:gimin=0.45:bimin=0.45[bl]", "[a][bl]blend=all_mode=screen:all_opacity=0.22,colorlevels=romin=0.105:gomin=0.058:bomin=0.045:romax=1.0:gomax=0.975:bomax=0.93,vignette=angle=PI/5.5,format=rgb24,noise=c0s=7:c0f=t+u[v]"].join(";");
const run = (c, a, o = {}) => { const r = spawnSync(c, a, { stdio: o.quiet ? ["ignore","ignore","inherit"] : "inherit", cwd: REPO }); if (r.status) { console.log("FAILED", c, a.slice(0, 4).join(" ")); process.exit(1); } return r; };
const stillName = (i, ts) => `${WORK}/raw/s-${(i * 100 + ts).toFixed(2)}.png`;
function renderAll(entries) {   // entries: [{i, ts}]
  mkdirSync(`${WORK}/raw`, { recursive: true }); mkdirSync(`${WORK}/fin`, { recursive: true });
  const need = entries.filter((e) => !existsSync(`${WORK}/fin/${e.key}.png`) || process.env.FORCE);
  for (let k = 0; k < need.length; k += 12) { const chunk = need.slice(k, k + 12); run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/raw/s.mp4`, "--stills", chunk.map((e) => (e.i * 100 + e.ts).toFixed(2)).join(","), "--dir", `${WORK}/raw`], { quiet: true }); }
  for (const e of need) run("ffmpeg", ["-v", "error", "-y", "-i", stillName(e.i, e.ts), "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", `${WORK}/fin/${e.key}.png`]);
}
const PY = String.raw`
import sys, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
cfg = json.load(open(sys.argv[1]))
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
def meas(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255
    y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return float(y.mean() * 100), float((y < 0.08).mean() * 100), a, y
def rb(a):   # saturated red + blue share of the frame (flash-safety measure, cap 20 %)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return float((((r > 0.5) & (r > 1.8 * g) & (r > 1.8 * b)) | ((b > 0.5) & (b > 1.8 * r) & (b > 1.35 * g))).mean() * 100)
M = {}
for k in cfg["keys"]:
    m, nb, a, y = meas(cfg["fin"] + "/" + k + ".png")
    M[k] = {"mean": round(m, 1), "nearblack": round(nb, 1), "redblue": round(rb(a), 1)}
json.dump(M, open(cfg["out"] + "/measures-v2.json", "w"), indent=1)
def grid(items, cols, tw, th, path, lab=True, title=None, bg=(236, 232, 224)):
    lh = 44 if lab else 0
    rows = (len(items) + cols - 1) // cols
    W = cols * (tw + 14) + 14; H = rows * (th + lh + 14) + 14 + (40 if title else 0)
    im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im)
    if title: d.text((14, 8), title, fill=(30, 30, 40), font=F(22))
    for i, (k, name) in enumerate(items):
        x = 14 + (i % cols) * (tw + 14); y = 14 + (40 if title else 0) + (i // cols) * (th + lh + 14)
        im.paste(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB").resize((tw, th), Image.LANCZOS), (x, y))
        if lab:
            m = M[k]; flag = ""
            d.text((x, y + th + 3), name[:62], fill=(20, 20, 30), font=F(13))
            d.text((x, y + th + 22), "mean %.0f%%  near-black %.0f%%  red+blue %.0f%%" % (m["mean"], m["nearblack"], m["redblue"]), fill=(150, 30, 30) if cfg["night"].get(k) and (m["mean"] < 22 or m["mean"] > 40 or m["nearblack"] > 30) else (60, 60, 70), font=F(13))
    im.save(path)
what = sys.argv[2]
if what == "sets":
    T = "Banco Rio heist 2: SETS in their light states (finished stills 1080x1920 scaled to 360x640). Red = a night rule missed (mean 22-40 %, near-black <= 30 %)."
    grid(cfg["items"], 8, 180, 320, cfg["out"] + "/sets-sheet-v2.png", False, "OVERVIEW (small); readable pages: sets-sheet-v2-p1.. (12 cells each). " + T)
    its = cfg["items"]
    for pg_ in range((len(its) + 11) // 12):
        grid(its[pg_ * 12:(pg_ + 1) * 12], 4, 360, 640, cfg["out"] + "/sets-sheet-v2-p%d.png" % (pg_ + 1), True, "page %d / %d. %s" % (pg_ + 1, (len(its) + 11) // 12, T))
if what == "phone": grid(cfg["items"], 8, 360, 640, cfg["out"] + "/phone-sheet-v2.png", False, None, (21, 16, 31))
if what == "frame0" and cfg["items"]:
    k = cfg["items"][0][0]; im = Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB"); d = ImageDraw.Draw(im)
    d.rectangle([110, 590, 730, 1300], outline=(255, 40, 40), width=4)
    for yy, nm in [(590, "crown 590-620"), (800, "eyes 800-840"), (1030, "chin ~1030")]:
        d.line([(0, yy), (1080, yy)], fill=(40, 200, 255), width=2); d.text((8, yy - 18), nm, fill=(40, 200, 255), font=F(18))
    d.ellipse([390 - 150, 1120 - 150, 390 + 150, 1120 + 150], outline=(255, 200, 40), width=3); d.text((250, 1285), "glove + pistol ~(390,1120), 300 px", fill=(255, 200, 40), font=F(18))
    d.text((120, 565), "subject box y 590-1300 (head + gun hand) = 37 % of the height", fill=(255, 40, 40), font=F(18))
    d.rectangle([0, 200, 1080, 640], outline=(120, 255, 120), width=2); d.text((700, 205), "caption band 200-640", fill=(120, 255, 120), font=F(18))
    im.save(cfg["out"] + "/frame0-set-v2.png")
    a = np.asarray(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB")).astype(np.float32) / 255; y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    top = y[0:640]; mid = y[640:1300]
    print("frame0: mean %.1f%%  caption band mean %.1f%% max-contrast sd %.3f ; glass band (y 640-1300) mean %.1f%% ; 99th pct value %.0f%%" % (y.mean() * 100, top.mean() * 100, top.std(), mid.mean() * 100, np.percentile(y, 99) * 100))
if what == "props":
    for pi, nm in enumerate(cfg["names"]):
        im = Image.open(cfg["fin"] + "/props" + str(pi + 1) + "@0.5.png").convert("RGB"); d = ImageDraw.Draw(im)
        for i, lab in enumerate(nm):
            d.text(((i % 3) * 360 + 16, (i // 3) * 640 + 608), lab, fill=(30, 30, 40), font=F(15))
        im.save(cfg["out"] + ("/props-sheet-v2.png" if pi == 0 else "/props-sheet-v2-p%d.png" % (pi + 1)))
if what == "pair" and cfg["items"]:
    grid(cfg["items"], len(cfg["items"]), 540, 960, cfg["out"] + "/" + cfg["name"] + ".png", True, cfg["title"])
`;
function pyRun(what, cfg) { const f = `${WORK}/cfg.json`; writeFileSync(f, JSON.stringify(cfg)); run("python3", ["-I", "-c", PY, f, what]); }
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true });
  const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
  const entries = []; SHOTS.forEach((sh, i) => { if (sh.missing) return; if (only && !only.includes(sh.id)) return; for (const ts of sh.ts || [0.5]) entries.push({ i, ts, id: sh.id, key: `${sh.id}@${ts}` }); });
  renderAll(entries);
  const night = {}; for (const e of entries) night[e.key] = !!SHOTS[e.i].night;
  const keys = entries.map((e) => e.key), nm = (e) => `${SHOTS[e.i].name}${(SHOTS[e.i].ts || [0.5]).length > 1 ? " t=" + e.ts : ""}`;
  const base = { fin: `${WORK}/fin`, out: OUT, keys, night };
  pyRun("sets", { ...base, items: entries.map((e) => [e.key, nm(e)]) });
  pyRun("phone", { ...base, items: entries.filter((e) => !SHOTS[e.i].variant).map((e) => [e.key, nm(e)]) });
  if (only) console.log("only:", Object.entries(JSON.parse(readFileSync(`${OUT}/measures-v2.json`, "utf8"))).map(([k, v]) => `${k} ${v.mean}% rb ${v.redblue}%`).join(" | "));
  const pick = (ids) => entries.filter((e) => ids.includes(e.id)).map((e) => [e.key, nm(e)]);
  pyRun("frame0", { ...base, items: pick(["f0"]) });
  pyRun("pair", { ...base, name: "vault-v2", title: "S3 vault: shot 14 (3 pops, mess, dust) and shot 28 (140 open, push in)", items: pick(["14", "28"]) });
  pyRun("pair", { ...base, name: "drain-v2", title: "S5 / S6: shot 34 (the drain) and shot 35 (grate bars slide over boat 2)", items: pick(["34", "35"]) });
  if (!only || only.some((o_) => o_.startsWith("props"))) pyRun("props", { ...base, names: [0, 1, 2].map((p_) => PROPS(0).slice(p_ * 9, p_ * 9 + 9).map((q) => q[0])) });
  console.log(readM());
}
// --missing: renders the proof cells of MISSING APIs 9-18 and writes out/heist-rio/design/missing-sets-v1.png (one row per item, one cell per time sample)
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--missing")) {
  mkdirSync(OUT, { recursive: true }); process.env.FORCE = "1";
  const ents = []; SHOTS.forEach((sh, i) => { if (!sh.missing) return; for (const ts of sh.ts) ents.push({ i, ts, id: sh.id, key: `${sh.id}@${ts}`, name: sh.name }); });
  renderAll(ents);
  const rows = []; for (const e of ents) { let r = rows.find((q) => q.id === e.id); if (!r) rows.push(r = { id: e.id, name: e.name, keys: [] }); r.keys.push(e.key); }
  const py = String.raw`
import sys, json
from PIL import Image, ImageDraw, ImageFont
cfg = json.load(open(sys.argv[1])); F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
tw, th, lh = 216, 384, 26; cols = max(len(r["keys"]) for r in cfg["rows"])
W = cols * (tw + 8) + 8; H = len(cfg["rows"]) * (th + lh + 8) + 8 + 34
im = Image.new("RGB", (W, H), (236, 232, 224)); d = ImageDraw.Draw(im)
d.text((8, 8), "SHOT-SPEC MISSING APIs 9-18 (sets): one row per item, one cell per time sample", fill=(30, 30, 40), font=F(18))
for ri, r in enumerate(cfg["rows"]):
    y = 34 + ri * (th + lh + 8)
    d.text((8, y + 4), r["name"], fill=(20, 20, 30), font=F(15))
    for ci, k in enumerate(r["keys"]):
        im.paste(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB").resize((tw, th), Image.LANCZOS), (8 + ci * (tw + 8), y + lh))
im.save(cfg["out"])
`;
  const f = `${WORK}/cfg-missing.json`; writeFileSync(f, JSON.stringify({ fin: `${WORK}/fin`, out: `${OUT}/missing-sets-v1.png`, rows })); run("python3", ["-I", "-c", py, f]);
  console.log("wrote", `${OUT}/missing-sets-v1.png`);
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--strip")) {
  const a = process.argv, k = a.indexOf("--strip"), id = a[k + 1], from = +a[k + 2], to = +a[k + 3], fps = +a[k + 4], i = SHOTS.findIndex((x) => x.id === id), ts = [];
  for (let t = from; t <= to + 1e-6; t += 1 / fps) ts.push(+t.toFixed(3));
  mkdirSync(`${WORK}/strip-${id}`, { recursive: true });
  for (let q = 0; q < ts.length; q += 15) run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/strip-${id}/f.mp4`, "--stills", ts.slice(q, q + 15).map((t) => (i * 100 + t).toFixed(2)).join(","), "--dir", `${WORK}/strip-${id}`], { quiet: true });
  const py = String.raw`
import sys, json, numpy as np
from PIL import Image
d, i, ts, out, fps = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4], float(sys.argv[5])
means, red, ims = [], [], []
for t in ts:
    im = Image.open("%s/f-%.2f.png" % (d, i * 100 + t)).convert("RGB"); a = np.asarray(im).astype(np.float32) / 255
    y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; means.append(float(y.mean()))
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; red.append(float((((r > 0.5) & (r > 1.8 * g) & (r > 1.8 * b)) | ((b > 0.5) & (b > 1.8 * r) & (b > 1.35 * g))).mean()))
    ims.append(im.resize((135, 240)))
st = [abs(means[k + 1] - means[k]) / max(means[k], 1e-3) * 100 for k in range(len(means) - 1)]
print("strip %s: %d frames @%gfps | mean lum %.1f-%.1f %% | max frame-to-frame change %.2f %% (limit 8) | max saturated red+blue coverage %.2f %% (limit 20) | min/max mean %.1f/%.1f" % (sys.argv[6], len(ts), fps, min(means) * 100, max(means) * 100, max(st) if st else 0, max(red) * 100, min(means) * 100, max(means) * 100))
step = max(1, int(round(fps / 12))); sel = ims[::step]; cols = 10; rows = (len(sel) + cols - 1) // cols
sh = Image.new("RGB", (cols * 135, rows * 240)); [sh.paste(m, ((n % cols) * 135, (n // cols) * 240)) for n, m in enumerate(sel)]; sh.save(out)
`;
  run("python3", ["-I", "-c", py, `${WORK}/strip-${id}`, String(i), JSON.stringify(ts), `${OUT}/strip-${id}-v2.png`, String(fps), id]);
}
function readM() { try { return require_("fs").readFileSync(`${OUT}/measures-v2.json`, "utf8"); } catch { return ""; } }
import { readFileSync } from "node:fs";
function require_(m) { return { readFileSync }; }
