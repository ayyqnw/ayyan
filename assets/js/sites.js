/* Websites list on projects.html: shows the list below, jump links, show more / show less */
(() => {
  const box = document.getElementById("sites");
  if (!box) return;
  const jump = document.getElementById("sites-jump");
  const more = document.getElementById("sites-more");
  const VISIBLE = 2;
  const DEFAULTS = [
    { name: "A. brands", url: "https://abrand.gt.tc", tags: "HTML, CSS, JavaScript",
      description: "A bright, hand-crafted website for a men's tailoring shop in Daska, with services and rates, a gallery, the shop's story and contact details." },
    { name: "Aslam Tailor", url: "https://aslamtailor.gt.tc", tags: "HTML, CSS, JavaScript",
      description: "A website for a tailoring business, built to be clear, fast and easy to use on a phone." }
  ];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
  const slug = (s, i) => "site-" + (String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || i + 1);
  const host = (u) => { try { return new URL(u).hostname; } catch (e) { return u; } };
  const imgOk = (u) => (/^(https?:\/\/|uploads\/)/i.test(u || "") ? u : "");
  const shot = (s) => imgOk(s.image_url) || "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(s.url) + "?w=1000&h=650";
  const FALLBACK = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#c2d5e9"/><rect x="30" y="22" width="260" height="156" rx="8" fill="#fcf6e9" stroke="#1e2548" stroke-width="3"/><rect x="30" y="22" width="260" height="22" rx="8" fill="#1e2548"/><rect x="46" y="62" width="110" height="12" rx="3" fill="#1e2548"/><rect x="46" y="82" width="80" height="10" rx="3" fill="#1e2548" opacity=".4"/><rect x="46" y="108" width="50" height="18" rx="9" fill="#f0836a"/><rect x="176" y="60" width="98" height="70" rx="6" fill="#f6c551"/></svg>');
  const fills = ["fill-yellow", "fill-sky", "fill-sage", "fill-coral"];
  let list = [], open = false;

  const card = (s, i) => {
    const tags = String(s.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
    return `<article class="case" id="${slug(s, i)}"><figure class="polaroid"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(s.name)}"><img src="${esc(shot(s))}" alt="Home page of ${esc(s.name)}" width="1000" height="650" loading="lazy"></a><figcaption>${esc(host(s.url))}</figcaption></figure>
    <div><span class="kicker">${String(i + 1).padStart(2, "0")} — website</span><h2>${esc(s.name)}</h2><p class="lead">${esc(s.description)}</p>
    <div class="chips">${tags.map((t, k) => `<span class="chip ${fills[k % 4]}">${esc(t)}</span>`).join("")}</div>
    <div class="btn-row"><a class="btn btn-coral" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Visit live site ↗</a></div></div></article>`;
  };

  const apply = () => {
    [...box.children].forEach((c, i) => { c.hidden = !open && i >= VISIBLE; });
    more.closest('.sites-more').hidden = more.hidden = list.length <= VISIBLE;
    more.textContent = open ? "Show less ↑" : `Show more (${list.length - VISIBLE}) ↓`;
    more.setAttribute("aria-expanded", String(open));
  };

  const paint = () => {
    box.innerHTML = list.length ? list.map(card).join("") : '<p class="lead">No websites yet.</p>';
    box.querySelectorAll("img").forEach((im) => im.addEventListener("error", () => { im.src = FALLBACK; }, { once: true }));
    jump.innerHTML = list.length > 1 ? "<b>Jump to</b>" + list.map((s, i) => `<a class="chip ${fills[i % 4]}" href="#${slug(s, i)}">${esc(s.name)}</a>`).join("") : "";
    apply();
    const t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && box.contains(t)) { open = true; apply(); setTimeout(() => t.scrollIntoView(), 50); }
  };

  more.addEventListener("click", () => {
    open = !open;
    apply();
    if (!open) box.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  jump.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    const t = a && document.getElementById(a.hash.slice(1));
    if (!t) return;
    e.preventDefault();
    if (t.hidden) { open = true; apply(); }
    t.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", a.hash);
    t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
  });

  list = DEFAULTS;
  paint();
})();
