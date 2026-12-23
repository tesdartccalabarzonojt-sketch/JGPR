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

/* ---------- Scroll progress & header shadow ---------- */
function initScrollFx() {
  const bar = document.querySelector(".scroll-progress");
  const header = document.querySelector(".site-header");
  let raf = null;
  const update = () => {
    raf = null;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.setProperty("--progress", ratio.toFixed(4));
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", () => {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });
  update();
}

/* ---------- Ambient color orbs that drift with the pointer ---------- */
function initAmbientOrbs() {
  if (!finePointer || prefersReducedMotion) return;
  document.querySelectorAll(".hero, .page-hero, .home-cta").forEach((zone) => {
    const orbs = document.createElement("div");
    orbs.className = "ambient-orbs";
    orbs.setAttribute("aria-hidden", "true");
    orbs.innerHTML = "<span></span><span></span><span></span>";
    zone.appendChild(orbs);
    if (zone.matches(".home-cta")) return;
    let raf = null;
    zone.addEventListener("pointermove", (event) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = zone.getBoundingClientRect();
        orbs.style.setProperty("--ox", ((event.clientX - rect.left) / rect.width - .5).toFixed(3));
        orbs.style.setProperty("--oy", ((event.clientY - rect.top) / rect.height - .5).toFixed(3));
      });
    });
    zone.addEventListener("pointerleave", () => {
      if (raf) cancelAnimationFrame(raf);
      orbs.style.setProperty("--ox", "0");
      orbs.style.setProperty("--oy", "0");
    });
  });
}

/* ---------- Cursor spotlight & gentle tilt on info cards ---------- */
function initCardInteractions() {
  const cards = document.querySelectorAll(".promo-card, .material-card, .step-card, .person-card, .why-row, .quick-chip");
  cards.forEach((card) => card.classList.add("spotlight"));

  if (!finePointer || prefersReducedMotion) return;
  cards.forEach((card) => {
    let raf = null;
    card.addEventListener("pointermove", (event) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        if (card.matches(".material-card, .step-card")) {
          card.style.setProperty("--tilt-x", `${((.5 - y) * 6).toFixed(2)}deg`);
          card.style.setProperty("--tilt-y", `${((x - .5) * 6).toFixed(2)}deg`);
          card.classList.add("is-tilting");
        }
      });
    });
    card.addEventListener("pointerleave", () => {
      if (raf) cancelAnimationFrame(raf);
      card.classList.remove("is-tilting");
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  });

  /* Magnetic buttons */
  document.querySelectorAll(".button-red, .nav-cta").forEach((btn) => {
    btn.addEventListener("pointermove", (event) => {
      const rect = btn.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      btn.style.transform = `translate(${(x * 5).toFixed(1)}px, ${(-2 + y * 4).toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

/* ---------- Preselect material from quick-pick chips + live WhatsApp preview ---------- */
function initQuoteEnhancements() {
  if (!quoteForm) return;
  const select = quoteForm.querySelector("#quote-material");
  const preview = document.querySelector("#wa-preview-text");
  const params = new URLSearchParams(window.location.search);
  const wanted = params.get("material");
  if (wanted && select) {
    const match = Array.from(select.options).find((o) => o.value.toLowerCase() === wanted.toLowerCase());
    if (match) select.value = match.value;
  }

  if (!preview) return;
  const render = () => {
    const data = new FormData(quoteForm);
    const name = String(data.get("name") || "").trim();
    const lines = [
      "Hello JGPR, I’d like to request a delivery quote.",
      name ? `Name: ${name}` : "",
      `Material: ${String(data.get("material") || "").trim() || "…"}`,
      `Quantity: ${String(data.get("quantity") || "").trim() || "…"}`,
      `Delivery location: ${String(data.get("location") || "").trim() || "…"}`,
    ].filter(Boolean);
    preview.textContent = lines.join("\n");
  };
  quoteForm.addEventListener("input", render);
  quoteForm.addEventListener("change", render);
  render();
}

initReveal();
initBadgeMotion();
initVideos();
initLightbox();
initCopyNumbers();
initScrollFx();
initAmbientOrbs();
initCardInteractions();
initQuoteEnhancements();
