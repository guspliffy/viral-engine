// Crime heads: the Talker's and the Teller's heads TRACED from Jonny's model sheets (folklore tracing method:
// trace/trace_crime.py = folklore trace_vt.py with the crime paper colour; drawn by folklore/cast/traced.mjs, unchanged).
// Every part is the sheet's own drawing (fill, shading, ink line) in head units H (crown to chin = 1, y UP, x = the neck's
// centre line, ORIGIN = THE CHIN). Hair, face (eyes, brows, mouth, nose), ears, neck, collar and the tie (Talker) or the
// gold earring (Teller) are separate parts, so a rig can pose them; the suit / vest at the bottom is a bust edge, off by default.
//
//   import { drawHead, headMeta } from "./heads.mjs";
//   drawHead(who, { x, y, k, view, mirror, expr, blink, mouth, bust, id }) -> svg string (a <g>)
//     who     "talker" | "teller"
//     x, y    screen position of the CHIN (origin), px                                    default 0, 0
//     k       head height in px (crown to chin)                                           default 100
//     view    "front" | "threeQuarter" | "profile" | "back"                               default "threeQuarter"
//             the sheet's heads look screen-RIGHT (three-quarter, profile); mirror:true looks screen-left
//     mirror  false | true: flips x around the chin origin                                default false
//     expr    "neutral" | "amused" | "concerned" | "speaking"                             default "neutral"
//             the sheet draws the four expressions at three-quarter only: there they are the traced close-ups. The other views
//             have the neutral drawing (amused / concerned / speaking change nothing but the mouth there: speaking opens it).
//     blink   0..1  >= 0.5 = lids closed (skin over each eye, one curved lid line)         default 0
//     mouth   0..1  open mouth drawn over the closed one (talk). With expr "speaking" and no mouth value the sheet's own
//             open mouth shows; a number replaces it by the animated mouth.               default undefined
//     bust    true draws the jacket / vest shoulders under the collar too                  default false
//     id      unique svg id prefix when two heads are in one drawing                       default "hd-<who>"
//   headMeta(who, { view, expr, mirror }) -> { H: 1, join, collar, collarTop, tie | earring, crown, mouth, eyes } in H units
//     relative to the chin, y UP, x already mirrored: for the sheet rig that puts the head on its head bone:
//     join       neck centre line a little under the chin: where the neck bone meets the head (pivot of a nod / turn)
//     collar     centre of the collar part;   collarTop = where the collar meets the neck
//     tie        Talker: centre of the tie knot area;   earring  Teller: centre of the gold earring (profile / three-quarter / front)
//     crown      [0, crown height]  (1 for every view);   eyes / mouth: [x, y, w, h] of the traced marks (blink / talk centres), or null
//   screen position of a head point p = [px, py] in H units: [x + (mirror ? -1 : 1) * px * k, y - py * k]
import { loadTraced, drawTraced, pathD } from "../../folklore/cast/traced.mjs";

const DIR = { talker: new URL("./trace/talker/", import.meta.url), teller: new URL("./trace/teller/", import.meta.url) };
const EXPRS = ["neutral", "amused", "concerned", "speaking"];

// which traced file draws (who, view, expr)
function pick(view, expr, mouth) {
  if (view === "front" || view === "profile" || view === "back") return view;
  if (view !== "threeQuarter" && view !== "tq") throw new Error(`drawHead: view ${view}`);
  if (!EXPRS.includes(expr)) throw new Error(`drawHead: expr ${expr}`);
  if (expr === "speaking" && mouth !== undefined) return "neutral";   // an animated mouth replaces the sheet's open one
  return view === "tq" ? "tq" : expr;
}

const pts = (cmds) => { const o = []; for (const c of cmds) for (let i = 1; i < c.length; i += 2) o.push([c[i], c[i + 1]]); return o; };
const bbox = (T, part, f = () => true) => {
  const P = T.parts[part]; if (!P) return null;
  const a = P.paths.flatMap((p) => pts(p.d)).filter(f); if (!a.length) return null;
  const xs = a.map((p) => p[0]), ys = a.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const r3 = (v) => Math.round(v * 1000) / 1000;

// own blink (folklore faceFx clips its blink to the face paths, and the sheet's white eye is a hole in them, so it stays open):
// a skin-coloured patch over each eye + one curved lid line, drawn over the face (eye boxes are inside the face outline)
function blinkSvg(T, x, y, k, flip) {
  const lum = (c) => 0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16);
  let skin = "#e9b587", best = 0;
  for (const p of T.parts.face?.paths ?? []) { const a = pts(p.d); if (lum(p.fill) < 150 || a.length < 4) continue;
    const ar = (Math.max(...a.map((q) => q[0])) - Math.min(...a.map((q) => q[0]))) * (Math.max(...a.map((q) => q[1])) - Math.min(...a.map((q) => q[1]))); if (ar > best) { best = ar; skin = p.fill; } }
  const P = (px, py) => `${Math.round((x + flip * px * k) * 10) / 10},${Math.round((y - py * k) * 10) / 10}`, lw = Math.max(1.6, 0.03 * k);
  return (T.eyes ?? []).map(([ex, ey, w, h]) => `<ellipse cx="${P(ex, ey).split(",")[0]}" cy="${P(ex, ey).split(",")[1]}" rx="${Math.round(w * 0.55 * k * 10) / 10}" ry="${Math.round(h * 0.55 * k * 10) / 10}" fill="${skin}"/>`
    + `<path d="M${P(ex - w * 0.4, ey + h * 0.05)}Q${P(ex, ey - h * 0.3)} ${P(ex + w * 0.4, ey + h * 0.05)}" fill="none" stroke="#1e1512" stroke-width="${lw}" stroke-linecap="round"/>`).join("");
}

export function headMeta(who, { view = "threeQuarter", expr = "neutral", mirror = false, mouth } = {}) {
  const T = loadTraced(DIR[who], pick(view, expr, mouth)), s = mirror ? -1 : 1;
  const nk = bbox(T, "neck", (p) => p[1] < -0.04 && p[1] > -0.3), cl = bbox(T, "collar"), tie = bbox(T, "tie"), er = bbox(T, "earring");
  const cx = nk ? (nk.x0 + nk.x1) / 2 : 0, c = (b) => (b ? [r3(s * (b.x0 + b.x1) / 2), r3((b.y0 + b.y1) / 2)] : null);
  const neckTop = bbox(T, "neck", (p) => p[1] > -0.5 && p[1] < 0.02);
  return {
    H: 1, crown: [0, T.crownH], join: [r3(s * cx), -0.12],
    collar: c(cl), collarTop: cl ? [r3(s * (cl.x0 + cl.x1) / 2), r3(Math.min(cl.y1, neckTop ? neckTop.y1 : cl.y1))] : null,
    ...(tie ? { tie: c(tie) } : {}), ...(er ? { earring: c(er) } : {}),
    eyes: (T.eyes ?? []).map((e) => [r3(s * e[0]), e[1], e[2], e[3]]), mouth: T.mouth ? [r3(s * T.mouth[0]), ...T.mouth.slice(1)] : null,
  };
}

export function drawHead(who, { x = 0, y = 0, k = 100, view = "threeQuarter", mirror = false, expr = "neutral", blink = 0, mouth, bust = false, id } = {}) {
  if (!DIR[who]) throw new Error(`drawHead: who ${who}`);
  const T = loadTraced(DIR[who], pick(view, expr, mouth));
  const only = T.order.filter((p) => bust || p !== "suit");
  let m = mouth; if (m === undefined && expr === "speaking" && view !== "threeQuarter" && view !== "tq") m = 0.6;
  const face = { blink: 0, mouth: expr === "speaking" && view === "threeQuarter" && mouth === undefined ? 0 : (m ?? 0) };
  const g = drawTraced(T, { x, y, H: k, id: id ?? `hd-${who}`, only, flip: mirror ? -1 : 1, face });
  return blink >= 0.5 ? `<g>${g}${blinkSvg(T, x, y, k, mirror ? -1 : 1)}</g>` : g;
}
export { pathD };
