// Design sheet panels for Hinterkaifeck (Opus design, 29 Nov 2026). One panel per second: render with --stills 0,1,2,...
import { DEPTH_DEFS, PAL, g, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as K from "../../../../tools/svg2d/lib/crime-hk.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 12;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const P = [
  () => { const c = K.camHatch(0); return K.setHatch(c, 0, { eyeAct: K.eyeAct(0.7) }) + K.nightGrade(K.hatchLights(c), 0.72); },                  // 0 frame 0
  () => { const c = K.camHatch(6); return K.setHatch(c, 6, { eyeAct: K.eyeAct(3) }) + K.nightGrade(K.hatchLights(c), 0.72); },                  // 1 end of the push
  () => { const c = K.camHatch(4, { from: [0.0, 1.3, -0.3], to: [0.0, 1.3, -0.3], look: [0, 2.6, 0.9], lookTo: [0, 2.6, 0.9] }); return K.setHatch(c, 4, { modern: true, open: 1 }) + K.nightGrade([{ x: 540, y: 1700, r: 900, k: 0.5 }], 0.55); },   // 2 ending, modern hatch open
  () => `<rect width="1080" height="1920" fill="${K.HK.plaster}"/>` + [[K.andreas({ arms: ["down", "lantern"], e: { look: [0.3, -0.6] } }), 150], [K.wife({ e: { mouth: "line" } }), 420], [K.viktoria({ arms: ["hold", "hold"] }), 660], [K.girl({}), 880]].map(([s, x]) => g(s, { x, y: 1750, sx: 0.62 })).join(""),   // 3 cast A
  () => `<rect width="1080" height="1920" fill="${K.HK.plaster}"/>` + [[K.oldMaid({}), 170], [K.newMaid({ e: { mouth: "line" } }), 450], [K.neighbour({ arms: ["lantern", "down"] }), 720], [K.gendarme({}), 950]].map(([s, x]) => g(s, { x, y: 1750, sx: 0.6 })).join(""),   // 4 cast B
  () => `<rect width="1080" height="1920" fill="${K.HK.plaster}"/>` + g(K.andreasHead({ look: [0, -0.5], lit: 1, mouth: "tight" }), { x: 300, y: 420, sx: 2 }) + g(K.oldMaidHead({ mouth: "o" }), { x: 800, y: 420, sx: 2 }) + g(K.viktoriaHead({}), { x: 300, y: 1000, sx: 2 }) + g(K.newMaidHead({}), { x: 800, y: 1000, sx: 2 }) + g(K.wifeHead({}), { x: 300, y: 1560, sx: 2 }) + g(K.girlHead({}), { x: 800, y: 1560, sx: 2 }),   // 5 heads
  () => `<rect width="1080" height="1920" fill="${K.HK.snow}"/>` + g(K.lantern({ lit: 1 }), { x: 180, y: 120, sx: 1.4 }) + g(K.newspaper({}), { x: 700, y: 300 }) + g(K.suitcase({}), { x: 220, y: 600 }) + g(K.keyNail({}), { x: 600, y: 640 }) + g(K.keyNail({ keys: true }), { x: 820, y: 640 }) + g(K.brokenLock({}), { x: 260, y: 1050 }) + g(K.bundle({}), { x: 700, y: 1050, sx: 0.8 }) + g(K.cow({}), { x: 380, y: 1880, sx: 0.55 }) + [0, 1, 2].map((i) => g(K.bootPrint({ left: i % 2 ? 1 : -1, seed: 3300 + i }), { x: 860 + (i % 2 ? 50 : -50), y: 1200 + i * 190 })).join("") + g(K.atticEye({}), { x: 300, y: 1450, sx: 0.8 }) + g(K.witness({}), { x: 900, y: 1300, sx: 0.4 }) + g(K.ragDoll(), { x: 900, y: 1500 }) + g(K.cradle(), { x: 760, y: 1850, sx: 0.8 }),   // 6 props
];
export function draw(t) { const i = Math.min(P.length - 1, Math.round(t)); setInk(1); return wrap(P[i]()); }
P.push(
  () => { const c = K.mkCam([-12, 1.6, -15], [4, 4.5, 6], 1150); return K.setFarm(c, 0, { extra: [] }); },   // 7 farm dawn wide, prints
  () => { const c = K.mkCam([-2, 1.4, -12], [8, 4, 4], 1100); return K.setFarm(c, 0, { night: 1, smoke: 1, extra: [] }) + K.nightGrade([], 0.45); },   // 8 farm night smoke
);
P.push(
  () => { const c = K.mkCam([1.2, 1.5, -2.2], [-0.2, 1.4, 4.5], 1100); return K.setAttic(c, 0, { hollow: 1, extra: [{ pos: [0.6, 0, 1.4], mpp: 0.0022, build: () => K.andreas({ arms: ["down", "lampUp"], back: true, flick: 0 }) }, { pos: [-1.35, 2.18, 6.3], mpp: 0.0009, build: () => K.witness({}) }] }) + K.nightGrade([{ x: 640, y: 720, r: 900, k: 1 }], 0.5); },   // 9 attic
  () => K.bedroom(0, { dust: 1 }) + K.nightGrade([{ x: 260, y: 820, r: 700, k: 0.6 }], 0.42),   // 10 bedroom
  () => K.stube(0, { seats: [{ fig: K.andreas({ arms: ["hold", "hold"], noHat: true }), x: 420 }, { fig: K.wife({ e: { mouth: "line" } }), x: 600 }, { fig: K.viktoria({ arms: ["hold", "hold"] }), x: 790 }, { fig: K.girl({}), x: 950, sx: 0.9 }] }) + K.g2(K.cradle({}), 140, 1700),   // 11 stube
);
