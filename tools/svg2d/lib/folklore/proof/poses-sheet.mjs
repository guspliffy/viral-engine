// The pose library as a picture (21 Dec 2026): node tools/svg2d/lib/folklore/proof/poses-sheet.mjs <out dir> [group] [yaw,yaw] -> one svg per group
import { writeFileSync, mkdirSync } from "node:fs";
import { preset } from "../stock/presets.mjs";
import { actor } from "../stock/actions.mjs";
import { drawLayered } from "../stock/layers.mjs";
import { resetIds } from "../stock/stock.mjs";
import { POSES, held } from "../stock/poses.mjs";

export function sheet(names, { cast = ["girl-linen", "wife-pine", "man-woodcutter", "abuela-shawl"], yaws = null, k = 34, cols = 8, t = 0.5, each = false } = {}) {
  resetIds(); const cells = []; names.forEach((n, i) => { const who = each ? cast : [cast[i % cast.length]]; for (const w of who) for (const y of yaws ?? [POSES[n].yaw ?? 35]) cells.push([n, w, y]); });
  const W = Math.round(1184 / cols), H = Math.round(k * 7.7 + 24), rows = Math.ceil(cells.length / cols); let g = "";
  cells.forEach(([n, w, y], i) => { const p = preset(w, { owner: w + i, fine: true }), A = actor(p, { dir: 1 }), s = held(A, n, { yaw: y })(t), X = (i % cols) * W, Y = Math.floor(i / cols) * H;
    g += `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${(i + Math.floor(i / cols)) % 2 ? "#cdbb9e" : "#c4b293"}"/><path d="M0,${H - 34}H${W}" stroke="#7a6a50"/>` + drawLayered(p, s.pose, { x: W / 2, y: H - 34, k, yaw: s.Y, on: "f" }) + `<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="13" fill="#2a2030">${n}${yaws || each ? " " + y : ""}</text></svg>`; });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * W}" height="${rows * H}" viewBox="0 0 ${cols * W} ${rows * H}">${g}</svg>`, W: cols * W, H: rows * H };
}
if (process.argv[1]?.endsWith("poses-sheet.mjs")) {
  const [out = "/tmp/poses", group, ys] = process.argv.slice(2); mkdirSync(out, { recursive: true });
  for (const g of group ? [group] : [...new Set(Object.values(POSES).map((q) => q.group))]) writeFileSync(`${out}/${g}.svg`, sheet(Object.keys(POSES).filter((n) => POSES[n].group === g), { yaws: ys?.split(",").map(Number) }).svg);
}
