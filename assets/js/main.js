/* Velvet + Mantra — Lenis + GSAP/ScrollTrigger + Swiper, Stellar motion values */
(function () {
  var EASE = "expo.out"; // reference custom ease family; CSS transitions use cubic-bezier(.28,.11,.32,1)

  /* Loader failsafe: exit after 1.6s even if anything below fails */
  function exitLoader() {
    var p = document.getElementById("preloader");
    if (p) p.classList.add("done");
    document.documentElement.classList.remove("preloader-active");
  }
  setTimeout(exitLoader, 1600);
  window.addEventListener("load", function () { setTimeout(exitLoader, 350); });

  /* Mobile menu */
  var menu = document.getElementById("menu");
  document.getElementById("burger").addEventListener("click", function () { menu.classList.add("open"); });
  document.getElementById("menuClose").addEventListener("click", function () { menu.classList.remove("open"); });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); }); });

  if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add("no-anim"); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: EASE });

  /* Lenis smooth scroll (reference: Lenis + ScrollTrigger sync) */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.2, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  /* Anchor links through Lenis */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        if (lenis) lenis.scrollTo(id, { offset: -60 }); else document.querySelector(id).scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* Header state */
  var header = document.getElementById("header");
  ScrollTrigger.create({
    start: "top -80", end: 99999,
    toggleClass: { targets: header, className: "scrolled" }
  });

  /* Hero intro + parallax fade of content */
  gsap.from(".hero-title", { y: 60, opacity: 0, duration: 1.2, delay: 0.5 });
  gsap.to(".hero-media", {
    scale: 1.12, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  /* Pause hero video off-screen (scroll smoothness) */
  var heroVideo = document.getElementById("heroVideo");
  if (heroVideo) {
    heroVideo.muted = true;
    var tryPlay = function () { heroVideo.play().catch(function () {}); };
    tryPlay();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tryPlay(); });
    window.addEventListener("pointerdown", tryPlay, { once: true });
    ScrollTrigger.create({
      trigger: ".hero", start: "top bottom", end: "bottom top",
      onToggle: function (self) { if (self.isActive) { heroVideo.play().catch(function () {}); } else { heroVideo.pause(); } }
    });
  }

  /* Per-section fades (reference fade-down: opacity + translateY 10px, .42s family via GSAP 0.8) */
  gsap.utils.toArray(".fade-item").forEach(function (el) {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.8,
      scrollTrigger: { trigger: el, start: "top 88%" }
    });
  });

  /* Manifesto: words rise + inline images scale in */
  gsap.from(".manifesto-text", {
    y: 50, opacity: 0, duration: 1,
    scrollTrigger: { trigger: ".manifesto", start: "top 70%" }
  });
  gsap.from(".inline-img", {
    scale: 0.4, opacity: 0, duration: 0.8, stagger: 0.15,
    scrollTrigger: { trigger: ".manifesto", start: "top 60%" }
  });

  /* Facts count-up */
  gsap.utils.toArray(".count").forEach(function (el) {
    var target = parseInt(el.dataset.count, 10);
    var obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
      onUpdate: function () { el.textContent = Math.round(obj.v); }
    });
  });

  /* Looks parallax background */
  gsap.to(".looks-bg-img", {
    yPercent: 14, ease: "none",
    scrollTrigger: { trigger: ".looks", start: "top bottom", end: "bottom top", scrub: true }
  });
  /* CTA parallax */
  gsap.fromTo(".cta-bg", { yPercent: -8 }, {
    yPercent: 8, ease: "none",
    scrollTrigger: { trigger: ".cta", start: "top bottom", end: "bottom top", scrub: true }
  });

  /* Swipers */
  if (window.Swiper) {
    new Swiper(".services-swiper", {
      slidesPerView: 1.15, spaceBetween: 16, grabCursor: true,
      navigation: { nextEl: ".s-next", prevEl: ".s-prev" },
      breakpoints: { 650: { slidesPerView: 2.2, spaceBetween: 20 }, 968: { slidesPerView: 3.2, spaceBetween: 20 } }
    });
    var looksSwiper = new Swiper(".looks-swiper", {
      slidesPerView: 1.05, spaceBetween: 16, grabCursor: true,
      breakpoints: { 650: { slidesPerView: 1.6, spaceBetween: 20 }, 968: { slidesPerView: 2.4, spaceBetween: 20 } },
      on: {
        slideChange: function () {
          document.getElementById("lookCurrent").textContent = "0" + (this.activeIndex + 1);
        }
      }
    });
    var ritualLine = document.getElementById("ritualLine");
    new Swiper(".ritual-swiper", {
      slidesPerView: 1.15, spaceBetween: 16, grabCursor: true,
      breakpoints: { 650: { slidesPerView: 2.2, spaceBetween: 20 }, 968: { slidesPerView: 3.4, spaceBetween: 20 } },
      on: {
        progress: function (s, progress) { if (ritualLine) ritualLine.style.width = (20 + progress * 80) + "%"; },
        slideChange: function () { if (ritualLine) ritualLine.style.width = ((this.activeIndex + 1) / 5 * 100) + "%"; }
      }
    });
  }

  /* Hide floating Book button while footer is on screen */
  var waFloat = document.querySelector(".wa-float");
  if (waFloat && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      waFloat.classList.toggle("footer-hide", entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(document.querySelector(".footer"));
  }

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
