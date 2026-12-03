// SomeOnesCrime: Lake Bodom (Espoo, 5 June 1960). The BOARD: the whole video as one svg2d board, wired from the shot libs.
// Contract (tools/svg2d/board-render.mjs): W, H, FPS, DUR, HEAD, TIMELINE [{id, at, end, line?}], parts(t) -> {pic, cap}, draw(t), probe(t), LINES, LINE, TL_LINES.
// Spec: storyboards/series/crime/bodom/SHOT-SPEC-P1.md (1-17) + SHOT-SPEC-P2.md (18-34, times shifted -2.52 s: shot 18 starts 46.05). Voice: /mnt/project-files/.../crime-bodom/vo/L*.words.json.
// Board seconds, 1x (posted = board / 1.05). Captions: none before 14 s posted (= 14.70 board s). Shot 34: picture cut on "away", then black to DUR.
// ---------------------------------------------------------------------------------------------------------------------------------------------
// SHOT MAP   id : board start-end  -> drawn by                                                   -> people
//   1    0.00-2.50   p25 shotFrame(1)  (plate p01 2.5D)                                           real HK teens (asleep)
//   2    2.50-3.90   bodom-s3-shots 17 (tent SHAKE + birds, stand-in: no lib draws shot 2)         GREY PLACEHOLDER (killer shadow/none)
//   3    3.90-6.05   p25 shotFrame(3)  (plate p06) [fallback: dark frame if SHOTS[3] missing]      real (Nils) when p25 has it
//   4    6.05-9.45   s3-shots 4                                                                    GREY PLACEHOLDER (arm shadows)
//   5    9.45-12.10  s3-shots 5                                                                    GREY PLACEHOLDER (bare feet)
//   6    12.10-15.65 s3-2004 6 (courtroom, gavel)                                                  GREY PLACEHOLDER (Nils old, shins)
//   7    15.65-18.55 s3-far 7 (track, bikes)                                                       GREY PLACEHOLDER (riders)
//   8a   18.55-21.10 s3-far 8a    8b 21.10-23.75 s3-far 8b    8c 23.75-26.05 s3-far 8c            GREY PLACEHOLDER
//   9    26.05-28.95 s3-shots 9                                                                    GREY PLACEHOLDER (Seppo + 3)
//  10    28.95-31.40 s3-shots 10                                                                   GREY PLACEHOLDER (sitting shadows)
//  11    31.40-34.20 p25 shotFrame(11) (plate p02)                                                 real HK teens (asleep)
//  12    34.20-36.20 hero-shore-sheet shot12 (dawn across the lake, glint)                         none in frame
//  13    36.20-38.65 s3-shots 13                                                                   GREY PLACEHOLDER (rubber boots)
//  14    38.65-40.80 s3-shots 14                                                                   GREY PLACEHOLDER (gloved hand)
//  15    40.80-42.40 s3-shots 15                                                                   GREY PLACEHOLDER (Nils head, K1 shadow)
//  16    42.40-44.45 s3-shots 16                                                                   GREY PLACEHOLDER
//  17    44.45-46.05 s3-shots 17                                                                   GREY PLACEHOLDER (birds)
//  18    46.05-48.05 p25 shotFrame(18) (plate p03)                                                 none (tent, mist)
//  19    48.05-51.09 s3-shots 19    20 51.09-53.85 s3-shots 20 (carpenter)                         19 none; 20 GREY PLACEHOLDER
//  21    53.85-57.71 p25 shotFrame(21) (plate p06) [fallback: hero-shore-sheet shot21]             real Nils; carpenter placeholder in the fallback
//  22    57.71-62.60 s3-shots 22 (police + 14 onlookers)                                           GREY PLACEHOLDER
//  23    62.60-65.79 s3-rooms 23 (hospital)    24 65.79-69.51 s3-rooms 24 (room, flash to pines)   23 GREY PLACEHOLDER head; 24 GREY PLACEHOLDER K5
//  25a   69.51-73.96 s3-far 25a    25b 73.96-75.74 s3-far 25b (floor, shoes under moss)           GREY PLACEHOLDER (arm + search line)
//  26    75.74-79.63 s3-shots 26                                                                   none
//  27    79.63-83.67 s3-rooms 27 (kiosk)                                                           GREY PLACEHOLDER (kiosk man)
//  28    83.67-86.39 s3-rooms 28 (dark lake 1969)                                                  none
//  29a   86.39-89.70 s3-2004 29 (lab)    29b 89.70-93.98 same shot continued                       none
//  30    93.98-95.88 s3-2004 30 (doorway, cuffs)                                                   GREY PLACEHOLDER (Nils)
//  31    95.88-101.46 s3-2004 31 (court, door opens)                                               GREY PLACEHOLDER (judges, Nils)
//  32    101.46-105.93 s3-far 32 (spit, boys with binoculars)                                      GREY PLACEHOLDER (two boys)
//  33    105.93-110.43 s3-far 33 (binocular mask; later plate p03 per route)                       GREY PLACEHOLDER (K6 + boys)
//  34    110.43-114.03 s3-far 34 (picture to 112.91, black after)                                  GREY PLACEHOLDER (boy)
// ---------------------------------------------------------------------------------------------------------------------------------------------
// Deterministic: no Math.random, no clock.
import { readFileSync, existsSync } from "node:fs";
import * as S from "../lib/crime-bodom-sets3.mjs";
import { captionSvg, align } from "../lib/captions.mjs";
import * as P25 from "../lib/bodom-p25-shots.mjs";
import * as P25T from "../lib/bodom-p25-tent.mjs";
import * as P25S from "../lib/bodom-p25-shore.mjs";
import * as P25M from "../lib/bodom-p25-site.mjs";
import * as P25G from "../lib/bodom-p25-gold.mjs";
import * as SH from "../lib/bodom-s3-shots.mjs";
import * as FAR from "../lib/bodom-s3-far.mjs";
import * as Y04 from "../lib/bodom-s3-2004.mjs";
import * as RM from "../lib/bodom-s3-rooms.mjs";
const HERO = await import("./bodom-s3-hero-shore-sheet.mjs");

export const W = 1080, H = 1920, FPS = 30, DUR = 114.03;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

// ---------------------------------------------------------------- lines: start = the spoken-span start of the spec tables (P1) / the shot start (P2, wavs back to back)
const SPEC = JSON.parse(readFileSync("storyboards/series/crime/bodom/lines.json", "utf8"));
const VO = "/mnt/project-files/videos/old-cartoon/crime-bodom/vo";
const AT = { L01: 0.15, L02: 2.62, L03: 4.00, L04: 6.15, L05: 9.60, L06: 12.20, L07: 15.95, L08: 20.25, L09: 26.20, L10: 29.10, L11: 31.55, L12: 36.35, L13: 38.75, L14: 42.60, L15: 44.55,
  L16: 48.05, L17: 51.09, L18: 53.85, L19: 57.71, L20: 62.60, L21: 65.79, L22: 69.51, L23: 75.74, L24: 79.63, L25: 83.67, L26: 86.39, L27: 89.70, L28: 93.98, L29: 95.88, L30: 101.46, L31: 105.93, L32: 110.93 };
const SPLIT = /[.,?!:…]$/;
function phraseSplit(words) {
  const out = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); const last = i === words.length - 1; if (last || cur.length >= 5 || (cur.length >= 2 && SPLIT.test(w[0]))) { out.push({ ws: cur, at: cur[0][1] }); cur = []; } });
  return out;
}
export const ORDER = SPEC.lines.map((l) => l[0]);
export const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const heard = JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")), t = AT[id], words = align(text.split(/\s+/), heard).map(([w, a, b]) => [w, t + a, t + b]);
  LINE[id] = { id, who, text, at: t, end: t + heard[heard.length - 1][2], words, phrases: phraseSplit(words) };
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export const TL_LINES = ORDER.map((id) => ({ id, who: LINE[id].who, text: LINE[id].text }));

// ---------------------------------------------------------------- timeline (board s): P1 table, P2 table - 2.52
const T = (id, at, end, line) => ({ id, at, end, ...(line ? { line } : {}) });
export const TIMELINE = [
  T("1", 0.00, 2.50, "L01"), T("2", 2.50, 3.90, "L02"), T("3", 3.90, 6.05, "L03"), T("4", 6.05, 9.45, "L04"), T("5", 9.45, 12.10, "L05"), T("6", 12.10, 15.65, "L06"),
  T("7", 15.65, 18.55, "L07"), T("8a", 18.55, 21.10, "L08"), T("8b", 21.10, 23.75, "L08"), T("8c", 23.75, 26.05, "L08"), T("9", 26.05, 28.95, "L09"), T("10", 28.95, 31.40, "L10"),
  T("11", 31.40, 34.20, "L11"), T("12", 34.20, 36.20), T("13", 36.20, 38.65, "L12"), T("14", 38.65, 40.80, "L13"), T("15", 40.80, 42.40), T("16", 42.40, 44.45, "L14"),
  T("17", 44.45, 46.05, "L15"), T("18", 46.05, 48.05), T("19", 48.05, 51.09, "L16"), T("20", 51.09, 53.85, "L17"), T("21", 53.85, 57.71, "L18"), T("22", 57.71, 62.60, "L19"),
  T("23", 62.60, 65.79, "L20"), T("24", 65.79, 69.51, "L21"), T("25a", 69.51, 73.96, "L22"), T("25b", 73.96, 75.74, "L22"), T("26", 75.74, 79.63, "L23"), T("27", 79.63, 83.67, "L24"),
  T("28", 83.67, 86.39, "L25"), T("29a", 86.39, 89.70, "L26"), T("29b", 89.70, 93.98, "L27"), T("30", 93.98, 95.88, "L28"), T("31", 95.88, 101.46, "L29"), T("32", 101.46, 105.93, "L30"),
  T("33", 105.93, 110.43, "L31"), T("34", 110.43, DUR, "L32"),
];
export const shotAt = (t) => { let s = TIMELINE[0]; for (const q of TIMELINE) if (t >= q.at - 1e-9) s = q; return s; };

// ---------------------------------------------------------------- the shot router. lt = seconds since the shot started (29b continues 29a's clock)
const PAGE = `xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"`;
const wrap = (b) => `<svg ${PAGE}><defs>${S.DEPTH_DEFS}</defs>${b}`;                       // open svg (the board closes it)
const open = (full) => full.replace(/<\/svg>\s*$/, "");                                      // a lib's full <svg>...</svg> -> open
const body = (full) => { const i = full.indexOf("</defs>", full.indexOf(S.DEPTH_DEFS)); return wrap(full.slice(i + 7).replace(/<\/svg>\s*$/, "")); };
const dark = (/* shot id in the caller's comment */) => `<svg ${PAGE}><rect width="${W}" height="${H}" fill="#0c0d12"/>`;
const len = (id) => { const q = TIMELINE.find((x) => x.id === id); return q.end - q.at; };
const LEN_OF = { 29: 7.59 };                                                                // 29a + 29b as one lib shot
const p25 = (id, lt, real) => { const row = P25.SHOTS[id]; return open(P25.shotFrame(id, Math.min(lt * row.s / real, row.s - 1e-6))); };
const p25Has = (id) => !!(P25.SHOTS && P25.SHOTS[id]);
const hero = (n, lt, specLen, real) => body(HERO.draw(n * 100 + Math.min(lt * specLen / real, specLen)));   // n: sheet item index (2 = shot 12, 4 = shot 21)
// Jonny 3 Dec 20:18 Berlin "Reuse the six sets": a shot that has a row in a plate module (Sol plates p01 / p02 / p03 / p06) is drawn from it;
// the module's own length is mapped onto the board length. Numeric ids are passed as numbers (the modules compare id === 10 etc.).
const PLATE_MODS = [P25, P25T, P25S, P25M, P25G];
function plateShot(id, lt, real) {
  const key = /^\d+$/.test(id) ? +id : id;
  for (const M of PLATE_MODS) if (M.SHOTS && M.SHOTS[key]) { const d = M.shotDur ? M.shotDur(key) : M.SHOTS[key].s; return open(M.shotFrame(key, Math.min(lt * d / real, d - 1e-6))); }
  return null;
}
function route(id, t, lt) {
  const real = len(id);
  const ps = plateShot(id, lt, real); if (ps) return ps;
  switch (id) {
    case "1": return p25(1, lt, real);
    case "2": return wrap(SH.shotFrame(17, lt, { s: real / SH.DUR[17] }));                    // stand-in (no lib draws shot 2: it lives on plate p03 later)
    case "3": return p25Has(3) ? p25(3, lt, real) : dark();                                   // shot 3: p25 row missing -> dark frame
    case "4": case "5": case "9": case "10": case "13": case "14": case "15": case "16": case "17": case "19": case "20": case "22": case "26": case "23": case "24": case "27":
      return wrap(SH.shotFrame(+id, lt, { s: real / SH.DUR[+id] }));
    case "6": return wrap(Y04.shotFrame(6, lt, { s: real / Y04.CAMS[6].dur }).svg);
    case "7": case "8a": case "8b": case "8c": case "25a": case "25b": case "32": case "33": case "34":
      if (id === "34" && lt >= FAR.LEN["34"]) return dark();                                  // picture cut on "away", black to the end
      return open(FAR.farFrame(id, lt));
    case "11": return p25(11, lt, real);
    case "12": return open(FAR.shot12(Math.min(lt * FAR.LEN12 / real, FAR.LEN12)));              // Fable check 2: the plates' look, unrotated far camera (bodom-s3-far shot12)
    case "18": return p25(18, lt, real);
    case "21": return p25Has(21) ? p25(21, lt, real) : hero(4, lt, 3.2, real);
    case "28": return wrap(RM.shot(28, lt, { s: real / RM.DUR[28] }));
    case "29a": case "29b": { const l = id === "29a" ? lt : lt + len("29a"); return wrap(Y04.shotFrame(29, l, { s: LEN_OF[29] / Y04.CAMS[29].dur }).svg); }
    case "30": case "31": return wrap(Y04.shotFrame(+id, lt, { s: real / Y04.CAMS[+id].dur }).svg);
  }
  return dark();
}
function bodyAt(time) {
  const t = Math.min(Math.max(time, 0), DUR - 1e-6), s = shotAt(t);
  S.resetIds();
  return { pic: route(s.id, t, t - s.at), shot: s.id };
}

// ---------------------------------------------------------------- captions: upper third, one fixed band; none before 14 s posted
const NOCAP_BEFORE = 14 * 1.05;
const KEY = /^(never|nils|tent|killer|shoes|dead|alive|blood|keys?|jaw|arrested|free|walked|away|bodom|trial|friends)$/i;
const CAPY = 430;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 900, wrapAt: 17, reveal: true, y: CAPY };
const cutAfter = (e) => { const c = TIMELINE.find((q) => q.at > e - 1e-6); return c ? c.at : 1e9; };   // a held caption never crosses the next cut
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9, LINE[ORDER[i]].end + 0.3, cutAfter(LINE[ORDER[i]].end));
const lineAtTime = (t) => { let k = null; if (t < NOCAP_BEFORE) return null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.001 && t < holdEnd(i)) k = ln; }); return k; };
const capBox = (ph) => {
  const ws = ph.ws.map((q) => q[0]), len_ = (a) => a.join(" ").length; let k = ws.length;
  if (len_(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len_(ws.slice(0, i)) - len_(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len_)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: CAPY - h / 2, y1: CAPY + h / 2 };
};
export const SUBS = { on: true };
export function parts(time) {
  const b = bodyAt(time), ln = lineAtTime(time); let cap = "", box = null;
  if (ln) { const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - ln.at - 0.04) pi = i;
    if (pi >= 0) { const ph = ln.phrases[pi]; cap = captionSvg(ln.phrases.map((p) => ({ ws: p.ws.map(([w, a, c]) => [w, a - ln.at, c - ln.at]), at: p.at - ln.at })), u, OPT); box = { ...capBox(ph), line: ln.id }; } }
  return { pic: b.pic, cap, shot: b.shot, box };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
// framecheck: faces are not reported (placeholders / plates keep faces out of the caption band by the specs)
export function probe(time) { const p = parts(time); return { shot: p.shot, faces: [], props: [], caption: SUBS.on && p.box ? { x0: p.box.x0, y0: p.box.y0, x1: p.box.x1, y1: p.box.y1 } : null, captionLine: p.box?.line ?? null }; }
