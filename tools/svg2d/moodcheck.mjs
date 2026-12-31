// Do people keep their own colours in every light mood of a look? (Selkie, 22 Dec 2026: for the night moods hair, gown, skin and the
// monster's hide had all been typed towards the same lavender. Each part was fine alone; half the film was one grey-blue surface.)
//   node tools/svg2d/moodcheck.mjs <look.mjs> --keys hair,gown,skin,hide,stone [--moods lamp,moon,...]
// The look exports M and mood(name) (and MOODS = { name: .. } unless --moods is given). No render, under a second. Run it when the look
// lib is written, before the designers start. FAIL MERGED when two colours keep under 45 % of the OKLab distance they have in the first
// mood (only pairs that start 0.12 or more apart). Leave a mood that shall swallow everything (silhouettes) out with --moods. Exit 1.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export const MIN_PAIR = 0.12, KEEP = 0.45;
export function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export const dist = (a, b) => { const p = oklab(a), q = oklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
// tables = [[mood name, { key: "#hex" }], ...]; the first mood is the measure
export function moodcheck(tables, keys) {
  const out = [], base = tables[0][1];
  for (const [mood, c] of tables.slice(1)) keys.forEach((a, i) => { for (const b of keys.slice(i + 1)) { const d0 = dist(base[a], base[b]), d = dist(c[a], c[b]); if (d0 >= MIN_PAIR && d < KEEP * d0) out.push({ mood, a, b, d, d0 }); } });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const usage = "usage: moodcheck.mjs <look.mjs> --keys hair,gown,skin,.. [--moods lamp,moon,..]", die = (s) => { console.error(`moodcheck: ${s}`); process.exit(2); };
  const a = process.argv.slice(2), o = {}; let file = null;
  for (let i = 0; i < a.length; i++) if (a[i] === "--keys" || a[i] === "--moods") o[a[i].slice(2)] = (a[++i] ?? "").split(",").filter(Boolean); else if (!a[i].startsWith("--") && !file) file = a[i]; else die(`unknown argument ${a[i]}`);
  if (!file || !(o.keys?.length > 1)) die(usage);
  const L = await import(pathToFileURL(resolve(file)).href), moods = o.moods ?? Object.keys(L.MOODS ?? {});
  if (typeof L.mood !== "function" || !L.M || moods.length < 2) die("the look must export M and mood(), and two moods or more in MOODS (or pass --moods)");
  const tables = moods.map((m) => { L.mood(m); return [m, Object.fromEntries(o.keys.map((k) => { if (!/^#[0-9a-f]{6}$/i.test(L.M[k] ?? "")) die(`no colour "${k}" in M (mood ${m})`); return [k, L.M[k]]; }))]; });
  const bad = moodcheck(tables, o.keys);
  for (const f of bad) console.log(`FAIL MERGED  ${f.mood}: ${f.a} / ${f.b} ${f.d.toFixed(3)} apart, ${f.d0.toFixed(3)} in ${moods[0]} (keeps ${Math.round(100 * f.d / f.d0)} %, min ${Math.round(100 * KEEP)} %)`);
  console.log(`moodcheck: ${moods.length} moods, ${o.keys.length} colours: ${bad.length ? `${bad.length} FAIL` : "PASS"}`); process.exit(bad.length ? 1 : 0);
}
