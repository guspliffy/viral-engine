// Lake Bodom (true crime short): THE PEOPLE LIBRARY (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-PEOPLE.md).
// Built ON crime-heist-rio-people.mjs (unchanged): its fig() / head() / armS / idle / sheetEye are reused. The Bodom people are registered into
// the kit's head table (HR.HDATA) under a CARRIER id (h1 men, h4 girls) only for the length of one call, then the table is restored.
//
// USAGE   import * as B from "./crime-bodom-people.mjs";   B.setTime(t);   svg = B.cast("nils", { q: 0.7, k, variant, pose, e, arms ... })
//   ids        nils | maila | seppo | anja | carpenter | p1 | p2 | boy1 | boy2 | judge1 | judge2 | judge3 | conscript | on1..on6 | killer
//   cast(id, o)   o.k draw scale (1 = H 760 for Nils; the card is feet at y 0, origin x = body centre), o.q view (0 front, +-0.7 true 3/4),
//                 o.side 1 profile, o.back true, o.variant "tent" | "hospital" | "old62" (nils; "old62suit" = shots 6/31), o.pose name of POSES[id],
//                 o.e face (see FACES: blink, look, lid, brow, shock, mouth, turn, ...), o.tilt, o.walk (phase 0..1), o.arms [l, r] (fig arms:
//                 "down" | { fk: [upper deg, elbow deg, bend, ...], pose: open|grip|palm|point|pinch|hold }), o.hat false to leave the hat off.
//   headPx(id, k)  chin-to-crown px at scale k.      H(id) body height in card px.      FACES[id] = [[label, e], ...]     POSES[id] = { name: opts }
//   POSES.nils.rest|laugh|asleep ...  every id has 3 acting poses.   setTime(t): clip time (seconds) for idle (blink, breath, dart, sway).
//   foot({ H, view: top|side|sole, curl, sk, toes })   bare foot, length 0.152 H, width 0.058 H, ankle 0.036 H (origin = heel centre, toes -y in top view).
//   bag(id, { H, k, breath })   sleeping bag (quilted, turned-back flannel band; width 0.42 H; origin = collarbone centre, runs +y).
//   sleeper(id, { k, t })  head + collar + bag + hands as the row shows it (origin = bag top centre, head above).  sleepRow({ t, k })  the row of 4.
//   Parts   quiff(hw,hh,o) flatCap(hw,hh,o) helmet(hw,hh) bandage(hw,hh) handcuffs(o) peakCap(hw,hh,o) kerchief(hw,hh)  (head-local svg, origin = skull centre,
//           crown y = -1.13 hh, chin y = +1.02 hh, units = the kit's head px at H 760: hh = H / 13.12).
//   Killer  K1(o) shadow on canvas: o.t (0..2.6, shot 1 keys) o.canvas colour o.scale; origin = hip-cut line, y up. K2(o) boots (o.phase 0..1 of a step),
//           K3(o) gloved hand (o.t 0..2.4), K4(o) figure at the tent (o.t), K5(o) memory figure (o.push 0..1, o.dim), K6(o) blond man (back, o.walk),
//           kiosk(o) silhouette.  Sizes at default scale = the spec's px (K1 780 hip to crown, K2 700, K3 330 wide, K4 660, K5 640 (o.px), K6 card units: scale px/H("killer")).
//   Moves   M[1..11](u, o) -> svg at u in 0..1 (the move's own time); MOVES[i] = { name, dur (s), who }. Whole-figure lean is a rotation about the hips
//           (the rig has no spine): OPEN for the director.
//   Props that SETS owns (shoes, bikes, binoculars, tent, key, swab) are grey placeholder boxes (ph()) at the spec size, only where a pose needs a contact.
// Deterministic: clip time + hash seeds only.
import * as HR from "./crime-heist-rio-people.mjs";
import { mix, n, clamp, lerp } from "./oldcel.mjs";
import { attachedArm, logArm, logHand } from "./limbs.mjs";
import { logProp, logFoot, surface } from "./contacts.mjs";
export { setScale, grade, rim, lit, silhouette, headPx as kitHeadPx } from "./crime-heist-rio-people.mjs";
export const setTime = (t) => HR.setTime(t);
const INK = "#2c1c18", INK2 = "#120c0e", PI = Math.PI, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const shd = (c) => mix(c, INK, 0.22), skS = (c) => mix(c, "#4a2a1e", 0.35), SK = { nils: "#e9c4a6" };
let K = 1;
const cw = (hh) => (2 / K + 0.008 * 2.05 * hh), P = (pts) => pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" ");
const poly = (pts, fill, w = 1, ex = "") => `<polygon points="${P(pts)}" fill="${fill}" stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" ${ex}/>`;
const path = (d, fill, w = 1, ex = "", st = INK) => `<path d="${d}" fill="${fill}" ${w ? `stroke="${st}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"` : ""} ${ex}/>`;
const line = (d, w, col = INK, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" opacity="${op}"/>`;
let UID = 0; const uid = (p) => `bp${p}${UID++}`;
export const ph = (w, h, label = "") => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#b9b9b9" stroke="#6f6f6f" stroke-width="3" stroke-dasharray="10 6"/><text x="0" y="${-h / 2}" text-anchor="middle" font-size="22" font-family="DejaVu Sans" fill="#555">${label}</text>`;

// ---------------------------------------------------------------- the roster (section 1 numbers; H = rel x 760)
// car = the kit head slot used for the call (h1 men / h4 girls); head fields as the kit's HD; body fields as fig()
const MAN = "h1", GIRL = "h4", H0 = 760;
const R = {
  nils: { car: MAN, rel: 1.0, hwr: 0.70, bw: 0.215, wa: 0.165, hi: 0.185, neckK: 0.46, skull: "oval", chinW: 0.28, jaw: 0.9, sk: "#e9c4a6", iris: "#6f8fa8", hair: "#c9a55e", style: "short", eyeW: 0.43, nose: 1.1, seed: 81100 },
  seppo: { car: MAN, rel: 1.01, hwr: 0.80, bw: 0.275, wa: 0.225, hi: 0.23, neckK: 0.78, skull: "block", chinW: 0.6, jaw: 1.0, sk: "#e2b592", iris: "#7a7a4a", hair: "#4a3528", style: "short", eyeW: 0.45, nose: 0.9, seed: 81200, blush: 0.2 },
  maila: { car: GIRL, rel: 0.91, hwr: 0.76, bw: 0.20, wa: 0.15, hi: 0.19, neckK: 0.42, skull: "heart", chinW: 0.22, jaw: 0.86, sk: "#efcdb2", iris: "#6b4a32", hair: "#2e221f", style: "bob", eyeW: 0.5, seed: 81300, blush: 0.3, fem: 1 },
  anja: { car: GIRL, rel: 0.895, hwr: 0.75, bw: 0.195, wa: 0.15, hi: 0.185, neckK: 0.42, skull: "heart", chinW: 0.24, jaw: 0.88, sk: "#f0ceb6", iris: "#5f8fb8", hair: "#e3c98a", style: "short", eyeW: 0.5, seed: 81400, blush: 0.3, freckles: 1, fem: 1 },
  carpenter: { car: MAN, rel: 0.97, hwr: 0.78, bw: 0.25, wa: 0.23, hi: 0.23, neckK: 0.7, skull: "block", chinW: 0.5, jaw: 1.0, sk: "#d6a47e", iris: "#5a6a72", hair: "#8f8d88", style: "short", eyeW: 0.38, age: 2, mous: "full", mousCol: "#9a968e", mousW: 0.8, seed: 81500 },
  p1: { car: MAN, rel: 0.98, hwr: 0.78, bw: 0.26, wa: 0.24, hi: 0.24, neckK: 0.7, skull: "block", chinW: 0.5, jaw: 1.0, sk: "#d2a07a", iris: "#4a5560", hair: "#8f8a84", style: "short", eyeW: 0.38, age: 2, mous: "full", mousCol: "#9a968e", mousW: 0.9, seed: 81600 },
  p2: { car: MAN, rel: 1.0, hwr: 0.74, bw: 0.22, wa: 0.18, hi: 0.2, neckK: 0.5, skull: "oval", chinW: 0.3, jaw: 0.9, sk: "#e0b090", iris: "#4a3020", hair: "#4a3020", style: "short", eyeW: 0.43, seed: 81700 },
  boy1: { car: MAN, rel: 0.88, hwr: 0.78, bw: 0.19, wa: 0.16, hi: 0.17, neckK: 0.45, skull: "oval", chinW: 0.3, jaw: 0.88, sk: "#e6bf9f", iris: "#5a6a4a", hair: "#6b4a32", style: "short", eyeW: 0.5, seed: 81800, blush: 0.25 },
  boy2: { car: MAN, rel: 0.82, hwr: 0.78, bw: 0.19, wa: 0.16, hi: 0.17, neckK: 0.45, skull: "heart", chinW: 0.3, jaw: 0.86, sk: "#f0c8aa", iris: "#6f8fa8", hair: "#a0623a", style: "short", eyeW: 0.5, seed: 81900, blush: 0.3, freckles: 1 },
  judge1: { car: GIRL, rel: 0.94, hwr: 0.76, bw: 0.21, wa: 0.18, hi: 0.2, neckK: 0.42, skull: "oval", chinW: 0.3, jaw: 0.9, sk: "#e6c0a0", iris: "#4a3a2c", hair: "#aaa7a2", style: "bob", eyeW: 0.38, age: 2, specs: 1, seed: 82000, fem: 1 },
  judge2: { car: MAN, rel: 1.0, hwr: 0.76, bw: 0.25, wa: 0.23, hi: 0.23, neckK: 0.6, skull: "block", chinW: 0.5, jaw: 1.0, sk: "#d8aa88", iris: "#4a3a2c", hair: "#d8aa88", style: "bald", eyeW: 0.38, age: 2, seed: 82100 },
  judge3: { car: MAN, rel: 1.02, hwr: 0.76, bw: 0.25, wa: 0.21, hi: 0.22, neckK: 0.5, skull: "oval", chinW: 0.3, jaw: 0.92, sk: "#dcae8c", iris: "#3a2a20", hair: "#2a2220", style: "short", eyeW: 0.43, seed: 82200 },
  conscript: { car: MAN, rel: 0.97, hwr: 0.76, bw: 0.24, wa: 0.21, hi: 0.22, neckK: 0.5, skull: "oval", chinW: 0.3, jaw: 0.9, sk: "#dcb090", iris: "#5a6a72", hair: "#4a3a2c", style: "short", eyeW: 0.43, seed: 82300 },
  killer: { car: MAN, rel: 1.07, hwr: 0.76, bw: 0.30, wa: 0.25, hi: 0.25, neckK: 0.9, skull: "block", chinW: 0.6, jaw: 1.0, sk: "#8f8484", iris: "#2a2018", hair: "#e0cf9a", style: "short", eyeW: 0.43, seed: 82400 } };
for (let i = 1; i <= 6; i++) R["on" + i] = { ...R.p2, rel: [1.0, 0.98, 1.02, 0.94, 0.95, 0.9][i - 1], hwr: 0.76, bw: [0.25, 0.25, 0.26, 0.21, 0.21, 0.19][i - 1], seed: 82500 + i * 7, hair: ["#6a5a4a", "#4a3a2c", "#7a6a58", "#5a4a3c", "#3a2c24", "#6b4a32"][i - 1], fem: i === 4 || i === 5 ? 1 : 0, car: i === 4 || i === 5 ? GIRL : MAN };
export const CAST = Object.keys(R);
export const H = (id) => H0 * R[id].rel;
const hhOf = (id) => H(id) / 13.12;
export const headPx = (id, k = 1) => 2.05 * hhOf(id) * k;
// head record for the kit
const headRec = (id, v = {}) => { const r = R[id], hh = hhOf(id), sk = v.sk || r.sk, o = { ...r, ...v };
  return { hw: hh * r.hwr, hh, skull: r.skull, chinW: r.chinW, jaw: r.jaw, hair: v.hair || r.hair, style: v.style || r.style, seed: r.seed, iris: r.iris, sk, eyeW: r.eyeW, nose: r.nose || 1, fem: r.fem, blush: r.blush, freckles: r.freckles, age: v.age ?? r.age, mous: r.mous, mousCol: r.mousCol, mousW: r.mousW, specs: r.specs, hi: v.hi || r.hi, noBow: 1, ears: 1.1, lock: 0, len: id === "maila" ? 0.2 : undefined }; };

// ---------------------------------------------------------------- clothes (day wear; light is a grade over the finished figure)
const WEAR = {
  nils: { col: "#3b2a22", under: "#c8d3d8", collar: false, folds: 3, legs: "#4a4640", shoe: "#8a5a36", sole: "#2e211c", cuff: "#2e211c" },
  maila: { col: "#b4513f", coatLen: 0.2, under: "#f0eadc", collar: false, legs: "#2f4452", shoe: "#e8e0cc", socks: false, cuff: "#9a4434" },
  seppo: { col: "#56687a", under: "#e4d9c0", collar: false, legs: "#4f3f33", shoe: "#262220", belt: "#2e211c", cuff: "#46586a", roll: true, rollAt: 0.5 },
  anja: { col: "#8fa58a", coatLen: 0.18, under: "#f0eadc", collar: false, legs: "#5a6f8f", shoe: "#34405a", cuff: "#7a9276" },
  carpenter: { col: "#5f7488", coat: true, coatOpen: false, coatHem: 0.36, nbtn: 4, legs: "#5a5852", shoe: "#1e2024", collar: false, cuff: "#4f6376" },
  p1: { col: "#27324a", coatLen: 0.14, under: "#c8d0d8", collar: "shirt", tie: "#1a1a1e", legs: "#1f2a44", shoe: "#1a1a1e", belt: "#141416", cuff: "#27324a" },
  p2: { col: "#27324a", coatLen: 0.14, under: "#c8d0d8", collar: "shirt", tie: "#1a1a1e", legs: "#1f2a44", shoe: "#1a1a1e", belt: "#141416", cuff: "#27324a" },
  boy1: { col: "#4f6650", coatLen: 0.1, legs: "#7a7a7e", shoe: "#2a2a20", cuff: "#4f6650" }, boy2: { col: "#a05a3a", coatLen: 0.1, legs: "#6a5a4a", shoe: "#2a2a20", cuff: "#a05a3a" },
  judge1: { col: "#2f333c", coat: true, coatOpen: true, coatHem: 0.5, under: "#d8dcd8", legs: "#2f333c", shoe: "#16171f" }, judge2: { col: "#3a3f48", coat: true, coatOpen: true, coatHem: 0.5, under: "#e6e6e0", tie: "#1a1a1e", collar: "shirt", legs: "#3a3f48", shoe: "#16171f" },
  judge3: { col: "#34383f", coat: true, coatOpen: true, coatHem: 0.5, under: "#e6e6e0", tie: "#2a2a3a", collar: "shirt", legs: "#34383f", shoe: "#16171f" },
  conscript: { col: "#6e7468", coatLen: 0.14, legs: "#6e7468", shoe: "#1e2024", belt: "#2e211c", cuff: "#6e7468" },
  killer: { col: "#262c38", coat: true, coatOpen: false, coatHem: 0.49, under: "#262c38", legs: "#22252c", shoe: "#1e2024", sole: "#14161a", gloved: "leather", cuff: "#1e2430", slope: 10 } };
["on1", "on2", "on3", "on4", "on5", "on6"].forEach((k, i) => { const c = ["#6f6a62", "#7d8a8f", "#5f6e5a", "#8a7f96", "#a39a84", "#7d8a8f"][i]; WEAR[k] = { col: c, coatLen: i === 3 ? 0.34 : 0.14, legs: i < 3 ? "#4a4640" : "#5a5852", shoe: "#2a2420", cuff: c, under: "#e6e6e0", collar: i === 1 ? false : "shirt" }; });

// ---------------------------------------------------------------- T8 (FABLE-CHECK P4): the 1960 costume parts, drawn by the kit's o.dress hook over the torso
// (G = the kit's torso geometry: M/pt map body-local points into the 3/4 view, so the centre line, zip and buttons turn with the chest). The near side is -G.fs.
let LASTG = null;
const ribBand = (G, top, bot, c, nT, w) => { const { M, hip } = G; let s = poly(M([[-hip * 1.0, top], [hip * 1.0, top], [hip * 0.99, bot], [-hip * 0.99, bot]]), c, w);
  for (let i = 0; i < nT; i++) { const x = lerp(-0.86, 0.86, i / (nT - 1)) * hip, [a, b] = M([[x, top + 2], [x, bot - 2]]); s += line(`M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`, w * 0.6, mix(c, "#ffffff", 0.18), 0.9); } return s; };
const segL = (G, a, b, w, col, op = 1) => { const [p, q] = G.M([a, b]); return line(`M${n(p[0])},${n(p[1])}L${n(q[0])},${n(q[1])}`, w, col, op); };
const zipL = (G, a, b, w) => segL(G, a, b, w * 2.6, INK) + segL(G, a, b, w * 1.3, "#b9b2a6");
const blobG = (G, pts, fill, w) => path(sd(G.M(pts)), fill, w);
const DRESS = {
  nils: (G) => { LASTG = G; const { shY, shB, tH, waist, chest, sho, nw, sl, H: H_, back, fs } = G, w = cw(H_ / 13.12), c = G.col, rib = "#2e211c", bT = waist - 2 - 0.035 * H_, nr = -(fs || 1); let s = ribBand(G, bT, waist - 2, rib, 8, w);
    if (back) return s + segL(G, [-chest * 0.98, -0.76 * H_], [chest * 0.98, -0.76 * H_], w * 0.7, shd(c));   // the yoke seam across the shoulders
    const vB = -0.66 * H_, cP = 0.06 * H_;
    s += poly(G.M([[-nw * 1.0, shY - 4], [nw * 1.0, shY - 4], [0, vB]]), "#c8d3d8", w);   // the shirt in the open zip
    for (const d of [-1, 1]) s += poly(G.M([[d * 2, shY + 8], [d * nw * 0.95, shY - 8], [d * nw * 1.15, shY + 12], [d * nw * 0.45, shY + 22]]), "#d8e0e4", w * 0.8);   // shirt collar, one button open
    for (const d of [-1, 1]) s += segL(G, [d * nw * 1.0, shY - 4], [0, vB], w, INK);
    s += zipL(G, [0, vB], [0, bT], w) + `<rect x="${n(G.pt(0, vB)[0] - 0.006 * H_)}" y="${n(vB + 2)}" width="${n(0.012 * H_)}" height="${n(0.02 * H_)}" fill="#b9b2a6" stroke="${INK}" stroke-width="${n(w * 0.7)}"/>`;
    for (const d of [-1, 1]) s += zipL(G, [d * chest * 0.3, shB + tH * 0.28], [d * (chest * 0.3 + 0.068 * H_), shB + tH * 0.28 + d * 0.018 * H_ * 0], w * 0.6);   // chest pocket zips
    for (const d of [-1, 1]) { const pts = [[d * nw * 0.9, shY - 12], [d * nw * 2.15, shY + 4], [d * nw * 1.55, shY + cP], [d * nw * 0.6, shY + 0.03 * H_]]; s += poly(G.M(pts.map(([x, y]) => [x, y + 4])), shd(c), 0) + poly(G.M(pts), mix(c, "#ffffff", 0.07), w); }   // wide collar, points 0.06 H, lying flat; shade under it
    s += blobG(G, [[nr * sho * 0.35, shY + sl * 0.4 + 6], [nr * sho * 0.82, shY + sl + 8], [nr * chest * 0.86, shB + tH * 0.2], [nr * chest * 0.55, shB + tH * 0.15]], "#6b5444", 0);   // sheen, near shoulder
    return s; },
  maila: (G) => { LASTG = G; const { shY, shB, tH, waist, chest, nw, H: H_, back } = G, w = cw(H_ / 13.12), c = G.col, bT = waist - 2 - 0.03 * H_; let s = ribBand(G, bT, waist - 2, shd(c), 7, w);
    if (back) return s;
    const vB = shB + tH * 0.34; s += poly(G.M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [0, vB]]), "#f0eadc", w);
    for (const d of [-1, 1]) s += blobG(G, [[d * 3, shY - 2], [d * nw * 1.2, shY - 9], [d * nw * 1.6, shY + 8], [d * nw * 1.25, shY + 24], [d * 5, shY + 16]], "#f0eadc", w);   // the round blouse collar
    s += segL(G, [-nw * 1.05, shY - 4], [0, vB], w, INK) + segL(G, [nw * 1.05, shY - 4], [0, vB], w, INK) + segL(G, [0, vB], [0, bT], w, INK) + segL(G, [-0.012 * H_, vB + 4], [-0.012 * H_, bT], w * 0.5, shd(c), 0.8);
    for (let i = 0; i < 5; i++) { const p_ = G.pt(-0.006 * H_, lerp(vB + 0.012 * H_, bT - 0.012 * H_, i / 4)); s += `<circle cx="${n(p_[0])}" cy="${n(p_[1])}" r="${n(0.0075 * H_)}" fill="#c9a67a" stroke="${INK}" stroke-width="${n(w * 0.7)}"/>`; }
    const dm = [...[0, 1, 2, 3, 4].map((j) => -(0.3 + 0.165 * j)), ...[0, 1, 2, 3].map((j) => 0.38 + 0.18 * j)];   // 9 pale diamonds on the yoke, each offset +-0.004 H
    dm.forEach((u, i) => { const p_ = G.pt(u * chest, shB + tH * 0.16 + (i % 3 - 1) * 0.004 * H_), r_ = 0.008 * H_; s += `<path d="M${n(p_[0])},${n(p_[1] - r_)}L${n(p_[0] + r_ * 0.75)},${n(p_[1])}L${n(p_[0])},${n(p_[1] + r_)}L${n(p_[0] - r_ * 0.75)},${n(p_[1])}Z" fill="#e9dcc0"/>`; });
    return s; },
  seppo: (G) => { LASTG = G; const { shY, shB, tH, waist, wst, nw, H: H_, back } = G, w = cw(H_ / 13.12), c = G.col, bT = waist - 2 - 0.03 * H_; let s = ribBand(G, bT, waist - 2, shd(c), 9, w);
    if (back) return s + segL(G, [0, shY + 14], [0, bT], w * 0.6, shd(c), 0.6);
    s += poly(G.M([[-nw * 1.1, shY - 4], [nw * 1.1, shY - 4], [wst * 0.42, bT], [-wst * 0.42, bT]]), "#e4d9c0", w);   // the cream henley in the open windbreaker
    s += poly(G.M([[-nw * 0.6, shY - 6], [nw * 0.6, shY - 6], [0, shY + 16]]), R.seppo.sk, w * 0.8) + segL(G, [0, shY + 16], [0, shB + tH * 0.3], w * 0.7, shd("#e4d9c0"));
    for (let i = 0; i < 3; i++) { const p_ = G.pt(4, shY + 26 + i * tH * 0.1); s += `<circle cx="${n(p_[0])}" cy="${n(p_[1])}" r="${n(0.005 * H_)}" fill="#f4eee0" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; }
    for (const d of [-1, 1]) s += zipL(G, [d * nw * 1.1, shY - 2], [d * wst * 0.42, bT], w * 0.55);
    for (const d of [-1, 1]) s += poly(G.M([[d * nw * 0.92, shY - 18], [d * nw * 1.5, shY - 13], [d * nw * 1.5, shY + 4], [d * nw * 1.08, shY + 2]]), mix(c, "#ffffff", 0.06), w);   // the stand collar, open
    return s; },
  anja: (G) => { LASTG = G; const { shY, shB, tH, waist, chest, wst, hip, nw, H: H_, back } = G, w = cw(H_ / 13.12), c = G.col, bT = waist - 2 - 0.025 * H_; let s = ribBand(G, bT, waist - 2, shd(c), 2, w);
    if (back) return s + blobG(G, [[-chest * 0.62, shY + 2], [chest * 0.62, shY + 2], [chest * 0.66, shB + tH * 0.28], [0, shB + tH * 0.48], [-chest * 0.66, shB + tH * 0.28]], mix(c, INK, 0.05), w) + segL(G, [0, shY + 10], [0, shB + tH * 0.44], w * 0.6, shd(c)) + blobG(G, [[-chest * 0.42, shY + 6], [chest * 0.42, shY + 6], [0, shB + tH * 0.12]], shd(c), w * 0.7);   // the hood lying flat on the back
    s += blobG(G, [[-nw * 2.3, shY + 8], [-nw * 1.9, shY - 14], [0, shY - 20], [nw * 1.9, shY - 14], [nw * 2.3, shY + 8], [nw * 1.2, shY + 2], [0, shY - 2], [-nw * 1.2, shY + 2]], shd(c), w);   // the hood's roll behind the neck
    s += segL(G, [0, shY + 8], [0, shB + tH * 0.32], w * 1.2, shd(c));
    for (const d of [-1, 1]) s += blobG(G, [[d * 2, shY - 2], [d * nw * 1.1, shY - 8], [d * nw * 1.4, shY + 14], [d * nw * 0.5, shY + 24]], "#f0eadc", w);   // the white collar
    for (const d of [-1, 1]) { const [a, b] = G.M([[d * nw * 0.7, shY + 10], [d * nw * 0.85, shY + 0.07 * H_]]); s += line(`M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`, w * 0.8, "#e9e2d2") + `<circle cx="${n(b[0])}" cy="${n(b[1])}" r="${n(0.004 * H_)}" fill="#e9e2d2" stroke="${INK}" stroke-width="${n(w * 0.5)}"/>`; }   // drawstrings
    return s + pouch(G, w); } ,
  p1: (G) => police(G), p2: (G) => police(G),
  carpenter: (G) => { const { shB, tH, waist, hip, chest, H: H_, back } = G, w = cw(H_ / 13.12), c = G.col; if (back) return "";
    let s = ""; for (const d of [-1, 1]) s += poly(G.M([[d * hip * 0.25, waist + 0.03 * H_], [d * hip * 0.85, waist + 0.03 * H_], [d * hip * 0.83, waist + 0.1 * H_], [d * hip * 0.27, waist + 0.1 * H_]]), mix(c, INK, 0.06), w);   // work-coat patch pockets
    s += poly(G.M([[-chest * 0.7, shB + tH * 0.3], [-chest * 0.3, shB + tH * 0.3], [-chest * 0.3, shB + tH * 0.46], [-chest * 0.7, shB + tH * 0.46]]), mix(c, INK, 0.06), w) + segL(G, [-chest * 0.5, shB + tH * 0.31], [-chest * 0.47, shB + tH * 0.18], w * 2.2, "#c9a24a");   // breast pocket + pencil
    return s; } };
const pouch = (G, w) => { const { shB, tH, waist, wst, hip, H: H_ } = G, c = G.col, top = shB + tH * 0.6, bot = waist - 2 - 0.025 * H_;
  return poly(G.M([[-wst * 0.78, top], [wst * 0.78, top], [hip * 0.86, bot], [-hip * 0.86, bot]]), mix(c, INK, 0.07), w) + segL(G, [-wst * 0.78, top], [-hip * 0.86, bot], w * 1.8, shd(c)) + segL(G, [wst * 0.78, top], [hip * 0.86, bot], w * 1.8, shd(c)) + segL(G, [-wst * 0.7, top + 0.008 * H_], [wst * 0.7, top + 0.008 * H_], w * 0.5, shd(c), 0.8); };
const police = (G) => { const { shY, shB, tH, waist, chest, sho, sl, H: H_, back } = G, w = cw(H_ / 13.12), c = G.col, brass = "#c9a64a"; let s = "";   // 1960 Finnish police tunic: brass buttons, flapped breast pockets, shoulder straps
  for (const d of [-1, 1]) s += poly(G.M([[d * sho * 0.42, shY + sl * 0.45 - 3], [d * sho * 0.9, shY + sl * 0.95 - 3], [d * sho * 0.88, shY + sl * 0.95 + 7], [d * sho * 0.4, shY + sl * 0.45 + 7]]), shd(c), w * 0.8);
  if (back) return s;
  for (const d of [-1, 1]) s += poly(G.M([[d * chest * 0.25, shB + tH * 0.26], [d * chest * 0.75, shB + tH * 0.26], [d * chest * 0.73, shB + tH * 0.36], [d * chest * 0.5, shB + tH * 0.4], [d * chest * 0.27, shB + tH * 0.36]]), mix(c, "#ffffff", 0.06), w);
  for (let i = 0; i < 4; i++) { const p_ = G.pt(0, lerp(shB + tH * 0.68, waist - 0.02 * H_, i / 3)); s += `<circle cx="${n(p_[0])}" cy="${n(p_[1])}" r="${n(0.006 * H_)}" fill="${brass}" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; }
  return s; };

// ---------------------------------------------------------------- new head parts (head-local: origin skull centre; crown -1.13hh; chin +1.02hh)
export const quiff = (hw, hh, o = {}) => { const c = o.col || "#c9a55e", d = mix(c, INK, 0.3), f = o.flat ?? 0, w = cw(hh), top = -1.13 * hh - 0.16 * hh * (1 - 0.4 * f), px = -0.2 * hw;
  let s = path(`M${n(-0.93 * hw)},${n(-0.36 * hh)} C${n(-1.0 * hw)},${n(-0.9 * hh)} ${n(-0.5 * hw)},${n(top)} ${n(px)},${n(top)} C${n(0.45 * hw)},${n(top - 0.02 * hh)} ${n(1.0 * hw)},${n(-0.85 * hh)} ${n(0.93 * hw)},${n(-0.36 * hh)} C${n(0.8 * hw)},${n(-0.62 * hh)} ${n(0.2 * hw)},${n(-0.72 * hh)} ${n(-0.35 * hw)},${n(-0.64 * hh)} C${n(-0.7 * hw)},${n(-0.58 * hh)} ${n(-0.86 * hw)},${n(-0.5 * hh)} ${n(-0.93 * hw)},${n(-0.36 * hh)}Z`, c, w);
  for (let i = 0; i < 5; i++) s += line(`M${n(lerp(-0.55, 0.7, i / 4) * hw)},${n(-0.68 * hh)} Q${n(lerp(-0.5, 0.6, i / 4) * hw)},${n(top + 0.1 * hh)} ${n(lerp(-0.3, 0.5, i / 4) * hw)},${n(top + 0.03 * hh)}`, w * 0.5, d, 0.7);
  s += line(`M${n(px)},${n(top + 0.02 * hh)} Q${n(px + 0.12 * hw)},${n(-0.9 * hh)} ${n(px + 0.2 * hw)},${n(-0.68 * hh)}`, w * 0.5, d);   // the side part
  const lk = (o.sway || 0) * 2; s += path(`M${n(0.05 * hw)},${n(-0.66 * hh)} q${n(0.14 * hw + lk)},${n(0.12 * hh)} ${n(0.06 * hw + lk * 1.4)},${n(0.3 * hh)} q${n(-0.2 * hw)},${n(-0.06 * hh)} ${n(-0.24 * hw)},${n(-0.28 * hh)}Z`, c, w * 0.7);
  return s; };
export const flatCap = (hw, hh, o = {}) => { const c = o.col || "#6f6558", w = cw(hh), d = shd(c), y0 = -0.46 * hh, tp = -1.13 * hh - 0.2 * hh, cw_ = 1.15 * hw;
  // T8 (P4): a 1960 tweed flat cap, front view: the crown 1.15 x the skull, flat-topped and sloping forward; the stiff peak sewn down UNDER the crown front shows only as a
  //   short dark crescent across the brow (it reaches 0.2 hw past the forehead in profile, never sideways); 1 snap at the peak seam, 2 soft crown creases, brow shade 30 %.
  const peak = path(`M${n(-0.86 * hw)},${n(y0 - 0.02 * hh)} Q0,${n(y0 + 0.08 * hh)} ${n(0.86 * hw)},${n(y0 - 0.02 * hh)} Q${n(0.8 * hw)},${n(y0 + 0.16 * hh)} 0,${n(y0 + 0.2 * hh)} Q${n(-0.8 * hw)},${n(y0 + 0.16 * hh)} ${n(-0.86 * hw)},${n(y0 - 0.02 * hh)}Z`, d, w);
  const crown = path(`M${n(-cw_)},${n(y0 + 0.02 * hh)} C${n(-1.22 * hw)},${n(tp + 0.18 * hh)} ${n(-0.7 * hw)},${n(tp)} ${n(0)},${n(tp)} C${n(0.7 * hw)},${n(tp)} ${n(1.22 * hw)},${n(tp + 0.18 * hh)} ${n(cw_)},${n(y0 + 0.02 * hh)} Q0,${n(y0 - 0.1 * hh)} ${n(-cw_)},${n(y0 + 0.02 * hh)}Z`, c, w);
  return `<g transform="rotate(${o.tilt ?? -3})">` + peak + crown + line(`M${n(-0.95 * hw)},${n(y0 - 0.03 * hh)} Q0,${n(y0 - 0.14 * hh)} ${n(0.95 * hw)},${n(y0 - 0.03 * hh)}`, w * 0.6, mix(c, INK, 0.45), 0.8)
    + [-0.45, 0.4].map((u) => line(`M${n(u * hw)},${n(tp + 0.08 * hh)} Q${n(u * 1.2 * hw)},${n((tp + y0) / 2)} ${n(u * 1.5 * hw)},${n(y0 - 0.06 * hh)}`, w * 0.5, mix(c, INK, 0.5), 0.6)).join("")
    + `<circle cx="0" cy="${n(y0 - 0.06 * hh)}" r="${n(0.05 * hw)}" fill="${d}" stroke="${INK}" stroke-width="${n(w * 0.6)}"/></g>`
    + (o.brow === false ? "" : `<rect x="${n(-0.95 * hw)}" y="${n(y0 + 0.2 * hh)}" width="${n(1.9 * hw)}" height="${n(0.1 * hh)}" fill="${skS(o.sk || "#e2b592")}" opacity="0.3"/>`); };
export const peakCap = (hw, hh, o = {}) => { const c = o.col || "#27324a", w = cw(hh), y0 = -0.4 * hh, tp = -1.13 * hh - 0.14 * hh;
  return path(`M${n(-1.08 * hw)},${n(y0)} C${n(-1.15 * hw)},${n(tp + 0.1 * hh)} ${n(-0.4 * hw)},${n(tp - 0.1 * hh)} ${n(0.1 * hw)},${n(tp - 0.1 * hh)} C${n(0.8 * hw)},${n(tp - 0.1 * hh)} ${n(1.15 * hw)},${n(tp + 0.1 * hh)} ${n(1.08 * hw)},${n(y0)}Z`, c, w) + path(`M${n(-1.1 * hw)},${n(y0 - 0.12 * hh)} L${n(1.1 * hw)},${n(y0 - 0.12 * hh)} L${n(1.1 * hw)},${n(y0 + 0.02 * hh)} L${n(-1.1 * hw)},${n(y0 + 0.02 * hh)}Z`, shd(c), w)
    + path(`M${n(-0.9 * hw)},${n(y0 + 0.02 * hh)} Q${n(0)},${n(y0 + 0.3 * hh)} ${n(0.9 * hw)},${n(y0 + 0.02 * hh)}Z`, "#1a1a1e", w) + `<ellipse cx="0" cy="${n(y0 - 0.5 * hh)}" rx="${n(0.12 * hw)}" ry="${n(0.1 * hh)}" fill="#c9ccce" stroke="${INK}" stroke-width="${n(w * 0.7)}"/>`; };
export const helmet = (hw, hh, o = {}) => { const c = "#e6dcc2", l = "#4a3426", w = cw(hh), y0 = -0.2 * hh, tp = -1.13 * hh - 0.18 * hh;
  return path(`M${n(-1.12 * hw)},${n(0.35 * hh)} L${n(-1.14 * hw)},${n(y0)} C${n(-1.2 * hw)},${n(tp + 0.2 * hh)} ${n(-0.5 * hw)},${n(tp - 0.05 * hh)} ${n(0)},${n(tp - 0.05 * hh)} C${n(0.6 * hw)},${n(tp - 0.05 * hh)} ${n(1.2 * hw)},${n(tp + 0.2 * hh)} ${n(1.14 * hw)},${n(y0)} L${n(1.12 * hw)},${n(0.35 * hh)} L${n(0.9 * hw)},${n(0.3 * hh)} L${n(0.9 * hw)},${n(y0 + 0.15 * hh)} C${n(0.4 * hw)},${n(y0 + 0.2 * hh)} ${n(-0.4 * hw)},${n(y0 + 0.2 * hh)} ${n(-0.9 * hw)},${n(y0 + 0.15 * hh)} L${n(-0.9 * hw)},${n(0.3 * hh)}Z`, c, w)
    + path(`M${n(-1.14 * hw)},${n(y0 - 0.02 * hh)} Q0,${n(y0 + 0.28 * hh)} ${n(1.14 * hw)},${n(y0 - 0.02 * hh)} L${n(1.12 * hw)},${n(y0 + 0.14 * hh)} Q0,${n(y0 + 0.4 * hh)} ${n(-1.12 * hw)},${n(y0 + 0.14 * hh)}Z`, l, w) + path(`M${n(-0.7 * hw)},${n(tp + 0.18 * hh)} Q${n(-0.3 * hw)},${n(tp + 0.05 * hh)} ${n(0.1 * hw)},${n(tp + 0.04 * hh)} L${n(0.1 * hw)},${n(tp + 0.1 * hh)} Q${n(-0.3 * hw)},${n(tp + 0.14 * hh)} ${n(-0.62 * hw)},${n(tp + 0.26 * hh)}Z`, "#fbf6e8", 0)
    + [-0.5, 0.45].map((u) => `<circle cx="${n(u * hw)}" cy="${n(y0 - 0.34 * hh)}" r="${n(0.2 * hw)}" fill="#2c1c18" stroke="${INK}" stroke-width="${n(w)}"/><circle cx="${n(u * hw)}" cy="${n(y0 - 0.34 * hh)}" r="${n(0.13 * hw)}" fill="#a9c4d4"/><circle cx="${n(u * hw - 0.04 * hw)}" cy="${n(y0 - 0.38 * hh)}" r="${n(0.03 * hw)}" fill="#fff"/>`).join("") + line(`M${n(-0.3 * hw)},${n(y0 - 0.34 * hh)} H${n(0.25 * hw)}`, w * 2, "#2c1c18")
    + line(`M${n(-0.9 * hw)},${n(0.3 * hh)} Q${n(-0.7 * hw)},${n(0.9 * hh)} ${n(0)},${n(1.0 * hh)} Q${n(0.7 * hw)},${n(0.9 * hh)} ${n(0.9 * hw)},${n(0.3 * hh)}`, w * 0.9, l) + `<rect x="${n(0.62 * hw)}" y="${n(0.62 * hh)}" width="${n(0.16 * hw)}" height="${n(0.14 * hh)}" fill="#b9b2a6" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; };
// P3 (FABLE-CHECK): the jaw wrap follows the head: ONE band 0.34 hw wide from under the chin up both cheeks in front of the ears and over the
//   crown + ONE band round the forehead; both eyes clear; 3 weave lines; the hair shows as 3 soft locks 0.2 hw long over the forehead band.
export const bandage = (hw, hh, o = {}) => { const c = "#f2eee4", wv = "#c9c3b4", w = cw(hh), bw = 0.2 * hw, hc = o.hair || "#c9a55e";
  // T8: narrowed to a JAW WRAP (it read as a hood): the band runs INSIDE the face outline (centre 0.86 hw at the cheeks), 0.2 hw wide, a small knot on the crown;
  //   the forehead band 0.14 hh tall; the hair shows either side of the crown strip.
  const half = [[0.1, -1.12], [0.5, -1.06], [0.78, -0.72], [0.86, -0.2], [0.86, 0.28], [0.7, 0.72], [0.36, 0.98], [0, 1.04]], ring = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y]), [-0.1, -1.12]].map(([x, y]) => [x * hw, y * hh]), ld = sd(ring);
  const loop = `<path d="${ld}" fill="none" stroke="${INK}" stroke-width="${n(bw + 2 * w)}" stroke-linejoin="round"/><path d="${ld}" fill="none" stroke="${c}" stroke-width="${n(bw)}" stroke-linejoin="round"/>`;
  const fore = path(`M${n(-0.98 * hw)},${n(-0.6 * hh)} Q0,${n(-0.74 * hh)} ${n(0.98 * hw)},${n(-0.6 * hh)} L${n(0.97 * hw)},${n(-0.46 * hh)} Q0,${n(-0.6 * hh)} ${n(-0.97 * hw)},${n(-0.46 * hh)}Z`, c, w);
  const weave = [[0.62, 0.8, 0.4], [0.84, 0.1, 0.05], [-0.84, -0.3, -0.05]].map(([x, y, r]) => line(`M${n(x * hw - 0.07 * hw)},${n(y * hh - r * hh)} L${n(x * hw + 0.07 * hw)},${n(y * hh + r * hh)}`, w * 0.6, wv, 0.9)).join("");
  const knot = path(`M${n(-0.16 * hw)},${n(-1.16 * hh)} q${n(0.16 * hw)},${n(-0.2 * hh)} ${n(0.32 * hw)},0 q${n(-0.16 * hw)},${n(0.12 * hh)} ${n(-0.32 * hw)},0Z`, c, w * 0.8);
  const lock = (x, s) => `<ellipse cx="${n(x * hw)}" cy="${n(-0.76 * hh)}" rx="${n(0.1 * hw)}" ry="${n(0.05 * hh)}" fill="${hc}" stroke="${INK}" stroke-width="${n(w * 0.7)}" transform="rotate(${-24 * s} ${n(x * hw)} ${n(-0.76 * hh)})"/>`;
  return fore + loop + weave + knot + lock(-0.42, 1) + lock(-0.08, 1) + lock(0.3, -1); };
export const kerchief = (hw, hh, o = {}) => { const c = "#e9dcc0", w = cw(hh); let s = path(`M${n(-1.1 * hw)},${n(-0.3 * hh)} C${n(-1.2 * hw)},${n(-1.3 * hh)} ${n(1.2 * hw)},${n(-1.3 * hh)} ${n(1.1 * hw)},${n(-0.3 * hh)} Q0,${n(-0.62 * hh)} ${n(-1.1 * hw)},${n(-0.3 * hh)}Z`, c, w);
  for (let i = 0; i < 9; i++) s += `<circle cx="${n(lerp(-0.9, 0.9, (i * 0.37) % 1) * hw)}" cy="${n(lerp(-1.1, -0.5, (i * 0.61) % 1) * hh)}" r="${n(0.04 * hh)}" fill="#b5443a"/>`;
  const sw = (o.sway || 0) * 3; return s + path(`M${n(1.0 * hw)},${n(-0.3 * hh)} l${n(0.5 * hw + sw)},${n(0.2 * hh)} l${n(-0.2 * hw)},${n(0.1 * hh)} l${n(-0.2 * hw)},${n(-0.1 * hh)}Z`, c, w); };
// HANDS at the spec size (DESIGN-PEOPLE 0.6): the kit draws a hand 186 units wide x 248 long; the spec wants 0.09 H x 0.05 H (girls, boys 0.085 x 0.042).
// The kit scales a hand uniformly, so the hand group's x scale is narrowed after the figure is built (only groups whose y scale is the hand scale).
const handLen = (r) => (r.fem || r.rel < 0.9 ? 0.085 : 0.09), handW = (r) => (r.fem || r.rel < 0.9 ? 0.042 : 0.05);
function narrow(svg, hs, r, who = "hand", hh = 58) { const xk = (handW(r) / handLen(r)) * 238 / 186;
  return svg.replace(/translate\(([-\d.]+),([-\d.]+)\) rotate\(([-\d.]+)\) scale\((-?[\d.]+),([\d.]+)\)/g, (m, tx, ty, ang, a, b) => { const A = +a, B = +b; if (Math.abs(Math.abs(A) - B) > B * 0.02) return m; const q = B / hs; if (!(Math.abs(q - 1) < 0.02 || Math.abs(q - 1.3) < 0.03)) return m;
    const th = +ang * PI / 180, L = 248 * B, W = [+tx, +ty], T = [W[0] + Math.sin(th) * L, W[1] - Math.cos(th) * L]; logHand({ owner: who + ".hand", wrist: W, tip: T, grip: T, headH: 2.05 * hh, k: K });
    return `translate(${tx},${ty}) rotate(${ang}) scale(${n(A * xk)},${n(B)})`; }); }
const hat = (id, v, hw, hh, o) => { if (o.hat === false) return "";
  if (id === "seppo") return flatCap(hw, hh, { col: "#6f6558", sk: R.seppo.sk }); if (id === "carpenter") return flatCap(hw, hh, { col: "#3a4658", sk: R.carpenter.sk, brow: false });
  if (id === "p1" || id === "p2") return peakCap(hw, hh); if (id === "boy2") return flatCap(hw, hh, { col: "#34405a", tilt: -10, brow: false });
  if (id === "conscript") return peakCap(hw, hh, { col: "#6e7468" }); if (id === "on1") return flatCap(hw, hh * 1.0, { col: "#6f6a62", brow: false }); if (id === "on3") return flatCap(hw, hh, { col: "#5f6e5a", brow: false });
  if (id === "nils" && v === "helmet") return helmet(hw, hh); if (id === "nils" && v !== "old62" && v !== "old62suit" && v !== "hospital") return quiff(hw, hh, { sway: o.sway, flat: o.flat });
  if (id === "nils" && v === "hospital") return bandage(hw, hh); if (id === "anja" && o.kerchief) return kerchief(hw, hh, { sway: o.sway });
  if (id === "nils" && v.startsWith("old62")) return line(`M${n(-0.36 * hw)},${n(-0.74 * hh)} Q${n(-0.42 * hw)},${n(-0.96 * hh)} ${n(-0.4 * hw)},${n(-1.16 * hh)}`, cw(hh) * 0.9, "#6e6a64", 0.9);   // P3: grey side part (old Nils)
  if (id === "maila") return `<circle cx="${n(-0.78 * hw)}" cy="${n(-0.2 * hh)}" r="${n(0.1 * hw)}" fill="#b5443a" stroke="${INK}" stroke-width="${n(cw(hh) * 0.6)}"/>`;
  return ""; };

// ---------------------------------------------------------------- profile + back overlays (head-local; profile faces +x, hd = 1.08 hw)
const CAPS = { seppo: { col: "#6f6558", kind: "flat" }, carpenter: { col: "#3a4658", kind: "flat" }, boy2: { col: "#34405a", kind: "flat" }, on1: { col: "#6f6a62", kind: "flat" }, on3: { col: "#5f6e5a", kind: "flat" }, p1: { col: "#27324a", kind: "peak" }, p2: { col: "#27324a", kind: "peak" }, conscript: { col: "#6e7468", kind: "peak" } };
const capSide = (cp, hw, hh) => { const hd = hw * 1.08, c = cp.col, w = cw(hh), d = shd(c), y0 = -0.38 * hh, tp = -1.13 * hh - (cp.kind === "flat" ? 0.2 : 0.14) * hh, pk = cp.kind === "peak" ? "#1a1a1e" : d;
  return path(`M${n(-1.12 * hd)},${n(-0.16 * hh)} C${n(-1.26 * hd)},${n(-0.9 * hh)} ${n(-0.6 * hd)},${n(tp - 0.06 * hh)} ${n(0.05 * hd)},${n(tp - 0.04 * hh)} C${n(0.7 * hd)},${n(tp)} ${n(1.0 * hd)},${n(-0.8 * hh)} ${n(0.98 * hd)},${n(y0)} Q${n(0.2 * hd)},${n(y0 + 0.14 * hh)} ${n(-1.12 * hd)},${n(-0.16 * hh)}Z`, c, w)
    + (cp.kind === "flat" ? path(`M${n(0.8 * hd)},${n(y0 - 0.02 * hh)} L${n(1.02 * hd + 0.2 * hw)},${n(y0 + 0.14 * hh)} L${n(0.98 * hd + 0.2 * hw)},${n(y0 + 0.22 * hh)} L${n(0.82 * hd)},${n(y0 + 0.12 * hh)}Z`, pk, w) : path(`M${n(0.8 * hd)},${n(y0 - 0.06 * hh)} L${n(1.8 * hd)},${n(y0 + 0.1 * hh)} L${n(1.72 * hd)},${n(y0 + 0.24 * hh)} L${n(0.82 * hd)},${n(y0 + 0.12 * hh)}Z`, pk, w))
    + [0.25, 0.55].map((u) => line(`M${n(0.05 * hd)},${n(tp - 0.02 * hh)} Q${n(lerp(-0.2, -1.1, u) * hd)},${n(-0.9 * hh)} ${n(lerp(-0.6, -1.15, u) * hd)},${n(-0.2 * hh)}`, w * 0.5, mix(c, INK, 0.5), 0.8)).join("") + `<circle cx="${n(0.05 * hd)}" cy="${n(tp - 0.04 * hh)}" r="${n(0.06 * hw)}" fill="${d}" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; };
const quiffSide = (hw, hh, col = "#c9a55e") => { const hd = hw * 1.08, w = cw(hh), d = mix(col, INK, 0.3);
  return path(`M${n(-1.04 * hd)},${n(-0.2 * hh)} C${n(-1.2 * hd)},${n(-1.0 * hh)} ${n(-0.6 * hd)},${n(-1.32 * hh)} ${n(0.1 * hd)},${n(-1.32 * hh)} C${n(0.6 * hd)},${n(-1.5 * hh)} ${n(1.12 * hd)},${n(-1.2 * hh)} ${n(1.02 * hd)},${n(-0.74 * hh)} C${n(1.0 * hd)},${n(-0.58 * hh)} ${n(0.92 * hd)},${n(-0.5 * hh)} ${n(0.84 * hd)},${n(-0.52 * hh)} C${n(0.5 * hd)},${n(-0.8 * hh)} ${n(0)},${n(-0.74 * hh)} ${n(-0.4 * hd)},${n(-0.6 * hh)} L${n(-0.62 * hd)},${n(-0.2 * hh)}Z`, col, w)
    + [0, 1, 2, 3].map((i) => line(`M${n(lerp(-0.7, 0.8, i / 3) * hd)},${n(-0.72 * hh)} Q${n(lerp(-0.8, 0.9, i / 3) * hd)},${n(-1.2 * hh)} ${n(lerp(-0.5, 1.0, i / 3) * hd)},${n(-1.3 * hh)}`, w * 0.5, d, 0.7)).join(""); };
const kerchiefSide = (hw, hh) => { const hd = hw * 1.08, w = cw(hh), c = "#e9dcc0"; let s = path(`M${n(0.86 * hd)},${n(-0.66 * hh)} C${n(0.9 * hd)},${n(-1.3 * hh)} ${n(-1.3 * hd)},${n(-1.4 * hh)} ${n(-1.1 * hd)},${n(-0.2 * hh)} Q${n(0)},${n(-0.5 * hh)} ${n(0.86 * hd)},${n(-0.66 * hh)}Z`, c, w);
  for (let i = 0; i < 8; i++) s += `<circle cx="${n(lerp(-0.9, 0.7, (i * 0.37) % 1) * hd)}" cy="${n(lerp(-1.15, -0.5, (i * 0.61) % 1) * hh)}" r="${n(0.04 * hh)}" fill="#b5443a"/>`;
  return s + path(`M${n(-1.1 * hd)},${n(-0.3 * hh)} l${n(-0.55 * hd)},${n(0.0)} l${n(0.15 * hd)},${n(0.16 * hh)} l${n(-0.2 * hd)},${n(0.2 * hh)} l${n(0.4 * hd)},${n(-0.05 * hh)}Z`, c, w); };
const bandageSide = (hw, hh) => { const hd = hw * 1.08, w = cw(hh), c = "#f2eee4"; return path(`M${n(-1.0 * hd)},${n(-0.5 * hh)} Q0,${n(-0.66 * hh)} ${n(0.9 * hd)},${n(-0.5 * hh)} L${n(0.9 * hd)},${n(-0.22 * hh)} Q0,${n(-0.36 * hh)} ${n(-1.0 * hd)},${n(-0.22 * hh)}Z`, c, w) + path(`M${n(0.3 * hd)},${n(-1.14 * hh)} C${n(0.1 * hd)},${n(0)} ${n(0)},${n(0.6 * hh)} ${n(0.3 * hd)},${n(1.0 * hh)} L${n(0.5 * hd)},${n(0.9 * hh)} C${n(0.35 * hd)},${n(0.4 * hh)} ${n(0.4 * hd)},${n(-0.5 * hh)} ${n(0.6 * hd)},${n(-1.1 * hh)}Z`, c, w); };
const hatSide = (id, v, hw, hh, o) => { if (o.hat === false) return ""; const cp = CAPS[id]; if (cp) return capSide(cp, hw, hh);
  if (id === "nils" && v === "helmet") return helmet(hw, hh); if (id === "nils" && v !== "old62" && v !== "old62suit" && v !== "hospital") return quiffSide(hw, hh);
  if (id === "nils" && v === "hospital") return bandageSide(hw, hh); if (id === "anja" && o.kerchief) return kerchiefSide(hw, hh);
  if (id === "maila") return `<circle cx="${n(-0.3 * hw)}" cy="${n(-0.5 * hh)}" r="${n(0.1 * hw)}" fill="#b5443a" stroke="${INK}" stroke-width="${n(cw(hh) * 0.6)}"/>`; return ""; };
const hatBack = (id, v, hw, hh, o) => { if (o.hat === false) return ""; const cp = CAPS[id], w = cw(hh);
  if (cp) { const c = cp.col, d = shd(c), y0 = -0.2 * hh, tp = -1.13 * hh - (cp.kind === "flat" ? 0.2 : 0.14) * hh;
    return path(`M${n(-1.12 * hw)},${n(y0)} C${n(-1.25 * hw)},${n(tp + 0.1 * hh)} ${n(-0.5 * hw)},${n(tp - 0.08 * hh)} ${n(0)},${n(tp - 0.08 * hh)} C${n(0.5 * hw)},${n(tp - 0.08 * hh)} ${n(1.25 * hw)},${n(tp + 0.1 * hh)} ${n(1.12 * hw)},${n(y0)} Q0,${n(y0 + 0.2 * hh)} ${n(-1.12 * hw)},${n(y0)}Z`, c, w) + [-0.5, 0, 0.5].map((u) => line(`M0,${n(tp - 0.04 * hh)} Q${n(u * 0.9 * hw)},${n(-0.8 * hh)} ${n(u * 1.9 * hw)},${n(y0 + 0.04 * hh)}`, w * 0.5, mix(c, INK, 0.5), 0.8)).join("") + path(`M${n(-1.1 * hw)},${n(y0 - 0.02 * hh)} Q0,${n(y0 + 0.2 * hh)} ${n(1.1 * hw)},${n(y0 - 0.02 * hh)} L${n(1.1 * hw)},${n(y0 + 0.06 * hh)} Q0,${n(y0 + 0.28 * hh)} ${n(-1.1 * hw)},${n(y0 + 0.06 * hh)}Z`, d, w * 0.8) + `<circle cx="0" cy="${n(tp - 0.06 * hh)}" r="${n(0.06 * hw)}" fill="${d}" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; }
  if (id === "nils" && v === "helmet") return helmet(hw, hh);
  if (id === "nils" && v !== "old62" && v !== "old62suit" && v !== "hospital") { const c = "#c9a55e", d = mix(c, INK, 0.3);
    return path(`M${n(-0.98 * hw)},${n(-0.1 * hh)} C${n(-1.1 * hw)},${n(-0.9 * hh)} ${n(-0.6 * hw)},${n(-1.38 * hh)} ${n(-0.1 * hw)},${n(-1.34 * hh)} C${n(0.5 * hw)},${n(-1.38 * hh)} ${n(1.1 * hw)},${n(-0.9 * hh)} ${n(0.98 * hw)},${n(-0.1 * hh)} Q${n(0.5 * hw)},${n(-0.3 * hh)} ${n(0)},${n(-0.12 * hh)} Q${n(-0.5 * hw)},${n(-0.3 * hh)} ${n(-0.98 * hw)},${n(-0.1 * hh)}Z`, c, w) + [-0.5, -0.15, 0.2, 0.55].map((u) => line(`M${n(u * hw)},${n(-0.3 * hh)} Q${n((u * 1.1 + 0.1) * hw)},${n(-0.9 * hh)} ${n(u * 0.8 * hw)},${n(-1.3 * hh)}`, w * 0.5, d, 0.7)).join(""); }
  if (id === "nils" && v === "hospital") return bandage(hw, hh);
  if (id === "anja" && o.kerchief) { const c = "#e9dcc0"; let k = path(`M${n(-1.1 * hw)},${n(-0.1 * hh)} C${n(-1.25 * hw)},${n(-1.4 * hh)} ${n(1.25 * hw)},${n(-1.4 * hh)} ${n(1.1 * hw)},${n(-0.1 * hh)} Q0,${n(0.15 * hh)} ${n(-1.1 * hw)},${n(-0.1 * hh)}Z`, c, w); for (let i = 0; i < 9; i++) k += `<circle cx="${n(lerp(-0.9, 0.9, (i * 0.37) % 1) * hw)}" cy="${n(lerp(-1.2, -0.3, (i * 0.61) % 1) * hh)}" r="${n(0.04 * hh)}" fill="#b5443a"/>`; return k + path(`M0,${n(0.1 * hh)} l${n(-0.45 * hw)},${n(0.4 * hh)} l${n(0.25 * hw)},${n(0.05 * hh)} l${n(0.2 * hw)},${n(-0.1 * hh)} l${n(0.2 * hw)},${n(0.1 * hh)} l${n(0.25 * hw)},${n(-0.05 * hh)}Z`, c, w); }
  if (id === "maila") return `<circle cx="${n(-0.9 * hw)}" cy="${n(-0.3 * hh)}" r="${n(0.1 * hw)}" fill="#b5443a" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; return ""; };
// Anja's braid (spec 3.3): ONE thick braid over her LEFT shoulder to 0.62 H, chevrons, a ribbon bow near the end, a loose tuft. head-local; view front | back | side
function braid(id, H_, hh, hw, view) { const y0 = 0.2 * hh, L = (0.38 * H_ - 1.13 * hh) - y0, w0 = 0.025 * H_, w1 = 0.015 * H_, w = cw(hh), c = "#e3c98a", d = mix(c, INK, 0.3), N = 9;
  // T8 (P4): the braid starts BEHIND the left ear, lies along the neck, goes over the shoulder and down the chest to 0.62 H in an S-curve, 0.05 H -> 0.03 H wide, 9 chevrons, bow
  const sgn = view === "back" ? -1 : 1, x0 = view === "side" ? -1.0 * hw * 1.08 : sgn * 0.88 * hw;
  const P0 = (u) => [x0 + sgn * hw * (view === "side" ? -0.25 * u : 0.42 * Math.sin(PI * Math.min(1, u * 1.35)) + 0.12 * u), y0 + u * L], hwAt = (u) => lerp(w0, w1, u) / 2;
  const A = [], B = []; for (let i = 0; i <= 16; i++) { const u = i / 16, [x, y] = P0(u), [x2, y2] = P0(Math.min(1, u + 0.02)), [x1, y1] = P0(Math.max(0, u - 0.02)), tx = x2 - x1, ty = y2 - y1, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, r_ = hwAt(u) * (1 + 0.06 * Math.sin(u * N * 2 * PI));
    A.push([x + nx * r_, y + ny * r_]); B.push([x - nx * r_, y - ny * r_]); }
  let s = path(`M${P([A[0]])} L${P(A.slice(1))} Q${n(P0(1)[0])},${n(P0(1)[1] + hwAt(1))} ${P([B[16]])} L${P(B.slice(0, 16).reverse())} Z`, c, w);
  for (let i = 1; i < N; i++) { const u = i / N, [x, y] = P0(u), wd = hwAt(u) * 1.6; s += line(`M${n(x - wd * 0.8)},${n(y - wd * 0.35)} Q${n(x)},${n(y + wd * 0.5)} ${n(x + wd * 0.8)},${n(y - wd * 0.35)}`, w * 0.5, d, 0.85); }
  const [bx, by] = P0(0.9); s += `<ellipse cx="${n(bx - hw * 0.14)}" cy="${n(by)}" rx="${n(hw * 0.16)}" ry="${n(hw * 0.1)}" fill="#7fa3c2" stroke="${INK}" stroke-width="${n(w * 0.7)}"/><ellipse cx="${n(bx + hw * 0.14)}" cy="${n(by)}" rx="${n(hw * 0.16)}" ry="${n(hw * 0.1)}" fill="#7fa3c2" stroke="${INK}" stroke-width="${n(w * 0.7)}"/>`;
  const [ex, ey] = P0(1); return s + [-0.5, 0, 0.5].map((u) => line(`M${n(ex + u * w1 / 2)},${n(ey)} q${n(u * 0.1 * hw)},${n(0.2 * hh)} ${n(u * 0.2 * hw)},${n(0.32 * hh)}`, w * 0.8, c)).join(""); }

// ---------------------------------------------------------------- cast
// variant overrides for Nils
const VAR = { tent: { col: "#c8d3d8", coat: false, under: null, shoe: "bare", roll: false, legs: "#4a4640" }, helmet: {}, hospital: { col: "#f0eee6", coat: false, under: null, pat: { kind: "stripe", gap: 22, a: "#b9cad6", w: 5 }, legs: "#f0eee6", shoe: "bare", collar: "shirt", tie: false },
  old62: { col: "#6c7278", coat: true, coatOpen: true, under: "#d9dcd6", legs: "#4a4a4a", shoe: "#1f1c1c" }, old62suit: { col: "#343a44", coat: true, coatOpen: true, under: "#e6e6e0", collar: "shirt", tie: "#5a3a3a", legs: "#343a44", shoe: "#1f1c1c", socks: "#7d8288" } };
const headVar = (id, v) => v === "old62" || v === "old62suit" ? { hair: "#b4b2ac", style: "slick", sk: "#dcb698", age: 2, hwr: 0.72, hi: "#d8d6d0" } : v === "hospital" ? { sk: mix("#e9c4a6", "#eef2f0", 0.25) } : {};
export function cast(id, o = {}) { const r = R[id]; if (!r) throw new Error("bodom cast: unknown " + id); const k = o.k ?? 1; K = k; HR.setScale(k);
  const v = o.variant || "", H_ = H(id) * (v.startsWith("old62") ? 0.98 : 1), hh = H_ / 13.12, hv = headVar(id, v), hw = hh * (hv.hwr || r.hwr), P_ = o.pose && POSES[id] && POSES[id][o.pose] ? POSES[id][o.pose]() : {};
  const hand = handLen(r), q = o.q ?? P_.q ?? 0, e = { ...(P_.e || {}), ...(o.e || {}) }, bw = H_ * r.bw, tilt = o.tilt ?? P_.tilt ?? 0, sg = (e.turn || 0), hx = q * bw * 0.257 * 0.85, hcY = -(H_ - hh * 1.13);
  const W = { ...WEAR[id], ...(DRESS[id] && (!v || v === "helmet") ? { dress: DRESS[id] } : {}), ...(VAR[v] || {}) }, sw = Math.sin(HR.__t || 0);
  const tdS = H_ * r.bw * 0.2, ho = { ...o, sway: 0 }, braidO = id === "anja" && o.hat !== false ? braid(id, H_, hh, hw, o.side ? "side" : o.back ? "back" : "front") : "";
  const front = o.side ? "" : o.back ? `<g transform="translate(0,${n(hcY)}) rotate(${n(tilt)})">${hatBack(id, v, hw, hh, ho)}</g>${braidO ? `<g transform="translate(0,${n(hcY)})">${braidO}</g>` : ""}` : `<g transform="translate(${n(hx)},${n(hcY)}) rotate(${n(tilt)})">${hat(id, v, hw, hh, ho)}</g>${braidO ? `<g transform="translate(${n(hx)},${n(hcY)})">${braidO}</g>` : ""}`;
  const overS = o.side ? `<g transform="translate(${n(tdS * 0.2)},${n(hcY)}) rotate(${n(tilt)})">${hatSide(id, v, hw, hh, ho)}</g>${braidO ? `<g transform="translate(${n(tdS * 0.2)},${n(hcY)})">${braidO}</g>` : ""}` : "";
  const car = r.car, sv = HR.HDATA[car]; HR.HDATA[car] = { ...headRec(id, hv), hw, hh };
  try { let s = (o.side ? HR.sideFig : HR.fig)({ who: car, H: H_, bw, kind: "pants", waistK: r.wa / r.bw, hipK: r.hi / r.bw, neckK: r.neckK, armK: 0.868, hand: hand * H_ / 238, collar: false, tie: false, roll: false, knee: false, socks: false, stub: false, dress: null, dressLow: null, still: false, ...W, ...P_, ...o, q, tilt, e: { mouth: "line", lid: 0.1, ...(o.side || o.back ? {} : { turn: clamp(q * 1.15, -0.82, 0.82) }), ...e }, id: o.id || id, front: front + (o.front || ""), over: overS + (o.over || ""), ...(o.back ? { back: true } : {}) }); if (P_.inPouch && LASTG && !o.back && !o.side) s += pouch(LASTG, cw(hh)); LASTG = null; return narrow(s, hand * H_ / 238, r, o.id || id, hh); }
  finally { HR.HDATA[car] = sv; } }
const base = (id, o) => cast(id, o);

// ---------------------------------------------------------------- poses (3 each) and faces
const arm = (u, e, b = 1, pose) => ({ fk: [u, e, b], ...(pose ? { pose } : {}) });
const HG = (id, q = 0.7) => { const H_ = H(id), hh = H_ / 13.12, hw = hh * R[id].hwr; return { H: H_, hh, hw, hc: -(H_ - hh * 1.13), hx: q * H_ * R[id].bw * 0.257 * 0.85 }; };
const tg = (x, y, pose = "open", elbow) => ({ to: [x, y], pose, ...(elbow ? { elbow } : {}) });
const AW = "down";
export const POSES = {
  // T8 (P5): every acting pose its own; hands go to TARGETS (the kit's two-bone arm, card px: feet y 0, body centre x 0); arms[0] = the near arm in a +q 3/4.
  //   No wrist crosses a wrist, no forearm crosses the trunk.
  nils: { rest: () => ({ q: 0.7, e: { brow: 0.15, look: [0.3, 0] }, arms: [AW, AW] }),
    laugh: () => { const g = HG("nils"); return { q: 0.6, e: { mouth: "smile", lid: 0.35, brow: -0.1, look: [0, -0.2] }, tilt: -5, arms: [tg(-0.1 * g.H, -0.53 * g.H, "grip", [-0.17 * g.H, -0.62 * g.H]), AW] }; },
    helmet: () => { const g = HG("nils"), w = [0.105 * g.H, -0.47 * g.H]; return { q: 0.7, e: { look: [0.4, 0], mouth: "smile", sm: 0.2 }, arms: [AW, tg(w[0], w[1], "hold", [0.13 * g.H, -0.62 * g.H])], held: `<g transform="translate(${n(w[0] + 0.035 * g.H)},${n(w[1] + 0.035 * g.H)}) rotate(-75) scale(0.95)">${helmet(g.hw, g.hh)}</g>` }; },
    shaken: () => ({ q: 0.5, e: { brow: 0.5, shock: 0.4, mouth: "line", look: [0.4, 0.1] }, arms: [arm(14, 140, 1, "open"), AW] }) },
  maila: { rest: () => ({ q: 0.7, e: { look: [-0.3, 0] }, arms: [AW, AW] }),
    laugh: () => { const g = HG("maila"); return { q: 0.6, e: { mouth: "smile", lid: 0.35, brow: -0.1, look: [0.2, -0.3] }, tilt: -8, arms: [AW, tg(0.2 * g.H, -0.6 * g.H, "palm", [0.12 * g.H, -0.64 * g.H])] }; },
    look: () => { const g = HG("maila"); return { q: 0.7, e: { brow: 0.3, look: [0.6, 0.1], mouth: "line" }, armsOver: true, arms: [{ elbowAt: [-0.17 * g.H, -0.87 * g.H], to: [g.hx - 0.9 * g.hw, g.hc - 0.45 * g.hh], pose: "palm" }, AW] }; } },   // shading her eyes: the forearm level, the hand across the brow
  seppo: { rest: () => { const g = HG("seppo"); return { q: 0.7, e: { mouth: "smile", sm: 0.3 }, arms: [tg(-0.08 * g.H, -0.49 * g.H, "grip", [-0.17 * g.H, -0.6 * g.H]), AW] }; },
    call: () => { const g = HG("seppo", 0.5); return { q: 0.5, e: { mouth: "open", lid: 0.2 }, tilt: -3, armsOver: true, arms: [tg(-0.056 * g.H, -0.81 * g.H, "palm", [-0.2 * g.H, -0.66 * g.H]), AW] }; },
    key: () => { const g = HG("seppo"), w = [0.075 * g.H, -0.68 * g.H]; return { q: 0.7, e: { mouth: "smile", sm: 0.3, look: [0.3, 0.2] }, arms: [AW, tg(w[0], w[1], "pinch", [0.1 * g.H, -0.55 * g.H])], held: `<g transform="translate(${n(w[0])},${n(w[1] - 0.075 * g.H)})"><circle r="${n(0.011 * g.H)}" fill="#c9ccce" stroke="${INK}" stroke-width="${n(cw(g.hh))}"/><rect x="${n(-0.003 * g.H)}" y="${n(-0.04 * g.H)}" width="${n(0.006 * g.H)}" height="${n(0.03 * g.H)}" fill="#c9ccce" stroke="${INK}" stroke-width="${n(cw(g.hh))}"/></g>` }; } },
  anja: { rest: () => { const g = HG("anja"); return { q: 0.7, e: { look: [0.3, 0] }, inPouch: 1, arms: [{ elbowAt: [-0.16 * g.H, -0.66 * g.H], to: [-0.025 * g.H, -0.585 * g.H], pose: "grip" }, { elbowAt: [0.17 * g.H, -0.63 * g.H], to: [0.03 * g.H, -0.585 * g.H], pose: "grip" }] }; },
    laugh: () => { const g = HG("anja", 0.6); return { q: 0.6, e: { mouth: "smile", lid: 0.35, brow: -0.1 }, tilt: 4, armsOver: true, arms: [tg(-0.032 * g.H, -0.813 * g.H, "open", [-0.17 * g.H, -0.66 * g.H]), AW] }; },
    push: () => { const g = HG("anja"); return { q: 0.7, tilt: 4, e: { look: [0.2, 0.2], brow: 0.2 }, arms: [tg(g.hx - 0.8 * g.hw, g.hc - 0.6 * g.hh, "palm", [-0.2 * g.H, -0.86 * g.H]), tg(g.hx + 0.75 * g.hw, g.hc - 0.6 * g.hh, "palm", [0.19 * g.H, -0.86 * g.H])] }; } },
  carpenter: { rest: () => ({ q: 0.6, e: { brow: 0, mouth: "line" }, arms: [AW, AW] }), stop: () => ({ q: 0.6, e: { shock: 0.5, mouth: "line" }, arms: [AW, arm(20, 100, 1, "open")] }), look: () => ({ q: 0.7, e: { brow: 0.2, look: [0.5, 0] }, arms: [AW, AW] }) },
  p1: { rest: () => ({ q: 0.6, arms: [AW, arm(20, 80, 1, "hold")] }), write: () => ({ q: 0.6, e: { look: [0, 0.8] }, arms: [arm(20, 90), arm(24, 90, 1, "hold")] }), up: () => ({ q: 0.6, e: { look: [0.3, -0.3] }, arms: [AW, AW] }) },
  p2: { rest: () => ({ q: 0.6, arms: [AW, AW] }), point: () => ({ q: 0.6, arms: [arm(80, 170, 1, "point"), AW] }), turn: () => ({ q: 0.4, e: { turn: 0.6 }, arms: [AW, AW] }) },
  boy1: { rest: () => ({ q: 0.7, arms: [AW, AW] }), shock: () => ({ q: 0.6, e: { shock: 0.5, mouth: "open", brow: 0.5 }, arms: [AW, AW] }), look: () => ({ q: 0.7, e: { look: [0.5, 0] }, arms: [AW, AW] }) },
  boy2: { rest: () => ({ q: 0.7, arms: [AW, AW] }), point: () => ({ q: 0.6, arms: [arm(80, 170, 1, "point"), AW] }), grip: () => ({ q: 0.6, e: { brow: 0.4 }, arms: [AW, arm(30, 90, 1, "grip")] }) },
  killer: { rest: () => ({ q: 0, arms: [AW, AW] }), arm: () => ({ q: 0, arms: [arm(12, 80, 1, "grip"), AW] }), back: () => ({ back: true, arms: [AW, AW] }) } };
for (const id of CAST) if (!POSES[id]) POSES[id] = { rest: () => ({ q: 0.6, arms: [AW, AW] }), look: () => ({ q: 0.6, e: { look: [0.4, 0] }, arms: [AW, AW] }), hand: () => ({ q: 0.5, arms: [arm(20, 100, 1, "open"), AW] }) };
export const FACES = { nils: [["rest", { brow: 0.15, mouth: "line", turn: 0.35 }], ["laugh", { mouth: "smile", lid: 0.35, brow: 0.2, turn: 0.3 }], ["asleep", { asleep: 1, blink: 1, turn: 0.2, mouth: "sleep" }], ["window", { lid: 0.3, look: [-0.8, 0], mouth: "line", turn: 0.3 }], ["remember", { shock: 0.5, brow: 0.6, lid: 0, look: [0, -0.3], mouth: "line" }], ["speak", { mouth: "open", mh: 0.04, turn: 0.3 }], ["shut", { blink: 1, brow: -0.3, mouth: "tight" }]],
  maila: [["rest", { turn: 0.3 }], ["laugh", { mouth: "smile", lid: 0.35, turn: 0.3 }], ["asleep", { blink: 1, mouth: "sleep", turn: 0.2 }]],
  seppo: [["rest half smile", { mouth: "smile", sm: 0.3, turn: 0.3 }], ["call", { mouth: "open", turn: 0.3 }], ["laugh", { mouth: "smile", lid: 0.35 }], ["asleep", { blink: 1, mouth: "open", turn: 0.4 }]],
  anja: [["laugh", { mouth: "smile", lid: 0.35, turn: 0.3 }], ["asleep", { blink: 1, mouth: "sleep", turn: 0.3 }], ["eyes open", { lid: 0, look: [0, 0], mouth: "line", turn: 0.3 }], ["shock", { shock: 0.3, lid: 0, brow: 0.75, mouth: "oval", mw: 0.18, mh: 0.09, look: [0, -0.25], turn: 0.3 }]],
  carpenter: [["rest", { turn: 0.3 }], ["shock", { shock: 0.5, mouth: "o", turn: 0.3 }]], boy1: [["rest", { turn: 0.3 }], ["shock", { shock: 0.5, mouth: "o", brow: 0.5, turn: 0.2 }]], boy2: [["rest", { turn: 0.3 }], ["look", { look: [-0.6, 0], brow: 0.4, turn: 0.3 }]],
  old62: [["cuffed", { lid: 0.4, look: [0, 0.2], mouth: "line", turn: 0.3 }], ["listen", { look: [0.5, 0], brow: 0.2, mouth: "line", turn: 0.3 }], ["bowed", { blink: 1, pitch: 14, mouth: "line" }]] };
// a face close: head only at head px, with hat/bandage part
export function face(id, e = {}, o = {}) { const v = o.variant || "", r = R[id], hh = (H(id) * (v.startsWith("old62") ? 0.98 : 1)) / 13.12, hv = headVar(id, v), hw = hh * (hv.hwr || r.hwr), k = o.px ? o.px / (2.05 * hh) : 1; K = k; HR.setScale(k);
  const car = r.car, sv = HR.HDATA[car]; HR.HDATA[car] = { ...headRec(id, hv), hw, hh }; try { const ee = { ...e }; if (ee.asleep) { ee.blink = 1; } return `<g transform="scale(${k})">${HR.headL(car, { sway: 0, ...ee }).back + HR.head(car, { sway: 0, ...ee })}${o.noPart ? "" : hat(id, v, hw, hh, { ...o, hat: o.hat })}</g>`; } finally { HR.HDATA[car] = sv; } }

// ---------------------------------------------------------------- bare feet, sleeping bags, sleepers
export function foot(o = {}) { const H_ = o.H ?? 760, L = 0.152 * H_, Wd = 0.058 * H_, an = 0.036 * H_, sk = mix(o.sk || SK.nils, "#8fa3b5", 0.15), w = 3, v = o.view || "top", cu = (o.curl || 0) * PI / 180;
  if (v === "side") return path(`M${n(-0.5 * an)},${n(-0.5 * L)} L${n(0.5 * an)},${n(-0.5 * L)} L${n(0.6 * an)},${n(-0.1 * L)} Q${n(0.7 * L)},${n(-0.1 * L)} ${n(0.78 * L)},${n(-0.05 * L)} Q${n(0.82 * L)},0 ${n(0.7 * L)},0 L${n(-0.35 * an)},0 Q${n(-0.7 * an)},${n(-0.1 * L)} ${n(-0.5 * an)},${n(-0.5 * L)}Z`, sk, w) + `<circle cx="${n(0.1 * an)}" cy="${n(-0.2 * L)}" r="${n(0.2 * an)}" fill="${skS(sk)}" opacity="0.7"/>`;
  const big = Wd * 0.3, toe = (x, y, rx, ry) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${sk}" stroke="${INK}" stroke-width="${w}"/>`, bt = -L + 0.1 * L;
  if (v === "sole") return path(`M${n(-0.4 * Wd)},0 C${n(-0.5 * Wd)},${n(-0.3 * L)} ${n(-0.5 * Wd)},${n(-0.8 * L)} ${n(-0.4 * Wd)},${n(-0.9 * L)} L${n(0.5 * Wd)},${n(-0.92 * L)} C${n(0.55 * Wd)},${n(-0.7 * L)} ${n(0.4 * Wd)},${n(-0.3 * L)} ${n(0.35 * Wd)},0Z`, sk, w) + `<ellipse cx="0" cy="${n(-0.1 * L)}" rx="${n(0.3 * Wd)}" ry="${n(0.1 * L)}" fill="${skS(sk)}"/><ellipse cx="${n(0.05 * Wd)}" cy="${n(-0.65 * L)}" rx="${n(0.4 * Wd)}" ry="${n(0.14 * L)}" fill="${skS(sk)}"/>`;
  return path(`M${n(-0.32 * Wd)},${n(0.0)} C${n(-0.5 * Wd)},${n(-0.3 * L)} ${n(-0.5 * Wd)},${n(-0.7 * L)} ${n(-0.4 * Wd)},${n(-0.88 * L)} L${n(0.5 * Wd)},${n(-0.88 * L)} C${n(0.52 * Wd)},${n(-0.6 * L)} ${n(0.4 * Wd)},${n(-0.3 * L)} ${n(0.32 * Wd)},0 Z`, sk, w) + `<g transform="rotate(${n(-o.curl || 0)} ${n(-0.2 * Wd)} ${n(-0.88 * L)})">${toe(-0.2 * Wd, -0.93 * L, big, 0.12 * L)}</g>` + toe(0.3 * Wd, bt + 0.0, 0.17 * Wd, 0.09 * L) + toe(0.17 * Wd, bt + 0.02 * L, 0.14 * Wd, 0.09 * L) + line(`M${n(0.1 * Wd)},${n(-0.9 * L)} v${n(0.04 * L)}`, 1.6, INK, 0.5) + line(`M${n(0.28 * Wd)},${n(-0.9 * L)} v${n(0.04 * L)}`, 1.6, INK, 0.5)
    + `<circle cx="${n(0.38 * Wd)}" cy="${n(0.0)}" r="${n(0.1 * Wd)}" fill="${skS(sk)}" opacity="0.7"/>`; }
// the old man's shoe (shot 6, same spot and angle as the bare foot in 5): black lace-up + grey sock + a thin ankle. view top | side; origin = heel centre, toes -y in top view
export function shoe(o = {}) { const H_ = o.H ?? 760, L = 0.152 * H_, Wd = 0.058 * H_ * 1.12, an = 0.036 * H_, w = 3, c = "#1f1c1c", sock = "#7d8288";
  if ((o.view || "top") === "side") return path(`M${n(-0.5 * an)},${n(-0.9 * L)} L${n(0.5 * an)},${n(-0.9 * L)} L${n(0.5 * an)},${n(-0.3 * L)} Q${n(0.8 * L)},${n(-0.3 * L)} ${n(0.88 * L)},${n(-0.08 * L)} L${n(0.88 * L)},0 L${n(-0.5 * an)},0Z`, c, w) + path(`M${n(-0.5 * an)},${n(-0.9 * L)} L${n(0.5 * an)},${n(-0.9 * L)} L${n(0.5 * an)},${n(-0.3 * L)} L${n(-0.5 * an)},${n(-0.3 * L)}Z`, sock, w) + line(`M${n(0.7 * L)},${n(-0.2 * L)} L${n(0.78 * L)},${n(-0.08 * L)}`, 4, "#9a9a9a", 0.7);
  return path(`M${n(-0.35 * Wd)},0 C${n(-0.52 * Wd)},${n(-0.3 * L)} ${n(-0.5 * Wd)},${n(-0.7 * L)} ${n(-0.34 * Wd)},${n(-0.92 * L)} Q0,${n(-1.04 * L)} ${n(0.4 * Wd)},${n(-0.92 * L)} C${n(0.55 * Wd)},${n(-0.6 * L)} ${n(0.4 * Wd)},${n(-0.3 * L)} ${n(0.35 * Wd)},0Z`, c, w) + line(`M${n(-0.3 * Wd)},${n(-0.78 * L)} Q0,${n(-0.7 * L)} ${n(0.3 * Wd)},${n(-0.78 * L)}`, 3, "#5a5656") + line(`M0,${n(-0.5 * L)} V${n(-0.2 * L)}`, 3, "#5a5656") + [0.2, 0.3, 0.4, 0.5].map((u) => line(`M${n(-0.14 * Wd)},${n(-u * L)} h${n(0.28 * Wd)}`, 2.4, "#8a8a8a", 0.8)).join("")
    + path(`M${n(-0.2 * an)},${n(0.28 * L)} L${n(0.2 * an)},${n(0.28 * L)} L${n(0.2 * an)},${n(0.28 * L + 60)} L${n(-0.2 * an)},${n(0.28 * L + 60)}Z`, sock, w).replace(/^/, "") + `<ellipse cx="0" cy="${n(-0.14 * L)}" rx="${n(0.28 * an)}" ry="${n(0.1 * L)}" fill="${sock}" stroke="${INK}" stroke-width="${w}"/>`; }
const BAGC = { maila: "#9c4a3a", nils: "#5f6b4a", seppo: "#3a4a66", anja: "#b8923e" };
export function bag(id, o = {}) { const Hh = o.H ?? H(id), w = 0.42 * Hh * (o.wk ?? 1), len = o.len ?? 0.82 * Hh, c = BAGC[id], b = (o.breath || 0) * 5, bp = (y) => Math.sin(clamp(y / len) * PI) * 0.02 * Hh; K = o.k ?? 1;
  let s = path(`M${n(-w / 2)},${n(-b)} L${n(w / 2)},${n(-b)} C${n(w / 2 + 6)},${n(0.3 * len)} ${n(w / 2 * 0.95)},${n(0.8 * len)} ${n(w * 0.22)},${n(len)} L${n(-w * 0.22)},${n(len - 0.05 * len)} C${n(-w / 2 * 0.95)},${n(0.8 * len)} ${n(-w / 2 - 6)},${n(0.3 * len)} ${n(-w / 2)},${n(-b)}Z`, c, 3);
  for (let y = 0.11 * Hh + 0.05 * Hh; y < len - 0.08 * Hh; y += 0.11 * Hh) s += line(`M${n(-w / 2 * 0.96)},${n(y)} Q0,${n(y + 0.008 * Hh * 2)} ${n(w / 2 * 0.96)},${n(y)}`, 1.5, mix(c, INK, 0.5), 0.8);
  return s + path(`M${n(-w / 2)},${n(-b)} L${n(w / 2)},${n(-b)} L${n(w / 2)},${n(0.045 * Hh - b)} L${n(-w / 2)},${n(0.045 * Hh - b)}Z`, "#d9cdb4", 2.6); }
export function sleeper(id, o = {}) { const t = o.t ?? 0, Hh = H(id), hh = hhOf(id), k = o.k ?? 1, ph_ = { maila: 0, nils: 0.9, seppo: 1.8, anja: 2.7 }[id] || 0, br = Math.sin(2 * PI * (t - ph_) / 4.2), rl = { maila: -80, nils: -20, seppo: 25, anja: 70 }[id];
  K = k; HR.setScale(k); const hw = hh * R[id].hwr, c = BAGC[id], r = R[id], car = r.car, sv = HR.HDATA[car]; HR.HDATA[car] = { ...headRec(id), hw, hh };
  try { const hd = o.away ? HR.head(car, { back: true, sway: 0 }) : HR.head(car, { turn: { maila: 0.5, nils: 0.3, seppo: -0.3, anja: -0.6 }[id], blink: 1, mouth: id === "seppo" ? "open" : "sleep", sway: 0, mw: 0.05 }), co = path(`M${n(-0.3 * Hh * r.bw / 0.215 * 0.9)},${n(0)} L${n(0.3 * Hh * 0.2)},0 L${n(0.3 * Hh * 0.2)},${n(0.06 * Hh)} L${n(-0.3 * Hh * 0.2)},${n(0.06 * Hh)}Z`, WEAR[id].under || WEAR[id].col, 2.6);
    return bag(id, { H: Hh, breath: br, wk: o.wk }) + co.replace(/^/, "") + `<g transform="translate(0,${n(-1.0 * hh)}) rotate(${rl * 0.25})">${hd}${o.away ? hatBack(id, "", hw, hh, { hat: id === "anja" ? false : undefined }) + (id === "anja" ? braid(id, Hh, hh, hw, "back").replace(/^/, "") : "") : id === "seppo" ? "" : hat(id, "", hw, hh, { hat: id === "anja" ? false : undefined, sway: 0 })}</g>` + (id === "nils" ? `<g transform="translate(${n(-0.12 * Hh)},${n(0.12 * Hh - br * 5)})">${HR.cast ? "" : ""}${path(`M0,0 l${n(0.18 * Hh)},0 l0,${n(0.045 * Hh)} l${n(-0.18 * Hh)},0Z`, WEAR.nils.under, 2.6)}</g>` : ""); }
  finally { HR.HDATA[car] = sv; } }
export function sleepRow(o = {}) { const t = o.t ?? 0, k = o.k ?? 1, ord = ["maila", "nils", "seppo", "anja"], sp = 0.4 * 760 * 0.97; let s = "";
  ord.forEach((id, i) => { s += `<g transform="translate(${n(i * sp * k)},0) scale(${k})">${sleeper(id, { t, k })}</g>`; }); return s; }

// ---------------------------------------------------------------- the killer (pieces only; one build, never a face)
let FID = 0;
const soft = (px) => { const id = `bk${FID++}`; return [`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${n(px / 2)}"/></filter>`, `filter="url(#${id})"`]; };
const bodyShape = (s, o = {}) => { const hip = 0, cr = -780 * s, sh = 420 * s, hd = 70 * s; return { hip, cr, sh, hd }; };
// P2 (FABLE-CHECK): ONE body drives K1-K6 (rel 1.07, shoulders 0.30 H, hip-length jacket, collar wedges, rubber boots).
// K1 = the kneeling outline (KNEEL_OUT, the frame-0 pose) as a soft shadow: 1122 px per metre at scale 1 (hip cut to crown 780 px); origin = hip cut, y up.
export function K1(o = {}) { const t = o.t ?? 0, L = ease((t - 0.3) / 0.1), c = mix(o.canvas || "#c4d3e0", "#1a2030", o.dark ?? 0.62 + 0.1 * L), s = (o.scale ?? 1) * 1122;
  const pose = o.armUp != null ? { el: [0.45, lerp(0.92, 1.0, o.armUp)], elD: [0, 0], fi: [lerp(0.42, 0.41, o.armUp), lerp(0.74, 1.15, o.armUp)] } : { el: [0.47, 0.92], elD: [-0.01, -0.04], fi: [0.42, 0.74] };   // T8: the K1 arm at the body's bone lengths (was 0.37 + 0.26 long)
  const X = ([u, v]) => [u * s, -(v - 0.3) * s], pts = KNEEL_OUT({ grow: L, arm: ease((t - 0.4) / 2.2), ...pose }, t).map(X), [def, flt] = soft(t >= 0.3 ? 3 : o.edge ?? 6);
  const F = X(pose.fi || KNEEL_OUT.parts.fist), bl = !o.noBlade && o.armUp == null && t < 0.4 ? `<path d="M${n(F[0] - 8)},${n(F[1] - 6)} L${n(F[0] - 52)},${n(F[1] + 80)} L${n(F[0] + 10)},${n(F[1] + 4)}Z"/>` : "";
  return `<defs>${def}</defs><g ${flt} fill="${c}"><path d="${sd(pts)}"/>${bl}</g>`; }
export function K2(o = {}) { const ph_ = o.phase ?? 0, c = "#1e2024", ht = 700, L = 300, lift = Math.sin(clamp(ph_ * 2 - 0.5, 0, 1) * PI) * 40, roll = ph_ < 0.4 ? ease(ph_ / 0.4) : 1, wet = "#14161a";
  let s = path(`M-90,${-ht} L100,${-ht} L116,-140 Q150,-110 170,-90 L ${L - 60},-50 C${L + 8},-44 ${L + 6},-4 ${L - 34},0 L-150,0 L-150,-60 Q-130,-100 -110,-140Z`.replace(/ L /g, " L"), c, 4);
  s += path(`M-150,0 L${L - 40},0 Q${L - 6},0 ${L - 6},-14 L-150,-14Z`, "#0f1114", 3) + [0, 1, 2, 3, 4].map((i) => line(`M${-130 + i * 70},-2 v-10`, 3, "#5d6f80", 0.6)).join("") + path(`M-150,-14 L${L - 10},-14 L${L - 20},-110 L-120,-150Z`, "none", 0);
  s += path(`M-90,${-ht} Q-110,${-ht - 60} -40,${-ht - 90} L70,${-ht - 90} Q150,${-ht - 60} 120,${-ht}Z`, "#22252c", 3) + path(`M-100,-200 L110,-200 L116,-140 L-110,-140Z`, wet, 0) + line(`M-70,${-ht + 40} L-50,-210`, 14, "#5d6f80", 0.55) + line(`M${L - 90},-70 q40,-20 70,-14`, 8, "#5d6f80", 0.6) + line(`M-100,-190 H120`, 2, INK2, 1) + line(`M-100,-170 H116`, 2, INK2, 1);
  for (const [x, y] of [[40, -300], [70, -440], [-30, -520], [200, -60]]) s += `<ellipse cx="${x}" cy="${y}" rx="7" ry="10" fill="#8fa3b5" opacity="0.8"/>`; s += [[260, -26], [244, -40], [275, -30]].map(([x, y]) => line(`M${x},${y} l10,-14`, 3, "#8a8a4a")).join("");
  if (ph_ > 0.5) for (let i = 0; i < 3; i++) s += `<ellipse cx="${L - 20}" cy="${-30 + (ph_ - 0.5) * 120 * (i + 1) * 0.4 + i * 14}" rx="5" ry="8" fill="#8fa3b5" opacity="0.8"/>`;
  // P2 heel roll: 0 heel strike (toe up 20 deg about the heel) -> 0.3 flat -> 0.6 back heel peeled 30 deg about the toe -> swing (lift 40 px) -> 1
  const hr = ph_ < 0.3 ? `rotate(${n(-20 * (1 - ease(ph_ / 0.3)))} -150 0)` : `rotate(${n(30 * (ph_ < 0.6 ? ease((ph_ - 0.3) / 0.3) : 1 - ease((ph_ - 0.6) / 0.4)))} ${L - 20} 0)`, lf = ph_ > 0.6 ? Math.sin(PI * (ph_ - 0.6) / 0.4) * 40 : 0;
  logFoot({ owner: "k2.boot", at: [(o.ox || 0) + L * 0.4, (o.oy || 0)], planted: ph_ < 0.6 }); void lift; return `<g transform="translate(0,${n(-lf)}) ${hr}">${s}</g>`; }
export function K3(o = {}) { const t = o.t ?? 0, sc = (o.w ?? 330) / 330, hand = { x: 1080 - 330 + (t < 0.6 ? (1 - ease(t / 0.6)) * 260 : 0) + (t > 1.7 ? ease((t - 1.7) / 0.7) * 300 : 0) - 70 * ease((t - 0.8) / 0.9) * 0, y: 400 + (t > 0.8 && t < 1.7 ? 70 * ease((t - 0.8) / 0.9) : 0) - (t > 1.7 ? ease((t - 1.7) / 0.7) * 200 : 0) };
  return attachedArm({ root: { edge: "top", at: 0.9 }, hand: { x: o.x ?? hand.x, y: o.y ?? hand.y }, scale: 1.3 * sc * 0.9, sleeve: "#262c38", skin: "#2e211c", pose: t > 1.7 ? "grip" : "pinch", cuff: true, owner: "k3", W: o.W ?? 1080, H: o.H ?? 1920 }); }
// K4 = the back-3/4 of that body at the tent: bent 25 deg at the hip, his left forearm flat ON the canvas (one continuous sleeve), head below the
// shoulder line, flat #1c2230 with 4 inner lines (collar wedge, back seam, hem, boot tops), 660 px, feet wide + contact shadow. Origin = between the
// boots on the ground, the canvas to +x (forearm on the line x 290..360).
export function K4(o = {}) { const t = o.t ?? 0, c = "#1c2230", lc = "#3a4458", lean = 4 * (Math.exp(-(((t - 0.3) / 0.15) ** 2)) + Math.exp(-(((t - 0.8) / 0.15) ** 2))), s = (o.px ?? 660) / 668;
  const ln = (d) => line(d, 3.5, lc, 1);
  let b = `<ellipse cx="0" cy="-4" rx="230" ry="20" fill="#0e1018" opacity="0.35"/>`;
  b += path("M-62,-600 C-92,-540 -108,-470 -110,-395", "none", 0, `stroke="${c}" stroke-width="54" stroke-linecap="round"`) + `<ellipse cx="-112" cy="-372" rx="30" ry="38" fill="${c}"/>`;
  b += path("M-100,-340 C-122,-450 -80,-600 20,-652 C80,-682 160,-668 195,-628 C228,-590 226,-540 200,-500 C175,-455 132,-405 116,-345 L108,-160 Q140,-150 150,-34 Q152,0 120,0 L45,0 Q34,0 36,-30 L40,-158 L5,-300 L-30,-300 L-55,-158 L-56,-30 Q-56,0 -68,0 L-140,0 Q-162,0 -160,-34 Q-150,-150 -108,-162 Z", c, 0);
  b += `<ellipse cx="238" cy="-584" rx="48" ry="56" fill="${c}" transform="rotate(18 238 -584)"/>`;
  b += path("M120,-612 C200,-560 255,-520 288,-492 L356,-636", "none", 0, `stroke="${c}" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"`) + `<ellipse cx="368" cy="-668" rx="30" ry="40" fill="${c}" transform="rotate(25 368 -668)"/>`;
  b += ln("M150,-648 L176,-612 L204,-640") + ln("M70,-662 C30,-570 2,-460 6,-352") + ln("M-108,-352 Q0,-332 114,-358") + ln("M-160,-150 H-56") + ln("M40,-152 H146");
  b += path("M-100,-340 C-122,-450 -80,-600 20,-652", "none", 0, `stroke="#dfe8ee" stroke-width="3" opacity="0.85"`);
  return `<g transform="scale(${n(s * 1000) / 1000}) rotate(${n(lean)} 0 0)">${b}</g>`; }
// K5 = that body's FRONT silhouette, flat #0c0d12, no inner lines, standing still (shot 24). Built at 760 px tall (o.px or push 0..1 -> 640..820):
// shoulders 228, head 115 x 84 tilted 4 deg overlapping the shoulder line 12 px, arms their own shapes with a 18 px light gap armpit -> wrist, mitts at
// mid-thigh, legs apart (gap 20) lost in mist below the knee. Eyes: core 12 px #ff2a1c, halo r 20 #c81e14 at 35 %, 26 px apart, the left 3 px lower.
// o.mist false = no mist (the set draws its own; the band behind him must stay lighter than he is: #d4e8f8). Origin = ground centre, y up.
export function K5(o = {}) { const p = o.push ?? 0, s = (o.px ?? lerp(640, 820, p)) / 760, dim = o.dim ?? 1, c = "#0c0d12", gid = uid("k5m");
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#c81e14" opacity="${n(0.35 * dim)}"/><circle cx="${x}" cy="${y}" r="6" fill="#ff2a1c" opacity="${dim}"/>`;
  const mist = o.mist !== false;
  let b = mist ? `<defs><radialGradient id="${gid}b"><stop offset="0" stop-color="#d4e8f8" stop-opacity="0.7"/><stop offset="0.6" stop-color="#d4e8f8" stop-opacity="0.35"/><stop offset="1" stop-color="#d4e8f8" stop-opacity="0"/></radialGradient><radialGradient id="${gid}f"><stop offset="0" stop-color="#d4e8f8"/><stop offset="0.55" stop-color="#d4e8f8" stop-opacity="0.9"/><stop offset="1" stop-color="#d4e8f8" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="-420" rx="420" ry="230" fill="url(#${gid}b)"/>` : "";
  b += path("M-16,-660 C-60,-662 -100,-652 -114,-628 C-126,-600 -100,-575 -88,-560 C-86,-470 -84,-410 -88,-345 L-92,-120 L-10,-120 L-8,-330 L8,-330 L10,-120 L92,-120 L88,-345 C84,-410 86,-470 88,-560 C100,-575 126,-600 114,-628 C100,-652 60,-662 16,-660 Z", c, 0);
  for (const sd_ of [-1, 1]) b += path(`M${sd_ * 118},-626 C${sd_ * 136},-600 ${sd_ * 140},-520 ${sd_ * 138},-430 L${sd_ * 136},-392 L${sd_ * 108},-392 L${sd_ * 106},-430 C${sd_ * 106},-500 ${sd_ * 106},-548 ${sd_ * 104},-570 Z`, c, 0) + `<ellipse cx="${sd_ * 122}" cy="-352" rx="27" ry="44" fill="${c}"/>`;
  b += `<g transform="rotate(4 0 -650)"><ellipse cx="0" cy="-702" rx="42" ry="58" fill="${c}"/>${eye(-13, -708 + 3)}${eye(13, -708)}</g>`;
  if (mist) b += `<ellipse cx="0" cy="-90" rx="330" ry="170" fill="url(#${gid}f)"/>`;
  return `<g transform="scale(${n(s * 1000) / 1000})">${b}</g>`; }
// K6 = the blond man (shot 33), back view: straw hair #e0cf9a (the lightest spot inside his mask), gloves #2e211c, neck under the DAWN tint,
// rim #dfe8ee 3 px on the lake side (o.rim "left" | "right", default left). Card units: the caller scales by px / H("killer") (o.px only sets the line weight).
export function K6(o = {}) { const k = (o.px ?? 340) / H("killer"); K = k;
  const sv = cast("killer", { back: true, k, walk: o.walk, hat: false, arms: [AW, AW], e: { turn: 0 }, ...o.opts }).replace(/#4b2b1f/gi, "#2e211c").replace(/#6e4634/gi, "#3a2a22").replace(/#6b4230/gi, "#3c2c24");
  return HR.rim(sv, { [o.rim || "left"]: "#dfe8ee", w: 3, k }); }
export const kiosk = (o = {}) => `<g fill="#1e1a1c">${path(`M-150,0 C-150,-60 -90,-80 -40,-95 L-40,-135 C-60,-150 -70,-210 -40,-250 C-20,-275 20,-275 40,-250 C70,-210 60,-150 40,-135 L40,-95 C90,-80 150,-60 150,0Z`, "#1e1a1c", 0)}${o.ear ? `<ellipse cx="62" cy="-195" rx="10" ry="22"/>` : ""}</g>`;

// ---------------------------------------------------------------- handcuffs
export const handcuffs = (o = {}) => { const Hh = o.H ?? 760, r = 0.05 * Hh / 2, w = 3, ring = (x) => `<circle cx="${x}" cy="0" r="${n(r)}" fill="none" stroke="${INK}" stroke-width="${n(r * 0.5 + w)}"/><circle cx="${x}" cy="0" r="${n(r)}" fill="none" stroke="#aeb4b8" stroke-width="${n(r * 0.5)}"/><path d="M${n(x - r * 0.8)},${n(-r * 0.4)} a${n(r)},${n(r)} 0 0 1 ${n(r * 0.8)},${n(-r * 0.6)}" stroke="#fff" stroke-width="2" fill="none" opacity="0.8"/><path d="M${n(x - r)},${n(r * 0.3)} a${n(r)},${n(r)} 0 0 0 ${n(r * 1.6)},${n(r * 0.8)}" stroke="#7c8388" stroke-width="${n(r * 0.25)}" fill="none"/>`, d = o.gap ?? 2.6 * r;
  return `<g>${ring(-d / 2)}${ring(d / 2)}${[-0.2, 0.2].map((u) => `<ellipse cx="${n(u * d)}" cy="0" rx="${n(r * 0.3)}" ry="${n(r * 0.18)}" fill="#aeb4b8" stroke="${INK}" stroke-width="${w}"/>`).join("")}</g>`; };

// ---------------------------------------------------------------- body MOVES (section 7), keyed functions of u in 0..1
const lerpA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const sw = (u0, u1, u) => ease((u - u0) / (u1 - u0));
const rotAbout = (s, deg, x, y) => `<g transform="rotate(${n(deg)} ${n(x)} ${n(y)})">${s}</g>`;
const hipY = (id) => -0.47 * H(id);
const M1 = (u, o = {}) => cast(o.id || "carpenter", { q: 0.5, walk: (u * (o.steps || 1)) % 1, arms: [{ fk: [14 * Math.sin(2 * PI * u), 170, 1] }, { fk: [14 * Math.sin(2 * PI * u + PI), 170, 1] }], still: true, ...o });
const M2 = (u, o = {}) => { const bump = Math.sin(2 * PI * u * 4) * 10, id = o.id || "nils";
  return `<g transform="translate(0,${n(bump)})">${ph(420, 220, "bike")}</g>` + `<g transform="translate(-20,${n(-210 + Math.sin(2 * PI * u * 4 - 0.7) * 10)}) scale(0.6)">${cast(id, { q: 0.7, pose: "rest", arms: [{ fk: [30, 150, 1, 1], pose: "hold", bar: { d: 30, fill: "#444" } }, { fk: [30, 150, 1, 1], pose: "hold", bar: { d: 30, fill: "#444" } }], legsSit: 1 })}</g>`; };
const M3 = (u, o = {}) => { const a = sw(0.25, 0.7, u), lean = 20 * Math.sin(PI * clamp((u - 0.25) / 0.45)) * 1; return `<g transform="translate(120,0)">${ph(300, 160, "bike")}</g>` + rotAbout(cast("nils", { q: -0.7, walk: u < 0.9 ? 0.25 + 0.5 * a : 0, arms: [AW, AW], still: true }), lean, 0, -380); };
const M4 = (u, o = {}) => { const d = 0.12 * H("maila") * sw(0.55, 0.75, u) * (1 - sw(0.75, 1, u) * 0), kn = 15 * Math.sin(PI * clamp((u - 0.55) / 0.45)); return `<g transform="translate(0,${n(-0.12 * H("maila") * (1 - sw(0.4, 0.7, u)) )})">${cast("maila", { q: 0.6, arms: [{ fk: [90 - 20 * u, 150, 1, 1], pose: "palm" }, { fk: [90 - 20 * u, 150, -1, 1], pose: "palm" }], still: true })}</g>`; };
const M5 = (u, o = {}) => { const up = sw(0, 0.6, u), down = sw(0.7, 1, u); return cast("nils", { variant: "helmet", q: 0.6, tilt: -5 * Math.sin(PI * clamp(u * 1.4)), arms: [{ fk: [lerp(10, 100, up) * (1 - down) + down * 20, lerp(160, 70, up) * (1 - down) + down * 120, 1], pose: "grip" }, { fk: [lerp(10, 100, up) * (1 - down) + down * 10, lerp(160, 70, up) * (1 - down) + down * 160, -1], pose: "grip" }], hat: u < 0.55, flat: u < 0.9 ? 0.4 : 0.4 * (1 - (u - 0.9) * 10) }); };
const M6 = (u, o = {}) => rotAbout(cast("seppo", { q: 0.7, walk: (u * 2) % 1, arms: [{ fk: [50, 150, 1, 1], pose: "hold", bar: { d: 30, fill: "#444" } }, { fk: [50, 150, 1, 1], pose: "hold", bar: { d: 30, fill: "#444" } }] }), 15, 0, -380) + `<g transform="translate(-260,0)">${rotAbout(cast("anja", { q: 0.7, walk: (u * 2 + 0.5) % 1, arms: [{ fk: [60, 150, 1, 1], pose: "palm" }, { fk: [60, 150, 1, 1], pose: "palm" }] }), 10, 0, -330)}</g><g transform="translate(-130,0)">${ph(260, 140, "bike")}</g>`;
const M7 = (u, o = {}) => { const id = o.id || "killer", up = sw(0, 1, u), tr = 20 * Math.sin(PI * clamp(u * 1.3)), h = H(id), dy = (1 - up) * 0.3 * h; return `<g transform="translate(0,${n(dy)})">${rotAbout(cast(id, { q: 0, back: true, hat: false, arms: [{ fk: [10 + 20 * (1 - up), 130 + 40 * up, 1] }, { fk: [10 + 20 * (1 - up), 130 + 40 * up, -1] }], still: true }), tr, 0, hipY(id))}</g>`; };
const M8 = (u, o = {}) => { const a = sw(0, 0.9, u); return `<g transform="translate(0,${n(0.28 * H("nils") * a)}) rotate(${n(-80 * a)} 0 0)">${cast("nils", { variant: "tent", q: 0.4, arms: [{ fk: [lerp(60, 14, a), 140, 1], pose: "open" }, AW] })}</g>` + `<rect x="-200" y="0" width="400" height="14" fill="#c4d3e0" stroke="${INK}"/>`; };
const M9 = (u, o = {}) => { const a = sw(0.1, 0.8, u); return rotAbout(`<g transform="translate(0,${n(0.17 * H("conscript") * a)})">${cast("conscript", { q: 0.7, arms: [{ fk: [20, 120, 1, 1], pose: "hold", bar: { d: 12, fill: "#6a4a32" } }, AW], still: true })}</g>`, 30 * a, 0, hipY("conscript") + 0.17 * H("conscript") * a); };
const M10 = (u, o = {}) => { const a = sw(0, 1, u); return `<g transform="translate(0,${n(a * 10)})">${cast("nils", { variant: "old62suit", q: 0.6, tilt: 18 * a, e: { blink: u > 0.75 ? 1 : 0, pitch: 12 * a, mouth: "line" }, arms: [AW, AW] })}</g>`; };
const M11 = (u, o = {}) => { const a = sw(0.1, 0.9, u); return `<g transform="rotate(-82) translate(0,0)"><g transform="translate(${n(-0.1 * H("boy1") * 0)},0)">${cast("boy1", { q: 0.4, arms: [{ fk: [80, 100, 1], pose: "grip" }, { fk: [80, 100, -1], pose: "grip" }], still: true })}</g></g><g transform="translate(240,${n(-60 + a * 0.14 * H("boy1"))})">${ph(110, 60, "binocs")}</g>`; };
export const M = { 1: M1, 2: M2, 3: M3, 4: M4, 5: M5, 6: M6, 7: M7, 8: M8, 9: M9, 10: M10, 11: M11 };
export const MOVES = { 1: { name: "walk", dur: 1.1, who: "carpenter" }, 2: { name: "ride + pillion", dur: 2.3, who: "all four" }, 3: { name: "climb off", dur: 0.9, who: "nils" }, 4: { name: "jump down", dur: 0.7, who: "maila" }, 5: { name: "helmet off", dur: 0.7, who: "nils" }, 6: { name: "push a bike", dur: 1.2, who: "seppo+anja" }, 7: { name: "stand up", dur: 0.7, who: "K6 / judges" }, 8: { name: "lie down", dur: 0.9, who: "nils" }, 9: { name: "kneel", dur: 0.5, who: "searcher" }, 10: { name: "head bows", dur: 0.8, who: "nils 62" }, 11: { name: "prone, binoculars lower", dur: 0.5, who: "boys" } };

// ================================================================ T3 (Opus senior builder, 3 Dec 2026): FABLE-CHECK F2 + F3 (people side) + P1
// USAGE (added; the director reads this)
//   head2(id, e, o) -> svg: the head at o.px (chin to crown), origin = skull centre; e.prof 1 = profile (faces +x), e.back 1 = back of the head;
//     hat / quiff / braid parts follow the view. o.variant as cast().
//   lyingInBag(id, o) -> svg in FRAME px: a sleeper drawn ALONG A BODY AXIS (never an upright fig). o: head [x,y] = head centre, hip [x,y],
//     hpx (chin-to-crown px) [180], roll (deg from upright, crown toward the axis start) [50], e (face fields) [asleep], wS / wH (bag width px at
//     the shoulder / hip) [1.25 / 1.65 hpx], col (bag fill) [BAGC[id]], dark 0..1 (DAWN shade on the bag) [0.42], sink (head in the pillow) [0.3],
//     pillow colour [rolled clothes of id], t (clip time), ph (breath offset s) [0], breath px [5] period 4.2 s, band true (turned-back flannel
//     #d9cdb4, 45 px, U under the chin), arm { elbow, wrist } a forearm lying on top of the bag (attachedArm), hand { root, wrist, ang } an open
//     hand reaching out of the bag (attachedArm), hairLock (Maila: hair across the cheek + red clip) [id === maila], quilt [6] lines.
//     Returns { svg, top } (top = the bag's upper edge polyline, for the valley / rim). Logs arms + hands (armcheck / handcheck).
//   KNEEL_OUT(pose, t) -> [[u, v]] metres: the killer (one heavy body, D3) kneeling on one knee outside the lake wall, bent over it, the knife
//     arm on +u (door side), elbow out, a light gap between forearm and torso. pose = { lean deg [0], g size [1], wk width squeeze [1] (true proportions;
//     the frame-0 scene fits it to the slope so the shadow READS as a man on screen), grow 0..1 (+6 % lean-in), arm 0..1 (elbow travels down-forward), el / elD / fi (elbow start, its travel, fist; body metres) }. For SETS shadowOnCanvas(K, KNEEL_OUT, pose, t, { at }).
//   rig(id, J, o) -> svg card (y 0 = floor, x 0 = under the hip joint at J.x): THE JOINTED PROFILE BODY (faces +x; o.fs -1 mirrors).
//     J = { x, y (hip joint, card px; y negative = above the floor), R (deg, whole-body roll about the hip, + clockwise), trunk (deg from up,
//     + forward), neck (deg, + chin down), legs [[thigh deg from down + forward, knee bend deg, foot deg], far, near], arms [[shoulder deg from
//     down + forward, elbow bend deg, hand pose], far, near], e (face), back (head seen from behind) }. Bones are constant (thigh 0.245 H,
//     shin 0.235, upper arm 0.185, forearm 0.16, trunk 0.29, neck 0.04; hand 0.09). o.k scale, o.at [x,y] frame origin of the card (logs),
//     o.ground true = the lowest point lands on y 0, o.bare bare feet, o.variant, o.owner. Logs both arms + hands.
//   POSE.stand | walk(ph) | seated | astride | pillion | kneel | prone | lieSide | lieBack | elbow (M8 start) -> J ;  mixJ(A, B, u) blends joint by joint.
const T3 = { };
const v2 = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, s) => [a[0] * s, a[1] * s], len: (a) => Math.hypot(a[0], a[1]),
  nrm: (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }, rot: (a, deg) => { const c = Math.cos(deg * PI / 180), s = Math.sin(deg * PI / 180); return [a[0] * c - a[1] * s, a[0] * s + a[1] * c]; } };
const dn = (deg) => [Math.sin(deg * PI / 180), Math.cos(deg * PI / 180)];      // a limb direction: deg from straight down, + toward +x
const pd = (pts, close = true) => { if (pts.length < 3) return ""; let d = `M${n(pts[0][0])},${n(pts[0][1])}`; for (let i = 1; i < pts.length; i++) d += `L${n(pts[i][0])},${n(pts[i][1])}`; return d + (close ? "Z" : ""); };
// a smooth closed path through pts (quadratic through the mid points)
const sd = (pts) => { const m = pts.length; if (m < 3) return ""; const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = mid(pts[m - 1], pts[0]), d = `M${n(s[0])},${n(s[1])}`;
  for (let i = 0; i < m; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % m]); d += `Q${n(p[0])},${n(p[1])} ${n(q[0])},${n(q[1])}`; } return d + "Z"; };
const chaikin = (P, it = 2) => { let A = P; for (let k = 0; k < it; k++) { const B = [A[0]]; for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1]; B.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25, a[2] * 0.75 + b[2] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75, a[2] * 0.25 + b[2] * 0.75]); } B.push(A[A.length - 1]); A = B; } return A; };
// a tapered tube through joints [[x,y,w],...] with round ends -> closed outline points
const tubeP = (J) => { const C = chaikin(J, 2), L = [], Rr = [];
  for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], t = v2.nrm([b[0] - a[0], b[1] - a[1]]), nn = [-t[1], t[0]], w = C[i][2] / 2; L.push([C[i][0] + nn[0] * w, C[i][1] + nn[1] * w]); Rr.push([C[i][0] - nn[0] * w, C[i][1] - nn[1] * w]); }
  const cap = (c, t, w, s) => { const out = []; for (let k = 1; k < 6; k++) { const a = (k / 6) * PI, d = v2.add(v2.mul([-t[1], t[0]], Math.cos(a) * s), v2.mul(t, Math.sin(a))); out.push([c[0] + d[0] * w, c[1] + d[1] * w]); } return out; };
  const e = C[C.length - 1], te = v2.nrm([e[0] - C[C.length - 2][0], e[1] - C[C.length - 2][1]]), s0 = C[0], ts = v2.nrm([C[1][0] - s0[0], C[1][1] - s0[1]]);
  return [...L, ...cap(e, te, e[2] / 2, 1), ...Rr.reverse(), ...cap(s0, [-ts[0], -ts[1]], s0[2] / 2, 1)]; };
const fillP = (pts, fill, w, ex = "") => `<path d="${sd(pts)}" fill="${fill}" stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" ${ex}/>`;
const BAGC2 = { maila: "#c4562a", nils: "#4e7a3a", seppo: "#2e4e8e", anja: "#d0a032" };   // SETS line 30: one object, one colour

export function head2(id, e = {}, o = {}) { const v = o.variant || "", r = R[id], hh = (H(id) * (v.startsWith("old62") ? 0.98 : 1)) / 13.12, hv = headVar(id, v), hw = hh * (hv.hwr || r.hwr), k = (o.px || headPx(id)) / (2.05 * hh); K = k; HR.setScale(k);
  const car = r.car, svv = HR.HDATA[car]; HR.HDATA[car] = { ...headRec(id, hv), hw, hh };
  try { const ee = { sway: 0, ...e }; if (ee.asleep) ee.blink = 1; const part = o.noPart ? "" : ee.prof ? hatSide(id, v, hw, hh, o) : ee.back ? hatBack(id, v, hw, hh, o) : hat(id, v, hw, hh, o);
    const br = id === "anja" && o.hat !== false ? braid(id, H(id), hh, hw, ee.prof ? "side" : ee.back ? "back" : "front") : "";
    const L = HR.headL(car, ee); return `<g transform="scale(${n(k)})">${L.back}${br}${L.mid}${L.face}${part}</g>`; } finally { HR.HDATA[car] = svv; } }

// ---- F2: the sleeper along a body axis
const PILLOW = { nils: "#3b2a22", maila: "#7a3a30", seppo: "#56687a", anja: "#8fa58a" };
export function lyingInBag(id, o = {}) {
  const hp = o.hpx ?? 180, Hd = o.head, Hp = o.hip, ax = v2.nrm(v2.sub(Hp, Hd)), nr = [ax[1], -ax[0]], Lh = v2.len(v2.sub(Hp, Hd)), t = o.t ?? 0, roll = o.roll ?? 50;
  const col = o.col || BAGC2[id], dk = o.dark ?? 0.42, lit = mix(col, "#1c2850", dk), shd_ = mix(col, "#0e1430", Math.min(1, dk + 0.25)), wS = o.wS ?? 1.25 * hp, wH = o.wH ?? 1.65 * hp;
  const br = (o.breath ?? 5) * Math.sin(2 * PI * (t + (o.ph ?? 0)) / 4.2), P_ = (s, w) => v2.add(v2.add(Hd, v2.mul(ax, s)), v2.mul(nr, w));
  const s0 = 0.42 * hp, sS = s0 + 0.35 * hp, sEnd = Lh + 900, W = (s) => s < sS ? lerp(wS * 0.82, wS, (s - s0) / (sS - s0)) : s < Lh ? lerp(wS, wH, (s - sS) / (Lh - sS)) : wH * (1 + 0.15 * Math.min(1, (s - Lh) / 600));
  const lift = (s) => 0.10 * hp * Math.exp(-(((s - sS) / (0.5 * hp)) ** 2)) + 0.12 * hp * Math.exp(-(((s - Lh) / (0.7 * hp)) ** 2));
  const up = [], lo = [], N = 40; for (let i = 0; i <= N; i++) { const s = s0 + (sEnd - s0) * i / N, w = W(s) / 2; up.push(P_(s, w + lift(s) + br * Math.exp(-(((s - sS) / hp) ** 2)))); lo.push(P_(s, -w)); }
  const gid = uid("bag"), g0 = P_(sS, wS / 2), g1 = P_(sS, -wS / 2);
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(g0[0])}" y1="${n(g0[1])}" x2="${n(g1[0])}" y2="${n(g1[1])}"><stop offset="0" stop-color="${mix(lit, "#c4d3e0", 0.1)}"/><stop offset="0.45" stop-color="${lit}"/><stop offset="1" stop-color="${shd_}"/></linearGradient></defs>`;
  // pillow (rolled clothes) behind the head, dented
  const pc = mix(o.pillow || PILLOW[id], "#1c2850", 0.25), pC = P_(-0.28 * hp, -0.08 * hp), ang = Math.atan2(nr[1], nr[0]) * 180 / PI;
  s += `<g transform="translate(${n(pC[0])},${n(pC[1])}) rotate(${n(ang)})"><path d="M${n(-0.95 * hp)},0 C${n(-0.95 * hp)},${n(-0.42 * hp)} ${n(0.95 * hp)},${n(-0.42 * hp)} ${n(0.95 * hp)},0 C${n(0.95 * hp)},${n(0.36 * hp)} ${n(-0.95 * hp)},${n(0.36 * hp)} ${n(-0.95 * hp)},0Z" fill="${pc}" stroke="${INK}" stroke-width="3.5"/>`
    + `<path d="M${n(-0.7 * hp)},${n(0.05 * hp)}Q0,${n(0.3 * hp)} ${n(0.7 * hp)},${n(0.05 * hp)}" stroke="${mix(pc, "#000", 0.35)}" stroke-width="3" fill="none"/>` + (id === "nils" ? `<path d="M${n(-0.5 * hp)},${n(-0.2 * hp)}q${n(0.2 * hp)},${n(-0.06 * hp)} ${n(0.4 * hp)},0M${n(0.2 * hp)},${n(-0.24 * hp)}q${n(0.2 * hp)},${n(-0.04 * hp)} ${n(0.4 * hp)},${n(0.02 * hp)}" stroke="#6b5444" stroke-width="5" fill="none" stroke-linecap="round"/>` : "") + `</g>`;
  // neck + day collar under the head, then the bag over them
  const r = R[id], skin = r.sk, nk = P_(0.55 * hp, 0), W_ = WEAR[id] || {};
  s += line(`M${n(Hd[0])},${n(Hd[1])}L${n(nk[0])},${n(nk[1])}`, 0.36 * hp + 5, INK) + line(`M${n(Hd[0])},${n(Hd[1])}L${n(nk[0])},${n(nk[1])}`, 0.36 * hp, mix(skin, "#3a4a7a", 0.18));
  const cA = P_(0.5 * hp, 0.3 * hp), cB = P_(0.5 * hp, -0.3 * hp), cM = P_(0.64 * hp, 0), cc = mix(W_.under || W_.col || "#e0d8c8", "#2a3a6a", 0.25);
  s += `<path d="M${n(cA[0])},${n(cA[1])}L${n(cM[0])},${n(cM[1])}L${n(cB[0])},${n(cB[1])}L${n(P_(0.8 * hp, -0.36 * hp)[0])},${n(P_(0.8 * hp, -0.36 * hp)[1])}L${n(P_(0.8 * hp, 0.36 * hp)[0])},${n(P_(0.8 * hp, 0.36 * hp)[1])}Z" fill="${cc}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="${sd([...up, ...lo.slice().reverse()])}" fill="url(#${gid})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  // quilt lines across, bowed 15-40 px toward the feet
  const nq = o.quilt ?? 6; for (let i = 1; i <= nq; i++) { const sq = sS + (sEnd - sS) * (i / (nq + 1)) * 0.55, w = W(sq) / 2, a = P_(sq, w + lift(sq) * 0.8), b = P_(sq, -w), m = P_(sq + 15 + 25 * i / nq, 0); s += line(`M${n(a[0])},${n(a[1])}Q${n(m[0])},${n(m[1])} ${n(b[0])},${n(b[1])}`, 3, mix(shd_, "#000", 0.25), 0.8); }
  // rim on the canvas side of the mound (3 px #c4d3e0)
  s += `<path d="${pd(up.slice(0, 30), false)}" fill="none" stroke="#c4d3e0" stroke-width="3" opacity="0.85" transform="translate(${n(-nr[0] * 4)},${n(-nr[1] * 4)})"/>`;
  // the turned-back flannel band: 45 px, a soft U under the chin (0.55 head wide, 0.07 head deep)
  if (o.band !== false) { const bw = 45, u0 = P_(s0, wS * 0.41 + lift(s0)), u1 = P_(s0, -wS * 0.41), uc = P_(s0 + 0.07 * hp * 2, 0), d0 = P_(s0 + bw, wS * 0.43 + lift(s0 + bw)), d1 = P_(s0 + bw, -wS * 0.43), dc = P_(s0 + bw + 0.07 * hp * 1.6, 0);
    s += `<path d="M${n(u0[0])},${n(u0[1])}Q${n(uc[0])},${n(uc[1])} ${n(u1[0])},${n(u1[1])}L${n(d1[0])},${n(d1[1])}Q${n(dc[0])},${n(dc[1])} ${n(d0[0])},${n(d0[1])}Z" fill="${mix("#d9cdb4", "#2a3a6a", dk * 0.55)}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`; }
  // the head: rolled, sunk into the pillow (a lip of the pillow over the far edge)
  const e = { asleep: 1, mouth: "sleep", turn: 0.2, ...(o.e || {}) };
  s += `<g transform="translate(${n(Hd[0])},${n(Hd[1])}) rotate(${n(-roll)})">${head2(id, e, { px: hp })}</g>`;
  if (o.hairLock ?? id === "maila") { const hc = R[id].hair, a = v2.add(Hd, v2.rot([-0.15 * hp, -0.42 * hp], -roll)), b = v2.add(Hd, v2.rot([-0.42 * hp, 0.22 * hp + (t > 0.6 ? -4 * Math.exp(-(((t - 0.75) / 0.25) ** 2)) : 0)], -roll)), c = v2.add(Hd, v2.rot([-0.2 * hp, 0.05 * hp], -roll));
    s += `<path d="M${n(a[0])},${n(a[1])}Q${n(c[0] - 18)},${n(c[1])} ${n(b[0])},${n(b[1])}Q${n(c[0] + 6)},${n(c[1] + 6)} ${n(a[0] + 22)},${n(a[1] + 4)}Z" fill="${hc}" stroke="${INK}" stroke-width="2.5"/>`;
    const cl = v2.add(Hd, v2.rot([-0.12 * hp, -0.36 * hp], -roll)); s += `<g transform="translate(${n(cl[0])},${n(cl[1])}) rotate(${n(-roll - 20)})"><rect x="-9" y="-4" width="18" height="8" rx="3" fill="#d23a2a" stroke="${INK}" stroke-width="2"/></g>`; }
  const sleeve = mix(W_.under || W_.col, "#2a3a6a", 0.3), sk2 = mix(skin, "#3a4a7a", 0.15), hH = hp;
  if (o.arm) { const A = o.arm; s += attachedArm({ root: { x: A.elbow[0], y: A.elbow[1] }, hand: { x: A.wrist[0], y: A.wrist[1] }, scale: A.scale ?? hp / 470, sleeve, skin: sk2, pose: A.pose || "open", owner: id + ".L", headH: hH, cuff: true });
    const m = v2.add(v2.mul(A.elbow, 0.6), v2.mul(A.wrist, 0.4)), d = v2.nrm(v2.sub(A.wrist, A.elbow)); for (const k2 of [-1, 0, 1]) { const c = v2.add(m, v2.mul(d, k2 * 22)); s += line(`M${n(c[0] - d[1] * 18)},${n(c[1] + d[0] * 18)}q${n(d[0] * 8)},${n(d[1] * 8)} ${n(d[1] * 22)},${n(-d[0] * 22)}`, 2.2, mix(sleeve, "#000", 0.35)); } }
  if (o.hand) { const A = o.hand; s += attachedArm({ root: { x: A.root[0], y: A.root[1] }, hand: { x: A.wrist[0], y: A.wrist[1] }, scale: A.scale ?? hp / 330, sleeve: mix(W_.col, "#2a3a6a", 0.3), skin: sk2, pose: "open", owner: id + ".R", headH: hH }); }
  return { svg: s, top: up, lo }; }

// ---- F3: the killer kneeling, bent over the lake wall (metres; u + = door side, v up). One body (D3): shoulders 0.54, jacket, heavy.
export const KNEEL_OUT = (pose = {}, t = 0) => { const p = typeof pose === "object" ? pose : {}, g = (p.g ?? 1) * (1 + 0.06 * (p.grow ?? 0)), wk = p.wk ?? 1, a = p.arm ?? 0, lean = (p.lean ?? 0) * PI / 180, br = 0.006 * Math.sin(2 * PI * t / 4.2);
  const e0 = p.el || [0.58, 1.0], eD = p.elD || [-0.02, -0.07], el = [e0[0] + eD[0] * a, e0[1] + eD[1] * a], fi = p.fi || [0.45, 0.78], hd = []; for (let i = 0; i <= 10; i++) { const th = (200 - 220 * i / 10) * PI / 180; hd.push([0.097 * Math.cos(th), 0.905 + 0.09 * Math.sin(th)]); }
  const P0 = [[-0.25, 0.3], [-0.23, 0.52], [-0.27, 0.66], [-0.29, 0.76], [-0.25, 0.82 + br], [-0.14, 0.85 + br], [-0.115, 0.89], [-0.095, 0.85],
    ...hd, [0.095, 0.85], [0.115, 0.89], [0.14, 0.85 + br], [0.25, 0.835 + br],
    [el[0] - 0.06, el[1] + 0.08], [el[0] + 0.04, el[1] + 0.085], [el[0] + 0.09, el[1] + 0.02], [fi[0] + 0.09, fi[1] + 0.03], [fi[0] + 0.07, fi[1] - 0.05], [fi[0] - 0.01, fi[1] - 0.08],
    [fi[0] - 0.07, fi[1] - 0.03], [fi[0] - 0.05, fi[1] + 0.04], [el[0] - 0.05, el[1] - 0.07], [el[0] - 0.13, el[1] - 0.1], [0.27, 0.7], [0.24, 0.66], [0.22, 0.52], [0.25, 0.3]];
  return P0.map(([u, v]) => { const x = u * g * wk, y = 0.3 + (v - 0.3) * g; return [x * Math.cos(lean) - (y - 0.3) * Math.sin(lean), 0.3 + x * Math.sin(lean) + (y - 0.3) * Math.cos(lean)]; }); };
KNEEL_OUT.parts = { hip: [0, 0.3], shoulder: [0, 0.84], crown: [0, 0.995], fist: [0.45, 0.78], elbow: [0.58, 1.0] };

// ---- P1: THE JOINTED PROFILE BODY (bones constant; every pose is joint angles, never a rotated plank)
const BONE = { th: 0.245, sh: 0.235, ua: 0.185, fa: 0.16, tr: 0.29, nk: 0.04, hand: 0.09, foot: 0.152 };
// T8 (P1): BIKE PLACEHOLDER (D4: SETS owns the bike; this grey side view only gives the astride cells their contacts). Card px at scale 1 for a figure of height Hb:
//   bikePH({ Hb = 760 }) origin = the ground under the bike's middle, front to +x. 19-inch wheels r 0.174 Hb at x -0.348 / +0.382 Hb; saddle top 0.438 Hb (x -0.2..0);
//   pillion pad top 0.444 Hb (x -0.40..-0.21); bar grips (0.281, 0.562) Hb; footpegs (-0.2, 0.169) Hb. Logs its saddle, pad and pegs as surfaces (o.at, o.k frame px).
export function bikePH(o = {}) { const Hb = o.Hb || 760, b = (x, y) => [x * Hb, -y * Hb], g = "#b9b9b9", st = `stroke="#6f6f6f" stroke-width="4" stroke-dasharray="10 6"`, at = o.at || [0, 0], k = o.k || 1, S = (id, x0, x1, y) => surface(id, [at[0] + x0 * Hb * k, at[1] - y * Hb * k], [at[0] + x1 * Hb * k, at[1] - y * Hb * k]);
  if (o.log !== false) { S("saddle", -0.2, 0, 0.438); S("pillion", -0.4, -0.21, 0.444); S("pegs", -0.24, -0.16, 0.169); }
  const wheel = (x) => `<circle cx="${n(b(x, 0)[0])}" cy="${n(-0.174 * Hb)}" r="${n(0.174 * Hb)}" fill="none" ${st}/><circle cx="${n(b(x, 0)[0])}" cy="${n(-0.174 * Hb)}" r="${n(0.02 * Hb)}" fill="${g}" ${st}/>`;
  const P2 = (pts) => pts.map(([x, y]) => b(x, y).map(n).join(",")).join(" ");
  return wheel(-0.348) + wheel(0.382) + `<polygon points="${P2([[-0.348, 0.174], [-0.05, 0.2], [0.33, 0.45], [0.382, 0.174], [0.3, 0.45], [-0.05, 0.4]])}" fill="none" ${st}/>`
    + `<polygon points="${P2([[0.0, 0.42], [0.24, 0.42], [0.22, 0.483], [0.04, 0.483]])}" fill="${g}" ${st}/><polygon points="${P2([[-0.2, 0.41], [0, 0.41], [0, 0.438], [-0.2, 0.438]])}" fill="${g}" ${st}/>`
    + `<polygon points="${P2([[-0.4, 0.41], [-0.21, 0.41], [-0.21, 0.444], [-0.4, 0.444]])}" fill="${g}" ${st}/><polyline points="${P2([[0.33, 0.45], [0.31, 0.55], [0.281, 0.562]])}" fill="none" stroke="#6f6f6f" stroke-width="8"/>`
    + `<rect x="${n(-0.24 * Hb)}" y="${n(-0.175 * Hb)}" width="${n(0.08 * Hb)}" height="${n(0.012 * Hb)}" fill="${g}" ${st}/><text x="0" y="${n(-0.3 * Hb)}" text-anchor="middle" font-size="22" font-family="DejaVu Sans" fill="#555">bike (SETS)</text>`; }
// T8 (P1): PRONE ON ELBOWS SEEN FROM THE FEET (shot 32): boot soles toward the camera, legs receding, chest 0.12 H off the ground on the elbows, back of the head.
//   proneFeet(id, { k }) card px at scale 1, origin = the ground under the soles' middle; the body runs up the card (away from the camera), 0.42 H tall in all.
export function proneFeet(id, o = {}) { const r = R[id], Hh = H(id), W_ = WEAR[id], hh = hhOf(id), w = cw(hh), b = (x, y) => [x * Hh, -y * Hh], top = W_.col, low = W_.legs || "#4a4640", sole = "#2a201a", boot = W_.shoe || "#2a2a20";
  const blob = (pts, c, ww = w) => path(sd(pts.map(([x, y]) => b(x, y))), c, ww);
  let s = `<ellipse cx="0" cy="${n(-0.06 * Hh)}" rx="${n(0.3 * Hh)}" ry="${n(0.05 * Hh)}" fill="#1a1030" opacity="0.25"/>`;
  const hp = b(0, 0.4); s += `<g transform="translate(${n(hp[0])},${n(hp[1])})">${head2(id, { back: 1, prof: 0 }, { px: headPx(id) })}</g>`;   // the back of the head first: the raised back hides its base
  for (const d of [-1, 1]) s += blob([[d * 0.13, 0.33], [d * 0.18, 0.31], [d * 0.225, 0.18], [d * 0.2, 0.15], [d * 0.16, 0.17], [d * 0.12, 0.27]], d < 0 ? shd(top) : top);   // upper arms down to the elbows on the ground (forearms run away, flat)
  s += blob([[-0.12, 0.17], [-0.17, 0.3], [-0.1, 0.345], [0.1, 0.345], [0.17, 0.3], [0.12, 0.17], [0, 0.16]], top) + line(`M${b(0, 0.33).map(n)}L${b(0, 0.2).map(n)}`, w * 0.6, shd(top), 0.7);   // the back, raised on the elbows (chest 0.12 H off the ground)
  s += blob([[-0.12, 0.13], [-0.13, 0.2], [0, 0.215], [0.13, 0.2], [0.12, 0.13], [0, 0.12]], low);   // the seat of the trousers, foreshortened
  for (const d of [-1, 1]) s += blob([[d * 0.02, 0.15], [d * 0.11, 0.16], [d * 0.115, 0.08], [d * 0.105, 0.06], [d * 0.04, 0.06], [d * 0.025, 0.1]], d < 0 ? shd(low) : low);   // the legs, short in perspective
  for (const d of [-1, 1]) { const cx = d * 0.075, c = (x, y) => [cx + x, y]; s += blob([c(-0.04, 0.15), c(0.04, 0.15), c(0.045, 0.1), c(0.036, 0.01), c(-0.036, 0.01), c(-0.045, 0.1)], sole);   // a boot sole toward the camera: toe up, heel down
    s += path(`M${b(...c(-0.036, 0.05)).map(n)}L${b(...c(0.036, 0.05)).map(n)}L${b(...c(0.036, 0.008)).map(n)}L${b(...c(-0.036, 0.008)).map(n)}Z`, mix(sole, "#000", 0.3), w * 0.8);
    for (const yy of [0.075, 0.1, 0.125]) s += line(`M${b(...c(-0.03, yy)).map(n)}L${b(...c(0.03, yy)).map(n)}`, w * 0.7, mix(boot, "#ffffff", 0.25), 0.9); }
  if (o.log !== false) logFoot({ owner: id + ".proneFeet", at: [(o.at || [0, 0])[0], (o.at || [0, 0])[1]], planted: true, on: o.on || "ground" });
  return `<g>${s}</g>`; }
export function rig(id, J, o = {}) {
  const r = R[id], Hh = H(id), hh = hhOf(id), k = o.k ?? 1, fs = o.fs ?? 1, at = o.at || [0, 0], W_ = { ...WEAR[id], ...(VAR[o.variant] || {}) }, sk = r.sk, owner = o.owner || id;
  K = k; HR.setScale(k);
  const B_ = (x) => x * Hh, Rr = J.R || 0, hip0 = [J.hipX != null ? J.hipX * Hh : J.x || 0, J.hipH != null ? -J.hipH * Hh : J.y ?? -0.51 * Hh], loc = (t) => { const q = v2.rot([(t[0] * Hh - hip0[0]) * fs, -t[1] * Hh - hip0[1]], -Rr); return q; }, ang2 = (d) => Math.atan2(d[0], d[1]) * 180 / PI,
    ik = (D, l1, l2, sg) => { const L = Math.min(Math.hypot(D[0], D[1]), (l1 + l2) * 0.999), al = Math.acos(clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)) * 180 / PI, a = ang2(D) + sg * al, E = v2.mul(dn(a), l1); return [a, ang2(v2.sub(D, E))]; }, X = (p) => { const q = v2.rot([p[0] * fs, p[1]], Rr * fs); return [hip0[0] + q[0], hip0[1] + q[1]]; };
  const up = (deg) => [Math.sin(deg * PI / 180), -Math.cos(deg * PI / 180)], tA = J.trunk || 0, sh = v2.mul(up(tA), B_(BONE.tr)), nA = tA + (J.neck || 0), nkT = v2.add(sh, v2.mul(up(nA), B_(BONE.nk)));
  const hc = v2.add(nkT, v2.add(v2.mul(up(nA), 0.82 * hh), v2.mul(up(nA + 90), 0.12 * hh)));
  const legs = (J.legs || [[3, 4, 0], [-3, 4, 0]]).map((Lg) => { if (Array.isArray(Lg)) return Lg; const [a, a2] = ik(loc(Lg.to), B_(BONE.th), B_(BONE.sh), 1); return [a, a - a2, Lg.ft || 0]; }).map(([a, kb, ft = 0], i) => { const kn = v2.mul(dn(a), B_(BONE.th)), a2 = a - kb, an = v2.add(kn, v2.mul(dn(a2), B_(BONE.sh))), fd = v2.rot([Math.cos(a2 * PI / 180), -Math.sin(a2 * PI / 180)], -ft); return { kn, an, a2, toe: v2.add(an, v2.mul(fd, B_(BONE.foot) * 0.8)), heel: v2.add(an, v2.mul(fd, -B_(BONE.foot) * 0.2)), fd, far: i === 0 }; });
  const S0_ = v2.add(sh, v2.mul(up(tA + 90), 0.005 * Hh)), arms = (J.arms || [[-4, 8, "open"], [4, 8, "open"]]).map((Am) => { if (Array.isArray(Am)) return Am; const [a, a2] = ik(v2.sub(loc(Am.to), S0_), B_(BONE.ua), B_(BONE.fa), -1); return [a, a2 - a, Am.pose || "open"]; }).map(([a, eb, pose = "open"], i) => { const S = S0_, E = v2.add(S, v2.mul(dn(a), B_(BONE.ua))), Wr = v2.add(E, v2.mul(dn(a + eb), B_(BONE.fa))); return { S, E, Wr, ang: a + eb, pose, far: i === 0 }; });
  // pelvis / torso outline (profile; chest depth 0.11 H, girls 0.10; back near straight)
  const dep = r.fem ? 0.10 : 0.11, prof = [[0, -0.062, 0.05], [0.15, -0.058, 0.055], [0.4, -0.048, 0.047], [0.65, -0.052, dep - 0.045], [0.85, -0.055, dep - 0.04], [1, -0.045, 0.035]];
  const fwd = up(tA + 90), axn = up(tA), tp = (s_, x) => v2.add(v2.mul(axn, s_ * B_(BONE.tr)), v2.mul(fwd, x * Hh)), torso = [...prof.map(([s_, , f]) => tp(s_, f)), tp(1.04, 0), ...prof.slice().reverse().map(([s_, b]) => tp(s_, b)), tp(-0.08, -0.02)];
  // the ground: the lowest point lands on y 0
  let dy = 0; if (o.ground && J.hipH == null) { const pts = [...torso, ...legs.flatMap((l) => [l.kn, l.an, l.toe, l.heel]), ...arms.flatMap((a) => [a.E, a.Wr]), v2.add(hc, [0, 1.1 * hh])].map(X); dy = -Math.max(...pts.map((p) => p[1])) - 0.02 * Hh; }
  const Y = (p) => { const q = X(p); return [q[0], q[1] + dy]; };
  const top = W_.col, low = W_.legs || "#4a4640", shoe = W_.shoe === "bare" || o.bare ? null : (W_.shoe || "#2a2420"), lw = cw(hh), sleeve = top, shF = (c, far) => far ? shd(c) : c;
  let s = "";
  const leg = (l) => { const c = shF(low, l.far), pts = tubeP([[...Y([0, 0]), B_(0.1)], [...Y(l.kn), B_(0.068)], [...Y(l.an), B_(0.05)]]); let g = fillP(pts, c, lw);
    const fp = [Y(l.heel), Y(v2.add(l.heel, v2.rot(l.fd, -90 * fs * 0 - 90).map((v) => v * B_(0.035)))), Y(v2.add(l.toe, [0, 0])), Y(v2.add(l.toe, v2.mul(v2.rot(l.fd, 90), B_(0.03))))];
    const fc = shoe ? shF(shoe, l.far) : shF(sk, l.far); g += fillP([Y(v2.add(l.an, v2.mul(v2.rot(l.fd, -90), B_(0.03)))), Y(l.heel), Y(v2.add(l.heel, v2.mul(v2.rot(l.fd, 90), B_(0.028)))), Y(v2.add(l.toe, v2.mul(v2.rot(l.fd, 90), B_(0.02)))), Y(l.toe), Y(v2.add(l.toe, v2.mul(v2.rot(l.fd, -90), B_(0.02)))), Y(v2.add(l.an, v2.mul(v2.rot(l.fd, -90), B_(0.035))))], fc, lw);
    if (!shoe) for (const u of [0.55, 0.7, 0.85]) { const p = Y(v2.add(l.an, v2.mul(l.fd, B_(BONE.foot) * u))); g += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(B_(0.004))}" fill="${shd(sk)}"/>`; }
    if (Y(l.an)[1] > -B_(0.08)) { const a2 = Y(l.an); if (J.hipH != null) logFoot({ owner: `${owner}.${l.far ? "far" : "near"}`, at: [at[0] + a2[0] * k, at[1] + (a2[1] + B_(0.035)) * k], planted: true, on: o.on || "floor" }); g = `<ellipse cx="${n(a2[0] + fs * B_(0.03))}" cy="${n(-1)}" rx="${n(B_(0.09))}" ry="${n(B_(0.012))}" fill="#1a1030" opacity="0.3"/>` + g; } return g; };
  const handG = (a) => { const w = Y(a.Wr), dir = v2.nrm(v2.sub(Y(a.Wr), Y(a.E))), ang = Math.atan2(dir[0], -dir[1]) * 180 / PI, L = B_(BONE.hand), c = shF(sk, a.far), grip = a.pose === "grip" || a.pose === "hold";
    const lobes = grip ? `<path d="M${n(-L * 0.26)},${n(-L * 0.45)}Q${n(-L * 0.3)},${n(-L * 0.85)} 0,${n(-L * 0.82)}Q${n(L * 0.3)},${n(-L * 0.85)} ${n(L * 0.26)},${n(-L * 0.45)}" fill="${c}" stroke="${INK}" stroke-width="${n(lw)}"/>`
      : `<path d="M${n(-L * 0.25)},${n(-L * 0.4)}L${n(-L * 0.26)},${n(-L * 0.9)}Q${n(-L * 0.17)},${n(-L * 1.02)} ${n(-L * 0.09)},${n(-L * 0.92)}Q0,${n(-L * 1.06)} ${n(L * 0.08)},${n(-L * 0.94)}Q${n(L * 0.18)},${n(-L * 1.0)} ${n(L * 0.24)},${n(-L * 0.86)}L${n(L * 0.25)},${n(-L * 0.4)}Z" fill="${c}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
    const g = `<g transform="translate(${n(w[0])},${n(w[1])}) rotate(${n(ang)})"><path d="M${n(-L * 0.22)},${n(L * 0.05)}L${n(-L * 0.27)},${n(-L * 0.45)}L${n(L * 0.27)},${n(-L * 0.45)}L${n(L * 0.22)},${n(L * 0.05)}Z" fill="${c}" stroke="${INK}" stroke-width="${n(lw)}"/>${lobes}<ellipse cx="${n(L * 0.27 * fs)}" cy="${n(-L * 0.38)}" rx="${n(L * 0.1)}" ry="${n(L * 0.2)}" transform="rotate(${n(-25 * fs)} ${n(L * 0.27 * fs)} ${n(-L * 0.38)})" fill="${c}" stroke="${INK}" stroke-width="${n(lw)}"/></g>`;
    const tip = v2.add(w, v2.mul(dir, L * (grip ? 0.8 : 1)));
    logHand({ owner: `${owner}.${a.far ? "far" : "near"}`, wrist: w, tip, grip: v2.add(w, v2.mul(dir, L * 0.55)), pose: a.pose, k, o: at, headH: headPx(id), arm: true }); return g; };
  const armG = (a) => { const c = shF(sleeve, a.far), pts = tubeP([[...Y(a.S), B_(0.062)], [...Y(a.E), B_(0.052)], [...Y(a.Wr), B_(0.044)]]);
    logArm({ owner: `${owner}.${a.far ? "far" : "near"}`, shoulder: Y(a.S), elbow: Y(a.E), wrist: Y(a.Wr), k, headH: headPx(id), headW: 2 * hh * r.hwr, handLen: B_(BONE.hand), sleeveW: B_(0.062), cuff: Y(a.Wr), glove: Y(a.Wr), side: true, o: at });
    return handG(a) + fillP(pts, c, lw) + line(`M${n(Y(a.E)[0])},${n(Y(a.E)[1])}l${n(B_(0.012) * fs)},${n(-B_(0.012))}`, lw * 0.8, mix(c, "#000", 0.3)); };
  // head (profile; o.back / J.back = back of the head)
  const hp = Y(hc), tilt = (nA + Rr) * fs, e = { prof: J.back ? 0 : 1, back: J.back ? 1 : 0, mouth: "line", lid: 0.1, ...(J.e || {}), ...(o.e || {}) };
  const headS = `<g transform="translate(${n(hp[0])},${n(hp[1])}) rotate(${n(tilt)}) scale(${fs / k},${1 / k})">${head2(id, e, { px: headPx(id) * k, variant: o.variant })}</g>`;
  const neck = tubeP([[...Y(v2.add(sh, v2.mul(fwd, 0.01 * Hh))), B_(0.055)], [...Y(v2.add(nkT, v2.mul(up(nA), 0.3 * hh))), B_(0.05)]]);
  s += armG(arms[0]) + leg(legs[0]) + leg(legs[1]) + fillP(neck, sk, lw) + fillP(torso.map(Y), top, lw);
  // jacket details: collar point, zip / button line, waistband (P4 parts that survive a profile)
  const cA = Y(tp(0.97, 0.02)), cB = Y(tp(0.86, dep - 0.03)); s += `<path d="M${n(cA[0])},${n(cA[1])}L${n(cB[0])},${n(cB[1])}L${n(Y(tp(0.9, dep - 0.06))[0])},${n(Y(tp(0.9, dep - 0.06))[1])}Z" fill="${mix(top, "#000", 0.2)}" stroke="${INK}" stroke-width="${n(lw * 0.8)}"/>`;
  s += line(`M${n(Y(tp(0.03, -0.058))[0])},${n(Y(tp(0.03, -0.058))[1])}L${n(Y(tp(0.03, 0.05))[0])},${n(Y(tp(0.03, 0.05))[1])}`, B_(0.012), mix(top, "#000", 0.3), 0.7);
  s += headS + armG(arms[1]);
  return `<g>${s}</g>`; }
export const mixJ = (A, B2, u) => { const m = (a, b) => (typeof a === "number" && typeof b === "number" ? lerp(a, b, u) : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => m(v, b[i])) : u < 0.5 ? a : b); const out = {}; for (const k2 of new Set([...Object.keys(A), ...Object.keys(B2)])) out[k2] = A[k2] === undefined ? B2[k2] : B2[k2] === undefined ? A[k2] : m(A[k2], B2[k2]); return out; };
export const POSE = {
  stand: { trunk: 0, neck: 0, legs: [[4, 6, 0], [-3, 3, 0]], arms: [[-6, 10, "open"], [5, 12, "open"]] },
  walk: (ph) => { const c = Math.cos(2 * PI * ph), sN = Math.sin(2 * PI * ph), A = 23; return { trunk: 3, neck: -2, legs: [[A * c, 6 + 34 * Math.max(0, sN), Math.max(0, -sN) * 10], [-A * c, 6 + 34 * Math.max(0, -sN), Math.max(0, sN) * 10]], arms: [[-18 * c, 14, "open"], [18 * c, 14, "open"]], y: -(0.51 - 0.012 * Math.abs(sN)) * 760 }; },
  // T8 (P1): seated poses sit ON a surface: J.hipH = hip height (H), feet + hands go to targets (H fractions: x forward of the body centre, y up from the floor)
  seated: { trunk: -4, neck: 4, hipH: 0.30, legs: [{ to: [0.25, 0.035] }, { to: [0.22, 0.035] }], arms: [{ to: [0.13, 0.335], pose: "open" }, { to: [0.1, 0.33], pose: "open" }] },
  cuffedBow: { trunk: 14, neck: 22, hipH: 0.30, legs: [{ to: [0.24, 0.035] }, { to: [0.2, 0.035] }], arms: [{ to: [0.15, 0.345], pose: "grip" }, { to: [0.14, 0.34], pose: "grip" }], e: { blink: 1 } },
  astride: { trunk: 18, neck: -14, hipX: -0.09, hipH: 0.478, legs: [{ to: [0.0, 0.035] }, { to: [0.04, 0.035] }], arms: [{ to: [0.27, 0.56], pose: "grip" }, { to: [0.28, 0.565], pose: "grip" }] },
  pillion: { trunk: 8, neck: -4, hipX: -0.33, hipH: 0.527, legs: [{ to: [-0.22, 0.2], ft: -10 }, { to: [-0.2, 0.2], ft: -10 }], arms: [{ to: [-0.12, 0.6], pose: "open" }, { to: [-0.115, 0.605], pose: "open" }] },
  kneel: { trunk: 30, neck: 6, legs: [[-6, 96, 70], [82, 84, 0]], arms: [[18, 30, "open"], [40, 20, "open"]] },
  prone: { R: 78, trunk: 0, neck: -62, legs: [[-6, 14, 30], [-2, 52, 40]], arms: [[84, 92, "open"], [90, 88, "open"]] },
  lieSide: { R: 80, trunk: 0, neck: 10, legs: [[25, 40, -10], [32, 46, -10]], arms: [[84, 8, "open"], [172, 140, "open"]], back: 1 },
  lieBack: { R: -88, trunk: 0, neck: 4, legs: [[6, 12, 0], [2, 18, 0]], arms: [[-6, 10, "open"], [14, 40, "open"]] },
  elbow: { R: -60, trunk: 0, neck: -24, legs: [[30, 40, 0], [24, 34, 0]], arms: [[-62, 66, "open"], [16, 50, "open"]] } };
