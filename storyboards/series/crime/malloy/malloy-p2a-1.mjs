// Iron Mike Malloy board, slice p2a-1: S22-S24 (43.56-49.75 s at 1x). Builder p2a-1, 4 Dec 2026. Spec: SHOT-SPEC-P2.md S22-S24.
// Contract: BOARD-CONTRACT.md. Libs imported directly; one owner: this file. Pixel targets of the spec win over the projected set.
// Local helpers (lib gaps, no lib edits): figAt (a kit figure placed by its HEAD-centre pixel), stoolAt, propPx (a room prop at a pixel),
// pushAbout (the spec's "push about (x, y)" as a board cam), tapeStub (3 cm of tape out of the pocket), snowCap (the melting cap on the hat).
// Captions: the P2 spec carries no CAP line, so y 330 (above the 640 face line), phrases from the spoken line (L13 / L14).
import { barSet } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, sitToStand, reach, joints, handOf } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { undertakerCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, q) => a + (b - a) * q;
const n = (v) => Math.round(v * 10) / 10;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const MA = mikeCh("A"), UT = undertakerCh();
const BAR = [0.3, 0.5, 1.45];   // the bar's own depth point (the set sorts its furniture by it)
const act = (draw, bias) => ({ at: BAR, sort: BAR, bias, draw });
const INK = "#2A1B16";

// the spec's "push s0 -> s1 about (px, py)": the board cam keeps (px, py) fixed on screen
const pushAbout = (z, px, py) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });
// a kit figure placed so its HEAD centre lands on (hx, hy) px
function figAt(ch, pose, hx, hy, k, yaw, owner) {
  const j = joints(ch, pose, { x: 0, y: 0, k, yaw }).Jp.head;
  return drawFigure(ch, pose, { x: hx - j[0], y: hy - j[1], k, yaw, owner });
}
// a room prop at a pixel (base anchor), width target px
const propPx = (name, o, x, y, wpx, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(wpx / R.PROP_INFO[name].w)})">${R[name](o)}</g>`;
// a simple stool under a seated figure: seat top ellipse at (x, y), width w
function stoolAt(x, y, w) {
  let s = ""; for (const dx of [-0.38, 0.38]) s += `<path d="M${n(x + dx * w)},${n(y + 6)} L${n(x + dx * w * 1.15)},${n(y + w * 1.9)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  return s + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w * 0.55)}" ry="${n(w * 0.14)}" fill="#8A6038" stroke="${INK}" stroke-width="6"/>`;
}
// 3 cm of cream tape hanging out of the coat pocket (no digits): top at (x, y), strip 44 px wide
function tapeStub(x, y, sway = 0) {
  let s = `<path d="M${n(x - 56)},${n(y)} L${n(x + 56)},${n(y - 6)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  const L = 96, w = 44, p = (t, dx) => [n(x + dx + sway * t * t), n(y + t * L)];
  s += `<path d="M${p(0, -w / 2)} L${p(0, w / 2)} L${p(1, w / 2)} L${p(1, -w / 2)}Z" fill="#E6D8B4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  for (let i = 1; i < 8; i++) { const t = i / 8, a = p(t, -w / 2), len = i % 4 === 0 ? w * 0.6 : i % 2 === 0 ? w * 0.4 : w * 0.25; s += `<path d="M${a} l${n(len)},0" stroke="#2D241F" stroke-width="${i % 4 === 0 ? 4 : 3}" stroke-linecap="round"/>`; }
  return s + `<path d="M${p(1, -w / 2 - 3)} L${p(1, w / 2 + 3)}" stroke="#B98A3A" stroke-width="10" stroke-linecap="round"/>`;
}
// snow cap on the hat crown, melting: (x, y) = the crown centre, f = 1 full -> 0 gone
function snowCap(x, y, f, u) {
  let s = `<path d="M${n(x - 72 * f)},${n(y + 8)} Q${n(x - 58 * f)},${n(y - 30 * f - 6)} ${n(x)},${n(y - 34 * f - 4)} Q${n(x + 62 * f)},${n(y - 28 * f - 4)} ${n(x + 76 * f)},${n(y + 10)} Q${n(x + 30)},${n(y + 22)} ${n(x - 20)},${n(y + 16)}Z" fill="#F4F8FF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  for (let i = 0; i < 6; i++) { const t0 = 0.12 * i, a = cl(1 - (u - t0) / 0.9); if (a > 0.02) s += `<circle cx="${n(x - 80 + i * 32 + 6 * Math.sin(u * 3 + i))}" cy="${n(y - 40 + 30 * (u - t0) * 0.6 + (i % 2) * 14)}" r="${n(5 + (i % 3))}" fill="#fff" opacity="${n(a)}"/>`; }
  return s;
}
const glassAt = (x, y, wpx, level = 0) => propPx("propTumbler", { level, glint: 1, rim: 1 }, x, y, wpx);

export const shots = [];

// ================================================================ S22 43.56-45.30 the undertaker slides the oysters in and sizes Mike up (light D, A7m)
shots.push({
  id: "22", at: 43.56, end: 45.30, cap: cap(330, "Their undertaker's idea,|oysters soaked in wood alcohol."),
  cam: (u) => pushAbout(1 + 0.06 * E(u / 1.74), 560, 900),
  fn: (u, x) => {
    const K = camFor("A7m"), kM = 250, kU = 220, MH = [770, 900], UH = [330, 760];
    // Mike: seated on the end stool, 3/4 toward the undertaker (to his right, screen left); pats the bar twice from 43.76 (u 0.2), looks at the plate from 44.16 (u 0.6)
    const seat = sitToStand(10, { seat: 1.55, dir: "down", t0: 0, dur: 1 }, "mike");
    const pat = u > 0.2 && u < 0.5 ? Math.max(0, Math.sin(Math.PI * ((u - 0.2) % 0.15) / 0.15)) : 0;
    const mp = reach(u, { hand: "R", target: [-0.3, 2.2 - 0.14 * pat, 0.95], t0: 0, dur: 0.2, base: seat, pose: "open", lean: 6 }, "mike");
    mp.expr = { s: "beam", look: u < 0.6 ? [-0.6, 0] : [-0.45, 0.6] };
    mp.head = { ...(mp.head || {}), yaw: -10 };
    // the plate: carried in the undertaker's R hand until 44.16, slides 0.4 s ease-out to Mike's elbow (560, 1090), hand lets go and lifts off
    const slide = ramp(u, 0.6, 1.0), sl = 1 - (1 - slide) * (1 - slide), px = lerp(385, 560, sl), py = 1090;
    // the undertaker stands on FIXED feet (placed once, from the rest pose's head); the plate carry leans him by an eased lean
    // (the reach's own lean jumps in whole degrees when the rim leaves arm length: Sol r1 44.5 snap, shoes slid because the head was pinned)
    const mkBase = (v) => ({ ...stand(v, { contra: 1 }, "undertaker"), pitch: 6 });
    const hj0 = joints(UT, mkBase(0.5), { x: 0, y: 0, k: kU, yaw: 90 }).Jp.head;
    const at = { x: UH[0] - hj0[0], y: UH[1] - hj0[1], k: kU, yaw: 90 };
    const plateX = (v) => lerp(385, 560, 1 - (1 - ramp(v, 0.6, 1.0)) ** 2);
    const dl = (v) => { const b = mkBase(v), r = layerReach(v, [plateX(v) - 150, py - 18], at, b); return [r.pitch - b.pitch, r.side - b.side]; };
    const smp = []; for (let k = -5; k <= 5; k++) smp.push(dl(u + 0.05 * k));
    const lean = [0, 1].map((i) => { let sum = 0; for (let j = -2; j <= 2; j++) { let best = 0; for (let k = j - 3; k <= j + 3; k++) { const q = smp[k + 5][i]; if (Math.abs(q) > Math.abs(best)) best = q; } sum += best; } return sum / 5; });
    const upose = mkBase(u);
    const up = layerReach(u, [px - 150, py - 18], at, upose);
    up.pitch = upose.pitch + lean[0]; up.side = upose.side + lean[1];
    if (u < 1.0) up.expr = { s: "mourn", look: [0.9, 0.1] };
    else up.expr = { s: "measure", a: u < 1.1 ? 0 : u < 1.35 ? ramp(u, 1.1, 1.35) : 1 - ramp(u, 1.35, 1.64) };
    const pelv = joints(UT, up, at).Jp.pelvis;   // the tape hangs from the coat pocket, so it leans with the body
    x.K.face(MH[0], MH[1], 125); x.K.face(UH[0], UH[1], 110);
    const crown = [MH[0] + 18, MH[1] - 0.62 * kM];
    return barSet(K, u, {
      light: "D", hide: ["stool4"], exposure: 1.0,
      actors: [
        act(() => stoolAt(MH[0] + 10, MH[1] + 1.55 * kM * 0.0 + 2.95 * kM - 1.55 * kM, kM * 0.9) + glassAt(612, 1096, 98), -0.1),
        act(() => propPx("propOysterPlate", { n: 6 }, px, py, 360), -0.15),
        act(() => figAt(MA, mp, MH[0], MH[1], kM, -45, "mikeS22") + snowCap(crown[0], crown[1], 1 - 0.35 * u, u) + (u > 1.44 ? `<path d="M${n(crown[0] - 40)},${n(crown[1] + 38 + 150 * (u - 1.44) ** 1.5 * 3)} q4,-12 8,0 q-4,6 -8,0Z" fill="#DDE8F8" stroke="${INK}" stroke-width="2" opacity="${n(cl(1 - (u - 1.44) / 0.28))}"/>` : ""), -0.3),
        act(() => drawFigure(UT, up, { ...at, owner: "utS22" }) + tapeStub(pelv[0] + 71, pelv[1] - 24, 4 * Math.sin(u * 3)), -0.3),
      ],
    });
  },
});

// the undertaker's R hand on the plate's left rim until the slide ends (u 1.0), then opens and lifts off by 1.2
function layerReach(u, rim, at, base) {
  return reach(u, { hand: "R", grip: { px: rim, at }, t0: -0.4, dur: 0.3, back: 1.1, pose: "grip", prop: "plate", base, hold: u < 1.08 }, "undertaker");
}

// ================================================================ S23 45.30-47.95 the wood alcohol over the oysters (light N, A13s23, close on the plate)
shots.push({
  id: "23", at: 45.30, end: 47.95,
  cam: (u) => pushAbout(1 + 0.08 * E(u / 2.65), 540, 1000),
  fn: (u, x) => {
    const K = camFor("A13s23"), PC = [540, 1060], s = 520 / 364, a0 = 0.4;
    let s_ = barSet(K, u, { light: "N", exposure: 1.0, actors: [] });
    // oysters left to right by x
    const oy = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + a0; return { i, x: PC[0] + Math.cos(a) * 100 * s, y: PC[1] + (-38 + Math.sin(a) * 18 + 6) * s }; }).sort((p, q) => p.x - q.x);
    s_ += propPx("propOysterPlate", { n: 6 }, PC[0], PC[1], 520);
    if (u > 2.0) { const o = oy[oy.length - 1]; s_ += `<ellipse cx="${n(o.x + 2)}" cy="${n(o.y - 12)}" rx="86" ry="46" fill="#AAA59A"/>`; }   // the taken oyster's spot: bare plate
    // the tin: arrives from the upper left (u 0-0.2), tilts in, pours 45.60-46.90 (u 0.3-1.6) moving left to right, lifts out top left by u 1.65-2.0
    const pour = u >= 0.3 && u <= 1.6, sweep = ramp(u, 0.3, 1.6);
    const sx0 = lerp(395, 690, sweep), arrive = ramp(u, 0, 0.2), leave = ramp(u, 1.65, 2.0);
    const spx = lerp(lerp(200, sx0, arrive), 150, leave), spy = lerp(lerp(560, 760, arrive), 330, leave);
    const th = lerp(80, 115, ramp(u, 0.2, 0.4)) - 25 * leave, ts = 300 / 208;
    // wet glints: each oyster in turn as the stream's x passes it
    const sxNow = sx0;
    // stream first (under the tin)
    if (pour) {
      const top = spy + 4, bot = PC[1] - 38 * s + 6;
      s_ += `<path d="M${n(spx - 3.5)},${n(top)} L${n(spx - 4)},${n(bot)} L${n(spx + 4)},${n(bot)} L${n(spx + 3.5)},${n(top)}Z" fill="#DFE8EE" stroke="#8FA4B4" stroke-width="2" opacity="0.92"/>`;
      s_ += `<ellipse cx="${n(spx)}" cy="${n(bot)}" rx="${n(24 + 6 * Math.sin(u * 40))}" ry="7" fill="#DFE8EE" opacity="0.8"/>`;
    }
    for (const o of oy) { const g = u >= 0.3 && sxNow >= o.x - 20; if (g && !(u > 2.0 && o === oy[oy.length - 1])) s_ += `<ellipse cx="${n(o.x)}" cy="${n(o.y - 14)}" rx="62" ry="22" fill="#FFF8E2" opacity="0.42"/><ellipse cx="${n(o.x - 14)}" cy="${n(o.y - 22)}" rx="20" ry="6" fill="#fff" opacity="0.95"/><circle cx="${n(o.x + 26)}" cy="${n(o.y - 10)}" r="4" fill="#fff"/>`; }
    // glass at the right edge, cut by the frame
    s_ += glassAt(975, 1085, 190);
    // the tin + the undertaker's grip (a long pale mitten on the tin, the sleeve runs on past the top-left frame edge so the arm has a body behind it)
    const tg = `translate(${n(spx)} ${n(spy)}) rotate(${n(th)}) scale(${n(ts)}) translate(0 216)`;
    const gl = (() => { const r = th * Math.PI / 180, vx = 0, vy = 116 * ts; return [spx - vy * Math.sin(r), spy + vy * Math.cos(r)]; })();
    const hand = [gl[0] - 20, gl[1] - 130];
    s_ += `<path d="M${n(hand[0] - 70)},${n(hand[1] - 10)} L${n(hand[0] - 640)},${n(hand[1] - 970)} L${n(hand[0] - 430)},${n(hand[1] - 1090)} L${n(hand[0] + 80)},${n(hand[1] - 40)}Z" fill="#2A2630" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    s_ += `<g transform="${tg}">${R.propWoodAlcohol({})}</g>`;
    s_ += mitten({ x: hand[0] + 10, y: hand[1] + 70, ang: 110, scale: 0.8, pose: "grip", skin: "#D8C4B0", owner: "utS23.R", line: INK, w: 6 });
    // Mike's right mitten: enters from the lower right at 46.70 (u 1.4), fingers wiggle once, pinches the first oyster (the nearest, x 632) at 47.30 (u 2.0), lifts out by 47.70 (u 2.4)
    const o1 = oy[oy.length - 1], eIn = ramp(u, 1.4, 1.85), eTake = ramp(u, 2.0, 2.4);
    if (u > 1.4) {
      const wig = u > 1.7 && u < 1.95 ? 7 * Math.sin((u - 1.7) / 0.25 * Math.PI * 2) : 0;
      const tx = lerp(1180, o1.x + 40, eIn), ty = lerp(1560, o1.y + 120, eIn);
      const fx = lerp(tx, 1000, eTake), fy = lerp(ty, 1900, eTake);
      // the sleeve is built FROM the wrist along the hand's own axis (the cuff sits on the wrist), then runs off the bottom-right edge
      const aa = (-18 + wig) * Math.PI / 180, dx = -Math.sin(aa), dy = Math.cos(aa), qx = dy, qy = -dx, hw = 60;
      const P4 = [[fx - qx * hw, fy - qy * hw], [fx + qx * hw, fy + qy * hw], [fx + qx * hw * 2 + dx * 1300, fy + qy * hw * 2 + dy * 1300], [fx - qx * hw * 2 + dx * 1300, fy - qy * hw * 2 + dy * 1300]];
      s_ += `<path d="M${P4.map((p) => n(p[0]) + "," + n(p[1])).join(" L")}Z" fill="#754C31" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      s_ += `<path d="M${n(fx - qx * hw)},${n(fy - qy * hw)} L${n(fx + qx * hw)},${n(fy + qy * hw)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${n(fx - qx * (hw - 8) + dx * 22)},${n(fy - qy * (hw - 8) + dy * 22)} L${n(fx + qx * (hw - 8) + dx * 22)},${n(fy + qy * (hw - 8) + dy * 22)}" stroke="#4E2E1B" stroke-width="5" stroke-linecap="round"/>`;
      s_ += mitten({ x: fx, y: fy, ang: -18 + wig, scale: 0.8, pose: u > 2.0 ? "pinch" : "open", skin: "#E78772", owner: "mikeS23.R", line: INK, w: 6 });
      if (u > 2.0) s_ += `<ellipse cx="${n(fx - 20)}" cy="${n(fy - 190)}" rx="38" ry="18" fill="#E6DCC4" stroke="${INK}" stroke-width="5"/><ellipse cx="${n(fx - 26)}" cy="${n(fy - 198)}" rx="20" ry="6" fill="#fff"/>`;
    }
    return s_;
  },
});

// ================================================================ S24 47.95-49.75 he ate them all (light N, A1m from behind the bar)
shots.push({
  id: "24", at: 47.95, end: 49.75, cap: cap(330, "He ate them all."),
  cam: (u) => pushAbout(1 + 0.07 * E(u / 1.8), 700, 920),
  fn: (u, x) => {
    const K = camFor("A1m"), kM = 300, kU = 290, MH = [720, 860], UH = [190, 700];
    // Mike: slurps the last oyster at 48.25 (u 0.3, head back 10 deg, gulp), tosses the shell at 48.85 (u 0.9), pats his belly at 49.40 (u 1.45), beam
    const seat = sitToStand(10, { seat: 1.55, dir: "down", t0: 0, dur: 1 }, "mike");
    // the hand lifts only to chin height (tm), flicks the oyster at 48.05 (u 0.1) in ONE arc into the mouth (arrives 48.25, u 0.3 = the slurp), then drops
    const tm = (v) => ramp(v, 0, 0.1) * (1 - ramp(v, 0.3, 0.55)), belly = ramp(u, 1.4, 1.6);
    const mpAt = (v) => v < 0.9 ? reach(v, { hand: "R", target: [-0.2, lerp(2.2, 2.55, tm(v)), 0.7], t0: 0, dur: 0.2, base: seat, pose: "pinch", lean: 6 }, "mike")
      : reach(v, { hand: "R", target: [-0.45, lerp(2.45, 1.7, ramp(v, 1.4, 1.6)), 0.9], t0: 0.55, dur: 0.3, base: seat, pose: ramp(v, 1.4, 1.6) > 0.5 ? "open" : "pinch", lean: 6 }, "mike");
    const mp = mpAt(u);
    const bump = Math.sin(Math.PI * cl((u - 0.3) / 0.35));
    mp.head = { ...(mp.head || {}), nod: -10 * bump, yaw: -22 * ramp(u, 0.7, 0.95) };
    mp.expr = u < 0.3 ? { s: "calm", look: [0.0, 0.8] } : u < 0.7 ? { s: "gulp", a: (u - 0.3) / 0.4 } : { s: "beam", look: [-0.7, 0] };
    // the undertaker: leans over, stares at the stack; his face falls 49.00-49.40 (u 1.05-1.45)
    const fall = ramp(u, 1.05, 1.45);
    const upose = { ...stand(u, { contra: 0 }, "undertaker"), pitch: 14 + 0 * fall, expr: fall > 0 ? { s: "fall", a: fall } : { s: "mourn", look: [0.6, 0.7] } };
    upose.head = { ...(upose.head || {}), tilt: 4 * fall };
    x.K.face(MH[0], MH[1], 150); x.K.face(UH[0], UH[1], 130);
    // the shell: in Mike's pinch to 0.9, then a hop onto the stack (610, 1150) with two bounces
    const mAt = { x: 0, y: 0, k: kM, yaw: 0 }, hj = joints(MA, mp, mAt).Jp.head;
    const gptAt = (v) => { const m = mpAt(v), h0 = joints(MA, m, mAt).Jp.head, at2 = { x: MH[0] - h0[0], y: MH[1] - h0[1], k: kM, yaw: 0 }, hd = handOf(MA, m, at2, "R"), a = hd.ang * Math.PI / 180, gs = 120 * hd.scale; return [hd.wrist.x + gs * Math.sin(a), hd.wrist.y - gs * Math.cos(a)]; };
    const gpt = gptAt(u);
    // an emptied shell: "cup" = hollow side up (cream inside), "back" = the grey ridged back up; tossed shells keep the cup look
    const shellG = (cx, cy, r, mode = "cup") => `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(r)})"><path d="M-46,8 Q-34,-28 4,-32 Q46,-24 54,4 Q22,22 -32,16Z" fill="${mode === "cup" ? "#A89E88" : "#8A806C"}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      (mode === "cup" ? `<path d="M-30,6 Q-10,-16 24,-12 Q40,-4 34,6 Q6,12 -26,12Z" fill="#E6DCC4" stroke="${INK}" stroke-width="2.5"/><path d="M-18,8 Q4,0 26,2" stroke="#BFB297" stroke-width="3" fill="none"/>` : `<path d="M-30,6 Q-12,-18 8,-22 M-12,10 Q6,-8 30,-12 M8,12 Q22,0 42,-2" stroke="#5C5444" stroke-width="3.5" fill="none" stroke-linecap="round"/>`) + `</g>`;
    const HX = 670, land = [HX, 1138];
    let shell = "";
    if (u < 0.9) shell = shellG(gpt[0], gpt[1], 20);
    else { const q = (u - 0.9) / 0.9, f = cl(q / 0.22), hop = q < 0.22 ? 0 : 38 * Math.abs(Math.sin((q - 0.22) / 0.78 * Math.PI * 2)) * (1 - (q - 0.22) / 0.78); shell = shellG(lerp(gpt[0], land[0], E(f)), lerp(gpt[1], land[1], f * f) - 150 * Math.sin(Math.PI * f) - hop, 20 + 40 * q); }
    // the oyster itself: leaves the hand at u 0.1, one arc (rise, then fall) into the open mouth at u 0.3, gone on arrival
    let oy = "";
    if (u >= 0.1 && u < 0.3) { const q = (u - 0.1) / 0.2, g0 = gptAt(0.1), M = [MH[0] - 45, MH[1] + 80];
      oy = `<g transform="translate(${n(lerp(g0[0], M[0], q))} ${n(lerp(g0[1], M[1], q) - 150 * Math.sin(Math.PI * q))}) rotate(${n(260 * q)})"><ellipse rx="26" ry="15" fill="#B7B09E" stroke="${INK}" stroke-width="4"/><ellipse cx="-4" cy="-4" rx="14" ry="6" fill="#E9E2CC"/></g>`; }
    // the heap of empties: six shells, own drawing (the lib's stack read as a white glove)
    const heap = [[620, 1228, -8, "back"], [672, 1232, 6, "cup"], [724, 1228, 12, "back"], [646, 1190, -14, "cup"], [698, 1192, 10, "back"], [672, 1152, 4, "cup"]].map(([x_, y_, r_, m_]) => shellG(x_, y_, r_, m_)).join("");
    const stack = propPx("propOysterPlate", { n: 0, stack: 0 }, 300, 1262, 437) + heap;
    return barSet(K, u, {
      light: "N", exposure: 1.0, hide: [],
      actors: [
        act(() => stoolAt(MH[0], MH[1] + 2.95 * kM - 1.55 * kM, kM * 0.9) + figAt(MA, mp, MH[0], MH[1], kM, 0, "mikeS24"), 0.4),
        act(() => figAt(UT, upose, UH[0], UH[1], kU, 55, "utS24"), 0.45),
        act(() => stack + glassAt(515, 1235, 108) + (u >= 0.9 ? shell : ""), -0.05),
        act(() => (u < 0.9 ? shell + oy : ""), -0.3),
      ],
    });
  },
});
