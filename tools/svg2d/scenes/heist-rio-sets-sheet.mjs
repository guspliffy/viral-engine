// Banco Rio heist 2: set / light self-check sheets (builder, 3 Dec 2026). The page draws ONE shot still (1080 x 1920):
//   t = index * 100 + local seconds   (tools/svg2d/render.mjs names the PNG <out>-<t>.png)
// Driver (assembles the sheets from FINISHED stills, measures them):
//   node tools/svg2d/scenes/heist-rio-sets-sheet.mjs --build [--only id,id]   -> out/heist-rio/design/{sets-sheet-v1,frame0-set-v1,vault-v1,drain-v1,phone-sheet-v1,props-sheet-v1}.png + measures-v1.json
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
const HALLW = [[-4.8, 2.2, 8.6], [1.5, 0.9, 2.5], 800], STW = [[-6.8, 1.8, -12.5], [0, 2.0, 0], 900], VAW = [[1.4, 1.6, 0.4], [0.2, 1.2, 5], 750];
const cone = (from, to, o = {}) => ({ from, to, ...o });
// id, name, set, f(t) -> svg, ts = the stills of the sheet, night = a DUSK/NIGHT/VAULT/KITCHEN still (guide A8 measure), meas = measure the hero
export const SHOTS = [
  { id: "f0", name: "1 frame 0 (S1 HOOK)", set: "S1", ts: [0.5], f: (t) => { const e = ez(t / 2.6); return S.hall(cam([0.35, 1.56, L(3.30, 3.18, e)], [0.30, 1.54, 0], 1500), t, { mode: "HOOK", cars: 2, reflect: true, clock: [12, 20, 0], spill: true, blur: 8, spillK: 1, amt: 1 }); } },
  { id: "2", name: "2 S1 NOON (+HOOK spill .3)", set: "S1", f: (t) => S.hall(cam([L(-1.5, -1.1, t / 3), 0.12, 5.2], [L(-0.8, -0.4, t / 3), 0.2, 0], 900), t, { mode: "NOON", spill: true, spillK: 0.3, cars: 3 }) },
  { id: "3", name: "3 S2 DUSK (behind the snipers)", set: "S2", night: 1, f: (t) => S.street(cam([-3, 10.4, -15.2], [0, 1.5, 0], 1100), t, { mode: "DUSK", cars: 10 }) },
  { id: "4", name: "4 S3 VAULT_WORK (camera closer)", set: "S3", night: 1, first8: 1, f: (t) => S.vault(cam([1.95, 1.55, 4.63], [1.4, 1.53, 5.1], 1300), t, { mode: "VAULT_WORK", noteSwing: 6 * Math.sin(t * 2.1) }) },
  { id: "5", name: "5 S1 NOON (door opens)", set: "S1", f: (t) => S.hall(cam([-1.0, 1.45, 7.2], [0, 1.4, 0], 1000), t, { mode: "NOON", door: ez(t / 1.2), clock: [12, 20, t] }) },
  { id: "5b", name: "5b S1 NOON f3 1400", set: "S1", f: (t) => S.hall(cam([-1.0, 1.45, 7.2], [0, 1.4, 0], 1400), t, { mode: "NOON", door: 1, clock: [12, 20, t] }) },
  { id: "6", name: "6 S1 NOON (guard)", set: "S1", f: (t) => S.hall(cam([-3.6, 1.4, 3.4], [-2.0, 1.5, 1.4], 1100), t, { mode: "NOON" }) },
  { id: "7", name: "7 S1 NOON (shoe level)", set: "S1", f: (t) => S.hall(cam([-3.4, 0.10, 7.3], [-3.0, 0.08, 4.0], 900), t, { mode: "NOON" }) },
  { id: "8", name: "8 S1 HOOK (cars 1 -> 3 -> 10)", set: "S1", ts: [0.3, 0.9, 1.8], night: 1, f: (t) => S.hall(cam([-0.5, 1.3, 5.6], [0, 1.5, 0], 750), t, { mode: "HOOK", lift: 0, gamt: 0.5, cars: S.carsAt(t), spill: true, spillK: 1 }) },
  { id: "9", name: "9 S1 HOOK (cheek)", set: "S1", night: 1, f: (t) => S.hall(cam([2.4, 1.6, 1.9], [1.4, 1.6, 0.2], 1300), t, { mode: "HOOK", cars: 6, spill: true }) },
  { id: "10", name: "10 S3 NOON (camera closer)", set: "S3", f: (t) => S.vault(cam([1.0, 1.52, 2.65], [2.1, 1.2, 0], 850), t, { mode: "NOON", door: ez(t / 1.6) }) },
  { id: "11", name: "11 scope NOON", set: "scope", f: (t) => S.scope(t, { mode: "NOON" }) },
  { id: "12A", name: "12A S1 NOON (phone rings)", set: "S1", f: (t) => S.hall(cam([2.6, 1.3, 4.6], [4.2, 1.1, 2.4], 1000), t, { mode: "NOON", ring: 1 }) },
  { id: "12B", name: "12B S2 NOON_OUT", set: "S2", f: (t) => S.street(cam([-7.2, 1.4, -11.5], [-5.5, 1.5, -9.5], 1100), t, { mode: "NOON_OUT", cars: 10 }) },
  { id: "13", name: "13 S1 NOON (over the counter, 2:40)", set: "S1", f: (t) => S.hall(cam(...HALLW.slice(0, 2), HALLW[2]), t, { mode: "NOON", clock: [14, 40, t] }) },
  { id: "14", name: "14 S3 VAULT_WORK (3 pops, mess)", set: "S3", night: 1, first8: 1, ts: [0.5, 2.2], f: (t) => S.vault(cam([0.2, 1.3, 3.9], [0.2, 1.1, 5.0], 1000), t, { mode: "VAULT_WORK", lift: 0, gamt: 0.58, tubes: 0.4, mess: true, dust: 1, pops: [{ w: "back", i: 5, j: 6, at: 0.4 }, { w: "back", i: 4, j: 6, at: 1.2 }, { w: "back", i: 3, j: 6, at: 2.0, s: "drawer" }] }) },
  { id: "15", name: "15 S1 NOON (picture trembles)", set: "S1", f: (t) => S.hall(cam([-3.2, 0.25, 7.6], [-3.6, 1.75, 9.97], 1000), t, { mode: "NOON", pic: 1.2, dust: 1 }) },
  { id: "16", name: "16 S2 NOON_OUT (P3 hood)", set: "S2", f: (t) => S.street(cam([2.5, 1.2, -7.5], [0, 1.2, 0], 1000), t, { mode: "NOON_OUT", cars: 10, door: 0.1 }) },
  { id: "17", name: "17 S2 NOON_OUT (blanket)", set: "S2", f: (t) => S.street(cam([-2.8, 1.4, -5.0], [0, 1.2, -0.5], 1100), t, { mode: "NOON_OUT", cars: 10 }) },
  { id: "18", name: "18 S2 NOON_OUT (final layout)", set: "S2", f: (t) => S.street(cam(...STW.slice(0, 2), STW[2]), t, { mode: "NOON_OUT", cars: 10 }) },
  { id: "19A", name: "19A S1 NOON (4:30)", set: "S1", f: (t) => S.hall(cam([2.6, 1.3, 4.6], [4.2, 1.1, 2.4], 1400), t, { mode: "NOON", clock: [16, 30, t] }) },
  { id: "19B", name: "19B S2 NOON_OUT (bags)", set: "S2", f: (t) => S.street(cam([1.6, 0.7, -2.2], [0, 0.6, 0], 900), t, { mode: "NOON_OUT", cars: 10, door: 0.15 }) },
  { id: "20", name: "20 S3 NOON (cupboard opens)", set: "S3", f: (t) => S.vault(cam([1.2, 1.2, 2.4], [2.6, 1.0, 0.85], 900), t, { mode: "NOON", cupboard: ez(t / 1.0) }) },
  { id: "21", name: "21 S1 NOON (door closer, 4:48)", set: "S1", f: (t) => S.hall(cam([0.4, 0.2, 7.4], [4.2, 0.6, 10], 900), t, { mode: "NOON", clock: [16, 48, 0], closer: ez(t / 0.6) }) },
  { id: "22", name: "22 S1 LATE (amber bars, 4:52)", set: "S1", f: (t) => S.hall(cam([-2.4, 2.3, 9.4], [-1.2, 1.3, 3.0], 1000), t, { mode: "LATE", clock: [16, 52 + (t > 1 ? 1 : 0) * 0.0, 0], blazerDown: true }) },
  { id: "23A", name: "23A S2 EVENING (snipers behind)", set: "S2", f: (t) => S.street(cam([-5.5, 10.3, -14.6], [0, 2, 0], 900), t, { mode: "EVENING", cars: 10 }) },
  { id: "23B", name: "23B S1 EVENING (desk)", set: "S1", f: (t) => S.hall(cam([3.0, 1.1, 3.6], [4.0, 0.85, 2.4], 1200), t, { mode: "EVENING", ring: 1 }) },
  { id: "24", name: "24 scope EVENING -> DUSK", set: "scope", night: 1, ts: [0.5, 2.8], f: (t) => S.scope(t, { mode: "EVENING", dusk: ez(t / 3) }) },
  { id: "25", name: "25 S1 DUSK (her face)", set: "S1", night: 1, f: (t) => S.hall(cam([-3.2, 0.3, 7.0], [-3.1, 0.3, 5.0], 1200), t, { mode: "DUSK", blazerDown: true }) },
  { id: "26", name: "26 S1 DUSK (panes burst)", set: "S1", night: 1, ts: [0.3, 0.7], f: (t) => S.hall(cam([-1.0, 0.6, 5.5], [0, 1.5, 0], 750), t, { mode: "DUSK", shards: t - 0.2, cars: 10, spill: true, cones: [cone([-2, 1.5, 2.2], [-1, 1.2, 0.2]), cone([2, 1.5, 2.4], [0.8, 1.3, 0.1])] }) },
  { id: "27", name: "27 S1 NIGHT (flashlight on marble)", set: "S1", night: 1, f: (t) => S.hall(cam([0.5, 0.9, 4.0], [0.4, 0, 3.4], 1100), t, { mode: "NIGHT", lift: 0, gamt: 0.68, cars: 10, spill: true, cones: [cone([0.9, 1.0, 4.2], [0.4, 0.0, 3.0], { r: 0.6 })] }) },
  { id: "28", name: "28 S3 NIGHT (140 open, push in)", set: "S3", night: 1, ts: [0.2, 1.6], f: (t) => S.vault(cam(...VAW.slice(0, 2), L(750, 1300, ez(t / 1.6))), t, { mode: "NIGHT", open: 140, noteSwing: 0, cones: [cone([2.2, 1.5, 1.6], [0.3, 1.5, 4.95], { r: 0.8 }), cone([0.6, 1.6, 1.8], [1.65, 1.6, 4.98], { r: 0.35 })] }) },
  { id: "29", name: "29 note close (hot spot)", set: "note", night: 1, ts: [0.5, 1.8], f: (t) => S.noteClose(t, {}) },
  { id: "30", name: "30 S3 NIGHT (down the hole)", set: "S3", night: 1, f: (t) => S.vault(cam([1.0, 1.55, 2.4], [2.7, 0.3, 0.85], 900), t, { mode: "NIGHT", cupboard: 1, rim: true, cones: [cone([1.6, 1.5, 1.6], [2.72, 0.02, 0.85], { r: 0.4 })] }) },
  { id: "31", name: "31 S4 NIGHT (the bomb)", set: "S4", night: 1, f: (t) => S.tunnel(cam([0.1, 0.75, 1.2], [0, 0.3, 6], 800), t, { mode: "NIGHT", cones: [cone([0.2, 0.7, 1.0], [0, 0.15, 4.4], { r: 0.4 }), cone([-0.2, 0.6, 1.0], [0.1, 0.2, 3.6], { r: 0.3 })] }) },
  { id: "32A", name: "32A S3 NIGHT + floodlight", set: "S3", night: 1, f: (t) => S.vault(cam([0.2, 1.45, 3.0], [2.7, 0.5, 0.85], 900), t, { mode: "NIGHT", cupboard: 1, fill: 0.5, cones: [cone([-1.0, 1.5, 4.2], [2.6, 0.9, 0.9], { r: 1.0, k: 0.9 })] }) },
  { id: "32B", name: "32B S4 NIGHT (the empty box)", set: "S4", night: 1, f: (t) => S.tunnel(cam([0.2, 0.6, 7.6], [0, 0.5, 4.5], 900), t, { mode: "NIGHT", bomb: "empty", flap: ez(t / 0.5), cones: [cone([0.3, 0.55, 7.4], [0, 0.2, 4.5], { r: 0.45 })] }) },
  { id: "33", name: "33 S4 FLASHBACK (bulbs swing)", set: "S4", night: 1, f: (t) => S.tunnel(cam([0.15, 0.8, 9.0], [0, 0.9, 0], 750), t, { mode: "FLASHBACK", bulbs: true, swing: 1 }) },
  { id: "34", name: "34 S5 FLASHBACK (the drain)", set: "S5", f: (t) => S.drain(cam([-4.0, 1.9, -0.6], [1.0, 1.0, 0.6], 700), t, { exhaust: t > 1 }) },
  { id: "35", name: "35 S6 grate from below", set: "S6", ts: [0.2, 0.55, 0.9], f: (t) => S.drain(cam([-2.0, 1.4, 0], [2.0, 2.2, 0], 750), t, { grate: true, grateAt: 0.8, shaftsAt: [3.0, 0.8], slide: t / 0.9, boat2: [-2.0, 0.75, 0.05], boat1: [1.8, 0.75, 0.2], stripeX: 0 }) },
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
  { id: "props", name: "props: note, bomb full + empty, duffel x3, box door x3, desk phone, clock, boat 1, evidence bag", set: "props", variant: 1, f: (t) => {
    const cell = (x, y, w, h, sc, inner, tx = 0, ty = 0) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#e8e0cc" stroke="#1c1a28" stroke-width="3"/><g transform="translate(${w / 2 + tx} ${h / 2 + ty}) scale(${sc})">${inner}</g></g>`;
    return `<rect width="1080" height="1920" fill="#d8d0bc"/>` + [
      [S.noteSvg({ k: 0.8 }), 1.35, -105, -150], [S.bombSvg({ state: "full", t }), 0.85, -200, -120], [S.bombSvg({ state: "empty" }), 0.85, -200, -120],
      [S.duffelSvg({ state: "flat" }), 0.5, 0, 20], [S.duffelSvg({ state: "full" }), 0.5, 0, 90], [S.duffelSvg({ state: "split" }), 0.5, 0, 90],
      [S.boxDoorSvg({ state: "closed" }), 0.95, -150, -105], [S.boxDoorSvg({ state: "open" }), 0.95, -100, -105], [S.boxDoorSvg({ state: "drawer" }), 0.95, -150, -105],
      [S.deskPhoneSvg({ lampOn: true }), 1.3, -125, -75], [S.clockSvg({ time: [4, 52, t] }), 1.6, -100, -100], [S.boatSvg({ which: 1 }), 0.8, -150, -100], [S.bagSvg({ k: 0.8 }), 0.9, -125, -175],
    ].map(([inner, sc, tx, ty], i) => cell(20 + (i % 3) * 350, 20 + Math.floor(i / 3) * 380, 340, 370, sc, inner, tx, ty)).join(""); } },
  { id: "v-S4-FLASHBACK", name: "S4 tunnel FLASHBACK", set: "S4", variant: 1, f: (t) => S.tunnel(cam([0.15, 0.8, 9.0], [0, 0.9, 0], 750), t, { mode: "FLASHBACK", bulbs: true }) },
  { id: "v-S6", name: "S6 grate (alone)", set: "S6", variant: 1, f: (t) => S.drain(cam([-1.5, 1.2, 0], [1.5, 2.6, 0], 800), t, { grate: true, grateAt: 0.8, shaftsAt: [3.0, 0.8], slide: 0.1, boat2: [-1.5, 0.75, 0], boat1: [2.5, 0.75, 0.2] }) },
];
export const draw = (t) => {
  S.resetIds(); const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100, sh = SHOTS[Math.min(i, SHOTS.length - 1)];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${sh.f(lt)}</svg>`;
};

// ================================================================ driver (only when this file is run directly)
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = "/tmp/claude-0/hr/b", OUT = resolve(REPO, "out/heist-rio/design");
const FINISH = ["[0:v]format=yuv444p,gblur=sigma=1.0:planes=1,unsharp=lx=11:ly=11:la=0.6:cx=3:cy=3:ca=0,gblur=sigma=2.4:planes=6,format=gbrp,rgbashift=rh=2:bh=-2:rv=1,split[a][b]", "[b]gblur=sigma=26,colorlevels=rimin=0.45:gimin=0.45:bimin=0.45[bl]", "[a][bl]blend=all_mode=screen:all_opacity=0.22,colorlevels=romin=0.105:gomin=0.058:bomin=0.045:romax=1.0:gomax=0.975:bomax=0.93,vignette=angle=PI/5.5,format=rgb24,noise=c0s=7:c0f=t+u[v]"].join(";");
const run = (c, a, o = {}) => { const r = spawnSync(c, a, { stdio: o.quiet ? "ignore" : "inherit", cwd: REPO }); if (r.status) { console.log("FAILED", c, a.slice(0, 4).join(" ")); process.exit(1); } return r; };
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
M = {}
for k in cfg["keys"]:
    m, nb, a, y = meas(cfg["fin"] + "/" + k + ".png")
    M[k] = {"mean": round(m, 1), "nearblack": round(nb, 1)}
json.dump(M, open(cfg["out"] + "/measures-v1.json", "w"), indent=1)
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
            d.text((x, y + th + 3), name[:46], fill=(20, 20, 30), font=F(13))
            d.text((x, y + th + 22), "mean %.0f%%  near-black %.0f%%" % (m["mean"], m["nearblack"]), fill=(150, 30, 30) if cfg["night"].get(k) and (m["mean"] < 22 or m["mean"] > 40 or m["nearblack"] > 30) else (60, 60, 70), font=F(13))
    im.save(path)
what = sys.argv[2]
if what == "sets": grid(cfg["items"], 6, 360, 640, cfg["out"] + "/sets-sheet-v1.png", True, "Banco Rio heist 2: SETS in their light states (finished stills, 1080x1920 scaled to 360x640). Red = a night rule missed (mean 22-40 %, near-black <= 30 %).")
if what == "phone": grid(cfg["items"], 8, 360, 640, cfg["out"] + "/phone-sheet-v1.png", False, None, (21, 16, 31))
if what == "frame0":
    k = cfg["items"][0][0]; im = Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB"); d = ImageDraw.Draw(im)
    d.rectangle([110, 590, 730, 1300], outline=(255, 40, 40), width=4)
    for yy, nm in [(590, "crown 590-620"), (800, "eyes 800-840"), (1030, "chin ~1030")]:
        d.line([(0, yy), (1080, yy)], fill=(40, 200, 255), width=2); d.text((8, yy - 18), nm, fill=(40, 200, 255), font=F(18))
    d.ellipse([390 - 150, 1120 - 150, 390 + 150, 1120 + 150], outline=(255, 200, 40), width=3); d.text((250, 1285), "glove + pistol ~(390,1120), 300 px", fill=(255, 200, 40), font=F(18))
    d.text((120, 565), "subject box y 590-1300 (head + gun hand) = 37 % of the height", fill=(255, 40, 40), font=F(18))
    d.rectangle([0, 200, 1080, 640], outline=(120, 255, 120), width=2); d.text((700, 205), "caption band 200-640", fill=(120, 255, 120), font=F(18))
    im.save(cfg["out"] + "/frame0-set-v1.png")
    a = np.asarray(Image.open(cfg["fin"] + "/" + k + ".png").convert("RGB")).astype(np.float32) / 255; y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    top = y[0:640]; mid = y[640:1300]
    print("frame0: mean %.1f%%  caption band mean %.1f%% max-contrast sd %.3f ; glass band (y 640-1300) mean %.1f%% ; 99th pct value %.0f%%" % (y.mean() * 100, top.mean() * 100, top.std(), mid.mean() * 100, np.percentile(y, 99) * 100))
if what == "pair":
    grid(cfg["items"], len(cfg["items"]), 540, 960, cfg["out"] + "/" + cfg["name"] + ".png", True, cfg["title"])
`;
function pyRun(what, cfg) { const f = `${WORK}/cfg.json`; writeFileSync(f, JSON.stringify(cfg)); run("python3", ["-I", "-c", PY, f, what]); }
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true });
  const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
  const entries = []; SHOTS.forEach((sh, i) => { if (only && !only.includes(sh.id)) return; for (const ts of sh.ts || [0.5]) entries.push({ i, ts, id: sh.id, key: `${sh.id}@${ts}` }); });
  renderAll(entries);
  const night = {}; for (const e of entries) night[e.key] = !!SHOTS[e.i].night;
  const keys = entries.map((e) => e.key), nm = (e) => `${SHOTS[e.i].name}${(SHOTS[e.i].ts || [0.5]).length > 1 ? " t=" + e.ts : ""}`;
  const base = { fin: `${WORK}/fin`, out: OUT, keys, night };
  pyRun("sets", { ...base, items: entries.map((e) => [e.key, nm(e)]) });
  pyRun("phone", { ...base, items: entries.filter((e) => !SHOTS[e.i].variant).map((e) => [e.key, nm(e)]) });
  const pick = (ids) => entries.filter((e) => ids.includes(e.id)).map((e) => [e.key, nm(e)]);
  pyRun("frame0", { ...base, items: pick(["f0"]) });
  pyRun("pair", { ...base, name: "vault-v1", title: "S3 vault: shot 14 (3 pops, mess, dust) and shot 28 (140 open, push in)", items: pick(["14", "28"]) });
  pyRun("pair", { ...base, name: "drain-v1", title: "S5 / S6: shot 34 (the drain) and shot 35 (grate bars slide over boat 2)", items: pick(["34", "35"]) });
  if (!only) { copyFileSync(`${WORK}/fin/props@0.5.png`, `${OUT}/props-sheet-v1.png`); }
  console.log(readM());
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
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; red.append(float(((r > 0.6) & (r > 1.8 * g) & (r > 1.8 * b)).mean()))
    ims.append(im.resize((135, 240)))
st = [abs(means[k + 1] - means[k]) / max(means[k], 1e-3) * 100 for k in range(len(means) - 1)]
print("strip %s: %d frames @%gfps | mean lum %.1f-%.1f %% | max frame-to-frame change %.2f %% (limit 8) | max saturated-red coverage %.2f %% (limit 20) | min/max mean %.1f/%.1f" % (sys.argv[6], len(ts), fps, min(means) * 100, max(means) * 100, max(st) if st else 0, max(red) * 100, min(means) * 100, max(means) * 100))
step = max(1, int(round(fps / 12))); sel = ims[::step]; cols = 10; rows = (len(sel) + cols - 1) // cols
sh = Image.new("RGB", (cols * 135, rows * 240)); [sh.paste(m, ((n % cols) * 135, (n // cols) * 240)) for n, m in enumerate(sel)]; sh.save(out)
`;
  run("python3", ["-I", "-c", py, `${WORK}/strip-${id}`, String(i), JSON.stringify(ts), `${OUT}/strip-${id}-v1.png`, String(fps), id]);
}
function readM() { try { return require_("fs").readFileSync(`${OUT}/measures-v1.json`, "utf8"); } catch { return ""; } }
import { readFileSync } from "node:fs";
function require_(m) { return { readFileSync }; }
