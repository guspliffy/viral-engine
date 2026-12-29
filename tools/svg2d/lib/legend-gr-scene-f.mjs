// The Green Ribbon: SHOTS 24-26 (the wedding night road, the torn ribbon & tie, his laugh & her scrap).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [24, 25, 26].
//   x = board kit: s, d, t0, t1, framing, f0, f1, T, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or mark is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RD from "./legend-gr-set-road.mjs";
import * as PR from "./legend-gr-props.mjs";
import { nell } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";

const { clamp, lerp, sm, r1, curve } = GR;
const op3 = (v) => clamp(v, 0, 1).toFixed(3);
const bell = (u, a, pk, b) => (u <= a || u >= b ? 0 : u < pk ? sm(a, pk, u) : 1 - sm(pk, b, u));
const pulse = (s, a, len, up = 0.04) => (s < a ? 0 : clamp((s - a) / up) * Math.exp((-Math.max(0, s - a - up) / len) * 3));
const pendulum = (dt, freq = 2.0, decay = 3.8) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const shake = (s, a, px = 6, len = 0.25) => {
  if (s < a || s > a + len) return [0, 0];
  const q = clamp(1 - (s - a) / len) ** 1.5;
  return [q * px * Math.sin((s - a) * 94 + 0.9), q * px * 0.78 * Math.cos((s - a) * 79 + 0.3)];
};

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

function setFinish(x, cam) {
  if (!x.finish) return;
  x.finish.cam = cam;
  x.finish.tv = [];
  x.finish.tvFrame = [];
  x.finish.tvLight = null;
}

// Jack body + head helper matching design/tools/stage.mjs jackAll
function jackAll(o, h = {}) {
  const b = jack({ mode: "road", ...o });
  const H = jackHead({
    x: b.at.headAt[0] + (h.dx ?? 0),
    y: b.at.headAt[1] + (h.dy ?? 0),
    k: o.k,
    mode: o.mode ?? "road",
    light: -1,
    ...h,
  });
  return { b, H };
}

// The film's silk ribbon (legend-gr-props) with frayed torn ends
function flatRibbon(pts, w = 36, { frayedStart = false, frayedEnd: frEnd = true, twists = 0, phase = 0 } = {}) {
  const N = pts.length;
  if (N < 2) return "";
  const at = (i, j) => (Math.atan2(pts[i][1] - pts[j][1], pts[i][0] - pts[j][0]) * 180) / Math.PI - 90;
  return (frayedStart ? frayedEnd(pts[0], at(0, 1), w / 38) : "") + (frEnd ? frayedEnd(pts[N - 1], at(N - 1, N - 2), w / 38) : "")
    + PR.ribbonLoose({ pts, w: w * 1.05, twists, phase, ends: "flat" }).svg;
}

// Frayed silk wisps at a torn ribbon end (flat emerald silk tones, 3-decimal opacities)
function frayedEnd(pt, dirDeg = 0, scale = 1) {
  const a = (dirDeg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const T = (lx, ly) => [pt[0] + (lx * ca - ly * sa) * scale, pt[1] + (lx * sa + ly * ca) * scale];
  const wisps = [
    [[-14, -2], [-6, 11], [-16, 20]],
    [[-6, -1], [-2, 15], [-6, 26]],
    [[2, 0], [6, 14], [1, 24]],
    [[11, -1], [15, 11], [18, 19]],
  ];
  const cols = ["#3da87e", "#1f6b45", "#0e4632", "#3da87e"];
  let out = "";
  for (let i = 0; i < wisps.length; i++) {
    const d = curve(wisps[i].map(([x, y]) => T(x, y)), false);
    out += `<path d="${d}" fill="none" stroke="${GR.E.ink}" stroke-width="${r1(3.4 * scale)}" stroke-linecap="round" opacity="0.860"/>`;
    out += `<path d="${d}" fill="none" stroke="${cols[i]}" stroke-width="${r1(2.0 * scale)}" stroke-linecap="round" opacity="0.940"/>`;
  }
  return out;
}

// 5 short emerald silk threads flying off at rip25 (clear & readable on a phone)
function ripThreads(origin, dt) {
  if (dt <= 0 || dt > 0.72) return "";
  const u = clamp(dt / 0.72);
  const fade = 1 - sm(0.45, 1.0, u);
  if (fade <= 0.005) return "";
  const specs = [
    { vx: -145, vy: -145, len: 42, curl: 14, rot: -0.6, col: "#4bc093" },
    { vx: -48, vy: -210, len: 36, curl: -12, rot: 0.4, col: "#3da87e" },
    { vx: 28, vy: -175, len: 46, curl: 16, rot: 1.0, col: "#1f6b45" },
    { vx: 125, vy: -150, len: 38, curl: -13, rot: -1.1, col: "#3da87e" },
    { vx: 175, vy: -80, len: 34, curl: 11, rot: 0.8, col: "#4bc093" },
  ];
  let out = "";
  for (let i = 0; i < specs.length; i++) {
    const q = specs[i];
    const x = origin[0] + q.vx * dt * (1 - 0.30 * u) - 34 * dt * dt;
    const y = origin[1] + q.vy * dt + 330 * dt * dt;
    const ang = q.rot + dt * (i % 2 ? 6.2 : -5.5);
    const dx = Math.cos(ang) * q.len * 0.5, dy = Math.sin(ang) * q.len * 0.5;
    const nx = -Math.sin(ang) * q.curl, ny = Math.cos(ang) * q.curl;
    const d = `M${r1(x - dx)},${r1(y - dy)}Q${r1(x + nx)},${r1(y + ny)} ${r1(x + dx)},${r1(y + dy)}`;
    out += `<path d="${d}" fill="none" stroke="${GR.E.ink}" stroke-width="5.2" stroke-linecap="round" opacity="${op3(fade * 0.78)}"/>`;
    out += `<path d="${d}" fill="none" stroke="${q.col}" stroke-width="3.0" stroke-linecap="round" opacity="${op3(fade * 0.96)}"/>`;
  }
  return out;
}

// Can-jump impact sparks & puddle splashes on cans24 marks
function canJumpFx(cans, t, marks) {
  if (!cans?.length || !marks?.length) return "";
  let out = "";
  for (let m = 0; m < marks.length; m++) {
    const dt = t - marks[m];
    if (dt < 0 || dt > 0.28) continue;
    const u = clamp(dt / 0.28);
    const fade = 1 - u;
    const c = cans[m % cans.length];
    const cx = c[0], cy = c[1] + 22;
    const rx = 18 + 56 * u, ry = 5 + 14 * u;
    out += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="#dce8ff" stroke-width="${r1(2.8 * fade + 0.8)}" opacity="${op3(fade * 0.78)}"/>`;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI * (0.14 + 0.18 * k);
      const r0 = 10 + 18 * u, r2 = 24 + 44 * u;
      out += `<path d="M${r1(cx + Math.cos(a) * r0)},${r1(cy + Math.sin(a) * r0)}L${r1(cx + Math.cos(a) * r2)},${r1(cy + Math.sin(a) * r2)}" fill="none" stroke="${k % 2 ? "#ffe8b4" : "#d8e6ff"}" stroke-width="${r1(2.2 * fade + 0.6)}" stroke-linecap="round" opacity="${op3(fade * 0.85)}"/>`;
    }
  }
  return out;
}

// Subtle neck skin compression folds right above and below the tightened scrap at knot26
function neckTightFolds(chin, collar, u) {
  if (u <= 0.02 || !collar || !chin) return "";
  const cx = lerp(chin[0], collar[0], 0.52);
  const cy = lerp(chin[1], collar[1], 0.48);
  const a1 = curve([[cx - 64, cy - 26], [cx - 8, cy - 12 + 6 * u], [cx + 58, cy - 22]], false);
  const a2 = curve([[cx - 50, cy - 42], [cx - 4, cy - 30 + 5 * u], [cx + 46, cy - 38]], false);
  const b1 = curve([[cx - 56, cy + 32], [cx, cy + 42 + 4 * u], [cx + 54, cy + 30]], false);
  const hi = curve([[cx - 44, cy - 19], [cx - 4, cy - 9 + 4 * u], [cx + 40, cy - 16]], false);
  return `<path d="${a1}" fill="none" stroke="#6c5263" stroke-width="5.6" stroke-linecap="round" opacity="${op3(0.62 * u)}"/>`
    + `<path d="${a1}" fill="none" stroke="${GR.E.ink}" stroke-width="2.4" stroke-linecap="round" opacity="${op3(0.54 * u)}"/>`
    + `<path d="${a2}" fill="none" stroke="#7d6073" stroke-width="3.8" stroke-linecap="round" opacity="${op3(0.48 * u)}"/>`
    + `<path d="${b1}" fill="none" stroke="#6c5263" stroke-width="4.4" stroke-linecap="round" opacity="${op3(0.50 * u)}"/>`
    + `<path d="${hi}" fill="none" stroke="#e4d0d9" stroke-width="2.6" stroke-linecap="round" opacity="${op3(0.42 * u)}"/>`;
}

// 3 sequential raindrops running down Nell's cheek and chin in 26 B
function faceRainDrops(eyes, chin, s) {
  if (!eyes?.[0] || !chin) return "";
  const [eL, eR] = eyes;
  const ex = (eL[0] + eR[0]) * 0.5, ey = (eL[1] + eR[1]) * 0.5;
  const tracks = [
    { t0: 0.00, dur: 1.25, pts: [[ex + 82, ey + 92], [ex + 72, ey + 172], [chin[0] + 42, chin[1] - 14], [chin[0] + 22, chin[1] + 52]] },
    { t0: 0.62, dur: 1.25, pts: [[ex + 46, ey + 104], [ex + 36, ey + 186], [chin[0] + 12, chin[1] - 6], [chin[0] + 4, chin[1] + 62]] },
    { t0: 1.24, dur: 1.18, pts: [[ex - 48, ey + 112], [ex - 36, ey + 190], [chin[0] - 18, chin[1] - 6], [chin[0] - 8, chin[1] + 56]] },
  ];
  const sample = (pts, u) => {
    const f = clamp(u, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i;
    return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)];
  };
  let out = "";
  for (const tr of tracks) {
    const u = (s - tr.t0) / tr.dur;
    if (u <= 0 || u >= 1) continue;
    const p = sample(tr.pts, u), pPrev = sample(tr.pts, Math.max(0, u - 0.18));
    const fade = sm(0.0, 0.08, u) * (1 - sm(0.86, 1.0, u));
    const rx = 6.2, ry = 10.6;
    const trail = `M${r1(pPrev[0])},${r1(pPrev[1])}L${r1(p[0])},${r1(p[1] - ry * 0.6)}`;
    const drop = `M${r1(p[0])},${r1(p[1] - ry * 1.45)}C${r1(p[0] + rx * 1.15)},${r1(p[1] - ry * 0.15)} ${r1(p[0] + rx)},${r1(p[1] + ry)} ${r1(p[0])},${r1(p[1] + ry)}C${r1(p[0] - rx)},${r1(p[1] + ry)} ${r1(p[0] - rx * 1.15)},${r1(p[1] - ry * 0.15)} ${r1(p[0])},${r1(p[1] - ry * 1.45)}Z`;
    out += `<path d="${trail}" fill="none" stroke="#e4efff" stroke-width="2.6" stroke-linecap="round" opacity="${op3(fade * 0.42)}"/>`;
    out += `<path d="${drop}" fill="#d2e0f6" stroke="${GR.E.ink}" stroke-width="1.8" opacity="${op3(fade * 0.74)}"/>`;
    out += `<ellipse cx="${r1(p[0] - 1.8)}" cy="${r1(p[1] + 1.4)}" rx="2.1" ry="3.8" fill="#ffffff" opacity="${op3(fade * 0.92)}"/>`;
  }
  return out;
}

// Exactly 14 foreground rain streaks in 26 B, matching set-road slope (-0.23) & speed, none over the eyes
function frontRain14(rt) {
  const slope = -0.23, speed = 1650, span = 2240;
  // Seeded lanes leaving Nell's eyes (x 270..810, y 540..880) completely unobstructed
  const seeds = [
    [95, 0.08, 128, 2.2, 0.38], [185, 0.54, 114, 1.9, 0.34], [240, 0.82, 136, 2.4, 0.42],
    [845, 0.21, 122, 2.1, 0.36], [930, 0.67, 140, 2.4, 0.44], [1015, 0.39, 118, 2.0, 0.35],
    [135, 0.31, 108, 1.8, 0.30], [890, 0.88, 130, 2.2, 0.40], [340, 0.12, 110, 1.9, 0.32],
    [460, 0.61, 118, 2.0, 0.34], [610, 0.46, 112, 1.9, 0.32], [735, 0.93, 124, 2.1, 0.36],
    [55, 0.74, 142, 2.5, 0.42], [1045, 0.15, 132, 2.3, 0.38],
  ];
  let out = "";
  for (let i = 0; i < seeds.length; i++) {
    const [bx, ph, len, w, a] = seeds[i];
    const y0 = ((ph * span + rt * speed) % span) - 180;
    const y1 = y0 + len;
    const x0 = bx + (y0 - 960) * slope;
    const x1 = x0 + len * slope;
    // Skip any streak intersecting her eye zone (260..820 x 520..900)
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    let vis = 1;
    if (maxX > 260 && minX < 820) vis = Math.max(clamp((500 - y1) / 140), clamp((y0 - 900) / 140));
    if (vis < 0.02) continue;
    out += `<path d="M${r1(x0)},${r1(y0)}L${r1(x1)},${r1(y1)}" fill="none" stroke="#d4e3fb" stroke-width="${r1(w)}" stroke-linecap="round" opacity="${op3(a * vis)}"/>`;
  }
  return out;
}

const FR = {};

// ---------------------------------------------------------------- 24 A: happy wet drive, cans jump on cans24
FR["24A"] = (t, x, s) => {
  const rt = t - x.T[24];
  const d = x.f1 - x.f0;
  const R = RD.road("drive", { t: rt, speed: 1, skid: 0 });
  const cMarks = x.marks("cans24");
  let bump = 0;
  for (const m of cMarks) bump += pulse(t, m, 0.16, 0.03) * 3.2;
  const swayX = 6.0 * Math.sin(s * Math.PI * 2 * 0.72);
  const bobY = 2.4 * Math.sin(s * Math.PI * 2 * 2.05) - bump;
  const cam = { s: lerp(1.0, 1.03, sm(0, d, s)), cx: 540, cy: 860, tx: swayX, ty: bobY, moves: true };
  setFinish(x, cam);
  return wrapCam(cam, R.back + R.front + canJumpFx(R.at.cans, t, cMarks) + R.light);
};

// ---------------------------------------------------------------- 24 B: skid24 -> white24 -> white out
FR["24B"] = (t, x, s, at) => {
  const rt = t - x.T[24];
  const d = x.f1 - x.f0;
  const skT = at("skid24"), whT = at("white24");
  let skid = 0;
  if (s > skT) {
    if (s < whT) {
      const u = clamp((s - skT) / Math.max(0.01, whT - skT));
      skid = 0.75 * (u * u * (0.55 + 0.45 * u));
    } else {
      const w = clamp((s - whT) / Math.max(0.01, d - whT));
      skid = lerp(0.75, 1.0, sm(0, 0.88, w));
    }
  }
  const R = RD.road("drive", { t: rt, speed: 1, skid });
  const [shX, shY] = shake(s, skT, 6, 0.34);
  const driftU = sm(skT, whT, s);
  const vib = driftU * (1 - sm(whT, d, s)) * 2.2;
  const tx = lerp(0, -18, driftU) + shX + vib * Math.sin(s * 68);
  const ty = lerp(0, 8, driftU) + shY + vib * Math.cos(s * 54);
  const cam = { s: lerp(1.03, 1.07, sm(0, d, s)), cx: 520, cy: 860, tx, ty, moves: true };
  setFinish(x, cam);
  return wrapCam(cam, R.back + R.front + R.light);
};

// ---------------------------------------------------------------- 25 A: out of white, rip25, look scrap -> long -> Jack
FR["25A"] = (t, x, s, at) => {
  const rt = t - x.T[24];
  const d = x.f1 - x.f0;
  const ripS = at("rip25");
  const ripDur = 4 / 30;
  const R = RD.road("ditch", { t: rt });

  // Jack: asleep, no tie, barely visible breath
  const jBreath = 0.14 * (0.5 + 0.5 * Math.sin(rt * 1.45));
  const j = jackAll(
    { x: 250, y: 1630, k: 320, mode: "road", pose: "lap", yaw: 0, breath: jBreath, tie: { on: false }, t: rt },
    { expr: "asleep", yaw: 38, pitch: -16, roll: -48, blink: 1 }
  );

  // Nell hand positions & gaze timeline (pure function of local time q so past() works seamlessly)
  const handsAt = (q) => {
    const preU = sm(0, ripS, q);
    const trem = preU * (q < ripS ? 1 : 0);
    const trX = 2.0 * Math.sin(q * 57.3) * trem, trY = 1.6 * Math.cos(q * 63.7) * trem;
    const jerk = q <= ripS ? 0 : 1 - (1 - clamp((q - ripS) / ripDur)) ** 2.1;
    const rec = pendulum(q - (ripS + ripDur), 1.9, 5.2);
    const toward = sm(ripS + 1.48, d, q);
    const rX = lerp(lerp(474, 462, preU) + trX, 384 - 8 * rec + 30 * toward, jerk);
    const rY = lerp(lerp(1082, 1076, preU) + trY, 985 - 5 * rec + 50 * toward, jerk);
    const lX = lerp(lerp(686, 700, preU) - trX, 715 + 10 * rec - 60 * toward, jerk);
    const lY = lerp(lerp(1102, 1096, preU) + trY, 1172 - 6 * rec + 10 * toward, jerk);
    return { R: [rX, rY], L: [lX, lY], jerk };
  };

  const lookAt = (q) => {
    const toScrap = sm(ripS + 0.08, ripS + 0.24, q);
    const toLong = sm(ripS + 0.78, ripS + 0.94, q);
    const toJack = sm(ripS + 1.46, ripS + 1.64, q);
    let lx = lerp(580, 790, toScrap), ly = lerp(1095, 1100, toScrap);
    lx = lerp(lx, 400, toLong); ly = lerp(ly, 1100, toLong);
    lx = lerp(lx, 330, toJack); ly = lerp(ly, 900, toJack);
    return [lx, ly];
  };

  const nellState = (q, withPast = false) => {
    const h = handsAt(q);
    // Head follows eyes late (~0.18 s behind), stays resting on her shoulder around -48
    const hScrap = sm(ripS + 0.22, ripS + 0.56, q);
    const hLong = sm(ripS + 0.94, ripS + 1.28, q);
    const hJack = sm(ripS + 1.62, ripS + 1.98, q);
    const ripRecoil = pendulum(q - (ripS + 0.08), 1.7, 3.8);
    let hYaw = lerp(0, 5, hScrap);
    hYaw = lerp(hYaw, -5, hLong);
    hYaw = lerp(hYaw, -9, hJack);
    let hTilt = lerp(-48, -46, hScrap);
    hTilt = lerp(hTilt, -50, hLong);
    hTilt = lerp(hTilt, -52, hJack) + 2.4 * ripRecoil;
    const o = {
      x: 760, y: 1660, k: 240, pose: "road",
      lean: 1.4 * sm(0, ripS, q) * (1 - h.jerk) + 0.6 * Math.sin(q * 1.9),
      handL: { at: h.L, pose: "pull" },
      handR: { at: h.R, pose: "pull" },
      head: {
        look: lookAt(q),
        yaw: hYaw,
        tilt: hTilt,
        face: "tender",
        talk: x.talk("L19", x.f0 + q),
      },
      light: { from: [280, 390], a: 0.8 },
      t: x.f0 - x.T[24] + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));

  // Ribbon anchored strictly to her actual fists (n.handR = long piece, n.handL = short scrap)
  const fR = [n.handR[0] + 6, n.handR[1] + 4];
  const fL = [n.handL[0], n.handL[1]];
  const torn = s >= ripS + 0.02;
  const swLong = torn ? pendulum(s - ripS, 2.1, 3.6) * 44 : Math.sin(rt * 2.8) * 5;
  const swScrap = torn ? pendulum(s - ripS, 2.7, 4.0) * 32 : Math.sin(rt * 3.2 + 1.1) * 4;
  const breeze = Math.sin(rt * 2.5) * 6;
  let ribbonSvg = "";
  if (!torn) {
    const preU = sm(0, ripS, s);
    const midSag = lerp(22, 3, preU);
    const midPt = [(fR[0] + fL[0]) * 0.5, (fR[1] + fL[1]) * 0.5 + midSag];
    ribbonSvg =
      flatRibbon([fR, [fR[0] - 20 + breeze * 0.4, fR[1] + 105], [fR[0] + 4 + breeze * 0.7, fR[1] + 215], [fR[0] - 24 + breeze, fR[1] + 325], [fR[0] - 6 + breeze * 1.2, fR[1] + 415]], 36, { twists: 1.3, phase: 0.6 }) +
      flatRibbon([fR, midPt, fL], 36, { frayedEnd: false }) +
      flatRibbon([fL, [fL[0] + 14 + breeze * 0.5, fL[1] + 70], [fL[0] + breeze * 0.8, fL[1] + 130]], 34, { frayedEnd: true });
  } else {
    const longEnd = [fR[0] - 8 + swLong + breeze, fR[1] + 515];
    const scrapEnd = [fL[0] - 12 + swScrap + breeze * 0.6, fL[1] + 148];
    const stubR = [fR[0] + 24, fR[1] + 4];
    const stubL = [fL[0] - 24, fL[1] + 6];
    ribbonSvg =
      flatRibbon([fR, [fR[0] + 16 + swLong * 0.35, fR[1] + 115], [fR[0] - 12 + swLong * 0.65, fR[1] + 245], [fR[0] + 16 + swLong * 0.85, fR[1] + 375], longEnd], 38, { twists: 1.5 + 0.25 * swLong / 44, phase: 0.6 }) +
      flatRibbon([fL, [fL[0] - 18 + swScrap * 0.5, fL[1] + 72], scrapEnd], 36, { frayedEnd: true }) +
      flatRibbon([fR, stubR], 32, { frayedEnd: true }) +
      flatRibbon([fL, stubL], 32, { frayedEnd: true }) +
      ripThreads([585, 1070], s - ripS);
  }

  const [shX, shY] = shake(s, ripS, 6, 0.25);
  const cam = { s: lerp(1.0, 1.035, sm(0, d, s)), cx: 520, cy: 980, tx: shX, ty: shY, moves: true };
  setFinish(x, cam);
  const whA = s < 0.10 ? clamp(0.8 * (1 - s / 0.10), 0, 0.8) : 0;
  const whRect = whA > 0.002 ? `<rect x="-260" y="-260" width="1600" height="2440" fill="#ffffff" opacity="${op3(whA)}"/>` : "";
  const scene = R.back + j.b.back + j.b.front + j.H.back + j.H.front + n.back + n.front + n.head + ribbonSvg + (n.hands ?? "") + R.front + j.b.hands + R.light;
  return wrapCam(cam, scene) + whRect;
};

// ---------------------------------------------------------------- 25 B: tie25 loop, pull up, pat flat twice; scrap stays in left fist
FR["25B"] = (t, x, s, at) => {
  const rt = t - x.T[24];
  const d = x.f1 - x.f0;
  const tieS = at("tie25");
  const pull0 = tieS + 0.60, pull1 = tieS + 1.00;
  const pat0 = tieS + 1.20; // 75.8
  const R = RD.road("ditch", { t: rt });

  const tieOn = s >= tieS + 0.44; // until then the band itself is laid round his collar
  const tiePull = tieOn ? lerp(0, 0.6, sm(pull0, pull1, s)) : 0;
  const jBreath = 0.14 * (0.5 + 0.5 * Math.sin(rt * 1.45));
  const j = jackAll(
    { x: 250, y: 1630, k: 320, mode: "road", pose: "lap", yaw: 0, breath: jBreath, tie: { on: tieOn, pull: tiePull }, t: rt },
    { expr: "asleep", yaw: 38, pitch: -16 - 5 * tiePull, roll: -48, dy: -4 * tiePull, blink: 1 }
  );

  // Hand path: smooth >= 8 frames per move, pose switch on zero-velocity plateau between pull1 and pat
  const handsAt = (q) => {
    const toCol = sm(0, tieS, q);
    const loopU = sm(tieS, tieS + 0.50, q);
    const pU = sm(pull0, pull1, q);
    const toPat = sm(pull1 + 0.06, pat0 + 0.02, q);
    const pat1 = bell(q, pat0 - 0.04, pat0 + 0.06, pat0 + 0.18);
    const pat2 = bell(q, pat0 + 0.22, pat0 + 0.32, pat0 + 0.44);
    const lClear = sm(pull1, pat0 + 0.25, q);

    let rX, rY, lX, lY;
    if (q < tieS) {
      rX = lerp(435, 392, toCol); rY = lerp(1055, 1095, toCol);
      lX = lerp(535, 428, toCol); lY = lerp(1165, 1150, toCol);
    } else if (q < tieS + 0.50) {
      rX = lerp(392, 380, loopU) + 26 * Math.sin(loopU * Math.PI * 2);
      rY = lerp(1095, 1085, loopU) - 60 * Math.sin(loopU * Math.PI);
      lX = lerp(428, 405, loopU) - 10 * Math.sin(loopU * Math.PI);
      lY = lerp(1150, 1165, loopU) + 34 * Math.sin(loopU * Math.PI);
    } else if (q < pull1) {
      rX = lerp(380, 374, pU); rY = lerp(1085, 1062, pU);
      lX = lerp(405, 402, pU); lY = lerp(1165, 1154, pU);
    } else {
      rX = lerp(374, 412, toPat) - 22 * pat1 - 20 * pat2;
      rY = lerp(1062, 1132, toPat) + 8 * pat1 + 18 * pat2;
      lX = lerp(402, 468, lClear);
      lY = lerp(1154, 1202, lClear);
    }
    // Pose switches on the stationary 2-frame plateau [pull1, pull1 + 0.06] so place & pose never change together
    const rPose = q >= pull1 + 0.03 ? "open" : "pull";
    return { R: { at: [rX, rY], pose: rPose }, L: { at: [lX, lY], pose: "pull" } };
  };

  const nellState = (q, withPast = false) => {
    const h = handsAt(q);
    const pU = sm(pull0, pull1, q);
    const o = {
      x: 760, y: 1660, k: 240, pose: "road",
      lean: 0.8 + 1.6 * pU + 0.4 * Math.sin(q * 2.1),
      handL: h.L,
      handR: h.R,
      head: {
        look: [388, 1105],
        yaw: -8 - 2 * pU,
        tilt: -49 - 2 * pU,
        face: "tender",
        talk: x.talk("L19", x.f0 + q),
      },
      light: { from: [280, 390], a: 0.8 },
      t: x.f0 - x.T[24] + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));

  // Scrap stays in her left fist ALL the time (90 px angled down-right clear against her cream dress); before tie25 long piece hangs from right hand
  const fL = [n.handL[0] + 8, n.handL[1] + 6];
  const fR = [n.handR[0] + 4, n.handR[1] + 6];
  const sw = Math.sin(rt * 3.0) * 6;
  const scrapMid = [fL[0] + 34 + sw * 0.4, fL[1] + 34];
  const scrapEnd = [fL[0] + 64 + sw, fL[1] + 66];
  let ribbonSvg = flatRibbon([fL, scrapMid, scrapEnd], 28, { frayedEnd: true });
  if (!tieOn && s >= tieS) {
    // one loop: from her left fist round his collar to her right hand, the loose end follows her right hand up and gets shorter
    const lu = sm(tieS, tieS + 0.4, s), kn = j.b.at.knot;
    const tail = lerp(400, 190, lu);
    ribbonSvg = flatRibbon([fL, [lerp(fR[0] - 10, kn[0] + 16, lu), lerp(fR[1] + 60, kn[1] + 6, lu)], [lerp(fR[0], kn[0] - 48, lu), lerp(fR[1] + 20, kn[1] - 36, lu)], [lerp(fR[0], kn[0] - 6, lu), lerp(fR[1], kn[1] - 52, lu)], fR], 30, { frayedEnd: false })
      + flatRibbon([fR, [fR[0] + 10, fR[1] + tail * 0.35], [fR[0] - 8 + sw, fR[1] + tail * 0.7], [fR[0] + 4 + sw * 1.4, fR[1] + tail]], 32, { twists: 1.1, phase: 0.7 }) + ribbonSvg;
  } else if (!tieOn) {
    const longEnd = [fR[0] - 12 + sw * 1.4, fR[1] + 430];
    ribbonSvg =
      flatRibbon([fR, [fR[0] + 10 + sw * 0.5, fR[1] + 115], [fR[0] - 10 + sw * 0.9, fR[1] + 245], [fR[0] + 8 + sw * 1.2, fR[1] + 345], longEnd], 34, { twists: 1.3, phase: 0.6 }) +
      ribbonSvg;
  }

  const cam = { s: lerp(1.30, 1.352, sm(0, d, s)), cx: 470, cy: 900, moves: true };
  setFinish(x, cam);
  const scene = R.back + j.b.back + j.b.front + j.H.back + j.H.front + n.back + n.front + n.head + ribbonSvg + (n.hands ?? "") + R.front + j.b.hands + R.light;
  return wrapCam(cam, scene);
};

// ---------------------------------------------------------------- 26 A: head on neck (cheek hand), Jack wakes & laughs
FR["26A"] = (t, x, s, at) => {
  const rt = t - x.T[24];
  const d = x.f1 - x.f0;
  const eyesS = at("eyes26");
  const laughPeak = eyesS + 1.12; // 77.6
  const R = RD.road("ditch", { t: rt });

  // Jack: lids open over 6 pictures, blink once at rain, look up, smile grows into laughing, shoulders shake twice
  const openU = sm(eyesS, eyesS + 6 / 30, s);
  const rainBlink = bell(s, eyesS + 0.28, eyesS + 0.36, eyesS + 0.46);
  const lookUp = sm(eyesS + 0.14, eyesS + 0.78, s);
  const smileU = sm(eyesS + 0.22, laughPeak, s);
  const sh1 = bell(s, laughPeak + 0.08, laughPeak + 0.20, laughPeak + 0.36);
  const sh2 = bell(s, laughPeak + 0.46, laughPeak + 0.58, laughPeak + 0.76);
  const laughShake = sh1 + 0.85 * sh2;
  const shLate = bell(s - 0.08, laughPeak + 0.08, laughPeak + 0.20, laughPeak + 0.36) + 0.85 * bell(s - 0.08, laughPeak + 0.46, laughPeak + 0.58, laughPeak + 0.76);

  let jExpr, jBlink;
  if (s < eyesS) {
    jExpr = "asleep"; jBlink = 1;
  } else if (s < eyesS + 6 / 30) {
    jExpr = { from: "asleep", to: "warm", u: Math.max(0.08, openU) };
    jBlink = 1 - openU;
  } else {
    jExpr = smileU > 0.99 ? "laughing" : { from: "warm", to: "laughing", u: smileU };
    jBlink = rainBlink;
  }

  const j = jackAll(
    { x: 250, y: 1630 - 9 * laughShake, k: 320, mode: "road", pose: "lap", yaw: 0, breath: 0.22 + 0.72 * laughShake, tie: { on: true, pull: 0.6 }, t: rt },
    { expr: jExpr, yaw: lerp(38, 42, lookUp), pitch: lerp(-16, -12, lookUp), roll: lerp(-48, -44, lookUp) + 2.5 * shLate, dy: -4 * shLate, blink: jBlink }
  );

  // Nell: head sits ON neck via handL cheek pose; small tender smile back
  const react = sm(eyesS + 0.40, laughPeak + 0.25, s);
  const nellState = (q, withPast = false) => {
    const rQ = sm(eyesS + 0.40, laughPeak + 0.25, q);
    const o = {
      x: 760, y: 1660, k: 240, pose: "road",
      lean: 0.6 * Math.sin(q * 1.8) + 1.2 * rQ,
      handL: { pose: "cheek" },
      handR: { at: [420 + 6 * rQ, 1330 - 4 * Math.sin(q * 1.6)], pose: "open" },
      head: {
        look: [330, 870],
        tilt: lerp(-2, -6, rQ),
        face: "tender",
        talk: 0,
      },
      light: { from: [280, 390], a: 0.8 },
      t: x.f0 - x.T[24] + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));

  const cam = { s: lerp(1.22, 1.25, sm(0, d, s)), cx: 480, cy: 820, ty: lerp(0, 16, sm(0, d, s)), moves: true };
  setFinish(x, cam);
  const scene = R.back + j.b.back + j.b.front + j.H.back + j.H.front + n.back + n.front + n.head + (n.hands ?? "") + R.front + j.b.hands + R.light;
  return wrapCam(cam, scene);
};

// ---------------------------------------------------------------- 26 B: his POV, smile & rain drops, left hand pulls scrap tight at knot26
FR["26B"] = (t, x, s, at) => {
  const rt = t - x.T[24];
  const d = x.f1 - x.f0;
  const knotS = at("knot26");
  const rise0 = 1.00, rise1 = 1.60; // 79.9 to 80.5 (18 frames)
  const R = RD.road("ditch", { t: rt });

  // Left hand rises 79.9..80.5, pulls down 40 px in 3 pictures at knot26, keeps pulling until cut
  const handLAt = (q) => {
    const br = 3.5 * Math.sin(q * 1.7);
    if (q < rise0) return [900, 1700 + br];
    if (q < rise1) {
      const u = sm(rise0, rise1, q);
      return [lerp(900, 660, u) + 18 * Math.sin(u * Math.PI), lerp(1700, 1290, u)];
    }
    if (q < knotS) {
      const gU = sm(rise1, knotS, q);
      return [660, lerp(1290, 1294, gU)];
    }
    const kU = sm(knotS, knotS + 3 / 30, q);
    const contU = sm(knotS + 3 / 30, d, q);
    const strain = 1.4 * Math.sin(q * 48) * contU;
    return [660 + strain, lerp(1294, 1334, kU) + 18 * contU];
  };

  const scrapAt = (q) => 0.5 * sm(rise1 - 0.16, rise1 + 0.04, q) + 0.5 * sm(knotS, knotS + 3 / 30, q); // her fist takes the end, then the pull
  const widenAt = (q) => 0.62 * bell(q, knotS - 0.02, knotS + 0.14, knotS + 0.50);

  const nellState = (q, withPast = false) => {
    const sc = scrapAt(q);
    const wid = widenAt(q);
    const hL = handLAt(q);
    const face = wid > 0.01 ? { from: "tender", to: "fear", mouth: 0, eyes: wid } : "tender";
    const o = {
      pose: "stand", wear: "bride", x: 540, y: 3920, k: 560,
      handR: { pose: "cheek" },
      handL: { at: hL, pose: "pull" },
      ribbon: { scrap: sc },
      head: {
        look: [540, 2450],
        pitch: -12 + 1.2 * Math.sin(q * 1.5),
        tilt: 1.5 * Math.sin(q * 1.1) - 1.4 * sc,
        face,
        talk: 0.40 * x.talk("L20", x.f0 + q),
      },
      light: { from: [-1500, 1900], a: 0.7 },
      t: x.f0 - x.T[24] + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));
  const scrapU = scrapAt(s);
  const folds = neckTightFolds(n.chin, n.collar, scrapU);
  const drops = faceRainDrops(n.eyes, n.chin, s);
  const rain14 = frontRain14(rt);

  // Enlarged road behind her: scale 1.62 centered at (-720, -140) pushes x=1080 to 1123 and y=0 to -52 -> zero hard edge
  const bg = `<rect x="-260" y="-260" width="1600" height="2440" fill="#10172b"/>`
    + `<g transform="translate(540 175) scale(1.62) translate(-720 -140)">${R.back}${R.front}${R.light}</g>`;
  const cam = { s: lerp(1.0, 1.032, sm(0, d, s)), cx: 540, cy: 900, moves: true };
  setFinish(x, cam);
  return wrapCam(cam, bg + n.back + n.front + n.head + folds + drops + (n.hands ?? "") + rain14);
};

// ---------------------------------------------------------------- board entry
export const HAS = [24, 25, 26];

export function draw(shot, t, x) {
  const f0 = x.f0 ?? x.t0;
  const f1 = x.f1 ?? x.t1;
  const key = `${shot}${x.framing ?? ""}`;
  const F = FR[key];
  if (!F) throw new Error(`legend-gr-scene-f: no picture for ${key}`);
  return F(t, { ...x, f0, f1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
