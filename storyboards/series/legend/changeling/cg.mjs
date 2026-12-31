// The Changeling, code-drawn board. Typed from SHOT-SPEC.md (34 story shots, 45 framings); pattern = ../banshee/bs.mjs (bn* in the spec = bs* on disk).
//   node tools/svg2d/board-render.mjs storyboards/series/legend/changeling/cg.mjs <out-subs.mp4> [--from s --to s]   (cg-render.mjs wraps it: ONE export WITH subtitles)
// Parts are split so three builders work in parallel, one owner per file: cg-p1.mjs (shots 1-12), cg-p2.mjs (14-24), cg-p3.mjs (25-35); each exports `shots`.
// This file = infra: voices, timeline, captions, camera, kit, parts / probe / draw. Time: T = seconds on the 1x timeline, u = seconds since the framing's start.
//
// ============================== THE shot() OBJECT CONTRACT (part builders: read this header + your part of the spec) ==============================
// export const shots = [ ... ];   in cg-pN.mjs, plain objects, in time order, each framing (1a, 1b, 3a ...) its own entry:
//   { id: "3a",                       string, as in the spec ("13" is cut; ids are shot numbers + letter)
//     at: 7.59, end: 9.84,            1x seconds. Each framing starts where the previous one ends (the board checks gaps; P1 ends 36.74, P2 ends 76.32, P3 ends 109.84).
//     fn: (u, x) => svgString,        the WHOLE PAGE (1080 x 1920 page units, no camera): the string of one <svg> = CS.view(...).svg or K.outView(...) or K.page(...).
//                                     u = seconds into the framing, x = { t: T, u, dur: end - at, s: this shot object, K }.
//     cam: (u, x) => ({ z, cx, cy }), the spec's CAMERA: page point (cx, cy) goes to the screen centre (540, 960), scaled by z (transform
//                                     translate(540 960) scale(z) translate(-cx -cy) around the whole picture, grade + vignette + grain included). Default identity.
//     cap: { x: 540, y: 430, width: 940, ph: "A|B|C" } | null     the spec's CAP: screen x, y (= centre of the phrase block), width; ph = the `|` splits of the line
//                                     spoken in this framing (give it on the first framing of a line; later framings of the same line may omit it); null = no caption.
//     iron / vig: optional (vig false = no board vignette; the views already add theirs, so the default is no extra one).
//   }
// x.K = the kit (the composition helpers of SHOT-SPEC "Composition", VERBATIM from combined-sheets.mjs, plus board helpers):
//   K.T (getter) = the current 1x time (the helpers below use it: `t: T` in every figure)       K.E(v) = smoothstep(clamp(v))   K.lin(v) = clamp(v)   K.clamp  K.lerp  K.tr(pairs, v)
//   K.mom(name, light, { x, y, u, yaw, po, at, held, co })      mother figure (+ the pose's own hold prop); K.seated(name, light, { x, y, u, po })  pelvis on the seat x
//   K.wise(name, light, { x, y, u, po, at })                     wise woman
//   K.fig(who, name, light, { x, y, u, yaw, po, at, edit(p), held, holds[] , owner })   a figure whose pose table you may edit: edit(p) mutates the pose (p.hands.R = {...}); holds = extra CP.held option objects
//   K.clipY(id, y, body)  K.babyIn(c, o)  K.ccK(pxPerU)  K.CK = 1.5  K.fin()  K.page(body)  K.outView(CSOfn, o, { behind, people, opts })
//   K.mixPose(a, b, w)                                           per-field lerp of two CP pose tables (strings / booleans from b once w >= 0.5)
//   K.face(x, y, r)       register a face circle in PAGE px (the board maps it through the camera) for probe(): probe FAILS when a caption box comes within 30 px of it.
//   K.iron(x, y) / K.alive(x, y)    register the open scissors / a living body or the fairy fingers (page px): probe logs the minimum distance per frame (rule: >= 100 px)
//   K.LINE[id] = { id, text, at, end, words: [[w, t0, t1]] absolute 1x }       K.AT  K.DUR
//   K.mScream / K.mTalk ... : see the M helpers in cg-p1.mjs (each M item of SHOT-SPEC MISSING is ONE small helper in the part that uses it; swap the real lib API in there).
// Per frame the board runs CS.resetIds(); CSO.resetIds(); CP.resetIds(); CC.resetIds() BEFORE fn; the view calls LK.mood itself (a threat override goes in the view opts).
// Exports for the tools: W H FPS DUR HEAD TIMELINE LINE LINES parts probe draw SUBS.
import { readFileSync, existsSync } from "node:fs";
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as CSO from "../../../../tools/svg2d/lib/legend-changeling-sets-out.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
import * as CC from "../../../../tools/svg2d/lib/legend-changeling-creature.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { shots as P1 } from "./cg-p1.mjs";
import { shots as P2 } from "./cg-p2.mjs";
import { shots as P3 } from "./cg-p3.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 109.84;
const VO = "out/legend-changeling/voice", SPEC = JSON.parse(readFileSync("storyboards/series/legend/changeling/lines.json", "utf8"));
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, w) => a + (b - a) * w;
const E = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lin = (v) => clamp(v);
const tr = (pairs, v) => { if (v <= pairs[0][0]) return pairs[0][1]; for (let i = 1; i < pairs.length; i++) if (v <= pairs[i][0]) { const [a, x] = pairs[i - 1], [b, y] = pairs[i]; return x + (y - x) * (v - a) / (b - a); } return pairs[pairs.length - 1][1]; };

// ---------------------------------------------------------------- voices (SHOT-SPEC header: absolute starts AT, spoken end SE = seconds into the wav; NO trim)
export const AT = { L01: 0.00, L02: 4.90, L03: 7.74, L04: 13.51, L05: 16.64, L06: 19.99, L07: 24.84, L08: 29.30, L30: 31.96, L09: 34.31, L11: 36.94, L12: 40.94, L13: 43.68, L14: 48.20, L15: 52.80, L16: 56.08, L17: 59.71, L18: 63.97, L19: 68.85, L20: 71.06, L21: 76.52, L22: 80.50, L23: 83.40, L24: 87.33, L25: 91.12, L26: 94.07, L27: 96.39, L31: 100.82, L29: 104.65 };
const SE = { L01: 4.50, L02: 2.24, L03: 5.22, L04: 2.83, L05: 2.90, L06: 2.85, L07: 2.56, L08: 1.91, L30: 0.35, L09: 1.98, L11: 3.50, L12: 2.24, L13: 2.52, L14: 4.00, L15: 2.68, L16: 3.18, L17: 3.81, L18: 3.93, L19: 1.56, L20: 4.76, L21: 3.48, L22: 2.50, L23: 3.48, L24: 3.29, L25: 2.05, L26: 1.27, L27: 3.23, L31: 1.13, L29: 3.79 };
export const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const wf = `${VO}/${id}.words.json`;
  if (!existsSync(wf) || !existsSync(`${VO}/${id}.wav`)) throw new Error("missing voice " + id);
  if (AT[id] == null) throw new Error("no AT for " + id);
  const ln = LINE[id] = { id, who, text, at: AT[id], len: SE[id], end: AT[id] + SE[id] };
  ln.words = align(text.split(/\s+/), JSON.parse(readFileSync(wf, "utf8"))).map(([w, a, b]) => [w, ln.at + a, ln.at + b]);   // absolute 1x times (K.LINE)
  ln.rel = align(text.split(/\s+/), JSON.parse(readFileSync(wf, "utf8")));                                                   // relative to the line start (captions)
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// ---------------------------------------------------------------- composition: VERBATIM from combined-sheets.mjs (T = the current 1x time, set per frame)
let T = 0;
const ccK = (pxPerU) => pxPerU * 0.1046;         // changeling scale from the view's px per u
const mom = (name, light, { x, y, u, yaw, po = {}, at = {}, t = T, held = true, co = {} }) => {
  const ch = CP.mother({ light, t, ...co }), p = CP.pose("mother", name, t, po), a = { x, y, u, owner: `mother-${name}`, ...(yaw != null ? { yaw } : {}), ...at };
  return CP.drawFigure(ch, p, a) + (held && p.hold ? CP.held(ch, p, a) : "");
};
const seated = (name, light, { x, y, u, po = {} }) => { const ch = CP.mother({ light, t: T }), p = CP.pose("mother", name, T, po), j = CP.joints(ch, p, { x, y, u, owner: "probe" }).Jp;
  return mom(name, light, { x: x + (x - j.pelvis[0]), y, u, po }); };
const wise = (name, light, { x, y, u, po = {}, at = {}, t = T }) => {
  const ch = CP.wise({ light, t }), p = CP.pose("wise", name, t, po), a = { x, y, u, owner: `wise-${name}`, ...at };
  return CP.drawFigure(ch, p, a) + (p.hold ? CP.held(ch, p, a) : "");
};
const clipY = (id, y, body) => `<clipPath id="${id}"><rect x="-100" y="-100" width="1300" height="${y + 100}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
const CK = 1.5;
const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
const babyIn = (c, o = {}) => CP.baby({ x: c.x + (o.dx ?? 0), y: c.y - (o.up ?? 46) * c.k, k: c.k / 6.9, bonnet: true, eyes: "closed", light: "fire", t: T, rot: o.rot ?? 0, ...o.baby });
const outView = (fn, o, { behind = () => "", people = () => "", opts = {} } = {}) => { CSO.resetIds(); const r = fn({}, T, opts); return page(r.back + behind(r) + r.front + people(r) + r.light + fin()); };
// board helpers: mixPose (spec header), fig = a figure with an editable pose table
const mixPose = (a, b, w) => {
  if (w <= 0) return a; if (w >= 1) return b;
  const L = (p, q) => typeof p === "number" && typeof q === "number" ? lerp(p, q, w)
    : Array.isArray(p) && Array.isArray(q) && p.length === q.length && p.every((v) => typeof v === "number") ? p.map((v, i) => lerp(v, q[i], w))
    : p && q && typeof p === "object" && typeof q === "object" && !Array.isArray(p) ? mixPose(p, q, w) : (w < 0.5 ? p : q);
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (a[k] === undefined) o[k] = typeof b[k] === "number" ? lerp(0, b[k], w) : (w >= 0.5 ? b[k] : undefined);
    else if (b[k] === undefined) o[k] = typeof a[k] === "number" ? lerp(a[k], 0, w) : (w >= 0.5 ? undefined : a[k]);
    else o[k] = L(a[k], b[k]);
    if (o[k] === undefined) delete o[k];
  }
  return o;
};
const fig = (who, name, light, { x, y, u, yaw, po = {}, at = {}, edit, held = true, holds = [], owner, pose, co = {} }) => {
  const ch = who === "wise" ? CP.wise({ light, t: T, ...co }) : CP.mother({ light, t: T, ...co });
  const p = pose ?? CP.pose(who, name, T, po); if (edit) edit(p);
  const a = { x, y, u, owner: owner ?? `${who}-${name}`, ...(yaw != null ? { yaw } : {}), ...at };
  return CP.drawFigure(ch, p, a) + (held && p.hold ? CP.held(ch, p, a) : "") + holds.map((h) => CP.held(ch, p, a, h)).join("");
};

// ---------------------------------------------------------------- faces / iron registers, camera
let FACES = [], IRON = [], ALIVE = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const iron = (x, y) => { IRON.push({ x, y }); };
const alive = (x, y) => { ALIVE.push({ x, y }); };
export const KIT = { E, lin, clamp, lerp, tr, mom, seated, wise, fig, clipY, babyIn, ccK, CK, fin, page, outView, mixPose, face, iron, alive, LINE, AT, DUR, CS, CSO, CP, CC, LK };
Object.defineProperty(KIT, "T", { get: () => T });
// the page must stay covered (spec: cx in [540/z, 1080 - 540/z], cy in [960/z, 1920 - 960/z]): a key outside is pulled in (CLAMP logs the largest pull in px, per run)
export const CLAMP = { px: 0, at: null };
const camOf = (s, u, x) => {
  const c = s.cam ? s.cam(u, x) : { z: 1, cx: 540, cy: 960 }, z = c.z ?? 1, cx = c.cx ?? 540, cy = c.cy ?? 960;
  const qx = clamp(cx, 540 / z, 1080 - 540 / z), qy = clamp(cy, 960 / z, 1920 - 960 / z), d = Math.max(Math.abs(qx - cx), Math.abs(qy - cy));
  if (d > CLAMP.px) { CLAMP.px = d; CLAMP.at = `${s.id} u${u.toFixed(2)}`; }
  return { z, cx: qx, cy: qy };
};
const f3 = (v) => +(+v).toFixed(3);

// ---------------------------------------------------------------- timeline: the three parts, concatenated
const SHOTS = [...P1, ...P2, ...P3].map((s) => ({ ...s }));
export const TIMELINE = SHOTS;
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at - 1e-9) s = q; return s; };
export function checkTimeline() {   // the board's own gap check (spec: a start that differs by > 0.05 s -> stop and report)
  const out = [];
  SHOTS.forEach((s, i) => { if (i && Math.abs(s.at - SHOTS[i - 1].end) > 0.005) out.push(`gap/overlap ${SHOTS[i - 1].id} end ${SHOTS[i - 1].end} -> ${s.id} at ${s.at}`); if (s.end <= s.at) out.push(`shot ${s.id} has no length`); });
  return out;
}
// the line a framing belongs to: the line with the biggest overlap with [at, end] (+ 0.2 s before: a caption may start 0.04 s early)
const lineOfShot = (s) => { let best = null, bo = 0; for (const id of ORDER) { const ln = LINE[id], o = Math.min(s.end, ln.end + 0.25) - Math.max(s.at, ln.at - 0.04); if (o > bo) { bo = o; best = ln; } } return best; };
for (const s of SHOTS) { const ln = lineOfShot(s); s.line = ln?.id ?? null; if (ln && s.cap?.ph && !ln.cap) ln.cap = s.cap.ph; }
for (const ln of Object.values(LINE)) ln.phrases = phrases(ln.rel, ln.text, ln.cap);
// the line being heard at t: from its first sound to its speech end + 0.25 s (never into the next shot)
const holdEnd = (ln) => Math.min(ln.end + 0.25, ...SHOTS.filter((q) => q.at >= ln.end - 1e-6).map((q) => q.at));
const lineAtTime = (t) => { let k = null; for (const id of ORDER) { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(ln)) k = ln; } return k; };
const OPT = { maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const capOpts = (s) => ({ ...OPT, x: s.cap.x ?? 540, y: s.cap.y ?? 430, width: s.cap.width ?? 940 });
function capBox(ph, s) {
  const o = capOpts(s), ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > o.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(o.maxFs, Math.round(o.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: o.x - w / 2, x1: o.x + w / 2, y0: o.y - h / 2, y1: o.y + h / 2 };
}
const phraseAt = (ln, t) => { const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
function captions(t) {
  const s = shotAt(t), ln = lineAtTime(t); if (!ln || !s.cap || phraseAt(ln, t) < 0) return "";
  return captionSvg(ln.phrases, t - ln.at, capOpts(s));
}
export const SUBS = { on: true };

// ---------------------------------------------------------------- one frame: the view svg inside the camera group
function bodyAt(time) {
  CS.resetIds(); CSO.resetIds(); CP.resetIds(); CC.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at;
  T = t; FACES = []; IRON = []; ALIVE = [];
  const x = { t, u, dur: s.end - s.at, s, K: KIT }, inner = s.fn(u, x), c = camOf(s, u, x);
  // faces: page px -> screen px through the camera
  const sc = (q) => ({ x: (q.x - c.cx) * c.z + 540, y: (q.y - c.cy) * c.z + 960, r: (q.r ?? 0) * c.z });
  const faces = FACES.map(sc);
  const dm = IRON.length && ALIVE.length ? Math.min(...IRON.flatMap((a) => ALIVE.map((b) => Math.hypot(a.x - b.x, a.y - b.y)))) : null;
  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`
    + (c.z === 1 && c.cx === 540 && c.cy === 960 ? inner : `<g transform="translate(540 960) scale(${f3(c.z)}) translate(${f3(-c.cx)} ${f3(-c.cy)})">${inner}</g>`);
  return { body, shot: s.id, faces, cam: c, ironMin: dm };
}
export function parts(time) { const b = bodyAt(time); return { pic: b.body, cap: captions(time), shot: b.shot, faces: b.faces, cam: b.cam, ironMin: b.ironMin }; }
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap && s.cap) { const pi = phraseAt(ln, time); if (pi >= 0) { const b = capBox(ln.phrases[pi], s); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  // spec: a caption may not come within 30 px of a face box -> the face circles are padded by 30 px
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r + 30 })), props: [], caption, captionLine, ironMin: p.ironMin };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
