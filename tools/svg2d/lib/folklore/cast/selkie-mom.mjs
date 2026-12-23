// The Selkie's skin: MOM'S FACE IN THE OPEN JAW (CB, 22 Dec 2026), key-I7. selkieBody(pose, { jaw, mom: momInJaw({ expr, look, talk, blink, t }) }): the head fills the opening, wet locks hang out over the lower teeth.
// momInJaw(o) -> (hood) => { in, over }     o = { expr "radiant", look, talk, blink, t, seed, dy, dyaw, droll (small moves of her own head inside, hh / deg), rim, hair (over locks) 0..1 }
import * as SK from "../../legend-sk-look.mjs";
import { momHead, momCol, rope } from "./sk-mom.mjs";
const { clamp, M } = SK, D = Math.PI / 180;
export function momInJaw(o = {}) {
  return (h) => {
    const t = o.t ?? 0, k = h.k, yaw = h.yaw + (o.dyaw ?? 0), roll = h.roll + (o.droll ?? 0), x = h.x + (o.dx ?? 0) * k, y = h.y + (o.dy ?? 0) * k;
    // before she has come forward she is a dark thing in the dark: only her eyes catch the light
    const dark = Math.min(.86, 1.4 * (1 - (h.out ?? 1)) ** 1.4), keep = {}; if (dark > .02) for (const q of ["mskin", "mskinS", "mskinL", "mlip", "mhair", "mhairS", "sheen"]) { keep[q] = M[q]; M[q] = SK.mix(M[q], "#1a0711", dark); }
    const m = momHead({ x, y, k, yaw, pitch: o.pitch ?? 0, roll, expr: o.expr ?? "radiant", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: o.blink ?? 0, t, seed: o.seed ?? 4, hair: "hood", wet: 1, rim: o.rim }); Object.assign(M, keep);
    const side = Math.abs(Math.sin(yaw * D)), dir = h.dir ?? (yaw < 0 ? -1 : 1), c = Math.cos(roll * D), s = Math.sin(roll * D), P = (a, b) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k], C = momCol(0), show = clamp((h.out ?? 1) * 3.4 - 2.4) * (o.hair ?? 1);
    // locks: out of the dark beside her cheek, over the lower lip and its teeth, then straight down with their own weight
    const near = clamp((side - .3) / .4); let over = ""; if (show > .02 && h.lip) [[.13, -.24, .74, .075, 0], [.055, -.17, .5, .045, 1], [.2, -.2, .56, .05, 2]].forEach(([a, b, len, w, i]) => { const r = [h.lip[0] + (a * near - .1 * (1 - near)) * dir * k, h.lip[1] + b * k], sw = Math.sin(t * 1.3 - i) * .03, L = len * show; over += rope(Array.from({ length: 9 }, (_, q) => { const u = q / 8; return [r[0] + (sw * u * u - .045 * dir * Math.sin(u * 5 + i * 2) * u) * k, r[1] + L * u * k]; }), w * Math.sqrt(show), C, { k, wet: 1, seed: 11 + i * 5 }); });
    return { in: m.back + m.front, over, at: m.at };
  };
}
