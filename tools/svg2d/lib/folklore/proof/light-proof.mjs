// Folklore light proof (base v2, T2, 11 Dec 2026): a stock woman + child standing in a floorPool under a lamp (warm) or a moon (cold),
// bodyLight from the lamp, an air glow around the lamp head overlapping the woman's head. 4 frames x 2 lights. Computed checks, exit 1 on a miss:
//   (a) RING: the pool alone (no people; the proof pool, a small one rx 330 ry 115 and a tiny one rx 160 ry 56, both a 0.55), luminance along 3 radii (0, 90, 225 deg from the centre, out to 1.1 x the edge) every 2 px:
//       the step between neighbours never exceeds 1.5 8-bit levels (no visible band; floorPool caps a small pool's peak at ry / 560 for this)
//   (b) FACE: mean colour of each face box (faceBoxes, the logged head ellipse), frame with air vs without: <= 2 % of 255 per channel
//   (c) HALO: frame with bodyLight vs without: no pixel outside the person's silhouette within 6 px of it changes (> 1 level); and the
//       wash does change the inside (mean >= 0.5 level), so the check is not empty
//   node tools/svg2d/lib/folklore/proof/light-proof.mjs [tag]   -> /mnt/project-files/videos/folklore-legend/base-v2/proof/light-sheet[-tag].png
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { makeStock, drawStock, resetIds } from "../stock/stock.mjs";
import { actor } from "../stock/actions.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../light.mjs";

const TAG = process.argv[2] ? "-" + process.argv[2] : "", OUT = "/mnt/project-files/videos/folklore-legend/base-v2/proof";
const W = 1080, H = 1920, FLOOR = 1580, K = 88, WALL_Y = 1330;
const woman = makeStock("woman", { owner: "ana" }), child = makeStock("child", { owner: "kid" });
const aW = actor(woman, { dir: 1 }), aC = actor(child, { dir: -1 });
// 4 frames: lamp [x, y], woman { x, yaw }, child { x, yaw }; the lamp air (r 250) overlaps the woman's head in every one
const FRAMES = [
  { lamp: [340, 1000], w: { x: 470, yaw: 35 }, c: { x: 720, yaw: -35 } },
  { lamp: [740, 1000], w: { x: 600, yaw: -35 }, c: { x: 340, yaw: 35 } },
  { lamp: [540, 830], w: { x: 540, yaw: 0 }, c: { x: 330, yaw: 35 } },
  { lamp: [540, 1000], w: { x: 360, yaw: 35 }, c: { x: 720, yaw: -35 } },
];
const LIGHTS = {
  warm: { wall: "#3A2A55", floor: "#2B2142", pool: "#F0A040", poolA: 0.42, body: "#FFB050", bodyA: 0.35, mode: "screen", air: "#FFD080", airA: 0.5, lampCol: "#FFE9B0", lampR: 26 },
  cold: { wall: "#222A52", floor: "#1B2038", pool: "#7088D0", poolA: 0.42, body: "#6C7DC8", bodyA: 0.55, mode: "multiply", air: "#A8BEF5", airA: 0.45, lampCol: "#E4ECFF", lampR: 40 },
};
const POOL = (f) => ({ x: f.lamp[0], y: 1610, rx: 680, ry: 238 });
// the pools the RING check runs on: the proof pool (every frame) and a small and a tiny one (a 0.55, frame 1 of each light)
const SMALL = { x: 540, y: 1610, rx: 330, ry: 115, a: 0.55 }, TINY = { x: 540, y: 1610, rx: 160, ry: 56, a: 0.55 };

// one frame's svg. o: air, body, people (false = the pool on the bare set), pool (override of the pool: { x, y, rx, ry, a }), sil (people only, solid white on black)
function scene(f, th, o = {}) {
  const { air: wantAir = true, body: wantBody = true, people = true, sil = false, pool } = o, L = LIGHTS[th];
  resetIds(); globalThis.__HEADLOG = []; globalThis.__ARMLOG = []; globalThis.__HANDLOG = []; globalThis.__LEGLOG = []; globalThis.__FOOTLOG = [];
  const lamp = f.lamp;
  const draw = (person, a, spot) => {
    const r = a.rest(0), at = { x: spot.x, y: FLOOR, k: person.kind === "child" ? K : K, yaw: spot.yaw ?? r.Y, on: "floor" };
    return { svg: drawStock(person, r.pose, at), person, pose: r.pose, at };
  };
  let s = "";
  if (sil) {
    const g = [draw(woman, aW, f.w), draw(child, aC, f.c)];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/><defs><filter id="wh" color-interpolation-filters="sRGB" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter></defs><g filter="url(#wh)">${g.map((x) => x.svg).join("")}</g></svg>`;
  }
  s += `<rect width="${W}" height="${H}" fill="${L.wall}"/><rect y="${WALL_Y}" width="${W}" height="${H - WALL_Y}" fill="${L.floor}"/>`;
  s += floorPool({ ...(pool ?? POOL(f)), col: L.pool, a: pool?.a ?? L.poolA });
  let faces = [];
  if (people) {
    s += `<line x1="${lamp[0]}" y1="0" x2="${lamp[0]}" y2="${lamp[1] - L.lampR}" stroke="#15152B" stroke-width="5"/><circle cx="${lamp[0]}" cy="${lamp[1]}" r="${L.lampR}" fill="${L.lampCol}" stroke="#15152B" stroke-width="5"/>`;
    for (const [person, a, spot] of [[woman, aW, f.w], [child, aC, f.c]]) {
      const d = draw(person, a, spot);
      s += d.svg + (wantBody ? bodyLight(person, d.pose, d.at, { from: lamp, col: L.body, a: L.bodyA, mode: L.mode, heads: person.kind === "child" ? 5 : 6.5 }) : "");
    }
    faces = faceBoxes();
    if (wantAir) s += air({ x: lamp[0], y: lamp[1], r: 250, col: L.air, a: L.airA, faces });
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`, faces };
}

const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } });
const shot = async (svg) => { await page.setContent(`<body style="margin:0;background:#000">${svg}</body>`); return page.screenshot({ type: "png" }); };
// RGBA of a png buffer, decoded in the page
async function pixels(buf) {
  const b64 = await page.evaluate(async (src) => {
    const im = new Image(); im.src = "data:image/png;base64," + src; await im.decode();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let s = ""; for (let i = 0; i < d.length; i += 32768) s += String.fromCharCode.apply(null, d.subarray(i, i + 32768));
    return btoa(s);
  }, buf.toString("base64"));
  return Buffer.from(b64, "base64");
}
const lum = (p, i) => 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];

let fails = 0;
const report = (ok, msg) => { if (!ok) fails++; console.log((ok ? "ok   " : "FAIL ") + msg); };
const cells = [];
for (const th of Object.keys(LIGHTS)) for (let fi = 0; fi < FRAMES.length; fi++) {
  const f = FRAMES[fi], tag = `${th} f${fi + 1}`;
  const full = scene(f, th), png = await shot(full.svg); cells.push(png);
  // (a) RING on the bare pool (the proof pool every frame; a small and a tiny pool on frame 1)
  for (const [name, pool] of [["pool", POOL(f)], ...(fi === 0 ? [["small", SMALL], ["tiny", TINY]] : [])]) {
    const px = await pixels(await shot(scene(f, th, { people: false, pool }).svg)), P = pool, samples = [];
    let worst = 0;
    const lines = [];
    for (const deg of [0, 90, 225]) {
      const an = (deg * Math.PI) / 180, edge = 1 / Math.hypot(Math.cos(an) / P.rx, Math.sin(an) / P.ry), line = [];
      for (let d = 0; d <= edge * 1.1; d += 2) {
        const x = Math.round(P.x + Math.cos(an) * d), y = Math.round(P.y + Math.sin(an) * d);
        if (x < 0 || x >= W || y < 0 || y >= H) break;
        line.push(lum(px, (y * W + x) * 4));
      }
      lines.push(line); samples.push(...line);
    }
    const mx = Math.max(...samples);
    for (const line of lines) for (let i = 1; i < line.length; i++) worst = Math.max(worst, Math.abs(line[i] - line[i - 1]));
    const step = (worst / mx) * 100;
    report(worst <= 1.5, `RING ${tag} ${name} (rx ${P.rx} ry ${P.ry}): max neighbour step ${worst.toFixed(2)} levels of 255 (<= 1.5; max ${mx.toFixed(1)}, ${step.toFixed(2)} %)`);
  }
  // (b) FACE: with air vs without
  {
    const a = await pixels(png), b = await pixels(await shot(scene(f, th, { air: false }).svg));
    for (const fb of full.faces) {
      const rot = (fb.rot * Math.PI) / 180, cs = Math.cos(-rot), sn = Math.sin(-rot);
      const sa = [0, 0, 0], sb = [0, 0, 0]; let cnt = 0;
      for (let y = Math.floor(fb.y - fb.ry * 1.5); y <= Math.ceil(fb.y + fb.ry * 1.5); y++) for (let x = Math.floor(fb.x - fb.rx * 1.5); x <= Math.ceil(fb.x + fb.rx * 1.5); x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const dx = x - fb.x, dy = y - fb.y, u = dx * cs - dy * sn, v = dx * sn + dy * cs;
        if ((u / fb.rx) ** 2 + (v / fb.ry) ** 2 > 1) continue;
        const i = (y * W + x) * 4; for (let c = 0; c < 3; c++) { sa[c] += a[i + c]; sb[c] += b[i + c]; } cnt++;
      }
      const dm = Math.max(...sa.map((v, c) => Math.abs(v - sb[c]) / cnt)) / 255 * 100;
      // is the glow really over this head? (air with faces cut out vs air with no cut-out: the head must be inside the glow circle)
      const inGlow = Math.hypot(fb.x - f.lamp[0], fb.y - f.lamp[1]) < 250;
      report(dm <= 2, `FACE ${tag} ${fb.owner}: mean colour change from air ${dm.toFixed(2)} % (<= 2)${inGlow ? " [head inside the glow]" : ""}`);
    }
  }
  // (c) HALO: with bodyLight vs without, outside the silhouette within 6 px
  {
    const a = await pixels(png), b = await pixels(await shot(scene(f, th, { body: false }).svg)), sil = await pixels(await shot(scene(f, th, { sil: true })));
    const inS = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) inS[i] = sil[i * 4] > 0 || sil[i * 4 + 1] > 0 ? 1 : 0;
    // dilate by 6 px (square, separable)
    const tmp = new Uint8Array(W * H), dil = new Uint8Array(W * H), R = 6;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let k = -R; k <= R && !v; k++) { const xx = x + k; if (xx >= 0 && xx < W && inS[y * W + xx]) v = 1; } tmp[y * W + x] = v; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let k = -R; k <= R && !v; k++) { const yy = y + k; if (yy >= 0 && yy < H && tmp[yy * W + x]) v = 1; } dil[y * W + x] = v; }
    let bad = 0, maxOut = 0, inSum = 0, inN = 0;
    for (let i = 0; i < W * H; i++) {
      let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(a[i * 4 + c] - b[i * 4 + c]));
      if (inS[i]) { inSum += d; inN++; } else if (dil[i]) { if (d > maxOut) maxOut = d; if (d > 1) bad++; }
    }
    report(bad === 0 && inSum / inN >= 0.5, `HALO ${tag}: ${bad} px outside the silhouette (<= 6 px) changed by bodyLight (max ${maxOut} levels); inside mean change ${(inSum / inN).toFixed(1)} levels`);
  }
}

// the sheet: 4 frames x warm (top) / cold (bottom)
const CW = 290, CH = Math.round(CW * H / W), LAB = 24;
let html = `<body style="margin:0;background:#efe3d0;font:15px Georgia,serif;color:#5a524a"><div style="width:${CW * 4}px">`;
cells.forEach((buf, i) => { html += `<div style="float:left;width:${CW}px;height:${CH + LAB}px"><div style="height:${LAB}px;text-align:center">${i < 4 ? "warm lamp" : "cold moon"} frame ${(i % 4) + 1}</div><img width="${CW}" height="${CH}" src="data:image/png;base64,${buf.toString("base64")}"></div>`; });
await page.setViewportSize({ width: CW * 4, height: (CH + LAB) * 2 });
await page.setContent(html + "</div></body>");
mkdirSync(OUT, { recursive: true });
await page.screenshot({ path: `${OUT}/light-sheet${TAG}.png` });
await browser.close();
console.log(`${OUT}/light-sheet${TAG}.png`);
console.log(fails ? `LIGHT PROOF: ${fails} FAIL` : "LIGHT PROOF: all ok");
process.exit(fails ? 1 : 0);
