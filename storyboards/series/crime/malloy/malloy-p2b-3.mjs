// Iron Mike Malloy board, slice p2b-3: S39 (76.09-77.90) + S40 (77.90-80.06). Builder p2b-3, 4 Dec 2026. Spec: SHOT-SPEC-P2.md S39, S40.
// Contract: BOARD-CONTRACT.md. Set A from barSet + camFor("A12e") / camFor("A14"); the figures are screen-space overlays at the spec's
// pixels (the spec's head targets do not match what the set cameras project, pixel targets win). Local helpers (no lib edits):
// placeHead (kit figure placed by its head joint at a pixel), glassBrim (overflowing tumbler + stream + drips), towel (bar towel patch).
// Captions: the P2 spec has no CAP line, so y 330 (faces stay below 640); phrases from lines.json.
import { barSet } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import { mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, sitToStand, reach } from "../../../../tools/svg2d/lib/kit.mjs";
import { joints, handOf } from "../../../../tools/svg2d/lib/kit/body.mjs";
import { heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const MB = mikeCh("B"), TONY = tonyCh(), RED = redCh();
const INK = "#2B1B16";

// "push about (px, py)": that page point stays where it is on screen (the contract cam sends (cx, cy) to the screen centre)
const pushAbout = (z, px, py) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });

// place a kit figure so that its head joint lands on the pixel (tx, ty): returns the `at` for drawFigure / reach
function placeHead(ch, pose, k, yaw, tx, ty, owner) {
  const j = joints(ch, pose, { x: 0, y: 0, k, yaw });
  return { x: tx - j.Jp.head[0], y: ty - j.Jp.head[1], k, yaw, owner };
}

// ================================================================ S39 76.09-77.90 the new coat; Murphy's glass freezes
export const shots = [];

shots.push({
  id: "39", at: 76.09, end: 77.90, cap: cap(330, "Police found him.|A charity gave him new clothes."),
  cam: (u) => pushAbout(1 + 0.05 * E(u / 1.81), 600, 860),
  fn: (u, x) => {
    const t = x.t, K0 = camFor("A12e");
    // FIX-B6 4 Dec: the door rendered at x ~290, left of Mike. Same camera position, panned PAN deg to the left, so the door falls behind Mike (set only; the figures are pixel overlays)
    const PAN = +(process.env.PAN39 ?? 13) * Math.PI / 180, fx = K0.f[0], fz = K0.f[2], c = Math.cos(PAN), sn = Math.sin(PAN);
    const K = mkCam(K0.C, [K0.C[0] + (fx * c - fz * sn) * 4, K0.C[1] + K0.f[1] * 4, K0.C[2] + (fx * sn + fz * c) * 4], K0.f3);
    // door blows shut 76.26-76.56 (0.3 s); light O -> N crossfade 76.60-76.90
    const door = 0.85 * (1 - ramp(t, 76.26, 76.56));
    // light O -> N: a 0.3 s crossfade 76.60-76.90 (was a hard switch at 76.60)
    const lf = ramp(t, 76.60, 76.90);
    let s = barSet(K, t, { light: "O", door });
    if (lf > 0.004) s += `<g opacity="${n(lf)}">${barSet(K, t, { light: "N", door })}</g>`;
    // ---- Mike, standing inside the door, 3/4 front: head 220 px at (720, 800) (k 165), figure x 540-900
    const mk = 165, mHead = [600, 800], yawM = -18;
    const baseM = { ...stand(u, { contra: 0 }, "mikeBig") };
    const atM = placeHead(MB, baseM, mk, yawM, mHead[0], mHead[1], "mikeB39");
    // hand targets (page px): coat front (down strokes x2 from 76.40, u 0.31) then the scarf (pats from 77.05, u 0.96)
    const strokes = ramp(u, 0.28, 0.42) * (1 - ramp(u, 0.92, 1.02));
    const ph = cl((u - 0.31) / 0.64), sy = 0.5 - 0.5 * Math.cos(ph * Math.PI * 4);   // two down-up cycles over 0.64 s
    const coatY = 955 + 105 * sy, scarf = [mHead[0] - 2, 905], pat = ramp(u, 0.96, 1.05), patY = 14 * Math.sin(Math.max(0, u - 1.0) * Math.PI * 2 / 0.4) * (u < 1.4 ? 1 : 0);
    const tgtL = [mHead[0] + 62, coatY], tgtR = u < 0.95 ? [mHead[0] - 62, coatY] : [mHead[0] - 62 + (scarf[0] + 20 - (mHead[0] - 62)) * pat, coatY + (scarf[1] + patY - coatY) * pat];
    const hl = reach(u, { hand: "L", grip: { px: tgtL, at: atM }, t0: 0.2, dur: 0.15, back: 0.95, pose: "open", base: baseM }, "mikeBig");
    const pm = reach(u, { hand: "R", grip: { px: tgtR, at: atM }, t0: 0.2, dur: 0.15, back: 1.8, pose: "open", base: hl }, "mikeBig");
    pm.expr = u < 0.96 ? { s: "calm", look: [0, 0.6 * (1 - ramp(u, 0.55, 0.8)) - 0.0] } : "proud";
    if (u >= 0.55 && u < 0.96) pm.expr = { s: "calm", look: [-0.5 * ramp(u, 0.55, 0.8), 0.6 * (1 - ramp(u, 0.55, 0.8))] };
    pm.head = { ...(pm.head || {}), nod: (pm.head?.nod ?? 0) + 6 * (1 - ramp(u, 0.1, 0.5)) };
    s += `<ellipse cx="${mHead[0]}" cy="${n(atM.y)}" rx="${n(1.2 * mk)}" ry="${n(0.22 * mk)}" fill="#120d0b" opacity="0.4"/>` + drawFigure(MB, pm, atM);
    x.K.face(mHead[0], mHead[1], 110);
    // ---- Murphy, foreground left, seated NW, lost profile (yaw 80): head 340 px at (230, 860), glass at his lips
    const rk = 300, yawR = 80, seated = sitToStand(1, { seat: 1.0, dir: "down", t0: 0, dur: 1 }, "red");
    const atR = placeHead(RED, seated, rk, yawR, 230, 860, "redS39");
    const lips = [345, 985];
    const lift = ramp(u, 0.2, 0.55);   // the glass is already rising when the door shuts; stops at the lips
    const pr = reach(u, { hand: "R", grip: { px: lips, at: atR }, t0: 0.0, dur: 0.6, pose: "grip", prop: "glass", hold: true, base: seated }, "red");
    pr.hands = { ...pr.hands, R: { ...pr.hands.R, glass: { w: 130, h: 170, fill: "#ba651f" } } };
    pr.expr = u < 1.36 ? { s: "cold", look: [1, -0.1] } : "freeze";
    s += `<ellipse cx="230" cy="${n(atR.y + 20)}" rx="330" ry="60" fill="#120d0b" opacity="0.35"/>` + drawFigure(RED, pr, atR);
    x.K.face(230, 860, 150);
    // Murphy rim-lit only: a dark wash over his side, the lit rim stays on the lips edge
    s += `<defs><linearGradient id="rimS39" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0604" stop-opacity="0.45"/><stop offset="1" stop-color="#0c0604" stop-opacity="0"/></linearGradient></defs><rect x="0" y="560" width="300" height="1000" fill="url(#rimS39)"/>`;
    return s;
  },
});

// ---------------------------------------------------------------- S40 helpers
// the overflowing tumbler on the bar: base centre (bx, by), height gh px; fill 0..1, ov = overflow phase (0 none .. 1 full), edge = stream over the bar edge phase
function glassBrim(bx, by, gh, fill, ov, edge, tn, barEdgeY) {
  const sc = gh / 169; let s = "";
  if (ov > 0.01) {   // puddle spreading over the bar top, then the stream to the edge and drips
    const pw = 60 + 150 * ov;
    s += `<ellipse cx="${n(bx)}" cy="${n(by + 4)}" rx="${n(pw)}" ry="${n(10 + 14 * ov)}" fill="#ba651f" stroke="${INK}" stroke-width="3" opacity="0.9"/>`;
  }
  if (edge > 0.01) {
    // FIX-B6 4 Dec: the trail came out of the glass base; it now runs from the front edge of the spreading puddle to the bar edge
    const y0 = by + 4 + (10 + 14 * ov) * 0.9, ey = y0 + (barEdgeY - y0) * edge;
    s += `<path d="M${n(bx + 10)},${n(y0)} L${n(bx + 14)},${n(ey)}" stroke="#ba651f" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M${n(bx + 10)},${n(y0)} L${n(bx + 14)},${n(ey)}" stroke="#f4b053" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/>`;
    if (edge >= 1) {   // the stream falls over the bar edge: a sheet down the front, drops falling
      const fy = barEdgeY + 90;
      s += `<path d="M${n(bx + 6)},${n(barEdgeY - 4)} L${n(bx + 22)},${n(barEdgeY)} L${n(bx + 22)},${n(barEdgeY + 60 + 16 * Math.sin(tn * 5))} L${n(bx + 6)},${n(barEdgeY + 60)} Z" fill="#ba651f" stroke="${INK}" stroke-width="3"/>`;
      for (let i = 0; i < 3; i++) { const ph = (tn * 1.6 + i / 3) % 1, dy = barEdgeY + 70 + ph * 140; s += `<path d="M${n(bx + 14)},${n(dy - 16)} Q${n(bx + 22)},${n(dy + 4)} ${n(bx + 14)},${n(dy + 8)} Q${n(bx + 6)},${n(dy + 4)} ${n(bx + 14)},${n(dy - 16)} Z" fill="#ba651f" stroke="${INK}" stroke-width="3" opacity="${n(1 - ph * 0.6)}"/>`; }
    }
  }
  s += `<g transform="translate(${n(bx)} ${n(by)}) scale(${n(sc)})">${R.propTumbler({ level: fill, glint: 1 })}</g>`;
  if (ov > 0.01) {   // whiskey running down the glass sides + a wavy brim lip
    for (const sd of [-1, 1]) { const len = 120 * ov * sc * 1.2; s += `<path d="M${n(bx + sd * 64 * sc)},${n(by - gh + 6)} Q${n(bx + sd * 76 * sc)},${n(by - gh * 0.5)} ${n(bx + sd * 62 * sc)},${n(by - gh + 6 + len)}" stroke="#ba651f" stroke-width="${n(9 * sc * 1.2)}" stroke-linecap="round" fill="none"/>`; }
  }
  return s;
}
const towel = (x, y, rot) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})"><path d="M-48,-14 Q0,-26 48,-14 L52,46 Q0,58 -52,46 Z" fill="#dcd5c1" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-40,12 L40,16 M-42,30 L42,34" stroke="#a89f8a" stroke-width="4" fill="none"/></g>`;

// ================================================================ S40 77.90-80.06 the twirl, "the usual", the overflow
shots.push({
  id: "40", at: 77.90, end: 80.06, cap: cap(330, "Evenin', lads!|The usual!"),
  cam: (u) => pushAbout(1 + 0.10 * E(u / 2.16), 740, 900),
  fn: (u, x) => {
    const t = x.t, K = camFor("A14");
    let s = barSet(K, t, { light: "N", hide: ["glasses", "stool2"] });
    const W = x.K.LINE.L23.words;
    // ---- Tony behind the bar right, head 240 px at (760, 760), whiskey bottle tilted over the glass; clipped at the bar-top far edge (y 1085)
    const tk = 240, yawT = -32, tHead = [760, 760], lift = ramp(u, 1.70, 1.90), tilt = -50 + 28 * lift;
    const baseT = { ...stand(u, { contra: 1 }, "tony") };
    const atT = placeHead(TONY, baseT, tk, yawT, tHead[0], tHead[1], "tonyS40");
    const bs = 0.62, mouthT = [704, 905], rel = (a) => { const r = a * Math.PI / 180, vx = 0, vy = -282 * bs; return [vx * Math.cos(r) - vy * Math.sin(r), vx * Math.sin(r) + vy * Math.cos(r)]; };
    const gr = rel(-50), grip = [mouthT[0] - gr[0], mouthT[1] - gr[1]];
    const pt = reach(u, { hand: "R", grip: { px: grip, at: atT }, t0: -5, dur: 0.1, pose: "grip", prop: "bottle", hold: true, base: baseT }, "tony");
    pt.expr = { s: u < 1.7 ? "scheme" : "grim", look: [-0.9, 0.1] };
    const hand = handOf(TONY, pt, atT, "R"), hp = heldProp({ id: "whiskeyS40", by: "tonyS40.R", hand, grip: R.PROP_INFO.propWhiskey.grip, k: bs, turn: false, rot0: tilt });
    const jT = joints(TONY, pt, atT), shL = jT.Jp.shoulderL;
    // bar lamp pool over the glass and Tony's hand = the brightest
    s += `<defs><radialGradient id="lampS40"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.34"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><clipPath id="tonyClip40"><rect x="0" y="0" width="1080" height="1085"/></clipPath></defs><ellipse cx="760" cy="1000" rx="330" ry="260" fill="url(#lampS40)" style="mix-blend-mode:screen"/>`;
    s += `<g clip-path="url(#tonyClip40)">${drawFigure(TONY, pt, atT)}${towel(shL[0] + 4, shL[1] - 22, -12)}`
      + `<g transform="translate(${n(hp.x)} ${n(hp.y)}) rotate(${n(hp.rot)}) scale(${bs})">${R.propWhiskey({ level: 1 })}</g>`
      // FIX-B6 4 Dec: the bottle covered his mitten, so it read as hanging apart from the hand: the grip mitten is drawn again over the bottle, at the same wrist
      + TONY.skin.hand({ k: tk, x: hand.wrist.x, y: hand.wrist.y, ang: hand.ang, scale: hand.scale, pose: "grip", owner: "tonyS40.R", hand: {} }) + `</g>`;
    x.K.face(tHead[0], tHead[1], 125);
    // the stream from the bottle mouth to the glass rim while pouring (till the lift)
    const mr = (() => { const r = hp.rot * Math.PI / 180; return [hp.x + 392 * bs * Math.sin(r), hp.y - 392 * bs * Math.cos(r)]; })();
    const gx = 700, gby = 1125, gh = 125, rimY = gby - gh * 0.92;
    const flow = (1 - ramp(u, 1.72, 1.82)) * ramp(u, 0, 0.05);
    const fill = 0.45 + 0.5 * ramp(u, 0, 0.8), ov = ramp(u, 0.8, 1.5) * (u < 1.9 ? 1 : 1), edge = ramp(u, 1.2, 1.7);
    s += glassBrim(gx, gby, gh, Math.min(0.97, fill), ov, edge, u, 1200);
    if (flow > 0.02) s += `<path d="M${n(mr[0])},${n(mr[1])} Q${n(mr[0] - 4)},${n((mr[1] + rimY) / 2)} ${n(gx - 2)},${n(rimY + 8)}" stroke="#ba651f" stroke-width="${n(11 * flow)}" stroke-linecap="round" fill="none"/><path d="M${n(mr[0])},${n(mr[1])} Q${n(mr[0] - 4)},${n((mr[1] + rimY) / 2)} ${n(gx - 2)},${n(rimY + 8)}" stroke="#f4b053" stroke-width="${n(3.5 * flow)}" stroke-linecap="round" fill="none" opacity="0.85"/>`;
    // ---- Mike in front of the bar, camera-left, boots on the FLOOR (FIX-B6 4 Dec: they perched at stool-seat height). Floor y 1720 at the stool legs' foot, x 300.
    // No spin (FIX-B6: the kit's 450 deg yaw snapped through front/back/side with the boots fixed): 78.10-78.60 (u 0.2-0.7) an arms-out show-off with a small eased
    // sway of the whole figure (yaw 20 -> -25), then he turns to the gang on "lads" (-70) and to Tony (60); yaw is a smooth view change, the boots turn with the figure.
    const mk = 230, FLOOR = 1720, yawM = (() => { const pts = [[0, 20], [0.2, 20], [0.7, -25], [0.95, -70], [1.35, -70], [1.7, 60]]; for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * E((u - a[0]) / (b[0] - a[0] || 1)); } return 60; })();
    const baseM0 = stand(u, { contra: 0 }, "mikeBig"), ty = FLOOR - placeHead(MB, baseM0, mk, 20, 300, 0).y, hdY = ty;
    const hdX = 300, sh = 0.2, shw = 250;   // arms-out targets: wrists at the shoulder line +-250 px, a little below the head
    const hl = reach(u, { hand: "L", grip: { px: [hdX + shw, hdY + 190], at: { x: 0, y: FLOOR, k: mk, yaw: yawM } }, t0: 0.12, dur: 0.22, back: 0.78, lean: 0, pose: "open", base: baseM0 }, "mikeBig");
    const baseM = reach(u, { hand: "R", grip: { px: [hdX - shw, hdY + 190], at: { x: 0, y: FLOOR, k: mk, yaw: yawM } }, t0: 0.12, dur: 0.22, back: 0.78, lean: 0, pose: "open", base: hl }, "mikeBig");
    const tw = ramp(u, 0.2, 0.45) * (1 - ramp(u, 0.45, 0.7));
    const pm = { ...baseM, expr: u < 0.7 ? "beam" : "proud", head: { ...(baseM.head || {}), nod: 0 } };
    const w0 = W.map(([, a, b]) => [a - 77.90, b - 77.90]);
    let talk = 0; if (t >= 78.29 && t <= 79.57) for (const [a, b] of w0) if (u >= a && u <= b) talk = 0.35 + 0.65 * Math.abs(Math.sin((u - a) / (b - a) * Math.PI * 1.5 + 0.4));
    pm.talk = talk;
    const atM = { ...placeHead(MB, pm, mk, yawM, hdX, hdY, "mikeB40"), y: FLOOR };
    s += `<ellipse cx="300" cy="${FLOOR + 14}" rx="${n(1.0 * mk)}" ry="${n(0.2 * mk)}" fill="#120d0b" opacity="0.45"/>` + drawFigure(MB, pm, atM);
    x.K.face(hdX, hdY, 140);
    return s;
  },
});
