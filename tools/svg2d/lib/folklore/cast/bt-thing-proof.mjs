// Proof sheets of the thing (A1).   node tools/svg2d/lib/folklore/cast/bt-thing-proof.mjs <kit | masks | hook | poses | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as BT from "../../legend-bt-look.mjs";
import * as BP from "../../legend-bt-plan.mjs";
import * as I from "./bt-ice.mjs";
import { thing, heap, stickClaw, stepClaw, palmWall } from "./bt-thing.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/betobeto/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/betobeto-san/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = [0, 0, 1080, 1920], bg = BT.M.night2) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 6, y + 18, 15) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BT.defs()}<rect width="${W}" height="${H}" fill="#1c1c40"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/bt-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async kit() {
    BT.mood("lantern"); const k = 330; let s = "";
    s += cell(0, 0, 1200, 480, ["man", "woman", "girl"].map((m, i) => I.mask(m, { x: 220 + i * 390, y: 240, k: 420, yaw: [-25, 0, 20][i], eyes: i === 1 ? 1 : 0, crack: i === 2 ? .8 : 0 }).svg).join(""), "masks", [0, 0, 1200, 480]);
    const B = [[60, 80], [300, 60], [360, 200], [260, 340], [90, 300]];
    s += cell(0, 480, 1200, 480, I.facets(I.chip(B, { k, seed: 4, n: 3 }), { k, seed: 3, gap: .25, inside: I.item("mitten", { x: 210, y: 190, k }) }) + I.snowCap([[60, 90], [180, 60], [310, 62]], { k, h: 40 }) + I.icicles(I.rowOfIcicles([[90, 300], [260, 335], [350, 220]], { n: 7, len: [30, 110] }), { k })
      + I.iceTube([[430, 300], [520, 140], [660, 110], [760, 220]], (q) => 58 - 14 * q, { k, seed: 5, gap: .25, warm: .9, from: [600, 420] }).svg + I.arm({ from: [820, 60], to: [960, 330], bend: 1, k: 260, claw: { open: .6 } }).svg + I.hole({ x: 1110, y: 130, rx: 70, ry: 100, k: 400, t: 1 }), "kit", [0, 0, 1200, 480]);
    s += cell(0, 960, 1200, 480, [0, .5, 1].map((op, i) => I.claw({ x: 60 + i * 300, y: 200, k: 250, open: op }).svg).join("") + I.claw({ x: 1160, y: 200, ang: 180, side: -1, k: 250, open: .5, grip: 1 }).svg + I.straw([[330, 350], [560, 340], [640, 460], [250, 460]], { k: 200, tiers: 2 }) + I.burst(.25, { x: 820, y: 400, r: 120, k: 260 }), "claws", [0, 0, 1200, 480]);
    await sheet("thing-kit", 1200, 1440, s, 1200);
  },
  async hook() {
    BT.mood("lantern"); const H = BP.VIEWS.HOOK.heads, grey = (q = H.mio) => `<ellipse cx="${q.x}" cy="${q.y}" rx="${q.k * .4}" ry="${q.k * .5}" fill="#8a8794" stroke="#111" stroke-width="6"/><path d="M${q.x - 330} 1920q30 -380 330 -400t330 400" fill="#77506a" stroke="#111" stroke-width="6"/>`;
    const one = (st) => { const T = thing("hook", st); kb(T); return T.back + grey() + T.front + T.claws; };
    let s = img("key-I1-v2.jpg", 0, 0, 540); s += cell(540, 0, 540, 960, one({ t: 0.4, open: .15 }), "hook t .4 open .15"); s += cell(1080, 0, 540, 960, one({ t: 1.2, open: 1, near: 40, hits: [.5] }), "near 40 open 1");
    await sheet("thing-hook", 1620, 960, s, 1200);
  },
  async masks() {
    let s = ""; BT.mood("lantern"); const T = (st) => { const q = thing("masks", st); kb(q); return q.back; };
    s += img("crop-head.jpg", 0, 0, 620); s += cell(0, 530, 310, 550, T({ t: .3, crack: .7, lit: 0 }), "crack .7"); s += cell(310, 530, 310, 550, T({ t: .5, eyes: 1, look: [.1, .1], lit: 0 }), "eyes 1, moon");
    s += cell(620, 0, 610, 1080, T({ t: 1, lit: .9, lamp: [540, 1700] }), "masks, lantern below");
    await sheet("thing-masks", 1230, 1080, s, 1200);
  },
  async poses1() {
    let s = ""; const W = 400, H = 711, put = (i, n, f, vb) => { s += cell((i % 4) * W, Math.floor(i / 4) * H, W, H, f, n, vb); };
    const all = (T, n) => { console.log(n); kb(T); return T.back + T.front + T.claws; }, lamp = (p, r) => `<circle cx="${p[0]}" cy="${p[1] + r * 1.4}" r="${r}" fill="${BT.M.lit}" stroke="#111" stroke-width="5"/>`;
    BT.mood("lantern"); put(0, "ear", all(thing("ear", { t: .4, lit: .5, lamp: [600, 1800] }), "ear") + '<ellipse cx="640" cy="980" rx="290" ry="360" fill="#8a8794" opacity=".7"/>');
    { const T = thing("rise", { t: .5, lift: .25 }); put(1, "rise .25", all(T, "rise") + lamp(T.at.lamp, 105)); } { const T = thing("rise", { t: 1, lift: 1 }); put(2, "rise 1", all(T, "rise") + lamp(T.at.lamp, 105)); }
    BT.mood("night"); put(3, "walkAway LONG k150 phase .2 + far", all(thing("walkAway", { t: 1, phase: .2, lit: .7, lamp: [720, 1080] }), "long") + all(thing("far", { x: 250, y: 945, t: 0, k: 50 }), "far"));
    BT.mood("door"); { const T = thing("walkAway", { view: "FRONTH", t: 1, lampAt: [640, 1010], lit: .6, lamp: [640, 1120] }); put(4, "FRONTH", all(T, "fronth") + lamp(T.at.lamp, 70)); }
    put(5, "cape", all(thing("cape", { t: 1 }), "cape")); put(6, "cape drain .4", all(thing("cape", { t: 1, drain: .4 }), "cape")); put(7, "palm", all(palmWall({ slap: 1, slide: .4, light: .5 }), "palm"));
    await sheet("thing-poses-1", W * 4, H * 2, s, 1200);
  },
  async poses2() {
    let s = ""; const W = 400, H = 711, put = (i, n, f, vb) => { s += cell((i % 4) * W, Math.floor(i / 4) * H, W, H, f, n, vb); }, all = (T, n) => { console.log(n); kb(T); return T.back + T.front + T.claws; };
    BT.mood("door"); put(0, "break u .2", all(thing("break", { t: .1, u: .2 }), "b")); put(1, "break u .6", all(thing("break", { t: .2, u: .6 }), "b")); put(2, "break u 1 crack .6", all(thing("break", { t: .8, u: 1, crack: .6 }), "b")); put(3, "fall .25", all(thing("break", { t: 1, fall: .25 }), "b"));
    put(4, "fall .5", all(thing("break", { t: 1.2, fall: .5 }), "b")); put(5, "heap", heap({ t: 2 }), [0, 900, 1080, 1000]); BT.mood("lantern");
    { const S = stickClaw({ u: .55, frost: 0, lit: .5 }); put(6, "stick .55", all({ back: S.under + '<path d="M120 900H960" stroke="#6a3c30" stroke-width="30"/>' + S.frost, front: "", claws: S.claws }, "stick")); }
    { const S = stepClaw({ t: 0 }); put(7, "step", all(S, "step") + '<path d="M300 1150q130 -30 260 20l-10 100h-250z" fill="#8a8794"/>'); }
    await sheet("thing-poses-2", W * 4, H * 2, s, 1200);
  },
  async rise() { BT.mood("lantern"); let s = ""; for (let i = 0; i < 8; i++) { const T = thing("rise", { t: i / 12, lift: i / 7 }); s += cell(i * 200, 0, 200, 356, T.back + `<circle cx="${T.at.lamp[0]}" cy="${T.at.lamp[1] + 147}" r="105" fill="${BT.M.lit}" stroke="#111" stroke-width="5"/>` + T.claws, `lift ${(i / 7).toFixed(2)}`); } await sheet("thing-rise", 1600, 356, s, 1200); },
  async zoom() {
    BT.mood("lantern"); const S = stickClaw({ u: 1, frost: .7, lit: .5 });
    const s = cell(0, 0, 900, 900, (() => { const T = thing("hook", { t: .4, open: .5 }); return T.back + T.claws; })(), "", [0, 380, 1080, 1080]) + cell(900, 0, 900, 900, S.under + '<path d="M120 900H960" stroke="#6a3c30" stroke-width="30"/>' + S.frost + S.claws, "", [300, 500, 780, 780]);
    await sheet("thing-zoom", 1800, 900, s, 1800);
  },
  // 12 fps strips
  async motion1() { // claw opens; gust + gone + redrawn
    BT.mood("lantern"); let s = ""; const W = 200, H = 356, n = 8, grey = '<ellipse cx="610" cy="1290" rx="160" ry="200" fill="#8a8794" stroke="#111" stroke-width="6"/>';
    const one = (st) => { const T = thing("hook", st); return T.back + grey + T.front + T.claws; };
    for (let i = 0; i < n; i++) { const t = .35 + i / 12, u = Math.min(1, i / 6); s += cell(i * W, 0, W, H, one({ t, open: .1 + .9 * u * u * (3 - 2 * u), hits: [0] }), `open t ${t.toFixed(2)}`); }
    for (let i = 0; i < n; i++) { const g = [0, .15, .3, .45, .6, .75, .9, 1][i]; s += cell(i * W, H, W, H, one({ t: 1 + i / 12, gust: g }), `gust ${g}`); }
    for (let i = 0; i < n; i++) { const g = [.08, .16, .3, .5, .7, .8, .9, 1][i]; s += cell(i * W, 2 * H, W, H, one({ t: 2 + i / 12, show: g, near: 40 }), `show ${g}`); }
    await sheet("thing-motion-1", W * n, H * 3, s, 1200);
  },
  async motion2() { // turn + break
    BT.mood("door"); let s = ""; const W = 200, H = 356, n = 8;
    for (let i = 0; i < 16; i++) { const t = i / 12, u = Math.min(1, t / .4), cr = Math.max(0, Math.min(1, (t - .5) / .2)), fall = Math.max(0, (t - .75) / 1.15); const T = thing("break", { t, u, crack: cr, fall: 0 }); s += i < 8 ? cell(i * W, 0, W, H, T.back + T.front, `t ${t.toFixed(2)} u ${u.toFixed(2)} crack ${cr.toFixed(1)}`) : ""; }
    for (let i = 0; i < n; i++) { const f = [.05, .16, .27, .38, .5, .62, .8, 1][i], T = thing("break", { t: .8 + f * 1.15, u: 1, fall: f }); s += cell(i * W, H, W, H, T.back + T.front, `fall ${f}`); }
    await sheet("thing-motion-2", W * n, H * 2, s, 1200);
  },
  async motion3() { // the claw closes on the stick; the walk
    BT.mood("lantern"); let s = ""; const W = 200, H = 200, n = 8; for (let i = 0; i < n; i++) { const u = i / (n - 1), S = stickClaw({ u, frost: 0, lit: .5 }); s += cell(i * W, 0, W, H, S.under + '<path d="M120 900H960" stroke="#6a3c30" stroke-width="30"/>' + S.frost + S.claws, `u ${u.toFixed(2)}`, [250, 450, 830, 830]); }
    BT.mood("night"); for (let i = 0; i < n; i++) { const T = thing("walkAway", { x: 640, y: 1000, k: 250, t: i / 12, phase: i / n, lit: .6, lamp: [900, 1500] }); s += cell(i * W, H, W, 356, T.back, `phase ${(i / n).toFixed(2)}`, [0, 0, 1080, 1920]); }
    await sheet("thing-motion-3", W * n, H + 356, s, 1200);
  },
};
const kb = (T) => console.log("  KB", Math.round(((T.back ?? T).length + (T.front ?? "").length + (T.claws ?? "").length) / 1024));
export { SHEETS, cell, img, sheet, lab };
if (import.meta.url === `file://${process.argv[1]}`) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

// ---------- the gates' board: every pose over its range (nothing renders it).   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/bt-thing-proof.mjs --lib tools/svg2d/lib/folklore/cast/bt-thing.mjs   (headcheck.mjs the same)
const R = [["hook", "lantern", (u, t) => thing("hook", { t, open: u, hits: [0] })], ["hookNear", "lantern", (u, t) => thing("hook", { t, open: 1, near: 40 * u })], ["ear", "lantern", (u, t) => thing("ear", { t, lean: u })], ["masks", "lantern", (u, t) => thing("masks", { t, eyes: u, lit: .9, lamp: [540, 1700] })],
  ["rise", "lantern", (u, t) => thing("rise", { t, lift: u })], ["long", "night", (u, t) => thing("walkAway", { t, phase: u, k: 150 })], ["fronth", "door", (u, t) => thing("walkAway", { view: "FRONTH", t, lampAt: [640, 1010] })], ["cape", "door", (u, t) => thing("cape", { t, drain: u })],
  ["turn", "door", (u, t) => thing("break", { t, u: Math.min(1, u * 2.5) })], ["fall", "door", (u, t) => thing("break", { t, fall: u })], ["stick", "lantern", (u) => stickClaw({ u })], ["step", "lantern", (u, t) => stepClaw({ t, x: 640 - 120 * u })], ["palm", "lantern", (u) => palmWall({ slap: 1, slide: u, light: u })]], LEN = 1.2;
export const W = 1080, H = 1920, FPS = 30, DUR = R.length * LEN, TIMELINE = R.map(([id], i) => ({ id, name: id, at: i * LEN, t0: i * LEN, t1: (i + 1) * LEN, start: i * LEN, end: (i + 1) * LEN }));
export function draw(t) { const i = Math.min(R.length - 1, Math.max(0, Math.floor(t / LEN + 1e-6))), [, m, f] = R[i], u = Math.min(1, t / LEN - i); BT.resetIds(); BT.mood(m); const T = f(u, t - i * LEN); return (T.back ?? "") + (T.front ?? "") + (T.claws ?? ""); }
export default { TIMELINE, DUR, draw };
