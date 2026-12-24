// Red or blue? (Aka Manto): THE FILM, shots 1-13 (the question, the rule, "Yellow!", the gloves, they let go). SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, cloak, people, light). x = the board's kit (board.mjs header). The board adds mood, grade, vignette, grain, captions.
//   One frame function per framing (F.wall, F.bucket ...) that takes a plain state; stateOf(shot, t, x) types the motion of SHOT-SPEC.md into states. s = seconds inside the shot; word times come from x.word / x.voEnd.
//   For SB: import { ease, seg, tk, go, ex, floorRed } from "./legend-am-scene-a.mjs"
//     tk(s, [[time, value | [..]], ...]) eased track | seg(s, a, b) eased 0..1 | go(s, a, b, over) with one small settle | ex(s, [[time, expr, dur], ...]) expression changes
//     floorRed({ t, u }) = his red hem in a wide ring at the frame's edges on the floor (13 B, before 14 A closes)
//   SA_MISS=1 prints every hand that does not reach its target by more than 12 px.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as AM from "./legend-am-look.mjs";
import * as AP from "./legend-am-plan.mjs";
import * as RO from "./legend-am-room.mjs";
import * as AR from "./legend-am-props.mjs";
import * as PP from "./legend-am-people.mjs";
import * as RC from "./folklore/cast/red-cloak.mjs";
const { M, E, INK, clamp, lerp, mix } = AM, { fill, line, C, O, oval, form } = AR, V = AP.VIEWS;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }

// ---------------------------------------------------------------- shared
const BULB = (from, a = 0.3) => ({ from, col: E.bulbL, a });
const kiyo = (o) => { const p = PP.person("kiyo", o); if (typeof process !== "undefined" && process.env.SA_MISS) for (const [k, v] of Object.entries(p.miss ?? {})) if (v > 12) console.error("MISS", k, Math.round(v), "y", Math.round(o.y)); return p; };
const pushed = (c, body) => `<g transform="${AP.push(c?.z ?? 1, c?.at ?? [540, 960], c?.dx ?? 0, c?.dy ?? 0)}">${body}</g>`;
const breath = (p, k, t, o = {}) => RC.breath({ x: p.at.mouth[0], y: p.at.mouth[1], k, t, ...o });
// one heavy drop of red
const redDrop = (x, y, r, st = 1) => { const d = C([[x - r, y], [x - r * 0.3, y - r * 1.55 * st], [x + r * 0.3, y - r * 1.55 * st], [x + r, y], [x, y + r]], true, 0.62); return fill(d, M.redwL) + line(d, INK, 5) + fill(C([[x + r * 0.2, y - r * 0.6], [x + r * 0.75, y + r * 0.05], [x + r * 0.1, y + r * 0.8]]), M.redwD, 0.7) + fill(oval(x - r * 0.35, y - r * 0.1, r * 0.2, r * 0.32), E.glint, 0.95); };
// his hem on the boards: cloth that lies, its tongues feel their way. base = the closed side off screen, tips = [[root, mid, tip], w]
const lying = ({ t, edges, folds = [], seed = 1, dark = 0.12, rim = [-0.3, -1], ...o }) => RC.cloth({ side: "red", dark, t, seed, edges, folds: folds.map(([p, w = 26, s = 1, d = 0.7]) => ({ p, w, s, d, ta: 0.05, tb: 0.35 })), rim, shadeTo: [0.2, 1], runs: 3, drips: 0, blots: 7, ink: 7, ...o }).svg;
const crawl = (pts, w, t, i, k = 1) => ({ feel: pts.map(([x, y], j) => [x + j * 5 * k * Math.sin(t * 1.3 + i * 1.7 + j), y + j * 3 * k * Math.sin(t * 1.7 + i + j * 0.8)]), w, seed: i + 2 });
export function floorRed({ t, u = 1 }) {
  const e = 70 * (1 - ease(u)), L = (p) => p.map(([x, y]) => [x - e, y + e * 0.3]), R = (p) => p.map(([x, y]) => [x + e, y + e * 0.3]), sh = fill(C([[-140, 1230 + 0], [70 - e, 1290], [190 - e, 1500], [170, 1760 + e], [420, 1850 + e], [800, 1830 + e], [930 + e, 1700], [890 + e, 1480], [1010 + e, 1260], [1230, 1230], [1230, 2060], [-140, 2060]], true, 0.4), INK, 0.4);
  const l = lying({ t, seed: 131, edges: [L([[-150, 1150], [-40, 1168], [40, 1218]]), crawl(L([[62, 1262], [130, 1290], [196, 1300], [262, 1330]]), 34, t, 1), L([[84, 1330], [104, 1390], [98, 1440]]), crawl(L([[110, 1484], [190, 1510], [262, 1504], [330, 1532]]), 40, t, 2), L([[118, 1560], [126, 1640], [180, 1720], [300, 1800]]), crawl(L([[330, 1822], [392, 1796], [446, 1790], [500, 1760]]), 34, t, 3), L([[400, 1880], [430, 2040]]), L([[430, 2040], [-150, 2040]]), L([[-150, 2040], [-150, 1150]])],
    folds: [[L([[-120, 1240], [0, 1290], [90, 1300]])], [L([[-120, 1390], [10, 1440], [140, 1500]]), 34], [L([[-110, 1560], [40, 1620], [140, 1750], [320, 1830]]), 38], [L([[-100, 1740], [60, 1810], [220, 1960]]), 36], [L([[-130, 1470], [-20, 1520], [80, 1540]]), 22]] });
  const r = lying({ t, seed: 137, rim: [0.3, -1], edges: [R([[1230, 1150], [1130, 1160], [1060, 1200]]), R([[1230, 1150], [1230, 2040], [700, 2040]]).slice(1), R([[700, 2040], [690, 1950], [668, 1890]]), crawl(R([[690, 1850], [640, 1820], [600, 1826], [556, 1800]]), 32, t, 4), R([[760, 1812], [850, 1760], [900, 1690]]), crawl(R([[906, 1640], [850, 1600], [800, 1606], [736, 1572]]), 40, t, 5), R([[930, 1550], [952, 1480], [946, 1430]]), crawl(R([[956, 1390], [890, 1366], [850, 1374], [800, 1350]]), 34, t, 6), R([[996, 1310], [1020, 1240], [1060, 1200]])],
    folds: [[R([[1200, 1260], [1090, 1330], [950, 1380]]), 32, -1], [R([[1200, 1430], [1080, 1520], [920, 1600]]), 36, -1], [R([[1200, 1620], [1060, 1720], [880, 1790], [720, 1840]]), 38, -1], [R([[1190, 1800], [1040, 1880], [840, 1960]]), 34, -1]] });
  return sh + l + r;
}

// ---------------------------------------------------------------- THE PICTURES
const F = {
  // 1: frame 0
  wall(st) {
    const { t, k } = st, R = RO.room("WALL", { t, bulb: st.bulb ?? 1 }), cl = RC.cloak("over", { t, slide: st.slide, mask: st.mask, clink: st.clink }), p = kiyo({ x: 545, y: 1130, k: 250, t, pose: "wall", expr: "afraid", look: [-0.15, -1], pitch: -9, brush: "L", light: BULB([355, 392], 0.45), ...k });
    return pushed(st.cam, R.back + cl.back + R.partition + AR.warmth({ x: 520, y: 900, r: 760, a: 0.42 }) + p.svg + cl.front + breath(p, 250, st.bt, { dir: [-0.9, -0.28] }) + R.front + R.light);
  },
  // 2: the drop
  bucket(st) {
    const { t } = st, hit = [566, 1296], R = RO.room("BUCKET", { t, bulb: 0.88, fill: "red", u: st.u, drop: [...hit, st.age], scarf: true }), W = RC.alive({ t, hold: [[200, -100]], amp: 8, reach: 900 }), e = 1 - st.in, m = ([x, y]) => [x - 150 * e, y - 120 * e], G = (l) => l.map(m);
    const tip = W(m([566, 860])), hem = RC.cloth({ side: "red", dark: 0.1, t, seed: 23, warp: W, ink: 7, rim: [0.9, 0.3], shadeTo: [-0.3, 1], runs: 7, drips: 0, blots: 12, wetY: G([[-150, 420], [300, 380], [800, 300]]),
      edges: [G([[-160, -160], [500, -160], [1010, -160]]), G([[1010, -160], [930, 0], [860, 130], [790, 250]]), { tear: G([[790, 250], [720, 340], [668, 440], [640, 540]]), n: 3, amp: 46, seed: 5, down: [0.5, 1] }, { feel: G([[590, 560], [600, 680], [578, 780], [566, 860]]), w: 58, seed: 3 }, { tear: G([[520, 580], [400, 640], [260, 690], [110, 760], [-150, 830]]), n: 7, amp: 96, seed: 12, down: [0.12, 1] }, G([[-150, 830], [-160, 300], [-160, -160]])],
      folds: [[[[760, -140], [720, 100], [650, 330], [596, 560], [580, 760]], 44, 1, 0.9], [[[560, -140], [540, 120], [510, 380], [560, 640]], 46, 1, 0.8], [[[380, -140], [390, 160], [380, 420], [420, 600]], 42, 1, 0.8], [[[220, -140], [220, 160], [230, 440], [270, 650]], 40, 1, 0.7], [[[60, -140], [50, 200], [80, 480], [120, 700]], 40, 1, 0.8], [[[-80, -140], [-90, 240], [-60, 540], [-20, 740]], 34, 1, 0.6], [[[880, -140], [850, 20], [780, 190], [700, 330]], 30, 1, 0.7], [[[470, 60], [440, 300], [470, 520]], 24, 1, 0.5]].map(([p, w, s, d]) => ({ p: G(p), w, s, d, ta: 0.05, tb: 0.2 })) });
    const y0 = 470, run = st.run, dr = run < 1 ? [tip[0] + 14 * (1 - run) + 8 * Math.sin(run * 7), lerp(y0, tip[1] - 4, run)] : [lerp(tip[0], hit[0], st.fall), lerp(tip[1] + 10, hit[1] - 10, st.fall ** 2)], r = lerp(13, 25, clamp(run * 1.1)) * (run < 1 ? 1 : 1 + 0.12 * Math.sin(st.hang * 9));
    const trail = line(O([[tip[0] + 22, y0 - 60], [tip[0] + 14 * (1 - run / 2) + 5, (y0 + dr[1]) / 2 - 20], run < 1 ? dr : tip]), M.redwL, 7, 0.8 * (1 - 0.4 * st.fall)), drop = st.age > 0 ? "" : redDrop(dr[0], dr[1], r, st.fall > 0 ? 1.35 : 1);
    const crown = st.age > 0 && st.age < 0.42 ? (() => { const a = st.age / 0.42; return Array.from({ length: 7 }, (_, i) => { const q = (i - 3) / 3, x = hit[0] + q * (60 + 120 * a), y = hit[1] - (130 - 60 * Math.abs(q)) * 4 * a * (1 - a) * 0.9 - 4; return redDrop(x, y, (12 - 5 * a) * (1 - 0.3 * Math.abs(q)), 0.9); }).join(""); })() : "";
    return pushed(st.cam, R.back + `<g opacity=".34" style="mix-blend-mode:multiply">${fill(C([[-130, 720], [140, 800], [330, 740], [470, 640], [430, 900], [200, 980], [-130, 980]], true, 0.4), INK)}</g>` + hem.svg + trail + R.front + drop + crown + R.light);
  },
  // 3: the blue side breathes in
  planks3(st) {
    const { t } = st, R = RO.room("PLANKS", { t, bulb: 0.86 }), W = RC.alive({ t, hold: [[960, -100]], amp: 9, reach: 1500 }), b = st.belly, hol = [884 - 40 * b, 1126], ed = (y, dx = 0) => [lerp(806, 850, Math.sin(y / 170) * 0.5 + 0.5) + dx - 110 * b * Math.exp(-(((y - 1126) / 250) ** 2)), y];
    const edge = [-140, 120, 380, 620, 820, 960, 1060, 1126, 1200, 1300, 1450, 1650, 2050].map((y) => ed(y));
    const spokes = [[-60, 480], [70, 420], [200, 520], [270, 720], [300, 960], [300, 1290], [240, 1560], [100, 1760], [-20, 1800]].map(([x, y], i) => { const q = [hol[0] + x, y], o = [lerp(hol[0], q[0], 0.16), lerp(hol[1], q[1], 0.16)], far = [870 + 30 * i, i < 5 ? -140 : 2040]; return { p: [far, [lerp(far[0], q[0], 0.6 + 0.2 * b), lerp(far[1], q[1], 0.7)], [lerp(q[0], o[0], 0.35 + 0.3 * b), lerp(q[1], o[1], 0.35 + 0.3 * b)], o], w: 34 + 8 * (i % 3), s: i % 2 ? 1 : -1, d: 0.8, ta: 0.08, tb: 0.1 }; });
    const cl = RC.cloth({ side: "blue", dark: 0.02, t, seed: 57, warp: W, ink: 7, rim: [-1, -0.1], shadeTo: [1, 0.4], runs: 7, drips: 0, blots: 12, holes: [], edges: [edge.slice().reverse(), [[860, -140], [1220, -140]], [[1220, -140], [1220, 2050]], [[1220, 2050], [880, 2050]]], folds: [...spokes, ...[[950, 60], [1060, -40], [1130, 30]].map(([x0, dx], i) => ({ p: [[x0, -140], [x0 + dx, 600], [x0 + dx * 0.6, 1300], [x0 + 20, 2040]], w: 36, s: -1, d: 0.7, ta: 0.02, tb: 0.02 }))] });
    const lip = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, q = 1 + 0.16 * AM.hash(i * 3 + 5), r = 0.2 + 0.8 * st.hollow, sy = Math.sin(a), pin = 1 - 0.45 * Math.abs(sy) ** 3; return W([hol[0] + Math.cos(a) * 92 * q * r * pin + 34 * sy * r, hol[1] + Math.sign(sy) * Math.abs(sy) ** 1.15 * 212 * q * (0.45 + 0.55 * r)]); }), sh2 = (a, b, dx) => C(lip.map(([x, y]) => [lerp(hol[0] + dx, x, a), lerp(hol[1] + 12, y, b)])), hole = st.hollow > 0.02 ? `<g opacity="${clamp(st.hollow * 4).toFixed(2)}">${fill(sh2(1.45, 1.16, -4), M.blueS, 0.75) + fill(sh2(1.2, 1.07, 0), M.blueD, 0.8) + fill(sh2(1, 1, 0), mix(M.blueD, INK, 0.55)) + fill(sh2(0.72, 0.84, 16), INK) + line(O(lip.slice(4, 13)), INK, 8) + line(O(lip.slice(5, 12).map(([x, y]) => [x - 10, y - 3])), M.blueL, 10, 0.85) + line(O(lip.slice(6, 10).map(([x, y]) => [x - 13, y - 4])), E.glint, 3.4, 0.6)}</g>` : "";
    const h = st.hand, p = kiyo({ x: 392, y: 965, k: 540, t, expr: st.expr, look: st.look, headYaw: 14, yaw: 8, light: BULB([120, 200]), ...st.k, hands: h > 0 ? { L: { at: [lerp(250, 418, h), lerp(1700, 1150, h)], z: 0.72, pose: "spread", aim: [0.75, -1], touch: true } } : undefined });
    const sh = `<g opacity=".4" style="mix-blend-mode:multiply">${fill(C(edge.map(([x, y]) => [x - 46, y + 20]).concat([[1000, 2050], [1000, -140]]), true, 0.4), INK)}</g>`;
    return pushed(st.cam, R.back + sh + p.back + p.body + p.head + cl.svg + hole + (st.suck < 1 ? breath(p, 560, st.bt, { dir: [0.95, -0.02], every: 3, suck: st.suck > 0 ? { to: hol, u: st.suck } : undefined }) : "") + p.hands + R.front + R.light);
  },
  // 4 11B 12 13: the room
  room(st) {
    const { t } = st, R = RO.room("ROOM", { t, bulb: st.bulb, soft: st.soft, at: st.softAt, flicker: st.flicker }), cl = st.cloak ? RC.cloak(...st.cloak) : { back: "", front: "" };
    const p = st.k ? kiyo({ t, light: BULB(R.at.bulb, st.la ?? 0.3), ...st.k }) : null, S = st.lip ? RC.sinkLip(st.lip) : { back: "", front: "" };
    return pushed(st.cam, R.back + R.partition + (st.cx ? AR.g(cl.back, st.cx) : cl.back) + (st.over ? "" : cl.front) + (st.under ?? "") + S.back + (p ? (st.lip ? p.back + p.body + p.head : p.svg) : "") + S.front + (st.over ? AR.g(cl.front, st.cx ?? 0) : "") + (st.front ?? "") + (p && st.lip ? p.hands : "") + (p && st.bt != null ? breath(p, st.k.k, st.bt, { dir: [-0.8, -0.35], ...st.bo }) : "") + R.front + R.light);
  },
  // 5: along the three buckets
  row(st) {
    const { t, pan } = st, R = RO.room("ROW", { t, pan, feet: true, freeze: st.freeze, bulb: 0.86, tip: st.tip }), sx = R.at.sandals[2][0] + 336; let p = "";
    if (sx < 1500) { const q = kiyo({ x: sx, y: -345, k: 402, t, pose: "stand", yaw: -8, brush: "L", expr: "afraid", light: BULB([330, 60]), shiver: st.shake, idle: 0.4, ...st.k }); p = AR.contact({ x: sx, y: 1560, w: 420, h: 60, a: 0.55 }) + q.svg; }
    const hem = st.hem > 0 ? (() => { const e = (1 - st.hem) * 460, m = (l) => l.map(([x, y]) => [x + e - 70, y]); return `<g opacity=".45" style="mix-blend-mode:multiply">${fill(C(m([[1260, 1430], [1010, 1500], [900, 1640], [930, 1720], [1260, 1800]]), true, 0.4), INK)}</g>` + lying({ t, seed: 141, rim: [-0.5, -1], edges: [m([[1700, 1240], [1230, 1310], [1080, 1380], [1016, 1440]]), crawl(m([[994, 1490], [930, 1506], [876, 1540], [816, 1548]]), 36, t, 1), m([[1000, 1560], [986, 1590], [980, 1610]]), crawl(m([[980, 1642], [920, 1672], [880, 1668], [826, 1700]]), 32, t, 2), m([[1000, 1700], [1040, 1760], [1130, 1830], [1700, 1900]]), m([[1700, 1900], [1700, 1240]])], folds: [[m([[1300, 1400], [1140, 1440], [1000, 1500]]), 34], [m([[1300, 1540], [1130, 1580], [980, 1620]]), 32], [m([[1300, 1690], [1160, 1700], [1010, 1680]]), 30], [m([[1300, 1320], [1200, 1370], [1090, 1420]]), 24]] }); })() : "";
    return pushed(st.cam, R.back + p + hem + R.light);
  },
  // 6 10: her face, the mask beside it
  planks(st) {
    const { t } = st, R = RO.room("PLANKS", { t, bulb: st.bulb, still: true, flicker: st.flicker }), p = kiyo({ x: 540, y: 960, k: 520, t, light: BULB([120, 200], st.la ?? 0.3), ...st.k }), m = st.mask, mk = RC.mask({ shade: 0.6, t, ...m }), bk = mk.at.back, sw = 7 * Math.sin(t * 0.8), [ex0, ey0] = st.root;
    const nk = RC.wrung({ pts: [[ex0, ey0], [lerp(ex0, bk[0], 0.3) + sw, lerp(ey0, bk[1], 0.12) - 20], [lerp(ex0, bk[0], 0.66) + sw, lerp(ey0, bk[1], 0.62) - 26], [bk[0] + m.k * 0.13, bk[1] - m.k * 0.05], bk], w: [0.24, 0.23, 0.2, 0.18, 0.15].map((v) => v * m.k), t, seed: 5 }).svg;
    const W = RC.alive({ t, hold: [[1200, -100]], amp: 8, reach: 900 }), cx = st.cloth, G = (l) => l.map(([a, b]) => [a + cx, b]), hang = RC.sheet({ side: "red", dark: 0.2, t, seed: 151, n: 8, foldW: 40, warp: W, amp: 70, teeth: 4, wetV: 0.62, rim: [-1, 0.1], shadeTo: [1, 0.4], runs: 6, drips: 2, blots: 9, down: [0, 1], guides: [G([[640, -140], [720, 200], [860, 620], [880, 1200], [850, 1840]]), G([[800, -140], [860, 240], [960, 700], [970, 1240], [960, 1960]]), G([[960, -140], [1000, 300], [1060, 800], [1070, 1300], [1070, 2040]]), G([[1500, -140], [1500, 600], [1500, 1300], [1500, 2040]])] });
    const sh = `<g opacity=".4" style="mix-blend-mode:multiply">${fill(C(G([[590, -140], [670, 220], [800, 640], [820, 1220], [790, 1900], [1100, 2050], [1100, -140]]), true, 0.4), INK)}</g>`, he = nk + mk.svg;
    return pushed(st.cam, R.back + sh + hang.svg + (st.behind ? he : "") + p.svg + (st.behind ? "" : he) + (st.bt != null ? breath(p, (st.k?.k ?? 520) * (st.bk ?? 1), st.bt, { dir: [-0.9, -0.2], ...st.bo }) : "") + R.front + R.light);
  },
  // 7: the only door
  door(st) {
    const { t } = st, R = RO.room("DOOR", { t, bulb: 0.88 }), cl = st.cloth ? RC.cloak("handle", { t, x: 745, y: 1010, k: 1, open: st.open, floor: st.floor, warm: st.warm }) : { back: "", front: "" }, p = kiyo({ x: 330, y: 860, k: 330, t, light: BULB([300, 200]), ...st.k });
    return pushed(st.cam, R.back + cl.back + cl.front + AR.contact({ x: p.at.hem[0], y: 1900, w: 420, h: 50, a: 0.5 }) + p.svg + (st.spray ?? "") + (st.bt != null ? breath(p, 330, st.bt, st.bo) : "") + R.front + R.light);
  },
  // 8: her fingers and the cloth
  handle(st) {
    const { t } = st, R = RO.room("HANDLE", { t, bulb: 0.88 }), cl = RC.cloak("handle", { t, x: 640, y: 760, k: 2.1, open: st.open, warm: st.warm, floor: 2100 }), P = cl.at.palm, h = PP.bigHand({ t, k: 420, ...st.hand });
    return pushed(st.cam, R.back + AR.warmth({ x: P[0], y: P[1], r: 900, a: 0.5 * st.warm, c: E.warm }) + cl.svg + AR.warmth({ x: P[0], y: P[1], r: 360, a: 0.4 * st.warm, c: E.warm }) + h.svg + RC.steam({ x: P[0] - 40, y: P[1] - 20, w: 260, h: 520, t: t + 2, a: 0.34, n: 3, seed: 21 }) + R.front + R.light);
  },
  // 9: he is the ceiling
  rim(st) {
    const { t } = st, R = RO.room("RIM", { t, freeze: st.freeze, bulb: 0.9 }), cl = RC.cloak("big", { t, fill: "ceiling", mask: st.mask }), p = kiyo({ x: 330, y: 1075, k: 190, t, light: BULB([250, 330], 0.25), ...st.k });
    return pushed(st.cam, R.back + cl.svg + p.svg + breath(p, 190, st.bt, { dir: [0.75, -0.5] }) + R.front + R.light);
  },
  // 11 A: straight down at her ankles
  ankles(st) {
    const { t } = st, R = RO.room("ANKLES", { t, soft: st.soft, at: [540, 1010], bulb: 0.7 }), f = PP.bigFeet({ x: 540, y: 1250, k: 760, t, sink: st.sink, struggle: st.struggle, shiver: st.shiver }), A = [f.at.ankleL, f.at.ankleR].map(([a, b]) => [a, b + 60]), Y = RC.yellowGloves({ ankles: A, k: 430, u: st.u, t, water: (lerp(1138, 1262, clamp(st.sink * 2)) - A[0][1]) / 430 });
    return pushed(st.cam, R.back + Y.back + f.svg + Y.front + R.front + R.light);
  },
};

// ---------------------------------------------------------------- THE SHOTS: seconds inside the shot -> state
const w = (x, id, n) => x.word(id, n) - x.t0;          // a word's time inside the shot
const S = {
  1(s, t, x) {
    const sl = tk(s, [[0, 0], [2.4, 1]]), e = clamp(0.86 * Math.min(1, s / 0.95) + 0.14 * seg(s, 0.8, 2.3)), pr = seg(s, 0.15, 1.1);
    return ["wall", { t: s + 0.3, slide: s < 0 ? sl : e, clink: x.clink, bt: s + 1.0, cam: { z: 1 + 0.06 * ease(s / x.d * 0.9 + 0.05), at: [505, 845] }, mask: { talk: x.talk("L01", t) * 0.7, y: 845 + 14 * seg(s, 0.2, 1.8), k: 240 + 10 * seg(s, 0.2, 1.8) },
      k: { y: 1130 + 16 * pr, shiver: 0.35 + 0.45 * pr, look: [tk(s, [[0, -0.15], [0.5, -0.15], [0.62, -0.75], [1.05, -0.75], [1.17, 0.8], [1.6, 0.8], [1.75, -0.1]]), tk(s, [[0, -1], [0.5, -1], [0.62, -0.55], [1.6, -0.45], [1.75, -1]])] } }];
  },
  2(s, t, x) {
    const hit = 0.55; return ["bucket", { t: s + 2, in: 1 - 0.55 * (1 - seg(s, -0.3, 0.6)) + 0, run: clamp(s / 0.35) ** 0.8, hang: seg(s, 0.3, 0.42), fall: clamp((s - 0.42) / (hit - 0.42)), age: s < hit ? 0 : clamp((s - hit) / 1.1, 0.02, 1), u: s < hit ? 0 : 0.1 + 0.9 * clamp((s - hit) / 1.25) ** 0.75, cam: { z: 1.02 + 0.08 * ease(s / x.d), at: [560, 1250], dy: -10 } }];
  },
  3(s, t, x) {
    const tk0 = w(x, "L03", "takes"), end = x.voEnd("L03") - x.t0, su = clamp((s - tk0) / 0.55), hd = go(s, end - 0.32, end - 0.06, 0.04), hold = Math.min(s, tk0);
    return ["planks3", { t: s + 5, bt: 0.75 + hold * 0.5, suck: su, belly: seg(s, tk0 - 0.35, tk0 + 0.25) * (1 - 0.55 * seg(s, tk0 + 0.6, tk0 + 1.1)), hollow: seg(s, tk0 - 0.3, tk0 + 0.12) * (1 - 0.75 * seg(s, tk0 + 0.62, tk0 + 1.1)), hand: hd, expr: ex(s, [[0, "afraid"], [tk0 + 0.1, "horror", 0.25]]), look: [tk(s, [[0, 0.75], [tk0, 0.9]]), tk(s, [[0, 0.1], [tk0, 0.35], [end, 0.1]])],
      k: { x: 392 - 18 * seg(s, tk0 + 0.15, tk0 + 0.6), roll: -3 * seg(s, tk0 + 0.15, tk0 + 0.6), shiver: 0.3 + 0.5 * seg(s, tk0, end) }, cam: { z: 1.01 + 0.05 * ease(s / x.d), at: [560, 1100] } }];
  },
  4(s, t, x) {
    const u = clamp(0.02 + 0.98 * (s / x.d) ** 0.92), sl = seg(s, 0.7, 2.3);
    return ["room", { t: s + 7, bulb: 0.92, over: true, cx: 96 * seg(u, 0.45, 0.95), cloak: ["pour", { u, t: s + 7, gloveL: [410, 1596], mask: { x: tk(u, [[0, 902], [0.22, 886], [0.42, 790], [0.6, 690], [0.8, 560], [1, 506]]) } }], bt: s + 0.9, bo: { dir: [0.85, -0.55] },
      k: { x: 258 - 62 * sl, y: 960, k: 190, pose: "wall", yaw: tk(s, [[0, 18], [1, 30]]), headYaw: tk(s, [[0, 34], [1.2, 48], [2.4, 40]]), expr: "wary", look: [0.9, tk(s, [[0, -0.7], [2, 0.1]])], brush: "R", shiver: 0.4 }, cam: { z: 1.02 + 0.04 * ease(s / x.d), at: [560, 900], dy: 26 - 40 * ease(s / x.d) } }];
  },
  5(s, t, x) {
    const near = s < w(x, "L05", 4) - 0.1, p1 = w(x, "L05", 8) - 0.28, p2 = w(x, "L05", "blue.") + 0.2, pan = -0.3 + 0.3 * go(s, -0.4, 1.3, 0.01) + 0.02 * clamp((s - 1.2) / 1.6) + 0.98 * go(s, p1, p1 + 0.7, 0.015) + 1.28 * go(s, p2, p2 + 0.6, 0.012), sB = s - p1, sC = s - p2;
    return ["row", { t: s + 3, pan: near ? 0.02 - 0.03 * s : pan, tip: 5 + 57 * go(s, 0.78, 0.98, 0.14), freeze: 0.35 + 0.65 * clamp((sB - 0.1) / 0.8), hem: sC < 0.2 ? 0 : seg(sC, 0.25, 1.1), shake: 1, cam: near ? { z: 2.05 + 0.1 * ease(s / 1.6), at: [545, 1700], dy: -300 } : { z: 1.02 + 0.05 * ease(s / x.d), at: [560, 1350] } }];   // first only the empty sandals, one falls over; the cut shows whose bucket it is
  },
  6(s, t, x) {
    const near = seg(s, 0.45, 2.45), mx = lerp(1300, 800, near);
    return ["planks", { t: s + 11, bulb: lerp(0.8, 0.5, seg(s, 0.3, 1.2)), cloth: lerp(420, 60, seg(s, 0.7, 2.6)), root: [lerp(1500, 1190, near), lerp(420, 360, near)], mask: { x: mx, y: 905 + 20 * near, k: 430, yaw: -34, pitch: 6, roll: -7 }, bt: s + 0.55, bo: { a: 0.75, dir: [-0.85, 0.12] },
      k: { x: 418, y: 980, k: 480, expr: "pressed", look: [tk(s, [[0, 0], [1.75, 0], [1.95, 0.95]]), 0.02], shiver: 0.25 + 0.4 * near, blink: s > 1.2 ? 0 : undefined }, cam: { z: 1.01 + 0.04 * ease(s / x.d), at: [600, 960] } }];
  },
  7(s, t, x) {   // in, the near hand slaps the handle, she slides in before it; the cloth is there: both hands fly up, she backs off, the arms come down and close in front of her
    const ck = w(x, "L07", "cloak"), X = s < 0.58 ? lerp(-90, 500, s / 0.58) : s < 0.92 ? 700 - 200 * (1 - (s - 0.58) / 0.34) ** 2 : lerp(700, 285, go(s, ck - 0.16, ck + 0.42, 0.05)), back = seg(s, ck - 0.12, ck + 0.3), bal = seg(s, 0.76, 1.06), run = s < 0.8, Y = 860 + 26 * bal, dn = ck + 0.32, wob = 12 * bal * (1 - seg(s, dn, dn + 0.5));
    const R = { at: tk(s, [[0.84, [225, 150]], [1.04, [322, 10]], [dn, [322, 10]], [dn + 0.62, [285, 585]]]), z: tk(s, [[0.84, 0], [1.04, 0.1], [dn, 0.1], [dn + 0.3, 0.3], [dn + 0.62, 0.28]]), aim: tk(s, [[0.84, [0.9, -0.75]], [1.04, [0.8, -1]], [dn, [0.8, -1]], [dn + 0.62, [0.85, 0.5]]]), pole: [0.35, 0.75, 0.6], over: true };
    const L = { at: tk(s, [[0.82, [-200, 520]], [1.06, [-345, 190]], [dn, [-345, 190]], [dn + 0.68, [40, 500]]]), z: tk(s, [[dn, 0.1], [dn + 0.68, -0.8]]), aim: tk(s, [[dn, [-1, -0.7]], [dn + 0.68, [0.8, -0.5]]]), pole: tk(s, [[dn, [-0.6, 0.75, 0.2]], [dn + 0.68, [-0.22, 1, 0.1]]]), over: false };
    const put = (H, sg, a, b) => ({ ...H, at: [X + H.at[0], Y + H.at[1] + wob * Math.sin(s * 11 + sg)], run: 1 - seg(s, a, b), ...(s < a + 0.05 || s > dn + 0.3 ? { pose: "fist" } : { pose: "spread", to: "relax", u: seg(s, dn, dn + 0.4) }) });
    return ["door", { t: s + 17, cloth: s >= 0.93, open: go(s, ck + 0.4, ck + 0.95, 0.05), floor: lerp(1240, 1655, go(s, 0.93, ck + 0.22, 0.03)), warm: 0.4 * seg(s, ck + 0.5, ck + 1.4), bt: s < 1.35 ? null : s - 1.3, bo: { dir: [0.8, -0.4] },
      k: { x: X, y: Y, k: 330, pose: run ? "run" : "stand", step: 0.2 + Math.min(s, 0.78) * 1.75, yaw: 142 - 8 * back, headYaw: tk(s, [[0, 118], [0.9, 108], [1.5, 100]]), expr: "horror", seam: true, bow: run ? 0 : 14 * (1 - seg(s, 0.8, 1.02)), lean: -9 * bal + 6 * (1 - seg(s, 0.72, 0.95)), roll: -5 * bal, shiver: 0.4 * back, wind: -0.8 * (1 - seg(s, 0.72, 0.95)),
        hands: s > 0.4 ? { L: put(L, 0, 0.6, 0.82), R: put(R, 2, 0.4, 0.56) } : undefined }, cam: { z: 1 + 0.07 * ease((s - 0.9) / 2), at: [745, 1100] } }];
  },
  8(s, t, x) {
    const end = x.voEnd("L08") - x.t0, pb = end - 0.5, wa = seg(s, 0.5, 2.6), nr = tk(s, [[0, 0], [1.1, 0.34], [2.2, 0.72], [pb, 1]]), bk = seg(s, pb - 0.04, pb + 0.4), fs = seg(s, pb - 0.1, pb + 0.12);   // the hand shuts first, then it is drawn back
    return ["handle", { t: s + 21, open: 0.56 + 0.12 * wa + 0.12 * seg(s, 1.4, pb) - 0.17 * seg(s, pb + 0.1, pb + 0.95) + 0.012 * Math.sin(s * 2.2), warm: 0.25 + 0.75 * wa - 0.3 * bk, hand: { k: 520, x: lerp(lerp(118, 206, nr), -460, bk), y: lerp(lerp(1610, 1500, nr), 1800, bk), ang: -50, pose: "reach", to: "fist", u: fs, shiver: 0.9 * (1 - seg(s, 0.9, 2.2)) + 0.6 * bk, warm: wa * (1 - 0.4 * bk) }, cam: { z: 1.02 + 0.08 * ease(s / x.d), at: [400, 1100], dx: 90 } }];
  },
  9(s, t, x) {
    const rd = w(x, "L09", 0), tp = go(s, rd - 0.02, rd + 0.45, 0.08);
    return ["rim", { t: s + 25, freeze: clamp(s / 1.5), bt: s + 0.8, mask: { x: 610, y: lerp(690, 730, seg(s, 0, 2)), k: 340 + 20 * seg(s, 0, 2), roll: lerp(-9, 7, tp), pitch: 26, talk: x.talk("L09", t) * 0.6 }, k: { pose: "stand", yaw: 158, headYaw: 128, pitch: -22, expr: "wary", look: [0.6, -1], shiver: 0.7, x: 330 - 8 * tp }, cam: { z: 1.03, at: [560, 1000], dy: -28 + 60 * ease(s / x.d) } }];
  },
  10(s, t, x) {
    const v0 = x.at("L10") - x.t0, v1 = x.voEnd("L10") - x.t0, T = Math.min(s, v1 + 0.5), tip = go(T, v1 + 0.13, v1 + 0.45, 0.05);
    return ["planks", { t: T + 27, bulb: 0.88, cloth: 40, root: [1130, 60], behind: true, mask: { x: 812, y: 588, k: 300, yaw: -20, pitch: 16, roll: -4 + 18 * tip, shade: 0.5 }, bt: T < v0 ? null : T - v0 + 0.02, bk: 1.35, bo: { every: 3, dir: [1, 0.02] },
      k: { x: 470, y: 1000, k: 520, expr: ex(s, [[0, "afraid"], [0.02, "brave", 0.16], [v0 - 0.04, "shout", 0.09], [v1 - 0.02, "brave", 0.14], [v1 + 0.5, "smirk", 0.28]]), talk: 1.0 * x.talk("L10", t), look: [tk(s, [[0, 0.5], [v1 + 0.45, 0.35], [v1 + 0.75, 0.6]]), -0.75], pitch: -6 - 3 * seg(s, v0 - 0.1, v0 + 0.08), headYaw: 14, yaw: 6, idle: 0, blink: s > v1 ? 0 : undefined }, cam: { z: 1.0 + 0.04 * ease(s / (v1 + 0.2)), at: [560, 900] } }];
  },
  11(s, t, x) {
    if (x.framing !== "B") return ["ankles", { t: s + 30, u: clamp((s - 0.04) / 0.9), soft: 0.35 + 0.65 * seg(s, 0, 0.8), sink: 0.5 * ease((s - 0.95) / 0.62), struggle: seg(s, 0.8, 1.0), shiver: 0.8 * (1 - seg(s, 0.8, 1)), cam: { z: 1 + 0.07 * ease(s / 1.5), at: [540, 1050] } }];
    const b = t - x.f0, dn = tk(b, [[0, 0], [0.5, 0.35], [0.9, 0.5], [1.4, 0.86], [2.1, 1]]), pull = Math.max(0, Math.sin(b * 6)) * 10;
    return ["room", { t: b + 31, bulb: 0.8, la: 0.3, soft: 1, softAt: [540, 1500], cloak: ["big", { t: b + 31, arms: "hang", y: -215, lean: 0.15, mask: { x: 812, y: 560 + 12 * seg(b, 0, 2), k: 300, yaw: -24, pitch: 20, roll: -8 } }], lip: { x: 540, y: 1470, w: 300, t: b },
      front: RC.yellowHold({ x: 540, y: 1470, k: 300, t: b }).front, bt: b + 0.7, bo: { dir: [-0.8, 0.1] }, k: { x: 520 + 5 * Math.sin(b * 5), y: 850 + 120 * dn - pull, k: 300, expr: ex(b, [[0, "horror"]]), blink: 0, look: [-0.2, 0.75], roll: 3 * Math.sin(b * 4.4), shiver: 0.5, cut: 1470, cutHands: 1660, hands: { L: { at: [246 + 5 * Math.sin(b * 5), 1500], z: 0.7, cling: true, pose: "fist", aim: [-0.12, 1, 0.3], pole: [-1, 0.25, 0.1] }, R: { at: [812 + 5 * Math.sin(b * 5 + 1), 1500], z: 0.7, cling: true, pose: "fist", aim: [0.12, 1, 0.3], pole: [1, 0.25, 0.1] } } }, cam: { z: 1.0 + 0.05 * ease(b / 2.1), at: [540, 1000] } }];
  },
  12(s, t, x) {
    const v0 = x.at("L12") - x.t0, sh = Math.exp(-s * 1.2), j = 8 * sh + 4, scr = (p) => { const c = (s * 1.35 + p) % 1; return c < 0.62 ? 60 * ease(c / 0.62) : 60 * (1 - ease((c - 0.62) / 0.38)); }, tl = x.talk("L12", t), a = scr(0), b = scr(0.5);
    return ["room", { t: s + 33, bulb: 0.8, la: 0.3, soft: 1, softAt: [540, 1420], cloak: ["big", { t: s + 33, arms: "hang", y: -215 - 75 * seg(s, 0.2, 2.2), lean: 0.25 + 0.75 * seg(s, 0.2, 2.2), mask: { x: 838 - 18 * seg(s, 0, 2.2), y: 560 + 44 * seg(s, 0, 2.2), k: 300 + 34 * seg(s, 0, 2.2), yaw: -26, pitch: 20, roll: -8 } }], lip: { x: 540, y: 1400, w: 390, t: s },
      front: RC.yellowHold({ x: 540, y: 1400, k: 380, t: s }).front, bt: Math.max(0, s - v0), bo: { every: 1.4, dir: [-0.9, -0.1] }, k: { x: 520 + 8 * Math.sin(s * 4.6), y: 905 + 40 * clamp(s / 2.3), k: 380, expr: "shout", talk: tl, pitch: -10 * seg(s, 0, 0.3) + 4 * seg(s, 1.5, 2.2), roll: 5 * Math.sin(s * 5), blink: 0, look: [0.1, -0.1], cut: 1400, cutHands: 1640, wetFace: 0,
        hands: { L: { at: [192 + a * 0.4, 1450 - a * 0.4], z: 0.9, cling: true, pose: "fist", aim: [-0.12, 1, 0.3], pole: [-1, -0.22, 0.4] }, R: { at: [868 - b * 0.4, 1450 - b * 0.4], z: 0.9, cling: true, pose: "fist", aim: [0.12, 1, 0.3], pole: [1, -0.22, 0.4] } } }, cam: { z: 1.03 + 0.04 * ease(s / x.d), at: [540, 1000], dx: j * Math.sin(s * 41), dy: j * Math.sin(s * 53 + 1) } }];
  },
  13(s, t, x) {
    const cut = x.voEnd("L13") - x.t0;
    if (s < cut - 1e-6) { const op = seg(s, 0.3, 0.62), dn = ease((s - 0.72) / 0.45), y = 1400, k = 470, L = k * 0.66; let g = ""; for (const sg of [-1, 1]) { const gx = RC.glove({ x: 540 + sg * (0.56 + 0.14 * op) * k, y: y + k * 0.1 + dn * L * 1.15, ang: -90 - sg * lerp(12, -14, op), k: L, pose: ["grab", "open", op], yellow: true, slack: 0.7, flip: sg < 0, t: 0.5, seed: 5 + sg, ink: 7 }), id = AM.uid("c"), wx = 540 + sg * (0.56 + 0.14 * op) * k; g += `<clipPath id="${id}"><path d="M-300 -300H1400V${y + 24}H-300Z"/></clipPath><g clip-path="url(#${id})">${gx.svg}</g>` + line(O([[wx - 74, y + 22], [wx, y + 34], [wx + 74, y + 22]]), M.wetL, 6, 0.85); }
      return ["room", { t: 36, bulb: 0.8, la: 0.3, soft: 1 - 0.4 * dn, softAt: [540, 1440], cloak: ["big", { t: 35.4, arms: "hang", y: -290, lean: 1, mask: { x: 840, y: 560, k: 320, yaw: -26, pitch: 20, roll: -8 } }], lip: { x: 540, y, w: 460, t: 0.6 + 0.3 * s }, front: g, k: { x: 520, y: 880, k, expr: ex(s, [[0, "horror"], [0.42, "puzzled", 0.3]]), look: [tk(s, [[0, 0], [0.12, 0], [0.3, -0.5], [0.75, -0.5], [0.9, 0.5]]), 0.9], pitch: 14 * seg(s, 0.1, 0.4), idle: 0.4, cut: y }, cam: { z: 1.02, at: [540, 1300] } }]; }
    const b = s - cut; return ["room", { t: 36 + 0.4 * b, bulb: 0.9, la: 0.32, soft: 0, under: floorRed({ t: b, u: seg(b, -0.6, 1.3) }), bt: b + 0.7, bo: { a: 0.8, dir: [-0.8, -0.3] }, k: { x: 470, y: 1040, k: 230, pose: "seat", yaw: 32, expr: "puzzled", pitch: 18, look: [0.4, 0.85] }, cam: { z: 1.03 + 0.02 * ease(b / 1.3), at: [540, 1250] } }];
  },
};
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export function stateOf(shot, t, x) { return S[shot](x.s, t, x); }
export function draw(shot, t, x) { PP.resetIds(); const [f, st] = stateOf(shot, t, x); return F[f](st); }
