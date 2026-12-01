// Renders every ```mermaid block in the docs to PNG (for the Word build).
// Output: word/diagrams/<hash>.png — file name = hash of the diagram source.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "word/diagrams");
fs.mkdirSync(OUT, { recursive: true });
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory() && !["node_modules", ".git", "word"].includes(e.name)) walk(p); else if (p.endsWith(".md")) files.push(p); } })(ROOT);
const blocks = [];
for (const f of files) for (const m of fs.readFileSync(f, "utf8").matchAll(/```mermaid\n([\s\S]*?)```/g)) blocks.push(m[1]);
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1100, height: 900 } });
  await p.setContent(`<html><body style="margin:0;background:#fff"><div id="c"></div><script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script></body></html>`);
  await p.waitForFunction(() => window.mermaid);
  await p.evaluate(() => mermaid.initialize({ startOnLoad: false, theme: "neutral", fontFamily: "Arial" }));
  let n = 0;
  for (const src of blocks) {
    const h = crypto.createHash("sha1").update(src).digest("hex").slice(0, 12);
    const file = path.join(OUT, h + ".png");
    if (fs.existsSync(file)) continue;
    const ok = await p.evaluate(async (s) => { try { const { svg } = await mermaid.render("g" + Math.random().toString(36).slice(2), s); document.getElementById("c").innerHTML = svg; return true; } catch (e) { return String(e); } }, src);
    if (ok !== true) { console.error("FAILED diagram", h, ok); process.exitCode = 1; continue; }
    const el = await p.$("#c svg");
    await el.screenshot({ path: file, omitBackground: false });
    n++;
  }
  console.log(`diagrams: ${blocks.length} total, ${n} rendered`);
  await b.close();
})();
