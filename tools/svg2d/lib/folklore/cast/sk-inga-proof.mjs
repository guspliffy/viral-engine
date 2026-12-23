// Also a small board for the gates (draw + TIMELINE, every pose through its whole range): node tools/svg2d/limbgate.mjs <this file>; node tools/svg2d/headcheck.mjs <this file>
// Inga's proof sheets (P1): node sk-inga-proof.mjs <heads | bodies | keys | motion | face> <out dir>  -> <name>.svg (+ .jpg through playwright)
import fs from "node:fs";
import { createRequire } from "node:module";
import * as SK from "../../legend-sk-look.mjs";
import * as I from "./sk-inga.mjs";
const MAIN = /sk-inga-proof\.mjs$/.test(process.argv[1] ?? ""), [, , what = "heads", dir = "."] = MAIN ? process.argv : [0, 0, "none", "."], REF = new URL("../../../../../storyboards/series/legend/selkie/design/ref/", import.meta.url).pathname;
const img = (f, x, y, w, h, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.split(" ").slice(0, 4).join(" ")}" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${fs.readFileSync(REF + f).toString("base64")}" width="${vb.split(" ")[4] ?? 562}" /></svg>`;
const label = (x, y, s) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="15" fill="#fff" opacity=".8">${s}</text>`;
async function put(name, W, H, body, bg = "#3f4a6a") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${SK.defs()}${body}</svg>`; fs.writeFileSync(`${dir}/${name}.svg`, svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: `${dir}/${name}.jpg`, type: "jpeg", quality: 87 }); await b.close(); console.log(name, svg.length);
}
const hd = (o) => { const h = I.ingaHead(o); return h.back + h.front; };
if (what === "heads") {
  SK.resetIds(); SK.mood("lamp"); let s = "";
  [0, 16, 32, 55, 85, 130, 160, 180, -14, -50].forEach((yaw, i) => { s += hd({ x: 62 + i * 119, y: 90, k: 112 * 1, yaw, t: 1, seed: 3 }) + label(40 + i * 119, 22, yaw); });
  Object.keys(I.INGA_EXPR).forEach((e, i) => { const x = 70 + (i % 9) * 132, y = 330 + Math.floor(i / 9) * 215; s += `<g transform="translate(${x} ${y}) scale(.55)">${hd({ x: 0, y: 0, k: 240, yaw: [32, 20, 40][i % 3], expr: e, t: 1.2, seed: 3 })}</g>` + label(x - 40, y - 85, e); });
  await put("inga-heads", 1200, 860, s);
}
if (what === "face") {
  SK.resetIds(); SK.mood("lamp"); const k = 330; let s = img("crop-I7-heads.jpg", 0, 0, 400, 560, "0 320 250 320 560");
  s += hd({ x: 590, y: 210, k: 340, yaw: 85, roll: -38, lie: true, expr: "scared", look: [.6, -.7], t: 1 }) + hd({ x: 990, y: 210, k: 340, yaw: 24, expr: "awake", t: 1 }) + hd({ x: 200, y: 770, k: 330, yaw: 85, roll: -38, lie: true, expr: "pretend", t: 1 }) + hd({ x: 600, y: 770, k: 330, yaw: 32, cheeks: 1, wet: 1, float: 1, expr: "brave", t: 1, rim: { side: 1, col: SK.E.moonRim, a: .9 } }) + hd({ x: 990, y: 770, k: 330, yaw: 0, expr: "gasp", wet: 1, t: 1 });
  await put("face", 1200, 1160, s);
}
const fig = (pose, st, h = {}) => { const b = I.ingaBody(pose, st), q = I.ingaHead({ ...b.at.headAt, t: st.t ?? 1, seed: 3, rim: st.rim, ...h }); return q.back + b.back + (b.handsBack ?? "") + b.front + q.front + b.hands; };
const BOD = [
  ["bed", { x: 90, y: 150, k: 130, arms: "onQuilt" }, { expr: "scared", look: [.6, -.7] }], ["bed", { x: 90, y: 150, k: 130, arms: "up", handL: [265, 60], handR: [290, 110] }, { expr: "joy", look: [1, -.3] }], ["pillow", { x: 150, y: 110, k: 150, arms: "onQuilt" }, { expr: "peek" }], ["pillow", { x: 150, y: 110, k: 150, arms: "hem", hem: 262, yaw: -14, roll: -6 }, { expr: "watch", look: [0, -1] }],
  ["rimTop", { x: 120, y: 80, k: 118 }, { expr: "count" }], ["rimTop", { x: 120, y: 80, k: 118, lay: 1 }, { expr: "sad" }], ["under", { x: 150, y: 90, k: 125, wet: 1 }, { expr: "brave", cheeks: 1 }], ["rim", { x: 145, y: 100, k: 130, rimY: 278, wet: 1 }, { expr: "gasp", talk: .6 }],
  ["bust", { x: 150, y: 125, k: 170 }, { expr: "stare" }], ["stand", { x: 150, y: 98, k: 58 }, { expr: "scared" }], ["pull", { x: 150, y: 145, k: 92 }, { expr: "tearful" }], ["pull", { x: 150, y: 145, k: 92, pull: 1 }, { expr: "decide", yaw: 60 }],
  ["drag", { x: 110, y: 90, k: 120, pull: .8 }, { expr: "decide" }], ["nose", { x: 110, y: 100, k: 140, rimY: 250 }, { expr: "crushed" }], ["behind", { x: 150, y: 110, k: 145 }, {}], ["carried", { x: 90, y: 80, k: 100, lips: 1 }, { expr: "secret" }],
  ["sea", { x: 120, y: 100, k: 140, waterY: 270, wet: 1 }, { expr: "small" }], ["stand", { x: 150, y: 80, k: 58, up: 0 }, { expr: "stare" }], ["carried", { x: 90, y: 80, k: 100, lips: 0 }, { expr: "wonder" }],
];
if (what === "bodies") {
  SK.resetIds(); SK.mood("lamp"); let s = ""; BOD.forEach(([p, st, h], i) => { const x = (i % 5) * 240, y = Math.floor(i / 5) * 300; s += `<clipPath id="c${i}"><rect x="${x}" y="${y}" width="238" height="298"/></clipPath><g clip-path="url(#c${i})"><g transform="translate(${x} ${y}) scale(.8 1) scale(1 .8)"><rect width="300" height="375" fill="#33405f"/>${fig(p, { t: 1, ...st }, h)}</g></g>` + label(x + 8, y + 290, p); });
  const w = I.ingaWrist({ x: 1090, y: 1050, k: 230, ang: -62 }); s += `<g>${w.svg}</g>` + label(970, 1190, "wrist");
  await put("inga-bodies", 1200, 1200, s);
}
const V = (await import("../../legend-sk-plan.mjs")).VIEWS, QUILT = (y, bg = "#7a4a5a") => `<path d="M560 ${y - 40}C700 ${y - 70} 900 ${y - 40} 1080 ${y + 10}V1920H330C330 1740 380 1560 560 ${y - 40}Z" fill="${bg}" stroke="${SK.INK}" stroke-width="6"/>`;
if (what === "keys") {   // BED asleep, the pose of key-I7, the tub from above: each beside its key, at the film's own pixels
  SK.resetIds(); SK.mood("lamp"); let s = ""; const cell = (i, vb, body) => { s += `<svg x="${i * 300}" y="0" width="298" height="520" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><rect x="-200" y="0" width="1500" height="2400" fill="#3a3a5c"/>${body}</svg>`; };
  const bed = V.BED.heads.inga, wood = `<rect x="0" y="960" width="175" height="740" fill="${SK.M.wood}"/><path d="M20 1260C160 1160 420 1200 560 1330C600 1420 520 1500 300 1500H20Z" fill="${SK.M.pillow}" stroke="${SK.INK}" stroke-width="6"/><rect x="0" y="1500" width="1080" height="420" fill="${SK.M.sheetD}"/>`;
  const two = (p, st, h, mid = "") => { const b = I.ingaBody(p, st), q = I.ingaHead({ ...b.at.headAt, t: 1, seed: 3, ...h }); return q.back + b.back + b.front + q.front + mid + b.hands; };
  cell(0, "0 900 860 1020", wood + two("bed", { ...bed, arms: "hem", hem: 1420, t: 1 }, { expr: "asleep" }, QUILT(1440))); cell(1, "0 900 860 1020", wood + two("bed", { ...bed, arms: "hidden", t: 1 }, { expr: "scared", look: [.7, -.7] }, QUILT(1440)));
  s += img("key-I7.jpg", 600, 0, 298, 520, "40 530 250 300 562"); const T = V.TUB; cell(3, "420 340 640 760", `<ellipse cx="${T.tub.x}" cy="${T.tub.y}" rx="${T.tub.rx}" ry="${T.tub.ry}" fill="${SK.M.tub}" stroke="${SK.INK}" stroke-width="7"/><ellipse cx="${T.tub.x}" cy="${T.tub.y + 8}" rx="${T.tub.rx - 60}" ry="${T.tub.ry - 66}" fill="${SK.M.waterD}" stroke="${SK.INK}" stroke-width="5"/>` + two("rimTop", { ...T.heads.inga, handR: T.finger, handL: [648, 712], t: 1 }, { expr: "count" }));
  s += `<g transform="translate(0 530)">` + [0, 1, 2, 3].map((i) => { const X = i * 300; if (i === 0) return img("key-I4.jpg", 0, 0, 298, 520, "290 80 230 280 562"); const [p, st, h, vb, m] = [0, ["pillow", { ...V.PILLOWFACE.heads.inga, t: 1 }, { expr: "peek" }, "0 600 1080 1320", ""], ["under", { ...V.UNDER.heads.inga, wet: 1, t: 1 }, { expr: "brave", cheeks: 1 }, "0 700 860 1220", ""], ["drag", { ...V.RIM.heads.inga, pull: .5, t: 1 }, { expr: "decide" }, "0 600 1080 1320", ""]][i]; return `<svg x="${X}" y="0" width="298" height="520" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><rect y="0" width="1080" height="1920" fill="#2f3b60"/>${two(p, st, h, m)}</svg>`; }).join("") + "</g>";
  await put("inga-keys", 1200, 1050, s);
}
if (what === "eyes") { SK.resetIds(); SK.mood("lamp"); const h = I.ingaHead({ ...V.EYES.heads.inga, lie: true, expr: "caught", look: [.1, -.3], t: 1, seed: 3 }), f = I.ingaBody("pillow", { ...V.EYES.heads.inga, t: 1 }); console.log("5a", (h.front + f.front).length);
  const g = (q, x) => `<svg x="${x}" y="0" width="590" height="1050" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#3a3a5c"/>${q}</svg>`; const gb = { ...V.GLIDE.heads.inga, lips: 1, t: 1 }, b = I.ingaBody("carried", gb), c = I.ingaHead({ ...b.at.headAt, expr: "secret", t: 1 }); await put("eyes", 1200, 1050, g(f.front + h.front, 0) + g(`<g transform="translate(-480 -900) scale(1.7)">${b.back + b.front + c.front + b.hands}</g>`, 600)); }
if (what === "motion") {   // 12 fps strips: eyes open, the lie, gasp out of the water, pull, finger on the lips
  SK.resetIds(); let s = ""; const N = 9, W = 1200 / N, e = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); }, row = (r, md, fn, vb, name) => { SK.mood(md); for (let i = 0; i < N; i++) { const t = i / 12, [p, st, h] = fn(t); s += `<svg x="${i * W}" y="${r * 190}" width="${W - 2}" height="188" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><rect x="-400" y="-400" width="2600" height="3000" fill="#2c3558"/>${fig(p, { ...st, t: t + 1 }, h)}</svg>`; } s += label(6, r * 190 + 16, name); };
  row(0, "lamp", (t) => ["bed", { ...V.BED.heads.inga }, { expr: { from: "pretend", to: "scared", u: e(.05, .2, t) }, look: [.7 * e(.1, .3, t), -.7 * e(.1, .3, t)] }], "0 950 640 900", "eyes open");
  row(1, "lamp", (t) => ["pillow", { ...V.EYES.heads.inga, x: 300, y: 300, k: 330, head: { yaw: 14 + 14 * e(.2, .5, t) } }, { expr: { from: "caught", to: "lie", u: e(.1, .3, t) }, talk: t > .25 && t < .6 ? .5 + .5 * Math.sin(t * 40) : 0 }], "0 0 600 850", "lie");
  row(2, "hearth", (t) => ["rim", { ...V.RIM.heads.inga, rise: Math.min(1, t / .42), wet: 1 }, { expr: { from: "brave", to: "gasp", u: e(.25, .42, t) }, cheeks: 1 - e(.25, .38, t) }], "-60 640 820 1160", "gasp");
  row(3, "moon", (t) => ["pull", { ...V.PULL.heads.inga, pull: Math.min(1, t / .5) }, { expr: { from: "tearful", to: "decide", u: e(0, .15, t) } }], "-60 420 1080 1530", "pull");
  row(4, "blue", (t) => ["carried", { ...V.GLIDE.heads.inga, lips: Math.min(1, t / .55) }, { expr: { from: "moved", to: "secret", u: e(.3, .6, t) } }], "400 700 620 870", "finger on lips"); SK.mood("moon"); s += `<svg x="${8 * W}" y="${3 * 190}" width="${W - 2}" height="188" viewBox="0 640 600 860" preserveAspectRatio="xMidYMid slice"><rect width="900" height="1900" fill="#2c3558"/>${fig("stand", { ...V.ROOM.heads.inga, up: 0, t: 1 }, { expr: "stare" })}</svg>`;
  await put("inga-motion", 1200, 950, s);
}
if (what === "big") { SK.resetIds(); SK.mood("moon"); let s = ""; const A = [["carried", { x: 110, y: 130, k: 190, lips: 1 }, { expr: "secret" }], ["pull", { x: 200, y: 330, k: 200, pull: .3 }, { expr: "tearful" }], ["sea", { x: 170, y: 150, k: 215, waterY: 440, wet: 1 }, { expr: "small" }], ["rimTop", { x: 220, y: 130, k: 200 }, { expr: "count" }], ["under", { x: 200, y: 130, k: 200, wet: 1 }, { expr: "brave", cheeks: 1 }], ["behind", { x: 200, y: 170, k: 210 }, {}]];
  A.forEach(([p, st, h], i) => { s += `<clipPath id="g${i}"><rect width="398" height="548"/></clipPath><g transform="translate(${(i % 3) * 400} ${Math.floor(i / 3) * 550})" clip-path="url(#g${i})">${fig(p, { t: 1, ...st, rim: { side: 1, col: SK.E.moonRim, a: .8 } }, h)}</g>`; }); await put("big", 1200, 1100, s, "#1d2650"); }
// ---------- the gates' board: one second a pose, at the film's pixels, each through its range
const e2 = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, H8 = (n) => V[n].heads.inga, MOVES = {
  bedHem: (u) => ["bed", { ...H8("BED"), arms: "hem" }, { expr: "pretend" }], bedOn: () => ["bed", { ...H8("BED"), arms: "onQuilt" }, {}], bedUp: (u) => ["bed", { ...H8("BED"), arms: "up", up: u, handL: [830, 960], handR: [800, 1060] }, { expr: "joy" }],
  pillow: (u) => ["pillow", { ...H8("CHEEK"), head: { yaw: 26 + 14 * e2(u) } }, {}], pillowOn: () => ["pillow", { ...H8("DADBED"), arms: "onQuilt" }, {}], pillowHem: () => ["pillow", { ...H8("LULL"), arms: "hem", hem: 1560 }, {}], tub: (u) => ["rimTop", { ...H8("TUB"), handR: V.TUB.finger, handL: [648, 712], tap: Math.abs(Math.sin(u * 6)) }, {}], tubLay: (u) => ["rimTop", { ...H8("TUB"), handR: V.TUB.finger, handL: [648, 712], lay: u }, {}],
  under: () => ["under", { ...H8("UNDER"), wet: 1 }, {}], rim: (u) => ["rim", { ...H8("RIM"), rise: u, wet: 1 }, {}], bust: () => ["bust", { ...H8("GLASS") }, {}], stand: (u) => ["stand", { ...H8("ROOM"), up: 1 - u }, {}], pull: (u) => ["pull", { ...H8("PULL"), pull: u }, {}], drag: (u) => ["drag", { ...H8("RIM"), pull: u }, {}],
  nose: () => ["nose", { ...H8("NOSE"), rimY: 1430 }, {}], behind: (u) => ["behind", { ...H8("NAIL"), head: { roll: -9 * e2(u) } }, {}], carried: (u) => ["carried", { ...H8("GLIDE"), lips: u }, {}], sea: (u) => ["sea", { ...H8("DEEP"), waterY: 1560 - 230 * u, wet: 1 }, {}] }, MK = Object.keys(MOVES);
export const TIMELINE = MK.map((id, i) => ({ id, at: i, end: i + 1 })), DUR = MK.length;
export function draw(time) { SK.resetIds(); SK.mood("lamp"); const i = Math.min(MK.length - 1, Math.floor(time + 1e-6)), [p, st, h] = MOVES[MK[i]](time - i); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${fig(p, { ...st, t: time }, h)}</svg>`; }
if (what === "sizes") for (const id of MK) console.log(id, Math.round(draw(MK.indexOf(id) + .5).length / 1024), "KB");
