// Motion check on a finished render of a code-drawn clip: snaps and frozen holds, measured on the pixels.
//   node tools/svg2d/motioncheck.mjs <video.mp4> --board <board.mjs> [--fps 30] [--hold 1.5] [--snap 4]
// Why: Hachishakusama (30 Nov) "some of the animations look badly animated": Sol's round 2 found 43 of 64 round-1 items still open,
// mostly snaps (a hand jumping chest to lap in one frame, a forearm popping into a window) and frozen holds. Builders checked
// fixes on stills, so neither showed, and nothing in the engine measured motion on the render.
// How: ffmpeg decodes the video once at 135x240 gray (one pass, ~10 s for 106 s); d[i] = mean absolute difference of frame i
// against frame i-1, over the lower two thirds only (the top third holds the subtitles, so caption changes don't count).
// The board's TIMELINE = [{id, at, end}] gives the cuts. Diffs within 2 frames of a cut (and across it) are ignored.
// Findings (all WARN, exit 0 always; a run of consecutive frames is one finding; time range = the frames that changed):
//   SNAP       inside one shot, a diff > --snap (4) x the median diff of the 0.5 s before it (the shot's median when under 5
//              frames precede it in the shot) AND >= SNAP_FLOOR (0.45 gray levels of 255): something jumped out of calm in
//              one frame (hand to lap, forearm into a window, a prop teleporting). Compared with what just happened, not the
//              shot median, so a shot with one busy stretch still shows a pop inside it.
//   DEAD_HOLD  inside one shot, a stretch longer than --hold (1.5) s where every diff < DEAD_FLOOR (0.4): nothing moves
//              (a camera push or sway is motion; one that is slow enough to stay under the floor does not count).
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
  if (!video || !o.board) { console.error("usage: motioncheck.mjs <video.mp4> --board <board.mjs> [--fps 30] [--hold 1.5] [--snap 4]"); process.exit(2); }
  const { TIMELINE } = await import(pathToFileURL(resolve(o.board)).href);
  if (!Array.isArray(TIMELINE)) throw new Error("board exports no TIMELINE");
  const t0 = Date.now(), fps = +o.fps, d = diffs(await decode(video, fps));
  const found = check(d, TIMELINE, { fps, hold: +o.hold, snap: +o.snap });
  for (const f of found) console.log(`${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.msg}`);
  const n = (k) => found.filter((f) => f.kind === k).length;
  console.log(`motioncheck: ${found.length} findings (${n("SNAP")} SNAP, ${n("DEAD_HOLD")} DEAD_HOLD) over ${(d.length / fps).toFixed(1)} s, ${TIMELINE.length} shots, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
