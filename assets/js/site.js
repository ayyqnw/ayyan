document.documentElement.classList.add("js");

const pageName = document.body.dataset.page;
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

document.querySelectorAll(`[data-nav="${pageName}"]`).forEach((link) => {
  link.setAttribute("aria-current", "page");
});

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  menuToggle.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
  navigation?.classList.toggle("is-open", !open);
});

navigation?.addEventListener("click", (event) => {
  if (event.target.closest("a") && menuToggle) {
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

/* scroll reveal */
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

/* project filter (work page) */
const filterButtons = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll("[data-group]");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const group = button.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    projects.forEach((item) => {
      item.hidden = group !== "all" && item.dataset.group !== group;
    });
  });
});

/* copy email */
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Copied ✓";
      button.classList.remove("is-copied"); void button.offsetWidth; button.classList.add("is-copied");
    } catch (err) {
      button.textContent = button.dataset.copy;
    }
    setTimeout(() => { button.textContent = original; button.classList.remove("is-copied"); }, 2200);
  });
});

/* contact form: opens the visitor's email app with the message ready */
document.querySelector("[data-inquiry-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const subject = encodeURIComponent(`Project enquiry: ${data.get("type")}`);
  const body = encodeURIComponent(
    `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nNeeds: ${data.get("type")}\n\n${data.get("message")}`,
  );
  const status = document.querySelector("[data-form-status]");
  if (status) status.textContent = "Your email app should open with the message ready. If nothing opens, email contact@ayyan.dev directly.";
  window.ayMail(`mailto:contact@ayyan.dev?subject=${subject}&body=${body}`);
});

// Email: phones open the default app, computers open a Gmail draft in a new tab
window.ayMail = (url) => {
  if (/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)) { location.href = url; return; }
  const [path, query = ""] = url.slice(7).split("?");
  const q = new URLSearchParams(query.replace(/\+/g, "%2B"));
  const link = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(decodeURIComponent(path)) +
    "&su=" + encodeURIComponent(q.get("subject") || "") + "&body=" + encodeURIComponent(q.get("body") || "");
  const tab = window.open(link, "_blank");
  if (tab) tab.opener = null; else location.href = link;
};
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
  if (!a || e.defaultPrevented) return;
  e.preventDefault();
  window.ayMail(a.getAttribute("href"));
});
