// Proof sheets of Izanami and the lightnings (A2). node iz-izanami-proof.mjs <heads|poses|snakes|motion|gate|x "<js>"> [out.jpg] [width]
import { createRequire } from "node:module"; import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import * as IZ from "../../legend-iz-look.mjs"; import { izHead, izanami, EXPR } from "./iz-izanami.mjs"; import { snake, eight, snakePath } from "./iz-snake.mjs";
const TMP = "/tmp/iz-A2", REF = "/home/user/viral-engine/storyboards/series/legend/izanami/design/ref/"; mkdirSync(TMP, { recursive: true });
const { M, E } = IZ, F = { kind: "flame", from: [300, 1480], a: 1 };
const all = (f) => f.back + f.front + (f.hands ?? "");
const BG = { flame: "#3a2f6a", blue: "#26387c", day: "#7d6f86" };
// a cell: { w, h, vb: [x, y, w, h], mood, draw(), cap }
export function sheet(cells, cols, cw, ch) {
  let s = "", kb = []; const rows = Math.ceil(cells.length / cols);
  cells.forEach((c, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; IZ.mood(c.mood ?? "flame"); const vb = c.vb ?? [0, 0, 1080, 1920], g = c.img ? `<image href="data:image/jpeg;base64,${readFileSync(REF + c.img).toString("base64")}" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" preserveAspectRatio="xMidYMid meet"/>` : (() => { const q = c.draw(); kb.push(`${c.cap ?? i}:${Math.round(q.length / 1024)}`); if (/NaN|undefined/.test(q)) console.log("BAD", c.cap); return q; })();
    s += `<svg x="${x}" y="${y}" width="${cw}" height="${ch}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice" overflow="hidden"><rect x="${vb[0] - 500}" y="${vb[1] - 500}" width="${vb[2] + 1000}" height="${vb[3] + 1000}" fill="${c.bg ?? BG[c.mood ?? "flame"]}"/>${g}</svg><text x="${x + 6}" y="${y + ch - 6}" font-family="sans-serif" font-size="13" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${c.cap ?? ""}</text>`; });
  console.log("KB", kb.join(" ")); return `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cw}" height="${rows * ch}">${s}</svg>`;
}
export async function shot(svg, out) { const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/), p = await b.newPage({ viewport: { width: +w, height: +h } }); await p.setContent(`<body style="margin:0;background:#111">${svg}</body>`); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out); }
const hd = (o) => () => { const h = izHead({ x: 540, y: 600, k: 620, t: 1.1, seed: 1, blink: 0, light: F, ...o }); return h.back + h.front; };
const VH = [60, 200, 960, 960], S = {
  heads: () => sheet([
    { cap: "key", img: "crop-I4-face.jpg", vb: [0, 0, 900, 980] }, { cap: "17 broken, yaw 0", vb: VH, draw: hd({ expr: "smile", snake: { wake: 1, out: 1 } }) }, { cap: "asleep, calm", vb: VH, draw: hd({ expr: "calm" }) }, { cap: "16 dark half, yaw 22, plead, tear", vb: VH, draw: hd({ dark: "half", yaw: 22, expr: "plead", tear: .5 }) }, { cap: "whole", vb: VH, draw: hd({ broken: 0, expr: "calm" }) },
    ...["smile", "joy", "fallen", "hurt", "noble"].map((e) => ({ cap: e, vb: VH, draw: hd({ expr: e, yaw: 6 }) })),
    ...["tender", "ask", "left", "cold", "plead"].map((e) => ({ cap: e + " day", mood: "day", vb: VH, draw: hd({ dark: "half", yaw: 20, expr: e, light: { kind: "day" } }) })),
    ...[[-45, "smile"], [-22, "smile"], [40, "smile"], [140, "joy"], [180, "joy"]].map(([a, e]) => ({ cap: "yaw " + a, vb: VH, draw: hd({ yaw: a, expr: e, tear: a === 140 ? .4 : 0 }) })),
  ], 5, 240, 240),
  poses: () => sheet([
    { cap: "key-I4", img: "key-I4.jpg" }, { cap: "17 bust", draw: () => all(izanami("bust", { x: 560, y: 880, k: 780, t: 1, light: F, head: { expr: "smile", blink: 0, snake: { wake: 1, out: 1 } } })) }, { cap: "as the key", draw: () => all(izanami("bust", { x: 540, y: 620, k: 440, t: 1, light: F, head: { expr: "hurt", blink: 0, snake: { wake: 1, out: 1 } }, armR: { to: [350, 1110], hand: "cover", ang: -75 } })) },
    { cap: "19 tall", draw: () => all(izanami("tall", { x: 560, y: 1690, k: 172, t: 1, light: F, stand: 1, snakes: 1, look: [240, 1560], head: { blink: 0, look: [-.4, .7] } })) }, { cap: "tall stand 0", draw: () => all(izanami("tall", { x: 560, y: 1690, k: 172, t: 1, light: F, stand: 0, head: { blink: 0 } })) }, { cap: "17 yaw 0 fallen", draw: () => all(izanami("bust", { x: 560, y: 880, k: 640, t: 1, light: F, head: { expr: "fallen", blink: 0, yaw: 6 } })) },
    { cap: "13 kneel", draw: () => all(izanami("kneelBack", { x: 540, y: 1500, k: 170, t: 1, laugh: 1 })) }, { cap: "rise .5", draw: () => all(izanami("kneelBack", { x: 540, y: 1500, k: 170, t: 1, rise: .5 })) }, { cap: "rise 1", draw: () => all(izanami("kneelBack", { x: 540, y: 1500, k: 170, t: 1, rise: 1 })) },
    { cap: "14A", draw: () => all(izanami("turnedAway", { x: 800, y: 640, k: 330, t: 1, armR: { to: [585, 1150], hand: "clasp" }, head: { expr: "smile" } })) }, { cap: "14B", draw: () => all(izanami("turnedAway", { whole: true, x: 620, y: 1500, k: 130, t: 1 })) }, { cap: "16 sink 0", draw: () => all(izanami("sleeve", { x: 560, y: 860, k: 620, t: 1, sink: 0, light: { kind: "flame", from: [860, 1330] }, head: { blink: 0, tear: .3 } })) },
    { cap: "16 sink .6", draw: () => all(izanami("sleeve", { x: 560, y: 860, k: 620, t: 1, sink: .6, light: { kind: "flame", from: [860, 1330] }, head: { blink: 0, tear: .6 } })) }, { cap: "24 walk", mood: "blue", draw: () => all(izanami("walk", { x: 540, y: 1500, k: 150, t: 1, phase: .4, snakes: 1 })) }, { cap: "24 walk home", mood: "blue", draw: () => all(izanami("walk", { x: 540, y: 1500, k: 150, t: 1, phase: 1.5, snakes: .4 })) },
    { cap: "26 inGap", mood: "day", draw: () => all(izanami("inGap", { x: 350, y: 830, k: 440, t: 1, light: { kind: "day" }, head: { yaw: 20, blink: 0 } })) }, { cap: "27 reachOut", mood: "day", draw: () => all(izanami("reachOut", { x: 215, y: 700, k: 380, t: 1, out: 1, light: { kind: "day" }, armR: { to: [470, 1150], hand: "offer" }, head: { yaw: 25, blink: 0 } })) }, { cap: "29 slit", mood: "day", draw: () => all(izanami("slit", { x: 400, y: 860, k: 900, t: 1, width: 150, head: { blink: 0 } })) },
  ], 6, 200, 356),
  snakes: () => { const c = (cap, draw) => ({ cap, vb: [140, 140, 800, 800], mood: "blue", bg: "#1b2350", draw }), sn = (o) => () => { const s = snake({ w: 54, t: 1, seed: 2, ...o }); return s.back + s.front; }, rk = "M100,820H700V980H100Z"; return sheet([
    c("asleep", sn({ coil: [540, 560, 280], wake: 0 })), c("wake .5", sn({ coil: [540, 560, 280], wake: .5 })), c("awake", sn({ coil: [540, 560, 280], wake: 1 })), c("rise .4", sn({ path: snakePath.rise([300, 900], [700, 260]), out: .4, w: 70 })), c("rise 1, looks at me", sn({ path: snakePath.rise([300, 900], [700, 260]), out: 1, w: 70, look: [900, 800] })),
    ...[.45, .9].map((u) => c("crawl " + u, sn({ path: [[120, 700], [350, 560], [560, 660], [760, 500], [960, 560]], len: 420, out: u }))), ...[0, .5, 1].map((u) => c("stopAt " + u, () => `<path d="${rk}" fill="#2f4390"/>` + sn({ path: snakePath.rear([100, 800], [690, 800], { h: 330, u }), out: 1, look: u ? [900, 500] : null })())),
    ...[.3, .7, .9].map((u) => c("home " + u, sn({ path: [[200, 880], [420, 700], [560, 520], [700, 330]], len: 420, into: true, out: u }))), c("k 130 size", sn({ path: [[300, 700], [450, 560], [650, 480]], w: 20, len: 330 })), c("eight", () => { const e = eight({ paths: Array.from({ length: 8 }, (_, i) => snakePath.rise([540, 900], [200 + 95 * i, 260 + 60 * (i % 3)], { seed: i, bow: .2 })), w: 30, t: 1, look: [540, 1500] }); return e.back + e.front; }),
  ], 5, 240, 240); },
  motion: () => { const R = (n, f) => Array.from({ length: 10 }, (_, i) => f(i / (n - 1), i / 12)), V2 = [60, 200, 960, 960]; return sheet([
    ...R(10, (u, t) => ({ cap: "smile -> fallen " + u.toFixed(1), vb: V2, draw: hd({ t, expr: { from: "smile", to: "fallen", u } }) })), ...R(10, (u, t) => ({ cap: "tear " + u.toFixed(1), vb: V2, draw: hd({ t, dark: "half", yaw: 22, expr: "plead", tear: u }) })),
    ...R(10, (u, t) => ({ cap: "wake, out " + u.toFixed(1), vb: V2, draw: hd({ t, expr: "smile", snake: { wake: IZ.clamp(u * 3), out: IZ.clamp(u * 1.5 - .5) } }) })), ...R(10, (u, t) => ({ cap: "stand " + u.toFixed(1), vb: [0, 200, 1080, 1620], draw: () => all(izanami("tall", { x: 540, y: 1690, k: 172, t, stand: u, snakes: IZ.clamp(u * 1.4 - .4), look: [240, 1560] })) })),
    ...R(10, (u, t) => ({ cap: "out " + u.toFixed(1), mood: "day", vb: [0, 200, 900, 1350], draw: () => all(izanami("reachOut", { x: 215, y: 700, k: 380, t, out: u, armR: { to: [470, 1150], hand: "offer" } })) })), ...R(10, (u, t) => ({ cap: "walk " + (u * 2).toFixed(1), mood: "blue", vb: [0, 500, 1080, 1620], draw: () => all(izanami("walk", { x: 540, y: 1500, k: 130, t: t * 3, phase: u * 2, snakes: 1 - u })) })),
  ], 10, 120, 170); },
};
const [, me, name, out, arg] = process.argv;
if (me?.endsWith("iz-izanami-proof.mjs") && name) {
  if (name === "x") { const cells = new Function("izHead", "izanami", "snake", "snakePath", "all", "hd", "F", "IZ", "VH", `return ${arg}`)(izHead, izanami, snake, snakePath, all, hd, F, IZ, VH); await shot(sheet(cells.c, cells.n, cells.w, cells.h), out); }
  else if (name === "gate") { globalThis.__ARMLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = []; for (const n of ["heads", "poses"]) S[n](); console.log(__ARMLOG.length, __HANDLOG.length, __HEADLOG.length); }
  else await shot(S[name](), out ?? `${TMP}/${name}.jpg`);
}
