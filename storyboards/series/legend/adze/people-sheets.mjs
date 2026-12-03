// The Adze: PEOPLE sheets (T3). SHEET=turn | poses | phone (default: by t, 0-1 turn, 1-2 poses, 2-3 phone). One still per render:
//   SHEET=turn node tools/svg2d/render.mjs storyboards/series/legend/adze/people-sheets.mjs /tmp/x.mp4 --stills 0.5 --dir out/legend-adze/sheets   (then rename)
// Cells 360 x 640 px, 3.35 px per u. Grade + grain on, mid-indigo ground (LK.M.wall). No lettering.
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
import * as AP from "../../../../tools/svg2d/lib/legend-adze-people.mjs";
const SHEET = process.env.SHEET || null;
const SIZES = { turn: [1800, 1920], poses: [1800, 2560], phone: [1080, 640] };
const pick = (t) => SHEET ?? (t < 1 ? "turn" : t < 2 ? "poses" : "phone");
export const [W, H] = SIZES[SHEET ?? "poses"];
export const FPS = 30, DUR = 3;
export const TIMELINE = [{ id: "turn", at: 0, end: 1 }, { id: "poses", at: 1, end: 2 }, { id: "phone", at: 2, end: 3 }];
const K = 3.35, GY = 600, CW = 360, CH = 640;
const at = (x, y, inner) => `<g transform="translate(${x},${y})">${inner}</g>`;
const cell = (i, cols, light, body, seedT = 0) => {
  const x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH; LK.mood(LK.STATE[light] ?? 0);
  const bg = `<rect width="${CW}" height="${CH}" fill="${LK.M.wall}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4} L360,${CH} L0,${CH} Z" fill="${LK.M.floor}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4}" stroke="${LK.M.floorL}" stroke-width="2" fill="none"/>`;
  const id = `cc${i}`;
  return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#${id})">${at(x0, y0, bg + body())}</g>`;
};
const F = { boy: AP.boy, sister: AP.sister, mother: AP.mother };
const fig = (who, st, t = 0.8) => F[who](null, { x: 180, y: GY, scale: K, ...st }, t);
const wrap = (svg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${svg}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
const HEADC = { boy: 120.5, sister: 94, mother: 153.9 };

function turn() {
  let s = ""; const views = [["f", 0], ["q", 0.55], ["s", 1], ["b", 0]];
  ["boy", "sister", "mother"].forEach((who, r) => {
    views.forEach(([v], j) => { s += cell(r * 5 + j, 5, "NIGHT", () => fig(who, { view: v, pose: "stand", light: "NIGHT" })); });
    s += cell(r * 5 + 4, 5, "NIGHT", () => F[who](null, { x: 180, y: 320 + HEADC[who] * 9, scale: 9, view: "q", pose: "stand", light: "NIGHT", open: 1 }, 0.8));
  });
  return s;
}
// pairs: figures drawn in order, each { who, st }; the aim of a later figure can read AP.J of an earlier one through a function
const pose = (i, light, parts) => cell(i, 5, light, () => parts.map((p) => (typeof p === "function" ? p() : fig(p[0], { light, ...p[1] }))).join(""));
function poses() {
  const J = AP.J; let s = "", i = 0; const L = (light, ...parts) => { s += pose(i++, light, parts); };
  L("GLOW", ["boy", { pose: "asleep", open: 0, x: 200, noBlink: true }]);
  L("GLOW", ["boy", { pose: "asleep", open: 1, x: 200, noBlink: true, look: 0.4 }]);
  L("GLOW", ["sister", { pose: "finger", open: 0, x: 110 }]);
  L("FEED", ["sister", { pose: "pale", open: 0, cool: 0.7, mark: 1, mouth: 0.25, x: 110 }]);
  L("GLOW", ["boy", { pose: "jar_slam", x: 110, brow: -1, mouth: 0.2 }]);
  L("GLOW", ["boy", { pose: "jar_up", brow: -1, mouth: 0.3, noBlink: true }]);
  L("TRUE", ["sister", { pose: "limp", x: 160, open: 0 }], () => fig("boy", { light: "TRUE", pose: "drag", x: 150, wristN: J.sister.shN, wristF: J.sister.shF, brow: -1, mouth: 0.3 }));
  L("TRUE", ["sister", { pose: "limp", x: 190, open: 0 }], () => fig("boy", { light: "TRUE", pose: "wrists", x: 120, wristN: J.sister.wN, wristF: J.sister.wF, brow: -1, mouth: 0.3 }));
  L("TRUE", ["sister", { pose: "limp", x: 200, open: 0 }], () => fig("boy", { light: "TRUE", pose: "brace", x: 110, wristN: J.sister.wN, wristF: J.sister.wF, brow: -1 }));
  L("LAMP", ["boy", { pose: "throw_wind", brow: -1, mouth: 0.2, noBlink: true }]);
  L("FIRE", ["boy", { pose: "throw", brow: -1, mouth: 0.5, noBlink: true }]);
  L("TORCH", ["sister", { pose: "limp", x: 190, open: 0 }], () => fig("boy", { light: "TORCH", pose: "hold", x: 150, wristN: J.sister.shN, wristF: J.sister.shF }));
  L("TRUE", ["sister", { pose: "ankle", open: 0, x: 120 }], () => fig("boy", { light: "TRUE", pose: "stand", x: 280, facing: -1, wristN: J.sister.aN, pose2: 0 }));
  L("TORCH", ["sister", { pose: "reach", open: 0.5, x: 200, cool: 0.1, wristN: [180, 300] }], () => fig("boy", { light: "TORCH", pose: "hold", x: 150, wristN: J.sister.shN, wristF: J.sister.shF }));
  L("TORCH", ["mother", { pose: "burst", fear: true, mouth: 0.4, scarf: "night" }]);
  L("TORCH", ["boy", { pose: "hold", x: 150 }], ["sister", { pose: "limp", x: 190, open: 0.4 }], ["mother", { pose: "wrap", x: 90, fear: true, scarf: "night" }]);
  L("DAWN", ["mother", { pose: "sweep_pull", scarf: "night" }]);
  L("DAWN", ["mother", { pose: "sweep_lift", scarf: "night" }]);
  L("YARD", ["mother", { pose: "door" }]);
  L("YARD", ["mother", { pose: "freeze", open: 1, mouth: 0.25, fear: true, noBlink: true }]);
  return s;
}
function phone() { let s = ""; ["boy", "sister", "mother"].forEach((who, j) => { s += cell(j, 3, "NIGHT", () => fig(who, { pose: "stand", view: "q", light: "NIGHT" })); }); return s; }
export function draw(t) { AP.resetIds(); const w = pick(t); return wrap({ turn, poses, phone }[w]()); }
