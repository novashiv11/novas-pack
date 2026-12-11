// Playwright from the project (CI) or the preinstalled copy (cloud sessions).
try { module.exports = require("playwright"); } catch { module.exports = require("/opt/node-tools/node_modules/playwright"); }
