// DS Notes: theme toggle, mobile contents drawer, active-section highlight, back-to-top.
(function () {
  var root = document.documentElement;

  // theme
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("dsn-theme", next); } catch (e) {}
      document.dispatchEvent(new CustomEvent("dsn-theme", { detail: next }));
    });
  }

  // contents drawer (phones / tablets)
  var toc = document.getElementById("toc");
  var openBtn = document.getElementById("toc-toggle");
  var closeBtn = document.getElementById("toc-close");
  var backdrop = document.getElementById("toc-backdrop");
  function setOpen(open) {
    if (!toc) return;
    toc.classList.toggle("open", open);
    document.body.classList.toggle("toc-open", open);
    if (backdrop) backdrop.hidden = !open;
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      var active = toc.querySelector("a.active") || toc.querySelector("a");
      if (active) active.focus({ preventScroll: true });
      var cur = toc.querySelector("a.active");
      if (cur) cur.scrollIntoView({ block: "center" });
    } else if (openBtn) {
      openBtn.focus({ preventScroll: true });
    }
  }
  if (openBtn) openBtn.addEventListener("click", function () { setOpen(!toc.classList.contains("open")); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });
  if (backdrop) backdrop.addEventListener("click", function () { setOpen(false); });
  if (toc) {
    toc.addEventListener("click", function (e) {
      if (e.target.closest("a") && toc.classList.contains("open")) setOpen(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toc && toc.classList.contains("open")) setOpen(false);
  });

  // highlight current section in contents
  var links = toc ? Array.prototype.slice.call(toc.querySelectorAll(".toc-list a")) : [];
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var heads = links
      .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
      .filter(Boolean);
    var current = null;
    var obs = new IntersectionObserver(
      function () {
        var top = null;
        for (var i = 0; i < heads.length; i++) {
          if (heads[i].getBoundingClientRect().top < 120) top = heads[i];
          else break;
        }
        var a = top ? byId[top.id] : null;
        if (a !== current) {
          if (current) current.classList.remove("active");
          if (a) a.classList.add("active");
          current = a;
        }
      },
      { rootMargin: "0px 0px -60% 0px", threshold: [0, 1] }
    );
    heads.forEach(function (h) { obs.observe(h); });
  }

  // back to top
  var topBtn = document.getElementById("to-top");
  if (topBtn) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        topBtn.hidden = window.scrollY < 900;
        ticking = false;
      });
    }, { passive: true });
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
  }
})();
