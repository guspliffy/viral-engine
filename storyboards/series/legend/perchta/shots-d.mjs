// Shots 18-22 (64.46-92.16 s): board builder D. Contract: /tmp/claude-0/perchta/BOARD-CONTRACT.md. Spec: SHOT-SPEC.md shots 18-22.
//   18 Leni's rescue (a out of bed, b window, c bowl hugged, d bowl up)   19 Perchta eats and taps (a weigh, b eat, c tap, d leave)
//   20 the morning (S4 kitchen)   21 the straw reveal   22 the prints to camera (S5 house)
import { L, S, P, PH, lerp, clamp, n, hash, INK, E, ramp, seg, pulse, breath, blinkAt, cam, camFace, pushK, fin, out, W, H } from "./pe-kit.mjs";

const f1 = (v) => Math.round(v * 10) / 10;
// set point -> screen through a set camera {x,y,z}; k is px per cm in the set
const sp = (c, x, y, k = 0) => S.camPt(c, { x, y, k });
// a window of a given length: 0 before a, 1 after b (linear) / eased
const lerpA = (a, b, u) => a + (b - a) * u;
const dark = (a) => `<rect width="${W}" height="${H}" fill="#0a0812" opacity="${f1(clamp(a) * 100) / 100}"/>`;
const clipOut = (id, poly) => `<clipPath id="${id}"><path fill-rule="evenodd" clip-rule="evenodd" d="M-3000,-3000 H5000 V5000 H-3000 Z M${poly.map((p) => p.join(",")).join(" L")} Z"/></clipPath>`;

// the bedroom for shots 18-19 (window open from 65.7: the cold wash fades in with st.window)
function room(c, t, st = {}) { return S.bedroom(c, t, { light: "moonBedWindowOpen", ...st }); }

// ================================================================================================================ SHOT 18
// 18a 64.46-65.36 out of bed | 18b 65.36-66.56 at the window | 18c 66.56-67.16 bowl hugged | 18d 67.16-70.36 bowl up, facing Perchta
export function shot18(x) {
  const t = x.t, u = x.u;
  if (t < 65.36) return s18a(x);
  if (t < 66.56) return s18b(x);
  if (t < 67.16) return s18c(x);
  return s18d(x);
}

function s18a(x) {
  const t = x.t, u = x.u;
  const c = { x: 540, y: 1690, z: 1.6 + 0.04 * ramp(u, 0, 0.9) };
  const b = room(c, t, { light: "moonBed", window: 0 });
  const sit = t < 64.9;
  const bx = 505, by = 2175, bk = 5.55;
  // the first step carries her out and a little to the right
  const stepU = sit ? 0 : seg(t, 64.9, 65.36);
  const p = sp(c, bx + 40 * stepU, by + (sit ? 0 : 24), bk);
  const lh = P.leni({ x: p.x, y: p.y, k: p.k, pose: "out-of-bed", part: sit ? "sit" : "step", light: "moon", blink: blinkAt(u, [0.55]), breatheT: 1.4 }, t);
  const face = { x: lh.anchors.head[0], y: lh.anchors.head[1], r: 120 };
  return out(fin(b.svg + lh.svg, 0.34), [face]);
}

function s18b(x) {
  const t = x.t, u = x.u;
  const wopen = seg(t, 65.45, 65.82);
  const c = { x: 850, y: 1240, z: 2.0 + 0.08 * ramp(u, 0, 1.2) };
  const b = room(c, t, { window: wopen, puff: ramp(t, 65.72, 65.9) * (1 - ramp(t, 66.3, 66.56)) });
  const p = sp(c, 830, 1493, 3.6);
  const reach = 0.35 + 0.65 * seg(t, 65.82, 66.2) - 0.25 * seg(t, 66.3, 66.56);
  const lh = P.leni({ x: p.x, y: p.y, k: p.k, pose: "window-reach", reach, light: "moon" }, t);
  return out(fin(b.svg + lh.svg, 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 110 }]);
}

function s18c(x) {
  const t = x.t;
  const c = { x: 850, y: 1330, z: 2.0 + 0.08 * ramp(x.u, 0, 3) };
  const b = room(c, t, { window: 1 });
  const p = sp(c, 824, 1493, 3.6);
  const lh = P.leni({ x: p.x, y: p.y, k: p.k, pose: "turn", light: "moon" }, t);
  return out(fin(b.svg + lh.svg, 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 110 }]);
}

function s18d(x) {
  const t = x.t, u = x.u;
  const c = { x: 830, y: 1330, z: 2.5 + 0.1 * ramp(t, 67.16, 70.36) };
  const b = room(c, t, { window: 1 });
  const say = t < 68.8 ? "here" : "please";
  const sink = 6 * pulse(t, 69.1, 69.7);
  const lh = P.leni({ x: 270, y: 2082 + 6 * pulse(t, 69.2, 69.7), k: 9.17, pose: "bowl-up", say, sink, light: "moon", blink: say === "please" ? blinkAt(u, [3.6]) : undefined }, t);
  const wide = seg(t, 67.2, 67.5) * (1 - seg(t, 68.0, 68.3));
  const pe = PH.perchta({ x: 1114, y: 2427, k: 10, flip: -1, pose: "bowl-arrives", light: "moon", eyeOpen: 0.95 + 0.15 * wide, sniff: pulse(t, 68.4, 69.2) * 0.9 + 0.2, headNod: -10 + 6 * seg(t, 67.8, 68.4) }, t);
  return out(fin(b.svg + lh.svg + pe.svg, 0.34), [{ x: 291, y: 890, r: 130 }, { x: 820, y: 760, r: 150 }]);
}

// ================================================================================================================ SHOT 19..22 (later)
// ================================================================================================================ SHOT 19
export function shot19(x) {
  const t = x.t;
  if (t < 73.16) return s19a(x);
  if (t < 75.96) return s19b(x);
  if (t < 77.16) return s19c(x);
  return s19d(x);
}
function s19a(x) {
  const t = x.t, u = x.u;
  const c = { x: 800, y: 1360, z: 1.7 + 0.05 * ramp(u, 0, 2.8) };
  const b = room(c, t, { window: 1 });
  const lp = sp(c, 520, 1545, 3.6), pp = sp(c, 790, 1545, 3.6);
  const lh = P.leni({ x: lp.x, y: lp.y, k: lp.k, pose: "the-wait", stage: "pinch", light: "moon", tremble: 0.3 }, t);
  const grab = 1 - seg(t, 70.36, 70.9);
  const look = t < 71.6 ? 0 : t < 72.1 ? seg(t, 71.6, 72.1) : 1 - seg(t, 72.4, 72.9);
  const pe = PH.perchta({ x: pp.x, y: pp.y, k: pp.k * 1.0, flip: -1, pose: "weigh", light: "moon", knife: "belt", handPoseL: "H5", handPoseR: "H5",
    handL: { lat: 10, f: 20 + 8 * grab, h: 86 + 28 * grab }, handR: { lat: -10, f: 20 + 8 * grab, h: 86 + 28 * grab }, bowl: { lat: 0, f: 20 + 8 * grab, h: 86 + 28 * grab, tilt: 0 },
    headTurn: 25 - 55 * look, headNod: 8 * (1 - look) }, t);
  return out(fin(b.svg + lh.svg + pe.svg, 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 90 }, { x: pp.x, y: pp.y - 540, r: 110 }]);
}
function s19b(x) {
  const t = x.t, u = x.u;
  const c = { x: 760, y: 1330, z: 3 };
  const b = room(c, t, { window: 1 });
  let pose, k = 14, X0, Y0, o = {};
  if (t < 75.4) {
    pose = "eat-slurp"; const tilt = -50 * seg(t, 73.95, 74.3) * (1 - seg(t, 75.0, 75.3));
    const nose = t < 73.95 ? 1 : 0;
    o = { bowl: { hf: 1, df: lerpA(10, 13.5, seg(t, 73.95, 74.3)), dh: lerpA(-2.5, 4.5, seg(t, 73.95, 74.3)), tilt }, cheek: 0.2 + 0.8 * pulse(t, 74.2, 75.2) * 1.6, headNod: lerpA(26, 14, seg(t, 73.95, 74.3)) };
    if (t < 73.95) { pose = "eat"; o = { bowl: { hf: 1, df: lerpA(14, 10, seg(t, 73.16, 73.45)), dh: -2.5, tilt: 0 }, headNod: lerpA(8, 26, seg(t, 73.16, 73.45)) }; }
    X0 = 540 - 14 * 64; Y0 = 1000 + 14 * 157;
  } else { pose = "eat-lick"; X0 = 540; Y0 = 1000 + 14 * 166; o = { tongue: pulse(t, 75.55, 75.8) }; }
  const pe = PH.perchta({ x: X0, y: Y0, k, pose, light: "moon", ...o }, t);
  return out(fin(b.svg + pe.svg, 0.34), [{ x: 540, y: 1000, r: 200 }]);
}
function s19c(x) {
  const t = x.t;
  const c = { x: 1010, y: 1250, z: 2.6 };
  const b = room(c, t, { window: 1 });
  const s = b.screen;
  const sp2 = P.sepp({ x: s.seppPillow.x, y: s.seppPillow.y, k: s.seppPillow.k, pose: "the-tap", light: "moon" }, t);
  const lift = clamp((Math.abs(t - 76.56) - 0.075) / 0.25);   // tip on the gap 76.485-76.635 (tick), lifted either side
  const pe = PH.perchta({ x: 178 + 18 * lift, y: 1272 - 22 * lift, k: 7.5, pose: "tap", light: "moon" }, t);
  return out(fin(b.svg + (sp2.pillow || "") + sp2.svg + (sp2.over || "") + pe.svg, 0.34), [{ x: sp2.anchors.head[0], y: sp2.anchors.head[1], r: 110 }]);
}
function s19d(x) {
  const t = x.t;
  const c = { x: 650, y: 1290, z: 1.35 };
  const door = seg(t, 76.9, 77.4) * (1 - seg(t, 78.0, 78.4));
  const b = room(c, t, { window: 1, door, latch: 1 - seg(t, 78.3, 78.4) });
  const walk = seg(t, 77.16, 78.05);
  const p = sp(c, lerpA(900, 640, walk), lerpA(1560, 1500, walk), 3.6);
  const D = { x: 432, y: 880, w: 295, h: 549 }, a = clamp(door) * 1.15, x2 = D.x + D.w * Math.cos(a), dh = 38 * Math.sin(a);
  const slab = [[D.x, D.y], [x2, D.y - dh], [x2, D.y + D.h + dh], [D.x, D.y + D.h]].map(([qx, qy]) => { const q = sp(c, qx, qy); return [q.x, q.y]; });
  const pe = PH.perchta({ x: p.x, y: p.y, k: p.k, pose: "leave", light: "moon" }, t);
  const bp = sp(c, 780, 1540, 3.6);
  const bowl = S.bowl(bp.x, bp.y, bp.k, { state: "clean" });
  const per = door > 0.02 ? `${clipOut("cl19", slab)}<g clip-path="url(#cl19)">${pe.svg}</g>` : (t < 78.1 ? pe.svg : "");
  return out(fin(b.svg + bowl + per, 0.34), []);
}

// ================================================================================================================ SHOT 20 / 21 (S4 kitchen, sunMorning)
// the kitchen camera is solved from where Sepp's head must land on screen (spec px) at a given zoom
function kitchenScene(t, z, headTo, o = {}) {
  const kit = (c) => S.kitchen(c, t, { light: "sunMorning", tableBowl: null, sillBowl: null, ...(o.kit || {}) });
  const SX = o.sx ?? 740, SY = 1470;
  // pass 1: where is his head at cam (SX, 1100, z)?
  const c0 = { x: SX, y: 1100, z }, q0 = sp(c0, SX, SY, 4.1);
  P.resetIds(); const r0 = P.sepp({ x: q0.x, y: q0.y, k: q0.k, pose: o.pose || "morning", light: "warm" }, t);
  const c = { x: SX + (r0.anchors.head[0] - headTo[0]) / z, y: 1100 + (r0.anchors.head[1] - headTo[1]) / z, z };
  P.resetIds();
  return { c, k: kit(c), SX, SY };
}
export function shot20(x) {
  const t = x.t, u = x.u, z = 4.3 + 0.13 * ramp(u, 0, x.dur);
  const { c, k, SX, SY } = kitchenScene(t, z, [560, 720]);
  const q = sp(c, SX, SY, 4.1), ql = sp(c, SX - 100, SY, 4.1);
  const yawn = pulse(t, 79.0, 79.8), scratch = pulse(t, 80.2, 80.8);
  const se = P.sepp({ x: q.x, y: q.y, k: q.k, pose: "morning", light: "warm", mouth: yawn > 0.05 ? "wide" : "rest", talk: 0, eyeOpen: 1 - 0.8 * yawn, reachUp: scratch, blink: blinkAt(u, [1.9]) }, t);
  const lh = P.leni({ x: ql.x, y: ql.y, k: ql.k, pose: "seated-supper", light: "warm", lean: lerpA(7, -2, seg(t, 79.4, 79.9)), breatheT: 1.5 }, t);
  const tb = sp(c, SX, 1392, 5.09);
  const bowl = S.bowl(tb.x, tb.y, tb.k, { state: "full" });
  // Mama's arm comes in from the right and sets the spoon beside the bowl (79.4)
  const arm = seg(t, 79.0, 79.4) - seg(t, 79.6, 80.0);
  const ax = 1180 - 330 * arm, ay = tb.y - 150 - 20 * arm;
  const mamaArm = `<g><path d="M1140,${f1(ay - 150)} L${f1(ax + 30)},${f1(ay - 30)} L${f1(ax - 10)},${f1(ay + 36)} L1140,${f1(ay + 10)} Z" fill="#8a4a62" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="${f1(ax - 30)}" cy="${f1(ay + 8)}" rx="44" ry="32" fill="#e9b89a" stroke="${INK}" stroke-width="4"/><ellipse cx="${f1(ax - 112)}" cy="${f1(ay + 24)}" rx="52" ry="18" fill="#cbb08a" stroke="${INK}" stroke-width="4" transform="rotate(-12 ${f1(ax - 112)} ${f1(ay + 24)})"/></g>`;
  return out(fin(k.svg + lh.svg + se.svg + bowl + (arm > 0.02 ? mamaArm : ""), 0.28), [{ x: 560, y: 860, r: 200 }]);
}
export function shot21(x) {
  const t = x.t, u = x.u;
  if (t < 82.66) {
    const z = 5.9 + 0.15 * ramp(u, 0, 1.5);
    const { c, k, SX, SY } = kitchenScene(t, z, [540, 800], { pose: "bowl-push" });
    const q = sp(c, SX, SY, 4.1);
    const push = seg(t, x.WD("L19", "not"), x.WD("L19", "not") + 0.5);
    const se = P.sepp({ x: q.x, y: q.y, k: q.k, pose: "bowl-push", light: "warm", blink: blinkAt(t, [82.2]) }, t);
    const tb = sp(c, SX + 10 + 90 * push, 1392 + 12 * push, 5.09);
    return out(fin(k.svg + se.svg + S.bowl(tb.x, tb.y, tb.k, { state: "full" }), 0.28), [{ x: 540, y: 800, r: 240 }]);
  }
  // the insert: a flat close-up of the suit front at 30 px/cm (36 cm across), no rig; sunMorning light from screen-left
  const ph = t - 82.66, zz = 1 + 0.1 * clamp(ph / 1.7), bob = 6 * Math.sin(t / 1.6 * Math.PI * 2);
  const SU = "#e2453c", SS = "#b52d33", BT = "#fff0d2", BS = "#efc993", GI = "#7d1d36";
  let g = `<rect x="-300" y="-400" width="1680" height="2700" fill="${SU}"/>`;
  g += `<rect x="-300" y="-400" width="480" height="2700" fill="#f0603f" opacity="0.5"/>`;
  g += `<rect x="780" y="-400" width="600" height="2700" fill="${SS}" opacity="0.5"/><rect x="930" y="-400" width="450" height="2700" fill="${SS}" opacity="0.5"/><rect x="-300" y="-400" width="150" height="2700" fill="${SS}" opacity="0.35"/>`;
  for (const fy of [150, 520, 880, 1230, 1580, 1900]) g += `<path d="M-300,${fy} Q300,${fy + 60} 540,${fy + 24} T1380,${fy - 36}" fill="none" stroke="${SS}" stroke-width="12" opacity="0.5" stroke-linecap="round"/><path d="M-300,${fy + 16} Q300,${fy + 76} 540,${fy + 40} T1380,${fy - 20}" fill="none" stroke="#f26a4a" stroke-width="6" opacity="0.4"/>`;
  g += `<rect x="470" y="-400" width="140" height="2700" fill="#cf3b38" stroke="${INK}" stroke-width="5"/><path d="M470,-400 V2300 M610,-400 V2300" stroke="${SS}" stroke-width="6"/>`;
  g += `<ellipse cx="540" cy="1050" rx="12" ry="100" fill="${GI}" stroke="${INK}" stroke-width="4"/>`;
  const stalk = (ang, shown) => `<g transform="translate(540,1050) rotate(${ang})"><rect x="-13" y="${-shown}" width="26" height="${shown}" rx="3" fill="#ffd23f" stroke="${INK}" stroke-width="7"/><path d="M6,${-shown + 10} V-6" stroke="#c9983a" stroke-width="7"/><path d="M-6,${-shown} l-10,-30 M8,${-shown} l16,-26" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/></g>`;
  g += stalk(30, 300);
  if (t >= 83.7) g += stalk(52, 54 + 6 * seg(t, 83.7, 83.78));
  for (const by of [700, 1400]) g += `<circle cx="540" cy="${by}" r="54" fill="${BT}" stroke="${INK}" stroke-width="6"/><circle cx="540" cy="${by + 5}" r="49" fill="none" stroke="${BS}" stroke-width="8" opacity="0.8"/><circle cx="522" cy="${by - 12}" r="7.5" fill="${GI}"/><circle cx="558" cy="${by - 12}" r="7.5" fill="${GI}"/><ellipse cx="540" cy="${by + 14}" rx="26" ry="11" fill="${INK}" opacity="0.12"/>`;
  return out(fin(`<g transform="translate(0,${f1(bob)})">${cam(zz, 540, 1050, g)}</g>`, 0.18), []);
}

// ================================================================================================================ SHOT 22 (S5 house)
export function shot22(x) {
  const t = x.t, u = x.u;
  const push = ramp(t, 84.4, 89.4), cz = lerp(1, 1.12, E(push)), c = { x: 540, y: lerp(960, 1090, E(push)), z: cz };
  const h = S.houseOut(c, t, { prints: 0 });
  // all 8 prints redrawn here: the lib's pressed-in stamp (no ink, inner shade, dark crescent, white lit rim) but deeper shade and less squash so they read as feet
  const ff = (430 / 48.8) * 130, Hh = (1560 - 1110) / (430 / 48.8);
  let trail = "";
  for (let i = 0; i < 8; i++) { const dd = 130 + 35 * (7 - i), kk = ff / dd, goose = i % 2 === 1, X = -(dd - 130) * 0.2 + (goose ? -18 : 18), qx = 540 + X * kk, qy = 1110 + Hh * kk;
    const o = { web: 1.15, ang: 180, tone: "night", light: 310, shade: "#8aa0d8", crescent: "#1f2f78", rim: "#ffffff" };
    trail += `<g transform="translate(${n(qx)},${n(qy)}) scale(1,1) translate(${n(-qx)},${n(-qy)})">` + (goose ? S.goosePrint(qx, qy, kk, o) : S.shoePrint(qx, qy, kk, o)) + `</g>`; }
  const trailSvg = S.frame(c, trail);
  const out1 = seg(t, 85.6, 86.0);
  const winDark = S.frame(c, `<g opacity="${out1}"><rect x="288" y="1058" width="168" height="150" fill="#2a3470"/><path d="M372,1058 V1208 M288,1133 H456" stroke="#e8eeff" stroke-width="5"/></g>`);
  // snow falls slowly
  let snow = "";
  for (let i = 0; i < 70; i++) { const sx = (hash(i * 3 + 1) * 1200 + 20 * Math.sin(t * 0.7 + i)) % 1080, sy = ((hash(i * 5 + 2) * 2000 + t * (28 + 14 * hash(i))) % 2000) - 40, r = 1.6 + 2.2 * hash(i + 9); snow += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(r)}" fill="#f4f8ff" opacity="0.8"/>`; }
  // the new print: d 95 on the trail, the next goose step, pressed in at 89.6 over 0.3 s
  const f = (430 / 48.8) * 130, Hc = (1560 - 1110) / (430 / 48.8), d = 88, k2 = f / d, px = 540 + (-(d - 130) * 0.2 - 18) * k2, py = 1110 + Hc * k2, fy = 0.85;
  const form = seg(t, 89.6, 89.9);
  let print = "";
  if (t >= 89.6) print = S.frame(c, `<g opacity="${f1(form * 100) / 100}" transform="translate(${f1(px)},${f1(py)}) scale(${f1(lerp(1.06, 1, form) * 1000) / 1000}) translate(${-f1(px)},${-f1(py)})"><g transform="translate(${f1(px)},${f1(py)}) scale(1,1) translate(${-f1(px)},${-f1(py)})">${S.goosePrint(px, py, k2, { ang: 180, tone: "night", light: 310, web: 1.15, shade: "#8aa0d8", crescent: "#1f2f78" })}</g></g>`);
  const fl = t >= 89.55 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f1(0.05 * pulse(t, 89.6, 89.75) * 100) / 100}"/>` : "";
  const end = t > 92.14 ? dark(1) : "";
  return out(fin(h.svg + trailSvg + winDark + snow + print + fl, 0.3) + end);
}
