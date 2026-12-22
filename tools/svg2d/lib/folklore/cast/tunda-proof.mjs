// La Tunda K2 proof sheets.  node tunda-proof.mjs hands|leg|kneel|poses|wreath|roots [scale]  -> /tmp/lt-K2/<name>.jpg (+ svg)
import { writeFileSync, mkdirSync } from "node:fs"; import { createRequire } from "node:module"; import { execFileSync } from "node:child_process";
import * as TL from "../../legend-tunda-look.mjs"; import * as HD from "./tunda-hands.mjs";
const OUT = "/tmp/lt-K2/"; mkdirSync(OUT, { recursive: true });
const { chromium } = createRequire("/opt/node-tools/")("playwright");
export async function shot(name, W, H, body, scale = 1, bg = "#c4dc9c") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}">${TL.defs()}<rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`; writeFileSync(`${OUT}${name}.svg`, svg);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: `${OUT}${name}.jpg`, type: "jpeg", quality: 88 }); await b.close(); console.log(name, Math.round(svg.length / 1024) + " KB");
}
const cell = (x, y, w, h, s) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#7a9a5a" stroke-width="2"/>`;
const text = (x, y, s) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="22" fill="#1c1014">${s}</text>`;
const JOB = {
  async hands() {
    TL.resetIds(); TL.mood("sweet"); const names = Object.keys(HD.HANDS).filter((q) => q !== "onHairB"), W = 1600, cw = 266, ch = 230; let s = "";
    names.forEach((p, i) => { const x = i % 6 * cw, y = Math.floor(i / 6) * ch, up = ["palmsOut", "wave", "spread"].includes(p), k = 240; let q;
      const base = { k, size: "woman", sleeve: HD.SLEEVES.blouse(), skin: TL.C.mama };
      const L = HD.limb({ ...base, from: up ? [60, 330] : [-190, 160], elbow: up ? undefined : [-100, 122], to: up ? [130, 200] : [62, 118], bend: up ? 1 : -1, hand: { pose: p, side: 1, ang: up ? -90 : HD.HANDS[p].arm * -0.6 } });
      const th = p === "offer" ? HD.shrimp({ x: L.at.grip[0], y: L.at.grip[1], ang: -12, k: 120 }).svg : p === "pinchShrimp" ? HD.shrimp({ x: L.at.grip[0], y: L.at.grip[1], ang: -8, k: 120 }).svg : p === "holdComb" || p === "fist" ? `<path d="M${L.at.grip[0]} ${L.at.grip[1] - 75}v150" stroke="#1c1014" stroke-width="24"/><path d="M${L.at.grip[0]} ${L.at.grip[1] - 72}v144" stroke="#c07434" stroke-width="13"/>` : p === "wristGrip" ? HD.limb({ k: 180, size: "child", skin: TL.C.nilo, from: [L.at.grip[0], -60], to: [L.at.grip[0], L.at.grip[1] + 34], bend: 1, hand: { pose: "relax", side: 1 } }).arm : "";
      q = L.arm + L.under + th + L.over; const g = L.at.grip; s += cell(x, y, cw, ch, q + `<circle cx="${g[0]}" cy="${g[1]}" r="3.5" fill="#fff" stroke="#000"/>` + text(8, 22, p)); });
    const y0 = Math.ceil(names.length / 6) * ch;
    // hand in hand, sizes, bare arms, stroke, shrimps
    const bh = HD.bothHands({ k: 200, size: "woman", skin: TL.C.mama, sleeve: HD.SLEEVES.blouse(), from: [330, -90], bend: 1, hand: { side: -1 } }, { k: 170, size: "child", skin: TL.C.nilo, sleeve: HD.SLEEVES.short(TL.C.shirt), from: [20, 60], bend: -1, hand: {} }, [150, 170]);
    s += cell(0, y0, cw, 280, bh.small.arm + bh.big.arm + bh.small.hand + bh.big.hand + text(8, 22, "holdHand + held"));
    ["child", "elder", "man"].forEach((z, i) => { const c = [TL.C.luz, TL.C.abuela, TL.C.godfather][i], L = HD.limb({ k: 180, size: z, skin: c, sleeve: [HD.SLEEVES.puff(TL.C.dress), HD.SLEEVES.long(TL.C.abuelaDress), HD.SLEEVES.long(TL.C.check)][i], from: [60, 50], to: [170, 190], bend: 1, hand: { pose: ["open", "relax", "fist"][i] } }); s += cell(cw * (i + 1), y0, cw, 280, L.arm + L.hand + text(8, 22, z)); });
    [0, 0.5, 1].forEach((v, i) => { const L = HD.limb({ k: 150, size: "woman", sleeve: HD.SLEEVES.blouse(), from: [250, 40], bend: 1, l: [0.8, 0.7], hand: { pose: "onHair", side: -1, stroke: v, grip: [80, 70 + i * 0] } }); s += `<svg x="${cw * 4 + i * 90}" y="${y0}" width="266" height="280" overflow="visible"><g transform="translate(0 ${i * 78})">${L.arm + L.hand}</g></svg>`; });
    const y1 = y0 + 280; s += cell(0, y1, 800, 420, HD.shrimp({ x: 330, y: 230, k: 420, ang: -8 }).svg) + cell(800, y1, 400, 420, HD.shrimp({ x: 200, y: 120, k: 200, side: -1, ang: 10 }).svg + HD.shrimp({ x: 200, y: 310, k: 200, cooked: 0 }).svg) + cell(1200, y1, 400, 420, [0.25, 0.5, 0.75].map((b, i) => HD.shrimp({ x: 200, y: 80 + i * 130, k: 170, bite: b }).svg).join(""));
    await shot("hands", W, y1 + 420, s, 0.75);
  },
};
JOB.leg = async () => {
  const LG = await import("./tunda-leg.mjs"), full = (o, mood) => { TL.mood(mood); const M = TL.M, b = o.floor === "boards"; let g = b ? `<rect x="-160" y="-160" width="1400" height="2240" fill="${M.plank}"/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 540 + (i - 3) * 60, X = 540 + (i - 3) * 330; return `<path d="M${x} 0L${X} 1920" stroke="${M.plankD}" stroke-width="7"/>`; }).join("") : `<rect x="-160" y="-160" width="1400" height="2240" fill="${M.mud}"/><rect x="-160" y="-160" width="1400" height="420" fill="${M.waterS}"/>`; return g + LG.downView(o).svg; };
  if (process.argv[4]) { TL.resetIds(); return shot("leg0", 1080, 1920, full({ t: 0, floor: process.argv[4] === "b" ? "boards" : "mud" }, process.argv[4] === "b" ? "wrong" : "sweet"), +process.argv[3]); }
  TL.resetIds(); let s = `<g transform="scale(.5)">${full({ t: 0 }, "sweet")}</g>`; s = cell(0, 0, 540, 960, s) + cell(540, 0, 540, 960, `<g transform="scale(.5)">${full({ t: 0, floor: "boards" }, "wrong")}</g>`);
  for (let i = 0; i < 12; i++) { const f = i * 2.5, q = LG.turnAt(f), c = i % 6, r = Math.floor(i / 6); s += cell(1080 + (c % 3) * 200, (r * 2 + Math.floor(c / 3)) * 240, 200, 240, `<g transform="translate(-140 -430) scale(.4)">${full({ t: f / 30, ...q }, "sweet")}</g>` + text(6, 20, "f " + f)); }
  await shot("leg", 1680, 960, s, 0.7);
};
// heads of K1 if they are there, else an oval
let heads = null; try { heads = await import("./tunda-heads.mjs"); } catch { /* not yet */ }
const who = (b, o = {}) => { const h = b.at.headAt; if (heads?.mamaHead) { const H = heads.mamaHead({ ...h, expr: "loving", look: [-1, 0.5], ...o }); return H.back + b.back + b.front + H.front + b.hands; } return b.back + b.front + `<g transform="translate(${h.x} ${h.y}) rotate(${h.roll})"><ellipse rx="${h.k * 0.43}" ry="${h.k * 0.5}" fill="${TL.C.mama.f}" stroke="#1c1014" stroke-width="${HD.lineW(h.k)}"/><path d="M${-h.k * 0.5} ${-h.k * 0.08}C${-h.k * 0.5} ${-h.k * 0.75} ${h.k * 0.5} ${-h.k * 0.75} ${h.k * 0.5} ${-h.k * 0.08}Z" fill="${TL.C.wrap.f}" stroke="#1c1014" stroke-width="${HD.lineW(h.k)}"/></g>` + b.hands; };
const oval = (x, y, k, c) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.46}" ry="${k * 0.5}" fill="${c.f}" stroke="#1c1014" stroke-width="5"/><ellipse cx="${x - k * 0.05}" cy="${y - k * 0.28}" rx="${k * 0.6}" ry="${k * 0.42}" fill="#251614"/>`;
const REF = "/home/user/viral-engine/storyboards/series/legend/la-tunda/design/ref/"; const { readFileSync } = await import("node:fs");
const key = (n, x, y, w, h) => `<image href="data:image/jpeg;base64,${readFileSync(`${REF}key-${n}.full.jpg`).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const nilo = async () => { try { const K = await import("./tunda-kids.mjs"), b = K.niloBody("stand", { x: 170, y: 1690, k: 285, t: 0 }), H = heads.niloHead({ ...b.at.headAt, x: 189, y: 702, yaw: 38, roll: -20, look: [0.7, -1], expr: "wonder" }); return H.back + b.back + b.front + H.front + b.hands; } catch (e) { return oval(190, 720, 285, TL.C.nilo); } };
JOB.kneel = async () => { TL.resetIds(); TL.mood("sweet"); const T = await import("./tunda.mjs"), b = T.mamaBody("kneel", { x: 800, y: 1720, k: 320, t: 0 }); await shot("tunda-kneel", 2160, 1920, `<rect width="1080" height="1920" fill="${TL.M.mud}"/><rect width="1080" height="1000" fill="${TL.M.leaf}"/>` + `<g>${await nilo()}${who(b)}</g>` + key("I1", 1080, 0, 1080, 1920), +(process.argv[3] ?? 0.55)); };
JOB.poses = async () => { TL.resetIds(); TL.mood("sweet"); const T = await import("./tunda.mjs"); let s = ""; const only = process.argv[4]; const L = [
  ["bust", { x: 270, y: 330, k: 165, fold: 0 }], ["bust", { x: 270, y: 330, k: 165, fold: 0.45 }, "fold .45"], ["bust", { x: 270, y: 330, k: 165, fold: 1 }, "fold 1"], ["bust", { x: 270, y: 330, k: 165, shawl: false }, "real bust"],
  ["stand", { x: 230, y: 770, k: 122 }], ["stand", { x: 270, y: 770, k: 122, shawl: false }, "real stand"], ["point", { x: 260, y: 770, k: 122 }], ["wade", { x: 270, y: 770, k: 118, shawl: false, phase: 0.2 }],
  ["wade", { x: 270, y: 770, k: 118, shawl: true, leg: "whisk", hug: 1 }, "hug"], ["sitRoot", { x: 270, y: 770, k: 145 }], ["table", { x: 290, y: 300, k: 145, lay: 1 }], ["callFar", { x: 150, y: 400, k: 32, phase: 0.2 }]];
  L.forEach(([p, o, n], i) => { if (only && p !== only) return; const b = T.mamaBody(p, { t: 0.5, ...o }), x = (only ? 0 : i % 4) * 540, y = (only ? 0 : Math.floor(i / 4)) * 820; s += cell(x, y, 540, 820, (p === "callFar" ? b.front + T.mamaBody(p, { x: 380, y: 420, k: 60, phase: 0.7 }).front : who(b, { look: [0, 0] })) + text(10, 24, n ?? p)); });
  await shot("tunda-poses", only ? 540 : 2160, only ? 820 : 2460, s, only ? 1.3 : 0.55); };
JOB.wreath = async () => { TL.resetIds(); TL.mood("slip"); const T = await import("./tunda.mjs"), W = { x: 540, y: 1700, k: 280, head: [520, 620] }; let s = `<rect width="1080" height="1920" fill="#5c8c4c"/>` + who(T.mamaBody("wreath", { ...W, t: 0.4 }), { look: [0, 0.4] }) + key("I5", 1080, 0, 1080, 1920);
  const st = [0, 1, 2, 3, 4, 5.5, 7, 8, 9], dr = [0.2, 0.45, 0.7, 1]; [...st.map((n) => ({ n })), ...dr.map((drop) => ({ n: 9, drop }))].slice(0, 12).forEach((o, i) => { s += cell((i % 6) * 360, 1920 + Math.floor(i / 6) * 480, 360, 480, `<g transform="translate(-10 0) scale(.35)">${who(T.mamaBody("wreath", { ...W, ...o, t: 0.4 }), { look: [0, 0.4] })}</g>` + text(8, 22, JSON.stringify(o).replace(/"/g, ""))); });
  await shot("tunda-wreath", 2160, 2880, s, 0.42, "#9cc47c"); };
JOB.roots = async () => { TL.resetIds(); TL.mood("slip"); const R = await import("./tunda-roots.mjs"), W = { x: 540, y: 1500, k: 132, head: [560, 330] }, bg = `<rect width="1080" height="1920" fill="#6c9c4c"/><rect y="760" width="1080" height="1160" fill="${TL.M.mud}"/>`, put = (o, l = {}) => { const r = R.roots({ ...W, t: 0.4, ...o }), h = heads ? heads.mamaHead({ ...r.at.headAt, expr: "loving", look: [0, 0.3], ...l }) : { back: "", front: "" }; return (r.at.headGone ? "" : h.back) + r.back + r.front + (r.at.headGone ? "" : h.front) + r.over; };
  if (process.argv[4]) return shot("roots1", 1080, 1920, bg + put(JSON.parse(process.argv[4])), +process.argv[3]);
  let s = `<g>${bg}${put({})}</g>` + key("I7", 1080, 0, 1080, 1920); const row = (L, y) => L.forEach((o, i) => { s += cell(i * 360, y, 360, 520, `<g transform="translate(-10 -20) scale(.35)">${bg}${put(o)}</g>` + text(8, 22, JSON.stringify(o).replace(/"/g, ""))); });
  row([0, 0.2, 0.4, 0.6, 0.8, 1].map((rise) => ({ rise })), 1920); row([0.06, 0.16, 0.26, 0.4, 0.55, 0.7].map((gait) => ({ gait })), 2440); row([0.2, 0.4, 0.6, 0.75, 0.88, 1].map((sink) => ({ sink })), 2960);
  const U = R.trunks({ t: 0.3 }); [`${U.back}${U.front}`, `${U.back}${U.front}${R.stamp({ u: 0.15 }).svg}`, `${R.stamp({ u: 0.36 }).svg}`, `${R.stamp({ u: 0.6 }).svg}`].forEach((q, i) => { s += cell(i * 360, 3480, 360, 640, `<g transform="scale(.3333)">${bg}${q}</g>` + text(8, 22, ["trunks", "+ stamp .15", "stamp .36", "stamp .6"][i])); });
  await shot("tunda-roots", 2160, 4120, s, 0.29, "#9cc47c"); };
const J = process.argv[2]; if (!JOB[J]) { console.log("jobs:", Object.keys(JOB).join(" ")); process.exit(1); } await JOB[J]();
