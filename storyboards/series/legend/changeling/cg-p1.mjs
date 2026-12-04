// The Changeling board, PART 1: shots 1-12 (0.00-36.74 at 1x; posted 0.00-34.02). Typed from SHOT-SPEC.md part 1; numbers are the spec's, nothing chosen here.
// Shot object contract + the kit K: header of cg.mjs. Every shot fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// MISSING items (SHOT-SPEC) = one helper each below: mScream (M1, lib has it now -> real API), mFairyReach (M4: the real CC.fairyReach; from/to are
// derived from the spec: the fingertip stops 110 px short of the near ring, on the fallback's approach axis (down-left, 60 deg), coming from off the frame).
import { readFileSync } from "node:fs";
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
import * as CC from "../../../../tools/svg2d/lib/legend-changeling-creature.mjs";

const CCSRC = readFileSync(new URL("../../../../tools/svg2d/lib/legend-changeling-creature.mjs", import.meta.url), "utf8");
const HAS_M1 = /face === "scream"/.test(CCSRC);
// ---- M1 (shot 12): face "scream" + flush 0.35 + fists up beating 3/s; fallback: face "cackle", fingers "fist", body bounce y + 8 |sin(u PI 3)|, headRot 6 sin(u PI 6)
const mScream = (K, u, o) => HAS_M1
  ? CC.changeling({ ...o, face: "scream", flush: 0.35, fists: "up" })
  : CC.changeling({ ...o, y: o.y + 8 * Math.abs(Math.sin(u * Math.PI * 3)), face: "cackle", fingers: "fist", headRot: 6 * Math.sin(u * Math.PI * 6), eyeLook: [-0.3, -0.6] });
// ---- the hanging scissors' near ring: pivot from the lib's own hang formula (thread 8.2 u, sci 0.58, open 60, rot -27) + (-3, -6) u at 17.4 px per u (spec grip)
const HOODK = 17.4;   // spec: scissors ring offset (-3, -6) u at 17.4 px per u
const ringOf = (hood, k) => { const ro = -27 * Math.PI / 180, op = 30 * Math.PI / 180, rt = [Math.sin(op * 0.9) * 5.5, -Math.cos(op * 0.9) * 5.6 - 3.4], tx = rt[0] * Math.cos(ro) - rt[1] * Math.sin(ro), ty = rt[0] * Math.sin(ro) + rt[1] * Math.cos(ro), ks = k * 0.58;
  const ex = hood.x, ey = hood.y + 8.2 * k, px = ex - tx * ks, py = ey - ty * ks; return [px - 3 * HOODK, py - 6 * HOODK]; };
// ---- M4 (shot 2): CC.fairyReach, tip path from -> to along the 60 deg approach axis (down-left); `to` = 110 px short of the ring; registers iron (ring) + alive (fingertip)
const mFairyReach = (K, T, ext, curl, ring) => {
  const d = [-Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)], to = [ring[0] - d[0] * 110, ring[1] - d[1] * 110], from = [to[0] - d[0] * 700, to[1] - d[1] * 700];
  K.iron(ring[0], ring[1]); K.alive(from[0] + (to[0] - from[0]) * ext, from[1] + (to[1] - from[1]) * ext);
  return CC.fairyReach({ from, to, k: 1.0, ext, curl, t: T });
};

const BC = { x: 508, y: 1862, k: 17.4 };   // spec: c = at.cradle for the cradleNight shots (combined-sheets literal)
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 900, ph, ...o });
const eo = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 2;   // ease-out
// the seat x for a seated mother (pelvis on the seat x) + her joints in px; used for lap props
function seatPose(K, name, light, { x, y, u, po = {} }) {
  const ch = CP.mother({ light, t: K.T }), p = CP.pose("mother", name, K.T, po), j0 = CP.joints(ch, p, { x, y, u, owner: "probe" }).Jp, X = x + (x - j0.pelvis[0]);
  return { X, Jp: CP.joints(ch, p, { x: X, y, u, owner: "probe" }).Jp };
}
const headFace = (K, who, light, p, a) => { const ch = who === "wise" ? CP.wise({ light, t: K.T }) : CP.mother({ light, t: K.T }); const j = CP.joints(ch, p, a).Jp; K.face(j.head[0], j.head[1], 13 * a.u); };
const babyFace = (K, c) => K.face(c.x, c.y - 46 * c.k - 12 * c.k, 3.6 * c.k);
// a figure drawn from an explicit pose table (+ held props), face registered
function person(K, name, light, a, { po = {}, edit, holds = [], pose, held = true, face = true, who = "mother" } = {}) {
  const p = pose ?? CP.pose(who, name, K.T, po); if (edit) edit(p);
  if (face) headFace(K, who, light, p, a);
  return K.fig(who, name, light, { x: a.x, y: a.y, u: a.u, yaw: a.yaw, pose: p, held, holds });
}
// hands given as px: convert a pose's `at` hands to the px of their solved grips so mixPose can lerp them
function toPx(K, p, light, a) {
  const ch = CP.mother({ light, t: K.T }), Jp = CP.joints(ch, p, a).Jp, q = JSON.parse(JSON.stringify(p));
  for (const S of ["L", "R"]) { const h = q.hands?.[S]; if (h && h.at && !h.px) { h.px = Jp["grip" + S].slice(); delete h.at; } }
  return q;
}
const emptyThread = (K, hood, sway = 0, k) => CS.prop("thread", hood.x, hood.y, k ?? hood.k, { len: 12, sway }, K.T);
const rockOf = (K, o, c) => Math.sin(K.T * 2.1) * o;

export const shots = [];
const push = (s) => shots.push(s);

// ====================================================================== SHOT 1a / 1b
const s1 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, lin = K.lin;
  let face = "stare", headTurn = -0.6, headRot = -8, eyeLook = [-0.8, 0.1], fingers, fan;
  const hh = E((T - 0.5) / 1.2), ee = E((T - 0.62) / (1.7 - 0.62));
  headTurn = -0.6 * (1 - hh); headRot = -8 * (1 - hh); eyeLook = [-0.8 * (1 - ee), 0.1 * (1 - ee)];
  if (T >= 2.99) { face = "grin"; headRot = 6 * lin((T - 2.99) / (4.75 - 2.99)); const fn = E((T - 3.96) / (4.50 - 3.96)); if (fn > 0) { fingers = "fan"; fan = 0.6 * fn; } }
  K.face(540, 960, 150);
  return CS.view("cradleNight", T, { threat: 0, fingers: 0, thread: false, fire: 1,
    cradleIn: () => K.clipY("cl1", 1730, CC.changeling({ x: 540, y: 935, k: 1.5, pose: "sit_up", face, headTurn, headRot, eyeLook, ...(fingers ? { fingers, fan } : {}), light: "fire", t: T })) }).svg;
};
const P1 = "Fairies were never cute.|In Ireland,|they took your baby...|and left this.|A changeling.";
push({ id: "1a", at: 0.00, end: 2.99, fn: s1, cam: (u, x) => ({ z: 1 + 0.12 * Math.min(1, u / 2.99), cx: 540, cy: 935 }), cap: cap(1590, P1) });
push({ id: "1b", at: 2.99, end: 4.75, fn: s1, cam: (u, x) => ({ z: 1.35 + 0.15 * x.K.E(u / 1.76), cx: 540, cy: 935 }), cap: cap(1590) });

// ====================================================================== SHOT 2
push({ id: "2", at: 4.75, end: 7.59, cap: cap(330, "Never take|the iron scissors|off a cradle."),
  cam: (u) => { const w = Math.min(1, u / 2.84); return { z: 1.45 + 0.10 * w, cx: 520, cy: 700 + 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, c = BC;
    let ext = E((u - 0.3) / 0.85), curl = 0; if (u >= 1.15) { ext = 1 - eo((u - 1.15) / 0.2); curl = eo((u - 1.15) / 0.1); } if (u >= 1.35) ext = 0;
    const turn = 40 * u + (u >= 1.2 ? 18 * Math.exp(-(u - 1.2) * 3) * Math.sin((u - 1.2) * 14) : 0);
    babyFace(K, c);
    return CS.view("cradleNight", T, { thread: true, turn, fingers: 0,
      cradleIn: () => K.clipY("cl2", c.y - 12 * c.k, K.babyIn(c)),
      over: (at) => (u >= 0.3 && u < 1.45 ? mFairyReach(K, T, ext, curl, ringOf(at.hood, at.hood.k)) : "") }).svg;
  } });

// ====================================================================== SHOT 3a / 3b
const s3 = (u3, x) => {
  const { K } = x, T = x.t, E = K.E, c = BC, ub = T - 9.84;
  const fire = 1 - 0.3 * E((ub - 2.0) / 1.0);
  babyFace(K, c);
  return CS.view("cradleNight", T, { thread: true, turn: 12 * Math.sin(T * 1.3), fingers: E((T - 7.59 - 0.2) / 1.4), fire,
    cradleIn: () => K.clipY("cl3", c.y - 12 * c.k, K.babyIn(c)) }).svg;
};
const P3 = "And if it stays...|the real baby|stays with the fairies.|Forever.";
push({ id: "3a", at: 7.59, end: 9.84, fn: s3, cap: cap(260, P3),
  cam: (u, x) => { const w = x.K.E(u / 2.25); return { z: 1.25 + 0.15 * w, cx: 640 + 50 * w, cy: 770 - 70 * w }; } });
push({ id: "3b", at: 9.84, end: 13.31, fn: s3, cap: cap(170),
  cam: (u, x) => { const w = u / 3.47; return { z: 1.90 + 0.15 * w, cx: 520, cy: 1040 + 20 * w }; } });

// ====================================================================== SHOT 4
push({ id: "4", at: 13.31, end: 16.54, cap: cap(170, "That night,|a mother|was so tired..."),
  cam: (u) => { const w = Math.min(1, u / 3.23); return { z: 1 + 0.10 * w, cx: 540 - 40 * w, cy: 960 + 40 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E;
    const nod = u < 2.2 ? 8 * u / 2.2 : 8 + 6 * K.lin((u - 2.2) / 0.8), open = 1 - 0.55 * E((u - 2.4) / 0.6);
    return CS.view("chairWide", T, { light: "EM", ember: 0.3 * K.lin(u / 3.23), thread: true,
      cradleIn: (at) => K.clipY("cl4", at.cradle.y - 12 * at.cradle.k, K.babyIn(at.cradle)),
      people: (at) => {
        const ch = at.chair, base = { x: ch.x, y: ch.y + 42 * ch.k, u: ch.k }, sp = seatPose(K, "sit_mend", "NF", base), a = { x: sp.X, y: base.y, u: base.u };
        return person(K, "sit_mend", "NF", a, { edit: (p) => {
          p.hands.R.at = [p.hands.R.at[0], p.hands.R.at[1] + 6 * Math.abs(Math.sin(u * Math.PI * 0.9)), p.hands.R.at[2]];
          p.head.nod += nod; p.expr = { ...p.expr, open };
        } });
      } }).svg;
  } });

// ====================================================================== SHOT 5
push({ id: "5", at: 16.54, end: 19.84, cap: cap(300, "she took|the scissors down.|Just to cut|one thread."),
  cam: (u) => { const w = Math.min(1, u / 3.3); return { z: 1.60 + 0.10 * w, cx: 560 + 40 * w, cy: 640 - 40 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, f = 0.3 + 0.15 * E((u - 1.2) / 2.1);
    let hoodAt = null;
    const hood = CS.view("cradleNight", T, {}).at.hood, ring = ringOf(hood, hood.k);
    let rk = 0.4 + 0.4 * E(u / 0.6), px, hp = "open", scissorsHeld = u >= 0.95;
    if (u >= 0.6) {
      px = ring.slice();
      if (u >= 0.74) hp = "grip";
      if (u >= 0.95) px[1] -= 40 * Math.sin(Math.PI * K.clamp((u - 0.95) / 0.4));
      if (u >= 1.35) { const w = E((u - 1.35) / 0.65); px = [px[0] + (120 - px[0]) * w, px[1] + (1500 - px[1]) * w]; }
    }
    const fs = (T2) => CC.fairyFingers({ x: 757, y: 275, k: 1.0, over: [f, 0, 0, 0], t: T2 });
    return CS.view("cradleNight", T, { light: "EM", ember: 0.4, thread: u < 0.95, fingers: 0,
      behind: (at) => fs(T) + (() => { const a = { x: 250, y: 1760, u: 9.5 }; return person(K, "reach_up", "NF", a, { po: { k: rk }, face: false, held: false,
        edit: px ? (p) => { p.hands.R = { px, pose: hp, elbow: 1 }; } : null,
        holds: scissorsHeld ? [{ kind: "scissors", hand: "R", open: 39, rot: 180 + 22 * Math.sin((u - 0.95) * 7) * Math.exp(-(u - 0.95) * 2) }] : [] }); })(),
      cradleIn: () => K.clipY("cl5", BC.y - 12 * BC.k, K.babyIn(BC)),
      over: (at) => (u >= 0.95 ? emptyThread(K, at.hood, 8 * Math.sin(u * 5) * Math.exp(-(u - 0.95))) : "") }).svg;
  } });

// ====================================================================== SHOTS 6 / 8 shared: the lap
const LAP = (K, Jp, u11) => { const mx = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m = mx(Jp.pelvis, mx(Jp.kneeL, Jp.kneeR)); return [m[0], m[1] - 3 * u11]; };
// seated asleep mother with the open scissors in her lap, the sock on her L knee (6, 8): returns svg
function lapMother(K, light, po, openExpr, o = {}) {
  const base = { x: 300, y: 1745, u: 11 }, sp = seatPose(K, "doze", light, { ...base, po }), lap = LAP(K, sp.Jp, 11), a = { x: sp.X, y: 1745, u: 11 };
  const figSvg = person(K, "doze", light, a, { po, edit: (p) => { p.hands.R = { px: [lap[0] + 6 * 11, lap[1]], pose: "palm", elbow: -1 }; if (openExpr != null) p.expr = { ...p.expr, open: openExpr }; } });
  return figSvg + CS.prop("scissors", lap[0], lap[1], 11, { hang: false, open: 38, rot: -90 }, K.T) + CP.prop("sock", sp.Jp.kneeL[0], sp.Jp.kneeL[1] - 2 * 11, 11, {});
}

// ====================================================================== SHOT 6
push({ id: "6", at: 19.84, end: 23.14, cap: cap(1480, "The fire burned low.|Her eyes closed."),
  cam: (u, x) => { const w = x.K.E((u - 0.3) / 3.0); return { z: 1 + 0.45 * w, cx: 540 - 168 * w, cy: 960 + 290 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E;
    const nod = u < 2.29 ? 0.2 + 0.4 * E(u / 2.0) : 0.6 + 0.4 * E((u - 2.29) / 0.71), open = 0.45 - 0.45 * E((u - 2.3) / 0.6);
    return CS.view("chairWide", T, { light: "EM", ember: 0.3 + 0.7 * K.lin(u / 3.3), thread: false,
      cradleIn: (at) => K.clipY("cl6", at.cradle.y - 12 * at.cradle.k, K.babyIn(at.cradle)),
      people: () => lapMother(K, "NF", { nod }, open),
      over: (at) => emptyThread(K, at.hood, 0, 9.5) }).svg;
  } });

// ====================================================================== SHOT 7
push({ id: "7", at: 23.14, end: 24.64, cap: null,
  cam: (u) => { const w = u / 1.5; return { z: 1 + 0.12 * w, cx: 540 - 58 * w, cy: 960 - 10 * w }; },
  fn: (u, x) => CS.view("latch", x.t, { light: "EM", fingers: 1, latch: x.K.E((u - 0.3) / 0.6) }).svg });

// ====================================================================== SHOT 8
const rotG = (deg, c, body) => `<g transform="rotate(${deg.toFixed(3)} ${c.x} ${c.y})">${body}</g>`;
push({ id: "8", at: 24.64, end: 27.80, cap: { x: 540, y: 170, width: 700, ph: "The cradle rocked.|Nobody touched it." },
  cam: (u) => { const w = u / 3.16; return { z: 1 + 0.08 * w, cx: 540 + 20 * w, cy: 960 }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, rock = 6 * E((u - 0.3) / 0.5), sh = E(u / 0.8);
    return CS.view("chairWide", T, { light: "EM", ember: 1, rock, shadows: sh, thread: false,
      cradleIn: (at) => rotG(Math.sin(T * 2.1) * rock, at.cradle, K.clipY("cl8", at.cradle.y - 12 * at.cradle.k, K.babyIn(at.cradle))),
      people: () => lapMother(K, "NF", { nod: 1 }, 0),
      over: (at) => rotG(Math.sin(T * 2.1) * rock, at.cradle, emptyThread(K, at.hood, 0, 9.5)) }).svg;
  } });

// ====================================================================== SHOT 9
push({ id: "9", at: 27.80, end: 28.80, cap: null,
  cam: () => ({ z: 1.60, cx: 743, cy: 1150 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, rock = 3;
    return CS.view("chairWide", T, { light: "EM", ember: 1, rock, shadows: 1, thread: false,
      cradleIn: (at) => rotG(Math.sin(T * 2.1) * rock, at.cradle, K.clipY("cl9", at.cradle.y - 12 * at.cradle.k,
        (u < 0.2 ? K.babyIn(at.cradle) : "") + (u >= 0.95 ? CC.changeling({ x: 790, y: 1010, k: K.ccK(9.5), pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T }) : ""))),
      over: (at, cam, M) => {
        // director 4 Dec: the swap falls INSIDE the moon patch (at.shadow box): a moon wash + the shadow hands + bundles clipped to the box, bundle lowered at the box bottom - 60, lifted 420 px above
        const [bx, by, bw, bh] = at.shadow, hx = bx + bw / 2, hy = by + bh - 60;
        const hands = (u >= 0.2 && u < 0.5 ? CC.shadowHands({ x: hx, y: hy, k: 1.0, u: 1 - E((u - 0.2) / 0.25), t: T, bundle: true }) : "")
          + (u >= 0.5 && u < 0.95 ? CC.shadowHands({ x: hx, y: hy, k: 1.0, u: E((u - 0.5) / 0.45), t: T, bundle: true }) : "");
        return rotG(Math.sin(T * 2.1) * rock, at.cradle, emptyThread(K, at.hood, 0, 9.5))
          + (hands ? `<clipPath id="sh9c"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}"/></clipPath><g clip-path="url(#sh9c)"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${M.moonsq}" opacity="0.3" style="mix-blend-mode:screen"/>${hands}</g>` : ""); } }).svg;
  } });

// ====================================================================== SHOT 10a / 10b
const P10 = "She woke.|Her baby|was right there.";
push({ id: "10a", at: 28.80, end: 30.05, cap: cap(1480, P10),
  cam: (u) => { const w = u / 1.25; return { z: 1 + 0.10 * w, cx: 540 + 40 * w, cy: 960 + 40 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E;
    const nod = 1 - E((u - 0.5) / 0.2), open = E((u - 0.55) / 0.1), headYaw = 30 * E((u - 0.5) / 0.2), w = E((u - 0.9) / 0.35);
    const base = { x: 300, y: 1745, u: 11 }, sp = seatPose(K, "doze", "NF", { ...base, po: { nod } }), a = { x: sp.X, y: 1745, u: 11 };
    const lap = LAP(K, sp.Jp, 11);
    const doze = CP.pose("mother", "doze", T, { nod }); doze.expr = { ...doze.expr, shut: false, open, brow: u >= 0.5 ? 0.8 : doze.expr.brow }; doze.head = { ...doze.head, yaw: headYaw };
    doze.hands.R = { px: [lap[0] + 6 * 11, lap[1]], pose: "palm", elbow: -1 };
    const pose = w > 0 ? K.mixPose(doze, CP.pose("mother", "run", T, { k: 0 }), w) : doze;
    return CS.view("chairWide", T, { light: "EM", ember: 1, shadows: 0, rock: 0, thread: false,
      cradleIn: (at) => K.clipY("cl10a", at.cradle.y - 12 * at.cradle.k, CC.changeling({ x: 790, y: 1010, k: K.ccK(9.5), pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T })),
      people: () => person(K, "doze", "NF", a, { pose, holds: u >= 1.05 ? [{ kind: "scissors", hand: "L", open: 39, rot: 180 }] : [] })
        + (u < 1.05 ? CS.prop("scissors", lap[0], lap[1], 11, { hang: false, open: 38, rot: -90 }, T) : ""),
      over: (at) => emptyThread(K, at.hood, 0, 9.5) }).svg;
  } });
push({ id: "10b", at: 30.05, end: 31.46, cap: cap(1480),
  cam: (u) => { const w = u / 1.41; return { z: 1 + 0.08 * w, cx: 540 - 40 * w, cy: 960 + 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, X = -250 + 450 * E(u / 0.95), kk = (u * 1.6) % 1, w = E((u - 0.95) / 0.45);
    const a = { x: X, y: 1700, u: 9.5, yaw: 75 };
    const run = CP.pose("mother", "run", T, { k: kk });
    const lean = CP.pose("mother", "lean_cradle", T, { expr: { smile: 0.2 } });
    const cr = CS.view("cradleNight", T, {}).at.cradle;   // R palm on the cradle's near rim: (+26, -40) u from the cradle origin at at.cradle's scale (computed, not by eye)
    lean.hands.R = { px: [cr.x + 26 * cr.k, cr.y - 40 * cr.k], pose: "palm", elbow: -1 };
    let pose = run;
    if (w > 0) { const r2 = toPx(K, run, "NF", a), l2 = toPx(K, lean, "NF", a); pose = K.mixPose(r2, l2, w); }
    pose.expr = { ...pose.expr, brow: 0.8 - 0.6 * E((u - 1.1) / 0.3) };
    { const Jp = CP.joints(CP.mother({ light: "NF", t: T }), pose, a).Jp; K.iron(Jp.gripL[0], Jp.gripL[1]); K.alive(540, 1100); }   // iron-distance register: scissors in her L hand vs the changeling in the cradle
    return CS.view("cradleNight", T, { light: "EM", ember: 1, thread: false, fingers: 0,
      cradleIn: () => K.clipY("cl10", 1730, CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T })),
      people: (at) => person(K, "run", "NF", a, { pose, holds: [{ kind: "scissors", hand: "L", open: 39, rot: 180 }] }),
      over: (at) => emptyThread(K, at.hood) }).svg;
  } });

// ====================================================================== SHOT 11a / 11b
push({ id: "11a", at: 31.46, end: 33.66, cap: cap(650, "Asleep."),
  cam: (u) => { const w = u / 2.2; return { z: 1 + 0.08 * w, cx: 540 + 20 * w, cy: 960 - 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, c = { x: 640, y: 1408, k: 11.5 };
    const a = { x: 340, y: 1468, u: 10 }, yawF = (v) => 28 + (-60 - 28) * E((v - 1.7) / 0.5), headLead = yawF(u + 0.1) - yawF(u);
    const lean = CP.pose("mother", "lean_cradle", T, { expr: { smile: 0.6 * E((u - 0.4) / 0.3) } });
    lean.hands.R = { px: [640 - 26 * 11.5, 1408 - 40 * 11.5], pose: "palm", elbow: -1 };
    const hang = CP.pose("mother", "hang_scissors", T, {}); hang.hands.L = { ...hang.hands.L, px: [610, 580] }; hang.hands.R = { ...hang.hands.R, px: [670, 580] }; delete hang.hands.L.at; delete hang.hands.R.at;
    let pose = lean;
    if (u >= 1.0) pose = K.mixPose(toPx(K, lean, "NF", a), hang, E((u - 1.0) / 0.35));
    if (u >= 1.7) pose = hang;
    pose = { ...pose, head: { ...pose.head, yaw: (pose.head?.yaw ?? 0) + (u >= 1.7 ? headLead : 0) } };
    const ay = u >= 1.7 ? { yaw: yawF(u) } : {};
    return CS.view("hearthCradle", T, { light: "NF", shells: false, thread: u >= 1.7, turn: 0,
      cradleIn: () => K.clipY("cl11", 1408 - 14 * 11.5, CC.changeling({ x: 640, y: 1408 - 48 * 11.5, k: K.ccK(11.5), pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T })),
      people: () => person(K, "lean_cradle", "NF", { ...a, ...ay }, { pose, held: false, holds: u < 1.7 ? [{ kind: "scissors", hand: "L", open: 39, rot: 180 }] : [] }) }).svg;
  } });
push({ id: "11b", at: 33.66, end: 34.06, cap: null, cam: () => ({ z: 2.0, cx: 540, cy: 1100 }),
  fn: (u, x) => { const { K } = x, T = x.t; K.face(540, 1100, 150);
    return CS.view("cradleNight", T, { thread: true, fingers: 0,
      cradleIn: () => K.clipY("cl11b", 1730, CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "lie", face: u < 0.1 ? "wide_eyes_flash" : "sleep", headTurn: 0, light: "fire", t: T })) }).svg; } });

// ====================================================================== SHOT 12
push({ id: "12", at: 34.06, end: 36.74, cap: cap(420, "But by morning,|it would not|stop screaming."),
  cam: (u) => { const w = u / 2.68; return { z: 1 + 0.20 * w, cx: 540, cy: 960 - 25 * w }; },
  fn: (u, x) => { const { K } = x, T = x.t; K.face(540, 960, 150);
    return CS.view("morning", T, { threat: 0, thread: true, turn: 6 * Math.sin(T),
      cradleIn: () => K.clipY("cl12", 1730, mScream(K, u, { x: 540, y: 935, k: 1.5, pose: "sit_up", light: "fire", t: T })) }).svg; } });
