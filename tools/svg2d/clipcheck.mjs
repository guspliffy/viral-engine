// Sleeves, arms and coats that end in a dead straight cut: a figure drawn through a rectangle of a clip path whose edge can be seen.
// Why (31 Dec 2026, Rumpelstiltskin): "draw this arm again in front of the table, but only the part from x 380 on" left the queen's sleeve cut
// off like paper. Two viewers and every other check had passed it: the arm was logged, joined and long enough.
//   node tools/svg2d/clipcheck.mjs <board.mjs> [--w 540] [--min 26] [--at 1.5,82.4] [--part 0/3]     never blocks; a whole film: four parts side by side (--part 0/4 ... 3/4)
// How: in the middle and near the end of every framing it takes each clip path that is a plain rectangle, makes it 14 units bigger and looks what
// appears (and 28, to know the cut from the bigger rectangle's own rim). Something appears = something was cut off there. Not named when it is covered anyway (the same arm drawn behind), when the cut runs
// along an inked line (a table's edge, a door frame), or when it is shorter than --min pixels of a 540 px wide picture.
// A cut through a curved clip is not looked at. Known false alarm: a person in a mirror or window whose frame has no dark line (Hanako-san, shot 9): look at the place.
// Tested 31 Dec 2026: Rumpelstiltskin before its repair 6 shots named, all 6 real; after it none. Hanako-san: 1 shot, a mirror.
// Frau Trude: 5 shots, 2 real (a plait with a flat top, S11 and S24), 3 door openings.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

// "M10 20h30v40h-30Z" -> [10, 20, 40, 60]; anything that is no upright rectangle -> null
export function rectOf(d) {
  const T = d.match(/[MLHVZ]|-?\d*\.?\d+(?:e-?\d+)?/gi); if (!T || !/^M$/i.test(T[0])) return null;
  let i = 0, c = "", x = 0, y = 0; const P = [], num = () => Number(T[i++]);
  while (i < T.length) {
    if (/[a-z]/i.test(T[i])) c = T[i++]; if (/z/i.test(c)) { if (i < T.length) return null; break; }
    const r = c === c.toLowerCase();
    if (/[ml]/i.test(c)) { const a = num(), b = num(); x = r && P.length ? x + a : a; y = r && P.length ? y + b : b; } else if (/h/i.test(c)) x = r ? x + num() : num(); else if (/v/i.test(c)) y = r ? y + num() : num(); else return null;
    P.push([x, y]);
  }
  if (P.some((p) => p.some((v) => !Number.isFinite(v)))) return null;
  if (P.length === 5 && P[4][0] === P[0][0] && P[4][1] === P[0][1]) P.pop();
  if (P.length !== 4) return null; const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), b = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
  return P.every((p, k) => { const q = P[(k + 1) % 4]; return (p[0] === q[0]) !== (p[1] === q[1]); }) ? b : null;
}
// longest run of true in a row, gaps of 2 allowed -> [from, to]
export function run(v) { let best = [0, 0], a = -1, gap = 0; for (let i = 0; i <= v.length; i++) { if (v[i]) { if (a < 0) a = i; gap = 0; if (i + 1 - a > best[1] - best[0]) best = [a, i + 1]; } else if (a >= 0 && ++gap > 2) a = -1; } return best; }
// base, big = RGBA pixels (w x h). What appeared, how long it is, and is there an inked line along the cut?
export function cuts(base, big, w, h, min) {
  const on = new Uint8Array(w * h), out = []; let n = 0; for (let i = 0; i < w * h; i++) { const k = i * 4; if (Math.abs(base[k] - big[k]) + Math.abs(base[k + 1] - big[k + 1]) + Math.abs(base[k + 2] - big[k + 2]) > 60) { on[i] = 1; n++; } }
  if (n < min * 2) return out; const ink = (x, y) => { let m = 999; for (let e = -3; e <= 3; e++) for (const [a, b] of [[x + e, y], [x, y + e]]) if (a >= 0 && b >= 0 && a < w && b < h) { const k = (b * w + a) * 4; m = Math.min(m, Math.max(base[k], base[k + 1], base[k + 2])); } return m < 52; };
  // an upright cut: many rows whose appeared pixels all begin (or end) at the same x; a level cut the same with rows and columns swapped
  for (const lv of [0, 1]) for (const end of [0, 1]) { const N = lv ? w : h, M = lv ? h : w, at = new Int32Array(N).fill(-1), px = (a, b) => (lv ? on[b * w + a] : on[a * w + b]);
    for (let a = 0; a < N; a++) { if (end) { for (let b = M - 1; b >= 0; b--) if (px(a, b)) { at[a] = b; break; } } else for (let b = 0; b < M; b++) if (px(a, b)) { at[a] = b; break; } }
    const H = new Map(); for (const b of at) if (b > 2 && b < M - 3) H.set(b, (H.get(b) ?? 0) + 1); const top = [...H].sort((p, q) => q[1] - p[1])[0]; if (!top) continue;
    const v = Array.from(at, (b) => Math.abs(b - top[0]) <= 1 && b >= 0), [p, q] = run(v); if (q - p < min) continue;
    let dark = 0; for (let a = p; a < q; a++) dark += lv ? ink(a, top[0]) : ink(top[0], a); if (dark > (q - p) * .6) continue;
    out.push({ dir: lv ? "level" : "upright", at: top[0], from: p, to: q, len: q - p }); }
  return out;
}
// the picture's outer rim is straight too (the bigger rectangle ends there): only the cut that stays where it is when the rectangle grows further is real
export const stays = (near, far) => near.filter((c) => far.some((q) => q.dir === c.dir && Math.abs(q.at - c.at) <= 1));
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const A = process.argv.slice(2), o = { w: 540, min: 26, at: "", part: "0/1" }, pos = []; while (A.length) { const a = A.shift(); if (a.startsWith("--")) { if (!(a.slice(2) in o) || !A.length) { console.error(`clipcheck: unknown option ${a}`); process.exit(2); } o[a.slice(2)] = A.shift(); } else pos.push(a); }
  if (pos.length !== 1) { console.error("usage: clipcheck.mjs <board.mjs> [--w 540] [--min 26] [--at 1.5,82.4] [--part 0/3]"); process.exit(2); }
  const B = await import(pathToFileURL(resolve(pos[0])).href), w = Number(o.w), h = Math.round(w * 16 / 9), min = Number(o.min), S = B.TIMELINE.map((s, i, L) => [s.at, L[i + 1]?.at ?? B.DUR, s.id]);
  const F = S.flatMap(([a, b, id]) => [a, ...(B.CUTS ?? []).filter((c) => c > a + 1e-6 && c < b - 1e-6)].map((f, i, L) => [f, L[i + 1] ?? b, id])), [pi, pn] = o.part.split("/").map(Number);
  const T = (o.at ? o.at.split(",").map(Number) : F.flatMap(([a, b]) => (b - a > .8 ? [a + (b - a) * .3, a + (b - a) * .8] : [a + (b - a) * .5]))).filter((_, i) => i % pn === pi), idAt = (t) => S.filter((s) => s[0] <= t + 1e-6).at(-1)?.[2] ?? "?";
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } }), pc = await br.newPage(); let n = 0, seen = 0;
  const pix = async (buf) => Uint8Array.from(Buffer.from(await pc.evaluate(async (s) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext("2d"); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height).data; let r = ""; for (let k = 0; k < d.length; k += 32768) r += String.fromCharCode(...d.subarray(k, k + 32768)); return btoa(r); }, buf.toString("base64")), "base64"));
  for (const t of T) {
    await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD ?? ""}${B.draw(t)}</body>`);
    const C = (await pg.evaluate(() => [...document.querySelectorAll("clipPath")].map((c, i) => [i, c.childElementCount === 1 && c.firstElementChild.tagName === "path" ? c.firstElementChild.getAttribute("d") : ""]))).map(([i, d]) => [i, d.length < 120 ? rectOf(d) : null]).filter(([, r]) => r);
    seen += C.length; if (!C.length) continue; const grow = (r, e = 14, side = -1) => { const q = r.map((v, k) => (side < 0 || side === k ? v + (k < 2 ? -e : e) : v)); return `M${q[0]} ${q[1]}H${q[2]}V${q[3]}H${q[0]}Z`; };
    // all rectangles at once first: two pictures instead of one per rectangle; only a picture that shows a cut is taken apart
    const base = await pix(await pg.screenshot()), was = await pg.evaluate((L) => { const Q = document.querySelectorAll("clipPath"); return L.map(([i, d]) => { const p = Q[i].firstElementChild, q = p.getAttribute("d"); p.setAttribute("d", d); return [i, q]; }); }, C.map(([i, r]) => [i, grow(r)]));
    const all = await pix(await pg.screenshot()); if (!cuts(base, all, w, h, Math.round(min * .7)).length) continue;
    await pg.evaluate((L) => { const Q = document.querySelectorAll("clipPath"); for (const [i, d] of L) Q[i].firstElementChild.setAttribute("d", d); }, was);
    for (const [i, r] of C) { const old = await pg.evaluate((i) => document.querySelectorAll("clipPath")[i].firstElementChild.getAttribute("d"), i), set = (d) => pg.evaluate(([i, d]) => document.querySelectorAll("clipPath")[i].firstElementChild.setAttribute("d", d), [i, d]);
      const shot = async (e, side) => { await set(grow(r, e, side)); return cuts(base, await pix(await pg.screenshot()), w, h, min); }; let L = [];
      if ((await shot(14)).length) for (let side = 0; side < 4; side++) { const near = await shot(14, side); if (near.length) L = L.concat(stays(near, await shot(28, side))); } await set(old);   // side by side: an arm can stick out on both
      for (const c of L) { n++; const k = 1080 / w, a = Math.round(c.at * k), p = Math.round(c.from * k), q = Math.round(c.to * k); console.log(`${t.toFixed(2)} s  WARN STRAIGHT_CUT  shot ${idAt(t)}  ${c.dir === "upright" ? `x ${a}, y ${p} to ${q}` : `y ${a}, x ${p} to ${q}`}  a figure ends here in a straight ${c.dir} cut of ${q - p} px (clip "${old}")`); } }
  }
  await br.close(); console.log(`clipcheck: ${n} straight cuts, ${seen} rectangles looked at in ${T.length} pictures`);
}
