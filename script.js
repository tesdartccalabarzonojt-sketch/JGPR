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

function initMediaReliability() {
  const fallback = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#efe8dc"/><circle cx="400" cy="265" r="70" fill="#b83a2e"/><text x="400" y="278" fill="#fff" font-family="Arial" font-size="34" font-weight="bold" text-anchor="middle">JGPR</text><text x="400" y="385" fill="#6b6257" font-family="Arial" font-size="20" text-anchor="middle">Photo temporarily unavailable</text></svg>'
  );

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "1";
      img.src = fallback;
    });
  });

  document.querySelectorAll("video").forEach((video) => {
    video.setAttribute("preload", "metadata");
    video.addEventListener("error", () => {
      const frame = video.closest(".video-frame");
      if (frame && !frame.querySelector(".video-error")) {
        const msg = document.createElement("span");
        msg.className = "video-error";
        msg.textContent = "Clip temporarily unavailable — message us for a copy";
        frame.appendChild(msg);
      }
    });
  });
}

function initVideoPlayButtons() {
  document.querySelectorAll(".video-frame video").forEach((video) => {
    const frame = video.closest(".video-frame");
    if (!frame || frame.querySelector(".video-play")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "video-play";
    btn.setAttribute("aria-label", "Play JGPR delivery clip");
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
    frame.appendChild(btn);

    const sync = () => btn.classList.toggle("is-hidden", !video.paused);
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("ended", sync);
    sync();

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const result = video.play();
      if (result && typeof result.catch === "function") result.catch(() => {});
    });
  });
}

function initLightbox() {
  const selector = ".photo-row > div img, .hero-photo-frame > img, .page-hero-frame img, .service-image-wrap img";
  const targets = Array.from(document.querySelectorAll(selector));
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

  const close = () => {
    box.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lastFocus) lastFocus.focus();
  };

  targets.forEach((img) => {
    img.classList.add("zoomable");
    img.addEventListener("click", () => {
      lastFocus = document.activeElement;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "JGPR Aggregates Trading";
      lbCap.textContent = img.alt || "JGPR Aggregates Trading";
      box.hidden = false;
      document.body.classList.add("lightbox-open");
      box.querySelector(".lightbox-close").focus();
    });
  });

  box.addEventListener("click", (e) => { if (e.target === box || e.target.classList.contains("lightbox-close")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
}

initMediaReliability();
initVideoPlayButtons();
initLightbox();
