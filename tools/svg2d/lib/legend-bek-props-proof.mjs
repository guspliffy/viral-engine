// Black-Eyed Children props proof (P1): the scenes of the proof board storyboards/series/legend/black-eyed/proof/shared-props.mjs and the sheet props.jpg.
//   node tools/svg2d/lib/legend-bek-props-proof.mjs [outDir]    -> props.jpg (breath 8 frames over gold + over blue at k 60 / 140 / 380; blanket every state at 3 yaws on stock ghosts; phone 4 states + close-up)
//   Board: makeBoard() -> { W, H, FPS, TIMELINE, DUR, draw(t), AUDIT }; 540 x 960, 12 fps, the states in story order: breath -> cape (walk + turn) -> bundle -> fall -> heap -> wrap -> worn (turn) -> phone x5.
//   AUDIT[frame] = the owners that breathed (the proof of "the two children never": the boy and the girl are on stage and are never in it).
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import * as LB from "./legend-bek-look.mjs";
import * as BP from "./legend-bek-props.mjs";
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { reachTo } from "./folklore/stock/hold.mjs";

export const W = 540, H = 960, FPS = 12, FLOOR = 800;
const { M } = LB;
const june = makeStock("child", { owner: "june", hair: "braids", garment: "jacket", palette: "mustard" }), Aj = actor(june, { dir: 1 });
const sam = makeStock("child", { owner: "sam", hair: "spiky", garment: "nightshirt", palette: "teal" }), As = actor(sam, { dir: 1 });
const girl = makeStock("child", { owner: "girl", hair: "bobFull", garment: "nightshawl", palette: "palenight" }), Ag = actor(girl, { dir: 1 });
const boy = makeStock("child", { owner: "boy", hair: "bowl", garment: "school", palette: "teal" }), Ab = actor(boy, { dir: 1 });
const tint = (p) => { p.colours = LB.person(p.colours); return p; };
[june, sam, girl, boy].forEach(tint);
const bg = (snow = true) => `<rect width="${W}" height="${H}" fill="${M.wall}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${M.floor}"/>` + (snow ? `<rect x="${W / 2}" width="${W / 2}" height="${FLOOR}" fill="${M.snow}"/><rect x="${W / 2}" y="${FLOOR}" width="${W / 2}" height="${H - FLOOR}" fill="${M.snowIn}"/>` : "");
const stateOf = (s) => ({ pose: s.pose, Y: s.yaw ?? s.Y, x: s.x });
const atOf = (s, x0, k) => ({ x: x0 + s.x * k, y: FLOOR, k, yaw: s.Y ?? s.yaw, on: "floor" });
// the time windows (s) in which the body's front is toward us within `lim` deg (a held hand is hidden by the body beyond that: it rests there and comes back: no pop at the profile -> back flip)
const wrapDeg = (y) => ((y + 540) % 360) - 180;
function windows(clips, dur, lim = 100) {
  const W = []; let a = null;
  for (let t = 0; t <= dur + 1e-6; t += 1 / 30) { const ok = Math.abs(wrapDeg(play(Math.min(t, dur), ...clips).yaw)) <= lim; if (ok && a == null) a = t; if (!ok && a != null) { W.push([a, t]); a = null; } }
  if (a != null) W.push([a, Infinity]);
  return W;
}
// hold a hand on a target given by a function of the previous pass (two passes: the body leans a little when the hand reaches)
function reachFix(P, A, s, x0, k, side, holdOf, t, o = {}) {
  let st = stateOf(s);
  const win = o.win ? o.win.find(([a, b]) => t >= a && t <= b) : [-10, Infinity];
  if (!win) return st;
  for (let it = 0; it < 2; it++) {
    const a = BP.ptsOf(P, st.pose, atOf(st, x0, k)), h = holdOf(a), tg = [(h[0] - x0) / k, (FLOOR - h[1]) / k];
    st = reachTo(A, stateOf(s), side, () => tg, { t, t0: win[0] <= 0 ? -10 : win[0], t1: win[1], ramp: 0.4, step: false, ...o.reach });
  }
  return st;
}
const AUDIT = [];
const frameOf = (shots) => (t) => { const sh = shots.find((s) => t < s.at + s.dur) ?? shots.at(-1); return sh.f(Math.min(t - sh.at, sh.dur - 1e-6)); };
const person = (P, st, x0, k) => drawStock(P, st.pose, atOf(st, x0, k));

// ---- scenes (u = seconds from the scene start)
const walkS = As.walk(2), turnS = As.turn();
const S_breath = (u) => {
  LB.mood("lamp"); BP.breathReset();
  const k = 150; let s = bg();
  const who = [[june, Aj, 90, 1], [sam, As, 210, 1], [boy, Ab, 330, 0], [girl, Ag, 450, 0]];
  for (const [P, A, x, br] of who) {
    const st = stateOf(A.stand(3).at(u)), at = atOf(st, x, k), a = BP.ptsOf(P, st.pose, at);
    const mouth = [a.head[0] + 0.1 * k * Math.sin(at.yaw * Math.PI / 180), a.head[1] + 0.38 * k];
    s += drawStock(P, st.pose, at);
    if (br) s += BP.breath(mouth, 10 + 30 * Math.sin(at.yaw * Math.PI / 180), k, u, { owner: P.owner, start: P === june ? 4 : 20, hold: P === june ? 14 : 0, strength: P === june ? 1 : 0.8, seed: P === june ? 2 : 5 });
  }
  AUDIT.push(BP.breathLog());
  return s;
};
const CAPE_WIN = windows([walkS, turnS], walkS.dur + turnS.dur), WORN_WIN = windows([Ag.turn()], Ag.turn().dur);
const CAPE_SIDE = "L";
const S_cape = (u) => {
  LB.mood("lamp"); const k = 175, x0 = 270, dur = walkS.dur + turnS.dur;
  const s0 = play(u, walkS, turnS), sp = play(Math.max(0, u - 1 / FPS), walkS, turnS), hold = (a) => BP.blanket("cape", a, u, { hold: CAPE_SIDE }).at.hold;
  const st = reachFix(sam, As, s0, x0, k, CAPE_SIDE, hold, u, { win: CAPE_WIN });
  const at = atOf(st, x0, k), a = BP.ptsOf(sam, st.pose, at, { hh: 23 }), ap = BP.ptsOf(sam, stateOf(sp).pose, atOf(stateOf(sp), x0, k), { hh: 23 });
  const B = BP.blanket("cape", a, u, { v: BP.velOf(a, ap, 1 / FPS), hold: CAPE_SIDE });
  return bg(false) + B.back + drawStock(sam, st.pose, at) + B.front;
};
const GAP = [300, 470];   // June's fist when she pushes it through the gap
const S_bundle = (u) => {
  LB.mood("lamp"); const k = 170, x0 = 150, s0 = stateOf(Aj.stand(3).at(u));
  const st = reachFix(june, Aj, { ...s0, yaw: 70 }, x0, k, "R", () => GAP, u);
  const at = atOf(st, x0, k), a = BP.ptsOf(june, st.pose, at, { hh: 28 }), B = BP.blanket("bundle", { ...a, hh: 28 }, u, { hand: "R", swing: 7 * Math.min(1, u) });
  return bg() + B.back + drawStock(june, st.pose, at) + B.front;
};
const S_fall = (u) => {
  LB.mood("lamp"); const k = 170, x0 = 150, s0 = stateOf(Aj.stand(3).at(0));
  const st = reachFix(june, Aj, { ...s0, yaw: 70 }, x0, k, "R", () => GAP, 0), at = atOf(st, x0, k), a = BP.ptsOf(june, st.pose, at, { hh: 28 });
  const B = BP.blanket("fall", { ...a, hh: 28 }, u, { p0: GAP, p1: [GAP[0] + 40, FLOOR - 6], u: u / (10 / 30) });
  return bg() + B.back + drawStock(june, st.pose, at) + B.front;
};
const S_heap = (u) => {
  LB.mood("lamp"); const k = 170, x0 = 150, s0 = stateOf(Aj.stand(3).at(u)), st = { ...s0, yaw: 70 }, at = atOf(st, x0, k), a = BP.ptsOf(june, st.pose, at, { hh: 28 });
  const B = BP.blanket("heap", { ...a, hh: 28 }, u, { c: [GAP[0] + 40, FLOOR - 6], size: 1.0 });
  return bg() + B.back + drawStock(june, st.pose, at) + B.front;
};
const S_wrap = (u) => {
  LB.mood("snow"); const k = 160, xj = 170, xg = 360, dur = 2.6, uu = Math.min(1, u / dur);
  const sg = { ...stateOf(play(1.5, Ag.sit(3))), yaw: -35 }, ag = BP.ptsOf(girl, sg.pose, atOf(sg, xg, k), { hh: 23.5 });
  const kn = stateOf(play(2.0, Aj.kneel())), key = { ...kn, yaw: 60 };
  const shL = [ag.sL[0], ag.sL[1] - 0.15 * k], shR = [ag.sR[0], ag.sR[1] - 0.15 * k];
  // June's two hands carry the top corners to the girl's shoulders, then let go
  const rampIn = Math.min(1, uu / 0.5), tgL = [lerp2(xj + 0.55 * k, shL[0], rampIn), lerp2(FLOOR - 1.5 * k, shL[1] + 0.1 * k, rampIn)], tgR = [lerp2(xj + 1.0 * k, shR[0], rampIn), lerp2(FLOOR - 1.7 * k, shR[1] + 0.1 * k, rampIn)];
  let st = key; const tout = 0.62 * dur;
  for (const [side, tg] of [["R", tgR], ["L", tgL]]) st = reachTo(Aj, st, side, () => [(tg[0] - xj) / k, (FLOOR - tg[1]) / k], { t: u, t0: -10, t1: tout + 0.5, ramp: 0.4, step: false });
  const at = atOf(st, xj, k), aj = BP.ptsOf(june, st.pose, at, { hh: 28 }), hands = [aj.handL, aj.handR];
  const B = BP.blanket("wrap", { ...ag, hh: 23.5, sit: true }, u, { u: uu, hands: uu < 0.55 ? hands : [[shL[0], shL[1]], [shR[0], shR[1]]] });
  return bg(false) + `<rect x="0" y="${FLOOR - 8}" width="${W}" height="${H - FLOOR + 8}" fill="${M.snow}"/>` + B.back + drawStock(girl, sg.pose, atOf(sg, xg, k)) + drawStock(june, st.pose, at) + B.front;
};
const lerp2 = (a, b, u) => a + (b - a) * u;
const S_worn = (u) => {
  LB.mood("snow"); const k = 175, x0 = 270, s0 = play(u, Ag.turn()), hold = (a) => BP.blanket("worn", a, u, { free: "L", hold: "R" }).at.hold;
  const st = reachFix(girl, Ag, s0, x0, k, "R", hold, u, { win: WORN_WIN }), at = atOf(st, x0, k), a = BP.ptsOf(girl, st.pose, at, { hh: 23.5 }), B = BP.blanket("worn", a, u, { free: "L", hold: "R" });
  return bg(false) + B.back + drawStock(girl, st.pose, at) + B.front;
};
const view = BP.phoneFront([270, 380], 12);
const S_phone = (mode) => (u) => {
  LB.mood("lamp"); let o = {};
  if (mode === "ring") o = { ring: Math.min(1, u * 4) };
  if (mode === "hand") { const e = Math.min(1, u / 1.2), q = e * e * (3 - 2 * e), h = [lerp2(270, 150, q), lerp2(375, 300, q)]; o = { receiver: { hand: h, ang: lerp2(0, -40, q) } }; }
  if (mode === "dangle") o = { receiver: "dangle", swing: 16 };
  return `<rect width="${W}" height="${H}" fill="${M.wall}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${M.floor}"/>` + (mode === "close" ? BP.phoneClose([270, 420], 700, u, { ang: 84 + 3 * Math.sin(u * 2), cordTo: [60, 940] }) : BP.phone(view, u, { dial: mode === "push" ? "push" : "rotary", ...o }));
};
export function makeBoard() {
  const shots = [
    { id: "breath", dur: 4.0, f: S_breath }, { id: "cape", dur: walkS.dur + turnS.dur, f: S_cape }, { id: "bundle", dur: 1.6, f: S_bundle }, { id: "fall", dur: 0.4, f: S_fall }, { id: "heap", dur: 1.2, f: S_heap },
    { id: "wrap", dur: 2.6, f: S_wrap }, { id: "worn", dur: Ag.turn().dur, f: S_worn }, { id: "phone-hung", dur: 0.8, f: S_phone("hung") }, { id: "phone-ring", dur: 1.6, f: S_phone("ring") }, { id: "phone-hand", dur: 1.8, f: S_phone("hand") },
    { id: "phone-dangle", dur: 1.6, f: S_phone("dangle") }, { id: "phone-push", dur: 0.8, f: S_phone("push") }, { id: "phone-close", dur: 1.4, f: S_phone("close") }];
  let acc = 0; const TL = [];
  for (const s of shots) { TL.push({ id: s.id, at: +acc.toFixed(3), end: +(acc + s.dur).toFixed(3) }); s.at = acc; acc += s.dur; }
  const frame = frameOf(shots);
  return { W, H, FPS, TIMELINE: TL, DUR: +acc.toFixed(3), AUDIT, shots, frame, draw: (t) => { resetIds(); LB.resetIds(); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${frame(t)}</svg>`; } };
}

// ---------------------------------------------------------------- the sheet
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/black-eyed/sheets", { chromium } = createRequire("/opt/node-tools/")("playwright");
  const B = makeBoard(), TL = Object.fromEntries(B.TIMELINE.map((s) => [s.id, s]));
  const at = (id, u) => { resetIds(); LB.resetIds(); return B.shots.find((s) => s.id === id).f(u); };
  const cells = [];   // { svg, w, h, label }
  const wrapSvg = (inner, vb, w, h, bgc = "#6a6470") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}"><rect x="-4000" y="-4000" width="9000" height="9000" fill="${bgc}"/>${inner}</svg>`;
  // breath: 8 frames x (k 60 / 140 / 380) over gold and blue
  const rows = [];
  for (const k of [60, 140, 380]) for (const [bn, col] of [["gold", "#cf8e58"], ["blue", "#2a3c8a"]]) {
    const row = []; for (const f of [3, 6, 9, 12, 18, 26, 36, 46]) { LB.mood("lamp"); LB.resetIds(); const sc = 118 / (1.6 * k), g = `<g transform="translate(14 ${70}) scale(${sc})">${BP.breath([0, 0], -12, k, f / 30, { start: 0, seed: 3 })}</g><circle cx="14" cy="70" r="2" fill="#000"/>`; row.push(wrapSvg(g, "0 0 132 110", 132, 110, col)); }
    rows.push(row);
  }
  // blanket states x 3 yaws
  const brows = [];
  const ghost = (P, A, st, k, x0, y, yaw, hh, kind, o = {}) => {
    LB.mood(o.mood ?? "lamp"); resetIds(); LB.resetIds();
    const s = { ...st, yaw }, hold = (a) => BP.blanket(kind, { ...a, hh }, 0, o).at.hold, x = x0;
    let r = stateOf(s); const hr = o.noHold ? null : "R";
    if (hr) r = reachFix(P, A, s, x, k, hr, hold, 0);
    const att = atOf(r, x, k), a = { ...BP.ptsOf(P, r.pose, att, { hh }), hh }, Bk = BP.blanket(kind, a, 0, o);
    return `<rect x="0" y="${FLOOR}" width="${W}" height="${H}" fill="${M.floor}"/>` + Bk.back + drawStock(P, r.pose, att) + Bk.front;
  };
  for (const [kind, o] of [["cape", {}], ["worn", { free: "L", hold: "R", mood: "snow" }]]) {
    const P = kind === "cape" ? sam : girl, A = kind === "cape" ? As : Ag, hh = kind === "cape" ? 23 : 23.5, st = stateOf(A.rest(0)), row = [];
    for (const yaw of [0, 75, 160]) row.push(wrapSvg(ghost(P, A, st, 200, 270, FLOOR, yaw, hh, kind, o), "20 200 500 640", 150, 192));
    brows.push(row);
  }
  const mk = (kind, o, vb) => { LB.mood("lamp"); resetIds(); LB.resetIds(); const a = { k: 170, hh: 28, yaw: 0, floor: FLOOR, pelvis: [270, FLOOR], sL: [200, 500], sR: [340, 500], neck: [270, 480], handR: [300, 470], wrR: [290, 440], elbR: [280, 400] }, Bk = BP.blanket(kind, a, 0.3, o); return wrapSvg(`<rect y="${FLOOR}" width="${W}" height="200" fill="${M.floor}"/>` + Bk.back + Bk.front, vb, 150, 192); };
  brows.push([mk("bundle", { grip: [300, 470] }, "70 380 460 590"), mk("fall", { p0: [300, 470], p1: [340, 790], u: 0.45 }, "70 380 460 590"), mk("fall", { p0: [300, 470], p1: [340, 790], u: 0.8 }, "70 380 460 590")]);
  brows.push([mk("heap", { c: [270, 780], pitch: 20 }, "70 480 460 420"), mk("heap", { c: [270, 780], pitch: 28 }, "70 480 460 420"), mk("heap", { c: [270, 780], pitch: 36, size: 1.2 }, "70 480 460 420")]);
  const wr = []; for (const uu of [0.3, 0.6, 1]) { const tt = uu * 2.6; LB.mood("snow"); wr.push(wrapSvg(at("wrap", tt), "0 300 540 560", 150, 156)); }
  brows.push(wr);
  const ph = [wrapSvg(at("phone-hung", 0.2), "60 120 420 520", 150, 186), wrapSvg(at("phone-ring", 0.5), "60 120 420 520", 150, 186), wrapSvg(at("phone-hand", 1.7), "60 120 420 520", 150, 186), wrapSvg(at("phone-dangle", 0.8), "60 120 420 520", 150, 186), wrapSvg(at("phone-push", 0.2), "60 120 420 520", 150, 186), wrapSvg(at("phone-close", 0.5), "0 100 540 760", 150, 210)];
  const html = [`<div style="display:grid;grid-template-columns:repeat(8,132px);gap:2px">${rows.flat().map((s) => s).join("")}</div>`, `<div style="display:flex;gap:2px;flex-wrap:wrap;margin-top:6px">${brows.flat().join("")}</div>`, `<div style="display:flex;gap:2px;margin-top:6px">${ph.join("")}</div>`].join("");
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1250 } });
  await pg.setContent(`<body style="margin:0;background:#222">${html}</body>`);
  const stamp = process.argv[3] ?? "v1";
  const tmp = `/tmp/bek-p1/props-${stamp}.png`; await pg.screenshot({ path: tmp, fullPage: true }); await b.close();
  const { execFileSync } = await import("node:child_process"); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-vf", "scale=1200:1200:force_original_aspect_ratio=decrease", "-q:v", "3", `${OUT}/props-${stamp}.jpg`]);
  console.log(`${OUT}/props-${stamp}.jpg`);
}
