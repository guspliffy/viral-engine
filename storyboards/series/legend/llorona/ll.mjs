// Legend: La Llorona "the baby monitor", code-drawn ROUGH DRAFT 3 (shot list: SHOTS.md v6, lines: lines.json v6, music: SOL-MUSIC.md).
// Two cuts with their OWN timelines (SHOTS.md "long [S short]"): the LONG cut is draw(T) (77.58 s at 1x), the SHORT cut is draw(T, true)
// (63.13 s at 1x). Every shot is written once; an event time that differs between the cuts is x.a(long, short). The delivered files
// are then sped up 1.12x as a whole. Deterministic: no Math.random, no clock. No lettering except the captions.
//   node storyboards/series/legend/llorona/ll-still.mjs <outdir> <T1,T2,...> [--short]
//   node storyboards/series/legend/llorona/ll-render.mjs ...   (sharded frame render)
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as LL from "../../../../tools/svg2d/lib/legend-llorona.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, blinkAmt, n } = L;

export const W = 1080, H = 1920, FPS = 30, DUR = 77.58, SHORT_DUR = 63.13, SHORT_FRAMES = Math.round(SHORT_DUR * FPS);
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const SPEC = JSON.parse(readFileSync("storyboards/series/legend/llorona/lines.json", "utf8"));
// the takes: out/legend-llorona/vo-v6/<id>, plus L20 and L33 from out/legend-llorona/vo/
const voFor = (id) => (id === "L20" || id === "L33" ? "out/legend-llorona/vo" : "out/legend-llorona/vo-v6");
const lin = (a, b, t) => clamp((t - a) / (b - a));
const e = (a, b, t) => { const u = lin(a, b, t); return u * u * (3 - 2 * u); };
const NU = LL.NURSERY, LV = LL.LIVING;

// ---------------------------------------------------------------- lines: start = first sound of the take (SHOTS.md v6 "Line timing", per cut)
const START_L = { L01: 0.30, L02: 3.85, L03: 6.58, L05: 10.69, L32: 13.75, L12: 16.34, L14: 22.50, L33: 25.47, L15: 27.49, L18: 30.89, L36: 36.21, L20: 40.30, L21: 41.10, L37: 43.97, L38: 47.54, L39: 50.43, L40: 52.55, L41: 55.12, L42: 57.09, L25: 60.06, L26: 61.82, L27: 65.54, L28: 69.03, L29: 71.44, L31: 75.10 };
const START_S = { L01: 0.30, L02: 3.80, L03: 6.48, L05: 10.54, L12: 13.60, L14: 19.71, L33: 22.59, L18: 24.40, L36: 29.63, L20: 33.51, L21: 34.27, L37: 37.09, L38: 40.51, L39: 43.20, L40: 44.60, L41: 47.17, L42: 49.08, L25: 51.75, L26: 53.36, L29: 57.08, L31: 60.64 };
export const SILENT_SHORT = ["L39"];   // picture only in the short: no VO, no caption
// captions: 1-3 words per phrase, one key word per phrase in orange (*word*), phrases split with |
const CAPS = {
  L01: "The *quieter*|the *crying...*|the *closer*|she *is.*",
  L02: "In *Mexico,*|they *call* her|*La Llorona.*",
  L03: "Last *Christmas,*|*Mom* left me|*alone* with|my baby *brother.*",
  L05: "*Lock* his|*window.*|Keep *Grandma's*|*rosary* on his|*crib.*",
  L32: "She's *still* looking|for her *boys,*|*mijo.*",
  L12: "His *room* was|*roasting.*|So I *cracked*|his *window.*|The *wash* behind|our *house* was|already *flooding.*",
  L14: "At *midnight,*|a *woman*|*cried* through|the *monitor.*",
  L33: "*Ay...*|mis *hijos...*",
  L15: "I turned the|*volume* up.|The *crying*|got *quieter.*",
  L18: "*Wet* footprints.|From the *window*|to his *crib.*|*One* was still|*filling* with|*water.*",
  L36: "She was *bent*|over *him.*|Then she *looked*|*straight* into|the *camera.*",
  L20: "I *ran.*",
  L21: "The *closer* I got,|the *fainter*|she *sounded.*",
  L37: "At his *door,*|the *crying*|*stopped.*",
  L38: "She was *in*|the *room.*|*Water* dripped|onto his *blanket.*",
  L39: "Her *fingers* were|*inches* from|his *face.*",
  L40: "I *pulled* Grandma's|*beads* between|*them.*",
  L41: "Her *scream*|sounded *miles* away.",
  L42: "She *went* out|the *window*|and into|the *flood.*",
  L25: "He was *still*|*asleep.*",
  L26: "Her *handprint*|was still|on the *rail.*|Right up|to the *beads.*",
  L27: "*Mom* put the|*rosary* around|my *neck.*",
  L28: "Now *she* knows|who *opened* it.",
  L29: "*Tonight,* I'm|*babysitting* again.|I *locked*|the *window.*",
  L31: "And the *monitor*|just went|*quiet.*",
};
function readWavDur(p) { const b = readFileSync(p); let o = 12, sr = 44100, nb = 0; while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { nb = sz; break; } o += 8 + sz + (sz & 1); } return nb / 2 / sr; }
function buildLines(START) {
  const LN = {}, order = [];
  for (const [id, who, text] of SPEC.lines) {
    if (START[id] == null || (START === START_S && SILENT_SHORT.includes(id))) continue;
    const heard = JSON.parse(readFileSync(`${voFor(id)}/${id}.words.json`, "utf8"));
    const at = START[id], cap = CAPS[id], plain = cap.replace(/\*/g, ""), ws = text.split(/\s+/), words = align(ws, heard);
    const capWords = cap.replace(/\|/g, " ").split(/\s+/), wl = plain.replace(/\|/g, " ").split(/\s+/);
    if (wl.length !== ws.length) throw new Error(`caption words ${id}: ${wl.length} vs ${ws.length}: ${plain}`);
    const disp = words.map((w, i) => [wl[i], w[1], w[2], /\*/.test(capWords[i])]);
    const ph = phrases(disp, plain.replace(/\|/g, " "), plain);
    LN[id] = { id, who, text, at, words: disp, phrases: ph, wend: heard[heard.length - 1][2], dur: readWavDur(`${voFor(id)}/${id}.wav`), src: `${voFor(id)}/${id}.wav` };
    LN[id].end = at + LN[id].wend; order.push(id);
  }
  for (let i = 1; i < order.length; i++) if (LN[order[i]].at < LN[order[i - 1]].end) throw new Error("voices overlap at " + order[i] + " " + LN[order[i]].at + " < " + LN[order[i - 1]].end);
  return { LN, order };
}
const BL = buildLines(START_L), BS = buildLines(START_S);
export const LINE = BL.LN, ORDER = BL.order, LINE_S = BS.LN, ORDER_S = BS.order;
export const LINES_OF = (S) => (S ? LINE_S : LINE), ORDER_OF = (S) => (S ? ORDER_S : ORDER);

// ---------------------------------------------------------------- shared pieces
const svgDoc = (b, grade = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LL.defs()}${b}${grade ? LL.grade() : ""}${LL.vignette()}</svg>`;
const box = (x, y, w, h, inner, vbw = W, vbh = H) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vbw} ${vbh}" preserveAspectRatio="xMidYMid slice" overflow="hidden">${inner}</svg>`;
const bokeh = () => [[90, 120, 34], [250, 60, 26], [880, 90, 30], [1010, 210, 22], [700, 40, 20], [160, 260, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ffb347", "#ff7a5a", "#ffd27a"][i % 3]}" opacity="0.25" filter="url(#lblur)"/>`).join("");
const rect = (a, f = "#000") => `<rect width="${W}" height="${H}" fill="${f}" opacity="${a}"/>`;
const ring = (x, y, r, a, sq = 0.3, col = "#dfeaff") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * sq)}" fill="none" stroke="${col}" stroke-width="3" opacity="${a.toFixed(3)}"/>`;
const sob = (t) => 0.5 + 0.5 * Math.sin(t * 5.2);   // the sob pulse (picture clock)
// UNIT: the parent unit in my hand (grip + bezel), the dark living room behind (frame 0 framing)
function unit(t, k, scr, bars, rot, tp = 0) {
  LL.mood("night"); const c = LL.LIVTV.cam.pov, s = LL.livingTV(c, t, { tree: 1, hall: 1 });
  return s.back + rect(0.45) + bokeh() + LL.parentUnit(552, 830, k, { screen: scr, on: 1, bars, rot, glow: 1, dim: 1, hand: 1, thumbPress: tp }).svg;
}
// NVFULL: the night-vision picture alone, full width, black bar above for the caption; (fx, fy) = a point of the feed the push is centred on
function nvFull(s, scr, fx = 0.5, fy = 0.5) {
  const x = clamp(540 - fx * 1080 * s, 1080 - 1080 * s, 0), y = 960 - 724 * s;
  return `<rect width="${W}" height="${H}" fill="#050806"/>` + box(x, y, 1080 * s, 1448 * s, scr, LL.NV_W, LL.NV_H);
}
// my forearm in a maroon cuff coming in from (x0, y0) to a hand at (x1, y1), w px wide
function arm(x0, y0, x1, y1, w) {
  const a = Math.atan2(y1 - y0, x1 - x0), px = Math.cos(a), py = Math.sin(a);
  return `<path d="M${n(x0)},${n(y0)} L${n(x1 - px * w * 0.5)},${n(y1 - py * w * 0.5)}" stroke="#8a2e3a" stroke-width="${n(w)}" fill="none"/><path d="M${n(x1 - px * w * 0.9 - py * w * 0.5)},${n(y1 - py * w * 0.9 + px * w * 0.5)} L${n(x1 - px * w * 0.9 + py * w * 0.5)},${n(y1 - py * w * 0.9 - px * w * 0.5)}" stroke="#5e1c28" stroke-width="${n(w * 0.16)}"/>` +
    `<ellipse cx="${n(x1)}" cy="${n(y1)}" rx="${n(w * 0.5)}" ry="${n(w * 0.62)}" fill="#c48a5e" stroke="#1a1328" stroke-width="2" transform="rotate(${n(a * 180 / Math.PI)} ${n(x1)} ${n(y1)})"/>` +
    `<ellipse cx="${n(x1 + px * w * 0.42)}" cy="${n(y1 + py * w * 0.42)}" rx="${n(w * 0.34)}" ry="${n(w * 0.45)}" fill="#c48a5e" stroke="#1a1328" stroke-width="2" transform="rotate(${n(a * 180 / Math.PI)} ${n(x1 + px * w * 0.42)} ${n(y1 + py * w * 0.42)})"/>`;
}
// the yard with her in the flood (SHOTS v6): she goes through LL.wade (waterline, wake, reflection in bands); sink = metres below her walking depth
function wash(t, c, X, walk, extra = {}, sink = 0) {
  LL.mood("night"); const s = LL.yard(c, t, { water: 1, rain: 1, night: 1 }), Zh = LL.YARD.her.Z;
  const her = LL.llorona(c, { X, Y: -LL.YARD.depth - sink, Z: Zh, dir: 1, pose: "walk", walk, glow: 1, groundY: 0, ...extra }, t).svg;
  const w = LL.wade(c, her, { X, Z: Zh, Y: -LL.YARD.depth + 0.75, walk, dir: 1, reflect: 1 }, t);
  return s.back + s.wash + w + s.ground + s.props;
}
// the lib draws the heater BEFORE the curtain, so at the heater-close framing the curtain hides it: draw it again in front (same shapes)
function heaterFront(c, hh, t) {
  const Wn = NU.window, p = L.P(c, Wn.x0 - 0.3, 0, NU.z - 0.25), k = p.s, x = (u) => p.x + u * k, y = (v) => p.y - v * k, r = (a, b, c2, d) => `M${n(x(a))},${n(y(b))} L${n(x(c2))},${n(y(b))} L${n(x(c2))},${n(y(d))} L${n(x(a))},${n(y(d))} Z`;
  const lw = Math.max(1.5, k * 0.008); let g = LL.pool(x(0), y(0.2), [k * 0.9, k * 0.55, k * 0.3], LL.LIGHT.heater, [0.06, 0.08, 0.1].map((a) => a * hh), 13, 0.8);
  g += `<path d="${r(-0.16, 0.02, 0.16, 0.46)}" fill="#7a7e94" stroke="#1a1328" stroke-width="${n(lw)}" stroke-linejoin="round"/><path d="${r(-0.12, 0.08, 0.12, 0.38)}" fill="${L.mix("#2a1e24", "#ff7a2a", 0.85 * hh)}" stroke="#1a1328" stroke-width="${n(lw * 0.8)}"/>`;
  for (let i = 1; i < 7; i++) g += `<path d="M${n(x(-0.12))},${n(y(0.08 + i * 0.043))} L${n(x(0.12))},${n(y(0.08 + i * 0.043))}" stroke="${L.mix("#5a2a1a", "#ffd08a", hh * 0.7)}" stroke-width="${n(Math.max(1, k * 0.006))}"/>`;
  // two heat-wave lines rising off the grille (seeded on t)
  for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i * 0.5) % 1, x0 = x(-0.05 + 0.1 * i), y0 = y(0.46 + 0.3 * u); g += `<path d="M${n(x0)},${n(y0)} q${n(k * 0.03)},${n(-k * 0.05)} 0,${n(-k * 0.1)} q${n(-k * 0.03)},${n(-k * 0.05)} 0,${n(-k * 0.1)}" stroke="#ffd9a0" stroke-width="${n(Math.max(2, k * 0.008))}" fill="none" opacity="${n(0.35 * Math.sin(u * Math.PI))}" stroke-linecap="round"/>`; }
  return g + `<ellipse cx="${n(x(0.1))}" cy="${n(y(0.42))}" rx="${n(k * 0.012)}" ry="${n(k * 0.012)}" fill="#ff4a3a"/>`;
}
// the closed door filling the frame (the hall's six panels), hinged at the left edge, swinging open: a = 0..1
function doorSlab(a) {
  const w = W * Math.cos(1.4 * a), sx = w / W, dc = "#f0ece4", pc = "#e2ded6";
  let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="${dc}"/>`;
  [[0.07, 0.31], [0.36, 0.64], [0.69, 0.93]].forEach(([y0, y1]) => { [[0.12, 0.47], [0.53, 0.88]].forEach(([u0, u1]) => { g += `<rect x="${u0 * W}" y="${y0 * H}" width="${(u1 - u0) * W}" height="${(y1 - y0) * H}" fill="${pc}" stroke="#8a8478" stroke-width="5"/>`; }); });
  g += `<circle cx="${W * 0.88}" cy="${H * 0.5}" r="30" fill="#c8a060" stroke="#6a5030" stroke-width="5"/>`;
  return `<g transform="scale(${n(sx)},1)">${g}</g><rect x="0" y="0" width="${n(w)}" height="${H}" fill="#06080c" opacity="0.5"/><rect x="${n(w - 5)}" y="0" width="5" height="${H}" fill="#14100c"/>`;
}

// ---------------------------------------------------------------- the 28 shots: shot(id, long t0, t1, short t0, t1 (null = long only), cap y, fn(t, x))
// t is the time of the cut being drawn; x = { faces, S, a(long, short), t0, t1, E(t) = smoothstep over the shot, talk(id, t) }
export const SHOTS = [];
const shot = (id, l0, l1, s0, s1, cap, fn) => SHOTS.push({ id, l0, l1, s0, s1, cap, fn });
const nuNight = (t, c, o = {}) => { LL.mood("night"); return LL.nursery(c, t, { open: 0, rain: 1, heater: 1, nightlight: 1, ...o }); };
const nuOpen = { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1 };
const pulse3 = (t, qs, w = 0.25) => qs.some((q) => t >= q && t < q + w);
// the real room with her at the crib: room.back, her back, room.front, her front
const crib = (t, c, o, ho) => { LL.mood("night"); const r = LL.nursery(c, t, { ...nuOpen, prints: 1, heater: 1, nightlight: 0.3, hallKey: 1, rim: 1, ...o }), h = LL.lloronaCrib(c, t, ho); return r.back + h.back + r.front + h.front; };

shot("01", 0.00, 6.43, 0.00, 6.33, 200, (t, x) => {
  const a = x.a;
  return unit(t, lerp(90, 96, x.E(t)), LL.nvScreen(t, { state: "reach", u: e(0.30, 1.68, t) + 0.15 * e(a(3.85, 3.80), a(6.13, 6.08), t) }), lerp(3.2, 0.6, e(0.49, 2.86, t)) + 0.15 * Math.sin(7 * t), -3.5 + 0.4 * Math.sin(1.3 * t));
});
shot("02", 6.43, 11.65, 6.33, 11.50, 330, (t, x) => {
  const a = x.a; LL.mood("day"); const c = { x: -0.5, y: 1.3, z: lerp(2.0, 2.2, x.E(t)), h0: 1000 }, s = LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { X: -0.6, Z: 3.9, dir: 1, hold: "baby", crouch: 0.06 + 0.05 * Math.sin(10 * t), hands: { near: [12, -112], far: [8, -124] }, smile: 0.7, look: 0.2, tilt: -5 + 3 * Math.sin(1.6 * t), blink: blinkAmt(t, [a(7.6, 7.5), a(9.7, 9.6)]) }, t);
  const turn = e(a(8.34, 8.23), a(8.74, 8.63), t), pt = e(a(10.69, 10.54), a(11.09, 10.94), t);
  const mo = LL.mom(c, { X: -0.2, Z: 4.25, dir: -1, coat: 1, lean: 8 * (1 - turn) * e(a(7.2, 7.1), a(7.8, 7.7), t), look: lerp(0.6, -0.4, turn), worry: lerp(0.5, 0.8, pt), point: pt, hands: { near: [lerp(10, -56, pt), lerp(-98, -124, pt)], far: [14, -96] }, talk: x.talk("L05", t) }, t);
  x.faces.push(m.face, mo.face); return s.back + mo.svg + m.svg + s.front;
});
shot("03", 11.65, 16.19, 11.50, 13.45, 400, (t, x) => {
  LL.mood("night"); const E = x.E(t), c = { ...NU.cam.hand, x: lerp(0.25, 0.30, E), y: lerp(1.36, 1.14, E), z: lerp(3.0, 3.22, E) };
  const s = LL.nursery(c, t, { open: 0, rain: 0, hand: 0, prints: 0, heater: 1, nightlight: (0.9 + 0.1 * Math.sin(5 * t)) * (1 - 0.85 * e(14.83, 16.14, t)) + 0.0, rosaryWarm: 1, rosaryK: 1.2 });
  return s.back + s.front;
});
shot("04", 16.19, 17.86, 13.45, 15.12, 400, (t, x) => {
  const hh = lerp(0.8, 1, e(x.a(16.96, 14.22), x.a(17.36, 14.62), t)), c = { x: -1.45, y: 0.75, z: lerp(3.1, 3.3, x.E(t)), h0: 820 }, s = nuNight(t, c, { heater: hh });
  return s.back + s.front + heaterFront(c, hh, t);
});
const zoomAbout = (svg, k, cx, cy) => `<g transform="translate(${n(cx * (1 - k))},${n(cy * (1 - k))}) scale(${n(k)})">${svg}</g>`;
shot("05", 17.86, 19.72, 15.12, 16.98, 400, (t, x) => {
  const a = x.a; LL.mood("night");
  return zoomAbout(LL.sashClose(t, { lift: e(a(18.41, 15.67), a(19.01, 16.27), t), hand: e(a(17.86, 15.12), a(18.16, 15.42), t) }), lerp(1, 1.05, x.E(t)), 540, 1500);
});
shot("06", 19.72, 22.15, 16.98, 19.36, 400, (t, x) => {
  LL.mood("night");
  return zoomAbout(LL.floodScene(t, { fence: 1 }), lerp(1, 1.1, x.E(t)), 540, 900);
});
shot("07", 22.15, 25.27, 19.36, 22.44, 110, (t, x) => {
  const a = x.a; LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0 });
  const b0 = a(22.30, 19.51), b1 = a(24.05, 21.26), bars = (t >= b0 && t < b0 + 0.045) ? 3.5 : (t >= b1 && t < b1 + 0.15) ? 1.6 : 0.6 + 0.25 * Math.sin(9 * t);
  return s.back + rect(0.55) + LL.parentUnit(540, 700, lerp(84, 90, x.E(t)), { screen: LL.nvScreen(t, { state: "empty", cam: NU.cam.corner, meter: bars, lurk: 0.35 }), bars, rot: -3, hand: 0 }).svg;
});
shot("08", 25.27, 27.34, 22.44, 24.25, 150, (t, x) => nvFull(lerp(1.0, 1.03, x.E(t)), LL.nvScreen(t, { state: "empty", cam: NU.cam.corner, blow: 0.22, lurk: 0.35 * (1 - e(x.t1 - 0.5, x.t1 - 0.05, t)), meter: 1.2 + 0.6 * sob(t) })));
shot("09", 27.34, 30.74, null, null, 200, (t, x) => {
  const press = e(28.24, 28.34, t), sink = e(29.79, 30.39, t), bars = lerp(1.2, 3.5, press) * (1 - sink) + 0.6 * sink * (1) + (sink > 0 ? (3.5 - 3.5) * 0 : 0);
  const b = sink > 0 ? lerp(3.5, 0.6, sink) : lerp(1.2, 3.5, press);
  return unit(t, lerp(88, 94, x.E(t)), LL.nvScreen(t, { state: "empty", meter: b }), b, -3.5, e(28.12, 28.26, t) - e(28.46, 28.62, t) + e(29.66, 29.78, t) - e(30.0, 30.12, t));
});
shot("10", 30.74, 34.58, 24.25, 28.10, 150, (t, x) => { const a = x.a; return nvFull(lerp(1.0, 1.06, x.E(t)), LL.nvScreen(t, { state: "prints", prints: lerp(1 / 6, 1, e(a(32.38, 25.90), a(33.81, 27.33), t)), printFill: e(a(33.2, 26.7), a(36.2, 29.6), t) })); });
shot("11", 34.58, 36.11, 28.10, 29.53, 150, (t, x) => {
  const a = x.a, st = lin(a(35.91, 29.43), a(36.41, 29.83), t) * 0.1, pf = e(a(33.2, 26.7), a(36.2, 29.6), t);
  return nvFull(lerp(1.06, 1.12, x.E(t)), LL.nvScreen(t, st > 0 ? { state: "step", u: st, prints: 1, printFill: pf } : { state: "prints", prints: 1, printFill: pf }), 0.35, 0.78);
});
shot("12", 36.11, 37.33, 29.53, 30.75, 150, (t, x) => nvFull(lerp(1.0, 1.04, x.E(t)), LL.nvScreen(t, { state: "bend", tilt: 0, grip: e(x.a(36.77, 30.18), x.a(37.37, 30.78), t) })));
shot("13", 37.33, 39.95, 30.75, 33.36, 150, (t, x) => nvFull(lerp(1.0, 1.12, x.E(t)), LL.nvScreen(t, { state: "close", u: e(x.a(38.31, 31.73), x.a(39.50, 32.91), t) })));
shot("14", 39.95, 40.90, 33.36, 34.12, 400, (t, x) => {
  LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0, conchas: 0 });
  const u = lin(x.t0 + 0.3, x.t1, t), X = lerp(LV.me.X, -0.55, u), st = { ...LV.me, X, dir: -1, sit: 1 - e(x.t0, x.t0 + 0.3, t), look: 0.5, hands: { near: [16, -96] } };
  if (u > 0) st.run = LV.me.X - X;
  const m = LL.me(c, st, t); x.faces.push(m.face);
  return s.back + m.svg + LL.parentUnit(m.hand.x, m.hand.y, 7, { screen: LL.nvScreen(t, { state: "close", u: 1 }), on: 1, bars: 3, rot: 0, glow: 0.6 }).svg + s.front;
});
// 15 + 16: ONE continuous first-person move (v6e, Jonny): the camera itself rushes down the hall, my hand holds the monitor low at the
// bottom edge; at the door the camera stops close, the hand sets the monitor on the floor, rises from the bottom edge and pushes
// the door, which swings open in perspective onto the nursery.
const hallCam = (t, x, run) => {
  const bob = run ? 1 - e(x.t1 - 0.5, x.t1, t) : 0, u = x.E(t), p = 1 - Math.pow(1 - u, 1.5);
  const ph = 2 * Math.PI * 2.5 * t;
  return { x: 0.012 * bob * Math.sin(ph * 0.5 + 1), y: 1.5 + 0.03 * bob * Math.sin(ph), z: lerp(0.2, 3.8, p), h0: 930 + 8 * bob * Math.sin(ph + 0.6), f: 1500, roll: 0.6 * bob * Math.sin(ph * 0.5) };
};
const rollG = (svg, deg) => `<g transform="rotate(${n(deg)} 540 960)">${svg}</g>`;
shot("15", 40.90, 43.82, 34.12, 36.94, 400, (t, x) => {
  const a = x.a; LL.mood("night"); const c = hallCam(t, x, 1), s = LL.hall(c, t, { under: 1, water: 0.25 });
  const bars = t < a(41.27, 34.44) ? 4 : t < a(42.77, 35.94) ? 3 : t < a(43.34, 36.51) ? 2 : 1, ph = 2 * Math.PI * 2.5 * t, bob = 1 - e(x.t1 - 0.5, x.t1, t);
  const ux = 500 + 6 * bob * Math.sin(ph * 0.5), uy = 1700 + 14 * bob * Math.sin(ph + 0.4);
  const unit = LL.parentUnit(ux, uy, 15, { screen: LL.nvScreen(t, { state: "close", u: 1 }), on: 1, bars, rot: 4, glow: lerp(1, 0.45, x.E(t)) }).svg;
  const hand = LL.meHand(ux + 230, 1985 + 14 * bob * Math.sin(ph + 0.4), 8, 1.1, { curl: 0.9, thumb: 0.3 });
  return rollG(s.back + s.front, c.roll) + unit + hand;
});
shot("16", 43.82, 47.09, 36.94, 40.06, 300, (t, x) => {
  const a = x.a; LL.mood("night"); const cr = e(43.82, 44.7, t);
  const c = { x: 0, y: lerp(1.5, 1.1, cr), z: lerp(3.8, 3.88, x.E(t)), h0: 930, f: 1500 };
  const d0 = a(43.97, 37.09), d1 = a(44.72, 37.84), put = e(d0, d1, t), swing = e(a(46.84, 39.90), a(47.09, 40.06), t), hl = swing;
  const nb = LL.nursery ? crib(t, { x: 0, y: c.y, z: c.z - 6.0, h0: 930, f: 1500 }, { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1, prints: 1, hallLight: hl, hallKey: 1, rim: 1, heater: 1, nightlight: 0.3, blanketWet: 0 }, { grip: 1, drip: 1 }) : "";
  const s = LL.hall(c, t, { under: 1, water: lerp(0.25, 0.6, x.E(t)), swing, beyond: swing > 0 ? nb : "" });
  const fl = L.P(c, 0.12, 0.02, 5.75), bars = lerp(1, 0, e(a(46.01, 39.13), a(46.16, 39.28), t)), kk = fl.s / 100;
  // v6f (Sol r2 #10): the unit travels from the held spot to the floor; my hand carries it, scaled with it, the wrist always at the
  // bottom edge; on landing the base and its shadow sit on the boards, the fingers uncurl and the arm withdraws below the frame
  const ux = lerp(500, fl.x, put), uy = lerp(1700, fl.y - 8 * kk, put), uk = lerp(15, kk, put), hs = uk / 15;
  const shadow = put > 0.2 ? `<ellipse cx="${n(fl.x)}" cy="${n(fl.y + 3)}" rx="${n(9.5 * kk * e(0.2, 0.9, put))}" ry="${n(2.4 * kk * e(0.2, 0.9, put))}" fill="#000000" opacity="${n(0.6 * e(0.2, 0.9, put))}" filter="url(#lblur)"/>` + LL.pool(fl.x, fl.y, [kk * 18, kk * 10], LL.LIGHT.monitor, [0.07 * put, 0.09 * put], 4, 0.3) : "";
  const unit = LL.parentUnit(ux, uy, uk, { screen: LL.nvScreen(t, { state: "close", u: 1 }), on: 1, bars, rot: lerp(4, 0, put), glow: lerp(0.5, 1, put) }).svg;
  const away = e(d1 + 0.05, d1 + 0.7, t), hp = e(a(45.4, 38.5), a(46.54, 39.66), t);
  let hand = "";
  if (t < d1 + 0.8) hand = LL.meHand(ux + lerp(230, 215, put) * hs, 1985 - 20 * put * 0 + 640 * away, lerp(8, 4, put), lerp(1.1, 1.1, put) * lerp(1, 0.62, put) * lerp(1, 1.7, away), { curl: lerp(0.9, 0.9, e(0, 0.7, put)) * (1 - e(0.05, 0.7, away)), thumb: 0.3 });
  else hand = LL.meHand(lerp(790, 700, hp), lerp(2300, 1420, hp) + 700 * swing, lerp(-12, -4, hp), 0.85, { curl: 0.05, thumb: 0.8 });
  return s.back + s.front + shadow + unit + hand;
});
shot("17", 47.09, 48.57, 40.06, 41.54, 300, (t, x) => {
  const a = x.a, c = { ...NU.cam.door, z: lerp(-0.6, -0.3, x.E(t)) };
  return crib(t, c, { hallLight: 1, hallKey: 1, blanketWet: e(a(48.67, 41.64), a(50.53, 43.50), t) }, { grip: 1, drip: 1 });
});
shot("18", 48.57, 50.28, 41.54, 43.05, 300, (t, x) => {
  const a = x.a, c = { x: 0.49, y: 1.3, z: lerp(2.6, 2.8, x.E(t)), h0: 900, f: 1400 };
  return crib(t, c, { hallLight: 1, blanketWet: e(a(48.67, 41.64), a(50.53, 43.50), t) }, { grip: 1, drip: 1 });
});
shot("19", 50.28, 54.42, 43.05, 46.47, 300, (t, x) => {
  const a = x.a; LL.mood("night");
  return LL.reachClose(t, { reach: e(a(50.28, 43.05), a(52.20, 44.40), t), drip: lin(a(51.28, 43.77), a(52.08, 44.57), t), spot: 0.7 + 0.3 * e(a(51.9, 44.4), a(53.0, 45.3), t), pull: e(a(52.64, 44.69), a(53.39, 45.43), t), taut: e(a(53.65, 45.69), a(54.25, 46.30), t), click: e(a(54.25, 46.30), a(54.29, 46.34), t) - e(a(54.47, 46.52), a(54.77, 46.82), t), t });
});
shot("20", 54.42, 56.99, 46.47, 48.98, 110, (t, x) => {
  const a = x.a; LL.mood("night");
  return zoomAbout(LL.screamClose(t, { jerk: e(a(54.42, 46.47), a(54.50, 46.55), t), scream: e(a(54.42, 46.47), a(54.57, 46.62), t) - 0.6 * e(a(56.34, 48.38), a(57.09, 49.13), t), recoil: e(a(56.03, 48.07), a(57.09, 49.13), t), since: t - x.t0 }), lerp(1, 1.04, x.E(t)), 560, 800);
});
shot("21", 56.99, 58.40, 48.98, 50.39, 300, (t, x) => {
  const a = x.a; LL.mood("night"); const c = { ...NU.cam.window, z: lerp(2.2, 2.5, x.E(t)) }, r = LL.nursery(c, t, { ...nuOpen, heater: 1, rim: 1, blanketWet: 1 });
  const u = 0.35 * lin(a(56.99, 48.98), a(57.80, 49.80), t) + 0.65 * lin(a(57.80, 49.80), a(58.60, 50.59), t);
  return r.back + LL.lloronaExit(c, t, u, { open: 1 }) + r.front;
});
shot("22", 58.40, 59.86, 50.39, 51.55, 400, (t, x) => {
  LL.mood("night");
  return LL.floodScene(t, { fence: 1, fig: 1, sink: e(x.a(58.93, 50.92), x.t1, t), wl: 1240 });
});
shot("23", 59.86, 61.67, 51.55, 53.21, 400, (t, x) => {
  const a = x.a, c = { ...NU.cam.crib, z: lerp(2.85, 2.95, x.E(t)) }; LL.mood("night");
  const s = LL.nursery(c, t, { open: 1, wet: 1, rain: 1, puddle: 1, hand: 1, blow: 0.6, baby: 0, blanketWet: 1, hallKey: 1, heater: 1, nightlight: 1 });
  const Cr = NU.crib, bp = L.P(c, Cr.x0 + 0.62, Cr.yM + 0.03, (Cr.z0 + Cr.z1) / 2), k2 = bp.s / 100, rot = -3 * e(a(60.82, 52.52), a(61.32, 53.02), t);
  const baby = `<g transform="rotate(${n(rot)} ${n(bp.x)} ${n(bp.y)})">${LL.baby(bp.x, bp.y, k2, { pose: "crib", t, wet: 1 })}</g>`;
  const sp = L.P(c, lerp(-1.2, 0.2, e(x.t0, x.t0 + 0.6, t)), 0.003, 3.55);
  const shadow = `<ellipse cx="${n(sp.x)}" cy="${n(sp.y)}" rx="${n(sp.s * 0.9)}" ry="${n(sp.s * 0.5)}" fill="url(#softl)" opacity="${(0.9 * e(x.t0, x.t0 + 0.6, t)).toFixed(3)}"/>`;
  const patch = `<g transform="rotate(${n(rot)} ${n(bp.x)} ${n(bp.y)})"><ellipse cx="${n(bp.x + 3 * k2)}" cy="${n(bp.y + 1.2 * k2)}" rx="${n(8.5 * k2)}" ry="${n(3.6 * k2)}" fill="#18233c" opacity="0.62"/><ellipse cx="${n(bp.x + 1 * k2)}" cy="${n(bp.y + 0.4 * k2)}" rx="${n(3.2 * k2)}" ry="${n(1.0 * k2)}" fill="#cfe4ff" opacity="0.4"/></g>`;   // v6f (Sol r2 #11): the same wet patch beside his cheek, carried from 18/19
  return s.back + baby + patch + shadow + s.front;
});
shot("24", 61.67, 65.39, 53.21, 56.93, 400, (t, x) => {
  const a = x.a; LL.mood("night");
  return LL.printClose(t, { rake: lin(a(61.96, 53.50), a(63.87, 55.41), t), push: e(a(63.82, 55.36), a(64.60, 56.14), t) * 0.85 + 0.15 * x.E(t) });
});
shot("25", 65.39, 68.88, null, null, 300, (t, x) => {
  LL.mood("dawn"); const c = { x: 0.1, y: 1.1, z: lerp(1.6, 1.75, x.E(t)), h0: 900 }, s = LL.nursery(c, t, { open: 0.15, wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
  const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [-4, -32], far: [30, -30] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, blink: blinkAmt(t, [67.0, 68.4]), rosary: t >= 66.45 ? e(66.70, 68.43, t) : undefined }, t);
  const u = lin(65.39, 66.69, t), MX = lerp(-0.9, -0.32, u), st = { X: MX, Z: 3.22, dir: 1 }, rest = [[30, -92], [36, -94]];
  const w = m.rosaryGrip ? e(66.1, 66.5, t) : 0, gr = m.rosaryGrip ? [LL.localOf(c, st, m.rosaryGrip[0]), LL.localOf(c, st, m.rosaryGrip[1])] : rest;
  const hh = [0, 1].map((i) => [lerp(rest[i][0], gr[i][0], w), lerp(rest[i][1], gr[i][1], w)]);
  const mo = LL.mom(c, { ...st, coat: 1, clutch: 0, rosary: 0, walk: u < 1 ? MX + 0.9 : undefined, lean: 8, hands: { near: hh[0], far: hh[1] }, worry: 0.9, look: 0.5, lookY: 0.6, tilt: 10 }, t);
  x.faces.push(m.face); if (mo.face.x >= 0.8 * mo.face.r) x.faces.push(mo.face); return s.back + s.front + m.svg + mo.svg;
});
shot("26", 68.88, 71.29, null, null, 300, (t, x) => {
  LL.mood("dawn"); const c = { x: -0.12, y: 1.5, z: lerp(2.4, 2.55, x.E(t)), h0: 820 }, s = LL.nursery(c, t, { open: 0.15, blow: 0.3 * e(70.0, 70.8, t), wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
  const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [-4, -32], far: [30, -30] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, rosary: 1 }, t);
  const g = e(70.44, 70.94, t), mo = LL.mom(c, { X: -0.32, Z: 3.22, dir: 1, coat: 1, clutch: 0, rosary: 0, talk: x.talk("L28", t), lean: 4 * e(70.14, 70.44, t), hands: { near: [30, -92], far: [36, -94] }, worry: 0.9, look: lerp(0.5, -0.8, g), lookY: lerp(0.6, 0.3, g), tilt: 10 }, t);
  x.faces.push(m.face, mo.face); return s.back + s.front + m.svg + mo.svg;
});
shot("27", 71.29, 74.95, 56.93, 60.49, 330, (t, x) => {
  const a = x.a;
  LL.mood("night");
  return zoomAbout(LL.latchClose(t, { turn: e(a(73.87, 59.52), a(74.17, 59.82), t) }), lerp(1, 1.05, x.E(t)), 470, 1000);
});
shot("28", 74.95, 77.58, 60.49, 63.13, 150, (t, x) => {
  const a = x.a, m = e(a(76.05, 61.60), a(76.20, 61.75), t), l = e(a(76.05, 61.60), a(76.40, 61.95), t);
  return nvFull(lerp(1.0, 1.03, x.E(t)), LL.nvScreen(t, { state: "empty", cam: NU.cam.corner, blow: 0.22, rosary: 0, meter: lerp(1.0, 0, m), lurk: l * 0.85, lurkEdge: l }));
});
const NOGRADE = ["08", "10", "11", "12", "13", "28"];
// the shot on screen at time T of the cut (long: l0..l1, short: s0..s1)
const shotAt = (T, S) => { let r = null; for (const q of SHOTS) { const t0 = S ? q.s0 : q.l0; if (t0 != null && T >= t0 - 1e-9) r = q; } return r || SHOTS[0]; };
for (const q of SHOTS) q.i = SHOTS.indexOf(q);
const rangeOf = (q, S) => (S ? [q.s0, q.s1] : [q.l0, q.l1]);
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.l0, end: s.l1 }));
export const TIMELINE_S = SHOTS.filter((s) => s.s0 != null).map((s) => ({ id: s.id, at: s.s0, end: s.s1 }));
export const TL_LINES = SPEC.lines.map(([id, who, text]) => ({ id, who, text }));

// ---------------------------------------------------------------- captions: house style of the 1M-hit shorts (big bold white, one orange key word)
const OPT = { keyColor: "#ff8a2a", maxFs: 112, width: 940, wrapAt: 14, reveal: true, trial: true, stroke: "#000000" };
function layout(ph) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len));
  const cap = rows.length > 1 ? 82 : OPT.maxFs, fs = Math.min(cap, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  return { rows: rows.length, fs, w: mx * fs * 0.6 + 24, h: rows.length * fs * 1.08 + 12 };
}
// the phrase on screen at time T of the cut (or null): from its first word to the next phrase / 0.45 s after its last word
function capAt(T, S = false) {
  let hit = null; const LN = LINES_OF(S);
  for (const id of ORDER_OF(S)) {
    const ln = LN[id]; if (T < ln.at - 0.1 || T > ln.end + 1.0) continue;
    if (S && SILENT_SHORT.includes(id)) continue;
    { const sh = shotAt(T, S), t0 = rangeOf(sh, S)[0]; if (t0 >= ln.end - 1e-6 && T >= t0) continue; }   // a caption never survives into a shot that began after its line ended
    const u = T - ln.at; let pi = -1;
    ln.phrases.forEach((p, i) => { if (u >= p.at - 0.04) pi = i; });
    if (pi < 0) continue;
    const p = ln.phrases[pi], nxt = ln.phrases[pi + 1], last = p.ws[p.ws.length - 1][2];
    if (u > last + 0.45 && !(nxt && u >= nxt.at - 0.04)) continue;
    hit = { ln, pi, p, u };
  }
  return hit;
}
function capY(T, S) { return shotAt(T, S).cap || 150; }
export function captionAt(T, S = false) {
  const h = capAt(T, S); if (!h) return { svg: "", box: null, line: null };
  const lo = layout(h.p), y = capY(T, S), italic = h.ln.id === "L33";
  const svg = captionSvg([h.p], h.u, { ...OPT, y, italic, maxFs: lo.fs });
  return { svg, box: { x0: 540 - lo.w / 2, x1: 540 + lo.w / 2, y0: y - lo.h / 2, y1: y + lo.h / 2 }, line: h.ln.id };
}

// ---------------------------------------------------------------- frames
export function pic(T, S = false) {
  L.resetIds(); LL.resetIds();
  const end = S ? SHORT_DUR : DUR, s = shotAt(Math.min(T, end - 1e-6), S), [t0, t1] = rangeOf(s, S);
  const ctx = { faces: [], S, a: (l, sh) => (S ? sh : l), t0, t1, E: (t) => e(t0, t1, t), talk: (id, t) => { const ln = LINES_OF(S)[id]; return ln && !(S && SILENT_SHORT.includes(id)) && t >= ln.at && t <= ln.end ? 0.6 : 0; } };
  const body = s.fn(T, ctx);
  return { svg: svgDoc(body, !NOGRADE.includes(s.id)), faces: ctx.faces, shot: s.id };
}
export function draw(T, S = false) { const p = pic(T, S); return p.svg.replace(/<\/svg>$/, "") + captionAt(T, S).svg + "</svg>"; }
export const capOnly = (T, S = false) => { const c = captionAt(T, S).svg; return c ? `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${c}</svg>` : ""; };
export function probe(T, S = false) {
  const p = pic(T, S), c = captionAt(T, S);
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption: c.box, captionLine: c.line };
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export const LINES_S = ORDER_S.map((id) => ({ id, t0: LINE_S[id].at, t1: LINE_S[id].end }));
