// Renders ```mermaid diagrams. Loaded only on pages that have diagrams.
// - On narrow screens, left-to-right flowcharts are drawn top-to-bottom so text stays readable.
// - Diagrams never shrink below MIN_SCALE of their natural size; wider ones scroll sideways.
// - "Expand" opens a full-screen viewer with zoom controls.
// If the CDN is unreachable, the diagram source stays visible as plain text.

const MIN_SCALE = 0.75;
const NARROW = 640;
const blocks = Array.from(document.querySelectorAll("pre.mermaid"));
blocks.forEach((el) => { el.dataset.src = el.textContent; });

function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function themeVars(dark) {
  return {
    darkMode: dark,
    background: cssVar("--surface"),
    primaryColor: cssVar("--soft"),
    primaryTextColor: cssVar("--text"),
    primaryBorderColor: cssVar("--sage"),
    secondaryColor: cssVar("--bg"),
    tertiaryColor: cssVar("--surface"),
    lineColor: cssVar("--muted"),
    textColor: cssVar("--text"),
    clusterBkg: cssVar("--bg"),
    clusterBorder: cssVar("--border"),
    edgeLabelBackground: cssVar("--surface"),
    fontFamily: cssVar("--font") || "sans-serif",
    fontSize: "16px",
  };
}

function isNarrow() { return window.innerWidth < NARROW; }
function sourceFor(el) {
  const src = el.dataset.src;
  return isNarrow() ? src.replace(/^(\s*(?:flowchart|graph))\s+(LR|RL)\b/m, "$1 TD") : src;
}

// size an svg: natural width if it fits, otherwise shrink down to MIN_SCALE and scroll
function fit(el) {
  const svg = el.querySelector("svg");
  if (!svg) return;
  const vb = svg.viewBox && svg.viewBox.baseVal;
  const natural = vb && vb.width ? vb.width : svg.getBoundingClientRect().width;
  const box = el.closest(".diagram");
  const scroller = el.parentElement;
  const avail = scroller.clientWidth;
  const width = Math.min(natural, Math.max(avail, natural * MIN_SCALE));
  svg.removeAttribute("height");
  svg.style.maxWidth = "none";
  svg.style.width = Math.round(width) + "px";
  svg.style.height = "auto";
  const scrolls = width > avail + 1;
  box.classList.toggle("scrolls", scrolls);
  // tall (top-down) diagrams start centred so the main flow is visible; wide ones start at the left
  const tall = vb && vb.height > vb.width;
  if (scrolls && avail > 0) scroller.scrollLeft = tall ? (scroller.scrollWidth - scroller.clientWidth) / 2 : 0;
  el.dataset.natural = natural;
}

function addControls(el, i) {
  const box = el.closest(".diagram");
  if (box.querySelector(".diagram-expand")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "diagram-expand";
  btn.setAttribute("aria-label", "Expand diagram");
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Expand</span>';
  btn.addEventListener("click", () => openViewer(el));
  box.appendChild(btn);
  const hint = document.createElement("span");
  hint.className = "diagram-hint";
  hint.textContent = "↔ Scroll sideways or tap Expand";
  box.appendChild(hint);
  el.addEventListener("click", () => { if (box.classList.contains("scrolls") || isNarrow()) openViewer(el); });
  el.setAttribute("title", "Tap to enlarge");
}

let mermaid;
let busy = Promise.resolve();
let renderedNarrow = null;
function render() {
  busy = busy.then(async () => {
    const dark = document.documentElement.dataset.theme === "dark";
    renderedNarrow = isNarrow();
    mermaid.initialize({
      startOnLoad: false,
      theme: "base",
      themeVariables: themeVars(dark),
      securityLevel: "strict",
      flowchart: { htmlLabels: true, curve: "basis", useMaxWidth: false, nodeSpacing: 40, rankSpacing: 48, padding: 12, wrappingWidth: 220 },
    });
    for (let i = 0; i < blocks.length; i++) {
      const el = blocks[i];
      try {
        const { svg } = await mermaid.render(`dsn-diagram-${i}-${Date.now()}`, sourceFor(el));
        el.innerHTML = svg;
        el.setAttribute("data-processed", "true");
        fit(el);
        addControls(el, i);
      } catch (e) {
        el.textContent = el.dataset.src; // keep readable source if a diagram fails
        console.warn("Diagram", i, e);
      }
    }
  });
  return busy;
}

// ---------- full-screen viewer ----------
let viewer, stage, zoom = 1, current = null;
function buildViewer() {
  viewer = document.createElement("div");
  viewer.className = "dv";
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Diagram viewer");
  viewer.hidden = true;
  viewer.innerHTML = `<div class="dv-bar">
      <span class="dv-title">Diagram</span>
      <div class="dv-tools">
        <button type="button" class="btn-icon" data-z="-1" aria-label="Zoom out">−</button>
        <button type="button" class="btn-icon dv-fit" data-z="fit" aria-label="Fit to screen">Fit</button>
        <button type="button" class="btn-icon" data-z="1" aria-label="Zoom in">+</button>
        <button type="button" class="btn-icon" data-close aria-label="Close diagram">✕</button>
      </div>
    </div>
    <div class="dv-stage" tabindex="0"></div>`;
  document.body.appendChild(viewer);
  stage = viewer.querySelector(".dv-stage");
  viewer.querySelector("[data-close]").addEventListener("click", closeViewer);
  viewer.querySelectorAll("[data-z]").forEach((b) =>
    b.addEventListener("click", () => {
      const z = b.dataset.z;
      if (z === "fit") setZoom(fitZoom());
      else setZoom(zoom * (z === "1" ? 1.25 : 0.8));
    })
  );
  document.addEventListener("keydown", (e) => {
    if (viewer.hidden) return;
    if (e.key === "Escape") closeViewer();
    if (e.key === "+" || e.key === "=") setZoom(zoom * 1.25);
    if (e.key === "-") setZoom(zoom * 0.8);
  });
  // drag to pan with mouse
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop };
    stage.classList.add("grabbing");
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    stage.scrollLeft = drag.l - (e.clientX - drag.x);
    stage.scrollTop = drag.t - (e.clientY - drag.y);
  });
  window.addEventListener("pointerup", () => { drag = null; stage.classList.remove("grabbing"); });
}
function naturalSize() {
  const svg = stage.querySelector("svg");
  const vb = svg.viewBox.baseVal;
  return { w: vb.width, h: vb.height, svg };
}
function fitZoom() {
  const { w, h } = naturalSize();
  return Math.min((stage.clientWidth - 32) / w, (stage.clientHeight - 32) / h, 2);
}
function setZoom(z) {
  zoom = Math.max(0.2, Math.min(4, z));
  const { w, svg } = naturalSize();
  svg.style.width = Math.round(w * zoom) + "px";
}
function openViewer(el) {
  if (!viewer) buildViewer();
  const svg = el.querySelector("svg");
  if (!svg) return;
  current = el;
  stage.innerHTML = "";
  const clone = svg.cloneNode(true);
  clone.removeAttribute("height");
  clone.style.maxWidth = "none";
  clone.style.height = "auto";
  stage.appendChild(clone);
  const cap = el.closest(".step")?.querySelector("h2")?.textContent.replace(/^#/, "").trim();
  viewer.querySelector(".dv-title").textContent = cap || "Diagram";
  viewer.hidden = false;
  document.body.classList.add("dv-open");
  // readable by default: natural size, but fit if it is small enough
  setZoom(Math.max(fitZoom(), Math.min(1, isNarrow() ? 0.9 : 1)));
  stage.scrollTo(0, 0);
  viewer.querySelector("[data-close]").focus();
}
function closeViewer() {
  viewer.hidden = true;
  document.body.classList.remove("dv-open");
  stage.innerHTML = "";
  const btn = current && current.closest(".diagram").querySelector(".diagram-expand");
  if (btn) btn.focus({ preventScroll: true });
}

// ---------- boot ----------
try {
  mermaid = (await import(window.DSN_MERMAID)).default;
  await render();
  document.addEventListener("dsn-theme", render);
  let t;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (isNarrow() !== renderedNarrow) render();
      else blocks.forEach(fit);
    }, 200);
  });
  // diagrams in a hidden section have no width yet; size them when the section opens
  document.addEventListener("dsn-step", () => requestAnimationFrame(() => blocks.forEach(fit)));
} catch (e) {
  console.warn("Diagrams could not load:", e);
}
