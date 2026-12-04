// Iron Mike Malloy supporting cast, crime look (oldcel): the shared people factory + Tony + Red (4 Dec 2026). Design: storyboards/series/crime/malloy/DESIGN-PEOPLE.md s0 s1 s2 s4 s5.
//
// USAGE (board)
//   import { tonyCh, redCh } from "./crime-malloy-cast.mjs";
//   const T = tonyCh(), R = redCh();           // { name, prop, skin, look: "oldcel" } for drawFigure(ch, pose, at); one k for everyone (k 164 = Mike's turnaround)
//   drawFigure(T, { ...stand(t, {}, T.prop), expr: "glare", talk: 0.4 }, { x, y, k: 164, yaw: 0, owner: "tony" })
//   Sets: "tony" (3.7 hh, shoulder half-w 0.8, torso depth 0.9), "red" (4.6 hh, hip 1.95, shoulder half-w 0.5). hh = one bare head height.
//   Hands: the kit mitten (kit/mitten.mjs), hands.X = { pose: "grip", glass: { w, h, fill } } (a bottle / can in the fist, tips with the hand's ang) | { pose: "hold", bar: { d, fill } }.
//   Feet: Tony black shoes + cream spats; Red long tan shoes (0.62 hh).
//   tonyCh(o): o.towel false (no towel on HIS left shoulder).     redCh(o): none yet.
//   Not mirrored: Tony's towel (HIS left shoulder), garters, buttons; Red's bow tie.
// FACE STATES   pose.expr = name | { s: name, a: 0..1, look: [dx, dy] -1..1 (pupils), tw: 0..1 (moustache twitch) }; pose.talk 0..1 (Red: the grin opens in three shapes; Tony: the moustache bobs, no mouth is ever drawn)
//   Tony: grim (default) | glare | scheme | shock | narrow | pale (skin #E3A898).   Red: grin (default) | off | cold (a 0..0.5 eyes on the policy, then up to the gas lamp) | freeze.
//   Red `off` is a hard switch: the board changes the state in 4 frames, never eased. Never a blend between states.
//
// SHARED FACTORY (part B: undertaker, fruit man, small parts)
//   FRAME   frame(c, seed) -> f: skull maths for a head ctx c. f.sp(th, v, r) / f.fu(u, v, r) a point on the skull [x, y, depth]; f.vis(p); f.sh / f.ln inked shape / line; f.k f.W f.ow f.iw f.S f.C f.psi.
//   HEAD    headOf(c, spec): skull + one hard shade patch + ears + eyes in ONE call; spec = { pal: { skin, skinS, ink }, state(E) -> { lid, round, shut, look, pupil, skin, ... }, eye: { w, h, u, v },
//           ears: { out, rx0, rx1, ry }, back(f, p) (behind the skull: jaw), skinDetail(f, p) (over the skull: stubble, freckles), features(f, p) (brow, nose, mouth, moustache; after the eyes), hair(f, p) (last) }
//           eyes(f, o) -> { near, late }; hairBand(f, { col, line, vh(th) }) a cap clipped to the skull above a hairline; ballNose(f, o); bar / arcs; cap(f, o) flat cap; brimHat(f, o) hat with a brim.
//   COAT    coatShell(c, o) one shell over the kit torso (flat shoulders, straight sides, level hem), fmap(c) -> fr(lx, h, dz) a point on the body front; arms: armPt(c, S, len) a point along an arm.
//   SKIN    makeSkin({ pal, top, bottom, shoe, over, head, lineW (px at k 164, default 6), glove / gloveS (hand colour if not skin) }) -> kit skin (mitten hands, ink 6 px at k 164); personCh(name, prop, skin).
// PART B USAGE (4 Dec 2026): sets undertaker / fruit / plain / tony / red / mike come from the kit (skeleton.mjs); one k for everyone.
//   undertakerCh(), fruitCh()  -> ch for drawFigure. Faces (pose.expr, E.a 0..1): undertaker mourn (default) | smile (a: one mouth corner + one moustache end rise) | lit (lids open, one glint per eye) | measure (a: pupils head -> toe) | fall (brows, lids, moustache 15 deg more).
//     fruit dull (default; pose.talk chews) | gape (mouth O) | eager | dart (a 0..1: pupils left, right, left).
//     Undertaker: 0.7 k skull + chin, hat crown 0.55 hh, brim 1.1 heads; tape measure on HIS left. Fruit man: cap, bib with a pocket and 2 stains, apron bow at the back; the kit skirt is the apron (hem 0.55). Apple = hands.L { pose: "grip", glass: { w, h, fill: CAST.apple } } (px).
//   Small parts: hersheyCh() [set plain; bust: cab cap, scarf to the nose, expr mirror | road, a 0..1 = brim drop 0.12 hh], insuranceCh() [plain; round glasses, no case prop], policeCh("plain" | "tony") [no faces, lantern = hands.X { pose: "hold", bar: { d, fill: "#FFE7A0" } }],
//   bucketCh() [plain; collar to the brim, yaw 135-225, bucket = hands.X { pose: "hold", bar }], extraCh("E1" | "E2" | "E3") [E1 set tony knit cap, E2 set red cap over the face, E3 set mike derby]. All "blank" heads (no face part) except Hershey / insurance.
//   Wall-brown extras use lineW 3. Every one: { name, prop, skin, look: "oldcel" }; ch.prop is the set name for stand(t, {}, ch.prop).
import { shape, ink, ell, smooth, n } from "./oldcel.mjs";
import { kitEye } from "./kit/face.mjs";
import { mitten } from "./kit/mitten.mjs";

export const INK = "#2A1B16";
export const CAST = {
  ink: INK, skin: "#E78772", skinS: "#BD6057", cream: "#F4E3C9", sleeveT: "#DED0AC", sleeveTS: "#B5A583", vest: "#353A4C", vestBack: "#4A4E60", bone: "#C9B38C", towelStripe: "#8A3B2E",
  hairT: INK, shineT: "#6B5A60", noseT: "#EE9A8C", noseTS: "#C9706A", jawT: "#B77A72", paleT: "#E3A898", trouT: "#3D302F",
  utCoat: "#302623", utCoatS: "#1F1917", utSkin: "#DCC6AD", utSkinS: "#B39C8E", utCollar: "#E6DCC8", utNose: "#C98F86", tape: "#D9B44A", brow: "#8A8580",
  frCoat: "#6B4A34", frCoatS: "#4E3124", apron: "#D9CBA8", apronS: "#B5A583", frCap: "#66593C", frCapS: "#4C422C", frShoe: "#5A4A3C", stain: "#916248", apple: "#BA4835", leaf: "#6F8A45", frBrow: "#4A3224",
  jacket: "#A07E4E", jacketS: "#7A5F3A", band: "#6B4A34", plaidB: "#C4A56F", hairR: "#AC4B2D", hairRS: "#8C3B22", hairRL: "#D07A4C", scarfG: "#3F5A48", bow: "#4E6B45", bowS: "#3A5234", shoeR: "#9A6B3F", trouR: "#594742", freckle: "#BD6057", mouth: "#42101A", tongue: "#D4605A", garter: "#1F1A1A",
};
const D2R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, lerpP = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };
const normYaw = (y) => { y = ((y % 360) + 360) % 360; return y > 180 ? y - 360 : y; };
const poly = (pts) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
export const clipped = (id, pts, inner) => `<clipPath id="${id}"><path d="${poly(smooth(pts, true, 10))}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const idOf = (s) => String(s).replace(/[^A-Za-z0-9]/g, "_");
const up_ = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };

// ================================================================ the frame: skull maths for a head ctx
export function frame(c, seed = 300, ink0 = INK) {
  const k = c.k, psi = normYaw(c.yaw) * D2R, S = Math.sin(psi), C = Math.cos(psi), W = c.inkK ?? k / 164, ow = Math.max(2, 6 * W), iw = Math.max(2, 3 * W), seed0 = seed + hashStr(c.owner);
  const E = typeof c.expr === "object" && c.expr ? c.expr : { s: c.expr ?? "calm" }, nodY = Math.sin((c.nod ?? 0) * D2R) * 0.22 * k, X = c.x, Y = c.y + nodY * 0.4;
  const Rv = (v) => 0.535 * Math.sqrt(Math.max(0, 1 - (v / 0.5) ** 2));
  const sp = (th, v, r = 0) => { const t = th * D2R + psi; return [X + (Rv(v) + r) * Math.sin(t) * k, Y - v * k, Math.cos(t)]; };
  const fu = (u, v, r = 0) => sp(Math.asin(clamp(u / Math.max(0.05, Rv(v)), -1, 1)) / D2R, v, r);
  const sil = { rx: Math.sqrt((0.535 * C) ** 2 + (0.5 * S) ** 2) * k, ry: 0.5 * k };
  return { c, k, W, ow, iw, psi, S, C, X, Y, E, nodY, seed0, ink: ink0, id: "cc" + idOf(c.owner), Rv, sp, fu, sil, skullPts: ell(X, Y, sil.rx, sil.ry, 22), vis: (p) => p[2] > 0.08, xy: (p) => [p[0], p[1]], wf: (p) => Math.pow(Math.max(0.001, p[2]), 0.25),
    sh: (pts, fill, w = ow, o = {}) => shape(pts, fill, { seed: seed0 + (o.seed ?? 0), w, col: ink0, ...o }), ln: (pts, w = iw, o = {}) => ink(pts, { w, col: ink0, seed: seed0 + 50, ...o }) };
}
// the visible points of a head-frame outline [[u, v], ...] (front-facing only), or null when too few remain
const visPts = (f, uv, r = 0.02) => { const ps = uv.map(([u, v]) => f.fu(u, v, r)).filter((p) => p[2] > 0.04); return ps.length >= Math.min(4, uv.length) ? ps.map(f.xy) : null; };

// ---- eyes: both, with the profile rule (one eye, higher and further back, drawn over the nose bridge: `late`)
export function eyes(f, o) {
  const { k, iw, S, sp, fu, vis, wf } = f, sideV = clamp((Math.abs(S) - 0.6) / 0.3); let near = "", late = "";
  for (const sd of [1, -1]) {
    const p = sideV > 0.5 ? sp(sd * 40, o.v + 0.055 * sideV) : fu(sd * o.u, o.v);
    if (!vis(p)) continue;
    const e = kitEye(p[0], p[1], o.w * k * wf(p), o.h * k, { lid: o.lid ?? 0.42, look: o.look ?? [sd * 0.1, 0.3], pupil: o.pupil ?? 0.3, skin: o.skin, col: f.ink, line: iw, seed: 20 + sd, round: o.round, shut: o.shut });
    if (sideV > 0.5) late += e; else near += e;
  }
  return { near, late };
}
// ---- a cap of hair clipped to the skull above a hairline vh(th) (head-frame degrees -> v hh); only the camera side of the ring is used
export function hairBand(f, o) {
  const { sp, k, X, Y, sil, id, ow } = f, pts = [];
  for (let th = -180; th <= 180; th += 6) { const t = th * D2R + f.psi; if (Math.cos(t) < -0.02) continue; pts.push({ t: Math.atan2(Math.sin(t), Math.cos(t)), p: sp(th, o.vh(th), 0.01) }); }
  pts.sort((a, b) => a.t - b.t);
  const ring = pts.map((q) => [q.p[0], q.p[1]]); if (ring.length < 3) return "";
  const area = [...ring, [X + sil.rx * 1.2, Y - 0.75 * k], [X - sil.rx * 1.2, Y - 0.75 * k]];
  let s = clipped(id + "hr", f.skullPts, shape(area, o.col, { line: false }) + (o.shade ? clipped(id + "hs", area, shape([[X + sil.rx * 0.45, Y - 0.7 * k], [X + sil.rx * 1.2, Y - 0.7 * k], [X + sil.rx * 1.2, Y + 0.1 * k], [X + sil.rx * 0.45, Y + 0.1 * k]], o.shade, { line: false })) : ""));
  if (o.line !== false) s += ink(ring, { w: f.iw, col: f.ink, seed: f.seed0 + 61 });
  return s;
}
// ---- a ball nose over the face (Mike's ball): o { w, h hh half-sizes, v (centre, hh above the head centre), fill, shade }
export function ballNose(f, o) {
  const { k, X, Y, psi, S, C, sh, id, ow, iw } = f, nS = o.scale ?? 1, nc = [X + 0.52 * S * k, Y - o.v * k], nW = Math.sqrt((o.w * C) ** 2 + (o.w * S) ** 2) * k * nS, nH = o.h * k * nS;
  if (C < -0.55) return "";
  const E0 = ell(nc[0], nc[1], nW, nH, 14), low = [], hi = [];
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.12 + 0.76 * i / 8); low.push([nc[0] + Math.cos(a) * nW * 1.08, nc[1] + Math.sin(a) * nH * 1.08]); hi.push([nc[0] + Math.cos(a) * nW * 0.86 + nW * 0.12, nc[1] + Math.sin(a) * nH * 0.52 + nH * 0.2]); }
  return sh(E0, o.fill, ow * 0.8, { seed: 31 }) + clipped(id + "n", E0, shape([...low, ...hi.reverse()], o.shade, { line: false })) + ink(smooth(E0, true), { closed: true, raw: true, w: ow * 0.8, col: f.ink, seed: f.seed0 + 31 }) + (o.hl ? shape(ell(nc[0] - nW * 0.38, nc[1] - nH * 0.42, nW * 0.2, nH * 0.13, 8), o.hl, { line: false }) : "");
}
// ---- a brow bar from head-frame points: o { u0, u1, v (centre), th (half-thickness), tilt(u) -> hh offset, col }
export function bar(f, o) {
  const top = [], bot = [], N = 10;
  for (let i = 0; i <= N; i++) { const u = mix(o.u0, o.u1, i / N), e = Math.pow(Math.max(0, 1 - (2 * i / N - 1) ** 4), 0.5), t = o.th * (0.35 + 0.65 * e), v = o.v + o.tilt(u); top.push([u, v + t]); bot.push([u, v - t]); }
  const pts = visPts(f, [...top, ...bot.reverse()], 0.03);
  return pts ? f.sh(pts, o.col, f.iw, { seed: 60 }) : "";
}
// ---- a flat cap / a brim hat sitting on the skull: o { col, colS, band, top (crown height above the skull top, hh), brim (hh out), flat (cap: a peak at the front) }
export function cap(f, o) {
  const { k, X, Y, S, C, sh, id, iw, ow } = f, hx = X + (f.E.dx ?? 0), hy = Y + (f.E.dy ?? 0), vb = 0.3 + (o.lift ?? 0), crown = o.top ?? 0.2, d = Math.sign(S) || 1;
  const pts = [[hx - 0.54 * k, hy - vb * k + 0.06 * k], [hx - 0.55 * k, hy - (vb + crown * 0.5) * k], [hx - 0.38 * k, hy - (vb + crown) * k], [hx + 0.1 * k, hy - (vb + crown + 0.04) * k], [hx + 0.48 * k, hy - (vb + crown * 0.8) * k], [hx + 0.56 * k, hy - vb * k + 0.06 * k], [hx + 0.2 * k, hy - vb * k + 0.1 * k], [hx - 0.2 * k, hy - vb * k + 0.1 * k]];
  let s = sh(pts, o.col, ow, { seed: 90 }) + clipped(id + "cp", pts, shape([[hx + 0.2 * k, hy - 1.2 * k], [hx + 0.8 * k, hy - 1.2 * k], [hx + 0.8 * k, hy], [hx + 0.25 * k, hy]], o.colS ?? o.col, { line: false }));
  if (o.flat !== false) { const px = hx + d * Math.abs(S) * 0.52 * k + (1 - Math.abs(S)) * 0, pk = [[px - 0.34 * k, hy - vb * k + 0.07 * k], [px + 0.34 * k, hy - vb * k + 0.07 * k], [px + 0.4 * k * (0.6 + 0.4 * C), hy - vb * k + 0.17 * k], [px - 0.4 * k * (0.6 + 0.4 * C), hy - vb * k + 0.17 * k]]; s += sh(pk, o.colS ?? o.col, iw * 1.2, { seed: 91 }); }
  return s;
}
export function brimHat(f, o) {
  const { k, X, Y, psi, sh, id, iw, ow } = f, hx = X + (f.E.dx ?? 0), hy = Y + (f.E.dy ?? 0), vb = 0.3 + (o.lift ?? 0), R = o.brim ?? 0.62, bt = 0.1, brim = [];
  for (let i = 0; i < 28; i++) { const al = i / 28 * 2 * Math.PI; brim.push([hx + R * Math.sin(al + psi) * k, hy - vb * k + (bt * Math.cos(al + psi) - 0.03 * Math.cos(al)) * k]); }
  const rt = (o.rTop ?? 0.4) * k, rb = (o.rBase ?? 0.47) * k, ty = hy - (vb + (o.top ?? 0.7)) * k;
  const crown = [[hx - rb, hy - vb * k], [hx - rb * 0.98, hy - (vb + (o.top ?? 0.7) * 0.5) * k], [hx - rt, ty], [hx + rt, ty], [hx + rb * 0.98, hy - (vb + (o.top ?? 0.7) * 0.5) * k], [hx + rb, hy - vb * k], [hx + rb * 0.4, hy - (vb - 0.075) * k], [hx - rb * 0.4, hy - (vb - 0.075) * k]];
  let s = sh(brim, o.col, ow, { seed: 80 }) + sh(crown, o.col, ow, { seed: 81 }) + clipped(id + "hc", crown, shape([[hx + rt * 0.5, ty - 6], [hx + rb * 1.2, ty - 6], [hx + rb * 1.2, hy], [hx + rt * 0.6, hy]], o.colS ?? o.col, { line: false }));
  if (o.band) s += clipped(id + "hb", crown, shape([[hx - rb * 1.3, hy - (vb + 0.09) * k], [hx + rb * 1.3, hy - (vb + 0.09) * k], [hx + rb * 1.3, hy - vb * k + 5], [hx - rb * 1.3, hy - vb * k + 5]], o.band, { line: false }));
  return s + ink(smooth(crown, true), { closed: true, raw: true, w: ow, col: f.ink, seed: f.seed0 + 81 });
}

// ================================================================ the head: skull, shade patch, ears, eyes; the person's own parts through spec
export function headOf(c, spec) {
  const f = frame(c, spec.seed ?? 300, spec.pal.ink ?? INK), { k, ow, iw, X, Y, sil, sp, skullPts, id, psi } = f, face = f.E.s ?? "calm", a = f.E.a ?? 0, p = { face, a, E: f.E, tk: clamp(c.talk ?? 0), ...spec.state(f.E, c) };
  const skin = p.skin ?? spec.pal.skin, skinS = p.skinS ?? spec.pal.skinS, blink = (c.blink ?? 0) > 0.7;
  let s = spec.back?.(f, p) ?? "";
  const ears = [], e0 = spec.ears ?? { out: 0.565, rx0: 0.045, rx1: 0.075, ry: 0.125 };
  for (const sd of [1, -1]) {
    const t = sd * 90 * D2R + psi, fc = Math.cos(t), ex = X + e0.out * Math.sin(t) * k, ey = Y + 0.02 * k, rx = (e0.rx0 + e0.rx1 * Math.abs(fc)) * k, ry = e0.ry * k;
    if (fc < -0.25 && Math.abs(Math.sin(t)) < 0.55) continue;
    ears.push({ over: fc > 0.45, svg: f.sh(ell(ex, ey, rx, ry, 12), skin, ow * 0.8, { seed: 5 + sd }) + (fc > 0.45 ? f.ln([[ex - rx * 0.3, ey - ry * 0.4], [ex + rx * 0.25, ey], [ex - rx * 0.3, ey + ry * 0.45]], iw * 0.8) : "") });
  }
  s += ears.filter((e) => !e.over).map((e) => e.svg).join("");
  const shadeP = []; for (let i = 0; i <= 10; i++) { const t = -0.95 + 2.1 * i / 10; shadeP.push([X + Math.cos(t) * sil.rx, Y + Math.sin(t) * sil.ry]); } for (let i = 10; i >= 0; i--) { const t = -0.95 + 2.1 * i / 10; shadeP.push([X + Math.cos(t) * sil.rx * 0.8 - sil.rx * 0.12, Y + Math.sin(t) * sil.ry * 0.97]); }
  s += shape(skullPts, skin, { seed: f.seed0, line: false }) + clipped(id + "s", skullPts, shape(shadeP, skinS, { line: false })) + ink(smooth(skullPts, true), { closed: true, raw: true, w: ow, col: f.ink, seed: f.seed0 });
  s += spec.skinDetail?.(f, p) ?? "";
  const eo = { ...spec.eye, skin, lid: p.lid, round: p.round, look: p.look, pupil: p.pupil, shut: blink ? "down" : p.shut }, ey = eyes(f, { ...eo, v: (spec.eye.v ?? 0.06) + (p.eyeV ?? 0) });
  s += ey.near + (spec.features?.(f, p) ?? "") + ey.late + ears.filter((e) => e.over).map((e) => e.svg).join("") + (spec.hair?.(f, p) ?? "");
  return `<g transform="rotate(${n(c.tilt ?? 0)} ${n(c.x)} ${n(c.y)})">${s}</g>`;
}

// ================================================================ the body front (Mike's fr): lx (hh, + = HIS left), h (hh above the floor at rest), dz (hh in front of the spine) -> [x, y, depth]
export function fmap(c) {
  const { J, k, P } = c, Y = normYaw(c.yaw) * D2R, cy = Math.cos(Y), sy = Math.sin(Y), wH = P.hip + (P.waistUp ?? Math.min(0.7, 0.45 * (P.shoulder - P.hip))), segU = up_(J.waist, J.chest), segL = up_(J.pelvis, J.waist);
  return { wH, cy, sy, front: cy > -0.25 || Math.abs(sy) > 0.6, fr: (lx, h, dz = 0.3) => {
    let S_, R; if (h >= wH) { S_ = lerpP(J.waist, J.chest, (h - wH) / (P.shoulder - wH)); R = [-segU[1], segU[0]]; } else { S_ = lerpP(J.pelvis, J.waist, (h - P.hip) / (wH - P.hip)); R = [-segL[1], segL[0]]; }
    const o = (lx * cy + dz * sy) * k; return [S_[0] + R[0] * o, S_[1] + R[1] * o, dz * cy - lx * sy];
  } };
}
// a point len (share 0..1 of the arm length shoulder -> elbow -> wrist) along an arm, with its direction and the sleeve half-width share
export function armPt(c, S, u) {
  const { J, k, P } = c, a = J["shoulder" + S], b = J["elbow" + S], w = J["wrist" + S], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(w[0] - b[0], w[1] - b[1]), L = u * (l1 + l2);
  const seg = L <= l1 ? [a, b, L / (l1 || 1)] : [b, w, (L - l1) / (l2 || 1)], d = up_(seg[0], seg[1]);
  return { p: lerpP(seg[0], seg[1], seg[2]), d, n: [-d[1], d[0]], aw: P.armW * k };
}
// a band across an arm at share u (width share ws of armW, thickness t hh)
export function armBand(c, S, u, ws, t, fill, seed = 1, w = 3) {
  const q = armPt(c, S, u), hw = q.aw * ws / 2, tk = t * c.k / 2, A = (m, e) => [q.p[0] + q.n[0] * hw * m + q.d[0] * tk * e, q.p[1] + q.n[1] * hw * m + q.d[1] * tk * e];
  return shape([A(-1, -1), A(1, -1), A(1, 1), A(-1, 1)], fill, { seed, w, col: INK, jit: 0.6 });
}

// ================================================================ one coat shell over the kit torso (Mike's): flat shoulders, straight sides, a level hem
//   o { col, colS, plaid {a, b, gap}, hemH (hem height above the floor, hh), flare (hem half-width over the shoulder, hh), grow (width added to the lower rows), belly (profile belly, hh), id }
//   -> { pts (screen outline), svg (fill + one shade patch + outline), depth }
export function coatShell(c, o) {
  const { J, k, P } = c, W = k / 164, ow = Math.max(2, 6 * W), Y = normYaw(c.yaw) * D2R, cy = Math.cos(Y), sy = Math.sin(Y), nearL = sy > 0, asy = 1 + 0.15 * Math.abs(Math.sin(2 * Y)), sw = P.sw, grow = o.grow ?? 0, bel = o.belly ?? 0.1;
  const wH = P.hip + (P.waistUp ?? Math.min(0.7, 0.45 * (P.shoulder - P.hip))), segU = up_(J.waist, J.chest), segL = up_(J.pelvis, J.waist), R2 = [-segU[1], segU[0]], R1 = [-segL[1], segL[0]], seed = 500 + hashStr(c.owner);
  const wid = (a, b = 0) => { const e = Math.sqrt((a * cy) ** 2 + ((P.torsoDepth / 2 + 0.03) * sy) ** 2) * k, w2 = nearL ? [e * asy, e] : [e, e * asy]; if (b) w2[sy > 0 ? 1 : 0] += b * Math.abs(sy) * k; return w2; };
  const rowAt = (ctr, R, a, dy = 0, b = 0) => { const [l, r] = wid(a, b), c0 = [ctr[0] + segU[0] * dy * k, ctr[1] + segU[1] * dy * k]; return [[c0[0] - R[0] * l, c0[1] - R[1] * l], [c0[0] + R[0] * r, c0[1] + R[1] * r]]; };
  const rows = [rowAt(J.chest, R2, 0.27, 0.27), rowAt(J.chest, R2, 0.43, 0.15), rowAt(J.chest, R2, sw + 0.08, 0.05), rowAt(J.chest, R2, sw + 0.1 + grow, 0, bel * 0.3), rowAt(J.waist, R1, sw + 0.13 + grow, 0, bel * 1.3), rowAt(J.pelvis, R1, sw + 0.16 + grow, 0, bel * 1.1)];
  const rolled = !!(c.at?.rot), dd = (P.hip - (o.hemH ?? 0.75)) * k, hc = rolled ? [J.pelvis[0] - segL[0] * dd, J.pelvis[1] - segL[1] * dd] : [J.pelvis[0], J.pelvis[1] + dd];
  const [hl, hr] = rowAt(hc, rolled ? R1 : [1, 0], sw + 0.18 + grow + (o.flare ?? 0), 0, bel * 0.6), L = rows.map((r) => r[0]), Rr = rows.map((r) => r[1]);
  const pts = [...L, lerpP(L[5], hl, 0.5), hl, [hl[0] + 0.02 * k, hl[1] + 0.012 * k], [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.014 * k], [hr[0] - 0.02 * k, hr[1] + 0.012 * k], hr, lerpP(Rr[5], hr, 0.5), ...Rr.slice().reverse()];
  const xs = pts.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = pts.map((q) => q[1]), y0 = Math.min(...ys) - 9, y1 = Math.max(...ys) + 9, cut = mix(x0, x1, 0.68), id = "cs" + idOf(c.owner) + (o.id ?? "");
  const fillSh = shape(pts, o.col, { line: false, seed: seed + 1, plaid: o.plaid ? { id: id + "p", cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ...o.plaid } : undefined });
  const svg = fillSh + clipped(id, pts, shape([[cut + 0.08 * k, y0], [x1 + 9, y0], [x1 + 9, y1], [cut - 0.04 * k, y1]], o.colS, { line: false })) + ink(smooth(pts, true), { closed: true, raw: true, w: ow, col: INK, seed: seed + 1 });
  void wH;
  return { pts, svg, depth: Math.max(J.waist[2], J.kneeL[2], J.kneeR[2]) + 0.001 };
}

// ================================================================ the skin factory
export function makeSkin(s) {
  return {
    skinCol: s.pal.skin, line: s.pal.ink ?? INK, lineW: (s.lineW ?? 6) / 164, top: s.top, bottom: s.bottom, shoe: s.shoe,
    ...(s.over ? { over: s.over } : {}), head: s.head,
    hand: (c) => mitten({ ...c, skin: s.glove ?? s.pal.skin, skinS: s.gloveS ?? s.pal.skinS, line: s.pal.ink ?? INK, w: Math.max(2, 5 * c.k / 164), glass: c.hand?.glass, bar: c.hand?.bar, k: c.k, holds: c.hand?.holds, reach: c.hand?.reach, touch: c.hand?.touch }),
  };
}
export const personCh = (name, prop, skin) => ({ name, prop, skin, look: "oldcel" });
const vline = (tab) => (th) => { const a = Math.abs(th); for (let i = 1; i < tab.length; i++) if (a <= tab[i][0]) return mix(tab[i - 1][1], tab[i][1], (a - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0])); return tab[tab.length - 1][1]; };

// ================================================================ TONY MARINO
export const TONY_FACES = ["grim", "glare", "scheme", "shock", "narrow", "pale"];
const TONY_ST = {
  grim: { mid: 0, tilt: 0, endL: 0, endR: 0, up: 0, musL: 8, musR: 8, lid: 0.55 },
  glare: { mid: 15, tilt: 0, endL: 0, endR: 0, up: 0, musL: 8, musR: 8, lid: 0.55, jaw: 0.05 },
  scheme: { mid: 0, tilt: 0, endL: 16, endR: 0, up: 0, musL: -12, musR: 8, lid: 0.5 },
  shock: { mid: 0, tilt: 0, endL: 0, endR: 0, up: 0.1, musL: -12, musR: -12, lid: 0.1, round: true, pupil: 0.18 },
  narrow: { mid: 0, tilt: 0, endL: 0, endR: 0, up: 0, musL: 8, musR: 8, lid: 0.86 },
  pale: { mid: 0, tilt: 0, endL: 0, endR: 0, up: 0, musL: 8, musR: 8, lid: 0.55, skin: CAST.paleT, skinS: mixc(CAST.paleT, CAST.skinS, 0.5) },
};
function tonyHead(c) {
  return headOf(c, {
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, seed: 320, eye: { w: 0.2, h: 0.17, u: 0.27, v: 0.05 }, ears: { out: 0.56, rx0: 0.04, rx1: 0.065, ry: 0.11 },
    state: (E) => { const t = TONY_ST[TONY_FACES.includes(E.s) ? E.s : "grim"]; return { ...t, look: E.look ?? [0, 0.1] }; },
    back: (f, p) => { const { k, X, Y, sh } = f; return sh(ell(X, Y + 0.3 * k, (0.37 + (p.jaw ?? 0)) * k, 0.26 * k, 16), p.skin ?? CAST.skin, f.ow, { seed: 12 }); },   // the heavy jaw under the skull, wider on `glare`
    skinDetail: (f, p) => { const { k, X, Y, sil } = f; return clipped(f.id + "j", f.skullPts, shape([[X - sil.rx * 1.2, Y + 0.3 * k], [X + sil.rx * 1.2, Y + 0.3 * k], [X + sil.rx * 1.2, Y + k], [X - sil.rx * 1.2, Y + k]], p.face === "pale" ? mixc(CAST.paleT, CAST.jawT, 0.4) : CAST.jawT, { line: false })); },   // one flat stubble-shadow shape
    features: (f, p) => {
      const { k, iw, W, E } = f, t = (a) => Math.tan(a * D2R);
      let s = bar(f, { u0: -0.44, u1: 0.44, v: 0.175 + p.up, th: 0.042, col: INK, tilt: (u) => Math.abs(u) * t(p.mid) + u * t(p.tilt) + (u > 0.2 ? (u - 0.2) * t(p.endL) : 0) + (u < -0.2 ? (-u - 0.2) * t(p.endR) : 0) });   // ONE heavy bar; mid > 0 = both halves slope to the middle
      s += ballNose(f, { w: 0.23, h: 0.19, v: -0.01, fill: CAST.noseT, shade: CAST.noseTS, hl: "#F6B8AC" });
      // the moustache: a thick brush 0.7 heads wide that hides the mouth (never drawn); droops musL / musR deg; E.tw lifts it, talk bobs it
      const bob = -0.012 * clamp(f.c.talk ?? 0) + 0.02 * (E.tw ?? 0), uu = [-0.36, -0.27, -0.14, 0, 0.14, 0.27, 0.36], th = [0.028, 0.065, 0.09, 0.085, 0.09, 0.065, 0.028], top = [], bot = [];
      uu.forEach((u, i) => { const dr = Math.abs(u) * t(u > 0 ? p.musL : p.musR), vc = -0.215 + bob - dr; top.push([u, vc + th[i] * 0.8]); bot.push([u, vc - th[i] * 1.1]); });
      const ms = visPts(f, [...top, ...bot.reverse()], 0.05); if (ms) s += f.sh(ms, INK, iw, { seed: 40 });
      void W;
      return s;
    },
    hair: (f) => {   // slick black cap, one shine stripe, widow's peak
      const vh = vline([[0, 0.27], [40, 0.25], [90, 0.15], [130, 0], [160, -0.12], [180, -0.14]]), peak = (th) => vh(th) - 0.07 * Math.max(0, 1 - Math.abs(th) / 16);
      const st = [-52, -20, 20, 52].map((th, i) => { const q = f.sp(th, [0.33, 0.41, 0.41, 0.33][i], 0.012); return q; });
      return hairBand(f, { col: CAST.hairT, vh: peak }) + (st.every((q) => q[2] > 0.1) ? ink(st.map(f.xy), { w: f.iw * 1.1, col: CAST.shineT, seed: f.seed0 + 62, taper: 0.4 }) : "");
    },
  });
}
function tonyOver(c) {
  const { J, k, P, pose } = c, W = k / 164, iw = Math.max(2, 3 * W), ow = Math.max(2, 6 * W), seed = 600 + hashStr(c.owner), id = idOf(c.owner), { fr, front, cy } = fmap(c), out = [], xy = (p) => [p[0], p[1]], sh = (pts, fill, w = ow, o = {}) => shape(pts, fill, { seed: seed + (o.seed ?? 0), w, col: INK, ...o });
  const backV = cy < -0.25, tor = c.torso, xs = tor.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = tor.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // the waistcoat: the kit torso in vest colour (back lighter), one shade patch, the cream shirt in the V, 3 bone buttons, the cinch strap behind
  let s = shape(tor, backV ? CAST.vestBack : CAST.vest, { line: false, seed }) + clipped("tv" + id, tor, shape([[mix(x0, x1, 0.7), y0 - 9], [x1 + 9, y0 - 9], [x1 + 9, y1 + 9], [mix(x0, x1, 0.7) - 0.05 * k, y1 + 9]], backV ? "#3C4052" : "#2A2E3E", { line: false })) + ink(smooth(tor, true), { closed: true, raw: true, w: ow, col: INK, seed });
  if (front) {
    const V = [fr(-0.3, P.shoulder + 0.04, 0.4), fr(0.3, P.shoulder + 0.04, 0.4), fr(0.02, P.shoulder - 0.62, 0.42)].map(xy);
    s += sh(V, CAST.sleeveT, iw, { seed: 2 });
    for (const [i, h] of [P.shoulder - 0.75, P.shoulder - 1.0, P.shoulder - 1.25].entries()) { const b = fr(0.0, h, 0.45); if (b[2] > 0.1) s += sh(ell(b[0], b[1], 0.04 * k * Math.max(0.35, Math.abs(cy)), 0.04 * k, 8), CAST.bone, iw, { seed: 3 + i }); }
    s += ink([xy(fr(0.02, P.shoulder - 0.62, 0.42)), xy(fr(0.02, P.hip + 0.1, 0.45))], { w: iw * 0.8, col: INK, seed: seed + 9 });
  } else {
    const a = fr(-0.62, P.hip + 0.45, 0.0), b = fr(0.62, P.hip + 0.45, 0.0), st = [a, b].map(xy), d = [st[1][0] - st[0][0], st[1][1] - st[0][1]], m = Math.hypot(...d) || 1, nn = [-d[1] / m, d[0] / m];
    s += sh([[st[0][0] + nn[0] * 6, st[0][1] + nn[1] * 6], [st[1][0] + nn[0] * 6, st[1][1] + nn[1] * 6], [st[1][0] - nn[0] * 6, st[1][1] - nn[1] * 6], [st[0][0] - nn[0] * 6, st[0][1] - nn[1] * 6]], CAST.vest, iw, { seed: 8 });
    const bk = lerpP(st[0], st[1], 0.5); s += sh([[bk[0] - 7, bk[1] - 8], [bk[0] + 7, bk[1] - 8], [bk[0] + 7, bk[1] + 8], [bk[0] - 7, bk[1] + 8]], CAST.bone, iw, { seed: 9 });
  }
  out.push({ depth: Math.max(J.waist[2], J.kneeL[2], J.kneeR[2]) + 0.001, svg: s });
  // after each arm: the rolled-cuff ring where the sleeve ends (0.55 of the arm), a black garter above it, 9 hair ticks on the bare forearm
  for (const S_ of ["L", "R"]) {
    const dep = (J["shoulder" + S_][2] + J["elbow" + S_][2] + J["wrist" + S_][2]) / 3 + 0.35;
    let a = armBand(c, S_, 0.4, 0.82, 0.07, CAST.garter, 20, iw) + armBand(c, S_, 0.55, 0.78, 0.12, CAST.sleeveT, 21, iw);
    let d = ""; for (let i = 0; i < 9; i++) { const q = armPt(c, S_, 0.6 + 0.36 * ((i * 0.37) % 1)), o = (i % 2 ? 1 : -1) * (0.15 + 0.3 * ((i * 0.61) % 1)) * q.aw * 0.5, x = q.p[0] + q.n[0] * o, y = q.p[1] + q.n[1] * o, l = 0.05 * k; d += `M${n(x)},${n(y)}l${n(q.n[0] * (o > 0 ? 1 : -1) * l * 0.7 + q.d[0] * l * 0.5)},${n(q.n[1] * (o > 0 ? 1 : -1) * l * 0.7 + q.d[1] * l * 0.5)}`; }
    a += `<path d="${d}" stroke="${INK}" stroke-width="${n(Math.max(1.6, 2 * W))}" stroke-linecap="round" fill="none"/>`;
    out.push({ depth: dep + 0.001, svg: a });
  }
  // the towel on HIS left shoulder (not mirrored): hangs 0.95 hh over the chest, one stripe
  if (c.opts?.towel !== false) {
    const sL = J.shoulderL, nk = J.neck, cx0 = mix(sL[0], nk[0], 0.3), top = sL[1] - 0.05 * k, wd = 0.16 * k, len = 0.95 * k, T = [[cx0 - wd, top], [cx0 + wd, top], [cx0 + wd * 1.05, top + len], [cx0 - wd * 1.05, top + len]];
    const dep = (J.shoulderL[2] + J.elbowL[2] + J.wristL[2]) / 3 + 0.36;
    out.push({ depth: dep, svg: sh(T, CAST.sleeveT, iw * 1.2, { seed: 30 }) + clipped("tw" + id, T, shape([[cx0 - wd * 1.3, top + len * 0.66], [cx0 + wd * 1.3, top + len * 0.66], [cx0 + wd * 1.3, top + len * 0.8], [cx0 - wd * 1.3, top + len * 0.8]], CAST.towelStripe, { line: false })) });
  }
  void pose;
  return out;
}
export function tonySkin(o = {}) {
  return makeSkin({
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, top: { col: CAST.sleeveT, sleeve: 0.55, taper: [1, 0.85, 0.75], cap: 0.4 }, bottom: { kind: "trousers", col: CAST.trouT }, shoe: { col: INK, kind: "shoe" },
    over: (c) => tonyOver({ ...c, opts: o }), head: tonyHead,
  });
}
export const tonyCh = (o = {}) => personCh("tony", "tony", tonySkin(o));

// ================================================================ RED MURPHY
export const RED_FACES = ["grin", "off", "cold", "freeze"];
function redHead(c) {
  return headOf(c, {
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, seed: 340, eye: { w: 0.2, h: 0.17, u: 0.19, v: 0.09 }, ears: { out: 0.63, rx0: 0.125, rx1: 0.035, ry: 0.15 },
    state: (E) => {
      const s = RED_FACES.includes(E.s) ? E.s : "grin", off = s !== "grin", a = E.a ?? 0;
      return { grin: !off, round: s === "freeze", lid: s === "freeze" ? 0.05 : off ? 0.55 : 0.42, pupil: s === "freeze" ? 0.22 : 0.3, look: E.look ?? (s === "cold" ? (a < 0.5 ? [0.9, 0.1] : [0.2, -0.95]) : [0.1, 0.25]) };
    },
    skinDetail: (f, p) => {   // 5 freckles per cheek; the cheeks drop when the grin goes off
      let s = ""; const dr = p.grin ? 0 : -0.03;
      for (const sd of [1, -1]) [[0.3, -0.01], [0.37, -0.05], [0.25, -0.06], [0.33, -0.1], [0.22, -0.11]].forEach(([u, v], i) => { const q = f.fu(sd * u, v + dr); if (f.vis(q)) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(Math.max(2, 0.02 * f.k * f.wf(q)))}" ry="${n(Math.max(2, 0.02 * f.k))}" fill="${CAST.freckle}"/>`; });
      if (!p.grin) for (const sd of [1, -1]) { const A = f.fu(sd * 0.3, -0.02), B = f.fu(sd * 0.33, -0.17); if (f.vis(A) && f.vis(B)) s += f.ln([f.xy(A), [mix(A[0], B[0], 0.5) + sd * 3, mix(A[1], B[1], 0.5)], f.xy(B)], f.iw * 0.7, { taper: 0.4 }); }
      return s;
    },
    features: (f, p) => {
      const { k, iw, S, C, X, Y } = f; let s = "";
      // brows: thin orange high arcs
      for (const sd of [1, -1]) { const pts = [0.08, 0.17, 0.27, 0.34].map((u, i) => f.fu(sd * u, 0.265 + [0.0, 0.035, 0.035, 0.0][i] + (p.grin ? 0 : -0.03))); if (pts.every((q) => q[2] > 0.05)) s += f.ln(pts.map(f.xy), iw * 0.9, { col: CAST.hairR, seed: f.seed0 + 7 + sd, taper: 0.5 }); }
      // the nose: long and pointed, 0.3 hh beyond the face in side view
      if (C > -0.5) {
        const b0 = f.sp(0, 0.07, 0.02), b1 = f.sp(0, -0.12, 0.02), tip = f.sp(0, -0.17, 0.3), hw = (0.075 * Math.abs(C) + 0.03) * k, d = Math.sign(S) || 1;
        const pts = [[b0[0] - hw, b0[1]], [b0[0] + hw, b0[1]], [tip[0] + hw * 0.5, tip[1] - 0.02 * k], [tip[0] + d * 0.012 * k, tip[1] + 0.012 * k], [tip[0] - hw * 0.5, tip[1] - 0.02 * k]];
        if (Math.abs(S) > 0.3) { pts[0] = [b0[0] - hw * 0.5, b0[1]]; pts[1] = [b0[0] + hw * 0.5, b0[1]]; }
        s += f.sh(pts, CAST.skin, f.ow * 0.8, { seed: 31 });
        void b1;
        s += clipped(f.id + "nz", pts, shape([[tip[0] - hw * 0.1, b0[1] - 4], [tip[0] + hw * 2 + 0.2 * k, b0[1] - 4], [tip[0] + hw * 2 + 0.2 * k, tip[1] + 9], [tip[0] - hw * 0.1, tip[1] + 9]], CAST.skinS, { line: false }));
        s += ink(smooth(pts, true), { closed: true, raw: true, w: f.ow * 0.8, col: INK, seed: f.seed0 + 31 });
      }
      // mouth: the GRIN (a crescent across the lower half with ONE row of teeth), or `off`: a flat 0.2-head line
      const m = (u, v) => f.fu(u, v, 0.012), tk = p.tk, pm = m(0, -0.2);
      if (f.vis(pm)) {
        if (p.grin) {
          const top = [], bot = [], dp = 0.05 + 0.07 * (tk > 0.6 ? 1 : tk > 0.2 ? 0.5 : 0);
          for (let i = 0; i <= 8; i++) { const u = -0.26 + 0.52 * i / 8, e = 1 - (u / 0.26) ** 2; top.push([u, -0.145 - 0.02 * e]); bot.push([u, -0.145 - (0.02 + dp) * Math.pow(e, 0.8)]); }
          const D = visPts(f, [...top, ...bot.reverse()], 0.012);
          if (D) {
            s += f.sh(D, CAST.mouth, iw, { seed: 50 });
            const tp = top.map(([u, v]) => f.xy(m(u, v))), tb = top.map(([u, v]) => f.xy(m(u, v - 0.055))), teeth = [...tp, ...tb.reverse()];
            s += clipped(f.id + "tt", D, shape(teeth, CAST.cream, { line: false }));
            let tk2 = ""; for (let i = 1; i < 8; i++) tk2 += `M${n(tp[i][0])},${n(tp[i][1])}L${n(tp[i][0])},${n(tp[i][1] + 0.05 * k)}`;
            s += `<path d="${tk2}" stroke="${INK}" stroke-width="${n(Math.max(1.4, 1.5 * f.W))}" fill="none"/>`;
          }
          for (const sd of [1, -1]) { const q = m(sd * 0.29, -0.16); if (f.vis(q)) s += f.ln([[q[0] - sd * 3, q[1] - 5], [q[0] + sd * 2, q[1]], [q[0] - sd * 3, q[1] + 5]], iw * 0.8); }
        } else { const L = m(-0.1, -0.2), R = m(0.1, -0.2); if (f.vis(L) || f.vis(R)) s += f.ln([f.xy(L), f.xy(m(0, -0.205)), f.xy(R)], iw * 1.2, { taper: 0.2 }); }
      }
      void X; void Y;
      return s;
    },
    hair: (f) => {   // orange cap (a fringe band across the forehead, visible from the front), short sideburns, ONE tall wave rooted ON the skull top (base follows the skull curve, 0.03 hh inside, under the cap)
      const { k, X, Y, S, sh, sil } = f, d = Math.sign(S) || 1, bx = X + S * 0.26 * k, y0 = Y - 0.4 * k, top = (x) => Y - sil.ry * Math.sqrt(Math.max(0.02, 1 - ((x - X) / sil.rx) ** 2)) + 0.035 * k;
      const w0 = [[-0.38, -0.2], [-0.24, -0.4], [0.02, -0.55], [0.3, -0.58], [0.46, -0.5], [0.34, -0.44], [0.2, -0.46], [0.36, -0.34], [0.34, -0.12]].map(([x, y]) => [bx + x * k * d, y0 + y * k * 0.92]), base = [-0.34, -0.2, 0, 0.2, 0.3].map((x) => { const ax = bx + x * k * d; return [ax, top(ax)]; });
      const wave = [base[0], ...w0, base[4], base[3], base[2], base[1]];
      let s = sh(wave, CAST.hairR, f.ow, { seed: 71 }) + clipped(f.id + "w", wave, shape([[bx + 0.1 * k * d, y0 - 1 * k], [bx + 0.6 * k * d, y0 - 1 * k], [bx + 0.6 * k * d, y0 + 0.1 * k], [bx + 0.1 * k * d, y0 + 0.1 * k]], CAST.hairRS, { line: false }));
      // the hairline: 3 scallops across the forehead (each 38 deg wide, 0.07 hh deep, the skin shows in the notches between), then the old curve round the side (C2)
      const hbase = vline([[0, 0.36], [30, 0.36], [55, 0.3], [75, 0.17], [95, 0.1], [130, -0.02], [170, -0.12], [180, -0.14]]), SC = 38, scal = (th) => { const a = Math.abs(th); if (a >= 57) return 0; const x = ((th + 57) % SC) / (SC / 2) - 1; return 0.07 * Math.sqrt(Math.max(0, 1 - x * x)) * (a > 40 ? (57 - a) / 17 : 1); };
      s += hairBand(f, { col: CAST.hairR, shade: CAST.hairRS, vh: (th) => hbase(th) - scal(th) });
      const sw = [[-0.2, -0.36], [0.0, -0.47], [0.22, -0.49], [0.36, -0.42]].map(([x, y]) => [bx + x * k * d, y0 + y * k * 0.92]);   // one shine stripe on the wave
      s += ink(sw, { w: f.iw * 1.1, col: CAST.hairRL, seed: f.seed0 + 63, taper: 0.5 });
      for (const sd of [1, -1]) { const q = [[72, 0.2], [86, 0.2], [88, -0.02], [76, -0.05]].map(([th, v]) => f.sp(sd * th, v, 0.012)); if (q.every((p_) => p_[2] > 0.1)) s += sh(q.map(f.xy), CAST.hairR, f.iw, { seed: 70 + sd }); }
      return s;
    },
  });
}
function redOver(c) {
  const { J, k, P } = c, W = k / 164, iw = Math.max(2, 3 * W), seed = 700 + hashStr(c.owner), { fr, front, cy } = fmap(c), out = [], xy = (p) => [p[0], p[1]], sh = (pts, fill, w = iw, o = {}) => shape(pts, fill, { seed: seed + (o.seed ?? 0), w, col: INK, ...o });
  const sell = coatShell(c, { col: CAST.jacket, colS: CAST.jacketS, hemH: 1.5, flare: 0.04, grow: 0.02, belly: 0.04, plaid: { a: CAST.band, b: CAST.plaidB, gap: 0.34 * k, ang: 0, x0: -200, x1: 2200, y0: -200, y1: 2400 } });
  let s = sell.svg;
  if (front) {
    const V = [fr(-0.2, P.shoulder + 0.02, 0.3), fr(0.2, P.shoulder + 0.02, 0.3), fr(0.02, P.shoulder - 0.75, 0.32)].map(xy);
    s += sh(V, CAST.sleeveT, iw, { seed: 1 });
    for (const sd of [1, -1]) s += sh([fr(sd * 0.18, P.shoulder + 0.06, 0.32), fr(sd * 0.42, P.shoulder - 0.05, 0.28), fr(sd * 0.3, P.shoulder - 0.28, 0.3), fr(sd * 0.04, P.shoulder - 0.85, 0.34)].map(xy), CAST.jacket, iw * 1.1, { seed: 2 + sd, plaid: { id: "rl" + sd + idOf(c.owner), a: CAST.band, b: CAST.plaidB, gap: 0.34 * k, ang: 0, cx: 540, cy: 300 } });
    s += ink([xy(fr(0.03, P.shoulder - 0.85, 0.34)), xy(fr(0.03, 1.5, 0.34))], { w: iw * 0.9, col: INK, seed: seed + 9 });
  }
  out.push({ depth: sell.depth, svg: s });
  // plaid on the sleeves too: the same bands (fill none) over each kit sleeve, a hair inside its ink; sleeve 0.9 of the arm
  for (const S_ of ["L", "R"]) {
    const pts = [], tp = [1, 0.85, 0.8], N = 9, L0 = 0.04, L1 = 0.9; const L = [], R = [];
    for (let i = 0; i <= N; i++) { const u = mix(L0, L1, i / N), q = armPt(c, S_, u), w = q.aw * (u < 0.5 ? mix(tp[0], tp[1], u / 0.5) : mix(tp[1], tp[2], (u - 0.5) / 0.5)) * 0.42; L.push([q.p[0] + q.n[0] * w, q.p[1] + q.n[1] * w]); R.push([q.p[0] - q.n[0] * w, q.p[1] - q.n[1] * w]); }
    pts.push(...L, ...R.reverse());
    out.push({ depth: (J["shoulder" + S_][2] + J["elbow" + S_][2] + J["wrist" + S_][2]) / 3 + 0.351, svg: shape(pts, "none", { line: false, seed: seed + 40, plaid: { id: "rs" + S_ + idOf(c.owner), a: CAST.band, b: CAST.plaidB, gap: 0.34 * k, ang: 0, cx: 540, cy: 300, x0: -200, x1: 2200, y0: -200, y1: 2400 } }) });
  }
  // the collar and the dull green bow tie on the neck base (0.4 heads wide, tilts 10 deg when the grin goes off); drawn after the arms and before the head
  const E = c.pose?.expr, es = typeof E === "object" && E ? E.s : E, off = es === "off" || es === "cold" || es === "freeze", nb = J.neck, tilt = (off ? 10 : 0) * D2R, bw = 0.2 * k, bh = 0.075 * k, ca = Math.cos(tilt), sa = Math.sin(tilt), at = (x, y) => [nb[0] + 0.02 * k * 0 + x * ca - y * sa, nb[1] + 0.02 * k + x * sa + y * ca];
  if (front) {
    let b = sh([at(-0.3 * k, -0.06 * k), at(-0.04 * k, 0.0), at(-0.3 * k, 0.09 * k)], CAST.sleeveT, iw, { seed: 20 }) + sh([at(0.3 * k, -0.06 * k), at(0.04 * k, 0.0), at(0.3 * k, 0.09 * k)], CAST.sleeveT, iw, { seed: 21 });
    b += sh([at(-bw, -bh), at(-0.02 * k, -0.015 * k), at(-bw * 0.95, bh * 1.1)], CAST.bow, iw, { seed: 22 }) + sh([at(bw, -bh), at(0.02 * k, -0.015 * k), at(bw * 0.95, bh * 1.1)], CAST.bow, iw, { seed: 23 }) + sh(ell(...at(0, 0), 0.04 * k, 0.045 * k, 8), CAST.bowS, iw, { seed: 24 });
    out.push({ depth: Math.max(J.neck[2], J.chest[2]) + 0.6, svg: b });
  }
  void cy;
  return out;
}
export function redSkin() {
  return makeSkin({
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, top: { col: CAST.jacket, sleeve: 0.9, taper: [1, 0.85, 0.8], cap: 0.4 }, bottom: { kind: "trousers", col: CAST.trouR }, shoe: { col: CAST.shoeR, kind: "shoe" },
    over: redOver, head: redHead,
  });
}
export const redCh = () => personCh("red", "red", redSkin());


// ================================================================ PART B: common bits
// a coat / jacket shell over the kit torso + extras: deco(c, sell, fmap) -> svg (front only) or [{ depth, svg }]
const shellOver = (o, deco) => (c) => {
  const sell = coatShell(c, o), fm = fmap(c), out = [{ depth: sell.depth, svg: sell.svg + (fm.front ? (deco?.(c, fm, sell) ?? "") : "") }]; return out;
};
// a skull-only head (no face part ever): skull + one shade patch + optional ears + whatever the spec draws after (hat, collar, scarf)
function blankHead(c, o) {
  const f = frame(c, o.seed ?? 380, INK), { k, ow, X, Y, sil, id } = f, skin = o.skin ?? CAST.skin, skinS = o.skinS ?? CAST.skinS, lw = o.ow ?? ow;
  const shadeP = []; for (let i = 0; i <= 10; i++) { const t = -0.95 + 2.1 * i / 10; shadeP.push([X + Math.cos(t) * sil.rx, Y + Math.sin(t) * sil.ry]); } for (let i = 10; i >= 0; i--) { const t = -0.95 + 2.1 * i / 10; shadeP.push([X + Math.cos(t) * sil.rx * 0.8 - sil.rx * 0.12, Y + Math.sin(t) * sil.ry * 0.97]); }
  let s = shape(f.skullPts, skin, { seed: f.seed0, line: false }) + clipped(id + "s", f.skullPts, shape(shadeP, skinS, { line: false })) + ink(smooth(f.skullPts, true), { closed: true, raw: true, w: lw, col: INK, seed: f.seed0 });
  s += o.after?.(f) ?? "";
  return `<g transform="rotate(${n(c.tilt ?? 0)} ${n(c.x)} ${n(c.y)})">${s}</g>`;
}
// a collar / scarf: a band over the lower head from v (hh above the head centre) down past the chin, half-width w hh, flaring to w2 at the bottom
const wrapLow = (f, o) => { const { k, X, Y } = f, y0 = Y - o.v * k, y1 = Y + (o.bot ?? 0.62) * k; return f.sh([[X - o.w * k, y0], [X + o.w * k, y0 - 0.02 * k], [X + (o.w2 ?? o.w) * k, y1], [X - (o.w2 ?? o.w) * k, y1]], o.col, f.ow, { seed: 85 }); };
const glints = (f, p, col = "#F4E3C9") => { let s = ""; const e = f.c; void e; for (const sd of [1, -1]) { const q = f.fu(sd * 0.27, 0.05); if (f.vis(q)) s += `<circle cx="${n(q[0] - sd * 0.02 * f.k)}" cy="${n(q[1] - 0.025 * f.k)}" r="${n(Math.max(2, 0.025 * f.k))}" fill="${col}"/>`; } return s; };

// ================================================================ THE UNDERTAKER
export const UT_FACES = ["mourn", "smile", "lit", "measure", "fall"];
function utHead(c0) {
  const K = c0.k, c = { ...c0, k: K * 0.7, y: c0.y - 0.17 * K, inkK: K / 164 }, kk = 0.7;   // inkK: head ink 6 px at the figure's k, not at the 0.7 k skull (Fable C4)   // the skull is 0.72 hh wide; a chin ellipse lengthens it to ~1.1 hh
  return headOf(c, {
    pal: { skin: CAST.utSkin, skinS: CAST.utSkinS, ink: CAST.utCoatS }, seed: 360, eye: { w: 0.2, h: 0.15, u: 0.2, v: 0.04 }, ears: { out: 0.57, rx0: 0.04, rx1: 0.06, ry: 0.12 },
    state: (E) => {
      const s = UT_FACES.includes(E.s) ? E.s : "mourn", a = E.a ?? 0;
      return { st: s, a, lid: s === "lit" ? 0.04 : s === "fall" ? 0.9 : 0.8, round: s === "lit", pupil: 0.26, look: E.look ?? (s === "measure" ? [0, 0.9 - 1.9 * a] : [0, 0.1]), slope: (s === "fall" ? 15 : 0) };
    },
    back: (f) => { const { k, X, Y } = f; return f.sh(ell(X, Y + 0.52 * k, 0.31 * k, 0.4 * k, 18), CAST.utSkin, f.ow, { seed: 12 }); },
    skinDetail: (f) => {
      const { k, X, Y } = f; let s = shape(ell(X, Y + 0.4 * k, 0.22 * k, 0.15 * k, 14), CAST.utSkin, { line: false, seed: 13 }) + clipped(f.id + "jw", ell(X, Y + 0.52 * k, 0.31 * k, 0.4 * k, 18), shape([[X + 0.07 * k, Y + 0.3 * k], [X + 0.5 * k, Y + 0.3 * k], [X + 0.5 * k, Y + 1.2 * k], [X + 0.07 * k, Y + 1.2 * k]], CAST.utSkinS, { line: false }));   // hides the skull base line across the long chin
      for (const sd of [1, -1]) { const q = visPts(f, [[sd * 0.28, 0.0], [sd * 0.4, -0.1], [sd * 0.34, -0.42], [sd * 0.22, -0.34]], 0.01); if (q) s += shape(q, CAST.utSkinS, { line: false, seed: 14 }); }   // one hollow-cheek shade each side
      return s;
    },
    features: (f, p) => {
      const { iw, k, W } = f, t = (a) => Math.tan(a * D2R), a = p.a, sm = p.st === "smile" ? a : 0; let s = "";
      for (const sd of [1, -1]) {   // thin grey brows sloping down outward, bags under the eyes
        const sl = t(12 + p.slope), pts = [0.08, 0.2, 0.32].map((u) => f.fu(sd * u, 0.19 - (u - 0.08) * sl)); if (pts.every((q) => q[2] > 0.05)) s += f.ln(pts.map(f.xy), iw * 0.9, { col: CAST.brow, seed: f.seed0 + 7 + sd, taper: 0.4 });
        const b = [0.12, 0.2, 0.28].map((u, i) => f.fu(sd * u, -0.025 - [0, 0.03, 0][i])); if (b.every((q) => q[2] > 0.05)) s += f.ln(b.map(f.xy), iw * 0.8, { seed: f.seed0 + 9 + sd, taper: 0.4 });
      }
      if (f.C > -0.5) {   // long thin nose, tip #C98F86
        const b0 = f.sp(0, 0.08, 0.02), tip = f.sp(0, -0.2, 0.22), hw = (0.05 * Math.abs(f.C) + 0.02) * k, pts = [[b0[0] - hw * 0.6, b0[1]], [b0[0] + hw * 0.6, b0[1]], [tip[0] + hw, tip[1]], [tip[0], tip[1] + 0.025 * k], [tip[0] - hw, tip[1]]];
        s += f.sh(pts, CAST.utSkin, f.ow * 0.7, { seed: 31 }) + clipped(f.id + "ut", pts, shape([[tip[0] - hw * 1.5, tip[1] - 0.05 * k], [tip[0] + hw * 1.5, tip[1] - 0.05 * k], [tip[0] + hw * 1.5, tip[1] + 0.1 * k], [tip[0] - hw * 1.5, tip[1] + 0.1 * k]], CAST.utNose, { line: false })) + ink(smooth(pts, true), { closed: true, raw: true, w: f.ow * 0.7, col: INK, seed: f.seed0 + 31 });
      }
      const m = (u, v) => f.fu(u, v, 0.012), up = (sd) => (sd > 0 ? sm : sm * 0.2) * 0.07, ms = [];   // thin mouth line (HIS left corner rises on smile); moustache drooping past it
      const L = m(-0.1, -0.3 + up(-1)), M = m(0, -0.305), R = m(0.1, -0.3 + up(1)); if (f.vis(M)) s += f.ln([f.xy(L), f.xy(M), f.xy(R)], iw * 1.1, { taper: 0.2 });
      for (const sd of [1, -1]) { const dr = 0.14 - (sd > 0 ? sm * 0.12 : 0) - p.slope * 0.002, pts = visPts(f, [[sd * 0.02, -0.19], [sd * 0.14, -0.2], [sd * 0.25, -0.27 - dr * 0.5], [sd * 0.27, -0.27 - dr], [sd * 0.2, -0.3 - dr * 0.5], [sd * 0.1, -0.26], [sd * 0.02, -0.25]], 0.03); if (pts) ms.push(pts); }
      for (const q of ms) s += f.sh(q, CAST.utCollar, iw, { seed: 40 });
      void W; return s;
    },
    hair: (f, p) => {
      const { k } = f; let s = p.st === "lit" ? glints(f, p) : "";   // the hat: crown 0.55 hh, flat narrow brim 1.1 heads, ribbon
      const u = 1 / kk;   // hh -> skull units
      return s + brimHat(f, { col: CAST.utCoat, colS: CAST.utCoatS, band: "#1F1917", brim: 0.55 * u, top: 0.55 * u * 1.05, rTop: 0.43, rBase: 0.47, lift: 0.18 }) + (void k, "");
    },
  });
}
function utOver(c) {
  return shellOver({ col: CAST.utCoat, colS: CAST.utCoatS, hemH: 0.56, flare: 0, grow: 0, belly: 0.02, id: "ut" }, (c, { fr, cy }) => {
    const { k, P } = c, W = k / 164, iw = Math.max(2, 3 * W), xy = (p) => [p[0], p[1]], seed = 800 + hashStr(c.owner), sh = (pts, fill, w = iw, o = {}) => shape(pts, fill, { seed: seed + (o.seed ?? 0), w, col: INK, ...o });
    let s = sh([fr(-0.16, P.shoulder + 0.1, 0.3), fr(0.16, P.shoulder + 0.1, 0.3), fr(0.12, P.shoulder - 0.45, 0.34), fr(-0.12, P.shoulder - 0.45, 0.34)].map(xy), CAST.utCollar, iw, { seed: 1 });   // high collar wedge
    s += sh([fr(-0.04, P.shoulder - 0.2, 0.36), fr(0.04, P.shoulder - 0.2, 0.36), fr(0.06, P.shoulder - 1.05, 0.38), fr(-0.06, P.shoulder - 1.05, 0.38)].map(xy), "#1F1917", iw, { seed: 2 });   // black tie
    s += ink([xy(fr(0.0, P.shoulder - 0.45, 0.36)), xy(fr(0.0, P.hip - 0.1, 0.4))], { w: iw * 0.8, col: INK, seed: seed + 3 });
    for (let i = 0; i < 4; i++) { const b = fr(0.0, P.shoulder - 1.3 - i * 0.22, 0.4); if (b[2] > 0.1) s += sh(ell(b[0], b[1], 0.034 * k * Math.max(0.35, Math.abs(cy)), 0.034 * k, 8), "#4A3C34", iw, { seed: 3 + i }); }
    const a = fr(0.22, 2.0, 0.34), b = fr(0.42, 2.0, 0.34), tp = (x, y) => xy(fr(x, y, 0.36)), tw = 0.05;   // the pocket slit + the tape measure out of HIS left pocket, 0.5 hh, ticks
    s += ink([xy(a), xy(b)], { w: iw, col: INK, seed: seed + 8 });
    const T = [tp(0.3 - tw, 2.0), tp(0.3 + tw, 2.0), tp(0.31 + tw, 1.5), tp(0.31 - tw, 1.5)]; s += sh(T, CAST.tape, iw, { seed: 9 });
    for (let i = 1; i < 6; i++) { const y = 2.0 - i * 0.083, p0 = tp(0.3 - tw, y), p1 = tp(0.3 + tw * (i % 2 ? 0.2 : 0.8), y); s += ink([p0, p1], { w: Math.max(1.5, iw * 0.6), col: INK, seed: seed + 10 + i }); }
    return s;
  })(c);
}
export function undertakerSkin() {
  return makeSkin({ pal: { skin: CAST.utSkin, skinS: CAST.utSkinS, ink: INK }, top: { col: CAST.utCoat, sleeve: 1, taper: [1, 0.85, 0.75], cap: 0.4 }, bottom: { kind: "skirt", col: CAST.utCoat, hem: 0.5, legCol: CAST.utCoatS }, shoe: { col: CAST.utCoatS, kind: "shoe" }, over: utOver, head: utHead });
}
export const undertakerCh = () => personCh("undertaker", "undertaker", undertakerSkin());

// ================================================================ THE FRUIT MAN
export const FR_FACES = ["dull", "gape", "eager", "dart"];
function frHead(c) {
  return headOf(c, {
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, seed: 400, eye: { w: 0.14, h: 0.1, u: 0.21, v: 0.07 }, ears: { out: 0.565, rx0: 0.045, rx1: 0.07, ry: 0.12 },
    state: (E) => { const s = FR_FACES.includes(E.s) ? E.s : "dull", a = E.a ?? 0; return { st: s, a, lid: s === "gape" ? 0.2 : 0.55, round: s === "gape", pupil: 0.28, look: E.look ?? (s === "dart" ? [a < 0.33 ? -1 : a < 0.66 ? 1 : -1, 0.1] : [0.1, 0.2]), eyeV: s === "eager" ? 0.02 : 0 }; },
    back: (f) => { const { k, X, Y } = f; return f.sh(ell(X, Y + 0.28 * k, 0.4 * k, 0.24 * k, 16), CAST.skin, f.ow, { seed: 12 }); },   // the heavy jaw
    skinDetail: (f) => { const { k, X, Y } = f; return shape(ell(X, Y + 0.3 * k, 0.3 * k, 0.1 * k, 12), CAST.skin, { line: false, seed: 13 }); },
    features: (f, p) => {
      const { iw, k } = f; let s = "";
      for (const sd of [1, -1]) { const pts = [0.12, 0.22, 0.3].map((u, i) => f.fu(sd * u, 0.2 + [0, 0.012, -0.01][i] - (p.st === "eager" ? -0.03 : 0))); if (pts.every((q) => q[2] > 0.05)) s += f.ln(pts.map(f.xy), iw * 1.1, { col: CAST.frBrow, seed: f.seed0 + 7 + sd, taper: 0.4 }); }
      s += ballNose(f, { w: 0.1, h: 0.085, v: -0.04, fill: CAST.noseT, shade: CAST.noseTS, hl: "#F6B8AC" });   // a small pink button (half Mike's)
      const ch = (f.c.talk ?? 0) * 0.012 + 0.01 * (p.st === "dull" ? 1 : 0), mo = f.fu(0, -0.25 - ch, 0.02);
      if (f.vis(mo)) s += p.st === "gape" ? f.sh(ell(mo[0], mo[1], 0.07 * k * f.wf(mo), 0.08 * k, 10), CAST.mouth, iw, { seed: 50 }) : f.ln([[mo[0] - 0.07 * k * f.wf(mo), mo[1]], [mo[0], mo[1] + 0.012 * k + ch * k], [mo[0] + 0.07 * k * f.wf(mo), mo[1]]], iw * 1.1, { taper: 0.2 });
      const c0 = f.fu(-0.22, -0.43, 0.02), c1 = f.fu(0, -0.46, 0.02), c2 = f.fu(0.22, -0.43, 0.02);   // the double chin: one line
      if (f.vis(c1)) s += f.ln([f.xy(c0), f.xy(c1), f.xy(c2)], iw * 0.8, { taper: 0.3 });
      return s;
    },
    hair: (f, p) => cap(f, { col: CAST.frCap, colS: CAST.frCapS, top: 0.2 + (p.st === "gape" ? 0.05 : 0), lift: 0.03, flat: true }),
  });
}
function frOver(c) {
  const { J, k, P } = c, W = k / 164, iw = Math.max(2, 3 * W), seed = 900 + hashStr(c.owner), { fr, front, cy } = fmap(c), xy = (p) => [p[0], p[1]], sh = (pts, fill, w = iw, o = {}) => shape(pts, fill, { seed: seed + (o.seed ?? 0), w, col: INK, ...o });
  let s = "";
  if (front) {   // the apron (C1): a bib over the jacket + a CONE that hangs from the waist (0.5 heads half-width) to a hem 1.5 heads wide, 0.66 hh lower; the trousers show straight below it; one pocket, two old fruit stains
    const wH = fmap(c).wH, hem = wH - 0.66, hx = 0.75, hl = (x, dz = 0.5) => xy(fr(x, hem - 0.04 * (1 - (x / hx) ** 2), dz));   // the hem sags 0.04 hh in the middle
    const cone = [fr(-0.5, wH, 0.46), fr(0.5, wH, 0.46)].map(xy);
    for (const x of [0.75, 0.375, 0, -0.375, -0.75]) cone.push(hl(x));
    s += sh(cone, CAST.apron, iw * 1.3, { seed: 4 });
    s += clipped("fa" + idOf(c.owner), cone, shape([fr(0.2, wH + 0.05, 0.46), fr(0.9, wH + 0.05, 0.46), fr(0.9, hem - 0.3, 0.5), fr(0.45, hem - 0.3, 0.5)].map(xy), CAST.apronS, { line: false }));   // one shade patch on HIS left
    for (const x of [-0.28, 0.2]) s += ink([xy(fr(x * 0.5, wH - 0.08, 0.47)), xy(fr(x * 1.6, wH - 0.35, 0.5)), hl(x * 1.9)], { w: iw * 0.8, col: INK, seed: seed + 10 + (x > 0 ? 1 : 0), taper: 0.3 });   // two hanging folds
    s += sh([fr(-0.26, P.shoulder - 0.2, 0.34), fr(0.26, P.shoulder - 0.2, 0.34), fr(0.36, wH - 0.15, 0.42), fr(0.5, wH + 0.02, 0.46), fr(-0.5, wH + 0.02, 0.46), fr(-0.36, wH - 0.15, 0.42)].map(xy), CAST.apron, iw * 1.3, { seed: 1 });   // the bib, on top of the cone
    s += sh([fr(-0.22, wH - 0.2, 0.5), fr(0.22, wH - 0.2, 0.5), fr(0.2, wH - 0.5, 0.51), fr(-0.2, wH - 0.5, 0.51)].map(xy), CAST.apronS, iw, { seed: 2 });   // the pocket, on the cone just under the bib
    for (const [i, [x, h, r]] of [[0.2, P.shoulder - 0.45, 0.07], [-0.4, wH - 0.62, 0.05]].entries()) { const q = fr(x, h, 0.5); s += sh(ell(q[0], q[1], r * k * Math.max(0.4, Math.abs(cy)), r * k * 0.8, 9), CAST.stain, 0, { seed: 3 + i, line: false }); }
  } else {   // the tie bow at the back of the waist
    const w = fr(0, P.hip + 0.5, -0.4), A = xy(w), l = 0.17 * k;
    s += sh([[A[0] - 2, A[1]], [A[0] - l, A[1] - 0.09 * k], [A[0] - l * 1.05, A[1] + 0.1 * k]], CAST.apron, iw, { seed: 5 }) + sh([[A[0] + 2, A[1]], [A[0] + l, A[1] - 0.09 * k], [A[0] + l * 1.05, A[1] + 0.1 * k]], CAST.apron, iw, { seed: 6 }) + sh(ell(A[0], A[1], 0.04 * k, 0.045 * k, 8), CAST.apronS, iw, { seed: 7 });
  }
  void J;
  return [{ depth: Math.max(J.waist[2], J.kneeL[2], J.kneeR[2]) + 0.001, svg: s }];
}
export function fruitSkin() {
  return makeSkin({ pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, top: { col: CAST.frCoat, sleeve: 1, taper: [1, 0.85, 0.75], cap: 0.45 }, bottom: { kind: "trousers", col: CAST.trouR }, shoe: { col: CAST.frShoe, kind: "boot" }, over: frOver, head: frHead });
}
export const fruitCh = () => personCh("fruit", "fruit", fruitSkin());

// ================================================================ PART B: small parts (DESIGN-PEOPLE s8), cheap makeSkin variants
const plainSkin = (o) => makeSkin({ pal: { skin: o.skin ?? CAST.skin, skinS: o.skinS ?? CAST.skinS, ink: INK }, lineW: o.lineW, glove: o.glove, gloveS: o.gloveS, top: { col: o.coat, sleeve: o.sleeve ?? 1, taper: [1, 0.85, 0.75], cap: 0.4 }, bottom: o.bottom, shoe: { col: o.shoe ?? INK, kind: "shoe" }, over: o.over, head: o.head });
// ---- Hershey Green (S41-S44): bust, peaked leather cab cap, scarf to the nose, glove tan
export const HERSHEY_FACES = ["mirror", "road"];
function hersheyHead(c) {
  return headOf(c, {
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, seed: 420, eye: { w: 0.21, h: 0.12, u: 0.2, v: 0.095 },
    state: (E) => { const s = E.s === "road" ? "road" : "mirror", a = E.a ?? 0; return { lid: 0.72, pupil: 0.28, look: E.look ?? (s === "mirror" ? [0.8, -0.6] : [-0.7, 0.4]), a }; },
    features: (f) => bar(f, { u0: -0.38, u1: 0.38, v: 0.185, th: 0.024, col: INK, tilt: (u) => -0.02 * Math.abs(u) }),   // the brow line over both eyes (C3: a skin band 0.2 hh tall between the brim (v 0.22) and the scarf (v 0.02))
    hair: (f, p) => wrapLow(f, { v: 0.02, w: 0.56, w2: 0.5, col: "#3F5A48" }) + cap(f, { col: "#2F2A2C", colS: "#1F1B1C", top: 0.24, lift: 0.09 - 0.12 * clamp(p.a ?? 0), flat: true }),
  });
}
// the mirror card (S42): the rear-view mirror seen from the rear seat, Green's eyes only: o { h (px, default 0.34 w), a 0..1 = pupils slide mirror -> road AND the brim drops 0.12 hh over the brows (lerp, a hard 0.2 s / 0.3 s is the board's), glint }
//   mirrorCard(x, y, w, o) -> svg, (x, y) = the centre; w >= 300 px at its hero size. Brim #2F2A2C with one glint, the brow line, two heavy-lidded eyes, the scarf #3F5A48 along the bottom; never a nose, a mouth or a full face.
export function mirrorCard(x, y, w, o = {}) {
  const h = o.h ?? w * 0.34, a = clamp(o.a ?? 0), W = w / 340, ow = Math.max(2, 5 * W), iw = Math.max(2, 3 * W), x0 = x - w / 2, y0 = y - h / 2, uu = h * 2.2, seed = 1100;
  const R = (px, py, pw, ph) => [[px, py], [px + pw, py], [px + pw, py + ph], [px, py + ph]];
  let s = shape(R(x0 - 9 * W, y0 - 9 * W, w + 18 * W, h + 18 * W), "#5A626C", { seed, w: ow, col: INK }) + shape(R(x0 - 3 * W, y0 - 3 * W, w + 6 * W, h + 6 * W), "#9AA3AD", { seed: seed + 1, line: false });
  const face = R(x0, y0, w, h);
  s += shape(face, "#1B1A1E", { seed: seed + 2, line: false });
  const inner = clipped("mc" + Math.round(x + y), face, (() => {
    let t = shape(R(x0, y0 + h * 0.2, w, h * 0.8), CAST.skin, { line: false, seed: seed + 3 }) + shape(R(x0 + w * 0.62, y0 + h * 0.2, w * 0.4, h * 0.8), CAST.skinS, { line: false, seed: seed + 4 });
    t += shape(R(x0, y0 + h * 0.8, w, h * 0.3), CAST.scarfG, { line: false, seed: seed + 5 });
    for (const sd of [-1, 1]) t += kitEye(x + sd * w * 0.2, y0 + h * 0.6, w * 0.21, h * 0.3, { lid: 0.7, look: [mix(sd * 0.1 + 0.8, -0.7, a), mix(-0.6, 0.4, a)], pupil: 0.3, skin: CAST.skin, col: INK, line: iw, seed: seed + 6 + sd });
    t += shape([[x0 + w * 0.1, y0 + h * 0.4], [x0 + w * 0.9, y0 + h * 0.4], [x0 + w * 0.9, y0 + h * 0.4 + iw * 1.6], [x0 + w * 0.1, y0 + h * 0.4 + iw * 1.6]], INK, { line: false, seed: seed + 9 });   // the brow line
    const bd = y0 + h * 0.27 + 0.12 * uu * a;
    t += shape([[x0, y0 - 4], [x0 + w, y0 - 4], [x0 + w, bd], [x + w * 0.1, bd + h * 0.06], [x - w * 0.1, bd + h * 0.06], [x0, bd]], "#2F2A2C", { seed: seed + 10, w: ow, col: INK });
    t += ink([[x0 + w * 0.2, y0 + h * 0.06], [x0 + w * 0.34, y0 + h * 0.04]], { w: iw * 1.3, col: "#F4E3C9", seed: seed + 11, taper: 0.5 });
    return t;
  })());
  return s + inner + ink([...R(x0, y0, w, h), [x0, y0]], { w: ow, col: INK, seed: seed + 12 });
}
export const hersheyCh = () => personCh("hershey", "plain", plainSkin({ coat: "#4A3C34", glove: "#9A6B3F", gloveS: "#7A5230", bottom: { kind: "trousers", col: "#3D302F" }, head: hersheyHead, over: shellOver({ col: "#4A3C34", colS: "#38302A", hemH: 1.3, id: "hg" }) }));
// ---- Insurance man (S15, S46): bald egg, grey fringe, round glasses (two cream discs hide the eyes), tiny nose, prim mouth; cool-grey suit
function insHead(c) {
  return headOf(c, {
    pal: { skin: CAST.skin, skinS: CAST.skinS, ink: INK }, seed: 440, eye: { w: 0.2, h: 0.17, u: 0.2, v: 0.08 },
    state: () => ({ lid: 0.45, pupil: 0.28, look: [0, 0.1] }),
    back: (f) => f.sh(ell(f.X, f.Y + 0.28 * f.k, 0.32 * f.k, 0.25 * f.k, 14), CAST.skin, f.ow, { seed: 12 }),
    features: (f) => {
      let s = ""; const { k, iw } = f;
      for (const sd of [1, -1]) { const q = f.fu(sd * 0.2, 0.08); if (f.vis(q)) { const r = 0.14 * k; s += f.sh(ell(q[0], q[1], r * f.wf(q), r, 14), CAST.cream, iw * 1.3, { seed: 90 + sd }) + `<circle cx="${n(q[0] - sd * 0.04 * k)}" cy="${n(q[1] - 0.04 * k)}" r="${n(Math.max(2, 0.02 * k))}" fill="#FFFFFF"/>`; } }
      const br = f.fu(0, 0.08, 0.02); if (f.vis(br)) s += f.ln([[br[0] - 0.07 * k, br[1]], [br[0] + 0.07 * k, br[1]]], iw * 0.9);
      s += ballNose(f, { w: 0.06, h: 0.05, v: -0.06, fill: CAST.noseT, shade: CAST.noseTS, hl: "#F6B8AC" });
      const mo = f.fu(0, -0.22, 0.02); if (f.vis(mo)) s += f.ln([[mo[0] - 0.05 * k, mo[1]], [mo[0] + 0.05 * k, mo[1] + 0.006 * k]], iw * 1.1, { taper: 0.2 });
      return s;
    },
    hair: (f) => { let s = ""; for (const sd of [1, -1]) { const q = [[70, 0.2], [88, 0.2], [90, -0.06], [76, -0.04]].map(([th, v]) => f.sp(sd * th, v, 0.012)); if (q.every((p_) => p_[2] > 0.1)) s += f.sh(q.map(f.xy), "#B9B4B0", f.iw, { seed: 70 + sd }); } return s + (f.C < -0.2 ? hairBand(f, { col: "#B9B4B0", vh: (th) => (Math.abs(th) > 110 ? -0.06 : 5) }) : ""); },
  });
}
const SUIT = "#8A8C93", SUITS = "#63656D";
// the case (S15, S46): #6B4A34, 0.9 hh long, two brass catches #D4A45C, ink 6 px, under HIS left arm (drawn just behind the left sleeve, in front of the coat); opts.noCase false drops it
function insCase(c) {
  const { J, k, P } = c, { fr, front } = fmap(c), W = k / 164, ow = Math.max(2, 6 * W), xy = (q) => [q[0], q[1]];
  if (!front || c.opts?.noCase) return [];
  const cx = P.sw * 0.95, cy = P.shoulder - 1.12, hl = 0.45, hv = 0.25, dz = 0.4, q = (x, y) => xy(fr(cx + x, cy + y, dz)), seed = 1000 + hashStr(c.owner);
  const body = [q(-hl, hv), q(hl, hv), q(hl, -hv), q(-hl, -hv)];
  let s = shape(body, "#6B4A34", { seed, w: ow, col: INK }) + clipped("ic" + idOf(c.owner), body, shape([q(-hl - 0.1, hv * 0.15), q(hl + 0.1, hv * 0.15), q(hl + 0.1, -hv - 0.1), q(-hl - 0.1, -hv - 0.1)], "#4E3124", { line: false }));
  s += ink([q(-hl, hv * 0.15), q(hl, hv * 0.15)], { w: Math.max(2, 3 * W), col: INK, seed: seed + 2 });
  for (const sx of [-0.27, 0.27]) s += shape([q(sx - 0.05, hv * 0.3), q(sx + 0.05, hv * 0.3), q(sx + 0.05, hv * 0.3 - 0.1), q(sx - 0.05, hv * 0.3 - 0.1)], "#D4A45C", { seed: seed + 3, w: Math.max(2, 3 * W), col: INK });
  return [{ depth: (J.shoulderL[2] + J.elbowL[2] + J.wristL[2]) / 3 + 0.34, svg: s }];
}
const insShell = shellOver({ col: SUIT, colS: SUITS, hemH: 1.45, id: "in" });
export const insuranceCh = (o = {}) => personCh("insurance", "plain", plainSkin({ coat: SUIT, bottom: { kind: "trousers", col: SUITS }, head: insHead, over: (c) => [...insShell(c), ...insCase({ ...c, opts: o })] }));
// ---- Police (S38, far back): no faces; coat #2B3350 skirt hem 0.5; eight-point peaked cap with two brass dots
const copHead = (c) => blankHead(c, { seed: 460, after: (f) => { const { k, X, Y } = f; return cap(f, { col: "#2B3350", colS: "#1E2540", top: 0.26, lift: 0.02, flat: true }) + [-1, 1].map((sd) => `<circle cx="${n(X + sd * 0.13 * k + f.S * 0.3 * k)}" cy="${n(Y - 0.42 * k)}" r="${n(Math.max(2, 0.03 * k))}" fill="#C9A24A"/>`).join(""); } });
export const policeCh = (set = "plain") => personCh("cop" + (set === "tony" ? "A" : "B"), set, plainSkin({ lineW: 4, coat: "#2B3350", bottom: { kind: "skirt", col: "#2B3350", hem: 0.5, legCol: "#1E2540" }, head: copHead, over: shellOver({ col: "#2B3350", colS: "#1E2540", hemH: 0.56, id: "cp" }) }));
// ---- Bucket carrier (S30-S33): no face part; slouch hat low, collar up to the brim, overcoat #5A5048 hem 0.6, gloves #3D302F
const bkHead = (c) => blankHead(c, { seed: 480, skin: "#5A5048", skinS: "#3F3832", after: (f) => wrapLow(f, { v: 0.3, w: 0.6, w2: 0.66, col: "#5A5048", bot: 0.7 }) + brimHat(f, { col: "#3D302F", colS: "#2C2220", brim: 0.6, top: 0.3, rTop: 0.38, rBase: 0.5, lift: -0.05 }) });
export const bucketCh = () => personCh("bucket", "plain", plainSkin({ coat: "#5A5048", glove: "#3D302F", gloveS: "#2C2220", bottom: { kind: "skirt", col: "#5A5048", hem: 0.6, legCol: "#3D302F" }, head: bkHead, over: shellOver({ col: "#5A5048", colS: "#3F3832", hemH: 0.66, id: "bk" }) }));
// ---- Bar extras: wall browns only, ink 3 px, no faces
const EXTRA = {
  E1: { set: "tony", coat: "#4A3C34", cs: "#38302A", hat: (f) => cap(f, { col: "#5A4742", colS: "#443530", top: 0.3, flat: false }) },
  E2: { set: "red", coat: "#5A4742", cs: "#443530", hat: (f) => cap(f, { col: "#4A3C34", colS: "#38302A", top: 0.22, lift: -0.2, flat: true }) },
  E3: { set: "mike", coat: "#6B4A34", cs: "#4E3124", hat: (f) => brimHat(f, { col: "#4A3C34", colS: "#38302A", brim: 0.5, top: 0.4, rTop: 0.33, rBase: 0.45, lift: 0.0, band: "#2C2220" }) },
};
export const extraCh = (id = "E1") => { const e = EXTRA[id]; return personCh("extra" + id, e.set, plainSkin({ lineW: 3, skin: "#B4795F", skinS: "#8E5A47", coat: e.coat, bottom: { kind: "trousers", col: "#4A3C34" }, head: (c) => blankHead(c, { seed: 500, skin: "#B4795F", skinS: "#8E5A47", after: e.hat }), over: shellOver({ col: e.coat, colS: e.cs, hemH: PROPS_HEM[e.set], id: "ex" }) })); };
const PROPS_HEM = { tony: 1.5, red: 1.7, mike: 1.15 };
