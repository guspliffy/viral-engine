// The bowl of rings: SHOTS 1-12 (the ring falls, her own voice, the friar, the corridor, the hand that burns, the last curtain): the full pictures and their movement. Composer SA (Opus 5.6), 27 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s, d, framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   One function per framing, FR["3B"](t, x, s): s = seconds inside the framing; at(name, i) = the second of a shared mark inside the framing.
// ===================================================================
import * as BR from "./legend-br-look.mjs";
import * as BP from "./legend-br-plan.mjs";
import * as PP from "./legend-br-people.mjs";
import * as PR from "./legend-br-props.mjs";
import * as HO from "./legend-br-house.mjs";
import * as BB from "./legend-br-beast.mjs";
import { head, curve, brush, fillP } from "./folklore/cast/br-heads.mjs";
const { M, E, INK, hash, mix } = BR, V = BP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a));                                            // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;                          // full speed at once, comes to rest
const rush = (s, a, b) => clamp((s - a) / (b - a)) ** 2;                                    // gathers speed
const unsm = (q) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(q)) / 3);                              // sm() backwards: even steps out of a part that eases by itself
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.22) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: clamp((s - K[i][0]) / (K[i][2] ?? d)) }; };      // [[from second, expression, (blend)], ..]
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const shake = (s, a, px = 8, len = 0.25) => { const q = s < a ? 0 : clamp(1 - (s - a) / len) ** 1.5; return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)]; };
const lagBy = (L, k) => (q) => ({ x: -L * k / 0.08 * q, y: 0, roll: 0 });                       // loose hair blown L head heights to screen right (at most .16)
const f1 = (v) => (+v).toFixed(1);
// ---------------------------------------------------------------- picture
const cam = (z, at, s, dx = 0, dy = 0) => `<g transform="${BP.push(z, at, dx, dy)}">${s}</g>`;
const man = (who, view, slot, o) => PP.person({ who, ...V[view].who[slot], ...o });
const tint = (svg, col) => svg.replace(/(fill|stroke|stop-color)="#[0-9a-fA-F]{6}"/g, `$1="${col}"`);              // a figure as one flat dark shape
const op = (svg, a) => (a <= 0.004 ? "" : a > 0.996 ? svg : `<g opacity="${a.toFixed(3)}">${svg}</g>`);
const clipR = (x, y, w, h, svg) => { const id = BR.uid("sac"); return `<clipPath id="${id}"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const clipP = (d, svg) => { const id = BR.uid("sap"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const pool = (x, y, rx, ry, col, a, blend = "") => { if (a <= 0.004) return ""; const id = BR.uid("sag"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset=".55" stop-color="${col}" stop-opacity="${(a * 0.55).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
const veil = (a, x = 540, y = 960, r0 = 0.25, r = 1300) => { if (a <= 0.004) return ""; const id = BR.uid("sav"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"><stop offset="${r0}" stop-color="${M.black}" stop-opacity="0"/><stop offset="${Math.min(1, r0 + 0.4)}" stop-color="${M.black}" stop-opacity="${a.toFixed(3)}"/></radialGradient><rect x="-200" y="-200" width="1480" height="2320" fill="url(#${id})"/>`; };   // the dark round a lit place
const star = (x, y, r, a, rot = 0) => { if (a <= 0.02) return ""; const R = r * (0.4 + 0.6 * a), q = R * 0.13; let d = ""; for (let i = 0; i < 4; i++) { const A = rot + i * Math.PI / 2, B = A + Math.PI / 4, l = i % 2 ? 0.7 : 1; d += `${i ? "L" : "M"}${f1(x + Math.cos(A) * R * l)} ${f1(y + Math.sin(A) * R * l)}L${f1(x + Math.cos(B) * q)} ${f1(y + Math.sin(B) * q)}`; } return `<path d="${d}Z" fill="${E.glint}" stroke="${M.goldD}" stroke-width="${f1(R * 0.035)}"/>`; };
const rays = (x, y, r, a, n = 7, a0 = -2.7, a1 = -0.4) => { if (a <= 0.02) return ""; let d = ""; for (let i = 0; i < n; i++) { const A = lerp(a0, a1, i / (n - 1)), l = r * (0.32 + 0.16 * (i % 2)); d += `M${f1(x + Math.cos(A) * r)} ${f1(y + Math.sin(A) * r)}L${f1(x + Math.cos(A) * (r + l * a))} ${f1(y + Math.sin(A) * (r + l * a))}`; } return `<path d="${d}" fill="none" stroke="${M.goldL}" stroke-width="${f1(r * 0.07)}" stroke-linecap="round"/>`; };
const splash = (x, y, k, u) => { if (u <= 0 || u >= 1) return ""; let s = `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(k * (0.2 + 0.5 * u))}" ry="${f1(k * (0.05 + 0.1 * u))}" fill="none" stroke="${E.wet}" stroke-width="${f1(k * 0.03 * (1 - u) + 1)}" opacity="${(0.8 * (1 - u)).toFixed(2)}"/>`; for (let i = 0; i < 8; i++) { const q = (i - 3.5) / 3.5, h = 0.5 + 0.5 * hash(i * 3.1), X = x + q * k * 0.75 * u, Y = y - k * (0.75 * h * 4 * u * (1 - u)) * (1.2 - Math.abs(q)), r = k * 0.045 * (1 - 0.5 * u) * (0.7 + h); s += `<path d="M${f1(X)} ${f1(Y - r * 1.8)}Q${f1(X + r)} ${f1(Y)} ${f1(X)} ${f1(Y + r)}Q${f1(X - r)} ${f1(Y)} ${f1(X)} ${f1(Y - r * 1.8)}z" fill="${E.wetL}" opacity="${(1 - u * 0.6).toFixed(2)}"/>`; } return s; };
const noGroup = (svg, open, put) => { const i = svg.indexOf(open); if (i < 0) throw new Error(`scene a: no group ${open}`); const R = /<g[ >]|<\/g>/g; R.lastIndex = i + open.length; let n = 1, m; while (n && (m = R.exec(svg))) n += m[0] === "</g>" ? -1 : 1; return svg.slice(0, i) + put + svg.slice(R.lastIndex); };   // one group out, another picture in
const grin = (x, y, w, rot = 0) => `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})" d="M${f1(-w / 2)} ${f1(-w * 0.1)}Q${f1(-w * 0.12)} ${f1(w * 0.36)} ${f1(w / 2)} ${f1(-w * 0.2)}Q${f1(w * 0.02)} ${f1(w * 0.7)} ${f1(-w / 2)} ${f1(-w * 0.1)}z" fill="${M.smile}"/>`;
// an old hand that just looks out of a sleeve far too long: one shape, a thumb, resting downwards
const mitt = ([x, y], w, g, rot) => { const q = (a, b) => `${f1(a * w * g)} ${f1(b * w)}`, d = `M${q(-0.42, -0.1)}C${q(-0.5, 0.3)} ${q(-0.44, 0.62)} ${q(-0.33, 0.66)}C${q(-0.24, 0.69)} ${q(-0.2, 0.62)} ${q(-0.17, 0.6)}C${q(-0.14, 0.78)} ${q(0.04, 0.78)} ${q(0.07, 0.6)}C${q(0.1, 0.72)} ${q(0.25, 0.68)} ${q(0.26, 0.5)}C${q(0.3, 0.42)} ${q(0.36, 0.44)} ${q(0.42, 0.4)}C${q(0.54, 0.3)} ${q(0.5, 0)} ${q(0.4, -0.12)}C${q(0.2, -0.3)} ${q(-0.25, -0.3)} ${q(-0.42, -0.1)}z`; return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})"><path d="${d}" fill="${M.oldskin}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M${q(-0.38, -0.08)}C${q(-0.2, -0.24)} ${q(0.2, -0.24)} ${q(0.37, -0.09)}C${q(0.2, 0.1)} ${q(-0.2, 0.12)} ${q(-0.38, -0.08)}z" fill="${M.oldskinS}"/></g>`; };
const nicheWomen = (H, f) => (H.at.niche ?? []).map((q, i) => { if (!q || !(q.k > 26)) return ""; const o = f(i, q); return o ? PR.clipTo(q.clip, BB.pale({ x: q.x, y: q.y, k: q.k, seed: i + 1, far: q.k < 130, t: 0, ...o }).svg) : ""; }).join("");
const HANDW = (o) => BB.paleHand({ sleeve: "gown", owner: "niche" + (o.id ?? 0), ...o }).svg;

const FR = {};
// ---------------------------------------------------------------- 1 THRESH: frame 0 is the thumbnail
FR["1"] = (t, x, s, at) => {
  const c = at("clink"), hit = pulse(s, c, 0.4), [px, py, w] = [...V.THRESH.ringLand, 112], u = s < c ? lerp(0.62 * 0.5, 0.62, s / c) : lerp(0.62, 1, clamp((s - c) / 0.34)), late = seg(s, c + 0.08, c + 0.4);
  const H = HO.house("THRESH", { t, bowl: { rattle: hit * 0.6 } });
  const b = man("bride", "THRESH", "brideDark", { t, pose: "atSleeve", armLen: 0.66, hands: { L: { at: [388, 812], z: 0.95, pose: "relax", aim: [-0.93, 0.16, 0.1], palm: "down", pole: [0.8, 0.8, 0.1], curl: 0.35, spread: 0.8 } }, dark: 1, headYaw: -52 - 5 * late, roll: 6 + 2 * late });
  const m = man("matteo", "THRESH", "matteo", { t, pose: "dropRing", armLen: 0.76, hands: { L: { pole: [-0.95, 0.5, 0.25] } }, u: 1, expr: "happy", pitch: -10, blink: 0 });
  const r = PR.ringDrop({ from: [535, 1085], to: [px, py], u, w });
  return cam(lerp(1, 1.04, sm(s / x.d)), [540, 1230], H.back + b.front + grin(b.at.mouth[0] + 10, b.at.mouth[1] - 12, 92 + 16 * late, 2 - 4 * late) + m.front + H.mid + m.hands + b.hands + H.front + rays(r.at.x, r.at.y, 84, 1 - seg(s, c, c + 0.2)) + r.svg + star(px, py - 30, 90, hit, 0.3) + H.light);
};
// ---------------------------------------------------------------- 2 the bowl, then straight down
FR["2A"] = (t, x, s, at) => {
  const w = 190, b0 = at("boots", 0), b1 = at("boots", 1), H = HO.house("BOWL", { t }), go = seg(s, b0 - 0.35, b1 + 0.25), step = lerp(0.1, 0.62, seg(s, b0 - 0.3, b0 + 0.02)) + lerp(0, 0.5, seg(s, b1 - 0.4, b1)) + 0.2 * seg(s, b1 + 0.05, x.f1 - x.f0 + 0.3);
  const f = { yaw: 176, idle: 0.4 }, m = PP.person({ who: "matteo", x: lerp(600, 625, go), k: lerp(322, 214, go), floor: lerp(935, 772, go), t, pose: "walk", step, ...f, hands: { L: { free: true }, R: { free: true } } });
  const b = PP.person({ who: "bride", x: lerp(800, 742, go), k: lerp(250, 176, go), floor: lerp(826, 742, go), t, pose: "walk", step: step + 0.4, dark: 1, ...f });
  const [lx, ly] = V.BOWL.ringLand, r = PR.ringSpin({ x: lx, y: ly, w, u: clamp((t - x.mark("spin", 0)) / (x.mark("spin", 1) - x.mark("spin", 0))), glint: undefined });
  return cam(lerp(1, 1.05, sm(s / (x.f1 - x.f0))), [560, 960], H.back + PR.clipTo(H.at.arch, b.front + b.hands + pool(700, 560, 620, 520, M.black, 0.4) + m.front + m.hands + pool(620, 300, 640, 420, M.black, 0.4)) + H.mid + H.front + r.svg + star(r.at.x + 60, r.at.y - 40, 80, pulse(s, at("spin", 1), 0.5), 0.3) + H.light);
};
FR["2B"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, H = HO.house("TOP", { t }), [lx, ly] = V.TOP.ringLand, r = PR.ringSpin({ x: lx, y: ly, w: 210, el: 72, u: lerp(0.86, 1, snap(s, 0, 0.45)) }), g = clamp((t - x.mark("shadow2", 0)) / (x.mark("shadow2", 1) - x.mark("shadow2", 0)));
  // her hand comes in over the upper edge, comes to rest a finger's width above the gold and feels its way along the newest ring; it never touches. In screen px (the limb checks read them)
  const z = lerp(1.5, 1.58, s / d), fe = seg(g, 0.4, 0.62), go = snap(g, -0.08, 0.5), wv = g * 1.45 * 6.2832, slide = fe * Math.sin((g - 0.45) * 7.2), hand = (dx, dy, owner) => BB.paleHand({ x: lerp(960, 735, go) - 46 * slide + dx, y: lerp(-620, 600, go) + 16 * slide + dy, w: lerp(300, 262, go), dir: lerp(104, 113, go) + 5 * slide, from: [lerp(1180, 1010, go) + dx, lerp(-1620, -330, go) + dy], bend: 0.05, sleeve: "gown", sleeveTo: 0.5, curls: [0, 1, 2, 3, 0].map((i) => 0.12 + 0.1 * (1 - go) + fe * (0.1 + 0.12 * Math.sin(wv * 1.5 - i * 1.1))), spread: 0.95, flip: -1, len: 1.05, t, owner });
  const gap = lerp(190, 62, go) + 8 * fe * Math.sin(wv), sh = op(tint(hand(gap * 0.8, gap, "shadow2").svg.replace(/<use href="[^"]*" fill="url\(#brgr\d+\)"\/>/g, ""), M.black), 0.6), real = hand(0, 0, "hand2").svg;
  const gl = [[418, 800, 0.35], [735, 1150, 0.75], [455, 1175, 1.1], [lx, ly - 60, 0.05]].map(([a, b, q], i) => star(a, b, i === 3 ? 62 : 46, pulse(s, q, 0.45, 0.12), 0.2 + i)).join("");
  return `<g transform="rotate(${f1(lerp(-1.5, 1.5, s / d))} 540 960)">${cam(z, [560, 985], H.back + H.mid + H.front + r.svg + gl)}${sh}${real}${cam(z, [560, 985], H.light)}</g>`;
};
// ---------------------------------------------------------------- 3 the one who waits inside, dark at the right edge; she runs at us; her hand in the rings, the fingers on the rim
// the one who waits, from behind, close to us at the right edge: long hair down her back, an ear, a bare thin shoulder, the cold light of the night on her left side; she leans in round the edge, so her body slants away to the right and the edge of the arch stays free for the hand. x, y = head centre, k = head height, tilt = the head (and the hair with it) towards the night
const waits = ({ x, y, k, tilt, t }) => {
  const W = 0.02 * k, R = tilt * Math.PI / 180, cold = "#93aee6", skin = mix(M.pale, M.gownS, 0.5), skinS = mix(M.paleS, M.shade, 0.4), g = mix(M.gownS, M.shade, 0.42), gS = mix(M.gownS, M.shade, 0.7), hair = mix(M.hairM, M.shade, 0.2), hl = mix(M.hairML, M.gownS, 0.3);
  const B = ([a, b]) => [x + (a + 0.42 * Math.max(0, b - 1.0)) * k, y + b * k], H1 = ([a, b]) => { const q = R * (1 - sm((b - 0.35) / 1.5)), c = Math.cos(q), n = Math.sin(q), v = b - 0.6, w = clamp((b - 0.5) / 2) * (0.03 * Math.sin(t * 1.1 + b * 2.2)); return B([a * c - v * n + w, 0.6 + a * n + v * c]); };
  const solid = (d, f, inner = "") => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${f1(W * 1.6)}" stroke-linejoin="round"/>` + (inner ? clipP(d, inner) : "");
  const rim = (P, F, w = 1) => brush(P.map(F), P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.15 : 1) * W * w), cold);
  // neck and shoulder, then the gown that hangs from the shoulder
  const sh = curve([[-0.13, 0.2], [-0.15, 0.55], [-0.27, 0.74], [-0.45, 0.82], [-0.56, 0.95], [-0.6, 1.25], [0.6, 1.3], [0.6, 0.2]].map(B), [0, 5, 6, 7]);
  const go = curve([[-0.28, 1.04], [-0.45, 0.97], [-0.575, 0.98], [-0.63, 1.3], [-0.62, 1.8], [-0.53, 2.35], [-0.55, 3], [-0.62, 4], [0.9, 4], [0.9, 1.25], [0.1, 1.2]].map(B), [2, 7, 8, 9]);
  let o = solid(sh, skin, fillP(curve([[-0.02, 0.3], [-0.06, 0.6], [-0.2, 0.86], [-0.42, 0.96], [-0.5, 1.4], [0.7, 1.4], [0.7, 0.3]].map(B), [0, 4, 5, 6]), skinS) + brush([[-0.2, 0.93], [-0.3, 0.9], [-0.4, 0.93]].map(B), [1, 5, 1], mix(skinS, INK, 0.4)));
  o += solid(go, g, fillP(curve([[-0.36, 1.0], [-0.44, 1.5], [-0.4, 2.3], [-0.42, 3], [-0.46, 4.1], [1, 4.1], [1, 1]].map(B), [0, 4, 5, 6]), gS) + [[-0.5, 1.2, -0.46, 2.3], [-0.42, 2.45, -0.5, 3.6], [-0.3, 2.5, -0.33, 3.8]].map(([a, b, c, e]) => brush([[a, b], [(a + c) / 2 + 0.03, (b + e) / 2], [c, e]].map(B), [1, W * 0.9, 1], INK)).join("") + brush([[-0.3, 1.09], [-0.46, 1.02], [-0.6, 1.03]].map(B), [W, W, W], mix(M.gown, M.shade, 0.35)));
  o += rim([[-0.17, 0.6], [-0.28, 0.77], [-0.45, 0.85], [-0.545, 0.96]], B) + rim([[-0.565, 1.02], [-0.61, 1.3], [-0.6, 1.8], [-0.51, 2.35], [-0.53, 3], [-0.59, 3.8]], B);
  // the ear looks out of the hair
  const ear = curve([[-0.3, -0.1], [-0.4, -0.13], [-0.465, -0.07], [-0.455, 0.05], [-0.4, 0.15], [-0.3, 0.17]].map(H1), [0, 5]);
  o += solid(ear, skin, brush([[-0.34, -0.06], [-0.41, -0.07], [-0.41, 0.04], [-0.36, 0.1]].map(H1), [1, W, W, 1], skinS)) + rim([[-0.36, -0.115], [-0.44, -0.08], [-0.435, 0.04], [-0.4, 0.12]], H1, 0.8);
  // hair: the crown smooth, down the back in loose waves that end in single points
  const L = [[0.05, -0.55], [-0.18, -0.525], [-0.335, -0.4], [-0.405, -0.2], [-0.375, 0.02], [-0.345, 0.25], [-0.3, 0.48], [-0.325, 0.78], [-0.27, 1.08], [-0.33, 1.42], [-0.27, 1.76], [-0.36, 2.2]], hd = curve([...L, [-0.22, 1.98], [-0.2, 2.5], [-0.09, 2.1], [-0.03, 2.65], [0.08, 2.15], [0.2, 2.6], [0.6, 2.2], [0.6, -0.4]].map(H1), [11, 12, 13, 14, 15, 16, 17, 18, 19]);
  const strand = (q, a, e, c, w) => { const P = []; for (let i = 0; i <= 8; i++) { const b = lerp(a, e, i / 8); P.push([q * (b < 0 ? 0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - (b / 0.56) ** 2)) : 1) + 0.03 * Math.sin(b * 6 + q * 9) * clamp(b + 0.3), b]); } return brush(P.map(H1), P.map((_, i) => W * w * Math.sin(Math.PI * clamp(i / 8, 0.06, 0.94))), c); };
  o += solid(hd, hair, [[-0.3, -0.42, 0.5], [-0.22, -0.48, 1.5], [-0.13, -0.5, 0.9], [-0.03, -0.52, 1.9], [0.08, -0.5, 1.2], [-0.25, 0.5, 1.7], [-0.17, 0.9, 2.2], [-0.08, 1.2, 2.4]].map(([q, a, e], i) => strand(q, a, e, hl, i % 3 ? 0.7 : 1.1)).join(""));
  const lock = [[-0.33, 0.12], [-0.37, 0.42], [-0.34, 0.72], [-0.43, 1.05], [-0.4, 1.4], [-0.47, 1.72]];
  o += brush(lock.map(H1), [2, 5.4, 6, 5.4, 4.2, 0.6].map((v) => v * W), INK) + brush(lock.map(H1), [0.6, 3.6, 4.3, 3.8, 2.6, 0.2].map((v) => v * W), hair);
  return o + rim([[-0.12, -0.52], [-0.3, -0.42], [-0.38, -0.2], [-0.36, -0.1]], H1, 1.2) + rim(lock.map(([a, b], i) => [a - 0.025 - (i === 5 ? -0.02 : 0), b]), H1, 0.7);
};
FR["3A"] = (t, x, s) => {
  const d = x.f1 - x.f0, H = HO.house("OUTLOOK", { t }), a = d - 0.72, u = clamp(s / a), z = lerp(1, 0.34, u ** 0.9), k = 100 / z + 16 * seg(s, a, d - 0.1), down = seg(s, a - 0.05, a + 0.42), step = s * 1.75 - 0.35 * down * (s - a + 0.05), hor = 860, fl = hor + 4.4 * k, X = tk(s, [[0, 690], [a * 0.55, 610], [a, 515], [d, 505]], (q) => q), Y = fl - lerp(lerp(5.9, 5.35, u), 4.7, down) * k - 12 * pulse(s, a + 0.36, 0.3);
  const ph = step * 6.2832, out = seg(u, 0.45, 0.8), arm = (g) => { const sw = Math.sin(ph) * g, run = [X + g * (0.86 - 0.16 * sw) * k, Y + (1.78 - 0.42 * sw) * k], fw = [X + g * 0.74 * k, Y + (1.36 - 0.1 * sw) * k], lay = [540 + g * 158, 1262]; return { at: mixV(mixV(run, fw, out), lay, down), z: lerp(lerp(0.75 + 0.35 * sw, 1.35, out), 1.2, down), pose: "relax", aim: mixV(mixV([-g * 0.35, -0.55 * sw - 0.2, 0.75], [-g * 0.15, 0.1, 1], out), [-g * 0.45, 0.65, 0.5], down), palm: "down", pole: mixV([g * 0.4, 1, -0.15], [g * 0.55, 0.8, -0.35], down), swing: 12 }; };
  const c = man("caterina", "OUTLOOK", "caterina", { t, hands: { L: arm(-1), R: arm(1) }, x: X, y: Y, k, yaw: lerp(-8, 2, u), pose: "runAt", step, expr: "run", wet: 1, pitch: lerp(-4, 14, down), look: [0, lerp(0.2, 0.8, down)], blink: 0 });
  let sp = ""; for (let i = 0; i < 9; i++) { const ts = i * 0.2857 + 0.1, q = clamp(ts / a), kk = 100 / lerp(1, 0.34, q ** 0.9), xx = tk(ts, [[0, 690], [a * 0.55, 610], [a, 515]], (v) => v); if (ts < a) sp += splash(xx + (i % 2 ? 1 : -1) * kk * 0.35, hor + 4.4 * kk, kk, (s - ts) / 0.34); }
  sp += splash(330, 1430, 240, (s - a - 0.12) / 0.5) + splash(720, 1430, 240, (s - a - 0.15) / 0.5);
  const cut = H.at.cam.pt(0, 10, -46)[1], jo = shake(s, a + 0.3, 6);
  // she never notices: the head leans in very slowly, the fingers close round the edge of the arch one after another; at the end they let go, on their way to the bowl (3B)
  const le = sm(s / d), waiter = waits({ x: lerp(1112, 1092, le), y: lerp(590, 622, le), k: 430, tilt: lerp(2, -13, le), t }), come = seg(s, -0.15, 0.95), off = seg(s, d - 0.42, d), cl = (i) => lerp(0.25, 0.8, seg(s, 0.3 + i * 0.2, 0.75 + i * 0.2)) * (1 - 0.3 * off);
  const grip = BB.paleHand({ x: lerp(1029, 1022, come) + 8 * off, y: lerp(1330, 1412, off), w: 138, dir: lerp(-122, -114, off), from: [1060, 2010], bend: 0.05, sleeve: "gown", sleeveTo: 0.5, curls: [...[3, 2, 1, 0].map(cl), 0.95], spread: 0.28, flip: -1, t, owner: "wait3" }).svg;
  return cam(lerp(1, 1.05, sm(s / d)), [540, 1050], H.back + PR.clipTo(H.at.arch, pool(560, 820, 760, 760, M.skyL, 0.72) + pool(540, 1330, 700, 200, E.wet, 0.35) + clipR(-200, -200, 1480, cut + 200, c.front + sp)) + H.mid + H.front + c.hands + H.light, ...jo) + waiter + grip;
};
const dig = (t, x, { u, z, ry = 0.24, creep = 0, touch = 0, expr, look, pitch = 14, dx = 0, dy = 0, sh = [0, 0], glow = 0, blink, path = null }) => {
  const gap = [470, 1090], H = HO.house("DIG", { t, bowl: { gap } }), c = man("caterina", "DIG", "caterina", { t, pose: "bendBowl", u, expr, wet: 1, pitch, look, blink, x: 500 + dx, y: 640 + dy }), h = BB.creepFingers({ rim: V.DIG.bowl, u: creep, touch, t, ry });
  const hd = c.at.handL ?? [470, 1040];
  return cam(z, [540, 1010], H.back + c.front + H.mid + c.hands + pool(hd[0], hd[1] + 10, 190, 150, E.pool, 0.5 * glow, "screen") + H.front + H.light + (path && Math.hypot(...path) > 0.5 ? `<g transform="translate(${f1(path[0])} ${f1(path[1])})">${h.front}</g>` : h.front), ...sh);
};
FR["3B"] = (t, x, s, at) => {
  const di = at("digIn"), ring = x.word("L02", "ring") - x.f0, cr = at("creep", 0), warm = x.word("L02", "warm.") - x.f0, up = seg(s, ring + 0.25, ring + 0.65);
  const u = tk(s, [[0, 0.3], [di + 0.2, 0.42], [ring - 0.1, 0.45], [ring + 0.12, 0.56]]), cu = tk(s, [[cr, 0], [warm - 0.06, 0.78], [warm + 0.28, 0.93]], (q) => q);
  return dig(t, x, { u, z: lerp(1, 1.04, sm(s / (x.f1 - x.f0))), creep: cu, ry: lerp(0.32, 0.27, cu), expr: ex(s, [[0, "run"], [ring + 0.2, "listen", 0.3]]), pitch: lerp(14, 2, up), look: [0, lerp(0.9, -0.05, up)], glow: 0.35 + 0.65 * seg(s, ring - 0.1, ring + 0.2), dy: 4 * hz(s, 1.4), blink: up > 0 ? 0 : undefined });
};
FR["4"] = (t, x, s, at) => {
  const l = at("lift4"), to = at("touch4"), je = at("jerk4"), u = tk(s, [[l, 0.56], [l + 0.34, 1]]), hit = clamp((s - to + 0.1) / 0.1), jq = clamp((s - je) / 0.1), touch = s < to ? 0.28 * unsm(hit) : s < je ? 0.28 + 0.02 * (s - to) / (je - to) : jq < 1 ? 0.3 + 0.07 * unsm(jq) : Math.min(1, 0.37 + (s - je - 0.1) * 1.05), fl = snap(s, je + 0.03, je + 0.2);
  return dig(t, x, { u, z: lerp(1.12, 1.16, sm(s / x.d)), creep: 0.93 + 0.07 * seg(s, 0, to - 0.2), ry: lerp(0.27, 0.1, hit), touch, path: [30 * Math.sin(Math.PI * jq) + 26 * snap(s, je + 0.1, je + 0.45), 34 * Math.sin(Math.PI * clamp((s - to + 0.3) / 0.2)) * -1 - 70 * Math.sin(Math.PI * jq) + 34 * snap(s, je + 0.1, je + 0.45)], expr: ex(s, [[0, "listen"], [je, "shock", 0.12]]), pitch: lerp(2, 10, seg(s, to - 0.1, to + 0.1)) - 8 * fl, look: [lerp(0, 0.5, seg(s, to - 0.12, to)), lerp(0, 0.8, seg(s, to - 0.12, to))], glow: 0.6, dy: -26 * fl, dx: -14 * fl, sh: shake(s, je, 9), blink: 0 });
};
// ---------------------------------------------------------------- 5 the dark speaks with her voice
FR["5A"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, sp = at("smile5"), go = seg(s, sp - 1.0, sp - 0.05), H = HO.house("INTO", { t }), c = man("caterina", "INTO", "caterina", { t, pose: "behindNear", wet: 1, x: 215 + 6 * hz(s, 0.5), headYaw: 168 - 10 * seg(s, 0.2, 0.6) });
  const g = BB.pale({ x: lerp(1270, 770, go), y: 770, k: 300, yaw: -14, seed: 1, t, smile: seg(s, sp - 0.04, sp + 0.26), tilt: -4 + 5 * seg(s, sp, d), dark: 0.86 });
  return cam(lerp(1, 1.07, sm(s / d)), [770, 860], H.back + PR.clipTo(H.at.arch, op(g.svg, 1) + pool(770, 1500, 520, 640, M.black, 0.85)) + H.mid + H.front + H.light + c.front + c.hands);
};
FR["5B"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, th = at("throat"), u = seg(s, th - 0.1, th + 0.42), H = HO.house("THROAT", { t }), hy = lerp(620, 0, u) + 5 * hz(s, 0.55), sayW = clamp(seg(s, 0.12, 0.2) * (1 - seg(s, 0.56, 0.66))) * (0.2 + 0.14 * hz(s, 3.4));
  const c = man("caterina", "THROAT", "caterina", { t, legs: false, expr: ex(s, [[0, "listen"], [0.35, "dread", 0.5]]), wet: 1, talk: sayW, look: [0.25, -0.05], blink: 0, roll: -2 * seg(s, 0.3, d), hands: { L: { free: true }, R: { free: true } } });
  return cam(lerp(1, 1.06, sm(s / d)), [530, 900], H.back + H.mid + c.front + c.hands + PP.throatHand({ x: 535 - 60 * (1 - u), y: 1520 + hy, k: 260 }).svg + H.front + H.light);
};
// ---------------------------------------------------------------- 6 the friar
FR["6A"] = (t, x, s, at) => {
  const p = at("pull6"), q = snap(s, p, p + 0.42), sw = q + 0.16 * Math.sin((s - p) * 9) * Math.exp(-(s - p) * 3.2) * (s > p ? 1 : 0), fl = pulse(s, p, 0.55, 0.05), dx = lerp(60, 0, sw), H = HO.house("FRIAR", { t, candleAt: [560 + dx, 1050], flick: 1 });
  const c = man("caterina", "FRIAR", "caterina", { t, x: 330 + lerp(100, 0, sw), pose: "pulled", hands: { L: { at: [330 + lerp(100, 0, sw) - 20, 1395], z: 0.9, pose: "fist", aim: [0.75, -0.3, 0.4], palm: [0, 0.2, -1], swing: 30 } }, expr: "shock", wet: 1, roll: lerp(12, 0, sw), lean: lerp(11, 0, sw), look: [0.8, 0], blink: 0 });
  const f = man("friar", "FRIAR", "friar", { t, x: 740 + lerp(66, 0, sw), pose: "pull", expr: "urgent", lean: lerp(-4, 0, sw), talk: x.talk("L05", t), hands: { L: { at: [526 + 86 * (1 - sw), 1290], z: 0.98, pose: "relax", curl: 0.55, spread: 0.12, aim: [-0.95, 0.12, 0.05], palm: [0, 0.1, -1], pole: [0.3, 1, 0.1], swing: 24 }, R: { at: [668 + lerp(66, 0, sw), 1046], z: 1.05, pose: "grip", aim: [-0.35, -0.85, 0.25], palm: [-0.6, 0.1, 0.75], swing: 30, pole: [1, 0.7, 0.1], held: (o, k) => PR.candle({ x: o[0], y: o[1] - 0.62 * k, h: 1.0 * k, holder: "", t, flick: 1 - 0.45 * fl, lean: 4.2 * fl }).svg } } });
  return cam(lerp(1, 1.05, sm(s / (x.f1 - x.f0))), [560, 800], H.back + H.mid + H.front + c.front + c.hands + f.front + f.hands + H.light, ...shake(s, p, 8));
};
FR["6B"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, g = at("ringLight", 0), y = tk(s, [[0, 620], [g, 800], [g + 0.7, 830], [d - 0.1, 1010]]), X = tk(s, [[0, 1240], [g, 760], [d, 720]]), a = seg(s, g - 0.35, g + 0.05), H = HO.house("TWORINGS", { t, candleAt: [X, y] }), fall = seg(s, d - 0.75, d - 0.1);
  const h = PP.twoRings({ glow: [pulse(s, g, 0.9, 0.12) + 0.45 * a * (1 - 0.4 * fall), 0], t }), at0 = h.at.hers, at1 = h.at.his, big = PR.ring({ x: at1[0] - 14, y: at1[1] + 4, w: 236, tilt: 52, spin: -14, glint: 0.5 * fall }), two = noGroup(h.svg, `<g transform="translate(${PR.rnd(at1[0])} ${PR.rnd(at1[1])})rotate(-8)">`, `<ellipse cx="${f1(at1[0] - 4)}" cy="${f1(at1[1] + 34)}" rx="128" ry="82" fill="${M.skinS}" opacity=".6"/>` + big);
  return cam(lerp(1.02, 1.08, sm(s / d)), [500, 1000], H.back + H.mid + two + H.front + veil(lerp(0.74, 0.62, fall) * a, lerp(at0[0] + 60, at1[0] + 40, fall * 0.55), lerp(at0[1], at1[1], 0.12 + fall * 0.5), lerp(0.16, 0.3, fall), 900) + pool(at1[0], at1[1], 340, 280, E.pool, 0.5 * a * (0.25 + 0.75 * fall), "screen") + star(at1[0] - 96, at1[1] - 34, 110, pulse(s, d - 0.55, 0.6, 0.1), 0.1) + pool(at0[0], at0[1], 330, 300, E.pool, 0.55 * a * (1 - 0.35 * fall), "screen") + star(at0[0], at0[1] - 20, 120, pulse(s, g, 0.6, 0.08), 0.25) + H.light);
};
FR["6C"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, g = at("ringLight", 1), a = seg(s, g - 0.3, g + 0.1), up = seg(s, g + 0.28, g + 0.55), H = HO.house("FRIARNEAR", { t, candleAt: [250, 1180] });
  const f = man("friar", "FRIARNEAR", "friar", { t, expr: ex(s, [[0, "urgent"], [g, "resigned", 0.35]]), talk: x.talk("L05", t), look: [lerp(-0.75, -0.55, up), lerp(0.9, 0.0, up)], pitch: lerp(12, 3, up), blink: 0, hands: { L: { at: [262, 1390], z: 1.0, pose: "grip", aim: [-0.25, -0.9, 0.3], palm: [0.5, 0, -0.8], swing: 26, held: (o, k) => PR.candle({ x: o[0], y: o[1] - 0.5 * k, h: 0.78 * k, holder: "", t }).svg }, R: { free: true } } });
  const fx = 560 + 34 * hz(s, 0.8), fy = lerp(1160, 900, a);
  return cam(lerp(1, 1.06, sm(s / d)), [560, 860], H.back + H.mid + f.front + f.hands + H.front + pool(fx, fy, 200, 150, M.goldL, 0.62 * a, "soft-light") + pool(fx + 20, fy + 30, 110, 74, M.goldL, 0.42 * a, "screen") + H.light);
};
// ---------------------------------------------------------------- 7 the corridor of women
FR["7A"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, H = HO.house("CORR", { t }), T = [0, 2, 4, 1, 3, 4], order = [0, 2, 4, 1, 3, 4];       // niche 0-2 left near..far, 3-5 right near..far
  void T; const w = [2, 5, 1, 4, 0, 3].map((i) => { const q = H.at.niche[i], g = i < 3 ? 1 : -1; const u = seg(s, at("heads7", order[i]) - 0.12, at("heads7", order[i]) + 0.3); return BB.pale({ x: q.x + g * q.k * (q.k > 150 ? 0.32 : 0.24), y: q.y, k: q.k, far: q.k < 100, yaw: g * 128, turn: u, smile: u, dark: 0.1, tilt: g * 6 * u, seed: [2, 4, 5, 8, 6, 3][i], t }).svg; }).join("");
  const f = man("friar", "CORR", "friarBack", { t, y: 1090, x: 1000, pose: "shoulder", talk: 0 });
  return cam(lerp(1, 1.08, sm(s / d)), [500, 800], H.back + H.mid + w + H.front + H.light) + cam(lerp(1, 1.14, sm(s / d)), [500, 800], f.front + f.hands);
};
FR["7B"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, tu = at("turn7"), u = seg(s, tu, tu + 0.62), pl = seg(s, tu + 0.5, tu + 0.72) * (1 - seg(s, tu + 1.32, tu + 1.56)), H = HO.house("WOMAN", { t }), W = V.WOMAN.woman, g = BB.pale({ ...W, yaw: lerp(-78, -72, u), turn: u, smile: seg(s, tu + 0.25, tu + 0.7), tilt: 5 * seg(s, tu + 0.4, d), seed: 1, t });
  const h = pl > 0.01 ? head({ who: "caterina", x: W.x, y: W.y, k: W.k * 0.98, yaw: 0, roll: 5 * seg(s, tu + 0.4, d), t, expr: "calm" }) : null;
  const crown = h ? op(`<g>${tint(h.back + h.front, M.shade).replace(/stroke="#[0-9a-f]{6}"/g, `stroke="${M.hairML}"`)}</g>` + `<ellipse cx="${W.x}" cy="${W.y + 30}" rx="${W.k * 0.3}" ry="${W.k * 0.42}" fill="${M.shade}"/>` + `<path d="M${W.x - 62} ${W.y + 128}Q${W.x} ${W.y + 200} ${W.x + 72} ${W.y + 122}Q${W.x + 6} ${W.y + 168} ${W.x - 62} ${W.y + 128}z" fill="${M.smile}"/>`, pl) : "";
  return cam(lerp(1, 1.08, sm(s / d)), [540, 830], H.back + PR.clipTo(H.at.niche?.[0]?.clip ?? H.at.arch, g.svg + crown) + H.mid + H.front + H.light);
};
// ---------------------------------------------------------------- 8 over the bowl
// her near leg as it comes over the bowl: thigh under the gathered skirt, a pale stocking, one clear boot in profile (toes to screen left). T(x, y) in head heights round the hip
const leg8 = ({ hip, k, knee, ank, rot, fist, waist }) => {
  const w = 0.026 * k, R = rot * Math.PI / 180, B = (u, v) => [ank[0] + (-u * Math.cos(R) + v * Math.sin(R)) * k, ank[1] - (u * Math.sin(R) + v * Math.cos(R)) * k], ink = (d, f, lw = 1) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${f1(w * 1.7 * lw)}" stroke-linejoin="round"/>`, inside = (d, q) => clipP(d, q), mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const boot = curve([[-0.15, 0.46], [0, 0.44], [0.15, 0.47], [0.125, 0.16], [0.2, 0.03], [0.42, -0.04], [0.53, -0.13], [0.52, -0.2], [0.14, -0.2], [0.02, -0.17], [-0.17, -0.2], [-0.175, -0.08], [-0.13, 0.14]].map((q) => B(...q)), [0, 2, 7, 10]), sole = curve([[-0.18, -0.17], [0.0, -0.15], [0.16, -0.18], [0.54, -0.18], [0.53, -0.255], [0.16, -0.25], [0.03, -0.215], [0.01, -0.31], [-0.17, -0.31]].map((q) => B(...q)), [0, 3, 4, 7, 8]), top = B(0, 0.4), dir = Math.atan2(knee[1] - top[1], knee[0] - top[0]), nx = -Math.sin(dir), ny = Math.cos(dir), wd = (p, a) => [[p[0] + nx * a * k, p[1] + ny * a * k], [p[0] - nx * a * k, p[1] - ny * a * k]];
  const [s0, s1] = wd(top, 0.105), [m0, m1] = wd(mixP(top, knee, 0.45), 0.15), [k0, k1] = wd(knee, 0.17), shin = curve([s0, m0, k0, k1, m1, s1], [0, 2, 3, 5]), stock = mix(M.bride, M.skinS, 0.35), stockS = mix(M.brideS, M.skinS, 0.6);
  let o = ink(shin, stock) + inside(shin, fillP(curve([s0, m0, k0, mixP(k0, k1, 0.42), mixP(m0, m1, 0.36), mixP(s0, s1, 0.34)], [0, 2, 3, 5]), stockS) + [0.12, 0.3].map((q) => brush([mixP(s0, k0, q), mixP(mixP(s0, k0, q + 0.03), mixP(s1, k1, q + 0.03), 0.5), mixP(s1, k1, q)], [0.2, 1, 0.2].map((v) => v * w * 0.7), stockS)).join(""));
  o += ink(sole, mix(M.boot, INK, 0.65)) + ink(boot, M.boot) + inside(boot, fillP(curve([[-0.2, 0.5], [-0.05, 0.5], [-0.06, 0.12], [0.02, -0.06], [0.3, -0.14], [0.6, -0.14], [0.6, -0.4], [-0.3, -0.4]].map((q) => B(...q)), [0, 1, 5, 6, 7]), mix(M.boot, INK, 0.38)) + brush([[0.09, 0.4], [0.07, 0.2], [0.14, 0.07], [0.3, 0.0]].map((q) => B(...q)), [0.2, 1, 1, 0.2].map((v) => v * w * 1.2), M.bootL)) + [0.34, 0.24, 0.14].map((v) => brush([B(-0.1, v + 0.02), B(0.02, v - 0.02), B(0.13, v + 0.02)], [0.4, 1, 0.4].map((q) => q * w * 0.8), INK)).join("") + brush([B(-0.15, 0.38), B(0, 0.36), B(0.15, 0.39)], [0.8, 1, 0.8].map((q) => q * w), mix(M.boot, INK, 0.5)) + [[0.36, -0.1, 0.03], [0.2, -0.12, 0.022], [-0.08, -0.08, 0.026], [0.45, -0.13, 0.02]].map(([a, b, r]) => { const q = B(a, b); return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(r * k)}" ry="${f1(r * k * 0.7)}" fill="${M.mud}"/>`; }).join("");
  // the skirt: over the thigh to the knee, hem under it, the rest pulled up into her fist
  const [wl, wr] = waist, e0 = [knee[0] - 0.24 * k, knee[1] + 0.12 * k], e1 = [knee[0] - 0.02 * k, knee[1] + 0.23 * k], e2 = [knee[0] + 0.24 * k, knee[1] + 0.2 * k], lo = mixP(e2, fist, 0.5), P = [wl, [lerp(wl[0], knee[0], 0.62) - 0.12 * k, lerp(wl[1], knee[1], 0.55) - 0.1 * k], [knee[0] - 0.19 * k, knee[1] - 0.12 * k], e0, e1, e2, [lo[0], lo[1] + 0.17 * k], [fist[0] - 0.04 * k, fist[1] + 0.14 * k], [fist[0] + 0.06 * k, fist[1] - 0.04 * k], wr], sk = curve(P, [0, 3, 5, 7, 8, 9]);
  const lin = curve([e0, e1, e2, [knee[0] + 0.05 * k, knee[1] + 0.2 * k]], [0, 2]);
  const fold = (a, b, c, W, li) => { const Q = [0, 0.25, 0.5, 0.75, 1].map((u) => mixP(mixP(a, b, u), mixP(b, c, u), u)); return brush(Q.map(([x, y]) => [x + W * 0.3 * k, y + W * 0.25 * k]), [0.15, 0.8, 1, 0.9, 0.5].map((v) => v * W * k), M.dressS) + brush(Q, [0.2, 1, 1, 0.8, 0.3].map((v) => v * w * 0.8), mix(M.dressS, INK, 0.6)) + (li ? brush(Q.map(([x, y]) => [x - W * 0.45 * k, y - W * 0.3 * k]), [0.1, 0.7, 1, 0.7, 0.1].map((v) => v * W * 0.4 * k), M.dressL) : ""); };
  const wm = (u) => mixP(wl, wr, u), skirt = ink(sk, M.dress) + inside(sk, fillP(curve([[lerp(knee[0], fist[0], 0.35), wl[1] - 0.1 * k], [knee[0] + 0.16 * k, knee[1] + 0.1 * k], e2, [e2[0], e2[1] + 0.3 * k], [fist[0] + 0.2 * k, fist[1] + 0.4 * k], [fist[0] - 0.05 * k, fist[1] - 0.1 * k]], [0, 2, 3, 4]), M.dressS, 0.55) + fold(wm(0.2), mixP(wm(0.1), knee, 0.6), [knee[0] - 0.1 * k, knee[1] + 0.2 * k], 0.1, 1) + fold(wm(0.42), [knee[0] + 0.12 * k, knee[1] - 0.02 * k], [knee[0] + 0.1 * k, knee[1] + 0.3 * k], 0.1, 1) + [[0.0, 0.16], [0.3, 0.2], [0.62, 0.16]].map(([u, W]) => fold([fist[0], fist[1] + 0.02 * k], mixP(mixP(wm(0.6), e2, u), fist, 0.4), mixP(mixP(wm(0.45), [e2[0] + 0.1 * k, e2[1] + 0.05 * k], u + 0.25), fist, 0.05), W * 0.55, 1)).join(""));
  return o.replace(/^/, `<path d="${lin}" fill="${mix(M.dressS, INK, 0.45)}" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/>`) + skirt;
};
FR["8"] = (t, x, s, at) => {
  const te = at("tear8"), st = at("step8"), ro = at("rock8"), ca = at("catch8"), lo = at("look8"), rock = s < ro ? 0 : tk(s, [[ro, 0], [ro + 0.09, 1], [ro + 0.2, 0.2], [ro + 0.31, -1], [ca - 0.01, 0.95], [ca + 0.13, -0.4], [ca + 0.26, 0.16], [ca + 0.36, 0]]), H = HO.house("INSIDE", { t, bowl: { rock, rattle: clamp(Math.abs(rock) * 0.8) } });
  const t1 = pulse(s, te, 0.4), k = 270, v = clamp((s - st + 0.14) / (ro - st + 0.14)), dn1 = snap(s, ro, ro + 0.12), up = seg(v, 0, 0.55), land = ro + 0.08, thru = land + 0.0333, on = s >= land, over = s >= thru, out = clamp((s - thru) / 0.21) ** 1.4;   // on: one frame with the foot down on our side, she is out of the arch, still behind the bowl
  // behind the bowl she gathers her skirt and swings the near leg over it; when it comes down on our side she is through and gone past us, lower left
  const X = 420 - 44 * snap(s, te, te + 0.25) - 60 * seg(v, 0.1, 1) - 70 * dn1 - (on ? 22 : 0), Y = 660 - 128 * up + 30 * dn1 + (on ? 26 : 0), hip = [X + 0.02 * k, Y + 2.42 * k], fist = [X + 0.62 * k, lerp(Y + 2.3 * k, Y + 2.02 * k, seg(v, 0, 0.4))];
  let body = "", leg = "", legIn = false, past = "";
  if (!over) {
    const c = man("caterina", "INSIDE", "caterina", { t, pose: "stepOver", u: 0.02, expr: "fierce", wet: 1, x: X, y: Y, k, lean: -8 * t1 + 5 * up - 6 * dn1, blink: 0, past: lagBy(0.03 + 0.08 * t1 + 0.05 * up, 270), headYaw: 6 - 14 * v, pitch: 10 * seg(v, 0, 0.5), hands: { L: { at: [X - lerp(1.02, 1.3, up) * k, Y + lerp(1.85, 1.35, up) * k], z: 0.6, pose: "relax", aim: [-0.85, lerp(0.5, 0.1, up), 0.2], palm: "down", pole: [-0.3, 1, 0] }, R: { at: fist, z: 0.75, pose: "fist", aim: [-0.35, 0.85, 0.3], palm: [-0.8, 0, -0.5], pole: [1, 0.1, -0.1] } } });
    const rel = ([a, b]) => [hip[0] + a * k, hip[1] + b * k], kn = rel(tk(v, [[0, [-0.12, 0.25]], [0.4, [-0.5, -0.24]], [1, [-0.76, -0.24]]])), an = tk(v, [[0, rel([-0.05, 1.2])], [0.4, rel([-0.24, 0.42])], [0.75, [270, 1310]], [1, [258, 1334]]]), rot = tk(v, [[0, 0], [0.4, 28], [0.75, 14], [1, -8]]);
    const cutY = H.at.cam.pt(0, 10, -46)[1]; legIn = v > 0.36;
    if (v > 0.02) leg = leg8({ hip, k: k * lerp(1, 1.12, seg(v, 0.3, 1)), knee: mixV(kn, [kn[0] - 40, kn[1] + (on ? 210 : 150)], dn1), ank: mixV(an, on ? [160, 1665] : [170, 1560], dn1), rot: rot + 6 * dn1, fist, waist: [[X - 0.36 * k, Y + 2.04 * k], [X + 0.36 * k, Y + 2.04 * k]] });
    body = on ? "" : PR.clipTo(H.at.arch, clipR(-200, -200, 1480, cutY + 200, c.front)); if (on) past = c.front; const arms = c.hands; if (!legIn) { body += PR.clipTo(H.at.arch, clipR(-200, -200, 1480, cutY + 200, leg)); leg = arms; } else leg += arms;
  } else if (out < 1) {
    const kk = lerp(300, 460, out), c = man("caterina", "INSIDE", "caterina", { t, pose: "runAt", splash: false, step: 0.2 + s * 1.7, expr: "fierce", wet: 1, x: lerp(205, -760, out), y: lerp(600, 720, out), k: kk, yaw: -16, headYaw: -12, lean: -7, blink: 0, past: lagBy(0.12, 270) }); leg = c.front + c.hands;
  }
  const dn = rush(s, ca - 0.28, ca), f = man("friar", "INSIDE", "friar", { t, pose: "catchBowl", expr: ex(s, [[0, "urgent"], [ro, "despair", 0.2]]), u: dn, x: lerp(800, 640, dn), y: lerp(735, 1015, dn) - 14 * pulse(s, ca, 0.3), yaw: lerp(-42, -25, dn), pitch: lerp(4, 16, dn) - 16 * seg(s, lo, lo + 0.35), look: [lerp(-0.6, 0.2, dn) - 0.9 * seg(s, lo - 0.1, lo + 0.1), lerp(0.2, 0.9, dn) - 0.8 * seg(s, lo - 0.1, lo + 0.1)], hands: { L: { at: mixV(mixV([590, 1010], [700, 1130], snap(s, te, te + 0.22)), [352, 1488], dn), z: 1.15, pose: "grip", to: "relax", u: snap(s, te, te + 0.15), aim: mixV([-0.94, 0.12, 0.25], [0.45, 0.85, 0.3], dn), palm: mixV([0, 0, -1], [0.8, 0, -0.5], dn), pole: [-1, 0.2, 0.2] }, R: { at: mixV([862, 1318], [772, 1488], dn), z: lerp(0.35, 1.15, dn), pose: "relax", curl: lerp(0.45, 0.15, dn), aim: mixV([-0.03, 0.98, 0.1], [-0.45, 0.85, 0.3], dn), palm: mixV([-0.9, 0, -0.35], [-0.8, 0, -0.5], dn), pole: [1, 0.2, 0.2] } } });
  const cut = H.at.cam.pt(0, 10, -46)[1], fr = PR.clipTo(H.at.arch, clipR(-200, -200, 1480, cut + 200, f.front)), hold = dn > 0.45;
  return cam(lerp(1, 1.06, sm(s / x.d)), [600, 1250], H.back + fr + (hold ? "" : PR.clipTo(H.at.arch, clipR(-200, -200, 1480, cut + 200, f.hands))) + body + H.mid + past + H.front + (hold ? f.hands : "") + leg + H.light, ...shake(s, ca, 8));
};
// ---------------------------------------------------------------- 9 the baker's son
FR["9A"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, ch = at("chin9"), inn = seg(s, 0, 0.95), li = seg(s, ch, ch + 0.42), H = HO.house("NICHE", { t }), b = man("baker", "NICHE", "baker", { t, pose: "bench", white: 0.35, hands: { L: { at: [600, 1500], over: false }, R: { at: [812, 1500], over: false } }, expr: "bliss", x: 700 + 7 * hz(s, 0.42), roll: 6 + 2.5 * hz(s, 0.42), pitch: lerp(14, -6, li) });
  const chn = b.at.chin, hx = tk(s, [[0, [20, 1330]], [0.8, [420, 1290]], [ch - 0.04, [chn[0] - 54, chn[1] + 62]], [ch + 0.4, [chn[0] - 50, chn[1] + 40]]]);
  const c = man("caterina", "NICHE", "caterina", { t, pose: "bend", expr: ex(s, [[0, "run"], [ch + 0.35, "dread", 0.4]]), wet: 1, x: lerp(-60, 300, inn), y: 730 - 34 * (1 - inn) + 10 * hz(s, 1.5) * (1 - inn), bow: lerp(-9, 0, inn), look: [0.7, tk(s, [[ch + 0.3, 0.2], [ch + 0.6, 0.95], [ch + 0.95, 0.9], [ch + 1.2, 0.15]])], hands: { L: { at: hx, z: lerp(0.8, 0.62, inn), pose: "relax", aim: [0.92, -0.42, 0.05], palm: [0.1, 1, 0.35], swing: 24 } } });
  return cam(lerp(1, 1.07, sm(s / d)), [640, 1000], H.back + b.front + b.hands + mitt([b.at.handL[0], b.at.handL[1] + 16], 124, 1, 8) + mitt([b.at.handR[0], b.at.handR[1] + 16], 118, -1, -8) + H.mid + c.front + c.hands + H.front + H.light);
};
FR["9B"] = (t, x, s, at) => {
  const d = x.f1 - x.f0, a = at("stroke9"), H = HO.house("STROKE", { t }), g = seg(s, a, a + 1.35), come = seg(s, a - 0.6, a - 0.02), lv = seg(s, a + 1.6, a + 2.3), W = BB.pale({ x: 815, y: 560, k: 330, yaw: -24, seed: 1, t, smile: 0.55 + 0.45 * seg(s, a + 0.4, a + 1.2), tilt: -5 - 3 * g, dark: 0.45 });
  const b = man("baker", "STROKE", "baker", { t, legs: false, white: lerp(0.35, 1, g), expr: "bliss", blink: seg(s, a + 0.1, a + 0.55), pitch: lerp(2, -7, g), roll: 5 + 4 * g, y: 940 + 8 * g }), cr = b.at.crown;
  const p = mixV(mixV([800, 470], [cr[0] - 10, cr[1] - 58], come), [cr[0] + 180, cr[1] - 16], g), q = mixV(p, [900, 560], 0.0 * lv), h = BB.paleHand({ x: q[0], y: q[1] - 26, w: 200, dir: lerp(172, 166, come) + 4 * g, from: [1190, lerp(430, 640, come)], sleeve: "gown", curl: lerp(0.1, 0.3, come) + 0.08 * g, spread: 0.35, flip: -1, bend: 0.2, elbowSide: -1, t, owner: "stroke9" });
  return cam(lerp(1, 1.08, sm(s / d)), [500, 900], H.back + PR.clipTo(H.at.niche?.[0]?.clip ?? H.at.arch ?? "M0 0H1080V1920H0z", W.svg) + H.mid + b.front + b.hands + h.front + BB.yearLight({ path: h.at.vein, u: clamp((s - a - 0.15) / 1.5), k: 200, t }) + H.front + H.light);
};
// ---------------------------------------------------------------- 10 her name from behind; half a face
// half a man: left of a ragged, smoking line he is Matteo as one piece (hair, brow, eye, beard, neck, doublet), right of it she is black with only the smile. u 0 = all hers .. 1 = the line runs down the middle of the face
const halfMan = ({ x, y, k, yaw, roll = 0, u, talk = 0, t, seed = 1, hands = { L: { free: true }, R: { free: true } }, armLen, legs = false, tilt = roll }) => {
  const p = BB.pale({ x, y, k, yaw, tilt, seed, t, smile: 1 - sm(u / 0.5), lean: -0.05 }); if (u <= 0.004) return { svg: p.svg, hands: "", at: p.at };
  const m = PP.person({ who: "matteo", x, y, k, yaw, roll, t, age: 0, expr: "happy", talk, blink: 0, look: [Math.sign(yaw) * 0.6, 0.05], legs, hands, armLen, owner: "half" }), c = Math.cos(roll * Math.PI / 180), n = Math.sin(roll * Math.PI / 180), mid = Math.sin(yaw * Math.PI / 180) * 0.36, e = lerp(-0.72, mid + 0.075, u);
  const N = 44, Z = Array.from({ length: N + 1 }, (_, i) => { const v = lerp(-1.05, 4.6, i / N), w = clamp((v + 0.2) / 1.2), j = (i % 2 ? 1 : -1) * (0.012 + 0.03 * hash(i * 3.7)) + 0.008 * Math.sin(t * 2.2 + i * 1.7) + 0.03 * Math.sin(v * 3 + 1), a = e + j; const q = [a * c - v * n, a * n + v * c], d = [a, v]; return [x + lerp(q[0], d[0] - n * 0.5, w) * k, y + lerp(q[1], d[1], w) * k]; });
  const far = 2.6 * k, left = curve([...Z, [x - far, y + 4.6 * k], [x - far, y - 1.4 * k]], [0, N, N + 1, N + 2]), right = curve([...Z, [x + far, y + 4.6 * k], [x + far, y - 1.4 * k]], [0, N, N + 1, N + 2]), a = sm(u / 0.15);
  // the black eats into him: a torn seam with tongues, thin smoke that rises from it
  const seam = brush(Z, Z.map((_, i) => k * (0.014 + 0.02 * hash(i * 2.3))), M.shade), tong = Z.slice(3, 40).map(([X, Y], i) => { const l = k * (0.04 + 0.1 * hash(i * 5.1)) * (0.8 + 0.2 * Math.sin(t * 2.6 + i * 2)), up = 0.35 + 0.5 * hash(i * 1.9); return brush([[X + 0.02 * k, Y + 0.02 * k], [X - l * 0.55, Y - l * up * 0.35], [X - l, Y - l * up]], [k * 0.04, k * 0.022, 1], M.shade); }).join("");
  const puff = [6, 10, 15, 22].map((i, j) => { const q = ((t * 0.55 + j * 0.29) % 1 + 1) % 1, z = Z[i]; return BB.smoke({ x: z[0] - 0.02 * k, y: z[1], u: 0.12 + 0.8 * q, k: k * 0.55, t: t + j, n: 1 }); }).join("");
  const L = (a1, b1) => [x + (a1 * c - b1 * n) * k, y + (a1 * n + b1 * c) * k], body = curve([L(-0.44, 0.1), L(-0.46, -0.3), L(-0.2, -0.62), L(0.2, -0.62), L(0.46, -0.3), L(0.44, 0.1), L(0.36, 0.7), [x + 1.0 * k, y + 1.05 * k], [x + 1.0 * k, y + 5 * k], [x - 1.0 * k, y + 5 * k], [x - 1.0 * k, y + 1.05 * k], L(-0.36, 0.7)], [8, 9]);
  // the black half: only the smile, from the seam up to where an ear would be
  const g0 = mid + 0.12, G = (v, w) => L(lerp(g0, mid + 0.42, v), 0.345 - 0.03 * v - 0.17 * v ** 2.6 + w * (0.35 + 0.65 * Math.sin(Math.PI * clamp(v * 0.75 + 0.2))) * (1 - v ** 3) * 0.05), gr = curve([G(0, -0.5), G(0.25, -0.5), G(0.5, -0.5), G(0.75, -0.4), G(1, 0), G(0.78, 0.6), G(0.5, 0.8), G(0.25, 0.7), G(0, 0.5)], [0, 4, 8]);
  return { svg: clipP(right, p.svg + fillP(gr, M.smile, sm(u * 2 - 1))) + clipP(left, m.front) + clipP(body, op(seam + tong, a)) + op(puff, a * sm(u * 1.6 - 0.4)), hands: (() => { const E = m.at.elbowL, W = m.at.wristL; if (!m.hands || !E || !W || !hands.L?.wrist) return m.hands; const l = Math.hypot(W[0] - E[0], W[1] - E[1]) || 1, d = [(W[0] - E[0]) / l, (W[1] - E[1]) / l], q = (a, b) => `${f1(W[0] + (d[0] * a - d[1] * b) * k)} ${f1(W[1] + (d[1] * a + d[0] * b) * k)}`; return clipP(`M${q(0.02, -3)}L${q(0.02, 3)}L${q(-6, 3)}L${q(-6, -3)}z`, m.hands); })(), at: { ...p.at, ...m.at } };
};
FR["10"] = (t, x, s, at) => {
  const ca = at("call10"), sp = at("spin10"), u = seg(s, sp, sp + 0.42), fly = pulse(s, sp + 0.05, 0.75, 0.2), lean = seg(s, ca - 0.3, sp + 0.1), H = HO.house("HALF", { t }), W = V.HALF.who.half;
  const c = man("caterina", "HALF", "caterina", { t, pose: "spin", expr: ex(s, [[0, "dread"], [sp + 0.15, "shock", 0.2]]), wet: 1, yaw: lerp(-120, 50, u), headYaw: lerp(-120, 50, seg(s, sp - 0.05, sp + 0.3)), x: tk(s, [[0, 262], [ca, 225], [sp + 0.5, 215]]), fly: 0.9 * fly, past: lagBy(-0.16 * fly, 270), step: 0, bob: 0, look: [0.9, -0.1], blink: 0 });
  const g = halfMan({ ...W, yaw: -13, x: lerp(850, W.x, lean), y: W.y + 14 * hz(s, 0.3) * 0.4, roll: lerp(2, W.roll, lean), u: tk(s, [[ca - 0.05, 0], [ca + 0.12, 0.42], [ca + 0.75, 1]]), talk: x.talk("L09", t), t });
  let dr = ""; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.3, q = clamp((s - sp - 0.1) / 0.55), r = lerp(90, 330 + 90 * hash(i), snap(q, 0, 1)), X = 225 + Math.cos(a) * r, Y = 1010 + 30 * (i % 3) + Math.sin(a) * r * 0.3 + 260 * q * q; if (q > 0 && q < 1) dr += `<ellipse cx="${f1(X)}" cy="${f1(Y)}" rx="${f1(5 + 4 * hash(i * 2))}" ry="${f1(9 + 5 * hash(i * 3))}" fill="${E.wetL}" opacity="${(1 - q).toFixed(2)}"/>`; }
  return cam(lerp(1, 1.06, sm(s / x.d)), [690, 820], H.back + H.mid + c.front + c.hands + dr + g.svg + H.front + H.light);
};
// ---------------------------------------------------------------- 11 the hand
FR["11"] = (t, x, s, at) => {
  const h0 = at("hand11"), bu = at("burn11"), hw = x.word("L10", "hand.") - x.t0, H = HO.house("HANDOUT", { t }), come = seg(s, h0 - 0.2, h0 + 0.65), near = tk(s, [[h0 + 0.7, 0], [h0 + 1.0, 0.35], [hw, 0.93], [bu - 0.03, 1]]), back = snap(s, bu + 0.02, bu + 0.4), gone = snap(s, bu, bu + 0.2);
  const hx = lerp(310, 405, come) + 4 * hz(s, 0.7), hy = 1130 + 330 * (1 - come) ** 1.5 + 5 * hz(s, 0.5), her = mixV(mixV([800, 1470], [hx + 262, 1168], near), [800, 1310], back);
  const g = halfMan({ x: 215, y: 720 - 6 * near, k: 360, yaw: 15, roll: 6, u: 1 - seg(s, bu + 0.02, bu + 0.16), talk: x.talk("L10", t), t, seed: 1, armLen: 0.74, legs: true, hands: { R: { free: true }, L: { at: [hx - 128, hy - 2], wrist: true, z: 0.9, pole: [-0.7, 1, 0.3] } } });
  const c = man("caterina", "HANDOUT", "caterina", { t, pose: "reachOut", u: 1, wet: 1, expr: ex(s, [[0, "plead"], [bu, "shock", 0.1], [bu + 0.55, "tender", 0.4]]), x: 805 + 26 * back, y: 890, lean: 5 * back, look: [lerp(-0.7, -0.25, seg(s, bu + 0.4, bu + 0.6)), lerp(0.5, 0.95, seg(s, bu + 0.4, bu + 0.6))], blink: 0, hands: { R: { at: her, z: 1.0, pose: "relax", aim: mixV([-0.95, -0.3, 0.12], [-0.4, -0.85, 0.2], back), palm: mixV([0, 0.75, 0.7], [-0.3, 0, -1], back), swing: 26 } } });
  const claw = s >= bu ? BB.paleHand({ x: lerp(hx + 20, -330, gone), y: hy + 40 * gone, w: 200, dir: 6 - 14 * gone, from: [-700, hy + 60], sleeve: "gown", curl: lerp(0.5, 0.95, gone), spread: 0.6, flip: -1, t, owner: "claw11" }).svg : "", rg = [her[0] - 60, her[1] - 40];
  const sm0 = s >= bu ? BB.smoke({ x: hx + 190, y: hy + 20, u: clamp((s - bu) / 0.95), k: 260, t, n: 3 }) : "";
  return cam(lerp(1, 1.07, sm(s / x.d)), [560, 1030], H.back + H.mid + g.svg + c.front + (s < bu ? g.hands + PP.bareHand({ x: hx, y: hy, k: 200, sleeve: false }).svg : claw) + c.hands + sm0 + star(rg[0], rg[1], 130, pulse(s, bu, 0.35), 0.4) + H.front + H.light, ...shake(s, bu, 10));
};
// ---------------------------------------------------------------- 12 the run, the last curtain
FR["12A"] = (t, x, s) => {
  const d = x.f1 - x.f0, wk = 0.75 * (0.25 * (s / d) + 0.75 * rush(s, -0.6, d + 0.05) / rush(d, -0.6, d + 0.05)), H = HO.house("RUN", { t, walk: wk }), w = nicheWomen(H, (i) => ({ yaw: i < 3 ? 60 : -60, turn: 1, smile: 1, dark: 0.25 }));
  const c = man("caterina", "RUN", "caterinaBack", { t, pose: "runAway", step: s * 1.9, wet: 1, x: 510 + 16 * hz(s, 0.95) });
  const G = [[-1, 860, 0.05, 178, 1], [1, 1010, 0.4, 190, 2], [-1, 1180, 0.8, 205, 3], [1, 800, 1.15, 200, 4], [-1, 960, 1.5, 215, 5], [1, 1200, 1.72, 220, 6]].map(([g, y, a, w0, id]) => { const u = (s - a) / 0.72; if (u <= 0 || u >= 1) return ""; const r = u < 0.45 ? sm(u / 0.45) : 1 - rush(u, 0.5, 0.95), X = 540 + g * lerp(860, 485, r), fr = [540 + g * lerp(1300, 960, r), y + 150]; return HANDW({ x: X, y: y - 40 * r, w: w0, dir: g < 0 ? 4 : 176, from: fr, curl: 0.12 + 0.6 * seg(u, 0.36, 0.55), spread: 0.75, flip: g < 0 ? 1 : -1, id, t }); });
  return cam(1, [510, 800], H.back + w + H.mid + H.front + H.light + G[0] + G[3] + c.front + c.hands + G[1] + G[2] + G[4] + G[5], 0, 9 * hz(s, 3.8));
};
const curtain = (t, x, { u, z, at, dy = 0, breath = 1 }) => { const H = HO.house("CURTAIN", { t: x.mark("stop12"), sway: 0 }), c = man("caterina", "CURTAIN", "caterinaBack", { t, pose: "atCurtain", u, armLen: lerp(1, 0.7, sm(u / 0.8)), hands: { R: { over: true, at: tk(u, [[0, [540, 1610]], [0.3, [770, 1430]], [0.8, [806, 1000]]]), z: lerp(-0.15, -0.6, sm(u / 0.8)), aim: mixV([0.12, 0.98, 0], [0.16, -0.97, -0.1], sm(u / 0.8)), ...(u > 0.02 ? { pole: mixV([0.4, 0.4, 0.4], [0.5, 1, 0.1], sm(u / 0.8)) } : {}) } }, wet: 1, y: 880 + dy, idle: breath }); const g = seg(u, 0.72, 1), [hx, hy] = c.at.handR ?? [600, 1050], fold = g > 0.02 ? [[-150, 260, 40], [-70, 330, 18], [20, 340, -14], [110, 290, -40], [-60, -330, 10], [50, -300, -12]].map(([a, b, q], i) => BR.taper ? `<path d="M${f1(hx + a * 0.12)} ${f1(hy + (b > 0 ? 42 : -48))}Q${f1(hx + a * 0.35 + q * g)} ${f1(hy + b * 0.45 * g)} ${f1(hx + a * g)} ${f1(hy + b * g)}Q${f1(hx + a * 0.35 + q * g + 15)} ${f1(hy + b * 0.42 * g)} ${f1(hx + a * 0.12 + 13)} ${f1(hy + (b > 0 ? 42 : -48))}z" fill="${i % 2 ? M.curtD : INK}" opacity="${(0.8 * g).toFixed(2)}"/>` : "").join("") : ""; return cam(z, at, H.back + H.mid + H.front + fold + H.light + c.front + c.hands); };
FR["12B"] = (t, x, s) => { const d = x.f1 - x.f0; return curtain(t, x, { u: 0, z: lerp(1, 1.05, sm(s / d)), at: [560, 1100], dy: 14 * pulse(s, 0, 0.5, 0.06) + 7 * hz(s, 1.1) * (1 - s / d) }); };
FR["12C"] = (t, x, s, at) => { const d = x.f1 - x.f0, cl = at("cloth12"); return curtain(t, x, { u: tk(s, [[0, 0.05], [cl, 0.78], [cl + 0.35, 1]]), z: lerp(1.42, 1.52, sm(s / d)), at: [640, 1010], breath: 0.5 }); };

// ---------------------------------------------------------------- the board's door
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export function draw(shot, t, x) { PP.resetIds(); const f0 = x.f0 ?? x.t0, k = shot + (x.framing ?? ""), F = FR[k]; if (!F) throw new Error(`scene a: no picture for ${k}`); return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0); }
