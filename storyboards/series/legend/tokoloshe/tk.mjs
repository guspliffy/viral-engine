// The Tokoloshe, code-drawn board (legend, part 6). Pattern = ../changeling/cg.mjs; typed from SHOT-SPEC.md (36 story shots) by three builders, one owner per file.
//   node tools/svg2d/board-render.mjs storyboards/series/legend/tokoloshe/tk.mjs <out-subs.mp4> [--from s --to s]   (tk-render.mjs wraps it: ONE export WITH subtitles)
// Parts: tk-p1.mjs (shots 1-12, 0.00-36.00), tk-p2.mjs (13-24, 36.00-65.30), tk-p3.mjs (25-36, 65.30-96.20); each exports `shots`. A missing part file = a grey labelled placeholder framing over its window.
// This file = infra: voices, timeline, captions, camera, kit, parts / probe / draw. Time: T = seconds on the 1x timeline, u = seconds since the framing's start. No sound in the board (D7: tk-mix.mjs).
//
// ============================== THE shot() OBJECT CONTRACT (part builders: read this header + your part of SHOT-SPEC) ==============================
// export const shots = [ ... ];   in tk-pN.mjs, plain objects, in time order, each framing (13a, 13b, 14a ...) its own entry:
//   { id: "13a",                      string, as in the spec (shot number + letter for a sub-shot)
//     at: 36.00, end: 37.10,          1x seconds, EXACTLY the spec's. Each framing starts where the previous one ends (checkTimeline() reports gaps; P1 ends 36.00, P2 ends 65.30, P3 ends 96.20).
//     fn: (u, x) => svgString,        the WHOLE PAGE (1080 x 1920 page units, no camera): ONE <svg> = K.page(body) (or K.frame0 / K.hero / K.gogoBed / K.nest / K.tmView ...).
//                                     u = seconds into the framing, x = { t: T, u, dur: end - at, s: this shot object, K }.
//     cam: (u, x) => ({ z, cx, cy }), the spec's CAMERA: page point (cx, cy) goes to the screen centre (540, 960), scaled by z (transform
//                                     translate(540 960) scale(z) translate(-cx -cy) around the whole picture, grade + vignette + grain included). Default identity.
//                                     The board pulls a key that would show beyond the page back in (CLAMP logs the largest pull in px, per run).
//     cap: { x: 540, y: 430, width: 940, ph: "A|B|C" } | null     the spec's CAP: screen x, y (= centre of the phrase block), width; ph = the `|` splits of the line
//                                     spoken in this framing (give it on the first framing of a line; later framings of the same line may omit it); null = no caption.
//   }
// x.K = the kit. Composition helpers VERBATIM from combined-sheets.mjs (they use the current time K.T, `t: T` in every figure) + board helpers:
//   K.T (getter) 1x time    K.E(v) = smoothstep(clamp(v))   K.lin   K.clamp (v, a = 0, b = 1)   K.lerp   K.tr(pairs, v)   K.mixPose(a, b, w)
//   K.girl(name, light, { x, y, u, po, at, co, held })   girl figure at page px (x, y = ground / soles, u = px per cm); held = a TP.held option object (e.g. { kind: "stone", hand: "R" })
//   K.gogo(name, light, { x, y, u, po, at, co })          gogo figure
//   K.lay(lib, name, opts)    lib.layers(name, { split: true, ...opts }) -> { back, moon, front, light, A }; the moon shafts come back as r.moon, drawn BEHIND people + creature
//   K.compose(r, behind, front)  r.back + r.moon + behind + r.front + front + r.light + K.fin()  (ready for K.page); K.fin() = LK.grade() + LK.vignette() + LK.grain(5)
//   K.page(body)  K.clip(id, [x0, y0, x1, y1], body)  K.hold(label) grey labelled placeholder page  K.tmView(name, opts, people(r)) TM view (grey placeholder when missing)
//   K.frame0Parts(o) / K.frame0(o)    shot 1 / 4b / 13a frame 0 = combined-sheets hFrame0 (D3): girl asleep_foot placed from the pose's own joints (head (900,680)), arm0 claws 45 px under the toes.
//        o { light "NIGHT", threat, r (view opts), HX 900, HY 680, GU 9.3, ROT 0, CG 45, pose {k:0, curl:1}, arm { st overrides of {k 21, still true} + t }, noArm, quiet }.
//        K.frame0Parts -> { r, ch, p, at, ac, toe, heel, sole, G() girl svg, arm() arm0 svg, hang() the hanging leg clipped over the hem }; K.frame0 -> one page (back, moon, arm, girl, front, hang, light).
//   K.hero(o)   shot 17 = hHero (D2): TG HERO + TC.body("hiss", F1 hero: view front, yaw 62, pitch 9, persp 70, rim lamp, 940 px wide, claws at y 1560); o { pose "hiss", r (view opts), body (TC.body opts, e.g. mouth), HW 940, HY 1560 }.
//   K.gogoBed(o) shots 25-27 = hGogo: TG GOGO bricksOut 2 + gogo asleep (DARK, u 4.4, rot 90) + creature crouch side k 4.4 mouth 1; o { r, gogo { po, at, x, y }, body (TC.body opts), pose "crouch", noCreature }.
//   K.nest(o)   shots 34b-35 = hNest: TM NEST (broom, feet at NU 22 px/u); o { NU, NK, noPeople, r }.
//   K.face(x, y, r)   register a face circle in PAGE px (the board maps it through the camera) for probe(): FAILS when a caption box comes within 30 px of it.
//   K.LINE[id] = { id, text, at, end, words: [[w, t0, t1]] absolute 1x }   K.AT  K.DUR   K.LK K.TS K.TG K.TM K.TP K.TC (the libs)
// Per frame the board runs TS / TG / TM / TP / TC .resetIds() BEFORE fn. The views call LK.mood themselves; call LK.mood(threat) again before TP / TC when a shot overrides it (K.frame0 does).
// Exports for the tools: W H FPS DUR HEAD TIMELINE LINE LINES parts probe draw SUBS.
import { readFileSync, existsSync } from "node:fs";
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TS from "../../../../tools/svg2d/lib/legend-tokoloshe-sets.mjs";
import * as TG from "../../../../tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs";
import * as TM from "../../../../tools/svg2d/lib/legend-tokoloshe-sets-morning.mjs";
import * as TP from "../../../../tools/svg2d/lib/legend-tokoloshe-people.mjs";
import * as TC from "../../../../tools/svg2d/lib/legend-tokoloshe-creature.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";

const HERE = new URL(".", import.meta.url);
const partShots = async (f) => existsSync(new URL(f, HERE)) ? (await import(new URL(f, HERE).href)).shots : null;
const [P1, P2, P3] = [await partShots("tk-p1.mjs"), await partShots("tk-p2.mjs"), await partShots("tk-p3.mjs")];

export const W = 1080, H = 1920, FPS = 30, DUR = 96.20;
const VO = "out/legend-tokoloshe/voice", SPEC = JSON.parse(readFileSync("storyboards/series/legend/tokoloshe/lines.json", "utf8"));
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, w) => a + (b - a) * w;
const E = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lin = (v) => clamp(v);
const tr = (pairs, v) => { if (v <= pairs[0][0]) return pairs[0][1]; for (let i = 1; i < pairs.length; i++) if (v <= pairs[i][0]) { const [a, x] = pairs[i - 1], [b, y] = pairs[i]; return x + (y - x) * (v - a) / (b - a); } return pairs[pairs.length - 1][1]; };

// ---------------------------------------------------------------- voices (SHOT-SPEC: absolute starts AT, spoken end SE = seconds into the wav = last word end in words.json; NO trim)
export const AT = { L01: 0.10, L02: 2.40, L03: 5.70, L04: 8.20, L05: 13.90, L06: 17.20, L07: 21.50, L08: 28.10, L09: 30.20, L10: 33.20, L11: 34.30, L12: 36.10, L13: 38.80, L14: 41.70, L15: 43.50, L16: 46.80, L17: 49.00,
  L18: 51.45, L19: 54.40, L20: 58.00, L21: 59.60, L22: 63.15, L23: 65.40, L24: 68.25, L25: 69.55, L26: 71.35, L27: 73.75, L28: 77.30, L29: 82.60, L30: 85.20, L31: 88.00, L32: 91.40, L33: 94.30 };
const SE = { L01: 1.76, L02: 3.18, L03: 2.21, L04: 5.36, L05: 3.20, L06: 3.60, L07: 3.56, L08: 1.15, L09: 1.20, L10: 0.31, L11: 1.48, L12: 1.62, L13: 1.50, L14: 1.41, L15: 2.68, L16: 1.10, L17: 1.81,
  L18: 2.61, L19: 3.39, L20: 1.25, L21: 1.56, L22: 1.93, L23: 1.06, L24: 0.80, L25: 1.34, L26: 1.41, L27: 3.23, L28: 2.97, L29: 2.07, L30: 2.38, L31: 2.73, L32: 1.84, L33: 0.63 };
export const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const wf = `${VO}/${id}.words.json`;
  if (!existsSync(wf) || !existsSync(`${VO}/${id}.wav`)) throw new Error("missing voice " + id);
  if (AT[id] == null) throw new Error("no AT for " + id);
  const ln = LINE[id] = { id, who, text, at: AT[id], len: SE[id], end: AT[id] + SE[id] };
  // D5: L24 "Gogo!" is an ASR miss in words.json: its caption is the one word from 68.25 for 0.8 s
  ln.rel = id === "L24" ? [["Gogo!", 0, 0.8]] : align(text.split(/\s+/), JSON.parse(readFileSync(wf, "utf8")));   // relative to the line start (captions)
  ln.words = ln.rel.map(([w, a, b]) => [w, ln.at + a, ln.at + b]);                                                    // absolute 1x times (K.LINE)
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// ---------------------------------------------------------------- composition: VERBATIM from combined-sheets.mjs (T = the current 1x time, set per frame)
let T = 0;
const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${body}</svg>`;
const reset = () => { TS.resetIds(); TG.resetIds(); TP.resetIds(); TC.resetIds(); TM.resetIds?.(); };
const lay = (lib, name, o = {}) => lib.layers(name, { split: true, ...o });   // split: moon shafts as r.moon, drawn BEHIND the people and the creature (Fable 2)
const compose = (r, behind = "", front = "") => r.back + (r.moon ?? "") + behind + r.front + front + r.light + fin();
const girl = (name, light, { x, y, u, po = {}, at = {}, co = {}, held = null }) => {
  const ch = TP.girl({ light, t: T, ...co }), p = TP.pose("girl", name, T, po), a = { x, y, u, owner: `girl-${name}`, ...at };
  return TP.drawFigure(ch, p, a) + (held ? TP.held(ch, p, a, held) : "");
};
const gogo = (name, light, { x, y, u, po = {}, at = {}, co = {} }) => {
  const ch = TP.gogo({ light, t: T, ...co }), p = TP.pose("gogo", name, T, po), a = { x, y, u, owner: `gogo-${name}`, ...at };
  return TP.drawFigure(ch, p, a);
};
const hold = (label) => page(`<rect width="${W}" height="${H}" fill="#707070"/><text x="540" y="900" font-size="64" text-anchor="middle" font-family="sans-serif" fill="#ffffff">PLACEHOLDER</text><text x="540" y="990" font-size="48" text-anchor="middle" font-family="sans-serif" fill="#ffffff">${label}</text>`);
const tmView = (name, o = {}, people = () => "") => { if (!TM?.layers) return hold(`TM ${name} (sets-morning not built)`);
  try { const r = TM.layers(name, o); return page(r.back + r.moon + people(r) + r.front + r.light + fin()); } catch (e) { return hold(`TM ${name} missing: ${String(e.message).slice(0, 60)}`); } };
const clip = (id, box, body) => `<clipPath id="${id}"><rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
// per-field lerp of two pose tables (numbers / number arrays / nested objects; strings and booleans from b once w >= 0.5)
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
// ---- the hero frames (VERBATIM from combined-sheets.mjs hFrame0 / hHero / hGogo / hNest, env knobs -> options; D2 D3)
const frame0Parts = (o = {}) => {
  const light = o.light ?? "NIGHT", r = lay(TS, "FRAME0", o.r ?? {}), GU = o.GU ?? 9.3, HX = o.HX ?? 900, HY = o.HY ?? 680, ROT = o.ROT ?? 0, CG = o.CG ?? 45;
  if (o.threat != null) LK.mood(o.threat);
  // Fable 3: PLACED FROM THE POSE'S OWN JOINTS (TP.joints), never by eye: the figure is translated so the head centre lands at (HX,HY); the claws then
  // hang CG px under the toe of the hanging foot on the same x (TC.handTip, arm0 st.still). ROT = a small turn of the whole figure on screen (default 0).
  const ch = TP.girl({ light, t: T }), p = TP.pose("girl", "asleep_foot", T, o.pose ?? { k: 0, curl: 1 }), a0 = { u: GU, owner: "girl-asleep_foot", flip: true, rot: -90 + ROT };
  const j0 = TP.joints(ch, p, { ...a0, x: 0, y: 0 }), at = { ...a0, x: HX - j0.Jp.head[0], y: HY - j0.Jp.head[1] };
  const jj = TP.joints(ch, p, at), LG = jj.R.legs.R, toe = jj.R.px(LG.toe), heel = jj.R.px(LG.heel), sole = Math.max(toe[1], heel[1]);
  const st = { k: 21, still: true, ...(o.arm ?? {}) }, t0 = TC.handTip({ x: 253, y: -296 }, { k: 21, rot: -62, spread: 0.5, curl: 0.3, th: 1 });
  const ac = { x: toe[0] - t0[0], y: toe[1] + CG - t0[1] };
  if (!o.quiet && !process.env.QUIET) console.log(`frame0: head ${jj.Jp.head.map(Math.round)} ankleR ${jj.Jp.ankleR.map(Math.round)} toe ${toe.map(Math.round)} heel ${heel.map(Math.round)} sole y ${Math.round(sole)} claw tip ${Math.round(toe[0])},${Math.round(toe[1] + CG)} arm0 origin ${Math.round(ac.x)},${Math.round(ac.y)}`);
  const G = () => TP.drawFigure(ch, p, at);
  // the blanket covers her curled upper leg; the hanging leg + foot are redrawn over the hem (clip below the mattress edge)
  return { r, ch, p, at, ac, st, toe, heel, sole, G, arm: () => TC.arm0(ac, st, o.arm?.t ?? T), hang: () => clip("clhang", [0, 960, 1080, 1500], G()) };
};
const frame0 = (o = {}) => { const f = frame0Parts(o); return page(f.r.back + f.r.moon + (o.noArm ? "" : f.arm()) + f.G() + f.r.front + f.hang() + f.r.light + fin()); };
const hero = (o = {}) => {   // = combined-sheets hHero (D2): F1 hero yaw 62, pitch 9, persp 70, rim lamp, sized by WIDTH HW (940 px), centred on x 540, claws at y HY (1560)
  const r = lay(TG, "HERO", o.r ?? {}), HW = o.HW ?? 940, HY = o.HY ?? 1560, v = { view: "front", yaw: 62, pitch: 9, persp: 70, rim: "lamp", light: -1, lamp: 0.4, facing: -1, wet: 1, x: 0, y: 0, ...(o.body ?? {}) }, pose = o.pose ?? "hiss";
  TC.resetIds(); const m1 = TC.measure(pose, { ...v, k: 1 }, 1.0), k = HW / (m1.box[2] - m1.box[0]), m = TC.measure(pose, { ...v, k }, 1.0);
  TC.resetIds(); return page(r.back + r.moon + TC.body(pose, { ...v, k, x: 540 - (m.box[0] + m.box[2]) / 2, y: HY - m.low }, T) + r.front + r.light + fin());
};
const gogoBed = (o = {}) => {
  const r = lay(TG, "GOGO", { bricksOut: 2, ...(o.r ?? {}) }), g = o.gogo ?? {};
  return page(r.back + r.moon + gogo("asleep", "DARK", { x: g.x ?? 60, y: g.y ?? r.A.top, u: 4.4, po: g.po ?? {}, at: { rot: 90, ...(g.at ?? {}) } }) + r.front
    + (o.noCreature ? "" : TC.body(o.pose ?? "crouch", { x: 300, y: r.A.top, k: 4.4, facing: 1, view: "side", mouth: 1, wet: 1, ...(o.body ?? {}) }, T)) + r.light + fin());
};
// NEST (Fable 11): stone ~45 % of the width (TM stoneScale 4.6 default), Sol's broom drawn by the view at NK px per u, feet at NU px per u (look-5 feet are 25 % of the width)
const nest = (o = {}) => { const NU = o.NU ?? 22, NK = o.NK ?? 22;
  return tmView("NEST", { broom: true, broomK: NK, ...(o.r ?? {}) }, (r) => {
    if (o.noPeople) return "";
    const g = TP.girl({ light: "MORNING", t: T }), gp = TP.pose("girl", "bare_feet", T, {}), h = TP.gogo({ light: "MORNING", waist: 1, t: T }), hp = TP.pose("gogo", "stand", T, {});
    return clip("cln1", [200, 600, 540, 960], TP.drawFigure(g, gp, { x: 374, y: 942, u: NU, owner: "girl-nest" })) + clip("cln2", [700, 0, 1080, 1000], TP.drawFigure(h, hp, { x: 934, y: 960, u: NU, owner: "gogo-nest" })); }); };

// ---------------------------------------------------------------- faces register, camera
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
export const KIT = { E, lin, clamp, lerp, tr, mixPose, girl, gogo, lay, compose, clip, hold, tmView, fin, page, frame0Parts, frame0, hero, gogoBed, nest, face, LINE, AT, DUR, LK, TS, TG, TM, TP, TC };
Object.defineProperty(KIT, "T", { get: () => T });
// the page must stay covered (cx in [540/z, 1080 - 540/z], cy in [960/z, 1920 - 960/z]): a key outside is pulled in (CLAMP logs the largest pull in px, per run)
export const CLAMP = { px: 0, at: null };
const camOf = (s, u, x) => {
  const c = s.cam ? s.cam(u, x) : { z: 1, cx: 540, cy: 960 }, z = c.z ?? 1, cx = c.cx ?? 540, cy = c.cy ?? 960;
  const qx = clamp(cx, 540 / z, 1080 - 540 / z), qy = clamp(cy, 960 / z, 1920 - 960 / z), d = Math.max(Math.abs(qx - cx), Math.abs(qy - cy));
  if (d > CLAMP.px) { CLAMP.px = d; CLAMP.at = `${s.id} u${u.toFixed(2)}`; }
  return { z, cx: qx, cy: qy };
};
const f3 = (v) => +(+v).toFixed(3);

// ---------------------------------------------------------------- timeline: the three parts, concatenated (a missing part = ONE grey placeholder framing over its window)
const ph = (id, at, end, label) => [{ id, at, end, fn: () => hold(label), cap: null }];
const SHOTS = [...(P1 ?? ph("P1", 0, 36.00, "P1 shots 1-12 (tk-p1.mjs not built)")), ...(P2 ?? ph("P2", 36.00, 65.30, "P2 shots 13-24 (tk-p2.mjs not built)")), ...(P3 ?? ph("P3", 65.30, 96.20, "P3 shots 25-36 (tk-p3.mjs not built)"))].map((s) => ({ ...s }));
export const TIMELINE = SHOTS;
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at - 1e-9) s = q; return s; };
export function checkTimeline() {   // the board's own gap check (a start that differs by > 0.005 s from the previous end -> report)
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
  reset();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at;
  T = t; FACES = [];
  const x = { t, u, dur: s.end - s.at, s, K: KIT }, inner = s.fn(u, x), c = camOf(s, u, x);
  // faces: page px -> screen px through the camera
  const sc = (q) => ({ x: (q.x - c.cx) * c.z + 540, y: (q.y - c.cy) * c.z + 960, r: (q.r ?? 0) * c.z });
  const faces = FACES.map(sc);
  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`
    + (c.z === 1 && c.cx === 540 && c.cy === 960 ? inner : `<g transform="translate(540 960) scale(${f3(c.z)}) translate(${f3(-c.cx)} ${f3(-c.cy)})">${inner}</g>`);
  return { body, shot: s.id, faces, cam: c };
}
export function parts(time) { const b = bodyAt(time); return { pic: b.body, cap: captions(time), shot: b.shot, faces: b.faces, cam: b.cam }; }
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap && s.cap) { const pi = phraseAt(ln, time); if (pi >= 0) { const b = capBox(ln.phrases[pi], s); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  // a caption may not come within 30 px of a face box -> the face circles are padded by 30 px
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r + 30 })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
