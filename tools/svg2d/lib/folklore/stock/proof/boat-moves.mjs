// Folklore stock proof (B5 + F1b, 21 Dec 2026, Lusca): the boat / shallows moves of stock/boat-moves.mjs on the REAL presets boy-fisher and papa-fisher, each start to end, plus the stock moves that do the rest (rest.*).
// One 12 fps TIMELINE; the things they touch are stand-ins drawn from the same numbers (gunwale, oars, sand, rope).
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/boat-moves.mjs     (also headcheck / facecheck.mjs --every 0.2)
//   BM_SHEET=1 BM_CELLS="row.34@1.4,lying@0" [BM_COLS 4 BM_CW 300 BM_CH 200] node .../proof/boat-moves.mjs <outdir>   -> cells.jpg, single frames
//   BM_SHEET=fixB node .../proof/boat-moves.mjs [outdir]  -> fixB-moves.jpg (strips of 8: rowSeat, clawSand, lyingPair, kneelTo, ripRope, thrownPair)      BM_SHEET=1 -> movesA / B / C / Rest.jpg
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { actor, play } from "../actions.mjs";
import { holdBoth, holdProp } from "../hold.mjs";
import { embrace, drawEmbrace } from "../embrace.mjs";
import { ripRope, fists, digs, lyingPair, thrownPair, leanOver, rowSeat, rowGeometry, stiffSit, clawSand, drawClaw, pullArm, giveArm, kneelTo } from "../boat-moves.mjs";
import { smooth, lerp } from "../../../kit/skeleton.mjs";

export const W = 1080, H = 1920, FPS = 12, HEAD = "";
const ease = smooth, INK = "#1a1020", BG = "#2d2644", WOOD = "#8a6a40", WOOD2 = "#a98558", WATER = "#2a7a86", SAND = "#c8ad7f", MAG = "#ff2bd6", CY = "#2bd4ff";
const boy = preset("boy-fisher", { owner: "boy" }), papa = preset("papa-fisher", { owner: "papa" });
const AC = { 1: actor(boy, { dir: 1 }), "-1": actor(boy, { dir: -1 }) }, AM = { 1: actor(papa, { dir: 1 }), "-1": actor(papa, { dir: -1 }) };
const ac = (d) => AC[d], am = (d) => AM[d];
const K = 110;
const dot = (p, c = MAG, r = 6) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/>`;
const line = (a, b, c, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const label = (t, x, y) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="22" fill="#cfc6d8">${t}</text>`;
const ripple = (x0, x1, y, u, rows = 3) => Array.from({ length: rows }, (_, r) => { const pts = []; for (let x = x0; x <= x1; x += 14) pts.push(`${x},${(y + 14 * (r + 1) + Math.sin(x / 70 + u * 3.1 + r * 1.7) * 5).toFixed(1)}`); return `<polyline points="${pts.join(" ")}" fill="none" stroke="#7fc4b3" stroke-width="3" opacity="0.7"/>`; }).join("");
const SHOTS = [];
const shot = (id, dur, f, crop, floor) => SHOTS.push({ id, dur, f, crop, floor });

// ================================================================== 1. leanOver (4 views)
const E = [540, 880];
const LV = [{ id: "lean.profR", yaw: 90, dir: 1 }, { id: "lean.34R", yaw: 35, dir: 1 }, { id: "lean.profL", yaw: -90, dir: -1 }, { id: "lean.34L", yaw: -35, dir: -1 }];
const SNATCH = 2.2;
function leanHand(v) {
  const dx = Math.sign(v.yaw);
  return (t) => {
    const trail = [E[0] + dx * (0.45 * K + 0.07 * K * Math.sin(Math.PI * 2 * t / 1.7)), E[1] + 1.75 * K + 0.05 * K * Math.sin(Math.PI * 2 * t / 1.1)], chest = [E[0] + dx * 0.3 * K, E[1] - 0.2 * K], p = ease((t - SNATCH) / (5 / 30));
    return [lerp(trail[0], chest[0], p), lerp(trail[1], chest[1], p)];
  };
}
function sceneLean(u, v) {
  const A = ac(v.dir), hand = leanHand(v), s = leanOver(A, u, { k: K, yaw: v.yaw, edge: E, hand, snatch: SNATCH, blinks: [1.0] });
  const hullX = E[0] - 3.2 * K, hw = 6.4 * K;
  let g = `<rect x="${hullX}" y="${E[1]}" width="${hw}" height="${2.3 * K}" fill="${WOOD}" stroke="${INK}" stroke-width="4"/><rect x="${0}" y="${E[1] + 2.3 * K}" width="${W}" height="${1.6 * K}" fill="${WATER}" opacity="0.9"/>${ripple(0, W, E[1] + 2.3 * K, u)}`;
  g += drawLayered(boy, s.pose, s.at);
  g += `<rect x="${hullX - 10}" y="${E[1] - 0.1 * K}" width="${hw + 20}" height="${0.2 * K}" rx="8" fill="${WOOD2}" stroke="${INK}" stroke-width="4"/>`;
  g += dot(s.hand) + dot(E, CY) + dot(s.head, "#ffd23b", 5) + label(`${v.id}  ${u.toFixed(1)}s`, 20, 520);
  return g;
}
for (const v of LV) shot(v.id, 4.4, (u) => sceneLean(u, v), [90, 660, 900, 600]);

// ================================================================== 2. rowSeat (profile, front 3/4)
const SEAT = [540, 1000], ROWT = [1.0, 5.6], RV = [{ id: "row.prof", yaw: 90, dir: 1 }, { id: "row.34", yaw: 32, dir: 1 }];
function sceneRow(u, v) {
  const A = am(v.dir), o = { k: K, yaw: v.yaw, seat: SEAT, row: ROWT, effort: 0.7 }, s = rowSeat(A, u, o);
  const floor = SEAT[1] + A.P.knee * K;
  let g = `<rect x="0" y="${floor}" width="${W}" height="${H}" fill="#5a4a3a"/><rect x="${SEAT[0] - 1.4 * K}" y="${SEAT[1]}" width="${2.8 * K}" height="${0.22 * K}" fill="${WOOD2}" stroke="${INK}" stroke-width="4"/>`;
  const oar = (grip, lock, col) => { const e = [lock[0] + (lock[0] - grip[0]) * 2.4, lock[1] + (lock[1] - grip[1]) * 2.4]; return line(grip, e, col, 0.07 * K) + `<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="${0.16 * K}" fill="${col}" stroke="${INK}" stroke-width="3"/>`; };
  g += oar(s.grips[1], s.oarlocks[1], "#6b4f2e");
  g += drawLayered(papa, s.pose, s.at);
  g += oar(s.grips[0], s.oarlocks[0], WOOD2);
  g += s.after;
  g += s.oarlocks.map((p) => dot(p, CY, 5)).join("") + label(`${v.id}  ${u.toFixed(1)}s  phase ${s.phase.toFixed(2)} row ${s.row.toFixed(2)}`, 20, 520);
  return g;
}
for (const v of RV) shot(v.id, 8.0, (u) => sceneRow(u, v), [90, 600, 900, 600]);

// ================================================================== 3. stiffSit (boy + Papa)
const shake = (t) => ease((t - 0.8) / 0.8) * (1 - ease((t - 3.2) / 1.0));
const lookB = (t) => (t < 1.6 ? 0 : t < 2.6 ? -0.8 * ease((t - 1.6) / 0.33) : 0.8 * ease((t - 2.6) / 0.33) - 0.8 * (1 - ease((t - 2.6) / 0.33)));
const lookM = (t) => (t < 1.0 ? 0 : 0.7 * ease((t - 1.0) / 0.33) * (1 - ease((t - 3.0) / 0.33)));
function sceneStiff(u) {
  const sb = stiffSit(ac(1), u, { k: K, yaw: 35, seat: [380, 1000], floor: 1165, shake, look: lookB }), sm = stiffSit(am(-1), u, { k: K, yaw: -35, seat: [700, 1000], floor: 1165, shake, look: lookM });
  const floor = 1165;   // one floor for both: o.floor
  let g = `<rect x="0" y="${floor}" width="${W}" height="${H}" fill="#5a4a3a"/><rect x="150" y="1000" width="760" height="${0.22 * K}" fill="${WOOD2}" stroke="${INK}" stroke-width="4"/>`;
  g += drawLayered(papa, sm.pose, sm.at) + drawLayered(boy, sb.pose, sb.at);
  return g + label(`stiffSit  shake ${shake(u).toFixed(2)}  look boy ${lookB(u).toFixed(2)} papa ${lookM(u).toFixed(2)}  ${u.toFixed(1)}s`, 20, 520);
}
shot("stiff", 4.5, sceneStiff, [60, 590, 960, 640]);

// ================================================================== 4. clawSand (boy, Papa)
const SANDY = 1000;
function sceneClaw(u, who, face) {
  const person = who === "boy" ? boy : papa, A = who === "boy" ? ac(1) : am(1), k = 88, x0 = face > 0 ? 400 : 700, s = clawSand(A, u, { k, x: x0, y: SANDY, face, reach: 0.3, slip: 25, slipAt: 1.5 });
  const wl = face > 0 ? 0 : 560, wr = face > 0 ? 560 : W;   // the water: behind the legs
  let g = `<rect x="0" y="${SANDY}" width="${W}" height="${H}" fill="${SAND}"/><rect x="${wl}" y="${SANDY - 0.5 * k}" width="${wr - wl}" height="${H}" fill="${WATER}" opacity="0.4"/>`;
  g += drawClaw(person, s);
  g += `<rect x="${wl}" y="${SANDY - 0.45 * k}" width="${wr - wl}" height="${H}" fill="${WATER}" opacity="0.28"/>${ripple(wl, wr, SANDY - 0.45 * k, u, 2)}`;
  g += digs(s) + label(`claw.${who} ${face > 0 ? "R" : "L"}  ${u.toFixed(1)}s  pos ${s.pos.toFixed(2)} hh`, 20, 600);
  return g;
}
shot("claw.boy", 3.2, (u) => sceneClaw(u, "boy", 1), [0, 640, 1080, 460]);
shot("claw.papa", 3.2, (u) => sceneClaw(u, "papa", -1), [0, 640, 1080, 460]);

const PK = 150, seaIn = (x0, x1, y, u, op) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${H}" fill="${WATER}" opacity="${op}"/>`;
function scenePair(u) {
  const s = lyingPair(am(1), ac(1), u, { k: PK, x: 400, y: 1300, face: 1, slip: 25, slipAt: 1.5 });
  let g = `<rect x="0" y="1300" width="${W}" height="${H}" fill="${SAND}"/>${seaIn(0, 400, s.papa.waterY, u, 0.45)}`;
  g += drawClaw(papa, s.papa) + digs(s.papa) + seaIn(0, 370, s.papa.waterY + 6, u, 0.3) + drawClaw(boy, s.boy) + digs(s.boy) + seaIn(0, 340, s.boy.waterY + 6, u, 0.35) + ripple(0, 340, s.boy.waterY, u, 2);
  return g + label(`lyingPair ${u.toFixed(1)}s heads ${Math.abs(s.papa.headAt[0] - s.boy.headAt[0]).toFixed(0)} px`, 20, 820);
}
shot("lying", 3.2, scenePair, [0, 860, 1080, 720]);
function sceneThrown(u) {
  const s = thrownPair(am(1), ac(1), u, { k: 110, from: [260, 760], to: [640, 1300], face: 1 });
  let g = `<rect x="0" y="1300" width="${W}" height="${H}" fill="${SAND}"/><path d="M0,900 L250,860 L330,1300 L0,1300 Z" fill="${WOOD2}"/>`;
  const dig = s.land > 0.95;
  g += drawLayered(papa, s.papa.pose, s.papa.at) + drawLayered(boy, s.boy.pose, s.boy.at) + (s.boy.after ?? "");
  return g + label(`thrownPair ${u.toFixed(2)}s tip ${s.tip.toFixed(0)} land ${s.land.toFixed(2)}`, 20, 420);
}
shot("thrown", 2.0, sceneThrown, [0, 440, 1080, 1080]);

// ================================================================== 5. pullArm + giveArm + kneelTo
const FLOOR = 1500, XB = 380, XM = 640, KNEEL0 = 3.8;
const handM = (t) => [XM - 1.15 * K + 0.35 * K * ease((t - 1.3) / 0.6), FLOOR - (3.5 - 0.9 * ease((t - KNEEL0) / 1.4)) * K];
function scenePull(u) {
  const AMn = am(-1), ABy = ac(1), yawM = -35, yawB = 90 * 0 + 60;
  const mo = { k: K, x: XM, y: FLOOR, yaw: yawM, hand: handM, on: "floor" };
  const m = u < KNEEL0 ? giveArm(AMn, u, mo) : kneelTo(AMn, u, { ...mo, t0: KNEEL0 });
  const fa = m.forearm, grab = () => fa.at(0.72), grab2 = () => fa.at(0.98);
  const lean = (t) => ease((t - 0.7) / 0.6) * (1 - 0.55 * ease((t - KNEEL0) / 1.4));
  const b = pullArm(ABy, u, { k: K, x: XB, y: FLOOR, yaw: yawB, on: "floor", grab, grab2, lean, slip: 10, slipAt: 1.5 });
  let g = `<rect x="0" y="${FLOOR}" width="${W}" height="${H}" fill="${SAND}"/><rect x="0" y="${FLOOR - 0.3 * K}" width="${W}" height="${0.3 * K}" fill="${WATER}" opacity="0.35"/>`;
  g += drawLayered(papa, m.pose, m.at) + drawLayered(boy, b.pose, b.at);
  g += b.after + label(`pull ${u.toFixed(1)}s  slip ${(b.slip * 25.5).toFixed(1)} cm  ${u < KNEEL0 ? "giveArm" : "kneelTo " + m.kneel.toFixed(2)}`, 20, 700);
  return g;
}
shot("pull", 6.2, scenePull, [60, 700, 960, 800]);

function sceneRip(u) {
  const s = ripRope(am(1), u, { k: 200, yaw: 35, seat: [470, 1200], floor: 1560 }), [a, b] = s.grips, r = s.rope;
  let g = `<rect x="0" y="1560" width="${W}" height="${H}" fill="#5a4a3a"/><rect x="190" y="1200" width="560" height="44" fill="${WOOD2}" stroke="${INK}" stroke-width="4"/>`;
  g += drawLayered(papa, s.pose, s.at) + line([a[0] - r.dir[0] * 90, a[1] - r.dir[1] * 90 + 30], a, "#a98942", 20) + line(a, b, "#d9b765", 20) + line(b, [b[0] + r.dir[0] * 600, b[1] + r.dir[1] * 600], "#d9b765", 20) + s.after;
  return g + label(`ripRope ${u.toFixed(2)}s pull ${s.pull.toFixed(2)}  fists ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(0)} px`, 20, 240);
}
shot("rip", 2.2, sceneRip, [0, 260, 1080, 1360]);

// ================================================================== the rest: stock moves, one call each, k 120-170
const rope = { id: "rope", grip: [0, 0], grip2: [-0.7 * 150, 0], k: 1, draw: (x, y) => `<line x1="${x}" y1="${y}" x2="${x - 105}" y2="${y}" stroke="#c9a05a" stroke-width="8" stroke-linecap="round"/>` };
const knife = { id: "knife", grip: [0, 0], k: 1, turn: true, rot0: -90, draw: (x, y, rot) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-4" y="0" width="8" height="${0.7 * 130}" fill="#c9ced8" stroke="${INK}" stroke-width="2"/><rect x="-6" y="-14" width="12" height="16" fill="#5a3a22"/></g>` };
const RK = 130, RY = 1100;
const stool = (A, x0, k) => { const sx = x0 + A.seatW()[0] * k, y = RY - A.P.knee * k; return `<rect x="${sx - 0.9 * k}" y="${y}" width="${1.8 * k}" height="${0.15 * k}" fill="${WOOD2}" stroke="${INK}" stroke-width="3"/><rect x="${sx - 0.7 * k}" y="${y + 0.15 * k}" width="${0.14 * k}" height="${A.P.knee * k - 0.15 * k}" fill="${WOOD}"/><rect x="${sx + 0.56 * k}" y="${y + 0.15 * k}" width="${0.14 * k}" height="${A.P.knee * k - 0.15 * k}" fill="${WOOD}"/>`; };
const bgRest = (extra = "") => `<rect x="0" y="${RY}" width="${W}" height="${H}" fill="#5a4a3a"/>${extra}`;
const sitA = ac(1).sit(4.2), strikeA = am(1).strike({ seated: true }), walkA = ac(-1).walk(2), crawlA = ac(1).crawl({ cycles: 1 });
shot("rest.sit-talk", 4.2, (u) => { const st = play(u, sitA); st.pose = { ...st.pose, expr: u > 1.6 && u < 3.4 ? { state: "talk", talk: 0.4 + 0.3 * Math.sin(u * 12), look: 0.2 } : "calm" }; return bgRest(stool(ac(1), 540, RK)) + drawLayered(boy, st.pose, { x: 540 + st.x * RK, y: RY, k: RK, yaw: st.yaw, on: "floor" }) + label("A.sit(4.2) + pose.expr talk", 20, 1160); }, [180, 80, 720, 1080]);
shot("rest.line", 3.0, (u) => {
  const A = am(1), st = A.rest(u), at = { x: 420 + st.x * 150, y: RY, k: 150, yaw: st.Y, on: "floor" };
  const r = holdBoth(A, st, at, rope, { target: (t) => [1.25 + 0.04 * Math.sin(t * 9), 3.3], t: u, t0: 0.2, ramp: 0.4, reach: { lean: 8 } });
  return bgRest() + drawLayered(papa, r.pose, { ...at, x: at.x + (r.state.x ?? 0) * 150 }) + r.svg + dot([r.x, r.y]) + label("holdBoth rope, near hand target (t)", 20, 520);
}, [60, 80, 720, 1080]);
shot("rest.hack", sitStrikeDur(), (u) => { const st = play(u, strikeA), at = { x: 540 + st.x * RK, y: RY, k: RK, yaw: st.yaw, on: "floor" }, h = holdProp(papa, st.pose, at, "R", knife); return bgRest(stool(am(1), 540, RK)) + drawLayered(papa, st.pose, at) + h.svg + label("A.strike({ seated: true }) + knife (holdProp turn)", 20, 1160); }, [180, 80, 720, 1080]);
function sitStrikeDur() { return strikeA.dur; }
shot("rest.wade", 3.2, (u) => { const st = play(u, walkA), at = { x: 540 + st.x * RK, y: RY, k: RK, yaw: st.yaw, on: "floor" }; return bgRest() + drawLayered(boy, st.pose, at) + `<rect x="0" y="${RY - 0.9 * RK}" width="${W}" height="${H}" fill="${WATER}" opacity="0.55"/>${ripple(0, W, RY - 0.9 * RK, u, 2)}` + label("A.walk(2) cut at the shin by the water sheet", 20, 1160); }, [180, 80, 720, 1080]);
shot("rest.standup", crawlA.dur, (u) => { const st = play(u, crawlA), at = { x: 420 + st.x * 150, y: RY, k: 150, yaw: st.yaw, on: "floor" }; return bgRest() + drawLayered(boy, st.pose, at) + `<rect x="0" y="${RY - 0.5 * 150}" width="${W}" height="${H}" fill="${WATER}" opacity="0.5"/>` + label("A.crawl({ cycles: 1 }) down, crawl, UP (stand in water)", 20, 520); }, [60, 80, 720, 1080]);
shot("rest.hug", 1.2, (u) => { const F = am(1), Kc = ac(1), s = embrace(F, Kc, Math.min(u, 1.0), { phase: "clutch", yaw: 35 }); return bgRest() + drawEmbrace(papa, boy, s, { x: 540, y: RY, k: 130, on: "floor", center: true }) + label("embrace(F, K, t, { phase: clutch }) = hug, hands on his back", 20, 1160); }, [180, 80, 720, 1080]);

// ================================================================== timeline
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +(t0 + s.dur).toFixed(3) }); s.at = t0; t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export function draw(t) {
  const sh = SHOTS.find((s) => t < s.at + s.dur) ?? SHOTS.at(-1);
  resetIds();
  logSurface({ id: "floor", a: [0, sh.id.startsWith("rest.") ? RY : FLOOR], b: [W, sh.id.startsWith("rest.") ? RY : FLOOR] });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${sh.f(Math.min(t - sh.at, sh.dur))}</svg>`;
}

// ================================================================== the sheets
if (process.env.BM_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os");
  const outDir = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/lusca/sheets", { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  mkdirSync(outDir, { recursive: true });
  const dir = mkdtempSync(`${tmpdir()}/bm-`), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: W, height: H } });
  const cell = async (sh, u) => {
    resetIds(); logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
    writeFileSync(`${dir}/c.html`, `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${sh.f(u)}</svg></body>`);
    await pg.goto(`file://${dir}/c.html`, { waitUntil: "load" });
    const [x, y, w, h] = sh.crop;
    return { b64: (await pg.screenshot({ type: "jpeg", quality: 88, clip: { x, y, width: w, height: h } })).toString("base64"), label: `${sh.id} ${u.toFixed(1)}s` };
  };
  const tile = async (cells, cols, CW, CH, name) => {
    const rows = Math.ceil(cells.length / cols), p2 = await br.newPage({ viewport: { width: cols * CW, height: rows * CH } });
    writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells.map((c, i) => `<img src="data:image/jpeg;base64,${c.b64}" style="position:absolute;left:${(i % cols) * CW}px;top:${Math.floor(i / cols) * CH}px;width:${CW - 2}px;height:${CH - 2}px"><span style="position:absolute;left:${(i % cols) * CW + 5}px;top:${Math.floor(i / cols) * CH + 3}px;color:#fff;font:11px sans-serif;text-shadow:0 0 3px #000">${c.label}</span>`).join("")}</body>`);
    await p2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); await p2.screenshot({ path: `${outDir}/${name}`, type: "jpeg", quality: 88 }); await p2.close(); console.log(`${outDir}/${name}`);
  };
  const frames = async (id, n, u0 = 0, u1 = null) => { const sh = SHOTS.find((s) => s.id === id), a = u0, b = u1 ?? sh.dur, out = []; for (let i = 0; i < n; i++) out.push(await cell(sh, +(a + (b - a) * (i / (n - 1))).toFixed(2))); return out; };
  if (process.env.BM_SHEET === "fixB") {
    const ROWS = [["row.34", 1.0, 2 / 12, [150, 570, 760, 740], 146], ["claw.papa", 0.25, 3 / 12, [90, 690, 900, 440], 73], ["lying", 0, 3 / 12, [0, 900, 1080, 640], 89], ["pull", 3.75, 2.4 / 12, [160, 720, 840, 840], 150], ["rip", 0.83, 1 / 12, [60, 460, 900, 1140], 190], ["thrown", 0, 2 / 12, [0, 440, 1080, 1000], 139]], CWs = 150;
    let y0 = 0, inner = "";
    for (const [id, a, st, crop, ch] of ROWS) { const sh = { ...SHOTS.find((s) => s.id === id), crop }; for (let i = 0; i < 8; i++) { const c = await cell(sh, a + i * st); inner += `<img src="data:image/jpeg;base64,${c.b64}" style="position:absolute;left:${i * CWs}px;top:${y0}px;width:${CWs - 2}px;height:${ch - 2}px"><span style="position:absolute;left:${i * CWs + 4}px;top:${y0 + 2}px;color:#fff;font:10px sans-serif;text-shadow:0 0 3px #000">${id} ${(a + i * st).toFixed(2)}</span>`; } y0 += ch; }
    const p2 = await br.newPage({ viewport: { width: 1200, height: y0 } }); writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${inner}</body>`); await p2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); await p2.screenshot({ path: `${outDir}/fixB-moves.jpg`, type: "jpeg", quality: 90 }); console.log(`${outDir}/fixB-moves.jpg`); await br.close(); process.exit(0);
  }
  // BM_SHEET=cells BM_CELLS="id@t,id@t" BM_COLS=4 BM_CW=300 BM_CH=200: a quick look at single frames -> cells.jpg
  if (process.env.BM_CELLS) {
    const cs = []; for (const q of process.env.BM_CELLS.split(",")) { const [id, u] = q.split("@"), sh = SHOTS.find((s) => s.id === id); cs.push(await cell(sh, +u)); }
    await tile(cs, +(process.env.BM_COLS ?? 4), +(process.env.BM_CW ?? 300), +(process.env.BM_CH ?? 200), "cells.jpg"); await br.close(); process.exit(0);
  }
  await tile([...(await frames("lean.profR", 8, 0, 4.2)), ...(await frames("row.prof", 8, 0.4, 7.6)), ...(await frames("row.34", 8, 0.4, 7.6))], 4, 300, 200, "movesA.jpg");
  await tile([...(await frames("stiff", 8, 0.3, 4.2)), ...(await frames("claw.boy", 4, 0, 3.1)), ...(await frames("claw.papa", 4, 0, 3.1)), ...(await frames("pull", 8, 0.2, 6.1))], 4, 300, 200, "movesB.jpg");
  const pick = async (id, ts) => { const sh = SHOTS.find((q) => q.id === id), out = []; for (const u of ts) out.push(await cell(sh, u)); return out; };
  await tile([...(await frames("lean.34R", 4, 0, 4.2)), ...(await frames("lean.profL", 4, 0, 4.2)), ...(await frames("lean.34L", 4, 0, 4.2))], 4, 300, 200, "movesC.jpg");
  await tile([...(await pick("rest.sit-talk", [1.0, 2.4])), ...(await pick("rest.line", [0.8, 2.4])), ...(await pick("rest.hack", [1.6, 3.2])), ...(await pick("rest.wade", [0.9, 2.2])), ...(await pick("rest.standup", [1.0, 4.0])), ...(await pick("rest.hug", [0.5, 1.0]))], 6, 200, 300, "movesRest.jpg");
  await br.close();
}
