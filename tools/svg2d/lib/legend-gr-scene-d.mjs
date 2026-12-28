// The Green Ribbon: SHOTS 16-19 (the bend & scissors grip, eyes open & the snip, carpet fall & head reveal, hair parts & eyes open).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, props, light). HAS = [16, 17, 18, 19].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), word(id, n), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { nell, nellHead } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import * as PR from "./legend-gr-props.mjs";

const { clamp, lerp, sm, r1, line, swell, fill, curve, hash } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;

const bell = (u, a, pk, b) => (u <= a || u >= b ? 0 : u < pk ? sm(a, pk, u) : 1 - sm(pk, b, u));
const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const shake = (q, at, px = 8, len = 0.25) => {
  if (q < at || q > at + len) return [0, 0];
  const a = clamp(1 - (q - at) / len) ** 1.6;
  return [a * px * Math.sin((q - at) * 92 + 0.8), a * px * 0.78 * Math.cos((q - at) * 79)];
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

// Copied from legend-gr-scene-t.mjs: clean 10 px chair-back TV rim without dots, left chair arm clip, TV cabinet mask
const TV_FRAME_POLY = "M858,1208L1250,1042L1390,1048L1390,1640L1080,1640L900,1650L868,1678Z";
const leftChairArm = (chairFront) => GR.clip("M-60,1650H360V1960H-60Z", chairFront);

function cleanChairWingRim(chairBack, tvA) {
  const dottedRe = /<path\b[^>]*fill="#9cc4f2"[^>]*\/><path\b[^>]*fill="#cfe4fc"[^>]*\/><path\b[^>]*fill="#47250f"[^>]*\/><path\b[^>]*fill="#9cc4f2"[^>]*\/><path\b[^>]*fill="#9cc4f2"[^>]*\/>/;
  const spine = [
    [752, 1020], [776, 1095], [797, 1180], [803, 1220],
    [785, 1345], [765, 1450], [758, 1507], [748, 1565],
  ];
  const sample = (u) => {
    const f = clamp(u, 0, 1) * (spine.length - 1), i = Math.min(spine.length - 2, Math.floor(f)), k = f - i;
    return [lerp(spine[i][0], spine[i + 1][0], k), lerp(spine[i][1], spine[i + 1][1], k)];
  };
  const widthAt = (y) => (y < 1180
    ? lerp(2.0, 10.0, sm(1030, 1180, y))
    : y > 1450
      ? lerp(10.0, 2.0, sm(1450, 1560, y))
      : 10.0 + 0.6 * Math.sin(((y - 1180) / 270) * Math.PI));
  const outBand = [], inBand = [], outCore = [], inCore = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = sample(u), pa = sample(Math.max(0, u - 0.03)), pb = sample(Math.min(1, u + 0.03));
    const tx = pb[0] - pa[0], ty = pb[1] - pa[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L, w = widthAt(p[1]);
    outBand.push([p[0] - nx * 6, p[1] - ny * 6]);
    inBand.push([p[0] + nx * w, p[1] + ny * w]);
    outCore.push([p[0] - nx * 4, p[1] - ny * 4]);
    inCore.push([p[0] + nx * (w * 0.42), p[1] + ny * (w * 0.42)]);
  }
  const poly = (pts) => `M${pts.map(([px, py]) => `${r1(px)},${r1(py)}`).join("L")}Z`;
  const fidB = GR.uid("wrb"), fidC = GR.uid("wrc");
  const cleanRim = `<defs>`
    + `<filter id="${fidB}" x="-45%" y="-10%" width="190%" height="120%"><feGaussianBlur stdDeviation="3.0"/></filter>`
    + `<filter id="${fidC}" x="-45%" y="-10%" width="190%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter>`
    + `</defs>`
    + `<path d="${poly([...outBand, ...inBand.reverse()])}" fill="#9cc4f2" opacity="${r3(clamp(0.92 * tvA))}" filter="url(#${fidB})"/>`
    + `<path d="${poly([...outCore, ...inCore.reverse()])}" fill="#dceeff" opacity="${r3(clamp(0.54 * tvA))}" filter="url(#${fidC})"/>`;
  return dottedRe.test(chairBack) ? chairBack.replace(dottedRe, cleanRim) : chairBack;
}

function glintStar(x, y, r, strength, col = "#eaf3ff") {
  if (strength <= 0.03) return "";
  const R = r * (0.45 + 0.55 * strength), s = R * 0.16;
  const d = `M${r1(x)} ${r1(y - R)}Q${r1(x + s)} ${r1(y - s)} ${r1(x + R * 0.85)} ${r1(y)}`
    + `Q${r1(x + s)} ${r1(y + s)} ${r1(x)} ${r1(y + R)}`
    + `Q${r1(x - s)} ${r1(y + s)} ${r1(x - R * 0.85)} ${r1(y)}`
    + `Q${r1(x - s)} ${r1(y - s)} ${r1(x)} ${r1(y - R)}Z`;
  return fill(d, col, clamp(strength * 0.92))
    + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R * 0.22)}" fill="#ffffff" opacity="${r3(clamp(strength))}"/>`;
}

// ---------------------------------------------------------------- SHOT 16: A BEND & B KNOT
function drawShot16(t, x) {
  const s = t - x.t0; // continuous shot time across 16 A and 16 B (zero jump at framing cut)
  const sw0 = x.mark("swing16") - x.t0;
  const gr0 = x.mark("grip16") - x.t0;
  const l14At = (x.at("L14") ?? x.t0 + 1.1) - x.t0;
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Continuous movement functions over the whole shot
  const pullAt = (q) => clamp(0.24 + 0.06 * sm(0, l14At + 0.4, q) + 0.18 * sm(l14At + 0.65, gr0 + 0.35, q), 0.2, 0.52);
  const breathAt = (q) => 0.35 + 0.35 * Math.sin(q * 1.9 + 0.4);
  const gripAt = (q) => sm(gr0, gr0 + 10 / 30, q);

  const nellHandsAt = (q) => {
    const dp = pullAt(q) - 0.30;
    const settle = 2.5 * Math.sin(q * 2.1);
    return {
      L: [547 + 16 * dp + settle * 0.5, 1453 - 14 * dp],
      R: [360 - 16 * dp - settle * 0.5, 1453 - 14 * dp],
    };
  };

  // 16 A has handR: null and no scissors; 16 B brings up the kneel-pose right fist + its own scissors at grip16
  const jackState = (q) => {
    const h = nellHandsAt(q);
    return {
      x: 660, y: 1960, k: 430, pose: "chair", mode: "tv",
      breath: breathAt(q),
      handR: null,
      tie: { on: true, pull: pullAt(q), left: h.R, right: h.L },
      light, t: x.t0 + q,
    };
  };

  const jb = jack({ ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) });
  // Head follows body 0.33 s later
  const pLate = pullAt(Math.max(0, s - 0.33));
  const brLate = breathAt(Math.max(0, s - 0.33));
  const jh = jackHead({
    x: 300 - 4 * (pLate - 0.30),
    y: 930 - 9 * (pLate - 0.30) - 4 * brLate,
    k: 470,
    yaw: 35 - 2 * (pLate - 0.30),
    pitch: -20 - 3 * (pLate - 0.30),
    roll: -20 + 2.4 * (pLate - 0.30),
    mode: "tv", expr: "asleep", blink: 1, light: -1,
  });

  // Nell's head swings in from behind her shoulder at screen right, passes his face, back once, hangs still at his ear
  const swingAngle = (q) => {
    const a0 = -0.48;
    if (q <= sw0) return a0 + 0.025 * Math.sin(q * 3.0);
    const dt = q - sw0, dec = 2.15, w = 5.35;
    const osc = Math.exp(-dec * dt) * (Math.cos(w * dt) + (dec / w) * Math.sin(w * dt));
    const idle = 0.012 * Math.sin(dt * 1.9) * sm(1.2, 2.0, dt);
    return a0 * osc + idle;
  };

  const nellState = (q, withPast = false) => {
    const pq = pullAt(q), h = nellHandsAt(q);
    const ang = swingAngle(q);
    const R_pend = 422; // neck (652, 513) to staged resting head centre (646, 935)
    const hx = 646 - Math.sin(ang) * R_pend;
    const hy = 513 + Math.cos(ang) * R_pend;
    const hTilt = 158 - ang * (180 / Math.PI) * 0.72;
    const hYaw = clamp(24 - ang * 18, 12, 44); // strictly outside forbidden 50..82 range
    const o = {
      x: 652 + 4 * (pq - 0.30),
      y: 1560, // fixed so chair back R.mid always covers straight lower dress edge
      k: 350,
      pose: "bend", bend: 1,
      lean: 1.5 + 3.2 * (pq - 0.24) + 0.6 * Math.sin(q * 2.1),
      handL: { at: h.L, pose: "pull" },
      handR: { at: h.R, pose: "pull" },
      head: {
        mode: "side",
        x: hx, y: hy,
        yaw: hYaw, tilt: hTilt,
        face: "tender",
        look: [265, 895],
        talk: x.talk("L14", x.t0 + q),
      },
      ribbon: { drop: 0.46 },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // 16 B only: kneel-pose right fist with its own scissors (s16b2 in d.mjs), rising 160 px over 10 pictures at grip16;
  // blade end masked cleanly behind Jack's green tie; glint rides that blade
  let fistBlock = "";
  if (x.framing === "B") {
    const riseU = gripAt(s);
    const dy = lerp(160, 0, riseU);
    const kf = jack({ x: 270, y: 2214, k: 430, pose: "kneel", mode: "tv", grip: true, light, t });
    const kfDefs = (kf.back.match(/<defs>[\s\S]*?<\/defs>/) || [""])[0];
    const fsId = GR.uid("fs");
    const fistLayer = `<clipPath id="${fsId}"><path d="M-80,1400H640V1716H440V2300H-80Z"/></clipPath>`
      + `<g transform="translate(0 ${r1(dy)})"><g clip-path="url(#${fsId})">${kf.hands}</g></g>`;

    let bladeGlint = "";
    const glintU = sm(gr0 + 0.08, gr0 + 0.54, s);
    const glintA = bell(s, gr0 + 0.06, gr0 + 0.32, gr0 + 0.58) * tvA;
    if (glintA > 0.03) {
      // Exact cutting edge of the kneel-pose scissors blade (local 333.3,-1256.1 -> 600,-1285 at x=270,y=2214,scale=0.43)
      const bx0 = 413.3, by0 = 1673.9 + dy;
      const bx1 = 528.0, by1 = 1661.5 + dy;
      const gx = lerp(bx0, bx1, glintU);
      const gy = lerp(by0, by1, glintU);
      bladeGlint = line(`M${r1(bx0)},${r1(by0)}L${r1(bx1)},${r1(by1)}`, "#dceeff", 3.5, glintA * 0.55)
        + glintStar(gx, gy, 42, glintA);
    }

    const tieM = jb.front.match(/<clipPath id="[^"]*ctb"><path d="([^"]+)"\/><\/clipPath>/);
    if (tieM) {
      const tmId = GR.uid("tm");
      fistBlock = kfDefs
        + `<mask id="${tmId}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="2400" height="3200">`
        + `<rect x="-400" y="-400" width="2400" height="3200" fill="#ffffff"/>`
        + `<g transform="translate(660 1960) scale(0.43)"><path d="${tieM[1]}" fill="#000000" stroke="#000000" stroke-width="14"/></g>`
        + `</mask>`
        + `<g mask="url(#${tmId})">${fistLayer + bladeGlint}</g>`;
    } else {
      fistBlock = kfDefs + fistLayer + bladeGlint;
    }
  }

  // Camera: 16 A pushes 1.00 -> 1.05 toward her mouth at his ear; 16 B starts at staged 1.75 on (440, 1330) -> 1.82
  let cam;
  if (x.framing === "B") {
    const sF = t - (x.f0 ?? x.t0), dF = Math.max(0.1, (x.f1 ?? x.t1) - (x.f0 ?? x.t0));
    const uB = sm(0, dF, sF);
    const zoom = lerp(1.75, 1.82, uB);
    const fx = lerp(440, 426, uB), fy = lerp(1330, 1362, uB);
    cam = { s: zoom, cx: fx, cy: fy, tx: 540 - fx, ty: 960 - fy, moves: true, s0: 1.75, fx0: 440, fy0: 1330 };
  } else {
    const dA = Math.max(0.1, (x.f1 ?? x.t1) - (x.f0 ?? x.t0));
    cam = { s: lerp(1, 1.05, sm(0, dA, s)), cx: 470, cy: 960, moves: true };
  }

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [TV_FRAME_POLY];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  // Layer order: R.back -> Nell body (covered at bottom by chair back!) -> clean R.mid -> R.tv -> leftChairArm -> Jack -> Jack hands -> Nell head & hands -> 16 B fist (masked behind tie) & glint -> R.light
  const scene = R.back + nl.back + nl.front + cleanChairWingRim(R.mid, tvA) + R.tv + leftChairArm(R.chairFront)
    + jb.back + jb.front + jh.back + jh.front + jb.hands
    + nl.head + nl.hands + fistBlock + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 17: A EYES OPEN & B THE CUT
function eyeCatchlights(at, strength) {
  if (strength <= 0.05 || !at) return "";
  let out = "";
  for (const pt of [at.eyeL, at.eyeR]) {
    if (!pt) continue;
    const [ex, ey] = pt;
    out += `<ellipse cx="${r1(ex + 7)}" cy="${r1(ey - 7)}" rx="6.5" ry="5" transform="rotate(-14 ${r1(ex + 7)} ${r1(ey - 7)})" fill="#ffffff" opacity="${r3(0.96 * strength)}"/>`
      + `<circle cx="${r1(ex - 7)}" cy="${r1(ey + 6)}" r="3.2" fill="#d9ebff" opacity="${r3(0.88 * strength)}"/>`;
  }
  return out;
}

function tvSnowBackdrop(tEnv, tvA) {
  const tick = Math.floor(tEnv * 24);
  const gid = GR.uid("tsg");
  let out = `<defs><radialGradient id="${gid}" cx="50%" cy="46%" r="74%">`
    + `<stop offset="0%" stop-color="#b8d6fc" stop-opacity="${r3(0.96 * tvA)}"/>`
    + `<stop offset="52%" stop-color="#608ad8" stop-opacity="${r3(0.88 * tvA)}"/>`
    + `<stop offset="100%" stop-color="#1e315e" stop-opacity="0.96"/>`
    + `</radialGradient></defs><rect x="-120" y="-120" width="1320" height="2160" fill="url(#${gid})"/>`;
  // Scanlines + drifting snow bands & crisp static flecks (all driven strictly by tEnv so they freeze solid for .4 s)
  let bright = "", mid = "", dark = "", scan = "";
  for (let y = 0; y < 1920; y += 16) scan += `M-60,${y}H1140`;
  out += `<path d="${scan}" stroke="#0c152e" stroke-width="5" opacity="0.2"/>`;
  const rollY = ((tEnv * 140) % 1920 + 1920) % 1920;
  out += `<rect x="-60" y="${r1(rollY - 220)}" width="1200" height="260" fill="#dceeff" opacity="${r3(0.18 * tvA)}"/>`;
  for (let i = 0; i < 230; i++) {
    const sx = hash(i * 13.7 + tick * 1.31) * 1160 - 40;
    const sy = hash(i * 29.3 + tick * 2.17) * 2000 - 40;
    const w = 10 + hash(i * 7.1 + tick * 0.73) * 44;
    const h = 4 + hash(i * 19.1 + tick * 0.41) * 9;
    const seg = `M${r1(sx)},${r1(sy)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`;
    const m = i % 3;
    if (m === 0) bright += seg;
    else if (m === 1) mid += seg;
    else dark += seg;
  }
  out += `<path d="${bright}" fill="#f2f8ff" opacity="${r3(0.68 * tvA)}"/>`
    + `<path d="${mid}" fill="#9dc2f2" opacity="${r3(0.48 * tvA)}"/>`
    + `<path d="${dark}" fill="#1a2a54" opacity="0.32"/>`;
  // Floating dust motes in the TV light (also driven strictly by tEnv)
  let dust = "";
  for (let i = 0; i < 36; i++) {
    const bx = hash(i * 41.3 + 5) * 1120 - 20;
    const by = hash(i * 53.7 + 9) * 1960 - 20;
    const dx = Math.sin(tEnv * (0.8 + hash(i * 3.1) * 0.9) + i) * 24;
    const dy = -((tEnv * (18 + hash(i * 5.3) * 26) + i * 71) % 240);
    const r = 2.4 + hash(i * 11.9) * 4.8;
    const x = bx + dx, y = ((by + dy) % 1960 + 1960) % 1960 - 20;
    dust += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#e3f0ff" opacity="${r3((0.28 + 0.45 * hash(i * 17.3)) * tvA)}"/>`;
  }
  return out + dust;
}

// Huge 260 px wide black tailor blade crossing at pivot (540, 1150) with cold sharpened steel edge
function macroBlade(pivotX, pivotY, deg, side, tvA) {
  const g = side; // -1 = left-going blade (front), +1 = right-going blade (back)
  const w = 260;
  // Local coords: pivot at (0,0), tip extends to -Y (-940), handle tang to +Y (+920), cutting edge along x = 0
  const body = curve([
    [0, -940], [g * 54, -760], [g * 142, -460], [g * 228, -140],
    [g * w, 120], [g * (w * 0.92), 540], [g * (w * 0.78), 960],
    [g * 18, 960], [0, 320], [0, -320],
  ], true);
  const bevel = curve([
    [0, -940], [g * 26, -740], [g * 44, -420], [g * 48, -40],
    [g * 36, 360], [g * 14, 720], [0, 720], [0, -320],
  ], true);
  const spineHi = curve([[g * 42, -740], [g * 124, -440], [g * 204, -130], [g * 238, 120]], false);
  const edgeLine = `M0,-940L0,760`;
  const innerLine = curve([[g * 32, -700], [g * 54, -380], [g * 62, 0], [g * 46, 380]], false);
  return `<g transform="translate(${r1(pivotX)} ${r1(pivotY)}) rotate(${r1(deg)})">`
    + fill(body, "#0c0a12")
    + fill(bevel, "#1d2233", 0.78)
    + line(innerLine, "#2e3c5c", 3.5, 0.55 * tvA)
    + line(spineHi, "#4a6494", 5.5, 0.42 * tvA)
    + line(edgeLine, "#a9cef8", 6.5, clamp(0.88 * tvA))
    + line(edgeLine, "#eef7ff", 2.4, clamp(0.95 * tvA))
    + line(body, GR.E.ink, 7, 0.96)
    + `</g>`;
}

function drawShot17(t, x) {
  const f0 = x.f0 ?? x.t0, f1 = x.f1 ?? x.t1, s = t - f0, d = Math.max(0.05, f1 - f0);

  if (x.framing === "A") {
    const opAt = x.mark("open17") - f0;
    const opU = sm(opAt, opAt + 0.08, s);
    const tvA = tvFlicker(t);
    const R = RM.room("chairNear", { t });
    // Eyes 1.25x as big as "frightened" (open 1.32 * 1.25 = 1.65)
    const wideExpr = { name: "frightened", open: 1.65, low: -0.15, iris: 0.56, kn: 0.58, bi: 0.058 };
    const expr = opU < 0.02 ? "asleep" : opU > 0.98 ? wideExpr : {
      from: "asleep",
      to: "frightened",
      u: opU,
    };
    const H = jackHead({
      x: 520,
      y: 900 - 10 * opU,
      k: 1250,
      yaw: 20,
      pitch: -14 + 2 * opU,
      roll: -14 + 1.8 * opU,
      mode: "tv",
      expr: opU > 0.85 ? wideExpr : expr,
      blink: 1 - opU,
      light: -1,
    });
    const cam = { s: lerp(1.0, 1.06, sm(0, d, s)), cx: 520, cy: 840, moves: true };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = [];
      x.finish.tvFrame = [];
      x.finish.tvLight = { from: [1080, 1300], a: tvA * 0.85 };
    }
    const bg = `<g transform="translate(540 960) scale(2) translate(-300 -800)">${R.back + cleanChairWingRim(R.mid, tvA)}</g>`;
    return wrapCam(cam, bg + H.back + H.front + eyeCatchlights(H.at, opU * tvA));
  }

  // Framing B: THE CUT — 2-picture snip, then snow, dust and flicker stand still for .4 s
  const snAt = x.mark("SNIP") - f0;
  const cutDur = 2 / 30;
  const cutEnd = snAt + cutDur;
  const freezeEnd = cutEnd + 0.40;
  const tEnv = s < cutEnd ? t : s < freezeEnd ? f0 + cutEnd : t - 0.40;
  const tvA = tvFlicker(tEnv);

  const R = RM.room("tvGlass", { t: tEnv });
  const tvBg = `<g transform="translate(540 960) scale(3) translate(-540 -960)">${R.back + (R.mid ?? "")}</g>`
    + tvSnowBackdrop(tEnv, tvA);

  // Blades cross at (540, 1150); before SNIP they open 4 degrees wider and tremble, then shut in 2 pictures at SNIP
  const preOpen = sm(0.08, snAt - 0.02, s);
  const snipU = clamp((s - snAt) / cutDur);
  const tremor = s < snAt
    ? (Math.sin(s * 68) * 1.1 + Math.sin(s * 113 + 0.7) * 0.5) * (0.35 + 0.65 * preOpen)
    : 0;
  const openDeg = s < snAt
    ? lerp(22, 26, preOpen) + tremor
    : lerp(26, -1.5, snipU * snipU * (3 - 2 * snipU));

  // Ribbon stretched edge-to-edge across open jaws at y = 760: stretches tauter and hums (2 px shiver) before SNIP;
  // after SNIP both cut ends recoil cleanly 60 px beside the closed blades, never lying over a blade
  const cutU = sm(snAt, snAt + 0.10, s);
  const ribY = 760;
  let ribPre = "", ribPost = "";
  if (cutU < 0.01) {
    const humEnv = sm(0.05, snAt - 0.05, s);
    const humY = Math.sin(s * 78) * 2.0 * humEnv;
    const ribW = lerp(120, 110, preOpen);
    ribPre = `<g transform="translate(0 ${r1(humY)})">`
      + PR.ribbonTaut({ a: [-100, ribY], b: [1180, ribY], w: ribW, cut: 0, t: tEnv }).svg
      + `</g>`;
  } else {
    // Closed blade outer edges at y ~ 736 (left) and y ~ 784 (right) sit near x = 398 and x = 696;
    // cut ends stop 60 px beside them (left maxX ~ 338, right minX ~ 756) and sit behind the blades during recoil
    const gapL = 203 * cutU;
    const gapR = 222 * cutU;
    const curl = 24 * cutU;
    const bounce = Math.sin(clamp((s - snAt) / 0.20) * Math.PI * 1.5) * Math.exp(-Math.max(0, s - snAt) * 9) * 10;
    const leftPts = [
      [-100, ribY + 4 * cutU],
      [40, ribY + 8 * cutU],
      [165 - gapL * 0.18, ribY - 2 * cutU + bounce * 0.4],
      [280 - gapL * 0.50, ribY - curl * 0.55 + bounce * 0.8],
      [540 - gapL, ribY - curl + bounce * 0.5],
    ];
    const rightPts = [
      [540 + gapR, ribY + curl - bounce * 0.5],
      [800 + gapR * 0.50, ribY + curl * 0.55 - bounce * 0.8],
      [915 + gapR * 0.18, ribY + 2 * cutU - bounce * 0.4],
      [1040, ribY - 8 * cutU],
      [1180, ribY - 4 * cutU],
    ];
    ribPost = PR.ribbonLoose({ pts: leftPts, w: 120, t: tEnv, ends: "straight" }).svg
      + PR.ribbonLoose({ pts: rightPts, w: 120, t: tEnv, ends: "straight" }).svg;
  }

  // Crisp steel flash right on the 2-frame snip
  const snipFlash = bell(s, snAt - 0.01, snAt + 0.03, snAt + 0.11);
  const spark = snipFlash > 0.03 ? glintStar(540, ribY, 120, snipFlash, "#ffffff") : "";

  // Rivet at crossing (540, 1150)
  const rivet = `<circle cx="540" cy="1150" r="30" fill="#171926" stroke="${GR.E.ink}" stroke-width="6"/>`
    + `<circle cx="540" cy="1150" r="16" fill="#2c334a" stroke="#7da3d9" stroke-width="3" opacity="${r3(0.85 * tvA)}"/>`
    + `<path d="M528,1144L552,1156" stroke="#0c0a12" stroke-width="4.5" stroke-linecap="round"/>`;

  // Slight push before snip, hard 2-frame kick on SNIP, dead stillness during the .4 s freeze
  const [jx, jy] = s < cutEnd ? shake(s, snAt, 11, cutDur + 0.02) : [0, 0];
  const pushU = s < cutEnd ? sm(0, cutEnd, s) : 1;
  const cam = { s: lerp(1.0, 1.045, pushU), cx: 540, cy: 960, tx: jx, ty: jy, moves: s < cutEnd };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [540, 960], a: tvA * 0.72, r: 780 };
  }

  // Pre-snip: ribbon sandwiched between blades; post-snip: ribPost behind both blades so zero ribbon lies over a blade
  const scene = tvBg
    + ribPost
    + macroBlade(540, 1150, openDeg, 1, tvA)
    + ribPre
    + macroBlade(540, 1150, -openDeg, -1, tvA)
    + rivet + spark;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 18: A FALL & B HEAD
// Exact resting ribbon path on carpetLow (matches k6-carpet 113,1693 -> 620,1613; shared by 18 A and 18 B)
const RIBBON_REST_18 = [
  [113, 1693],
  [190, 1736],
  [276, 1702],
  [358, 1662],
  [440, 1676],
  [528, 1628],
  [620, 1613],
];

// Behind the armchair in carpetLow (s18foot in d.mjs): Nell's own slump body clipped at x = 396 so only hem and bare foot emerge on the carpet
function slumpedFoot(light, t) {
  const nFoot = nell({
    x: 330, y: 690, k: 92, pose: "slump", head: "off",
    handL: [330, 665], crawl: 0, miss: 0, light, t,
  });
  const ftId = GR.uid("ft");
  // soft out of the chair's shadow, no cut edge
  return `<linearGradient id="${ftId}g" gradientUnits="userSpaceOnUse" x1="398" y1="0" x2="478" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>`
    + `<mask id="${ftId}" maskUnits="userSpaceOnUse" x="396" y="400" width="400" height="400"><rect x="396" y="400" width="400" height="400" fill="url(#${ftId}g)"/></mask>`
    + `<g mask="url(#${ftId})">${nFoot.back + nFoot.front}</g>`;
}

// Carpet dust burst on thud18 (jumping up from the rug pile and drifting in TV light)
function carpetDustJump(q, thAt, tvA) {
  if (q < thAt - 0.02) return "";
  const dt = Math.max(0, q - thAt);
  let out = "";
  for (let i = 0; i < 30; i++) {
    const bx = 40 + hash(i * 19.7 + 3) * 860;
    const by = 1480 + hash(i * 31.3 + 7) * 340;
    const dur = 0.85 + hash(i * 11.1) * 0.95;
    const u = clamp(dt / dur);
    if (u >= 1) continue;
    const peak = 48 + hash(i * 23.9) * 145;
    const arc = 4 * u * (1 - u);
    const driftX = (hash(i * 43.1) - 0.5) * 90 * u;
    const x = bx + driftX, y = by - peak * arc;
    const r = (2.2 + hash(i * 7.7) * 4.2) * (1 - 0.4 * u);
    const op = clamp(Math.sin(u * Math.PI) * (0.4 + 0.5 * hash(i * 13.3)) * tvA);
    out += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#c8dffb" opacity="${r3(op)}"/>`;
  }
  return out;
}

// One foreground copper hair strand trembling in the TV light during the last .5 s of 18 B
function tremblingStrand(q, stAt, tvA) {
  const u = sm(stAt, stAt + 0.14, q);
  if (u <= 0.01) return "";
  const vib = u * (Math.sin((q - stAt) * 31) * 0.65 + Math.sin((q - stAt) * 53 + 1.1) * 0.35);
  const pts = [
    [352, 1344],
    [402 + 2.5 * vib, 1384 - 3.2 * vib],
    [464 + 4.8 * vib, 1418 - 6.0 * vib],
    [526 + 6.5 * vib, 1446 - 7.8 * vib],
    [572 + 7.5 * vib, 1468 - 5.2 * vib],
  ];
  const d = curve(pts, false);
  const hi = curve(pts.map(([px, py]) => [px, py - 2.5]), false);
  return line(d, GR.E.ink, 9.5, 0.92)
    + line(d, "#b84414", 5.8, 0.96)
    + line(hi, "#f0904c", 2.4, 0.85)
    + line(hi, "#b7d6fa", 2.2, clamp(0.75 * tvA * u));
}

function drawShot18(t, x) {
  const f0 = x.f0 ?? x.t0, f1 = x.f1 ?? x.t1, s = t - f0, d = Math.max(0.1, f1 - f0);
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: R.at?.tvLight?.from ?? [1100, 1300], a: tvA };

  if (x.framing === "A") {
    const thAt = x.mark("thud18") - f0;
    const dtTh = Math.max(0, s - thAt);
    const shiver = s >= thAt ? Math.exp(-dtTh * 4.5) * Math.sin(dtTh * 58) : 0;
    const tvShiver = clamp(tvA * (1 + 0.38 * shiver), 0.35, 1.35);
    const [sx, sy] = shake(s, thAt, 10, 0.30);

    // Ribbon floats down from top in three slow swings, turns, and settles onto exact RIBBON_REST_18 (zero jump into 18 B)
    const uFall = sm(thAt + 0.06, d - 0.18, s);
    const rem = 1 - uFall;
    const swingX = Math.sin(uFall * Math.PI * 3) * rem * 165;
    const dropY = -1080 * (rem ** 1.35);
    const turn = Math.sin(uFall * Math.PI * 3 + 0.6) * rem * 0.85;
    const cT = Math.cos(turn), sT = Math.sin(turn);
    const cx0 = 366, cy0 = 1665;
    const pts = RIBBON_REST_18.map(([px, py], i) => {
      const rx = px - cx0, ry = py - cy0;
      const flutter = Math.sin(uFall * Math.PI * 6 - i * 0.95) * rem * 32;
      const tx = cx0 + rx * cT - ry * sT * 0.65 + swingX;
      const ty = cy0 + rx * sT * 0.28 + ry * (0.45 + 0.55 * uFall) + dropY + flutter;
      return [tx, ty];
    });
    const rib = PR.ribbonLoose({ pts, w: 54, t });
    const shOp = sm(0.55, 1.0, uFall) * 0.48;
    const ribShadow = shOp > 0.02
      ? `<ellipse cx="${r1(366 + swingX * 0.25)}" cy="1682" rx="${r1(240 + 40 * rem)}" ry="${r1(36 + 18 * rem)}" fill="#08030a" opacity="${r3(shOp)}"/>`
      : "";

    // View carpetLow 1.4x framed so RIBBON_REST_18 lies right across x ~ 240..920 around y ~ 1400
    const zoom = lerp(1.40, 1.44, sm(0, d, s));
    const focusX = 366, focusY = 1653;
    const cam = {
      s: zoom, cx: focusX, cy: focusY,
      tx: (540 - focusX) + sx, ty: (1400 - focusY) + sy,
      moves: true, s0: 1.40, fx0: focusX, fy0: focusY,
    };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = [];
      x.finish.tvFrame = [];
      x.finish.tvLight = { from: light.from, a: tvShiver };
    }
    const shiverGlow = Math.abs(shiver) > 0.03
      ? `<rect x="-200" y="-200" width="1480" height="2320" fill="#8cb8f5" opacity="${r3(Math.abs(shiver) * 0.16)}" style="mix-blend-mode:screen"/>`
      : "";
    return wrapCam(cam, R.back + (R.mid ?? "") + ribShadow + rib.svg + carpetDustJump(s, thAt, tvShiver) + shiverGlow + (R.light ?? ""));
  }

  // Framing B: HEAD (k6-carpet as staged) + ribbon at exact RIBBON_REST_18 + drop18 scissors + hem & bare foot + strand18 tremor
  const drAt = x.mark("drop18") - f0;
  const stAt = x.mark("strand18") - f0;
  const dtDr = s - drAt;

  // Jack small behind, 40 px lower so caption "ended" / "right here." clears his hair; head follows drop18 0.33 s later
  const headLate = sm(drAt + 0.27, drAt + 0.65, s);
  const jBody = jack({
    x: 713, y: 765, k: 150, pose: "stand", yaw: 0, mode: "tv",
    breath: 0.4 + 0.35 * Math.sin(s * 2.5),
    handL: { at: [720, 567], pose: "cup" },
    light, t,
  });
  const jHead = jackHead({
    x: jBody.at.headAt[0], y: jBody.at.headAt[1], k: 150,
    mode: "tv", expr: "frightened",
    pitch: 12 + 5 * headLate,
    roll: -1.5 * headLate,
    light: -1,
  });

  // Ribbon lying STILL at exact 113,1693 -> 620,1613 (identical to end of 18 A)
  const rib = PR.ribbonLoose({ pts: RIBBON_REST_18, w: 54, t });
  const ribShadow = `<ellipse cx="366" cy="1684" rx="250" ry="34" fill="#08030a" opacity="0.46"/>`;

  // Scissors drop into front right corner (handles ~930, 1640, cleanly inside frame) at drop18 and bounce once
  let scSvg = "";
  const fallDur = 0.25, bDur = 0.20;
  if (dtDr >= 0) {
    let scX = 786, scY = 1692, scLen = 490, scRot = -19, scOpen = 0.22, shScale = 1, dustB = "";
    if (dtDr < fallDur) {
      const u = clamp(dtDr / fallDur), u2 = u * u;
      scX = lerp(690, 786, u);
      scY = lerp(800, 1692, u2);
      scLen = lerp(140, 490, u);
      scRot = lerp(-52, -14, u);
      scOpen = lerp(0.06, 0.14, u);
      shScale = 0.35 + 0.65 * u2;
    } else if (dtDr < fallDur + bDur) {
      const ub = clamp((dtDr - fallDur) / bDur);
      const hop = 4 * ub * (1 - ub);
      scX = 786 + 6 * ub;
      scY = 1692 - 44 * hop;
      scRot = -14 - 5 * ub - 6 * hop;
      scOpen = 0.14 + 0.08 * ub + 0.06 * hop;
      shScale = 1 - 0.15 * hop;
      dustB = carpetDustJump(dtDr, fallDur, tvA * 0.55);
    }
    const sc = PR.scissors({ x: scX, y: scY, len: scLen, rot: scRot, open: scOpen, light });
    const scSh = `<ellipse cx="${r1(scX)}" cy="${r1(Math.min(1735, scY + 28))}" rx="${r1(210 * shScale)}" ry="${r1(32 * shScale)}" fill="#070309" opacity="${r3(0.45 * shScale)}"/>`;
    scSvg = scSh + sc.svg + dustB;
  }

  // Nell's head on the carpet, eyes shut; last .5 s: one hair strand trembles
  const stU = sm(stAt, stAt + 0.16, s);
  const microHair = stU * 0.014 * Math.sin((s - stAt) * 26);
  const headState18 = (q, withPast = false) => {
    const o = {
      x: 420, y: 1380, k: 470, yaw: 10, tilt: -65,
      hair: "floor", hairOver: 0.72 - (q >= stAt ? microHair : 0),
      face: "tired", lids: 1, ribbon: "none", ground: 1545, light, t: f0 + q,
    };
    if (withPast) o.past = (dt) => headState18(Math.max(0, q - dt), false);
    return o;
  };
  const h = nellHead(headState18(s, true));

  const [bx, by] = shake(dtDr, fallDur, 4, 0.14);
  const cam = { s: lerp(1.0, 1.03, sm(0, d, s)), cx: 450, cy: 1380, tx: bx, ty: by, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: light.from, a: tvA };
  }

  const scene = R.back + slumpedFoot(light, t) + (R.mid ?? "")
    + jBody.back + jBody.front + jHead.back + jHead.front + jBody.hands
    + h.back + h.front + tremblingStrand(s, stAt, tvA)
    + ribShadow + rib.svg + scSvg + (R.light ?? "");
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 19: A HAIR & B FACE
function drawShot19(t, x) {
  const sShot = t - x.t0; // continuous shot time across 19 A and 19 B (zero jump in hairOver, lids, face, talk!)
  const f0 = x.f0 ?? x.t0, f1 = x.f1 ?? x.t1, sF = t - f0, dF = Math.max(0.1, f1 - f0);
  const hAt = x.mark("hair19") - x.t0;
  const eAt = x.mark("eyes19") - x.t0;
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: R.at?.tvLight?.from ?? [1100, 1300], a: tvA };

  // hairOver slides 0.72 -> 0.20 in three distinct staggered waves along hair19 (strands part one after another)
  const hairOverAt = (q) => {
    const w1 = sm(hAt, hAt + 0.32, q);
    const w2 = sm(hAt + 0.36, hAt + 0.68, q);
    const w3 = sm(hAt + 0.72, hAt + 1.06, q);
    return lerp(0.72, 0.20, 0.32 * w1 + 0.36 * w2 + 0.32 * w3);
  };
  // Eyes snap open from lids 1 -> 0 in 3 pictures (0.10 s) at eyes19;
  // speaks like shot 34 in scene h (face: "tender" when awake, talk drives lips, closed in pauses and after voEnd)
  const lidsAt = (q) => 1 - sm(eAt, eAt + 0.10, q);
  const voEnd16 = (x.voEnd("L16") ?? x.t1) - x.t0;

  const isB = x.framing === "B";
  const baseX = 540;
  const baseY = isB ? 1000 : 1080;
  const baseK = isB ? 860 : 640;
  const baseYaw = isB ? 8 : 10;
  const baseTilt = isB ? -67 : -65;
  const groundY = isB ? 1290 : 1300;
  const targetLook = isB ? [1000, 200] : [900, 300];

  const headState19 = (q, withPast = false) => {
    const aw = q >= eAt;
    const tk = aw && q <= voEnd16 ? x.talk("L16", x.t0 + q) : 0;
    const rock = tk * 1.15 * Math.sin(q * 23) + 0.35 * Math.sin(q * 1.8);
    const gazeU = sm(eAt, eAt + 0.14, q);
    const look = [lerp(720, targetLook[0], gazeU), lerp(580, targetLook[1], gazeU)];
    const o = {
      x: baseX,
      y: baseY + tk * 2.8,
      k: baseK,
      yaw: baseYaw,
      tilt: baseTilt + rock,
      hair: "floor",
      hairOver: hairOverAt(q),
      face: aw ? "tender" : "tired",
      lids: lidsAt(q),
      talk: tk,
      look,
      ribbon: "none",
      ground: groundY,
      light,
      t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => headState19(Math.max(0, q - dt), false);
    return o;
  };
  const h = nellHead(headState19(sShot, true));

  // Ribbon resting beside her on the carpet in 19 A (below head, matching state table)
  const rib19A = !isB
    ? `<ellipse cx="420" cy="1668" rx="310" ry="38" fill="#08030a" opacity="0.44"/>`
      + PR.ribbonLoose({
        pts: [[95, 1672], [205, 1718], [320, 1676], [435, 1630], [545, 1650], [665, 1598], [775, 1584]],
        w: 68, t,
      }).svg
    : "";

  const cam = isB
    ? { s: lerp(1.0, 1.05, sm(0, dF, sF)), cx: 540, cy: 1000, moves: true }
    : { s: lerp(1.0, 1.04, sm(0, dF, sF)), cx: 540, cy: 1080, moves: true };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: light.from, a: tvA };
  }

  const bg = isB
    ? `<g transform="translate(540 960) scale(1.25) translate(-540 -1150)">${R.back + (R.mid ?? "")}</g>`
    : R.back + (R.mid ?? "");
  return wrapCam(cam, bg + h.back + h.front + rib19A + (R.light ?? ""));
}

// ---------------------------------------------------------------- board entry
const SHOTS = { 16: drawShot16, 17: drawShot17, 18: drawShot18, 19: drawShot19 };
export const HAS = [16, 17, 18, 19];

export function draw(shot, t, x) {
  const F = SHOTS[shot];
  if (!F) throw new Error(`legend-gr-scene-d: no picture for shot ${shot}`);
  return F(t, x);
}
