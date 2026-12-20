// The Drop Bear — Cast & Hero Props Module (svg2d)
// Deterministic stock-based Girl & Grandpa + 4 hero props (unlabelled Vegemite-style jar, torch, cricket bat, veranda hammock).
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";
import { hammock, hammockLie, drawHammock } from "./folklore/stock/hammock.mjs";
import { INK, n, mix, shadeOf, uid, headFrame, earSvg, smoothD, pathD, lineW, inkW } from "./folklore/stock/draw.mjs";
import { lightBlobs, patches, dabs, ink, wob, hash } from "./folklore/look.mjs";

export { resetIds };

const DB_INK = "#15111c";
const SMEAR = "#1e130c";

const q = (v) => (Math.round(v * 10) / 10);

// ---------------------------------------------------------------- GIRL
export function makeGirl(owner = "girl") {
  const g = makeStock("child", {
    owner,
    head: "round",
    hair: "plait",
    face: "freckles",
    garment: "nightshirt",
    palette: "cream",
    colours: {
      skin: "#f2d6bf",
      skinS: "#dcb49c",
      hair: "#8a5a36",
      hairS: "#5e3b22",
      sheen: "#b27c52",
      top: "#f3e9b8",
      topS: "#d8c98f",
      bot: "#e8d68a",
      botS: "#c8b468",
      shoe: "#f2d6bf",
      shoeS: "#dcb49c",
      sole: "#dcb49c",
      accent: "#d8c98f",
      tie: "#f2df88",
      ribbon: "#f2df88",
      browC: "#5e3b22",
      // aliases requested in spec for external readers
      cloth1: "#f3e9b8",
      cloth1S: "#d8c98f",
      cloth2: "#e8d68a",
      cloth2S: "#c8b468",
    },
  });
  g.layers = ["freckles6", "nightshirtClosed"];
  return g;
}

// Compute the Girl's or Grandpa's head frame without polluting global logs
function sampleHeadFrame(person, pose, at) {
  const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
  const keep = LOGS.map((l) => globalThis[l]);
  LOGS.forEach((l) => { globalThis[l] = []; });
  let rec = null;
  try {
    drawStock(person, pose, at);
    const hl = globalThis.__HEADLOG;
    rec = hl && hl.length ? hl[hl.length - 1] : null;
  } finally {
    LOGS.forEach((l, i) => { globalThis[l] = keep[i]; });
  }
  return rec;
}

// Dark paste smear behind visible ear/neck in profile, 3/4, or rear view
function earSmearSvg(rec, k, yaw) {
  if (!rec) return "";
  const hx = rec.head ? rec.head[0] : rec.cx;
  const hy = rec.head ? rec.head[1] : rec.cy;
  if (!Number.isFinite(hx) || !Number.isFinite(hy)) return "";
  const absYaw = Math.abs(yaw ?? 0);
  if (absYaw < 22) return "";
  const dir = Math.sign(yaw || 1);
  // Position behind the ear toward the nape
  const cx = hx - dir * k * (absYaw > 120 ? 0.14 : absYaw > 65 ? 0.18 : 0.25);
  const cy = hy + k * 0.25;
  const rx = k * (absYaw > 120 ? 0.15 : 0.11);
  const ry = k * (absYaw > 120 ? 0.18 : 0.14);
  return (
    `<path d="M${q(cx - rx * 0.7)},${q(cy - ry * 0.8)} ` +
    `Q${q(cx + rx * 0.9)},${q(cy - ry * 0.4)} ${q(cx + rx * 0.65)},${q(cy + ry * 0.55)} ` +
    `Q${q(cx - rx * 0.1)},${q(cy + ry * 1.05)} ${q(cx - rx * 0.85)},${q(cy + ry * 0.4)} ` +
    `Q${q(cx - rx * 1.05)},${q(cy - ry * 0.35)} ${q(cx - rx * 0.7)},${q(cy - ry * 0.8)} Z" ` +
    `fill="${SMEAR}" opacity="0.92"/>` +
    `<circle cx="${q(cx + rx * 0.35)}" cy="${q(cy - ry * 0.55)}" r="${q(k * 0.032)}" fill="#382315" opacity="0.7"/>` +
    `<circle cx="${q(cx - rx * 0.45)}" cy="${q(cy + ry * 0.75)}" r="${q(k * 0.025)}" fill="${SMEAR}" opacity="0.8"/>`
  );
}

// Small decorative yellow ribbon bow at the front of the Girl's plait
function plaitBowSvg(rec, k, yaw) {
  if (!rec) return "";
  const absYaw = Math.abs(yaw ?? 0);
  if (absYaw > 105) return "";
  const dir = yaw < 0 ? -1 : 1;
  const bx = rec.cx + dir * k * (absYaw < 20 ? 0.30 : 0.22);
  const by = rec.cy + k * 0.98;
  const rw = k * 0.11;
  const rh = k * 0.07;
  const sw = Math.max(1.2, k * 0.022);
  return (
    `<g stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round">` +
    `<path d="M${q(bx)},${q(by)} L${q(bx - rw * 0.55)},${q(by + rh * 1.85)} L${q(bx - rw * 0.18)},${q(by + rh * 1.5)} Z" fill="#e8d68a"/>` +
    `<path d="M${q(bx)},${q(by)} L${q(bx + rw * 0.55)},${q(by + rh * 1.85)} L${q(bx + rw * 0.18)},${q(by + rh * 1.5)} Z" fill="#f2df88"/>` +
    `<path d="M${q(bx)},${q(by)} C${q(bx - rw * 1.15)},${q(by - rh * 1.1)} ${q(bx - rw * 1.2)},${q(by + rh * 0.95)} ${q(bx)},${q(by)} Z" fill="#f2df88"/>` +
    `<path d="M${q(bx)},${q(by)} C${q(bx + rw * 1.15)},${q(by - rh * 1.1)} ${q(bx + rw * 1.2)},${q(by + rh * 0.95)} ${q(bx)},${q(by)} Z" fill="#e8d68a"/>` +
    `<circle cx="${q(bx)}" cy="${q(by)}" r="${q(k * 0.036)}" fill="#f2df88"/>` +
    `</g>`
  );
}

// Dotted hem & cuff stitching for the nightshirt
function nightshirtDots(k, x, y, yaw) {
  return ""; // handled lightly by nightshirtClosed trim; kept clean at all scales
}

export function drawGirl(girl, pose = {}, at = {}, opts = {}) {
  const k = at.k ?? 100;
  const yaw = at.yaw ?? 0;
  const overExtra = [];
  if (opts.earSmear) {
    const rec = sampleHeadFrame(girl, pose, at);
    overExtra.push(earSmearSvg(rec, k, yaw));
  }
  return drawLayered(girl, pose, at, {
    ...opts,
    over: (opts.over ?? "") + overExtra.join(""),
  });
}

// Circular close-up inset showing back/3/4 of Girl's head, brown side braid with yellow ribbon, ear, and dark paste smear behind ear.
export function drawEarInset(cx, cy, r = 135, smeared = true) {
  const cid = uid("earin");
  const sw = Math.max(2.4, r * 0.028);
  const hair = "#8a5a36", hairS = "#5e3b22", sheen = "#a87349";
  const skin = "#f2d6bf", skinS = "#dcb49c";
  const shirt = "#f3e9b8", shirtS = "#d8c98f";

  let s = `<defs><clipPath id="${cid}"><circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}"/></clipPath></defs>`;
  s += `<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" fill="#f5eed6"/>`;
  s += `<g clip-path="url(#${cid})">`;

  // Nightshirt collar/shoulders at bottom
  s += `<path d="M${q(cx - r * 0.92)},${q(cy + r * 1.05)} Q${q(cx - r * 0.52)},${q(cy + r * 0.54)} ${q(cx - r * 0.14)},${q(cy + r * 0.56)} ` +
    `L${q(cx + r * 0.58)},${q(cy + r * 0.68)} Q${q(cx + r * 0.78)},${q(cy + r * 0.85)} ${q(cx + r * 0.82)},${q(cy + r * 1.08)} Z" ` +
    `fill="${shirt}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;
  // Dotted collar stitching
  s += `<path d="M${q(cx - r * 0.45)},${q(cy + r * 0.66)} Q${q(cx - r * 0.05)},${q(cy + r * 0.78)} ${q(cx + r * 0.52)},${q(cy + r * 0.79)}" ` +
    `fill="none" stroke="${shirtS}" stroke-width="${q(sw * 0.9)}" stroke-dasharray="${q(r * 0.06)} ${q(r * 0.045)}" stroke-linecap="round"/>`;

  // Neck & cheek/jaw profile (facing right-back 3/4)
  s += `<path d="M${q(cx - r * 0.25)},${q(cy + r * 0.66)} Q${q(cx - r * 0.26)},${q(cy + r * 0.25)} ${q(cx - r * 0.12)},${q(cy - r * 0.02)} ` +
    `L${q(cx + r * 0.56)},${q(cy - r * 0.22)} Q${q(cx + r * 0.70)},${q(cy + r * 0.05)} ${q(cx + r * 0.62)},${q(cy + r * 0.26)} ` +
    `Q${q(cx + r * 0.54)},${q(cy + r * 0.46)} ${q(cx + r * 0.34)},${q(cy + r * 0.54)} Q${q(cx + r * 0.22)},${q(cy + r * 0.64)} ${q(cx + r * 0.28)},${q(cy + r * 0.80)} Z" ` +
    `fill="${skin}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;

  // Subtle neck shadow under hairline/jaw
  s += `<path d="M${q(cx - r * 0.20)},${q(cy + r * 0.48)} Q${q(cx + r * 0.08)},${q(cy + r * 0.40)} ${q(cx + r * 0.28)},${q(cy + r * 0.50)} ` +
    `L${q(cx + r * 0.26)},${q(cy + r * 0.78)} L${q(cx - r * 0.22)},${q(cy + r * 0.70)} Z" fill="${skinS}" opacity="0.55"/>`;

  // Right eye peek & tiny eyelash (far 3/4 right edge)
  s += `<path d="M${q(cx + r * 0.55)},${q(cy + r * 0.01)} Q${q(cx + r * 0.62)},${q(cy - r * 0.03)} ${q(cx + r * 0.67)},${q(cy + r * 0.02)}" ` +
    `fill="none" stroke="${DB_INK}" stroke-width="${q(sw * 0.8)}" stroke-linecap="round"/>`;

  // Dark Vegemite-style paste smear right behind ear/nape
  if (smeared) {
    s += `<path d="M${q(cx - r * 0.14)},${q(cy + r * 0.44)} ` +
      `C${q(cx - r * 0.08)},${q(cy + r * 0.26)} ${q(cx + r * 0.08)},${q(cy + r * 0.16)} ${q(cx + r * 0.17)},${q(cy + r * 0.24)} ` +
      `C${q(cx + r * 0.26)},${q(cy + r * 0.34)} ${q(cx + r * 0.20)},${q(cy + r * 0.56)} ${q(cx + r * 0.04)},${q(cy + r * 0.59)} ` +
      `C${q(cx - r * 0.10)},${q(cy + r * 0.61)} ${q(cx - r * 0.18)},${q(cy + r * 0.54)} ${q(cx - r * 0.14)},${q(cy + r * 0.44)} Z" ` +
      `fill="${SMEAR}"/>`;
    // Glossy edge flecks
    s += `<path d="M${q(cx - r * 0.04)},${q(cy + r * 0.29)} Q${q(cx + r * 0.06)},${q(cy + r * 0.24)} ${q(cx + r * 0.11)},${q(cy + r * 0.30)}" ` +
      `fill="none" stroke="#4a2e1a" stroke-width="${q(sw * 0.9)}" stroke-linecap="round" opacity="0.75"/>`;
    s += `<circle cx="${q(cx + r * 0.16)}" cy="${q(cy + r * 0.49)}" r="${q(r * 0.025)}" fill="#2f1c11"/>`;
    s += `<circle cx="${q(cx - r * 0.06)}" cy="${q(cy + r * 0.63)}" r="${q(r * 0.022)}" fill="${SMEAR}"/>`;
  }

  // Main hair dome (back & side of head)
  s += `<path d="M${q(cx - r * 0.68)},${q(cy + r * 0.36)} ` +
    `C${q(cx - r * 0.78)},${q(cy - r * 0.38)} ${q(cx - r * 0.35)},${q(cy - r * 0.88)} ${q(cx + r * 0.18)},${q(cy - r * 0.82)} ` +
    `C${q(cx + r * 0.58)},${q(cy - r * 0.76)} ${q(cx + r * 0.74)},${q(cy - r * 0.46)} ${q(cx + r * 0.70)},${q(cy - r * 0.18)} ` +
    `Q${q(cx + r * 0.54)},${q(cy - r * 0.36)} ${q(cx + r * 0.30)},${q(cy - r * 0.28)} ` +
    `Q${q(cx + r * 0.14)},${q(cy - r * 0.18)} ${q(cx + r * 0.18)},${q(cy + r * 0.02)} ` +
    `Q${q(cx + r * 0.04)},${q(cy + r * 0.20)} ${q(cx - r * 0.18)},${q(cy + r * 0.38)} ` +
    `Q${q(cx - r * 0.44)},${q(cy + r * 0.52)} ${q(cx - r * 0.68)},${q(cy + r * 0.36)} Z" ` +
    `fill="${hair}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;

  // Hair sheen band & strand lines
  s += `<path d="M${q(cx - r * 0.44)},${q(cy - r * 0.44)} Q${q(cx + r * 0.02)},${q(cy - r * 0.68)} ${q(cx + r * 0.46)},${q(cy - r * 0.46)}" ` +
    `fill="none" stroke="${sheen}" stroke-width="${q(r * 0.085)}" stroke-linecap="round" opacity="0.45"/>`;
  s += `<path d="M${q(cx - r * 0.24)},${q(cy - r * 0.78)} Q${q(cx - r * 0.12)},${q(cy - r * 0.16)} ${q(cx - r * 0.22)},${q(cy + r * 0.32)}" ` +
    `fill="none" stroke="${hairS}" stroke-width="${q(sw * 0.8)}" stroke-linecap="round" opacity="0.7"/>`;
  s += `<path d="M${q(cx + r * 0.06)},${q(cy - r * 0.74)} Q${q(cx + r * 0.12)},${q(cy - r * 0.36)} ${q(cx + r * 0.02)},${q(cy + r * 0.10)}" ` +
    `fill="none" stroke="${hairS}" stroke-width="${q(sw * 0.7)}" stroke-linecap="round" opacity="0.55"/>`;

  // Prominent ear
  s += `<path d="M${q(cx + r * 0.18)},${q(cy - r * 0.06)} ` +
    `C${q(cx + r * 0.14)},${q(cy - r * 0.26)} ${q(cx + r * 0.36)},${q(cy - r * 0.28)} ${q(cx + r * 0.36)},${q(cy - r * 0.02)} ` +
    `C${q(cx + r * 0.36)},${q(cy + r * 0.14)} ${q(cx + r * 0.20)},${q(cy + r * 0.24)} ${q(cx + r * 0.14)},${q(cy + r * 0.10)}" ` +
    `fill="${skin}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;
  s += `<path d="M${q(cx + r * 0.22)},${q(cy - r * 0.08)} Q${q(cx + r * 0.30)},${q(cy - r * 0.12)} ${q(cx + r * 0.26)},${q(cy + r * 0.06)}" ` +
    `fill="none" stroke="${skinS}" stroke-width="${q(sw * 0.9)}" stroke-linecap="round"/>`;

  // Woven braid hanging down left nape + yellow ribbon bow
  const braidX = cx - r * 0.34;
  for (let i = 0; i < 4; i++) {
    const by = cy + r * (0.28 + i * 0.16);
    const dx = (i % 2 === 0 ? -1 : 1) * r * 0.04;
    s += `<ellipse cx="${q(braidX - r * 0.07 + dx)}" cy="${q(by)}" rx="${q(r * 0.11)}" ry="${q(r * 0.09)}" transform="rotate(-22 ${q(braidX - r * 0.07 + dx)} ${q(by)})" fill="${hair}" stroke="${DB_INK}" stroke-width="${q(sw * 0.9)}"/>`;
    s += `<ellipse cx="${q(braidX + r * 0.07 + dx)}" cy="${q(by + r * 0.07)}" rx="${q(r * 0.11)}" ry="${q(r * 0.09)}" transform="rotate(22 ${q(braidX + r * 0.07 + dx)} ${q(by + r * 0.07)})" fill="${hairS}" stroke="${DB_INK}" stroke-width="${q(sw * 0.9)}"/>`;
  }
  // Yellow ribbon bow on braid near bottom of inset
  const rbx = braidX - r * 0.02, rby = cy + r * 0.88;
  s += `<g stroke="${DB_INK}" stroke-width="${q(sw * 0.8)}" stroke-linejoin="round">` +
    `<path d="M${q(rbx)},${q(rby)} C${q(rbx - r * 0.24)},${q(rby - r * 0.16)} ${q(rbx - r * 0.22)},${q(rby + r * 0.14)} ${q(rbx)},${q(rby)} Z" fill="#f2df88"/>` +
    `<path d="M${q(rbx)},${q(rby)} C${q(rbx + r * 0.24)},${q(rby - r * 0.16)} ${q(rbx + r * 0.22)},${q(rby + r * 0.14)} ${q(rbx)},${q(rby)} Z" fill="#e8d68a"/>` +
    `<circle cx="${q(rbx)}" cy="${q(rby)}" r="${q(r * 0.06)}" fill="#f2df88"/>` +
    `</g>`;

  s += `</g>`;
  // Crisp outer circle border
  s += `<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" fill="none" stroke="${DB_INK}" stroke-width="${q(sw * 1.45)}"/>`;
  return s;
}

// ---------------------------------------------------------------- GRANDPA
export function makeGrandpa(owner = "grandpa") {
  return makeStock("man", {
    owner,
    head: "square",
    hair: "crop",
    face: "beard",
    garment: "tunic",
    palette: "linen",
    colours: {
      skin: "#c98f62",
      skinS: "#a9734c",
      hair: "#e8e4dc",
      hairS: "#b8b2a6",
      beard: "#ece8e0",
      brow: "#ece8e0",
      top: "#a8996a",
      topS: "#82764f",
      bot: "#6b5a48",
      botS: "#4c3e30",
      belt: "#4a3424",
      shoe: "#4a3424",
      shoeS: "#2e1f14",
      hat: "#7a5a3c",
      mouth: "#6a3a2e",
      // aliases requested in spec
      cloth1: "#a8996a",
      cloth1S: "#82764f",
      cloth2: "#6b5a48",
      cloth2S: "#4c3e30",
    },
  });
}

// Battered wide-brimmed brown felt Australian bush hat fitted to Grandpa's head frame
export function drawBushHat(cx, cy, k, yaw = 0) {
  const f = Math.min(1, Math.abs(yaw) / 90);
  const dir = yaw >= 0 ? 1 : -1;
  const sw = Math.max(1.8, k * 0.032);
  const brimY = cy - k * 0.34;
  const brimW = k * (0.98 - f * 0.08);
  const brimH = k * 0.21;
  const crownW = k * (0.48 - f * 0.03);
  const crownH = k * 0.46;
  const tilt = dir * f * 2.5;

  return (
    `<g transform="rotate(${q(tilt)} ${q(cx)} ${q(brimY)})" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round">` +
    // Brim under-shadow
    `<ellipse cx="${q(cx)}" cy="${q(brimY + k * 0.035)}" rx="${q(brimW * 0.96)}" ry="${q(brimH * 0.85)}" fill="#432f1e"/>` +
    // Main wide brim
    `<path d="M${q(cx - brimW)},${q(brimY + k * 0.02)} ` +
    `Q${q(cx - brimW * 0.72)},${q(brimY - brimH * 0.9)} ${q(cx)},${q(brimY - brimH * 0.82)} ` +
    `Q${q(cx + brimW * 0.72)},${q(brimY - brimH * 0.9)} ${q(cx + brimW)},${q(brimY + k * 0.02)} ` +
    `Q${q(cx + brimW * 0.55)},${q(brimY + brimH * 0.92)} ${q(cx)},${q(brimY + brimH * 0.72)} ` +
    `Q${q(cx - brimW * 0.55)},${q(brimY + brimH * 0.92)} ${q(cx - brimW)},${q(brimY + k * 0.02)} Z" fill="#7a5a3c"/>` +
    // Hat crown with battered pinch dent
    `<path d="M${q(cx - crownW)},${q(brimY - k * 0.02)} ` +
    `L${q(cx - crownW * 0.86)},${q(brimY - crownH * 0.90)} ` +
    `Q${q(cx - crownW * 0.42)},${q(brimY - crownH * 1.12)} ${q(cx)},${q(brimY - crownH * 0.94)} ` +
    `Q${q(cx + crownW * 0.42)},${q(brimY - crownH * 1.12)} ${q(cx + crownW * 0.86)},${q(brimY - crownH * 0.90)} ` +
    `L${q(cx + crownW)},${q(brimY - k * 0.02)} Z" fill="#7a5a3c"/>` +
    // Crown shadow side
    `<path d="M${q(cx + crownW * 0.14)},${q(brimY - crownH * 0.96)} ` +
    `Q${q(cx + crownW * 0.54)},${q(brimY - crownH * 1.04)} ${q(cx + crownW * 0.83)},${q(brimY - crownH * 0.86)} ` +
    `L${q(cx + crownW * 0.96)},${q(brimY - k * 0.04)} L${q(cx + crownW * 0.18)},${q(brimY - k * 0.04)} Z" fill="#5a4028" stroke="none" opacity="0.7"/>` +
    // Dark leather hat band
    `<path d="M${q(cx - crownW * 0.99)},${q(brimY - k * 0.02)} Q${q(cx)},${q(brimY + k * 0.08)} ${q(cx + crownW * 0.99)},${q(brimY - k * 0.02)} ` +
    `L${q(cx + crownW * 0.95)},${q(brimY - k * 0.14)} Q${q(cx)},${q(brimY - k * 0.04)} ${q(cx - crownW * 0.95)},${q(brimY - k * 0.14)} Z" fill="#4a3424"/>` +
    `</g>`
  );
}

// Grandpa's chest pocket & khaki button placket overlay
function drawGrandpaShirtDetail(rec, k, yaw) {
  if (!rec) return "";
  const dir = yaw >= 0 ? 1 : -1;
  const px = rec.cx + dir * k * (Math.abs(yaw) < 20 ? 0.34 : 0.28);
  const py = rec.cy + k * 1.38;
  const pw = k * 0.32, ph = k * 0.34;
  const sw = Math.max(1.2, k * 0.02);
  return (
    `<g stroke="${DB_INK}" stroke-width="${q(sw)}" fill="none" stroke-linejoin="round">` +
    `<rect x="${q(px - pw / 2)}" y="${q(py)}" width="${q(pw)}" height="${q(ph)}" rx="${q(k * 0.03)}" fill="#9c8d60" opacity="0.85"/>` +
    `<line x1="${q(px - pw / 2)}" y1="${q(py + ph * 0.26)}" x2="${q(px + pw / 2)}" y2="${q(py + ph * 0.26)}"/>` +
    `</g>`
  );
}

export function drawGrandpa(grandpa, pose = {}, at = {}, opts = {}) {
  const k = at.k ?? 100;
  const yaw = at.yaw ?? 0;
  if (opts.unconsciousLie) {
    return drawGrandpaSupine(at.x ?? 540, at.y ?? 1420, k, { earSmear: opts.earSmear ?? true, hat: opts.hat ?? false });
  }
  const overExtra = [];
  if (opts.hat || opts.earSmear) {
    const rec = sampleHeadFrame(grandpa, pose, at);
    if (opts.earSmear) overExtra.push(earSmearSvg(rec, k, yaw));
    if (opts.hat && rec) {
      const hx = rec.head ? rec.head[0] : rec.cx;
      const hy = rec.head ? rec.head[1] : rec.cy;
      if (Number.isFinite(hx) && Number.isFinite(hy)) {
        overExtra.push(drawBushHat(hx, hy, k, yaw));
      }
    }
  }
  return drawLayered(grandpa, pose, at, {
    ...opts,
    over: (opts.over ?? "") + overExtra.join(""),
  });
}

// Key I10 helper: Grandpa lying cleanly on his back in diagonal perspective on veranda floorboards
export function drawGrandpaSupine(x, y, k = 105, opts = {}) {
  const rot = opts.rot ?? -24;
  const earSmear = opts.earSmear ?? true;
  const sw = Math.max(2.0, k * 0.028);
  const skin = "#c98f62", skinS = "#a9734c";
  const shirt = "#a8996a", shirtS = "#82764f";
  const pants = "#6b5a48", pantsS = "#4c3e30";
  const boot = "#4a3424", bootS = "#2e1f14";
  const hair = "#e8e4dc", beard = "#ece8e0";

  let s = `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)})">`;
  // Contact shadow on floorboards beneath body
  s += `<ellipse cx="${q(k * 0.1)}" cy="${q(k * 0.34)}" rx="${q(k * 3.15)}" ry="${q(k * 0.62)}" fill="#160f1c" opacity="0.48"/>`;

  // Far arm splayed out on the boards
  s += `<path d="M${q(-k * 1.15)},${q(-k * 0.32)} Q${q(-k * 1.55)},${q(-k * 0.88)} ${q(-k * 1.25)},${q(-k * 1.22)}" ` +
    `fill="none" stroke="${DB_INK}" stroke-width="${q(k * 0.38 + sw * 1.6)}" stroke-linecap="round"/>`;
  s += `<path d="M${q(-k * 1.15)},${q(-k * 0.32)} Q${q(-k * 1.55)},${q(-k * 0.88)} ${q(-k * 1.25)},${q(-k * 1.22)}" ` +
    `fill="none" stroke="${shirtS}" stroke-width="${q(k * 0.36)}" stroke-linecap="round"/>`;
  s += `<circle cx="${q(-k * 1.22)}" cy="${q(-k * 1.28)}" r="${q(k * 0.16)}" fill="${skinS}" stroke="${DB_INK}" stroke-width="${q(sw)}"/>`;

  // Legs (brown cuffed trousers extending to right)
  s += `<path d="M${q(k * 0.55)},${q(-k * 0.28)} L${q(k * 2.48)},${q(-k * 0.22)} L${q(k * 2.46)},${q(k * 0.18)} L${q(k * 0.55)},${q(k * 0.22)} Z" ` +
    `fill="${pantsS}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;
  s += `<path d="M${q(k * 0.55)},${q(-k * 0.02)} L${q(k * 2.55)},${q(k * 0.12)} L${q(k * 2.50)},${q(k * 0.54)} L${q(k * 0.52)},${q(k * 0.44)} Z" ` +
    `fill="${pants}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;
  // Boots splayed relaxed
  s += `<path d="M${q(k * 2.45)},${q(-k * 0.26)} Q${q(k * 2.75)},${q(-k * 0.52)} ${q(k * 2.86)},${q(-k * 0.12)} L${q(k * 2.72)},${q(k * 0.16)} L${q(k * 2.44)},${q(k * 0.16)} Z" ` +
    `fill="${bootS}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;
  s += `<path d="M${q(k * 2.46)},${q(k * 0.12)} Q${q(k * 2.85)},${q(k * 0.02)} ${q(k * 2.94)},${q(k * 0.42)} L${q(k * 2.78)},${q(k * 0.62)} L${q(k * 2.46)},${q(k * 0.54)} Z" ` +
    `fill="${boot}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;

  // Torso (khaki shirt)
  s += `<path d="M${q(-k * 1.45)},${q(-k * 0.36)} L${q(k * 0.58)},${q(-k * 0.34)} ` +
    `Q${q(k * 0.72)},${q(k * 0.08)} ${q(k * 0.58)},${q(k * 0.48)} L${q(-k * 1.42)},${q(k * 0.44)} ` +
    `Q${q(-k * 1.62)},${q(k * 0.04)} ${q(-k * 1.45)},${q(-k * 0.36)} Z" ` +
    `fill="${shirt}" stroke="${DB_INK}" stroke-width="${q(sw)}" stroke-linejoin="round"/>`;
  // Shirt shadow fold & belt
  s += `<path d="M${q(-k * 1.42)},${q(k * 0.22)} L${q(k * 0.55)},${q(k * 0.26)} L${q(k * 0.55)},${q(k * 0.46)} L${q(-k * 1.40)},${q(k * 0.42)} Z" fill="${shirtS}" opacity="0.55"/>`;
  s += `<rect x="${q(k * 0.42)}" y="${q(-k * 0.33)}" width="${q(k * 0.16)}" height="${q(k * 0.80)}" rx="${q(k * 0.03)}" fill="${boot}" stroke="${DB_INK}" stroke-width="${q(sw * 0.9)}"/>`;
  // Chest pocket
  s += `<rect x="${q(-k * 0.98)}" y="${q(-k * 0.16)}" width="${q(k * 0.32)}" height="${q(k * 0.28)}" rx="${q(k * 0.02)}" fill="${shirtS}" stroke="${DB_INK}" stroke-width="${q(sw * 0.8)}"/>`;

  // Head resting sideways on boards (eyes closed)
  const hx = -k * 1.98, hy = k * 0.06;
  s += `<ellipse cx="${q(hx)}" cy="${q(hy)}" rx="${q(k * 0.52)}" ry="${q(k * 0.46)}" fill="${skin}" stroke="${DB_INK}" stroke-width="${q(sw)}"/>`;
  // White hair cap
  s += `<path d="M${q(hx - k * 0.18)},${q(hy - k * 0.42)} C${q(hx - k * 0.58)},${q(hy - k * 0.34)} ${q(hx - k * 0.62)},${q(hy + k * 0.24)} ${q(hx - k * 0.24)},${q(hy + k * 0.40)} ` +
    `Q${q(hx - k * 0.28)},${q(hy + k * 0.02)} ${q(hx - k * 0.18)},${q(hy - k * 0.42)} Z" fill="${hair}" stroke="${DB_INK}" stroke-width="${q(sw * 0.9)}"/>`;
  // White beard/stubble
  s += `<path d="M${q(hx + k * 0.04)},${q(hy + k * 0.40)} Q${q(hx + k * 0.48)},${q(hy + k * 0.34)} ${q(hx + k * 0.50)},${q(hy - k * 0.04)} ` +
    `Q${q(hx + k * 0.32)},${q(hy + k * 0.16)} ${q(hx + k * 0.04)},${q(hy + k * 0.40)} Z" fill="${beard}" stroke="${DB_INK}" stroke-width="${q(sw * 0.8)}"/>`;
  // Shut eyes & brow
  s += `<path d="M${q(hx + k * 0.08)},${q(hy - k * 0.12)} Q${q(hx + k * 0.18)},${q(hy - k * 0.05)} ${q(hx + k * 0.28)},${q(hy - k * 0.11)}" fill="none" stroke="${DB_INK}" stroke-width="${q(sw * 0.95)}" stroke-linecap="round"/>`;
  s += `<path d="M${q(hx + k * 0.04)},${q(hy - k * 0.22)} L${q(hx + k * 0.26)},${q(hy - k * 0.21)}" fill="none" stroke="${beard}" stroke-width="${q(sw * 1.4)}" stroke-linecap="round"/>`;
  // Ear + optional dark paste smear behind ear
  if (earSmear) {
    s += `<ellipse cx="${q(hx - k * 0.06)}" cy="${q(hy + k * 0.34)}" rx="${q(k * 0.16)}" ry="${q(k * 0.10)}" fill="${SMEAR}" opacity="0.92"/>`;
  }
  s += `<circle cx="${q(hx - k * 0.04)}" cy="${q(hy + k * 0.14)}" r="${q(k * 0.11)}" fill="${skinS}" stroke="${DB_INK}" stroke-width="${q(sw * 0.8)}"/>`;

  // Near arm bent gently over chest
  s += `<path d="M${q(-k * 1.18)},${q(k * 0.34)} L${q(-k * 0.56)},${q(k * 0.56)} L${q(-k * 0.10)},${q(k * 0.24)}" ` +
    `fill="none" stroke="${DB_INK}" stroke-width="${q(k * 0.38 + sw * 1.6)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M${q(-k * 1.18)},${q(k * 0.34)} L${q(-k * 0.56)},${q(k * 0.56)} L${q(-k * 0.10)},${q(k * 0.24)}" ` +
    `fill="none" stroke="${shirt}" stroke-width="${q(k * 0.35)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<circle cx="${q(-k * 0.05)}" cy="${q(k * 0.20)}" r="${q(k * 0.16)}" fill="${skin}" stroke="${DB_INK}" stroke-width="${q(sw)}"/>`;

  s += `</g>`;
  return s;
}

// ---------------------------------------------------------------- HERO PROPS (Zero text or labels!)

// 1. Squat dark-brown glass jar (NO label). state = "closed" | "openFull" | "tippedEmpty"
export function drawJar(x, y, scale = 1, opts = {}) {
  const state = opts.state ?? "openFull";
  const sw = 3.2;
  let s = `<g transform="translate(${q(x)},${q(y)}) scale(${q(scale)})">`;

  if (state === "tippedEmpty") {
    // Contact shadow
    s += `<ellipse cx="-8" cy="48" rx="92" ry="22" fill="#160f1c" opacity="0.28"/>`;
    // Detached yellow ribbed lid lying to the right
    s += `<g transform="translate(105,36) rotate(18)" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round">` +
      `<ellipse cx="0" cy="0" rx="36" ry="28" fill="#c49618"/>` +
      `<ellipse cx="0" cy="-6" rx="32" ry="24" fill="#f2c230"/>` +
      `<ellipse cx="0" cy="-6" rx="22" ry="15" fill="none" stroke="#c49618" stroke-width="2.2"/>` +
      `</g>`;
    // Tipped empty jar body lying horizontally
    s += `<g transform="translate(-22,6) rotate(-78)" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round">` +
      `<path d="M-46,-40 L46,-40 Q56,-34 56,-14 L56,42 Q56,64 34,68 L-34,68 Q-56,64 -56,42 L-56,-14 Q-56,-34 -46,-40 Z" fill="#3a2416"/>` +
      // Warm glass highlight streaks
      `<path d="M-38,-22 L-38,44 Q-38,54 -28,56" fill="none" stroke="#7a5236" stroke-width="9" stroke-linecap="round" opacity="0.72"/>` +
      `<path d="M38,-14 L38,40" fill="none" stroke="#62402a" stroke-width="5" stroke-linecap="round" opacity="0.55"/>` +
      // Open empty glass neck & rim
      `<ellipse cx="0" cy="-42" rx="46" ry="14" fill="#23150c"/>` +
      `<ellipse cx="0" cy="-42" rx="38" ry="9" fill="#523420" opacity="0.55"/>` +
      `<ellipse cx="0" cy="-42" rx="46" ry="14" fill="none" stroke="${DB_INK}" stroke-width="${sw}"/>` +
      `</g>`;
  } else {
    // Ground shadow
    s += `<ellipse cx="6" cy="70" rx="68" ry="18" fill="#160f1c" opacity="0.22"/>`;
    if (state === "openFull") {
      // Detached yellow ribbed lid leaning against left side of jar
      s += `<g transform="translate(-76,34) rotate(-62)" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round">` +
        `<ellipse cx="0" cy="0" rx="44" ry="22" fill="#c49618"/>` +
        `<rect x="-44" y="-16" width="88" height="16" fill="#c49618"/>` +
        `<ellipse cx="0" cy="-16" rx="44" ry="22" fill="#f2c230"/>` +
        `<ellipse cx="0" cy="-16" rx="35" ry="16" fill="#d9aa22" stroke="#c49618" stroke-width="2"/>` +
        `<path d="M-32,-2 L-32,12 M-20,3 L-20,17 M-8,5 L-8,19 M4,5 L4,19 M16,3 L16,17 M28,-2 L28,12" stroke="#9e7610" stroke-width="2.2"/>` +
        `</g>`;
    }
    // Squat dark-brown glass jar body (ZERO label!)
    s += `<path d="M-46,-40 L46,-40 Q56,-34 56,-14 L56,46 Q56,66 36,70 L-36,70 Q-56,66 -56,46 L-56,-14 Q-56,-34 -46,-40 Z" ` +
      `fill="#3a2416" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    // Deep shade patch on bottom/left
    s += `<path d="M-50,18 Q0,34 50,18 L52,46 Q52,62 34,66 L-34,66 Q-52,62 -52,46 Z" fill="#24150c" opacity="0.72"/>`;
    // Glass reflections
    s += `<path d="M-36,-22 L-36,42 Q-36,52 -26,56" fill="none" stroke="#7a5236" stroke-width="10" stroke-linecap="round" opacity="0.65"/>`;
    s += `<path d="M40,-16 L40,38" fill="none" stroke="#8a5e3e" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`;

    // Glass screw neck
    s += `<path d="M-42,-52 L42,-52 L46,-36 Q0,-26 -46,-36 Z" fill="#462b1a" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="M-42,-44 Q0,-36 42,-44" fill="none" stroke="#7a5236" stroke-width="3" opacity="0.65"/>`;

    if (state === "openFull") {
      // Open mouth filled with glossy black-brown paste
      s += `<ellipse cx="0" cy="-54" rx="44" ry="15" fill="#1b110a" stroke="${DB_INK}" stroke-width="${sw}"/>`;
      s += `<path d="M-24,-55 Q-6,-64 12,-56 Q22,-50 30,-54" fill="#2c1c12" stroke="#523724" stroke-width="2.6" stroke-linecap="round"/>`;
      s += `<path d="M-12,-58 Q0,-66 10,-57" fill="none" stroke="#6c4b34" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`;
    } else {
      // Closed yellow screw lid
      s += `<rect x="-46" y="-68" width="92" height="20" rx="4" fill="#c49618" stroke="${DB_INK}" stroke-width="${sw}"/>`;
      s += `<ellipse cx="0" cy="-68" rx="46" ry="13" fill="#f2c230" stroke="${DB_INK}" stroke-width="${sw}"/>`;
      s += `<path d="M-36,-62 L-36,-49 M-24,-59 L-24,-46 M-12,-58 L-12,-45 M0,-57 L0,-44 M12,-58 L12,-45 M24,-59 L24,-46 M36,-62 L36,-49" stroke="#9e7610" stroke-width="2.2"/>`;
    }
  }
  s += `</g>`;
  return s;
}

// 2. Vintage ribbed silver-grey metal torch with optional warm golden beam
export function drawTorch(x, y, scale = 1, opts = {}) {
  const rot = opts.rot ?? -8;
  const on = opts.on ?? true;
  const beamLen = opts.beamLen ?? 460;
  const beamSpread = opts.beamSpread ?? 190;
  const sw = 3.0;
  let s = `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale)})">`;

  if (on) {
    // Flat golden beam cone extending left from reflector (normal blend on light parchment sheets, screen on night scenes)
    const blend = opts.onLight ? "" : ` style="mix-blend-mode:screen"`;
    const opOuter = opts.onLight ? "0.42" : "0.32";
    const opInner = opts.onLight ? "0.58" : "0.46";
    s += `<path d="M-92,-38 L${q(-beamLen)},${q(-beamSpread)} Q${q(-beamLen - 55)},0 ${q(-beamLen)},${q(beamSpread)} L-92,38 Z" ` +
      `fill="#ffd26e" opacity="${opOuter}"${blend}/>`;
    s += `<path d="M-92,-32 L${q(-beamLen * 0.72)},${q(-beamSpread * 0.68)} Q${q(-beamLen * 0.78)},0 ${q(-beamLen * 0.72)},${q(beamSpread * 0.68)} L-92,32 Z" ` +
      `fill="#ffe29a" opacity="${opInner}"${blend}/>`;
  }

  // Metal barrel (pointing left toward beam)
  s += `<path d="M-66,-24 L76,-22 Q92,-22 92,0 Q92,22 76,22 L-66,24 Z" fill="#8e949e" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  // Lower barrel shadow
  s += `<path d="M-64,6 L90,6 Q90,21 76,22 L-66,24 Z" fill="#5c626c" opacity="0.82"/>`;
  // Top barrel metallic highlight
  s += `<path d="M-60,-15 L76,-14" stroke="#c8ced6" stroke-width="5" stroke-linecap="round" opacity="0.72"/>`;
  // Grip ribs
  for (let rx = -12; rx <= 66; rx += 12) {
    s += `<line x1="${rx}" y1="-21" x2="${rx}" y2="21" stroke="${DB_INK}" stroke-width="2.0" opacity="0.45"/>`;
  }
  // Thumb switch on top
  s += `<rect x="-20" y="-32" width="34" height="11" rx="3" fill="#5c626c" stroke="${DB_INK}" stroke-width="${sw * 0.85}"/>`;
  s += `<rect x="-12" y="-36" width="12" height="6" rx="2" fill="#8e949e" stroke="${DB_INK}" stroke-width="${sw * 0.75}"/>`;

  // Flared bezel head
  s += `<path d="M-92,-44 L-62,-26 L-62,26 L-92,44 Z" fill="#7c828c" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  s += `<path d="M-92,8 L-62,8 L-62,26 L-92,44 Z" fill="#4f555e" opacity="0.78"/>`;
  s += `<ellipse cx="-92" cy="0" rx="18" ry="44" fill="${on ? "#ffd26e" : "#b8bec8"}" stroke="${DB_INK}" stroke-width="${sw}"/>`;
  if (on) {
    s += `<ellipse cx="-95" cy="0" rx="11" ry="28" fill="#fff0b8" opacity="0.9"/>`;
  }
  s += `</g>`;
  return s;
}

// 3. Pale willow cricket bat with dark cross-taped handle
export function drawCricketBat(x, y, scale = 1, opts = {}) {
  const rot = opts.rot ?? -26;
  const sw = 3.0;
  let s = `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale)})">`;
  // Contact shadow
  s += `<ellipse cx="4" cy="22" rx="158" ry="18" fill="#160f1c" opacity="0.16"/>`;

  // Pale willow blade
  s += `<path d="M-148,-24 L26,-24 L42,-8 L42,10 L26,26 L-148,26 Q-158,26 -158,16 L-158,-14 Q-158,-24 -148,-24 Z" ` +
    `fill="#dcc28c" stroke="${DB_INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  // Center spine ridge & shaded lower bevel
  s += `<path d="M-146,2 L32,2 L26,26 L-148,26 Q-158,26 -158,16 L-158,2 Z" fill="#bfa26c" opacity="0.78"/>`;
  s += `<path d="M-148,2 L34,2" stroke="#8f7344" stroke-width="2.2" opacity="0.75"/>`;
  s += `<path d="M-138,-14 L18,-14" stroke="#efe0bc" stroke-width="4" stroke-linecap="round" opacity="0.65"/>`;

  // Handle (dark rubber cross-tape)
  s += `<rect x="42" y="-10" width="96" height="20" rx="5" fill="#231e28" stroke="${DB_INK}" stroke-width="${sw}"/>`;
  // Cross-hatch grip pattern
  for (let gx = 48; gx <= 128; gx += 14) {
    s += `<path d="M${gx},-9 L${gx + 10},9 M${gx + 10},-9 L${gx},9" stroke="#524a5e" stroke-width="2.0" opacity="0.8"/>`;
  }
  // Wooden end knob
  s += `<ellipse cx="140" cy="0" rx="9" ry="11" fill="#c7ab74" stroke="${DB_INK}" stroke-width="${sw * 0.9}"/>`;
  s += `</g>`;
  return s;
}

// 4. Veranda striped hammock wrapping stock/hammock.mjs ("sleeping" | "slashedEmpty")
export function drawVerandaHammock(a, b, opts = {}) {
  const mode = opts.mode ?? "slashedEmpty";
  const t = opts.t ?? 0;
  const k = opts.k ?? 88;
  const floor = opts.floor ?? Math.max(a[1], b[1]) + 430;
  const seat = opts.seat ?? 2.3;
  const sway = opts.sway ?? 0;

  const H = hammock(a, b, mode === "sleeping" ? 1 : 0, {
    k,
    floor,
    seat,
    sway,
    colour: "#b5483c",
    cream: "#efe6d2",
    gold: "#d8c98f",
    bandH: 0.92,
    fringe: 0.16,
  });

  if (mode === "sleeping" && opts.girl) {
    const lie = hammockLie(
      { person: opts.girl, dir: opts.dir ?? 1 },
      H,
      t,
      { head: opts.head ?? "right", cover: "#f3ebd8", gold: "#d8c98f", expr: "calm" }
    );
    return drawHammock(opts.girl, H, lie);
  }

  // slashedEmpty: striped canvas hammock cleanly ripped by 5 jagged parallel claw slashes
  const midX = (a[0] + b[0]) / 2;
  const topY = H.R(midX);
  const botY = topY + 0.96 * k;
  const slashes = [];
  for (let i = -2; i <= 2; i++) {
    const sx = midX + i * 36;
    const h = (0.78 + (i % 2 === 0 ? 0.14 : -0.02)) * k;
    const sy0 = topY + 6 + Math.abs(i) * 5;
    const sy1 = Math.min(botY + 6, sy0 + h);
    slashes.push(
      `<path d="M${q(sx + 19)},${q(sy0)} L${q(sx + 5)},${q(sy0 + h * 0.34)} ` +
      `L${q(sx - 5)},${q(sy0 + h * 0.56)} L${q(sx - 21)},${q(sy1)} ` +
      `L${q(sx - 12)},${q(sy0 + h * 0.58)} L${q(sx + 10)},${q(sy0 + h * 0.28)} Z" ` +
      `fill="#261d30" stroke="${DB_INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      // Frayed cream canvas edge highlight along each rip
      `<path d="M${q(sx + 20)},${q(sy0 + 2)} L${q(sx + 6)},${q(sy0 + h * 0.34)} L${q(sx - 19)},${q(sy1)}" ` +
      `fill="none" stroke="#efe6d2" stroke-width="2.6" opacity="0.92"/>`
    );
  }
  return H.back + H.front + slashes.join("");
}
