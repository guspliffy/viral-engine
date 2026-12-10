// Rawhead ARM board (Fable, 10 Dec 2026): the long arm + three-fingered hand, 6 beats in their shot cameras with the room, a grey
// stand-in shin on the stairs beats. Lib: legend-rawhead-arm.mjs (usage header there).
//   node tools/svg2d/lib/legend-rawhead-arm-board.mjs      -> out/rawhead/creature/arm-sheet.jpg (6 beats x 5 times, <= 1200 px)
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/legend-rawhead-arm-board.mjs ; node tools/svg2d/armcheck.mjs <same> --every 0.1
// TIMELINE: under 0-4.5 (shot 3), nail 4.5-6.5 (7), pinch 6.5-8.1 (6), strike 8.1-9.3 (20), drag 9.3-10.6 (21), release 10.6-12.6 (25, cut at 2.0 s: FABLE-CHECK 15).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import * as RS from "./legend-rawhead-sets.mjs";
import { LK, threatOf } from "./legend-rawhead-look.mjs";
import * as RA from "./legend-rawhead-arm.mjs";

export const W = 1080, H = 1920, FPS = 30;
const ORDER = ["under", "nail", "pinch", "strike", "drag", "release"];
let at = 0;
export const TIMELINE = ORDER.map((id) => { const e = { id, at, end: at + RA.BEAT_DUR[id] }; at = e.end; return e; });
export const DUR = at;
const CRACK = { under: 0.55, nail: 0.2, pinch: 0.15 };
// grey stand-in shin + foot (Tom's held leg), world cm, drawn between arm.back and arm.front
function shin(c, A) {
  const P = (x, h) => { const z = c.project([x, A[1], h]); return `${z.x.toFixed(1)},${z.y.toFixed(1)}`; }, x = A[0], s = A[2] - 7;
  return `<path d="M${P(x - 2.8, s + 44)}L${P(x - 2.8, s + 3)}L${P(x - 4.2, s)}L${P(x + 14, s)}L${P(x + 15, s + 2.5)}L${P(x + 3.0, s + 7)}L${P(x + 2.8, s + 44)}Z" fill="#8f8d92" stroke="#1a1328" stroke-width="3" stroke-linejoin="round"/>`;
}
// grey stand-in mitten + pale jug piece at the slit (shot 6), world cm; the mitten lets go when the piece is jerked in
function shard(c, t) {
  const { sh0, G } = RA.pinchAt(t, { crack: CRACK.pinch }), P = (p) => { const z = c.project(p); return `${z.x.toFixed(1)},${z.y.toFixed(1)}`; }, o = (q, d) => [q[0] + d[0], q[1] + d[1], q[2] + d[2]];
  const m0 = c.project(o(sh0, [-13, 22, -7])), m1 = c.project(o(sh0, [-4.6, 3.4, -0.8])), th = c.project(o(sh0, [-2.6, 1.6, 1.6]));
  return `<path d="M${m0.x.toFixed(1)},${m0.y.toFixed(1)}L${m1.x.toFixed(1)},${m1.y.toFixed(1)}" stroke="#1a1328" stroke-width="${(7.5 * m1.s + 6).toFixed(1)}" stroke-linecap="round"/><path d="M${m0.x.toFixed(1)},${m0.y.toFixed(1)}L${m1.x.toFixed(1)},${m1.y.toFixed(1)}" stroke="#8f8d92" stroke-width="${(7.5 * m1.s).toFixed(1)}" stroke-linecap="round"/>`
    + `<circle cx="${th.x.toFixed(1)}" cy="${th.y.toFixed(1)}" r="${(2.6 * th.s).toFixed(1)}" fill="#8f8d92" stroke="#1a1328" stroke-width="3"/>`
    + (G[1] < 86 ? "" : `<path d="M${P(o(G, [-2.6, -0.6, -1.3]))}L${P(o(G, [3.2, 2.2, -1.8]))}L${P(o(G, [3.6, 2.6, 1.4]))}L${P(o(G, [0.4, 0.6, 2.3]))}L${P(o(G, [-2.2, -0.4, 1.1]))}Z" fill="#d9cdb4" stroke="#1a1328" stroke-width="3" stroke-linejoin="round"/>`);
}
export function frame(beat, t) {
  const n = RA.BEAT_SHOT[beat], sh = RS.SHOTS[n], T = sh.t + t, u = Math.min(1, t / RA.BEAT_DUR[beat]), c = RS.cam(sh.view, u, sh), crack = CRACK[beat] ?? 0.55;
  RS.resetIds(); RA.resetIds(); LK.mood(threatOf(n, T));
  const r = RS.room(LK, c, T, { crack, lip: 0.6 }), a = RA.arm(LK, c, t, beat, { crack });
  const stairs = ["strike", "drag", "release"].includes(beat), A = [RA.ANKLE0[0] + RA.tugOffset(beat, t)[0], RA.ANKLE0[1], RA.ANKLE0[2] + RA.tugOffset(beat, t)[2]];
  const body = stairs ? `${r.back}${r.inside}${r.leaf}${a.back}${shin(c, A)}${a.front}${r.front}` : `${r.back}${r.inside}${a.back}${r.leaf}${beat === "pinch" ? shard(c, t) : ""}${a.front}${r.front}`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${body}${LK.grade()}${LK.vignette()}</svg>`, a };
}
export function draw(t) {
  let i = TIMELINE.length - 1; while (i > 0 && t < TIMELINE[i].at - 1e-9) i--;
  const b = TIMELINE[i];
  return frame(b.id, Math.min(t - b.at, b.end - b.at - 1 / FPS)).svg;
}
export const SHEET_T = { under: [0.5, 1.2, 2.2, 3.5, 4.4], nail: [0.5, 1.1, 1.18, 1.4, 1.9], pinch: [0.3, 0.6, 0.8, 0.93, 1.4], strike: [0.2, 0.42, 0.53, 0.7, 1.1], drag: [0.2, 0.5, 0.6, 0.75, 1.2], release: [0.3, 0.65, 1.2, 1.7, 1.95] };
async function sheet() {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const out = "/home/user/viral-engine/out/rawhead/creature"; mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (html, w, h, file) => { const pg = await b.newPage({ viewport: { width: w, height: h } }), tmp = mkdtempSync(`${tmpdir()}/rha-`) + "/p.html";
    writeFileSync(tmp, `<body style="margin:0;background:#000">${html}</body>`); await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await pg.close(); };
  const CW = 238, CH = 180, cells = [];
  for (const id of ORDER) for (const t of SHEET_T[id]) {   // crop round the hand (px.tip / px.W), 1 cell = a 4:3 window
    const fr = frame(id, t), p = fr.a.px, cx = ((p.W?.[0] ?? p.tip[0]) + p.tip[0]) / 2, cy = ((p.W?.[1] ?? p.tip[1]) + p.tip[1]) / 2, z = { under: 760, nail: 520, pinch: 300, strike: 1000, drag: 760, release: 1000 }[id], file = `${out}/arm-cell-${id}-${t}.jpg`;
    await shot(fr.svg.replace(/viewBox="[^"]*"/, `viewBox="${cx - z / 2} ${cy - z * 0.38} ${z} ${z * CH / CW}"`).replace(`width="${W}" height="${H}"`, `width="${CW}" height="${CH}"`), CW, CH, file);
    cells.push(`<div style="display:inline-block;width:${CW}px;margin:0 2px 2px 0;color:#ddd;font:11px sans-serif"><img src="file://${file}" width="${CW}" height="${CH}" style="display:block">${id} t=${t} (shot ${RA.BEAT_SHOT[id]})</div>`);
  }
  await shot(`<div style="width:1200px;line-height:14px">${cells.join("")}</div>`, 1200, 6 * (CH + 16), `${out}/arm-sheet.jpg`);
  await b.close(); console.log("sheet written", out);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await sheet();
