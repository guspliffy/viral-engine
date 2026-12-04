// Legend: the Adze (Ghana), code-drawn ROUGH DRAFT 1. Board core typed from SHOT-SPEC-P1.md (SHARED BLOCK); pattern = ../erlking/erl.mjs.
//   node tools/svg2d/board-render.mjs storyboards/series/legend/adze/board.mjs out/legend-adze/draft1.mp4 out/legend-adze/draft1-nosubs.mp4 [--from s --to s]
// Voice-led: each line starts GAP s after the previous line's end (a take is never cut; silences >= 0.5 s inside a take shortened to 0.3 s except NOTRIM lines).
// Time: tt = seconds on the 1x timeline; u = s since the shot start. Parts: board-p1/p2/p3.mjs export shots(K) -> [{ id, at: () => s, draw: (u, x) => svg }]; they import nothing from here:
// everything shared comes in the kit K. ADZE_PART=1|2|3 (env) limits TIMELINE / draw to that part's shots (DUR unchanged).
// HAVE: one switch per MISSING API of the SHARED BLOCK. `view` is AUTO-DETECTED (does AS.room take an object view?); the others are false = the spec's fallback; the director flips them.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
import * as AS from "../../../../tools/svg2d/lib/legend-adze-sets.mjs";
import * as AP from "../../../../tools/svg2d/lib/legend-adze-people.mjs";
import * as AC from "../../../../tools/svg2d/lib/legend-adze-creature.mjs";
import { heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { shots as shots1 } from "./board-p1.mjs";
const p2 = await import("./board-p2.mjs").catch(() => null), p3 = await import("./board-p3.mjs").catch(() => null);
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
// ---------------------------------------------------------------- the custom camera views (SHARED BLOCK table) + the fallback onto a named view (MISSING 1)
const V = {
  F0: { C: [166, 156, 12], yaw: -135, pitch: 0, F: 2200, cx: 540, cy: 1000 }, D2B: { C: [230, 168, 85], yaw: -5, pitch: 0, F: 900, cx: 540, cy: 1000 },
  N3: { C: [190, 120, 165], yaw: 180, pitch: 38, F: 1250, cx: 430, cy: 1000 }, B3B: { C: [75, 48, 16], yaw: 180, pitch: 3, F: 1500, cx: 480, cy: 980 },
  J5: { C: [150, 62, 30], yaw: 180, pitch: 8, F: 2300, cx: 540, cy: 1000 }, B6: { C: [250, 55, 32], yaw: 50, pitch: 12, F: 1050, cx: 540, cy: 1000 },
  H7: { C: [190, 150, 45], yaw: 180, pitch: 6, F: 1300, cx: 380, cy: 1000 }, K10: { C: [150, 72, 48], yaw: 128, pitch: 30, F: 1700, cx: 380, cy: 1000 },
  K11: { C: [95, 40, 28], yaw: 180, pitch: 10, F: 1300, cx: 860, cy: 1000 }, X12: { C: [85, 70, 16], yaw: 180, pitch: 12, F: 1450, cx: 400, cy: 1000 },
};
// fallback: named view v, zoom z = s / (px per u of the named view at p) about (540,1000), and the plan point p lands on the screen px `to` (so the subject sits where the spec puts it)
const FB = {
  F0: { v: "net", s: 43, p: [130, 120, 0], to: [540, 1300] }, D2B: { v: "wide", s: 8.2, p: [340, 155, 95], to: [513, 919] }, N3: { v: "net", s: 10, p: [45, 60, 0], to: [777, 1236] },
  B3B: { v: "net", s: 37, p: [35, 45, 12], to: [592, 1051] }, J5: { v: "net", s: 21, p: [45, 60, 0], to: [583, 1321] }, B6: { v: "corner", s: 18, p: [315, 100, 0], to: [270, 1200] },
  H7: { v: "wide", s: 21, p: [128.4, 150, 35], to: [380, 1073] }, K10: { v: "net", s: 21.7, p: [100, 120, 10], to: [593, 970] }, K11: { v: "net", s: 21, p: [35, 45, 12], to: [755, 1112] },
  X12: { v: "net", s: 36, p: [45, 60, 0], to: [742, 1250] },
};
const HAVE_VIEW = (() => { try { AS.resetIds(); AS.room({}, 0, { view: V.B6, light: "GLOW" }); return true; } catch { return false; } })();
export const HAVE = { view: HAVE_VIEW, frozen: !!AP.POSES?.boy?.frozen, keyRibbon: true, print: true, doorOpen: true, lookLamp: true };

const VO = "out/legend-adze/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/adze/lines.json", "utf8"));
const KEY = /adze|light|drinks|oil|red|hole|neck|never|caught|trapped|fire|still|didn't|hungry|lamp|spark/i;
const NOTRIM = ["L04", "L07", "L13", "L28"];
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
const capText = (ln) => { const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) throw new Error("missing voice " + ln.id);
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  // stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) -> 0.3 s; no sound is touched (not on NOTRIM lines)
  if (!NOTRIM.includes(ln.id)) { const h = Math.round(sr / 100), cuts = []; let st = null, lastLoud = 0, firstLoud = null;
    const db = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; db.push(10 * Math.log10(a / h + 1e-18)); }
    db.forEach((v, i) => { if (v >= -55) { lastLoud = i; if (firstLoud === null) firstLoud = i; } });
    for (let i = 0; i <= db.length; i++) { const q = i < db.length && db[i] < -55; if (q && st === null) st = i; if (!q && st !== null) { if (i - st >= 50 && st > firstLoud && i - 1 < lastLoud) cuts.push([(st + 15) / 100, (i - 15) / 100]); st = null; } }
    ln.cuts = cuts;
    if (cuts.length) { const keep = []; for (let i = 0; i < s.length; i++) { const t = i / sr; if (!cuts.some(([a, b]) => t >= a && t < b)) keep.push(s[i]); } s = Int16Array.from(keep); } }
  ln.shift = (t) => t - ln.cuts.reduce((a, [c0, c1]) => a + Math.max(0, Math.min(t, c1) - c0), 0);
  ln.dur = s.length / sr;
  const hop = Math.round(sr / FPS), env = []; let last = 0;
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; const r = Math.sqrt(a / hop); env.push(r); if (r > 0.004) last = (i + hop) / sr; }
  const mx = Math.max(...env) || 1; ln.env = env.map((v) => clamp((v / mx - 0.08) * 1.6));
  ln.words = align(ln.text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")).map(([w, a, b]) => [w, ln.shift(a), ln.shift(b)]));
  ln.phrases = phrases(ln.words, ln.text, capText(ln));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const findW = (ln, w, k) => { const a = nw(w); let xs = ln.words.filter((q) => nw(q[0]) === a); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(a)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x; };
export const ORDER = Object.keys(LINE).sort();
// s after the previous line's end. L07 1.7 = the silent shot 7 (1.2 s) + 0.3 + 0.2; L11 0.95 = the 0.8 s silence after L10 + 0.15. Lines from L12 on are PROVISIONAL (P2 / P3 specs confirm).
const GAP = { L01: 0.2, L02: 0.8, L03: 0.4, L04: 0.4, L05: 0.45, L06: 0.5, L07: 1.7, L08: 0.5, L09: 0.5, L10: 0.6, L11: 0.95, L12: 0.35, L13: 0.94, L14: 0.6, L15: 0.6, L16: 3.1, L17: 1.67, L18: 1.83, L19: 1.47,
  L20: 2.45, L21: 0.75, L22: 0.5, L23: 0.5, L24: 0.4, L25: 0.5, L26: 3.5, L27: 0.6, L28: 0.6, L29: 3.0 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : GAP[id]; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L29.end + 1.6).toFixed(2);
export const TL_LINES = ORDER.map((id) => LINE[id]);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// ---------------------------------------------------------------- faces (caption placement) + the kit
let FACES = [], TT = 0;
const LNf = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + findW(LINE[id], w, k)[1], WE = (id, w, k = 0) => LINE[id].at + findW(LINE[id], w, k)[2];
const LOGS = ["__ARMLOG", "__HANDLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG", "__FOOTLOG"];
const quiet = (fn) => { const sv = LOGS.map((k) => globalThis[k]); LOGS.forEach((k) => { delete globalThis[k]; }); try { return fn(); } finally { LOGS.forEach((k, i) => { if (sv[i] !== undefined) globalThis[k] = sv[i]; }); } };
// transforms as { z, tx, ty }: p' = z p + t. c = { zoom, dx, dy } is the lib's form (about (540,1000)): p' = z p + (1-z)(540,1000) + d.
const toC = (T) => ({ zoom: T.z, dx: T.tx - (1 - T.z) * 540, dy: T.ty - (1 - T.z) * 1000 });
const after = (A, B) => ({ z: B.z * A.z, tx: B.z * A.tx + B.tx, ty: B.z * A.ty + B.ty });   // A first, then B
const gStr = (T) => `translate(${n(T.tx)},${n(T.ty)}) scale(${L.ns(T.z)})`;
// K.push(k0, k1, u, d, about) -> { zoom, dx, dy } (the lib's c form) eased from k0 to k1 over d, about the screen px `about`
function push(k0, k1, u, d, about = [540, 1000]) { const z = lerp(k0, k1, ease(clamp(u / d))); return { zoom: z, dx: (1 - z) * (about[0] - 540), dy: (1 - z) * (about[1] - 1000), about, ez: z }; }
// FIX-P1-1 item 3 (4 Dec): net3d draws its fills at .26 (.13 inside the net) and seams at .34: every shot under the net went milky. Rewrite only those opacities: fills (net, netT) x .385 capped .10, seams x .59 (.34 -> .20).
function thinNet(svg) {
  if (!svg) return svg; const { net, netT, netFold } = LK.M, fill = new Set([net, netT]), seam = new Set([net, netT, netFold]), f = (v) => (+v).toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  return svg.replace(/<g opacity="([\d.]+)">(<path d="[^"]*" fill="(#[0-9a-fA-F]{6})")/g, (m, a, rest, col) => fill.has(col) ? `<g opacity="${f(Math.min(0.1, a * 0.385))}">${rest}` : m)
    .replace(/(stroke="(#[0-9a-fA-F]{6})" stroke-width="[\d.]+" opacity=")([\d.]+)(" stroke-linecap="round" stroke-linejoin="round")/g, (m, a, col, v, z) => seam.has(col) ? `${a}${f(v * 0.59)}${z}` : m);
}
function room(name, tt, opts = {}, c = null) {
  const cv = c ?? { zoom: 1, dx: 0, dy: 0 };
  let base = { z: 1, tx: 0, ty: 0 }, view = name, o = { ...opts }; const vo = o.vo; delete o.vo;
  if (V[name]) {
    if (HAVE_VIEW) view = { ...V[name], ...(vo ?? {}) };
    else {   // MISSING 1 fallback: named view + zoom; the spec's screen px are mapped back into room space by r.px()
      const f = FB[name]; view = f.v; const pr = AS.room({}, tt, { view: f.v, light: "GLOW" }).cam.project(f.p);
      const z = (f.s / pr.s) * (vo?.F ? vo.F / V[name].F : 1); base = { z, tx: f.to[0] - z * pr.x, ty: f.to[1] - z * pr.y };
    }
  }
  const P = { z: cv.zoom, tx: cv.dx + (1 - cv.zoom) * 540, ty: cv.dy + (1 - cv.zoom) * 1000 }, T = after(base, P);
  const inv = (p) => [(p[0] - base.tx) / base.z, (p[1] - base.ty) / base.z];
  if (o.glow && base.z !== 1) { const q = inv([o.glow.x, o.glow.y]); o.glow = { x: q[0], y: q[1], r: o.glow.r / base.z }; }
  AS.resetIds();
  const r = AS.room(toC(T), tt, { ...o, view });
  if (o.netThin !== false) r.front = thinNet(r.front);   // FIX-P1-1 item 3: the veil at <= .10 (fills), the seams at .20; nothing else in r.front is touched
  r.T = T; r.base = base; r.px = inv; r.sz = (s) => s / base.z; r.wrap = (svg) => svg ? `<g transform="${gStr(T)}">${svg}</g>` : "";
  r.scr = (p) => [T.z * p[0] + T.tx, T.z * p[1] + T.ty];   // room-space px -> final screen px
  return r;
}
const wrapC = (c, svg) => svg ? `<g transform="translate(${n(c.dx)},${n(c.dy)}) translate(540,1000) scale(${L.ns(c.zoom)}) translate(-540,-1000)">${svg}</g>` : "";
// screen-px (spec, before the push) position in room space for the lib calls; the creature lib is drawn in room space inside r.wrap
const P3 = (r, p3) => r.cam.project(p3);
// a lying figure: soles at the projected soles, u = s at the body middle, rot searched so AP.joints().Jp.head lands on the projected head
function lie(ch, pose, r, head3, soles3, o = {}) {
  const hp = P3(r, head3), sp = P3(r, soles3), mp = P3(r, soles3.map((v, i) => (v + head3[i]) / 2)), u = mp.s, yaw = o.yaw ?? pose.at?.yaw ?? 0;
  const err = (rot) => { const j = quiet(() => AP.joints(ch, pose, { x: sp.x, y: sp.y, u, yaw, rot }).Jp.head); return Math.hypot(j[0] - hp.x, j[1] - hp.y); };
  let best = o.rot ?? pose.at?.rot ?? 0, be = 1e9;
  if (o.rot == null) { for (let rot = -180; rot < 180; rot += 6) { const e = err(rot); if (e < be) { be = e; best = rot; } } for (let rot = best - 6; rot <= best + 6; rot += 0.5) { const e = err(rot); if (e < be) { be = e; best = rot; } } }
  const at = { x: sp.x, y: sp.y, u, yaw, rot: best, owner: o.owner ?? ch.name };
  // ASSUMPTION: a bent-legged body is shorter than the soles-to-head distance of the plan, so the head would miss its px (B3B: 600 px off): the figure slides along so the HEAD lands on its px (the soles follow the body, not the plan)
  if (be > 15 && o.anchor !== "soles") { const j = quiet(() => AP.joints(ch, pose, at).Jp.head); at.x += hp.x - j[0]; at.y += hp.y - j[1]; }
  return { svg: AP.drawFigure(ch, pose, at), at, head: quiet(() => AP.joints(ch, pose, at).Jp.head), err: be };
}
// the REAL prop at a hand's grip (AP.joints R.arms[hand].ang), hung by heldProp (logged, contactcheck)
function hold(kind, ch, pose, at, hand = "R", st = {}) {
  const { Jp, R } = quiet(() => AP.joints(ch, pose, at)), A = R.arms[hand], g = Jp["grip" + hand], k = st.k ?? at.u ?? at.k, grip = st.grip ?? { jar: [0, -9], lamp: [-7, -8], torch: [0, 0], broom: [0, -36], basket: [-14, -11] }[kind] ?? [0, 0];
  const pk = kind === "basket" ? "ashBasket" : kind;   // alias (part-3 request, 4 Dec): a held "basket" is the real ashBasket prop
  const p = heldProp({ id: pk, hand: { grip: g, ang: (at.rot ?? 0) + A.ang }, by: `${at.owner ?? ch.name}.${hand}`, grip, k, turn: false, rot0: st.rot ?? 0 });
  const svg = AS.prop(pk, p.x, p.y, k, st, TT), rot = p.rot ?? st.rot ?? 0;
  return rot ? `<g transform="rotate(${n(rot)} ${n(p.x)} ${n(p.y)})">${svg}</g>` : svg;
}
const face = (r, p, rad) => { const q = r ? r.scr(p) : p; FACES.push({ x: q[0], y: q[1], r: rad * (r ? r.T.z : 1) }); };
// the firefly: c = box centre px in room space (use r.px for the spec's screen px); size in screen px (scaled back by the fallback zoom)
const fly = (r, px, st = {}) => { const c = r ? r.px(px) : px; return AC.fly({ x: c[0], y: c[1] }, { ...st, size: r ? r.sz(st.size ?? 220) : (st.size ?? 220) }, TT); };
const adzeAt = (r, plan3, st = {}) => { const p = Array.isArray(plan3) && plan3.length === 3 ? P3(r, plan3) : { x: plan3[0], y: plan3[1] }; const m = AC.measure({ x: 0, y: 0 }, { ...st, k: 1 }, TT), hump = -m.hump[1]; const k = (st.hump ?? hump) / (hump || 1); return AC.adze({ x: p.x, y: p.y }, { ...st, k: st.k ?? k }, TT); };
export const K = {
  W, H, FPS, L, LK, AS, AP, AC, HAVE, lerp, clamp, ease, V, FB,
  LN: (id) => ({ at: LNf(id).at, end: LNf(id).end, len: LNf(id).len, words: LNf(id).words }), WD, WE,
  room, P: P3, lie, wrapC, hold, push, face, fly, adze: adzeAt, quiet,
  stand: (ch, pose, r, p, yaw = 0) => { const q = P3(r, [p[0], p[1], 0]); return AP.drawFigure(ch, pose, { x: q.x, y: q.y, u: q.s, yaw }); },
  talk: (id, tt) => clamp(LINE[id].env[Math.round((tt - LINE[id].at) * FPS)] ?? 0),
  E01: (v) => ease(clamp(v)), get tt() { return TT; },
};

// ---------------------------------------------------------------- shots (parts 1-3)
const PARTS = [[1, shots1(K)], [2, p2 ? p2.shots(K) : []], [3, p3 ? p3.shots(K) : []]];
const ALL = []; for (const [p, list] of PARTS) for (const s of list) ALL.push({ id: s.id, part: p, at: 0, draw: s.draw, off: s.at, capY: s.capY, nocap: s.nocap, cut: s.cut });
for (const s of ALL) s.at = Math.max(0, s.off());
// part 1 ends where part 2 starts (assumption: 12 ends at LN(L12).at - 0.1 until the P2 spec says otherwise)
export const PART_STARTS = { 2: LNf("L12").at - 0.1 };
ALL.forEach((s, i) => { const nx = ALL[i + 1]; s.end = nx ? nx.at : (PART_STARTS[s.part + 1] ?? DUR); if (nx && nx.part !== s.part && PART_STARTS[nx.part] == null) s.end = nx.at; });
for (const s of ALL) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < ALL.length; i++) if (ALL[i].at < ALL[i - 1].at) throw new Error("shots out of order " + ALL[i].id);
const PART = process.env.ADZE_PART ? +process.env.ADZE_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end, ...(s.cut ? { cut: s.cut } : {}) }));

const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...ALL.filter((q) => q.at >= LINE[ORDER[i]].end).map((q) => q.at));
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
// ---------------------------------------------------------------- captions (band y 200-640)
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
function shotAt(time) { let s = null; for (const q of SHOTS) if (time >= q.at && time < q.end + 1e-9) s = q; return s; }
const capY = (time) => shotAt(time)?.capY ?? 420;
function captions(t) {
  const s = shotAt(t); if (!s || s.nocap) return "";
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(t) });
}
export const SUBS = { on: true };
function bodyAt(time) {
  AS.resetIds(); AC.resetIds(); AP.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6);
  if (!s) return { body: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`, shot: "-" };
  TT = t; const u = t - s.at;
  const inner = s.draw(u, { tt: t, d: s.end - s.at, id: s.id, at: s.at });
  return { body: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${inner}${LK.grade()}${LK.vignette()}${LK.grain(Math.floor(t * 12) + 1)}`, shot: s.id };
}
export function parts(time) {
  FACES = [];
  const b = bodyAt(time), fcs = FACES.slice();
  return { pic: b.body, cap: captions(time), shot: b.shot, faces: fcs };
}
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap && s && !s.nocap) {
    const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
