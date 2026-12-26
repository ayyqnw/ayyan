(() => {
  try {
    if (sessionStorage.getItem("ayyan-loaded")) return;
    sessionStorage.setItem("ayyan-loaded", "1");
  } catch (e) {
    return;
  }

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

  let dark = false;
  let skin = "cream";
  try {
    dark = localStorage.getItem("theme") === "dark";
    const saved = localStorage.getItem("skin");
    if (saved && THEMES[saved]) skin = saved;
  } catch (e) {}

  const [bg, fg, markBg, accent] = THEMES[skin][dark ? "dark" : "light"];
  const track = dark ? "rgba(255,255,255,.16)" : "rgba(30,37,72,.14)";

  const box = document.createElement("div");
  box.id = "loader";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML =
    `<style>` +
    `#loader{position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:18px;background:${bg};color:${fg};font:700 18px Georgia,serif;opacity:1;transform:translateY(0);transition:transform .58s cubic-bezier(.22,1,.36,1),opacity .45s ease !important;will-change:transform,opacity}` +
    `#loader.out{transform:translateY(-100%) !important;opacity:0 !important;pointer-events:none}` +
    `#loader b{display:grid;place-items:center;width:80px;height:80px;border-radius:50%;border:3px solid ${fg};background:${markBg};color:#1e2548;box-shadow:5px 5px 0 ${accent};font-size:46px;animation:ldj .62s ease-in-out infinite alternate !important}` +
    `#loader i{display:block;width:154px;height:7px;border-radius:9px;background:${track};overflow:hidden}` +
    `#loader i::after{content:"";display:block;height:100%;background:${accent};transform-origin:left;animation:ldb .55s ease-out forwards !important}` +
    `#loader span{opacity:.9;letter-spacing:.01em}` +
    `@keyframes ldj{to{transform:translateY(-14px) rotate(6deg)}}` +
    `@keyframes ldb{from{transform:scaleX(0)}}` +
    `</style><b>A.</b><i></i><span>Getting things ready...</span>`;
  document.documentElement.appendChild(box);

  const start = Date.now();
  let done = false;
  const hide = () => {
    if (done) return;
    done = true;
    const wait = Math.max(0, 560 - (Date.now() - start));
    setTimeout(() => {
      box.classList.add("out");
      setTimeout(() => box.remove(), 650);
    }, wait);
  };
  addEventListener("load", hide);
  setTimeout(hide, 2600);
})();
