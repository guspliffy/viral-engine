// SomeOnesCrime ep 2, The Watcher, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 29 shots (SHOTS.md), word-by-word
// captions in the upper third. Built exactly like Hinterkaifeck (hk.mjs): LINE/GAP timeline, glide()/camAB/camPath cameras that never
// stop, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: wa-render.mjs, mix: wa-mix.mjs, one command: wa-make.sh.
// Builder only: framings, actions and cues come from SHOTS.md; where it was unclear the simplest reading is marked "READ:".
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, PAL, n, lerp, clamp, ink, poly, shape, pp, g, setInk, tube, hand } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { mkCam, proj, card, h2 } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as WA from "../../../../tools/svg2d/lib/crime-watcher.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-hk-rooms.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/wa-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/the-watcher/lines.json", "utf8"));
const KEY = /watcher|windows|walls|scream|never|police|letter|nicknames|children|nobody|charged|dna|woman|blood|names|mailbox|open|neighbours/i;
const NIGHTBLACK = "#0a0612";
const PI = Math.PI, ST = WA.WST.cams;

// ---------------------------------------------------------------- voice: durations + word times
function wavDur(p) {
  const b = readFileSync(p); let o = 12, byteRate = 88200, sz = 0;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), s = b.readUInt32LE(o + 4); if (id === "fmt ") byteRate = b.readUInt32LE(o + 16); if (id === "data") { sz = Math.min(s, b.length - o - 8); break; } o += 8 + s + (s & 1); }
  return sz / byteRate;
}
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const ORDER = SPEC.lines.map((l) => l[0]);
for (const ln of Object.values(LINE)) {
  const ws = ln.text.split(/\s+/), has = existsSync(`${VO}/${ln.id}.wav`), hw = existsSync(`${VO}/${ln.id}.words.json`);
  ln.real = has && hw;
  ln.len = has ? wavDur(`${VO}/${ln.id}.wav`) : ws.length / 2.9;
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.min(ln.len, heard[heard.length - 1][2] + 0.2); }   // trailing silence of a take overlaps the next line (no audio is cut)
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L02 = 0.08; GAP.L03 = 0.08;                                  // hook done fast
for (const k of ["L04", "L09", "L13", "L16"]) GAP[k] = 0.4;
GAP.L18 = 0.3; GAP.L19 = 0.8; GAP.L25 = 0.8; GAP.L30 = 0.6;
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.15; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const DUR = +(LINE.L30.at + LINE.L30.words[LINE.L30.words.length - 1][2] + 0.05).toFixed(2);   // S29: hard cut on the last word of L30

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const glide = (a) => { a = clamp(a); return lerp(a, a * a * (3 - 2 * a), 0.6); };   // smoothstep blended with linear: eased, never stops dead
const lp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const black = (a) => (a > 0.001 ? `<rect width="1080" height="1920" fill="${NIGHTBLACK}" opacity="${n(clamp(a))}"/>` : "");
const cam = (C, T, f3 = 950) => ({ C, T, f3 });
// camera between two presets (+ a breath of hand-held drift so even the "still" end moves)
const camAB = (A, B, u, t = 0, ex = 0) => { const e = glide(u), C = lp3(A.C, B.C, e); return mkCam([C[0] + 0.012 * Math.sin(t * 1.3), C[1] + 0.008 * Math.sin(t * 1.7 + 1), C[2] + ex], lp3(A.T, B.T, e), lerp(A.f3, B.f3, e)); };
const camPath = (keys, u, t = 0) => { const k = clamp(u) * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(k)); return camAB(keys[i], keys[i + 1], k - i, t); };
const mk = (c) => mkCam(c.C, c.T, c.f3);
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
// a dark post / door frame sliding across the lens (something passes close to the camera)
const fgPost = (u, o = {}) => { const { x0 = -200, x1 = 300, w = 150, col = "#1a1222", seed = 9800 } = o, x = lerp(x0, x1, glide(u)); return poly(pp(x - w / 2, -40, x + w / 2, -40, x + w * 0.56, 1960, x - w * 0.56, 1960), col, { seed, w: 4.4 }); };
// a clump of leaves swinging across the lens (oak canopy, hedge)
const fgLeaves = (u, o = {}) => {
  const { side = 1, seed = 9820, cols = ["#2f6537", "#4c8a3e", "#6aa84a"], y0 = 300, n: cnt = 9, reach = 420, x0, x1 } = o, e = glide(u), x = x0 != null ? lerp(x0, x1, e) : side > 0 ? lerp(1300, 1080 - reach, e) : lerp(-220, reach - 100, e); let s = "";
  if (x0 != null) s += ink(pp(x + 520, y0 - 60, x + 200, y0 + 420, x - 120, y0 + 560, x - 380, y0 + 640), { seed: seed + 90, w: 26, col: "#4b382f", op: 1 });   // the branch the leaves hang on
  for (let i = 0; i < cnt; i++) { const a = -0.5 + 1.0 * h2(i, 1, seed), L = 230 + 150 * h2(i, 2, seed), cx = x - side * 160 * h2(i, 3, seed), cy = y0 + 1100 * h2(i, 4, seed), w = 60 + 40 * h2(i, 5, seed), ca = Math.cos(a + (side > 0 ? PI : 0)), sa = Math.sin(a + (side > 0 ? PI : 0));
    const P = (l, v) => [cx + ca * l - sa * v, cy + sa * l + ca * v]; s += shape(pp(...P(0, 0), ...P(L * 0.35, -w), ...P(L, 0), ...P(L * 0.35, w)), cols[i % cols.length], { seed: seed + i, w: 3.2 }) + ink(pp(...P(0, 0), ...P(L * 0.9, 0)), { seed: seed + 40 + i, w: 2.4, col: "#173a24", op: 0.7 }); }
  return s;
};
// the empty rocking chair: a decaying swing for ~1.2 s from u0
const rockAt = (u, u0) => { const d = u - u0; return d < 0 || d > 1.2 ? 0 : 0.15 * Math.sin(d * 5) * Math.exp(-d * 1.6); };

const carDrive = (q, y0 = -PI / 2) => ({ pos: [-7.15 - 17 * ease(ramp(q, 0.5, 1)), 0.165, lerp(9.8, 2.35, ease(ramp(q, 0, 0.55)))], yaw: lerp(y0, y0 < 0 ? -PI : PI, ease(ramp(q, 0.42, 0.68))) });   // READ: nose to the street, a continuous drive-to-road arc, wheels roll with the position
const woodsHand = (curl) => tube(pp(0, 40, 20, 420, 110, 1050, 260, 2400), [215, 245, 300, 360], "#c9b08a", { seed: 9151, w: 3.6 }) + tube(pp(0, 40, 3, 110), [222, 226], "#b39a72", { seed: 9152, w: 3 }) + ink(pp(-60, 75, 0, 80, 60, 75), { w: 2.4, col: "#8a7552" }) + g(hand({ skin: PAL.skin, curl, seed: 9150, thumb: 1 }), { sx: 1.5, sy: 1.5 });   // hand scaled to the sleeve (Sol r2); READ: a beige cardigan sleeve, so it reads as one of the Woods
// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.p 0..1)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const SIGN_EXTRA = [];

// S1 FRAME 0 (L01): the pen starts writing at 0.4 s; slow push past the glove toward the house
const F0 = ST.frame0, F1 = cam([1.5, 1.52, -10.4], [0.5, 0.6, -1.5], 1050);   // READ: the glove rides with the camera (it is in the lens), the tilt-up lets it sink out of frame = "push past the glove"
shot("S1", "L01", (c) => {
  const p = c.u / c.d, K = camAB(F0, F1, p, c.t);
  return WA.watcherPOV(K, c.t, { write: ramp(c.t, 0.4, c.d) });
}, { start: () => 0 });
// S2 (L02): the push continues across the asphalt and the lawn up to the window pair (the focus softens in)
shot("S2", "L02", (c) => {
  const p = c.u / c.d, K = camPath([F1, cam([0.9, 3.2, 2.5], [0, 5.3, 13], 1000), ST.pair], Math.pow(p, 0.7), c.t);   // READ: front-loaded so the pair fills the frame by "street"
  return WA.street3(K, c.t, { lampOn: 1, soft: 3 * (1 - ramp(p, 0, 0.45)) });
});
// S3 (L03): from inside the front bedroom: glide back from the window, tilt down to the letter on the moonlit floor
shot("S3", "L03", (c) => {
  const p = c.u / c.d, K = p < 0.26 ? camAB(WA.BED.cams.chair, WA.BED.cams.floor, p / 0.26, c.t) : camAB(WA.BED.cams.floor, cam([-0.1, 0.9, 1.4], [-0.3, 0.0, 2.05], 1000), (p - 0.26) / 0.74, c.t);   // READ: reaches the floor by "letter" (0.9 s), then closes on the page + signature
  return WA.bedroom3w(K, c.t, { rock: rockAt(c.u, 0) });   // READ: the chair across the street still rocks ~1.2 s at the start (only shows once bedroom3w forwards rock to its window view)
});
// S4 (L04): slow orbit at 1.3 m from the lawn across the dark windows; on "one" the curtain opposite falls back, the cat on a porch roof
const ORB = [cam([-1.5, 1.3, 9.0], [8.0, 3.6, -11.0], 950), cam([-6.0, 1.3, 4.0], [-9.0, 3.8, -12], 1100), cam([-13.6, 2.4, -7.0], [-14.5, 4.4, -11.5], 1500)];   // orbit travels INTO the designer's end framing
shot("S4", "L04", (c) => {
  const p = c.u / c.d, K = camPath(ORB, p, c.t);
  return WA.street3(K, c.t, { curtain: 0.4 * (1 - ramp(c.t, wordT("L04", /^one$/, 0) - 0.5, wordT("L04", /^one$/, 0, true))), cat: "porchRoofOpp", nbLit: 0.06 });   // READ: the curtain value is the OPENING: starts parted (0.4), falls to 0 = closed
});
// S5 (L05): crane down from the oak canopy to the house, glide to the lawn; Derek + Maria small from behind
const DM = [{ pos: [0.9, 0.16, 6.0], build: () => WA.derek({ back: true, armAround: true }) }, { pos: [0.15, 0.16, 6.05], build: () => WA.maria({ back: true }) }];
shot("S5", "L05", (c) => {
  const p = c.u / c.d, K = camPath([cam([5.6, 9.6, 6.6], [-1, 4, 13], 950), ST.houseDay, cam([1.6, 1.2, 3.2], [0.2, 2.6, 13], 950)], p, c.t);
  return WA.street3(K, c.t, { day: true, sign: true, extra: DM }) + fgLeaves(clamp(p / 0.7), { x0: 1500, x1: -800, seed: 9820, n: 7 }) + WA.leavesFalling(c.t, 6);
});
// S6 (L06): through the open front door and up the stairs, three kids run ahead of us (from behind)
shot("S6", "L06", (c) => {
  const p = c.u / c.d, K = camPath([WA.HALL3.cams.door, WA.HALL3.cams.glide, cam([-1.45, 3.3, 2.4], [0.0, 3.9, 7.5], 900)], p, c.t);
  const kidP = (s0, i) => { const s = s0 + 7.4 * c.u, H3 = WA.HALL3, st = Math.min(14, Math.max(0, s)); if (s <= 14) return [-1.22, st * 0.215, 1.2 + (Math.max(s, -1) - 0.5) * 0.27]; const q = Math.min(1, (s - 14) / 6); return [lerp(-1.22, 0.6, q), H3.up, 1.2 + 13.5 * 0.27 + (s - 14) * 0.27]; };   // READ: they run from the hall floor up the treads, the leader clears the landing
  return WA.hall3(K, c.t, { kids: [kidP(1.2, 0), kidP(-8.0, 1), kidP(-15.0, 2)] });
});
// S7 (L07): low along the kerb past the van, ladders, paint cans to the mailbox; Derek's hand opens the lid on "mailbox"
shot("S7", "L07", (c) => {
  const p = c.u / c.d, K = camPath([cam([11.5, 0.8, 5.0], [-5.4, 1.0, 4.2], 950), cam([4.6, 0.8, 4.9], [-5.4, 0.9, 4.2], 950), ST.kerbEnd], p, c.t), open = ramp(c.t, wordT("L07", /^mailbox/, 0) - 0.3, wordT("L07", /^mailbox/, 0, true) + 0.2);
  const hq = ramp(c.t, wordT("L07", /^mailbox/, 0) - 0.9, wordT("L07", /^mailbox/, 0) - 0.1);
  let hand = "";
  if (hq > 0.02) { const tp = [-5.28, 1.1, 3.62], S0 = proj(K, tp), dist = Math.hypot(K.C[0] - tp[0], K.C[1] - tp[1], K.C[2] - tp[2]);
    if (S0) { const k = K.f3 / dist * 0.0011, e = 1 - ease(hq); hand = g(WA.derekHand({}) + tube(pp(5, 380, 120, 900, 420, 1500, 900, 2400), [108, 118, 126], WA.WA.cast.navy, { seed: 9152, w: 3.6 }), { x: S0[0] + (149 + e * 900) * k, y: S0[1] + (213 + e * 900) * k, sx: k, sy: k, r: -35 }); } }   // READ: screen-space forearm that enters from the lower-right frame edge and lands on the lid
  const body = WA.street3(K, c.t, { day: true, reno: true, sign: true, mailboxOpen: open, extra: [{ pos: [3.6, 0.16, 7.6], build: () => WA.worker(0, { back: true }) }, { pos: [7.2, 0.0, 3.3], build: () => WA.worker(1, { back: false }) }] });
  return body + hand;
});
// S8 (L08): inside the mailbox looking out, slow pull back; the envelope in the foreground, Derek's hand reaches in and takes it
shot("S8", "L08", (c) => {
  const p = c.u / c.d, K = camAB(ST.inBox, cam([-5.4, 1.27, 3.7], [-5.0, 1.45, 1.5], 900), p, c.t), e = glide(p);
  const arr = ease(ramp(p, 0.08, 0.45)), carry = ease(ramp(p, 0.55, 1.0)), ey0 = lerp(1500, 1700, e), hs = lerp(0.25, 1, arr), hx = lerp(40, 320, arr), hy = lerp(-640, 0, arr);
  const hand = g(g(WA.derekHand({ grip: "back" }), { x: hx, y: hy, sx: hs, sy: hs }) + WA.envelope({ side: "front", write: 1, seed: 8800 }) + g(WA.derekHand({ grip: "front" }), { x: hx, y: hy, sx: hs, sy: hs }), { x: 540, y: lerp(ey0, 860, carry), sx: 1.05 * lerp(1, 0.3, carry), sy: 1.05 * lerp(1, 0.3, carry), r: -3 });   // READ: the grip hands come from the arched mouth (small, far), grow to the envelope edge, then envelope + hand go back out through the same mouth
  const env = "";
  const wr = ramp(p, 0.3, 1), warm = `<rect width="1080" height="1920" fill="#ff9a58" opacity="${n(0.5 * wr)}" style="mix-blend-mode:multiply"/><rect width="1080" height="1920" fill="#5b3a8a" opacity="${n(0.3 * wr)}" style="mix-blend-mode:soft-light"/>`;   // the day turns toward dusk before the S9 cut
  return WA.street3(K, c.t, { day: true, mailboxOpen: 1, reno: true, sign: true }) + env + hand + warm;
}, { start: () => LINE.L08.at - 0.15 });
// S9 (L09): dusk, slow push on the house from the kerb; the letter in Derek's hand trembles in the foreground
shot("S9", "L09", (c) => {
  const p = c.u / c.d, K = camAB(cam([3.2, 1.25, -2.2], [-0.6, 4.4, 13], 950), cam([1.6, 1.4, 1.4], [-0.2, 4.6, 13], 950), p, c.t), tr = 7 * Math.sin(c.t * 19) * (0.5 + 0.5 * Math.sin(c.t * 2.3));
  const flex = 2.4 * Math.sin(c.t * 13 + 1.3) + 1.2 * Math.sin(c.t * 29), sheet = g(g(WA.derekHand({ grip: "back" }), { x: 270, y: 120 }) + g(WA.letterSheet({ seed: 8900 }), { px: 270, py: 120, r: flex }) + g(WA.derekHand({ grip: "front" }), { x: 270, y: 120 }), { x: 480 + tr * 0.4, y: 1450 + tr, sx: 1.2, sy: 1.2, r: 3 + tr * 0.1 }), hand = "";
  return WA.street3(K, c.t, { mode: "dusk", sign: true }) + sheet + hand;
});
// S10 (L10): glide along the wall at 0.4 m, then pass INTO the wall: studs, lath, a dark cavity, an old nail
shot("S10", "L10", (c) => {
  const p = c.u / c.d, K = camPath([WA.WALLCUT.cams.glide, cam([0.22, 1.25, -0.75], [0.22, 1.2, 0.14], 1000), cam([0.22, 1.15, -0.3], [0.2, 1.45, 0.14], 1100), cam([-0.17, 1.42, -0.05], [-0.379, 1.38, 0.09], 1100)], p, c.t)   // READ: the lens stays in the bay between two studs (x 0.02..-0.38), so no stud is sliced by the near plane;
  return WA.wallCut3(K, c.t, { dust: 1, rake: ramp(p, 0.62, 1) });
});
// S11 (L11): out of the wall into the front bedroom at dusk, turn to the window: the dark porch opposite; the streetlamp flickers on
shot("S11", "L11", (c) => {
  const p = c.u / c.d, K = camPath([WA.BED.cams.wide, cam([0.95, 1.4, 3.2], [2.4, 2.3, 20.3], 1100), cam([0.9, 1.4, 3.1], [2.4, 2.4, 20.3], 1100), cam([0.7, 1.4, 3.3], [1.8, 2.2, 20.3], 1100)], p, c.t), tl = c.at + 1.0, fl = ramp(c.t, tl, tl + 0.25) * (0.6 + 0.4 * Math.sin(c.t * 47) ** 2 * (c.t < tl + 0.8 ? 1 : 0.2));   // lamp dark, then sputters on (Sol R1-44); ends through the clear pane (Sol r2 FIX 5)
  return WA.bedroom3w(K, c.t, { mode: "dusk", lampOn: fl, letter: false });
});
// S12 (L12): kitchen at night, glide past drop cloths toward Derek on the phone; on "police" red + blue sweep the ceiling
shot("S12", "L12", (c) => {
  const p = c.u / c.d, K = camPath([WA.KITCHEN.cams.sweep, WA.KITCHEN.cams.derek], p, c.t);
  const wp = wordT("L12", /^police/, 0);
  return WA.kitchen3(K, c.t, { police: ramp(c.t, wp, wp + 0.25), derek: { phone: c.t < wp - 0.35 } });   // the call ends (phone down) before the sweep starts on "police"
});
// S13 (L13): very low (0.3 m), slow push: the kids' ball rolls across the bare floor and stops at the window
shot("S13", "L13", (c) => {
  const p = c.u / c.d, K = camAB(WA.KIDS.cams.low, cam([-0.4, 0.3, 1.6], [0.25, 0.45, 3.6], 950), p, c.t);
  return WA.kidsRoom3(K, c.t, { ball: 0.4 + 0.6 * ramp(c.t, c.at + 0.2, c.end - 0.5) }) + black(1 - ramp(c.u, 0, 0.3));   // READ: starts the ball past the lens so it rolls in progressively; a short fade-in cues the jump to the letter's playroom
});
// S14 (L14): the Woods' earlier years, autumn: glide along the driveway past the older car; two far figures carry boxes on the porch
shot("S14", "L14", (c) => {
  const p = c.u / c.d, K = camAB(cam([-2.8, 1.25, 6.2], [-2.6, 1.9, 12], 950), cam([-1.4, 1.35, 7.0], [-2.4, 1.9, 12], 950), p, c.t), wx = lerp(-4.4, -1.4, p), mx = lerp(1.2, -3.4, p);   // READ: the camera stays outside the mailbox; the man carries a box along the porch while the woman comes back for another
  return WA.street3(K, c.t, { day: true, era: "woods", extra: [{ pos: [wx, 0.76, 11.6], build: () => WA.woodsMan({ walk: (c.t * 1.1) % 1 || 0.01 }) }, { pos: [mx, 0.76, 11.9], build: () => WA.woodsWoman({ walk: (c.t * 1.1 + 0.5) % 1 || 0.01 }) }] });
});
// S15 (L15): (a) push into the mailbox at night, a second envelope; (b) on "children" through the hedge opposite: three kids play on the sunny lawn, the glove parts the leaves
shot("S15", "L15", (c) => {
  const cut = wordT("L15", /^children/, 0) - 0.1;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at), K = camAB(cam([-4.4, 1.7, 2.6], [-5.4, 1.2, 3.9], 1000), cam([-4.9, 1.55, 3.3], [-5.4, 1.1, 3.95], 1000), q, c.t); return WA.street3(K, c.t, { mailboxOpen: 1, mailEnv: true }); }   // READ: the second envelope is drawn lit and half out of the open door; a higher angle so the envelope's face + thickness show inside the box
  const q = (c.t - cut) / (c.end - cut), K = camAB(cam([-2.6, 2.1, -7.3], [-1.0, 1.0, 9], 950), cam([-2.2, 2.15, -6.6], [-0.6, 0.9, 9], 950), q, c.t), e = glide(q), nk = wordT("L15", /^nicknames/, 0), bend = ramp(c.t, nk - 0.3, nk + 0.5);   // the opening widens on "nicknames"
  const kx = [-4.2, -1.0, 2.2], pl = ramp(c.t, nk - 0.4, nk + 0.9), bxp = lerp(kx[0] + 0.7, kx[1] - 0.6, ease(pl));
  const kids = [0, 1, 2].map((i) => ({ pos: [kx[i] + 0.3 * Math.sin(c.t * 0.9 + i), 0.16 + (i === 0 ? 0.25 * Math.abs(Math.sin(c.t * 3.0)) * (1 - pl) : 0), 5.4 + 0.2 * Math.cos(c.t * 0.7 + i)], mpp: 0.0046, build: () => WA.kid(i, { walk: (c.t * 1.5 + i * 0.3) % 1 || 0.01, back: i % 2 === 0 }) }));
  kids.push({ pos: [bxp, 0.16, 5.4], mpp: 0.0016, build: () => WA.kidsBall({ spin: pl * 14 }) });   // READ: kid 0 tosses/rolls the ball to kid 1 on "nicknames"
  return WA.street3(K, c.t, { day: true, extra: kids }) + fgLeaves(1 - 0.9 * bend, { side: -1, seed: 9850, n: 3, y0: 800, reach: 200 }) + fgLeaves(1 - 0.7 * bend, { side: 1, seed: 9860, y0: 1000, n: 3, reach: 250 }) + g(WA.gloveReach({ light: 0.4, grasp: ramp(q, 0.0, 0.35), branch: true, bend }), { x: lerp(1000, 760, ease(q * 2.2)), y: 1700, sx: 1.4, sy: 1.4, r: 8 });
}, { start: () => LINE.L15.at - 0.15 });
// S16 (L16): the basement: descend the stairs into the dark, the bare bulb swinging; on "scream" turn back up: the door far away, a sliver of light
shot("S16", "L16", (c) => {
  const sc = wordT("L16", /^scream/, 0) - 0.25, B = WA.BASE.cams;
  if (c.t < sc) { const q = (c.t - c.at) / (sc - c.at); return WA.basement3(camPath([B.top, cam([0.1, 2.5, 1.0], [0.2, 0.9, 4.0], 950), B.bottom], q, c.t), c.t, {}); }
  const q = (c.t - sc) / (c.end - sc);
  return WA.basement3(camAB(B.bottom, B.up, 0.8 * q, c.t), c.t, {});
});
// S17 (L17-L18): low behind the family car as it pulls out; the kids' heads in the rear window; the house stays behind, its upstairs windows watch
shot("S17", "L17", (c) => {
  const p = c.u / c.d, car = carDrive(Math.min(1, p * 1.2)), cz = car.pos[2];
  const K = p < 0.6 ? mkCam([-5.2 + 0.012 * Math.sin(c.t * 1.3), 1.45, cz + 5.2], [-7.15, 1.2, cz - 2], 950) : camAB(cam([-4.0, 1.0, 5.2], [-2.0, 3.6, 12], 950), cam([-2.5, 1.2, 3.8], [0, 5.2, 13], 950), (p - 0.6) / 0.4, c.t);   // READ: the camera trails the car at 4 m and a little above the rear glass so the three heads read for the whole first 3 s
  return WA.street3(K, c.t, { day: true, suv: car, kidsInCar: true, bins: false });
});
// S18 (L19): the kitchen at night, one lamp: slow push from behind Derek at the table into the spread papers
shot("S18", "L19", (c) => {
  const p = c.u / c.d, K = camAB(WA.KITCHEN.cams.sweep, WA.KITCHEN.cams.papers, p, c.t);
  const tb = WA.KITCHEN.table, sheets = [[-0.3, -0.12, 0.2], [0.0, 0.1, -0.15], [0.3, -0.05, 0.35], [-0.1, 0.22, -0.4], [0.28, 0.2, 0.1]].map(([dx, dz, a], k) => { const d = R.decal(K, [tb[0] + dx, tb[1] + 0.012 + k * 0.001, tb[2] + dz], [Math.cos(a), 0, Math.sin(a)], [Math.sin(a), 0, -Math.cos(a)], 0.00046, () => WA.letterSheet({ seed: 8900 + k * 13, light: 1 })); return d ? d.svg : ""; }).join("");   // READ: five illegibly typed sheets spread in the lamp pool (decals on the table top)
  return WA.kitchen3(K, c.t, { papers: 1, derek: { phone: false, pos: [lerp(0.3, 0.45, glide(p)), 0, lerp(3.4, 2.7, glide(p))], rot: 0.45 * glide(p) - 0.2 } }) + sheets;   // Derek steps in to the table
});
// S19 (L20): the Woods' kitchen (warm, faded): glide across the table, the envelope in the same hand by a coffee mug
shot("S19", "L20", (c) => {
  const p = c.u / c.d, K = camPath([WA.WOODSK.cams.table, cam([0.6, 1.0, 1.2], [-0.1, 0.8, 2.15], 950), cam([0.55, 1.15, 1.1], [-0.1, 0.78, 2.05], 950)], p, c.t);
  return WA.woodsKitchen3(K, c.t, { summer: true });
});
// S20 (L21): a hand carries the S19 letter over the bin, lets go on "threw", it tumbles in; the lid seats = the cut (to the porch POV)
shot("S20", "L21", (c) => {
  const p = c.u / c.d, K = camPath([WA.WOODSK.cams.table, WA.WOODSK.cams.bin, WA.WOODSK.cams.binTop], p, c.t), thr = wordT("L21", /^threw/, 0), bin = WA.WOODSK.bin, h = 0.48 + 0.4;
  const hv = ease(ramp(c.t, c.at, thr - 0.35)), hp = [lerp(0.3, bin[0] + 0.02, hv), lerp(1.0, h, hv), lerp(2.4, bin[2] - 0.02, hv)];
  const drop = ramp(c.t, thr, thr + 0.5), seat = ease(ramp(c.t, c.end - 0.6, c.end - 0.05));
  let ov = "";
  if (c.t < thr) { const e = card(K, hp, 0.00035, () => WA.envelope({ seed: 8820, light: 0.4, write: 1 }), { r: 20 }), hd = card(K, [hp[0] + 0.05, hp[1] + 0.2, hp[2] - 0.02], 0.0007, () => g(woodsHand(0.8), { r: 195 })); ov = (e ? e.svg : "") + (hd ? hd.svg : ""); }   // READ: the letter is held in the hand (derekHand card) until it lets go
  else { const hd = card(K, [bin[0] + 0.05, h + 0.2 + 0.5 * ramp(c.t, thr, thr + 0.6), bin[2] - 0.02], 0.0007, () => g(woodsHand(0.2), { r: 195 })); ov = hd ? hd.svg : ""; }
  return WA.woodsKitchen3(K, c.t, { summer: true, lid: 0.85 * (1 - seat), letterIn: c.t < thr ? undefined : drop * drop, envelope: false }) + ov + black(ramp(c.t, c.end - 0.1, c.end - 0.01));
});
// S21 (L22): the porch POV again (as S1): the pen writes on, the house dark, the sale sign still on the lawn
shot("S21", "L22", (c) => {
  const p = c.u / c.d, K = camAB(cam(F0.C, [2.4, 0.5, -1.5], 1050), cam(F1.C, [2.2, 0.6, -1.5], 1050), p, c.t);   // READ: aimed a little right so the sale sign on the lawn is in the frame
  const body = WA.watcherPOV(K, c.t, { write: 0.2 + 0.8 * p, seed: 8810, street: { sign: true, suv: false, signScale: 3.2 } });
  return body;
});
// S22 (L23): (a) lateral glide along the neighbours' lit windows; (b) on "tested": the lab, blue gloves swab the envelope flap
shot("S22", "L23", (c) => {
  const cut = wordT("L23", /^tested/, 0) - 0.2;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at), x = lerp(9, -3, glide(q)); return WA.street3(mkCam([x, 1.4, -1.0], [x - 3, 3.4, -12], 950), c.t, { nbLit: 0.7 }); }
  const q = (c.t - cut) / (c.end - cut);
  return WA.lab3(camAB(cam([0.1, 1.7, 2.3], [0.1, 1.0, 3.6], 1000), WA.LAB.cams.tray, q, c.t), c.t, { hands: ramp(q, 0.05, 0.6), handsFrom: "bottom", swab: ramp(q, 0.5, 0.95), box: 0 });
});
// S23 (L24): pull back from the light box (DNA bands), then out through the lab window onto a long row of night rooftops: anyone
shot("S23", "L24", (c) => {
  const cut = wordT("L24", /^matched/, 0) - 0.15;
  if (c.t < cut) { const q = (c.t - c.at) / (cut - c.at); return WA.lab3(camAB(WA.LAB.cams.box, cam([0.8, 1.5, 1.7], [-0.55, 1.5, 3.9], 950), q, c.t), c.t, { box: 1 }); }
  const q = (c.t - cut) / (c.end - cut);
  return WA.street3(camAB(ST.rooftopsRow, cam([-6, 9, 3], [22, 4.0, 16], 1000), q, c.t), c.t, { nbLit: 0.35, soft: 0, roofline: true });
});
// S24 (L25): low and slow from the kerb: the dark house; the family car drives away, red tail lights
shot("S24", "L25", (c) => {
  const p = c.u / c.d, car = carDrive(p), tw = ease(ramp(p, 0.3, 0.8)), K = mkCam([lerp(-1.5, -3.0, p), 0.85, -2.2], lp3([car.pos[0], 1.0, car.pos[2]], [-0.8, 3.8, 13], tw), 950);   // READ: the camera follows the car through its turn, then tilts up to the pair as it leaves
  return WA.street3(K, c.t, { suv: car, tail: 1 });
});
// S25 (L26): a new envelope: the glove presses so hard the nib tears the paper, an ink blot spreads
// READ: no mailbox insert (it repeated S15 and would not match the damaged envelope): the whole shot is the POV, writing first
shot("S25", "L26", (c) => {
  const q = c.u / c.d, K = camAB(cam([1.62, 1.3, -11.4], [0.75, 0.3, -1.5], 1050), cam([1.6, 1.22, -11.15], [0.95, -0.05, -1.5], 1900), q, c.t);   // READ: zooms in on the nib so the paper buckling and tearing read
  return WA.watcherPOV(K, c.t, { write: 1, seed: 8820, press: ramp(q, 0.3, 0.65), tear: ramp(q, 0.6, 0.85), blot: ramp(q, 0.65, 1.0), street: { suv: false } });
});
// S26 (L27): daylight, glide along the lawn; the sale sign again, a different car pulls in
const car2At = (q) => { const a = glide(q), turn = ease((a - 0.5) / 0.3); return { pos: [lerp(-24, -7.15, ease(Math.min(1, a / 0.6))), 0.0, a < 0.6 ? 2.35 : lerp(2.35, 7.6, ease((a - 0.6) / 0.4))], yaw: lerp(0, PI / 2, turn), col: "#3f6a5a" }; };   // READ: arrives along the road, turns into the drive
shot("S26", "L27", (c) => {
  const p = c.u / c.d, K = camPath([cam([-5.0, 1.4, -2.6], [1.5, 2.0, 8.5], 900), cam([-5.5, 1.4, -2.6], [0.5, 2.0, 8.5], 900), cam([-6.0, 1.4, -2.6], [-1.0, 2.0, 8.5], 900)], p, c.t);   // READ: wide from the far kerb: the planted 2019 sign and the arriving car share the frame
  return WA.street3(K, c.t, { day: true, sign: true, signScale: 3.2, suv: false, car2: car2At(p) });
});
// S27 (L28): the police archive: glide along the shelves into darkness; a file box slides onto a shelf among hundreds
shot("S27", "L28", (c) => {
  const p = c.u / c.d, K = camPath([WA.ARCHIVE.cams.glide, WA.ARCHIVE.cams.lateral, WA.ARCHIVE.cams.slot], p, c.t);
  return WA.archive3(K, c.t, { slide: ramp(p, 0.25, 0.8), slideFrom: 0.22 });
});
// S28 (L29): from across the street at night, slow push: the two upstairs front windows are LIT now, curtains closed (pays off L02)
shot("S28", "L29", (c) => {
  const p = c.u / c.d, K = camAB(ST.lit, ST.litEnd, p, c.t);
  return WA.street3(K, c.t, { lit: true, suv: false });
});
// S29 (L30): the porch POV (as S1) once more: push past the glove toward the LIT windows, the pen starts writing; HARD CUT on the last word
shot("S29", "L30", (c) => {
  const p = c.u / c.d, K = camAB(F0, cam([1.5, 1.55, -10.0], [0.45, 0.9, -1.5], 1050), p, c.t);
  return WA.watcherPOV(K, c.t, { write: ramp(c.t, c.at, c.end - 0.5), seed: 8830, street: { lit: true, suv: false } });
});

// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s, i) => { s.at = s.start ? s.start() : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, at, end }) => ({ id, first, at, end }));
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y });
}
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${inner}`;
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  // READ: a few frames hit a degenerate door line inside the design module (undefined point); draw the nearest frame that works instead (<= 0.3 s away)
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) { const tt = clamp(t + off / FPS, s.at, s.end - 1e-4); try { body = s.fn({ t: tt, u: tt - s.at, d: s.d, at: s.at, end: s.end }); break; } catch (e) { setInk(1); } }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }
