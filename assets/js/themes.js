/* themes.js: palette button. Pick a colour theme; the pull cord still switches light and dark. */
(() => {
  const root = document.documentElement;
  const SK = [
    ["cream", "Cream", ["#f3e8d4", "#f0836a", "#f6c551"]],
    ["ocean", "Ocean", ["#e3eff8", "#1f6fb2", "#f4c752"]],
    ["forest", "Forest", ["#e8efdb", "#2f7a4d", "#efc55a"]],
    ["sunset", "Sunset", ["#fde7d3", "#e8566a", "#ffc145"]],
    ["rose", "Rose", ["#fbe5ee", "#b83280", "#f7c85c"]],
    ["grape", "Grape", ["#ebe5f8", "#5b3fc4", "#f6c551"]],
    ["mint", "Mint", ["#e0f4ed", "#0f8f86", "#f5c957"]],
    ["mono", "Mono", ["#f1f1ee", "#161616", "#ffd23f"]],
  ];
  const get = () => { try { const s = localStorage.getItem("skin"); return SK.some((x) => x[0] === s) ? s : "cream"; } catch (e) { return "cream"; } };
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "tm-btn"; btn.textContent = "🎨";
  btn.setAttribute("aria-label", "Choose a colour theme"); btn.setAttribute("aria-expanded", "false"); btn.title = "Themes";
  const panel = document.createElement("div");
  panel.className = "tm-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Colour themes");
  panel.innerHTML = "<h3>Pick a theme</h3><div class=\"tm-grid\"></div><div class=\"tm-row\"><button type=\"button\" data-dark>Light / Dark</button><button type=\"button\" data-rnd>Surprise me</button></div>";
  const grid = panel.querySelector(".tm-grid");
  SK.forEach(([k, name, cols]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tm-sw"; b.dataset.k = k;
    b.innerHTML = "<span class=\"tm-dots\">" + cols.map((c) => "<i style=\"background:" + c + "\"></i>").join("") + "</span><span>" + name + "</span>";
    grid.appendChild(b);
  });
  document.body.append(btn, panel);

  const sync = () => {
    const cur = get();
    grid.querySelectorAll(".tm-sw").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === cur)));
    setTimeout(() => {
      const m = document.querySelector('meta[name="theme-color"]');
      const c = getComputedStyle(root).getPropertyValue("--cream").trim();
      if (m && c) m.content = c;
    }, 60);
  };
  const apply = (k, silent) => {
    k === "cream" ? root.removeAttribute("data-skin") : root.setAttribute("data-skin", k);
    try { localStorage.setItem("skin", k); } catch (e) {}
    sync();
    if (!silent) window.dispatchEvent(new Event("mario-coin"));
  };
  const open = (v) => { panel.classList.toggle("open", v); btn.setAttribute("aria-expanded", String(v)); };

  btn.addEventListener("click", (e) => { e.stopPropagation(); open(!panel.classList.contains("open")); });
  panel.addEventListener("click", (e) => {
    e.stopPropagation();
    const sw = e.target.closest(".tm-sw"); if (sw) return apply(sw.dataset.k);
    if (e.target.closest("[data-rnd]")) { const l = SK.map((x) => x[0]).filter((x) => x !== get()); return apply(l[Math.floor(Math.random() * l.length)]); }
    if (e.target.closest("[data-dark]")) {
      const r = e.target.getBoundingClientRect();
      if (window.AyyanTheme) window.AyyanTheme.toggle(r.left + r.width / 2, r.top + r.height / 2);
      else { const d = root.getAttribute("data-theme") === "dark"; d ? root.removeAttribute("data-theme") : root.setAttribute("data-theme", "dark"); try { localStorage.setItem("theme", d ? "light" : "dark"); } catch (x) {} }
      setTimeout(sync, 120);
    }
  });
  document.addEventListener("click", () => open(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  sync();

  /* Hide the palette and sound buttons while scrolling, so they do not cover the content. */
  const style = document.createElement("style");
  style.textContent =
    "@keyframes dockSlideIn{from{opacity:0;transform:translateX(-180px)}to{opacity:1;transform:none}}" +
    ".tm-btn,.mx-dock{transition:transform .38s cubic-bezier(.22,1,.36,1),opacity .28s ease,visibility .38s ease;will-change:transform,opacity}" +
    ".tm-btn{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .12s backwards}" +
    ".mx-dock{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .24s backwards}" +
    "html.is-scrolling .tm-btn{opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-96px)}" +
    "html.is-scrolling .mx-dock{opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-220px)}" +
    "@media (prefers-reduced-motion: reduce){" +
      ".tm-btn,.mx-dock{transition:transform .38s cubic-bezier(.22,1,.36,1),opacity .28s ease,visibility .38s ease !important}" +
      ".tm-btn{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .12s backwards !important}" +
      ".mx-dock{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .24s backwards !important}" +
    "}";
  document.head.appendChild(style);
  let timer;
  addEventListener("scroll", () => {
    if (panel.classList.contains("open")) return;
    root.classList.add("is-scrolling");
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove("is-scrolling"), 700);
  }, { passive: true });
})();
