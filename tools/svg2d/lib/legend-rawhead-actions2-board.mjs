// Rawhead stock actions round 2, proof board (T-B5e, 10 Dec 2026): N3 hideFaceMouth (sitting child) and N4 cling (auto run + drag 0..1 frozen
// frames) on a plain wall + the flight. Gates (the .limb-warns.txt next to this file holds the "intended" lines):
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/legend-rawhead-actions2-board.mjs
//   node tools/svg2d/armcheck.mjs <board> ; node tools/svg2d/legcheck.mjs <board> --every 0.1
//   node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs <board> --every 0.1
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { logSurface } from "./contacts.mjs";
import { project } from "./kit/skeleton.mjs";
import { hideFaceMouth, cling, drawCling, CLING } from "./legend-rawhead-actions2.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1500;
const KIDR = actor(makeStock("child", { owner: "kid" }), { dir: 1 });
const SHOTS = [];
let t0 = 0;
const add = (s) => { const dur = s.clip.dur + (s.tail ?? 0.2); SHOTS.push({ ...s, at: t0, end: t0 + dur }); t0 += dur; };

add({ id: "n3.child.sit.mouth", k: 88, x: 400, y: FLOOR, clip: hideFaceMouth(KIDR, { host: KIDR.sit(4.2) }), sit: true });
const YAW = +(process.env.YAW ?? 60);
const CL = { x: 640, y: 1250, k: 150 };   // figure origin = tread-5 top; k 150 px/hh (the cling cut-in is a close shot)
add({ id: "n4.cling.auto", ...CL, clip: cling(KIDR, { yaw: YAW }), cling: true });
for (const d of [0, 0.25, 0.5, 0.75, 1]) add({ id: `n4.cling.${d}`, ...CL, clip: cling(KIDR, { drag: d, dur: 0.4, yaw: YAW }), cling: true, tail: 0 });

export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: +s.at.toFixed(3), end: +s.end.toFixed(3) }));
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

const INK = "#1a1018";
const line = (a, b, col, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
export function draw(t) {
  resetIds();
  const sh = shotAt(t), u = Math.min(t - sh.at, sh.clip.dur), st = play(u, sh.clip), k = sh.k, at = { x: sh.x + st.x * k, y: sh.y, k, yaw: st.yaw };
  let g = `<rect width="${W}" height="${H}" fill="#241a26"/>`;
  const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`;
  if (sh.cling) {
    const c = { x: sh.x, y: sh.y, k }, { R, run } = CLING;
    for (let m = -4; m <= 4; m++) {   // tread m: top at y = m*R, nosing at z = (m+1)*run - run... tread 5 top y 0 spans z -run..0, tread 6 top y R spans 0..run
      const a = project([0, m * R, (m - 1) * run], c, st.yaw), b = project([0, m * R, m * run], c, st.yaw), z = project([0, (m - 1) * R, m * run], c, st.yaw);
      g += `<polygon points="${a[0]},${a[1]} ${b[0]},${b[1]} ${b[0]},${H} ${a[0]},${H}" fill="#4a3426" stroke="${INK}" stroke-width="3"/>` + line(a, b, "#a07850", 6) + line(b, z, "#2a1c16", 3);
    }
    const cs = sh.clip.at(u);
    g += drawCling(KIDR.person, drawStock, cs, { x: sh.x, y: sh.y, k }, {});
    return svg(g);
  }
  g += `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#33262c"/>`;
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  if (sh.sit) { const sw = KIDR.seatW(), cx = sh.x + sw[0] * k, top = FLOOR - sw[1] * k; g += `<rect x="${(cx - 0.55 * k).toFixed(1)}" y="${top.toFixed(1)}" width="${(1.1 * k).toFixed(1)}" height="${(FLOOR - top).toFixed(1)}" fill="#6a4128" stroke="${INK}" stroke-width="3"/>`; }
  return svg(g + drawStock(KIDR.person, st.pose, { ...at, on: "floor" }));
}
