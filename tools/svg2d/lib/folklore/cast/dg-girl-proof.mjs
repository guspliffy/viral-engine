// K2 proof sheets of the Doppelgaenger's girl: node dg-girl-proof.mjs <hands | girl-poses | pair-I1 | pair-I6b | girl-motion | all> [--out dir]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as LD from "../../legend-dg-look.mjs";
import * as H from "./dg-hands.mjs";
import * as G from "./dg-girl.mjs";
import { girlHead as head } from "./dg-heads.mjs";
export function person(pose, st, h = {}) { st = { colours: LD.person(G.girlCol(st.double), st.double && st.where !== "in" ? "out" : "in"), ...st }; const b = G.girlBody(pose, st); if (!b.at.headAt) return { b, svg: b.back + b.front }; const H1 = head({ t: st.t ?? 0, seed: st.seed ?? 1, expr: "calm", colours: st.colours, ...b.at.headAt, ...h }); return { b, h: H1, svg: H1.back + b.back + b.front + H1.front + b.hands }; }
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}<text x="6" y="17" font-family="Georgia" font-size="15" fill="#fff">${lab}</text></svg>`;
const KEY = (n) => "data:image/jpeg;base64," + readFileSync(new URL(`../../../../../storyboards/series/legend/doppelganger/design/ref/${n}.full.jpg`, import.meta.url)).toString("base64");
const IN = "#a85c30", OUTC = "#24367c";
export const LIST = [
  ["paneStand dg", "paneStand", { double: 1 }, 0, 0, { expr: "wonder" }], ["paneSit klara", "paneSit", { flip: true }, 1, 0, { expr: "softSmile" }], ["palmProfile", "palmProfile", {}, 1, 1, {}], ["run dg", "run", { double: 1, phase: 0.3 }, 0, 0, { expr: "hope" }], ["run 0.8", "run", { double: 1, phase: 0.8 }, 0, 0, { expr: "hope" }],
  ["stand klara", "stand", {}, 1, 0, {}], ["stand dg", "stand", { double: 1, turn: -0.7 }, 0, 0, {}], ["tug", "tug", {}, 1, 0, { expr: "puzzled" }], ["plead dg", "plead", { double: 1 }, 0, 0, { expr: "cry" }], ["handUp .6", "handUp", { up: 0.6 }, 1, 0, { expr: "wonder" }], ["handUp 1", "handUp", { up: 1 }, 1, 0, { expr: "wonder" }], ["cold dg", "cold", { double: 1 }, 0, 0, { expr: "cry" }],
  ["peek", "peek", {}, 1, 0, { expr: "fear" }], ["back dg", "back", { double: 1 }, 0, 0, {}], ["turnBack", "turnBack", { double: 1, u: 1 }, 0, 0, { expr: "stunned" }], ["knockBack 1", "knockBack", { double: 1, hit: 1 }, 0, 0, {}], ["knockBack 0", "knockBack", { double: 1, hit: 0 }, 0, 0, {}], ["hideIn", "hideIn", {}, 1, 0, { expr: "hide" }],
  ["glassFront", "glassFront", { double: 1 }, 0, 1, {}], ["mirrorBeat 0", "mirrorBeat", { beat: 0 }, 1, 1, { expr: "shout" }], ["mirrorBeat 1", "mirrorBeat", { beat: 1 }, 1, 1, { expr: "shout" }], ["bustFront dg", "bustFront", { double: 1 }, 0, 1, { expr: "stunned" }], ["hugged dg", "hugged", { double: 1 }, 1, 1, { expr: "calm" }], ["hover dg", "hover", { double: 1 }, 0, 2, {}],
];
const beside = (key, svg, y0, h) => [1880, h, `<svg width="940" height="${h}" viewBox="0 ${y0} 940 ${h}"><rect y="${y0}" width="466" height="${h}" fill="${OUTC}"/><rect x="466" y="${y0}" width="480" height="${h}" fill="${IN}"/>${svg}</svg><svg x="944" width="940" height="${h}" viewBox="0 ${y0} 940 ${h}"><image href="${KEY(key)}" width="941" height="1672"/></svg>`];
const zoom = (ix, k = 150) => { const w = 400, h = 640; let s = ""; ix.forEach((j, i) => { const [lab, pose, st, inn, bust, hd] = LIST[j]; s += cell(i % 4 * w, Math.floor(i / 4) * h, w, h, person(pose, { x: 190, y: bust ? 330 : 600, k: bust ? 210 : 122, t: 0.6, ...st }, hd).svg, lab, inn ? IN : OUTC); }); return [1600, 640 * Math.ceil(ix.length / 4), s]; };
const col = (d, w) => LD.person(G.girlCol(d), w);
// every move, t in s: used by the strips and by the gate board (scenes/dg-girl-proof.mjs)
export const MOVES = [
  { id: "palm", dur: 1.2, bg: OUTC, draw: (t, k = 300) => G.palmMeet({ p: [540, 900], k, t, press: LD.clamp((t - 0.85) / 0.25), left: { double: 1, colours: col(1, "out"), head: { expr: "calm" } }, right: { colours: col(0, "in"), up: LD.clamp((t - 0.08) / 0.85), head: { expr: "wonder" } } }).svg },
  { id: "knock", dur: 1.2, bg: OUTC, draw: (t) => { const f = G.fistOnPane(t - 0.12, 3); return person("knockBack", { x: 540, y: 1720, k: 260, t, double: 1, hit: f.hit }).svg; } },
  { id: "run", dur: 1.0, bg: OUTC, draw: (t) => person("run", { x: 260 + t * 560, y: 1500, k: 200, t, double: 1, phase: t * 2.6 }, { expr: "hope" }).svg },
  { id: "tug", dur: 1.2, bg: IN, draw: (t) => person("tug", { x: 540, y: 1600, k: 260, t, pull: Math.max(0, Math.sin(t * 11)) }, { expr: "puzzled" }).svg },
  { id: "wipe", dur: 1.4, bg: OUTC, draw: (t) => person("bustFront", { x: 540, y: 1000, k: 380, t, double: 1, wipe: LD.clamp((t - 0.05) / 1.25) }, { expr: "wipe" }).svg },
  { id: "ownPalm", dur: 1.0, bg: OUTC, draw: (t) => person("bustFront", { x: 540, y: 1000, k: 380, t, double: 1, ownPalm: LD.clamp((t - 0.05) / 0.8) }, { expr: "cold", look: [0.5, 1] }).svg },
  { id: "handUp", dur: 1.2, bg: IN, draw: (t) => person("handUp", { x: 540, y: 1600, k: 260, t, up: LD.clamp((t - 0.05) / 1) }, { expr: "wonder" }).svg },
  { id: "open", dur: 1.1, bg: IN, draw: (t) => H.limb({ from: [160, 1150], to: [470, 960], k: 620, size: "woman", skin: H.SKIN.mama, sleeve: null, l: [0.35, 0.5], hand: { pose: "closeOn", ang: 0, openFinger: LD.clamp((t - 0.1) / 0.87) } }).arm + H.limb({ from: [160, 1150], to: [470, 960], k: 620, size: "woman", skin: H.SKIN.mama, sleeve: null, l: [0.35, 0.5], hand: { pose: "closeOn", ang: 0, openFinger: LD.clamp((t - 0.1) / 0.87) } }).hand },
  { id: "beat", dur: 1.1, bg: IN, draw: (t) => { const f = G.fistOnPane(t - 0.1, 3); return person("mirrorBeat", { x: 540, y: 1000, k: 360, t, beat: f.hit, lean: 0 }, { expr: "shout" }).svg; } },
];
const SHEETS = {
  "girl-motion"() { const N = 12, w = 160, h = 230; let s = ""; const VB = { palm: "60 520 960 1380", run: "-60 480 1100 1240", open: "150 500 960 1000" }; MOVES.forEach((m, r) => { for (let i = 0; i < N; i++) { const t = i / 12 * Math.max(1, m.dur * 12 / 12); s += `<svg x="${i * w}" y="${r * h}" width="${w - 3}" height="${h - 3}" viewBox="${VB[m.id] ?? "120 380 840 1300"}" preserveAspectRatio="xMidYMid slice"><rect x="-500" width="2400" height="2200" fill="${m.bg}"/>${m.draw(t)}</svg>`; } s += `<text x="5" y="${r * h + 16}" font-size="14" fill="#fff" font-family="Georgia">${m.id}</text>`; }); return [N * w, MOVES.length * h, s]; },
  z1: () => zoom([5, 7, 8, 10]), z2: () => zoom([11, 12, 13, 15]), z3: () => zoom([17, 18, 22, 0]), z4: () => zoom([9, 3, 1, 21]),
  "girl-poses"() {
    const w = 200, h = 320, cols = 8; let s = ""; LIST.forEach(([lab, pose, st, inn, bust, hd], i) => { const k = bust === 2 ? 190 : bust ? 110 : 62, x = bust ? 100 : pose === "run" ? 70 : 90, y = bust === 2 ? 290 : bust ? 165 : 300; s += cell((i % cols) * w, Math.floor(i / cols) * h, w, h, person(pose, { x, y, k, t: 0.6, ...st }, hd).svg, lab, inn ? IN : OUTC); }); return [cols * w, Math.ceil(LIST.length / cols) * h, s];
  },
  "pair-I1"() { const k = 342, bowl = `<rect x="470" y="1146" width="480" height="56" fill="#b4682f" stroke="#1a1430" stroke-width="6"/><path d="M505 1070Q515 1160 590 1162Q665 1160 682 1070Z" fill="#f0dfb8" stroke="#1a1430" stroke-width="6"/><ellipse cx="593" cy="1070" rx="89" ry="15" fill="#d6a870" stroke="#1a1430" stroke-width="6"/>`;
    const L = person("paneStand", { x: 170, y: 1960, k, t: 0.5, double: 1 }, { expr: "wonder" }), R = person("paneSit", { x: 736, y: 1960, k, t: 0.5, flip: true }, { expr: "softSmile" }); console.log("pair-I1 KB", L.svg.length / 1024 | 0, R.svg.length / 1024 | 0); return beside("key-I1", L.svg + R.svg.replace(R.b.hands, "") + bowl + R.b.hands, 440, 1232); },
  "pair-I6b"() { const m = G.palmMeet({ p: [463, 1062], k: 412, t: 0.5, left: { colours: LD.person(G.girlCol(1), "out"), double: 1, head: { expr: { from: "calm", to: "trueSmile", u: 1 } } }, right: { colours: LD.person(G.GIRL_COL, "in"), head: { expr: "wonder" } } }); console.log("drift", m.drift.toFixed(2)); return beside("key-I6b", m.svg, 700, 972); },
  hands() {
    const names = Object.keys(H.HANDS), cw = 200, cols = 8, sizes = ["child", "woman", "man"], rows = Math.ceil((names.length + 1) / cols); let s = "";
    sizes.forEach((z, zi) => [...names, "openFinger"].forEach((nm, i) => { const x = (i % cols) * cw, y = (zi * rows + Math.floor(i / cols)) * cw, k = { child: 270, woman: 240, man: 200 }[z], sk = [H.SKIN.klara, H.SKIN.mama, H.SKIN.papa][zi];
      const pose = nm === "openFinger" ? "closeOn" : nm, o = nm === "openFinger" ? { openFinger: 0.5 } : {}, P = H.HANDS[pose], a = nm === "palmGlass" || nm === "palmSide" ? -90 : 0, W = a ? [x + 100, y + 168] : [x + 45, y + (P.arm < -20 ? 150 : 105)], dir = (P.arm + a) * Math.PI / 180, L = 0.9 * k;
      const l = H.limb({ from: [W[0] - Math.cos(dir) * L, W[1] - Math.sin(dir) * L], to: W, k, size: z, skin: sk, sleeve: null, l: [0.5, 0.6], hand: { pose, ang: a, ...o } });
      s += `<svg x="${x}" y="${y}" width="${cw - 4}" height="${cw - 4}" viewBox="${x} ${y} ${cw - 4} ${cw - 4}"><rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="#8c4a2a"/>${l.arm}${l.hand}<circle cx="${l.at.grip[0]}" cy="${l.at.grip[1]}" r="3" fill="#0af"/><text x="${x + 5}" y="${y + 16}" font-size="14" fill="#fff" font-family="Georgia">${nm}</text></svg>`; }));
    return [cols * cw, sizes.length * rows * cw, s];
  },
};
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/tmp/dg-K2"; mkdirSync(OUT, { recursive: true });
if (process.argv[1]?.endsWith("dg-girl-proof.mjs")) {
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), list = process.argv[2] === "all" ? Object.keys(SHEETS) : process.argv.slice(2).filter((a, i, L) => SHEETS[a]), b = await chromium.launch();
  for (const n of list) { LD.resetIds(); LD.mood(4); const [w, h, s] = SHEETS[n](), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`, sc = Math.min(1, 1200 / Math.max(w, h)), p = await b.newPage({ viewport: { width: Math.round(w * sc), height: Math.round(h * sc) }, deviceScaleFactor: 1 });
    writeFileSync(`${OUT}/${n}.svg`, svg); await p.setContent(`<body style="margin:0;background:#333"><style>body>svg{width:${Math.round(w * sc)}px;height:auto;display:block}</style>${svg}</body>`); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: "jpeg", quality: 88 }); await p.close(); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await b.close();
}
