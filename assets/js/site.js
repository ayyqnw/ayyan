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
    } catch (err) {
      button.textContent = button.dataset.copy;
    }
    setTimeout(() => { button.textContent = original; }, 2200);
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
  window.location.href = `mailto:contact@ayyan.dev?subject=${subject}&body=${body}`;
});
