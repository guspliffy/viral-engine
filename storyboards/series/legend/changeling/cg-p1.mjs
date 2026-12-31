// The Changeling board, PART 1: shots 1-12 (0.00-36.74 at 1x; posted 0.00-34.02). Typed from SHOT-SPEC.md part 1; numbers are the spec's, nothing chosen here.
// Shot object contract + the kit K: header of cg.mjs. Every shot fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// MISSING items (SHOT-SPEC) = one helper each below: mScream (M1, lib has it now -> real API), mFairyReach (M4: the real CC.fairyReach; from/to are
// derived from the spec: the fingertip stops 110 px short of the near ring, on the fallback's approach axis (down-left, 60 deg), coming from off the frame).
import { readFileSync } from "node:fs";
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
import * as CC from "../../../../tools/svg2d/lib/legend-changeling-creature.mjs";
import { heldProp, surface, plantFeet, stopAt } from "../../../../tools/svg2d/lib/contacts.mjs";

const CCSRC = readFileSync(new URL("../../../../tools/svg2d/lib/legend-changeling-creature.mjs", import.meta.url), "utf8");
const HAS_M1 = /face === "scream"/.test(CCSRC);
// ---- M1 (shot 12): face "scream" + flush 0.35 + fists up beating 3/s; fallback: face "cackle", fingers "fist", body bounce y + 8 |sin(u PI 3)|, headRot 6 sin(u PI 6)
const mScream = (K, u, o) => HAS_M1
  ? CC.changeling({ ...o, face: "scream", flush: 0.35, fists: "up" })
  : CC.changeling({ ...o, y: o.y + 8 * Math.abs(Math.sin(u * Math.PI * 3)), face: "cackle", fingers: "fist", headRot: 6 * Math.sin(u * Math.PI * 6), eyeLook: [-0.3, -0.6] });
// ---- the hanging scissors, from the cradle view's own hang formula (PR.scissors / the thread in CS.cradle): pivot, scale ks, the near ring centre, turn about the vertical axis. len = thread length u (8.2 close views, 7 default).
const PI = Math.PI, hoodC = {};
const hoodOf = (name) => (hoodC[name] ??= CS.view(name, 0, {}).at.hood);
function SCI(hood, T, turn = 0, len = 8.2, rotD = -27, openD = 60) {
  const ks = hood.k * 0.58, op = openD / 2 * PI / 180, ro = rotD * PI / 180, c = Math.cos(ro), s = Math.sin(ro), rt = [Math.sin(op * 0.9) * 5.5, -Math.cos(op * 0.9) * 5.6 - 3.4];
  const tx = rt[0] * c - rt[1] * s, ty = rt[0] * s + rt[1] * c, sway = Math.sin(T * 0.8) * (turn ? 0.5 : 0.25) * hood.k, pv = [hood.x + sway * 0.3 - tx * ks, hood.y + len * hood.k - ty * ks];
  const cs = Math.cos(turn * PI / 180), sx = Math.sign(cs || 1) * Math.max(0.14, Math.abs(cs)), T2 = (a, b) => [pv[0] + ((a * sx) * c - b * s) * ks, pv[1] + ((a * sx) * s + b * c) * ks];
  return { pivot: pv, ks, ring: T2(Math.sin(op * 0.9) * 5.5, -Math.cos(op * 0.9) * 5.6), ringOff: [Math.sin(op * 0.9) * 5.5, -Math.cos(op * 0.9) * 5.6] };
}
// M4 (shot 2): CC.fairyReach; from/to are the fingertip at ext 0 / 1 (Sol fix 2: `to` = the touch point on the scissors' near ring, no iron/alive register: the touch is the point)
const mFairyReach = (T, ext, curl, from, to) => CC.fairyReach({ from, to, k: 1.0, ext, curl, t: T });
// P5: the doze head follows the neck (tilt split, headcheck <= 40 deg apart)
const dozeFix = (p, n) => { p.head = { ...p.head, tilt: -6 * n }; return p; };
const rotG = (deg, c, body) => `<g transform="rotate(${deg.toFixed(3)} ${c.x} ${c.y})">${body}</g>`;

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


// ====================================================================== SHOT 1a / 1b   (Sol fix 1 + P3: the cut is at 2.60; the frown eases to the grin over 2.10-2.60, the grin carries over the cut)
const s1 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, lin = K.lin;
  let face = "stare", headTurn = -0.6, headRot = -8, eyeLook = [-0.8, 0.1], fingers, fan, grinMix;
  const hh = E((T - 0.5) / 1.2), ee = E((T - 0.62) / (1.7 - 0.62));
  headTurn = -0.6 * (1 - hh); headRot = -8 * (1 - hh); eyeLook = [-0.8 * (1 - ee), 0.1 * (1 - ee)];
  if (T >= 2.6) { face = "grin"; headRot = 6 * lin((T - 2.6) / (4.75 - 2.6)); const fn = E((T - 3.96) / (4.50 - 3.96)); if (fn > 0) { fingers = "fan"; fan = 0.6 * fn; } }
  else if (T > 2.1) grinMix = E((T - 2.1) / 0.5);
  K.face(540, 960, 150);
  return CS.view("cradleNight", T, { threat: 0, fingers: 0, thread: false, fire: 1,
    cradleIn: () => K.clipY("cl1", 1730, CC.changeling({ x: 540, y: 935, k: 1.5, pose: "sit_up", face, headTurn, headRot, eyeLook, ...(grinMix ? { grinMix } : {}), ...(fingers ? { fingers, fan } : {}), light: "fire", t: T })) }).svg;
};
const P1 = "Fairies were never cute.|In Ireland,|they took your baby...|and left this.|A changeling.";
push({ id: "1a", at: 0.00, end: 2.60, fn: s1, cam: (u, x) => ({ z: 1 + 0.12 * Math.min(1, u / 2.6), cx: 540, cy: 935 }), cap: cap(1590, P1) });
push({ id: "1b", at: 2.60, end: 4.75, fn: s1, cam: (u, x) => ({ z: 1.35 + 0.15 * x.K.E(u / 2.15), cx: 540, cy: 935 }), cap: cap(1590) });

// ====================================================================== SHOT 2a / 2b   (P3: 2a 4.75-6.20 wide, 2b 6.20-7.59 closer; Sol fix 2: the fingertips TOUCH the near ring on 5.83, recoil from there, the swing starts on the touch frame; fix 3: the turn eases to 3a's value)
const UT = 1.08, TT = 4.75 + UT;
const s2 = (_u, x) => {
  const { K } = x, T = x.t, E = K.E, c = BC, u = T - 4.75, du = u - UT, hood = hoodOf("cradleNight");
  const swing = du >= 0 ? 18 * Math.exp(-du * 5) * Math.sin(du * 14) : 0, bl = E((T - 6.4) / 1.19);
  const turn = (40 * u + swing) * (1 - bl) + 12 * Math.sin(T * 1.3) * bl;
  const dir = [-Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)], ringT = SCI(hood, TT, 40 * UT).ring, to = [ringT[0] - dir[0] * 24, ringT[1] - dir[1] * 24], from = [to[0] - dir[0] * 700, to[1] - dir[1] * 700];
  const ext = u < UT ? E((u - 0.3) / (UT - 0.3)) : 1 - eo(du / 0.5), curl = du >= 0 ? eo(du / 0.1) : 0;
  babyFace(K, c);
  return CS.view("cradleNight", T, { thread: true, turn, fingers: 0,
    cradleIn: () => K.clipY("cl2", c.y - 12 * c.k, K.babyIn(c)),
    over: () => (u >= 0.3 && du < 0.55 ? mFairyReach(T, ext, curl, from, to) : "") }).svg;
};
push({ id: "2a", at: 4.75, end: 6.20, cap: cap(330, "Never take|the iron scissors|off a cradle."), fn: s2,
  cam: (u) => { const w = Math.min(1, u / 2.84); return { z: 1.45 + 0.10 * w, cx: 520, cy: 700 + 20 * w }; } });
push({ id: "2b", at: 6.20, end: 7.59, cap: cap(330), fn: s2, cam: (u) => ({ z: 1.8 + 0.05 * u / 1.39, cx: 560, cy: 690 }) });

// ====================================================================== SHOT 3a / 3b   (fix 4: four fingers SLIDE in over the sill (CC.fairyFingers slide), then creep; fix 5: the baby breathes + one lip move)
const s3 = (u3, x) => {
  const { K } = x, T = x.t, E = K.E, c = BC, ub = T - 9.84, fire = 1 - 0.3 * E((ub - 2.0) / 1.0), bed = c.y - 12 * c.k;
  const hum = T > 11.2 && T < 12.1 ? 0.32 * Math.sin(Math.PI * (T - 11.2) / 0.9) ** 2 : 0, br = 1 + 0.015 * Math.sin(2 * Math.PI * 0.35 * T);
  babyFace(K, c);
  return CS.view("cradleNight", T, { thread: true, turn: 12 * Math.sin(T * 1.3), fingers: 0, fire,
    behind: () => CC.fairyFingers({ x: 757, y: 275, k: 1.0, slide: eo((T - 8.2) / 0.6), curl: E((T - 8.8) / 1.2), t: T }),
    cradleIn: () => K.clipY("cl3", bed, `<g transform="translate(0 ${bed}) scale(1 ${br.toFixed(4)}) translate(0 ${-bed})">${K.babyIn(c, hum ? { baby: { hum } } : {})}</g>`) }).svg;
};
const P3 = "And if it stays...|the real baby|stays with the fairies.|Forever.";
push({ id: "3a", at: 7.59, end: 9.84, fn: s3, cap: cap(260, P3),
  cam: (u, x) => { const w = x.K.E(u / 2.25); return { z: 1.25 + 0.15 * w, cx: 640 + 50 * w, cy: 770 - 70 * w }; } });
push({ id: "3b", at: 9.84, end: 13.31, fn: s3, cap: cap(170),
  cam: (u, x) => { const w = u / 3.47; return { z: 1.90 + 0.15 * w, cx: 520, cy: 1040 + 20 * w }; } });

// ====================================================================== SHOT 4   (fix 6: the needle hand does slow stitch loops, 2 per 3 s; the sock hand follows a little)
push({ id: "4", at: 13.31, end: 16.54, cap: cap(170, "That night,|a mother|was so tired..."),
  cam: (u) => { const w = Math.min(1, u / 3.23); return { z: 1 + 0.10 * w, cx: 540 - 40 * w, cy: 960 + 40 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E;
    const nod = u < 2.2 ? 8 * u / 2.2 : 8 + 6 * K.lin((u - 2.2) / 0.8), open = 1 - 0.55 * E((u - 2.4) / 0.6), ph = u * 2 * Math.PI / 1.5;
    return CS.view("chairWide", T, { light: "EM", ember: 0.3 * K.lin(u / 3.23), thread: true,
      cradleIn: (at) => K.clipY("cl4", at.cradle.y - 12 * at.cradle.k, K.babyIn(at.cradle)),
      people: (at) => {
        const ch = at.chair, base = { x: ch.x, y: ch.y + 42 * ch.k, u: ch.k }, sp = seatPose(K, "sit_mend", "NF", base), a = { x: sp.X, y: base.y, u: base.u };
        return person(K, "sit_mend", "NF", a, { edit: (p) => {
          const R = p.hands.R.at, L = p.hands.L.at;   // R = the needle hand: a loop in the (up, forward) plane, 1.5 s per stitch; L = the sock hand follows a little
          p.hands.R.at = [R[0] + 1.2 * Math.sin(ph), R[1] + 3.2 + 3.2 * Math.sin(ph), R[2] + 4.5 * Math.cos(ph) - 4.5];
          p.hands.L.at = [L[0], L[1] + 0.9 * Math.sin(ph + 1.1), L[2] + 1.2 * Math.cos(ph + 1.1)];
          p.head.nod += nod; p.expr = { ...p.expr, open };
        } });
      } }).svg;
  } });

// ====================================================================== SHOT 5   (fixes 7, 8, 9: eased reach round the OUTSIDE of her head to the true ring; the scissors hang from her hand by the ring (same art/scale/angle as on the thread);
//   the lowering goes left/down toward her lap, tips >= 250 px from the baby's bonnet centre (508, 1062) = 60 px off its frill)
push({ id: "5", at: 16.54, end: 19.84, cap: cap(300, "she took|the scissors down.|Just to cut|one thread."),
  cam: (u) => { const w = Math.min(1, u / 3.3); return { z: 1.60 + 0.10 * w, cx: 560 + 40 * w, cy: 640 - 40 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, f = 0.3 + 0.15 * E((u - 1.2) / 2.1), hood = hoodOf("cradleNight"), g = SCI(hood, T, 0), R0 = g.ring;
    const rk = 0.4 + 0.4 * E(u / 0.6), held = u >= 0.95, A = [R0[0] - 190, R0[1] + 200];
    let px = [A[0] + (R0[0] - A[0]) * E(u / 0.74), A[1] + (R0[1] - A[1]) * E(u / 0.74)], hp = u >= 0.74 ? "grip" : "open";
    if (u >= 0.95) px[1] -= 40 * Math.sin(Math.PI * K.clamp((u - 0.95) / 0.4));
    if (u >= 1.35) { const W = [R0, [430, 610], [290, 740], [190, 900], [100, 1070]], s = E((u - 1.35) / 1.5) * 4, i = Math.min(3, Math.floor(s)), q = s - i; px = [W[i][0] + (W[i + 1][0] - W[i][0]) * q, W[i][1] + (W[i + 1][1] - W[i][1]) * q]; }
    const fs = (T2) => CC.fairyFingers({ x: 757, y: 275, k: 1.0, over: [f, 0, 0, 0], t: T2 });
    const rot = -27 + 18 * Math.sin((u - 0.95) * 7) * Math.exp(-(u - 0.95) * 2);
    return CS.view("cradleNight", T, { light: "EM", ember: 0.4, thread: u < 0.95, fingers: 0,
      behind: (at) => fs(T) + (() => { const a = { x: 250, y: 1760, u: 9.5 }; const fig = person(K, "reach_up", "NF", a, { po: { k: rk }, face: false, held: false, edit: (p) => { p.hands.R = { px, pose: hp, elbow: 1 }; } });
        if (!held) return fig;
        const J = CP.joints(CP.mother({ light: "NF", t: T }), (() => { const p = CP.pose("mother", "reach_up", T, { k: rk }); p.hands.R = { px, pose: hp, elbow: 1 }; return p; })(), a).Jp, hpz = heldProp({ id: "scissors", hand: { grip: J.gripR, ang: 0 }, by: "mother-reach_up.R", grip: g.ringOff, k: g.ks, turn: false, rot0: rot });
        return fig + CS.prop("scissors", hpz.x, hpz.y, g.ks, { hang: true, open: 60, rot }, T); })(),
      cradleIn: () => K.clipY("cl5", BC.y - 12 * BC.k, K.babyIn(BC)),
      over: () => (held ? emptyThread(K, hood, 8 * Math.sin(u * 5) * Math.exp(-(u - 0.95))) : "") }).svg;
  } });

// ====================================================================== SHOTS 6 / 8 shared: the lap
const LAP = (K, Jp, u11) => { const mx = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m = mx(Jp.pelvis, mx(Jp.kneeL, Jp.kneeR)); return [m[0], m[1] - 3 * u11]; };
// seated asleep mother with the open scissors in her lap, the sock on her L knee (6, 8): returns svg. P5: dozeFix. openExpr > 0.02: lids half open (shut false)
function lapMother(K, light, po, openExpr, o = {}) {
  const base = { x: 300, y: 1745, u: 11 }, sp = seatPose(K, "doze", light, { ...base, po }), lap = LAP(K, sp.Jp, 11), a = { x: sp.X, y: 1745, u: 11 };
  const figSvg = person(K, "doze", light, a, { po, edit: (p) => { dozeFix(p, po.nod ?? 0.6); p.hands.R = { px: [lap[0] + 6 * 11, lap[1]], pose: "palm", elbow: -1 }; if (openExpr != null) p.expr = { ...p.expr, shut: !(openExpr > 0.02), open: openExpr }; } });
  return figSvg + CS.prop("scissors", lap[0], lap[1], 11, { hang: false, open: 38, rot: -90 }, K.T) + CP.prop("sock", sp.Jp.kneeL[0], sp.Jp.kneeL[1] - 2 * 11, 11, {});
}

// ====================================================================== SHOT 6   (fix 10: eyes half open at the start, close on the word "closed"; P1: the camera ends lower/further so her whole head stays in frame)
push({ id: "6", at: 19.84, end: 23.14, cap: cap(1480, "The fire burned low.|Her eyes closed."),
  cam: (u, x) => { const w = x.K.E((u - 0.3) / 3.0); return { z: 1 + 0.30 * w, cx: 540 - 125 * w, cy: 960 + 100 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, wc = (K.LINE.L06.words.find((w) => /closed/i.test(w[0])) ?? [0, 21.9])[1];
    const nod = u < 2.29 ? 0.2 + 0.4 * E(u / 2.0) : 0.6 + 0.4 * E((u - 2.29) / 0.71), open = 0.5 * (1 - E((T - wc) / 0.7));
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
push({ id: "8", at: 24.64, end: 27.80, cap: { x: 540, y: 170, width: 700, ph: "The cradle rocked.|Nobody touched it." },
  cam: (u) => { const w = u / 3.16; return { z: 1 + 0.08 * w, cx: 540 + 20 * w, cy: 960 }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, rock = 6 * E((u - 0.3) / 0.5), sh = E(u / 0.8);
    return CS.view("chairWide", T, { light: "EM", ember: 1, rock, shadows: sh, thread: false,
      cradleIn: (at) => rotG(Math.sin(T * 2.1) * rock, at.cradle, K.clipY("cl8", at.cradle.y - 12 * at.cradle.k, K.babyIn(at.cradle))),
      people: () => lapMother(K, "NF", { nod: 1 }, 0),
      over: (at) => rotG(Math.sin(T * 2.1) * rock, at.cradle, emptyThread(K, at.hood, 0, 9.5)) }).svg;
  } });

// ====================================================================== SHOT 9   (fix 12: shadow hands LIFT the real bundle up out of the hood (0.4 s, eased) while the second bundle (the changeling) comes DOWN in the same frames;
//   both clipped by the cradle hood outline (curved), no rectangle; it ends with the changeling in place = 10a's first frame)
const CHL = (K, T) => CC.changeling({ x: 790, y: 1010, k: K.ccK(9.5), pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T });
push({ id: "9", at: 27.80, end: 28.80, cap: null,
  cam: () => ({ z: 1.60, cx: 743, cy: 1150 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, rock = 3, lift = E((u - 0.2) / 0.4), grab = E(u / 0.2), rel = E((u - 0.6) / 0.25);
    return CS.view("chairWide", T, { light: "EM", ember: 1, rock, shadows: 1, thread: false,
      cradleIn: (at) => {
        const cr = at.cradle, bed = cr.y - 12 * cr.k, clip = `<clipPath id="ho9"><path d="${CS.cradleOutlineD(cr.x, cr.y, cr.k, {})}"/></clipPath>`, by = cr.y - 46 * cr.k, kh = 1.8, nB = 1150;
        const real = u < 0.62 ? `<g transform="translate(${-50 * lift} ${-nB * lift})">${K.babyIn(cr)}</g>` : "";
        const chg = u >= 0.2 ? `<g transform="translate(${50 * (1 - lift)} ${-1100 * (1 - lift)})">${CHL(K, T)}</g>` : "";
        const hA = u < 0.75 ? CC.shadowHands({ x: 790 - 50 * lift, y: by + 120 - nB * lift, k: kh, u: grab, t: T, bundle: false }) : "";
        const hB = u >= 0.2 && u < 0.88 ? CC.shadowHands({ x: 790 + 50 * (1 - lift), y: 1050 - 1100 * (1 - lift), k: kh, u: 1 - rel, t: T, bundle: false }) : "";
        return rotG(Math.sin(T * 2.1) * rock, cr, clip + K.clipY("cl9", bed, `<g clip-path="url(#ho9)">${real}${chg}</g>`) + hA + hB);
      },
      over: (at) => rotG(Math.sin(T * 2.1) * rock, at.cradle, emptyThread(K, at.hood, 0, 9.5)) }).svg;
  } });

// ====================================================================== SHOT 10a   (fixes 11, 13, P5: the sock stays in her lap, falls when she jumps up; sit -> half-rise -> stand in 0.3 s; scissors stay in the L hand, lap -> carried low, small arm swing)
const P10 = "She woke.|Her baby|was right there.";
push({ id: "10a", at: 28.80, end: 30.05, cap: cap(1480, P10),
  cam: (u) => { const w = u / 1.25; return { z: 1 + 0.10 * w, cx: 540 + 40 * w, cy: 960 - 20 * w }; },   // FIX-D2 2: cy up so her head stays in frame when she jumps up
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, nod = 1 - E((u - 0.5) / 0.2), open = E((u - 0.55) / 0.1), headYaw = 30 * E((u - 0.5) / 0.2);
    const w1 = E((u - 0.62) / 0.30), w2 = E((u - 0.80) / 0.30);   // FIX-D2 6: the rise eased over ~0.5 s (was 0.3 s)
    const base = { x: 300, y: 1745, u: 11 }, sp = seatPose(K, "doze", "NF", { ...base, po: { nod: 1 } }), a = { x: sp.X, y: 1745, u: 11 }, lap = LAP(K, sp.Jp, 11);
    const doze = CP.pose("mother", "doze", T, { nod }); dozeFix(doze, nod); doze.expr = { ...doze.expr, shut: false, open, brow: u >= 0.5 ? 0.8 : doze.expr.brow }; doze.head = { ...doze.head, yaw: headYaw };
    const run0 = CP.pose("mother", "run", T, { k: 0 }); run0.hands.L = { ...run0.hands.L, at: [10, 92, 14], pose: "grip" }; run0.hands.R = { ...run0.hands.R, at: [-10, 100, 6] };   // small arm swing, scissors carried low in the L hand
    const half = K.mixPose(doze, run0, 0.5); half.pitch = 30; half.head = { ...half.head, yaw: 30 };
    const pose = w2 > 0 ? K.mixPose(half, run0, w2) : w1 > 0 ? K.mixPose(doze, half, w1) : doze;
    const J = CP.joints(CP.mother({ light: "NF", t: T }), pose, a).Jp, pick = E((u - 0.55) / 0.2), rotS = -90 + (-90) * E((u - 0.6) / 0.5);
    const sci = [lap[0] + (J.gripL[0] - lap[0]) * pick, lap[1] + (J.gripL[1] - lap[1]) * pick];
    const fall = Math.max(0, u - 0.76), sy = Math.min(1740 - 5 * 11, sp.Jp.kneeL[1] - 2 * 11 + 0.5 * 10780 * fall * fall), sock = CP.prop("sock", sp.Jp.kneeL[0] - 30 * fall, sy, 11, { rot: 80 * E(fall / 0.3) });
    const rk = Math.sin(T * 2.1) * 3 * Math.exp(-u * 2.5);
    return CS.view("chairWide", T, { light: "EM", ember: 1, shadows: 0, rock: 3 * Math.exp(-u * 2.5), thread: false,
      cradleIn: (at) => rotG(rk, at.cradle, K.clipY("cl10a", at.cradle.y - 12 * at.cradle.k, CHL(K, T))),
      people: () => person(K, "doze", "NF", a, { pose }) + CS.prop("scissors", sci[0], sci[1], 11, { hang: false, open: 38, rot: rotS }, T) + sock,
      over: (at) => emptyThread(K, at.hood, 0, 9.5) }).svg;
  } });

// ====================================================================== SHOT 10b   (fixes 14, 15, 16: she enters from frame left BEHIND the cradle, her stride locked to the distance (stopAt: both feet planted), and stops beside it; R palm on the NEAR rim; no rear-view head (down 0))
push({ id: "10b", at: 30.05, end: 31.46, cap: cap(1480),
  cam: (u) => { const w = u / 1.41; return { z: 1 + 0.08 * w, cx: 540 - 40 * w, cy: 960 + 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, STR = 200, X0 = -40, XE = X0 + stopAt(270, { stride: STR, d0: 0 }), d = (XE - X0) * E(u / 0.95), X = X0 + d, w = E((u - 0.95) / 0.45);
    const a = { x: X, y: 1700, u: 9.5, yaw: 75 }, flr = surface("floor10b", [-400, 1700], [1500, 1700]);
    plantFeet({ owner: "mother", on: flr, d: X, d0: X0, stride: STR, sep: [0, 0] });
    const kk = 0.5 - 0.5 * Math.cos(Math.PI * d / STR);
    const run = CP.pose("mother", "run", T, { k: kk }); run.hands.L = { ...run.hands.L, at: [10, 96, 12 + 10 * (kk - 0.5)], pose: "grip" }; run.hands.R = { ...run.hands.R, at: [-10, 104, 6 - 10 * (kk - 0.5)] };
    const lean = CP.pose("mother", "lean_cradle", T, { expr: { smile: 0.2 } }); lean.head = { ...lean.head, down: 0, yaw: -30, nod: 24 };
    const cr = CS.view("cradleNight", T, {}).at.cradle;
    lean.hands.R = { px: [cr.x - 26 * cr.k, cr.y - 40 * cr.k], pose: "palm", elbow: -1 };
    let pose = run;
    if (w > 0) { const r2 = toPx(K, run, "NF", a), l2 = toPx(K, lean, "NF", a); pose = K.mixPose(r2, l2, w); }
    pose.expr = { ...pose.expr, brow: 0.8 - 0.6 * E((u - 1.1) / 0.3) };
    K.face(...(() => { const j = CP.joints(CP.mother({ light: "NF", t: T }), pose, a).Jp; return [j.head[0], j.head[1], 13 * a.u]; })());
    { const Jp = CP.joints(CP.mother({ light: "NF", t: T }), pose, a).Jp; K.iron(Jp.gripL[0], Jp.gripL[1]); K.alive(540, 1100); }
    return CS.view("cradleNight", T, { light: "EM", ember: 1, thread: false, fingers: 0,
      cradleIn: () => K.clipY("cl10", 1730, CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T })),
      behind: () => person(K, "run", "NF", a, { pose, face: false, holds: [{ kind: "scissors", hand: "L", open: 39, rot: 180 }] }),
      over: (at) => emptyThread(K, at.hood) }).svg;
  } });

// ====================================================================== SHOT 11a / 11b
// 11a (fixes 16-19): the arm pose at 10b's end = its first frame (lean, R palm near rim, L scissors low); she leans in with her face 3/4 to us and a soft smile; the changeling's frill hides its face; elbows down 0.7 s lean -> hang;
//   the scissors travel in her L hand to the ring of the hanging pose, she lets go (u 1.7) and they swing gently on the red thread.
const HANGC = {};
push({ id: "11a", at: 31.46, end: 33.66, cap: cap(650, "Asleep."),
  cam: (u) => { const w = u / 2.2, z = 1 + 0.08 * w; return { z, cx: 540 + 20 * w, cy: 960 / z }; },   // FIX-D2 2: cy hugs the page top so her whole head stays in frame
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, c = { x: 640, y: 1408, k: 11.5 };
    const a = { x: 340, y: 1468, u: 10 - 0.8 * E((u - 1.0) / 0.7) };   // FIX-D2 2: she straightens up a little smaller (u 10 -> 9.2) so her head clears the page top
    const yawF = (v) => 28 + (-60 - 28) * E((v - 1.7) / 0.5), headLead = yawF(u + 0.1) - yawF(u);
    const hood = hoodOf("hearthCradle"), gH = SCI(hood, 33.16, 0, 7), tgt = gH.ring;
    const lean = CP.pose("mother", "lean_cradle", T, { expr: { smile: 0.6 * E((u - 0.4) / 0.3) } }); lean.head = { ...lean.head, down: 0, yaw: -30, nod: 24 };
    lean.hands.R = { px: [640 - 26 * 11.5, 1408 - 40 * 11.5], pose: "palm", elbow: -1 };
    const hang = CP.pose("mother", "hang_scissors", T, {}); hang.hands.L = { ...hang.hands.L, px: tgt, elbow: -1, pose: "grip" }; hang.hands.R = { ...hang.hands.R, px: [tgt[0] + 55, tgt[1] + 10], elbow: -1 }; delete hang.hands.L.at; delete hang.hands.R.at;
    let pose = lean;
    if (u >= 1.0) pose = K.mixPose(toPx(K, lean, "NF", a), hang, E((u - 1.0) / 0.7));
    pose = { ...pose, head: { ...pose.head, yaw: (pose.head?.yaw ?? 0) + (u >= 1.7 ? headLead : 0) } };
    const ay = u >= 1.7 ? { yaw: yawF(u) } : {}, ax = { ...a, ...ay };
    const J = CP.joints(CP.mother({ light: "NF", t: T }), pose, ax).Jp, held = u < 1.7, rotS = -27;
    const hpz = heldProp({ id: "scissors", hand: { grip: J.gripL, ang: 0 }, by: "mother-lean_cradle.L", grip: gH.ringOff, k: gH.ks, turn: false, rot0: rotS });
    const dt = u - 1.7, swing = dt > 0 ? 16 * Math.exp(-dt * 2.2) * Math.sin(dt * 8) : 0;
    { const j = J; K.face(j.head[0], j.head[1], 13 * a.u); }
    return CS.view("hearthCradle", T, { light: "NF", shells: false, thread: !held, turn: swing,
      cradleIn: () => K.clipY("cl11", 1408 - 14 * 11.5, CC.changeling({ x: 640, y: 1408 - 48 * 11.5, k: K.ccK(11.5), pose: "lie", face: "sleep", headTurn: -0.8, headRot: 18, light: "fire", t: T })),
      people: () => person(K, "lean_cradle", "NF", ax, { pose, held: false, face: false }) + (held && u > 0.9 ? CS.prop("scissors", hpz.x, hpz.y, gH.ks, { hang: true, open: 60, rot: rotS }, T) : "") + (held && u <= 0.9 ? CP.held(CP.mother({ light: "NF", t: T }), pose, { ...ax, owner: "mother-lean_cradle" }, { kind: "scissors", hand: "L", open: 39, rot: 180 }) : "") }).svg;
  } });
// 11b (fix 20): ONLY the eyes open yellow for 3 frames (0.1 s), the face stays the smooth sleeping face
push({ id: "11b", at: 33.66, end: 34.06, cap: null, cam: () => ({ z: 2.0, cx: 540, cy: 1100 }),
  fn: (u, x) => { const { K } = x, T = x.t; K.face(540, 1100, 150);
    return CS.view("cradleNight", T, { thread: true, fingers: 0,
      cradleIn: () => K.clipY("cl11b", 1730, CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "lie", face: "sleep", ...(u < 0.1 ? { eyes: "wide_eyes_flash" } : {}), headTurn: 0, light: "fire", t: T })) }).svg; } });

// ====================================================================== SHOT 12   (fix 21: fists alternate, 0.23 s apart, uneven heights; the mouth opens + closes with the beat; the head shakes a little. P6: a time cut from 11b)
push({ id: "12", at: 34.06, end: 36.74, cut: "time", cap: cap(420, "But by morning,|it would not|stop screaming."),
  cam: (u) => { const w = u / 2.68; return { z: 1 + 0.20 * w, cx: 540, cy: 960 - 25 * w }; },
  fn: (u, x) => { const { K } = x, T = x.t, E = K.E; K.face(540, 960, 150);
    const bt = ((T - 0.12) * 3) % 1, mo = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, bt / 0.7)) ** 1.5 * (bt < 0.7 ? 1 : 0);
    const o = { x: 540, y: 935, k: 1.5, pose: "sit_up", light: "fire", t: T, headRot: 4 * Math.sin(T * 11) + 2 * Math.sin(T * 17), headTurn: 0.12 * Math.sin(T * 7), mouth: mo, fistLag: [0, 0.23], fistAmp: [1, 0.7], fistH: [0, 22] };
    return CS.view("morning", T, { threat: 0, thread: true, turn: 6 * Math.sin(T),
      cradleIn: () => K.clipY("cl12", 1730, mScream(K, u, o)) }).svg; } });
