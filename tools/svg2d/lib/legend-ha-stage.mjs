// Hachishakusama: small helpers for the scenes. Opus 5.6, 30 Dec 2026.
import { lerp, clamp, ss, cam, pl, sp, fill, br, line, soft, mix, T, uid, R1 } from "./legend-ha-ink.mjs"; import * as TA from "./legend-ha-tall.mjs";
// the hand-held camera: from and to = [x, y, zoom, roll]; it always travels and breathes a little
export const mv = (x, a, b, inner, o = {}) => { const u = o.u ?? (o.ease ? ss(x.fu) : x.fu), t = x.t0 + x.s, k = o.k ?? 1, q = (i, d) => lerp(a[i] ?? d, b[i] ?? d, u); return cam(q(0, 540) + k * (6 * Math.sin(t * 1.3) + 3 * Math.sin(t * 2.9)) / q(2, 1), q(1, 960) + k * (6 * Math.sin(t * 1.7 + 1) + 3 * Math.sin(t * 3.3)) / q(2, 1), q(2, 1), inner, q(3, 0) + k * .28 * Math.sin(t * 1.1)); };
// one of her arms from outside the picture: from (sleeve end) to the wrist
export function reach(from, w, ang, s, pose, o = {}) { const mid = o.mid ?? [lerp(from[0], w[0], .5) + (o.bow ?? 0), lerp(from[1], w[1], .5)], F = TA.longLimb([from, mid, w], [34 * s, 25 * s], { J: o.J ?? [], side: o.side ?? 1, w: 6 }), H = TA.hand(w[0], w[1], ang, s, pose, { t: o.t ?? 0, wave: o.wave ?? .15, over: o.over, owner: o.owner ?? "tall.R", flip: o.flip }); return { svg: F.ink + H.ink + F.body + H.body, H }; }
// a big dark or light plane
export const veil = (c, a) => (a <= .01 ? "" : `<rect x="-500" y="-500" width="2100" height="3000" fill="${c}" opacity="${R1(a * 100) / 100}"/>`);
export const pulse = (t, a, d = .3) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
// her hand with the pencil lying in it, tip to the right; (x, y) = middle of the pencil
export const penArm = (t, x, y, s = 1.9, o = {}) => reach([Math.max(1400, x + 760), y - 470 - .3 * Math.max(0, 640 - x)], [x + 72 * s, y - 129 * s], o.ang ?? 22, s * .92, "pencil", { t, side: -1, mid: [x + 440, y - 330], over: TA.pencil(x, y, o.pa ?? 1, 232 * s, { w: 25 * s }), wave: .15 });
