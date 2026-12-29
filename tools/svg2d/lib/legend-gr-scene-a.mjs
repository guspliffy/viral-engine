// The Green Ribbon: SHOTS 4, 5, 9, 10, 11 (Job a: black line & drop, holding her own neck, collar red line & reflection, wedding photo, head won't stop tilting).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [4, 5, 9, 10, 11].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { nell } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import * as PR from "./legend-gr-props.mjs";

const { clamp, lerp, sm, r1, line, swell, fill, curve } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;
const L_TV = [1100, 1300];

const pendulum = (dt, freq = 1.5, decay = 2.6) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const seg = (v, a, b) => sm(a, b, v);
const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function camTransform({ s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = {}) {
  const parts = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) parts.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) parts.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) parts.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return parts.join(" ");
}
const wrapCam = (cam, inner) => {
  const tr = camTransform(cam);
  return tr ? `<g transform="${tr}">${inner}</g>` : inner;
};

function jackAll(o, h = {}) {
  const b = jack({ mode: "tv", ...o });
  const H = jackHead({
    x: b.at.headAt[0] + (h.dx ?? 0),
    y: b.at.headAt[1] + (h.dy ?? 0),
    k: o.k,
    mode: o.mode ?? "tv",
    light: -1,
    ...h,
  });
  return { b, H, svg: b.back + b.front + H.back + H.front + b.hands };
}

function setFinish(x, cam, tvFrom, tvA) {
  if (!x.finish) return;
  x.finish.cam = cam;
  x.finish.tv = [];
  x.finish.tvFrame = [];
  x.finish.tvLight = tvFrom ? { from: tvFrom, a: tvA } : null;
}

// Soft glossy wet meniscus along lower eyelids (shots 5 and 11 B)
function wetEyes(eyes, u, k) {
  if (u <= 0.01 || !eyes?.length) return "";
  const sc = k / 640;
  let svg = "";
  for (const pt of eyes) {
    if (!pt) continue;
    const [ex, ey] = pt;
    const w = 52 * sc, dy = 20 * sc;
    const d = `M${r1(ex - w)},${r1(ey + dy * 0.5)}Q${r1(ex)},${r1(ey + dy * 1.45)} ${r1(ex + w)},${r1(ey + dy * 0.45)}`;
    svg += line(d, "#b4ccf0", 7.5 * sc, r3(0.32 * u))
      + line(d, "#eef4ff", 3.2 * sc, r3(0.68 * u))
      + `<ellipse cx="${r1(ex - w * 0.36)}" cy="${r1(ey + dy * 0.92)}" rx="${r1(7.5 * sc)}" ry="${r1(3.4 * sc)}" fill="#f6f9ff" opacity="${r3(0.75 * u)}"/>`
      + `<circle cx="${r1(ex + w * 0.28)}" cy="${r1(ey + dy * 0.88)}" r="${r1(3.2 * sc)}" fill="#ffffff" opacity="${r3(0.68 * u)}"/>`;
  }
  return svg;
}

// ---------------------------------------------------------------- SHOT 4: DROP (neck close-up, black line & drop)
function neckLineAndDrop(s, lAt, dAt, d, breathY) {
  const openU = sm(lAt, lAt + 0.42, s);
  const wU = sm(lAt, lAt + 0.26, s);
  let out = "";

  // Black slit on bare neck skin left of the bow, along lower edge of green band: (170,868) -> (262,915) -> (345,948), opening to 14 px high with #5a141a 3 px lower lip
  if (openU > 0.005) {
    const p0 = [170, 868 + breathY], p1 = [345, 948 + breathY], mid = [262, 915 + breathY];
    const a0 = mix2(mid, p0, wU), a1 = mix2(mid, p1, wU);
    const cFull = [2 * mid[0] - 0.5 * (p0[0] + p1[0]), 2 * mid[1] - 0.5 * (p0[1] + p1[1])];
    const cm = mix2(mid, cFull, wU);
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L; // down-left normal onto bare skin
    const h = 14 * openU; // quadratic control offset = h gives exact h px opening at t=0.5
    const ct = [cm[0] - nx * h, cm[1] - ny * h];
    const cb = [cm[0] + nx * h, cm[1] + ny * h];
    const slit = `M${r1(a0[0])},${r1(a0[1])}Q${r1(ct[0])},${r1(ct[1])} ${r1(a1[0])},${r1(a1[1])}Q${r1(cb[0])},${r1(cb[1])} ${r1(a0[0])},${r1(a0[1])}Z`;
    const lip = `M${r1(a0[0] + nx * 1.5)},${r1(a0[1] + ny * 1.5)}Q${r1(cb[0] + nx * 3.0)},${r1(cb[1] + ny * 3.0)} ${r1(a1[0] + nx * 1.5)},${r1(a1[1] + ny * 1.5)}`;
    out += fill(slit, "#060204", r3(0.99 * openU))
      + line(lip, "#5a141a", 3.2, r3(0.98 * openU));
  }

  // Dark drop (30 wide, 42 high) emerges from middle of slit at (262,915), runs down bare skin to 262,1035 just above collar and stops there; no thin trail line
  if (s > dAt) {
    const swellU = sm(dAt, dAt + 0.22, s);
    const stopS = Math.max(dAt + 0.52, d - 0.20);
    const runLin = clamp((s - (dAt + 0.14)) / Math.max(0.35, stopS - (dAt + 0.14)));
    const runU = 1 - (1 - runLin) ** 2.4;
    const dx = 262;
    const rw = 15 * swellU; // 30 px wide
    const topH = 26 * swellU, botH = 16 * swellU; // 42 px total height; bottom stops at y=1035 cleanly above collar
    const dy = lerp(915 + 18 * swellU, 1019, runU) + breathY;
    const topY = dy - topH;
    const dropD = `M${r1(dx)},${r1(topY)}C${r1(dx + rw * 0.34)},${r1(dy - topH * 0.42)} ${r1(dx + rw)},${r1(dy - botH * 0.12)} ${r1(dx + rw)},${r1(dy + botH * 0.32)}C${r1(dx + rw)},${r1(dy + botH * 0.88)} ${r1(dx + rw * 0.52)},${r1(dy + botH)} ${r1(dx)},${r1(dy + botH)}C${r1(dx - rw * 0.52)},${r1(dy + botH)} ${r1(dx - rw)},${r1(dy + botH * 0.88)} ${r1(dx - rw)},${r1(dy + botH * 0.32)}C${r1(dx - rw)},${r1(dy - botH * 0.12)} ${r1(dx - rw * 0.34)},${r1(dy - topH * 0.42)} ${r1(dx)},${r1(topY)}Z`;
    const shadeD = `M${r1(dx - rw * 0.78)},${r1(dy + botH * 0.22)}Q${r1(dx - rw * 0.08)},${r1(dy + botH * 0.94)} ${r1(dx + rw * 0.62)},${r1(dy + botH * 0.52)}Q${r1(dx)},${r1(dy + botH * 0.64)} ${r1(dx - rw * 0.78)},${r1(dy + botH * 0.22)}Z`;
    const gid = GR.uid("drp");
    out += `<defs><radialGradient id="${gid}" cx="64%" cy="56%" r="65%">`
      + `<stop offset="0%" stop-color="#6e1824"/><stop offset="55%" stop-color="#3a0a10"/><stop offset="100%" stop-color="#190408"/>`
      + `</radialGradient></defs>`
      + `<path d="${dropD}" fill="url(#${gid})" stroke="${GR.E.ink}" stroke-width="2.2" stroke-linejoin="round" opacity="${r3(swellU)}"/>`
      + fill(shadeD, "#160307", r3(0.55 * swellU))
      + `<ellipse cx="${r1(dx + rw * 0.36)}" cy="${r1(dy + botH * 0.22)}" rx="${r1(rw * 0.28)}" ry="${r1(botH * 0.24)}" transform="rotate(-18 ${r1(dx + rw * 0.36)} ${r1(dy + botH * 0.22)})" fill="#e8cfd8" opacity="${r3(0.86 * swellU)}"/>`
      + `<circle cx="${r1(dx + rw * 0.44)}" cy="${r1(dy + botH * 0.06)}" r="${r1(Math.max(1.6, rw * 0.14))}" fill="#ffffff" opacity="${r3(0.95 * swellU)}"/>`;
  }
  return out;
}

function drawShot4(t, x, s, at) {
  const lAt = at("line4");
  const dAt = at("drop4");
  const tvA = tvFlicker(t);
  const R = RM.room("fromChairUp", { t });
  const light = { from: L_TV, a: tvA };

  // k=1650, y=9375 keeps eyes fully off top edge while clearing caption L03 cleanly above her mouth
  const breathY = (q) => -6 * Math.sin(q * 1.85);
  const nellState = (q, withPast = false) => {
    const qH = Math.max(0, q - 0.33);
    const by = breathY(q);
    const o = {
      x: 540 + 2 * Math.sin(q * 1.1),
      y: 9375 + by,
      k: 1650,
      yaw: 0,
      pose: "stand",
      handL: null,
      handR: null,
      head: {
        mode: "on",
        tilt: 3 + 0.55 * Math.sin(qH * 1.35) + 0.45 * sm(lAt + 0.33, x.d, q),
        face: "tender",
        look: [540, 2600],
      },
      light,
      t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));
  const slitDrop = neckLineAndDrop(s, lAt, dAt, x.d, breathY(s));

  // Camera creeps in 4% toward neck & ribbon
  const cam = { s: lerp(1, 1.04, sm(0, x.d, s)), cx: 540, cy: 965, moves: true };
  setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.8);

  // Layer: room -> Nell -> slit & drop directly on bare skin below ribbon -> hands -> room light
  const scene = R.back + n.back + n.front + n.head + slitDrop + n.hands + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 5: HOLDNECK (smile dies, hands clasp ribbon, eyes get wet)
function drawShot5(t, x, s, at) {
  const smAt = at("smileout5");
  const tvA = tvFlicker(t);
  const R = RM.room("fromChairUp", { t });
  const light = { from: L_TV, a: tvA };

  const hStart = smAt + 0.16;
  const hEnd = hStart + 0.94;
  const wetU = sm(smAt + 0.55, x.d - 0.2, s);

  // Exact clasp landing points at k=640, x=540, y=4260 (matched to pose:"clasp")
  const CLASP_L = [626.4, 1078.6];
  const CLASP_R = [453.6, 1078.6];

  const breathLift = (q) => {
    const base = 0.5 - 0.5 * Math.cos(q * 2.15);
    const gasp = sm(hStart, hStart + 0.34, q) * (1 - 0.5 * sm(hStart + 0.55, x.d, q));
    return 11 * base + 12 * gasp;
  };

  const nellState = (q, withPast = false) => {
    const lift = breathLift(q);
    const mouthU = sm(smAt, smAt + 0.32, q);
    const eyesU = sm(smAt + 0.25, smAt + 0.62, q);
    const lin = clamp((q - hStart) / (hEnd - hStart));
    const hU = lerp(lin, sm(0, 1, lin), 0.35);
    const qH = Math.max(0, q - 0.33);
    const headSettle = sm(hStart + 0.33, hEnd + 0.38, q);
    const sw = pendulum(q - (hEnd + 0.14), 1.35, 2.7);

    // Fists rise close to the body from skirt straight to bow, passing through (470,1350) & (610,1350) at halfway; elbows stay inside shoulders
    let handL, handR;
    if (hU >= 0.995) {
      handL = { pose: "clasp" };
      handR = { pose: "clasp" };
    } else {
      const preLift = 18 * sm(0, hStart, q);
      const y0 = 1656 - preLift - lift;
      const y1 = CLASP_L[1] - lift;
      const cy = 2 * 1350 - 0.5 * (y0 + y1);
      const yCur = (1 - hU) * (1 - hU) * y0 + 2 * (1 - hU) * hU * cy + hU * hU * y1;
      const xL = lerp(593.6, CLASP_L[0], hU);
      const xR = lerp(486.4, CLASP_R[0], hU);
      handL = { at: [xL, yCur], pose: "clasp" };
      handR = { at: [xR, yCur], pose: "clasp" };
    }

    const o = {
      x: 540 + 2 * Math.sin(q * 1.2),
      y: 4260 - lift,
      k: 640,
      yaw: 0,
      pose: "stand",
      lean: 1.4 * hU + 0.5 * Math.sin(q * 2.1),
      handL,
      handR,
      head: {
        mode: "on",
        yaw: 1.4 * Math.sin(qH * 1.4),
        tilt: -2.0 * headSettle + 1.4 * sw,
        face: { from: "tender", to: "plead", mouth: mouthU, eyes: eyesU },
        look: [540, 1500],
        talk: x.talk("L04", x.t0 + q),
      },
      light,
      t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));

  const cam = { s: lerp(1, 1.05, sm(0, x.d, s)), cx: 540, cy: 840, moves: true };
  setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.85);

  const scene = R.back + n.back + n.front + n.head + wetEyes(n.eyes, wetU, 640) + n.hands + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 9: GLASS9 (A & B: collar red line, Nell in glass, snap shut)
function collarPullAndRedLine(at, k, pullVal, swLift = 0, swVis = 0) {
  const kn = at.knot;
  if (!kn) return "";
  const sc = k / 380;
  const p = clamp(pullVal, -0.06, 1.05);
  const pPos = Math.max(0, p);
  const pullX = -26 * pPos * sc * 0.72;
  const pullY = 26 * pPos * sc;

  const kx = kn[0], ky = kn[1];
  let svg = "";

  // 1. Bare neck skin exposed on the pulled screen-left collar side (covers unpulled left collar wing above/left of knot)
  if (pPos > 0.02) {
    const skinWedge = curve([
      [kx - 66 * sc, ky - 90 * sc],
      [kx - 10 * sc, ky - 86 * sc],
      [kx - 12 * sc, ky - 24 * sc + pullY * 0.42],
      [kx - 42 * sc + pullX * 0.65, ky - 14 * sc + pullY * 0.95],
      [kx - 74 * sc + pullX * 0.45, ky - 42 * sc + pullY * 0.65],
    ], true);
    const gId = GR.uid("ns9");
    svg += `<defs><linearGradient id="${gId}" x1="${r1(kx - 72 * sc)}" y1="${r1(ky - 85 * sc)}" x2="${r1(kx - 12 * sc)}" y2="${r1(ky - 10 * sc + pullY)}" gradientUnits="userSpaceOnUse">`
      + `<stop offset="0%" stop-color="#926054"/><stop offset="48%" stop-color="#c78e7b"/><stop offset="100%" stop-color="#a87364"/>`
      + `</linearGradient></defs>`
      + fill(skinWedge, `url(#${gId})`)
      + line(`M${r1(kx - 58 * sc)},${r1(ky - 82 * sc)}Q${r1(kx - 56 * sc)},${r1(ky - 54 * sc)} ${r1(kx - 46 * sc)},${r1(ky - 28 * sc)}`, "#8d5b4f", 2.2 * sc, r3(0.45 * pPos));
  }

  // 1b. Swallow (Adam's apple lift & throat tension clearly visible on bare throat below beard in first second)
  if (swVis > 0.01) {
    const ay = ky - 72 * sc - 12 * sc * swLift;
    const ax = kx - 4 * sc;
    const swSh = `M${r1(ax - 17 * sc)},${r1(ay)}Q${r1(ax)},${r1(ay + 10 * sc)} ${r1(ax + 16 * sc)},${r1(ay - 1 * sc)}`;
    const swHi = `M${r1(ax - 12 * sc)},${r1(ay - 5 * sc)}Q${r1(ax)},${r1(ay - 10 * sc)} ${r1(ax + 11 * sc)},${r1(ay - 5 * sc)}`;
    const tenL = `M${r1(kx - 34 * sc)},${r1(ky - 96 * sc)}Q${r1(kx - 28 * sc)},${r1(ky - 72 * sc)} ${r1(kx - 20 * sc)},${r1(ky - 48 * sc)}`;
    const tenR = `M${r1(kx + 22 * sc)},${r1(ky - 96 * sc)}Q${r1(kx + 18 * sc)},${r1(ky - 74 * sc)} ${r1(kx + 14 * sc)},${r1(ky - 52 * sc)}`;
    svg += line(swSh, "#6b423a", 4.6 * sc, r3(0.72 * swVis))
      + line(swHi, "#e4c3b4", 2.8 * sc, r3(0.62 * swVis))
      + line(tenL, "#7d5248", 2.5 * sc, r3(0.42 * swVis * (0.4 + 0.6 * swLift)))
      + line(tenR, "#7d5248", 2.2 * sc, r3(0.38 * swVis * (0.4 + 0.6 * swLift)));
  }

  // 2. Dark red line (#8c1f2a, 5 px) across bare throat ABOVE collar & tie knot, cut off strictly at bare skin before right collar wing
  const lineA = clamp(0.5 + 0.5 * sm(0.05, 0.32, pPos));
  const ly = ky - 64 * sc + 2 * pPos * sc;
  const lx0 = kx - 56 * sc;
  const lx1 = kx + 33 * sc;
  const lMidY = ly + 9 * sc;
  const redPath = `M${r1(lx0)},${r1(ly)}Q${r1(kx - 10 * sc)},${r1(lMidY)} ${r1(lx1)},${r1(ly - 4 * sc)}`;
  svg += `<path d="${redPath}" fill="none" stroke="#520e17" stroke-width="${r1(6.2 * sc)}" stroke-linecap="butt" opacity="${r3(0.36 * lineA)}"/>`
    + `<path d="${redPath}" fill="none" stroke="#8c1f2a" stroke-width="${r1(5.0 * sc)}" stroke-linecap="butt" opacity="${r3(0.96 * lineA)}"/>`
    + `<path d="${redPath}" fill="none" stroke="#b43440" stroke-width="${r1(1.5 * sc)}" stroke-linecap="butt" opacity="${r3(0.35 * lineA)}"/>`;

  // 3. Pulled left collar wing folded 26 px down & out beneath his fingertips
  if (Math.abs(p) > 0.015) {
    const shPoly = curve([
      [kx - 66 * sc + pullX * 0.25, ky - 56 * sc + pullY * 0.45],
      [kx - 14 * sc, ky - 24 * sc + pullY * 0.35],
      [kx - 22 * sc + pullX * 0.35, ky + 12 * sc + pullY * 1.05],
      [kx - 76 * sc + pullX * 0.95, ky - 10 * sc + pullY * 1.15],
    ], true);
    const wingPoly = curve([
      [kx - 66 * sc, ky - 74 * sc + pullY * 0.16],
      [kx - 15 * sc, ky - 28 * sc + pullY * 0.28],
      [kx - 22 * sc + pullX * 0.3, ky + 4 * sc + pullY * 0.98],
      [kx - 74 * sc + pullX * 0.95, ky - 18 * sc + pullY * 1.08],
    ], true);
    const innerFold = `M${r1(kx - 62 * sc + pullX * 0.3)},${r1(ky - 54 * sc + pullY * 0.48)}Q${r1(kx - 42 * sc + pullX * 0.35)},${r1(ky - 24 * sc + pullY * 0.72)} ${r1(kx - 18 * sc)},${r1(ky - 14 * sc + pullY * 0.62)}`;
    svg += fill(shPoly, "#4e3e4c", r3(0.45 * pPos))
      + `<path d="${wingPoly}" fill="#b49f9c" stroke="${GR.E.ink}" stroke-width="${r1(2.8 * sc)}" stroke-linejoin="round"/>`
      + line(innerFold, "#6c5b6a", 3.2 * sc, r3(0.72 * pPos));
  }
  return svg;
}

// Dark strip of reflected floor & contact shadow under Nell's bare feet in Shot 9 B so she never floats
function mirrorFloorUnderNell(x, y) {
  const gid = GR.uid("mf9");
  return `<defs><linearGradient id="${gid}" x1="0" y1="${r1(y - 16)}" x2="0" y2="${r1(y + 240)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0%" stop-color="#1b0d16"/><stop offset="22%" stop-color="#11080d"/><stop offset="100%" stop-color="#070408"/>`
    + `</linearGradient></defs>`
    + `<rect x="182" y="${r1(y - 14)}" width="318" height="320" fill="url(#${gid})"/>`
    + line(`M182,${r1(y - 14)}L500,${r1(y - 14)}`, "#351a28", 3.5, 0.78)
    + line(`M182,${r1(y - 8)}L500,${r1(y - 8)}`, "#090408", 2.5, 0.85)
    + `<ellipse cx="${r1(x)}" cy="${r1(y + 4)}" rx="56" ry="12" fill="#050206" opacity="0.88"/>`
    + `<ellipse cx="${r1(x)}" cy="${r1(y + 3)}" rx="32" ry="6" fill="#020104" opacity="0.94"/>`;
}

// Darken wall & surround outside the mirror glass arch in Shot 9 B
function mirrorWallDarken(alpha) {
  if (alpha <= 0.01) return "";
  const mid = GR.uid("md9"), fid = GR.uid("mf9b");
  const glassArch = "M186,1698V635C186,335 344,195 540,195C736,195 894,335 894,635V1698Z";
  return `<defs>`
    + `<filter id="${fid}" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="24"/></filter>`
    + `<mask id="${mid}"><rect x="-320" y="-320" width="1720" height="2560" fill="#fff"/>`
    + `<path d="${glassArch}" fill="#000" filter="url(#${fid})"/></mask></defs>`
    + `<rect x="-320" y="-320" width="1720" height="2560" fill="#08040a" opacity="${r3(alpha)}" mask="url(#${mid})"/>`;
}

function drawShot9(t, x) {
  const isB = x.framing === "B";
  const sF = t - x.f0;
  const dF = x.f1 - x.f0;
  const cAt = x.mark("collar9");
  const sAt = x.mark("snap9");
  const bAt = isB ? x.f0 : x.f1; // exact A/B border timestamp
  const l09End = x.voEnd("L09") ?? (bAt + 0.14);
  const tvA = tvFlicker(t);

  // Unified continuous collar pull & snap across A and B (zero jump at border; snaps shut over 4 pictures)
  const snapDur = 4 / 30;
  const pullAt = (tt) => {
    const up = lerp(0.12, 1, sm(cAt - 0.05, cAt + 0.28, tt));
    const trem = 0.018 * Math.sin(tt * 23) * sm(cAt + 0.3, sAt - 0.1, tt);
    if (tt < sAt) return up + trem;
    const dt = tt - sAt;
    const back = 1 - sm(0, snapDur, dt); // snaps shut in 4 pictures
    const bounce = dt < snapDur ? 0 : -0.07 * Math.exp(-(dt - snapDur) * 20) * Math.sin((dt - snapDur) * 44);
    return back + bounce;
  };
  const pull = pullAt(t);
  const handDrop = sm(sAt, sAt + 0.25, t);
  const s0 = t - x.t0;
  const breath = 0.5 + 0.5 * Math.sin(s0 * 2.9);

  // First second: two small feeling moves along the knot edge + one swallow
  const bell = (a, b, u) => { const p = clamp((u - a) / (b - a)); return Math.sin(p * Math.PI) ** 1.4; };
  const feel1 = bell(0.06, 0.46, s0);
  const feel2 = bell(0.50, 0.96, s0);
  const swLift = sm(0.24, 0.48, s0) * (1 - sm(0.56, 0.82, s0));
  const swVis = sm(0.20, 0.34, s0) * (1 - sm(0.68, 0.86, s0));

  // Unified head & eyes: continuous across A/B border; in B eyes flick left first, head turns ~0.30s later
  const headDropU = sm(cAt + 0.28, cAt + 0.62, t);
  const eyeSpotU = sm(l09End + 0.04, l09End + 0.22, t);
  const headTurnU = sm(l09End + 0.32, l09End + 0.78, t);

  const jYaw = lerp(-1, -4, headDropU) + lerp(0, -16, headTurnU);
  const jPitch = lerp(2, 8, headDropU) * (1 - headTurnU) - 4.5 * swLift;
  const jRoll = -2.2 * headTurnU + 0.6 * Math.sin(s0 * 2.9 - 0.9);
  const jLook = [lerp(0, -0.62, eyeSpotU), lerp(0.18, 0.62, sm(cAt + 0.05, cAt + 0.3, t)) * (1 - eyeSpotU)];
  const jTalk = x.talk("L09", t);

  if (!isB) {
    // Framing A
    const hx = 522 - 10 * Math.max(0, pull) + 20 * feel1 - 19 * feel2;
    const hy = 960 + 18 * Math.max(0, pull) + 13 * feel1 - 14 * feel2 - 3 * breath - 3.0 * swLift;
    const j = jackAll(
      { x: 565, y: 1590 - 4 * breath - 2.5 * swLift, k: 330, pose: "stand", yaw: 0, breath, handR: { at: [hx, hy], pose: "collar" }, handL: null, t },
      { expr: "frightened", yaw: jYaw, pitch: jPitch, roll: jRoll, look: jLook, talk: jTalk }
    );
    const colSvg = collarPullAndRedLine(j.b.at, 330, pull, swLift, swVis);
    const refl = j.b.back + j.b.front + j.H.back + j.H.front + colSvg + j.b.hands;
    const R = RM.room("mirrorNear", { t, reflection: refl });
    const cam = { s: lerp(1, 1.05, sm(0, dF, sF)), cx: 550, cy: 880, moves: true };
    setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.78);
    return wrapCam(cam, R.back + R.light);
  }

  // Framing B: Nell stands dead still in the glass from frame 0, grounded on dark floor strip; wall around mirror goes almost dark
  const nellStateB = (tt, withPast = false) => {
    const o = {
      x: 338, y: 1500, k: 150, yaw: 8, pose: "stand",
      handL: null, handR: null,
      head: { mode: "on", tilt: 8, face: "dead", look: [620, 960] },
      light: { from: L_TV, a: 0.35 * tvA },
      t: tt,
    };
    if (withPast) o.past = (dt) => nellStateB(Math.max(x.t0, tt - dt), false);
    return o;
  };
  const n = nell(nellStateB(t, true));
  const floorAndNell = mirrorFloorUnderNell(338, 1500) + `<g opacity="0.620">${n.svg}</g>`;

  const hx = 566 - 8 * Math.max(0, pull) - 16 * handDrop;
  const hy = 985 + 14 * Math.max(0, pull) + 42 * handDrop - 4 * breath;
  const j = jackAll(
    { x: 620, y: 1700 - 5 * breath, k: 380, pose: "stand", yaw: 0, breath, handR: { at: [hx, hy], pose: "collar" }, handL: null, t },
    { expr: "frightened", yaw: jYaw, pitch: jPitch, roll: jRoll, look: jLook, talk: jTalk }
  );
  const colSvg = collarPullAndRedLine(j.b.at, 380, pull, 0, 0);
  const refl = floorAndNell + j.b.back + j.b.front + j.H.back + j.H.front + colSvg + j.b.hands;
  const R = RM.room("mirrorNear", { t, reflection: refl });

  const wallDark = mirrorWallDarken(lerp(0.68, 0.80, sm(0, dF, sF)));
  const zB = lerp(1.18, 1.24, sm(0, dF, sF));
  const cam = { s: zB, cx: 560, cy: 900, tx: -20, ty: 60, moves: true, s0: 1.18, fx0: 560, fy0: 900 };
  setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.45);
  return wrapCam(cam, R.back + wallDark + R.light);
}

// ---------------------------------------------------------------- SHOT 10: PHOTO (A: 940px frame + both hands; B: glides 5% nearer to bare neck, thumb slides down ribbon & stops dead at stop10)
function frameHandsBack(px, py, rot, w) {
  const hw = w * 0.5;
  const c = "#a9705c", cS = "#6e463c", ink = GR.E.ink;
  const fL = `<path d="M${r1(-hw + 18)},65C${r1(-hw - 42)},75 ${r1(-hw - 58)},190 ${r1(-hw - 35)},290L${r1(-hw + 22)},275Z" fill="${c}" stroke="${ink}" stroke-width="5"/>`;
  // Four distinct curled fingertips gripping behind the frame's right edge
  const tipR = (fy, ext, h) => {
    const x0 = hw - 14, x1 = hw + ext;
    const d = `M${r1(x0)},${r1(fy - h)}C${r1(x0 + ext * 0.65)},${r1(fy - h * 1.05)} ${r1(x1)},${r1(fy - h * 0.65)} ${r1(x1)},${r1(fy)}C${r1(x1)},${r1(fy + h * 0.68)} ${r1(x0 + ext * 0.65)},${r1(fy + h * 1.02)} ${r1(x0)},${r1(fy + h)}Z`;
    const sh = `M${r1(x0 + 6)},${r1(fy + h * 0.2)}Q${r1(x0 + ext * 0.58)},${r1(fy + h * 0.85)} ${r1(x1 - 4)},${r1(fy + h * 0.2)}Q${r1(x0 + ext * 0.55)},${r1(fy + h * 0.45)} ${r1(x0 + 6)},${r1(fy + h * 0.2)}Z`;
    return `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>` + fill(sh, cS, 0.550);
  };
  const fR = tipR(46, 46, 22) + tipR(93, 52, 23) + tipR(140, 47, 22) + tipR(184, 38, 19);
  return `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(rot)})">${fL}${fR}</g>`;
}

function frameHandsFront(px, py, rot, w, thumbTip) {
  const hw = w * 0.5;
  const ink = GR.E.ink;
  // Skin tones matched to Jack's hands elsewhere under TV light (muted tan, not pinker)
  const skinF = "#a98275", skinS = "#7c5a50", skinL = "#c4a092";
  const shF = "#bfa79d", shM = "#8a706b", shS = "#5f4b4e";
  const gL = GR.uid("hl10"), gR = GR.uid("hr10"), gP = GR.uid("hp10");

  // Left hand (viewer's left, gripping left rail with four distinct fingers + thumb + GOLD WEDDING RING)
  const lx = -hw + 18, ly = 165;
  const leftCuff = curve([[lx - 210, ly + 220], [lx - 44, ly + 182], [lx - 62, ly + 430], [lx - 240, ly + 420]], true);
  const leftPalm = curve([
    [lx - 135, ly + 235], [lx - 84, ly + 45], [lx - 52, ly - 52], [lx + 14, ly - 58],
    [lx + 34, ly - 24], [lx + 26, ly + 150], [lx - 42, ly + 255],
  ], true);
  const fPad = (fy, fw, fh) => `<path d="${curve([[lx - 6, fy - fh], [lx + fw, fy - fh * 0.85], [lx + fw + 10, fy], [lx + fw - 2, fy + fh * 0.9], [lx - 8, fy + fh]], true)}" fill="url(#${gL})" stroke="${ink}" stroke-width="4.4" stroke-linejoin="round"/>`;
  const leftFingers = fPad(ly - 22, 34, 20) + fPad(ly + 18, 38, 21) + fPad(ly + 60, 36, 20) + fPad(ly + 100, 30, 18);
  const leftThumb = curve([
    [lx - 28, ly - 52], [lx + 24, ly - 108], [lx + 68, ly - 98], [lx + 72, ly - 56], [lx + 24, ly - 24],
  ], true);
  const ringBand = `<path d="M${r1(lx + 4)},${r1(ly + 45)}Q${r1(lx + 20)},${r1(ly + 57)} ${r1(lx + 34)},${r1(ly + 44)}L${r1(lx + 34)},${r1(ly + 64)}Q${r1(lx + 20)},${r1(ly + 76)} ${r1(lx + 2)},${r1(ly + 64)}Z" fill="#d8a446" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>`
    + line(`M${r1(lx + 8)},${r1(ly + 52)}Q${r1(lx + 20)},${r1(ly + 60)} ${r1(lx + 31)},${r1(ly + 50)}`, "#fae094", 3.2, 0.920);
  const leftThumbNail = `<path d="M${r1(lx + 36)},${r1(ly - 96)}Q${r1(lx + 62)},${r1(ly - 92)} ${r1(lx + 64)},${r1(ly - 68)}Q${r1(lx + 46)},${r1(ly - 64)} ${r1(lx + 34)},${r1(ly - 78)}Z" fill="#c8aba0" stroke="${ink}" stroke-width="2.1"/>`;

  const leftHand = `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(rot)})">`
    + `<path d="${leftCuff}" fill="${shF}" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>`
    + line(`M${r1(lx - 175)},${r1(ly + 250)}L${r1(lx - 65)},${r1(ly + 225)}`, shS, 6, 0.750)
    + `<path d="${leftPalm}" fill="url(#${gL})" stroke="${ink}" stroke-width="5.0" stroke-linejoin="round"/>`
    + leftFingers + ringBand
    + `<path d="${leftThumb}" fill="url(#${gL})" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>`
    + leftThumbNail
    + `</g>`;

  // Right hand: thumb, ball of the thumb (thenar eminence) and wrist as ONE outline running continuously into sleeve cuff at bottom-right picture edge
  // No crossing line at any joint, no thumb wrinkles, no blue line under thumb
  const wristAnchor = [1042, Math.max(thumbTip[1] + 245, 1605)];
  const wDx = wristAnchor[0] - thumbTip[0], wDy = wristAnchor[1] - thumbTip[1];
  const wDist = Math.hypot(wDx, wDy) || 340;
  // Natural thumb length (~142 px) from thumb knuckle base to tip, angling gently up-left from wrist
  const thLen = Math.min(148, wDist * 0.40);
  const kBase = [thumbTip[0] + (wDx / wDist) * thLen, thumbTip[1] + (wDy / wDist) * thLen * 0.72];
  const dx = thumbTip[0] - kBase[0], dy = thumbTip[1] - kBase[1];
  const dist = Math.hypot(dx, dy) || 140;
  const ang = Math.atan2(dy, dx);
  const ux = Math.cos(ang), uy = Math.sin(ang);
  let upx = uy, upy = -ux;
  if (upy > 0) { upx = -upx; upy = -upy; }
  const pt = (along, up) => [kBase[0] + ux * along + upx * up, kBase[1] + uy * along + upy * up];
  const tW = 34;

  // Soft cast shadow on the photo glass beneath thumb & thenar pad
  const shPoly = curve([
    [wristAnchor[0] - 52, wristAnchor[1] + 24],
    [pt(dist * 0.36, -tW * 1.18)[0] + 10, pt(dist * 0.36, -tW * 1.18)[1] + 18],
    [pt(dist + 16, -4)[0] + 10, pt(dist + 16, -4)[1] + 16],
    [pt(dist * 0.55, tW * 0.85)[0] + 10, pt(dist * 0.55, tW * 0.85)[1] + 16],
  ], true);

  // Single unified contour: upper wrist -> outer edge of hand -> upper thumb -> thumb tip -> lower thumb -> gently curved ball of thumb -> tapered wrist
  const cuffTop = [wristAnchor[0] + 58, wristAnchor[1] - 66];
  const cuffBot = [wristAnchor[0] - 68, wristAnchor[1] + 72];
  const thenarMid = [lerp(kBase[0], cuffBot[0], 0.36) - 34, lerp(kBase[1], cuffBot[1], 0.36) + 52];
  const thenarLow = [lerp(kBase[0], cuffBot[0], 0.72) - 22, lerp(kBase[1], cuffBot[1], 0.72) + 32];
  const handPoly = curve([
    [cuffTop[0] + 95, cuffTop[1] + 85],
    cuffTop,
    [lerp(kBase[0], cuffTop[0], 0.60) + 20, lerp(kBase[1], cuffTop[1], 0.60) - 44],
    pt(-dist * 0.24, tW * 1.52), // knuckle
    pt(dist * 0.16, tW * 0.92),
    pt(dist * 0.62, tW * 1.02),
    pt(dist + 6, tW * 0.72),
    pt(dist + 20, tW * 0.02),
    pt(dist + 4, -tW * 0.70),
    pt(dist * 0.58, -tW * 0.98),
    pt(dist * 0.14, -tW * 0.90),
    pt(-dist * 0.26, -tW * 1.75), // ball of the thumb
    pt(-dist * 0.78, -tW * 2.35),
    [cuffBot[0] - 6, cuffBot[1] - 34],
    cuffBot,
    [cuffBot[0] + 125, cuffBot[1] + 160],
  ], true);
  const creases = line(curve([pt(dist * 0.42, tW * 0.72), pt(dist * 0.38, tW * 0.18), pt(dist * 0.42, -tW * 0.30)], false), skinS, 3.2, 0.800)
    + line(curve([pt(dist * 0.32, tW * 0.62), pt(dist * 0.29, tW * 0.20), pt(dist * 0.32, -tW * 0.16)], false), skinS, 2.6, 0.600)
    + line(curve([pt(-dist * 0.02, -tW * 0.72), pt(-dist * 0.26, -tW * 0.62), pt(-dist * 0.62, -tW * 0.95)], false), skinS, 3.6, 0.700);

  // Soft interior shading along lower edge of ball of thumb (no crossing line)
  const lowerShade = curve([
    cuffBot,
    pt(-dist * 0.78, -tW * 2.20),
    pt(-dist * 0.26, -tW * 1.62),
    pt(dist * 0.14, -tW * 0.80),
    pt(dist * 0.62, -tW * 0.86),
    pt(dist * 0.30, -tW * 0.42),
    pt(-dist * 0.24, -tW * 0.95),
    pt(-dist * 0.70, -tW * 1.45),
    [cuffBot[0] + 45, cuffBot[1] - 28],
  ], true);

  const nailPoly = curve([
    pt(dist - 30, tW * 0.66), pt(dist - 4, tW * 0.66), pt(dist + 13, tW * 0.22), pt(dist + 4, -tW * 0.22), pt(dist - 28, -tW * 0.20), pt(dist - 38, tW * 0.22),
  ], true);
  const lunula = curve([pt(dist - 27, tW * 0.52), pt(dist - 21, tW * 0.22), pt(dist - 26, -tW * 0.08)], false);

  // Sleeve cuff anchored right at the bottom-right picture edge (x=1080, y=1920)
  const cuffPoly = curve([
    [cuffTop[0] - 8, cuffTop[1] - 12],
    [cuffTop[0] + 220, cuffTop[1] + 115],
    [cuffBot[0] + 270, cuffBot[1] + 320],
    [cuffBot[0] - 14, cuffBot[1] + 16],
  ], true);
  const cuffHem = `M${r1(cuffTop[0] + 24)},${r1(cuffTop[1] + 18)}Q${r1(wristAnchor[0] + 24)},${r1(wristAnchor[1] + 22)} ${r1(cuffBot[0] + 22)},${r1(cuffBot[1] + 30)}`;

  const defs = `<defs>`
    + `<linearGradient id="${gL}" x1="-100" y1="0" x2="100" y2="180" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${skinL}"/><stop offset="55%" stop-color="${skinF}"/><stop offset="100%" stop-color="${skinS}"/></linearGradient>`
    + `<linearGradient id="${gR}" x1="${r1(wristAnchor[0] - 30)}" y1="${r1(wristAnchor[1] + 40)}" x2="${r1(thumbTip[0])}" y2="${r1(thumbTip[1] - 20)}" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${skinS}"/><stop offset="52%" stop-color="${skinF}"/><stop offset="100%" stop-color="${skinL}"/></linearGradient>`
    + `<linearGradient id="${gP}" x1="${r1(cuffTop[0])}" y1="${r1(cuffTop[1])}" x2="${r1(cuffBot[0] + 160)}" y2="${r1(cuffBot[1] + 180)}" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${shF}"/><stop offset="58%" stop-color="${shM}"/><stop offset="100%" stop-color="${shS}"/></linearGradient>`
    + `</defs>`;

  const rightHand = fill(shPoly, "#12080e", 0.360)
    + `<path d="${handPoly}" fill="url(#${gR})" stroke="${ink}" stroke-width="4.8" stroke-linejoin="round"/>`
    + fill(lowerShade, skinS, 0.420)
    + creases
    + `<path d="${nailPoly}" fill="#c8aba0" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`
    + line(lunula, "#dec6bc", 2.0, 0.650)
    + `<path d="${cuffPoly}" fill="url(#${gP})" stroke="${ink}" stroke-width="5.2" stroke-linejoin="round"/>`
    + line(cuffHem, shS, 4.5, 0.550);

  return defs + leftHand + rightHand;
}

function drawShot10(t, x) {
  const isB = x.framing === "B";
  const sF = t - x.f0;
  const dF = x.f1 - x.f0;
  const thAt = x.mark("thumb10");
  const stAt = x.mark("stop10");
  const tvA = tvFlicker(t);

  // Continuous dust wipe across A and into B, finishing at stop10
  const wipe = t < thAt
    ? lerp(0.54, 0.58, sm(x.t0, thAt, t))
    : lerp(0.58, 1.0, sm(thAt, stAt, t));

  // Handheld frame sway stops dead at stop10
  const still = sm(stAt - 0.10, stAt, t);
  const px = 540 + (1 - still) * 3.5 * Math.sin(t * 1.2);
  const py = 1075 + (1 - still) * 4.5 * Math.cos(t * 1.5);
  const rot = -1.2 + (1 - still) * 0.45 * Math.sin(t * 1.35);

  const P = PR.photo({ x: px, y: py, w: 940, wipe, rot });

  // Thumb NEVER covers her bare neck (~706,1004), her face, or Jack's face:
  // In A: wipes gently below her bare neck toward top of bouquet bow;
  // In B: slides slowly down the long green ribbon end and stops dead at stop10.
  const bStart = isB ? x.f0 : x.f1;
  const ribStart = [P.at.bow[0] + 16, P.at.bow[1] + 8];
  const ribStop = [P.at.bow[0] + 14, P.at.bow[1] + 96];
  let thumbTip;
  if (t < bStart) {
    const uPre = sm(x.t0, thAt, t);
    const uA = sm(thAt, bStart, t);
    const pStart = [lerp(846, 826, uPre), lerp(1196, 1212, uPre)];
    const ctrlA = [780, 1295];
    thumbTip = [
      (1 - uA) * (1 - uA) * pStart[0] + 2 * (1 - uA) * uA * ctrlA[0] + uA * uA * ribStart[0],
      (1 - uA) * (1 - uA) * pStart[1] + 2 * (1 - uA) * uA * ctrlA[1] + uA * uA * ribStart[1],
    ];
  } else {
    const uLin = clamp((t - bStart) / Math.max(0.05, stAt - bStart));
    const uRib = lerp(uLin, sm(0, 1, uLin), 0.35);
    thumbTip = mix2(ribStart, ribStop, uRib);
  }

  // Dark interior behind the handheld frame
  const R = RM.room("mirrorNear", { t });
  const bg = R.back + `<rect x="-320" y="-320" width="1720" height="2560" fill="#0c060c" opacity="0.720"/>`;

  const photoScene = bg + frameHandsBack(px, py, rot, 940) + P.svg + frameHandsFront(px, py, rot, 940, thumbTip) + R.light;

  if (!isB) {
    const cam = { s: lerp(1, 1.05, sm(0, dF, sF)), cx: 650, cy: 1080, moves: true };
    setFinish(x, cam, L_TV, tvA * 0.55);
    return wrapCam(cam, photoScene);
  }

  // Framing B: picture glides 5.5% nearer toward her bare neck (~706,1004) across 27.4..28.9, eyes well below caption zone (170..330), thumb stopped dead on long ribbon end at stop10
  const uCam = clamp(sF / Math.max(0.1, dF));
  const zB = lerp(2.06, 2.22, uCam);
  const fx = lerp(P.at.bow[0] + 12, P.at.bow[0] + 30, uCam);
  const fy = lerp(P.at.bow[1] - 175, P.at.bow[1] - 208, uCam);
  const cam = { s: zB, cx: fx, cy: fy, tx: 540 - fx, ty: 1195 - fy, moves: true, s0: 2.06, fx0: P.at.bow[0] + 12, fy0: P.at.bow[1] - 175 };
  setFinish(x, cam, L_TV, tvA * 0.48);
  return wrapCam(cam, photoScene);
}

// ---------------------------------------------------------------- SHOT 11: SHAKE (A: 0,-9,+9,-20..-30; B: -30..-38 catch cheek, sink 3 deg, tear over nose, Jack backs away 60 px)
function jackDarkForeground(dx, dy) {
  // Flat #120c14 blurred-by-darkness shape of Jack's back-of-head hair & left shoulder at left edge
  const headHair = curve([
    [-160, 680], [42, 678], [132, 725], [186, 822], [202, 945], [176, 1058],
    [142, 1152], [116, 1240], [82, 1295], [-160, 1300],
  ], true);
  const tuft1 = curve([[122, 745], [206, 778], [175, 845]], true);
  const tuft2 = curve([[166, 878], [220, 922], [174, 998]], true);
  const shoulder = curve([
    [-180, 1272], [95, 1278], [192, 1335], [258, 1452], [282, 1640], [286, 1980], [-180, 1980],
  ], true);
  const rimEdge = curve([[112, 718], [178, 808], [198, 932], [166, 1068], [122, 1225], [192, 1335], [258, 1458], [282, 1660]], false);
  return `<g transform="translate(${r1(dx)} ${r1(dy)})">`
    + fill(shoulder, "#120c14") + fill(headHair, "#120c14") + fill(tuft1, "#120c14") + fill(tuft2, "#120c14")
    + line(rimEdge, "#2a2236", 3.5, 0.42)
    + `</g>`;
}

function drawShot11(t, x) {
  const isB = x.framing === "B";
  const sF = t - x.f0;
  const dF = x.f1 - x.f0;
  const q = t - x.t0; // shot-wide time for seamless A->B continuity
  const shQ = x.mark("shake11") - x.t0;
  const bQ = (isB ? x.f0 : x.f1) - x.t0;
  const caQ = x.mark("catch11") - x.t0;
  const tvA = tvFlicker(t);
  const R = RM.room("fromChairUp", { t });
  const light = { from: L_TV, a: tvA };

  // Unified head tilt across A and B: 0 -> -9 -> +9 -> -20 -> -30 (at A/B cut) -> -38 (at catch11) -> -41 (sinks 3 deg into hand, then still)
  const tiltAt = (u) => {
    const k1 = shQ + 0.28;
    const k2 = shQ + 0.58;
    const k3 = shQ + 1.06;
    if (u <= shQ) return 0;
    if (u < k1) return lerp(0, -9, sm(shQ, k1, u));
    if (u < k2) return lerp(-9, 9, sm(k1, k2, u));
    if (u < k3) return lerp(9, -20, sm(k2, k3, u));
    if (u < bQ) return lerp(-20, -30, clamp((u - k3) / Math.max(0.1, bQ - k3)));
    if (u < caQ) return lerp(-30, -38, clamp((u - bQ) / Math.max(0.08, caQ - bQ)));
    return -38 - 3 * sm(caQ, caQ + 0.36, u) - 0.6 * pendulum(u - caQ, 1.8, 5.5);
  };
  const yawAt = (u) => {
    const k1 = shQ + 0.28, k2 = shQ + 0.58, k3 = shQ + 1.06;
    if (u <= shQ) return -2;
    if (u < k1) return lerp(-2, -10, sm(shQ, k1, u));
    if (u < k2) return lerp(-10, 8, sm(k1, k2, u));
    if (u < k3) return lerp(8, -4, sm(k2, k3, u));
    return -4;
  };
  const bodySwayAt = (u) => {
    // Body anticipates the shake 0.33 s before head settles
    const k1 = shQ + 0.14, k2 = shQ + 0.44, k3 = shQ + 0.85;
    if (u < k1) return lerp(0, -1.5, sm(shQ - 0.05, k1, u));
    if (u < k2) return lerp(-1.5, 1.5, sm(k1, k2, u));
    if (u < k3) return lerp(1.5, -1.2, sm(k2, k3, u));
    return -1.2 * (1 - 0.5 * sm(caQ, caQ + 0.5, u));
  };

  if (!isB) {
    // Framing A
    const nellStateA = (qq, withPast = false) => {
      const br = Math.sin(qq * 2.1);
      const o = {
        x: 560 + 2.5 * bodySwayAt(qq),
        y: 3480 - 5 * br,
        k: 470,
        yaw: -4 + bodySwayAt(qq),
        pose: "stand",
        lean: 0.6 * br,
        handL: null,
        handR: null,
        head: {
          mode: "on",
          yaw: yawAt(qq),
          tilt: tiltAt(qq),
          face: "plead",
          look: [200, 1200],
          talk: x.talk("L11", x.t0 + qq),
        },
        light,
        t: x.t0 + qq,
      };
      if (withPast) o.past = (dt) => nellStateA(Math.max(0, qq - dt), false);
      return o;
    };
    const n = nell(nellStateA(q, true));
    const fgJack = jackDarkForeground(0, 3 * Math.sin(q * 2.4));
    const cam = { s: lerp(1, 1.05, sm(0, dF, sF)), cx: 560, cy: 960, moves: true };
    setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.85);
    return wrapCam(cam, R.back + n.back + n.front + n.head + n.hands + fgJack + R.light);
  }

  // Framing B: starts at -30, hand rises smoothly from below chin in "cheek" pose over 9 pictures (no jump at catch11), head sinks 3 deg into hand, tear runs over nose straight down, Jack backs away 60 px
  const CHEEK_R = [310.9, 879.5];
  const tearRun = sm(caQ + 0.1, x.d - 0.18, q);
  const wetU = sm(bQ, caQ + 0.35, q);

  const nellStateB = (qq, withPast = false) => {
    const br = Math.sin(qq * 2.0) * (1 - 0.45 * sm(caQ + 0.2, caQ + 0.9, qq));
    const lin = clamp((qq - bQ) / Math.max(8 / 30, caQ - bQ));
    const hU = lerp(lin, sm(0, 1, lin), 0.20);
    let handR;
    if (hU >= 0.995) {
      handR = { pose: "cheek" };
    } else {
      handR = { at: [lerp(322, CHEEK_R[0], hU), lerp(1055, CHEEK_R[1] - 6 * br, hU)], pose: "cheek" };
    }
    const o = {
      x: 612 + 2 * bodySwayAt(qq),
      y: 4140 - 6 * br,
      k: 615,
      yaw: -4 + bodySwayAt(qq) * 0.6,
      pose: "stand",
      lean: 0.5 * br,
      handL: null,
      handR,
      head: {
        mode: "on",
        yaw: yawAt(qq),
        tilt: tiltAt(qq),
        face: "plead",
        look: [160, 1180],
        talk: x.talk("L11", x.t0 + qq),
        tear: tearRun > 0.01 ? { eye: "L", run: tearRun } : undefined,
      },
      light,
      t: x.t0 + qq,
    };
    if (withPast) o.past = (dt) => nellStateB(Math.max(0, qq - dt), false);
    return o;
  };
  const n = nell(nellStateB(q, true));

  // Jack's dark silhouette steps back 60 px in B
  const backU = sm(caQ + 0.14, caQ + 0.78, q);
  const fgJack = jackDarkForeground(-60 * backU, 3 * Math.sin(q * 2.4) + 12 * Math.sin(backU * Math.PI));

  // Subtle jolt right at catch11 when hand catches the weight of her head
  const jolt = q > caQ ? 3.5 * Math.exp(-(q - caQ) * 14) * Math.sin((q - caQ) * 42) : 0;
  const cam = { s: lerp(1, 1.04, sm(0, dF, sF)), cx: 560, cy: 900, tx: 0, ty: jolt, moves: true };
  setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.85);
  return wrapCam(cam, R.back + n.back + n.front + n.head + wetEyes(n.eyes, wetU, 610) + n.hands + fgJack + R.light);
}

// ---------------------------------------------------------------- board entry
const SHOTS = { 4: drawShot4, 5: drawShot5, 9: drawShot9, 10: drawShot10, 11: drawShot11 };
export const HAS = [4, 5, 9, 10, 11];

export function draw(shot, t, x) {
  const F = SHOTS[shot];
  if (!F) throw new Error(`legend-gr-scene-a: no picture for shot ${shot}`);
  const f0 = x.f0 ?? x.t0;
  return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
