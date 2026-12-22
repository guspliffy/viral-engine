// Proof sheets of Mateo and Nanay:  node mnn-people-proof.mjs <sheet> [outdir]   sheet = mateo | nanay | keys | hands | bodies | motion | one:<who>:<pose>:<json>   -> <outdir>/<sheet>.svg + .jpg (long edge <= 1200)
import fs from "node:fs"; import { createRequire } from "node:module";
import * as MN from "../../legend-mnn-look.mjs";
import * as HD from "./mnn-heads.mjs";
const [, , sheet = "mateo", out = "/tmp/mnn-people", ...rest] = process.argv, REF = new URL("../../../../../storyboards/series/legend/manananggal/design/ref/", import.meta.url);
const key = (n) => `data:image/jpeg;base64,${fs.readFileSync(new URL(`key-${n}.jpg`, REF)).toString("base64")}`;
const cell = (x, y, w, h, svg, label, bg = MN.M.skyB) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${svg}</svg><text x="${x + 6}" y="${y + 17}" font-size="15" fill="#fff" font-family="sans-serif">${label}</text>`;
const kb = (s) => (s.length / 1024).toFixed(0) + "k";
async function save(w, h, s, name = sheet, max = 1200) {
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(`${out}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${MN.defs()}<rect width="${w}" height="${h}" fill="#101024"/>${s}</svg>`);
  let pw; try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire("/home/user/viral-engine/package.json")("playwright"); }
  const f = Math.min(1, max / Math.max(w, h)), b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(w * f), height: Math.round(h * f) } });
  await p.setContent(`<body style="margin:0">${fs.readFileSync(`${out}/${name}.svg`, "utf8").replace(`width="${w}" height="${h}"`, `width="${Math.round(w * f)}" height="${Math.round(h * f)}"`)}</body>`); await p.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 86 }); await b.close(); console.log(name, w, h);
}
// a neck and a shoulder line, so a head on a sheet does not float
const stand = (h, k, who, grey) => { const [x, y] = h.at.neckTop, m = MN.M, c = who === "mateo" ? m.shirt : m.blouse; return `<path d="M${x - .19 * k} ${y - .1 * k}L${x - .21 * k} ${y + .3 * k}Q${x - .7 * k} ${y + .36 * k} ${x - .85 * k} ${y + 1.2 * k}H${x + .85 * k}Q${x + .7 * k} ${y + .36 * k} ${x + .21 * k} ${y + .3 * k}L${x + .19 * k} ${y - .1 * k}Z" fill="${c}" stroke="${MN.E.ink}" stroke-width="5"/><path d="M${x - .19 * k} ${y - .1 * k}L${x - .21 * k} ${y + .3 * k}Q${x} ${y + .5 * k} ${x + .21 * k} ${y + .3 * k}L${x + .19 * k} ${y - .1 * k}Z" fill="${grey ? m.tskin : m.skin}" stroke="${MN.E.ink}" stroke-width="5"/>`; };
const one = (who, o) => { const h = (who === "mateo" ? HD.mateoHead : HD.nanayHead)(o); return h.back + stand(h, o.k, who, o.greySkin) + h.front; };
MN.resetIds(); MN.mood("lamp");
if (sheet === "mateo" || sheet === "nanay") {
  const W = 236, H = 300, k = 180, T = sheet === "mateo" ? HD.MATEO_EXPR : HD.NANAY_EXPR;
  const V = sheet === "mateo" ? [[0], [35], [-35], [85], [-85], [130], [160], [180], [48, 22, 16], [-62, -14, -4]] : [[0], [35], [-35], [85], [-85], [-60], [130], [180], [34, -20, 8], [-140]];
  let s = "", i = 0; const add = (o, l, mood) => { if (mood) MN.mood(mood); s += cell((i % 7) * W, Math.floor(i / 7) * H, W - 2, H - 2, one(sheet, { x: W / 2, y: 128, k, t: .4, ...o }), l, MN.M.skyB); if (mood) MN.mood("lamp"); i++; };
  for (const [yaw, pitch = 0, roll = 0] of V) add({ yaw, pitch, roll }, `yaw ${yaw} pitch ${pitch}`);
  for (const e of Object.keys(T)) add({ yaw: i % 2 ? 30 : -30, expr: e, wet: /cry/i.test(e), tears: /cry|broken|plead|beg/i.test(e) ? .75 : 0 }, e);
  if (sheet === "mateo") { add({ yaw: 30, greySkin: .5, expr: "love" }, "grey .5 pale", "pale"); add({ yaw: -40, greySkin: 1, expr: "love" }, "grey 1 pale", "pale"); add({ yaw: 20, talk: 1, expr: "sure", rim: { side: 1 } }, "talk 1 rim"); }
  else { add({ yaw: 30, expr: "smileStays", up: 1, light: 1, pitch: -12 }, "up 1, sun", "sun"); add({ yaw: 30, expr: "joy", light: 1 }, "joy sun", "sun"); add({ yaw: -20, talk: 1, expr: "stern" }, "stern talk 1"); }
  await save(W * 7, H * Math.ceil(i / 7), s);
} else if (sheet === "keys") {   // heads beside the keys at the same size
  const im = (n, x, y, w, h, X, Y, f) => `<svg x="${X}" y="${Y}" width="${w * f}" height="${h * f}" viewBox="${x} ${y} ${w} ${h}"><image width="941" height="1672" href="${key(n)}"/></svg>`;
  let s = im("I1", 300, 860, 300, 300, 0, 0, 1.3) + cell(390, 0, 390, 390, one("mateo", { x: 190, y: 185, k: 325, yaw: 64, pitch: 8, roll: 26, expr: "tender", look: [.2, .6] }), "I1");
  s += im("I7", 500, 170, 230, 230, 0, 392, 1.7); MN.mood("lamp"); s += cell(390, 392, 390, 390, one("mateo", { x: 175, y: 180, k: 285, yaw: -80, pitch: -10, roll: 6, expr: "love", look: [-.7, -.4], greySkin: .1 }), "I7");
  s += im("I8", 150, 440, 400, 420, 782, 0, 1.0); MN.mood("sun"); s += cell(782, 420, 400, 362, one("nanay", { x: 215, y: 195, k: 330, yaw: 34, pitch: -16, roll: 8, light: 1, expr: { name: "beg", mo: .02, te: 0 }, look: [.4, -.7] }), "I8", MN.M.skyB); await save(1182, 782, s);
}
else if (sheet === "hands") {
  const H = await import("./mnn-hands.mjs"), N = ["holdFoot", "finger", "grip", "fist", "scoop", "cup", "stroke", "cradle", "pinch", "ground", "clasp", "push", "open", "rest", "palmUp"], cw = 230, ch = 170; let s = "";
  N.forEach((p, i) => ["mateo", "nanay"].forEach((who, r) => { const h = H.hand(p, { x: 60, y: 90, k: 290, who, ang: 0, grey: p === "clasp" && !r ? 1 : 0 }); s += cell((i % 8) * cw, (Math.floor(i / 8) * 2 + r) * ch, cw - 2, ch - 2, h.svg, p); }));
  const L = [["mateo", { from: [110, 60], wrist: [160, 330], pose: "rest" }], ["mateo", { from: [80, 80], grip: [300, 200], pose: "holdFoot", bend: 1 }], ["mateo", { from: [110, 60], grip: [230, 150], pose: "flat", bend: 1 }], ["mateo", { from: [80, 100], grip: [290, 60], pose: "clasp", bend: 1, grey: 1 }], ["nanay", { from: [110, 60], wrist: [150, 320], pose: "rest" }], ["nanay", { from: [80, 80], grip: [320, 140], pose: "grip", bend: 1 }], ["nanay", { from: [80, 60], grip: [250, 180], pose: "scoop", bend: 1 }], ["nanay", { from: [110, 40], wrist: [120, 310], pose: "ground", ang: 0 }]];
  L.forEach(([who, o], i) => { const a = H.limb({ k: 160, who, ...o }); s += cell((i % 8) * cw, 4 * ch, cw - 2, 398, `<g transform="translate(-20 0)">${a.arm + a.under + a.over}</g>`, `${who} ${o.pose}`, MN.M.under); }); await save(cw * 8, 4 * ch + 400, s);
}
else if (sheet.startsWith("bodies") || sheet === "motion" || sheet === "bkeys") {
  const B = await import("./mnn-bodies.mjs");
  const fig = (who, pose, st, ho = {}) => { const m = who === "m", b = (m ? B.mateoBody : B.nanayBody)(pose, st), h = (m ? HD.mateoHead : HD.nanayHead)({ ...b.at.headAt, t: st.t ?? 0, light: ho.li, ...ho }), s = h.back + b.back + b.front + h.front + b.handsUnder + (ho.prop ? ho.prop(b) : "") + b.hands; if (b.at.miss.near > 2 || b.at.miss.far > 2) console.log(pose, "miss", b.at.miss); return { s, b, kb: kb(s) }; };
  const dot = (p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#f0f"/>`;
  const im = (n, x, y, w, h, X, Y, f) => `<svg x="${X}" y="${Y}" width="${w * f}" height="${h * f}" viewBox="${x} ${y} ${w} ${h}"><image width="941" height="1672" href="${key(n)}"/></svg>`;
  if (sheet === "bodies1" || sheet === "bodies2") {
    const k = 92, Mx = [["bust", { view: "front" }, { expr: "afraid" }], ["bust", {}, { expr: "lost" }], ["bust", { near: { pose: "cup", grip: [215, 270] }, far: { pose: "cup", grip: [262, 264], side: -1, ang: 190 } }, { expr: "torn" }], ["drag", { head: [130, 90], k: 78, u: 0 }, { expr: "shock" }], ["drag", { head: [130, 90], k: 78, u: 1 }, { expr: "afraid" }], ["standBack", {}, {}], ["side", {}, { expr: "stunned" }], ["side", { near: { pose: "flat", grip: [265, 150] }, far: { pose: "open", grip: [280, 230] } }, { expr: "plead" }], ["hug", {}, { expr: "shut" }], ["kneelAsh", {}, { expr: "sure" }], ["bust", { near: { pose: "rest", wrist: [120, 290] }, far: { pose: "fist", grip: [250, 210] } }, { expr: "breathless" }], ["bust", { flip: true, near: { pose: "flat", grip: [130, 190] } }, { expr: "lie" }]];
    const Nx = [["bust", { view: "front" }, { expr: "stern" }], ["bust", { near: { pose: "scoop", grip: [250, 260] } }, { expr: "urgent" }], ["bust", { near: { pose: "grip", grip: [270, 170] }, far: { pose: "open", grip: [290, 230] } }, { expr: "beg" }], ["ladder", { head: [170, 70], k: 66, u: 0 }, { expr: "shout" }], ["ladder", { head: [170, 90], k: 66, u: 1, near: { pose: "grip", grip: [250, 250] } }, { expr: "shout" }], ["turned", {}, { expr: "shut" }], ["kneelSmall", { head: [170, 110], k: 82 }, { expr: "tenderCry" }], ["standSack", { head: [160, 60], k: 58, split: true }, { expr: "tenderCry", prop: (b) => `<circle cx="${b.at.sack[0]}" cy="${b.at.sack[1]}" r="26" fill="${MN.M.sack}" stroke="#1a1024" stroke-width="4"/>` }], ["bust", { flip: true, near: { pose: "push", grip: [90, 250] } }, { expr: "search" }]];
    let s = "", i = 0; for (const [p, st, ho] of sheet === "bodies1" ? Mx : Nx) { const a = fig(sheet === "bodies1" ? "m" : "n", p, { head: [150, 90], k, t: .5, ...st }, ho); s += cell((i % 6) * 320, Math.floor(i / 6) * 420, 318, 418, a.s, `${p} ${a.kb}`); i++; }
    await save(1920, 840, s, sheet, 1500);
  } else if (sheet === "bkeys") {
    let s = im("I1", 0, 850, 560, 740, 0, 0, .8) + cell(450, 0, 448, 592, `<g transform="scale(.8) translate(0 -850)">${fig("m", "kneelFoot", { head: [436, 1012], k: 261 }, { expr: "tender", look: [.3, 1] }).s}</g>`, "kneelFoot"); MN.mood("sun");
    s += im("I8", 0, 440, 820, 1120, 0, 596, .55) + cell(453, 596, 452, 616, `<g transform="scale(.55) translate(0 -440)">${fig("n", "allFours", { head: [355, 684], k: 348, light: 1 }, { expr: { name: "smileStays" }, up: .7, light: 1 }).s}</g>`, "allFours", MN.M.ground); MN.mood("lamp");
    const H = (o) => { const h = B.mateoHalf(o); return h.back + h.front + h.hands; }; s += im("I7", 420, 120, 521, 640, 910, 0, .9); MN.mood("pale"); s += cell(910, 580, 470, 632, H({ x: 200, y: 160, k: 165, flip: true, t: .4 }), "mateoHalf", MN.M.skyC); await save(1382, 1212, s, sheet, 1382);
  } else {
    const W = 200, h = 250, row = (r, n, f) => { let s = ""; for (let i = 0; i < n; i++) s += cell(i * (W + 2), r * (h + 2), W, h, f(i / 12, i), (i / 12).toFixed(2)); return s; }, e = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    let s = row(0, 12, (t) => { const u = e((t - .15) / .25); return fig("m", "kneelFoot", { head: [120, 70], k: 62, t, lean: -26 * u }, { expr: { from: "crying", to: "shock", u: e((t - .1) / .2) }, yaw: 64 - 10 * u, roll: 26 - 30 * u, look: [.3, 1 - .4 * u] }).s; })
      + row(1, 12, (t) => fig("m", "drag", { head: [70 - 26 * e(t), 60], k: 50, t, u: e(t / .4) - .5 * e((t - .4) / .5) }, { expr: "afraid" }).s)
      + row(2, 12, (t) => { const a = e(t / .35), b = e((t - .4) / .4); return fig("n", "bust", { head: [80, 60], k: 60, t, near: { pose: "scoop", to2: "cup", u: b, wrist: [60 + 60 * a + 20 * b, 190 + 14 * a - 60 * b] } }, { expr: "stern" }).s; })
      + row(3, 12, (t) => fig("n", "run", { head: [100, 48], k: 32, ...(t < .5 ? { run: t } : { fall: t - .5 }) }, { expr: t < .5 ? "beg" : "blind" }).s)
      + row(4, 12, (t) => { const u = e(t / .9); return fig("n", "bust", { head: [100, 110], k: 150, t }, { yaw: -12, expr: { from: "puzzled", to: "broken", u }, wet: u > .5, tears: Math.max(0, u - .4) * 1.4 }).s; });
    await save(12 * (W + 2), 5 * (h + 2), s, sheet, 1500);
  }
}
