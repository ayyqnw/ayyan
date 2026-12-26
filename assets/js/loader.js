(() => {
  const THEMES = {
    cream: {
      light: ["#f3e8d4", "#1e2548", "#f6c551", "#f0836a"],
      dark: ["#1a1a1a", "#f3e8d4", "#f6c551", "#f0836a"],
    },
    ocean: {
      light: ["#e3eff8", "#12304d", "#f4c752", "#ee7b5e"],
      dark: ["#0f1c2a", "#e3eff8", "#f4c752", "#ee7b5e"],
    },
    forest: {
      light: ["#e8efdb", "#1d3a2a", "#efc55a", "#e8805c"],
      dark: ["#101c15", "#e8efdb", "#efc55a", "#e8805c"],
    },
    sunset: {
      light: ["#fde7d3", "#4a1d2f", "#ffc145", "#e8566a"],
      dark: ["#24121a", "#fde7d3", "#ffc145", "#e8566a"],
    },
    rose: {
      light: ["#fbe5ee", "#4a1f3a", "#f7c85c", "#f27b8f"],
      dark: ["#22111c", "#fbe5ee", "#f7c85c", "#f27b8f"],
    },
    grape: {
      light: ["#ebe5f8", "#2a1f58", "#f6c551", "#f0836a"],
      dark: ["#17122b", "#ebe5f8", "#f6c551", "#f0836a"],
    },
    mint: {
      light: ["#e0f4ed", "#0f3b3a", "#f5c957", "#f2866b"],
      dark: ["#0d1d1c", "#e0f4ed", "#f5c957", "#f2866b"],
    },
    mono: {
      light: ["#f1f1ee", "#161616", "#ffd23f", "#ff5a36"],
      dark: ["#141414", "#f1f1ee", "#ffd23f", "#ff5a36"],
    },
  };

  const getPalette = () => {
    let dark = false;
    let skin = "cream";
    try {
      dark = localStorage.getItem("theme") === "dark";
      const saved = localStorage.getItem("skin");
      if (saved && THEMES[saved]) skin = saved;
    } catch (e) {}
    const [bg, fg, markBg, accent] = THEMES[skin][dark ? "dark" : "light"];
    const track = dark ? "rgba(255,255,255,.16)" : "rgba(30,37,72,.14)";
    return { bg, fg, markBg, accent, track };
  };

  const injectStyle = () => {
    if (document.getElementById("ay-loader-css")) return;
    const st = document.createElement("style");
    st.id = "ay-loader-css";
    st.textContent =
      `#loader{position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:18px;font:700 18px Georgia,serif;opacity:1;transform:translateY(0);transition:transform .48s cubic-bezier(.22,1,.36,1),opacity .36s ease !important;will-change:transform,opacity}` +
      `#loader.from-bottom{transform:translateY(100%);opacity:1}` +
      `#loader.in{transform:translateY(0) !important;opacity:1 !important}` +
      `#loader.out{transform:translateY(100%) !important;opacity:1 !important;pointer-events:none}` +
      `#loader b{display:grid;place-items:center;width:78px;height:78px;border-radius:50%;border:3px solid var(--lfg);background:var(--lmark);color:#1e2548;box-shadow:5px 5px 0 var(--lacc);font-size:44px;animation:ldj .6s ease-in-out infinite alternate !important}` +
      `#loader i{display:block;width:148px;height:7px;border-radius:9px;background:var(--ltrk);overflow:hidden}` +
      `#loader i::after{content:"";display:block;height:100%;background:var(--lacc);transform-origin:left;animation:ldb .55s ease-out forwards !important}` +
      `#loader.leaving i::after{animation:ldbPart .38s ease-out forwards !important}` +
      `#loader.arriving i::after{animation:ldbEnd .2s ease-out forwards !important}` +
      `#loader span{opacity:.92;letter-spacing:.01em}` +
      `@keyframes ldj{to{transform:translateY(-12px) rotate(6deg)}}` +
      `@keyframes ldb{from{transform:scaleX(0)}to{transform:scaleX(1)}}` +
      `@keyframes ldbPart{from{transform:scaleX(0)}to{transform:scaleX(.62)}}` +
      `@keyframes ldbEnd{from{transform:scaleX(.62)}to{transform:scaleX(1)}}`;
    document.head.appendChild(st);
  };

  const makeBox = (label, extraClass) => {
    injectStyle();
    const { bg, fg, markBg, accent, track } = getPalette();
    const old = document.getElementById("loader");
    if (old) old.remove();
    const box = document.createElement("div");
    box.id = "loader";
    if (extraClass) box.className = extraClass;
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = `background:${bg};color:${fg};--lfg:${fg};--lmark:${markBg};--lacc:${accent};--ltrk:${track}`;
    box.innerHTML = `<b>A.</b><i></i><span>${label}</span>`;
    document.documentElement.appendChild(box);
    return box;
  };

  const pageLabel = (href) => {
    const clean = href.split(/[?#]/)[0].split("/").pop().toLowerCase();
    if (!clean || clean === "index.html") return "Going home...";
    if (clean.startsWith("services")) return "Opening services...";
    if (clean.startsWith("projects")) return "Opening projects...";
    if (clean.startsWith("about")) return "Opening about...";
    if (clean.startsWith("contact")) return "Opening contact...";
    if (clean.startsWith("privacy")) return "Opening privacy...";
    if (clean.startsWith("terms")) return "Opening terms...";
    return "Opening page...";
  };

  const isReload = (() => {
    try {
      const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      if (nav) return nav.type === "reload";
      return !!(performance.navigation && performance.navigation.type === 1);
    } catch (e) { return false; }
  })();

  let isFirstVisit = false;
  let fromNav = "";
  try {
    fromNav = sessionStorage.getItem("ayyan-nav") || "";
    sessionStorage.removeItem("ayyan-nav");
    if (!sessionStorage.getItem("ayyan-loaded")) {
      isFirstVisit = true;
      sessionStorage.setItem("ayyan-loaded", "1");
    }
  } catch (e) {}

  if (isFirstVisit || fromNav || isReload) {
    const label = fromNav || (isReload ? "Reloading..." : "Getting things ready...");
    const box = makeBox(label, fromNav ? "arriving" : "");
    const start = Date.now();
    const minWait = fromNav ? 180 : isReload ? 380 : 560;
    let done = false;
    const hide = () => {
      if (done) return;
      done = true;
      setTimeout(() => {
        box.classList.add("out");
        setTimeout(() => box.remove(), 560);
      }, Math.max(0, minWait - (Date.now() - start)));
    };
    if (fromNav) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hide, { once: true });
      else hide();
    } else {
      addEventListener("load", hide, { once: true });
    }
    setTimeout(hide, 2400);
  }

  let leaving = false;
  document.addEventListener("click", (e) => {
    if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    const raw = a.getAttribute("href") || "";
    if (!raw || raw.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) return;
    let url;
    try { url = new URL(raw, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    const normPath = (p) => (p || "/").replace(/\/index\.html$/i, "").replace(/\.html$/i, "").replace(/\/+$/, "") || "/";
    if (normPath(url.pathname) === normPath(location.pathname) && url.search === location.search) return;

    e.preventDefault();
    leaving = true;
    const lbl = pageLabel(raw);
    try { sessionStorage.setItem("ayyan-nav", lbl); } catch (err) {}
    const box = makeBox(lbl, "from-bottom leaving");
    void box.offsetWidth;
    requestAnimationFrame(() => box.classList.add("in"));
    setTimeout(() => { location.href = url.href; }, 340);
  });

  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      leaving = false;
      const old = document.getElementById("loader");
      if (old) old.remove();
    }
  });
})();
