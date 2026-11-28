/* Velvet + Mantra — motion system traced from the reference bundle:
   CustomEase "myEase" cubic-bezier(0.28,0.11,0.32,1) · SplitText-style line-mask reveals
   (lines yPercent 120, .8s, stagger .1) · Lenis wheelMultiplier .6 · theme flip to blue
   over the facts section (body bg 1.32s) · custom cursor pill · image-scale hovers. */
(function () {
  /* cubic-bezier solver — the reference's myEase as a GSAP function ease */
  function cubicBezier(x1, y1, x2, y2) {
    function s(t, a, b) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
    function d(t, a, b) { var u = 1 - t; return 3 * u * u * a + 6 * u * t * (b - a) + 3 * t * t * (1 - b); }
    return function (x) {
      var t = x;
      for (var i = 0; i < 5; i++) { var e = s(t, x1, x2) - x; if (Math.abs(e) < 1e-4) break; t -= e / d(t, x1, x2); }
      return s(t, y1, y2);
    };
  }
  var myEase = cubicBezier(0.28, 0.11, 0.32, 1);

  /* Preloader: slides up like the reference panels */
  function exitLoader() {
    var p = document.getElementById("preloader");
    if (p && !p.classList.contains("done")) {
      p.classList.add("done");
      document.documentElement.classList.remove("preloader-active");
      setTimeout(function () { p.style.display = "none"; }, 1000);
      heroIntro();
    }
  }
  setTimeout(exitLoader, 1500);
  window.addEventListener("load", function () { setTimeout(exitLoader, 300); });

  /* Mobile menu */
  var menu = document.getElementById("menu");
  document.getElementById("burger").addEventListener("click", function () { menu.classList.add("open"); });
  document.getElementById("menuClose").addEventListener("click", function () { menu.classList.remove("open"); });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); }); });

  /* Hero card slider (reference card-slider, auto-rotate) */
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
          gsap.to("#heroCard", { opacity: 1, y: 0, duration: 0.5, ease: myEase });
        }
      });
    } else { hcEls.label.textContent = c.label; hcEls.title.textContent = c.title; hcEls.img.src = c.img; }
  }, 4200);

  /* Services list — hover/click swaps the large photo */
  var servicePhoto = document.getElementById("servicePhoto");
  document.querySelectorAll(".service-row").forEach(function (row) {
    function activate() {
      document.querySelectorAll(".service-row").forEach(function (r) { r.classList.remove("active"); });
      row.classList.add("active");
      if (servicePhoto.getAttribute("src") !== row.dataset.img) {
        if (window.gsap) {
          gsap.to(servicePhoto, {
            opacity: 0.25, duration: 0.25, ease: myEase, onComplete: function () {
              servicePhoto.src = row.dataset.img;
              gsap.to(servicePhoto, { opacity: 1, duration: 0.5, ease: myEase });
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
          gsap.to(["#lookCard", "#looksBg"], { opacity: 1, duration: 0.7, ease: myEase, onComplete: function () { lookBusy = false; } });
        }
      });
    }
  }, 4600);

  if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add("no-anim"); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: myEase });

  /* Lenis (reference: wheelMultiplier .6) */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.2, wheelMultiplier: 0.6, smoothWheel: true });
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

  /* Line-mask reveals — SplitText pattern: lines from yPercent 120, .8s, stagger .1
     Lines are the element's <br>-separated parts / child blocks. */
  function splitLines(el) {
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    if (parts.length < 2) return null;
    el.innerHTML = parts.map(function (p) {
      return '<span class="line-mask"><span class="line-inner">' + p + "</span></span>";
    }).join("");
    return el.querySelectorAll(".line-inner");
  }
  var heroLines = splitLines(document.querySelector(".hero-title"));
  function heroIntro() {
    if (heroLines) gsap.fromTo(heroLines, { yPercent: 120 }, { yPercent: 0, duration: 0.8, stagger: 0.1, ease: myEase, delay: 0.2 });
    gsap.fromTo(".hero-side", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: myEase, delay: 0.45 });
  }
  document.querySelectorAll(".reveal-lines").forEach(function (el) {
    var lines = splitLines(el);
    if (!lines) { gsap.from(el, { y: 40, opacity: 0, duration: 0.9, scrollTrigger: { trigger: el, start: "top 86%" } }); return; }
    gsap.fromTo(lines, { yPercent: 120 }, {
      yPercent: 0, duration: 0.8, stagger: 0.1, ease: myEase,
      scrollTrigger: { trigger: el, start: "top 86%" }
    });
  });

  /* Hero scroll: media scales, black overlay fades in (reference fullscreen-overlay), content drifts */
  gsap.to(".hero-media", {
    scale: 1.12, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".hero-dark", {
    opacity: 0.55, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".hero-content", {
    yPercent: -12, opacity: 0.25, ease: "none",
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

  /* Fade-down reveals (reference: opacity 0 + translateY 10px, .42s family) */
  gsap.utils.toArray(".fade-item").forEach(function (el) {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: myEase, scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  /* Manifesto: statement rises, inline images scale in */
  gsap.from(".manifesto-text", {
    y: 50, opacity: 0, duration: 1, ease: myEase,
    scrollTrigger: { trigger: ".manifesto", start: "top 70%" }
  });
  gsap.from(".inline-img", {
    scale: 0.4, opacity: 0, duration: 0.8, stagger: 0.15, ease: myEase,
    scrollTrigger: { trigger: ".manifesto", start: "top 60%" }
  });
  (function () {
    var mt = document.querySelector(".manifesto-text");
    if (!mt) return;
    var walk = document.createTreeWalker(mt, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var sp = document.createElement("span"); sp.className = "mword"; sp.textContent = part;
        frag.appendChild(sp);
      });
      node.parentNode.replaceChild(frag, node);
    });
    gsap.fromTo(".mword", { opacity: 0.15 }, {
      opacity: 1, stagger: 0.06, ease: "none",
      scrollTrigger: { trigger: ".manifesto", start: "top 75%", end: "bottom 65%", scrub: true }
    });
  })();

  /* Photos: gentle scale-settle on enter */
  gsap.utils.toArray(".ritual-card").forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: 0.9, ease: myEase, scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  /* Theme flip — reference data-themeTrigger="blue": whole page bg turns dark blue
     while the facts section passes (start "top 25%", end "bottom top") */
  ScrollTrigger.create({
    trigger: ".facts", start: "top 25%", end: "bottom top",
    onEnter: function () { document.body.classList.add("theme-blue"); },
    onEnterBack: function () { document.body.classList.add("theme-blue"); },
    onLeave: function () { document.body.classList.remove("theme-blue"); },
    onLeaveBack: function () { document.body.classList.remove("theme-blue"); }
  });
  /* Facts: staggered item reveal + count-up */
  gsap.from(".facts-item", {
    y: 44, opacity: 0, duration: 0.9, stagger: 0.08, ease: myEase,
    scrollTrigger: { trigger: ".facts-list", start: "top 82%" }
  });
  gsap.utils.toArray(".count").forEach(function (el) {
    var target = parseInt(el.dataset.count, 10), obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 92%" },
      onUpdate: function () { el.textContent = Math.round(obj.v); }
    });
  });

  gsap.fromTo(".services-photo img", { yPercent: -8 }, {
    yPercent: 8, ease: "none",
    scrollTrigger: { trigger: ".services", start: "top bottom", end: "bottom top", scrub: true }
  });
  gsap.fromTo(".cta-bg", { yPercent: -8 }, {
    yPercent: 8, ease: "none",
    scrollTrigger: { trigger: ".cta", start: "top bottom", end: "bottom top", scrub: true }
  });

  /* About full-bleed photo parallax */
  gsap.fromTo(".about-photo-img", { yPercent: -10 }, {
    yPercent: 0, ease: "none",
    scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true }
  });

  /* Ritual slider */
  if (window.Swiper) {
    var ritualLine = document.getElementById("ritualLine");
    new Swiper(".ritual-swiper", {
      slidesPerView: 1.15, spaceBetween: 16, grabCursor: true, speed: 800,
      breakpoints: { 650: { slidesPerView: 2.4, spaceBetween: 20 }, 968: { slidesPerView: 4.2, spaceBetween: 20 } },
      on: {
        progress: function (s, progress) { if (ritualLine) ritualLine.style.width = (20 + progress * 80) + "%"; },
        slideChange: function () { if (ritualLine) ritualLine.style.width = ((this.activeIndex + 1) / 5 * 100) + "%"; }
      }
    });
  }

  /* Custom cursor pill (reference custom-cursor: lerped follow, text per context) */
  var cursor = document.getElementById("customCursor"), cursorText = document.getElementById("customCursorText");
  if (cursor && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var cx = gsap.quickTo(cursor, "x", { duration: 0.45, ease: myEase }),
        cy = gsap.quickTo(cursor, "y", { duration: 0.45, ease: myEase });
    window.addEventListener("mousemove", function (e) { cx(e.clientX); cy(e.clientY); });
    document.querySelectorAll("[data-cursor]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        cursorText.textContent = el.dataset.cursor;
        gsap.to(cursor, { opacity: 1, scale: 1, duration: 0.35, ease: myEase });
      });
      el.addEventListener("mouseleave", function () {
        gsap.to(cursor, { opacity: 0, scale: 0.8, duration: 0.3, ease: myEase });
      });
    });
    /* the old static drag pill is replaced by the cursor */
    var dragPill = document.getElementById("dragPill");
    if (dragPill) dragPill.style.display = "none";
  }

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  var sweepN = 0;
  var sweep = setInterval(function () {
    sweepN++;
    document.querySelectorAll(".fade-item").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0 && parseFloat(getComputedStyle(el).opacity) < 0.05) {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.5, ease: myEase, overwrite: "auto" });
      }
    });
    if (sweepN > 8) clearInterval(sweep);
  }, 1400);
  setTimeout(function () {
    document.querySelectorAll(".line-inner").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.2 && r.bottom > -100) gsap.to(el, { yPercent: 0, duration: 0.6, ease: myEase });
    });
    ScrollTrigger.refresh();
  }, 2600);
})();
