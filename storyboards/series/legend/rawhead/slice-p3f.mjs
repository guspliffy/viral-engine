// Rawhead slice P3f: shot 30 (30a 89.20-91.45 Tom kneels at the cupboard door at night, ear to the planks; 30b 91.45-95.75 the hummed lullaby
// from inside, camera pushes into the crack, end hold 93.95-95.75). SHOT-SPEC-P3 lines 225-252 + director notes (10 Dec).
// Mouths: no on-screen speaker (L26 is the narrator); Tom's mouth is closed (talk 0), Granny's hum is off screen (sound only).
// Decisions: Tom kneels WEST of the crack (body yaw 35, faces screen right = east, LEFT ear and palm on the leaf, eyes on the crack, face yaw 15);
// candle stub on the floor; the hum notes 92.15 / 92.70 / 93.25 / 93.80 each give one fog puff out of the crack, one breath of the crack's lip light
// and one small head tilt toward the door. End hold 93.95-95.75: slow accelerating push (never frozen), the crack stays the only key.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleStub } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { solve, project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { surface } from "../../../../tools/svg2d/lib/contacts.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => cl((t - a) / (b - a));
const tent = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const T30 = 89.20, T_CUT = 91.45, T_PUSH = 93.95, T_END = 95.75, HH_T = 24;
const NOTES = [92.15, 92.70, 93.25, 93.80];
const hum = (t) => Math.max(0, ...NOTES.map((n) => tent(t, n - 0.04, n + 0.10, n + 0.55)));   // one breath of light per note

const TM = tom("tom"), KT = actor(TM, { dir: 1 });
const KN = KT.kneel(5), HOLD = KN.at(2.0);               // kneel hold (lead-in 0.45 + down 1.2 + a little): the rest pose of the pose below
const YB = HOLD.Y;                                       // body screen yaw (35: faces screen right)
const HEAD_YAW = 15, DUR = T_END - T30;
const EAR = [294, 85, 70], HEADC = [282, 91, 70], PALM = [289, 83, 50], STUB = [326, 112, 0];   // fix1: head 9 cm further west (the face clears the crack), palm low and near the body (flat on the planks, no raised arm)   // world cm: ear on the leaf, head centre, left palm, candle stub

// ---------------------------------------------------------------- cameras (board time)
const CAM_A = (t) => RS.cam("floorTom", seg(t, T30, T_CUT), { pitch: -8, push: [1060, 1120] });
const E_VIEW = RS.VIEWS.earDoor;
const CRACK_X = 298.9;   // fix1: slit centre; 30b camera looks square at the door from 69 cm, Tom's whole face stays left of the crack at y >= 690, push 16 -> 19 px/cm over the whole shot (never frozen)
const CAM_B = (t) => {
  const p = seg(t, T_CUT, T_END), s = lerp(16, 19, p), base = { ...E_VIEW, C: [282, 160, 70], yaw: -90, pitch: 0, F: s * 69, push: null, drift: null };
  const h = RS.cam(base, 0).project(HEADC);
  return RS.cam({ ...base, cx: 540 + lerp(330, 305, p) - h.x, cy: 960 + lerp(905, 945, p) - h.y }, 0);
};
const CAM = (t) => (t < T_CUT ? CAM_A(t) : CAM_B(t));

// ---------------------------------------------------------------- Tom: world origin picked so his head sits at HEADC (a billboard figure at a floor point)
const hdOff = (pose) => { const J = solve(pose, TM.fig.P).J; const h = project(J.head, { x: 0, y: 0, k: 1, yaw: YB }, YB, J.pelvis); return h; };
const HO = hdOff(HOLD.pose);   // head offset from the figure origin (hh): the billboard is anchored on the head, which stays at HEADC in the world
const origin = (c) => { const H = c.project(HEADC), k = H.s * HH_T; return { x: H.x - HO[0] * k, y: H.y - HO[1] * k, k, s: H.s, z: H.z }; };
const palmTgt = (u, ctx) => {   // figure-frame point (hh) of the palm spot on the leaf, seen by the camera of that moment
  const c = CAM(T30 + u), O = origin(c), S = c.project(PALM);
  return ctx.toFig([(S.x - O.x) / O.k, (O.y - S.y) / O.k, (O.z - S.z) / HH_T]);
};
const host = { name: "kneelhold", dur: DUR, at: () => ({ ...HOLD, pose: structuredClone(HOLD.pose), Y: YB, x: 0 }) };
const ARM = armTo(KT, host, "L", palmTgt, { pose: "palm", ramp: 0, w: () => 1, place: (u) => origin(CAM(T30 + u)) });

function setUp(t) { RS.resetIds(); stockReset(); LK.mood(threatOf(30, t)); }
const finish = () => LK.grade() + LK.vignette() + LK.grain(30);

// ---------------------------------------------------------------- one frame
function tomLayer(c, t, X) {
  const at = origin(c), u = cl(t - T30, 0, DUR - 0.01);
  const H0 = c.project(HEADC); if (c.depth(HEADC) < 30 || H0.x < -0.8 * at.k) return "";   // the camera has passed him / he is out left
  const st = ARM.at(u), pose = st.pose;
  const closed = seg(t, 92.62, 92.76);                                 // eyes shut at "still hears" 92.7
  const breathHeld = seg(t, 92.7, 92.9) * (1 - seg(t, 93.6, 93.8));
  const blink = t < 92.6 ? (t > 90.4 ? tent(t, 90.4, 90.46, 90.56) : 0) * 0.9 + 0.3 : closed;
  pose.head = { yaw: HEAD_YAW - YB, nod: 6 + 3 * hum(t), tilt: 10 + 3 * hum(t) };   // listening: head leans to the door, one nudge per note
  pose.expr = t >= 93.1 ? { state: "calm", look: 0.6, blink: 1 } : { state: "talk", talk: 0, look: 0.7, up: -0.1, blink: Math.min(1, blink) };
  pose.breath = t < T_CUT ? 0.5 + 0.5 * Math.sin((t - T30) * 2 * Math.PI * 0.3) : cl(0.35 + 0.15 * Math.sin((t - T30) * 2 * Math.PI * 0.3) + 0.6 * hum(t));   // 30b: one breath per hum note
  const A = { x: at.x, y: at.y, k: at.k, yaw: st.Y, on: "floor" };
  const s = drawPerson(TM, pose, A);
  const R = TM.fig.solve(pose, A);
  if (R.head.x > -200 && R.head.x < 1280 && R.head.y > 650) X.face(R.head.x, R.head.y, 0.55 * at.k);
  if (t >= T_CUT) {   // warm faint glow from the crack on the cheek and ear side, breathing with the notes
    const g = 0.2 + 0.28 * hum(t) + 0.12 * seg(t, T_CUT, 92.4), kk = at.k;
    s += `<defs><radialGradient id="fcg" cx="${(R.head.x + 0.62 * kk).toFixed(1)}" cy="${(R.head.y + 0.05 * kk).toFixed(1)}" r="${(0.75 * kk).toFixed(1)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${LK.M.glowFire ?? "#FF7A30"}" stop-opacity="${g.toFixed(3)}"/><stop offset="1" stop-color="${LK.M.glowFire ?? "#FF7A30"}" stop-opacity="0"/></radialGradient></defs><circle cx="${(R.head.x + 0.62 * kk).toFixed(1)}" cy="${(R.head.y + 0.05 * kk).toFixed(1)}" r="${(0.75 * kk).toFixed(1)}" fill="url(#fcg)"/>`;
  }
  return s;
}

// fog: 4 small puffs out of the crack, one per note (150 px wide, drifting out toward the camera, 0.9 s)
function fog(c, t) {
  let s = "";
  NOTES.forEach((n, i) => {
    const u = (t - n) / 0.95; if (u < 0 || u > 1) return;
    const z = 74 + 1.2 * i, p0 = c.project([CRACK_X, 82.6, z]), p1 = c.project([CRACK_X + 1.2 * (i % 2 ? 1 : -1), 92, z + 4]);
    const cap = (v, lo, hi) => cl(v, lo, hi), e = ease(u);
    const x = cap(lerp(p0.x, p1.x, e), 60, 1020), y = cap(lerp(p0.y, p1.y, e), 400, 1700);
    const w = 150 * (0.6 + 0.9 * e), a = 0.5 * Math.sin(Math.PI * Math.pow(u, 0.6));
    const id = `fg${i}`;
    s += `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#cfc8c4" stop-opacity="${a.toFixed(3)}"/><stop offset="0.6" stop-color="#a9a3a6" stop-opacity="${(a * 0.5).toFixed(3)}"/><stop offset="1" stop-color="#8d8a92" stop-opacity="0"/></radialGradient></defs>`
      + `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w / 2).toFixed(1)}" ry="${(w * 0.42).toFixed(1)}" fill="url(#${id})"/>`;
  });
  return s;
}

// THE SLIT (local overlay: the set's leaf has no real gap seen head-on). 0.7 cm wide (crack 0.05) on the leaf's free edge, x 297.3..298.0 on the front plane;
// dark inside, a faint warm breath of candle light along its edges and in its depth, pulsing on each hum note. Drawn only once the camera nears it.
const SLIT = { x0: 297.4, x1: 300.4, y: 83.0, z0: 4, z1: 104 };   // fix1: 3 cm wide so the nail inside reads
function slit(c, t, a) {
  if (a < 0.01) return "";
  const D = (q) => "M" + q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + "Z", Q = (x0, x1, z0, z1, y = SLIT.y) => c.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], 0.5);
  const q = Q(SLIT.x0, SLIT.x1, SLIT.z0, SLIT.z1), warm = 0.3 + 0.5 * hum(t) + (t >= T_PUSH ? 0.06 * Math.sin((t - T_PUSH) * 4.6) : 0);
  const mid = c.project([(SLIT.x0 + SLIT.x1) / 2, SLIT.y, 62]), sw = Math.max(1.5, 0.035 * mid.s);
  const L = c.poly([[SLIT.x0, SLIT.y, SLIT.z0], [SLIT.x0, SLIT.y, SLIT.z1]], 0.5);
  let g = `<path d="${D(q)}" fill="#08040d"/>`;
  g += `<defs><radialGradient id="slg" cx="${mid.x.toFixed(1)}" cy="${mid.y.toFixed(1)}" r="${(3.2 * mid.s).toFixed(1)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${LK.M.glowFire ?? "#FF7A30"}" stop-opacity="${(0.9 * warm).toFixed(3)}"/><stop offset="1" stop-color="${LK.M.glowFire ?? "#FF7A30"}" stop-opacity="0"/></radialGradient></defs>`;
  g += `<g clip-path="url(#slc)"><path d="${D(q)}" fill="url(#slg)"/></g><defs><clipPath id="slc"><path d="${D(q)}"/></clipPath></defs>`;
  const e0 = c.project([SLIT.x0, SLIT.y, 60]), e1 = c.project([SLIT.x1, SLIT.y, 60]);
  g += `<path d="M${e0.x.toFixed(1)},-50L${e0.x.toFixed(1)},2000" stroke="${LK.M.glowCandle}" stroke-opacity="${(0.55 * warm).toFixed(3)}" stroke-width="${sw.toFixed(1)}" fill="none"/>`;
  g += `<path d="M${e1.x.toFixed(1)},-50L${e1.x.toFixed(1)},2000" stroke="${LK.M.glowCandle}" stroke-opacity="${(0.3 * warm).toFixed(3)}" stroke-width="${(sw * 0.6).toFixed(1)}" fill="none"/>`;
  return `<g opacity="${a.toFixed(3)}">${g}</g>`;
}

// fix1: inside the crack at z 74 a thin shelf edge catches the warm light; on it rests one long grey hooked nail (2.6 cm, tip hooked up at the left), fades in 92.8-93.5
function nail(c, t) {
  const a = ease(seg(t, 92.8, 93.5)); if (a < 0.02) return "";
  const P = (x, z) => c.project([x, 85, z]), k = P(CRACK_X, 74).s, f = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const sh0 = P(SLIT.x0 + 0.1, 73.2), sh1 = P(SLIT.x1 - 0.1, 74.1), warm = 0.45 + 0.4 * hum(t);
  const B = P(300.0, 74.45), M = P(298.9, 74.3), T = P(297.7, 74.5), H = P(297.5, 75.5), W = 0.28 * k;   // base in the dark, shaft, tip, hook
  const shaft = `M${f({ x: B.x, y: B.y + W * 0.5 })}Q${f({ x: M.x, y: M.y + W * 0.3 })} ${f({ x: T.x, y: T.y + W * 0.2 })}Q${f({ x: H.x - W * 0.2, y: H.y + W * 0.5 })} ${f({ x: H.x, y: H.y })}Q${f({ x: T.x - W * 0.1, y: T.y - W * 0.5 })} ${f({ x: T.x + W * 0.5, y: T.y - W * 0.55 })}Q${f({ x: M.x, y: M.y - W * 0.6 })} ${f({ x: B.x, y: B.y - W * 0.5 })}Z`;
  return `<g opacity="${a.toFixed(3)}"><path d="M${f(sh0)}L${f(sh1)}L${f({ x: sh1.x, y: sh1.y + 0.45 * k })}L${f({ x: sh0.x, y: sh0.y + 0.45 * k })}Z" fill="#2a1a22"/>`
    + `<path d="M${f(sh0)}L${f(sh1)}" stroke="${LK.M.glowCandle}" stroke-opacity="${warm.toFixed(3)}" stroke-width="${Math.max(2, 0.08 * k).toFixed(1)}" stroke-linecap="round"/>`
    + `<path d="${shaft}" fill="#85827d" stroke="#120c18" stroke-width="${Math.max(2, 0.07 * k).toFixed(1)}" stroke-linejoin="round"/>`
    + `<path d="M${f({ x: B.x, y: B.y - W * 0.3 })}L${f({ x: M.x, y: M.y - W * 0.35 })}L${f({ x: T.x + W * 0.3, y: T.y - W * 0.35 })}" fill="none" stroke="#e0cfae" stroke-opacity="0.6" stroke-width="${Math.max(1.5, 0.05 * k).toFixed(1)}" stroke-linecap="round"/></g>`;
}

function draw30(t, X) {
  setUp(t);
  const c = CAM(t), b = t >= T_CUT;
  const candle = LT.level("candleFloor", t), fire = LT.level("fire", t);
  const lip = (b ? cl(0.35 * candle + 0.5 * hum(t), 0, 1) : 0.3 * candle) * (1 - seg(t, 92.0, 92.7));   // the set's lip stroke is cm-wide: hand over to the slit's own lips
  const r = RS.room(LK, c, t, { crack: 0.05, lip });
  const S = RS.surfaces(c, { floor: [STUB[0], STUB[1]], axis: "x" });
  let s = LK.defs() + r.back + r.inside + r.leaf + slit(c, t, 1);
  s += tomLayer(c, t, X);
  if (!b || t < T_PUSH) {
    const sp = c.project(STUB), flick = 0.85 + 0.15 * Math.sin(t * 7.3);
    s += candleStub({ id: "stub", k: sp.s, t, on: S.floor, x: sp.x, state: "lit", lit: flick });
  }
  s += r.front;
  if (b) s += fog(c, t) + nail(c, t);
  s += pools(LK, c, t, [{ light: "candleFloor", plan: [STUB[0], STUB[1], 9], k: 1, r: 85, core: 25 }, { light: "fire", plan: [458, 205, 20], k: 0 }]);
  return s + finish();
}

export const shots = [{ shot: 30, draw: draw30 }];
