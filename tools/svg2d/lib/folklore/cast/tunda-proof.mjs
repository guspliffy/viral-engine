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
const J = process.argv[2]; if (!JOB[J]) { console.log("jobs:", Object.keys(JOB).join(" ")); process.exit(1); } await JOB[J]();
