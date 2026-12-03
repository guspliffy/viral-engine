// SomeOnesCrime, the Gardner heist, ROUGH DRAFT 1 board (typed from SHOT-SPEC.md, 3 Dec 2026; NOTES.md = hand-over).
// Exports (as villisca.mjs): W H FPS DUR HEAD LINE ORDER TIMELINE OPENING OPENING_OK parts(t) draw(t) probe(t). Picture = tools/svg2d/lib/crime-heist-sets.mjs (GH) +
// crime-heist-people.mjs (P); this file only times them, places the people (marks from the spec) and draws the captions (y 330, word by word).
// Renderer gh-render.mjs, mix gh-mix.mjs, one command gh-make.sh. Where the spec was silent the simplest reading is marked "READ:".
// Deterministic: no Math.random, no wall clock; every number comes from the spec and the voice files.
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, lerp, clamp, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { DEFS as SG_DEFS } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { toCam, scrK, proj, mkCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as GHL from "../../../../tools/svg2d/lib/crime-heist-sets.mjs";
import * as P from "../../../../tools/svg2d/lib/crime-heist-people.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { GH } = GHL;
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/heist/vo", SPEC = JSON.parse(readFileSync("storyboards/series/crime/heist/lines.json", "utf8"));
// READ: key words in the accent colour = the words the spec itself names as sync words (my pick, easy to change)
const KEY = /^(robbery|billion|strange|strangest|glass|breaking|vanished|reward|eagle|empty|dead|nothing|million|never|FBI|stamp|knife)$/i;

// ---------------------------------------------------------------- 1. the voice timeline (SHOT-SPEC section 1)
function wavLen(p) {   // seconds to the last 1/30 s hop with rms > 0.004 (16-bit mono), and the file length
  const b = readFileSync(p); let o = 12, sz = 0, off = 0, sr = 44100;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), s = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { off = o + 8; sz = Math.min(s, b.length - off); break; } o += 8 + s + (s & 1); }
  const hop = Math.round(sr / 30), N = Math.floor(sz / 2); let last = 0;
  for (let h = 0; h * hop < N; h++) { let a = 0, c = 0; for (let i = h * hop; i < Math.min(N, (h + 1) * hop); i++) { const v = b.readInt16LE(off + i * 2) / 32768; a += v * v; c++; } if (c && Math.sqrt(a / c) > 0.004) last = (h + 1) / 30; }
  return Math.min(last, N / sr);
}
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const ORDER = SPEC.lines.map((l) => l[0]);   // lines.json order, NOT sorted: L28 plays after L34
for (const ln of Object.values(LINE)) {
  const ws = ln.text.split(/\s+/), heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8"));
  ln.words = align(ws, heard); ln.len = Math.max(wavLen(`${VO}/${ln.id}.wav`), heard[heard.length - 1][2]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
const GAP = { L02: .50, L03: .55, L04: .35, L05: .53, L06: .40, L07: .25, L08: .20, L09: .45, L10: .75, L11: .55, L12: .35,
  L13: .45, L14: .50, L15: .60, L16: .60, L17: .35, L18: .30, L20: 2.00, L21: .50, L22: .40, L23: .35, L24: .50, L25: .55,
  L26: .40, L27: .35, L29: 4.35, L30: .35, L31: .30, L32: .80, L34: .45, L28: .60, L35: .40, L36: .45, L37: .38 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + (GAP[id] ?? 0.3) : 0; ln.end = ln.at + ln.len; prev = ln; } }   // GAP keyed on the line itself
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const A = (id) => LINE[id].at, E = (id) => LINE[id].end;
const Wd = (id, word, k = 0) => { const m = LINE[id].words.filter((q) => nw(q[0]) === word); if (!m[k]) throw new Error(`word ${id}:${word}#${k} missing`); return LINE[id].at + m[k][1]; };
export const wordT = Wd;
export const DUR = +(E("L37") + 0.73).toFixed(2);   // black from E(L37)+0.43 = 122.04; DUR 122.34 (spec section 1)
const BEEP = E("L37") + 0.25, BLACK = E("L37") + 0.43;   // the sensor blinks 121.86-122.04, then black

// ---------------------------------------------------------------- 2. the shot table (SHOT-SPEC section 2). 35 is split at its midpoint (director, 3 Dec): 35x shadow men, 35y the stones
const SHOTS = [];
const sh = (id, at, camId) => SHOTS.push({ id, at: () => at(), camId });
sh("1", () => 0); sh("2", () => 2.30);
sh("3a", () => A("L03") - .05); sh("3b", () => A("L03") - .05 + 1.40); sh("3c", () => Wd("L03", "disappeared") - .10);
sh("4a", () => A("L04") - .10); sh("4b", () => A("L04") - .10 + 1.45);
sh("5", () => A("L05") - .45); sh("6", () => A("L06") - .17); sh("7", () => A("L06") - .17 + 2.50);
sh("8", () => Math.min(Wd("L08", "stepped") + .03, A("L06") - .17 + 2.50 + 2.50)); sh("9", () => A("L09") - .07); sh("10", () => A("L10") - .47);
sh("11", () => A("L11") - .05); sh("12", () => A("L12")); sh("13", () => A("L13") - .28); sh("14", () => A("L14") - .10);
sh("15a", () => A("L15") - .37); sh("15b", () => A("L15") - .37 + 1.50);
sh("16a", () => A("L16") - .29); sh("16b", () => Wd("L16", "right") - .15);
sh("17a", () => A("L17")); sh("17b", () => Wd("L17", "they", 1) - .06);
sh("18a", () => A("L18") - .25); sh("18b", () => A("L18") - .25 + .95); sh("18c", () => A("L18") - .25 + 1.55); sh("18d", () => A("L18") - .25 + 2.45); sh("18e", () => A("L18") - .25 + 3.10);
sh("20", () => E("L18") + .40);
sh("21a", () => A("L20")); sh("21b", () => Wd("L20", "they", 1) - .05); sh("21c", () => Wd("L20", "took") - .15);
sh("22a", () => A("L21") - .35); sh("22b", () => Wd("L21", "how") - .10);
sh("23a", () => A("L22") - .03); sh("23b", () => Wd("L22", "and") + .10);
sh("24a", () => A("L23") - .18); sh("24b", () => A("L23") - .18 + 1.60); sh("25", () => Wd("L24", "vanished") - .03);
sh("26a", () => A("L25")); sh("26b", () => A("L25") + 1.60);
sh("27a", () => A("L26") - .15); sh("27b", () => Wd("L26", "were") + .29);
sh("28a", () => A("L27") - .20); sh("28b", () => Wd("L27", "door") - .20);
sh("29", () => E("L27") + .40); sh("30a", () => E("L27") + .40 + 2.20); sh("30b", () => A("L29") - .55);
sh("31a", () => A("L30") - .02); sh("31b", () => Wd("L30", "left") - .20); sh("31c", () => Wd("L30", "empty") - .06);
sh("32a", () => A("L31") - .03); sh("32b", () => Wd("L31", "they") - .07);
sh("33a", () => A("L32") - .05); sh("33c", () => Wd("L32", "taped") - .15); sh("33b", () => Wd("L32", "walls") - .25);
sh("35x", () => E("L32") + .25); sh("35y", () => E("L32") + .25 + 2.325);
sh("35b", () => A("L28") - .13);
sh("36a", () => A("L35") + .05); sh("36b", () => Wd("L35", "remember") - .10); sh("36c", () => Wd("L35", "today") - .10); sh("36d", () => Wd("L35", "for") - .10);
sh("37a", () => A("L36") - .08); sh("37b", () => Wd("L36", "nothing") - .10);
sh("38a", () => A("L37") - .18); sh("38b", () => Wd("L37", "there") + .25);
SHOTS.forEach((s) => { s.at = Math.max(0, s.at()); });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, at, end }) => ({ id, at, end }));
export const OPENING = SHOTS.filter((s) => s.at < 10.5).map((s) => ({ id: s.id, at: +s.at.toFixed(2), d: +s.d.toFixed(2), ok: s.d <= 2.6 + 1e-6 }));
export const OPENING_OK = OPENING.every((s) => s.ok);
export const LONG = SHOTS.filter((s) => s.d > 2.5 + 1e-6).map((s) => `${s.id} ${s.d.toFixed(2)}`);   // framings over 2.5 s (the rule)
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- 3. captions (villisca's, y 330 in every shot)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!:]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y = 330, x = 540) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y, x });
}

// ---------------------------------------------------------------- 4. board helpers (copied from gh-combined-sheet.mjs; `n` renamed `ns` per docs/rules/playbook.md)
const ns = (v) => Math.round(v * 10) / 10;
const at = (s, x, y, k) => `<g transform="translate(${ns(x)},${ns(y)}) scale(${k})">${s}</g>`;
const clip = (id, x, y, w, h, inner) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const HM = { cop_s: 1.74, cop_t: 1.88, guard: 1.78, guard2: 1.80, morning: 1.78 };   // metres
const LOG = [];
let CUR = "";
const eo = (t, a, b) => P.ease(clamp((t - a) / (b - a)));   // eased ramp
const rp = (t, a, b) => clamp((t - a) / (b - a));           // linear ramp
const mv = (A_, B_, u) => ({ C: A_.C.map((v, i) => lerp(v, B_.C[i], u)), T: A_.T.map((v, i) => lerp(v, B_.T[i], u)), f3: lerp(A_.f3, B_.f3, u) });   // camera move (SHOT-SPEC section 2)
const l3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const KEYS = { n: 0 };
// a person standing at world (x, y feet, z): scale from the camera depth and the real height. CHANGE vs the sheet: when o.headY is given the feet depth test is skipped (only the head depth must be >= 0.3)
function stand(K, who, x, z, o = {}, y = 0) {
  const q = toCam(K, [x, y, z]); let S = null, k = 0; const g = P.geo(who, o);
  if (o.headY == null) {
    if (q[2] < 0.3) { LOG.push(`${CUR}  ${who} at [${x},${z}]: behind / at the lens (depth ${ns(q[2])} m), not drawn`); return null; }
    S = scrK(K, q); k = K.f3 / q[2] * HM[who] / P.castH(who);
  } else {
    const qh = toCam(K, [x, o.headY, z]); if (qh[2] < 0.3) { LOG.push(`${CUR}  ${who}: head behind / at the lens (depth ${ns(qh[2])} m), not drawn`); return null; }
    k = K.f3 / qh[2] * HM[who] / P.castH(who); const sh_ = scrK(K, qh); S = [sh_[0], sh_[1] - g.hc * k];   // anchor by the head centre's height
  }
  const head = 2.05 * P.HD[who].hh * k, tall = P.castH(who) * k;
  LOG.push(`${CUR}  ${who}: depth ${ns(q[2])} m, head ${Math.round(head)} px, standing height ${Math.round(tall)} px, feet at screen (${Math.round(S[0])}, ${Math.round(S[1])}), k ${Math.round(k * 1000) / 1000}`);
  const card = (p) => { const c = toCam(K, p); if (c[2] < 0.1) return [0, 0]; const s = scrK(K, c); return [(s[0] - S[0]) / k, (s[1] - S[1]) / k]; };   // a world point -> card px
  const rim = o.rimC ? { rim: o.rimC, rimW: 3 / k, rimSide: o.rimSide ?? -1 } : {};
  let gr = {};
  if (o.mode) { let pool = null; if (o.pool) { const c = toCam(K, o.pool.slice(0, 3)); if (c[2] > 0.1) { const s = scrK(K, c); pool = [(s[0] - S[0]) / k, (s[1] - S[1]) / k, o.pool[3] * K.f3 / c[2] / k]; } } gr = { grade: { mode: o.mode, pool } }; }
  const opts = { ...o }; for (const d of ["rimC", "rimSide", "mode", "pool", "headY", "extra", "wrap", "minDep"]) delete opts[d];
  const wf = o.wrap || ((s) => s);
  return { S, k, g, card, dep: q[2], head, svg: wf(at(P.cast(who, { ...rim, ...gr, k, ...opts }) + (o.extra || ""), S[0], S[1], k)) };
}
// two passes: pass 1 without arms gives card() + geometry, pass 2 asks arms(st) for the arm list (so a wrist can be a world point)
function standA(K, who, x, z, o, y, armsFn) { const a = stand(K, who, x, z, { ...o, arms: o.arms }, y); if (!a) return null; LOG.pop(); const arms = armsFn(a); return stand(K, who, x, z, { ...o, arms }, y); }
const people = (list, ordered = false) => (ordered ? list : list.filter(Boolean).sort((a, b) => b.dep - a.dep)).map((x) => (x ? x.svg : "")).join("");   // far to near
const LOBBY = { mode: "lobby", pool: [-0.70, 0.95, 4.22, 2.0] }, BASE = { mode: "basement", pool: [0.80, 0.90, 4.30, 1.7] };
const GAL = { mode: "gallery" }, COURT = { mode: "court" }, MEM = { mode: "memory" }, STREET = { mode: "street" }, MORN = { mode: "morning", pool: [2.3, 1.4, 2.0, 2.5] };
const ph = (dist) => dist / 1.40;   // walk phase: distance walked / 1.40 m (one cycle = two steps)
// occluder: hulls of world boxes drawn black in a mask over white; the picture is shown only outside them
const hull = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
function occl(K, boxes, svg, id) {
  let m = `<rect width="1080" height="1920" fill="#fff"/>`;
  for (const [a, b] of boxes) { const pts = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) { const q = toCam(K, [x, y, z]); if (q[2] < 0.05) continue; pts.push(scrK(K, q)); } if (pts.length < 3) continue; m += `<polygon points="${hull(pts).map((q) => `${ns(q[0])},${ns(q[1])}`).join(" ")}" fill="#000"/>`; }
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${m}</mask><g mask="url(#${id})">${svg}</g>`;
}
const CONSOLE = [[[-1.3, 0, 3.55], [1.3, 1.08, 3.85]], [[-1.3, 0, 3.85], [1.3, 0.76, 4.45]], [[-0.70, 0.76, 3.76], [-0.28, 1.13, 4.20]]];   // ledge, work surface, monitor
// HAVE: the lib owner flips each to true when it lands (NOTES.md "MISSING APIs"); the board uses the fallback until then
export const HAVE = { gloveArm: !!P.gloveArm, canvasLift: true, keyX: true, stairs: true, etchOff: true, eagleOff: true,
  tear: true, cinderCull: true, headphones: true, keyRing: true };   // all true since the lib commit 7377622 (director, 3 Dec)
// gloved forearm from a frame edge (frame px). Until HAVE.gloveArm: the rig's P.arm with a glove colour and a navy sleeve
const gloveArm = (o) => HAVE.gloveArm ? P.gloveArm(o) : P.arm({ edge: o.edge, at: o.at }, { x: o.wrist[0], y: o.wrist[1] }, { pose: o.pose, handCol: "#17161d", sleeve: "#232a46", frame: 1, scale: (o.handPx ?? 240) / 200 });
// one picture: the set (GH.shot camId u t over) + the people (K, u, t, T) over it. P.setTime ONCE per frame (it resets the clip ids); the set may call back into the
// people lib (shot 1's feed card), so the second call is setClock (time only, ids keep counting). over may be a function of (K, u, t).
function scene(label, camId, u, t, T, over, ppl) {
  CUR = `shot ${label}`; P.setTime(T);
  const K0 = GH.shotCam(camId, u), ov0 = typeof over === "function" ? over(K0, u, t) : (over || {});
  const K = ov0.cam ? mkCam(ov0.cam.C, ov0.cam.T, ov0.cam.f3) : K0;
  const set = GH.shot(camId, u, t, { marks: () => [], ...ov0 }); P.setClock(T);
  return set + (ppl && K ? ppl(K, u, t, T) : "");
}
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// shot 1: the guard's right hand (P.pressHand, frame px) over the buzzer; the set draws the monitor, the people lib's feed card goes in as o.feedCard
const hand1 = (K, t) => {
  const press = ramp(t, 0.4, 0.52) * (1 - ramp(t, 1.1, 1.25)), slide = ramp(t, 1.1, 1.4), trem = t < 0.4 ? 3 * Math.sin(t * 2 * Math.PI * 9) : 0;
  const B = proj(K, [-0.53, 0.85, 4.30]);
  LOG.push(`${CUR}  guard right hand: button (${Math.round(B[0])}, ${Math.round(B[1])}), press ${ns(press * 100) / 100}, slide ${ns(slide * 100) / 100}`);
  return P.gradeSvg(P.pressHand({ btn: B, press, slide, tremble: trem }), "lobby", [800, 1520, 420], 0.5);
};
const feed1 = (K) => (u, t) => { const c = toCam(K, [-0.45, 1.0, 4.2]), w = 0.25 * K.f3 / c[2], Rw = Math.round(w), Rh = Math.round(w * 380 / 500); return `<g transform="scale(${ns(500 / Rw * 1000) / 1000})">${P.feedCard(t, { x: 0, y: 0, w: Rw, h: Rh }, { bg: false })}</g>`; };
const maglite = (o = {}) => GH.props.maglite(o);
const veil = (col, op, extra = "") => `<rect width="1080" height="1920" fill="${col}" opacity="${op}"${extra}/>`;

// ---------------------------------------------------------------- 5. the shots. FN[id](t, T, s): t = s into the shot, T = board seconds, s = the TIMELINE entry
const FN = {};
const bump = (t, a, b) => Math.sin(Math.PI * rp(t, a, b));
const UG = { shirt: "#cdbb93", trou: "#4d4638", shoe: "#2a2220", skin: P.HD.guard.sk };
const holdBar = { d: 34, fill: "#101018" };   // a plain bar in a `hold` hand (the prop is the bar: the sets' maglite is drawn at the hand where the spec asks)
const armGeo = (who, o = {}) => P.geo(who, o);
// shot 1: the night guard's thumb over the door buzzer, two cops on his monitor (approved frame0-full-v2)
FN["1"] = (t, T) => scene("1", "1", t / 2.3, t, T, (K) => ({ feedCard: feed1(K) }), (K, u, tt) => hand1(K, tt));
// shot 2: two cops step in out of the wet street (CAMS 2 marks swapped: path 1 = COP_S enters first, path 2 = COP_T; Departure D5)
FN["2"] = (t, T) => { const u = clamp(t / 1.03); return scene("2", "2", u, t, T, {}, (K) => {
  const mk = GH.CAMS["2"].o.marks(u), rim = { rimC: "#e8a860", rimSide: -1 }, gT = armGeo("cop_t");
  const cs = stand(K, "cop_s", mk[0][0], mk[0][1], { ...LOBBY, ...rim, walk: ph(Math.hypot(0.1, 1.0) * u), e: { brim: 1.0 } });
  const ct = stand(K, "cop_t", mk[1][0], mk[1][1], { ...LOBBY, ...rim, walk: ph(Math.hypot(0.05, 1.1) * u), tilt: -4 * bump(t, 0.45, 0.75), e: { brim: 1.0 }, arms: ["down", { to: [88, gT.waist + 50], elbow: [150, gT.waist - 120], pose: "hold", bar: holdBar }] });
  return people([cs, ct]); }); };
// shot 3a: COP_T from behind pushes the street door shut (his RIGHT glove, the one nearer the door: Departure D6). READ: the door leaf only moves while the glove is on it (B2): door ease 0.70-1.00 s
FN["3a"] = (t, T) => {
  const door = (tt) => 0.84 * (1 - P.ease(clamp((tt - 0.7) / 0.3))), LP = (tt) => { const a = door(tt) * 95 * Math.PI / 180; return [-0.5 + 0.85 * Math.cos(a), 1.25, 0.03 + 0.85 * Math.sin(a)]; };
  return scene("3a", "3a", 0, t, T, { door: (u, tt) => door(tt) }, (K) => {
    const g = armGeo("cop_t"), rest = [95, g.waist + 30], w = eo(t, 0.35, 0.70) * (1 - 0.35 * rp(t, 1.10, 1.40) - 0.65 * eo(t, 1.10, 1.45));   // drop: slower, in two parts (armcheck ARM_POP, FIX-D1 11)
    return people([standA(K, "cop_t", 0.52, 0.42, { ...LOBBY, back: true, q: 0, rimC: "#cfe4ff", rimSide: 1, e: { turn: -0.3, brim: 1.0 } }, 0, (a) => { const p = a.card(LP(Math.max(t, 0.7))), to = [lerp(rest[0], p[0], w), lerp(rest[1], p[1], w)]; return ["down", { to, elbow: [to[0] + 70, to[1] + 220], pose: "palm" }]; })]); }); };
// shot 3b: the push past the cop to the young guard, seated behind his console
const CAM3B = { A: { C: [0.62, 1.70, 0.10], T: [-0.20, 1.55, 4.85], f3: 1300 }, B: { C: [0.05, 1.52, 3.30], T: [-0.22, 1.28, 4.95], f3: 2000 } };
FN["3b"] = (t, T) => { const cam = mv(CAM3B.A, CAM3B.B, P.ease(t / 2.05)); return scene("3b", "3b", P.ease(t / 2.05), t, T, { cam, lift: 0.10 }, (K) => {
  const zc = lerp(4.95, 5.01, eo(t, 0.3, 0.8)), up = eo(t, 0.57, 1.0), looks = t < 0.9 ? [0.8, 0.15] : t < 1.4 ? [-0.2, 0.1] : [0.8, 0.15], blink = (t > 1.6 && t < 1.7) || (t > 1.78 && t < 1.88) ? 1 : 0;
  const g = armGeo("guard", { pose: "chair" }), nape = { to: [-72, g.chin + 24], elbow: [-210, g.shY + 70], pose: "palm" }, rest = { to: [-100, g.waist + 10], elbow: [-170, g.shY + 120] };
  const arm0 = up < 0.02 ? "down" : { pose: "palm", to: l3(rest.to, nape.to, up), elbow: l3(rest.elbow, nape.elbow, up) };
  const Gd = stand(K, "guard", -0.25, zc, { ...LOBBY, q: 0.6, pose: "chair", e: { mouth: "half", brow: 0.4, lid: blink ? 0.9 : 0, look: looks }, breathP: 2.2, breathK: 1.6, arms: [arm0, "down"] });
  const Ct = stand(K, "cop_t", 0.00, 1.20, { ...LOBBY, back: true, q: 0, minDep: 0.35, e: { turn: -0.3, brim: 1.0 }, arms: ["down", "down"] });
  return (Gd ? occl(K, CONSOLE, Gd.svg, "occ-3b-0") : "") + (Ct && Ct.dep >= 0.35 && t < 0.75 ? Ct.svg : ""); }); };
// shot 3c: the guard's view over the ledge: both cops at the desk, legs hidden by the console
FN["3c"] = (t, T) => { const cam = mv({ C: [-0.15, 1.25, 4.70], T: [0.15, 1.15, 0.8], f3: 1700 }, { C: [-0.15, 1.25, 4.60], T: [0.15, 1.15, 0.8], f3: 1800 }, P.ease(t / 2.28));
  return scene("3c", "3b", 1, t, T, { cam }, (K) => {
    const s1 = eo(t, 0.3, 1.0), x = lerp(0.60, 0.40, s1), z = lerp(1.00, 1.55, s1), gT = armGeo("cop_t");
    const cs = stand(K, "cop_s", x, z, { ...LOBBY, walk: ph(0.57 * s1) * (s1 > 0 && s1 < 1 ? 1 : 0), tilt: -4 * eo(t, 1.2, 1.5), e: { brim: 1.0 } });
    const ct = stand(K, "cop_t", -0.05, 1.15, { ...LOBBY, e: { brim: 1.0 }, arms: ["down", { to: [70, gT.waist + 70], elbow: [140, gT.waist - 60], pose: "hold", bar: holdBar }] });
    return occl(K, CONSOLE, people([cs, ct]), "occ-3c-0"); }); };
// shot 4: the Dutch Room today, the empty Storm frame and the torch pool
FN["4a"] = (t, T) => scene("4a", "4", 0.45 * clamp(t / 1.45), t, T, { cam: mv({ C: [-0.40, 2.40, 6.20], T: [-1.6, 2.0, 9.0], f3: 1300 }, { C: [-0.50, 2.38, 6.45], T: [-1.6, 2.0, 9.0], f3: 1400 }, P.ease(t / 1.45)) }, null);   // FIX-D1 2: the opening check read 4a as "SAME as 4" (3b): a new angle, the wall at an angle with the floor tiles in the bottom third
FN["4b"] = (t, T) => scene("4b", "4", 1, t + 1.45, T, { cam: mv({ C: [-1.20, 2.78, 6.90], T: [-0.95, 2.90, 9.0], f3: 1500 }, { C: [-1.18, 2.80, 7.10], T: [-0.95, 2.90, 9.0], f3: 1600 }, P.ease(t / 1.37)) }, null);

// the forearms of a figure the console mask would hide (they lie ON the ledge top): the same svg again, clipped to a window round each contact (frame px)
const winClip = (id, svg, pts, w = 110, up = 150, dn = 30) => pts.map((p, i) => clip(`${id}-${i}`, ns(p[0] - w), ns(p[1] - up), 2 * w, up + dn, svg)).join("");
// shot 5: COP_S leans over the ledge into the guard's face; COP_T waits by the door; the guard in the foreground, back view (over his shoulder)
FN["5"] = (t, T) => { const u = P.ease(t / 1.65), cam = mv({ C: [0.05, 1.62, 5.50], T: [-0.30, 1.40, 3.30], f3: 1600 }, { C: [0.03, 1.63, 5.40], T: [-0.30, 1.40, 3.30], f3: 1650 }, u);
  return scene("5", "5", u, t, T, { cam }, (K) => {
    const lean = 28 * eo(t, 0, 0.8), tilt = -12 * eo(t, 0.8, 1.0), w = eo(t, 0.35, 0.8), gS = armGeo("cop_s"), gT = armGeo("cop_t"), talk = t > 0.45 && t < 1.45 && Math.sin(t * 40) > -0.2 ? "open" : "line";
    const base = { ...LOBBY, q: -0.2, lean, tilt, e: { brim: 1.0, glint: 0.6 * bump(t, 0.7, 1.1), mouth: talk }, still: false };
    const cA = [-0.10, 1.08, 3.62], cB = [-0.45, 1.08, 3.62];   // screen left / right contacts
    const mkS = (svgOnly) => standA(K, "cop_s", -0.30, 3.22, base, 0, (a) => { const pa = a.card(cA), pb = a.card(cB), ra = [-92, gS.waist + 4], rb = [92, gS.waist + 4];
      return [{ to: l3(ra, pa, w), elbow: [lerp(-190, pa[0] - 120, w), lerp(gS.shY + 120, pa[1] + 120, w)], pose: "palm" }, { to: l3(rb, pb, w), elbow: [lerp(190, pb[0] + 120, w), lerp(gS.shY + 120, pb[1] + 120, w)], pose: "palm" }]; });
    const cs = mkS(), ct = stand(K, "cop_t", 0.35, 0.90, { ...LOBBY, q: 0, e: { brim: 1.0 }, arms: ["down", { to: [70, gT.waist + 70], elbow: [140, gT.waist - 60], pose: "hold", bar: holdBar }] });
    const g0 = stand(K, "guard", GUARD5[0], GUARD5[1], { ...LOBBY, pose: "chair", back: true, headY: 1.34 }); LOG.pop(); const gd = stand(K, "guard", GUARD5[0], GUARD5[1], { ...LOBBY, pose: "chair", back: true, headY: 1.34, q: 0, e: { turn: -0.2 }, breathP: 2.2, breathK: 1.6, headX: -20 / g0.k * bump(t, 0.5, 0.9) });
    const fa = w > 0.9 && cs ? winClip("fa5", cs.svg, [proj(K, cA), proj(K, cB)], 60, 90, 25) : "";
    return occl(K, CONSOLE, people([ct, cs]), "occ-5-0") + fa + (gd ? gd.svg : ""); }); };
const GUARD5 = [-0.28, 4.76];   // FIX-D1 12: head centre at frame (990,1404), head 608 px (solved from the shot-5 camera; headY 1.34 m)
// shots 6 + 7: under the desk. The guard is the LIB figure (P.cast guard, pose "chair", 3/4 view): his left hand (screen right) comes down to the red button, the thigh and knee
// are the lib's. Frame px: Wr = the left wrist; k = hand scale (hp / 200). The camera is pulled in on the button (FIX-D1 2: tight, button large) and lit by the desk lamp (warm key).
const CAM6 = { A: { C: [0.25, 0.56, 4.80], T: [-0.10, 0.64, 4.43], f3: 1500 }, B: { C: [0.23, 0.565, 4.77], T: [-0.10, 0.64, 4.43], f3: 1560 } };
const lamp6 = (B, t) => `<defs><radialGradient id="lamp6" cx="${ns(B[0] - 260)}" cy="${ns(B[1] - 420)}" r="1100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc060" stop-opacity="0.62"/><stop offset="0.5" stop-color="#ff9a40" stop-opacity="0.26"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient></defs>` + `<rect width="1080" height="1920" fill="#ffd8a0" opacity="0.30" style="mix-blend-mode:multiply"/><rect width="1080" height="1920" fill="url(#lamp6)" style="mix-blend-mode:screen" opacity="${(0.92 + 0.05 * Math.sin(t * 9)).toFixed(2)}"/>`;
function underGuard(Wr, hp, o = {}) {   // the left hand + sleeve from the right edge (rig arm) over the lib's seated legs (P.cast guard, pose chair, 3/4 view), clipped below the lap: no face
  const k = hp / 200, g = P.geo("guard", { pose: "chair" }), An = o.anchor || Wr, S = [An[0] + 120, An[1] + 250 - k * (g.waist + 10)], y0 = ns(Wr[1] + 540);
  const legs = at(P.cast("guard", { k, pose: "chair", q: 0.9, e: { mouth: "tight" }, breathP: 2.2, breathK: 1.6, arms: ["down", "down"] }), S[0], S[1], k);
  return clip(o.id || "ug", -200, y0, 1600, 2400, legs) + P.arm({ edge: "right", at: 0.5 }, { x: Wr[0], y: Wr[1] }, { pose: o.pose || "open", handCol: UG.skin, skin: UG.skin, sleeve: UG.shirt, frame: 1, scale: k });
}
FN["6"] = (t, T) => scene("6", "6", 0, t, T, { cam: mv(CAM6.A, CAM6.B, P.ease(t / 2.5)), lift: 0.30, amt: 0.30 }, (K, u) => {
  const B = proj(K, [0, 0.66, 4.43]), jig = t < 1.0 ? 4 * Math.sin(t * 2 * Math.PI * 5) : 0, gap = 60 - 20 * eo(t, 1.95, 2.10), hp = 450;
  LOG.push(`${CUR}  alarm button (${Math.round(B[0])}, ${Math.round(B[1])}), fingertip gap ${gap}`);
  const W_ = [B[0] + 40 + gap + 0.92 * hp, B[1] - 6];
  return `<g transform="translate(0,${ns(jig)})">${underGuard(W_, hp)}</g>` + lamp6(B, t); });
FN["7"] = (t, T) => scene("7", "7", t / 2.5, t, T, { lift: 0.30, amt: 0.30 }, (K, u) => {
  const B = proj(K, [0, 0.66, 4.43]), hp = 300, fist = eo(t, 1.6, 1.9), slide = eo(t, 1.9, 2.3), walk = eo(t, 2.15, 2.5);
  const Wr = [B[0] + 40 + 60 + 0.92 * hp + 420 * slide, B[1] - 6 + 40 * slide];
  let s = Wr[0] < 1250 ? underGuard(Wr, hp, { pose: fist > 0.5 ? "grip" : "open", anchor: [B[0] + 40 + 60 + 0.92 * hp, B[1] - 6] }) : "";
  // COP_S's shoes beyond the desk, front (still; one heel turns out 10 deg at 18.3)
  const sx = B[0] - 250, sy = B[1] + 40, shoe = (x, a) => `<g transform="translate(${ns(x)},${ns(sy)}) rotate(${a})"><path d="M-60,-20q0,-110 10,-170h100q10,60 10,170q0,30 -60,30t-60,-30z" fill="#1a1a2a" stroke="#1c1a28" stroke-width="5"/><path d="M-60,-6q60,24 120,0" stroke="#4a4a6a" stroke-width="6" fill="none" opacity="0.6"/></g>`;
  s = `<path d="M${ns(sx - 130)},${ns(sy - 230)}h400v230h-400z" fill="#101428" stroke="#1c1a28" stroke-width="5"/>` + shoe(sx - 40, 0) + shoe(sx + 150, 10 * eo(t, 1.5, 1.8)) + s;
  // the guard's legs step out to the right edge past the kneehole: the lib's profile figure walking (two steps)
  if (walk > 0) s += clip("lw7", 0, ns(sy + 330), 1080, 1900, `<g transform="translate(${ns(620 + 200 * rp(t, 2.15, 2.5))},1700) scale(1.5)">${P.cast("guard", { side: 1, walk: ph(1.4 * walk), k: 1.5, near: { to: [20, -330], pose: "open" }, far: { to: [-10, -330], pose: "open" } })}</g>`);
  return s; });

// shot 8: medium shot, waist up, no feet (D7): the guard shoved to the wall, COP_T cuffs him from behind (D3: no COP_S)
FN["8"] = (t, T) => { const u = P.ease(t / 1.5), cam = mv({ C: [1.45, 1.35, 1.45], T: [2.40, 1.45, 2.30], f3: 1200 }, { C: [1.45, 1.35, 1.45], T: [2.32, 1.38, 2.30], f3: 1350 }, u);
  return scene("8", "8", u, t, T, { cam }, (K) => {
    const g = armGeo("guard", { side: 1 }), cu = [[-70, g.waist + 30], [-40, g.waist + 44]], swing = 1 - eo(t, 0.8, 0.95), dx = -60 * (1 - eo(t, 0, 0.1));
    const Gd = stand(K, "guard", 2.36, 2.30, { ...LOBBY, side: 1, e: { turn: -0.55, press: 1, brow: 1, shock: 0.8, mouth: t < 1.0 ? "o" : "tight", look: [-0.9, 0.2], brim: 0, tailK: -14 * bump(t, 0.12, 0.45) }, still: false, breathP: 1.0, breathK: 1.6, nod: 0, near: { to: cu[0], pose: "grip" }, far: { to: cu[1], pose: "grip" },
      over: P.cuffRings([cu[0][0] + 6, cu[0][1] - 4], [cu[1][0] - 2, cu[1][1] + 6], 0, 0, -90, -90, { swing }), wrap: (x) => `<g transform="translate(${ns(dx)},${ns(2 * bump(t, 0.95, 1.1) * 3)})">${x}</g>` });
    const Ct = stand(K, "cop_t", 1.95, 2.15, { ...LOBBY, back: true, q: 0, lean: 10, e: { turn: -0.3, brim: 1.0 }, arms: [{ to: [-30, -330], pose: "palm" }, { to: [60, -150 + 8 * bump(t, 0.8, 1.0)], pose: "grip" }] });
    return people([Ct, Gd]); }); };
// shot 9: the second guard walks into it and is taken (lobby corridor, CAMS 9 pan)
FN["9"] = (t, T) => { const u = P.ease(t / 2.25); return scene("9", "9", u, t, T, {}, (K) => {
  const a = eo(t, 0, 1.0), b = eo(t, 1.2, 2.25), g2 = [lerp(lerp(4.2, 2.95, a), 2.36, b), lerp(lerp(4.5, 4.25, a), 3.25, b)], ct = [lerp(lerp(1.55, 2.60, eo(t, 0, 1.2)), 2.05, b), lerp(lerp(4.25, 4.22, eo(t, 0, 1.2)), 2.95, b)];
  const d2 = Math.hypot(1.25, 0.25) * a + Math.hypot(0.59, 1.0) * b, dt = Math.hypot(1.05, 0.03) * eo(t, 0, 1.2) + Math.hypot(0.55, 1.27) * b;
  const gG = armGeo("guard2"), cT = armGeo("cop_t");
  const G2 = stand(K, "guard2", g2[0], g2[1], { ...LOBBY, q: -0.7 * eo(t, 1.4, 2.2), walk: ph(d2), e: { brow: 0.9 * eo(t, 0.9, 1.1), shock: 0.8 * bump(t, 0.9, 1.6), mouth: t > 1.0 && t < 1.3 ? "gasp" : "tight", look: [-0.6, 0.1], lid: t > 1.5 ? 1 : 0.12 }, still: false, arms: [{ to: [-70, gG.waist + 70], elbow: [-130, gG.waist - 40], pose: "hold", bar: holdBar }, "down"] });
  const Gd = stand(K, "guard", 2.36, 2.30, { ...LOBBY, side: -1, e: { press: 1, brim: 0, mouth: "tight", lid: 0.5 }, still: true });
  const Ct = standA(K, "cop_t", ct[0], ct[1], { ...LOBBY, back: true, q: 0, walk: t < 1.2 || t > 2.25 ? undefined : ph(dt), e: { turn: -0.3, brim: 1.0 } }, 0, (c) => { const w = eo(t, 0.8, 1.25), wr = c.card([g2[0], 1.0, g2[1] + 0.1]); return [{ to: l3([-60, cT.waist + 60], wr, w), pose: "grip" }, "down"]; });   // FIX-D1 11: both targets lie on his left (screen left): one arm takes the wrist, the other stays down (it crossed the body to the shoulder)
  return people([G2, Gd, Ct]); }); };
// shot 10: between the two guards' heads, from behind the wall: COP_S says it, close and polite
FN["10"] = (t, T) => { const u = P.ease(t / 1.8), cam = mv({ C: [3.45, 2.10, 2.78], T: [1.85, 1.62, 2.80], f3: 1100 }, { C: [3.45, 2.10, 2.78], T: [1.85, 1.62, 2.80], f3: 1250 }, u);
  return scene("10", "10", u, t, T, { cam }, (K) => {
    const lean = 35 * eo(t, 0, 0.8), w = eo(t, 0.4, 0.8), gS = armGeo("cop_s");
    const Gd = stand(K, "guard", 2.36, 2.30, { ...LOBBY, headY: 1.66, e: { brow: 0.6, mouth: "tight", look: l3([0, 0.2], [-1, 0.1], eo(t, 0.7, 0.9)), brim: 0 }, still: false, breathP: 1.2, breathK: 1.6 });
    const G2 = stand(K, "guard2", 2.36, 3.25, { ...LOBBY, headY: 1.68, e: { lid: 1, mouth: "tight", brow: 0.5 }, still: false, breathP: 1.2, breathK: 1.6 });
    const Cs = standA(K, "cop_s", 1.90, 2.72, { ...LOBBY, headY: 1.62, lean, tilt: 10 * eo(t, 0, 0.8), e: { brim: 1.0, glint: bump(t, 0.55, 1.0), mouth: t > 0.45 && t < 1.4 && Math.sin(t * 36) > -0.2 ? "open" : "line" } }, 0, (c) => { const pa = c.card([2.36, 1.40, 2.05]), pb = c.card([2.36, 1.40, 3.50]); return [{ to: l3([-90, gS.waist], pa, w), pose: "palm" }, { to: l3([90, gS.waist], pb, w), pose: "palm" }]; });
    return people([Cs, Gd, G2], true) + (HAVE.cinderCull ? "" : veil("#0a1020", 0.5, ' style="clip-path:inset(0 0 55% 0)"')); }); };
// shot 11: guard POV: gloves wrap tape across his eyes, three bands. The lib's floating glove gets a sleeve (B1)
FN["11"] = (t, T) => scene("11", "11", 0, t, T, { hand: (x, y) => gloveArm({ edge: "right", at: 0.85, wrist: [x, y], pose: "grip", handPx: 330, who: "cop_t" }) }, null);
// shot 12: both guards on the basement floor, taped and cuffed, apart (the guard-scale fix: equal depth)
const floorG = (K, a) => { const g1 = stand(K, "guard", 0.35, 4.55, { ...BASE, q: 0.6, pose: "floor", arms: "cuffed", cuffTo: "pipe", pull: 0.2, e: { tape: 1, mouth: "tight", sweat: 0.12, tailPipe: 1, turn: 0.55 }, tilt: 14, still: false, breathP: 2.2, breathK: 1.6, ...(a.g1 || {}) });
  const g2 = stand(K, "guard2", 1.25, 4.10, { ...BASE, q: -0.6, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", pull: 0.2, e: { tape: 1, mouth: "pant", turn: -0.55 }, tilt: -6, ...(a.g2 || {}) });
  return people([g1, g2], true); };
FN["12"] = (t, T) => { const u = P.ease(t / 2.41), cam = mv({ C: [0.05, 1.35, 2.65], T: [0.80, 0.72, 4.33], f3: 1450 }, { C: [0.12, 1.32, 2.85], T: [0.80, 0.72, 4.33], f3: 1500 }, u), tst = bump(t, 1.2, 1.45);
  return scene("12", "12", u, t, T, { cam }, (K) => floorG(K, { g1: { pull: 0.2 + 0.6 * tst, rock: 6 * tst * Math.sin(t * 50), e: { tape: 1, mouth: "tight", sweat: 0.12, tailPipe: 1, turn: 0.55 } }, g2: { e: { tape: 1, mouth: "pant", turn: lerp(-0.55, -0.3, eo(t, 0.5, 2.0)) } } })); };
// shot 13: a glove flips open the guard's wallet; the lib's floating glove gets a sleeve; one thumb tap at 1.6 s
FN["13"] = (t, T) => { const tap = 8 * bump(t, 1.6, 1.7); return scene("13", "13", 0, t, T, { hand: (x, y, rot, sc) => gloveArm({ edge: "bottom", at: 0.72, wrist: [x, y + tap], pose: "open", handPx: 162.5 * sc, rot, who: "cop_s" }) }, null); };
// shot 14: the cop's mouth at the taped guard's ear promises a reward; on "reward" (local 1.96) the guard's head lifts toward the voice
const CAM14 = { A: { C: [0.40, 0.98, 3.90], T: [0.40, 0.92, 4.55], f3: 1400 }, B: { C: [0.40, 0.97, 3.98], T: [0.40, 0.92, 4.55], f3: 1550 } };
const g14 = (t, o = {}, mo = "open") => ({ ...BASE, q: 0.35, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, sweat: 0.55 * (((t / 1.4) % 1) * 0.9 + 0.1), damp: 1, mouth: t > 1.96 ? mo : "tight", turn: 0.35 + 0.15 * eo(t, 1.96, 2.2), hang: 0 }, tilt: 4 - 5 * eo(t, 1.96, 2.2), still: false, breathP: 2.2, breathK: 1.6, ...o });
const draw14 = (K, t, mo = "open") => {
  const xs = lerp(0.66, 0.86, eo(t, 1.6, 2.3)), Cs = t < 2.4 ? stand(K, "cop_s", xs, 4.72, { ...BASE, headY: 0.99, q: -0.7, e: { brim: 1.0, mouth: t > 0.2 && t < 1.8 && Math.sin(t * 22) > -0.3 ? "open" : "line" }, still: false }) : null;
  const Gd = stand(K, "guard", 0.35, 4.55, g14(t, {}, mo)); return people([Cs, Gd], true); };
FN["14"] = (t, T) => { const u = P.ease(t / 2.5); return scene("14", "14", u, t, T, { cam: mv(CAM14.A, CAM14.B, u) }, (K) => draw14(K, t)); };

// ---- helpers for the insert shots: a world point -> frame px, a hand that reaches a fingertip target from a frame edge
const root = (edge, at) => edge === "right" ? [1100, at * 1920] : edge === "left" ? [-20, at * 1920] : edge === "bottom" ? [at * 1080, 1940] : [at * 1080, -20];
const reach = (tip, edge, at, handPx, f = 0.92) => { const r = root(edge, at), d = [r[0] - tip[0], r[1] - tip[1]], m = Math.hypot(d[0], d[1]) || 1; return [tip[0] + d[0] / m * f * handPx, tip[1] + d[1] / m * f * handPx]; };
const kpm = (K, p) => K.f3 / toCam(K, p)[2];   // px per metre at a world point
const sc3 = (K, p, dx = 0.1) => { const a = proj(K, p), b = proj(K, [p[0] + dx, p[1], p[2]]); return { a, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, s: Math.hypot(b[0] - a[0], b[1] - a[1]) / (dx * 1000) }; };
// courtyard, no person
FN["15a"] = (t, T) => scene("15a", "15a", P.ease(t / 1.5), t, T, {}, null);
FN["15b"] = (t, T) => scene("15b", "15b", P.ease(t / 1.65), t, T, {}, null);
// shot 16: the guard looks up at the smash above (basement looking up; GUARD2 not in this framing: D9)
FN["16a"] = (t, T) => { const u = P.ease(t / 2.48); return scene("16a", "16", u, t, T, {}, (K) => {
  const jerk = eo(t, 0.10, 0.20), Gd = stand(K, "guard", 0.35, 4.55, { ...BASE, headY: 0.95, q: 0.2, pose: "floor", arms: "cuffed", cuffTo: "pipe", pull: 0.2 + 0.7 * bump(t, 0.1, 0.45), tilt: -16 * jerk, e: { tape: 1, mouth: t < 0.15 ? "tight" : t < 0.55 ? "o" : "tight", tailPipe: 1, turn: 0.3 }, still: t > 0.2 && t < 0.7, breathP: 2.2, breathK: 1.6 });
  return people([Gd]); }); };
FN["16b"] = (t, T) => scene("16b", "16", 1, t + 2.48, T, { cam: { C: [0.55, 0.80, 4.30], T: [1.30, 2.45, 4.0], f3: 1000 } }, null);
// shot 17a: the empty frame on the floor among the glass; the knife starts along its edge (gloves only, from the bottom right)
FN["17a"] = (t, T) => scene("17a", "17a", P.ease(t / 1.91), t, T, {}, (K) => {
  const tx = lerp(-1.85, -1.55, eo(t, 0.9, 1.9)), tip = [tx, 0.01, 7.30], c = sc3(K, tip), kp = kpm(K, tip), a = c.ang * Math.PI / 180;
  const o = [c.a[0] - 96 * c.s * Math.cos(a), c.a[1] - 96 * c.s * Math.sin(a)], grip = [o[0] - 55 * c.s * Math.cos(a), o[1] - 55 * c.s * Math.sin(a)];
  const knife = `<g transform="translate(${ns(o[0])},${ns(o[1])}) rotate(${ns(c.ang)}) scale(${ns(c.s * 1000) / 1000})">${GH.props.knife({})}</g>`;
  const hop = 0.03 * bump(t, 1.3, 1.5) + 0.03 * bump(t, 1.7, 1.9), lp = proj(K, [tx + 0.12 + hop, 0.02, 7.45]);
  LOG.push(`${CUR}  knife tip (${Math.round(c.a[0])}, ${Math.round(c.a[1])}), ${Math.round(kp)} px/m`);
  return knife + gloveArm({ edge: "bottom", at: 0.8, wrist: [grip[0] + 30, grip[1] + 40], pose: "hold", handPx: 0.2 * kp, bar: { d: 34 * c.s, fill: "#3a2418" }, who: "cop_t" }) + gloveArm({ edge: "bottom", at: 0.35, wrist: reach(lp, "bottom", 0.35, 0.2 * kp), pose: "palm", handPx: 0.2 * kp, who: "cop_t" }); });
// shot 17b: top-down, the blade cuts the canvas out of its stretcher (480 px cut)
FN["17b"] = (t, T) => scene("17b", "17b", 0, t, T, { shardFall: 1.2 }, (K) => {   // FIX-D1 6: the glass shards FALL to the floor over 1.2 s (lib shardFall), they do not hang
  const f = clamp((t - 0.10) / 1.71), tip = [lerp(741, 713, f), lerp(1150, 620, f)], s_ = 1.62, o = [tip[0], tip[1] + 96 * s_], hop = 36 * bump(t, 0.6, 0.9) + 36 * bump(t, 1.2, 1.5);
  const cut = `<path d="M741,1150L${ns(tip[0])},${ns(tip[1])}" stroke="#1c1a28" stroke-width="4" fill="none"/>`;
  const knife = `<g transform="translate(${ns(o[0])},${ns(o[1])}) rotate(-90) scale(${s_})">${GH.props.knife({})}</g>`;
  return cut + knife + gloveArm({ edge: "bottom", at: 0.75, wrist: [o[0] + 8, o[1] + 130], pose: "hold", handPx: 300, bar: { d: 54, fill: "#3a2418" }, who: "cop_t" }) + gloveArm({ edge: "bottom", at: 0.35, wrist: reach([tip[0] - 70, tip[1] - 120 - hop], "bottom", 0.35, 280), pose: "palm", handPx: 280, who: "cop_t" }); });
// shots 18a / 18c / 18e: gloves peel the cut Storm painting up off its stretcher (canvas 2 = the painted side). canvasLift when HAVE (centre 0.70 -> 1.00 m)
const canvasShot = (id, camId, lift0, lift1, dur, lo, hi) => (t, T) => { const L_ = lift0 + (lift1 - lift0) * P.ease(t / dur), over = { canvas: 2, ...(HAVE.canvasLift ? { canvasLift: L_ } : {}) };
  return scene(id, camId, 0, t, T, over, (K) => {
    const cp = [-1.5, 1.0, 7.4], c = proj(K, cp), sk = 200 / 168, k = kpm(K, cp), cw = 900 * 0.7, up = HAVE.canvasLift ? 0.30 * (1 - L_) * k : 0;
    const Lc = [c[0] - 0.505 * 900 * 0.99, c[1] - 0.6 * cw * 1.25 - 20 + up], Rc = [c[0] + 0.515 * 900 * 0.99, c[1] - 0.66 * cw * 1.25 - 30 + up];
    const tight = HAVE.canvasLift ? 0 : 8 * eo(t, 0, dur);
    const out = gloveArm({ edge: "right", at: 0.35, wrist: Rc, pose: t < 0.5 ? "pinch" : "grip", handPx: 200, rot: tight, who: "cop_t" }) + gloveArm({ edge: "left", at: 0.35, wrist: Lc, pose: "hold", handPx: 200, rot: -tight, who: "cop_s" });
    return P.gradeSvg(out, "gallery", [c[0], c[1], 0.8 * k], 0.45); }); };
FN["18a"] = canvasShot("18a", "18a", 0, 0.35, 0.95);
FN["18c"] = canvasShot("18c", "18c", 0.35, 0.70, 0.9);
FN["18e"] = canvasShot("18e", "18e", 0.70, 1.0, 1.05);
// shot 18b / 18d: below, the guards flinch at the crashes
FN["18b"] = (t, T) => scene("18b", "18b", 0, t, T, {}, (K) => { const du = eo(t, 0.05, 0.15);
  return people([stand(K, "guard", 0.35, 4.55, { ...BASE, q: 0.5, pose: "floor", arms: "cuffed", cuffTo: "pipe", lean: 14 * du, tilt: 6 * du, e: { tape: 1, mouth: t < 0.35 ? "tight" : "gasp", tailPipe: 1, turn: 0.3 + 0.2 * du, shock: 0.6 * du }, still: false, breathP: 0.5, breathK: 2 })]); });
FN["18d"] = (t, T) => scene("18d", "18d", 0, t, T, {}, (K) => { const tw = eo(t, 0.05, 0.15);
  return people([stand(K, "guard2", 1.25, 4.10, { ...BASE, q: 0, back: true, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", pull: 0.2 + 0.8 * tw, rock: 14 * bump(t, 0.05, 0.3), tilt: -8 * tw, e: { tape: 1, mouth: "gasp", turn: 0.5 - 0.5 * tw }, still: false })]); });
// shot 20: gloves lift a small painting out of its frame and one already reaches for the next
FN["20"] = (t, T) => { const u = P.ease(t / 1.6), lift = P.ease(u); return scene("20", "20", u, t, T, {}, (K) => {
  const my = 1.35 + 0.38 * lift, hp = 0.2 * kpm(K, [-2.955, my, 4.3]), pl = proj(K, [-2.955, my, 4.3 - 0.36]), pr = proj(K, [-2.955, my, 4.3 + 0.36]), rel = eo(t, 1.0, 1.4);
  const rt = [lerp(pr[0] + 30, 1010, rel), lerp(pr[1], pr[1] - 120, rel)];
  return gloveArm({ edge: "left", at: 0.6, wrist: reach(pl, "left", 0.6, hp), pose: "grip", handPx: hp, who: "cop_s" }) + gloveArm({ edge: "right", at: 0.6, wrist: rel < 0.01 ? reach(pr, "right", 0.6, hp) : rt, pose: rel < 0.01 ? "grip" : "open", handPx: hp, who: "cop_t" }); }); };
// shot 21: the tall cop struggles with the giant self-portrait, leans it against the cabinet, then takes the tiny etching
FN["21a"] = (t, T) => { const f = GH.CAMS["21a"].from, u = P.ease(t / 1.93); return scene("21a", "21a", 0, t, T, { spOff: 0, cam: mv(f, { ...f, f3: 1250 }, u) }, (K) => {
  const gT = armGeo("cop_t"), strain = bump(t, 0.3, 1.2) + 0.6 * eo(t, 0.9, 1.6);
  const Ct = standA(K, "cop_t", 3.55, 6.20, { ...GAL, back: true, q: 0, lean: 6 * eo(t, 0.3, 1.2), e: { turn: 0.2, brim: 1.0 }, still: false }, 0, (a) => [{ to: a.card([3.93, 2.0, 6.765]), pose: "grip" }, { to: a.card([3.93, 2.0, 5.635]), pose: "grip" }]);
  return people([Ct]); }); };
FN["21b"] = (t, T) => scene("21b", "21a", 1, t, T, { spOff: 1, cam: mv(GH.CAMS["21a"].to, { ...GH.CAMS["21a"].to, f3: GH.CAMS["21a"].to.f3 * 1.04 }, P.ease(t / 2.2)) }, (K) => {   // FIX-D1 10: slow push 4 %

  const gT = armGeo("cop_t"), rel = eo(t, 1.1, 1.5);
  const Ct = standA(K, "cop_t", 2.95, 7.55, { ...GAL, back: true, q: 0, e: { turn: 0.5 * eo(t, 1.5, 1.9), brim: 1.0 }, still: false }, 0, (a) => [{ to: [-70, gT.waist + 50], pose: "open" }, { to: l3(a.card([3.64, 1.26, 7.9]), [75, gT.waist + 60], rel), pose: rel < 0.05 ? "grip" : "open" }]);
  return people([Ct]); });
FN["21c"] = (t, T) => { const u = P.ease(t / 2.49), e = eo(t, 1.2, 2.0), over = { spOff: 1, amt: 0.12, ...(HAVE.etchOff ? { etchOff: [0, 0.10 * e, -0.12 * e] } : {}) };
  return scene("21c", "21b", u, t, T, over, (K) => {
    const etch = [3.97, 1.2 + 0.10 * e * (HAVE.etchOff ? 1 : 0), 6.2 - 0.12 * e * (HAVE.etchOff ? 1 : 0)], p = proj(K, etch), hp = 300, inn = eo(t, 0.2, 0.7), pz = [lerp(1000, p[0], inn), lerp(p[1] + 120, p[1], inn)];
    const tip = t < 0.9 ? pz : p;
    return gloveArm({ edge: "right", at: 0.55, wrist: reach(tip, "right", 0.55, hp), pose: t < 0.9 ? "open" : "pinch", handPx: hp, who: "cop_t" }); }); };
// shot 22: the two thieves walk along the moonlit loggia, the tall one checks his watch
FN["22a"] = (t, T) => { const f = t / 1.90, cam = mv({ C: [-9.2, 6.25, 9.32], T: [-5.2, 6.0, 9.32], f3: 1500 }, { C: [-9.2, 6.25, 7.67], T: [-5.2, 6.0, 7.67], f3: 1500 }, f);
  return scene("22a", "22a", f, t, T, { cam, lift: 0.08 }, (K) => {
    const gt = P.geo("cop_t"), gs = P.geo("cop_s"), roll = P.canvasRoll(524, 61), d = 1.65 * f, lift = eo(t, 0.6, 0.9) * (1 - eo(t, 1.1, 1.3));
    const rim = { rimC: "#7f97c8", rimSide: -1 }, rest = [60, gt.shY + 230];
    const Tt = stand(K, "cop_t", -6.20, lerp(9.10, 7.45, f), { ...COURT, ...rim, side: 1, walk: ph(d), e: { brim: 1.0 }, nod: 8 * bump(t, 0.7, 1.2), far: { to: l3(rest, [170, gt.shY + 190], lift), pose: "grip", slide: 1, watch: "steel" }, near: { to: [130, gt.shY + 200], pose: "thumb", press: 0.5 * lift } }, 4.8);
    const Ss = stand(K, "cop_s", -5.80, lerp(10.0, 8.35, f), { ...COURT, ...rim, side: 1, walk: ph(d) + 0.5, e: { brim: 1.0 }, prop: `<g transform="translate(10,${ns(gs.shY + 170)}) rotate(-8)">${roll}</g>`, near: { to: [150, gs.shY + 190], elbow: [20, gs.shY + 170], pose: "grip" } }, 4.8);
    return people([Ss, Tt]); }); };
FN["22b"] = (t, T) => scene("22b", "22b", P.ease(t / 2.12), t, T, {}, null);
// shot 23: a glove turns a screwdriver out of a flag plate; then snaps the little bronze eagle off the pole and turns it in the palm
FN["23a"] = (t, T) => { const u = P.ease(t / 2.15), cam = mv({ C: [0.50, 1.25, 5.80], T: [1.17, 1.30, 5.60], f3: 1800 }, { C: [0.50, 1.25, 5.80], T: [1.10, 0.40, 5.80], f3: 1700 }, u);
  return scene("23a", "23a", u, t, T, { cam }, (K) => { if (t > 1.15) return ""; const h = proj(K, [1.03, 1.40, 5.59]), ex = eo(t, 0.85, 1.05), tw = 0.4 * Math.sin(5 * t);
    return gloveArm({ edge: "right", at: 0.40, wrist: [h[0] + 140 * ex + 500 * eo(t, 0.9, 1.15), Math.max(h[1] - 10, 150)], pose: "hold", handPx: 310, rot: tw * 20, bar: { d: 60, fill: "#c8923a" }, who: "cop_t" }); }); };
FN["23b"] = (t, T) => { const snap = P.ease((t - 1.45) / 0.2), off = HAVE.eagleOff && t >= 1.65;
  return scene("23b", "23b", P.ease(t / 2.5), t, T, { snap, ...(off ? { eagleOff: true } : {}) }, (K) => {
    const base = proj(K, [1.15, 2.42, 6.0]), kp = kpm(K, [1.15, 2.42, 6.0]), es = kp / 1000, sn = snap > 0.5 ? 1 : 0;
    const come = 1 - eo(t, 0, 1.0), wr = off ? [base[0] + 10, base[1] + 30 + 8 * Math.sin(t * 4)] : [base[0] + 10 + 90 * come, base[1] - 40 * es * 5 + 40 * come + 3 * Math.sin(t * 3)];   // FIX-D1 10: the glove comes in 0-1.0 s (spec: closes on the eagle 0.8-1.2 s), then breathes
    const eag = off ? `<g transform="translate(${ns(wr[0])},${ns(wr[1] - 20)}) scale(${ns(es * Math.cos(2 * Math.PI * eo(t, 1.8, 2.4)) * 1000) / 1000},${ns(es * 1000) / 1000})">${GH.props.eagle({ snap: 1 })}</g>` : "";
    return eag + gloveArm({ edge: "right", at: 0.5, wrist: wr, pose: off ? "palm" : "grip", handPx: 220, rot: 25 * bump(t, 1.45, 1.65), who: "cop_t" }); }); };
// shot 24-25: the Blue Room, the Manet, then the empty wall
FN["24a"] = (t, T) => scene("24a", "24", P.ease(t / 1.6), t, T, {}, null);
FN["24b"] = (t, T) => scene("24b", "24", 1, t, T, { cam: mv({ C: [0.18, 1.42, 4.30], T: [0.25, 1.40, 5.50], f3: 1500 }, { C: [0.18, 1.42, 4.45], T: [0.25, 1.40, 5.50], f3: 1550 }, P.ease(t / 1.59)) }, null);
FN["25"] = (t, T) => { const u = P.ease(t / 1.67); return scene("25", "25", u, t, T, { cam: mv({ C: [0.10, 1.64, 3.75], T: [-0.05, 1.68, 5.50], f3: 1500 }, { C: [0.10, 1.64, 3.82], T: [-0.02, 1.67, 5.50], f3: 1520 }, u) }, null); };
// shot 26: the sensor printout (insert, frame px; GH.shot can't take options)
FN["26a"] = (t, T) => { CUR = "shot 26a"; return GH.sensorLog(T - A("L25"), { push: 1.0, blip1: 1320, scroll: 1 }); };
FN["26b"] = (t, T) => { CUR = "shot 26b"; const Tl = T - A("L25"); return GH.sensorLog(Tl, { push: 1.24 + 0.36 * P.ease((Tl - 1.60) / 1.49), blip1: 1320, scroll: 1 }); };
// shot 27: earlier that night, a bored guard walks his round through the Blue Room (memory grade)
FN["27a"] = (t, T) => { const u = P.ease(t / 2.35); return scene("27a", "27a", u, t, T, {}, (K) => { const mk = GH.CAMS["27a"].o.marks(u), g = armGeo("guard");
  const Gd = stand(K, "guard", mk[0][0], mk[0][1], { ...MEM, side: -1, walk: ph(Math.hypot(0.7, 1.0) * u), e: { mouth: "line", brim: 0, ...(HAVE.headphones ? { headphones: 1 } : {}) }, still: false, near: { to: [60, g.waist + 70], pose: "hold", bar: holdBar } }); return people([Gd]); }); };
FN["27b"] = (t, T) => scene("27b", "27b", 0, t, T, { cam: mv(GH.CAMS["27b"].from, { ...GH.CAMS["27b"].from, f3: GH.CAMS["27b"].from.f3 * 1.04 }, P.ease(t / 2.3)) }, (K) => {   // FIX-D1 10: slow push 4 %
 const g = armGeo("guard"), gl = eo(t, 0.4, 0.8) * (1 - eo(t, 1.4, 1.8));
  const Gd = stand(K, "guard", 0.2, 3.6, { ...MEM, side: -1, e: { mouth: "line", brim: 0, look: [-0.8 * gl, 0], lid: bump(t, 0.95, 1.1) * 0.9 + 0.12, ...(HAVE.headphones ? { headphones: 1 } : {}) }, still: false, near: { to: [60, g.waist + 70], pose: "hold", bar: holdBar } }); return people([Gd]); });
// shot 28: the guard pushes the side door open onto the street, then his head out in the cold
FN["28a"] = (t, T) => scene("28a", "28a", 0, t, T, {}, (K) => { const a = 70 / 95 * P.ease(t / 1.0) * 95 * Math.PI / 180, bar = [-0.5 + 0.8 * Math.cos(a), 1.05, 0.03 + 0.8 * Math.sin(a)], rest = [-70, 0];
  const Gd = standA(K, "guard", 0.0, 0.45, { ...MEM, back: true, q: 0, e: { turn: 0.8 * eo(t, 1.0, 1.4), brim: 0 }, still: false }, 0, (a_) => { const g = armGeo("guard"); const bc = a_.card(bar); return [{ to: [Math.min(bc[0], 30), bc[1]], pose: "grip" }, "down"]; }); /* the hand lets go at the midline (x 30) and the door finishes its swing on its own; FIX-D1 11: the LEFT hand (spec) on the bar: it starts on his left, so the left arm; the right arm hangs */ return people([Gd]); });   // READ: in this camera the bar is on his right (screen right): he pushes with that hand
FN["28b"] = (t, T) => scene("28b", "28b", 0, t, T, { doorA: 70 * (1 - eo(t, 2.0, 2.39)), cam: mv(GH.CAMS["28b"].from, { ...GH.CAMS["28b"].from, f3: GH.CAMS["28b"].from.f3 * 1.04 }, P.ease(t / 2.39)) }, (K) => { /* door 70 deg -> closed at 2.0-2.39 s (spec), slow push 4 % (FIX-D1 10, 12) */ const g = armGeo("guard"), pull = eo(t, 1.6, 2.1);
  const Gd = stand(K, "guard", 0.0 - 0.1 * pull, 0.0, { ...MEM, side: 1, e: { mouth: "line", brim: 0, lid: bump(t, 0.9, 1.05) * 0.9 + 0.12, tailK: 6 * Math.sin(t * 7) }, still: false, near: { to: [70, g.shY + 60], pose: "palm" } }); return people([Gd]); });
// shot 29: two taped men breathing; the steps above stop and the guard holds his breath
FN["29"] = (t, T) => { const u = P.ease(t / 2.2), cam = mv({ C: [-0.70, 0.95, 3.85], T: [0.70, 0.86, 4.40], f3: 1250 }, { C: [-0.05, 0.90, 4.30], T: [0.35, 0.86, 4.55], f3: 1300 }, u), stop = t > 0.8;
  return scene("29", "29", u, t, T, { cam }, (K) => floorG(K, { g1: { q: 0.4, e: { tape: 1, mouth: stop ? "tight" : "pant", turn: 0.4 + 0.2 * eo(t, 0.8, 1.2), sweat: 0.3, damp: 1 }, tilt: 6 - 6 * eo(t, 0.8, 1.2), still: stop, breathP: 2.4, breathK: 1.6 }, g2: { e: { tape: 1, mouth: "pant", turn: -0.4 - 0.4 * eo(t, 1.0, 1.5) }, breathP: 3.1, breathK: 1.6, still: false } })); };
// shot 30: a beam and the cops' boots come down the stairs; then the cops lean over the two taped guards
const C30 = { C: [0.80, 1.00, 5.90], T: [1.90, 1.10, 2.90], f3: 1150 };
FN["30a"] = (t, T) => scene("30a", "30", 0, t, T, { cam: C30 }, (K) => {
  const w = clamp((t - 0.35) / 0.7) * 1.0, gT = armGeo("cop_t"); if (t < 0.45) return "";
  const Ct = stand(K, "cop_t", 2.35, 2.35, { ...BASE, back: false, q: 0, walk: Math.max(0.001, w), ...(HAVE.stairs ? { stairs: { rise: 0.19, run: 0.22, dir: -1 } } : {}), e: { brim: 1.0 }, arms: ["down", { to: [60, gT.waist + 60], pose: "hold", bar: holdBar }] }, 0.57);
  return people([Ct]); });
FN["30b"] = (t, T) => { const u = P.ease(t / 1.75), cam = mv({ C: [0.80, 1.10, 6.10], T: [0.80, 1.25, 3.40], f3: 1400 }, { C: [0.80, 1.10, 6.10], T: [0.80, 1.25, 3.40], f3: 1550 }, u), l = eo(t, 0, 0.9);
  return scene("30b", "30", u, t, T, { cam }, (K) => { const gS = armGeo("cop_s"), gT = armGeo("cop_t");
    const g1 = stand(K, "guard", 0.35, 4.55, { ...BASE, headY: 0.9, back: true, q: 0, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, mouth: "tight", turn: 0.5 }, tilt: 10, still: false });
    const g2 = stand(K, "guard2", 1.25, 4.10, { ...BASE, headY: 0.9, back: true, q: 0, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", e: { tape: 1, mouth: "line" }, still: false });
    const A_ = stand(K, "cop_s", 1.05, 3.45, { ...BASE, q: 0.4, lean: 38 * l, tilt: 10, e: { brim: 1.0, glint: 0.8, mouth: t > 1.42 && t < 1.82 ? "half" : "line" }, arms: [{ to: [-70, -240], elbow: [-210, -430], pose: "palm" }, { to: [90, -240], elbow: [210, -430], pose: "palm" }] });
    const B_ = stand(K, "cop_t", 0.40, 3.55, { ...BASE, q: -0.4, lean: 30 * l, tilt: -10, e: { brim: 1.0, mouth: "line" }, arms: [{ to: [-120, -640], elbow: [-230, -480], pose: "hold", bar: { d: 34, fill: "#101018" } }, { to: [60, -380], pose: "grip" }], extra: "" });
    return people([B_, A_, g2, g1], true); }); };
// shot 31: the office: a glove ejects the tape, another tears off the alarm printout, the Manet's empty frame on the desk
FN["31a"] = (t, T) => { const pk = eo(t, 0.6, 1.2); return scene("31a", "31a", 0, t, T, { draw: pk }, (K) => { const e = P.ease(t / 1.2), c = proj(K, [-0.85 - 0.30 * pk, 1.02, 3.04 - 0.06 * e]), hp = 240;   // FIX-D1 12: the cassette is drawn out 0.30 m with the glove (lib draw)
  return gloveArm({ edge: "right", at: 0.6, wrist: reach([c[0] + 60, c[1]], "right", 0.6, hp), pose: t < 0.6 ? "thumb" : "grip", handPx: hp, who: "cop_t" }); }); };
FN["31b"] = (t, T) => { const tear = HAVE.tear ? P.ease((t - 0.2) / 0.3) : 0; return scene("31b", "31b", 0, t, T, HAVE.tear ? { tear } : {}, (K) => { const e = P.ease(tear), c = proj(K, [-1.56 - 0.35 * e, 0.88 + 0.10 * e, 1.28]);
  return gloveArm({ edge: "left", at: 0.55, wrist: reach(c, "left", 0.55, 240), pose: t < 0.4 ? "pinch" : "grip", handPx: 240, who: "cop_s" }); }); };
FN["31c"] = (t, T) => scene("31c", "31c", P.ease(t / 2.45), t, T, {}, null);
// shot 32: they walk to their car carrying rolled canvases, the car pulls away
FN["32a"] = (t, T) => scene("32a", "32a", 0, t, T, {}, (K) => { const d = 1.6 / 1.4 * t * 0.5, gt = P.geo("cop_t"), gs = P.geo("cop_s"), roll = P.canvasRoll(524, 61);
  const mk = GH.CAMS["32a"].o.marks(), Tt = stand(K, "cop_t", mk[0][0] + 0.0, mk[0][1], { ...STREET, side: -1, walk: ph(0.45 * t * 1.6), rimC: "#8fa8d8", rimSide: -1, e: { brim: 1.0 }, still: false, prop: `<g transform="translate(-10,${ns(gt.shY - 20)}) rotate(70)">${roll}</g><g transform="translate(20,${ns(gt.shY - 40)}) rotate(75)">${roll}</g>` });
  const Ss = stand(K, "cop_s", mk[1][0], mk[1][1], { ...STREET, side: -1, walk: ph(0.45 * t * 1.6) + 0.5, rimC: "#8fa8d8", rimSide: -1, e: { brim: 1.0 }, still: false, prop: `<g transform="translate(10,${ns(gs.shY + 170)}) rotate(-8)">${roll}</g>` });
  return people([Ss, Tt]); });
FN["32b"] = (t, T) => scene("32b", "32b", P.ease(t / 1.54), t, T, {}, null);
// shot 33: morning: MORNING comes down the stairs and stops dead; the taped guard in the warm beam; the Dutch Room in daylight
FN["33a"] = (t, T) => { const u = P.ease(t / 2.04), cam = mv({ C: [0.40, 1.90, 4.90], T: [2.10, 1.60, 2.30], f3: 1200 }, { C: [0.40, 1.90, 4.90], T: [2.10, 1.60, 2.30], f3: 1300 }, u);
  return scene("33a", "33a", u, t, T, { cam, morning: 1, topDoor: 1, mTorch: 1 }, (K) => { const f = clamp(t / 1.15), steps = 3 * f, g = armGeo("morning");
    const Mo = stand(K, "morning", 2.35, lerp(1.69, 2.35, f), { ...MORN, q: 0.5, walk: Math.max(0.001, steps / 2), ...(HAVE.stairs ? { stairs: { rise: 0.19, run: 0.22, dir: -1 } } : {}), e: { shock: 0.8 * f, brow: 0.9 * f, mouth: f > 0.99 ? "gasp" : "line", look: [0.4, 0.3] }, arms: [{ to: [-120, g.waist - 150], elbow: [-210, g.waist - 70], pose: "open" }, { to: [90, g.waist - 130], elbow: [140, g.waist - 20], pose: "hold", bar: holdBar }],
      extra: HAVE.keyRing ? `<g transform="translate(-120,${ns(g.waist - 150)}) scale(2.6)">${GH.props.keyRing({ drop: eo(t, 1.2, 1.5), t })}</g>` : "" }, 1.14);
    const g2 = stand(K, "guard2", 1.25, 4.10, { ...BASE, back: true, q: 0, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", e: { tape: 1, mouth: "pant" }, tilt: -10 * eo(t, 1.3, 1.8), still: false, breathP: 1.6, breathK: 2 });
    return people([Mo, g2]); }); };
FN["33c"] = (t, T) => scene("33c", "14", 1, t, T, { morning: 1, topDoor: 1, mTorch: 1, cam: CAM14.B }, (K) => { const fl = bump(t, 0, 0.2), hd = eo(t, 0.6, 1.0);
  const Gd = stand(K, "guard", 0.35, 4.55, { ...MORN, pose: "floor", q: 0.35, arms: "cuffed", cuffTo: "pipe", e: { tape: 1, sweat: 0.4, damp: 1, mouth: t < 1.0 ? "tight" : t < 1.3 ? "gasp" : "pant", turn: 0.4 * (1 - hd) + 0.1 * hd, shock: 0.5 * fl }, tilt: 4 + 6 * fl, still: false, breathP: 1.5, breathK: 2 }); return people([Gd]); });
FN["33b"] = (t, T) => { const b = 30 * (1 - clamp(t / 0.2)); const body = scene("33b", "33b", P.ease(t / 1.93), t, T, {}, null);
  return b > 0.3 ? `<filter id="whip33" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${ns(b)} 0"/></filter><g filter="url(#whip33)">${body}</g>` : body; };
// shot 35 (split at its midpoint, director 3 Dec: 35x the shadow men, 35y the stones): the two shadow men stand in the rain and become two gravestones
const f35 = (t) => P.ease(t / 4.65);
const graves = (t0) => (t, T) => { const tt = t + t0, u = f35(tt); return scene(t0 ? "35y" : "35x", "35", u, tt, T, {}, (K) => { if (u >= 0.7) return ""; const fade = P.ease((u * 3.4 - 0.6) / 1.8), mk = GH.CAMS["35"].o.marks(u);
  const mkSh = (who, m) => { const st_ = stand(K, who, m[0], m[1], { mode: undefined, rimC: "#7a94c8", rimSide: -1, e: { brim: 1.0 }, still: tt > 1.0, breathP: 2.0, arms: ["down", "down"] }); return st_ ? { ...st_, svg: `<g opacity="${ns((1 - fade) * 100) / 100}">${P.blackFill(st_.svg)}</g>` } : null; };
  return people([mkSh("cop_t", mk[0]), mkSh("cop_s", mk[1])]); }); };
FN["35x"] = graves(0);
FN["35y"] = graves(2.325);
// shot 35b: the older guard, lit from his right (= screen left), slowly shakes his head
FN["35b"] = (t, T) => scene("35b", "35b", P.ease(t / 2.35), t, T, HAVE.keyX ? { keyX: 180 } : {}, () => {
  const who = "guard", k = P.kFor(who, 720), g = P.geo(who), cx = 540, cy = 980, feet = cy - g.hc * k, tn = t < 0.4 ? 0.15 : t < 1.0 ? lerp(0.15, -0.15, eo(t, 0.4, 1.0)) : t < 1.6 ? lerp(-0.15, 0.2, eo(t, 1.0, 1.6)) : lerp(0.2, 0.1, eo(t, 1.6, 2.2));
  const body = at(P.cast(who, { k, older: 1, q: 0.15, e: { turn: tn, lid: 0.35 + 0.6 * bump(t, 2.0, 2.2), brow: 0.3, mouth: "tight", look: [0, 0.35] }, still: false, breathP: 3, breathK: 1, grade: { mode: "plain", pool: [(180 - cx) / k, (800 - feet) / k, 800 / k] } }), cx, feet, k);
  return body + (HAVE.keyX ? "" : `<rect x="540" y="0" width="540" height="1920" fill="#0a1020" opacity="0.35" style="mix-blend-mode:multiply"/>`); });
// shot 36: the Dutch Room today (poster), the callback to shot 14, the reward poster
FN["36a"] = (t, T) => scene("36a", "36a", P.ease(t / 2.28), t, T, {}, null);
FN["36b"] = (t, T) => { const t14 = 1.96 + 0.25 * (t - 0.64), u = P.ease(t14 / 2.5); return scene("36b", "14", u, t14, 30.30 + t14, { cam: mv(CAM14.A, CAM14.B, u) }, (K) => draw14(K, t14, t14 < 2.06 ? "gasp" : "pant")); };   // FIX-D1 3: the fear mouths (DESIGN-PEOPLE F4), never the open laughing one
FN["36c"] = (t, T) => scene("36c", "36b", P.ease(t / 1.48), t, T, {}, null);
FN["36d"] = (t, T) => scene("36d", "36b", 1, t, T, { cam: mv({ C: [-2.55, 1.40, 6.60], T: [-2.70, 1.33, 7.60], f3: 1300 }, { C: [-2.60, 1.36, 6.75], T: [-2.70, 1.33, 7.60], f3: 1350 }, P.ease(t / 1.8)) }, null);
// shot 37: Isabella's portrait in her room, candlelight climbing to her face
const isa = (id, camId, u, t, T, over, c0, c1, c1t) => scene(id, camId, u, t, T, over, (K) => {
  const R = P.isabellaRect(), a = proj(K, [-0.405, 1.99, 3.99]), b = proj(K, [0.405, 1.99, 3.99]), p0 = proj(K, [0, 1.04, 3.99]), p1 = proj(K, [0, 2.94, 3.99]);
  if (!a || !b || !p0 || !p1) return ""; const k = (p0[1] - p1[1]) / (R.y1 - R.y0), cx = (a[0] + b[0]) / 2, candle = lerp(c0, c1, clamp(t / c1t)); LOG.push(`${CUR}  isabella: head ${Math.round(2.05 * P.HD.isabella.hh * k)} px, candle ${ns(candle * 100) / 100}`);
  return clip(`isa-${id}`, ns(cx - (R.x1 - R.x0) / 2 * k), ns(p1[1]), ns((R.x1 - R.x0) * k), ns(p0[1] - p1[1]), at(P.isabella({ k, candle }), cx, p0[1] - R.y1 * k, k)); });
FN["37a"] = (t, T) => isa("37a", "37a", P.ease(t / 1.53), t, T, {}, 0, 0.5, 1.53);
FN["37b"] = (t, T) => { const u = P.ease(t / 2.35); return isa("37b", "37b", u, t, T, { cam: mv({ C: [0.15, 2.10, 2.00], T: [0, 2.20, 4.0], f3: 1400 }, { C: [0.10, 2.45, 2.75], T: [0, 2.52, 4.0], f3: 1500 }, u) }, 0.5, 1.0, 1.6); };
// shot 38: the empty frames still hang there, a torch passing; the sensor blinks once; black
FN["38a"] = (t, T) => scene("38a", "38", 0.5 * P.ease(t / 2.15), t, T, {}, null);
FN["38b"] = (t, T) => scene("38b", "38", 0.5 + 0.5 * P.ease(t / 1.56), t + 2.15, T, { blink: (T >= BEEP && T < BLACK) ? 1 : 0 }, null);

// FIX-D1 10: the shots that sat dead for 1.5-2.3 s get a light flicker (the set's own lamp: sconce 21b, torch 23b, monitor glow 27b, door lamp 28b): a full-frame veil, a few % of opacity
const flick = (t, col, A = 0.012, f = 2.6) => `<rect width="1080" height="1920" fill="${col}" opacity="${(0.025 + A * (Math.sin(2 * Math.PI * f * t) + 0.6 * Math.sin(2 * Math.PI * 4.1 * f * t + 1))).toFixed(4)}" style="mix-blend-mode:screen"/>`;
for (const [id, col] of Object.entries({ "21b": "#ffcf7a", "23b": "#e6eeff", "27b": "#cfe0ff", "28b": "#ffcf7a" })) { const f0 = FN[id]; FN[id] = (t, T, s_) => f0(t, T, s_) + flick(t, col); }

// ---------------------------------------------------------------- 6. frame
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}${SG_DEFS}</defs>${inner}`;
export const THROWN = [];
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) {   // a frame can throw: draw the nearest that works (<= 0.3 s away) but LOG every throw (gh-make.sh fails on a "THROW" line)
    const tt = clamp(t + off / FPS, s.at, s.end - 1e-4);
    try { body = FN[s.id] ? FN[s.id](tt - s.at, tt, s) : `<rect width="1080" height="1920" fill="#202030"/>`; break; }
    catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.id}: ${String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")}`; THROWN.push(m); console.log(m); } }
  }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  if (t >= BLACK) body = `<rect width="1080" height="1920" fill="#000"/>`;   // 38b: black from E(L37)+0.43, no fade
  return { pic: frame(body), cap: t >= BLACK ? "" : captions(t, 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln ? ln.id : null, word: w, caption: !!captions(time, 330) }; }
export const LOGS = LOG;
