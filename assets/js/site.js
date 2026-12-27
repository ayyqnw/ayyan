document.documentElement.classList.add("js");

const pageName = document.body.dataset.page;
const menuBtn = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");

function normPath(p) {
  let out = String(p || "/").replace(/\\/g, "/");
  out = out.replace(/\/index\.html$/i, "/");
  out = out.replace(/\.html$/i, "");
  if (out.length > 1) out = out.replace(/\/+$/, "");
  return out || "/";
}

const herePath = normPath(location.pathname);

function isSamePageLink(a) {
  if (!a) return false;
  const href = a.getAttribute("href");
  if (!href || /^(mailto:|tel:|javascript:)/i.test(href)) return false;
  if (href.startsWith("#")) return false;
  let url;
  try { url = new URL(a.href, location.href); } catch (err) { return false; }
  if (url.origin !== location.origin) return false;
  if (normPath(url.pathname) !== herePath) return false;
  if (url.hash && url.hash !== "#") return false;
  return true;
}

if (pageName) {
  document.querySelectorAll(`[data-nav="${pageName}"]`).forEach((link) => {
    link.setAttribute("aria-current", "page");
  });
}

document.querySelectorAll(".site-header .site-nav a, .site-header .brand").forEach((link) => {
  if (isSamePageLink(link)) link.setAttribute("aria-current", "page");
});

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

if (menuBtn && nav) {
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };
  const isOpen = () => nav.classList.contains("is-open");

  menuBtn.addEventListener("click", () => setMenu(!isOpen()));
  nav.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    if (isSamePageLink(a)) e.preventDefault();
    setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (isOpen() && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  addEventListener("resize", () => {
    if (innerWidth > 860) setMenu(false);
  });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest(".site-header .site-nav a, .site-header .brand");
  if (!a || e.defaultPrevented) return;
  if (isSamePageLink(a)) e.preventDefault();
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in"));
}

const filterButtons = document.querySelectorAll("[data-filter]");
const filterProjects = document.querySelectorAll("[data-group]");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const group = button.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    filterProjects.forEach((item) => {
      item.hidden = group !== "all" && item.dataset.group !== group;
    });
  });
});

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
  return new Promise((resolve, reject) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    try {
      const ok = document.execCommand("copy");
      ta.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    } catch (err) {
      ta.remove();
      reject(err);
    }
  });
}

window.ayCopy = copyText;

document.querySelectorAll("[data-copy]").forEach((button) => {
  let resetTimer = 0;
  const original = button.textContent;
  button.addEventListener("click", async () => {
    const value = button.dataset.copy || "";
    try {
      await copyText(value);
      button.textContent = "Copied ✓";
      button.classList.remove("is-copied");
      void button.offsetWidth;
      button.classList.add("is-copied");
    } catch (err) {
      button.textContent = value;
    }
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      button.textContent = original;
      button.classList.remove("is-copied");
    }, 2200);
  });
});

function smoothScrollTo(target) {
  const header = document.querySelector(".site-header");
  const offset = header ? header.offsetHeight + 12 : 20;
  const startY = window.scrollY;
  const endY = Math.max(0, target.getBoundingClientRect().top + startY - offset);
  const distance = endY - startY;
  if (Math.abs(distance) < 4) return;

  const duration = Math.min(720, Math.max(380, Math.abs(distance) * 0.45));
  const t0 = performance.now();
  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  function frame(now) {
    const p = Math.min(1, (now - t0) / duration);
    window.scrollTo(0, startY + distance * ease(p));
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || a.hasAttribute("data-no-smooth")) return;
  const hash = a.getAttribute("href");
  if (!hash || hash === "#") return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  e.preventDefault();
  smoothScrollTo(target);
  try { history.replaceState(null, "", hash); } catch (err) {}
});

function parseMailto(mailto) {
  const [rawPath = "", rawQuery = ""] = String(mailto || "").slice(7).split("?");
  const to = decodeURIComponent(rawPath || "contact@ayyan.dev");
  const q = new URLSearchParams(rawQuery.replace(/\+/g, "%2B"));
  return {
    to,
    subject: q.get("subject") || "",
    body: q.get("body") || "",
    raw: mailto,
  };
}

function buildMailLinks(info) {
  const gmailParams = new URLSearchParams({ view: "cm", fs: "1", to: info.to });
  const outlookParams = new URLSearchParams({ to: info.to });
  const yahooParams = new URLSearchParams({ to: info.to });
  if (info.subject) {
    gmailParams.set("su", info.subject);
    outlookParams.set("subject", info.subject);
    yahooParams.set("subject", info.subject);
  }
  if (info.body) {
    gmailParams.set("body", info.body);
    outlookParams.set("body", info.body);
    yahooParams.set("body", info.body);
  }
  return {
    gmail: "https://mail.google.com/mail/?" + gmailParams.toString(),
    outlook: "https://outlook.live.com/mail/0/deeplink/compose?" + outlookParams.toString(),
    yahoo: "https://compose.mail.yahoo.com/?" + yahooParams.toString(),
    mailto: info.raw,
  };
}

let mailPop = null;
let mailInfo = null;
let mailPrevFocus = null;

function closeMailPop() {
  if (!mailPop || !mailPop.classList.contains("on")) return;
  mailPop.classList.remove("on");
  if (mailPrevFocus && typeof mailPrevFocus.focus === "function") {
    mailPrevFocus.focus({ preventScroll: true });
    mailPrevFocus = null;
  }
}

function openMailTab(url, fallback) {
  let tab = null;
  try { tab = window.open(url, "_blank", "noopener,noreferrer"); } catch (err) {}
  if (tab) { try { tab.opener = null; } catch (err) {} }
  else if (fallback) location.href = fallback;
}

function ensureMailPop() {
  if (mailPop) return mailPop;
  mailPop = document.createElement("div");
  mailPop.className = "wz-pop-bg mail-pop-bg";
  mailPop.setAttribute("role", "dialog");
  mailPop.setAttribute("aria-modal", "true");
  mailPop.setAttribute("aria-labelledby", "mail-pop-title");
  mailPop.innerHTML =
    '<div class="wz-pop mail-pop">' +
      '<button type="button" class="wz-pop-x" aria-label="Close">×</button>' +
      '<h4 id="mail-pop-title">Send an email</h4>' +
      '<p class="mail-pop-to"></p>' +
      '<div class="mail-pop-list">' +
        '<button type="button" data-mail="gmail">Gmail</button>' +
        '<button type="button" data-mail="outlook">Outlook</button>' +
        '<button type="button" data-mail="yahoo">Yahoo Mail</button>' +
        '<button type="button" data-mail="default">Default Mail App</button>' +
        '<button type="button" data-mail="copy">Copy email address</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(mailPop);

  mailPop.addEventListener("click", async (e) => {
    if (e.target === mailPop || e.target.closest(".wz-pop-x")) {
      closeMailPop();
      return;
    }
    const btn = e.target.closest("[data-mail]");
    if (!btn || !mailInfo) return;
    const action = btn.dataset.mail;
    const links = buildMailLinks(mailInfo);
    if (action === "gmail") {
      openMailTab(links.gmail, links.mailto);
      closeMailPop();
    } else if (action === "outlook") {
      openMailTab(links.outlook, links.mailto);
      closeMailPop();
    } else if (action === "yahoo") {
      openMailTab(links.yahoo, links.mailto);
      closeMailPop();
    } else if (action === "default") {
      closeMailPop();
      location.href = links.mailto;
    } else if (action === "copy") {
      const orig = btn.textContent;
      try {
        await window.ayCopy(mailInfo.to);
        btn.textContent = "Copied ✓";
        btn.classList.remove("is-copied");
        void btn.offsetWidth;
        btn.classList.add("is-copied");
      } catch (err) {
        btn.textContent = mailInfo.to;
      }
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove("is-copied");
      }, 2200);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMailPop();
  });
  return mailPop;
}

window.ayMail = (url) => {
  if (!url) return;
  if (/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)) {
    location.href = url;
    return;
  }
  mailInfo = parseMailto(url);
  const pop = ensureMailPop();
  const toEl = pop.querySelector(".mail-pop-to");
  if (toEl) toEl.textContent = "Choose how you'd like to email " + mailInfo.to + ":";
  mailPrevFocus = document.activeElement;
  pop.classList.add("on");
  const closeBtn = pop.querySelector(".wz-pop-x");
  if (closeBtn) closeBtn.focus({ preventScroll: true });
};

document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
  if (!a || e.defaultPrevented) return;
  e.preventDefault();
  window.ayMail(a.getAttribute("href"));
});
