// ------------------------------------------------------------
// Barbie Nail & Massage - page behaviour
// 1. header turns solid after you scroll past the top
// 2. floating Book button appears after the hero
// 3. tabs for the nail price menu
// 4. scroll-reveal animations
// All scroll effects use IntersectionObserver, not scroll events.
// ------------------------------------------------------------

// 1. solid header: watch a 1px sentinel at the very top of the page
const header = document.getElementById("site-header");
const sentinel = document.getElementById("top-sentinel");

new IntersectionObserver(([entry]) => {
  header.classList.toggle("is-solid", !entry.isIntersecting);
}).observe(sentinel);

// 2. floating button: visible only when the hero is out of view
const fab = document.getElementById("fab");
const hero = document.querySelector(".hero");

new IntersectionObserver(([entry]) => {
  fab.classList.toggle("is-visible", !entry.isIntersecting);
}, { threshold: 0.2 }).observe(hero);

// 3. tabs
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-panel");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    panels.forEach((p) => {
      p.classList.remove("is-active");
      p.hidden = true;
    });

    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    const panel = document.getElementById("panel-" + tab.dataset.tab);
    panel.classList.add("is-active");
    panel.hidden = false;
  });
});

// 4. reveal-on-scroll
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// 5a. every service row gets a small booking arrow so it reads as a link
document.querySelectorAll(".menu-group li a, .price-card li a").forEach((link) => {
  const icon = document.createElement("i");
  icon.className = "ph ph-arrow-up-right svc-icon";
  icon.setAttribute("aria-hidden", "true");
  link.appendChild(icon);
});

// 5b. journey dots: highlight the section currently in the middle of the screen
const journeyDots = document.querySelectorAll(".journey-dot");

const journeySpy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    journeyDots.forEach((dot) => {
      dot.classList.toggle("is-active", dot.dataset.section === entry.target.id);
    });
  });
}, { rootMargin: "-45% 0px -45% 0px" }); // a thin band across the viewport middle

["hero", "services", "massage", "waxing", "gallery", "visit"].forEach((id) => {
  const section = document.getElementById(id);
  if (section) journeySpy.observe(section);
});

// 5. mobile menu
const navToggle = document.getElementById("nav-toggle");
const mobileNav = document.getElementById("mobile-nav");

navToggle.addEventListener("click", () => {
  const open = mobileNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

// close the mobile menu after tapping a link
mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// ------------------------------------------------------------
// 7. Google Analytics conversion events
// Safe no-op when gtag is blocked (ad blockers) or absent.
// ------------------------------------------------------------
function track(name, params) {
  if (typeof gtag === "function") gtag("event", name, params || {});
}

// clicks on any Setmore booking link, with the service name attached
document.querySelectorAll('a[href*="setmore.com"]').forEach((link) => {
  link.addEventListener("click", () => {
    const label =
      link.querySelector("span")?.textContent.trim() ||
      link.textContent.trim().slice(0, 60);
    track("book_click", { service: label });
  });
});

// clicks on phone numbers
document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
  link.addEventListener("click", () => track("call_click"));
});

// clicks on Get Directions
document.querySelectorAll('a[href*="maps.google.com"]').forEach((link) => {
  link.addEventListener("click", () => track("directions_click"));
});

// ------------------------------------------------------------
// 6. contact form via EmailJS
//
// To connect it:
//   1. Create a free account at https://www.emailjs.com
//   2. Add an email service (Gmail: hello@example.com)
//   3. Create a template with variables: {{name}}, {{phone}},
//      {{service}}, {{message}}
//   4. Paste your three IDs below.
// ------------------------------------------------------------
// These IDs are public by design: EmailJS protects the quota through
// the domain allowlist in Account > Security, not through secrecy.
const EMAILJS_PUBLIC_KEY = "";
const EMAILJS_SERVICE_ID = "";
const EMAILJS_TEMPLATE_ID = "";

const form = document.getElementById("contact-form");
const submitBtn = document.getElementById("form-submit");
const statusEl = document.getElementById("form-status");

const emailjsReady =
  typeof emailjs !== "undefined" &&
  EMAILJS_PUBLIC_KEY && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID;

if (emailjsReady) {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = "form-status" + (kind ? " " + kind : "");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // simple validation: name and phone are required
  let valid = true;
  ["cf-name", "cf-phone"].forEach((id) => {
    const input = document.getElementById(id);
    const field = input.closest(".form-field");
    const error = field.querySelector(".field-error");
    const empty = input.value.trim() === "";
    field.classList.toggle("has-error", empty);
    error.hidden = !empty;
    if (empty) valid = false;
  });
  if (!valid) return;

  if (!emailjsReady) {
    setStatus("The form is not connected yet. Please call (000) 000-0000.", "err");
    return;
  }

  submitBtn.disabled = true;
  setStatus("Sending your request...");

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      name: document.getElementById("cf-name").value.trim(),
      phone: document.getElementById("cf-phone").value.trim(),
      service: document.getElementById("cf-service").value,
      message: document.getElementById("cf-message").value.trim(),
    });
    setStatus("Thank you! We will call you back to confirm a time.", "ok");
    track("form_submit", { service: document.getElementById("cf-service").value });
    form.reset();
  } catch (error) {
    setStatus("Something went wrong. Please call (000) 000-0000.", "err");
  } finally {
    submitBtn.disabled = false;
  }
});
