/* Velvet + Mantra — Lenis + GSAP/ScrollTrigger + Swiper, Stellar motion values */
(function () {
  /* Loader failsafe */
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

  /* Hero card slider — auto-rotates (reference card-slider) */
  var heroCards = [
    { label: "First visit", title: "10% off your first appointment", img: "assets/img/purple.jpg" },
    { label: "The ritual", title: "The way we work defines every set", img: "assets/img/mani-5.jpg" },
    { label: "Extensions & art", title: "Bespoke nails, shaped around you", img: "assets/img/mani-3.jpg" }
  ];
  var hc = 0, hcEls = {
    label: document.getElementById("heroCardLabel"),
    title: document.getElementById("heroCardTitle"),
    img: document.getElementById("heroCardImg")
  };
  setInterval(function () {
    hc = (hc + 1) % heroCards.length;
    var c = heroCards[hc];
    if (window.gsap) {
      gsap.to("#heroCard", {
        opacity: 0, y: 8, duration: 0.35, ease: "power2.in", onComplete: function () {
          hcEls.label.textContent = c.label; hcEls.title.textContent = c.title; hcEls.img.src = c.img;
          gsap.to("#heroCard", { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" });
        }
      });
    } else { hcEls.label.textContent = c.label; hcEls.title.textContent = c.title; hcEls.img.src = c.img; }
  }, 4200);

  /* Services list — hover/click swaps the large photo (reference neighbourhoods) */
  var servicePhoto = document.getElementById("servicePhoto");
  document.querySelectorAll(".service-row").forEach(function (row) {
    function activate() {
      document.querySelectorAll(".service-row").forEach(function (r) { r.classList.remove("active"); });
      row.classList.add("active");
      if (servicePhoto.getAttribute("src") !== row.dataset.img) {
        if (window.gsap) {
          gsap.to(servicePhoto, {
            opacity: 0.25, duration: 0.25, onComplete: function () {
              servicePhoto.src = row.dataset.img;
              gsap.to(servicePhoto, { opacity: 1, duration: 0.5 });
            }
          });
        } else servicePhoto.src = row.dataset.img;
      }
    }
    row.addEventListener("mouseenter", activate);
    row.addEventListener("click", activate);
  });

  /* Signature looks — centred card auto-advance over matching full-screen photo */
  var looks = [
    { img: "assets/img/purple.jpg", name: "PLUM VELVET", desc: "Deep plum gel, high-gloss finish" },
    { img: "assets/img/polish-nude.jpg", name: "THE NUDE EDIT", desc: "Soft nude shades — 120+ colours to pick from" },
    { img: "assets/img/red.jpg", name: "THE CLASSIC RED", desc: "Gloss red, shaped & finished by hand" }
  ];
  var li = 0, lookImg = document.getElementById("lookImg"), looksBg = document.getElementById("looksBg"),
      lookName = document.getElementById("lookName"), lookDesc = document.getElementById("lookDesc"),
      lookCurrent = document.getElementById("lookCurrent"), lookBusy = false;
  setInterval(function () {
    if (lookBusy || !lookImg) return;
    li = (li + 1) % looks.length;
    var l = looks[li];
    if (window.gsap) {
      lookBusy = true;
      gsap.to(["#lookCard", "#looksBg"], {
        opacity: 0, duration: 0.45, ease: "power2.in", onComplete: function () {
          lookImg.src = l.img; looksBg.src = l.img; lookName.textContent = l.name; lookDesc.textContent = l.desc;
          lookCurrent.textContent = "0" + (li + 1);
          gsap.to(["#lookCard", "#looksBg"], { opacity: 1, duration: 0.7, ease: "expo.out", onComplete: function () { lookBusy = false; } });
        }
      });
    }
  }, 4600);

  if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add("no-anim"); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out" });

  /* Lenis smooth scroll */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.2, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        if (lenis) lenis.scrollTo(id, { offset: 0 }); else document.querySelector(id).scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* Hero intro + media drift; video plays only in view */
  gsap.from(".hero-title", { y: 60, opacity: 0, duration: 1.2, delay: 0.5 });
  gsap.to(".hero-media", {
    scale: 1.12, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  var heroVideo = document.getElementById("heroVideo");
  if (heroVideo) {
    heroVideo.muted = true;
    var tryPlay = function () { heroVideo.play().catch(function () {}); };
    tryPlay();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tryPlay(); });
    window.addEventListener("pointerdown", tryPlay, { once: true });
    ScrollTrigger.create({
      trigger: ".hero", start: "top bottom", end: "bottom top",
      onToggle: function (self) { if (self.isActive) tryPlay(); else heroVideo.pause(); }
    });
  }

  /* Section fades (reference fade-down) */
  gsap.utils.toArray(".fade-item").forEach(function (el) {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.8, scrollTrigger: { trigger: el, start: "top 88%" } });
  });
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
    var target = parseInt(el.dataset.count, 10), obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
      onUpdate: function () { el.textContent = Math.round(obj.v); }
    });
  });

  /* About full-bleed photo parallax */
  gsap.fromTo(".about-photo-img", { yPercent: -10 }, {
    yPercent: 0, ease: "none",
    scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true }
  });

  /* Ritual slider — 4 visible + peek, progress bar, drag pill follows cursor */
  if (window.Swiper) {
    var ritualLine = document.getElementById("ritualLine");
    new Swiper(".ritual-swiper", {
      slidesPerView: 1.15, spaceBetween: 16, grabCursor: true,
      breakpoints: { 650: { slidesPerView: 2.4, spaceBetween: 20 }, 968: { slidesPerView: 4.2, spaceBetween: 20 } },
      on: {
        progress: function (s, progress) { if (ritualLine) ritualLine.style.width = (20 + progress * 80) + "%"; },
        slideChange: function () { if (ritualLine) ritualLine.style.width = ((this.activeIndex + 1) / 5 * 100) + "%"; }
      }
    });
    var swiperEl = document.getElementById("ritualSwiper"), dragPill = document.getElementById("dragPill");
    if (swiperEl && dragPill && window.matchMedia("(hover:hover)").matches) {
      swiperEl.addEventListener("mousemove", function (e) {
        var r = swiperEl.getBoundingClientRect();
        dragPill.style.left = (e.clientX - r.left) + "px";
        dragPill.style.top = (e.clientY - r.top) + "px";
        dragPill.style.opacity = "1";
      });
      swiperEl.addEventListener("mouseleave", function () { dragPill.style.opacity = "0"; });
    }
  }

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
