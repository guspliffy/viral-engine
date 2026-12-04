// The Changeling board, PART 3: shots 25-35 (76.32-109.84 at 1x; posted 70.67-101.70). Typed from SHOT-SPEC.md part 3; numbers are the spec's, nothing chosen here.
// Shot object contract + the kit K: header of cg.mjs. Every shot fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// Libs used for real (M1-M10 landed): M7 halfDoor lower, M9 CP.held heat ladder, M10 at.coals, D1 CC.bonnetOnFloor, doorstep baby + handDown (people USAGE header).
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
import * as CC from "../../../../tools/svg2d/lib/legend-changeling-creature.mjs";
import * as CSO from "../../../../tools/svg2d/lib/legend-changeling-sets-out.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
import { surface, plantFeet, stopAt } from "../../../../tools/svg2d/lib/contacts.mjs";

export const shots = [];
const push = (s) => shots.push(s);
const cap = (x, y, width, ph) => ({ x, y, width, ...(ph ? { ph } : {}) });
const BC = { x: 508, y: 1862, k: 17.4 };   // cradleNight close-view cradle anchor (as part 1: the combined-sheets literal)
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- helpers (as part 1: a figure from an explicit pose, face registered)
const headFace = (K, who, light, p, a) => { const ch = who === "wise" ? CP.wise({ light, t: K.T }) : CP.mother({ light, t: K.T }); const j = CP.joints(ch, p, a).Jp; K.face(j.head[0], j.head[1], 13 * a.u); };
function person(K, name, light, a, { po = {}, edit, holds = [], pose, held = true, face = true, who = "mother", owner } = {}) {
  const p = pose ?? CP.pose(who, name, K.T, po); if (edit) edit(p);
  if (face) headFace(K, who, light, p, a);
  return K.fig(who, name, light, { x: a.x, y: a.y, u: a.u, yaw: a.yaw, pose: p, held, holds, owner });
}
// a pose's `at`/`o` hands converted to the px of their solved grips so mixPose can lerp them
function toPx(K, p, light, a) {
  const ch = CP.mother({ light, t: K.T }), Jp = CP.joints(ch, p, a).Jp, q = JSON.parse(JSON.stringify(p));
  for (const S of ["L", "R"]) { const h = q.hands?.[S]; if (h && (h.at || h.o) && !h.px) { h.px = Jp["grip" + S].slice(); delete h.at; delete h.o; } }
  return q;
}
const babyFaceBC = (K, c) => K.face(c.x, c.y - 46 * c.k, 6.8 * c.k);   // the real baby's head (CP.baby head rx 50, k = c.k / 6.9)

// ====================================================================== SHOT 25
const P25 = "Now she knew.|And it knew|she knew.";
push({ id: "25", at: 76.32, end: 80.40, cap: cap(540, 300, 900, P25),
  cam: (u, x) => { const w = x.K.E(u / 4.08); return { z: 1 + 0.20 * w, cx: 540 - 20 * w, cy: 960 - 100 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, rise = E((u - 0.5) / 0.5);
    const headRot = 8 * E((u - 1.71) / (2.2 - 1.71)), g = E(u / 0.6);   // Sol P3 item 1: it OPENS on the grin (24b ends on one) and the grin widens into the knowing smirk over 0.6 s: no frown, no 1-frame change
    K.face(640, 695, 125);
    return CS.view("hearthCradle", T, { light: "IR", threat: 0.7, candle: 0.6, thread: false,
      cradleIn: () => K.clipY("cl25", 1247, CC.changeling({ x: 640, y: 695, k: 1.20, pose: "sit_up", face: "grin", grinUp: 9 * g, talk: 0.16 * g, headRot, eyeLook: [-0.7, -0.1], light: "fire", t: T })),
      people: () => person(K, "stand", "IR", { x: MOM25X, y: 2500 - 4 * rise, u: 12.5, yaw: 135 }, { edit: (p) => { p.pitch = (p.pitch ?? 0) - 2 * rise; p.head = { ...p.head, yaw: HEAD25 }; } }) }).svg;
  } });
const MOM25X = 235;   // Sol P3 P1: her head fully in frame (was x 150: 24 % of the face circle left of the frame)
const HEAD25 = 0;   // head yaw toward the cradle: set from the still (see NOTES)

// ====================================================================== SHOT 26
const P26 = "Its mouth opened|wider than|a baby's ever could.";
// Sol P3 items 2 + 3: crouch (u 1.55-1.75: it sinks, hands out to the rim), then ONE eased leap arc u 1.75-2.75 (body rotates into the stretched pose, hands first, limbs trailing,
// growing toward the camera) out of the left frame edge: the cradle is empty for 0.15 s only (u 2.75-2.90); shot 27 opens on her falling back.
push({ id: "26", at: 80.40, end: 83.30, cap: cap(540, 1650, 900, P26),
  cam: (u, x) => { const E = x.K.E, w = E(u / 1.6); return { z: 1.20 + 0.15 * w, cx: 630 + 10 * w, cy: 800 - 20 * w + (u >= 1.77 && u < 1.77 + 4 / 30 ? 12 : 0) }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, jaw = E((u - 0.1) / 1.2), base = { x: 640, y: 695, flip: -1, eyeLook: [0.7, 0], light: "fire", t: T };
    const cr = E((u - 1.45) / 0.3), s = Math.min(1, Math.max(0, (u - 1.75) / 1.0)), es = E(s), inCradle = u < 2.0, out = u >= 1.75, fade = E((u - 1.75) / 0.25);   // FIX-D2 3: crouch 0.3 s, rise (leap blend) 0.3 s, and the cradle-clipped copy fades into the free one over 0.25 s (no one-frame swap)
    let o;
    if (!out) o = { ...base, k: 1.2, pose: "sit_up", face: "jaw", jaw, crouch: cr, dy: 34 * cr };
    else { const lw = E((u - 1.75) / 0.30); o = { ...base, k: 1.2 + 0.9 * es, pose: "lunge_air", leap: lw, face: "jaw", jaw: 1, fingers: "fan", fan: E((u - 1.8) / 0.2), dx: 34 + 470 * es ** 2.2, dy: 34 - 34 * lw - 300 * Math.sin(Math.PI * Math.min(1, s * 1.15)) * 0.4 + 120 * es * es, hem: -10 * lw }; }
    const k = o.k, fx = base.x - (o.dx ?? 0) * k, fy = base.y + (o.dy ?? 0) * k;
    K.face(fx - 30, fy + (o.pose === "lunge_air" ? 40 : 0), 125);
    const ch = CC.changeling(o);
    return CS.view("hearthCradle", T, { light: "IR", threat: 0.9, candle: 0.6, thread: false,
      cradleIn: () => (inCradle ? K.clipY("cl26", 1247, ch) : ""),
      people: () => (out ? (fade < 1 ? `<g opacity="${fade.toFixed(3)}">${ch}</g>` : ch) : "") }).svg;
  } });

// ====================================================================== SHOTS 27 / 28 / 29a: the mother on the hob, the crawler, the iron
// seated_hob = the dedicated figure of the people USAGE header (I9): at.x = the hip (the seat), at.y = the floor, u 6.8, po { seat 38 (the hearthIron hob), reach / wrist (u, figure space), tremble }.
const HOB = { x: 880, y: 1452, u: 6.8, seat: 38 };   // spec: hip x 880 (pelvis x), floor y 1452 (feet); u + seat from the header
const COALS = () => CS.view("hearthIron", 0, {}).at.coals;
const IRONP = [520, 965];   // spec: held point, pivot = (520, 965)
const lerp2 = (A, B, w) => [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w];
// the grip point of the hob figure's R hand, read from CP.held's own placement (no logging: this is a probe)
const gripOf = (ch, p, a) => { const sv = globalThis.__PROPLOG; globalThis.__PROPLOG = null; const s = CP.held(ch, p, a, { kind: "scissors", hand: "R", rot: -90, open: 39 }); globalThis.__PROPLOG = sv; const m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(s); return [+m[1], +m[2]]; };
// the iron's key points (pivot + two tips): blades point screen-left at rot -90, open 39 deg, 17 u + 6 u offset
const ironTips = (g, u) => { const c = Math.cos(19.5 * D2R), s = Math.sin(19.5 * D2R), L = (6 + 17 * c) * u, V = 17 * s * u; return [[g[0], g[1]], [g[0] - L, g[1] - V], [g[0] - L, g[1] + V]]; };
// crawler: position X (burst-shaped travel 150 -> 245 over u 0-0.9) and its pose keys (u in shot-27 time)
// Sol P3 item 4: a real crawl cycle (period 1.1 s: the near / far arm alternate, the head rolls, the body bobs) while it advances 150 -> 245 over shot 27 + 0.35 s of 28a; it stops MID-STRIDE (arm phase 0.6) and holds.
const CRAWL_END = 4.23;   // shot-27 time at which it stops (28a u 0.35)
function crawler(K, u27, o = {}) {
  const T = K.T, tm = Math.min(u27, CRAWL_END), r = tm / CRAWL_END, X = 150 + 95 * (1 - (1 - r) ** 1.4), c = Math.sin(2 * Math.PI * tm / 1.1);
  const stop = u27 > CRAWL_END ? K.E((u27 - CRAWL_END) / 0.15) : 0, ph = c * (1 - stop) + 0.6 * stop;
  return { x: X, y: 1166, k: 0.69, flip: -1, pose: "crawl", face: "jaw", jaw: 0.8, fingers: "open", fan: 0.3, armPhase: ph, headRot: -3 + 4 * ph * (1 - stop), dy: -9 * Math.abs(Math.sin(Math.PI * tm / 1.1)) * (1 - stop), light: "iron", ironSide: 1, t: T };
}
const aliveCrawler = (K, c) => {   // living-body points of the crawler (head, belly, both hands), page px
  const X = (px, py) => [c.x - px * c.k, c.y + py * c.k];
  [[40, 110], [-60, 300], [150, 440], [-150, 440]].forEach(([px, py]) => { const q = X(px, py); K.alive(q[0], q[1]); });
};
// the mother on the hob at shot-27 time u (shot 28 = 3.88 + u28): { p, a, ch, g (R grip), held }
function hobMother(K, u, cfg = {}) {
  const T = K.T, E = K.E, ch = CP.mother({ light: "IR", t: T }), C = COALS(), C0 = [C.x, C.y];
  const fl = 1 - E(u / 0.4), a = { x: cfg.x ?? HOB.x, y: HOB.y - 9 * HOB.u * fl, u: HOB.u, owner: "mother-hob", rot: 12 * fl };   // Sol P3 item 3: u 0-0.4 she is still falling back into the hob (drops 9 u, leans back 12 deg, eased)
  const wr = u < 1.0 ? 0 : 1.15 * E((u - 1.0) / 0.6);   // Sol P3 item 5: u 1.0-1.6 the apron is bunched and wrapped round the right fist (kept in every later shot)
  const mk = (o) => { const q = CP.pose("mother", "seated_hob", T, { seat: HOB.seat, tremble: cfg.tremble ? 1.2 : 0, expr: cfg.expr ? cfg.expr(u) : {}, ...o }); if (wr > 0.02) q.hob.wrap = wr; return q; };
  const g0 = gripOf(ch, mk({}), a), lap = gripOf(ch, mk({ reach: 0 }), a);
  let g = g0;
  if (u >= 0.5) g = lerp2(g0, lap, E((u - 0.5) / 0.5));
  if (u >= 1.8) g = lerp2(lap, C0, E((u - 1.8) / 0.6));   // FIX-D2 6: 0.6 s (was 0.4 s) so the hand does not snap to the coals
  if (u >= 2.45) g = lerp2(C0, IRONP, E((u - 2.45) / 0.55));
  let p = mk({});
  if (u >= 0.5) {   // solve the wrist (u, figure space) so the grip lands on g
    let w = [(g[0] - a.x) / a.u - 6, (g[1] - a.y) / a.u];
    for (let i = 0; i < 4; i++) { const gr = gripOf(ch, mk({ wrist: w }), a); w = [w[0] + (g[0] - gr[0]) / a.u, w[1] + (g[1] - gr[1]) / a.u]; }
    p = mk({ wrist: w });
  }
  // looks: down at the changeling, at the coals u 1.8-2.45, back at it
  const toC = E((u - 1.8) / 0.2) * (1 - E((u - 2.45) / 0.25));
  p.head = { ...p.head, nod: p.head.nod - 8 * toC }; p.expr = { ...p.expr, lookY: 0.9 - 0.8 * toC };
  return { p, a, ch, C0, g: gripOf(ch, p, a), held: u >= 2.45 };
}
// the hob figure's head centre (page px), from the lib's Q() mapping (ref px 768, 634 at 6.8 px per u, seat dy)
const hobHead = (a, seat) => [a.x + (768 - 840) * 1.1477 / 6.8 * a.u, a.y + ((634 - 1290) * 1.1477 / 6.8 + (47.3 - seat)) * a.u];
// draws the mother + the iron (lying at C0 until the grab, then in her hand); returns { svg, ironAt }
function hobDraw(K, u, cfg = {}) {
  const m = hobMother(K, u, cfg), heat = cfg.heat, tl = cfg.tl ?? 0, hh = hobHead(m.a, HOB.seat), hold = { kind: "scissors", hand: "R", open: 39, rot: -90, heat, tl };
  K.face(hh[0], hh[1], 13 * HOB.u);
  const fig = CP.drawFigure(m.ch, m.p, m.a);
  const svg = m.held ? fig + CP.held(m.ch, m.p, m.a, hold) : CP.prop("scissors", m.C0[0], m.C0[1], HOB.u, { rot: -90, open: 39, heat, tl }) + fig;
  const at = m.held ? m.g : m.C0;
  ironTips(at, HOB.u).forEach((q) => K.iron(q[0], q[1]));
  return { svg, ironAt: { x: at[0], y: at[1] } };
}
const P27 = "She wrapped her apron|round her hand...|and grabbed the scissors|from the coals.";
const hobView = (K, T, heat, ironAt, people, extra = {}) => CS.view("hearthIron", T, { light: "IR", threat: 0.95, candle: 0.9, heat, ironAt, people, ...extra }).svg;

push({ id: "27", at: 83.30, end: 87.18, cap: cap(540, 1720, 900, P27),
  cam: (u, x) => { const w = x.K.lin(u / 3.88); return { z: 1 + 0.08 * w, cx: 540 + 20 * w, cy: 960 + 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, cr = crawler(K, u, {}), d = hobDraw(K, u, { heat: 28 });
    K.face(cr.x - 27, cr.y + 76, 75); aliveCrawler(K, cr);
    return hobView(K, T, 28, d.ironAt, () => d.svg + CC.changeling(cr)); } });

// 28: u28 = seconds in the shot; shot-27 time = 3.88 + u28 (28a 0-1.75, 28b 1.75-3.84)
// 28b: over 0.5 s it sits back on its haunches, hands up to shield the face (crawl + shield), then a 0.3 s cross-fade to the front-view cower pose (shot 29a's pose) at the same place
const cower28 = (K, u28) => {
  const T = K.T, E = K.E, w = E((u28 - 1.75) / 0.5), cf = E((u28 - 2.3) / 0.3), tremble = u28 >= 2.25 ? 2 * Math.sin(T * 2 * Math.PI * 12) : 0;
  const c0 = crawler(K, 3.88 + u28);
  if (u28 < 1.75) return [{ o: c0, a: 1 }];
  const base = { ...c0, x: 245 - 40 * w + tremble, y: 1166 + 14 * w, shield: w, headRot: -3, dy: 0, armPhase: 0.6 * (1 - w) };
  const cw = { x: 205 + tremble, y: 1180, k: 0.69, flip: -1, pose: "cower", face: "cower", light: "iron", ironSide: 1, t: T };
  return cf <= 0 ? [{ o: base, a: 1 }] : [{ o: base, a: 1 - cf }, { o: cw, a: cf }];
};
const expr28 = (K, u28) => () => ({ brow: -0.6, part: 0.4, oh: 0, open: 1 - 0.3 * K.E((u28 - 0.8) / 0.3) });
const s28 = (K, T, u28) => {
  const u = 3.88 + u28, heat = u28 >= 1.75 ? 31 : 30;
  const d = hobDraw(K, u, { heat, tl: 0, tremble: u28 < 1.75, expr: expr28(K, u28) });
  const crs = cower28(K, u28), cr = crs[0].o; K.face(cr.x - 27, cr.y + 76, 75); aliveCrawler(K, { ...cr, k: 0.69 });
  return hobView(K, T, heat, d.ironAt, () => d.svg + crs.map((q) => (q.a >= 1 ? CC.changeling(q.o) : `<g opacity="${q.a.toFixed(2)}">${CC.changeling(q.o)}</g>`)).join(""));
};
const P28 = "Cold iron|keeps them out.|Red-hot iron|drives them out.";
push({ id: "28a", at: 87.18, end: 88.93, cap: cap(540, 1650, 900, P28),
  cam: (u) => { const w = u / 1.75; return { z: 1.90 + 0.10 * w, cx: 700 - 10 * w, cy: 820 }; },
  fn: (u, x) => s28(x.K, x.t, u) });
push({ id: "28b", at: 88.93, end: 91.02, cap: cap(540, 1720, 900),
  cam: (u) => { const w = u / 2.09; return { z: 1.00 + 0.06 * w, cx: 540, cy: 960 + 20 * w }; },
  fn: (u, x) => s28(x.K, x.t, 1.75 + u) });

// ====================================================================== SHOT 29a / 29b
// 29a: the hob figure (dedicated drawing) stands up: w < 0.5 she is drawn as the seated figure sliding 880 -> 760; from w 0.5 the skeleton mix of her seated pose and "lunge" (the dedicated figure has no lunge: see NOTES)
const P29 = "It shrieked...|and went up the chimney|like smoke.";
push({ id: "29a", at: 91.02, end: 92.07, cap: cap(400, 260, 640, P29),
  cam: (u) => { const w = u / 1.05; return { z: 1 + 0.06 * w, cx: 540 - 20 * w, cy: 960 }; },
  fn: (u, x) => {
    // Sol P3 items 6-8: rise u 0-0.25 (x 880 -> 840), then a forward LUNGE u 0.25-0.6 (x 840 -> 760 = 80 px toward it, front knee bends, the wrapped fist thrusts the iron left, never up); the dedicated seated figure
    // cross-fades into the skeleton pose at u 0.1-0.2 (no pop). The changeling's body turns to smoke from the edges in (u 0.5-1.05), jaw open until gone, the bonnet drops last onto the floor spot of shot 30.
    const { K } = x, T = x.t, E = K.E, rise = E(u / 0.25), lw = E((u - 0.25) / 0.35), gx = 880 - 40 * rise - 80 * lw, hold = { kind: "scissors", hand: "R", open: 39, rot: -90, heat: 28, tl: 0 };
    const m = hobMother(K, 3.88 + 3.84, { x: HOB.x, expr: expr28(K, 3.84) }), a = { x: gx, y: 1452, u: HOB.u, owner: "mother-lunge" }, cf = E((u - 0.1) / 0.1);
    const sk = JSON.parse(JSON.stringify(m.p)); delete sk.hob; sk.seated = true; sk.hands.R = { ...sk.hands.R, wrap: 1.15 };
    const lunge = CP.pose("mother", "lunge", T, {}); lunge.hands.R = { ...lunge.hands.R, wrap: 1.15 };
    const aS = { x: HOB.x, y: HOB.y, u: HOB.u }, aL = { x: 760, y: 1452, u: HOB.u };
    const pose = K.mixPose(toPx(K, sk, "IR", aS), toPx(K, lunge, "IR", aL), Math.max(0.0001, rise * 0.4 + lw * 0.6));
    const S0 = m.g, S1 = [430, 1050], tg = lerp2(S0, S1, lw); pose.hands.R = { ...pose.hands.R, px: [tg[0] - (880 - gx), tg[1]], wrap: 1.15 }; delete pose.hands.R.at; delete pose.hands.R.o;
    const hobA = { ...a, x: gx }, hh = hobHead(hobA, HOB.seat);
    let svg = "", g;
    const dedicated = cf < 1 ? CP.drawFigure(m.ch, m.p, hobA) + CP.held(m.ch, m.p, hobA, hold) : "";
    const skel = cf > 0 ? K.fig("mother", "lunge", "IR", { ...a, pose, held: false, holds: [hold] }) : "";
    headFace(K, "mother", "IR", pose, a);
    svg = cf <= 0 ? dedicated : cf >= 1 ? skel : `<g opacity="${(1 - cf).toFixed(2)}">${dedicated}</g><g opacity="${cf.toFixed(2)}">${skel}</g>`;
    g = cf < 0.5 ? m.g : CP.joints(m.ch, pose, a).Jp.gripR;
    ironTips(g, HOB.u).forEach((q) => K.iron(q[0], q[1]));
    const d = E((u - 0.5) / 0.55), jawOn = d < 1;
    const cr = { x: 205, y: 1180, k: 0.69, flip: -1, pose: "cower", face: "jaw", jaw: 1, light: "iron", ironSide: 1, t: T, dissolve: d, smokeTo: [-568, -696], bonnetDrop: (BONNET30.y - 1180) / 0.69 - 100, bonnetDropX: -(BONNET30.x - 205) / 0.69 };
    K.face(205 - 27, 1180 + 76, 75); if (d < 0.6) aliveCrawler(K, cr);
    return hobView(K, T, 28, { x: g[0], y: g[1] }, () => svg + CC.changeling(cr)); } });
// ====================================================================== SHOT 29b
push({ id: "29b", at: 92.07, end: 93.77, cap: cap(540, 330, 900),
  cam: (u) => { const w = u / 1.70; return { z: 1.00 + 0.10 * w, cx: 540 + 20 * w, cy: 960 - 60 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, Y = 2250 + (1500 - 2250) * K.E(u / 1.6);   // Sol P3 item 8: the smoke + eyes start LOW in the flue (eyes below the frame bottom third) and rise, exit at the end; no bonnet here
    return CS.view("flue", T, { light: "IR", threat: 0.8,
      people: () => CC.changeling({ x: 540, y: Y, k: 1.0, pose: "sit_up", smoke: 1, smokeTo: [(590 - 540) / 1.0, (614 - Y) / 1.0], light: "fire", t: T, bonnetDrop: 0, bonnetGone: true }) }).svg; } });

// ====================================================================== SHOT 30
push({ id: "30", at: 93.77, end: 96.24, cap: cap(640, 560, 760, "The cradle was empty."),
  cam: (u) => { const w = u / 2.47; return { z: 1 + 0.10 * w, cx: 540 + 49 * w, cy: 960 + 40 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, ex = E((u - 1.2) / 0.3);
    const a = { x: 215, y: 1700, u: 9.5, yaw: 45 }, sh = [1.6 * Math.sin(T * 72), 1.3 * Math.cos(T * 91)];   // Sol P3 P1 (face fully in frame: x 215) + item 9 (1-2 px fast hand shake)
    return CS.view("hearthCradle", T, { light: "NF", threat: 0.2, rock: 2 * Math.max(0, 1 - u / 2.2) * Math.cos(u * 2.6), thread: false,
      cradleIn: () => "",
      people: () => CC.bonnetOnFloor(BONNET30.x, BONNET30.y, BONNET30.k, {}) + person(K, "stand_shaking", "NF", a, { held: false, edit: (p) => { p.hands.R = { ...p.hands.R, px: [300 + sh[0], 798 + sh[1]], wrap: 1.15 }; delete p.hands.R.at; p.expr = { ...p.expr, part: 0.5 * ex, brow: 0.25 + (0.9 - 0.25) * ex }; },
        holds: [{ kind: "scissors", hand: "R", open: 39, rot: -150, heat: 30, tl: u }] }) }).svg; } });
const BONNET30 = { x: 430, y: 1770, k: 0.7 };   // Sol P3 item 9: the SAME page spot the bonnet lands on in 29a (bonnetDrop / bonnetDropX of the dissolve)   // hearth floor spot of the dropped bonnet: NOT in the spec (see NOTES)

// ====================================================================== SHOT 31
// Sol P3 items 10-13: a REAL walk (the legs are solved from plantFeet's foot spots, the end of each stride is stopAt), arms hanging (no raised sleeves through the shawl),
// the LEFT hand (the near one when she faces left-back) goes to the lower leaf's rail and moves WITH the leaf while it swings 0.5 s (u 2.8-3.3) to the edge-on strip that shot 32's open door continues.
// DEPARTURE from the spec: yaw 215-200 (facing LEFT-back, the way she walks and the door she pulls) instead of 140 (facing right-back = a moonwalk and a hand across her body).
const S31 = 240, D31A = stopAt(0.95 * S31 * 1.5, { stride: S31, d0: 0 }), D31B = stopAt(D31A + 0.5 * S31, { stride: S31, d0: 0 });   // walk to the door; one more step with the pull
const RAILF = 0.35;   // the pull point on the leaf: share of the leaf's width from the hinge (the leaf's top rail)
const leafRail = (lo) => { const th = lo * 84.1 * D2R, xh = 200 - 4 * lo, xf = 200 + 680 * Math.cos(th); return [xh + (xf - xh) * RAILF, 972 + 34 * lo * RAILF - 4]; };   // = sets-out leafG P(RAILF, 0)
const bisect = (f, a, b, tgt) => { const fa = f(a) - tgt, up = (f(b) - tgt) > fa; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, v = f(m) - tgt; if ((v > 0) === up) b = m; else a = m; } return (a + b) / 2; };
push({ id: "31", at: 96.24, end: 99.92, cap: cap(540, 300, 900, "Then,|from the door...|a cry."),
  cam: (u) => { const w = u / 3.68; return { z: 1 + 0.10 * w, cx: 540, cy: 960 - 60 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, TH = u < 2.8 ? -0.5 : -0.5 - 0.3 * E((u - 2.8) / 0.5), L = E((u - 2.8) / 0.5);
    const FLR31 = surface("floor31", [0, 1822], [1300, 1822]);
    const X0 = 900, d = D31A * E((u - 0.6) / 1.1) + (D31B - D31A) * E((u - 2.8) / 0.5), X = X0 - d;
    const yaw = u < 0.6 ? 60 + 190 * E(u / 0.6) : 250 - 20 * E((u - 1.7) / 0.7), turnH = 0;
    const ch = CP.mother({ light: "DS", t: T }), a = { x: X, y: 1822, u: 8.5, yaw, owner: "mother-walk31", on: "floor31" };
    const wk = E((u - 1.9) / 0.6), gait = 0.5 - 0.5 * Math.cos(2 * Math.PI * d / S31), sw = Math.sin(2 * Math.PI * d / S31);
    const p = CP.pose("mother", "open_door", T, {}); p.pitch = 6 - 14 * wk; p.airFeet = true;
    p.head = { ...p.head, yaw: -10, nod: 4 };
    p.expr = { ...p.expr, brow: 0.5 };
    // legs: each foot to its plantFeet spot (screen x relative to its hip), the swing foot lifted by knee bend
    const Jst = CP.joints(ch, { ...p, legs: { L: { hip: 0, knee: 0 }, R: { hip: 0, knee: 0 } } }, { ...a, yaw: 250 }).Jp;
    const feet = plantFeet({ owner: "mother", on: FLR31, d: X, d0: X0, stride: S31, sep: [Jst.hipL[0] - X, Jst.hipR[0] - X] });
    p.legs = { L: { hip: 2, knee: 2 }, R: { hip: -3, knee: 7 } };
    if (u >= 0.6) ["L", "R"].forEach((S, i) => {
      const kn = 3 + 0.8 * feet[i].lift;
      const hipAt = (h) => CP.joints(ch, { ...p, legs: { ...p.legs, [S]: { hip: h, knee: kn } } }, a).Jp["ankle" + S][0];
      p.legs[S] = { hip: bisect(hipAt, -35, 35, feet[i].at[0]), knee: kn };
    });
    // arms: hanging and swinging a little; the right hand goes to the leaf rail (eased), then rides it
    const hang = { L: [26, 66, 5 * sw], R: [-26, 66, -5 * sw] };
    p.hands = { L: { at: hang.L, pose: "open", elbow: -1 }, R: { at: hang.R, pose: "open", elbow: 1 } };
    const hl = CP.joints(ch, p, a).Jp.gripL, rail = leafRail(L), rr = E((u - 2.0) / 0.6);
    p.hands.L = { px: [hl[0] + (rail[0] - hl[0]) * rr, hl[1] + (rail[1] - hl[1]) * rr], pose: rr > 0.5 ? "grip" : "open", elbow: -1 };   // FIX-D2 4: elbow down and out on the door side (was 1 = the elbow swung across her back)
    return K.outView(CSO.halfDoor, {}, {
      opts: { threat: TH, lower: L, cradle: () => CS.prop("cradle", 210, 1900, 8.5, { thread: false }, T) },
      people: () => { const Jh = CP.joints(ch, p, a).Jp.head; K.face(Jh[0], Jh[1], 13 * 8.5); return CP.drawFigure(ch, p, a); } }); } });

// Sol P3 item 14: reach R starts at 0.65 (the arm already up and joined at the shoulder on the first frame), then reaches the last 35 % (eased) to her hand
// ====================================================================== SHOT 32 (doorstep: see NOTES, staged from the people USAGE header + combined heroStep)
push({ id: "32", at: 99.92, end: 102.85, cap: cap(540, 420, 900, "Her real baby."),
  cam: (u) => { const w = u / 2.93; return { z: 1 + 0.10 * w, cx: 540 - 40 * w, cy: 960 + 87 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, R = 0.65 + 0.35 * E(u / 0.9), contact = [526, 1098];
    const Yh = 760 + (1085 - 760) * E(u / 0.9) + (u >= 0.9 ? 3 * Math.sin((u - 0.9) * 3) : 0);
    return K.outView(CSO.doorstep, {}, { people: () => CP.pillow({ x0: 18, y0: 1290, x1: 285, y1: 1490 })
      + CP.baby({ x: 262, y: 1252, k: 3.3, rot: -90, headRot: 55, wrap: "loose", reach: R, reachTo: contact, collar: false, armW: 1.25, handS: 1.05, bw: 0.67, bl: 0.67, bx: -30, stripeY: 141, armS: [-6, 52], faceTurn: [0.8, -0.8], eyes: "open", look: [0.9, -1], bonnet: false, light: "dawn", t: T })
      + CP.handDown({ light: "DS", top: [845, 955], cuff: [735, 722 + (Yh - 1085)], cuffW: 100, cuffLen: 38, tip: [572, Yh + 39], slim: 0.7 }) }); } });

// ====================================================================== SHOT 33
// Sol P3 item 15: she stands left of the frame (her head and sleeves clear of the picture: no sleeve across her eyes), the frame is hands + thread + scissors + baby. Two tie loops: the hands approach, CROSS (L passes R),
// pull apart (eased) = knot 1 at u 0.65, the same again = knot 2 at u 1.30; then 1.30-1.5 both hands let go (open, drift apart) and the scissors swing gently. The thread ends stay between the pinches.
push({ id: "33", at: 102.85, end: 104.35, cap: null,
  cam: (u) => { const w = u / 1.5; return { z: 1.60 + 0.10 * w, cx: 520, cy: 640 - 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, loop = (v) => { const w = (v % 0.65) / 0.65; return w < 0.5 ? 95 + (-35 - 95) * E(w / 0.5) : -35 + 130 * E((w - 0.5) / 0.5); };
    const rel = E((u - 1.30) / 0.2), dx = u < 1.30 ? loop(u) : 95 + 35 * rel, knot = u < 0.65 ? 0 : u < 1.30 ? 1 : 2, free = u > 1.32;
    const a = { x: 70, y: 1700, u: 9.5 }, ch = CP.mother({ light: "MO", t: T });
    const pose = CP.pose("mother", "tie_thread", T, {});
    pose.hands.L = { px: [508 + dx, 440 + 40 * rel], pose: free ? "open" : "pinch", elbow: pose.hands.L.elbow }; pose.hands.R = { px: [508 - dx, 440 + 40 * rel], pose: free ? "open" : "pinch", elbow: pose.hands.R.elbow };
    const Jp = CP.joints(ch, pose, { ...a, owner: "mother-tie_thread" }).Jp, gl = Jp.gripL, gr = Jp.gripR, sg = u < 1.30 ? 10 * Math.sin(u * 2) : 10 * Math.sin(2.6) + 0 ;
    return CS.view("morning", T, { thread: false,
      cradleIn: () => K.clipY("cl33", BC.y - 12 * BC.k, K.babyIn(BC, { baby: { bonnet: false, light: "dawn" } })),
      people: () => person(K, "tie_thread", "MO", a, { pose, face: false }),
      over: () => CS.prop("thread", 508, 400, 17.4, { len: 12, knot }, T)
        + (free ? "" : `<path d="M${gl[0].toFixed(1)},${gl[1].toFixed(1)} L${gr[0].toFixed(1)},${gr[1].toFixed(1)}" stroke="${LK.M.thread}" stroke-width="4" stroke-linecap="round" fill="none"/>`)
        + CS.prop("scissors", 508, 609, 17.4, { hang: true, open: 38, turn: u < 1.30 ? 10 * Math.sin(u * 2) : 10 * Math.sin(2.6) + 6 * Math.sin((u - 1.30) * 9) * Math.exp(-(u - 1.30) * 3) }, T) }).svg; } });

// ====================================================================== SHOTS 34 / 35
const P34 = "But some nights|her baby hums a tune...|nobody ever taught it.";
const lastBaby = (K, o) => { const c = BC; babyFaceBC(K, c); return K.clipY("cl34", c.y - 12 * c.k, K.babyIn(c, { baby: { bonnet: false, eyes: "closed", wrap: "loose", ...o } })); };
// Sol P3 item 16: 2-3 fingers tap the blanket, uneven rhythm about every 0.35 s (onsets in shot seconds, lobe 0/1/2 per tap), each lift ~0.22 s up and down, amplitude 2 (about 6 px on the page at the baby's scale)
const TAPON = [0.12, 0.45, 0.88, 1.2, 1.62, 1.97, 2.35, 2.7], TAPLOBE = [1, 0, 2, 1, 0, 1, 2, 0];
const tapArr = (u) => { const r = [0, 0, 0]; TAPON.forEach((o, i) => { const w = (u - o) / 0.22; if (w >= 0 && w <= 1) r[TAPLOBE[i]] = Math.max(r[TAPLOBE[i]], 2.6 * Math.sin(Math.PI * w) ** 1.5); }); return r; };
push({ id: "34", at: 104.35, end: 107.25, cap: cap(540, 650, 900, P34),
  cam: (u) => { const w = u / 2.9; return { z: 1.45 + 0.15 * w, cx: 508, cy: 1030 + 30 * w }; },
  fn: (u, x) => { const { K } = x, T = x.t;
    return CS.view("cradleNight", T, { thread: true, turn: 15 * Math.sin(T * 0.8), fingers: 0, cradleIn: () => lastBaby(K, { hum: 1, fingerTap: tapArr(u) }) }).svg; } });
// Sol P3 item 17: frame y ~390-1260 (z 2.20 -> 2.30, cy 826 -> 832): the whole open scissors in frame >= 80 px below the top, the face still big; the turn 0 -> 30 deg about the thread; the caption moves down into the gap between blades and face (was 580 = on the blade tips now)
push({ id: "35", at: 107.25, end: 109.84, cap: cap(540, 820, 900),
  cam: (u) => { const w = u / 2.59; return { z: 2.20 + 0.10 * w, cx: 508, cy: 826 + 6 * w }; },
  fn: (u, x) => { const { K } = x, T = x.t;
    return CS.view("cradleNight", T, { thread: true, turn: 30 * u / 2.59, fingers: 0, cradleIn: () => lastBaby(K, { hum: u < 2.3 ? 1 : 0, fingerTap: false }) }).svg; } });
