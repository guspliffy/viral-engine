// SomeOnesCrime heist 2, Banco Rio: board shots 1-23B (builder A). Interface: IDS, drawShot(id, t, lt) -> the shot's full-frame SVG body
// (t = board time, lt = seconds since the shot start). Spec: storyboards/series/crime/heist-rio/SHOT-SPEC.md (every number below is from
// the shot's block; "SPEC" comments name the line). Libs: HR = people, S = sets. Deterministic: clip time only, no random, no clock.
import * as S from "../lib/crime-heist-rio-sets.mjs";
import * as HR from "../lib/crime-heist-rio-people.mjs";
import { mix as mixc } from "../lib/oldcel.mjs";

export const IDS = ["1", "2", "3", "4", "5", "5b", "6", "7", "8", "9", "10", "11", "12A", "12B", "13", "14", "15", "16", "17", "18", "19A", "19B", "20", "21", "22", "23A", "23B"];

// ---------------------------------------------------------------- small helpers
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };           // ease in-out
const eo = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };         // ease out
const ei = (u) => { u = clamp(u); return u * u; };                         // ease in
const L = (a, b, u) => a + (b - a) * u;
const V = (a, b, u) => a.map((x, i) => L(x, b[i], u));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const n1 = (v) => Math.round(v * 10) / 10;
const bump = (t, a, b, c) => (t <= a || t >= c ? 0 : t < b ? ez((t - a) / (b - a)) : 1 - ez((t - b) / (c - b)));   // 0 -> 1 -> 0
const tri = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);                                                   // a short pulse (blink, flash)
let UID = 0;
const uid = (p) => `ha${p}${UID++}`;
const g = (svg, tr, extra = "") => `<g transform="${tr}"${extra}>${svg}</g>`;
const at = (svg, x, y, k = 1, r = 0) => g(svg, `translate(${n1(x)},${n1(y)})${r ? ` rotate(${n1(r)})` : ""} scale(${k.toFixed(4)})`);
// a camera between two keys; u = 0..1 over the shot (or a window), fn = the ease
const cam = (C0, C1, T0, T1, f0, f1, u, fn = ez) => { const e = fn(u); return S.mkCam(V(C0, C1, e), V(T0, T1, e), L(f0, f1, e)); };
// where a world floor point is on screen and the figure scale there (HR.MPP m per figure px, k = f3 x MPP / depth)
const stand = (K, p, sz = 1) => { const c = S.toCam(K, p), q = S.proj(K, p); if (!q || c[2] < 0.15) return null; return { x: q[0], y: q[1], k: K.f3 * HR.MPP / c[2] * sz, z: c[2] }; };
// a head of `px` frame px for who -> the k that gives it
const kHead = (who, px) => px / HR.headPx(who);
// one figure at a world floor point, drawn into the set's depth bin: { at, svg } for hall / street / vault figs; o = the cast options; light = the people state
function figAt(K, t, who, p, o = {}, light = "noon", opt = {}) {
  const s = stand(K, p, opt.sz || 1); if (!s) return null; const k = opt.k ?? s.k;
  const inner = opt.draw ? opt.draw(k) : HR.cast(who, { ...o, k });
  const sv = HR.lit(at(inner, s.x, s.y + (opt.dy || 0), k), light, t, k, opt.w ?? 3);
  return { at: opt.depth || p, svg: sv, bias: opt.bias ?? 0, clip: opt.clip, k, x: s.x, y: s.y };
}
const frameHead = (who, k, cardX = 0, cardY = 0) => 0;
const body = (K, set, figs) => set; // placeholder kept for readability
// the Teller / hostages lying down: a prone figure along the hall plan (head point, yaw deg from +x in the (x, z) plan), seen from camera K
function proneAt(K, t, who, head, yawDeg, o = {}, light = "noon", opt = {}) {
  const hp = [head[0], 0, head[1]], s = stand(K, hp); if (!s) return null; const k = opt.k ?? s.k;
  const y = yawDeg * Math.PI / 180, far = [head[0] + Math.cos(y) * 1.3, 0, head[1] + Math.sin(y) * 1.3], fq = stand(K, far);
  const dir = opt.dir ?? (fq && fq.x < s.x ? -1 : 1);                      // head at the left of the card for dir 1: the feet go to screen right
  let diag = 0;
  { const a = S.toCam(K, hp), b = S.toCam(K, far); const dx = b[0] - a[0], dz = b[2] - a[2]; diag = Math.atan2(Math.abs(dz), Math.abs(dx) + 1e-6) * 180 / Math.PI; diag = clamp(diag, 0, 35); }
  const d = HR.HDATA[who], hh = d.hh, cz = Math.cos(diag * Math.PI / 180);
  const ox = s.x + dir * 1.52 * hh * k * cz;                               // the card origin is the neck base: the head sits 1.52 hh toward the card's left (dir 1)
  const inner = HR.prone(who, { dir, diag, ...o });
  return { at: [head[0], 0, head[1]], svg: HR.lit(at(inner, ox, s.y, k), light, t, k, opt.w ?? 3), bias: opt.bias ?? 0, k, x: s.x, y: s.y, dir };
}
function sideLieAt(K, t, who, head, yawDeg, o = {}, light = "noon", opt = {}) {
  const hp = [head[0], 0, head[1]], s = stand(K, hp); if (!s) return null; const k = opt.k ?? s.k;
  const y = yawDeg * Math.PI / 180, far = [head[0] + Math.cos(y) * 1.3, 0, head[1] + Math.sin(y) * 1.3], fq = stand(K, far), dir = fq && fq.x < s.x ? -1 : 1;
  const d = HR.HDATA[who], ox = s.x + dir * 1.47 * d.hh * k, inner = HR.sideLie(who, o);
  return { at: [head[0], 0, head[1]], svg: HR.lit(g(inner, `translate(${n1(ox)},${n1(s.y)}) scale(${(dir * k).toFixed(4)},${k.toFixed(4)})`), light, t, k, opt.w ?? 3), bias: opt.bias ?? 0, k, x: s.x, y: s.y, dir };
}
// the hall floor plan (SHOT-SPEC): who, head (x, z), yaw; the pregnant client until 44.25, the guard is unseen
const PLAN = { h1: [[-0.60, 3.60], -25], h4: [[-1.30, 4.45], 30], h5: [[-0.70, 2.25], 15], h3: [[-0.10, 2.10], -10], h2: [[2.30, 5.75], 180], h6: [[3.90, 6.90], 160] };
const PREG = [[-2.70, 5.30], 0];
const TELLER7 = [[-3.35, 6.85], 180], TELLER15 = [[-3.40, 7.45], 180];
const hostages = (K, t, ids, light, o = {}) => ids.map((id) => proneAt(K, t, id, PLAN[id][0], PLAN[id][1], o[id] || {}, light, o.opt || {})).filter(Boolean);
const tellerAt = (t) => { const u = seg(t, 7.0, 15.0); return [L(-3.35, -3.40, u), L(6.85, 7.45, u)]; };   // creeps back toward the wall during the hours
const lateral = (a, b) => b;

// ---------------------------------------------------------------- SHOT 1 (0.00-2.63): frame 0, the Talker aims the toy pistol at YOU
// SPEC: HR.frame0Gun(max(0, t - 0.30)); head 420 px, crown y ~605; figure 1.00 -> 1.10 about (540, 1100); S.hall HOOK with the sheet `f0` options.
function frame0Fig(t0) {
  const t = Math.max(0, t0 - 0.3), k = 420 / HR.headPx("talker"), X0 = 470, Y0 = 605 + HR.castH("talker") * k, st = ez((t - 0.5) / 1.8), fs = 1 + 0.1 * st;
  const dip = 10 * (t < 1.1 ? ez((t - 0.8) / 0.3) : 1 - ez((t - 1.1) / 0.45)), tilt = 6 * ez((t - 1.4) / 0.6), sm = 0.35 + 0.25 * ez((t - 1.6) / 0.5), blink = tri(t, 1.06, 0.11);
  let cap = null;
  const fig = HR.cast("talker", { q: 0.7, k, headTilt: -tilt, breathP: 4.5, breathK: 0.62, e: { half: -0.8, sm, mouth: "actor", lid: 0.35, pitch: 5, look: [0, -0.2], turn: 0.05, blink }, arms: [{ custom: (c) => { cap = c; return ""; } }, { fk: [4, 170, 1] }] });
  const F = (q) => [540 + (X0 + k * q[0] - 540) * fs, 1100 + (Y0 + dip + k * q[1] - 1100) * fs];
  const Sh = cap ? F([cap.S0.x, cap.S0.y]) : [420, 1120], gun = HR.frame0Gun(t, { S: Sh, headH: 420 * fs, aw: (cap ? cap.aw : 50) * k * fs * 0.95, sleeve: "#9a897c" });
  return `<g transform="translate(540,1100) scale(${fs.toFixed(5)}) translate(-540,-1100)">${at(fig, X0, Y0 + dip, k)}</g>` + gun.svg;
}
function s1(t) {
  const K = S.mkCam([0.35, 1.56, L(3.30, 3.18, ez(t / 2.63))], [0.30, 1.54, 0], 1500);
  const bg = S.hall(K, t, { mode: "HOOK", dusk: 1, glassMix: 0.60, gamt: 0.45, cars: 2, reflect: true, clock: [12, 20, 0], spill: false, glares: 1, glareScale: 1.5, panes: 1, blur: 8 });
  return bg + HR.lit(frame0Fig(t), "hook", t, 1, 9);
}

// ---------------------------------------------------------------- SHOT 2 (2.63-4.13): the floor at dusk, H4 / H1 / H5 prone, the Talker's shoes walk between their heads
// SPEC: C (-1.50, 0.12, 5.20) -> (-1.30, ...), T (-0.80, 0, 0) -> (-0.60, 0, 0), f3 900, linear; hall HOOK `2` options.
function legsOnly(svg, H, from = 0.34, to = 0.5) {   // keeps the trousers + shoes: a fade out between -to H and -from H on the card
  const id = uid("lg"), mid = uid("lm");
  return `<defs><linearGradient id="${id}" x1="0" y1="${-H * to}" x2="0" y2="${-H * from}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="-900" y="${-H * 1.2}" width="1800" height="${H * 1.4}"><rect x="-900" y="${-H * 1.2}" width="1800" height="${H * 1.4}" fill="url(#${id})"/></mask></defs><g mask="url(#${mid})">${svg}</g>`;
}
function s2(t, lt) {
  const u = lt / 1.5, K = S.mkCam(V([-1.50, 0.12, 5.20], [-1.30, 0.12, 5.20], u), V([-0.80, 0, 0], [-0.60, 0, 0], u), 900), figs = [];
  const blink = (c) => tri(t, c, 0.1);
  // H4: wide eyes on the nearest shoe until 3.60; H1: eyes on the shoe, shut at 3.62; H5: looks away (frame right)
  const h4 = proneAt(K, t, "h4", PLAN.h4[0], PLAN.h4[1], { arms: "head", hostage: true, e: { shock: 1, brow: 0.8, look: [0.6, 0.2], blink: blink(3.10) } }, "hook", { dir: 1 });
  const h1 = proneAt(K, t, "h1", PLAN.h1[0], PLAN.h1[1], { arms: "flat", hostage: true, e: { lid: 0.1, look: [0.5, 0.3], blink: t >= 3.62 ? 1 : 0 } }, "hook", { dir: -1 });
  const h5 = proneAt(K, t, "h5", PLAN.h5[0], PLAN.h5[1], { arms: "flat", hostage: true, e: { look: [-0.9, 0], blink: blink(3.85) } }, "hook", { dir: 1 });
  figs.push(h4, h1, h5);
  // the Talker: trousers + shoes only, heel-toe, feet land 2.90 and 3.60 (0.7 s per step); walk phase 0.5 at 2.90
  const p = [L(-0.85, -1.00, ez(seg(t, 2.63, 4.13))), 0, L(2.95, 3.75, seg(t, 2.63, 4.13))];
  const walk = ((0.5 + (t - 2.90) / 1.4) % 1 + 1) % 1 || 0.001;
  const tk = stand(K, p);
  if (tk) { const H = HR.castH("talker"); figs.push({ at: p, svg: at(legsOnly(HR.lit(HR.cast("talker", { q: 0, walk, k: tk.k, noArms: true, e: { blink: 0 } }), "hook", t, tk.k, 9), H), tk.x, tk.y, tk.k) }); }
  // the Wig: thick-soled shoes in the back, weight shift 3.30
  const wp = [-0.20, 0, 1.50], ws = stand(K, wp);
  if (ws) { const H = HR.castH("wig"), sh = 3 * bump(t, 3.2, 3.3, 3.5); figs.push({ at: wp, svg: at(legsOnly(HR.lit(HR.cast("wig", { q: 0, k: ws.k, noArms: true, contra: sh > 1 ? 1 : -1, e: { blink: 0 } }), "hook", t, ws.k, 3), H, 0.12, 0.22), ws.x, ws.y, ws.k) }); }
  const bg = S.hall(K, t, { mode: "HOOK", dusk: 1, glassMix: 0.60, gamt: 0.62, lift: 0, spill: true, spillK: 0.7, glassK: 0, glares: 1, glareScale: 2.2, glarePos: [[130, 560, 420], [900, 520, 380], [560, 700, 300]], panes: 1, paneSlide: 0.5, cars: 3, figs: figs.filter(Boolean) });
  return bg;
}


// ---------------------------------------------------------------- SHOT 3 (4.13-7.28): the street at dusk, whip-pan to the roof, three snipers drop flat
// SPEC: A: C (-7.0, 1.6, -8.0) -> (-6.7, ...), T (0, 1.2, 0), f3 1100; whip 4.63-5.13 yaw 150 deg ease in-out, the camera jumps to the roof at 4.88;
// B: C (-3.0, 10.4, -15.2) -> (-3.0, 10.35, -15.0), T (0, 1.5, 0), f3 1100 -> 1180 ease-out 5.13-7.28. Snipers `aim` at (-4.0 / 0 / 3.0, 9.6, -14.4).
const yawAbout = (C, T, deg) => { const a = deg * Math.PI / 180, dx = T[0] - C[0], dz = T[2] - C[2]; return [C[0] + dx * Math.cos(a) + dz * Math.sin(a), T[1], C[2] - dx * Math.sin(a) + dz * Math.cos(a)]; };
function runner(K, t, who, from, to, t0, t1, light) {
  if (t < t0 || t > t1 + 0.6) return null; const u = clamp((t - t0) / (t1 - t0)), p = V(from, to, u), a = stand(K, from), b = stand(K, to); if (!a || !b) return null;
  const side = b.x >= a.x ? 1 : -1, sp = stand(K, p); if (!sp) return null;
  return { at: p, svg: HR.lit(at(HR.cast(who, { side, k: sp.k, walk: (t * 2.4) % 1, crouch: undefined, id: who + ".run" }), sp.x, sp.y, sp.k), light, t, sp.k) };
}
function s3(t, lt) {
  // FIX-D1 1: phase A is a low street camera ~10 m from the glass front looking past the parked police cars; phase B is the roof camera set back
  // behind the snipers so 2 of them (the middle one and the right one) are in frame with the street, the cars and the bank front below the parapet.
  const A = t < 4.88, snipers = [-1.15, 1.25];   // FIX 2: 0.25 m closer together so the bigger snipers stay inside the frame
  const CA0 = [0.4, 2.3, -13.7], CA1 = [0.7, 2.3, -13.4], TA = [0.2, -2.6, -3.0];
  const CB0 = [0.0, 12.6, -19.0], CB1 = [0.0, 12.55, -18.6], TB = [0.25, 4.8, -4.0], FB0 = 1400, FB1 = 1480;   // FIX 2: roof lens 1000 -> 1400 (k x1.4: body, rifle and cap >= 160 px each; a nearer camera put the water tank in the caption band)
  let K, smear = 0;
  const KA = (tt) => S.mkCam(V(CA0, CA1, seg(tt, 4.13, 5.13)), TA, 580);
  if (t < 4.63) K = KA(t);
  else if (t < 4.88) { const e = ez((t - 4.63) / 0.5), C = V(CA0, CA1, seg(t, 4.13, 5.13)); K = S.mkCam(C, yawAbout(C, TA, 150 * e), 580); }
  else if (t < 5.13) { const e = ez((t - 4.63) / 0.5); K = S.mkCam(CB0, yawAbout(CB0, TB, -150 * (1 - e)), FB0); }
  else { const u = eo((t - 5.13) / 2.15); K = S.mkCam(V(CB0, CB1, u), TB, L(FB0, FB1, u)); }
  if (t >= 4.63 && t < 5.13) smear = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].length && (() => { const f = Math.round((t - 4.63) * 30), P = [4, 8, 14, 30, 46, 46, 30, 14, 8, 4, 4, 4, 4, 4, 4]; return P[clamp(f, 0, 14)]; })();
  const figs = [];
  if (t < 4.88) {   // phase A: P4 and P3 run in profile from their cars
    figs.push(runner(K, t, "p4", [-2.9, 0, -7.4], [-1.9, 0, -6.4], 4.40, 4.88, "night"), runner(K, t, "p3", [-1.2, 0, -8.6], [-0.4, 0, -7.4], 4.30, 4.88, "night"));
  } else {
    snipers.forEach((x, i) => { const t0 = 5.35 + 0.12 * (i + 1), d = seg(t, t0, t0 + 0.3), rf = seg(t, t0 + 0.1, t0 + 0.4), p = [x, 9.6, -14.4], sp = stand(K, p); if (!sp) return;
      const k = sp.k, br = bump(t, 5.9, 6.1, 6.5) * 0.9, sh = i === 0 ? 0.15 * bump(t, 6.5, 6.6, 6.8) : 0;
      figs.push({ at: p, svg: HR.lit(at(HR.aim("sf", { drop: d, rifle: rf, breath: br, shift: sh, k, id: "sniper" + i }), sp.x, sp.y, k), "night", t, 1) }); });   // FIX 2: lit k 1 (the svg is already in frame px; k 0.2 made the rim 15 px wide)
  }
  const o = { mode: "DUSK", cars: 10, arrive: [{ i: 0, at: 4.20, dur: 0.6 }], figs: figs.filter(Boolean), parapet: !A };
  const sv = S.street(K, t, o);
  return smear > 0 ? S.whipSmear(sv, smear) : sv;
}

// ---------------------------------------------------------------- SHOT 4 (7.28-9.56): the vault at the cork board, a glove pins the note
// SPEC: C (1.95, 1.55, 4.63) -> (1.90, 1.55, 4.58), T (1.40, 1.53, 5.10), f3 1850 -> 1960 ease in-out; VAULT_WORK; the note on the pin at (1.65, 1.60, 4.98).
function s4(t, lt) {
  const u = ez(lt / 2.28), K = S.mkCam(V([1.95, 1.55, 4.63], [1.90, 1.55, 4.58], u), [1.40, 1.53, 5.10], L(1850, 1960, u));
  const slide = ez(seg(t, 7.35, 7.70)), pinned = t >= 8.78, np = pinned ? true : 0.001 + 0.95 * slide;
  const swing = t >= 8.85 ? 6 * Math.exp(-5 * (t - 8.85)) * Math.cos(10 * (t - 8.85)) * (t < 9.5 ? 1 : 0) : 0;
  const sv = S.vault(K, t, { mode: "VAULT_WORK", note: np, noteSwing: swing });
  // the glove: from the left edge; holds the paper's lower edge, slides it up, then presses the pin home 8.48-8.78, opens 8.80, withdraws 8.85-9.30
  const note = (y) => S.proj(K, [1.65, y, 4.98]), pinP = note(1.60), lowP = S.proj(K, [1.62, L(1.42, 1.47, slide), 4.98]);
  const press = bump(t, 8.40, 8.60, 8.80), wd = ez(seg(t, 8.85, 9.30));
  const pin = [pinP[0] - 30, pinP[1] + 20];
  let w = t < 8.40 ? [lowP[0] - 45, lowP[1] + 55] : V([lowP[0] - 45, lowP[1] + 55], pin, ez(seg(t, 8.40, 8.60)));
  if (t >= 8.80) w = V(pin, [-260, pin[1] + 120], wd);
  const hand = t < 7.0 || t > 9.32 ? "" : HR.edgeArm({ who: "talker", root: "left", wrist: w, elbow: [w[0] - 330, w[1] + 150], pose: t < 8.40 ? "pinch" : t < 8.80 ? "pin" : "open", press: press * 0.6, k: 2.4, id: "talker.note" });
  return sv + HR.lit(hand, "kitchen", t, 2.4, 6);
}


// ---------------------------------------------------------------- SHOT 5 (9.56-12.51): noon, the door opens, the Talker walks in with a briefcase
// SPEC: C (-1.00, 1.45, 5.60) -> (-0.80, 1.45, 4.40), T (0, 1.30, 0), f3 1800 -> 2000 ease in-out; talker x -0.40, z 0 -> 2.30, feet land 10.10, 10.70, 11.30, 11.90; nod 12.00-12.35.
function s5(t, lt) {
  const u = ez(lt / 2.95), K = S.mkCam(V([-1.0, 1.45, 5.6], [-0.8, 1.45, 4.4], u), [0, 1.3, 0], L(1800, 2000, u));
  const z = 2.3 * clamp((t - 9.9) / 2.1, -0.5, 1), walking = t < 12.0, walk = walking ? (((0.5 + (t - 10.10) / 1.2) % 1) + 1) % 1 || 0.001 : 0;
  const nod = bump(t, 12.0, 12.17, 12.35), look = t < 10.9 ? [0.3, 0] : t < 11.4 ? [-0.7, 0] : t < 11.9 ? [0.6, 0] : [-0.8, 0.1];
  const figs = t < 9.75 ? [] : [figAt(K, t, "talker", [-0.40, 0, z], { q: 0.6, pose: "nod", walk: walking ? walk : undefined, tilt: 9 * nod, e: { half: 0.5, sm: 0.5, mouth: "actor", look, pitch: 8 * nod } }, "noon")];
  return S.hall(K, t, { mode: "NOON", door: ez(seg(t, 9.56, 10.36)), clock: [12, 20, t % 60], figs: figs.filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 5b (12.51-15.07): the Teller smiles back, then the Wig walks in behind him
// SPEC: A C (-2.40, 1.55, 4.30), T (-3.30, 1.80, 7.00), f3 3800 -> 3900; pan 13.40-13.75 to C (-1.80, 1.55, 3.20), T (-0.50, 1.50, 0.60), f3 3600 (3 smear frames); B push f3 3600 -> 3800.
function s5b(t, lt) {
  const CA = [-2.40, 1.55, 4.30], TA = [-3.30, 1.80, 7.00], CB = [-1.80, 1.55, 3.20], TB = [-0.50, 1.50, 0.60];
  let K, smear = 0;
  if (t < 13.40) K = S.mkCam(CA, TA, L(3800, 3900, seg(t, 12.51, 13.40)));
  else if (t < 13.75) { const e = ez((t - 13.40) / 0.35); K = S.mkCam(V(CA, CB, e), V(TA, TB, e), L(3900, 3600, e)); const f = Math.round((t - 13.40) * 30); smear = [0, 0, 0, 0, 18, 40, 18, 0, 0, 0, 0][clamp(f, 0, 10)]; }
  else K = S.mkCam(CB, TB, L(3600, 3800, seg(t, 13.75, 15.07)));
  const nodT = 6 * bump(t, 12.55, 12.7, 12.85), face = t < 13.0 ? { mouth: "smile", lid: 0.35, look: [0, 0.8], pitch: 12 } : { mouth: t < 13.1 ? "smile" : "line", brow: 0.3 + 0.4 * ez(seg(t, 13.2, 13.4)), look: [0.2, 0.6], shock: 0.4 * ez(seg(t, 13.2, 13.4)) };
  const figs = [figAt(K, t, "teller", [-3.30, 0, 6.85], { q: -0.6, pose: "work", tilt: nodT, e: face }, "noon")];
  // the Wig: two flat-footed steps land 13.75 and 14.30, stops at (-0.50, 0.60); hand in the apron pocket
  const wz = 0.60 - 1.09 * clamp(14.30 - t, 0, 3), wwalk = t < 14.30 ? (((0.5 + (t - 13.75) / 1.1) % 1) + 1) % 1 || 0.001 : undefined;
  figs.push(figAt(K, t, "wig", [-0.50, 0, wz], { q: 0.4, pose: "pocket", walk: wwalk, e: { brim: 0.7, glint: 0.6, brow: -0.5, mouth: "line", turn: t > 14.6 ? 0.4 - 0.3 * ez(seg(t, 14.6, 14.9)) * 0.6 : 0.4 } }, "noon"));
  figs.push(figAt(K, t, "guard", [-0.65, 0, 0.10], { side: 1, e: { lid: 0.4, mouth: "line", look: [0.6, 0] }, contra: t > 14.0 && t < 14.4 ? 1 : -1 }, "noon"));
  const sv = S.hall(K, t, { mode: "NOON", door: 1, clock: [12, 20, t % 60], figs: figs.filter(Boolean) });
  return smear > 0 ? S.whipSmear(sv, smear) : sv;
}

// ---------------------------------------------------------------- SHOT 6 (15.07-18.40): the Wig's pistol under the Guard's chin, the guard's revolver, the shout
// SPEC: C (-3.60, 1.40, 3.40) -> (-3.45, 1.40, 3.20), T (-2.00, 1.50, 1.40), f3 2000 -> 2150; Guard (-2.55, 0, 1.95) q -0.5 head 300 -> 330; Wig in profile on his right, heads 1.4 head widths apart.
function s6(t, lt) {
  const u = lt / 3.33, K = S.mkCam(V([-3.60, 1.40, 3.40], [-3.45, 1.40, 3.20], u), [-2.00, 1.50, 1.40], L(2000, 2150, u));
  const gs = stand(K, [-2.55, 0, 1.95]), k = gs.k, wx = gs.x + 142 * k, wy = gs.y;
  const raise = ez(seg(t, 15.80, 16.05)), shout = seg(t, 17.23, 17.3) * (t < 18.10 ? 1 : 0);
  const gLook = t < 15.70 ? [-0.6, 0] : t < 16.05 ? [0, 0.2] : [0.5, 0.8];
  const gunTo = V([95, -250], [135, -528], raise);
  const rev = ez(seg(t, 16.55, 17.25)), holsterGone = t >= 16.9;
  const guard = HR.cast("guard", { q: -0.5, k, holster: holsterGone ? "empty" : "full", step: holsterGone ? t - 16.9 : 0, e: t < 16.05 ? { lid: 0.4, mouth: "line", look: gLook } : { shock: 0.7, mouth: "oval", mw: 0.24, mh: 0.12, look: gLook, askew: 4, pitch: -14 }, arms: [t < 16.1 ? "down" : { to: [-150, -560 + 20 * (1 - ez(seg(t, 16.10, 16.40))) * 0 + 130 * (1 - ez(seg(t, 16.10, 16.40)))], elbow: [-150, -430], pose: "open" }, t < 16.1 ? "down" : { to: [125, -560 + 130 * (1 - ez(seg(t, 16.10, 16.40)))], elbow: [135, -435], pose: "open" }] });
  const farTo = t < 16.55 ? "down" : { to: V([110, -330], [-30, -290], ez(seg(t, 16.9, 17.25))), pose: "grip", gloved: "latex" };
  const wig = HR.cast("wig", { side: -1, k, e: { brim: 0.7, glint: 0.6, brow: -0.5, lid: 0.55, mouth: shout > 0 ? "open" : "grim", blink: 0 }, arms: [farTo, { to: gunTo, pose: "gun", toy: 0, gloved: "latex", handAng: 5 }] });
  let rv = ""; if (t >= 16.55 && t < 17.25) { const hx = wx - V([110, -330], [-30, -290], ez(seg(t, 16.9, 17.25)))[0] * k, hy = wy + V([110, -330], [-30, -290], ez(seg(t, 16.9, 17.25)))[1] * k; rv = HR.revolver({ at: [hx, hy], k: k * 0.8, ang: -20 }); }
  const figs = [{ at: [-2.55, 0, 1.95], svg: HR.lit(at(guard, gs.x, gs.y, k), "noon", t, k) }, { at: [-2.85, 0, 2.20], svg: HR.lit(at(wig, wx, wy, k), "noon", t, k) + rv, bias: -0.2 }];
  const sh = t > 17.23 && t < 17.60 ? 4 * Math.sin(t * 6 * 2 * Math.PI) : 0;
  return g(S.hall(K, t, { mode: "NOON", figs }), `translate(${n1(sh)},0)`);
}

// ---------------------------------------------------------------- SHOT 7 (18.40-21.27): shoe level, the Teller drops to the marble, the client on the floor
// SPEC: C (-3.40, 0.10, 7.30) -> (-3.30, 0.10, 7.15), T (-3.0, 0.08, 4.0), f3 900 -> 960 ease-out from 18.65; Teller prone (-3.35, 0, 6.85) head ~505 px; client sideLie (-2.70, 0, 5.30); three pairs of shoes.
function s7(t, lt) {
  const u = eo(seg(t, 18.65, 21.27)), K = S.mkCam(V([-3.40, 0.10, 7.30], [-3.30, 0.10, 7.15], u), [-3.0, 0.08, 4.0], L(900, 960, u));
  const figs = [];
  const drop = 1 - ei(seg(t, 18.40, 18.65)), ty = -700 * drop;
  const tl = proneAt(K, t, "teller", TELLER7[0], TELLER7[1], { arms: "flat", hostage: true, e: { shock: 1, brow: 0.8, mouth: "oval", look: t < 19.8 ? [0.8, 0.3] : t < 20.4 ? [-0.8, 0.3] : [0, 0.5] } }, "noon");
  if (tl) figs.push({ ...tl, svg: g(tl.svg, `translate(0,${n1(ty)})`) });
  const cl = sideLieAt(K, t, "pregnant", PREG[0], PREG[1], { e: { brow: 0.7, look: t < 20.4 ? [0.3, 0] : [-0.6, 0] } }, "noon"); if (cl) figs.push(cl);
  [["h1", [-3.8, 0, 4.6], 18.75], ["h3", [-2.2, 0, 4.2], 18.9], ["h5", [-1.4, 0, 4.9], 19.30]].forEach(([w, p, tk]) => { const sp = stand(K, p); if (!sp) return; const kn = ez(seg(t, tk, tk + 0.35)), H = HR.castH(w);
    figs.push({ at: p, svg: at(legsOnly(HR.lit(HR.cast(w, { q: 0, k: sp.k, noArms: true, e: { blink: 0 } }), "noon", t, sp.k), H, 0.30, 0.42), sp.x, sp.y, sp.k).replace(/^<g transform="([^"]*)"/, (m, a) => `<g transform="${a} translate(0,${n1(-H * 0.0)}) scale(1,${(1 - 0.45 * kn).toFixed(3)})"`) }); });
  return S.hall(K, t, { mode: "NOON", figs: figs.filter(Boolean) });
}


// ---------------------------------------------------------------- SHOT 8 (21.27-23.07): police cars pull up outside, red and blue flood the hall
// SPEC: C (-0.50, 1.20, 3.20) -> (-0.50, 1.20, 3.05), T (0, 1.50, 0), f3 850 -> 880; HOOK glassMix 0.40, gamt 0.35, spill 0.8, glares 1 x glareAt; cars 1 at 21.27, 3 at 21.87, 10 at 22.67 driving in.
function s8(t, lt) {
  const u = ez(lt / 1.8), K = S.mkCam([-0.5, 1.2, L(3.60, 3.40, u)], [0, 1.1, 0], L(1600, 1660, u));   // FIX-D1 2: f3 850 -> 1600, camera 0.4 back, tilted down so each arriving car reads >= 250 px through the glass
  const AT = [21.27, 21.87, 21.95, 22.67, 22.72, 22.77, 22.82, 22.87, 22.92, 22.97], arrive = AT.map((a, i) => ({ i, at: a, dur: 0.6 }));
  const figs = [proneAt(K, t, "h3", PLAN.h3[0], PLAN.h3[1], { arms: "head", hostage: true, e: { look: [-0.3, 0.2] } }, "hook"), proneAt(K, t, "h5", PLAN.h5[0], PLAN.h5[1], { arms: "head", hostage: true, e: { look: [0.5, 0.2] } }, "hook")];
  return S.hall(K, t, { mode: "HOOK", glassMix: 0.40, gamt: 0.35, lift: 0, cars: 0, arrive, spill: true, spillK: 0.8, glassK: 0, glares: 1, glareScale: S.glareAt(lt) * 0.4, glarePos: [[150, 660, 380], [880, 640, 320], [960, 1260, 300]], figs: figs.filter(Boolean) });   // FIX 2 (8): glare discs at 40 % of their size and the two upper ones lifted above the car roofs (y 930 / 860 -> 660 / 640), so the arriving cars read
}

// ---------------------------------------------------------------- SHOT 9 (23.07-25.25): the man in the suit at the window, tie, smile
// SPEC: C (2.15, 1.60, 1.25) -> (2.10, 1.60, 1.18), T (1.40, 1.60, 0.20), f3 1600 -> 1720; talker (1.50, 0, 0.55) q -0.6 head ~473; HOOK glassMix 0.40 cars 6 spill.
function s9(t, lt) {
  const u = lt / 2.18, K = S.mkCam(V([2.15, 1.60, 1.25], [2.10, 1.60, 1.18], u), [1.40, 1.60, 0.20], L(1600, 1720, u));
  const G = HR.figGeo("talker", 800), tie = ez(seg(t, 23.30, 23.45)) * (1 - ez(seg(t, 24.0, 24.25))), sm = 0.9 * ez(seg(t, 24.24, 24.94)), watch = t < 24.2 ? [0.5, 0.1] : [0.2, 0.2];
  const lh = V([30, G.shY + 300], [-6, G.shY + 50], tie), f = figAt(K, t, "talker", [1.50, 0, 0.55], { q: -0.6, e: { half: -0.6, mouth: "actor", sm, lid: 0.3 + 0.15 * ez(seg(t, 24.24, 24.94)), pitch: -4 * ez(seg(t, 24.24, 24.94)), look: watch, turn: -0.5 + 0.05 * Math.sin(t * 3) * (t < 23.3), blink: tri(t, 23.60, 0.1) }, headTilt: 0, arms: [{ fk: [6, 170, 1], pose: "gun", toy: 0 }, tie > 0.01 ? { to: lh, elbow: [70, G.shY + 190], pose: "grip" } : { fk: [4, 170, 1] }] }, "hook", { w: 9 });
  return S.hall(K, t, { mode: "HOOK", glassMix: 0.40, gamt: 0.35, cars: 6, spill: true, figs: [f] });
}

// ---------------------------------------------------------------- SHOT 10 (25.25-28.74): the vault door swings, the Planner and two silhouettes walk in
// SPEC: C (1.00, 1.52, 2.65) -> (1.05, 1.50, 2.45), T (2.10, 1.20, 0), f3 850 -> 900; Planner (1.60, 0, 0.30) -> (1.30, 0, 1.75), steps land 26.30 / 26.90 / 27.50 / 28.10; SIL1 26.70, SIL2 27.20.
function s10(t, lt) {
  const u = lt / 3.49, K = S.mkCam(V([1.00, 1.52, 2.65], [1.05, 1.50, 2.45], u), [2.10, 1.20, 0], L(850, 900, u));
  const figs = [], w = seg(t, 26.2, 28.74), p = [L(1.60, 1.30, w), 0, L(0.30, 1.75, w)], G = HR.figGeo("planner", 765), touch = bump(t, 27.45, 27.55, 27.65);
  const pw = t >= 26.2 ? (((0.5 + (t - 26.30) / 1.2) % 1) + 1) % 1 || 0.001 : undefined;
  if (t >= 26.2) figs.push(figAt(K, t, "planner", p, { q: 0.6, pose: "work", walk: pw, arms: [touch > 0.01 ? { to: V([-30, G.waist + 80], [-215, G.shY + 120], touch), elbow: [-120, G.shY + 190], pose: "open" } : "down", { to: [130, G.waist + 80], elbow: [150, G.shY + 190], pose: "grip" }] }, "noon"));
  const bag = `<g transform="translate(95,${-HR.castH("sil1") * 0.40}) rotate(90) scale(0.30)">${S.duffelSvg({ state: "flat" })}</g>`;
  [["sil1", 26.70, [1.9, 0, -0.9], [1.9, 0, 1.0]], ["sil2", 27.20, [1.0, 0, -1.0], [1.2, 0, 0.9]]].forEach(([who, t0, a, b]) => { if (t < t0) return; const q = seg(t, t0, t0 + 2.0), pp = V(a, b, q), sp = stand(K, pp); if (!sp) return;
    figs.push({ at: pp, svg: at(HR.silhouette(HR.cast(who, { side: 1, k: sp.k, walk: (((t - t0) / 1.2) % 1) || 0.001, prop: bag })), sp.x, sp.y, sp.k) }); });
  return S.vault(K, t, { mode: "NOON", door: ez(seg(t, 25.25, 26.85)), note: false, figs: figs.filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 11 (28.74-30.69): a sniper's crosshair finds the talker's head
// SPEC: S.scope(t - 28.74, { mode: "NOON" }) + the view pan (1.2 s ease in-out); whole frame 1.00 -> 1.04 about (540, 980); talker in profile behind the glass, head ~200 px; turns 30.00-30.50.
function s11(t, lt) {
  const e = ez(seg(t, 28.74, 29.94)), turn = ez(seg(t, 30.00, 30.50)), k = 200 / HR.headPx("talker"), hc = HR.figGeo("talker", 800).hc;
  const inner = () => { HR.setTime(t); return HR.lit(at(HR.cast("talker", { q: L(0.95, 0.35, turn), k, arms: ["down", "hip"], e: { half: 0.8, mouth: "actor", sm: 0.2, look: [0.3, 0.1 + 0.2 * turn], blink: tri(t, 29.30, 0.1) } }), 655 - 20, 850 - hc * k, k), "noon", t, k); };
  const sv = S.scope(lt, { mode: "NOON", view: [-115 * e, 130 * e], inner });
  const sc = L(1.0, 1.04, lt / 1.95);
  return g(sv, `translate(540,980) scale(${sc.toFixed(4)}) translate(-540,-980)`);
}

// ---------------------------------------------------------------- SHOT 12A (30.69-32.90): the bank phone rings, the man on the desk picks up
// SPEC: C (3.20, 1.35, 3.90) -> (3.10, 1.35, 3.75), T (4.20, 1.15, 2.60), f3 1550 -> 1650; talker sitDesk on the desk edge (4.20, 0.76, 2.95) head ~295.
function s12a(t, lt, opts = {}) {
  const u = lt / (opts.dur || 2.21), K = S.mkCam(V(opts.C0 || [3.20, 1.35, 3.90], opts.C1 || [3.10, 1.35, 3.75], u), [4.20, 1.15, 2.60], L(opts.f0 || 1550, opts.f1 || 1650, u));
  const lift = seg(t, 31.45, 31.85), talk = (t >= 32.01 && t < 32.41) || (t >= 32.90 && t < 33.65) ? 1 : 0;
  const so = HR.sitDeskOpts({ ankle: opts.ankle ?? ez(seg(t, 30.90, 31.40)), lift: opts.lift ?? lift, glove: opts.glove ?? 0 });
  const e = { ...so.e, look: t < 31.40 ? [-0.5, 0.6] : [0.4, -0.5], mouth: talk ? "open" : "actor", sm: 0.4 + 0.2 * talk, half: 0.8, ...(opts.e || {}) };
  const f = figAt(K, t, "talker", [4.20, 0.11, 2.95], { ...so, e }, "noon");
  return S.hall(K, t, { mode: "NOON", ring: t < 31.45 && !opts.noRing ? 1 : 0, offHook: t >= 31.45 || !!opts.noRing, cordTo: [-40, 80], clock: opts.clock || [12, 20, 0], figs: [f] });
}

// ---------------------------------------------------------------- SHOT 12B (32.90-33.95): outside, the negotiator listens
// SPEC: C (-6.60, 1.45, -10.90) -> (-6.55, 1.45, -10.80), T (-5.90, 1.60, -9.90), f3 1600 -> 1680; negotiator (-5.90, 0, -9.90) q -0.6 head 340-400.
function s12b(t, lt) {
  const u = lt / 1.05, K = S.mkCam(V([-6.60, 1.45, -10.90], [-6.55, 1.45, -10.80], u), [-5.90, 1.60, -9.90], L(1600, 1680, u)), G = HR.figGeo("negotiator", 772), up = ez(seg(t, 32.90, 33.10)), mk = ez(seg(t, 33.40, 33.7));
  const f = figAt(K, t, "negotiator", [-5.90, 0, -9.90], { q: -0.6, e: { brow: L(-0.3, 0.4, mk), mouth: "line", lid: 0.4, look: t < 33.4 ? [0.6, 0.2] : [0.5, 0.7], turn: -0.5 }, tilt: 4 * bump(t, 33.2, 33.3, 33.45), arms: ["hip", { to: [78, G.hc + 10], elbow: [130, G.shY + 160], pose: "phone", handset: { col: "#5b6248", cord: true } }] }, "noon");
  return S.street(K, t, { mode: "NOON_OUT", cars: 10, figs: [f] });
}


// ---------------------------------------------------------------- SHOT 13 (33.95-37.73): the talker performs on the phone for the floor
// SPEC: framing 1 33.95-35.90 C (-0.90, 1.45, 0.50), T (0.50, 1.20, 3.60), f3 1900 -> 1950; framing 2 35.90-37.73 crane to C (-1.00, 1.75, 0.20), T (0.40, 0.90, 3.60), f3 1500, ease in-out.
function s13(t, lt) {
  const C1 = [-0.90, 1.45, 0.50], T1 = [0.50, 1.20, 3.60], C2 = [-1.00, 1.75, 0.20], T2 = [0.40, 0.90, 3.60];
  const e = ez(seg(t, 35.90, 37.73)), f1 = L(1900, 1950, seg(t, 33.95, 35.90)), K = t < 35.90 ? S.mkCam(C1, T1, f1) : S.mkCam(V(C1, C2, e), V(T1, T2, e), L(1950, 1500, e));
  const G = HR.figGeo("talker", 800), open = ez(seg(t, 34.49, 34.9)) * (1 - ez(seg(t, 35.60, 35.95))), bow = bump(t, 37.13, 37.25, 37.43);
  const arm = { fk: [L(10, 62, open), L(170, 110, open), open > 0.05 ? -1 : 1], pose: open > 0.4 ? "palm" : "open", creases: true };
  const talk = Math.sin(t * 9) > -0.2 ? "open" : "actor";
  const tk = figAt(K, t, "talker", [0.70, 0, 2.90], { q: 0.5, contra: t < 34.0 ? 1 : t < 34.6 ? -1 : t < 36.14 ? 1 : -1, tilt: 4 + 8 * bow, e: { brow: 0.3, lid: 0.2, mouth: talk, sm: 0.6, half: 0.8, pitch: -6 + 14 * bow, look: [-0.5, 0.2] }, arms: [arm, { fk: [12, 95, 1], pose: "phone", handset: { col: "#d8cfb4", cord: true } }] }, "noon");
  const figs = [tk, ...hostages(K, t, ["h3", "h5", "h1", "h4"], "noon", { h4: { arms: "mouth", hostage: true, e: { blink: 1 } } })];
  return S.hall(K, t, { mode: "NOON", clock: [14, 40, t % 60], figs: figs.filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 14 (37.73-40.93): the vault, box after box cracked open into a bag
// SPEC: C (0.20, 1.30, 3.90) -> (0.20, 1.27, 4.10), T (0.20, 1.10, 5.00), f3 1000 -> 1060; pops 38.49 (i5 j6), 39.36 (i4), 39.94 (i3 drawer); 2 px shake on each pop.
function s14(t, lt) {
  // FIX 2 (14): the camera trucks along the wall with the work (x eased between the pops) and sits 0.2 m higher (T y 1.10 -> 1.42), so the box being
  // cracked is always right of centre at y ~780 (out of the caption band); the crowbar's tip is in its seam and the bar runs down-right out of the
  // frame; only the Planner's right glove + forearm show, gripping the bar 0.2 of its length from the tip, the forearm entering from the right edge.
  // His left arm (the drawer pull) stays out of frame; SIL2's arm still holds the bag open from the left.
  const u = lt / 3.2, cx = L(L(0.04, -0.26, ez(seg(t, 38.80, 39.20))), -0.56, ez(seg(t, 39.50, 39.80)));   // the current box 0.26 m right of the lens (~x 780)
  const K = S.mkCam([cx, L(1.50, 1.47, u), L(3.90, 4.10, u)], [cx, 1.42, 5.00], L(1000, 1060, u));
  const pops = [{ w: "back", i: 5, j: 6, at: 38.49 }, { w: "back", i: 4, j: 6, at: 39.36 }, { w: "back", i: 3, j: 6, at: 39.94, s: "drawer" }];
  const sv = S.vault(K, t, { mode: "VAULT_WORK", lift: 0, gamt: 0.7, holes: [[[-0.4, 1.35, 4.99], 0.5]], tubes: 0.4, mess: true, messNear: true, dust: 1, note: false, pops });
  const boxes = [[0.30, 1.66, 38.29, 38.49], [0.0, 1.66, 39.16, 39.36], [-0.30, 1.66, 39.74, 39.94]], cur = boxes.findIndex((b) => t < b[3] + 0.5) < 0 ? 2 : boxes.findIndex((b) => t < b[3] + 0.5);
  const [bx, by, tIn, tPop] = boxes[Math.max(0, cur)], P = S.proj(K, [bx, by - 0.04, 4.99]), sc = K.f3 / S.toCam(K, [bx, by, 4.99])[2] * 0.001, lev = tri(t, tPop - 0.1, 0.1);
  const ang = 40 - 6 * lev, tip = [P[0], P[1]], dirv = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
  const bar = `<g transform="translate(${n1(tip[0])},${n1(tip[1])}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(4)})">${S.crowbar()}</g>`;
  const pour = t >= 38.85 && t < 39.20 || t >= 39.70 && t < 40.00 || t >= 40.30 && t < 40.70;
  const bagC = [300, 1650], kh = sc * HR.MPP * 1000, wR = [tip[0] + dirv[0] * 750 * sc * 0.20, tip[1] + dirv[1] * 750 * sc * 0.20];   // kh = the figure scale at the wall (sc is mm -> px)
  const armR = HR.edgeArm({ who: "planner", root: [wR[0] + 520, wR[1] + 260], wrist: wR, pose: "grip", held: "", k: kh, id: "planner.R" });   // the forearm leaves the right edge ~200 px from the glove
  const armS2 = HR.edgeArm({ who: "sil2", root: "left", wrist: [bagC[0] + 160, bagC[1] - 150], pose: "grip", k: 2.6, id: "sil2.bag" });
  let loot = ""; if (pour) { const st = t < 39.3 ? 38.85 : t < 40.2 ? 39.70 : 40.30; for (let i = 0; i < 4; i++) { const q = clamp((t - st - i * 0.07) / 0.25); if (q <= 0 || q >= 1) continue; const x = L(tip[0] - 120, bagC[0], q), y = L(tip[1] + 330, bagC[1] - 80, q * q); loot += `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(q * 220 + i * 40)}) scale(0.9)">${i === 1 ? S.goldWatch() : i === 3 ? S.jewelsD() : S.bundle()}</g>`; } }
  const bag = `<g transform="translate(${bagC[0]},${bagC[1] + 120}) scale(0.62)">${S.duffelSvg({ state: "full" })}</g>`;
  const shake = [38.49, 39.36, 39.94].reduce((a, p) => a + (t >= p && t < p + 0.12 ? 2 * Math.sin((t - p) * 90) : 0), 0);
  return g(sv + bag + HR.lit(armS2, "kitchen", t, 2.6, 6) + bar + HR.lit(armR, "kitchen", t, kh, 4) + loot, `translate(0,${n1(shake)})`);
}

// ---------------------------------------------------------------- SHOT 15 (40.93-42.33): the Teller holds her breath under the Wig's gun, the drill shakes the picture
// SPEC: C (-3.30, 0.32, 6.85) -> (-3.30, 0.31, 6.95), T (-3.60, 1.35, 9.97), f3 950 -> 1010; Teller prone (-3.40, 0, 7.45) head 450-500; the Wig = his hanging right arm and pistol from the top edge, muzzle 110 px above her hair.
function s15(t, lt) {
  const u = lt / 1.4, K = S.mkCam(V([-3.30, 0.32, 6.85], [-3.30, 0.31, 6.95], u), [-3.60, -0.90, 9.97], L(1250, 1320, u));   // FIX-D1 8: the camera tilted down so the Teller's head sits mid-frame
  const up = ez(seg(t, 41.10, 41.40)) * (1 - ez(seg(t, 41.45, 41.60)));
  const tl = proneAt(K, t, "teller", TELLER15[0], TELLER15[1], { arms: "flat", hostage: true, e: { mouth: "tight", look: [0.2, -0.9 + 1.5 * up], shock: 0.3, press: 0.3 } }, "noon", { dir: -1 });
  const swing = 30 * (ez(seg(t, 41.83, 42.0)) * (1 - ez(seg(t, 42.0, 42.20))));
  let wig = ""; if (tl) { const k = tl.k * 0.75, topY = tl.y - 0.55 * 750 * tl.k * 0, hairY = tl.y - 120 * tl.k; wig = `<clipPath id="${uid("wc")}"><rect x="0" y="0" width="420" height="${n1(hairY - 110 + 40)}"/></clipPath>`; const cid = `ha${UID - 1}`;
    wig = wig + `<g clip-path="url(#${cid})">` + HR.lit(at(HR.cast("wig", { q: 0, k, e: { blink: 0 }, arms: [{ fk: [2, 178, 1], pose: "gun", toy: 0, gloved: "latex" }, "down"] }), tl.x + 40 + 400 - swing, hairY - 110 + 300 * k * 0.0 + 395 * k * 0.55 + 20, k), "noon", t, k) + `</g>`; }
  const sv = S.hall(K, t, { mode: "NOON", pic: 1.2, dust: 1, noTellerChair: true, figs: [tl].filter(Boolean) });
  return sv + wig;
}

// ---------------------------------------------------------------- SHOT 16 (42.33-44.25): the guard stumbles out, P3 pulls him behind cover
// SPEC: C (2.50, 1.20, -7.50) -> (2.45, 1.20, -7.35), T (0.80, 1.30, -1.20), f3 1900 -> 2300; Guard (0.80, 0, -2.60) -> (1.70, 0, -4.30), steps land 42.50 / 42.95 / 43.40; grab 43.60-43.95; P3 crouched at (2.40, 0, -5.40).
function s16(t, lt) {
  const u = lt / 1.92, K = S.mkCam(V([2.50, 1.20, -7.50], [2.45, 1.20, -7.35], u), [0.80, 1.30, -1.20], L(1900, 2300, u)), G = HR.figGeo("guard", 770);
  const w = ez(seg(t, 42.33, 43.60)), pull = ez(seg(t, 43.60, 43.95)), gp = V(V([0.80, 0, -2.60], [1.70, 0, -4.30], w), [2.15, 0, -5.05], pull);
  const walk = t < 43.6 ? (((0.5 + (t - 42.5) / 0.9) % 1) + 1) % 1 || 0.001 : undefined;
  const gd = figAt(K, t, "guard", gp, { q: 0.4, walk, holster: "empty", step: t - 42.33, e: { lid: 0.6, brow: 0.7, mouth: "oval", mw: 0.25, mh: 0.16, down: 1, askew: 4, look: t < 43.6 ? [0, 0.3] : [-0.8, 0.2] }, arms: [{ to: [-150, G.shY + 90], elbow: [-170, G.shY + 200], pose: "open" }, { to: [150, G.shY + 90], elbow: [170, G.shY + 200], pose: "open" }] }, "noon");
  const reach = ez(seg(t, 43.45, 43.60)), p3 = figAt(K, t, "p3", [2.40, 0, -5.40], { side: -1, crouch: { knee: 100, lean: 18 }, e: { mouth: "open" }, near: { to: V([-60, -420], [-190, -560], reach), pose: "grip" } }, "noon");
  return S.street(K, t, { mode: "NOON_OUT", cars: 10, door: 0.1, figs: [gd, p3].filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 17 (44.25-45.68): the pregnant woman walks out, P2 wraps a blanket round her
// SPEC: C (-1.90, 1.45, -4.60) -> (-1.85, 1.45, -4.45), T (-0.40, 1.30, -1.40), f3 1900 -> 2200; client (-0.30, 0, -1.20) -> (-0.60, 0, -2.20), steps land 44.40, 45.30; P2 at (-1.10, 0, -2.50).
function s17(t, lt) {
  const u = lt / 1.43, K = S.mkCam(V([-1.90, 1.45, -4.60], [-1.85, 1.45, -4.45], u), [-0.40, 1.30, -1.40], L(1900, 2200, u)), GP = HR.figGeo("pregnant", 745);
  const w = ez(seg(t, 44.25, 45.5)), pp = V([-0.30, 0, -1.20], [-0.60, 0, -2.20], w), walk = t < 45.45 ? (((0.5 + (t - 44.40) / 1.8) % 1) + 1) % 1 || 0.001 : undefined;
  const wrap = ez(seg(t, 45.00, 45.45)), cl = figAt(K, t, "pregnant", pp, { q: 0.5, walk, held: wrap > 0.01 ? HR.blanket({ wrap, on: GP }) : "", e: { brow: 0.3, look: [0, 0.6] } }, "noon");
  const open = ez(seg(t, 44.70, 45.0)), H2 = 700, hands = [[-0.1 * H2, -0.6 * H2], [0.1 * H2, -0.6 * H2]];
  const p2 = figAt(K, t, "p2", [-1.10, 0, -2.50], { q: -0.5, e: { brow: 0.3, mouth: "line" }, arms: t < 44.7 ? ["down", "down"] : [{ to: hands[0], pose: "grip" }, { to: hands[1], pose: "grip" }], held: t >= 44.70 && t < 45.0 ? HR.blanket({ open, hands, H: H2 }) : "" }, "noon");
  return S.street(K, t, { mode: "NOON_OUT", cars: 10, figs: [cl, p2].filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 18 (45.68-49.40): every door is covered; how will they get out?
// SPEC: framing 1 C (-6.80, 1.80, -12.50) -> (-6.60, ...), T (0, 2.0, 0), f3 900; framing 2 47.40-49.40: T -> (-6.50, 1.55, -11.90), f3 900 -> 1100 (0.6 s) then 1150; negotiator (-6.50, 0, -11.90).
function s18(t, lt) {
  const C = V([-6.80, 1.80, -12.50], [-6.60, 1.80, -12.50], seg(t, 45.68, 47.40)), e = ez(seg(t, 47.40, 48.0)), K = S.mkCam(C, V([0, 2.0, 0], [-6.50, 1.55, -11.90], e), L(900, 1100, e) + 50 * seg(t, 48.0, 49.4)), G = HR.figGeo("negotiator", 772);
  const handset = V([78, G.hc + 10], [100, G.shY + 270], ez(seg(t, 45.70, 46.20))), rub = ez(seg(t, 48.20, 48.40)) * (1 - ez(seg(t, 48.8, 48.95))), front = t >= 47.8;
  const lookA = t < 46.1 ? 0 : t < 46.9 ? L(-0.8, 0.8, (t - 46.1) / 0.8) : 0.3;
  const neg = figAt(K, t, "negotiator", [-6.50, 0, -11.90], front ? { q: -0.5, e: { brow: 0.4, mouth: "o", look: [0.5, 0.1] }, arms: ["down", { to: V([100, G.shY + 270], [70, G.hc - 40], rub), elbow: [140, G.shY + 190], pose: "palm" }] } : { back: true, arms: ["down", { to: handset, elbow: [140, G.shY + 190], pose: "phone", handset: { col: "#5b6248", cord: true } }], e: { look: [lookA, 0] } }, "noon");
  const P = [["p1", [0, 0, -1.0]], ["p2", [0.8, 0, -1.1]], ["p3", [7.4, 0, -1.0]], ["p4", [-5.2, 0, -1.0]]];
  const offs = P.map(([w, p], i) => figAt(K, t, w, p, { q: 0.2, contra: Math.floor(t / 0.8 + i) % 2 ? 1 : -1, e: { mouth: "line" } }, "noon"));
  return S.street(K, t, { mode: "NOON_OUT", cars: 10, figs: [neg, ...offs].filter(Boolean) });
}


// ---------------------------------------------------------------- SHOT 19A (49.40-50.97): four thirty, the talker on the phone, bored
// SPEC: as 12A: C (3.20, 1.35, 3.90) -> (3.15, 1.35, 3.80), T (4.20, 1.15, 2.60), f3 1750 -> 1820; sitDesk, phone at the ear, he studies his free glove (50.50 slow exhale); clock 4:30.
function s19a(t, lt) {
  const ex = bump(t, 50.5, 50.62, 50.85);
  return s12a(t, lt, { C0: [3.20, 1.35, 3.90], C1: [3.15, 1.35, 3.80], f0: 1750, f1: 1820, dur: 1.57, lift: 1, ankle: 1, glove: ez(seg(t, 49.60, 50.40)), clock: [16, 30, t % 60], noRing: true,
    e: { half: 0.8, lid: 0.6, brow: -0.1, mouth: ex > 0.1 ? "o" : "line", sm: 0, look: [-0.4, 0.8], pitch: 5 } });
}

// ---------------------------------------------------------------- SHOT 19B (50.97-52.05): food at the door, a glove pulls the bags in
// SPEC: C (1.60, 0.70, -2.20) -> (1.50, 0.68, -2.05), T (0, 0.60, 0), f3 900 -> 960; P1 legs + arms only at (0.40, 0, -0.90); bags at (0.10, 0, -0.30); door 0 -> 0.15.
function s19b(t, lt) {
  // FIX 2 (19B): the camera at chest height on the street, left of the door along the facade (it sees INTO the gap between the fixed leaf and the
  // swung leaf; the officer backs away from it, so the whole officer (cap to shoes) stays in frame while he backs off; eyes y >= 780. The bags at their real size (0.40 m: foodBagsD is 134 units
  // tall -> 0.003 m per unit; the old x4.2 drew them 1.2 m tall and they ate his body). The glove's arm is clipped at the fixed leaf's edge, so it comes
  // out of the gap (its sleeve stays inside the bank).
  const u = lt / 1.08, K = S.mkCam(V([-1.80, 1.35, -0.60], [-1.76, 1.35, -0.58], u), [0.60, 1.10, -0.85], L(860, 900, ez(u)));
  const back = ez(seg(t, 51.30, 51.60)), pz = L(-0.90, -1.75, back), figs = [];
  const sp = stand(K, [0.40, 0, pz]);
  if (sp) figs.push({ at: [0.40, 0, pz], svg: at(HR.lit(HR.cast("p1", { q: 0.3, k: sp.k, walk: t > 51.25 && t < 51.65 ? (((0.5 + (t - 51.30) / 0.6) % 1) + 1) % 1 || 0.001 : undefined, e: { blink: 0 }, arms: [t < 51.25 ? { to: [-60, -330], pose: "open" } : { to: [-150, -400], elbow: [-140, -520], pose: "open" }, { to: [150, -400], elbow: [140, -520], pose: "open" }] }), "noon", t, sp.k), sp.x, sp.y, sp.k) });   // hands open, out to his sides (elbow hints: they crossed over his belt)
  const pull = ez(seg(t, 51.85, 52.0)), bp = [0.10, 0, L(-0.30, 0.02, pull)], bs = stand(K, bp);
  const e0 = S.proj(K, [0.0, 0.0, 0.0]), e1 = S.proj(K, [0.0, 2.4, 0.0]), cid = uid("gap");   // the fixed leaf's free edge on screen: the clip keeps what is right of it
  const gapClip = e0 && e1 ? `<clipPath id="${cid}"><path d="M${n1(L(e0[0], e1[0], -2))},${n1(L(e0[1], e1[1], -2))}L${n1(L(e0[0], e1[0], 3))},${n1(L(e0[1], e1[1], 3))}L3000,-2000L3000,4000Z"/></clipPath>` : "";
  const clipG = (svg) => (gapClip ? `<g clip-path="url(#${cid})">${svg}</g>` : svg);
  if (bs && t < 52.0) figs.push({ at: bp, svg: clipG(at(S.foodBagsD(), bs.x, bs.y, bs.k / HR.MPP * 0.003)) });
  const door = ez(seg(t, 51.40, 51.60)) * 0.15 * (t < 52.0 ? 1 : 0), root = S.proj(K, [-0.25, 0.30, 0.30]), gap = S.proj(K, [0.03, 0.30, -0.06]), tgt = S.proj(K, [0.10, 0.40, -0.30]);
  const reach = ez(seg(t, 51.60, 51.85)), wr = V(V(gap, tgt, reach), gap, pull), kg = K.f3 * HR.MPP / S.toCam(K, [0.05, 0.35, -0.2])[2];
  const glove = t >= 51.60 && t < 52.0 ? HR.edgeArm({ who: "talker", root, elbow: V(root, gap, 0.75), wrist: wr, pose: t < 51.7 ? "open" : "grip", k: kg, id: "talker.food" }) : "";
  // the lib's blinds fail for a few clip times at this near camera (a vane corner behind the lens): retry with the sway clock nudged (<= 0.2 s), never a different frame
  let sv = null; for (const d of [0, 0.05, 0.1, 0.15, 0.2, -0.05, -0.1]) { try { S.resetIds(); sv = S.street(K, t + d, { mode: "NOON_OUT", cars: 10, door, figs: figs.filter(Boolean) }); break; } catch (e) { sv = null; } }
  return `<defs>${gapClip}</defs>` + (sv ?? `<rect width="1080" height="1920" fill="#8a8478"/>`) + (glove ? clipG(HR.lit(glove, "noon", t, kg)) : "");
}

// ---------------------------------------------------------------- SHOT 20 (52.05-53.65): the cupboard opens, a full bag drops into the black hole
// SPEC: C (1.20, 1.20, 2.40) -> (1.25, 1.18, 2.25), T (2.60, 0.85, 0.85), f3 1000 -> 1060; Planner 3/4 back at (1.95, 0, 1.35); cupboard 0 -> 1 52.10-52.70; the bag lets go 53.20.
function s20(t, lt) {
  const u = lt / 1.6, K = S.mkCam(V([1.20, 1.20, 2.40], [1.25, 1.18, 2.25], u), [2.60, 0.85, 0.85], L(1000, 1060, u)), G = HR.figGeo("planner", 765);
  const pl = figAt(K, t, "planner", [1.95, 0, 1.35], { back: true, tilt: t > 53.30 ? 8 : 0, e: { brim: 0.85, mouth: "line" }, arms: [{ to: [-120, G.shY + 130], elbow: [-190, G.shY + 190], pose: "open" }, { to: [140, G.shY + 20], elbow: [190, G.shY + 190], pose: "grip" }] }, "noon");
  const sw = ez(seg(t, 52.70, 53.0)), fall = clamp((t - 53.20) / 0.1), sh = [1.90, 1.40, 1.35], over = [2.72, 1.10, 0.85];
  const bp = V(sh, over, sw), bpf = [bp[0], bp[1] - 1.6 * fall * fall, bp[2]], c = S.toCam(K, bpf), q = S.proj(K, bpf);
  const figs = [pl]; if (q && t >= 52.70 && fall < 1 && c[2] > 0.3) figs.push({ at: [2.72, 0, 0.85], clip: "hole", svg: at(S.duffelSvg({ state: "full" }), q[0], q[1] + 140 * K.f3 / c[2] * 0.001, K.f3 / c[2] * 0.001), bias: -0.5 });
  return S.vault(K, t, { mode: "NOON", cupboard: ez(seg(t, 52.10, 52.70)), note: false, figs: figs.filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 21 (53.65-56.09): the Wig's shoes walk away, the vault-room door shuts
// SPEC: C (2.20, 0.20, 5.00) -> (2.25, 0.20, 5.15), T (4.20, 0.90, 10.0), f3 1900 -> 1980; H2 head (2.30, 5.75), H6 head (3.90, 6.90); shoes (3.00, 0, 6.30) -> (4.20, 0, 9.60), steps land 53.90 / 54.40 / 54.90 / 55.40; door shuts 55.49-56.00.
function s21(t, lt) {
  // FIX 2 (21): H6's eye on the floor (0.45 m, over her shoulder, so H6 and H2 are behind / under the lens), the horizon ON the frame top: nothing
  // above 0.45 m is ever in frame, so his legs and shoes are drawn solid (no fade) and the frame edge cuts them. The shoes pass the lens bottom-left
  // (54.5) and walk away up the frame to the door (~2900 -> ~1000 px per m). When he is through (55.50) the camera tilts up and widens onto the vault-room
  // door shutting (55.49-56.00, latch 56.00). (A camera behind his start saw H6 lying across his path and hid the shoes.)
  const tu = ez(seg(t, 55.50, 55.90)), K = S.mkCam(V([3.55, 0.45, 7.10], [3.55, 0.45, 7.16], seg(t, 53.65, 55.50)), V([4.20, -0.61, 9.90], [4.10, 1.00, 9.95], tu), L(2600, 1150, tu));
  const w = seg(t, 53.70, 55.50), p = [L(3.00, 4.20, w), 0, L(6.30, 9.60, w)], walk = t >= 53.70 && t < 55.50 ? (((0.5 + (t - 53.90) / 1.0) % 1) + 1) % 1 || 0.001 : undefined, figs = [];
  const h2 = proneAt(K, t, "h2", PLAN.h2[0], PLAN.h2[1], { arms: "flat", hostage: true, e: { blink: 1 } }, "noon", { dir: 1 });
  const h6 = proneAt(K, t, "h6", PLAN.h6[0], PLAN.h6[1], { arms: "mouth", hostage: true, e: { brow: 0.6, look: [0.3 - 1.0 * seg(t, 54.0, 55.4), 0.5], blink: 0 } }, "noon", { dir: -1 });
  figs.push(...[h2, h6].filter((f) => f && S.toCam(K, f.at)[2] > 0.8));   // a hostage under the lens is not drawn (her card would fill the frame)
  const sp = stand(K, p); if (sp && t < 55.5) figs.push({ at: p, svg: at(HR.lit(HR.cast("wig", { back: true, k: sp.k, walk, noArms: true, e: { blink: 0 } }), "noon", t, sp.k), sp.x, sp.y, sp.k) });
  return S.hall(K, t, { mode: "NOON", clock: [16, 48, 0], backDoor: ez(seg(t, 55.49, 56.0)), figs: figs.filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 22 (56.09-58.29): the calm before the storm, the Teller lifts her head
// SPEC: C (-4.60, 1.90, 9.20) -> (-4.55, 1.88, 9.05), T (-1.60, 0.85, 4.20), f3 1150 -> 1350; LATE; clock 4:52 -> 4:53 at 57.09; blazer down 57.80.
function s22(t, lt) {
  const u = lt / 2.2, K = S.mkCam(V([-4.60, 1.90, 9.20], [-4.55, 1.88, 9.05], u), [-1.60, 0.85, 4.20], L(1150, 1350, u));
  const look = t < 57.0 ? [0.2, 0.3] : t < 57.6 ? [0.8, 0.1] : [-0.3, 0.8];
  const tl = proneAt(K, t, "teller", TELLER15[0], TELLER15[1], { arms: "flat", hostage: true, e: { brow: 0.3, mouth: "line", look, press: 0.6 - 0.4 * ez(seg(t, 56.9, 57.7)) } }, "evening", { dir: -1 });
  const figs = [tl, ...hostages(K, t, ["h1", "h3", "h4", "h5"], "evening", {})];
  return S.hall(K, t, { mode: "LATE", clock: [16, t >= 57.09 ? 53 : 52, 0], blazerDown: t >= 57.80, figs: figs.filter(Boolean) });
}

// ---------------------------------------------------------------- SHOT 23A (58.29-59.84): outside in the orange evening the snipers still aim
// SPEC: C (-5.50, 10.30, -14.60) -> (-5.45, 10.28, -14.50), T (0, 2.0, 0), f3 900 -> 960; two snipers `aim` at (-4.0, 9.6, -14.4) and (0, 9.6, -14.4), heads ~140 px.
function s23a(t, lt) {
  // FIX-D1 7: the camera set back and high behind the two snipers (the roof camera stood 0.8 m behind them): the parapet is only a thin band beyond them, the bank + street below it
  // FIX 2: lens 980 -> 1400 (k x1.4: body, rifle and cap >= 160 px each) and the two snipers 1.6 m nearer each other (-4.0 / 0 -> -3.2 / -0.8) so both stay in frame
  const u = lt / 1.55, K = S.mkCam(V([-2.00, 12.40, -18.70], [-1.95, 12.38, -18.60], u), [-2.0, 4.8, -4.0], L(1400, 1460, u)), figs = [];
  [-3.2, -0.8].forEach((x, i) => { const p = [x, 9.6, -14.4], sp = stand(K, p); if (!sp) return; const k = sp.k;
    figs.push({ at: p, svg: HR.lit(at(HR.aim("sf", { drop: 1, rifle: 1, breath: 0.5 + 0.5 * Math.sin(t * 2.4 + i), shift: i === 0 ? bump(t, 58.60, 58.9, 59.20) : 0, k, id: "sniper" + i }), sp.x, sp.y, k), "evening", t, 1) }); });   // FIX 2: lit k 1 (frame px), rim 3 px
  return S.street(K, t, { mode: "EVENING", cars: 10, figs, parapet: true });
}

// ---------------------------------------------------------------- SHOT 23B (59.84-60.57): inside, the empty office, the phone rings unanswered
// SPEC: C (3.00, 1.10, 3.60) -> (3.05, 1.08, 3.45), T (4.00, 0.85, 2.40), f3 1200 -> 1260; EVENING, ring burst 59.90-60.40.
function s23b(t, lt) {
  const u = lt / 0.73, K = S.mkCam(V([3.00, 1.10, 3.60], [3.05, 1.08, 3.45], u), [4.00, 0.85, 2.40], L(1200, 1260, u));
  return S.hall(K, t, { mode: "EVENING", ring: t >= 59.90 && t < 60.40 ? 1 : 0, lampOn: true });
}

// ---------------------------------------------------------------- dispatch (kept at the end of the file)
const SHOTS = { /*DISPATCH*/ "1": s1, "2": s2, "3": s3, "4": s4, "5": s5, "5b": s5b, "6": s6, "7": s7, "8": s8, "9": s9, "10": s10, "11": s11, "12A": (t, lt) => s12a(t, lt), "12B": s12b, "13": s13, "14": s14, "15": s15, "16": s16, "17": s17, "18": s18, "19A": s19a, "19B": s19b, "20": s20, "21": s21, "22": s22, "23A": s23a, "23B": s23b };
export function drawShot(id, t, lt) { UID = 0; return SHOTS[id] ? SHOTS[id](t, lt) : `<rect width="1080" height="1920" fill="#6a6a70"/>`; }
