document.documentElement.classList.add("js");

const pageName = document.body.dataset.page;
const menuBtn = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");

if (pageName) {
  document.querySelectorAll(`[data-nav="${pageName}"]`).forEach((link) => {
    link.setAttribute("aria-current", "page");
  });
}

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
    if (e.target.closest("a")) setMenu(false);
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

function buildGmailLink(mailto) {
  const [rawPath, rawQuery = ""] = mailto.slice(7).split("?");
  const to = decodeURIComponent(rawPath || "contact@ayyan.dev");
  const q = new URLSearchParams(rawQuery.replace(/\+/g, "%2B"));
  const params = new URLSearchParams({ view: "cm", fs: "1", to });
  const su = q.get("subject");
  const body = q.get("body");
  if (su) params.set("su", su);
  if (body) params.set("body", body);
  return "https://mail.google.com/mail/?" + params.toString();
}

window.ayMail = (url) => {
  if (!url) return;
  if (/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)) {
    location.href = url;
    return;
  }
  const link = buildGmailLink(url);
  let tab = null;
  try { tab = window.open(link, "_blank"); } catch (err) {}
  if (tab) { try { tab.opener = null; } catch (err) {} }
  else location.href = link;
};

document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
  if (!a || e.defaultPrevented) return;
  e.preventDefault();
  window.ayMail(a.getAttribute("href"));
});
