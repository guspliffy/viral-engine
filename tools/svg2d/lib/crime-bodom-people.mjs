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
//           kiosk(o) silhouette.  Sizes at default scale = the spec's px (K1 780 hip to crown, K2 700, K3 330 wide, K4 660, K5 640, K6 340).
//   Moves   M[1..11](u, o) -> svg at u in 0..1 (the move's own time); MOVES[i] = { name, dur (s), who }. Whole-figure lean is a rotation about the hips
//           (the rig has no spine): OPEN for the director.
//   Props that SETS owns (shoes, bikes, binoculars, tent, key, swab) are grey placeholder boxes (ph()) at the spec size, only where a pose needs a contact.
// Deterministic: clip time + hash seeds only.
import * as HR from "./crime-heist-rio-people.mjs";
import { mix, n, clamp, lerp } from "./oldcel.mjs";
import { attachedArm, logArm, logHand } from "./limbs.mjs";
import { logProp, logFoot } from "./contacts.mjs";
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
  killer: { car: MAN, rel: 1.07, hwr: 0.76, bw: 0.30, wa: 0.25, hi: 0.25, neckK: 0.9, skull: "block", chinW: 0.6, jaw: 1.0, sk: "#c9a888", iris: "#2a2018", hair: "#2a2220", style: "short", eyeW: 0.43, seed: 82400 } };
for (let i = 1; i <= 6; i++) R["on" + i] = { ...R.p2, rel: [1.0, 0.98, 1.02, 0.94, 0.95, 0.9][i - 1], hwr: 0.76, bw: [0.25, 0.25, 0.26, 0.21, 0.21, 0.19][i - 1], seed: 82500 + i * 7, hair: ["#6a5a4a", "#4a3a2c", "#7a6a58", "#5a4a3c", "#3a2c24", "#6b4a32"][i - 1], fem: i === 4 || i === 5 ? 1 : 0, car: i === 4 || i === 5 ? GIRL : MAN };
export const CAST = Object.keys(R);
export const H = (id) => H0 * R[id].rel;
const hhOf = (id) => H(id) / 13.12;
export const headPx = (id, k = 1) => 2.05 * hhOf(id) * k;
// head record for the kit
const headRec = (id, v = {}) => { const r = R[id], hh = hhOf(id), sk = v.sk || r.sk, o = { ...r, ...v };
  return { hw: hh * r.hwr, hh, skull: r.skull, chinW: r.chinW, jaw: r.jaw, hair: v.hair || r.hair, style: v.style || r.style, seed: r.seed, iris: r.iris, sk, eyeW: r.eyeW, nose: r.nose || 1, fem: r.fem, blush: r.blush, freckles: r.freckles, age: v.age ?? r.age, mous: r.mous, mousCol: r.mousCol, mousW: r.mousW, specs: r.specs, noBow: 1, ears: 1.1, lock: 0, len: id === "maila" ? 0.2 : undefined }; };

// ---------------------------------------------------------------- clothes (day wear; light is a grade over the finished figure)
const WEAR = {
  nils: { col: "#3b2a22", coat: true, coatOpen: true, coatHem: 0.5, under: "#c8d3d8", collar: "shirt", legs: "#4a4640", shoe: "#8a5a36", sole: "#2e211c", cuff: "#2e211c" },
  maila: { col: "#b4513f", coatLen: 0.2, under: "#f0eadc", collar: "shirt", legs: "#2f4452", shoe: "#e8e0cc", socks: false, cuff: "#9a4434" },
  seppo: { col: "#56687a", coat: true, coatOpen: true, coatHem: 0.5, under: "#e4d9c0", collar: false, legs: "#4f3f33", shoe: "#262220", belt: "#2e211c", cuff: "#46586a", roll: true, rollAt: 0.5 },
  anja: { col: "#8fa58a", coatLen: 0.18, under: "#f0eadc", collar: "shirt", legs: "#5a6f8f", shoe: "#34405a", cuff: "#7a9276" },
  carpenter: { col: "#5f7488", coatLen: 0.3, legs: "#5a5852", shoe: "#1e2024", collar: false, cuff: "#4f6376" },
  p1: { col: "#27324a", coatLen: 0.14, under: "#c8d0d8", collar: "shirt", tie: "#1a1a1e", legs: "#1f2a44", shoe: "#1a1a1e", belt: "#141416", cuff: "#27324a" },
  p2: { col: "#27324a", coatLen: 0.14, under: "#c8d0d8", collar: "shirt", tie: "#1a1a1e", legs: "#1f2a44", shoe: "#1a1a1e", belt: "#141416", cuff: "#27324a" },
  boy1: { col: "#4f6650", coatLen: 0.1, legs: "#7a7a7e", shoe: "#2a2a20", cuff: "#4f6650" }, boy2: { col: "#a05a3a", coatLen: 0.1, legs: "#6a5a4a", shoe: "#2a2a20", cuff: "#a05a3a" },
  judge1: { col: "#2f333c", coat: true, coatOpen: true, coatHem: 0.5, under: "#d8dcd8", legs: "#2f333c", shoe: "#16171f" }, judge2: { col: "#3a3f48", coat: true, coatOpen: true, coatHem: 0.5, under: "#e6e6e0", tie: "#1a1a1e", collar: "shirt", legs: "#3a3f48", shoe: "#16171f" },
  judge3: { col: "#34383f", coat: true, coatOpen: true, coatHem: 0.5, under: "#e6e6e0", tie: "#2a2a3a", collar: "shirt", legs: "#34383f", shoe: "#16171f" },
  conscript: { col: "#6e7468", coatLen: 0.14, legs: "#6e7468", shoe: "#1e2024", belt: "#2e211c", cuff: "#6e7468" },
  killer: { col: "#262c38", coat: true, coatOpen: false, coatHem: 0.49, under: "#262c38", legs: "#22252c", shoe: "#1e2024", sole: "#14161a", gloved: "leather", cuff: "#1e2430", slope: 10 } };
["on1", "on2", "on3", "on4", "on5", "on6"].forEach((k, i) => { const c = ["#6f6a62", "#7d8a8f", "#5f6e5a", "#8a7f96", "#a39a84", "#7d8a8f"][i]; WEAR[k] = { col: c, coatLen: i === 3 ? 0.34 : 0.14, legs: i < 3 ? "#4a4640" : "#5a5852", shoe: "#2a2420", cuff: c, under: "#e6e6e0", collar: i === 1 ? false : "shirt" }; });

// ---------------------------------------------------------------- new head parts (head-local: origin skull centre; crown -1.13hh; chin +1.02hh)
export const quiff = (hw, hh, o = {}) => { const c = o.col || "#c9a55e", d = mix(c, INK, 0.3), f = o.flat ?? 0, w = cw(hh), top = -1.13 * hh - 0.16 * hh * (1 - 0.4 * f), px = -0.2 * hw;
  let s = path(`M${n(-0.93 * hw)},${n(-0.36 * hh)} C${n(-1.0 * hw)},${n(-0.9 * hh)} ${n(-0.5 * hw)},${n(top)} ${n(px)},${n(top)} C${n(0.45 * hw)},${n(top - 0.02 * hh)} ${n(1.0 * hw)},${n(-0.85 * hh)} ${n(0.93 * hw)},${n(-0.36 * hh)} C${n(0.8 * hw)},${n(-0.62 * hh)} ${n(0.2 * hw)},${n(-0.72 * hh)} ${n(-0.35 * hw)},${n(-0.64 * hh)} C${n(-0.7 * hw)},${n(-0.58 * hh)} ${n(-0.86 * hw)},${n(-0.5 * hh)} ${n(-0.93 * hw)},${n(-0.36 * hh)}Z`, c, w);
  for (let i = 0; i < 5; i++) s += line(`M${n(lerp(-0.55, 0.7, i / 4) * hw)},${n(-0.68 * hh)} Q${n(lerp(-0.5, 0.6, i / 4) * hw)},${n(top + 0.1 * hh)} ${n(lerp(-0.3, 0.5, i / 4) * hw)},${n(top + 0.03 * hh)}`, w * 0.5, d, 0.7);
  s += line(`M${n(px)},${n(top + 0.02 * hh)} Q${n(px + 0.12 * hw)},${n(-0.9 * hh)} ${n(px + 0.2 * hw)},${n(-0.68 * hh)}`, w * 0.5, d);   // the side part
  const lk = (o.sway || 0) * 2; s += path(`M${n(0.05 * hw)},${n(-0.66 * hh)} q${n(0.14 * hw + lk)},${n(0.12 * hh)} ${n(0.06 * hw + lk * 1.4)},${n(0.3 * hh)} q${n(-0.2 * hw)},${n(-0.06 * hh)} ${n(-0.24 * hw)},${n(-0.28 * hh)}Z`, c, w * 0.7);
  return s; };
export const flatCap = (hw, hh, o = {}) => { const c = o.col || "#6f6558", w = cw(hh), d = shd(c), y0 = -0.42 * hh, tp = -1.13 * hh - 0.16 * hh;
  return `<g transform="rotate(${o.tilt ?? -6})">` + path(`M${n(-1.1 * hw)},${n(y0)} C${n(-1.2 * hw)},${n(tp + 0.1 * hh)} ${n(-0.4 * hw)},${n(tp - 0.2 * hh)} ${n(0.2 * hw)},${n(tp - 0.12 * hh)} C${n(0.9 * hw)},${n(tp)} ${n(1.2 * hw)},${n(-0.8 * hh)} ${n(1.1 * hw)},${n(y0)} C${n(0.5 * hw)},${n(y0 + 0.08 * hh)} ${n(-0.5 * hw)},${n(y0 + 0.08 * hh)} ${n(-1.1 * hw)},${n(y0)}Z`, c, w)
    + path(`M${n(-0.2 * hw)},${n(y0 + 0.02 * hh)} C${n(0.4 * hw)},${n(y0 + 0.12 * hh)} ${n(1.1 * hw)},${n(y0 + 0.1 * hh)} ${n(1.5 * hw)},${n(y0 + 0.2 * hh)} C${n(1.4 * hw)},${n(y0 + 0.36 * hh)} ${n(0.6 * hw)},${n(y0 + 0.3 * hh)} ${n(-0.1 * hw)},${n(y0 + 0.14 * hh)}Z`, d, w)
    + [-0.5, 0, 0.5].map((u) => line(`M${n(0.1 * hw)},${n(tp - 0.1 * hh)} Q${n((0.1 + u * 0.8) * hw)},${n((tp + y0) / 2)} ${n((0.1 + u * 1.4) * hw)},${n(y0)}`, w * 0.5, mix(c, INK, 0.5), 0.8)).join("")
    + `<circle cx="${n(0.1 * hw)}" cy="${n(tp - 0.1 * hh)}" r="${n(0.06 * hw)}" fill="${d}" stroke="${INK}" stroke-width="${n(w * 0.6)}"/></g>`
    + (o.brow === false ? "" : `<rect x="${n(-0.95 * hw)}" y="${n(y0 + 0.1 * hh)}" width="${n(1.9 * hw)}" height="${n(0.12 * hh)}" fill="${skS(o.sk || "#e2b592")}" opacity="0.3"/>`); };
export const peakCap = (hw, hh, o = {}) => { const c = o.col || "#27324a", w = cw(hh), y0 = -0.4 * hh, tp = -1.13 * hh - 0.14 * hh;
  return path(`M${n(-1.08 * hw)},${n(y0)} C${n(-1.15 * hw)},${n(tp + 0.1 * hh)} ${n(-0.4 * hw)},${n(tp - 0.1 * hh)} ${n(0.1 * hw)},${n(tp - 0.1 * hh)} C${n(0.8 * hw)},${n(tp - 0.1 * hh)} ${n(1.15 * hw)},${n(tp + 0.1 * hh)} ${n(1.08 * hw)},${n(y0)}Z`, c, w) + path(`M${n(-1.1 * hw)},${n(y0 - 0.12 * hh)} L${n(1.1 * hw)},${n(y0 - 0.12 * hh)} L${n(1.1 * hw)},${n(y0 + 0.02 * hh)} L${n(-1.1 * hw)},${n(y0 + 0.02 * hh)}Z`, shd(c), w)
    + path(`M${n(-0.9 * hw)},${n(y0 + 0.02 * hh)} Q${n(0)},${n(y0 + 0.3 * hh)} ${n(0.9 * hw)},${n(y0 + 0.02 * hh)}Z`, "#1a1a1e", w) + `<ellipse cx="0" cy="${n(y0 - 0.5 * hh)}" rx="${n(0.12 * hw)}" ry="${n(0.1 * hh)}" fill="#c9ccce" stroke="${INK}" stroke-width="${n(w * 0.7)}"/>`; };
export const helmet = (hw, hh, o = {}) => { const c = "#e6dcc2", l = "#4a3426", w = cw(hh), y0 = -0.2 * hh, tp = -1.13 * hh - 0.18 * hh;
  return path(`M${n(-1.12 * hw)},${n(0.35 * hh)} L${n(-1.14 * hw)},${n(y0)} C${n(-1.2 * hw)},${n(tp + 0.2 * hh)} ${n(-0.5 * hw)},${n(tp - 0.05 * hh)} ${n(0)},${n(tp - 0.05 * hh)} C${n(0.6 * hw)},${n(tp - 0.05 * hh)} ${n(1.2 * hw)},${n(tp + 0.2 * hh)} ${n(1.14 * hw)},${n(y0)} L${n(1.12 * hw)},${n(0.35 * hh)} L${n(0.9 * hw)},${n(0.3 * hh)} L${n(0.9 * hw)},${n(y0 + 0.15 * hh)} C${n(0.4 * hw)},${n(y0 + 0.2 * hh)} ${n(-0.4 * hw)},${n(y0 + 0.2 * hh)} ${n(-0.9 * hw)},${n(y0 + 0.15 * hh)} L${n(-0.9 * hw)},${n(0.3 * hh)}Z`, c, w)
    + path(`M${n(-1.14 * hw)},${n(y0 - 0.02 * hh)} Q0,${n(y0 + 0.28 * hh)} ${n(1.14 * hw)},${n(y0 - 0.02 * hh)} L${n(1.12 * hw)},${n(y0 + 0.14 * hh)} Q0,${n(y0 + 0.4 * hh)} ${n(-1.12 * hw)},${n(y0 + 0.14 * hh)}Z`, l, w) + path(`M${n(-0.7 * hw)},${n(tp + 0.18 * hh)} Q${n(-0.3 * hw)},${n(tp + 0.05 * hh)} ${n(0.1 * hw)},${n(tp + 0.04 * hh)} L${n(0.1 * hw)},${n(tp + 0.1 * hh)} Q${n(-0.3 * hw)},${n(tp + 0.14 * hh)} ${n(-0.62 * hw)},${n(tp + 0.26 * hh)}Z`, "#fbf6e8", 0)
    + [-0.5, 0.45].map((u) => `<circle cx="${n(u * hw)}" cy="${n(y0 - 0.34 * hh)}" r="${n(0.2 * hw)}" fill="#2c1c18" stroke="${INK}" stroke-width="${n(w)}"/><circle cx="${n(u * hw)}" cy="${n(y0 - 0.34 * hh)}" r="${n(0.13 * hw)}" fill="#a9c4d4"/><circle cx="${n(u * hw - 0.04 * hw)}" cy="${n(y0 - 0.38 * hh)}" r="${n(0.03 * hw)}" fill="#fff"/>`).join("") + line(`M${n(-0.3 * hw)},${n(y0 - 0.34 * hh)} H${n(0.25 * hw)}`, w * 2, "#2c1c18")
    + line(`M${n(-0.9 * hw)},${n(0.3 * hh)} Q${n(-0.7 * hw)},${n(0.9 * hh)} ${n(0)},${n(1.0 * hh)} Q${n(0.7 * hw)},${n(0.9 * hh)} ${n(0.9 * hw)},${n(0.3 * hh)}`, w * 0.9, l) + `<rect x="${n(0.62 * hw)}" y="${n(0.62 * hh)}" width="${n(0.16 * hw)}" height="${n(0.14 * hh)}" fill="#b9b2a6" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`; };
export const bandage = (hw, hh, o = {}) => { const c = "#f2eee4", w = cw(hh), wv = (d) => [0.15, 0.5, 0.85].map((u) => line(d(u), w * 0.5, "#c9c3b4", 0.8)).join("");
  return path(`M${n(-0.98 * hw)},${n(-0.5 * hh)} Q0,${n(-0.62 * hh)} ${n(0.98 * hw)},${n(-0.5 * hh)} L${n(0.98 * hw)},${n(-0.22 * hh)} Q0,${n(-0.34 * hh)} ${n(-0.98 * hw)},${n(-0.22 * hh)}Z`, c, w) + wv((u) => `M${n(-0.95 * hw)},${n(lerp(-0.47, -0.25, u) * hh)} Q0,${n(lerp(-0.59, -0.37, u) * hh)} ${n(0.95 * hw)},${n(lerp(-0.47, -0.25, u) * hh)}`)
    + path(`M${n(0.52 * hw)},${n(-1.1 * hh)} L${n(0.86 * hw)},${n(-0.9 * hh)} C${n(0.98 * hw)},${n(-0.2 * hh)} ${n(0.98 * hw)},${n(0.3 * hh)} ${n(0.74 * hw)},${n(0.8 * hh)} L${n(0.3 * hw)},${n(1.0 * hh)} L${n(0.1 * hw)},${n(0.9 * hh)} C${n(0.6 * hw)},${n(0.6 * hh)} ${n(0.7 * hw)},${n(0.0)} ${n(0.52 * hw)},${n(-1.1 * hh)}Z`, c, w) + line(`M${n(0.62 * hw)},${n(-0.9 * hh)} C${n(0.8 * hw)},${n(-0.2 * hh)} ${n(0.8 * hw)},${n(0.4 * hh)} ${n(0.4 * hw)},${n(0.88 * hh)}`, w * 0.5, "#c9c3b4", 0.8) + `<circle cx="${n(-0.9 * hw)}" cy="${n(-0.32 * hh)}" r="${n(0.05 * hw)}" fill="#b9b2a6" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`
    + [-0.5, -0.15, 0.2].map((u) => poly([[u * hw - 0.1 * hw, -1.05 * hh], [u * hw, -1.3 * hh], [u * hw + 0.1 * hw, -1.05 * hh]], o.hair || "#c9a55e", w * 0.6)).join(""); };
export const kerchief = (hw, hh, o = {}) => { const c = "#e9dcc0", w = cw(hh); let s = path(`M${n(-1.1 * hw)},${n(-0.3 * hh)} C${n(-1.2 * hw)},${n(-1.3 * hh)} ${n(1.2 * hw)},${n(-1.3 * hh)} ${n(1.1 * hw)},${n(-0.3 * hh)} Q0,${n(-0.62 * hh)} ${n(-1.1 * hw)},${n(-0.3 * hh)}Z`, c, w);
  for (let i = 0; i < 9; i++) s += `<circle cx="${n(lerp(-0.9, 0.9, (i * 0.37) % 1) * hw)}" cy="${n(lerp(-1.1, -0.5, (i * 0.61) % 1) * hh)}" r="${n(0.04 * hh)}" fill="#b5443a"/>`;
  const sw = (o.sway || 0) * 3; return s + path(`M${n(1.0 * hw)},${n(-0.3 * hh)} l${n(0.5 * hw + sw)},${n(0.2 * hh)} l${n(-0.2 * hw)},${n(0.1 * hh)} l${n(-0.2 * hw)},${n(-0.1 * hh)}Z`, c, w); };
const hat = (id, v, hw, hh, o) => { if (o.hat === false) return "";
  if (id === "seppo") return flatCap(hw, hh, { col: "#6f6558", sk: R.seppo.sk }); if (id === "carpenter") return flatCap(hw, hh, { col: "#3a4658", sk: R.carpenter.sk, brow: false });
  if (id === "p1" || id === "p2") return peakCap(hw, hh); if (id === "boy2") return flatCap(hw, hh, { col: "#34405a", tilt: -10, brow: false });
  if (id === "conscript") return peakCap(hw, hh, { col: "#6e7468" }); if (id === "on1") return flatCap(hw, hh * 1.0, { col: "#6f6a62", brow: false }); if (id === "on3") return flatCap(hw, hh, { col: "#5f6e5a", brow: false });
  if (id === "nils" && v === "helmet") return helmet(hw, hh); if (id === "nils" && v !== "old62" && v !== "old62suit" && v !== "hospital") return quiff(hw, hh, { sway: o.sway, flat: o.flat });
  if (id === "nils" && v === "hospital") return bandage(hw, hh); if (id === "anja" && o.kerchief) return kerchief(hw, hh, { sway: o.sway });
  if (id === "maila") return `<circle cx="${n(-0.78 * hw)}" cy="${n(-0.2 * hh)}" r="${n(0.1 * hw)}" fill="#b5443a" stroke="${INK}" stroke-width="${n(cw(hh) * 0.6)}"/>`;
  return ""; };

// ---------------------------------------------------------------- cast
// variant overrides for Nils
const VAR = { tent: { col: "#c8d3d8", coat: false, under: null, shoe: "bare", roll: false, legs: "#4a4640" }, helmet: {}, hospital: { col: "#f0eee6", coat: false, under: null, pat: { kind: "stripe", gap: 22, a: "#b9cad6", w: 5 }, legs: "#f0eee6", shoe: "bare", collar: "shirt", tie: false },
  old62: { col: "#6c7278", coat: true, coatOpen: true, under: "#d9dcd6", legs: "#4a4a4a", shoe: "#1f1c1c" }, old62suit: { col: "#343a44", coat: true, coatOpen: true, under: "#e6e6e0", collar: "shirt", tie: "#5a3a3a", legs: "#343a44", shoe: "#1f1c1c", socks: "#7d8288" } };
const headVar = (id, v) => v === "old62" || v === "old62suit" ? { hair: "#b4b2ac", style: "bald", sk: "#dcb698", age: 2, hwr: 0.72 } : v === "hospital" ? { sk: mix("#e9c4a6", "#eef2f0", 0.25) } : {};
export function cast(id, o = {}) { const r = R[id]; if (!r) throw new Error("bodom cast: unknown " + id); const k = o.k ?? 1; K = k; HR.setScale(k);
  const v = o.variant || "", H_ = H(id) * (v.startsWith("old62") ? 0.98 : 1), hh = H_ / 13.12, hv = headVar(id, v), hw = hh * (hv.hwr || r.hwr), P_ = o.pose && POSES[id] && POSES[id][o.pose] ? POSES[id][o.pose]() : {};
  const q = o.q ?? P_.q ?? 0, e = { ...(P_.e || {}), ...(o.e || {}) }, bw = H_ * r.bw, tilt = o.tilt ?? P_.tilt ?? 0, sg = (e.turn || 0), hx = q * bw * 0.257 * 0.85, hcY = -(H_ - hh * 1.13);
  const W = { ...WEAR[id], ...(VAR[v] || {}) }, sw = Math.sin(HR.__t || 0);
  const front = o.back || o.side ? "" : `<g transform="translate(${n(hx)},${n(hcY)}) rotate(${n(tilt)}) scale(${o.side ? 1 : 1})">${hat(id, v, hw, hh, { ...o, sway: 0 })}</g>`;
  const car = r.car, sv = HR.HDATA[car]; HR.HDATA[car] = { ...headRec(id, hv), hw, hh };
  try { let s = (o.side ? HR.sideFig : HR.fig)({ who: car, H: H_, bw, kind: "pants", waistK: r.wa / r.bw, hipK: r.hi / r.bw, neckK: r.neckK, armK: 0.868, hand: (r.fem ? 0.085 : 0.09) * H_ / 238, collar: false, tie: false, roll: false, knee: false, socks: false, stub: false, dress: null, dressLow: null, still: false, ...W, ...P_, ...o, q, tilt, e: { mouth: "line", lid: 0.1, ...e }, id: o.id || id, front: front + (o.front || ""), ...(o.back ? { back: true } : {}) }); return s; }
  finally { HR.HDATA[car] = sv; } }
const base = (id, o) => cast(id, o);

// ---------------------------------------------------------------- poses (3 each) and faces
const arm = (u, e, b = 1, pose) => ({ fk: [u, e, b], ...(pose ? { pose } : {}) });
const AW = "down";
export const POSES = {
  nils: { rest: () => ({ q: 0.7, e: { brow: 0.15, look: [0.3, 0] }, arms: [AW, AW] }), laugh: () => ({ q: 0.6, e: { mouth: "smile", lid: 0.35, brow: 0.2 }, tilt: -4, arms: [arm(10, 150), arm(12, 160)] }), shaken: () => ({ q: 0.5, e: { brow: 0.5, shock: 0.4, mouth: "line", look: [0.4, 0.1] }, arms: [arm(14, 140, 1, "open"), AW] }) },
  maila: { rest: () => ({ q: 0.7, e: { look: [-0.3, 0] }, arms: [AW, AW] }), laugh: () => ({ q: 0.6, e: { mouth: "smile", lid: 0.35 }, tilt: 4, arms: [arm(8, 140), AW] }), look: () => ({ q: 0.7, e: { brow: 0.3, look: [0.6, 0.1], mouth: "line" }, arms: [AW, AW] }) },
  seppo: { rest: () => ({ q: 0.7, e: { mouth: "smile", sm: 0.3 }, arms: [AW, AW] }), call: () => ({ q: 0.5, e: { mouth: "open", lid: 0.2 }, arms: [arm(60, 130, 1, "open"), AW] }), key: () => ({ q: 0.7, e: { mouth: "smile", sm: 0.3 }, arms: [arm(30, 90, -1, "pinch"), AW] }) },
  anja: { rest: () => ({ q: 0.7, e: { look: [0.3, 0] }, arms: [arm(12, 120), arm(12, 120)] }), laugh: () => ({ q: 0.6, e: { mouth: "smile", lid: 0.35 }, arms: [arm(12, 120), arm(12, 120)] }), push: () => ({ q: 0.7, e: { look: [0.2, 0.2], brow: 0.2 }, arms: [arm(70, 150, 1, "palm"), arm(70, 150, 1, "palm")] }) },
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
  anja: [["laugh", { mouth: "smile", lid: 0.35, turn: 0.3 }], ["asleep", { blink: 1, mouth: "sleep", turn: 0.3 }], ["eyes open", { lid: 0, look: [0, 0], mouth: "line", turn: 0.3 }], ["shock", { shock: 0.6, brow: 0.6, mouth: "line", look: [0.2, -0.6], turn: 0.3 }]],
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
const BAGC = { maila: "#9c4a3a", nils: "#5f6b4a", seppo: "#3a4a66", anja: "#b8923e" };
export function bag(id, o = {}) { const Hh = o.H ?? H(id), w = 0.42 * Hh, len = o.len ?? 0.82 * Hh, c = BAGC[id], b = (o.breath || 0) * 5, bp = (y) => Math.sin(clamp(y / len) * PI) * 0.02 * Hh; K = o.k ?? 1;
  let s = path(`M${n(-w / 2)},${n(-b)} L${n(w / 2)},${n(-b)} C${n(w / 2 + 6)},${n(0.3 * len)} ${n(w / 2 * 0.95)},${n(0.8 * len)} ${n(w * 0.22)},${n(len)} L${n(-w * 0.22)},${n(len - 0.05 * len)} C${n(-w / 2 * 0.95)},${n(0.8 * len)} ${n(-w / 2 - 6)},${n(0.3 * len)} ${n(-w / 2)},${n(-b)}Z`, c, 3);
  for (let y = 0.11 * Hh + 0.05 * Hh; y < len - 0.08 * Hh; y += 0.11 * Hh) s += line(`M${n(-w / 2 * 0.96)},${n(y)} Q0,${n(y + 0.008 * Hh * 2)} ${n(w / 2 * 0.96)},${n(y)}`, 1.5, mix(c, INK, 0.5), 0.8);
  return s + path(`M${n(-w / 2)},${n(-b)} L${n(w / 2)},${n(-b)} L${n(w / 2)},${n(0.045 * Hh - b)} L${n(-w / 2)},${n(0.045 * Hh - b)}Z`, "#d9cdb4", 2.6); }
export function sleeper(id, o = {}) { const t = o.t ?? 0, Hh = H(id), hh = hhOf(id), k = o.k ?? 1, ph_ = { maila: 0, nils: 0.9, seppo: 1.8, anja: 2.7 }[id] || 0, br = Math.sin(2 * PI * (t - ph_) / 4.2), rl = { maila: -80, nils: -20, seppo: 25, anja: 70 }[id];
  K = k; HR.setScale(k); const hw = hh * R[id].hwr, c = BAGC[id], r = R[id], car = r.car, sv = HR.HDATA[car]; HR.HDATA[car] = { ...headRec(id), hw, hh };
  try { const hd = HR.head(car, { turn: { maila: 0.5, nils: 0.3, seppo: -0.3, anja: -0.6 }[id], blink: 1, mouth: id === "seppo" ? "open" : "sleep", sway: 0, mw: 0.05 }), co = path(`M${n(-0.3 * Hh * r.bw / 0.215 * 0.9)},${n(0)} L${n(0.3 * Hh * 0.2)},0 L${n(0.3 * Hh * 0.2)},${n(0.06 * Hh)} L${n(-0.3 * Hh * 0.2)},${n(0.06 * Hh)}Z`, WEAR[id].under || WEAR[id].col, 2.6);
    return bag(id, { H: Hh, breath: br }) + co.replace(/^/, "") + `<g transform="translate(0,${n(-1.0 * hh)}) rotate(${rl * 0.25})">${hd}${id === "seppo" ? "" : hat(id, "", hw, hh, { hat: id === "anja" ? false : undefined, sway: 0 })}</g>` + (id === "nils" ? `<g transform="translate(${n(-0.12 * Hh)},${n(0.12 * Hh - br * 5)})">${HR.cast ? "" : ""}${path(`M0,0 l${n(0.18 * Hh)},0 l0,${n(0.045 * Hh)} l${n(-0.18 * Hh)},0Z`, WEAR.nils.under, 2.6)}</g>` : ""); }
  finally { HR.HDATA[car] = sv; } }
export function sleepRow(o = {}) { const t = o.t ?? 0, k = o.k ?? 1, ord = ["maila", "nils", "seppo", "anja"], sp = 0.4 * 760 * 0.97; let s = "";
  ord.forEach((id, i) => { s += `<g transform="translate(${n(i * sp * k)},0) scale(${k})">${sleeper(id, { t, k })}</g>`; }); return s; }

// ---------------------------------------------------------------- the killer (pieces only; one build, never a face)
let FID = 0;
const soft = (px) => { const id = `bk${FID++}`; return [`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${n(px / 2)}"/></filter>`, `filter="url(#${id})"`]; };
const bodyShape = (s, o = {}) => { const hip = 0, cr = -780 * s, sh = 420 * s, hd = 70 * s; return { hip, cr, sh, hd }; };
export function K1(o = {}) { const t = o.t ?? 0, c = mix(o.canvas || "#c4d3e0", "#1a2030", o.dark ?? (t >= 0.3 && t <= 0.4 ? 0.58 + 0.08 * ((t - 0.3) / 0.1) : t > 0.4 ? 0.66 : 0.58)), lean = t >= 0.3 ? 1 + 0.06 * ease(Math.min(1, (t - 0.3) / 0.1)) : 1, s = (o.scale ?? 1) * lean, hS = o.arm ?? 0;
  const [def, flt] = soft(t >= 0.3 ? 3 : o.edge ?? 6), sh = 210 * s, top = -780 * s, rise = ease((o.t1 ?? 0) );
  const elbowY = -420 * s + 150 * clamp((t - 0.4) / 2.2) * s, pushX = 160 * ease((t - 0.4) / 0.6) + 70 * clamp((t - 1) / 0.8);
  const body = [[-0.55 * sh, top + 40 * s], [-sh, top + 130 * s], [-sh * 1.02, 0], [sh * 1.02, 0], [sh, top + 130 * s], [0.55 * sh, top + 40 * s]];
  const arm_ = o.armUp != null ? `<path d="M${n(sh)},${n(top + 140 * s)} L${n(sh + 60 * s)},${n(lerp(top + 300 * s, top - 60 * s, o.armUp))} l-${n(60 * s)},0Z" />` : "";
  return `<defs>${def}</defs><g ${flt} fill="${c}"><ellipse cx="0" cy="${n(top + 8 * s)}" rx="${n(78 * s)}" ry="${n(92 * s)}"/><polygon points="${P(body)}"/><polygon points="${P([[-sh * 0.9, top + 120 * s], [-sh * 0.5, top + 125 * s], [-0.6 * sh, top + 60 * s], [-0.85 * sh, top + 70 * s]])}"/>`
    + `<path d="M${n(-sh * 0.96)},${n(top + 140 * s)} L${n(-sh * 1.18)},${n(elbowY)} L${n(-sh * 1.0 + pushX * 0.2)},${n(-300 * s)} L${n(-sh * 0.55)},${n(-440 * s)} L${n(-sh * 0.62)},${n(-380 * s)} L${n(-sh * 1.0)},${n(elbowY + 30)}Z" /><circle cx="${n(-sh * 0.72)}" cy="${n(-470 * s)}" r="${n(34 * s)}"/>${(o.blade ?? (t >= 0 && !o.noBlade)) ? `<rect x="${n(-sh * 0.72 - 90 * s - pushX * 0 )}" y="${n(-478 * s)}" width="${n(90 * s)}" height="${n(9 * s)}"/>` : ""}${arm_}</g>`; }
export function K2(o = {}) { const ph_ = o.phase ?? 0, c = "#1e2024", ht = 700, L = 300, lift = Math.sin(clamp(ph_ * 2 - 0.5, 0, 1) * PI) * 40, roll = ph_ < 0.4 ? ease(ph_ / 0.4) : 1, wet = "#14161a";
  let s = path(`M-90,${-ht} L100,${-ht} L116,-140 Q150,-110 170,-90 L ${L - 60},-50 Q${L - 20},-30 ${L - 10},0 L-150,0 L-150,-60 Q-130,-100 -110,-140Z`.replace(/ L /g, " L"), c, 4);
  s += path(`M-150,0 L${L - 10},0 L${L - 10},-14 L-150,-14Z`, "#0f1114", 3) + [0, 1, 2, 3, 4].map((i) => line(`M${-130 + i * 70},-2 v-10`, 3, "#5d6f80", 0.6)).join("") + path(`M-150,-14 L${L - 10},-14 L${L - 20},-110 L-120,-150Z`, "none", 0);
  s += path(`M-90,${-ht} Q-110,${-ht - 60} -40,${-ht - 90} L70,${-ht - 90} Q150,${-ht - 60} 120,${-ht}Z`, "#22252c", 3) + path(`M-100,-200 L110,-200 L116,-140 L-110,-140Z`, wet, 0) + line(`M-70,${-ht + 40} L-50,-210`, 14, "#5d6f80", 0.55) + line(`M${L - 90},-70 q40,-20 70,-14`, 8, "#5d6f80", 0.6) + line(`M-100,-190 H120`, 2, INK2, 1) + line(`M-100,-170 H116`, 2, INK2, 1);
  for (const [x, y] of [[40, -300], [70, -440], [-30, -520], [200, -60]]) s += `<ellipse cx="${x}" cy="${y}" rx="7" ry="10" fill="#8fa3b5" opacity="0.8"/>`; s += [[260, -26], [244, -40], [275, -30]].map(([x, y]) => line(`M${x},${y} l10,-14`, 3, "#8a8a4a")).join("");
  if (ph_ > 0.5) for (let i = 0; i < 3; i++) s += `<ellipse cx="${L - 20}" cy="${-30 + (ph_ - 0.5) * 120 * (i + 1) * 0.4 + i * 14}" rx="5" ry="8" fill="#8fa3b5" opacity="0.8"/>`;
  logFoot({ owner: "k2.boot", at: [(o.ox || 0) + L * 0.4, (o.oy || 0)], planted: ph_ < 0.6 }); return `<g transform="translate(0,${n(-lift)}) rotate(${n(-ph_ * 4)} 0 0)">${s}</g>`; }
export function K3(o = {}) { const t = o.t ?? 0, sc = (o.w ?? 330) / 330, hand = { x: 1080 - 330 + (t < 0.6 ? (1 - ease(t / 0.6)) * 260 : 0) + (t > 1.7 ? ease((t - 1.7) / 0.7) * 300 : 0) - 70 * ease((t - 0.8) / 0.9) * 0, y: 400 + (t > 0.8 && t < 1.7 ? 70 * ease((t - 0.8) / 0.9) : 0) - (t > 1.7 ? ease((t - 1.7) / 0.7) * 200 : 0) };
  return attachedArm({ root: { edge: "top", at: 0.9 }, hand: { x: o.x ?? hand.x, y: o.y ?? hand.y }, scale: 1.3 * sc * 0.9, sleeve: "#262c38", skin: "#2e211c", pose: t > 1.7 ? "grip" : "pinch", cuff: true, owner: "k3", W: o.W ?? 1080, H: o.H ?? 1920 }); }
export function K4(o = {}) { const t = o.t ?? 0, c = "#1c2230", lean = 6 * (Math.exp(-(((t - 0.3) / 0.15) ** 2)) + Math.exp(-(((t - 0.8) / 0.15) ** 2))), s = (o.px ?? 660) / 660;
  let b = poly([[-170, -250], [-150, -450], [-90, -540], [0, -520], [120, -480], [170, -400], [150, -250], [140, -20], [60, -20], [30, -250], [-40, -20], [-130, -20]], c, 0) + path(`M120,-470 L260,-560 L330,-540 L330,-500 L200,-410Z`, c, 0) + poly([[-100, -560], [-60, -620], [30, -610], [60, -540], [-40, -510]], c, 0) + `<ellipse cx="-110" cy="-8" rx="160" ry="16" fill="#1c2230" opacity="0.3"/>`;
  const ln = (d) => line(d, 3, INK2); b += ln("M-60,-520 L-20,-480 L20,-520") + ln("M0,-500 L-10,-260") + ln("M-160,-250 Q0,-230 150,-250") + ln("M-130,-30 H-40") + ln("M60,-30 H140");
  return `<g transform="scale(${s}) rotate(${n(lean)} 0 0)">${b}<path d="M-168,-250 L-148,-450 L-90,-540" fill="none" stroke="#dfe8ee" stroke-width="3" opacity="0.9"/></g>`; }
export function K5(o = {}) { const p = o.push ?? 0, s = lerp(640, 820, p) / 640, tl = 4 * (1 - p), dim = o.dim ?? 1, c = "#0c0d12", hw = 70, ey = -560 + 6;
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="${n(0.035 * hw * 1.6 * 3.4)}" fill="#c81e14" opacity="${0.35 * dim}"/><circle cx="${x}" cy="${y}" r="${n(0.035 * hw * 1.6)}" fill="#ff2a1c" opacity="${dim}"/>`;
  return `<g transform="scale(${s})">` + poly([[-95, -420], [-30, -510], [-60, -600], [-45, -640], [45, -640], [60, -600], [30, -510], [95, -420], [130, -300], [135, -170], [120, -60], [55, -20], [0, -80], [-55, -20], [-120, -60], [-135, -170], [-130, -300]].map(([x, y]) => [x, y]), c, 0) + `<g transform="rotate(${tl} 0 -560)">${eye(-0.31 * hw, ey)}${eye(0.31 * hw, ey + 3)}</g><ellipse cx="-110" cy="-30" rx="150" ry="14" fill="#7f8f98" opacity="0.4"/><ellipse cx="110" cy="-30" rx="150" ry="14" fill="#7f8f98" opacity="0.4"/></g>`; }
export function K6(o = {}) { const k = (o.px ?? 340) / H("killer"); K = k;
  return cast("killer", { back: true, k, walk: o.walk, hat: false, arms: [AW, AW], e: { turn: 0 }, ...o.opts }); }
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
