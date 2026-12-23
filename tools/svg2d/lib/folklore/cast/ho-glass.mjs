// Hoichi: THE SEE-THROUGH BODY AND THE WRITING (A2, 23 Dec 2026). key-I1-google-v4: clear glass, a thin white contour with a soft glow, brush marks on the body, solid warm ears.
// ============================== USAGE ==============================
// Scene writers never call this file: hoichi(pose, { write 0..1, writeCheek 0..1, washOff 0..1, front }) and hoichiHead({ write }) do.
//   HOW: a figure is drawn ONCE in three CODE colours: CODE.ink (red = line), CODE.fill / fill2 / cloth (green = how much glass tint), CODE.mark (blue = brush ink), CODE.lite (half red = a clean light). Things in front really cover what is behind, so no far-side line ever
//        shows through him. One colour matrix (no blur, no mask) then turns red into the white contour, green into 20-33 % blue-white glass, blue into 85 % black. What is not painted stays fully clear.
//   code(svg)            -> the same art with every base ink turned into CODE.ink (for art of the movement base)
//   glass(svg, { k, extra: [ids], region })  -> the finished see-through picture (halo + matrix); region = growing(...).glass
//   slim(svg)            -> the same picture in about half the bytes
//   growing(discs, k, keep) -> { glass, skin } two attribute strings mask="url(#..)": inside the union of discs [x, y, r] (without the discs `keep`) he is glass, outside skin; the edge fades over ~0.16 hh (40 px at k 253)
//   MARKS (16 invented brush shapes; none is a digit, a letter or a sign)    markPath(i, map(a, b) -> [x, y] px, px size, { grow 0..1, seed, bold (1) = thickness of the strokes }) -> path data; a, b = -0.5 .. 0.5 across and down the mark
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
const { clamp, hash } = HO, r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
export const CODE = { ink: "#ff0000", lite: "#a80000", soft: "#4a0000", fill: "#003200", fill2: "#004800", cloth: "#005400", mark: "#0000ff" };
const isCode = (h) => { const [a, b, c] = [1, 3, 5].map((i) => h.slice(i, i + 2) !== "00"); return a + b + c <= 1; };
export const code = (svg) => svg.replace(/stroke="#1a1226" stroke-width="([\d.]+)"/g, (_, v) => `stroke="${CODE.ink}" stroke-width="${r1(Math.max(3.4, v * 0.56))}"`).replace(/#1a1226|#120e1c/g, CODE.ink).replace(/#[0-9a-f]{6}\b/g, (h) => (isCode(h) ? h : "#9a0000"));
export function glass(svg, o = {}) {
  const k = o.k ?? 200, f = HO.uid("gf"), ids = [...svg.matchAll(/<(?:g id="(mbb\d+)"|path id="((?:mb[abh]\d+f?)|hoh\d+)")/g)].map((m) => m[1] ?? m[2]);
  const halo = [[0.17, "#0a0000"], [0.135, "#140000"], [0.1, "#220000"], [0.068, "#360000"], [0.042, "#560000"]].map(([w, c]) => `<g fill="none" stroke="${c}" stroke-width="${r1(w * k)}" stroke-linejoin="round">${ids.map((i) => `<use href="#${i}"/>`).join("")}</g>`).join("");
  return `<filter id="${f}" filterUnits="userSpaceOnUse" x="-120" y="-120" width="1320" height="2160" color-interpolation-filters="sRGB"><feColorMatrix values="0 -.85 -.9 0 .957 0 -.5 -.93 0 .988 0 -.4 -.92 0 1 1 1 .85 0 0"/></filter><g${o.region ?? ""}><g filter="url(#${f})"><rect x="-120" y="-120" width="1320" height="2160" fill="#000"/>${halo}${svg}</g></g>`;
}
// the same picture in fewer bytes: polygons lose the points nobody can see (0.18 px) and run on in relative steps
const rdp = (L, e) => { const keep = new Uint8Array(L.length), st = [[0, L.length - 1]]; keep[0] = keep[L.length - 1] = 1; while (st.length) { const [i, j] = st.pop(); if (j - i < 2) continue; const a = L[i], b = L[j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let m = e, q = -1; for (let n = i + 1; n < j; n++) { const d = l > 1e-6 ? Math.abs(dy * (L[n][0] - a[0]) - dx * (L[n][1] - a[1])) / l : Math.hypot(L[n][0] - a[0], L[n][1] - a[1]); if (d > m) { m = d; q = n; } } if (q > 0) { keep[q] = 1; st.push([i, q], [q, j]); } } return L.filter((_, i) => keep[i]); };
const turn = (L) => (L.reduce((a, p, i) => { const q = L[(i + 1) % L.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? L.slice().reverse() : L);   // every polygon runs the same way round, so many of them can be one path
const once = (svg) => svg.replace(/<clipPath id="(mbb\d+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (_, id, P) => { const d = [...P.matchAll(/M([^MZ]*)Z?/g)].map((m) => (m[1].includes("c") || m[1].includes("Q") ? m[0] : `M${turn(m[1].split("L").map((p) => p.split(" ").map(Number))).map((p) => p.join(" ")).join("L")}Z`)).join(""); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`; });
export const slim = (svg, e = 0.18) => once(svg).replace(/M(-?[\d.]+ -?[\d.]+(?:L-?[\d.]+ -?[\d.]+){2,})/g, (_, q) => { const L = rdp(q.split("L").map((p) => p.split(" ").map(Number)), e); let [x, y] = L[0], d = `M${x} ${y}l`; for (let i = 1; i < L.length; i++) { const a = Math.round((L[i][0] - x) * 10) / 10, b = Math.round((L[i][1] - y) * 10) / 10, A = r1(a), B = r1(b); x = Math.round((x + a) * 10) / 10; y = Math.round((y + b) * 10) / 10; d += (i > 1 && A[0] !== "-" ? " " : "") + A + (B[0] === "-" ? "" : " ") + B; } return d; });
export function growing(discs, k, keep = []) {
  const g = HO.uid("gg"), a = HO.uid("gm"), b = HO.uid("gm"), D = discs.filter((d) => d[2] > 1).map((d) => `<circle cx="${r1(d[0])}" cy="${r1(d[1])}" r="${r1(d[2])}"/>`).join(""), R = (c) => `<rect x="-120" y="-120" width="1320" height="2160" fill="${c}"/>`, id = HO.uid("gd"), kp = HO.uid("gk"), K = keep.filter((d) => d[2] > 1).map((d) => `<circle cx="${r1(d[0])}" cy="${r1(d[1])}" r="${r1(d[2])}"/>`).join(""), over = (c) => (K ? `<g fill="url(#${c})"><use href="#${kp}"/></g>` : "");
  const svg = `<defs><radialGradient id="${g}"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${g}k"><stop offset=".5" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><g id="${id}">${D}</g>${K ? `<g id="${kp}">${K}</g>` : ""}<mask id="${a}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="1320" height="2160">${R("#000")}<g fill="url(#${g})"><use href="#${id}"/></g>${over(g + "k")}</mask><mask id="${b}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="1320" height="2160">${R("#fff")}<g fill="url(#${g}k)"><use href="#${id}"/></g>${over(g)}</mask></defs>`;
  void k; return { defs: svg, glass: ` mask="url(#${a})"`, skin: ` mask="url(#${b})"` };
}
// ---------- the marks. Each = brush strokes: centre line points + [width at the start, width at the end]; a point pair of length 1 = a dab
const S = (P, a = 0.13, b = 0.03) => ({ P, a, b }), dab = (x, y, r = 0.075, d = 0.6) => S([[x - 0.07 * Math.cos(d), y - 0.07 * Math.sin(d)], [x, y], [x + 0.07 * Math.cos(d), y + 0.07 * Math.sin(d)]], r * 1.5, r * 0.7);
export const MARKS = [
  [S([[-0.32, -0.42], [0.1, -0.36], [0.2, -0.08], [-0.02, 0.2], [-0.3, 0.38]], 0.15, 0.02), dab(0.28, 0.32)],                                 // a sickle and a drop
  [S([[-0.5, 0.06], [-0.26, -0.16], [0.0, 0.05], [0.24, 0.16], [0.5, -0.12]], 0.14, 0.04)],                                                   // a wave
  [dab(-0.28, -0.34, 0.085), dab(0.02, -0.04, 0.1), S([[0.2, 0.18], [0.24, 0.34], [0.08, 0.48]], 0.14, 0.02)],                                 // three drops falling
  [S([[-0.48, -0.1], [-0.24, -0.3], [-0.04, -0.02], [0.2, -0.22], [0.46, 0.0]], 0.12, 0.05), S([[-0.06, 0.16], [0.02, 0.32], [0.2, 0.42]], 0.11, 0.02)],   // a gull and its shadow
  [S([[0.06, -0.48], [-0.14, -0.2], [0.12, -0.02], [-0.1, 0.22], [0.08, 0.48]], 0.15, 0.03), dab(-0.32, 0.02, 0.06, 1.4)],                     // running water
  [S([[-0.44, -0.26], [0.0, -0.32], [0.42, -0.2]], 0.13, 0.07), S([[0.14, -0.04], [-0.02, 0.2], [-0.34, 0.3], [-0.28, 0.46]], 0.12, 0.02)],     // a roof with smoke
  [S([[0.34, -0.46], [0.02, -0.06], [-0.32, 0.44]], 0.12, 0.04), S([[-0.2, -0.22], [-0.3, -0.04]], 0.09, 0.03), S([[0.3, 0.02], [0.24, 0.24]], 0.1, 0.02)],   // a feather
  [S([[0.3, -0.3], [-0.12, -0.4], [-0.38, -0.06], [-0.16, 0.3]], 0.13, 0.03), dab(0.08, 0.0, 0.085, 0.2), S([[0.3, 0.14], [0.2, 0.36], [0.0, 0.46]], 0.1, 0.02)],   // a claw round a pearl
  [S([[-0.36, -0.36], [-0.04, -0.46], [0.28, -0.32]], 0.11, 0.03), S([[-0.26, -0.06], [0.04, -0.14], [0.36, 0.0]], 0.12, 0.03), S([[-0.4, 0.26], [-0.06, 0.18], [0.16, 0.34]], 0.13, 0.03)],   // three ripples
  [S([[-0.1, -0.46], [-0.3, -0.16], [-0.12, 0.16], [0.18, 0.1], [0.14, -0.12], [-0.02, -0.06]], 0.13, 0.03), S([[0.1, 0.3], [0.32, 0.44]], 0.1, 0.02)],   // a snail's curl
  [S([[-0.2, -0.4], [-0.3, -0.1], [-0.18, 0.16]], 0.14, 0.02), S([[0.16, -0.24], [0.28, 0.08], [0.1, 0.44]], 0.13, 0.02)],                      // two leaves
  [S([[-0.5, 0.16], [-0.2, -0.14], [0.08, 0.04], [0.48, 0.08]], 0.12, 0.05), dab(-0.02, -0.32, 0.08, 0.3), dab(0.28, -0.24, 0.06, 0.5)],        // hill and two birds
  [S([[-0.36, -0.12], [-0.08, 0.14], [0.3, -0.02], [0.24, -0.3]], 0.13, 0.03), S([[-0.14, 0.32], [0.14, 0.44]], 0.1, 0.03)],                    // a boat
  [S([[0.2, -0.48], [0.3, -0.18], [0.0, 0.04], [-0.26, 0.0]], 0.13, 0.04), S([[0.02, 0.18], [-0.1, 0.4]], 0.12, 0.02), dab(0.3, 0.26, 0.065, 2)],   // a branch in wind
  [S([[-0.46, -0.04], [-0.3, 0.2], [-0.02, 0.14], [0.06, -0.16], [0.3, -0.22], [0.46, 0.02]], 0.12, 0.04)],                                     // a long swell
  [S([[-0.3, -0.36], [0.02, -0.22]], 0.13, 0.05), S([[0.26, -0.3], [0.0, 0.02], [-0.28, 0.2]], 0.12, 0.04), S([[0.02, 0.16], [0.22, 0.24], [0.26, 0.46]], 0.12, 0.02)],   // sparks
];
const cr = (P, n) => { const N = P.length, at = (i) => (i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i]), o = []; for (let i = 0; i < N - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < n; j++) { const u = j / n; o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); } } o.push(P[N - 1]); return o; };
export function markPath(i, map, size, o = {}) {
  const grow = o.grow ?? 1, sd = o.seed ?? i, L = MARKS[((i % MARKS.length) + MARKS.length) % MARKS.length], tot = L.length, rot = (hash(sd * 1.7 + 3) - 0.5) * 0.5, cs = Math.cos(rot), sn = Math.sin(rot), T = (a, b) => map(a * cs - b * sn, a * sn + b * cs); let d = "";
  L.forEach((s, j) => {
    const g = clamp(grow * tot - j); if (g <= 0.05) return; const fine = clamp(Math.round(size / 36), 1, 5); let C = cr(s.P, fine); if (g < 1) C = C.slice(0, Math.max(2, Math.ceil(C.length * g)));
    const N = C.length, A = [], B = []; for (let q = 0; q < N; q++) { const p = C[Math.max(0, q - 1)], z = C[Math.min(N - 1, q + 1)], l = Math.hypot(z[0] - p[0], z[1] - p[1]) || 1, u = q / (N - 1), h = 0.5 * (s.a + (s.b - s.a) * u ** 0.8) * (q ? 1 + 0.16 * Math.sin(u * 7 + sd) : 0.72) * 1.6 * (o.bold ?? 1), nx = -(z[1] - p[1]) / l * h, ny = (z[0] - p[0]) / l * h; A.push([C[q][0] + nx, C[q][1] + ny]); B.push([C[q][0] - nx, C[q][1] - ny]); }
    const e = [C[0][0] * 1.0 - (C[1][0] - C[0][0]) * 0.16 / fine ** 0, C[0][1] - (C[1][1] - C[0][1]) * 0.16], Q = [e, ...A, ...B.reverse()].map((p) => T(p[0], p[1]));
    let x = Math.round(Q[0][0] * 10) / 10, y = Math.round(Q[0][1] * 10) / 10; d += `M${r1(x)} ${r1(y)}l`; const t = []; for (const q of Q.slice(1)) { const a = Math.round((q[0] - x) * 10) / 10, b = Math.round((q[1] - y) * 10) / 10; x += a; y += b; t.push(r1(a) + (b < 0 ? "" : " ") + r1(b)); } d += t.join(" ").replace(/ -/g, "-") + "z";
  });
  return d;
}
