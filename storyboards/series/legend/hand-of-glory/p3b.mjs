// Hand of Glory, board slice p3b = shots 27, 28, 29, 29b (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P3 R20-R21 + shots 27-29b; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   27   73.40-75.10  B3 innOutside: muzzle flash in the upstairs pane, the gang scatters (cut-outs, no faces)
//   28 A 75.10-76.30  B3 moor MOON: gang 1, 2, 4, 5 run off toward the horizon, behind the wall line
//   28 B 76.30-77.90  B3 moor LANTERN: the thief held on one knee (granny face, nod +10, tilt 8), three lantern men close in
//   29   77.90-79.60  B3 gibbet DAWN: crow on the beam, one gang watcher at the mist edge
//   29b  79.60-80.70  B3 gibbet: the crow lifts off, leaves through the top-left
// Local helpers (lib gaps): probe (head centre of a dry draw), flameOf (a lanternMan's flame point read from its drawn glow circle),
//   droppedLantern (the box left on the ground in 27: gang #3 itself still carries a dark box in its hand, see report).
import { LK, moodFor, resetIds, camBeats, cam, toScreen, place } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { innOutside, moor, gibbet, gang, lanternMan, crow } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// R3 thief (stock slot)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const K = actor(thief, { dir: 1 });
const K_KNEEL = K.kneel(30);

// ---- local helpers
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {   // a dry draw: head centre (screen), logs put back so the gates see every limb once
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const head = globalThis.__HEADLOG.at(-1)?.head; for (const [n, v] of keep) globalThis[n] = v;
  return { head };
}
const flameOf = (svg) => { const m = /<circle cx="([-\d.]+)" cy="([-\d.]+)"/.exec(svg); return m ? [+m[1], +m[2]] : null; };
const droppedLantern = (x, y, k) => `<g><rect x="${(x - 0.15 * k).toFixed(1)}" y="${(y - 0.4 * k).toFixed(1)}" width="${(0.3 * k).toFixed(1)}" height="${(0.4 * k).toFixed(1)}" rx="${(0.03 * k).toFixed(1)}" fill="#15121f"/></g>`;

// ------------------------------------------------------------------------------------------------ shot 27
function draw27(t, x) {
  const th = moodFor("27").th;
  LK.mood(th); resetIds(); stockReset();
  const C = camBeats(t, [[73.40, { z: 1.2, x: 540, y: 900 }], [75.10, { z: 1.15, x: 540, y: 920 }]]);
  const slots = innOutside(LK, C, {}).A.slots, fr = Math.floor((t - 73.70) * 30 + 1e-6);
  const figs = [];
  slots.forEach((sl, i) => {
    const id = i + 1, dir = sl.x < 540 ? -1 : 1, sy = id === 4 ? 1660 : sl.y;   // director: #4 fully in frame (slot y 1690 put his feet on the edge)
    const xx = sl.x + (t >= 73.80 ? dir * 420 * (t - 73.80) : 0);
    const pose = t < 73.75 ? "stand" : (Math.floor((t - 73.75) * 30 / 8) % 2 ? "run2" : "run1");
    const rim = fr === 0 || fr === 1 ? { col: "#FFA040", side: 1, w: 4 } : true;
    figs.push({ y: sy, svg: gang(id, pose, xx, sy, 115, rim, { dir, lantern: id === 3 ? (t < 73.80 ? 1 : 0) : 1 }) });
    if (id === 3 && t >= 73.80) figs.push({ y: sl.y - 1, svg: droppedLantern(sl.x + dir * 0.95 * 115, sl.y, 115) });   // the box stays where he stood
  });
  const S = innOutside(LK, C, { light: t < 73.70 ? "MOON" : "MUZZLE", shot: fr, smoke: 1, t, figs });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(27);
}

// ------------------------------------------------------------------------------------------------ shot 28
function draw28A(t, x) {
  const th = moodFor("28").th;
  LK.mood(th); resetIds(); stockReset();
  const C = camBeats(t, [[75.10, { z: 1.0 }], [76.30, { z: 1.0 }]]);
  const slots = moor(LK, C, { light: "MOON" }).A.slots, u = clamp((t - 75.10) / 1.2);
  const figs = [1, 2, 4, 5].map((id) => {
    const sl = slots[id - 1], dir = sl.x < 540 ? -1 : 1, k = sl.k * lerp(1, 0.7, u), yy = lerp(sl.y, 1250, u);
    const pose = Math.floor((t - 75.10) * 30 / 8) % 2 ? "run2" : "run1", cid = "gw28_" + id;   // clipped at the wall base like p2b 16B
    return { y: Math.min(1379, yy), svg: `<clipPath id="${cid}"><rect x="-1200" y="0" width="4400" height="1380"/></clipPath><g clip-path="url(#${cid})">${gang(id, pose, sl.x, yy, k, true, { dir })}</g>` };
  });
  const S = moor(LK, C, { light: "MOON", figs });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(28);
}
const MEN = [[0, [-100, 1560], [300, 1600]], [1, [1180, 1540], [800, 1590]], [2, [540, 1380], [560, 1450]]];
function draw28B(t, x) {
  const th = moodFor("28").th;
  LK.mood(th); resetIds(); stockReset();
  const C = camBeats(t, [[76.30, { z: 1.1, x: 540, y: 1268 }], [77.90, { z: 1.2, x: 540, y: 1313 }]]), u = clamp((t - 76.30) / 1.6);   // director: scene 200 px lower on screen (was y 1450 / 1480)
  const pose = Math.floor((t - 76.30) * 30 / 8) % 2 ? "walk2" : "walk1";
  const men = MEN.map(([v, a, b]) => {
    const px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), dir = b[0] >= a[0] ? 1 : -1;
    const svg = lanternMan(v, pose, px, py, 110, true, { dir });
    return { y: py, svg, flame: flameOf(svg) };
  });
  const S = moor(LK, C, { light: "LANTERN", lanterns: men.map((m) => m.flame), tangle: true, figs: men });
  // thief held on one knee at S.A.thief (kh 110), granny face (nod +10), bonnet askew (tilt 8)
  const ks = play(2.0, K_KNEEL), kh = 110, at = { ...place(C, S.A.thief, 1, kh), yaw: ks.yaw, on: "floor" };
  const kp = { ...ks.pose, head: { ...(ks.pose.head ?? {}), nod: 10, tilt: 8 } };
  kp.expr = { state: "calm" };
  logSurface({ id: "floor", a: [0, toScreen(C, [0, S.A.thief[1]])[1]], b: [1080, toScreen(C, [0, S.A.thief[1]])[1]] });
  const hd = probe(thief, kp, at).head; x.face(hd[0], hd[1], 60);
  return S.back + S.mid + drawStock(thief, kp, at) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(28);
}
const draw28 = (t, x) => (t < 76.30 ? draw28A(t, x) : draw28B(t, x));

// ------------------------------------------------------------------------------------------------ shot 29 / 29b
// FIX-1 29 (Sol 21): a thin rope from the beam underside (x 880, y 384) down to the figure's head top (home px, in the gibbet's own layer,
// so it stays aligned through the push-in); same rope in 29b so the beam does not change between the two shots.
const ROPE = `<path d="M880,382V1008" stroke="#8a7452" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M880,382V1008" stroke="#3a2f22" stroke-width="2" stroke-dasharray="5 7" fill="none"/>`;
function draw29(t, x) {
  const th = moodFor("29").th;
  LK.mood(th); resetIds(); stockReset();
  const C = camBeats(t, [[77.90, { z: 1.0 }], [79.60, { z: 1.04 }]]);
  const S = gibbet(LK, C, { t, crow: { pose: "perch" }, watcher: true, rim: true, extra: ROPE });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(29);
}
function draw29b(t, x) {
  const th = moodFor("29b").th;
  LK.mood(th); resetIds(); stockReset();
  const C = cam(1.3, 800, 400), c0 = gibbet(LK, C, { t }).A.crow, f = E((t - 79.80) / 0.80);
  const fly = t >= 79.80, pose = fly ? ["w1", "w2", "w3"][Math.floor((t - 79.80) * 30 / 8) % 3] : "perch";
  const S = gibbet(LK, C, { t, crow: { pose, x: lerp(c0[0], -120, f), y: lerp(c0[1], -80, f), dir: fly ? -1 : 1 }, watcher: true, rim: true, extra: ROPE });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(29);
}

export const shots = [{ shot: 27, draw: draw27 }, { shot: 28, draw: draw28 }, { shot: 29, draw: draw29 }, { shot: "29b", draw: draw29b }];
