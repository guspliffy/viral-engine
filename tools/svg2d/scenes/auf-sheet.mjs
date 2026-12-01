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
const MEAN = [49, 36, 49, 36, 44, 40, 32, 57, 44, 50, 51, 46, 41, 43, 45, 46, 41, 35, 50, 43, 47, 56, 45, 44, 44], WARM = new Set([7, 8, 21, 22, 23, 24]);
const grade = (i) => { const m = MEAN[i] ?? 0; if (m <= 39) return ""; const g = Math.min(0.6, (1 - 38.5 / m) / 0.72); return `<rect width="${W}" height="${H}" fill="${WARM.has(i) ? "#5a3e58" : "#3e4a8e"}" opacity="${f(g)}" style="mix-blend-mode:multiply"/>`; };
const svg = (b, vig = 0.75, gi = -1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ST.defs()}${b}${grade(gi)}${ST.vignette(vig)}</svg>`;
const rim = (s, id) => (id ? `<g filter="url(#yo-${id})">${s}</g>` : s);
const view = (s, v) => `<g transform="translate(${W / 2},${H / 2}) scale(${v.z}) translate(${-v.x},${-v.y})">${s}</g>`;
const bg = (a, b) => `<defs><linearGradient id="bgx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bgx)"/>`;
const breathPuff = (m, t, dir = 1, a = 1, seed = 1) => { let s = ""; for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i / 5 + hash(seed + i) * 0.1) % 1; s += `<ellipse cx="${f(m.x + dir * (20 + u * 150))}" cy="${f(m.y - u * 70 + Math.sin(u * 6 + i) * 8)}" rx="${f(18 + u * 70)}" ry="${f(14 + u * 46)}" fill="#f2f6ff" opacity="${f(a * 0.5 * Math.sin(Math.PI * u))}" filter="url(#yo-b6)"/>`; } return s; };
const flakes = (t, o = {}) => ST.flakes(t, o);
const reachTo = (o, X, Y, z = 380) => { const c = Math.cos(o.yaw * Math.PI / 180), sn = Math.sin(o.yaw * Math.PI / 180), kk = o.k / 10, xs = (X - o.x) / kk, ys = (Y - o.y) / kk; return [(xs - z * sn) / (Math.abs(c) < 0.05 ? 0.05 : c), ys, z]; };
const contact = (x, y, rx, a = 0.45) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.16)}" fill="#141a44" opacity="${a}"/>`;

// ---------------------------------------------------------------- 0 F1: frame 0 (self-animating, 0-2.5 s)
export function frame0(t) {
  const u = clamp(t / 2.5), k = lerp(3.95, 3.75, u), fx = 590, fy = lerp(1352, 1322, u), step = 0.6 + t * 3.4;
  const L = ST.lanePersp(t, { vp: [560, 930], flx: -1000, frx: 2120, rimLy: 470, rimRy: 420, house: 1, houseS: 0.55,
    trees: [[0.06, -1, 150], [0.3, -1, 80], [0.55, -1, 40], [0.05, 1, 160], [0.28, 1, 84], [0.52, 1, 44]], treeCol: 1,
    lamps: [{ x: 262, y: 1150, h: 780, a: 0 }, { x: 440, y: 1000, h: 250, a: 0.8 }, { x: 503, y: 962, h: 120, a: 0.6 }, { x: 527, y: 948, h: 66, a: 0.5 }] });
  const rider = { lean: 0.62 + 0.22 * Math.sin(t * 1.6 - 0.4), side: 1, face: -30 + 40 * Math.sin(t * 1.6 - 0.4), weight: 0.6, grip: 0.7, arms: "chest", grin: 1 };
  const st = { x: fx, y: fy, k, yaw: 180, step, bend: 0.38, rider, night: 0.5, light: -1, breath: 0.3 };
  const me = AU.lukas(st, t);
  let s = L.back;
  // the lamp pool on the snow (bright, warm): the stage for the shadow
  s += ST.pool(520, 1520, 820, 520, 1) + ST.pool(330, 1180, 420, 180, 0.8);
  // his prints behind him, each deeper toward him (the counter starts in frame 0)
  for (let i = 0; i < 7; i++) { const v = i / 6, x = lerp(560, 600, v) + (i % 2 ? 34 : -34) * lerp(1.6, 1, v), y = lerp(1880, 1300, v), w = lerp(150, 62, v); s += ST.bootPrint(x, y, w, 0.15 + v * 0.75, i % 2 ? 4 : -4); }
  // the shadow: his own outline + the second hunched shape, laid on the snow toward us
  s += AU.shadowOf(me.inner, { x: fx, y: fy + 4, kk: k / 10, m: [1.3, -0.1, -0.52, -0.82], op: 0.8 });
  s += contact(fx, fy + 6, 130, 0.5);
  s += L.front;
  s += rim(me.svg, "lampL");
  s += breathPuff({ x: me.head.x - 40, y: me.head.y + 20 }, t, -1, 0.8, 3);
  s += L.light + YO.mist(560, 980, 260, t, 0.5, 2) + flakes(t, { cnt: 110, seed: 4 }) + ST.glow(262, 310, 140, "white", 0.25);
  return s;
}

// ---------------------------------------------------------------- the shots
const shots = [
  (t) => frame0(t + 1.3),
  // 1 punch-in: his face, breath, the long grey hands slide over his shoulders from behind
  (t) => { const sl = clamp(0.3 + t * 0.35), me = AU.lukas({ x: 560, y: 1920 + 24 * 128, k: 24, yaw: -18, fear: 0.9, look: 0.2, lookY: -0.1, rider: { arms: "shoulders", slide: sl, noHead: 1, weight: 0.2 }, night: 0.2, light: -1, pack: "on", hoodLift: 0.4 }, t);
    let s = bg("#1d2a60", "#3a4f92") + ST.glow(120, 520, 520, "warm", 0.6) + ST.glow(120, 520, 120, "hot", 0.6);
    s += `<g filter="url(#au-blur12)">${ST.beech([[900, 1920], [880, 900], [960, 0]], 160, 90, { snow: 0 })}${ST.beech([[180, 1920], [220, 800], [150, 0]], 120, 70, { snow: 0, seed: 3 })}</g>`;
    return s + rim(me.svg, "lampL") + breathPuff({ x: me.mouth.x + 30, y: me.mouth.y }, t, 1, 1, 2) + flakes(t, { cnt: 40, r: 9, seed: 9 }); },
  // 2 his boots: the trail of prints behind him, each deeper than the last
  (t) => { let s = bg("#5a6aa8", "#8fa2d6");
    s += ST.snowFloor([[-20, 560], [1100, 560], [1100, 1940], [-20, 1940]], { far: "#8a9cd2", near: "#d2ddf6", ripples: 10, sparks: 60 }) + ST.pool(700, 1200, 700, 520, 0.9);
    s += `<rect y="0" width="${W}" height="600" fill="#2b3a78"/>` + `<path d="M-20,600 Q540,540 1100,590 L1100,640 L-20,640 Z" fill="#dfe8fb"/>`;
    for (let i = 0; i < 7; i++) { const v = i / 6, x = lerp(120, 640, v) + (i % 2 ? 50 : -50) * lerp(0.5, 1, v), y = lerp(760, 1560, v), w = lerp(80, 250, v); s += ST.bootPrint(x, y, w, 0.08 + v * 0.9, 8); }
    const me = AU.lukas({ x: 740, y: 1830, k: 18, yaw: 100, step: 1.2 + t * 2.4, bend: 0.75, night: 0.2, light: -1 }, t);
    return s + `<g transform="translate(0,0)">${rim(me.svg, "lampL")}</g>` + YO.puff(800, 1820, 90, t, 0.8, 5) + flakes(t, { cnt: 50, seed: 2 }); },
  // 3 side: he strains to turn his head and can't; a breath lifts his hood fur; the face beside his, in the dark
  (t) => { const L = ST.laneSide(t, { rim: 520, floor: 1760, lampX: 1150, lampH: 1100, dark: 0.4, trunks: [[120, 1]] });
    const me = AU.lukas({ x: 470, y: 2720, k: 11, yaw: 72, turn: -26 + 6 * Math.sin(t * 5), strain: 1, look: -1, step: 1.4, bend: 0.7, hoodLift: 0.6 + 0.4 * Math.sin(t * 3), rider: { lean: 0.95, side: 1, face: -40, grin: 1, look: [-0.6, 0], weight: 0.7 }, night: 0.3, light: 1 }, t);
    return L.back + L.front + rim(me.svg, "lampR") + breathPuff(me.mouth, t, 1, 1, 4) + L.light + flakes(t, { seed: 5 }); },
  // 4 the churchyard wall in the lane, the crosses, the clock at 11:56 above
  (t) => { const C = ST.churchyard(t, { wallY: 1260, floor: 1520, clock: [11, 56], tower: { x: 800, y: 210, s: 1.05 }, clockK: 1.0, lampX: 150, lampH: 860 });
    const me = AU.lukas({ x: 520, y: 1760, k: 3.7, yaw: 82, step: 2 + t * 2.6, bend: 0.5, rider: { lean: 0.4, side: -1, weight: 0.6 }, night: 0.35, light: -1 }, t);
    return C.back + C.front + contact(520, 1764, 120) + rim(me.svg, "lampL") + C.light + flakes(t, { seed: 6 }); },
  // 5 he slips the straps: the backpack drops in the snow, his knees do not straighten
  (t) => { const L = ST.laneSide(t, { rim: 640, floor: 1560, lampX: -120, lampH: 1100, trunks: [[860, -1]] });
    const me = AU.lukas({ x: 560, y: 1800, k: 6.2, yaw: 62, pose: "walk", step: 0, bend: 0.7, pack: "off", wL: (J) => [190, J.hip[1] - 60, 120], wR: (J) => [-200, J.hip[1] - 20, -40], poseL: "open", poseR: "open", fear: 0.7, look: 0.4, lookY: 0.6, nod: 14, rider: { lean: 0.6, side: 1, face: 10, weight: 0.8, grin: 1 }, night: 0.25, light: -1 }, t);
    let s = L.back + L.front;
    // the backpack, just landed in the snow on its back, straps loose, a puff of snow
    s += `<g transform="translate(860,1800) rotate(-14)"><rect x="-120" y="-150" width="240" height="160" rx="24" fill="${AU.A.pack}" stroke="${AU.INK}" stroke-width="3"/><rect x="-80" y="-110" width="160" height="90" rx="12" fill="${AU.A.packS}" stroke="${AU.INK}" stroke-width="2.4"/><rect x="-120" y="-136" width="240" height="14" fill="${AU.A.refl}"/><path d="M-80,10 Q-140,60 -60,80 M60,10 Q120,70 40,86" stroke="${AU.A.strap}" stroke-width="16" fill="none"/></g>` + YO.puff(860, 1790, 130, t + 0.5, 1, 7) + contact(860, 1806, 140);
    return s + contact(560, 1806, 160) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 7 }); },
  // 6 ECU his ear; the grey lip close to it: "Carry me"
  (t) => { const me = AU.lukas({ x: 650, y: 1240 + 34 * 158, k: 34, yaw: 90, night: 0.25, light: 1, fear: 0.5, look: 0.6, pack: "off", hoodLift: 0.3 }, t);
    const wh = 0.5 + 0.5 * Math.sin(t * 6), hx = me.head.x - 540, hy = me.head.y + 40;
    // the lamp out of focus up top, big soft snowflakes, then its head (behind his, lips at the back of his head by the ear), then him
    let s = bg("#1a2458", "#2c3c78") + ST.glow(1040, 800, 700, "warm", 0.5) + ST.glow(820, 330, 300, "warm", 0.55) + ST.glow(820, 330, 110, "hot", 0.5);
    s += [[160, 260, 34], [420, 160, 22], [600, 420, 40], [300, 520, 18], [980, 600, 26]].map(([x, y, r], i) => `<circle cx="${f(x + 20 * Math.sin(t * 0.8 + i))}" cy="${f(y + ((t * 40 + i * 50) % 120))}" r="${r}" fill="#dfe8ff" opacity="0.28"/>`).join("");
    s += `<g transform="translate(${f(hx)},${f(hy)}) scale(3.5)" filter="url(#yo-lampR)">${auHeadOnly(90, { whisper: wh, grin: 0.9, look: [1, 0] }, t)}</g>` + me.svg;
    return s + YO.puff(me.head.x - 200, hy + 220, 60, t, 0.7, 3) + `<rect width="${W}" height="${H}" fill="#101845" opacity="0.15"/>`; },
  // 7 earlier tonight: Oma at her open door wraps his scarf; Opa's walking stick inside by the door
  (t) => { const Hh = ST.houseFront(t, { door: 1, doorX: 640, ground: 1560, wallTop: 80, winX: 120, winY: 700 });
    const me = AU.lukas({ x: 300, y: 1920 + 9 * 70, k: 9, yaw: 58, smile: 0.5, look: 0.6, lookY: -0.3, night: 0.25, light: 1, hoodLift: 0.2 }, t);
    const ns = me.toS([-20, me.J.neck[1] + 30, me.J.neck[2] + 120]), ns2 = me.toS([90, me.J.neck[1] + 20, me.J.neck[2] + 60]), oo = { x: 790, y: 1920 + 9 * 60, k: 9, yaw: -58 };
    const om = AU.oma({ ...oo, wR: reachTo(oo, ns.x + 10, ns.y, 420), wL: reachTo(oo, ns2.x + 40, ns2.y + 30, 300), poseL: "hold", poseR: "hold", barL: { d: 46, fill: AU.A.scarf }, barR: { d: 46, fill: AU.A.scarf }, talk: 0.5 + 0.5 * Math.sin(t * 8), smile: 0.4, look: 0.3, lookY: -0.2, night: 0, light: 1, breath: 1 }, t);
    return view(Hh.back, { x: 600, y: 1260, z: 2.6 }) + rim(me.svg, "lampR") + om.svg + view(Hh.light, { x: 600, y: 1260, z: 2.6 }) + flakes(t, { seed: 8, cnt: 60, r: 6 }); },
  // 8 Oma close: the rule (warm hall light behind her, the blue night on her face)
  (t) => { let s = bg("#c98a4a", "#7a4a2c") + ST.glow(540, 700, 900, "warm", 0.9) + `<g filter="url(#au-blur12)" opacity="0.8">${ST.hall(t, {}).back}</g>`;
    const om = AU.oma({ x: 520, y: 960 + 23 * 143, k: 23, yaw: 24, talk: 0.5 + 0.5 * Math.sin(t * 7), stern: 1, strain: 0, look: -0.3, lookY: 0.1, night: 0.15, light: -1 }, t);
    return s + rim(om.svg, "blueR") + `<rect width="${W}" height="${H}" fill="#2a3a7a" opacity="0.12"/>`; },
  // 9 the last bus pulls away from the crossroads; its red lights fade into the snow
  (t) => { const X = ST.crossroads(t, { hor: 920, bus: clamp(0.35 + t * 0.2), postX: 860, postY: 1560, postH: 700, lampX: 120, lampY: 1480, lampH: 1000 });
    const me = AU.lukas({ x: 520, y: 1700, k: 3.6, yaw: 170, night: 0.35, light: -1 }, t);
    return X.back + X.post + X.front + contact(520, 1704, 110) + rim(me.svg, "lampL") + X.light + flakes(t, { seed: 9 }); },
  // 10 the little dog under the signpost, wagging; he crouches and pats it (its shadow is far too long)
  (t) => { const X = ST.crossroads(t, { hor: 820, bus: 0, postX: 640, postY: 1520, postH: 820, lampX: 1000, lampY: 1420, lampH: 980, shelterX: -60 });
    const d = AU.dog({ x: 640, y: 1540, k: 4.4, view: "front", wag: 1, tilt: 10 + 6 * Math.sin(t * 2), night: 0.2 }, t);
    const me = AU.lukas({ x: 330, y: 1580, k: 4.3, yaw: 70, pose: "crouch", wL: (J) => [70, -560, 560], poseL: "palm", smile: 0.8, look: 0.4, lookY: 0.6, night: 0.25, light: 1 }, t);
    let s = X.back + X.post;
    s += AU.shadowOf(d.inner, { x: 640, y: 1546, kk: 0.44, m: [1.05, 0.0, 0.9, 2.4], op: 0.7 });           // the too-long shadow, stretched away from the lamp
    return s + X.front + contact(330, 1586, 140) + rim(me.svg, "lampR") + rim(d.svg, "lampR") + X.light + flakes(t, { seed: 10 }); },
  // 11 he looks back: it sits right behind him, closer, a little bigger
  (t) => { const L = ST.laneSide(t, { rim: 600, floor: 1480, lampX: 300, lampH: 1000, trunks: [[980, -1]] });
    const d = AU.dog({ x: 330, y: 1640, k: 5.2, sit: 1, flip: 1, wag: 1, tilt: 8, night: 0.15, look: 1 }, t);
    const me = AU.lukas({ x: 700, y: 1600, k: 5.0, yaw: 128, turn: -96, step: 2.6, bend: 0.1, fear: 0.4, look: -0.6, lookY: 0.4, night: 0.25, light: -1 }, t);
    return L.back + L.front + contact(330, 1644, 110) + rim(d.svg, "lampL") + contact(700, 1606, 140) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 11 }); },
  // 12 under the lamp its shadow on the lane bank is taller than him; he walks faster
  (t) => { const L = ST.laneSide(t, { rim: 380, floor: 1500, lampX: 80, lampH: 1050, lampY: 1640, trunks: [[1000, -1]], dark: 0.2 });
    const d = AU.dog({ x: 300, y: 1650, k: 3.6, step: t * 9, night: 0.75 }, t), me = AU.lukas({ x: 760, y: 1640, k: 4.3, yaw: 90, step: 1 + t * 3.6, bend: 0.15, fear: 0.6, turn: -30, look: -0.8, night: 0.3, light: -1 }, t);
    const beast = AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 1, side: 1, arms: "chest", face: 0 }, t);
    let s = L.back;
    s += AU.shadowOf(beast.inner, { x: 470, y: 1500, kk: 0.66, m: [1.0, 0, -0.12, 1.0], op: 0.82 });        // the shadow it really has: tall, hunched, long-armed
    s += AU.shadowOf(me.inner, { x: 760, y: 1490, kk: 0.43, m: [1.1, 0, -0.1, 1.15], op: 0.5, soft: 1 });
    return s + L.front + rim(d.svg, "lampL") + contact(760, 1646, 120) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 12 }); },
  // 13 the shadow leaps: snow bursts, he staggers
  (t) => { const L = ST.laneSide(t, { rim: 380, floor: 1500, lampX: 80, lampH: 1050, lampY: 1640, trunks: [[1000, -1]], dark: 0.2 });
    const me = AU.lukas({ x: 720, y: 1650, k: 4.3, yaw: 90, step: 3.6, bend: 0.5, lean: 28, fear: 1, wL: (J) => [260, J.shL[1] + 120, 380], wR: (J) => [-260, J.shR[1] + 60, 300], poseL: "palm", poseR: "palm", night: 0.3, light: -1 }, t);
    const beast = AU.aufhocker({ x: 0, y: 0, k: 10, yaw: 90, stand: 0.7, side: 1, arms: "reach", lean: 0.2 }, t);
    let s = L.back + `<g transform="rotate(${f(50 + 10 * Math.sin(t * 3))},300,1460)">${AU.shadowOf(beast.inner, { x: 300, y: 1460, kk: 0.62, m: [1, 0, 0, 1], op: 0.82 })}</g>` + AU.shadowOf(me.inner, { x: 720, y: 1490, kk: 0.43, m: [1.1, 0, -0.1, 1.15], op: 0.5, soft: 1 });
    return s + L.front + rim(me.svg, "lampL") + YO.puff(700, 1630, 200, t + 0.3, 1, 2) + YO.puff(560, 1640, 140, t + 0.7, 1, 6) + L.light + flakes(t, { seed: 13, cnt: 140 }); },
  // 14 the church clock, close: 11:58
  (t) => { const C = ST.clockClose(t, { clock: [11, 58], y: 1180, r: 330 }); return C.back + C.light + flakes(t, { seed: 14 }); },
  // 15 the phone call: Oma in her lit kitchen | Lukas bent double in the lane, the phone at his ear
  (t) => { const K = ST.kitchen(t, { phoneX: 770, phoneY: 760 });
    const om = AU.oma({ x: 520, y: 900 + 16 * 143, k: 16, yaw: -30, wR: (J) => [-100, J.head[1] + 40, 20], elR: [-1, 0.3, -0.2], poseR: "hold", barR: { d: 50, fill: "#efe6d0" }, talk: 0.5 + 0.5 * Math.sin(t * 7), fear: 0.6, stern: 1, look: 0.2, night: 0, light: 1 }, t);
    const left = K.back + K.light + `<path d="M${f(om.hand.R.x)},${f(om.hand.R.y + 60)} ${Array.from({ length: 12 }, (_, i) => `q10,${i % 2 ? 16 : -16} 20,${f((770 - om.hand.R.x) > 0 ? 4 : 8)}`).join(" ")}" stroke="#e6dcc4" stroke-width="7" fill="none"/>` + om.svg;
    const L = ST.laneSide(t, { rim: 560, floor: 1600, lampX: 1180, lampH: 1100, trunks: [[120, 1]] });
    const me = AU.lukas({ x: 560, y: 1820, k: 6.2, yaw: 90, pose: "walk", step: 0.3, bend: 1, lean: 50, nod: 10, wR: (J) => [-116, J.head[1] + 30, J.head[2] - 10], elR: [-1, 0.2, 0.3], poseR: "hold", barR: { d: 34, fill: "#22243a" }, wL: (J) => [140, J.kL[1] - 30, J.kL[2] + 30], poseL: "palm", strain: 0.8, talk: 0.4, rider: { lean: 0.7, side: 1, face: 10, weight: 1, grin: 1 }, night: 0.25, light: 1 }, t);
    const right = L.back + L.front + contact(560, 1826, 170) + rim(me.svg, "lampR") + ST.glow(me.head.x + 60, me.head.y + 20, 90, "cool", 0.5) + L.light + flakes(t, { seed: 15 });
    return `<defs><clipPath id="spl"><rect x="0" y="0" width="532" height="${H}"/></clipPath><clipPath id="spr"><rect x="548" y="0" width="532" height="${H}"/></clipPath></defs>` +
      `<g clip-path="url(#spl)"><g transform="translate(-270,0)">${left}</g></g><g clip-path="url(#spr)"><g transform="translate(270,0)">${right}</g></g><rect x="532" y="0" width="16" height="${H}" fill="#101530"/>`; },
  // 16 calm: the brook bridge; he leans on the parapet and looks down at the black water
  (t) => { const B = ST.bridgeSide(t, { deck: 1830, paraH: 600, lampX: 940, lampH: 1250, waterY: 1900 });
    const me = AU.lukas({ x: 470, y: 1830, k: 7.2, yaw: 18, lean: 30, nod: 30, wL: (J) => [220, -850, 300], wR: (J) => [-220, -850, 300], poseL: "palm", poseR: "palm", fear: 0.2, lookY: 1, rider: { lean: 0.55, side: 1, weight: 0.7, face: 10 }, night: 0.3, light: 1 }, t);
    return B.back + rim(me.svg, "lampR") + B.parapet + B.front + breathPuff({ x: me.mouth.x, y: me.mouth.y + 10 }, t, 1, 0.8, 6) + B.light + flakes(t, { seed: 16 }); },
  // 17 THE HELD MOMENT: his reflection in the black brook, something grinning on his shoulders, arms round his neck
  (t) => heldMoment(t),
  // 18 Oma's window ahead: five lamps; at each he is bent lower
  (t) => { const L = ST.lanePersp(t, { vp: [600, 760], flx: -900, frx: 2200, rimLy: 380, rimRy: 330, house: 1, houseS: 1.6,
      trees: [[0.08, -1, 120], [0.4, -1, 60], [0.08, 1, 130], [0.4, 1, 64]],
      lamps: [{ x: 120, y: 1260, h: 820 }, { x: 330, y: 960, h: 360 }, { x: 450, y: 860, h: 200 }, { x: 515, y: 812, h: 120 }, { x: 552, y: 788, h: 76 }] });
    const me = AU.lukas({ x: 700, y: 1820, k: 4.6, yaw: 160, step: 1.4 + t * 2, bend: 0.85, rider: { lean: 0.7, side: -1, weight: 0.9, face: 30 }, night: 0.35, light: -1 }, t);
    return L.back + ST.pool(140, 1400, 600, 260, 1) + L.front + contact(700, 1826, 150) + rim(me.svg, "lampL") + L.light + flakes(t, { seed: 18 }); },
  // 19 the last lamp: he falls to one knee; the long arm tightens round his throat
  (t) => { const L = ST.laneSide(t, { rim: 520, floor: 1600, lampX: 900, lampH: 1180, trunks: [[100, 1]] });
    const me = AU.lukas({ x: 500, y: 1760, k: 6.4, yaw: 48, pose: "kneel", bend: 1, lean: 34, fear: 1, strain: 0.6, look: 0.5, lookY: -0.3, wL: (J) => [160, -40, 420], poseL: "palm", wR: (J) => [-60, J.neck[1] + 120, 200], poseR: "hold", barR: { d: 30, fill: AU.A.au }, rider: { lean: 1, side: 1, arms: "throat", grip: 1, weight: 1, face: -20, grin: 1, look: [-0.5, 0.3] }, night: 0.2, light: 1 }, t);
    return L.back + contact(520, 1770, 220) + L.front + rim(me.svg, "lampR") + YO.puff(640, 1740, 120, t, 0.8, 4) + L.light + flakes(t, { seed: 19 }); },
  // 20 BONG: the bell; a shriek, it lets go, dissolves into snow mist; he falls forward free
  (t) => { const C = ST.churchyard(t, { wallY: 1180, floor: 1460, clock: [12, 0], tower: { x: 860, y: 120, s: 0.9 }, graveLight: 0 });
    const me = AU.lukas({ x: 560, y: 1760, k: 5.2, yaw: 80, pose: "fall", lean: 60, wL: (J) => [140, -30, 640], wR: (J) => [-140, -30, 620], poseL: "palm", poseR: "palm", fear: 0.6, look: 0.5, night: 0.25, light: -1, pack: "off" }, t);
    const up = 0.5 + 0.5 * Math.sin(t * 2), gone = AU.aufhocker({ x: 330, y: 1300 - 40 * up, k: 5.4, yaw: 20, stand: 1, arms: "up", shriek: 1, night: 0.3 }, t);
    let s = C.back + ST.glow(860, 520, 300, "warm", 0.5 + 0.3 * Math.sin(t * 9));
    return s + `<g opacity="0.62"><mask id="au-dis"><rect width="1080" height="1920" fill="url(#au-disg)"/></mask><linearGradient id="au-disg" x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stop-color="#fff"/><stop offset="0.62" stop-color="#000"/></linearGradient><g mask="url(#au-dis)">${rim(gone.svg, "moon")}</g></g>` + YO.mist(330, 1100, 260, t, 1, 3) + YO.mist(260, 960, 180, t + 1, 0.8, 7) + YO.mist(420, 1240, 200, t + 2, 0.9, 11) + contact(600, 1766, 220) + rim(me.svg, "lampL") + C.light + flakes(t, { seed: 20, cnt: 160 }); },
  // 21 "Safe": he runs to Oma's door, she pulls him in
  (t) => { const Hh = ST.houseFront(t, { door: 1, doorX: 780, ground: 1700, wallTop: 80, winX: 120, winY: 820, stick: 0 });
    const me = AU.lukas({ x: 520, y: 1840, k: 4.8, yaw: 72, pose: "run", step: 1.2 + t * 6, fear: 0.8, pack: "off", night: 0.25, light: 1, wR: (J) => [-60, J.shR[1] + 120, 420] }, t);
    const om = AU.oma({ x: 770, y: 1680, k: 4.6, yaw: -60, wL: (J) => [80, J.shL[1] + 160, 520], poseL: "open", wR: (J) => [-200, J.shR[1] + 200, 380], poseR: "open", fear: 0.6, talk: 0.6, night: 0, light: 1 }, t);
    return Hh.back + om.svg + contact(520, 1846, 130) + rim(me.svg, "lampR") + Hh.light + flakes(t, { seed: 21 }); },
  // 22 Oma brushes the snow off his coat and stops: two hand-shaped dents pressed into his shoulders
  (t) => { const Hl = ST.hall(t, { floorY: 1500 });
    const me = AU.lukas({ x: 380, y: 2500, k: 11, yaw: 186, pack: "off", dents: 1, night: 0.05, light: -1, breath: 1, wL: (J) => [260, -820, -40], wR: (J) => [-250, -830, -40] }, t);
    const sh = me.toS([-130, me.J.shR[1] - 10, -10]), oo = { x: 760, y: 2270, k: 9.2, yaw: -14 };
    const om = AU.oma({ ...oo, wR: reachTo(oo, sh.x + 4, sh.y + 22, 330), poseR: "palm", fear: 1, look: -0.6, lookY: 0.9, night: 0, light: -1 }, t);
    return Hl.back + `<ellipse cx="760" cy="2260" rx="200" ry="30" fill="#3a2a20" opacity="0.3"/>` + me.svg + om.svg + Hl.light; },
  // 23 Oma turns to the coat hooks: his backpack hangs there, snow melting off it
  (t) => { const Hl = ST.hall(t, { floorY: 1380, hookX: 120, hookY: 560 });
    let s = Hl.back + hangingPack(470, 600, 1.15, t);
    const om = AU.oma({ x: 910, y: 2030, k: 8.6, yaw: -128, turn: 60, fear: 1, look: -0.8, lookY: -0.4, talk: 0.3, night: 0, light: -1, wL: (J) => [140, J.neck[1] + 340, 220], wR: (J) => [-60, J.neck[1] + 160, 300], poseR: "palm" }, t);
    return s + om.svg + Hl.light; },
  // 24 the last shot: under the backpack, small wet paw prints lead across the hall and up the dark stairs
  (t) => endShot(t),
];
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
const paw = (x, y, s, rot, a = 1) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})" opacity="${f(a)}"><ellipse cx="0" cy="10" rx="20" ry="16" fill="#4a2c1c" opacity="0.8"/>` + [[-20, -14], [-7, -24], [7, -24], [20, -14]].map(([px, py]) => `<ellipse cx="${px}" cy="${py}" rx="7" ry="9" fill="#4a2c1c" opacity="0.8"/>`).join("") + `<ellipse cx="-6" cy="6" rx="6" ry="3" fill="#ffe6b0" opacity="0.8"/></g>`;
function endShot(t) {
  const Hl = ST.hall(t, { floorY: 1180, hookX: 70, hookY: 500, stairX: 600, lampX: 330, lampY: 120, photoX: 470, photoY: 280 });
  let s = Hl.back + hangingPack(300, 540, 1.0, t);
  s += `<ellipse cx="300" cy="1250" rx="170" ry="34" fill="#3a2414" opacity="0.5"/><ellipse cx="300" cy="1250" rx="120" ry="20" fill="#ffe2a0" opacity="0.25"/>`;   // the melt puddle under the pack
  // the trail: from the puddle across the floor to the foot of the stairs and up the treads, getting fainter as it dries
  const st = Hl.stair, pts = [[330, 1330], [400, 1420], [470, 1360], [530, 1450], [600, 1380], [660, 1300], [700, 1220]];
  pts.forEach(([x, y], i) => { s += paw(x, y, 1.3 - i * 0.04, 40 + (i % 2 ? 14 : -14), 1 - i * 0.05); });
  for (let i = 1; i < 6; i++) s += paw(st.x + i * st.dx + 70 + (i % 2) * 40, st.y - i * st.dy - 30, 1.0 - i * 0.08, 10, 0.9 - i * 0.14);
  s += Hl.light + `<rect x="${st.x + 200}" y="0" width="${W}" height="${H}" fill="url(#au-dark)" opacity="0.0"/>`;
  return s;
}
// ---------------------------------------------------------------- 17 the held moment
export function heldMoment(t) {
  let inner = `<rect width="${W}" height="${H}" fill="#24335e"/>` + `<g>${ST.sky(1000, { c0: "#3a5296", c1: "#2b3f82", c2: "#1a2658" })}</g>`;
  inner += ST.beech([[-40, -40], [200, 400], [260, 900]], 60, 120, { seed: 4, snow: 0, branches: [[[150, 300], [380, 160], [520, 40]]] }) + ST.beech([[1120, 0], [900, 500], [860, 900]], 60, 110, { seed: 6, snow: 0, lit: -1, branches: [[[960, 380], [760, 220], [600, 60]]] });
  const lm = ST.lamp(860, 980, 620, { t }); inner += `<g transform="translate(0,0)">${lm.svg}</g>` + lm.halo;
  const me = AU.lukas({ x: 640, y: 1500 + 25 * 140, k: 25, yaw: 0, fear: 1, look: 0, lookY: -0.6, night: 0.15, light: 1, pack: "on", rider: { lean: 1, side: -1, arms: "neck", grip: 1, grin: 1, face: 14, look: [0.3, -0.6], weight: 0.6 } }, t);
  inner += rim(me.svg, "lampR");
  let s = ST.water(t).back + ST.reflect(inner, t, { tint: 0.28 });
  // the parapet edge at the bottom (where he stands), snow on it, his gloveless fingers on the edge
  s += `<path d="M-20,1800 Q540,1770 1100,1800 L1100,1940 L-20,1940 Z" fill="url(#au-stone)" stroke="${AU.INK}" stroke-width="3"/><path d="M-20,1806 Q540,1776 1100,1806 L1100,1770 Q540,1740 -20,1770 Z" fill="#e4ecfb" stroke="${AU.INK}" stroke-width="2"/>`;
  return s + flakes(t, { cnt: 70, r: 6, seed: 17 });
}
// ---------------------------------------------------------------- the design sheets (creature, dog, people, sets)
const panel = (a = "#3a4f8c", b = "#8fa6d8") => bg(a, b);
const cell = (x, y, w, h, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${inner}</svg>`;
const sheets = {
  // the creature: alone in its riding crouch, from 4 sides
  40: (t) => panel("#2b3a78", "#7f95c8") + [0, 60, 90, 180].map((yaw, j) => AU.aufhocker({ x: 160 + j * 254, y: 860, k: 5.4, yaw, lean: 0.4, side: 1 }, t).svg).join("") + [0, 60, 90, 180].map((yaw, j) => AU.aufhocker({ x: 170 + j * 250, y: 1780, k: 4.2, yaw, stand: 1, side: 1 }, t).svg).join(""),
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
  if (t >= 100) return svg(frame0(t - 100), 0.75, 0);
  const i = SOLO ?? Math.floor(t);
  if (sheets[i]) return svg(sheets[i](1.3), 0.2);
  const si = Math.min(shots.length - 1, i);
  return svg(shots[si](SOLO != null ? t : 1.3), 0.75, si);
}
