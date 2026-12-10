// Rawhead slice P3e: shot 28 (28a 84.37-85.85 the shawl on the stairs; 28b 85.85-87.70 its end goes into the crack) and shot 29 (87.70-89.20 Tom on the stool,
// looks at the door). SHOT-SPEC-P3 lines 190-224. Morning (rhLight M): window light, no fire, no candle.
// Mouths: narrator lines L25 / L26 only (no speaker on screen), Tom's mouth stays shut.
// Departure (29): the stool at (330, 150) seen from floorTom has Tom's back to the camera if he really faces the door (-117 deg world, camera -150).
// To keep the face visible (yaw 0-35) Tom is turned 3/4 to the camera (screen yaw +30) and his IRISES go to the door, which is screen-right of him.
// Live elements (the libs have none): 28a fringe stir = a 0.5 cm rotate of the shawl about its tread end at 0.3 Hz; 28b tug = the shawl stretched 1 cm
// (17 px) toward the crack 86.9-87.3 (a shear about the tread end, the pinch stays); dust motes in the window light; contrast filter (OPEN X8, morning grey).
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RG from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => cl((t - a) / (b - a));
const tent = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const T28 = 84.37, T28B = 85.85, T29 = 87.70, T_END = 89.20, HH = 24;
const WIN = [220, 5, 120], MORN = { light: WIN, amb: 0.3, lit: 0.45 };

function setUp(shot, t) { RS.resetIds(); RF.resetIds(); RG.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
// morning grey -> keep contrast: a mild linear stretch on the scene (not on the grade/grain)
const CF = `<defs><filter id="p3eC" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.22" intercept="-0.11"/><feFuncG type="linear" slope="1.22" intercept="-0.11"/><feFuncB type="linear" slope="1.22" intercept="-0.10"/></feComponentTransfer></filter></defs>`;
// fix1 shot 28: the lib shawl is a smooth strip; a fixed low-frequency displacement (seeded, no time input) crumples its outline and folds so it reads as cloth lying on the stairs
const CR = `<defs><filter id="p3eCr" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
const contrast = (svg) => `${CF}<g filter="url(#p3eC)">${svg}</g>`;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// dust in the window light: n motes in a plan box [x0, x1, y0, y1, h0, h1] (cm), slow drift down and sideways, twinkle; deterministic in t
function motes(c, t, box, n, seed = 1) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const r1 = hash(i * 3 + seed), r2 = hash(i * 3 + 1 + seed), r3 = hash(i * 3 + 2 + seed), ph = (r3 * 20 + t * (0.5 + r1 * 0.7)) % 20 / 20;
    const x = lerp(box[0], box[1], r1) + 5 * Math.sin(t * 0.6 + i), y = lerp(box[2], box[3], r2) + 4 * Math.cos(t * 0.45 + i * 1.7), h = lerp(box[5], box[4], ph);
    const p = c.project([x, y, h]); if (!(p.s > 0) || p.x < -20 || p.x > 1100 || p.y < 0 || p.y > 1920) continue;
    const a = (0.28 + 0.4 * Math.abs(Math.sin(t * 1.3 + i * 2.1))) * Math.min(1, ph * 6, (1 - ph) * 6);
    s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${Math.max(1.3, 0.3 * p.s).toFixed(2)}" fill="${LK.M.mornLight}" opacity="${a.toFixed(2)}"/>`;
  }
  return s;
}
const winPool = (c, t) => pools(LK, c, t, [{ light: "windowMorn", plan: WIN, k: 1 }]);

// ================================================================================================ SHOT 28 (a: shawl wide, b: the end at the crack)
const CAM28A = (t) => RS.cam("shawlStairs", seg(t, T28, T28B), { C: [300, 175, 190], yaw: -108, pitch: 25, push: [1250, 1330], drift: null });
const CAM28B = (t) => { const u = seg(t, T28B, T29), p = ease(u);   // fix1: the same high camera pushes in on the crack end (door end kept near (600, 1200))
  return RS.cam("shawlStairs", u, { C: [300, 175, 190], yaw: -108, pitch: 25, push: [1330, 1900], cx: lerp(299, 170, p), cy: lerp(630, 435, p), drift: null }); };
function draw28(t) {
  setUp(28, t);
  const b = t >= T28B, c = b ? CAM28B(t) : CAM28A(t);
  const r = RS.room(LK, c, t, { crack: 0, winMorn: LT.level("windowMorn", t) });
  RS.surfaces(c);
  // shawl motion about its tread end (plan (250, 50, 143))
  const A = c.project([250, 50, 143]), E = c.project([299, 86, 60]), len = Math.hypot(E.x - A.x, E.y - A.y), ux = (E.x - A.x) / len, uy = (E.y - A.y) / len;
  let tf = "";
  if (!b) {
    const ang = Math.atan2(0.5 * E.s * Math.sin(2 * Math.PI * 0.3 * (t - T28)), len) * 180 / Math.PI;   // 0.5 cm at the far end, 0.3 Hz
    tf = ` transform="rotate(${ang.toFixed(3)} ${A.x.toFixed(1)} ${A.y.toFixed(1)})"`;
  } else {
    const g = ease(seg(t, 86.9, 87.3)), e = 1.0 * E.s * g / len;   // 1 cm toward the crack: stretch along the shawl axis about A
    const ang = Math.atan2(0.15 * E.s * Math.sin(2 * Math.PI * 0.3 * (t - T28)), len) * 180 / Math.PI;
    tf = ` transform="rotate(${ang.toFixed(3)} ${A.x.toFixed(1)} ${A.y.toFixed(1)}) translate(${A.x.toFixed(1)} ${A.y.toFixed(1)}) matrix(${1 + e * ux * ux} ${e * ux * uy} ${e * ux * uy} ${1 + e * uy * uy} 0 0) translate(${(-A.x).toFixed(1)} ${(-A.y).toFixed(1)})"`;
  }
  let s = LK.defs() + `<rect width="1080" height="1920" fill="#0c0a0c"/>` + contrast(r.back + r.inside + r.leaf + `${CR}<g filter="url(#p3eCr)"><g${tf}>${RG.shawlStairs(c, MORN)}</g></g>` + r.front + winPool(c, t) +
    motes(c, t, b ? [250, 340, 60, 170, 50, 140] : [170, 330, 20, 150, 50, 140], b ? 26 : 30, b ? 7 : 3));
  return s + LK.grade() + LK.vignette() + LK.grain(28);
}

// ================================================================================================ SHOT 29
// fix1: stock mouth at talk 0 is a smile curve and the stock brows arch up, so Tom's drawn face is post-edited: the mouth path (stroke #6a2a38) becomes a flat
// shut line with the ends dipping (a frown, control point above the ends); the two brows (stroke = brow colour, M..Q..) get the inner end raised, the outer lowered.
const MOUTH_RE = /<path d="M([-\d.]+),([-\d.]+) Q([-\d.]+),([-\d.]+) ([-\d.]+),([-\d.]+)" fill="none" stroke="#6a2a38"/g;
const BROW_RE = /<path d="M([-\d.]+),([-\d.]+) Q([-\d.]+),([-\d.]+) ([-\d.]+),([-\d.]+)" fill="none" stroke="#6b4a2e"/g;
const f1 = (v) => (+v).toFixed(1);
function sadFace(svg) {
  svg = svg.replace(MOUTH_RE, (m, ax, ay, cx, cy, bx, by) => {
    const w = Math.abs(bx - ax), my = (+ay + +by) / 2;
    return m.replace(/d="[^"]*"/, `d="M${f1(ax)},${f1(+ay + 0.07 * w)} Q${f1(cx)},${f1(my - 0.12 * w)} ${f1(bx)},${f1(+by + 0.07 * w)}"`);   // ends dip, middle up = a sad shut mouth
  });
  const br = [...svg.matchAll(BROW_RE)];
  if (br.length !== 2) return svg;
  const mid = br.reduce((a, m) => a + (+m[1] + +m[5]) / 2, 0) / 2;
  let i = 0;
  return svg.replace(BROW_RE, (m, ax, ay, cx, cy, bx, by) => {
    const inA = Math.abs(ax - mid) < Math.abs(bx - mid), len = Math.hypot(bx - ax, by - ay);
    const iy = (inA ? ay : by) - 0.2 * len, oy = (inA ? by : ay) + 0.1 * len, p = inA ? [ax, iy, bx, oy] : [ax, oy, bx, iy];
    return m.replace(/d="[^"]*"/, `d="M${f1(p[0])},${f1(p[1])} Q${f1(cx)},${f1((p[1] + p[3]) / 2 - 0.03 * len)} ${f1(p[2])},${f1(p[3])}"`);
  });
}
const TM = tom("tom"), TA = actor(TM, { dir: 1 });
const SIT = TA.sit(4.2), SIT_AT = 0.45 + 1.2 + 0.4;   // the pose after the sit-down, held
const STOOL_AT = [330, 150], YB = 30, YH = 22;          // screen body yaw (3/4 to the camera, faces screen-right), head screen yaw
const CAM29 = (t) => RS.cam("floorTom", seg(t, T29, T_END), { pitch: -8, push: [1000, 1060], drift: null });
function draw29(t, X) {
  setUp(29, t);
  const c = CAM29(t), u = t - T29;
  const r = RS.room(LK, c, t, { crack: 0, winMorn: LT.level("windowMorn", t) });
  RS.surfaces(c);
  const O = c.project([STOOL_AT[0], STOOL_AT[1], 3]), k = O.s * HH;   // pelvis at knee height above the origin = the stool top (h 31)
  const s0 = SIT.at(SIT_AT), pose = structuredClone(s0.pose);
  const blink = tent(t, 88.30, 88.36, 88.46);
  pose.head = { yaw: YH - YB, tilt: 5 * ease(seg(t, 88.5, 88.9)) * (1 - 0.3 * seg(t, 88.9, 89.2)), nod: 4 };
  pose.expr = { state: "talk", talk: 0, look: 0.85, up: -0.2, blink };                  // irises on the door (screen-right, lower), mouth shut
  pose.breath = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.3 * u); pose.breathAmp = 0.02;
  const at = { x: O.x, y: O.y, k, yaw: YB };
  const R = TM.fig.solve(pose, at);
  X.face(R.head.x, R.head.y, 0.55 * k);
  const stool = RF.stool(c, { at: STOOL_AT, ...MORN });
  let s = LK.defs() + `<rect width="1080" height="1920" fill="#0c0a0c"/>` +
    contrast(r.back + r.inside + r.leaf + r.front + stool + sadFace(drawPerson(TM, pose, at)) + winPool(c, t) + motes(c, t, [280, 400, 100, 210, 40, 150], 30, 5));
  return s + LK.grade() + LK.vignette() + LK.grain(29);
}

export const shots = [{ shot: 28, draw: (t, X) => draw28(t, X) }, { shot: 29, draw: draw29 }];
