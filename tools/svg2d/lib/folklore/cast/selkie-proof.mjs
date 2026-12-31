// Proof sheets of the Selkie's skin (W1).   node tools/svg2d/lib/folklore/cast/selkie-proof.mjs <sheet> [outdir]     sheets: faces | bodies | keys | motion | try "<js expression giving svg>" w h | checks
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as SK from "../../legend-sk-look.mjs";
import { VIEWS } from "../../legend-sk-plan.mjs";
const KIT = await import("./selkie-face.mjs"), ALL = existsSync(new URL("./selkie-skin.mjs", import.meta.url)) ? await import("./selkie-skin.mjs") : KIT, { skinFace } = KIT, { skinHide, selkieBody, bigHand } = ALL;
const { chromium } = createRequire("/opt/node-tools/")("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/selkie/design/ref/", which = process.argv[2] ?? "faces", TMP = "/tmp/sk-W1", OUT = process.argv[3] && which !== "try" ? process.argv[3] : TMP;
const lab = (s, x, y, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const BG = { lamp: "#4a3a4c", moon: "#1d2557", blue: "#27346c", bay: "#1b1f55" };
export const cell = (x, y, w, h, inner, n = "", bg = BG.lamp, vb = null) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ?? `0 0 ${w - 4} ${h - 4}`}"><rect x="-3000" y="-3000" width="9000" height="9000" fill="${bg}"/>${inner}</svg>${n ? lab(n, x + 6, y + 20) : ""}`;
const img = (f, x, y, w, h, extra = "") => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"${extra}/>`;
// Mom's head stand-in: a pale oval with a face, until sk-mom.mjs is there
let MOM = null; try { MOM = (await import("./sk-mom.mjs")).momHead ?? null; } catch { /* P2 is still at it */ }
export const mom = (h) => { if (MOM && !process.env.GREY) { try { const q = MOM({ x: h.x, y: h.y, k: h.k, yaw: h.yaw, roll: h.roll, expr: "radiant", hair: "hood", t: 1, wet: 1 }); return q.back + q.front; } catch (e) { console.log("momHead:", e.message); } } const s = Math.sin(h.yaw * Math.PI / 180), c = Math.cos(h.yaw * Math.PI / 180), k = h.k, e = (x, y, a, b, f) => `<ellipse cx="${x * k}" cy="${y * k}" rx="${Math.abs(a) * k}" ry="${b * k}" fill="${f}"/>`; return `<g transform="translate(${h.x} ${h.y}) rotate(${h.roll})">${e(0, 0, .42, .56, "#231a36")}${e(.08 * s, .06, .34, .44, "#d9cfd6")}${e(.08 * s - .13 * c + .16 * s, .02, .05, .06, "#2a1712")}${e(.08 * s + .13 * c + .16 * s, .02, .05 * c + .01, .06, "#2a1712")}<path d="M${(.18 * s - .1 * c) * k},${.27 * k} Q${.2 * s * k},${.35 * k} ${(.18 * s + .1 * c) * k},${.27 * k}" fill="none" stroke="#a5414c" stroke-width="${.03 * k}"/></g>`; };
export const face = (o, m = mom) => { const f = skinFace({ t: 1.2, ...o }), h = f.at.hood, id = SK.uid("pc"); return f.back + f.inner + (h && m && o.state === "worn" && o.jaw > .4 ? `<clipPath id="${id}"><path d="${h.clip}"/></clipPath><g clip-path="url(#${id})">${m(h)}</g>` : "") + f.front; };
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SK.defs()}<rect width="${W}" height="${H}" fill="#120f22"/>${body}</svg>`; mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
  writeFileSync(`${TMP}/p-${name}.html`, `<body style="margin:0">${svg}</body>`); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto(`file://${TMP}/p-${name}.html`); await p.screenshot({ path: `${TMP}/p-${name}.png` }); await b.close();
  execFileSync("convert", [`${TMP}/p-${name}.png`, "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/skin-${name}.jpg`]); console.log(`${OUT}/skin-${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB", /NaN|undefined/.test(svg) ? "NaN!" : "");
}
SK.resetIds(); SK.mood("lamp");
const S = {
  async faces() {
    let s = ""; const w = 300, h = 330, f = (i, r, o, n, bg) => { s += cell(i * w, r * h, w, h, face({ x: 148, y: 158, k: 205, ...o }), n, bg); };
    SK.mood("lamp"); s += img("crop-sheet-skin.jpg", 0, 0, 296, 326); [0, 38, 80].forEach((y, i) => f(i + 1, 0, { yaw: y, y: 140 }, `empty ${y}`));
    SK.mood("blue"); [0, 38, 80].forEach((y, i) => f(i + 4, 0, { state: "worn", yaw: y }, `worn ${y}`, BG.blue));
    SK.mood("moon"); [0, .5, 1].forEach((e, i) => f(i, 1, { state: e > .9 ? "worn" : "empty", eyes: e, sag: 1 - e, jaw: .3 * (1 - e), yaw: 0 }, `eyes ${e}`, BG.moon));
    SK.mood("blue"); [0, .3, .6, 1].forEach((j, i) => f(i + 3, 1, { state: "worn", jaw: j, yaw: -32, k: 190 }, `jaw ${j}`, BG.blue));
    s += img("crop-sheet-hood.jpg", 0, 2 * h, 296, 326); [0, .3, .6, 1].forEach((j, i) => f(i + 1, 2, { state: "worn", jaw: j, yaw: 0, k: 190 }, `jaw ${j}`, BG.blue)); [.6, 1].forEach((j, i) => f(i + 5, 2, { state: "worn", jaw: j, yaw: -80, k: 190 }, `jaw ${j}`, BG.blue));
    SK.mood("lamp"); s += cell(0, 3 * h, 700, 900, face({ x: 540, y: 880, k: 1180, yaw: 0 }), "shot 2, k 1180", BG.lamp, "0 200 1080 1389"); SK.mood("moon"); s += cell(700, 3 * h, 700, 900, face({ x: 540, y: 960, k: 1000, yaw: 0, state: "worn", eyes: 1 }), "shot 19, k 1000", BG.moon, "0 270 1080 1389");
    await sheet("faces", w * 7, 3 * h + 900, `<g>${s}</g>`, 1200); },
  async bodies() {
    let s = ""; const full = (i, r, g, n, mood) => { SK.mood(mood); s += cell(i * 432, r * 768, 432, 768, g(), n, BG[mood], "0 0 1080 1920"); }, bar = (y, c = "#5a3134") => `<path d="M0,${y}H1080V1920H0Z" fill="${c}"/>`, kid = `<path d="${"M480,780 L610,850 640,1010 700,1150 740,1500 760,1920 230,1920 270,1500 300,1150 340,1000 355,850Z"}" fill="#8a7ca0"/>`, W = (p, o) => selkieBody(p, { t: 1.1, mom, ...o }), H = (p, o) => skinHide(p, { t: 1.1, ...o });
    full(0, 0, () => { const h = H("hang"); return h.back + h.front; }, "hang (shot 1)", "lamp"); full(1, 0, () => { const h = H("hang", { top: [[380, 60], [700, 60]], face: { x: 555, y: 700, k: 430, yaw: 0, roll: 0 }, hind: 2 }); return h.back + h.front; }, "hang, front (shot 8)", "lamp");
    full(2, 0, () => { const h = H("pour", { u: .72, breath: .6 }); return h.back + kid + h.front; }, "pour u .72 (18a)", "moon"); full(3, 0, () => { const h = H("drag", { u: .4 }); return bar(1440, "#5e4a72") + h.back + h.front; }, "drag (18b)", "moon"); full(4, 0, () => { const h = H("flap", { drop: .8 }); return h.back + h.front; }, "flap (16)", "lamp");
    full(0, 1, () => { const b = W("bed", { jaw: 0, face: { eyes: 1 } }); return b.back + bar(1430, "#6c3a5c") + b.front; }, "bed, jaw 0 (24)", "blue"); full(1, 1, () => { const b = W("nose"); return b.front + bar(1450, "#5e4a72") + b.hands; }, "nose (20)", "moon"); full(2, 1, () => { const b = W("dart", { u: .5 }); return b.front; }, "dart u .5 (21)", "moon");
    full(3, 1, () => { const b = W("glide", { jaw: 1 }); return b.back + `<ellipse cx="580" cy="1010" rx="95" ry="190" fill="#8a7ca0"/><circle cx="590" cy="860" r="90" fill="#bdb4cc"/>` + b.front; }, "glide (26)", "blue"); full(4, 1, () => { const b = W("water", { jaw: 1, handL: [365, 850], waterY: 1300, x: 765, y: 780, k: 540 }); return b.back + `<circle cx="350" cy="1040" r="165" fill="#b8accb"/>` + b.front + `<path d="M0,1300H1080V1920H0Z" fill="#1b2866"/>`; }, "water (29)", "bay");
    [0, .35, .7, 1].forEach((u, i) => { SK.mood("blue"); const g = bigHand({ u, t: 1 }); s += cell(i * 540, 1536, 540, 500, g.back + `<path d="M-20,1190 L1100,600 1100,740 -20,1330Z" fill="#bdb4cc" stroke="#140f22" stroke-width="10"/>` + g.front, `bigHand u ${u}`, BG.blue, "60 480 1000 926"); });
    await sheet("bodies", 2160, 2036, s, 1200); },
  async keys() {
    let s = img("crop-I1-skin.jpg", 0, 0, 600, 800); SK.mood("lamp"); { const h = skinHide("hang", { t: .8 }); s += cell(600, 0, 600, 800, h.back + h.front, "BED frame 0", BG.lamp, "240 180 840 1120"); }
    s += `<svg x="1200" y="0" width="600" height="800" viewBox="60 60 502 700" preserveAspectRatio="xMidYMid slice"><image href="file://${REF}key-I7.jpg" width="562" height="1000"/></svg>`; SK.mood("blue"); { const b = selkieBody("bed", { t: 1, jaw: 1, mom }); s += cell(1800, 0, 600, 800, b.back + `<path d="M480,1300H1080V1920H480Z" fill="#6c3a5c"/>` + b.front, "bed, jaw 1", BG.blue, "115 60 965 1345"); }
    await sheet("keys", 2400, 800, s, 1200); },
  async motion() {
    let s = ""; const n = 12, w = 200, e = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, row = (y, h, name, mood, vb, f) => { for (let i = 0; i < n; i++) { SK.mood(mood); const T = i / 12; s += cell(i * w, y, w, h, f(T), i ? "" : name, BG[mood], vb); } };
    row(0, 230, "jaw opens in 10 f (25), 12 fps", "blue", "180 560 900 1040", (T) => { const f = (q) => e((q - .1) / .34), b = selkieBody("bed", { t: T, jaw: f(T), mom }); return b.back + b.front; });
    row(230, 230, "the same, three-quarter: opens, shuts (29)", "bay", "340 300 860 990", (T) => { const j = e((T - .05) / .3) * (1 - e((T - .5) / .4)); return face({ x: 765, y: 780, k: 540, yaw: -33, state: "worn", jaw: j, t: T, neck: 74 }); });
    row(460, 230, "eyes open in the holes, the sag goes (19)", "moon", "40 380 1000 1150", (T) => { const q = e((T - .15) / .4); return face({ x: 540, y: 960, k: 1000, yaw: 0, state: "worn", eyes: q, sag: 1 - e((T - .3) / .3), jaw: .35 * (1 - e((T - .2) / .3)), t: T, look: [Math.sin(T * 4) * .3, 0] }); });
    row(690, 260, "sinks into frame in 5 f (24)", "blue", "0 0 1080 1404", (T) => { const l = (q) => { const u = Math.min(1, Math.max(0, (q - .15) / .2)); return 1 - (1 - u) ** 3; }, b = selkieBody("bed", { t: T, lower: l, mom, face: { blink: T > .7 && T < .8 ? 1 : 0 } }); return b.back + b.front; });
    row(950, 330, "pour (18a), every 3rd frame", "moon", "80 0 920 1518", (T) => { const h = skinHide("pour", { u: T / .92, t: T * 1.4, breath: e((T - .7) / .2) }); return h.back + '<path d="M480,780 L610,850 640,1010 700,1150 740,1500 760,1920 230,1920 270,1500 300,1150 340,1000 355,850Z" fill="#8a7ca0"/>' + h.front; });
    row(1280, 230, "turns -45 .. 45 (8)", "lamp", "140 100 860 989", (T) => { const y = -45 + 98 * T, h = skinHide("hang", { t: T * 3, turn: y, top: [[430, 90], [690, 90]], face: { x: 555, y: 600, k: 430, yaw: y, roll: 0 } }); return h.back + h.front; });
    await sheet("motion", n * w, 1510, s, 1200); },
  async checks() {
    const { judge } = await import("../../../headcheck.mjs"), kb = (s) => (s.length / 1024).toFixed(0), f = (o) => { const q = skinFace({ x: 540, y: 900, t: 1, ...o }); return q.back + q.inner + q.front; };
    console.log("face KB  empty 0/38/80:", [0, 38, 80].map((y) => kb(f({ yaw: y }))).join(" "), "| worn, jaw 1:", [0, -32, -80].map((y) => kb(f({ yaw: y, state: "worn", jaw: 1 }))).join(" "), "| k 1180, 1000:", kb(f({ k: 1180 })), kb(f({ k: 1000, state: "worn", eyes: 1 })));
    const all = (o) => o.back + o.front + (o.hands ?? ""); for (const h of ["hang", "pour", "drag", "flap"]) console.log("hide", h, kb(all(skinHide(h, { t: 1, u: .8 })))); for (const b of ["bed", "nose", "dart", "glide", "water"]) console.log("body", b, kb(all(selkieBody(b, { t: 1, u: .5, jaw: 1 })))); console.log("bigHand", kb(all(bigHand({ u: 1 }))));
    // jumps: every 1 deg / every 2 % of the jaw, how far does an anchor or an outline box move
    let worst = 0, w = ""; const nums = (o) => { const q = skinFace({ x: 0, y: 0, k: 400, t: 1, ...o }); return ["crown", "chin", "mouth", "nose", "eyeL", "eyeR", "throat"].map((n) => [n, q.at[n]]).concat(q.at.hood && (o.jaw ?? 0) > .05 ? [["hood", [q.at.hood.x, q.at.hood.y]]] : []); };
    const run = (l, g, a, b, st) => { let p = nums(g(a)); for (let v = a + st; v <= b; v += st) { const c = nums(g(v)); c.forEach(([n, q]) => { const o = p.find((x) => x[0] === n); if (!o) return; const d = Math.hypot(q[0] - o[1][0], q[1] - o[1][1]); if (d > worst) { worst = d; w = `${l} ${v.toFixed(2)} ${n}`; } }); p = c; } }; for (const jaw of [0, .55, 1]) run("yaw at jaw " + jaw, (v) => ({ yaw: v, jaw, state: "worn" }), -90, 90, 1); for (const y of [0, -33, -80]) run("jaw at yaw " + y, (v) => ({ yaw: y, jaw: v, state: "worn" }), 0, 1, .02); console.log("largest step of an anchor at k 400:", worst.toFixed(1), "px,", w);
    const H = skinHide("hang", { t: .8 }); console.log("frame 0: nose", H.at.nose.map(Math.round), "chin", H.at.chin.map(Math.round), "mouth", H.at.mouth.map(Math.round), "| frame 24: nose", selkieBody("bed", { t: .8 }).at.nose.map(Math.round));
  },
  async try() { const [, , , js, W = 900, H = 900] = process.argv; await sheet("try", +W, +H, eval(js), 1100); },
};
// as a board for limbgate / headcheck: one second per hide kind and pose, moving
const KINDS = [["hang", (t) => skinHide("hang", { t })], ["pour", (t, u) => skinHide("pour", { t, u })], ["drag", (t, u) => skinHide("drag", { t, u })], ["flap", (t) => skinHide("flap", { t })], ["bed", (t, u) => selkieBody("bed", { t, jaw: u })], ["nose", (t) => selkieBody("nose", { t })], ["dart", (t, u) => selkieBody("dart", { t, u })], ["glide", (t) => selkieBody("glide", { t, jaw: 1 })], ["water", (t, u) => selkieBody("water", { t, jaw: 1 - u })], ["bigHand", (t, u) => bigHand({ t, u })]];
export const W = 1080, H = 1920, FPS = 30, DUR = KINDS.length, LINES = [], TIMELINE = KINDS.map(([id], i) => ({ id, at: i, shot: id, t0: i, t1: i + 1, start: i, end: i + 1 }));
export function draw(t) { SK.resetIds(); SK.mood("moon"); const i = Math.min(KINDS.length - 1, Math.floor(t)), q = KINDS[i][1](t, t - i); return q.back + q.front + (q.hands ?? ""); }
if (process.argv[1]?.endsWith("selkie-proof.mjs")) await S[which]();
