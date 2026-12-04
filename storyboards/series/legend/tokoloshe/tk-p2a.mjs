// The Tokoloshe board, PART 2a: shots 13-18 (36.00-51.30 at 1x). Typed from SHOT-SPEC.md lines 386-558 + wip-p2/FINDINGS.md; D1-D7 win.
// Shot object contract + the kit K: header of tk.mjs. Every fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// Judgement calls (director rulings in FINDINGS.md): kick returns over 0.3 s E after contact; doek slips 10 px at the 16b jolt; the lamp wick = a snap (lib has two states) hidden by a
// one-frame pool flare; TC.dent has no depth parameter, so "depth 0 -> 1" = group opacity (+ the 4 px bed dip as a y shift of the group); caption splits from FINDINGS.
export const shots = [];
const push = (s) => shots.push(s);
const PI = Math.PI;
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 940, ph, ...o });
const R2 = (v) => Math.round(v * 100) / 100;
// u-time of an absolute 1x time inside a framing: s(t) = (T - at)
const eo = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 2;
// a 3-frame camera shake (px, page units) after time t0 (seconds into the framing), amplitude a
const shake = (u, t0, a = 6, fr = 3) => { const k = Math.floor((u - t0) * 30); return k >= 0 && k < fr ? [(k % 2 ? -1 : 1) * a, (k % 2 ? 1 : -1) * a * 0.5] : [0, 0]; };
const zoomG = (crop, body) => `<g transform="scale(${R2(1080 / (crop[2] - crop[0]))}) translate(${-crop[0]} ${-crop[1]})">${body}</g>`;
// the figure placed so a joint lands on a page point (D3's method: from the pose's own joints)
const placeJoint = (K, ch, p, a0, joint, where) => { const j0 = K.TP.joints(ch, p, { ...a0, x: 0, y: 0 }), q = j0.Jp[joint]; return { ...a0, x: where[0] - q[0], y: where[1] - q[1] }; };

// ====================================================================== SHOT 13a  36.00-37.10  (lamp turned up at 36.73)
const WHEEL = [226, 575], CROP13 = [0, 250, 540, 1210];
const s13a = (u, x) => {
  const { K } = x, T = x.t, E = K.E, up = T >= 36.73, fl = T >= 36.73 && T < 36.77;
  const pool = up ? (fl ? 0.5 : K.lerp(0.5, 0.34, E((T - 36.77) / 0.26))) : 0.26;
  const r = K.lay(K.TS, "FRAME0", { state: "LAMP", threat: -0.3, wick: up ? "up" : "low", pool, crop: CROP13, t: u / 1.1 });
  // hand to the wheel 36.10-36.70 (E), then one turn at 36.73 (the hand dips 14 px)
  const e = E((T - 36.10) / 0.60), turn = Math.sin(PI * K.clamp((T - 36.73) / 0.3)) * 14;
  const R = [K.lerp(WHEEL[0] + 120, WHEEL[0], e), K.lerp(WHEEL[1] + 220, WHEEL[1], e) + turn];
  const look = T < 36.73 ? WHEEL : [K.lerp(WHEEL[0], 330, E((T - 36.73) / 0.3)), K.lerp(WHEEL[1], 900, E((T - 36.73) / 0.3))];
  const ch = K.TP.girl({ light: "LAMP", lampSide: -1, t: T }), p = K.TP.pose("girl", "wick", T, { R }), at = { x: 620, y: 1500, u: 9.3, yaw: -60, owner: "girl-wick" };
  p.lookAt = look;
  return K.page(r.back + r.moon + zoomG(CROP13, K.TP.drawFigure(ch, p, at)) + r.front + r.light + K.fin());
};
push({ id: "13a", at: 36.00, end: 37.10, fn: s13a, cap: cap(1500, "She turned up the lamp.|Nothing."), cam: (u) => ({ z: 1 + 0.02 * u / 1.1, cx: 540, cy: 960 }) });

// ====================================================================== SHOT 13b  37.10-38.70  (blanket flung, "Nothing.", the second dent sinks 37.95-38.40)
const sunk = (T, t0 = 37.95) => K_E((T - t0) / 0.45);
let K_E = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
const dentG = (K, st, T, depth, dip = 0) => depth <= 0 ? "" : `<g opacity="${R2(depth)}" transform="translate(0 ${R2(dip * depth)})">${K.TC.dent(st, T)}</g>`;
const stain = (K) => `<ellipse cx="430" cy="1290" rx="64" ry="24" fill="${K.LK.M.ink}" opacity=".3"/><ellipse cx="426" cy="1288" rx="38" ry="13" fill="${K.LK.M.ink}" opacity=".2"/>`;
const s13b = (u, x) => {
  const { K } = x, T = x.t, E = K.E, thr = K.lerp(-0.3, 0.3, K.lin((T - 37.90) / 0.8));
  const r = K.lay(K.TS, "BEDTOP", { state: "LAMP", threat: thr, dentN: 0, t: u / 1.6 });
  const dep = sunk(T), k = E((T - 37.10) / 0.30), br = E((T - 37.44) / 0.30);
  const ch = K.TP.girl({ light: "LAMP", lampSide: -1, t: T }), p = K.TP.pose("girl", "blanket_fling", T, { k, expr: { brow: K.lerp(0.8, 0.2, br), lookY: 0.4 } });
  p.shUp = -1 * br;   // shoulders drop 6 px at u 6 on "Nothing."
  const g = K.TP.drawFigure(ch, p, { x: 476, y: 1810, u: 6, yaw: 0, owner: "girl-fling" });
  K.face(...[K.TP.joints(ch, p, { x: 476, y: 1810, u: 6, yaw: 0 }).Jp.head].map((h) => h[0]), K.TP.joints(ch, p, { x: 476, y: 1810, u: 6, yaw: 0 }).Jp.head[1], 90);
  return K.page(r.back + r.moon + stain(K) + dentG(K, { x: 600, y: 1250, k: 8, squash: 0.55, t0: 37.95, fists: true }, T, dep, 4) + g + r.front + r.light + K.fin());
};
push({ id: "13b", at: 37.10, end: 38.70, fn: s13b, cap: null,
  cam: (u) => { const w = Math.max(0, Math.min(1, u / 1.6)); return { z: 1 + 0.06 * w, cx: 520 + 40 * w, cy: 1300 - 20 * w }; } });
