// Proof sheets of the husband and the old neighbour: node tm-people-proof.mjs <faces | poses | granny | key | motion | gate> [outdir]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as TM from "../../legend-tm-look.mjs";
import * as MAN from "./tm-man.mjs";
import * as GR from "./tm-granny.mjs";
const OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/two-mouths/sheets/", KEY = "/home/user/viral-engine/storyboards/series/legend/two-mouths/design/ref/";
const { M } = TM;
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg ?? M.wall}"/>${inner}<text x="8" y="22" font-family="Georgia" font-size="18" fill="#fff">${lab}</text></svg>`;
const key = (n, x, y, w, h, s) => `<image href="data:image/jpeg;base64,${readFileSync(KEY + n + ".jpg").toString("base64")}" x="${-x * s}" y="${-y * s}" width="${941 * s}" height="${1672 * s}"/>`;
export const put = (b) => b.back + b.front + b.hands;
const hd = (o) => { const h = MAN.manHead(o); return h.back + h.front; };
async function save(name, w, h, body, max = 1200) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${TM.defs()}<rect width="${w}" height="${h}" fill="#241428"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const z = Math.min(1, max / Math.max(w, h)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(w * z), height: Math.round(h * z) } });
  await p.setContent(`<body style="margin:0;background:#241428">${svg.replace(`width="${w}" height="${h}">`, `width="${Math.round(w * z)}" height="${Math.round(h * z)}">`)}</body>`); await p.screenshot({ path: OUT + "/" + name + ".jpg", type: "jpeg", quality: 88 }); await b.close(); console.log(name, w, h, "svg", Math.round(svg.length / 1024), "KB");
}
const SHEETS = {
  async faces() {
    const N = Object.keys(MAN.MAN_EXPR).filter((e) => e !== "neutral"), w = 290, h = 330; let s = "";
    N.forEach((e, i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, hd({ x: 135, y: 180, k: 225, yaw: 38, expr: e, t: 1, sweat: e === "crampSmile" ? 3 : 0, noseDrop: e === "dread" ? .8 : 0, blink: 0, look: e === "greedy" ? [.2, .7] : [.3, 0] }), e); });
    s += cell(0, 660, 600, 680, hd({ x: 290, y: 340, k: 560, yaw: 0, pitch: 25, expr: "crossEyed", t: 1, blink: 0, noseDrop: 1, sweat: 2 }), "front k 560, pitch 25");
    s += cell(600, 660, 330, 340, key("key-I1", 395, 170, 0, 0, 1.16), "key-I1") + cell(600, 1000, 330, 340, key("key-I2", 100, 660, 0, 0, 1.35), "key-I2") + cell(930, 660, 330, 340, key("key-I6", 190, 860, 0, 0, 1.2), "key-I6");
    s += cell(930, 1000, 330, 340, hd({ x: 170, y: 180, k: 235, yaw: 40, roll: -30, expr: "dread", look: [.1, -.9], t: 1, blink: 0 }), "up (roll -30)");
    [[0, "front"], [18, "18"], [60, "60"], [88, "profile"], [140, "140"], [180, "back"], [-38, "-38"], [-140, "-140"]].forEach(([y, l], i) => { s += cell(1260 + (i % 2) * 240, 660 + Math.floor(i / 2) * 170, 240, 170, hd({ x: 118, y: 92, k: 125, yaw: y, t: 1, blink: 0 }), l); });
    await save("h1-man-faces", 1740, 1340, s);
  },
  async poses() {
    const sinkP = (b, st) => b.back + `<rect y="${st.y}" width="400" height="100" fill="${M.beam}"/>` + b.front + b.hands, L = [["beamLie", { x: 330, y: 170, k: 150 }], ["beamLie", { x: 330, y: 170, k: 150, sink: .75 }, "sink .75"], ["beamLie", { x: 250, y: 200, k: 150, handR: [400, 130], head: { yaw: 0, expr: "held", look: [.8, 0] } }, "pushFish"], ["wriggle", { x: 230, y: 190, k: 130 }], ["wriggle", { x: 230, y: 190, k: 130, handL: [90, 270] }, "to box"], ["foot", { x: 130, y: 330, k: 100 }],
      ["hearth", { x: 160, y: 345, k: 125 }], ["coin", { x: 180, y: 345, k: 130 }], ["kneelUp", { x: 180, y: 345, k: 130 }], ["kneelBeam", { x: 180, y: 345, k: 130 }], ["hugBox", { x: 180, y: 345, k: 130 }], ["armClose", { x: 160, y: 190, k: 150 }],
      ["stand", { x: 180, y: 352, k: 52 }], ["rescue", { x: 170, y: 640, k: 110 }], ["rescue", { x: 170, y: 640, k: 110, sprig: true }, "sprig"], ["leaf", { x: 170, y: 640, k: 105 }], ["overShoulder", { x: 180, y: 190, k: 150 }], ["tub", { x: 200, y: 320, k: 125, flip: true }, "tub flip"],
      ["bowBack", { x: 210, y: 352, k: 55, phase: .1 }], ["run", { x: 200, y: 345, k: 52, phase: .0 }], ["run", { x: 200, y: 345, k: 52, phase: .3, view: "q" }, "run q"], ["tiptoe", { x: 190, y: 350, k: 54, phase: .1 }], ["sell", { x: 190, y: 350, k: 52, phase: .05 }], ["land", { x: 190, y: 350, k: 54, u: .32 }],
      ["hang", { x: 190, y: 40, k: 55 }], ["stretch", { x: 190, y: 190, k: 105 }], ["fall", { x: 190, y: 150, k: 100 }], ["lieFlat", { x: 190, y: 290, k: 165 }], ["stand", { x: 180, y: 352, k: 52, flip: true }, "stand flip"], ["land", { x: 190, y: 350, k: 54, u: .72 }, "dust"]], w = 380, h = 370; let s = "";
    L.forEach(([p, st, l], i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, `<rect y="${p === "beamLie" ? st.y : 345}" width="400" height="${p === "beamLie" ? 110 : 60}" fill="${M.beam}"/>` + (st.sink ? sinkP : put)(MAN.man(p, { t: 1.2, ...st }), st), l ?? p); });
    await save("h1-man-poses", 6 * w, 5 * h, s);
  },
  async key() {
    const w = 540, box = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})"><path d="M-56,-32L30,-44L72,-14L70,28L-10,54L-54,24Z" fill="${M.box}" stroke="#1a0f22" stroke-width="5"/><path d="M-56,-32L-12,-8L-10,54M-12,-8L72,-14" stroke="#1a0f22" stroke-width="4" fill="none"/></g>`, bowl = (x, y, z) => `<path d="M${x - 55 * z},${y - 50 * z}Q${x},${y - 80 * z} ${x + 55 * z},${y - 50 * z}Q${x + 45 * z},${y} ${x},${y}Q${x - 45 * z},${y} ${x - 55 * z},${y - 50 * z}Z" fill="${M.bowl}" stroke="#1a0f22" stroke-width="4"/>`; let s = "";
    const A = MAN.man("beamLie", { x: 300, y: 184, k: 141, t: 1, noseDrop: .8, head: { yaw: 0, pitch: 25, expr: "dread", look: [0, .4], blink: 0 } });
    s += cell(0, 0, w, 330, key("key-I1", 0, 150, 0, 0, .597), "key-I1") + cell(w, 0, w, 330, `<rect y="184" width="600" height="104" fill="${M.beam}" stroke="#1a0f22" stroke-width="5"/>` + A.back + A.front + box(...A.at.box, .9) + A.hands, "beamLie");
    TM.mood("cosy"); const B = MAN.man("hearth", { x: 165, y: 640, k: 184, t: 1, sweat: 3, head: { yaw: 38, expr: "crampSmile", look: [.5, -.2], blink: 0 } });
    s += cell(0, 330, w, 700, key("key-I2", 0, 650, 0, 0, .93), "key-I2") + cell(w, 330, w, 700, `<rect y="600" width="600" height="120" fill="${M.mat}"/>` + B.back + B.front + bowl(B.at.far[0], B.at.far[1] + 6, .95) + B.hands, "hearth");
    TM.mood("moon"); const C = MAN.man("tub", { x: 350, y: 330, k: 141, flip: true, t: 1, head: { yaw: -38, expr: "dread", look: [-.4, -.7], blink: 0 }, far: { W: [1.1, -2.0] } });
    s += cell(2 * w, 0, w, 420, key("key-I4", 380, 180, 0, 0, 1.0), "key-I4") + cell(3 * w, 0, w, 420, C.back + C.front + box(C.at.near[0] - 25, C.at.near[1] - 5, 1.1) + C.hands + `<path d="M130,330Q340,360 540,290V420H130Z" fill="${M.wood}" stroke="#1a0f22" stroke-width="6"/>`, "tub", M.night2);
    TM.mood("cosy"); const D2 = MAN.man("kneelUp", { x: 200, y: 590, k: 200, t: 1, head: { yaw: 38, roll: -28, expr: "dread", look: [.1, -.85], blink: 0 } });
    s += cell(2 * w, 420, w, 610, key("key-I6", 85, 850, 0, 0, .93), "key-I6") + cell(3 * w, 420, w, 610, `<rect y="560" width="600" height="120" fill="${M.floor}"/>` + put(D2), "kneelUp");
    await save("h1-key", 4 * w, 1030, s);
  },
  async granny() {
    let s = ""; const gh = (o) => { const h = GR.grannyHead(o); return h.back + h.front; };
    Object.keys(GR.GRANNY_EXPR).forEach((e, i) => { s += cell(i * 300, 0, 300, 330, gh({ x: 160, y: 195, k: 235, yaw: e === "neutral" ? 0 : 38, expr: e, t: 1, blink: 0, look: [.3, 0], talk: e === "angry" ? .4 : 0 }), e); });
    s += cell(1500, 0, 300, 330, gh({ x: 140, y: 195, k: 235, yaw: -38, expr: "alarm", t: 1, blink: 0, talk: 1 }), "alarm, talk, -38");
    TM.mood("neigh"); const h = 800, m1 = MAN.man("rescue", { x: 380, y: 760, k: 118, flip: true, t: 1, head: { expr: "panic", yaw: -38 }, near: { hide: true }, far: { W: [1.62, -4.0], hand: "relax", cover: 1.05 } }), wr = [m1.at.fore.far(.3), m1.at.fore.far(.75)];
    const g1 = GR.granny("pull", { x: 150, y: 760, k: 112, t: 1, head: { talk: .8 }, handL: wr[1], handR: wr[0] });
    s += cell(0, 330, 600, h, g1.back + put(m1) + g1.front + g1.hands, "pull (19B)");
    const m2 = MAN.man("rescue", { x: 360, y: 760, k: 118, t: 1 }), g2 = GR.granny("beside", { x: 150, y: 760, k: 112, t: 1, handR: [m2.at.back[0] + 14, m2.at.back[1] - 10], far: { ang: -25 } });
    s += cell(600, 330, 600, h, g2.back + put(m2) + g2.front + g2.hands, "beside (20)");
    TM.mood("morning"); const m3 = MAN.man("leaf", { x: 420, y: 760, k: 112, t: 1 }), g3 = GR.granny("folded", { x: 170, y: 760, k: 108, t: 1 });
    s += cell(1200, 330, 600, h, put(g3) + put(m3), "folded + leaf (34)");
    await save("h1-granny", 1800, 1130, s, 1200);
  },
  async motion() {
    const strip = (y, h, lab, N, f, w) => { let s = ""; for (let i = 0; i < N; i++) s += cell(i * w, y, w, h, f(i / 12, i), i ? "" : lab); return s; }, fl = (y) => `<rect y="${y}" width="400" height="80" fill="${M.floorD}"/>`; let s = "";
    s += strip(0, 230, "run side, 0.6 s a cycle", 12, (t) => fl(205) + put(MAN.man("run", { x: 85, y: 205, k: 30, t, phase: t / .6 })), 160);
    s += strip(230, 230, "run 3/4", 12, (t) => fl(205) + put(MAN.man("run", { x: 85, y: 205, k: 30, t, phase: t / .6, view: "q" })), 160);
    s += strip(460, 230, "bowBack (bow, then walks back)", 12, (t, i) => fl(205) + put(MAN.man("bowBack", { x: 105 - i * 2 + MAN.manRoot("bowBack", Math.max(0, t * 1.6 - .5)) * 8, y: 205, k: 30, t: t * 2, bow: t * 3, phase: Math.max(0, t * 1.6 - .5) })), 160);
    s += strip(690, 240, "sell, 1 s loop", 12, (t) => fl(215) + put(MAN.man("sell", { x: 72, y: 215, k: 30, t, phase: t })), 160);
    s += strip(930, 230, "land, 1.7 s", 12, (t, i) => fl(205) + put(MAN.man("land", { x: 72, y: 205, k: 30, t: t, u: i / 11, drop: 1.2 })), 160);
    s += strip(1160, 150, "sink 0..1", 12, (t, i) => { const b = MAN.man("beamLie", { x: 105, y: 70, k: 62, t, sink: i / 11 }); return b.back + `<rect y="70" width="200" height="46" fill="${M.beam}"/>` + b.front + b.hands; }, 160);
    await save("h1-motion", 1920, 1310, s);
  },
  async fix() {
    const box = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})"><path d="M-56,-32L30,-44L72,-14L70,28L-10,54L-54,24Z" fill="${M.box}" stroke="#1a0f22" stroke-width="5"/><path d="M-56,-32L-12,-8L-10,54M-12,-8L72,-14" stroke="#1a0f22" stroke-width="4" fill="none"/></g>`, fl = (y) => `<rect y="${y}" width="1200" height="400" fill="${M.floorD}"/>`, b0 = { blink: 0 }; let s = "";
    s += cell(0, 0, 330, 430, key("key-I2", 0, 660, 0, 0, .62), "key-I2") + cell(330, 0, 330, 430, fl(395) + put(MAN.man("hearth", { x: 100, y: 418, k: 124, t: 1, sweat: 3, head: { ...b0, look: [.5, -.2] } })), "hearth");
    s += cell(660, 0, 330, 430, key("key-I6", 95, 860, 0, 0, .67), "key-I6") + cell(990, 0, 330, 430, fl(385) + put(MAN.man("kneelUp", { x: 140, y: 405, k: 140, t: 1, head: b0 })), "kneelUp");
    s += cell(1320, 0, 330, 430, fl(385) + put(MAN.man("coin", { x: 140, y: 405, k: 140, t: 1, head: b0 })), "coin") + cell(1650, 0, 330, 430, fl(385) + put(MAN.man("kneelBeam", { x: 130, y: 405, k: 140, t: 1, head: b0 })), "kneelBeam") + cell(1980, 0, 420, 430, (() => { const m = MAN.man("hugBox", { x: 130, y: 405, k: 140, t: 1, head: b0 }); return fl(385) + m.back + m.front + box(252, 292, 1) + m.hands; })(), "hugBox");
    s += cell(0, 430, 400, 430, put(MAN.man("armClose", { x: 140, y: 230, k: 170, t: 1, head: b0 })), "armClose") + cell(400, 430, 330, 430, put(MAN.man("rescue", { x: 130, y: 860, k: 135, t: 1, head: b0 })), "rescue") + cell(730, 430, 330, 430, put(MAN.man("rescue", { x: 110, y: 860, k: 135, t: 1, sprig: true, head: b0 })), "sprig") + cell(1060, 430, 330, 430, put(MAN.man("leaf", { x: 110, y: 860, k: 135, t: 1, head: b0 })), "leaf");
    TM.mood("moon"); const T1 = MAN.man("tub", { x: 270, y: 350, k: 165, flip: true, t: 1, head: b0 }); s += cell(1390, 430, 500, 430, key("key-I4", 380, 190, 0, 0, .98), "key-I4") + cell(1890, 430, 510, 430, T1.back + T1.front + box(T1.at.near[0] - 15, T1.at.near[1] - 10, 1.2) + T1.hands + `<path d="M60,330Q260,375 480,285V430H60Z" fill="${M.wood}" stroke="#1a0f22" stroke-width="6"/>`, "tub", M.night2);
    const LF = MAN.man("lieFlat", { x: 300, y: 600, k: 330, t: 1, head: b0 }); s += cell(0, 860, 900, 700, `<rect y="560" width="900" height="200" fill="${M.leafD}"/>` + put(LF), "lieFlat, k 330", M.night2); TM.mood("cosy");
    const FA = MAN.man("fall", { x: 250, y: 330, k: 235, t: 1, head: b0 }); s += cell(900, 860, 500, 700, FA.back + FA.front + box(...FA.at.box, 1.1) + FA.hands, "fall");
    const W1 = MAN.man("wriggle", { x: 360, y: 380, k: 230, t: 1.1, hole: [520, 270], handL: [70, 560], head: b0 }); s += cell(1400, 860, 600, 700, `<circle cx="530" cy="260" r="150" fill="${M.night2}"/><rect y="500" width="600" height="200" fill="${M.beam}"/>` + W1.back + W1.front + box(75, 580, 1.2) + W1.hands, "wriggle");
    TM.mood("morning"); s += cell(2000, 860, 400, 700, put(GR.granny("folded", { x: 190, y: 1090, k: 190, t: 1, head: b0 })), "granny folded");
    await save("h1-fix", 2400, 1560, s);
  },
  async big() {
    let s = ""; const st = { x: 606, y: 455, k: 285, t: 1, noseDrop: .8, head: { expr: "dread", blink: 0, look: [0, .3] } }, A = MAN.man("beamLie", st);
    s += cell(0, 0, 1080, 760, `<rect y="455" width="1080" height="190" fill="${M.beam}"/>` + put(A), "BEAM k 285");
    const Bm = MAN.man("beamLie", { x: 500, y: 560, k: 480, t: 1, handR: [900, 420], head: { expr: "held", blink: 0, look: [.8, 0] } }); s += cell(1080, 0, 1080, 900, `<rect y="560" width="1080" height="400" fill="${M.beam}"/>` + put(Bm), "NOSE, pushFish");
    const Cc = MAN.man("stretch", { x: 300, y: 520, k: 230, t: 1, handL: [70, 160], handR: [560, 840] }); s += cell(0, 760, 640, 900, put(Cc), "stretch");
    const Dd = MAN.man("wriggle", { x: 280, y: 420, k: 230, t: 1.1, hole: [470, 330], handL: [90, 640] }); s += cell(640, 760, 440, 900, put(Dd), "wriggle");
    s += cell(1080, 900, 540, 760, put(MAN.man("coin", { x: 200, y: 720, k: 220, t: 1, head: { blink: 0, expr: "greedy", look: [.3, .6] } })), "coin") + cell(1620, 900, 540, 760, put(MAN.man("lieFlat", { x: 270, y: 560, k: 250, t: 1 })), "lieFlat");
    await save("big", 2160, 1660, s, 1560);
  },
};
// the board for limbgate / headcheck: every move over its whole range
const B = [["beam", (t, u) => MAN.man("beamLie", { x: 606, y: 455, k: 285, t, sink: Math.max(0, u * 2 - 1) })], ["fish", (t, u) => MAN.man("beamLie", { x: 600, y: 900, k: 480, t, handR: [820 + 100 * u, 900 - 150 * u] })], ["hearth", (t) => MAN.man("hearth", { x: 330, y: 1500, k: 245, t })], ["coin", (t) => MAN.man("coin", { x: 500, y: 1500, k: 270, t })], ["kneelUp", (t) => MAN.man("kneelUp", { x: 400, y: 1500, k: 270, t })], ["kneelBeam", (t) => MAN.man("kneelBeam", { x: 400, y: 1200, k: 250, t })], ["hug", (t, u) => MAN.man("hugBox", { x: 400, y: 1200, k: 250, t, u })], ["land", (t, u) => MAN.man("land", { x: 500, y: 1700, k: 170, t, u })], ["bow", (t) => MAN.man("bowBack", { x: 500 + MAN.manRoot("bowBack", t) * 170, y: 1700, k: 170, t, phase: t, bow: 1 })], ["run", (t) => MAN.man("run", { x: 200 + MAN.manRoot("run", t / .6) * 60, y: 1500, k: 60, t, phase: t / .6 })], ["runq", (t) => MAN.man("run", { x: 200 + MAN.manRoot("run", t / .6) * 60 * .62, y: 1500, k: 60, t, phase: t / .6, view: "q" })], ["tiptoe", (t) => MAN.man("tiptoe", { x: 200 + MAN.manRoot("tiptoe", t / 1.2) * 150, y: 1500, k: 150, t, phase: t / 1.2 })], ["sell", (t) => MAN.man("sell", { x: 200 + MAN.manRoot("sell", t) * 150, y: 1500, k: 150, t, phase: t })], ["rescue", (t, u) => MAN.man("rescue", { x: 500, y: 1900, k: 230, t, sprig: u > .5 })], ["leaf", (t) => MAN.man("leaf", { x: 500, y: 1700, k: 170, t, pat: 1 })], ["over", (t) => MAN.man("overShoulder", { x: 600, y: 900, k: 330, t })], ["tub", (t) => MAN.man("tub", { x: 640, y: 1300, k: 330, t, flip: true, shake: 1 })], ["stretch", (t, u) => MAN.man("stretch", { x: 540, y: 1000, k: 280, t, handL: [300 - 150 * u, 450], handR: [800 + 150 * u, 1400 + 100 * u] })], ["hang", (t) => MAN.man("hang", { x: 540, y: 300, k: 190, t })], ["flat", (t) => MAN.man("lieFlat", { x: 500, y: 1500, k: 330, t })], ["fall", (t) => MAN.man("fall", { x: 540, y: 700, k: 250, t })], ["wriggle", (t) => MAN.man("wriggle", { x: 560, y: 1050, k: 300, t, handL: [300, 1230], hole: [800, 900] })], ["arm", (t) => MAN.man("armClose", { x: 350, y: 1000, k: 430, t, press: .5 })],
  ["gpull", (t, u) => GR.granny("pull", { x: 400, y: 1700, k: 200, t, tug: u })], ["gbeside", (t) => GR.granny("beside", { x: 400, y: 1700, k: 200, t })], ["gfold", (t) => GR.granny("folded", { x: 400, y: 1700, k: 200, t })]];
export const TIMELINE = B.map(([id], i) => ({ id, at: i * 1.2, end: (i + 1) * 1.2 }));
export function draw(time) { TM.resetIds(); TM.mood("cosy"); const i = Math.min(B.length - 1, Math.floor(time / 1.2 + 1e-9)), t = time - i * 1.2; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${put(B[i][1](t, t / 1.2))}</svg>`; }
const which = process.argv[2]; TM.resetIds(); TM.mood("cosy");
if (SHEETS[which]) await SHEETS[which]();
