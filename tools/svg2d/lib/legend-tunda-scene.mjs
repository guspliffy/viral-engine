// La Tunda: THE COMMON STAGE (creative director, 22 Dec 2026): what every shot shares, once. The three shot composers import this and read ONLY this header (+ the headers of the libs their shots use).
// ============================== USAGE ==============================
//   import * as SC from "./legend-tunda-scene.mjs";      The board has called TL.resetIds() + TL.mood(..) and adds defs, grade, vignette, grain, captions. A shot's draw(shot, t, x) returns SC.stage(...).
//
//   SC.stage(view, t, { cam, set, under, people, hands, over, shake, crabs }) -> svg of the whole picture, every layer in its right order
//      view    a TW.VIEWS name.   cam  SC.cam(view, {...}) (= TW.cam), default at rest
//      set     options of the set painter: mangrove(..) / landing(..) / kitchen(..) (sunStop, shade, sandals, fill, bird, shawl, t0, cups, steam, whisk, figure, hide, wind ...)
//      people  [P, ...] BACK TO FRONT: each a put() / pair() / feedGroup() result, or an svg string. Contact shadows come by themselves under everybody who stands on the ground
//      under   svg between ground and people (prints, foam, puddles)      hands  svg over all people (TABLE: over table + cups, together with everybody's hands)      over  svg after the set's front leaves (the shrimp on the leaf in LETGO)
//      shake   [dx, dy] px: SC.shakeAt(..)      crabs  true (default: the red crabs of the forest at the set's own spots, alive) | false | { i: { wave, walk, dx, hide } } per crab
//      each of under / hands / over / people may be a function (S) => svg | list, S = { cam, set: the painter's result (at, spots), M: TL.M }.      SC.setOf(view, t, { cam, set }) = the painter's result alone (needed BEFORE the people, e.g. cups: at.saucer): give it back as `built`
//      TABLE   order is done for you: bodies, table, cups, everybody's hands.
//
//   SC.put(who, view, cam, o) -> P = { svg (all), under, hands, shadow, body, head, at }      ONE person, head and body joined
//      who     "nilo" | "luz" | "abuela" | "godfather" | "mama" (the REAL one: no shawl) | "tunda" (Mama's copy: shawl, whisk leg; stands at the view's "mama" place)
//      o = { pose (default by who and view), t (seconds: REQUIRED), st: { any body option: lean, sway, near, far, arm, n, drop, fold, lay, turn ... }, head: { any head option: expr, talk, mouth, chew, roll, yaw ... },
//            at: { x, y, k, head } overrides of the view's place in the view's own px (before cam), dx, dy (px, moves the person: a step, a flinch),
//            lookAt: [x, y] a SCREEN point | (t) => [x, y] | "us" (into the camera) | undefined (looks where the head points)
//                 a function = head-follows-eyes built in: the eyes take fn(t), the head turns after them with fn(t - 4 f).   follow 0..1 (default .5) = how much of the look the head does
//            turn, nod, tilt (deg, ADDED to the pose's yaw / pitch / roll; + = screen right / down / clockwise)      blink: a number overrides the built-in blink (children uneven, La Tunda one slow blink every 7 s)
//            by "feet" | "head" (default: views with a floor point: feet; close views: the HEAD lands on the view's px, whatever the pose)      fitHead true = the head's x lands on the view's px, feet stay down
//            sun 0..1 (1: light spots on clothes + the warm rim; 0 = off), sunStop 0..1 (as the set's: the spots on people stand still too), tint 0..1 (.5, the mood's light on the colours), shadow true, seed, mid: svg between body and hands }
//      P.at    everything of the body's at + head: { chin, mouth, eyeL, eyeR, curls, nape, crown, ear }      (hands: P.at.handL / handR / grips)
//
//   SC.pair(kind, view, cam, o) -> P (+ P.luz, P.nilo: { body, head }, P.contact)      both children holding each other, heads on
//      kind    "holdHands" (open, away, at) | "holdFace" (close) | "pullArm" (pull) | "backPair" (pull) | "hugIn" (around, u) | "runPair" (phase, x, y, k, gap: view px)
//      o = { t, luz: {..put options}, nilo: {..put options}, sun, + the numbers of that contact }
//
//   SC.feedGroup(cam, o) -> P (+ P.nilo, P.mama, P.points { chin, mouth, curls, shrimp })      THE I1 GROUP: Mama kneels, Nilo before her, chin hand + shrimp hand + hair hand on the head's REAL points (shots 2, 8, 11.5, 36: views UP, CLOSE, HANDS)
//      o = { t, near 0..1 (the shrimp's head: 0 = 170 px from his lips, .5 = 90 px (default), 1 = at the lips; linear: ease it yourself), bite 0..1, hair 0..1 (the third arm: 0 under the shawl, 1 lies in the curls), stroke 0..1, chin 0..1 (1), shrimp true, sway, turn, stir (whisk leg),
//            nilo: {..put options} (default expr wonder, eyes up to the hair hand), tunda: {..put options} (default expr loving, eyes on him) , floor "mud" | "boards" }
//      SC.glideCam(u, o) -> the cam of shot 2's rise: u 0 (linear, 21 f) = down at the hem and leg, u 1 = CLOSE.  Pass the same cam to stage + feedGroup and sway: SC.glideSway(u).
//   SC.leg(cam, { t, turn, stir, floor }) -> P      view DOWN / FLOOR: hem, whisk leg, bare foot, his sandals (tunda-leg.mjs downView) moved by cam; P.at = its points on screen
//   SC.thing(cam, o) -> P (+ P.body, P.shake)       views ROOTS, BANK: her true shape with the head on (tunda-roots.mjs roots(st): rise, gait, sink, step, sway); o = { t, view, st, head, lookAt, turn, nod, tilt }.   ROOTS is drawn from below (st.low 1 by itself): front legs come down and forward past the children
//
// MOTION   SC.track(t, v0, [t1, v1, frames, overshoot 0], ...) -> number or [x, y]: v0 until t1, then v1 within `frames` (eased; overshoot .08 = passes by 8 % once and settles), and so on.      SC.sm(t, t0, frames) -> 0..1 eased      SC.lin(t, t0, frames) -> 0..1 linear (for u's that ease inside: rise, sink, open, glide)
//          SC.pulse(t, t0, up f, hold f, down f) -> 0..1..0      SC.shakeAt(t, [[time, px], ...]) -> [dx, dy], 8 f, dies away      SC.drift(u, a, b) = lerp eased in-out over the shot (push 1 -> 1.04)
//          SC.cam(view, { push, at, dx, dy })  = TW.cam
// MARKS    SC.shadow(x, y, w px, op) contact shadow with a short tail to the lower right (sun upper left)      SC.sunlit(svg, { x0, y0, x1, y1, faces: [[x, y, r]], t, k, sunStop, op }) -> svg + light spots + rim, clipped to what is drawn, never on a face
// EXAMPLES legend-tunda-scene-proof.mjs FRAMES: shots 1, 2, 5, 13, 20, 23, 28, 34 written with this file: copy from there.
// KNOWN    A hand of hers that lies on somebody who stands BEFORE her (LETGO, his shoulder): people: [{ ...her, svg: her.under }, kids, her.hands], arm 0 with grip + elbow (example 20).  TABLE: list her LAST; kids' hands then lie under her arms; the shrimp's place is left of cup 0 (example 34).
//          ROOTS: a stamping star is at P.at.stars[4] (left, near) and [5] (right, near): MG.splash there. With set: { hide: ["thicket"] } for the WHOLE shot the frame is 667 KB (717 without) and she reads clearer.  HUG: feet are drawn dry: cover them with water below built.at.waterlineY.
//          A person's shadow and spots follow cam. Never wrap a P in cam.g again.  Nilo in CLOSE / HANDS stands with tall 4.0 (built in).  Her kneel head is a fixed drawing: turn / nod / tilt it, do not move it.
import * as TL from "./legend-tunda-look.mjs";
import * as TW from "./legend-tunda-world.mjs";
import { mangrove } from "./legend-tunda-mangrove.mjs";
import { landing } from "./legend-tunda-landing.mjs";
import { kitchen } from "./legend-tunda-kitchen.mjs";
import * as HD from "./folklore/cast/tunda-heads.mjs";
import * as KD from "./folklore/cast/tunda-kids.mjs";
import { abuelaBody, godfatherBody, crab } from "./folklore/cast/tunda-family.mjs";
import { mamaBody } from "./folklore/cast/tunda.mjs";
import { roots } from "./folklore/cast/tunda-roots.mjs";
import { downView } from "./folklore/cast/tunda-leg.mjs";
const { C, E, M, lerp, clamp, hash, mix, uid } = TL, F = 1 / 30, r1 = (v) => Math.round(v * 10) / 10, D = Math.PI / 180;
export const cam = TW.cam;

// ---------------------------------------------------------------- motion
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const lin = (t, t0, f) => clamp((t - t0) / (f * F)), sm = (t, t0, f) => ez(lin(t, t0, f)), drift = (u, a, b) => lerp(a, b, ez(u));
export const pulse = (t, t0, up, hold, down) => (t < t0 + (up + hold) * F ? sm(t, t0, up) : 1 - sm(t, t0 + (up + hold) * F, down));
export function track(t, v0, ...keys) {
  let v = v0; const mx = (a, b, u) => (Array.isArray(a) ? a.map((q, i) => lerp(q, b[i], u)) : lerp(a, b, u));
  for (const [t1, v1, f, over = 0] of keys) { if (t <= t1) break; const u = (t - t1) / (f * F); v = mx(v, v1, u < 1 ? ez(u) * (1 + (over ? over * ez(u) : 0)) : 1 + over * Math.max(0, Math.cos((u - 1) * Math.PI) * Math.exp(-(u - 1) * 3.2))); }
  return v;
}
export const shakeAt = (t, hits) => hits.reduce(([a, b], [h, px]) => { const f = (t - h) * 30; if (f < 0 || f > 9) return [a, b]; const e = px * Math.exp(-f * 0.42); return [a + e * 0.45 * Math.sin(f * 2.3 + h), b + e * Math.cos(f * 2.1)]; }, [0, 0]);

// ---------------------------------------------------------------- light on people
const blob = (x, y, rx, ry, a, sd, n = 8) => { const P = Array.from({ length: n }, (_, i) => { const an = i / n * 6.283, q = 0.78 + 0.42 * hash(sd * 3.7 + i * 1.9), u = Math.cos(an) * rx * q, v = Math.sin(an) * ry * q; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; }); return KD.path(P); };
export function shadow(x, y, w, op = 0.34) { const c = mix(M.mudW, E.shadow, 0.35), b = (z, dx, s) => KD.path(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, co = Math.cos(a); return [x + dx + co * w * 0.5 * z * (co > 0 ? 1.25 : 1), y + Math.sin(a) * w * 0.11 * z * (1 + 0.12 * (hash(i + s) - 0.5)) + (co > 0 ? co * w * 0.05 : 0)]; })); return `<path d="${b(1.25, w * 0.08, 1)}" fill="${c}" opacity="${r1(op * 6) / 10}"/><path d="${b(0.8, 0, 5)}" fill="${c}" opacity="${op}"/>`; }
export function sunlit(svg, { x0, y0, x1, y1, faces = [], t = 0, k = 200, sunStop = 0, op = 1, seed = 1 } = {}) {
  if (!svg || op < 0.02) return svg; x0 = Math.max(-40, x0); x1 = Math.min(1120, x1); y0 = Math.max(-40, y0); y1 = Math.min(1960, y1); if (x1 - x0 < 8 || y1 - y0 < 8) return svg;
  const id = uid("pp"), mk = uid("pm"), fl = uid("pr"), ink = 0.0145 * k + 1.9, rw = clamp(0.014 * k, 1.5, 4.5), amp = 1 - 0.999 * sunStop, sx = 0.62 * k, sy = 0.66 * k; let d = "", i = 0;
  for (let y = y0 + sy * 0.4; y < y1; y += sy) for (let x = x0 + sx * 0.3; x < x1; x += sx) { i++; const h = hash(i * 5.3 + seed * 17); if (h > 0.3) continue; const X = x + (hash(i * 2.1 + seed) - 0.5) * sx * 0.9 + amp * 0.05 * k * Math.sin(t * 0.7 + i), Y = y + (hash(i * 3.3 + seed) - 0.5) * sy * 0.9 + amp * 0.03 * k * Math.sin(t * 0.55 + i * 2), z = k * (0.09 + 0.13 * hash(i * 7.7)); if (faces.some(([a, b, r]) => Math.hypot(X - a, Y - b) < r + z)) continue; d += blob(X, Y, z * 1.25, z * 0.7, -0.5 + 0.5 * (hash(i) - 0.5), i); }
  const box = `x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}"`;
  return `<g id="${id}">${svg}</g><mask id="${mk}" maskUnits="userSpaceOnUse" ${box} style="mask-type:alpha"><use href="#${id}"/></mask>${d ? `<g mask="url(#${mk})" style="mix-blend-mode:soft-light"><path d="${d}" fill="#fff0a8" opacity="${r1(6 * op) / 10}"/></g>` : ""}`
    + `<filter id="${fl}" filterUnits="userSpaceOnUse" ${box} color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${r1(ink * 0.95)}" dy="${r1(ink * 0.95)}" result="a"/><feOffset in="SourceAlpha" dx="${r1(ink * 0.95 + rw)}" dy="${r1(ink * 0.95 + rw * 0.8)}" result="b"/><feComposite in="a" in2="b" operator="out" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="e"/><feFlood flood-color="${E.sun}"/><feComposite in2="e" operator="in"/></filter><use href="#${id}" filter="url(#${fl})" opacity="${r1(3.6 * op) / 10}"/>`;
}

// ---------------------------------------------------------------- people
const PEOPLE = {
  nilo: { body: KD.niloBody, head: HD.niloHead, seed: 3, col: { nilo: C.nilo, shirt: C.shirt, patch: C.patch, shorts: C.shorts }, hc: "nilo", hair: 0.72 },
  luz: { body: KD.luzBody, head: HD.luzHead, seed: 5, col: { luz: C.luz, dress: C.dress, dressDot: C.dressDot }, hc: "luz", hair: 0.85 },
  abuela: { body: abuelaBody, head: HD.abuelaHead, seed: 7, col: { abuela: C.abuela, abuelaDress: C.abuelaDress }, hc: "abuela", hair: 0.72 },
  godfather: { body: godfatherBody, head: HD.godfatherHead, seed: 9, col: { godfather: C.godfather, check: C.check, checkB: C.checkB, trousers: C.trousers }, hc: "godfather", hair: 0.85 },
  mama: { body: mamaBody, head: HD.mamaHead, seed: 11, col: { skin: C.mama, blouse: C.blouse, shawl: C.shawl, shawlPat: C.shawlPat, skirt: C.skirt }, hc: "mama", hair: 0.95 },
};
PEOPLE.tunda = { ...PEOPLE.mama, seed: 13 };
const POSE = { nilo: { CLOSE: "stand", UP: "stand", HANDS: "stand", COMB: "sitBetween", LETGO: "standSide", PULL: "lean", BACK: "standSide", WREATH: "back", ROOTS: "run", UNDER: "run", BANK: "stand", HUG: "standSide", TABLE: "table" }, luz: { COMB: "stand", LETGO: "stand", PULL: "pull", BACK: "walkBack", WREATH: "back", ROOTS: "run", UNDER: "run", HOME: "stand", BANK: "stand", HUG: "stand", TABLE: "table", WINDOW: "overShoulder" }, abuela: { HOME: "drum", BANK: "drum", TABLE: "table" }, godfather: {},
  mama: { CLOSE: "kneel", UP: "kneel", HANDS: "kneel", COMB: "sitRoot", WREATH: "wreath", TABLE: "table", HUG: "wade", COUNT: "point", HOME: "point", LETGO: "stand", PULL: "stand", PRINTS: "stand" } };
POSE.tunda = POSE.mama; const DEF = { nilo: "bust", luz: "bust", abuela: "drum", godfather: "stand", mama: "bust", tunda: "bust" };
const quiet = (fn) => { const g = globalThis, n = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"], a = n.map((q) => g[q]); n.forEach((q) => { g[q] = null; }); try { return fn(); } finally { n.forEach((q, i) => { g[q] = a[i]; }); } };
const cols = (who, amt = 0.5) => Object.fromEntries(Object.entries(PEOPLE[who].col).map(([a, c]) => [a, TL.person(c, amt)]));
const headCols = (who, amt = 0.5) => Object.fromEntries(Object.entries(HD.HEAD_COL[PEOPLE[who].hc]).map(([a, c]) => [a, TL.person(c, amt)]));
// the body's numbers from the view's place through cam
function stFor(who, view, cm, o, pose) {
  const V = TW.VIEWS[view].who, w = { ...(V[who] ?? V[who === "tunda" ? "mama" : who] ?? { x: 540, y: 1700, k: 180, head: [540, 900] }), ...(o.at ?? {}) }, by = o.by ?? (w.y ? "feet" : "head"), dx = o.dx ?? 0, dy = o.dy ?? 0, k = cm.k(w.k), mam = who === "mama" || who === "tunda", h = cm.pt([w.head[0] + dx, w.head[1] + dy]), s = o.st ?? {};
  const st = { k, t: o.t ?? 0, seed: o.seed ?? PEOPLE[who].seed, colours: cols(who, o.tint), ...(who === "nilo" && /^(UP|CLOSE|HANDS)$/.test(view) ? { tall: 4 } : {}), ...(mam ? { shawl: who === "tunda" } : {}) };
  if (by === "feet") { [st.x, st.y] = cm.pt([w.x + dx, w.y + dy]); if (mam && pose !== "kneel") st.head = h; } else if (mam && !/bust|table/.test(pose)) { st.head = h; st.x = h[0]; st.y = h[1] + 6.13 * k; } else { st.x = h[0]; st.y = h[1] + (mam ? 0.78 : 0.58) * k; }
  if (who === "luz" && pose === "table") { st.near = { grip: cm.pt([955, 1262]), pose: "rest" }; st.far = { grip: cm.pt([1090, 1290]), pose: "rest" }; }      // clear of the fourth cup
  Object.assign(st, s); if (mam && s.x !== undefined && !s.head) delete st.head;
  if (!mam && (by === "head" || o.fitHead)) { const q = quiet(() => PEOPLE[who].body(pose, st)).at.headAt; if (by === "head") { st.x += h[0] - q.x; st.y += h[1] - q.y; } else st.x += h[0] - q.x; }
  return st;
}
export function headFor(who, hAt, o = {}) {                                         // the head that belongs on body.at.headAt
  const t = o.t ?? 0, h = { ...hAt, yaw: (o.head?.yaw ?? hAt.yaw ?? 0), pitch: o.head?.pitch ?? hAt.pitch ?? 0, roll: o.head?.roll ?? hAt.roll ?? 0 }, L = o.lookAt, k = hAt.k, fw = o.follow ?? 0.5;
  const vec = (p) => { if (!p) return [0, 0]; const dx = (p[0] - h.x) / (1.15 * k), dy = (p[1] - h.y) / (1.15 * k), l = Math.hypot(dx, dy) || 1, m = Math.min(1, l) / l; return [dx * m, dy * m]; }, us = [clamp(-h.yaw / 45, -1, 1) * 0.9, clamp(-h.pitch / 40, -0.5, 0.5)];
  const eye = L === "us" ? us : vec(typeof L === "function" ? L(t) : L), hd = L === "us" || !L ? [0, 0] : vec(typeof L === "function" ? L(t - 4 * F) : L), back = Math.abs(h.yaw) > 110;
  const tr = who === "tunda", y = h.yaw + (o.turn ?? 0) + (back ? 0 : hd[0] * 16 * fw), p = h.pitch + (o.nod ?? 0) + hd[1] * 10 * fw, r = h.roll + (o.tilt ?? 0);
  return PEOPLE[who].head({ ...h, k, t, seed: o.seed ?? PEOPLE[who].seed, colours: headCols(who, o.tint), blink: o.blink ?? (tr ? HD.tundaBlink(t) : HD.blinkAt(t, o.seed ?? PEOPLE[who].seed)), ...(L ? { look: eye } : {}), ...(tr ? { owner: "tunda" } : {}), expr: { nilo: "trust", luz: "calm", abuela: "calm", godfather: "calm", mama: "loving", tunda: "loving" }[who], ...(o.head ?? {}), yaw: y, pitch: p, roll: r });
}
const FLOOR_POSE = /^(stand|standSide|lean|back|run|pull|walkBack|runIn|drum|wade|wreath|point|kneel|sitRoot|callFar)$/;
const spotsOn = (svg, b, h, o, k, t, sd) => (o.sun === 0 ? svg : sunlit(svg, { x0: h.x - 3.4 * k, x1: h.x + 3.4 * k, y0: h.y - 1.1 * k, y1: h.y + 2.7 * k, faces: [[h.x, h.y, 0.72 * k]], t, k, seed: sd, sunStop: o.sunStop ?? 0, op: o.sun ?? 1 }));
export function put(who, view, cm, o = {}) {
  const pose = o.pose ?? POSE[who]?.[view] ?? DEF[who], st = stFor(who, view, cm, o, pose), t = st.t, b = PEOPLE[who].body(pose, st), hA = b.at.headAt;
  const own = pose === "callFar", late = b.overHead, h = own ? { back: "", front: "", at: {} } : headFor(who, hA, { ...o, t }), k = st.k, raw = h.back + b.back + b.front + (late ? "" : h.front) + (typeof o.mid === "function" ? o.mid({ body: b, head: h }) : o.mid ?? ""), own2 = (b.handsUnder ?? "") + (b.hands ?? ""), keep = who === "abuela" && pose === "table", under = spotsOn(keep ? raw + own2 : raw, b, hA, o, k, t, st.seed), hands = keep ? "" : late ? spotsOn(own2 + h.front, b, hA, o, k, t, st.seed) : own2;
  const wide = who === "mama" || who === "tunda" ? (/kneel/.test(pose) ? 3.2 : 3) : 1.5, sh = o.shadow === false || !FLOOR_POSE.test(pose) || pose === "sitRoot" && 0 || st.y > 2100 ? "" : shadow(st.x + (pose === "kneel" ? -0.1 * k : 0), st.y - (pose === "kneel" ? 0.12 * k : 0), wide * k);
  return { svg: under + hands, under, hands, shadow: sh, body: b, head: h, st, at: { ...b.at, ...h.at } };
}
export function pair(kind, view, cm, o = {}) {
  const { t = 0, luz: lo = {}, nilo: no = {}, sun, ...rest } = o, names = { holdHands: ["stand", "standSide"], holdFace: ["walkBack", "standSide"], pullArm: ["pull", "lean"], backPair: ["back", "back"], hugIn: ["stand", "standSide"], runPair: ["run", "run"] }[kind]; if (!names) throw new Error(`tunda scene: no pair "${kind}"`);
  const o1 = { ...lo, t, sun }, o2 = { ...no, t, sun }; let c;
  if (kind === "runPair") { const V = TW.VIEWS[view].who, [x, y] = cm.pt([o.x ?? (V.luz.x + V.nilo.x) / 2, o.y ?? V.luz.y]); c = KD.runPair({ ...rest, x, y, k: cm.k(o.k ?? V.luz.k), t, luz: { colours: cols("luz", lo.tint), ...(lo.st ?? {}) }, nilo: { colours: cols("nilo", no.tint), ...(no.st ?? {}) } }); }
  else c = KD[kind]({ ...rest, t, luz: stFor("luz", view, cm, o1, o.luzPose ?? names[0]), nilo: stFor("nilo", view, cm, o2, o.niloPose ?? names[1]) });
  const hl = headFor("luz", c.luz.at.headAt, o1), hn = headFor("nilo", c.nilo.at.headAt, o2), kl = c.luz.at.headAt.k, A = c.luz.at.headAt, B = c.nilo.at.headAt, raw = c.svg(hl, hn);
  const svg = sun === 0 ? raw : sunlit(raw, { x0: Math.min(A.x, B.x) - 2.6 * kl, x1: Math.max(A.x, B.x) + 2.6 * kl, y0: Math.min(A.y, B.y) - 1.2 * kl, y1: Math.max(A.y, B.y) + 2.5 * kl, faces: [[A.x, A.y, 0.72 * kl], [B.x, B.y, 0.72 * kl]], t, k: kl, seed: 4, sunStop: o.sunStop ?? 0, op: sun ?? 1 });
  const ft = (b, H, tall) => { const y = H.y + (tall - 0.5) * H.k; return y > 2050 ? "" : shadow(H.x - (H.roll ?? 0) * D * (tall - 0.5) * H.k * 0.5, y, 1.5 * H.k); };
  return { svg, under: svg, hands: "", shadow: ft(c.nilo, B, 4.4) + ft(c.luz, A, 4.9), luz: { body: c.luz, head: hl, at: { ...c.luz.at, ...hl.at } }, nilo: { body: c.nilo, head: hn, at: { ...c.nilo.at, ...hn.at } }, contact: c.at, at: c.at };
}

// ---------------------------------------------------------------- the I1 group
export const glideSway = (u) => Math.sin(Math.PI * clamp(u)) * 0.8;
export const glideCam = (u, o = {}) => TW.cam("UP", { ...o, dy: (o.dy ?? 0) + 920 * (1 - ez(u)) });
export function feedGroup(cm, o = {}) {
  const t = o.t ?? 0, view = cm.name, z = cm.k(320) / 320, near = clamp(o.near ?? 0.5), hair = clamp(o.hair ?? 1), chin = clamp(o.chin ?? 1), no = o.nilo ?? {}, to = o.tunda ?? {};
  // Nilo first: her hands go to HIS points
  const hairAt = cm.pt([200, 470]);
  const nilo = put("nilo", view, cm, { t, lookAt: hair > 0.5 ? hairAt : cm.pt([500, 720]), follow: 0.25, tilt: -14, ...no, head: { expr: "wonder", ...(no.head ?? {}) } }), H = nilo.at, up = (p, dx, dy) => [p[0] + dx * z, p[1] + dy * z];
  const lips = H.mouth, gChin = up(H.chin, 34, lerp(150, 6, ez(chin))), gHair = up(H.curls, 22, 24), m = near, gSh = [lerp(cm.pt([560, 762])[0], lips[0] + 118 * z, m), lerp(cm.pt([560, 762])[1], lips[1] + 26 * z, m)];
  const arm = { 0: { grip: gChin }, 1: { grip: gSh, hand: o.shrimp === false ? { shrimp: undefined } : { shrimp: { feel: 0.55, k: 0.62 * cm.k(320), ang: 20, tuck: true, bite: o.bite ?? 0, t } } }, 2: { grip: gHair, out: hair, hand: { stroke: o.stroke ?? 0 } } }, st = to.st ?? {};
  for (const i in st.arm ?? {}) arm[i] = { ...arm[i], ...st.arm[i], hand: { ...arm[i]?.hand, ...(st.arm[i].hand ?? {}) } };
  const mama = put("tunda", view, cm, { t, lookAt: [(H.eyeL[0] + H.eyeR[0]) / 2, (H.eyeL[1] + H.eyeR[1]) / 2], follow: 0, ...to, st: { sway: o.sway ?? 0, turn: o.turn ?? 0, stir: o.stir ?? 0, floor: o.floor ?? (view === "HANDS" ? "boards" : "mud"), ...st, arm } });
  return { svg: nilo.svg + mama.svg, under: nilo.svg + mama.under, hands: mama.hands, shadow: nilo.shadow + mama.shadow, nilo, mama, points: { chin: H.chin, mouth: lips, curls: H.curls, shrimp: gSh }, at: mama.at };
}
export function leg(cm, { t = 0, turn = 0, stir, floor, ...o } = {}) {
  const d = downView({ t, turn, ...(stir === undefined ? {} : { stir }), floor: floor ?? (cm.name === "FLOOR" ? "boards" : "mud"), ...o }), g = `<g transform="${cm.g(1)}">${d.svg}</g>`, at = Object.fromEntries(Object.entries(d.at).map(([k, p]) => [k, Array.isArray(p?.[0]) ? p.map((q) => cm.pt(q)) : Array.isArray(p) ? cm.pt(p) : p]));
  return { svg: g, under: g, hands: "", shadow: "", at };
}
export function thing(cm, o = {}) {
  const view = o.view ?? cm.name, w = { ...(TW.VIEWS[view].who.tunda), ...(o.at ?? {}) }, [x, y] = cm.pt([w.x, w.y]), hd = cm.pt(w.head), t = o.t ?? 0, R = roots({ x, y, k: cm.k(w.k), head: hd, t, low: view === "ROOTS" ? 1 : 0, colours: cols("tunda", o.tint), ...(o.st ?? {}) }), H = R.at.headGone ? { back: "", front: "", at: {} } : headFor("tunda", R.at.headAt, { ...o, t });
  const svg = H.back + R.back + R.front + H.front + R.over;
  return { svg, under: svg, hands: "", shadow: o.shadow === false ? "" : shadow(x, y - 0.6 * cm.k(w.k), 6.4 * cm.k(w.k), 0.22), body: R, head: H, shake: R.shake, at: { ...R.at, ...H.at } };
}

// ---------------------------------------------------------------- the stage
export function setOf(view, t, { cam: cm = TW.cam(view), set = {} } = {}) { const k = TW.VIEWS[view].set; return (k === "mangrove" ? mangrove : k === "landing" ? landing : kitchen)(view, t, { ...set, cam: cm }); }
export function stage(view, t, o = {}) {
  const cm = o.cam ?? TW.cam(view), B = o.built ?? setOf(view, t, { cam: cm, set: o.set }), S = { cam: cm, set: B, M }, call = (f) => (typeof f === "function" ? f(S) : f ?? ""), P = [call(o.people)].flat().filter(Boolean), tb = view === "TABLE";
  const cr = o.crabs === false ? "" : (B.spots?.crab ?? []).map((c, i) => { const q = (typeof o.crabs === "object" ? o.crabs[i] : null) ?? {}; if (q.hide) return ""; const p = (t * 0.23 + i * 0.37) % 1; return crab({ x: c.x + (q.dx ?? 0), y: c.y, k: c.k, t, seed: i + 2, flip: i % 2 === 1, wave: q.wave ?? (p < 0.3 ? Math.sin(Math.PI * p / 0.3) : 0), walk: q.walk ?? 0 }).svg; }).join("");
  const svg = B.back + B.ground + call(o.under) + P.map((p) => p.shadow ?? "").join("") + B.mid + cr + P.map((p) => (typeof p === "string" ? p : tb ? p.under : p.svg)).join("") + (B.table ?? "") + (B.cups ?? "") + (tb ? P.map((p) => p.hands ?? "").join("") : "") + call(o.hands) + B.front + call(o.over) + (B.light ?? "");
  const s = o.shake; return s && (s[0] || s[1]) ? `<g transform="translate(${r1(s[0])} ${r1(s[1])})">${svg}</g>` : svg;
}
