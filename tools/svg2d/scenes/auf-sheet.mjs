// Legend "The Aufhocker" design sheet: one still per Story v2 shot (t = index + 0.5), then the design sheets. No sound.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/auf-sheet.mjs out/legend-auf/sheet.mp4 --stills $(seq -s, 0.5 1 24.5) --dir out/legend-auf/sheet
//   montage $(ls out/legend-auf/sheet/sheet-*.png | sort -t- -k2 -n) -tile 5x5 -geometry 360x640+4+4 -background '#1f2756' -quality 88 design-sheet-v1.jpg
//   frame 0 in its own time: t >= 100 draws frame0 at t - 100 (strip: --stills 100,100.083,...,102.5). Sheets: t 40-45 creature,
//   50-52 dog, 60-64 people, 70-77 sets. One shot in its own time: AUF_SHOT=17 ... --stills 0,0.5,1
// 0 F1 frame 0: the lamp, his shadow carries a second hunched shape · 1 punch-in, grey hands slide over his shoulders · 2 boots,
// each print deeper · 3 side: he can't turn his head, a face over his shoulder · 4 the churchyard wall, the clock 11:56 · 5 the
// backpack drops, his knees stay bent · 6 ECU his ear, the grey lip: "Carry me" · 7 earlier: Oma wraps his scarf, Opa's stick
// · 8 Oma close · 9 the last bus pulls away · 10 the little dog under the signpost, he pats it (its shadow too long) · 11 he
// looks back: it sits right behind him, bigger · 12 its shadow on the bank, taller than him · 13 the shadow leaps · 14 the
// clock 11:58 · 15 the phone call (split: Oma's kitchen | the lane) · 16 the bridge, he looks down · 17 THE REFLECTION ·
// 18 five lamps to Oma's window · 19 he falls to one knee, the arm round his throat · 20 the bell: it shrieks, lets go,
// dissolves · 21 he runs, Oma pulls him in · 22 the dents in his parka shoulders · 23 Oma at the hooks: his backpack hangs
// there, snow melting · 24 under it, wet paw prints across the hall and up the dark stairs
import * as AU from "../lib/legend-auf.mjs";
import * as ST from "../lib/legend-auf-sets.mjs";
import * as YO from "../lib/legend-yuki.mjs";
import { lerp, clamp, hash } from "../lib/legend.mjs";
export const W = 1080, H = 1920, FPS = 30, SOLO = process.env.AUF_SHOT != null ? +process.env.AUF_SHOT : null, DUR = SOLO != null ? 4 : 25;
const TAU = Math.PI * 2, f = (v) => Math.round(v * 100) / 100;
// night grade (guide A8: mean luminance 40 % at most): a multiply layer per shot, sized from the measured mean of the
// ungraded still (MEAN, %); outdoor shots take night blue, the warm interiors a warm mauve so they stay amber
// night grade (guide A8, Fable R1 #12): outdoor night frames 40 % at most, lit interiors and the open doorway may reach
// 50-55 %. The grade is a multiply on the SET only (ST.GRADE, applied inside each set's back), so figures, lamp cores and
// halos keep full value. GR = multiply opacity per shot, tuned on the measured means.
const GR = [0.6, 0.25, 0.6, 0.1, 0.25, 0.15, 0.15, 0, 0, 0.4, 0.42, 0.3, 0.2, 0.22, 0.55, 0.2, 0.15, 0.1, 0.4, 0.25, 0.25, 0.4, 0, 0, 0];
const grade = () => "";
const svg = (b, vig = 0.75, gi = -1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ST.defs()}${b}${grade(gi)}${ST.vignette(vig)}</svg>`;
const strokeP = (d, w, col, extra = "") => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
// board hooks (au.mjs): ACT.p = progress through the shot 0-1 (null on the sheet: the sheet pose), ACT.v = set scroll px/s (a tracking camera)
export const ACT = { p: null, v: 0 };
const P = (a, b, p0 = 0, p1 = 1) => (ACT.p == null ? b : lerp(a, b, clamp((ACT.p - p0) / (p1 - p0))));
const jit = (seed, a = 1) => (hash(seed) * 2 - 1) * a;
const rim = (s, id) => (id ? `<g filter="url(#au-rim-${id})">${s}</g>` : s);
const view = (s, v) => `<g transform="translate(${W / 2},${H / 2}) scale(${v.z}) translate(${-v.x},${-v.y})">${s}</g>`;
const bg = (a, b) => `<defs><linearGradient id="bgx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bgx)"/>`;
const breathPuff = (m, t, dir = 1, a = 1, seed = 1) => { let s = ""; for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i / 5 + hash(seed + i) * 0.1) % 1; s += `<ellipse cx="${f(m.x + dir * (20 + u * 150))}" cy="${f(m.y - u * 70 + Math.sin(u * 6 + i) * 8)}" rx="${f(18 + u * 70)}" ry="${f(14 + u * 46)}" fill="#f2f6ff" opacity="${f(a * 0.5 * Math.sin(Math.PI * u))}" filter="url(#yo-b6)"/>`; } return s; };
const flakes = (t, o = {}) => ST.flakes(t, o);
const reachTo = (o, X, Y, z = 380) => { const c = Math.cos(o.yaw * Math.PI / 180), sn = Math.sin(o.yaw * Math.PI / 180), kk = o.k / 10, xs = (X - o.x) / kk, ys = (Y - o.y) / kk; return [(xs - z * sn) / (Math.abs(c) < 0.05 ? 0.05 : c), ys, z]; };
const pp2 = (p) => `${f(p[0])},${f(p[1])}`;
const contact = (x, y, rx, a = 0.45) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.16)}" fill="#141a44" opacity="${a}"/>`;

// ---------------------------------------------------------------- 0 F1: frame 0 (self-animating, 0-2.5 s)
export function frame0(t) {
  // he walks AWAY up the lamp-lit lane: 2 planted steps in 2.5 s, the figure rises 60 px and shrinks as he goes.
  // His back is clean (pack only). The threat is the SHADOW thrown toward us: his outline + a second, narrow head
  // above his, hanging strands, a scalloped hunched back, thin arms over his shoulders. At 0.4 s that head lifts and turns.
  const TAU2 = Math.PI * 2, rate = TAU2 / 1.3, p0 = 0.35, at = (tt) => ({ k: 3.0 * (1 - 0.06 * tt), x: 480 + 5 * tt, y: 990 - 33 * tt, step: p0 + tt * rate });   // walks away down the lane: ~60 px of travel in the 1.83 s shot, ~43 px per stride (the planted boot's ground length at this scale)
  const L = ST.lanePersp(t, { vp: [560, 720], flx: -900, frx: 2020, rimLy: 330, rimRy: 300, house: 1, houseS: 0.5, treeW: 80,
    lamps: [{ x: 300, y: 900, h: 640, a: 0 }, { x: 470, y: 790, h: 150, a: 0.6 }, { x: 515, y: 754, h: 70, a: 0.5 }] });
  const c = at(t), gait = { yaw: 172, step: c.step, bend: 0.3, lean: 12, dip: 60, shDrop: 45, night: 0.5, light: -1, breath: 0.3, tilt: 2.5 * Math.sin(c.step), wL: (J) => [J.shL[0] + 40, J.shL[1] + 490 - 40 * Math.sin(J.p), -Math.sin(J.p) * 102 + 24], wR: (J) => [J.shR[0] - 40, J.shR[1] + 490 + 40 * Math.sin(J.p), Math.sin(J.p) * 102 + 24] };
  const me = AU.lukas({ x: c.x, y: c.y, k: c.k, ...gait }, t);
  // the shadow, built as a silhouette in its own upright frame (his height = 1000, feet at 0, up = -y), then laid on the
  // snow toward us: his legs (walking), coat, the pack top, his head + pompom; ABOVE it the rider: a scalloped hunched
  // back rising from his shoulders, a narrow head 1.3x his, 5 hanging strands, two thin arms bent over his shoulders
  const e = clamp((t - 0.4) / 0.7), ee = e * e * (3 - 2 * e);
  // the shadow's feet are the boots: each boot's sole (planted or lifted) is carried into the silhouette through the inverse of the shadow's matrix
  const kq0 = c.k / 3.0, M0 = [0.6 * 0.819 * kq0, -0.6 * 0.574 * kq0, -0.38 * 0.574 * kq0, -0.38 * 0.819 * kq0], det0 = M0[0] * M0[3] - M0[1] * M0[2];
  const foot = (a) => { const sl = me.toS([a[0], a[1] + 80, a[2]]), dx = sl.x - c.x, dy = sl.y - (c.y + 4); return [(M0[3] * dx - M0[2] * dy) / det0, (-M0[1] * dx + M0[0] * dy) / det0]; };
  const fL = foot(me.J.aL), fR = foot(me.J.aR);
  const hx = -40 + 200 * ee, hy = -1420 - 80 * ee, tilt = -10 + 30 * ee;
  let sil = `<path d="M-120,-470 L${f(fL[0] - 30)},${f(fL[1] - 8)} L${f(fL[0] + 30)},${f(fL[1] - 8)} L-20,-470 Z"/><path d="M120,-470 L${f(fR[0] + 30)},${f(fR[1] - 8)} L${f(fR[0] - 30)},${f(fR[1] - 8)} L20,-470 Z"/>`;
  sil += `<path d="M-150,-460 Q-170,-640 -150,-820 Q0,-850 150,-820 Q170,-640 150,-460 Z"/><rect x="-110" y="-860" width="220" height="300" rx="30"/>`;
  sil += `<path d="M-150,-800 Q-190,-650 -170,-500 L-130,-500 Q-140,-650 -110,-790 Z"/><path d="M150,-800 Q190,-650 170,-500 L130,-500 Q140,-650 110,-790 Z"/>`;
  sil += `<circle cx="0" cy="-915" r="92"/><path d="M-62,-860 L62,-860 L50,-820 L-50,-820 Z"/><circle cx="6" cy="-1028" r="36"/>`;
  // the rider: hunched back with 7 knobs along its outer edge, from his shoulders up to its own shoulders
  const tx = -70 + hx * 0.3, ty = hy + 330, back = [];
  for (let i = 0; i <= 28; i++) { const u = i / 28, bx = lerp(-150, tx - 60, u) - Math.sin(u * Math.PI) * 130, by = lerp(-790, ty, u), k7 = Math.pow(Math.abs(Math.sin(u * 7 * Math.PI)), 0.7) * 26; back.push([bx - k7, by]); }
  sil += `<path d="${AU.smooth(back)} Q${f(tx + 40)},${f(ty - 30)} ${f(tx + 70)},${f(ty + 20)} Q-90,-1000 -112,-900 Q-100,-840 -60,-800 Z"/>`;
  sil += `<path d="M${f(tx)},${f(ty + 10)} Q${f((tx + hx) / 2 - 10)},${f(ty - 40)} ${f(hx)},${f(hy + 200)}" stroke="#000" stroke-width="64" fill="none" stroke-linecap="round"/>`;
  sil += `<g transform="translate(${f(hx)},${f(hy)}) rotate(${f(tilt)}) scale(1.7,1.85)"><ellipse cx="0" cy="0" rx="98" ry="150"/><path d="M-30,90 L30,90 L18,150 L-18,150 Z"/>` + [-60, -32, 0, 30, 58].map((x, i) => `<path d="M${x},${30 + Math.abs(x)} q${f(-8 + 10 * Math.sin(t * 1.4 + i))},90 ${f(-4 + 14 * Math.sin(t * 1.2 + i * 2))},${f(170 + 30 * (i % 2))}" stroke="#000" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("") + `</g>`;
  // two thin arms: from its shoulders, elbows out, down over his shoulder line, the hands hooked over the front
  [-1, 1].forEach((g) => { const sx = tx + g * 70 + 30, sy = ty + 20, ex = g * 300, ey = -1060, wx = g * 150, wy = -800;
    sil += `<path d="M${f(sx)},${f(sy)} Q${f(ex)},${f(ey - 60)} ${f(wx)},${f(wy)}" stroke="#000" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M${f(wx - 30)},${f(wy - 10)} q30,40 60,0 l0,60 q-30,20 -60,0 Z"/>`; });
  let s = L.back;
  s += ST.pool(520, 1180, 760, 620, 1) + ST.pool(330, 930, 380, 150, 0.9);
  // the prints: older ones toward us, each plant of the 2 steps leaves a new one, each deeper than the last
  const prints = []; for (let i = 0; i < 5; i++) { const v = i / 4; prints.push({ x: lerp(560, 490, v) + (i % 2 ? 40 : -40) * lerp(1.5, 1, v), y: lerp(1820, 1050, v), w: lerp(110, 46, v), d: 0.05 + v * 0.55, side: i % 2 ? 1 : -1 }); }
  for (let n = 1; n <= 4; n++) { const tn = (n * Math.PI - p0) / rate; if (tn > t || tn < 0) continue; const cn = at(tn), fig = AU.lukas({ x: cn.x, y: cn.y, k: cn.k, ...gait, step: cn.step }, tn), ft = n % 2 ? fig.feet.R : fig.feet.L; prints.push({ x: ft.x, y: ft.y + 6, w: 42 * cn.k / 3.0, d: 0.7 + n * 0.08, side: n % 2 ? -1 : 1 }); }
  prints.forEach((q) => { s += ST.bootPrint(q.x, q.y, q.w, q.d, q.side * 3, { side: q.side, sq: 0.42 }); });
  // the shadow: 800 px, falling toward us and to the right, head end inside the frame at about (980, 1640)
  { const kq = c.k / 3.0; s += `<g opacity="0.86"><g fill="#2a2e66" transform="matrix(${f(0.6 * 0.819 * kq)},${f(-0.6 * 0.574 * kq)},${f(-0.38 * 0.574 * kq)},${f(-0.38 * 0.819 * kq)},${f(c.x)},${f(c.y + 4)})">${sil.replace(/stroke="#000"/g, 'stroke="#2a2e66"')}</g></g>`; }
  s += contact(c.x, c.y + 6, 110, 0.5);
  s += L.front;
  s += L.light;
  s += rim(me.svg, "lampL");
  { const kq = c.k / 3.0, gx = c.x + 25 * kq, gy = c.y - 350 * kq, gr = 15 * kq; s += `<path d="M${f(gx - gr)},${f(gy)} Q${f(gx)},${f(gy)} ${f(gx)},${f(gy - gr * 0.6)} Q${f(gx)},${f(gy)} ${f(gx + gr)},${f(gy)} Q${f(gx)},${f(gy)} ${f(gx)},${f(gy + gr * 0.6)} Q${f(gx)},${f(gy)} ${f(gx - gr)},${f(gy)} Z" fill="#fff6dc"/>`; }
  // from 1.0 s: two grey fingertips creep over each shoulder top (the hand-off to shot 1)
  const cr = clamp((t - 1.0) / 1.2); if (cr > 0) [me.J.shL, me.J.shR].forEach((J0, i) => { const q = me.toS([J0[0] * 0.8, J0[1] - 6, J0[2] + 20]), g = i ? -1 : 1, kk = c.k / 10;
    s += [-1, 0, 1].map((j) => `<path d="M${f(q.x + j * 14 * kk * 3 + g * 4)},${f(q.y + 8)} l0,${f(-18 * cr * kk * 3)} q${f(6 * kk * 3)},${f(-8 * kk * 3)} ${f(12 * kk * 3)},0 l0,${f(18 * cr * kk * 3)}" fill="#b9b5c9" stroke="${AU.INK}" stroke-width="1.6"/>`).join(""); });
  s += breathPuff({ x: me.head.x - 30, y: me.head.y + 16 }, t, -1, 0.8, 3);
  s += YO.mist(560, 780, 240, t, 0.5, 2) + flakes(t, { cnt: 110, seed: 4 });
  return s;
}

// ---------------------------------------------------------------- the shots
const shots = [
  (t) => frame0(t + 1.3),
  // 1 punch-in: his face, breath; the creature's long grey arms come over his shoulders from behind (elbows high and behind, the forearms cross the shoulder
  // line), each palm takes hold of the coat (fingers close) as it arrives; he flinches at each grip: shoulders hitch up, chin tucks, eyes drop
  (t) => { const p = ACT.p == null ? 1 : ACT.p, sm = (a, c, x) => { const u = clamp((x - a) / (c - a)); return u * u * (3 - 2 * u); }, g = (c, w) => Math.exp(-(((p - c) / w) ** 2));
    // the hands land at p 0.50 (right) and 0.72 (left): the fingers close as they land (0.40-0.52 / 0.62-0.74) and he flinches AT the landing (chin tucks, shoulders hitch up, eyes drop)
    const aR = sm(0.12, 0.5, p), aL = sm(0.34, 0.72, p), cR = sm(0.4, 0.52, p), cL = sm(0.62, 0.74, p), fl = Math.min(1, g(0.52, 0.055) + g(0.74, 0.055));
    const me = AU.lukas({ x: 560, y: 4845, k: 24, yaw: -18, fear: 0.9 + 0.1 * fl, look: 0.2, lookY: -0.1 + 0.7 * fl, shrug: 0.95 * fl, nod: 12 * fl, headTilt: 1.6 * (g(0.52, 0.055) - g(0.74, 0.055)), rider: { hide: 1 }, hide: "rider", night: 0.2, light: -1, pack: "on", hoodLift: 0.4 }, t);
    const L = ST.laneSide(t, { rim: 640, floor: 1500, lampX: 150, lampH: 1150, trunks: [[930, -1]] });
    const au = AU.tone(AU.A.au, 0.2), auS = AU.tone(AU.A.auS, 0.2), up = -72 * 0.5 * fl;
    // behind him: the creature's hunched shoulders and the upper arms; in front of his coat: the forearms and hands
    let behind = `<path d="M30,1730 C40,1430 190,1190 380,1110 L700,1110 C890,1190 1040,1430 1050,1730 Z" fill="${au}" stroke="${AU.INK}" stroke-width="6"/><path d="M60,1730 C70,1460 200,1230 380,1150 L420,1150 C260,1260 170,1480 160,1730 Z" fill="${auS}" opacity="0.45"/>`;
    let front = "";
    // each arm is a two-bone chain from the creature's shoulder (upper arm 295, forearm 300): the WRIST rides an arc OVER the top of his shoulder contour
    // (from the shoulder top, up and in, then down onto the chest) and the elbow follows by IK (it stays high and out behind, never a straight hinged bar)
    [[1, 905, 1255, 985, 1575, 900, 1450, 800, 1690, 148, -1, aR, cR], [-1, 175, 1255, 95, 1575, 180, 1450, 285, 1690, 32, 1, aL, cL]].forEach(([gd, sx, sy, wx0, wy0, qx, qy, wx1, wy1, ang, side, a, cl]) => {
      const e = sm(0, 1, a), u1 = 1 - e, wx = u1 * u1 * wx0 + 2 * u1 * e * qx + e * e * wx1, wy = u1 * u1 * wy0 + 2 * u1 * e * qy + e * e * wy1 + up * e;
      const vx = wx - sx, vy = wy - sy, dd = Math.hypot(vx, vy), ux = vx / dd, uy = vy / dd, LU = 295, LF = 300, aa = (LU * LU - LF * LF + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, LU * LU - aa * aa));
      const ex = sx + ux * aa + uy * gd * hh, ey = sy + uy * aa - ux * gd * hh, ax = Math.atan2(wy - ey, wx - ex) * 180 / Math.PI;
      behind += ST.auLimb([sx, sy], [(sx + ex) / 2 + gd * 40, (sy + ey) / 2], [ex, ey], [78, 72, 66], au, auS, 5);
      front += ST.auLimb([ex, ey], [(ex + wx) / 2, (ey + wy) / 2 - 14], [wx, wy], [68, 62, 54], au, auS, 5) + ST.auHand(wx, wy, ax, cl, { s: 130, side, col: au, colS: auS, iw: 5, long: 1 });
    });
    return L.back + L.front + behind + rim(me.svg, "lampL") + front + L.light + breathPuff({ x: me.mouth.x + 30, y: me.mouth.y }, t, 1, 1, 2) + flakes(t, { cnt: 40, r: 9, seed: 9 }); },
  // 2 his boots: the bank and a lamp pool behind his legs. The ground slides by at his foot speed (a planted boot does not slide); at every plant a boot presses
  // a hollow into the snow, and when it lifts the print is there: each one deeper than the last (higher rim, darker floor). Older prints trail off to the left.
  (t) => { const rate = 5.5, step = 1.2 + t * rate, kk = 1.8, stride = 270 * (1 - 0.45 * 0.75), cs = stride / (0.58 * 2 * Math.PI) * kk * Math.sin(100 * Math.PI / 180), S = cs * step, sm = (a, c, x) => { const u = clamp((x - a) / (c - a)); return u * u * (3 - 2 * u); };
    const L = ST.laneSide(t, { rim: 240, floor: 760, lampX: 1000 - 0.45 * S, lampH: 640, trunks: [], scroll: 0.45 * S });
    let s = L.back + ST.snowFloor([[-460, 760], [1540, 760], [1540, 1940], [-460, 1940]], { far: "#8a9cd2", near: "#d2ddf6", ripples: 11, sparks: 107, scroll: S }) + ST.pool(820 - 0.45 * S, 1000, 620, 300, 0.9) + L.front;
    // the prints: plant j at step = pi j (even j: left boot, odd: right); world x = where that boot landed + the scroll so far
    for (let j = -8; j <= 4; j++) { const left = j % 2 === 0, lat = left ? 96 : -96, xp = 740 + (lat * Math.cos(100 * Math.PI / 180) + 0.5 * stride * Math.sin(100 * Math.PI / 180)) * kk + 62, W = xp + cs * Math.PI * j, x = W - S;
      // the new print is HIDDEN under its planted boot and is revealed at toe-off (stance = 0.58 of the cycle = 3.64 rad after the plant), as the boot swings on
      if (x < -420 || x > 1500 || step < Math.PI * j + 3.4) continue;
      const d = clamp(0.05 + 0.075 * (j + 8)), rv = sm(Math.PI * j + 3.4, Math.PI * j + 4.5, step), dd = d, w = 140;
      const far = Math.max(0, 740 - x - 200), yy = (left ? 1800 : 1832) - 0.5 * far, ps = Math.max(0.4, 1 - 0.0011 * far);   // older prints recede up and left (the trail he came by)
      s += `<g opacity="${f(rv)}" transform="translate(${f(x)},${f(yy)}) scale(${f(ps)},${f(ps * (left ? 0.85 : 0.95))}) rotate(90)">${ST.bootPrint(0, 0, w, dd, 0, { sq: 1, side: left ? -1 : 1, floor: AU.tone("#8a9ad2", dd, "#4a5a98"), recess: clamp((dd - 0.15) / 0.5) })}</g>`; }
    const me = AU.lukas({ x: 740, y: 1830, k: 18, yaw: 100, step, bend: 0.75, night: 0.2, light: -1 }, t);
    return s + rim(me.svg, "lampL") + YO.puff(800, 1820, 90, t, 0.8, 5) + L.light + flakes(t, { cnt: 50, seed: 2 }); },
  // 3 side: he strains to turn his head and can't; ABOVE his hat, its head grins down (the name shot).
  // ACT.v (board): |v| = lane scroll px/s x 10 + a flag digit (1 = shot 3b: no turn attempt); v < 0 = shot 18b: the bagless coat, bend deeper from ACT.p, two lamps go by.
  // The walk is planted: the scroll equals the foot speed (stride / stance time), the wall slides 0.8 as fast (it is farther).
  // 3b continues shot 3's scroll (same lane, same lamp, same gait): its v carries the length of shot 3 in 1/100 s above the 4 low digits (v = 10000 * centiseconds + sp * 10 + flag)
  (t0) => { const vv = typeof ACT.v === "function" ? ACT.v() : ACT.v, av0 = Math.abs(vv), av = av0 % 10000, t = t0 + Math.floor(av0 / 10000) / 100, sp = Math.floor(av / 10), fl = av % 10, bl = vv < 0, rate = sp / 53, sc = sp * t, sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const L = ST.laneSide(t, { rim: 520, floor: 1760, lampX: 1150 - sc, lamps2: bl ? [1150 - sc - 1000] : [], lampH: 1100, dark: 0.4, trunks: [[120 - sc * 0.8, 1]], scroll: sc * 0.8, floorScroll: sc });
    // ONE attempt to turn his head (shot 3, P 0.3-0.6): it goes round, stops against the creature's forearm, strains, comes back
    const e = ACT.p == null || bl || fl ? 0 : sm(0.3, 0.4, ACT.p) * (1 - sm(0.5, 0.6, ACT.p));
    const bend = bl && ACT.p != null ? lerp(0.58, 0.86, ACT.p) : 0.7;
    const me = AU.lukas({ x: bl ? 320 : 470, y: 2670, k: 11, yaw: 72, turn: -14 + 34 * e, strain: e, look: -1, step: 1.4 + (ACT.p == null ? 0 : t * rate), bend, lean: bl ? 14 + 28 * bend : undefined, hoodLift: 0.6 + 0.4 * Math.sin(t * 3), pack: bl ? "off" : "on", rider: { lean: 0.3, side: -1, face: 30, look: [0.6, 0.5], arms: "neck", rise: 240, headFront: 1, grin: 1, weight: 0.8 }, night: 0.3, light: 1 }, t);
    return L.back + L.front + rim(me.svg, "lampR") + breathPuff(me.mouth, t, 1, 1, 4) + L.light + flakes(t, { seed: 5 }); },
  // 4 the churchyard wall in the lane, the clock at 11:56 above; he hauls it along, its head above his hat.
  // A strained step: the gait phase drags and lunges, he sinks deeper at every plant; the scroll follows that phase, so the boots stay planted.
  // ACT.v (board): flag digit 1 = shot 4b: ONE regrip, P 0.3-0.62: his near hand lets go of the creature's forearm, hangs, takes hold again
  // (the thumb and four fingers are drawn round the forearm; they stay on it, the grip changes).
  (t) => { const fl = ACT.v % 10, b = 2 + t * 2.6, p = b + 0.5 * Math.sin(b), q = 0.5 + 0.5 * Math.cos(2 * p), sc = 44 * (p - 2), sm = (a, c, x) => { const u = clamp((x - a) / (c - a)); return u * u * (3 - 2 * u); };
    const C = ST.churchyard(t, { wallY: 1260, floor: 1520, clock: [11, 56], tower: { x: 830 - sc * 0.35, y: 150, s: 1.0 }, clockK: 1.0, lampX: 120 - sc, lampH: 860, scroll: sc });
    const P0 = ACT.p == null ? 0 : ACT.p, rel = fl === 1 ? sm(0.28, 0.4, P0) * (1 - sm(0.46, 0.56, P0)) : 0, opn = fl === 1 ? sm(0.28, 0.4, P0) * (1 - sm(0.52, 0.64, P0)) : 0;
    const base = { x: 470, y: 2330, k: 7.4, yaw: 82, step: p, bend: 0.35 + 0.1 * q, lean: 18 + 8 * q, dip: 70, shrug: 0.25 * (1 - q), poseL: "hold", elL: [1, 0.6, 0.4], elR: [-1, 0.6, 0.4], fear: 0.6, rider: { lean: 0.25, side: -1, arms: "neck", face: 20, rise: 240, headFront: 1, grin: 1, weight: 0.8 }, night: 0.35, light: -1 };
    const me0 = AU.lukas({ ...base, wL: (J) => [70, J.neck[1] + 90, J.neck[2] + 120], wR: (J) => [-70, J.neck[1] + 80, J.neck[2] + 120] }, t), R = me0.R, at = (w, e, u) => [lerp(w[0], e[0], u), lerp(w[1], e[1], u), lerp(w[2], e[2], u)];
    const gL = at(R.wL, R.eL, 0.3), gR = at(R.wR, R.eR, 0.3 + 0.12 * rel);
    const me = AU.lukas({ ...base, poseR: rel > 0.12 ? "open" : "hold", wL: [gL[0], gL[1] + 20, gL[2]], wR: [gR[0], gR[1] + 20 + 170 * rel, gR[2] - 90 * rel] }, t);
    // the fingers and thumb of his near hand, round the grey forearm (drawn over the fist)
    let grip = ""; { const a0 = me.toS(R.wR), a1 = me.toS(R.eR), gp = me.toS(at(R.wR, R.eR, 0.3)), ax = a1.x - a0.x, ay = a1.y - a0.y, ad = Math.hypot(ax, ay) || 1, ux = ax / ad, uy = ay / ad, nx = -uy, ny = ux, hw = 20, col = AU.tone(AU.A.skin, 0.35), k2 = 1 - opn;
      if (k2 > 0.02) { grip += `<g opacity="${f(Math.min(1, k2 * 4))}">`; const cx = gp.x, cy = gp.y; for (let i = 0; i < 4; i++) { const sa = (-0.5 + i) * 15 + 6, x0 = cx + ux * sa - nx * (hw + 8), y0 = cy + uy * sa - ny * (hw + 8), x1 = cx + ux * sa + nx * (hw + 10), y1 = cy + uy * sa + ny * (hw + 10), mx = cx + ux * (sa + 5) + nx * 4, my = cy + uy * (sa + 5) + ny * 4;
          const d = `M${f(x0)},${f(y0)} Q${f(mx)},${f(my)} ${f(lerp(x0, x1, k2 * 0.5 + 0.5))},${f(lerp(y0, y1, k2 * 0.5 + 0.5))}`; grip += `<path d="${d}" stroke="${AU.INK}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${col}" stroke-width="12" stroke-linecap="round" fill="none"/>`; }
        const t0 = [cx - ux * 8 - nx * (hw + 4), cy - uy * 8 - ny * (hw + 4)], t1 = [cx + ux * 26 - nx * (hw - 2), cy + uy * 26 - ny * (hw - 2)], dt = `M${pp2(t0)} L${pp2(t1)}`; grip += `<path d="${dt}" stroke="${AU.INK}" stroke-width="18" stroke-linecap="round" fill="none"/><path d="${dt}" stroke="${col}" stroke-width="13" stroke-linecap="round" fill="none"/></g>`; } }
    return C.back + C.front + rim(me.svg, "lampL") + grip + C.light + flakes(t, { seed: 6 }); },
  // 5 he slips the straps: the pack starts ON HIS BACK (as in 4b), both straps slip off his shoulders, the near hand takes one strap and guides the pack
  // clear of his coat, lets go; it drops, lands on its lower edge on the snow line (puff), topples flat; his knees do not straighten (he tries, sinks back).
  (t) => { const L = ST.laneSide(t, { rim: 640, floor: 1560, lampX: -120, lampH: 1100, trunks: [[860, -1]] });
    const p = ACT.p == null ? 1 : ACT.p, sm = (a, c, x) => { const u = clamp((x - a) / (c - a)); return u * u * (3 - 2 * u); }, kk = 0.666, GY = 1800;
    const s1 = sm(0.02, 0.1, p), s2 = sm(0.1, 0.21, p), reach = sm(0.05, 0.12, p), rel = p > 0.255, fall = clamp((p - 0.255) / 0.057), top = clamp((p - 0.312) / 0.1);
    // he tries to straighten once the bag is gone (bend eases 30 %), then sinks back under the creature's weight
    const bend = 0.7 - 0.21 * sm(0.36, 0.5, p) * (1 - sm(0.56, 0.78, p));
    const base = { x: 480, y: 1790, k: 6.66, yaw: 62, pose: "walk", step: 0, bend, pack: "off", wL: (J) => [190, J.hip[1] - 60, 120], poseL: "open", fear: 0.7, look: 0.4, lookY: 0.6, nod: 14, rider: { lean: 0.3, side: -1, face: 30, arms: "neck", rise: 240, headFront: 1, grin: 1, weight: 0.8 }, night: 0.25, light: -1 };
    const me0 = AU.lukas({ ...base, wR: (J) => [-200, J.hip[1] - 20, -40] }, t), J = me0.J, ad = (a, b2) => [a[0] + b2[0], a[1] + b2[1], a[2] + b2[2]], sc3 = (a, k3) => [a[0] * k3, a[1] * k3, a[2] * k3], S = me0.toS, P2 = (q) => [q.x, q.y];
    const BB = 130, back = (h, lat, z) => P2(S(ad(ad(J.sp(h), [lat, 0, 0]), sc3(J.fwd, z))));
    // the near hand: down at his side -> the slipped strap -> carries the bag at his near hip
    const hand = [-200, lerp(J.hip[1] - 20, J.hip[1] + 60, reach), lerp(-40, 330, reach)];
    const me = AU.lukas({ ...base, poseR: p > 0.12 && p < 0.262 ? "hold" : "open", wR: hand }, t), Hs = [me.hand.R.x, me.hand.R.y];
    // the pack: anchor A = its lower strap-side corner (the toppling pivot); on his back it sits behind his spine, tilted with it
    const sk = kk * 0.95, rot0 = Math.atan2(back(460, 0, -BB)[0] - back(60, 0, -BB)[0], -(back(460, 0, -BB)[1] - back(60, 0, -BB)[1])) * 180 / Math.PI, cb = back(260, 0, -BB - 56 - 4);
    const rotB = rot0 + 7 * s1, cs = Math.cos(rotB * Math.PI / 180), sn = Math.sin(rotB * Math.PI / 180), vx = 72 * sk, vy = 204 * sk;
    const Ab = [cb[0] + (vx * cs - vy * sn) - 12 * s1, cb[1] + (vx * sn + vy * cs) + 34 * s1];
    // the hand has the strap by p 0.13; then the bag swings OUT on the strap (a pendulum about his near hand: from up-behind, out past the outside of his elbow
    // and under it, to hanging at his hip). Tp = the strap's top corner on the bag; the bag's anchor A follows from it, so the bag never cuts through his coat.
    const sw2 = sm(0.13, 0.24, p), swe = Math.sin(Math.PI * sw2), hang = 1708, swing = (1 - sm(0.3, 0.33, p)) * 5 * Math.sin((p - 0.12) * 26) * sw2, Ah = [Hs[0] + 45, hang];
    const offv = [2 * sk, -342 * sk], rotv = (v, d) => { const r = d * Math.PI / 180; return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)]; };
    const rb0 = rotv(offv, rotB), rb1 = rotv(offv, swing), TpA = [Ab[0] + rb0[0], Ab[1] + rb0[1]], TpB = [Ah[0] + rb1[0], Ah[1] + rb1[1]];
    const v0 = [TpA[0] - Hs[0], TpA[1] - Hs[1]], v1 = [TpB[0] - Hs[0], TpB[1] - Hs[1]], th0 = Math.atan2(v0[0], v0[1]), th1 = Math.atan2(v1[0], v1[1]);
    const thx = lerp(th0, th1, sw2), rx = lerp(Math.hypot(v0[0], v0[1]), Math.hypot(v1[0], v1[1]), sm(0, 0.6, sw2)) + 25 * swe, rotD0 = lerp(rotB, swing, sw2) + 14 * swe;
    const TpC = [Hs[0] + rx * Math.sin(thx), Hs[1] + rx * Math.cos(thx)], rcv = rotv(offv, rotD0);
    let A = sw2 <= 0 ? Ab : sw2 >= 1 ? Ah : [TpC[0] - rcv[0], TpC[1] - rcv[1]], rotD = sw2 <= 0 ? rotB : sw2 >= 1 ? swing : rotD0;
    if (rel) A = [Ah[0], lerp(hang, GY, fall * fall)];
    if (p > 0.312) rotD = 90 * (top * top);
    const xf = `translate(${f(A[0])},${f(A[1])}) rotate(${f(rotD)}) scale(${f(-sk)},${f(sk)}) translate(72,-192)`;
    // strap loops: over both shoulders at first, then slipped off (hanging loops), then held by his hand
    const corner = (lx, ly) => { const r = rotD * Math.PI / 180, x = -(lx + 72) * sk, y = (ly - 192) * sk; return [A[0] + x * Math.cos(r) - y * Math.sin(r), A[1] + x * Math.sin(r) + y * Math.cos(r)]; };
    const Tp = corner(-74, -150), fade = 1 - clamp((p - 0.255) / 0.045), cs2 = sm(0.1, 0.13, p);
    let straps = "";
    if (fade > 0.01) [-1, 1].forEach((g) => { const on = [Tp, back(520, g * 100, -120), back(470, g * 118, 20), back(380, g * 128, 120), back(250, g * 146, 130)], slip = [Tp, [Tp[0] + 30, Tp[1] + 40], [Tp[0] + 56, Tp[1] + 90], [Tp[0] + 62, Tp[1] + 140], [Tp[0] + 50, Tp[1] + 185]];
      const hd = g < 0 ? [Tp, [lerp(Tp[0], Hs[0], 0.2) + 14, lerp(Tp[1], Hs[1], 0.25)], [lerp(Tp[0], Hs[0], 0.5) + 10, lerp(Tp[1], Hs[1], 0.55)], [lerp(Tp[0], Hs[0], 0.8), lerp(Tp[1], Hs[1], 0.82)], Hs] : slip;
      const pts = on.map((q, i) => [lerp(lerp(q[0], slip[i][0], s1), hd[i][0], cs2), lerp(lerp(q[1], slip[i][1], s1), hd[i][1], cs2)]), d = AU.smooth(pts);
      straps += `<g opacity="${f(fade)}"><path d="${d}" stroke="${AU.INK}" stroke-width="${f(30 * kk + 5)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${AU.tone(AU.A.strap, 0.25)}" stroke-width="${f(30 * kk)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; });
    const packSvg = `<g transform="${xf}">${AU.backpack("side", { night: 0.2 }, t)}</g>`;
    // his fingers closed round the strap
    let fin = ""; if (p > 0.12 && p < 0.262) { const q = sm(0.12, 0.16, p), col = AU.tone(AU.A.skin, 0.25); for (let i = 0; i < 4; i++) { const x0 = Hs[0] - 14 + i * 9, d = `M${f(x0)},${f(Hs[1] - 12)} q${f(8 * q)},${f(14)} ${f(2)},${f(26 * q + 4)}`; fin += `<path d="${d}" stroke="${AU.INK}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${col}" stroke-width="8" stroke-linecap="round" fill="none"/>`; } }
    // the ground contact (the snow line is GY) and the snow thrown up at the landing and at the topple
    const flat = Math.sin(Math.PI / 2 * top * top), shx = A[0] + 129 * flat - 45 * (1 - flat), near = 1 - clamp((GY - (A[1])) / 200);
    let puff = ""; { const cloud = (cx, cy, u, a, seed) => { let o = ""; if (u <= 0 || u >= 1) return o; for (let i = 0; i < 6; i++) { const dir = i < 3 ? -1 : 1, rr = 12 + u * 30 + 6 * hash(seed + i), px = cx + dir * (10 + u * (50 + 26 * hash(seed + i * 3))), py = cy - 8 - u * (18 + 22 * hash(seed + i * 5)); o += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(rr * 1.2)}" ry="${f(rr * 0.8)}" fill="#f2f6ff" opacity="${f(a * (1 - u) * 0.85)}" filter="url(#yo-b6)"/>`; } return o; };
      puff = cloud(A[0] - 40, GY, (p - 0.312) / 0.14, 1, 31) + cloud(A[0] + 250, GY, (p - 0.4) / 0.14, 0.8, 47); }
    return L.back + L.front + contact(shx, GY + 5, 40 + 100 * flat, 0.42 * near) + rim(me.svg, "lampL") + packSvg + straps + fin + puff + L.light + flakes(t, { seed: 7 }); },
  // 6 ECU his ear, 3/4 from behind; the creature's lower face enters from the left: the grin 30-40 px from his ear: "Carry me".
  // The lips shape the whisper ("Car-ry-me", t = 0.5 / 0.68 / 0.88 s into the shot), the head leans in a hair on every syllable; he recoils (neck + shoulders) a beat later.
  (t) => { const g = (c, w) => Math.exp(-(((t - c) / w) ** 2)), env = Math.min(1, g(0.5, 0.07) + g(0.68, 0.06) + g(0.88, 0.09)), rec = Math.min(1, g(0.55, 0.1) + g(0.73, 0.08) + g(0.95, 0.14));
    const base = { k: 34.5, yaw: 222, night: 0.25, light: 1, fear: 0.5, pack: "off", hoodLift: 0.3 }, h0 = AU.lukas({ x: 0, y: 0, ...base }, t).head;
    const me = AU.lukas({ x: 880 - h0.x, y: 990 - h0.y, ...base, shrug: 0.32 * rec, headTilt: -2.2 * rec, nod: -2.5 * rec, strain: 0.35 * rec }, t);
    const L = ST.laneSide(t, { rim: 160, floor: 2400, lampX: 1300, lampH: 1100, trunks: [] });
    const wh = 0.1 + 0.9 * Math.sqrt(env), gr = clamp(0.7 - 0.55 * g(0.5, 0.1) - 0.2 * g(0.68, 0.07) + 0.3 * g(0.88, 0.1));   // "Car" rounds the lips, "me" spreads them
    let s = L.back + ST.glow(980, 260, 300, "warm", 0.5);
    s += `<g transform="translate(${f(246 + 18 * env)},${f(890 - 7 * env)}) scale(3.4)" filter="url(#au-rim-lampR)">${auHeadOnly(58, { whisper: wh, grin: gr, look: [1, 0.2] }, t)}</g>`;
    return s + me.svg + YO.puff(560, 1200, 50, t, 0.6, 3); },
  // 7 earlier tonight: Oma in her open door wraps his scarf; the hall behind her at her scale, Opa's stick in the stand
  (t) => { const Hl = ST.hall(t, { floorY: 1380, hookX: 470, hookY: 470, stairX: 860, lampX: 380, lampY: 150, photoX: 640, photoY: 300 });
    let s = Hl.back + Hl.light;
    // the door frame (we stand on the doorstep), the leaf swung in at the right, the snowy step and the night at the bottom
    s += `<rect x="-20" y="-20" width="120" height="1960" fill="#4a3426" stroke="${AU.INK}" stroke-width="3"/><rect x="-20" y="-20" width="1120" height="70" fill="#4a3426" stroke="${AU.INK}" stroke-width="3"/>` + `<path d="M980,60 L1100,30 L1100,1700 L980,1640 Z" fill="#3f7466" stroke="${AU.INK}" stroke-width="3"/>`;
    s += `<rect x="-20" y="1640" width="1120" height="300" fill="#7a7a9a" stroke="${AU.INK}" stroke-width="3"/><path d="M-20,1660 Q540,1630 1100,1660 L1100,1700 L-20,1700 Z" fill="#e4ecfb"/>`;
    // ACT.v: 0 = 7 (she takes the loose end and pulls it taut), 1 = 7d (she tucks it and smooths the fold, then lowers her hands), 2/3 = 7b/7c (her warning:
    // hands lowered, his smile goes, he meets her eyes and nods once). w = the wrap, 0..1 across 7 + 7d.
    const v7 = ACT.v, pp = ACT.p ?? 1, w = v7 === 0 ? pp * 0.5 : v7 === 1 ? 0.5 + pp * 0.5 : 1, rg = (a, b, x0, x1) => { const q = clamp((w - x0) / (x1 - x0)); return a + (b - a) * q * q * (3 - 2 * q); };
    const warn = v7 >= 2, wp = v7 === 2 ? pp * 0.5 : v7 === 3 ? 0.5 + pp * 0.5 : 0, rw = (a, b, x0, x1) => { const q = clamp((wp - x0) / (x1 - x0)); return a + (b - a) * q * q * (3 - 2 * q); };
    // his gaze FOLLOWS her hands through the wrap (w 0..1 over 7 + 7d): out to the loose end as she pulls it taut (w .12-.3: eyes right and a little up), back down to the knot
    // (turn7 is capped so head yaw stays < 53 deg: the head drawing switches 3/4 -> profile at 53.1, a hard cut; the eyes carry the look)
    // under his chin (.42-.6) and the smoothing (eyes down), down with her hands as they drop, then UP to meet her eyes (.88-1.0, held through 7b/7c); the head follows a little
    const lookX7 = warn ? 0.9 : rg(rg(rg(0.5, 0.95, 0.12, 0.3), 0.5, 0.42, 0.6), 0.9, 0.9, 1.0);
    const lookY7 = warn ? -0.1 : rg(rg(rg(0.9, 0.62, 0.12, 0.3), 1.0, 0.42, 0.6), -0.1, 0.88, 1.0);
    const nod7 = 16 + 5 * Math.sin(t * 1.3) + 6 * (lookY7 - 0.9), nodBump = warn ? 9 * Math.sin(Math.PI * clamp((wp - 0.42) / 0.16)) : 0, turn7 = 2 * (lookX7 - 0.5), smile7 = warn ? rw(0.4, 0, 0.0, 0.2) : 0.4;
    let me = AU.lukas({ x: 330, y: 2430, k: 10, yaw: 52, look: lookX7, lookY: lookY7, turn: turn7, nod: warn ? rw(nod7, 9, 0, 0.2) + nodBump : nod7, smile: smile7, stern: warn ? rw(0, 0.7, 0.05, 0.3) : 0, wt: 1, night: 0.15, light: 1 }, t);
    // the scarf end is drawn here (so the cloth can follow her hand): take the one hanging in the character out
    me = { ...me, svg: me.svg.replace(/<path d="M[^"]* L[^"]* L[^"]* L[^"]* Z" fill="#c8403a"[^>]*\/>/, "").replace(/<path d="M[^"]* l64,0" stroke="#f2e4c6" stroke-width="12"[^>]*\/>/g, "").replace(/<path d="M[^"]* l[-\d.]+,22" stroke="#c8403a" stroke-width="5"[^>]*\/>/g, "") };
    const J7 = me.J, fw = J7.fwd, at = (h, lat, z) => me.toS([J7.sp(h)[0] + lat + fw[0] * z, J7.sp(h)[1] + fw[1] * z, J7.sp(h)[2] + fw[2] * z]);
    const K = at(500, -40, 133), E0 = at(200, -50, 153), Fd = at(430, -10, 150);          // the knot under his chin, the hanging end, the fold below the chin
    const oo = { x: 730, y: 2330, k: 9.6, yaw: -52 }, sh = me.toS([J7.shL[0], J7.shL[1] - 30, J7.shL[2] + 20]);
    // the loose end: hangs, is taken (0.05-0.2), pulled taut out toward her (0.2-0.4), carried up and across to the knot (0.4-0.62), tucked (0.62-0.72); the fold is held from 0.05
    const sw7 = Math.sin(t * 1.6) * 8, tug = Math.sin(t * 9) * 5 * clamp(1 - Math.abs(w - 0.3) * 6);
    const Hend = { x: rg(rg(rg(rg(E0.x + sw7, E0.x + 50, 0.05, 0.12), E0.x + 190 + tug, 0.2, 0.4), K.x + 20, 0.4, 0.62), K.x + 6, 0.62, 0.72), y: rg(rg(rg(rg(E0.y, E0.y, 0.05, 0.12), E0.y - 30 + tug * 0.5, 0.2, 0.4), K.y + 120, 0.4, 0.62), K.y + 62, 0.62, 0.72) };
    const tail = rg(1, 0.35, 0.62, 0.74);
    // ribbon from the knot to the end (centre line a quad bezier with a sag that goes when it is taut)
    const taut = rg(0, 1, 0.2, 0.4) * (1 - rg(0, 1, 0.4, 0.55)), sag = 38 * (1 - taut * 0.9);
    const Ex = K.x + (Hend.x - K.x) * tail, Ey = K.y + (Hend.y - K.y) * tail, cx = (K.x + Ex) / 2, cy = (K.y + Ey) / 2 + sag * Math.min(1, Math.hypot(Ex - K.x, Ey - K.y) / 120), rd = `M${f(K.x)},${f(K.y)} Q${f(cx)},${f(cy)} ${f(Ex)},${f(Ey)}`;
    const rib = `<path d="${rd}" fill="none" stroke="${AU.INK}" stroke-width="${f(68 + 5)}" stroke-linecap="butt"/><path d="${rd}" fill="none" stroke="#c8403a" stroke-width="68"/><path d="${rd}" fill="none" stroke="#f2e4c6" stroke-width="68" stroke-dasharray="12 ${f(Math.max(40, Math.hypot(Ex - K.x, Ey - K.y) * 0.4))}" stroke-dashoffset="-30"/>` + [-24, -8, 8, 24].map((d2) => `<path d="M${f(Ex + d2)},${f(Ey)} l${f(sw7 * 0.3)},22" stroke="#c8403a" stroke-width="6" stroke-linecap="round"/>`).join("");
    // her hands: upper = on the fold under the chin (hold: thumb over, fingers behind the red cloth), lower = on the loose end; at the end she smooths the scarf flat
    const pat = Math.sin(clamp((w - 0.74) / 0.12) * Math.PI * 2) * 0.5 + 0.5, drop = rg(0, 1, 0.86, 1), drp = warn ? 1 : drop;
    const Rtar = { x: Fd.x + 4 + 6 * Math.sin(t * 3.1) * (1 - rg(0, 1, 0.74, 0.8)), y: Fd.y + 6 + 14 * pat * rg(0, 1, 0.74, 0.8) };
    const Ltar = { x: Hend.x + 24, y: Hend.y + 20 };
    const lowL = (J) => [J.shL[0] + 34, J.shL[1] + 460, J.shL[2] + 40], lowR = (J) => [J.shR[0] - 34, J.shR[1] + 460, J.shR[2] + 40];
    const mix3 = (a, b, q) => a.map((x, i) => x + (b[i] - x) * q), rise = rg(0, 1, 0, 0.07);
    const wR = (J) => mix3(mix3(lowR(J), reachTo(oo, Rtar.x, Rtar.y, 140), rise), lowR(J), drp), wL = (J) => mix3(mix3(lowL(J), reachTo(oo, Ltar.x, Ltar.y, 120), rise), lowL(J), drp);
    const handOpen = w > 0.76;
    const talk7 = 0.4 + 0.4 * Math.sin(t * 8);
    const om = AU.oma({ ...oo, wR, wL, elR: [-0.9, -0.5, -0.3], elL: [0.9, 0.8, -0.5], poseR: warn || handOpen ? "open" : "hold", barR: { d: 36, fill: "#c8403a" }, poseL: warn || w > 0.7 ? "open" : "hold", barL: { d: 36, fill: "#c8403a" }, talk: talk7, smile: 0.5, stern: warn ? rw(0.0, 0.8, 0, 0.2) : 0, look: -0.4, lookY: warn ? rw(0.6, -0.2, 0, 0.2) : 0.6, night: 0, light: -1, breath: 1 }, t);
    return s + rim(me.svg, "lampR") + rib + om.svg + flakes(t, { seed: 8, cnt: 40, r: 6 }); },
  // 8 Oma close: the rule (the hall crisp behind her, the blue night on her face)
  (t) => { const Hl = ST.hall(t, { floorY: 1760, hookX: 40, hookY: 640, stairX: 760, lampX: 330, lampY: 200, photoX: 520, photoY: 380 });
    // her eyeline is Lukas at the door, screen-left of her in the two-shot (shot 7: she faces left): the head turns left, the eyes go left and a little UP
    // to his face. w runs 0..1 across 8 (v 0) + 8b (v 1): blinks, a brow lift for "Opa carried one home", the head dips on "He never stood straight again"
    const pp8 = ACT.p ?? 1, w8 = ACT.v === 1 ? 0.66 + pp8 * 0.34 : pp8 * 0.66, sm8 = (a, b, x0, x1) => { const q = clamp((w8 - x0) / (x1 - x0)); return a + (b - a) * q * q * (3 - 2 * q); };
    const bl = [0.14, 0.43, 0.7, 0.88].reduce((m, c) => Math.max(m, clamp(1 - Math.abs(w8 - c) / 0.014)), 0), dip = Math.sin(Math.PI * clamp((w8 - 0.7) / 0.12));
    const om = AU.oma({ x: 520, y: 960 + 23 * 143, k: 23, yaw: -26 + 4 * Math.sin(t * 0.8) + sm8(0, -5, 0.1, 0.5), turn: -6 * Math.sin(t * 0.55 + 1) + sm8(0, -8, 0.3, 0.6), nod: 4 * Math.sin(t * 1.7) + 7 * dip, headTilt: 2.5 * Math.sin(t * 0.9) + sm8(0, 3, 0.4, 0.7), talk: (0.5 + 0.5 * Math.sin(t * 7)) * (0.75 + 0.25 * Math.sin(t * 2.3)), stern: sm8(1, 0.35, 0.3, 0.55) + 0.2 * dip, fear: sm8(0, 0.45, 0.3, 0.55) * (1 - 0.5 * dip), blink: bl, strain: 0, look: -0.85 + 0.1 * Math.sin(t * 1.3), lookY: -0.05 + sm8(0, 0.15, 0.6, 0.85), night: 0.15, light: -1 }, t);
    return Hl.back + Hl.light + rim(om.svg, "blueR"); },
  // 9 the last bus pulls away from the crossroads; its red lights fade into the snow (the post well clear of it).
  // He stands (the walk rig held with both boots down: from behind the stride does not show), his head follows the bus, his weight shifts onto one leg,
  // and in the last second he takes his first step away.
  (t) => { const p = ACT.p == null ? 0.35 : ACT.p, sm = (a, c, x) => { const u = clamp((x - a) / (c - a)); return u * u * (3 - 2 * u); };
    const X = ST.crossroads(t, { hor: 920, bus: clamp(0.35 + t * 0.2), postX: 1040, postY: 1560, postH: 700, lampX: 120, lampY: 1480, lampH: 1000 });
    const follow = sm(0.05, 0.75, p), wt = sm(0.3, 0.6, p) * (1 - sm(0.7, 0.85, p)), go = sm(0.68, 1, p), turnBack = sm(0.62, 0.86, p);
    const y0 = 1700 - 22 * go, k0 = 3.6 - 0.08 * go, px = 500 + 3 * go;
    const me = AU.lukas({ x: px, y: y0, k: k0, yaw: 170, pose: "walk", step: 2 * Math.PI * (0.05 + 0.5 * go), bend: 0, lean: 6, dip: 0, turn: lerp(16, -12, follow) * (1 - turnBack) + 0 * turnBack, headTilt: -2 * follow * (1 - turnBack), lookY: -0.6 * follow * (1 - turnBack), tilt: 3.2 * wt, shDrop: 28 * wt, night: 0.35, light: -1 }, t);
    return X.back + X.post + X.front + contact(px, y0 + 4, 110 - 4 * go) + rim(me.svg, "lampL") + X.light + flakes(t, { seed: 9 }); },
  // 10 the little dog under the signpost, wagging; he crouches and pats it (its shadow is far too long)
  // the dog sits clear of the post (x 500), its shadow lies on the snow from its paws; he looks DOWN at it, his palm lands on its head
  // at p 0.3, strokes it twice to p 0.8 and lifts off; the dog leans into the hand (ears and head tilt)
  (t) => { const X = ST.crossroads(t, { hor: 820, bus: 0, postX: 640, postY: 1520, postH: 820, lampX: 1000, lampY: 1420, lampH: 980, shelterX: -60 });
    const cont = P(0, 1, 0.22, 0.34) * (1 - P(0, 1, 0.82, 0.94)), stroke = Math.sin(P(0, 1, 0.34, 0.82) * Math.PI * 4) * P(1, 1, 0, 1), lean = cont * (0.4 + 0.6 * Math.abs(Math.sin(P(0, 1, 0.34, 0.82) * Math.PI * 2)));
    const d = AU.dog({ x: 525, y: 1540, k: 4.4, view: "front", wag: 1 + cont, tilt: 10 + 6 * Math.sin(t * 2) + (-12 * cont + 6 * stroke * cont), ear: 1.3 * cont, blink: cont > 0.6 && Math.sin(t * 9) > 0.93 ? 1 : 0, night: 0.2 }, t);
    const o10 = { x: 330, y: 1580, k: 4.3, yaw: 70 };
    // the palm: from hovering beside the head (before contact) down onto its crown, stroking along the head (x) and back
    const hx = d.head.x - 18 + 26 * stroke * cont - 40 * (1 - cont), hy = d.head.y - 20 - 16 * (1 - cont) + 6 * Math.abs(stroke) * cont - 46 * P(0, 1, 0.82, 0.96) - 70 * (1 - P(1, 1, 0, 1)) * 0;
    const me = AU.lukas({ ...o10, pose: "crouch", wL: (J) => reachTo(o10, hx, hy, 480), poseL: "palm", smile: 0.8, headTilt: 16, look: 0.5, lookY: 1, night: 0.25, light: 1 }, t);
    let s = X.back + X.post;
    s += AU.shadowOf(d.inner, { x: 525, y: 1544, kk: 0.44, m: [1.0, 0, -1.1, -0.3], op: 0.85 });         // its shadow is rooted at its paws and lies on the clear snow to the RIGHT, away from Lukas (his boot shadow is at the left) and toward us
    return s + X.front + contact(330, 1586, 140) + rim(d.svg, "lampR") + rim(me.svg, "lampR") + X.light + flakes(t, { seed: 10 }); },
  // 11 he looks back: it sits right behind him, closer, a little bigger (11 = ACT.v 0, 11b = ACT.v 1: one continuous action, 11b starts where 11 ends)
  // the dog stands up, trots a few SHORT planted steps (steps follow the ground it covers), sits again; he takes one forward step with planted boots,
  // his shoulders turn and his head and eyes come round and DOWN onto the dog in 11b
  // The lane is ONE drawing extended 160 px left of x 0 (ext), so the 11b crop never runs out of background and there is no seam. The dog is ONE drawing: the stand/sit
  // change happens in a single frame at the low point of a small crouch (the drawing is squashed to 0.82 about its paws and back over +-0.15 s), never a cross-fade;
  // the sat dog is placed so its front paws stay where the standing dog's were. In 11b the dog stands up and WALKS the last bit toward him (no sit at the cut).
  (t) => { const L = ST.laneSide(t, { rim: 600, floor: 1480, lampX: 300, lampH: 1000, trunks: [[980, -1]], ext: 160 }), v1 = ACT.v === 1;
    const sm = (a, b, p0, p1) => { const q = clamp((((ACT.p ?? 1) - p0) / (p1 - p0))); return a + (b - a) * q * q * (3 - 2 * q); };
    const pq = ACT.p ?? 1, g0 = v1 ? 0.12 : 0.1, g1 = 0.6, hw = 0.15 / (v1 ? 2.88 : 1.95), bump = (g) => (Math.abs(pq - g) < hw ? 0.5 * (1 + Math.cos(Math.PI * (pq - g) / hw)) : 0);
    const uu = clamp((pq - 0.12) / 0.88), qq = uu * uu * (2 - uu);   // 11b: the walk eases in and keeps its speed to the cut
    const dx = v1 ? 175 + 215 * qq : sm(70, 175, 0.1, 0.6), dk = v1 ? 4.6 + 0.6 * qq : sm(4.0, 4.6, 0.1, 0.6);
    const sit = v1 ? pq < g0 : (pq < g0 || pq >= g1), crouch = bump(g0) + (v1 ? 0 : bump(g1));
    const dph = (dx - (v1 ? 175 : 70)) / 24, ddx = dx + (sit ? 78 * dk / 10 : 0);
    const dog1 = AU.dog({ x: ddx, y: 1640, k: dk, step: dph, flip: 1, wag: 1, tilt: 8, night: 0.15, look: 1, sit: sit ? 1 : 0 }, t);
    const d = { svg: `<g transform="translate(0,1640) scale(1,${f(1 - 0.18 * crouch)}) translate(0,-1640)">${dog1.svg}</g>` };
    // Lukas: the step phase 2.6 -> 2.6 + pi over 11 p .12-.7 (hips advance 32 px/rad * sin(yaw) so the planted boot is fixed to the snow), then he stands.
    // His backward glance: the HEAD is turned round (head yaw hy) and the eyes are cranked all the way left and DOWN at the dog (it is behind him, low), chin tucked.
    const ph = v1 ? 2.6 + Math.PI : sm(2.6, 2.6 + Math.PI, 0.12, 0.7), yaw = v1 ? sm(118, 104, 0.1, 0.55) : sm(128, 118, 0.2, 0.7);
    const hy = v1 ? sm(-22, -42, 0.1, 0.6) : sm(22, -22, 0.2, 0.7), turn = hy - yaw;
    const mx = 660 + 0.5 * 233.55 / (0.58 * TAU) * Math.sin(128 * Math.PI / 180) * (ph - 2.6);
    const me = AU.lukas({ x: mx, y: 1600, k: 5.0, yaw, turn, step: ph, bend: 0.3, lean: 15, fear: 0.4, look: -1, lookY: v1 ? sm(0.9, 1, 0.1, 0.6) : sm(0.3, 0.9, 0.2, 0.7), nod: v1 ? 8 : sm(0, 8, 0.2, 0.7), headTilt: v1 ? sm(0, 12, 0.3, 0.65) : 0, night: 0.25, light: -1 }, t);
    return L.back + L.front + contact(ddx, 1644, 110 * dk / 4) + rim(d.svg, "lampL") + contact(mx, 1606, 140) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 11 }); },
  // 12 at the edge of the lamp pool the same tan dog, half behind the lamp base; its shadow starts at its paws, folds up
  // the bank at the floor line and rises 900 px: the dog's ear and scruff at the foot, growing shaggy into the hunched
  // back, the long arms, the narrow head. His own shadow beside it: short, his outline
  (t) => { const L = ST.laneSide(t, { rim: 380, floor: 1500, lampX: 150, lampH: 1050, lampY: 1640, trunks: [[1000, -1]], dark: 0.2 });
    // he travels with the gait: the planted boot is fixed to the snow (hips advance stride / 0.58 per cycle, 4.3 -> 0.43 px/mm)
    const mx12 = 600 + 0.43 * (270 * (1 - 0.45 * 0.3)) / (0.58 * TAU) * (3.6 * (t - 0.3));
    const d = AU.dog({ x: 210, y: 1660, k: 3.6, step: t * 9, night: 0.42 }, t), me = AU.lukas({ x: mx12, y: 1640, k: 4.3, yaw: 90, step: 1 + t * 3.6, bend: 0.3, lean: 15, fear: 0.6, turn: -30, look: -0.8, night: 0.3, light: -1 }, t);
    const beast = AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 1, side: 1, face: 0 }, t), pup = AU.dog({ x: 0, y: 0, k: 10, sit: 1 }, t);
    let s = L.back;
    s += AU.shadowOf(d.inner, { x: 290, y: 1664, kk: 0.36, m: [1.5, 0, -1.2, 0.3], op: 0.7 });                     // on the snow, from its paws to the bank
    s += `<g filter="url(#au-shag)">` + AU.shadowOf(beast.inner, { x: 470, y: 1440, kk: P(0.25, 0.62), m: [1.0, 0, -0.08, 1.0], op: 0.78 }) + AU.shadowOf(pup.inner, { x: 470, y: 1505, kk: 0.4, m: [1, 0, 0, 1], op: 0.78 }) + `</g>`;
    s += AU.shadowOf(me.inner, { x: mx12 - 20, y: 1500, kk: 0.43, m: [1.0, 0, -0.1, 0.62], op: 0.55 });
    return s + rim(d.svg, "lampL") + L.front + contact(mx12, 1646, 120) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 12 }); },
  // 13 the shadow leaps and LANDS on his: arms over its head, spread hands; his knees buckle, arms thrown forward
  // starts exactly where shot 12 ends (same lamp, his gait and x, the shadow at 470/1440 with the pup at its foot), the shadow
  // arcs over onto his back (contact p 0.55); his knees flex and the snow puffs at the contact; he walks the gait to a planted stop first
  (t) => { const L = ST.laneSide(t, { rim: 380, floor: 1500, lampX: 150, lampH: 1050, lampY: 1640, trunks: [[1000, -1]], dark: 0.2 }), sm13 = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
    const u = t - 0.3, pc = 0.55, pp = ACT.p ?? 1, g = (uu) => { const T1 = 0.48, D = 0.4; return uu < T1 ? uu : uu < T1 + D ? uu - (uu - T1) ** 2 / (2 * D) : T1 + D / 2; };
    const bend = P(0.3, 1, 0.53, 0.7), lean = P(15, 34, 0.53, 0.7), fear = P(0.6, 1, 0.42, 0.58), thr = P(0, 1, 0.55, 0.72);
    const mx = 600 + 99.2 * 1.5 + 27.56 * 3.6 * g(u) - 26.1 * (bend - 0.3), mid = (a, b) => a + (b - a) * thr;
    const wL = (J) => { const sw = Math.sin(J.p) * 120 * (1 - J.bend * 0.5); return [mid(J.shL[0] + 34 + J.bend * 20, 140), mid(J.shL[1] + 490, J.hip[1] + 40), mid(J.shL[2] - sw + J.bend * 80, 420)]; };
    const wR = (J) => { const sw = Math.sin(J.p) * 120 * (1 - J.bend * 0.5); return [mid(J.shR[0] - 34 - J.bend * 20, -140), mid(J.shR[1] + 490, J.hip[1] + 80), mid(J.shR[2] + sw + J.bend * 80, 460)]; };
    const me = AU.lukas({ x: mx, y: 1640, k: 4.3, yaw: 90, pose: "walk", step: 1 + 1.8 * 3.6 + 3.6 * g(u), bend, lean, fear, wL, wR, poseL: "open", poseR: "open", look: -0.8, turn: P(-30, 0, 0.5, 0.7), night: 0.3, light: -1 }, t);
    // shot 12's hunched shaggy silhouette: the leap is an arc (rises, tips over) from 12's last position onto his back
    const BXE = 170, BYE = 1500, BKE = 0.36;
    const beast = AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 1, side: 1, face: 0 }, t), pup = AU.dog({ x: 0, y: 0, k: 10, sit: 1 }, t);
    // the dog beside the lamp stays at its shot-12 place (same gait phase: shot 12 ran 1.5 s) and dissolves AS the shadow peels off the bank (one drawing, fading)
    const fv = 1 - sm13(0, 0.25, pp), t12 = t + 1.5, dg = AU.dog({ x: 210, y: 1660, k: 3.6, step: t12 * 9, night: 0.42 }, t12);
    // the arc ends ON his shoulders/back (not on the bank behind him): the shadow comes down to his upper back and shrinks onto it as it lands
    const lu = clamp(pp / pc), le = lu * lu * (3 - 2 * lu), bx = lerp(470, mx - BXE, le), by = lerp(1440, BYE, le) - 170 * Math.sin(Math.PI * le), bk = lerp(0.62, BKE, le), br = lerp(0, 18, le) + (pp > pc ? 3 * Math.sin((t - 0.3 - pc * 1.53) * 6) * Math.exp(-(pp - pc) * 5) : 0);
    let s = L.back + `<g filter="url(#au-shag)"><g transform="translate(${f(bx)},${f(by)}) rotate(${f(br)}) translate(${f(-bx)},${f(-by)})">${AU.shadowOf(beast.inner, { x: bx, y: by, kk: bk, m: [1.0, 0, -0.08, 1.0], op: 0.78 + 0.14 * le })}</g>` + AU.shadowOf(pup.inner, { x: 470, y: 1505, kk: 0.4, m: [1, 0, 0, 1], op: 0.78 * fv }) + `</g>` + AU.shadowOf(dg.inner, { x: 290, y: 1664, kk: 0.36, m: [1.5, 0, -1.2, 0.3], op: 0.7 * fv }) + AU.shadowOf(me.inner, { x: mx - 20, y: 1500, kk: 0.43, m: [1.0, 0, -0.1, 0.6], op: 0.5 });
    // the snow puff at the contact: a burst round his boots and under the weight on his back
    const bt = clamp((pp - pc) / 0.4), bur = (cx, cy, r, sd) => { let q = ""; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + 0.8 * hash(sd + i)), d = r * (0.3 + 0.9 * hash(sd + i * 3)) * (1 - (1 - bt) ** 2); q += `<circle cx="${f(cx + Math.cos(a) * d * 1.4)}" cy="${f(cy + Math.sin(a) * d * 0.6)}" r="${f(r * (0.22 + 0.2 * hash(sd + i * 5)) * (0.6 + bt))}" fill="#eef4ff" opacity="${f(0.7 * Math.sin(Math.PI * Math.min(1, bt * 1.1)) * (pp >= pc ? 1 : 0))}"/>`; } return `<g filter="url(#yo-b6)">${q}</g>`; };
    return s + (fv > 0.004 ? `<g opacity="${f(fv)}">${rim(dg.svg, "lampL")}</g>` : "") + L.front + rim(me.svg, "lampL") + bur(mx + 50, 1668, 120, 2) + bur(mx - 120, 1672, 100, 6) + L.light + flakes(t, { seed: 13, cnt: 140 }); },
  // 14 the church clock, close: 11:58
  (t) => { const C = ST.clockClose(t, { clock: [11, ACT.p == null ? 58 : (t < 0.9 ? 57.6 : 58)], y: 1180, r: 330 }); return C.back + C.light + flakes(t, { seed: 14 }); },
  // 15 the phone call: Oma in her lit kitchen, the receiver at her ear, the cord to the wall phone | Lukas bent double,
  // facing her across the split, the phone glowing on his cheek, a grey hand on his shoulder
  (t) => { const K = ST.kitchen(t, { phoneX: -300, phoneY: 640 });
    const oo = { x: 250, y: 2720, k: 12, yaw: 40 };
    // Oma: her words come at a word rate, a stressed one every 1.1 s opens the mouth wide and lifts the brow; the grip on the receiver tightens once (t 1.2-2.1)
    const wd = Math.abs(Math.sin(t * Math.PI * 3.4)), stress = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 / 1.1 + 0.4)), 4), tight = Math.pow(Math.sin(Math.PI * clamp((t - 1.2) / 0.9)), 2);
    const omo = { talk: clamp(0.2 + 0.45 * wd + 0.4 * stress), brow: stress, fear: 1, look: 0.4, night: 0, light: 1 };
    const om0 = AU.oma({ ...oo, ...omo }, t), ear = om0.ear;
    // the receiver: earpiece at her ear, mouthpiece toward her jaw; her hand holds it at the middle, the elbow folded down inside her panel (one arm: shoulder -> elbow -> wrist)
    const E = { x: ear.x + 8, y: ear.y - 4 }, M = { x: ear.x + 62, y: ear.y + 196 }, G = { x: lerp(E.x, M.x, 0.5), y: lerp(E.y, M.y, 0.5) };
    const om = AU.oma({ ...oo, ...omo, wR: reachTo(oo, G.x - 34 + 1.5 * tight * Math.sin(t * 43), G.y + 52, 60), elbowR: reachTo(oo, 108, 1452, 40), poseR: "hold", barR: { d: 46, fill: "#2a2530" }, wL: (J) => [10, J.neck[1] + 220, J.neck[2] + 140], poseL: "palm", foreFrontL: 1 }, t);
    const mixHex = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
    const ax = M.x - E.x, ay = M.y - E.y, al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al, nx = -uy, ny = ux, skinO = AU.tone(AU.A.oSkin, 0), hs = `${f(E.x)},${f(E.y)} ${f(M.x)},${f(M.y)}`;
    let rcv = `<path d="M${hs.replace(" ", " L")}" stroke="${AU.INK}" stroke-width="40" stroke-linecap="round" fill="none"/><path d="M${hs.replace(" ", " L")}" stroke="#2a2530" stroke-width="32" stroke-linecap="round" fill="none"/>`;
    rcv += [[E, -1], [M, 1]].map(([q, sg]) => `<ellipse cx="${f(q.x - sg * ux * 4)}" cy="${f(q.y - sg * uy * 4)}" rx="34" ry="26" transform="rotate(${f(Math.atan2(uy, ux) * 180 / Math.PI + 90)} ${f(q.x)} ${f(q.y)})" fill="#2a2530" stroke="${AU.INK}" stroke-width="4"/>`).join("");
    rcv += `<path d="M${f(E.x + nx * 15)},${f(E.y + ny * 15)} L${f(M.x + nx * 15)},${f(M.y + ny * 15)}" stroke="#e4dccb" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/><path d="M${f(E.x - 28)},${f(E.y - 14)} q-4,-14 24,-22" stroke="#e4dccb" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    // four fingers wrapped over the handle, a thumb behind it; the squeeze presses them in and whitens the knuckles
    for (let i = 0; i < 4; i++) { const u = 0.4 + i * 0.07 + 0.015, cx = lerp(E.x, M.x, u), cy = lerp(E.y, M.y, u), r1 = 14 - 3 * tight, x0 = cx - nx * (26 - 3 * tight), y0 = cy - ny * (26 - 3 * tight), x1 = cx + nx * (21 - 2 * tight), y1 = cy + ny * (21 - 2 * tight);
      rcv += `<path d="M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}" stroke="${AU.INK}" stroke-width="${f(r1 + 5)}" stroke-linecap="round"/><path d="M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}" stroke="${mixHex(skinO, "#fff1e4", 0.5 * tight)}" stroke-width="${f(r1)}" stroke-linecap="round"/>`; }
    rcv += `<path d="M${f(lerp(E.x, M.x, 0.34) - nx * 24)},${f(lerp(E.y, M.y, 0.34) - ny * 24)} l${f(ux * 40)},${f(uy * 40)}" stroke="${AU.INK}" stroke-width="19" stroke-linecap="round"/><path d="M${f(lerp(E.x, M.x, 0.34) - nx * 24)},${f(lerp(E.y, M.y, 0.34) - ny * 24)} l${f(ux * 40)},${f(uy * 40)}" stroke="${skinO}" stroke-width="14" stroke-linecap="round"/>`;
    const cord = `<path d="M${f(M.x - 8)},${f(M.y + 18)} ${Array.from({ length: 14 }, (_, i) => `q${f(-8)},${i % 2 ? 14 : -14} ${f((-30 - M.x) / 14)},${f((1250 - M.y) / 14)}`).join(" ")}" stroke="#e6dcc4" stroke-width="7" fill="none"/>`;
    const left = K.back + K.light + cord + om.svg + rcv;
    const L = ST.laneSide(t, { rim: 520, floor: 1700, lampX: 1180, lampH: 1100, trunks: [[640, 1]] });
    // Lukas strains: jaw tight, eyes open with a blink or two, small breath puffs, a dark phone with a light edge and the fingers round it
    const blink = Math.max(0, 1 - Math.abs(t - 1.0) / 0.1, 1 - Math.abs(t - 2.7) / 0.1, 1 - Math.abs(t - 3.9) / 0.1);
    const lk = { k: 11, yaw: -90, pose: "walk", step: 0.3, bend: 1, lean: 55, nod: 6, pack: "off", wL: (J) => [120, J.head[1] + 50, J.head[2] + 10], elL: [0.3, 1, 0], poseL: "hold", barL: { d: 30, fill: "#171a30" }, wR: (J) => [-110, J.kR[1] - 60, J.kR[2] + 40], poseR: "palm", strain: 1, blink, rider: { arms: "shoulders", slide: 1, noHead: 1, side: 1 }, night: 0.25, light: 1 };
    const h0 = AU.lukas({ x: 0, y: 0, ...lk }, t).head, me = AU.lukas({ x: 800 - h0.x, y: 1000 - h0.y, ...lk }, t);
    const pe = me.ear, sk2 = AU.tone(AU.A.skin, 0.25), tilt = -10;
    let ph = `<g transform="translate(${f(pe.x + 6)},${f(pe.y + 2)}) rotate(${tilt})"><rect x="-27" y="-66" width="54" height="132" rx="14" fill="#14162c" stroke="${AU.INK}" stroke-width="4"/><rect x="-23" y="-62" width="46" height="124" rx="11" fill="none" stroke="#b8c8f4" stroke-width="2.6" opacity="0.9"/><rect x="-22" y="-56" width="9" height="112" rx="4" fill="#8fb4ff" opacity="${f(0.55 + 0.15 * Math.sin(t * 3))}"/><circle cx="2" cy="-54" r="3" fill="#2a2f55"/>`;
    for (let i = 0; i < 4; i++) { const y0 = -44 + i * 24; ph += `<path d="M36,${y0} L-10,${y0 + 3}" stroke="${AU.INK}" stroke-width="19" stroke-linecap="round"/><path d="M36,${y0} L-10,${y0 + 3}" stroke="${sk2}" stroke-width="14" stroke-linecap="round"/>`; }
    ph += `</g>`;
    const right = L.back + L.front + rim(me.svg + ph, "lampR") + breathPuff({ x: me.mouth.x - 10, y: me.mouth.y }, t, -1, 0.8, 15) + ST.glow(me.head.x - 40, me.head.y + 10, 110, "cool", 0.7) + L.light + flakes(t, { seed: 15 });
    return `<defs><clipPath id="spl"><rect x="0" y="0" width="532" height="${H}"/></clipPath><clipPath id="spr"><rect x="548" y="0" width="532" height="${H}"/></clipPath></defs>` +
      `<g clip-path="url(#spl)">${left}</g><g clip-path="url(#spr)">${right}</g><rect x="532" y="0" width="16" height="${H}" fill="#101530"/>`; },
  // 16 calm: the brook bridge from the water side; he leans over on both forearms and looks down at the black water.
  // Of the rider only two grey hands on his shoulders and one strand
  (t) => { const B = ST.bridgeSide(t, { deck: 1370, paraH: 290, lampX: 940, lampH: 1180, waterY: 1700 });
    // he leans toward the parapet over the shot and, as the narrator says it, looks down: chin and pupils tip down
    const me = AU.lukas({ x: 520, y: P(1765, 1815, 0, 0.85), k: P(7, 7.5, 0, 0.85), yaw: 0, lean: P(22, 46, 0, 0.85), nod: P(6, 34, 0.2, 0.85), pack: "off", wL: (J) => [190, -950, 260], wR: (J) => [-190, -950, 260], poseL: "palm", poseR: "palm", fear: 0.2, lookY: P(-0.3, 1.1, 0.2, 0.7), rider: { arms: "shoulders", slide: 1, noHead: 1, handsOnly: 3, armUp: 190, weight: 0.5 }, blink: 0.45, night: 0.3, light: 1 }, t);
    const strand = strokeP(`M${f(me.head.x + 70)},${f(me.head.y - 40)} q${f(20 + 8 * Math.sin(t))},60 ${f(10 + 12 * Math.sin(t * 1.3))},150`, 6, "#dcd8e2", `opacity="0.85"`);
    const streak = [0, 1, 2, 3, 4].map((i) => `<rect x="${f(890 + jit(i * 3, 30) + 8 * Math.sin(t * 2 + i))}" y="${1745 + i * 30}" width="${f(70 - i * 9)}" height="9" rx="4" fill="#ffc46a" opacity="${f(0.8 - i * 0.12)}"/>`).join("");
    // the lamp base sits on a small stone ledge (a corbel) built out of the parapet face at the deck line
    const ledge = `<path d="M780,1366 L1080,1366 L1080,1410 L1040,1410 L1020,1436 L860,1436 L840,1410 L780,1410 Z" fill="url(#au-stone)" stroke="${AU.INK}" stroke-width="3" stroke-linejoin="round"/><path d="M780,1410 L1080,1410" stroke="${AU.INK}" stroke-width="2.4" opacity="0.6"/><path d="M780,1368 Q940,1354 1080,1368 L1080,1382 Q940,1370 780,1382 Z" fill="#e4ecfb" stroke="${AU.INK}" stroke-width="2"/>`;
    return B.back + `<g clip-path="url(#au-c16)"><clipPath id="au-c16"><rect x="0" y="0" width="${W}" height="1300"/></clipPath>${rim(me.svg, "lampR")}${strand}</g>` + B.parapet + ledge + B.front + streak + breathPuff({ x: me.mouth.x, y: me.mouth.y + 10 }, t, 1, 0.8, 6) + B.light + flakes(t, { seed: 16 }); },
  // 17 THE HELD MOMENT: his reflection in the black brook, something grinning on his shoulders, arms round his neck
  (t) => heldMoment(t),
  // 18 Oma's window ahead: five lamps; he walks up the lane (constant world speed: the screen speed falls as he recedes) from the first pool to the first lamp, his bend
  // deepening from 0.40 to 0.58 (18b carries it on from 0.58). The two farthest lanterns are bigger and apart, each with its own pool, the house glow kept off them.
  (t) => { const p = ACT.p == null ? 0 : ACT.p, y = 760 + 1070 / (1 + 1.28 * p), kf = (y - 760) / 1070, x = 600 + 100 * kf, bend = lerp(0.4, 0.58, p);
    const L = ST.lanePersp(t, { vp: [600, 760], flx: -900, frx: 2200, rimLy: 380, rimRy: 330, house: 1, houseS: 1.25, houseDx: 70, treeW: 70,
      lamps: [{ x: 120, y: 1260, h: 820 }, { x: 330, y: 960, h: 360 }, { x: 415, y: 892, h: 235 }, { x: 468, y: 850, h: 172, pr: 2.0 }, { x: 538, y: 797, h: 120, pr: 2.4, a: 1 }] });   // the far pair: more room between them, each with its own pool
    const me = AU.lukas({ x, y, k: 4.6 * kf, yaw: 160, step: 1.4 + t * 2.2, bend, lean: 14 + 28 * bend, pack: "off", wL: (J) => [70, J.neck[1] + 90, J.neck[2] + 120], wR: (J) => [-70, J.neck[1] + 80, J.neck[2] + 120], poseL: "hold", poseR: "hold", elL: [1, 0.6, 0.4], elR: [-1, 0.6, 0.4], rider: { lean: 0.5, side: -1, arms: "neck", weight: 0.9, face: 30, rise: 120, headFront: 1 }, night: 0.35, light: -1 }, t);
    return L.back + ST.pool(140, 1400, 600, 260, 1) + L.front + contact(x, y + 6, 150 * kf) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 18 }); },
  // 19 the last lamp: he falls to one knee; its forearm under his chin over the scarf, the hand hooked on his far shoulder;
  // his hand ON that arm, the thumb under it
  (t) => { const L = ST.laneSide(t, { rim: 520, floor: 1600, lampX: 900, lampH: 1180, trunks: [[100, 1]] });
    // the buckle happens in the shot: P 0-0.3 from a deep standing crouch to the rear knee in the snow (shot clock 3.16 s when the board gives no P)
    const pg = (a, b2, p0, p1) => { const pr = ACT.p ?? clamp((t - 0.3) / 3.16); const u = clamp((pr - p0) / (p1 - p0)); return lerp(a, b2, u * u * (3 - 2 * u)); };
    const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const ku = pg(0, 1, 0, 0.3), pr = ACT.p ?? clamp((t - 0.3) / 3.16);
    const pulse = (c) => { const u = (pr - c) / 0.1; return Math.abs(u) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * u) : 0; };   // braced shoulder strain: three small rise / fall pulses
    const base = { x: 480, y: 1900, k: 7.4, yaw: 48, pose: "kneel", kneelU: ku, bend: 1, lean: lerp(40, 30, ku) + 6 * Math.sin(t * 4.2) * ku, pack: "off", fear: 1, strain: 0.6 + 0.4 * Math.abs(Math.sin(t * 2.1)), look: 0.5, lookY: -0.3, shrug: 0.6 * (pulse(0.36) + pulse(0.6) + pulse(0.84)),
      wL: (J) => add3(add3(sc3(J.hL, 0.42), sc3(J.kL, 0.58)), [70, -75, 10]), poseL: "palm", elL: [0.7, 0.5, -0.6],   // the low hand braces on the front thigh
      rider: { lean: 0.3, side: -1, arms: "throat", grip: 1, face: 10, look: [0.4, 0.4], rise: 240, headFront: 1, grin: 1, weight: 0.8 }, night: 0.2, light: 1 };
    const R0 = AU.lukas(base, t).R, mid = [(R0.eL[0] + R0.wL[0] * 2) / 3, (R0.eL[1] + R0.wL[1] * 2) / 3 + 20, (R0.eL[2] + R0.wL[2] * 2) / 3 + 30];
    const me = AU.lukas({ ...base, wR: mid, poseR: "hold", barR: { d: 40, fill: AU.A.au } }, t);
    // his high hand: four fingers wrap OVER the grey forearm at his throat (tips past the far edge), the thumb comes round the far side of the arm
    const gp = me.toS(mid), e1 = me.toS(R0.eL), w1 = me.toS(R0.wL), ax = w1.x - e1.x, ay = w1.y - e1.y, al = Math.hypot(ax, ay) || 1, du = [ax / al, ay / al], skin = AU.tone(AU.A.skin, 0.2);
    const ln = (gp.x - w1.x) * -du[1] + (gp.y - w1.y) * du[0], gq = { x: gp.x + du[1] * ln * 0.7, y: gp.y - du[0] * ln * 0.7 };   // the grip sits 70 % of the way onto the forearm's centre line
    const fing = AU.gripOverArm(gq, du, skin, { hw: 26 });
    // the knee hits the snow: a burst of flecks out of the rear knee at contact (P 0.22-0.6)
    const kn = me.toS(me.J.kR), bu = clamp((pr - 0.22) / 0.38); let burst = "";
    for (let i = 0; i < 9; i++) { const an = -Math.PI * (0.1 + 0.8 * hash(i * 3.3 + 1)), sp = 90 + 130 * hash(i * 1.7 + 2), r = 14 + 16 * hash(i * 5.1), e = 1 - (1 - bu) * (1 - bu);
      burst += `<circle cx="${f(kn.x + Math.cos(an) * sp * e + 20)}" cy="${f(kn.y + 30 + Math.sin(an) * sp * e * 0.8 + 70 * bu * bu)}" r="${f(r * (0.6 + 0.6 * bu))}" fill="#eef4ff" opacity="${f(bu > 0 && bu < 1 ? 0.85 * (1 - bu) : 0)}"/>`; }
    return L.back + contact(500, 1910, 220) + L.front + rim(me.svg + fing, "lampR") + `<g filter="url(#yo-b6)">${burst}</g>` + YO.puff(640, 1880, 120, t, 0.8, 4) + L.light + flakes(t, { seed: 19 }); },
  // 20 BONG: it shrieks and lets go: straight above his back, arched, arms flung up and out, hair streaming up, solid from
  // the ribs up and breaking into snow flecks below the waist; he drops onto one forearm, head up, mouth open
  (t) => { const C = ST.churchyard(t, { wallY: 1180, floor: 1460, clock: [12, 0], tower: { x: 860, y: 120, s: 0.9 }, graveLight: 0 });
    // the same kneel as shot 19 (rear knee in the snow, forward thigh, shin, planted boot). The release: the mouth opens (the bell, P 0-0.12), the grip
    // opens (arms lift off his coat, P 0.15-0.45), the body peels up and away (P 0.12-0.85) and dissolves to snow by P 0.85; his shoulders rebound as the weight goes (P 0.4-0.9)
    const sm = (u) => u * u * (3 - 2 * u), Q = (a, b, p0, p1) => (ACT.p == null ? b : lerp(a, b, sm(clamp((ACT.p - p0) / (p1 - p0)))));   // Q: a smoothstep ramp over P p0..p1 (the end state on a still)
    // the cut 19 -> 20: the shot STARTS in shot 19's last pose (same kneel, his upper hand on its forearm, its head over his shoulder, the hair hanging), then recoils over P 0-0.25
    // (the body turns to the new camera, the hand lets go, the grey arm / hair / head swing up). Later (P 0.55-1): the shoulders rebound, his low hand presses on the planted
    // thigh and he starts to rise (the torso comes up ~15 deg by the cut).
    const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], mx3 = (a, b, u) => add3(sc3(a, 1 - u), sc3(b, u));
    const thigh = (J) => add3(add3(sc3(J.hL, 0.42), sc3(J.kL, 0.58)), [70, -75, 10]);
    const rc = Q(0, 1, 0, 0.22), onT = Q(0, 1, 0.58, 0.8), letgo = Q(0, 1, 0.02, 0.25);
    const base = { x: Q(480, 560, 0, 0.25), y: Q(1900, 1860, 0, 0.25), k: 7.4, yaw: Q(48, 80, 0, 0.25), pose: "kneel", bend: 1, lean: Q(35.1, 46, 0, 0.25) + Q(0, -9, 0.4, 0.9) + Q(0, -15, 0.78, 1), shrug: Q(0, 0.7, 0.4, 0.58) + Q(0, -0.45, 0.58, 0.9), nod: Q(0, -30, 0, 0.2) + Q(0, 8, 0.4, 0.9),
      wL: (J) => mx3(thigh(J), mx3([140, -30, 560], thigh(J), onT), rc), elL: [lerp(0.7, 0.5, rc), lerp(0.5, 0.4, rc), lerp(-0.6, -1, rc)], poseL: "palm", fear: 1, strain: Q(0.95, 0, 0, 0.12), talk: Q(0, 1, 0.05, 0.16), look: 0.5, lookY: Q(-0.3, -0.6, 0, 0.2), pack: "off",
      rider: { lift: P(0, 0.9, 0.12, 0.85), uprightU: Q(0, 1, 0, 0.25), shriek: P(0, 1, 0, 0.12), arms: "throat", armsTo: "up", armsU: sm(P(0, 1, 0.15, 0.45)), grip: 1, lean: Q(0.3, 0, 0, 0.25), side: -1, face: Q(10, -50, 0, 0.25), look: [Q(0.4, 0, 0, 0.25), Q(0.4, 0, 0, 0.25)], rise: Q(240, 0, 0, 0.25), weight: Q(0.8, 0.5, 0, 0.25), tilt: Q(0, -18, 0, 0.25), hairUp: Q(0, 1, 0.03, 0.25), dissolve: P(0, 1, 0.25, 0.85), fade: sm(P(0, 1, 0.45, 0.8)), headFront: 1 }, night: 0.25, light: -1 };
    const R0 = AU.lukas(base, t).R, mid = [(R0.eL[0] + R0.wL[0] * 2) / 3, (R0.eL[1] + R0.wL[1] * 2) / 3 + 20, (R0.eL[2] + R0.wL[2] * 2) / 3 + 30];
    // the upper hand: on the forearm at the cut; the fingers open and the hand drops away to hang forward (P 0.02-0.25)
    const me = AU.lukas({ ...base, wR: (J) => mx3(mid, [-150, J.hip[1] + 60, 300], letgo), poseR: letgo < 0.3 ? "hold" : "open", barR: { d: 40, fill: AU.A.au } }, t);
    let fing = "";
    if (letgo < 0.999) { const gp = me.toS(mid), hp = me.toS(mx3(mid, [-150, me.J.hip[1] + 60, 300], letgo)), e1 = me.toS(R0.eL), w1 = me.toS(R0.wL), ax = w1.x - e1.x, ay = w1.y - e1.y, al = Math.hypot(ax, ay) || 1, du = [ax / al, ay / al], skin = AU.tone(AU.A.skin, 0.2);
      const ln = (gp.x - w1.x) * -du[1] + (gp.y - w1.y) * du[0], gq = { x: hp.x + du[1] * ln * 0.7 * (1 - letgo), y: hp.y - du[0] * ln * 0.7 * (1 - letgo) };
      fing = AU.gripOverArm(gq, du, skin, { hw: 26, open: letgo }); }
    let s = C.back + ST.glow(860, 480, 300, "warm", 0.5 + 0.3 * Math.sin(t * 9));
    return s + contact(600, 1866, 240) + rim(me.svg + fing, "lampL") + YO.mist(420, 1300, 220, t, 0.8, 3) + C.light + flakes(t, { seed: 20, cnt: 160 }); },
  // 21 "Safe": both on her step at one scale; she pulls him in by the sleeve and the collar, the leaf swung in behind her
  (t) => { const Hh = ST.houseFront(t, { door: 1, doorX: 780, ground: 1700, wallTop: 80, winX: 120, winY: 820, stick: 0, leafRight: 1, hallIn: 1, nightWall: 1 });
    // the pull: shot progress from the board's P when driven, else the shot clock (t = 0.3 at the cut, 1.16 s long; the sheet still = the end state)
    const pr = ACT.p ?? clamp((t - 0.3) / 1.16), sm = (u) => u * u * (3 - 2 * u), pu = sm(clamp(pr)), bx = 400 + 46 * pu;
    // her hands go round his upper sleeve and shoulder; she shifts her weight back (leans away, slides back) and he is drawn in: his lead boot crosses the sill onto the hall floor
    const Q21 = (a, b, p0, p1) => { const q = clamp((pr - p0) / (p1 - p0)); return lerp(a, b, q * q * (3 - 2 * q)); };
    // his boots shuffle on the step; the near boot is lifted over the sill and PLANTED on the hall rug (footR: it sits higher on screen = deeper in the hall) by the end
    const me = AU.lukas({ x: bx, y: 1680 - 30 * pu, k: 5.5, yaw: 64, pose: "walk", step: lerp(1.2, 1.2 + 2.3, pu), footR: Q21(0, 112, 0.4, 0.95), bend: 0.4, lean: lerp(20, 27, pu), pack: "off", fear: 0.7, look: 0.5, lookY: -0.2, night: 0.15, light: 1 }, t);
    const aS = (a, b2, u) => me.toS([lerp(a[0], b2[0], u), lerp(a[1], b2[1], u), lerp(a[2], b2[2], u)]);
    const shd = aS(me.J.shL, me.J.eL, 0.2), slv = aS(me.J.shL, me.J.eL, 0.58);
    // she steps back (a real backward step, the lean away grows); both fists close on his upper sleeve and on the parka shoulder below the scarf
    const oo = { x: 690 + 46 * pu, y: 1660, k: 5.5, yaw: -64, lean: lerp(8, -16, pu), nod: 0, pose: "walk", step: lerp(0.4, 0.4 - 2.3, pu) };
    const om = AU.oma({ ...oo, wL: reachTo(oo, shd.x + 30 + 22 * pu, shd.y + 20, 300), wR: reachTo(oo, slv.x + 40 + 20 * pu, slv.y + 6, 340), poseL: "grip", poseR: "grip", elL: [1, 0.5, 0.2], elR: [0.6, 0.6, 0.2], fear: 0.6, talk: 0.6, night: 0, light: 1 }, t);
    // bunched fabric under each fist
    const fold = (q, a) => `<path d="M${f(q.x - 40)},${f(q.y + 22)} q18,-14 40,-4 M${f(q.x - 34)},${f(q.y + 40)} q20,-12 44,-2" stroke="#1d3a2c" stroke-width="4" fill="none" stroke-linecap="round" opacity="${a}"/>`;
    return view(Hh.back, { x: 780, y: 1253, z: 1.72 }) + contact(bx, 1684 - 30 * pu, 110) + rim(me.svg, "lampR") + fold(shd, 0.6) + fold(slv, 0.6) + om.svg + view(Hh.light, { x: 780, y: 1253, z: 1.72 }) + flakes(t, { seed: 21 }); },
  // 22 Oma brushes the snow off his coat and stops: two hand impressions pressed into his shoulders (palm dent + four short finger troughs, a light line on the
  // compressed rim). Her hand rises to his left shoulder (p .08-.22), her wrist and sleeve sweep the snow off along his shoulders to the right (p .22-.62);
  // the impressions show only behind the sweep; she stops beside the right one and looks at them (face: fear grows, hand lifts away a little)
  (t) => { const Hl = ST.hall(t, { floorY: 1500, hookX: 520, hookY: 520, hatDX: 290 });
    const me = AU.lukas({ x: 560, y: 2500, k: 11, yaw: 184, pack: "off", dents: 0, night: 0.05, light: -1, breath: 1 }, t);
    const J2 = me.J, at = (h, lat, z) => me.toS([J2.sp(h)[0] + lat + J2.fwd[0] * z, J2.sp(h)[1] + J2.fwd[1] * z, J2.sp(h)[2] + J2.fwd[2] * z]);
    const p22 = ACT.p ?? 1, sm = (a, b, x0, x1) => { const q = clamp((p22 - x0) / (x1 - x0)); return a + (b - a) * q * q * (3 - 2 * q); };
    const dL = at(380, 112, -68), dR = at(380, -112, -68);          // his left shoulder is the one nearer Oma (screen left)
    const hxs = sm(dL.x + 40, dR.x + 120, 0.3, 0.66), hy0 = (dL.y + dR.y) / 2 + 22 + 8 * Math.sin(sm(0, 1, 0.3, 0.66) * Math.PI * 3), away = sm(0, 1, 0.78, 0.97), rise = sm(0, 1, 0.03, 0.3), armed = sm(0, 1, 0.26, 0.32);
    // after the sweep the arm drops back DOWN to her side in one piece (shoulder, elbow below the shoulder, wrist), off the marks
    const hx = hxs, hy = hy0, hxm = hxs;
    // the snow on his shoulders and back: each clump is pushed on along the sweep, falls and fades once the hand has passed it
    let snow = ""; for (let i = 0; i < 46; i++) { const l = lerp(-190, 190, hash(i * 1.7)), h = lerp(300, 520, hash(i * 2.9)); const q = me.toS([l, J2.sp(h)[1], J2.sp(h)[2] - 150]); const sw = clamp((hxm + 20 - q.x) / 90) * armed, r = 4 + 5 * hash(i * 4.1);
      if (sw >= 1) continue; snow += `<circle cx="${f(q.x + 70 * sw)}" cy="${f(q.y + 150 * sw * sw)}" r="${f(r * (1 - 0.4 * sw))}" fill="#eef3ff" stroke="${AU.INK}" stroke-width="1" opacity="${f(1 - sw)}"/>`; }
    [[-150, 470], [-40, 540], [90, 500]].forEach(([l, h], i) => { const q = me.toS([l, J2.sp(h)[1], J2.sp(h)[2] - 150]), sw = clamp((hxm + 20 - q.x) / 90) * armed; if (sw >= 1) return; snow += `<g opacity="${f(1 - sw)}" transform="translate(${f(70 * sw)},${f(150 * sw * sw)})"><path d="M${f(q.x - 40)},${f(q.y + 8)} Q${f(q.x - 30)},${f(q.y - 22)} ${f(q.x)},${f(q.y - 18)} Q${f(q.x + 34)},${f(q.y - 26)} ${f(q.x + 40)},${f(q.y + 6)} Q${f(q.x)},${f(q.y + 18)} ${f(q.x - 40)},${f(q.y + 8)} Z" fill="#eef3ff" stroke="${AU.INK}" stroke-width="2"/></g>`; });
    // the impressions: lit rim (parkaL, offset down-right), the hollow (parkaS), a dark lip on the upper-left wall; masked to the swept side (left of the hand)
    const hollow = [[0, -6, 44, 50, 0], [-30, 62, 12, 30, 6], [-10, 74, 12, 36, 2], [11, 74, 12, 36, -2], [31, 62, 12, 30, -6], [-52, 12, 14, 30, 50]].map(([cx, cy, rx, ry, rt]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rt} ${cx} ${cy})"/>`).join("");
    // + a thin pale fabric highlight along the upper rim (palm top and thumb) and a small displaced fold of cloth pushed up beside the palm
    const rimHi = `<path d="M-42,-18 C-40,-52 -18,-66 0,-67 C20,-66 42,-52 44,-18" stroke="#d3ebdc" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.9"/><path d="M-60,-6 C-66,6 -62,22 -54,30" stroke="#d3ebdc" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.8"/>`
      + `<path d="M50,-40 q22,-12 34,6 q-14,-6 -34,-6 Z" fill="#7fb08f" stroke="#1d3a2c" stroke-width="2.4" stroke-linejoin="round"/><path d="M54,-44 q18,-8 28,2" stroke="#d3ebdc" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.9"/><path d="M52,-34 q14,6 30,6" stroke="#1d3a2c" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>`;
    const dent = (q, g) => `<g transform="translate(${f(q.x)},${f(q.y - 14)}) scale(${g},1)"><g fill="${AU.A.parkaL}" transform="translate(4,5)" opacity="0.75">${hollow}</g><g fill="${AU.A.parkaS}" opacity="0.9">${hollow}</g><g fill="none" stroke="#1d3a2c" stroke-width="5" opacity="0.55" transform="translate(-2,-3)" clip-path="url(#au-dc22)">${hollow}</g>${rimHi}</g>`;
    const mid = "au-dm22";
    const marks = `<defs><linearGradient id="${mid}g" gradientUnits="userSpaceOnUse" x1="${f(hxm - 100)}" y1="0" x2="${f(hxm - 60)}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="-100" y="0" width="1300" height="2400"><rect x="-100" y="0" width="1300" height="2400" fill="url(#${mid}g)"/></mask><clipPath id="au-dc22"><rect x="-200" y="-200" width="400" height="400"/></clipPath></defs><g mask="url(#${mid})">${dent(dL, 1)}${dent(dR, -1)}</g>`;
    const dl = { x: hx - 40, y: hy };
    const oo = { x: 300, y: 2270, k: 9.2, yaw: 22 }, lowW = (J) => [J.shL[0] + 34, J.shL[1] + 460, J.shL[2] + 40];
    const wL = (J) => lowW(J).map((x, i) => x + (reachTo(oo, dl.x, dl.y, 80)[i] - x) * rise * (1 - away));
    const om = AU.oma({ ...oo, wL, elL: [-0.6, 1, 0.5], foreFrontL: 1, noHandL: 1, poseL: "palm", fear: sm(0.2, 0.85, 0.64, 0.88), stern: 1, look: sm(0.3, 0.7, 0.05, 0.3) + sm(0, 0.3, 0.5, 0.64), turn: sm(0, 26, 0.6, 0.88), nod: sm(0, 5, 0.62, 0.9), lookY: 0.9, blink: clamp(1 - Math.abs(p22 - 0.76) / 0.02), night: 0, light: -1 }, t);
    // her flat open hand: fingers lead along the sweep, 150 px, thumb showing
    const hw = { x: om.hand.L.x, y: om.hand.L.y }, el22 = om.toS(om.J.eL), ha = Math.atan2(hw.y - el22.y, hw.x - el22.x) * 180 / Math.PI * (1 - 0.5 * rise * (1 - away));   // the hand lies along her forearm, wrist at the cuff
    const flat = `<g transform="translate(${f(hw.x)},${f(hw.y)}) rotate(${f(ha)})"><path d="M-6,-30 L70,-36 Q112,-40 146,-30 Q156,-20 146,-14 L112,-14 Q150,-10 154,2 Q150,12 112,6 Q148,12 150,22 Q144,32 108,24 Q136,32 134,40 Q128,48 100,40 L62,38 Q40,48 22,62 Q8,66 10,54 Q22,40 30,30 L-6,30 Z" fill="${AU.A.oSkin}" stroke="${AU.INK}" stroke-width="3" stroke-linejoin="round"/>` + strokeP("M100,-14 L66,-12 M98,6 L64,6 M96,24 L62,22", 2.5, AU.A.oSkinS, `opacity="0.7"`) + `</g>`;

    const pk22 = AU.packOnHook(520, 520, t, { snow: 1 });   // his backpack already hangs by its loop on the fifth hook (23 / 23b: the same bag on the same hook)
    return Hl.back + pk22.svg + `<ellipse cx="560" cy="2490" rx="200" ry="30" fill="#3a2a20" opacity="0.3"/>` + me.svg + marks + snow + om.svg + flat + Hl.light; },
  // 23 Oma turns to the coat hooks: his backpack hangs there by its grab loop, snow melting off it
  (t) => { const Hl = ST.hall(t, { floorY: 1380, hookX: 120, hookY: 560 });
    const pk = AU.packOnHook(120, 560, t, { snow: 1, drip: (1415 - (560 + 41 + 0.77 * 252.5)) / 0.77 });   // the loop sits ON the fifth hook (no gap), the bag hangs from it
    let s = Hl.back + `<ellipse cx="${f(pk.x + 124 * 0.77)}" cy="1420" rx="80" ry="16" fill="#3a2414" opacity="0.5"/><ellipse cx="${f(pk.x + 124 * 0.77)}" cy="1418" rx="50" ry="8" fill="#ffe2a0" opacity="0.35"/>`;
    s += pk.svg + trail23();
    // ACT.v 0 = 23 (she turns her head to the hooks and speaks: "you brought your backpack?"), 1 = 23b (starts in 23's last pose: no reset; her mouth closes while he
    // answers, her head and eyes come back round toward him; drops fall from the bag onto the puddle throughout)
    const q23 = ACT.p ?? 1, e23 = (a, b, x0, x1) => { const q = clamp((q23 - x0) / (x1 - x0)); return a + (b - a) * q * q * (3 - 2 * q); }, v23 = ACT.v === 1;
    const speak = v23 ? 0 : e23(0, 1, 0.17, 0.24) * (1 - e23(0, 1, 0.93, 0.99)), talk23 = speak * (0.15 + 0.2 * (0.5 + 0.5 * Math.sin(t * 9)));
    const turn23 = 60, look23 = v23 ? e23(-0.8, -1, 0.15, 0.5) : -0.8, lookGain23 = v23 ? e23(4, 12, 0.15, 0.5) : 4, tilt23 = v23 ? 0 : e23(9, 0, 0.04, 0.34), lookY23 = v23 ? e23(-0.4, 0.1, 0.15, 0.5) : -0.4;
    const blink23 = clamp(1 - Math.abs(q23 - (v23 ? 0.1 : 0.62)) / 0.025);
    // ONE head drawing per frame (no cross-fade, no back-view -> face switch at all): she is already turned to the hooks (head in profile, facing the bag) when the shot begins, so the turn
    // never crosses the switch between the head's back-of-head and face drawings. The turn is carried by the head's roll (headTilt 9 -> 0 deg over P 0.04-0.34); in 23b her eyes slide
    // back toward him (screen right: the pupil moves to the back corner of the profile eye, lookGain 12), the head stays put.
    const lower23 = v23 ? e23(0, 1, 0.1, 0.42) : 0, mouthF23 = v23 ? 0 : 1 - e23(0, 1, 0.17, 0.24);   // the free hand comes down off the banister; the mouth is closed whenever she is not speaking
    const om = AU.oma({ x: 910, y: 2030, k: 8.6, yaw: -128, turn: turn23, headTilt: tilt23, lookGain: lookGain23, fear: v23 ? e23(1, 0.55, 0.1, 0.6) : 1, mouthFear: mouthF23, look: look23, lookY: lookY23, talk: talk23, blink: blink23, night: 0, light: -1,
      wL: (J) => [lerp(140, 80, lower23), J.neck[1] + lerp(340, 600, lower23), lerp(220, 80, lower23)], wR: (J) => [-60, J.neck[1] + 160, 300], poseR: "palm" }, t);
    // the drops: one forms at the bag's bottom edge, stretches, falls 230 px and splashes into the puddle (a ring spreads and fades); every 1.3 s
    let dr = ""; [0, 0.65].forEach((off, i) => { const ph = (((t * 1 + off + (v23 ? 0.35 : 0)) % 1.3) / 1.3), f0 = 0.35, f1 = 0.62, u = clamp((ph - f0) / (f1 - f0)), x0 = f(pk.x + 76 + 8 * i), y0 = f(pk.y + 243);
      if (ph < f0) { const g = ph / f0; dr += `<ellipse cx="${x0}" cy="${f(y0 + 4 + 8 * g)}" rx="${f(4 + 5 * g)}" ry="${f(5 + 11 * g * g)}" fill="#cfe8ff" stroke="#6c8ac0" stroke-width="2" opacity="0.95"/>`; }
      else if (ph < f1) { const y = y0 + 12 + (1417 - y0 - 12 - 9) * u * u; dr += `<path d="M${x0},${f(y - 22)} q-10,22 0,30 q10,-8 0,-30 Z" fill="#dff0ff" stroke="#6c8ac0" stroke-width="2.4"/><circle cx="${x0 - 2}" cy="${f(y)}" r="2.6" fill="#fff"/>`; }
      else { const g = clamp((ph - f1) / 0.22); dr += `<ellipse cx="${x0}" cy="1417" rx="${f(10 + 60 * g)}" ry="${f(2 + 9 * g)}" fill="none" stroke="#e8f4ff" stroke-width="3.5" opacity="${f(0.9 * (1 - g))}"/>` + [-1, 1].map((d2) => `<ellipse cx="${f(x0 + d2 * 16 * g)}" cy="${f(1413 - 30 * Math.sin(Math.PI * g))}" rx="3" ry="4.5" fill="#cfe8ff" opacity="${f(1 - g)}"/>`).join(""); } });
    return s + dr + om.svg + Hl.light; },
  // 24 the last shot: under the backpack, small wet paw prints lead across the hall and up the dark stairs
  (t) => endShot(t),
];
// for the board builder: SHOTS[n](t) gives shot n's inner SVG (n 0 = frame 0 hold, 1-24 the shots; t = seconds into the shot);
// shotSVG(n, t) wraps it the way draw() does (ids reset, the shot's night grade, defs). The sheet renders as before.
export const SHOTS = shots;
// the creature's head alone (for the ear ECU): reuse the rig head through a tiny rider-less call
const auHeadOnly = (hy, r, t) => AU.auHeadSvg(hy, r, t, 4);
// the backpack on its hook in the hall: snow on the top, melt running, drops falling, a puddle (shots 23, 24)
function hangingPack(x, y, s, t) {
  let o = `<g transform="translate(${x},${y}) scale(${s})">`;
  o += `<path d="M0,-10 Q-60,30 -110,40 M0,-10 Q60,30 110,40" stroke="${AU.A.strap}" stroke-width="18" fill="none"/>`;
  o += `<rect x="-150" y="30" width="300" height="400" rx="40" fill="${AU.A.pack}" stroke="${AU.INK}" stroke-width="3.5"/><rect x="-150" y="30" width="60" height="400" rx="30" fill="${AU.A.packS}" opacity="0.5"/>`;
  o += `<rect x="-108" y="210" width="216" height="180" rx="22" fill="${AU.A.packS}" stroke="${AU.INK}" stroke-width="3"/><path d="M-96,226 L96,226" stroke="#6a4a1a" stroke-width="5" stroke-dasharray="7 5"/><rect x="-150" y="120" width="300" height="20" fill="${AU.A.refl}"/>`;
  o += `<path d="M70,226 l0,40" stroke="#5a5050" stroke-width="3"/><path d="M70,266 l7,14 l15,2 l-11,10 l3,15 l-14,-8 l-14,8 l3,-15 l-11,-10 l15,-2 Z" fill="#e8423a" stroke="${AU.INK}" stroke-width="2"/>`;
  o += `<path d="M-150,70 Q-150,24 -100,22 L100,22 Q150,24 150,70 Q120,52 60,60 Q0,40 -60,58 Q-120,50 -150,70 Z" fill="#eef4ff" stroke="${AU.INK}" stroke-width="2.4"/><path d="M-120,56 q20,-14 40,0 M20,46 q20,-10 40,0" stroke="#ffffff" stroke-width="5" fill="none"/>`;
  [-110, -30, 60, 130].forEach((dx, i) => { o += `<path d="M${dx},${64 + i * 4} q-4,${30 + i * 10} 0,${60 + i * 12}" stroke="#bfe0ff" stroke-width="7" fill="none" opacity="0.8"/>`; const u = (t * 0.9 + i * 0.27) % 1; o += `<ellipse cx="${dx}" cy="${f(440 + u * 260)}" rx="7" ry="11" fill="#cfe8ff" opacity="${f(1 - u)}"/>`; });
  o += `<path d="M-100,430 q20,30 0,40" stroke="#bfe0ff" stroke-width="7" fill="none" opacity="0.8"/>`;
  return o + `</g>`;
}
// paw prints: four toe beans + a pad, wet (a dark blot with a glint)
const paw = (x, y, s, rot, a = 1) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)},${f(s * 0.62)})" opacity="${f(a)}"><ellipse cx="0" cy="12" rx="30" ry="24" fill="#2a1810" opacity="0.62"/>` + [[-30, -20], [-11, -36], [11, -36], [30, -20]].map(([px, py]) => `<ellipse cx="${px}" cy="${py}" rx="11" ry="13" fill="#2a1810" opacity="0.62"/>`).join("") + `<ellipse cx="-8" cy="4" rx="10" ry="6" fill="#f0dcae" opacity="0.9"/><circle cx="-14" cy="-40" r="4" fill="#f0dcae" opacity="0.8"/></g>`;
// a wet print: near-black pad and toes with a pale rim and a bright glint, so it reads on the rug, the boards and the treads. gr: the print lies on a horizontal
// surface (rotate in the floor plane, then squash vertically by sq = foreshortening) - used for the stair treads
const pawH = (x, y, s2, rot, a, gr = 0, sq = 0.45) => `<g transform="translate(${f(x)},${f(y)}) ${gr ? `scale(1,${f(sq)}) rotate(${f(rot)}) scale(${f(s2)},${f(s2)})` : `rotate(${f(rot)}) scale(${f(s2)},${f(s2 * 0.62)})`}" opacity="${f(a)}"><ellipse cx="0" cy="12" rx="32" ry="26" fill="#f6e2b0" opacity="0.8"/><ellipse cx="0" cy="12" rx="27" ry="21" fill="#160a06" opacity="0.92"/>` + [[-30, -20], [-11, -36], [11, -36], [30, -20]].map(([px, py]) => `<ellipse cx="${px}" cy="${py}" rx="14" ry="16" fill="#f6e2b0" opacity="0.8"/><ellipse cx="${px}" cy="${py}" rx="10" ry="12" fill="#160a06" opacity="0.92"/>`).join("") + `<ellipse cx="-8" cy="6" rx="11" ry="6" fill="#fff4d0" opacity="0.95"/><circle cx="-14" cy="-40" r="4" fill="#fff4d0" opacity="0.9"/></g>`;
// the first print of shot 24's trail (the puddle's), placed so that it sits at the SAME screen spot on 23b's last frame (camera 1.32 about y 1000, no pan) as it does on
// 24's first frame (camera 1.0, shot 24's own 1.2 zoom about (540, 887)); drawn in 23 and 23b alike so the trail is already there when the cut comes
const TRAIL0 = { X: 540 + (440 - 26 - 540) * 1.2, Y: 960 + (1420 - 887) * 1.2 };
function trail23() { return pawH(540 + (TRAIL0.X - 540) / 1.32, 1000 + (TRAIL0.Y - 1000) / 1.32, 1.25 * 1.2 / 1.32, -30, 1); }
function endShot(t) {
  // the camera low on the hall floor (0.5 m up, 1.2 m from the first print, pitched down 15 deg): the melt puddle under
  // the hung pack at the left, a staggered line of small wet paw prints across the boards and the runner to the stairs
  // and up the treads into the warm dark. Each print: a dark wet patch with a pale glint (#f0dcae), 110 px near -> 40 px
  const fy = 980, vp = [600, 560];
  let s = rect0(0, 0, W, fy, "url(#au-plaster)") + rect0(0, 0, W, fy, "#d89a5a", `opacity="0.22" style="mix-blend-mode:multiply"`);
  s += rect0(0, fy - 260, W, 260, "#8a5a3a", `stroke="${AU.INK}" stroke-width="2"`) + [0, 1, 2, 3, 4, 5].map((i) => rect0(30 + i * 170, fy - 230, 130, 190, "#7a4c30", `stroke="${AU.INK}" stroke-width="1.4"`)).join("") + rect0(0, fy - 272, W, 16, "#6a4028", `stroke="${AU.INK}" stroke-width="1.6"`);
  // the stairs at the back right, rising away; the last five treads fall off warm into the dark (#4a3038 -> #1c1626)
  const sx = 640, tread = (i) => ({ y: fy - i * 62, x0: sx + i * 6, x1: W + 20 });
  let st = "";
  for (let i = 9; i >= 0; i--) { const q = tread(i), dk = clamp((i - 4) / 5); st += rect0(q.x0, q.y - 62, q.x1 - q.x0, 62, AU.tone(mixc("#9a6a44", "#1c1626", dk * 0.95)), `stroke="${AU.INK}" stroke-width="1.6"`) + rect0(q.x0, q.y - 62, q.x1 - q.x0, 28, mixc("#c08a5a", "#4a3038", dk), "") + rect0(q.x0, q.y - 34, q.x1 - q.x0, 3, mixc("#7a4c30", "#1c1626", dk), `opacity="0.7"`); }
  s += `<defs><linearGradient id="au-sw24" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4a3038"/><stop offset="1" stop-color="#1c1626"/></linearGradient></defs>` + rect0(sx - 20, 0, W - sx + 40, fy - 9 * 62, "url(#au-sw24)", "") + st;
  s += `<path d="M${sx - 10},${fy} L${sx + 80},0" stroke="#4a2c1c" stroke-width="20"/><path d="M${sx - 40},${fy - 160} L${sx + 50},-60" stroke="#6a4028" stroke-width="18"/>` + rect0(sx - 54, fy - 230, 36, 230, "#6a4028", `stroke="${AU.INK}" stroke-width="2"`);
  // the floor in perspective: boards converging, the red runner, a sheen from the lamp
  const fl = (u, x) => [lerp(vp[0] + (x - vp[0]) * 0.32, x, u), lerp(fy, H, u)];
  s += `<path d="M0,${fy} L${W},${fy} L${W},${H} L0,${H} Z" fill="#7a4c30"/>` + Array.from({ length: 13 }, (_, i) => { const x = -900 + i * 240, a = fl(0, x), b = fl(1, x); return `<path d="M${f(a[0])},${fy} L${f(b[0])},${H}" stroke="#4a2c1c" stroke-width="${f(2 + Math.abs(i - 6) * 0.2)}"/>`; }).join("");
  s += `<path d="M${f(fl(0, 360)[0])},${fy} L${f(fl(0, 820)[0])},${fy} L${f(fl(1, 1000)[0])},${H} L${f(fl(1, 180)[0])},${H} Z" fill="#a8343a" stroke="${AU.INK}" stroke-width="2"/>` + strokeP(`M${f(fl(0, 380)[0])},${fy + 6} L${f(fl(1, 220)[0])},${H}`, 6, "#e0c27a", `opacity="0.7"`) + strokeP(`M${f(fl(0, 800)[0])},${fy + 6} L${f(fl(1, 960)[0])},${H}`, 6, "#e0c27a", `opacity="0.7"`);
  s += ST.glow(320, 1200, 500, "warm", 0.35);
  s += `<ellipse cx="270" cy="1270" rx="230" ry="46" fill="#3a2414" opacity="0.55"/><ellipse cx="250" cy="1262" rx="150" ry="18" fill="#f0dcae" opacity="0.35"/>`;
  // the trail: one staggered line from the puddle, near and big -> small and up four treads
  const P = [[440, 1420, 1.0], [560, 1290, 0.82], [600, 1170, 0.68], [700, 1080, 0.56], [730, 1010, 0.47]];
  // each print: a near-black wet pad and toes with a pale rim and a bright glint, so it reads on the rug, the boards and the treads (pawH, above)
  P.forEach(([x, y, k2], i) => { s += pawH(x + (i % 2 ? 26 : -26) * k2, y, k2 * 1.25, -30 + i * 4, 1); });
  // the stair prints lie ON the treads (centre of the 28 px tread band, foreshortened 0.45), a foot on every step, the top ones sinking into the dark
  for (let i = 1; i <= 8; i++) { const q = tread(i), a = i <= 4 ? 1 : Math.max(0.12, 1 - (i - 4) * 0.22); s += pawH(800 + i * 22 + (i % 2 ? 18 : -18), q.y - 62 + 15, 0.56 - 0.014 * i, -8 + (i % 2 ? 10 : -6), a, 1, 0.45); }
  // 20 % closer: the first print lands near y 1600 at about 130 px
  s = view(s + Hl24light(), { x: 540, y: 887, z: 1.2 });
  // the hung pack, whole, on its peg rail at the top left (60 px in from the edge), its drips falling to the puddle
  s += rect0(-20, 150, 600, 40, "#6a4028", `stroke="${AU.INK}" stroke-width="2.5"`) + `<path d="M233,190 l0,18 q0,14 14,14" stroke="#2a2a3a" stroke-width="9" fill="none"/>`;
  s += `<g transform="translate(233,${f(212 + 290 * 1.14)}) scale(1.14)">${AU.backpack("hang", { snow: 1, drip: 760 }, t)}</g>`;
  return s;
}
const rect0 = (x, y, w, h, fill, extra) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const mixc = (a, b, u) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A2 = h(a), B2 = h(b); return "#" + A2.map((v, i) => Math.round(v + (B2[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const Hl24light = () => ST.glow(200, 120, 300, "warm", 0.5);
// ---------------------------------------------------------------- 17 the held moment
export function heldMoment(t) {
  // shot progress: the board's ACT.p when the shot is driven, else from the shot clock (t = 0.3 at the cut, 3.09 s long); the sheet still (t > 3.4) = the end state
  const pg = (a, b2, p0, p1) => { const pr = ACT.p ?? clamp((t - 0.3) / 3.09); return lerp(a, b2, clamp((pr - p0) / (p1 - p0))); };
  const sm = (u) => u * u * (3 - 2 * u);
  const rec = sm(clamp(pg(0, 1, 0.35, 0.7)));   // the recoil 0..1 (hold P 0-0.25, glance 0.35-0.52, recoil to 0.7)
  const glance = sm(clamp(pg(0, 1, 0.35, 0.52)));
  let inner = `<rect x="-120" width="${W + 240}" height="${H}" fill="#24335e"/>` + `<g>${ST.sky(1000, { c0: "#3a5296", c1: "#2b3f82", c2: "#1a2658" })}</g>`;
  inner += ST.beech([[-40, -40], [200, 400], [260, 900]], 60, 120, { seed: 4, snow: 0, branches: [[[150, 300], [380, 160], [520, 40]]] }) + ST.beech([[1120, 0], [900, 500], [860, 900]], 60, 110, { seed: 6, snow: 0, lit: -1, branches: [[[960, 380], [760, 220], [600, 60]]] });
  // the lamp is mirrored: upside down, hanging from the bank edge at the top of the water, its lantern glowing below its pole
  const lm = ST.lamp(930, 60, 420, { t });
  inner += `<g transform="translate(0,120) scale(1,-1)">${lm.svg}${lm.halo}</g>`;
  const k17 = lerp(25, 23.6, rec);
  const me = AU.lukas({ x: 640 + 46 * rec, y: 1500 + k17 * 140, k: k17, yaw: 0, lean: lerp(5, -14, rec), nod: lerp(0, -9, rec), fear: 1, look: -1 * glance, lookY: lerp(-0.6, 0.2, glance), night: 0.15, light: 1, pack: "off", headOver: 1, rider: { lean: 1, side: -1, arms: "neck", handsOnly: 1, dx: 50, rise: 26, grip: 1, grin: 1, face: 14, look: [0.3, -0.6], weight: 0.6 } }, t);
  inner += rim(me.svg, "lampR");
  // WATER: desaturated and darkened toward teal, then cut into horizontal strips that slide sideways on slow sines (the ripple bands)
  const refl = `<g filter="url(#au-desat)">${inner}</g><rect x="-120" width="${W + 240}" height="${H}" fill="#18244e" opacity="0.4" style="mix-blend-mode:multiply"/>`;
  // slow horizontal ripple bands: fixed-seed noise, long in x and short in y, slid down the picture with t, displaces sideways only
  const wob = `<filter id="au17w" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.0007 0.0085" numOctaves="2" seed="7" result="n0"/><feOffset in="n0" dy="${f(t * 34)}" result="n1"/><feColorMatrix in="n1" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${f(120 + 24 * Math.sin(t * 0.5))}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  let s = `<defs>${wob}</defs><g filter="url(#au17w)">${refl}</g><rect x="-20" width="${W + 40}" height="${H}" fill="#0f3250" opacity="0.34"/>`;
  // ripple bands: wide pale lines drifting slowly sideways, and a few bright highlights
  for (let i = 0; i < 12; i++) { const y = 150 + i * 150 + 9 * Math.sin(t * 0.7 + i * 1.3), w = 360 + 180 * hash(i * 3.1), x0 = ((hash(i * 7.7) * 1400 + t * (10 + 6 * (i % 3))) % (W + 600)) - 400;
    s += `<path d="M${f(x0)},${f(y)} q${f(w / 4)},-9 ${f(w / 2)},0 t${f(w / 2)},0" stroke="#9fb8e8" stroke-width="${3 + (i % 3)}" fill="none" stroke-linecap="round" opacity="${f(0.2 + 0.1 * (i % 2))}"/>`; }
  for (let i = 0; i < 7; i++) { const y = 220 + i * 215 + 14 * Math.sin(t * 0.9 + i * 2.1), w = 70 + 90 * hash(i * 5.3), x0 = ((hash(i * 2.9) * 1300 - t * (14 + 5 * (i % 3)) + 1300) % (W + 400)) - 200, a2 = 0.5 + 0.35 * Math.sin(t * 2 + i * 1.7);
    s += `<path d="M${f(x0)},${f(y)} q${f(w / 2)},-6 ${f(w)},0" stroke="#e8f2ff" stroke-width="4" fill="none" stroke-linecap="round" opacity="${f(clamp(a2))}"/>`; }
  s += `<ellipse cx="${f(me.riderHead ? me.riderHead.x : 300)}" cy="${f(me.riderHead ? me.riderHead.y + 110 : 1200)}" rx="${f(90 + (t * 60) % 80)}" ry="${f(26 + (t * 20) % 26)}" fill="none" stroke="#c8d8f8" stroke-width="3" opacity="${f(0.7 - ((t * 0.75) % 1) * 0.5)}"/>`;
  // the parapet edge at the bottom (where he stands), snow on it, his gloveless fingers on the edge
  s += `<path d="M-20,1800 Q540,1770 1100,1800 L1100,1940 L-20,1940 Z" fill="url(#au-stone)" stroke="${AU.INK}" stroke-width="3"/><path d="M-20,1806 Q540,1776 1100,1806 L1100,1770 Q540,1740 -20,1770 Z" fill="#e4ecfb" stroke="${AU.INK}" stroke-width="2"/>`;
  return s + flakes(t, { cnt: 70, r: 6, seed: 17 });
}
// ---------------------------------------------------------------- the design sheets (creature, dog, people, sets)
const panel = (a = "#3a4f8c", b = "#8fa6d8") => bg(a, b);
const cell = (x, y, w, h, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${inner}</svg>`;
const sheets = {
  // the creature: alone in its riding crouch, from 4 sides
  40: (t) => panel("#2b3a78", "#7f95c8") + [0, 60, 90, 180].map((yaw, j) => AU.aufhocker({ x: 150 + j * 260, y: 980, k: 5.2, yaw, stand: 1, side: 1 }, t).svg).join("") +
    AU.aufhocker({ x: 200, y: 1820, k: 4.6, yaw: 90, stand: 0.5, arms: "reach", lean: 0.3 }, t).svg + AU.aufhocker({ x: 560, y: 1820, k: 4.6, yaw: 30, stand: 1, arms: "up", shriek: 1 }, t).svg + AU.aufhocker({ x: 880, y: 1820, k: 4.6, yaw: -60, stand: 0.8, lean: 1, grin: 1 }, t).svg,
  // on his back from 4 sides
  41: (t) => panel("#2b3a78", "#7f95c8") + [0, 50, 90, 180].map((yaw, j) => AU.lukas({ x: 150 + j * 260, y: 900, k: 3.9, yaw, step: 1, bend: 0.5, rider: { lean: 0.9, side: 1, weight: 0.6 } }, t).svg).join("") + [0, 50, 90, 180].map((yaw, j) => AU.lukas({ x: 150 + j * 260, y: 1800, k: 3.9, yaw, pose: j === 2 ? "kneel" : "walk", step: 2, bend: 1, rider: { lean: 1, side: 1, arms: j === 2 ? "throat" : j === 3 ? "chest" : "neck", grip: 1, weight: 1 } }, t).svg).join(""),
  // its face: grin, whisper, blink, shriek, profile, three-quarter
  42: (t) => panel("#22305e", "#4a64a8") + [[0, { grin: 1 }], [25, { whisper: 1 }], [0, { blink: 1 }], [0, { shriek: 1 }], [90, { whisper: 0.6 }], [-35, { grin: 1, look: [1, 0] }]].map(([hy, r], i) => `<g transform="translate(${190 + (i % 2) * 520},${360 + Math.floor(i / 2) * 600}) scale(2.2)">${auHeadOnly(hy, r, t)}</g>`).join(""),
  // its hands and arms: over the shoulders, on the chest, round the throat, flung up (all attachedArm, simple)
  43: (t) => panel("#2b3a78", "#7f95c8") + [["shoulders", 0], ["chest", 0], ["throat", 30], ["up", 0]].map(([arms, yaw], i) => cell((i % 2) * 540, Math.floor(i / 2) * 960, 540, 960, AU.lukas({ x: 270 + (i % 2) * 540, y: Math.floor(i / 2) * 960 + 1500, k: 8, yaw: yaw, pack: "on", rider: { arms, lean: 0.8, side: 1, grip: 1, noHead: 0 } }, t).svg)).join(""),
  // its shadows: the frame-0 shape, the standing shadow on the bank, the leap
  44: (t) => panel("#e4ecfb", "#c6d3f2") + AU.shadowOf(AU.lukas({ x: 0, y: 0, k: 4, yaw: 180, step: 1, bend: 0.4, rider: { lean: 0.6, side: 1 } }, t).inner, { x: 260, y: 900, kk: 0.4, m: [1, 0, 0, 1], op: 0.8 }) + AU.shadowOf(AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 1 }, t).inner, { x: 760, y: 1000, kk: 0.55, m: [1, 0, 0, 1], op: 0.8, soft: 1 }) + `<g transform="rotate(30,540,1500)">${AU.shadowOf(AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 0.6, arms: "up" }, t).inner, { x: 540, y: 1800, kk: 0.55, m: [1, 0, 0, 1], op: 0.8, soft: 1 })}</g>`,
  // grip -> lean -> whisper -> let go (lift + fade)
  45: (t) => panel("#2b3a78", "#7f95c8") + [[{ lean: 0, grip: 0.3 }, 0], [{ lean: 0.6, grip: 0.8 }, 0], [{ lean: 1, grip: 1, whisper: 1 }, 0], [{ lift: 0.85, fade: 0.3, shriek: 1, arms: "up" }, 1]].map(([r, off], i) => AU.lukas({ x: 270 + (i % 2) * 540, y: 900 + Math.floor(i / 2) * 900, k: 4.2, yaw: 60, pose: off ? "fall" : "walk", step: 1, bend: off ? 0 : 0.2 + i * 0.25, lean: off ? 60 : undefined, wL: off ? (J) => [140, -30, 640] : undefined, wR: off ? (J) => [-140, -30, 620] : undefined, poseL: off ? "palm" : "open", poseR: off ? "palm" : "open", pack: off ? "off" : "on", rider: { side: 1, ...r } }, t).svg).join(""),
  // the dog: side sit, front sit, trot, the grow steps
  50: (t) => panel("#3a4f8c", "#8fa6d8") + AU.dog({ x: 300, y: 700, k: 6, sit: 1 }, t).svg + AU.dog({ x: 800, y: 700, k: 6, view: "front" }, t).svg + AU.dog({ x: 540, y: 1180, k: 6, step: t * 9 }, t).svg + [1, 1.15, 1.3, 1.5].map((g, i) => AU.dog({ x: 130 + i * 250, y: 1780, k: 3.4, sit: 1, grow: g }, t).svg).join(""),
  51: (t) => panel("#3a4f8c", "#8fa6d8") + [[{ blink: 0 }, 0], [{ blink: 1 }, 0], [{ ear: 1, tilt: 16 }, 0], [{ tilt: -10 }, 1]].map(([o, sd], i) => `<g transform="translate(${270 + (i % 2) * 540},${560 + Math.floor(i / 2) * 900}) scale(1.8)">${AU.dog({ x: 0, y: 0, k: 6, view: sd ? "side" : "front", sit: 1, ...o }, t).svg}</g>`).join(""),
  52: (t) => panel("#e4ecfb", "#c6d3f2") + AU.dog({ x: 200, y: 1700, k: 3.4, sit: 1 }, t).svg + AU.shadowOf(AU.dog({ x: 0, y: 0, k: 3.4, sit: 1 }, t).inner, { x: 200, y: 1700, kk: 0.34, m: [1, 0, -0.3, 2.6], op: 0.7 }) + AU.dog({ x: 700, y: 1700, k: 3.4, step: 1 }, t).svg + AU.shadowOf(AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 1 }, t).inner, { x: 760, y: 1700, kk: 0.62, m: [1, 0, 0, 1], op: 0.7, soft: 1 }),
  // Lukas: turnaround, then acting poses
  60: (t) => panel() + [0, 40, 90, 140, 180].map((yaw, j) => AU.lukas({ x: 120 + j * 210, y: 900, k: 3.9, yaw }, t).svg).join("") + [0, 0.25, 0.5, 0.75, 1].map((b, j) => AU.lukas({ x: 120 + j * 210, y: 1800, k: 3.9, yaw: 90, step: 1 + j, bend: b }, t).svg).join(""),
  61: (t) => panel() + AU.lukas({ x: 280, y: 900, k: 4.2, yaw: 70, pose: "crouch", wL: (J) => [70, -560, 560], poseL: "palm", smile: 0.8 }, t).svg + AU.dog({ x: 560, y: 900, k: 3.6, view: "front" }, t).svg + AU.lukas({ x: 840, y: 900, k: 4.2, yaw: 128, turn: -96, step: 2.6, fear: 0.4, look: -0.6 }, t).svg +
    AU.lukas({ x: 270, y: 1800, k: 4.2, yaw: 90, pose: "walk", step: 0.3, bend: 1, lean: 50, nod: 10, wR: (J) => [-120, J.head[1] + 30, J.head[2] + 40], elR: [-1, 0.2, 0.3], poseR: "hold", barR: { d: 34, fill: "#22243a" }, wL: (J) => [140, J.kL[1] - 30, J.kL[2] + 30], poseL: "palm", strain: 0.8 }, t).svg + AU.lukas({ x: 760, y: 1800, k: 4.2, yaw: 72, pose: "run", step: 1.2, fear: 0.8, pack: "off" }, t).svg,
  62: (t) => panel("#2b3a78", "#6a80c0") + [{ smile: 0.8 }, { fear: 1 }, { strain: 1 }, { talk: 0.8, fear: 0.3 }, { blink: 1 }, { fear: 0.6, look: -1 }].map((e, i) => { const me = AU.lukas({ x: 270 + (i % 2) * 540, y: Math.floor(i / 2) * 640 + 1790, k: 10, yaw: [0, 20, 72, -25, 0, 90][i], pack: "off", ...e }, t); return cell((i % 2) * 540, Math.floor(i / 2) * 640, 540, 640, me.svg); }).join(""),
  // Oma: turnaround + acting poses + faces
  63: (t) => panel("#5a3a2a", "#c98a4a") + [0, 40, 90, 140, 180].map((yaw, j) => AU.oma({ x: 120 + j * 210, y: 900, k: 4.2, yaw }, t).svg).join("") + AU.oma({ x: 200, y: 1800, k: 4.2, yaw: -40, wL: (J) => [60, J.neck[1] + 260, 440], wR: (J) => [-150, J.neck[1] + 230, 400], poseL: "hold", poseR: "hold", barL: { d: 40, fill: AU.A.scarf }, barR: { d: 40, fill: AU.A.scarf }, smile: 0.4 }, t).svg + AU.oma({ x: 540, y: 1800, k: 4.2, yaw: 30, wL: (J) => [100, J.head[1] + 40, 120], poseL: "hold", barL: { d: 50, fill: "#efe6d0" }, talk: 0.6, fear: 0.5 }, t).svg + AU.oma({ x: 880, y: 1800, k: 4.2, yaw: -20, wR: (J) => [-210, J.shR[1] + 40, 520], poseR: "palm", fear: 1 }, t).svg,
  64: (t) => panel("#5a3a2a", "#c98a4a") + [{ smile: 0.8 }, { talk: 0.8, stern: 1 }, { fear: 1 }, { blink: 1 }, { talk: 0.5 }, { fear: 0.7 }].map((e, i) => cell((i % 2) * 540, Math.floor(i / 2) * 640, 540, 640, AU.oma({ x: 270 + (i % 2) * 540, y: Math.floor(i / 2) * 640 + 1600, k: 10, yaw: [0, 24, -20, 0, 90, 180 - 60][i], ...e }, t).svg)).join(""),
  // props at true scale to each other (0.6 px/mm): the backpack front / side / hanging by its grab loop / lying in the snow,
  // Opa's walking stick (0.9 m), Lukas's phone (screen lit, no lettering), the scarf laid out (two wraps' length, knit, fringe)
  46: (t) => { const k = 1.15; let s = panel("#3a4f8c", "#8fa6d8");
    s += `<g transform="translate(250,420) scale(${k})">${AU.backpack("front", {}, t)}</g><g transform="translate(800,420) scale(${k})">${AU.backpack("side", {}, t)}</g>`;
    s += `<path d="M120,820 L400,820" stroke="#7a4c30" stroke-width="40"/><path d="M250,830 q0,40 22,40" stroke="#2a2a3a" stroke-width="9" fill="none"/><g transform="translate(250,${f(840 + 290 * k)}) scale(${k})">${AU.backpack("hang", { snow: 1, drip: 520 }, t)}</g>`;
    s += `<ellipse cx="800" cy="1290" rx="230" ry="40" fill="#e4ecfb"/><g transform="translate(800,1240) scale(${k})">${AU.backpack("lying", {}, t)}</g>`;
    s += `<g transform="translate(720,1790) rotate(90) scale(0.62,-0.62)">` + `<path d="M0,0 L40,-820 q6,-80 80,-74 q60,10 40,80" stroke="${AU.INK}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M0,0 L40,-820 q6,-80 80,-74 q60,10 40,80" stroke="#8a5a32" stroke-width="20" fill="none" stroke-linecap="round"/><rect x="-14" y="-20" width="26" height="24" fill="#2a2a3a"/></g>`;
    s += `<g transform="translate(440,1640) rotate(-12)"><rect x="-44" y="-88" width="88" height="176" rx="14" fill="#22243a" stroke="${AU.INK}" stroke-width="3"/><rect x="-36" y="-76" width="72" height="150" rx="6" fill="#cfe6ff"/><circle cx="0" cy="0" r="40" fill="#ffffff" opacity="0.35"/></g>` + ST.glow(440, 1640, 140, "cool", 0.5);
    s += `<g transform="translate(560,1720)"><path d="M0,0 L480,-60 L490,-10 L10,50 Z" fill="${AU.A.scarf}" stroke="${AU.INK}" stroke-width="3"/>` + [80, 200, 320, 440].map((x) => `<path d="M${x},${-x * 0.125 + 2} l0,48" stroke="${AU.A.scarfB}" stroke-width="16"/>`).join("") + `<path d="M0,0 L480,-60 L490,-10 L10,50 Z" fill="none" stroke="${AU.A.scarfS}" stroke-width="40" stroke-dasharray="3 9" opacity="0.4"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${484 + i * 0},${-56 + i * 9} l30,4" stroke="${AU.A.scarf}" stroke-width="5"/>`).join("") + `</g>`;
    return s; },
  // the sets, each light state
  70: (t) => { const L = ST.lanePersp(t, { vp: [560, 930], flx: -1000, frx: 2120, rimLy: 470, rimRy: 420, house: 1, houseS: 0.55, lamps: [{ x: 262, y: 1150, h: 780 }, { x: 440, y: 1000, h: 250 }, { x: 503, y: 962, h: 120 }] }); return L.back + L.front + L.light + flakes(t); },
  71: (t) => { const L = ST.laneSide(t, { rim: 600, floor: 1500, lampX: 300, lampH: 1000 }); return L.back + L.front + L.light + flakes(t); },
  72: (t) => { const C = ST.churchyard(t, { wallY: 1260, floor: 1520, clock: [11, 56], tower: { x: 800, y: 210, s: 1.05 }, lampX: 150, lampH: 860 }); return C.back + C.front + C.light + flakes(t); },
  73: (t) => { const X = ST.crossroads(t, { hor: 920, bus: 0.5, postX: 860, postY: 1560, postH: 700, lampX: 120, lampY: 1480, lampH: 1000 }); return X.back + X.post + X.front + X.light + flakes(t); },
  74: (t) => { const B = ST.bridgeSide(t, { deck: 1380, lampX: 940, lampH: 900, waterY: 1700 }); return B.back + B.parapet + B.front + B.light + flakes(t); },
  75: (t) => { const Hh = ST.houseFront(t, { door: 0, doorX: 700, ground: 1700, wallTop: 80, winX: 120, winY: 820 }); return Hh.back + Hh.light + flakes(t); },
  76: (t) => { const Hl = ST.hall(t, { floorY: 1260 }); return Hl.back + Hl.light; },
  77: (t) => { const K = ST.kitchen(t, {}); return K.back + K.light; },
};
export function draw(t) {
  AU.resetIds(); ST.resetIds();
  if (t >= 100) { ST.GRADE.g = GR[0]; return svg(frame0(t - 100), 0.75, 0); }
  const i = SOLO ?? Math.floor(t);
  if (sheets[i]) { ST.GRADE.g = 0; return svg(sheets[i](1.3), 0.2); }
  const si = Math.min(shots.length - 1, i);
  ST.GRADE.g = sheets[i] ? 0 : GR[si] ?? 0;
  return svg(shots[si](SOLO != null ? t : 1.3), 0.75, si);
}
export function shotSVG(n, t) { AU.resetIds(); ST.resetIds(); ST.GRADE.g = GR[n] ?? 0; return svg(shots[n](t), 0.75, n); }
