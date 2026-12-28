// Preload for a PC without Playwright's own browser: every chromium.launch() uses the installed Google Chrome.
//   NODE_OPTIONS="--require <this file>" node tools/svg2d/...        (no shared tool is changed)
const Module = require("node:module"), load = Module._load;
Module._load = function (id, ...rest) {
  const m = load.call(this, id, ...rest);
  if ((id === "playwright" || id === "playwright-core") && m.chromium && !m.chromium.__chrome) {
    const launch = m.chromium.launch.bind(m.chromium);
    m.chromium.launch = (o = {}) => launch({ channel: "chrome", ...o });
    m.chromium.__chrome = true;
  }
  return m;
};
