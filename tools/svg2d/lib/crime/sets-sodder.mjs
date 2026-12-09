// Crime set bank: Sodder (Dec 2026, base step 2b). Wraps down3 / bed3 / house3 of crime-sodder.mjs behind one interface.
// Nothing is redrawn: draw() sets the source clock, then calls the source set. Brief: ./BANK-BRIEF.md.
//
//   import { SETS } from "./sets-sodder.mjs";
//   const S = SETS["parlor-hall"], K = mkCam(S.cams.phone.C, S.cams.phone.T, S.cams.phone.f3);
//   svg = S.draw(K, t, { ...S.cams.phone.o, light: { lamp: 0.5 }, actors: [...] });   // -> svg string, 1080x1920 portrait
//
// Ids (cams n):  parlor-hall 6 (the ground floor: hall + Christmas parlor) · bedroom 3 (the girls' upstairs bedroom)
//                · house-yard 5 (the house outside: snow, road, pole, barrel, coal trucks)
// draw(K, t, o): K = mkCam object (oldcel3d). t seconds (flames, smoke, wind). World metres: x right, y up, z forward.
//   o.light  { name: 0..1 }  see each entry's `lights`; a missing name keeps the source default; a native option in o wins.
//   o.actors [{ at: [x,y,z] feet, draw(ctx) -> svg, bias = 0, sort = at }]  ctx = { K, pos, S, k, t }, S = screen px of `at`
//            (1080x1920), k = px per metre at that depth. draw() returns svg in SCREEN px. The Sodder sets have no generic
//            depth-sorted hook, so actors are drawn AFTER the set, far to near (actorsOnTop: true): furniture does not hide them.
//   o.people the source's own cast hook [{ who, pos, ...}] (castIn: depth-sorted INSIDE the set, furniture hides them);
//            passes through. Use it for cast figures (cast(who) in crime-sodder.mjs); use actors for anything else.
//   o.hide   ["toys"] (parlor-hall: the loose toys on the rug). Other names are ignored.
//   every other o key passes through to the source (see each entry's `opts`).
// cams[x].o = the scalar native options the source video used with that view (mode / state ...); spread it into o. The
// source's function-valued options (people, edgeHand, ...) are not copied: they belong to the shot.
import { mkCam, toCam, scrK } from "../oldcel3d.mjs";
import { setInk } from "../oldcel.mjs";
import * as S from "../crime-sodder.mjs";

function wrap(fn, map = {}, hide = {}) {
  return (K, t, o = {}) => {
    const { light = {}, actors = [], hide: h = [], ...native } = o, mapped = {};
    for (const [name, f] of Object.entries(map)) if (light[name] != null) Object.assign(mapped, f(light[name]));
    for (const name of h) if (hide[name]) Object.assign(mapped, hide[name]);
    S.setTime(t);
    let svg = fn(K, t, { ...mapped, ...native });
    setInk(1);
    const list = actors.map((a) => ({ a, z: toCam(K, a.sort || a.at)[2] + (a.bias || 0) })).sort((p, q) => q.z - p.z);   // far to near
    for (const { a } of list) {
      const c = toCam(K, a.at); if (c[2] < 0.3) continue;
      svg += a.draw({ K, pos: a.at, S: scrK(K, c), k: K.f3 / c[2], t });
    }
    return svg;
  };
}
const cam = (C, T, f3, o) => (o ? { C, T, f3, o } : { C, T, f3 });
const mid = (a, b) => (a + b) / 2;
const P = S.CAMS, f = (id) => P[id].from;   // the source's own start camera of each view
const fromCam = (id, o) => cam(f(id).C, f(id).T, f(id).f3, o);
const D = S.DOWN, BD = S.BED, HS = S.HOUSE;

export const SETS = {
  "parlor-hall": {
    from: "Sodder (crime-sodder.mjs down3)",
    what: "1945 house ground floor: stair hall with wall phone and lamp, parlor with Christmas tree, toys, stove, window, curtain",
    draw: wrap(S.down3, { lamp: (v) => ({ lamp: v }), tree: (v) => ({ tree: v }), fire: (v) => ({ flame: 0.5 * v }) }, { toys: { toys: [] } }),
    cams: {
      phone: fromCam("S06", { mode: "night", ring: 1, amt: 0.42 }), "hall-back": fromCam("S06b", { mode: "night" }),
      "tree-low": fromCam("S04", { mode: "eve" }), window: fromCam("S08b", { mode: "night", curtain: 0.9, wind: 0.15 }),
      "hall-lamp": fromCam("S08a", { mode: "night", lamp: 1, lampP: 1.25, amt: 0.5 }),
      "fire-hall": fromCam("S01a", { mode: "fire", flame: 0.6, smoke: 0.95, sparks: 1.5, recv: false, noNewel: true }),
    },
    anchors: { phone: D.phone, hook: S.phoneHook(), lamp: D.lamp, tree: [D.tree[0], 1.0, D.tree[2]], window: [mid(D.win[0], D.win[1]), mid(D.win[2], D.win[3]), D.par.z1], pendant: D.pend, stove: [D.stove[0], 0.6, D.stove[2]], stairFoot: [mid(D.steps.x0, D.steps.x1), 0, D.steps.z0], lock: D.lock, fire: D.fire, frontDoor: [0, 1.0, 0] },
    lights: { lamp: "o.lamp 0..1 (hall lamp by the front door)", tree: "o.tree 0..1 (Christmas tree bulbs)", fire: "o.flame 0..1 x 0.5 (the stair fire; only shows in mode fire)" },
    opts: "native options passed through: mode eve|night|fire, amt (night grade strength), flame, smoke, sparks, ring, curtain, wind, lampP, toys, people [{who,pos,...}], recv, noNewel, truck, hook, tree, give, grade ... (see crime-sodder.mjs down3)",
  },
  bedroom: {
    from: "Sodder (crime-sodder.mjs bed3)",
    what: "girls' upstairs bedroom at night: iron bed under a floral wall, nightstand with alarm clock, window, plank door",
    draw: wrap(S.bed3, { fire: (v) => ({ smoke: v }) }),
    cams: { "bed-high": fromCam("S10"), "bed-low": fromCam("S11b"), "window-side": fromCam("S13") },
    anchors: { bed: [mid(BD.bed[0], BD.bed[1]), 0.62, mid(BD.bed[2], BD.bed[3])], pillow: BD.head, nightstand: BD.stand, window: [BD.x1, mid(BD.win[2], BD.win[3]), mid(BD.win[0], BD.win[1])], fireGlow: [1.32, 0.12, 3.05] },
    lights: { fire: "o.smoke 0..1 (orange fire glow + smoke from the floor; 0 = off, which is the source default)" },
    opts: "native options passed through: smoke 0..1, up 0..1 (Jennie sits up), eyes, e {head expression}, people, grade ... (see bed3)",
  },
  "house-yard": {
    from: "Sodder (crime-sodder.mjs house3)",
    what: "the Sodder house outside in snow: two storeys, porch, pole, rain barrel, road with two coal trucks; calm, fire, ash, day",
    draw: wrap(S.house3, { fire: (v) => ({ burn: v }) }),
    cams: {
      "fire-front": fromCam("S03", { state: "fire", burn: 1 }), "calm-roof": fromCam("S11a", { state: "calm" }), "fire-side": fromCam("S15", { state: "fire", burn: 1 }),
      ash: fromCam("S19", { state: "ash" }), "day-ladder": fromCam("S22", { state: "oct", ladder: true }),
    },
    anchors: { houseFront: [0, 2.7, 0], ridge: [0, HS.ridge, HS.rz], pole: [HS.pole[0], 2, HS.pole[2]], barrel: HS.barrel, truck1: HS.trucks[0], truck2: HS.trucks[1], road: [0, 0, mid(...HS.roadZ)] },
    lights: { fire: "o.burn 0..1 (house fire; only in state fire)" },
    opts: "native options passed through: state calm|fire|ash|oct, burn, ladder, ball, car, carZ, fireTruck, pat, point, talk, people, amt, grade ... (see house3)",
  },
};

// the camera object of a named view (mkCam from the cam entry)
export const camOf = (id, cam) => { const c = SETS[id].cams[cam]; return mkCam(c.C, c.T, c.f3); };
