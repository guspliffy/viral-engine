// How close is a picture to its painting? One command, one picture, one short list of what is furthest off.
//   node match.mjs <painting.jpg> <yours.jpg> <out.jpg> [paintingCut x,y,w,h] [yourCut x,y,w,h]      (cuts in pixels; "all" = whole picture)
// out.jpg: painting | yours | where they differ (bright = far off), with the same grid A1..F8 over all three.
// Printed: colour (0 = same), light, detail (share of the painting's fine lines that yours has), then the six worst cells in words.
// It measures, it does not see: a wrong hand can score well. Always look at out.jpg too.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
export async function match(A, B, out, ca = "all", cb = "all", browser) {
const say = [];
const url = (f) => `data:image/${f.endsWith("png") ? "png" : "jpeg"};base64,${readFileSync(f).toString("base64")}`;
const cut = (s) => (s === "all" ? null : s.split(",").map(Number));
const b = browser ?? await createRequire(import.meta.url)("playwright").chromium.launch(), p = await b.newPage();
const r = await p.evaluate(async ([ua, ub, ka, kb]) => {
  const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const ia = await load(ua), ib = await load(ub), C = 6, R = 8, W = 720;
  const a = ka ?? [0, 0, ia.width, ia.height], q = kb ?? [0, 0, ib.width, ib.height], H = Math.round(W * a[3] / a[2]);
  const ratio = (q[2] / q[3]) / (a[2] / a[3]);
  const px = (im, k, w, h) => { const c = new OffscreenCanvas(w, h), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, k[0], k[1], k[2], k[3], 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const f = (t) => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const w = 360, h = Math.round(w * a[3] / a[2]), da = px(ia, a, w, h), dbb = px(ib, q, w, h), n = C * R;
  const mk = () => Array.from({ length: n }, () => ({ s: [0, 0, 0], e: 0, k: 0 })), sa = mk(), sb = mk();
  for (const [d, s] of [[da, sa], [dbb, sb]]) for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = (y * w + x) * 4, c = s[Math.floor(y * R / h) * C + Math.floor(x * C / w)], l = (j) => .3 * d[j] + .59 * d[j + 1] + .11 * d[j + 2];
    c.s[0] += d[i]; c.s[1] += d[i + 1]; c.s[2] += d[i + 2]; c.k++; c.e += Math.abs(l(i) - l(i + 4)) + Math.abs(l(i) - l(i + w * 4));
  }
  const hex = (s, k) => "#" + s.map((v) => Math.round(v / k).toString(16).padStart(2, "0")).join(""), cells = [];
  for (let j = 0; j < n; j++) {
    const u = sa[j], v = sb[j], L = lab(...u.s.map((t) => t / u.k)), M = lab(...v.s.map((t) => t / v.k)), d = M.map((t, i) => t - L[i]);
    const det = (v.e / v.k + .6) / (u.e / u.k + .6), words = [];
    if (d[0] > 6) words.push("too bright"); if (d[0] < -6) words.push("too dark");
    if (d[2] < -6) words.push("too blue"); if (d[2] > 6) words.push("too yellow"); if (d[1] < -6) words.push("too green or grey"); if (d[1] > 6) words.push("too pink");
    if (det < .6) words.push("too plain"); if (det > 1.7) words.push("too busy");
    cells.push({ name: "ABCDEF"[j % C] + (Math.floor(j / C) + 1), dE: Math.hypot(...d), dL: d[0], det, a: hex(u.s, u.k), b: hex(v.s, v.k), words, bad: Math.hypot(...d) + 14 * Math.abs(Math.log2(det)) });
  }
  const T = document.createElement("canvas"); T.width = W * 3 + 16; T.height = H + 24; const g = T.getContext("2d"); g.fillStyle = "#111"; g.fillRect(0, 0, T.width, T.height); g.imageSmoothingQuality = "high";
  g.drawImage(ia, a[0], a[1], a[2], a[3], 0, 24, W, H); g.drawImage(ib, q[0], q[1], q[2], q[3], W + 8, 24, W, H);
  cells.forEach((c, j) => { const v = Math.min(255, c.bad * 5); g.fillStyle = `rgb(${v},${v * .6},${v * .2})`; g.fillRect(2 * W + 16 + (j % C) * W / C, 24 + Math.floor(j / C) * H / R, W / C, H / R); });
  g.font = "15px sans-serif"; ["painting", "yours", "how far off"].forEach((t, k) => { g.fillStyle = "#fff"; g.fillText(t, k * (W + 8) + 4, 17); });
  for (let k = 0; k < 3; k++) for (let j = 0; j < n; j++) { const x = k * (W + 8) + (j % C) * W / C, y = 24 + Math.floor(j / C) * H / R; g.strokeStyle = "rgba(255,255,255,.18)"; g.strokeRect(x, y, W / C, H / R); g.fillStyle = "rgba(255,255,255,.75)"; g.fillText(cells[j].name, x + 4, y + 16); }
  const avg = (f) => cells.reduce((t, c) => t + f(c), 0) / n;
  return { jpg: T.toDataURL("image/jpeg", .9), ratio, colour: avg((c) => c.dE), light: avg((c) => c.dL), detail: avg((c) => Math.min(1, c.det)), worst: [...cells].sort((x, y) => y.bad - x.bad).slice(0, 6) };
}, [url(A), url(B), cut(ca), cut(cb)]);
await p.close(); if (!browser) await b.close();
mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, Buffer.from(r.jpg.split(",")[1], "base64"));
if (Math.abs(r.ratio - 1) > .03) say.push(`WARNING the two cuts have different shapes (${r.ratio.toFixed(2)}): yours is stretched, cut it like the painting`);
say.push(`colour ${r.colour.toFixed(1)} off   light ${r.light > 0 ? "+" : ""}${r.light.toFixed(1)}   detail ${Math.round(r.detail * 100)} %`);
for (const c of r.worst) say.push(`${c.name}  painting ${c.a}  yours ${c.b}  detail x${c.det.toFixed(2)}  ${c.words.join(", ") || "close"}`);
return say.join("\n") + "\n";
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , A, B, out, ca, cb] = process.argv;
  if (!out) { console.error("node match.mjs <painting> <yours> <out.jpg> [x,y,w,h] [x,y,w,h]"); process.exit(2); }
  process.stdout.write(await match(A, B, out, ca, cb));
}
