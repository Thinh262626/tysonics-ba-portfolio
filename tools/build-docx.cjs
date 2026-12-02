// Builds a Word (.docx) version of every Markdown document, plus one combined file.
// Mermaid diagrams come from word/diagrams (run render-diagrams.cjs first).
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { marked } = require("marked");
const d = require("docx");
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "word");
const PAGE_W = 9071; // A4 width minus 2 × 1 inch margins, in DXA
const FONT = "Times New Roman"; // document standard: TNR 13, line spacing 1.5, margins 20/20/30/20 mm

const docs = [
  "README.md",
  ...fs.readdirSync(path.join(ROOT, "docs"), { recursive: true })
    .filter((f) => f.endsWith(".md")).sort().map((f) => path.join("docs", f)),
];

function inline(tokens, base = {}) {
  const runs = [];
  for (const t of tokens || []) {
    if (t.type === "strong") runs.push(...inline(t.tokens, { ...base, bold: true }));
    else if (t.type === "em") runs.push(...inline(t.tokens, { ...base, italics: true }));
    else if (t.type === "codespan") runs.push(new d.TextRun({ ...base, text: unescape(t.text), font: "Consolas", shading: { type: d.ShadingType.CLEAR, fill: "F2F2F2" } }));
    else if (t.type === "link") {
      if (/^https?:/.test(t.href)) runs.push(new d.ExternalHyperlink({ link: t.href, children: inline(t.tokens, { ...base, style: "Hyperlink" }) }));
      else runs.push(...inline(t.tokens, base));
    } else if (t.type === "br") runs.push(new d.TextRun({ break: 1 }));
    else if (t.type === "html") {
      if (/<br\s*\/?>/i.test(t.text)) runs.push(new d.TextRun({ break: 1 }));
    } else if (t.tokens) runs.push(...inline(t.tokens, base));
    else runs.push(new d.TextRun({ font: FONT, ...base, text: unescape(t.text ?? t.raw ?? "") }));
  }
  return runs;
}
function unescape(s) {
  return String(s).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
// Table cells may contain <br>; marked keeps them as html tokens inside the cell
function cellParas(tokens, opts) {
  const parts = [[]];
  for (const t of tokens || []) {
    if (t.type === "html" && /<br\s*\/?>/i.test(t.text)) parts.push([]);
    else parts[parts.length - 1].push(t);
  }
  return parts.map((p) => new d.Paragraph({ spacing: { before: 20, after: 20, line: 240, lineRule: "auto" }, children: inline(p, opts) }));
}

function blocks(tokens, ctx) {
  const out = [];
  for (const t of tokens) {
    switch (t.type) {
      case "heading": {
        const level = [d.HeadingLevel.TITLE, d.HeadingLevel.HEADING_1, d.HeadingLevel.HEADING_2, d.HeadingLevel.HEADING_3, d.HeadingLevel.HEADING_4][Math.min(t.depth, 4)];
        out.push(new d.Paragraph({ heading: t.depth === 1 ? d.HeadingLevel.TITLE : level, children: inline(t.tokens) }));
        break;
      }
      case "paragraph": {
        const imgTok = (t.tokens || []).length === 1 && t.tokens[0].type === "image" ? t.tokens[0] : null;
        if (imgTok && ctx.dir && /\.png$/i.test(imgTok.href) && !/^https?:/.test(imgTok.href)) {
          const buf = fs.readFileSync(path.join(ctx.dir, imgTok.href));
          const w = buf.readUInt32BE(16), hgt = buf.readUInt32BE(20);
          const k = Math.min(600 / w, 620 / hgt);
          out.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { before: 120, after: 160 },
            children: [new d.ImageRun({ type: "png", data: buf, transformation: { width: Math.round(w * k), height: Math.round(hgt * k) } })] }));
          break;
        }
        out.push(new d.Paragraph({ alignment: d.AlignmentType.JUSTIFIED, spacing: { before: 120, after: 120 }, children: inline(t.tokens) }));
        break;
      }
      case "blockquote":
        for (const p of t.tokens.filter((x) => x.type === "paragraph"))
          out.push(new d.Paragraph({
            spacing: { after: 120 }, indent: { left: 360 },
            border: { left: { style: d.BorderStyle.SINGLE, size: 18, color: "1F3A5F", space: 8 } },
            shading: { type: d.ShadingType.CLEAR, fill: "F7F4EE" },
            children: inline(p.tokens, { italics: true }),
          }));
        break;
      case "list":
        t.items.forEach((it, i) => {
          const para = it.tokens.find((x) => x.type === "text" || x.type === "paragraph");
          out.push(new d.Paragraph({
            numbering: { reference: t.ordered ? "num" : "bullet", level: ctx.listLevel || 0, instance: t.ordered ? ctx.listInstance++ * 0 + ctx.olId : undefined },
            spacing: { after: 60 },
            children: inline(para?.tokens || [{ type: "text", text: it.text }]),
          }));
          const nested = it.tokens.filter((x) => x.type === "list");
          if (nested.length) out.push(...blocks(nested, { ...ctx, listLevel: (ctx.listLevel || 0) + 1 }));
        });
        if (t.ordered) ctx.olId++;
        break;
      case "table": {
        const cols = t.header.length;
        // Width per column: at least its longest word (so IDs never break letter by letter),
        // the rest shared by typical text length.
        const words = (txt) => String(txt).split(/\s+/).reduce((m, w) => Math.max(m, w.length), 0);
        const colTexts = t.header.map((h, i) => [h.text, ...t.rows.map((r) => r[i]?.text || "")]);
        const minW = colTexts.map((arr) => Math.min(2600, Math.max(...arr.map(words)) * 118 + 260));
        const avg = colTexts.map((arr) => arr.reduce((a, x) => a + Math.min(90, x.length), 0) / arr.length);
        let widths = minW.slice();
        let spare = PAGE_W - widths.reduce((a, b) => a + b, 0);
        if (spare < 0) {
          const k = PAGE_W / widths.reduce((a, b) => a + b, 0);
          widths = widths.map((w) => Math.floor(w * k));
        } else {
          const need = avg.map((a, i) => Math.max(0, a * 118 - minW[i] + 260));
          const tot = need.reduce((a, b) => a + b, 0) || 1;
          widths = widths.map((w, i) => w + Math.floor((spare * need[i]) / tot));
        }
        widths[widths.length - 1] += PAGE_W - widths.reduce((a, b) => a + b, 0);
        const size = cols > 4 ? 20 : 22;
        const mkRow = (cells, header) => new d.TableRow({
          tableHeader: header,
          children: cells.map((c, i) => new d.TableCell({
            width: { size: widths[i], type: d.WidthType.DXA },
            shading: header ? { type: d.ShadingType.CLEAR, fill: "EEF1F5" } : undefined,
            margins: { top: 60, bottom: 60, left: 90, right: 90 },
            children: cellParas(c.tokens, header ? { bold: true, color: "1A1A1A", size } : { size }),
          })),
        });
        out.push(new d.Table({
          width: { size: PAGE_W, type: d.WidthType.DXA }, columnWidths: widths,
          borders: Object.fromEntries(["top", "bottom", "left", "right", "insideHorizontal", "insideVertical"].map((k) => [k, { style: d.BorderStyle.SINGLE, size: 4, color: "BFC7D2" }])),
          rows: [mkRow(t.header, true), ...t.rows.map((r) => mkRow(r, false))],
        }));
        out.push(new d.Paragraph({ spacing: { after: 120 }, children: [] }));
        break;
      }
      case "code": {
        if (t.lang === "mermaid") {
          const h = crypto.createHash("sha1").update(t.text + "\n").digest("hex").slice(0, 12);
          const file = path.join(OUT, "diagrams", h + ".png");
          if (!fs.existsSync(file)) throw new Error("diagram not rendered: " + h + " — run tools/render-diagrams.cjs");
          const buf = fs.readFileSync(file);
          const w = buf.readUInt32BE(16), hgt = buf.readUInt32BE(20);
          const maxW = 600, maxH = 560;
          const k = Math.min(maxW / w, maxH / hgt);
          out.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { before: 120, after: 160 },
            children: [new d.ImageRun({ type: "png", data: buf, transformation: { width: Math.round(w * k), height: Math.round(hgt * k) } })] }));
        } else {
          for (const line of t.text.split("\n"))
            out.push(new d.Paragraph({
              spacing: { before: 0, after: 0 }, shading: { type: d.ShadingType.CLEAR, fill: "F2F2F2" },
              children: [new d.TextRun({ text: line || " ", font: "Consolas", size: 20 })],
            }));
          out.push(new d.Paragraph({ spacing: { after: 120 }, children: [] }));
        }
        break;
      }
      case "hr":
        out.push(new d.Paragraph({ border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: "7F7F7F", space: 1 } }, spacing: { after: 160 }, children: [] }));
        break;
      default:
        break; // space, html comments
    }
  }
  return out;
}

function makeDoc(children) {
  const h = (size, before, after) => ({ run: { font: FONT, size, bold: true, color: "000000" }, paragraph: { spacing: { before, after }, keepNext: true } });
  return new d.Document({
    creator: "Lê Tần Thịnh", title: "TYSONICS Learning Platform – BA documentation",
    styles: {
      default: {
        document: { run: { font: FONT, size: 26 }, paragraph: { spacing: { line: 360, lineRule: "auto", before: 120, after: 120 } } },
        title: { run: { font: FONT, size: 32, bold: true, color: "000000" }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
        heading1: h(28, 320, 160), heading2: h(26, 240, 120), heading3: h(26, 200, 100), heading4: h(26, 160, 80),
      },
    },
    numbering: {
      config: [
        { reference: "bullet", levels: [0, 1, 2].map((l) => ({ level: l, format: d.LevelFormat.BULLET, text: ["•", "◦", "▪"][l], alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 360 * (l + 1), hanging: 260 } } } })) },
        { reference: "num", levels: [0, 1].map((l) => ({ level: l, format: d.LevelFormat.DECIMAL, text: `%${l + 1}.`, alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 360 * (l + 1), hanging: 300 } } } })) },
      ],
    },
    sections: children.map((ch, i) => ({
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 1134 } } },
      headers: { default: new d.Header({ children: [new d.Paragraph({ alignment: d.AlignmentType.RIGHT, children: [new d.TextRun({ text: "TYSONICS Learning Platform · Business Analysis", size: 20, color: "595959" })] })] }) },
      footers: { default: new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [new d.TextRun({ children: [d.PageNumber.CURRENT], size: 22 })] })] }) },
      children: ch,
    })),
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const all = [];
  for (const rel of docs) {
    const md = fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/^---\n[\s\S]*?\n---\n/, ""); // drop ADR front matter
    const ctx = { listLevel: 0, olId: 0, listInstance: 0, dir: path.dirname(path.join(ROOT, rel)) };
    const children = blocks(marked.lexer(md), ctx);
    all.push(children);
    const name = rel === "README.md" ? "00-README-case-study" : path.basename(rel, ".md");
    fs.writeFileSync(path.join(OUT, name + ".docx"), await d.Packer.toBuffer(makeDoc([children])));
  }
  const fresh = [];
  for (const rel of docs) {
    const md = fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
    fresh.push(blocks(marked.lexer(md), { listLevel: 0, olId: 0, listInstance: 0, dir: path.dirname(path.join(ROOT, rel)) }));
  }
  fs.writeFileSync(path.join(OUT, "TYSONICS-BA-Portfolio-Full.docx"), await d.Packer.toBuffer(makeDoc(fresh)));
  console.log(`Built ${docs.length} documents + 1 combined file in word/`);
})().catch((e) => { console.error(e); process.exit(1); });
