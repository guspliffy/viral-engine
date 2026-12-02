// Frau Perchta, the family rigs: design sheets (T3, 2 Dec 2026). One module; the env var PPSHEET picks what the page shows (labels live only on sheets):
//   PPSHEET=turnaround  sheet "family-turnaround": Leni, Sepp, Mama x front / true 3/4 / side / back x warm + moon, on mid grey
//   PPSHEET=poses       sheet "family-poses": every pose preset of "Poses by shot", labelled with its shot number(s)
//   PPSHEET=faces       sheet "family-faces": every expression in the spec, big
//   PPSHEET=join:leni|sepp|mama  head-join proof: 12 frames sweeping headTurn / headTilt / headNod through their full range
//   PPSHEET=phone       the turnaround sheet scaled to 360 px wide
//   PPSHEET=love        the three love details per character, close
// Render (repo root; a still is named <out>-<t>.png, here t = 0.5):
//   PPSHEET=turnaround node tools/svg2d/render.mjs tools/svg2d/scenes/perchta-people-sheet.mjs /tmp/claude-0/perchta/people/x.mp4 --stills 0.5 --dir /tmp/claude-0/perchta/people
import * as P from "../lib/legend-perchta.mjs";
const MODE = process.env.PPSHEET || "turnaround";
export const FPS = 30, DUR = 4;
const BG = "#8d8b94";
const SIZES = { turnaround: [1260, 3830], poses: [2040, 3360], faces: [2020, 1900], phone: [360, 1090], love: [2100, 1540] };
const jm = /^join:(\w+)/.exec(MODE);
const [W0, H0] = jm ? [2640, 440] : SIZES[MODE] || [1260, 3830];
export const W = W0, H = H0;
const T = 2.0;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const txt = (x, y, s, sz = 17, w = 400, fill = "#15111d", anchor = "start") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const cellBox = (x, y, w, h, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${inner}</svg>`;
const who = { leni: P.leni, sepp: P.sepp, mama: P.mama };
const NAMES = { leni: "Leni", sepp: "Sepp", mama: "Mama" };

function turnaround() {
  const cw = 315, ch = 590, lab = 36, pad = 0, k = 3.2, views = [["front", "front"], ["3q", "true 3/4"], ["side", "side"], ["back", "back"]];
  let b = rect(0, 0, 1260, 3830, BG);
  const rows = [];
  for (const w of ["leni", "sepp", "mama"]) for (const lt of ["warm", "moon"]) rows.push([w, lt]);
  rows.forEach(([w, lt], r) => views.forEach(([v, vn], c) => {
    const x = c * cw, y = r * (ch + lab);
    P.resetIds();
    const inner = rect(0, 0, cw, ch, BG) + `<line x1="10" y1="${ch - 24}" x2="${cw - 10}" y2="${ch - 24}" stroke="#6f6d77" stroke-width="1"/>` + who[w]({ x: cw / 2, y: ch - 24, k, view: v, light: lt, key: -1 }, T).svg;
    b += cellBox(x, y, cw, ch, inner) + txt(x + cw / 2, y + ch + 24, `${NAMES[w]} - ${vn} - ${lt}`, 15, 600, "#15111d", "middle");
  }));
  return b;
}

// ---- poses
const L_POSES = [["bed-freeze", "1", "moon", {}], ["quilt-up", "3", "moon", { quiltUp: 1 }], ["eyes-to-sepp", "5", "moon", {}], ["seated-supper", "6, 10", "warm", {}], ["at-door", "11", "warm", {}], ["bed-pretend", "12", "moon", {}], ["hold-breath", "13", "moon", {}], ["the-idea", "17", "moon", {}], ["out-of-bed", "18a", "moon", {}], ["window-reach", "18b", "moon", { cloud: 1 }], ["turn", "18c", "moon", {}], ["bowl-up", "18d", "moon", {}], ["the-wait", "19", "moon", {}], ["the-stare", "21", "warm", {}]];
const S_POSES = [["asleep", "5, 12, 13", "moon", {}], ["supper-slump", "6", "warm", {}], ["fish-poke", "10", "warm", {}], ["stool-tiptoe", "11a", "warm", {}], ["caught", "11b", "warm", {}], ["quilt-back", "14", "moon", {}], ["belly-close", "15", "moon", {}], ["stiff", "16", "moon", {}], ["the-tap", "19", "moon", {}], ["morning", "20", "warm", {}], ["bowl-push", "21", "warm", {}]];
const M_POSES = [["pot-bang", "6a", "warm", {}], ["ladling", "6b", "warm", {}], ["ladle-point", "6c", "warm", {}], ["set-bowl", "8", "moon", { rim: "#ffc46b", setBowl: 0.35 }]];
const BEDS = new Set(["bed-freeze", "quilt-up", "eyes-to-sepp", "bed-pretend", "hold-breath", "the-idea", "asleep", "quilt-back", "belly-close", "stiff", "the-tap"]);
function poseCell(wn, [pose, shots, lt, extra], x, y, cw, ch, k) {
  P.resetIds();
  const bed = BEDS.has(pose), fy = bed ? ch - 120 : ch - 26, fx = bed ? cw / 2 - 70 : cw / 2;
  const st = { x: fx, y: fy, k: bed ? 3.5 : k, pose, light: lt, key: -1, ...extra };
  const r = who[wn](st, T);
    let inner = rect(0, 0, cw, ch, BG);
  if (bed) {
    const kk = st.k, E = r.quiltEdge, q = E.map((p) => `${p[0]},${p[1]}`).join(" L");
    inner += `<rect x="0" y="${fy}" width="${cw}" height="${ch - fy}" fill="#6f6d77"/>` + `<rect x="${fx - 38 * kk}" y="${fy - 12 * kk}" width="${60 * kk}" height="${12 * kk}" rx="${3 * kk}" fill="#b7b3c2" opacity="0.8"/>`;
    inner += r.svg + `<path d="M${E[0][0] - 40},${fy} L${q} L${E[E.length - 1][0] + 80},${E[E.length - 1][1]} L${E[E.length - 1][0] + 80},${fy} Z" fill="#5f6b92" stroke="#2a2630" stroke-width="1.5" opacity="0.92"/>` + r.over;
    if (wn === "sepp" && r.quiltEdge) inner += `<text x="${fx + 52 * kk}" y="${fy - 30 * kk}" font-size="11" fill="#15111d" font-family="DejaVu Sans" text-anchor="middle">belly dome 14 high (quilt: sets lib)</text>`;
  } else {
    const vv = typeof st.view === "number" ? st.view : null;
    inner += `<line x1="10" y1="${fy}" x2="${cw - 10}" y2="${fy}" stroke="#6f6d77"/>`;
    const si = P.standIns(wn, pose, r.debug.phi ?? 0);
    inner += P.place({ x: fx, y: fy, k }, si) + r.svg;
  }
  return cellBox(x, y, cw, ch, inner);
}
function poses() {
  const cw = 340, ch = 480, lab = 54, cols = 6, k = 2.6;
  let b = rect(0, 0, W, H, BG);
  const all = [...L_POSES.map((p) => ["leni", p]), ...S_POSES.map((p) => ["sepp", p]), ...M_POSES.map((p) => ["mama", p])];
  const rowsStart = { leni: 0, sepp: 3, mama: 5 };
  let idx = { leni: 0, sepp: 0, mama: 0 };
  for (const [w, p] of all) {
    const i = idx[w]++, c = i % cols, r = rowsStart[w] + Math.floor(i / cols), x = c * cw, y = r * (ch + lab);
    b += poseCell(w, p, x, y, cw, ch, k) + txt(x + 8, y + ch + 22, `${NAMES[w]} - ${p[0]}`, 16, 700) + txt(x + 8, y + ch + 42, `shot ${p[1]} - ${p[2] === "warm" ? "warm" : "moon"}${p[3].rim ? " + dusk rim" : ""}`, 14, 400);
  }
  return b;
}
// ---- faces
const EXPRS = { leni: [["L-freeze", "1"], ["L-over-edge", "3, 5, 14-16"], ["L-hold", "13"], ["L-idea", "17"], ["L-plead", "18, 19"], ["L-watch", "6, 10, 11"], ["L-stare", "21"]], sepp: [["S-pout", "6, 10"], ["S-idea", "10 end"], ["S-bliss", "11"], ["S-caught", "11"], ["S-asleep", "5, 12, 13"], ["S-terror", "14-16, 19"], ["S-empty", "20, 21"]], mama: [["M-tired", "6 ladling"], ["M-strict", "6 L05"], ["M-soft", "6 +0.4 s"], ["M-careful", "8"], ["M-shiver", "8 end"]] };
function faceCell(wn, key, x, y, cw, ch, lt) {
  const k = 9.5, base = { k, view: 14, light: lt, key: -1, expr: key, pose: "stand" };
  P.resetIds(); const a = who[wn]({ ...base, x: 0, y: 0 }, T).anchors;
  P.resetIds();
  const ex = key === "M-shiver" ? { cloud: 1 } : {}, extra2 = key === "S-pout" ? { } : {};
  const r = who[wn]({ ...base, ...ex, x: cw / 2 - a.head[0], y: ch * 0.53 - a.head[1] }, T);
  return cellBox(x, y, cw, ch, rect(0, 0, cw, ch, BG) + r.svg);
}
function faces() {
  const cw = 285, ch = 330, lab = 44, cols = 7;
  let b = rect(0, 0, W, H, BG);
  ["leni", "sepp", "mama"].forEach((w, r) => EXPRS[w].forEach(([key, shots], c) => {
    const x = c * cw, y = r * (ch + lab + 24);
    b += faceCell(w, key, x, y, cw, ch, w === "mama" ? "warm" : key === "L-hold" || key === "S-terror" || key === "S-asleep" || key === "L-freeze" || key === "L-over-edge" || key === "L-idea" || key === "L-plead" ? "moon" : "warm");
    b += txt(x + cw / 2, y + ch + 22, `${NAMES[w]} - ${key}`, 16, 700, "#15111d", "middle") + txt(x + cw / 2, y + ch + 40, `shot ${shots}`, 13, 400, "#15111d", "middle");
  }));
  return b;
}
// ---- head-join strips
export const JOIN = (n) => { const turn = [-60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60, 60][n], tilt = n % 2 ? 25 : -25, nod = [30, -20, 30, -20, 15, 0, 15, -20, 30, -20, 30, -20][n]; return { headTurn: turn, headTilt: tilt, headNod: nod }; };
function join(wn) {
  const cw = 220, ch = 420, k = 5.6;
  let b = rect(0, 0, W, H, BG);
  for (let i = 0; i < 12; i++) {
    P.resetIds();
    const j = JOIN(i), probe = who[wn]({ x: 0, y: 0, k, view: "front", light: "warm", ...j }, T);
    const col = probe.anchors.collar;
    P.resetIds();
    const r = who[wn]({ x: cw / 2 - col[0], y: ch * 0.62 - col[1], k, view: "front", light: "warm", ...j }, T);
    b += cellBox(i * cw, 0, cw, ch, rect(0, 0, cw, ch, BG) + r.svg) + txt(i * cw + cw / 2, ch + 18, `turn ${j.headTurn} tilt ${j.headTilt} nod ${j.headNod}`, 12, 600, "#15111d", "middle");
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
    P.resetIds();
    const k = o.k, st = { x: cw / 2, y: ch / 2 - o.focus[1] * k, k, light: "warm", key: -1, ...o };
    const r2 = who[w](st, T);
    b += cellBox(x, y, cw, ch, rect(0, 0, cw, ch, BG) + r2.svg) + txt(x + 8, y + ch + 22, `${NAMES[w]} love ${label.split(" ")[0]}`, 15, 700) + txt(x + 8, y + ch + 42, label.slice(label.indexOf(" ") + 1).slice(0, 52), 12, 400) + txt(x + 8, y + ch + 58, label.slice(label.indexOf(" ") + 1).slice(52, 104), 12, 400);
  });
  return b;
}
export function draw(t) {
  const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`;
  P.resetIds();
  if (MODE === "turnaround") return wrap(turnaround());
  if (MODE === "poses") return wrap(poses());
  if (MODE === "faces") return wrap(faces());
  if (MODE === "love") return wrap(love());
  if (jm) return wrap(join(jm[1]));
  if (MODE === "phone") return wrap(`<g transform="scale(${360 / 1260})">${turnaround()}</g>`);
  return wrap(turnaround());
}
