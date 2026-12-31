// Folklore stock cast: the SIBLINGS proof (Black-Eyed K2, 21 Dec 2026): stock/siblings.mjs, every move of June + Sam TOGETHER over its whole range at 12 fps, each into the next
// (the move ends in the rest stand, the next one starts there), in the views the film uses. Plain wall + floor, the fine finish ON (SIB_FINE=0 = plain).
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/siblings.mjs     (also armcheck / legcheck --every 0.1, headcheck --fps 12, facecheck.mjs --every 0.1, contactcheck)
//   SIB_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/siblings.mjs [dir]            -> siblings-moves-<tag>.jpg (each move 6 frames, in the cape and without)
//   SIB_STILL="<shot id>:<t s>[:<k>]" node ... [out.jpg]                                  -> one frame, cropped to the pair
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { sib, drawSib, SIB } from "../siblings.mjs";

export const W = 1080, H = 1920, FPS = 12, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const LIGHT = process.env.SIB_FINE === "0" ? undefined : { light: { from: [-0.86, -0.5], col: "#ffb45e", a: 0.4 } };
const june = preset("girl-june", { owner: "june", fine: LIGHT }), sam = preset("boy-sam", { owner: "sam", fine: LIGHT });
const jA = actor(june, { dir: 1 }), sA = actor(sam, { dir: 1 });
const K = 220;   // June's px per head height (the pair fills the frame)
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const shadow = (x, k, w = 1.3) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;

// shots: [id, move, options, k]
export const SHOT_LIST = [
  ["clap90", "clapMouth", { yaw: 90 }],
  ["clap35", "clapMouth", { yaw: 35 }],
  ["tight35", "holdTight", { yaw: 35 }],
  ["tight145", "holdTight", { yaw: 145 }],
  ["tight180", "holdTight", { yaw: 180 }],
  ["self35", "selfClap", { yaw: 35 }],
  ["self0", "selfClap", { yaw: 0, june: true }],
  ["hang", "hangOnArm", { yaw: 35 }],
  ["warm", "warmHand", { yaw: 90 }],
  ["phone", "phoneCall", { yaw: -90 }],
  ["take", "takeRun", { yaw: 90 }],
  ["run", "runHand", { yaw: 90 }, 100],
  ["runGirl", "runHand", { yaw: 90, partner: "girl" }, 100],
];
const SHOTS = SHOT_LIST.map(([id, name, o, k = K]) => ({ id, name, o, k, dur: sib(name, jA, sA, 0, o).dur + 0.3 }));
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +s.end.toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);
export const frameOf = (sh, u, cape) => {
  const s = sib(sh.name, jA, sA, u, sh.o), at = { x: 540, y: FLOOR, k: sh.k, ...(cape ? { cape: { t: u } } : {}) };
  return shadow(540, sh.k) + drawSib(june, sam, s, at);
};

export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  const sh = shotAt(t), u = Math.min(sh.dur - 1e-6, t - sh.at);
  const bg = `<rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${frameOf(sh, u, false)}${label(sh.id, 540, 90, 34)}</svg>`;
}

// ------------------------------------------------------------------------------------------------ stills and the sheet (only when asked: the gates import this file without them)
if (process.env.SIB_STILL || process.env.SIB_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdirSync } = await import("node:fs"), { dirname } = await import("node:path");
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  const shot = async (sh, u, cape, clip) => { resetIds(); logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] }); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>${frameOf(sh, u, cape)}</svg>`;
    await pg.setContent(`<body style="margin:0">${svg}</body>`); return (await pg.screenshot({ type: "jpeg", quality: 88, clip })).toString("base64"); };
  if (process.env.SIB_STILL) {
    const [id, ts, kk] = process.env.SIB_STILL.split(":"), sh = { ...SHOTS.find((q) => q.id === id), ...(kk ? { k: +kk } : {}) }, out = process.argv[2] ?? "/tmp/bek-K2/still.jpg";
    const cl = { x: 90, y: FLOOR - 5.4 * sh.k - 20, width: 900, height: 5.4 * sh.k + 60 };
    const img = await shot(sh, +ts, !!process.env.SIB_CAPE, { x: 0, y: Math.max(0, cl.y), width: W, height: Math.min(H - Math.max(0, cl.y), cl.height) });
    mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, Buffer.from(img, "base64")); console.log(out);
  }
  if (process.env.SIB_SHEET) {   // SIB_SHEET=1: sheets of 4 moves, 6 frames each (SIB_CAPE=1: in Sam's blanket); SIB_SHEET=final: ONE overview, 3 frames per move; dir = argv[2], tag = SIB_TAG
    const dir = process.argv[2] ?? "/tmp/bek-fx-4", tag = process.env.SIB_TAG ?? "v1", fin = process.env.SIB_SHEET === "final", capeOn = !!process.env.SIB_CAPE, nF = fin ? 3 : 6;
    const cellOf = async (sh, u) => { const wc = Math.min(W, 4.2 * sh.k), hc = 5.4 * sh.k + 60, y0 = Math.max(0, FLOOR - 5.4 * sh.k - 20); return shot(sh, u, capeOn, { x: Math.max(0, 540 - wc / 2), y: y0, width: wc, height: Math.min(H - y0, hc) }); };
    const CW = fin ? 133 : 200, CH = fin ? 180 : 275, per = fin ? 3 : 1, cols = fin ? 9 : 6, rowsPer = fin ? 5 : 4, groups = [];
    let cells = "", n = 0;
    for (const [si, sh] of SHOTS.entries()) for (let i = 0; i < nF; i++) {
      const u = Math.min(sh.dur - 0.05, sh.dur * (fin ? 0.25 + 0.25 * i : 0.04 + 0.9 * i / (nF - 1))), img = await cellOf(sh, u), c = n % cols, r = Math.floor((n % (cols * rowsPer)) / cols);
      cells += `<img src="data:image/jpeg;base64,${img}" style="position:absolute;left:${c * CW}px;top:${r * CH}px;width:${CW}px;height:${CH}px;object-fit:contain;background:#d9cfc0;outline:1px solid #888"><div style="position:absolute;left:${c * CW + 3}px;top:${r * CH + 2}px;font:11px sans-serif;color:#222">${i === 0 ? sh.id : ""}</div>`; n++;
      if (n % (cols * rowsPer) === 0 || (si === SHOTS.length - 1 && i === nF - 1)) { groups.push([cells, Math.ceil((n % (cols * rowsPer) || cols * rowsPer) / cols)]); cells = ""; }
    }
    mkdirSync(dir, { recursive: true });
    for (const [gi, [html, rows]] of groups.entries()) {
      const pg2 = await b.newPage({ viewport: { width: cols * CW, height: rows * CH } }), out = fin ? `${dir}/siblings-k2-final.jpg` : `${dir}/siblings-moves-${tag}${capeOn ? "-cape" : ""}-${gi + 1}.jpg`;
      await pg2.setContent(`<body style="margin:0;background:#222">${html}</body>`); await pg2.screenshot({ path: out, type: "jpeg", quality: 88 }); console.log(out); await pg2.close();
    }
  }
  await b.close();
}
