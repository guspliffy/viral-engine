// Iron Mike Malloy set bank (Dec 2026, base step 2b, builder B): every Malloy set behind ONE interface. Wraps the sources, redraws nothing.
// USAGE
//   import { SETS, camOf } from "./sets-malloy.mjs";
//   const K = camOf("bar", "A7");                              // mkCam object for a named view (same as mkCam(C, T, f3) from the entry)
//   svg = SETS.bar.draw(K, t, { light: { lamps: 1 }, actors: [{ at: [x, 0, z], draw: (ctx) => svgString, bias: 0, sort: at }], hide: ["stools"] });
//   ctx = { K, pos, S (screen px of at), k (px per metre at that depth), scale: k, t }   (the bar adds light + shadow(); street adds nothing more)
//   Every svg is 1080 x 1920 user units, the look is exactly the source's (wrap it in <svg viewBox="0 0 1080 1920"> + DEPTH_DEFS like the board).
// IDS and sets (id: source)           bar: crime-malloy-bar.mjs barSet         rented-room: crime-malloy-room.mjs room
//   back-stair: room.mjs stair (camera in STAIR-LOCAL metres)                street: crime-malloy-out.mjs street
//   park: out.mjs snowPark            car: out.mjs cabInside (rear seat, one view: the source has one camera, C2)
// o.light = { name: 0..1 } from lighttime.mjs L.at(t). A name not listed for a set is ignored; a name left out keeps the source default.
//   bar: lamps 0 -> source light "L" (lamps down, hand lantern lit), 1 -> "N"; day > 0.5 -> "D"; door > 0.5 -> "O" (street door open).
//        A string o.light ("N" "D" "L" "O") passes straight through. cams carry `exposure`; the bar's per-camera lift (A4 A7 A12) is kept
//        because draw() hands the source its own camera object when K matches a source camera (the bar keys its TONE table by identity).
//   rented-room: gas -> o.lift (wall bounce of the one lamp), door -> o.strip (light under the door).   back-stair: gas -> o.lamp (0 below 0.02, else 1).
//   street: lamps -> o.lamps, doorslab -> o.slab (warm slab on the step, source default 0).   park: glow -> o.glow.   car: headlights -> o.beam.
// Actors: bar = the source's depth-sorted o.actors hook (furniture in front hides them); street = its o.extra hook (sorted by depth).
//   rented-room, back-stair, park, car have no actor hook: actors are drawn AFTER the set, far to near (actorsOnTop: true).
// o.hide: the bar and rented-room source names pass through (bar: floor door kettle stools chairs lamp pendant crates stove pipe broom backbar bar table lantern); other sets ignore it.
// Every other o key passes through unchanged (bar: lantern, door, push; room: mike, hand, glass, glassLoose, lean, lever; stair: carry, rod, bucket;
//   street: door, cab, mike, smoke, noLights, drawMikeAt; park: bucket, drawMikeAt, figs; car: mike, drawMikeAt, drawMirrorEyes).
import { mkCam, toCam, proj, vadd } from "../oldcel3d.mjs";
import * as BAR from "../crime-malloy-bar.mjs";
import { CAM_INFO } from "../crime-malloy-barcams.mjs";
import * as ROOM from "../crime-malloy-room.mjs";
import * as OUT from "../crime-malloy-out.mjs";

const r4 = (v) => Math.round(v * 1e4) / 1e4, rv = (a) => a.map(r4);
const fromK = (K) => ({ C: rv(K.C), T: rv(vadd(K.C, K.f, 10)), f3: K.f3 });   // an aim camera -> {C, T, f3}: same forward vector
const barCam = (id, exposure) => { const k = BAR.BARCAM[id]; if (k) return { ...fromK(k), exposure }; const i = CAM_INFO[id]; return { C: i.C, T: i.T, f3: i.f3, exposure }; };
const mp = (p) => [p[2] - 3.0, p[1], -(p[0] + 3.4)];   // bar room -> stair frame, same as room.mjs mapCam
const stairOf = (name) => { const c = ROOM.CAMS[name]; return { C: mp(c.C), T: mp(c.T), f3: c.f3 }; };
const only = (o, drop) => { const r = { ...o }; for (const k of drop) delete r[k]; return r; };
const lv = (o) => (o.light && typeof o.light === "object" ? o.light : {});
const has = (l, k) => l[k] !== undefined;
const onTop = (K, o, svg) => {   // actors after the set, far to near
  const list = (o.actors || []).map((a) => ({ a, S: proj(K, a.at) })).filter((x) => x.S);
  list.sort((p, q) => (toCam(K, q.a.sort || q.a.at)[2] + (q.a.bias || 0)) - (toCam(K, p.a.sort || p.a.at)[2] + (p.a.bias || 0)));
  return svg + list.map(({ a, S }) => a.draw({ K, pos: a.at, S, k: K.f3 / toCam(K, a.at)[2], scale: K.f3 / toCam(K, a.at)[2], t: o.__t })).join("");
};
const findCam = (set, K) => { for (const [id, c] of Object.entries(SETS[set].cams)) if (c.f3 === K.f3 && c.C.every((v, i) => Math.abs(v - K.C[i]) < 1e-3)) return id; return null; };

export const SETS = {
  bar: {
    from: "Malloy speakeasy (crime-malloy-bar.mjs barSet; cams BARCAM + crime-malloy-barcams.mjs)",
    what: "speakeasy at night: long bar + back bar, five stools, table and chairs, stove, crates, pendant lamp, street door",
    draw(K, t, o = {}) {
      const id = findCam("bar", K), src = id && BAR.BARCAM[id] ? BAR.BARCAM[id] : K, l = lv(o);
      const state = typeof o.light === "string" ? o.light : l.day > 0.5 ? "D" : l.door > 0.5 ? "O" : has(l, "lamps") && l.lamps < 0.02 ? "L" : "N";
      const ex = o.exposure ?? (id && !BAR.BARCAM[id] ? SETS.bar.cams[id].exposure : undefined);
      return BAR.barSet(src, t, { ...o, light: state, ...(ex !== undefined ? { exposure: ex } : {}) });
    },
    cams: {
      A1: barCam("A1", 1.06), A2: barCam("A2", 1.04), A4: barCam("A4", 1.35), A7: barCam("A7", 1.5), A12: barCam("A12", 1.8),
      A11s20: barCam("A11s20", 1),   // exposure 1 / lift 0: the source has no TONE entry for the part-2 cameras
    },
    anchors: {
      door: [2.65, 0, 7.4], bar: [0.3, 1.03, 1.45], backbar: [0.3, 0.95, 0.22], table: [-0.3, 0.76, 4.5], stove: [-2.6, 0, 5.8],
      stool1: [-1.3, 0.76, 2.15], stool2: [-0.4, 0.76, 2.15], stool3: [0.5, 0.76, 2.15], stool4: [1.35, 0.76, 2.15], stool5: [2.2, 0.76, 2.15],
      pendant: [-0.3, 2.05, 4.5], barLamp: [1.6, 2.16, 1.5], lantern: [-1.75, 0.95, 0.25], crates: [-1.0, 0.65, 7.1], broom: [3.2, 0, 7.2], scuttle: [-2.6, 0, 6.5],
    },
    lights: { lamps: "o.lamps 0..1 -> source light N (1) or L (0: hand lantern, lamps down)", day: "> 0.5 -> light D", door: "> 0.5 -> light O (street door open)" },
    opts: "native options passed through: lantern, door, push, hide, exposure, actors (depth-sorted), light string N D L O",
  },
  "rented-room": {
    from: "Malloy (crime-malloy-room.mjs room, cams CAMS.E0..E5)",
    what: "Murphy's rented room, gas lamp: iron bed with Mike asleep, washbasin, tap, door with light strip, jacket on the wall",
    actorsOnTop: true,
    draw(K, t, o = {}) {
      ROOM.resetIds(); const l = lv(o);
      return onTop(K, { ...o, __t: t }, ROOM.room(K, t, { ...o, ...(has(l, "gas") ? { lift: l.gas } : {}), ...(has(l, "door") ? { strip: l.door } : {}) }));
    },
    cams: Object.fromEntries(["E0", "E1", "E2", "E3", "E4", "E5"].map((id) => [id, { C: ROOM.CAMS[id].C, T: ROOM.CAMS[id].T, f3: ROOM.CAMS[id].f3 }])),
    anchors: { door: [1.5, 1.0, 0.6], bed: [-0.95, 0.58, 2.4], lamp: [0.9, 1.8, 3.43], tap: [1.4, 0.95, 2.6], washbasin: [1.2, 0, 3.3], glass: [-0.3, 0.3, 2.12], hand: [-0.5, 0.5, 2.3], jacket: [1.499, 1.75, 1.45] },
    lights: { gas: "o.lift 0..1 (wall bounce of the one lamp)", door: "o.strip 0..1 (light strip under the door)" },
    opts: "native options passed through: mike, hand, glass, glassLoose, lean, lever, hide",
  },
  "back-stair": {
    from: "Malloy (crime-malloy-room.mjs stair, STAIR-LOCAL metres; cams B0, S55 lift, A9 + A2L through mapCam)",
    what: "narrow back stair, 13 steps up to a landing with a mop bucket, gas lamp on the left wall, carpet runner",
    actorsOnTop: true,
    draw(K, t, o = {}) {
      ROOM.resetIds(); const l = lv(o);
      return onTop(K, { ...o, __t: t }, ROOM.stair(K, t, { ...o, ...(has(l, "gas") ? { lamp: l.gas < 0.02 ? 0 : 1 } : {}) }));
    },
    cams: {
      B0: { C: ROOM.CAMS.B0.C, T: ROOM.CAMS.B0.T, f3: ROOM.CAMS.B0.f3 },
      B0lift: { C: [0.15, 1.9, -1.1], T: [0, 2.7, 1.8], f3: 900 },   // S55 start of the lifted eye (malloy-p3b-2.mjs liftCam frac 0, climb 0)
      A9: stairOf("A9"), A2L: stairOf("A2L"),   // bar cameras seen through the doorway, raw (the board clips to doorwayQuad)
    },
    anchors: { doorway: [0, 0, 0], lamp: [-0.43, 2.2, 1.6], rod: [0.1, 0.65, 0.68], landing: [0, 2.73, 4.0], mopBucket: [0.12, 2.73, 3.55] },
    lights: { gas: "o.lamp 0 (below 0.02) or 1 (gas lamp + its pools)" },
    opts: "native options passed through: carry (S55 flicker 0..1), rod, bucket",
  },
  street: {
    from: "Malloy (crime-malloy-out.mjs street, cams CAM.C0 C1 C3 C4 C5)",
    what: "snowy Bronx street at night: store front with door and awning, two goose-neck lamps, bare tree, barrel, parked cab",
    draw(K, t, o = {}) {
      const l = lv(o), extra = (o.actors || []).map((a) => { const S = proj(K, a.at); if (!S) return null; const k = K.f3 / toCam(K, a.at)[2];
        return { at: vadd(a.sort || a.at, K.f, a.bias || 0), svg: a.draw({ K, pos: a.at, S, k, scale: k, t }) }; }).filter(Boolean);
      return OUT.street(K, t, { ...only(o, ["actors", "light"]), ...(has(l, "lamps") ? { lamps: l.lamps } : {}), ...(has(l, "doorslab") ? { slab: l.doorslab } : {}), extra: [...(o.extra || []), ...extra] });
    },
    cams: Object.fromEntries(["C0", "C1", "C3", "C4", "C5"].map((id) => [id, fromK(OUT.CAM[id])])),
    anchors: { storeDoor: [-5.2, 1.0, 9.05], storeWindow: [-5.2, 1.6, 6.2], lamp1: OUT.LAMP1, lamp2: OUT.LAMP2, tree: OUT.TREEC, cab: [-2.2, 0, 11.0], barrel: [-3.65, 0, 10.9] },
    lights: { lamps: "o.lamps 0..1 (lamp heads, pools, cones)", doorslab: "o.slab 0..1 (warm door slab on the step; source default 0)" },
    opts: "native options passed through: door, cab, mike, smoke, noLights, drip, drawMikeAt, extra (depth-sorted)",
  },
  park: {
    from: "Malloy (crime-malloy-out.mjs snowPark, cams CAM.D0..D4)",
    what: "snow park at night: bare trees, bench, park lamp, snow banks, tipped bucket with ice, Mike's drift (flat placeholder)",
    actorsOnTop: true,
    draw(K, t, o = {}) { const l = lv(o); return onTop(K, { ...o, __t: t }, OUT.snowPark(K, t, { ...only(o, ["actors", "light"]), ...(has(l, "glow") ? { glow: l.glow } : {}) })); },
    cams: Object.fromEntries(["D0", "D1", "D2", "D3", "D4"].map((id) => [id, fromK(OUT.CAM[id])])),
    anchors: { bigTree: [-3.4, 0, 4.5], bench: [-2.6, 0, 9], parkLamp: OUT.PARKLAMP, bucket: [1.1, 0, 3.0], ice: [1.6, 0, 2.5], mikeHead: [-1.1, 0.35, 2.6], boots: [0.7, 0.2, 0.9], hat: [-1.4, 0, 0.8] },
    lights: { glow: "o.glow 0..1 (park lamp glow, source default 1)" },
    opts: "native options passed through: bucket { tip, ice }, drawMikeAt, drawBowlerGround, figs",
  },
  car: {
    from: "Malloy (crime-malloy-out.mjs cabInside, cam CAM.C2; ONE view: the source has one camera)",
    what: "rear seat of the cab at night: windscreen onto the street, dash, A pillars, rear-view mirror with eyes",
    actorsOnTop: true,
    draw(K, t, o = {}) { const l = lv(o); return onTop(K, { ...o, __t: t }, OUT.cabInside(K, t, { ...only(o, ["actors", "light"]), ...(has(l, "headlights") ? { beam: l.headlights } : {}) })); },
    cams: { C2: fromK(OUT.CAM.C2) },
    anchors: { windscreen: [-2.2, 1.4, 14.3], mirror: [-2.12, 1.66, 13.95], dash: [-2.2, 0.9, 13.0], streetMike: [0.4, 0, 33.5], lamp1: OUT.LAMP1, lamp2: OUT.LAMP2 },
    lights: { headlights: "o.beam 0..1 (cab headlights land on Mike, source default off)" },
    opts: "native options passed through: mike, drawMikeAt, drawMirrorEyes",
  },
};

export const camOf = (set, id) => { const c = SETS[set].cams[id]; if (!c) throw new Error(`sets-malloy: ${set} has no cam ${id}`); return mkCam(c.C, c.T, c.f3); };
