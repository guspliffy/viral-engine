// Legend: The Drop Bear — Slice p4 (Shots S22–S28)
// Silent Overhang Ambush, Sideways Torchlight, Dry Glass, Sacrifice, Silence Sniff, Eye Lift & Highpoint Cut.
// Strictly follows SHOT-SPEC.md §4 and locked key-I10 composition (code-visual-proofs.mjs).
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaClimax } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl,
  makeGrandpa, drawGrandpa, drawBushHat, drawGrandpaSupine,
  drawJar, drawTorch, drawCricketBat,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { kneel } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const girl = makeGirl("girl");
const grandpa = makeGrandpa("grandpa");

const INK = LK.E.ink || "#181020";
const E = LK.E;

// Safe camera framing clamped strictly inside 0..1080 x 0..1920 so zoomed/panned shots NEVER show canvas edges
const clampCam = (cx, cy, s) => {
  const sx = Math.max(1.0, s);
  const hw = 540 / sx;
  const hh = 960 / sx;
  return [Math.max(hw, Math.min(1080 - hw, cx)), Math.max(hh, Math.min(1920 - hh, cy)), sx];
};
const cam = (cx, cy, s, dx = 0, dy = 0, rot = 0) => {
  const [ccx, ccy, cs] = clampCam(cx, cy, s);
  return `translate(${(540 + dx).toFixed(2)},${(960 + dy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${ns(cs)}) translate(${(-ccx).toFixed(2)},${(-ccy).toFixed(2)})`;
};
const toScr = (wx, wy, cx, cy, s, dx = 0, dy = 0) => {
  const [ccx, ccy, cs] = clampCam(cx, cy, s);
  return [540 + dx + (wx - ccx) * cs, 960 + dy + (wy - ccy) * cs];
};
const BG_FILL = `<rect x="-900" y="-900" width="2900" height="3800" fill="#181224"/>`;

const exprOf = (base, id, t, x) => (id && x.talk(id, t) > 0.04 ? { state: "talk", talk: x.talk(id, t) } : base);

let _id = 0;
const uid = (p) => `p4_${p}_${++_id}`;

function reset(th) {
  _id = 0;
  LK.resetIds();
  resetCastIds();
  LK.mood(th);
}

// Smooth feathered sideways torch beam cast from the fallen metal torch in lower-left foreground (locked key-I10 layout)
function drawFallenTorch(tx = 262, ty = 1742, scale = 1.08, rot = 164, beamAlpha = 1) {
  const beamId = uid("tbm");
  const lx = tx + 98 * scale;
  const ly = ty - 27 * scale;
  let s = "";
  if (beamAlpha > 0.01) {
    s += `<defs><linearGradient id="${beamId}" x1="${(lx - 25).toFixed(1)}" y1="${(ly + 15).toFixed(1)}" x2="1040" y2="1520" gradientUnits="userSpaceOnUse">` +
      `<stop offset="0%" stop-color="${E.lampCore}" stop-opacity="${(0.52 * beamAlpha).toFixed(3)}"/>` +
      `<stop offset="48%" stop-color="${E.torchBeam}" stop-opacity="${(0.34 * beamAlpha).toFixed(3)}"/>` +
      `<stop offset="100%" stop-color="${E.torchBeam}" stop-opacity="0"/>` +
      `</linearGradient></defs>`;
    s += `<path d="M${(lx - 28).toFixed(1)},${(ly - 20).toFixed(1)} L1080,1360 L1080,1785 L${(lx - 10).toFixed(1)},${(ly + 55).toFixed(1)} Z" fill="url(#${beamId})" style="mix-blend-mode:screen"/>`;
  }
  s += drawTorch(tx, ty, scale, { rot, on: false });
  if (beamAlpha > 0.01) {
    s += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${(18 * scale / 1.08).toFixed(1)}" ry="${(44 * scale / 1.08).toFixed(1)}" transform="rotate(${(rot - 180).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="${E.torchBeam}" stroke="${INK}" stroke-width="3.2"/>`;
    s += `<ellipse cx="${(lx + 4).toFixed(1)}" cy="${(ly - 1).toFixed(1)}" rx="${(11 * scale / 1.08).toFixed(1)}" ry="${(27 * scale / 1.08).toFixed(1)}" transform="rotate(${(rot - 180).toFixed(1)} ${(lx + 4).toFixed(1)} ${(ly - 1).toFixed(1)})" fill="#fff4c4"/>`;
  }
  return s;
}

// Consistent fallen floor props across S23–S27 (zero blood, bone-dry empty jar!)
const HAT_POS = [495, 1630, 114, 12];
const BAT_POS = [295, 1665, 0.92, -16];
const JAR_POS = [792, 1680, 0.94];
const GP_SUP = [465, 1502, 108, 6];
const GIRL_FLOOR = 1580;

// Soft directional rim highlight over a silhouette
function rimWash(cx, cy, r, col, a, mode = "screen") {
  const id = uid("rim");
  return (
    `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/>` +
    `<stop offset="100%" stop-color="${col}" stop-opacity="0"/>` +
    `</radialGradient></defs>` +
    `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id})" style="mix-blend-mode:${mode}" pointer-events="none"/>`
  );
}

// Three dry sickle-shaped eucalyptus leaves drifting down onto Grandpa's bush hat (phone-readable sage-gold rim)
function drawDryLeaf(cx, cy, rot = 0, sc = 1) {
  return (
    `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)})">` +
    `<path d="M-36,4 Q-6,-15 38,-4 Q4,19 -36,4 Z" fill="#98b482" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="M-30,1 Q-4,-11 32,-3" fill="none" stroke="#b8cc9e" stroke-width="3.0" stroke-linecap="round" opacity="0.92"/>` +
    `<path d="M-28,3 Q4,-1 31,-3" fill="none" stroke="#475c3e" stroke-width="1.9" stroke-linecap="round"/>` +
    `</g>`
  );
}

// Clear visible dark paste smear tucked behind supine Grandpa's ear (phone-readable in S25–S27)
function drawSupineEarSmear() {
  // Exact world coords of Grandpa's ear behind-lobe in drawGrandpaSupine(465, 1502, 108, { rot: 6, flip: true })
  return (
    `<g>` +
    `<ellipse cx="682.5" cy="1564.5" rx="22" ry="13" transform="rotate(-14 682.5 1564.5)" fill="#1b110a" stroke="${INK}" stroke-width="1.8" opacity="0.96"/>` +
    `<ellipse cx="679.5" cy="1561.5" rx="11" ry="5" transform="rotate(-14 679.5 1561.5)" fill="#3b2618" opacity="0.72"/>` +
    `</g>`
  );
}

// Torn yellow ribbed lid helper for S24 lid-tear arc
function drawTornLid(cx, cy, rot = 0, sc = 0.72) {
  return (
    `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round">` +
    `<ellipse cx="0" cy="4" rx="42" ry="20" fill="#c49618"/>` +
    `<ellipse cx="0" cy="-4" rx="40" ry="18" fill="#f2c230"/>` +
    `<ellipse cx="0" cy="-4" rx="28" ry="11" fill="none" stroke="#c49618" stroke-width="2.2"/>` +
    `</g>`
  );
}

// Open nearly-empty brown glass jar (reuses drawJar "nearlyEmpty" translucent glass, clipping off closed lid once torn)
function drawOpenNearEmptyJar(px, py, sc = 0.72, lidOff = true) {
  if (!lidOff) return drawJar(px, py, sc, { state: "nearlyEmpty" });
  const cid = uid("jarop");
  const topY = py - 35 * sc;
  return (
    `<defs><clipPath id="${cid}"><rect x="${(px - 100 * sc).toFixed(1)}" y="${topY.toFixed(1)}" width="${(200 * sc).toFixed(1)}" height="${(180 * sc).toFixed(1)}"/></clipPath></defs>` +
    `<g clip-path="url(#${cid})">${drawJar(px, py, sc, { state: "nearlyEmpty" })}</g>` +
    `<g transform="translate(${px.toFixed(1)},${(py - 46 * sc).toFixed(1)}) scale(${sc.toFixed(3)})">` +
    `<ellipse cx="0" cy="0" rx="42" ry="13" fill="#23150c" stroke="${INK}" stroke-width="3.2"/>` +
    `<ellipse cx="0" cy="0" rx="33" ry="8" fill="#5e3d26" opacity="0.58"/>` +
    `</g>`
  );
}

// Kneeling Girl helper — clean yaw -48 (zero hair-line over eye!), planted feet on veranda floorboards
function drawKneelingGirl(atX, atY, k, poseOpts = {}, earSmear = false) {
  const knP = kneel(1.2, { dir: "down", knees: "both", dur: 1.0 }, girl.def.prop);
  knP.expr = poseOpts.expr ?? { state: "fear", up: 0.95, look: -0.78 };
  knP.head = poseOpts.head ?? { nod: -18, turn: 0, tilt: 0 };
  const Ag = actor(girl, { dir: -1 });
  let gst = { pose: knP, Y: poseOpts.yaw ?? -48, x: 0 };
  if (poseOpts.reachL) {
    gst = reachTo(Ag, gst, "L", () => poseOpts.reachL, {
      t: 0, t0: -1, t1: 10, ramp: 0.2, step: false,
      pose: poseOpts.handPoseL ?? "open",
      ...(poseOpts.touchL ? { touch: poseOpts.touchL } : {}),
    });
  }
  if (poseOpts.reachR) {
    gst = reachTo(Ag, gst, "R", () => poseOpts.reachR, {
      t: 0, t0: -1, t1: 10, ramp: 0.2, step: false,
      pose: poseOpts.handPoseR ?? "open",
      ...(poseOpts.touchR ? { touch: poseOpts.touchR } : {}),
    });
  }
  const gAt = { x: atX, y: atY, k, yaw: gst.Y, on: "floor" };
  let svg = drawGirl(girl, gst.pose, gAt, { earSmear });
  if (poseOpts.tears) {
    const faceX = atX - k * 0.14;
    const faceY = atY - k * 3.04;
    svg += `<path d="M${(faceX - 5).toFixed(1)},${(faceY + 4).toFixed(1)} Q${(faceX - 9).toFixed(1)},${(faceY + 18).toFixed(1)} ${(faceX - 6).toFixed(1)},${(faceY + 30).toFixed(1)}" fill="none" stroke="#dcecff" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>`;
  }
  return { svg, gst, gAt };
}

// ============================================================================
// S22 · Silent Overhang Ambush (L22–L23, CAP_Y = 380)
// ============================================================================
function draw22(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.75, 0.92, p);
  reset(th);

  const S = setVerandaClimax(t);
  const tLeaves = x.CUES.LEAVES_BRUSH?.[0] ?? (x.t0 + 1.2);
  const tThud = x.CUES.AMBUSH_THUD?.[0] ?? (x.t0 + 3.25);
  const tBat = x.CUES.BAT_CLATTER?.[0] ?? (tThud + 0.30);
  const tDrop0 = tThud - 0.24;

  const jolt = t >= tThud - 0.04 && t < tThud + 0.34
    ? Math.sin((t - tThud) * 68) * 22 * (1 - Math.max(0, t - tThud) / 0.34)
    : 0;
  const cx = lerp(520, 540, ease(p));
  const cy = lerp(1140, 1210, ease(p));
  const s = lerp(1.12, 1.06, ease(p));
  const dx = jolt;
  const dy = jolt * 0.7;

  let body = BG_FILL + S.back;

  if (t < tThud) {
    // Phase 1 & 1b: Grandpa stands facing right on watch, then buckles over 0.24 s drop-slam as Bear plummets!
    const inDrop = t >= tDrop0;
    const pImpactLin = inDrop ? clamp((t - tDrop0) / 0.24) : 0;
    const pImpact = ease(pImpactLin);
    const gpY = lerp(1560, 1650, pImpactLin);
    logSurface({ id: "floor", a: [0, gpY], b: [1080, gpY] });

    const shP = ease(clamp(x.u / Math.max(0.2, tDrop0 - x.t0)));
    const shOp = inDrop ? lerp(0.54, 0.08, pImpact) : lerp(0.18, 0.54, shP);
    body += `<g opacity="${shOp.toFixed(3)}">` +
      DB.drawHang(360, 215, 0.96, { face: "dark", sil: "#181224", noEyes: true, noLog: true, armSpread: 1.05, reachY: lerp(20, 165, shP), t }) +
      `</g>`;

    const lookUpP = ease(clamp((t - (tLeaves - 0.4)) / 0.55));
    const gpPose = {
      expr: inDrop
        ? { state: "scream", up: -0.75, look: 0.2 }
        : { state: lookUpP > 0.25 ? "fear" : "stern", up: lerp(0, -0.7, lookUpP), look: 0.3 },
      head: { nod: inDrop ? lerp(-16, 8, pImpact) : lerp(0, -16, lookUpP), turn: 0, tilt: 0 },
    };
    const Agp = actor(grandpa, { dir: 1 });
    let st = { pose: gpPose, Y: 48, x: 0 };
    st = reachTo(Agp, st, "R", () => [1.05, lerp(2.75, 2.45, pImpact), 0.85], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "hold" });
    st = reachTo(Agp, st, "L", () => [0.32, lerp(2.30, 2.05, pImpact), 0.88], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "hold" });
    const gpAt = { x: 525, y: gpY, k: 112, yaw: st.Y, on: "floor" };

    // Prop IDs "torch" and "bat" match S21 for continuous cutcheck tracking!
    const torchHeld = holdProp(grandpa, st.pose, gpAt, "R", {
      id: "torch", grip: [18, 0], len: 95, turn: false, rot0: 175, k: 0.58,
      draw: (px, py, rot) => drawTorch(px, py, 0.58, { rot, on: true, beamLen: 500, beamSpread: 175 }),
    });
    const batHeld = holdProp(grandpa, st.pose, gpAt, "L", {
      id: "bat", grip: [68, 0], len: 195, turn: false, rot0: 178, k: 0.72,
      draw: (px, py, rot) => drawCricketBat(px, py, 0.72, { rot }),
    });

    body += drawGrandpa(grandpa, st.pose, gpAt, { hat: true, earSmear: false });
    body += batHeld.svg;
    body += torchHeld.svg;

    // Three unmistakable phone-readable dry eucalyptus leaves spiraling from y=420 onto Grandpa's hat brim (~965)
    const leafStart = x.t0 + 0.15;
    const leafSpan = Math.max(0.9, (tThud - 0.15) - leafStart);
    const leafSpecs = [
      [482, 420, 962, 0.00, 22, 1.52, -1],
      [524, 412, 956, 0.18, -28, 1.65, 1],
      [564, 430, 968, 0.34, 36, 1.46, 1],
    ];
    for (let i = 0; i < leafSpecs.length; i++) {
      const [lx0, y0, yBrim, dFrac, r0, lsc, driftDir] = leafSpecs[i];
      const uLeaf = (t - leafStart - dFrac * leafSpan) / (leafSpan * 0.54);
      if (uLeaf > 0 && !inDrop) {
        const lp = Math.min(1, uLeaf);
        const lpe = ease(lp);
        const post = Math.max(0, uLeaf - 1);
        const lx = lx0 + Math.sin(lp * 7.8 + i * 2.1) * 32 + driftDir * post * 34;
        const bounce = post > 0 ? -Math.abs(Math.sin(Math.min(1, post) * Math.PI * 1.5)) * 16 + post * 26 : 0;
        const ly = lerp(y0, yBrim, lpe) + bounce;
        const lrot = r0 + Math.sin(lp * 9.5 + i) * 34 + driftDir * post * 28;
        body += drawDryLeaf(lx, ly, lrot, lsc);
      }
    }

    // 0.18 s pre-impact plunge: Drop Bear rockets down straight onto Grandpa!
    if (inDrop) {
      body += DB.drawDrop(455, lerp(420, 1280, pImpact), 1.08, { face: "snarl", streaks: true, t });
    }

    const [fsx, fsy] = toScr(525, gpY - 5.1 * 112, cx, cy, s, dx, dy);
    x.face(fsx, fsy, 58 * s);
  } else {
    // Phase 2: Impact settle (0.14 s compression) -> Grandpa supine, hat tumbles below bear's back, torch skids along boards
    const after = t - tThud;
    const slamSettle = ease(clamp(after / 0.14));
    const hatP = ease(clamp(after / 0.42));
    const batP = ease(clamp((t - tBat) / 0.35));
    const torchP = ease(clamp(after / 0.48));

    // Warm window glow & Girl silhouette screaming L23 from left recessed window
    const screamOn = t >= (x.LINE.L23?.at ?? tThud + 1.0) - 0.15;
    body += `<g opacity="${screamOn ? "0.95" : "0.62"}">` +
      `<rect x="10" y="260" width="74" height="390" fill="${E.lampGlow}" opacity="0.58"/>` +
      `<circle cx="46" cy="482" r="24" fill="#1b1224"/>` +
      `<path d="M22,510 Q46,496 72,510 L76,645 L18,645 Z" fill="#1b1224"/>` +
      `</g>`;

    // Fallen torch skids smoothly along the floorboards (y: 1620 -> 1742) to (262, 1742)
    const tx = lerp(560, 262, torchP);
    const ty = lerp(1620, 1742, torchP);
    const trot = lerp(175, 164, torchP);
    body += drawFallenTorch(tx, ty, 1.08, trot, lerp(0.55, 1.0, torchP));

    // Drop Bear slams down and compresses onto floorboards over Grandpa
    body += DB.drawCrouchOver(355, lerp(1435, 1485, slamSettle), lerp(1.16, 1.12, slamSettle), { gaze: "down", headTurn: 0, face: "snarl", t, seed: 73 });

    // Grandpa supine on floorboards (ZERO blood, ZERO wounds!)
    body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: false });

    // Bush hat arcs smoothly from (520, 1180) down to HAT_POS (below the bear's back, NEVER floating above shoulder!)
    const hx = lerp(520, HAT_POS[0], hatP) + Math.sin(hatP * Math.PI) * 34;
    const hy = lerp(1180, HAT_POS[1], hatP);
    body += drawBushHat(hx, hy, HAT_POS[2], HAT_POS[3] * hatP);

    // Cricket bat clatters across floorboards
    const bx = lerp(540, BAT_POS[0], batP);
    const by = lerp(1540, BAT_POS[1], batP);
    body += drawCricketBat(bx, by, BAT_POS[2], { rot: lerp(42, BAT_POS[3], batP) });

    const [bsx, bsy] = toScr(450, 1235, cx, cy, s, dx, dy);
    x.face(bsx, bsy, 84 * s);
  }

  body += S.front;
  return `<g transform="${cam(cx, cy, s, dx, dy)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S23 · Climax — Sideways Torchlight (L24, CAP_Y = 380)
// ============================================================================
function draw23(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  reset(0.88);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const cx = lerp(585, 565, ease(p));
  const cy = lerp(1205, 1215, ease(p));
  const s = lerp(1.04, 1.08, ease(p));

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "snarl", t, seed: 73 });
  body += rimWash(450, 1290, 260, E.torchBeam, 0.14);
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: false });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });

  // Girl bursts onto the veranda in a terrified forward-leaning stance inside frame (stationary planted feet -> 0 FOOT_SLIDE!)
  const Ag = actor(girl, { dir: -1 });
  const settle = ease(clamp(x.u / 0.55));
  let gst = Ag.rest(x.u);
  gst = {
    ...gst,
    Y: lerp(-52, -46, settle),
    pose: {
      ...gst.pose,
      expr: { state: "fear", look: -0.78, up: 0.25 },
      head: { nod: lerp(-12, -5, settle), turn: 0, tilt: 0 },
    },
  };
  // Both hands continuously cradle the nearly-empty jar defensively at her chest
  gst = reachTo(Ag, gst, "R", () => [-0.68, lerp(3.04, 3.16, settle), 0.78], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "open" });
  gst = reachTo(Ag, gst, "L", () => [-0.52, lerp(2.94, 3.06, settle), 0.62], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "open" });
  const gx = 838;
  const gAt = { x: gx, y: GIRL_FLOOR, k: 120, yaw: gst.Y, on: "floor" };
  const jarHeld = holdProp(girl, gst.pose, gAt, "R", {
    id: "jar", grip: [0, 0], len: 60, turn: false, rot0: 0, k: 0.62,
    draw: (px, py) => drawJar(px, py, 0.62, { state: "nearlyEmpty" }),
  });
  body += drawGirl(girl, gst.pose, gAt, { earSmear: true });
  body += jarHeld.svg;
  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.22 });
  body += S.front;

  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [gsx, gsy] = toScr(gx, GIRL_FLOOR - 4.5 * 120, cx, cy, s);
  const [psx, psy] = toScr(678, 1532, cx, cy, s);
  x.face(bsx, bsy, 80 * s);
  x.face(gsx, gsy, 56 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S24 · Dry Glass (L25, CAP_Y = 380)
// ============================================================================
function draw24(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  reset(0.86);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const tRoll = x.CUES.JAR_ROLL?.[0] ?? (x.t0 + x.dur * 0.58);
  const cx = lerp(635, 650, ease(p));
  const cy = lerp(1245, 1255, ease(p));
  const s = lerp(1.26, 1.34, ease(p));

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 });
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: false });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });

  // Smooth continuous acting across lid-tear -> dry glass scrape -> jar drop/roll
  const rollP = ease(clamp((t - tRoll) / 0.55));
  const uDrop = ease(clamp((t - tRoll) / 0.55));
  const uLid = ease(clamp(x.u / 0.45));
  const uPull = ease(clamp(x.u / 0.30));
  const uScrape = ease(clamp((x.u - 0.32) / 0.30));

  const scrapeAmp = (1 - uDrop) * 0.04;
  const scrapeR = [
    lerp(lerp(-0.88, -0.80, uPull), -0.84, uScrape),
    lerp(lerp(2.06, 2.22, uPull), 2.08 + Math.sin(t * 14) * scrapeAmp, uScrape),
    0.74,
  ];
  const reachL = [
    lerp(-0.95, -1.12, uDrop),
    lerp(1.65, 1.15, uDrop),
    lerp(0.72, 0.58, uDrop),
  ];
  const reachR = [
    lerp(scrapeR[0], -0.80, uDrop),
    lerp(scrapeR[1], 2.10, uDrop),
    lerp(scrapeR[2], 0.72, uDrop),
  ];

  const kn = drawKneelingGirl(825, GIRL_FLOOR, 120, {
    yaw: -48,
    expr: { state: "fear", look: lerp(-0.50, -0.78, uDrop), up: lerp(-0.45, 0.45, uDrop) },
    head: { nod: lerp(16, -6, uDrop), turn: 0, tilt: 0 },
    reachL,
    reachR,
    handPoseL: "open",
    handPoseR: "open",
  }, true);
  body += kn.svg;

  if (t < tRoll) {
    // Girl holds translucent open brown glass jar in her L hand via holdProp while tearing lid off & scraping inside!
    const lidOff = x.u > 0.06;
    const jarHeld = holdProp(girl, kn.gst.pose, kn.gAt, "L", {
      id: "jar", grip: [0, 0], len: 64, turn: false, rot0: 0, k: 0.72,
      draw: (px, py) => drawOpenNearEmptyJar(px, py, 0.72, lidOff),
    });
    body += jarHeld.svg;

    // Torn yellow lid arcs smoothly from jar top (715, 1365) down to floorboards (855, 1688) over first 0.45 s
    if (lidOff) {
      const lx = lerp(715, 855, uLid);
      const ly = lerp(1365, 1688, uLid) - Math.sin(uLid * Math.PI) * 85;
      const lrot = lerp(-14, 18, uLid) + Math.sin(uLid * Math.PI) * 95;
      body += drawTornLid(lx, ly, lrot, 0.72);
    }
  } else {
    // Bone-dry jar drops and rolls smoothly across lit boards from (735, 1565) to JAR_POS (792, 1680)
    const jx = lerp(735, JAR_POS[0], rollP);
    const jy = lerp(1565, JAR_POS[1], rollP);
    const jsc = lerp(0.72, JAR_POS[2], rollP);
    body += drawJar(jx, jy, jsc, { state: "tippedEmpty" });
  }

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.22 });
  body += S.front;

  const [gsx, gsy] = toScr(825, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [psx, psy] = toScr(678, 1532, cx, cy, s);
  x.face(gsx, gsy, 56 * s);
  x.face(bsx, bsy, 72 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S25 · Comment Magnet #2 — The Impossible Sacrifice (L26, CAP_Y = 380)
// ============================================================================
function draw25(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  // Brief heartbreaking solo-cello glow breaking through terror!
  const th = lerp(0.84, 0.52, Math.sin(p * Math.PI));
  reset(th);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const tSwap = x.word("L26", "smeared") ?? (x.t0 + x.dur * 0.54);
  const cx = lerp(625, 605, ease(p));
  const cy = lerp(1245, 1235, ease(p));
  const s = lerp(1.28, 1.36, ease(p));

  const girlSmear = x.u <= 0.85;
  const gpSmear = t >= tSwap + 0.20;

  // ONE continuous reachTo curve: raise R hand behind own ear -> rub/wipe -> glide down to Grandpa's visible ear!
  const uRaise = ease(clamp(x.u / 0.65));
  const uReach = ease(clamp((t - (tSwap - 0.25)) / 0.60));
  const earPt = [-0.22, 2.82 + Math.sin(t * 10) * 0.05, 0.38];
  const gpEarPt = [-1.18, 0.42 + Math.sin(t * 9) * 0.04, 0.68];
  const rMidX = lerp(-0.86, earPt[0], uRaise);
  const rMidY = lerp(1.94, earPt[1], uRaise);
  const rMidZ = lerp(0.78, earPt[2], uRaise);
  const reachR = [
    lerp(rMidX, gpEarPt[0], uReach),
    lerp(rMidY, gpEarPt[1], uReach),
    lerp(rMidZ, gpEarPt[2], uReach),
  ];
  const reachL = [-1.12, lerp(1.15, 0.92, uReach), 0.56];

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 });
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: gpSmear });
  if (gpSmear) body += drawSupineEarSmear();
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
  body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

  const kn = drawKneelingGirl(825, GIRL_FLOOR, 120, {
    yaw: -48,
    expr: { state: "stern", look: -0.80, up: lerp(0.10, -0.35, uReach) },
    head: { nod: lerp(4, 16, uReach), turn: 0, tilt: lerp(-4, -8, uReach) },
    reachL,
    reachR,
    handPoseL: "open",
    handPoseR: "open",
    touchR: uReach < 0.35 ? { id: "girl" } : null,
    tears: true,
  }, girlSmear);
  body += kn.svg;

  // Visible glossy dark-brown paste smudge traveling on her R fingertips from her ear down to Grandpa's ear
  if (x.u > 0.65 && t < tSwap + 0.35) {
    const wrR = girl.fig.solve(kn.gst.pose, kn.gAt).P.wrR;
    if (wrR && Number.isFinite(wrR[0]) && Number.isFinite(wrR[1])) {
      body += `<ellipse cx="${wrR[0].toFixed(1)}" cy="${wrR[1].toFixed(1)}" rx="7.5" ry="5.5" fill="#1b110a" stroke="${INK}" stroke-width="1.4"/>`;
      body += `<circle cx="${(wrR[0] - 2).toFixed(1)}" cy="${(wrR[1] - 1.5).toFixed(1)}" r="2" fill="#4f3320" opacity="0.8"/>`;
    }
  }

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.24 });
  body += S.front;

  const [gsx, gsy] = toScr(825, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [psx, psy] = toScr(678, 1532, cx, cy, s);
  x.face(gsx, gsy, 56 * s);
  x.face(bsx, bsy, 72 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S26 · Horror Silence Drop (L27, 1.4 s Dead Silence + Sniff -> Pull Back)
// ============================================================================
function draw26(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const l27At = x.LINE.L27?.at ?? (x.t0 + 1.4);
  const tSniff = x.CUES.CLIMAX_SNIFF?.[0] ?? (x.t0 + 0.72);
  const p2 = ease(clamp((t - l27At) / 0.95));
  const th = lerp(0.86, 0.72, p2);
  reset(th);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const cx = lerp(585, 575, ease(p));
  const cy = lerp(1245, 1235, ease(p));
  const s = lerp(1.22, 1.18, p2);

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);

  if (t < l27At) {
    // Phase 1: Dead silence — bear leans LOW & forward right over Grandpa's smeared ear with double wet-sniff pulse
    const sniffIn = ease(clamp(x.u / Math.max(0.35, l27At - x.t0 - 0.25)));
    const pulse1 = Math.exp(-(((t - (tSniff - 0.14)) / 0.10) ** 2)) * 9;
    const pulse2 = Math.exp(-(((t - (tSniff + 0.14)) / 0.10) ** 2)) * 12;
    const sniffPulse = pulse1 + pulse2;
    const bx = lerp(365, 420, sniffIn) + sniffPulse * 0.5;
    const by = lerp(1485, 1532, sniffIn) + sniffPulse;
    body += DB.drawCrouchOver(bx, by, lerp(1.12, 1.14, sniffIn), { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 });
  } else {
    // Phase 2: Sharp flinching recoil backward & upward — jerking snout 85 px back off Grandpa!
    const bx = lerp(420, 338, p2);
    const by = lerp(1532, 1458, p2);
    const bsc = lerp(1.12, 1.08, p2);
    body += DB.drawCrouchOver(bx, by, bsc, {
      gaze: "down",
      headTurn: lerp(0, 0.22, p2),
      face: p2 < 0.45 ? "snarl" : "calm",
      t,
      seed: 73,
    });
  }

  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: true });
  body += drawSupineEarSmear();
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
  body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

  // Girl pulls her hand smoothly back from S25's end pose defensively to her chest, cleanly inside right third!
  const uPullBack = ease(clamp(x.u / 0.55));
  const kn = drawKneelingGirl(825, GIRL_FLOOR, 120, {
    yaw: -48,
    expr: { state: "fear", up: lerp(0.25, 0.78, uPullBack), look: -0.78 },
    head: { nod: lerp(8, -12, uPullBack), turn: 0, tilt: 0 },
    reachL: [lerp(-1.12, -0.88, uPullBack), lerp(0.92, 1.85, uPullBack), lerp(0.56, 0.52, uPullBack)],
    reachR: [lerp(-1.18, -0.62, uPullBack), lerp(0.42, 2.05, uPullBack), lerp(0.68, 0.62, uPullBack)],
  }, false);
  body += kn.svg;

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.22 });
  body += S.front;

  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [gsx, gsy] = toScr(825, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [psx, psy] = toScr(678, 1532, cx, cy, s);
  x.face(bsx, bsy, 80 * s);
  x.face(gsx, gsy, 56 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S27 · The Eye Lift (L28, LOCKED KEY key-I10.png, CAP_Y = 380)
// ============================================================================
function draw27(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  reset(lerp(0.85, 0.94, ease(p)));
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const cx = lerp(565, 585, ease(p));
  const cy = lerp(1215, 1195, ease(p));
  const s = lerp(1.22, 1.34, ease(p));

  const turnP = ease(clamp(x.u / Math.max(0.8, x.dur * 0.82)));

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(lerp(338, 355, turnP), lerp(1458, 1480, turnP), lerp(1.08, 1.12, turnP), {
    gaze: "girl",
    headTurn: lerp(0.22, 1.0, turnP),
    face: turnP > 0.65 ? "snarl" : "calm",
    lookX: lerp(0.22, 0.94, turnP),
    lookY: lerp(0.50, 0.34, turnP),
    t,
    seed: 73,
  });
  body += rimWash(450, 1290, 260, E.torchBeam, 0.16);
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: true });
  body += drawSupineEarSmear();
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
  body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

  // Trembling flinch: hand rising slightly toward her bare throat as the bear's black eyes lock on
  const kn = drawKneelingGirl(825, GIRL_FLOOR, 120, {
    yaw: -48,
    expr: { state: "fear", up: 0.95, look: -0.78 },
    head: { nod: -16 + Math.sin(t * 24) * 0.8, turn: 0, tilt: 0 },
    reachL: [-0.88, lerp(1.85, 2.15, ease(p)), 0.50],
    reachR: [lerp(-0.62, -0.50, ease(p)), lerp(2.05, 2.48, ease(p)) + Math.sin(t * 22) * 0.02, 0.55],
    touchR: { id: "girl" },
  }, false);
  body += kn.svg;

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.24 });
  body += S.front;

  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [gsx, gsy] = toScr(825, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [psx, psy] = toScr(678, 1532, cx, cy, s);
  x.face(bsx, bsy, 80 * s);
  x.face(gsx, gsy, 56 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S28 · Highpoint Ending (2.60 s Eye-Lock & Snap -> 0.40 s Hard Cut to Black)
// ============================================================================
function draw28(t, x) {
  reset(0.96);
  const u = x.u;
  const S = setVerandaClimax(t);

  if (u < 1.15) {
    // Beat A: Extreme tight close-up on Girl's terrified face & bare pale ear/neck at gx = 825 (with full props intact!)
    logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });
    const pA = ease(clamp(u / 1.15));
    const cx = lerp(785, 795, pA);
    const cy = lerp(1228, 1212, pA);
    const s = lerp(2.22, 2.46, pA);

    let body = BG_FILL + S.back;
    body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
    body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: true });
    body += drawSupineEarSmear();
    body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
    body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
    body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

    // Staggered defensive hands so sleeves never overlap boxily
    const kn = drawKneelingGirl(825, GIRL_FLOOR, 120, {
      yaw: -48,
      expr: { state: "scream", up: 0.90, look: -0.78 },
      head: { nod: -16 + Math.sin(u * 26) * 1.1, turn: 0, tilt: 0 },
      reachL: [-0.85, 2.15, 0.48],
      reachR: [-0.54, 2.40, 0.62],
      touchR: { id: "girl" },
    }, false);
    body += kn.svg;
    body += rimWash(815, 1215, 220, E.torchBeam, 0.24);
    body += S.front;

    const [gsx, gsy] = toScr(825, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
    x.face(gsx, gsy, 68 * s);
    return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
  }

  // Beat B: Full-bleed predator lunge in the lit veranda scene — zooming straight into crouching/lunging Drop Bear!
  const pB = clamp((u - 1.15) / 1.45);
  const lungeE = ease(pB);
  const bx = 465;
  const by = lerp(1520, 1610, lungeE);
  const bsc = lerp(1.24, 1.52, lungeE);
  const bFace = u > 1.55 ? "snarl" : "calm";

  const cx = lerp(535, 542, lungeE);
  const cy = lerp(1135, 1105, lungeE);
  const s = lerp(2.15, 2.75, lungeE);
  const shakeAmp = u > 2.05 ? lerp(4, 16, clamp((u - 2.05) / 0.55)) : 1.5;
  const dx = Math.sin(u * 44) * shakeAmp;
  const dy = Math.cos(u * 38) * shakeAmp * 0.75;
  const rot = Math.sin(u * 28) * (u > 2.15 ? 2.4 : 0.45);

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(bx, by, bsc, {
    gaze: "girl",
    headTurn: 1.0,
    face: bFace,
    lookX: 0.15,
    lookY: 0.12,
    t,
    seed: 73,
  });
  body += rimWash(bx + 85, by - 360 * bsc, 260, E.torchBeam, 0.22);

  // Pixel-exact tiny pale Girl reflection catchlights dead-center inside both glossy black eyes of drawCrouchOver!
  const breathe = Math.sin(t * 2.6) * 4;
  const hX = 68;
  const hY = -328 + breathe * 0.6;
  const hRad = (9 * Math.PI) / 180;
  const cosH = Math.cos(hRad), sinH = Math.sin(hRad);
  const eyeLocalY = (bFace === "snarl" ? -14.5 : -10.5) * 1.28;
  const eyeLocalX = 33 * 1.28;
  const gsc = bsc * 0.85;
  for (const side of [-1, 1]) {
    const ex0 = side * eyeLocalX;
    const ey0 = eyeLocalY;
    const rx = ex0 * cosH - ey0 * sinH;
    const ry = ex0 * sinH + ey0 * cosH;
    const wx = bx + (hX + rx) * bsc;
    const wy = by + (hY + ry) * bsc;
    body += `<circle cx="${(wx - 2.0 * gsc).toFixed(1)}" cy="${(wy - 2.0 * gsc).toFixed(1)}" r="${(2.6 * gsc).toFixed(1)}" fill="#d8ecff" opacity="0.92"/>`;
    body += `<ellipse cx="${(wx + 2.6 * gsc).toFixed(1)}" cy="${(wy + 2.4 * gsc).toFixed(1)}" rx="${(1.5 * gsc).toFixed(1)}" ry="${(3.8 * gsc).toFixed(1)}" fill="#f3e9b8" opacity="0.82"/>`;
  }

  body += S.front;

  // Final 0.45 s lunge right up to blackAt: rim-lit foreground hooked claws sweeping forward across screen!
  let fgClaws = "";
  if (u >= 2.15) {
    const lungeP = ease(clamp((u - 2.15) / 0.45));
    const cyClaw = lerp(1960, 1440, lungeP);
    const drawCornerClaw = (side) => {
      const clx = side < 0 ? 115 : 965;
      return (
        `<g transform="translate(${clx},${cyClaw.toFixed(1)}) scale(${side < 0 ? 1 : -1},1)">` +
        `<path d="M-120,420 Q-80,180 -20,20 Q20,-40 85,-140 Q55,-10 38,55 Q95,-60 150,-165 Q118,-18 96,65 Q148,-22 198,-110 Q168,40 130,130 L110,420 Z" fill="#140e1f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M-20,20 Q20,-40 85,-140" fill="none" stroke="${E.torchBeam}" stroke-width="3.6" opacity="0.62"/>` +
        `<path d="M38,55 Q95,-60 150,-165" fill="none" stroke="${E.torchBeam}" stroke-width="3.6" opacity="0.62"/>` +
        `<path d="M96,65 Q148,-22 198,-110" fill="none" stroke="#dcecff" stroke-width="2.6" opacity="0.52"/>` +
        `</g>`
      );
    };
    fgClaws = drawCornerClaw(-1) + drawCornerClaw(1);
  }

  const [bsx, bsy] = toScr(bx + hX * bsc, by + hY * bsc, cx, cy, s, dx, dy);
  x.face(bsx, bsy, 110 * s);
  return `<g transform="${cam(cx, cy, s, dx, dy, rot)}">${body}</g>` + fgClaws + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

export const shots = [
  { shot: 22, draw: draw22 },
  { shot: 23, draw: draw23 },
  { shot: 24, draw: draw24 },
  { shot: 25, draw: draw25 },
  { shot: 26, draw: draw26 },
  { shot: 27, draw: draw27 },
  { shot: 28, draw: draw28 },
];
