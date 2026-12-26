/* Extras: footer rise, back-to-top, smooth swipe rows, website cards on the home page */
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const header = document.querySelector(".site-header");

  /* back to top (floating button on both PC and mobile; hides when idle) */
  const tt = document.createElement("button");
  tt.className = "to-top"; tt.type = "button"; tt.setAttribute("aria-label", "Back to top"); tt.setAttribute("data-top", "");
  tt.innerHTML = "<span>↑</span><span>↑</span>";
  document.body.appendChild(tt);
  let ttIdle = 0, ttHover = false;
  const hideTT = () => { if (!ttHover) tt.classList.remove("show"); };
  const armHideTT = () => { clearTimeout(ttIdle); ttIdle = setTimeout(hideTT, 1800); };
  tt.addEventListener("pointerenter", () => { ttHover = true; clearTimeout(ttIdle); });
  tt.addEventListener("pointerleave", () => { ttHover = false; if (scrollY > 280) armHideTT(); });
  tt.addEventListener("focus", () => { ttHover = true; clearTimeout(ttIdle); });
  tt.addEventListener("blur", () => { ttHover = false; if (scrollY > 280) armHideTT(); });
  const onScroll = () => {
    header && header.classList.toggle("scrolled", scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    const deg = max > 0 ? Math.min(360, Math.max(0, (scrollY / max) * 360)) : 0;
    tt.style.setProperty("--sp", deg.toFixed(1) + "deg");
    if (scrollY > 280) {
      tt.classList.add("show");
      armHideTT();
    } else {
      clearTimeout(ttIdle);
      tt.classList.remove("show");
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* footer rises into view */
  const foot = document.querySelector(".site-footer");
  if (foot) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { foot.classList.add("in"); io.disconnect(); } }), { threshold: 0.12 });
      io.observe(foot);
    } else foot.classList.add("in");
  }

  /* smooth swipe rows: buttons, progress bar, mouse drag */
  const swipe = (root) => {
    const tr = root.querySelector(".hs-track"); if (!tr) return;
    const nav = document.createElement("div"); nav.className = "hs-nav";
    nav.innerHTML = '<button class="hs-btn" type="button" aria-label="Previous"><span>←</span><span>←</span></button><div class="hs-bar"><i></i></div><button class="hs-btn" type="button" aria-label="Next"><span>→</span><span>→</span></button>';
    root.appendChild(nav);
    const bar = nav.querySelector("i"), [pv, nx] = nav.querySelectorAll(".hs-btn");
    const upd = () => {
      const m = tr.scrollWidth - tr.clientWidth, w = Math.max(tr.clientWidth / tr.scrollWidth, 0.12), p = m > 0 ? tr.scrollLeft / m : 0;
      bar.style.width = w * 100 + "%"; bar.style.transform = `translateX(${(p * (1 - w) / w) * 100}%)`;
      pv.disabled = tr.scrollLeft < 4; nx.disabled = tr.scrollLeft > m - 4; nav.hidden = m <= 4;
    };
    const anim = (to) => {
      const from = tr.scrollLeft, t0 = performance.now(), d = Math.min(1000, 380 + Math.abs(to - from) * 0.6);
      tr.style.scrollSnapType = "none"; tr.style.scrollBehavior = "auto";
      const f = (n) => { const p = Math.min(1, (n - t0) / d), k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; tr.scrollLeft = from + (to - from) * k; if (p < 1) requestAnimationFrame(f); else { tr.style.scrollSnapType = ""; tr.style.scrollBehavior = ""; } };
      requestAnimationFrame(f);
    };
    const go = (d) => anim(Math.max(0, Math.min(tr.scrollWidth - tr.clientWidth, tr.scrollLeft + d * Math.max(tr.clientWidth * 0.8, 280))));
    pv.addEventListener("click", () => go(-1)); nx.addEventListener("click", () => go(1));
    let sx = 0, sl = 0, down = false, moved = false, vel = 0, lx = 0, lt = 0;
    tr.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; down = true; moved = false; lt = 0; vel = 0; sx = e.clientX; sl = tr.scrollLeft; });
    addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) { moved = true; tr.classList.add("drag"); } if (moved) { const n = performance.now(); if (lt) vel = (e.clientX - lx) / Math.max(1, n - lt); lx = e.clientX; lt = n; tr.scrollLeft = sl - dx; } });
    addEventListener("pointerup", () => { if (!down) return; down = false; tr.classList.remove("drag"); if (moved) { let v = vel * 16; tr.style.scrollSnapType = "none"; tr.style.scrollBehavior = "auto"; const g = () => { tr.scrollLeft -= v; v *= 0.93; if (Math.abs(v) > 0.4) requestAnimationFrame(g); else { tr.style.scrollSnapType = ""; tr.style.scrollBehavior = ""; } }; g(); } });
    tr.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    const resetStart = () => {
      tr.style.scrollSnapType = "none"; tr.style.scrollBehavior = "auto";
      tr.scrollLeft = 0;
      requestAnimationFrame(() => {
        tr.scrollLeft = 0;
        tr.style.scrollSnapType = ""; tr.style.scrollBehavior = "";
        upd();
      });
    };
    tr.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
    new MutationObserver(upd).observe(tr, { childList: true });
    tr._resetStart = resetStart;
    upd();
  };
  document.querySelectorAll("[data-hscroll]").forEach(swipe);

  /* home page: website cards come from the list below (picture of the home page) */
  const host = document.getElementById("home-sites");
  if (host) {
    const DEF = window.AY_PROJECTS || [];
    const safe = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
    const img = (s) => (/^(https?:\/\/|uploads\/|assets\/)/i.test(s.image || "") ? s.image : "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(s.url) + "?w=1000&h=650");
    const cols = ["yellow", "blue", "sage", "coral"];
    const build = (list) => {
      const frag = document.createDocumentFragment();
      list.filter((s) => safe(s.url)).forEach((s, i) => {
        const el = document.createElement("article");
        el.className = "note has-photo " + cols[i % 4]; el.dataset.url = s.url;
        el.innerHTML = `<div class="note-photo"><img src="${esc(img(s))}" alt="Home page of ${esc(s.name)}" width="1000" height="650" loading="lazy" draggable="false"></div><span class="eyebrow">Website</span><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><div class="tags">${String(s.tags || "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join("")}</div>`;
        el.querySelector("img").addEventListener("error", (e) => { e.target.remove(); }, { once: true });
        frag.appendChild(el); window.AyModal && window.AyModal.bind(el);
      });
      host.prepend(frag);
      if (host._resetStart) host._resetStart();
    };
    build(DEF);
  }
})();
