/* footer.js: the footer for every page. Change the details below only here. */
(() => {
  /* The year updates by itself. */
  const SITE = {
    name: "Ayyan",
    mark: "A",
    role: "DEVELOPER & DESIGNER",
    about: "Full-stack developer and UI/UX designer from Pakistan. I design and build websites, web apps and software for clients anywhere.",
    email: "contact@ayyan.dev",
    location: "Pakistan · working remotely",
    domain: "ayyan.dev",
    credit: "Designed and built in Pakistan",
    explore: [
      ["Services", "services.html"],
      ["Projects", "projects.html"],
      ["About", "about.html"],
      ["Contact", "contact.html"],
      ["Privacy Policy", "privacy.html"],
      ["Terms of Service", "terms.html"]
    ]
  };

  const box = document.querySelector(".site-footer");
  if (!box) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const links = (list) => list.map(([text, url]) => `<a href="${esc(url)}">${esc(text)}</a>`).join("");

  box.innerHTML = `<div class="wrap">
  <div class="footer-main">
    <div>
      <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">${esc(SITE.mark)}<i>.</i></span><span class="brand-name">${esc(SITE.name)} <span>${esc(SITE.role)}</span></span></a>
      <p>${esc(SITE.about)}</p>
    </div>
    <div class="footer-col"><h4>Explore</h4>${links(SITE.explore)}</div>
    <div class="footer-col"><h4>Say hello</h4><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><a href="contact.html#note">Start a project</a><a href="contact.html">${esc(SITE.location)}</a></div>
  </div>
  <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(SITE.name)} · ${esc(SITE.domain)}</span><span>${esc(SITE.credit)}</span><button class="top-link" type="button" data-top data-back="Take me up ↑"><span>Back to top ↑</span></button></div>
</div>`;
})();

/* Footer reveal: the page stays still and the blurry footer slides up over it. */
(() => {
  const main = document.getElementById("main"), foot = document.querySelector(".site-footer");
  /* Phones and tablets use a normal footer. Moving the page on scroll makes it shake there. */
  if (!main || !foot || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const small = matchMedia("(max-width: 860px), (pointer: coarse)");
  let wait = false;
  const move = () => {
    wait = false;
    if (small.matches) { main.style.transform = ""; return; }
    const seen = Math.max(0, Math.min(foot.offsetHeight, innerHeight - foot.getBoundingClientRect().top));
    main.style.transform = seen ? `translate3d(0, ${seen}px, 0)` : "";
  };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  ask();
})();
