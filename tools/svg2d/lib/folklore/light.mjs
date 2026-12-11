// Folklore light (base v2, T2, 11 Dec 2026): light in a frame is three layers and never a flat shape over a face.
//   import { floorPool, bodyLight, air, faceBoxes } from "./folklore/light.mjs";
//   order in a frame:  set ... floorPool(...) ... people (drawStock each, then its bodyLight) ... air(..., { faces: faceBoxes() }) ... grade, vignette
// Everything is screen px on the 1080 x 1920 frame. Every falloff is smooth, so there is no ring edge anywhere: the floorPool / air falloff is a Gaussian eased to 0 at the edge
// (opacity a * (exp(-3 u^2) - exp(-3)) / (1 - exp(-3)), u = 0 centre .. 1 edge, 17 stops; steepest slope 1.5 a per u, 0.3 a at the edge). Ids come from the stock uid() counter: call the stock resetIds() once per frame as always.
//
// floorPool({ x, y, rx, ry, col, a = 0.55, k = 1 })  -> svg (screen blend), BEFORE people.
//   x, y centre on the floor; rx half width; ry half height (a pool whose ry is under 560 * a px is stretched to ry = 560 * a, rx in step,
//   because no falloff over fewer px than that is free of a visible ring step: rx 330 ry 115 a .55 draws as 2.7 x, rx 160 ry 56 as 5.5 x) (default 0.35 * rx: a floor seen at eye height); col hex; a peak opacity;
//   k intensity multiplier (default 1; pass a flicker, 0 draws nothing). A person standing in it gets the pool under their feet only.
// bodyLight(person, pose, at, { from, col, a = 0.35, mode = "screen", heads = 6.5 }, o = {})  -> svg, put it AFTER that person's drawStock.
//   person / pose / at / o are exactly the drawStock (drawLayered) arguments, drawn again inside a mask of their own silhouette, so the wash
//   cannot leave the outline (no halo). person may also be a function () => svg for a non-stock figure (then pass at = { x, y, k }).
//   from [x, y] screen px of the source; the wash is strongest on the source side and 0 on the far side (smoothstep along the line
//   source -> body centre). mode "screen" for a warm light, "multiply" for a cold one (col then a mid blue-grey, e.g. "#5F6FB0").
//   heads = body height in head heights, only to aim the gradient (default 6.5; 5 child, 7.8 tall).
//   The second draw's head / arm / hand / leg / foot log entries are cut off again (gates see one person).
// air({ x, y, r, col, a = 0.35, faces = [] })  -> svg (screen blend), AFTER people: a lamp halo / window glow in the air.
//   r radius px. faces = [{ x, y, rx, ry, rot? }] screen px (faceBoxes() gives them); each is grown 15 % and cut out of the glow with a
//   feathered mask (blur sd = 8 % of the face height), so the glow never veils a face.
// faceBoxes()  -> [{ owner, x, y, rx, ry, rot }]  the face (head) ellipses of the frame, from the stock heads' __HEADLOG (rot in degrees;
//   back views and hidden heads left out; the last entry per owner wins). Call it after the people are drawn.
import { uid, n } from "./stock/draw.mjs";
import { drawLayered } from "./stock/layers.mjs";

const SOFT = 560;   // px of ry per unit of a that a pool needs for a ring-free (<= 1.5 % luminance step per 2 px) falloff; smaller pools are stretched to it
const STOPS = 17, E3 = Math.exp(-3), GROW = 1.15, FEATHER = 0.08;
const smooth = (t) => t * t * (3 - 2 * t);
// opacity falloff stops for a radial gradient (offset 0 centre .. 1 edge)
const radialStops = (col, a) => Array.from({ length: STOPS }, (_, i) => {
  const u = i / (STOPS - 1);
  return `<stop offset="${n(u * 100) / 100}" stop-color="${col}" stop-opacity="${(a * (Math.exp(-3 * u * u) - E3) / (1 - E3)).toFixed(4)}"/>`;
}).join("");

export function floorPool({ x, y, rx, ry = 0.35 * rx, col, a = 0.55, k = 1 } = {}) {
  if (!(a * k > 0)) return "";
  const id = uid("fp"), g = Math.max(1, (SOFT * Math.min(1, a)) / ry);   // reach: a small bright pool keeps its centre but its tail runs out further
  rx *= g; ry *= g;
  return `<defs><radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5">${radialStops(col, Math.min(1, a * k))}</radialGradient></defs>`
    + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
}

const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
export function bodyLight(person, pose, at, { from, col, a = 0.35, mode = "screen", heads = 6.5 } = {}, o = {}) {
  if (!(a > 0)) return "";
  const k = at.k ?? 100, keep = LOGS.map((l) => (Array.isArray(globalThis[l]) ? globalThis[l].length : -1));
  const body = typeof person === "function" ? person() : drawLayered(person, pose, at, o);
  LOGS.forEach((l, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[l])) globalThis[l].length = keep[i]; });
  // the body box (px): 1.5 k either side, 10 k up (tall 7.8 heads + hair), 1 k down
  const X0 = at.x - 4 * k, Y0 = at.y - 10 * k, WW = 8 * k, HH = 11 * k, hh = heads * k;
  const cx = at.x, cy = at.y - hh / 2;
  let dx = cx - from[0], dy = cy - from[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  const R = Math.abs(dx) * 1.5 * k + Math.abs(dy) * hh / 2;
  const x1 = cx - dx * R, y1 = cy - dy * R, x2 = cx + dx * R, y2 = cy + dy * R;
  const gid = uid("bg"), mid = uid("bm"), fid = uid("bf");
  const stops = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return `<stop offset="${n(t * 100) / 100}" stop-color="${col}" stop-opacity="${(a * (1 - smooth(t))).toFixed(4)}"/>`; }).join("");
  return `<defs><filter id="${fid}" color-interpolation-filters="sRGB" x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(HH)}" filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`
    + `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(HH)}"><g filter="url(#${fid})">${body}</g></mask>`
    + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stops}</linearGradient></defs>`
    + `<g style="mix-blend-mode:${mode}" mask="url(#${mid})"><rect x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(HH)}" fill="url(#${gid})"/></g>`;
}

export function air({ x, y, r, col, a = 0.35, faces = [] } = {}) {
  if (!(a > 0)) return "";
  const gid = uid("ag"), mid = uid("am"), fid = uid("af"), X0 = x - r, Y0 = y - r, S = 2 * r;
  let mask = "", def = `<radialGradient id="${gid}" cx="0.5" cy="0.5" r="0.5">${radialStops(col, a)}</radialGradient>`;
  const hit = faces.filter((f) => Math.hypot(f.x - x, f.y - y) < r + Math.max(f.rx, f.ry) * GROW * 1.5);
  if (hit.length) {
    const sd = FEATHER * Math.max(...hit.map((f) => 2 * f.ry));
    const els = hit.map((f) => `<ellipse cx="${n(f.x)}" cy="${n(f.y)}" rx="${n(f.rx * GROW)}" ry="${n(f.ry * GROW)}"${f.rot ? ` transform="rotate(${n(f.rot)} ${n(f.x)} ${n(f.y)})"` : ""} fill="#000"/>`).join("");
    def += `<filter id="${fid}" filterUnits="userSpaceOnUse" x="${n(X0)}" y="${n(Y0)}" width="${n(S)}" height="${n(S)}"><feGaussianBlur stdDeviation="${n(sd)}"/></filter>`
      + `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(X0)}" y="${n(Y0)}" width="${n(S)}" height="${n(S)}"><rect x="${n(X0)}" y="${n(Y0)}" width="${n(S)}" height="${n(S)}" fill="#fff"/><g filter="url(#${fid})">${els}</g></mask>`;
    mask = ` mask="url(#${mid})"`;
  }
  return `<defs>${def}</defs><g style="mix-blend-mode:screen"${mask}><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${gid})"/></g>`;
}

export function faceBoxes() {
  const by = new Map();
  for (const h of Array.isArray(globalThis.__HEADLOG) ? globalThis.__HEADLOG : []) {
    if (h.hidden || h.view === "back") continue;
    const k = h.k ?? 1, hh = (h.headH ?? 1) * k, hw = (h.headW ?? 0.8 * (h.headH ?? 1)) * k, jaw = [(h.jaw ?? [h.head[0], h.head[1] + 0.5 * (h.headH ?? 1)])[0] * k, (h.jaw ?? [h.head[0], h.head[1] + 0.5 * (h.headH ?? 1)])[1] * k];
    const rot = ((h.rot ?? 0) * Math.PI) / 180;
    by.set(String(h.owner), { owner: String(h.owner), x: jaw[0] + Math.sin(rot) * 0.5 * hh, y: jaw[1] - Math.cos(rot) * 0.5 * hh, rx: hw / 2, ry: hh / 2, rot: h.rot ?? 0 });
  }
  return [...by.values()];
}
