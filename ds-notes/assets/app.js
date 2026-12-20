// DS Notes: theme, section-by-section chapters with saved progress, search.
(function () {
  "use strict";
  var root = document.documentElement;
  var body = document.body;
  var KEY = "dsn-progress";

  // ---------- storage ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  // ---------- theme ----------
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("dsn-theme", next); } catch (e) {}
      document.dispatchEvent(new CustomEvent("dsn-theme", { detail: next }));
    });
  }

  // ---------- sections drawer (phones / tablets) ----------
  var toc = document.getElementById("toc");
  var openBtn = document.getElementById("toc-toggle");
  var backdrop = document.getElementById("toc-backdrop");
  function setDrawer(open) {
    if (!toc) return;
    toc.classList.toggle("open", open);
    body.classList.toggle("toc-open", open);
    if (backdrop) backdrop.hidden = !open;
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      var cur = toc.querySelector(".step-item.current > a") || toc.querySelector("a");
      if (cur) { cur.focus({ preventScroll: true }); cur.scrollIntoView({ block: "center" }); }
    } else if (openBtn && toc.contains(document.activeElement)) {
      openBtn.focus({ preventScroll: true });
    }
  }
  if (toc) {
    openBtn && openBtn.addEventListener("click", function () { setDrawer(!toc.classList.contains("open")); });
    var closeBtn = document.getElementById("toc-close");
    closeBtn && closeBtn.addEventListener("click", function () { setDrawer(false); });
    backdrop && backdrop.addEventListener("click", function () { setDrawer(false); });
    toc.addEventListener("click", function (e) { if (e.target.closest("a") && toc.classList.contains("open")) setDrawer(false); });
  }

  // ---------- chapter stepper ----------
  var slug = body.dataset.chapter;
  var steps = Array.prototype.slice.call(document.querySelectorAll("section.step"));
  if (slug && steps.length) initStepper();

  function initStepper() {
    var ids = steps.map(function (s) { return s.dataset.step; });
    var titles = steps.map(function (s) {
      var h = s.querySelector("h2");
      return h ? h.textContent.replace(/^#/, "").trim() : "Notes";
    });
    var chapterTitle = (document.querySelector(".chapter-head h1") || {}).textContent || "";
    var data = load();
    var prog = data[slug] || { done: [], last: null };
    prog.title = chapterTitle;
    prog.total = steps.length;
    var cur = -1;

    var segs = Array.prototype.slice.call(document.querySelectorAll("[data-seg]"));
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-step-link]"));
    var prevBtn = document.querySelector("[data-prev]");
    var nextBtn = document.querySelector("[data-next]");
    var end = document.getElementById("chapter-end");
    var strip = document.getElementById("progress-strip");

    function persist() {
      prog.done = prog.done.filter(function (id) { return ids.indexOf(id) !== -1; });
      data = load();
      data[slug] = prog;
      data._recent = slug;
      save(data);
    }

    function refresh() {
      var doneCount = prog.done.length;
      var pct = Math.round((doneCount / steps.length) * 100);
      segs.forEach(function (s, i) {
        s.classList.toggle("done", prog.done.indexOf(ids[i]) !== -1);
        s.classList.toggle("current", i === cur);
        if (i === cur) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current");
      });
      items.forEach(function (li, i) {
        li.classList.toggle("done", prog.done.indexOf(ids[i]) !== -1);
        li.classList.toggle("current", i === cur);
      });
      document.querySelectorAll("[data-progress-text]").forEach(function (el) {
        el.textContent = doneCount + " of " + steps.length + " done";
      });
      document.querySelectorAll("[data-meter]").forEach(function (el) { el.style.width = pct + "%"; });
      var n = document.querySelector("[data-step-num]");
      if (n) n.textContent = cur + 1;
      var t = document.querySelector("[data-step-title]");
      if (t) t.textContent = titles[cur];
      if (prevBtn) prevBtn.disabled = cur === 0;
      if (nextBtn) {
        var last = cur === steps.length - 1;
        var isDone = prog.done.indexOf(ids[cur]) !== -1;
        nextBtn.textContent = last ? (isDone ? "Chapter finished ✓" : "Mark done & finish ✓") : (isDone ? "Next section →" : "Mark done & continue →");
      }
      if (end) end.hidden = !(cur === steps.length - 1 && prog.done.indexOf(ids[cur]) !== -1);
    }

    function show(i, targetId) {
      i = Math.max(0, Math.min(steps.length - 1, i));
      if (i !== cur) {
        steps.forEach(function (s, k) { s.classList.toggle("active", k === i); });
        cur = i;
        prog.last = ids[i];
        prog.lastTitle = titles[i];
        persist();
        document.dispatchEvent(new CustomEvent("dsn-step", { detail: steps[i] }));
      }
      refresh();
      var target = targetId && document.getElementById(targetId);
      if (target && targetId !== ids[i]) {
        target.scrollIntoView();
        // fonts/math can shift layout after first paint; settle on the target again
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { target.scrollIntoView(); });
      } else if (strip) {
        var top = strip.getBoundingClientRect().top + window.scrollY - 64;
        if (window.scrollY > top) window.scrollTo(0, top);
      }
    }

    function route() {
      var h = decodeURIComponent(location.hash.slice(1));
      if (h) {
        var k = ids.indexOf(h);
        if (k !== -1) return show(k, h);
        var el = document.getElementById(h);
        var sec = el && el.closest("section.step");
        if (sec) return show(steps.indexOf(sec), h);
      }
      var j = prog.last ? ids.indexOf(prog.last) : 0;
      show(j === -1 ? 0 : j);
    }

    function go(i) {
      if (i < 0 || i >= steps.length) return;
      history.pushState(null, "", "#" + ids[i]);
      show(i);
    }

    prevBtn && prevBtn.addEventListener("click", function () { go(cur - 1); });
    nextBtn && nextBtn.addEventListener("click", function () {
      if (prog.done.indexOf(ids[cur]) === -1) prog.done.push(ids[cur]);
      persist();
      if (cur < steps.length - 1) go(cur + 1);
      else { refresh(); end && end.scrollIntoView({ block: "center" }); }
    });
    window.addEventListener("hashchange", route);
    window.addEventListener("popstate", route);

    // keyboard: left/right arrows switch sections (when not typing)
    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea|select/i.test(e.target.tagName)) return;
      if (document.getElementById("search-modal") && !document.getElementById("search-modal").hidden) return;
      if (e.key === "ArrowRight" && cur < steps.length - 1) go(cur + 1);
      if (e.key === "ArrowLeft" && cur > 0) go(cur - 1);
    });

    route();
  }

  // ---------- home: progress on cards + resume ----------
  var cards = document.querySelectorAll("[data-card]");
  if (cards.length) {
    var all = load();
    cards.forEach(function (card) {
      var p = all[card.dataset.card];
      var total = +card.dataset.total || 0;
      var done = p && p.done ? p.done.length : 0;
      var meter = card.querySelector("[data-meter]");
      var text = card.querySelector("[data-card-text]");
      if (meter) meter.style.width = total ? Math.round((done / total) * 100) + "%" : "0";
      if (text) text.textContent = done === 0 ? (p ? "Started · " : "") + total + " sections" : done >= total ? "Completed ✓" : done + " of " + total + " sections done";
      if (p && p.last && done < total) card.setAttribute("href", card.getAttribute("href") + "#" + p.last);
      if (done >= total && total) card.classList.add("complete");
    });
    var recent = all._recent && all[all._recent];
    var resume = document.getElementById("resume");
    var recentCard = recent && document.querySelector('[data-card="' + all._recent + '"]');
    if (resume && recent && recentCard && recent.last) {
      var a = document.createElement("a");
      a.className = "resume-link";
      a.href = all._recent + ".html#" + recent.last;
      a.innerHTML = '<span class="resume-label">Continue where you left off</span><span class="resume-title"></span><span class="card-go" aria-hidden="true">→</span>';
      a.querySelector(".resume-title").textContent = recent.title + (recent.lastTitle ? " · " + recent.lastTitle : "");
      resume.appendChild(a);
      resume.hidden = false;
    }
  }
  var reset = document.getElementById("reset-progress");
  if (reset) reset.addEventListener("click", function () {
    if (confirm("Reset your reading progress for all chapters?")) {
      try { localStorage.removeItem(KEY); } catch (e) {}
      location.reload();
    }
  });

  // ---------- search ----------
  var modal = document.getElementById("search-modal");
  if (modal) initSearch();

  function initSearch() {
    var input = document.getElementById("search-input");
    var list = document.getElementById("search-results");
    var hint = document.getElementById("search-hint");
    var index = null;
    var loading = null;
    var active = -1;
    var lastFocus = null;

    function norm(s) {
      return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[²]/g, "2").replace(/χ/g, "chi");
    }
    // normalised text with word boundaries as single spaces, so we can match word starts
    function words(s) { return " " + norm(s).replace(/[^a-z0-9]+/g, " ") + " "; }
    function esc(s) {
      return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
    }
    function fetchIndex() {
      if (!loading) {
        loading = fetch("search-index.json")
          .then(function (r) { return r.json(); })
          .then(function (rows) {
            index = rows.map(function (r) { r.nt = words(r.t); r.np = words(r.p); r.nx = words(r.x); return r; });
            run();
          })
          .catch(function () { hint.textContent = "Search could not load. Check your connection and try again."; loading = null; });
      }
      return loading;
    }
    function open() {
      lastFocus = document.activeElement;
      modal.hidden = false;
      body.classList.add("search-on");
      input.focus();
      input.select();
      fetchIndex();
    }
    function close() {
      modal.hidden = true;
      body.classList.remove("search-on");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function snippet(r, terms) {
      var x = r.x;
      var pos = -1;
      for (var i = 0; i < terms.length && pos === -1; i++) {
        var m = new RegExp("(^|[^a-z0-9])" + terms[i], "i").exec(x);
        if (m) pos = m.index;
      }
      var start = Math.max(0, pos - 60);
      var s = (start > 0 ? "…" : "") + x.slice(start, start + 170) + (start + 170 < x.length ? "…" : "");
      var out = esc(s);
      terms.forEach(function (t) {
        if (t.length < 2) return;
        var re = new RegExp("(^|[^a-z0-9])(" + t + ")", "ig");
        out = out.replace(re, "$1<mark>$2</mark>");
      });
      return out;
    }
    function run() {
      var q = words(input.value).trim();
      active = -1;
      if (!q) { list.innerHTML = ""; hint.hidden = false; return; }
      if (!index) { hint.hidden = false; hint.textContent = "Loading…"; return; }
      var terms = q.split(/\s+/).filter(Boolean);
      var hits = [];
      index.forEach(function (r) {
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var t = terms[i];
          var w = " " + t;
          var inT = r.nt.indexOf(w) !== -1, inP = r.np.indexOf(w) !== -1, inX = r.nx.indexOf(w) !== -1;
          if (!inT && !inP && !inX) return;
          score += (inT ? 12 : 0) + (inP ? 3 : 0);
          if (inX) score += Math.min(6, r.nx.split(w).length - 1);
        }
        if (r.nt.indexOf(" " + q) !== -1) score += 10;
        hits.push({ r: r, s: score });
      });
      hits.sort(function (a, b) { return b.s - a.s; });
      hits = hits.slice(0, 30);
      if (!hits.length) {
        list.innerHTML = "";
        hint.hidden = false;
        hint.textContent = "No results for “" + input.value.trim() + "”. Try a shorter word.";
        return;
      }
      hint.hidden = true;
      list.innerHTML = hits
        .map(function (h, i) {
          var r = h.r;
          return '<li role="option" id="sr-' + i + '"><a href="' + r.c + ".html#" + r.id + '">' +
            '<span class="sr-meta">' + esc(r.cn + " · " + r.ct) + (r.p ? " · " + esc(r.p) : "") + "</span>" +
            '<span class="sr-title">' + esc(r.t) + "</span>" +
            '<span class="sr-snip">' + snippet(r, terms) + "</span></a></li>";
        })
        .join("");
    }
    function move(d) {
      var items = list.querySelectorAll("li");
      if (!items.length) return;
      if (active >= 0) items[active].classList.remove("active");
      active = (active + d + items.length) % items.length;
      items[active].classList.add("active");
      items[active].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", items[active].id);
    }

    document.querySelectorAll("[data-search-open]").forEach(function (b) { b.addEventListener("click", open); });
    modal.querySelectorAll("[data-search-close]").forEach(function (b) { b.addEventListener("click", close); });
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") {
        var a = list.querySelector(active >= 0 ? "li.active a" : "li a");
        if (a) { e.preventDefault(); a.click(); }
      }
    });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!modal.hidden) close();
        else if (toc && toc.classList.contains("open")) setDrawer(false);
        return;
      }
      var typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        modal.hidden ? open() : input.focus();
      }
    });
  }

  /* ---------- quick-check quizzes ---------- */
  var RIGHT = ["Nailed it!", "Correct!", "Yes, exactly.", "Spot on!"];
  var WRONG = ["Not quite.", "Nope, but close.", "Good guess, but no."];
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".quiz-opt");
    if (btn) {
      var q = btn.closest(".quiz-q");
      if (q.classList.contains("answered")) return;
      var right = btn.hasAttribute("data-right");
      q.classList.add("answered", right ? "got-it" : "missed");
      btn.classList.add("picked");
      q.querySelectorAll(".quiz-opt").forEach(function (b) {
        b.setAttribute("aria-disabled", "true");
        if (b.hasAttribute("data-right")) b.classList.add("is-right");
        else if (b === btn) b.classList.add("is-wrong");
      });
      var pool = right ? RIGHT : WRONG;
      q.querySelector(".quiz-verdict").textContent = (right ? "✓ " : "✗ ") + pool[Math.floor(Math.random() * pool.length)] + " ";
      if (!q.querySelector(".quiz-retry")) {
        var r = document.createElement("button");
        r.type = "button"; r.className = "quiz-retry"; r.textContent = "Try again";
        q.querySelector(".quiz-why").appendChild(r);
      }
      return;
    }
    var retry = e.target.closest(".quiz-retry");
    if (retry) {
      var qq = retry.closest(".quiz-q");
      qq.classList.remove("answered", "got-it", "missed");
      qq.querySelectorAll(".quiz-opt").forEach(function (b) {
        b.classList.remove("picked", "is-right", "is-wrong");
        b.removeAttribute("aria-disabled");
      });
      retry.remove();
      qq.querySelector(".quiz-opt").focus();
    }
  });
})();
