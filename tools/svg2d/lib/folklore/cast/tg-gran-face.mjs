// THE TIGER GRANDMOTHER'S FACE. The shot writer reads tg-gran.mjs only. How it is made:
//   the face is a carved surface: pt(x, v) (x across, v down, 1 = hairline to chin) -> bumps (brow, nose, cheek bone, hollow, the ball) -> mouth warp (the skin above the mouth ends at the upper lip, the skin below
//   starts at the lower lip, so jaw, smile and scream pull the whole face) -> yaw, pitch, perspective, roll. Tones = the light on that surface cut at hard levels; every wrinkle, stripe, pore and tooth is drawn ON it.
//   makeFace(S) -> { back: ear roots, front, P (3d point -> screen), F (face point -> screen), at }
import * as TL from "../../legend-tg-look.mjs";
const { M, E, mix } = TL;
export const RAD = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const rnd = (a, b = 0) => { const s = Math.sin(a * 91.73 + b * 217.31 + 4.7) * 24634.6345; return s - Math.floor(s); };
export const gs = (x, v, cx, cv, sx, sv) => Math.exp(-((x - cx) ** 2) / (2 * sx * sx) - ((v - cv) ** 2) / (2 * sv * sv));
// ---------------------------------------------------------------- the knife and the pen (screen px in, short path strings out)
let TEN = 1; export const precise = (k) => { TEN = k > 480 ? 1 : k > 250 ? 2 : 5; };
const q = (v) => Math.round(v * TEN) / TEN, s1 = (v) => { v = q(v); let s = "" + v; if (s.startsWith("0.")) s = s.slice(1); else if (s.startsWith("-0.")) s = "-" + s.slice(2); return s; };
const J = (...a) => { let o = ""; for (const v of a) { const s = s1(v); o += o && s[0] !== "-" ? " " + s : s; } return o; };
export function soft(p, closed = true) {
  const N = p.length; if (N < 2) return ""; if (N < 3) return `M${J(p[0][0], p[0][1])}L${J(p[1][0], p[1][1])}`;
  const mid = (a, b) => [q((a[0] + b[0]) / 2), q((a[1] + b[1]) / 2)]; let x, y, s;
  if (closed) { [x, y] = mid(p[N - 1], p[0]); s = `M${J(x, y)}`; for (let i = 0; i < N; i++) { const e = mid(p[i], p[(i + 1) % N]); s += `q${J(p[i][0] - x, p[i][1] - y, e[0] - x, e[1] - y)}`; [x, y] = e; } return s + "z"; }
  x = q(p[0][0]); y = q(p[0][1]); s = `M${J(x, y)}`; for (let i = 1; i < N - 1; i++) { const e = i === N - 2 ? [q(p[N - 1][0]), q(p[N - 1][1])] : mid(p[i], p[i + 1]); s += `q${J(p[i][0] - x, p[i][1] - y, e[0] - x, e[1] - y)}`; [x, y] = e; } return s;
}
export const hard = (p) => { let x = q(p[0][0]), y = q(p[0][1]), s = `M${J(x, y)}l`; for (let i = 1; i < p.length; i++) { const a = q(p[i][0]), b = q(p[i][1]), t = J(a - x, b - y); s += i > 1 && t[0] !== "-" ? " " + t : t; x = a; y = b; } return s + "z"; };
// a swelling stroke through points; a, b = how thin its two ends are (0 = a point)
export function brush(p, w, a = 0.05, b = 0.05, peak = 0.5) {
  const N = p.length; if (N < 2) return "";
  const L = [], R = [], e = peak === 0.5 ? 1 : Math.log(0.5) / Math.log(peak);
  for (let i = 0; i < N; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(N - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, s = i / (N - 1), h = w / 2 * lerp(lerp(a, b, s), 1, Math.sin(Math.PI * s ** e)), nx = -(v[1] - u[1]) / l * h, ny = (v[0] - u[0]) / l * h; L.push([p[i][0] + nx, p[i][1] + ny]); R.push([p[i][0] - nx, p[i][1] - ny]); }
  if (N === 2) { const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) || 1, nx = -(p[1][1] - p[0][1]) / l * w, ny = (p[1][0] - p[0][0]) / l * w, x = q(p[0][0]), y = q(p[0][1]); return `M${J(x, y)}q${J(m[0] + nx - x, m[1] + ny - y, p[1][0] - x, p[1][1] - y)}q${J(m[0] - nx - p[1][0], m[1] - ny - p[1][1], p[0][0] - p[1][0], p[0][1] - p[1][1])}z`; }
  return soft(L.concat(R.reverse()));
}
// a hair: root width w, bows by c (share of its length), ends in a point
export function blade(x, y, dx, dy, w, c = 0) { const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = w / 2, x0 = q(x + nx * h), y0 = q(y + ny * h), mx = x + dx * .5 + nx * c * l, my = y + dy * .5 + ny * c * l, tx = x + dx, ty = y + dy; return `M${J(x0, y0)}q${J(mx + nx * h * .7 - x0, my + ny * h * .7 - y0, tx - x0, ty - y0)}q${J(mx - nx * h * .7 - tx, my - ny * h * .7 - ty, x - nx * h - tx, y - ny * h - ty)}z`; }
export const fill = (d, c, a = 1, x = "") => (d && a > .01 ? `<path d="${d}" fill="${c}"${a < .995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}${x}/>` : "");
export const inked = (d, c, w, i = E.ink) => (d ? `<path d="${d}" fill="${c}" stroke="${i}" stroke-width="${Math.round(w * 10) / 10}" stroke-linejoin="round"/>` : "");
export const clip = (d, inner) => { if (!inner) return ""; const id = TL.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// points along a soft curve through a few hand-set points
export function curve(p, n = 6) { const o = [], N = p.length; for (let i = 0; i < N - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(N - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((m) => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3))); } } o.push(p[N - 1].slice(0, 2)); return o; }
// the outline as ink that swells: heavy away from the light, thin toward it. pts closed (screen). light = [x, y] the way the light comes FROM
export function outline(pts, w, light, col = E.ink) {
  const N = pts.length, A = [], B = []; let ar = 0; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1;
  for (let i = 0; i < N; i++) { const u = pts[(i + N - 1) % N], v = pts[(i + 1) % N], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = (v[1] - u[1]) / l * sg, ny = -(v[0] - u[0]) / l * sg, d = nx * light[0] + ny * light[1], h = w * (.62 - .3 * d + .22 * (rnd(i * .37, 3) - .5)); A.push([pts[i][0] + nx * h * .7, pts[i][1] + ny * h * .7]); B.push([pts[i][0] - nx * h * .55, pts[i][1] - ny * h * .55]); }
  return `<path fill-rule="evenodd" d="${soft(A)}${soft(B)}" fill="${col}"/>`;
}
// a thin light just inside an outline, only where it faces `dir`; broken like a brush that runs dry
export function rim(pts, w, dir, col, o = {}) {
  const N = pts.length, inset = o.inset ?? w * .9; let ar = 0; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1;
  const S = pts.map((p, i) => { const u = pts[(i + N - 1) % N], v = pts[(i + 1) % N], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = (v[1] - u[1]) / l * sg, ny = -(v[0] - u[0]) / l * sg; return [p[0] - nx * inset, p[1] - ny * inset, nx * dir[0] + ny * dir[1], nx, ny]; });
  let st = S.findIndex((s) => s[2] < (o.min ?? .3)); if (st < 0) st = 0; let run = [], d = ""; const flush = () => { if (run.length > 2) { const W = w * Math.max(...run.map((r) => r[2])), n = run.length, inn = run.map((r, i) => { const e = Math.sin(Math.PI * (i + .5) / n) ** .5 * W * (.75 + .5 * rnd(i * .7, n)); return [r[0] - r[3] * e, r[1] - r[4] * e]; }); d += soft(run.map((r) => [r[0], r[1]]).concat(inn.reverse())); } run = []; };
  for (let i = 0; i <= N; i++) { const s = S[(st + i) % N]; if (s[2] > (o.min ?? .3) && i < N) run.push(s); else flush(); } return fill(d, col, o.a ?? .9);
}
// ---------------------------------------------------------------- the carved head
const tab = (T) => (v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const u = (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0]), a = T[Math.max(0, i - 2)], b = T[i - 1], c = T[i], d = T[Math.min(T.length - 1, i + 1)], h = c[0] - b[0], mb = (c[1] - a[1]) / (c[0] - a[0] || 1) * h, mc = (d[1] - b[1]) / (d[0] - b[0] || 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * mb + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * mc; } return T[T.length - 1][1]; };
const wide = tab([[-.69, .03], [-.655, .16], [-.58, .27], [-.47, .345], [-.33, .378], [-.2, .372], [-.08, .372], [.03, .372], [.11, .345], [.2, .296], [.3, .256], [.38, .222], [.45, .17], [.49, .108], [.51, .03]]);
const deep = tab([[-.69, .05], [-.6, .2], [-.47, .33], [-.3, .4], [-.1, .4], [.1, .38], [.3, .33], [.45, .25], [.51, .1]]);
export const VM = .235;   // the mouth line at rest
const V0 = -.69, V1 = .51, NT = 56, NV = 74, T0 = -106 * RAD;
export function makeFace(S) {
  const { x: X0, y: Y0, k } = S, cr = Math.cos(S.roll * RAD), sr = Math.sin(S.roll * RAD), cy = Math.cos(S.yaw * RAD), sy = Math.sin(S.yaw * RAD), cp = Math.cos(S.pitch * RAD), sp = Math.sin(S.pitch * RAD);
  const B = S.B, ck = S.cheek, R = .212 * (1 + .18 * S.pulse - .03 * S.jaw) * sm(-.25, 1, ck) * clamp(ck / .12), fall = S.fall;   // fall = -1: the loose skin hangs toward the crown (upside down)
  // 3d head point -> screen (and its depth)
  const P3 = (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp, f = 4.2 / (4.2 - z2) * k; return [X0 + (x1 * cr - y1 * sr) * f, Y0 + (x1 * sr + y1 * cr) * f, z2]; };
  // ---- the mouth: where the lips stand
  const sway = S.sway, talk = S.talk, jw = S.jaw * (1 - S.smile * .5), mx0 = -.034 * ck * B + .012 * sway, mw = .158 - .018 * ck + .125 * S.smile + .02 * S.open - .05 * S.lips - .02 * talk * (1 - S.smile), gap = .165 * S.smile * (1 + .25 * jw + .2 * talk) + .5 * S.open + .05 * talk * (1 - S.smile * .7) + .012 * S.lips, drop = .088 * jw + .07 * S.smile + .47 * S.open + .04 * talk + .03 * S.lips;
  const cv = VM + .014 - .15 * S.smile + .1 * S.open + .03 * jw, uv = VM - .004 - .012 * S.smile - .035 * S.open + .026 * jw - .012 * S.lips, lv = uv + gap;
  const calm = (1 - S.smile) * (1 - S.open) * (1 - S.lips), brow = S.brow ?? clamp(Math.max(S.open, .55 * sm(.4, 1, S.lid)) * (1 - S.smile));
  const pull = (x) => { const u = (x - mx0) * B / mw; return u > 0 ? .03 * ck * calm * sm(.1, 1, u) * (1 - sm(1.2, 2.2, u)) : 0; };   // the ball draws the corner of the mouth up to it
  const lipY = (x, low) => { const ax = Math.abs(x - mx0), u = ax / mw, tl = .017 * calm * Math.sin((x - mx0) * B * 24 + .5) * (1 - u * u); if (u < 1) return tl - pull(x) + cv + ((low ? lv : uv) - cv) * (1 - u ** (low ? 2.3 : 2.1)) + (low ? 0 : .006 * Math.cos(x * 40) * (1 - u)); return lerp(cv, VM + drop * .52, sm(0, .2, ax - mw) * (1 - .35 * S.smile)) - pull(x); };
  // the ball, a mouthful pushed out from inside: a round patch of the cheek (middle TC, vc, radius ro on the skin) is blown up into a ball round Cb and runs over into the face round it.
  // The bite throws it up and out, then it rolls down and forward while the jaw opens; it always sags toward the floor
  const rr0 = R / .218, by = .147 + (fall < 0 ? .042 : .022) * fall * ck + .05 * jw - .034 * S.pulse, Cb = [lerp(.262, .3 + .014 * S.pulse - .03 * jw, clamp(rr0)) * B, by, lerp(.19, .125 + .03 * jw, clamp(rr0))], TC = (58 - 3 * jw) * RAD, vc = .15 + .6 * (by - .147), ro = .19 * rr0 ** .8 + 1e-6, Rg = (u) => R * (1 + .09 * fall * u);
  const dBall = (th, v) => Math.hypot((th * B - TC) * .35, v - vc) / ro;
  function pos(th, v) {
    const w = wide(v), s = Math.sin(th), c = Math.cos(th), x = w * s, ax = Math.abs(x), front = sm(-.1, .5, c); let y = v;
    let h = .042 * (gs(ax, v, .13, -.178, .075, .026) + gs(ax, v, .235, -.158, .05, .03)) - .1 * gs(ax, v, .158, -.075, .068, .044) + .055 * gs(ax, v, .262, .035, .065, .034) - .115 * gs(ax, v, .245, .2, .055, .085) * (Math.sign(x) === B ? 1 - ck : 1) - .045 * gs(ax, v, .33, -.25, .05, .07);
    h += .075 * gs(ax, v, 0, -.02, .034, .075) + .125 * gs(ax, v, 0, .07, .05, .042) + .062 * gs(ax, v, .062, .09, .026, .024) - .03 * gs(ax, v, 0, -.135, .03, .02);
    h += .045 * gs(ax, v, 0, .235, .13, .08) * (1 - .5 * S.open) + .07 * gs(ax, v, 0, .435, .07, .04) - .022 * gs(ax, v, 0, .345, .09, .02) + .16 * S.lips * gs(x, v, mx0, VM, .085, .06) - .014 * gs(ax, v, .0, -.31, .2, .02);
    h += S.smile * (.05 * gs(ax, v, .235, .06, .06, .04));
    h *= front;
    // the mouth warp
    const YU = lipY(x, false), YL = lipY(x, true), a = .1; if (v > a) y = v <= VM ? a + (v - a) * (YU - a) / (VM - a) : YL + (v - VM) * (.5 + drop - YL) / (.5 - VM);
    let px = x * (1 + .19 * S.smile * gs(v, 0, .22, 0, .12, 1) + .05 * S.open * gs(v, 0, .2, 0, .1, 1)) + sway * .06 * sm(.12, .42, v), pz = deep(v) * Math.max(c, -.4) ** 1 + 0, n = [s * .8, 0, c]; pz = deep(v) * (c > 0 ? c ** .82 : c) + h * (.35 + .65 * Math.max(0, c)); px += h * s * .7;
    pz += -.05 * S.open * sm(.25, .5, v);
    if (fall < 0) { y += -.028 * gs(ax, v, .24, .08, .1, .1); pz += .02 * gs(ax, v, .2, -.04, .1, .05); }
    y += brow * (.042 * gs(ax, v, .085, -.165, .06, .055) - .016 * gs(ax, v, .27, -.17, .06, .05)) - .014 * S.smile * gs(ax, v, .09, -.17, .08, .05);
    if (R > .01) { const d = dBall(th, v), w = 1 - sm(.94, 1.27, d); if (w > 0) { const a = Math.atan2(v - vc, (th * B - TC) * .35), ph = 97 * RAD * Math.min(d, 1.08), sn = Math.sin(ph) * Math.cos(a), cs = Math.cos(ph), nx = (.62 * cs + .785 * sn) * B, ny = Math.sin(ph) * Math.sin(a), nz = .785 * cs - .62 * sn, r = Rg(ny); px = lerp(px, Cb[0] + nx * r, w); y = lerp(y, Cb[1] + ny * r, w); pz = lerp(pz, Cb[2] + nz * r, w); } }
    return [px, y, pz];
  }
  // ---- the net over the face: place, normal, light
  const W = NT + 1, H = NV + 1, G = new Array(W * H), sx = new Float32Array(W * H), syy = new Float32Array(W * H), nz = new Float32Array(W * H), lit = new Float32Array(W * H), edge = new Float32Array(W * H);
  const thOf = (i) => T0 * (1 - 2 * i / NT), vOf = (j) => { const u = j / NV; return V0 + (V1 - V0) * u; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = pos(thOf(i), vOf(j)), s = P3(...p); G[j * W + i] = p; sx[j * W + i] = s[0]; syy[j * W + i] = s[1]; }
  // light in the head's own space: it comes from the screen, whatever way the head hangs
  const U = S.under, l1 = [lerp(-.62, .52, U), lerp(-.5, .5, U), lerp(.6, .7, U)], un = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, back3 = (v) => { const x = v[0] * cr + v[1] * sr, y = -v[0] * sr + v[1] * cr, y1 = y * cp - v[2] * sp, z1 = y * sp + v[2] * cp; return [x * cy - z1 * sy, y1, x * sy + z1 * cy]; };
  const LI = back3(un(l1)), EY = back3([0, 0, 1]), RI = back3(un([-.78, -.62, .05]));
  // the ball has its own clean light: the same skin tones as the face, one hard patch toward the lamp, its shadow on the far side and under it. No line anywhere between ball and face
  const upr = (cr + 1) / 2, LB = back3(un([lerp(-.4, .5, U), lerp(-.52, lerp(.42, -.26, upr), U), .8])), SB = back3(un([lerp(.5, -.62, U), lerp(.75, lerp(-.6, .72, upr), U), 0])), LVL = tab([[-1, -.1], [.0, .02], [.24, .3], [.66, .66], [.945, .87], [1, .93]]);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = G[j * W + Math.min(NT, i + 1)], b = G[j * W + Math.max(0, i - 1)], c = G[Math.min(NV, j + 1) * W + i], d = G[Math.max(0, j - 1) * W + i], ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], wx = c[0] - d[0], wy = c[1] - d[1], wz = c[2] - d[2];
    let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const n = j * W + i, X = wide(vOf(j)) * Math.sin(thOf(i)), v = vOf(j);
    nz[n] = x * EY[0] + y * EY[1] + z * EY[2]; edge[n] = x * RI[0] + y * RI[1] + z * RI[2];
    lit[n] = x * LI[0] + y * LI[1] + z * LI[2] - .5 * gs(Math.abs(X), v, .158, -.08, .075, .045) - .16 * (1 - nz[n]) - U * .2 * sm(-.2, -.5, v) + .1 * U * sm(.2, .5, v) + .05 * (rnd(Math.floor(i / 2) * 3.1, Math.floor(j / 2)) - .5) - (S.open > 0 ? .25 * S.open * sm(.12, .25, Math.abs(X)) * sm(.1, .25, v) : 0);
    if (R > .05) { const g = G[n], bx = g[0] - Cb[0], by = g[1] - Cb[1], bz = g[2] - Cb[2], bl = Math.hypot(bx, by, bz) || 1, q = dBall(thOf(i), v), w = sm(1.24, .96, q), al = sm(.1, .5, ck), sd = (bx * SB[0] + by * SB[1] + bz * SB[2]) / bl;
      if (q < 1.6) lit[n] = lerp(lit[n] - al * .62 * sm(1.6, 1.05, q) * clamp(.3 + sd), LVL((bx * LB[0] + by * LB[1] + bz * LB[2]) / bl), w * al); }
  }
  const look = (A, x, v) => { const s = clamp(x / wide(v), -1, 1), fi = clamp((Math.asin(s) / -T0 + 1) / 2 * NT, 0, NT - .001), fj = clamp((v - V0) / (V1 - V0) * NV, 0, NV - .001), i = Math.floor(fi), j = Math.floor(fj), a = fi - i, b = fj - j, n = j * W + i; return lerp(lerp(A[n], A[n + 1], a), lerp(A[n + W], A[n + W + 1], a), b); };
  const F = (x, v, up = 0) => { const p = pos(Math.asin(clamp(x / wide(v), -.999, .999)), v); return P3(p[0], p[1], p[2] + up); }, vis = (x, v) => look(nz, x, v), light = (x, v) => look(lit, x, v);
  // cut the light at a level: closed hard-edged shapes. above = true: where f > lv
  function cut(f, lv, above = true, minPts = 7) {
    const val = (n) => Math.min((above ? f[n] - lv : lv - f[n]), nz[n] * 1.6), seg = new Map(), pts = [];
    const at = (n, m) => { const a = val(n), b = val(m), u = a / (a - b); return [lerp(sx[n], sx[m], u), lerp(syy[n], syy[m], u)]; };
    const key = (n, m) => (n < m ? n * 8192 + m : m * 8192 + n);
    const inn = (i, j) => i >= 0 && j >= 0 && i < W && j < H && val(j * W + i) > 0;
    const add = (a, b, c, d) => { const s = key(a, b), e = key(c, d); if (!seg.has(s)) seg.set(s, { p: at(a, b), to: e, n: [a, b] }); };
    // the rim of the net counts as outside: bring the values to the border by hand
    const vv = new Float32Array(W * H); for (let n = 0; n < W * H; n++) vv[n] = val(n); for (let i = 0; i < W; i++) { vv[i] = Math.min(vv[i], -.02); vv[(H - 1) * W + i] = Math.min(vv[(H - 1) * W + i], -.02); } for (let j = 0; j < H; j++) { vv[j * W] = Math.min(vv[j * W], -.02); vv[j * W + W - 1] = Math.min(vv[j * W + W - 1], -.02); }
    const at2 = (n, m) => { const u = vv[n] / (vv[n] - vv[m]); return [lerp(sx[n], sx[m], u), lerp(syy[n], syy[m], u)]; }, go = new Map();
    const put = (a, b, c, d) => go.set(key(a, b), { p: at2(a, b), to: key(c, d), e: at2(c, d) });
    for (let j = 0; j < NV; j++) for (let i = 0; i < NT; i++) {
      const a = j * W + i, b = a + 1, c = b + W, d = a + W, m = (vv[a] > 0 ? 8 : 0) | (vv[b] > 0 ? 4 : 0) | (vv[c] > 0 ? 2 : 0) | (vv[d] > 0 ? 1 : 0); if (!m || m === 15) continue;
      const T = [a, b], Rr = [b, c], Bb = [d, c], L = [a, d], w = (s, e) => put(s[0], s[1], e[0], e[1]);
      if (m === 8) w(T, L); else if (m === 4) w(Rr, T); else if (m === 2) w(Bb, Rr); else if (m === 1) w(L, Bb); else if (m === 12) w(Rr, L); else if (m === 6) w(Bb, T); else if (m === 3) w(L, Rr); else if (m === 9) w(T, Bb); else if (m === 14) w(Bb, L); else if (m === 7) w(L, T); else if (m === 11) w(T, Rr); else if (m === 13) w(Rr, Bb); else if (m === 10) { w(T, L); w(Bb, Rr); } else { w(Rr, T); w(L, Bb); }
    }
    let out = ""; const tol = k * .011;
    for (const [s] of go) { if (!go.has(s)) continue; const loop = []; let c = s; while (go.has(c)) { const g = go.get(c); go.delete(c); const l = loop[loop.length - 1]; if (!l || Math.hypot(l[0] - g.p[0], l[1] - g.p[1]) > tol) loop.push(g.p); c = g.to; } if (loop.length >= minPts) out += soft(loop); }
    return out;
  }
  // ---- the head's own outline
  const Lf = [], Rt = []; for (let j = 0; j < H; j++) { let a = 1e9, b = -1e9, ia = 0, ib = 0; for (let i = 0; i < W; i++) { const n = j * W + i, s = (sx[n] - X0) * cr + (syy[n] - Y0) * sr; if (s < a) { a = s; ia = n; } if (s > b) { b = s; ib = n; } } if (j % 2 === 0 || j === H - 1) { Lf.push([sx[ia], syy[ia]]); Rt.push([sx[ib], syy[ib]]); } }
  const sil = Lf.concat(Rt.reverse()).filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > k * .006);
  for (let q = 0; q < 2; q++) { const c = sil.map((p) => [...p]); for (let i = 0; i < c.length; i++) { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length]; sil[i] = [(a[0] + b[0] + 2 * c[i][0]) / 4, (a[1] + b[1] + 2 * c[i][1]) / 4]; } }
  const onBall = (x, v, m = 1.06) => R > .05 && dBall(Math.asin(clamp(x / wide(v), -.999, .999)), v) < m;
  const ballEdge = (deg, off) => { const a = deg * RAD, th = TC + Math.cos(a) * (ro + off) / .35, V = vc + Math.sin(a) * (ro + off); if (Math.abs(th) > 1.5) return null; const X = wide(V) * Math.sin(th) * B; return vis(X, V) > .08 ? F(X, V) : null; };   // a point on the skin round the ball: 0 = out, 90 = chin, 180 = mouth
  const ballLight = (deg, m) => { const a = deg * RAD, V = vc + Math.sin(a) * ro * m; return light(wide(V) * Math.sin(TC + Math.cos(a) * ro * m / .35) * B, V); };
  // a line on the skin: [x, v] points, bent through softly; ends where the skin turns away
  const on = (pts, n = 5, ball = false) => { const c = curve(pts, n), o = []; for (const p of c) { if (Math.abs(p[0]) > wide(p[1]) * .985 || vis(p[0], p[1]) < .05 || ball && onBall(p[0], p[1])) { if (o.length > 2) break; o.length = 0; continue; } const s = F(p[0], p[1]); o.push([s[0], s[1]]); } return o; };
  return { big: (1 - U) * sm(.93, 1, S.stripes), last: (1 - U) * sm(.93, 1, S.stripes) * sm(.3, .8, S.lid), brow, onBall, ballEdge, ballLight, wide, S, k, P3, F, vis, light, cut, lit, edge, sil, on, B, mx0, mw, cv, uv, lv, gap, drop, lipY, Cb, R, W, H, G, thOf, vOf, sx, sy: syy, nz, sway, cr, sr };
}
// ================================================================ the painting
const STR = [   // tiger marks through the skin: [points from the root, width, both sides?]. The brow carries three broken bars and an upright, as every tiger's brow does
  [[[0, -.52], [.004, -.42], [-.004, -.33], [.003, -.235]], .026, 0], [[[.028, -.40], [.085, -.415], [.14, -.395], [.175, -.36]], .024, 1], [[[.03, -.325], [.09, -.345], [.16, -.325], [.215, -.275]], .028, 1], [[[.034, -.255], [.075, -.27], [.12, -.265]], .02, 1],
  [[[.352, -.33], [.30, -.30], [.262, -.255], [.25, -.215]], .024, 1], [[[.37, -.17], [.335, -.165], [.30, -.14]], .02, 1], [[[.37, .0], [.33, .03], [.285, .042], [.225, .035]], .03, 1], [[[.352, .075], [.305, .11], [.25, .118], [.18, .098]], .032, 1], [[[.318, .15], [.275, .19], [.225, .2], [.185, .185]], .028, 1],
  [[[.27, .25], [.235, .29], [.19, .31], [.15, .3]], .03, 1], [[[.235, .33], [.2, .365], [.155, .38], [.12, .37]], .026, 1], [[[.19, .41], [.155, .435], [.11, .445]], .02, 1]];
const WR = [   // wrinkles: [points, width, both sides?, 1 = only near]
  [[[-.2, -.385], [-.1, -.405], [.0, -.395], [.09, -.41], [.19, -.38]], .008, 0], [[[-.24, -.325], [-.12, -.35], [.01, -.335], [.12, -.352], [.24, -.32]], .011, 0], [[[-.235, -.27], [-.13, -.297], [-.02, -.275], [.06, -.29], [.15, -.292], [.245, -.262]], .012, 0], [[[-.12, -.232], [-.05, -.245], [.03, -.236], [.11, -.245]], .009, 0], [[[-.16, -.44], [-.05, -.452], [.07, -.448], [.15, -.44]], .006, 0, 1],
  [[[.022, -.215], [.03, -.18], [.02, -.135], [.03, -.1]], .013, 1], [[[.052, -.225], [.062, -.19], [.05, -.16]], .009, 1], [[[.0, -.2], [.004, -.165], [-.003, -.14]], .007, 0, 1], [[[-.03, -.118], [0, -.108], [.03, -.118]], .01, 0], [[[-.026, -.092], [0, -.083], [.026, -.092]], .007, 0],
  [[[.058, -.148], [.1, -.172], [.17, -.178], [.24, -.158], [.292, -.118]], .015, 1], [[[.075, -.205], [.13, -.226], [.2, -.22], [.27, -.19], [.305, -.155]], .009, 1], [[[.1, -.196], [.15, -.205], [.2, -.2]], .006, 1, 1],
  [[[.262, -.085], [.3, -.095], [.335, -.125]], .009, 1], [[[.265, -.062], [.31, -.06], [.352, -.075]], .01, 1], [[[.258, -.04], [.3, -.025], [.345, -.028]], .008, 1], [[[.25, -.02], [.28, .0], [.32, .008]], .006, 1, 1],
  [[[.062, -.03], [.1, .004], [.16, .016], [.22, .0], [.252, -.03]], .012, 1], [[[.075, .0], [.115, .034], [.17, .042], [.215, .032]], .008, 1], [[[.09, .034], [.13, .062], [.175, .064]], .005, 1, 1],
  [[[.098, .1], [.138, .135], [.17, .19], [.182, .25], [.17, .3]], .017, 1], [[[.132, .1], [.172, .15], [.2, .215], [.2, .27]], .008, 1], [[[.195, .235], [.205, .29], [.185, .345], [.15, .38]], .009, 1],
  [[[-.085, .345], [-.04, .331], [.0, .335], [.05, .33], [.09, .346]], .014, 0], [[[-.05, .362], [.0, .35], [.055, .364]], .006, 0], [[[.0, .39], [.006, .42], [-.003, .45]], .007, 0], [[[.05, .47], [.085, .455], [.105, .425]], .007, 1], [[[.115, .33], [.105, .37], [.12, .41]], .007, 1],
  [[[.29, .06], [.262, .12], [.255, .19], [.245, .25]], .008, 1], [[[.315, .05], [.292, .11], [.283, .16]], .006, 1, 1], [[[.02, -.04], [.035, .0], [.03, .035]], .007, 1]];
const mir = (p, s) => p.map((a) => [a[0] * s, a[1]]);
export function paintFace(f) {
  const { S, k, F, on, B, cut, lit, sil, cr, sr } = f, near = S.fine, U = S.under, fam = near > .5, C = { d: mix(M.gskinS, M.gskinD, .62), ink2: mix(E.ink, M.gskinD, .25), hi: mix(M.gskinL, M.toothL, .5) };
  const silD = soft(sil), up = [-.75, -.66], from = U > .5 ? [.6, .6] : up;
  let s = `<path d="${silD}" fill="${M.gskin}"/>`, g = "";
  // ---- tones
  g += fill(cut(lit, .66), M.gskinL) + fill(cut(lit, .3, false), M.gskinS) + fill(cut(lit, .03, false), C.d) + fill(cut(lit, .87), C.hi, .85);
  // blotches of age
  { let d = "", e = ""; const n = fam ? 34 : 13; for (let i = 0; i < n; i++) { const x = (rnd(i, 1) * 2 - 1) * .33, v = -.45 + rnd(i, 2) * .85, r = (.006 + .015 * rnd(i, 3) ** 2) * (fam && i > 14 ? .55 : 1); if (Math.abs(x) > .06 && Math.abs(x) < .26 && v > -.15 && v < .02 || f.vis(clamp(x, -.98 * .3, .3), v) < .3 || Math.abs(v - VM) < .06 && Math.abs(x) < .2 || f.onBall(clamp(x, -.3, .3), v, 1.1)) continue; const p = []; for (let a = 0; a < 7; a++) { const an = a / 7 * 6.283, rr = r * (.7 + .6 * rnd(i, a + 5)); p.push(F(x + Math.cos(an) * rr, v + Math.sin(an) * rr * .8)); } i % 3 ? (d += soft(p)) : (e += soft(p)); } g += fill(d, M.gskinS, .55) + fill(e, mix(M.gskinS, M.patch, .3), .6); }
  // ---- feathering: the pen pulls every shadow out toward the light
  { let a = "", b = "", c = "", w = ""; const st = S.lite ? .056 : S.k < 480 ? .043 : lerp(.037, .024, near), T = f.W * f.H; let no = 0;
    for (let v = -.6; v < .5; v += st) for (let x = -.37; x < .37; x += st) { const id = no++, xx = x + (rnd(id, 7) - .5) * st, vv = v + (rnd(id, 8) - .5) * st; if (Math.abs(xx) > .97 * lerp(.3, .37, sm(.2, .0, vv)) || f.vis(xx, vv) < .12) continue; if (S.shawl > .6 && vv < -.52) continue;
      const L = f.light(xx, vv); if (L > .84 || L > .3 && f.onBall(xx, vv, 1.0)) continue; const e = .02, gx = f.light(xx + e, vv) - f.light(xx - e, vv), gv = f.light(xx, vv + e) - f.light(xx, vv - e), l = Math.hypot(gx, gv); if (l < .012) continue;
      const ln = lerp(.05, .036, near) * (.6 + .8 * rnd(id, 9)), dx = gx / l * ln, dv = gv / l * ln, p = F(xx, vv), r = F(clamp(xx + dx, -.36, .36), clamp(vv + dv, -.66, .5)); if (Math.hypot(r[0] - p[0], r[1] - p[1]) > ln * k * 2.2) continue;
      const bl = blade(p[0], p[1], r[0] - p[0], r[1] - p[1], k * lerp(.0105, .0062, near) * (.7 + .7 * rnd(id, 11)), .1 * (rnd(id, 12) - .5)); if (L < .1) c += bl; else if (L < .33) a += bl; else if (L < .7 && rnd(id, 13) < .62) b += bl; else if (L > .62 && L < .84 && rnd(id, 14) < .4) w += bl; }
    g += fill(b, M.gskinS, .8) + fill(w, C.hi, .55) + fill(a, C.d) + fill(c, C.ink2, .85); }
  // ---- the tiger comes through
  { const t = S.stripes, col = mix(M.gskinS, M.stripe, clamp(.24 + 1.05 * t) * sm(0, .1, t)), len = lerp(.5, 1, sm(0, .85, t)), wd = lerp(.72, 1.14, t); let d = "", e = "";
    if (t > .01) STR.forEach(([p, w, both], i) => { for (const sd of both ? [1, -1] : [1]) { const c = on(mir(p, sd), near > .4 ? 6 : 4), onb = sd === B && f.onBall(p[1][0] * sd, p[1][1], .9) ? sm(.3, .75, t) : 1, L = Math.max(4, Math.ceil(c.length * clamp(len + .16 * (rnd(i, sd) - .5), .3, 1) * lerp(.4, 1, onb))); if (c.length < 5 || onb < .02) continue; const cc = c.slice(0, L).map((q, j) => [q[0] + (rnd(i * 7 + j, sd) - .5) * k * .007, q[1] + (rnd(i * 5 + j, sd + 2) - .5) * k * .007]); d += brush(cc, k * w * wd * onb ** .5, .75, .02, .36); if (near > .3 || t > .5) for (let j = 1; j < cc.length - 1; j += 2) { const q = cc[j], o = cc[j + 1], a = Math.atan2(o[1] - q[1], o[0] - q[0]) + (j % 4 === 1 ? .5 : -.5), l = k * .034 * (.5 + rnd(i, j)); e += blade(q[0], q[1], Math.cos(a) * l, Math.sin(a) * l, k * .009, .1); } } });
    g += fill(d, col) + fill(e, col); }
  // ---- wrinkles, their lit lips under them
  { let d = "", e = "", m = ""; WR.forEach(([p, w, both, nr], i) => { if (nr && near < .3 || S.lite && [3, 7, 9, 13, 16, 26, 27, 28].includes(i)) return; for (const sd of both ? [1, -1] : [1]) { const nas = i >= 19 && i <= 21; let pp = mir(p, sd); if (nas) pp = pp.map((a) => [a[0] * (1 + sm(.06, .2, a[1]) * (.52 * S.smile + .22 * S.open)), a[1] - .02 * S.smile * sm(.1, .2, a[1])]); if (i < 5) pp = pp.map((a) => [a[0], a[1] - .012 * S.smile - .01 * S.open + .008 * Math.sin(i * 2 + a[0] * 23)]); const c = on(pp, near > .4 ? 4 : S.lite ? 2 : 3, true); if (c.length < 4) continue; const h = k * w * lerp(1, .72, near) * (1 + (nas ? .5 * S.smile : 0)); d += brush(c, h, .1, .04, .4); const o = h * 1.15; if (!S.lite || i % 2) e += brush(c.map((q) => [q[0] + (U > .5 ? -.3 : .5) * o, q[1] + (U > .5 ? -1 : 1) * o * 1.05]), h * .75, .05, .05); } });
    // hairlines and pores, near only
    if (near > .02) { for (let i = 0; i < 260 * near; i++) { const x = (rnd(i, 21) * 2 - 1) * .33, v = -.44 + .9 * rnd(i, 22); if (f.vis(x, v) < .25 || Math.abs(x - f.mx0) < f.mw && Math.abs(v - VM) < .03 || f.onBall(x, v, 1.05)) continue; const a = (rnd(i, 23) - .5) * 1.1 + (Math.abs(x) > .2 ? 1.2 * Math.sign(x) : 0), l = .012 + .024 * rnd(i, 24), c = [[x - Math.cos(a) * l, v - Math.sin(a) * l], [x, v + .004], [x + Math.cos(a) * l, v + Math.sin(a) * l]].map((q) => F(...q)); m += brush(c, k * .0036, .1, .1); }
      let po = ""; for (let i = 0; i < 330 * near; i++) { const a = rnd(i, 31) * 6.283, r = rnd(i, 32) ** .6, x = (i % 3 ? (i % 2 ? 1 : -1) * .16 : 0) + Math.cos(a) * r * .15, v = (i % 3 ? .08 : .05) + Math.sin(a) * r * .13; if (Math.abs(x) > .33 || f.vis(x, v) < .3 || f.onBall(x, v)) continue; const p = F(x, v), w = k * (.0016 + .002 * rnd(i, 33)); po += `M${Math.round(p[0])} ${Math.round(p[1])}h${Math.round(w * 10) / 10}`; } if (po) m += ""; g += po ? `<path d="${po}" stroke="${C.d}" stroke-width="${Math.round(k * .0042 * 10) / 10}" stroke-linecap="round" opacity=".7"/>` : ""; }
    g += fill(e, M.gskinL, .6) + fill(m, C.d, .8) + fill(d, C.ink2); }
  // ---- the ball: skin stretched over it, a few short wrinkles bend round it at the corner of the mouth and under the eye, a tuck where it hangs over the jaw. Never a line all round
  if (f.R > .05) { const c = f.Cb, r = f.R, cs = sm(.1, .7, S.cheek), low = f.S.fall < 0 ? -1 : 1, edge = f.ballEdge;
    const bend = (a, b, off, n = 8) => { let o = []; for (let i = 0; i <= n; i++) { const p = edge(lerp(a, b, i / n), off * (1 + .5 * Math.sin(i * .9 + a))); if (p) o.push([p[0], p[1]]); } for (let j = 0; j < 2; j++) o = o.map((q, i, z) => i && i < z.length - 1 ? [(z[i - 1][0] + 2 * q[0] + z[i + 1][0]) / 4, (z[i - 1][1] + 2 * q[1] + z[i + 1][1]) / 4] : q); return o; };
    let d = "", e = ""; for (const [a, b, off, w, t0, t1] of [[146, 190, .02, .017, .05, .02], [156, 208, .042, .014, .05, .02], [170, 202, .062, .01, .05, .02], [222, 266, .022, .014, .02, .05], [214, 250, .042, .011, .02, .05], low > 0 ? [80, 138, .006, .024, .6, .02] : [288, 240, .004, .022, .6, .02]]) { const p = bend(a, b, off); if (p.length < 5) continue; d += brush(p, k * w * cs * lerp(1, .8, near), t0, t1, .4); e += brush(p.map((q) => [q[0] + (U > .5 ? -.4 : .5) * k * w, q[1] + (U > .5 ? -1 : 1) * k * w]), k * w * .7, .05, .05); }
    // the pen goes round the ball: strokes from its foot in the shadow, bent like the ball itself, and hairline creases that run out into the face where the skin is pulled
    { let a = "", b = "", h = ""; const n = near > .3 ? 120 : S.lite ? 30 : 62; for (let i = 0; i < n; i++) { const t = (i + rnd(i, 46)) / n * 360, p = edge(t, .006 - .02 * rnd(i, 47)), l = .03 + .075 * rnd(i, 48) ** 1.5, q = edge(t + 5 * (rnd(i, 49) - .2), -l), m = edge(t + 5, -l * .5); if (!p || !q || !m) continue; const dk = f.ballLight(t, .8); if (dk < .42) { const s0 = brush([p, m, q], k * lerp(.0105, .0065, near), .9, .02, .2); if (dk < .16 && i % 3 === 0) b += s0; else a += s0; } else if (dk > .6 && i % 3 === 0) h += brush([p, m, q], k * .006, .5, .02, .2); }
      let c1 = ""; for (let i = 0; i < 22; i++) { const t = lerp(118, 268, (i + .7 * rnd(i, 44)) / 22), p = edge(t, -.012), q = edge(t + 6 * (rnd(i, 43) - .5), .025 + .04 * rnd(i, 42)); if (p && q) c1 += blade(p[0], p[1], q[0] - p[0], q[1] - p[1], k * lerp(.009, .006, near), .1); }
      g += fill(a, C.d, .85 * cs) + fill(b + c1, C.ink2, .9 * cs) + fill(h, M.gskinS, .7 * cs); }
    // a few veins under the thin skin, seen near only
    let v = ""; if (near > .25) for (let i = 0; i < 5; i++) { let a = 2.0 + i * .55, rr = .93; const pt = () => f.P3(c[0] + Math.cos(a) * r * rr * B, c[1] + Math.sin(a) * r * rr, c[2] + r * Math.sqrt(1 - rr * rr)), o = [pt()]; for (let j = 0; j < 4; j++) { a += (rnd(i, j + 50) - .5) * .5; rr -= .1; o.push(pt()); } v += brush(o, k * .0045, .8, .02, .2); } g += fill(v, M.glip, .4 * cs) + fill(e, M.gskinL, .5 * cs) + fill(d, C.ink2, .95); }
  // ---- cold rim from the upper left, inside the skin's own edge
  g += rim(sil, k * .013, up, E.rim, { min: .35, a: .85 }) + (U > .3 ? rim(sil, k * .014, [.62, .62], E.rimWarm, { min: .45, a: .6 * U }) : "");
  // her last face: the jaw stands out like a blade, ice along its edge, its own black shadow on neck and collar
  if (f.last > .01) { const jw = sil.map((p) => { const u = ((p[1] - S.y) * cr - (p[0] - S.x) * sr) / k; return [p, u]; }).filter((q) => q[1] > .06).map((q) => q[0]), c = Math.floor(jw.length / 2); s = fill(soft(jw.map((p) => [p[0] + k * .035, p[1] + k * .085])), E.hole, .85 * f.last) + s; g += rim(sil, k * .017, [-.62, .5], E.rim, { min: .5, a: .9 * f.last, inset: k * .012 }) + rim(sil, k * .009, [.7, .45], E.rim, { min: .6, a: .55 * f.last, inset: k * .014 }); }
  s += clip(silD, g) + outline(sil, Math.max(3.5, k * .02) * (1 + .15 * f.last), from) + eye(f, -1, C) + eye(f, 1, C) + nose(f, C) + mouth(f, C) + bristles(f, C);
  return s;
}
// ---------------------------------------------------------------- the eyes: a black hollow, a wrinkled lid like a walnut, one amber point
function eye(f, sd, C) {
  const { S, k, F } = f, viewR = sd * Math.sign(f.cr || 1) > 0, lid = clamp(viewR ? S.lidR ?? S.lid : S.lid), hw = .096, hh = .062 + .008 * lid, ball = sd === f.B ? S.cheek : 0, ex = .158, ey = -.073 - .008 * S.smile, near = S.fine, ls = f.last, AM = mix(E.eye, E.flame, .6 * ls);
  if (f.vis(sd * .13, ey) < .12) return "";
  const P = (u, w) => { const c = F(sd * clamp(ex + u * hw, .03, .355), ey + w * hh + u * .012 - (ball * .012 + .01 * S.smile) * sm(-.4, 1, w)); return [c[0], c[1]]; }, ar = (a, b, w, n = 10, pw = 2) => { const o = []; for (let i = 0; i <= n; i++) { const u = lerp(a, b, i / n); o.push(P(u, w(u))); } return o; };
  const al = (r, seed, j) => { const o = []; for (let i = 0; i < 22; i++) { const t = i / 22 * 6.283, c = Math.cos(t), z = Math.sin(t); o.push(P(c * r * 1.06, (z * (z > 0 ? .95 : 1.02) - .05 * c) * r * (1 + (rnd(i, seed) - .5) * j))); } return o; };
  const hol = [[-1.5, .1], [-1.35, -.75], [-.7, -1.42], [.1, -1.5], [.85, -1.28], [1.3, -.62], [1.2, .1], [1.28, .55], [.7, 1.12], [.0, 1.4], [-.65, 1.62], [-1.0, 1.2], [-1.18, .6]].map((p, i) => P(p[0] + .08 * (rnd(i, sd + 9) - .5), p[1] + .16 * (rnd(i, 12) - .5)));
  let s = fill(soft(hol), C.d), h = "";
  for (let i = 0; i < (near > .4 ? 46 : S.lite ? 14 : 26); i++) { const n = near > .4 ? 46 : S.lite ? 14 : 26, t = i / n * 6.283 + .1 * rnd(i, sd), c = Math.cos(t), z = Math.sin(t), a = P(c * 1.05, z * 1.2), b = P(c * (1.35 + .4 * rnd(i, 5)), z * (1.5 + .5 * rnd(i, 6))); h += blade(a[0], a[1], b[0] - a[0], b[1] - a[1], k * lerp(.011, .007, near), .12 * sd); }
  s += fill(h, C.d) + fill(soft([[-1.22, .12], [-1.0, -.62], [-.45, -1.22], [.2, -1.32], [.8, -1.02], [1.16, -.42], [1.24, .1], [.9, .62], [.3, 1.0], [-.4, 1.06], [-.95, .7]].map((p, i) => P(p[0] + .06 * (rnd(i, 17) - .5), (p[1] + .1 * (rnd(i, 18) - .5)) * (p[1] < 0 ? 1 - .42 * f.brow * (1 - (p[0] + 1) / 2) : 1)))), M.socket);
  const line = (u) => lerp(.36 - .56 * (1 - u * u), Math.min(-.3, -.86 * (1 - .18 * u * u) * (1 - .42 * f.brow * (1 - u) / 2)), sm(0, 1, lid)), lowE = (u) => lerp(line(u) + .02, .62 * (1 - .35 * u * u), sm(0, .8, lid)), A = -.98, Z = .98, rim0 = (u) => -Math.sqrt(Math.max(0, 1 - u * u)) * lerp(.7, .95, lid) * (1 - .4 * f.brow * (1 - u) / 2), rimD = 0, rim1 = (u) => Math.max(.36 - .56 * (1 - u * u) + .05, Math.sqrt(Math.max(0, 1 - u * u)) * .84);
  // the point: tiny, far back in the hollow
  if (lid > .06) { const gp = soft(ar(A, Z, line).concat(ar(Z, A, lowE))), lx = S.look[0] * f.cr + S.look[1] * f.sr, ly = -S.look[0] * f.sr + S.look[1] * f.cr, mid = (line(0) + lowE(0)) / 2, p = P(lx * .56 * sd, mid + ly * .32 * sm(0, 1, lid)), r = k * .0165 * (1 + .36 * ls), dot = (rr, a, c, w = 1) => { const o = []; for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283, q = rr * (.9 + .2 * rnd(i, 61)); o.push([p[0] + Math.cos(t) * q * w, p[1] + Math.sin(t) * q]); } return fill(soft(o), c, a); };
    s += clip(gp, `<path d="${gp}" fill="${E.hole}"/>` + (ls > .01 ? dot(r * 3.1, ls, mix(E.hole, AM, .2), 1.12) + dot(r * 2, ls, mix(E.hole, AM, .42), 1.06) : "") + dot(r * 1.7, .55 * (1 - ls), mix(E.hole, E.eye, .22)) + dot(r, 1, mix(E.eye, AM, .5 * ls)) + dot(r * .48, 1, E.eyeL)); }
  // upper lid: loose, heavy, lit from below on its fold
  const top = ar(A, Z, rim0), ln = ar(A, Z, line), up = top.concat([...ln].reverse()), u0 = soft(up); let g = "";
  g += fill(soft(ar(-.8, .85, (u) => lerp(rim0(u), line(u), .5)).concat(ar(.85, -.8, (u) => lerp(rim0(u), line(u), .88)))), mix(M.gskin, M.gskinS, S.under > .5 ? .15 : .5));
  for (let i = 1; i < 4; i++) g += fill(brush(ar(-.86, .88, (u) => lerp(rim0(u), line(u), i * .24 + .04 * Math.sin(u * 5 + i))), k * lerp(.0075, .005, near), .05, .05), C.ink2, .9);
  s += fill(u0, M.gskinS) + (lid < .95 ? clip(u0, g) : "");
  const lo = ar(A, Z, lowE).concat(ar(Z, A, rim1)), l0 = soft(lo); let gg = fill(soft(ar(-.7, .8, (u) => lerp(lowE(u), rim1(u), .2)).concat(ar(.8, -.7, (u) => lerp(lowE(u), rim1(u), .62)))), mix(M.gskin, M.gskinS, S.under > .5 ? 0 : .6));
  for (let i = 1; i < 3; i++) gg += fill(brush(ar(-.8, .85, (u) => lerp(lowE(u), rim1(u), i * .33 + .05 * Math.sin(u * 6 + i * 2))), k * .0065, .05, .05), C.ink2, .85);
  s += fill(l0, mix(M.gskinS, C.d, .25)) + clip(l0, gg);
  // the lid's edge: one fat arc when she enjoys herself, two when it opens
  const w = k * lerp(.024, .015, lid); s += fill(brush(ar(-1.08, 1.12, line, 14), w, .12, .06, .46) + (lid > .03 ? brush(ar(A, 1.04, lowE, 12), k * .011, .1, .1) : ""), E.ink) + fill(brush(ar(-1.1, 1.08, (u) => rim0(u) * 1.02, 12), k * .009, .1, .1), E.ink);
  // the last face: what burns in there lights the edge of its own hollow
  if (f.last > .01) { const c = mix(M.gskinS, AM, .7); s += fill(brush(ar(-.82, .88, (u) => lowE(u) + .09), k * .015, .05, .05), c, .95 * f.last) + fill(brush(ar(-.62, .9, (u) => line(u) - .07), k * .009, .05, .05), c, .8 * f.last); }
  if (lid < .9) { let la = ""; for (let i = 0; i < 6; i++) { const u = .35 + i * .13, a = P(u, line(u)), b = P(u + .16 + .05 * i, line(u) + .3 + .1 * rnd(i, 8)); la += blade(a[0], a[1], b[0] - a[0], b[1] - a[1], k * .006, -.15 * sd); } s += fill(la, E.ink, 1 - lid); }
  return s;
}
// ---------------------------------------------------------------- one nose: broad, flat, dark, a big cat's under an old woman's skin
function nose(f, C) {
  const { S, k, F } = f, near = S.fine, up = .012 * S.smile + .008 * S.open, P = (x, v, z = 0) => { const c = F(x, v - up * sm(-.02, .06, v), z); return [c[0], c[1]]; }, bi = (L) => { const r = L.map((p) => P(p[0], p[1], p[2] ?? 0)), l = L.map((p) => P(-p[0], p[1], p[2] ?? 0)).reverse(); return r.concat(l); };
  const wing = 1 + .1 * S.smile + .06 * S.open;
  const pad = bi([[.0, .018], [.036, .022], [.058, .046], [.088 * wing, .062], [.104 * wing, .09], [.094 * wing, .117], [.066, .122], [.038, .13], [.016, .142]]), d = soft(pad), nb = mix(M.gskinS, M.glip, .55), nd = mix(nb, E.ink, .5);
  let s = "", g = fill(soft(bi([[0, .11], [.045, .1], [.075, .084], [.11, .09], [.11, .15], [0, .16]])), S.under > .5 ? mix(nb, M.gskin, .35) : nd) + fill(soft(bi([[0, .03], [.028, .04], [.036, .062], [.022, .08], [0, .084]])), mix(nb, M.gskinL, S.under > .5 ? .35 : .5));
  if (S.under <= .5) g += fill(soft([P(.02, .01), P(.12, .05), P(.12, .14), P(.0, .15), P(.028, .09)]), nd, .8);
  // the leather: a net of tiny cracks
  let cr = ""; const n = near > .3 ? 60 : S.lite ? 0 : 20; for (let i = 0; i < n; i++) { const x = (rnd(i, 71) * 2 - 1) * .09, v = .03 + rnd(i, 72) * .09, a = rnd(i, 73) * 3.14, l = .012, p = P(x, v), o = P(x + Math.cos(a) * l, v + Math.sin(a) * l); cr += blade(p[0], p[1], o[0] - p[0], o[1] - p[1], k * .0045, .2); }
  g += fill(cr, nd, .85) + fill(brush([P(0, .084), P(.002, .105), P(0, .142)], k * .009, .1, .5), E.ink, .9);
  g += fill(soft([P(-.03, .045), P(-.005, .038), P(.006, .05), P(-.01, .06), P(-.028, .058)]), S.under > .5 ? M.gskinL : E.rim, .8);
  s += fill(d, nb) + clip(d, g);
  // nostrils: two flat commas, wide apart, on the underside (never a hole)
  let h = ""; for (const m of [1, -1]) h += soft([P(m * .02, .116), P(m * .034, .1), P(m * .06, .096), P(m * .08 * wing, .104), P(m * .072, .116), P(m * .05, .117), P(m * .034, .125)]); s += fill(h, E.hole);
  // the wings and the folds that hold them
  let l = ""; for (const m of [1, -1]) l += brush([P(m * .062, .047), P(m * .09 * wing, .058), P(m * .107 * wing, .088), P(m * .098 * wing, .118), P(m * .07, .123)], k * .015, .06, .2, .55) + brush([P(m * .036, -.02), P(m * .045, .01), P(m * .06, .035)], k * .008, .05, .05) + brush([P(m * .118 * wing, .065), P(m * .13 * wing, .095), P(m * .122 * wing, .122)], k * .009, .05, .05);
  l += brush([P(-.06, .124), P(-.03, .134), P(0, .146), P(.03, .134), P(.06, .124)], k * .012, .1, .1); return s + fill(l, E.ink);
}
// ---------------------------------------------------------------- the mouth: shut and sunken, the kind smile, the jaw twice too long, the lips that take a peanut
function mouth(f, C) {
  const { S, k, F, mw, mx0, lipY, gap, P3 } = f, near = S.fine, N = 26, Lp = S.lips, ls = f.last, TO = mix(M.tooth, M.toothL, .75 * ls), TS = mix(M.toothS, M.tooth, .4 * ls);
  if (Math.abs(S.yaw) > 80) return "";
  const eps = .0008, cor = clamp(1 - .02), at = (u, low, dv = 0, z = 0) => { const x = mx0 + u * mw * cor, c = F(x, low ? VM + eps + dv : VM - eps - dv, z); return [c[0], c[1]]; };
  const upL = [], loL = []; for (let i = 0; i <= N; i++) { const u = lerp(-1, 1, i / N); upL.push(at(u, 0)); loL.push(at(u, 1)); }
  const lipU = lerp(.017, .012, S.smile) * (1 - .3 * S.open), lipD = .02 * (1 - .3 * S.open), hole = soft(upL.concat([...loL].reverse())); let s = "";
  const bow = (u) => 1 - Math.abs(u) ** 2.2;
  if (Lp > .02) s += pout(f, C);
  const thin = 1 - sm(0, .5, Lp);
  if (thin > .02) { const a = [], b = []; for (let i = 0; i <= N; i++) { const u = lerp(-1, 1, i / N); a.push(at(u, 0, lipU * thin * (.25 + bow(u) - .3 * Math.exp(-u * u * 60)))); b.push(at(u, 1, lipD * thin * (.2 + bow(u)))); }
    const U0 = soft(a.concat([...upL].reverse())), L0 = soft(b.concat([...loL].reverse())); s += fill(U0, mix(M.glip, C.d, .35)) + fill(L0, M.glip) + fill(brush(loL.slice(6, 20).map((p, i) => { const q = b[i + 6]; return [lerp(p[0], q[0], .55), lerp(p[1], q[1], .55)]; }), k * .009, .05, .05), S.under > .5 ? M.gskinL : M.gskin, .85) + fill(brush(a, k * .006, .1, .1) + brush(b, k * .009, .1, .1), C.ink2, .9);
    // purse-string wrinkles
    let w = ""; const m = near > .3 ? 23 : 13; for (let i = 0; i < m; i++) { const u = lerp(-.88, .88, (i + .3 * rnd(i, 81)) / (m - 1)), l = (.028 + .035 * rnd(i, 82)) * (1 - .5 * S.smile), p = at(u, 0, .006), q = at(u * 1.1, 0, l + .012), r = at(u, 1, .012), t = at(u * 1.08, 1, l * .8 + .016); w += blade(p[0], p[1], q[0] - p[0], q[1] - p[1], k * lerp(.0105, .0075, near), .08 * Math.sign(u)) + blade(r[0], r[1], t[0] - r[0], t[1] - r[1], k * lerp(.009, .0065, near), -.08 * Math.sign(u)); } s += fill(w, C.ink2, .95); }
  if (gap > .004) {
    let g = `<path d="${hole}" fill="${M.mouth}"/>`; const big = sm(.02, .12, gap), Hh = gap;
    if (S.open > .15) {   // the throat and a grey tongue lying in the long jaw
      const o = S.open, Tt = (u, w) => { const c = F(mx0 + u * mw, VM + eps, -.1); return [c[0], c[1] - 0 + 0, 0] && (() => { const a = at(u, 0), b = at(u, 1); return [lerp(a[0], b[0], w), lerp(a[1], b[1], w)]; })(); }, tg = [Tt(-.5, .97), Tt(-.52, .78), Tt(-.36, .62), Tt(-.1, .585), Tt(0, .61), Tt(.12, .585), Tt(.38, .63), Tt(.52, .8), Tt(.5, .97)];
      g += fill(soft([Tt(-.72, .1), Tt(-.3, .02), Tt(.3, .02), Tt(.72, .1), Tt(.5, .34), Tt(0, .42), Tt(-.5, .34)]), M.gum, .9 * sm(.15, .5, o)); for (let i = 0; i < 4; i++) g += fill(brush([Tt(-.5 + .06 * i, .12 + .07 * i), Tt(0, .2 + .075 * i), Tt(.5 - .06 * i, .12 + .07 * i)], k * .006, .05, .05), M.gumL, .5 * sm(.2, .6, o));
      g += fill(soft(tg), M.tongue) + fill(soft([Tt(-.34, .9), Tt(-.4, .76), Tt(-.26, .66), Tt(-.1, .64), Tt(-.08, .8), Tt(-.14, .92)]), M.gumL, .8) + fill(brush([Tt(0, .62), Tt(.02, .75), Tt(0, .95)], k * .011, .2, .1), E.ink) + fill(brush(tg, k * .009, .2, .2), E.ink); }
    const gu = [], gl = [], hU = Math.min(.04, Hh * .3), hL = Math.min(.038, Hh * .3); for (let i = 0; i <= N; i++) { const u = lerp(-1, 1, i / N), a = upL[i], b = loL[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) / k || 1e-6, c = .75 + .25 * Math.cos(u * 40), hu = Math.min(hU * c / l, .42), hl = Math.min(hL * c / l, .42); gu.push([lerp(a[0], b[0], hu), lerp(a[1], b[1], hu)]); gl.push([lerp(b[0], a[0], hl), lerp(b[1], a[1], hl)]); }
    g += fill(soft(upL.concat([...gu].reverse())), M.gum) + fill(soft(loL.concat([...gl].reverse())), M.gum) + fill(brush(gu.slice(3, -3).map((p, i) => [lerp(p[0], upL[i + 3][0], .55), lerp(p[1], upL[i + 3][1], .55)]), k * .008, .05, .05) + brush(gl.slice(3, -3).map((p, i) => [lerp(p[0], loL[i + 3][0], .5), lerp(p[1], loL[i + 3][1], .5)]), k * .01, .05, .05), M.gumL, .9);
    // far too many small crooked teeth, none like the next
    const nT = Math.round(lerp(13, 21, S.smile) * lerp(1, .82, S.open) * (1 - .16 * f.big)), row = (low) => { let a = "", b = "", c = "", o = ""; for (let pass = 0; pass < 2; pass++) for (let i = 0; i < nT; i++) { if ((i % 2 === 0) !== (pass === 0)) continue; const sd = low ? 100 : 0, u = lerp(-.93, .93, (i + .5 + .5 * (rnd(i, sd + 1) - .5)) / nT), fi = (u + 1) / 2 * N, j = Math.min(N - 1, Math.floor(fi)), fr = fi - j, A = low ? loL : upL, Z = low ? upL : loL, mix2 = (Q) => [lerp(Q[j][0], Q[j + 1][0], fr), lerp(Q[j][1], Q[j + 1][1], fr)], r = mix2(low ? gl : gu), l0 = mix2(A), z = mix2(Z), room = Math.hypot(z[0] - r[0], z[1] - r[1]);
        const fang = Math.abs(Math.abs(u) - (low ? .5 : .4)) < .07 ? 1 : 0, L = Math.min(k * (.032 + .034 * rnd(i, sd + 2) + .042 * fang) * (1 + .7 * S.open + .25 * ls), room * (fang ? .58 + .06 * ls : lerp(.36 - .05 * ls, .46 - .07 * ls, Math.abs(u)))) * big, w = k * mw * 2 / nT * (.72 + .26 * rnd(i, sd + 3) + .2 * fang), dx = z[0] - r[0], dy = z[1] - r[1], dl = Math.hypot(dx, dy) || 1, le = (rnd(i, sd + 4) - .5) * .7, vx = dx / dl + -dy / dl * le, vy = dy / dl + dx / dl * le, nx = -vy, ny = vx, b0 = [lerp(r[0], l0[0], .35), lerp(r[1], l0[1], .35)], cu = (rnd(i, sd + 5) - .5) * .5;
        if (L < k * .006) continue; const p = [[b0[0] + nx * w * .5, b0[1] + ny * w * .5], [r[0] + nx * w * .56 + vx * L * .3, r[1] + ny * w * .56 + vy * L * .3], [r[0] + vx * L * .78 + nx * w * (.2 + cu * .4), r[1] + vy * L * .78 + ny * w * (.2 + cu * .4)], [r[0] + vx * L + nx * w * cu, r[1] + vy * L + ny * w * cu]], m = [[r[0] + vx * L * .76 - nx * w * (.24 - cu * .4), r[1] + vy * L * .76 - ny * w * (.24 - cu * .4)], [r[0] - nx * w * .52 + vx * L * .28, r[1] - ny * w * .52 + vy * L * .28], [b0[0] - nx * w * .48, b0[1] - ny * w * .48]], pt = (h) => `M${h.map((v) => v.map((c) => Math.round(c * 5) / 5).join(" ")).join("L")}Z`, tip = p[3];
        const D = `M${[p[0], p[1]].map((v) => v.map((c) => Math.round(c * 2) / 2).join(" ")).join("L")}Q${p[2].map((c) => Math.round(c * 2) / 2).join(" ")} ${tip.map((c) => Math.round(c * 2) / 2).join(" ")}Q${m[0].map((c) => Math.round(c * 2) / 2).join(" ")} ${m[1].map((c) => Math.round(c * 2) / 2).join(" ")}L${m[2].map((c) => Math.round(c * 2) / 2).join(" ")}Z`;
        const far = Math.abs(u) > .68; g += `<path d="${D}" fill="${far ? mix(TO, TS, .55) : rnd(i, sd + 6) < .22 ? mix(TO, TS, .4) : TO}" stroke="${E.ink}" stroke-width="${Math.round(k * lerp(.0085, .0065, near) * 10) / 10}" stroke-linejoin="round"/>`;
        a += pt([[lerp(r[0], b0[0], .6) - nx * w * .4, lerp(r[1], b0[1], .6) - ny * w * .4], [r[0] + vx * L * .8 + nx * w * cu * .7, r[1] + vy * L * .8 + ny * w * cu * .7], [r[0] - nx * w * .06, r[1] - ny * w * .06]]); if (!far) b += blade(r[0] + nx * w * .2 + vx * L * .1, r[1] + ny * w * .2 + vy * L * .1, vx * L * .55 + nx * w * cu * .4, vy * L * .55 + ny * w * cu * .4, w * .28, 0); } g += fill(a, TS, .8) + fill(b, M.toothL); };
    row(1); row(0);
    if (S.open > .25 || S.smile > .5) { const n = S.open > .25 ? 3 : 1; for (let i = 0; i < n; i++) { const u = [-.55, .34, .62][i], a = at(u, 0), b = at(u + (rnd(i, 91) - .5) * .2, 1), m = [(a[0] + b[0]) / 2 + k * .012 * (i - 1), lerp(a[1], b[1], .62)]; g += fill(brush([[lerp(a[0], b[0], .1), lerp(a[1], b[1], .1)], m, b], k * .0055, 1, 1.2, .5), E.spit, .75); } }
    s += clip(hole, g) + fill(brush(upL, k * .017, .25, .25), E.ink) + fill(brush(loL, k * .016, .25, .25), E.ink);
  } else { const c = upL.map((p, i) => [(p[0] + loL[i][0]) / 2, (p[1] + loL[i][1]) / 2]); s += fill(brush(c, k * .021 * thin, .3, .3) + (Lp < .4 ? "" : ""), E.ink); }
  // the corners: the skin is pulled into them
  if (S.open > .2) { let a = "", b = ""; const o = sm(.2, .8, S.open), G = (x, v) => F(clamp(x, -f.wide(v) * .96, f.wide(v) * .96), v); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const x = mx0 + m * (mw + .02 + .034 * i), t = VM - .035 - .012 * i, z = VM + .1 + .035 * (2 - i), p = [G(x, t), G(x + m * .012, VM - .004), G(x + m * .004, VM + .03), G(x - m * .02, z)]; a += brush(p, k * .03 * o * (1 - .22 * i), .05, .02, .45); b += brush(p.map((q) => [q[0] - m * k * .014, q[1]]), k * .008 * o, .1, .1); } s += fill(a, E.hole) + fill(b, M.gskinL, .7); }
  let c = ""; for (const m of [-1, 1]) { const w = k * .014; if (m === f.B && S.cheek > .5 && S.smile + S.open < .2) continue; const x = mx0 + m * mw, a = F(x, VM), j = [F(x + m * .022, VM - .035 - .03 * S.smile), F(x + m * .03, VM + .05), F(x + m * .012, VM + .1)]; c += brush([a, F(x + m * .02, VM - .012), j[0]], w, .5, .02, .3) + brush([a, F(x + m * .022, VM + .015), j[1], j[2]], w * .9, .5, .02, .3); if (S.smile > .1 || S.open > .3) for (let i = 1; i < 3; i++) { const X = (d) => clamp(x + m * d, -f.wide(VM) * .95, f.wide(VM) * .95); c += brush([F(X(.016 * i), VM - .055), F(X(.022 + .018 * i), VM - .012), F(X(.02 + .018 * i), VM + .05), F(X(.004 + .014 * i), VM + .1)], k * .009 * Math.max(S.smile, S.open), .02, .02); } } s += fill(c, E.ink);
  return s;
}
// grey lips like a horse's: two soft pads that reach
function pout(f, C) {
  const { S, k, F, mx0, gap } = f, L = S.lips, near = S.fine, c0 = F(mx0, VM - .001, .05 * L), c1 = F(mx0, VM + .001, .05 * L), cr = f.cr, sr = f.sr, P = (c, u, w) => { const X = u * k, Y = w * k; return [c[0] + X * cr - Y * sr, c[1] + X * sr + Y * cr]; };
  const wU = lerp(.15, .155, L), hU = lerp(.02, .15, L), wD = lerp(.13, .125, L), hD = lerp(.02, .105, L), g0 = .006 * L; let s = "";
  const lo = [[-wD, -.004], [-wD * 1.02, hD * .45], [-wD * .66, hD * .92], [0, hD * 1.04], [wD * .66, hD * .9], [wD * 1.02, hD * .42], [wD, -.006], [wD * .5, .008], [0, .003], [-wD * .5, .009]].map((p) => P(c1, ...p)), up = [[-wU, .008], [-wU * 1.1, -hU * .34], [-wU * .74, -hU * .86], [-wU * .26, -hU * 1.02], [0, -hU * .93], [wU * .26, -hU * 1.02], [wU * .76, -hU * .84], [wU * 1.1, -hU * .32], [wU, .01], [wU * .55, .017], [wU * .16, .004], [0, -.012], [-wU * .16, .004], [-wU * .55, .018]].map((p) => P(c0, ...p));
  const pad = (pts, c, w, h, dir) => { const d = soft(curve(pts.concat([pts[0]]), 3)), low = S.under > .5; let g = ""; const T = (u, v) => P(c, u * w, v * h * dir);
    g += fill(soft([T(-1.2, .5), T(-.6, dir < 0 ? .62 : .5), T(0, dir < 0 ? .7 : .55), T(.6, .6), T(1.2, .5), T(1.2, 1.3), T(-1.2, 1.3)]), dir < 0 === low ? C.d : mix(M.gskin, M.glip, .35), .85) + fill(soft([T(-.7, .3), T(-.2, .2), T(.35, .2), T(.8, .32), T(.4, .42), T(-.2, .44)]), dir < 0 ? M.gskin : M.gskinL, .75);
    let w1 = "", w2 = ""; const n = near > .3 ? 13 : 9; for (let i = 0; i < n; i++) { const u = lerp(-.92, .92, i / (n - 1)) + .06 * (rnd(i, dir + 5) - .5), a = T(u * 1.06, .98), b = T(u * .92, .62 - .36 * rnd(i, dir + 7)), m = [(a[0] + b[0]) / 2 + (rnd(i, 3) - .5) * k * .01, (a[1] + b[1]) / 2]; w1 += brush([a, m, b], k * .011, .8, .02, .2); w2 += brush([[a[0] + k * .009, a[1]], [m[0] + k * .009, m[1]], [b[0] + k * .008, b[1]]], k * .006, .5, .02, .3); }
    g += fill(w2, M.gskinL, .55) + fill(w1, C.ink2, .9); const wet = []; for (let i = 0; i < 4; i++) { const a = T(-.62 + i * .4, .17 + .05 * rnd(i, 9)), b = T(-.5 + i * .4, .15); wet.push(brush([a, b], k * .012)); } g += fill(wet.join(""), E.spit, .8);
    return fill(d, M.glip) + clip(d, g) + outline(curve(pts.concat([pts[0]]), 3).slice(0, -1), Math.max(3, k * .016), low ? [.5, .7] : [-.7, -.7]); };
  s += `<path d="${soft([P(c0, -wU * .85, -.01), P(c0, 0, -.03), P(c0, wU * .85, -.01), P(c1, wD * .8, .02), P(c1, 0, .035), P(c1, -wD * .8, .02)])}" fill="${E.hole}"/>` + pad(lo, c1, wD, hD, 1) + pad(up, c0, wU, hU, -1);
  return s;
}
// white hairs on chin and lip, spots they grow from, crumbs of shell
function bristles(f, C) {
  const { S, k, F } = f, near = S.fine, hang = f.S.fall < 0 ? -1 : 1; let d = "", o = "", n = "";
  for (let i = 0; i < 6; i++) { const x = (rnd(i, 101) - .5) * .17, v = .42 + .07 * rnd(i, 102); if (f.vis(x, v) < .1) continue; const p = F(x, v), l = k * (.05 + .1 * rnd(i, 103)), a = (90 + (rnd(i, 104) - .5) * 60) * RAD, dx = Math.cos(a) * l + S.lag[0] * k * .03, dy = Math.sin(a) * l; d += blade(p[0], p[1], dx, dy, k * .0048, .5 * (rnd(i, 105) - .5)); }
  for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const x = m * (.05 + .022 * i), v = .165 + .014 * (i % 3), p = F(x, v); if (f.vis(x, v) < .15) continue; n += `M${Math.round(p[0])} ${Math.round(p[1])}h.1`; if (S.lips < .3 && i > 0) { const a = (m > 0 ? 18 : 162) + (i - 2) * 9 * m, l = k * (.1 + .07 * rnd(i, m + 3)), an = a * RAD, X = Math.cos(an) * l, Y = Math.sin(an) * l; o += blade(p[0], p[1], X * f.cr - Y * f.sr, X * f.sr + Y * f.cr, k * .0055, .14 * m); } }
  let s = `<path d="${n}M0 0" stroke="${E.ink}" stroke-width="${Math.round(k * .009 * 10) / 10}" stroke-linecap="round"/>` + fill(o, M.hairL, .8) + fill(d, M.hairL);
  if (S.crumbs) { for (let i = 0; i < 4; i++) { const u = [-.5, .1, .42, -.15][i], v = [.012, .018, .045, .1][i], p = F(f.mx0 + u * f.mw * .7, VM + .002 + v), r = k * (.006 + .005 * rnd(i, 111)), q = []; for (let j = 0; j < 5; j++) q.push([p[0] + Math.cos(j * 1.257) * r * (.6 + .7 * rnd(i, j)), p[1] + Math.sin(j * 1.257) * r * (.6 + .6 * rnd(j, i))]); s += inked(hard(q), i % 2 ? M.nut : M.nutL, Math.max(1, k * .004)); } }
  return s;
}
