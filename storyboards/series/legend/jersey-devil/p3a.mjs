// Slice p3a (Jersey Devil, 11 Dec 2026): shots 21 (bucket lift / girl wakes), 22 (the pour, "Mama!", "He's my child."), 23 (soot, flue scrape, the shoe ripped off the nail).
// SHOT-SPEC-P3 l.25-65. Raw px (the board mirrors): "final right" = raw left. Stock clips only: kneel, reachTo, holdBoth, holdProp, drawLayered; his body is never drawn.
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdBoth } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { prop } from "../../../../tools/svg2d/lib/folklore/props/index.mjs";

const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8")), SETS = TIM.sets;
const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, w) => a + (b - a) * w;
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 500) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const frame = (R, onFloor, floor = "") => R.back + R.floor + floor + R.mid + R.bedBack + R.cover + onFloor + R.over + R.front + R.tail;
const mk = (view, t, n, p, over) => { resetIds(); return jdRoom(view, t, { sets: SETS, seed: n, over: over ?? {}, p }); };
const withHead = (pose, dy, nod = 0) => ({ ...pose, head: { ...(pose.head ?? {}), yaw: (pose.head?.yaw ?? 0) + dy, nod: (pose.head?.nod ?? 0) + nod } });
const seg = (t, list) => { let r = list[0]; for (const [k, a] of list) if (t >= a - 1e-9) r = [k, a]; return r; };

// ---- tunables (raw): Mother kneels facing the hearth = final right = raw left (dir -1); the girl stands front-on at the door
const MA = actor(mother, { dir: -1 }), KN = MA.kneel(8), tK = 2.4;
const GA = actor(girl, { dir: 1 });
const BUCKET = [420, 248, 6], BAIL = 38, MK = [395, 232, 0];   // plan cm: the bucket base on the slab, bail apex above it; Mother's knees
const CHEST = 2.6;                                              // hh above the floor: the bail hand at her chest

// the bucket's pouring-lip offset from the bail hand (cm, screen) at tilt rot (deg): the rim corner lowest on screen (same rule as the prop's pourLip)
const lipOff = (rot) => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-14.6, 10], [14.6, 10]].map(([u, v]) => [u * c - v * s, u * s + v * c]).reduce((p, q) => (q[1] > p[1] ? q : p)); };

// Mother at the hearth: the whole bucket story as one function of board time
function mother22(R, t, expr, o = {}) {
  const ft = pxAt(R, MK), k = ft.k, s0 = KN.at(tK), at = { x: ft.x + s0.x * k, y: ft.y, k, yaw: s0.Y, on: "floorM" };
  surf("floorM", ft.x, ft.y);
  const bq = pxAt(R, BUCKET), pk = bq.k / HH;             // px per cm at the slab
  const restT = [(bq.x - ft.x) / k, (ft.y - (bq.y - (BAIL) * pk)) / k];   // the bail on the slab, hh from her origin
  const chestT = [restT[0] * 0.55, CHEST];
  const mouth = R.hearth.mouth, lp = (r) => lipOff(r);
  // timeline: 56.40-56.65 reach (contact 56.65), lift 56.70-57.30 (u 0.30-0.90), hold; tip 59.00-59.47; pour 59.33-60.05; set down 59.9-60.20; hands out
  const tip = ease((t - 59.0) / 0.47), rot = -110 * tip - (t >= 60.0 ? 0 : 0);
  let tgt = restT.slice();
  const lift = ease((t - 56.70) / 0.6);
  tgt = [lerp(restT[0], chestT[0], lift), lerp(restT[1], chestT[1], lift)];
  if (t >= 59.0) {
    const lo = lp(-110), want = (mouth.x - (lo[0] * pk * 0.9)) , ox = (want - ft.x) / k;   // the lip over the opening
    const up = ease((t - 59.0) / 0.47), dn = ease((t - 59.95) / 0.3);
    tgt = [lerp(chestT[0], clamp(ox, chestT[0] - 0.9, chestT[0] + 0.9), up), lerp(chestT[1], chestT[1] + 0.3, up)];
    tgt = [lerp(tgt[0], restT[0], dn), lerp(tgt[1], restT[1], dn)];
  }
  const rotNow = t >= 59.95 ? rot * (1 - ease((t - 59.95) / 0.3)) + -90 * ease((t - 59.95) / 0.3) * 0 : rot;
  const pour = t >= 59.33 && t < 60.0 ? ease((t - 59.33) / 0.15) * (1 - ease((t - 59.85) / 0.15)) : 0;
  const holding = t >= 55.50 && t < 60.45;
  let svg, pose, hb = null, bucket = "";
  const st0 = { pose: s0.pose, Y: s0.Y, x: s0.x };
  const cp = prop("jd-bucket"), spec0 = cp.hold(pk, { grip: "bail", water: t >= 59.2 ? 0.4 : 1, rot: rotNow, pour, bail: BAIL });
  const spec = { ...spec0, grip: [0, 0], grip2: [12, BAIL] };
  const e = holding ? 1 : 0;
  if (holding) {
    // t0 56.40, ramp 0.25 = the near hand on the bail at 56.65; after 60.20 the hands let go (ramp out)
    hb = holdBoth(MA, st0, at, spec, { target: () => tgt, t, t0: 55.50, ramp: 1.15, reach: { t1: 60.45 } });
    pose = { ...hb.pose, expr };
  } else pose = { ...st0.pose, expr };
  if (o.head) pose = withHead(pose, o.head);
  svg = drawLayered(mother, pose, at) + (hb && t >= 56.65 ? hb.svg : "");
  if (t >= 60.2) {     // the bucket stands on its side on the slab
    bucket = prop("jd-bucket").draw({ x: bq.x, y: bq.y - 2 * pk, k: pk, rot: -90, water: 0, grip: "base", bail: BAIL }, {});
  } else if (!holding || t < 56.65) {
    bucket = prop("jd-bucket").draw({ x: bq.x, y: bq.y - BAIL * pk, k: pk, rot: 0, water: 1, grip: "bail", bail: BAIL }, {});
  }
  void e;
  return { at, k, pose, svg, bucket, ft };
}

// ================================================================ SHOT 21  56.40-59.00
function shot21(t, x) {
  const [fr] = seg(t, [["A", 56.4], ["B", 57.4]]);
  if (fr === "A") {
    const p = clamp((t - 56.4) / 1.0), R = mk("F-BUCKET", t, 21, p, { push: [680, 700] });
    const m = mother22(R, t, { state: "calm", look: 0.6, blink: 0.1 });
    x.face(m.at.x, m.at.y - 4.4 * m.k, 0.45 * m.k);
    const floor = R.poolAt(MK, { r: 55 });
    return frame(R, m.bucket + m.svg + rim(R, mother, m.pose, m.at, 6.4), floor);
  }
  const u = t - 57.4, p = clamp(u / 1.6), R = mk("F-GIRLDOOR", t, 21, p, { push: [1500, 1560] });
  return frame(R, girlAtDoor(R, t, x, 21));
}

// the girl at G-DOOR, front-on, back on the door: eyes shut -> open (58.40, 5 f wide), lips part 58.60; shout on L15
function girlAtDoor(R, t, x, shot) {
  const ft = pxAt(R, [92, 378, 0]), k = ft.k, s = GA.rest(0), at = { x: ft.x, y: ft.y, k, yaw: 0, on: "floorG" };
  surf("floorG", ft.x, ft.y);
  const breath = Math.sin((t - 57.4) * 2 * Math.PI / 2.4), open = ease((t - 58.40) / (5 / 30));
  let expr;
  const tk0 = shot === 22 ? x.talk("L15", t) : 0, wob = 0.8 + 0.2 * Math.sin(t * 38) * Math.sin(t * 13 + 1), tk = tk0 * wob;
  const lid = 1 - ease((t - 58.30) / 0.12), gz = -0.7;   // eyelids open over 4 f; gaze at the hearth (raw left); lids never snap
  const rest = 0.1 + 0.07 * Math.sin(t * 4.1) + 0.04 * Math.sin(t * 9.3);   // the held mouth breathes, never a fixed O
  if (tk > 0.03) expr = { state: "fear", talk: tk, look: gz, blink: 0 };
  else if (shot === 22 || t >= 58.4) expr = { state: "fear", look: gz, blink: shot === 21 && t < 58.45 ? lid : 0, talk: shot === 22 || t >= 58.6 ? rest : 0 };
  else expr = { state: "calm", blink: lid, look: 0 };
  void open;
  const pose = withHead({ ...s.pose, expr, breath: 1, breathAmp: 0.025, breathSh: 0.05 }, 0, shot === 21 && t < 58.4 ? 1.5 * breath : 0);
  x.face(at.x, at.y - 4.6 * k, 0.45 * k);
  return R.poolAt([92, 378], { r: 50 }) + drawLayered(girl, pose, at) + rim(R, girl, pose, at, 5);
}

// ================================================================ SHOT 22  59.00-63.40
function shot22(t, x) {
  const [fr] = seg(t, [["A", 59.0], ["B", 60.45], ["C", 61.65]]);
  if (fr === "A") {
    const p = clamp((t - 59.0) / 1.45), R = mk("F-BUCKET", t, 22, p, { push: [680, 700] });
    const m = mother22(R, t, { state: "tearful", look: 0.6, blink: 0 });
    x.face(m.at.x, m.at.y - 4.4 * m.k, 0.45 * m.k);
    const sh = t >= 59.33 && t < 59.5 ? 2 * Math.sin((t - 59.33) * 2 * Math.PI / 0.06) : 0;   // 2 px shake on the hiss
    return `<g transform="translate(${sh.toFixed(1)} ${(-sh).toFixed(1)})">` + frame(R, m.bucket + m.svg + rim(R, mother, m.pose, m.at, 6.4), R.poolAt(MK, { r: 55 })) + "</g>";
  }
  if (fr === "B") {
    const R = mk("F-GIRLDOOR", t, 22, clamp((t - 60.45) / 1.2), { push: [1560, 1560] });
    return frame(R, girlAtDoor(R, t, x, 22));
  }
  const p = clamp((t - 61.65) / 1.75), R = mk("F-MDARK", t, 22, p, { push: [1300, 1360] });
  const tk = x.talk("L16", t), turn = 25 * ease((t - 61.70) / (10 / 30));
  const qt = tk * (0.5 + 0.12 * Math.sin(t * 7)), m = mother22(R, t, tk > 0.03 ? { state: "tearful", talk: qt, look: 0.3 } : { state: "tearful", talk: 0.04, look: 0.3 }, { head: turn });
  x.face(m.at.x, m.at.y - 4.4 * m.k, 0.45 * m.k);
  return frame(R, m.bucket + m.svg + rim(R, mother, m.pose, m.at, 6.4), R.poolAt(MK, { r: 55 }));
}

// ================================================================ SHOT 23  63.40-65.60
const GY = 145;      // on the stool, 3/4 back to us, facing the door (the proven 8B stance)
function shot23(t, x) {
  const [fr] = seg(t, [["A", 63.4], ["B", 64.6]]);
  if (fr === "A") {
    const p = clamp((t - 63.4) / 1.2), R = mk("JD-HEARTH", t, 23, p, { push: [1100, 1180] });
    // two soot clumps (3 x flake size) from the flue throat at 64.20 and 64.45, falling 0.4 s
    let clump = "";
    for (const t0 of [64.20, 64.45]) {
      const a = (t - t0) / 0.4;
      if (a < 0 || a > 1) continue;
      const f = R.hearth.flue, sc = f.s ?? 1, hx = f.x + (t0 > 64.3 ? 14 : -10) * sc * 0.4, hy = f.y + a * a * 260 * sc * 0.6;
      clump += `<ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="${(5 * sc * 0.25 + 4).toFixed(1)}" ry="${(4 * sc * 0.25 + 3).toFixed(1)}" fill="#1a1a22" opacity="0.85"/>`;
    }
    return frame(R, clump);
  }
  const u = t - 64.6, R = mk("F-DOOR", t, 23, clamp(u / 1.0), { push: [840, 840] }); const R0 = t < 65.10 ? R : mk("F-DOOR", 64.9, 23, clamp(u / 1.0), { push: [840, 840] }); const R1 = mk("F-DOOR", t, 23, clamp(u / 1.0), { push: [840, 840] });
  const ft = pxAt(R, [95, 360, 31]), k = ft.k, at = { x: ft.x, y: ft.y, k, yaw: GY, on: "stool" };
  surf("stool", ft.x, ft.y, 200);
  const an = R0.door.anchors, st0 = { ...GA.rest(0), Y: GY };
  const near = Math.sin(GY * Math.PI / 180) >= 0 ? "R" : "L", far = near === "R" ? "L" : "R";
  // near hand -> the branch anchor with the larger raw x (the hand on the screen-right side); the far hand -> the other
  const aN = an.shoeR.x >= an.shoeL.x ? an.shoeR : an.shoeL, aF = aN === an.shoeR ? an.shoeL : an.shoeR, nearIsR = aN === an.shoeR;
  const tg = (a) => () => [(a.x - ft.x) / k, (ft.y - a.y) / k];
  const pull = ease((t - 65.10) / 0.35);
  const expr = { state: "fear", look: 0.2, blink: 0 };
  surf("stool2", ft.x, ft.y, 200);
  let pose, svg = "", shoe = "";
  if (t < 65.10) {
    // hands on both branches (contact 64.75), the shoe still on the nail (S0 draws it)
    const s1 = reachTo(GA, st0, near, tg(aN), { t, t0: 64.60, ramp: 0.15, step: false }), s2 = reachTo(GA, s1, far, tg(aF), { t, t0: 64.60, ramp: 0.15, step: false });
    pose = { ...s2.pose, expr };
    svg = drawLayered(girl, pose, at);
  } else {
    const sp = prop("jd-horseshoe").hold(k / HH, { grip: nearIsR ? "R" : "L" });
    const spec = { ...sp, grip: nearIsR ? [4.5, 0] : [-4.5, 0], grip2: nearIsR ? [-4.5, 0] : [4.5, 0] };
    const chest = [0, 3.0];
    const tgt = () => [lerp((aN.x - ft.x) / k, chest[0] + (nearIsR ? 0.17 : -0.17), pull), lerp((ft.y - aN.y) / k, chest[1], pull)];
    const hb = holdBoth(GA, st0, at, spec, { target: tgt, t, t0: 64.60, ramp: 0.15 });
    pose = { ...hb.pose, expr };
    svg = drawLayered(girl, pose, at) + hb.svg;
  }
  x.face(at.x, at.y - 4.6 * k, 0.45 * k);
  void shoe;
  return frame(R1, R1.poolAt([95, 360], { r: 45 }) + svg + rim(R, girl, pose, at, 5));
}

export const shots = [{ shot: 21, draw: shot21 }, { shot: 22, draw: shot22 }, { shot: 23, draw: shot23 }];
