// Draw a character traced from its model sheet (trace/<name>.json from trace/trace_vt.py): every part is the sheet's own
// drawing (fill, shading, details and its ink line), vectorised, in head units (y up). A part can be moved by a point
// function (rigid bone or skinning), so the traced drawing poses without being redrawn.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const f = (v) => Math.round(v * 10) / 10;
// packed path "M-123 4567C..." (milli-H integers) -> [["M",x,y],["C",x,y,...],["Z"]]
export function unpack(d) {
  const out = [];
  for (const m of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const n = m[2].trim() ? m[2].trim().split(/\s+/).map((v) => Number(v) / 1000) : [];
    out.push([m[1], ...n]);
  }
  return out;
}
const CACHE = {};
// load trace/<who>/<view>.json.gz once, with every path unpacked
export function loadTraced(dirUrl, v) {
  const k = dirUrl.href + v;
  if (CACHE[k]) return CACHE[k];
  const T = JSON.parse(gunzipSync(readFileSync(new URL(`${v}.json.gz`, dirUrl))).toString());
  for (const P of Object.values(T.parts)) for (const p of P.paths) p.d = unpack(p.d);
  return (CACHE[k] = T);
}
export function pathD(cmds, P) {
  let d = "";
  for (const c of cmds) {
    if (c[0] === "Z") { d += "Z"; continue; }
    const q = []; for (let i = 1; i < c.length; i += 2) { const p = P([c[i], c[i + 1]]); q.push(`${f(p[0])},${f(p[1])}`); }
    d += c[0] + q.join(" ");
  }
  return d;
}
// the sheet's soft cheek blush (a gradient the vectoriser flattens away): soft ellipses that ride on the face part.
// S maps a face point (H units) to screen; H = head height px (ellipse size)
export function blushSvg(T, S, H, id) {
  const fr = (T.freckles ?? []).map(([fx, fy, r]) => { const c = S([fx, fy]); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${Math.max(0.35, Math.round(r * H * (T.freckleR ?? 1.1) * 100) / 100)}" fill="${T.freckleFill ?? "#c9785a"}" fill-opacity="0.75"/>`; }).join("");
  if (!T.blush?.length) return fr;
  const g = `<radialGradient id="${id}-bl"><stop offset="0" stop-color="#ee9a72" stop-opacity="0.3"/><stop offset="0.5" stop-color="#ee9a72" stop-opacity="0.16"/><stop offset="1" stop-color="#ee9a72" stop-opacity="0"/></radialGradient>`;
  // clipped to the face: a cheek near the far edge must not glow on the paper beside it
  const clip = T.parts.face ? `<clipPath id="${id}-bc">${T.parts.face.paths.map((p) => `<path d="${pathD(p.d, S)}"/>`).join("")}</clipPath>` : "";
  return g + clip + `<g${clip ? ` clip-path="url(#${id}-bc)"` : ""}>` + T.blush.map(([bx, by, r]) => { const c = S([bx, by]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(r * H * 1.9)}" ry="${f(r * H * 1.5)}" fill="url(#${id}-bl)"/>`; }).join("") + "</g>" + fr;
}
// blink + talk on the traced face. blink 0..1 (>= 0.5 = lids closed: skin over the eye, one thick curved lid line);
// mouth 0..1 open (the drawn mouth is covered by skin, an open mouth drawn in its place). Clipped to the face.
const LINE = "#1e1512";
const lumOf = (c) => 0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16);
// over: [paths] = draw only the mouth, over those parts (a mouth under a mustache opens over the beard): clipped to them,
// with no skin patch over the closed lips (the sheet draws none there)
export function faceFx(T, S, H, id, { blink = 0, mouth = 0, over } = {}) {
  if (!(blink >= 0.5 || mouth > 0.05) || !T.parts.face) return "";
  if (over) blink = 0;
  const P = over ?? T.parts.face.paths, skin = P.filter((p) => lumOf(p.fill) > 150).sort((a, b) => b.d.length - a.d.length)[0]?.fill ?? "#f6ad7b";
  const pt = (x, y) => S([x, y]).map((v) => Math.round(v * 10) / 10).join(",");
  let o = `<clipPath id="${id}-fc${over ? "o" : ""}">${P.map((p) => `<path d="${pathD(p.d, S)}"/>`).join("")}</clipPath><g clip-path="url(#${id}-fc${over ? "o" : ""})">`;
  const lw = Math.max(1.6, 0.032 * H);
  if (blink >= 0.5) for (const [x, y, w, h] of T.eyes ?? []) {
    o += `<path d="M${pt(x - w * 0.62, y + h * 0.62)}L${pt(x + w * 0.62, y + h * 0.62)}L${pt(x + w * 0.62, y - h * 0.62)}L${pt(x - w * 0.62, y - h * 0.62)}Z" fill="${skin}"/>`;
    o += `<path d="M${pt(x - w * 0.55, y + h * 0.05)}Q${pt(x, y - h * 0.32)} ${pt(x + w * 0.55, y + h * 0.05)}" fill="none" stroke="${LINE}" stroke-width="${lw}" stroke-linecap="round"/>`;
  }
  if (mouth > 0.05 && T.mouth) {
    const [x, y, w, h] = T.mouth, m = Math.min(1, mouth);
    if (!over) o += `<path d="M${pt(x - w * 0.6, y + h * 0.9 + 0.01)}L${pt(x + w * 0.6, y + h * 0.9 + 0.01)}L${pt(x + w * 0.6, y - h * 0.9 - 0.01)}L${pt(x - w * 0.6, y - h * 0.9 - 0.01)}Z" fill="${skin}"/>`;
    const rx = Math.max(0.035, w * 0.32) * (0.75 + 0.25 * m), ry = 0.018 + 0.05 * m, cy = y - ry * 0.4;
    const k = 0.5523, e = (cx, cy2, a, b) => `M${pt(cx - a, cy2)}C${pt(cx - a, cy2 + b * k)} ${pt(cx - a * k, cy2 + b)} ${pt(cx, cy2 + b)}C${pt(cx + a * k, cy2 + b)} ${pt(cx + a, cy2 + b * k)} ${pt(cx + a, cy2)}C${pt(cx + a, cy2 - b * k)} ${pt(cx + a * k, cy2 - b)} ${pt(cx, cy2 - b)}C${pt(cx - a * k, cy2 - b)} ${pt(cx - a, cy2 - b * k)} ${pt(cx - a, cy2)}Z`;
    o += `<path d="${e(x, cy, rx, ry)}" fill="#6e2a22" stroke="${LINE}" stroke-width="${lw * 0.8}"/>`;
    if (m > 0.35) o += `<path d="${e(x + rx * 0.1, cy - ry * 0.5, rx * 0.55, ry * 0.4)}" fill="#c9594a"/>`;
  }
  return o + "</g>";
}
// T: traced view JSON; x, y: screen position of the view origin; H: head height px; pose[part] = (p) => p  (H units, y up)
export function drawTraced(T, { x = 0, y = 0, H = 100, id = "tr", only, pose = {}, flip = 1, face = {} } = {}) {
  const o = [];
  for (const name of only ?? T.order) {
    const P = T.parts[name]; if (!P) continue;
    const move = pose[name] ?? pose["*"] ?? ((p) => p);
    const S = (p) => { const q = move(p); return [x + flip * q[0] * H, y - q[1] * H]; };
    o.push(`<g data-part="${name}">` + P.paths.map((p) => `<path d="${pathD(p.d, S)}" fill="${p.fill}"/>`).join("") + "</g>");
    if (name === "face") o.push(blushSvg(T, S, H, id) + faceFx(T, S, H, id, face));
  }
  return `<g id="${id}">${o.join("")}</g>`;
}
