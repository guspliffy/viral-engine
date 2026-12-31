// Stock feet proof (base v2, T5, 11 Dec 2026): walkTo, onSurface, stairs (stock/feet.mjs). A plain floor, one person per shot:
//   1 woman walks 3 hh and stops   2 man stands on a cart that rolls 2 hh then stops (feet locked to the deck)
//   3 child climbs DOWN 6 stairs with the rail   4 elder walks 1.5 hh with her slow cycle
//   node tools/svg2d/lib/folklore/stock/proof/feet-board.mjs [--strip]   -> prints the foot numbers; --strip writes feet-strip.png
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/feet-board.mjs     (and armcheck / legcheck / contactcheck / facecheck)
import { logSurface } from "../../../contacts.mjs";
import { makeStock, drawStock, resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { walkTo, onSurface, stairs, stairGeom, logStairs, shadowX } from "../feet.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const mk = (kind, owner, dir, x, k) => { const person = makeStock(kind, { owner }); return { person, A: actor(person, { dir }), x, k }; };
const standAt = (A, x, dur) => ({ name: "stand", dur, at: (t) => ({ ...A.rest(t), x }) });

const WOMAN = mk("woman", "ana", 1, 200, 88), MAN = mk("man", "tomas", 1, 280, 84), CHILD = mk("child", "kid", 1, 260, 88), ELDER = mk("elder", "abuela", 1, 300, 95);
// 1 walk 3 hh
const woman = WOMAN, wTo = walkTo(woman.A, woman.A.rest(0), 3);
const wClip = [standAt(woman.A, 0, 0.6), wTo, standAt(woman.A, wTo.at(wTo.dur).x, 0.9)];
// 2 cart: deck top 0.55 hh, rolls 2 hh between 0.8 and 3.2 s with a small creak
const CART_TOP = 0.55, ROLL = [0.8, 3.2];
const cartOff = (t) => { const e = Math.min(1, Math.max(0, (t - ROLL[0]) / (ROLL[1] - ROLL[0]))), s = e * e * (3 - 2 * e); return [2 * s, 0.012 * Math.sin(2 * Math.PI * 4 * e) * Math.sin(Math.PI * e)]; };
const cart = onSurface(MAN.A.stand(4.4), cartOff, { id: "cart", top: CART_TOP, k: MAN.k, origin: [MAN.x, FLOOR], span: [-1.1, 1.1] });
// 3 stairs down with the rail (geometry the clip uses, built here to draw it and to put the rail one hand-height above the pitch line)
const SC = { rise: 0.25, run: 0.35, n: 6, dir: "down" };
const geom = stairGeom({ ...SC, sd: CHILD.A.dir, x0: 0 });
const handY = CHILD.A.rest(0).pose.hands.R.at[1], RAIL = geom.rail(handY + 0.1);
const sClip = stairs(CHILD.A, SC, { rail: RAIL, k: CHILD.k, origin: [CHILD.x, FLOOR] });
const sAll = [onSurface(standAt(CHILD.A, 0, 0.5), () => [0, 0], { id: "tread0", top: geom.H(0) }), sClip, standAt(CHILD.A, sClip.at(sClip.dur).x, 0.9)];
// 4 elder 1.5 hh
const eTo = walkTo(ELDER.A, ELDER.A.rest(0), 1.5);
const eClip = [standAt(ELDER.A, 0, 0.6), eTo, standAt(ELDER.A, eTo.at(eTo.dur).x, 0.9)];

const SHOTS = [
  { id: "walk.woman", m: woman, clips: wClip, crop: [0, 980, 560, 640] },
  { id: "cart.man", m: MAN, clips: [cart], cart: true, crop: [40, 980, 560, 640] },
  { id: "stairs.child", m: CHILD, clips: sAll, stairs: true, crop: [120, 980, 560, 640] },
  { id: "walk.elder", m: ELDER, clips: eClip, crop: [120, 980, 560, 640] },
];
export const TIMELINE = [];
let t0 = 0;
for (const s of SHOTS) { s.dur = s.clips.reduce((a, c) => a + c.dur, 0); s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +s.at.toFixed(3), end: +s.end.toFixed(3) }); t0 = s.end; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

const px = (m, x) => m.x + x * m.k;
function cartSvg(t, m) {
  const [dx, dy] = cartOff(t), k = m.k, ink = "#2a1c22", top = FLOOR - (CART_TOP + dy) * k, x0 = px(m, dx - 1.1), x1 = px(m, dx + 1.1), r = 0.27 * k, wy = FLOOR - r;
  let s = `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${0.1 * k}" fill="#8a5a3a" stroke="${ink}" stroke-width="3"/><rect x="${x0 + 4}" y="${top + 0.1 * k}" width="${x1 - x0 - 8}" height="${wy - top - 0.1 * k}" fill="#6a4128" stroke="${ink}" stroke-width="3"/>`;
  for (const wx of [px(m, dx - 0.65), px(m, dx + 0.65)]) { const a = (dx * k / r) * 57.3; s += `<g transform="translate(${wx} ${wy}) rotate(${a})"><circle r="${r}" fill="#4a3322" stroke="${ink}" stroke-width="3"/><line x1="${-r}" x2="${r}" stroke="#b99c78" stroke-width="4"/><line y1="${-r}" y2="${r}" stroke="#b99c78" stroke-width="4"/></g>`; }
  return s;
}
function stairsSvg(m) {
  const k = m.k, ink = "#2a1c22";
  let s = "";
  for (const l of geom.levels) { const a = Math.max(px(m, l.a), -50), b = Math.min(px(m, l.b), W + 50); s += `<rect x="${a}" y="${FLOOR - l.y * k}" width="${b - a}" height="${l.y * k}" fill="#a0845e" stroke="${ink}" stroke-width="3"/>`; }
  const [x0, y0, x1, y1] = RAIL;
  s += `<line x1="${px(m, x0)}" y1="${FLOOR - y0 * k}" x2="${px(m, x1)}" y2="${FLOOR - y1 * k}" stroke="${ink}" stroke-width="9"/><line x1="${px(m, x0)}" y1="${FLOOR - y0 * k}" x2="${px(m, x1)}" y2="${FLOOR - y1 * k}" stroke="#c9a46a" stroke-width="5"/>`;
  for (const [x, y] of [[x0, y0], [x1, y1]]) s += `<line x1="${px(m, x)}" y1="${FLOOR - y * k}" x2="${px(m, x)}" y2="${FLOOR - (y - 1.1) * k}" stroke="${ink}" stroke-width="6"/>`;
  return s;
}
// the state of the shot's person at t
export function people(t) {
  const sh = shotAt(t); let u = t - sh.at;
  return [{ sh, m: sh.m, s: play(u, ...sh.clips), u }];
}
export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  let fig = "", back = "";
  for (const { sh, m, s, u } of people(t)) {
    const x = px(m, s.x);
    if (sh.stairs) { back += stairsSvg(m); logStairs(geom, sClipState(u), { k: m.k, origin: [m.x, FLOOR], owner: m.person.owner }); }
    else if (sh.cart) back += cartSvg(u, m);
    fig += (sh.stairs ? "" : `<ellipse cx="${px(m, shadowX(s)).toFixed(1)}" cy="${FLOOR}" rx="${(0.9 * m.k).toFixed(1)}" ry="${(0.1 * m.k).toFixed(1)}" fill="#000" opacity="0.2"/>`) + drawStock(m.person, s.pose, { x, y: FLOOR, k: m.k, yaw: s.yaw, on: sh.cart ? "cart" : sh.stairs ? undefined : "floor" });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#e9dcc6"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#b99c78"/>${back}${fig}</svg>`;
}
// the raw state of the stairs shot at its local time (feet in figure space, for logStairs)
function sClipState(u) { let t0 = 0; for (const c of sAll) { if (u < t0 + c.dur || c === sAll.at(-1)) return c.at(Math.min(Math.max(u - t0, 0), c.dur)); t0 += c.dur; } }

// ---- run directly: the foot numbers, and --strip
if (process.argv[1]?.endsWith("feet-board.mjs")) {
  console.log(`walkTo woman: ${JSON.stringify(wTo.info)}  dur ${wTo.dur.toFixed(2)} s`);
  console.log(`walkTo elder: ${JSON.stringify(eTo.info)}  dur ${eTo.dur.toFixed(2)} s`);
  console.log(`stairs child: ${JSON.stringify(sClip.info)} dur ${sClip.dur.toFixed(2)} s; end x ${geom.xL.toFixed(2)} hh; rail ${RAIL.map((v) => v.toFixed(2))}`);
  // own foot checks (figure state, every 1/30 s): planted world x constant while planted; planted foot y on its level; end spots
  const { Ry, mv } = await import("../../../kit/skeleton.mjs");
  const W3 = (s, S) => { const f = s.pose.feet[S], q = mv(Ry(s.Y + (s.pose.yaw ?? 0)), f.ball); return [q[0] + s.x, q[1], q[2], f.planted !== false]; };
  for (const [name, clip] of [["woman", wTo], ["elder", eTo], ["stairs", sClip]]) {
    let slide = 0, prev = null, maxY = 0;
    for (let f = 0; f <= clip.dur * 30; f++) {
      const s = clip.at(Math.min(f / 30, clip.dur)), cur = { L: W3(s, "L"), R: W3(s, "R") };
      if (prev) for (const S of ["L", "R"]) if (prev[S][3] && cur[S][3]) slide = Math.max(slide, Math.hypot(cur[S][0] - prev[S][0], cur[S][2] - prev[S][2]));
      if (name === "stairs") for (const S of ["L", "R"]) if (cur[S][3]) { const y = cur[S][1], d = Math.min(...geom.levels.map((l) => Math.abs(l.y - y))); maxY = Math.max(maxY, d); }
      prev = cur;
    }
    const e = clip.at(clip.dur);
    console.log(`${name}: max planted-foot move per frame ${slide.toFixed(4)} hh; ${name === "stairs" ? `max planted foot off its tread ${maxY.toFixed(4)} hh; ` : ""}ends at x ${e.x.toFixed(3)} hh`);
  }
  // shadow check (F1): the floor shadow's centre x within 0.25 hh of the mean foot x (heel-toe middle of both feet) at every 1/30 s frame of the walk/cart shots
  globalThis.__LEGLOG = [];
  for (const sh of SHOTS.filter((q) => !q.stairs)) {
    let worst = 0, at = 0;
    for (let f = 0; f <= sh.dur * 30; f++) {
      const t = Math.min(sh.at + f / 30, sh.end - 1e-4); globalThis.__LEGLOG.length = 0;
      const svg = draw(t), m = sh.m, cx = +svg.match(/<ellipse cx="([-\d.]+)" cy="1580"/)?.[1], legs = globalThis.__LEGLOG;
      if (legs.length < 2) continue;
      const d = Math.abs(cx - legs.reduce((a, l) => a + (l.heel[0] + l.toe[0]) / 2, 0) / legs.length) / m.k;
      if (d > worst) { worst = d; at = t - sh.at; }
    }
    console.log(`shadow ${sh.id}: max |shadow x - mean foot x| ${worst.toFixed(3)} hh (at ${at.toFixed(2)} s; limit 0.25)`);
  }
  globalThis.__LEGLOG = undefined;
  if (process.argv.includes("--strip")) await strip();
}

async function strip() {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os");
  const N = 7, CW = 300, S = CW / 560, CH = Math.round(640 * S);
  let imgs = "";
  for (const sh of SHOTS) for (let i = 0; i < N; i++) {
    const t = Math.min(sh.at + (sh.dur * i) / (N - 1), sh.end - 1e-4), [cx, cy, cw, ch] = sh.crop;
    const svg = draw(t).replace(/viewBox="[^"]*"/, `viewBox="${cx} ${cy} ${cw} ${ch}"`).replace(/width="1080" height="1920"/, `width="${CW}" height="${CH}"`);
    imgs += `<img width="${CW}" height="${CH}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`;
  }
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const OUT = "/mnt/project-files/videos/folklore-legend/base-v2/proof";
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: CW * N, height: CH * SHOTS.length } });
  const tmp = mkdtempSync(`${tmpdir()}/feet-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0;display:grid;grid-template-columns:repeat(${N},${CW}px);gap:0;line-height:0">${imgs}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
  await pg.screenshot({ path: `${OUT}/feet-strip.png` }); await b.close();
  console.log(`${OUT}/feet-strip.png`);
}
