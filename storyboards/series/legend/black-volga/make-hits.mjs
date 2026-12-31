// What time is it?: writes hits.json = the real board times of everything that sounds in the picture, from the scene files' own hits(x). score.py and black-volga-mix.py read it (a hit wins over their guess).
// node storyboards/series/legend/black-volga/make-hits.mjs      run it after every change of a move, then black-volga-mix.py
import { writeFileSync } from "node:fs";
import { kitAt } from "./board.mjs";
const DIR = new URL(".", import.meta.url).pathname, x = kitAt(0), h = {};
for (const s of ["s1", "s2"]) Object.assign(h, (await import(`./${s}.mjs`)).hits(x));
// names of the scene files -> names of the mix (SOUND-PLAN.md)
const f0 = (v) => (Array.isArray(v) ? v[0] : v), M = {
  lay: h.fingerDown, ice: f0(h.ice2), carPass: h.carNear, bell2: h.ledgeSnow, arm: h.armSteps, slip: f0(h.sleeveSlip), push: f0(h.push), stop: h.stop8, sleeveUp: f0(h.sleeveUp),
  tear: f0(h.casements), spoonStops: h.spoonsStop, shadowOpens: h.shadowIn, pushDone: h.cupboardStop, lightsOut: h.carLightsOut, doorPush: h.doorNudge, jump: h.minuteJump,
  slide: [h.cupboardSlides, h.cupboardSlid], door22: h.doorOpens, fingers: h.doorFinger1, wheel: h.wheelRip, ticks23: [h.herTick50, h.herTick55, h.herTick58, h.herTick59],
  feel: h.fingersSink, taps2: [h.glassTap1, h.glassTap2], back: h.fingersBack, layIn: h.watchInTin, fingersDoor: h.frameFinger1, snowball: h.snowballHit, fingerBends: h.fingerBend, boySteps: h.stamps,
  down: h.windowSteps, looks: h.boySleeve,
};
for (const k of ["ice2", "carPass", "armSteps", "sleeveSlip", "chinDown", "herTick50", "herTick55", "herTick58", "herTick59"]) delete h[k];
Object.assign(h, M);
const r = (v) => Array.isArray(v) ? v.map(r) : Math.round(v * 1000) / 1000;
writeFileSync(DIR + "hits.json", JSON.stringify(Object.fromEntries(Object.entries(h).filter(([, v]) => v != null).map(([k, v]) => [k, r(v)])), null, 1));
console.log(Object.keys(h).length, "hits ->", DIR + "hits.json");
