// Renders each wireframe board in docs/04-design/wireframes/src/wireframes.html to a PNG.
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const DIR = path.resolve(__dirname, "../docs/04-design/wireframes");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 900 } });
  await p.goto("file://" + path.join(DIR, "src/wireframes.html"), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  for (const id of ["w01", "w02", "w03", "w04", "w05"]) {
    await p.locator("#" + id).screenshot({ path: path.join(DIR, id.toUpperCase().replace("W", "W-") + ".png") });
  }
  await b.close();
  console.log("wireframes rendered");
})();
