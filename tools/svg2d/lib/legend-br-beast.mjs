// The bowl of rings: THE MONSTER AND ITS WOMEN, everything the shots call. M1 (creative director), 27 Dec 2026. Drawn beside design/ref/monster-sheet, key-20-v2, key-20.
// ============================== USAGE ==============================
//   import * as BB from "./legend-br-beast.mjs";     after BR.resetIds(); BR.mood(..). Points are screen px, ang / dir in degrees (0 = right, 90 = down). All of it is a pure function of its numbers; every change is a number from 0 to 1.
//   BB.beast({ rise, near, talk, look, breath, sway, chair, arms, snatch, t, light, roll, mask }) -> { back, front, at: { head, mouth, crown, jaw, mask, handL, handR, tipL, tipR, elbows [L1, L2, R1, R2], chest } }       shot 20 (21: rise 1, arms .2)
//        order: set, beast.back, chair + Matteo, beast.front, Caterina. Defaults = BP MONSTER. front = head, hair, mask, both forearms and hands.
//        rise 0..1 the back goes up into its bridge (0 = low behind the head). near 0..1 the head comes down to him. arms 0..1 the forearms glide round the chair like snakes (0 = beside it, 1 = round it, his lap free under them; nothing touches). Give them 2 s and more.
//        talk 0..1 (voice level) the light in the throat and behind the ribs. look [x, y] -1..1 the pinpoints. breath, sway: phases (one = 0..1), left out they run by t. light 0..1 (0 = black). mask: false = without the bride's face.
//        snatch 0..1 her right-hand arm (screen right) jerks back from the ring at .00-.07 and smokes until 1; it stays drawn back. For 2 frames: snatch = s / .95 (s = seconds since the ring).
//   BB.tear({ u, smokeHand, t, x, y, k, bust, hand }) -> { back, front, svg, at }       shot 19, BP TEAR. u .00-.24 she looks down, then up at us | .28-.62 the smile grows, first a hair too wide | .62-.84 past the ears, it opens | .84-1 the face slides off to the left. Run u evenly over the shot. hand: [x, y, w] | null, smokeHand 0..1
//   BB.half({ x, y, k, yaw, u, talk, t }) -> { back, front, svg, at }                   shot 10, BP HALF: u 0 = all black, 1 = the left half is Matteo's
//   BB.shadowOnWall({ x, y, k, u, t, col, op }) -> svg                                  31: flat; x, y, k = the SHADOW'S head (standing behind young Matteo: x 660, y 560, k 210). u 0..1 it unfolds. Clip it to the wall yourself.
//   BB.pale({ x, y, k, yaw, turn, smile, lean, walk, hand, which, seed, far, rim, t, handAng, tilt, dark }) -> { back, front (only the arm that reaches), svg, at: { crown, chin, mouth, hand, foot, floor, shoulderL, shoulderR } }
//        x, y = head centre, k = head height; they are 7 to 7.6 heads high (at.floor). yaw any (180 = from behind). turn 0..1 the head ALONE comes round to us. smile 0..1. walk = phase of two steps | null. hand: [x, y] where a hand (palm) lies, which "L" | "R" = the arm on that side of the SCREEN.
//        seed 1..9: long hair | light dress, waves | plait, wine | kerchief | cropped, blue | very long | pinned up | light, kerchief | two-tone plait. dark 0..1 = deeper in the shadow. far: true = the cheap one for crowds (k under 130)
//   BB.procession({ n, path: [[x, y, k] ...] head centres, t, speed, yaw (deg, or (u, i) => deg), step, spread, turnLast 0..1, from, to, loop }) -> svg          26 A, B. turnLast: the first of the list turns her head
//   BB.gateWomen({ t, turn, women }) -> svg                                             26C, BP GATE: three backs, walking; turn 0..1 the last one looks round
//   BB.paleHand({ x, y, w, dir, from, bend, side, curl, curls, spread, flip, elbowSide, sleeve, smoke, t, len, veins }) -> { front, svg, at: { wrist, tip, tips, mid, vein } }
//        x, y = the middle of the palm, w = its width, from = where the arm comes from (shoulder or outside the frame). side "back" | "palm". curl 0 flat .. 1 claw. flip -1 | 1 thumb side (and where the fingers bend). sleeve "bride" (1, 9B?, 14, 16, 19) | "gown" | null. smoke 0..1 runs once. at.vein = path fingertip -> up the arm for yearLight
//   BB.creepFingers({ rim, u, touch, t, start, end }) -> as paleHand                    3B, 4: rim = BP DIG.bowl. u 0..1 they walk along the near rim to her hand; touch 0..1: down on the rings (.28), jerk back (.30-.37 = 2 frames when touch runs 1 s), smoke
//   BB.paleFoot({ x, y, w, u, t, step }) -> { back, svg, at: { sole, toes, heel } }     24, BP FOOT.foot: 0-.2 out of the dark, .2-.5 feels over the stone, .58 lies down, .64-.86 steps over to our side (step = [dx, dy]), stays
//   BB.smoke({ x, y, u, k, t, n }) -> svg        BB.yearLight({ path, u, k, t, len, forks, stay }) -> svg: k = palm width; draw it ON the hand (9B, 14, 15, 16). u 0..1 = one stroke, in and out again; stay 1 = the line stays lit
//   Weight: beast 250 KB, tear 220 at most, pale 25-40, far 5-7, hand 12-18. Logs arm, hand, head: "beast", "pale<seed>", "paleHand", "creep".
// ===================================================================
import * as BR from "./legend-br-look.mjs";
import * as BP from "./legend-br-plan.mjs";
import * as H from "./folklore/cast/br-beast-head.mjs";
import * as B from "./folklore/cast/br-beast-body.mjs";
import * as PA from "./folklore/cast/br-pale.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = BR, { sm, r1, curve, fillP, lineP, lens, hairD, solid, tube, poly, orient, rotP } = H, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, V = BP.VIEWS;
export const { pale, procession, paleHand, creepFingers, paleFoot, smoke, yearLight } = PA;

// ---- 20 ------------------------------------------------------------------------------------------------------------------
export function beast(o = {}) {
  const D = V.MONSTER.who.monster, { x = D.x, y = D.y, k = D.k, rise = 1, near = 0, talk = 0, look = [0, .25], breath = null, sway = null, chair = V.MONSTER.chair, arms = 1, snatch = 0, t = 0, light = 1, roll = null, mask = true, owner = "beast" } = o;
  const S = k / 400, inv = ([a, b]) => [560 + (a - x) / S, 720 + (b - y) / S], out = ([a, b]) => [x + (a - 560) * S, y + (b - 720) * S], br = breath ?? t * .22, sy = sway ?? t * .09, C = H.colsOf(light), ch = [...inv(chair), chair[2] / S], G = (s) => (s ? `<g transform="translate(${r1(x - 560 * S)} ${r1(y - 720 * S)}) scale(${Math.round(S * 1e4) / 1e4})">${s}</g>` : "");
  const gr = H.grainDef(), sw = sin(sy * TAU), hr = roll ?? 9 + sw * 2.2, hx = 560 + sw * 9 + 6 * near, hy = 720 + 34 * near + sin(br * TAU) * 4 - (1 - sm(0, .8, rise)) * 26, hk = 400 * (1 + .1 * near);
  const hd = H.beastHead({ x: hx, y: hy, k: hk, roll: hr, look, open: .92, talk, breath: br, t, C, mask: mask ? {} : null }), bd = B.beastBody({ rise, breath: br, sway: sy, t, arms, snatch, chair: ch, C, neckTo: hd.at.neck, talk });
  const at = { head: out([hx, hy]), mouth: out(hd.at.mouth), crown: out(hd.at.crown), jaw: out(hd.at.jaw), mask: hd.at.mask && out(hd.at.mask), handL: out(bd.at.handL), handR: out(bd.at.handR), tipL: out(bd.at.tipL), tipR: out(bd.at.tipR), elbows: bd.at.elbows.map(out), chest: out(bd.at.cav) }, hl = hk * S;
  bd.at.shoulders.forEach((s, i) => { const n = `${owner}.${i ? "R" : "L"}`; logArm({ owner: n, shoulder: out(s), elbow: at.elbows[i * 2 + 1], wrist: out(bd.at.wrists[i]), headH: hl, creature: true, real: [1, 1] }); logHand({ owner: n, wrist: out(bd.at.wrists[i]), tip: i ? at.tipR : at.tipL, pose: "open", headH: hl, big: true }); });
  logHead({ owner, head: at.head, rot: hr, headH: hl, headW: hl * .6, jaw: out(hd.at.neck), neckTop: out(hd.at.neck), neckBase: out(bd.at.collar), hidden: true });
  return { back: gr + G(bd.far + bd.wrap), front: G(hd.back + hd.front + bd.hands), at };
}

// ---- 19 ------------------------------------------------------------------------------------------------------------------
// neck, high collar, shoulders of the wedding dress; old 0..1 = what it really is: grey rags
function bust({ x, y, k, old, t }) {
  const p = (a, b) => [x + a * k, y + b * k], br = sin(t * 1.2) * .006, c = (a, b) => mix(M[a], M[b], old), g = c("bride", "rag"), s = c("brideS", "ragS"), l = c("brideL", "ragL"), gd = mix(M.brideG, M.ragG, old), W = k * .017, sh = (q, e) => p(q, e - br);
  const body = [p(-.27, .72), sh(-.62, .9), sh(-.95, 1.08), sh(-1.12, 1.5), p(-1.2, 2.2), p(1.2, 2.2), sh(1.12, 1.5), sh(.95, 1.08), sh(.62, .9), p(.27, .72)]; let f = "", fl = "", ink = "";
  for (let i = 0; i < 11; i++) { const q = lerp(-1, 1, i / 10), a = p(q * .3, .82 + .1 * Math.abs(q)), m = p(q * .62, 1.25), e = p(q * .8, 2.2); f += curve(orient([a, m, e, [e[0] + k * .05, e[1]], [m[0] + k * .022, m[1]]])); ink += lens([a, m, e], k * .004); if (i % 2) fl += lens([[a[0] - k * .02, a[1] + k * .05], [m[0] - k * .025, m[1]], [m[0] - k * .02, m[1] + k * .35]], k * .006); }
  const sp = (L, z, sd) => B.spray(L.map(([a, b]) => p(a, b)), { size: k * z, seed: sd, C: { ragD: s, gold: gd }, wear: old * .4, n: 9 }), inn = fillP(curve([p(-1.4, .6), p(-.34, .7), p(-.4, 1.1), p(-.28, 1.5), p(-.4, 2.3), p(-1.4, 2.3)]), s) + fillP(f, s, .85) + fillP(fl, l) + fillP(ink, INK, .7) + sp([[0, .92], [.01, 1.2], [-.01, 1.5], [0, 1.9]], .075, 3) + sp([[.3, .95], [.45, 1.15], [.5, 1.45], [.52, 1.8]], .055, 5) + sp([[-.3, .95], [-.45, 1.15], [-.5, 1.45], [-.52, 1.8]], .055, 7) + sp([[-.74, 1.02], [-.4, .92], [0, .86], [.4, .92], [.74, 1.02]].map(([a, b]) => [a, b + .03]), .03, 9);
  const col = [p(-.215, .42), p(-.19, .6), p(-.25, .8), p(-.1, .87), p(.1, .87), p(.25, .8), p(.19, .6), p(.215, .42), p(.1, .47), p(-.1, .47)];
  return solid(curve(body, true, .5), { fill: g, w: W, inner: inn }) + solid(curve(col, true, .45), { fill: g, w: W, inner: fillP(curve([p(-.4, .3), p(-.02, .42), p(-.09, .6), p(-.04, .95), p(-.4, 1)]), s) + lineP(curve([p(-.22, .5), p(-.1, .545), p(.1, .545), p(.22, .5)], false), gd, k * .012) + lineP(curve([p(-.26, .765), p(-.1, .83), p(.1, .83), p(.26, .765)], false), gd, k * .012) + sp([[-.19, .65], [0, .69], [.19, .65]], .042, 2) + fillP(curve(orient([p(-.3, .4), p(.3, .4), p(.2, .5), p(0, .555), p(-.2, .5)])), M.shade, .45) });
}
// the smile that does not stop: wd 0..1 how far it has run to the ears, op 0..1 how far it gapes; in head units about the mouth
function gape({ x, y, k, mouth, wd, op, t }) {
  if (wd <= .002) return ""; const mx = (mouth[0] - x) / k, my = (mouth[1] - y) / k, c = lerp(.1, .325, wd), up = lerp(.018, .3, wd ** 1.25), dr = op * .2, p = (a, b) => [x + a * k, y + b * k], U = [], D = [], n = 14, w0 = .004 + .008 * wd;
  const cu = (q) => my - up * Math.abs(q) ** 1.75 + .012 * (1 - q * q), mxq = (q) => mx * (1 - Math.abs(q)) + q * c, tr = (q, i) => (Math.abs(q) > .35 ? op * .014 * (hash(i * 3.1) - .5) : 0);
  for (let i = 0; i <= n; i++) { const q = i / n * 2 - 1, e = (1 - q * q) ** .8; U.push(p(mxq(q), cu(q) - w0 * e - dr * .18 * e + tr(q, i))); D.push(p(mxq(q), cu(q) + w0 * e + dr * e + tr(q, i + 40))); }
  const R = orient(U.concat(D.slice(1, n).reverse())), d = curve(R, true, .42), cx = p(mx, 0)[0], cy = p(0, my + dr * .3)[1], big = curve(R.map(([a, b]) => [cx + (a - cx) * 1.035, cy + (b - cy) * (1.1 + .05 * op) + (b > cy ? k * .012 : -k * .008) * Math.min(1, wd * 2)]), true, .42);
  let s = ""; for (const q of [-1, 1]) { const a = p(mxq(q), cu(1)); s += fillP(lens([[a[0] + q * k * .012, a[1] - k * .05 * (1 + wd)], [a[0] + q * k * (.03 + .012 * wd), a[1] + k * .012], [a[0] - q * k * .01, a[1] + k * .1]], k * .007), M.skinS, .85 * sm(0, .15, wd)); if (op > .02) s += fillP([0, 1, 2].map((i) => lens([[a[0], a[1]], [a[0] + q * k * .03, a[1] - k * (.01 + .03 * i)], [a[0] + q * k * (.05 + .02 * i) * op, a[1] + k * (-.05 + .045 * i)]], k * .003)).join(""), INK, sm(0, .2, op)); }
  s += fillP(big, mix(M.lip, M.gownS, .3 + .4 * wd), sm(0, .12, wd)) + (op > .05 ? lineP(curve(D.map(([a, b]) => [a, b + k * .013]), false), M.skinL, k * .006, .8 * sm(.05, .3, op)) : "") + fillP(d, INK);
  if (op > .02) { let ti = "", th = ""; const m = 30, gl = curve([p(mx - .1, my + dr * .8), p(mx - .05, my + dr * .3), p(mx, my + dr * .45), p(mx + .06, my + dr * .28), p(mx + .1, my + dr * .8), p(mx, my + dr * 1.3)]); for (let i = 1; i < m; i++) for (const up1 of [1, 0]) { const q = (i + (hash(i * 3 + up1) - .5) * .7) / m * 2 - 1, L = up1 ? U : D, f = (q + 1) / 2 * n, j = Math.min(n - 1, Math.floor(f)), a = [lerp(L[j][0], L[j + 1][0], f - j), lerp(L[j][1], L[j + 1][1], f - j)], e = (1 - q * q) ** .8, ln = k * dr * e * (.22 + .3 * hash(i * 7 + up1 * 3)) * (up1 ? 1.15 : .9), b = k * (.0045 + .003 * hash(i + up1)), z = up1 ? 1 : -1, tx = a[0] - (a[0] - cx) * .05; if (ln < 2 || hash(i * 9 + up1) < .1) continue; ti += poly([[a[0] - b, a[1] - z * 4], [tx, a[1] + z * ln], [a[0] + b, a[1] - z * 4]]); th += poly([[a[0], a[1] - z * 4], [tx, a[1] + z * ln], [a[0] + b, a[1] - z * 4]]); }
    s += H.clipIn(d, fillP(d, M.maw) + fillP(gl, M.throat, .7 * op) + lineP(ti, INK, k * .006) + fillP(ti, M.needle) + fillP(th, M.needleS)); }
  return s;
}
export function tear(o = {}) {
  const D = V.TEAR.who.bride, { x = D.x, y = D.y, k = D.k, u = 0, smokeHand = 0, t = 0, bust: withBust = true, hand = V.TEAR.bhand } = o;
  const dn = 1 - sm(.05, .24, u), wd = sm(.28, .76, u) * .3 + sm(.5, .84, u) * .7, op = sm(.6, .86, u), off = sm(.83, 1, u), old = sm(.6, .95, u), tw = sin(t * 23) * .4 * sm(.6, .8, u) * (1 - off), close = 1 - sm(.0, .8, off), gr = H.grainDef();
  const h = H.brideHead({ x, y, k, yaw: lerp(-7, 0, sm(.05, .3, u)), pitch: lerp(9, 0, sm(.05, .24, u)), roll: lerp(-4, 0, sm(.05, .3, u)) + tw, look: [lerp(-.35, 0, sm(.05, .22, u)), lerp(.95, 0, sm(.05, .22, u))], expr: "kind", t: Math.min(t, 1e3), blink: dn * .25, light: 1 });
  const m = h.at.mouth ?? [x, y + k * .28], cr = h.at.crown ?? [x, y - k * .5]; void cr; let back = gr + h.back, s = withBust ? bust({ x, y, k, old, t }) : "", front = "";
  const g = gape({ x, y, k, mouth: m, wd: wd * lerp(.25, 1, close), op: op * close, t });
  if (off <= .0005) front = h.front + g;
  else { const id = uid("tf"), S = H.SHELL.map(([a, b]) => [a * k * 1.02, b * k]), ds = curve(S, true, .42), c1 = uid("c"), c2 = uid("c"), c3 = uid("c"), z = 1 + 1.9 * off ** 1.5, bh = H.beastHead({ x: x + k * .02 * off, y: y + k * .06 * off, k: k * lerp(.94, 1.12, off), roll: 5 * off, look: [0, 0], open: lerp(.45, 1, off), talk: .7, t, hair: 1, C: H.colsOf(lerp(.55, 1, sm(0, .5, off))), flowers: off > .5 });
    front += `<defs><g id="${id}">${h.front}</g><clipPath id="${c1}"><path clip-rule="evenodd" d="M-500-500H1600V2500H-500z${curve(S.map(([a, b]) => [x + a, y + b]), true, .42)}"/></clipPath><clipPath id="${c2}"><path d="${ds}"/></clipPath><clipPath id="${c3}"><path d="${curve(S.map(([a, b]) => [x + a * z, y + b * z + (z - 1) * k * .1]), true, .42)}"/></clipPath></defs>`;
    front += `<g clip-path="url(#${c1})"><use href="#${id}"/></g><g clip-path="url(#${c3})">${fillP(ds.replace(/^M[^c]*/, (q) => q), "none", 0)}<path d="${ds}" transform="translate(${r1(x)} ${r1(y)})" fill="${M.maw}"/>${bh.back}${bh.front}</g>`;
    const sc = lerp(1, .8, off), mxx = x - k * .45 * off, myy = y + k * .13 * off + k * .05 * sin(off * Math.PI), ro = -27 * off, W = k * .017, C = H.colsOf(1);
    front += `<g transform="translate(${r1(mxx)} ${r1(myy)}) rotate(${r1(ro)}) scale(${r1(sc * 100) / 100})">` + (`<path d="${ds}" transform="translate(${r1(k * .055 * off)} ${r1(k * .022 * off)})" fill="${C.needleS}" stroke="${INK}" stroke-width="${r1(W * 1.5)}" stroke-linejoin="round" opacity="${r1(sm(0, .1, off) * 10) / 10}"/>`) + `<path d="${ds}" fill="none" stroke="${INK}" stroke-width="${r1(W * 1.7 * sm(0, .15, off))}" stroke-linejoin="round"/><g clip-path="url(#${c2})"><g transform="translate(${r1(-x)} ${r1(-y)})"><use href="#${id}"/>${g}</g><path d="${ds}" fill="${C.l}" opacity="${r1(.6 * off)}" style="mix-blend-mode:multiply"/><path d="${ds}" fill="${C.b}" opacity="${r1(.3 * off)}"/></g></g>`; }
  s += front; if (hand && !o.noHand) s += paleHand({ x: hand[0], y: hand[1], w: hand[2] * lerp(1, .97, smokeHand), dir: 108, from: [x - k * .78, y + k * 1.3 - 140], bend: .12, elbowSide: 1, sleeve: "bride", curl: .2 + .25 * sm(0, .1, smokeHand), spread: .3 + .3 * sm(0, .1, smokeHand), flip: -1, sleeveTo: .8, smoke: smokeHand, t, owner: "bride.R", grain: false }).svg;
  return { back, front: s, svg: back + s, at: { ...h.at } };
}

// ---- 10 ------------------------------------------------------------------------------------------------------------------
export function half(o = {}) {
  const D = V.HALF.who.half, { x = D.x, y = D.y, k = D.k, yaw = D.yaw, roll = D.roll ?? 0, u = 1, talk = 0, t = 0, seed = 6 } = o, p = PA.pale({ x, y, k, yaw, tilt: roll, seed, t, smile: 1, lean: -.05 }), P1 = H.P1head(); if (!P1) return { ...p, back: p.svg, front: "" };
  const m = P1({ who: "matteo", x, y, k, yaw, roll, pitch: 0, age: 0, expr: "happy", talk, t, blink: 0, look: [-.5, .1] }), e = lerp(-.62, 0, sm(0, 1, u)) + Math.sin(yaw * H.D2R) * .2, loc = (a, b) => { const q = rotP([a * k, b * k], roll); return [x + q[0], y + q[1]]; }, N = 15, Z = Array.from({ length: N + 1 }, (_, i) => { const v = i / N, j = i % 2 ? .035 + .05 * hash(i * 3.7) : -.03 - .045 * hash(i * 5.1); return loc(e + (j + .012 * sin(t * 2 + i * 2)) * sm(0, .15, u) + .03 * sin(v * 5), lerp(-.72, .82, v)); }), cp = curve([...Z, loc(-1.4, .95), loc(-1.4, -.95)], true, .3), W = k * .02;
  const drip = Z.filter((_, i) => i % 2 === 0 && i > 1 && i < N - 2).map((q, i) => { const a = Z[i * 2 + 2]; return lens([q, [q[0] - k * (.03 + .03 * hash(i)), q[1] + k * .02], [q[0] - k * (.06 + .1 * hash(i * 3)), q[1] + k * (.03 - .05 * hash(i))]], k * .009); void a; }).join("");
  const mt = u <= .003 ? "" : `<g>${H.clipIn(cp, m.back + m.front)}</g>` + H.clipIn(curve([loc(-.5, -.62), loc(.6, -.62), loc(.6, .62), loc(-.5, .62)], true, .1), lineP(curve(Z, false, .3), M.shade, W * 1.2) + fillP(drip, M.shade));
  return { back: p.back, front: p.front + mt, svg: p.svg + mt, at: { ...p.at, eye: m.at?.eyeL, mouth: m.at?.mouth ?? p.at.mouth } };
}

// ---- 31 ------------------------------------------------------------------------------------------------------------------
export function shadowOnWall({ x = 660, y = 560, k = 210, u = 1, t = 0, col = mix(M.hideD, INK, .35), op = .8 } = {}) {
  const g = sm(0, 1, u), s1 = sin(t * .7) * .03, p = (a, b) => [x + a * k, y + b * k], T = (P, W) => curve(tube(P.map(([a, b]) => p(a, b)), W.map((w) => w * k), 10).strip(-1, 1, 0, 1, 10)), ds = [];
  const up = (v) => lerp(v * .35 + .5, v, g);
  ds.push(curve(orient([[-.3, .1], [-.28, -.3], [0, -.52], [.28, -.3], [.31, .1], [.2, .52], [.05, .8], [-.08, .78], [-.2, .5]].map(([a, b]) => p(a, b)))));                                     // head, the long jaw
  for (let i = 0; i < 6; i++) { const q = lerp(-1, 1, i / 5); ds.push(T([[q * .2, -.3], [q * .36, .2], [q * (.42 + .06 * hash(i)) + s1 * 2, .95 + .5 * hash(i * 3)]], [.09, .09, .004])); }
  ds.push(curve(orient([[.0, -.1], [-.55, up(-.35)], [-.35, up(-.95)], [.25, up(-1.3)], [.95, up(-1.1)], [1.45, up(-.4)], [1.6, .8], [1.45, 2.4], [1.75, 5.6], [1.4, 5.8], [1.1, 5.5], [.8, 5.85], [.4, 5.5], [.1, 5.8], [-.3, 5.6], [0, 3], [-.35, 1.4], [-.45, .5]].map(([a, b]) => p(a, b)))));
  for (let i = 0; i < 7; i++) { const v = i / 6, c = [lerp(-.32, 1.32, v), up(-.98 - .34 * sin(v * Math.PI) + (v > .7 ? (v - .7) * 1.7 : 0))]; ds.push(T([[c[0] + .03, c[1] + .22], [c[0] - .02, c[1] - .2]], [.09, .012])); }
  for (const q of [-1, 1]) { const cx = q > 0 ? 1.25 : -.35, S0 = [cx, .1], E1 = [cx + q * lerp(.5, .95, g), lerp(.5, -.75, g)], E2 = [cx + q * lerp(.4, 1.1 + s1, g), lerp(1.6, 1.05, g)], W = [cx + q * lerp(.1, .5, g), lerp(2.5, 2.15, g) + s1]; ds.push(T([S0, E1], [.17, .1]), T([E1, E2], [.115, .085]), T([E2, W], [.1, .07]), curve(orient(Array.from({ length: 8 }, (_, i) => p(E1[0] + cos(i / 8 * TAU) * .13, E1[1] + sin(i / 8 * TAU) * .13)))), curve(orient(Array.from({ length: 8 }, (_, i) => p(E2[0] + cos(i / 8 * TAU) * .11, E2[1] + sin(i / 8 * TAU) * .11))))); const h = H.demonHand({ wrist: p(...W), ang: 90 + q * lerp(8, 34, g) + s1 * 60, w: k * .36, len: 1.35, curl: .18 + s1, spread: .4 + .35 * g, side: q }); ds.push(...h.ds); }
  return `<path d="${ds.join("")}" fill="${col}"${op < 1 ? ` opacity="${r1(op * 10) / 10}"` : ""}/>`;
}
// ---- 26C -----------------------------------------------------------------------------------------------------------------
export const gateWomen = ({ t = 0, turn = 0, women = V.GATE.women, step = .85 }) => women.map((w, i) => ({ w, i })).sort((a, b) => a.w.k - b.w.k).map(({ w, i }) => pale({ ...w, seed: [1, 4, 8][i % 3], walk: t * step + i * .37, turn: i === 0 ? turn : 0, t, far: false, smile: 1 }).svg).join("");
