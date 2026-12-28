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
    ],
    /* Leave a URL empty ("") to hide that icon completely. */
    socials: [
      { name: "WhatsApp", url: "", icon: '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9.5 9.2c.2-.4.6-.4.9-.2l1.2 1c.2.2.2.5.1.8l-.5.7c.5.9 1.3 1.7 2.2 2.2l.7-.5c.3-.1.6-.1.8.1l1 1.2c.2.3.2.7-.2.9-.7.5-1.7.7-2.7.3-2-.8-3.8-2.6-4.6-4.6-.4-1-.2-2 .3-2.7Z"/>' }, // https://wa.me/923001234567
      { name: "GitHub", url: "", icon: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>' }, // https://github.com/username
      { name: "LinkedIn", url: "", icon: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>' }, // https://linkedin.com/in/username
      { name: "Instagram", url: "", icon: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>' }, // https://instagram.com/username
      { name: "TikTok", url: "", icon: '<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>' }, // https://tiktok.com/@username
      { name: "X", url: "", icon: '<path d="M4 4l16 16M20 4L4 20"/>' }, // https://x.com/username
      { name: "YouTube", url: "", icon: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3V9Z"/>' }, // https://youtube.com/@username
      { name: "Facebook", url: "", icon: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>' } // https://facebook.com/username
    ]
  };

  const box = document.querySelector(".site-footer");
  if (!box) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const links = (list) => list.map(([text, url]) => `<a href="${esc(url)}">${esc(text)}</a>`).join("");
  const activeSocials = (SITE.socials || []).filter((s) => s && String(s.url || "").trim());
  const socialsHtml = activeSocials.length
    ? `<div class="social-links">${activeSocials.map((s) => `<a href="${esc(s.url.trim())}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.name)}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.icon}</svg></a>`).join("")}</div>`
    : "";

  box.innerHTML = `<div class="wrap">
  <div class="footer-main">
    <div>
      <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">${esc(SITE.mark)}<i>.</i></span><span class="brand-name">${esc(SITE.name)} <span>${esc(SITE.role)}</span></span></a>
      <p>${esc(SITE.about)}</p>
      ${socialsHtml}
    </div>
    <div class="footer-col"><h4>Explore</h4>${links(SITE.explore)}</div>
    <div class="footer-col"><h4>Say hello</h4><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><a href="contact.html#note">Start a project</a><a href="contact.html">${esc(SITE.location)}</a></div>
  </div>
  <div class="footer-bottom"><span>© ${Math.max(2027, new Date().getFullYear())} ${esc(SITE.name)} · ${esc(SITE.domain)}</span><span>${esc(SITE.credit)}</span><button class="top-link" type="button" data-top data-back="Take me up ↑"><span>Back to top ↑</span></button></div>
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
