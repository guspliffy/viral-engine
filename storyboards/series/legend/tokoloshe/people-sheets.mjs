// The Tokoloshe: PEOPLE sheets (T3a, the Adze rig ported). SHEET=turn | poses. One still per render:
//   SHEET=turn  node tools/svg2d/render.mjs storyboards/series/legend/tokoloshe/people-sheets.mjs /tmp/x.mp4 --stills 0.5 --dir out/legend-tokoloshe/sheets
//   SHEET=poses node tools/svg2d/render.mjs storyboards/series/legend/tokoloshe/people-sheets.mjs /tmp/x.mp4 --stills 0.5 --dir out/legend-tokoloshe/sheets
// SHEET=gogo: gogo poses + the four pairs (people-gogo.png). SHEET=one WHO= POSE= K= U= X= Y= ROT= YAW= LIGHT= = one big look (debug). Turn: girl (row 1) and gogo (row 2) at yaw 0 / 45 / 90 / 180, a 138 u and a 152 u guide line. Poses: the girl's bed poses (cells labelled by shot).
// Cells 360 x 640 px, 3.35 px per u (lying cells smaller). Grade + grain on, ground = LK.M.wall / M.earth. Labels are sheet text, not art.
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TP from "../../../../tools/svg2d/lib/legend-tokoloshe-people.mjs";
const SHEET = process.env.SHEET || "turn";
const SIZES = { turn: [1440, 1280], poses: [2160, 3200], gogo: [1800, 2560], one: [1080, 1000] };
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
const lying = { x: 330, y: 420, u: 2.5 }, lyingG = { x: 352, y: 420, u: 2.2 }, bed = (y = 420, x0 = 0) => `<rect x="${x0}" y="${y}" width="360" height="150" fill="${LK.M.earthT}" opacity="0.9"/><path d="M${x0},${y} L360,${y}" stroke="${LK.INK}" stroke-width="2"/>`;
const mat = (y) => `<rect x="0" y="${y}" width="360" height="${CH - y}" fill="${LK.M.earthT}" opacity="0.9"/><path d="M0,${y} L360,${y}" stroke="${LK.INK}" stroke-width="2"/>`;
const U3 = 2.9, GB = 600, mg = mat(GB - 84 * U3), mgo = mat(GB - 96 * U3);   // girl's mattress top 84 u, gogo's 96 u, ground at GB
const at3 = (o = {}) => ({ x: 180, y: GB, u: U3, ...o });
function poses() {
  let i = 0, s = "";
  const L = (light, label, fn) => { s += cell(i++, 6, light, label, fn); };
  const G = (light, name, o = {}, at = at3(), lab = name) => L(light, `${lab}`, () => draw1("girl", light, name, o, at));
  L("MOON", "bare_feet (33)", () => draw1("girl", "MOON", "bare_feet"));
  // lying cells: the mattress top (front edge) sits under the body: asleep_foot seen from above = 20 u under the body line, fan (side view) 14 u; only the hanging leg (k0) goes past the front edge
  L("MOON", "asleep_foot k0 curl 1 (1, 7)", () => bed(420 + 20 * lying.u) + draw1("girl", "MOON", "asleep_foot", { k: 0, curl: 1 }, lying));
  L("MOON", "asleep_foot k.5 curl 1 (R leg hang -> tuck)", () => bed(420 + 20 * lying.u) + draw1("girl", "MOON", "asleep_foot", { k: 0.5, curl: 1 }, lying));
  L("MOON", "asleep_foot k1 curl 1 eyes (2, 11)", () => bed(420 + 20 * lying.u) + draw1("girl", "MOON", "asleep_foot", { k: 1, curl: 1, eyes: true }, lying));
  L("MOON", "fan (5)", () => bed(420 + 14 * lying.u) + draw1("girl", "MOON", "fan", {}, lying));
  L("MOON", "whisper (12)", () => mat(430) + draw1("girl", "MOON", "whisper", {}, { x: 230, y: 520, u: 2.9 }));
  L("LAMP", "wick (13)", () => mg + draw1("girl", "LAMP", "wick", {}, at3()));
  L("LAMP", "blanket_fling k1 (13)", () => mg + draw1("girl", "LAMP", "blanket_fling", { k: 1 }, at3()));
  L("MOON", "sees_dent (14)", () => mg + draw1("girl", "MOON", "sees_dent", {}, at3()));
  L("MOON", "kick k0 (15)", () => mg + draw1("girl", "MOON", "kick", { k: 0 }, at3()));
  L("MOON", "kick k1 (15)", () => mg + draw1("girl", "MOON", "kick", { k: 1 }, at3()));
  L("MOON", "brick_slide (6)", () => draw1("girl", "MOON", "brick_slide", {}, at3()) + `<g transform="translate(${180 + 34 * U3},${GB - 5.25 * U3})">${TP.prop("brick", 0, 0, U3)}</g>`);
  L("MOON", "brick_sill (6)", () => draw1("girl", "MOON", "brick_sill", {}, at3({ x: 150 })) + `<rect x="170" y="${GB - 105 * U3}" width="190" height="8" fill="${LK.M.earthT}"/>`);
  L("MOON", "snatch (18)", () => { const at = { x: 10, y: 300, u: 2.3 }, g = TP.joints(F.girl({ light: "MOON" }), TP.pose("girl", "snatch", T0, {}), { ...at, rot: 90, yaw: 90 }).Jp.gripL; return `<rect x="0" y="${at.y + 10 * at.u}" width="${f1(g[0] + 6)}" height="${CH}" fill="${LK.M.earthT}" opacity="0.9"/><path d="M0,${at.y + 10 * at.u} L${f1(g[0] + 6)},${at.y + 10 * at.u}" stroke="${LK.INK}" stroke-width="2"/>` + draw1("girl", "MOON", "snatch", {}, at); });
  L("LAMP", "leap_crouch (19)", () => mg + draw1("girl", "LAMP", "leap_crouch", { ground: 84 }, at3({ y: GB })));
  L("LAMP", "leap (19)", () => draw1("girl", "LAMP", "leap", {}, at3({ y: GB - 70 * U3 })));
  L("LAMP", "eyes_stone k0 (23)", () => mgo + draw1("girl", "LAMP", "eyes_stone", { k: 0, seatY: 99 }, at3()));
  L("LAMP", "eyes_stone k1 (23)", () => mgo + draw1("girl", "LAMP", "eyes_stone", { k: 1, seatY: 99 }, at3()));
  L("LAMP", "stone_up (27)", () => mgo + draw1("girl", "LAMP", "stone_up", { seatY: 99 }, at3()));
  L("YARD", "throw k0 (28)", () => draw1("girl", "YARD", "throw", { k: 0 }, at3()));
  L("YARD", "throw k1 (28)", () => draw1("girl", "YARD", "throw", { k: 1 }, at3()));
  L("MOON", "yank_brick (30)", () => draw1("girl", "MOON", "yank_brick", {}, at3({ x: 150 })));
  L("MOON", "slam_shutter (30)", () => draw1("girl", "MOON", "slam_shutter", {}, at3({ x: 150 })));
  L("MOON", "shove_brick (30)", () => draw1("girl", "MOON", "shove_brick", {}, at3()));
  L("MORNING", "understands k0 (34)", () => draw1("girl", "MORNING", "understands", { k: 0 }));
  L("MORNING", "understands k1 (34)", () => draw1("girl", "MORNING", "understands", { k: 1 }));
  return s;
}
function gogos() {
  let i = 0, s = "";
  const L = (light, label, fn) => { s += cell(i++, 5, light, label, fn); };
  const g = (light, name, o = {}, at = at3(), co = {}) => draw1("gogo", light, name, o, at, co);
  L("NIGHT", "stand", () => g("NIGHT", "stand"));
  L("NIGHT", "asleep (5, 12)", () => bed() + g("NIGHT", "asleep", {}, lyingG));
  L("LAMP", "jolt (16)", () => bed() + g("LAMP", "jolt", {}, lyingG, { slip: 1 }));
  L("LAMP", "catch (19)", () => mgo + g("LAMP", "catch", { seatY: 99 }, at3(), { slip: 1 }));
  L("LAMP", "hold (20)", () => mgo + g("LAMP", "hold", { seatY: 99 }));
  L("LAMP", "hand_edge (24)", () => mgo + g("LAMP", "hand_edge", { seatY: 99 }));
  L("LAMP", "limp k0 (26)", () => mgo + g("LAMP", "limp", { k: 0, seatY: 99 }));
  L("LAMP", "limp k1 (26)", () => mgo + g("LAMP", "limp", { k: 1, seatY: 99 }, at3(), { grey: 1 }));
  L("LAMP", "gasp k0 (31)", () => mgo + g("LAMP", "gasp", { k: 0, seatY: 99 }));
  L("LAMP", "gasp k1 (31)", () => mgo + g("LAMP", "gasp", { k: 1, seatY: 99 }));
  L("MORNING", "sweep k0 (32)", () => g("MORNING", "sweep", { k: 0 }, at3({ x: 150 }), { waist: 1 }) + TP.held(TP.gogo({ light: "MORNING", waist: 1 }), TP.pose("gogo", "sweep", T0, { k: 0 }), at3({ x: 150 }), { kind: "broom", hand: "R", rot: -55 }));
  L("MORNING", "sweep k1 (33)", () => g("MORNING", "sweep", { k: 1 }, at3({ x: 150 }), { waist: 1 }) + TP.held(TP.gogo({ light: "MORNING", waist: 1 }), TP.pose("gogo", "sweep", T0, { k: 1 }), at3({ x: 150 }), { kind: "broom", hand: "R", rot: -35 }));
  L("MORNING", "at_nest (34)", () => g("MORNING", "at_nest", {}, at3(), { waist: 1 }));
  for (const [kind, lab, light, o] of [["catch", "PAIR catch (19)", "LAMP", {}], ["hold", "PAIR hold (20-21)", "LAMP", {}], ["shake", "PAIR shake (26)", "LAMP", {}], ["hug", "PAIR hug k1 (31)", "LAMP", {}]])
    L(light, lab, () => mgo + TP.pair(kind, { x: 180, y: GB, u: U3, light, t: T0, ...o }));
  return s;
}
// SHEET=one WHO=girl POSE=asleep_foot K=0.5 LIGHT=MOON U=5 ROT=-90 YAW=-15 : one big look at one pose 
function one() {
  const who = process.env.WHO || "girl", u = Number(process.env.U || 5), o = { k: Number(process.env.K ?? 0), ...JSON.parse(process.env.O || "{}") }, at = { x: Number(process.env.X || 540), y: Number(process.env.Y || 640), u };
  if (process.env.ROT) at.rot = Number(process.env.ROT); if (process.env.YAW) at.yaw = Number(process.env.YAW);
  LK.mood(LK.STATE[process.env.LIGHT || "MOON"] ?? 0);
  return `<rect width="${W}" height="${H}" fill="${LK.M.wall}"/><rect y="${process.env.BED || 640}" width="${W}" height="360" fill="${LK.M.earthT}"/>` + draw1(who, process.env.LIGHT || "MOON", process.env.POSE, o, at)
}
export function draw(t) { TP.resetIds(); return wrap(SHEET === "turn" ? turn() : SHEET === "one" ? one() : SHEET === "gogo" ? gogos() : poses()); }
