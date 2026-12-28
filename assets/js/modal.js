/* Click a card or sticker: a panel opens from it with a smooth animation, with simple explanations
   and links to the original sources. */
(() => {
  const L = (n, u) => ({ n, u });
  const MDN = L("MDN: Learn web development", "https://developer.mozilla.org/en-US/docs/Learn_web_development");
  const D = {
    web: { t: "Websites & web apps", e: "Build", c: "blue",
      i: "A website shows information. A web app does a job: logins, dashboards, forms and saved data. Both open in any browser, with nothing to install.",
      p: ["HTML builds the structure of a page, CSS makes it look good, and JavaScript makes it react to clicks and taps.",
          "When a site needs to remember things (customers, orders, messages), PHP and a MySQL database work behind the scenes.",
          "Every page is made to fit phones, tablets and computers."],
      tools: [L("HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML"), L("CSS", "https://developer.mozilla.org/en-US/docs/Web/CSS"), L("JavaScript", "https://developer.mozilla.org/en-US/docs/Web/JavaScript")],
      learn: [MDN, L("web.dev: Learn", "https://web.dev/learn")] },
    ux: { t: "UI/UX design", e: "Design", c: "coral",
      i: "UI and UX are two different things that work together to make a product feel easy.",
      p: ["UI (user interface) is what you see and touch: colours, text, buttons, icons and the layout of each page.",
          "UX (user experience) is how it feels to use the product. Can people find things fast, understand what to do and finish their task without getting stuck?",
          "Example: a beautiful button that nobody can find is good UI but bad UX.",
          "How it is done: talk to the users, sketch wireframes, build a clickable prototype, test it with real people, then fix and repeat."],
      tools: [L("Figma", "https://www.figma.com")],
      learn: [L("NN/g: What is user experience?", "https://www.nngroup.com/articles/what-is-user-experience/"), L("NN/g: Definition of UX", "https://www.nngroup.com/articles/definition-user-experience/"),
              L("Interaction Design Foundation: UX design", "https://www.interaction-design.org/literature/topics/ux-design"), L("Material Design", "https://m3.material.io"), L("Apple: Human Interface Guidelines", "https://developer.apple.com/design/human-interface-guidelines/")] },
    soft: { t: "Software & apps", e: "Create", c: "sage",
      i: "Custom software is made around the way your business really works, so you do not have to bend your work to fit a ready-made tool.",
      p: ["Typical jobs: customer books, orders, invoices, payments and reports in one tidy place.",
          "It can run on a computer and online, so your data is the same everywhere.",
          "PHP and MySQL keep the data safe and fast."],
      tools: [L("PHP", "https://www.php.net/manual/en/"), L("MySQL", "https://dev.mysql.com/doc/")],
      learn: [L("PHP manual", "https://www.php.net/manual/en/"), L("MySQL documentation", "https://dev.mysql.com/doc/")] },
    app: { t: "App development", e: "Build", c: "blue",
      i: "A mobile-friendly app that feels natural on a phone: big buttons, fast screens and easy forms.",
      p: ["A progressive web app (PWA) can be added to a phone's home screen straight from the browser and opens like a normal app.",
          "One codebase works on many devices, which keeps cost and upkeep low."],
      tools: [L("PWA guide", "https://web.dev/learn/pwa")],
      learn: [L("MDN: Progressive web apps", "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps"), L("web.dev: Learn PWA", "https://web.dev/learn/pwa")] },
    fix: { t: "Fixes, redesigns & upgrades", e: "Improve", c: "coral",
      i: "Already have a website that is slow, old or broken on phones? It can often be fixed without starting again.",
      p: ["Faster loading pages, tidy layouts on small screens and a fresher look.",
          "Safer forms and simple checks to keep out common problems."],
      tools: [],
      learn: [L("web.dev: Performance", "https://web.dev/learn/performance"), L("web.dev: Responsive design", "https://web.dev/learn/design")] },
    hand: { t: "Built by hand", e: "How it is made", c: "coral",
      i: "Every page is designed and written by hand, not copied from a ready-made template.",
      p: ["That keeps pages light and fast, and the look is made just for you."],
      tools: [], learn: [L("MDN: HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML"), L("MDN: CSS", "https://developer.mozilla.org/en-US/docs/Web/CSS")] },
    stack: { t: "Full stack", e: "What it means", c: "yellow",
      i: "Full stack means one person can do the front end (what visitors see) and the back end (the server and database).",
      p: ["Fewer hand-offs, fewer mix-ups, and a result that feels consistent."],
      tools: [], learn: [MDN, L("PHP manual", "https://www.php.net/manual/en/")] }
  };
  const ALIAS = { "websites": "web", "websites & web apps": "web", "web apps & dashboards": "web", "ui/ux design": "ux", "software & apps": "soft", "software development": "soft", "app development": "app", "fixes, redesigns & upgrades": "fix", "built by hand": "hand", "full stack ✦": "stack" };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const key = (el) => ALIAS[(el.querySelector("h3,h2")?.textContent || el.textContent).trim().toLowerCase()];

  const root = document.createElement("div");
  root.className = "mdl"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "mdl-title");
  root.innerHTML = '<div class="mdl-bg" data-close></div><div class="mdl-panel"><button class="mdl-x" data-close type="button" aria-label="Close">✕</button><div class="mdl-head"></div><div class="mdl-body"></div></div>';
  document.body.appendChild(root);
  const panel = root.querySelector(".mdl-panel"), head = root.querySelector(".mdl-head"), body = root.querySelector(".mdl-body");
  let from = null, timer = 0;

  const link = (x) => `<a class="mdl-link" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">${esc(x.n)} <span aria-hidden="true">↗</span></a>`;

  function content(el) {
    const k = key(el), d = D[k];
    if (d) return { c: d.c, h: `<span class="eyebrow">${esc(d.e)}</span><h2 id="mdl-title">${esc(d.t)}</h2>`,
      b: [`<p class="lead">${esc(d.i)}</p>`, `<ul class="pledge">${d.p.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`,
          d.tools.length ? `<div><b class="mdl-sub">Tools people use</b><div class="mdl-links">${d.tools.map(link).join("")}</div></div>` : "",
          `<div><b class="mdl-sub">Read it from the original source</b><div class="mdl-links">${d.learn.map(link).join("")}</div></div>`,
          `<div class="btn-row"><a class="btn btn-coral" href="contact.html#note">Start a project</a></div>`] };
    if (el.classList.contains("note-cta")) {
      const title = el.querySelector("h3,h2")?.textContent.trim() || "Your project could be right here.";
      const tags = [...el.querySelectorAll(".tags span")].map((s) => `<span class="chip fill-yellow">${esc(s.textContent)}</span>`).join("");
      return { c: ["blue", "coral", "sage", "yellow"].find((x) => el.classList.contains(x)) || "blue",
        h: `<span class="eyebrow">${esc(el.querySelector(".eyebrow")?.textContent || "Open slot · Your turn")}</span><h2 id="mdl-title">${esc(title)}</h2>`,
        b: [`<p class="lead">${esc(el.querySelector("p")?.textContent || "")}</p>`,
            tags ? `<div class="chips">${tags}</div>` : "",
            `<div class="btn-row"><a class="btn btn-coral" href="contact.html#note">Start your project →</a></div>`] };
    }
    const title = el.querySelector("h3,h2")?.textContent.trim() || "";
    const tags = [...el.querySelectorAll(".tags span")].map((s) => `<span class="chip fill-yellow">${esc(s.textContent)}</span>`).join("");
    const live = el.dataset.url ? `<a class="btn btn-coral" href="${esc(el.dataset.url)}" target="_blank" rel="noopener noreferrer">Visit live site ↗</a>` : "";
    const reviewHtml = el.dataset.review
      ? `<blockquote class="mdl-review"><span class="mdl-review-label">What the client says</span><p>“${esc(el.dataset.review)}”</p>${el.dataset.client ? `<cite>— ${esc(el.dataset.client)}</cite>` : ""}</blockquote>`
      : "";
    return { c: ["blue", "coral", "sage", "yellow"].find((x) => el.classList.contains(x)) || "yellow",
      h: `<span class="eyebrow">${esc(el.querySelector(".eyebrow")?.textContent || "Project")}</span><h2 id="mdl-title">${esc(title)}</h2>`,
      b: [el.querySelector(".note-photo") ? `<div class="mdl-pic">${el.querySelector(".note-photo").innerHTML}</div>` : "",
          `<p class="lead">${esc(el.querySelector("p")?.textContent || "")}</p>`,
          reviewHtml,
          tags ? `<div class="chips">${tags}</div>` : "",
          `<div class="btn-row">${live}<a class="btn btn-line" href="projects.html">See all projects →</a></div>`] };
  }

  function open(el) {
    const c = content(el);
    clearTimeout(timer); from = el;
    panel.className = "mdl-panel " + c.c;
    head.innerHTML = c.h;
    body.innerHTML = c.b.filter(Boolean).map((x, i) => `<div style="--i:${i}">${x}</div>`).join("");
    root.classList.add("show");
    const r = el.getBoundingClientRect();
    panel.style.setProperty("--ox", r.left + r.width / 2 - panel.offsetLeft + "px");
    panel.style.setProperty("--oy", r.top + r.height / 2 - panel.offsetTop + "px");
    panel.scrollTop = 0;
    void panel.offsetWidth;
    root.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    root.querySelector(".mdl-x").focus({ preventScroll: true });
  }
  function close() {
    if (!root.classList.contains("open")) return;
    root.classList.remove("open");
    document.documentElement.style.overflow = "";
    timer = setTimeout(() => root.classList.remove("show"), 380);
    from && from.focus({ preventScroll: true });
  }

  const bind = (el) => {
    el.setAttribute("data-modal", ""); el.tabIndex = 0; el.setAttribute("role", "button");
    el.setAttribute("aria-haspopup", "dialog");
    if (el.classList.contains("sticker")) el.title = "Click to open";
    el.addEventListener("click", (e) => { if (!e.target.closest("a")) open(el); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(el); } });
  };
  [...document.querySelectorAll("article.note, .sticker")].filter((el) => el.classList.contains("note") || key(el)).forEach(bind);
  window.AyModal = { bind };
  root.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
