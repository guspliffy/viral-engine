// Preload for a PC without Playwright's own browser: every chromium.launch() uses the installed Google Chrome.
//   NODE_OPTIONS="--require <this file>" node tools/svg2d/...        (no shared tool is changed)
// The PC is short of memory and Chrome is the big part of a job, so all jobs share ONE place for it: a launch waits until the
// Chrome of the other job has closed. A child process of the holder goes straight on. Never waits longer than 7 minutes.
// Whoever holds the place opens Chrome only once 0.6 GB is free (waits up to 3 minutes, then goes on), and all of it runs below normal priority.
const Module = require("node:module"), fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const LOCK = path.join(os.tmpdir(), "green-ribbon-chrome.lock"), HELD = "GR_CHROME_HELD";
const WHERE = process.env.GR_CHROME ? { executablePath: process.env.GR_CHROME } : { channel: "chrome" };
const LEAN = ["--renderer-process-limit=1", "--disable-gpu", "--disable-extensions", "--mute-audio"];
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const roomy = async () => { for (const end = Date.now() + 180000; os.freemem() < 0.6 * 2 ** 30 && Date.now() < end; await nap(1000)); };
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
let open = 0;
const mine = () => { try { return +fs.readFileSync(LOCK, "utf8") === process.pid; } catch { return false; } };
const leave = () => { if (mine()) { try { fs.unlinkSync(LOCK); } catch {} } delete process.env[HELD]; };
const stale = () => {
  try {
    const pid = +fs.readFileSync(LOCK, "utf8");
    if (!pid) return Date.now() - fs.statSync(LOCK).mtimeMs > 5000;
    try { process.kill(pid, 0); return false; } catch (e) { return e.code === "ESRCH"; }
  } catch { return false; }
};
async function enter() {
  if (process.env[HELD]) return;
  for (const end = Date.now() + 420000; Date.now() < end; await nap(300)) {
    try { fs.writeFileSync(LOCK, String(process.pid), { flag: "wx" }); process.env[HELD] = String(process.pid); return; }
    catch (e) { if (e.code !== "EEXIST" && !(e.code === "EPERM" && fs.existsSync(LOCK))) return; }   // a sandbox that may not write here goes on without the lock
    if (stale()) { try { fs.unlinkSync(LOCK); } catch {} }
  }
}
process.on("exit", leave);
const load = Module._load;
Module._load = function (id, ...rest) {
  const m = load.call(this, id, ...rest);
  if ((id === "playwright" || id === "playwright-core") && m.chromium && !m.chromium.__chrome) {
    const launch = m.chromium.launch.bind(m.chromium);
    m.chromium.launch = async (o = {}) => {
      const first = !open++;
      if (first) await enter();
      try {
        if (first && !(process.env[HELD] && process.env[HELD] !== String(process.pid))) await roomy();
        const b = await launch({ ...WHERE, ...o, args: [...LEAN, ...(o.args ?? [])] });
        b.on("disconnected", () => { if (!--open) leave(); });
        return b;
      } catch (e) { if (!--open) leave(); throw e; }
    };
    m.chromium.__chrome = true;
  }
  return m;
};
