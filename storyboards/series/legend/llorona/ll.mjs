// Legend: La Llorona "the baby monitor", code-drawn ROUGH DRAFT 2 (shot list: SHOTS.md v4, lines: lines.json v4, music: SOL-MUSIC.md).
// One board, two cuts: the LONG cut (130.07 s at 1x) is draw(T); the SHORT cut (67.6 s at 1x) is a list of windows of the same
// long timeline (SEGS, SHOTS.md "SHORT cut"), so every picture is a pure function of the LONG time T. The delivered files are
// then sped up 1.12x as a whole (ll-export.sh). Deterministic: no Math.random, no clock. No lettering except the captions.
//   node storyboards/series/legend/llorona/ll-still.mjs <outdir> <T1,T2,...> [--short]
//   node storyboards/series/legend/llorona/ll-render.mjs ...   (sharded frame render)
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as LL from "../../../../tools/svg2d/lib/legend-llorona.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, blinkAmt, n } = L;

export const W = 1080, H = 1920, FPS = 30, DUR = 130.07;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/legend-llorona/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/llorona/lines.json", "utf8"));
const lin = (a, b, t) => clamp((t - a) / (b - a));
const e = (a, b, t) => { const u = lin(a, b, t); return u * u * (3 - 2 * u); };
const NU = LL.NURSERY, LV = LL.LIVING;

// ---------------------------------------------------------------- lines: start = first sound of the take (SHOTS.md v4 "Line timing")
const START = { L01: 0.30, L02: 3.90, L03: 10.46, L05: 16.26, L34: 20.82, L12: 24.33, L14: 34.35, L33: 39.83, L15: 41.39, L35: 42.63, L16: 44.31, L08: 47.36, L09: 52.63, L10: 58.63, L32: 65.11, L17: 69.10, L18: 72.23, L19: 78.94, L36: 81.65, L20: 87.52, L21: 88.32, L37: 91.98, L22: 93.30, L23: 95.59, L24: 97.37, L25: 102.66, L26: 105.70, L27: 112.96, L28: 117.37, L29: 120.80, L30: 124.90, L31: 127.64 };
// the short cut keeps these lines; four of them start later in their take (long-time second of the first kept word)
export const SHORT_LINES = ["L01", "L02", "L05", "L34", "L12", "L14", "L15", "L35", "L17", "L18", "L19", "L36", "L20", "L21", "L37", "L23", "L25", "L26", "L28", "L29", "L31"];
export const SHORT_FROM = { L12: 31.00, L36: 83.55, L18: 73.80, L26: 107.09 };   // long time; the caption phrases and the voice start there
// captions: 1-3 words per phrase, one key word per phrase in orange (*word*), phrases split with |
const CAPS = {
  L01: "If your *baby*|*monitor* picks up|*crying* far away...|*run.*",
  L02: "In *Mexico,*|they *call* her|La *Llorona.*|When she *sounds*|*far* away...|she's *already*|in the *room.*",
  L03: "Last *Christmas,*|*Mom* left me|*alone* with|my baby *brother*|for the *first*|*time.*|At the *door,*|she *said:*",
  L05: "*Lock* the back|*window.*|Keep *Grandma's*|*rosary* on his|*crib.*|So she *knows*|he's *ours.*",
  L34: "I *broke* one|of those *rules.*|That's *all*|it *took.*",
  L12: "But that *night*|it *poured.*|The *wash* behind|our *house*|turned into|a *river.*|And the *heater*|was *way*|too *hot.*|So I *opened*|his *window.*|Just a *crack.*",
  L14: "At *midnight,*|the *monitor*|*crackled.*|A *woman.*|*Crying.*|Far *away.*",
  L33: "*Ay...*|mis *hijos...*",
  L15: "Just a *neighbor's*|*TV.*",
  L35: "It *wasn't.*",
  L16: "Then I *remembered*|the *story*|*Mom* told me|when I was|*little.*",
  L08: "Long *ago,*|a *woman* named|*María* loved|a *man* who|*left* her|for *someone*|*younger.*",
  L09: "So she *took*|their two *boys*|to the *river...*|and *held*|them *under.*|Then she *walked*|in after *them.*",
  L10: "Now she *walks*|the *water,*|*crying* for them.|And any *child*|she finds *alone...*|she *takes.*",
  L32: "She isn't *evil,*|*mijo.*|She's a *mother*|who can't *find*|her *babies.*",
  L17: "The *quieter*|she *cries...*|the *closer*|she *is.*",
  L18: "I looked at|the *screen.*|*Wet* footprints.|*Bare* feet.|From the *window...*|to his *crib.*",
  L19: "Then *something*|*white*|stepped into|the *picture.*",
  L36: "It *bent* over|his *crib.*|Then it *turned*|its *head...*|toward the|*camera.*|Toward *me.*",
  L20: "I *ran.*",
  L21: "*Down* the hall,|the *crying*|got *quieter.*|And *quieter.*",
  L37: "Then it *stopped.*",
  L22: "*Silence* meant|she was *right*|*there.*",
  L23: "I *threw*|his door *open.*",
  L24: "The *window*|was wide *open.*|The *curtain*|was *dripping.*|The *room*|smelled like|the *river.*",
  L25: "And he|was *asleep.*|Right *where*|I *left* him.",
  L26: "On the *crib*|*rail,*|a wet *handprint.*|*Long* fingers.|It *stopped*|right at the|*rosary.*",
  L27: "I *held* him|till *Mom*|got *home.*|She didn't *yell.*|She just *hung*|the *rosary*|around my *neck.*",
  L28: "You *opened*|the *window.*|*Now* she's|*seen* you.",
  L29: "This *Christmas,*|Mom and *Dad*|went *out*|*again.*|I'm *babysitting.*",
  L30: "It's *raining.*|The *wash*|is *running.*",
  L31: "And the *monitor*|just went|*completely*|*quiet.*",
};
function readWavDur(p) { const b = readFileSync(p); let o = 12, sr = 44100, nb = 0; while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { nb = sz; break; } o += 8 + sz + (sz & 1); } return nb / 2 / sr; }
export const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const heard = JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8"));
  const at = START[id], cap = CAPS[id], plain = cap.replace(/\*/g, "");
  const ws = text.split(/\s+/);
  const words = align(ws, heard);
  // the display words are the written ones (María, mijo); the phrase text is the caption spec with its key marks
  const capWords = cap.replace(/\|/g, " ").split(/\s+/);
  const wl = plain.replace(/\|/g, " ").split(/\s+/);
  if (wl.length !== ws.length) throw new Error(`caption words ${id}: ${wl.length} vs ${ws.length}: ${plain}`);
  const disp = words.map((w, i) => [wl[i], w[1], w[2], /\*/.test(capWords[i])]);
  const ph = phrases(disp, plain.replace(/\|/g, " "), plain);
  LINE[id] = { id, who, text, at, words: disp, phrases: ph, wend: heard[heard.length - 1][2], dur: readWavDur(`${VO}/${id}.wav`) };
  LINE[id].end = at + LINE[id].wend;   // last sound (words end)
  LINE[id].src = `${VO}/${id}.wav`;
}
export const ORDER = SPEC.lines.map((l) => l[0]);
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i] + " " + LINE[ORDER[i]].at + " < " + LINE[ORDER[i - 1]].end);
export const W_ = (id, w, k = 0) => { const x = LINE[id].words.filter((q) => q[0].toLowerCase().replace(/[^a-zñé']/g, "") === w); return LINE[id].at + x[k][1]; };

const svgDoc = (b, grade = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LL.defs()}${b}${grade ? LL.grade() : ""}${LL.vignette()}</svg>`;
const box = (x, y, w, h, inner, vbw = W, vbh = H) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vbw} ${vbh}" preserveAspectRatio="xMidYMid slice" overflow="hidden">${inner}</svg>`;
const bokeh = () => [[90, 120, 34], [250, 60, 26], [880, 90, 30], [1010, 210, 22], [700, 40, 20], [160, 260, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ffb347", "#ff7a5a", "#ffd27a"][i % 3]}" opacity="0.25" filter="url(#lblur)"/>`).join("");
const rect = (a, f = "#000") => `<rect width="${W}" height="${H}" fill="${f}" opacity="${a}"/>`;
const talk = (id, t, v = 0.6) => (t >= LINE[id].at && t <= LINE[id].end ? v : 0);
// UNIT: the parent unit in my hand, the dark living room behind (frame 0 framing)
function unit(t, k, scr, bars, rot) {
  LL.mood("night"); const c = LL.LIVTV.cam.pov, s = LL.livingTV(c, t, { tree: 1, hall: 1 });
  return s.back + rect(0.45) + bokeh() + LL.parentUnit(552, 830, k, { screen: scr, on: 1, bars, rot, glow: 1, dim: 1 }).svg;
}
// NVFULL: the night-vision picture alone, full width, black bar above for the caption
function nvFull(t, s, scr) { return `<rect width="${W}" height="${H}" fill="#050806"/>` + box(540 - 540 * s, 236 + 724 - 724 * s, 1080 * s, 1448 * s, scr, LL.NV_W, LL.NV_H); }
// FACE (SHOTS v4 [R20]): my face in the monitor's glow (cam x -0.12 centres it), the unit's back ATTACHED to my near hand
const eyeG = { col: "#9dffb8" };
const sob = (t) => 0.5 + 0.5 * Math.sin(t * 5.2);   // the sob pulse (one clock for picture; the mix has its own cry beats)
function faceShot(t, z, o, ctx) {
  LL.mood("night"); const c = { x: -0.12, y: 1.22, z, h0: 760 }, s = LL.living(c, t, { tree: o.tree ?? 0.55, rain: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: o.look ?? 0.2, lookY: o.lookY ?? 0.7, worry: o.worry, shock: o.shock ?? 0.1, smile: o.smile ?? 0, lean: o.lean ?? 0, glow: o.glow ?? { x: 9, y: -140, r: 26, a: 0.7 }, eyeGlint: o.eyeGlint ?? eyeG, hands: { far: [30, -68], near: [20, -70] }, blink: o.blink ?? 0, rosary: o.rosary }, t);
  ctx.faces.push(m.face);
  const ub = o.noUnit ? "" : LL.unitBack(m.hand.x, m.hand.y - 10, 18, { on: o.on ?? 1, power: 1, rot: -16 });
  const sh = o.shadow ? `<rect x="0" y="${n(m.face.y - 60 + 80 * o.shadow)}" width="${W}" height="70" fill="#000" opacity="0.35" filter="url(#lblur8)"/>` : "";
  return { svg: s.back + rect(o.dark ?? 0.4, "#020308") + m.svg + sh + s.front + ub, m };
}
// the yard with her walking the water (SHOTS v4 [R14]): she goes through LL.wade (waterline, wake, reflection in bands)
function wash(t, c, X, walk, extra = {}) {
  LL.mood("night"); const s = LL.yard(c, t, { water: 1, rain: 1, night: 1 }), Zh = LL.YARD.her.Z;
  const her = LL.llorona(c, { X, Y: -LL.YARD.depth, Z: Zh, dir: 1, pose: "walk", walk, glow: 1, groundY: 0, ...extra }, t).svg;
  const w = LL.wade(c, her, { X, Z: Zh, Y: -LL.YARD.depth + 0.75, walk, dir: 1, reflect: 1 }, t);
  return s.back + s.wash + w + s.ground + s.props;
}
// the headlight beam on the front-door hall (sheet 4)
function beam(c, sweep) {
  const a0 = L.P(c, -0.4, 0.05, LL.FRONT.z), a1 = L.P(c, 0.4, 0.05, LL.FRONT.z), b0 = L.P(c, -0.4 + sweep - 0.6, 0.003, 1.6), b1 = L.P(c, 0.4 + sweep + 0.6, 0.003, 1.6);
  return `<path d="M${a0.x},${a0.y} L${a1.x},${a1.y} L${b1.x},${b1.y} L${b0.x},${b0.y} Z" fill="#fff4d8" opacity="0.13" filter="url(#lblur8)" style="mix-blend-mode:screen"/>`;
}
// the drips off the curtain hem: ONE clock for picture and mix (first 97.45, every 0.4 s through the L24 shots)
export const DRIPS = Array.from({ length: 12 }, (_, i) => 97.45 + 0.4 * i);
const ring = (x, y, r, a, sq = 0.3, col = "#dfeaff") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * sq)}" fill="none" stroke="${col}" stroke-width="3" opacity="${a.toFixed(3)}"/>`;
const sit = (t, a, b) => e(a, b, t);

// ---------------------------------------------------------------- the 53 shots: [id, t0, t1, cap y, fn(t, ctx)]; ctx = { faces }
export const SHOTS = [];
const shot = (id, t0, t1, cap, fn) => SHOTS.push({ id, t0, t1, cap, fn });
const nuNight = (t, c, o = {}) => { LL.mood("night"); return LL.nursery(c, t, { open: 0, rain: 1, heater: 1, nightlight: 1, ...o }); };
const nuOpen = { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1 };
const nuHand = (t, c, o = {}) => nuNight(t, c, { open: 1, wet: 1, rain: 1, hand: 1, puddle: 1, prints: 1, hallLight: 0.9, rosaryWarm: 1, rosaryK: 1.2, ...o });
function memNursery(t, c, o) { return LL.nursery(c, t, { kid: 1, open: 0, rain: 0, heater: 0, nightlight: 1, look: -0.5, worry: 0.5, ...o }); }
function river(t, c) { LL.mood("memory"); return LL.river(c, t); }
const pulse3 = (t, qs, w = 0.25) => qs.some((q) => t >= q && t < q + w);

shot("01", 0.0, 3.73, 200, (t) => unit(t, lerp(86, 90, e(0, 3.73, t)), LL.nvScreen(t, { state: "bend", drop: lin(0.5, 1.1, t) }), 1.4 + 0.15 * Math.sin(7 * t), -3.5 + 0.4 * Math.sin(1.3 * t)));
shot("02", 3.73, 6.75, 150, (t) => nvFull(t, lerp(1.0, 1.05, e(3.73, 6.75, t)), LL.nvScreen(t, { state: "tilt", u: e(4.60, 6.48, t), noise: 0.5 })));
shot("03", 6.75, 10.29, 200, (t) => unit(t, lerp(90, 95, e(6.75, 10.29, t)), LL.nvScreen(t, { state: "bend", tilt: 1, grip: e(9.24, 9.84, t) }), lerp(1.4, 0.3, e(7.71, 9.24, t)), -3.5 - 1.5 * e(9.24, 9.5, t)));
shot("04", 10.29, 14.71, 400, (t, x) => {
  LL.mood("day"); const c = { x: -0.35, y: 1.3, z: lerp(1.2, 1.45, e(10.29, 14.71, t)), h0: 1000 }, s = LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { X: -0.6, Z: 3.9, dir: 1, hold: "baby", crouch: t > 10.46 ? 0.06 + 0.05 * Math.sin(10 * t) : 0, hands: { near: [12, -112], far: [8, -124] }, smile: 0.7, look: 0.2, tilt: -5 + 3 * Math.sin(1.6 * t), blink: blinkAmt(t, [11.6, 13.1]) }, t);
  const u = lin(10.46, 14.71, t), MX = lerp(-0.2, 0.75, u), g = e(12.44, 12.9, t);
  const mo = LL.mom(c, { X: MX, Z: 4.6, dir: 1, coat: 1, walk: MX + 0.2, worry: 0.55, look: lerp(0.4, 0.8, g), hands: { near: [10, -98], far: [14, -96] } }, t);
  x.faces.push(m.face, mo.face); return s.back + mo.svg + m.svg + s.front;
});
shot("05", 14.71, 16.11, 400, (t, x) => {
  LL.mood("night", "day", 0.35); const c = { ...LL.FRONT.cam.door, z: lerp(0.9, 1.1, e(14.71, 16.11, t)) }, s = LL.frontDoor(c, t, { open: 0.85, car: 1 }), h = e(15.3, 15.75, t);
  const mo = LL.mom(c, { ...LL.FRONT.mom, dir: -1, coat: 1, worry: 0.8, look: lerp(0.6, -0.6, e(14.91, 15.41, t)), tilt: -4, hands: { near: [lerp(-10, -20, h), lerp(-96, -110, h)] } }, t);
  x.faces.push(mo.face); return s.back + beam(c, lerp(-0.35, 0.25, e(14.71, 16.11, t))) + mo.svg + s.front;
});
shot("06", 16.11, 17.41, 330, (t, x) => {
  LL.mood("night", "day", 0.35); const c = { ...LL.FRONT.cam.close, x: LL.FRONT.cam.close.x + 0.1, z: lerp(2.0, 2.15, e(16.11, 17.41, t)) }, s = LL.frontDoor(c, t, { open: 0.85, car: 1 }), pt = e(16.26, 16.66, t);
  const mo = LL.mom(c, { ...LL.FRONT.mom, dir: -1, coat: 1, point: pt, hands: { near: [lerp(-20, -56, pt), lerp(-110, -98, pt)] }, talk: talk("L05", t), worry: 0.8, look: -0.6, tilt: -4 }, t);
  x.faces.push(mo.face); return s.back + beam(c, 0.25) + mo.svg + s.front;
});
shot("07", 17.41, 20.67, 400, (t) => {
  LL.mood("night"); const c = { ...NU.cam.hand, z: lerp(3.0, 3.25, e(17.41, 20.67, t)) };
  const s = LL.nursery(c, t, { open: 0, rain: 0, hand: 0, prints: 0, heater: 1, nightlight: 0.9 + 0.1 * Math.sin(5 * t), rosaryWarm: 1, rosaryK: 1.2 });
  return s.back + s.front;
});
shot("08", 20.67, 24.18, 400, (t) => {
  LL.mood("night"); const E = e(20.67, 24.18, t), c = { ...NU.cam.hand, x: lerp(0.25, 0.32, E), z: lerp(3.25, 3.6, E) };
  const s = LL.nursery(c, t, { open: 0, rain: 0, hand: 0, prints: 0, heater: 1, nightlight: 1 - 0.85 * e(22.16, 23.06, t), rosaryWarm: 1, rosaryK: 1.2 });
  return s.back + s.front;
});
shot("09", 24.18, 26.17, 400, (t) => {
  LL.mood("night"); const c = { ...LL.YARD.cam.yard, z: lerp(1.6, 1.9, e(24.18, 26.17, t)) }, s = LL.yard(c, t, { water: 0.4, rain: lerp(0.3, 1, e(25.13, 25.53, t)), night: 1, windowLit: 1 });
  return s.back + s.front;
});
shot("10", 26.17, 28.64, 400, (t) => {
  LL.mood("night"); const c = { ...LL.YARD.cam.wash, y: lerp(2.3, 2.15, e(26.17, 28.64, t)) }, s = LL.yard(c, t, { water: lerp(0.4, 1, e(26.51, 28.33, t)), rain: 1, night: 1 });
  let g = ""; [[0.3, 12.0, 28.13], [-0.9, 13.4, 28.28]].forEach(([X, Z, q]) => { const v = lin(q, q + 0.6, t); if (v > 0 && v < 1) { const p = L.P(c, X, -LL.YARD.depth + 0.75 * e(26.51, 28.33, t), Z); g += ring(p.x, p.y, 40 * v, 0.6 * (1 - v)); } });
  return s.back + g + s.front;
});
// the lib draws the heater BEFORE the curtain, so at the heater-close framing the curtain hides it: draw it again in front (same shapes)
function heaterFront(c, hh) {
  const Wn = NU.window, p = L.P(c, Wn.x0 - 0.3, 0, NU.z - 0.25), k = p.s, x = (u) => p.x + u * k, y = (v) => p.y - v * k, r = (a, b, c2, d) => `M${n(x(a))},${n(y(b))} L${n(x(c2))},${n(y(b))} L${n(x(c2))},${n(y(d))} L${n(x(a))},${n(y(d))} Z`;
  const lw = Math.max(1.5, k * 0.008); let g = LL.pool(x(0), y(0.2), [k * 0.9, k * 0.55, k * 0.3], LL.LIGHT.heater, [0.06, 0.08, 0.1].map((a) => a * hh), 13, 0.8);
  g += `<path d="${r(-0.16, 0.02, 0.16, 0.46)}" fill="#7a7e94" stroke="#1a1328" stroke-width="${n(lw)}" stroke-linejoin="round"/><path d="${r(-0.12, 0.08, 0.12, 0.38)}" fill="${L.mix("#2a1e24", "#ff7a2a", 0.85 * hh)}" stroke="#1a1328" stroke-width="${n(lw * 0.8)}"/>`;
  for (let i = 1; i < 7; i++) g += `<path d="M${n(x(-0.12))},${n(y(0.08 + i * 0.043))} L${n(x(0.12))},${n(y(0.08 + i * 0.043))}" stroke="${L.mix("#5a2a1a", "#ffd08a", hh * 0.7)}" stroke-width="${n(Math.max(1, k * 0.006))}"/>`;
  return g + `<ellipse cx="${n(x(0.1))}" cy="${n(y(0.42))}" rx="${n(k * 0.012)}" ry="${n(k * 0.012)}" fill="#ff4a3a"/>`;
}
shot("11", 28.64, 30.85, 330, (t) => {
  const hh = 0.8 + 0.2 * e(30.04, 30.44, t), c = { x: -1.45, y: 0.75, z: lerp(3.1, 3.3, e(28.64, 30.85, t)), h0: 820 }, s = nuNight(t, c, { heater: hh });
  return s.back + s.front + heaterFront(c, hh);
});
shot("12", 30.85, 33.90, 300, (t, x) => {
  const E = e(30.85, 33.9, t), c = { x: lerp(-0.9, -0.55, E), y: 1.2, z: lerp(2.8, 2.95, E), h0: 960 }, op = lerp(0, 0.08, e(31.36, 32.36, t));
  const s = nuNight(t, c, { open: op, heater: 1, blow: 0.15 * e(33.24, 33.64, t) });
  const wn = NU.window, lift = op * ((wn.y0 + wn.y1) / 2 - wn.y0 - 0.02), sp = L.P(c, -0.925, wn.y0 + lift + 0.03, NU.z), st = { X: -0.92, Z: 4.1, dir: 1 };
  const hy = LL.localOf(c, st, sp)[1], m = LL.me(c, { ...st, away: 1, view: 0, hands: { near: [-14, hy], far: [14, hy] } }, t);
  return s.back + m.svg + s.front;
});
shot("13", 33.90, 36.83, 420, (t) => {
  LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0 });
  const bars = (t >= 34.15 && t < 34.195) ? 3.5 : (t >= 35.86 && t < 36.01) ? 1.6 : 0.6 + 0.25 * Math.sin(9 * t);
  return s.back + rect(0.55) + LL.parentUnit(540, 260, lerp(100, 106, e(33.9, 36.83, t)), { screen: LL.nvScreen(t, { state: "empty" }), bars, rot: -3, hand: 0 }).svg;
});
shot("14", 36.83, 39.65, 400, (t) => {
  LL.mood("night"); const c = { ...LV.cam.arm, z: lerp(4.05, 4.2, e(36.83, 39.65, t)) }, grab = t >= 38.38, K = LV;
  const bars = pulse3(t, [37.18, 37.44, 38.38]) ? 0.9 : 0.5;
  const s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0, nvState: "empty", bars });
  const mp = L.P(c, K.monitor.X, K.couch.arm + 0.12, K.monitor.Z), k = mp.s / 100;
  // the unit is drawn here (the same call the set makes) so its contact shadow can sit under it
  let g = "";
  if (!grab) g += `<ellipse cx="${n(mp.x + 0.7 * k)}" cy="${n(mp.y + 11.8 * k)}" rx="${n(3.6 * k)}" ry="${n(0.9 * k)}" fill="#000" opacity="0.55" filter="url(#lblur)"/>`
    + LL.pool(mp.x, mp.y + mp.s * 0.1, [mp.s * 0.7, mp.s * 0.42, mp.s * 0.22], LL.LIGHT.monitor, [0.07, 0.09, 0.1].map((a) => a * LL.M.dark), 41, 0.8)
    + LL.parentUnit(mp.x, mp.y, k, { screen: LL.nvScreen(t, { state: "empty", noise: 0.6 }), on: 1, bars, rot: -6, hand: 0, glow: 1 }).svg;
  else { const lift = 80 * e(38.38, 38.88, t) + 900 * e(38.9, 39.6, t); g += LL.parentUnit(mp.x, mp.y - lift, k, { screen: LL.nvScreen(t, { state: "empty", noise: 0.6 }), on: 1, bars: 0.9, rot: -6, hand: 1, sleeve: 1, glow: 1 }).svg; }
  return s.back + g + s.front;
});
shot("15", 39.65, 42.58, 330, (t, x) => {
  const k = e(41.39, 41.94, t), pl = 0.85 + 0.15 * sob(t);
  return faceShot(t, lerp(3.72, 3.80, e(39.65, 42.58, t)), { worry: lerp(0.9, 0.1, k), smile: 0.5 * k, lean: 3 * k, on: pl }, x).svg;
});
shot("16", 42.58, 43.81, 150, (t) => nvFull(t, lerp(1.0, 1.05, e(42.58, 43.81, t)), LL.nvScreen(t, { state: "empty", blow: 0.25 * e(42.63, 43.43, t) })));
shot("17", 43.81, 45.08, 330, (t, x) => {
  const k = e(44.31, 45.06, t);
  return faceShot(t, lerp(3.80, 3.92, e(43.81, 45.08, t)), { worry: lerp(0.1, 1.0, k), smile: 0.5 * (1 - k), shock: 0.25 * k, on: 0.85 + 0.15 * sob(t) }, x).svg;
});
shot("18", 45.08, 47.06, 330, (t, x) => {
  LL.mood("memory"); const c = { x: 0.85, y: 1.05, z: lerp(1.5, 1.58, e(45.08, 47.06, t)), h0: 980, f: 1150 }, s = memNursery(t, c, { look: lerp(-0.3, -0.9, e(45.55, 45.95, t)), blink: blinkAmt(t, [46.6]) });
  const mo = LL.mom(c, { X: 0.25, Z: 3.22, dir: 1, soft: 1, sit: 1, talk: talk("L16", t), worry: 0.3, smile: 0.3, look: 0.4, tilt: lerp(6, 10, e(46.35, 47.01, t)) }, t);
  x.faces.push(mo.face); return LL.paint(s.back + mo.svg + s.front, 1);
});
shot("19", 47.06, 48.01, 0, (t) => { const u = lin(47.06, 48.01, t), bars = u < 0.5 ? lerp(0.4, 1.0, e(0, 0.5, u)) : lerp(1.0, 0.5, e(0.5, 1, u)); return unit(t, lerp(64, 68, e(47.06, 48.01, t)), LL.nvScreen(t, { state: "empty" }), bars, -3.5); });
shot("20", 48.01, 51.58, 400, (t) => {
  const E = e(48.01, 51.58, t), c = { ...LL.RIVER.cam.wide, y: lerp(1.55, 1.35, E), z: lerp(0, 0.3, E) }, s = river(t, c), u = lin(48.01, 51.58, t), X = lerp(2.2, 4.6, u);
  const r = LL.rider(c, { X, Z: LL.RIVER.road, dir: 1, walk: X - 2.2, size: 1 }, t).svg, look = e(50.40, 50.8, t) * 0.6;
  return LL.paint(s.back + r + LL.boy(c, { X: -1.05, Z: 3.1, hat: 1 }, t).svg + LL.maria(c, { ...LL.RIVER.maria }, t).svg + LL.boy(c, { X: -0.12, Z: 2.9, size: 0.85, lean: -look * 6 }, t).svg + s.front, 2);
});
shot("21", 51.58, 52.58, 0, (t, x) => {
  LL.mood("night"); const c = { ...LV.cam.couch, z: lerp(2.0, 2.1, e(51.58, 52.58, t)) }, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.9, worry: 0.8, glow: { x: 14, y: -150, a: 0.5 }, hands: { far: [36, -64], near: [16, -60] } }, t);
  const bars = 0.5 + 0.4 * Math.sin(Math.PI * lin(52.0, 52.3, t)), pu = LL.parentUnit(m.hand.x, m.hand.y, 6, { screen: LL.nvScreen(t, { state: "empty" }), on: 1, bars, rot: 0, glow: 0.6 }).svg;
  x.faces.push(m.face); return s.back + m.svg + pu + s.front;
});
shot("22", 52.58, 54.35, 400, (t) => {
  const E = e(52.58, 54.35, t), c = { ...LL.RIVER.cam.wide, x: lerp(0, 0.25, E) }, s = river(t, c), d = 1.2 * e(52.63, 54.35, t), Z = 3.0 + d;
  const bx = -0.12, bz = Z - 0.05, bp = L.P(c, bx, 0.4, bz);
  const mst = { X: LL.RIVER.maria.X, Z, walk: d, hands: { near: LL.localOf(c, { X: LL.RIVER.maria.X, Z, dir: 1 }, { x: bp.x - 4, y: bp.y }) } };
  return LL.paint(s.back + LL.boy(c, { X: -1.05, Z: Z + 0.08, hat: 1, walk: d + 0.33 }, t).svg + LL.maria(c, mst, t).svg + LL.boy(c, { X: bx, Z: bz, size: 0.85, walk: d + 0.17 }, t).svg + s.front, 2);
});
shot("23", 54.35, 55.25, 330, (t, x) => faceShot(t, lerp(3.80, 3.84, e(54.35, 55.25, t)), { worry: 0.8, on: 0.7 + 0.3 * Math.sin(Math.PI * lin(54.4, 54.9, t)) }, x).svg);
shot("24", 55.25, 57.48, 400, (t) => {
  const c = { x: 0.3, y: 0.9, z: lerp(5.2, 5.35, e(55.25, 57.48, t)), h0: 700 }, s = river(t, c); let g = "";
  for (let i = 0; i < 3; i++) { const v = lin(55.35 + 0.25 * i, 55.35 + 0.25 * i + 1.2, t); if (v > 0 && v < 1) { const p = L.P(c, 0.3, 0, 8.6); g += ring(p.x, p.y, 140 * v, 0.6 * (1 - v), 0.22, "#cfe0f4"); } }
  const u = lin(56.46, 57.48, t);
  if (u > 0) { const X = lerp(-1.2, 0, u), m = LL.maria(c, { X, Z: 8.0, Y: -0.75 * e(0, 1, u), walk: X + 1.2 }, t).svg; g += LL.wade(c, m, { X, Z: 8.0, Y: 0, walk: X + 1.2, dir: 1, paint: 1 }, t); }
  return LL.paint(s.back + g + s.front, 2);
});
shot("25", 57.48, 58.58, 150, (t) => nvFull(t, lerp(1.04, 1.08, e(57.48, 58.58, t)), LL.nvScreen(t, { state: "empty", blow: 0.25, prints: e(57.78, 58.18, t) / 6 })));
shot("26", 58.58, 61.42, 330, (t) => { const E = e(58.58, 61.42, t), c = { x: -1.0, y: 1.1, z: 9.0, h0: 20, f: lerp(2600, 2750, E) }, X = lerp(-1.25, -0.6, lin(58.63, 61.42, t)); return wash(t, c, X, X + 1.25); });
shot("27", 61.42, 62.47, 330, (t, x) => faceShot(t, lerp(3.80, 3.86, e(61.42, 62.47, t)), { worry: 0.8, on: 0.7 + 0.3 * Math.sin(Math.PI * lin(61.5, 62.0, t)) }, x).svg);
shot("28", 62.47, 64.41, 330, (t) => {
  const c = { ...LL.YARD.cam.her, z: lerp(9.5, 9.65, e(62.47, 64.41, t)) }, X = lerp(-0.55, -0.45, lin(62.47, 62.86, t)), tl = e(63.87, 64.77, t);
  return wash(t, c, X, X + 0.55, { tilt: 0.5 * tl, lean: 6 * tl });
});
shot("29", 64.41, 65.31, 0, (t) => nvFull(t, lerp(1.08, 1.12, e(64.41, 65.31, t)), LL.nvScreen(t, { state: "empty", blow: 0.3, prints: 1 / 6, puddle: 0.25 * e(64.41, 65.31, t) })));
shot("30", 65.31, 68.20, 330, (t, x) => {
  LL.mood("memory"); const c = { x: 0.55, y: 1.1, z: lerp(1.95, 2.05, e(65.31, 68.2, t)), h0: 960, f: 1150 }, s = memNursery(t, c, { blink: e(65.31, 68.2, t) });
  const k = s.kidHead, st = { X: 0.25, Z: 3.22, dir: 1 };
  const mo = LL.mom(c, { ...st, soft: 1, sit: 1, lean: 8 * e(65.31, 66.3, t), worry: 0.3, smile: 0.3, look: 0.4, tilt: 6, hands: { near: LL.localOf(c, st, { x: k.x + 12 * Math.sin(3.8 * t), y: k.y }) } }, t);
  x.faces.push(mo.face); return LL.paint(s.back + mo.svg + s.front, 1);
});
shot("31", 68.20, 69.05, 0, (t) => unit(t, lerp(68, 72, e(68.2, 69.05, t)), LL.nvScreen(t, { state: "empty" }), lerp(1.0, 0.3, e(68.2, 69.05, t)), -3.5));
shot("32", 69.05, 72.03, 330, (t, x) => {
  const d = e(70.89, 71.39, t);
  return faceShot(t, lerp(3.86, 3.98, e(69.05, 72.03, t)), { worry: lerp(0.8, 1.0, e(69.05, 72.03, t)), lookY: lerp(0.7, 0.95, d), on: lerp(1, 0.55, d), glow: { x: 9, y: -140, r: 26, a: lerp(0.7, 0.35, d) }, shadow: d > 0 ? d : 0 }, x).svg;
});
shot("33", 72.03, 75.87, 200, (t) => unit(t, lerp(88, 94, e(72.03, 75.87, t)), LL.nvScreen(t, { state: "prints", prints: lerp(1 / 6, 3 / 6, e(73.80, 76.02, t)) }), 0.4, -3.5));
shot("34", 75.87, 78.69, 150, (t) => nvFull(t, lerp(1.0, 1.06, e(75.87, 78.69, t)), LL.nvScreen(t, { state: "prints", prints: lerp(3 / 6, 1, e(76.02, 78.18, t)) })));
shot("35", 78.69, 81.48, 150, (t) => nvFull(t, lerp(1.0, 1.04, e(78.69, 81.48, t)), LL.nvScreen(t, { state: "step", u: e(79.93, 81.60, t) })));
shot("36", 81.48, 83.40, 150, (t) => nvFull(t, lerp(1.04, 1.08, e(81.48, 83.4, t)), LL.nvScreen(t, { state: "hand", u: e(81.90, 83.01, t) })));
shot("37", 83.40, 87.37, 150, (t) => nvFull(t, lerp(1.0, 1.12, e(83.4, 87.37, t)), LL.nvScreen(t, { state: "close", u: e(84.09, 87.12, t) })));
shot("38", 87.37, 88.17, 400, (t, x) => {
  LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0 });
  const u = lin(87.67, 88.17, t), X = lerp(LV.me.X, -0.55, u), st = { ...LV.me, X, dir: -1, sit: 1 - e(87.37, 87.67, t), look: 0.5, hands: { near: [16, -96] } };
  if (u > 0) st.run = LV.me.X - X;
  const m = LL.me(c, st, t); x.faces.push(m.face);
  return s.back + m.svg + LL.parentUnit(m.hand.x, m.hand.y, 7, { screen: LL.nvScreen(t, { state: "close", u: 1 }), on: 1, bars: 3, rot: 0, glow: 0.6 }).svg + s.front;
});
shot("39", 88.17, 91.83, 400, (t) => {
  LL.mood("night"); const c = LL.HALL.cam.run, s = LL.hall(c, t, { under: 1, water: 0.25 }), Z = lerp(1.6, 3.4, lin(88.17, 91.83, t));
  const bars = t < 89.94 ? 4 : t < 90.44 ? 3 : t < 91.29 ? 2 : 1;
  const m = LL.me(c, { X: 0.05, Z, dir: 1, view: 0, away: 1, run: Z - 1.6, hold: "monitor", bars, hands: { near: [-27, -100 + 7 * Math.sin(Z / (LL.STRIDE.me * 1.55) * Math.PI * 2)] } }, t);
  const gp = L.P(c, 0.05, 0.002, Z + 0.4);
  return s.back + LL.pool(gp.x, gp.y, [gp.s * 0.8, gp.s * 0.5], LL.LIGHT.monitor, [0.06, 0.08], 4, 0.3) + m.svg + s.front;
});
shot("40", 91.83, 92.87, 200, (t) => {
  LL.mood("night"); const c = LL.HALL.cam.mid, s = LL.hall(c, t, { under: 1, water: 0.3 });
  return s.back + s.front + rect(0.5) + LL.parentUnit(552, 900, lerp(72, 78, e(91.83, 92.87, t)), { screen: LL.nvScreen(t, { state: "empty", noise: 1.4 }), on: 1, bars: lerp(1, 0, e(92.22, 92.37, t)), rot: -4, glow: 1, dim: 1 }).svg;
});
shot("41", 92.87, 95.34, 300, (t) => {
  LL.mood("night"); const c = { ...LL.HALL.cam.door, f: lerp(1500, 1600, e(92.87, 95.34, t)) }, s = LL.hall(c, t, { under: 1, water: lerp(0.15, 0.8, e(92.87, 95.34, t)) });
  return s.back + s.front;
});
// the closed door filling the frame (the hall's six panels), hinged at the left edge, swinging open on 96.20-96.40
function doorSlab(t) {
  const a = e(96.20, 96.40, t), w = W * Math.cos(1.4 * a), sx = w / W, dc = "#f0ece4", pc = "#e2ded6";
  let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="${dc}"/>`;
  [[0.12, 0.45, 0.07, 0.31], [0.12, 0.45, 0.36, 0.64], [0.12, 0.45, 0.69, 0.93]].forEach(([, , y0, y1]) => { [[0.12, 0.47], [0.53, 0.88]].forEach(([u0, u1]) => { g += `<rect x="${u0 * W}" y="${y0 * H}" width="${(u1 - u0) * W}" height="${(y1 - y0) * H}" fill="${pc}" stroke="#8a8478" stroke-width="5"/>`; }); });
  g += `<circle cx="${W * 0.88}" cy="${H * 0.5}" r="30" fill="#c8a060" stroke="#6a5030" stroke-width="5"/>`;
  return `<g transform="scale(${n(sx)},1)">${g}</g><rect x="0" y="0" width="${n(w)}" height="${H}" fill="#06080c" opacity="0.5"/><rect x="${n(w - 5)}" y="0" width="5" height="${H}" fill="#14100c"/>`;
}
shot("42", 95.34, 97.02, 400, (t) => {
  const sh = t > 96.40 ? 0.012 * Math.sin(40 * t) * Math.exp(-(t - 96.40) / 0.12) : 0, c = { ...NU.cam.door, x: NU.cam.door.x + sh };
  const s = nuNight(t, c, { ...nuOpen, prints: 1, hand: 1, hallLight: e(96.20, 96.40, t) });
  const wat = `<rect x="0" y="1790" width="${W}" height="130" fill="#9ab4cc" opacity="${n(0.4 * (1 - e(96.3, 96.5, t)))}"/><path d="M0,1796 Q270,1786 540,1798 T1080,1790" stroke="#dfeaff" stroke-width="3" fill="none" opacity="${n(0.6 * (1 - e(96.3, 96.5, t)))}"/>`;
  return s.back + s.front + (t < 96.42 ? doorSlab(t) + wat : "");
});
shot("43", 97.02, 100.63, 300, (t) => {
  const c = { ...NU.cam.window, z: lerp(2.2, 2.4, e(97.02, 100.63, t)) }, s = nuNight(t, c, { ...nuOpen, hand: 1 });
  let d = "";
  DRIPS.forEach((q, i) => { const u = (t - q) / 0.8, X = -1.1 + 0.18 * (i % 3), p0 = L.P(c, X, 0.85, 4.3), p1 = L.P(c, X, 0.02, 4.25); if (u > -0.05 && u < 1.0) d += LL.drop(p0.x, p0.y, p1.y, Math.max(0, u), p0.s / 700); const r = lin(q + 0.8, q + 1.6, t); if (r > 0 && r < 1) d += ring(p1.x, p1.y, 36 * r, 0.5 * (1 - r), 0.3); });
  return s.back + d + s.front;
});
shot("44", 100.63, 102.36, 400, (t) => {
  const E = e(100.63, 102.36, t), c = { ...NU.cam.wide, x: lerp(0.02, 0.08, E), z: lerp(1.0, 1.35, E) }, s = nuNight(t, c, { ...nuOpen, prints: 1, hand: 1, hallLight: 0.3 });
  return s.back + s.front;
});
shot("45", 102.36, 105.25, 400, (t) => {
  const c = { ...NU.cam.crib, z: lerp(2.85, 2.95, e(102.36, 105.25, t)) }, s = nuNight(t, c, { open: 1, wet: 1, rain: 1, puddle: 1, hand: 1, blow: 0.6, baby: 0 });
  const Cr = NU.crib, bp = L.P(c, Cr.x0 + 0.62, Cr.yM + 0.03, (Cr.z0 + Cr.z1) / 2), k2 = bp.s / 100, rot = -3 * e(103.88, 104.38, t);
  const baby = `<g transform="rotate(${n(rot)} ${n(bp.x)} ${n(bp.y)})">${LL.baby(bp.x, bp.y, k2, { pose: "crib", t })}</g>`;
  const sp = L.P(c, lerp(-1.2, 0.2, e(102.36, 102.96, t)), 0.003, 3.55);
  const shadow = `<ellipse cx="${n(sp.x)}" cy="${n(sp.y)}" rx="${n(sp.s * 0.9)}" ry="${n(sp.s * 0.5)}" fill="url(#softl)" opacity="${(0.9 * e(102.36, 102.96, t)).toFixed(3)}"/>`;
  const crawl = [0, 1, 2].map((i) => { const u = (t * 0.35 + i / 3) % 1; return `<path d="M${n(bp.x - 160 + u * 320)},${n(bp.y - 60)} l-30,120" stroke="#cfe0f4" stroke-width="${n(2 * k2 * 3)}" opacity="${n(0.12 * Math.sin(u * Math.PI))}" stroke-linecap="round"/>`; }).join("");
  return s.back + baby + crawl + shadow + s.front;
});
const c46 = (E, z0, z1, x0 = 0.25, x1 = 0.25, y0 = 1.36, y1 = 1.36) => ({ ...NU.cam.hand, x: lerp(x0, x1, E), y: lerp(y0, y1, E), z: lerp(z0, z1, E) });
shot("46", 105.25, 108.85, 400, (t) => { const s = nuHand(t, c46(e(105.25, 108.85, t), 3.0, 3.25), { printRake: lin(107.18, 108.64, t), printDrop: 1 }); return s.back + s.front; });
shot("47", 108.85, 110.39, 400, (t) => {
  LL.mood("nv"); const c = c46(e(108.85, 110.39, t), 3.25, 3.32), id = "rc" + Math.floor(t * 12);
  const s = LL.nursery(c, t, { open: 1, wet: 1, rain: 1, hand: 1, puddle: 1, prints: 1, hallLight: 0.9, rosaryWarm: 1, rosaryK: 1.2, printRake: 1, printDrop: 1, nv: 1, herHand: { back: lerp(0.04, 0.12, e(108.95, 110.35, t)), peel: e(108.95, 109.95, t) } });
  const fx = `<defs><pattern id="${id}s" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="#000" opacity="0.32"/></pattern><filter id="${id}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="${Math.floor(t * 12) % 97}"/><feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 1  0 0 0 0 0.65  0 0 0 1.6 -0.75"/></filter></defs><rect width="${W}" height="${H}" fill="url(#${id}s)"/><rect width="${W}" height="${H}" filter="url(#${id}n)" opacity="0.5" style="mix-blend-mode:screen"/>`;
  return `<g filter="url(#nvf)">${s.back}${s.front}</g>` + fx;
});
shot("48", 110.39, 112.46, 400, (t) => { const s = nuHand(t, c46(e(110.39, 112.46, t), 3.32, 3.45, 0.25, 0.32), { printRake: 1, printDrop: 1 }); return s.back + s.front; });
shot("49", 112.46, 117.12, 300, (t, x) => {
  LL.mood("dawn"); const c = { x: 0.1, y: 1.1, z: lerp(1.6, 1.75, e(112.46, 117.12, t)), h0: 900 }, s = LL.nursery(c, t, { open: 0.15, wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
  const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [-4, -32], far: [30, -30] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, blink: blinkAmt(t, [114.0, 116.2]), rosary: t >= 115.0 ? e(115.00, 116.87, t) : undefined }, t);
  const u = lin(112.46, 113.76, t), MX = lerp(-0.9, -0.32, u), st = { X: MX, Z: 3.22, dir: 1 }, rest = [[30, -92], [36, -94]];
  const w = m.rosaryGrip ? e(114.7, 115.0, t) : 0, gr = m.rosaryGrip ? [LL.localOf(c, st, { x: m.rosaryGrip[0].x, y: m.rosaryGrip[0].y }), LL.localOf(c, st, { x: m.rosaryGrip[1].x, y: m.rosaryGrip[1].y })] : rest;
  const hh = [0, 1].map((i) => [lerp(rest[i][0], gr[i][0], w), lerp(rest[i][1], gr[i][1], w)]);
  const mo = LL.mom(c, { ...st, coat: 1, clutch: 0, rosary: 0, walk: u < 1 ? MX + 0.9 : undefined, lean: 8, hands: { near: hh[0], far: hh[1] }, worry: 0.9, look: 0.5, lookY: 0.6, tilt: 10 }, t);
  x.faces.push(m.face); if (mo.face.x >= 0.8 * mo.face.r) x.faces.push(mo.face); return s.back + s.front + m.svg + mo.svg;
});
shot("50", 117.12, 120.20, 300, (t, x) => {
  LL.mood("dawn"); const c = { x: -0.12, y: 1.5, z: lerp(2.4, 2.55, e(117.12, 120.2, t)), h0: 820 }, s = LL.nursery(c, t, { open: 0.15, blow: 0.3 * e(118.8, 119.6, t), wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
  const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [-4, -32], far: [30, -30] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, blink: blinkAmt(t, [118.4]), rosary: 1 }, t);
  const g = e(119.60, 120.10, t), mo = LL.mom(c, { X: -0.32, Z: 3.22, dir: 1, coat: 1, clutch: 0, rosary: 0, talk: talk("L28", t), lean: 4 * e(119.29, 119.6, t), hands: { near: [30, -92], far: [36, -94] }, worry: 0.9, look: lerp(0.5, -0.8, g), lookY: lerp(0.6, 0.3, g), tilt: 10 }, t);
  x.faces.push(m.face, mo.face); return s.back + s.front + m.svg + mo.svg;
});
shot("51", 120.20, 124.60, 400, (t, x) => {
  LL.mood("night"); const c = { ...LV.cam.wide, z: lerp(-0.4, -0.1, e(120.2, 124.6, t)) }, picked = t >= 124.16;
  const s = LL.living(c, t, { tree: 1, rain: 0.6, monitor: picked ? 0 : 1, monitorOnArm: picked ? 0 : 1, nvState: "empty", bars: 0.4 + 0.15 * Math.sin(3 * t) });
  const st = { ...LV.me, dir: 1, sit: 1 }, mp = L.P(c, LV.monitor.X, LV.couch.arm + 0.12, LV.monitor.Z), tgt = LL.localOf(c, st, mp);
  const reach = e(123.76, 124.16, t), back = e(124.16, 124.6, t), far = [lerp(36, tgt[0], reach) + (30 - tgt[0]) * back * 0, lerp(-64, tgt[1], reach)];
  const fh = picked ? [lerp(tgt[0], 30, back), lerp(tgt[1], -60, back)] : far;
  const m = LL.me(c, { ...st, lean: 4 * e(120.8, 121.4, t), look: 0.6, rosary: 1, hands: { near: [16, -60], far: fh } }, t);
  let pu = ""; if (picked) { const d = LV && m.p ? 1 : 1, fx = m.p.x + fh[0] * m.k, fy = m.p.y + fh[1] * m.k; pu = LL.parentUnit(fx, fy, mp.s / 100, { screen: LL.nvScreen(t, { state: "empty" }), on: 1, bars: 0.4, rot: -6, hand: 1, glow: 1 }).svg; }
  x.faces.push(m.face); return s.back + m.svg + pu + s.front;
});
shot("52", 124.60, 127.19, 330, (t) => {
  const c = { ...NU.cam.window, z: lerp(2.2, 2.4, e(124.6, 127.19, t)) }, s = nuNight(t, c, { open: 0, rain: 1, heater: 0.4, nightlight: 1 }); let g = "";
  const wn = NU.window, wy = L.P(c, -0.925, wn.y0 + 0.24, NU.z).y;
  for (let i = 0; i < 3; i++) { const u = lin(126.04 + 0.3 * i, 126.04 + 0.3 * i + 0.9, t); if (u > 0 && u < 1) { const p0 = L.P(c, wn.x0 + 0.08, 0, NU.z), p1 = L.P(c, wn.x1 - 0.08, 0, NU.z), x0 = lerp(p0.x, p1.x, u); g += `<path d="M${n(x0 - 40)},${n(wy)} l80,0" stroke="#dfeaff" stroke-width="2" stroke-linecap="round" opacity="${n(0.5 * Math.sin(u * Math.PI))}"/>`; } }
  return s.back + g + s.front;
});
shot("53", 127.19, 130.07, 330, (t, x) => {
  const off = e(129.05, 129.45, t), E = e(127.19, 130.07, t);
  LL.mood("night"); const c = { x: -0.12, y: 1.22, z: lerp(3.80, 3.92, E), h0: 760 }, s = LL.living(c, t, { tree: 0.55, rain: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.1, lookY: 0.95, worry: 0.9, shock: lerp(0.1, 0.3, off), glow: { x: 9, y: -140, r: 26, a: lerp(0.7, 0.08, off) }, eyeGlint: off < 0.5 ? eyeG : { kind: "dots" }, rosary: 1, hands: { far: [30, -68], near: [20, -70] } }, t);
  x.faces.push(m.face);
  const pu = LL.parentUnit(m.hand.x + 30, m.hand.y - 40, 22, { screen: LL.nvScreen(t, { state: "empty", feed: 1 - off }), on: 1 - off, bars: lerp(0.6, 0, e(129.05, 129.20, t)), power: 1, rot: -10, hand: 1, sleeve: 1 }).svg;
  return s.back + rect(0.4, "#020308") + m.svg + s.front + pu;
});
SHOTS.forEach((s, i) => { s.i = i; });
const shotAt = (T) => { let s = SHOTS[0]; for (const q of SHOTS) if (T >= q.t0 - 1e-9) s = q; return s; };

// ---------------------------------------------------------------- the short cut: windows of the long timeline (SHOTS.md v4 "SHORT cut")
export const SEGS = [[0, 3.70], [3.75, 6.75], [6.75, 10.26], [16.11, 17.41], [17.41, 20.67], [20.67, 24.18], [30.85, 33.60], [34.00, 36.83], [36.83, 39.63], [41.24, 42.48], [42.58, 43.76], [68.95, 71.98], [73.65, 75.87], [75.87, 78.59], [78.79, 81.45], [83.40, 87.37], [87.37, 88.17], [88.17, 91.83], [91.83, 93.05], [95.39, 96.82], [102.51, 104.95], [106.94, 108.85], [108.85, 110.39], [110.39, 112.26], [117.22, 119.90], [120.65, 124.45], [127.49, 130.07]];
// frame-accurate: each window is round(len * 30) frames starting at round(a * 30)
export const SEGF = (() => { let at = 0; return SEGS.map(([a, b]) => { const f0 = Math.round(a * FPS), nf = Math.round((b - a) * FPS), r = { a, b, f0, nf, at }; at += nf; return r; }); })();
export const SHORT_FRAMES = SEGF.reduce((a, s) => a + s.nf, 0), SHORT_DUR = SHORT_FRAMES / FPS;
export const longT = (sf) => { for (const s of SEGF) if (sf >= s.at && sf < s.at + s.nf) return (s.f0 + sf - s.at) / FPS; return DUR - 1e-3; };
export const shortT = (T) => { for (const s of SEGF) { const t0 = s.f0 / FPS, t1 = (s.f0 + s.nf) / FPS; if (T >= t0 - 1e-6 && T < t1 - 1e-6) return (s.at + (T * FPS - s.f0)) / FPS; } return null; };

// ---------------------------------------------------------------- captions: house style of the 1M-hit shorts (big bold white, one orange key word)
const OPT = { keyColor: "#ff8a2a", maxFs: 112, width: 940, wrapAt: 14, reveal: true, trial: true, stroke: "#000000" };
function layout(ph) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len));
  const cap = rows.length > 1 ? 82 : OPT.maxFs, fs = Math.min(cap, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  return { rows: rows.length, fs, w: mx * fs * 0.6 + 24, h: rows.length * fs * 1.08 + 12 };
}
// the phrase on screen at long time T (or null): from its first word to the next phrase / 0.45 s after its last word
function capAt(T, S = false) {
  let hit = null;
  for (const id of ORDER) {
    const ln = LINE[id]; if (T < ln.at - 0.1 || T > ln.end + 1.0) continue;
    if (S && !SHORT_LINES.includes(id)) continue;
    { const sh = shotAt(T); if (sh.t0 >= ln.end - 1e-6 && T >= sh.t0) continue; }   // a caption never survives into a shot that began after its line ended
    const u = T - ln.at; let pi = -1;
    ln.phrases.forEach((p, i) => { if (u >= p.at - 0.04) pi = i; });
    if (pi < 0) continue;
    const p = ln.phrases[pi], nxt = ln.phrases[pi + 1], last = p.ws[p.ws.length - 1][2];
    if (S && SHORT_FROM[id] != null && ln.at + p.at < SHORT_FROM[id] - 0.06) continue;
    if (u > last + 0.45 && !(nxt && u >= nxt.at - 0.04)) continue;
    hit = { ln, pi, p, u };
  }
  return hit;
}
// "-" shots (cap 0) keep the band of the shot before them (the line started there)
function capY(T, ph) { let i = shotAt(T).i; while (i > 0 && !SHOTS[i].cap) i--; return SHOTS[i].cap || 150; }
export function captionAt(T, S = false) {
  const h = capAt(T, S); if (!h) return { svg: "", box: null, line: null };
  const lo = layout(h.p), y = capY(T), italic = h.ln.id === "L33";
  const svg = captionSvg([h.p], h.u, { ...OPT, y, italic, maxFs: lo.fs });
  return { svg, box: { x0: 540 - lo.w / 2, x1: 540 + lo.w / 2, y0: y - lo.h / 2, y1: y + lo.h / 2 }, line: h.ln.id };
}

// ---------------------------------------------------------------- frames
export function pic(T, S = false) {
  L.resetIds(); LL.resetIds();
  const s = shotAt(Math.min(T, DUR - 1e-6)), ctx = { faces: [] };
  const body = s.fn(T, ctx), noGrade = ["02", "16", "25", "29", "34", "35", "36", "37", "47"].includes(s.id);
  return { svg: svgDoc(body, !noGrade), faces: ctx.faces, shot: s.id };
}
export function draw(T, S = false) { const p = pic(T, S); return p.svg.replace(/<\/svg>$/, "") + captionAt(T, S).svg + "</svg>"; }
export const capOnly = (T, S = false) => { const c = captionAt(T, S).svg; return c ? `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${c}</svg>` : ""; };
export function probe(T) {
  const p = pic(T), c = captionAt(T);
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption: c.box, captionLine: c.line };
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// for tools/svg2d/strips.mjs (Sol package): shot timeline + the spoken lines
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.t0, end: s.t1 }));
export const TL_LINES = SPEC.lines.map(([id, who, text]) => ({ id, who, text }));
