// Renders ```mermaid diagrams. Loaded only on pages that have diagrams.
// If the CDN is unreachable, the diagram source stays visible as plain text.
const blocks = Array.from(document.querySelectorAll("pre.mermaid"));
blocks.forEach((el) => { el.dataset.src = el.textContent; });

function vars(dark) {
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(n).trim();
  return {
    darkMode: dark,
    background: v("--surface"),
    primaryColor: v("--soft"),
    primaryTextColor: v("--text"),
    primaryBorderColor: v("--sage"),
    secondaryColor: v("--bg"),
    tertiaryColor: v("--surface"),
    lineColor: v("--muted"),
    textColor: v("--text"),
    clusterBkg: v("--bg"),
    clusterBorder: v("--border"),
    edgeLabelBackground: v("--surface"),
    fontFamily: v("--font") || "sans-serif",
    fontSize: "14px",
  };
}

let mermaid;
let busy = Promise.resolve();
function render() {
  busy = busy.then(async () => {
    const dark = document.documentElement.dataset.theme === "dark";
    mermaid.initialize({ startOnLoad: false, theme: "base", themeVariables: vars(dark), securityLevel: "strict", flowchart: { htmlLabels: true, curve: "basis" } });
    for (let i = 0; i < blocks.length; i++) {
      const el = blocks[i];
      try {
        const { svg } = await mermaid.render(`dsn-diagram-${i}-${Date.now()}`, el.dataset.src);
        el.innerHTML = svg;
        el.setAttribute("data-processed", "true");
      } catch (e) {
        el.textContent = el.dataset.src; // keep readable source if a diagram fails
        console.warn("Diagram", i, e);
      }
    }
  });
  return busy;
}

try {
  mermaid = (await import(window.DSN_MERMAID)).default;
  await render();
  document.addEventListener("dsn-theme", render);
} catch (e) {
  console.warn("Diagrams could not load:", e);
}
