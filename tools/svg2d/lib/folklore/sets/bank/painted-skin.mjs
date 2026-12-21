// Set bank: THE PAINTED SKIN (China, Qing tale by Pu Songling) = the scholar's study + courtyard, the lantern market lane, the bedroom. Give-back 11 Dec 2026.
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-pskin-{world,study,lane,bedroom,look}.mjs) and wraps them. One 3D plan per set, the camera of legend-pskin-world.mjs.
// ============================== USAGE ==============================
//   import { SETS } from "./painted-skin.mjs";      const S = SETS.find((s) => s.id === "pskin-bedroom");
//   svg body (no <svg> root, 1080 x 1920, includes PK.defs()):  S.draw("s3-door-paper", t = 0, o = { threat })
//   Entry: { id, video: "painted-skin", what, country: "China", tags, look (= legend-pskin-look.mjs), views: { <PW view name>: { what, people: [[x, y, k]] } }, draw(view, t, o) }.
//   people = feet (screen px) + stock head height k (px, 25.5 cm x px per cm there) of the STANDING spots of PW.PLAN.S1/S2/S3.SPOTS that land in that view's frame (lying / hanging spots left out).
//   draw(view, t = 0, o = {}):
//     t         seconds INSIDE the view's first shot (flames, lantern sway read the video's light timeline at PW.SHOT_T[shot] + t).
//     o.threat  PK.mood value (default the video's SHOT_TH of that shot).  o.dawn  0..1 (default PK.shotDawn(shot)).  o.seed  grain seed (default 3).
//     study  views: o.candle 0..1 (default the video's candle1 level), o.wide (courtyard view default true), o.faces; any other key goes to legend-pskin-study.mjs layers().
//     lane   views: o.lantern, o.moon, o.stall "open" | "packed", o.heap, o.frontZ (legend-pskin-lane.mjs header).
//     bedroom views: o.lamp (default the video's lamp level), o.candle (default candle3), o.door 0..1 (default 1 on s3-door-out, else 0), o.whisk { torn, swing }, o.lampFallen, o.doorShadow,
//                    o.screenShadow, o.mirror, o.quiltFront (legend-pskin-bedroom.mjs header).
//   Output order: PK.defs(), the set's back .. light layers, PK.grade(), PK.vignette(), PK.grain(seed). No people: to put people BETWEEN layers, call the video lib's parts directly
//   (SD.layers + SD.compose slots, PL.laneParts, PB.bedroom -> { back, mid, front, light }); this wrapper is for picking and staging.
// VIEWS: study + courtyard s1-hole s1-hole-end s1-inside-med s1-close s1-from-inside s1-face-big s1-courtyard-wide | market lane s2-lane-track s2-stall s2-taoist-close s2-whisk s2-heap-dawn s2-heap-med
//        s2-madman-close s2-chen-close s2-temple | bedroom every s3-* view of PW.VIEWS.
import * as PK from "../../../legend-pskin-look.mjs";
import * as PW from "../../../legend-pskin-world.mjs";
import * as SD from "../../../legend-pskin-study.mjs";
import * as PL from "../../../legend-pskin-lane.mjs";
import * as PB from "../../../legend-pskin-bedroom.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
const STAND = { S1: ["wangOut", "demonStand"], S2: ["taoist", "wang8", "chen22", "madman", "crowd", "templeStep"], S3: ["girlDoor", "oldWoman", "taoist", "demonAtBed", "chenDresser"] };
const FLOOR = { S1: (y) => (y < 0 ? 15 : 0), S2: () => 0, S3: () => 0 };
const viewsOf = (set) => Object.keys(PW.VIEWS).filter((k) => PW.VIEWS[k].set === set);

// standing spots of the set -> [x, y, k] in the view's frame (feet may sit below the frame in a close view; a head must be on screen)
function people(name) {
  const v = PW.VIEWS[name], cam = PW.camera(v), S = PW.PLAN[v.set].SPOTS, out = [];
  for (const key of STAND[v.set]) {
    const list = Array.isArray(S[key]?.[0]) ? S[key] : [S[key]];
    for (const p of list) {
      if (!p) continue;
      const h = FLOOR[v.set](p[1]), q = cam.project([p[0], p[1], h]), hd = cam.project([p[0], p[1], h + 160]);
      if (q.z <= 5 || hd.z <= 5) continue;
      if (q.x > -60 && q.x < 1140 && hd.y > 0 && hd.y < 1920 && q.s * 25.5 < 600) out.push([r1(q.x), r1(q.y), r1(q.s * 25.5)]);
    }
  }
  return out;
}

const shotOf = (name) => PW.VIEWS[name].shots[0];
const prep = (name, t, o) => {
  const shot = shotOf(name), th = o.threat ?? PK.SHOT_TH[shot], dawn = o.dawn ?? PK.shotDawn(shot), tt = PW.SHOT_T[shot] + t;
  PK.resetIds(); PK.mood(th, dawn);
  return { shot, th, dawn, tt };
};
const tail = (seed) => PK.grade() + PK.vignette() + PK.grain(seed);

const draw = {
  study(name, t, o) {
    const { tt } = prep(name, t, o), { threat, dawn, seed, ...rest } = o;
    const opt = { candle: PW.LIGHT.level("candle1", tt), t, ...(name === "s1-courtyard-wide" ? { wide: true } : {}), ...rest };
    return SD.compose(SD.layers(name, t, opt), {}) + tail(seed ?? 3);
  },
  lane(name, t, o) {
    const { dawn } = prep(name, t, o), { threat, seed, dawn: _d, ...rest } = o;
    return PL.lane(name, t, { dawn, grain: seed ?? 3, ...rest });
  },
  bedroom(name, t, o) {
    const { tt, dawn } = prep(name, t, o), { threat, seed, dawn: _d, ...rest } = o;
    const L = PW.LIGHT, lamp = L.level("lamp", tt);
    const S = PB.bedroom(name, t, { lamp: lamp <= 0.02 ? 0 : PW.lampLevel(lamp, t), candle: L.level("candle3", tt), door: name === "s3-door-out" ? 1 : 0, dawn, ...rest });
    return PK.defs() + S.back + S.mid + S.front + S.light + tail(seed ?? 3);
  },
};

function entry(id, kind, set, what, tags) {
  const names = viewsOf(set);
  return {
    id, video: "painted-skin", what, country: "China", tags, look: PK,
    views: Object.fromEntries(names.map((n) => [n, { what: `${PW.VIEWS[n].note}; shot ${PW.VIEWS[n].shots.join(", ")}; th ${PK.SHOT_TH[shotOf(n)]}`, people: people(n) }])),
    draw(view, t = 0, o = {}) {
      if (!names.includes(view)) throw new Error(`${id}: no view "${view}" (have: ${names.join(", ")})`);
      return draw[kind](view, t, o ?? {});
    },
  };
}

export const SETS = [
  entry("pskin-study", "study", "S1", "a Chinese scholar's study at night seen from its courtyard: dark wood posts, an ice-crack paper lattice window with a ragged torn hole the size of a face, a low table with candle, ink dishes and brush rest, shelf, scroll jar, painted hanging scroll; outside a plaster wall with a moon gate, jars, a plum tree, roof eaves and a lantern. The hole works both ways (outside looking in, inside looking out).",
    ["interior", "exterior", "night", "study", "courtyard", "window", "hole", "candle", "china", "qing", "scholar", "horror"]),
  entry("pskin-market-lane", "lane", "S2", "a Chinese lantern market at night: a square before a temple door and a long lane of shuttered shop bays under strings of red-gold paper lanterns with warm floor pools; a Taoist's stall (cloth, charms, bells, lamp), a rubbish heap with baskets and broken jars, an incense burner. Also grey-before-dawn: lanterns out, slate sky, mist.",
    ["exterior", "night", "dawn", "market", "lane", "street", "lantern", "temple", "stall", "china", "qing", "horror"]),
  entry("pskin-bedroom", "bedroom", "S3", "a Chinese bedroom at night: canopy bed with crimson curtains, scalloped quilt and bolsters, a three-panel paper screen, a paper sliding door in the east wall glowing with moonlight (shadows fall on it; a hook outside for a charm), an oil lamp on a stand, a dressing table with a round bronze mirror and candle, south window, rug, shelf of blue-white jars. Warm by lamplight, cold when the lamp is out; grey-rose at dawn.",
    ["interior", "night", "dawn", "bedroom", "bed", "door", "paper", "shadow", "mirror", "lamp", "china", "qing", "horror"]),
];
