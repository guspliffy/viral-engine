// The Selkie's skin: THE BED FRAMING (shots 1, 3-set aside, 6, 7 and 23-25): one function for the film's rhyme: same bed, pillow, girl and seal face on the same pixels every time. CA, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { bed, inga, mom, dad, wrap } from "./legend-sk-scene-bed.mjs";      the board does resetIds, mood, grade, vignette, grain, captions
//   bed(st) -> { s (the whole frame), at: { room, inga, dad, mom, skin } }      every field has a good default; all are plain numbers of time (the caller eases them)
//     t (board seconds)      cam [z, [px, py], [dx, dy], rot]      torn 0..1 the roof      lift 0..1 the quilt goes down to her chest      lampOn, wind (as room("BED"))
//     inga   { expr, look, blink, talk, cheeks, wet, pitch, yaw, head: { dx, dy, yaw, roll, pitch }, arms: "hem" | "hidden" | "onQuilt" | "up", up, hem, handL, handR, tear } ; false = nobody
//     skinState  null | "empty" (hangs out of the gap: shots 1, 7) | "worn" (the long body through the torn roof: 24, 25)
//       empty:  face { x, y, yaw, roll, pitch, k, jaw, sag, drop, look .. } over FRAME0 (exported), swing, lag, turn, top [[x, y], [x, y]], hind, over 0 = behind Mom (default for shot 7: behindMom true)
//       worn:   eyes 0..1, blink, look, jaw 0..1, sniff, drop, lower 0..1 or (t) => 0..1 (comes down through the roof), headAt { x, y, roll, yaw }, handL, momFace { expr, talk, look, blink } = Mom in the jaw
//     dad    { handL, handR, expr, look, blink, yaw, roll, pitch, lean, x, y, talk } | null       stands behind the bed, hands on the hide
//     mom    { lift, bend, expr, look, blink, talk, pitch, past, handL, handR, dry } | null        kneels behind the bed
//     mid, over  your own svg: after the people behind the bed | on top of everything but the light
//   inga(pose, st, h), mom(pose, st, h), dad(pose, st, h) -> { hb, bb, bf, hf, hands, all, at (body), hat (head) } = one person in the contract's order (h = the head's fields).      wrap(cam, svg)
// ===================================================================
import * as SK from "./legend-sk-look.mjs";
import * as SP from "./legend-sk-plan.mjs";
import { room } from "./legend-sk-room.mjs";
import { ingaHead, ingaBody, blinkAt } from "./folklore/cast/sk-inga.mjs";
import { momHead, momBody, momBlink } from "./folklore/cast/sk-mom.mjs";
import { dadHead, dadBody, dadBlink } from "./folklore/cast/sk-dad.mjs";
import { skinHide, selkieBody } from "./folklore/cast/selkie-skin.mjs";
const V = SP.VIEWS;
// FRAME 0, looked at beside key-I1: the snout just above her nose, her shut eyes free, his face free. Shots 23-25 use the same head place (bed() moves the worn body there by itself: x, y and, while the jaw is shut, yaw of "worn" are FRAME0's).
export const FRAME0 = { face: { x: 668, y: 972, roll: -38, yaw: -62, neck: -92, jaw: .85 }, turn: 66, swing: .02, nearBack: true, nearDx: -.3, nearBow: .02, hind: 0, top: [[560, 120], [730, 110]], dad: { x: 965, y: 640, handL: [505, 350], handR: [752, 320], elbowL: [-.95, .42], elbowR: [.42, -.1], look: [-.8, .7], roll: -6 } };
export const wrap = (c, s) => (c ? `<g transform="${SP.cam(...c)}">${s}</g>` : s);
export const clipped = (d, s) => { const id = SK.uid("cl"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
export function inga(pose, st, h = {}) { const b = ingaBody(pose, st), q = ingaHead({ t: st.t, seed: 3, blink: h.blink ?? blinkAt(st.t ?? 0, 3), rim: st.rim, ...b.at.headAt, ...h }); return { hb: q.back, bb: b.back + (b.handsBack ?? ""), bf: b.front, hf: q.front, hands: b.hands, all: q.back + b.back + (b.handsBack ?? "") + b.front + q.front + b.hands, at: b.at, hat: q.at }; }
export function mom(pose, st, h = {}) { const b = momBody(pose, st); if (pose === "shadow") return { hb: "", bb: "", bf: b.front, hf: "", hands: "", all: b.front, at: b.at, hat: {} }; const { x, y, dx = 0, dy = 0, ...o } = h, H = { ...b.at.headAt }; H.x += dx * st.k; H.y += dy * st.k; const q = momHead({ t: st.t, seed: 2, dry: st.dry, wet: st.wet, lt: st.lt, rim: st.rim, blink: h.blink ?? momBlink(st.t ?? 0, 2), neckBase: b.at.neck, ...H, ...o }); return { hb: q.back, bb: b.back, bf: b.front, hf: q.front, hands: b.hands, all: q.back + b.back + b.front + q.front + b.hands, at: b.at, hat: q.at }; }
export function dad(pose, st, h = {}) { const b = dadBody(pose, st), q = dadHead({ t: st.t, seed: 4, lt: st.lt, rim: st.rim, blink: h.blink ?? dadBlink(st.t ?? 0, 4), neckBase: b.at.neck, ...b.at.headAt, ...h }); return { hb: q.back, bb: b.back, bf: b.front, hf: q.front, hands: b.hands, handL: b.handL, handR: b.handR, all: q.back + b.back + b.front + q.front + b.hands, at: b.at, hat: q.at }; }

export function bed(st = {}) {
  const t = st.t ?? 0, H = V.BED.heads, R = room("BED", t, { torn: st.torn ?? 0, lift: st.lift ?? 0, ...(st.lampOn === undefined ? {} : { lampOn: st.lampOn }), ...(st.wind === undefined ? {} : { wind: st.wind }) }), at = { room: R.at };
  // the girl in the bed
  let I = null; if (st.inga !== false) { const { arms = st.lift > .5 ? "onQuilt" : "hem", up, hem, handL, handR, poseL, poseR, head, sh, wet, lean, ...h } = st.inga ?? {}, B = { ...H.inga, t, seed: 3, arms, lt: 1, wet }; for (const [k, v] of Object.entries({ up, hem, handL, handR, poseL, poseR, head, sh, lean })) if (v !== undefined) B[k] = v; I = inga("bed", B, { expr: "asleep", ...h }); at.inga = { ...I.at, ...I.hat }; }
  // the man behind the bed
  let D = null; if (st.dad) { const { x, y, k = H.dad.k, handL, handR, lean, elbowL, elbowR, ...h } = { ...FRAME0.dad, ...st.dad }; D = dad("reach", { x, y, k, t, handL, handR, lean, elbowL, elbowR }, { expr: "careful", ...h }); at.dad = { ...D.at, ...D.hat }; }
  let O = null; if (st.mom) { const { x = H.mom.x, y = H.mom.y, k = H.mom.k, lift = 0, bend = 0, handL, handR, dry = 0, lean, elbow, ...h } = st.mom; O = mom("behindBed", { x, y, k, t, lift, bend, handL, handR, dry, lean, elbow }, { expr: "loving", ...h }); at.mom = { ...O.at, ...O.hat }; }
  // the skin
  let sk = null, worn = null;
  if (st.skinState === "empty") { const f = (n) => st[n] ?? FRAME0[n]; sk = skinHide("hang", { t, top: f("top"), face: { ...FRAME0.face, ...st.face }, swing: f("swing"), lag: st.lag, turn: f("turn"), hind: f("hind"), nearDx: f("nearDx"), nearBow: f("nearBow"), nearBack: f("nearBack"), clip: R.at.gapClip }); at.skin = sk.at; }
  if (st.skinState === "worn") { const mf = st.momFace; worn = selkieBody("bed", { x: st.x ?? FRAME0.face.x, y: st.y ?? FRAME0.face.y, t, jaw: st.jaw ?? 0, lower: st.lower ?? 1, headAt: { yaw: SK.lerp(FRAME0.face.yaw, V.BED.heads.skin.yaw, SK.clamp(st.jaw ?? 0)), ...st.headAt }, handL: st.handL, face: { eyes: st.eyes ?? 1, blink: st.blink ?? 0, look: st.look, sniff: st.sniff, drop: st.drop, ...st.face }, mom: (h) => { const m = momHead({ x: h.x, y: h.y, k: h.k, yaw: h.yaw, roll: h.roll, expr: "radiant", hair: "hood", wet: 1, t, ...mf }); return m.back + m.front; } }); at.skin = worn.at; }
  const behind = st.behindMom ?? !!O, hide = sk ? sk.back + sk.front : "";
  let s = R.back + (D ? D.hb + D.bb + D.bf + D.hf : "") + (worn ? worn.back : "") + R.mid + (behind ? hide : "") + (I ? I.hb + I.bb : "") + (O ? O.hb + O.bb : "") + (I ? I.bf + I.hf : "") + (O ? O.bf + O.hf : "");
  if (sk && !behind) s += (D ? D.handL : "") + sk.back + (D ? D.handR : "") + sk.front; else if (D) s += D.hands;
  s += (st.mid ?? "") + R.front + (I ? I.hands : "") + (O ? O.hands : "") + (worn ? worn.front + (worn.hands ?? "") : "") + (st.over ?? "") + R.light;
  return { s: wrap(st.cam, s), at };
}
