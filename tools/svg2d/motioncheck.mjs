// Motion check on a finished render of a code-drawn clip: snaps, frozen holds and pops at cuts, measured on the pixels.
//   node tools/svg2d/motioncheck.mjs <video.mp4> [--board <board.mjs>] [--speed 1.05] [--fps 30] [--hold 1.5] [--snap 4]
// Why: Hachishakusama (30 Nov) "some of the animations look badly animated": Sol's round 2 found 43 of 64 round-1 items still open,
// mostly snaps (a hand jumping chest to lap in one frame, a forearm popping into a window) and frozen holds. Builders checked
// fixes on stills, so neither showed, and nothing in the engine measured motion on the render.
// How: ffmpeg decodes the video once at 135x240 gray (one pass, ~10 s for 106 s); d[i] = mean absolute difference of frame i
// against frame i-1, over the lower two thirds only (the top third holds the subtitles, so caption changes don't count).
// The board's TIMELINE = [{id, at, end}] gives the cuts, its CUTS = [seconds] (optional) the cuts inside a shot (framings A / B; 24 Dec 2026,
// Red or blue: 6 of 16 SNAPs came from planned cuts). Diffs within 2 frames of a cut (and across it) are ignored.
// Findings (all WARN, exit 0 always; a run of consecutive frames is one finding; time range = the frames that changed):
//   SNAP       inside one shot, a diff > --snap (4) x the median diff of the 0.5 s before it (the shot's median when under 5
//              frames precede it in the shot) AND >= SNAP_FLOOR (0.45 gray levels of 255): something jumped out of calm in
//              one frame (hand to lap, forearm into a window, a prop teleporting). Compared with what just happened, not the
//              shot median, so a shot with one busy stretch still shows a pop inside it.
//   DEAD_HOLD  inside one shot, a stretch longer than --hold (1.5) s where every diff < DEAD_FLOOR (0.4): nothing moves
//              (a camera push or sway is motion; one that is slow enough to stay under the floor does not count).
//   CUT_POP    (1 Dec, pixels only, board not needed) within 8 frames of a hard cut found in the pixels (diff >= 8 and > 6 x
//              the 15 frames before), a single-frame spike >= 0.8, >= 2 x that side's median and >= 1.9 x both neighbours:
//              something pops in or out right at a cut, where SNAP's 2-frame cut guard can't see it (Yuki-onna final 53.73 s:
//              a 2-frame doubled Minokichi after the S19->20 cut, open in the delivery; 3 CUT_POP on its 39 cuts).
// A finding is a prompt to look at the strip, not a verdict: a quick intended whip, a flash or a deliberate still beat is
// fine, say so in the delivery. It only sees pixels: a body locked to a moving camera (Hachishakusama FIX 10) reads as motion.
// Prints: time range, kind, shot id, numbers; then a summary line.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn } from "node:child_process";

export const W = 135, H = 240, TOP_SKIP = Math.round(H / 3); // rows ignored (subtitles)
export const CUT_GUARD = 2;                                   // frames either side of a cut that are ignored
export const SNAP_FLOOR = 0.45;                               // SNAP: absolute diff the spike must reach (gray levels)
export const DEAD_FLOOR = 0.4;                                // DEAD_HOLD: every diff in the stretch is below this
export const SNAP_WINDOW_S = 0.5;                             // SNAP: the calm it is compared with

// frame-to-frame diffs from raw gray frames (Buffer of n*W*H bytes): d[0] = 0, d[i] = frame i vs i-1
export function diffs(buf) {
  const F = W * H, n = Math.floor(buf.length / F), d = new Float64Array(n), a = TOP_SKIP * W, cnt = F - a;
  for (let i = 1; i < n; i++) {
    let s = 0;
    for (let p = a, o = i * F, q = (i - 1) * F; p < F; p++) s += Math.abs(buf[o + p] - buf[q + p]);
    d[i] = s / cnt;
  }
  return d;
}
const median = (xs) => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

// MOVEMENT: how much of the picture moves. Per second the median share (%) of pixels that change by more than 6 gray levels within
// 0.1 s, below the captions. DEAD_HOLD only sees a frozen picture; a film can blink and drizzle in every frame and still feel still.
// Measured 30 Dec 2026: La Llorona's first cut 9.6 (Jonny: "too many still scenes"), her second cut 21.2; Kuntilanak 16.6, Okiku 16.3, Pocong 13.9 (all liked).
export const MOVE_FILM = 12, MOVE_SECOND = 3, MOVE_GRAY = 6;
export function movement(buf, fps = 30) {
  const F = W * H, n = Math.floor(buf.length / F), a = TOP_SKIP * W, st = Math.max(1, Math.round(fps / 10)), per = [];
  for (let s = 0; (s + 1) * fps < n; s++) {
    const v = [];
    for (let i = s * fps; i < (s + 1) * fps; i += st) { let c = 0; const o = i * F, q = Math.min(n - 1, i + st) * F; for (let p = a; p < F; p++) if (Math.abs(buf[o + p] - buf[q + p]) > MOVE_GRAY) c++; v.push(100 * c / (F - a)); }
    per.push(median(v));
  }
  const still = []; per.forEach((v, i) => { if (v >= MOVE_SECOND) return; const l = still.at(-1); l && l[1] === i ? (l[1] = i + 1) : still.push([i, i + 1]); });
  return { film: median(per), per, still };
}

// a shot with cuts inside it -> one piece per picture, same id; a time on or outside the shot's own ends changes nothing
export function splitAtCuts(shots, cuts = []) {
  return shots.flatMap((s) => { const c = [...new Set(cuts)].filter((t) => t > s.at && t < s.end).sort((x, y) => x - y), e = [s.at, ...c, s.end]; return e.slice(1).map((end, i) => ({ ...s, at: e[i], end })); });
}

// d = per-frame diffs, shots = [{id, at, end}] (s). Returns [{ t0, t1, kind, id, msg }] sorted by time.
export function check(d, shots, { fps = 30, hold = 1.5, snap = 4, snapFloor = SNAP_FLOOR, deadFloor = DEAD_FLOOR } = {}) {
  const out = [], tt = (f) => +(f / fps).toFixed(2), win = Math.round(SNAP_WINDOW_S * fps);
  for (const s of shots) {
    // diff i lies wholly inside the shot when frames i-1 and i both do; keep it clear of both cuts
    const a = Math.round(s.at * fps), b = Math.min(Math.round(s.end * fps), d.length);
    const lo = a + CUT_GUARD, hi = b - CUT_GUARD; // usable diff indices lo..hi-1
    if (hi - lo < 3) continue;
    const smed = median(Array.from(d.subarray(lo, hi)));
    const ref = (i) => Math.max(i - lo >= 5 ? median(Array.from(d.subarray(Math.max(lo, i - win), i))) : smed, 1e-6);
    const isSnap = (i) => d[i] >= snapFloor && d[i] > snap * ref(i);
    for (let i = lo; i < hi; i++) {
      if (!isSnap(i)) continue;
      let j = i, pk = i;
      while (j + 1 < hi && isSnap(j + 1)) { j++; if (d[j] > d[pk]) pk = j; }
      out.push({ t0: tt(i - 1), t1: tt(j), kind: "SNAP", id: s.id, msg: `diff ${d[pk].toFixed(2)} = ${(d[pk] / ref(pk)).toFixed(1)} x ${ref(pk).toFixed(2)} (median before)` });
      i = j;
    }
    for (let i = lo; i < hi; i++) {
      if (d[i] >= deadFloor) continue;
      let j = i, mx = d[i];
      while (j + 1 < hi && d[j + 1] < deadFloor) { j++; mx = Math.max(mx, d[j]); }
      const len = (j - i + 1) / fps;
      if (len > hold) out.push({ t0: tt(i - 1), t1: tt(j), kind: "DEAD_HOLD", id: s.id, msg: `${len.toFixed(1)} s with every diff < ${deadFloor} (max ${mx.toFixed(2)})` });
      i = j;
    }
  }
  return out.sort((x, y) => x.t0 - y.t0);
}

export const CUT_D = 8, CUT_X = 6, POP_WIN = 8, POP_X = 2, POP_NB = 1.9, POP_FLOOR = 0.8;
// hard cuts found in the pixels (frame indices), so this works on any render and at the posted speed
export function pixelCuts(d) {
  const out = [];
  for (let i = 1; i < d.length; i++) if (d[i] >= CUT_D && d[i] > CUT_X * Math.max(median(Array.from(d.subarray(Math.max(1, i - 15), i))), 0.3)) out.push(i);
  return out;
}
export function cutPops(d, { fps = 30 } = {}) {
  const cuts = pixelCuts(d), out = [], tt = (f) => +(f / fps).toFixed(2), n = d.length;
  // cut frames within 3 frames of each other are one cut (a whip, a flash, a dissolve): [first, last]
  const groups = [];
  for (const c of cuts) groups.length && c - groups.at(-1)[1] <= 3 ? (groups.at(-1)[1] = c) : groups.push([c, c]);
  const isCut = new Set(groups.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => a + k))), done = new Set();
  for (const [g0, g1] of groups) for (const side of [-1, 1]) {
    const c = side < 0 ? g0 : g1;
    const ref = side < 0 ? d.subarray(Math.max(1, c - 24), Math.max(1, c - 9)) : d.subarray(Math.min(n, c + 9), Math.min(n, c + 24));
    const m = Math.max(median(Array.from(ref)), 0.2);
    const lim = POP_FLOOR > POP_X * m ? POP_FLOOR : POP_X * m, seen = new Set();
    for (let k = 1; k <= POP_WIN; k++) {
      const i = c + side * k;
      if (i < 2 || i >= n - 1 || isCut.has(i) || seen.has(i) || d[i] < lim) continue;
      // a run of up to 3 raised diffs (a flash goes up and back down), standing well above the frames around it
      let a = i, b = i;
      while (a - 1 > 1 && !isCut.has(a - 1) && d[a - 1] >= lim && b - a < 3) a--;
      while (b + 1 < n - 1 && !isCut.has(b + 1) && d[b + 1] >= lim && b - a < 3) b++;
      for (let j = a; j <= b; j++) seen.add(j);
      const outer = Math.max(isCut.has(a - 1) ? 0 : d[a - 1], isCut.has(b + 1) ? 0 : d[b + 1]);
      let lo = Infinity, pk = a; for (let j = a; j <= b; j++) { lo = Math.min(lo, d[j]); if (d[j] > d[pk]) pk = j; }
      if (b - a < 3 && lo >= POP_NB * outer && !done.has(a) && done.add(a))
        out.push({ t0: tt(a - 1), t1: tt(b), kind: "CUT_POP", id: `cut@${tt(c)}`, msg: `${Math.abs(pk - c)} frame${Math.abs(pk - c) > 1 ? "s" : ""} ${side < 0 ? "before" : "after"} the cut at ${tt(c)} s: diff ${d[pk].toFixed(2)} = ${(d[pk] / m).toFixed(1)} x` });
    }
  }
  return out.sort((x, y) => x.t0 - y.t0);
}

function decode(video, fps) {
  return new Promise((res, rej) => {
    const p = spawn("ffmpeg", ["-v", "error", "-i", video, "-vf", `fps=${fps},scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"]);
    const chunks = []; let err = "";
    p.stdout.on("data", (c) => chunks.push(c)); p.stderr.on("data", (c) => (err += c));
    p.on("error", rej); p.on("close", (code) => (code ? rej(new Error("ffmpeg: " + err)) : res(Buffer.concat(chunks))));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), pos = [], o = { fps: 30, hold: 1.5, snap: 4 };
  for (let i = 0; i < a.length; i++) a[i].startsWith("--") ? (o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
  const [video] = pos;
  if (!video) { console.error("usage: motioncheck.mjs <video.mp4> [--board <board.mjs>] [--speed 1.05] [--fps 30] [--hold 1.5] [--snap 4]  (no board: CUT_POP only)"); process.exit(2); }
  let TIMELINE = [], shotN = 0;
  if (o.board) {
    const B = await import(pathToFileURL(resolve(o.board)).href);
    if (!Array.isArray(B.TIMELINE)) throw new Error("board exports no TIMELINE");
    shotN = B.TIMELINE.length; TIMELINE = splitAtCuts(B.TIMELINE, B.CUTS ?? []);
    const sp = +(o.speed || 1); // a posted-speed render: board times shrink by the speed
    if (sp !== 1) TIMELINE = TIMELINE.map((s) => ({ ...s, at: s.at / sp, end: s.end / sp }));
  }
  const t0 = Date.now(), fps = +o.fps, raw = await decode(video, fps), d = diffs(raw), mv = movement(raw, fps);
  const found = [...check(d, TIMELINE, { fps, hold: +o.hold, snap: +o.snap }), ...cutPops(d, { fps })].sort((x, y) => x.t0 - y.t0);
  for (const f of found) console.log(`${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.msg}`);
  const n = (k) => found.filter((f) => f.kind === k).length;
  console.log(`${mv.film < MOVE_FILM ? "WARN" : "ok  "} MOVEMENT  ${mv.film.toFixed(1)} % of the picture moves (median second; under ${MOVE_FILM} % the film feels like still pictures: travelling camera, idle sway, water, wind)${mv.still.length ? `; nearly still seconds: ${mv.still.map(([p, q]) => (q - p > 1 ? `${p}-${q}` : p)).join(", ")}` : ""}`);
  console.log(`motioncheck: ${found.length} findings (${n("SNAP")} SNAP, ${n("DEAD_HOLD")} DEAD_HOLD, ${n("CUT_POP")} CUT_POP) over ${(d.length / fps).toFixed(1)} s, ${shotN} shots${TIMELINE.length > shotN ? ` + ${TIMELINE.length - shotN} cuts inside them` : ""}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
