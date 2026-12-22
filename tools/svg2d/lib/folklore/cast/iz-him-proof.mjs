// Proof sheets of iz-hands, iz-him, iz-held (A3).   node iz-him-proof.mjs <hands|heads|held|poses|motion> <out.jpg> [filter]
import { createRequire } from "node:module";
import fs from "node:fs";
import * as IZ from "../../legend-iz-look.mjs";
import * as HA from "./iz-hands.mjs";
import * as HE from "./iz-held.mjs";
import * as HI from "./iz-him.mjs";
const require = createRequire(import.meta.url), { M } = IZ;
const [, , what = "hands", out = "/tmp/iz-A3/out.jpg", filter] = process.argv;
export async function shoot(svg, W, H, out, scale = 1) {
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}">${svg}</svg>`);
  await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out, Math.round(svg.length / 1024) + " KB");
}
const label = (x, y, s, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (x, y, w, h, bg, inner) => { const id = IZ.uid("cl"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${inner}</g>`; };
const SHEETS = {
  async heads() {
    IZ.resetIds(); let s = ""; const C = (x, y, w, h, l, o, m = "blue") => { IZ.mood(m); const q = HI.himHead({ x: x + w / 2 - (o.dx ?? 0), y: y + h / 2 + 8, light: { kind: m === "home" || m === "blue" ? "blue" : m === "day" ? "day" : "flame", from: m === "flame" || m === "hflame" ? [x + w, y + h] : null }, ...o, name: undefined }); s += cell(x, y, w - 3, h - 3, m === "day" ? M.rockLit : M.rock, q.back + q.front + label(x + 5, y + 17, l, 15)); };
    [0, 20, 38, 60, 80, 90, 115, 130, 160, 180, -30, -80].forEach((y, i) => C((i % 6) * 200, Math.floor(i / 6) * 220, 200, 220, `yaw ${y}`, { yaw: y, k: 165, t: 1.2, blink: 0, expr: "neutral", eyes: "blind" }));
    const X = [["bliss", 32], ["sink", 24], ["talkLove", 30], ["sniffed", 30], ["touched", 30], ["open", 40], ["stop", 40], ["listen", 15], ["smile", 8], ["frozen", 8], ["dread", -20], ["torn", -20], ["decide", -20], ["blow", 38, "flame"], ["wonder", 60, "flame"], ["awe", 30, "flame"], ["longing", 38, "flame"], ["recoil", 60, "flame"], ["run", 0], ["scared", 20], ["down", -50, "day", 22], ["shame", -40, "day", 14], ["push", -40, "day", 12], ["scream", -30, "valley"], ["old", 30, "home"], ["smileShut", 48, "hflame"], ["blissOld", 32, "home"], ["neutral", 80, "flame"]];
    X.forEach(([e, y, m = "blue", p = 0], i) => C((i % 5) * 240, 440 + Math.floor(i / 5) * 262, 240, 262, `${e} ${y}`, { yaw: y, k: 200, t: 1.2, blink: 0, expr: e, pitch: p, eyes: ["blue", "home"].includes(m) ? "blind" : "see", vine: !["day", "valley", "home", "hflame"].includes(m), comb: { teeth: ["home", "hflame"].includes(m) ? 1 : 9 }, age: ["home", "hflame"].includes(m) ? 1 : 0, look: m === "day" ? [-0.2, 0.8] : [0, 0] }, m));
    await shoot(s, 1200, 440 + 6 * 262, out, 0.78);
  },
  async poses() {
    IZ.resetIds(); let s = ""; const C = (x, y, w, h, l, p, st, m = "blue") => { IZ.mood(m); const q = HI.him(p, { t: 0.8, eyes: m === "blue" ? "blind" : "see", vine: m !== "day" && m !== "hflame", light: { kind: m === "blue" ? "blue" : m === "day" ? "day" : "flame", from: m === "flame" || m === "hflame" ? [x + w, y + h * 0.8] : null }, ...st, x: x + st.x, y: y + st.y, headAt: undefined }); s += cell(x, y, w - 3, h - 3, m === "day" ? M.rockLit : M.rock, q.back + q.front + q.hands + label(x + 5, y + 18, l, 15)); };
    const B = [["kiss", 110, 130, 150], ["sit", 110, 110, 125], ["neck", 110, 130, 150], ["lift", 110, 130, 150, { head: { yaw: 40 } }], ["feel", 130, 150, 150], ["fist", 130, 130, 150, { head: { yaw: -20 } }], ["glow", 110, 130, 150, {}, "flame"], ["blow", 110, 130, 150, {}, "flame"], ["lookDown", 150, 130, 150, { head: { yaw: -50 } }, "day"], ["shout", 130, 130, 150, { head: { yaw: -30 } }, "valley"], ["kneelHome", 90, 110, 125, { age: 1, comb: { teeth: 0 } }, "hflame"], ["breathe", 100, 110, 130, { age: 1, comb: { teeth: 0 } }, "hflame"]];
    B.forEach(([p, x, y, k, st = {}, m], i) => C((i % 6) * 250, Math.floor(i / 6) * 330, 250, 330, p, p, { x, y, k, ...st }, m));
    const F = [["stand", 130, 480, 92, { light: { kind: "flame", from: null } }, "flame"], ["squeeze", 130, 480, 92, { u: 0.5 }, "flame"], ["runFront", 130, 480, 92, { t: 0.15 }], ["runUp", 130, 480, 92, { t: 0.1 }], ["runUp", 130, 480, 92, { t: 0.1, hands: 1, caught: 0 }], ["runUp", 130, 480, 92, { t: 0.2, hands: 0.4, caught: 1 }], ["take", 100, 90, 92, {}, "flame"], ["lookDown", 150, 90, 92, { head: { yaw: -50 } }, "day"], ["kick", 90, 480, 92, { u: 0.6 }, "day"], ["push", 150, 460, 92, { u: 0.8, flip: false }, "day"], ["push", 130, 470, 92, { u: 0.2, flip: true }, "day"], ["stepBack", 130, 440, 230, { u: 0.45 }, "flame"]];
    F.forEach(([p, x, y, k, st = {}, m], i) => C((i % 6) * 250, 660 + Math.floor(i / 6) * 520, 250, 520, p, p, { x, y, k, ...st }, m));
    [0, 0.25, 0.4, 0.6, 1].forEach((u, i) => C(i * 300, 1700, 300, 240, `fall ${u}`, "fall", { x: 160, y: 220, k: 62, u }, "day"));
    await shoot(s, 1500, 1940, out, 0.8);
  },
  async motion() {
    IZ.resetIds(); let s = ""; const R = [["frozen eyes 8A", "bust", 10, (i) => ({ y: 120, k: 165, head: { yaw: 8, blink: 0, expr: { from: "smile", to: "frozen", u: [0, 0, 0.3, 0.7, 1, 1, 1, 1, 1, 1][i] }, look: [i < 6 ? 0 : i === 6 ? 0.5 : 0.75, 0] } }), 240, "blue"], ["runFront", "runFront", 10, (i) => ({ y: 270, k: 54, t: i / 12 }), 285, "blue"], ["runUp, caught from 6", "runUp", 10, (i) => ({ y: 270, k: 54, t: i / 12, hands: i < 4 ? i / 4 : 1, caught: Math.max(0, i - 6) / 2 }), 285, "blue"], ["stepBack", "stepBack", 10, (i) => ({ y: 200, k: 120, u: i / 9 }), 215, "flame"], ["push", "push", 10, (i) => ({ y: 265, k: 54, t: i / 12, u: i / 9 }), 280, "day"], ["fall", "fall", 10, (i) => ({ y: 150, k: 40, u: i / 9 }), 165, "day"], ["kick", "kick", 10, (i) => ({ y: 265, k: 54, u: i / 9 }), 280, "day"]]; let y = 0;
    for (const [l, p, n, f, h, m] of R) { IZ.mood(m); for (let i = 0; i < n; i++) { const q = HI.him(p, { x: i * 120 + (p === "fall" ? 66 : p === "bust" ? 60 : 58), t: i / 12, eyes: m === "blue" ? "blind" : "see", vine: m !== "day", light: { kind: m === "blue" ? "blue" : m === "day" ? "day" : "flame", from: m === "flame" ? [i * 120 + 120, y] : null }, ...f(i), y: y + f(i).y }); s += cell(i * 120, y, 118, h - 3, m === "day" ? M.rockLit : M.rock, q.back + q.front + q.hands + (i ? "" : label(4, y + 14, l, 12))); } y += h; }
    await shoot(s, 1200, y, out, 0.9);
  },
  async big() {   // [[pose, x, y, k, mood, st, w, h]..] side by side, 640 x 900 each
    IZ.resetIds(); let s = "", X = 0; for (const [p, x, y, k, m, st = {}, W = 640, H = 900] of JSON.parse(filter)) { IZ.mood(m); const q = HI.him(p, { t: 0.8, eyes: ["blue", "home"].includes(m) ? "blind" : "see", vine: ["blue", "flame"].includes(m), light: { kind: m === "day" ? "day" : m === "blue" || m === "home" || m === "valley" ? "blue" : "flame", from: m === "flame" || m === "hflame" ? [X + W, H * 0.8] : null }, ...st, head: { blink: 0, ...st.head }, x: X + x, y, k }); let her = ""; if (p === "kiss") her = HA.hand("cradle", { x: q.at.mouth[0] + 0.62 * k, y: q.at.mouth[1] + 0.3 * k, ang: 28, side: -1, k: k * 1.1, size: "man", fdir: 208, stub: 1.9, skin: { f: M.hskin, s: M.hskinS, l: M.hskinL } }).svg; s += cell(X, 0, W - 3, H, m === "day" ? M.rockLit : M.rock, q.back + q.front + her + q.hands); X += W; }
    const H = Math.max(...JSON.parse(filter).map((q) => q[7] ?? 900)); await shoot(s, X, H, out, Math.min(1, 1190 / X));
  },
  async six() {   // six big heads: [expr, yaw, mood, pitch, eyes]
    IZ.resetIds(); let s = ""; JSON.parse(filter).forEach(([e, y, m, p, ey, x], i) => { IZ.mood(m); const X = (i % 3) * 460, Y = Math.floor(i / 3) * 460, q = HI.himHead({ x: X + 230, y: Y + 225, k: 370, yaw: y, expr: e, pitch: p, eyes: ey, blink: 0, t: 0.6, light: { kind: m === "blue" || m === "home" ? "blue" : m === "day" ? "day" : "flame", from: m === "flame" ? [X + 430, Y + 420] : null }, ...x }); s += cell(X, Y, 456, 456, m === "day" ? M.rockLit : M.rock, q.back + q.front + label(X + 8, Y + 22, `${e} ${y}`)); });
    await shoot(s, 1380, 920, out, 0.85);
  },
  async face() {
    IZ.resetIds(); IZ.mood("blue"); const f = JSON.parse(filter ?? "{}"), q = HI.himHead({ x: 500, y: 560, k: 900, yaw: 32, expr: "bliss", eyes: "blind", blink: 0, t: 0, ...f }); await shoot(`<rect width="1000" height="1100" fill="${M.rock}"/>` + q.back + q.front, 1000, 1100, out, 0.8);
  },
  async held() {
    IZ.resetIds(); IZ.mood("blue"); let s = ""; const C = (x, y, w, h, l, f, m = "blue") => { IZ.mood(m); s += cell(x, y, w - 4, h - 4, M.rock, f(x, y) + label(x + 6, y + 19, l)); };
    [[9, 0], [9, 0.7], [8, 0], [1, 0], [0, 0]].forEach(([n, u], i) => C(i * 240, 0, 240, 200, `comb ${n}${u ? " snap .7" : ""}`, (x, y) => HE.comb({ x: x + 118, y: y + 55, size: 180, teeth: n, snap: u }).svg));
    [[1, 0], [1, 0.35], [1, 0.7], [0.8, 1], [0.5, 1], [0.2, 1]].forEach(([len, glow], i) => C(i * 130, 200, 130, 250, `len ${len} glow ${glow}`, (x, y) => { const q = HE.tooth({ x: x + 62, y: y + 225, size: 130, len, glow }); return q.svg + (glow >= 1 ? HE.toothFlame({ x: q.at.tip[0], y: q.at.tip[1] + 6, size: 95, t: i * 0.4 }).svg : ""); }, i < 3 ? "blue" : "flame"));
    [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.6]].forEach(([b, d], i) => C(780 + i * 105, 200, 105, 250, `br ${b} dy ${d}`, (x, y) => HE.toothFlame({ x: x + 52, y: y + 200, size: 120, t: 1 + i * 0.3, breath: b, dying: d }).svg, "flame"));
    [[0, 0], [1, 0.4], [1, 0.7]].forEach(([c, t], i) => C(i * 400, 450, 400, 400, `rice crawl ${c} t ${t}`, (x, y) => HE.riceBall({ x: x + 195, y: y + 210, r: 165, crawl: c, t }).svg + (i ? HE.riceFall({ x: x + 60, y: y + 190, r: 165, u: 0.35, n: i * 2 - 1 }).svg : "")));
    [0, 0.35, 0.65, 1].forEach((g, i) => C(i * 300, 850, 300, 330, `vine grapes ${g}`, (x, y) => HE.vine({ from: [x + 30, y + 70], to: [x + 265, y + 60], k: 300, sag: 0.12, grapes: g, t: i }).svg));
    C(0, 1180, 1200, 170, "burntRow", (x, y) => HE.burntRow({ from: [40, y + 75], to: [1140, y + 150], n: 24, size0: 32, size1: 100 }).svg, "hflame");
    await shoot(s, 1200, 1350, out, 0.88);
  },
  async hands() {
    IZ.resetIds(); IZ.mood("blue"); let s = ""; const N = Object.keys(HA.HANDS), cw = 240, ch = 215;
    N.forEach((p, i) => { const x = (i % 5) * cw, y = Math.floor(i / 5) * ch, w = i % 2 ? "woman" : "man"; s += cell(x, y, cw - 3, ch - 3, M.rock, HA.hand(p, { x: x + 80, y: y + 125, k: 215, size: w, cord: true, ang: p === "hang" ? 60 : 0, stub: 0.9 }).svg + label(x + 6, y + 18, p)); });
    const y0 = Math.ceil(N.length / 5) * ch; IZ.mood("flame");
    const L = [["pinch", { from: [120, 90], to: [270, 230], bend: 1, k: 190 }], ["offer", { from: [90, 90], to: [330, 130], bend: 1, k: 190 }], ["reach", { from: [110, 90], to: [300, 60], bend: 1, k: 190, sleeve: "robe", size: "woman" }], ["hang", { from: [150, 60], to: [175, 330], bend: -1, k: 180 }], ["fist", { from: [100, 100], to: [190, 70], bend: 1, k: 190 }], ["push", { from: [80, 180], to: [280, 150], bend: 1, k: 190 }]];
    L.forEach(([p, o], i) => { const x = (i % 3) * 400, y = y0 + Math.floor(i / 3) * 390, q = ([a, b]) => [a + x, b + y]; s += cell(x, y, 397, 387, M.rock, HA.limb(p, { ...o, from: q(o.from), to: q(o.to), cord: true }).svg + label(x + 6, y + 18, `limb ${p} ${o.sleeve ?? "tunic"}`)); });
    await shoot(s, 1200, y0 + 780, out, 0.73);
  },
};
if (process.argv[1].endsWith("iz-him-proof.mjs")) await SHEETS[what]();
