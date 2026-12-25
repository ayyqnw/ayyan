/* Mobile menu: open and close the navigation */
(() => {
  const btn = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (!btn || !nav) return;

  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };
  const isOpen = () => nav.classList.contains("is-open");

  btn.addEventListener("click", () => setMenu(!isOpen()));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (isOpen() && !nav.contains(e.target) && !btn.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) { setMenu(false); btn.focus(); }
  });
  addEventListener("resize", () => { if (innerWidth > 860) setMenu(false); });
})();

/* Websites list on projects.html: shows the projects from list.js and jump links */
(() => {
  const box = document.getElementById("sites");
  if (!box) return;
  const jump = document.getElementById("sites-jump");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
  const slug = (s, i) => "site-" + (String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || i + 1);
  const host = (u) => { try { return new URL(u).hostname; } catch (e) { return u; } };
  const imgOk = (u) => (/^(https?:\/\/|uploads\/|assets\/)/i.test(u || "") ? u : "");
  const shot = (s) => imgOk(s.image) || "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(s.url) + "?w=1000&h=650";
  const FALLBACK = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#c2d5e9"/><rect x="30" y="22" width="260" height="156" rx="8" fill="#fcf6e9" stroke="#1e2548" stroke-width="3"/><rect x="30" y="22" width="260" height="22" rx="8" fill="#1e2548"/><rect x="46" y="62" width="110" height="12" rx="3" fill="#1e2548"/><rect x="46" y="82" width="80" height="10" rx="3" fill="#1e2548" opacity=".4"/><rect x="46" y="108" width="50" height="18" rx="9" fill="#f0836a"/><rect x="176" y="60" width="98" height="70" rx="6" fill="#f6c551"/></svg>');
  const fills = ["fill-yellow", "fill-sky", "fill-sage", "fill-coral"];
  const list = window.AY_PROJECTS || [];

  const card = (s, i) => {
    const tags = String(s.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
    return `<article class="case" id="${slug(s, i)}"><figure class="polaroid"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(s.name)}"><img src="${esc(shot(s))}" alt="Home page of ${esc(s.name)}" width="1000" height="650" loading="lazy"></a><figcaption>${esc(host(s.url))}</figcaption></figure>
    <div><span class="kicker">${String(i + 1).padStart(2, "0")}</span><h2>${esc(s.name)}</h2><p class="lead">${esc(s.description)}</p>
    <div class="chips">${tags.map((t, k) => `<span class="chip ${fills[k % 4]}">${esc(t)}</span>`).join("")}</div>
    <div class="btn-row"><a class="btn btn-coral" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Visit live site ↗</a></div></div></article>`;
  };

  const LIMIT = 3;
  let expanded = false;

  const soon = `<article class="case"><figure class="polaroid"><img src="${FALLBACK}" alt="" width="320" height="200"><figcaption>Open slot · Your turn</figcaption></figure>
    <div><h2>Your project could be right here.</h2><p class="lead">Want a website, web app or shop that makes people stop and reach out? This space is waiting for your brand.</p>
    <div class="btn-row"><a class="btn btn-coral" href="contact.html#note">Start your project →</a></div></div></article>`;

  const hasMore = list.length > LIMIT;
  const extraCount = list.length - LIMIT;
  const moreBtnHtml = hasMore
    ? `<div class="sites-more-wrap"><button type="button" class="btn btn-line" id="sites-toggle" aria-expanded="false">Show more (${extraCount} more) ↓</button></div>`
    : "";

  box.innerHTML = list.map(card).join("") + moreBtnHtml + soon;
  const allProjectCards = [...box.querySelectorAll(".case")].slice(0, list.length);
  const toggleBtn = document.getElementById("sites-toggle");

  const applyFold = (open, animate) => {
    expanded = open;
    allProjectCards.forEach((el, i) => {
      if (i < LIMIT) return;
      el.hidden = !open;
      if (open && animate) {
        el.classList.remove("case-in"); void el.offsetWidth; el.classList.add("case-in");
      }
    });
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.textContent = open ? "Show less ↑" : `Show more (${extraCount} more) ↓`;
    }
  };

  if (hasMore) {
    applyFold(false, false);
    toggleBtn.addEventListener("click", () => {
      const next = !expanded;
      applyFold(next, next);
      if (!next) {
        const sec = document.getElementById("websites");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  box.querySelectorAll("img").forEach((im) => im.addEventListener("error", () => { im.src = FALLBACK; }, { once: true }));
  jump.innerHTML = list.length > 1 ? "<b>Jump to</b>" + list.map((s, i) => `<a class="chip ${fills[i % 4]}" href="#${slug(s, i)}">${esc(s.name)}</a>`).join("") : "";
  const first = location.hash && document.getElementById(location.hash.slice(1));
  if (first && box.contains(first)) {
    if (first.hidden && hasMore) applyFold(true, false);
    setTimeout(() => first.scrollIntoView(), 50);
  }

  jump.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    const t = a && document.getElementById(a.hash.slice(1));
    if (!t) return;
    e.preventDefault();
    if (t.hidden && hasMore) applyFold(true, true);
    t.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", a.hash);
    t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
  });
})();
