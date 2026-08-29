document.addEventListener("DOMContentLoaded", () => {
  const yearNode = document.querySelector("[data-year]");
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  const page = document.body.getAttribute("data-page");
  if (page) {
    const active = document.querySelector(`[data-nav="${page}"]`);
    if (active) active.classList.add("active");
  }

  const toggle = document.querySelector(".nav-toggle");
  const navList = document.querySelector(".nav-list");

  const closeNav = () => {
    if (!toggle || !navList) return;
    navList.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  };

  if (toggle && navList) {
    toggle.addEventListener("click", () => {
      const open = navList.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    });
    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeNav();
    });
  }

  const form = document.querySelector("#contact-form");
  const success = document.querySelector("#form-success");
  const errorNode = document.querySelector("#form-error");
  const submitBtn = document.querySelector("#contact-submit");
  if (form && success) {
    const submitLabel = submitBtn?.textContent || "Send message";
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (errorNode) errorNode.style.display = "none";
      success.style.display = "none";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("send failed");
        form.reset();
        success.style.display = "block";
      } catch (err) {
        if (errorNode) errorNode.style.display = "block";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        }
      }
    });
  }

  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  const heroVideo = document.querySelector(".hero-video");
  if (heroVideo) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tryPlay = () => heroVideo.play().catch(() => {});
    const startVideo = () => {
      if (reduceMotion) {
        heroVideo.pause();
        heroVideo.removeAttribute("autoplay");
        return;
      }
      heroVideo.preload = "auto";
      tryPlay();
    };
    const bgPhoto = document.querySelector(".hero-bg-photo");
    if (bgPhoto && !bgPhoto.complete) {
      bgPhoto.addEventListener("load", startVideo, { once: true });
      window.setTimeout(startVideo, 1500);
    } else {
      startVideo();
    }
    document.addEventListener("visibilitychange", () => {
      if (reduceMotion) return;
      if (document.hidden) heroVideo.pause();
      else tryPlay();
    });
  }
});
