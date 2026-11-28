// Design sheet for lib/legend-korea.mjs (KOR): "The Tiger at the Door". One still per second; t = 0 is FRAME 0 (F1).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/korea-sheet.mjs /tmp/korea.mp4 --stills 0,1,2,...,19 --dir <dir>
// 0 frame 0 (tiger from behind, knocking) · 1 the head turns · 2 dawn: mother points, kids inside · 3 dusk hills, wide ·
// 4 tiger face close, paw out · 5 a cake handed over · 6 empty basket + scarf · 7 pulling on the jacket, against the moon ·
// 8 kids by the lamp · 9 shadow on the paper door · 10 the finger and the hole · 11 hairy paw through the hole ·
// 12 floured paw · 13 back door, kids run to the well tree · 14 well water · 15 tiger climbs the trunk · 16 top branch ·
// 17 the rope · 18 sun + moon · 19 rotten rope, red sorghum · 20 modern door · 21 paw through the mail slot
import * as L from "../lib/legend.mjs";
import * as KOR from "../lib/legend-korea.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 22;
export const SHOTS = ["frame 0", "head turns", "dawn: the rule", "dusk hills", "tiger face", "one rice cake", "empty basket", "her clothes", "by the lamp", "shadow on the door", "the hole", "hairy paw", "floured paw", "run", "well water", "it climbs", "top branch", "the rope", "sun + moon", "rotten rope", "today", "mail slot"];
const HO = KOR.HOUSE, HI = KOR.HILLS, WE = KOR.WELL;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${KOR.defs()}${inner}${KOR.grade()}${KOR.vignette()}</svg>`;

export function draw(t) {
  L.resetIds(); KOR.resetIds();
  const k = Math.floor(t + 1e-6), u = t - k; let body = "";
  if (k === 0) {            // FRAME 0 (F1): slow push on the back of "mother" at the paper door
    KOR.mood("night"); const c = { ...HO.cam.outsideBack, z: HO.cam.outsideBack.z + u * 0.12 }, s = KOR.house(c, t, {});
    body = s.back + KOR.tiger(c, { ...HO.stand, back: 1, dress: 1, knock: 1, tail: 1, rim: 1, warm: 0.25 }, t).svg + s.front;
  } else if (k === 1) {     // the head turns: whiskers, one yellow eye under the scarf
    KOR.mood("night"); const c = HO.cam.outsideClose, s = KOR.house(c, t, {});
    body = s.back + KOR.tiger(c, { ...HO.stand, back: 1, dress: 1, knock: 0.6, tail: 1, turn: 1, grin: 0.4, rim: 1, warm: 0.3, glint: 1 }, t).svg + s.front;
  } else if (k === 2) {     // dawn: the real mother at the open door, the rule
    KOR.mood("dawn"); const c = { x: 0.1, y: 1.15, z: 2.9, h0: 1100 }, kids = { inside: true, x: c.x, y: c.y, z: c.z, h0: c.h0 };
    const inner = KOR.boy(c, { X: 0.18, Y: HO.base, Z: 7.5, dir: -1, nod: 4 }, t).svg + KOR.sister(c, { X: 0.5, Y: HO.base, Z: 7.6, dir: -1, hold: 1, worry: 0.5 }, t).svg;
    const s = KOR.house(c, t, { open: 1, glow: 0.35, inside: inner });
    body = s.back + KOR.mother(c, { X: -0.75, Z: 5.9, dir: 1, point: 1, talk: 0.5, hip: 1, cakes: 0, scarf: 1 }, t).svg + s.front;
  } else if (k === 3) {     // dusk: she is small on the ridge path, a striped shape steps out ahead
    KOR.mood("dusk"); const c = HI.cam.wide, s = KOR.hills(c, t, {});
    body = s.back + KOR.mother(c, { ...HI.mother, dir: 1, basket: 1, cakes: 5, walk: 0.2, scarf: 1 }, t).svg + KOR.tiger(c, { ...HI.tiger, pose: "stand4", dir: -1, walk: 0.1 }, t).svg + s.front;
  } else if (k === 4) {     // the tiger's face, close: big, polite, hungry; a paw held out
    KOR.mood("dusk"); const c = HI.cam.face, s = KOR.hills(c, t, { hill: 1, sun: false });
    body = s.back + KOR.tiger(c, { ...HI.tiger, pose: "stand4", dir: 1, turn: 1, grin: 1, reach: 0.9, glint: 0.6 }, t).svg + s.front;
  } else if (k === 5) {     // one rice cake for the next hill
    KOR.mood(1.5); const c = HI.cam.two, s = KOR.hills(c, t, { hill: 1 });
    body = s.back + KOR.mother(c, { X: -0.75, Z: 7, dir: 1, basket: 1, cakes: 2, give: 1, worry: 1, scarf: 1 }, t).svg + KOR.tiger(c, { X: 0.95, Z: 7, pose: "stand4", dir: -1, grin: 1, reach: 0.7 }, t).svg + s.front;
  } else if (k === 6) {     // the empty basket and her scarf
    KOR.mood("night"); const c = HI.cam.ground, s = KOR.hills(c, t, { hill: 2, moon: [760, 300, 110], lights: 1 });
    body = s.back + KOR.basketProp(c, { ...HI.basket }) + s.front;
  } else if (k === 7) {     // pulling on her jacket, a silhouette against the moon
    KOR.mood("night"); const c = HI.cam.moon, s = KOR.hills(c, t, { hill: 3, moon: [540, 800, 350] });
    body = s.back + KOR.sil(KOR.tiger(c, { X: 0.3, Z: 7, pose: "upright", back: 0, dress: 0.7, turn: 0, tail: 1, dir: 1, ears: 1 }, t).svg) + s.front;
  } else if (k === 8) {     // inside: the boy and his sister by the lamp, looking at the door
    KOR.mood("inside"); const c = HO.cam.insideRoom, s = KOR.house(c, t, { flicker: 1 });
    body = s.back + KOR.sister(c, { ...HO.in.sister, dir: 1, sit: 1, worry: 0.6 }, t).svg + KOR.boy(c, { ...HO.in.boy, dir: 1, sit: 1, look: 0.4 }, t).svg + s.front;
  } else if (k === 9) {     // the paper door from inside: a woman with a bun, knocking
    KOR.mood("inside"); const c = HO.cam.insideDoor, s = KOR.house(c, t, { shadow: { kind: "woman", x: 0, knock: 1 } });
    body = s.back + s.front;
  } else if (k === 10) {    // he pokes a hole in the paper
    KOR.mood("inside"); const c = HO.cam.insideDoor, s = KOR.house(c, t, { shadow: { kind: "woman", x: 0.1, knock: 0 }, hole: 0.6 });
    body = s.back + KOR.boy(c, { ...HO.in.atDoor, dir: 1, poke: 1, sus: 1, reachTo: s.hole }, t).svg + s.front;
  } else if (k === 11) {    // through the hole: hairy, striped, clawed
    KOR.mood("inside"); const c = HO.cam.insideHole, s = KOR.house(c, t, { hole: 1, tear: 1, shadow: { kind: "tiger", x: 0.25, knock: 0 } });
    body = s.back + KOR.paw(s.hole.x, s.hole.y + s.hole.r * 0.25, s.hole.r / 15, { rot: -8, claws: 1, spread: 0.8 }) + s.front;
  } else if (k === 12) {    // the same paw, white with rice flour
    KOR.mood("inside"); const c = HO.cam.insideHole, s = KOR.house(c, t, { hole: 1, tear: 1, shadow: { kind: "woman", x: 0.25, knock: 0 } });
    body = s.back + KOR.paw(s.hole.x, s.hole.y + s.hole.r * 0.25, s.hole.r / 15, { rot: 6, flour: 1, claws: 0, spread: 0.2, t: 0.6 }) + s.front;
  } else if (k === 13) {    // the back door bursts open; they run for the tree by the well
    KOR.mood("night"); const c = WE.cam.wide, s = KOR.well(c, t, { door: 1 });
    body = s.back + KOR.sister(c, { X: -1.6, Z: 9.6, dir: 1, run: 0.7, shock: 1 }, t).svg + KOR.boy(c, { X: -0.7, Z: 9.0, dir: 1, run: 0.2, shock: 0.6 }, t).svg + s.front;
  } else if (k === 14) {    // the well water: the children up in the tree, then its face
    KOR.mood("night"); body = KOR.well(WE.cam.down, t, { reflect: ["moon", "branch", { kind: "kids" }, { kind: "tiger", a: 1 }] }).back;
  } else if (k === 15) {    // it climbs, claws in the bark, still in the torn dress
    KOR.mood("night"); const c = WE.cam.trunk, s = KOR.well(c, t, {});
    body = s.back + KOR.tiger(c, { ...WE.climb, pose: "climb", dress: 1, torn: 1, turn: 1, grin: 1, glint: 1, tail: 1 }, t).svg + s.front;
  } else if (k === 16) {    // the top branch: he shouts at the sky
    KOR.mood("night"); const c = WE.cam.top, s = KOR.well(c, t, { moon: [800, 420, 170] });
    body = s.back + KOR.boy(c, { ...WE.branch[0], dir: 1, sit: 2, shout: 1 }, t).svg + KOR.sister(c, { ...WE.branch[1], dir: 1, sit: 2, shock: 0.6, hold: 1 }, t).svg + s.front;
  } else if (k === 17) {    // a strong rope out of the clouds
    KOR.mood(2.4); const c = KOR.SKY.cam.rope, s = KOR.sky(c, t, { rope: 1, to: 6.6 });
    body = s.back + KOR.sister(c, { X: 0.04, Y: 8.6, Z: 7.6, dir: 1, climb: 1 }, t).svg + KOR.boy(c, { X: 0.04, Y: 7.3, Z: 7.6, dir: 1, climb: 1 }, t).svg + s.front;
  } else if (k === 18) {    // a sun and a moon, side by side
    KOR.mood("sky"); const c = KOR.SKY.cam.wide, s = KOR.sky(c, t, { sunmoon: 1 }); body = s.back + s.front;
  } else if (k === 19) {    // its rope was rotten; the sorghum is red to this day
    KOR.mood("night"); const c = KOR.SORGHUM.cam.wide, s = KOR.sorghum(c, t, { red: 0.75, hit: 0.6, moon: [230, 240, 100] });
    body = s.back + KOR.rope(600, -40, 590, 1010, 4.4, { rotten: 1, snap: 0.55, at: 0.42, t }) + KOR.tiger(c, { X: 0.25, Y: 3.2, Z: 6, pose: "fall", dress: 1, torn: 1, turn: 1, talk: 1, rot: 150, tail: 1 }, t).svg + s.front;
  } else if (k === 20) {    // today: the narrator's own door
    KOR.mood("modern"); const c = KOR.HALL.cam.wide, s = KOR.hallway(c, t, { feet: 1, phone: 1 }); body = s.back + s.front;
  } else {                  // the flap lifts; a striped hand slides through
    KOR.mood("modern"); const c = KOR.HALL.cam.slot, s = KOR.hallway(c, t, { slot: 1, feet: 1 });
    body = s.back + KOR.paw(s.slot.x, s.slot.y, s.slot.k * 1.15, { rot: 172, root: 1, arm: 13, claws: 1, spread: 0.7 }) + s.front;
  }
  return frame(body);
}
