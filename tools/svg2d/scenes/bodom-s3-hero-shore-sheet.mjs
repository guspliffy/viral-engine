// Lake Bodom HK restyle, B5 hero pass (shore half): the compositions of hero shots 11, 12, 21 with real HK teens (drawTeen).
// Shot 11 (NIGHT tent, door end), 12 (DAWN across the lake: the tiny tent + the glint), 21 (MORNING, flat tent, the boy lying on it).
// ONE still = shot index * 100 + the shot's local second. Index 0-5: 11@0.3, 11@2.0, 12@0.2, 12@1.5, 21@1.0, 21@2.4.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-hero-shore-sheet.mjs out/bodom/hero-shore/h.mp4 --stills <SHEET_TIMES> --dir out/bodom/hero-shore/hero
// PLACEHOLDERS: shot 11 Maila's hand on his arm is not drawn (under the bag); shot 21 the carpenter (shoulder + cap) is a flat inked placeholder.
import * as S from "../lib/crime-bodom-sets3.mjs";
import * as T from "../lib/bodom-s3-tent.mjs";
import * as P from "../lib/bodom-s3-props.mjs";
import { shoreInto, shoreGrade, spitReeds, glint12, groundY } from "../lib/bodom-s3-shore.mjs";
import { drawTeen, SETS, FACES } from "../lib/crime-bodom-hk-people.mjs";
import { reach, lieInBed, lieSide, propOf } from "../lib/kit.mjs";
import { proj, toCam } from "../lib/oldcel3d.mjs";
import { shape, poly, pp, mix } from "../lib/oldcel.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const ITEMS = [[11, 0.3], [11, 2.0], [12, 0.75], [12, 1.65], [21, 1.0], [21, 2.4]];
export const SHEET_TIMES = ITEMS.map(([, lt], i) => (i * 100 + lt).toFixed(2)).join(",");
const KEYS = {
  11: [{ at: 0, C: [-0.35, 0.42, 0.2], T: [1.3, 0.05, 0.25], f3: 1500 }, { at: 0.6, C: [-0.35, 0.42, 0.2], T: [1.3, 0.05, 0.25], f3: 1500 }, { at: 1.8, C: [0.3, 0.7, 0.62], T: [-0.85, 0.2, 0.5], f3: 1000 }, { at: 2.5, C: [0.22, 0.7, 0.66], T: [-0.85, 0.22, 0.5], f3: 1050 }],
  12: [{ at: 0, C: [-0.6, 1.4, 100], T: [0, 1.1, 0], f3: 6800, ease: "lin" }, { at: 2.0, C: [0.0, 1.45, 100], T: [0, 1.1, 0], f3: 7000, ease: "lin" }],
  21: [{ at: 0, C: [-2.6, 1.85, -3.1], T: [0.2, 0.2, 0.2], f3: 1200 }, { at: 3.2, C: [-1.95, 1.55, -2.45], T: [0.3, 0.2, 0.15], f3: 1250 }],
};
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${b}</svg>`;

// a real HK teen laid along the 3D bag axis (head at Hw -> feet at Fw), scaled by the head's depth (same method as the tent sheet's sleeper)
function lying(K, id, Hw, Fw, o = {}) {
  const Pp = propOf(SETS[id]), Hp = proj(K, Hw); let Fp = proj(K, Fw); if (!Hp) return "";
  if (!Fp) { const u = 0.3, M = proj(K, Hw.map((v, j) => v + (Fw[j] - v) * u)); if (!M) return ""; Fp = [Hp[0] + (M[0] - Hp[0]) / u, Hp[1] + (M[1] - Hp[1]) / u]; }   // the feet are behind the lens: extrapolate the bag axis from a visible point
  const dep = toCam(K, Hw)[2], hd = 0.25 * K.f3 / dep, k = hd / Pp.headK, ax = Fp[0] - Hp[0], ay = Fp[1] - Hp[1], phi = Math.atan2(-ax, ay) * 180 / Math.PI;
  const pose0 = lieInBed(0, { roll: o.roll ?? 0, blinks: [] }, SETS[id]);
  const R_ = (base, hand, target) => { const q = reach(0, { base, hand, target, t0: 0, dur: 0.5, pose: "palm", lean: 0 }, SETS[id]); q.head = pose0.head; q.blink = pose0.blink; return q; };
  const p = R_(R_(pose0, "R", [-0.5 * Pp.sw, Pp.hip - 0.1, 0.35]), "L", [0.5 * Pp.sw, Pp.hip - 0.1, 0.35]);
  const svg = drawTeen(id, p, { x: 0, y: Pp.head * k, k, yaw: 0, dz: 0, owner: id + ".lie" }, { face: o.face ?? "sleep", bag: o.bag, light: o.light ?? "night", ...(o.extra || {}) });
  const sy = Math.hypot(ax, ay) / (6.2 * hd);
  const gid = "lf" + id + Math.round(Hp[0]), L0 = hd * 2.6, L1 = hd * 3.6;   // the bag runs at the lens: fade it into the floor after ~3 heads
  return `<g transform="translate(${Hp[0].toFixed(1)},${Hp[1].toFixed(1)}) rotate(${phi.toFixed(1)}) scale(1,${Math.min(1.3, Math.max(0.45, sy)).toFixed(3)})">${svg}<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${L0.toFixed(0)}" x2="0" y2="${L1.toFixed(0)}"><stop offset="0" stop-color="#1f242c" stop-opacity="0"/><stop offset="1" stop-color="#1f242c" stop-opacity="1"/></linearGradient><rect x="${(-hd * 4).toFixed(0)}" y="${L0.toFixed(0)}" width="${(hd * 8).toFixed(0)}" height="${(hd * 6).toFixed(0)}" fill="url(#${gid})"/></g>`;
}

function shot11(t) {
  const K = S.camKeys(KEYS[11], 1, t, { sway: 0.6 }); S.resetIds(); T.resetTentIds();
  // eyes: open at the ridge, down to her at 1.9, closed 2.2-2.6 (lid 0.22 -> 1)
  const lid = t < 2.2 ? 0.22 : Math.min(1, 0.22 + 0.78 * (t - 2.2) / 0.4), look = t < 1.9 ? [0, -0.8] : [0.5, 0.5];
  const nilsFace = { ...FACES.rest, lid, look, ...(lid >= 0.98 ? { blink: 1 } : {}) };
  const sh = P.shoePair(K, "NIGHT", "PAIR", { x: 1.0, z: 0.28, t });
  const figs = [
    { at: [-0.1, 0.15, -0.84], bias: -0.3, svg: () => lying(K, "anja", [-0.93, 0.17, -0.84], [0.55, 0.2, -0.84], { roll: 70, bag: "#d0a032" }) },
    { at: [-0.1, 0.15, -0.28], bias: -0.3, svg: () => lying(K, "seppo", [-0.93, 0.17, -0.28], [0.55, 0.2, -0.28], { roll: 25, bag: "#2e4e8e", extra: { capOff: true } }) },
    { at: [-0.1, 0.15, 0.28], bias: -0.3, svg: () => lying(K, "nils", [-0.93, 0.17, 0.28], [0.55, 0.2, 0.28], { roll: -20, bag: "#4e7a3a", face: nilsFace, extra: { outfit: "tent", feet: "socks" } }) },
    { at: [-0.1, 0.15, 0.58], bias: -0.35, svg: () => lying(K, "maila", [-0.76, 0.2, 0.52], [0.5, 0.2, 0.7], { roll: 80, bag: "#c4562a", extra: { fallen: true } }) },
    { at: [1.0, 0.05, 0.28], bias: 0, svg: () => sh.shadow + sh.svg },
  ];
  return T.tentInterior(K, t, { light: "NIGHT", lantern: { on: false }, bagSkip: ["maila", "nils", "seppo", "anja"], figs });
}

function shot12(t) {
  const K = S.camKeys(KEYS[12], 1, t, { sway: 1 }); S.resetIds(); T.resetTentIds();
  const name = "DAWN", B = S.bin(K), Ls = S.lights(name, { lamp: 0 });
  const under = shoreInto(K, t, { light: name, farBlur: true }, B);
  const r = T.tent(K, t, { light: name, state: "STANDING" }); B.add([0, 0.7, 0], r.svg, 0);
  spitReeds(K, Ls, name, t, B);
  const g = glint12(K, t);
  return under + B.out() + shoreGrade(K, { light: name }) + g.svg;
}

function shot21(t) {
  const K = S.camKeys(KEYS[21], 1, t, { sway: 0.5 }); S.resetIds(); T.resetTentIds();
  const name = "MORNING", B = S.bin(K), under = shoreInto(K, t, { light: name }, B);
  const r = T.tent(K, t, { light: name, state: "FLAT" }); B.add([0, 0.7, 0], r.svg, 0);
  // Nils on the flat tent: lieSide (the HK kit's shot-21 move), feet toward the flap (+x), face away; chest breath from 2.55 s, finger curl at 3.2 s
  const Pp = propOf(SETS.nils), c = [-0.05, 0.16, 0.0], pc = proj(K, c), dep = toCam(K, c)[2], hd = 0.25 * K.f3 / dep, k = hd / Pp.headK;
  const tb = Math.max(0, t - 2.55) + 1.7 * (t >= 2.55 ? 0 : 0);
  const pose = lieSide(tb, { twitches: [3.2 - 2.55], blinks: [] }, SETS.nils);
  const body = drawTeen("nils", pose, { x: pc[0], y: pc[1], k, yaw: 0, rot: -90, owner: "nils.lie21", dz: 0 }, { face: "rest", outfit: "evening", feet: "bare", light: "morning" });
  // PLACEHOLDER carpenter: back shoulder + cap, cropped at the left edge, looking down (flat inked shapes)
  const sx = 70 + 70 * (t / 3.2), drop = t > 1.9 ? 22 * Math.min(1, (t - 1.9) / 0.5) : 0;
  const coat = "#6a5a48", coatS = "#4e4236", cap = "#3a3a42";
  const carp = shape(pp(-120, 1000 + drop, -120, 1920, 460, 1920, 520, 1330 + drop, 380, 1130 + drop, 190, 1100 + drop * 0.5), coat, { seed: 91, w: 6 })
    + poly(pp(300, 1290 + drop, 470, 1340 + drop, 560, 1920, 400, 1920), coatS, { seed: 92, w: 4 })
    + shape(pp(110, 820 + drop, 150, 700 + drop, 290, 690 + drop, 380, 760 + drop, 410, 860 + drop, 330, 900 + drop, 180, 905 + drop), cap, { seed: 93, w: 6 })
    + shape(pp(300, 868 + drop, 480, 880 + drop, 470, 906 + drop, 310, 904 + drop), mix(cap, "#000000", 0.25), { seed: 94, w: 5 });
  void sx; void groundY;
  return under + B.out() + body + shoreGrade(K, { light: name }) + carp;
}

export const draw = (t) => {
  const i = Math.min(ITEMS.length - 1, Math.round(t / 100)), [id] = ITEMS[i], lt = t - i * 100;
  return wrap(id === 11 ? shot11(lt) : id === 12 ? shot12(lt) : shot21(lt));
};
export const probe = () => null;
