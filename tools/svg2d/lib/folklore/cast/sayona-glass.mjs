// La Sayona: HER REFLECTIONS (A1, 22 Dec 2026). Truth: crop-I1-mirror, the sheet's counting row, DESIGN 2. Until shot 18 the bone face exists ONLY here.
// ============================== USAGE ==============================
//   import { sayGlass, roundRect } from "./folklore/cast/sayona-glass.mjs";     SY.resetIds(); SY.mood() first
//   sayGlass(kind, o) -> { svg (already clipped to the glass), d (the glass outline as a path: stroke your chrome with it), box }     draw the frame of the mirror / window yourself, over it
//   kinds   mirror      (1, 3, 6, 17) bust to the chin; left out `head` = fits the glass so that chin AND the tips of the long teeth stay in the frame
//           sideWindow  (8, 15, 16)  black glass, with neck, dress and the shh hand;  rearWindow (9) small;  pot (32) bulged on silver, an amber-grey tint
//           fog         (13) drawn in condensation: YOU draw the night behind it first; fog + skull lie over it and go where the sleeve wiped
//   o  outline: [[x, y], ...] closed points of the glass (screen px), or rect: { x0, y0, x1, y1 } + r (corner)
//      head: { x, y, k, yaw, pitch, roll, hair, veil, past } as in sayHead (HER OWN motion: never copy the woman's; let her turn by herself by driving yaw)
//      teeth 0..5, tremble, jaw 0..1, look: [lx, ly] ([0, .1] = at us), expr (smile = the jaw line lifts: "charmed", "kitchen"), t     the counter: teethAt() of sayona.mjs, one list for all views
//      shh 0..1    sideWindow: one bone finger comes up (0 .. .8) and lies on her teeth. Give it about 14 f, after the turn
//      wiped       fog: { path: [[x, y], ...] the sleeve's way, w (width px, 420 for shot 13), u 0..1 how far } or a list of them;   after 0..1 = the drops run on;   fog 0..1 = how much has fogged up;   show 0..1 = how clearly she is drawn (she comes: 0 -> .92)
//      tint, sheen 0..1, sheenAt 0..1 (where the strip lies: slide it slowly), bg (colour behind her), clear: true (no background: your own set shows), body: false, shake (.5; 0 in the kitchen)
//   Examples  shot 1:  sayGlass("mirror", { outline, teeth: 0, expr: "charmed", look: [0, .1], t })          shot 8:  sayGlass("sideWindow", { rect: SP.VIEWS.SIDE.glass, r: 90, head: { x: 470, y: 850, k: 480, yaw: lerp(-75, 0, u) }, teeth: 2, shh, t })
//             shot 13: night + sayGlass("fog", { rect: { x0: 0, y0: 0, x1: 1080, y1: 1400 }, head: { x: 690, y: 820, k: 480 }, teeth: 3, jaw: .15, wiped: { path: [[250, 1250], [420, 900], [700, 760], [1000, 780], [1120, 860]], w: 420, u }, t })
//   Weight 71-98 KB each. Logs its hand and head as owner "sayona.glass".
// ===================================================================
import * as SY from "../../legend-say-look.mjs";
import { sayHead, sayBody } from "./sayona.mjs";
import { path, sample, taperLine, arm, hand, wristFor, skinOf } from "./say-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SY, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const roundRect = ({ x0, y0, x1, y1 }, r = 40) => [[x0 + r, y0], [(x0 + x1) / 2, y0 - 2], [x1 - r, y0], [x1 - r * .28, y0 + r * .28], [x1, y0 + r], [x1 + 1, (y0 + y1) / 2], [x1, y1 - r], [x1 - r * .28, y1 - r * .28], [x1 - r, y1], [(x0 + x1) / 2, y1 + 2], [x0 + r, y1], [x0 + r * .28, y1 - r * .28], [x0, y1 - r], [x0 - 1, (y0 + y1) / 2], [x0, y0 + r], [x0 + r * .28, y0 + r * .28]];
export const SAY_GLASS = {
  mirror: { tint: .04, sheen: .34, back: .0, body: false }, sideWindow: { tint: .09, sheen: .26, body: true }, rearWindow: { tint: .16, sheen: .3, body: true }, fog: { tint: 0, sheen: 0, body: true }, pot: { tint: .16, sheen: .5, body: true },
};
export function sayGlass(kind = "mirror", o = {}) {
  const K = SAY_GLASS[kind]; if (!K) throw new Error(`sayGlass: no kind "${kind}" (have ${Object.keys(SAY_GLASS).join(", ")})`);
  const P = o.outline ?? roundRect(o.rect ?? { x0: 0, y0: 0, x1: 1080, y1: 700 }, o.r ?? 40), d = path(P), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), b = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }, w = b.x1 - b.x0, h = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const cid = uid("G"), t = o.t ?? 0, hd = { x: cx, y: kind === "mirror" ? b.y0 + h * .345 : cy, k: h * (kind === "mirror" ? .92 : .9), yaw: 0, ...(kind === "mirror" ? { veil: { spread: .7 } } : {}), ...(o.head ?? {}) }, look = o.look ?? hd.look ?? [0, 0], tint = o.tint ?? K.tint, sheen = o.sheen ?? K.sheen;
  const common = { t, true: 1, teeth: o.teeth ?? 0, jaw: o.jaw ?? 0, tremble: o.tremble ?? 0, expr: o.expr ?? "calm", look, seed: 11, owner: "sayona.glass", shake: o.shake ?? .5, ...hd };
  const person = (extra = {}) => {
    const q = { ...common, ...extra }; let s = "", hands = ""; const bd = (o.body ?? K.body) ? sayBody("front", { x: q.x, y: q.y, k: q.k, flip: (q.yaw ?? 0) < -4, t, bone: true, armL: { hide: true }, armR: { hide: true }, owner: "sayona.glass", warp: q.warp }) : null, hh = sayHead(q);
    // shh: one bone finger laid on her teeth. u 0..1: the hand comes up, the tip touches at .75
    if (o.shh !== undefined && o.shh > 0) {
      const u = clamp(o.shh), v = sm(0, .8, u), k = q.k, tip = [hh.at.mouth[0] + .115 * k, hh.at.mouth[1] - .09 * k], aim = lerp(-60, -86, v), sk = skinOf("bone"), W1 = wristFor("point", { grip: tip, k, size: "bone", side: 1, aim: -86 }), W0 = [W1[0] + .3 * k, W1[1] + 1.35 * k], W = [lerp(W0[0], W1[0], v) + Math.sin(v * Math.PI) * .12 * k, lerp(W0[1], W1[1], v)], from = [W[0] + .2 * k, W[1] + 1.45 * k];
      const a = arm({ from, to: W, bend: -1, k, size: "bone", sleeve: "dress", skin: sk, len: [.72, .78], w: .95, owner: "sayona.glass.R", edge: true }), hn = hand("rest", { to: "point", u: sm(.45, .85, u), x: a.wrist[0], y: a.wrist[1], k, size: "bone", side: 1, aim, fdir: a.dir, stub: a.stub, skin: sk, owner: "sayona.glass.R", touch: { id: "sayona.glass", at: tip } }); hands = a.svg + hn.svg;
    }
    return hh.back + (bd ? bd.back + bd.front : "") + hh.front + hands;
  };
  // one flat sheen: two slanted strips, hand-cut
  const strips = (op, col = M.sheenG) => { const S = (x, ww) => fill(path([[x, b.y0 - 4, 1], [x + ww, b.y0 - 4, 1], [x + ww - h * .42 + 4, cy], [x + ww - h * .8, b.y1 + 4, 1], [x - h * .8, b.y1 + 4, 1], [x - h * .39, cy]]), col, op); const p = o.sheenAt ?? .27, z = Math.min(w, h); return S(b.x0 + w * p, z * .2) + S(b.x0 + w * p + z * .29, z * .055) + (kind === "mirror" ? S(b.x0 + w * (p + .7), z * .13) + S(b.x0 + w * (p + .7) + z * .2, z * .04) : ""); };
  if (kind === "fog") return fog();
  let warp; if (kind === "pot") { const r = Math.max(w, h) / 2 * 1.02; warp = ([x, y]) => { const dx = (x - cx) / r, dy = (y - cy) / r, q = Math.hypot(dx, dy), g = q < .001 ? 1.12 : Math.sin(Math.min(1.5, q * 1.12)) / q; return [cx + dx * r * g, cy + dy * r * g]; }; }
  const bgc = o.bg ?? (kind === "pot" ? mix(M.potD, M.glassT, .45) : mix(M.glassT, M.night, .55));
  let s = (o.clear ? "" : fill(d, bgc)) + person({ warp });
  s += `<rect x="${R1(b.x0)}" y="${R1(b.y0)}" width="${R1(w)}" height="${R1(h)}" fill="${kind === "pot" ? M.pot : M.glassT}" opacity="${tint}"/>`;
  if (kind === "pot") s += fill(path([[b.x0 + w * .1, cy - h * .1], [b.x0 + w * .16, cy - h * .28], [b.x0 + w * .3, b.y0 + h * .08], [b.x0 + w * .33, b.y0 + h * .13], [b.x0 + w * .22, cy - h * .2], [b.x0 + w * .16, cy + h * .02], [b.x0 + w * .12, cy + h * .06]]), M.potL, .8) + fill(path([[b.x1 - w * .06, cy - h * .05], [b.x1 - w * .1, cy + h * .22], [b.x1 - w * .25, b.y1 - h * .08], [b.x1 - w * .17, cy + h * .2], [b.x1 - w * .12, cy]]), M.potL, .45) + fill(path([[b.x0, cy + h * .22], [cx - w * .2, b.y1 - h * .1], [cx + w * .2, b.y1 - h * .1], [b.x1, cy + h * .22], [b.x1, b.y1 + 9], [b.x0, b.y1 + 9]]), M.potD, .4); else s += strips(sheen);
  return { svg: `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">${s}</g>`, d, box: b };

  // ---------- drawn in the condensation: the same skull in pale greys; the sleeve's path takes it away and the night behind shows
  function fog() {
    const F = o.fog ?? 1, col = mix(M.glassT, "#c9d2e4", .52), keep = {}, keepE = { ink: E.ink, tooth: E.tooth, toothR: E.toothR, toothS: E.toothS };
    const pal = { bone: mix(col, "#f4f6fa", .72), boneS: mix(col, "#dfe5f0", .3), boneL: "#f6f8fb", hollow: mix(col, M.night, .82), shair: mix(col, M.night, .34), shairS: mix(col, M.night, .42), ssheen: mix(col, M.night, .16), veil: mix(col, M.night, .15), veilD: mix(col, M.night, .24), moth: mix(col, "#eef2f8", .5), lace2: mix(col, "#eef2f8", .35), dress: mix(col, "#e8edf5", .32), dressD: mix(col, M.night, .06), dressS: mix(col, M.night, .15), weave: mix(col, "#f4f6fa", .5), gum: mix(col, M.night, .6) };
    for (const q in pal) { keep[q] = M[q]; M[q] = pal[q]; } E.ink = mix(col, M.night, .55); E.tooth = "#f7f9fc"; E.toothR = mix(col, "#eef2f8", .55); E.toothS = mix(col, "#e2e8f2", .4);
    let p; try { p = person({ tone: "fog" }); } finally { for (const q in keep) M[q] = keep[q]; Object.assign(E, keepE); }
    const mid = uid("K"), wps = o.wiped ? (Array.isArray(o.wiped) ? o.wiped : [o.wiped]) : [];
    let cut = "", beads = "";
    for (const wq of wps) {
      const u = clamp(wq.u ?? 1); if (u <= 0) continue; const Q = sample(wq.path, 5), n = Math.max(2, Math.round(1 + (Q.length - 1) * u)), C = Q.slice(0, n), ww = (wq.w ?? 260) / 2, A = [], B = []; for (let i = 0; i < n; i++) { const a = C[Math.max(0, i - 1)], c = C[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l, z = (s2) => ww * (1 + .035 * Math.sin(i * 1.3 + s2) + .04 * (hash(i, s2) - .5)) * Math.min(1, .62 + i * .16); A.push([C[i][0] + nx * z(1), C[i][1] + ny * z(1)]); B.push([C[i][0] - nx * z(5), C[i][1] - ny * z(5)]); }
      const e = C[n - 1], f = C[n - 2], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, tipP = [e[0] + (e[0] - f[0]) / l * ww * .5, e[1] + (e[1] - f[1]) / l * ww * .5], pd = path([...A, tipP, ...B.slice().reverse()]);
      cut += `<path d="${pd}" fill="#000"/>`; const st = (off, op) => { const L = C.map((q, i) => { const a = C[Math.max(0, i - 1)], c = C[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, z = ww * (off - .5) * -1.7; return [q[0] - (c[1] - a[1]) / l * -z, q[1] + (c[0] - a[0]) / l * -z]; }); return n > 4 ? taperLine(L.filter((_, i) => i % 4 === 0 || i === n - 1), ww * .05, { col: mix(col, "#ffffff", .3), op, a: .2, b: .3 }) : ""; };
      beads += st(.2, .5) + st(.46, .3) + st(.8, .45) + `<path d="${pd}" fill="none" stroke="${mix(col, "#ffffff", .6)}" stroke-width="5" opacity=".7"/>`;
      // water gathers at the lower edge and runs
      const low = A.map((q, i) => (q[1] > B[i][1] ? q : B[i])); for (let i = 2; i < low.length; i += 3) { const [x, y] = low[i], L = (24 + 90 * hash(i, 7)) * clamp(u * 1.4 - i / low.length) + 40 * clamp((o.after ?? 0) * (0.4 + hash(i, 3))) , r = 5 + 5 * hash(i, 2); if (L > 6) { beads += fill(path([[x - r * .4, y - 4], [x + r * .4, y - 4], [x + r * .5, y + L - r], [x + r, y + L], [x, y + L + r * 1.3], [x - r, y + L], [x - r * .5, y + L - r]]), mix(M.night2, "#ffffff", .25), .9) + fill(path([[x - r * .3, y + L - r * .3], [x + r * .1, y + L - r * .5], [x, y + L + r * .3]]), "#ffffff", .8); } }
    }
    let dr = ""; for (let i = 0; i < 26; i++) { const x = b.x0 + w * hash(i * 7.31, 21), y = b.y0 + h * hash(i * 3.17 + 5, 2.2), r = 3 + 6 * hash(i, 23); dr += `M${R1(x - r)} ${R1(y)}a${R1(r)} ${R1(r * 1.25)} 8 1 0 ${R1(2 * r)} 2a${R1(r)} ${R1(r)} 0 1 0 ${R1(-2 * r)} -2`; }
    let cl = ""; for (let i = 0; i < 7; i++) { const x = b.x0 + w * hash(i, 31), y = b.y0 + h * hash(i, 32), r = w * (.12 + .12 * hash(i, 33)); cl += path([[x - r, y], [x - r * .5, y - r * .3], [x + r * .4, y - r * .26], [x + r, y + r * .05], [x + r * .5, y + r * .3], [x - r * .4, y + r * .24]]); }
    const s2 = `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${R1(b.x0)}" y="${R1(b.y0)}" width="${R1(w)}" height="${R1(h)}"><rect x="${R1(b.x0)}" y="${R1(b.y0)}" width="${R1(w)}" height="${R1(h)}" fill="#fff"/>${cut}</mask><g mask="url(#${mid})" opacity="${F}">${fill(d, col, .93)}${fill(cl, "#e6ebf4", .14)}<g opacity="${o.show ?? .92}">${p}</g>${fill(dr, "#f2f6fc", .4)}</g>${beads}`;
    return { svg: `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">${s2}</g>`, d, box: b };
  }
}
