// Hand of Glory, board slice p2e = shots 22, 23, 24, 24b (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P2 R17-R19 + shots 22-24b; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions. One set only: B1 table.
//   22  A 58.20-59.10  z 1.4 bench + bucket, girl HELD reach at the bail (shout), bucket tilts        B 59.10-60.70  z 1.8 the Hand, water sheet, splash, steam, flames knocked flat
//   23  A 60.70-61.40  z 1.85 mug + Hand, girl off-frame reach, mug tips, lit4 -> blaze                B 61.40-63.30  z 1.0 blaze over her held hideFace, busts in the glass
//   24  63.30-65.20    crack, B3 armPane through window A, pressed bust at window B, blaze
//   24b 65.20-66.40    z 2.2 jug + Hand, girl off-frame reach to the jug handle, glove short of the Hand, blaze decay
// Local helpers (lib gaps): probe, gripOf (R8), reachPlace (R9 solve), winBusts (shot 21 recipe: 23B/24 keep the busts), steam (B1 bucket steam formula), hs (hash of two numbers).
import { LK, moodFor, resetIds, camBeats, toScreen, place, table, PROPS } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { gang, armPane } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { handOfGlory, gloryRim, gloryFace } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hs = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const f1 = (v) => Math.round(v * 10) / 10;

// R3 girl (module level); one actor + one held clip per shot (R17, R18)
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const G4 = actor(girl, { dir: -1 }), G5 = actor(girl, { dir: -1 }), G6 = actor(girl, { dir: -1 });
const REACH4 = G4.reach(30), REACH5 = G5.reach(30), HIDE6 = G6.hideFace(30);

// ---- local helpers
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {   // dry draw: head centre (screen); logs put back so the gates see every limb once
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const head = globalThis.__HEADLOG.at(-1)?.head; for (const [n, v] of keep) globalThis[n] = v;
  return { head };
}
const gripOf = (P, pose, at, S) => {   // R8; the solve logs arms / hands: put the logs back so the gates see only the drawn pose (not the trial positions)
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  for (const [n, v] of keep) globalThis[n] = v;
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };
// the girl at a held reach (reach = FAR arm, dir -1 -> "R"): shift `at` so the mitten sits on `target` (screen); solveY false keeps the floor y
function reachPlace(clip, tc, face, k, trial, target, solveY = true, grip = false) {
  const s = play(tc, clip), pose = { ...s.pose, expr: face, ...(grip ? { hands: { ...(s.pose.hands ?? {}), R: { ...(s.pose.hands?.R ?? {}), pose: "grip" } } } : {}) }, at = { x: trial[0], y: trial[1], k, yaw: s.yaw, on: "floor" };
  const g = gripOf(girl, pose, at, "R"); at.x += target[0] - g[0]; if (solveY) at.y += target[1] - g[1];
  return { pose, at, yaw: s.yaw, head: probe(girl, pose, at).head };
}
const mk = (C, o) => { const S0 = table(C, o); resetIds(); stockReset(); return { S0, S: table(C, { ...o, handAt: S0.A.contact }) }; };
// busts in the glass (shot 21 recipe): gang(id, "win") k 100 x z, spaced evenly across the glass box, base = glass bottom + 0.2 hh, bob 0.02 hh, clipped to the box
function winBusts(C, win, ids, t, tag, o = {}) {
  const [gl, gt, gr, gb] = win.glass, a = toScreen(C, [gl, gt]), b = toScreen(C, [gr, gb]), k = (o.k ?? 100) * C.z, cid = "gwb" + tag;
  let s = `<clipPath id="${cid}"><rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(b[0] - a[0])}" height="${f1(b[1] - a[1])}"/></clipPath><g clip-path="url(#${cid})">`;
  ids.forEach((id, i) => { const cx = o.cx ?? lerp(a[0], b[0], (i + 0.5) / ids.length), rise = o.rise ?? 0, y = b[1] + 0.2 * k + Math.sin(t * 5 + i * 2.1) * 0.02 * k + rise * 1.8 * k;
    s += gang(id, "win", cx, y, k, true); });
  return s + "</g>";
}
// B1 bucket steam formula (legend-glory-sets.mjs ~l.217) at (x, y), s px per cm, alpha a
function steam(x, y, s, t, a) {
  const Q = (p) => `${f1(p[0])},${f1(p[1])}`; let o = "";
  for (let i = 0; i < 3; i++) { const ph = t * 2 + i * 2.1, x0 = x + (i - 1) * 5 * s, y0 = y - 28 * s;
    o += `<path d="M${Q([x0, y0])}C${Q([x0 + Math.sin(ph) * 3 * s, y0 - 7 * s])} ${Q([x0 - Math.sin(ph + 1) * 4 * s, y0 - 12 * s])} ${Q([x0 + Math.sin(ph + 2) * 3 * s, y0 - 19 * s])}" fill="none" stroke="${LK.M.smoke}" stroke-width="${f1(2.2 * s)}" stroke-linecap="round" opacity="${f1(a * 100) / 100}"/>`; }
  return o;
}

// ------------------------------------------------------------------------------------------------ shot 22
// the set's own bench bucket is cut out of S.back (ids differ per call: match with the id digits free), the bucket then hangs from her mitten
const esc = (q) => q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const dropBucket = (back, str) => back.replace(new RegExp(esc(str).replace(/st\d+x\d+/g, "st\\d+x\\d+")), "");
function draw22A(t, x) {
  LK.mood(moodFor("22").th);
  const C = { z: 1.4, x: -120, y: 1420 }, tilt = 30 * E((t - 58.80) / 0.3);
  const { S } = mk(C, { t, fire: 0.35, hand: 1, bucket: { water: 1, tilt: 0 } });
  const bk = PROPS.bucket(-300, 1590 - 15 * 9 * 0.55, 9, { k: 0.55, bail: 30, lean: 0, water: 1, tilt: 0, steam: 0, t, seed: 41 }), back = dropBucket(S.back, bk);
  const bail = toScreen(C, S.A.bucketBail), R = reachPlace(REACH4, 1.2, "wide", 296, [bail[0] + 500, 2230], bail, false, true);
  const g = gripOf(girl, R.pose, R.at, "R"), sc = 9 * C.z, hung = PROPS.bucket(g[0], g[1] + 30 * sc, sc, { k: 0.55, bail: 30, lean: 0, water: 1, tilt, seed: 41 });
  x.face(R.head[0], R.head[1], 70);
  return back + S.mid + hung + drawStock(girl, R.pose, R.at) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(22);
}
function draw22B(t, x) {
  LK.mood(moodFor("22").th);
  const C = { z: 1.8, x: 540, y: 1380 }, gut = t >= 59.35 && t < 59.45 ? 1 : 0;
  const { S } = mk(C, { t, fire: 0.35, hand: 1, gutter: gut });
  const c = toScreen(C, S.A.contact), vx = t >= 59.35 && t < 59.95 ? -900 * (1 - E((t - 59.35) / 0.6)) : 0;
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: "lit4", dir: -1, tableY: c[1], L: 236 * C.z, t, vel: [vx, 0], id: "hg22" });
  let fx = "";
  if (t >= 59.20) {   // water sheet from off frame (R19): a -> b = the flame row
    const a = [-60, 380], b = H.flameRow, u = E((t - 59.20) / 0.15), e = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], m = [lerp(a[0], e[0], 0.5), lerp(a[1], e[1], 0.5) - 90], w = 70, op = 0.7 * (1 - E((t - 59.35) / 0.25));
    if (op > 0.005) fx += `<path d="M${f1(a[0])},${f1(a[1] - w)}Q${f1(m[0])},${f1(m[1] - w)} ${f1(e[0])},${f1(e[1] - 0.4 * w)}L${f1(e[0])},${f1(e[1] + 0.4 * w)}Q${f1(m[0])},${f1(m[1] + w)} ${f1(a[0])},${f1(a[1] + w)}Z" fill="#9fb6d8" opacity="${f1(op * 1000) / 1000}"/>`;
  }
  if (t >= 59.35 && t < 59.75) {   // splash drops
    const tau = t - 59.35;
    for (let i = 0; i < 10; i++) { const ang = -Math.PI * hs(i, 1), sp = 300 + 300 * hs(i, 2), r = 4 + 5 * hs(i, 3);
      fx += `<circle cx="${f1(H.flameRow[0] + Math.cos(ang) * sp * tau)}" cy="${f1(H.flameRow[1] + Math.sin(ang) * sp * tau + 0.5 * 1800 * tau * tau)}" r="${f1(r)}" fill="#cfe0f0" opacity="${f1(1 - tau / 0.4)}"/>`; }
  }
  if (t >= 59.35) { const st = 1 - clamp((t - 59.35) / 1.35); fx += steam(H.flameRow[0], H.flameRow[1], 18, t, 0.4 * st); }
  return S.back + S.mid + H.light + H.back + H.front + fx + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(22);
}
const draw22 = (t, x) => (t < 59.10 ? draw22A(t, x) : draw22B(t, x));

// ------------------------------------------------------------------------------------------------ shot 23
const BUSTS_A = [1, 4], BUSTS_B = [2, 3, 5];
function draw23A(t, x) {
  LK.mood(moodFor("23").th);
  const C = { z: 1.85, x: 630, y: 1400 }, u = E((t - 61.20) / 0.17);
  const { S } = mk(C, { t, fire: 0.35, hand: 1, blaze: u, mug: { fill: 1, angle: -100 * E((t - 60.95) / 0.2), spill: E((t - 61.05) / 0.3), dir: -1 } });
  const m = toScreen(C, [790, 1330]), R = reachPlace(REACH5, 1.2, { state: "calm" }, 296 * 1.85, [m[0] + 1100, m[1] + 1500], m);
  const c = toScreen(C, S.A.contact), bl = t >= 61.20;
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: bl ? "blaze" : "lit4", st: bl ? t - 61.20 : undefined, dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg23" });
  return S.back + S.mid + H.light + H.back + H.front + S.front + drawStock(girl, R.pose, R.at) + S.light + LK.grade() + LK.vignette() + LK.grain(23);
}
function heldGirl(C, t, tag, H) {   // G6 hideFace held at tc 1.6, floor home (880, 2380), kh 296
  const s = play(1.6, HIDE6), at = { ...place(C, [880, 2380], 1, 296), yaw: s.yaw, on: "floor" }, hd = probe(girl, s.pose, at).head;
  let fig = drawStock(girl, s.pose, at);
  fig = gloryRim(fig, { id: "rg" + tag, at: hd, from: H.flameRow, k: at.k, level: H.level }) + gloryFace({ id: "gf" + tag, head: hd, k: at.k, from: H.flameRow, level: H.level });
  return { fig, head: hd };
}
function draw23B(t, x) {
  LK.mood(moodFor("23").th);
  const C = { z: 1.5, x: 700, y: 1907 };   // director 10 Dec: pushed in so the blaze comb leaves the top edge (Hand root at y ~230); windows + busts are out of frame
  const { S } = mk(C, { t, fire: 0.35, hand: 1, blaze: E((t - 61.20) / 0.17), mug: { fill: 1, angle: -100, spill: 1, dir: -1 } });
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: "blaze", st: t - 61.20, dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg23b" });
  const g = heldGirl(C, t, "23b", H);
  return S.back + S.mid + H.light + H.back + H.front + S.front + g.fig + S.light + LK.grade() + LK.vignette() + LK.grain(23);
}
const draw23 = (t, x) => (t < 61.40 ? draw23A(t, x) : draw23B(t, x));

// ------------------------------------------------------------------------------------------------ shot 24
function draw24(t, x) {
  LK.mood(moodFor("24").th);
  const C = camBeats(t, [[63.30, { z: 1.1, x: 690, y: 1250 }], [65.20, { z: 1.2, x: 710, y: 1260 }]]);
  const { S } = mk(C, { t, fire: 0.35, hand: 1, crack: E((t - 63.45) / 0.1), blaze: 1, mug: { fill: 1, angle: -100, spill: 1, dir: -1 } });
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: "blaze", st: t - 61.20, dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg24" });
  const cr = S.A.crack.map((p) => toScreen(C, p)), hx = cr.reduce((a, p) => a + p[0], 0) / cr.length, hy = cr.reduce((a, p) => a + p[1], 0) / cr.length;
  // FIX-1 (Sol 16): the forearm starts at the visible pane (clipped to y >= the glass top), the hand ~ her head size (glove ~1.5 k = 1 hh), ang 10 so the fingertips pass BESIDE her shoulder
  const gA = S.A.winA.glass, gtop = toScreen(C, [gA[0], gA[1]])[1], kA = 185 * C.z;
  const arm = t >= 63.45 ? `<clipPath id="ga24"><rect x="-200" y="${f1(gtop)}" width="1600" height="2200"/></clipPath><g clip-path="url(#ga24)">` + armPane(hx, hy, kA, true, { reach: lerp(0.2, 1, E((t - 63.60) / 0.9)), dir: 1, shards: 1, ang: 10 }) + "</g>" : "";
  const gB = S.A.winB.glass, bw = toScreen(C, [(gB[0] + gB[2]) / 2, gB[3]]);
  const busts = winBusts(C, S.A.winA, BUSTS_A, t, "24a") + winBusts(C, S.A.winB, [4], t, "24b", { k: 130, cx: bw[0], rise: 1 - E((t - 63.40) / (10 / 30)) });
  const g = heldGirl(C, t, "24", H);
  return S.back + busts + S.mid + H.light + H.back + H.front + S.front + g.fig + arm + S.light + LK.grade() + LK.vignette() + LK.grain(24);
}

// ------------------------------------------------------------------------------------------------ shot 24b
function draw24b(t, x) {
  LK.mood(moodFor("24b").th);
  const C = { z: 2.2, x: 420, y: 1330 }, bz = lerp(1, 0.7, E((t - 65.20) / 1.2));
  const { S } = mk(C, { t, fire: 0.35, hand: 1, blaze: bz, mug: { fill: 1, angle: -100, spill: 1, dir: -1 } });
  const jh = toScreen(C, S.A.jugHandle), R = reachPlace(REACH5, 1.2, { state: "calm" }, 296 * 2.2, [jh[0] + 1100, jh[1] + 1500], jh, true, true);
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: "blaze", st: t - 61.20, dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg24b" });
  const k = 100 * C.z, a28 = 28 * Math.PI / 180, off = [-(0.3 + 1.4 + 1.4) * Math.sin(a28) * k, (0.3 + 1.4 + 1.4) * Math.cos(a28) * k];   // glove tip from the hole (reach 1, dir 1; probed on the sheet)
  const gl = [c[0] + 110, c[1] - 100], arm = armPane(gl[0] - off[0], gl[1] - off[1], k, true, { reach: 1, dir: 1, shards: 0 });
  return S.back + S.mid + arm + H.light + drawStock(girl, R.pose, R.at) + H.back + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(24);
}

export const shots = [{ shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }, { shot: 24, draw: draw24 }, { shot: "24b", draw: draw24b }];
