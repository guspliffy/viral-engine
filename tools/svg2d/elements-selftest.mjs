// Self-test of the moving elements (lib/folklore/elements/): node tools/svg2d/elements-selftest.mjs
// Every piece: clean numbers, the same picture for the same second in any order, another seed = another picture, it moves,
// it stands still in a stop, it changes with power, and a changing wind never makes a flake jump.
import { resetIds } from "./lib/folklore/stock/stock.mjs";
import { rain, splashes, drips, rainGlass, snow, fog } from "./lib/folklore/elements/weather.mjs";
import { sea, nearWater, shore, rings, splash } from "./lib/folklore/elements/water.mjs";
import { flame, candle, fire, fireplace } from "./lib/folklore/elements/fire.mjs";
import { travel, at } from "./lib/folklore/elements/core.mjs";

let bad = 0; const ok = (name, good, more = "") => { if (!good) bad++; console.log(`${good ? "ok  " : "FAIL"} ${name}${more ? "  " + more : ""}`); };
const g = [1330, 1900], all = (q) => (typeof q === "string" ? q : q.svg + (q.glow ?? ""));
const PIECES = {
  rain: (t, o) => rain(t, { ground: g, ...o }), splashes: (t, o) => splashes(t, { ground: g, ...o }), drips: (t, o) => drips(t, { from: [[300, 400], [700, 420]], ...o }),
  rainGlass: (t, o) => rainGlass(t, { rect: [200, 200, 880, 1200], outside: true, ...o }), snow: (t, o) => snow(t, { ground: g, ...o }), fog,
  sea: (t, o) => sea(t, { moon: 500, ...o }), nearWater: (t, o) => nearWater(t, { body: [[540, 120]], ...o }), shore,
  flame, "candle dish": (t, o) => candle(t, o), "candle stub": (t, o) => candle(t, { kind: "stub", ...o }), "candle tall": (t, o) => candle(t, { kind: "tall", burn: 0.5, ...o }), fire,
  "fireplace stone": (t, o) => fireplace(t, o), "fireplace brick": (t, o) => fireplace(t, { kind: "brick", ...o }), "fireplace plaster": (t, o) => fireplace(t, { kind: "plaster", ...o }),
};
const pic = (f, t, o = {}) => { resetIds(); return all(f(t, o)); };
const broken = (s) => /NaN|undefined|Infinity|\[object/.test(s);
for (const [n, f] of Object.entries(PIECES)) {
  const T = [0, 0.033, 1.7, 9.4, 61.2], first = T.map((t) => pic(f, t)), again = [...T].reverse().map((t) => pic(f, t)).reverse();
  ok(`${n}: clean numbers at every power and wind`, ![0, 0.05, 0.3, 0.7, 1].some((power) => [-1, 0, 1].some((wind) => T.some((t) => broken(pic(f, t, { power, wind }))))));
  ok(`${n}: the same second gives the same picture`, first.every((s, i) => s === again[i]));
  ok(`${n}: moves from frame to frame`, pic(f, 5, { power: 0.8 }) !== pic(f, 5 + 1 / 30, { power: 0.8 }));
  ok(`${n}: another seed, another picture`, pic(f, 5, { power: 0.8, seed: 1 }) !== pic(f, 5, { power: 0.8, seed: 2 }));
  ok(`${n}: power changes it`, pic(f, 5, { power: 0.2 }) !== pic(f, 5, { power: 0.9 }));
  const st = { power: 0.8, wind: 0.3, stops: [[2, 6]] }; ok(`${n}: goes on after a stop`, pic(f, 6.8, st) !== pic(f, 7, st));
}
// in a stop the piece hangs in the air. Fire keeps a tiny shiver on its light, so only the weather and the water must be byte for byte the same.
for (const n of ["rain", "splashes", "drips", "rainGlass", "snow", "fog", "sea", "nearWater", "shore"]) { const o = { power: 0.8, wind: 0.3, stops: [[2, 6]] }; ok(`${n}: stands still in a stop`, pic(PIECES[n], 4, o) === pic(PIECES[n], 4.6, o)); }
for (const n of ["rain", "splashes", "snow", "fog"]) ok(`${n}: power 0 draws nothing that shows`, pic(PIECES[n], 5, { power: 0 }).replace(/<g[^>]*>|<\/g>/g, "").length < 40);
for (const [n, f] of [["flame", flame], ["candle", candle], ["fire", fire], ["fireplace", fireplace]]) ok(`${n}: dead at power 0, more light with more power`, f(3, { power: 0 }).light.k < 0.02 && f(3, { power: 1 }).light.k > f(3, { power: 0.15 }).light.k);
{ const w = [[0, 0], [1, 1], [2, -1], [3, 0.4]]; let worst = 0; for (let t = 0; t < 4; t += 1 / 30) worst = Math.max(worst, Math.abs(travel(w, t + 1 / 30) - travel(w, t))); ok("a changing wind never makes anything jump", worst < 0.04, `${worst.toFixed(3)} a frame`); }
ok("keys: held before the first and after the last, eased between", at([[1, 0], [2, 1]], 0) === 0 && at([[1, 0], [2, 1]], 9) === 1 && at([[1, 0], [2, 1]], 1.5) === 0.5);
{ const s = sea(3, { horizon: 760, moon: 500 }); ok("sea: gives a waterline to stand in", Number.isFinite(s.wl(540))); }
ok("rings and splash: clean numbers", !broken(pic((t) => rings(t, [{ x: 500, y: 900, t0: 0 }]), 0.6)) && !broken([0, 0.1, 0.5, 1.4].map((t) => pic((q) => splash(q, { t0: 0 }), t)).join("")));
console.log(bad ? `${bad} FAILED` : "all fine"); process.exit(bad ? 1 : 0);
