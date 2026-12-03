// Combined design sheets for the Gardner heist: the PEOPLE (crime-heist-people.mjs, P) standing inside the SETS (crime-heist-sets.mjs, GH), one design check.
// Spec rows: DESIGN-PEOPLE.md section 8 (who, view, pose, hands, face) + DESIGN-SETS.md SHOTS (camera, marks). Positions of people come from the set's marks / stated
// points; sizes come from the set's camera and the heights DESIGN-SETS.md assumes (young guard 1.78, guard 2 1.80, taller cop 1.88, shorter cop 1.74, MORNING 1.78 assumed).
// v2 (3 Dec, libs v2): people take the set's MODE grade + light pool + contact shadow (P.cast o.grade), so they sit in the set light. Marks follow the sets lib v2 CAMS
// (GUARD at the pipe [0.35, 4.55], GUARD2 at the bench leg [1.25, 4.10]). Still drawn flat over the finished set (no occlusion) except where the spec names an occluder
// (the ledge in 3b); every other fit problem is for the director.
//   node storyboards/series/crime/heist/gh-combined-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-heist/design/)
//   GH_PART=frame0|strip|cast renders those parts only (comma list). GH_MEASURE=1 prints head px / height px / feet y per person and exits (no render).
// Writes frame0-full-v2.jpg (shot 1 at 0.6 s, 1080x1920), frame0-strip-v2.jpg (8 frames 0.0-2.3 s in one row), cast-in-sets-v2.jpg (14 cells, 360x640), phone-v2.jpg (same 14 at 270x480).
// Checks (run from the repo root; every cell is one 1 s "shot" of the TIMELINE):
//   node tools/svg2d/headcheck.mjs storyboards/series/crime/heist/gh-combined-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
//   node tools/svg2d/armcheck.mjs  storyboards/series/crime/heist/gh-combined-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { DEFS as SG_DEFS } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { toCam, scrK, proj } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as GHL from "../../../../tools/svg2d/lib/crime-heist-sets.mjs";
import * as P from "../../../../tools/svg2d/lib/crime-heist-people.mjs";
const { GH } = GHL;
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}${SG_DEFS}</defs>${body}</svg>`;
const n = (v) => Math.round(v * 10) / 10;
const at = (s, x, y, k) => `<g transform="translate(${n(x)},${n(y)}) scale(${k})">${s}</g>`;
const clip = (id, x, y, w, h, inner) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const HM = { cop_s: 1.74, cop_t: 1.88, guard: 1.78, guard2: 1.80, morning: 1.78 };   // metres (DESIGN-SETS.md l.16; morning assumed)
const LOG = [];
let CUR = "";

// a person standing at world (x, y feet, z): scale from the camera depth and the real height; returns { svg, S, k, card(pt) }
// o.mode = the set's MODE (people grade) and o.pool = [wx, wy, wz, r metres] the light pool in the world: both go to P.cast as o.grade (multiply + warm pool + contact shadow)
function stand(K, who, x, z, o = {}, y = 0) {
  const q = toCam(K, [x, y, z]); if (q[2] < 0.3) { LOG.push(`${CUR}  ${who} at [${x},${z}]: behind / at the lens (depth ${n(q[2])} m), not drawn`); return null; }
  let S = scrK(K, q), k = K.f3 / q[2] * HM[who] / P.castH(who); const g = P.geo(who, o);
  if (o.headY != null) { const qh = toCam(K, [x, o.headY, z]); if (qh[2] < 0.3) { LOG.push(`${CUR}  ${who}: head behind / at the lens (depth ${n(qh[2])} m), not drawn`); return null; } k = K.f3 / qh[2] * HM[who] / P.castH(who); const sh = scrK(K, qh); S = [sh[0], sh[1] - g.hc * k]; }   // o.headY: anchor by the head centre's height (a steep camera: seat and head are at very different depths)
  const head = 2.05 * P.HD[who].hh * k, tall = P.castH(who) * k;
  LOG.push(`${CUR}  ${who}: depth ${n(q[2])} m, head ${Math.round(head)} px, standing height ${Math.round(tall)} px, feet at screen (${Math.round(S[0])}, ${Math.round(S[1])}), k ${n(k * 1000) / 1000}`);
  const card = (p) => { const c = toCam(K, p); if (c[2] < 0.1) return [0, 0]; const s = scrK(K, c); return [(s[0] - S[0]) / k, (s[1] - S[1]) / k]; };   // a world point -> card px
  const rim = o.rimC ? { rim: o.rimC, rimW: 3 / k, rimSide: o.rimSide ?? -1 } : {};
  let gr = {};
  if (o.mode) { let pool = null; if (o.pool) { const c = toCam(K, o.pool.slice(0, 3)); if (c[2] > 0.1) { const s = scrK(K, c); pool = [(s[0] - S[0]) / k, (s[1] - S[1]) / k, o.pool[3] * K.f3 / c[2] / k]; } } gr = { grade: { mode: o.mode, pool } }; }
  const opts = { ...o }; for (const d of ["rimC", "rimSide", "mode", "pool", "headY"]) delete opts[d];
  return { S, k, g, card, svg: at(P.cast(who, { ...rim, ...gr, k, ...opts }), S[0], S[1], k) };
}
const camOf = (id, u) => GH.shotCam(id, u);
// one cell: the set (GH.shot id u t over) + people(K) layered over it; T0 = the shot's film time (the people's idle life is keyed on it).
// setTime ONCE per cell (it resets the clip ids); the set may call back into the people lib (shot 1's feed card), so the second call is setClock (time only, ids keep counting).
const cellOf = (label, id, u, t, T0, people, over) => ({ label, id, fn: () => { CUR = `shot ${label}`; P.setTime(T0 + t); const K = camOf(id, u), set = GH.shot(id, u, t, over ? over(K, u, t) : {}); P.setClock(T0 + t); return set + (people && K ? people(K, u, t, T0 + t) : ""); } });
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));

// the set's light per MODE (world points, metres): the lobby gooseneck, the basement bulb
const LOBBY = { mode: "lobby", pool: [-0.70, 0.95, 4.22, 2.0] }, BASE = { mode: "basement", pool: [0.80, 0.90, 4.30, 1.7] };

// ---- shot 1: the guard's right hand (P.pressHand, frame px) over the buzzer; the set draws the monitor + its background, the people lib's feed card (the two cops) goes in as o.feedCard
const hand1 = (K, t) => {
  const press = ramp(t, 0.4, 0.52) * (1 - ramp(t, 1.1, 1.25)), slide = ramp(t, 1.1, 1.4), trem = t < 0.4 ? 3 * Math.sin(t * 2 * Math.PI * 9) : 0;
  const B = proj(K, [-0.53, 0.85, 4.30]);   // the buzzer button top (set spec v2)
  LOG.push(`${CUR}  guard right hand: button (${Math.round(B[0])}, ${Math.round(B[1])}), press ${n(press * 100) / 100}, slide ${n(slide * 100) / 100}`);
  return P.gradeSvg(P.pressHand({ btn: B, press, slide, tremble: trem }), "lobby", [800, 1520, 420], 0.5);   // the set's gooseneck pool at screen (800, 1520)
};
const feed1 = (K) => (u, t) => { const c = toCam(K, [-0.45, 1.0, 4.2]), w = 0.25 * K.f3 / c[2], Rw = Math.round(w), Rh = Math.round(w * 380 / 500); return `<g transform="scale(${n(500 / Rw * 1000) / 1000})">${P.feedCard(t, { x: 0, y: 0, w: Rw, h: Rh }, { bg: false })}</g>`; };
const SHOT1 = (t) => cellOf(`shot 1 t ${t.toFixed(2)} s`, "1", t / 2.3, t, 0, (K, u, tt) => hand1(K, tt), (K) => ({ feedCard: feed1(K) }));

// ---- the cast-in-set cells (the middle of each shot)
const CELLS = [];
// 3 (3b, the push past the cop's shoulder): COP_T from behind at [0.35, 0.50] (the camera starts 0.4 m from him and passes him), GUARD at [-0.25, 4.95] q 0.6, hand to the nape, behind the ledge
const guard3 = (K, o) => { const Gd = stand(K, "guard", -0.25, 4.95, { ...LOBBY, q: 0.6, e: { mouth: "half", brow: 0.4, lid: 0 }, breathP: 2.2, breathK: 1.6, ...o }); return Gd; };
CELLS.push(cellOf("3 (3b) start: the cop's shoulder, the guard far", "3b", 0, 0, 4.8, (K) => {
  const T = stand(K, "cop_t", 0.35, 0.50, { ...LOBBY, back: true, q: 0, e: { turn: -0.3, brim: 1.0 }, arms: ["down", "down"] }); const Gd = guard3(K, {});
  return (Gd ? Gd.svg : "") + (T ? T.svg : ""); }));
CELLS.push(cellOf("3 (3b) end: guard behind the ledge, hand to the nape", "3b", 0.95, 1.7, 4.8, (K) => {
  let s = ""; const T = stand(K, "cop_t", 0.35, 0.50, { ...LOBBY, back: true, q: 0, e: { turn: -0.3, brim: 1.0 }, arms: ["down", "down"] }); if (T) s += T.svg;
  const Gd = guard3(K, {});
  if (Gd) { const g = Gd.g, ly = proj(K, [-0.25, 1.08, 3.62]);
    const G2 = guard3(K, { arms: [{ to: [-72, g.chin + 24], elbow: [-210, g.shY + 70], pose: "palm" }, "down"] }); LOG.pop();
    s += clip("led3", 0, 0, 1080, n(ly[1]), G2.svg); }
  return s; }));
// 5: COP_S leaning on the ledge (forearms on it: contacts [-0.45,1.08,3.62] / [-0.10,1.08,3.62]), body at [-0.30, 3.22]; COP_T by the door at [0.35, 0.90], front view, still; GUARD (foreground, seated) has no position in the set spec: not placed
CELLS.push(cellOf("5 lobby: COP_S leans on the ledge", "5", 0.5, 0.75, 9.4, (K) => {
  const base = { ...LOBBY, q: -0.6, lean: 28, tilt: -12, e: { brim: 1.0, glint: 0.6, mouth: "open" } };
  const C0 = stand(K, "cop_s", -0.30, 3.22, base); if (!C0) return ""; LOG.pop();
  const T = stand(K, "cop_t", 0.35, 0.90, { mode: "lobby", q: 0, e: { brim: 1.0 }, arms: ["down", "down"] });
  const tgt = C0.card([-0.45, 1.08, 3.62]), C = stand(K, "cop_s", -0.30, 3.22, { ...base, arms: [{ to: tgt, elbow: [tgt[0] - 120, tgt[1] + 120], pose: "palm" }, { to: [92, C0.g.waist + 4], elbow: [190, C0.g.shY + 120], pose: "grip" }] }); return (T ? T.svg : "") + C.svg; }));
// 8: GUARD at [2.36, 2.30] facing +x, cheek on the wall, cuffs closing behind; COP_T behind him at [1.95, 2.15] (3/4 back); COP_S's arms low right are not placed (no position)
CELLS.push(cellOf("8 lobby: guard on the wall, cuffs closing", "8", 0.5, 0.75, 15.3, (K) => {
  const o0 = { side: 1 }, G0 = stand(K, "guard", 2.36, 2.30, o0); if (!G0) return ""; LOG.pop();
  const g = G0.g, cu = [[-70, g.waist + 30], [-40, g.waist + 44]];
  const Gd = stand(K, "guard", 2.36, 2.30, { mode: "lobby", side: 1, e: { turn: -0.55, press: 1, brow: 1, shock: 0.8, mouth: "o", look: [-0.9, 0.2], brim: 0 }, still: false, breathP: 1.0, breathK: 1.6, nod: 0, near: { to: cu[0], pose: "grip" }, far: { to: cu[1], pose: "grip" }, over: P.cuffRings([cu[0][0] + 6, cu[0][1] - 4], [cu[1][0] - 2, cu[1][1] + 6], 0, 0) });
  const T = stand(K, "cop_t", 1.95, 2.15, { mode: "lobby", back: true, q: 0, lean: 10, e: { turn: -0.3, brim: 1.0 }, arms: [{ to: [-30, -330], pose: "palm" }, { to: [60, -150], pose: "grip" }] });
  return (T ? T.svg : "") + Gd.svg; }));
// 12: both guards on the floor, taped, cuffed (v2 marks: GUARD at the PIPE [0.35, 4.55] LEFT knees up q 0.6, GUARD2 at the bench leg [1.25, 4.10] RIGHT legs out q -0.6)
const floorG = (K, a) => { const g1 = stand(K, "guard", 0.35, 4.55, { ...BASE, q: 0.6, pose: "floor", arms: "cuffed", cuffTo: "pipe", pull: 0.2, e: { tape: 1, mouth: "tight", sweat: 0.12, tailPipe: 1, turn: 0.55 }, tilt: 14, still: false, breathP: 2.2, breathK: 1.6, ...(a.g1 || {}) });
  const g2 = stand(K, "guard2", 1.25, 4.10, { ...BASE, q: -0.6, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", pull: 0.2, e: { tape: 1, mouth: "pant", turn: -0.55 }, tilt: -6, ...(a.g2 || {}) });
  return (g1 ? g1.svg : "") + (g2 ? g2.svg : ""); };   // GUARD (z 4.55) is the farther: first
CELLS.push(cellOf("12 basement: both guards on the floor", "12", 0.5, 1.3, 22.4, (K) => floorG(K, {})));
// 14: GUARD close, 3/4 (q 0.35), taped, sweat, at the pipe [0.35, 4.55]; COP_S's mouth at the top right is not placed (no position)
CELLS.push(cellOf("14 basement: taped guard close", "14", 0.5, 1.25, 27.0, (K) => { const G = stand(K, "guard", 0.35, 4.55, { ...BASE, q: 0.35, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, sweat: 0.55, damp: 1, mouth: "tight", turn: 0.35, hang: 0 }, tilt: 4, still: false, breathP: 2.2, breathK: 1.6 }); return G ? G.svg : ""; }));
// 18 (18a, the Dutch Room part): COP_T's right glove + COP_S's left glove lift the canvas by its top corners; the canvas ~900 px, centre = the pool point [-1.5, 1.0, 7.4]; gallery grade + the cold pool on the gloves
CELLS.push(cellOf("18 (18a) dutch room: gloves lift the canvas", "18a", 0, 0.5, 37.6, (K) => {
  const c = proj(K, [-1.5, 1.0, 7.4]), s = 200 / 168; let out = "";
  const k = K.f3 / toCam(K, [-1.5, 1.0, 7.4])[2];   // px per metre at the canvas
  LOG.push(`${CUR}  gloves: canvas centre screen (${Math.round(c[0])}, ${Math.round(c[1])}), ${Math.round(k)} px per metre; canvas 0.9 m wide would be ${Math.round(k * 0.9)} px`);
  const cw = 900 * 0.7, L = [c[0] - 0.505 * 900 * 0.99, c[1] - 0.6 * cw * 1.25 - 20], R = [c[0] + 0.515 * 900 * 0.99, c[1] - 0.66 * cw * 1.25 - 30];   // the canvas (set: 900 px wide, 1125 tall, centred on c): the glove at each top corner (the right one at the peeled corner)
  out += `<g transform="translate(${n(R[0])},${n(R[1])}) scale(${n(s)})">${P.glove("pinch", 1)}</g><g transform="translate(${n(L[0])},${n(L[1])}) scale(${n(s)})">${P.glove("hold", 1)}</g>`;
  return P.gradeSvg(out, "gallery", [c[0], c[1], 0.8 * k], 0.45); }));
// 22 (22a): the two thieves on the loggia (v2 marks: COP_T [-5.9, 4.8, z], COP_S [-6.3, 4.8, z], z 8.0-10.5, mid-walk 9.25); profile walk with the moonlit rim; COP_S carries the roll (the nearer: drawn last)
CELLS.push(cellOf("22 (22a) courtyard loggia: the thieves walk", "22a", 0.5, 0.9, 47.4, (K) => {
  const gt = P.geo("cop_t"), gs = P.geo("cop_s"), roll = P.canvasRoll(524, 61);
  const T = stand(K, "cop_t", -5.9, 9.25, { mode: "court", side: 1, walk: 0.05, rimC: "#7f97c8", rimSide: -1, far: { to: [170, gt.shY + 190], pose: "grip", slide: 1, watch: "steel" }, near: { to: [130, gt.shY + 200], pose: "thumb", press: 0.5 }, e: { brim: 1.0 }, nod: 8 }, 4.8);
  const S = stand(K, "cop_s", -6.3, 9.25, { mode: "court", side: 1, walk: 0.55, rimC: "#7f97c8", rimSide: -1, e: { brim: 1.0 }, prop: `<g transform="translate(10,${n(gs.shY + 170)}) rotate(-8)">${roll}</g>`, near: { to: [150, gs.shY + 190], elbow: [20, gs.shY + 170], pose: "grip" } }, 4.8);
  return [T, S].map((x) => (x ? x.svg : "")).join(""); }));
// 25: no person in the shot (the empty wall)
CELLS.push(cellOf("25 blue room: the empty wall (no person)", "25", 0.5, 1.2, 56.6, null));
// 29: GUARD (near) q 0.4 + GUARD2 (the bench leg, at the left) taped, breathing
CELLS.push(cellOf("29 basement: two men breathing", "29", 0.5, 1.1, 68.6, (K) => floorG(K, { g1: { q: 0.4, e: { tape: 1, mouth: "pant", turn: 0.4, sweat: 0.3, damp: 1 }, tilt: 6 }, g2: { e: { tape: 1, mouth: "pant", turn: -0.4 } } })));
// 30: low camera behind the guards (seen from BEHIND: back view); the cops at the marks [0.95, 3.45] (COP_S, screen left) and [0.30, 3.55] (COP_T, right), leaning over them
CELLS.push(cellOf("30 basement: the cops lean over the guards", "30", 0.5, 1.2, 70.8, (K) => {
  const g1 = stand(K, "guard", 0.35, 4.55, { ...BASE, headY: 0.9, back: true, q: 0, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, mouth: "tight", turn: 0.5 }, tilt: 10 });
  const g2 = stand(K, "guard2", 1.25, 4.10, { ...BASE, headY: 0.9, back: true, q: 0, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", e: { tape: 1, mouth: "line" } });
  const A = stand(K, "cop_s", 0.95, 3.45, { ...BASE, q: 0.4, lean: 38, tilt: 10, e: { brim: 1.0, glint: 0.8, mouth: "line" }, arms: [{ to: [-70, -240], elbow: [-210, -430], pose: "palm" }, { to: [90, -240], elbow: [210, -430], pose: "palm" }] });
  const B = stand(K, "cop_t", 0.30, 3.55, { ...BASE, q: -0.4, lean: 30, tilt: -10, e: { brim: 1.0, mouth: "line" }, arms: [{ to: [-120, -640], elbow: [-230, -480], pose: "hold", bar: { d: 34, fill: "#101018" } }, { to: [60, -380], pose: "grip" }] });
  return [B, A, g2, g1].map((x) => (x ? x.svg : "")).join(""); }));   // far to near
// 33 (33a): MORNING on the bottom step of the stairs (nose at z 2.9, riser 0.19 -> the first tread y 0.19) at [2.35, 2.75], the guards taped low in the foreground (back view)
CELLS.push(cellOf("33 (33a) basement: MORNING on the stairs", "33a", 0.5, 1.0, 80.0, (K) => {
  const M = stand(K, "morning", 2.35, 2.75, { mode: "morning", pool: [2.3, 1.4, 2.0, 2.5], q: 0.5, e: { shock: 0.8, brow: 0.9, mouth: "gasp", look: [0.4, 0.3] }, arms: [{ to: [-170, -380], elbow: [-170, -480], pose: "open" }, { to: [150, -520], elbow: [180, -420], pose: "hold", bar: { d: 34, fill: "#101018" } }] }, 0.19);
  const a = stand(K, "guard", 0.35, 4.55, { ...BASE, back: true, q: 0, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, turn: 0.5, mouth: "open" } });
  const b = stand(K, "guard2", 1.25, 4.10, { ...BASE, back: true, q: 0, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", e: { tape: 1, mouth: "pant", turn: -0.4 } });
  return (M ? M.svg : "") + (b ? b.svg : "") + (a ? a.svg : ""); }));
// 35b: the older GUARD (d.older), front (q 0.15), head 720 px, plain dark; the set's key pool is at screen (900, 800) r 800 (the set puts it on screen RIGHT; the people spec asks for his right = screen left)
CELLS.push(cellOf("35b plain: the older guard shakes his head", "35b", 0.5, 0.9, 87.0, () => {
  const who = "guard", k = P.kFor(who, 720), g = P.geo(who), cx = 540, cy = 980, feet = cy - g.hc * k;
  LOG.push(`${CUR}  guard (older): head 720 px, k ${n(k * 1000) / 1000}, head centre (${cx}, ${cy}), chin y ${Math.round(cy + g.hh * 1.02 * k)}`);
  return at(P.cast(who, { k, older: 1, q: 0.15, e: { turn: -0.15, lid: 0.35, brow: 0.3, mouth: "line", look: [0, 0.35] }, still: false, breathP: 3, breathK: 1, grade: { mode: "plain", pool: [(900 - cx) / k, (800 - feet) / k, 800 / k] } }), cx, feet, k); }));
// 37 (37b start): ISABELLA's full-length painting on the set's canvas (0.81 x 1.90 m, bottom [0, 1.04, 3.99], top [0, 2.94, 3.99]), clipped to the canvas; candle 0.9 (1.5 s into the shot)
CELLS.push(cellOf("37 (37b) Isabella in her frame", "37b", 0, 0, 93.4 + 1.5, (K) => {
  const R = P.isabellaRect(), a = proj(K, [-0.405, 1.99, 3.99]), b = proj(K, [0.405, 1.99, 3.99]), c0 = proj(K, [0, 1.04, 3.99]), c1 = proj(K, [0, 2.94, 3.99]);
  if (!a || !b || !c0 || !c1) return ""; const kh = (c0[1] - c1[1]) / (R.y1 - R.y0), kw = (b[0] - a[0]) / (R.x1 - R.x0), k = kh, cx = (a[0] + b[0]) / 2, head = 2.05 * P.HD.isabella.hh * k;
  LOG.push(`${CUR}  isabella: k ${n(k * 1000) / 1000} (by width ${n(kw * 1000) / 1000}), head ${Math.round(head)} px, canvas ${Math.round(b[0] - a[0])} x ${Math.round(c0[1] - c1[1])} px`);
  const svg = at(P.isabella({ k, candle: 0.9 }), cx, c0[1] - R.y1 * k, k);
  return clip("isa", n(cx - (R.x1 - R.x0) / 2 * k), n(c1[1]), n((R.x1 - R.x0) * k), n(c0[1] - c1[1]), svg); }));
export const CELLS_ = CELLS;
export const FRAME0 = [SHOT1(0.6)];
export const STRIP = Array.from({ length: 8 }, (_, i) => SHOT1(i * 2.3 / 7));
const PARTS = { frame0: FRAME0, strip: STRIP, cast: CELLS };
const SEL = (process.env.GH_PART || "frame0,strip,cast").split(",");
const ALL = SEL.flatMap((p) => PARTS[p].map((c) => ({ part: p, ...c })));
export const PANELS = ALL;
export const DUR = ALL.length;
export const TIMELINE = ALL.map((c, i) => ({ id: `${c.part}-${i}`, at: i, end: i + 1 }));
export function draw(t) { const i = Math.min(ALL.length - 1, Math.max(0, Math.floor(t + 1e-6))); setInk(1); return wrap(ALL[i].fn()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process"), fs = await import("node:fs");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-heist/design/";
  if (process.env.GH_MEASURE) { for (const c of ALL) { setInk(1); c.fn(); } console.log(LOG.join("\n")); process.exit(0); }
  fs.mkdirSync(outDir, { recursive: true });
  const PY = `
import sys, os, re, json, subprocess
from PIL import Image, ImageDraw, ImageFont
part, d, outDir, labels = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
def font(k):
    try: return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", k)
    except Exception: return ImageFont.load_default()
def still(i):
    src = [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith("-%d.00.png" % i) and not f.startswith("fin")][0]
    o = "%s/fin-%d.png" % (d, i)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    return Image.open(o).convert("RGB")
ims = [still(i) for i in range(len(labels))]
def grid(ims, labs, W, H, COLS, name, fs=15, cut=60):
    PAD, LAB = 8, 30
    rows = (len(ims) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(zip(labs, ims)):
        x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 7), lab[:cut], fill=(242, 234, 210), font=font(fs))
    sheet.save("%s/%s" % (outDir, name), quality=88); print("wrote", "%s/%s" % (outDir, name), sheet.size)
if part == "frame0": ims[0].save("%s/frame0-full-v2.jpg" % outDir, quality=92); print("wrote frame0-full-v2.jpg", ims[0].size)
elif part == "strip": grid(ims, labels, 270, 480, 8, "frame0-strip-v2.jpg", 13, 18)
elif part == "cast":
    grid(ims, labels, 360, 640, 5, "cast-in-sets-v2.jpg", 14, 44)
    grid(ims, labels, 270, 480, 7, "phone-v2.jpg", 11, 34)
`;
  const LOGP = [];
  for (const part of SEL) {
    const dir = `out/gh-combined/${part}`, cells = PARTS[part], m = cells.length; fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/heist/gh-combined-sheet.mjs", `out/gh-combined-${part}.mp4`, "--stills", Array.from({ length: m }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, GH_PART: part } }); if (r.status) process.exit(r.status);
    const p = spawnSync("python3", ["-I", "-c", PY, part, dir, outDir, JSON.stringify(cells.map((x) => x.label))], { stdio: "inherit" }); if (p.status) process.exit(p.status);
  }
}
