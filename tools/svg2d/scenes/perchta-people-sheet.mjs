// Frau Perchta, the family rigs: design sheets (T3, 2 Dec 2026). One module; the env var PPSHEET picks what the page shows (labels live only on sheets):
//   PPSHEET=turnaround  sheet "family-turnaround": Leni, Sepp, Mama x front / true 3/4 / side / back x warm + moon, on mid grey
//   PPSHEET=poses-bed | poses-up   sheets "family-poses-bed" / "family-poses-up" (one pose per 640 px cell); also phone (turnaround at 360 wide), join:leni|sepp|mama (head-join strips). Older line: every pose preset of "Poses by shot", labelled with its shot number(s)
//   PPSHEET=faces       sheet "family-faces": every expression in the spec, big
//   PPSHEET=join:leni|sepp|mama  head-join proof: 12 frames sweeping headTurn / headTilt / headNod through their full range
//   PPSHEET=phone       the turnaround sheet scaled to 360 px wide
//   PPSHEET=love        the three love details per character, close
// Render (repo root; a still is named <out>-<t>.png, here t = 0.5):
//   PPSHEET=turnaround node tools/svg2d/render.mjs tools/svg2d/scenes/perchta-people-sheet.mjs /tmp/claude-0/perchta/people/x.mp4 --stills 0.5 --dir /tmp/claude-0/perchta/people
import * as P from "../lib/legend-perchta.mjs";
import * as S from "../lib/legend-perchta-sets.mjs";
const MODE = process.env.PPSHEET || "turnaround";
export const FPS = 30, DUR = 4;
const BG = "#8d8b94", CW = 640;
// one pose per cell, cells 640 px wide, heads 200 px or more, NO text inside the art (labels sit under the cells)
const CELL_H = { turnaround: 1700, bed: 800, up: 1900, faces: 640 };
const LAB = 64;
const jm = /^join:(\w+)/.exec(MODE);
const SIZES = { turnaround: [4 * CW, 6 * (CELL_H.turnaround + LAB)], "poses-bed": [4 * CW, 3 * (CELL_H.bed + LAB)], "poses-up": [4 * CW, 5 * (CELL_H.up + LAB)], faces: [4 * CW, 5 * (CELL_H.faces + LAB)], phone: [360, Math.round(6 * (CELL_H.turnaround + LAB) * 360 / (4 * CW))], love: [2100, 1540] };
const [W0, H0] = jm ? [6 * 440, 2 * (580 + 40)] : SIZES[MODE] || SIZES.turnaround;
export const W = W0, H = H0;
const T = 2.0;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const txt = (x, y, s, sz = 17, w = 400, fill = "#15111d", anchor = "start") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const cellBox = (x, y, w, h, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${inner}</svg>`;
const who = { leni: P.leni, sepp: P.sepp, mama: P.mama };
const NAMES = { leni: "Leni", sepp: "Sepp", mama: "Mama" };
const KS = { leni: 10, sepp: 10, mama: 9.6 };   // px per cm: Leni's head is 21 cm = 214 px, Sepp's 22 cm = 224 px, Mama's 21 cm = 202 px
let CID = 0;
const label = (x, y, a, b) => txt(x + 10, y + 26, a, 20, 700) + txt(x + 10, y + 52, b, 16, 400);

function turnaround() {
  const ch = CELL_H.turnaround, views = [["front", "front"], ["3q", "true 3/4"], ["side", "side"], ["back", "back"]];
  let b = rect(0, 0, W, H, BG);
  const rows = [];
  for (const w of ["leni", "sepp", "mama"]) for (const lt of ["warm", "moon"]) rows.push([w, lt]);
  rows.forEach(([w, lt], r) => views.forEach(([v, vn], c) => {
    const x = c * CW, y = r * (ch + LAB), k = KS[w];
    const inner = rect(0, 0, CW, ch, BG) + `<line x1="20" y1="${ch - 40}" x2="${CW - 20}" y2="${ch - 40}" stroke="#6f6d77" stroke-width="2"/>` + who[w]({ x: CW / 2, y: ch - 40, k, view: v, light: lt, key: -1 }, T).svg;
    b += cellBox(x, y, CW, ch, inner) + label(x, y + ch, `${NAMES[w]} - ${vn}`, lt === "warm" ? "warm light" : "moon light");
  }));
  return b;
}

// ---- poses.  [pose, shots, light, extra st, label]
const L_BED = [["bed-freeze", "1", "moon", {}], ["quilt-up", "3", "moon", { quiltUp: 1 }], ["eyes-to-sepp", "5, 14-16", "moon", {}], ["bed-pretend", "12", "moon", {}], ["hold-breath", "13", "moon", {}], ["the-idea", "17", "moon", {}]];
const S_BED = [["asleep", "5, 12, 13", "moon", {}], ["quilt-back", "14", "moon", {}], ["belly-close", "15 (belly out, dome 14)", "moon", {}], ["belly-close", "15 (belly in, dome 9)", "moon", { dome: 9 }], ["stiff", "16", "moon", {}], ["the-tap", "19", "moon", {}]];
const L_UP = [["seated-supper", "6, 10", "warm", {}], ["at-door", "11", "warm", {}], ["out-of-bed", "18a (i) sitting on the bed edge", "moon", { part: "sit" }], ["out-of-bed", "18a (ii) the first step", "moon", { part: "step" }], ["window-reach", "18b", "moon", { cloud: 1 }], ["turn", "18c", "moon", {}], ["bowl-up", "18d  Please", "moon", { say: "please" }], ["the-wait", "19  Here!", "moon", { say: "here" }], ["the-stare", "21", "warm", {}]];
const S_UP = [["supper-slump", "6", "warm", {}], ["fish-poke", "10", "warm", {}], ["stool-tiptoe", "11a", "warm", {}], ["caught", "11b drawing 1: eyes to the door", "warm", {}], ["caught", "11b drawing 2: wink and grin", "warm", { expr: "S-caught2" }], ["morning", "20", "warm", {}], ["bowl-push", "21", "warm", {}]];
const M_UP = [["pot-bang", "6a", "warm", {}], ["ladling", "6b", "warm", {}], ["ladle-point", "6c", "warm", {}], ["set-bowl", "8", "moon", { rim: "#ffc46b", setBowl: 0.35 }]];
const SEATED = new Set(["seated-supper", "the-stare", "supper-slump", "fish-poke", "morning", "bowl-push"]);
const QCOL = { leni: ["#3a4aa8", "#b8b0e0"], sepp: ["#2f8a9a", "#8fd0d8"] };
// a stand-in quilt drawn from the data the rig returns (the real one belongs to the sets lib): check pattern 9 cm, band lining #cdd9f7
function quiltStandIn(wn, r, k, floorY) {
  const q = r.quilt, E = r.quiltEdge, id = `qp${CID++}`, [c1, c2] = QCOL[wn], cell = 9 * k;
  let pts, out = `<pattern id="${id}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse"><rect width="${cell * 2}" height="${cell * 2}" fill="${c2}"/><rect width="${cell}" height="${cell}" fill="${c1}"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="${c1}"/></pattern>`;
  const bottom = floorY;
  if (wn === "leni") { const top = E.slice(1); pts = [...top, [top[top.length - 1][0], bottom], [top[0][0], bottom]]; }
  else if (q.mound.length > 6) { pts = [...q.mound, ...E.slice(0).reverse()]; }
  else { const top = E.slice(1); pts = [...top, [top[top.length - 1][0], bottom], [top[0][0], bottom]]; }
  out += `<path d="M${pts.map((p) => p.join(",")).join(" L")} Z" fill="url(#${id})" stroke="#15111d" stroke-width="3" stroke-linejoin="round"/><path d="M${pts.map((p) => p.join(",")).join(" L")} Z" fill="#0b0716" opacity="0.18" clip-path="none"/>`;
  if (q.bandPts) out += `<path d="M${q.bandPts.map((p) => p.join(",")).join(" L")}" fill="none" stroke="#15111d" stroke-width="${+q.bandWidth + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${q.bandPts.map((p) => p.join(",")).join(" L")}" fill="none" stroke="${q.lining}" stroke-width="${q.bandWidth}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (q.dome && !q.bareDome) out += "";
  return out;
}
function poseCell(wn, [pose, shots, lt, extra], x, y, ch, bed) {
  const k = KS[wn], fy = bed ? ch - 90 : ch - 40, fx = bed ? (wn === "leni" ? CW / 2 - 40 : pose === "belly-close" ? 150 : CW / 2) : wn === "mama" ? 200 : pose === "window-reach" ? 500 : /^(bowl-up|the-wait)$/.test(pose) ? 170 : /^(turn|out-of-bed|seated-supper|the-stare|supper-slump|fish-poke|morning|bowl-push)$/.test(pose) ? 230 : CW / 2;
  const st = { x: fx, y: fy, k, pose, light: lt, key: -1, ...extra };
  const r = who[wn](st, T);
  let inner = rect(0, 0, CW, ch, BG);
  if (bed) {
    inner += `<rect x="0" y="${fy}" width="${CW}" height="${ch - fy}" fill="#6f6d77"/><line x1="0" y1="${fy}" x2="${CW}" y2="${fy}" stroke="#4a4852" stroke-width="3"/>` + (r.pillow || "") + r.svg + quiltStandIn(wn, r, k, fy + 70) + r.over;
  } else {
    inner += `<line x1="20" y1="${fy}" x2="${CW - 20}" y2="${fy}" stroke="#6f6d77" stroke-width="2"/>`;
    const si = P.standIns(wn, pose, r.debug.phi ?? 0);
    inner += P.place({ x: fx, y: fy, k }, si);
    if (SEATED.has(pose)) { const ph = (r.debug.phi ?? 0) * Math.PI / 180; inner += S.bowl(fx + 40 * Math.sin(ph) * k, fy - 75 * k, k, { state: pose === "the-stare" || pose === "morning" || pose === "bowl-push" ? "clean" : "full" }); }
    inner += r.svg;
  }
  return cellBox(x, y, CW, ch, inner) + label(x, y + ch, `${NAMES[wn]} - ${pose}`, `shot ${shots} - ${lt === "warm" ? "warm" : "moon"}`);
}
function posesSheet(list, ch, bed) {
  let b = rect(0, 0, W, H, BG);
  list.forEach(([w, p], i) => { b += poseCell(w, p, (i % 4) * CW, Math.floor(i / 4) * (ch + LAB), ch, bed); });
  return b;
}
// ---- faces
const EXPRS = { leni: [["L-freeze", "1"], ["L-over-edge", "3, 5, 14-16"], ["L-hold", "13"], ["L-idea", "17"], ["L-plead", "18, 19"], ["L-watch", "6, 10, 11"], ["L-stare", "21"]], sepp: [["S-pout", "6, 10"], ["S-idea", "10 end"], ["S-bliss", "11"], ["S-caught", "11 drawing 1"], ["S-caught2", "11 drawing 2"], ["S-asleep", "5, 12, 13"], ["S-terror", "14-16, 19"], ["S-empty", "20, 21"]], mama: [["M-tired", "6 ladling"], ["M-strict", "6 L05"], ["M-soft", "6 +0.4 s"], ["M-careful", "8"], ["M-shiver", "8 end"]] };
const COLD = new Set(["L-hold", "S-terror", "S-asleep", "L-freeze", "L-over-edge", "L-idea", "L-plead"]);
function faceCell(wn, key, x, y, ch, lt) {
  const k = 15, base = { k, view: 14, light: lt, key: -1, expr: key, pose: "stand" }, a = who[wn]({ ...base, x: 0, y: 0 }, T).anchors;
  const ex = key === "M-shiver" ? { cloud: 1 } : {};
  const r = who[wn]({ ...base, ...ex, x: CW / 2 - a.head[0], y: ch * 0.5 - a.head[1] }, T);
  return cellBox(x, y, CW, ch, rect(0, 0, CW, ch, BG) + r.svg);
}
function faces() {
  const ch = CELL_H.faces; let b = rect(0, 0, W, H, BG), i = 0;
  for (const w of ["leni", "sepp", "mama"]) for (const [key, shots] of EXPRS[w]) {
    const x = (i % 4) * CW, y = Math.floor(i / 4) * (ch + LAB), lt = w === "mama" ? "warm" : COLD.has(key) ? "moon" : "warm";
    b += faceCell(w, key, x, y, ch, lt) + label(x, y + ch, `${NAMES[w]} - ${key}`, `shot ${shots} - ${lt}`); i++;
  }
  return b;
}
// ---- head-join strips
export const JOIN = (n) => { const turn = [-60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60, 60][n], tilt = n % 2 ? 25 : -25, nod = [30, -20, 30, -20, 15, 0, 15, -20, 30, -20, 30, -20][n]; return { headTurn: turn, headTilt: tilt, headNod: nod }; };
function join(wn) {
  const cw = 440, ch = 580, k = wn === "mama" ? 9.6 : 10;
  let b = rect(0, 0, W, H, BG);
  for (let i = 0; i < 12; i++) {
    const j = JOIN(i), probe = who[wn]({ x: 0, y: 0, k, view: "front", light: "warm", ...j }, T), col = probe.anchors.collar;
    const r = who[wn]({ x: cw / 2 - col[0], y: ch * 0.66 - col[1], k, view: "front", light: "warm", ...j }, T), x = (i % 6) * cw, y = Math.floor(i / 6) * (ch + 40);
    b += cellBox(x, y, cw, ch, rect(0, 0, cw, ch, BG) + r.svg) + txt(x + cw / 2, y + ch + 26, `turn ${j.headTurn} tilt ${j.headTilt} nod ${j.headNod}`, 18, 600, "#15111d", "middle");
  }
  return b;
}
function love() {
  // close views of the three details per character
  const cw = 350, ch = 480, lab = 62;
  let b = rect(0, 0, W, H, BG);
  const cells = [
    ["leni", "1 left braid half undone, ribbon untied 12 cm", { view: "3q", k: 4.2, focus: [0, -112] }],
    ["leni", "2 let-down hem crease 5 cm above the hem; cuffs turned back once", { view: "front", k: 5.0, focus: [0, -50], tilt: 0 }],
    ["leni", "3 toes curl off the cold boards, breath cloud (window reach)", { pose: "window-reach", view: -150, cloud: 1, k: 3.4, focus: [0, -70], tiptoe: 1 }],
    ["sepp", "1 button 4 on a longer thread, swinging, over the belly gap", { view: "3q", k: 6.0, focus: [0, -66], button4: 25, bellyJiggle: 0.6 }],
    ["sepp", "2 the missing front tooth in every grin", { view: "front", k: 12.5, focus: [0, -103], grin: 1, headOnly: 1 }],
    ["sepp", "3 drop-seat flap, one button undone, corner hanging 3 cm", { view: "back", k: 6.0, focus: [0, -62] }],
    ["mama", "1 floury handprint on the apron at her right hip", { view: "3q", k: 5.2, focus: [0, -90] }],
    ["mama", "2 the loose copper-and-grey strand (blown up by `blow`)", { view: "front", k: 11, focus: [0, -150], blow: 0.6, headOnly: 1 }],
    ["mama", "3 dish towel: shoulder, held on the pot handle (pot-bang), off the shoulder", { pose: "pot-bang", view: "3q", k: 3.4, focus: [0, -100], towelOff: 1 }],
  ];
  cells.forEach(([w, label, o], i) => {
    const c = i % 6, r = Math.floor(i / 6), x = c * cw, y = r * (ch + lab);
    // ids stay unique across the whole page (one resetIds per page in draw)
    const k = o.k, st = { x: cw / 2, y: ch / 2 - o.focus[1] * k, k, light: "warm", key: -1, ...o };
    const r2 = who[w](st, T);
    b += cellBox(x, y, cw, ch, rect(0, 0, cw, ch, BG) + r2.svg) + txt(x + 8, y + ch + 22, `${NAMES[w]} love ${label.split(" ")[0]}`, 15, 700) + txt(x + 8, y + ch + 42, label.slice(label.indexOf(" ") + 1).slice(0, 52), 12, 400) + txt(x + 8, y + ch + 58, label.slice(label.indexOf(" ") + 1).slice(52, 104), 12, 400);
  });
  return b;
}
export function draw(t) {
  const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${S.defs()}${b}</svg>`;
  P.resetIds(); S.resetIds();
  if (MODE === "turnaround") return wrap(turnaround());
  if (MODE === "poses-bed") return wrap(posesSheet([...L_BED.map((p) => ["leni", p]), ...S_BED.map((p) => ["sepp", p])], CELL_H.bed, true));
  if (MODE === "poses-up") return wrap(posesSheet([...L_UP.map((p) => ["leni", p]), ...S_UP.map((p) => ["sepp", p]), ...M_UP.map((p) => ["mama", p])], CELL_H.up, false));
  if (MODE === "faces") return wrap(faces());
  if (MODE === "love") return wrap(love());
  if (jm) return wrap(join(jm[1]));
  if (MODE === "phone") return wrap(`<g transform="scale(${360 / (4 * CW)})">${turnaround()}</g>`);
  return wrap(turnaround());
}
