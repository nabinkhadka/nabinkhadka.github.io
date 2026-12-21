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
const isUnit = (c) => /^\d+$/.test(c.num) && c.num !== "0";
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
  // join multi-line display blocks:  a line "$$" ... a line "$$"  ->  one "$$...$$" line
  // (keeps any blockquote / list prefix of the opening line)
  const raw = md.split("\n");
  const lines = [];
  for (let i = 0; i < raw.length; i++) {
    const open = raw[i].match(/^(\s*(?:>\s*)*)\$\$\s*$/);
    if (open) {
      const body = [];
      let j = i + 1;
      for (; j < raw.length && !/^\s*(?:>\s*)*\$\$\s*$/.test(raw[j]); j++) body.push(raw[j].replace(/^\s*(?:>\s*)*/, ""));
      if (j < raw.length) {
        lines.push(open[1] + "$$" + body.join(" ") + "$$");
        i = j;
        continue;
      }
    }
    lines.push(raw[i]);
  }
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
    (_, src) => `<figure class="diagram"><div class="diagram-scroll"><pre class="mermaid">${src}</pre></div></figure>`
  );
  // exam marks like **[7]** and "📖 Revise:" lines
  html = html.replace(/<strong>\[([\d×=\s+]+)\]<\/strong>/g, '<strong class="marks">[$1]</strong>');
  html = html.replace(/<p>📖 <strong>Revise:<\/strong>/g, '<p class="revise"><span aria-hidden="true">📖</span> <strong>Revise:</strong>');
  // quiz blocks -> interactive "Quick check"
  html = html.replace(/<pre><code class="language-quiz">([\s\S]*?)<\/code><\/pre>/g, (_, src) => renderQuiz(decode(src)));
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

// add breathing room between rows of aligned/gathered blocks (not inside matrices)
function spaceRows(tex) {
  if (!/\\begin\{(aligned|gathered)\}/.test(tex)) return tex;
  const gap = /\\d?frac|\\sqrt|\\sum|\\begin\{[bpv]?matrix\}/.test(tex) ? "0.75em" : "0.3em";
  const stack = [];
  let out = "";
  for (let i = 0; i < tex.length; ) {
    const env = tex.slice(i).match(/^\\(begin|end)\{([a-zA-Z*]+)\}/);
    if (env) {
      if (env[1] === "begin") stack.push(env[2]); else stack.pop();
      out += env[0]; i += env[0].length; continue;
    }
    if (tex.startsWith("\\\\", i)) {
      const top = stack[stack.length - 1];
      out += "\\\\"; i += 2;
      if (top === "aligned" || top === "gathered") {
        // explicit small gap like \\[4pt] is replaced when ours is bigger
        const ex = tex.slice(i).match(/^\[\s*([\d.]+)\s*(pt|em|ex|mm)\s*\]/);
        const em = ex ? +ex[1] * ({ pt: 0.1, em: 1, ex: 0.43, mm: 0.28 })[ex[2]] : 0;
        if (ex) i += ex[0].length;
        out += `[${Math.max(em, parseFloat(gap))}em]`;
      }
      continue;
    }
    if (tex[i] === "\\") { out += tex.slice(i, i + 2); i += 2; continue; }
    out += tex[i++];
  }
  return out;
}

// ```quiz block format:
//   Q: question text (inline markdown ok)
//   - wrong option
//   - right option *        <- trailing " *" marks the answer
//   ? why (shown after answering)
//   (blank line, then next "Q:")
let quizCount = 0;
function renderQuiz(src) {
  const qs = [];
  let cur = null;
  for (const raw of src.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (/^Q:/.test(line)) qs.push((cur = { q: line.slice(2).trim(), opts: [], why: "" }));
    else if (cur && /^-\s/.test(line)) {
      const right = /\s\*$/.test(line);
      cur.opts.push({ t: line.replace(/^-\s+/, "").replace(/\s\*$/, ""), right });
    } else if (cur && /^\?/.test(line)) cur.why += (cur.why ? " " : "") + line.slice(1).trim();
  }
  const ok = qs.filter((q) => q.opts.length >= 2 && q.opts.filter((o) => o.right).length === 1);
  if (ok.length !== qs.length || !ok.length) throw new Error("Bad quiz block:\n" + src);
  const inl = (t) => marked.parseInline(t);
  const body = ok.map((q) => {
    const id = `quiz-${++quizCount}`;
    const opts = q.opts.map((o, i) =>
      `<li><button type="button" class="quiz-opt"${o.right ? " data-right" : ""}><span class="quiz-key">${"ABCDEF"[i]}</span><span>${inl(o.t)}</span></button></li>`).join("");
    return `<div class="quiz-q" role="group" aria-labelledby="${id}"><p class="quiz-text" id="${id}">${inl(q.q)}</p><ol class="quiz-opts">${opts}</ol><p class="quiz-why" aria-live="polite"><span class="quiz-verdict"></span>${inl(q.why)}</p></div>`;
  }).join("");
  return `<aside class="quiz" data-quiz><p class="quiz-label"><span aria-hidden="true">🧠</span> Quick check</p>${body}</aside>`;
}

function restoreMath(html, math) {
  // a display formula alone in a paragraph: drop the <p> (a <div> can't live inside <p>)
  // and a display formula inside a paragraph splits it: <p>a $$x$$ b</p> -> <p>a</p> x <p>b</p>
  html = html.replace(/<p>((?:(?!<\/?p>)[\s\S])*?)<\/p>/g, (m, inner) => {
    if (!/KXMATH\d+X/.test(inner)) return m;
    const parts = inner.split(/(KXMATH\d+X)/);
    let out = "", buf = "";
    const flush = () => { if (buf.replace(/<br>/g, "").trim()) out += `<p>${buf.replace(/^\s*(<br>\s*)+|(\s*<br>)+\s*$/g, "")}</p>`; buf = ""; };
    for (const part of parts) {
      const k = part.match(/^KXMATH(\d+)X$/);
      if (k && math[+k[1]].display) { flush(); out += part; }
      else buf += part;
    }
    flush();
    return out;
  });
  return html.replace(/KXMATH(\d+)X/g, (_, i) => {
    const { tex, display } = math[+i];
    const rendered = katex.renderToString(display ? spaceRows(decode(tex)) : decode(tex), { displayMode: display, throwOnError: false, strict: "ignore" });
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

// ---------- readability for numericals ----------
// Apply fn to text nodes only, skipping <pre>, <code>, <script>, <style>, <title>.
function mapText(html, fn) {
  const parts = html.split(/(<[^>]+>)/);
  let skip = 0;
  const skipTags = /^(pre|code|script|style|title|textarea)$/;
  return parts
    .map((p) => {
      if (p.startsWith("<")) {
        const m = p.match(/^<(\/?)([a-z0-9]+)/i);
        if (m && skipTags.test(m[2].toLowerCase()) && !p.endsWith("/>")) skip += m[1] ? -1 : 1;
        return p;
      }
      return skip > 0 ? p : fn(p);
    })
    .join("");
}

const SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "₊": "+", "₋": "−", "₌": "=", "₍": "(", "₎": ")", "ₐ": "a", "ₑ": "e", "ₒ": "o", "ₓ": "x", "ₕ": "h", "ₖ": "k", "ₗ": "l", "ₘ": "m", "ₙ": "n", "ₚ": "p", "ₛ": "s", "ₜ": "t", "ᵢ": "i", "ⱼ": "j", "ᵣ": "r", "ᵤ": "u", "ᵥ": "v" };
const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "−", "⁼": "=", "⁽": "(", "⁾": ")", "ⁿ": "n", "ⁱ": "i", "ᵀ": "T", "ᵏ": "k", "ᵗ": "t", "ʸ": "y", "ˣ": "x" };
const subRe = new RegExp(`[${Object.keys(SUB).join("")}]+`, "g");
const supRe = new RegExp(`[${Object.keys(SUP).join("")}]+`, "g");
const isUpper = (c) => c !== c.toLowerCase();

function unicodeMath(text) {
  return (
    text
      // precomposed hats / bars -> base letter + combining mark
      .replace(/ŷ/g, "y\u0302").replace(/Ŷ/g, "Y\u0302").replace(/ȳ/g, "y\u0304").replace(/Ȳ/g, "Y\u0304")
      // x̄, p̂ ... -> styled spans that render the same in every font
      .replace(/([A-Za-zα-ωΑ-Ω])\u0304/g, (_, c) => `<span class="ov${isUpper(c) ? " up" : ""}">${c}</span>`)
      .replace(/([A-Za-zα-ωΑ-Ω])\u0302/g, (_, c) => `<span class="hat${isUpper(c) ? " up" : ""}">${c}</span>`)
      .replace(subRe, (m) => `<sub class="u">${[...m].map((c) => SUB[c]).join("")}</sub>`)
      .replace(supRe, (m) => `<sup class="u">${[...m].map((c) => SUP[c]).join("")}</sup>`)
  );
}

const cellText = (h) => decode(stripTags(h)).replace(/\s+/g, " ").trim();
const NUMERIC = /^[*\s]*[−\-+±≈~]?\s*[\d.,]+(?:\s*(?:[×x]\s*10\S*|%|e[−\-+]?\d+))?\s*(?:[✓✔])?[*\s]*$/;
const isNumCell = (h) => {
  const t = cellText(h);
  return t === "" || t === "—" || t === "–" || NUMERIC.test(t) || /^KXMATH\d+X$/.test(t);
};

// right-align numeric columns, highlight Σ / total rows
function enhanceTables(html) {
  return html.replace(/<table>([\s\S]*?)<\/table>/g, (whole, inner) => {
    const rows = inner.match(/<tr>[\s\S]*?<\/tr>/g) || [];
    const body = rows.slice(1).map((r) => r.match(/<td[^>]*>[\s\S]*?<\/td>/g) || []);
    if (!body.length) return whole;
    const ncol = Math.max(...body.map((r) => r.length));
    const numCols = new Set();
    for (let c = 0; c < ncol; c++) {
      const cells = body.map((r) => r[c]).filter(Boolean);
      const filled = cells.filter((h) => cellText(h) !== "");
      if (filled.length && filled.filter((h) => isNumCell(h) && !/^KXMATH\d+X$/.test(cellText(h))).length / filled.length >= 0.75 && c > 0) numCols.add(c);
    }
    let out = inner;
    if (numCols.size) {
      out = out.replace(/<tr>([\s\S]*?)<\/tr>/g, (tr, cells) => {
        let i = -1;
        return "<tr>" + cells.replace(/<(t[dh])([^>]*)>/g, (t, tag, attrs) => (++i, numCols.has(i) ? `<${tag}${attrs} class="num">` : t)) + "</tr>";
      });
    }
    // total row: first non-empty cell starts with Σ / Sum / Total
    out = out.replace(/<tr>([\s\S]*?)<\/tr>/g, (tr, cells) => {
      if (!/<td/.test(cells)) return tr;
      const first = (cells.match(/<td[^>]*>([\s\S]*?)<\/td>/g) || []).map(cellText).find((t) => t !== "") || "";
      return /^(Σ|Sum\b|Total\b|Column total|Grand total)/i.test(first) ? `<tr class="total">${cells}</tr>` : tr;
    });
    return `<table>${out}</table>`;
  });
}

// wrap each "✅" worked numerical (h3/h4) up to the next heading into a card;
// style "Step N" paragraphs and bold numeric answers
function enhanceWorked(html) {
  // a heading starts a worked-example card if it has ✅, says "Worked example",
  // or is an h3 inside a "Solved … Numericals" section
  const card = /(<h([34]) id="[^"]+">([\s\S]*?)<\/h\2>)([\s\S]*?)(?=<h[1-4] |<hr>|<aside class="quiz"|$)/g;
  html = html.split(/(?=<h2 )/).map((sec) => {
    const solved = /^<h2[^>]*>(?:<a class="anchor"[^>]*>#<\/a>)?\s*[^<]*(Solved|Worked numericals)/i.test(sec);
    return sec.replace(card, (m, head, lvl, inner, rest) =>
      /✅|Worked example/i.test(inner) || (solved && lvl === "3") ? `<div class="worked">${head}${rest}</div>` : m);
  }).join("");
  html = html.replace(/<p><strong>(Step\s*\d+[^<]*)<\/strong>/g, '<p class="calc-step"><strong>$1</strong>');
  html = html.replace(/<strong>([^<]{1,40})<\/strong>/g, (m, t) => {
    const s = decode(t).trim();
    if (!/\d/.test(s) || /^(Step|Q\d|Set|Unit|Chapter)/i.test(s) || /[a-z]{4,}/i.test(s.replace(/KXMATH\d+X/g, ""))) return m;
    return `<strong class="ans">${t}</strong>`;
  });
  return html;
}

// ---------- split chapter into steps (one per h2 section) ----------
function splitSteps(html) {
  const re = /<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g;
  const marks = [];
  let m;
  while ((m = re.exec(html))) marks.push({ at: m.index, id: m[1], inner: m[2].replace(/<a class="anchor"[^>]*>#<\/a>/, "") });
  if (!marks.length) return { html: `<section class="step" data-step="intro" data-title="Notes">${html}</section>`, steps: [{ id: "intro", inner: "Notes", subs: [] }] };
  const intro = html.slice(0, marks[0].at);
  const steps = [];
  let out = "";
  marks.forEach((mk, i) => {
    let chunk = html.slice(mk.at, i + 1 < marks.length ? marks[i + 1].at : html.length);
    if (i === 0) chunk = chunk.replace("</h2>", () => "</h2>" + intro); // keep the intro (syllabus box) with step 1
    chunk = chunk.replace(/<hr>\s*$/, "");
    const subs = [];
    chunk.replace(/<h3 id="([^"]+)">([\s\S]*?)<\/h3>/g, (_, id, inner) => {
      subs.push({ id, inner: inner.replace(/<a class="anchor"[^>]*>#<\/a>/, "") });
      return "";
    });
    steps.push({ id: mk.id, inner: mk.inner, subs });
    out += `<section class="step" data-step="${mk.id}" aria-labelledby="${mk.id}">${chunk}</section>\n`;
  });
  return { html: out, steps };
}

// ---------- search index ----------
function plainWithTex(html, math) {
  return decode(
    html
      .replace(/KXMATH(\d+)X/g, (_, i) =>
        " " + math[+i].tex.replace(/\\(?:left|right|dfrac|frac|tfrac|sqrt|text|mathbf|boldsymbol|hat|bar|quad|qquad|,|;)/g, " ").replace(/\\([a-zA-Z]+)/g, " $1 ").replace(/[{}^_]/g, " ") + " "
      )
      .replace(/<a class="anchor"[^>]*>#<\/a>/g, "")
      .replace(/<(br|\/p|\/li|\/tr|\/h\d|\/td|\/th)[^>]*>/g, " ")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function searchEntries(chap, html, math) {
  const re = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
  const heads = [];
  let m;
  while ((m = re.exec(html))) heads.push({ at: m.index, end: re.lastIndex, lvl: +m[1], id: m[2], inner: m[3] });
  let h2 = null;
  return heads.map((h, i) => {
    if (h.lvl === 2) h2 = h;
    const body = html.slice(h.end, i + 1 < heads.length ? heads[i + 1].at : html.length);
    return {
      c: chap.slug,
      cn: chap.num === "0" ? "Start here" : isUnit(chap) ? `Ch ${chap.num}` : chap.short,
      ct: chap.title,
      t: plainWithTex(h.inner, math),
      p: h.lvl === 3 && h2 ? plainWithTex(h2.inner, math) : "",
      id: h.id,
      x: plainWithTex(body.replace(/<pre class="mermaid">[\s\S]*?<\/pre>|<aside class="quiz"[\s\S]*?<\/aside>/g, ""), math).slice(0, 2500),
    };
  });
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
      // A bare "§x" that directly follows "0N §y" (only commas, dashes, "(N3)" notes between) belongs to chapter 0N.
      let inherit = null;
      let lastEnd = 0;
      return p.replace(/(?:\b(0[0-6])\s)?§\s?(\d+[A-Z]?(?:\.(?:\d+|x))*)/g, (whole, cnum, sec, offset) => {
        const gap = p.slice(lastEnd, offset);
        if (cnum) inherit = cnum;
        else if (!/^(?:[\s,–\-]|\d+(?:\.\d+)*|\(N\d+\)|and)*$/.test(gap)) inherit = null;
        lastEnd = offset + whole.length;
        const num = cnum || inherit;
        const target = num ? chapters.find((c) => c.num === String(+num)) : chap;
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
const themeBoot = `<script>(function(){try{var t=localStorage.getItem("dsn-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}document.documentElement.classList.add("js")})();</script>`;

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

const icon = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
};

function topbar(withToc) {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="./"><span class="brand-mark" aria-hidden="true">ds</span><span>DS Notes</span></a>
    <div class="topbar-actions">
      <button class="btn-icon search-open" data-search-open aria-label="Search notes" aria-haspopup="dialog">${icon.search}<span class="label">Search</span><kbd>/</kbd></button>
      ${withToc ? `<button class="btn-icon" id="toc-toggle" aria-controls="toc" aria-expanded="false">${icon.menu}<span class="label">Sections</span></button>` : ""}
      <button class="btn-icon" id="theme-toggle" aria-label="Toggle dark mode">${icon.moon}</button>
    </div>
  </div>
</header>`;
}

const searchDialog = `<div class="search-modal" id="search-modal" role="dialog" aria-modal="true" aria-label="Search notes" hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-panel">
    <div class="search-field">${icon.search}<input id="search-input" type="search" placeholder="Search topics, formulas, numericals…" autocomplete="off" spellcheck="false" aria-controls="search-results"><button class="btn-icon search-esc" data-search-close aria-label="Close search">Esc</button></div>
    <ol class="search-results" id="search-results" role="listbox"></ol>
    <p class="search-hint" id="search-hint">Try “chi-squared”, “VIF”, “KDD”, “bandwidth”, “standardize”.</p>
  </div>
</div>`;

const footer = `<footer class="site-footer">
  <p>Notes for bachelor students · ${esc(config.author)} · <a href="../">nabinkhadka.github.io</a></p>
</footer>`;

function chapterPage(chap, body, steps, hasMermaid) {
  const idx = live.indexOf(chap);
  const prev = live[idx - 1];
  const next = live[idx + 1];
  const meta = [chap.num === "0" ? "Overview" : isUnit(chap) ? `Chapter ${chap.num}` : chap.short, chap.hours ? `${chap.hours} hrs` : null, `${steps.length} sections`]
    .filter(Boolean)
    .join(" · ");
  const clean = (s) => s.replace(/<\/?a[^>]*>/g, "");
  const stepList = steps
    .map(
      (s, i) => `<li class="step-item" data-step-link="${s.id}">
        <a href="#${s.id}"><span class="step-dot" aria-hidden="true">${i + 1}</span><span class="step-name">${clean(s.inner)}</span></a>
        ${s.subs.length ? `<ol class="sub-list">${s.subs.map((u) => `<li><a href="#${u.id}">${clean(u.inner)}</a></li>`).join("")}</ol>` : ""}
      </li>`
    )
    .join("\n");
  const chapNav = live
    .map((c) => `<li${c === chap ? ' class="current"' : ""}><a href="${c.slug}.html"><span class="num">${c.num === "0" ? "★" : c.num}</span>${esc(c.title)}</a></li>`)
    .join("");
  const segs = steps.map((s, i) => `<a class="seg" href="#${s.id}" data-seg="${s.id}" title="${i + 1}. ${esc(decode(stripTags(s.inner)).replace(/KXMATH\d+X/g, "…"))}"><span class="sr">Section ${i + 1}</span></a>`).join("");
  const nextChap = next
    ? `<a class="btn btn-primary" href="${next.slug}.html">Next chapter: ${esc(next.title)} →</a>`
    : `<a class="btn btn-primary" href="./">Back to all chapters →</a>`;
  return `${head({ title: `${chap.title} · ${config.title}`, description: chap.blurb, hasMath: true })}
<body class="page-chapter" data-chapter="${chap.slug}" data-total="${steps.length}">
${topbar(true)}
<div class="layout">
  <aside class="toc" id="toc" aria-label="Chapter sections">
    <div class="toc-inner">
      <div class="toc-head"><span>Sections</span><button class="btn-icon toc-close" id="toc-close" aria-label="Close sections">✕</button></div>
      <div class="toc-progress"><div class="meter" aria-hidden="true"><span data-meter></span></div><span class="toc-progress-text" data-progress-text>0 of ${steps.length} done</span></div>
      <ol class="step-list">${stepList}</ol>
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
    <div class="progress-strip" id="progress-strip">
      <div class="progress-row">
        <span class="progress-label"><strong data-step-num>1</strong> / ${steps.length}<span class="progress-title" data-step-title></span></span>
        <span class="progress-done" data-progress-text>0 of ${steps.length} done</span>
      </div>
      <nav class="segs" aria-label="Sections">${segs}</nav>
    </div>
    <article class="prose" id="prose">
${body}
    </article>
    <nav class="step-nav" id="step-nav" aria-label="Section navigation">
      <button class="btn" data-prev type="button">← Previous</button>
      <button class="btn btn-primary" data-next type="button">Mark done &amp; continue →</button>
    </nav>
    <div class="chapter-end" id="chapter-end" hidden>
      <p><strong>Chapter complete.</strong> Review the revision sheet before the exam.</p>
      ${nextChap}
    </div>
    <nav class="pager" aria-label="Chapter navigation">
      ${prev ? `<a class="pager-link prev" href="${prev.slug}.html"><span class="dir">← Previous chapter</span><span class="ttl">${esc(prev.title)}</span></a>` : "<span></span>"}
      ${next ? `<a class="pager-link next" href="${next.slug}.html"><span class="dir">Next chapter →</span><span class="ttl">${esc(next.title)}</span></a>` : `<a class="pager-link next" href="./"><span class="dir">Done →</span><span class="ttl">All chapters</span></a>`}
    </nav>
    ${footer}
  </main>
</div>
${searchDialog}
<script src="assets/app.js" defer></script>
${hasMermaid ? `<script type="module">window.DSN_MERMAID=${JSON.stringify(MERMAID_URL)};</script><script type="module" src="assets/diagrams.js"></script>` : ""}
</body>
</html>
`;
}

function indexPage(stepCounts) {
  const cards = chapters
    .map((c) => {
      const label = c.num === "0" ? "Start here" : isUnit(c) ? `Chapter ${c.num}${c.hours ? ` · ${c.hours} hrs` : ""}` : c.short;
      const total = stepCounts.get(c.slug) || 0;
      const inner = `<span class="card-num" aria-hidden="true">${c.num === "0" ? "★" : c.num}</span>
        <span class="card-body"><span class="card-label">${esc(label)}</span><span class="card-title">${esc(c.title)}</span><span class="card-blurb">${esc(c.blurb)}</span>
        ${c.live ? `<span class="card-progress"><span class="meter" aria-hidden="true"><span data-meter></span></span><span class="card-progress-text" data-card-text>${total} sections</span></span>` : ""}</span>`;
      return c.live
        ? `<li><a class="card${c.num === "0" ? " card-start" : ""}" href="${c.slug}.html" data-card="${c.slug}" data-total="${total}">${inner}<span class="card-go" aria-hidden="true">→</span></a></li>`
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
    <p class="lede">Chapter-wise notes that follow the syllabus. Study one section at a time; your progress is saved on this device.</p>
    <button class="hero-search" data-search-open type="button" aria-haspopup="dialog">${icon.search}<span>Search topics, formulas, numericals…</span><kbd>/</kbd></button>
  </header>
  <div class="resume" id="resume" hidden></div>
  <section aria-labelledby="chapters-h">
    <h2 id="chapters-h" class="section-title">Chapters</h2>
    <ol class="cards">
${cards}
    </ol>
  </section>
  <section class="howto" aria-labelledby="howto-h">
    <h2 id="howto-h" class="section-title">How to study with these notes</h2>
    <ol class="steps">
      <li><strong>Go one section at a time.</strong> Each chapter is split into short sections. Press <em>Mark done &amp; continue</em> when you finish one.</li>
      <li><strong>Solve the ✅ numericals yourself</strong> before looking at the working. Examiners give step marks, so write every step.</li>
      <li><strong>Use the revision sheet</strong> at the end of each chapter and the formula sheet in “Start here” before the exam.</li>
    </ol>
    <p class="muted">Progress is stored only in this browser. <button class="linklike" id="reset-progress" type="button">Reset progress</button></p>
  </section>
  ${footer}
</main>
${searchDialog}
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
const stepCounts = new Map();
const index = [];
for (const c of live) {
  const r = rendered.get(c.slug);
  index.push(...searchEntries(c, r.html, r.math));
  const linked = enhanceWorked(enhanceTables(linkRefs(r.html, c, idMap)));
  const { html: body, steps } = splitSteps(linked);
  stepCounts.set(c.slug, steps.length);
  const hasMermaid = body.includes('class="mermaid"');
  let page = chapterPage(c, body, steps, hasMermaid);
  page = mapText(page, unicodeMath);
  page = restoreMath(page, r.math);
  fs.writeFileSync(path.join(OUT, `${c.slug}.html`), page);
  console.log(`  ${c.slug}.html  (${(page.length / 1024).toFixed(0)} KB, ${steps.length} sections)`);
}
fs.writeFileSync(path.join(OUT, "index.html"), indexPage(stepCounts));
fs.writeFileSync(path.join(OUT, "search-index.json"), JSON.stringify(index));
console.log(`  index.html, search-index.json (${index.length} entries)`);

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
