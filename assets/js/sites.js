/* Websites list on projects.html: progressive loading (5 at a time) and jump links */
(() => {
  const box = document.getElementById("sites");
  if (!box) return;
  const jump = document.getElementById("sites-jump");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s, i) => "site-" + (String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || i + 1);
  const host = (u) => { try { return new URL(u).hostname; } catch (e) { return u; } };
  const imgOk = (u) => (/^(https?:\/\/|uploads\/|assets\/)/i.test(u || "") ? u : "");
  const shot = (s) => imgOk(s.image) || "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(s.url) + "?w=1000&h=650";
  const FALLBACK = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#c2d5e9"/><rect x="30" y="22" width="260" height="156" rx="8" fill="#fcf6e9" stroke="#1e2548" stroke-width="3"/><rect x="30" y="22" width="260" height="22" rx="8" fill="#1e2548"/><rect x="46" y="62" width="110" height="12" rx="3" fill="#1e2548"/><rect x="46" y="82" width="80" height="10" rx="3" fill="#1e2548" opacity=".4"/><rect x="46" y="108" width="50" height="18" rx="9" fill="#f0836a"/><rect x="176" y="60" width="98" height="70" rx="6" fill="#f6c551"/></svg>');
  const fills = ["fill-yellow", "fill-sky", "fill-sage", "fill-coral"];
  const list = window.AY_PROJECTS || [];
  const BATCH = 5;

  const makeCard = (s, i, animate) => {
    const tags = String(s.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
    const el = document.createElement("article");
    el.className = "case" + (animate ? " case-in" : "");
    el.id = slug(s, i);
    const reviewHtml = s.review
      ? `<blockquote class="case-review"><span class="mdl-review-label">What the client says</span><p>“${esc(s.review)}”</p>${s.client ? `<cite>— ${esc(s.client)}</cite>` : ""}</blockquote>`
      : "";
    el.innerHTML = `<figure class="polaroid"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(s.name)}"><img src="${esc(shot(s))}" alt="Home page of ${esc(s.name)}" width="1000" height="650" loading="lazy"></a><figcaption>${esc(host(s.url))}</figcaption></figure>
    <div><span class="kicker">${String(i + 1).padStart(2, "0")}</span><h2>${esc(s.name)}</h2><p class="lead">${esc(s.description)}</p>${reviewHtml}
    <div class="chips">${tags.map((t, k) => `<span class="chip ${fills[k % 4]}">${esc(t)}</span>`).join("")}</div>
    <div class="btn-row"><a class="btn btn-coral" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Visit live site ↗</a></div></div>`;
    const im = el.querySelector("img");
    if (im) im.addEventListener("error", () => { im.src = FALLBACK; }, { once: true });
    return el;
  };

  const makeSoon = () => {
    const el = document.createElement("article");
    el.className = "case case-soon";
    el.innerHTML = `<figure class="polaroid"><img src="${FALLBACK}" alt="" width="320" height="200"><figcaption>Open slot · Your turn</figcaption></figure>
    <div><h2>Your project could be right here.</h2><p class="lead">Want a website, web app or shop that makes people stop and reach out? This space is waiting for your brand.</p>
    <div class="btn-row"><a class="btn btn-coral" href="contact.html#note">Start your project →</a></div></div>`;
    return el;
  };

  const hasMore = list.length > BATCH;
  const moreRow = document.createElement("div");
  moreRow.className = "sites-more";
  const moreBtn = document.createElement("button");
  moreBtn.type = "button";
  moreBtn.className = "btn btn-line";
  moreBtn.textContent = "Show more";
  const lessBtn = document.createElement("button");
  lessBtn.type = "button";
  lessBtn.className = "btn btn-line";
  lessBtn.textContent = "Show less";
  moreRow.append(moreBtn, lessBtn);

  let shown = 0;
  let soonEl = null;

  const syncControls = () => {
    if (!hasMore) {
      moreRow.hidden = true;
      if (!soonEl) {
        soonEl = makeSoon();
        box.appendChild(soonEl);
      }
      return;
    }
    moreRow.hidden = false;
    moreBtn.hidden = shown >= list.length;
    lessBtn.hidden = shown <= BATCH;
    if (shown >= list.length) {
      if (!soonEl) {
        soonEl = makeSoon();
        box.appendChild(soonEl);
      }
    } else if (soonEl) {
      soonEl.remove();
      soonEl = null;
    }
  };

  const appendUpTo = (targetCount, animate) => {
    const next = Math.min(list.length, targetCount);
    if (next <= shown) return;
    if (soonEl) { soonEl.remove(); soonEl = null; }
    const frag = document.createDocumentFragment();
    for (let i = shown; i < next; i++) {
      frag.appendChild(makeCard(list[i], i, animate));
    }
    box.appendChild(frag);
    shown = next;
    syncControls();
  };

  const collapseToInitial = () => {
    const keep = Math.min(list.length, BATCH);
    if (soonEl) { soonEl.remove(); soonEl = null; }
    [...box.querySelectorAll("article.case")].slice(keep).forEach((el) => el.remove());
    shown = keep;
    syncControls();
    const topSec = document.getElementById("websites");
    if (topSec) {
      const rect = topSec.getBoundingClientRect();
      if (rect.top < 0) topSec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  box.innerHTML = "";
  appendUpTo(BATCH, false);
  if (hasMore) box.insertAdjacentElement("afterend", moreRow);

  moreBtn.addEventListener("click", () => appendUpTo(shown + BATCH, true));
  lessBtn.addEventListener("click", collapseToInitial);

  jump.innerHTML = list.length > 1 ? "<b>Jump to</b>" + list.map((s, i) => `<a class="chip ${fills[i % 4]}" href="#${slug(s, i)}">${esc(s.name)}</a>`).join("") : "";

  const ensureVisible = (id) => {
    const idx = list.findIndex((s, i) => slug(s, i) === id);
    if (idx === -1) return null;
    if (idx >= shown) {
      const target = Math.min(list.length, Math.ceil((idx + 1) / BATCH) * BATCH);
      appendUpTo(target, true);
    }
    return document.getElementById(id);
  };

  if (location.hash) {
    const target = ensureVisible(location.hash.slice(1));
    if (target && box.contains(target)) setTimeout(() => target.scrollIntoView(), 50);
  }

  jump.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || !a.hash) return;
    const t = ensureVisible(a.hash.slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", a.hash);
    t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
  });
})();
