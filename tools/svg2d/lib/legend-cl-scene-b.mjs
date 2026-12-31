// We don't have a clown: THE FILM, shots 19-33 (the phone looks, the run, the needle, the hand that doesn't come, why, and the second). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, clown, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   stateOf(shot, t, x) -> { f: name of the framing function, ...plain numbers };  FRAME[f](state) -> svg.  Motion lives in stateOf only, the picture in FRAME only.
//   FRAME: phoneUp (19)  walk (20)  screen (21, 23A, 24B)  run (22)  neck (23B)  door (24A, 24C)  wait (25)  snow (26)  lap (27 far)  collar (27 near)  lapPhone (28A)  wide (28B)  boy (29A, 30)  behind (29B)  lids (31)  chair (32, 33)
//   WAIT = the one moment seen from both sides (25 and 29B): chain, her raised shoulders, the boy's lifted head. Never a number of it anywhere else.
//   Times inside a shot come from x.s, x.f0, x.word, x.voEnd, x.squeaks; what ends a shot hangs on x.t1.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as CL from "./legend-cl-look.mjs";
import * as CP from "./legend-cl-plan.mjs";
import * as CC from "./legend-cl-clown.mjs";
import * as PP from "./legend-cl-people.mjs";
import * as CH from "./legend-cl-house.mjs";
import * as HM from "./legend-cl-home.mjs";
import * as CR from "./legend-cl-props.mjs";
const { M, E, INK, clamp, lerp, mix, uid } = CL, V = CP.VIEWS, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 2.3) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)) ** 2);

// ---------------------------------------------------------------- picture
const push = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${CP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const P = (view, who, { dx = 0, dy = 0, kk = 1, ...o } = {}) => { const [x, y, k] = V[view].people[who]; return { x: x + dx, y: y + dy, k: k * kk, ...o }; };
const miss = (n, p) => { if (typeof process !== "undefined" && process.env.SB_MISS) for (const q of [p, ...(p.people ?? [])]) for (const [k, v] of Object.entries(q.miss ?? {})) if (v > 12) console.error("MISS", n, k, Math.round(v)); return p; };
const pth = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
const ln = (d, w, c, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
const inkd = (d, c, w = 7) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
const phoneAt = (p, o) => (p ? CR.phone({ x: p[0], y: p[1], ang: p[2], h: p[3], ...o }).svg : "");
const WARM = { from: [1080, 800], col: E.bulb, a: 0.25 };
const lit = (x, y, a = 0.3) => ({ from: [x, y], col: E.screen, a });

// THE ONE MOMENT of 25 and 29B: she waits, he has stopped
const WAIT = { chain: 0, lift: 0.035, u: 1 };          // chain shut, shoulders + head raised by .035 k, the boy's head all the way up

// ================================================================ FRAMES
export const FRAME = {
  run(s) {
    const R = CH.house("STAIRSDOWN", { t: s.t, lamp: [s.ph[0], s.ph[1], 620, 1] }), c = CC.descend({ u: s.u, ph: s.step, t: s.t, ...s.him });
    const j = miss("22", PP.carry({ view: "front", jess: { ...P("STAIRSDOWN", "jess22", s.jess), hands: { R: { pose: "phoneFront", at: s.ph, h: s.phH, ang: -8 } } }, toby: { x: 280, y: 1390, k: 265, head: "down", expr: "hide", ...s.toby }, t: s.t, light: lit(660, 1500, 0.4), rim: E.tv }));
    return push(s, R.back + R.mid + R.front + `<g transform="${CP.push(s.hs, c.at.nose, 0, s.hy)}">${c.svg}</g>` + j.front + phoneAt(j.at.phone, { side: "back", ring: 1, t: s.t }) + j.hands + R.light);
  },
  screen(s) {
    const [x, y, h] = s.ph ?? V.SCREEN.phone, R = CH.house("SCREEN", { t: s.t, dim: s.dim ?? 0, lamp: [x, y, 900, s.glow ?? 1] }), p = CR.phone({ x, y, h, ang: s.ang ?? -3, screen: s.screen, battery: s.batt, pic: s.pic, ring: s.ring ?? 0, t: s.t });
    return push(s, R.back + holdBack(p.at, h) + p.svg + (s.shut ? shut(p.at, s.shut) : "") + thumbOn(p.at, h, s) + R.light);
  },
  neck(s) {
    const R = CH.house("NECK", { t: s.t }), c = CC.neck({ t: s.t }), j = miss("23", PP.carry({ view: "front", jess: { ...P("NECK", "jess"), ...s.jess }, toby: { ...P("NECK", "toby"), head: "down", expr: "hide" }, t: s.t, light: lit(380, 1700, 0.35), rim: E.tv }));
    return push(s, R.back + c.behind + j.svg + c.hands + R.light + bead(needleLine(c.at.R.grip, 186, 420 * 0.85), s.bead));
  },
  wait(s) {
    const R = CH.house("DOORSIDE", { t: s.t, chain: s.chain, pull: s.pull, lamp: null }), k = R.at.chain;
    const j = miss("25", PP.carry({ view: "door", jess: { ...P("DOORSIDE", "jess", { dy: -s.lift * 430 }), ...s.jess, hands: { R: { at: [k[0] + s.fx, k[1] + s.fy], z: 0.95, pose: "button", aim: [-0.9, 0.1, 0.2], palm: "down" } } }, toby: { ...P("DOORSIDE", "toby"), u: WAIT.u, expr: "watch" }, t: s.t, light: { from: [1080, 1300], col: E.tv, a: 0.34 }, rim: E.tv }));
    return push(s, R.back + j.svg + R.front + R.light);
  },
  behind(s) {
    const R = CH.house("BEHIND", { t: s.t, chain: s.chain }), o = (s.come > 0 ? { R: { from: [270, 1230], at: [560 - 46 * s.come, 1330 + 22 * s.come], ang: -28 + 5 * s.come, pose: "pinch", bend: -1, hk: 1.05, flip: false, needleAng: -30 + 6 * s.come, needleLen: 0.62 } } : {}), c = CC.behind({ t: s.swing, ...o });
    const j = miss("29B", PP.carry({ view: "behind", jess: { ...P("BEHIND", "jess", { dy: -WAIT.lift * 370 }), t: 0 }, toby: { ...P("BEHIND", "toby"), u: WAIT.u, expr: "red", look: [-0.8, -0.05], ...s.toby }, t: s.t, rim: E.tv }));
    const bare = CC.behind({ t: s.swing, rim: null, ...o });
    return push(s, R.back + `<g transform="translate(${f1(-34 * s.come)} ${f1(-16 * s.come)})">${c.cape + c.legs + c.body + c.collar + c.head + c.hood}</g>` + j.svg + bare.armR + c.handR + R.light);
  },
  phoneUp(s) {
    const R = CH.house("PHONEUP", { t: s.t, lamp: [s.ph[0] - 40, s.ph[1], 640, s.glow] });
    const j = miss("19", PP.carry({ view: "front", jess: { ...P("PHONEUP", "jess"), ...s.jess, hands: { R: { pose: "phoneUp", at: s.ph, h: s.phH } } }, toby: { ...P("PHONEUP", "toby"), head: "down", expr: "hide" }, t: s.t, light: lit(900, 900, 0.3 * s.glow), rim: E.tv }));
    return push(s, R.back + j.front + phoneAt(j.at.phone, { screen: s.screen, battery: 0.02, pic: s.pic, t: s.t }) + j.hands + R.light);
  },
  walk(s) {
    const R = CH.house("STAIRSDOWN", { t: s.t, lamp: [s.ph[0] - 60, s.ph[1] + 60, 560, 1] }), c = CC.top({ ...P("STAIRSDOWN", "clown20"), tall: true, t: 0 });
    const j = miss("20", PP.carry({ view: "front", jess: { pose: "stairs", dir: "down", ...s.jess, hands: { R: { pose: "phoneUp", at: s.ph, h: s.phH } } }, toby: { head: "down", expr: "hide", ...s.toby }, t: s.t, light: lit(900, 900, 0.3), rim: E.tv }));
    return push(s, R.back + c.svg + R.mid + R.front + j.front + phoneAt(j.at.phone, { screen: "camera", battery: 0.02, pic: s.pic, t: s.t }) + j.hands + R.light);
  },
  door(s) {
    const R = CH.house("FRONTDOOR", { t: s.t, chain: s.chain, pull: s.pull, dim: s.dim, lamp: s.glow ? [s.ph[0], s.ph[1], 420, s.glow] : null }), k = R.at.chain;
    const j = miss("24", PP.carry({ view: "side", jess: { ...P("FRONTDOOR", "jess", s.off), ...s.jess, hands: { R: { at: [lerp(s.reach[0], k[0] + s.fx, s.on), lerp(s.reach[1], k[1] + s.fy, s.on)], z: 0.5, pose: "button", aim: [0.95, 0.1, 0], palm: "down" } } }, toby: { ...P("FRONTDOOR", "toby", s.off), head: "down", expr: "hide" }, t: s.t, light: lit(250, 1400, 0.35 * s.glow), rim: E.tv }));
    const h = j.at.handL, ph = CR.phone({ x: h[0] - 26, y: h[1] + 118, h: 300, ang: 12, screen: s.glow ? "camera" : null, battery: 0.01, pic: s.pic, t: s.t }).svg;
    const id = uid("s");   // the same picture once more, cut to her fingers: the phone lies between her hand and her leg
    if (!s.glow) return push(s, R.back + j.svg + R.light);
    return push(s, R.back + `<g id="${id}">${j.svg}</g>` + ph + clipTo(`M${f1(h[0] - 74)} ${f1(h[1])}a74 58 0 1 0 148 0a74 58 0 1 0 -148 0Z`, `<use href="#${id}"/>`) + R.light);
  },
  snow(s) {
    const R = HM.snow({ t: s.fall, police: s.police, open: s.open, tracks: s.tracks }), j = s.k ? miss("26", PP.carry({ view: "front", jess: { x: s.x, y: s.y, k: s.k, pose: "run", step: s.step, expr: "panic", talk: s.puffTalk }, toby: { x: s.x - 0.62 * s.k, y: s.y + 0.22 * s.k, k: 0.82 * s.k, u: 1, expr: "watch" }, t: s.t, rim: E.police })) : null;
    return push(s, R.back + (j ? j.svg + s.puffs.map(([a, i]) => puff(j.at.mouth, s.k, a, i)).join("") : "") + R.front + R.light);
  },
  lap(s) {
    const R = HM.home("ARMNEAR", { t: s.t }), l = miss("27", PP.lap({ jess: { ...P("ARMNEAR", "jess"), ...s.jess }, toby: { ...P("ARMNEAR", "toby"), ...s.toby }, t: s.t, light: WARM }));
    const p = s.police ? miss("27p", PP.person("police", { ...P("ARMNEAR", "police", s.poff), t: s.t, light: WARM, ...s.police })) : null, nd = s.needle && p ? threadNeedle(p.at.handL, s.needle, s.t) : "";
    return push(s, R.back + R.mid + (p ? p.front : "") + l.front + (s.phone ? phoneAt(l.at.phone, { t: s.t }) : "") + l.hands + R.front + (p ? nd + p.hands + (nd ? clipTo(`M-200 -200H${f1(p.at.handL[0] - 58)}V2100H-200Z`, nd) : "") : "") + R.light);
  },
  collar(s) { const R = HM.home("NEIWALL", { t: s.t }); return push(s, R.back + R.mid + PP.collarNeedle({ x: 430, y: 1150, k: 900, u: s.u, t: s.t }).svg + R.light); },
  wide(s) {
    const R = HM.home("ARMWIDE", { t: s.t, door: s.door }), p = s.police ? PP.person("police", { ...s.police, t: s.t, pose: "walk" }) : null, d = V.ARMWIDE.door;
    const l = miss("28B", PP.lap({ jess: { ...P("ARMWIDE", "jess"), ...s.jess }, toby: { ...P("ARMWIDE", "toby"), ...s.toby }, t: s.t, light: WARM }));
    return push(s, R.back + (p ? clipTo(`M${d[0]} ${d[1]}H${d[2]}V${d[3] + 400}H${s.edge}V${d[3]}H${s.edge}V${d[1]}Z`, p.svg) : "") + R.mid + l.front + (s.phone ? phoneAt(l.at.phone, { t: s.t }) : "") + l.hands + R.front + R.light);
  },
  boy(s) { const R = HM.home("NEIWALL", { t: s.t }); return push(s, R.back + R.mid + PP.person("toby", { pose: "bed", ...s.toby, t: s.t, light: WARM }).svg + R.light); },
  lids(s) {
    const R = HM.home("NEIWALL", { t: s.t }), e = V.NEIWALL.people.toby31, l = miss("31", PP.lap({ jess: { ...P("NEIWALL", "jess31"), ...s.jess, hands: { L: { at: [e[0] + s.hand[0], e[1] + s.hand[1]], z: 1.3, pose: "flat", palm: "away", aim: [0.8, 0.45, 0.1], pole: [-0.6, 0.8, 0.3], touch: "toby" } } }, toby: P("NEIWALL", "toby31", s.toby), t: s.t, light: WARM }));
    return push(s, R.back + R.mid + l.svg + R.light);
  },
  chair(s) {
    const R = HM.home("ARMCHAIR", { t: s.t, curtain: 0, aside: s.aside, prints: 1 - s.aside, split: true }), v = V.ARMCHAIR, e = lerp(466, 205, s.aside), c = s.aside > 0 ? clipTo(`M${f1(e)} -200H${f1(466 + 300 * ease(s.aside / 0.55))}V2100H${f1(lerp(e, 30, seg(s.aside, 0.35, 1)))}V1444H${f1(e)}Z`, CC.corner({ t: 0 }).svg) : "";   // seen only beside the cloth that hangs before him
    const l = miss("33", PP.lap({ jess: { ...P("ARMCHAIR", "jess", s.jess), seat: v.chair.seat }, toby: { ...P("ARMCHAIR", "toby"), expr: "asleep" }, t: s.t, light: WARM }));
    return push(s, R.back + c + R.curt + R.mid + l.svg + R.front + R.light);
  },
};

// ---------------------------------------------------------------- small things
// her hand round the big phone: fingers behind its left edge, the ball of the hand and the sleeve below right
const holdBack = (at, h) => { const [tl, , , bl] = [at.tl, at.tr, at.br, at.bl], L = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]), d = [(bl[0] - tl[0]) / L, (bl[1] - tl[1]) / L], ang = Math.atan2(d[1], d[0]) * 180 / Math.PI - 90; let s = "";
  [[0.47, 0.115, 0.05], [0.58, 0.125, 0.052], [0.69, 0.12, 0.052], [0.795, 0.1, 0.046]].forEach(([v, len, r], i) => { const X = tl[0] + (bl[0] - tl[0]) * v, Y = tl[1] + (bl[1] - tl[1]) * v, l = len * h * 0.42, w = r * h; s += `<g transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1(ang + 4 - i * 4)})">${inkd(`M${f1(l * 2)} ${f1(-w)}H${f1(-l + w)}C${f1(-l - w * 0.35)} ${f1(-w)} ${f1(-l - w * 0.35)} ${f1(w)} ${f1(-l + w)} ${f1(w)}H${f1(l * 2)}Z`, M.skin, 9)}${pth(`M${f1(l * 2)} ${f1(w * 0.25)}H${f1(-l + w * 0.2)}C${f1(-l + w * 0.1)} ${f1(w * 0.7)} ${f1(-l + w * 0.6)} ${f1(w * 0.86)} ${f1(-l + w)} ${f1(w * 0.88)}H${f1(l * 2)}Z`, M.skinS)}${ln(`M${f1(-l + w * 0.5)} ${f1(-w * 0.55)}H${f1(l * 0.2)}`, w * 0.16, M.skinL, 0.8)}</g>`; });
  return s; };
// her thumb: 0 rests on the right edge of the phone, 1 on the red button
const thumbOn = (at, h, s) => { const u = s.thumb ?? 0, a = [at.br[0] - 0.1 * h, at.br[1] - 0.22 * h], b = at.red; return PP.thumb({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) - 0.05 * h * Math.sin(Math.PI * u), k: 0.38 * h, press: s.press ?? 0, t: s.t }).svg; };
// the picture of a dying screen: it falls together to a line, then a point. u 0..1
const clipTo = (d, body) => { const id = uid("s"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
// what her phone sees while she runs: the dark floor of the hall, nothing else
// the picture of him on the phone, in the brighter colours of a camera that sees in the dark; back = the mood of the shot
const camPic = (o, back) => { CL.mood("tv"); const p = CC.phonePic({ tall: true, t: 0, ...o }); CL.mood(back); return p + `<rect x="-20" y="-20" width="580" height="1120" fill="${E.screen}" opacity=".13" style="mix-blend-mode:screen"/>`; };
const floorPic = (back) => { CL.mood("tv"); let s = `<rect x="-20" y="-20" width="580" height="1120" fill="${M.carpetD}"/>`; for (let i = 0; i < 7; i++) s += `<path d="M${-60 + i * 110} -20L${-190 + i * 150} 1110" stroke="${INK}" stroke-width="7" fill="none"/>`; s += `<path d="M-20 -20H560L330 420L-20 620Z" fill="${M.wallL}" opacity=".5"/><rect x="-20" y="-20" width="580" height="1120" fill="${E.screen}" opacity=".22"/>`; CL.mood(back); return s; };
function shut(at, u) { const a = clamp(u / 0.6), b = clamp((u - 0.6) / 0.4), h = lerp(1080, 16, a * a), w = lerp(540, 0, b * b), y = 540 - h / 2, x = 270 - w / 2; return `<g transform="${at.pic}"><path d="M62 0H478Q540 0 540 62V1018Q540 1080 478 1080H62Q0 1080 0 1018V62Q0 0 62 0Z${w > 1 ? `M${f1(x)} ${f1(y)}V${f1(y + h)}H${f1(x + w)}V${f1(y)}Z` : ""}" fill="${E.hole}" fill-rule="evenodd"/>${w > 1 ? pth(`M${f1(x)} ${f1(y)}H${f1(x + w)}V${f1(y + h)}H${f1(x)}Z`, E.screenL, 0.25 + 0.75 * a) : ""}</g>`; }
// a breath in the cold: a = its age 0..1
const puff = (m, k, a, i) => { if (a <= 0 || a >= 1) return ""; const r = k * lerp(0.08, 0.3, Math.sqrt(a)), x = m[0] + k * (0.24 + 0.75 * a), y = m[1] + k * (0.04 - 0.22 * a); let d = ""; for (let j = 0; j < 4; j++) { const q = j / 4 * 6.283 + i, z = r * (0.52 + 0.2 * rnd(i, j)), X = x + Math.cos(q) * r * 0.55, Y = y + Math.sin(q) * r * 0.36; d += `M${f1(X - z)} ${f1(Y)}a${f1(z)} ${f1(z * 0.8)} 0 1 0 ${f1(2 * z)} 0a${f1(z)} ${f1(z * 0.8)} 0 1 0 ${f1(-2 * z)} 0Z`; } return pth(d, M.snowL, 0.55 * (1 - a) * Math.min(1, a * 8)); };
// the long needle in the policeman's fingers, the black thread hangs from it
const threadNeedle = (g, o, t) => CR.needleProp({ x: g[0] + 20, y: g[1] - 6, len: o.len, w: 17, ang: o.ang, thread: [[g[0] - 10, g[1] + 110], [g[0] - 14 + 5 * hz(t, 0.6), g[1] + 220], [g[0] - 34 + 9 * hz(t, 0.6, -0.6), g[1] + 330]] }).svg;

// one bead of light runs along the needle
const needleLine = (g, ang, len) => { const a = ang * Math.PI / 180, l = len * 0.72, e = [g[0] - Math.cos(a) * l * 0.28, g[1] - Math.sin(a) * l * 0.28]; return (u) => [e[0] + Math.cos(a) * l * u, e[1] + Math.sin(a) * l * u]; };
const bead = (at, u) => { if (u == null || u <= 0 || u >= 1) return ""; const [x, y] = at(lerp(0.42, 1, u)), r = 13 * Math.sin(Math.PI * u) + 4; return pth(`M${f1(x - r * 2.2)} ${f1(y)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y - r * 2.2)}Q${f1(x)} ${f1(y)} ${f1(x + r * 2.2)} ${f1(y)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y + r * 2.2)}Q${f1(x)} ${f1(y)} ${f1(x - r * 2.2)} ${f1(y)}Z`, E.glint); };

// 22: both arms reach down toward her in turn; the right glove (screen left) carries the needle, point toward her
function arms22(u, ph) { const e = u * u * (1.6 - 0.6 * u), a = V.STAIRSDOWN.people.clown20, b = V.STAIRSDOWN.people.clown22, k = lerp(a[2], b[2], e), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), w = Math.sin(ph * Math.PI);
  return { L: { at: [x - k * (1.3 + 0.2 * w), y + k * (1.45 + 0.42 * w)], ang: 104, pose: "pinch", bend: -1, needleAng: 62, needleLen: 0.8 }, R: { at: [x + k * (1.42 - 0.2 * w), y + k * (1.35 - 0.42 * w)], ang: 74, pose: "reach", bend: 1 } }; }

// ================================================================ STATES
export function stateOf(n, t, x) {
  const s = x.s, b = { t }; switch (n) {
    case 19: {
      const wl = x.word("L19", "phone"), wk = wl - x.t0, up = seg(s, 0.22, 0.68), cam = t >= wl, settle = 10 * hump(s, 0.62, 0.98);
      return { f: "phoneUp", ...b, ph: [lerp(740, 800, up), lerp(1690, 960, up) - settle + 2.5 * hz(t, 0.9)], phH: lerp(620, 760, up), glow: cam ? 1 : 0.4 + 0.25 * up, screen: cam ? "camera" : "home", pic: cam ? camPic({ k: 118, y: 400 }, x.mood) : "", z: 1 + 0.03 * lin(s, 0, x.d), at: [700, 980],
        jess: { expr: ex(s, [[0, "stare"], [0.55, "ask"], [wk + 0.08, "focus"]], 0.22), look: tk(s, [[0, [0, 0.4]], [0.3, [0.5, 0.7]], [0.8, [0.9, 0.05]]]), headYaw: tk(s, [[0, -4], [0.25, -4], [0.75, 18]]), roll: tk(s, [[0.2, 0], [0.8, -3]]), talk: 0.32 * hump(s, wk + 0.55, wk + 1.15), dy: 0 } };
    }
    case 20: {
      const n = Math.min(4, s / 0.55), i = Math.floor(n), g = i + ease(clamp((n - i) * 1.25)), q = g / 4, y = lerp(860, 1010, q) + 9 * Math.exp(-(n - i) * 5) * (i ? 1 : 0), k = lerp(262, 318, q), X = 398 + 9 * hz(n / 2, 1), sm = x.d - 0.75;
      return { f: "walk", ...b, ph: [X + 1.16 * k, y - 0.5 * k + 5 * hz(n, 1)], phH: 1.22 * k, pic: camPic({ k: lerp(118, 66, q), y: lerp(400, 440, q) }, x.mood), jess: { x: X, y, k, step: n / 2 + 0.05, expr: ex(s, [[0, "focus"], [sm, "almostSmile", 0.35]]), look: tk(s, [[0, [0.85, 0]], [sm, [0.85, 0]], [sm + 0.3, [0.6, 0.1]]]), headYaw: 14 }, toby: { x: X - 0.6 * k, y: y + 0.36 * k, k: 0.81 * k } };
    }
    case 21: {
      const w = x.word("L20", "called"), call = t >= w, r = t - w, burst = call ? (r % 0.62 < 0.42 ? 1 : 0.15) : 0;
      return { f: "screen", ...b, screen: call ? "call" : "camera", batt: 0.02, ring: burst, pic: call ? "" : camPic({ k: 62, y: 445 }, x.mood), dx: 3 * burst * hz(t, 24), thumb: call ? 0.16 * seg(t, x.t1 - 0.45, x.t1 - 0.2) + 0.05 * hz(t, 6) * seg(t, x.t1 - 0.45, x.t1 - 0.3) : 0, z: 1 + 0.05 * lin(s, 0, x.d) };
    }
    case 24: {
      const q = t - x.f0, L = x.f1 - x.f0;
      if (x.framing === "B") { const c = lin(q, 0.35, 0.66), off = c >= 1; return { f: "screen", ...b, ph: [540, 960, 980], ang: 9 + 1.5 * hz(t, 1.1), screen: off ? null : "camera", batt: hz(t, 3) > 0 ? 0.01 : 0.001, pic: floorPic(x.mood), shut: c, glow: Math.max(0, 1 - c * 1.2), dim: 0.55 * c, dx: 5 * hz(t, 3.1), dy: 5 * hz(t, 3.7) }; }
      if (x.framing === "C") { const br = seg(q, L - 0.45, L - 0.1); return { f: "door", ...b, off: { dy: -11 * br }, chain: 0.5, pull: 1, dim: 0.5, glow: 0, pic: "", on: 1, reach: [0, 0], fx: 7 * hz(t, 5.3) * (1 - br), fy: 6 * hz(t, 6.1, 1) * (1 - br), jess: { expr: "panic", look: [0.7, 0.4], talk: 0.25 * (1 - br), bow: 4, shake: 0.5 }, z: 1.06, at: [560, 1000] }; }
      const run = 1 - ease(lin(q, 0, 0.3)), J = [0.78, 0.96, 1.13].reduce((a, c) => a + hump(q, c, c + 0.14), 0), on = seg(q, 0.12, 0.36);
      return { f: "door", ...b, off: { dx: -460 * run, dy: -16 * Math.abs(hz(q, 2.4)) * Math.min(1, run * 4) }, chain: 0.5 * seg(q, 0.42, 0.68), pull: 0.4 + 0.6 * J, dim: 0, glow: 1, pic: floorPic(x.mood), ph: [250, 1330], on, reach: [700 - 460 * run, 1190], fx: -24 * J, fy: 6 * J, dx: -4 * J + 7 * hump(q, 0.26, 0.4),
        jess: { expr: "panic", look: [0.75, 0.35], bow: 6 + 8 * run - 3 * J, talk: 0.3 + 0.2 * J }, z: 1.02, at: [560, 1000] };
    }
    case 26: {
      const u = lin(s, 0.1, x.d), e = Math.pow(u, 0.78), k = 88 * Math.pow(4.7, e), v = (k - 88) / (414 - 88), stp = s * 1.75, lift = Math.abs(hz(stp, 1)) * 0.1 * k;
      return { f: "snow", ...b, fall: s + 4.4, open: seg(s, 0, 0.18), police: 0.05 + s * 0.72, tracks: Math.min(1, v * 1.1), k: s < 0.06 ? 0 : k, x: 540 + 22 * v + 0.05 * k * hz(stp, 1), y: lerp(712, 985, Math.pow(v, 0.55)) - lift, step: stp, puffTalk: 0.3, puffs: [0, 1, 2, 3].map((i) => [(s - 0.35 - i * 0.4) / 0.62, i]), dx: 4 * hz(stp, 1) * v, dy: 5 * hz(stp, 2) * v };
    }
    case 27: {
      const w = (i) => x.word("L22", i), but = w(5), cut = w(8), end = x.voEnd("L22");
      if (t >= cut) return { f: "collar", ...b, u: 0.12 + 0.88 * lin(t, cut + 0.05, x.t1 - 0.3), z: 1 + 0.03 * lin(t, cut, x.t1), at: [560, 1100] };
      const r = seg(t, but - 0.2, cut + 0.05);
      return { f: "lap", ...b, z: 1 + 0.02 * lin(s, 0, 2), jess: { blink: t > but - 0.25 ? 0 : undefined, expr: ex(t, [[x.t0, "relief"], [but - 0.1, "puzzled"]]), look: tk(t, [[x.t0, [0.8, -0.5]], [but, [0.8, -0.4]], [cut, [0.75, 0.5]]]), headYaw: tk(t, [[x.t0, 20], [but, 20], [cut, 10]]), roll: -3 }, toby: { expr: "tired" }, poff: { dy: 6 * hz(t, 0.5) },
        police: { yaw: -48, headYaw: -52, pitch: lerp(10, 15, r), bow: lerp(9, 13, r), lean: -8, expr: ex(t, [[x.t0, "kind"], [but, "puzzled"]]), talk: x.talk("L22", t), look: tk(t, [[x.t0, [-0.8, 0.3]], [but, [-0.8, 0.3]], [but + 0.2, [-0.5, 0.75]]]), hands: { L: { at: [lerp(690, 610, r), lerp(1470, 1240, r)], z: 0.9, pose: "rest", palm: "down", aim: [-1, lerp(0.35, 0.05, r), 0.1] }, R: { at: [930, 1500], z: 0.7, pose: "grip", aim: [-0.8, 0.4, 0.2], cap: true } } } };
    }
    case 28: {
      const q = t - x.f0;
      if (x.framing === "A") { const go = ease(lin(q, 0.35, 1.25)), w = x.word("L23", "phone"); return { f: "lap", ...b, phone: true, z: 1.02 + 0.02 * lin(s, 0, 2), needle: { len: 330, ang: 171 },
        jess: { expr: "puzzled", talk: x.talk("L23", t), look: tk(t, [[x.t0, [0.95, 0.1]], [x.t0 + 0.25, [0.95, 0.1]], [w, [0.45, 0.95]], [w + 0.5, [0.45, 0.95]], [w + 0.7, [0.9, 0]]]), headYaw: 14, pitch: tk(t, [[x.t0 + 0.2, 3], [w, 12], [w + 0.5, 12], [w + 0.75, 3]]), hands: { R: { pose: "phoneFront", at: [640, 1420], h: 290, ang: -8 } } }, toby: { expr: "watch", look: [0.7, -0.6] },
        poff: { dx: 640 * go, dy: -90 * ease(lin(q, 0.1, 0.8)) }, police: { yaw: lerp(-48, 30, seg(q, 0.3, 0.8)), headYaw: lerp(-46, 34, seg(q, 0.25, 0.7)), pitch: lerp(14, 4, seg(q, 0.1, 0.6)), bow: lerp(12, 0, seg(q, 0.1, 0.7)), lean: lerp(-8, 0, seg(q, 0.1, 0.7)), expr: "puzzled", look: [-0.6, 0.75], hands: { L: { at: [745 + 640 * go, 1300 - 40 * seg(q, 0, 0.5)], z: 0.9, pose: "rest", palm: "down", aim: [-1, -0.12, 0.1] }, R: { at: [950 + 640 * go, 1500 - 60 * go], z: 0.6, pose: "grip", aim: [-0.8, 0.4, 0.2], cap: true } } } }; }
      const out = lin(q, 0, 0.95), dr = lin(t, x.f0, x.f1);
      return { f: "wide", ...b, door: lerp(0.8, 0.12, seg(q, 0.7, 1.15)), edge: 820 + 200 * seg(q, 0.62, 0.95), phone: true, police: q > 0.96 ? null : { x: lerp(872, 912, out), y: lerp(600, 508, out), k: lerp(110, 54, out), yaw: 172, step: q * 1.15 }, dx: 30 * ease(dr), z: lerp(1.05, 1.34, ease(lin(q, 0.55, x.f1 - x.f0 + 0.3))), at: [330, 1010],
        jess: { expr: "puzzled", talk: x.talk("L23", t), look: tk(q, [[0.3, [0.7, 0]], [0.8, [0.3, 0.9]]]), pitch: tk(q, [[0.3, 2], [0.8, 11]]), headYaw: tk(q, [[0.3, 20], [0.8, 8]]), hands: { R: { pose: "phoneFront", at: [662, 1335], h: 135, ang: -8 } } }, toby: { expr: "watch", look: [0.7, -0.8] } };
    }
    case 30: {
      const L = (a, z) => z * (seg(s, a, a + 0.38) - seg(s, a + 0.42, a + 0.58)), sink = L(0.08, 1) + L(1.35, 1), T = x.talk("L25", t), up = seg(s, 0.4, 0.75) * (1 - seg(s, 1.3, 1.6));
      return { f: "boy", ...b, z: 1 + 0.03 * lin(s, 0, x.d), toby: { ...P("NEIWALL", "toby30", { dy: 34 * sink, dx: -8 * sink }), expr: "tired", lids: clamp(0.25 + 0.6 * sink - 0.2 * up), pitch: 14 * sink - 9 * up, roll: 9 * sink + 3 * hz(s, 0.45), yaw: 4, headYaw: lerp(4, -22, up), look: [-0.7 * up, -0.75 * up + 0.4 * sink], talk: T } };
    }
    case 31: {
      const ey = x.word("L26", "eyes."), nw = x.word("L26", "looking"), a = ey ?? x.t0 + 0.5, h = seg(t, a - 0.12, a + 0.4), back = seg(t, a + 0.5, a + 0.95), sl = seg(t, a + 0.45, a + 1.05), up = seg(t, nw - 0.08, nw + 0.4);
      return { f: "lids", ...b, hand: [-45 - 66 * back, lerp(-66, 62, h) + 218 * back], z: 1.2 + 0.04 * lin(s, 0, x.d), at: [540, 860],
        jess: { expr: ex(t, [[x.t0, "tears"], [a - 0.35, "tender", 0.4], [nw, "stare", 0.4]]), tear: 0.4 + 0.6 * seg(s, 0.3, 1.8), talk: x.talk("L26", t), headYaw: lerp(26, 4, up), pitch: lerp(14, -3, up), look: mixV([0.6, 0.8], [0.1, -0.1], up) },
        toby: { expr: ex(t, [[x.t0, "tired"], [a + 0.35, "asleep", 0.4]]), lids: Math.max(0.35, clamp(0.35 + 0.8 * h)), dy: 10 * sl, roll: lerp(8, 15, sl), pitch: 6 * sl } };
    }
    case 32: {
      const K = [[0.3, 0], [0.5, 1], [1.0, 1], [1.2, 2], [1.7, 2], [1.98, 3], [2.55, 3], [2.95, 4]], G = (v) => tk(s, K.map(([a, i]) => [a, v[i]]));
      return { f: "chair", ...b, aside: 0, jess: { expr: ex(s, [[0, "stare"], [2.55, "sleepy", 0.4]]), lids: 0.12 * seg(s, 2.6, 3), headYaw: G([0, 38, 14, -52, 0]), look: G([[0, 0], [0.8, -0.3], [0.5, 0.35], [-0.9, -0.25], [0, 0]]), pitch: G([2, -2, 3, -3, 2]), roll: G([0, 2, 0, -3, 0]) } };
    }
    case 33: {
      const ey = x.word("L28", "eyes"), sec = x.word("L28", "second.") + 0.12, op = sec + 0.12 + 0.25;
      return { f: "chair", ...b, z: lerp(1, 1.05, lin(t, x.f0, x.f1)), at: [520, 860], aside: seg(t, op, op + 0.5),
        jess: { expr: "sleepy", lids: tk(t, [[x.t0 + 0.2, 0.12], [x.t0 + 0.5, 0.5], [x.t0 + 0.62, 0.5], [x.t0 + 0.85, 0.1], [ey - 0.12, 0.1], [ey + 0.12, 0.85], [ey + 0.22, 0.85], [ey + 0.4, 0.55], [sec - 0.05, 0.6], [sec + 0.12, 1]]), headYaw: tk(t, [[x.t0, 0], [sec, -3], [sec + 0.6, -7]]), dy: 20 * seg(t, sec - 0.2, sec + 0.7), pitch: tk(t, [[x.t0, 2], [ey, 5], [sec + 0.7, 13]]), roll: tk(t, [[sec - 0.2, 0], [sec + 0.7, -5]]), look: [0.05, 0.1] } };
    }
    case 22: {
      // 11 landings, one leg after the other: a foot lands when ph = n + .5
      const last = x.squeaks.at(-1) ?? x.t1 - 0.2, bend = seg(t, last - 0.05, x.t1 + 0.05), u = lin(t, x.t0, last), step = Math.max(0, x.steps - 1) + (x.steps ? x.stepU : 0) + 0.5, air = x.steps && x.steps < x.squeaks.length ? Math.sin(Math.PI * x.stepU) : 0, g = 0.35 + 0.65 * u;
      const since = x.steps ? t - x.squeaks[x.steps - 1] : 9, hit = Math.exp(-since * 16) * g;
      const st = s / 0.62, jk = 1 + 0.05 * lin(s, 0, x.d);
      return { f: "run", ...b, u, step, hs: 1 + 0.22 * u ** 3 + 0.12 * bend, hy: -air * 34 * g + 50 * bend, him: { ...arms22(u, step), pitch: 10 + 6 * bend }, dx: 7 * hit * (x.steps % 2 ? 1 : -1), dy: 12 * hit, z: 1.03, at: [540, 1100],
        ph: [690 + 3 * hz(t, 1.6), 1545 + 8 * hz(st, 1)], phH: 330, jess: { pose: "stairs", dir: "down", step: st / 2, kk: jk, expr: ex(s, [[0, "stopped"], [0.35, "panic"]]), look: [0.35, 0.95], pitch: 16, headYaw: 10 }, toby: {} };
    }
    case 23: {
      if (x.framing === "B") { const q = t - x.f0; return { f: "neck", ...b, t: x.f0, z: 1 + 0.04 * lin(t, x.f0, x.f1), at: [600, 1050], jess: { expr: "terror", look: [0.95, 0.25], idle: 0, headYaw: 4, lids: 0.12 * hump(q, 0.95, 1.2) }, bead: lin(q, 0.35, 0.95) }; }
      const q = t - x.f0, cam = q >= 0.35; return { f: "screen", ...b, screen: cam ? "camera" : "call", batt: cam && hz(t, 2.2) > 0.4 ? 0.001 : 0.01, ring: cam ? 0 : 1, pic: cam ? camPic({ near: true, t: x.f0 }, x.mood) : "", thumb: cam ? 1 - seg(q, 0.38, 0.62) : seg(q, 0, 0.15), press: seg(q, 0.13, 0.22) * (1 - seg(q, 0.32, 0.4)), z: 1 + 0.03 * lin(t, x.f0, x.f1) };
    }
    case 25: {
      const sq = x.squeaks[0] ?? x.t0 + 0.3, end = x.t1, a = t - sq, live = 1 - seg(t, x.t0 + 0.1, sq + 0.45), cl = seg(a, 0, 0.1), open = seg(t, end - 0.4, end - 0.06);
      return { f: "wait", ...b, chain: 0.6 * open, pull: lerp(1, 0.5, seg(a, 0.4, 0.8)) * (1 - open), fx: 9 * live * hz(t, 4.3), fy: 7 * live * hz(t, 5.1, 1), lift: WAIT.lift + 0.02 * hump(a, 0, 0.7), z: 1 + 0.04 * lin(s, 0, x.d), at: [600, 960],
        jess: { expr: ex(t, [[x.t0, { name: "eyesShut", press: 0.2, bi: 0.02, bo: 0, ba: 0, ms: -0.2, mo: 0.02 }], [sq, { name: "eyesShut", press: 1.3, kn: 0.9 }, 0.09], [sq + 0.75, "eyesShut", 0.4], [x.voEnd("L21") + 0.12, { name: "eyesShut", shut: 0.74, open: 0.9, lx: 0.7 }, 0.12]]), shake: 0.5 * seg(a, 0, 0.3), roll: 2 * cl } };
    }
    case 29: {
      if (x.framing !== "B") return { f: "boy", ...b, z: 1 + 0.03 * lin(t, x.f0, x.f1), toby: { ...P("NEIWALL", "toby"), expr: "red", red: 0.9, talk: x.talk("L24", t), yaw: 4, headYaw: 6, pitch: 2, look: tk(s, [[0, [0.5, -0.35]], [0.45, [0.5, -0.35]], [0.62, [0, 0]]]), roll: tk(s, [[0, -3], [1.1, 1]]) } };
      const q = t - x.f0, stop = x.squeaks[0] ?? x.f0 + 0.1, w = clamp((stop - t) / Math.max(0.03, stop - x.f0));
      return { f: "behind", ...b, chain: WAIT.chain, come: w, swing: x.f0 + (t < stop ? t - x.f0 : 0.1 + 0.8 * (1 - Math.exp(-(t - stop) * 3.2))), z: 1 + 0.06 * lin(t, x.f0, x.f1), at: [450, 830], toby: { shake: 0.4, tear: 0.4 + 0.6 * seg(q, 0.7, 1.9) } };
    }
  }
  return null;
}

export const HAS = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33];
export function draw(shot, t, x) { PP.resetIds(); const s = stateOf(shot, t, x); return s ? FRAME[s.f](s) : ""; }
