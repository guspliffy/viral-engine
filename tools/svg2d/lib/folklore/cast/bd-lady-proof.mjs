// Proof sheets of the White Lady (A1).  node bd-lady-proof.mjs <sheet,...> [tag] [scale]  -> out/bd-a/<sheet><tag>.jpg + .svg
import fs from "node:fs"; import { createRequire } from "node:module";
import * as BD from "../../legend-bd-look.mjs"; import * as F from "./bd-lady-face.mjs"; import * as LD from "./bd-lady.mjs"; import * as BP from "../../legend-bd-plan.mjs"; import * as LG from "./bd-lady-glass.mjs";
const OUT = "/home/user/viral-engine/out/bd-a/", REF = "/home/user/viral-engine/storyboards/series/legend/balete-drive/design/ref/";
const jobs = [], txt = (x, y, s, z = 18) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" font-family="sans-serif">${s}</text>`;
const save = (name, W, H, body, sc = 1, bg = "#0b1a1c") => jobs.push({ name, W, H, sc, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${BD.defs()}${body}</svg>` });
const png = (f) => `data:image/jpeg;base64,${fs.readFileSync(REF + f).toString("base64")}`, box = (X, Y, W, H, svg) => { const id = BD.uid("c"); return `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const crop = (f, X, Y, W, H, x0, y0, z) => box(X, Y, W, H, `<image href="${png(f)}" x="${X - x0 * z}" y="${Y - y0 * z}" width="${756 * z}" height="${1344 * z}"/>`);
const S = {
  // the bare parts beside the key
  parts: () => { const z = 1.7, k = 404 * z, pj = F.projector({ x: 600 + (381 - 170) * z, y: 40 + (516 + 51 - 190) * z, k }); save("parts", 1200, 1156, crop("monster-A2.jpg", 0, 0, 590, 1156, 170, 190, z) + F.gapRoots(pj, { lod: 2 }) + F.maskHalf(pj, "L", { lod: 2 }) + F.maskHalf(pj, "R", { lod: 2 }) + F.lampEye((a, b) => pj.A(267 + a * 47, 541 + b * 47), 47 * z, { lod: 2 }) + F.lidEye(pj, { lod: 2 }) + F.mouthRoots(pj, { lod: 2 })); },
};
const her = (o, pose, st = {}) => { const b = pose ? LD.ladyBody(pose, { x: o.x, y: o.y, k: o.k, t: o.t ?? 0, ...st }) : { back: "", front: "", hands: "", arm: "" }, h = LD.ladyHead(o); return h.back + b.back + b.front + h.front + b.hands + b.arm + h.light; };
S.key = () => save("key", 1200, 1067, crop("monster-A2.jpg", 0, 0, 598, 1067, 0, 0, .794) + box(602, 0, 598, 1067, her({ x: 602 + 381 * .794, y: 574 * .794, k: 440 * .794, near: 1, t: 1, dark: 1, beam: { to: [660, 830], w: 230, a: .42 } }, "seat", { edge: 900, handL: [752, 905], handR: [1052, 905], near: 1, handLen: .66, elbow: [1.05, .62] })));
const T = BP.TWIN, frameOf = (g, d2) => `<path d="${BD.smoothPath(T.mirror.frame, true, .5)} ${g.d}" fill="${BD.M.dash}" stroke="${BD.E.ink}" stroke-width="8" fill-rule="evenodd"/>`;
const mirror1 = (o = {}) => { const g = LG.ladyGlass("mirror", { rect: T.mirror.glass, r: 46, head: { x: T.lady.x, y: T.lady.y, k: T.lady.k }, light: 1, t: 1, beam: { to: [660, 1010], w: 420, a: .42 }, ...o }); console.log("  mirror", (g.svg.length / 1024).toFixed(0) + " KB"); return g.svg + frameOf(g) + g.light; };
S.I1 = () => { const z = 1080 / 756, h = 520; save("I1", 1080, 2 * h, crop("key-I1-v2.jpg", 0, 0, 1080, h, 0, 170, z) + box(0, h, 1080, h, `<rect y="${h}" width="1080" height="${h}" fill="${BD.M.roofS}"/><g transform="translate(0 ${h - 230})">${mirror1()}</g>`)); };
const which = (process.argv[2] ?? "parts").split(","), tag = process.argv[3] ?? "", sc = +(process.argv[4] ?? 1); for (const n of which) { BD.resetIds(); BD.mood("night"); S[n](); }
const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch();
for (const j of jobs) { fs.writeFileSync(OUT + j.name + ".svg", j.svg); const w = Math.round(j.W * j.sc * sc), p = await b.newPage({ viewport: { width: w, height: Math.round(j.H * j.sc * sc) } }); await p.setContent(`<body style="margin:0"><img src="data:image/svg+xml;base64,${Buffer.from(j.svg).toString("base64")}" style="width:${w}px;display:block"></body>`); await p.waitForTimeout(200); await p.screenshot({ path: OUT + j.name + tag + ".jpg", type: "jpeg", quality: 88 }); await p.close(); console.log(j.name, (j.svg.replace(/data:image[^"]*/g, "").length / 1024).toFixed(0) + " KB"); }
await b.close();
