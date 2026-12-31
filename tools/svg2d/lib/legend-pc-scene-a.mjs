// Pesta, the plague child: SHOTS 1-13 (she asks, the house goes dark, Mom lets her in, bun, soup, the ice hands): the full pictures and their movement. Composer SA (Opus 5.6), 28 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, tools, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s, d, framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   One function per framing, FR["4A"](t, x, s, at, D): s = seconds inside the framing, D = its length, at(name, i) = the second of a shared mark inside the framing, wd(x, id, n) = the second of a word.
//   L06 is Elsa's line (lines.json, STORY.md).   Ring of layers: set back, people behind, girl (back, tools, front, hands), set front, light; one cam() round it all.
// ===================================================================
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as G from "./legend-pc-girl.mjs";
import * as PT from "./legend-pc-tools.mjs";
import * as PEO from "./legend-pc-people.mjs";
import * as RM from "./legend-pc-room.mjs";
import * as OU from "./legend-pc-out.mjs";
import * as PR from "./legend-pc-props.mjs";
import { drawTwig } from "./folklore/cast/pc-broom.mjs";
const { M, E, INK, hash, mix } = PC, V = PP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a));                                   // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;                 // full speed at once, comes to rest
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.22) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };   // [[from second, expression, (blend)], ..]
const pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const shake = (s, a, px = 8, len = 0.25) => { const q = s < a ? 0 : clamp(1 - (s - a) / len) ** 1.5; return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)]; };
const wd = (x, id, n) => x.word(id, n) - (x.f0 ?? x.t0);
const f1 = (v) => (+v).toFixed(1), rad = Math.PI / 180;
// ---------------------------------------------------------------- picture
const cam = (z, at, s, dx = 0, dy = 0) => `<g transform="${PP.push(z, at, dx, dy)}">${s}</g>`;
const op = (svg, a) => (a <= 0.004 || !svg ? "" : a > 0.996 ? svg : `<g opacity="${a.toFixed(3)}">${svg}</g>`);
const glow = (x, y, rx, ry, col, a, blend = "") => { if (a <= 0.004) return ""; const id = PC.uid("sag"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset=".55" stop-color="${col}" stop-opacity="${(a * 0.45).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
const girl = (view, o, slot = "girl") => G.girl({ ...V[view].who[slot], at: view, ...o });
const man = (who, view, slot, o) => PEO.person({ who, ...V[view].who[slot], ...o });
const LT = (R, p) => ({ from: R?.at?.fire ?? p });
// a tool turned round a point of its own handle: pivot = where the fist is, a = degrees (0 = twigs straight up, + clockwise), up / down = px from the fist to the withy ring / to the handle's end
const tool = (piv, a, up, down, k) => { const S = Math.sin(a * rad), C = Math.cos(a * rad), tie = [piv[0] + S * up, piv[1] - C * up], foot = [piv[0] - S * down, piv[1] + C * down], q = PT.handleAt(tie, foot, k, up / (up + down)), d = [piv[0] - q[0], piv[1] - q[1]]; return { tie: [tie[0] + d[0], tie[1] + d[1]], foot: [foot[0] + d[0], foot[1] + d[1]], k }; };
const moved = (T, dx, dy) => ({ ...T, tie: [T.tie[0] + dx, T.tie[1] + dy], foot: [T.foot[0] + dx, T.foot[1] + dy] });
const gripAt = (T, y) => { let a = 0, b = 1; const h = (u) => PT.handleAt(T.tie, T.foot, T.k, u), up = h(1)[1] > h(0)[1]; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if ((h(m)[1] < y) === up) a = m; else b = m; } const p = h(clamp(a - 0.015)), q = h(clamp(a + 0.015)); return { at: h(a), axis: Math.atan2(q[1] - p[1], q[0] - p[0]) / rad, pose: "grip" }; };
// light that is sucked out of a window: strands that run from [a] down into the twigs [b], u 0..1
const suck = (a, b, u, n = 9, w = 9, spread = [80, 130]) => { if (u <= 0 || u >= 1) return ""; let d = "", e = ""; for (let i = 0; i < n; i++) { const q = i / (n - 1) - 0.5, lag = 0.28 * hash(i * 3.7), h = clamp((u - lag) / 0.62), tl = clamp((u - lag - 0.22) / 0.62); if (h <= 0 || tl >= 1) continue; const A = [a[0] + q * 2 * spread[0], a[1] + (hash(i * 5.1) - 0.5) * 2 * spread[1]], B = [b[0] + q * 120, b[1] + 60 * hash(i * 2.3)], C = [lerp(A[0], B[0], 0.25) + 130 * (hash(i * 1.9) - 0.2), lerp(A[1], B[1], 0.62) + 60], P = (v) => { const g = v * v * (1.6 - 0.6 * v); return [(1 - g) ** 2 * A[0] + 2 * g * (1 - g) * C[0] + g * g * B[0], (1 - g) ** 2 * A[1] + 2 * g * (1 - g) * C[1] + g * g * B[1]]; }; const L = [], R = []; for (let j = 0; j <= 9; j++) { const v = lerp(tl, h, j / 9), p = P(v), p2 = P(v + 0.01), l = Math.hypot(p2[0] - p[0], p2[1] - p[1]) || 1, ww = w * Math.sin(Math.PI * (j + 0.05) / 9.3) * (0.6 + 0.8 * hash(i)); L.push([p[0] - (p2[1] - p[1]) / l * ww, p[1] + (p2[0] - p[0]) / l * ww]); R.push([p[0] + (p2[1] - p[1]) / l * ww, p[1] - (p2[0] - p[0]) / l * ww]); } const s = "M" + L.concat(R.reverse()).map((p) => p.map(f1).join(" ")).join("L") + "Z"; if (i % 2) d += s; else e += s; } return `<g style="mix-blend-mode:screen"><path d="${d}${e}" fill="${E.flameO}" opacity=".5" stroke="${E.flameO}" stroke-width="${w * 1.6}" stroke-opacity=".35" stroke-linejoin="round"/></g><path d="${d}" fill="${E.flame}"/><path d="${e}" fill="${E.flameL}"/>`; };
// snow thrown up by a stroke: lumps that fly out along dir and fall, u 0..1
const puffs = (x, y, u, dir = -1, n = 16, k = 1, seed = 3) => { if (u <= 0 || u >= 1) return ""; let a = "", b = ""; for (let i = 0; i < n; i++) { const v = 0.4 + 0.8 * hash(seed + i * 3.1), h = 0.3 + 0.9 * hash(seed + i * 5.3), X = x + dir * k * 330 * v * u + (hash(seed + i) - 0.5) * 210 * k, Y = y - k * 260 * h * 4 * u * (1 - u) * 0.6 + 40 * u * k, r = k * (6 + 13 * hash(seed + i * 7.7)) * (1 - 0.65 * u); const P = Array.from({ length: 6 }, (_, j) => { const q = j / 6 * 6.283 + i, rr = r * (0.75 + 0.5 * hash(i * 9 + j)); return `${f1(X + Math.cos(q) * rr * 1.2)} ${f1(Y + Math.sin(q) * rr * 0.85)}`; }).join("L"); if (i % 3) a += `M${P}Z`; else b += `M${P}Z`; } return `<path d="${a}" fill="${M.snowL}"/><path d="${b}" fill="${M.snow}"/>`; };
const breath = (x, y, k, u) => { if (u <= 0 || u >= 1) return ""; const a = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.5; return glow(x, y - 14 * u, k * (0.4 + 0.6 * u), k * (0.3 + 0.35 * u), M.white, Math.max(0, a)); };

// the warm door light over a whole figure near us: gold on the lit side, nothing on the far side
const doorLight = (x, y, rx, ry, a = 1) => glow(x, y, rx * 1.15, ry * 1.1, M.winD, 0.8 * a, "color") + glow(x, y, rx, ry, M.win, 1 * a, "overlay") + glow(x, y, rx * 0.9, ry, M.win, 0.8 * a, "soft-light") + glow(x - 40, y + 60, rx * 0.6, ry * 0.8, M.winD, 0.22 * a, "screen");
// the swept track, seen as many short broom strokes laid one over the other: every stroke a fan of twig scratches from side to side, a lip of thrown snow at its end. pts from far to near, w [far, near], u 0..1 how far it has come (the last stroke is being swept now), n strokes
const track = (pts, w, u, n = 22, seed = 5) => {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + 1); const P = (v) => { const q = clamp(v) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i, g = (j) => pts[clamp(j, 0, pts.length - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f ** 3)); };
  const base = mix(M.snow, M.snowD, 0.42), dk = mix(M.snow, M.snowD, 0.95), deep = mix(M.snowD, M.sky, 0.45), li = mix(M.snow, M.snowL, 0.55); let out = "";
  for (let i = 0; i < n; i++) {
    const e = clamp(u * n - i); if (e <= 0) break; const v = (i + 0.5) / n, W = lerp(w[0], w[1], v ** 1.25), c = P(v), c2 = P(v + 0.02), an = Math.atan2(c2[1] - c[1], c2[0] - c[0]) - Math.PI / 2, sd = i % 2 ? -1 : 1, H = W * 0.36, q = (a, b) => { const X = a * W * 0.5, Y = b * H; return [c[0] + X * Math.cos(an) - Y * Math.sin(an), c[1] + X * Math.sin(an) + Y * Math.cos(an)]; };
    const bow = (a, b, r) => q(sd * a, b + r * (0.55 * a * a - 0.3)), end = lerp(-1, 1, sm(e)), T = (a, b) => bow(Math.min(a, end), b + 0.35 * (hash(seed + i * 2.1) - 0.5) * a, 0.95), rg = [-1, -0.72, -0.4, 0, 0.4, 0.74, 1], jy = (j, s) => (hash(seed + i * 7.3 + j * 3.1 + s) - 0.5) * 0.5;
    const top = rg.map((a, j) => T(a, -0.95 + jy(j, 1))), bot = rg.map((a, j) => T(a, 1.05 + jy(j, 5))), pa = (A) => "M" + A.map((p) => p.map(f1).join(" ")).join("L") + "Z", lens = (a0, a1, b, t, r = 0) => { const A = [], B = []; for (let j = 0; j <= 6; j++) { const a = lerp(a0, Math.min(a1, Math.max(a0, end)), j / 6), h = t * Math.sin(Math.PI * (j + 0.1) / 6.2); A.push(T(a, b + r * j / 6 - h)); B.push(T(a, b + r * j / 6 + h)); } return pa(A.concat(B.reverse())); };
    let s1 = "", s2 = "", s3 = ""; for (let j = 0; j < 9; j++) { const b = -0.8 + 1.7 * (j + hash(seed + i * 5 + j)) / 9, a0 = -1 + 0.5 * hash(i * 3 + j * 7.7), a1 = 0.35 + 0.65 * hash(i * 1.3 + j * 4.1); if (a0 >= end) continue; const d = lens(a0, a1, b, 0.045 + 0.06 * hash(i + j * 2.9), 0.1); if (j % 3 === 0) s2 += d; else if (j % 3 === 1) s1 += d; else s3 += d; }
    // the lip where the stroke stops: lumps of thrown snow
    let l1 = "", l2 = ""; if (e > 0.5) for (let j = 0; j < 6; j++) { const r = W * (0.05 + 0.075 * hash(seed + i * 11 + j * 2.7)) * clamp((e - 0.5) * 2.4), p = q(sd * (1.02 + 0.16 * hash(i * 4 + j)), -1 + 2.1 * (j + 0.5 * hash(i + j)) / 6 + 0.4), bl = (x0, y0, rr) => pa(Array.from({ length: 7 }, (_, m) => { const g = m / 7 * 6.283, o = rr * (0.8 + 0.4 * hash(i * 13 + j * 5 + m)); return [x0 + Math.cos(g) * o * 1.25, y0 + Math.sin(g) * o * 0.8]; })); l1 += bl(p[0], p[1] + r * 0.35, r); l2 += bl(p[0] - r * 0.1, p[1] - r * 0.05, r * 0.8); }
    out += `<path d="${pa(top.concat(bot.reverse()))}" fill="${base}" stroke="${base}" stroke-width="${f1(W * 0.05)}" stroke-linejoin="round"/><path d="${s1}" fill="${dk}"/><path d="${s2}" fill="${deep}" opacity=".45"/><path d="${s3}" fill="${li}" opacity=".7"/><path d="${l1}" fill="${M.snowD}"/><path d="${l2}" fill="${M.snowL}"/>`;
  }
  return out;
};

// thick slanting snow behind her, hand-cut strokes that fall for ever (k1): deterministic, wraps round
const drift = (t, n = 170, skip = [], seed = 11) => { let a = "", b = ""; for (let i = 0; i < n; i++) { const z = 0.45 + 0.85 * hash(seed + i * 1.7), sp = 190 + 260 * z, H = 2100, Y = ((hash(seed + i * 3.3) * H + sp * t) % H) - 90, X = (((hash(seed + i * 7.9) * 1300 - sp * 0.3 * t) % 1300) + 1300) % 1300 - 110; let m = z; for (const [x, y, r] of skip) m *= clamp((Math.hypot(X - x, Y - y) - r) / 60); if (m < 0.2) continue; const l = 23 * m, w = 6 * m, d = `M${f1(X + l * 0.42)} ${f1(Y - l)}Q${f1(X + w * 1.1)} ${f1(Y + l * 0.1)} ${f1(X - l * 0.28)} ${f1(Y + l * 0.78)}Q${f1(X - w * 1.5)} ${f1(Y + l * 0.3)} ${f1(X + l * 0.42)} ${f1(Y - l)}Z`; if (i % 5 < 2) a += d; else b += d; } return `<path d="${b}" fill="${mix(M.snowL, M.skyL, 0.42)}"/><path d="${a}" fill="${M.snowL}"/>`; };

// the neighbours' house, black under its snow, in the six panes of a window [x, y, w, h] (13: what Elsa points at)
const deadHouse = ([x, y, w, h]) => { const id = PC.uid("sah"), bw = w * 0.045, bh = h * 0.03; let c = ""; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) c += `M${f1(x + i * w / 2 + bw)} ${f1(y + j * h / 3 + bh)}h${f1(w / 2 - 2 * bw)}v${f1(h / 3 - 2 * bh)}h${f1(-(w / 2 - 2 * bw))}Z`; const X = (u) => f1(x + u * w), Y = (v) => f1(y + v * h), q = (...p) => "M" + p.map(([a, b]) => `${X(a)} ${Y(b)}`).join("L") + "Z", dk = mix(E.black, M.glass, 0.12), sn = mix(M.glassL, "#ffffff", 0.35);
  return `<clipPath id="${id}"><path d="${c}"/></clipPath><g clip-path="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="${q([0.62, 0.18], [0.7, 0.18], [0.7, 0.36], [0.62, 0.36])}" fill="${dk}"/><path d="${q([0.17, 0.5], [0.83, 0.5], [0.83, 0.79], [0.17, 0.79])}" fill="${dk}"/><path d="${q([0.29, 0.29], [0.71, 0.27], [0.8, 0.4], [0.9, 0.53], [0.7, 0.515], [0.5, 0.54], [0.3, 0.515], [0.1, 0.54], [0.19, 0.42])}" fill="${sn}"/><path d="${q([0.12, 0.525], [0.3, 0.505], [0.5, 0.53], [0.7, 0.505], [0.88, 0.52], [0.82, 0.45], [0.5, 0.485], [0.18, 0.47])}" fill="${M.glassL}" stroke="none"/><path d="${q([0.42, 0.57], [0.54, 0.57], [0.54, 0.79], [0.42, 0.79])}" fill="${E.black}" stroke="${mix(M.woodD, E.black, 0.3)}"/><path d="${q([0.23, 0.59], [0.34, 0.59], [0.34, 0.68], [0.23, 0.68])}${q([0.64, 0.59], [0.75, 0.59], [0.75, 0.68], [0.64, 0.68])}" fill="${mix(E.black, M.glass, 0.5)}" stroke="${mix(M.woodD, E.black, 0.3)}"/><path d="${q([-0.1, 0.8], [0.2, 0.765], [0.5, 0.785], [0.8, 0.765], [1.1, 0.8], [1.1, 1.1], [-0.1, 1.1])}" fill="${sn}" stroke="none"/><path d="${q([-0.1, 0.9], [0.4, 0.86], [1.1, 0.92], [1.1, 1.1], [-0.1, 1.1])}" fill="${M.glassL}" stroke="none"/></g>`; };

// the bun of 9 and 10: a round golden loaf with a cut cross, dusted with flour. x, y = its middle, w = its width, r = turn, dim 0..1 = it goes into the dark
const loaf = ({ x, y, w, r = 0, dim = 0, clip = null }) => {
  const id = PC.uid("sal"), c0 = mix(mix(M.bunL, M.winD, 0.3), M.ochreL, 0.22), dk = (c) => mix(c, M.mawG, dim), n = 14, P = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, q = 1 + 0.035 * (hash(i * 3.1 + 2) - 0.5); return [Math.cos(a) * 50 * q, Math.sin(a) * (Math.sin(a) > 0 ? 37 : 43) * q]; }), sp = (p) => { let d = `M${f1(p[0][0])} ${f1(p[0][1])}`; for (let i = 0; i < p.length; i++) { const [a, b, c, e] = [p[(i + p.length - 1) % p.length], p[i], p[(i + 1) % p.length], p[(i + 2) % p.length]]; d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`; } return d + "Z"; }, body = sp(P), leaf = (a, b, h) => { const [ux, uy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(ux, uy), N = [-uy / l * h, ux / l * h], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3]; return `M${a[0]} ${a[1]}Q${f1(m[0] + N[0])} ${f1(m[1] + N[1])} ${b[0]} ${b[1]}Q${f1(m[0] - N[0])} ${f1(m[1] - N[1])} ${a[0]} ${a[1]}Z`; };
  let fl = ""; for (let i = 0; i < 34; i++) { const a = hash(i * 2.3) * 6.28, q = Math.sqrt(hash(i * 4.9)), o = 0.7 + 1.5 * hash(i * 7.1); fl += `M${f1(Math.cos(a) * q * 36 - 3 - o)} ${f1(Math.sin(a) * q * 25 - 11)}a${f1(o)} ${f1(o)} 0 1 0 ${f1(2 * o)} 0a${f1(o)} ${f1(o)} 0 1 0 ${f1(-2 * o)} 0Z`; }
  const cr = leaf([-31, -24], [30, 9], 13) + leaf([26, -31], [-27, 12], 13), cr2 = leaf([-26, -20], [25, 7.5], 7) + leaf([22, -26], [-23, 10], 7);
  const art = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${(w / 100).toFixed(4)})"><clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${dk(c0)}"/><g clip-path="url(#${id})"><path d="M-60 6C-34 26 20 27 60 0V60H-60Z" fill="${dk(mix(c0, M.bun, 0.62))}"/><path d="M-60 22C-30 38 24 38 60 18V60H-60Z" fill="${dk(mix(M.bun, M.bunS, 0.35))}"/><path d="${sp([[-38, -14], [-22, -31], [4, -37], [28, -28], [36, -10], [12, 2], [-20, 4]])}" fill="${dk(mix(M.linenL, c0, 0.72))}"/><path d="${fl}" fill="${dk(M.linenL)}"/></g><path d="${cr}" fill="${dk(M.bunS)}"/><path d="${cr2}" fill="${dk(mix(M.linenL, c0, 0.25))}"/><path d="${body}" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linejoin="round"/></g>`;
  if (!clip) return art; const ic = PC.uid("sam"); return `<clipPath id="${ic}"><path d="${clip}"/></clipPath><g clip-path="url(#${ic})">${art}</g>`;
};
// the black hole of her open mouth, read from the picture of her head: { d, x, y (middle), y1 } or null
const bbox = (d) => { let c = [0, 0], X = [], Y = []; for (const [, k, a] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) { const v = (a.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), n = { m: 2, l: 2, c: 6, s: 4, q: 4 }[k.toLowerCase()]; if (!n) continue; for (let i = 0; i + n <= v.length; i += n) { const p = [v[i + n - 2], v[i + n - 1]]; c = k === k.toLowerCase() ? [c[0] + p[0], c[1] + p[1]] : p; X.push(c[0]); Y.push(c[1]); } } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
const mawOf = (svg) => { const m = [...svg.matchAll(/<path d="([^"]+)" fill="([^"]+)"/g)].filter((q) => q[2] === M.mawG).map((q) => ({ d: q[1], b: bbox(q[1]) })).sort((a, b) => b.b[3] - b.b[1] - a.b[3] + a.b[1])[0]; return m ? { d: m.d, x: (m.b[0] + m.b[2]) / 2, y: (m.b[1] + m.b[3]) / 2, w: m.b[2] - m.b[0], y1: m.b[3] } : null; };

const FR = {};
// ---------------------------------------------------------------- 1 FACE0: frame 0 is the thumbnail
FR["1"] = (t, x, s, at, D) => {
  const RK = { tie: [846, 560], foot: [764, 2050], k: 492 }, sw = wd(x, "L01", "sweep,"), rk = wd(x, "L01", "rake?"), SK = [[545, 890, 330], [200, 1300, 190], [800, 1340, 150]], R = OU.out("FACE0", { t: t + 0.6, our: [960, 716], skip: SK }), ti = seg(s, at("tilt1"), D);
  const look = tk(s, [[rk - 0.06, [0, -0.25]], [rk + 0.04, [0.72, -0.3]], [rk + 0.24, [0.72, -0.3]], [rk + 0.36, [0, -0.25]]]);
  const op1 = seg(s, sw - 0.12, sw + 0.2), dn = seg(s, sw - 0.02, sw + 0.38), B0 = V.FACE0.broom, BR = { ...B0, tie: [B0.tie[0] + 105 * dn, B0.tie[1] + 30 * dn] };   // at "sweep" the hand over her opens wide and comes down: first the fingers spread, then they bend
  const g = girl("FACE0", { t, pose: "stand", rake: RK, broom: BR, expr: "sweet", talk: x.talk("L01", t), look, roll: V.FACE0.who.girl.roll - 2 * ti });
  const b = PT.broom({ ...BR, len: 2.15 + 0.25 * dn, open: 0.94 + 0.3 * op1, claw: 1 - 0.3 * op1 * (1 - dn) + 0.45 * dn, lean: 1, crawl: 0.25, light: [-60, 1500], rim: E.rimIce, t }), r = PT.rake({ ...RK, light: [-60, 1500] });
  // one big flake sails down and comes to rest on her lash, on one of the three that never melt
  const fu = clamp((s - 0.12) / 0.95), lx = g.at.eyeL[0] - 0.2 * V.FACE0.who.girl.k, ly = g.at.eyeL[1] - 0.012 * V.FACE0.who.girl.k, land = fu > 0 && s < 1.22 ? op(G.flake(lx + 150 * (1 - fu) * Math.cos(fu * 5) - 40 * (1 - fu), lerp(330, ly, fu ** 1.15), lerp(34, 21, fu), 40 * (1 - fu)), clamp(fu * 8) * clamp((1.22 - s) / 0.12)) : "";
  return cam(lerp(1, 1.12, sm(s / D)), [540, 860], R.back + glow(1020, 1560, 620, 900, M.sky, 0.6, "multiply") + drift(t + 3) + g.back + b.svg + r.svg + g.front + R.mid + glow(560, 1560, 330, 330, M.shawS, 0.75, "multiply") + doorLight(10, 1430, 600, 960, 0.85) + glow(400, 1060, 260, 260, M.win, 0.4, "soft-light") + g.hands + land + R.front + R.light);
};
// ---------------------------------------------------------------- 2 NEIGH: kind for one breath
// what stands between us and the light: nearly black, a warm thin rest of its own colours
const backlit = (svg, k = 0.34) => { const id = PC.uid("sab"); return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="${k}"/><feFuncG type="linear" slope="${(k * 0.82).toFixed(3)}"/><feFuncB type="linear" slope="${(k * 0.95).toFixed(3)}"/></feComponentTransfer></filter><g filter="url(#${id})">${svg}</g>`; };
// one picture for the end of 1 (she asks) and for 2 (the answer): only the camera steps nearer at the cut
const neigh = (t, x, z, o, roll, n) => {
  const q = V.NEIGH.shadow, c = { x: q[0] - 20, y: q[1] - 40, w: q[2] * 1.12, open: o, bend: -0.7, t, ceil: -999 }, R = OU.out("NEIGH", { t, shadows: [PT.clawShadow(c) + PT.clawShadow({ ...c, a: 0.5 })] });
  const m = man("neighbour", "NEIGH", "neighbour", { t, pose: "bendDoor", light: 1, ...n }), RK = { tie: [350, 1080], foot: [325, 2300], k: 400 };
  const g = girl("NEIGH", { t, pose: "back", roll }), b = PT.broom({ ...V.NEIGH.broom, open: 0.75, claw: 0.5, lean: 0.4, crawl: 0.3, light: [600, 1000], t });
  return cam(z, [660, 1000], R.back + m.front + m.hands + R.mid + backlit(PT.rake({ ...RK, light: [700, 900] }).svg) + g.back + backlit(b.svg, 0.42) + g.front + g.hands + R.front + R.light);
};
FR["1B"] = (t, x, s, at, D) => {
  const rk = wd(x, "L01", "rake?"), so = seg(s, rk - 0.1, rk + 0.35), WOW = { name: "kind", open: 1.22, low: 0, bi: 0.052, bo: 0.026, ba: 0.03, mo: 0.05, mr: 0.75, ms: 0.05, mw: 0.72, cheek: 0, fold: 0.2 };
  return neigh(t, x, lerp(1, 1.05, sm(s / D)), 0, -7 * seg(s, 0.1, 0.8), { u: 0, expr: { from: WOW, to: "kind", u: so }, look: [-0.5, 0.6], roll: V.NEIGH.who.neighbour.roll + 7 * (1 - so) });
};
FR["2"] = (t, x, s, at, D) => neigh(t, x, lerp(1.16, 1.22, sm(s / D)), clamp((s - at("claw2", 0)) / (at("claw2", 1) - at("claw2", 0))), -7, { u: seg(s, at("bend2"), at("bend2") + 0.75), expr: { from: "kind", to: "melt", u: seg(s, 0, 0.3) }, look: [-0.5, 0.6], talk: x.talk("L02", t) });
// ---------------------------------------------------------------- 3 SMILE: on, past where a mouth ends; the broom turns over
FR["3"] = (t, x, s, at, D) => {
  const R = OU.out("SMILE", { t }), w = G.late(clamp((s - at("wide3", 0)) / (at("wide3", 1) - at("wide3", 0)))), a0 = at("turn3", 0), a1 = at("turn3", 1), u = seg(s, a0, a1) ** 1.15, ant = -5 * seg(s, a0 - 0.2, a0 + 0.12) * (1 - seg(s, a0 + 0.12, a0 + 0.4));
  const piv = [200, 1290], T = tool(piv, lerp(-6, 176, u) + ant, lerp(800, 250, sm(u)), lerp(700, 1000, sm(u)), 560), v = Math.sin(Math.PI * u);
  const g = girl("SMILE", { t, pose: "stand", expr: { from: "sweet", to: "wide", u: w }, look: [0, -0.1], hands: { left: { at: piv, pose: "grip", axis: 95 + 26 * Math.sin(2 * Math.PI * u), over: true, elbowAt: [-0.82, 1.5] } } });
  const b = PT.broom({ ...T, open: lerp(1, 0.8, u), claw: lerp(1, 0.3, u), lean: 0.6, sway: 0.5 * v, rim: E.rimIce, crawl: 0.2, t });
  return cam(lerp(1, 1.06, sm(s / D)), [560, 900], R.back + glow(1020, 1560, 620, 900, M.sky, 0.6, "multiply") + drift(t + 3) + g.back + g.front + b.svg + R.mid + doorLight(10, 1420, 520, 900, 0.9) + g.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 4 the stroke, the crawling twigs, the dark house
FR["4A"] = (t, x, s, at, D) => {
  const s0 = at("stroke", 0), dk = at("dark", 0), cr = at("crawl4"), creep = seg(s, cr, D + 0.15), e = seg(s, s0, s0 + 0.62), v = s > s0 && s < s0 + 0.62 ? Math.sin(Math.PI * (s - s0) / 0.62) : 0, ant = seg(s, -0.1, s0) * (1 - seg(s, s0, s0 + 0.2)), X = lerp(250, -40, e) + 16 * ant, B0 = V.SWEEP.broom, T = { ...B0, tie: [B0.tie[0] + X, B0.tie[1] - 30 * v], foot: [452 + X * 0.1, 610] };
  const R = OU.out("SWEEP", { t, lights: { winR: OU.lightAt(t, x.mark("dark", 0)) } });
  const g = girl("SWEEP", { t, pose: "sweepLow", stroke: lerp(0.7, -0.7, e), broom: T, hands: { left: gripAt(T, 800), right: gripAt(T, 915) }, expr: "sweet", sway: v });
  const b = PT.broom({ ...T, floor: 1650 + 110 * creep, gap: 0, reach: 1, deep: 0.45 + 0.12 * creep, wide: 1.5 + 0.2 * creep, drag: [200 * v, 0], crawl: seg(s, cr, cr + 0.3), light: R.at.spill, t });
  const line = e > 0.02 ? track([[1090, 1560], [760, 1610], [430, 1640], [90, 1650]], [170, 230], e, 9) : "";
  // when the stroke is over three single twigs come on, one after the other, over the edge of the step towards us
  const crawlers = [[250, 1330, 214, 1800, 0], [640, 1360, 612, 1846, 0.14], [900, 1330, 962, 1806, 0.28]].map(([kx, ky, x1, y1, d], i) => { const u = seg(s, cr + d - 0.1, cr + d + 0.24); if (u <= 0) return ""; const up = Math.sin(Math.PI * u) * 70, o = Math.sign(x1 - 560) || 1, tap = 6 * Math.sin(t * 8 + i * 2) * u, G = [lerp(kx, x1, u), lerp(1560, y1, u) - up + tap], K = [lerp(kx, x1, 0.55) + 34 * o * u, lerp(1500, 1610, u) - up * 0.8], R0 = [T.tie[0] + 0.12 * (kx - T.tie[0]), T.tie[1] + 90], P = [R0, [lerp(R0[0], kx, 0.62), lerp(R0[1], ky, 0.55)], [kx, ky], K, [lerp(K[0], G[0], 0.55) + 16 * o, lerp(K[1], G[1], 0.5)], G];
    return `<ellipse cx="${f1(G[0] + 14)}" cy="${f1(lerp(1640, y1, u) + 8)}" rx="${f1(20 + 40 * u)}" ry="${f1(5 + 7 * u)}" fill="${mix(M.snowD, M.sky, 0.35)}" opacity="${(0.8 * u).toFixed(2)}"/>` + drawTwig(P, [1, 0.92, 0.84, 0.74, 0.52, 0.16].map((v) => v * 40), { fill: M.twig, dark: M.twigS, edge: mix(M.twigL, M.winL, 0.45), tip: M.twigD, ink: E.ink, lw: 5.5, light: [900, 1100], det: 2, seed: 61 + i, spurs: 1 }); }).join("");
  return cam(lerp(1.02, 1.07, sm(s / D)), [620, 1250], R.back + line + crawlers + g.back + b.svg + g.front + g.hands + puffs(lerp(700, 260, e), 1640, clamp((s - s0 - 0.12) / 0.8), -1) + suck([965, 640], [T.tie[0] + 120, 1420], clamp((s - dk + 0.12) / 0.55), 15, 5, [85, 135]) + R.mid + R.front + R.light);
};
FR["4B"] = (t, x, s, at, D) => {
  const s0 = at("stroke", 1), e = seg(s, s0, s0 + 0.55), v = s > s0 && s < s0 + 0.55 ? Math.sin(Math.PI * (s - s0) / 0.55) : 0, B0 = V.HOUSE.broom, X = lerp(70, -10, e), T = { ...B0, tie: [B0.tie[0] + 20 + X, B0.tie[1] - 8 * v], foot: [B0.foot[0] + X * 0.2, B0.foot[1]] };
  const R = OU.out("HOUSE", { t, watcher: 1, lights: { door: OU.lightAt(t, x.mark("dark", 1)), winL: OU.lightAt(t, x.mark("dark", 2)), winR: 0 }, smoke: OU.lightAt(t, x.mark("dark", 2), 0.6) });
  const p0 = V.HOUSE.who.girl, z0 = 0.62, un = ([a, c]) => [p0.x + (a - p0.x) / z0, p0.y + (c - p0.y) / z0], g = girl("HOUSE", { t, k: p0.k / z0, yaw: 180, bodyYaw: 176, pose: "back", broom: { tie: un(T.tie), foot: un(T.foot), k: T.k / z0 }, sway: v * 0.6 }), small = `<g transform="translate(${f1(p0.x * (1 - z0))} ${f1(p0.y * (1 - z0))}) scale(${z0})">${g.back}${g.front}${g.hands}</g>`, b = PT.broom({ ...T, floor: 1545, gap: 0, reach: 1, drag: [40 * v, 0], t });
  const d1 = at("dark", 1), d2 = at("dark", 2);
  return cam(lerp(1.46, 1.56, sm(s / D)), [260, 1290], R.back + track([[790, 1520], [620, 1540], [430, 1546]], [46, 56], e, 9) + b.svg + small + puffs(520, 1540, clamp((s - s0 - 0.1) / 0.7), -1, 9, 0.35) + suck([540, 1080], [560, 1500], clamp((s - d1 + 0.12) / 0.45), 8, 5, [60, 110]) + suck([282, 1020], [540, 1490], clamp((s - d2 + 0.12) / 0.5), 7, 4, [48, 52]) + R.mid + R.front + R.light);
};
// ---------------------------------------------------------------- 5 WINDOW: Elsa sees it; the girl sees her
const BW = { tie: [126, 812], foot: [168, 1640], k: 215 };   // her broom in the mirror of the panes
const glassGirl = (o) => { const p = V.WINDOW.who.girlGlass, G0 = { x: 282, y: 1000, k: 235 }, b = PT.broom({ ...BW, open: 0.8, claw: 0.5, lean: 0.5, crawl: 0.3, t: o.t }), g = G.girl({ ...p, at: "WINDOW", pose: "wave", ...G0, ...o, hands: { left: { ...gripAt(BW, 1190), over: true }, ...o.hands } }); return glow(300, 1080, 190, 230, M.skyL, 0.7) + g.back + b.svg + g.front + g.hands; };
const win = (t, x, z, c, dx, dy, el, gl) => { const R = OU.out("WINDOW", { t }), e = man("elsa", "WINDOW", "elsa", { t, pose: "handsMouth", light: 1, ...el }); return cam(z, c, R.back + e.front + e.hands + R.glass({ mirror: 1, near: seg(gl.u, 0.25, 0.9), body: glassGirl({ t, expr: { from: "sweet", to: "wide", u: seg(gl.u, 0.3, 1) }, ...gl }) }) + breath(612, 1010, 120, el.fog ?? 0) + R.front + R.light, dx, dy); };
FR["5A"] = (t, x, s, at, D) => { const h = at("hands5"), u = snap(s, h, h + 0.24); return win(t, x, lerp(1, 1.05, sm(s / D)), [600, 860], 0, 0, { u, expr: { from: "frozen", to: "horror", u: seg(s, 0, 0.3) }, look: [-0.35, 0.4], pitch: -3 * pulse(s, h, 0.3), fog: clamp((s - h - 0.35) / 1.2) }, { u: 0, hands: { right: { at: [272 + 0.47 * 235, 1000 + 2.1 * 235], pose: "flat", dir: 84 } } }); };
FR["5B"] = (t, x, s, at, D) => {
  const a = at("twist5", 0), b = at("twist5", 1), w = at("wave5"), up = seg(s, w - 0.1, w + 0.32), Z = lerp(1.2, 1.36, sm(s / 0.55));
  const q0 = [272 + 0.47 * 235, 1000 + 2.1 * 235], q1 = [272 + 0.76 * 235, 1000 + 0.2 * 235], via = [272 + 1.05 * 235, 1000 + 1.4 * 235], hp = [0, 1].map((i) => lerp(lerp(q0[i], via[i], up), lerp(via[i], q1[i], up), up));
  return win(t, x, Z, [330, 940], 0, 0, { u: 1, expr: { from: "horror", to: { name: "horror", open: 1.5 }, u: seg(s, b, b + 0.25) }, look: [-0.5, 0.45], terror: seg(s, b, b + 0.2) }, { u: clamp((s - a) / (b - a)), hands: { right: { at: hp, pose: up > 0.5 ? "wave" : "flat", dir: lerp(84, -84, up) + 15 * up * Math.sin((s - w - 0.32) * 9), spread: 0.6, curl: 0, elbowAt: [lerp(0.5, 0.66, up), 1.24] } } });
};
// ---------------------------------------------------------------- 6 LINE: nobody
FR["6"] = (t, x, s, at, D) => { const R = OU.out("LINE", { t }), u = lerp(0.62, 1, snap(s, 0.05, 0.9)); return cam(1.05, [540, 960], R.back + track([[553, 640], ...R.at.linePts.slice(1)], [34, 320], u, 24) + R.mid + R.front + R.light, 0, lerp(30, -44, sm(s / D))); };
// ---------------------------------------------------------------- 7 LATCH
FR["7"] = (t, x, s, at, D) => {
  const K = x.marks("KNOCK"), k = K.map((q) => q - x.t0), R = RM.room("LATCH", { t, knocks: [x.mark("slam7") - 0.02, ...K] }), l = at("latch7");
  let hit = pulse(s, 0, 0.3), ku = 1, sx = shake(s, 0, 10, 0.3); for (const q of k) { if (s >= q && s < q + 0.3) ku = (s - q) / 0.3; hit = Math.max(hit, pulse(s, q, 0.22)); const c = shake(s, q, 8); sx = [sx[0] + c[0], sx[1] + c[1]]; }
  const up = seg(s, k[0] + 0.12, k[0] + 0.32), no = seg(s, k[2] + 0.05, k[2] + 0.2) * (1 - seg(s, D - 0.3, D)) * Math.sin((s - k[2]) * 15);
  const m = man("mom", "LATCH", "mom", { t, pose: "latch", u: 1, hands: { L: { at: mixV([742, 905], [570, 710], seg(s, l - 0.08, l + 0.32)), z: 0.9, pose: "rest", aim: mixV([-0.72, -0.55, 0.3], [-0.93, -0.12, 0.15], seg(s, l, l + 0.32)), palm: "down", pole: [0.35, 1, 0.1], curl: 0.6 } }, expr: "warm", look: [-0.5, 0.5], roll: 8 + 2 * seg(s, l + 0.3, D), light: LT(R) });
  const e = man("elsa", "LATCH", "elsa", { t, pose: "againstDoor", u: ku, expr: ex(s, [[0, "horror"], [k[0] + 0.12, "plead"]]), tear: 0, look: tk(s, [[k[0] + 0.05, [0, 0]], [k[0] + 0.17, [0.8, -0.8]]]), headYaw: lerp(4, 26, up) + 9 * no, pitch: 9 * up, talk: x.talk("L06", t), light: LT(R) });
  return cam(lerp(1, 1.05, sm(s / D)), [540, 860], R.back + R.mid + e.front + e.hands + m.front + m.hands + R.front + R.light, sx[0], sx[1]);
};
// ---------------------------------------------------------------- 8 OPEN, COMEIN
FR["8A"] = (t, x, s, at, D) => {
  const R = RM.room("OPEN", { t }), ti = seg(s, 0.35, 0.95), g = girl("OPEN", { t, pose: "stand", expr: { from: "sweet", to: "tilt", u: ti }, look: [0.1, -0.4], roll: lerp(-2, -12, G.late(clamp((s - 0.35) / 0.9))) });
  const b = PT.broom({ ...V.OPEN.broom, open: 0.75, claw: 0.5, lean: 0.4, crawl: 0.25, rim: E.rimIce, t }), r = PT.rake({ ...V.OPEN.rake });
  return cam(lerp(1, 1.07, sm(s / D)), [530, 860], R.back + R.mid + g.back + b.svg + r.svg + g.front + g.hands + R.front + R.light);
};
FR["8B"] = (t, x, s, at, D) => {
  const p = at("pull8"), u = tk(s, [[p - 0.1, 0], [p + 0.5, 1]]), dx = lerp(-46, 0, u), dy = -10 * Math.sin(Math.PI * u), R = RM.room("COMEIN", { t }), q = V.COMEIN, B = moved(q.broom, dx + 50, dy);
  const g = girl("COMEIN", { t, x: 500 + dx, y: 880 + dy, pose: "pulledIn", broom: B, expr: { from: "still", to: "sweet", u: seg(s, p + 0.35, p + 0.75) }, look: [0.1, 0], roll: lerp(2, 10, u), sway: 0.5 * Math.sin(Math.PI * u) });
  const b = PT.broom({ ...B, open: 0.75, claw: 0.5, lean: 0.4, crawl: 0.25, sway: -0.2 * Math.sin(Math.PI * u), light: R.at.fire, t });
  const m = man("mom", "COMEIN", "mom", { t, x: 775 + dx * 0.3, pose: "kneelHug", expr: "melt", hands: { L: { at: [395 + dx, 1105 + dy], z: -0.4, pose: "relax", aim: [-0.85, 0.3, 0.2], palm: [0.4, 0, -0.9], pole: [0, 1, -0.3], over: true, curl: 0.5 }, R: { at: [405 + dx, 1290 + dy], z: -0.5, pose: "relax", aim: [-0.85, 0.15, 0.2], palm: [0.4, 0, -0.9], pole: [0.2, 1, 0], over: true, curl: 0.5 } }, light: LT(R) });
  return cam(lerp(1.02, 1.08, sm(s / D)), [520, 820], R.back + R.mid + g.back + b.svg + g.front + g.hands + m.front + m.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 9 BUN: the broom sinks, the bun stops it
FR["9"] = (t, x, s, at, D) => {
  const a = at("sink9", 0), b1 = at("sink9", 1), h = at("bun9") + 0.1, q = V.BUN, sink = seg(s, a, b1 + 0.25) * (s < h ? 1 : 1), stop = seg(s, a, h + 0.0), S = s < h ? stop * 0.92 : 0.92 - 0.3 * tk(s, [[h, 0], [h + 0.18, 1], [h + 0.5, 0.75]]);
  const dy = lerp(-230, 6, S), B = moved(q.broom, 0, dy), R = RM.room("BUN", { t }), wait = V.BUN.who.girl;
  const u = tk(s, [[h - 0.42, 0.1], [h - 0.2, 0.02], [h + 0.04, 1.0]], (v) => v * v * (2.4 - 1.4 * v)), inM = s >= h, away = seg(s, h + 0.2, h + 0.62);
  const g = girl("BUN", { t, pose: "holdBroom", broom: B, expr: ex(s, [[0, "tilt"], [a - 0.05, "ask"], [h, "still", 0.1]], 0.2), talk: s < h ? x.talk("L08", t) : 0, look: tk(s, [[h, [0.1, -0.1]], [h + 0.2, [0.85, 0.1]]]), roll: tk(s, [[0, 0], [a, -9], [h - 0.02, -9], [h + 0.06, -15], [h + 0.5, -6]]), hands: { left: { ...gripAt(B, q.broom.tie[1] - 185 + dy), over: true } } });
  const b = PT.broom({ ...B, open: 0.8, claw: 0.1, reach: 0.25 + 0.75 * S, floor: q.floor, gap: 30, under: S, light: R.at.fire, crawl: 0.35 * S, shiver: 0.3 * S * (s < h ? 1 : 0), t });
  const e = man("elsa", "BUN", "elsa", { t, pose: "pushBun", u, hands: { L: { at: mixV(mixV([612, 1330], [q.ehand[0] + 12, q.ehand[1]], u), [668, 1190], away), z: 0.6, pose: away > 0.4 ? "flat" : "relax", aim: mixV([-0.97, -0.2, 0.1], [-0.66, -0.7, 0.25], away), palm: mixV([-0.4, 0.1, -0.9], [-0.55, 0.1, 0.8], away), pole: [0.1, 1, 0.1], curl: lerp(0.5, 0.15, away), spread: 0.7 * away }, R: { at: [lerp(985, 975, u), 1605], z: 0.2, pose: "relax", aim: [-0.2, 0.95, 0.15], palm: [-1, 0, 0.2], pole: [0.8, 0.5, -0.2], curl: 0.4 } }, expr: ex(s, [[0, "dread"], [h - 0.12, "shout"], [h + 0.9, "brave", 0.3]], 0.12), look: tk(s, [[0, [-0.8, 0]], [a + 0.12, [-0.8, 0]], [a + 0.24, [-0.8, 0.9]], [h - 0.55, [-0.8, 0.9]], [h - 0.42, [-0.9, 0]], [h + 0.45, [-0.9, 0]], [h + 0.55, [-0.8, 0.9]], [h + 0.85, [-0.8, 0.9]], [h + 0.95, [-0.9, 0]]]), talk: x.talk("L09", t), light: LT(R) });
  const hand = e.at.handL ?? q.ehand, bp = [hand[0] - 88, hand[1] - 28], mth = g.at.mouth, B2 = inM ? [mth[0] + 30, mth[1] + 8] : bp;
  const c = shake(s, h + 0.02, 8);
  return cam(lerp(1, 1.05, sm(s / D)), [470, 1000], R.back + R.mid + PT.gapLight({ x: 210, y: q.floor, w: 760, gap: 30, a: 0.35 + 0.65 * S }) + g.back + b.svg + g.front + g.hands + e.front + loaf({ x: B2[0], y: B2[1], w: 132, r: -8 }) + e.hands + R.front + R.light, c[0], c[1]);
};
// ---------------------------------------------------------------- 10 JAW
const jaw = (t, s, x, z, c, go, el, bun = null) => {
  const R = RM.room("JAW", { t }), q = V.JAW, m = man("mom", "JAW", "momBack", { t, pose: "backPot", light: LT(R) }), g = girl("JAW", { t, pose: "stool", ...go }), e = man("elsa", "JAW", "elsa", { t, pose: "tableFrozen", light: LT(R), ...el });
  const b = PT.broom({ ...q.broom, open: 0.7, claw: 0.6, crawl: 0.25, light: R.at.fire, t });
  return cam(z, c, R.back + b.svg + m.front + m.hands + R.mid + e.front + g.back + g.front + (bun ? bun(g, q.who.girl.k) : "") + g.hands + e.hands + R.front + R.light);
};
FR["10A"] = (t, x, s, at, D) => {
  const a = at("jaw10", 0), b = at("jaw10", 1), gu = at("gulp10");
  // it hangs at her lips, then the hole takes it in, whole
  const J = Math.max(0, seg(s, a, b - 0.05) - seg(s, gu - 0.2, gu + 0.1)), v = seg(s, b - 0.05, b + 0.17), dn = seg(s, b + 0.11, b + 0.36), bun = (g, k) => { const m = g.at.mouth, h = mawOf(g.back + g.front), p0 = [m[0] + 0.1 * k, m[1] + (0.03 + 0.12 * J) * k]; if (dn >= 1) return ""; if (!h) return loaf({ x: p0[0], y: p0[1], w: 0.38 * k, r: -8 }); const p = [lerp(p0[0], h.x, v), lerp(lerp(p0[1], h.y, v), h.y1 + 0.1 * k, dn)], w = lerp(0.38 * k, Math.min(0.2 * k, h.w * 1.25), v); return loaf({ x: p[0], y: p[1], w, r: -8 - 14 * v, dim: 0.35 * v + 0.55 * dn, clip: v > 0.8 ? h.d : null }); };
  return jaw(t, s, x, lerp(1, 1.06, sm(s / D)), [440, 930], { jaw: J, bun: s < gu - 0.12 ? undefined : tk(s, [[gu - 0.12, 0.46], [gu + 0.85, 1]], (q) => q), look: [0.35, -0.1], roll: tk(s, [[a, 0], [b, -5], [gu, -5], [gu + 0.3, 0]]), expr: { from: "still", to: "sweet", u: seg(s, gu + 0.5, gu + 0.8) } }, { expr: "horror", look: tk(s, [[gu, [-0.85, 0]], [gu + 0.7, [-0.85, 0.35]]]), idle: 0.4 }, bun);
};
FR["10B"] = (t, x, s, at, D) => {
  const a = at("smile10"), no = seg(s, 0.5, 0.6) * (1 - seg(s, 1.0, 1.15)) * Math.sin((s - 0.5) * 17);
  return jaw(t, s, x, lerp(1.32, 1.38, sm(s / D)), [520, 830], { expr: { from: "still", to: "kind", u: seg(s, a - 0.1, a + 0.25) }, look: [0.6, 0], roll: lerp(0, -8, G.late(clamp((s - a) / 0.8))) }, { expr: "dread", look: tk(s, [[0.05, [-0.3, -0.9]], [0.28, [-0.3, -0.9]], [0.38, [-0.9, 0]]]), headYaw: 5 * no - 43, idle: 0.5 });
};
// ---------------------------------------------------------------- 11 FACE: the twigs walk along the wall
const feeler = (R, P, w, t, light) => drawTwig(P, [1, 0.9, 0.78, 0.62, 0.44, 0.12].map((v) => v * w), { fill: M.twig, dark: M.twigS, edge: mix(M.twigL, E.flameL, 0.62), tip: mix(M.twigD, M.twigL, 0.5), ink: E.ink, lw: 5, light, det: 2, seed: 41, spurs: 1 });
const face = (t, x, z, c, s, go) => {
  const F = x.marks("feel11").map((q) => q), R = RM.room("FACE", { t }), q = V.FACE; let n = 0, lift = 0; F.forEach((m) => { n += sm((t - m) / 0.55); lift += Math.sin(Math.PI * clamp((t - m) / 0.55)); });
  const g = girl("FACE", { t, pose: "bust", ...go }), b = PT.broom({ ...q.broom, open: 0.75, claw: 0.7, lean: -0.5 - 0.1 * n, crawl: 0, light: R.at.fire, t }), r = PT.rake({ ...q.rake, light: R.at.fire });
  const tip = tk(n, [[0, [752, 470]], [1, [668, 500]], [2, [564, 528]], [3, [456, 546]]], (v) => v), T = [tip[0], tip[1] - 46 * lift + 3 * Math.sin(t * 2.1)], root = [q.broom.tie[0] - 10, q.broom.tie[1] - 60];
  const P = [root, [lerp(root[0], T[0], 0.12) + 12, root[1] - 150], [lerp(root[0], T[0], 0.34), root[1] - 262 - 30 * lift], [lerp(root[0], T[0], 0.62), Math.min(root[1], T[1]) - 150 - 26 * lift], [lerp(root[0], T[0], 0.86), T[1] - 112 - 8 * lift], T];
  return cam(z, c, R.back + r.svg + b.svg + feeler(R, P, 40, t, R.at.fire) + R.mid + g.back + g.front + g.hands + R.front + R.light);
};
FR["11A"] = (t, x, s, at, D) => face(t, x, lerp(1, 1.06, sm(s / D)), [500, 860], s, { expr: { from: "sweet", to: "tilt", u: seg(s, 0.5, 1.4) }, look: tk(s, [[0.5, [0.05, -0.1]], [0.8, [-0.35, -0.35]], [2.2, [-0.35, -0.35]], [2.5, [0.05, -0.1]]]), roll: lerp(-5, -11, G.late(clamp((s - 0.4) / 1.6))) });
FR["11B"] = (t, x, s, at, D) => { const c = Math.sin(Math.PI * clamp((s - wd(x, "L11", "polite") + 0.05) / 0.8)); return face(t, x, lerp(1.26, 1.32, sm(s / D)), [480, 840], s, { expr: { from: "tilt", to: "kind", u: seg(s, 0, 0.3) }, look: [0, -0.35 * c], pitch: 12 * c, y: V.FACE.who.girl.y + 16 * c, roll: lerp(-11, -5, seg(s, 0, 0.5)) }); };
// ---------------------------------------------------------------- 12 ASK, SPOON
FR["12A"] = (t, x, s, at, D) => {
  const st = at("stop12"), ft = Math.min(t, x.mark("stop12") + 0.05), R = RM.room("ASK", { t: ft, fire: lerp(1, 0.5, snap(s, st, st + 0.12)) });
  const g = girl("ASK", { t: ft, pose: "side", expr: { from: "tilt", to: "ask", u: seg(s, st - 0.2, st) }, talk: x.talk("L12", t), look: [0.4, -0.2], roll: lerp(-4, -12, G.late(clamp((s + 0.1) / 0.45))) });
  const e = man("elsa", "ASK", "elsa", { t: s < st ? t : ft, pose: "bust", expr: ex(s, [[0, "calm"], [st + 0.02, "frozen", 0.12], [st + 0.75, "dread", 0.2]]), blink: s > st ? 0 : undefined, look: tk(s, [[st + 0.4, [0.1, 0.05]], [st + 0.5, [-0.95, 0]]]), idle: s < st ? 1 : 0, talk: 0, light: LT(R) });
  return cam(lerp(1, 1.08, sm(s / D)), [600, 880], R.back + R.mid + g.back + g.front + g.hands + e.front + e.hands + R.front + R.light);
};
FR["12B"] = (t, x, s, at, D) => {
  const br = at("breath12"), R = RM.room("SPOON", { t, fire: lerp(0.5, 1, seg(s, 0, 0.5)) }), q = V.SPOON, gv = snap(s, 0.25, 0.75), rch = seg(s, 0.72, 1.18), take = seg(s, 1.42, 2.1), back = seg(s, 1.3, 1.95);
  // her hand gives the spoon at the child's chest, two black hands close round it below hers, then hers goes home to her lap
  const dG = [-0.55, 0.835], H1 = [548, 1222], H = back > 0 ? mixV(H1, [815, 1360], back) : mixV([640, 1190], H1, gv), on = (d) => [H1[0] + dG[0] * d, H1[1] + dG[1] * d], hR = take > 0 ? mixV(on(74), [512, 1412], take) : mixV([520, 1440], on(74), rch), hL = take > 0 ? mixV(on(150), [454, 1378], take) : mixV([410, 1430], on(150), rch);
  const e = man("elsa", "SPOON", "elsa", { t, pose: "bust", x: 880, y: 1290 + 16 * seg(s, br, br + 0.4), k: 310, yaw: -44, roll: -4 * seg(s, br, br + 0.5), expr: ex(s, [[0, "frozen"], [br, "relief", 0.3]]), look: tk(s, [[br, [-0.8, -0.2]], [br + 0.3, [-0.2, 0.3]]]), light: LT(R) });
  const m = man("mom", "SPOON", "mom", { t, x: 690, pose: "giveSpoon", u: 1, hands: { L: { at: H, z: lerp(0.9, 0.6, back), pose: back > 0.35 ? "rest" : "fist", aim: mixV([-0.72, 0.6, 0.25], [-0.2, 0.9, 0.3], back), palm: [0.3, 0.3, 0.8], pole: [0.5, 0.9, -0.2] } }, expr: ex(s, [[0, "warm"], [0.7, "melt", 0.3], [1.9, "warm", 0.3]]), look: [-0.7, 0.7], talk: x.talk("L13", t), pitch: 5 * Math.sin(Math.PI * clamp((s - 0.85) / 0.7)), light: LT(R) });
  const g = girl("SPOON", { t, pose: "spoon", hands: { right: { at: hR, pose: "grip", axis: 118 + 20 * take, over: true }, left: { at: hL, pose: "grip", axis: 118 + 20 * take, over: true } }, expr: ex(s, [[0, "ask"], [0.75, "sweet", 0.25]]), talk: x.talk("L12", t), look: [0.6, -0.5], roll: -8 });
  const P0 = take > 0 ? hR : mixV(H, on(0), clamp(rch * 4)), dN = [hL[0] - hR[0], hL[1] - hR[1]], dl = Math.hypot(...dN), dir = take > 0 ? mixV(dG, dN.map((v) => v / dl), take) : dG, up = take > 0 ? 164 : 90, dn = 420 - up;
  const sp = PR.spoon({ from: [P0[0] - dir[0] * up, P0[1] - dir[1] * up], to: [P0[0] + dir[0] * dn, P0[1] + dir[1] * dn], w: 22 });
  return cam(lerp(1, 1.05, sm(s / D)), [560, 900], R.back + R.mid + m.front + g.back + g.front + sp + g.hands + m.hands + e.front + e.hands + breath(e.at.mouth[0] - 70, e.at.mouth[1] + 10, 80, clamp((s - br) / 0.9)) + R.front + R.light);
};
// ---------------------------------------------------------------- 13 PULL, HANDS13
FR["13A"] = (t, x, s, at, D) => {
  const p = at("point13"), th = snap(s, p + 0.42, p + 0.72), tug = pulse(s, p, 0.16) + pulse(s, p + 0.24, 0.16) + 0.8 * pulse(s, wd(x, "L14", "all"), 0.2) + 0.8 * pulse(s, wd(x, "L14", "dead!"), 0.2), M0 = wd(x, "L15", 0), R = RM.room("PULL", { t }), q = V.PULL, el = { ...q.who.elsa, x: 640 };
  const fol = seg(s, p + 0.8, p + 1.3) * (1 - seg(s, M0 - 0.25, M0 + 0.3));
  const m = man("mom", "PULL", "mom", { t, x: q.who.mom.x + 128 - 8 * tug, pose: "window", hands: { L: { at: [928, 1262], z: 1.0, pose: "rest", aim: [0.85, 0.12, 0.2], palm: [0, 0, -1], pole: [-0.9, 0.6, 0] }, R: { at: [984, 1238], z: 1.1, pose: "rest", aim: [-0.85, 0.12, 0.2], palm: [0, 0, -1], swing: 28 } }, expr: ex(s, [[0, "soft"], [M0 - 0.1, "warm", 0.3], [wd(x, "L15", "Look") - 0.35, "melt", 0.3]]), headYaw: lerp(-26, -52, fol), look: tk(s, [[p + 0.7, [-0.4, 0.6]], [p + 1.0, [-0.9, 0]], [M0 - 0.3, [-0.9, 0]], [M0, [-0.2, 0.8]], [M0 + 1.0, [-0.2, 0.8]], [M0 + 1.15, [0.6, 0.7]]]), talk: x.talk("L15", t), light: LT(R) });
  const L0 = [el.x - 0.42 * el.k, el.y + 1.98 * el.k], L1 = [178, 868], LV = [215, 1330], LP = mixV(mixV(L0, LV, th), mixV(LV, L1, th), th);   // the arm hangs, then swings out to the side and up: the elbow never crosses her body
  const e = man("elsa", "PULL", "elsa", { t, x: el.x, pose: "pullPoint", pull: clamp(tug), expr: ex(s, [[0, "plead"], [p + 0.45, "shout"], [M0 - 0.1, "plead", 0.2]]), tear: 0.1, talk: x.talk("L14", t), headYaw: tk(s, [[p + 0.4, 40], [p + 0.65, -14], [p + 1.5, -14], [p + 1.75, 36]]), look: tk(s, [[p + 0.38, [0.8, -0.5]], [p + 0.5, [-0.9, 0]], [p + 1.5, [-0.9, 0]], [p + 1.65, [0.8, -0.5]]]), lean: -3 * th, hands: { L: { at: LP, z: lerp(0.3, -0.55, th), pose: th > 0.25 ? "point" : "relax", aim: th < 0.5 ? mixV([-0.15, 0.98, 0.1], [-0.95, 0.3, 0], th * 2) : mixV([-0.95, 0.3, 0], [-0.9, -0.42, -0.05], th * 2 - 1), palm: "down", pole: mixV([0.25, 0.3, -1], [-0.2, 1, 0.2], clamp(th * 2.5)) } }, light: LT(R) });
  const zz = seg(s, p + 0.35, p + 0.9) * (1 - seg(s, M0 - 0.35, M0 + 0.25)); return cam(lerp(1.02, 1.1, zz) + 0.03 * sm(s / D), [lerp(560, 60, zz), lerp(760, 700, zz)], R.back + deadHouse(R.at.window) + OU.snowfall(t, { layer: "mid", n: 9, box: [R.at.window[0], R.at.window[1], R.at.window[0] + R.at.window[2], R.at.window[1] + R.at.window[3]], k: 0.6 }) + R.mid + m.front + m.hands + e.front + e.hands + R.front + R.light);
};
FR["13B"] = (t, x, s, at, D) => {
  const R = RM.room("HANDS13", { t }), H = G.spoonHands({ t, hands: [[404, 942, 236], [578, 1138, 236]], stir: t * 0.5, fireAt: V.HANDS13.fireAt });
  return cam(lerp(1.02, 1.1, sm(s / D)), [520, 1060], R.back + glow(260, 1500, 700, 900, M.win, 0.5, "soft-light") + H.back + H.front + R.mid + R.front + PR.steam({ x: 560, y: 1420, h: 760, w: 420, t: t + 3, a: 0.4 }) + R.light);
};

// ---------------------------------------------------------------- the door to the board
const BY = { 1: { FACE0: "1", ASK0: "1B" }, 4: { SWEEP: "4A", HOUSE: "4B" }, 5: { A: "5A", B: "5B" }, 8: { OPEN: "8A", COMEIN: "8B" }, 10: { A: "10A", B: "10B" }, 11: { A: "11A", B: "11B" }, 12: { ASK: "12A", SPOON: "12B" }, 13: { PULL: "13A", HANDS13: "13B" } };
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export function draw(shot, t, x) {
  PEO.resetIds(); const id = BY[shot]?.[x.framing] ?? String(shot), a = x.f0 ?? x.t0, b = x.f1 ?? x.t1;
  return FR[id](t, x, t - a, (n, i = 0) => x.mark(n, i) - a, b - a);
}
