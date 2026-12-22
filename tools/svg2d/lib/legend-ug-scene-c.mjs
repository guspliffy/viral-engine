// The Unquiet Grave: THE COTTAGE, THE BED AND THE LAST NIGHT, shots 20-28. SC (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./legend-ug-scene-c.mjs";      the board does UG.resetIds() + UG.mood() first
//   SC.draw(shot, t, x) -> svg body (set, people, light; the board adds grade, vignette, grain, captions).   HAS = the shots that stand.   x = the board's kit (kitAt).
//   One function per framing takes a plain STATE object: supper(st) 20 · bedtop(st) 21, 25, 28 · bedside(st) 22, 23, 24A · lips(st) 24B · bend(st) 24C · nellface(st) 26 · hands(st) 27.
//   STATE_OF[shot](x) -> that state, typed from SHOT-SPEC.md: every time is x.s or a word of the line, never a board time.
// Pure functions of t. No random, no clock.
// ===================================================================
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import * as UH from "./legend-ug-home.mjs";
import * as PR from "./legend-ug-props.mjs";
import * as RC from "./folklore/cast/rose-clay.mjs";
import * as CU from "./folklore/cast/ug-closeups.mjs";
import { roseHead } from "./folklore/cast/rose-head.mjs";
import { clod } from "./folklore/cast/rose-hair.mjs";
import { roseBody } from "./folklore/cast/rose-body.mjs";
import { tomHead, nellHead, blinkAt } from "./folklore/cast/ug-heads.mjs";
import { tomBody, nellBody } from "./folklore/cast/ug-bodies.mjs";
const { M, E, clamp, lerp, hash, mix } = UG, V = UP.VIEWS, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lin = (t, a, b) => clamp((t - a) / (b - a)), seg = (t, a, b) => ease(lin(t, a, b));
const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };   // one small overshoot, settles
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);

// ---------- one light pass over a person: violet shadow side away from the light (dir 1 = the light is on screen right), one 4 px rim inside the ink. Crisp, no veil.
function lit(svg, o = {}) {
  if (!svg) return ""; const id = UG.uid("l"), dir = o.dir ?? 1, sh = (o.sh ?? 20) * dir, b = o.box ?? [-100, 380, 1280, 1640];
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.3)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.35)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="#1c1240" flood-opacity="${o.amt ?? 0.42}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 5}" result="e"/><feOffset in="e" dx="${-4 * dir}" dy="1.4" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${UP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };

// ---------- one whole person -> { under (all but hands), handsUnder, hands, head (its at), body (its at), holes }
const LOGS = ["__ARMLOG", "__HANDLOG"], mark = () => LOGS.map((k) => globalThis[k]?.length), back2 = (m) => LOGS.forEach((k, i) => { if (globalThis[k]) globalThis[k].length = m[i] ?? 0; });
const pack = (h, b) => ({ under: h.back + b.back + b.front + h.front, handsUnder: b.handsUnder ?? "", hands: b.hands, head: h.at, body: b.at, holes: b.holes });
const living = (bodyFn, headFn) => (pose, a, st = {}, hd = {}) => {
  const m = mark(); let b = bodyFn(pose, { seed: 3, ...a, ...st }); const { dy = 0, dr = 0, dp = 0, ...o } = hd, at = b.at.headAt;
  const h = headFn({ seed: 3, t: st.t, ...at, ...o, yaw: (o.yaw ?? at.yaw) + dy, roll: (o.roll ?? at.roll ?? 0) + dr, pitch: (o.pitch ?? at.pitch ?? 0) + dp });
  if (st.onMouth) { back2(m); b = bodyFn(pose, { seed: 3, ...a, ...st, near: { ...(st.near ?? {}), target: h.at.mouth } }); }   // the own hand lies on the own mouth
  return pack(h, b);
};
const tom = living(tomBody, tomHead), nell = living(nellBody, nellHead);
const rose = (pose, a, st = {}, hd = {}) => { const b = roseBody(pose, { stage: 3, ...a, ...st }), at = b.at.headAt, { dy = 0, dr = 0, dp = 0, ...o } = hd; return pack(roseHead({ stage: 3, t: st.t, ...at, ...o, yaw: (o.yaw ?? at.yaw) + dy, roll: (o.roll ?? at.roll ?? 0) + dr, pitch: (o.pitch ?? at.pitch ?? 0) + dp }), b); };
const all = (p) => p.under + p.handsUnder + p.hands, prop = (p) => p.glow + p.svg;

// =====================================================================================================================================
// 20 SUPPER: one still camera, three nights
// =====================================================================================================================================
export function supper(st) {
  const { t, night } = st, a = V.SUPPER.at, spot = night === 1 ? a.gateR : a.gardenR;
  const out = night === 3 ? "" : all(rose("garden", spot, { t, sway: st.sway }, { expr: "monster", ...st.r }));
  const H = UH.home("SUPPER", t, { night, out, bread: 0, lamp: st.lamp ?? 1 }), T = tom("supper", a.t, { t, ...st.tb }, st.th), N = nell("supper", a.n, { t, ...st.nb }, st.nh);
  const g = T.body.far.grip, nf = N.body.near.grip, tf = T.body.near.grip, sp = (p, ang) => PR.spoon({ x: p[0], y: p[1], w: 104, ang }).svg;
  return shell(st, H.back + feet() + T.under + N.under + H.front + T.handsUnder + N.handsUnder + PR.bread({ x: g[0], y: g[1], w: 90, slice: true }).svg + (st.tSpoon ? sp(tf, st.tSpoon) : "") + (st.nSpoon ? sp(nf, st.nSpoon) : "") + T.hands + N.hands + H.over);
}
// under the table: his trousers and boots, her two boots (they stand on the boards)
function feet() {
  const P = (p, c, w = 6) => `<path d="${UG.smoothPath ? "" : ""}${p}" fill="${c}" stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const boot = (x, y, s, c, cd) => `<ellipse cx="${x + 14 * s}" cy="${y + 4}" rx="70" ry="12" fill="${E.ink}" opacity=".45"/>` + P(`M${x - 34 * s} ${y - 96}Q${x - 38 * s} ${y - 40} ${x - 42 * s} ${y}L${x + 74 * s} ${y}Q${x + 84 * s} ${y - 34} ${x + 48 * s} ${y - 46}Q${x + 30 * s} ${y - 54} ${x + 30 * s} ${y - 96}Z`, c) + `<path d="M${x - 40 * s} ${y - 12}L${x + 76 * s} ${y - 12}" stroke="${cd}" stroke-width="7"/><path d="M${x - 30 * s} ${y - 70}L${x + 28 * s} ${y - 66}" stroke="${cd}" stroke-width="5"/>`;
  return boot(296, 1772, 1, M.boot, M.vestD) + P(`M190 1450L330 1450Q344 1600 338 1700L254 1700Q250 1600 190 1560Z`, M.trou) + P(`M296 1500Q306 1600 298 1690`, "none", 4)
    + boot(214, 1798, 1, M.boot, M.vestD) + P(`M96 1450L262 1450Q268 1610 258 1726L168 1726Q160 1600 96 1560Z`, M.trouD ?? M.trou)
    + boot(842, 1806, -1, M.bootN, M.bootND) + boot(934, 1812, -1, M.bootN, M.bootND);
}
function s20(t, x) {
  const s = x.s, w = (i) => (x.word("L20", i) ?? x.t0) - x.t0, f = x.framing, q = t - (x.f0 ?? x.t0);
  const night = f === "A" ? 1 : f === "B" ? 2 : 3, fl = 1 - 0.32 * Math.max(0, Math.sin(Math.PI * lin(s, w(7) + 0.32, w(7) + 0.52)));
  const base = { t, night, lamp: fl };
  if (night === 1) return supper({ ...base, tSpoon: -30, nSpoon: 210, tb: { spoon: seg(q, 0.12, 0.62), bread: 0 }, th: { expr: "calm", look: [0.25, 0.7 - 0.5 * seg(q, 0.1, 0.5)], pitch: 5 - 3 * seg(q, 0.1, 0.6), blink: blinkAt(t, 2) }, nb: { spoon: 0.25 + 0.55 * seg(q, 0.35, 0.85), bread: 0 }, nh: { expr: "calm", look: [tk(q, [[0, -0.1], [0.3, -0.75]]), 0.2], blink: blinkAt(t, 5) }, r: { dr: 0 }, sway: 0.03 });
  if (night === 2) { const br = 0.2 + 0.8 * seg(q, 0.02, 0.45); return supper({ ...base, nSpoon: 210, tb: { spoon: 0, bread: br }, th: { expr: "happy", look: [0.6, 0], dr: 3 * seg(q, 0.05, 0.4), blink: 0 }, nb: { spoon: 0.1, bread: seg(q, 0.2, 0.6) }, nh: { expr: { from: "calm", to: "eatLaugh", u: seg(q, 0.2, 0.5) }, look: [-0.6, 0], dr: -4 * seg(q, 0.2, 0.5) }, r: { dr: -10 * go(q, 0.42, 0.55) } }); }   // her head drops to the other side, once
  const lg = 0.75 + 0.25 * Math.sin(q * 5.2), nod = Math.sin(q * 10.4) * (0.35 + 0.65 * (1 - seg(q, 1.4, 2.4)));
  return supper({ ...base, tb: { spoon: 0, bread: 1 - 0.6 * seg(q, 0.9, 1.4), laugh: lg }, th: { expr: ex(q, [[0, "laugh"], [1.75, "happy"]], 0.3), look: [0.6, 0.1], dr: -4 + 2.2 * nod, talk: 0.25 * Math.max(0, nod), blink: 0 }, nb: { spoon: 0.15, bread: 0.5 - 0.35 * seg(q, 0.7, 1.2), laugh: lg }, nh: { expr: "eatLaugh", look: [-0.6, 0], dr: 3 - 2.6 * Math.sin(q * 10.4 + 1.2) * (1 - 0.6 * seg(q, 1.4, 2.4)) } });
}

// =====================================================================================================================================
// 21, 25, 28 BEDTOP: the bed from above, the same camera three times
// =====================================================================================================================================
const BT = V.BEDTOP.at, NH = [BT.nHand.x, BT.nHand.y];
export function bedtop(st) {
  const { t } = st, two = st.two !== false, lan = st.lantern ?? 1; if (st.dark) UH.dimPeople(st.dark);
  const H = UH.home("BEDTOP", t, two ? { people: "two", lantern: lan } : { people: "tom", sinkR: st.sinkR, steps: st.steps, strand: st.strand, candle: st.candle ?? 1 });
  const T = tom("bedTop", BT.t, { t, clay: st.clay ?? 0, breath: st.clay ? 0 : 1.2, u: st.slide ?? 0, ...st.tb }, { clay: st.clay ?? 0, ...st.th });
  if (!two) return shell(st, H.back + T.under + H.mid + T.handsUnder + T.hands + H.over);
  const R = rose("bedTop", BT.r, { t, handHole: 1, ...st.rb }, { hair: { mode: "pillow", sway: 0 }, ...st.rh }), N = nell("kneelTop", BT.n, { t, near: { target: st.nh ?? NH }, ...st.nb }, st.nhd);
  if (st.holeT) { const p = T.body.near.palm, w = T.body.near.wrist; T.hands += RC.hole(lerp(w[0], p[0], 0.75), lerp(w[1], p[1], 0.75), 8.5, { k: BT.t.k, u: 1, squash: 0.85, seed: 4 }); }   // what 27 did to him
  const L = PR.lantern({ x: BT.lantern.x, y: BT.lantern.y, w: BT.lantern.w, t, lit: lan, smoke: st.smoke });
  return shell(st, H.back + T.under + R.under + H.mid + R.handsUnder + R.hands + (st.over ? "" : T.handsUnder + T.hands) + L.glow + lit(all(N), { dir: 1, sh: 10, rim: 0.75 * lan, amt: 0.3, box: [380, 640, 800, 900] }) + (st.over ? T.handsUnder + T.hands : "") + L.svg + H.over + (st.dark ? night3(T.head, R.head, N.head, st.dark) : ""));
}
// the lantern is out: everything sinks into the dark, only three eyes stay (his two, her one)
function night3(a, b, n, u) {
  const hole = ([x, y], r) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r * 0.78)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r * 0.78)} 0 1 0 ${r1(-2 * r)} 0Z`;
  // moonlight stays on the three faces: the dark is thinner there (a soft-edged gap in it, no light laid on top)
  const id = UG.uid("n"), gap = ([x, y], rx, ry, v) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" fill="url(#${id}g)" opacity="${v}"/>`, m2 = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return `<radialGradient id="${id}g"><stop offset=".45" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-90" y="-90" width="1260" height="2100"><rect x="-90" y="-90" width="1260" height="2100" fill="#fff"/>${gap(m2(a.eyeL, a.eyeR), 190, 230, 0.95)}${gap(m2(b.eyeL, b.eyeR), 190, 240, 0.95)}${n ? gap(m2(n.eyeL, n.eyeR), 150, 170, 0.8) : ""}</mask>` +
    `<path mask="url(#${id})" fill-rule="evenodd" fill="#9aa2de" opacity="${r1(u * 100) / 100}" style="mix-blend-mode:multiply" d="M-90-90H1170V2010H-90Z${hole(a.eyeL, 19)}${hole(a.eyeR, 19)}${hole(b.eyeR, 24)}"/>` + (n ? `<path fill="#7f88c8" opacity="${r1(u * 100) / 100}" style="mix-blend-mode:multiply" d="${hole(n.eyeL, 15)}${hole(n.eyeR, 15)}"/>` : "");
}
function s21(t, x) {
  const s = x.s, w = (n) => x.word("L21", n) - x.t0, dn = w("down."), F0 = 0.1, FS = 0.34, o = F0 + 4 * FS + 0.12;   // five wet prints (0.10 0.44 0.78 1.12 1.46), then at once the mattress
  const sink = tk(s, [[o, 0], [o + 0.24, 0.24], [o + 0.4, 0.4], [dn + 0.16, 1]]);   // the pillow first, then head to foot
  return bedtop({ t, two: false, sinkR: clamp(sink), steps: clamp((s - F0) / FS, 0, 5), strand: lin(s, x.d - 0.72, x.d - 0.1), candle: 1 - 0.35 * Math.max(0, Math.sin(Math.PI * lin(s, o - 0.02, o + 0.32))), z: 1.02 + 0.1 * ease(x.u), at: [600, 900],
    tb: { near: { target: [BT.hands.x - 70, BT.hands.y - 20] } }, th: { expr: { name: "sleep", bi: 0.014 * seg(s, o + 0.4, dn) }, dr: 2.5 * seg(s, o + 0.3, dn + 0.3), dy: 3 * seg(s, o + 0.3, dn + 0.3) } });   // the mattress tips him toward her, asleep
}
function s25(t, x) {
  const s = x.s, look = tk(s, [[0, [-0.9, -0.1]], [0.75, [-0.9, -0.1]], [0.95, [-0.35, -0.15]], [1.6, [-0.35, -0.15]], [1.8, [-0.95, -0.05]]]);
  const hx = tk(s, [[0, 0], [0.18, 0], [0.55, 1]]), fl = 26 * Math.sin(Math.PI * lin(s, 0.58, 0.95));   // she lays her hand on theirs, starts at the cold, lays it down again
  return bedtop({ t, clay: 0.85, z: 1.0 + 0.07 * ease(x.u), at: [470, 820], th: { expr: "sleep" }, rh: { expr: "calm", shut: 1 }, nh: [lerp(NH[0] - 20, 446, hx) + fl, lerp(NH[1] - 60, 1168, hx) - fl * 0.7],
    nb: { breath: 1.6 }, nhd: { expr: "dread", look, dr: tk(s, [[0.7, 0], [1.1, -3], [1.7, -3], [2.1, 2]]), blink: 0 } });
}
function s28(t, x) {
  const s = x.s, W = (id, n) => x.word(id, n) - x.t0, nl = W("L28", "Nell."), we = W("L29", "We"), out = x.voEnd("L29") - x.t0 + 0.25;
  const open = lin(s, 0.15, 0.22), turn = go(s, nl - 0.04, nl + 0.5, 0.03), slide = lin(s, we - 0.05, we + 0.72), lan = s < out ? 1 : Math.max(0, 1 - lin(s, out, out + 0.1)), us = seg(s, x.d - 0.6, x.d - 0.6 + 5 / 30);   // the last 0.6 s: 5 f, then 13 f dead still. The last half second, in the dark: both heads snap round and all three eyes are on us
  const lk = (a, b) => [lerp(lerp(a, 1, seg(s, nl - 0.12, nl)), 0, us), lerp(lerp(b, 0.35, seg(s, nl - 0.12, nl)), 0.05, us)];
  return bedtop({ t, clay: 1, lantern: lan, dark: 1 - lan, smoke: s >= out ? 1 : 0, over: true, holeT: true, z: 1.07 + 0.1 * seg(s, 0.3, out), at: [470, 820], slide,
    th: { expr: open <= 0 ? "sleep" : open >= 1 ? { name: "clayLook", iris: lerp(0.96, 0.62, 1 - lan), open: lerp(0.94, 1.12, 1 - lan) } : { from: "sleep", to: "clayLook", u: open }, look: lk(-0.05, 0), dy: lerp(32 * turn, -14, us), dr: lerp(5 * turn, 0, us), talk: x.talk("L29", t), blink: 0 },
    rh: { expr: "calm", shut: 1 - open, look: lk(-0.05, 0), dy: lerp(30 * turn, -16, us), dr: lerp(5 * turn, 0, us), talk: x.talk("L28", t) }, nh: NH, nb: { breath: 0 }, nhd: { expr: "frozen", look: [-0.95, lerp(0, 0.7, seg(s, we + 0.3, we + 0.6)) * (1 - lin(s, out - 0.1, out))], dr: -3 * go(s, 0.18, 0.4), blink: 0 } });
}

// =====================================================================================================================================
// 22, 23, 24A BEDSIDE: key-I6
// =====================================================================================================================================
const BS = V.BEDSIDE.at;
export function bedside(st) {
  const { t } = st, H = UH.home("BEDSIDE", t, { candle: st.candle ?? 1, wind: 1 });
  const T = tom("bedSit", { ...BS.t, y: BS.t.y + (st.rise ?? 0) }, { t, clap: 1, onMouth: st.own ?? 1, ...st.tb }, { expr: "hush", ...st.th });
  const R = rose(st.pose ?? "bedTurn", {}, { t, rim: null, handHole: 1, ...st.rb, ...(st.pose === "bedReach" && !st.rb?.far ? { far: { mouth: T.head.mouth } } : {}) }, st.rh);
  if (st.own === 0 && R.body.handR?.hole) R.hands += RC.hole(R.body.handR.hole[0], R.body.handR.hole[1], 14, { k: 365, u: 1, squash: 0.85, seed: 4 });   // the hole of shot 3, as in 24B
  const C = PR.candle({ x: BS.candle.x, y: BS.candle.y, h: H.at.candleFoot.y - BS.candle.y, t, lit: st.candle ?? 1, lean: st.lean ?? 0 });
  const box = [-100, 420, 1280, 1160], rs = lit(R.under, { dir: 1, sh: 16, col: E.moonRim, rim: 0.7, amt: 0.3, box });
  return shell(st, H.back + earthOn() + rs + lit(T.under, { dir: 1, sh: 18, col: E.moonRim, rim: 0.75, amt: 0.3, box }) + (st.spots ? st.spots(T, R) : "") + (st.armUp > 0.5 ? `<g transform="translate(0 ${r1(st.armUp)})">` : "<g>") + lit(R.handsUnder + R.hands, { dir: 1, sh: 10, col: E.moonRim, rim: 0.5, amt: 0.3, box }) + "</g>" + H.mid + T.handsUnder + T.hands + H.front + prop(C) + H.over);
}
// what she brought with her: crumbs of wet earth on the pillow
const earthOn = () => [[905, 960, 15], [948, 1010, 22], [986, 1090, 13], [924, 1120, 18], [1010, 985, 10], [965, 1180, 24], [1012, 1210, 14]].map(([x, y, r], i) => clod([x, y], r, i + 2, 360)).join("");
function s22(t, x) {
  const s = x.s, p = x.word("L22", "You") - x.t0, heard = lin(s, p - 0.2, p - 0.12);   // between his two sentences her head jerks round a little: she has heard him
  return bedside({ t, pose: "bedBack", rise: 130 * (1 - go(s, -0.06, 0.3)), own: 1, z: 1.0 + 0.05 * ease(x.u), at: [470, 860],
    tb: { clap: lin(s, 0.22, 0.42), breath: 2.4, lean: tk(s, [[0, 3], [0.35, -2], [p, -2], [p + 0.4, 1.5]]) },
    th: { expr: ex(s, [[0, "fright"], [0.5, "hush"]], 0.25), look: [0.85, tk(s, [[p, 0], [p + 0.3, 0.12]])], dp: tk(s, [[0, 6], [0.3, 0]]), dr: tk(s, [[0.1, -4], [0.45, 0], [p, 0], [p + 0.4, 4]]), talk: 0.7 * x.talk("L22", t), blink: s > 1 ? blinkAt(t, 2) : 0, past: undefined },
    rb: { lit: 1 }, rh: { hair: { over: "L" }, dy: -24 * heard, dr: 9 * heard } });
}
const spotsOn = (a, kind) => (T, R) => { const h = T.head, k = BS.t.k, c = [[h.cheekR, [-0.02, -0.03], 0.055], [h.crown, [0.2, 0.36], 0.036], [h.chin, [-0.1, 0.52], 0.07], [h.chin, [0.1, 0.92], 0.05], [h.chin, [-0.3, 0.98], 0.058]];
  return c.map(([p, d, r], i) => `<circle cx="${r1(p[0] + d[0] * k)}" cy="${r1(p[1] + d[1] * k)}" r="${r1(r * k * (0.5 + 0.5 * clamp(a * 2 - i * 0.2)))}" fill="${i < 2 ? E.flameCore : E.glowSpot}" opacity="${r1((i < 2 ? 0.85 : 0.6) * clamp(a * 2 - i * 0.2) * 100) / 100}"/>`).join(""); };   // round, pale, crisp, as in key-I6
function s23(t, x) {
  const s = x.s, al = x.word("L23", "alone") - x.t0, u = lin(s, 0.1, 1.2), tilt = go(s, al - 0.05, al + 0.4, 0.05), near = seg(s, 1.9, x.d), up = lin(s, al + 0.25, x.d - 0.05), sees = seg(s, al + 0.75, al + 0.87);   // her hand comes up from under the quilt; he sees it
  return bedside({ t, pose: up <= 0 ? "bedTurn" : "bedReach", rb: { u, lit: 1 - u, hand: 0.5 * up, ...(up > 0 ? { far: { target: [lerp(492, 478, ease(up)), lerp(1420, 1150, ease(up))] } } : {}), dx: -34 * near, dy: 6 * near }, rh: { expr: ex(s, [[0, "tender"], [1.3, "sad"], [al + 0.5, "tender"]], 0.5), hair: { over: "L", overU: 1 - 0.3 * seg(s, 0.15, 1.0) }, look: [-0.8, -0.05], talk: x.talk("L23", t), dr: -11 * tilt }, own: 1, z: 1.02 + 0.1 * ease(x.u), at: [470, 800], armUp: 330 * (1 - seg(s, al + 0.25, al + 1.0)),   // the shoulder and the hand rise from behind the quilt
    tb: { clap: 1, breath: 2.2, lean: -4 * seg(s, 0.5, 1.2) }, th: { expr: ex(s, [[0, "hush"], [0.75, { name: "fright", mo: 0 }], [2.2, "hush"], [al + 0.78, { name: "fright", mo: 0 }]], 0.25), look: [lerp(0.9, 0.55, sees), lerp(0.08, 1, sees)], dr: -4 * seg(s, 0.6, 1.2), blink: s > 2 && s < al + 0.5 ? blinkAt(t, 2) : 0 }, spots: u > 0.55 ? spotsOn(seg(s, 0.8, 1.5)) : null });
}
function s24A(t, x) {
  const q = t - x.f0; return bedside({ t, pose: "bedReach", own: 0, rb: { hand: 1, dx: -34, dy: 6 }, rh: { expr: "tender", look: [-0.85, 0], hair: { over: "L", overU: 0.7 }, dr: -11 }, z: 1.3 + 0.03 * lin(q, 0, 1), at: [330, 800], dx: 30, dy: 60,
    tb: { clap: 0, breath: 2 }, th: { expr: "no", look: [0.7, 0], shake: lin(q, 0.06, 0.94), talk: 0.4 * x.talk("L24", t), tears: 0.0 } });
}

// ---------- 24B: finger after finger
export function lips(st) {
  const { t } = st, A = V.LIPS.at, H = UH.home("LIPS", t), T = tom("bedSit", { ...A.t, y: A.t.y - 40 }, { t, breath: 1.6, near: { hide: true }, far: { hide: true }, clap: 0 }, { expr: "no", ...st.th }), L = CU.lips({ t, lift: st.lift, away: st.away });
  return shell(st, H.back + T.under + L.shadow + L.svg + H.mid + H.front + H.over);
}
function s24B(t, x) {
  const q = t - x.f0, j = x.word("L25", "Just") - x.f0, l = (i) => go(q, j + 0.26 * i, j + 0.26 * i + 0.18, 0.05), th = l(3), aw = seg(q, j + 0.84, j + 1.2);
  return lips({ t, lift: [l(2), l(1), l(0), th], away: [330 * aw, 170 * aw], z: 1.0 + 0.05 * lin(q, 0, x.f1 - x.f0), at: [600, 1130], th: { expr: { name: "no", open: 1.04, mo: 0.02 * aw }, look: [0.8, 0.1], blink: seg(q, j + 0.95, j + 1.15) * 0.6, dp: -2 * aw } });
}
// ---------- 24C: she bends down, the candle goes out
export function bend(st) {
  const { t } = st, A = V.BEND.at, c = st.candle; UH.dimPeople(1 - c);
  const H = UH.home("BEND", t, { candle: c }), T = tom("bedLie", A.t, { t, breath: st.breath ?? 1.6, ...st.tb }, st.th), R = rose("bend", {}, { t, v: st.v, rim: null }, st.rh), C = PR.candle({ x: A.candle.x, y: A.candle.y - A.candle.h * 0.36, h: A.candle.h, t, lit: c, lean: st.lean, smoke: st.smoke });
  return shell(st, H.back + T.under + T.handsUnder + T.hands + lit(all(R), { dir: 1, sh: 18, col: E.moonRim, rim: 0.7, amt: 0.3, box: [300, 480, 880, 1540] }) + H.mid + H.front + prop(C) + H.over);
}
function s24C(t, x) {
  const q = t - x.f0, v = lin(q, 0.0, 0.8), c = q < 0.7 ? 1 : 1 - lin(q, 0.7, 0.8);
  return bend({ t, v, candle: c, lean: tk(q, [[0.3, 0], [0.55, -0.7], [0.75, -1]]), smoke: lin(q, 0.78, 1.0), z: 1 + 0.1 * lin(q, 0, x.f1 - x.f0), at: [440, 1130], breath: q > 1.3 ? 0 : 1.8, tb: { near: { target: tk(q, [[0, [575, 1235]], [0.5, [560, 1215]], [0.95, [560, 1215]], [1.2, [505, 1470]], [1.32, [512, 1452]], [1.45, [506, 1464]]]), ang: tk(q, [[0.95, 200], [1.2, 96]]), pose: "rest" } }, th: { expr: ex(q, [[0, "fright"], [0.4, "sleep"]], 0.3), look: [0.6, -0.5] }, rh: { expr: "tender", look: [-0.7, 0.4], hair: { len: 2.2 } } });
}

// =====================================================================================================================================
// 26 NELLFACE, 27 HANDS
// =====================================================================================================================================
export function nellface(st) {
  const { t } = st, A = V.NELLFACE.at, H = UH.home("NELLFACE", t), N = nell("faceHand", { ...A.n, y: A.n.y - 34 }, { t, near: { hide: true }, breath: st.breath, lean: st.lean ?? 0 }, st.nh), m = CU.mouthHand({ t, press: st.press, run: st.run, hang: st.hang, drop: st.drop, eye: [N.head.eyeL[0] + 8, N.head.eyeL[1] + 30] });
  return shell(st, H.back + lit(N.under, { dir: 1, sh: 26, rim: 0.7, amt: 0.3 }) + m.shadow + m.svg + H.mid + H.front + H.over);
}
function s26(t, x) {
  const s = x.s, hg = x.d - 1.2;
  return nellface({ t, press: 1 - Math.cbrt(1 - clamp(tk(s, [[0, 0.3], [0.1, 0.38], [0.3, 1], [0.37, 0.978], [0.46, 1]]))), run: lin(s, hg - 0.95, hg), hang: s < hg ? 0 : seg(s, hg, x.d - 0.14), drop: lin(s, x.d - 4 / 30, x.d + 0.12), breath: s > hg ? 0.4 : 1.8, z: 1.0 + 0.09 * seg(s, 0.3, x.d), at: [575, 1230],
    nh: { expr: "crying", fill: seg(s, 0, 1.4), dr: tk(s, [[0, 0], [0.3, -2], [1.6, 2], [hg, 0]]) + 0.35 * slow(t, 7) * (1 - seg(s, hg - 0.3, hg)), look: [tk(s, [[0, -0.5], [0.5, 0], [hg, 0.05]]), tk(s, [[0, 0.3], [hg - 0.2, 0.2], [hg + 0.3, 0.85]])], talk: 0.5 * x.talk("L27", t), blink: 0 } });
}
export function hands(st) { const { t } = st, H = UH.home("HANDS", t); return shell(st, H.back + CU.handsOnQuilt({ t, clay: st.clay ?? 0.9, fall: st.fall, hole: st.hole }).svg + (st.steam > 0 && st.steam < 1 ? RC.steam([544, 1080], { u: st.steam, k: 900, seed: 3 }) : "") + H.mid + H.front + H.over); }
function s27(t, x) { const s = x.s; return hands({ t, fall: 0.35 + 0.65 * lin(s, -1 / 30, 0.15), hole: lin(s, 0.15, 0.15 + 8 / 30), steam: lin(s, 0.36, 1.5), z: 1.0 + 0.04 * ease(lin(s, 0.15, 1.4)), at: [544, 1096] }); }

// =====================================================================================================================================
const SHOTS = { 20: s20, 21: s21, 22: s22, 23: s23, 24: (t, x) => (x.framing === "A" ? s24A : x.framing === "B" ? s24B : s24C)(t, x), 25: s25, 26: s26, 27: s27, 28: s28 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { return SHOTS[shot]?.(t, x) ?? ""; }
