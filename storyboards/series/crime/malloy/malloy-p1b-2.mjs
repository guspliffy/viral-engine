// Iron Mike Malloy board, slice p1b-2: S15-S18 (27.30-36.52 s at 1x). Builder p1b-2, 4 Dec 2026. Spec: SHOT-SPEC-P1.md S15-S18 (lines 346-427, notes 490-502).
// Contract: BOARD-CONTRACT.md. One owner: this file. Libs imported directly, no lib edits.
// Local helpers (lib gaps): placeHead (a kit figure whose head lands on a pixel target), tonyHand (the hand that puts the glass down),
//   pen, towel, lampAt (propGasLamp with a lean, because stair() fixes the lean itself), aimAt (solve a camera aim so a world point lands on a pixel),
//   pushAbout (cam z about a page point).
// Captions: the spec blocks carry no CAP line: default y 420 (faces below 640), phrases from the spec lines.
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, walk, sitToStand, reach, layer, joints } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, insuranceCh, extraCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { proj, toCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, w) => a + (b - a) * w;
const n = (v) => Math.round(v * 100) / 100;
const cap = (ph) => ({ x: 540, y: 420, width: 940, ph });
const MIKE = mikeCh("A"), TONY = tonyCh(), RED = redCh(), INS = insuranceCh(), E2 = extraCh("E2");
// metres per head height (hh) of each kit set (BOARD-FINDINGS: mike 3.45, tony 3.7, red 4.6, plain 3.9 hh)
const HM = { mike: 1.62 / 3.45, tony: 1.70 / 3.7, red: 1.85 / 4.6, ins: 1.75 / 3.9, e2: 1.85 / 4.6 };
const AMBER = "#E3A53C";

// ---------------------------------------------------------------- helpers
// a figure drawn so that its head centre lands on (hx, hy) at scale k (px per hh)
function placeHead(ch, pose, hx, hy, k, yaw, owner) {
  const j = joints(ch, pose, { x: 0, y: 0, k, yaw, owner }).Jp.head;
  return { x: hx - j[0], y: hy - j[1], k, yaw, owner };
}
const Jp = (ch, pose, at) => joints(ch, pose, at).Jp;
// "push s0 -> s1 about (px, py)": cam {z, cx, cy} keeping that screen point fixed
const pushAbout = (px, py, z) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });
// solve the aim point T (x, y free) of a camera at C so that world point P lands on the pixel target
function aimAt(C, T0, f3, P, target) {
  let T = [...T0];
  const at = (t) => proj(mkCam(C, t, f3), P) || [0, 0];
  for (let i = 0; i < 12; i++) {
    const a = at(T), ex = target[0] - a[0], ey = target[1] - a[1];
    const dx = at([T[0] + 0.01, T[1], T[2]]), dy = at([T[0], T[1] + 0.01, T[2]]);
    const j11 = (dx[0] - a[0]) / 0.01, j21 = (dx[1] - a[1]) / 0.01, j12 = (dy[0] - a[0]) / 0.01, j22 = (dy[1] - a[1]) / 0.01, det = j11 * j22 - j12 * j21 || 1e-6;
    T = [T[0] + (ex * j22 - ey * j12) / det, T[1] + (j11 * ey - j21 * ex) / det, T[2]];
  }
  return T;
}
const ink = "#2A1B16";
// the glass in a mitten
const glass = (fill = AMBER) => ({ w: 130, h: 170, fill });
// Tony's sleeve + mitten entering from the left edge and putting a whiskey down (S15): hand at (hx, hy)
function tonyHand(hx, hy, vis, withGlass = true) {
  if (vis < 0.01) return "";
  return `<g opacity="${n(vis)}"><path d="M-40,${n(hy - 70)} L${n(hx - 40)},${n(hy - 58)} L${n(hx - 40)},${n(hy + 58)} L-40,${n(hy + 84)}Z" fill="#DED0AC" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M${n(hx - 50)},${n(hy - 50)} Q${n(hx - 40)},${n(hy - 62)} ${n(hx + 6)},${n(hy - 54)} Q${n(hx + 44)},${n(hy - 40)} ${n(hx + 42)},${n(hy + 4)} Q${n(hx + 34)},${n(hy + 44)} ${n(hx - 4)},${n(hy + 54)} L${n(hx - 50)},${n(hy + 52)}Z" fill="#E78772" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`
    + `<path d="M${n(hx - 4)},${n(hy - 50)} Q${n(hx + 20)},${n(hy - 78)} ${n(hx + 36)},${n(hy - 58)}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`
    + `${withGlass ? `<g transform="translate(${n(hx + 46)} ${n(hy + 6)})"><path d="M-30,60 L-34,-70 L34,-70 L30,60Z" fill="#E3A53C" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M-30,-30 L30,-30" stroke="#F4D48A" stroke-width="5"/></g>` : ""}</g>`;
}
// a pen (S15): body + nib, tilted along the stroke
const pen = (x, y, a) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})"><path d="M0,0 L-10,-70 L10,-70Z" fill="#E7D9B8" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M-10,-70 L-9,-160 L9,-160 L10,-70Z" fill="#26323F" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/></g>`;
// a bar towel folded over a shoulder (S16): at (x, y) shoulder point, width w
const towel = (x, y, w, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})"><path d="M${n(-w * 0.5)},${n(-w * 0.2)} Q0,${n(-w * 0.42)} ${n(w * 0.5)},${n(-w * 0.18)} L${n(w * 0.55)},${n(w * 0.6)} L${n(w * 0.12)},${n(w * 0.68)} L${n(-w * 0.04)},${n(w * 0.1)} L${n(-w * 0.45)},${n(w * 0.1)}Z" fill="#F4E3C9" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/><path d="M${n(w * 0.16)},${n(w * 0.05)} L${n(w * 0.52)},${n(w * 0.12)} M${n(w * 0.14)},${n(w * 0.24)} L${n(w * 0.5)},${n(w * 0.3)}" stroke="#8A3B2E" stroke-width="7" fill="none"/></g>`;
// warm pool (a radial gradient disc), ids per use
let GID = 0;
const glowAt = (x, y, r, col, op) => { const id = "g1b2" + (GID++ % 900); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(op)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})"/>`; };
const shadow = (x, y, rx, op = 0.35) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * 0.16)}" fill="#120d0b" opacity="${n(op)}"/>`;
// A9 world: the stair doorway through mapCam, clipped to doorwayQuad (scenes/malloy-room-sheet.mjs line 13). lampLean: own lamp with that lean (stair() fixes its own).
function stairThrough(K, t, id, lampLean = null) {
  const M = R.mapCam(K), q = R.doorwayQuad(M);
  if (!q) return "";
  const cid = "dw" + id, inner = R.stair(M, t, lampLean == null ? {} : { lamp: 0 });
  let s = `<clipPath id="${cid}"><path d="M${q.map((p) => p.map(n).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${cid})">${inner}`;
  if (lampLean != null) {
    const L = [-0.43, 2.2, 1.6], p = proj(M, L), d = toCam(M, L)[2];
    if (p) s += glowAt(p[0], p[1], 0.9 * M.f3 / d, "#D9A94A", 0.55) + `<g transform="translate(${n(p[0])} ${n(p[1])}) scale(${n(M.f3 / d * 0.001)})">${R.propGasLamp({ lean: lampLean, flick: 1 })}</g>`;
  }
  return s + "</g>";
}

// FIX B6 (S17): a rigid stovepipe. The lib rod() inks with a wobble that re-rolls as the dolly moves the polyline (the pipe changed width);
// this one is two straight-edged polygons (outline + fill) of the same metres and colours, drawn as an actor at the lib pipe's depth.
function pipeRigid(K, col = "#51423C") {
  const rod = (a, b, wm, ow, fill) => {
    const A = proj(K, a), B = proj(K, b); if (!A || !B) return "";
    const z = Math.max(0.3, toCam(K, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2])[2]), w = K.f3 * wm / z, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    const d = `M${n(A[0] + nx)},${n(A[1] + ny)}L${n(B[0] + nx)},${n(B[1] + ny)}L${n(B[0] - nx)},${n(B[1] - ny)}L${n(A[0] - nx)},${n(A[1] - ny)}Z`;
    return `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${n(ow)}" stroke-linejoin="round"/>`;
  };
  const b = [-2.6, 1.0, 5.8];
  return rod([b[0], 2.5, b[2]], [b[0], 1.0, b[2]], 0.15, 6, col) + rod([b[0], 2.5, b[2]], [-3.4, 2.5, b[2]], 0.15, 6, col) + rod([-2.6, 2.28, 5.7], [-2.6, 2.4, 5.7], 0.17, 4, "#2E2622");
}

export const shots = [];

// ================================================================ S15 27.30-30.65 Mike plays Red's brother (A9, push 1.00 -> 1.08 about (530, 820))
const K9 = camFor("A9");
shots.push({
  id: "15", at: 27.30, end: 30.65, cap: cap("For free whiskey,|Mike even played|Red Murphy's brother.|Murphy would collect."),
  cam: (u) => pushAbout(530, 820, 1 + 0.08 * E(u / 3.35)),
  fn: (u, x) => {
    let s = barSet(K9, x.t, { light: "N" }) + stairThrough(K9, x.t, "15");
    const hug = ramp(u, 0.3, 0.75), pull = ramp(u, 0.3, 0.9), toast = ramp(u, 1.7, 2.2);
    // ---- Red: head (620, 700), k 171, a 3/4 turn to the agent; bends 8 deg toward Mike
    const rbase = { ...stand(u, { contra: -1 }, "red"), expr: u < 99 ? { s: "grin", a: 1 } : "grin", talk: 0 };
    rbase.side = -8 * pull; rbase.pitch = (rbase.pitch || 0) + 4 * pull; rbase.head = { ...(rbase.head || {}), yaw: 14, tilt: 0, nod: 0 };
    const rat = placeHead(RED, rbase, 620, 700, 171, -20, "red15");
    // Red's right wrist on his belt (the hooked arm)
    const rpose = reach(u, { hand: "R", base: rbase, grip: { px: [668, 1040], at: rat }, t0: 0.2, dur: 0.4, lean: 0, pose: "relax", hold: true }, "red");
    rpose.expr = rbase.expr; rpose.talk = 0;
    const rj = Jp(RED, rpose, rat), ra = rj.elbowR, rb = rj.wristR;
    // ---- Mike: head (440, 900), k 200, 3/4 right; L arm through Red's R arm, R hand takes the glass at 28.40 and toasts at 29.20
    const mbase = { ...stand(u, { contra: 1 }, "mike"), expr: u > 1.9 ? "beam" : u > 0.3 ? "beam" : "calm", talk: 0 };
    mbase.side = 3 * pull; mbase.pitch = (mbase.pitch || 0) + 3 * pull; mbase.head = { ...(mbase.head || {}), yaw: u < 1.8 ? 18 : 30, tilt: 0, nod: 0 };
    const mat = placeHead(MIKE, mbase, 440, 900, 200, 36, "mike15");
    let mp = reach(u, { hand: "L", base: mbase, grip: { px: [lerp(ra[0], rb[0], 0.5) + 8, lerp(ra[1], rb[1], 0.5) + 4], at: mat }, t0: 0.3, dur: 0.45, lean: 0, pose: "relax", hold: true }, "mike");
    const rcv = ramp(u, 0.85, 1.25), tgt = [lerp(330, 585, toast), lerp(1260, 1030, toast)];
    mp = reach(u, { hand: "R", base: mp, grip: { px: tgt, at: mat }, t0: 0.8, dur: 0.5, lean: 0, pose: u > 1.25 ? "grip" : "open", hold: true }, "mike");
    mp.expr = mbase.expr; mp.talk = 0;
    if (u > 1.25) mp.hands.R = { ...mp.hands.R, pose: "grip", glass: glass() };
    // ---- agent: head (880, 830), 3/4 back-left, writing on the policy against his case (900, 1150)
    const ibase = { ...stand(u, { contra: -1 }, "plain"), expr: "calm" };
    ibase.pitch = (ibase.pitch || 0) + 6; ibase.head = { yaw: u > 2.1 && u < 3.0 ? -35 : 25, tilt: 0, nod: u > 2.1 && u < 3.0 ? 0 : 12 };
    const iat = placeHead(INS, ibase, 880, 830, 165, -148, "ins15");
    const ipose = reach(u, { hand: "R", base: ibase, grip: { px: [884, 1150], at: iat }, t0: 0, dur: 0.01, lean: 0, pose: "pinch", hold: true }, "plain");
    ipose.expr = ibase.expr;
    const wob = 12 * Math.sin(u * 14);
    // composition order: agent (right, back to us), Red, Mike
    s += shadow(iat.x, 1500, 170, 0.3) + shadow(rat.x, 1420, 190, 0.3) + shadow(mat.x, 1500, 200, 0.3);
    s += drawFigure(INS, ipose, iat);
    // policy against the case + pen (agent's pen moves 29.0-30.4 = u 1.7-3.1)
    s += `<g transform="translate(900 1255) rotate(-6)">${R.propBriefcase({})}</g>`;
    s += drawFigure(RED, rpose, rat);
    s += drawFigure(MIKE, mp, mat);
    // Tony's hand puts the whiskey in Mike's right hand (28.40 = u 1.10), enters from the left edge and leaves
    const tIn = ramp(u, 0.75, 1.1) * (1 - ramp(u, 1.25, 1.6));
    s += tonyHand(lerp(120, 262, tIn), 1215, tIn, u < 1.25);   // FIX B6: the glass leaves the sleeve the frame Mike's hand takes it (one glass, handed over)
    x.K.face(440, 900, 120); x.K.face(620, 700, 120);
    return s;
  },
});

// ================================================================ S16 30.65-32.04 Murphy eyes the gas lamp (A9 closer; push 1.00 -> 1.12 about Red's eyes)
// camera: A9's eye, f3 raised for Red's head ~380 px, aim solved so the flame lands at (210, 620)
const C16 = [0.4, 1.50, 4.0], LAMP_BAR = [-5.0, 2.2, 2.57], F16 = 1390;
const T16 = aimAt(C16, [-2.4, 1.75, 2.6], F16, LAMP_BAR, [210, 620]), K16 = mkCam(C16, T16, F16);
shots.push({
  id: "16", at: 30.65, end: 32.04, cap: undefined,
  cam: (u) => pushAbout(600, 940, 1 + 0.12 * E(u / 1.39)),
  fn: (u, x) => {
    const lean = lerp(11, 17, ramp(u, 0.95, 1.3));
    let s = barSet(K16, x.t, { light: "N" }) + stairThrough(K16, x.t, "16", lean);
    // Red: grin until 31.00 (u 0.35) then a hard switch to off; eyes to the policy 31.30, up to the lamp 31.60; head turns 10 deg 0.2 s after
    const face = u < 0.35 ? { s: "grin", a: 1 } : u < 0.65 ? { s: "off", a: 1 } : { s: "cold", a: u < 0.95 ? 0.5 * ramp(u, 0.65, 0.8) : 0.5 + 0.5 * ramp(u, 0.95, 1.15), look: [-0.5 * ramp(u, 0.95, 1.15), -0.8 * ramp(u, 0.95, 1.15)] };
    const rp = { ...stand(u, { contra: -1 }, "red"), expr: face, talk: 0 };
    rp.head = { yaw: -10 * ramp(u, 1.15, 1.45), tilt: 0, nod: 0 };
    const rat = placeHead(RED, rp, 600, 980, 320, -35, "red16");
    s += drawFigure(RED, rp, rat);
    const rj = Jp(RED, rp, rat), sh = rj.shoulderL;
    s += towel(sh[0] - 10, sh[1] - 10, 120, -12);
    // Mike's back at the right edge, walking off waving (turns away 30.75 = u 0.1)
    const wob = Math.sin(u * 9);
    const mw = { ...walk(u, { gait: "quiet" }, "mike"), expr: "beam", talk: 0 };
    const mat = placeHead(MIKE, mw, 960 + 34 * u, 960, 230, 180, "mike16");
    const mw2 = reach(u, { hand: "R", base: mw, grip: { px: [1040 + 34 * u + 12 * wob, 700 - 22 * Math.abs(wob)], at: mat }, t0: 0.15, dur: 0.4, lean: 0, pose: "open", hold: true }, "mike");
    mw2.expr = "beam"; mw2.talk = 0;
    s += drawFigure(MIKE, mw2, mat);
    x.K.face(600, 980, 160);
    return s;
  },
});

// ================================================================ S17 32.04-33.79 he trusts them; Tony pours behind him (A10, dolly 0 -> 0.06)
const K10 = camFor("A10");
const F10 = [0, 1.3, 1.0], D10 = Math.hypot(F10[0] - K10.C[0], F10[1] - K10.C[1], F10[2] - K10.C[2]);
shots.push({
  id: "17", at: 32.04, end: 33.79, cap: cap("He'd been a firefighter.|Now that stool was|the warmest place he had."),
  cam: () => ({ z: 1, cx: 540, cy: 960 }),
  fn: (u, x) => {
    const f = 0.06 * E(u / 1.75), K = { ...K10, C: [K10.C[0] + K10.f[0] * f * D10, K10.C[1] + K10.f[1] * f * D10, K10.C[2] + K10.f[2] * f * D10] };
    const z = 1 + 0.06 * E(u / 1.75);   // overlay figures follow the dolly (screen-space about the centre)
    const gx = 565, gy = 985;           // Mike's glass on the bar, beside Tony; FIX B6: Tony + glass moved left of the stovepipe (they were hidden behind it)
    const pour = ramp(u, 1.25, 1.4) * (1 - ramp(u, 1.7, 1.75)), take = ramp(u, 0.86, 1.2);
    const tony = {
      at: [-0.6, 0, 0.5],
      draw: ({ S, k, shadow: sd }) => {
        const kk = k * HM.tony, base = { ...stand(u, { contra: 1 }, "tony"), expr: "grim", talk: 0 };
        base.head = { yaw: 0, tilt: 0, nod: 8 * pour };
        const at = { x: S[0], y: S[1], k: kk, yaw: 0, owner: "tony17" }, hx = gx - 10, hy = gy - 95;
        const p = reach(u, { hand: "R", base, grip: { px: [lerp(S[0] + 40, hx + 14, take), lerp(S[1] - 1.3 * kk, hy - 4, take)], at }, t0: 0.86, dur: 0.4, lean: 0, pose: "grip", hold: true }, "tony");
        p.expr = "grim"; p.talk = 0;
        if (u > 0.86) p.hands.R = { ...p.hands.R, pose: "grip", glass: { w: 70, h: 190, fill: "#D9E3CC" } };
        return `${sd(1.1, 0.5)}${drawFigure(TONY, p, at)}`;
      },
    };
    const barGlass = { at: [-1.5, 1.07, 1.45], draw: ({ S, k }) => `<g transform="translate(${n(gx - S[0] + S[0])} ${n(gy)})"><g transform="scale(${n(k * 0.085 / 143)})">${R.propTumbler({ fill: 1 })}</g></g>` };
    const pipeA = { at: [-2.6, 1.5, 5.8], draw: ({ K: kk }) => pipeRigid(kk) };
    let s = barSet(K, x.t, { light: "N", hide: ["pipe"], actors: [tony, pipeA] });
    // the stream (in focus): from the bottle mouth down into the glass, u 1.25-1.75
    if (pour > 0.01) {
      const sx = gx + 12, len = 46 * pour;
      s += `<path d="M${n(sx)},${n(gy - 80)} L${n(sx + 1.5 * Math.sin(u * 40))},${n(gy - 80 + len)}" stroke="#F1E2A0" stroke-width="5" stroke-linecap="round" opacity="0.95"/>`;
    }
    s += `<g transform="translate(${n(gx + 12)} ${n(gy)}) scale(${n(1)})" ><g transform="scale(0.22)">${R.propTumbler({})}</g></g>`;
    // overlay: Mike, k from the spec head 340 px, 3/4 front toward the stove (screen right), warm stove glow
    const kM = 262, rub = u > 0.16 && u < 0.6 ? Math.sin((u - 0.16) / 0.44 * Math.PI * 4) : 0;
    const mb = { ...stand(u, { contra: 1 }, "mike"), expr: u > 0.76 ? "calm" : "calm", talk: 0 };
    mb.head = { yaw: 25, tilt: 0, nod: 0 };
    const mat = placeHead(MIKE, mb, 330, 980, kM, 38, "mike17");
    const j0 = Jp(MIKE, mb, mat), btn = [lerp(j0.shoulderL[0], j0.waist[0], 0.45), lerp(j0.shoulderL[1], j0.waist[1], 0.45) + 20];
    const rubPx = [mat.x + 150 + 20 * rub, mat.y + 880 + 8 * rub];
    const toBtn = ramp(u, 0.6, 0.85), br = u > 0.76 ? Math.sin((u - 0.76) / 0.5 * Math.PI * 4) * 10 : 0;
    let mp = reach(u, { hand: "L", base: mb, grip: { px: [rubPx[0] + 50 - 40 * rub, rubPx[1] + 24], at: mat }, t0: 0, dur: 0.01, lean: 0, pose: "open", hold: true }, "mike");
    mp = reach(u, { hand: "R", base: mp, grip: { px: [lerp(rubPx[0], btn[0] + br, toBtn), lerp(rubPx[1], btn[1], toBtn)], at: mat }, t0: 0, dur: 0.01, lean: 0, pose: u > 0.76 ? "thumbup" : "open", hold: true }, "mike");
    mp.expr = mb.expr; mp.talk = 0;
    s += `<g transform="translate(540 960) scale(${n(z)}) translate(-540 -960)">${glowAt(640, 1380, 520, "#E06A2A", 0.28 + 0.05 * Math.sin(u * 7))}${shadow(mat.x + 40, 1820, 220, 0.35)}${drawFigure(MIKE, mp, mat)}</g>`;
    x.K.face(330, 980, 150);
    return s;
  },
});

// ================================================================ S18 33.79-36.52 the warmest place he had (A7 aimed on the end stool, dolly 0 -> 0.07)
// A7 eye with the aim moved so the end stool sits left of centre and the other stools stay in frame; +x of the room runs to the screen LEFT here.
const C18 = [0.2, 1.45, 4.4], F18 = 950, T18 = aimAt(C18, [1.0, 1.3, 1.6], F18, [2.2, 0.76, 2.15], [300, 1150]), K18 = mkCam(C18, T18, F18);   // FIX B6: the end stool seat lands at (300, 1150), not at the screen edge
const D18 = Math.hypot(2.2 - C18[0], 1.0 - C18[1], 1.5 - C18[2]);
shots.push({
  id: "18", at: 33.79, end: 36.52, cap: undefined,
  fn: (u, x) => {
    const f = 0.07 * E(u / 2.73), fw = [K18.f[0], K18.f[1], K18.f[2]], K = { ...K18, C: [C18[0] + fw[0] * f * D18, C18[1] + fw[1] * f * D18, C18[2] + fw[2] * f * D18] };
    const SEAT = 1.55, wk = ramp(u, 0.11, 1.2), climb = u - 1.21;
    const mikeActor = {
      at: [lerp(-0.5, 2.2, wk), 0, lerp(3.0, 2.05, wk)], sort: [lerp(-0.5, 2.2, wk), 0, lerp(3.0, 2.2, wk)], bias: -0.05,   // FIX B6: the figure origin ends 0.1 m in front of the stool so the seated pelvis lands on it
      draw: ({ S, k }) => {
        const kk = k * HM.mike, yaw = u < 0.11 ? 270 - 180 * 0 : 270 - 90 * ramp(u, 1.0, 1.3);
        let p;
        if (u < 1.21) p = { ...walk(u - 0.11, { gait: "quiet", steps: 3 }, "mike"), expr: u > 0.55 ? "beam" : "calm" };
        else { p = sitToStand(climb, { seat: SEAT, dir: "down", t0: 0, dur: 0.6 }, "mike"); p.expr = u > 1.9 ? "beam" : "beam"; }
        p.talk = 0;
        // cups the glass in both mittens at chest height from 35.70 (u 1.91); shoulders drop 6 px with the sigh
        const cup = ramp(u, 1.81, 1.95);
        if (cup > 0.01 && u >= 1.21) {
          const sig = ramp(u, 1.95, 2.3);
          p.hands = { ...p.hands, R: { at: [lerp(-0.7, -0.22, cup), lerp(1.2, 1.9, cup), lerp(0.2, 0.8, cup)], elbow: [-0.8, 1.5, 0.2], pose: "grip", glass: glass() }, L: { at: [lerp(0.7, 0.3, cup), lerp(1.2, 1.9, cup), lerp(0.2, 0.8, cup)], elbow: [0.8, 1.5, 0.2], pose: "open" } };
          p.root = [p.root[0], p.root[1] - 0.03 * sig, p.root[2]];
        }
        const at = { x: S[0], y: S[1], k: kk, yaw, owner: "mike18" };
        return `${shadow(S[0], S[1] + 4, 0.5 * kk * 1.8, 0.35)}${drawFigure(MIKE, p, at)}`;
      },
    };
    const tonyActor = {
      at: [1.2, 0, 0.5],
      draw: ({ S, k }) => {
        const kk = k * HM.tony, p = { ...stand(u, { contra: -1 }, "tony"), expr: "grim", talk: 0 };
        p.head = { yaw: 25 * ramp(u, 0.9, 1.1) * (1 - ramp(u, 1.8, 2.0)), tilt: 0, nod: 0 };
        return drawFigure(TONY, p, { x: S[0], y: S[1], k: kk, yaw: -10, owner: "tony18" });
      },
    };
    const e2Actor = {
      at: [-0.4, 0, 2.3], bias: -0.05,
      draw: ({ S, k }) => {
        const kk = k * HM.e2, base = sitToStand(9, { seat: SEAT, dir: "down", t0: 0, dur: 1 }, "red");
        const p = layer(base, { pitch: 55, bend: 20, head: { nod: 30, tilt: 20, yaw: 0 } }, 1);
        p.hands = { ...p.hands, L: { at: [0.5, 1.9, 1.5], elbow: [0.9, 1.4, 0.6], pose: "relax" }, R: { at: [-0.5, 1.9, 1.5], elbow: [-0.9, 1.4, 0.6], pose: "relax" } };
        p.expr = "calm";
        return drawFigure(E2, p, { x: S[0], y: S[1], k: kk, yaw: 180, owner: "e2" });
      },
    };
    const bottle = { at: [1.45, 1.07, 0.95], draw: ({ S, k }) => `<g transform="translate(${n(S[0])} ${n(S[1])}) scale(${n(k * 0.3 / 364)})">${R.propTurpentine({})}</g>` };
    const glassBar = { at: [2.2, 1.07, 1.6], draw: ({ S, k }) => u < 1.9 ? `<g transform="translate(${n(S[0])} ${n(S[1])}) scale(${n(k * 0.09 / 143)})">${R.propTumbler({})}</g>` : "" };
    // the bar lamp pool on the end stool = the warmest light
    const s = barSet(K, x.t, { light: "N", actors: [e2Actor, tonyActor, bottle, glassBar, mikeActor] });
    const ps = proj(K, [2.2, 0.76, 2.15]);
    x.K.face(540, 800, 100);
    return s + (ps ? glowAt(ps[0], ps[1] - 120, 260, "#FFC060", 0.18 + 0.1 * ramp(u, 1.8, 2.3)) : "");
  },
});
