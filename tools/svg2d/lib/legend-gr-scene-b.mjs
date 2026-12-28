// The Green Ribbon: SHOTS 6, 7, 8 (mirror & kiss on knot, dinner table & finger tipping the room, lunge & strangle).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [6, 7, 8].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), word(id, n), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import * as DN from "./legend-gr-set-dinner.mjs";
import { nell, nellHead } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import { drawTieAndHead } from "./legend-gr-jack-tie.mjs";

const { clamp, lerp, sm, r1 } = GR;
const r3 = (n) => (Math.round(clamp(n, 0, 1) * 1000) / 1000).toFixed(3);
const D2R = Math.PI / 180;
const seg = (s, a, b) => sm(a, b, s);
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / Math.max(1e-4, b - a))) ** 3;
const pulse = (s, a, len, up = 0.06) => (s < a ? 0 : clamp((s - a) / up) * Math.exp((-Math.max(0, s - a - up) / len) * 3));
const pendulum = (dt, freq = 1.65, decay = 2.75) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const shake = (s, a, px = 8, len = 0.25) => {
  if (s < a || s > a + len) return [0, 0];
  const q = clamp(1 - (s - a) / len) ** 1.5;
  return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)];
};
const lampFlick = (t) => 1 + 0.03 * (0.6 * Math.sin(t * 17.3) + 0.4 * Math.sin(t * 31.7 + 1.1));
const n4 = (n) => n.back + n.front + n.head + n.hands;

function camTransform({ s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = {}) {
  const p = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) p.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) p.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) p.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return p.join(" ");
}
const wrapCam = (cam, inner) => {
  const tr = camTransform(cam);
  return tr ? `<g transform="${tr}">${inner}</g>` : inner;
};
const T = (cx, cy, s, g, ox = 540, oy = 960, r = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)}) rotate(${r1(r)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

function remapIds(svg, tag) {
  const local = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  if (!local.size) return svg;
  const u = GR.uid(tag);
  return svg
    .replace(/\bid="([^"]+)"/g, (m, id) => (local.has(id) ? `id="${id}${u}"` : m))
    .replace(/url\(#([^)]+)\)/g, (m, id) => (local.has(id) ? `url(#${id}${u})` : m))
    .replace(/href="#([^"]+)"/g, (m, id) => (local.has(id) ? `href="#${id}${u}"` : m));
}

function splitFront(front, tag) {
  const cut = front.indexOf('<g data-part="lamp">');
  if (cut >= 0) {
    const wrapped = front.startsWith("<g transform=");
    if (wrapped) {
      const openEnd = front.indexOf(">") + 1;
      const open = front.slice(0, openEnd);
      const inner = front.slice(openEnd, -4);
      const icut = inner.indexOf('<g data-part="lamp">');
      if (icut >= 0) return { chairBack: open + inner.slice(0, icut) + "</g>", lampOnly: open + inner.slice(icut) + "</g>" };
    } else {
      return { chairBack: front.slice(0, cut), lampOnly: front.slice(cut) };
    }
  }
  return {
    chairBack: GR.clip("M-260,1380H720V2180H-260Z", remapIds(front, tag)),
    lampOnly: GR.clip("M-260,-260H1340V760H-260Z", front),
  };
}

function jackAll(o, h = {}) {
  const b = jack({ mode: "morning", ...o });
  const H = jackHead({
    x: b.at.headAt[0] + (h.dx ?? 0),
    y: b.at.headAt[1] + (h.dy ?? 0),
    k: o.k,
    mode: o.mode ?? "morning",
    light: -1,
    ...h,
  });
  return { b, H, svg: b.back + b.front + H.back + H.front + b.hands };
}

function setFinish(x, cam) {
  if (!x.finish) return;
  x.finish.cam = cam;
  x.finish.tv = [];
  x.finish.tvFrame = [];
  x.finish.tvLight = null;
}

// ---------------------------------------------------------------- SHOT 6A: MIRROR (morning, both knots on one height)
function draw6A(t, x, s) {
  const d = Math.max(0.2, x.f1 - x.f0);
  const lt = { from: [200, 900], a: 0.6 };
  const l05Start = Math.max(0.05, (x.at("L05") ?? x.f0 + 0.3) - x.f0);
  const l05End = Math.max(l05Start + 0.3, (x.voEnd("L05") ?? x.f0 + 1.05) - x.f0);

  // Subtle tug at his collar on L05; body leads, head follows 0.33 s late
  const tugAt = (q) => seg(q, l05Start - 0.14, l05Start + 0.22) * (1 - 0.35 * seg(q, l05End - 0.1, d));
  const breathAt = (q) => 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / 2.2);

  const nellState = (q, withPast = false) => {
    const br = breathAt(q);
    const late = tugAt(Math.max(0, q - 0.33));
    const o = {
      x: 408 + 2 * br,
      y: 2428, // raised 32 px from staging so both green knots sit on the exact same height in the glass
      k: 240,
      yaw: 6 + 1.5 * tugAt(q),
      pose: "stand",
      lean: 1.2 * tugAt(q) + 0.6 * br,
      handL: null,
      handR: null,
      head: {
        mode: "on",
        yaw: 5 + 3.5 * late,
        tilt: 3 + 2.5 * late + 0.8 * Math.sin(q * 2.1),
        face: "tender",
        look: [705, 815],
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  const tug = tugAt(s);
  const tugHead = tugAt(Math.max(0, s - 0.33));
  const brJ = breathAt(s + 0.4);
  const jackState = (q) => {
    const tg = tugAt(q), bq = breathAt(q + 0.4);
    return {
      x: 712,
      y: 1584, // lowered 24 px so his knot meets her bow on one horizontal line
      k: 270,
      mode: "morning",
      pose: "stand",
      yaw: -6 + 1.8 * tg,
      breath: bq,
      tie: { on: true, loose: 0.06 * tg },
      handR: { at: [676 - 12 * tg, 1086 + 10 * tg - 3 * bq], pose: "collar" },
      light: lt,
      t: x.f0 + q,
    };
  };
  const j = jackAll(
    { ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) },
    {
      expr: { name: "warm", ms: lerp(0.45, -0.12, tug), kn: 0.22 * tug, bi: lerp(0.024, 0.034, tug) },
      yaw: -16 + 4 * tugHead,
      pitch: -2 + 3 * tugHead,
      roll: -1.5 * tugHead,
      look: [0.02, 0.06],
      talk: x.talk("L05", t),
    }
  );

  const R = RM.room("mirrorNear", { t, reflection: j.svg + n4(nl) });
  const cam = { s: lerp(1, 1.04, sm(0, d, s)), cx: 540, cy: 1020, moves: true };
  setFinish(x, cam);
  return wrapCam(cam, R.back + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 6B: KNOT (staged from s6b-new: push6 -> glide 14.05..kiss6 -> eyes to us 15.2)
function draw6B(t, x, s, at) {
  const d = Math.max(0.5, x.f1 - x.f0);
  const pAt = at("push6");
  const kAt = at("kiss6");
  const glide0 = Math.max(pAt + 0.35, kAt - 0.443);
  const eyeTurn0 = kAt + 0.707;
  const lt = { from: [200, 900], a: 0.6 };

  // At push6: hands & knot go 26 px up in 3 frames (0.10 s) with small damped back swing; chin jumps up 6 deg, smile stiffens
  const pushAt = (q) => {
    const up = seg(q, pAt, pAt + 0.10);
    const swing = pendulum(q - (pAt + 0.10), 2.1, 5.2);
    return { up, lift: up - 0.24 * swing, swing };
  };
  const pNow = pushAt(s);
  const uGlide = seg(s, glide0, kAt);
  const br = 0.5 - 0.5 * Math.cos((s * Math.PI * 2) / 2.4);

  const j = jackAll(
    {
      x: lerp(700, 760, uGlide),
      y: lerp(2250 - 26 * pNow.lift, 2230, uGlide) - 2.5 * br,
      k: 640,
      mode: "morning",
      pose: "stand",
      yaw: -8,
      breath: br,
      tie: { on: true, pull: 0.3 * pNow.up },
      light: lt,
      t,
    },
    {
      expr: {
        name: "warm",
        ms: lerp(0.42, -0.08, pNow.up),
        kn: lerp(0.02, 0.26, pNow.up),
        bi: lerp(0.022, 0.032, pNow.up),
        open: lerp(0.88, 0.98, pNow.up),
      },
      yaw: lerp(-20, -18, uGlide),
      pitch: lerp(-6 * pNow.up + 1.6 * pNow.swing, -8, uGlide),
      look: [lerp(-0.18, -0.06, uGlide), lerp(0.28, 0.14, pNow.up)],
    }
  );

  // Nell glides body + head together from s6push into s6kiss (14.05..kiss6); eyes open looking UP AT HIM, never a smile; from 15.2 eyes clearly turn to viewer (middle of both eyes)
  const nellState = (q, withPast = false) => {
    const pq = pushAt(q);
    const ug = seg(q, glide0, kAt);
    const ue = seg(q, eyeTurn0, d - 0.08);
    const bq = 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / 2.4);
    const lookUpX = lerp(640, 800, ug), lookUpY = lerp(500, 300, ug);
    const o = {
      x: lerp(250, 360, ug),
      y: lerp(4290, 4085, ug) - 2 * bq,
      k: 540,
      yaw: 22,
      pose: "stand",
      lean: lerp(0, 10, ug),
      bend: 0,
      handL: { at: [lerp(722, 782, ug), lerp(1235 - 26 * pq.lift, 1240, ug)], pose: "pinch" },
      handR: { at: [lerp(618, 690, ug), lerp(1215 - 26 * pq.lift, 1225, ug)], pose: "pinch" },
      head: {
        mode: "on",
        face: "tender",
        yaw: lerp(24, 38, ug),
        tilt: lerp(-4, -2, ug),
        pitch: lerp(0, 4, ug),
        look: [lerp(lookUpX, 210, ue), lerp(lookUpY, 1095, ue)],
        talk: x.talk("L06", x.f0 + q) * (1 - seg(q, glide0 + 0.12, kAt - 0.08)),
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Knot drawn properly over her hair as she glides into s6kiss: soft dark hair shadow, tie bands into both collar sides, rounded trapezoid with fold line
  const [kx, ky] = j.b.at.knot;
  const [cRx, cRy] = j.b.at.collarR;
  const [cLx, cLy] = j.b.at.collarL;
  const knotOverOp = seg(uGlide, 0.15, 0.55);
  let knotOver = "";
  if (knotOverOp > 0.001) {
    const kg = GR.uid("k6g");
    const ks = GR.uid("k6s");
    const ink = "#0b0918";
    const bandL = `M${r1(kx - 42)},${r1(ky - 26)} Q${r1(kx - 52)},${r1(ky - 42)} ${r1(kx - 58)},${r1(ky - 58)} `
      + `L${r1(kx - 36)},${r1(ky - 64)} Q${r1(kx - 32)},${r1(ky - 46)} ${r1(kx - 28)},${r1(ky - 30)} Z`;
    const bandR = `M${r1(kx + 44)},${r1(ky - 28)} Q${r1(lerp(kx + 44, cLx, 0.55))},${r1(ky - 44)} ${r1(cLx - 50)},${r1(cLy - 54)} `
      + `L${r1(cLx - 46)},${r1(cLy - 16)} Q${r1(lerp(kx + 42, cLx, 0.52))},${r1(ky - 12)} ${r1(kx + 38)},${r1(ky + 8)} Z`;
    const knotTrap = `M${r1(kx - 46)},${r1(ky - 34)} Q${r1(kx + 2)},${r1(ky - 46)} ${r1(kx + 50)},${r1(ky - 34)} `
      + `Q${r1(kx + 58)},${r1(ky - 28)} ${r1(kx + 52)},${r1(ky - 8)} L${r1(kx + 36)},${r1(ky + 34)} `
      + `Q${r1(kx + 28)},${r1(ky + 46)} ${r1(kx + 2)},${r1(ky + 47)} Q${r1(kx - 24)},${r1(ky + 46)} ${r1(kx - 34)},${r1(ky + 34)} `
      + `L${r1(kx - 50)},${r1(ky - 8)} Q${r1(kx - 56)},${r1(ky - 28)} ${r1(kx - 46)},${r1(ky - 34)} Z`;
    const foldSh = `M${r1(kx - 2)},${r1(ky + 44)} Q${r1(kx + 12)},${r1(ky + 12)} ${r1(kx + 8)},${r1(ky - 16)} `
      + `Q${r1(kx + 22)},${r1(ky + 8)} ${r1(kx + 18)},${r1(ky + 42)} Z`;
    const foldHi = `M${r1(kx - 34)},${r1(ky - 24)} Q${r1(kx - 14)},${r1(ky - 30)} ${r1(kx + 4)},${r1(ky - 22)} `
      + `Q${r1(kx - 8)},${r1(ky + 4)} ${r1(kx - 20)},${r1(ky + 26)} Q${r1(kx - 34)},${r1(ky + 2)} ${r1(kx - 34)},${r1(ky - 24)} Z`;
    const foldLine = `M${r1(kx + 2)},${r1(ky + 44)} Q${r1(kx + 6)},${r1(ky + 12)} ${r1(kx - 3)},${r1(ky - 18)}`
      + ` M${r1(kx - 38)},${r1(ky - 10)} Q${r1(kx - 14)},${r1(ky - 4)} ${r1(kx - 2)},${r1(ky - 14)}`;
    knotOver = `<g opacity="${r3(knotOverOp)}"><defs>`
      + `<linearGradient id="${kg}" gradientUnits="userSpaceOnUse" x1="${r1(kx - 54)}" y1="${r1(ky - 40)}" x2="${r1(kx + 56)}" y2="${r1(ky + 46)}">`
      + `<stop offset="0" stop-color="#3c7753"/><stop offset="0.48" stop-color="#25543a"/><stop offset="1" stop-color="#143222"/></linearGradient>`
      + `<radialGradient id="${ks}" gradientUnits="userSpaceOnUse" cx="${r1(kx + 4)}" cy="${r1(ky + 14)}" r="72">`
      + `<stop offset="0" stop-color="#0f070c" stop-opacity="0.520"/><stop offset="0.58" stop-color="#0f070c" stop-opacity="0.220"/><stop offset="1" stop-color="#0f070c" stop-opacity="0.000"/></radialGradient></defs>`
      + `<ellipse cx="${r1(kx + 4)}" cy="${r1(ky + 14)}" rx="68" ry="52" fill="url(#${ks})"/>`
      + `<path d="${bandL}" fill="#1b422d" stroke="${ink}" stroke-width="5.2" stroke-linejoin="round"/>`
      + `<path d="${bandR}" fill="#183a28" stroke="${ink}" stroke-width="5.2" stroke-linejoin="round"/>`
      + `<path d="${knotTrap}" fill="url(#${kg})" stroke="${ink}" stroke-width="5.6" stroke-linejoin="round"/>`
      + `<path d="${foldHi}" fill="#4d8a64" opacity="0.340"/>`
      + `<path d="${foldSh}" fill="#0f261a" opacity="0.460"/>`
      + `<path d="${foldLine}" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round" opacity="0.820"/>`
      + `</g>`;
  }

  const R = RM.room("mirrorNear", { t });
  // Gentle creep centered low so caption (y 170..330) always stays cleanly above Jack's forehead
  const cam = { s: lerp(1.0, 1.025, sm(0, d, s)), cx: 540, cy: 1160, moves: true };
  setFinish(x, cam);

  const scene = R.back + j.svg + nl.back + nl.front + nl.head + knotOver + (nl.hands ?? "");
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 7A: TABLE (dinner across, she turns to window, he looks down at knot)
function draw7A(t, x, s) {
  const d = Math.max(0.2, x.f1 - x.f0);
  const flick = lampFlick(t);
  const D = DN.dinner("across", { t });
  const lt = { from: D.at.bulb, a: 0.85 * flick };
  const br = 0.5 - 0.5 * Math.cos((s * Math.PI * 2) / 2.6);

  // Nell opposite (right chair): body settles first, head turns to window yaw 38 a third of a second later
  // Warm lamp key on Nell matching Jack's warm lamp light (avoid deep dark violet face shadow)
  const ltNell = { from: D.at.bulb, a: 0.26 * flick };
  const turnBody = (q) => seg(q, 0.02, 0.62);
  const turnHead = (q) => seg(Math.max(0, q - 0.33), 0.0, 0.62);
  const nellState = (q, withPast = false) => {
    const tb = turnBody(q), th = turnHead(q);
    const bq = 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / 2.6);
    const o = {
      x: 808 + 5 * tb,
      y: 1968,
      k: 202,
      yaw: lerp(-24, -14, tb),
      pose: "stand",
      lean: -1.5 * tb + 0.7 * bq,
      handL: null,
      handR: null,
      head: {
        mode: "on",
        yaw: lerp(16, 38, th),
        pitch: lerp(3, 6, th),
        tilt: lerp(-2, 3, th),
        face: "tired",
        look: [lerp(420, 1180, th), lerp(820, 740, th)],
      },
      light: ltNell,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Jack front-left (left chair): looks at her, then eyes drop first, then head dips to his knot, right hand lifts toward tie
  const eyeDrop = seg(s, 0.48, 0.78);
  const headDrop = seg(s, 0.68, 1.24);
  const jackState = (q) => {
    const hl = seg(q, 0.72, d);
    const bq = 0.5 - 0.5 * Math.cos(((q + 0.3) * Math.PI * 2) / 2.6);
    return {
      x: 248,
      y: 1336,
      k: 215,
      mode: "dinner",
      pose: "stand",
      yaw: lerp(28, 20, seg(q, 0.5, 1.15)),
      breath: bq,
      handL: null,
      handR: { at: [lerp(312, 290, hl), lerp(1136, 1028, hl)], pose: "open" },
      light: lt,
      t: x.f0 + q,
    };
  };
  const j = jackAll(
    { ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) },
    {
      expr: { name: "warm", ms: lerp(0.08, -0.2, headDrop), kn: 0.22 * headDrop, open: lerp(0.75, 0.88, eyeDrop) },
      yaw: lerp(34, 18, headDrop),
      pitch: lerp(2, 16, headDrop),
      roll: 2.5 * headDrop,
      look: [lerp(0.82, 0.14, eyeDrop), lerp(0.06, 0.86, eyeDrop)],
      light: 1,
    }
  );

  const cam = { s: lerp(1, 1.05, sm(0, d, s)), cx: 430, cy: 960, moves: true };
  setFinish(x, cam);

  // Soft warm lamp bounce tightly on Nell's face so both faces share the same warm lamp light without halo on the wall
  const nFx = nl.at?.chin ? (nl.at.chin[0] - 8) : 795;
  const nFy = nl.at?.chin ? (nl.at.chin[1] - 54) : 824;
  const nGlowId = GR.uid("nl7");
  const nFaceWarm = `<defs><radialGradient id="${nGlowId}" gradientUnits="userSpaceOnUse" cx="${r1(nFx)}" cy="${r1(nFy)}" r="68">`
    + `<stop offset="0" stop-color="#ffd48c" stop-opacity="${r3(0.42 * flick)}"/>`
    + `<stop offset="0.58" stop-color="#e89c4c" stop-opacity="${r3(0.20 * flick)}"/>`
    + `<stop offset="1" stop-color="#e89c4c" stop-opacity="0.000"/></radialGradient></defs>`
    + `<ellipse cx="${r1(nFx)}" cy="${r1(nFy)}" rx="56" ry="68" fill="url(#${nGlowId})"/>`;

  // Table hides BOTH Nell and Jack cleanly below the table edge (y 1150); chair backs behind them stay in D.back
  const seatClip = "M-200,-200H1280V1150H-200Z";
  const nellSeated = GR.clip(seatClip, nl.back + nl.front + nl.head + nFaceWarm);
  const jackSeated = GR.clip(seatClip, j.b.back + j.b.front + j.H.back + j.H.front);
  const scene = D.back
    + nellSeated
    + jackSeated
    + D.table + j.b.hands + D.plates + D.glasses + D.front + D.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 7B: FINGER (loose7 -> eyes -> slip .12 -> tip 0..12)
function draw7B(t, x, s, at) {
  const d = Math.max(0.5, x.f1 - x.f0);
  const l7 = at("loose7");
  const flick = lampFlick(t);

  // Sequence: hand comes under knot -> loose 0..0.5 -> eyes widen first -> slip 0..0.12 -> whole picture tips 0..12 (slow then faster)
  const reachU = seg(s, 0.02, Math.max(0.32, l7 - 0.12));
  const looseU = seg(s, l7 - 0.05, l7 + 0.36);
  const eyeU = seg(s, l7, l7 + 0.24);
  const slipU = seg(s, l7 + 0.16, l7 + 0.50);
  const tipRaw = clamp((s - (l7 + 0.18)) / Math.max(0.25, d - (l7 + 0.18)));
  const tip = 12 * tipRaw * tipRaw * (0.45 + 0.55 * tipRaw);

  const D = DN.dinner("near", { t, lamp: clamp(tip / 12) });
  const lt = { from: D.at.bulb, a: 0.9 * flick };
  const br = (0.5 - 0.5 * Math.cos((s * Math.PI * 2) / 2.2)) * (1 - 0.6 * eyeU);

  // Left hand (with gold ring) slides its index finger directly BEHIND the green knot; other fingers stay clearly in front
  const hx = lerp(668, 566, reachU) + 16 * looseU + 3 * Math.sin(s * 24) * looseU;
  const hy = lerp(1525, 1368, reachU) + 12 * looseU;

  // Keep yaw strictly >= 0 (never crossing -4 where frightened nose flips!); slip: 0 so no red-lined disc is drawn
  const j = drawTieAndHead({
    x: 540,
    y: 2285,
    k: 560,
    mode: "dinner",
    pose: "stand",
    yaw: 0,
    breath: br,
    slip: 0,
    tie: { on: true, loose: 0.5 * looseU },
    handL: { at: [hx, hy], pose: "open" },
    expr: eyeU < 0.01
      ? { name: "warm", ms: -0.14, kn: 0.16, open: 0.82 }
      : { from: { name: "warm", ms: -0.14, kn: 0.16, open: 0.82 }, to: "frightened", u: eyeU },
    headOpts: {
      yaw: lerp(2, 6, slipU),
      pitch: lerp(-3, -10, slipU),
      look: [lerp(-0.15, -0.05, eyeU), lerp(0.86, 0.22, eyeU)],
      light: 1,
    },
    light: lt,
    t,
  });

  // Neck lifts 24 px cleanly above collar; pure darkness (#0b0608) extends behind knot so no thin light shirt bow shows above knot
  const gapPx = 24 * slipU;
  const darkGap = slipU > 0.004
    ? `<path d="M404,1194 Q544,1172 684,1194 Q666,1318 544,1340 Q422,1318 404,1194 Z" fill="#0b0608" opacity="${r3(seg(slipU, 0, 0.25))}"/>`
    : "";
  const liftedHead = gapPx > 0.05
    ? `<g transform="translate(0 ${r1(-gapPx)}) rotate(${r1(2.2 * slipU)} 540 1160)">${j.head}</g>`
    : j.head;

  // Draw ONLY the green knot over his index fingertip (first finger behind knot, other fingers stay in front of tie)
  const kx = j.at.knot[0], ky = j.at.knot[1];
  const tuckOp = seg(reachU, 0.65, 1);
  let knotOverFinger = "";
  if (tuckOp > 0.002) {
    const kClip = `M${r1(kx - 38)},${r1(ky - 36)}H${r1(kx + 36)}L${r1(kx + 28)},${r1(ky + 26)}H${r1(kx - 30)}Z`;
    knotOverFinger = `<g opacity="${r3(tuckOp)}">${GR.clip(kClip, remapIds(j.tie, "k7"))}</g>`;
  }

  // Tip the entire picture clockwise 0 -> 12 deg; gentle zoom + dark oxblood bleed keeps every corner filled
  const cam = { s: lerp(1.01, 1.07, sm(0, d, s)), cx: 540, cy: 980, rot: tip, moves: true };
  setFinish(x, cam);
  const bleed = `<rect x="-360" y="-360" width="1800" height="2640" fill="${GR.M.oxbloodD}"/>`;
  const jLayered = j.shirt + j.collarBehind + darkGap + j.tie + j.collarFront + liftedHead + j.handsSvg;
  return wrapCam(cam, bleed + D.back + jLayered + knotOverFinger + D.light);
}

// ---------------------------------------------------------------- FLYING DINNER PROPS (gravity DOWN in the tipped room)
function flyPos(x0, y0, vx, vy, r0, vr, dt, tipDeg = 12, g = 1850) {
  if (dt <= 0) return { x: x0, y: y0, rot: r0 };
  const rad = tipDeg * D2R;
  const dx = -Math.sin(rad), dy = Math.cos(rad); // room-DOWN vector in SVG coords (down-left)
  const rx = Math.cos(rad), ry = Math.sin(rad);  // room-RIGHT vector
  const downDisp = vy * dt + 0.5 * g * dt * dt;
  return {
    x: x0 + rx * vx * dt + dx * downDisp,
    y: y0 + ry * vx * dt + dy * downDisp,
    rot: r0 + vr * dt,
  };
}

function drawFlyingProps8A(s, p0, p1, p2, tip = 12, land = 0) {
  // land 0..1: in the last pictures every thing glides to the place where 8B begins, so nothing on the table jumps at the cut
  const to = (q, [x, y, rot]) => ({ x: lerp(q.x, x, land), y: lerp(q.y, y, land), rot: lerp(q.rot, rot, land) });
  const dt0 = Math.max(0, s - p0), dt1 = Math.max(0, s - p1), dt2 = Math.max(0, s - p2);
  let out = "";

  // Left plate jumps up on p0, tumbles down-left in the tipped room
  const pl = to(flyPos(220, 825, -45, -340, -14, -105, dt0, tip, 1600), [205, 765, -18]);
  out += DN.plateWhole(pl.x, pl.y, 102, pl.rot);

  // Left wine glass & water splash on p0 (thrown wide to screen-left, clear of her face)
  const gl = to(flyPos(285, 725, -105, -520, 12, 130, dt0, tip, 1650), [322, 592, 34]);
  out += DN.wineGlass(gl.x, gl.y, 96, gl.rot);
  if (dt0 > 0.01) {
    const spL = to(flyPos(265, 645, -135, -600, 14, 48, dt0, tip, 1500), [372, 496, 18]);
    out += DN.waterDrops(spL.x, spL.y, 88, spL.rot);
  }

  // Fork & carrots on p0 (clear to the sides of the table)
  const fk = to(flyPos(315, 675, -120, -560, 18, 160, dt0, tip, 1550), [458, 572, 36]);
  out += DN.fork(fk.x, fk.y, 92, fk.rot);
  for (const [bx, by, vx, vy, r0, vr, end] of [
    [255, 795, -95, -500, 12, -210, [376, 622, 20]],
    [820, 745, 95, -540, -24, 190, [632, 526, -35]],
    [235, 875, -110, -380, 30, 150, [340, 722, 15]],
  ]) {
    const c = to(flyPos(bx, by, vx, vy, r0, vr, dt0, tip, 1750), end);
    out += DN.carrot(c.x, c.y, 36, c.rot);
  }

  // Right plate breaks on p1 -> broken half + 6 shards flying & falling down-left
  if (dt1 <= 0.005) {
    out += DN.plateWhole(915, 985, 104, 18);
  } else {
    const pr = to(flyPos(925, 980, 55, -260, 18, 85, dt1, tip, 1700), [955, 965, 22]);
    out += DN.plateBroken(pr.x, pr.y, 104, pr.rot);
    const shards = [
      [855, 910, -70, -490, -32, -220, 0],
      [900, 935, 30, -560, 16, 185, 1],
      [875, 970, -50, -390, -14, -160, 2],
      [940, 920, 85, -450, 44, 240, 3],
      [1015, 1010, 110, -310, -28, 195, 4],
      [980, 1055, 45, -350, 20, -175, 5],
    ];
    for (const [sx, sy, vx, vy, r0, vr, sh] of shards) {
      const sp = to(flyPos(sx, sy, vx, vy, r0, vr, dt1, tip, 1800), [[842, 856, -42], [892, 900, 22], [860, 948, -18], [930, 872, 55], [1055, 1042, -32], [1008, 1096, 18]][sh]);
      out += DN.shard(sp.x, sp.y, 88, sp.rot, sh);
    }
  }

  // Right wine glass & bread on p1 / p2
  const gr = to(flyPos(850, 1110, 65, -390, 85, 175, dt1, tip, 1750), [885, 1168, 138]);
  out += DN.wineGlass(gr.x, gr.y, 102, gr.rot);
  const brd = to(flyPos(755, 1165, -30, -300, -12, -135, dt1, tip, 1850), [758, 1230, -18]);
  out += DN.bread(brd.x, brd.y, 96, brd.rot);
  if (dt1 > 0.01) {
    const spR = to(flyPos(905, 1075, 95, -470, 52, 65, dt1, tip, 1600), [956, 1138, 62]);
    out += DN.waterDrops(spR.x, spR.y, 92, spR.rot);
  }
  if (dt2 > 0.005 && land < 0.5) {
    const sh2 = flyPos(780, 890, -90, -420, -25, -240, dt2, tip, 1850);
    out += DN.shard(sh2.x, sh2.y, 84, sh2.rot, 2);
  }
  return out;
}

// ---------------------------------------------------------------- SHOT 8A: LUNGE (whole lunge body from 19.55+, glow behind her, ends identically to 8B start at 20.20)
function draw8A(t, x, s, at) {
  const d = Math.max(0.2, x.f1 - x.f0);
  const jAt = at("jump8");
  const arriveS = Math.max(jAt + 0.3, d - 0.033);
  const plMarks = x.marks("plates8").map((q) => q - x.f0);
  const p0 = plMarks[0] ?? 0.30, p1 = plMarks[1] ?? 0.42, p2 = plMarks[2] ?? 0.70;
  const tip = 12;
  const rotDelta = tip - 14;

  const flick = lampFlick(t);
  const D = DN.dinner("over", { t, tip, props: false });
  const lt = { from: D.at.bulb, a: 0.92 * flick };

  // She springs up from her chair with her head upright, flies over the table, head whips down last; from arriveS on the EXACT 8B start
  const lungeU = (q) => clamp(0.05 * seg(q, 0, jAt) + 0.95 * seg(q, jAt, arriveS));
  const nellState = (q, withPast = false) => {
    const u = lungeU(q), ju = clamp(0.05 * seg(q, 0, jAt) + 0.95 * seg(q, jAt, arriveS - 0.1));
    const hPose = u < 0.72 ? "open" : "pull";
    const o = {
      x: lerp(845, 775, u),
      y: lerp(700, 790, u) - 40 * Math.sin(Math.PI * u),
      k: lerp(165, 230, u),
      pose: "lunge",
      jump: ju,
      lean: 0,
      handL: { at: [lerp(690, 322, u), lerp(930, 1310, u)], pose: hPose },
      handR: { at: [lerp(560, 234, u), lerp(900, 1266, u)], pose: hPose },
      head: {
        mode: "side",
        face: "tender",
        ...(ju > 0.995 ? { tilt: 150 } : {}),
        look: [lerp(260, 165, u), lerp(1240, 1140, u)],
        talk: 0,
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));
  // While she still stands behind the table its far edge hides her skirt
  const farEdge = "M-300,-300H1400V980L1080,862Q880,790 700,728L690,1260H-300Z";
  const nellBody = lungeU(s) < 0.3 ? GR.clip(farEdge, nl.back + nl.front) : nl.back + nl.front;

  // Jack's shoulder and chair back from 8B already in the lower-left foreground (reaches exact 8B start state by 20.20)
  const jFg = drawTieAndHead({
    x: 175,
    y: 1740,
    k: 420,
    pose: "table",
    mode: "dinner",
    breath: 0.5 + 0.5 * Math.sin(s * 6.5),
    tie: { on: true, pull: 0.35 * seg(s, d * 0.55, arriveS) },
    expr: "frightened",
    headOpts: {
      yaw: 92,
      pitch: -16,
      expr: { from: "frightened", to: "screaming", u: seg(s, d * 0.40, arriveS) },
      look: [0.55, -0.2],
    },
    light: lt,
    t,
  });

  // Split D.front into chair back and hanging lamp (lamp + lamp glow drawn BEHIND Nell!)
  const { chairBack, lampOnly } = splitFront(D.front, "cb8a");
  const wrapTip = (inner) => `<g transform="rotate(${r1(rotDelta)} 540 960)">${inner}</g>`;
  const props = wrapTip(drawFlyingProps8A(s, p0, p1, p2, tip, seg(s, d - 0.3, d - 0.033)));

  const [sx0, sy0] = shake(s, p0, 8, 0.24);
  const [sx1, sy1] = shake(s, p1, 7, 0.22);
  const cam = {
    s: lerp(0.98, 1.02, sm(0, arriveS, s)),
    cx: 480,
    cy: 1020,
    tx: sx0 + sx1,
    ty: sy0 + sy1,
    moves: true,
  };
  setFinish(x, { ...cam, rot: rotDelta });

  const bleed = `<rect x="-360" y="-360" width="1800" height="2640" fill="${GR.M.oxbloodD}"/>`;
  // Order: set -> lamp + glow BEHIND Nell -> Nell whole body + head + Jack foreground (same wrapTip as 8B) -> chair back -> Nell's hands
  const scene = bleed + D.back + D.table + props + lampOnly + D.light + wrapTip(nellBody + nl.head + jFg.svg) + chairBack + wrapTip(nl.hands);
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 8B: STRANGLE (k2-table, lean 0..9, tip 12..8, cut while pulling)
function draw8B(t, x, s, at) {
  const d = Math.max(0.5, x.f1 - x.f0);
  const gAt = at("grab8");
  const flick = lampFlick(t);

  // Two pulls: first on grab8 (lean 0->5.5, tip 12->10.2), second into the cut (lean 3.2->9, tip 10.4->8)
  const p1 = seg(s, gAt, gAt + 0.52);
  const ease = seg(s, gAt + 0.65, gAt + 1.15);
  const p2 = seg(s, gAt + 1.22, d);
  const pullU = clamp(0.62 * p1 - 0.26 * ease + 0.64 * p2);
  const leanAt = (q) => {
    const a = seg(q, gAt, gAt + 0.52), b = seg(q, gAt + 0.65, gAt + 1.15), c = seg(q, gAt + 1.22, d);
    return 9 * clamp(0.62 * a - 0.26 * b + 0.64 * c);
  };
  const tip = lerp(12, 8, clamp(0.45 * p1 - 0.05 * ease + 0.6 * p2));
  const rotDelta = tip - 14; // s8b & k2-table are staged at tip 14

  const D = DN.dinner("over", { t, tip, props: false });
  const lt = { from: D.at.bulb, a: 0.92 * flick };

  // Painted k2-table props continue falling down in the tipped room from their painted mid-air positions and settle onto the cloth
  const fdt = Math.min(s, 0.58);
  const fGlL = flyPos(322, 592, -14, 110, 34, 65, fdt, 14, 920);
  const fFk = flyPos(458, 572, 18, 95, 36, 90, fdt, 14, 980);
  const fGlR = flyPos(885, 1168, 22, 60, 138, 55, Math.min(s, 0.42), 14, 680);
  const settleProps = `<g transform="rotate(${r1(rotDelta)} 540 960)">`
    + DN.plateWhole(205 - 12 * fdt, 765 + 16 * fdt, 104, -18 - 6 * fdt)
    + DN.plateBroken(955 + 10 * fdt, 965 + 12 * fdt, 108, 22 + 8 * fdt)
    + DN.wineGlass(fGlL.x, fGlL.y, 98, fGlL.rot)
    + DN.waterDrops(372 - 24 * fdt, 496 + 150 * fdt * fdt, 86, 18 + 22 * fdt)
    + DN.fork(fFk.x, fFk.y, 92, fFk.rot)
    + DN.wineGlass(fGlR.x, fGlR.y, 105, fGlR.rot)
    + DN.waterDrops(956 + 16 * fdt, 1138 + 110 * fdt * fdt, 92, 62 + 18 * fdt)
    + DN.bread(758 - 8 * fdt, 1230 + 10 * fdt, 96, -18 - 10 * fdt)
    + DN.shard(842 - 18 * fdt, 856 + 90 * fdt, 86, -42 - 35 * fdt, 0)
    + DN.shard(892 + 12 * fdt, 900 + 85 * fdt, 92, 22 + 28 * fdt, 1)
    + DN.shard(860 - 10 * fdt, 948 + 75 * fdt, 98, -18 - 20 * fdt, 2)
    + DN.shard(930 + 20 * fdt, 872 + 95 * fdt, 72, 55 + 40 * fdt, 3)
    + DN.shard(1055 + 14 * fdt, 1042 + 65 * fdt, 78, -32 - 25 * fdt, 4)
    + DN.shard(1008 + 8 * fdt, 1096 + 55 * fdt, 86, 18 + 20 * fdt, 5)
    + DN.carrot(376 - 22 * fdt, 622 + 165 * fdt, 34, 20 + 60 * fdt)
    + DN.carrot(632 + 15 * fdt, 526 + 185 * fdt, 32, -35 - 70 * fdt)
    + DN.carrot(340 - 16 * fdt, 722 + 120 * fdt, 34, 15 + 45 * fdt)
    + `</g>`;

  // Nell staged as s8b (k2-table): lean 0..9, hands pull his knot, upside-down head talks L08, hair trails via past
  const nellState = (q, withPast = false) => {
    const lq = leanAt(q), pq = lq / 9;
    const hLate = leanAt(Math.max(0, q - 0.33)) / 9;
    const o = {
      x: 775 + 14 * pq,
      y: 790 - 10 * pq,
      k: 230,
      pose: "lunge",
      jump: 1,
      lean: lq,
      handL: { at: [322 + 12 * pq, 1310 - 12 * pq], pose: "pull" },
      handR: { at: [234 + 10 * pq, 1266 - 12 * pq], pose: "pull" },
      head: {
        mode: "side",
        face: "tender",
        tilt: 150 + 5 * hLate + 2.5 * pendulum(q - gAt - 0.33, 1.5, 2.8),
        look: [165, 1140],
        talk: x.talk("L08", x.f0 + q),
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Jack staged as s8b: tie tightens with each pull; subtle pivot tremor around neck makes his raised free hand shake visibly
  const handShakeDeg = 0.72 * (0.65 * Math.sin(s * 44) + 0.35 * Math.sin(s * 69 + 1.2));
  const j = drawTieAndHead({
    x: 175 + 10 * pullU,
    y: 1740 - 12 * pullU,
    k: 420,
    pose: "table",
    mode: "dinner",
    breath: 0.5 + 0.5 * Math.sin(s * 8.5),
    tie: { on: true, pull: 0.35 + 0.6 * pullU },
    expr: "frightened",
    headOpts: {
      yaw: 92 - 4 * pullU,
      pitch: -16 - 5 * pullU + 1.2 * Math.sin(s * 39),
      expr: "screaming",
      look: [0.55, -0.2],
    },
    light: lt,
    t,
  });
  const jShaken = `<g transform="rotate(${r1(handShakeDeg)} 240 1310)">${j.svg}</g>`;

  // Split D.front into chair back (behind her hands, in front of Jack) and hanging lamp (top)
  const { chairBack, lampOnly: lampTop } = splitFront(D.front, "cb8b");

  const [sx, sy] = shake(s, gAt, 8, 0.25);
  const cam = { s: lerp(1.02, 1.07, sm(0, d, s)), cx: 480, cy: 1020, tx: sx, ty: sy, moves: true };
  setFinish(x, { ...cam, rot: rotDelta });

  // Exact layer order: set -> her body -> her head -> him -> chair back in front of him -> her hands -> lamp & light
  const wrapTip = (inner) => `<g transform="rotate(${r1(rotDelta)} 540 960)">${inner}</g>`;
  const bleed = `<rect x="-360" y="-360" width="1800" height="2640" fill="${GR.M.oxbloodD}"/>`;
  const scene = bleed + D.back + D.table + settleProps + lampTop + D.light
    + wrapTip(nl.back + nl.front + nl.head + jShaken)
    + chairBack
    + wrapTip(nl.hands);
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- board entry
const FR = { "6A": draw6A, "6B": draw6B, "7A": draw7A, "7B": draw7B, "8A": draw8A, "8B": draw8B };
export const HAS = [6, 7, 8];

export function draw(shot, t, x) {
  const key = `${shot}${x.framing ?? ""}`;
  const F = FR[key];
  if (!F) throw new Error(`legend-gr-scene-b: no picture for shot ${key}`);
  const f0 = x.f0 ?? x.t0;
  return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
