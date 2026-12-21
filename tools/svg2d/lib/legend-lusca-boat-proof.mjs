// The Lusca: BOAT PROOF (B3). node tools/svg2d/lib/legend-lusca-boat-proof.mjs [--only A|B] [--out <dir>]  -> boatA.jpg, boatB.jpg (long edge <= 1200; default dir /mnt/project-files/videos/folklore-legend/lusca/sheets).
//   A = the boat in every view with two grey stock sitters between back and front; B = every prop at hero size, the oar stroke in 8 phases (grips ringed), the rope in every mode at k 60 / 120 / 220, wrist loops, between(), anchor line.
import * as LU from "./legend-lusca-look.mjs";
import { camera } from "./legend-lusca-plan.mjs";
import { boat, oars, lantern, knife, anchorLine, netHeap, bucket, fish, drawFish, frame, settle } from "./legend-lusca-boat.mjs";
import { limbsOf } from "./legend-joro-thread.mjs";
import * as R from "./legend-lusca-rope.mjs";
const { rope, wristLoop, between } = R;
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { reachTo, holdProp } from "./folklore/stock/hold.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const f1 = (v) => Math.round(v * 10) / 10, TMP = process.env.TMPDIR || "/tmp";
const BG = () => LU.M.waterMid;

// grey sitters: the boy on the stern seat (faces the bow, leaning on nothing), Papa on the middle seat facing the STERN
function sitters(b, t = 2) {
  const Q = b.Q; let s = "";
  for (const [kind, seat, face] of [["child", "seatStern", [1, 0, 0]], ["man", "seatMid", [-1, 0, 0]]]) {
    const person = makeStock(kind, { owner: "g" + kind }), A = actor(person, { dir: 1 }), st = play(t, A.sit()), a = b.at(seat), sc = Q.P([seat === "seatStern" ? -110 : 10, 0, 24]);
    const c = Q.bp([seat === "seatStern" ? -110 : 10, 0, 24]), c2 = Q.bp([(seat === "seatStern" ? -110 : 10) + face[0] * 50, 0, 24]);
    const q0 = Q.cam.project(c), q1 = Q.cam.project(c2), dx = q1.x - q0.x, dd = (Q.dep(c2) - Q.dep(c)) / 50;
    let yaw = Math.atan2(dx / (q0.s * 50 || 1), -dd) * 57.3; if (Math.abs(yaw) < 35) yaw = yaw < 0 ? -35 : 35;
    s += drawStock(person, st.pose, { x: a.x + st.x * a.k, y: a.y + person.fig.P.knee * a.k, k: a.k, yaw, on: "floor" });
  }
  return s.replace(/#([0-9a-fA-F]{6})/g, (m, h) => { const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), g = Math.round(0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]).toString(16).padStart(2, "0"); return "#" + g + g + g; });
}
const cell = (id, w, h, sc, inner) => `<clipPath id="cc${id}"><rect width="1080" height="1920"/></clipPath><g transform="scale(${sc})"><g clip-path="url(#cc${id})"><rect width="1080" height="1920" fill="${BG()}"/>${inner}</g></g>`;
function boatCell(view, pose, o = {}) {
  const dx = o.dx ?? pose.x ?? 0, dy = o.dy ?? pose.y ?? 0, cam = camera(view, { dx, dy }), b = boat(cam, pose, 0.4, o);
  return b.back + b.inside + (o.people === false ? "" : b.sit(sitters(b))) + b.front + (o.oars ? (() => { const r = oars(cam, pose, 0.3); return r.back + r.front; })() : "") + b.glow;
}
export function sheetA(img) {
  const W = 192, H = 341, sc = W / 1080, cells = [];
  const P = (pitch, roll = 0, x = 0) => settle({ x, y: 0, h: 0, pitch, roll });
  for (const p of [-80, -35, 0, 35, 80]) cells.push(["BOAT-S p" + p, () => boatCell("BOAT-S", P(p))]);
  cells.push(["BOAT-S roll 22", () => boatCell("BOAT-S", P(0, 22))]);
  cells.push(["BOAT-A p0", () => boatCell("BOAT-A", P(0))], ["BOAT-A p35", () => boatCell("BOAT-A", P(35))], ["BOAT-B p0", () => boatCell("BOAT-B", P(0))], ["BOAT-B p-35", () => boatCell("BOAT-B", P(-35))], ["UNDER p0", () => boatCell("UNDER", P(0), { people: false })], ["HIGH p0", () => boatCell("HIGH", P(0))]);
  cells.push(["RIM p-80", () => boatCell("RIM", settle({ x: 745, y: 0, pitch: -80 }), { dx: 0 })], ["SHAFT sinking p60", () => boatCell("SHAFT", settle({ x: 0, y: 0, pitch: 60, h: -260 }), { people: false })], ["SPLIT p0", () => boatCell("SPLIT", P(0), { dx: -30 })]);
  let s = "", i = 0;
  for (const [lab, fn] of cells) { LU.resetIds(); resetIds(); LU.mood("lantern"); const x = (i % 6) * W, y = Math.floor(i / 6) * H; let g = ""; try { g = fn(); } catch (e) { g = `<text x="20" y="200" font-size="40" fill="#f00">${e.message.slice(0, 40)}</text>`; console.error(lab, e.stack.split("\n").slice(0, 3).join(" | ")); }
    s += `<g transform="translate(${x},${y})">${cell("a" + i, W, H, sc, g)}<text x="3" y="${H - 4}" font-size="11" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${lab}</text></g>`; i++; }
  const x = 3 * W, y = 2 * H;
  s += `<g transform="translate(${x},${y})"><image href="data:image/jpeg;base64,${img}" width="${W}" height="${H}"/><text x="3" y="${H - 4}" font-size="11" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">key-I1</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${6 * W}" height="${3 * H}">${LU.defs()}${s}</svg>`;
}
// ---------------------------------------------------------------- sheet B
const hero = (C, yaw, pitch, F, cx, cy) => ({ C, yaw, pitch, F, cx, cy });
export function sheetB() {
  LU.resetIds(); resetIds(); LU.mood("lantern");
  const W = 1200, HT = 1200; let s = `<rect width="${W}" height="${HT}" fill="${LU.M.waterMid}"/>`, n = 0;
  const tag = (x, y, t) => `<text x="${x}" y="${y}" font-size="12" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${t}</text>`;
  const clip = (x, y, w, h, inner, lab) => `<clipPath id="k${n}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0002"/><g clip-path="url(#k${n++})">${inner}</g>` + (lab ? tag(x + 4, y + h - 5, lab) : "");
  const aim = (C, at, F, cx, cy) => { const dx = at[0] - C[0], dy = at[1] - C[1], hz = Math.hypot(dx, dy); return camera({ C, yaw: Math.atan2(dy, dx) * 180 / Math.PI, pitch: Math.atan2(C[2] - at[2], hz) * 180 / Math.PI, F, cx, cy }); };
  const cam1 = (X, F, cx, cy) => aim([X, 300, 150], [X, 0, 22], F, cx, cy);
  const row1 = [["net heap", (Q) => netHeap(Q), 126, 900], ["bucket", (Q) => bucket(Q, { fish: 3 }), 68, 1700], ["bucket tip 35 slid 8", (Q) => bucket(Q, { tip: 35, slide: 8, fish: 3 }), 68, 1700]];
  row1.forEach(([lab, fn, X, F], i) => { LU.resetIds(); const cam = cam1(X, F, 100 + i * 200, 125), Q = frame(cam, { x: 0, y: 0, h: 0 }); s += clip(i * 200, 0, 200, 250, fn(Q), lab); });
  [0, 35, -35].forEach((tl, i) => { const cam = cam1(70, 800, 700 + i * 200, 125), Q = frame(cam, { x: 0, y: 0, h: 0 }); s += clip(600 + i * 200, 0, 200, 250, drawFish(Q, fish(undefined, tl, 0.2 + i * 0.13)), `6 fish tilt ${tl}`); });
  [0.15, 0.6, 1].forEach((L, i) => { const at = { x: 100 + i * 200, y: 330, k: 170 }, lt = lantern(at, 0.2 * i, { hook: { x: at.x, y: at.y - 22 * 170 / 25.5 }, light: L, seed: 3 + i }); s += clip(i * 200, 250, 200, 230, lt.glow + lt.body, `lantern light ${L}`); });
  s += clip(600, 250, 200, 230, knife(9).draw(700, 400, 20), "knife bare, k 9") + clip(800, 250, 200, 230, knife(9, { sheath: true }).draw(900, 400, 0), "knife in sheath");
  { const cam = aim([260, 330, 110], [205, 0, 40], 800, 100, 110), pose = { x: 0, y: 0, h: 0, pitch: 0 }; LU.resetIds(); const b = boat(cam, pose, 0, { cargo: false }); s += clip(1000, 250, 200, 230, `<g transform="translate(1000,250)">${b.back}${b.inside}${b.front}${anchorLine(cam, pose, 0.2, { mode: "taut", to: [320, 40, -300] })}</g>`, "anchor taut"); }
  for (let i = 0; i < 8; i++) {
    const cam = aim([30, 450, 330], [30, 0, 40], 380, 150, 100), pose = { x: 0, y: 0, h: 0, pitch: 0, roll: 0 }, u = i / 8, x0 = (i % 4) * 300, y0 = 480 + Math.floor(i / 4) * 200;
    LU.resetIds(); const b = boat(cam, pose, 0.3, { cargo: false, lantern: false }), ors = oars(cam, pose, u, {});
    let g = b.back + b.inside + ors.back + b.front + ors.front; for (const k of ["R", "L"]) g += `<circle cx="${f1(ors.grips[k].x)}" cy="${f1(ors.grips[k].y)}" r="6" fill="none" stroke="#00e0ff" stroke-width="2"/>`;
    s += clip(x0, y0, 300, 200, `<g transform="translate(${x0},${y0})">${g}</g>`, `oars u ${u}`);
  }
  [60, 120, 220].forEach((k, r) => { const yy = 880 + r * 54;
    [["slack", {}], ["taut", {}], ["trail", { run: 8 }], ["coil", { rx: k * 0.3 }], ["tug", { u: 0.35 }], ["cutEnd", {}]].forEach(([m, o], i) => { const x0 = i * 200 + 10, pts = m === "coil" ? [[x0 + 90, yy + 30], [x0 + 170, yy + 36]] : [[x0, yy + 12], [x0 + 170, yy + 30]]; s += rope(pts, m, 0.4, { k, ...o }); });
    s += tag(1150, yy + 30, "k " + k); });
  s += ["slack", "taut", "trail", "coil", "tug .35", "cutEnd"].map((m, i) => tag(i * 200 + 10, 878, m)).join("");
  // row 6: wrist loops (boy R, L; papa R, L) at k 220, between(), the anchor line slack and cut
  const boy = makeStock("child", { owner: "boy" }), papa = makeStock("man", { owner: "papa" }), Ab = actor(boy), Ap = actor(papa), sb = Ab.rest(0), sp = Ap.rest(0), kk = 200;
  const person = (p, st, x) => ({ person: p, pose: st.pose, at: { x, y: 0, k: kk, yaw: st.Y, on: "floor" } });
  const wr = (P, side) => limbsOf(P.person, P.pose, P.at)["arm" + side].wrist;
  const cellOf = (P, sd, lab, cx0) => { const w = wr(P, sd), l = wristLoop(P.person, P.pose, P.at, sd, {});
    return clip(cx0, 1040, 150, 160, `<g transform="translate(${f1(cx0 + 75 - w[0])},${f1(1110 - w[1])})">${l.back}${drawStock(P.person, P.pose, P.at)}${l.front}</g>`, lab); };
  s += cellOf(person(boy, sb, 0), "R", "boy R wrist", 0) + cellOf(person(boy, sb, 0), "L", "boy L wrist", 150) + cellOf(person(papa, sp, 0), "R", "papa R wrist", 300) + cellOf(person(papa, sp, 0), "L", "papa L wrist", 450);
  { const k2 = 100, mk = (p, st, x) => ({ person: p, pose: st.pose, at: { x, y: 0, k: k2, yaw: st.Y, on: "floor" } }), A2 = mk(boy, sb, 90), B2 = mk(papa, sp, 250), bw = between(A2, "R", B2, "L", 0.3, { avoid: [] }), w0 = limbsOf(A2.person, A2.pose, A2.at).armR.wrist;
    s += clip(600, 1040, 360, 160, `<g transform="translate(600,${f1(1100 - w0[1])})">${drawStock(boy, sb.pose, A2.at)}${bw.back}${drawStock(papa, sp.pose, B2.at)}${bw.front}</g>`, "between(boy R, papa L) k 100"); }
  [["slack", {}], ["cut", { cutU: 0.3 }]].forEach(([m, o], i) => { LU.resetIds(); const cam = aim([260, 330, 110], [205, 0, 20], 700, 100, 60), pose = { x: 0, y: 0, h: 0, pitch: 10, roll: 0 }, b = boat(cam, pose, 0, { cargo: false }); s += clip(960 + i * 120, 1040, 120, 160, `<g transform="translate(${960 + i * 120 - 30},1040)">${b.back}${b.inside}${b.front}${anchorLine(cam, pose, 0.2, { mode: m, to: [330, 30, -300], ...o })}</g>`, "anchor " + m); });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HT}">${LU.defs()}${s}</svg>`;
}
// ---------------------------------------------------------------- sheet C: the in-hand proof (knife bare / sheathed, lantern, fish) in Papa's R hand, front-ish (yaw 35) and side (yaw 90)
export function sheetC() {
  LU.resetIds(); resetIds(); LU.mood("lantern");
  const papa = makeStock("man", { owner: "papa" }), A = actor(papa), W = 1200, k = 130; let s = `<rect width="${W}" height="800" fill="${LU.M.waterMid}"/>`;
  const props = [["knife", (kk) => knife(kk)], ["knife sheath", (kk) => knife(kk, { sheath: true })], ["lantern", (kk) => ({ id: "lantern", grip: [0, 0], len: 36 * kk, k: 1, turn: false, rot0: 0, draw: (x, y) => lantern({ x, y: y + 22 * kk, k: kk * 25.5 }, 0.3, { hook: { x, y }, light: 0.6, glow: false }).body })]];
  let i = 0;
  for (const [lab, mk] of props) for (const yaw of [35, 90]) {
    const x0 = i * 200 + 100, st = reachTo(A, A.rest(0), "R", () => [yaw === 90 ? 0.1 : 0.55, 2.0, 0], { t: 1, t0: 0, t1: Infinity, ramp: 0.3, pose: "hold" }), kk = k / 25.5;
    const at = { x: x0 - 20, y: 790, k, yaw, on: "floor" }, hp = holdProp(papa, st.pose, at, "R", mk(kk));
    s += `<clipPath id="q${i}"><rect x="${i * 200}" y="0" width="200" height="800"/></clipPath><g clip-path="url(#q${i})" >${drawStock(papa, st.pose, at)}${hp.svg}</g><text x="${i * 200 + 4}" y="794" font-size="12" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${lab} yaw ${yaw}</text>`; i++;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="800">${LU.defs()}${s}</svg>`;
}
// ---------------------------------------------------------------- sheet F (F1e, 21 Dec 2026): lamp, wood rule, net, bucket, pole, rope. `--only F` -> fixE-boat.jpg (`--tag before` = the same cells with an old lib checkout)
export function sheetF(img) {
  const W = +(process.env.FW || 200), H = Math.round(W * 1.78), sc = W / 1080, cells = [];
  const P0 = (pitch = 0, roll = 0, x = 0) => settle({ x, y: 0, h: 0, pitch, roll });
  const aim = (C, at, F, cx, cy) => { const dx = at[0] - C[0], dy = at[1] - C[1], hz = Math.hypot(dx, dy); return { C, yaw: Math.atan2(dy, dx) * 180 / Math.PI, pitch: Math.atan2(C[2] - at[2], hz) * 180 / Math.PI, F, cx, cy }; };
  const bc = (view, pose, o = {}) => { const cam = camera(view, { dx: o.dx ?? pose.x ?? 0, dy: o.dy ?? pose.y ?? 0 }), b = boat(cam, pose, 0.4, o); return b.back + b.inside + b.sit(sitters(b)) + b.front + b.glow; };
  cells.push(["SPLIT", () => bc("SPLIT", P0(), { dx: -30 })], ["BOAT-A wide", () => bc("BOAT-A", P0())]);
  cells.push(["BOAT-A close", () => { const cam = camera(aim([-250, 40, 95], [-60, 0, 60], 3000, 540, 1100), {}), b = boat(cam, P0(), 0.4, {}); return b.back + b.inside + b.sit(sitters(b)) + b.front + b.glow; }]);
  cells.push(["BOAT-B", () => bc("BOAT-B", P0())]);
  cells.push(["net close", () => { const cam = camera(aim([60, 190, 130], [21, 0, 52], 2900, 540, 900), {}), b = boat(cam, P0(), 0.4, {}); return b.back + b.inside + b.front + b.glow; }]);
  cells.push(["bucket + lamp", () => { const cam = camera(aim([150, 300, 130], [150, 0, 60], 2200, 540, 900), {}), b = boat(cam, P0(), 0.4, {}); return b.back + b.inside + b.front + b.glow; }]);
  const boy = makeStock("child", { owner: "boy" }), papa = makeStock("man", { owner: "papa" }), Ab = actor(boy), Ap = actor(papa), sb = Ab.rest(0), sp = Ap.rest(0), kk = 230;
  cells.push(["rope slack wrist to wrist", () => { const mk = (p, st, x) => ({ person: p, pose: st.pose, at: { x, y: 1350, k: kk, yaw: st.Y, on: "floor" } }), A = mk(boy, sb, 300), B = mk(papa, sp, 780), bw = between(A, "R", B, "L", 0.3, { avoid: [], k: kk });
    return `${bw.back}${drawStock(boy, sb.pose, A.at)}${drawStock(papa, sp.pose, B.at)}${bw.front}${R.coil ? R.coil([960, 1330], [880, 1350], 0, { w: 17, rx: 70 }) : ""}`; }]);
  cells.push(["wrist loop k 230", () => { const mk = (p, st, x) => ({ person: p, pose: st.pose, at: { x, y: 1350, k: kk, yaw: st.Y, on: "floor" } }), A = mk(papa, sp, 540), l = wristLoop(A.person, A.pose, A.at, "L", {}), w = limbsOf(A.person, A.pose, A.at).armL.wrist;
    return `<g transform="translate(${f1(540 - w[0] * 1)},${f1(1000 - w[1] * 1)}) scale(1)">${l.back}${drawStock(papa, sp.pose, A.at)}${l.front}</g>`; }]);
  const hole = R.lineToHole, sea = (wl) => `<rect width="1080" height="1920" fill="#1d1f5e"/><rect y="${wl}" width="1080" height="${1920 - wl}" fill="#245a86"/><rect y="${Math.max(wl, 1500)}" width="1080" height="420" fill="#8fb9b4" opacity=".5"/><ellipse cx="480" cy="1700" rx="300" ry="120" fill="#0d1238"/>`;
  cells.push(["line to hole FLAT", () => sea(300) + (hole ? hole([549, 860], [540, 1126], [494, 1650], { k: 150, t: 0.3 }) : "") + `<circle cx="549" cy="860" r="40" fill="#c58a5e" stroke="#000" stroke-width="5"/>`]);
  cells.push(["line to hole SPLIT", () => sea(960) + (hole ? hole([549, 860], [540, 960], [494, 1650], { k: 150, t: 0.3 }) : "") + `<circle cx="549" cy="860" r="40" fill="#c58a5e" stroke="#000" stroke-width="5"/>`]);
  cells.push(["laid end", () => `<rect width="1080" height="1920" fill="#8fb9b4"/>` + (R.layRope ? R.layRope([[120, 900], [330, 960], [520, 900], [700, 980], [900, 940]], { k: 150, t: 0.2 }) + R.layRope([[160, 1300], [380, 1280], [520, 1360], [640, 1330]], { k: 120 }) : "")]);
  let s = "", i = 0;
  for (const [lab, fn] of cells) { LU.resetIds(); resetIds(); LU.mood("lantern"); const x = (i % 6) * W, y = Math.floor(i / 6) * H; let g = ""; try { g = fn(); } catch (e) { g = `<text x="20" y="200" font-size="40" fill="#f00">${e.message.slice(0, 40)}</text>`; console.error(lab, e.stack.split("\n").slice(0, 3).join(" | ")); }
    s += `<g transform="translate(${x},${y})">${cell("f" + i, W, H, sc, g)}<text x="3" y="${H - 4}" font-size="11" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${lab}</text></g>`; i++; }
  { const x = 5 * W, y = H; s += `<g transform="translate(${x},${y})"><image href="data:image/jpeg;base64,${img}" width="${W}" height="${H}"/><text x="3" y="${H - 4}" font-size="11" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">key-I1</text></g>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${6 * W}" height="${2 * H}">${LU.defs()}${s}</svg>`;
}
async function shot(svg, out) {
  const m = svg.match(/width="(\d+)" height="(\d+)"/), w = +m[1], h = +m[2], png = `${TMP}/lusca-boat-${Date.now()}.png`, { chromium } = createRequire(import.meta.url)("playwright");
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: w, height: h } }); await br.close();
  mkdirSync(out.replace(/\/[^/]*$/, ""), { recursive: true }); execFileSync("convert", [png, "-quality", "88", out]); console.log(`sheet ${w}x${h} -> ${out}`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  if (a.includes("--one")) { const [v, p = 0, r = 0, x = 0] = arg("--one").split(":"); LU.resetIds(); resetIds(); LU.mood(arg("--mood", "lantern")); const sv = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960">${LU.defs()}${cell("z", 540, 960, 0.5, boatCell(v, settle({ x: +x, y: 0, pitch: +p, roll: +r }), { oars: a.includes("--oars") }))}</svg>`; await shot(sv, arg("--out", TMP + "/one.jpg")); process.exit(0); }
  const dir = arg("--out", "/mnt/project-files/videos/folklore-legend/lusca/sheets"), only = arg("--only", "ABC");
  if (only.includes("A")) { const img = readFileSync(new URL("../../../storyboards/series/legend/lusca/design/ref/key-I1.jpg", import.meta.url)).toString("base64"); await shot(sheetA(img), `${dir}/boatA.jpg`); }
  if (only.includes("B")) await shot(sheetB(), `${dir}/boatB.jpg`);
  if (only.includes("F")) { const img = readFileSync(new URL("../../../storyboards/series/legend/lusca/design/ref/key-I1.jpg", import.meta.url)).toString("base64"); await shot(sheetF(img), `${dir}/fixE-boat${arg("--tag", "") ? "-" + arg("--tag") : ""}.jpg`); }
  if (only.includes("C")) await shot(sheetC(), `${dir}/boatC.jpg`);
}
