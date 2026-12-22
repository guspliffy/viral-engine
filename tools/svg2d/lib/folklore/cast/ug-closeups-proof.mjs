// The Unquiet Grave, H1 proof sheets: hands, mouth, props, close-ups, onion strip.   USAGE: node ug-closeups-proof.mjs <hands|mouth|props|closeups|onion> out.svg [closeups: row,state = one whole frame]   -> prints "w h" for out/ug/shot.cjs
import fs from "node:fs";
import * as UG from "../../legend-ug-look.mjs";
import * as PR from "../../legend-ug-props.mjs";
import * as CU from "./ug-closeups.mjs";
import { roseHand, tomHand, nellHand, handAt, cover, POSES, hand } from "./ug-hands.mjs";
const [, , what = "hands", out = "/tmp/x.svg"] = process.argv, { M, E } = UG;
const page = (w, h, s) => { fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${UG.defs()}<rect width="${w}" height="${h}" fill="${M.night}"/>${s}</svg>`); console.log(w, h); };
const label = (x, y, t) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="17" fill="#fff">${t}</text>`;
UG.resetIds(); UG.mood("tender");
const S = {
  hands() {
    let s = "", i = 0, max = 0; const cell = (n, f) => { const x = (i % 7) * 290, y = Math.floor(i / 7) * 250; i++; const h = f(x, y); max = Math.max(max, h.svg.length); s += `<rect x="${x + 2}" y="${y + 2}" width="286" height="246" fill="${M.grassD}"/>${h.under}${h.over}${label(x + 8, y + 22, n).replace(`size="17"`, `size="22"`)}`; };
    for (const p of Object.keys(POSES.rose)) cell("Rose " + p, (x, y) => roseHand(p, { x: x + 50, y: y + 140, k: 300, ang: 0, rim: p === "hang" ? E.moonRim : null, hole: p === "folded" ? 1 : 0 }));
    for (const p of ["clap", "hold", "stroke", "wipe", "put", "grip", "rest", "shake", "push"]) cell("Tom " + p, (x, y) => tomHand(p, { x: x + 80, y: y + 145, k: 300, ang: 0 }));
    for (const c of [0.5, 1]) cell("Tom clay " + c, (x, y) => tomHand("rest", { x: x + 80, y: y + 145, k: 300, ang: 0, clay: c }));
    for (const p of ["ring", "fist", "onMouth", "bar", "rest", "spoon"]) cell("Nell " + p, (x, y) => nellHand(p, { x: x + 80, y: y + 145, k: 300, ang: 0 }));
    for (const u of [0.35, 0.7]) cell("Rose folded > curl " + u, (x, y) => roseHand("folded", { x: x + 50, y: y + 140, k: 300, ang: 0, to: "curl", u }));
    [[0, 0, 0, 0], [0, 0, 0.5, 0], [0, 0.2, 1, 0], [0.2, 1, 1, 0], [1, 1, 1, 0.2], [1, 1, 1, 1]].forEach((l, j) => cell("24B lift " + (j + 1), (x, y) => roseHand("coverMouth", { x: x + 50, y: y + 140, k: 300, ang: 0, lift: l })));
    console.error("biggest hand", max); page(7 * 290, Math.ceil(i / 7) * 250, s);
  },
  // coverMouth beside the sheet panel (3/4) and the key-I1 crop (side), on a plain stand-in face
  mouth() {
    const img = (f, x, y, w, h) => `<image href="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/>`, sk = `fill="${M.skin}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round"`;
    // side: key-I1 crop 180,760 720x540, shown at 0.8
    const side = (lift, id) => { const h = cover("rose", { mouth: [250, 262], ear: [150, 95], k: 455, fdir: -82, lift, slide: 0 });
      return `<svg x="${id * 590}" y="450" width="580" height="435" viewBox="0 0 720 540"><rect width="720" height="540" fill="${M.grassD}"/><path d="M100-20L420-20Q400 60 372 140L352 250Q300 254 286 262Q296 300 262 330Q190 330 150 270Q110 220 108 120Z" ${sk}/><path d="M112 118Q96 30 150 5Q190 10 190 50Q186 100 160 120" ${sk}/><path d="M290 80Q340 110 400 98M290 110Q320 160 345 150" fill="none" stroke="${E.ink}" stroke-width="9"/>${h.shadow}${h.svg}</svg>`; };
    const tq = (() => { const h = cover("rose", { mouth: [430, 285], ear: [705, 330], k: 600, fdir: 42, rim: E.moonRim });
      return `<svg x="590" y="0" width="580" height="440" viewBox="0 0 800 510"><rect width="800" height="510" fill="${M.grassD}"/><path d="M330-10Q300 180 350 300Q400 470 520 470Q640 440 660 300L670-10Z" ${sk}/><path d="M650 290Q720 200 740 290Q730 380 660 390" ${sk}/><circle cx="405" cy="140" r="38" fill="#fff" stroke="${E.ink}" stroke-width="7"/><circle cx="560" cy="170" r="45" fill="#fff" stroke="${E.ink}" stroke-width="7"/>${h.shadow}${h.svg}</svg>`; })();
    page(1180, 1340, img("out/ug/h1/r-mouth.jpg", 0, 0, 580, 440) + tq + img("out/ug/h1/r-i1.jpg", 0, 450, 580, 435) + side([0, 0, 0, 0], 1) + [[0, 0, 0.6, 0], [0.4, 1, 1, 0.3]].map((l, i) => side(l, i).replace('y="450"', 'y="895"')).join(""));
  },
  props() {
    UG.mood("lantern"); let s = "", i = 0, big = 0; const put = (n, md, f) => { UG.mood(md); const x = (i % 5) * 240, y = Math.floor(i / 5) * 400; i++; const a = f(1), b = f(1 / 3); big = Math.max(big, a.svg.length); s += `<svg x="${x + 2}" y="${y + 2}" width="236" height="396" viewBox="0 0 236 396"><rect width="236" height="396" fill="${md === "cold" ? M.grassD : M.plasterD}"/>${a.glow}${a.svg}<g transform="translate(180 300)">${b.glow}${b.svg}</g></svg>${label(x + 10, y + 22, n + " " + (a.svg.length / 1000).toFixed(1))}`; };
    const at = (q, x, y) => ({ x: q === 1 ? x : 20, y: q === 1 ? y : 30 });
    put("lantern lit", "lantern", (q) => PR.lantern({ ...at(q, 105, 165), w: 120 * q, t: 1 })); put("lantern out", "lantern", (q) => PR.lantern({ ...at(q, 105, 185), w: 105 * q, t: 1, lit: 0, swing: 6 }));
    put("candle", "bed", (q) => PR.candle({ ...at(q, 95, 100), h: 260 * q, t: 1 })); put("candle out", "bed", (q) => PR.candle({ ...at(q, 95, 100), h: 260 * q, t: 1, lit: 0 })); put("candle lean", "bed", (q) => PR.candle({ ...at(q, 95, 100), h: 260 * q, t: 2, lit: 0.6, lean: 0.35 }));
    put("onion", "cold", (q) => PR.onion({ ...at(q, 115, 180), w: 170 * q })); put("onion rock 14", "cold", (q) => PR.onion({ ...at(q, 100, 180), w: 170 * q, rock: 14 })); put("onion cut .4", "cold", (q) => PR.onion({ ...at(q, 115, 180), w: 95 * q, cut: 0.4 })); put("onion cut 1", "cold", (q) => PR.onion({ ...at(q, 118, 180), w: 95 * q, cut: 1 })); put("knife", "cold", (q) => PR.knife({ ...at(q, 118, 180), w: 210 * q, glint: 0.55 }));
    put("bowl", "lamp", (q) => PR.bowl({ ...at(q, 115, 220), w: 170 * q, steam: 1, t: 1 })); put("bread", "lamp", (q) => { const a = PR.bread({ ...at(q, 115, 160), w: 170 * q }), b = PR.bread({ ...at(q, 105, 280), w: 90 * q, slice: true }); return { glow: "", svg: a.svg + (q === 1 ? b.svg : "") }; }); put("jug", "lamp", (q) => PR.jug({ ...at(q, 95, 250), w: 130 * q })); put("spoon plate", "lamp", (q) => { const a = PR.plate({ ...at(q, 115, 250), w: 180 * q }), b = PR.spoon({ ...at(q, 30, 160), w: 170 * q, ang: -12 }); return { glow: "", svg: a.svg + (q === 1 ? b.svg : "") }; });
    put("bolt 0 / 1", "lamp", (q) => { const a = PR.bolt({ ...at(q, 118, 130), w: 200 * q, u: 0 }), b = PR.bolt({ ...at(q, 118, 240), w: 200 * q, u: 1 }); return { glow: "", svg: a.svg + (q === 1 ? b.svg : "") }; });
    page(1200, 1200, s);
  },
  closeups() {
    const W = 270, H = 480; let s = ""; const cell = (r, c, md, bg, f, front = "") => { UG.mood(md); const a = f(); s += `<svg x="${c * W}" y="${r * H}" width="${W - 4}" height="${H - 4}" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="${M[bg]}"/>${a.pre ?? ""}${a.svg}${front}</svg>${label(c * W + 6, r * H + 20, (a.svg.length / 1000).toFixed(0) + " KB")}`; };
    const L = [
      ["tender", "soilD", (i) => CU.handIn([{ fall: 0.7 }, { fall: 1, hole: 0.55, curl: 0.3 }, { fall: 1, hole: 1, curl: 1, out: 0.35, fall2: 0.6 }][i])],
      ["cold", "night", (i) => { const a = CU.stoneTop([{ put: 0.42 }, { put: 1, knife: 0.55 }, { chop: 0.9, spray: 0.5 }][i]); return { ...a, pre: `<rect x="-80" y="1190" width="1240" height="900" fill="${M.stone}" stroke="${E.ink}" stroke-width="16"/>` }; }],
      ["bed", "plasterD", (i) => { const a = CU.lips([{}, { lift: [0, 0.4, 1, 0] }, { lift: [1, 1, 1, 0.8] }][i]); return { ...a, pre: `<path d="M-90 300L700 300L820 900Q850 1000 760 1010Q800 1100 740 1130Q800 1220 720 1260Q740 1420 560 1480Q300 1500 100 1380L-90 1400Z" fill="${M.skin}" stroke="${E.ink}" stroke-width="18"/><path d="M600 1130Q680 1110 740 1130" stroke="${E.ink}" stroke-width="12" fill="none"/>` + a.shadow }; }],
      ["tender", "grassD", (i) => CU.fingers([{}, { slip: 0.6, t: 1 }, { slip: 1, sink: 0.4, t: 2 }][i])],
      ["lantern", "qplum", (i) => CU.handsOnQuilt([{ fall: 0.75 }, { hole: 0.6 }, { hole: 1 }][i])],
      ["lantern", "plasterD", (i) => { const a = CU.mouthHand([{ press: 0.5 }, { press: 1, run: 0.6 }, { press: 1, run: 1, hang: 1 }][i]); return { ...a, pre: `<path d="M330 700Q330 640 540 640Q750 640 760 700L750 1050Q720 1240 540 1290Q360 1240 330 1050Z" fill="${M.skin}" stroke="${E.ink}" stroke-width="16"/><circle cx="440" cy="990" r="46" fill="#fff" stroke="${E.ink}" stroke-width="10"/><circle cx="640" cy="990" r="46" fill="#fff" stroke="${E.ink}" stroke-width="10"/>` }; }],
    ];
    L.forEach(([md, bg, f], r) => [0, 1, 2].forEach((i) => cell(Math.floor(r / 2), i + (r % 2) * 3, md, bg, () => f(i)))); const m = /^(\d),(\d)$/.exec(process.argv[4] ?? ""); if (m) { UG.resetIds(); s = ""; const [md, bg, f] = L[m[1]]; UG.mood(md); const a = f(+m[2]); s = `<rect width="1080" height="1920" fill="${M[bg]}"/>${a.pre ?? ""}${a.svg}`; page(1080, 1920, s); } else page(W * 6, H * 3, s);
  },
  onion() {
    UG.mood("cold"); let s = ""; const seq = [{ put: 0.2 }, { put: 0.45 }, { put: 0.62 }, { put: 0.8 }, { put: 1, knife: 0.3 }, { put: 1, knife: 0.55 }, { put: 1, knife: 0.8 }, { chop: 0.02 }, { chop: 0.3 }, { chop: 0.44 }, { chop: 0.62, spray: 0.3 }, { chop: 1, spray: 0.8 }];
    seq.forEach((q, i) => { const a = CU.stoneTop(q); s += `<svg x="${(i % 6) * 200}" y="${Math.floor(i / 6) * 356}" width="196" height="352" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="${M.night}"/><circle cx="840" cy="560" r="150" fill="${M.moonDisc}"/><rect x="-80" y="1190" width="1240" height="900" fill="${M.stone}" stroke="${E.ink}" stroke-width="16"/>${a.svg}</svg>${label((i % 6) * 200 + 6, Math.floor(i / 6) * 356 + 18, Object.entries(q).map((z) => z.join(" ")).join(" "))}`; });
    page(1200, 712, s);
  },
};
S[what]();
