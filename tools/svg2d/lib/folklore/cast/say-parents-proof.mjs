// Proof sheets of the hands, the father and the mother (A2).   node tools/svg2d/lib/folklore/cast/say-parents-proof.mjs hands [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as HIM from "./say-him.mjs";
import * as WF from "./say-wife.mjs";
import { hand, handAt, arm, attach, HANDS } from "./say-hands.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
export const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const which = process.argv[2] ?? "hands", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/sayona/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#4a4a6e"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sh-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, H, Math.round(svg.length / 1024) + " KB");
}
// the five moves, t 0..1 s, z = scale (1 = a 230 x 250 cell)
const ROWS = (z) => {
    const { himHead, himBody, REST_ARMS } = HIM, { wifeHead, wifeBody, WIFE_REST_ARMS } = WF;
    const e = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); }, mix = (a, c, u) => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u];
    const draw = (B, h) => h.back + B.back + B.front + h.front + B.hands, hd = (B, o, f = himHead) => f({ k: o.k, ...o, x: B.at.headAt.x, y: B.at.headAt.y, neckBase: B.at.neck, roll: (o.roll ?? 0) + B.at.headAt.roll });
    return [
      ["lie", (t) => { const k = 130 * z, u = e((t - .15) / .4), B = himBody("front", { x: 115 * z, y: 95 * z, k, t, lean: .3 * e((t - .3) / .4) }); return draw(B, hd(B, { k, t, yaw: 26 - 58 * u, roll: -5 * u, look: [.7 - 1.5 * e(t / .18), 0], expr: { from: "charm", to: "lie", u }, blink: Math.max(0, 1 - Math.abs(t - .25) / .09) })); }],
      ["wipe", (t) => { const k = 130 * z, st = { x: 130 * z, y: 120 * z, k, t, lean: -.6 * e(t / .3) }, r = REST_ARMS("front", st).armL, u = e((t - .1) / .3), a = Math.max(0, t - .35) * 9, p = mix(r.to, [(55 + 26 * Math.sin(a)) * z, (44 + 18 * Math.cos(a)) * z], u); const B = himBody("front", { ...st, armL: { to: p, pose: "wheel", poseTo: "fist", u, aim: -28 - 50 * u } }); return draw(B, hd(B, { k, t, yaw: -28, expr: "sweat", look: [-.7, -.4] })); }],
      ["mirror", (t) => { const k = 120 * z, st = { x: 70 * z, y: 120 * z, k, t, lean: .25 * e((t - .1) / .4) }, r = REST_ARMS("drive", st).armR, u = e((t - .1) / .45), p = mix(r.to, [190 * z, 28 * z], u); p[0] += 12 * z * Math.sin(Math.PI * u); const v = e((t - .1) / .25); const B = himBody("drive", { ...st, armL: {}, armR: { to: p, pose: "wheel", poseTo: "grip", u: v, aim: -78 + 22 * u } }); return draw(B, hd(B, { k, t, yaw: 82 - 22 * u, expr: "lie", look: [.6, -.6 * u] })); }],
      ["reach", (t) => { const k = 120 * z, st = { x: 150 * z, y: 85 * z, k, t, lean: .3 * e((t - .15) / .5) }, r = REST_ARMS("front", st).armL, u = e((t - .1) / .55), p = mix(r.to, [30 * z, 150 * z], u); p[1] -= 10 * z * Math.sin(Math.PI * u); const B = himBody("front", { ...st, armL: { to: p, pose: "wheel", poseTo: "cup", u, aim: -28 - 92 * u } }); return draw(B, hd(B, { k, t, yaw: 10 - 45 * e((t - .05) / .35), roll: -6 * u, pitch: 10 * u, expr: { from: "plead", to: "love", u }, look: [-.8, .5] })); }],
      ["hug", (t) => { const k = 78 * z, st = { x: 140 * z, y: 60 * z, k, t, lean: -.9 * e(t / .5) }, r = WIFE_REST_ARMS("hug", st), u = e((t - .05) / .5); const B = wifeBody("hug", { ...st, armR: { ...r.armR, to: mix([r.armR.to[0] + 50 * z, r.armR.to[1] + 10 * z], r.armR.to, u) }, armL: { ...r.armL, to: mix([r.armL.to[0] + 25 * z, r.armL.to[1] + 50 * z], r.armL.to, u) } }), g = B.at.girl; const h = hd(B, { k, t, yaw: -25, pitch: 12 * u, sway: .8 * (e((t - .1) / .4) - e((t - .35) / .5)), expr: { from: "worried", to: "joy", u: e((t - .2) / .3) } }, wifeHead); return h.back + B.front + h.front + `<ellipse cx="${g.x}" cy="${g.y}" rx="${30 * z}" ry="${34 * z}" fill="#241a2c"/>` + B.hands; }],
    ];
};
// the same moves + every still pose as a board for limbgate / headcheck / armcheck: node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/say-parents-proof.mjs
const STILLS = [["drive", 82], ["cower", 70], ["front", 18], ["hold", -20], ["stand", 120], ["back", 108], ["sit34", -15]].map(([p, yaw]) => [p, (t) => HIM.himSit(p, { x: 480, y: p === "stand" ? 500 : 620, k: p === "stand" ? 330 : 400, t, lean: .5 * Math.sin(t * 3) }, { yaw: yaw + 8 * Math.sin(t * 3), expr: "plead", talk: .5 }).svg])
  .concat([["hug", -25], ["sitRing", -20], ["photo", -18]].map(([p, yaw]) => ["w-" + p, (t) => WF.wifeSit(p, { x: 560, y: 560, k: 330, t, lean: .4 * Math.sin(t * 3) }, { yaw, expr: "asking" }).svg]));
const ALL = [...ROWS(3), ...STILLS];
export const TIMELINE = ALL.map(([id], i) => ({ id, at: i, start: i, dur: 1, end: i + 1 })), DUR = ALL.length;
export function draw(t) { const i = Math.min(ALL.length - 1, Math.floor(t + 1e-6)); SY.resetIds(); SY.mood("amber"); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><rect width="1080" height="1920" fill="#5a5a80"/>${ALL[i][1](t - i)}</svg>`; }
const S = {
  async hands() {
    let b = ""; const sz = [["man", 300], ["woman", 280], ["child", 230], ["bone", 280]];
    HANDS.forEach((p, i) => { const cx = (i % 7) * 230, cy = Math.floor(i / 7) * 230; b += lab(p, cx + 12, cy + 26); b += hand(p, { x: cx + 40, y: cy + 150, k: 210, size: "man", aim: 0 }).svg; });
    HANDS.forEach((p, i) => { sz.slice(1).forEach(([z], j) => { b += hand(p, { x: 20 + i * 108, y: 520 + j * 80, k: 110, size: z, aim: 0 }).svg; }); });
    // blends
    [["relax", "fist"], ["open", "fist"], ["wheel", "point"], ["fist", "pinch"], ["cup", "hold"]].forEach(([a, c], r) => { for (let i = 0; i < 6; i++) b += hand(a, { to: c, u: i / 5, x: 20 + (r % 2) * 800 + i * 125, y: 790 + Math.floor(r / 2) * 105, k: 140, aim: 0 }).svg; });
    // arms
    const A = (x, y, sl, to, bend, pose, k, h = {}, e = {}) => attach(pose, { from: [x, y], to: [x + to[0], y + to[1]], bend, k, sleeve: sl, ...e }, h).svg;
    b += A(90, 1150, "shirt", [120, 300], -1, "relax", 190) + A(290, 1150, "shirt", [230, 60], 1, "open", 190) + A(560, 1300, "shirt", [120, -150], 1, "stop", 190, {}, { far: true }) + A(760, 1130, "pyjama", [160, 130], 1, "push", 190) + A(960, 1130, "cardigan", [170, 90], 1, "cup", 190, { aim: -10 }) + A(1200, 1130, "dress", [150, 170], 1, "fist", 190) + A(1430, 1140, null, [80, 220], 1, "relax", 190);
    await sheet("say-hands", 1610, 1500, b);
  },
  async zoom() {
    const { himHead, himSit } = HIM, { wifeSit } = WF; let b = "";
    const at = (x, y, w, h, i, body) => `<clipPath id="z${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#z${i})"><g transform="translate(${x} ${y})">${body}</g></g>`;
    b += at(0, 0, 600, 600, 1, himSit("cower", { x: 240, y: 260, k: 420 }, { yaw: 72, pitch: -14, expr: "fear", look: [.6, -.8], rim: { side: 1 } }).svg);
    b += at(600, 0, 600, 600, 2, himSit("front", { x: 330, y: 170, k: 330, ring: true }, { yaw: -20, expr: "plead" }).svg);
    b += at(0, 600, 600, 600, 3, wifeSit("sitRing", { x: 330, y: 180, k: 300 }, { yaw: -20, expr: "asking" }).svg);
    b += at(600, 600, 600, 600, 4, wifeSit("hug", { x: 380, y: 160, k: 230 }, { yaw: -25, expr: "relief", pitch: 8 }).svg);
    await sheet("zoom", 1200, 1200, b, 1200); },
  async wifehead() {
    const { wifeHead, WIFE_EXPR } = WF; let b = "", H = (o) => { const h = wifeHead({ t: 1.3, ...o }), [x, y] = h.at.neckTop, k = o.k; return h.back + `<path d="M${x - .1 * k},${y - .1 * k} L${x - .11 * k},${y + .3 * k} H${x + .11 * k} L${x + .1 * k},${y - .1 * k}Z" fill="${SY.M.skin}" stroke="${SY.E.ink}" stroke-width="${.02 * k}"/>` + h.front; };
    Object.keys(WIFE_EXPR).forEach((e, i) => { b += lab(e, 20 + (i % 4) * 300, 30 + Math.floor(i / 4) * 390) + H({ x: 150 + (i % 4) * 300, y: 200 + Math.floor(i / 4) * 390, k: 260, yaw: [18, -25, 30, 0][i % 4], expr: e }); });
    [0, 10, 18, 30, 45, 60, 82, 120, 180].forEach((y, i) => { b += H({ x: 70 + i * 132, y: 880, k: 130, yaw: y, expr: "calm" }); });
    await sheet("wifehead", 1200, 980, b);
  },
  async bodies() {
    const { himSit } = HIM, C = 560, Rr = 820; let b = "";
    const cell = (i, body, cap) => { const x = (i % 5) * C, y = Math.floor(i / 5) * Rr, id = "cl" + i; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${C - 8}" height="${Rr - 8}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${C}" height="${Rr}" fill="#5a5a80"/><g transform="translate(${x} ${y})">${body}</g></g>` + lab(cap, x + 14, y + 34, 28); };
    const key = (f, X, Y, w) => { const z = C / w; return `<svg x="0" y="0" width="${C}" height="${Rr}" viewBox="${X} ${Y} ${w} ${w * Rr / C}"><image href="file://${REF}${f}" width="619" height="1100"/></svg>`; };
    const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${SY.E.ink}" stroke-width="32"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#a9a3bd" stroke-width="20"/>`;
    let z = C / 300; b += cell(0, key("key-I1.jpg", 0, 330, 300), "key I1") ;
    { const k = 273 * z, x = 49 * z, y = (492 - 330) * z; b += cell(1, wheel(170 * z, 420 * z, 100 * z) + himSit("drive", { x, y, k }, { yaw: 82, expr: "charm", look: [.8, 0] }).svg, "drive"); }
    z = C / 290; b += cell(2, key("key-I5.jpg", 0, 460, 290), "key I5"); { const k = 285 * z, x = 38 * z, y = (668 - 460) * z; b += cell(3, himSit("cower", { x: x + .13 * k, y: y + .1 * k, k }, { yaw: 74, pitch: -16, expr: "fear", look: [.6, -.8], rim: { side: 1 } }).svg, "cower"); }
    b += cell(4, himSit("cower", { x: 230, y: 270, k: 330, armR: { to: [400, 520], pose: "fist", aim: -80 } }, { yaw: 60, expr: "fear", look: [.6, .1] }).svg, "cower, arm by target");
    z = C / 300; b += cell(5, key("key-I4.jpg", 325, 260, 294), "key I4"); { z = C / 294; const k = 186 * z, x = (541 - 325) * z, y = (376 - 260) * z, B = HIM.himBody("front", { x, y, k, ring: true }), h = HIM.himHead({ k, x: B.at.headAt.x, y: B.at.headAt.y, yaw: 18, roll: -9, expr: "sweat", look: [-.8, .1], t: 1.3 }); b += cell(6, B.back + B.front + h.front + wheel((550 - 325) * z, (690 - 260) * z, 108 * z) + B.hands, "front"); }
    { const k = 250, B = HIM.himBody("front", { x: 280, y: 250, k, lean: -.8, armL: { to: [80, 130], pose: "fist" } }), h = HIM.himHead({ k, x: B.at.headAt.x, y: B.at.headAt.y, roll: B.at.headAt.roll, yaw: -30, expr: "lie" }); b += cell(7, wheel(290, 640, 130) + B.front + h.front + B.hands, "front, lean, wipe"); }
    { const k = 250, B = HIM.himBody("hold", { x: 270, y: 230, k }), h = HIM.himHead({ k, x: B.at.headAt.x, y: B.at.headAt.y, roll: B.at.headAt.roll, yaw: -20, pitch: 14, expr: "love", look: [0, .8] }), g = B.at.girl; b += cell(8, B.front + h.front + `<ellipse cx="${g.x}" cy="${g.y}" rx="${.45 * g.k}" ry="${.5 * g.k}" fill="#241a2c"/><rect x="${g.x - .4 * g.k}" y="${g.y + .4 * g.k}" width="${.8 * g.k}" height="500" fill="#e6a838"/>` + B.hands, "hold (girl = grey box)"); }
    b += cell(9, himSit("sit34", { x: 280, y: 270, k: 300 }, { yaw: -15, expr: "blank" }).svg, "sit34");
    b += cell(10, key("key-I9.jpg", 0, 0, 250).replace(/viewBox="[^"]*"/, `viewBox="-250 0 700 1025"`), "key I9"); { const zz = C / 700, k = 315 * zz, x = (-43 + 250) * zz, y = 172 * zz; b += cell(11, himSit("back", { x, y, k }, { yaw: 108, expr: "calm" }).svg, "back"); }
    b += cell(12, himSit("stand", { x: 240, y: 150, k: 190 }, { yaw: 120, expr: "shame" }).svg, "stand") + cell(13, himSit("stand", { x: 320, y: 150, k: 190, side: -1 }, { yaw: -120 }).svg, "stand, side -1") + cell(14, himSit("drive", { x: 160, y: 330, k: 300, armR: { to: [420, 90], pose: "grip", aim: -60 } }, { yaw: 60, expr: "lie" }).svg, "drive, hand to the mirror");
    await sheet("say-him-bodies", C * 5, Rr * 3, b, 1200);
  },
  async wife() {
    const { wifeSit, wifeBody, wifeHead } = WF; let b = "", C = 560, Rr = 780; const cell = (i, body, cap) => { const x = (i % 4) * C, id = "cl" + i; return `<clipPath id="${id}"><rect x="${x}" y="0" width="${C - 8}" height="${Rr}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="0" width="${C}" height="${Rr}" fill="#5a5a80"/><g transform="translate(${x} 0)">${body}</g></g>` + lab(cap, x + 14, 34, 28); };
    const girlBox = (g) => `<ellipse cx="${g.x}" cy="${g.y}" rx="${.45 * g.k}" ry="${.5 * g.k}" fill="#241a2c"/><path d="M${g.x - .3 * g.k} ${g.y + .4 * g.k}h${.6 * g.k}l60 600h-${.6 * g.k + 120}z" fill="#e6a838"/>`;
    { const k = 180, B = wifeBody("hug", { x: 330, y: 170, k }), h = wifeHead({ k, x: B.at.headAt.x, y: B.at.headAt.y, roll: B.at.headAt.roll, yaw: -25, pitch: 10, expr: "joy" }); b += cell(0, h.back + B.back + B.front + h.front + girlBox(B.at.girl) + B.hands, "hug (girl = grey box)"); }
    b += cell(1, wifeSit("sitRing", { x: 290, y: 280, k: 300 }, { yaw: -20, expr: "asking", look: [-.4, 0] }).svg, "sitRing") + cell(2, wifeSit("photo", { x: 330, y: 290, k: 330 }, { yaw: -18, roll: -9, expr: "laugh" }).svg, "photo") + cell(3, wifeSit("sitRing", { x: 290, y: 280, k: 300, lean: .5, armL: { to: [330, 560] } }, { yaw: 20, expr: "hurt", look: [.4, 0] }).svg, "sitRing, lean, hand by target");
    const { WIFE_EXPR } = WF; Object.keys(WIFE_EXPR).forEach((e, i) => { const x = 140 + i * 280, B = wifeBody("photo", { x, y: 940, k: 200 }), h = wifeHead({ x: B.at.headAt.x, y: B.at.headAt.y, k: 200, yaw: [18, -25, 30, 0][i % 4], expr: e, t: 1 }), id = "ex" + i; b += `<clipPath id="${id}"><rect x="${i * 280}" y="784" width="276" height="330"/></clipPath><g clip-path="url(#${id})">${h.back + B.front + h.front}</g>` + lab(e, x - 120, 1104, 26); });
    await sheet("say-wife", C * 4, 1120, b, 1200);
  },
  async motion() {   // 12 fps strips: lie head turn, wipe, hand to the mirror, reach back, hug
    const N = 12, C = 230, Rr = 250; let b = "";
    const rows = ROWS(1);
    rows.forEach(([n, f], r) => { for (let i = 0; i < N; i++) { const x = i * C, y = r * Rr; b += `<clipPath id="m${r}_${i}"><rect x="${x}" y="${y}" width="${C - 4}" height="${Rr - 4}"/></clipPath><g clip-path="url(#m${r}_${i})"><rect x="${x}" y="${y}" width="${C}" height="${Rr}" fill="#5a5a80"/><g transform="translate(${x} ${y})">${f(i / 12)}</g></g>`; } b += lab(n, 8, r * Rr + 26, 24); });
    await sheet("say-parents-motion", N * C, rows.length * Rr, b, 1200);
  },
  async him() {
    const { himHead, HIM_EXPR } = HIM; let b = "", H = (o) => { const h = himHead({ t: 1.3, ...o }), [x, y] = h.at.neckTop, k = o.k; return h.back + `<path d="M${x - .15 * k},${y - .1 * k} L${x - .17 * k},${y + .3 * k} H${x + .17 * k} L${x + .15 * k},${y - .1 * k}Z" fill="${SY.M.skin}" stroke="${SY.E.ink}" stroke-width="${.02 * k}"/>` + h.front; };
    const R = (f, x, y, w, cx, cy, cw, ch) => `<svg x="${x}" y="${y}" width="${w}" height="${w * ch / cw}" viewBox="${cx} ${cy} ${cw} ${ch}"><image href="file://${REF}${f}" width="941"/></svg>`;
    b += R("crop-I1-heads.jpg", 0, 0, 330, 0, 0, 290, 480) + H({ x: 330 + 170, y: 264, k: 472, yaw: 82, expr: "charm", look: [.8, 0] });
    b += R("crop-I4-heads.jpg", 780, 0, 420, 665, 95, 270, 330) + H({ x: 1200 + 244, y: 241, k: 440, yaw: 18, roll: -9, expr: "sweat", look: [-.8, .1] });
    [0, 18, 30, 45, 60, 72, 82, 95, 115, 130, 150, 180].forEach((y, i) => { b += lab(y, 10 + i * 138, 580) + H({ x: 75 + i * 138, y: 660, k: 135, yaw: y, expr: "calm" }); });
    [-82, -45, -18].forEach((y, i) => { b += H({ x: 85 + i * 150, y: 850, k: 135, yaw: y, expr: "charm" }); }); [-18, 18].forEach((p, i) => { b += lab("pitch " + p, 480 + i * 360, 790) + H({ x: 540 + i * 360, y: 860, k: 135, yaw: 20, pitch: p }) + H({ x: 700 + i * 360, y: 860, k: 135, yaw: 80, pitch: p, expr: i ? "shame" : "fear", look: [1, -1] }); });
    [0, .35, .7, 1].forEach((v, i) => { b += H({ x: 1230 + i * 125, y: 860, k: 120, yaw: 25, talk: v, t: .4 + i * .31, expr: "plead" }); });
    Object.keys(HIM_EXPR).forEach((e, i) => { const x = 130 + (i % 7) * 235, y = 1090 + Math.floor(i / 7) * 290; b += lab(e, x - 110, y - 120) + H({ x, y, k: 220, yaw: i % 3 === 2 ? -30 : 22, expr: e, look: [e === "lie" ? 0 : .3, 0] }); });
    b += H({ x: 1310, y: 1380, k: 220, yaw: 78, expr: "fear", look: [.6, -.9], pitch: -14, rim: { side: 1 } }) + H({ x: 1540, y: 1380, k: 220, yaw: 78, expr: "broken" });
    await sheet("say-him", 1680, 1540, b);
  },
};
if (process.argv[1]?.endsWith("say-parents-proof.mjs")) await S[which]();
