const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");

function closeNavigation() {
  if (!menuToggle || !navigation) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNavigation();
  });
}

document.querySelectorAll(".video-card video").forEach((video) => {
  video.addEventListener("play", () => {
    document.querySelectorAll(".video-card video").forEach((otherVideo) => {
      if (otherVideo !== video) otherVideo.pause();
    });
  });
});

const quoteForm = document.querySelector("#quote-form");
if (quoteForm) {
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const name = String(formData.get("name") || "").trim();
    const lines = [
      "Hello JGPR, I’d like to request a delivery quote.",
      name ? `Name: ${name}` : "",
      `Material: ${String(formData.get("material") || "").trim()}`,
      `Quantity: ${String(formData.get("quantity") || "").trim()}`,
      `Delivery location: ${String(formData.get("location") || "").trim()}`,
    ].filter(Boolean);

    window.location.href = `https://wa.me/639051951088?text=${encodeURIComponent(lines.join("\n"))}`;
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function initReveal() {
  const selectors = [
    ".hero-copy > *",
    ".hero-visual",
    ".page-hero-copy > *",
    ".page-hero-media",
    ".trust-item",
    ".section-heading > *",
    ".material-card",
    ".promo-card",
    ".material-note",
    ".service-image-wrap",
    ".service-copy > *",
    ".video-card",
    ".photo-row > *",
    ".about-title > *",
    ".about-copy > *",
    ".contact-copy > *",
    ".quote-card",
    ".home-cta-inner > *",
    ".page-cta-banner-inner > *",
    ".step-card",
    ".people-copy > *",
    ".person-card",
    ".faq-heading > *",
    ".faq-item",
    ".contact-bar-inner > *",
  ];

  const elements = Array.from(document.querySelectorAll(selectors.join(","))).filter((el, index, list) => list.indexOf(el) === index);
  if (!elements.length) return;

  elements.forEach((el, index) => {
    el.classList.add("reveal");
    // stagger within local groups a bit
    const delay = Math.min((index % 6) * 60, 240);
    el.style.setProperty("--reveal-delay", `${delay}ms`);
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

  elements.forEach((el) => observer.observe(el));
}

function initTilt(selector, maxTilt = 7) {
  if (prefersReducedMotion || !finePointer) return;
  document.querySelectorAll(selector).forEach((card) => {
    let raf = null;

    const update = (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - y) * maxTilt * 2;
      card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
      card.style.setProperty("--glow-x", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--glow-y", `${(y * 100).toFixed(1)}%`);
    };

    card.addEventListener("pointermove", (event) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => update(event));
    });

    card.addEventListener("pointerleave", () => {
      if (raf) cancelAnimationFrame(raf);
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--glow-x", "50%");
      card.style.setProperty("--glow-y", "50%");
      card.classList.remove("is-tilting");
    });

    card.addEventListener("pointerenter", () => {
      card.classList.add("is-tilting");
    });
  });
}

function initHeroParallax() {
  if (prefersReducedMotion || !finePointer) return;
  const hero = document.querySelector(".hero");
  const frame = document.querySelector(".hero-photo-frame > img");
  const stamp = document.querySelector(".hero-stamp");
  if (!hero || !frame) return;

  let raf = null;
  const setHero = (x = 0, y = 0, active = false) => {
    const scale = active ? 1.07 : 1;
    frame.style.transform = `scale(${scale}) translate(${x * -10}px, ${y * -8}px)`;
    if (stamp) stamp.style.transform = `rotate(10deg) translate(${active ? x * 10 : 0}px, ${active ? y * 8 : 0}px)`;
  };

  hero.addEventListener("pointerenter", () => {
    frame.style.transition = "transform .25s ease";
    setHero(0, 0, true);
  });

  hero.addEventListener("pointermove", (event) => {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5);
      const y = ((event.clientY - rect.top) / rect.height - 0.5);
      frame.style.transition = "transform .08s linear";
      setHero(x, y, true);
    });
  });

  hero.addEventListener("pointerleave", () => {
    if (raf) cancelAnimationFrame(raf);
    frame.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
    frame.style.transform = "";
    if (stamp) stamp.style.transform = "";
  });
}

initReveal();
initTilt(".material-card", 5);
initTilt(".video-card", 4);
initTilt(".promo-card", 4);
initTilt(".service-image-wrap", 3);
initHeroParallax();

function initCopyNumbers() {
  const toast = document.createElement("div");
  toast.className = "copy-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  let hideTimer = null;

  document.querySelectorAll("[data-copy-number]").forEach((link) => {
    link.addEventListener("click", () => {
      const number = link.getAttribute("data-copy-number");
      if (!number || !navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(number).then(() => {
        toast.textContent = `${number} copied`;
        toast.classList.add("is-show");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
      }).catch(() => {});
    });
  });
}

initCopyNumbers();
