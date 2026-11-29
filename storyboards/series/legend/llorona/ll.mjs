// Legend: La Llorona "the baby monitor", code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, lines: lines.json, music: SOL-MUSIC.md).
// One board, two cuts: the LONG cut (145.26 s) is draw(T); the SHORT cut (~63 s) is a list of windows of the same long timeline
// (SEGS, SHOTS.md "SHORT cut"), so every picture is a pure function of the LONG time T (plus the S flag for the two shots whose
// short version starts later in its motion). Deterministic: no Math.random, no clock. No lettering except the captions.
//   node storyboards/series/legend/llorona/ll-still.mjs <outdir> <T1,T2,...> [--short]
//   node storyboards/series/legend/llorona/ll-render.mjs ...   (sharded frame render)
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as LL from "../../../../tools/svg2d/lib/legend-llorona.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, blinkAmt, n } = L;

export const W = 1080, H = 1920, FPS = 30, DUR = 145.26;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/legend-llorona/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/llorona/lines.json", "utf8"));
const lin = (a, b, t) => clamp((t - a) / (b - a));
const e = (a, b, t) => { const u = lin(a, b, t); return u * u * (3 - 2 * u); };
const NU = LL.NURSERY, LV = LL.LIVING;

// ---------------------------------------------------------------- lines: start = first sound of the take (SHOTS.md "Line timing")
const START = { L01: 0.30, L02: 3.90, L03: 11.40, L04: 17.61, L05: 21.20, L06: 27.10, L07: 33.50, L08: 37.80, L09: 42.32, L10: 47.47, L32: 55.00, L11: 58.40, L12: 60.85, L13: 68.04, L14: 73.30, L33: 78.78, L15: 80.35, L16: 81.64, L17: 84.40, L18: 88.48, L19: 95.34, L20: 99.46, L21: 100.31, L22: 104.02, L23: 106.58, L24: 108.61, L25: 114.25, L26: 118.04, L27: 126.15, L28: 130.62, L29: 135.19, L30: 139.44, L31: 142.83 };
// L07's take has a stray sound at take 3.53 s; it is silent from 2.40 to 3.50, so the take is cut at 2.60 (35.90). The short cut drops the
// first words of L18 / L26 (take offsets) and keeps the lines in this set.
export const TRIM = { L07: 2.60 };
export const SHORT_FROM = { L18: 1.51, L26: 1.34 };
export const SHORT_LINES = ["L01", "L02", "L05", "L12", "L14", "L15", "L17", "L18", "L19", "L20", "L21", "L23", "L25", "L26", "L28", "L29", "L31"];
// captions: 1-3 words per phrase, one key word per phrase in orange (*word*), phrases split with |
const CAPS = {
  L01: "If your *baby*|*monitor* picks up|*crying* far away...|*run.*",
  L02: "In *Mexico,*|they *call* her|La *Llorona.*|When she *sounds*|*far* away...|she's *already*|in the *room.*",
  L03: "Last *Christmas,*|I was *home*|from *college.*|*Mom* finally|*trusted* me|with my *baby*|*brother.*|*One* night.",
  L04: "At the *door,*|she *said* it|*three* times.",
  L05: "*Lock* the back|*window.*|Keep *Grandma's*|*rosary* on his|*crib.*|So she *knows*|he's *ours.*",
  L06: "The *window*|faces the *wash.*|A *dry*|flood *channel*|behind our *house.*|When it *rains,*|it's a *river.*",
  L07: "When I was|*little,* Mom|told me *why.*",
  L08: "Long *ago,*|a *woman* named|*María* loved|a *man* who|*left* her|for *someone*|*younger.*",
  L09: "So she *took*|their two *boys*|to the *river...*|and *held*|them *under.*|Then she *walked*|in after *them.*",
  L10: "Now she *walks*|the *water,*|*crying* for them.|And any *child*|she finds *alone...*|she *takes.*",
  L32: "She isn't *evil,*|*mijo.*|She's a *mother*|who can't *find*|her *babies.*",
  L11: "I *thought* it|was a *story*|to keep *kids*|*inside.*",
  L12: "That *night,*|it *rained.*|And the *heater*|was *way*|too *hot.*|So I *opened*|his *window.*|Just a *crack.*",
  L13: "I *put* him|down at *nine,*|and *took* the|*monitor*|to the *couch.*",
  L14: "At *midnight,*|the *monitor*|*crackled.*|A *woman.*|*Crying.*|Far *away.*",
  L33: "*Ay...*|mis *hijos...*",
  L15: "Just a *neighbor's*|*TV.*",
  L16: "Then I *remembered*|how *Mom*|always *ended*|that *story.*",
  L17: "The *quieter*|she *cries...*|the *closer*|she *is.*",
  L18: "I looked at|the *screen.*|*Wet* footprints.|*Bare* feet.|From the *window...*|to his *crib.*",
  L19: "Then *something*|*white*|stepped into|the *picture.*",
  L20: "I *ran.*",
  L21: "*Down* the hall,|the *crying*|got *quieter.*|And *quieter.*",
  L22: "Which *meant*|she was *closer.*",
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
  const heard = JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")).filter((w) => !(TRIM[id] && w[1] >= TRIM[id]));
  const at = START[id], cap = CAPS[id], plain = cap.replace(/\*/g, "");
  const ws = (id === "L07" ? "When I was little, Mom told me why." : text).split(/\s+/);
  const words = align(ws, heard);
  // the display words are the written ones (María, mijo); the phrase text is the caption spec with its key marks
  const capWords = cap.replace(/\|/g, " ").split(/\s+/);
  const wl = plain.replace(/\|/g, " ").split(/\s+/);
  if (wl.length !== ws.length) throw new Error(`caption words ${id}: ${wl.length} vs ${ws.length}: ${plain}`);
  const disp = words.map((w, i) => [wl[i], w[1], w[2], /\*/.test(capWords[i])]);
  const ph = phrases(disp, plain.replace(/\|/g, " "), plain);
  for (const p of ph) { const k = p.ws.filter((w) => w[3]); }
  LINE[id] = { id, who, text, at, words: disp, phrases: ph, wend: heard[heard.length - 1][2], dur: readWavDur(`${VO}/${id}.wav`) };
  LINE[id].end = at + Math.min(LINE[id].wend, TRIM[id] ?? 1e9) ;   // last sound (words end); L07 cut at 2.60
  LINE[id].src = `${VO}/${id}.wav`;
}
export const ORDER = SPEC.lines.map((l) => l[0]);
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const W_ = (id, w, k = 0) => { const x = LINE[id].words.filter((q) => q[0].toLowerCase().replace(/[^a-zñé']/g, "") === w); return LINE[id].at + x[k][1]; };

// ---------------------------------------------------------------- shared pieces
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
// FACE (sheet 10/17): my face in the monitor's glow, the unit back toward me
function faceShot(t, z, o, ctx) {
  LL.mood("night"); const c = { x: 0.12 - 0.5 * (z - 3.72), y: 1.22, z, h0: 760 }, s = LL.living(c, t, { tree: o.tree ?? 0.55, rain: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.2, lookY: 0.7, worry: o.worry, shock: o.shock ?? 0.1, smile: o.smile ?? 0, lean: o.lean ?? 0, glow: o.glow, eyeGlint: o.eyeGlint, hands: { far: [30, -68], near: [20, -70] }, blink: o.blink ?? 0 }, t);
  ctx.faces.push(m.face);
  const ub = LL.unitBack(m.face.x + 200, m.face.y + 720, 25, { on: o.on, power: 1, rot: -16 });
  return s.back + rect(o.dark ?? 0.4, "#020308") + m.svg + s.front + ub;
}
// the yard with her walking the water (sheet 8) incl. the reflection
function wash(t, c, X, walk, extra = {}) {
  LL.mood("night"); const s = LL.yard(c, t, { water: 1, rain: 1, night: 1 });
  const hz = { X, Y: -LL.YARD.depth, Z: LL.YARD.her.Z }, her = LL.llorona(c, { ...hz, dir: 1, pose: "walk", walk, glow: 1, groundY: 0, ...extra }, t).svg;
  const wy = L.P(c, hz.X, -LL.YARD.depth + 1.05 * 0.72, hz.Z).y, cid = "rf" + Math.floor(t * 100);
  const refl = `<clipPath id="${cid}"><rect x="0" y="${wy}" width="${W}" height="${H - wy}"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(0,${2 * wy}) scale(1,-1)" opacity="0.28">${her}</g>` + [0, 1, 2, 3].map((i) => `<path d="M${200 + i * 40},${wy + 20 + i * 26} q${200 - i * 30},-6 ${400 - i * 60},0" stroke="#dfeaff" stroke-width="2" fill="none" opacity="0.35"/>`).join("") + `</g>`;
  return s.back + her + s.wash + refl + s.ground + s.props;
}
const ring = (x, y, r, a, sq = 0.3, col = "#dfeaff") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * sq)}" fill="none" stroke="${col}" stroke-width="3" opacity="${a.toFixed(3)}"/>`;
const sit = (t, a, b) => e(a, b, t);

// ---------------------------------------------------------------- the 46 shots: [id, t0, t1, cap y, fn(t, ctx)]; ctx = { faces, S }
export const SHOTS = [];
const shot = (id, t0, t1, cap, fn) => SHOTS.push({ id, t0, t1, cap, fn });

shot("01", 0.0, 3.70, 200, (t) => unit(t, lerp(86, 90, e(0, 3.7, t)), LL.nvScreen(t, { state: "bend", drop: lin(0.5, 1.1, t) }), 1.4 + 0.15 * Math.sin(7 * t), -3.5 + 0.4 * Math.sin(1.3 * t)) );
shot("02", 3.70, 6.80, 150, (t) => nvFull(t, lerp(1.0, 1.05, e(3.7, 6.8, t)), LL.nvScreen(t, { state: "tilt", u: e(4.6, 6.4, t), noise: 0.5 })));
shot("03", 6.80, 10.75, 200, (t) => unit(t, lerp(90, 95, e(6.8, 10.75, t)), LL.nvScreen(t, { state: "bend" }), lerp(1.4, 0.3, e(7.71, 9.24, t)), -3.5 + (-1.5) * e(9.24, 9.5, t)));
shot("04", 10.75, 14.15, 400, (t, x) => {
  LL.mood("day"); const c = { x: -0.35, y: 1.3, z: lerp(1.2, 1.45, e(10.75, 14.15, t)), h0: 1000 }, s = LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 });
  const m = LL.me(c, { X: -0.45, Y: 0.015 * Math.sin(10 * t) * (t > 10.75 ? 1 : 0), Z: 3.9, dir: 1, hold: "baby", hands: { near: [12, -112], far: [8, -120] }, smile: 0.7, look: 0.2, tilt: -5 + 3 * Math.sin(1.6 * t), blink: blinkAmt(t, [11.6, 13.1]) }, t);
  const mo = LL.mom(c, { X: 0.55, Z: 4.25, dir: -1, soft: 1, worry: 0.55, smile: 0.4, look: 0.6, hands: { near: [10, -98], far: [14, -96] } }, t);
  x.faces.push(m.face, mo.face); return s.back + mo.svg + m.svg + s.front;
});
shot("05", 14.15, 17.45, 400, (t, x) => {
  LL.mood("day"); const c = { x: 0.45, y: 1.45, z: lerp(2.6, 2.75, e(14.15, 17.45, t)), h0: 900 }, s = LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 }), k = e(16.2, 16.8, t);
  const m = LL.me(c, { X: -0.45, Z: 3.9, dir: 1, hold: "baby", hands: { near: [12, -112], far: [8, -120] }, smile: 0.7, look: 0.2, tilt: -5 }, t);
  const mo = LL.mom(c, { X: 0.55, Z: 4.25, dir: -1, soft: 1, worry: lerp(0.55, 0.8, k), smile: lerp(0.4, 0.15, k), look: 0.6, hands: { near: [10, -98], far: [14, -96] }, blink: blinkAmt(t, [15.4]) }, t);
  x.faces.push(m.face, mo.face); return s.back + mo.svg + m.svg + s.front;
});
shot("06", 17.45, 21.05, 400, (t, x) => {
  LL.mood("night", "day", 0.35); const c = LL.FRONT.cam.door, s = LL.frontDoor(c, t, { open: 0.85, car: 1 });
  const sweep = lerp(-0.35, 0.25, e(17.45, 21.05, t)), a0 = L.P(c, -0.4, 0.05, LL.FRONT.z), a1 = L.P(c, 0.4, 0.05, LL.FRONT.z), b0 = L.P(c, -0.4 + sweep - 0.6, 0.003, 1.6), b1 = L.P(c, 0.4 + sweep + 0.6, 0.003, 1.6);
  const beam = `<path d="M${a0.x},${a0.y} L${a1.x},${a1.y} L${b1.x},${b1.y} L${b0.x},${b0.y} Z" fill="#fff4d8" opacity="0.13" filter="url(#lblur8)" style="mix-blend-mode:screen"/>`;
  const u = lin(17.45, 19.25, t), X0 = 0.75, Z0 = 2.85, X1 = LL.FRONT.mom.X, Z1 = LL.FRONT.mom.Z, dist = Math.hypot(X1 - X0, Z1 - Z0), k = e(19.96, 20.4, t);
  const mo = LL.mom(c, { X: lerp(X0, X1, u), Z: lerp(Z0, Z1, u), dir: -1, coat: 1, walk: u * dist, worry: 0.8, look: -0.6, tilt: -4, hands: { near: [lerp(-10, -30, k), lerp(-96, -120, k)] }, talk: 0 }, t);
  x.faces.push(mo.face); return s.back + beam + mo.svg + s.front;
});
shot("07", 21.05, 23.10, 330, (t, x) => {
  LL.mood("night", "day", 0.35); const c = { ...LL.FRONT.cam.close, z: lerp(2.0, 2.15, e(21.05, 23.10, t)) }, s = LL.frontDoor(c, t, { open: 0.85, car: 1 });
  const sweep = 0.25, a0 = L.P(c, -0.4, 0.05, LL.FRONT.z), a1 = L.P(c, 0.4, 0.05, LL.FRONT.z), b0 = L.P(c, -0.4 + sweep - 0.6, 0.003, 1.6), b1 = L.P(c, 0.4 + sweep + 0.6, 0.003, 1.6);
  const beam = `<path d="M${a0.x},${a0.y} L${a1.x},${a1.y} L${b1.x},${b1.y} L${b0.x},${b0.y} Z" fill="#fff4d8" opacity="0.13" filter="url(#lblur8)" style="mix-blend-mode:screen"/>`;
  const pt = x.S ? 1 : e(21.2, 21.6, t);
  const mo = LL.mom(c, { ...LL.FRONT.mom, dir: -1, coat: 1, point: pt, hands: { near: [-56, -124] }, talk: talk("L05", t), worry: 0.8, look: -0.6, tilt: -4 }, t);
  x.faces.push(mo.face); return s.back + beam + mo.svg + s.front;
});
shot("08", 23.10, 26.70, 400, (t) => {
  LL.mood("night"); const c = { ...NU.cam.hand, z: lerp(3.0, 3.25, e(23.1, 26.7, t)) };
  const s = LL.nursery(c, t, { open: 0, rain: 0, hand: 0, prints: 0, heater: 1, nightlight: 0.9 + 0.1 * Math.sin(5 * t), rosaryWarm: 1, rosaryK: 1.2 });
  return s.back + s.front;
});
shot("09", 26.70, 29.60, 400, (t, x) => {
  LL.mood("dusk"); const c = { x: 0.3, y: lerp(2.1, 2.05, e(26.7, 29.6, t)), z: lerp(6.0, 6.3, e(26.7, 29.6, t)), h0: 640 }, s = LL.yard(c, t, { water: 0, rain: 0 });
  const u = lin(26.8, 28.9, t), Z = lerp(7.3, 8.3, u), m = LL.me(c, { X: 0.35, Z, dir: 1, away: 1, view: 0, walk: Z - 7.3 }, t);
  return s.back + s.wash + s.ground + m.svg + s.props;
});
shot("10", 29.60, 33.30, 400, (t) => {
  LL.mood("dusk"); const c = { ...LL.YARD.cam.wash, y: lerp(2.3, 2.15, e(29.6, 33.3, t)) }, s = LL.yard(c, t, { water: 0, rain: 0 });
  const u = lin(30.2, 32.6, t), X = lerp(-1.4, 1.2, u), hop = u > 0 && u < 1 ? Math.abs(Math.sin(9 * t)) * 6 : 0, p = L.P(c, X, -1.7, 12.0);
  const leaf = `<ellipse cx="${n(p.x)}" cy="${n(p.y - hop)}" rx="14" ry="6" fill="#8a6a3a" transform="rotate(${n(Math.sin(t * 9) * 12)} ${n(p.x)} ${n(p.y - hop)})"/>`;
  const rp = L.P(c, 0.3, -1.7, 12.0), rv = lin(32.79, 33.39, t), rg = rv > 0 && rv < 1 ? ring(rp.x, rp.y, 40 * rv, 0.6 * (1 - rv)) : "";
  return s.back + s.wash + (t < 32.8 ? leaf : leaf) + rg + s.ground + s.props;
});
// memory (painted)
function memNursery(t, c, o) { return LL.nursery(c, t, { kid: 1, open: 0, rain: 0, heater: 0, nightlight: 1, look: -0.5, worry: 0.5, ...o }); }
shot("11", 33.30, 37.65, 330, (t, x) => {
  LL.mood("memory"); const c = { x: 0.85, y: 1.05, z: lerp(1.5, 1.7, e(33.3, 37.65, t)), h0: 980, f: 1150 }, s = memNursery(t, c, { blink: blinkAmt(t, [34.2, 36.4]) });
  const mo = LL.mom(c, { X: 0.25, Z: 3.22, dir: 1, soft: 1, sit: 1, talk: talk("L07", t), worry: 0.3, smile: 0.3, look: 0.4, tilt: lerp(6, 10, e(35.6, 36.4, t)) }, t);
  x.faces.push(mo.face); return LL.paint(s.back + mo.svg + s.front, 1);
});
function river(t, c) { LL.mood("memory"); return LL.river(c, t); }
shot("12", 37.65, 42.20, 400, (t) => {
  const c = { ...LL.RIVER.cam.wide, z: lerp(0, 0.3, e(37.65, 42.2, t)) }, s = river(t, c), u = lin(37.8, 42.2, t), X = lerp(2.2, 4.6, u);
  const r = LL.rider(c, { ...LL.RIVER.rider, X, dir: 1, walk: (X - 2.2), size: 1 }, t).svg;
  const look = e(40.84, 41.2, t) * 0.6;
  return LL.paint(s.back + r + LL.boy(c, { X: -1.05, Z: 3.1, hat: 1 }, t).svg + LL.maria(c, { ...LL.RIVER.maria }, t).svg + LL.boy(c, { X: -0.12, Z: 2.9, size: 0.85, lean: -look * 6 }, t).svg + s.front, 2);
});
shot("13", 42.20, 44.40, 400, (t) => {
  const c = { ...LL.RIVER.cam.wide, x: lerp(0, 0.25, e(42.2, 44.4, t)) }, s = river(t, c), u = lin(42.3, 44.4, t), Z0 = 3.0, Z1 = 4.2, Z = lerp(Z0, Z1, u), d = Z - Z0;
  return LL.paint(s.back + LL.boy(c, { X: -1.05, Z: Z + 0.08, hat: 1, walk: d }, t).svg + LL.maria(c, { X: LL.RIVER.maria.X, Z, walk: d, hands: { near: [-16, -76] } }, t).svg + LL.boy(c, { X: -0.12, Z: Z - 0.05, size: 0.85, walk: d }, t).svg + s.front, 2);
});
shot("14", 44.40, 47.35, 400, (t) => {
  const c = { ...LL.RIVER.cam.wide, x: 0.25, y: lerp(1.55, 1.75, e(44.4, 47.35, t)) }, s = river(t, c);
  let g = "";
  for (let i = 0; i < 3; i++) { const v = lin(44.53 + 0.25 * i, 44.53 + 0.25 * i + 1.2, t); if (v > 0 && v < 1) { const p = L.P(c, 0.3, 0, 8.6); g += ring(p.x, p.y, 140 * v, 0.6 * (1 - v), 0.22, "#cfe0f4"); } }
  const u = lin(46.15, 47.35, t);
  if (u > 0) {
    // María alone walks in from the bottom left; the river's own colour is painted over her from the shins up (water line Y -0.25)
    const Z = lerp(6.8, 8.4, u), X = lerp(-0.9, -0.1, u), Y = lerp(0, -0.25, e(7.2, 7.6, Z)) - 0.75 * e(7.6, 8.4, Z), m = LL.maria(c, { X, Z, Y, walk: Z - 6.8 }, t).svg;
    if (Y < -0.27) {
      // the water plane (Y -0.25) between the bank and her cuts her off at the surface: she is clipped there, with a ragged ripple line
      const wl = L.P(c, X, -0.25, Z), wd = wl.s * 0.5; let top = "", clip = "";
      for (let i = 0; i <= 16; i++) { const px = n(wl.x - wd + i * wd / 8), py = n(wl.y + Math.sin(i * 2.3 + t * 3) * 2.5); top += `${i ? "L" : "M"}${px},${py} `; clip += `${i ? "L" : "M"}${px},${py} `; }
      g += `<clipPath id="mwc"><path d="M-10,-10 L1100,-10 L1100,${n(wl.y - 3)} L${n(wl.x + wd)},${n(wl.y - 3)} ${clip.replace(/^M/, "L")} L${n(wl.x - wd)},${n(wl.y - 3)} L-10,${n(wl.y - 3)} Z"/></clipPath><g clip-path="url(#mwc)">${m}</g><path d="${top}" fill="none" stroke="#fff0c0" stroke-width="2.5" opacity="0.55"/>` + ring(wl.x, wl.y + 3, wd * 1.2, 0.4, 0.14, "#cfe0f4") + ring(wl.x, wl.y + 8, wd * 1.9, 0.22, 0.12, "#cfe0f4");
    } else g += m;
  }
  return LL.paint(s.back + g + s.front, 2);
});
shot("15", 47.35, 51.90, 330, (t) => {
  const f = t < 50.36 ? lerp(2600, 2650, lin(47.35, 50.36, t)) : lerp(2650, 2750, e(50.36, 51.9, t)), c = { x: -1.0, y: 1.1, z: 9.0, h0: 20, f }, u = lin(47.35, 51.9, t), X = lerp(-1.25, -0.55, u);
  return wash(t, c, X, X + 1.25);
});
shot("16", 51.90, 54.80, 330, (t) => {
  const c = { ...LL.YARD.cam.her, z: lerp(9.3, 9.45, e(51.9, 54.8, t)) }, u = lin(51.9, 52.4, t), X = lerp(-0.55, -0.45, u);
  return wash(t, c, X, 0.7 + (X + 0.55), { tilt: e(52.95, 53.9, t) * 0.5 });
});
shot("17", 54.80, 58.25, 330, (t, x) => {
  LL.mood("memory"); const c = { x: 0.55, y: 1.1, z: lerp(1.9, 2.05, e(54.8, 58.25, t)), h0: 960, f: 1150 }, s = memNursery(t, c, { blink: e(56.5, 57.8, t) });
  const ph = t >= 55 ? 0.5 + 0.5 * Math.sin((t - 55) * 2 * Math.PI * 0.6) : 0, hx = lerp(30, 38, ph), hy = lerp(-96, -92, ph);
  const mo = LL.mom(c, { X: 0.25, Z: 3.22, dir: 1, soft: 1, sit: 1, talk: talk("L32", t), worry: 0.3, smile: 0.3, look: 0.4, tilt: 6, hands: { near: [hx, hy] } }, t);
  x.faces.push(mo.face); return LL.paint(s.back + mo.svg + s.front, 1);
});
shot("18", 58.25, 60.70, 400, (t, x) => {
  LL.mood("night"); const c = { ...LV.cam.couch, z: lerp(2.0, 2.12, e(58.25, 60.7, t)) }, s = LL.living(c, t, { tree: 1, rain: 0, monitor: 0 });
  const er = e(59.11, 59.4, t) * (1 - e(59.9, 60.3, t));
  const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.3, smile: 0.4, eyeroll: er, hands: { near: [16, -96] } }, t);
  x.faces.push(m.face); return s.back + m.svg + LL.phone(m.hand.x, m.hand.y, m.k, { lit: 1 }) + s.front;
});
const nuNight = (t, c, o = {}) => { LL.mood("night"); return LL.nursery(c, t, { open: 0, rain: 1, heater: 1, nightlight: 1, ...o }); };
shot("19", 60.70, 64.45, 300, (t) => {
  const s = nuNight(t, { ...NU.cam.window, z: lerp(2.2, 2.5, e(60.7, 64.45, t)) }, { rain: lerp(0.3, 1, e(61.95, 62.6, t)), heater: 0.85 + 0.15 * Math.sin(3 * t) });
  return s.back + s.front;
});
shot("20", 64.45, 67.90, 300, (t, x) => {
  const op = lerp(0, 0.08, e(65.39, 66.4, t)), c = { x: -0.9, y: 1.2, z: lerp(2.8, 2.95, e(64.45, 67.9, t)), h0: 960 }, s = nuNight(t, c, { open: op });
  const hy = -100 - 8 * e(65.39, 66.4, t), m = LL.me(c, { X: -0.92, Z: 4.1, dir: 1, away: 1, view: 0, hands: { near: [-14, hy], far: [14, hy] } }, t);
  return s.back + m.svg + s.front;
});
shot("21", 67.90, 70.05, 400, (t) => {
  const s = nuNight(t, { ...NU.cam.crib, z: lerp(2.85, 3.0, e(67.9, 70.05, t)) }, { open: 0.08, blow: lerp(0, 0.15, e(68.6, 69.6, t)) });
  return s.back + s.front;
});
shot("22", 70.05, 73.10, 400, (t, x) => {
  LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: e(71.55, 71.65, t), nvState: "empty", bars: 0.4 });
  const far = t < 71.0 ? [36, -64] : t < 71.5 ? [lerp(36, 44, e(71.0, 71.5, t)), lerp(-64, -70, e(71.0, 71.5, t))] : [lerp(44, 36, e(71.65, 72.2, t)), lerp(-70, -64, e(71.65, 72.2, t))];
  const m = LL.me(c, { ...LV.me, dir: 1, sit: e(70.15, 70.85, t), look: 0.9, hands: { far, near: [16, -60] } }, t);
  x.faces.push(m.face); return s.back + m.svg + s.front;
});
shot("23", 73.10, 76.00, 420, (t) => {
  LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0 });
  const bars = (t >= 73.10 && t < 73.155) ? 3.5 : (t >= 74.81 && t < 74.96) ? 1.6 : 0.6 + 0.25 * Math.sin(9 * t);
  return s.back + rect(0.55) + LL.parentUnit(560, -260, lerp(190, 204, e(73.1, 76.0, t)), { screen: LL.nvScreen(t, { state: "empty" }), bars, rot: -6, hand: 0 }).svg;
});
shot("24", 76.00, 78.60, 400, (t) => {
  LL.mood("night"); const c = { ...LV.cam.arm, z: lerp(3.7, 3.85, e(76, 78.6, t)) };
  const pulse = [76.2, 76.9, 77.7].some((q) => t >= q && t < q + 0.25), bars = pulse ? 0.9 : 0.5 + 0.5 * 0.0;
  const s = LL.living(c, t, { tree: 1, rain: 1, monitor: 1, nvState: "empty", bars: pulse ? 0.9 : 0.5 });
  return s.back + s.front;
});
const eyeG = { col: "#9dffb8" };
shot("25", 78.60, 81.45, 330, (t, x) => { const k = e(x.S ? 80.2 : 80.35, x.S ? 80.6 : 80.9, t);
  return faceShot(t, lerp(3.72, 3.80, e(78.6, 81.45, t)), { worry: lerp(0.9, 0.35, k), smile: lerp(0, 0.3, k), lean: 3 * k, on: 1, glow: { x: 9, y: -140, r: 26, a: 0.95, under: 1 }, eyeGlint: eyeG }, x); });
shot("26", 81.45, 84.25, 330, (t, x) => { const k = e(82.02, 82.8, t);
  return faceShot(t, lerp(3.80, 3.95, e(81.45, 84.25, t)), { worry: lerp(0.35, 0.9, k), smile: lerp(0.3, 0, k), lean: 3 * (1 - k), on: 1, glow: { x: 9, y: -140, r: 26, a: 0.95, under: 1 }, eyeGlint: eyeG }, x); });
shot("27", 84.25, 88.30, 300, (t, x) => {
  LL.mood("memory"); const c = { x: 0.4, y: 1.1, z: lerp(2.4, 2.6, e(84.25, 88.3, t)), h0: 900, f: 1150 }, s = memNursery(t, c, { nightlight: lerp(1, 0.5, e(86.19, 86.9, t)) });
  const mo = LL.mom(c, { X: 0.25, Z: 3.22, dir: 1, soft: 1, sit: 1, talk: talk("L17", t), lean: lerp(0, 6, e(84.4, 85.4, t)), worry: 0.5, smile: 0.1, look: 0.9, tilt: 6 }, t);
  x.faces.push(mo.face); return LL.paint(s.back + mo.svg + s.front, 1);
});
shot("28", 88.30, 92.20, 200, (t) => unit(t, lerp(88, 94, e(88.3, 92.2, t)), LL.nvScreen(t, { state: "prints", prints: 0.5 * e(90.05, 92.2, t) }), 0.6, -3.5));
shot("29", 92.20, 95.15, 150, (t) => nvFull(t, lerp(1.0, 1.06, e(92.2, 95.15, t)), LL.nvScreen(t, { state: "prints", prints: lerp(0.5, 1, e(92.2, 94.43, t)) })));
shot("30", 95.15, 97.75, 150, (t) => nvFull(t, lerp(1.0, 1.04, e(95.15, 97.75, t)), LL.nvScreen(t, { state: "step", u: e(96.33, 97.6, t) })));
shot("31", 97.75, 99.40, 0, (t) => nvFull(t, lerp(1.0, 1.12, e(97.75, 99.4, t)), LL.nvScreen(t, { state: "close", u: e(97.75, 99.2, t) })));
shot("32", 99.40, 100.20, 400, (t, x) => {
  LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0 });
  const u = lin(99.65, 100.2, t), X = lerp(LV.me.X, -2.8, u), st = { ...LV.me, X, dir: -1, sit: 1 - e(99.4, 99.7, t), look: 0.5, hands: { near: [16, -96] } };
  if (u > 0) st.run = LV.me.X - X;
  const m = LL.me(c, st, t); x.faces.push(m.face);
  return s.back + m.svg + LL.parentUnit(m.hand.x, m.hand.y, 6, { screen: null, on: 1, bars: 3, rot: 0, glow: 0.6 }).svg + s.front;
});
shot("33", 100.20, 103.85, 400, (t) => {
  LL.mood("night"); const c = LL.HALL.cam.run, s = LL.hall(c, t, { under: 1, water: 0.25 }), Z = lerp(1.6, 3.4, lin(100.2, 103.85, t));
  const bars = t < 102.2 ? lerp(4, 2.5, e(101.93, 102.2, t)) : lerp(2.5, 1, e(103.28, 103.55, t));
  const m = LL.me(c, { X: 0.05, Z, dir: 1, view: 0, away: 1, run: Z - 1.6, lean: 6, hold: "monitor", bars, hands: { near: [-27, -100 + 7 * Math.sin(Z / (LL.STRIDE.me * 1.55) * Math.PI * 2)] } }, t);
  const gp = L.P(c, 0.05, 0.002, Z + 0.4);
  return s.back + LL.pool(gp.x, gp.y, [gp.s * 0.8, gp.s * 0.5], LL.LIGHT.monitor, [0.06, 0.08], 4, 0.3) + m.svg + s.front;
});
shot("34", 103.85, 106.45, 300, (t) => {
  LL.mood("night"); const c = { ...LL.HALL.cam.door, f: lerp(1500, 1600, e(103.85, 106.45, t)) }, s = LL.hall(c, t, { under: 1, water: lerp(0.3, 0.8, e(103.85, 106.45, t)) });
  return s.back + s.front;
});
shot("35", 106.45, 108.45, 400, (t) => {
  const sh = t > 107.4 ? 0.012 * Math.sin(40 * t) * Math.exp(-(t - 107.4) / 0.12) : 0, c = { ...NU.cam.door, x: NU.cam.door.x + sh };
  const s = nuNight(t, c, { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1, prints: 1, hand: 1, hallLight: e(107.2, 107.4, t) });
  return s.back + s.front;
});
const nuOpen = { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1 };
shot("36", 108.45, 110.50, 300, (t) => {
  const c = { ...NU.cam.window, z: lerp(2.2, 2.4, e(108.45, 110.5, t)) }, s = nuNight(t, c, nuOpen);
  let d = ""; const hem = [108.6, 109.0, 109.4, 109.8, 110.2];
  hem.forEach((q, i) => { const u = (t - q) / 0.8; if (u > -0.05 && u < 1.4) { const X = -1.1 + 0.18 * (i % 3), p0 = L.P(c, X, 0.85, 4.3), p1 = L.P(c, X, 0.02, 4.25); d += LL.drop(p0.x, p0.y, p1.y, Math.max(0, u), p0.s / 700); } });
  return s.back + d + s.front;
});
shot("37", 110.50, 113.95, 400, (t) => {
  const c = { ...NU.cam.wide, x: lerp(0.02, 0.08, e(110.5, 113.95, t)), z: lerp(1.0, 1.35, e(110.5, 113.95, t)) }, s = nuNight(t, c, { ...nuOpen, prints: 1, hand: 1, hallLight: 0.3 });
  return s.back + s.front;
});
shot("38", 113.95, 117.80, 400, (t) => {
  const c = { ...NU.cam.crib, z: lerp(2.85, 3.05, e(113.95, 117.8, t)) }, s = nuNight(t, c, { open: 1, wet: 1, rain: 1, puddle: 1, blow: 0.6, baby: 0 });
  const Cr = NU.crib, bp = L.P(c, Cr.x0 + 0.62, Cr.yM + 0.03, (Cr.z0 + Cr.z1) / 2), k2 = bp.s / 100, rot = -3 * e(116.4, 116.9, t);
  const baby = `<g transform="rotate(${n(rot)} ${n(bp.x)} ${n(bp.y)})">${LL.baby(bp.x, bp.y, k2, { pose: "crib", t })}</g>`;
  const sp = L.P(c, lerp(-1.2, 0.2, e(114.25, 114.9, t)), 0.003, 3.55);
  const shadow = LL.pool ? `<ellipse cx="${n(sp.x)}" cy="${n(sp.y)}" rx="${n(sp.s * 0.9)}" ry="${n(sp.s * 0.5)}" fill="url(#softl)" opacity="${(0.9 * e(114.25, 114.9, t)).toFixed(3)}"/>` : "";
  return s.back + baby + shadow + s.front;
});
const nuHand = (t, c, o = {}) => nuNight(t, c, { open: 1, wet: 1, rain: 1, hand: 1, puddle: 1, prints: 1, hallLight: 0.9, rosaryWarm: 1, rosaryK: 1.2, ...o });
shot("39", 117.80, 121.20, 400, (t) => { const s = nuHand(t, { ...NU.cam.hand, z: lerp(3.0, 3.25, e(117.8, 121.2, t)) }, { printDrop: e(118.6, 119.8, t) }); return s.back + s.front; });
shot("40", 121.20, 122.80, 400, (t) => { const s = nuHand(t, { ...NU.cam.hand, z: lerp(3.25, 3.32, e(121.2, 122.8, t)) }, { printDrop: 1, herHand: { back: lerp(0.04, 0.09, e(121.3, 122.7, t)) } }); return s.back + s.front; });
shot("41", 122.80, 125.95, 400, (t) => { const s = nuHand(t, { ...NU.cam.hand, x: lerp(0.25, 0.32, e(122.8, 125.95, t)), y: lerp(1.36, 1.17, e(122.8, 125.95, t)), z: lerp(3.32, 3.45, e(122.8, 125.95, t)) }, { printDrop: 1 }); return s.back + s.front; });
shot("42", 125.95, 130.45, 300, (t, x) => {
  LL.mood("dawn"); const c = { x: 0.1, y: 1.1, z: lerp(1.6, 1.75, e(125.95, 130.45, t)), h0: 900 }, s = LL.nursery(c, t, { open: 0, wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
  const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [24, -24], far: [8, -40] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, blink: 0.6 * 0 + blinkAmt(t, [127.0, 129.9]) }, t);
  const u = lin(126.0, 127.3, t), MX = lerp(-1.15, -0.32, u), up = e(127.6, 128.2, t), dn = e(128.79, 129.7, t);
  const hy = up < 1 || t < 128.79 ? lerp(-96, -126, up) : lerp(-126, -104, dn), hy2 = hy - 2;
  const mo = LL.mom(c, { X: MX, Z: 3.22, dir: 1, coat: 1, rosary: 1, walk: u < 1 ? (MX + 1.15) : undefined, lean: 8, hands: { near: [44, hy], far: [50, hy2] }, worry: 0.9, look: 0.5, lookY: 0.6, tilt: 10 }, t);
  x.faces.push(m.face); if (mo.face.x >= 0.8 * mo.face.r) x.faces.push(mo.face); return s.back + s.front + m.svg + mo.svg;
});
shot("43", 130.45, 134.95, 300, (t, x) => {
  LL.mood("dawn"); const c = { x: -0.1, y: 1.5, z: lerp(2.4, 2.55, e(130.45, 134.95, t)), h0: 820 }, s = LL.nursery(c, t, { open: 0, wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
  const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [24, -24], far: [8, -40] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, blink: blinkAmt(t, [131.5]) }, t);
  const look = e(133.3, 133.8, t), blink = t >= 132.53 && t < 133.10 ? 1 : 0;
  const mo = LL.mom(c, { X: -0.32, Z: 3.22, dir: 1, coat: 1, rosary: 0, talk: talk("L28", t), clutch: 0, hands: { near: [10, -82], far: [14, -84] }, worry: 0.9, look: lerp(0.5, -0.8, look), lookY: lerp(0.6, 0.3, look), tilt: 10, blink }, t);
  const ros = LL.rosary(m.face.x + 8 * m.k, m.face.y + 14 * m.k, m.k * 0.9, { len: 14 });
  x.faces.push(m.face, mo.face); return s.back + s.front + m.svg + ros + mo.svg;
});
shot("44", 134.95, 139.25, 400, (t, x) => {
  LL.mood("night"); const c = { x: 0.3, y: 1.0, z: lerp(1.8, 2.05, e(134.95, 139.25, t)), h0: 1060 }, s = LL.living(c, t, { tree: 1, rain: 0.6, monitor: 1, nvState: "empty", bars: 0.4 });
  const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: lerp(0, 0.9, e(138.15, 138.55, t)), worry: 0.2, hands: { far: [30, -68], near: [20, -70] } }, t);
  const ros = LL.rosary(m.face.x, m.face.y + 16 * m.k, m.k * 0.9, { len: 16 });
  x.faces.push(m.face); return s.back + m.svg + ros + s.front;
});
shot("45", 139.25, 142.55, 330, (t) => {
  LL.mood("night"); const c = { ...LV.cam.window, z: lerp(3.4, 3.6, e(139.25, 142.55, t)) }, s = LL.living(c, t, { tree: 0.6, rain: 1 });
  const u = lin(140.59, 141.79, t), p = L.P(c, lerp(-0.45, 0.5, u), 1.25, LV.z), g = u > 0 && u < 1 ? `<path d="M${n(p.x - 60)},${n(p.y)} l120,0" stroke="#dfeaff" stroke-width="2" stroke-linecap="round" opacity="${(0.5 * Math.sin(u * Math.PI)).toFixed(3)}"/>` : "";
  return s.back + g + s.front;
});
shot("46", 142.55, 145.26, 330, (t, x) => { const on = 1 - e(144.24, 144.49, t);
  return faceShot(t, lerp(3.72, 3.86, e(142.55, 145.26, t)), { worry: 0.9, shock: lerp(0.1, 0.3, 1 - on), on, dark: lerp(0.55, 0.4, on), glow: { x: 9, y: -140, r: lerp(20, 26, on), a: lerp(0.08, 0.95, on), under: on > 0.5 ? 1 : 0 }, eyeGlint: on > 0.01 && t < 144.24 ? eyeG : { kind: "dots" } }, x); });
SHOTS.forEach((s, i) => { s.i = i; });
const shotAt = (T) => { let s = SHOTS[0]; for (const q of SHOTS) if (T >= q.t0 - 1e-9) s = q; return s; };

// ---------------------------------------------------------------- the short cut: windows of the long timeline (SHOTS.md)
export const SEGS = [[0, 3.70], [3.75, 6.80], [6.80, 10.26], [21.05, 23.10], [23.10, 25.61], [60.70, 64.45], [64.45, 67.84], [73.15, 76.00], [76.00, 78.58], [80.20, 81.44], [84.25, 87.28], [89.84, 92.20], [92.20, 94.84], [95.19, 97.75], [97.75, 99.15], [99.31, 100.06], [100.20, 103.82], [106.43, 107.81], [114.10, 116.54], [119.23, 121.20], [121.20, 122.80], [122.80, 124.75], [130.47, 133.29], [135.04, 138.84], [142.68, 145.26]];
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
    if (S && SHORT_FROM[id] != null && p.at < SHORT_FROM[id] - 0.05) continue;
    if (u > last + 0.45 && !(nxt && u >= nxt.at - 0.04)) continue;
    hit = { ln, pi, p, u };
  }
  return hit;
}
function capY(T, ph) { const s = shotAt(T), y = s.cap; return y || 150; }
export function captionAt(T, S = false) {
  const h = capAt(T, S); if (!h) return { svg: "", box: null, line: null };
  const lo = layout(h.p), y = capY(T), italic = h.ln.id === "L33";
  const svg = captionSvg([h.p], h.u, { ...OPT, y, italic, maxFs: lo.fs });
  return { svg, box: { x0: 540 - lo.w / 2, x1: 540 + lo.w / 2, y0: y - lo.h / 2, y1: y + lo.h / 2 }, line: h.ln.id };
}

// ---------------------------------------------------------------- frames
export function pic(T, S = false) {
  L.resetIds(); LL.resetIds();
  const s = shotAt(Math.min(T, DUR - 1e-6)), ctx = { faces: [], S };
  const body = s.fn(T, ctx), noGrade = ["02", "29", "30", "31"].includes(s.id);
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
