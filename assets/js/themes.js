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
  panel.innerHTML = "<h3>Pick a theme</h3><div class=\"tm-grid\"></div><div class=\"tm-row\"><button type=\"button\" data-dark>Light / Dark</button><button type=\"button\" data-rnd>Surprise me</button></div><div class=\"tm-fun\"><button type=\"button\" data-fun-toggle aria-pressed=\"true\">Fun mode: On</button></div>";
  const funBtn = panel.querySelector("[data-fun-toggle]");
  const isFunOn = () => { try { return localStorage.getItem("ayyan-fun-mode") !== "off"; } catch (e) { return true; } };
  const syncFun = () => {
    const on = isFunOn();
    if (funBtn) {
      funBtn.textContent = on ? "Fun mode: On" : "Fun mode: Off";
      funBtn.setAttribute("aria-pressed", String(on));
    }
    on ? root.removeAttribute("data-fun") : root.setAttribute("data-fun", "off");
  };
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
  const open = (v) => { panel.classList.toggle("open", v); btn.setAttribute("aria-expanded", String(v)); if (v) hideHint(); };

  /* Pointer cloud ("HERE!!!") shown above the theme button when Mario mentions themes */
  const hint = document.createElement("button");
  hint.type = "button"; hint.className = "tm-hint"; hint.setAttribute("aria-label", "Change theme here");
  hint.innerHTML = '<span>HERE!!!</span><i aria-hidden="true"></i>';
  document.body.append(hint);
  let hintTimer;
  const hideHint = () => { clearTimeout(hintTimer); hint.classList.remove("on"); };
  const showHint = () => {
    if (panel.classList.contains("open")) return;
    root.classList.remove("is-scrolling");
    hint.classList.remove("on"); void hint.offsetWidth; hint.classList.add("on");
    clearTimeout(hintTimer);
    hintTimer = setTimeout(hideHint, 5200);
  };
  hint.addEventListener("click", (e) => { e.stopPropagation(); hideHint(); open(true); });
  addEventListener("ayyan-theme-hint", showHint);

  btn.addEventListener("click", (e) => { e.stopPropagation(); hideHint(); open(!panel.classList.contains("open")); });
  panel.addEventListener("click", (e) => {
    e.stopPropagation();
    const sw = e.target.closest(".tm-sw"); if (sw) return apply(sw.dataset.k);
    if (e.target.closest("[data-rnd]")) { const l = SK.map((x) => x[0]).filter((x) => x !== get()); return apply(l[Math.floor(Math.random() * l.length)]); }
    if (e.target.closest("[data-dark]")) {
      const r = e.target.getBoundingClientRect();
      if (window.AyyanTheme) window.AyyanTheme.toggle(r.left + r.width / 2, r.top + r.height / 2);
      else { const d = root.getAttribute("data-theme") === "dark"; d ? root.removeAttribute("data-theme") : root.setAttribute("data-theme", "dark"); try { localStorage.setItem("theme", d ? "light" : "dark"); } catch (x) {} }
      setTimeout(sync, 120);
      return;
    }
    if (e.target.closest("[data-fun-toggle]")) {
      const next = !isFunOn();
      try { localStorage.setItem("ayyan-fun-mode", next ? "on" : "off"); } catch (err) {}
      syncFun();
      if (window.AyyanFun && typeof window.AyyanFun.set === "function") window.AyyanFun.set(next);
      window.dispatchEvent(new CustomEvent("ayyan-fun-mode", { detail: { on: next } }));
    }
  });
  document.addEventListener("click", () => open(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  sync();
  syncFun();

  /* Hide the palette and sound buttons while scrolling, so they do not cover the content. */
  const style = document.createElement("style");
  style.textContent =
    "@keyframes dockSlideIn{from{opacity:0;transform:translateX(-180px)}to{opacity:1;transform:none}}" +
    ".tm-btn,.mx-dock{transition:transform .38s cubic-bezier(.22,1,.36,1),opacity .28s ease,visibility .38s ease;will-change:transform,opacity}" +
    ".tm-btn{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .12s backwards}" +
    ".mx-dock{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .24s backwards}" +
    "html.is-scrolling .tm-btn{opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-96px)}" +
    "html.is-scrolling .mx-dock{opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-220px)}" +
    "html.is-scrolling .tm-hint{opacity:0 !important;visibility:hidden !important;pointer-events:none !important;animation:none !important;transform:translateX(-180px) !important}" +
    ".tm-hint{position:fixed;left:8px;bottom:122px;z-index:62;display:inline-flex;align-items:center;justify-content:center;padding:9px 14px;border:2.5px solid #1e2548;border-radius:999px;background:#fcf6e9;color:#1e2548;font:900 12.5px/1 system-ui,sans-serif;letter-spacing:.08em;box-shadow:0 4px 0 #1e2548;cursor:pointer;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(12px) scale(.82);transition:opacity .3s ease,transform .4s cubic-bezier(.22,1.4,.36,1),visibility .3s ease}" +
    ".tm-hint::before,.tm-hint::after{content:'';position:absolute;background:#fcf6e9;border:2.5px solid #1e2548;border-radius:50%;z-index:-1}" +
    ".tm-hint::before{width:22px;height:22px;left:10px;top:-11px;border-bottom-color:transparent;border-right-color:transparent;transform:rotate(25deg)}" +
    ".tm-hint::after{width:18px;height:18px;right:12px;top:-9px;border-bottom-color:transparent;border-left-color:transparent;transform:rotate(-20deg)}" +
    ".tm-hint i{position:absolute;left:21px;bottom:-8px;width:12px;height:12px;background:#fcf6e9;border-right:2.5px solid #1e2548;border-bottom:2.5px solid #1e2548;transform:rotate(45deg)}" +
    ".tm-hint span{position:relative;z-index:1;color:#1e2548}" +
    ".tm-hint.on{opacity:1;visibility:visible;pointer-events:auto;transform:none;animation:tmHintBob 1.2s ease-in-out .35s infinite}" +
    "@keyframes tmHintBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}" +
    "@media (max-width:560px){.tm-hint{bottom:118px;left:8px}}" +
    "@media (prefers-reduced-motion: reduce){" +
      ".tm-btn,.mx-dock{transition:transform .38s cubic-bezier(.22,1,.36,1),opacity .28s ease,visibility .38s ease !important}" +
      ".tm-btn{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .12s backwards !important}" +
      ".mx-dock{animation:dockSlideIn .55s cubic-bezier(.22,1,.36,1) .24s backwards !important}" +
      ".tm-hint{transition:opacity .3s ease,transform .4s cubic-bezier(.22,1.4,.36,1),visibility .3s ease !important}" +
      ".tm-hint.on{animation:tmHintBob 1.2s ease-in-out .35s infinite !important}" +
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
