/* JGPR — interactions (media-safe: never hides photos or blocks videos) */
document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Mobile navigation ---------- */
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
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    navigation.classList.toggle("is-open", open);
  });
  navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNavigation));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeNavigation(); });
}

/* ---------- Current year ---------- */
const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

/* ---------- Quote form -> WhatsApp ---------- */
const quoteForm = document.querySelector("#quote-form");
if (quoteForm) {
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(quoteForm);
    const name = String(data.get("name") || "").trim();
    const lines = [
      "Hello JGPR, I’d like to request a delivery quote.",
      name ? `Name: ${name}` : "",
      `Material: ${String(data.get("material") || "").trim()}`,
      `Quantity: ${String(data.get("quantity") || "").trim()}`,
      `Delivery location: ${String(data.get("location") || "").trim()}`,
    ].filter(Boolean);
    window.location.href = `https://wa.me/639051951088?text=${encodeURIComponent(lines.join("\n"))}`;
  });
}

/* ---------- Gentle scroll reveal (starts visible, never hides) ---------- */
function initReveal() {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;
  const selectors = [
    ".hero-copy > *", ".hero-visual", ".page-hero-copy > *", ".page-hero-media",
    ".trust-item", ".section-heading > *", ".material-card", ".promo-card",
    ".material-note", ".service-image-wrap", ".service-copy > *",
    ".video-card", ".photo-tile", ".about-title > *", ".about-copy > *",
    ".contact-copy > *", ".quote-card", ".home-cta-inner > *",
    ".page-cta-banner-inner > *", ".step-card", ".people-copy > *",
    ".person-card", ".faq-heading > *", ".faq-item", ".contact-bar-inner > *",
  ];
  const elements = Array.from(document.querySelectorAll(selectors.join(",")))
    .filter((el, i, list) => list.indexOf(el) === i);

  elements.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--reveal-delay", `${Math.min((i % 6) * 55, 220)}ms`);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });
  elements.forEach((el) => observer.observe(el));
}

/* ---------- Decorative badge motion (never touches media) ---------- */
function initBadgeMotion() {
  if (!finePointer || prefersReducedMotion) return;
  const targets = [
    [".hero", ".hero-stamp"],
    [".why-section", ".why-visual-badge"],
  ];
  targets.forEach(([zoneSel, badgeSel]) => {
    const zone = document.querySelector(zoneSel);
    const badge = document.querySelector(badgeSel);
    if (!zone || !badge) return;
    let raf = null;
    zone.addEventListener("pointermove", (event) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = zone.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        badge.style.transform = `translate(${x * -12}px, ${y * -10}px)`;
      });
    });
    zone.addEventListener("pointerleave", () => {
      if (raf) cancelAnimationFrame(raf);
      badge.style.transform = "";
    });
  });
}

/* ---------- Videos: real poster first, click to load & play ---------- */
function initVideos() {
  const videos = Array.from(document.querySelectorAll(".video-card video"));
  videos.forEach((video) => {
    const frame = video.closest(".video-frame");
    if (!frame) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "video-play";
    button.setAttribute("aria-label", "Play JGPR delivery clip");
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
    frame.appendChild(button);

    const loading = document.createElement("span");
    loading.className = "video-loading";
    loading.textContent = "Loading clip…";
    loading.hidden = true;
    frame.appendChild(loading);

    const setButton = () => button.classList.toggle("is-hidden", !video.paused && !video.ended);
    video.addEventListener("play", () => {
      loading.hidden = true;
      videos.forEach((other) => { if (other !== video) other.pause(); });
      setButton();
    });
    video.addEventListener("waiting", () => { if (!video.paused) loading.hidden = false; });
    video.addEventListener("playing", () => { loading.hidden = true; });
    video.addEventListener("pause", setButton);
    video.addEventListener("ended", setButton);
    video.addEventListener("error", () => {
      loading.hidden = true;
      button.classList.add("is-hidden");
      if (!frame.querySelector(".video-error")) {
        const msg = document.createElement("span");
        msg.className = "video-error";
        msg.textContent = "Clip couldn’t load right now — please message us for a copy.";
        frame.appendChild(msg);
      }
    });

    button.addEventListener("click", (event) => {
      event.stopPropagation();
      loading.hidden = false;
      const result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(() => {
          loading.hidden = true;
          button.classList.remove("is-hidden");
        });
      }
    });
  });
}

/* ---------- Full-size photo viewer ---------- */
function initLightbox() {
  const targets = Array.from(document.querySelectorAll(".hero-stage, .page-hero-media .photo-stage, .service-stage, .tile-stage"));
  if (!targets.length) return;

  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "JGPR photo viewer");
  box.hidden = true;
  box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close photo">×</button><figure><img alt="" /><figcaption></figcaption></figure>';
  document.body.appendChild(box);

  const lbImg = box.querySelector("img");
  const lbCap = box.querySelector("figcaption");
  let lastFocus = null;

  function close() {
    box.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lastFocus) lastFocus.focus();
  }

  targets.forEach((stage) => {
    const img = stage.querySelector("img");
    if (!img) return;
    stage.addEventListener("click", () => {
      lastFocus = document.activeElement;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "JGPR Aggregates Trading";
      const caption = stage.closest("figure")?.querySelector("figcaption")?.textContent?.trim();
      lbCap.textContent = caption || img.alt || "JGPR Aggregates Trading";
      box.hidden = false;
      document.body.classList.add("lightbox-open");
      box.querySelector(".lightbox-close").focus();
    });
  });

  box.addEventListener("click", (event) => {
    if (event.target === box || event.target.classList.contains("lightbox-close")) close();
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !box.hidden) close(); });
}

/* ---------- Copy phone numbers ---------- */
function initCopyNumbers() {
  const numbers = document.querySelectorAll("[data-copy-number]");
  if (!numbers.length || !navigator.clipboard) return;
  const toast = document.createElement("div");
  toast.className = "copy-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  let timer = null;

  numbers.forEach((link) => {
    link.addEventListener("click", () => {
      const number = link.getAttribute("data-copy-number");
      navigator.clipboard.writeText(number).then(() => {
        toast.textContent = `${number} copied`;
        toast.classList.add("is-show");
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove("is-show"), 2200);
      }).catch(() => {});
    });
  });
}

initReveal();
initBadgeMotion();
initVideos();
initLightbox();
initCopyNumbers();
