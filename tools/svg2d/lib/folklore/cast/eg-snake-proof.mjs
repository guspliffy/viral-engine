// The snake king: proof sheets. node eg-snake-proof.mjs head|poses|motion [version]   -> out/eg-K/*.jpg
import * as EG from "../../legend-eg-look.mjs";
import { sheet, tile, label } from "../../../../../storyboards/series/legend/egle/proof/shot.mjs";
import { head } from "./eg-snake-head.mjs";
const [, , what = "head", v = "v1"] = process.argv, OUT = new URL("../../../../../out/eg-K/", import.meta.url).pathname;
const bg = (c) => `<rect width="1080" height="1920" fill="${c}"/>`;
if (what === "head") {
  EG.resetIds(); EG.mood("hall"); let s = `<rect width="1600" height="1500" fill="#17453d"/>`, t0 = Date.now();
  [-180, -135, -90, -45, 0, 45, 90, 135].forEach((yaw, i) => [0, 34].forEach((pitch, j) => { s += head({ x: 130 + i * 195, y: 170 + j * 270, k: 50, yaw, pitch, close: false }).svg + label(60 + i * 195, 30 + j * 260, `${yaw}/${pitch}`, 16); }));
  const a = head({ x: 400, y: 1080, k: 190, yaw: -8, pitch: 8, close: true }), b = head({ x: 1080, y: 1120, k: 190, yaw: -90, pitch: 0, close: true, shade: 1 });
  s += a.svg + b.svg; console.log("big front KB", (a.svg.length / 1024).toFixed(0), "profile", (b.svg.length / 1024).toFixed(0), "ms", Date.now() - t0);
  await sheet(OUT + "head-" + v, 1600, 1500, s, 0.75);
}
if (what === "body") {
  const { body } = await import("./eg-snake-body.mjs"); EG.resetIds(); EG.mood("hall"); let s = bg("#17453d"); const T0 = Date.now();
  const a = body({ pts: [[-150, 500], [200, 330], [560, 300], [900, 420], [1250, 700]], k: 160, belly: 128, scar: [2, 7, -20], drip: 1 }), b = body({ pts: [[1250, 900], [800, 860], [400, 1000], [330, 1300], [620, 1500], [1000, 1420], [1300, 1200]], k: 200, belly: 100, w: [2.6, 2.7, 2.5, 2.2], seed: 4 }), c = body({ pts: [[-100, 1780], [300, 1700], [700, 1760], [1200, 1700]], k: 100, belly: 20, seed: 7 });
  s += a.svg + b.svg + c.svg; console.log([a, b, c].map((v) => (v.svg.length / 1024).toFixed(0)), Date.now() - T0); await sheet(OUT + "body-" + v, 1080, 1920, s, 0.55);
}
if (what === "poses") {
  const S = await import("./eg-snake.mjs"), EP = await import("../../legend-eg-plan.mjs"); const only = process.argv[4]?.split(","), W0 = +(process.argv[5] ?? 270), cols = +(process.argv[6] ?? 6);
  const mk = (p) => ["snout", "mouth", "chin", "crown", "mark", "eyeL", "neck"].map((n) => `<circle cx="${p.at[n][0]}" cy="${p.at[n][1]}" r="12" fill="#fff" stroke="#000" stroke-width="4"/>` + label(p.at[n][0] + 14, p.at[n][1], n, 34)).join(""), ov = (x, y, k, f = "#8c9496") => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.4}" ry="${k * 0.5}" fill="${f}" stroke="#20282a" stroke-width="5"/>`, ppl = (v) => Object.entries(EP.VIEWS[v].heads).filter(([w]) => w !== "snake").map(([, h]) => `<path d="M${h.x - h.k * 0.6} ${h.y + h.k * 2.6}Q${h.x - h.k * 0.6} ${h.y + h.k * 0.5} ${h.x} ${h.y + h.k * 0.45}T${h.x + h.k * 0.6} ${h.y + h.k * 2.6}z" fill="#767e80" stroke="#20282a" stroke-width="5"/>` + ov(h.x, h.y, h.k)).join("");
  const hall = () => bg(EG.M.deep) + `<path d="M0 0H1080V420Q800 330 540 420T0 380z" fill="${EG.M.sky2}"/>`, sea = (hz, sf) => bg(EG.M.sky2) + `<rect y="${hz}" width="1080" height="1200" fill="${EG.M.sea}"/><rect y="${sf}" width="1080" height="900" fill="${EG.M.wet}"/>`;
  const sleepers = [[400, 1180, 120], [540, 1150, 125], [690, 1190, 125], [560, 1300, 150]].map(([x, y, k]) => ov(x, y, k, "#c8b890")).join("");
  const Q = {
    nest0: ["hall", () => { const p = S.nest(0, {}); return [p, hall() + p.back + sleepers + p.front + p.head]; }], nest1: ["hall", () => { const p = S.nest(2.2, { tight: 1, down: 1 }); return [p, hall() + p.back + sleepers + p.front + p.head]; }],
    hug: ["hall", () => { const p = S.snout(1, { lay: 1 }); return [p, hall() + p.svg + ppl("HUG")]; }], eye: ["hall", () => { const m = `<rect x="100" y="600" width="900" height="900" fill="#1c5a4c"/><ellipse cx="520" cy="1000" rx="110" ry="140" fill="#edb98c"/><path d="M360 1500Q360 1160 520 1150T690 1500z" fill="#f4ead2"/>`, p = S.eye(1, { mirror: m }); return [p, p.svg]; }],
    roof: ["hall", () => { const p = S.between(1, { u: 1 }); return [p, hall() + p.svg + ppl("ROOF")]; }], orders: ["hall", () => { const p = S.orders(1.02, { speak: 1 }); return [p, hall() + p.svg + S.shiver(1.02, { speak: 1 }) + ppl("ORDERS")]; }],
    sinks: ["hall", () => { const p = S.sinks(1, { u: 0.3 }); return [p, hall() + p.svg + ppl("LONGING")]; }],
    rise: ["gold", () => { const p = S.rise(2, { u: 1 }); return [p, sea(760, 1470) + p.back + p.at.riders.map(([x, y, k], i) => ov(x, y - k * 2.1, k) + `<path d="M${x - k * 0.6} ${y + k * 0.8}V${y - k * 1.3}Q${x} ${y - k * 2} ${x + k * 0.6} ${y - k * 1.3}V${y + k * 0.8}z" fill="#767e80" stroke="#20282a" stroke-width="4"/>`).reverse().join("") + p.front + p.water]; }],
    chin: ["gold", () => { const p = S.chinDown(1, { u: 1 }); return [p, sea(800, 1200) + p.back + p.front + ppl("CHIN")]; }], says: ["gold", () => { const p = S.says(1.02, { speak: 1 }); return [p, sea(760, 1800) + p.svg]; }],
    hugAt: ["hall", () => { const p = S.snout(1, { lay: 0, tongue: 1 }); return [p, hall() + p.svg + mk(p)]; }], chinMist: ["mist", () => { const p = S.chinDown(1, { u: 0.35 }); return [p, sea(800, 1200) + p.back + p.front + mk(p)]; }], flinch: ["mist", () => { const m = `<rect x="100" y="600" width="900" height="900" fill="#8ba0b0"/><ellipse cx="520" cy="1000" rx="110" ry="140" fill="#edb98c"/>`, p = S.eye(1.03, { mirror: m, flinch: 1, dark: 0.4 }); return [p, p.svg]; }],
    pieces: ["flat", () => { const q = S.pieces({ pts: [[-100, 700, 0], [500, 500, 0], [900, 800, 0], [600, 1150, 0], [250, 850, 1], [450, 450, 1], [900, 380, 1], [1200, 500, 1]], k: 90, w: [2.6], belly: 118 }), svg = q.map((x) => x.svg).join(""); return [{ svg }, sea(300, 1500) + svg]; }],
    crown: ["gold", () => { const p = S.crown(1, { u: 0 }); return [p, sea(690, 1585) + p.svg + ppl("CALL")]; }], crownNear: ["mist", () => { const p = S.crown(1, { near: 0.8 }); return [p, sea(690, 1585) + p.svg]; }], leap: ["gold", () => { const p = S.rise(1, { u: 1, near: 1 }); return [p, sea(690, 1585) + p.svg]; }],
  };
  const ks = Object.keys(Q).filter((q) => !only || only[0] === "all" || only.includes(q)), H0 = Math.round(W0 * 16 / 9); let s = ""; ks.forEach((q, i) => { EG.resetIds(); EG.mood(Q[q][0]); const T0 = Date.now(), [p, svg] = Q[q][1](), xy = [(i % cols) * (W0 + 6), Math.floor(i / cols) * (H0 + 6)]; console.log(q, (p.svg.length / 1024).toFixed(0) + " KB", Date.now() - T0 + " ms"); s += tile(svg, ...xy, W0) + label(xy[0] + 8, xy[1] + 24, q, 18); });
  await sheet(OUT + "poses-" + v, Math.min(cols, ks.length) * (W0 + 6), Math.ceil(ks.length / cols) * (H0 + 6), s, 1);
}
if (what === "front") { EG.resetIds(); EG.mood("hall"); let s = `<rect width="1560" height="1500" fill="#17453d"/>`; [[380, 400, 0, 12], [1150, 400, -14, 38], [380, 1130, -8, 6], [1150, 1130, -45, 4]].forEach(([x, y, yaw, pitch], i) => { const h = head({ x, y, k: 175, yaw, pitch, close: true }); s += h.svg; if (!i) console.log((h.svg.length / 1024).toFixed(0)); }); await sheet(OUT + "front-" + v, 1560, 1500, s, 0.75); }
if (what === "motion") {      // nest closing + head coming down, 10 f apart; the body pouring; the rise; the leap
  const S = await import("./eg-snake.mjs"); let s = `<rect width="1600" height="1700" fill="#26323a"/>`; const put = (m, f, x, y, w, lb) => { EG.resetIds(); EG.mood(m); s += tile(f(), x, y, w) + label(x + 6, y + 20, lb, 15); };
  const ov = (x, y, k) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.4}" ry="${k * 0.5}" fill="#c8b890" stroke="#20282a" stroke-width="5"/>`, kids = [[400, 1180, 120], [540, 1150, 125], [690, 1190, 125], [560, 1300, 150]].map((a) => ov(...a)).join(""), sea = (hz, sf) => bg(EG.M.sky2) + `<rect y="${hz}" width="1080" height="1200" fill="${EG.M.sea}"/><rect y="${sf}" width="1080" height="900" fill="${EG.M.wet}"/>`;
  for (let i = 0; i < 7; i++) put("hall", () => { const t = i / 3, p = S.nest(t, { tight: t / 2, down: t / 1.5 }); return bg(EG.M.sky2) + p.back + kids + p.front + p.head; }, 4 + i * 228, 4, 224, `nest ${(i / 3).toFixed(2)} s`);
  for (let i = 0; i < 7; i++) put("hall", () => bg(EG.M.sky2) + S.body({ pts: [[-100, 500], [500, 380], [900, 700], [560, 1040], [180, 1300], [520, 1640], [1200, 1500]], k: 160, belly: 118, t: i / 6, flow: i * 0.35, scar: [3, 7, -10] }).svg, 4 + i * 228, 410, 224, `flow ${(i * 0.35).toFixed(2)}`);
  for (let i = 0; i < 7; i++) put("gold", () => { const u = i / 6, p = S.rise(u * 2.4, { u }); return sea(760, 1470) + p.back + p.at.riders.map(([x, y, k]) => ov(x, y - k * 0.6, k)).join("") + p.front + p.water; }, 4 + i * 228, 816, 224, `rise ${(i / 6).toFixed(2)}`);
  for (let i = 0; i < 7; i++) put(i < 4 ? "mist" : "gold", () => i < 4 ? sea(690, 1585) + S.crown(i / 2, { near: i / 3 }).svg : sea(690, 1585) + S.rise(i / 3, { u: (i - 3.4) / 2.6, near: 1 }).svg, 4 + i * 228, 1222, 224, i < 4 ? `crown near ${(i / 3).toFixed(2)}` : `leap ${((i - 3.4) / 2.6).toFixed(2)}`);
  await sheet(OUT + "motion-" + v, 1600, 1626, s, 0.75);
}
if (what === "pops") {      // turns the head 1 degree a frame and looks for a jump between two frames (a pop)
  const { createRequire } = await import("node:module"), { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 300, height: 260 } }); EG.mood("hall");
  await p.setContent(`<body style="margin:0"><canvas id=c width=300 height=260></canvas>`); const worst = [];
  for (const [nm, f] of [["yaw", (i) => ({ yaw: -180 + i, pitch: 5 })], ["pitch", (i) => ({ yaw: -30, pitch: -40 + i / 3.6 })]]) { const fr = []; for (let i = 0; i <= 360; i++) { EG.resetIds(); fr.push(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="260" viewBox="-600 -520 1200 1040"><rect x="-600" y="-520" width="1200" height="1040" fill="#17453d"/>${head({ x: 0, y: 60, k: 200, ...f(i), drip: 0 }).svg}</svg>`); }
    const d = await p.evaluate(async (fr) => { const c = document.getElementById("c").getContext("2d", { willReadFrequently: true }); let prev = null; const out = []; for (const s of fr) { const im = new Image(); im.src = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })); await im.decode(); c.drawImage(im, 0, 0); const a = c.getImageData(0, 0, 300, 260).data; if (prev) { let q = 0; for (let i = 0; i < a.length; i += 4) q += Math.abs(a[i] - prev[i]) + Math.abs(a[i + 1] - prev[i + 1]) > 60 ? 1 : 0; out.push(q); } prev = a; } return out; }, fr);
    const med = d.slice().sort((x, y) => x - y)[180]; console.log(nm, "median changed px", med, "worst", d.map((v, i) => [v, JSON.stringify(f(i))]).sort((x, y) => y[0] - x[0]).slice(0, 8).map((v) => v.join(" ")).join(" | ")); }
  await b.close();
}
