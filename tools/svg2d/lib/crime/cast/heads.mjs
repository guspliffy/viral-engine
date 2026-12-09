// Crime heads: the Talker's and the Teller's heads TRACED from Jonny's model sheets (folklore tracing method:
// trace/trace_crime.py = folklore trace_vt.py with the crime paper colour; trace/clean-traces.mjs then drops the scan speckles and the
// broken inner hair dashes). Every part is the sheet's own drawing (fill, shading, ink line) in head units H (crown to chin = 1, y UP,
// x = the neck's centre line, ORIGIN = THE CHIN). Hair, face (eyes, brows, mouth, nose), ears, neck, collar and the tie (Talker) or the
// gold earring (Teller) are separate parts, so a rig can pose them; the suit / vest at the bottom is a bust edge, off by default.
//
//   import { drawHead, headMeta, headOnBody, headSkin } from "./heads.mjs";
//   drawHead(who, { x, y, k, view, mirror, expr, blink, mouth, bust, id }) -> svg string (a <g>)
//     who     "talker" | "teller"
//     x, y    screen position of the CHIN (origin), px                                    default 0, 0
//     k       head height in px (crown to chin)                                           default 100
//     view    "front" | "threeQuarter" | "tq" | "profile" | "back"                        default "threeQuarter"
//             the sheet's heads look screen-RIGHT (three-quarter, profile); mirror:true looks screen-left.
//             "tq" = the turnaround's 3/4 head, "threeQuarter" = the expression close-up (expr picks which)
//     mirror  false | true: flips x around the chin origin                                default false
//     expr    "neutral" | "amused" | "concerned" | "speaking"                             default "neutral"
//             the sheet draws the four expressions at three-quarter only: there they are the traced close-ups. The other views
//             have the neutral drawing (amused / concerned / speaking change nothing but the mouth there: speaking opens it).
//     blink   0..1  >= 0.5 = lids closed: skin over each eye, one lid line (eye width, slight downward arc, the lid's ink)  default 0
//     mouth   0..1  the open mouth: the sheet's own speaking opening (small rounded triangle, dark warm red-brown inside, a lip line
//             of the mouth line's weight, no tongue); 0 = the closed line, 1 = the sheet's speaking size, never bigger. Front the same
//             shape, profile half as wide. With expr "speaking" (3/4) and no mouth value the sheet's own open mouth shows.   default undefined
//     bust    true draws the jacket / vest shoulders under the collar too                  default false
//     id      unique svg id prefix when two heads are in one drawing                       default "hd-<who>"
//   headMeta(who, { view, expr, mirror }) -> { H: 1, join, collar, collarTop, tie | earring, crown, mouth, eyes } in H units
//     relative to the chin, y UP, x already mirrored: for the sheet rig that puts the head on its head bone:
//     join       neck centre line a little under the chin: where the neck bone meets the head (pivot of a nod / turn)
//     collar     centre of the collar part;   collarTop = where the collar meets the neck
//     tie        Talker: centre of the tie knot area;   earring  Teller: centre of the gold earring (profile / three-quarter / front)
//     crown      [0, crown height]  (1 for every view);   eyes / mouth: [x, y, w, h] of the traced marks (blink / talk centres), or null
//   screen position of a head point p = [px, py] in H units: [x + (mirror ? -1 : 1) * px * k, y - py * k]
//   headSkin(who) -> the skin colour of the traced face (the body's neck and hands take it)
//   headOnBody(who, { view, expr, mirror, blink, mouth, M, ink, lineW, id, sil, k }) -> { neck, head }: two svg layers for a rig.
//     M = [a, b, c, d, e, f] the svg matrix that takes a trace point (H units, y up, UNMIRRORED) to the screen: the rig builds it from where
//     the head sits on the head bone (actors.mjs). ink = the body's line colour (every dark line of the trace takes it), lineW = the
//     body's contour width in px (the trace's ink lines are thickened to it); k = px per H (stroke sizes). neck = the neck part (z under
//     the body's collar), head = hair, ears, face, earring (z over the hands); nothing of the trace's collar, tie or jacket is drawn.
import { loadTraced } from "../../folklore/cast/traced.mjs";
import { readFileSync } from "node:fs";

const DIR = { talker: new URL("./trace/talker/", import.meta.url), teller: new URL("./trace/teller/", import.meta.url) };
const EXPRS = ["neutral", "amused", "concerned", "speaking"];
const LINEW = (() => { try { return JSON.parse(readFileSync(new URL("./trace/linewidth.json", import.meta.url), "utf8")); } catch { return {}; } })();   // measured ink line thickness (H) per who/view file
// the sheet's open mouth (the speaking close-up's opening: bbox in H, interior colour sampled from the crop) and the lip line weight
const MOUTH = { talker: { w: 0.096, h: 0.071, fill: "#4a2619" }, teller: { w: 0.078, h: 0.07, fill: "#52302a" } };
const SEAM_PARTS = new Set(["suit", "collar", "tie", "neck"]);   // regions of these parts abut without overlap in the trace: a hairline stroke of their own colour closes the paper-coloured seams between them
const NECK_TUCK = 0.2;
const INK_LUM = 60, HAIR_INK_LUM = 35, LIP_H = 0.007;

// which traced file draws (who, view, expr)
function pick(view, expr, mouth) {
  if (view === "front" || view === "profile" || view === "back") return view;
  if (view !== "threeQuarter" && view !== "tq") throw new Error(`drawHead: view ${view}`);
  if (!EXPRS.includes(expr)) throw new Error(`drawHead: expr ${expr}`);
  if (expr === "speaking" && mouth !== undefined) return "neutral";   // an animated mouth replaces the sheet's open one
  return view === "tq" ? "tq" : expr;
}

const lum = (c) => 0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16);
const pts = (cmds) => { const o = []; for (const c of cmds) for (let i = 1; i < c.length; i += 2) o.push([c[i], c[i + 1]]); return o; };
const bb = (a) => { const xs = a.map((p) => p[0]), ys = a.map((p) => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const bbox = (T, part, f = () => true) => {
  const P = T.parts[part]; if (!P) return null;
  const a = P.paths.flatMap((p) => pts(p.d)).filter(f); if (!a.length) return null;
  return bb(a);
};
const r3 = (v) => Math.round(v * 1000) / 1000, f1 = (v) => Math.round(v * 10) / 10, f2 = (v) => Math.round(v * 100) / 100;
const dStr = (cmds) => cmds.map((c) => (c[0] === "Z" ? "Z" : c[0] + c.slice(1).map(r3).join(" "))).join("");   // trace units (H), 3 decimals = the file's own precision

// ---- per (who, file): the unpacked trace plus its path strings, skin colour and the face's mouth / eye paths
const PREP = {};
function prep(who, file) {
  const key = who + "/" + file; if (PREP[key]) return PREP[key];
  const T = loadTraced(DIR[who], file), P = { T, key, file, who };
  // skin = the face part's largest light fill
  let best = 0, skin = "#e9b587";
  for (const p of T.parts.face?.paths ?? []) { const a = pts(p.d); if (lum(p.fill) < 150 || a.length < 4) continue; const b = bb(a), ar = (b.x1 - b.x0) * (b.y1 - b.y0); if (ar > best) { best = ar; skin = p.fill; } }
  P.skin = skin;
  // eye zones (a dark path centred in an eye box keeps its own darkness: pupils, lashes) and mouth paths (contained in the mouth box)
  const eyes = T.eyes ?? [], mo = T.mouth;
  const inEye = (b) => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; return eyes.some(([ex, ey, w, h]) => Math.abs(cx - ex) < w * 0.65 && Math.abs(cy - ey) < h * 0.75 && b.x1 - b.x0 < w * 1.4 && b.y1 - b.y0 < h * 2.2); };   // pupils and lashes only, not the long nose line through the eye box
  const mb = mo ? { x0: mo[0] - mo[2] * 0.62 - 0.008, x1: mo[0] + mo[2] * 0.62 + 0.008, y0: mo[1] - mo[3] * 0.8 - 0.012, y1: mo[1] + mo[3] * 0.8 + 0.012 } : null;
  P.parts = {};
  for (const [name, part] of Object.entries(T.parts)) {
    P.parts[name] = part.paths.map((p) => {
      const b = bb(pts(p.d)), dark = lum(p.fill) < INK_LUM;
      const mouthPath = name === "face" && mb && b.x0 >= mb.x0 && b.x1 <= mb.x1 && b.y0 >= mb.y0 && b.y1 <= mb.y1 && (b.x1 - b.x0) * (b.y1 - b.y0) < 0.02;
      return { d: dStr(p.d), fill: p.fill, seam: SEAM_PARTS.has(name) && !dark, ink: dark && !(name === "face" && inEye(b)) && !(name === "hair" && lum(p.fill) >= HAIR_INK_LUM), mouth: mouthPath };   // hair keeps its shade tones (only its black lines take the ink)
    });
  }
  P.meta = metaOf(T);
  return (PREP[key] = P);
}

// geometry of a trace in its own (UNMIRRORED) H units
function metaOf(T) {
  const nk = bbox(T, "neck", (p) => p[1] < -0.04 && p[1] > -0.3), cl = bbox(T, "collar"), tie = bbox(T, "tie"), er = bbox(T, "earring");
  const cx = nk ? (nk.x0 + nk.x1) / 2 : 0, c = (b) => (b ? [r3((b.x0 + b.x1) / 2), r3((b.y0 + b.y1) / 2)] : null);
  const neckTop = bbox(T, "neck", (p) => p[1] > -0.5 && p[1] < 0.02);
  return { Hpx: T.Hpx, join: [r3(cx), -0.12], collar: c(cl), collarTop: cl ? [r3((cl.x0 + cl.x1) / 2), r3(Math.min(cl.y1, neckTop ? neckTop.y1 : cl.y1))] : null, tie: c(tie), earring: c(er), crownH: T.crownH,
    eyes: (T.eyes ?? []).map((e) => e.slice()), mouth: T.mouth ? T.mouth.slice() : null };
}

export function headMeta(who, { view = "threeQuarter", expr = "neutral", mirror = false, mouth } = {}) {
  const m = prep(who, pick(view, expr, mouth)).meta, s = mirror ? -1 : 1;
  return {
    H: 1, crown: [0, m.crownH], join: [r3(s * m.join[0]), m.join[1]],
    collar: m.collar && [r3(s * m.collar[0]), m.collar[1]], collarTop: m.collarTop && [r3(s * m.collarTop[0]), m.collarTop[1]],
    ...(m.tie ? { tie: [r3(s * m.tie[0]), m.tie[1]] } : {}), ...(m.earring ? { earring: [r3(s * m.earring[0]), m.earring[1]] } : {}),
    eyes: m.eyes.map((e) => [r3(s * e[0]), e[1], e[2], e[3]]), mouth: m.mouth ? [r3(s * m.mouth[0]), ...m.mouth.slice(1)] : null,
  };
}
export const headSkin = (who) => prep(who, "front").skin;
export const traceFile = (view, expr, mouth) => pick(view, expr, mouth);
export const traceMeta = (who, view, expr, mouth) => prep(who, pick(view, expr, mouth)).meta;   // UNMIRRORED trace geometry (headOnBody placement)

// ---- the open mouth: the sheet's speaking opening (rounded triangle: left tip, upper right, lower right), hanging from the lip line.
// Foreshortened for the profile (half width). Everything in H units of the (unmirrored) trace; the group's matrix mirrors it.
const TRI = [[0, 0.62], [0.97, 0.12], [0.78, 0.98]], ROUND = 0.34;
function mouthSvg(P, m, ink, lipW, profile) {
  const mo = P.T.mouth; if (!mo) return "";
  const S = MOUTH[P.who], sx = (0.6 + 0.4 * m) * (profile ? 0.5 : 1), sy = m, w = S.w * sx, h = S.h * sy, top = mo[1] + 0.004, X = (u) => mo[0] + (u - 0.5) * w, Y = (v) => top - v * h;
  const V = TRI.map(([u, v]) => [X(u), Y(v)]), n = V.length, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q = (p) => `${r3(p[0])} ${r3(p[1])}`;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = V[(i + n - 1) % n], cur = V[i], next = V[(i + 1) % n], a = mix(cur, prev, ROUND), b = mix(cur, next, ROUND);
    d += (i === 0 ? `M${q(a)}` : `L${q(a)}`) + `Q${q(cur)} ${q(b)}`;
  }
  return `<path d="${d}Z" fill="${S.fill}" stroke="${ink}" stroke-width="${r3(lipW)}" stroke-linejoin="round"/>`;
}
// the closed eye: one lid line the eye's width, a slight downward arc, over a skin patch that hides the open eye
function blinkSvg(P, ink, lidW) {
  return (P.T.eyes ?? []).map(([ex, ey, w, h]) => {
    const y0 = ey - h * 0.02, x0 = ex - w * 0.5, x1 = ex + w * 0.5, sag = h * 0.34;
    return `<ellipse cx="${r3(ex)}" cy="${r3(ey)}" rx="${r3(w * 0.62)}" ry="${r3(h * 0.7)}" fill="${P.skin}"/>`
      + `<path d="M${r3(x0)} ${r3(y0)}Q${r3(ex)} ${r3(y0 - sag)} ${r3(x1)} ${r3(y0)}" fill="none" stroke="${ink}" stroke-width="${r3(lidW)}" stroke-linecap="round"/>`;
  }).join("");
}

// ---- the head as svg in trace units, to sit in a matrix group. layers: neck (part "neck", clipped at the collar top) and head (the rest)
const openOf = (view, expr, mouth) => { const m = mouth === undefined && expr === "speaking" && (view === "front" || view === "profile") ? 0.6 : mouth; return m !== undefined && m > 0.05 ? Math.min(1, m) : 0; };   // front / profile have no speaking close-up: speaking = a mouth
export function headOnBody(who, { view = "threeQuarter", expr = "neutral", mirror = false, blink = 0, mouth, M, ink, lineW, id = `hd-${who}`, sil = false, all = false, clipY } = {}) {
  const file = pick(view, expr, mouth), P = prep(who, file), T = P.T, open = openOf(view, expr, mouth);
  const px = Math.max(1e-6, Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])));   // px per H
  const tw = LINEW[who]?.[file] ?? 0.02, inkW = ink ? Math.max(0, Math.min(0.014, (lineW ?? 0) / px - tw)) : 0;
  const cy = clipY ?? (P.meta.collarTop ? Math.min(P.meta.collarTop[1], -0.03) - NECK_TUCK : -0.4);   // the neck ends a tuck below the collar top, under the body's collar (the collar then covers its end)
  const mat = `matrix(${M.map((v) => r3(v)).join(" ")})`;
  const draw = (name) => (P.parts[name] ?? []).map((p) => {
    if (open && p.mouth) return `<path d="${p.d}" fill="${P.skin}" stroke="${P.skin}" stroke-width="0.004" stroke-linejoin="round"/>`;   // the closed mouth's regions are holes in the tiling: skin colour fills them
    const st = !sil && ink && p.ink && inkW > 0.0005 ? ` stroke="${ink}" stroke-width="${r3(inkW)}" stroke-linejoin="round"` : "";
    const sm = !sil && p.seam ? ` stroke="${p.fill}" stroke-width="0.006" stroke-linejoin="round"` : "";
    return `<path d="${p.d}" fill="${sil ? "#000" : p.ink && ink ? ink : p.fill}"${st || sm}/>`;
  }).join("");
  const clip = `<clipPath id="${id}-cl"><path d="M-4 ${cy}H4V4H-4Z"/></clipPath>`;
  let head = "";
  for (const name of T.order.filter((n) => all || (n !== "suit" && n !== "collar" && n !== "tie" && n !== "neck"))) {
    head += `<g data-part="${name}">${draw(name)}</g>`;
    if (name === "face" && !sil) {
      if (open && T.mouth) head += mouthSvg(P, open, ink ?? "#1e1512", LIP_H, view === "profile");
      if (blink >= 0.5) head += blinkSvg(P, ink ?? "#1e1512", Math.max(0.014, lineW ? (lineW * 0.9) / px : 0.02));
    }
  }
  return { neck: sil ? "" : `<defs>${clip}</defs><g transform="${mat}"><g clip-path="url(#${id}-cl)">${draw("neck")}</g></g>`, head: `<g transform="${mat}">${head}</g>` };
}

// standalone head: x, y = the chin, k = head height px, y up in the trace
export function drawHead(who, { x = 0, y = 0, k = 100, view = "threeQuarter", mirror = false, expr = "neutral", blink = 0, mouth, bust = false, id } = {}) {
  if (!DIR[who]) throw new Error(`drawHead: who ${who}`);
  const s = mirror ? -1 : 1, file = pick(view, expr, mouth), P = prep(who, file), T = P.T, open = openOf(view, expr, mouth);
  let o = "";
  for (const name of T.order.filter((n) => bust || n !== "suit")) {
    o += `<g data-part="${name}">${(P.parts[name] ?? []).map((p) => (open && p.mouth ? `<path d="${p.d}" fill="${P.skin}" stroke="${P.skin}" stroke-width="0.004" stroke-linejoin="round"/>` : `<path d="${p.d}" fill="${p.fill}"${p.seam ? ` stroke="${p.fill}" stroke-width="0.006" stroke-linejoin="round"` : ""}/>`)).join("")}</g>`;
    if (name === "face") {
      if (open && T.mouth) o += mouthSvg(P, open, "#1e1512", LIP_H, view === "profile");
      if (blink >= 0.5) o += blinkSvg(P, "#1e1512", 0.02);
    }
  }
  return `<g id="${id ?? `hd-${who}`}" transform="matrix(${f2(s * k)} 0 0 ${f2(-k)} ${f2(x)} ${f2(y)})">${o}</g>`;
}
