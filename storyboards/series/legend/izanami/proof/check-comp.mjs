// node comp.mjs <lib root> <out dir> <scale> view[,view]     composed views with the real parts
import { createRequire } from "node:module"; import fs from "node:fs";
const [, , ROOT, OUT, SC = "0.5", LIST = "all"] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const L = (f) => import(`${ROOT}/tools/svg2d/lib/${f}.mjs`);
const [IZ, IP, IU, IL, IM, IH, HG, CR, HI, HA, HE, II, SN] = await Promise.all(["legend-iz-look", "legend-iz-plan", "legend-iz-under", "legend-iz-light", "legend-iz-mouth", "legend-iz-home", "folklore/cast/iz-hag", "folklore/cast/iz-hag-crowd", "folklore/cast/iz-him", "folklore/cast/iz-hands", "folklore/cast/iz-held", "folklore/cast/iz-izanami", "folklore/cast/iz-snake"].map(L));
const { VIEWS: V } = IP, all = (f) => (f.back ?? "") + (f.front ?? "") + (f.hands ?? "");
const wrap = (s, z = 1.02) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${IZ.defs()}<g transform="${IP.cam({ z })}">${s}</g>${IZ.grade()}${IZ.vignette()}${IZ.grain(3)}</svg>`;
const blue = (U, faces, t, mid) => { const B = IL.blue({ faces, t }); return U.back + B.back + U.mid + mid + U.front + B.screen; };
const flame = (U, P, t, mid, q = 0) => { const L = IL.pool({ ...P, t, dying: q }); return U.back + L.floor + U.mid + mid + U.front + L.dark + L.screen; };
const S = (await import(process.env.STATES ?? new URL("./check-states.mjs", import.meta.url).href)).default({ IZ, IP, IU, IL, IM, IH, HG, CR, HI, HA, HE, II, SN, V, all, wrap, blue, flame });
const { chromium } = createRequire("/home/user/viral-engine/package.json")("playwright");
const names = LIST === "all" ? Object.keys(S) : LIST.split(","), b = await chromium.launch(), sc = Math.round(+SC * 1080) / 1080, p = await b.newPage({ viewport: { width: Math.round(1080 * sc), height: Math.round(1920 * sc) } });
for (const n of names) { IZ.resetIds(); try { const svg = S[n](); if (/NaN|undefined/.test(svg)) console.log("BAD", n, svg.match(/.{60}(NaN|undefined).{20}/)?.[0]); await p.setContent(`<body style="margin:0;background:#000">${svg.replace("<svg ", `<svg width="${1080 * sc}" height="${1920 * sc}" `)}`); await p.screenshot({ path: `${OUT}/${n}.png` }); console.log(n, Math.round(svg.length / 1024) + " KB"); } catch (e) { console.log("ERR", n, e.stack.split("\n").slice(0, 4).join(" | ")); } }
await b.close();
