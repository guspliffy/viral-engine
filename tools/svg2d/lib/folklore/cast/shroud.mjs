// Don't take the cross (Santa Compana): THE DEAD, all of them under ONE wet grave cloth. A1 + F1, 23 Dec 2026. Entry file; shroud-cloth.mjs = the cloth as one calm surface with ink folds, shroud-face.mjs = the six DRAWN faces (outline, dents, mouth turn smoothly front to profile), shroud-forms.mjs = the views.
// ============================== USAGE ==============================
//   import * as SH from "./folklore/cast/shroud.mjs";   SC.mood(...) first. Every form is a pure function of (t, numbers), frame px, and returns { back, front, at } (svg strings): draw back, then the people, then front.
//   Shared options: t (board seconds) | seed | light: "bone" (blue-green flames, default) | "dawn" | "candle" | stop: the second at which it stops dead (no breath, no travel, no step) | breath: { suck, blow } to set the breath by hand, else breath(t, { at, stop })
//   breath(t, { at = 1.5, stop }) -> { suck 0..1, blow 0..1 }     3.2 s clock: 1.5 in, .3 hold, 1.4 out; at = a second at which every mouth is sucked fully in
//   face({ x, y, k, yaw, pitch, roll, kind 0..5, seed, press, suck, blow, talk, sniff, look: [x, y], flat, light, edge: true }) -> at: { head, mouth, eyeL, eyeR, nose, chin, r }
//        kind: 0 old, no teeth, mouth caved in | 1 the scream (the leader) | 2 broad, sobbing | 3 mouth sealed by the cloth | 4 blind and calm, a patch over one eye | 5 crooked howl.   gape 1 = the mouth never closes much
//   bigFace({ ...face, from: [x, y] (where the neck comes out of the cloth), tilt (deg, added to roll), hands: { u 0..1, L: [x, y], R: [x, y] } })   hands are in front, the rest in back; at.handL, at.handR
//   lane({ t, view: "FRONT" | "EAR" | "SHOULDER", walk: phase (steps, 1 = one step) or null, step 0..1, turn: { to: [x, y], u }, empty: { at: [x, y], h, u }, big: { x, y, k, yaw, pitch, tilt, suck, blow, slide (EAR: one eye dent slides) }, hands, seed })   at: { big, faces: [{ x, y, k }], flames: [[x, y]], shoulder }
//   flow({ t, view: "SIDE" | "WALK", walk, turn, empty, u (SIDE: 0..1 how far it has run round the circle) })
//   wall({ t, x, side: "left" | "right" (where the dead are), faces: [[x, y, k, yaw] | { x, y, k, yaw, kind, press, talk, sniff }], hand: { at: [x, y], u, slide }, rays: { to: [x, y], u }, turn: { to, u }, top, bottom, light })   NOTHING is ever drawn beyond x
//   armSleeve({ from: [x, y] (her hand), to: [x, y] (the shoulder at the line), u 0..1, w })   u 0 = nothing, 1 = up to the line, dead straight there
//   window({ t, panes: { x0, y0, x1, y1 }, faces: [{ x, y, k, yaw, roll, kind, at: second of arrival }] (default: 14), hero: { x, y, k, u: mouth open 0..1 }, bend 0..1, clip: true })
//   pour({ t, from: [x, y, h] (window), u 0..1, floorY, circle: { c, rx, ry } })      rise({ t, over: [[x, y], ...] (gate / wall top line), u })      feetRow({ x: [...], y, h, step 0..1 })
//   empty({ t, u: sink 0..1, lie 0..1, mist 0..1, ground: { y0, y1 } })      boneCandle({ x, y, ang, h, t, drip: { u } }) -> at.tip, at.drop
//   MORE: face / big also take slide 0..1 (one eye dent wanders), patch true | false. bigFace in lane follows `big` (x, y, tilt, yaw ... animate them; the neck comes along; big.from = where it leaves the cloth).
//      lane hands default to his shoulders: hands: { u } is enough. lane EAR: drip: { u, to: [x, y] } = the falling wax drop (at.drop), candle and drop lie in `front`. A walk step = 0.62 s: walk: t / 0.62; hold walk still = it stands.
//      wall: yaw is held inside +-70; a face that would pass x is squashed flat. window: default faces arrive over 2.0 s from t0 (second of the first one); hands: [[x, y, k, ang, side]].
//      feetRow parity 0 | 1 = which feet lift. boneCandle: seed, power 0..1 (0 = out), halo, slit: false, drip.to. Whoever adds a flame: SC.resetIds() first in every frame, as always.
//      Sizes: FRONT, SHOULDER, WINDOW, POUR 250-265 KB, SIDE 240, WALK / EAR 120, DAWN 135, GRAB / SNIFF 80. A frame costs .05-.3 s to compute.
// ===================================================================
export { breath, face, bigFace, lane, flow, wall, armSleeve, window, pour, rise, feetRow, empty, boneCandle } from "./shroud-forms.mjs";
