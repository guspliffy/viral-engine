// Rawhead stock actions, proof board (T-B5b, 10 Dec 2026): N1 stairs, N2 armTo, N3 hideFaceMouth, N4 cling, one shot each, one person on a
// plain wall + floor (no set). Gates:
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/legend-rawhead-actions-board.mjs
//   node tools/svg2d/armcheck.mjs <board> ; node tools/svg2d/legcheck.mjs <board> --every 0.1
//   node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs <board> --every 0.1
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { logSurface } from "./contacts.mjs";
import { torso, project } from "./kit/skeleton.mjs";
import { stairs, stairSurfaces, logStairFeet, armTo, PRESET, hideFaceMouth, cling, drawCling, STAIR, CM } from "./legend-rawhead-actions.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1500;
const mkA = (kind, dir, owner) => actor(makeStock(kind, { owner }), { dir });
const KIDR = mkA("child", 1, "kid"), KIDL = mkA("child", -1, "kid"), ELDR = mkA("elder", 1, "abuela"), ELDL = mkA("elder", -1, "abuela");
const K = { child: 88, elder: 95 };
const near = (A) => (A.dir > 0 ? "R" : "L"), far = (A) => (A.dir > 0 ? "L" : "R");
const tgtOf = (name) => PRESET[name];

const SHOTS = [];
let t0 = 0;
// shot: { id, A, k, x, y, clip, st?: stairs clip (surfaces), wall?: px, tail }
const add = (s) => { const dur = s.clip.dur + (s.tail ?? 0.2); SHOTS.push({ ...s, at: t0, end: t0 + dur }); t0 += dur; };
const place = (A, x, y) => (t, s) => ({ x: x + s.x * K[A.person.kind], y, k: K[A.person.kind] });

// ---- N1 stairs: the flight rises to the right; a descent faces left (dir -1)
const fl = (A, o, x, from = 0) => { const clip = stairs(A, o), R = STAIR.rise / CM[A.person.kind]; return { A, k: K[A.person.kind], x, y: FLOOR - from * R * K[A.person.kind], clip, st: clip }; };
add({ id: "n1.child.up.walk", ...fl(KIDR, { dir: "up", steps: 5 }, 200) });
add({ id: "n1.child.up.run", ...fl(KIDR, { dir: "up", steps: 5, tempo: "run" }, 200) });
add({ id: "n1.child.up.look", ...fl(KIDR, { dir: "up", steps: 5, look: "down" }, 200) });
// child DOWN is not in the film (director 10 Dec): the code path stays in stairs(), the board does not draw it
add({ id: "n1.elder.up", ...fl(ELDR, { dir: "up", steps: 4, rail: "L" }, 200) });
add({ id: "n1.elder.down", ...fl(ELDL, { dir: "down", steps: 4, from: 4, rail: "R" }, 800, 4) });

// ---- N2 armTo: candle carry / high / forward on stand, sit, kneel, stairs (+ run, child only); walk hosts are off the board (a walk turns front-on mid-clip)
const hostOf = { stand: (A) => A.stand(2.4), sit: (A) => A.sit(4.2), kneel: (A) => A.kneel(3.6), stairs: (A) => stairs(A, { dir: "up", steps: 4 }), run: (A) => A.run(2) };
for (const [kind, A, x] of [["child", KIDR, 330], ["elder", ELDR, 330]]) {
  for (const host of ["stand", "sit", "kneel", "stairs", ...(kind === "child" ? ["run"] : [])]) for (const name of ["carry", "high", "forward"]) {
    const h = hostOf[host](A), k = K[kind], y = FLOOR, hx = host === "stairs" ? 200 : x;
    const clip = armTo(A, h, near(A), tgtOf(name), { pose: "hold", ramp: 0.6, place: place(A, hx, y), facing: host === "run" });
    add({ id: `n2.${kind}.${host}.${name}`, A, k, x: hx, y, clip, st: host === "stairs" ? h : null, sit: host === "sit" });
  }
}
{ // shoulder hold on a turning child: the near hand on the far shoulder of a partner stood beside (target = its shoulder, fixed in the world)
  const h = KIDR.turn(), clip = armTo(KIDR, h, near(KIDR), (t, c) => c.add(c.sh, c.dirW([c.d * 0.2, 0.0, 0.0])), { pose: "hold", ramp: 0.6 });
  add({ id: "n2.child.turn.shoulder", A: KIDR, k: 88, x: 400, y: FLOOR, clip });
}
{ // hair stroke from a KNEELING elder beside the bed: the hand strokes the sleeper's hair (a point forward of her, bed top just under it)
  const h = ELDR.kneel(4.2);
  const clip = armTo(ELDR, h, near(ELDR), (t, c) => { const w = 0.5 + 0.5 * Math.sin(t * 5); return c.add(c.sh, c.dirW([c.d * (0.55 * c.La + 0.12 * w), -0.5 + 0.05 * w, 0.05])); }, { pose: "open", ramp: 0.4, vmax: 80, place: place(ELDR, 330, FLOOR) });
  add({ id: "n2.elder.kneel.hair", A: ELDR, k: 95, x: 330, y: FLOOR, clip, bed: true });
}
{ // palm on a wall, kneeling child: the wall sits at the hand's reach (set from the clip's mid pose)
  const h = KIDR.kneel(3.6), tg = (t, c) => c.add(c.sh, c.dirW([c.d * 0.75 * c.La, -0.15, 0.05]));
  const clip = armTo(KIDR, h, near(KIDR), tg, { pose: "palm", ramp: 0.4, place: place(KIDR, 330, FLOOR) });
  add({ id: "n2.child.kneel.wall", A: KIDR, k: 88, x: 330, y: FLOOR, clip, wall: "auto" });
}
// ---- N3 hideFaceMouth on a sitting child
add({ id: "n3.child.sit.mouth", A: KIDR, k: 88, x: 400, y: FLOOR, clip: hideFaceMouth(KIDR, { host: KIDR.sit(4.2) }), sit: true });
// ---- N4 cling: one run 0 -> 1 (auto) then frozen frames
const CL = { x: 330, y: 1000, k: 88 };
add({ id: "n4.cling.auto", A: KIDR, ...CL, clip: cling(KIDR, {}), cling: true });
for (const d of [0, 0.25, 0.5, 0.75, 1]) add({ id: `n4.cling.${d}`, A: KIDR, ...CL, clip: cling(KIDR, { drag: d, dur: 0.4 }), cling: true, tail: 0 });

export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: +s.at.toFixed(3), end: +s.end.toFixed(3) }));
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

const INK = "#1a1018";
const line = (a, b, col, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
function stairsSvg(surf, k) {
  let s = "";
  for (const e of surf) s += `<polygon points="${e.a[0].toFixed(1)},${e.a[1].toFixed(1)} ${e.b[0].toFixed(1)},${e.b[1].toFixed(1)} ${e.b[0].toFixed(1)},${FLOOR} ${e.a[0].toFixed(1)},${FLOOR}" fill="#4a3426" stroke="${INK}" stroke-width="3"/>` + line(e.a, e.b, "#a07850", 6);
  return s;
}
export function draw(t) {
  resetIds();
  const sh = shotAt(t), u = Math.min(t - sh.at, sh.clip.dur), st = play(u, sh.clip), k = sh.k, at = { x: sh.x + st.x * k, y: sh.y, k, yaw: st.yaw };
  let g = `<rect width="${W}" height="${H}" fill="#241a26"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#33262c"/>`;
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  let fig;
  if (sh.st) {
    const surf = stairSurfaces(sh.st, { x: sh.x, y: sh.y, k }, st.yaw);
    g += stairsSvg(surf.filter((e) => e.id !== "floor"), k);
    const rl = sh.st.rail;
    if (rl && sh.id.startsWith("n1")) { const z0 = sh.st.info.bz0 - 0.3, z1 = sh.st.info.zn(sh.st.info.steps + 1); g += line(project([0, rl(z0), z0], { x: sh.x, y: sh.y, k }, st.yaw), project([0, rl(z1), z1], { x: sh.x, y: sh.y, k }, st.yaw), "#c9b08a", 7); }
  }
  if (sh.sit) { const sw = sh.A.seatW(), cx = sh.x + sw[0] * k, top = FLOOR - sw[1] * k; g += `<rect x="${(cx - 0.55 * k).toFixed(1)}" y="${top.toFixed(1)}" width="${(1.1 * k).toFixed(1)}" height="${(FLOOR - top).toFixed(1)}" fill="#6a4128" stroke="${INK}" stroke-width="3"/>`; }
  if (sh.wall) { const hd = sh.clip.at(sh.clip.dur / 2).pose.hands[near(sh.A)].at, wx = project(hd, { x: sh.x, y: sh.y, k }, st.yaw)[0] + 0.15 * k * sh.A.dir; g += `<rect x="${(sh.A.dir > 0 ? wx : wx - 40).toFixed(1)}" y="${FLOOR - 700}" width="40" height="700" fill="#5a4a50" stroke="${INK}" stroke-width="3"/>`; }
  if (sh.bed) { const hd = sh.clip.at(sh.clip.dur / 2).pose.hands[near(sh.A)].at, hp = project(hd, { x: sh.x, y: sh.y, k }, st.yaw), top = hp[1] + 0.18 * k, bx = hp[0] + 0.1 * k * sh.A.dir; g += `<rect x="${(bx - 1.3 * k).toFixed(1)}" y="${top.toFixed(1)}" width="${(2.6 * k).toFixed(1)}" height="${(FLOOR - top).toFixed(1)}" fill="#5a3a3a" stroke="${INK}" stroke-width="3"/><ellipse cx="${(bx + 0.5 * k * sh.A.dir).toFixed(1)}" cy="${(top - 0.12 * k).toFixed(1)}" rx="${(0.7 * k).toFixed(1)}" ry="${(0.16 * k).toFixed(1)}" fill="#cfc4b0" stroke="${INK}" stroke-width="3"/>`; }
  if (sh.cling) {
    const c = { x: sh.x, y: sh.y, k }, Rr = STAIR.rise / CM.child, run = STAIR.going / CM.child;
    for (let m = -3; m <= 3; m++) { const a = project([0, m * Rr, m * run], c, st.yaw), b = project([0, m * Rr, (m + 1) * run], c, st.yaw); g += `<polygon points="${a[0]},${a[1]} ${b[0]},${b[1]} ${b[0]},${H} ${a[0]},${H}" fill="#4a3426" stroke="${INK}" stroke-width="3"/>` + line(a, b, "#a07850", 6); }
    g += drawCling(sh.A.person, drawStock, st, at, {});
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
  }
  fig = drawStock(sh.A.person, st.pose, sh.st ? at : { ...at, on: "floor" });
  if (sh.st) logStairFeet(sh.A.person, st.pose, at, st.yaw, sh.st);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}${fig}</svg>`;
}
