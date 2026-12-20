// Build script for the DS notes site.
// Converts src/*.md into static HTML pages (math pre-rendered with KaTeX).
//
//   npm install          (once)
//   npm run build        -> writes published pages into this folder
//   npm run preview      -> writes ALL chapters (incl. unpublished) into _preview/
//
// Cross references written as "§4.2" (same chapter) or "03 §2.5" (other chapter)
// become links automatically. Links to missing or unpublished sections are left
// as plain text, so the site never has broken links.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";
import katex from "katex";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW = process.argv.includes("--preview");
const OUT = PREVIEW ? path.join(ROOT, "_preview") : ROOT;
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "chapters.json"), "utf8"));
const chapters = config.chapters.map((c) => ({ ...c, live: PREVIEW || c.published }));
const live = chapters.filter((c) => c.live);
const MERMAID_URL = "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs";

marked.setOptions({ gfm: true });

// ---------- helpers ----------
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const stripTags = (s) => s.replace(/<[^>]+>/g, "");
const decode = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function sectionId(text) {
  const t = decode(stripTags(text)).replace(/^[^\w]+/u, "").trim();
  const m = t.match(/^(\d+[A-Za-z]?(?:\.(?:\d+|x))*)\.?(?:\s|$)/);
  if (m) return "s-" + m[1].toLowerCase().replace(/\./g, "-");
  const slug = t
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "section";
}

// ---------- markdown -> html (with math placeholders) ----------
function renderMarkdown(md) {
  const math = [];
  const lines = md.split("\n");
  let inFence = false;
  const out = lines.map((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return line;
    }
    if (inFence) return line;
    const isTable = /^\s*\|/.test(line);
    // protect inline code
    const codes = [];
    let l = line.replace(/`[^`]*`/g, (m) => {
      codes.push(m);
      return `KXCODE${codes.length - 1}X`;
    });
    const put = (tex, display) => {
      if (isTable) tex = tex.replace(/\\\|/g, "|");
      math.push({ tex, display });
      return `KXMATH${math.length - 1}X`;
    };
    l = l.replace(/\$\$(.+?)\$\$/g, (_, t) => put(t, true));
    l = l.replace(/(^|[^\\$])\$(?!\s)([^$\n]+?)(?<![\s\\])\$(?!\d)/g, (_, pre, t) => pre + put(t, false));
    l = l.replace(/KXCODE(\d+)X/g, (_, i) => codes[+i]);
    return l;
  });
  let html = marked.parse(out.join("\n"));

  // mermaid blocks
  html = html.replace(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
    (_, src) => `<figure class="diagram"><pre class="mermaid">${src}</pre></figure>`
  );
  // plain code / ascii art
  html = html.replace(/<pre><code(?: class="language-(\w+)")?>/g, (_, lang) =>
    lang ? `<pre class="code" data-lang="${lang}"><code>` : `<pre class="code ascii"><code>`
  );
  // scrollable tables
  html = html.replace(/<table>/g, '<div class="table-wrap" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>");
  // callout flavours for blockquotes
  html = html.replace(/<blockquote>\s*<p>([\s\S]{0,12})/g, (m, start) => {
    const t = decode(stripTags(start));
    let cls = "note";
    if (t.includes("⚠")) cls = "warn";
    else if (t.includes("✅")) cls = "ok";
    else if (t.includes("📝") || t.includes("🔑") || t.includes("⏱")) cls = "tip";
    return m.replace("<blockquote>", `<blockquote class="callout ${cls}">`);
  });
  return { html, math };
}

function restoreMath(html, math) {
  return html.replace(/KXMATH(\d+)X/g, (_, i) => {
    const { tex, display } = math[+i];
    const rendered = katex.renderToString(decode(tex), { displayMode: display, throwOnError: false, strict: "ignore" });
    return display ? `<div class="math-display">${rendered}</div>` : rendered;
  });
}

// ---------- heading ids + toc ----------
function addHeadingIds(html) {
  const used = new Set();
  const toc = [];
  html = html.replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (_, lvl, inner) => {
    let id = sectionId(inner);
    let k = 2;
    const base = id;
    while (used.has(id)) id = `${base}-${k++}`;
    used.add(id);
    if (lvl === "2" || lvl === "3") toc.push({ lvl: +lvl, id, inner });
    return `<h${lvl} id="${id}"><a class="anchor" href="#${id}" aria-label="Link to this section">#</a>${inner}</h${lvl}>`;
  });
  return { html, ids: used, toc };
}

// ---------- cross references ----------
function linkRefs(html, chap, idMap) {
  // split into tags and text; skip text inside pre/code/a/h1-h4
  const parts = html.split(/(<[^>]+>)/);
  let skip = 0;
  const skipTags = /^(pre|code|a|h[1-4])$/;
  return parts
    .map((p) => {
      if (p.startsWith("<")) {
        const m = p.match(/^<(\/?)([a-z0-9]+)/i);
        if (m && skipTags.test(m[2].toLowerCase())) skip += m[1] ? -1 : 1;
        return p;
      }
      if (skip > 0) return p;
      return p.replace(/(?:\b(0[0-6])\s)?§\s?(\d+[A-Z]?(?:\.(?:\d+|x))*)/g, (whole, cnum, sec) => {
        const target = cnum ? chapters.find((c) => c.num === String(+cnum)) : chap;
        if (!target || !target.live) return whole;
        const ids = idMap.get(target.slug);
        let parts2 = sec.toLowerCase().split(".");
        while (parts2.length) {
          const id = "s-" + parts2.join("-");
          if (ids && ids.has(id)) {
            const href = target === chap ? `#${id}` : `${target.slug}.html#${id}`;
            return `<a class="xref" href="${href}">${whole}</a>`;
          }
          parts2.pop();
        }
        return whole;
      });
    })
    .join("");
}

// ---------- page templates ----------
const themeBoot = `<script>(function(){try{var t=localStorage.getItem("dsn-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})();</script>`;

function head({ title, description, hasMath }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#F7F6F1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#18201D" media="(prefers-color-scheme: dark)">
<link rel="icon" href="../myicon.ico">
${themeBoot}
${hasMath ? '<link rel="stylesheet" href="assets/katex/katex.min.css">' : ""}
<link rel="stylesheet" href="assets/style.css">
</head>`;
}

function topbar(withToc) {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="./"><span class="brand-mark" aria-hidden="true">ds</span><span>DS Notes</span></a>
    <div class="topbar-actions">
      ${withToc ? '<button class="btn-icon" id="toc-toggle" aria-controls="toc" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>Contents</span></button>' : ""}
      <button class="btn-icon" id="theme-toggle" aria-label="Toggle dark mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
    </div>
  </div>
</header>`;
}

const footer = `<footer class="site-footer">
  <p>Notes for bachelor students · ${esc(config.author)} · <a href="../">nabinkhadka.github.io</a></p>
</footer>`;

function chapterPage(chap, body, toc, hasMermaid) {
  const idx = live.indexOf(chap);
  const prev = live[idx - 1];
  const next = live[idx + 1];
  const meta = [chap.num === "0" ? "Overview" : `Chapter ${chap.num}`, chap.short !== `Unit ${chap.num}` ? null : `Unit ${chap.num}`, chap.hours ? `${chap.hours} hrs` : null]
    .filter(Boolean)
    .join(" · ");
  const tocHtml = toc
    .map((t) => `<li class="l${t.lvl}"><a href="#${t.id}">${t.inner.replace(/<\/?a[^>]*>/g, "")}</a></li>`)
    .join("\n");
  const chapNav = live
    .map((c) => `<li${c === chap ? ' class="current"' : ""}><a href="${c.slug}.html"><span class="num">${c.num === "0" ? "★" : c.num}</span>${esc(c.title)}</a></li>`)
    .join("");
  return `${head({ title: `${chap.title} · ${config.title}`, description: chap.blurb, hasMath: true })}
<body class="page-chapter">
${topbar(true)}
<div class="layout">
  <aside class="toc" id="toc" aria-label="Table of contents">
    <div class="toc-inner">
      <div class="toc-head"><span>On this page</span><button class="btn-icon toc-close" id="toc-close" aria-label="Close contents">✕</button></div>
      <ol class="toc-list">${tocHtml}</ol>
      <div class="toc-head small"><span>Chapters</span></div>
      <ol class="chap-list">${chapNav}</ol>
    </div>
  </aside>
  <div class="toc-backdrop" id="toc-backdrop" hidden></div>
  <main id="main" class="content">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./">All chapters</a> <span aria-hidden="true">/</span> <span>${esc(chap.short)}</span></nav>
    <header class="chapter-head">
      <p class="eyebrow">${esc(meta)}</p>
      <h1>${esc(chap.title)}</h1>
      <p class="lede">${esc(chap.blurb)}</p>
    </header>
    <article class="prose">
${body}
    </article>
    <nav class="pager" aria-label="Chapter navigation">
      ${prev ? `<a class="pager-link prev" href="${prev.slug}.html"><span class="dir">← Previous</span><span class="ttl">${esc(prev.title)}</span></a>` : "<span></span>"}
      ${next ? `<a class="pager-link next" href="${next.slug}.html"><span class="dir">Next →</span><span class="ttl">${esc(next.title)}</span></a>` : `<a class="pager-link next" href="./"><span class="dir">Done →</span><span class="ttl">Back to all chapters</span></a>`}
    </nav>
    ${footer}
  </main>
</div>
<button class="to-top" id="to-top" aria-label="Back to top" hidden>↑</button>
<script src="assets/app.js" defer></script>
${hasMermaid ? `<script type="module">window.DSN_MERMAID=${JSON.stringify(MERMAID_URL)};</script><script type="module" src="assets/diagrams.js"></script>` : ""}
</body>
</html>
`;
}

function indexPage() {
  const cards = chapters
    .map((c) => {
      const label = c.num === "0" ? "Start here" : `Chapter ${c.num}${c.hours ? ` · ${c.hours} hrs` : ""}`;
      const inner = `<span class="card-num" aria-hidden="true">${c.num === "0" ? "★" : c.num}</span>
        <span class="card-body"><span class="card-label">${esc(label)}</span><span class="card-title">${esc(c.title)}</span><span class="card-blurb">${esc(c.blurb)}</span></span>`;
      return c.live
        ? `<li><a class="card${c.num === "0" ? " card-start" : ""}" href="${c.slug}.html">${inner}<span class="card-go" aria-hidden="true">→</span></a></li>`
        : `<li><div class="card card-soon" aria-disabled="true">${inner}<span class="badge">Coming soon</span></div></li>`;
    })
    .join("\n");
  return `${head({ title: config.title, description: `${config.title} — ${config.subtitle}. Chapter-wise notes with solved numericals.`, hasMath: false })}
<body class="page-index">
${topbar(false)}
<main id="main" class="home">
  <header class="hero">
    <p class="eyebrow">${esc(config.subtitle)}</p>
    <h1>${esc(config.title)}</h1>
    <p class="lede">Chapter-wise notes that follow the syllabus. Each chapter has clear theory, diagrams, fully solved numericals and a quick revision sheet at the end.</p>
  </header>
  <section aria-labelledby="chapters-h">
    <h2 id="chapters-h" class="section-title">Chapters</h2>
    <ol class="cards">
${cards}
    </ol>
  </section>
  <section class="howto" aria-labelledby="howto-h">
    <h2 id="howto-h" class="section-title">How to study with these notes</h2>
    <ol class="steps">
      <li><strong>Read the chapter top to bottom once.</strong> Section 0 of each chapter shows how the unit is asked in exams.</li>
      <li><strong>Solve the ✅ numericals yourself</strong> before looking at the working. Examiners give step marks, so write every step.</li>
      <li><strong>Use the revision sheet</strong> at the end of each chapter and the formula sheet in “Start here” before the exam.</li>
    </ol>
    <p class="muted">Tip: on a phone, tap <em>Contents</em> at the top of any chapter to jump between sections. Links like <span class="xref-demo">§4.2</span> jump to that section.</p>
  </section>
  ${footer}
</main>
<script src="assets/app.js" defer></script>
</body>
</html>
`;
}

// ---------- build ----------
fs.mkdirSync(OUT, { recursive: true });
const rendered = new Map();
const idMap = new Map();
for (const c of live) {
  let md = fs.readFileSync(path.join(ROOT, "src", c.src), "utf8");
  md = md.replace(/^# .*\n/, ""); // page header comes from chapters.json
  const { html, math } = renderMarkdown(md);
  const h = addHeadingIds(html);
  rendered.set(c.slug, { ...h, math });
  idMap.set(c.slug, h.ids);
}
for (const c of live) {
  const r = rendered.get(c.slug);
  let body = linkRefs(r.html, c, idMap);
  const hasMermaid = body.includes('class="mermaid"');
  let page = chapterPage(c, body, r.toc, hasMermaid);
  page = restoreMath(page, r.math);
  fs.writeFileSync(path.join(OUT, `${c.slug}.html`), page);
  console.log(`  ${c.slug}.html  (${(page.length / 1024).toFixed(0)} KB)`);
}
fs.writeFileSync(path.join(OUT, "index.html"), indexPage());
console.log("  index.html");

// assets: copy KaTeX css + woff2 fonts
const assetsOut = path.join(OUT, "assets");
fs.mkdirSync(path.join(assetsOut, "katex", "fonts"), { recursive: true });
const kdist = path.join(ROOT, "node_modules", "katex", "dist");
let css = fs.readFileSync(path.join(kdist, "katex.min.css"), "utf8");
// keep only woff2 sources (all modern browsers) to keep the repo small
css = css.replace(/src:url\((fonts\/[^)]+\.woff2)\) format\("woff2"\)[^;}]*/g, 'src:url($1) format("woff2")');
fs.writeFileSync(path.join(assetsOut, "katex", "katex.min.css"), css);
for (const f of fs.readdirSync(path.join(kdist, "fonts")).filter((f) => f.endsWith(".woff2")))
  fs.copyFileSync(path.join(kdist, "fonts", f), path.join(assetsOut, "katex", "fonts", f));
if (PREVIEW) {
  for (const f of ["style.css", "app.js", "diagrams.js"])
    fs.copyFileSync(path.join(ROOT, "assets", f), path.join(assetsOut, f));
}
console.log(PREVIEW ? "Preview written to _preview/" : "Done.");
