// The Tokoloshe: PEOPLE sheets (T3a, the Adze rig ported). SHEET=turn | poses. One still per render:
//   SHEET=turn  node tools/svg2d/render.mjs storyboards/series/legend/tokoloshe/people-sheets.mjs /tmp/x.mp4 --stills 0.5 --dir out/legend-tokoloshe/sheets
//   SHEET=poses node tools/svg2d/render.mjs storyboards/series/legend/tokoloshe/people-sheets.mjs /tmp/x.mp4 --stills 0.5 --dir out/legend-tokoloshe/sheets
// Turn: girl (row 1) and gogo (row 2) at yaw 0 / 45 / 90 / 180, a 138 u and a 152 u guide line. Poses: the girl's bed poses (cells labelled by shot).
// Cells 360 x 640 px, 3.35 px per u (lying cells smaller). Grade + grain on, ground = LK.M.wall / M.earth. Labels are sheet text, not art.
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TP from "../../../../tools/svg2d/lib/legend-tokoloshe-people.mjs";
const SHEET = process.env.SHEET || "turn";
const SIZES = { turn: [1440, 1280], poses: [1800, 1280] };
export const [W, H] = SIZES[SHEET];
export const FPS = 30, DUR = 1;
export const TIMELINE = [{ id: SHEET, at: 0, end: 1 }];
const K = 3.35, GY = 580, CW = 360, CH = 640, T0 = 0.9, FONT = `font-family="sans-serif"`;
const cell = (i, cols, light, label, body) => {
  const x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH; LK.mood(LK.STATE[light] ?? 0);
  const bg = `<rect width="${CW}" height="${CH}" fill="${LK.M.wall}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4} L360,${CH} L0,${CH} Z" fill="${LK.M.earth}"/>`;
  const id = `cc${i}`;
  return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x0},${y0})">${bg}${body()}<text x="8" y="22" font-size="15" ${FONT} fill="#ffffff" opacity="0.9">${label}</text></g></g>`;
};
const F = { girl: TP.girl, gogo: TP.gogo };
const wrap = (svg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${svg}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
const draw1 = (who, light, name, o = {}, at = {}, co = {}) => { const ch = F[who]({ light, ...co }), p = TP.pose(who, name, T0, o); return TP.drawFigure(ch, p, { x: 180, y: GY, u: K, owner: who, ...at }); };
const guide = (h, lab) => `<path d="M10,${f1(GY - h * K)} L350,${f1(GY - h * K)}" stroke="#ffffff" stroke-width="1" stroke-dasharray="6 5" opacity="0.5"/><text x="12" y="${f1(GY - h * K - 4)}" font-size="12" ${FONT} fill="#ffffff" opacity="0.7">${lab}</text>`;
const f1 = (v) => Math.round(v * 10) / 10;

function turn() {
  let s = "";
  [["girl", 138], ["gogo", 152]].forEach(([who, h], r) => {
    [0, 45, 90, 180].forEach((yaw, j) => { s += cell(r * 4 + j, 4, "NIGHT", `${who} yaw ${yaw}`, () => guide(138, "138 u") + guide(152, "152 u") + draw1(who, "NIGHT", "stand", {}, { yaw })); });
  });
  return s;
}
function poses() {
  let i = 0, s = "";
  const L = (light, label, fn) => { s += cell(i++, 5, light, label, fn); };
  const lying = { x: 330, y: 420, u: 2.5 }, bed = (y = 420, x0 = 0) => `<rect x="${x0}" y="${y}" width="360" height="150" fill="${LK.M.earthT}" opacity="0.9"/><path d="M${x0},${y} L360,${y}" stroke="${LK.INK}" stroke-width="2"/>`;
  L("MOON", "bare_feet (33)", () => draw1("girl", "MOON", "bare_feet"));
  L("MOON", "asleep_foot k0 (1, 7)", () => bed() + draw1("girl", "MOON", "asleep_foot", { k: 0 }, lying));
  L("MOON", "asleep_foot k1 eyes (2, 11)", () => bed() + draw1("girl", "MOON", "asleep_foot", { k: 1, eyes: true }, lying));
  L("MOON", "fan (5)", () => bed() + draw1("girl", "MOON", "fan", {}, lying));
  const mat = (y) => `<rect x="0" y="${y}" width="360" height="${CH - y}" fill="${LK.M.earthT}" opacity="0.9"/><path d="M0,${y} L360,${y}" stroke="${LK.INK}" stroke-width="2"/>`, seat = { x: 180, y: 520, u: 3.2 }, mseat = mat(520 - 17 * 3.2);
  L("MOON", "whisper (12)", () => mat(430) + draw1("girl", "MOON", "whisper", {}, { x: 230, y: 520, u: 2.9 }));
  L("LAMP", "wick (13)", () => mseat + draw1("girl", "LAMP", "wick", {}, { x: 180, y: 520, u: 3.2 }));
  L("LAMP", "blanket_fling k1 (13)", () => mseat + draw1("girl", "LAMP", "blanket_fling", { k: 1 }, { x: 180, y: 520, u: 3.2 }));
  L("MOON", "sees_dent (14)", () => mseat + draw1("girl", "MOON", "sees_dent", {}, { x: 180, y: 520, u: 3.2 }));
  L("MOON", "kick k0 (15)", () => mseat + draw1("girl", "MOON", "kick", { k: 0 }, { x: 180, y: 520, u: 3.2 }));
  L("MOON", "kick k1 (15)", () => mseat + draw1("girl", "MOON", "kick", { k: 1 }, { x: 180, y: 520, u: 3.2 }));
  return s;
}
export function draw(t) { TP.resetIds(); return wrap(SHEET === "turn" ? turn() : poses()); }
