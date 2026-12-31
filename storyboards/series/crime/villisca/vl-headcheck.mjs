// HEADCHECK for the Villisca draft (Jonny 2 Dec 2026: "heads are not attached to the body, hair is in front of the neck").
// Draws every shot with people at 12 fps (the real picture path, villisca.mjs parts(t)) with the collector HC of
// tools/svg2d/lib/crime-villisca.mjs on (it records geometry only, the picture does not change) and reports, per person and frame:
//   ATTACH   the head's lower edge (skull ring) must overlap the neck top by >= 8 % of the head height at the neck's centre and both top
//            corners, and the neck base (centre + both corners) must sit inside the body outline, >= 3 px under its top edge
//   HAIR     front hair (the shapes drawn over the face) covers the face below the brow line anywhere but the outer 15 % of the face
//            width at each side (front / 3/4 heads); in profile: anywhere in front of the ear line below the brow line. The hit names the
//            part it covers: eye, nose, mouth, chin, or cheek/temple
//   BRAID    a plait hangs across the throat (overlaps the neck outline)
//   BACKHAIR (only with --old = the draft-2 draw order) the hair mass that hangs behind the neck is drawn over the neck
//   node storyboards/series/crime/villisca/vl-headcheck.mjs [--shots S08,S09] [--fps 12] [--old] [--list]   (--list: who was checked in each shot: person:kind+view, f=fig s=side-fig/sleeper, f/s/b = front/side/back head)
// Exit 1 on any hit. Deterministic (time only).
import { HC } from "../../../../tools/svg2d/lib/crime-villisca.mjs";
import { neckPoints } from "../../../../tools/svg2d/lib/limbs.mjs";
import * as S from "./villisca.mjs";
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : d; };
const FPS = +opt("--fps", 12), ONLY = opt("--shots", "") ? opt("--shots", "").split(",") : null, OLD = A.includes("--old");
HC.on = true; HC.old = OLD;
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const ext = (P, v, ax) => { const o = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[ax] > v) !== (b[ax] > v)) o.push(a[1 - ax] + ((v - a[ax]) * (b[1 - ax] - a[1 - ax])) / (b[ax] - a[ax])); } return o.length ? [Math.min(...o), Math.max(...o)] : null; };
const colExt = (P, x) => ext(P, x, 0), rowExt = (P, y) => ext(P, y, 1);
const toLocal = (R, [x, y]) => { const T = R.T, a = (-(T.r || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), k = T.sx || 1, dx = x - T.x, dy = y - T.y; const lx = (dx * c - dy * s) / k; return [R.cur.flip ? -lx : lx, (dx * s + dy * c) / k]; };
const neckQuad = (o) => { const { bx, by, tx, ty } = neckPoints(o), wT = o.wTop, wB = o.wBot, L = Math.hypot(tx - bx, ty - by) || 1, nx = -(ty - by) / L, ny = (tx - bx) / L;
  return { base: [bx, by], top: [tx, ty], P0: [bx + nx * wB, by + ny * wB], P3: [bx - nx * wB, by - ny * wB], P1: [tx + nx * wT, ty + ny * wT], P2: [tx - nx * wT, ty - ny * wT] }; };
const bbox = (P) => [Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))];

function check(R) {
  const out = [], c = R.cur, ring = c.ring, [rx0, ry0, rx1, ry1] = bbox(ring), headH = ry1 - ry0, Q = neckQuad(R.neck);
  // ATTACH
  for (const [nm, p] of [["centre", Q.top], ["corner", Q.P1], ["corner", Q.P2]]) { const [lx, ly] = toLocal(R, p), ce = colExt(ring, lx);
    if (!ce) { out.push({ type: "ATTACH", why: `neck top ${nm} outside the head (x ${lx.toFixed(1)})`, v: 99 }); continue; }
    const ov = ce[1] - ly; if (ov < 0.08 * headH) out.push({ type: "ATTACH", why: `neck top ${nm} overlaps the head's lower edge by ${(100 * ov / headH).toFixed(1)} % (< 8 %)`, v: 8 - 100 * ov / headH }); }
  const tc = colExt(R.torso, Q.base[0]), top = tc ? tc[0] : 1e9;
  for (const [nm, p] of [["centre", Q.base], ["left", Q.P0], ["right", Q.P3]]) if (!inPoly(p[0], p[1], R.torso)) out.push({ type: "ATTACH", why: `neck base ${nm} outside the body outline`, v: 50 });
  if (Q.base[1] - top < 3) out.push({ type: "ATTACH", why: `neck base only ${(Q.base[1] - top).toFixed(1)} px under the shoulder line`, v: 3 - (Q.base[1] - top) });
  // HAIR over the face
  if (c.view === "front" || c.view === "side") {
    const hits = new Map(); let n = 0, bb = null;
    const note = (cls, x, y) => { n++; hits.set(cls, (hits.get(cls) || 0) + 1); bb = bb ? [Math.min(bb[0], x), Math.min(bb[1], y), Math.max(bb[2], x), Math.max(bb[3], y)] : [x, y, x, y]; };
    if (c.view === "front") { const browY = c.ey - c.er * 1.5, eyes = [-1, 1].map((sd) => [c.fx(sd * c.ex), sd === c.fs ? c.xF : c.xN]);
      for (let y = Math.max(browY, ry0); y <= ry1; y += 2) { const re = rowExt(ring, y); if (!re) continue; const W = re[1] - re[0];
        for (let x = re[0] + 0.15 * W; x <= re[1] - 0.15 * W; x += 2) { if (!c.FP.some((P) => inPoly(x, y, P))) continue;
          const cls = eyes.some(([cx, k]) => Math.abs(x - cx) <= c.er * 1.3 * k && Math.abs(y - c.ey) <= c.er * 1.1) ? "eye" : Math.abs(x - c.nx) <= c.nw * 1.2 && y >= c.ny - 0.16 * c.hh && y <= c.ny + 0.06 * c.hh ? "nose" : Math.abs(x - c.mx) <= c.mw * 1.1 && Math.abs(y - c.my) <= 0.1 * c.hh ? "mouth" : y >= 0.8 * c.hh ? "chin" : "cheek/temple"; note(cls, x, y); } } }
    else { const browY = c.ey - c.er * 1.5, xf = c.ear.x + c.ear.rx * 0.55 + 0.14 * c.hd;
      for (let y = Math.max(browY, ry0); y <= ry1; y += 2) { const re = rowExt(ring, y); if (!re) continue;
        for (let x = xf; x <= re[1]; x += 2) { if (!c.FP.some((P) => inPoly(x, y, P))) continue;
          const cls = Math.abs(x - c.exx) <= c.er * 1.0 && Math.abs(y - c.ey) <= c.er * 1.0 ? "eye" : y >= 0.8 * c.hh ? "chin" : y >= 0.45 * c.hh ? "mouth" : y >= 0.2 * c.hh ? "nose" : "cheek/temple"; note(cls, x, y); } } }
    if (n >= 6) out.push({ type: "HAIR", why: `front hair over the face: ${[...hits].map(([k, v]) => `${k} ${v * 4}px2`).join(", ")} at x ${bb[0].toFixed(0)}..${bb[2].toFixed(0)} y ${bb[1].toFixed(0)}..${bb[3].toFixed(0)}`, v: n });
  }
  // BRAID across the throat: samples along each plait axis (card coords) against the neck outline
  if (c.BR && c.BR.length) { const fr_ = (A, B) => ((A[0] > B[0]) !== !!c.flip ? [A, B] : [B, A]), [fb, bb_] = fr_(Q.P0, Q.P3), [ft, bt_] = fr_(Q.P1, Q.P2), mix2 = (A, B, u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u],
    NQ = c.view === "side" ? [mix2(Q.base, fb, 0.3), fb, ft, mix2(Q.top, ft, 0.3)] : [Q.P0, Q.P1, Q.P2, Q.P3], T = R.T, a = ((T.r || 0) * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a), k = T.sx || 1, w = c.brW || 10;
    for (const ax of c.BR) { let bad = 0; for (let i = 0; i < ax.length - 1; i++) for (let u = 0; u <= 1; u += 0.25) for (const off of [-w * 0.3, 0, w * 0.3]) { let lx = ax[i][0] + (ax[i + 1][0] - ax[i][0]) * u + off, ly = ax[i][1] + (ax[i + 1][1] - ax[i][1]) * u; if (c.flip) lx = -lx;
      const px = T.x + (lx * cs - ly * sn) * k, py = T.y + (lx * sn + ly * cs) * k; if (inPoly(px, py, NQ)) bad++; }
      if (bad > 2) out.push({ type: "BRAID", why: `plait crosses the throat (${bad} samples in the neck)`, v: bad }); } }
  // BACKHAIR drawn over the neck (draft-2 order only)
  if (OLD && c.BKP && c.BKP.length && c.view !== "back") { let bad = 0;
    for (const P of c.BKP) for (const u of [0.3, 0.5, 0.7, 0.9]) { const [lx, ly] = toLocal(R, [Q.base[0] + (Q.top[0] - Q.base[0]) * u, Q.base[1] + (Q.top[1] - Q.base[1]) * u]); if (inPoly(lx, ly, P)) bad++; }
    if (bad) out.push({ type: "BACKHAIR", why: `back hair mass drawn over the neck (${bad} samples)`, v: bad }); }
  return out;
}

const groups = new Map(), perShot = {}, cover = {}; let frames = 0, hitsN = 0, people = 0;
for (const sh of S.TIMELINE) { if (ONLY && !ONLY.includes(sh.id)) continue;
  for (let k = 0; sh.at + k / FPS < sh.end - 1e-6; k++) { const t = sh.at + k / FPS; HC.rec.length = 0; S.parts(t); frames++;
    const seen = new Set();
    for (const R of HC.rec) { people++; { const ck = `${R.who}:${R.kind[0]}${R.cur.view[0]}`; (cover[sh.id] ||= {})[ck] = (cover[sh.id][ck] || 0) + 1; } const key = R.who + "|" + R.kind; let hs;
      try { hs = check(R); } catch (e) { hs = [{ type: "ERR", why: String(e.stack).split("\n").slice(0, 2).join(" "), v: 1 }]; }
      for (const h of hs) { hitsN++; const gk = `${sh.id} ${R.who} (${R.kind}${R.cur.view !== "front" && R.kind === "fig" ? " " + R.cur.view : ""}) ${h.type}`; let G = groups.get(gk); if (!G) groups.set(gk, G = { n: 0, t0: t, t1: t, worst: h, ex: h.why }); G.n++; G.t1 = t; if (h.v > G.worst.v) { G.worst = h; } perShot[sh.id] = (perShot[sh.id] || 0) + 1; } } } }
for (const [k, G] of groups) console.log(`HIT ${k}: ${G.n} frame(s) ${G.t0.toFixed(2)}-${G.t1.toFixed(2)} s; worst: ${G.worst.why}`);
console.log(`headcheck${OLD ? " --old" : ""}: ${frames} frames at ${FPS} fps, ${people} person-frames, ${hitsN} hits in ${groups.size} group(s)` + (hitsN ? "  " + JSON.stringify(perShot) : "  -> PASS"));
if (A.includes("--list")) for (const [id, c] of Object.entries(cover)) console.log(id.padEnd(5), Object.entries(c).map(([k, v]) => k + "x" + v).join(" "));
process.exit(hitsN ? 1 : 0);
