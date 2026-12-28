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

  // Black slit opening like an eye on bare pale neck skin directly below the green ribbon band (never on ribbon or dress)
  // Curves parallel to the lower edge of the green neck band: (292,896) -> (362,948) -> (430,978), ~155 px wide, 0..14 px high
  if (openU > 0.005) {
    const cx = 362, cy = 946 + breathY;
    const x0 = lerp(cx, 290, wU), y0 = lerp(cy, 898 + breathY, wU);
    const x1 = lerp(cx, 434, wU), y1 = lerp(cy, 978 + breathY, wU);
    // Perpendicular normal to the slit direction (pointing down-left along skin)
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    const hh = 7.2 * openU;
    const uxTop = cx - nx * hh, uyTop = cy - ny * hh;
    const uxBot = cx + nx * hh, uyBot = cy + ny * hh;
    const slit = `M${r1(x0)},${r1(y0)}Q${r1(uxTop)},${r1(uyTop)} ${r1(x1)},${r1(y1)}Q${r1(uxBot)},${r1(uyBot)} ${r1(x0)},${r1(y0)}Z`;
    const core = `M${r1(lerp(cx, x0, 0.9))},${r1(lerp(cy, y0, 0.9))}Q${r1(cx - nx * hh * 0.72)},${r1(cy - ny * hh * 0.72)} ${r1(lerp(cx, x1, 0.9))},${r1(lerp(cy, y1, 0.9))}Q${r1(cx + nx * hh * 0.72)},${r1(cy + ny * hh * 0.72)} ${r1(lerp(cx, x0, 0.9))},${r1(lerp(cy, y0, 0.9))}Z`;
    const rimBot = `M${r1(lerp(cx, x0, 0.78) + nx * 2.5)},${r1(lerp(cy, y0, 0.78) + ny * 2.5)}Q${r1(cx + nx * (hh + 3.5))},${r1(cy + ny * (hh + 3.5))} ${r1(lerp(cx, x1, 0.78) + nx * 2.5)},${r1(lerp(cy, y1, 0.78) + ny * 2.5)}`;
    out += fill(slit, "#280811", r3(0.76 * openU))
      + fill(core, "#080205", r3(0.98 * openU))
      + line(rimBot, "#e2c5cc", 2.4, r3(0.36 * openU));
  }

  // Dark drop (#3a0a10 + crisp light point) emerges from the slit at (354,956), 26 wide, glides down bare neck skin to just above dress collar, slows down
  if (s > dAt) {
    const swellU = sm(dAt, dAt + 0.22, s);
    const runLin = clamp((s - (dAt + 0.16)) / Math.max(0.35, d - (dAt + 0.16)));
    const runU = 1 - (1 - runLin) ** 2.35;
    const x0 = 354, y0 = 954 + breathY;
    const dx = lerp(x0, 344, runU) + 3.5 * Math.sin(runU * Math.PI);
    const dy = lerp(y0, 1054 + breathY, runU);
    const rw = 13 * swellU * (1 + 0.08 * sm(0.75, 1, runU)); // 26 px wide
    const rh = rw * lerp(1.25, 1.55, Math.sin(runU * Math.PI * 0.85)) * (1 - 0.18 * sm(0.8, 1, runU));
    const tailY = Math.max(y0 - 4, dy - rh * lerp(1.35, 2.25, runU * (1 - 0.45 * runU)));
    const dropD = `M${r1(dx)},${r1(tailY)}C${r1(dx + rw * 0.32)},${r1(dy - rh * 0.6)} ${r1(dx + rw)},${r1(dy - rh * 0.05)} ${r1(dx + rw)},${r1(dy + rh * 0.36)}C${r1(dx + rw)},${r1(dy + rh * 0.92)} ${r1(dx + rw * 0.48)},${r1(dy + rh)} ${r1(dx)},${r1(dy + rh)}C${r1(dx - rw * 0.48)},${r1(dy + rh)} ${r1(dx - rw)},${r1(dy + rh * 0.92)} ${r1(dx - rw)},${r1(dy + rh * 0.36)}C${r1(dx - rw)},${r1(dy - rh * 0.05)} ${r1(dx - rw * 0.32)},${r1(dy - rh * 0.6)} ${r1(dx)},${r1(tailY)}Z`;
    const trailD = `M${r1(x0)},${r1(y0)}Q${r1(lerp(x0, dx, 0.52) + 3)},${r1(lerp(y0, dy, 0.52))} ${r1(dx)},${r1(dy)}`;
    const shadeD = `M${r1(dx - rw * 0.78)},${r1(dy + rh * 0.25)}Q${r1(dx - rw * 0.1)},${r1(dy + rh * 0.94)} ${r1(dx + rw * 0.62)},${r1(dy + rh * 0.55)}Q${r1(dx)},${r1(dy + rh * 0.64)} ${r1(dx - rw * 0.78)},${r1(dy + rh * 0.25)}Z`;
    const gid = GR.uid("drp");
    out += `<defs><radialGradient id="${gid}" cx="64%" cy="56%" r="65%">`
      + `<stop offset="0%" stop-color="#6e1824"/><stop offset="55%" stop-color="#3a0a10"/><stop offset="100%" stop-color="#190408"/>`
      + `</radialGradient></defs>`;
    if (runU > 0.04) out += line(trailD, "#3a0a10", 4.2 * (1 - 0.3 * runU), r3(0.32 * swellU));
    out += `<path d="${dropD}" fill="url(#${gid})" stroke="${GR.E.ink}" stroke-width="2.1" stroke-linejoin="round" opacity="${r3(swellU)}"/>`
      + fill(shadeD, "#160307", r3(0.55 * swellU))
      + `<ellipse cx="${r1(dx + rw * 0.36)}" cy="${r1(dy + rh * 0.26)}" rx="${r1(rw * 0.28)}" ry="${r1(rh * 0.22)}" transform="rotate(-18 ${r1(dx + rw * 0.36)} ${r1(dy + rh * 0.26)})" fill="#e8cfd8" opacity="${r3(0.86 * swellU)}"/>`
      + `<circle cx="${r1(dx + rw * 0.44)}" cy="${r1(dy + rh * 0.12)}" r="${r1(Math.max(1.4, rw * 0.13))}" fill="#ffffff" opacity="${r3(0.95 * swellU)}"/>`;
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

  const hStart = smAt + 0.22;
  const hEnd = hStart + 0.5;
  const wetU = sm(smAt + 0.55, x.d - 0.2, s);

  // Exact clasp landing points at k=640, x=540, y=4260 (matched to pose:"clasp")
  const CLASP_L = [626, 1079];
  const CLASP_R = [454, 1079];

  const breathLift = (q) => {
    const base = 0.5 - 0.5 * Math.cos(q * 2.15);
    const gasp = sm(hStart, hStart + 0.34, q) * (1 - 0.5 * sm(hStart + 0.55, x.d, q));
    return 11 * base + 12 * gasp;
  };

  const nellState = (q, withPast = false) => {
    const lift = breathLift(q);
    const mouthU = sm(smAt, smAt + 0.32, q);
    const eyesU = sm(smAt + 0.25, smAt + 0.62, q);
    const hU = sm(hStart, hEnd, q);
    const qH = Math.max(0, q - 0.33);
    const headSettle = sm(hStart + 0.33, hEnd + 0.38, q);
    const sw = pendulum(q - (hEnd + 0.14), 1.35, 2.7);

    let handL = null, handR = null;
    if (hU >= 0.96) {
      handL = { pose: "clasp" };
      handR = { pose: "clasp" };
    } else if (hU > 0.01) {
      const arc = Math.sin(hU * Math.PI);
      handL = { at: [lerp(720, CLASP_L[0], hU) + 34 * arc, lerp(1960, CLASP_L[1] - lift, hU)], pose: "cup" };
      handR = { at: [lerp(360, CLASP_R[0], hU) - 34 * arc, lerp(1960, CLASP_R[1] - lift, hU)], pose: "cup" };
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
function collarPullAndRedLine(at, k, pullVal) {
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

  // 2. Dark red line (#8c1f2a, 5 px) straight across the ENTIRE bare throat ABOVE the collar & tie knot, slightly curved like the neck
  const lineA = clamp(0.5 + 0.5 * sm(0.05, 0.32, pPos));
  const ly = ky - 64 * sc + 3 * pPos * sc;
  const lx0 = kx - 58 * sc;
  const lx1 = kx + 54 * sc;
  const lMidY = ly + 10 * sc;
  const redPath = `M${r1(lx0)},${r1(ly)}Q${r1(kx - 2 * sc)},${r1(lMidY)} ${r1(lx1)},${r1(ly - 2 * sc)}`;
  svg += line(redPath, "#520e17", 6.2 * sc, r3(0.36 * lineA))
    + line(redPath, "#8c1f2a", 5.0 * sc, r3(0.96 * lineA))
    + line(redPath, "#b43440", 1.5 * sc, r3(0.35 * lineA));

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

  // Unified continuous collar pull & snap across A and B (zero jump at border)
  const pullAt = (tt) => {
    const up = lerp(0.12, 1, sm(cAt - 0.05, cAt + 0.28, tt));
    const trem = 0.018 * Math.sin(tt * 23) * sm(cAt + 0.3, sAt - 0.1, tt);
    if (tt < sAt) return up + trem;
    const dt = tt - sAt;
    const back = 1 - sm(0, 0.067, dt); // snaps shut in 2 pictures
    const bounce = dt < 0.067 ? 0 : -0.09 * Math.exp(-(dt - 0.067) * 24) * Math.sin((dt - 0.067) * 52);
    return back + bounce;
  };
  const pull = pullAt(t);
  const handDrop = sm(sAt, sAt + 0.22, t);
  const breath = 0.5 + 0.5 * Math.sin((t - x.t0) * 2.9);

  // Unified head & eyes: continuous across A/B border; in B eyes flick left first, head turns ~0.30s later
  const headDropU = sm(cAt + 0.28, cAt + 0.62, t);
  const eyeSpotU = sm(l09End + 0.04, l09End + 0.22, t);
  const headTurnU = sm(l09End + 0.32, l09End + 0.78, t);

  const jYaw = lerp(-1, -4, headDropU) + lerp(0, -16, headTurnU);
  const jPitch = lerp(2, 8, headDropU) * (1 - headTurnU);
  const jRoll = -2.2 * headTurnU + 0.6 * Math.sin((t - x.t0) * 2.9 - 0.9);
  const jLook = [lerp(0, -0.62, eyeSpotU), lerp(0.18, 0.62, sm(cAt + 0.05, cAt + 0.3, t)) * (1 - eyeSpotU)];
  const jTalk = x.talk("L09", t);

  if (!isB) {
    // Framing A
    const hx = 522 - 10 * Math.max(0, pull) - 42 * handDrop;
    const hy = 960 + 18 * Math.max(0, pull) + 95 * handDrop - 3 * breath;
    const j = jackAll(
      { x: 565, y: 1590 - 4 * breath, k: 330, pose: "stand", yaw: 0, breath, handR: { at: [hx, hy], pose: "collar" }, handL: null, t },
      { expr: "frightened", yaw: jYaw, pitch: jPitch, roll: jRoll, look: jLook, talk: jTalk }
    );
    const colSvg = collarPullAndRedLine(j.b.at, 330, pull);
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
  const floorAndNell = mirrorFloorUnderNell(338, 1500) + `<g opacity="0.62">${n.svg}</g>`;

  const hx = 566 - 12 * Math.max(0, pull) - 52 * handDrop;
  const hy = 985 + 22 * Math.max(0, pull) + 120 * handDrop - 4 * breath;
  const j = jackAll(
    { x: 620, y: 1700 - 5 * breath, k: 380, pose: "stand", yaw: 0, breath, handR: { at: [hx, hy], pose: "collar" }, handL: null, t },
    { expr: "frightened", yaw: jYaw, pitch: jPitch, roll: jRoll, look: jLook, talk: jTalk }
  );
  const colSvg = collarPullAndRedLine(j.b.at, 380, pull);
  const refl = floorAndNell + j.b.back + j.b.front + j.H.back + j.H.front + colSvg + j.b.hands;
  const R = RM.room("mirrorNear", { t, reflection: refl });

  const wallDark = mirrorWallDarken(lerp(0.68, 0.80, sm(0, dF, sF)));
  const zB = lerp(1.18, 1.24, sm(0, dF, sF));
  const cam = { s: zB, cx: 560, cy: 900, tx: -20, ty: 60, moves: true, s0: 1.18, fx0: 560, fy0: 900 };
  setFinish(x, cam, R.at.tvLight?.from ?? L_TV, tvA * 0.45);
  return wrapCam(cam, R.back + wallDark + R.light);
}

// ---------------------------------------------------------------- SHOT 10: PHOTO (A: 940px frame + both hands + thumb wipes bare neck; B: 2.2x push to bouquet, thumb stops on ribbon)
function frameHandsBack(px, py, rot, w) {
  const hw = w * 0.5;
  const c = "#7b4e44", ink = GR.E.ink;
  const fL = `<path d="M${r1(-hw + 18)},65C${r1(-hw - 42)},75 ${r1(-hw - 58)},190 ${r1(-hw - 35)},290L${r1(-hw + 22)},275Z" fill="${c}" stroke="${ink}" stroke-width="5"/>`;
  const fR = `<path d="M${r1(hw - 18)},35C${r1(hw + 44)},55 ${r1(hw + 58)},175 ${r1(hw + 35)},285L${r1(hw - 22)},265Z" fill="${c}" stroke="${ink}" stroke-width="5"/>`;
  return `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(rot)})">${fL}${fR}</g>`;
}

function frameHandsFront(px, py, rot, w, thumbTip, tvA) {
  const hw = w * 0.5;
  const ink = GR.E.ink;
  const skinF = "#c78e7b", skinS = "#926054", skinL = "#d9a998", rim = "#8eb0d6";
  const shF = "#b49f9c", shS = "#6c5b6a";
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
    + line(`M${r1(lx + 8)},${r1(ly + 52)}Q${r1(lx + 20)},${r1(ly + 60)} ${r1(lx + 31)},${r1(ly + 50)}`, "#fae094", 3.2, 0.92);
  const leftThumbNail = `<path d="M${r1(lx + 36)},${r1(ly - 96)}Q${r1(lx + 62)},${r1(ly - 92)} ${r1(lx + 64)},${r1(ly - 68)}Q${r1(lx + 46)},${r1(ly - 64)} ${r1(lx + 34)},${r1(ly - 78)}Z" fill="#deb6a6" stroke="${ink}" stroke-width="2.1"/>`;

  const leftHand = `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(rot)})">`
    + `<path d="${leftCuff}" fill="${shF}" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>`
    + line(`M${r1(lx - 175)},${r1(ly + 250)}L${r1(lx - 65)},${r1(ly + 225)}`, shS, 6, 0.75)
    + `<path d="${leftPalm}" fill="url(#${gL})" stroke="${ink}" stroke-width="5.0" stroke-linejoin="round"/>`
    + leftFingers + ringBand
    + `<path d="${leftThumb}" fill="url(#${gL})" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>`
    + leftThumbNail
    + `</g>`;

  // Right hand: palm & thenar mound slide naturally inward so thumb stays anatomically proportional (~148 px) with real knuckle curve!
  const kBase = [thumbTip[0] + 132, thumbTip[1] + 58];
  const palmCenter = [kBase[0] + 72, kBase[1] + 64];
  const dx = thumbTip[0] - kBase[0], dy = thumbTip[1] - kBase[1];
  const dist = Math.hypot(dx, dy) || 144;
  const ang = Math.atan2(dy, dx);
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  const pt = (along, side) => [kBase[0] + ux * along + nx * side, kBase[1] + uy * along + ny * side];
  const tW = 35;

  // Soft cast shadow on the photo glass beneath thumb and thenar pad
  const shPoly = curve([
    [kBase[0] + 30, kBase[1] + 85],
    [pt(dist * 0.45, -tW * 0.85)[0] + 10, pt(dist * 0.45, -tW * 0.85)[1] + 18],
    [pt(dist + 18, 4)[0] + 10, pt(dist + 18, 4)[1] + 18],
    [pt(dist * 0.52, tW * 1.1)[0] + 12, pt(dist * 0.52, tW * 1.1)[1] + 20],
  ], true);

  // Curved anatomical thumb + thenar pad merging smoothly into palm & wrist exiting bottom-right
  const handPoly = curve([
    [palmCenter[0] + 240, palmCenter[1] + 180],
    [palmCenter[0] + 110, palmCenter[1] - 78],
    [kBase[0] + 38, kBase[1] - 58],
    pt(dist * 0.32, -tW * 0.96),
    pt(dist * 0.68, -tW * 0.82),
    pt(dist + 18, -tW * 0.34),
    pt(dist + 22, tW * 0.24),
    pt(dist * 0.72, tW * 0.78),
    pt(dist * 0.34, tW * 1.05),
    [kBase[0] - 8, kBase[1] + 68],
    [palmCenter[0] + 16, palmCenter[1] + 138],
    [palmCenter[0] + 175, palmCenter[1] + 280],
  ], true);
  const nailPoly = curve([
    pt(dist - 22, -tW * 0.5),
    pt(dist + 11, -tW * 0.34),
    pt(dist + 15, tW * 0.2),
    pt(dist - 19, tW * 0.38),
    pt(dist - 28, -tW * 0.06),
  ], true);
  const lunula = curve([pt(dist - 22, -tW * 0.28), pt(dist - 14, -tW * 0.04), pt(dist - 20, tW * 0.2)], false);
  const knuck1 = curve([pt(dist * 0.48, -tW * 0.54), pt(dist * 0.53, 0), pt(dist * 0.46, tW * 0.5)], false);
  const knuck2 = curve([pt(dist * 0.39, -tW * 0.44), pt(dist * 0.43, 0), pt(dist * 0.38, tW * 0.42)], false);
  const thenarCrease = curve([[kBase[0] + 18, kBase[1] + 20], [kBase[0] + 54, kBase[1] + 64], [palmCenter[0] + 45, palmCenter[1] + 108]], false);
  const thumbRim = curve([pt(dist * 0.14, -tW * 0.86), pt(dist * 0.62, -tW * 0.74), pt(dist + 8, -tW * 0.3)], false);
  const cuffPoly = curve([
    [palmCenter[0] + 130, palmCenter[1] + 85],
    [palmCenter[0] + 340, palmCenter[1] + 145],
    [palmCenter[0] + 320, palmCenter[1] + 390],
    [palmCenter[0] + 105, palmCenter[1] + 295],
  ], true);

  const defs = `<defs>`
    + `<linearGradient id="${gL}" x1="-100" y1="0" x2="100" y2="180" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${skinL}"/><stop offset="55%" stop-color="${skinF}"/><stop offset="100%" stop-color="${skinS}"/></linearGradient>`
    + `<linearGradient id="${gR}" x1="${r1(palmCenter[0])}" y1="${r1(palmCenter[1] + 80)}" x2="${r1(thumbTip[0])}" y2="${r1(thumbTip[1] - 30)}" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${skinS}"/><stop offset="52%" stop-color="${skinF}"/><stop offset="100%" stop-color="${skinL}"/></linearGradient>`
    + `<linearGradient id="${gP}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${shF}"/><stop offset="100%" stop-color="${shS}"/></linearGradient>`
    + `</defs>`;

  const rightHand = fill(shPoly, "#12080e", 0.38)
    + `<path d="${handPoly}" fill="url(#${gR})" stroke="${ink}" stroke-width="4.8" stroke-linejoin="round"/>`
    + `<path d="${nailPoly}" fill="#e2beb0" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>`
    + line(lunula, "#f5dcd0", 2.2, 0.72)
    + line(knuck1, skinS, 4.0, 0.72) + line(knuck2, ink, 1.8, 0.42)
    + line(thenarCrease, skinS, 5.2, 0.62)
    + line(thumbRim, rim, 3.8, r3(0.45 * tvA))
    + `<path d="${cuffPoly}" fill="url(#${gP})" stroke="${ink}" stroke-width="5.2" stroke-linejoin="round"/>`;

  return defs + leftHand + rightHand;
}

function drawShot10(t, x) {
  const isB = x.framing === "B";
  const sF = t - x.f0;
  const dF = x.f1 - x.f0;
  const thAt = x.mark("thumb10");
  const stAt = x.mark("stop10");
  const tvA = tvFlicker(t);

  // Continuous wipe & thumb trajectory across A and B (zero jump at border)
  const wipe = t < thAt
    ? lerp(0.54, 0.58, sm(x.t0, thAt, t))
    : lerp(0.58, 1.0, sm(thAt, stAt, t));

  // Handheld frame sway freezes into shock at stop10
  const still = sm(stAt - 0.12, stAt + 0.08, t);
  const tremor = still * 1.1 * Math.sin(t * 38) * Math.exp(-Math.max(0, t - stAt) * 1.8);
  const px = 540 + (1 - still) * 3.5 * Math.sin(t * 1.2) + tremor;
  const py = 1075 + (1 - still) * 4.5 * Math.cos(t * 1.5);
  const rot = -1.2 + (1 - still) * 0.45 * Math.sin(t * 1.35);

  const P = PR.photo({ x: px, y: py, w: 940, wipe, rot });

  // Guide thumb tip seamlessly from P.at.thumbAt onto the emerald bouquet ribbon by stop10
  const ribTarget = [P.at.bow[0] + 16, P.at.bow[1] + 44];
  const toRib = sm(stAt - 0.36, stAt, t);
  const thumbTip = [
    lerp(P.at.thumbAt[0], ribTarget[0], toRib) + tremor * 1.2,
    lerp(P.at.thumbAt[1], ribTarget[1], toRib),
  ];

  // Dark interior behind the handheld frame
  const R = RM.room("mirrorNear", { t });
  const bg = R.back + `<rect x="-320" y="-320" width="1720" height="2560" fill="#0c060c" opacity="0.72"/>`;

  const photoScene = bg + frameHandsBack(px, py, rot, 940) + P.svg + frameHandsFront(px, py, rot, 940, thumbTip, tvA) + R.light;

  if (!isB) {
    const cam = { s: lerp(1, 1.05, sm(0, dF, sF)), cx: 650, cy: 1080, moves: true };
    setFinish(x, cam, L_TV, tvA * 0.55);
    return wrapCam(cam, photoScene);
  }

  // Framing B: push 2.2x to the bouquet & long green ribbon running straight down out of the picture
  const zB = lerp(2.20, 2.34, sm(0, dF, sF));
  const fx = P.at.bow[0] + 6, fy = P.at.bow[1] - 155;
  const cam = { s: zB, cx: fx, cy: fy, tx: 540 - fx, ty: 1185 - fy, moves: true, s0: 2.20, fx0: fx, fy0: fy };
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

  // Framing B: starts at -30, hand comes from below & catches cheek at -38, head sinks 3 deg into hand, tear runs over nose straight down, Jack backs away 60 px
  const CHEEK_R = [314, 912];
  const tearRun = sm(caQ + 0.1, x.d - 0.18, q);
  const wetU = sm(bQ, caQ + 0.35, q);

  const nellStateB = (qq, withPast = false) => {
    const br = Math.sin(qq * 2.0) * (1 - 0.45 * sm(caQ + 0.2, caQ + 0.9, qq));
    const hU = sm(bQ, caQ, qq);
    let handR = null;
    if (hU >= 0.96) {
      handR = { pose: "cheek" };
    } else if (hU > 0.01) {
      const arc = Math.sin(hU * Math.PI);
      handR = { at: [lerp(245, CHEEK_R[0], hU) - 24 * arc, lerp(1860, CHEEK_R[1], hU)], pose: "cup" };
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
