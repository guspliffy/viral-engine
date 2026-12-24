// White foam, red foam: FILE WEIGHT of a finished frame (from The ladle, scene-c): slim(svg) -> the same picture on half pixels in relative steps, smooth runs fused (never more than 0.45 px beside the drawing), outlines used twice written once. Put it round a whole frame body as the LAST step. slim(svg, 1) = whole pixels, for things at the back.
const NARG = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }, num = (v) => { const r = String(v); return r.startsWith("0.") ? r.slice(1) : r.startsWith("-0.") ? "-" + r.slice(2) : r; };
// fuse(segs): runs of small smooth pieces become one longer curve where it stays within TOL px of the drawing, points that lie on a straight line go. segs = [[cmd, ...absolute numbers], x0, y0]
const TOL = 0.44;
function fuse(S) {
  const out = []; let i = 0; const near = (p, L) => { let m = 1e9; for (let q = 1; q < L.length; q++) { const [ax, ay] = L[q - 1], [bx, by] = L[q], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l)) : 0, d = Math.hypot(p[0] - ax - dx * u, p[1] - ay - dy * u); if (d < m) m = d; } return m; };
  while (i < S.length) { const a = S[i]; let j = i;
    if (a.c === "c") { let best = a; const pts = [], len = Math.hypot(a.g[4] - a.x, a.g[5] - a.y); let tot = len; while (j + 1 < S.length && S[j + 1].c === "c" && j - i < 7) { const p = S[j], n = S[j + 1], ux = n.x - p.g[2], uy = n.y - p.g[3], vx = n.g[0] - n.x, vy = n.g[1] - n.y, lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); if (lu < 1e-6 || lv < 1e-6 || (ux * vx + uy * vy) / (lu * lv) < 0.985) break;
        pts.push([n.x, n.y], [(n.x + 3 * n.g[0] + 3 * n.g[2] + n.g[4]) / 8, (n.y + 3 * n.g[1] + 3 * n.g[3] + n.g[5]) / 8]); const ln = Math.hypot(n.g[4] - n.x, n.g[5] - n.y); tot += ln; const f1 = tot / (len || 1), f2 = tot / (ln || 1), x3 = n.g[4], y3 = n.g[5], g = [a.x + (a.g[0] - a.x) * f1, a.y + (a.g[1] - a.y) * f1, x3 + (n.g[2] - x3) * f2, y3 + (n.g[3] - y3) * f2, x3, y3];
        const L = []; for (let q = 0; q <= 14; q++) { const u = q / 14, v = 1 - u; L.push([v * v * v * a.x + 3 * v * v * u * g[0] + 3 * v * u * u * g[2] + u * u * u * x3, v * v * v * a.y + 3 * v * v * u * g[1] + 3 * v * u * u * g[3] + u * u * u * y3]); }
        const m0 = [(a.x + 3 * a.g[0] + 3 * a.g[2] + a.g[4]) / 8, (a.y + 3 * a.g[1] + 3 * a.g[3] + a.g[5]) / 8]; if (near(m0, L) > TOL || pts.some((p2) => near(p2, L) > TOL)) break; best = { c: "c", x: a.x, y: a.y, g }; j++; } out.push(best); }
    else if (a.c === "l") { const pts = []; while (j + 1 < S.length && S[j + 1].c === "l" && j - i < 24) { const n = S[j + 1]; pts.push([n.x, n.y]); if (pts.some((p2) => near(p2, [[a.x, a.y], [n.g[0], n.g[1]]]) > TOL)) break; j++; } out.push(j > i ? { c: "l", x: a.x, y: a.y, g: S[j].g } : a); }
    else out.push(a); i = j + 1; }
  return out;
}
export function slim(svg, st = 0.5, pre = "sl") {   // pre: its own id prefix for every slim() inside a frame that is slimmed again
  const R = (v) => Math.round(v / st) * st + 0, seen = new Map();
  let s = svg.replace(/ d="([^"]*)"/g, (m0, d) => {
    let out = "", last = "", cur = "", x = 0, y = 0, X = 0, Y = 0, sx = 0, sy = 0, SX = 0, SY = 0; // x, y true pen, X, Y the pen as it is written
    const put = (L) => { for (const v of L) { const q = num(v); out += last === "" || q[0] === "-" || (q[0] === "." && last.includes(".")) ? q : " " + q; last = q; } };
    let segs = [], bad = false;
    for (const [, c, body] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const l = c.toLowerCase(), n = NARG[l], rel = c === l, a = (body.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number); if (n === undefined || l === "a" || (n && a.length % n)) { bad = true; break; }
      if (!n) { segs.push({ c: "z", x, y, g: [] }); x = sx; y = sy; continue; }
      if (!segs.length && (l !== "m" || a.length > 2)) { bad = true; break; }
      for (let i = 0; i < a.length; i += n) { const bx = rel ? x : 0, by = rel ? y : 0, g = l === "h" ? [bx + a[i], y] : l === "v" ? [x, by + a[i]] : Array.from({ length: n }, (_, j) => a[i + j] + (j % 2 ? by : bx)), k = l === "h" || l === "v" || (l === "m" && i > 0) ? "l" : l; segs.push({ c: k, x, y, g }); x = g[g.length - 2]; y = g[g.length - 1]; if (k === "m") { sx = x; sy = y; } } }
    if (bad) return m0;
    for (const q of /[stST]/.test(d) ? segs : fuse(segs)) { if (q.c === "z") { out += "z"; cur = "z"; last = ""; X = SX; Y = SY; continue; }
      const first = out === "", g = q.g, o = []; for (let j = 0; j < g.length; j += 2) o.push(R(g[j] - X), R(g[j + 1] - Y)); let k = q.c; if (k === "l" && o[0] === 0 && o[1] === 0) continue; if (k === "l" && o[1] === 0) { k = "h"; X += o[0]; o.length = 1; } else if (k === "l" && o[0] === 0) { k = "v"; Y += o[1]; o.shift(); } else { X += o[o.length - 2]; Y += o[o.length - 1]; }
      if (k === "m") { SX = X; SY = Y; } if (k !== cur || k === "m") { out += first ? "M" : k; last = ""; cur = k; } put(o); if (k === "m") cur = first ? "M" : "l"; }
    if (out.length > 80) seen.set(out, (seen.get(out) ?? 0) + 1);
    return ` d="${out}"`; });
  const ids = new Map(); let k = 0, defs = ""; for (const [d, n] of seen) if (n > 1) { ids.set(d, `${pre}${k}`); defs += `<path id="${pre}${k++}" d="${d}"/>`; }
  s = s.replace(/<path((?: [\w:-]+="[^"]*")*?) d="([^"]*)"((?: [\w:-]+="[^"]*")*)\/>/g, (m, a, d, b) => (ids.has(d) && !/ id=/.test(a + b) ? `<use href="#${ids.get(d)}"${a}${b}/>` : m));
  return (defs ? `<defs>${defs}</defs>` : "") + s;
}
