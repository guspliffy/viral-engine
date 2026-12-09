// Cleans the traced heads in place (idempotent, deterministic: the same input gives the same bytes). Run after trace_crime.py:
//   node tools/svg2d/lib/crime/cast/trace/clean-traces.mjs [--dry]
// 1. Speckles: in the suit / collar / tie / neck parts a LIGHT region (lum >= 175) that is tiny (< 45 px2 at x4) or hairline thin (< 2.6 px at x4) is merged into its neighbour: it takes the fill of
//    the larger region around its centre (the traced regions tile without overlap, so dropping one would leave a paper-coloured hole): the cream / white scan specks on the collar, lapels, shoulders.
// 2. Broken inner hair lines: the Teller's turnaround hair (front, 3/4, profile, back) carries short dark dashes inside the hair: a dark (lum < 60) hair region shorter than 0.5 H (back) / 0.2 H
//    (the others) whose median point lies inside 0.9 of the hair silhouette's radius is merged into the hair mass (takes its fill). The outline pieces (long, or on the silhouette) stay.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
const DRY = process.argv.includes("--dry");
const lum = (c) => 0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16);
const nums = (d) => { const o = []; for (const m of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) { const n = m[2].trim() ? m[2].trim().split(/\s+/).map(Number) : []; for (let i = 0; i + 1 < n.length; i += 2) o.push([n[i] / 1000, n[i + 1] / 1000]); } return o; };
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; };
const perim = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += Math.hypot(q[0] - p[i][0], q[1] - p[i][1]); } return s; };
const bbox = (q) => { const xs = q.map((u) => u[0]), ys = q.map((u) => u[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
// the fill of the largest region of the part (lum test ok) whose box holds the centre of p's box and that is at least 3x its area
const around = (P, p, ok) => { const q = nums(p.d), b = bbox(q), cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, a = area(q); let best = null, ba = 0; for (const o of P.paths) { if (o === p || !ok(o)) continue; const oq = nums(o.d), ob = bbox(oq), oa = area(oq); if (cx >= ob[0] && cx <= ob[1] && cy >= ob[2] && cy <= ob[3] && oa > 3 * a && oa > ba) { best = o; ba = oa; } } return best?.fill ?? null; };
const SPECK_PARTS = new Set(["suit", "collar", "tie", "neck"]);
let changed = 0;
for (const who of ["talker", "teller"]) {
  for (const f of readdirSync(new URL(`./${who}/`, import.meta.url)).filter((n) => n.endsWith(".json.gz")).sort()) {
    const url = new URL(`./${who}/${f}`, import.meta.url), T = JSON.parse(gunzipSync(readFileSync(url)).toString()), x4 = T.Hpx, view = f.slice(0, -8);
    let n0 = 0, n1 = 0; const was = Object.values(T.parts).flatMap((P) => P.paths.map((p) => p.fill));
    for (const [name, P] of Object.entries(T.parts)) {
      n0 += P.paths.length;
      if (SPECK_PARTS.has(name)) {
        const big = Math.max(0, ...P.paths.filter((p) => lum(p.fill) >= 175).map((p) => area(nums(p.d))));
        for (const p of P.paths.slice()) {
          if (lum(p.fill) < 175) continue;
          const q = nums(p.d), a = area(q), th = (2 * a) / Math.max(1e-6, perim(q));
          if (a !== big && (a * x4 * x4 < 45 || th * x4 < 2.6)) { const f = around(P, p, () => true); if (f) p.fill = f; }
        }
      }
      if (who === "teller" && name === "hair" && view !== "speaking" && !["amused", "concerned", "neutral"].includes(view)) {
        // radial position of a point in the hair silhouette (the hair's farthest point in its direction from the centroid = 1): the outline pieces sit at ~1, the inner dashes well inside
        const lim = view === "back" ? 0.5 : 0.2, all = P.paths.flatMap((p) => nums(p.d)), cx = all.reduce((s, q) => s + q[0], 0) / all.length, cy = all.reduce((s, q) => s + q[1], 0) / all.length, rm = new Array(36).fill(0);
        const bin = (q) => Math.floor(((Math.atan2(q[1] - cy, q[0] - cx) + Math.PI) / (2 * Math.PI)) * 36) % 36;
        for (const q of all) rm[bin(q)] = Math.max(rm[bin(q)], Math.hypot(q[0] - cx, q[1] - cy));
        for (const p of P.paths.slice()) {
          if (lum(p.fill) >= 60) continue;
          const q = nums(p.d), b = bbox(q), dim = Math.max(b[1] - b[0], b[3] - b[2]), rho = q.map((u) => Math.hypot(u[0] - cx, u[1] - cy) / (rm[bin(u)] || 1)).sort((u, v) => u - v);
          if (dim < lim && rho[rho.length >> 1] < 0.9) { const f = around(P, p, (o) => lum(o.fill) >= 60); if (f) p.fill = f; }
        }
      }
      n1 += P.paths.length;
    }
    const nowF = Object.values(T.parts).flatMap((P) => P.paths.map((p) => p.fill)), ch = nowF.filter((f, i) => f !== was[i]).length;
    changed += ch;
    console.log(who, view, "paths", n0, "recoloured", ch);
    if (!DRY) writeFileSync(url, gzipSync(Buffer.from(JSON.stringify(T)), { level: 9 }));
  }
}
console.log("recoloured", changed);
